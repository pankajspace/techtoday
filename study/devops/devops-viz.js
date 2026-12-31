/* ==========================================================================
   TechToday - DevOps Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before devops-study.js mounts them.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { progress, main, VIZ, cellsHTML, barsHTML, svgHTML, nodeHTML, edgeHTML, boxHTML, capHTML,
        bandHTML, pathHTML, dataGridHTML, arrowHTML, codeHTML, panesHTML, timelineHTML, stackHTML,
        runOf } = api;

VIZ["feedback-loop"] = {
    title: "The delivery loop — and where the time actually goes",
    legend: [["lg-act", "working now"], ["lg-done", "finished"], ["lg-out", "stalled"], ["lg-idle", "not reached"]],
    build() {
        const W = 760;
        const H = 235;
        const STAGES = ["Plan", "Code", "Build", "Test", "Release", "Operate"];
        const xOf = (i) => 35 + i * 118;
        const draw = (states = [], feedback = "e-idle", extra = "") => {
            let s = "";
            STAGES.forEach((label, i) => {
                s += boxHTML(xOf(i), 58, 100, 44, label, states[i] || "n-idle");
                if (i < STAGES.length - 1) {
                    const on = states[i] && states[i] !== "n-idle" ? "e-done" : "e-idle";
                    s += arrowHTML(xOf(i) + 100, 80, xOf(i + 1) - 4, 80, on);
                }
            });
            s += pathHTML(`M ${xOf(5) + 50} 110 L ${xOf(5) + 50} 172 L ${xOf(0) + 50} 172 L ${xOf(0) + 50} 130`, feedback);
            s += arrowHTML(xOf(0) + 50, 150, xOf(0) + 50, 108, feedback);
            s += capHTML(W / 2, 194, "feedback — what production actually did with the change");
            return svgHTML(W, H, s + extra);
        };
        const f = [];
        f.push({
            stage: draw(),
            note: "DevOps is not a tool and not a job title. It is a claim about a <b>loop</b>: an idea becomes code, code becomes a running system, the running system tells you something, and that something changes the next idea. Every practice in this course exists to make one lap of this loop faster or safer.",
        });
        f.push({
            stage: draw(["n-act"]),
            note: "<b>Plan.</b> Someone decides what to build. The only DevOps question here is <em>how big is the piece</em> — because the size of the change you commit determines almost everything that follows.",
        });
        f.push({
            stage: draw([...runOf(1), "n-act"]),
            note: "<b>Code.</b> A change is written and pushed to version control. Nothing exists for the rest of the pipeline until it is in Git — this is why <em>the repository is the source of truth</em> is the first rule and not a slogan.",
        });
        f.push({
            stage: draw([...runOf(2), "n-act"]),
            note: "<b>Build.</b> Source becomes an <b>artifact</b>: a container image, a jar, a binary. It happens exactly once, and the thing it produces is immutable and addressable by digest. Everything downstream refers to that digest.",
        });
        f.push({
            stage: draw([...runOf(3), "n-act"]),
            note: "<b>Test.</b> Automated checks decide whether the artifact may proceed. Note that they test the artifact you will actually ship, not a rebuild of it — a distinction that quietly prevents a whole class of \"works in CI\" bugs.",
        });
        f.push({
            stage: draw([...runOf(4), "n-act"]),
            note: "<b>Release.</b> The artifact is placed in front of users. Rolling, blue-green, canary — the strategy differs, but all of them are answers to one question: <em>how do we limit the number of users who see this if it is wrong?</em>",
        });
        f.push({
            stage: draw([...runOf(5), "n-act"]),
            note: "<b>Operate.</b> The system runs, and it emits logs, metrics and traces. This is the stage most teams treat as an ending. It is not — it is where the data lives.",
        });
        f.push({
            stage: draw(runOf(6), "e-act"),
            note: "<b>And here is the loop closing.</b> What operations learns changes what gets planned. If this arrow is missing you do not have DevOps, you have a deployment script: you ship changes, and you find out whether they were good ideas from a support ticket six weeks later.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-out", "n-idle", "n-idle", "n-idle"], "e-idle"),
            note: "<b>Now the realistic picture.</b> The loop is only as fast as its slowest link. A build that takes forty minutes, a test suite nobody trusts, a release that needs a change-approval board on Tuesdays — any one of these sets the pace for the entire organisation, no matter how fast the other five stages are.",
        });
        f.push({
            stage: timelineHTML(700, [
                {
                    label: "Big batch", marks: [
                        { at: 0.0, width: 0.5, label: "12 weeks of unmerged work", state: "n-out" },
                        { at: 0.52, width: 0.14, label: "integrate", state: "n-cmp" },
                        { at: 0.68, width: 0.2, label: "test + fix", state: "n-cmp" },
                        { at: 0.9, width: 0.08, label: "ship", state: "n-act" },
                    ],
                },
                {
                    label: "Small batch", marks: [
                        { at: 0.0, width: 0.06, label: "", state: "n-done" },
                        { at: 0.08, width: 0.06, label: "", state: "n-done" },
                        { at: 0.16, width: 0.06, label: "", state: "n-done" },
                        { at: 0.24, width: 0.06, label: "", state: "n-done" },
                        { at: 0.32, width: 0.06, label: "", state: "n-done" },
                        { at: 0.4, width: 0.06, label: "", state: "n-done" },
                    ],
                },
            ], [{ at: 0, label: "day 0" }, { at: 0.5, label: "week 12" }, { at: 1, label: "week 24" }]),
            note: "<b>Batch size is the lever.</b> The same amount of work, shipped in one lump or in daily slices. The lump spends most of its life <em>not being verified</em>, and when it finally integrates, every problem arrives at once and none of them can be attributed to a single change. Small batches are not about being agile; they are about keeping the blast radius of a mistake equal to one change.",
        });
        f.push({
            stage: panesHTML([
                { title: "Throughput — how much gets through", items: [{ text: "Change lead time", cls: "is-act" }, { text: "Deployment frequency", cls: "is-act" }, { text: "Failed deployment recovery time", cls: "is-act" }] },
                { title: "Instability — how often it goes wrong", items: [{ text: "Change fail rate", cls: "is-out" }, { text: "Deployment rework rate", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> These are the five DORA metrics, and the finding that made them famous is that speed and safety are <em>not</em> a trade-off: teams that deliver often tend to be the ones that break production less often. That is only possible because both come from the same cause — small changes, verified automatically, released reversibly. Every section of this course is one of those three words.",
        });
        return f;
    },
};

/* ---- 2. Branching strategy ---- */

VIZ["branching"] = {
    title: "Where the merge pain comes from",
    legend: [["lg-act", "new commit"], ["lg-done", "on main"], ["lg-cmp", "on a branch"], ["lg-out", "conflict"]],
    options: [
        { value: "long-lived", label: "A long-lived feature branch" },
        { value: "trunk", label: "Trunk-based development" },
    ],
    build(option = "long-lived") {
        const W = 720;
        const H = 240;
        const x0 = 60;
        const dx = 62;
        const draw = (mainN, mainStates, branch, extra = "") => {
            let s = capHTML(24, 78, "main", "start");
            for (let i = 0; i < mainN; i += 1) {
                if (i > 0) s += edgeHTML(x0 + (i - 1) * dx, 100, x0 + i * dx, 100, "e-done");
                s += nodeHTML(x0 + i * dx, 100, String(i), mainStates[i] || "n-done", 15);
            }
            if (branch) {
                s += capHTML(24, 168, "feature", "start");
                s += edgeHTML(x0 + branch.from * dx, 108, x0 + (branch.from + 1) * dx - 8, 182, "e-act");
                for (let i = 0; i < branch.states.length; i += 1) {
                    const bx = x0 + (branch.from + 1 + i) * dx;
                    if (i > 0) s += edgeHTML(bx - dx, 190, bx, 190, "e-act");
                    s += nodeHTML(bx, 190, branch.labels ? branch.labels[i] : "f" + (i + 1), branch.states[i], 15);
                }
            }
            return svgHTML(W, H, s + extra);
        };
        const f = [];

        if (option === "trunk") {
            f.push({
                stage: draw(3, runOf(3), null),
                note: "Trunk-based development: there is one long-lived branch, <code>main</code>, and it is always releasable. Three commits are on it.",
            });
            f.push({
                stage: draw(3, runOf(3), { from: 2, states: ["n-act"], labels: ["a1"] }),
                note: "A developer branches off <code>main</code> to write a change. The branch is real — you still get review and CI on a pull request — but it is measured in <em>hours</em>, not weeks.",
            });
            f.push({
                stage: draw(3, runOf(3), { from: 2, states: ["n-cmp"], labels: ["a1"] }, capHTML(400, 228, "pull request open: CI runs a1 on top of commit 2, green after 6 minutes")),
                note: "The pull request is opened. CI builds and tests <code>a1</code> <em>together with the current <code>main</code></em>, and a teammate reviews forty lines instead of four thousand. A small change gets a real review, because the reviewer can hold all of it in their head.",
            });
            f.push({
                stage: draw(4, [...runOf(3), "n-act"], null),
                note: "Merged the same day. Because the branch was one commit old, the merge is trivial: nothing else moved underneath it.",
            });
            f.push({
                stage: draw(7, [...runOf(4), "n-act", "n-act", "n-act"], null),
                note: "Repeat. Three developers, three small merges, all in one day. Each merge is a small, reviewable, revertible unit — and each one triggers the full pipeline, so <code>main</code> is <em>proven</em> releasable, not assumed to be.",
            });
            f.push({
                stage: draw(7, [...runOf(5), "n-out", "n-done"], null, capHTML(370, 160, "commit 5 breaks checkout: the pipeline on main is red 6 minutes later")),
                note: "<b>The failure case.</b> One of today's merges is bad. The pipeline runs on every merge, so <code>main</code> goes red within minutes, and there is exactly one small change to suspect: commit <code>5</code>.",
            });
            f.push({
                stage: draw(8, [...runOf(5), "n-out", "n-done", "n-act"], null, capHTML(400, 160, "commit 7 is the git revert of commit 5: main is green again")),
                note: "<b>The repair is one command.</b> <code>git revert</code> adds commit <code>7</code>, which undoes commit <code>5</code> and nothing else. Commit <code>6</code> from a teammate stays. On the long-lived branch the only possible revert was three weeks of work.",
            });
            f.push({
                stage: codeHTML([
                    "if flags.enabled(\"new-pricing\", user):",
                    "    price = new_pricing(cart)      # merged, off for everyone",
                    "else:",
                    "    price = legacy_pricing(cart)   # what production still runs",
                ], { 0: "is-act", 1: "is-done" }),
                note: "<b>The obvious objection: what about a feature that takes six weeks?</b> You merge it incomplete, behind a <b>feature flag</b>. The code is on <code>main</code> and integrated continuously; the <em>behaviour</em> is switched on separately. This is the trade trunk-based development makes — you accept some dead code in production in exchange for never having a big-bang merge.",
            });
            f.push({
                stage: panesHTML([
                    { title: "You get", items: [{ text: "merges that take seconds", cls: "is-done" }, { text: "CI on the real integrated state", cls: "is-done" }, { text: "revert = one small commit", cls: "is-done" }, { text: "bisect actually works", cls: "is-done" }] },
                    { title: "You must have", items: [{ text: "a fast, trusted test suite", cls: "is-act" }, { text: "feature flags", cls: "is-act" }, { text: "backward-compatible DB changes", cls: "is-act" }, { text: "review within hours", cls: "is-act" }] },
                ]),
                note: "<b>Conclusion.</b> Trunk-based development is not \"skip the process\". It is moving the process from <em>after</em> integration to <em>before</em> it, which is only possible if the automated checks are fast enough to run on every commit. The branching strategy is a symptom; the test suite is the cause.",
            });
            return f;
        }

        f.push({
            stage: draw(3, runOf(3), null),
            note: "Same starting point: three commits on <code>main</code>.",
        });
        f.push({
            stage: draw(3, runOf(3), { from: 2, states: ["n-act"] }),
            note: "A team branches off to build a large feature. On day one the branch and <code>main</code> are identical, so nothing can conflict.",
        });
        f.push({
            stage: draw(4, [...runOf(3), "n-act"], { from: 2, states: ["n-cmp", "n-act"] }),
            note: "Week one. The branch has grown, and so has <code>main</code> — other people are still shipping. The two histories have started to <b>diverge</b>, and nobody has run the two sets of changes together even once.",
        });
        f.push({
            stage: draw(6, [...runOf(4), "n-act", "n-act"], { from: 2, states: ["n-cmp", "n-cmp", "n-cmp", "n-act"] }),
            note: "Week three. Divergence is now measured in dozens of commits on both sides. Notice what is <em>not</em> happening: no test run anywhere in the world is exercising this branch together with the current <code>main</code>. The integration risk is accumulating invisibly.",
        });
        f.push({
            stage: panesHTML([
                { title: "CI on main — green", items: [{ text: "tests main as it is today", cls: "is-done" }, { text: "has never seen the feature", cls: "is-out" }] },
                { title: "CI on the feature branch — green", items: [{ text: "tests the feature on a 3-week-old main", cls: "is-done" }, { text: "has never seen commits 3, 4 and 5", cls: "is-out" }] },
            ]),
            note: "<b>Both pipelines are green, and that is the trap.</b> Each side is tested alone. The feature branch still sits on commit <code>2</code>, while <code>main</code> has moved on to commit <code>5</code>. No test anywhere has run the two together.",
        });
        f.push({
            stage: draw(8, [...runOf(6), "n-act", "n-act"], { from: 2, states: ["n-cmp", "n-cmp", "n-cmp", "n-cmp", "n-cmp", "n-out"] }),
            note: "<b>Merge day.</b> The conflicts are not really textual — Git can usually resolve those. The dangerous ones are <em>semantic</em>: a function someone renamed, a schema someone changed, an assumption someone inverted. Git merges them cleanly and the behaviour is wrong.",
        });
        f.push({
            stage: codeHTML([
                "# main, week 2: prices are now stored in cents",
                "def total(cart):",
                "    return sum(item.price_cents for item in cart)",
                "",
                "# feature branch, week 1: written when total() returned euros",
                "charge(card, amount_cents=total(cart) * 100)",
            ], { 2: "is-act", 5: "is-out" }),
            note: "<b>A semantic conflict, concretely.</b> The two edits are in different files, so Git merges them without a word. Together they charge every customer <code>100&times;</code> too much. A textual merge compares lines; it cannot know that the meaning of <code>total()</code> changed.",
        });
        f.push({
            stage: draw(9, [...runOf(8), "n-out"], null, capHTML(360, 160, "main after the merge: 6 feature commits arrive as one change, the pipeline is red")),
            note: "<b>The day after.</b> <code>main</code> is broken and the only suspect is one merge that holds three weeks of work. You cannot take back a small piece of it: the revert is all or nothing, and everybody who pulled <code>main</code> is blocked until it is fixed.",
        });
        f.push({
            stage: panesHTML([
                { title: "What went wrong", items: [{ text: "risk grew with branch age", cls: "is-out" }, { text: "one huge review", cls: "is-out" }, { text: "revert = revert everything", cls: "is-out" }, { text: "failure could be any of 60 commits", cls: "is-out" }] },
                { title: "The rule that fixes it", items: [{ text: "branch life < 1 day", cls: "is-done" }, { text: "merge to main continuously", cls: "is-done" }, { text: "hide incomplete work with flags", cls: "is-done" }, { text: "small PRs get real review", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Merge pain is a function of <em>time</em>, not of tooling — it grows with how long two histories have been apart. The \"continuous\" in continuous integration means integrating into the shared trunk at least daily. Every branching strategy that keeps work apart for weeks is trading a small, known cost today for a large, unpredictable one later.",
        });
        return f;
    },
};

/* ---- 3. Build once, promote everywhere ---- */

VIZ["build-promote"] = {
    title: "Build once, promote everywhere",
    legend: [["lg-act", "building"], ["lg-done", "verified"], ["lg-out", "different artifact"], ["lg-idle", "not reached"]],
    options: [
        { value: "promote", label: "Build once and promote" },
        { value: "rebuild", label: "Rebuild per environment" },
    ],
    build(option = "promote") {
        const W = 760;
        const H = 250;
        const draw = (src, builds, envs, extra = "") => {
            let s = boxHTML(30, 96, 120, 44, "git 9f2c1ab", src);
            const single = builds.length === 1;
            builds.forEach((b, i) => {
                s += boxHTML(196, single ? 96 : 40 + i * 76, 150, 44, b.label, b.state);
            });
            envs.forEach((e, i) => {
                s += boxHTML(440, 40 + i * 76, 130, 44, e.label, e.state, e.sub || "");
                s += arrowHTML(351, single ? 118 : 62 + i * 76, 434, 62 + i * 76, e.arrow || "e-idle");
            });
            s += arrowHTML(155, 118, 190, 118, src === "n-idle" ? "e-idle" : "e-done");
            return svgHTML(W, H, s + extra);
        };
        const f = [];

        if (option === "rebuild") {
            f.push({
                stage: draw("n-done", [{ label: "build for dev", state: "n-idle" }, { label: "build for staging", state: "n-idle" }, { label: "build for prod", state: "n-idle" }], [{ label: "dev" }, { label: "staging" }, { label: "prod" }].map((e) => ({ ...e, state: "n-idle" }))),
                note: "The pattern almost every team starts with: each environment has its own build job, run from the same commit. It feels equivalent. It is not.",
            });
            f.push({
                stage: draw("n-done", [{ label: "build for dev", state: "n-act" }, { label: "build for staging", state: "n-idle" }, { label: "build for prod", state: "n-idle" }], [{ label: "dev", state: "n-done", sub: "sha256:aa11…", arrow: "e-done" }, { label: "staging", state: "n-idle" }, { label: "prod", state: "n-idle" }]),
                note: "Monday: the dev build runs. <code>pip install</code> resolves a transitive dependency to <code>1.4.2</code>, the base image tag <code>python:3.14-slim</code> points at last week's rebuild. Digest <code>aa11…</code>. Tests pass.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Your repository, Monday to Wednesday", items: [{ text: "commit 9f2c1ab — unchanged", cls: "is-done" }] },
                    { title: "The world outside it", items: [{ text: "python:3.14-slim was rebuilt: new base layers", cls: "is-out" }, { text: "a transitive dependency: 1.4.2 → 1.4.3", cls: "is-out" }] },
                ]),
                note: "<b>Tuesday: nothing happens in your repository.</b> But the tag <code>python:3.14-slim</code> now points at a newer base image, and a dependency of a dependency has published <code>1.4.3</code>. A build reads both from the network.",
            });
            f.push({
                stage: draw("n-done", [{ label: "build for dev", state: "n-done" }, { label: "build for staging", state: "n-act" }, { label: "build for prod", state: "n-idle" }], [{ label: "dev", state: "n-done", sub: "sha256:aa11…", arrow: "e-done" }, { label: "staging", state: "n-done", sub: "sha256:bb22…", arrow: "e-done" }, { label: "prod", state: "n-idle" }]),
                note: "Wednesday: staging builds from the same commit. The base image tag has moved, and so has one dependency. Digest <code>bb22…</code>. <b>Same source, different bytes</b> — and the QA sign-off you are about to collect applies to bytes nobody will ever run again.",
            });
            f.push({
                stage: draw("n-done", [{ label: "build for dev", state: "n-done" }, { label: "build for staging", state: "n-done" }, { label: "build for prod", state: "n-idle" }], [{ label: "dev", state: "n-done", sub: "sha256:aa11…", arrow: "e-done" }, { label: "staging", state: "n-cmp", sub: "QA signs off bb22…", arrow: "e-done" }, { label: "prod", state: "n-idle" }]),
                note: "Thursday: QA tests staging for a day and signs off. Be exact about what was approved: the bytes <code>bb22&hellip;</code>. Not the commit, and not whatever the production job will build tomorrow.",
            });
            f.push({
                stage: draw("n-done", [{ label: "build for dev", state: "n-done" }, { label: "build for staging", state: "n-done" }, { label: "build for prod", state: "n-act" }], [{ label: "dev", state: "n-done", sub: "sha256:aa11…", arrow: "e-done" }, { label: "staging", state: "n-done", sub: "sha256:bb22…", arrow: "e-done" }, { label: "prod", state: "n-out", sub: "sha256:cc33…", arrow: "e-act" }]),
                note: "Friday: production builds. Digest <code>cc33…</code> — an artifact that has been tested <em>nowhere</em>. When it fails, the honest description of what happened is \"we shipped something we never tested\", and the pipeline diagram will not show it because every box is green.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Friday night: the incident", items: [{ text: "prod runs cc33… and crashes on start", cls: "is-out" }, { text: "staging runs bb22… and is fine", cls: "is-done" }, { text: "dev runs aa11… and is fine", cls: "is-done" }] },
                    { title: "What you can say for sure", items: [{ text: "the same commit in all three", cls: "is-cmp" }, { text: "three different programs", cls: "is-out" }, { text: "the bug cannot be reproduced below prod", cls: "is-out" }] },
                ]),
                note: "<b>Now try to debug it.</b> The crash does not happen in staging, because staging runs different bytes. Every environment below production has stopped being evidence, and the only place left to test a fix is production itself.",
            });
            f.push({
                stage: panesHTML([
                    { title: "What varies between builds", items: [{ text: "floating base image tags", cls: "is-out" }, { text: "unpinned transitive deps", cls: "is-out" }, { text: "build-time network fetches", cls: "is-out" }, { text: "timestamps and build IDs", cls: "is-out" }, { text: "the builder's own toolchain", cls: "is-out" }] },
                    { title: "What makes it stop varying", items: [{ text: "one build job, one artifact", cls: "is-done" }, { text: "reference images by digest", cls: "is-done" }, { text: "commit the lockfile", cls: "is-done" }, { text: "config from env, not from build", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> \"Same commit\" is not the same as \"same artifact\". A build is a function of the source <em>and</em> everything the network happened to hand you at that moment. Rebuilding per environment turns your test results into an opinion about a different program.",
            });
            return f;
        }

        f.push({
            stage: draw("n-act", [{ label: "build", state: "n-idle" }], [{ label: "dev", state: "n-idle" }, { label: "staging", state: "n-idle" }, { label: "prod", state: "n-idle" }]),
            note: "One commit enters the pipeline. From here on, the rule is: <b>the artifact is built once and only once</b>.",
        });
        f.push({
            stage: draw("n-done", [{ label: "build", state: "n-act" }], [{ label: "dev", state: "n-idle" }, { label: "staging", state: "n-idle" }, { label: "prod", state: "n-idle" }]),
            note: "The build produces an image and pushes it. What identifies it is not the tag <code>v1.8.0</code> — tags can be moved — but the content digest <code>sha256:aa11…</code>, which cannot.",
        });
        f.push({
            stage: panesHTML([
                { title: "Tag — a name that can move", items: [{ text: "api:v1.8.0 → sha256:aa11… today", cls: "is-cmp" }, { text: "a later push can point it at other bytes", cls: "is-out" }] },
                { title: "Digest — a fingerprint of the content", items: [{ text: "sha256:aa11…", cls: "is-done" }, { text: "change one byte and the digest changes", cls: "is-done" }] },
            ]),
            note: "The image is pushed to the registry <b>once</b>. From now on the pipeline hands the digest <code>sha256:aa11&hellip;</code> from stage to stage, never the tag. A tag is a label for humans; the digest <em>is</em> the artifact.",
        });
        f.push({
            stage: draw("n-done", [{ label: "sha256:aa11…", state: "n-done" }], [{ label: "dev", state: "n-done", arrow: "e-done", sub: "smoke tests pass" }, { label: "staging", state: "n-idle" }, { label: "prod", state: "n-idle" }]),
            note: "<b>Deploy to dev.</b> The environment differs — smaller machines, a seeded database, a test API key — but every one of those differences arrives as <em>configuration</em>, injected at start-up. The bytes are unchanged.",
        });
        f.push({
            stage: draw("n-done", [{ label: "sha256:aa11…", state: "n-done" }], [{ label: "dev", state: "n-done", arrow: "e-done", sub: "smoke tests pass" }, { label: "staging", state: "n-done", arrow: "e-done", sub: "integration + load pass" }, { label: "prod", state: "n-idle" }]),
            note: "<b>Promote to staging.</b> Promotion is not a rebuild — it is a pointer change plus a deploy. The evidence collected here therefore transfers: you tested <code>aa11…</code>, and <code>aa11…</code> is what will run.",
        });
        f.push({
            stage: draw("n-done", [{ label: "sha256:aa11…", state: "n-done" }], [{ label: "dev", state: "n-done", arrow: "e-done" }, { label: "staging", state: "n-done", arrow: "e-done" }, { label: "prod", state: "n-act", arrow: "e-act", sub: "same digest" }]),
            note: "<b>Promote to production.</b> Nothing new is compiled at the riskiest moment of the process. The change between staging and production is exactly one thing — the environment's configuration — which is also the only thing left to blame if it breaks.",
        });
        f.push({
            stage: draw("n-done", [{ label: "sha256:aa11…", state: "n-done" }], [{ label: "dev", state: "n-done", arrow: "e-done" }, { label: "staging", state: "n-done", arrow: "e-done" }, { label: "prod", state: "n-cmp", arrow: "e-idle", sub: "rolled back to sha256:9e77…" }]),
            note: "<b>The failure case.</b> An hour later errors rise in production. The rollback is not a build either: point production at the previous digest, <code>sha256:9e77&hellip;</code>, which already ran there last week. It takes seconds, and you know exactly what you get.",
        });
        f.push({
            stage: panesHTML([
                { title: "Immutable — belongs in the artifact", items: [{ text: "application code", cls: "is-done" }, { text: "pinned dependencies", cls: "is-done" }, { text: "runtime and base image", cls: "is-done" }] },
                { title: "Per environment — inject at run time", items: [{ text: "database URL", cls: "is-act" }, { text: "credentials and tokens", cls: "is-act" }, { text: "feature flag defaults", cls: "is-act" }, { text: "replica count, limits", cls: "is-act" }] },
                { title: "Never", items: [{ text: "env-specific code branches", cls: "is-out" }, { text: "config baked into the image", cls: "is-out" }, { text: "a \"prod\" build flag", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Draw the line at the artifact boundary: <em>code is built, configuration is injected</em>. Once you hold that line, a rollback becomes \"deploy the previous digest\", a hotfix becomes \"promote a new digest\", and \"it worked in staging\" becomes a statement about the same program rather than a hopeful analogy.",
        });
        return f;
    },
};

/* ---- 3b. Lockfiles ---- */

VIZ["lockfile-install"] = {
    title: "One package.json, two different installs — until a lockfile pins it",
    legend: [["lg-act", "happening now"], ["lg-done", "same as before"], ["lg-out", "different or refused"], ["lg-cmp", "what the files say"]],
    build() {
        const NONE = [{ t: "not committed" }];
        const LOCK = [{ t: "left-pad 1.3.0", c: "is-cmp" }, { t: "integrity: sha512-…", c: "is-cmp" }];
        /* Each argument is a list of up to two cells { t: text, c: state }. */
        const view = (registry, lock, laptop, ci, npmrc) => {
            const rows = [["package.json", [{ t: "left-pad: ^1.3.0", c: "is-cmp" }]], ["registry has", registry], ["package-lock.json", lock], ["your laptop", laptop], ["CI runner", ci]];
            if (npmrc) rows.push([".npmrc", npmrc]);
            const marks = {};
            const grid = rows.map(([label, cells], r) => {
                marks[`${r},0`] = "is-head";
                cells.forEach((cell, c) => { if (cell.c) marks[`${r},${c + 1}`] = cell.c; });
                return [label, cells[0] ? cells[0].t : "", cells[1] ? cells[1].t : ""];
            });
            return dataGridHTML(grid, marks);
        };
        const idle = [{ t: "nothing installed" }];
        const f = [];
        f.push({
            stage: view([{ t: "1.3.0" }], NONE, idle, idle),
            note: "<code>package.json</code> asks for <code>left-pad ^1.3.0</code>. That is a <b>range</b>: any version from <code>1.3.0</code> up to, but not including, <code>2.0.0</code>. Today the registry has exactly one such version. There is no lockfile yet.",
        });
        f.push({
            stage: view([{ t: "1.3.0", c: "is-act" }], NONE, [{ t: "npm install → 1.3.0", c: "is-act" }], idle),
            note: "<b>Monday, your laptop.</b> <code>npm install</code> picks the newest version that fits the range. That is <code>1.3.0</code>. You write your code against it and the tests pass.",
        });
        f.push({
            stage: view([{ t: "1.3.0" }, { t: "1.3.1  new", c: "is-act" }], NONE, [{ t: "1.3.0", c: "is-done" }], idle),
            note: "<b>Wednesday.</b> The maintainer publishes <code>1.3.1</code>. Nothing changes in your repository: same commit, same <code>package.json</code>. But the range <code>^1.3.0</code> now matches two versions.",
        });
        f.push({
            stage: view([{ t: "1.3.0" }, { t: "1.3.1", c: "is-act" }], NONE, [{ t: "1.3.0", c: "is-done" }], [{ t: "npm install → 1.3.1", c: "is-out" }]),
            note: "<b>Thursday, CI.</b> The same commit is installed on a fresh runner, and the newest match is now <code>1.3.1</code>. Your laptop runs <code>1.3.0</code>, CI runs <code>1.3.1</code>. If the two behave differently, you get &quot;it works on my machine&quot; without a single changed line.",
        });
        f.push({
            stage: view([{ t: "1.3.0" }, { t: "1.3.1" }], [{ t: "left-pad 1.3.0", c: "is-act" }, { t: "integrity: sha512-…", c: "is-act" }], [{ t: "1.3.0", c: "is-done" }], idle),
            note: "<b>Now the same week with a lockfile.</b> Monday's <code>npm install</code> also wrote <code>package-lock.json</code>: the exact version <code>1.3.0</code> and a <code>sha512</code> hash of the downloaded file. You commit it together with the code.",
        });
        f.push({
            stage: view([{ t: "1.3.0", c: "is-act" }, { t: "1.3.1  ignored" }], LOCK, [{ t: "1.3.0", c: "is-done" }], [{ t: "npm ci → asks for exactly 1.3.0", c: "is-act" }]),
            note: "<b>Thursday, CI runs <code>npm ci</code>.</b> It does not look at the range at all. It reads the lockfile and asks the registry for exactly <code>1.3.0</code>. The newer <code>1.3.1</code> is ignored.",
        });
        f.push({
            stage: view([{ t: "1.3.0" }, { t: "1.3.1  ignored" }], LOCK, [{ t: "1.3.0", c: "is-done" }], [{ t: "1.3.0", c: "is-done" }, { t: "sha512 matches the lockfile", c: "is-done" }]),
            note: "Before it installs, <code>npm ci</code> hashes the downloaded file and compares the result with the <code>integrity</code> value in the lockfile. They match, so the package is installed. Laptop and CI now run the same version <em>and</em> the same bytes.",
        });
        f.push({
            stage: view([{ t: "1.3.0  bytes replaced", c: "is-out" }, { t: "1.3.1  ignored" }], LOCK, [{ t: "1.3.0", c: "is-done" }], [{ t: "sha512 differs", c: "is-out" }, { t: "EINTEGRITY: nothing installed", c: "is-out" }]),
            note: "<b>The failure case.</b> Somebody replaces the file behind <code>1.3.0</code> on a mirror. The version number is the same, the bytes are not. The hash no longer matches, and <code>npm ci</code> stops with <code>EINTEGRITY</code> instead of installing code that nobody reviewed.",
        });
        f.push({
            stage: view([{ t: "1.3.0", c: "is-done" }, { t: "1.3.1  2 hours old, malicious", c: "is-out" }], LOCK, [{ t: "1.3.0", c: "is-done" }], [{ t: "1.3.0", c: "is-done" }],
                [{ t: "min-release-age=7", c: "is-act" }, { t: "1.3.1 is too young: not offered", c: "is-done" }]),
            note: "<b>What a lockfile cannot do.</b> If an update PR moves the lockfile to a version that was malicious from the start, the lockfile records it faithfully. The defence is time: with <code>min-release-age=7</code> npm does not offer versions younger than 7 days, and most bad versions are removed within hours.",
        });
        f.push({
            stage: panesHTML([
                { title: "A committed lockfile + npm ci gives you", items: [{ text: "the same versions on every machine", cls: "is-done" }, { text: "the same bytes: hash checked", cls: "is-done" }, { text: "upgrades only in a reviewed PR", cls: "is-done" }] },
                { title: "It does not tell you", items: [{ text: "whether the pinned version is safe", cls: "is-out" }, { text: "→ wait before you upgrade (cool-down)", cls: "is-act" }, { text: "→ no install scripts, no secrets at install", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> A range decides at install time; a lockfile decided once, at review time. Commit the lockfile and use <code>npm ci</code> in CI, so that a build depends only on your repository and not on the day it runs. Then add a cool-down, because the lockfile pins bad versions as faithfully as good ones.",
        });
        return f;
    },
};

/* ---- 4. Docker layer cache ---- */

VIZ["image-layers"] = {
    title: "Why your image rebuild takes four minutes",
    legend: [["lg-act", "rebuilding"], ["lg-done", "cache hit"], ["lg-out", "cache invalidated"], ["lg-idle", "not reached"]],
    options: [
        { value: "bad", label: "COPY . . before install" },
        { value: "good", label: "Dependencies copied first" },
    ],
    build(option = "bad") {
        const BAD = [
            "FROM python:3.14-slim",
            "WORKDIR /app",
            "COPY . .",
            "RUN pip install -r requirements.txt",
            "CMD [\"python\", \"app.py\"]",
        ];
        const GOOD = [
            "FROM python:3.14-slim",
            "WORKDIR /app",
            "COPY requirements.txt .",
            "RUN pip install -r requirements.txt",
            "COPY . .",
            "CMD [\"python\", \"app.py\"]",
        ];
        const f = [];

        if (option === "good") {
            f.push({
                stage: codeHTML(GOOD),
                note: "The same image, one line moved. <code>COPY requirements.txt</code> is now a separate, earlier layer from <code>COPY . .</code> — and that single reordering is the difference between a four-minute rebuild and a four-second one.",
            });
            f.push({
                stage: codeHTML(GOOD, { 0: "is-done", 1: "is-done" }),
                note: "You edit <code>app.py</code> and rebuild. Layers 1 and 2 depend on nothing you changed: <b>cache hit</b>.",
            });
            f.push({
                stage: codeHTML(GOOD, { 0: "is-done", 1: "is-done", 2: "is-done" }),
                note: "Layer 3 copies <em>only</em> <code>requirements.txt</code>. Its checksum is unchanged, so this is a cache hit too — and that is the whole trick.",
            });
            f.push({
                stage: codeHTML(GOOD, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }),
                note: "<b>The expensive layer is reused.</b> <code>pip install</code> is keyed on the instruction text and the state of the layer below it. Neither moved, so the 300 MB of installed packages is taken straight from cache. No network, no compile.",
            });
            f.push({
                stage: codeHTML(GOOD, { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-act", 5: "is-act" }),
                note: "Only now does the source arrive, and only the last two thin layers are rebuilt. Same image contents as before, a fraction of the time — and a fraction of the bytes pushed to the registry, because the shared layers already exist there.",
            });
            f.push({
                stage: codeHTML(GOOD, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-act", 4: "is-act", 5: "is-act" }),
                note: "<b>The other case: you add a package.</b> Now <code>requirements.txt</code> itself has changed, so line 3 is invalidated and <code>pip install</code> runs again. That is correct, and it is the <em>only</em> situation in which it should run.",
            });
            f.push({
                stage: dataGridHTML([
                    ["what you changed", "COPY . . first", "dependencies first"],
                    ["app.py", "4 min", "4 s"],
                    ["requirements.txt", "4 min", "4 min"],
                ], { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head", "1,1": "is-out", "1,2": "is-done", "2,1": "is-act", "2,2": "is-act" }),
                note: "Side by side. Source code changes many times a day; the dependency list changes perhaps once a week. The new order makes the frequent case fast and leaves the rare case exactly as it was.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Order layers by rate of change", items: [{ text: "1. base image (monthly)", cls: "is-done" }, { text: "2. system packages (monthly)", cls: "is-done" }, { text: "3. dependency manifest (weekly)", cls: "is-cmp" }, { text: "4. install dependencies (weekly)", cls: "is-cmp" }, { text: "5. application source (hourly)", cls: "is-act" }] },
                    { title: "Also worth doing", items: [{ text: "multi-stage: build fat, ship thin", cls: "is-done" }, { text: ".dockerignore excludes .git, node_modules", cls: "is-done" }, { text: "one RUN for apt-get update && install", cls: "is-done" }, { text: "pin the base image by digest", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> A Dockerfile is a cache key expressed as a list. Put what changes least at the top and what changes most at the bottom, because <em>invalidating a layer invalidates everything below it</em>. That one sentence explains almost every Dockerfile optimisation you will ever read.",
            });
            return f;
        }

        f.push({
            stage: codeHTML(BAD),
            note: "A perfectly ordinary Dockerfile. It works. The first build takes four minutes, which everyone accepts. The problem is that <em>every subsequent</em> build also takes four minutes.",
        });
        f.push({
            stage: panesHTML([
                { title: "Layers, bottom to top", stack: true, items: [{ text: "CMD python app.py — 0 B", cls: "is-cmp" }, { text: "RUN pip install — 312 MB", cls: "is-cmp" }, { text: "COPY . . — 8 MB", cls: "is-cmp" }, { text: "WORKDIR /app — 0 B", cls: "is-cmp" }, { text: "FROM python:3.14-slim — 130 MB", cls: "is-cmp" }] },
            ]),
            note: "An image is a stack of read-only layers, each one the filesystem diff produced by a single instruction. The container adds a thin writable layer on top at run time. Each layer's cache key is the instruction text plus the digest of everything beneath it.",
        });
        f.push({
            stage: codeHTML(BAD, { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-act" }),
            note: "<b>The first build.</b> Nothing is cached, so every line runs. Almost all of the four minutes is line 4: <code>pip install</code> downloads and builds 312 MB of packages. Each finished line is saved as a layer together with its cache key.",
        });
        f.push({
            stage: codeHTML(BAD, { 0: "is-done", 1: "is-done" }),
            note: "You fix a typo in <code>app.py</code> and rebuild. The base image and <code>WORKDIR</code> are untouched: two cache hits, instant.",
        });
        f.push({
            stage: codeHTML(BAD, { 0: "is-done", 1: "is-done", 2: "is-out" }),
            note: "<b>Line 3 is the problem.</b> <code>COPY . .</code> hashes the whole build context. One changed byte in one file changes that hash, so the layer is invalidated — correctly, but expensively.",
        });
        f.push({
            stage: codeHTML(BAD, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-act" }),
            note: "And because layers are a chain, <b>everything below an invalidated layer is invalidated too</b>. <code>pip install</code> re-runs: the network is hit, wheels are rebuilt, 312 MB is regenerated — all because a comment changed in a Python file.",
        });
        f.push({
            stage: panesHTML([
                { title: "Pushed to the registry again", items: [{ text: "COPY . . — 8 MB, new", cls: "is-out" }, { text: "RUN pip install — 312 MB, new", cls: "is-out" }] },
                { title: "Already there, skipped", items: [{ text: "FROM python:3.14-slim — 130 MB", cls: "is-done" }] },
            ]),
            note: "The cost does not end with the build. A rebuilt layer is a <em>new</em> layer, so <code>docker push</code> uploads 320 MB again, and every server that deploys the image downloads 320 MB again &mdash; for a one-line change.",
        });
        f.push({
            stage: codeHTML(BAD, { 0: "is-done", 1: "is-done", 2: "is-out", 3: "is-out", 4: "is-out" }),
            note: "<b>Conclusion.</b> Four minutes, on every commit, on every CI run, for every developer. Multiply by a team and this single line ordering is one of the largest, cheapest wins available in most pipelines. Switch the picker to see the fix.",
        });
        return f;
    },
};

/* ---- 5. What a container actually is ---- */

VIZ["container-isolation"] = {
    title: "A container is a process with a restricted view",
    legend: [["lg-act", "the container's process"], ["lg-done", "visible to it"], ["lg-out", "hidden or blocked"], ["lg-idle", "on the host"]],
    build() {
        const f = [];
        f.push({
            stage: panesHTML([
                { title: "Host — ps aux", items: [{ text: "PID 1     systemd" }, { text: "PID 812   sshd" }, { text: "PID 1140  dockerd" }, { text: "PID 4471  postgres" }, { text: "PID 9203  python app.py" }] },
            ]),
            note: "Start from the truth: there is no such thing as \"inside a container\". Every process in a container is an ordinary Linux process on the host kernel — here, <code>PID 9203</code>. <code>ps</code> on the host sees it like any other.",
        });
        f.push({
            stage: panesHTML([
                { title: "Host — ps aux", items: [{ text: "PID 1     systemd" }, { text: "PID 812   sshd" }, { text: "PID 1140  dockerd" }, { text: "PID 4471  postgres" }, { text: "PID 9203  python app.py", cls: "is-act" }] },
                { title: "Container — ps aux", items: [{ text: "PID 1     python app.py", cls: "is-act" }] },
            ]),
            note: "<b>The PID namespace.</b> The same process, asked from inside, calls itself <code>PID 1</code> and can see nothing else. Nothing was copied or emulated — the kernel simply answers the question differently depending on which namespace asked.",
        });
        f.push({
            stage: panesHTML([
                { title: "Host — ls /", items: [{ text: "bin  etc  home  usr  var" }, { text: "/home/dev/projects" }, { text: "/var/lib/docker  (image layers)" }] },
                { title: "Container — ls /", items: [{ text: "app  bin  etc  usr  var", cls: "is-done" }, { text: "/app/app.py", cls: "is-done" }, { text: "/home/dev — does not exist", cls: "is-out" }] },
            ]),
            note: "<b>The mount namespace.</b> The process gets its own root folder <code>/</code>, and that root is the unpacked image. It sees <code>/app/app.py</code> from the image and nothing of the host's <code>/home</code>. This is why the image must contain every file the program needs.",
        });
        f.push({
            stage: panesHTML([
                { title: "Namespaces — what it can see", items: [{ text: "pid — only its own processes", cls: "is-done" }, { text: "mnt — its own filesystem tree", cls: "is-done" }, { text: "net — its own interfaces and ports", cls: "is-done" }, { text: "uts — its own hostname", cls: "is-done" }, { text: "ipc — its own shared memory", cls: "is-done" }, { text: "user — its own uid mapping", cls: "is-done" }] },
            ]),
            note: "There are several namespaces and each one virtualises a different global resource. The <code>net</code> namespace is the one that explains ports: a container listening on <code>:5000</code> is not on the host's <code>:5000</code> at all, which is why <code>-p 8080:5000</code> has to exist.",
        });
        f.push({
            stage: panesHTML([
                { title: "Host — listening ports", items: [{ text: ":22    sshd" }, { text: ":5432  postgres" }, { text: ":5000  nobody: connection refused", cls: "is-out" }] },
                { title: "Container — listening ports", items: [{ text: ":5000  python app.py", cls: "is-act" }, { text: "its own address: 172.17.0.2", cls: "is-done" }] },
            ]),
            note: "<b>The net namespace in action.</b> The app listens on <code>:5000</code>, but inside its own network stack. On the host, <code>curl localhost:5000</code> is refused, because the host's port 5000 is a different port in a different namespace. Publishing with <code>-p</code> is what connects the two.",
        });
        f.push({
            stage: panesHTML([
                { title: "cgroups — what it may use", items: [{ text: "cpu.max  = 50 000 / 100 000", cls: "is-act" }, { text: "memory.max = 512 MiB", cls: "is-act" }, { text: "pids.max = 200", cls: "is-act" }, { text: "io.max = 10 MB/s", cls: "is-act" }] },
                { title: "Enforcement", items: [{ text: "CPU over limit → throttled", cls: "is-cmp" }, { text: "memory over limit → OOM-killed", cls: "is-out" }] },
            ]),
            note: "<b>cgroups</b> are the second half. Namespaces limit what a process can <em>see</em>; cgroups limit what it can <em>consume</em>. Note the asymmetry that bites people: exceeding the CPU limit slows you down, exceeding the memory limit kills you — instantly, with exit code 137 and no stack trace.",
        });
        f.push({
            stage: stackHTML(
                barsHTML([180, 290, 410, 505, 512], { 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-act", 4: "is-out" }),
                dataGridHTML([["memory used, MiB", "limit: memory.max = 512", "above the limit: killed, exit 137"]], { "0,0": "is-head", "0,1": "is-cmp", "0,2": "is-out" }),
            ),
            note: "<b>A limit in action.</b> The app leaks memory: <code>180</code>, <code>290</code>, <code>410</code>, <code>505</code> MiB. Nothing happens and nobody is warned. When it needs more than <code>512 MiB</code> the kernel kills the process at once: exit code <code>137</code>, and no last log line from your code.",
        });
        f.push({
            stage: panesHTML([
                { title: "Shared with the host", items: [{ text: "the kernel itself", cls: "is-out" }, { text: "kernel modules", cls: "is-out" }, { text: "the system clock", cls: "is-out" }, { text: "CPU vulnerabilities", cls: "is-out" }] },
                { title: "Not shared", items: [{ text: "filesystem tree", cls: "is-done" }, { text: "process table", cls: "is-done" }, { text: "network stack", cls: "is-done" }, { text: "installed packages", cls: "is-done" }] },
            ]),
            note: "<b>The security consequence.</b> A VM has its own kernel; a container borrows the host's. That is why containers boot in milliseconds and why a kernel exploit inside one is a host compromise. It is also why a Linux container cannot run on a Windows kernel — the \"it runs anywhere\" claim is really \"it runs on any host with a compatible kernel\".",
        });
        f.push({
            stage: panesHTML([
                { title: "Image — build time, immutable", items: [{ text: "read-only layers", cls: "is-done" }, { text: "identified by digest", cls: "is-done" }, { text: "shared between containers", cls: "is-done" }] },
                { title: "Container — run time, disposable", items: [{ text: "one writable layer", cls: "is-act" }, { text: "namespaces + cgroups", cls: "is-act" }, { text: "dies with its process", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> Image is to container as class is to object, and the writable layer is where the confusion lives: anything written there disappears when the container is replaced. Data you intend to keep goes in a <b>volume</b>; everything else should be treated as gone at every deploy. Containers make you honest about state.",
        });
        return f;
    },
};

/* ---- 6. The Kubernetes reconciliation loop ---- */

VIZ["k8s-reconcile"] = {
    title: "Kubernetes is one idea repeated: desired state vs actual state",
    legend: [["lg-act", "being acted on"], ["lg-done", "healthy"], ["lg-out", "gone"], ["lg-idle", "pending"]],
    build() {
        const W = 720;
        const H = 260;
        const draw = (desired, pods, ctrl = "n-idle", banner = "") => {
            let s = bandHTML(20, 20, 300, 210, "Desired state — what you declared, stored in etcd");
            s += boxHTML(50, 60, 240, 40, `replicas: ${desired}`, "n-cmp");
            s += boxHTML(50, 120, 240, 40, "image: api:v1.8.0", "n-cmp");
            s += boxHTML(50, 175, 240, 36, "selector: app=api", "n-cmp");
            s += boxHTML(350, 110, 60, 60, "loop", ctrl);
            s += arrowHTML(325, 128, 345, 128, ctrl === "n-idle" ? "e-idle" : "e-act");
            s += arrowHTML(415, 152, 435, 152, ctrl === "n-idle" ? "e-idle" : "e-act");
            s += bandHTML(440, 20, 260, 210, "Actual state — the cluster right now");
            pods.forEach((p, i) => {
                s += boxHTML(465, 55 + i * 52, 210, 40, p.label, p.state, p.sub || "");
            });
            if (banner) s += capHTML(360, 248, banner);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw(3, [], "n-idle"),
            note: "You do not tell Kubernetes to start containers. You write down what you want — three replicas of <code>api:v1.8.0</code> — and store it in the API server. Nothing is running yet; the desired state is just a record.",
        });
        f.push({
            stage: draw(3, [], "n-act"),
            note: "A <b>controller</b> wakes up. Its entire job, forever, is one comparison: <em>what did the user ask for, and what actually exists?</em> Right now that is 3 versus 0.",
        });
        f.push({
            stage: draw(3, [
                { label: "api-7d4-x9k", state: "n-act", sub: "Pending → ContainerCreating" },
                { label: "api-7d4-mq2", state: "n-act", sub: "Pending → ContainerCreating" },
                { label: "api-7d4-p8v", state: "n-act", sub: "Pending → ContainerCreating" },
            ], "n-act"),
            note: "It closes the gap by creating three Pods. The scheduler then picks a node for each, and the kubelet on that node pulls the image and starts the container. Notice that no single component does the whole job — each one watches, acts, and writes back.",
        });
        f.push({
            stage: draw(3, [
                { label: "api-7d4-x9k", state: "n-done", sub: "Running, ready" },
                { label: "api-7d4-mq2", state: "n-done", sub: "Running, ready" },
                { label: "api-7d4-p8v", state: "n-done", sub: "Running, ready" },
            ], "n-done"),
            note: "Desired equals actual. The loop does not stop — it keeps running, finds nothing to do, and sleeps. <b>A converged system and an idle system look identical from the outside.</b>",
        });
        f.push({
            stage: draw(3, [
                { label: "api-7d4-x9k", state: "n-done", sub: "Running, ready" },
                { label: "api-7d4-mq2", state: "n-out", sub: "node-2 lost" },
                { label: "api-7d4-p8v", state: "n-done", sub: "Running, ready" },
            ], "n-act"),
            note: "<b>A node dies.</b> Nobody paged anybody. After about a minute without a sign of life the node is marked <code>NotReady</code>, and after five more minutes (the default) its Pods are given up. Then the loop sees 2 actual against 3 desired — the same comparison as on the very first frame, with a different answer.",
        });
        f.push({
            stage: draw(3, [
                { label: "api-7d4-x9k", state: "n-done", sub: "Running, ready" },
                { label: "api-7d4-t3c", state: "n-act", sub: "scheduled on node-4" },
                { label: "api-7d4-p8v", state: "n-done", sub: "Running, ready" },
            ], "n-act"),
            note: "A replacement Pod appears on a healthy node — a <em>new</em> Pod with a new name and a new IP, not a repaired one. Pods are cattle: Kubernetes never fixes one, it replaces it. This is why your application must be able to die at any instant without corrupting anything.",
        });
        f.push({
            stage: draw(3, [
                { label: "api-7d4-x9k", state: "n-done", sub: "Running, ready" },
                { label: "api-7d4-t3c", state: "n-done", sub: "Running, ready" },
                { label: "api-7d4-p8v", state: "n-done", sub: "Running, ready" },
            ], "n-done", "self-healing is not a feature — it is the loop having nothing else to do"),
            note: "Converged again, with no human involvement. \"Self-healing\" sounds like magic; it is just this comparison running every few seconds forever.",
        });
        f.push({
            stage: panesHTML([
                { title: "You declare", items: [{ text: "Deployment: 3 × api:v1.9.0", cls: "is-cmp" }, { text: "Service: route to app=api", cls: "is-cmp" }, { text: "HPA: 3–20 pods at 70% CPU", cls: "is-cmp" }, { text: "Ingress: /api → svc api", cls: "is-cmp" }] },
                { title: "A controller reconciles it", items: [{ text: "ReplicaSet controller", cls: "is-act" }, { text: "endpoints controller", cls: "is-act" }, { text: "HPA controller", cls: "is-act" }, { text: "ingress controller", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> Every Kubernetes object works this way, including ones you write yourself with an operator. Learn the loop once and the API stops being a hundred unrelated resources — it becomes one pattern with a hundred instances. It also tells you how to debug: compare <code>spec</code> (desired) with <code>status</code> (actual), and read the events in between.",
        });
        return f;
    },
};

/* ---- 7. How traffic reaches a Pod ---- */

VIZ["k8s-networking"] = {
    title: "From a user's request to a Pod — and how readiness gates it",
    legend: [["lg-act", "handling the request"], ["lg-done", "ready"], ["lg-out", "removed from rotation"], ["lg-idle", "idle"]],
    build() {
        const W = 760;
        const H = 300;
        const draw = (states, endpoints, hop = -1, note = "") => {
            const S = (k) => states[k] || "n-idle";
            let s = boxHTML(20, 120, 110, 44, "user", S("user"));
            s += boxHTML(170, 120, 120, 44, "Ingress", S("ing"), "TLS, host + path rules");
            s += boxHTML(330, 120, 120, 44, "Service", S("svc"), "ClusterIP, stable DNS");
            const pods = [
                { y: 40, key: "p1", label: "api-x9k  10.1.4.7" },
                { y: 120, key: "p2", label: "api-mq2  10.1.5.2" },
                { y: 200, key: "p3", label: "api-p8v  10.1.6.9" },
            ];
            pods.forEach((p) => {
                s += boxHTML(560, p.y, 170, 44, p.label, S(p.key));
                const live = endpoints.includes(p.key);
                s += arrowHTML(455, 142, 554, p.y + 22, live ? (hop >= 3 && S(p.key) === "n-act" ? "e-act" : "e-done") : "e-idle");
            });
            s += arrowHTML(135, 142, 165, 142, hop >= 1 ? "e-act" : "e-idle");
            s += arrowHTML(295, 142, 325, 142, hop >= 2 ? "e-act" : "e-idle");
            s += capHTML(505, 270, `Endpoints: ${endpoints.length ? endpoints.length : "none"} ready`);
            if (note) s += capHTML(380, 290, note);
            return svgHTML(W, H, s);
        };
        const EP = ["p1", "p2", "p3"];
        const f = [];
        f.push({
            stage: draw({ p1: "n-done", p2: "n-done", p3: "n-done" }, EP),
            note: "Three Pods are running, each with its own IP on the cluster network. Those IPs are useless to a client: they change on every restart. Everything in this picture exists to hide that fact.",
        });
        f.push({
            stage: draw({ user: "n-act", p1: "n-done", p2: "n-done", p3: "n-done" }, EP, 0),
            note: "A user requests <code>https://api.example.com/orders</code>. DNS resolves to the cloud load balancer in front of the cluster's ingress controller.",
        });
        f.push({
            stage: draw({ user: "n-done", ing: "n-act", p1: "n-done", p2: "n-done", p3: "n-done" }, EP, 1),
            note: "<b>Ingress.</b> This is where TLS terminates and where host and path rules are applied — <code>api.example.com/orders</code> matches a rule pointing at the <code>api</code> Service. One load balancer, many services: that is the reason Ingress exists rather than giving every service its own.",
        });
        f.push({
            stage: draw({ user: "n-done", ing: "n-done", svc: "n-act", p1: "n-done", p2: "n-done", p3: "n-done" }, EP, 2),
            note: "<b>Service.</b> A stable virtual IP and a DNS name, <code>api.default.svc.cluster.local</code>, that never changes for the life of the Service. It is not a proxy process — it is a set of rules programmed into every node's kernel.",
        });
        f.push({
            stage: draw({ user: "n-done", ing: "n-done", svc: "n-done", p1: "n-done", p2: "n-act", p3: "n-done" }, EP, 3),
            note: "<b>The selector is the join.</b> The Service says <code>app=api</code>; the endpoints controller keeps a list of every <em>ready</em> Pod carrying that label, and one is chosen. Loose coupling by label rather than by address is what lets you replace all three Pods without touching the Service.",
        });
        f.push({
            stage: draw({ user: "n-done", ing: "n-done", svc: "n-done", p1: "n-done", p2: "n-done", p3: "n-out" }, ["p1", "p2"], 3, "readiness probe on api-p8v failed 3×"),
            note: "<b>Now the part people get wrong.</b> The third Pod's readiness probe starts failing — it is alive but cannot serve, say because its database pool is exhausted. The endpoints controller removes it from the list and traffic stops going there. The Pod is not restarted.",
        });
        f.push({
            stage: panesHTML([
                { title: "livenessProbe fails", items: [{ text: "the container is killed", cls: "is-out" }, { text: "and restarted in place", cls: "is-act" }, { text: "use for: deadlocked, unrecoverable", cls: "is-cmp" }] },
                { title: "readinessProbe fails", items: [{ text: "removed from Service endpoints", cls: "is-out" }, { text: "container keeps running", cls: "is-done" }, { text: "use for: warming up, dependency down", cls: "is-cmp" }] },
                { title: "startupProbe", items: [{ text: "holds the other two off", cls: "is-act" }, { text: "use for: slow JVM boots", cls: "is-cmp" }] },
            ]),
            note: "<b>The distinction that causes real outages.</b> Pointing <code>livenessProbe</code> at a check that touches your database means that when the database has a bad minute, Kubernetes restarts every Pod you own simultaneously and turns a slow dependency into a full outage. Liveness answers \"is this process broken?\"; readiness answers \"should I send it traffic right now?\".",
        });
        f.push({
            stage: draw({ user: "n-done", ing: "n-done", svc: "n-done", p1: "n-done", p2: "n-done", p3: "n-done" }, EP, 3),
            note: "<b>The conclusion worth memorising.</b> Pod IPs are ephemeral, labels are the contract, and the endpoint list is the only thing standing between a broken Pod and your users. When traffic goes somewhere it should not, check the labels and <code>kubectl get endpointslices</code> before you suspect anything more exotic.",
        });
        return f;
    },
};

/* ---- 8. Infrastructure as code: plan and drift ---- */

VIZ["iac-plan"] = {
    title: "Plan, apply, and the state file in the middle",
    legend: [["lg-act", "changing"], ["lg-done", "matches"], ["lg-out", "differs"], ["lg-idle", "not evaluated"]],
    options: [
        { value: "create", label: "A first apply" },
        { value: "drift", label: "Drift — someone edited the console" },
    ],
    build(option = "create") {
        const f = [];
        const three = (code, state, real, marks = {}) =>
            panesHTML([
                { title: "Code — what you wrote", items: code },
                { title: "State — what IaC believes", items: state, empty: "empty" },
                { title: "Cloud — what exists", items: real, empty: "nothing" },
            ]) + (marks.extra || "");

        if (option === "drift") {
            f.push({
                stage: three(
                    [{ text: "instance_type = t3.small", cls: "is-done" }, { text: "count = 2", cls: "is-done" }],
                    [{ text: "instance_type = t3.small", cls: "is-done" }, { text: "count = 2", cls: "is-done" }],
                    [{ text: "i-0a1  t3.small", cls: "is-done" }, { text: "i-0b2  t3.small", cls: "is-done" }]
                ),
                note: "A converged system: code, state and reality agree. This is the only configuration in which an <code>apply</code> is boring, and boring is the goal.",
            });
            f.push({
                stage: three(
                    [{ text: "instance_type = t3.small", cls: "is-done" }, { text: "count = 2", cls: "is-done" }],
                    [{ text: "instance_type = t3.small", cls: "is-done" }, { text: "count = 2", cls: "is-done" }],
                    [{ text: "i-0a1  t3.large", cls: "is-out" }, { text: "i-0b2  t3.small", cls: "is-done" }]
                ),
                note: "<b>3 a.m.</b> An engineer resizes an instance in the console to end an incident. Entirely the right call at the time. But now reality has moved and the two records of intent have not — this is <b>drift</b>.",
            });
            f.push({
                stage: three([{ text: "instance_type = t3.small", cls: "is-done" }], [{ text: "instance_type = t3.small", cls: "is-out" }], [{ text: "i-0a1  t3.large", cls: "is-out" }]),
                note: "Nobody sees it yet. No tool is watching: unlike a Kubernetes controller, Terraform compares only when you run it. State still says <code>t3.small</code>.",
            });
            f.push({
                stage: three([{ text: "instance_type = t3.small", cls: "is-done" }], [{ text: "refreshed: t3.large", cls: "is-act" }], [{ text: "i-0a1  t3.large", cls: "is-act" }]),
                note: "Days later someone runs <code>terraform plan</code> for an unrelated change. The first step asks the cloud API what <code>i-0a1</code> looks like today.",
            });
            f.push({
                stage: codeHTML([
                    "$ terraform plan",
                    "aws_instance.web[0]: Refreshing state... [id=i-0a1]",
                    "",
                    "  ~ resource \"aws_instance\" \"web\" {",
                    "      ~ instance_type = \"t3.large\" -> \"t3.small\"",
                    "    }",
                    "",
                    "Plan: 0 to add, 1 to change, 0 to destroy.",
                ], { 1: "is-act", 4: "is-out", 7: "is-cmp" }),
                note: "<b>Plan refreshes first.</b> It reads the live resource, compares it to state, then compares state to code. It has found the drift and intends to undo it — <em>silently reverting the fix that ended your incident</em> (with a stop and start of the machine), in the middle of a routine deploy of something unrelated.",
            });
            f.push({
                stage: three([{ text: "instance_type = t3.large", cls: "is-act" }, { text: "count = 2", cls: "is-done" }], [{ text: "i-0a1  t3.large", cls: "is-done" }], [{ text: "i-0a1  t3.large", cls: "is-done" }, { text: "i-0b2  t3.small", cls: "is-cmp" }]),
                note: "Keeping the fix means writing it into the code. Note that <code>count = 2</code> share one setting, so this now asks for <code>t3.large</code> on both.",
            });
            f.push({
                stage: codeHTML(["$ terraform plan","  ~ resource \"aws_instance\" \"web[1]\" {","      ~ instance_type = \"t3.small\" -> \"t3.large\"","    }","Plan: 0 to add, 1 to change, 0 to destroy."], {"2":"is-act","4":"is-cmp"}),
                note: "The next plan leaves <code>i-0a1</code> alone and resizes <code>i-0b2</code>. Now the diff is one you chose and a reviewer can approve.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Wrong reactions", items: [{ text: "apply and hope", cls: "is-out" }, { text: "delete the state file", cls: "is-out" }, { text: "stop using IaC for this", cls: "is-out" }] },
                    { title: "Right reactions", items: [{ text: "codify it: change the code to t3.large", cls: "is-done" }, { text: "or revert it deliberately, in hours", cls: "is-done" }, { text: "run plan on a schedule to detect drift", cls: "is-done" }, { text: "remove console write access", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> Drift is not a tooling failure, it is a process failure: two sources of truth were allowed to exist. The durable fix is to make the console read-only for humans, so that the only way to change infrastructure is the way that leaves a reviewable record.",
            });
            f.push({
                stage: panesHTML([
                    { title: "The state file is dangerous", items: [{ text: "contains secrets in plain text", cls: "is-out" }, { text: "concurrent applies corrupt it", cls: "is-out" }, { text: "losing it orphans every resource", cls: "is-out" }] },
                    { title: "So it must be", items: [{ text: "remote (S3, GCS, HCP Terraform)", cls: "is-done" }, { text: "locked (S3: use_lockfile = true)", cls: "is-done" }, { text: "versioned and encrypted", cls: "is-done" }, { text: "one state per environment", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> The state file is the most valuable and least protected artifact in most infrastructure repositories. Never on a laptop, never in Git, always locked — two engineers running <code>apply</code> at once against unlocked state is a genuinely bad afternoon.",
            });
            return f;
        }

        f.push({
            stage: three(
                [{ text: "aws_s3_bucket reports", cls: "is-act" }, { text: "aws_s3_bucket_versioning reports", cls: "is-act" }],
                [],
                []
            ),
            note: "You write what you want to exist. Note the grammar: this is a <em>declaration</em>, not a script. There is no \"create the bucket\" instruction anywhere, and that is what makes running it twice safe.",
        });
        f.push({
            stage: panesHTML([{ title: "terraform init", items: [{ text: "reads required_providers", cls: "is-act" }, { text: "downloads hashicorp/aws", cls: "is-act" }] }, { title: "State", items: [{ text: "empty", cls: "is-cmp" }] }, { title: "Cloud", items: [{ text: "nothing yet", cls: "is-cmp" }] }]),
            note: "State is <b>empty</b> and the cloud has nothing. <code>terraform init</code> downloads the AWS provider, the plugin that knows how to talk to the real API.",
        });
        f.push({
            stage: codeHTML([
                "$ terraform plan",
                "",
                "  + resource \"aws_s3_bucket\" \"reports\" {",
                "      + bucket = \"acme-reports\"",
                "    }",
                "  + resource \"aws_s3_bucket_versioning\" \"reports\" {",
                "      + versioning_configuration { status = \"Enabled\" }",
                "    }",
                "",
                "Plan: 2 to add, 0 to change, 0 to destroy.",
            ], { 0: "is-act", 9: "is-done" }),
            note: "<b>Plan</b> is a dry run, and it is the single most valuable habit in infrastructure work: a reviewable diff of what is about to happen to production, produced before anything happens. Read the last line first — <code>0 to destroy</code> is the number that ruins weekends.",
        });
        f.push({
            stage: three([{ text: "aws_s3_bucket reports", cls: "is-act" }, { text: "aws_s3_bucket_versioning reports", cls: "is-act" }], [{ text: "(still empty)", cls: "is-cmp" }], [{ text: "not created yet", cls: "is-cmp" }]),
            note: "A plan changes nothing. In a team the plan runs on the pull request, a colleague reads it, and only the merge to <code>main</code> leads to apply.",
        });
        f.push({
            stage: three([{ text: "aws_s3_bucket reports", cls: "is-act" }, { text: "aws_s3_bucket_versioning reports", cls: "is-act" }], [{ text: "aws_s3_bucket.reports", cls: "is-act" }], [{ text: "s3://acme-reports", cls: "is-act" }]),
            note: "Apply follows the dependency graph: versioning refers to the bucket, so the <b>bucket is created first</b>. Its id is written to state as soon as it exists.",
        });
        f.push({
            stage: three(
                [{ text: "aws_s3_bucket reports", cls: "is-done" }, { text: "aws_s3_bucket_versioning reports", cls: "is-done" }],
                [{ text: "aws_s3_bucket.reports", cls: "is-act" }, { text: "id = acme-reports", cls: "is-act" }],
                [{ text: "s3://acme-reports", cls: "is-done" }, { text: "versioning: enabled", cls: "is-done" }]
            ),
            note: "<b>Apply.</b> The resources are created and — critically — recorded in <b>state</b>. State is the map from your symbolic name <code>aws_s3_bucket.reports</code> to the real-world id. Without it, the tool cannot tell \"create a new bucket\" from \"this bucket is already mine\".",
        });
        f.push({
            stage: codeHTML([
                "$ terraform apply     # run again, unchanged",
                "",
                "No changes. Your infrastructure matches the configuration.",
            ], { 2: "is-done" }),
            note: "<b>Idempotence.</b> Running it again does nothing, because the tool computes a diff rather than replaying commands. This is the property that separates infrastructure as code from a folder of shell scripts: the code describes the destination, so it is safe to run from any starting point.",
        });
        f.push({
            stage: codeHTML(["  # change the bucket name in the code","-/+ resource \"aws_s3_bucket\" \"reports\" {","      ~ bucket = \"acme-reports\" -> \"acme-sales\"  # forces replacement","    }","","Plan: 2 to add, 0 to change, 2 to destroy."], {"1":"is-out","5":"is-out"}),
            note: "<b>The dangerous case.</b> Some settings cannot be changed in place. <code>-/+</code> means destroy and create again, and here the versioning resource goes with the bucket. Always search the plan for it.",
        });
        f.push({
            stage: panesHTML([
                { title: "Declarative — what you want", items: [{ text: "Terraform, CloudFormation", cls: "is-done" }, { text: "Kubernetes manifests", cls: "is-done" }, { text: "safe to re-run", cls: "is-done" }, { text: "diffable before applying", cls: "is-done" }] },
                { title: "Imperative — how to get there", items: [{ text: "shell scripts, aws cli", cls: "is-act" }, { text: "must handle \"already exists\"", cls: "is-out" }, { text: "order-dependent", cls: "is-out" }, { text: "no diff, no dry run", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Declarative tools let you review a change before it happens and re-run it without fear; imperative ones force you to encode every possible starting state yourself. That is the whole argument, and it is why every serious infrastructure tool of the last decade is declarative. Switch the picker to see what happens when reality changes behind its back.",
        });
        return f;
    },
};

/* ---- 9. The CI pipeline ---- */

VIZ["ci-pipeline"] = {
    title: "A pipeline is a series of gates, ordered by cost",
    legend: [["lg-act", "running"], ["lg-done", "passed"], ["lg-out", "failed"], ["lg-idle", "not started"]],
    build() {
        const W = 760;
        const H = 250;
        const STAGES = [
            { label: "lint", sub: "8 s" },
            { label: "unit tests", sub: "45 s" },
            { label: "build image", sub: "70 s" },
            { label: "integration", sub: "4 min" },
            { label: "push + deploy", sub: "60 s" },
        ];
        const draw = (states, banner = "") => {
            let s = boxHTML(20, 100, 90, 44, "push", states.push || "n-idle");
            STAGES.forEach((st, i) => {
                s += boxHTML(140 + i * 122, 100, 106, 44, st.label, states[i] || "n-idle", st.sub);
                s += arrowHTML(120 + i * 122, 122, 136 + i * 122, 122, states[i] && states[i] !== "n-idle" ? "e-act" : "e-idle");
            });
            if (banner) s += capHTML(W / 2, 200, banner);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw({ push: "n-act" }),
            note: "A developer pushes a commit. Everything that follows is automatic, and the only decision the pipeline ever makes is binary: <em>may this change proceed?</em>",
        });
        f.push({
            stage: draw({ push: "n-done", 0: "n-act" }),
            note: "<b>Lint and format first</b> — eight seconds. Cheap checks go at the front so that the common, trivial failures are reported before you have spent four minutes of compute discovering them.",
        });
        f.push({
            stage: draw({ push: "n-done", 0: "n-done", 1: "n-act" }),
            note: "<b>Unit tests.</b> No network, no database, no clock. They are fast because they are isolated, and they are worth having because a red unit test names the broken function rather than the broken system.",
        });
        f.push({
            stage: draw({ push: "n-done", 0: "n-done", 1: "n-out" }, "pipeline stops here — nothing downstream runs"),
            note: "<b>Fail fast.</b> A test fails and everything after it is cancelled. This is not merely tidy: the value of CI is the <em>latency</em> between making a mistake and being told about it. A pipeline that reports failure in 53 seconds changes behaviour; one that reports in 40 minutes gets ignored.",
        });
        f.push({
            stage: draw({ push: "n-done", 0: "n-done", 1: "n-done", 2: "n-act" }),
            note: "The developer fixes it and pushes again. This time the tests pass and the image is built — <b>once</b>, tagged with the commit SHA, and pushed. Every later stage refers to this exact digest.",
        });
        f.push({
            stage: draw({ push: "n-done", 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-act" }),
            note: "<b>Integration tests</b> run against the real artifact with real dependencies started as containers. Slow and worth it — but only after the cheap gates have passed, which is why they sit fourth and not first.",
        });
        f.push({
            stage: draw({ push: "n-done", 0: "n-done", 1: "n-done", 2: "n-done", 3: "n-done", 4: "n-done" }, "green on main → deployable artifact"),
            note: "Green. The output of CI is not a passing badge, it is a <b>candidate artifact plus the evidence that it passed</b>. Continuous delivery is what happens next; continuous integration ends here.",
        });
        f.push({
            stage: panesHTML([
                { title: "Run on every push", items: [{ text: "lint, types, format", cls: "is-done" }, { text: "unit tests", cls: "is-done" }, { text: "secret scan", cls: "is-done" }, { text: "build", cls: "is-done" }] },
                { title: "Run on merge to main", items: [{ text: "integration + contract tests", cls: "is-act" }, { text: "image scan, SBOM, sign", cls: "is-act" }, { text: "deploy to staging", cls: "is-act" }] },
                { title: "Run nightly", items: [{ text: "full end-to-end suite", cls: "is-cmp" }, { text: "load and soak tests", cls: "is-cmp" }, { text: "dependency updates", cls: "is-cmp" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Not every check belongs on every push. Order the pipeline by <em>cost of running</em> divided by <em>probability of catching something</em>, and move anything slow and rarely-triggered to a schedule. The target most teams should aim at is under ten minutes from push to verdict — beyond that, developers context-switch, and a pipeline nobody waits for stops being a gate at all.",
        });
        return f;
    },
};

/* ---- 10. The test pyramid ---- */

VIZ["test-pyramid"] = {
    title: "Where tests should live, and what happens when they do not",
    legend: [["lg-done", "fast and cheap"], ["lg-cmp", "medium"], ["lg-out", "slow and flaky"], ["lg-act", "the shape you want"]],
    build() {
        const f = [];
        f.push({
            stage: panesHTML([
                { title: "End-to-end — browser, full stack", items: [{ text: "12 tests · 14 min · flaky", cls: "is-out" }] },
                { title: "Integration — service + real deps", items: [{ text: "180 tests · 4 min", cls: "is-cmp" }] },
                { title: "Unit — one function, no I/O", items: [{ text: "3 400 tests · 40 s", cls: "is-done" }] },
            ]),
            note: "The shape you want: many cheap tests, few expensive ones. The reasoning is not aesthetic — it is that a failing unit test names one function, while a failing end-to-end test names <em>the system</em> and leaves you to find out which of forty components moved.",
        });
        f.push({
            stage: panesHTML([
                { title: "Unit — what it proves", items: [{ text: "this function is correct", cls: "is-done" }, { text: "runs in milliseconds", cls: "is-done" }, { text: "fails with a precise location", cls: "is-done" }, { text: "cannot catch wiring mistakes", cls: "is-out" }] },
            ]),
            note: "<b>Unit tests</b> are fast because they touch nothing outside the process. That is also their blind spot: every bug that lives in the space <em>between</em> two correct components is invisible to them. A suite of only unit tests can be 100% green on a system that cannot start.",
        });
        f.push({
            stage: panesHTML([
                { title: "Integration — what it proves", items: [{ text: "the SQL is valid", cls: "is-done" }, { text: "the migration applies", cls: "is-done" }, { text: "serialisation matches", cls: "is-done" }, { text: "needs real dependencies", cls: "is-cmp" }] },
            ]),
            note: "<b>Integration tests</b> start a real database and a real queue in containers and exercise the seams. This is where mocking stops helping: a mocked database happily accepts SQL that the real one rejects, so the mock proves your code matches your assumptions rather than reality.",
        });
        f.push({
            stage: panesHTML([
                { title: "End-to-end — what it proves", items: [{ text: "a user can actually check out", cls: "is-done" }, { text: "slow: minutes per run", cls: "is-out" }, { text: "flaky: timing, network, data", cls: "is-out" }, { text: "expensive to diagnose", cls: "is-out" }] },
            ]),
            note: "<b>End-to-end tests</b> are the only ones that answer the question the business asks. Keep a handful covering the paths that generate revenue, and resist the urge to grow them — every one you add is a small permanent tax on every deploy.",
        });
        f.push({
            stage: panesHTML([
                { title: "The ice-cream cone — how it actually ends up", items: [{ text: "E2E: 900 tests · 3 h · 8% flaky", cls: "is-out" }, { text: "Integration: 120 tests", cls: "is-cmp" }, { text: "Unit: 200 tests", cls: "is-act" }] },
                { title: "What it costs", items: [{ text: "nightly-only feedback", cls: "is-out" }, { text: "\"just re-run it\" culture", cls: "is-out" }, { text: "red main is normal", cls: "is-out" }, { text: "tests get disabled, not fixed", cls: "is-out" }] },
            ]),
            note: "<b>The failure mode has a name.</b> Teams that test through the UI because it is the easiest place to start invert the pyramid. The end state is predictable: the suite takes hours, a few percent of failures are noise, and once people learn to re-run rather than investigate, the suite has stopped being a signal — you are paying full price for it and getting nothing.",
        });
        f.push({
            stage: panesHTML([
                { title: "Diagnose your suite", items: [{ text: "how long to first red? ", cls: "is-act" }, { text: "what % of failures are real?", cls: "is-act" }, { text: "when did anyone last fix a flake?", cls: "is-act" }] },
                { title: "Fix in this order", items: [{ text: "1. delete or quarantine flakes", cls: "is-done" }, { text: "2. push assertions down a level", cls: "is-done" }, { text: "3. contract tests instead of E2E", cls: "is-done" }, { text: "4. parallelise what is left", cls: "is-done" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> A test suite has exactly one job: to be <em>believed</em>. Speed and precision are how it earns that, and a flaky test is worse than no test because it trains the team to ignore red. When the pipeline is slow, the fix is almost never more machines — it is moving assertions to the cheapest level that can still catch the bug.",
        });
        return f;
    },
};

/* ---- 11. Deployment strategies ---- */

VIZ["deploy-strategies"] = {
    title: "Four ways to replace v1 with v2",
    legend: [["lg-done", "serving"], ["lg-act", "starting or changing"], ["lg-out", "down, draining or failing"], ["lg-idle", "idle"]],
    options: [
        { value: "recreate", label: "Recreate" },
        { value: "rolling", label: "Rolling update" },
        { value: "blue-green", label: "Blue-green" },
        { value: "canary", label: "Canary" },
    ],
    build(option = "rolling") {
        const f = [];
        const fleet = (arr, marks, tags) => cellsHTML(arr, marks, tags);
        const traffic = (v1, v2, err = null) =>
            panesHTML([
                { title: "Traffic to v1", items: [{ text: `${v1}%`, cls: v1 ? "is-cmp" : "is-ghost" }] },
                { title: "Traffic to v2", items: [{ text: `${v2}%`, cls: v2 ? "is-done" : "is-ghost" }] },
                { title: "Error rate", items: [{ text: err === null ? "—" : err, cls: err && err !== "0.2%" ? "is-out" : "is-done" }] },
            ]);

        if (option === "recreate") {
            f.push({ stage: fleet(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(100, 0, "0.2%"), note: "Four instances of v1, serving all traffic. The starting point for every strategy on this page." });
            f.push({
                stage: fleet(["v1","v1","v1","v1"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }) + traffic(100, 0, "0.2%"),
                note: "The deploy starts: all four v1 instances get <code>SIGTERM</code> at once and finish their open requests. No v2 exists yet.",
            });
            f.push({ stage: fleet(["—", "—", "—", "—"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }) + traffic(0, 0, "100%"), note: "<b>Recreate:</b> stop everything first. The site is down. This is not a strawman — it is what a plain <code>docker compose up</code> or an in-place package upgrade does by default." });
            f.push({
                stage: fleet(["—","—","—","v2"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-active" }) + traffic(0, 0, "100%"),
                note: "v1 is gone and v2 is still booting. Every request fails during this gap: pulling the image and starting the app both count as downtime.",
            });
            f.push({ stage: fleet(["v2", "v2", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(0, 100, "0.2%"), note: "All four v2 instances are up and traffic returns. Depending on your boot time, the outage lasted between twenty seconds and five minutes, and the whole user base experienced it." });
            f.push({
                stage: fleet(["v2","v2","v2","v2"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out" }) + traffic(0, 100, "6.3%"),
                note: "<b>If v2 is broken</b>, everyone sees it at once, and going back means a second full stop and start: more downtime to undo the first deploy.",
            });
            f.push({
                stage: fleet(["v1","v1","v1","v1"], { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }) + traffic(100, 0, "—"),
                note: "The rollback starts v1 again from nothing. Its boot time is added to the outage.",
            });
            f.push({
                stage: panesHTML([{ title: "v1 and v2 together", items: [{ text: "never happens", cls: "is-done" }] }, { title: "Downtime", items: [{ text: "on deploy", cls: "is-out" }, { text: "again on rollback", cls: "is-out" }] }]),
                note: "What you get for the outage: the two versions never run side by side, so they never have to be compatible with each other.",
            });
            f.push({ stage: panesHTML([{ title: "Recreate gives you", items: [{ text: "one version at a time", cls: "is-done" }, { text: "no extra capacity", cls: "is-done" }] }, { title: "Recreate costs you", items: [{ text: "downtime on every deploy", cls: "is-out" }, { text: "a slow rollback", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Recreate is the only strategy with planned downtime. It is still the right answer for a schema change the two versions cannot share, a licensing constraint on concurrent instances, a batch worker where a maintenance window is free. Simplicity has real value — just choose it deliberately rather than by default." });
            return f;
        }

        if (option === "blue-green") {
            f.push({ stage: fleet(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }, { 0: "blue", 1: "blue", 2: "blue", 3: "blue" }) + traffic(100, 0, "0.2%"), note: "<b>Blue-green.</b> Blue is production. Nothing about it will be touched during this deploy." });
            f.push({ stage: fleet(["v1", "v1", "v1", "v1", "v2", "v2", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active", 5: "is-active", 6: "is-active", 7: "is-active" }, { 4: "green", 5: "green", 6: "green", 7: "green" }) + traffic(100, 0, "0.2%"), note: "A complete second fleet — green — is built alongside it. You are paying for double capacity for the length of the deploy, and that cost <em>is</em> the strategy." });
            f.push({ stage: fleet(["v1", "v1", "v1", "v1", "v2", "v2", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 7: "is-cmp" }) + traffic(100, 0, "0.2%"), note: "Green is fully warmed and smoke-tested against production dependencies while still receiving no user traffic. This is the phase you cannot get any other way." });
            f.push({ stage: fleet(["v1", "v1", "v1", "v1", "v2", "v2", "v2", "v2"], { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-done", 5: "is-done", 6: "is-done", 7: "is-done" }) + traffic(0, 100, "0.2%"), note: "<b>The cutover is one atomic change</b> — a load balancer target group, a DNS weight, a service selector. Every user moves at the same instant, so there is never a moment when two versions are both live." });
            f.push({
                stage: panesHTML([{ title: "Blue (v1)", items: [{ text: "4 instances, idle", cls: "is-cmp" }, { text: "still warm", cls: "is-done" }, { text: "switch back = one change", cls: "is-act" }] }, { title: "Green (v2)", items: [{ text: "100% of traffic", cls: "is-done" }, { text: "being watched", cls: "is-act" }] }]),
                note: "Keep blue running for a while after the switch. It is idle and costs money, but it is your way back.",
            });
            f.push({ stage: fleet(["v1", "v1", "v1", "v1", "v2", "v2", "v2", "v2"], { 0: "is-dim", 1: "is-dim", 2: "is-dim", 3: "is-dim", 4: "is-out", 5: "is-out", 6: "is-out", 7: "is-out" }) + traffic(100, 0, "4.1%"), note: "<b>Something is wrong.</b> Errors jump. The rollback is the same switch in the other direction and it takes seconds, because blue was never destroyed — it was sitting there, warm, the entire time." });
            f.push({
                stage: fleet(["v1","v1","v1","v1","v2","v2","v2","v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-out", 5: "is-out", 6: "is-out", 7: "is-out" }) + traffic(100, 0, "0.2%"),
                note: "Users are back on v1 and the error rate is normal again. Green stays up with no traffic, so you can look at what went wrong.",
            });
            f.push({ stage: panesHTML([{ title: "Blue-green gives you", items: [{ text: "instant, tested rollback", cls: "is-done" }, { text: "no mixed-version window", cls: "is-done" }, { text: "verify before any user sees it", cls: "is-done" }] }, { title: "Blue-green costs you", items: [{ text: "2× infrastructure during deploy", cls: "is-out" }, { text: "shared database still needs care", cls: "is-out" }, { text: "in-flight sessions cut over abruptly", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Blue-green buys you a rollback measured in seconds, and pays for it in duplicated capacity. Note the asterisk that catches everyone: the two fleets usually share one database, so the <em>schema</em> must be compatible with both versions — blue-green does not roll back a migration." });
            return f;
        }

        if (option === "canary") {
            f.push({ stage: fleet(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(100, 0, "0.2%"), note: "<b>Canary.</b> The question this strategy answers is different from the others: not \"how do we avoid downtime\" but <em>\"how few users must see this change before we can tell whether it is good?\"</em>" });
            f.push({ stage: fleet(["v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }) + traffic(95, 5, "0.2%"), note: "One instance runs v2 and takes 5% of traffic. Now you wait — and while you wait you watch error rate, latency percentiles and a business metric like checkout completions, compared against the v1 group." });
            f.push({
                stage: panesHTML([{ title: "v1 group (95%)", items: [{ text: "errors 0.2%", cls: "is-done" }, { text: "p99 180 ms", cls: "is-done" }] }, { title: "v2 canary (5%)", items: [{ text: "errors 0.2%", cls: "is-done" }, { text: "p99 185 ms", cls: "is-done" }] }, { title: "Analysis", items: [{ text: "within limits → promote", cls: "is-act" }] }]),
                note: "The analysis step compares v2 with v1 <b>over the same minutes</b>. A busy hour or a slow database hits both groups, so only a real difference stands out.",
            });
            f.push({ stage: fleet(["v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(75, 25, "0.2%"), note: "Ten minutes of clean signal, so promote to 25%. Each step is a decision with evidence behind it, which is precisely what a big-bang deploy never gives you." });
            f.push({ stage: fleet(["v1", "v1", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out" }) + traffic(50, 50, "3.8%"), note: "<b>At 50%, latency degrades and errors climb.</b> Half your users are affected — but only half, and you found out from a metric rather than from support tickets." });
            f.push({
                stage: panesHTML([{ title: "v1 group", items: [{ text: "errors 0.2%", cls: "is-done" }] }, { title: "v2 group", items: [{ text: "errors 3.8%", cls: "is-out" }] }, { title: "Limit: 1%", items: [{ text: "failed → abort", cls: "is-out" }] }]),
                note: "The check for this step fails: v2 is at <code>3.8%</code> errors against a limit of 1%. No further promotion happens.",
            });
            f.push({ stage: fleet(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(100, 0, "0.2%"), note: "Automatic rollback: the analysis step failed its threshold, so traffic returns to v1 with no human in the loop. The important word is <b>automatic</b> — a canary that needs someone to be watching a dashboard at 2 a.m. is just a slow deploy." });
            f.push({ stage: panesHTML([{ title: "You need for a real canary", items: [{ text: "traffic splitting (mesh or LB)", cls: "is-act" }, { text: "per-version metrics", cls: "is-act" }, { text: "an automated analysis step", cls: "is-act" }, { text: "enough traffic to be significant", cls: "is-act" }] }, { title: "Canary is weak when", items: [{ text: "traffic is low — no signal", cls: "is-out" }, { text: "the bug is data-dependent", cls: "is-out" }, { text: "versions cannot coexist", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Canary is the only strategy that treats a deploy as an <em>experiment</em> rather than an event. It requires real observability to work — without per-version metrics you are not running a canary, you are running a rolling update with extra steps and more confidence than you have earned." });
            return f;
        }

        f.push({ stage: fleet(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(100, 0, "0.2%"), note: "<b>Rolling update</b> — the Kubernetes default, and the right default. Four Pods of v1 serving all traffic." });
        f.push({ stage: fleet(["v1", "v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }) + traffic(100, 0, "0.2%"), note: "<code>maxSurge: 1</code> permits one extra Pod above the desired count, so a v2 Pod starts <em>before</em> anything is removed. Capacity never dips below 100% — that is what surge buys." });
        f.push({ stage: fleet(["v1", "v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out", 4: "is-done" }) + traffic(75, 25, "0.2%"), note: "The new Pod passes its readiness probe and joins the Service endpoints. Only now is an old Pod sent <code>SIGTERM</code> and drained. <b>Readiness is the gate</b>: without a correct probe the rollout advances into Pods that cannot serve, and you get an outage with a perfectly green deploy log." });
        f.push({ stage: fleet(["v1", "v1", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(50, 50, "0.2%"), note: "Repeat. Note that <b>both versions are serving simultaneously</b> for the whole rollout. Your v2 must therefore tolerate v1's messages, v1's cache entries and v1's database schema — this is the constraint people forget until a rollout half-fails." });
        f.push({ stage: fleet(["v2", "v2", "v2", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }) + traffic(25, 75, "0.2%"), note: "Each step is the same pair of moves: the new Pod becomes Ready, then one v1 Pod drains. One v1 Pod is left, and it takes about a quarter of the traffic until the last v2 Pod replaces it." });
        f.push({ stage: fleet(["v2", "v2", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(0, 100, "0.2%"), note: "Rollout complete, no downtime, no extra fleet, one Pod of extra capacity at peak. Cheap and safe for the ordinary case." });
        f.push({ stage: fleet(["v2", "v1", "v1", "v1"], { 0: "is-out", 1: "is-done", 2: "is-done", 3: "is-done" }) + traffic(100, 0, "1.1%"), note: "<b>And the rollback:</b> Kubernetes keeps the previous ReplicaSet, so <code>kubectl rollout undo</code> is another rolling update in reverse. Safe, but <em>gradual</em> — minutes, not the seconds blue-green gives you. That difference is the entire reason the other strategies exist." });
        f.push({
            stage: panesHTML([
                { title: "Recreate", items: [{ text: "downtime: yes", cls: "is-out" }, { text: "cost: 1×", cls: "is-done" }, { text: "rollback: slow", cls: "is-out" }] },
                { title: "Rolling", items: [{ text: "downtime: no", cls: "is-done" }, { text: "cost: 1× + surge", cls: "is-done" }, { text: "rollback: minutes", cls: "is-cmp" }] },
                { title: "Blue-green", items: [{ text: "downtime: no", cls: "is-done" }, { text: "cost: 2×", cls: "is-out" }, { text: "rollback: seconds", cls: "is-done" }] },
                { title: "Canary", items: [{ text: "downtime: no", cls: "is-done" }, { text: "cost: 1× + analysis", cls: "is-cmp" }, { text: "rollback: automatic", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> You are choosing a position on one axis: <em>how much do you pay, up front and continuously, to shorten the time between shipping a mistake and undoing it?</em> Rolling is the sensible default; blue-green when a slow rollback is unacceptable; canary when you have the traffic and the metrics to make a statistical judgement. All four assume the database can serve both versions — none of them solve that for you.",
        });
        return f;
    },
};

/* ---- 12. GitOps ---- */

VIZ["gitops"] = {
    title: "Push deployment vs pull-based GitOps",
    legend: [["lg-act", "acting"], ["lg-done", "converged"], ["lg-out", "drift or risk"], ["lg-idle", "waiting"]],
    options: [
        { value: "push", label: "Push — CI deploys into the cluster" },
        { value: "pull", label: "Pull — an agent reconciles from Git" },
    ],
    build(option = "push") {
        const W = 740;
        const H = 240;
        const f = [];

        if (option === "pull") {
            const draw = (git, agent, cluster, arrows = {}, banner = "") => {
                let s = boxHTML(30, 100, 130, 46, "Git repo", git, "manifests, per env");
                s += boxHTML(250, 100, 150, 46, "CI", "n-cmp", "builds + writes the tag");
                s += bandHTML(470, 30, 250, 180, "cluster");
                s += boxHTML(500, 60, 190, 42, "agent (Argo / Flux)", agent);
                s += boxHTML(500, 140, 190, 42, "workloads", cluster);
                s += arrowHTML(405, 122, 496, 92, arrows.pull || "e-idle", "polls");
                s += arrowHTML(595, 108, 595, 134, arrows.apply || "e-idle");
                s += arrowHTML(165, 122, 245, 122, arrows.ci || "e-idle");
                if (banner) s += capHTML(370, 228, banner);
                return svgHTML(W, H, s);
            };
            f.push({ stage: draw("n-done", "n-done", "n-done", { apply: "e-done" }), note: "<b>GitOps inverts the direction.</b> An agent lives <em>inside</em> the cluster and continuously compares the manifests in Git with what is running. Nothing outside ever pushes." });
            f.push({ stage: draw("n-done", "n-act", "n-done", { pull: "e-act", apply: "e-done" }), note: "Every few minutes (Argo CD: two to three), or at once when a webhook calls it, the agent pulls the repository and compares. Git is not a trigger here — it is the <b>desired state</b>, in exactly the sense of the reconciliation loop you saw earlier, just with the source of truth outside the cluster." });
            f.push({ stage: draw("n-act", "n-idle", "n-done", { ci: "e-act" }), note: "A release now looks like this: CI builds the image and opens a pull request that changes one line — <code>image: api:v1.9.0</code>. <b>The deploy is a commit</b>, reviewed and merged like any other change." });
            f.push({ stage: draw("n-done", "n-act", "n-act", { pull: "e-act", apply: "e-act" }), note: "The agent notices the new commit and applies it. You did not give CI credentials to the cluster; the cluster reached out. That single reversal is why GitOps is a security story as much as a delivery one." });
            f.push({ stage: draw("n-done", "n-act", "n-out", { pull: "e-act", apply: "e-act" }, "someone ran kubectl scale --replicas=10"), note: "<b>Drift correction.</b> An engineer scales a Deployment by hand during an incident. Within seconds the agent sees actual ≠ Git and, with self-healing switched on, reverts it. Useful, and occasionally infuriating — which is the point: the only durable way to change the cluster is to change the repository." });
            f.push({ stage: draw("n-done", "n-done", "n-done", { pull: "e-done", apply: "e-done" }, "rollback = git revert"), note: "<b>Rollback is <code>git revert</code>.</b> The previous manifest is right there in history, the agent converges to it, and the audit trail of who changed production and when is the same log you already use for code." });
            f.push({
                stage: draw("n-done", "n-act", "n-done", { pull: "e-act" }, "compare: actual = Git → nothing to do"),
                note: "On the next check Git and cluster match, so the agent does nothing. The loop keeps running: compare, then act only on a difference.",
            });
            f.push({
                stage: panesHTML([
                    { title: "You gain", items: [{ text: "no cluster creds in CI", cls: "is-done" }, { text: "git log = deploy history", cls: "is-done" }, { text: "drift detected and fixed", cls: "is-done" }, { text: "identical process per environment", cls: "is-done" }] },
                    { title: "You take on", items: [{ text: "an agent to run and upgrade", cls: "is-cmp" }, { text: "manifest repo sprawl", cls: "is-cmp" }, { text: "secrets need sealing or an operator", cls: "is-out" }, { text: "breaking glass is deliberately hard", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> GitOps is the reconciliation loop applied to delivery itself. Its real product is not automation — it is that the answer to \"what is running in production?\" becomes a file you can read, rather than an archaeology exercise across CI logs.",
            });
            return f;
        }

        const draw = (ci, cluster, arrow = "e-idle", banner = "") => {
            let s = boxHTML(30, 100, 130, 46, "Git repo", "n-done");
            s += boxHTML(230, 100, 170, 46, "CI runner", ci, "holds cluster credentials");
            s += bandHTML(470, 40, 250, 150, "cluster");
            s += boxHTML(500, 100, 190, 46, "workloads", cluster);
            s += arrowHTML(165, 122, 225, 122, ci === "n-idle" ? "e-idle" : "e-done");
            s += arrowHTML(405, 122, 494, 122, arrow, "kubectl apply");
            if (banner) s += capHTML(370, 224, banner);
            return svgHTML(W, H, s);
        };
        f.push({ stage: draw("n-idle", "n-done"), note: "The familiar arrangement: CI builds, tests, and then reaches into the cluster to deploy. It works, and it is where nearly every team starts." });
        f.push({
            stage: draw("n-act", "n-done", "e-idle", "merge to main: build, test, push image"),
            note: "A merge starts the workflow. CI builds the image, tests it and pushes it to the registry. The cluster still runs the old version.",
        });
        f.push({ stage: draw("n-act", "n-done", "e-act"), note: "On merge, the runner authenticates to the cluster and applies the manifests. Note what this requires: <b>production credentials living in the CI system</b>, usable by any job that can be made to run there." });
        f.push({ stage: draw("n-done", "n-act", "e-done"), note: "The workloads update. The deploy succeeded — and the only record of what was applied is a CI log with a retention policy." });
        f.push({
            stage: draw("n-idle", "n-done", "e-idle", "job finished — CI stops watching"),
            note: "The job ends. From now on nothing connects Git to the cluster: CI runs only when someone pushes.",
        });
        f.push({ stage: draw("n-done", "n-out", "e-idle", "someone ran kubectl edit; nothing notices"), note: "<b>The gap.</b> A manual change is made in the cluster. There is no continuous comparison against the repository, so the drift persists silently until the next deploy overwrites it — or does not, because the field was never in your manifests." });
        f.push({
            stage: draw("n-act", "n-act", "e-act", "next deploy: apply overwrites some fields, keeps others"),
            note: "Days later the next merge applies the manifests again. A hand-edited field that the manifest names is silently overwritten, and the person who changed it gets no warning.",
        });
        f.push({
            stage: panesHTML([{ title: "The CI token leaks", items: [{ text: "kubectl against production", cls: "is-out" }, { text: "from anywhere that can reach the API", cls: "is-out" }, { text: "no merge or review needed", cls: "is-out" }] }]),
            note: "<b>The failure case.</b> The credential that deploys can do the same damage in other hands. A compromised action or build script is enough to take it.",
        });
        f.push({
            stage: panesHTML([{ title: "Rollback", items: [{ text: "re-run an old pipeline", cls: "is-cmp" }, { text: "is the old image still there?", cls: "is-cmp" }, { text: "manual cluster edits stay", cls: "is-out" }] }]),
            note: "Going back means running the pipeline for an older commit. You hope it still builds the same thing and that nothing else in the cluster has moved.",
        });
        f.push({
            stage: panesHTML([
                { title: "Push model", items: [{ text: "simple, few moving parts", cls: "is-done" }, { text: "any tool can deploy", cls: "is-done" }, { text: "cluster creds in CI", cls: "is-out" }, { text: "drift undetected", cls: "is-out" }, { text: "history = CI logs", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Push is simpler and perfectly reasonable for a small number of environments. It becomes uncomfortable at scale for two reasons: the credential blast radius grows with every repository that can deploy, and nothing in the system can answer \"is the cluster still what we said it should be?\". Switch the picker for the alternative.",
        });
        return f;
    },
};

/* ---- 13. Secrets ---- */

VIZ["secrets-flow"] = {
    title: "Where a password lives between your laptop and production",
    legend: [["lg-act", "in transit"], ["lg-done", "safe"], ["lg-out", "exposed"], ["lg-idle", "not involved"]],
    options: [
        { value: "baked", label: "Baked into the image" },
        { value: "injected", label: "Injected at run time" },
    ],
    build(option = "baked") {
        const f = [];

        if (option === "injected") {
            f.push({
                stage: panesHTML([
                    { title: "Image", items: [{ text: "code", cls: "is-done" }, { text: "dependencies", cls: "is-done" }, { text: "no credentials", cls: "is-done" }] },
                    { title: "Secret store", items: [{ text: "DB_PASSWORD", cls: "is-cmp" }, { text: "versioned + audited", cls: "is-cmp" }, { text: "encrypted at rest", cls: "is-cmp" }] },
                    { title: "Running container", items: [], empty: "not started" },
                ]),
                note: "The artifact contains no secrets at all — which also means the same artifact is valid in every environment, exactly as the promotion model requires. The credential lives in a purpose-built store: Vault, AWS Secrets Manager, a Kubernetes Secret backed by an external operator.",
            });
            f.push({
                stage: panesHTML([{ title: "Image", items: [{ text: "code", cls: "is-done" }, { text: "no credentials", cls: "is-done" }] }, { title: "Git", items: [{ text: "reference: prod/orders/database", cls: "is-done" }, { text: "no value", cls: "is-done" }] }, { title: "Running container", items: [{ text: "starting", cls: "is-act" }] }]),
                note: "The container is deployed. Git and the manifest hold only the <b>name</b> of the secret, so reading them gives an attacker no password.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Image", items: [{ text: "code", cls: "is-done" }, { text: "no credentials", cls: "is-done" }] },
                    { title: "Secret store", items: [{ text: "DB_PASSWORD", cls: "is-act" }, { text: "read by: api-role", cls: "is-act" }] },
                    { title: "Running container", items: [{ text: "identity: api-role", cls: "is-act" }] },
                ]),
                note: "At start-up the workload proves <em>who it is</em> — an IAM role from instance metadata, a Kubernetes service account token, a workload identity. Note there is no bootstrap password: the platform vouches for the process, which is the only way out of the \"secret to get the secret\" regress.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Image", items: [{ text: "code", cls: "is-done" }] },
                    { title: "Secret store", items: [{ text: "issued lease, TTL 1 h", cls: "is-done" }, { text: "audit: api-role, 09:14 UTC", cls: "is-done" }] },
                    { title: "Running container", items: [{ text: "DB_PASSWORD in memory", cls: "is-act" }, { text: "expires in 1 h", cls: "is-act" }] },
                ]),
                note: "The secret is handed over for a limited time and held in memory or a <code>tmpfs</code> mount. Two consequences worth noticing: every read is <b>attributable</b> in an audit log, and a leaked value is worth an hour rather than forever.",
            });
            f.push({
                stage: panesHTML([{ title: "1. Issue", items: [{ text: "v1 valid", cls: "is-cmp" }, { text: "v2 created, also valid", cls: "is-act" }] }, { title: "2. Switch", items: [{ text: "Pods move to v2", cls: "is-act" }] }, { title: "3. Revoke", items: [{ text: "v1 unused → remove it", cls: "is-cmp" }] }]),
                note: "Rotate in three phases. Two credentials are valid for a while, so no Pod is ever left with a password that no longer works.",
            });
            f.push({
                stage: panesHTML([{ title: "Overwrite in place", items: [{ text: "old value dies at once", cls: "is-out" }, { text: "running Pods hold the old value", cls: "is-out" }, { text: "authentication errors", cls: "is-out" }] }]),
                note: "<b>The failure case.</b> Replacing the single password in one step breaks every Pod until it reads the new one.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Rotation — the real test", items: [{ text: "change the value in the store", cls: "is-done" }, { text: "leases renew with the new value", cls: "is-done" }, { text: "no rebuild, no redeploy", cls: "is-done" }, { text: "old value invalid within the TTL", cls: "is-done" }] },
                ]),
                note: "<b>This is the property that matters.</b> Ask of any secrets design: <em>how long does it take to rotate a leaked credential?</em> Here it is minutes and touches nothing else. With secrets in images it is a rebuild and redeploy of every service that embedded it — which is why, in practice, those credentials are never rotated at all.",
            });
            f.push({
                stage: panesHTML([{ title: "Leaked value from 09:14", items: [{ text: "used at 11:00", cls: "is-act" }, { text: "lease expired at 10:14", cls: "is-done" }, { text: "rejected", cls: "is-done" }] }]),
                note: "A copy that ends up in a log is useless after its lease ends, and the audit log shows which identity read it.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Good", items: [{ text: "secret manager + short TTL", cls: "is-done" }, { text: "workload identity, no static keys", cls: "is-done" }, { text: "injected as env or tmpfs file", cls: "is-done" }, { text: "scanned for in pre-commit and CI", cls: "is-done" }] },
                    { title: "Acceptable", items: [{ text: "sealed/encrypted secrets in Git", cls: "is-cmp" }, { text: "CI secret store → env var", cls: "is-cmp" }] },
                    { title: "Never", items: [{ text: "in the image", cls: "is-out" }, { text: "in Git, even in a private repo", cls: "is-out" }, { text: "in a build ARG", cls: "is-out" }, { text: "in a log line or an exception", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> Secrets are the one thing that must <em>not</em> follow the rest of your configuration into the artifact. Treat them as a run-time input with an identity, a TTL and an audit trail — and assume every one of them will eventually appear in a log, because eventually one will.",
            });
            return f;
        }

        f.push({
            stage: codeHTML([
                "FROM python:3.14-slim",
                "ENV DB_PASSWORD=hunter2-prod",
                "COPY . .",
                "CMD [\"python\", \"app.py\"]",
            ], { 1: "is-out" }),
            note: "It works on the first try, which is precisely the problem — nothing about this fails until it fails badly. The password is now a <b>layer in the image</b>.",
        });
        f.push({
            stage: panesHTML([{ title: "docker build", items: [{ text: "reads the Dockerfile", cls: "is-cmp" }, { text: "writes the password into the image", cls: "is-out" }] }, { title: "docker push", items: [{ text: "registry now holds it", cls: "is-out" }] }]),
            note: "The build succeeds and the push copies the password to the registry. Every node that pulls the image gets its own copy.",
        });
        f.push({
            stage: codeHTML(["$ docker history --no-trunc myapp:v1","CMD [\"python\" \"app.py\"]","COPY . .","ENV DB_PASSWORD=hunter2-prod","FROM python:3.14-slim ..."], {"0":"is-act","3":"is-out"}),
            note: "Reading it takes one command and no running container.",
        });
        f.push({
            stage: panesHTML([
                { title: "Image layers", stack: true, items: [{ text: "CMD python app.py", cls: "is-cmp" }, { text: "COPY . .", cls: "is-cmp" }, { text: "ENV DB_PASSWORD=hunter2-prod", cls: "is-out" }, { text: "FROM python:3.14-slim", cls: "is-cmp" }] },
                { title: "Who can read it", items: [{ text: "anyone with registry pull access", cls: "is-out" }, { text: "anyone who can read the image config", cls: "is-out" }, { text: "every CI job that builds it", cls: "is-out" }, { text: "every cached layer on every node", cls: "is-out" }] },
            ]),
            note: "<b>Layers are not private.</b> <code>docker history</code> prints build instructions, and a pull gets the raw filesystem. \"It is in a private registry\" is a statement about one perimeter, not about the secret.",
        });
        f.push({
            stage: panesHTML([{ title: "Try to fix it", items: [{ text: "build a new image without ENV", cls: "is-cmp" }] }, { title: "Old image myapp:v1", items: [{ text: "still in the registry", cls: "is-out" }, { text: "still in node caches", cls: "is-out" }, { text: "password still valid", cls: "is-out" }] }]),
            note: "A new image does not remove the old one. The only real fix is to <b>change the password</b> on the database, then delete the old image.",
        });
        f.push({
            stage: codeHTML([
                "FROM python:3.14-slim",
                "COPY secrets.env /tmp/secrets.env",
                "RUN ./configure.sh && rm /tmp/secrets.env   # \"deleted\"",
                "COPY . .",
            ], { 1: "is-out", 2: "is-out" }),
            note: "<b>The clever fix that does not work.</b> Deleting a file in a later layer only adds a whiteout marker — the earlier layer still contains the bytes, and anyone can extract them. Layers are append-only; there is no delete.",
        });
        f.push({
            stage: panesHTML([{ title: "Layer 2: COPY secrets.env", items: [{ text: "file is here", cls: "is-out" }] }, { title: "Layer 3: rm", items: [{ text: "whiteout marker only", cls: "is-cmp" }] }, { title: "Running container", items: [{ text: "file looks gone", cls: "is-done" }] }, { title: "docker save + unpack layer 2", items: [{ text: "password recovered", cls: "is-out" }] }]),
            note: "Inside the container the file looks deleted, so the fix seems to work. Unpacking the image shows the earlier layer with the file intact.",
        });
        f.push({
            stage: codeHTML(["# syntax=docker/dockerfile:1","RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci","","$ docker build --secret id=npmrc,src=$HOME/.npmrc ."], {"1":"is-done","3":"is-act"}),
            note: "A secret needed only <em>during the build</em> can be mounted for one <code>RUN</code> step. It is not written into a layer. A run-time password should not reach the build at all.",
        });
        f.push({
            stage: panesHTML([
                { title: "Consequences", items: [{ text: "rotation = rebuild + redeploy all", cls: "is-out" }, { text: "one image cannot serve two envs", cls: "is-out" }, { text: "no audit of who read it", cls: "is-out" }, { text: "leak is permanent in the registry", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Beyond the exposure, this breaks the promotion model: if the image contains production credentials, the image you tested in staging is not the image you ship. <b>Secrets in the artifact and build-once-promote-everywhere are mutually exclusive.</b> Switch the picker for the alternative.",
        });
        return f;
    },
};

/* ---- 14. Deploy is not release ---- */

VIZ["feature-flag"] = {
    title: "Separating deploy from release",
    legend: [["lg-act", "seeing the new path"], ["lg-done", "shipped and healthy"], ["lg-out", "problem"], ["lg-idle", "old path"]],
    build() {
        const f = [];
        const state = (deployed, pct, err, note) =>
            panesHTML([
                { title: "Code in production", items: [{ text: deployed ? "v1.9.0 — new path present" : "v1.8.0", cls: deployed ? "is-done" : "is-cmp" }] },
                { title: "Flag: new-pricing", items: [{ text: `${pct}% of users`, cls: pct ? "is-act" : "is-ghost" }] },
                { title: "Error rate", items: [{ text: err, cls: err === "0.2%" ? "is-done" : "is-out" }] },
            ]) + (note || "");
        f.push({
            stage: state(false, 0, "0.2%"),
            note: "Two words that people use interchangeably and should not. <b>Deploy</b> means the code is running on the servers. <b>Release</b> means users experience it. Conflating them is what makes deploys frightening.",
        });
        f.push({
            stage: state(true, 0, "0.2%"),
            note: "<b>Deployed, not released.</b> The new pricing engine is in production, executing zero times, because the flag is off. Nothing about the user-visible system changed — so the deploy itself carries almost no risk, and can happen at 11 a.m. on a Tuesday.",
        });
        f.push({
            stage: state(true, 1, "0.2%"),
            note: "The flag opens to internal staff and 1% of users. This is where release risk actually lives, and it is now a <em>runtime</em> decision made by a product owner, not a deployment made by an engineer.",
        });
        f.push({
            stage: state(true, 25, "0.2%"),
            note: "25%. Metrics are compared between the two cohorts — not just errors and latency, but the business outcome the change was supposed to improve. A change that is technically healthy and commercially worse is still a failure, and only this comparison finds it.",
        });
        f.push({
            stage: state(true, 60, "2.9%"),
            note: "<b>At 60% something breaks.</b> The remedy is not a rollback, a rebuild or a pipeline run — it is setting a value to zero. Recovery time is however long your flag system takes to propagate, typically seconds.",
        });
        f.push({
            stage: state(true, 0, "0.2%"),
            note: "Back to baseline, with the fix now a normal piece of work rather than an emergency. <b>Note the asymmetry that makes this powerful:</b> turning a flag off is instant and safe, while rolling back a deploy is neither, especially once a database migration is involved.",
        });
        f.push({
            stage: panesHTML([
                { title: "Flags earn their keep for", items: [{ text: "risky refactors behind a switch", cls: "is-done" }, { text: "gradual rollout by cohort", cls: "is-done" }, { text: "kill switches for expensive paths", cls: "is-done" }, { text: "trunk-based dev of big features", cls: "is-done" }] },
                { title: "Flags cost you", items: [{ text: "every flag doubles the paths to test", cls: "is-out" }, { text: "stale flags rot into dead code", cls: "is-out" }, { text: "nested flags are unreasonable", cls: "is-out" }, { text: "a flag service is now a dependency", cls: "is-out" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> A flag is a branch that lives in production instead of in Git — cheaper to merge, but it does not disappear on its own. Give every flag an owner and an expiry date at the moment you create it, and delete it once the decision it existed to defer has been made. Teams that skip this end up with a configuration surface nobody can reason about, which is the same problem they were trying to escape.",
        });
        return f;
    },
};

/* ---- 15. Database migrations ---- */

VIZ["db-migration"] = {
    title: "Shipping a schema change without downtime",
    legend: [["lg-act", "in progress"], ["lg-done", "compatible"], ["lg-out", "broken"], ["lg-idle", "not yet"]],
    options: [
        { value: "naive", label: "Rename the column" },
        { value: "expand", label: "Expand and contract" },
    ],
    build(option = "naive") {
        const f = [];
        const world = (schema, v1, v2, err) =>
            panesHTML([
                { title: "Schema", items: schema },
                { title: "v1 pods", items: v1 },
                { title: "v2 pods", items: v2 },
                { title: "Errors", items: [{ text: err, cls: err === "none" ? "is-done" : "is-out" }] },
            ]);

        if (option === "expand") {
            f.push({
                stage: world([{ text: "email", cls: "is-done" }], [{ text: "reads email", cls: "is-done" }], [], "none"),
                note: "Same goal — rename <code>email</code> to <code>contact_email</code> — done in several small steps instead of one. It looks like more work because it is more work; it is also the only version that never has a broken minute.",
            });
            f.push({
                stage: world([{ text: "email", cls: "is-done" }, { text: "contact_email (new, nullable)", cls: "is-act" }], [{ text: "reads email", cls: "is-done" }], [], "none"),
                note: "<b>Expand.</b> Add the new column, nullable, with no other change. Old code does not know it exists, so this migration is safe to run at any time and safe to leave in place. <em>Additive changes are always deployable.</em>",
            });
            f.push({
                stage: world([{ text: "email (the truth)", cls: "is-done" }, { text: "contact_email", cls: "is-act" }], [{ text: "reads and writes email", cls: "is-cmp" }], [{ text: "writes both, still reads email", cls: "is-act" }], "none"),
                note: "<b>Deploy code that writes both columns but still reads the old one.</b> During the rolling update, v1 and v2 pods run side by side. A v1 pod changes only <code>email</code>, so for now only that column is always right. Reading the new column already here would show outdated values.",
            });
            f.push({
                stage: world([{ text: "email (the truth)", cls: "is-done" }, { text: "contact_email (backfilled)", cls: "is-act" }], [], [{ text: "writes both, still reads email", cls: "is-done" }], "none"),
                note: "<b>Backfill.</b> All v1 pods are gone. Now copy the historical rows in batches, in the background, at a rate the database can absorb. Not one <code>UPDATE</code> over ten million rows — it would keep every row locked until the end and produce the outage you were avoiding. Then compare both columns.",
            });
            f.push({
                stage: world([{ text: "email (still written)", cls: "is-cmp" }, { text: "contact_email", cls: "is-done" }], [], [{ text: "writes both, reads contact_email", cls: "is-done" }], "none"),
                note: "<b>Switch the reads.</b> A new deploy reads <code>contact_email</code> and still writes both. If anything looks wrong, roll the code back: <code>email</code> is up to date, so nothing is lost.",
            });
            f.push({
                stage: world([{ text: "contact_email", cls: "is-done" }], [], [{ text: "reads and writes new only", cls: "is-done" }], "none"),
                note: "<b>Contract.</b> Deploy code that no longer mentions the old column, then — days later, once you are sure no rollback will need it — drop it. Dropping last is what preserves your ability to roll back the code at every earlier step.",
            });
            f.push({
                stage: panesHTML([
                    { title: "The invariant", items: [{ text: "each deploy is compatible", cls: "is-done" }, { text: "with the schema before it", cls: "is-done" }, { text: "and the schema after it", cls: "is-done" }] },
                    { title: "Which means", items: [{ text: "rolling updates are safe", cls: "is-done" }, { text: "code rollback is safe", cls: "is-done" }, { text: "migrations run independently", cls: "is-done" }] },
                ]),
                note: "<b>The conclusion worth memorising.</b> Expand-and-contract is the general answer to every destructive schema change: renaming a column, splitting a table, changing a type, moving a field into a new service. The rule underneath it is short — <em>never deploy a change that requires two things to happen at the same instant</em> — and it is what makes zero-downtime deployment possible at all.",
            });
            return f;
        }

        f.push({
            stage: world([{ text: "email", cls: "is-done" }], [{ text: "reads email", cls: "is-done" }], [], "none"),
            note: "Production today: one column, one version of the code, everything consistent.",
        });
        f.push({
            stage: world([{ text: "email", cls: "is-done" }], [{ text: "reads email", cls: "is-done" }], [{ text: "reads contact_email", cls: "is-act" }], "none"),
            note: "The change renames <code>email</code> to <code>contact_email</code>, code and migration in one deploy. The rollout begins and the first v2 Pod starts — <b>before</b> the migration has run, because the two are not atomic.",
        });
        f.push({
            stage: world([{ text: "email", cls: "is-done" }], [{ text: "reads email", cls: "is-done" }], [{ text: "reads contact_email", cls: "is-out" }], "v2: column does not exist"),
            note: "v2 queries a column that is not there yet. Every request it serves fails. If the migration runs as a separate job you may be here for minutes; if it runs in an init container you may be here forever, deadlocked.",
        });
        f.push({
            stage: world([{ text: "contact_email", cls: "is-act" }], [{ text: "reads email", cls: "is-out" }], [{ text: "reads contact_email", cls: "is-done" }], "v1: column does not exist"),
            note: "<b>The migration lands and the failure simply changes sides.</b> Now the old Pods — still serving most of your traffic during a rolling update — reference a column that no longer exists. There is no ordering of these two steps that avoids an outage.",
        });
        f.push({
            stage: world([{ text: "contact_email", cls: "is-act" }], [{ text: "rolled back: reads email", cls: "is-out" }], [], "still broken"),
            note: "<b>And now the genuinely bad part.</b> You roll the code back, and it does not help — the schema is already renamed, so v1 is broken against it. The deployment is reversible; the migration is not. This is how a five-minute incident becomes an hour.",
        });
        f.push({
            stage: panesHTML([
                { title: "Why it failed", items: [{ text: "code and schema coupled in one step", cls: "is-out" }, { text: "rolling update ⇒ both versions live", cls: "is-out" }, { text: "the destructive step came first", cls: "is-out" }, { text: "rollback did not restore the schema", cls: "is-out" }] },
            ]),
            note: "<b>The conclusion.</b> Any deploy that requires the code and the database to change at the same instant will break, because in a modern deployment the two versions of your code <em>always</em> overlap. Switch the picker for the pattern that fixes it.",
        });
        return f;
    },
};

/* ---- 16. The three pillars ---- */

VIZ["observability-pillars"] = {
    title: "One request, three kinds of evidence",
    legend: [["lg-act", "the question you are asking"], ["lg-done", "answers it"], ["lg-out", "cannot answer it"], ["lg-idle", "idle"]],
    build() {
        const f = [];
        f.push({
            stage: panesHTML([
                { title: "Metrics", items: [{ text: "http_requests_total", cls: "is-cmp" }, { text: "latency_seconds p99", cls: "is-cmp" }, { text: "cheap, numeric, aggregated", cls: "is-done" }] },
                { title: "Logs", items: [{ text: "one line per event", cls: "is-cmp" }, { text: "with full context", cls: "is-cmp" }, { text: "expensive at volume", cls: "is-out" }] },
                { title: "Traces", items: [{ text: "one request across services", cls: "is-cmp" }, { text: "parent/child spans", cls: "is-cmp" }, { text: "usually sampled", cls: "is-out" }] },
            ]),
            note: "Three signals, and the useful way to tell them apart is not by their format but by the <em>question</em> each one answers cheaply.",
        });
        f.push({
            stage: panesHTML([
                { title: "\"Is something wrong?\"", items: [{ text: "Metrics — yes", cls: "is-done" }, { text: "Logs — too slow to aggregate", cls: "is-out" }, { text: "Traces — sampled, not a count", cls: "is-out" }] },
            ]),
            note: "<b>Metrics detect.</b> They are pre-aggregated numbers over time, so a dashboard covering a year costs almost nothing to query. This is what alerts fire on — never on logs, because counting log lines to decide whether to page someone is both slow and expensive.",
        });
        f.push({
            stage: panesHTML([
                { title: "\"Where is it wrong?\"", items: [{ text: "Traces — yes", cls: "is-done" }, { text: "Metrics — per-service only", cls: "is-out" }, { text: "Logs — if you can correlate them", cls: "is-cmp" }] },
            ]),
            note: "<b>Traces localise.</b> When latency doubles across eight services, per-service metrics show eight graphs that all look slightly bad. A trace shows one request's path and where the time actually went — which is the difference between a hypothesis and a measurement.",
        });
        f.push({
            stage: panesHTML([
                { title: "\"Why is it wrong?\"", items: [{ text: "Logs — yes", cls: "is-done" }, { text: "Metrics — no detail", cls: "is-out" }, { text: "Traces — attributes help", cls: "is-cmp" }] },
            ]),
            note: "<b>Logs explain.</b> Once you know which service and which code path, you need the exception, the parameters and the identifiers. Structured JSON with a <code>trace_id</code> on every line is what makes this a query rather than a grep.",
        });
        f.push({
            stage: panesHTML([
                { title: "Golden signals — alert on these", items: [{ text: "Latency — how slow", cls: "is-act" }, { text: "Traffic — how much", cls: "is-act" }, { text: "Errors — how often failing", cls: "is-act" }, { text: "Saturation — how full", cls: "is-act" }] },
                { title: "Not these", items: [{ text: "CPU is at 80%", cls: "is-out" }, { text: "a pod restarted", cls: "is-out" }, { text: "disk 70% full", cls: "is-out" }] },
            ]),
            note: "<b>Alert on symptoms, not causes.</b> High CPU with happy users is not an incident; low CPU with failing checkouts is. Cause-based alerts are how pagers become noise, and a pager that cries wolf is worse than no pager because it trains people to wait before looking.",
        });
        f.push({
            stage: panesHTML([
                { title: "A metric's cost", items: [{ text: "http_requests{route,status}", cls: "is-done" }, { text: "≈ 40 series", cls: "is-done" }, { text: "http_requests{…,user_id}", cls: "is-out" }, { text: "≈ 40 × every user, forever", cls: "is-out" }] },
            ]),
            note: "<b>Cardinality is the bill.</b> A time-series database stores one series per unique label combination. Adding a high-cardinality label — user ID, request ID, full URL — multiplies storage and query cost without limit. High-cardinality context belongs on logs and traces, which are indexed differently.",
        });
        f.push({
            stage: panesHTML([
                { title: "Monitoring", items: [{ text: "known failure modes", cls: "is-cmp" }, { text: "dashboards you built", cls: "is-cmp" }, { text: "\"is X broken?\"", cls: "is-cmp" }] },
                { title: "Observability", items: [{ text: "unknown failure modes", cls: "is-done" }, { text: "questions you did not anticipate", cls: "is-done" }, { text: "\"why is this cohort slow?\"", cls: "is-done" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Monitoring answers questions you thought of in advance; observability is the property of being able to answer new ones without shipping code. The practical test is concrete: when something breaks in a way you have never seen, can you find out why using data that already exists? If the answer is \"we would need to add a log line and deploy\", you have monitoring.",
        });
        return f;
    },
};

/* ---- 17. Distributed tracing ---- */

VIZ["trace-spans"] = {
    title: "Reading a trace: where did 1.8 seconds go?",
    legend: [["lg-act", "the culprit"], ["lg-done", "fast"], ["lg-cmp", "waiting on a child"], ["lg-idle", "not yet observed"]],
    build() {
        const W = 700;
        const lane = (label, marks) => ({ label, marks });
        const ticks = [{ at: 0, label: "0 ms" }, { at: 0.5, label: "900 ms" }, { at: 1, label: "1 800 ms" }];
        const f = [];
        f.push({
            stage: timelineHTML(W, [lane("GET /checkout", [{ at: 0, width: 1, label: "1 800 ms", state: "n-cmp" }])], ticks),
            note: "The complaint is \"checkout is slow\". The metric confirms it — p99 is 1.8 seconds — and then stops being useful, because a single number cannot tell you which of eleven services caused it.",
        });
        f.push({
            stage: timelineHTML(W, [
                lane("GET /checkout", [{ at: 0, width: 1, label: "1 800 ms", state: "n-cmp" }]),
                lane("auth.verify", [{ at: 0.02, width: 0.04, label: "70 ms", state: "n-done" }]),
            ], ticks),
            note: "A <b>trace</b> is the tree of work done for one request. Each box is a <b>span</b> with a start, a duration and a parent. Authentication takes 70 ms — fine, and now permanently ruled out.",
        });
        f.push({
            stage: timelineHTML(W, [
                lane("GET /checkout", [{ at: 0, width: 1, label: "1 800 ms", state: "n-cmp" }]),
                lane("auth.verify", [{ at: 0.02, width: 0.04, label: "70 ms", state: "n-done" }]),
                lane("cart.get", [{ at: 0.07, width: 0.05, label: "90 ms", state: "n-done" }]),
                lane("pricing.quote", [{ at: 0.13, width: 0.75, label: "1 350 ms", state: "n-act" }]),
            ], ticks),
            note: "<b>There it is.</b> The pricing service holds 1 350 of the 1 800 ms. Everything else is noise. Note how quickly this narrows the search — no correlating timestamps across four log systems, no guessing.",
        });
        f.push({
            stage: timelineHTML(W, [
                lane("pricing.quote", [{ at: 0.13, width: 0.75, label: "1 350 ms", state: "n-act" }]),
                lane("db SELECT rules", [{ at: 0.15, width: 0.03, label: "22 ms", state: "n-done" }]),
                lane("db SELECT tier", [{ at: 0.19, width: 0.03, label: "19 ms", state: "n-done" }]),
                lane("db SELECT tier", [{ at: 0.23, width: 0.03, label: "21 ms", state: "n-done" }]),
                lane("… ×63 more", [{ at: 0.27, width: 0.6, label: "63 queries", state: "n-act" }]),
            ], ticks),
            note: "Expand the slow span and the shape gives the diagnosis away: 66 near-identical queries in sequence. This is the <b>N+1 query</b> — one query for the list, then one per row — and no individual query is slow enough for a slow-query log to notice.",
        });
        f.push({
            stage: timelineHTML(W, [
                lane("pricing.quote (after)", [{ at: 0.13, width: 0.06, label: "115 ms", state: "n-done" }]),
                lane("db SELECT … IN (…)", [{ at: 0.15, width: 0.03, label: "31 ms", state: "n-done" }]),
            ], ticks),
            note: "One batched query instead of 66 round trips. The fix was ten minutes; <em>finding</em> it without a trace is an afternoon of adding timing logs and redeploying.",
        });
        f.push({
            stage: panesHTML([
                { title: "What makes tracing work", items: [{ text: "trace_id propagated in headers", cls: "is-act" }, { text: "every service instrumented", cls: "is-act" }, { text: "context crosses queues too", cls: "is-act" }, { text: "trace_id on every log line", cls: "is-act" }] },
                { title: "Sampling", items: [{ text: "head: decide at the start, cheap", cls: "is-cmp" }, { text: "tail: keep the slow and failed ones", cls: "is-done" }, { text: "always keep errors", cls: "is-done" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> A trace is only as complete as its least-instrumented hop — one service that drops the <code>traceparent</code> header cuts the tree in half and hides everything beyond it. Instrument with OpenTelemetry at the boundaries, propagate context religiously including through message queues, and sample on the tail so that the traces you keep are the ones that were interesting.",
        });
        return f;
    },
};

/* ---- 18. SLOs and error budgets ---- */

VIZ["error-budget"] = {
    title: "An SLO turns reliability into a number you can spend",
    legend: [["lg-done", "budget remaining"], ["lg-act", "burning"], ["lg-out", "exhausted"], ["lg-idle", "unused"]],
    build() {
        const f = [];
        f.push({
            stage: panesHTML([
                { title: "SLI — what you measure", items: [{ text: "successful requests ÷ total", cls: "is-cmp" }, { text: "measured at the load balancer", cls: "is-cmp" }] },
                { title: "SLO — the target", items: [{ text: "99.9% over 30 days", cls: "is-act" }] },
                { title: "Error budget — what is left", items: [{ text: "0.1% ≈ 43 min / month", cls: "is-done" }] },
            ]),
            note: "Start with the arithmetic, because it is the part that makes the rest concrete. An SLI is a measurement, an SLO is a target for it, and <b>the error budget is one minus the target</b> — 99.9% over thirty days permits 43 minutes of failure.",
        });
        f.push({
            stage: barsHTML([43, 43, 43, 43, 43], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-done" }),
            note: "Read that as permission rather than as a threat. Those 43 minutes are <em>budgeted</em>: you are expected to spend them on deploys, experiments and calculated risks. A month that ends at 100% is not a triumph — it means you were too cautious to ship.",
        });
        f.push({
            stage: barsHTML([43, 38, 31, 30, 29], { 0: "is-done", 1: "is-done", 2: "is-act", 3: "is-done", 4: "is-done" }),
            note: "Week one: a bad canary costs five minutes, a dependency wobbles for seven. Fourteen minutes spent, twenty-nine left, and nobody needs to be woken up — the budget absorbs exactly this kind of normal turbulence.",
        });
        f.push({
            stage: barsHTML([43, 38, 31, 12, 4], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-act", 4: "is-out" }),
            note: "<b>Then a real incident.</b> A memory leak causes 25 minutes of elevated errors before it is mitigated. Four minutes of budget remain with a week and a half of the window still to go.",
        });
        f.push({
            stage: panesHTML([
                { title: "Budget nearly gone ⇒", items: [{ text: "freeze feature releases", cls: "is-out" }, { text: "reliability work becomes priority", cls: "is-act" }, { text: "raise deploy scrutiny", cls: "is-act" }] },
                { title: "Budget healthy ⇒", items: [{ text: "ship faster", cls: "is-done" }, { text: "take on risk deliberately", cls: "is-done" }, { text: "run chaos experiments", cls: "is-done" }] },
            ]),
            note: "<b>This is what the budget is for.</b> It converts \"should we slow down?\" from an argument between engineering and product into a rule agreed in advance. The policy matters more than the number — an SLO with no consequence attached is a dashboard, not a decision.",
        });
        f.push({
            stage: panesHTML([
                { title: "Burn rate — page on this", items: [{ text: "14.4× for 1 h → page", cls: "is-out" }, { text: "6× for 6 h → page", cls: "is-act" }, { text: "1× for 3 d → ticket", cls: "is-cmp" }] },
                { title: "Why not a raw threshold", items: [{ text: "\"errors > 1%\" fires on blips", cls: "is-out" }, { text: "burn rate weighs severity × time", cls: "is-done" }] },
            ]),
            note: "<b>Alert on burn rate, not on instantaneous errors.</b> Burning budget 14× faster than sustainable exhausts a month in two days — that deserves a phone call at 3 a.m. A slow burn deserves a ticket. This single change is usually the largest reduction in pager noise a team can make.",
        });
        f.push({
            stage: panesHTML([
                { title: "99%", items: [{ text: "7.2 h / month", cls: "is-done" }, { text: "internal tools", cls: "is-cmp" }] },
                { title: "99.9%", items: [{ text: "43 min / month", cls: "is-done" }, { text: "most web services", cls: "is-cmp" }] },
                { title: "99.99%", items: [{ text: "4.3 min / month", cls: "is-act" }, { text: "multi-region, big team", cls: "is-out" }] },
                { title: "99.999%", items: [{ text: "26 s / month", cls: "is-out" }, { text: "almost nobody", cls: "is-out" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Each extra nine costs roughly ten times more and buys a benefit users often cannot perceive — especially when their own network is less reliable than your service. Choose the lowest target your users genuinely need, write down what happens when you miss it, and spend the difference on shipping.",
        });
        return f;
    },
};

/* ---- 19. Incident response ---- */

VIZ["incident-timeline"] = {
    title: "Anatomy of an incident — where the minutes go",
    legend: [["lg-out", "users affected"], ["lg-act", "responding"], ["lg-done", "recovered"], ["lg-idle", "normal"]],
    build() {
        const W = 700;
        const ticks = [{ at: 0, label: "00:00" }, { at: 0.5, label: "00:30" }, { at: 1, label: "01:00" }];
        const f = [];
        f.push({
            stage: timelineHTML(W, [{ label: "impact", marks: [{ at: 0.05, width: 0.75, label: "users failing", state: "n-out" }] }], ticks),
            note: "One incident, forty-five minutes of user-visible impact. Every improvement you can make to incident response is a reduction of one of the segments we are about to separate.",
        });
        f.push({
            stage: timelineHTML(W, [
                { label: "impact", marks: [{ at: 0.05, width: 0.75, label: "users failing", state: "n-out" }] },
                { label: "detect", marks: [{ at: 0.05, width: 0.2, label: "12 min undetected", state: "n-out" }] },
            ], ticks),
            note: "<b>Time to detect.</b> Twelve minutes passed before anyone knew, because the alert watched CPU rather than the user-facing error rate. This segment is bought back with symptom-based alerting, and it is usually the cheapest one to shorten.",
        });
        f.push({
            stage: timelineHTML(W, [
                { label: "impact", marks: [{ at: 0.05, width: 0.75, label: "users failing", state: "n-out" }] },
                { label: "detect", marks: [{ at: 0.05, width: 0.2, label: "12 min", state: "n-out" }] },
                { label: "acknowledge", marks: [{ at: 0.25, width: 0.08, label: "5 min", state: "n-act" }] },
            ], ticks),
            note: "<b>Time to acknowledge.</b> Five minutes for a human to be woken, orient, and take the incident. It shrinks with a clear rotation and a runbook link in the alert itself — and it grows without bound if the alert went to a channel rather than to a person.",
        });
        f.push({
            stage: timelineHTML(W, [
                { label: "impact", marks: [{ at: 0.05, width: 0.75, label: "users failing", state: "n-out" }] },
                { label: "detect", marks: [{ at: 0.05, width: 0.2, label: "12 min", state: "n-out" }] },
                { label: "acknowledge", marks: [{ at: 0.25, width: 0.08, label: "5 min", state: "n-act" }] },
                { label: "diagnose", marks: [{ at: 0.33, width: 0.35, label: "21 min", state: "n-act" }] },
            ], ticks),
            note: "<b>Time to diagnose</b> — almost always the longest segment, and the one observability exists to attack. Twenty-one minutes of \"what changed?\". Note that the answer is usually <em>a deploy</em>, which is why a deployment marker on every dashboard is worth more than most tooling.",
        });
        f.push({
            stage: timelineHTML(W, [
                { label: "impact", marks: [{ at: 0.05, width: 0.75, label: "users failing", state: "n-out" }] },
                { label: "detect", marks: [{ at: 0.05, width: 0.2, label: "12 min", state: "n-out" }] },
                { label: "acknowledge", marks: [{ at: 0.25, width: 0.08, label: "5 min", state: "n-act" }] },
                { label: "diagnose", marks: [{ at: 0.33, width: 0.35, label: "21 min", state: "n-act" }] },
                { label: "mitigate", marks: [{ at: 0.68, width: 0.12, label: "7 min", state: "n-done" }] },
            ], ticks),
            note: "<b>Mitigate, do not fix.</b> Roll back, flip the flag off, shed load, fail over. The instinct to find the root cause first is the single most expensive habit in incident response — <em>stop the bleeding, then investigate on a calm afternoon</em>.",
        });
        f.push({
            stage: timelineHTML(W, [
                { label: "impact (better)", marks: [{ at: 0.05, width: 0.16, label: "9 min", state: "n-out" }] },
                { label: "detect", marks: [{ at: 0.05, width: 0.03, label: "1", state: "n-done" }] },
                { label: "acknowledge", marks: [{ at: 0.08, width: 0.03, label: "2", state: "n-done" }] },
                { label: "diagnose", marks: [{ at: 0.11, width: 0.06, label: "4 min", state: "n-act" }] },
                { label: "mitigate", marks: [{ at: 0.17, width: 0.04, label: "2", state: "n-done" }] },
            ], ticks),
            note: "<b>The same incident, on a team that has done the work.</b> Burn-rate alert on the SLI fires in a minute, the pager reaches a named person, the deploy marker on the error graph makes the cause obvious, and the mitigation is a rollback that is practised and boring. Forty-five minutes became nine — and not one minute of that came from better code.",
        });
        f.push({
            stage: panesHTML([
                { title: "Roles, from the first minute", items: [{ text: "incident commander — decides", cls: "is-act" }, { text: "operations lead — types", cls: "is-act" }, { text: "communications — tells everyone", cls: "is-act" }] },
                { title: "Postmortem rules", items: [{ text: "blameless — systems, not people", cls: "is-done" }, { text: "timeline written from data", cls: "is-done" }, { text: "actions have owners and dates", cls: "is-done" }, { text: "published, not filed", cls: "is-done" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Reliability comes from shortening the segments, not from preventing every incident — MTTR is a variable you control, incident frequency largely is not. And the postmortem is blameless for a practical reason rather than a kind one: the moment naming an individual becomes a possible outcome, people stop telling you what actually happened, and you lose the only data that would have prevented a recurrence.",
        });
        return f;
    },
};

/* ---- 20. Autoscaling ---- */

VIZ["autoscaling"] = {
    title: "Autoscaling reacts — which is why it is always late",
    legend: [["lg-act", "scaling"], ["lg-done", "healthy"], ["lg-out", "overloaded"], ["lg-idle", "idle"]],
    build() {
        const f = [];
        const shot = (load, pods, marks, tail) =>
            barsHTML(load, marks) + cellsHTML(pods.map(() => "pod"), Object.fromEntries(pods.map((s, i) => [i, s]))) + (tail || "");
        f.push({
            stage: shot([30, 32, 31, 30, 33], ["is-done", "is-done", "is-done"], { 0: "is-aux", 1: "is-aux", 2: "is-aux", 3: "is-aux", 4: "is-aux" }),
            note: "Steady state: three Pods at about 30% CPU. The Horizontal Pod Autoscaler is configured for a target of 70%, so it has nothing to do.",
        });
        f.push({
            stage: shot([33, 55, 78, 95, 98], ["is-done", "is-done", "is-done"], { 0: "is-aux", 1: "is-aux", 2: "is-cmp", 3: "is-out", 4: "is-out" }),
            note: "<b>Traffic spikes.</b> CPU passes the target and requests begin queueing. Users are already seeing latency — and no scaling has happened yet, because the metric has not even been scraped.",
        });
        f.push({
            stage: shot([98, 98, 97, 98, 98], ["is-out", "is-out", "is-out"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-out", 4: "is-out" }, panesHTML([{ title: "The lag nobody budgets for", items: [{ text: "metric scrape: 15 s", cls: "is-cmp" }, { text: "HPA evaluation: 15 s", cls: "is-cmp" }, { text: "scheduling + image pull: 20 s", cls: "is-cmp" }, { text: "app start + warm-up: 45 s", cls: "is-out" }, { text: "readiness gate: 10 s", cls: "is-cmp" }] }])),
            note: "<b>Here is the part that surprises people.</b> Between \"the metric crossed the line\" and \"a Pod is serving traffic\" there are 105 seconds in this example that no setting removes completely. Autoscaling is a control loop with dead time: you can shorten it, not avoid it.",
        });
        f.push({
            stage: shot([98, 96, 80, 62, 55], ["is-done", "is-done", "is-done", "is-active", "is-active", "is-active"], { 0: "is-out", 1: "is-out", 2: "is-cmp", 3: "is-aux", 4: "is-aux" }),
            note: "Three more Pods become ready and load per Pod falls back under target. The spike was absorbed — almost two minutes after it started, which is fine for a gradual ramp and useless for a flash sale.",
        });
        f.push({
            stage: shot([25, 24, 26, 25, 24], ["is-done", "is-done", "is-done", "is-dim", "is-dim", "is-dim"], { 0: "is-aux", 1: "is-aux", 2: "is-aux", 3: "is-aux", 4: "is-aux" }),
            note: "Traffic falls. Scale-down is deliberately slower than scale-up — a stabilisation window of several minutes — because the cost of being briefly over-provisioned is money, and the cost of flapping is user-visible errors. <b>Asymmetric response is a design choice, not a bug.</b>",
        });
        f.push({
            stage: panesHTML([
                { title: "Scale on the wrong signal", items: [{ text: "CPU on an I/O-bound service", cls: "is-out" }, { text: "— it waits, it does not compute", cls: "is-out" }, { text: "so it never scales, and queues", cls: "is-out" }] },
                { title: "Scale on the right one", items: [{ text: "queue depth for workers", cls: "is-done" }, { text: "in-flight requests for APIs", cls: "is-done" }, { text: "p95 latency, RPS per pod", cls: "is-done" }] },
            ]),
            note: "<b>The most common autoscaling mistake</b> is scaling a service on CPU when CPU is not its constraint. A service that spends its time waiting on a database sits at 20% CPU while its queue grows without bound. Scale on the resource that is actually saturating.",
        });
        f.push({
            stage: panesHTML([
                { title: "Three layers, three speeds", items: [{ text: "HPA — pods, ~1 min", cls: "is-act" }, { text: "cluster autoscaler — nodes, ~3 min", cls: "is-cmp" }, { text: "VPA — right-size requests, hours", cls: "is-cmp" }] },
                { title: "When reacting is not enough", items: [{ text: "pre-scale for known events", cls: "is-done" }, { text: "keep warm headroom", cls: "is-done" }, { text: "shed load and degrade gracefully", cls: "is-done" }, { text: "queue instead of dropping", cls: "is-done" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Autoscaling is a cost-optimisation tool that happens to help with load — not a defence against sudden traffic. If your spikes arrive faster than your scale-up latency, the answers are pre-scaling on a schedule, permanent headroom, and load shedding. And remember the second-order effect: scaling your stateless tier ten-fold also multiplies the connection count hitting a database that cannot scale at all.",
        });
        return f;
    },
};

/* ---- 21. Supply chain ---- */

VIZ["supply-chain"] = {
    title: "Everything between a dependency and production is attack surface",
    legend: [["lg-act", "checking"], ["lg-done", "verified"], ["lg-out", "attack point"], ["lg-idle", "not reached"]],
    build() {
        const W = 760;
        const H = 230;
        const STEPS = [
            { label: "dependencies", sub: "npm, PyPI, base images" },
            { label: "source", sub: "your repo" },
            { label: "build", sub: "CI runner" },
            { label: "registry", sub: "image storage" },
            { label: "cluster", sub: "production" },
        ];
        const draw = (states, badge = "") => {
            let s = "";
            STEPS.forEach((st, i) => {
                s += boxHTML(20 + i * 150, 90, 130, 46, st.label, states[i] || "n-idle", st.sub);
                if (i < STEPS.length - 1) s += arrowHTML(152 + i * 150, 113, 168 + i * 150, 113, states[i] && states[i] !== "n-idle" ? "e-done" : "e-idle");
            });
            if (badge) s += capHTML(W / 2, 190, badge);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-done", "n-done"]),
            note: "The path a byte takes to production. Most security effort goes into the second box — reviewing your own code — and every other box is a way in that skips review entirely.",
        });
        f.push({
            stage: draw(["n-out", "n-idle", "n-idle", "n-idle", "n-idle"], "typosquatting, hijacked maintainer, malicious postinstall"),
            note: "<b>Dependencies.</b> A typical service has thousands of transitive packages, any of which can execute code at install time. You did not choose most of them, you cannot read them, and a single compromised maintainer account puts code on your build machine.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-out", "n-idle", "n-idle"], "the build runner sees every secret you own"),
            note: "<b>The build.</b> This is the highest-value target in the chain: the runner holds registry credentials, signing keys and often cloud access, and it executes arbitrary code from the repository by design. A pull request from a fork that triggers a privileged workflow is a complete compromise.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-out", "n-idle"], "mutable tags: :latest is not a version"),
            note: "<b>The registry.</b> Tags are pointers and anyone with push access can move them. If your deployment says <code>image: api:latest</code>, you have no idea what you are running and no way to prove what you ran yesterday. Deploy by digest.",
        });
        f.push({
            stage: panesHTML([
                { title: "Know what you ship", items: [{ text: "SBOM generated at build", cls: "is-done" }, { text: "answers \"are we affected?\" in minutes", cls: "is-done" }] },
                { title: "Prove where it came from", items: [{ text: "sign the image (cosign)", cls: "is-done" }, { text: "provenance attestation", cls: "is-done" }] },
                { title: "Refuse the rest", items: [{ text: "admission policy: signed only", cls: "is-act" }, { text: "block on critical CVEs", cls: "is-act" }, { text: "deploy by digest, not tag", cls: "is-act" }] },
            ]),
            note: "<b>The three controls, in order of value.</b> An SBOM turns \"is our estate affected by this CVE?\" from a week of archaeology into a query. Signing plus an admission policy means unsigned images simply cannot run. Digest pinning makes what you deployed a fact rather than a recollection.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-act", "n-act", "n-done"], "verify at every hand-off, not once at the end"),
            note: "<b>The conclusion worth memorising.</b> Supply-chain security is about <em>hand-offs</em>: each arrow in this diagram should carry a verifiable claim about what came before it. Pin and lock your inputs, keep build credentials scoped and short-lived, sign the output, and refuse to run anything unsigned. None of it requires reading your dependencies — which is fortunate, because nobody can.",
        });
        return f;
    },
};

/* ---- 1. The container lifecycle ---- */

VIZ["container-lifecycle"] = {
    title: "Image → container → gone: where your data actually lives",
    legend: [["lg-act", "current state"], ["lg-done", "persisted"], ["lg-out", "lost"], ["lg-idle", "not reached"]],
    build() {
        const W = 720;
        const H = 250;
        const STATES = [
            { label: "image", sub: "read-only, on disk" },
            { label: "created", sub: "docker create" },
            { label: "running", sub: "your process, PID 1" },
            { label: "exited", sub: "process returned" },
            { label: "removed", sub: "docker rm" },
        ];
        const draw = (states, note = "") => {
            let s = "";
            STATES.forEach((st, i) => {
                s += boxHTML(20 + i * 142, 40, 118, 44, st.label, states[i] || "n-idle", st.sub);
                if (i < STATES.length - 1) {
                    s += arrowHTML(140 + i * 142, 62, 158 + i * 142, 62, states[i] && states[i] !== "n-idle" ? "e-done" : "e-idle");
                }
            });
            if (note) s += capHTML(W / 2, 230, note);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw(["n-done"]),
            note: "An <b>image</b> is a stack of read-only layers on disk. It is inert &mdash; nothing about it runs, and a hundred containers can share the same layers without copying a byte.",
        });
        f.push({
            stage: draw(["n-done", "n-act"]),
            note: "<code>docker create</code> prepares a container: it stacks a thin <b>writable layer</b> on top of the image layers and reserves a name and an ID. Still nothing is running.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-act"]),
            note: "<code>docker start</code> launches your <code>ENTRYPOINT</code> as PID 1 inside new namespaces. <b>A container is that process.</b> When the process exits, the container exits &mdash; there is no daemon inside keeping it alive.",
        });
        f.push({
            stage: panesHTML([
                { title: "Image layers — shared, read-only", stack: true, items: [{ text: "COPY . .", cls: "is-done" }, { text: "RUN pip install", cls: "is-done" }, { text: "FROM python:3.14-slim", cls: "is-done" }] },
                { title: "Writable layer — this container only", items: [{ text: "/app/uploads/photo.png", cls: "is-act" }, { text: "/tmp/session-cache", cls: "is-act" }, { text: "/var/log/app.log", cls: "is-act" }] },
            ]),
            note: "Every write goes to the writable layer using <b>copy-on-write</b>: editing a file from an image layer copies it up first. This is why the image is never modified and why two containers from one image cannot see each other's changes.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-act"], "docker ps -a still lists it; the writable layer still exists"),
            note: "The process returns and the container is <b>exited</b>, not deleted. Its logs and its writable layer are still on disk, which is exactly why <code>docker logs</code> works on a container that crashed &mdash; and why exited containers quietly fill your disk.",
        });
        f.push({
            stage: panesHTML([
                { title: "After docker rm", items: [{ text: "/app/uploads/photo.png", cls: "is-out" }, { text: "/tmp/session-cache", cls: "is-out" }, { text: "/var/log/app.log", cls: "is-out" }] },
                { title: "In a named volume", items: [{ text: "/var/lib/postgresql", cls: "is-done" }] },
            ]),
            note: "<b>And here is the lesson.</b> Removing the container destroys the writable layer and everything in it. Anything you intend to keep must be in a <b>volume</b>, which lives outside the container's lifecycle entirely.",
        });
        f.push({
            stage: panesHTML([
                { title: "Belongs in the image", items: [{ text: "code", cls: "is-done" }, { text: "dependencies", cls: "is-done" }, { text: "runtime", cls: "is-done" }] },
                { title: "Belongs in a volume", items: [{ text: "database files", cls: "is-act" }, { text: "user uploads", cls: "is-act" }] },
                { title: "Belongs nowhere — send it out", items: [{ text: "logs → stdout", cls: "is-cmp" }, { text: "metrics → an endpoint", cls: "is-cmp" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Treat every container as if it will be deleted in the next five minutes, because in production it will be. Write logs to stdout rather than to a file, keep state in volumes or a database, and you get restarts, rollbacks and scaling for free.",
        });
        return f;
    },
};

/* ---- 2. Multi-stage builds ---- */

VIZ["multi-stage"] = {
    title: "Build fat, ship thin",
    legend: [["lg-act", "build only"], ["lg-done", "shipped"], ["lg-out", "removed"], ["lg-idle", "not yet"]],
    build() {
        const TWO = [
            "FROM node:26 AS build",
            "WORKDIR /app",
            "COPY package*.json ./",
            "RUN npm ci",
            "COPY . .",
            "RUN npm run build",
            "",
            "FROM node:26-alpine AS runtime",
            "WORKDIR /app",
            "COPY package*.json ./",
            "RUN npm ci --omit=dev",
            "COPY --from=build /app/dist ./dist",
            "USER node",
            "CMD [\"node\", \"dist/server.js\"]",
        ];
        const f = [];
        f.push({
            stage: codeHTML([
                "FROM node:26",
                "WORKDIR /app",
                "COPY package*.json ./",
                "RUN npm ci                 # includes devDependencies",
                "COPY . .",
                "RUN npm run build",
                "CMD [\"node\", \"dist/server.js\"]",
            ]),
            note: "The single-stage version. It works, and it ships everything used to <em>make</em> the application as well as the application itself.",
        });
        f.push({
            stage: panesHTML([
                { title: "What is in the 1.85 GB image", items: [{ text: "node:26 base: Debian, gcc, git, Python — 1.8 GB", cls: "is-out" }, { text: "devDependencies + npm cache — 37 MB", cls: "is-out" }, { text: "source + tests — under 1 MB", cls: "is-out" }, { text: "production dependencies — 5 MB", cls: "is-done" }, { text: "your dist/ — 0.1 MB", cls: "is-done" }] },
            ]),
            note: "About five megabytes that the application needs, inside 1.85 gigabytes of image (measured for a small Express service). Everything marked in red runs in production and is never used there &mdash; it is slow to pull, and every package in it is a line in your vulnerability report.",
        });
        f.push({
            stage: codeHTML(TWO, { 0: "is-act", 7: "is-done" }),
            note: "<b>Two stages in one file.</b> The <code>build</code> stage compiles; the <code>runtime</code> stage starts from a clean base and copies <em>only</em> the output across with <code>COPY --from=build</code>. Everything else in the build stage is discarded.",
        });
        f.push({
            stage: codeHTML(TWO, { 0: "is-act", 1: "is-act", 2: "is-act", 3: "is-act", 4: "is-act", 5: "is-act" }),
            note: "<b>Stage 1 runs.</b> Exactly like the single-stage build: the full <code>node:26</code> image, all devDependencies, then the compile. At the end <code>/app/dist</code> exists &mdash; inside the build stage, next to 1.8 GB of tools.",
        });
        f.push({
            stage: codeHTML(TWO, { 7: "is-act", 8: "is-act", 9: "is-act", 10: "is-act" }),
            note: "<b>A second <code>FROM</code> starts from zero.</b> The runtime stage is a fresh <code>node:26-alpine</code> filesystem. Nothing from stage 1 is in it: no compiler, no source, and no <code>dist/</code> yet. <code>npm ci --omit=dev</code> installs only the 5 MB of production dependencies.",
        });
        f.push({
            stage: codeHTML(TWO, { 5: "is-cmp", 7: "is-done", 8: "is-done", 9: "is-done", 10: "is-done", 11: "is-act" }),
            note: "<b>The one bridge between the stages.</b> <code>COPY --from=build /app/dist ./dist</code> reaches back into stage 1 and takes a single folder: the 0.1 MB of compiled JavaScript that line 6 produced. Nothing else can cross.",
        });
        f.push({
            stage: panesHTML([
                { title: "Stage: build — discarded", items: [{ text: "node:26 — 1.8 GB", cls: "is-out" }, { text: "devDependencies", cls: "is-out" }, { text: "TypeScript, source, tests", cls: "is-out" }, { text: "npm cache", cls: "is-out" }] },
                { title: "Stage: runtime — shipped, 258 MB", items: [{ text: "node:26-alpine — 253 MB", cls: "is-done" }, { text: "production dependencies — 5 MB", cls: "is-done" }, { text: "dist/ — 0.1 MB", cls: "is-done" }] },
            ]),
            note: "1.85 GB becomes 258 MB. That is faster pulls on every deploy and every autoscaling event, and a far smaller surface for a scanner to complain about.",
        });
        f.push({
            stage: panesHTML([
                { title: "Token as ARG — stays visible", items: [{ text: "ARG NPM_TOKEN", cls: "is-out" }, { text: "RUN npm ci", cls: "is-cmp" }, { text: "docker history: NPM_TOKEN=… in clear text", cls: "is-out" }] },
                { title: "Token as secret mount — no trace", items: [{ text: "RUN --mount=type=secret,id=npmrc npm ci", cls: "is-done" }, { text: "the file exists only during this RUN", cls: "is-done" }, { text: "docker history: no token", cls: "is-done" }] },
            ]),
            note: "<b>Build secrets follow the same idea.</b> A token for a private registry is needed only while <code>npm ci</code> runs. As an <code>ARG</code> it is written into the image history, readable by everyone who can pull the image. As a BuildKit secret mount it is a file that exists during one <code>RUN</code> step and is never stored in a layer.",
        });
        f.push({
            stage: panesHTML([
                { title: "The security half, often missed", items: [{ text: "no compiler in production", cls: "is-done" }, { text: "no npm, no package manager", cls: "is-done" }, { text: "no source, no .git", cls: "is-done" }, { text: "build-time files stay in the build stage", cls: "is-done" }] },
                { title: "Runtime bases, size on disk", items: [{ text: "node:26 — 1.8 GB", cls: "is-out" }, { text: "node:26-slim — 360 MB", cls: "is-cmp" }, { text: "node:26-alpine — 253 MB", cls: "is-act" }, { text: "distroless Node — 248 MB, no shell", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Multi-stage is not only an optimisation &mdash; it is the cleanest way to guarantee that build-time material never reaches production. Note the trade at the bottom: distroless has the fewest foreign packages, and it has no shell, so <code>docker exec &hellip; sh</code> stops working. In Kubernetes, <code>kubectl debug</code> gives you a shell next to it.",
        });
        return f;
    },
};

/* ---- 3. Ports ---- */

VIZ["port-mapping"] = {
    title: "Why your app is not on localhost:5000",
    legend: [["lg-act", "the request"], ["lg-done", "reachable"], ["lg-out", "unreachable"], ["lg-idle", "idle"]],
    build() {
        const W = 720;
        const H = 260;
        const draw = (arrow, states, caption, labels = {}) => {
            const S = (k) => states[k] || "n-idle";
            let s = bandHTML(20, 20, 680, 210, "host machine");
            s += boxHTML(50, 100, 130, 46, "browser", S("client"));
            s += boxHTML(240, 100, 150, 46, labels.host || "host :8080", S("host"), labels.hostSub || "published port");
            s += bandHTML(430, 60, 250, 140, "container — its own net namespace");
            s += boxHTML(460, 100, 190, 46, labels.app || "app :5000", S("app"), labels.appSub || "");
            s += arrowHTML(185, 122, 234, 122, arrow >= 1 ? "e-act" : "e-idle");
            s += arrowHTML(395, 122, 454, 122, arrow >= 2 ? "e-act" : "e-idle", arrow >= 0 && !labels.noNat ? "NAT" : "");
            if (caption) s += capHTML(W / 2, 246, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw(0, { app: "n-done" }, "docker run myapp   — no -p flag", { host: "host :5000", hostSub: "nothing listens here", noNat: true }),
            note: "Your application is listening on port 5000 <em>inside its own network namespace</em>. That namespace has its own interfaces and its own port space, entirely separate from the host's.",
        });
        f.push({
            stage: draw(1, { client: "n-act", host: "n-out", app: "n-done" }, "curl localhost:5000 → connection refused", { host: "host :5000", hostSub: "nothing listens here", noNat: true }),
            note: "<b>So <code>localhost:5000</code> on your machine finds nothing.</b> The port is genuinely in use &mdash; just not on the host. This is the single most common first-day Docker confusion, and it is a namespace boundary, not a bug.",
        });
        f.push({
            stage: draw(0, { host: "n-cmp", app: "n-done" }, "docker run -p 8080:5000 myapp"),
            note: "<code>-p 8080:5000</code> publishes the port: Docker now listens on the <b>host's</b> port 8080 and adds a NAT rule that forwards to the <b>container's</b> port 5000. Read it left to right as <em>outside:inside</em> &mdash; getting the order backwards is the second most common confusion.",
        });
        f.push({
            stage: draw(1, { client: "n-act", host: "n-act", app: "n-done" }, "GET http://localhost:8080/"),
            note: "The browser asks for <code>localhost:8080</code>. This time something is listening on the host: the published port accepts the connection.",
        });
        f.push({
            stage: draw(2, { client: "n-done", host: "n-done", app: "n-act" }, "forwarded to 172.17.0.2:5000 — 200 OK", { appSub: "eth0 172.17.0.2" }),
            note: "The NAT rule rewrites the destination to the container's own address, <code>172.17.0.2:5000</code>, and the packet enters the container through its network interface <code>eth0</code>. The app answers, and the reply takes the same path back.",
        });
        f.push({
            stage: draw(2, { client: "n-done", host: "n-done", app: "n-out" }, "forwarded to 172.17.0.2:5000 — connection reset", { app: "app 127.0.0.1:5000", appSub: "listens on loopback only" }),
            note: "<b>The trap that remains.</b> Many dev servers listen on <code>127.0.0.1</code> by default. Inside a container that is the container's <em>own</em> loopback. The forwarded request arrives on <code>eth0</code>, where nobody listens: connection reset, although the port is published and the app is running.",
        });
        f.push({
            stage: draw(2, { client: "n-done", host: "n-done", app: "n-done" }, "the same request — 200 OK", { app: "app 0.0.0.0:5000", appSub: "listens on every interface" }),
            note: "The fix is in the app, not in Docker: bind to <code>0.0.0.0</code>, which means every interface of the container, <code>eth0</code> included. The same request now gets its answer.",
        });
        f.push({
            stage: panesHTML([
                { title: "Inside a container, localhost means…", items: [{ text: "the container itself", cls: "is-act" }, { text: "not your laptop", cls: "is-out" }, { text: "not another container", cls: "is-out" }] },
                { title: "So to reach…", items: [{ text: "a service on the host → host.docker.internal", cls: "is-done" }, { text: "another container → its service name", cls: "is-done" }, { text: "a sidecar in the same pod → localhost", cls: "is-done" }] },
            ]),
            note: "<b>The rule that resolves most connection errors.</b> <code>localhost</code> is per network namespace. A container that cannot reach your local database is usually pointing at <code>127.0.0.1</code>, which is the container's own empty loopback.",
        });
        f.push({
            stage: panesHTML([
                { title: "Two containers, same network", items: [{ text: "api  → http://db:5432", cls: "is-done" }, { text: "resolved by the embedded DNS", cls: "is-done" }, { text: "no -p flag needed at all", cls: "is-done" }] },
                { title: "Default bridge — avoid", items: [{ text: "no DNS between containers", cls: "is-out" }, { text: "IPs only, and they change", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> Publishing ports is only for traffic entering from <em>outside</em>. Containers on the same user-defined network reach each other by name on the real port, with nothing published &mdash; which is why a Compose file exposes one port for the browser and none for the database.",
        });
        return f;
    },
};

/* ---- 4. Volumes ---- */

VIZ["volumes"] = {
    title: "Three kinds of storage, three lifetimes",
    legend: [["lg-done", "survives"], ["lg-act", "in use"], ["lg-out", "gone"], ["lg-idle", "empty"]],
    options: [
        { value: "none", label: "No volume" },
        { value: "named", label: "Named volume" },
        { value: "bind", label: "Bind mount" },
    ],
    build(option = "none") {
        const f = [];
        if (option === "bind") {
            f.push({
                stage: panesHTML([
                    { title: "Host  ./  (your project)", items: [{ text: "server.js", cls: "is-done" }, { text: "routes.js", cls: "is-done" }] },
                    { title: "Container  /app", items: [{ text: "server.js", cls: "is-act" }, { text: "routes.js", cls: "is-act" }] },
                ]),
                note: "<code>-v .:/app</code> mounts your project folder straight into the container. It is not a copy: both sides look at the same files on the host's disk &mdash; which is what makes edit-and-reload development work inside a container.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Host  ./  (your project)", items: [{ text: "server.js  (edited)", cls: "is-act" }, { text: "routes.js", cls: "is-done" }] },
                    { title: "Container  /app", items: [{ text: "server.js  (edited)", cls: "is-act" }, { text: "routes.js", cls: "is-done" }] },
                ]),
                note: "You edit on the host; the running process sees it immediately. No rebuild, no restart if your framework reloads. This is the main reason to use Compose in development.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Host  ./  (your project)", items: [{ text: "server.js", cls: "is-done" }, { text: "routes.js", cls: "is-done" }, { text: "uploads/a.png  appears, owner root", cls: "is-cmp" }] },
                    { title: "Container  /app", items: [{ text: "server.js", cls: "is-done" }, { text: "routes.js", cls: "is-done" }, { text: "uploads/a.png  written by the app", cls: "is-act" }] },
                ]),
                note: "<b>It works in both directions.</b> The app saves <code>uploads/a.png</code> and the file appears in your project folder. On Linux it belongs to <code>root</code>, because the container process ran as root. A bind mount gives the container real write access to your disk.",
            });
            f.push({
                stage: panesHTML([
                    { title: "What the image has at /app", items: [{ text: "server.js", cls: "is-ghost" }, { text: "routes.js", cls: "is-ghost" }, { text: "node_modules  (built for Linux): hidden", cls: "is-out" }] },
                    { title: "What the mount puts there", items: [{ text: "server.js", cls: "is-done" }, { text: "routes.js", cls: "is-done" }, { text: "node_modules  (built for macOS)", cls: "is-act" }] },
                ]),
                note: "<b>A bind mount hides whatever the image had at that path.</b> The image installed its dependencies into <code>/app/node_modules</code> during the build, compiled for Linux. The mount lays your project folder over <code>/app</code>, and with it the <code>node_modules</code> from your laptop.",
            });
            f.push({
                stage: codeHTML([
                    "$ docker run --name api -v .:/app myapp",
                    "Error: /app/node_modules/bcrypt/lib/binding/bcrypt_lib.node:",
                    "       invalid ELF header",
                    "$ docker ps -a --format '{{.Names}}  {{.Status}}'",
                    "api  Exited (1) 3 seconds ago",
                ], { 1: "is-out", 2: "is-out", 4: "is-out" }),
                note: "The app crashes at its first native module: a file compiled for macOS cannot be loaded by a Linux process. Packages written in pure JavaScript would have worked, which is why this bug shows up with some dependencies and not with others.",
            });
            f.push({
                stage: panesHTML([
                    { title: "The fix: two mounts", items: [{ text: "-v .:/app", cls: "is-done" }, { text: "-v /app/node_modules", cls: "is-act" }] },
                    { title: "What the container sees now", items: [{ text: "server.js, routes.js  from the host", cls: "is-done" }, { text: "node_modules  from the image, Linux", cls: "is-done" }] },
                ]),
                note: "<b>Mask the dependency folder.</b> A second, anonymous volume at <code>/app/node_modules</code> sits on top of the bind mount. Docker fills it from the image on first use, so the container sees your live source code together with the image's own Linux dependencies.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Your laptop", items: [{ text: "docker run -v .:/app myapp", cls: "is-act" }, { text: "/app = your project folder", cls: "is-done" }] },
                    { title: "A server", items: [{ text: "docker run myapp", cls: "is-act" }, { text: "/app = what COPY put into the image", cls: "is-done" }, { text: "there is no project folder to mount", cls: "is-out" }] },
                ]),
                note: "<b>On a server there is nothing to mount.</b> The image must run on its own, with the code that <code>COPY</code> put into it. If the app only works with the bind mount, the image is broken, and you find out at the first deploy.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Bind mounts are for", items: [{ text: "source code in development", cls: "is-done" }, { text: "a config file you edit", cls: "is-done" }] },
                    { title: "Not for", items: [{ text: "production data", cls: "is-out" }, { text: "anything on a remote host", cls: "is-out" }, { text: "database files (slow on macOS)", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> Bind mounts are a development convenience tied to one machine's filesystem layout. Production containers should have nothing bind-mounted, which is also why the image must be able to run without one.",
            });
            return f;
        }
        if (option === "named") {
            f.push({
                stage: panesHTML([
                    { title: "Container", items: [], empty: "not started yet" },
                    { title: "Volume  pgdata (managed by Docker)", items: [], empty: "created, still empty" },
                ]),
                note: "<code>docker volume create pgdata</code>, or a <code>volumes:</code> entry in Compose, creates a <b>named volume</b>: a folder that Docker manages under <code>/var/lib/docker/volumes/</code>. It exists on its own, before and after any container.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Container  /var/lib/postgresql", items: [{ text: "base/", cls: "is-act" }, { text: "pg_wal/", cls: "is-act" }] },
                    { title: "Volume  pgdata (managed by Docker)", items: [{ text: "base/", cls: "is-done" }, { text: "pg_wal/", cls: "is-done" }] },
                ]),
                note: "<code>-v pgdata:/var/lib/postgresql</code> mounts the volume into the container. On its first start Postgres creates its data directory there. The path inside the container is normal; the bytes live outside the container's lifecycle.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Container  /var/lib/postgresql", items: [{ text: "base/  10 000 rows", cls: "is-act" }, { text: "pg_wal/", cls: "is-act" }] },
                    { title: "Volume  pgdata (managed by Docker)", items: [{ text: "base/  10 000 rows", cls: "is-done" }, { text: "pg_wal/", cls: "is-done" }] },
                    { title: "Container writable layer", items: [], empty: "no database files" },
                ]),
                note: "The app inserts <code>10 000</code> rows. Postgres writes them to <code>/var/lib/postgresql</code>, an ordinary path from its point of view. Every byte lands in the volume; the container's own writable layer stays empty.",
            });
            f.push({
                stage: panesHTML([
                    { title: "docker rm the container", items: [], empty: "container gone" },
                    { title: "Volume  pgdata", items: [{ text: "base/  10 000 rows", cls: "is-done" }, { text: "pg_wal/", cls: "is-done" }] },
                ]),
                note: "Delete the container. Its writable layer goes with it, and nothing of value was in there. The volume is untouched. <b>This is the only correct way to hold state in a container.</b>",
            });
            f.push({
                stage: panesHTML([
                    { title: "New container, newer image", items: [{ text: "base/  10 000 rows", cls: "is-act" }, { text: "pg_wal/", cls: "is-act" }] },
                    { title: "Volume  pgdata", items: [{ text: "base/  10 000 rows", cls: "is-done" }, { text: "pg_wal/", cls: "is-done" }] },
                ]),
                note: "Start a new container from an updated image with the same <code>-v pgdata:/var/lib/postgresql</code>. Postgres finds an existing data directory, skips the initialisation and serves all <code>10 000</code> rows. The container was replaced; the data never moved.",
            });
            f.push({
                stage: panesHTML([
                    { title: "docker compose down", items: [{ text: "containers removed", cls: "is-cmp" }, { text: "volumes kept", cls: "is-done" }] },
                    { title: "docker compose down -v", items: [{ text: "containers removed", cls: "is-cmp" }, { text: "volumes DELETED", cls: "is-out" }] },
                ]),
                note: "<b>The one flag worth remembering.</b> <code>-v</code> on <code>compose down</code> deletes named volumes, which is how people lose their local database at 6 p.m. It is also how you get a clean one deliberately &mdash; just know which you are asking for.",
            });
            f.push({
                stage: panesHTML([
                    { title: "A named volume survives", items: [{ text: "docker rm", cls: "is-done" }, { text: "an image upgrade", cls: "is-done" }, { text: "docker compose down", cls: "is-done" }, { text: "a reboot of the host", cls: "is-done" }] },
                    { title: "It does not survive", items: [{ text: "docker compose down -v", cls: "is-out" }, { text: "docker volume rm pgdata", cls: "is-out" }, { text: "a dead disk: it lives on one host", cls: "is-out" }] },
                ]),
                note: "<b>A volume is not a backup.</b> It is one folder on one disk of one machine. Back it up like any other data, for example with <code>pg_dump</code>, or by archiving the volume from a small helper container.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Named volume", items: [{ text: "Docker manages the location", cls: "is-done" }, { text: "survives container replacement", cls: "is-done" }, { text: "fast on every platform", cls: "is-done" }, { text: "backed up with docker run --rm -v", cls: "is-cmp" }] },
                ]),
                note: "<b>Conclusion.</b> Named volumes are the default for anything stateful in local development. In production the equivalent is a managed database or a persistent volume claim &mdash; but the mental model is identical: the data outlives the container by design.",
            });
            return f;
        }
        f.push({
            stage: panesHTML([
                { title: "Container writable layer", items: [{ text: "/app/data/shop.db", cls: "is-act" }, { text: "10 000 rows", cls: "is-act" }] },
            ]),
            note: "No volume. An app with a SQLite file writes into the container's own writable layer, and everything works perfectly &mdash; for as long as this exact container exists.",
        });
        f.push({
            stage: codeHTML([
                "$ docker diff shop",
                "C /app",
                "A /app/data",
                "A /app/data/shop.db",
            ], { 2: "is-act", 3: "is-act" }),
            note: "<code>docker diff</code> lists what a container has changed compared with its image: <code>A</code> means added, <code>C</code> means changed. The database file is not in the image and not on your disk as a normal file. It exists only in the writable layer of the container named <code>shop</code>.",
        });
        f.push({
            stage: panesHTML([
                { title: "docker stop shop, then docker start shop", items: [{ text: "the same container", cls: "is-done" }, { text: "the same writable layer", cls: "is-done" }, { text: "10 000 rows still there", cls: "is-done" }] },
            ]),
            note: "<b>Why nobody notices at first.</b> Stopping and starting keeps the container, and with it the writable layer. The data survives every restart and even a reboot of your laptop, so it looks perfectly safe.",
        });
        f.push({
            stage: panesHTML([
                { title: "Old container  shop", items: [{ text: "/app/data/shop.db", cls: "is-cmp" }, { text: "10 000 rows", cls: "is-cmp" }] },
                { title: "docker compose up --build", items: [{ text: "new image built", cls: "is-act" }, { text: "the old container must be replaced", cls: "is-out" }] },
            ]),
            note: "Then you change one line of code and run <code>docker compose up --build</code>. A container is created from one image and cannot switch to another. A new image therefore means a new container.",
        });
        f.push({
            stage: panesHTML([
                { title: "docker compose up --build", items: [{ text: "new image", cls: "is-done" }, { text: "new container", cls: "is-done" }, { text: "new empty writable layer", cls: "is-act" }] },
                { title: "Old container", items: [{ text: "removed, with its 10 000 rows", cls: "is-out" }] },
            ]),
            note: "<b>The old container is removed, and the rows go with it.</b> Nothing failed and nothing warned you &mdash; a container was replaced, which is the normal thing for containers to do.",
        });
        f.push({
            stage: panesHTML([
                { title: "New container writable layer", items: [{ text: "/app/data/shop.db  created again", cls: "is-act" }, { text: "0 rows", cls: "is-out" }] },
                { title: "What the app does", items: [{ text: "finds no database file", cls: "is-cmp" }, { text: "runs every migration again", cls: "is-cmp" }, { text: "starts with empty tables", cls: "is-cmp" }] },
            ]),
            note: "The new container starts, finds no database file and creates a fresh one with <code>0</code> rows. No error is logged anywhere: from the app's point of view this is simply a first start.",
        });
        f.push({
            stage: panesHTML([
                { title: "Symptoms you will recognise", items: [{ text: "\"my local data keeps disappearing\"", cls: "is-out" }, { text: "\"it works until I rebuild\"", cls: "is-out" }, { text: "\"the migration re-runs every time\"", cls: "is-out" }] },
            ]),
            note: "<b>Three complaints, one cause:</b> state in the writable layer. And this is not only a local inconvenience &mdash; it is exactly what happens to a production container on every deploy.",
        });
        f.push({
            stage: panesHTML([
                { title: "Dies with the container", items: [{ text: "the writable layer", cls: "is-out" }, { text: "everything the app wrote into it", cls: "is-out" }] },
                { title: "Outlives the container", items: [{ text: "a named volume", cls: "is-done" }, { text: "-v shopdata:/app/data", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> The writable layer belongs to one container and is deleted with it, and replacing containers is routine: every rebuild and every deploy does it. Anything that must survive has to live outside, in a volume. Switch the picker to see the fix.",
        });
        return f;
    },
};

/* ---- 5. Compose start-up ---- */

VIZ["compose-up"] = {
    title: "depends_on is not \"wait until it works\"",
    legend: [["lg-act", "starting"], ["lg-done", "healthy"], ["lg-out", "failing"], ["lg-idle", "not started"]],
    options: [
        { value: "naive", label: "depends_on alone" },
        { value: "healthcheck", label: "depends_on + healthcheck" },
    ],
    build(option = "naive") {
        const W = 700;
        const H = 210;
        const draw = (db, api, arrow, caption) => {
            let s = boxHTML(60, 70, 200, 50, "db  postgres:18", db.state, db.sub);
            s += boxHTML(420, 70, 200, 50, "api", api.state, api.sub);
            s += arrowHTML(414, 95, 268, 95, arrow, "connect");
            if (caption) s += capHTML(W / 2, 180, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        if (option === "healthcheck") {
            f.push({
                stage: codeHTML([
                    "services:",
                    "  api:",
                    "    depends_on:",
                    "      db:",
                    "        condition: service_healthy",
                    "  db:",
                    "    image: postgres:18-alpine",
                    "    healthcheck:",
                    "      test: [\"CMD-SHELL\", \"pg_isready -U app -d appdb\"]",
                    "      interval: 3s",
                    "      retries: 10",
                ], { 4: "is-act", 7: "is-act", 8: "is-act", 9: "is-act", 10: "is-act" }),
                note: "Same file with two additions: a <code>healthcheck</code> on the database and <code>condition: service_healthy</code> on the dependency. Compose now waits for a <em>signal from inside</em> the container.",
            });
            f.push({
                stage: draw({ state: "n-act", sub: "health: starting" }, { state: "n-idle", sub: "not created yet" }, "e-idle", "docker compose up"),
                note: "<code>docker compose up</code>. The database container starts and its health status is <code>starting</code>. The API container is not even created: Compose holds it back until the database reports healthy.",
            });
            f.push({
                stage: draw({ state: "n-act", sub: "pg_isready → no response" }, { state: "n-idle", sub: "waiting" }, "e-idle", "probe 1, after 3 s: not ready"),
                note: "The healthcheck runs <code>pg_isready</code> inside the database container every 3 seconds. Postgres is still initialising, so the first probe fails. The database stays <em>starting</em>, not <em>healthy</em>, and the API is still not launched.",
            });
            f.push({
                stage: timelineHTML(700, [
                    { label: "db", marks: [{ at: 0, width: 0.5, label: "initdb, about 4 s", state: "n-act" }, { at: 0.5, width: 0.5, label: "accepting connections", state: "n-done" }] },
                    { label: "probe", marks: [{ at: 0.375, label: "1", state: "n-out" }, { at: 0.75, label: "2", state: "n-done" }] },
                    { label: "api", marks: [{ at: 0.76, width: 0.12, label: "boot", state: "n-act" }, { at: 0.885, width: 0.115, label: "ok", state: "n-done" }] },
                ], [{ at: 0, label: "0 s" }, { at: 0.25, label: "2 s" }, { at: 0.5, label: "4 s" }, { at: 0.75, label: "6 s" }, { at: 1, label: "8 s" }]),
                note: "The same start on a time axis. Probe <code>1</code> at 3 s fails, because Postgres needs about 4 s. Probe <code>2</code> at 6 s succeeds. Only then is the API created, so its first connection attempt cannot come too early.",
            });
            f.push({
                stage: draw({ state: "n-done", sub: "pg_isready → accepting" }, { state: "n-act", sub: "starting" }, "e-idle", "healthy → dependents start"),
                note: "The probe passes, the database is marked healthy, and only then does the API container start. The race is gone because the condition is about readiness rather than about process start.",
            });
            f.push({
                stage: draw({ state: "n-done", sub: "healthy" }, { state: "n-done", sub: "connected" }, "e-done"),
                note: "It connects on the first attempt. <b>Note what this cost:</b> four lines of YAML, and it removes a class of \"it works on the second try\" that otherwise follows you into CI.",
            });
            f.push({
                stage: draw({ state: "n-out", sub: "unhealthy after 10 probes" }, { state: "n-idle", sub: "never started" }, "e-idle", "dependency failed to start: container app-db-1 is unhealthy"),
                note: "<b>The failure case is now readable.</b> If the database never becomes healthy, because it hangs during start-up or because the probe command is wrong, the probe fails <code>10</code> times. Compose then stops with a message that names the database, and the API is never started. You debug one container, not a chain of them.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Still do this as well", items: [{ text: "retry with backoff at start-up", cls: "is-done" }, { text: "fail readiness until connected", cls: "is-done" }, { text: "reconnect if the DB restarts", cls: "is-done" }] },
                    { title: "Because", items: [{ text: "orchestrators have no depends_on", cls: "is-out" }, { text: "dependencies restart mid-life", cls: "is-out" }, { text: "networks blip", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> Ordering start-up is a convenience; <em>tolerating an unavailable dependency</em> is a requirement. Kubernetes has no equivalent of <code>depends_on</code> at all, so an application that only works when started in the right order will not survive a real deployment.",
            });
            return f;
        }
        f.push({
            stage: draw({ state: "n-idle", sub: "not started" }, { state: "n-idle", sub: "not started" }, "e-idle", "depends_on: [db]"),
            note: "A two-service Compose file. The API declares <code>depends_on: [db]</code>, which reads like \"start the database first and wait for it\".",
        });
        f.push({
            stage: draw({ state: "n-act", sub: "container created" }, { state: "n-act", sub: "container created" }, "e-idle", "both started ~immediately"),
            note: "<b>What it actually means is \"start it first\".</b> Compose creates the database container, and as soon as the <em>container</em> is running it starts the API &mdash; roughly a hundred milliseconds later.",
        });
        f.push({
            stage: draw({ state: "n-act", sub: "initdb running, port 5432 closed" }, { state: "n-act", sub: "booting" }, "e-idle", "docker compose ps: db is \"running\""),
            note: "<b>Running is not ready.</b> <code>docker compose ps</code> lists the database container as running, and that is true: the process exists. But Postgres is still creating its data directory and has not opened port <code>5432</code> yet.",
        });
        f.push({
            stage: draw({ state: "n-act", sub: "initdb, ~4 s to accept" }, { state: "n-out", sub: "ECONNREFUSED" }, "e-act"),
            note: "The API finishes booting and connects. Nobody listens on the port, so the connection is refused and the API exits. <b>The container was running; the service was not ready</b> &mdash; and those are different things at every layer of this stack.",
        });
        f.push({
            stage: timelineHTML(700, [
                { label: "db", marks: [{ at: 0, width: 0.8, label: "initdb: port closed for about 4 s", state: "n-act" }, { at: 0.8, width: 0.2, label: "ready", state: "n-done" }] },
                { label: "api", marks: [{ at: 0.02, width: 0.1, label: "boot", state: "n-act" }, { at: 0.125, width: 0.3, label: "ECONNREFUSED, exit 1", state: "n-out" }] },
            ], [{ at: 0, label: "0 s" }, { at: 0.2, label: "1 s" }, { at: 0.4, label: "2 s" }, { at: 0.6, label: "3 s" }, { at: 0.8, label: "4 s" }, { at: 1, label: "5 s" }], 0.125),
            note: "The whole race on one time axis. The API needs about half a second to boot and then connects. Postgres needs about four seconds. The API asks three and a half seconds too early, gets <code>ECONNREFUSED</code> and exits with code <code>1</code>.",
        });
        f.push({
            stage: draw({ state: "n-done", sub: "ready after 4 s" }, { state: "n-out", sub: "exited (1), nobody restarts it" }, "e-idle", "the database is fine, the stack is not"),
            note: "Four seconds in, the database is ready and waits for clients. The API is gone. Compose does not start it again unless you set a <code>restart:</code> policy, so the stack stays half up.",
        });
        f.push({
            stage: draw({ state: "n-done", sub: "data exists: ready in 0.3 s" }, { state: "n-done", sub: "connected" }, "e-done", "docker compose up, second try"),
            note: "<b>Why it works on the second try.</b> The data directory already exists, so Postgres skips <code>initdb</code> and opens its port in a fraction of a second. This time the API is the slower one, and the connection succeeds. A fresh CI runner has no data directory, so there it fails every time.",
        });
        f.push({
            stage: panesHTML([
                { title: "What you will see", items: [{ text: "api exited with code 1", cls: "is-out" }, { text: "works on the second up", cls: "is-out" }, { text: "flaky in CI, fine locally", cls: "is-out" }] },
                { title: "Cause", items: [{ text: "\"running\" ≠ \"ready\"", cls: "is-act" }, { text: "depends_on orders the start only", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> <code>depends_on: [db]</code> orders the <em>start</em> of containers; it knows nothing about the service inside. The failure depends on timing, so it passes on a warm machine and fails on a cold CI runner &mdash; the most annoying kind to diagnose. Switch the picker for the fix.",
        });
        return f;
    },
};

/* ---- 6. Signals and PID 1 ---- */

VIZ["signals-pid1"] = {
    title: "Why your container takes ten seconds to stop",
    legend: [["lg-act", "signal"], ["lg-done", "clean exit"], ["lg-out", "killed"], ["lg-idle", "idle"]],
    options: [
        { value: "shell", label: "CMD python app.py" },
        { value: "exec", label: "CMD [\"python\", \"app.py\"]" },
    ],
    build(option = "shell") {
        const W = 700;
        const H = 230;
        /* The parent-to-child arrow runs down the left edge, clear of the labels under the boxes. */
        const draw = (sh, app, sig, caption) => {
            let s = boxHTML(60, 36, 240, 50, sh.label || "PID 1  /bin/sh -c", sh.state, sh.sub);
            s += boxHTML(60, 144, 240, 50, app.label || "PID 7  python app.py", app.state, app.sub);
            s += arrowHTML(84, 90, 84, 140, sh.state === "n-idle" ? "e-idle" : "e-done");
            s += capHTML(94, 120, "child", "start");
            s += boxHTML(430, 90, 220, 50, sig.label, sig.state);
            s += arrowHTML(425, 108, 308, 66, sig.arrow || "e-idle");
            if (caption) s += capHTML(W / 2, 244, caption);
            return svgHTML(W, 258, s);
        };
        const f = [];
        if (option === "exec") {
            const drawExec = (app, sig, caption) => {
                let s = boxHTML(60, 95, 240, 50, "PID 1  python app.py", app.state, app.sub);
                s += boxHTML(430, 95, 220, 50, sig.label, sig.state);
                s += arrowHTML(425, 120, 310, 120, sig.arrow || "e-idle");
                if (caption) s += capHTML(W / 2, 216, caption);
                return svgHTML(W, H, s);
            };
            f.push({
                stage: drawExec({ state: "n-done", sub: "serving" }, { label: "docker stop", state: "n-idle" }),
                note: "<b>Exec form.</b> <code>CMD [\"python\", \"app.py\"]</code> runs your process directly &mdash; no shell in between, so your application is PID 1.",
            });
            f.push({
                stage: drawExec({ state: "n-out", sub: "no handler: signal dropped" }, { label: "SIGTERM", state: "n-act", arrow: "e-act" }, "exec form alone: still 10.2 s, then SIGKILL, exit 137"),
                note: "<b>Exec form is only half the fix.</b> The signal now reaches your process. But your process is PID 1 and has no handler, and for PID 1 the kernel drops every signal without a handler. The measured result is the same as before: <code>10.2 s</code>, then <code>SIGKILL</code>, exit code <code>137</code>.",
            });
            f.push({
                stage: codeHTML([
                    "import signal",
                    "",
                    "shutting_down = False",
                    "",
                    "def handle_sigterm(signum, frame):",
                    "    global shutting_down",
                    "    shutting_down = True      # the server loop stops taking new requests",
                    "",
                    "signal.signal(signal.SIGTERM, handle_sigterm)",
                ], { 4: "is-cmp", 5: "is-cmp", 6: "is-cmp", 8: "is-act" }),
                note: "<b>The second half: a handler in your code.</b> The last line registers it. From now on the kernel delivers <code>SIGTERM</code> to PID 1, because there is a handler to deliver it to. The handler itself only sets a flag; the server loop does the rest.",
            });
            f.push({
                stage: drawExec({ state: "n-act", sub: "SIGTERM received" }, { label: "SIGTERM", state: "n-act", arrow: "e-act" }, "handler runs"),
                note: "<code>docker stop</code> sends <code>SIGTERM</code> and it arrives at your code. The handler runs within milliseconds and marks the server as shutting down.",
            });
            f.push({
                stage: drawExec({ state: "n-cmp", sub: "2 open requests are finishing" }, { label: "no new connections", state: "n-cmp" }, "draining"),
                note: "<b>Draining.</b> The server stops accepting new connections, so new requests go to another instance. The two requests that are already running get their complete answers. Then the database pool is closed.",
            });
            f.push({
                stage: drawExec({ state: "n-done", sub: "exit 0 after 0.2 s" }, { label: "clean exit", state: "n-done", arrow: "e-done" }),
                note: "The process exits on its own after a fraction of a second. No dropped requests, no ten-second wait, exit code 0 &mdash; and the same handler is what makes rolling deploys invisible to users later.",
            });
            f.push({
                stage: draw({ label: "PID 1  docker-init", state: "n-act", sub: "passes SIGTERM on" }, { state: "n-out", sub: "no handler: dies at once, exit 143" }, { label: "SIGTERM", state: "n-act", arrow: "e-act" }, "docker run --init: fast, but not graceful"),
                note: "<b>A shortcut that is not a fix.</b> <code>docker run --init</code> puts a tiny init process in front as PID 1. It passes the signal on, and your app is no longer PID 1, so the default action applies and it dies at once: <code>0.2 s</code>, exit code <code>143</code> (128 + 15), open requests lost. Use <code>--init</code> to reap child processes, not in place of a handler.",
            });
            f.push({
                stage: panesHTML([
                    { title: "If you need a shell wrapper", items: [{ text: "#!/bin/sh", cls: "is-cmp" }, { text: "run_migrations", cls: "is-cmp" }, { text: "exec python app.py", cls: "is-done" }] },
                    { title: "Why exec matters there", items: [{ text: "exec REPLACES the shell", cls: "is-done" }, { text: "same PID, signals arrive", cls: "is-done" }, { text: "without it, back to square one", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> Use exec form for <code>CMD</code> and <code>ENTRYPOINT</code>, install a <code>SIGTERM</code> handler, and if you must wrap in a script, end it with <code>exec</code>. If your process spawns children, add an init (<code>--init</code>, or <code>tini</code>) so orphaned processes are reaped &mdash; PID 1 has no default handlers and no reaper.",
            });
            return f;
        }
        f.push({
            stage: draw({ state: "n-done", sub: "the shell" }, { state: "n-done", sub: "your app" }, { label: "docker stop", state: "n-idle" }),
            note: "<b>Shell form.</b> <code>CMD python app.py</code> is rewritten to <code>/bin/sh -c \"python app.py\"</code>. The shell becomes PID 1 and your application is its child &mdash; and almost nobody notices until a deploy drops requests.",
        });
        f.push({
            stage: draw({ state: "n-act", sub: "receives SIGTERM" }, { state: "n-idle", sub: "hears nothing" }, { label: "SIGTERM", state: "n-act", arrow: "e-act" }, "sh does not forward signals"),
            note: "<code>docker stop</code> sends <code>SIGTERM</code> to <b>PID 1</b> &mdash; the shell. A plain <code>sh</code> running a single command does not forward signals to its child, so your application never learns that it is being asked to stop.",
        });
        f.push({
            stage: draw({ state: "n-out", sub: "no handler: signal dropped" }, { state: "n-done", sub: "still serving" }, { label: "SIGTERM", state: "n-idle" }, "for PID 1 the kernel drops signals that have no handler"),
            note: "<b>PID 1 is special.</b> For any other process, <code>SIGTERM</code> without a handler means \"terminate\". For PID 1 of a container the kernel drops it. The shell has no handler, so it does not even exit itself. After the signal, the container looks exactly as it did before.",
        });
        f.push({
            stage: draw({ state: "n-out", sub: "waiting" }, { state: "n-act", sub: "still serving" }, { label: "10 s grace period", state: "n-act", arrow: "e-idle" }, "nothing happens for ten seconds"),
            note: "Your handler never runs. The runtime waits out the grace period while the application carries on as though nothing happened, and it even accepts new requests.",
        });
        f.push({
            stage: draw({ state: "n-out", sub: "killed" }, { state: "n-out", sub: "killed mid-request" }, { label: "SIGKILL", state: "n-out", arrow: "e-act" }, "exit code 137"),
            note: "<b>Then <code>SIGKILL</code>, which cannot be caught.</b> In-flight requests are dropped, connections are not closed, buffers are not flushed. Every stop takes ten seconds and every deploy costs a few errors that nobody can explain.",
        });
        f.push({
            stage: timelineHTML(700, [
                { label: "docker", marks: [{ at: 0, width: 0.16, label: "SIGTERM", state: "n-act" }, { at: 0.84, width: 0.16, label: "SIGKILL", state: "n-out" }] },
                { label: "sh, PID 1", marks: [{ at: 0, width: 1, label: "drops the signal, waits for its child", state: "n-cmp" }] },
                { label: "app, PID 7", marks: [{ at: 0, width: 1, label: "serves requests as if nothing happened", state: "n-done" }] },
            ], [{ at: 0, label: "0 s" }, { at: 0.5, label: "5 s" }, { at: 1, label: "10 s" }], 1),
            note: "The whole stop on one time axis. Ten seconds pass between the two signals, and during all of them the application keeps taking <em>new</em> requests. The more traffic you have, the more requests are cut off at second ten.",
        });
        f.push({
            stage: codeHTML([
                "$ docker exec web ps -o pid,args",
                "PID   COMMAND",
                "    1 /bin/sh -c python app.py",
                "    7 python app.py",
                "$ time docker stop web",
                "real    0m10.2s",
                "$ docker inspect web --format '{{.State.ExitCode}}'",
                "137",
            ], { 2: "is-out", 5: "is-out", 7: "is-out" }),
            note: "<b>How to check your own container.</b> A shell as PID 1, a <code>docker stop</code> that always takes ten seconds, and exit code <code>137</code> (128 + 9, killed by <code>SIGKILL</code>): three signs of the same problem. (On Alpine the shell replaces itself for a simple command, so there you may see your app as PID 1.)",
        });
        f.push({
            stage: panesHTML([
                { title: "Symptoms", items: [{ text: "docker stop always takes 10 s", cls: "is-out" }, { text: "exit code 137 on every stop", cls: "is-out" }, { text: "error spike at each deploy", cls: "is-out" }] },
                { title: "Cause", items: [{ text: "PID 1 is /bin/sh", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> In shell form the signal ends at <code>/bin/sh</code>, so your application never gets the chance to shut down cleanly. Switch the picker for the first half of the fix; the second half is a handler in your code.",
        });
        return f;
    },
};

/* ---- 7. Registries ---- */

VIZ["registry-push"] = {
    title: "What a push actually uploads",
    legend: [["lg-act", "uploading"], ["lg-done", "already there"], ["lg-out", "mutable"], ["lg-idle", "local"]],
    build() {
        const f = [];
        f.push({
            stage: panesHTML([
                { title: "Local image  myapp:v1", stack: true, items: [{ text: "app source — 3 MB", cls: "is-act" }, { text: "dependencies — 180 MB", cls: "is-act" }, { text: "python:3.14-slim — 130 MB", cls: "is-act" }] },
                { title: "Registry", items: [], empty: "empty" },
            ]),
            note: "First push. Every layer is new to the registry, so all 313 MB is uploaded. This is the slow one, and it is the only slow one.",
        });
        f.push({
            stage: panesHTML([{ title: "Local image", items: [{ text: "python:3.14-slim — 130 MB", cls: "is-done" }, { text: "dependencies — 180 MB", cls: "is-done" }, { text: "app source — 3 MB", cls: "is-done" }] }, { title: "Registry", items: [{ text: "config + 3 layer blobs", cls: "is-done" }, { text: "manifest, tag v1", cls: "is-act" }], empty: "empty" }]),
            note: "The blobs go first and the <b>manifest</b> goes last, with the tag <code>v1</code>. Nobody can pull a half-pushed image, because the name appears only when every part is there.",
        });
        f.push({
            stage: panesHTML([{ title: "Local image", items: [{ text: "app source — sha256 is new", cls: "is-act" }, { text: "dependencies — sha256:bb22…", cls: "is-cmp" }, { text: "base — sha256:aa11…", cls: "is-cmp" }] }, { title: "Registry", items: [{ text: "has aa11? yes", cls: "is-done" }, { text: "has bb22? yes", cls: "is-done" }, { text: "has the new app layer? no", cls: "is-act" }], empty: "empty" }]),
            note: "Before uploading <code>v2</code>, the client asks about each blob by its digest. The registry answers yes for the two unchanged layers and no for the new one.",
        });
        f.push({
            stage: panesHTML([
                { title: "Local image  myapp:v2", stack: true, items: [{ text: "app source — 3 MB (changed)", cls: "is-act" }, { text: "dependencies — 180 MB", cls: "is-done" }, { text: "python:3.14-slim — 130 MB", cls: "is-done" }] },
                { title: "Registry", items: [{ text: "sha256:aa11… 130 MB", cls: "is-done" }, { text: "sha256:bb22… 180 MB", cls: "is-done" }] },
            ]),
            note: "<b>You change one file and push again: 3 MB moves.</b> Layers are content-addressed, so the client asks the registry which digests it already has and uploads only the rest. This is the practical reason layer ordering matters (see the layer-cache animation).",
        });
        f.push({
            stage: panesHTML([{ title: "pull myapp:v2 on a new node", items: [{ text: "1. resolve tag → manifest", cls: "is-act" }, { text: "2. fetch config", cls: "is-act" }, { text: "3. fetch layers it lacks", cls: "is-act" }, { text: "4. check every digest", cls: "is-done" }] }]),
            note: "A pull runs the same idea in reverse. The node downloads only the layers it does not already have, and checks each one against its digest, so changed bytes are detected.",
        });
        f.push({
            stage: panesHTML([
                { title: "Manifest — the image itself", items: [{ text: "config blob", cls: "is-done" }, { text: "layer sha256:aa11…", cls: "is-done" }, { text: "layer sha256:bb22…", cls: "is-done" }, { text: "layer sha256:cc33…", cls: "is-done" }] },
                { title: "Digest = sha256(manifest)", items: [{ text: "myapp@sha256:9f2c1ab…", cls: "is-act" }] },
            ]),
            note: "The <b>manifest</b> is a small JSON document listing the layers. Its own hash is the <b>image digest</b>, and it cannot be changed without becoming a different digest. That is the only truly stable name an image has.",
        });
        f.push({
            stage: panesHTML([
                { title: "Tags — mutable pointers", items: [{ text: "myapp:latest → 9f2c1ab", cls: "is-out" }, { text: "myapp:v2 → 9f2c1ab", cls: "is-out" }, { text: "myapp:9f2c1ab → 9f2c1ab", cls: "is-cmp" }] },
                { title: "Digest — immutable", items: [{ text: "myapp@sha256:9f2c1ab", cls: "is-done" }] },
            ]),
            note: "<b>Anyone with push access can move a tag.</b> <code>latest</code> is not a version, it is simply the tag used when you give none &mdash; so two containers started an hour apart can be running different code with the same tag.",
        });
        f.push({
            stage: panesHTML([{ title: "09:00  myapp:latest", items: [{ text: "→ sha256:9f2c1ab", cls: "is-cmp" }, { text: "container A starts", cls: "is-done" }] }, { title: "09:30  someone pushes", items: [{ text: "latest → sha256:4d7e0b2", cls: "is-act" }] }, { title: "10:00  myapp:latest", items: [{ text: "container B starts", cls: "is-out" }, { text: "different code, same tag", cls: "is-out" }] }]),
            note: "<b>The failure in practice.</b> The tag moved between two starts. A and B run different images while every manifest still says <code>myapp:latest</code>.",
        });
        f.push({
            stage: panesHTML([
                { title: "Deploying by tag", items: [{ text: "cannot say what is running", cls: "is-out" }, { text: "no stable name to roll back to", cls: "is-out" }, { text: "a restart may upgrade you", cls: "is-out" }] },
                { title: "Deploying by digest", items: [{ text: "exactly one possible artifact", cls: "is-done" }, { text: "rollback = previous digest", cls: "is-done" }, { text: "pull policy can be IfNotPresent", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Tag for humans, deploy by digest. Build once, push once, and let every environment reference the same <code>sha256:</code> &mdash; then \"it passed in staging\" is a statement about the identical bytes rather than about something that was rebuilt.",
        });
        return f;
    },
};

/* ---- 8. Debugging a container that will not start ---- */

VIZ["debug-container"] = {
    title: "A container will not start — the order to check",
    legend: [["lg-act", "checking"], ["lg-done", "ruled out"], ["lg-out", "the cause"], ["lg-idle", "not reached"]],
    build() {
        const W = 740;
        const H = 300;
        const STEPS = [
            ["docker ps -a", "what is the exit code?"],
            ["docker logs <c>", "did it print anything?"],
            ["exit 137?", "killed — out of memory, or ignored SIGTERM"],
            ["exit 127? 255?", "127: command not found, 255: wrong CPU type"],
            ["exit 1 + traceback?", "your app — missing env var, unreachable dep"],
            ["no logs at all?", "entrypoint never ran — check ENTRYPOINT/CMD"],
        ];
        const draw = (states) => {
            let s = "";
            STEPS.forEach((st, i) => {
                s += boxHTML(30, 20 + i * 46, 260, 36, st[0], states[i] || "n-idle");
                s += capHTML(306, 42 + i * 46, st[1], "start");
            });
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw([]),
            note: "The instinct is to change the Dockerfile and rebuild. Do this instead &mdash; it takes ninety seconds and the exit code alone usually names the problem.",
        });
        f.push({
            stage: draw(["n-act"]),
            note: "<b>Start with the exit code.</b> <code>docker ps -a</code> shows it for every stopped container. It is the single most informative number available and it is almost always skipped.",
        });
        f.push({
            stage: draw(["n-done", "n-act"]),
            note: "<b>Then the logs of the container that died.</b> Note that <code>docker logs</code> works on an exited container &mdash; and in Kubernetes the equivalent is <code>kubectl logs --previous</code>, without which you are reading the logs of the replacement rather than the failure.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-out"]),
            note: "<b>137</b> is 128 + 9: <code>SIGKILL</code>. If the container died by itself, it was almost always the memory limit; if somebody stopped it, the app did not react to <code>SIGTERM</code>. There is no traceback because <code>SIGKILL</code> cannot be caught. Confirm with <code>docker inspect --format='{{.State.OOMKilled}}'</code>.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-out"]),
            note: "<b>127</b> means the command was not found. Usually a typo in <code>CMD</code>, or a binary that is not on <code>PATH</code> in the runtime stage. <b>255</b> with <code>exec format error</code> is the one that wastes an afternoon: an <code>arm64</code> image from a laptop on an <code>amd64</code> server.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-done", "n-out"]),
            note: "<b>Exit 1 with a traceback</b> is the friendly case: it is your application. Overwhelmingly it is a missing environment variable or a dependency it cannot reach &mdash; which is a networking question, so check the service name and the port from inside the container.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-done", "n-done", "n-out"]),
            note: "<b>No logs at all</b> means your entrypoint never got as far as printing. Override it and look around: <code>docker run --rm -it --entrypoint sh myapp</code> gives you a shell inside the exact image, which answers \"is the file even there?\" immediately.",
        });
        f.push({
            stage: panesHTML([
                { title: "Inspect without running", items: [{ text: "docker run --rm -it --entrypoint sh img", cls: "is-done" }, { text: "docker history --no-trunc img", cls: "is-done" }, { text: "docker inspect img | jq .[0].Config", cls: "is-done" }] },
                { title: "Inspect while running", items: [{ text: "docker exec -it <c> sh", cls: "is-act" }, { text: "docker stats <c>", cls: "is-act" }, { text: "docker top <c>", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> Almost every container failure is one of: exit code says OOM, exit code says command-not-found, the app logged a real error, or the entrypoint never ran. Work down that list before you change a single line of the Dockerfile.",
        });
        return f;
    },
};

/* ---- 9. Many services, one system ---- */

VIZ["service-topology"] = {
    title: "Splitting one container into several",
    legend: [["lg-act", "changing"], ["lg-done", "running"], ["lg-out", "the new cost"], ["lg-idle", "not yet"]],
    build() {
        const W = 720;
        const H = 250;
        const draw = (boxes, edges, band, caption) => {
            let s = band ? bandHTML(30, 30, 660, 160, band) : "";
            boxes.forEach((b) => {
                s += boxHTML(b.x, b.y, b.w || 150, 46, b.label, b.state, b.sub || "");
            });
            (edges || []).forEach((e) => {
                s += arrowHTML(e.x1, e.y1, e.x2, e.y2, e.state || "e-idle", e.label || "");
            });
            if (caption) s += capHTML(W / 2, 232, caption);
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw([
                { x: 250, y: 90, w: 220, label: "shop", state: "n-done", sub: "one image, one container" },
            ], [], "everything talks over localhost", "one process, one deploy, one language"),
            note: "The starting point, and a perfectly good one. Orders, payments and search are modules in a single process, so a call between them is a function call: no network, no serialisation, no partial failure.",
        });
        f.push({
            stage: draw([
                { x: 40, y: 90, label: "web", state: "n-act" },
                { x: 280, y: 90, label: "orders", state: "n-act" },
                { x: 520, y: 90, label: "payments", state: "n-act" },
            ], [
                { x1: 194, y1: 113, x2: 274, y2: 113, state: "e-act" },
                { x1: 434, y1: 113, x2: 514, y2: 113, state: "e-act" },
            ], "one user-defined network", "three images, three Dockerfiles, three release cadences"),
            note: "Split into three services and the unit of packaging changes. Each has <b>its own Dockerfile, its own dependencies and its own image</b>, so each can be built, tested, scaled and deployed without touching the others. That independence is the entire reason to do this.",
        });
        f.push({
            stage: draw([
                { x: 40, y: 90, label: "web", state: "n-done" },
                { x: 280, y: 90, label: "orders", state: "n-done", sub: "resolves as \"orders\"" },
                { x: 520, y: 90, label: "payments", state: "n-done", sub: "resolves as \"payments\"" },
            ], [
                { x1: 194, y1: 113, x2: 274, y2: 113, state: "e-done", label: "http://orders:8080" },
                { x1: 434, y1: 113, x2: 514, y2: 113, state: "e-done", label: "http://payments:8080" },
            ], "one user-defined network — embedded DNS", "no published ports between them"),
            note: "They find each other by <b>service name</b>, resolved by the network's embedded DNS. Note what is <em>not</em> here: no IP addresses, no <code>localhost</code>, and no published ports &mdash; only the browser-facing service needs <code>-p</code>. Everything else is internal.",
        });
        f.push({
            stage: panesHTML([
                { title: "What you gained", items: [{ text: "deploy one service alone", cls: "is-done" }, { text: "scale one service alone", cls: "is-done" }, { text: "a bad release blasts one radius", cls: "is-done" }, { text: "different languages per service", cls: "is-done" }, { text: "teams ship independently", cls: "is-done" }] },
                { title: "What you now own", items: [{ text: "the network is now your program", cls: "is-out" }, { text: "partial failure is normal", cls: "is-out" }, { text: "a transaction spans services", cls: "is-out" }, { text: "one bug = 4 log streams", cls: "is-out" }, { text: "N pipelines, N images, N pagers", cls: "is-out" }] },
            ]),
            note: "<b>The honest trade.</b> A function call cannot half-succeed; an HTTP call can time out, return late, or be retried into a duplicate charge. You have exchanged a compile-time problem for a run-time one &mdash; which is the right exchange sometimes, and a terrible one when the driver was \"microservices are modern\".",
        });
        f.push({
            stage: draw([
                { x: 40, y: 60, label: "web", state: "n-done" },
                { x: 40, y: 130, label: "orders", state: "n-done" },
                { x: 250, y: 60, label: "payments", state: "n-done" },
                { x: 250, y: 130, label: "search", state: "n-done" },
                { x: 460, y: 60, label: "postgres", state: "n-cmp" },
                { x: 460, y: 130, label: "redis + kafka", state: "n-cmp" },
            ], [], "docker compose up — 14 containers, 9 GB", "the laptop problem"),
            note: "<b>And here is the cost nobody budgets for.</b> Once there are a dozen services plus their databases and brokers, \"run the system locally\" stops being possible. This is the point at which developer experience quietly becomes an engineering problem of its own.",
        });
        f.push({
            stage: panesHTML([
                { title: "Ways out, cheapest first", items: [{ text: "compose profiles: run a subset", cls: "is-done" }, { text: "point at a shared dev env", cls: "is-done" }, { text: "contract tests, not live peers", cls: "is-done" }, { text: "ephemeral namespace per dev", cls: "is-cmp" }] },
                { title: "Keep working locally", items: [{ text: "every service starts standalone", cls: "is-act" }, { text: "config by env, no fixed hosts", cls: "is-act" }, { text: "a seed dataset that fits in RAM", cls: "is-act" }] },
            ]),
            note: "The practical answer is usually <b>Compose profiles</b>: one file, tagged groups, so a developer starts the two services they are changing and points the rest at a shared environment. It keeps the single-command promise without keeping the whole system on one laptop.",
        });
        f.push({
            stage: panesHTML([
                { title: "Split when", items: [{ text: "teams block each other", cls: "is-done" }, { text: "one part scales differently", cls: "is-done" }, { text: "one part has a different SLA", cls: "is-done" }, { text: "a separate data model", cls: "is-done" }] },
                { title: "Do not split when", items: [{ text: "the boundary is a guess", cls: "is-out" }, { text: "one team owns all of it", cls: "is-out" }, { text: "they share one database", cls: "is-out" }, { text: "\"it is more modern\"", cls: "is-out" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Containers make splitting a service <em>easy</em>, which is not the same as making it <em>wise</em>. Split along boundaries that already exist in your organisation and your data, and be suspicious of any split where two services must be deployed together or share a database &mdash; that is a distributed monolith, with every cost of both models and the benefits of neither.",
        });
        return f;
    },
};

/* ---- 1. Pod lifecycle ---- */

VIZ["pod-lifecycle"] = {
    title: "From `kubectl apply` to a Pod serving traffic",
    legend: [["lg-act", "current phase"], ["lg-done", "complete"], ["lg-out", "failed"], ["lg-idle", "not reached"]],
    options: [
        { value: "happy", label: "A Pod that starts normally" },
        { value: "crash", label: "CrashLoopBackOff" },
    ],
    build(option = "happy") {
        const W = 760;
        const H = 250;
        const PHASES = [
            ["Pending", "accepted, no node yet"],
            ["Scheduled", "bound to node-3"],
            ["ContainerCreating", "pulling image, mounting"],
            ["Running", "process started"],
            ["Ready", "readiness probe passed"],
        ];
        const draw = (states, banner = "") => {
            let s = "";
            PHASES.forEach((p, i) => {
                s += boxHTML(18 + i * 150, 70, 132, 44, p[0], states[i] || "n-idle", p[1]);
                if (i < PHASES.length - 1) {
                    s += arrowHTML(152 + i * 150, 92, 166 + i * 150, 92, states[i] && states[i] !== "n-idle" ? "e-done" : "e-idle");
                }
            });
            if (banner) s += capHTML(W / 2, 214, banner);
            return svgHTML(W, H, s);
        };
        const f = [];

        if (option === "crash") {
            f.push({
                stage: draw(["n-done", "n-done", "n-done", "n-act"], "container started"),
                note: "The Pod reaches <b>Running</b>: the image was pulled and the process started. Everything up to this point is the platform's job and it succeeded.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-done", "n-act"], "not Ready yet — no traffic"),
                note: "The app begins its start-up and reads its configuration. It is not <b>Ready</b>, so the Service sends it nothing.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-done", "n-out"], "exit 1 after 0.4 s"),
                note: "Then your process exits. <code>restartPolicy: Always</code> means the kubelet restarts it &mdash; and because the cause is in your code or your configuration, it will exit again.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-done", "n-act"], "kubelet restarts the container — same Pod, same node"),
                note: "The kubelet restarts the container inside the <b>same Pod</b>. The scheduler is not involved, and the <code>RESTARTS</code> count goes to 1.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-done", "n-out"], "exit 1 again"),
                note: "It fails the same way. Restarting cannot fix a wrong setting, so the kubelet starts to wait longer between tries.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Restart backoff", items: [{ text: "restart 1 — after 10 s", cls: "is-cmp" }, { text: "restart 2 — after 20 s", cls: "is-cmp" }, { text: "restart 3 — after 40 s", cls: "is-act" }, { text: "restart 4 — after 80 s", cls: "is-act" }, { text: "capped at 5 min", cls: "is-out" }] },
                ]),
                note: "<b><code>CrashLoopBackOff</code> is not an error, it is a waiting state.</b> The kubelet doubles the delay between restarts so a broken Pod cannot hammer the cluster. Once it reaches five minutes, your fix also takes up to five minutes to be tried &mdash; which is why the loop feels so slow at exactly the moment you are iterating.",
            });
            f.push({
                stage: codeHTML([
                    "$ kubectl logs api-7d4-x9k --previous",
                    "",
                    "Traceback (most recent call last):",
                    "  File \"/app/config.py\", line 14, in load",
                    "    return os.environ[\"DATABASE_URL\"]",
                    "KeyError: 'DATABASE_URL'",
                ], { 0: "is-act", 5: "is-out" }),
                note: "<b>The one flag that matters: <code>--previous</code>.</b> Without it you read the logs of the container that is <em>currently</em> starting, which usually has not printed anything yet. With it you read the one that died, and the cause is normally in the last three lines.",
            });
            f.push({
                stage: codeHTML(["$ kubectl set env deploy/api DATABASE_URL=postgres://db/app","","$ kubectl rollout status deploy/api","deployment \"api\" successfully rolled out"], {"0":"is-act","3":"is-done"}),
                note: "Fix the cause, here the missing <code>DATABASE_URL</code>. Changing the template creates new Pods, so you do not wait out the old Pod's backoff. A real password belongs in a Secret, not typed like this.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Crashes with a traceback", items: [{ text: "missing env var or secret", cls: "is-out" }, { text: "cannot reach a dependency", cls: "is-out" }, { text: "migration failed", cls: "is-out" }] },
                    { title: "Crashes with nothing", items: [{ text: "exit 137 — OOMKilled", cls: "is-out" }, { text: "exit 127 / 255 — bad command / wrong arch", cls: "is-out" }, { text: "liveness probe killing it", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> Split the diagnosis on whether there is output. A traceback means your application ran and objected to something &mdash; nearly always configuration. Silence means it never really ran, and the exit code names which of the three causes it was.",
            });
            return f;
        }

        f.push({
            stage: draw(["n-act"], "kubectl apply — the object exists in etcd"),
            note: "<code>kubectl apply</code> writes an object and returns. Nothing is running yet: <b>Pending</b> means the API server accepted the Pod and no node has been chosen.",
        });
        f.push({
            stage: panesHTML([{ title: "API server", items: [{ text: "authenticate + authorise", cls: "is-done" }, { text: "admission + schema check", cls: "is-done" }] }, { title: "etcd", items: [{ text: "Pod stored", cls: "is-act" }, { text: "nodeName = \"\"", cls: "is-out" }] }]),
            note: "The API server checks the request and stores the Pod in <code>etcd</code>. The empty <code>nodeName</code> is what the scheduler watches for.",
        });
        f.push({
            stage: draw(["n-done", "n-act"], "scheduler picked node-3"),
            note: "The <b>scheduler</b> filters out nodes that cannot fit the Pod &mdash; not enough free CPU or memory against your <code>requests</code>, an untolerated taint, a volume in the wrong zone &mdash; then scores the rest and binds the winner. If nothing survives filtering, the Pod stays <code>Pending</code> and the events say exactly why.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-act"], "pull image, attach network, mount volumes"),
            note: "The <b>kubelet</b> on that node takes over: pull the image, set up the network namespace, mount the volumes and Secrets, then start the containers. This is where <code>ImagePullBackOff</code> appears if the tag is wrong or the registry credentials are missing.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-act"], "process started — but is it usable?"),
            note: "<b>Running</b> means the process started. That is all it means. It says nothing about whether your application has connected to its database, warmed a cache or begun listening &mdash; which is exactly the gap the next phase closes.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-done", "n-act"], "readiness probe passed → added to Service endpoints"),
            note: "<b>Ready</b> is the one that matters. The readiness probe succeeded, so the endpoints controller adds this Pod to its Service and traffic begins arriving. Without a readiness probe, Kubernetes treats <em>Running</em> as <em>Ready</em> &mdash; which is why a rollout can send users to a process that is not listening yet.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-act", "n-idle"], "delete: endpoint removal and preStop run in parallel"),
            note: "<b>The way out.</b> When the Pod is deleted it is taken out of the Service while the kubelet runs <code>preStop</code>. A short pause there lets every node drop the address before the app stops.",
        });
        f.push({
            stage: panesHTML([{ title: "After preStop", items: [{ text: "SIGTERM sent", cls: "is-act" }, { text: "open requests finish", cls: "is-done" }, { text: "process exits", cls: "is-done" }] }, { title: "If it is still alive", items: [{ text: "grace period ends (30 s)", cls: "is-cmp" }, { text: "SIGKILL", cls: "is-out" }] }]),
            note: "Then the app gets <code>SIGTERM</code> and finishes its open requests. If it is still alive when <code>terminationGracePeriodSeconds</code> ends (default 30), it gets <code>SIGKILL</code>.",
        });
        f.push({
            stage: panesHTML([
                { title: "Pod phase — coarse", items: [{ text: "Pending", cls: "is-cmp" }, { text: "Running", cls: "is-act" }, { text: "Succeeded / Failed", cls: "is-done" }] },
                { title: "Conditions — what you read", items: [{ text: "PodScheduled", cls: "is-done" }, { text: "Initialized", cls: "is-done" }, { text: "ContainersReady", cls: "is-act" }, { text: "Ready", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> <code>kubectl get pods</code> shows the phase, and the phase is too coarse to debug with. <code>kubectl describe pod</code> shows the <em>conditions</em> and the events, and the false condition plus the last event almost always names the problem.",
        });
        return f;
    },
};

/* ---- 2. Rolling update ---- */

VIZ["rollout"] = {
    title: "What a rolling update does to your replicas",
    legend: [["lg-done", "v2 ready"], ["lg-act", "starting"], ["lg-out", "terminating"], ["lg-idle", "v1 serving"]],
    options: [
        { value: "healthy", label: "With a readiness probe" },
        { value: "noprobe", label: "Without a readiness probe" },
    ],
    build(option = "healthy") {
        const pods = (arr, marks) => cellsHTML(arr, marks);
        const rs = (oldN, newN, serving) =>
            panesHTML([
                { title: "ReplicaSet v1 (old)", items: [{ text: `${oldN} replicas`, cls: oldN ? "is-cmp" : "is-ghost" }] },
                { title: "ReplicaSet v2 (new)", items: [{ text: `${newN} replicas`, cls: newN ? "is-done" : "is-ghost" }] },
                { title: "Serving traffic", items: [{ text: serving, cls: serving.startsWith("4") ? "is-done" : "is-out" }] },
            ]);
        const f = [];

        if (option === "noprobe") {
            f.push({
                stage: pods(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + rs(4, 0, "4 pods"),
                note: "Four healthy Pods, no <code>readinessProbe</code> defined. Everything looks identical to the healthy case &mdash; which is the problem.",
            });
            f.push({
                stage: panesHTML([{ title: "The only availability test", items: [{ text: "is the container Running?", cls: "is-act" }, { text: "is the app listening? never asked", cls: "is-out" }] }, { title: "App start-up", items: [{ text: "0 s: process starts", cls: "is-cmp" }, { text: "8 s: database connected, listening", cls: "is-cmp" }] }]),
                note: "You change the image to v2. With no probe, a Pod counts as Ready the moment its containers run. Your app needs <code>8 s</code> more than that, and nothing tells the controller.",
            });
            f.push({
                stage: pods(["v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }) + rs(3, 1, "4 pods"),
                note: "A v2 Pod starts. Its process is up but the application needs eight seconds to connect to the database and begin listening. <b>Kubernetes has no way to know that</b>, so it treats <em>Running</em> as <em>Ready</em> and adds the Pod to the Service endpoints immediately.",
            });
            f.push({
                stage: pods(["v1","v1","v1","v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-active" }) + rs(3, 1, "3 good, 1 refusing"),
                note: "One request in four now reaches the new Pod and gets <b>connection refused</b>. The v1 Pod it replaced is already gone, so the good capacity is down to 3.",
            });
            f.push({
                stage: pods(["v1", "v1", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-active", 3: "is-active" }) + rs(2, 2, "2 good, 2 refusing"),
                note: "Because the new Pod counted as available, the controller terminated an old one and started another new one. <b>Half your traffic is now going to processes that are not listening</b> &mdash; connection refused, which the ingress turns into a 502.",
            });
            f.push({
                stage: pods(["v1","v2","v2","v2"], { 0: "is-done", 1: "is-active", 2: "is-active", 3: "is-active" }) + rs(1, 3, "1 good, 3 refusing"),
                note: "The controller keeps the same pace. Three of four Pods are still booting, and <b>one</b> v1 Pod now carries all the traffic that succeeds.",
            });
            f.push({
                stage: pods(["v2", "v2", "v2", "v2"], { 0: "is-active", 1: "is-active", 2: "is-active", 3: "is-active" }) + rs(0, 4, "0 good, 4 refusing"),
                note: "The rollout completes in seconds and reports success. Every old Pod is gone and no new one is serving yet. For the next several seconds the service is entirely down &mdash; and <code>kubectl rollout status</code> said it worked.",
            });
            f.push({
                stage: pods(["v2","v2","v2","v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + rs(0, 4, "4 pods"),
                note: "About <code>8 s</code> later the v2 apps finish booting and the errors stop by themselves. The graphs recover, which is why this bug is easy to miss and comes back on every deploy.",
            });
            f.push({
                stage: panesHTML([
                    { title: "What you will see", items: [{ text: "502s for ~10 s after every deploy", cls: "is-out" }, { text: "rollout reported success", cls: "is-out" }, { text: "all pods Running the whole time", cls: "is-out" }] },
                    { title: "Cause", items: [{ text: "Running was treated as Ready", cls: "is-act" }] },
                ]),
                note: "<b>Conclusion.</b> A readiness probe is not an optional refinement &mdash; it is the only signal the rollout has. Without it, every deploy is a gamble on your start-up being faster than the controller. Switch the picker to see the difference.",
            });
            return f;
        }

        f.push({
            stage: pods(["v1", "v1", "v1", "v1"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + rs(4, 0, "4 pods"),
            note: "Four Pods of v1, all Ready. You change the image in the Deployment, which changes the Pod template &mdash; and that is what triggers everything below.",
        });
        f.push({
            stage: pods(["v1", "v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done", 4: "is-active" }) + rs(4, 1, "4 pods"),
            note: "A <b>new ReplicaSet</b> is created for v2 and scaled to 1. <code>maxSurge: 1</code> allows one Pod above the desired count, so this starts <em>before</em> anything is removed and capacity never dips.",
        });
        f.push({
            stage: panesHTML([{ title: "Service endpoints", items: [{ text: "v1 pod 1", cls: "is-done" }, { text: "v1 pod 2", cls: "is-done" }, { text: "v1 pod 3", cls: "is-done" }, { text: "v1 pod 4", cls: "is-done" }] }, { title: "New v2 Pod", items: [{ text: "Running", cls: "is-act" }, { text: "Ready 0/1", cls: "is-out" }, { text: "not in endpoints", cls: "is-cmp" }] }]),
            note: "The new Pod is <code>Running</code> but its probe still fails: the app is connecting to the database. It gets <b>no traffic</b>, and the rollout waits. With <code>maxUnavailable: 0</code> no v1 Pod may be removed yet.",
        });
        f.push({
            stage: pods(["v1", "v1", "v1", "v1", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-out", 4: "is-done" }) + rs(3, 1, "4 pods"),
            note: "The new Pod's readiness probe passes and it joins the Service endpoints. <b>Only then</b> is an old Pod removed from endpoints and sent <code>SIGTERM</code>. Readiness is the gate on every step of the rollout.",
        });
        f.push({
            stage: pods(["v1", "v1", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + rs(2, 2, "4 pods"),
            note: "Halfway. Note what is true here and for the whole rollout: <b>both versions are serving simultaneously</b>. Your v2 must tolerate v1's database schema, v1's cache entries and v1's messages &mdash; this is the constraint people forget until a rollout half-fails.",
        });
        f.push({
            stage: pods(["v2", "v2", "v2", "v2"], { 0: "is-done", 1: "is-done", 2: "is-done", 3: "is-done" }) + rs(0, 4, "4 pods"),
            note: "Complete. No downtime, no lost requests, one Pod of extra capacity at the peak. The old ReplicaSet is kept at zero replicas rather than deleted.",
        });
        f.push({
            stage: panesHTML([{ title: "If v2 never passes its probe", items: [{ text: "4 v1 Pods keep serving", cls: "is-done" }, { text: "1 v2 Pod stays 0/1 Ready", cls: "is-out" }, { text: "rollout stops and waits", cls: "is-cmp" }] }, { title: "After progressDeadlineSeconds", items: [{ text: "Deployment reports ProgressDeadlineExceeded", cls: "is-out" }, { text: "nothing rolls back on its own", cls: "is-act" }] }]),
            note: "<b>The failure case.</b> A broken v2 costs you one extra Pod and nothing else: users stay on v1. But Kubernetes does not undo the change for you. You, or your pipeline, must see the stalled rollout and react.",
        });
        f.push({
            stage: pods(["v1", "v2", "v2", "v2"], { 0: "is-active", 1: "is-done", 2: "is-done", 3: "is-out" }) + rs(1, 3, "4 pods"),
            note: "<b>And that is why rollback is fast.</b> <code>kubectl rollout undo</code> scales the old ReplicaSet back up and the new one down &mdash; the same mechanism in reverse, with no rebuild and no registry pull, because the images are already on the nodes.",
        });
        f.push({
            stage: panesHTML([
                { title: "The four fields that control it", items: [{ text: "maxSurge — how far above desired", cls: "is-act" }, { text: "maxUnavailable — how far below", cls: "is-act" }, { text: "minReadySeconds — hold before counting", cls: "is-act" }, { text: "progressDeadlineSeconds — give up after", cls: "is-act" }] },
                { title: "Sensible defaults", items: [{ text: "maxSurge: 1", cls: "is-done" }, { text: "maxUnavailable: 0", cls: "is-done" }, { text: "minReadySeconds: 10", cls: "is-done" }, { text: "never set both surge and unavailable to 0", cls: "is-out" }] },
            ]),
            note: "<b>Conclusion.</b> <code>maxUnavailable: 0</code> buys you full capacity throughout the rollout for the price of one extra Pod &mdash; almost always the right trade. Setting <em>both</em> to zero deadlocks: nothing may be added and nothing removed, so the rollout sits until the progress deadline expires.",
        });
        return f;
    },
};

/* ---- 3. Probes ---- */

VIZ["probes"] = {
    title: "Three probes, three different consequences",
    legend: [["lg-done", "healthy"], ["lg-act", "probing"], ["lg-out", "action taken"], ["lg-idle", "idle"]],
    options: [
        { value: "readiness", label: "Readiness fails" },
        { value: "liveness", label: "Liveness fails" },
        { value: "cascade", label: "Liveness checks the database" },
    ],
    build(option = "readiness") {
        const f = [];
        const fleet = (states, endpoints, note) =>
            cellsHTML(["pod-1", "pod-2", "pod-3"], states) +
            panesHTML([
                { title: "Service endpoints", items: endpoints.length ? endpoints.map((e) => ({ text: e, cls: "is-done" })) : [], empty: "none — every request fails" },
                { title: "Restarts", items: [{ text: note, cls: note === "0" ? "is-done" : "is-out" }] },
            ]);

        if (option === "liveness") {
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-done", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "0"),
                note: "Three healthy Pods. <code>livenessProbe</code> asks one question: <em>is this process irrecoverably broken?</em> The consequence of a No is severe, so the threshold should be generous.",
            });
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-cmp", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "0"),
                note: "Pod 2 deadlocks &mdash; the process is alive, the event loop is stuck, and it will never recover on its own. This is the case liveness exists for, and it is rarer than people assume.",
            });
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-active", 2: "is-done" }, ["pod-1","pod-2","pod-3"], "0"),
                note: "The kubelet probes pod 2 and gets no answer. It counts the failure and keeps trying: nothing happens until <code>failureThreshold</code> failures in a row.",
            });
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-out", 2: "is-done" }, ["pod-1", "pod-3"], "1"),
                note: "The probe fails <code>failureThreshold</code> times in a row and the kubelet <b>kills the container and restarts it in place</b>. The Pod keeps its name and its IP; only the container is replaced.",
            });
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-active", 2: "is-done" }, ["pod-1","pod-3"], "1"),
                note: "The new container is <code>Running</code> but still starting. Pod 2 stays out of the endpoints until it is Ready again, so pod 1 and pod 3 carry the traffic.",
            });
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-done", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "1"),
                note: "It comes back healthy and rejoins. Note the restart counter &mdash; <code>kubectl get pods</code> showing a non-zero <code>RESTARTS</code> column is often the first visible sign that something is wrong.",
            });
            f.push({
                stage: panesHTML([{ title: "Slow boot: app needs 60 s", items: [{ text: "liveness starts at once", cls: "is-out" }, { text: "fails 3 times, container killed", cls: "is-out" }, { text: "boot starts over, forever", cls: "is-out" }] }, { title: "With a startupProbe", items: [{ text: "liveness waits for it", cls: "is-done" }, { text: "budget = periodSeconds × failureThreshold", cls: "is-act" }] }]),
                note: "<b>The failure case.</b> An impatient liveness probe can kill a healthy app that is only slow to start. A <code>startupProbe</code> holds liveness off until the app has booted.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Liveness should be", items: [{ text: "local — no dependencies", cls: "is-done" }, { text: "cheap — no real work", cls: "is-done" }, { text: "tolerant — failureThreshold 6+", cls: "is-done" }, { text: "often just: return 200", cls: "is-done" }] },
                    { title: "Liveness must never", items: [{ text: "query the database", cls: "is-out" }, { text: "call another service", cls: "is-out" }, { text: "fail on high load", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> A restart only helps if the problem is <em>inside this process and permanent</em>. For most services that is almost never, which is why an honest liveness probe is usually a handler that returns 200 unconditionally &mdash; and why a too-aggressive one causes far more outages than it prevents.",
            });
            return f;
        }

        if (option === "cascade") {
            f.push({
                stage: fleet({ 0: "is-done", 1: "is-done", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "0"),
                note: "A well-intentioned configuration: <code>livenessProbe</code> points at <code>/health</code>, and <code>/health</code> runs <code>SELECT 1</code> to prove the service is \"really\" working.",
            });
            f.push({
                stage: panesHTML([{ title: "pod-1 /health", items: [{ text: "SELECT 1", cls: "is-act" }] }, { title: "pod-2 /health", items: [{ text: "SELECT 1", cls: "is-act" }] }, { title: "pod-3 /health", items: [{ text: "SELECT 1", cls: "is-act" }] }, { title: "Database", items: [{ text: "one, shared by all", cls: "is-cmp" }] }]),
                note: "Every few seconds each Pod runs the same query against the same database. While it is healthy this looks fine, but all three probes now share one point of failure.",
            });
            f.push({
                stage: fleet({ 0: "is-cmp", 1: "is-cmp", 2: "is-cmp" }, ["pod-1", "pod-2", "pod-3"], "0"),
                note: "The database has a bad thirty seconds &mdash; a long query, a failover, a network blip. Every Pod's health check starts timing out <b>at the same moment</b>, because they all depend on the same thing.",
            });
            f.push({
                stage: panesHTML([{ title: "pod-1 liveness", items: [{ text: "fail 1", cls: "is-act" }, { text: "fail 2", cls: "is-act" }, { text: "fail 3 = threshold", cls: "is-out" }] }, { title: "pod-2 liveness", items: [{ text: "fail 1", cls: "is-act" }, { text: "fail 2", cls: "is-act" }, { text: "fail 3 = threshold", cls: "is-out" }] }, { title: "pod-3 liveness", items: [{ text: "fail 1", cls: "is-act" }, { text: "fail 2", cls: "is-act" }, { text: "fail 3 = threshold", cls: "is-out" }] }]),
                note: "The probes keep failing. All three Pods count failures in step, and each reaches <code>failureThreshold</code> at about the same time. The processes themselves are healthy.",
            });
            f.push({
                stage: fleet({ 0: "is-out", 1: "is-out", 2: "is-out" }, [], "3"),
                note: "<b>Every replica is killed simultaneously.</b> A degraded dependency has become a total outage, and there is now nothing serving at all &mdash; not even the requests that did not need the database.",
            });
            f.push({
                stage: fleet({ 0: "is-active", 1: "is-active", 2: "is-active" }, [], "3"),
                note: "They all restart at once and all reconnect at once, hitting the recovering database with a <b>thundering herd</b> of new connections. That can push it back over, and the loop repeats.",
            });
            f.push({
                stage: panesHTML([{ title: "Same outage, check moved to readiness", items: [{ text: "3 Pods leave the endpoints", cls: "is-cmp" }, { text: "0 restarts", cls: "is-done" }, { text: "database recovers without a herd", cls: "is-done" }, { text: "Pods rejoin on their own", cls: "is-done" }] }]),
                note: "<b>The contrast.</b> With the query in <code>readinessProbe</code> the requests that need the database still fail, but no container dies and recovery is immediate.",
            });
            f.push({
                stage: panesHTML([
                    { title: "The rule", items: [{ text: "liveness = is THIS process broken?", cls: "is-done" }, { text: "readiness = should I get traffic now?", cls: "is-done" }] },
                    { title: "So a dependency check belongs", items: [{ text: "in readiness, never in liveness", cls: "is-act" }, { text: "and even then, think twice", cls: "is-cmp" }] },
                ]),
                note: "<b>Conclusion.</b> Any check shared by every replica turns a partial failure into a total one. Put dependency checks in <em>readiness</em> if anywhere &mdash; that sheds traffic without killing anything, and it recovers on its own the moment the dependency does.",
            });
            return f;
        }

        f.push({
            stage: fleet({ 0: "is-done", 1: "is-done", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "0"),
            note: "Three Pods, all Ready, all in the Service's endpoint list. <code>readinessProbe</code> asks: <em>should this Pod receive requests right now?</em>",
        });
        f.push({
            stage: fleet({ 0: "is-done", 1: "is-cmp", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "0"),
            note: "Pod 2's connection pool is exhausted. It is alive and it is temporarily unable to serve well &mdash; a distinction that matters, because the right response is to stop sending it work, not to destroy it.",
        });
        f.push({
            stage: panesHTML([{ title: "pod-2 readiness, failureThreshold 3", items: [{ text: "probe 1: fail", cls: "is-act" }, { text: "probe 2: fail", cls: "is-act" }, { text: "probe 3: not yet run", cls: "is-cmp" }] }, { title: "Service endpoints", items: [{ text: "pod-1", cls: "is-done" }, { text: "pod-2 (still listed)", cls: "is-done" }, { text: "pod-3", cls: "is-done" }] }]),
            note: "The probe runs every <code>periodSeconds</code>. One failure changes nothing: the Pod is removed only after <code>failureThreshold</code> failures in a row, so a single slow answer does not move traffic.",
        });
        f.push({
            stage: fleet({ 0: "is-done", 1: "is-out", 2: "is-done" }, ["pod-1", "pod-3"], "0"),
            note: "The readiness probe fails and the endpoints controller <b>removes the Pod from the Service</b>. Traffic goes to the other two. The container is not restarted and the restart counter stays at zero.",
        });
        f.push({
            stage: fleet({ 0: "is-active", 1: "is-out", 2: "is-active" }, ["pod-1","pod-3"], "0"),
            note: "While pod 2 is out, pod 1 and pod 3 take its share: each now serves half of the requests instead of a third. The cluster needs enough spare capacity for this.",
        });
        f.push({
            stage: fleet({ 0: "is-done", 1: "is-done", 2: "is-done" }, ["pod-1", "pod-2", "pod-3"], "0"),
            note: "The pool recovers, the probe passes, the Pod rejoins. <b>Self-healing with no restart, no lost state and no cold start</b> &mdash; which is exactly what you want for a transient condition.",
        });
        f.push({
            stage: fleet({ 0: "is-out", 1: "is-out", 2: "is-out" }, [], "0"),
            note: "<b>The edge case.</b> If all three Pods fail readiness together, the endpoint list is empty and every request fails. Nothing is restarted, and traffic returns as soon as one probe passes again.",
        });
        f.push({
            stage: panesHTML([
                { title: "readinessProbe", items: [{ text: "removed from endpoints", cls: "is-act" }, { text: "container keeps running", cls: "is-done" }, { text: "gates rollouts too", cls: "is-done" }] },
                { title: "livenessProbe", items: [{ text: "container is killed", cls: "is-out" }, { text: "restarted in place", cls: "is-act" }, { text: "use sparingly", cls: "is-cmp" }] },
                { title: "startupProbe", items: [{ text: "holds the other two off", cls: "is-act" }, { text: "for slow boots", cls: "is-cmp" }] },
            ]),
            note: "<b>Conclusion.</b> Readiness controls <em>traffic</em>; liveness controls <em>life</em>; startup buys <em>time</em>. Almost every service should have a readiness probe, most should have a trivial liveness probe, and anything that takes more than a few seconds to boot should have a startup probe instead of a long initial delay.",
        });
        return f;
    },
};

/* ---- 4. Requests, limits and QoS ---- */

VIZ["resources-qos"] = {
    title: "requests schedule you; limits kill you",
    legend: [["lg-act", "being placed"], ["lg-done", "running"], ["lg-out", "killed or rejected"], ["lg-idle", "free"]],
    build() {
        const W = 700;
        const H = 220;
        const nodeView = (used, req, label, state) => {
            let s = bandHTML(20, 20, 660, 160, `node-3 — 4000m CPU, 8 Gi memory`);
            const barW = 600;
            s += `<rect x="50" y="60" width="${barW}" height="34" rx="6" class="n-idle" stroke-width="2"/>`;
            s += `<rect x="50" y="60" width="${Math.round(barW * used)}" height="34" rx="6" class="n-done" stroke-width="2"/>`;
            if (req) s += `<rect x="${50 + Math.round(barW * used)}" y="60" width="${Math.round(barW * req)}" height="34" rx="6" class="${state}" stroke-width="2"/>`;
            s += capHTML(50, 118, label, "start");
            s += capHTML(50, 52, "requests already reserved on this node", "start");
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: nodeView(0.7, 0, "70% of the node's CPU is reserved by other Pods", ""),
            note: "The scheduler does arithmetic on <b>requests</b>, not on actual usage. It sums the requests of everything already on the node and compares the remainder with what your Pod asks for.",
        });
        f.push({
            stage: nodeView(0.7, 0.2, "your pod requests 800m — it fits", "n-act"),
            note: "Your Pod requests 800m of CPU and there is 1200m unreserved, so it fits and is scheduled. Note that this is true <em>even if the node is at 5% real utilisation</em> &mdash; reservations are a bookkeeping exercise.",
        });
        f.push({
            stage: nodeView(0.9, 0.25, "requests 1000m, only 400m unreserved — Pending", "n-out"),
            note: "<b>And the mirror image.</b> A Pod requesting more than the unreserved remainder cannot be placed, and stays <code>Pending</code> with <code>Insufficient cpu</code> in its events &mdash; even on a node that is almost idle. Over-large requests waste more cluster than any other single mistake.",
        });
        f.push({
            stage: panesHTML([
                { title: "CPU over the limit", items: [{ text: "throttled by the kernel", cls: "is-cmp" }, { text: "slow, survivable", cls: "is-cmp" }, { text: "shows up as p99 latency", cls: "is-act" }] },
                { title: "Memory over the limit", items: [{ text: "OOM-killed instantly", cls: "is-out" }, { text: "exit code 137", cls: "is-out" }, { text: "no stack trace, ever", cls: "is-out" }] },
            ]),
            note: "<b>The asymmetry that explains most mysterious failures.</b> CPU is compressible so you are merely slowed; memory is not, so the kernel terminates you with <code>SIGKILL</code>, which cannot be caught. \"It vanished and logged nothing\" is memory, essentially always.",
        });
        f.push({
            stage: codeHTML([
                "$ kubectl get pod api-7d4-x9k -o jsonpath='{.status.containerStatuses[0].lastState.terminated}'",
                "",
                "{\"exitCode\":137,\"reason\":\"OOMKilled\",",
                " \"startedAt\":\"2026-09-10T08:14:02Z\",",
                " \"finishedAt\":\"2026-09-10T08:41:37Z\"}",
            ], { 0: "is-act", 2: "is-out" }),
            note: "Confirm rather than guess. <code>lastState.terminated</code> names the reason for the container that died. Twenty-seven minutes between start and finish points at a slow leak; twenty-seven seconds points at a limit set below the steady-state requirement.",
        });
        f.push({
            stage: panesHTML([
                { title: "Guaranteed — evicted last", items: [{ text: "requests == limits", cls: "is-done" }, { text: "for every resource", cls: "is-done" }] },
                { title: "Burstable — evicted next", items: [{ text: "requests < limits", cls: "is-act" }, { text: "the common case", cls: "is-act" }] },
                { title: "BestEffort — evicted first", items: [{ text: "nothing set at all", cls: "is-out" }, { text: "thrown overboard first", cls: "is-out" }] },
            ]),
            note: "<b>QoS class is derived, not declared.</b> When a node runs short of memory the kubelet evicts <code>BestEffort</code> Pods first &mdash; which means the Pod whose author thought \"no limits\" meant \"unlimited\" is the first one deleted. Setting requests is not bureaucracy; it is how you avoid being at the front of that queue.",
        });
        f.push({
            stage: panesHTML([
                { title: "Set requests from data", items: [{ text: "memory: observed p95 + headroom", cls: "is-done" }, { text: "cpu: observed p50", cls: "is-done" }] },
                { title: "Set limits deliberately", items: [{ text: "memory limit == request", cls: "is-done" }, { text: "CPU limit: often none", cls: "is-cmp" }, { text: "a CPU limit throttles even when the node is idle", cls: "is-out" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> Requests are a promise the scheduler keeps; limits are a ceiling the kernel enforces. Set memory request and limit equal for predictability, base both on measured usage rather than on a number copied from another service, and think hard before adding a CPU limit to anything latency-sensitive.",
        });
        return f;
    },
};

/* ---- 5. Config and secret updates ---- */

VIZ["config-update"] = {
    title: "\"I changed the ConfigMap and nothing happened\"",
    legend: [["lg-act", "changed"], ["lg-done", "picked up"], ["lg-out", "stale"], ["lg-idle", "unchanged"]],
    options: [
        { value: "env", label: "Injected as env vars" },
        { value: "volume", label: "Mounted as a volume" },
    ],
    build(option = "env") {
        const f = [];
        if (option === "volume") {
            f.push({
                stage: panesHTML([
                    { title: "ConfigMap  app-config", items: [{ text: "log_level: info", cls: "is-done" }] },
                    { title: "Pod  /etc/config/log_level", items: [{ text: "info", cls: "is-done" }] },
                    { title: "Process", items: [{ text: "reads the file on each request", cls: "is-done" }] },
                ]),
                note: "Mounted as a <b>volume</b>, each key becomes a file. The kubelet keeps the mounted files in sync with the object.",
            });
            f.push({
                stage: panesHTML([
                    { title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-act" }] },
                    { title: "Pod  /etc/config/log_level", items: [{ text: "info", cls: "is-out" }] },
                    { title: "Process", items: [{ text: "still info", cls: "is-out" }] },
                ]),
                note: "You edit the ConfigMap. The mounted file is not updated instantly &mdash; the kubelet refreshes it on its sync period, so expect up to about a minute (longer if the kubelet's cache TTL is high).",
            });
            f.push({
                stage: panesHTML([{ title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-act" }] }, { title: "kubelet", items: [{ text: "periodic sync", cls: "is-act" }, { text: "writes new files, swaps a symlink", cls: "is-act" }] }, { title: "Pod  /etc/config/log_level", items: [{ text: "info", cls: "is-cmp" }] }]),
                note: "On its next sync the kubelet writes the new files to a fresh directory and switches a symlink. The update is atomic: a reader sees the old file or the new one, never half of each.",
            });
            f.push({
                stage: panesHTML([
                    { title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-done" }] },
                    { title: "Pod  /etc/config/log_level", items: [{ text: "debug", cls: "is-done" }] },
                    { title: "Process", items: [{ text: "still info — read once at boot", cls: "is-out" }] },
                ]),
                note: "<b>The file updates and your application still does not care.</b> Almost every program reads its configuration once at start-up. The platform did its half; the missing half is code that re-reads the file, or watches it.",
            });
            f.push({
                stage: panesHTML([{ title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-done" }] }, { title: "Pod  /etc/config/log_level", items: [{ text: "debug", cls: "is-done" }] }, { title: "Process watches the file", items: [{ text: "reloads: debug", cls: "is-done" }] }]),
                note: "An app that watches the file or reads it again now switches to <code>debug</code> with no restart. Watch the <em>directory</em>: the symlink swap can leave a watch on the old file silent.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Works without a restart", items: [{ text: "TLS certificates", cls: "is-done" }, { text: "anything re-read per request", cls: "is-done" }, { text: "log level, if you watch the file", cls: "is-done" }] },
                    { title: "Needs a restart anyway", items: [{ text: "values read once at boot", cls: "is-out" }, { text: "subPath mounts — never update", cls: "is-out" }] },
                ]),
                note: "<b>The exception worth knowing:</b> a <code>subPath</code> mount is resolved once and never refreshed, which is why a single file mounted that way silently stops tracking the ConfigMap. If you need live updates, mount the whole directory.",
            });
            f.push({
                stage: panesHTML([{ title: "3 replicas", items: [{ text: "pod-1 synced: debug", cls: "is-act" }, { text: "pod-2 not yet: info", cls: "is-out" }, { text: "pod-3 synced: debug", cls: "is-act" }] }]),
                note: "<b>The edge case.</b> Each kubelet syncs on its own schedule, so for up to a minute or so replicas can disagree. A live reload has no order, no health gate and no rollback.",
            });
            f.push({
                stage: panesHTML([
                    { title: "The robust pattern", items: [{ text: "hash the config into the pod template", cls: "is-done" }, { text: "changing config changes the template", cls: "is-done" }, { text: "which triggers a normal rollout", cls: "is-done" }, { text: "and is therefore rollback-able", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> Rather than relying on live reload, make configuration part of the Pod template's identity &mdash; Kustomize appends a content hash to the generated name, Helm adds a checksum annotation. A config change then becomes an ordinary, observable, revertible deploy instead of an invisible mutation.",
            });
            return f;
        }
        f.push({
            stage: panesHTML([
                { title: "ConfigMap  app-config", items: [{ text: "log_level: info", cls: "is-done" }] },
                { title: "Pod env", items: [{ text: "LOG_LEVEL=info", cls: "is-done" }] },
                { title: "Process", items: [{ text: "log level: info", cls: "is-done" }] },
            ]),
            note: "The common setup: the ConfigMap is injected as environment variables with <code>envFrom</code> or <code>valueFrom</code>. Convenient, and it has one property people do not expect.",
        });
        f.push({
            stage: panesHTML([
                { title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-act" }] },
                { title: "Pod env", items: [{ text: "LOG_LEVEL=info", cls: "is-out" }] },
                { title: "Process", items: [{ text: "log level: info", cls: "is-out" }] },
            ]),
            note: "<b>You edit the ConfigMap and nothing changes &mdash; ever.</b> Environment is fixed when a process starts; there is no mechanism by which a running process's environment could be rewritten. The Pod will keep the old value for its entire life.",
        });
        f.push({
            stage: panesHTML([{ title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-done" }] }, { title: "Container restarts", items: [{ text: "same Pod, crash or OOM kill", cls: "is-cmp" }] }, { title: "Process", items: [{ text: "reads env again at start", cls: "is-act" }] }]),
            note: "A container restart also picks up the new value, because <code>env</code> from a ConfigMap is resolved each time a container starts. So a single crash can leave one replica on <code>debug</code> and the others on <code>info</code>.",
        });
        f.push({
            stage: panesHTML([{ title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-done" }] }, { title: "Old Pods", items: [{ text: "LOG_LEVEL=info", cls: "is-out" }] }, { title: "New Pods (starting)", items: [{ text: "LOG_LEVEL=debug", cls: "is-act" }] }]),
            note: "So you replace the Pods on purpose with <code>kubectl rollout restart</code>. During the rollout both values are live for a short time.",
        });
        f.push({
            stage: panesHTML([
                { title: "kubectl rollout restart", items: [{ text: "new pods created", cls: "is-act" }] },
                { title: "Pod env", items: [{ text: "LOG_LEVEL=debug", cls: "is-done" }] },
                { title: "Process", items: [{ text: "log level: debug", cls: "is-done" }] },
            ]),
            note: "Only new Pods pick it up. <code>kubectl rollout restart</code> patches an annotation on the template, which creates a new ReplicaSet and rolls the Pods &mdash; the same mechanism as any deploy.",
        });
        f.push({
            stage: panesHTML([{ title: "ConfigMap  app-config", items: [{ text: "log_level: debug", cls: "is-done" }] }, { title: "Pods after the rollout", items: [{ text: "3 × LOG_LEVEL=debug", cls: "is-done" }] }, { title: "Check", items: [{ text: "kubectl exec <pod> -- env", cls: "is-act" }] }]),
            note: "Verify inside a Pod, not only in the ConfigMap. The object shows what a <b>new</b> container would get. <code>env</code> shows what this container really has.",
        });
        f.push({
            stage: panesHTML([
                { title: "The trap", items: [{ text: "config edited, pods not restarted", cls: "is-out" }, { text: "someone scales up next week", cls: "is-out" }, { text: "new pods get the NEW config", cls: "is-out" }, { text: "old pods keep the OLD config", cls: "is-out" }] },
            ]),
            note: "<b>And here is the failure that is genuinely hard to debug.</b> An edited-but-not-rolled ConfigMap leaves a time bomb: the next scale-up or node replacement produces Pods with different configuration from their siblings, and the resulting behaviour depends on which replica served the request.",
        });
        f.push({
            stage: panesHTML([{ title: "Hash in the name", items: [{ text: "app-config-7f2b → info", cls: "is-cmp" }, { text: "app-config-9d4c → debug", cls: "is-act" }] }, { title: "Pod template", items: [{ text: "now points to app-config-9d4c", cls: "is-act" }, { text: "template changed → rollout", cls: "is-done" }] }]),
            note: "<b>The fix.</b> Kustomize puts a hash of the content in the ConfigMap name. New content means a new name, the template changes, and the rollout starts by itself.",
        });
        f.push({
            stage: panesHTML([
                { title: "Env vars", items: [{ text: "fixed at start", cls: "is-cmp" }, { text: "needs a rollout", cls: "is-act" }, { text: "simple, explicit", cls: "is-done" }] },
                { title: "Volume", items: [{ text: "refreshed by the kubelet", cls: "is-cmp" }, { text: "app must re-read", cls: "is-act" }, { text: "good for certificates", cls: "is-done" }] },
            ]),
            note: "<b>Conclusion.</b> Neither option gives you live reload on its own. Choose env vars for simplicity and accept that a config change is a deploy &mdash; then make it one deliberately by hashing the config into the Pod template, so the rollout happens automatically and can be rolled back.",
        });
        return f;
    },
};

/* ---- 6. Debugging decision tree ---- */

VIZ["kubectl-debug"] = {
    title: "A Pod is not working — the order to check",
    legend: [["lg-act", "checking"], ["lg-done", "ruled out"], ["lg-out", "the cause"], ["lg-idle", "not reached"]],
    build() {
        const W = 760;
        const H = 320;
        const STEPS = [
            ["Pending", "no node fits — resources, taints, volumes"],
            ["ImagePullBackOff", "wrong tag, private registry, no pull secret"],
            ["CrashLoopBackOff", "your process exits — logs --previous"],
            ["Running, not Ready", "readiness failing — describe shows why"],
            ["Ready but 502s", "endpoints empty, or wrong port"],
            ["Ready and slow", "throttling, dependencies — go to traces"],
        ];
        const draw = (states) => {
            let s = capHTML(30, 20, "kubectl get pods  →  the STATUS column tells you which branch", "start");
            STEPS.forEach((st, i) => {
                s += boxHTML(30, 38 + i * 46, 240, 36, st[0], states[i] || "n-idle");
                s += capHTML(288, 60 + i * 46, st[1], "start");
            });
            return svgHTML(W, H, s);
        };
        const f = [];
        f.push({
            stage: draw([]),
            note: "Six states cover almost everything you will meet. The <code>STATUS</code> column picks the branch, and each branch has one command that resolves it.",
        });
        f.push({
            stage: draw(["n-out"]),
            note: "<b><code>Pending</code></b> means no node was chosen. <code>kubectl describe pod</code> spells it out in the events: <code>Insufficient cpu</code>, <code>untolerated taint</code>, <code>didn't match node selector</code>, or a volume in the wrong zone. Nothing about your image or your code is involved yet.",
        });
        f.push({
            stage: draw(["n-done", "n-out"]),
            note: "<b><code>ImagePullBackOff</code></b> is the node failing to fetch the image: a tag that does not exist, a private registry with no <code>imagePullSecret</code>, or a typo in the repository. The events contain the registry's own error message, which is usually explicit.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-out"]),
            note: "<b><code>CrashLoopBackOff</code></b> means your process starts and exits. Go straight to <code>kubectl logs &lt;pod&gt; --previous</code> &mdash; without <code>--previous</code> you are reading the container that is currently starting, which has printed nothing yet.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-out"]),
            note: "<b><code>Running</code> but <code>0/1 READY</code></b> is a failing readiness probe. <code>describe</code> shows the probe's own error &mdash; connection refused (wrong port), 404 (wrong path), or a timeout (too slow, or the probe is doing real work).",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-done", "n-out"]),
            note: "<b>Ready but users get 502s</b> is nearly always the Service. <code>kubectl get endpointslice</code> shows whether any Pod is actually behind it: an empty list means the label selector does not match, and a populated list means the port or the path is wrong.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-done", "n-done", "n-done", "n-out"]),
            note: "<b>Ready, serving, and slow</b> is the only case where Kubernetes is probably not the problem. Check CPU throttling first because it is cheap to rule out, then stop looking at the platform and look at a trace.",
        });
        f.push({
            stage: panesHTML([
                { title: "Always start here", items: [{ text: "kubectl describe pod <p>", cls: "is-act" }, { text: "kubectl get events --sort-by=.lastTimestamp", cls: "is-act" }, { text: "kubectl logs <p> --previous", cls: "is-act" }] },
                { title: "When you need a shell", items: [{ text: "kubectl exec -it <p> -- sh", cls: "is-done" }, { text: "kubectl debug -it <p> --image=busybox:1.37", cls: "is-done" }, { text: "kubectl port-forward <p> 8080:8080", cls: "is-done" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> <code>describe</code> and <code>events</code> answer most questions before you reach for anything cleverer, because every controller that touched the Pod left a note there. And <code>kubectl debug</code> attaches a toolbox container to a running Pod &mdash; which is how you keep a distroless image in production and still get a shell when you need one.",
        });
        return f;
    },
};

/* ---- 7. Storage ---- */

VIZ["pvc-pending"] = {
    title: "Why your second replica never starts",
    legend: [["lg-done", "bound and running"], ["lg-act", "requesting"], ["lg-out", "cannot schedule"], ["lg-idle", "idle"]],
    build() {
        const f = [];
        f.push({
            stage: panesHTML([
                { title: "PersistentVolumeClaim", items: [{ text: "storage: 20Gi", cls: "is-act" }, { text: "accessModes: ReadWriteOnce", cls: "is-act" }, { text: "storageClassName: gp3", cls: "is-act" }] },
                { title: "StorageClass gp3", items: [{ text: "provisioner: ebs.csi.aws.com", cls: "is-cmp" }, { text: "volumeBindingMode: WaitForFirstConsumer", cls: "is-cmp" }] },
            ]),
            note: "A <b>PVC</b> is a request for storage; a <b>StorageClass</b> says how to satisfy it. Nothing is created until a Pod actually needs it &mdash; that is what <code>WaitForFirstConsumer</code> means, and it exists so the disk is created in the same zone as the Pod.",
        });
        f.push({
            stage: panesHTML([
                { title: "pod-1  on node-a (zone 1a)", items: [{ text: "mounted /data", cls: "is-done" }] },
                { title: "PersistentVolume", items: [{ text: "vol-0abc — 20Gi, zone 1a", cls: "is-done" }] },
            ]),
            note: "The first Pod is scheduled, the volume is provisioned in that Pod's zone and bound. Everything works, and it will keep working as long as there is exactly one replica.",
        });
        f.push({
            stage: panesHTML([
                { title: "pod-1  on node-a", items: [{ text: "mounted /data", cls: "is-done" }] },
                { title: "pod-2  on node-b, ContainerCreating", items: [{ text: "Multi-Attach error", cls: "is-out" }, { text: "volume already used by pod-1", cls: "is-out" }] },
            ]),
            note: "<b>You scale to two and the second Pod never starts.</b> <code>ReadWriteOnce</code> means the volume can be mounted by one <em>node</em> at a time, so a Deployment with several replicas sharing one PVC is a contradiction. The Pod gets a node and then hangs in <code>ContainerCreating</code>: the disk cannot be attached to a second machine.",
        });
        f.push({
            stage: panesHTML([
                { title: "ReadWriteOnce", items: [{ text: "one node at a time", cls: "is-act" }, { text: "EBS, GCE PD, Azure Disk", cls: "is-cmp" }, { text: "the default, and the trap", cls: "is-out" }] },
                { title: "ReadWriteMany", items: [{ text: "many nodes at once", cls: "is-done" }, { text: "NFS, EFS, Azure Files", cls: "is-cmp" }, { text: "slower, and often not offered", cls: "is-out" }] },
            ]),
            note: "There is a second consequence people meet later: a Pod using an RWO volume can only be scheduled in the volume's <b>zone</b>. If that zone is short of capacity, the Pod stays <code>Pending</code> while the rest of the cluster sits idle.",
        });
        f.push({
            stage: panesHTML([
                { title: "Deployment + PVC", items: [{ text: "all replicas share ONE claim", cls: "is-out" }, { text: "works only with 1 replica", cls: "is-out" }] },
                { title: "StatefulSet", items: [{ text: "volumeClaimTemplates", cls: "is-done" }, { text: "pod-0 → data-pod-0", cls: "is-done" }, { text: "pod-1 → data-pod-1", cls: "is-done" }, { text: "stable names and identity", cls: "is-done" }] },
            ]),
            note: "<b>If each replica needs its own disk, that is a StatefulSet.</b> Its <code>volumeClaimTemplates</code> create one PVC per Pod, with stable names that survive rescheduling &mdash; which is the whole reason databases are deployed that way.",
        });
        f.push({
            stage: panesHTML([
                { title: "Prefer, in this order", items: [{ text: "1. no state in the pod at all", cls: "is-done" }, { text: "2. a managed database / object store", cls: "is-done" }, { text: "3. StatefulSet + PVC per pod", cls: "is-cmp" }, { text: "4. Deployment sharing one PVC", cls: "is-out" }] },
                { title: "And check", items: [{ text: "reclaimPolicy: Retain for real data", cls: "is-act" }, { text: "or deleting the namespace deletes the disk", cls: "is-out" }] },
            ]),
            note: "<b>The conclusion worth memorising.</b> As an application developer, the best storage decision is usually to have none: put durable data in a managed database or object storage and keep your Pods disposable. When you genuinely need a disk per replica, use a StatefulSet &mdash; and set the reclaim policy to <code>Retain</code>, because the default deletes the underlying disk with the claim.",
        });
        return f;
    },
};

/* ---- 8. Cascading failure across services ---- */

VIZ["cascading-failure"] = {
    title: "How one slow service takes down all of them",
    legend: [["lg-done", "healthy"], ["lg-act", "degraded"], ["lg-out", "saturated"], ["lg-idle", "idle"]],
    options: [
        { value: "naive", label: "No timeouts" },
        { value: "timeout", label: "Timeouts and retries" },
        { value: "breaker", label: "Circuit breaker" },
    ],
    build(option = "naive") {
        const W = 720;
        const H = 240;
        const CHAIN = [
            { x: 40, label: "web", sub: "200 workers" },
            { x: 280, label: "orders", sub: "100 workers" },
            { x: 520, label: "payments", sub: "50 workers" },
        ];
        const draw = (states, edges, caption) => {
            let s = "";
            CHAIN.forEach((c, i) => {
                s += boxHTML(c.x, 80, 160, 46, c.label, states[i] || "n-idle", c.sub);
                if (i < CHAIN.length - 1) {
                    s += arrowHTML(c.x + 164, 103, CHAIN[i + 1].x - 6, 103, (edges && edges[i]) || "e-idle");
                }
            });
            if (caption) s += capHTML(W / 2, 216, caption);
            return svgHTML(W, H, s);
        };
        const f = [];

        if (option === "timeout") {
            f.push({
                stage: draw(["n-done", "n-done", "n-act"], ["e-done", "e-act"], "payments p99 = 8 s; orders has a 1 s timeout"),
                note: "Same failure, one change: <code>orders</code> gives up on <code>payments</code> after one second. A worker is now occupied for a second rather than for eight, which is an eight-fold increase in how much slowness the pool can absorb.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-act"], ["e-done", "e-act"], "call 1: waiting on payments (0.0 s)"),
                note: "A checkout request arrives. <code>orders</code> calls <code>payments</code> and starts a 1 s clock.",
            });
            f.push({
                stage: draw(["n-done", "n-act", "n-act"], ["e-done", "e-idle"], "1.0 s: timeout — worker released, error returned"),
                note: "At 1 s the call is cancelled. The worker returns an error for this checkout and is free for the next request.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-act"], ["e-done", "e-act"], "20 req/s × 1 s ≈ 20 busy workers of 100"),
                note: "The same 20 requests per second now hold each worker for 1 s, so only about 20 of 100 are busy. The pool levels off instead of filling.",
            });
            f.push({
                stage: panesHTML([
                    { title: "orders", items: [{ text: "22 / 100 workers busy", cls: "is-done" }, { text: "checkout: degraded, not dead", cls: "is-act" }, { text: "browsing: unaffected", cls: "is-done" }] },
                    { title: "web", items: [{ text: "responding in 1.1 s", cls: "is-act" }, { text: "still accepting requests", cls: "is-done" }] },
                ]),
                note: "<b>The failure is now contained.</b> Checkout is broken, and everything that does not touch payments still works. That distinction &mdash; a degraded feature rather than a dead site &mdash; is worth more than almost any other reliability investment.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Retry naively", items: [{ text: "3 attempts, no delay", cls: "is-out" }, { text: "3× load on a struggling service", cls: "is-out" }, { text: "every caller does it at once", cls: "is-out" }, { text: "recovery becomes impossible", cls: "is-out" }] },
                    { title: "Retry properly", items: [{ text: "only idempotent operations", cls: "is-done" }, { text: "exponential backoff", cls: "is-done" }, { text: "plus jitter, to break the sync", cls: "is-done" }, { text: "a budget: cap total retries", cls: "is-done" }] },
                ]),
                note: "<b>Retries are the most dangerous fix in this list.</b> A service that is slow because it is overloaded gets three times the traffic the moment its callers start retrying &mdash; and because every caller retries on the same schedule, they arrive together. Backoff spreads them out; jitter stops them re-synchronising; a retry budget stops the whole thing amplifying.",
            });
            f.push({
                stage: panesHTML([{ title: "Retry of POST /pay after a timeout", items: [{ text: "did the first one succeed? unknown", cls: "is-out" }, { text: "send again → may charge twice", cls: "is-out" }] }, { title: "With an Idempotency-Key", items: [{ text: "same key on every attempt", cls: "is-act" }, { text: "payments runs it once", cls: "is-done" }] }]),
                note: "<b>The edge case.</b> A timeout does not say whether the work was done. Retry a write only if the server can recognise the repeat.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Set a timeout for every call", items: [{ text: "HTTP client default = none", cls: "is-out" }, { text: "database client default = none", cls: "is-out" }, { text: "DNS, TLS, connect, read", cls: "is-act" }] },
                    { title: "And make it shorter inward", items: [{ text: "web → orders: 2 s", cls: "is-done" }, { text: "orders → payments: 1 s", cls: "is-done" }, { text: "caller outlives the callee", cls: "is-done" }] },
                ]),
                note: "<b>Conclusion.</b> The single most common cause of a cascading outage is a client with no timeout, because most libraries default to waiting forever. Set one on every network call, make the inner timeout shorter than the outer one, and remember that a retry without backoff is not a mitigation &mdash; it is an amplifier. Switch the picker for the pattern that stops calling altogether.",
            });
            return f;
        }

        if (option === "breaker") {
            f.push({
                stage: draw(["n-done", "n-done", "n-out"], ["e-done", "e-act"], "circuit CLOSED — calls flow, failures counted"),
                note: "A <b>circuit breaker</b> wraps the client. In the <b>closed</b> state everything is normal and it simply counts outcomes over a rolling window.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-out"], ["e-done", "e-act"], "each failure still costs a 1 s wait"),
                note: "<code>payments</code> starts timing out. Timeouts protect the pool, but every call still waits 1 s and still adds load to a service that cannot keep up.",
            });
            f.push({
                stage: panesHTML([
                    { title: "Rolling window", items: [{ text: "62 of 100 calls failed", cls: "is-out" }, { text: "threshold: 50%", cls: "is-act" }, { text: "→ trip", cls: "is-out" }] },
                ]),
                note: "The failure rate crosses the threshold and the breaker <b>trips</b>. Note that this is a decision made from evidence over a window rather than from a single failure &mdash; one timeout is noise, sixty in a hundred is a broken dependency.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-out"], ["e-done", "e-idle"], "circuit OPEN — calls fail instantly, nothing is sent"),
                note: "<b>Open.</b> Calls to <code>payments</code> now fail <em>immediately</em> without a network request. Two things happen at once: <code>orders</code> stops occupying workers on a call that was going to fail anyway, and <code>payments</code> stops receiving traffic it cannot serve, which is what gives it room to recover.",
            });
            f.push({
                stage: panesHTML([
                    { title: "While open", items: [{ text: "return a cached price", cls: "is-done" }, { text: "queue the payment for later", cls: "is-done" }, { text: "show \"try again shortly\"", cls: "is-done" }, { text: "never: hang, or crash", cls: "is-out" }] },
                ]),
                note: "The breaker only buys you the <em>opportunity</em> to degrade well &mdash; you still have to decide what to do instead. A cached value, a queued action or an honest error are all fine; what is not fine is having no answer, because then the breaker just moves the failure one layer up.",
            });
            f.push({
                stage: panesHTML([{ title: "After 30 s", items: [{ text: "cool-down over", cls: "is-act" }, { text: "has payments recovered? unknown", cls: "is-cmp" }] }, { title: "Bulkhead meanwhile", items: [{ text: "payments pool: its own limit", cls: "is-done" }, { text: "browse pool: untouched", cls: "is-done" }] }]),
                note: "While the circuit is open, a separate pool for <code>payments</code> calls (a bulkhead) makes sure other features never wait behind them.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-act"], ["e-done", "e-act"], "HALF-OPEN — one trial call after 30 s"),
                note: "<b>Half-open.</b> After a cool-down the breaker lets a single request through. If it succeeds the circuit closes and normal traffic resumes; if it fails the circuit opens again and the timer restarts. One probe, not a flood &mdash; which is the difference between recovering and re-breaking.",
            });
            f.push({
                stage: draw(["n-done", "n-done", "n-done"], ["e-done", "e-done"], "trial call succeeded → CLOSED again"),
                note: "The trial call succeeds, so the circuit <b>closes</b> and the failure count starts fresh. Traffic returns without any restart or manual step.",
            });
            f.push({
                stage: panesHTML([
                    { title: "In the application", items: [{ text: "timeouts", cls: "is-done" }, { text: "retries with backoff + jitter", cls: "is-done" }, { text: "circuit breaker", cls: "is-done" }, { text: "bulkheads: separate pools", cls: "is-done" }] },
                    { title: "In a service mesh", items: [{ text: "the same four, as config", cls: "is-act" }, { text: "plus mTLS and traces for free", cls: "is-act" }, { text: "cost: a sidecar per pod", cls: "is-out" }, { text: "and a large thing to operate", cls: "is-out" }] },
                ]),
                note: "<b>Conclusion.</b> These four patterns are what turns a set of services into a system that degrades instead of collapsing, and you can implement all of them in a library. A service mesh gives you the same behaviour as configuration plus mutual TLS and traces &mdash; genuinely useful at a few dozen services, and a large operational commitment before that.",
            });
            return f;
        }

        f.push({
            stage: draw(["n-done", "n-done", "n-done"], ["e-done", "e-done"], "checkout p99 = 40 ms"),
            note: "Three services. <code>web</code> calls <code>orders</code>, which calls <code>payments</code>. Everything is fast, every pool is nearly empty, and the system looks robust.",
        });
        f.push({
            stage: draw(["n-done", "n-done", "n-act"], ["e-done", "e-act"], "payments p99 → 8 s (a slow query, not a crash)"),
            note: "<code>payments</code> degrades &mdash; a missing index, a locked table, a slow dependency of its own. Crucially it does <b>not</b> crash: it still answers, just eight seconds later. Every health check it has is passing.",
        });
        f.push({
            stage: draw(["n-done", "n-act", "n-act"], ["e-done", "e-act"], "20 req/s × 8 s: orders workers fill up"),
            note: "Each call now holds an <code>orders</code> worker for 8 s. At 20 requests per second, 20 more workers are stuck every second: after 2 s, 40 of 100 are waiting.",
        });
        f.push({
            stage: draw(["n-done", "n-out", "n-act"], ["e-done", "e-act"], "orders: all 100 workers blocked waiting"),
            note: "<b>And here is the mechanism.</b> <code>orders</code> has no timeout, so each worker waits the full eight seconds. At 20 requests per second, all 100 workers are occupied within five seconds &mdash; and now <code>orders</code> cannot serve <em>any</em> request, including the ones that never touch payments.",
        });
        f.push({
            stage: draw(["n-act", "n-out", "n-act"], ["e-act", "e-act"], "browse requests queue behind stuck checkouts"),
            note: "A request that only reads an order, and never calls <code>payments</code>, finds no free worker. It waits in a queue, so <code>web</code> workers start to pile up too.",
        });
        f.push({
            stage: draw(["n-out", "n-out", "n-act"], ["e-act", "e-act"], "web saturated too — the site is down"),
            note: "The same thing happens one layer up. <code>web</code>'s workers block waiting on <code>orders</code>, and the entire site stops responding. <b>One slow service, no crashes anywhere, and total unavailability</b> &mdash; and the graph that shows it is a rising queue depth, not an error rate.",
        });
        f.push({
            stage: panesHTML([{ title: "web", items: [{ text: "200 / 200 workers waiting", cls: "is-out" }] }, { title: "orders", items: [{ text: "100 / 100 workers waiting", cls: "is-out" }] }, { title: "payments", items: [{ text: "slow, but answering", cls: "is-act" }] }]),
            note: "Both pools are full and the queues keep growing. The service that started it shows the fewest symptoms, so people often look in the wrong place first.",
        });
        f.push({
            stage: panesHTML([{ title: "The clients retry", items: [{ text: "user presses Pay again", cls: "is-out" }, { text: "3 attempts, no delay", cls: "is-out" }, { text: "more load on payments", cls: "is-out" }] }]),
            note: "Retries make it worse. Each timed-out user or caller sends the work again, so <code>payments</code> gets more traffic exactly when it can handle less.",
        });
        f.push({
            stage: panesHTML([
                { title: "What Kubernetes does now", items: [{ text: "liveness probes time out", cls: "is-out" }, { text: "it restarts every pod", cls: "is-out" }, { text: "reconnect storm on recovery", cls: "is-out" }, { text: "and it happens again", cls: "is-out" }] },
                { title: "Why the platform cannot help", items: [{ text: "no pod is unhealthy", cls: "is-act" }, { text: "no container crashed", cls: "is-act" }, { text: "the bug is in the CALLERS", cls: "is-act" }] },
            ]),
            note: "<b>Conclusion.</b> <b>This is the failure mode Kubernetes makes worse rather than better.</b> Restarting Pods does not fix a saturated call chain, and doing it to every replica at once adds a thundering herd on top. Resilience between services is an <em>application</em> concern &mdash; switch the picker to see the three patterns that fix it.",
        });
        return f;
    },
};

/* ---- Linux: a file descriptor leak ---- */

VIZ["fd-leak"] = {
    title: "A socket leak: CPU and RAM are fine, yet every new request fails",
    legend: [["lg-done", "healthy"], ["lg-act", "changing"], ["lg-out", "failing"], ["lg-idle", "idle"]],
    build() {
        const draw = (table, app) => panesHTML([
            { title: "FD table of the app (ulimit -n = 1024)", items: table },
            { title: "What the app does", items: app },
        ]);
        const std = { text: "0, 1, 2: stdin, stdout, stderr", cls: "is-done" };
        const files = { text: "39 more: log files, listen socket, pool", cls: "is-done" };
        const f = [];
        f.push({
            stage: draw([std, files, { text: "42 used, 982 free", cls: "is-done" }], [{ text: "serving requests", cls: "is-done" }]),
            note: "A healthy service holds <code>42</code> file descriptors. Every file, pipe and socket takes one, and the soft limit here is <code>1024</code>.",
        });
        f.push({
            stage: draw([std, files, { text: "42: socket to the payment API", cls: "is-act" }, { text: "43 used", cls: "is-done" }], [{ text: "request 1: open a new HTTP client", cls: "is-act" }, { text: "call the payment API", cls: "is-act" }]),
            note: "Request 1 creates a new HTTP client and calls another service. The kernel gives the new socket the next free number, <code>42</code>.",
        });
        f.push({
            stage: draw([std, files, { text: "42: socket, still open", cls: "is-out" }, { text: "43 used", cls: "is-act" }], [{ text: "request 1: answered", cls: "is-done" }, { text: "client.close() is never called", cls: "is-out" }]),
            note: "The request succeeds, but the code never closes the client. The socket keeps its ticket. Nothing looks wrong yet.",
        });
        f.push({
            stage: draw([std, files, { text: "42 ... 541: leaked sockets", cls: "is-out" }, { text: "542 used, 482 free", cls: "is-act" }], [{ text: "500 requests answered", cls: "is-done" }, { text: "one socket leaked per request", cls: "is-out" }]),
            note: "Each request leaks one more socket. After <code>500</code> requests the count is <code>542</code>. CPU and memory graphs still look normal.",
        });
        f.push({
            stage: draw([std, files, { text: "42 ... 1023: leaked sockets", cls: "is-out" }, { text: "1024 used, 0 free", cls: "is-out" }], [{ text: "request 983 arrives", cls: "is-act" }]),
            note: "After <code>982</code> leaking requests the table is full: numbers <code>0</code> to <code>1023</code> are all taken.",
        });
        f.push({
            stage: draw([std, files, { text: "1024 used, 0 free", cls: "is-out" }], [{ text: "accept() or connect() fails", cls: "is-out" }, { text: "EMFILE: Too many open files", cls: "is-out" }, { text: "CPU and RAM: mostly free", cls: "is-done" }]),
            note: "The next socket cannot be opened and the call fails with <code>EMFILE</code>. New users are turned away although the machine has plenty of CPU and RAM.",
        });
        f.push({
            stage: draw([{ text: "ls /proc/1/fd | wc -l  ->  1024", cls: "is-act" }, { text: "grep 'Max open files' /proc/1/limits  ->  1024", cls: "is-act" }, { text: "ls -l /proc/1/fd  ->  mostly socket:[...]", cls: "is-out" }], [{ text: "diagnosis: a socket leak", cls: "is-act" }]),
            note: "<code>/proc</code> shows the cause: the count equals the limit, and almost every entry is a socket. A leak of files would show file paths instead.",
        });
        f.push({
            stage: draw([std, files, { text: "42 used again", cls: "is-act" }, { text: "climbing: 43, 44, 45 ...", cls: "is-out" }], [{ text: "restart the process", cls: "is-act" }, { text: "the same code still runs", cls: "is-out" }]),
            note: "A restart closes every descriptor, so the service recovers. It is not a fix: the count starts to climb again. A higher <code>ulimit -n</code> also only delays the failure.",
        });
        f.push({
            stage: draw([std, files, { text: "42: one reused connection", cls: "is-done" }, { text: "43 used, stays flat", cls: "is-done" }], [{ text: "one shared client for all requests", cls: "is-done" }, { text: "close it at shutdown", cls: "is-done" }]),
            note: "The fix is in the code: create one client, reuse its connections, and close it when the app stops. The count now stays flat.",
        });
        f.push({
            stage: draw([{ text: "open files stay near 43", cls: "is-done" }, { text: "alert at 80% of the limit", cls: "is-act" }], [{ text: "requests succeed", cls: "is-done" }]),
            note: "<b>Conclusion.</b> A file descriptor is a limited resource, just like memory. When you see <code>EMFILE</code>, count <code>/proc/&lt;pid&gt;/fd</code>, see what the entries are, and close what you open.",
        });
        return f;
    },
};

/* ---- Pod Security Admission: warn first, then enforce ---- */

VIZ["pod-security-rollout"] = {
    title: "Rolling out Pod Security on the prod namespace",
    legend: [["lg-done", "accepted"], ["lg-act", "changing"], ["lg-out", "rejected or warned"], ["lg-idle", "idle"]],
    build() {
        const draw = (labels, api, tool) => panesHTML([
            { title: "Labels on namespace prod", items: labels },
            { title: "Deployment api", items: api },
            { title: "Deployment debug-tool", items: tool },
        ]);
        const none = [{ text: "no pod-security labels" }];
        const soft = [{ text: "warn: restricted", cls: "is-act" }, { text: "audit: restricted", cls: "is-act" }];
        const hard = [{ text: "enforce: baseline", cls: "is-done" }, { text: "warn: restricted", cls: "is-done" }, { text: "audit: restricted", cls: "is-done" }];
        const apiBad = [{ text: "runs as root", cls: "is-out" }, { text: "Pods running", cls: "is-done" }];
        const apiOk = [{ text: "meets restricted", cls: "is-done" }, { text: "Pods running", cls: "is-done" }];
        const toolOld = [{ text: "not applied yet" }];
        const f = [];
        f.push({
            stage: draw(none, apiBad, toolOld),
            note: "The namespace has no labels, so any Pod is accepted. <code>api</code> runs as root with no <code>securityContext</code>.",
        });
        f.push({
            stage: draw(soft, apiBad, toolOld),
            note: "Step 1: add only <code>warn</code> and <code>audit</code> with the <code>restricted</code> profile. Nothing is blocked and running Pods are not touched.",
        });
        f.push({
            stage: draw(soft, [{ text: "kubectl apply: accepted", cls: "is-done" }, { text: "Warning: runAsNonRoot != true", cls: "is-out" }, { text: "Warning: capabilities not dropped", cls: "is-out" }, { text: "Warning: no seccompProfile", cls: "is-out" }], toolOld),
            note: "The next <code>kubectl apply</code> of <code>api</code> succeeds, but prints what <code>restricted</code> would reject, including <code>allowPrivilegeEscalation</code>. The audit log records it too.",
        });
        f.push({
            stage: draw(soft, [{ text: "runAsNonRoot: true", cls: "is-act" }, { text: "allowPrivilegeEscalation: false", cls: "is-act" }, { text: "capabilities drop: ALL", cls: "is-act" }, { text: "seccomp: RuntimeDefault", cls: "is-act" }, { text: "no warnings", cls: "is-done" }], toolOld),
            note: "Step 2: fix the workload. After these four settings the apply is silent.",
        });
        f.push({
            stage: draw(hard, apiOk, toolOld),
            note: "Step 3: switch on <code>enforce: baseline</code>. From now on a new Pod that breaks <code>baseline</code> is refused. Existing Pods keep running.",
        });
        f.push({
            stage: draw(hard, apiOk, [{ text: "privileged: true", cls: "is-out" }, { text: "kubectl apply: Deployment created", cls: "is-act" }]),
            note: "The blind spot: someone applies a Deployment with <code>privileged: true</code>. The command succeeds (with a warning), because <code>enforce</code> checks Pods, not Deployments.",
        });
        f.push({
            stage: draw(hard, apiOk, [{ text: "Deployment exists", cls: "is-act" }, { text: "ReplicaSet asks for a Pod", cls: "is-act" }, { text: "API server: 403 forbidden", cls: "is-out" }]),
            note: "The ReplicaSet then tries to create the Pod, and Pod Security Admission rejects that request.",
        });
        f.push({
            stage: draw(hard, apiOk, [{ text: "READY 0/1", cls: "is-out" }, { text: "kubectl get pods: nothing for it", cls: "is-out" }]),
            note: "No Pod appears, not even a <code>Pending</code> one. The Deployment just stays at <code>0/1</code>.",
        });
        f.push({
            stage: draw(hard, apiOk, [{ text: "kubectl describe rs", cls: "is-act" }, { text: "FailedCreate: violates PodSecurity baseline", cls: "is-out" }, { text: "reason: privileged", cls: "is-out" }]),
            note: "The reason is in the events of the <b>ReplicaSet</b>. Look there when a Deployment has no Pods at all.",
        });
        f.push({
            stage: draw(hard, apiOk, [{ text: "privileged removed", cls: "is-done" }, { text: "Pod created", cls: "is-done" }, { text: "READY 1/1", cls: "is-done" }]),
            note: "<b>Conclusion.</b> Start with <code>warn</code> and <code>audit</code>, fix the workloads, then <code>enforce</code>. And remember that a rejected Pod shows up in the ReplicaSet events, not in the output of <code>kubectl apply</code>.",
        });
        return f;
    },
};

/* ---- StatefulSet: stable names and disks ---- */

VIZ["statefulset-identity"] = {
    title: "A StatefulSet keeps each Pod's name and disk",
    legend: [["lg-done", "Ready"], ["lg-act", "starting or stopping"], ["lg-out", "gone"], ["lg-idle", "not there / disk kept"]],
    build() {
        const draw = (pods, disks) => {
            let s = "";
            [0, 1, 2].forEach((i) => {
                const x = 60 + i * 220;
                const [podState, podText] = pods[i];
                const [diskState, diskText] = disks[i];
                s += boxHTML(x, 30, 160, 46, `kafka-${i}`, podState, podText);
                s += arrowHTML(x + 80, 100, x + 80, 134, diskState === "n-idle" ? "e-idle" : "e-done");
                s += boxHTML(x, 140, 160, 46, `data-kafka-${i}`, diskState, diskText);
            });
            return svgHTML(720, 215, s);
        };
        const off = ["n-idle", "not created"];
        const up = ["n-done", "Ready"];
        const disk = ["n-done", "PVC bound"];
        const kept = ["n-idle", "PVC kept"];
        const f = [];
        f.push({
            stage: draw([off, off, off], [off, off, off]),
            note: "A StatefulSet <code>kafka</code> with <code>replicas: 3</code> and a <code>volumeClaimTemplates</code> entry named <code>data</code> is applied.",
        });
        f.push({
            stage: draw([["n-act", "starting"], off, off], [disk, off, off]),
            note: "Only <code>kafka-0</code> is created first, together with its own claim <code>data-kafka-0</code>.",
        });
        f.push({
            stage: draw([up, ["n-act", "starting"], off], [disk, disk, off]),
            note: "<code>kafka-1</code> starts only after <code>kafka-0</code> is Ready. It gets a separate disk, <code>data-kafka-1</code>.",
        });
        f.push({
            stage: draw([up, up, up], [disk, disk, disk]),
            note: "Then <code>kafka-2</code>. Three Pods with fixed numbers and three disks. A Deployment would give random names and no disk per Pod.",
        });
        f.push({
            stage: draw([up, ["n-out", "deleted"], up], [disk, kept, disk]),
            note: "<code>kafka-1</code> is deleted. Its claim <code>data-kafka-1</code> is not deleted, so the data is still there.",
        });
        f.push({
            stage: draw([up, ["n-act", "starting"], up], [disk, ["n-act", "re-attaching"], disk]),
            note: "The controller creates a Pod with the <b>same name</b>, <code>kafka-1</code>, and connects it to the <b>same claim</b>.",
        });
        f.push({
            stage: draw([up, up, up], [disk, disk, disk]),
            note: "<code>kafka-1</code> is back with its old data. The other members can find it under the hostname they already know.",
        });
        f.push({
            stage: draw([up, up, ["n-act", "stopping"]], [disk, disk, disk]),
            note: "Now scale to <code>replicas: 2</code>. Teardown runs in reverse order: the highest number, <code>kafka-2</code>, goes first.",
        });
        f.push({
            stage: draw([up, up, off], [disk, disk, kept]),
            note: "The Pod is gone, but by default <code>data-kafka-2</code> stays (and you keep paying for it). Scaling back to 3 reuses it.",
        });
        f.push({
            stage: draw([up, up, up], [disk, disk, disk]),
            note: "<b>Conclusion.</b> A StatefulSet gives each replica an identity: a fixed number, ordered start and stop, and its own disk that outlives the Pod. It does not give you backups or failover.",
        });
        return f;
    },
};

/* ---- Kustomize: base + overlay = the rendered YAML ---- */

VIZ["kustomize-build"] = {
    title: "How kubectl apply -k overlays/prod builds the YAML",
    legend: [["lg-done", "final value"], ["lg-act", "changed in this step"], ["lg-cmp", "read from the overlay"], ["lg-idle", "from the base"]],
    build() {
        const draw = (overlay, output) => panesHTML([
            { title: "overlays/prod", items: overlay },
            { title: "Rendered output", items: output, empty: "nothing yet" },
        ]);
        const ov = (active) => ["resources: ../../base", "images: 1.4.2 + digest", "replicas: orders-api = 6", "configMapGenerator: orders-config"]
            .map((text, i) => ({ text, cls: i === active ? "is-cmp" : "" }));
        const dep = { text: "Deployment orders-api" };
        const rep = (n, cls) => ({ text: `replicas: ${n}`, cls });
        const img = (t, cls) => ({ text: `image: orders${t}`, cls });
        const ref = (t, cls) => ({ text: `config from: ${t}`, cls });
        const cm = (name, level, cls) => ({ text: `ConfigMap ${name} (LOG_LEVEL=${level})`, cls });
        const newImg = ":1.4.2@sha256:7d3e...";
        const f = [];
        f.push({
            stage: draw(ov(-1), []),
            note: "The prod folder holds only the differences. <code>kubectl kustomize overlays/prod</code> builds the full YAML from it, and the base files are never edited.",
        });
        f.push({
            stage: draw(ov(0), [dep, rep(1), img(""), ref("orders-config")]),
            note: "First, <code>resources</code> loads the base: plain Kubernetes YAML. In this example it has <code>1</code> replica and no tag on the image.",
        });
        f.push({
            stage: draw(ov(1), [dep, rep(1), img(newImg, "is-act"), ref("orders-config")]),
            note: "<code>images</code> rewrites the image with tag <code>1.4.2</code> and its digest, wherever that image name is used.",
        });
        f.push({
            stage: draw(ov(2), [dep, rep(6, "is-act"), img(newImg), ref("orders-config")]),
            note: "<code>replicas</code> changes <code>orders-api</code> from <code>1</code> to <code>6</code>.",
        });
        f.push({
            stage: draw(ov(3), [dep, rep(6), img(newImg), ref("orders-config"), cm("orders-config-k7f2m9", "info", "is-act")]),
            note: "<code>configMapGenerator</code> creates the ConfigMap and adds a hash of its content to the name (shortened here).",
        });
        f.push({
            stage: draw(ov(3), [dep, rep(6), img(newImg), ref("orders-config-k7f2m9", "is-act"), cm("orders-config-k7f2m9", "info")]),
            note: "Kustomize also updates every reference, so the Deployment now points to the hashed name.",
        });
        f.push({
            stage: draw(ov(-1), [dep, rep(6, "is-done"), img(newImg, "is-done"), ref("orders-config-k7f2m9", "is-done"), cm("orders-config-k7f2m9", "info", "is-done")]),
            note: "<code>kubectl apply -k overlays/prod</code> sends this result to the cluster, and six Pods start.",
        });
        f.push({
            stage: draw([{ text: "LOG_LEVEL=info -> debug", cls: "is-act" }], [dep, rep(6), img(newImg), ref("orders-config-k7f2m9"), cm("orders-config-p4x8c1", "debug", "is-act")]),
            note: "Later you change one literal. The content changes, so the hash and the ConfigMap name change too.",
        });
        f.push({
            stage: draw([{ text: "LOG_LEVEL=debug", cls: "is-cmp" }], [dep, rep(6), img(newImg), ref("orders-config-p4x8c1", "is-act"), cm("orders-config-p4x8c1", "debug"), { text: "Pod template changed -> rolling update", cls: "is-act" }]),
            note: "The new name changes the Pod template, so Kubernetes replaces the Pods. Without the hash, running Pods would keep the old environment values.",
        });
        f.push({
            stage: draw([{ text: "a few lines per environment", cls: "is-done" }], [rep(6, "is-done"), img(newImg, "is-done"), ref("orders-config-p4x8c1", "is-done"), { text: "all Pods use LOG_LEVEL=debug", cls: "is-done" }]),
            note: "<b>Conclusion.</b> Base plus overlay gives plain YAML that you can preview and diff. One copy of the manifests, small patches per environment, and config edits that roll out by themselves.",
        });
        return f;
    },
};

/* ---- Case study: launching express delivery ---- */

VIZ["case-express-launch"] = {
    title: "Express delivery launch: what changes, and how to undo it",
    legend: [["lg-act", "changing now"], ["lg-done", "in place"], ["lg-out", "failing"], ["lg-idle", "not yet"]],
    build() {
        const draw = ([db, dbs], [v1, v1s], [v2, v2s], [flag, fs], undo) => {
            let s = capHTML(100, 18, "database") + capHTML(370, 18, "traffic on the Pods") + capHTML(640, 18, "flag");
            s += boxHTML(15, 30, 170, 46, db, dbs);
            s += boxHTML(250, 30, 115, 46, v1, v1s) + boxHTML(375, 30, 115, 46, v2, v2s);
            s += boxHTML(555, 30, 170, 46, flag, fs);
            s += capHTML(380, 116, "way back: " + undo);
            return svgHTML(760, 132, s);
        };
        const oldDb = ["no column", "n-idle"], newDb = ["delivery_option", "n-done"];
        const off = ["express: off", "n-idle"], v2off = ["v2: 0%", "n-idle"];
        const all2 = ["v2: 100%", "n-done"], gone1 = ["v1: 0%", "n-idle"];
        const f = [];
        f.push({
            stage: draw(oldDb, ["v1: 100%", "n-done"], v2off, off, "nothing to undo"),
            note: "The start: all traffic on <code>v1</code>, no column, no flag. Each step below changes <b>one</b> thing.",
        });
        f.push({
            stage: draw(["delivery_option", "n-act"], ["v1: 100%", "n-done"], v2off, off, "leave the column"),
            note: "<b>Expand.</b> Add a nullable column with a <code>lock_timeout</code>. Old code does not use it and keeps working.",
        });
        f.push({
            stage: draw(newDb, ["v1: 95%", "n-done"], ["v2: 5%", "n-act"], off, "abort, then git revert"),
            note: "<b>Canary 5%.</b> The new image runs with the flag off. Its error ratio is compared with the 1% limit.",
        });
        f.push({
            stage: draw(newDb, ["v1: 75%", "n-done"], ["v2: 25%", "n-act"], off, "abort, then git revert"),
            note: "<b>Canary 25%.</b> The gate passed, so more traffic moves. Both versions use the same database.",
        });
        f.push({
            stage: draw(newDb, gone1, ["v2: 100%", "n-act"], off, "git revert"),
            note: "<b>Deploy finished.</b> The new code is everywhere, but no customer sees express delivery yet.",
        });
        f.push({
            stage: draw(newDb, gone1, all2, ["express: 1%", "n-act"], "flag off"),
            note: "<b>Release starts.</b> About 1% of users get the button. The same user always gets the same answer.",
        });
        f.push({
            stage: draw(newDb, gone1, all2, ["express: 10%", "n-out"], "flag off"),
            note: "At 10% the express requests fail. All other requests still work, but the error budget burns fast.",
        });
        f.push({
            stage: draw(newDb, gone1, all2, ["express: off", "n-act"], "already taken"),
            note: "<b>Kill switch.</b> The flag goes off and the image stays. No redeploy is needed.",
        });
        f.push({
            stage: draw(["express rows stay", "n-out"], gone1, all2, off, "no undo for data"),
            note: "Orders placed with express are still in the database. The team lists the unshipped ones and handles them.",
        });
        f.push({
            stage: draw(newDb, gone1, all2, ["express: 10%", "n-act"], "flag off"),
            note: "The fix is deployed the same careful way. Then the flag rises again: 1%, then 10%.",
        });
        f.push({
            stage: draw(newDb, gone1, all2, ["express: 100%", "n-done"], "flag off"),
            note: "<b>Conclusion.</b> Schema, code and feature moved one at a time, and each had its own way back. Delete the flag about two weeks later.",
        });
        return f;
    },
};

/* ---- question animations, batch 1 ---- */

VIZ["q-1-rework-split"] = {
    title: "Deploys doubled: how much of it is real progress?",
    legend: [["lg-act", "working out"], ["lg-done", "planned work"], ["lg-out", "repair work"], ["lg-cmp", "headline figure"]],
    build() {
        const pane = (title, items) => ({ title, items: items.map(([text, cls]) => ({ text, cls })), empty: "not worked out" });
        const view = (b, a, extra = "") => stackHTML(panesHTML([pane("Before", b), pane("After", a)]), extra);
        const b0 = [["20 deploys a week"], ["rework 8%"]];
        const a0 = [["40 deploys a week"], ["rework 25%"]];
        const bR = [...b0, ["repair: 1.6, about 2", "is-out"]];
        const aR = [...a0, ["repair: 10", "is-out"]];
        const bP = [...bR, ["planned: about 18", "is-done"]];
        const aP = [...aR, ["planned: 30", "is-done"]];
        const real = rowHTML("Real progress", [{ t: "18 to 30", c: "is-done" }]);
        const repair = rowHTML("Repair work", [{ t: "2 to 10", c: "is-out" }]);
        const f = [];
        f.push({ stage: view([["20 deploys a week"]], [["40 deploys a week", "is-cmp"]]), note: "The headline: deployment frequency doubled and lead time halved. Management wants to celebrate." });
        f.push({ stage: view([["20 deploys a week"], ["rework 8%", "is-act"]], [["40 deploys a week"], ["rework 25%", "is-act"]]), note: "In the same quarter the <b>rework rate</b> rose from 8% to 25%. These are deploys that only repair an earlier one." });
        f.push({ stage: view(bR, a0), note: "Before: 8% of 20 deploys is 1.6, so about 2 repair deploys a week." });
        f.push({ stage: view(bP, a0), note: "That leaves about <b>18 planned</b> deploys a week before the change." });
        f.push({ stage: view(bP, aR), note: "After: 25% of 40 is <b>10</b> repair deploys. One deploy in four only fixes an earlier one." });
        f.push({ stage: view(bP, aP), note: "That leaves <b>30 planned</b> deploys a week." });
        f.push({ stage: view(bP, aP, real), note: "Real progress is 18 to 30, not 20 to 40. It is still a gain, but smaller than the headline." });
        f.push({ stage: view(bP, aP, real + repair), note: "Repair work grew about five times. Throughput went up and stability went down." });
        f.push({ stage: view(bP, aP, real + repair + rowHTML("Cause", [{ t: "faster code", c: "is-act" }, { t: "same gates", c: "is-out" }])), note: "Why: writing code got faster, but review, tests and rollout did not. More code reaches the same gates and more mistakes get through." });
        f.push({ stage: view(bP, aP, real + repair + rowHTML("Change", [{ t: "small PRs", c: "is-act" }, { t: "better tests", c: "is-act" }, { t: "canary or flag", c: "is-act" }])), note: "Change the process: keep changes small, strengthen tests on the paths that failed, and put risky changes behind a canary or a flag." });
        f.push({ stage: view(bP, aP, rowHTML("Report", [{ t: "planned deploys", c: "is-done" }, { t: "rework rate", c: "is-out" }])), note: "<b>Conclusion.</b> Report planned deploys per week next to the rework rate. If planned deploys do not rise, delivery did not get faster." });
        return f;
    },
};

VIZ["q-2-hotfix-path"] = {
    title: "Shipping a critical fix with 14 new commits on main",
    legend: [["lg-act", "doing now"], ["lg-done", "safe or shipped"], ["lg-out", "bug or blocked"], ["lg-cmp", "waiting"]],
    build() {
        const view = (prod, main, branch, step) => stackHTML(
            rowHTML("Production", prod), rowHTML("main", main), rowHTML("Branch", branch), rowHTML("Step", step));
        const A = { t: "9f4c2a1 (A)", c: "is-out" };
        const M = { t: "14 commits", c: "is-cmp" };
        const F = { t: "2 flags off", c: "is-cmp" };
        const fix = { t: "fix f13d42a", c: "is-done" };
        const none = [{ t: "none", c: "is-ghost" }];
        const f = [];
        f.push({ stage: view([A], [M, F], none, [{ t: "bug found", c: "is-out" }]), note: "Production runs commit A. 14 more commits are on main, two of them behind flags that are still off. A critical bug appears." });
        f.push({ stage: view([A], [M, F], none, [{ t: "flag or rollback", c: "is-act" }]), note: "<b>Stop the damage first.</b> Turn the flag off, or roll back to the previous digest if the bug came with the last deploy. Often this ends the emergency." });
        f.push({ stage: view([A], [M, F, { t: "fix + test", c: "is-act" }], none, [{ t: "fix on main", c: "is-act" }]), note: "Write the fix on <code>main</code>, with a test. Fix on main first, always." });
        f.push({ stage: view([A], [M, F, fix], none, [{ t: "all releasable?", c: "is-act" }]), note: "The fix is merged as <code>f13d42a</code>. Now decide: may all 14 commits go out now? If yes, just deploy main." });
        f.push({ stage: view([A], [M, F, fix], none, [{ t: "one must wait", c: "is-out" }]), note: "Take the exception case: one of the 14 commits must not go out yet. Deploying main is not possible." });
        f.push({ stage: view([A], [M, fix], [{ t: "hotfix from A", c: "is-act" }], [{ t: "git switch -c", c: "is-act" }]), note: "Create a short release branch <code>hotfix/2026-12-08</code> from <code>9f4c2a1</code>, the commit that production runs." });
        f.push({ stage: view([A], [M, fix], [{ t: "A", c: "is-done" }, { t: "picked fix", c: "is-act" }], [{ t: "cherry-pick -x", c: "is-act" }]), note: "<code>git cherry-pick -x f13d42a</code> copies only the fix. <code>-x</code> records the original commit id in the message." });
        f.push({ stage: view([A], [M, fix], [{ t: "A + fix", c: "is-done" }, { t: "one image", c: "is-act" }], [{ t: "push, CI builds", c: "is-act" }]), note: "Push the branch. CI builds one image and records its digest." });
        f.push({ stage: view([{ t: "A + fix", c: "is-done" }], [M, fix], [{ t: "A + fix", c: "is-done" }], [{ t: "deploy digest", c: "is-done" }]), note: "Deploy that image. Production has the fix and none of the 14 new commits." });
        f.push({ stage: view([{ t: "A + fix", c: "is-done" }], [M, fix], [{ t: "deleted", c: "is-ghost" }], [{ t: "delete branch", c: "is-act" }]), note: "The branch has done its job, so delete it. The fix is already on main, so the next normal deploy keeps it." });
        f.push({ stage: view([{ t: "fixed", c: "is-done" }], [M, fix], none, [{ t: "fix on main", c: "is-done" }]), note: "<b>Conclusion.</b> Stop the damage, then fix forward on main. Use a short release branch only as an exception. A fix that exists only there comes back as a bug on the next deploy." });
        return f;
    },
};

VIZ["q-3-bad-patch-defences"] = {
    title: "Which defence stops a malicious 4.1.3?",
    legend: [["lg-act", "checking"], ["lg-done", "would have helped"], ["lg-out", "did not help"], ["lg-idle", "not checked"]],
    build() {
        const names = ["lockfile", "npm ci", "integrity hash", "cool-down", "block scripts"];
        const view = (marks, facts) => stackHTML(
            panesHTML([{ title: "Releases", items: facts }, { title: "Defences", items: names.map((n, i) => ({ text: n, cls: marks[i] })) }]));
        const pr = [{ text: "4.1.2 in use", cls: "is-done" }, { text: "PR: 4.1.3" }];
        const bad = [{ text: "4.1.2 in use", cls: "is-done" }, { text: "4.1.3 steals env", cls: "is-out" }];
        const age = [{ text: "4.1.2: 67 days old", cls: "is-done" }, { text: "4.1.3: 13 hours old", cls: "is-out" }];
        const x = "is-out", d = "is-done", a = "is-act";
        const f = [];
        f.push({ stage: view([], pr), note: "Renovate opens a PR from 4.1.2 to 4.1.3. CI runs <code>npm ci</code>, tests are green, and it is merged." });
        f.push({ stage: view([], bad), note: "On Wednesday it becomes known that 4.1.3 steals environment variables in a <code>postinstall</code> script." });
        f.push({ stage: view([a], bad), note: "<b>Lockfile?</b> It guarantees that you install exactly what the PR recorded." });
        f.push({ stage: view([x, a], bad), note: "The PR recorded the bad version, so the lockfile did not help. Next: <code>npm ci</code> installs strictly from that lockfile." });
        f.push({ stage: view([x, x, a], bad), note: "<code>npm ci</code> did its job and did not help. The <b>integrity hash</b> only proves the download matches the recorded package." });
        f.push({ stage: view([x, x, x, a], age), note: "All three worked as designed. <b>Cool-down:</b> at 2026-12-08 10:00, version 4.1.3 is only 13 hours old." });
        f.push({ stage: view([x, x, x, d], age), note: "With a 7-day cool-down the newest allowed version is 4.1.2. The registry removed 4.1.3 before the wait was over, so <b>this helps</b>." });
        f.push({ stage: view([x, x, x, d, a], bad), note: "<b>Blocked install scripts:</b> the payload is in <code>postinstall</code>, which would run during the install." });
        f.push({ stage: view([x, x, x, d, d], bad), note: "Blocked scripts stop this attack. Code inside the library itself would still run when your app imports it." });
        f.push({ stage: view([x, x, x, d, d], [{ text: "rotate every secret", cls: "is-act" }, { text: "pin 4.1.2", cls: "is-act" }, { text: "rebuild", cls: "is-act" }]), note: "Now: treat every machine that installed 4.1.3 as compromised, including the CI runner that tested the PR. Rotate secrets, pin 4.1.2 and rebuild." });
        f.push({ stage: view([x, x, x, d, d], [{ text: "same bytes: lockfile" }, { text: "safe bytes: not proven", cls: "is-out" }]), note: "<b>Conclusion.</b> A lockfile, <code>npm ci</code> and hashes make installs repeatable, not safe. A cool-down and blocked install scripts defend against a freshly published attack." });
        return f;
    },
};

VIZ["q-4-cpu-limit-workers"] = {
    title: "--cpus=1 on a 64-core server: 64 workers, 1 CPU",
    legend: [["lg-act", "acting now"], ["lg-done", "healthy"], ["lg-out", "problem"], ["lg-cmp", "visible only"]],
    build() {
        const view = (seen, limit, workers, effect) => stackHTML(
            rowHTML("Cores seen", [seen]), rowHTML("CPU time", [limit]), rowHTML("Workers", workers), rowHTML("Effect", effect));
        const none = [{ t: "none yet", c: "is-ghost" }];
        const many = [{ t: "w1" }, { t: "w2" }, { t: "w3" }, { t: "..." }, { t: "w64", c: "is-out" }];
        const host = { t: "64 cores", c: "is-cmp" };
        const one = { t: "1 CPU", c: "is-out" };
        const f = [];
        f.push({ stage: view({ t: "64 on host", c: "is-cmp" }, { t: "not limited" }, none, none), note: "The server has 64 cores. You are about to start a Node.js container on it." });
        f.push({ stage: view({ t: "64 on host", c: "is-cmp" }, { t: "--cpus=1", c: "is-act" }, none, none), note: "<code>--cpus=1</code> sets a <b>cgroup</b> limit: how much CPU <em>time</em> the container gets." });
        f.push({ stage: view(host, { t: "1 CPU", c: "is-act" }, none, none), note: "It is not a namespace, so it hides nothing. <code>/proc/cpuinfo</code> inside the container still shows all cores." });
        f.push({ stage: view({ t: "64 cores", c: "is-act" }, one, none, none), note: "The app asks <code>os.cpus().length</code> and gets the host's count, 64." });
        f.push({ stage: view(host, one, many, none), note: "So it starts <b>64 workers</b>, one per core it believes it has." });
        f.push({ stage: view(host, one, many, [{ t: "shared 1 CPU", c: "is-out" }]), note: "All 64 workers share one core of CPU time and switch constantly." });
        f.push({ stage: view(host, one, many, [{ t: "shared 1 CPU", c: "is-out" }, { t: "64x memory", c: "is-out" }]), note: "You also pay for the memory of 64 processes." });
        f.push({ stage: view(host, { t: "quota used up", c: "is-out" }, many, [{ t: "group paused", c: "is-out" }]), note: "Each time the quota is used up, the kernel stops the whole group until the next period. That is why the app is so slow." });
        f.push({ stage: view(host, { t: "1 CPU", c: "is-act" }, [{ t: "set in config", c: "is-act" }], [{ t: "next to limit", c: "is-act" }]), note: "Fix: pass the worker count as configuration, next to the CPU limit in the same file." });
        f.push({ stage: view(host, { t: "1 CPU", c: "is-done" }, [{ t: "fits the limit", c: "is-done" }], [{ t: "no crowding", c: "is-done" }]), note: "The worker count now matches the CPU time available. The app still <em>sees</em> 64 cores, but no longer sizes itself from that." });
        f.push({ stage: view({ t: "check runtime", c: "is-act" }, { t: "1 CPU", c: "is-done" }, [{ t: "set explicitly", c: "is-done" }], [{ t: "do not guess", c: "is-act" }]), note: "<b>Conclusion.</b> A CPU limit caps time, not visible cores. Some runtimes read it (JVM, Go since 1.25), others do not, so set the worker count yourself." });
        return f;
    },
};

VIZ["q-5-apt-cache-404"] = {
    title: "Why apt-get install suddenly gets a 404",
    legend: [["lg-act", "running now"], ["lg-done", "fresh"], ["lg-cmp", "reused from cache"], ["lg-out", "stale or failed"]],
    build() {
        const two = ["FROM <base>", "RUN apt-get update", "RUN apt-get install -y curl"];
        const git = ["FROM <base>", "RUN apt-get update", "RUN apt-get install -y curl git"];
        const one = ["FROM <base>", "RUN apt-get update \\", " && apt-get install -y curl git \\", " && rm -rf /var/lib/apt/lists/*"];
        const view = (code, marks, label, chip, cls) => stackHTML(codeHTML(code, marks), rowHTML(label, [{ t: chip, c: cls }]));
        const f = [];
        f.push({ stage: view(two, {}, "Index", "none yet", "is-ghost"), note: "The Dockerfile updates the package index in one <code>RUN</code> and installs in the next." });
        f.push({ stage: view(two, { 1: "is-act" }, "Index", "fresh then", "is-done"), note: "First build, months ago: line 2 downloads the package index and it is saved in that layer." });
        f.push({ stage: view(two, { 1: "is-done", 2: "is-done" }, "Index", "cached layer", "is-cmp"), note: "curl installs and both layers are cached. It keeps working for months." });
        f.push({ stage: view(git, { 2: "is-act" }, "Change", "git added", "is-act"), note: "Today you add <code>git</code> to the install line. Nothing else changes." });
        f.push({ stage: view(git, { 1: "is-cmp" }, "Index", "months old", "is-out"), note: "Line 2 has the same text and the same layers below, so the builder <b>reuses the cache</b>. <code>update</code> does not run." });
        f.push({ stage: view(git, { 1: "is-cmp", 2: "is-act" }, "Asks for", "old versions", "is-out"), note: "Line 3 changed, so it runs. It asks for the exact versions named in the old index." });
        f.push({ stage: view(git, { 1: "is-cmp", 2: "is-out" }, "Mirror", "404 Not Found", "is-out"), note: "The mirror deleted those files long ago, so the download fails with <code>404</code>." });
        f.push({ stage: view(one, { 1: "is-act", 2: "is-act", 3: "is-act" }, "Fix", "one RUN", "is-act"), note: "Fix: join them in <b>one</b> <code>RUN</code>. Update and install are now always cached together or run together." });
        f.push({ stage: view(one, { 1: "is-done", 2: "is-done", 3: "is-act" }, "Index", "fresh, then removed", "is-done"), note: "The changed line runs <code>update</code> again, installs both packages, and deletes the index in the same layer to save size." });
        f.push({ stage: view(one, { 1: "is-done", 2: "is-done", 3: "is-done" }, "Refresh", "--no-cache", "is-act"), note: "To refresh OS packages on purpose, build with <code>--pull --no-cache</code>, for example in a weekly job." });
        f.push({ stage: view(one, { 1: "is-done", 2: "is-done", 3: "is-done" }, "Cache key", "text + layers below", "is-done"), note: "<b>Conclusion.</b> A <code>RUN</code> cache key is its text plus the layers below it, not what the network would return. Keep update and install in one line." });
        return f;
    },
};

VIZ["q-6-leaked-token"] = {
    title: "A deleted .npmrc and a leaked npm token",
    legend: [["lg-act", "doing now"], ["lg-done", "safe"], ["lg-out", "token exposed"], ["lg-cmp", "hidden only"]],
    build() {
        const layer = (text, cls) => ({ text, cls });
        const view = (layers, token, step) => stackHTML(
            panesHTML([{ title: "Image layers", items: layers, empty: "no layers" }]), rowHTML("Token", [token]), rowHTML("Step", [step]));
        const arg = layer("ARG NPM_TOKEN");
        const w = layer("write .npmrc");
        const ci = layer("npm ci");
        const rm = layer("rm .npmrc");
        const all = [layer("ARG: in history", "is-out"), layer("file still here", "is-out"), ci, layer("rm: only hides", "is-cmp")];
        const live = { t: "valid, public", c: "is-out" };
        const dead = { t: "revoked", c: "is-done" };
        const f = [];
        f.push({ stage: view([arg], { t: "build argument", c: "is-act" }, { t: "build starts" }), note: "The Dockerfile takes the token as <code>ARG NPM_TOKEN</code>." });
        f.push({ stage: view([arg, layer("write .npmrc", "is-act"), ci], { t: "in a file", c: "is-act" }, { t: "install" }), note: "The token is written to <code>.npmrc</code> and <code>npm ci</code> uses it. That layer is now finished." });
        f.push({ stage: view([arg, w, ci, layer("rm .npmrc", "is-act")], { t: "looks deleted", c: "is-cmp" }, { t: "delete file" }), note: "The next line deletes <code>.npmrc</code>. It adds a new layer and does not change the earlier one." });
        f.push({ stage: view([arg, layer("file still here", "is-out"), ci, layer("rm: only hides", "is-cmp")], live, { t: "unpack layer", c: "is-out" }), note: "Anyone can unpack the earlier layer and read the file." });
        f.push({ stage: view(all, live, { t: "read history", c: "is-out" }), note: "The argument also shows in <code>docker history --no-trunc</code>. Even a single <code>RUN</code> would not have hidden it." });
        f.push({ stage: view(all, dead, { t: "1. revoke", c: "is-act" }), note: "<b>First revoke the token.</b> The image is public and may be copied anywhere, so deleting the tag does not help." });
        f.push({ stage: view([layer("RUN with secret", "is-act")], dead, { t: "2. fix build", c: "is-act" }), note: "Then fix the Dockerfile with a <b>secret mount</b>: the token is available only while that step runs." });
        f.push({ stage: view([layer("RUN with secret", "is-done"), layer("no token inside", "is-done")], dead, { t: "3. rebuild", c: "is-act" }), note: "Rebuild the image. No layer and no history line holds a token." });
        f.push({ stage: view([layer("new image", "is-done"), layer("old tags deleted", "is-act")], dead, { t: "4. delete tags", c: "is-act" }), note: "Delete the old tags, so nobody pulls the leaking image by accident." });
        f.push({ stage: view([layer("new image", "is-done")], { t: "read-only", c: "is-done" }, { t: "5. CI scan", c: "is-act" }), note: "Prevent a repeat: use a read-only token that can only install, and run <code>trivy image --scanners secret</code> in CI." });
        f.push({ stage: view([layer("no secrets in layers", "is-done")], { t: "safe", c: "is-done" }, { t: "done", c: "is-done" }), note: "<b>Conclusion.</b> Deleting a file does not remove it from an image. Revoke first, then rebuild with a secret mount." });
        return f;
    },
};

VIZ["q-7-postgres-upgrade"] = {
    title: "Upgrading Postgres 16 to 18 without losing data",
    legend: [["lg-act", "doing now"], ["lg-done", "working"], ["lg-out", "failed"], ["lg-cmp", "kept as backup"]],
    build() {
        const W = 340, H = 250;
        const nodes = {
            db: { x: 100, y: 10, w: 140, h: 40, label: "db" },
            old: { x: 10, y: 110, w: 140, h: 40, label: "pgdata", sub: "16 files" },
            neu: { x: 190, y: 110, w: 140, h: 40, label: "pgdata18", sub: "empty" },
            dump: { x: 100, y: 190, w: 140, h: 40, label: "dump.sql", sub: "on the host" },
        };
        const edges = [{ a: "db", b: "old" }, { a: "db", b: "neu" }, { a: "old", b: "dump" }, { a: "dump", b: "neu" }];
        const view = (n, label, e = {}, sub = {}) => scene(W, H, nodes, edges, {
            n: { neu: "hide", dump: "hide", ...n }, label: { db: label }, sub,
            e: { "db>old": "hide", "db>neu": "hide", "old>dump": "hide", "dump>neu": "hide", ...e },
        });
        const f = [];
        f.push({ stage: view({ db: "n-done", old: "n-done" }, "postgres 16", { "db>old": "e-done" }), note: "For a year Postgres 16 has kept its data in the volume <code>pgdata</code>, mounted at <code>/var/lib/postgresql/data</code>." });
        f.push({ stage: view({ db: "n-out", old: "n-done" }, "18 exits", { "db>old": "e-act" }), note: "You change the tag to 18. The container exits: the files belong to another major version, and 18 expects the mount at <code>/var/lib/postgresql</code>." });
        f.push({ stage: view({ db: "n-done", old: "n-done" }, "back to 16", { "db>old": "e-done" }), note: "Nothing is lost. Set the tag back to <code>16-alpine</code> and the old database is there again." });
        f.push({ stage: view({ db: "n-act", old: "n-done", dump: "n-act" }, "postgres 16", { "db>old": "e-done", "old>dump": "e-act" }), note: "Still on 16, write a dump to the host with <code>pg_dumpall</code>." });
        f.push({ stage: view({ db: "n-idle", old: "n-cmp", dump: "n-done" }, "stopped"), note: "<code>docker compose down</code> removes the containers and keeps the old volume." });
        f.push({ stage: view({ db: "n-act", old: "n-cmp", neu: "n-act", dump: "n-done" }, "postgres 18", { "db>neu": "e-act" }), note: "In <code>compose.yaml</code> use image 18 and a <b>new</b> volume <code>pgdata18</code> at <code>/var/lib/postgresql</code>. Start it with <code>--wait</code>." });
        f.push({ stage: view({ db: "n-done", old: "n-cmp", neu: "n-act", dump: "n-act" }, "postgres 18", { "db>neu": "e-done", "dump>neu": "e-act" }, { neu: "restoring" }), note: "Restore the dump with <code>psql</code>. An error that the role <code>app</code> already exists is harmless." });
        f.push({ stage: view({ db: "n-act", old: "n-cmp", neu: "n-done", dump: "n-done" }, "check data", { "db>neu": "e-done" }, { neu: "data restored" }), note: "Check the data in version 18 while the old volume is still there as a way back." });
        f.push({ stage: view({ db: "n-done", neu: "n-done", dump: "n-done" }, "postgres 18", { "db>neu": "e-done" }, { neu: "data restored" }), note: "Only now delete the old volume: <code>docker volume rm app_pgdata</code>." });
        f.push({ stage: view({ db: "n-done", neu: "n-done" }, "pinned: 18", { "db>neu": "e-done" }, { neu: "data restored" }), note: "<b>Conclusion.</b> A database's major version is part of its data format. Dump with the old version, restore into a new volume, and never use <code>postgres:latest</code>." });
        return f;
    },
};

VIZ["q-8-pid1-sigterm"] = {
    title: "Why PID 1 ignores SIGTERM and ends with 137",
    legend: [["lg-act", "signal arriving"], ["lg-done", "clean stop"], ["lg-out", "dropped or killed"], ["lg-cmp", "waiting or partial"]],
    build() {
        const view = (where, proc, signal, result) => stackHTML(
            rowHTML("Running on", [where]), rowHTML("Processes", proc), rowHTML("Signal", [signal]), rowHTML("Result", [result]));
        const lap = { t: "laptop" };
        const box = { t: "container" };
        const no = { t: "none yet", c: "is-ghost" };
        const pid1 = [{ t: "PID 1: node" }];
        const init = [{ t: "PID 1: init", c: "is-act" }, { t: "child: node" }];
        const f = [];
        f.push({ stage: view(lap, [{ t: "node, no handler" }], { t: "SIGTERM", c: "is-act" }, no), note: "On the laptop you send <code>kill</code> to a normal process that has no <code>SIGTERM</code> handler." });
        f.push({ stage: view(lap, [{ t: "node ended", c: "is-done" }], { t: "SIGTERM", c: "is-done" }, { t: "default: exit", c: "is-done" }), note: "The kernel applies the default action, terminate. It ends immediately." });
        f.push({ stage: view(box, pid1, { t: "SIGTERM", c: "is-act" }, no), note: "In the container the same program is <b>PID 1</b>. <code>docker stop</code> sends <code>SIGTERM</code>, and it reaches Node." });
        f.push({ stage: view(box, pid1, { t: "dropped", c: "is-out" }, { t: "still running", c: "is-cmp" }), note: "The kernel protects PID 1: a signal without a handler is simply dropped." });
        f.push({ stage: view(box, pid1, { t: "10 s pass", c: "is-cmp" }, { t: "still running", c: "is-cmp" }), note: "Docker waits ten seconds for the process to leave." });
        f.push({ stage: view(box, [{ t: "node killed", c: "is-out" }], { t: "SIGKILL", c: "is-out" }, { t: "exit 137", c: "is-out" }), note: "Then it sends <code>SIGKILL</code>, which cannot be ignored: exit code <code>137</code>, open requests cut off." });
        f.push({ stage: view(box, [{ t: "PID 1: node" }, { t: "has handler", c: "is-done" }], { t: "SIGTERM", c: "is-act" }, no), note: "<b>Fix A</b>, right for a server: install a <code>SIGTERM</code> handler. Now the signal is delivered." });
        f.push({ stage: view(box, [{ t: "node drained", c: "is-done" }], { t: "handled", c: "is-done" }, { t: "exit 0", c: "is-done" }), note: "The server drains its requests and exits with code 0. No request is broken." });
        f.push({ stage: view(box, init, { t: "SIGTERM", c: "is-act" }, no), note: "<b>Fix B</b>, for tools you cannot change: <code>docker run --init</code> or <code>tini</code>. A tiny init is PID 1 and forwards the signal." });
        f.push({ stage: view(box, [{ t: "node ended", c: "is-cmp" }], { t: "forwarded", c: "is-done" }, { t: "exit 143", c: "is-cmp" }), note: "Node is no longer PID 1, so the default action works again. The stop is fast with code <code>143</code>, but open requests are still cut off." });
        f.push({ stage: view(box, [{ t: "handler: exit 0", c: "is-done" }, { t: "init: exit 143", c: "is-cmp" }], { t: "no 10 s wait", c: "is-done" }, { t: "prefer handler", c: "is-done" }), note: "<b>Conclusion.</b> PID 1 gets no default signal action. Handle <code>SIGTERM</code> in the app; use an init only when you cannot change the program." });
        return f;
    },
};

VIZ["q-9-quarantine-pod"] = {
    title: "One label change takes a Pod out of traffic",
    legend: [["lg-done", "serving"], ["lg-act", "acting or starting"], ["lg-out", "odd Pod"], ["lg-cmp", "quarantined"]],
    build() {
        const view = (pods, svc, rs, step) => stackHTML(
            rowHTML("Pods", pods.slice(0, 4)), rowHTML("", pods.slice(4)),
            rowHTML("Service", [svc]), rowHTML("ReplicaSet", [rs]), rowHTML("Command", [step]));
        const ok = (n) => ({ t: n, c: "is-done" });
        const five = [ok("pod 1"), ok("pod 2"), ok("pod 3"), ok("pod 4"), ok("pod 5")];
        const odd = (t, c) => ({ t, c });
        const six = { t: "6 endpoints", c: "is-done" };
        const rs6 = { t: "counts 6 of 6", c: "is-done" };
        const none = { t: "none yet", c: "is-ghost" };
        const q = odd("87mds quarantine", "is-cmp");
        const f = [];
        f.push({ stage: view([...five, ok("87mds")], six, rs6, none), note: "A Deployment runs six Pods. The Service and the ReplicaSet both find them by the label <code>app=orders-api</code>." });
        f.push({ stage: view([...five, odd("87mds slow", "is-out")], six, rs6, none), note: "One Pod uses a lot of memory and answers slowly. You want it out of traffic but still running." });
        f.push({ stage: view([...five, odd("87mds relabel", "is-act")], six, rs6, { t: "label pod", c: "is-act" }), note: "The one command: <code>kubectl label pod &lt;pod&gt; app=orders-api-quarantine --overwrite</code>." });
        f.push({ stage: view([...five, q], { t: "5 endpoints", c: "is-act" }, rs6, { t: "labeled", c: "is-done" }), note: "The Pod no longer matches the Service selector. It leaves the EndpointSlice and gets no new requests." });
        f.push({ stage: view([...five, q], { t: "5 endpoints", c: "is-cmp" }, { t: "counts 5 of 6", c: "is-out" }, { t: "labeled", c: "is-done" }), note: "The ReplicaSet also selects by label. It now counts five Pods instead of six." });
        f.push({ stage: view([...five, q, odd("new pod", "is-act")], { t: "5 endpoints", c: "is-cmp" }, { t: "creates 1", c: "is-act" }, { t: "labeled", c: "is-done" }), note: "To close the gap it creates a replacement Pod." });
        f.push({ stage: view([...five, q, ok("new pod")], six, rs6, { t: "labeled", c: "is-done" }), note: "The new Pod becomes Ready and joins the Service. Capacity is full again." });
        f.push({ stage: view([...five, odd("87mds inspect", "is-act"), ok("new pod")], six, rs6, { t: "heap dump", c: "is-act" }), note: "No controller owns the odd Pod now. It keeps running: take a heap dump or attach a debug container as long as you like." });
        f.push({ stage: view([...five, odd("87mds deleted", "is-ghost"), ok("new pod")], six, rs6, { t: "delete pod", c: "is-act" }), note: "When you have finished, delete it by hand. Nothing will do it for you." });
        f.push({ stage: view([...five, ok("new pod")], six, rs6, { t: "done", c: "is-done" }), note: "<b>Conclusion.</b> Kubernetes objects are not nested in each other. Labels and controllers that keep counting connect them, so one label change does it all." });
        return f;
    },
};

VIZ["q-10-rollout-rounding"] = {
    title: "Default 25% rollout limits for 4, 10 and 1 replicas",
    legend: [["lg-act", "working out"], ["lg-done", "result"], ["lg-out", "Pods missing"], ["lg-idle", "not yet"]],
    build() {
        const rows = [["replicas", "surge", "missing"], ["4", "?", "?"], ["10", "?", "?"], ["1", "?", "?"]];
        const view = (vals, marks, label, chips) => {
            const grid = rows.map((r) => r.slice());
            Object.entries(vals).forEach(([k, v]) => { const [r, c] = k.split(",").map(Number); grid[r][c] = v; });
            return stackHTML(dataGridHTML(grid, marks), rowHTML(label, chips));
        };
        const chip = (t, c) => ({ t, c });
        const a = "is-act", d = "is-done", x = "is-out";
        const v4 = { "1,1": "1", "1,2": "1" };
        const v10 = { ...v4, "2,1": "3", "2,2": "2" };
        const v1 = { ...v10, "3,1": "1", "3,2": "0" };
        const m4 = { "1,1": d, "1,2": d };
        const m10 = { ...m4, "2,1": d, "2,2": d };
        const m1 = { ...m10, "3,1": d, "3,2": d };
        const f = [];
        f.push({ stage: view({}, {}, "Defaults", [chip("surge 25%"), chip("unavailable 25%")]), note: "No <code>strategy</code> block, so <code>maxSurge</code> and <code>maxUnavailable</code> are both 25%." });
        f.push({ stage: view({}, {}, "Rounding", [chip("surge: up", a), chip("missing: down", a)]), note: "Percentages become whole Pods: <code>maxSurge</code> is rounded <b>up</b>, <code>maxUnavailable</code> is rounded <b>down</b>." });
        f.push({ stage: view(v4, { "1,0": a, "1,1": a, "1,2": a }, "25% of 4", [chip("exactly 1", a)]), note: "4 replicas: 25% is exactly 1, so 1 extra Pod and 1 missing." });
        f.push({ stage: view(v4, m4, "4 replicas", [chip("max 5", d), chip("min 3", x)]), note: "At most 5 Pods and at least 3 available. For a moment you have only 75% of your capacity." });
        f.push({ stage: view(v10, { ...m4, "2,0": a, "2,1": a, "2,2": a }, "25% of 10", [chip("2.5", a)]), note: "10 replicas: 25% is 2.5. Surge rounds up to 3, missing rounds down to 2." });
        f.push({ stage: view(v10, m10, "10 replicas", [chip("max 13", d), chip("min 8", x)]), note: "At most 13 Pods, and 8 must always be available." });
        f.push({ stage: view(v1, { ...m10, "3,0": a, "3,1": a, "3,2": a }, "25% of 1", [chip("0.25", a)]), note: "1 replica: 25% is 0.25. Surge rounds up to 1, missing rounds down to 0." });
        f.push({ stage: view(v1, m1, "1 replica", [chip("max 2", d), chip("min 1", d)]), note: "The new Pod must be Ready before the old one goes, so there is no gap. It still does not survive a node failure." });
        f.push({ stage: view(v1, { ...m1, "1,0": x, "1,2": x }, "Peak load 85%", [chip("25% missing", x), chip("overloaded", x)]), note: "It matters under load: a service at 85% in peak time is overloaded in every deploy if 25% of it is missing." });
        f.push({ stage: view({ ...v1, "1,2": "0", "2,2": "0" }, m1, "Set", [chip("maxUnavailable: 0", d)]), note: "<b>Conclusion.</b> Surge rounds up and unavailable rounds down, so small sets feel it most. For user-facing services set <code>maxUnavailable: 0</code>." });
        return f;
    },
};

/* ---- question animations, batch 2 ---- */

VIZ["q-11-startup-budget"] = {
    title: "A 60 s startup budget against a 70 s start",
    legend: [["lg-act", "probing now"], ["lg-done", "succeeded"], ["lg-out", "failed or killed"], ["lg-idle", "not reached"]],
    build() {
        const at = (s) => s / 130;
        const line = (app, probe, items) => {
            const lane = (label, m) => ({ label, marks: m ? [{ at: 0, width: at(m[0]), state: m[1], label: m[2] }] : [] });
            return timelineHTML(340, [lane("app start", app), lane("startup", probe)],
                [{ at: 0, label: "0 s" }, { at: at(60), label: "60 s" }, { at: at(120), label: "120 s" }]) +
                panesHTML(items.map(([title, list]) => ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        };
        const f = [];
        const add = (stage, note) => f.push({ stage, note });
        add(line(null, null, [["Startup probe", [["period: 2 s"], ["failures: 30"]]], ["Java app", [["needs 70 s"]]]]),
            "The Java service needs about 70 seconds to start. Its <code>startupProbe</code> runs every 2 seconds and tolerates 30 failures.");
        add(line(null, null, [["Budget", [["30 × 2 = 60 s", "is-act"]]], ["Java app", [["needs 70 s"]]]]),
            "Do the arithmetic first: the probe allows <b>30 × 2 = 60 seconds</b>. That is 10 seconds less than the app needs.");
        add(line([30, "n-act", "boot"], [30, "n-act", "fails"], [["Liveness probe", [["held back"]]]]),
            "At 30 seconds the app is still starting. Failures are expected now, and the liveness probe waits until the startup probe succeeds.");
        add(line([60, "n-act", "starting"], [60, "n-out", "30 fails"], [["kubelet", [["kills container", "is-out"]]]]),
            "At 60 seconds the 30th failure arrives and the kubelet kills the container. The app was still 10 seconds short.");
        add(line(null, null, [["Events", [["Startup probe failed", "is-out"], ["will be restarted", "is-out"]]], ["Exit code", [["137 or 143", "is-out"]]]]),
            "<code>kubectl describe pod</code> shows <code>Startup probe failed</code>. The exit code is 137 or 143, so the log holds no application error.");
        add(line([60, "n-out", "killed"], [60, "n-out", "again"], [["Next start", [["from 0 s", "is-cmp"], ["not faster", "is-out"]]]]),
            "The next container starts from zero and is no faster. It is killed at 60 seconds again: an endless restart loop with only start-up messages.");
        add(line(null, null, [["New budget", [["failures: 60", "is-act"], ["60 × 2 = 120 s", "is-act"]]]]),
            "Fix: raise <code>failureThreshold</code> to 60. The budget becomes 120 seconds, which leaves a margin for slow days.");
        add(line([70, "n-done", "ready 70 s"], [70, "n-done", "success"], [["Liveness probe", [["starts now", "is-done"]]]]),
            "At 70 seconds the startup probe succeeds once and stops. The liveness probe takes over, and the unused 50 seconds cost nothing.");
        add(line([40, "n-done", "ready"], null, [["Delay 90 s", [["waits until 90", "is-out"], ["50 s unwatched", "is-out"]]]]),
            "Compare <code>initialDelaySeconds: 90</code>. It is a fixed wait: a Pod that starts in 40 seconds is not watched for another 50.");
        add(line(null, null, [["Fixed delay", [["may be too short", "is-out"], ["does not adapt", "is-out"]]], ["Startup probe", [["ends on success", "is-done"], ["adapts", "is-done"]]]]),
            "<b>Conclusion.</b> Size the startup budget, <code>periodSeconds × failureThreshold</code>, above the slowest start. It adapts to each start; a fixed liveness delay does not.");
        return f;
    },
};

VIZ["q-12-refused-services"] = {
    title: "Two Services refuse connections: find both bugs",
    legend: [["lg-act", "checking"], ["lg-done", "ruled out or fixed"], ["lg-out", "the bug"], ["lg-idle", "not checked"]],
    build() {
        const show = (ship, inv) => panesHTML([["shipping", ship], ["invoices", inv]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        const f = [];
        const add = (s, i, note) => f.push({ stage: show(s, i), note });
        const idle = [["Pods 1/1"], ["refused"]];
        add(idle, idle, "Both Services answer <code>Connection refused</code>, and all their Pods are <code>1/1 Running</code>. Readiness is not the problem.");
        const s1 = [["endpoints: <unset>", "is-act"]];
        const i1 = [["2 endpoints :8080", "is-act"]];
        add(s1, i1, "Check the endpoint slices first. <code>shipping</code> has no endpoints at all; <code>invoices</code> has <code>10.42.0.52</code> and <code>10.42.0.63</code> on port 8080.");
        add([["endpoints: <unset>", "is-out"], ["refused at once", "is-out"]], i1,
            "With no endpoints, the node rejects the connection to <code>shipping</code> immediately. The Pods are Ready, so suspect the selector.");
        add([["app: shiping", "is-out"]], i1,
            "Read the selector with <code>kubectl get service shipping</code>. It asks for <code>app: shiping</code>, with one <b>p</b>.");
        add([["app: shiping", "is-out"], ["0 Pods match", "is-out"]], i1,
            "<code>kubectl get pods -l app=shiping</code> returns <code>No resources found</code>. That is bug one: the selector matches nothing.");
        const s2 = [["fix selector", "is-done"], ["gets endpoints", "is-done"]];
        add(s2, [["selector OK", "is-done"], ["refused at Pod", "is-act"]],
            "Correcting the label gives <code>shipping</code> endpoints. <code>invoices</code> already has them, so its connection reaches a Pod and is refused there.");
        add(s2, [["netstat -tln", "is-act"], ["0.0.0.0:8000", "is-act"]],
            "Look inside the Pod with a debug container and <code>netstat -tln</code>. The process listens on port <b>8000</b>.");
        add(s2, [["sends to 8080", "is-out"], ["app on 8000", "is-out"]],
            "Bug two: the Service sends to 8080, where nobody listens. The <code>targetPort</code> is wrong.");
        add(s2, [["9000:8000 works", "is-done"], ["9000:8080 fails", "is-out"]],
            "Prove it by going around the Service with <code>kubectl port-forward</code>: forwarding to 8000 works, forwarding to 8080 fails.");
        add(s2, [["name: http", "is-done"], ["targetPort: http", "is-done"]],
            "Fix it with a named port: call the container port <code>http</code> and use <code>targetPort: http</code>. The number then lives in one place.");
        add([["no endpoints", "is-cmp"], ["check selector", "is-done"]], [["has endpoints", "is-cmp"], ["check port", "is-done"]],
            "<b>Conclusion.</b> The same error has two causes. Look at endpoints first: none means a selector or readiness problem; some means a port or listen-address problem.");
        return f;
    },
};

VIZ["q-13-critical-path"] = {
    title: "Pipeline time: the sum of jobs or the longest path",
    legend: [["lg-act", "running"], ["lg-done", "finished"], ["lg-cmp", "waiting or compared"], ["lg-idle", "not started"]],
    build() {
        const show = (states, lines) => {
            const jobs = [["lint 1m", 0], ["unit 4m", 1], ["build 5m", 2], ["integration 8m", 3]];
            const job = (i) => ({ text: jobs[i][0], cls: states[i] });
            return panesHTML([
                { title: "first", items: [job(0)] },
                { title: "needs lint", items: [job(1), job(2)] },
                { title: "needs build", items: [job(3)] },
            ]) + stackHTML(...lines.map(([l, items]) => rowHTML(l, items)));
        };
        const f = [];
        const add = (s, l, note) => f.push({ stage: show(s, l), note });
        const d = "is-done", a = "is-act", c = "is-cmp";
        add([], [["minute", ["0"]]], "Take four jobs with their dependencies. <code>unit</code> and <code>build</code> need <code>lint</code>; <code>integration</code> needs <code>build</code>.");
        add([a, a, a, a], [["one by one", ["1 + 4 + 5 + 8", { t: "18m", c: a }]]], "Run one after another, the times add up: <b>18 minutes</b>.");
        add([a], [["minute", ["0"]]], "Now run in parallel. A job starts as soon as everything it needs is finished, so only <code>lint</code> can start at minute 0.");
        add([d, a, a], [["minute", ["1"]]], "At minute 1, <code>lint</code> is done. <code>unit</code> and <code>build</code> start side by side.");
        add([d, d, a], [["minute", ["5"]]], "At minute 5, <code>unit</code> finishes after its 4 minutes. <code>build</code> needs one more minute.");
        add([d, d, d, a], [["minute", ["6"]]], "At minute 6, <code>build</code> is done, so <code>integration</code> starts.");
        add([d, d, d, d], [["minute", [{ t: "14", c: d }]], ["saved", ["18m → 14m"]]], "<code>integration</code> ends at minute 14. That is the whole run, 4 minutes less than one by one.");
        add([c, d, c, c], [["longest", ["lint 1", "build 5", "integration 8"]]], "The total is the longest path: 1 + 5 + 8 = 14. Making <code>unit</code> faster would change nothing, because it is not on that path.");
        add([d, d, a, a], [["cache", [{ t: "dependencies", c: a }, { t: "Docker layers", c: a }]]], "Second change: cache dependencies and Docker layers, so <code>build</code> and test jobs stop redoing unchanged work.");
        add([d, d, d, d], [["each push", [{ t: "unit", c: d }, { t: "contract", c: d }]], ["merge queue", [{ t: "browser E2E", c }]]], "Third change: keep fast tests on every push and move slow browser tests to the merge queue or a nightly run. They still run.");
        add([d, d, d, d], [["do", [{ t: "parallel", c: d }, { t: "cache", c: d }, { t: "defer E2E", c: d }]]], "<b>Conclusion.</b> Shorten the longest path: run jobs in parallel, cache repeated work and defer slow end-to-end tests. Coverage stays, only the waiting goes.");
        return f;
    },
};

VIZ["q-14-exit-zero-loop"] = {
    title: "Exit code 0 and still CrashLoopBackOff",
    legend: [["lg-act", "current"], ["lg-done", "healthy or fixed"], ["lg-cmp", "waiting"], ["lg-out", "the problem"]],
    build() {
        const show = (proc, kubelet, status) => panesHTML([["Process", proc], ["kubelet", kubelet], ["STATUS", status]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        const f = [];
        const add = (p, k, s, note) => f.push({ stage: show(p, k, s), note });
        add([["command: true"]], [["policy: Always", "is-act"]], [["Pending"]], "A Deployment runs the command <code>true</code>, which ends at once. A Deployment always has <code>restartPolicy: Always</code>: it wants a process that never ends.");
        add([["running", "is-act"]], [["starts it", "is-act"]], [["Running", "is-act"]], "The kubelet starts the container and the program runs normally.");
        add([["exit 0", "is-done"]], [["sees an exit", "is-act"]], [["Completed", "is-done"]], "The program finishes with <b>exit code 0</b>. By its own measure it succeeded.");
        add([["running", "is-act"]], [["restarts it", "is-act"]], [["restarts: 1", "is-act"]], "The process ended, so the kubelet starts it again. The exit code does not change that decision.");
        add([["exit 0", "is-done"]], [["waits a bit", "is-cmp"]], [["CrashLoopBackOff", "is-out"]], "It ends again. After repeated exits the kubelet waits before the next try, and the status reads <code>CrashLoopBackOff</code>.");
        add([["exit 0", "is-done"]], [["waits longer", "is-cmp"]], [["restarts: 3", "is-out"]], "Each round the wait grows. <code>CrashLoopBackOff</code> means <b>keeps exiting</b>, not keeps failing.");
        add([["script ends", "is-out"], ["server in &", "is-out"], ["shell, no input", "is-out"]], [["restarts it", "is-cmp"]], [["CrashLoopBackOff", "is-out"]], "Real causes look alike: a migration script that finishes, a server started in the background, or an interactive shell as <code>CMD</code>.");
        add([["0: finished", "is-act"], ["1: app error"], ["137: killed"], ["127: no command"]], [["read code", "is-act"]], [["Last State"]], "Read the exit code in <code>describe</code>. Here it is 0 with reason <code>Completed</code>, so the process thinks it is finished.");
        add([["work that ends", "is-cmp"]], [["Job / CronJob", "is-done"]], [["Completed", "is-done"]], "Fix one: if the work is supposed to end, run it as a <code>Job</code> or <code>CronJob</code> instead of a Deployment.");
        add([["server", "is-cmp"], ["foreground", "is-done"]], [["no restarts", "is-done"]], [["Running", "is-done"]], "Fix two: if it is a server, start it in the foreground, for example <code>nginx</code> with <code>daemon off;</code>. The main process then stays alive.");
        add([["ends = restart", "is-cmp"]], [["Job if it ends", "is-done"]], [["stay up if not", "is-done"]], "<b>Conclusion.</b> A Deployment restarts any process that exits, even successfully. Keep the server as the main process, or use a Job for work that ends.");
        return f;
    },
};

VIZ["q-15-silent-queue"] = {
    title: "Green request metrics, missing e-mails",
    legend: [["lg-act", "working or checking"], ["lg-done", "healthy"], ["lg-cmp", "waiting"], ["lg-out", "broken"]],
    build() {
        const show = (req, queue, worker, extra) => panesHTML([["POST /checkout", req], ["Queue", queue], ["E-mail worker", worker], ["Watch", extra]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        const f = [];
        const add = (r, q, w, x, note) => f.push({ stage: show(r, q, w, x), note });
        const ok = [["200, fast", "is-done"]];
        add(ok, [["empty"]], [["idle"]], [["errors 0.0%", "is-done"]], "The dashboard shows an error rate of 0.0% and normal rate and latency, yet support has twenty tickets about missing confirmation e-mails.");
        add(ok, [["1 message", "is-act"]], [["idle"]], [["RED: green", "is-done"]], "<code>POST /checkout</code> takes the payment, puts an e-mail job on the queue and answers 200. The request is now over.");
        add(ok, [["1 message", "is-cmp"]], [["fails", "is-out"]], [["RED: green", "is-done"]], "The worker sends the e-mail later and fails. It is not part of any HTTP request, so no RED number moves.");
        add(ok, [["backing up", "is-out"]], [["stuck", "is-out"]], [["RED: green", "is-done"]], "New orders keep succeeding and their messages pile up. Customers see the problem; the request metrics cannot.");
        add(ok, [["oldest: aging", "is-out"]], [["stuck", "is-out"]], [["queue age", "is-act"]], "Look at the queue now: its length and, better, the <b>age of the oldest message</b>. A growing age means the worker is stuck or too slow.");
        add(ok, [["order id", "is-act"]], [["read logs", "is-act"]], [["from a ticket"]], "Then search the worker's logs for the order id from a support ticket to find why sending fails.");
        add(ok, [["age", "is-cmp"]], [["sent / s", "is-act"], ["failed", "is-act"], ["time to done", "is-act"]], [["per worker"]], "Add for every queue worker: messages processed per second, messages failed, and time from written to done.");
        add(ok, [["age > 300 s", "is-out"]], [["stuck", "is-out"]], [["for 5m", "is-act"], ["page", "is-act"]], "Alert on the age, which is what the customer feels: oldest message more than 300 seconds old, for 5 minutes, pages someone.");
        add(ok, [["age"]], [["processing"]], [["orders_paid", "is-cmp"], ["confirms_sent", "is-cmp"]], "Also measure the business event itself. <code>orders_paid</code> and <code>confirmations_sent</code> should run in parallel; a growing gap reveals the bug.");
        add(ok, [["draining", "is-done"]], [["sending", "is-done"]], [["gap closes", "is-done"]], "Once the worker is fixed, the oldest age falls and the two business counters come together again.");
        add([["RED: requests", "is-done"]], [["message age", "is-done"]], [["own metrics", "is-done"]], [["business count", "is-done"]], "<b>Conclusion.</b> RED covers only requests. Give background work its own metrics, alert on the oldest message's age, and count the business outcome.");
        return f;
    },
};

VIZ["q-17-deleted-open-file"] = {
    title: "Disk full, but du finds only 40 GB",
    legend: [["lg-act", "checking"], ["lg-done", "freed or healthy"], ["lg-cmp", "hidden from du"], ["lg-out", "problem"]],
    build() {
        const show = (name, data, holder, df, du) => panesHTML([["File name", name], ["Data", data], ["Process", holder]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) }))) +
            stackHTML(rowHTML("df", [df]), rowHTML("du", [du]));
        const f = [];
        const add = (n, d, h, df, du, note) => f.push({ stage: show(n, d, h, df, du), note });
        const full = { t: "100% of 100 GB", c: "is-out" };
        add([["app.log", "is-act"]], [["60 GB"]], [["has it open"]], full, "100 GB", "Before the delete: a process writes a huge log and keeps it open. The disk of 100 GB is full.");
        add([["removed by rm", "is-act"]], [["60 GB"]], [["has it open"]], full, "not run", "Someone runs <code>rm</code> on the log. That removes the file's <b>name</b>.");
        add([["no name"]], [["60 GB stays", "is-cmp"]], [["holds fd", "is-act"]], full, "not run", "The data stays as long as a process holds the file open through a file descriptor. Nothing is freed.");
        add([["no name"]], [["60 GB hidden", "is-cmp"]], [["holds fd"]], full, { t: "40 GB", c: "is-act" }, "<code>du</code> walks through file names, so it cannot see this file and counts only 40 GB.");
        add([["no name"]], [["60 GB hidden", "is-cmp"]], [["holds fd"]], { t: "counts blocks: 100%", c: "is-act" }, "40 GB", "<code>df</code> asks the file system how many blocks are in use, so it still counts the 60 GB. That explains the gap.");
        add([["(deleted)", "is-act"]], [["60 GB", "is-cmp"]], [["PID found", "is-act"]], full, "40 GB", "Find the holder: run <code>lsof +L1</code>, or look for <code>(deleted)</code> in <code>/proc/&lt;pid&gt;/fd</code>.");
        add([["(deleted)"]], [["empty via fd", "is-act"]], [["keeps running", "is-done"]], full, "40 GB", "If a restart must wait, empty the file through the descriptor: <code>: &gt; /proc/&lt;pid&gt;/fd/&lt;n&gt;</code>. A restart of the process also works.");
        add([["(deleted)"]], [["0 GB", "is-done"]], [["keeps running", "is-done"]], { t: "40 GB used", c: "is-done" }, { t: "40 GB", c: "is-done" }, "The 60 GB are free again without a reboot, and <code>df</code> now agrees with <code>du</code>.");
        add([["rotate + reopen", "is-done"]], [["stays small", "is-done"]], [["or log stdout", "is-done"]], { t: "40 GB used", c: "is-done" }, "40 GB", "Prevent it: rotate logs with a tool that tells the process to reopen its file, or log to stdout.");
        add([["rm: name only", "is-cmp"]], [["freed at close", "is-done"]], [["lsof +L1", "is-act"]], "blocks", "names", "<b>Conclusion.</b> <code>rm</code> removes a name, not open data. When <code>df</code> and <code>du</code> disagree, look for deleted files that a process still holds, then empty or restart.");
        return f;
    },
};

VIZ["q-18-whiteout-layers"] = {
    title: "Deleting in a later layer hides bytes, not removes them",
    legend: [["lg-act", "being added"], ["lg-done", "visible"], ["lg-out", "hidden but shipped"], ["lg-cmp", "whiteout"]],
    build() {
        const show = (layers, visible, shipped) => panesHTML([{ title: "Layers (top to bottom)", stack: true, empty: "no layers", items: layers.map(([text, cls]) => ({ text, cls })) }]) +
            stackHTML(rowHTML("visible", [visible]), rowHTML("shipped", [shipped]));
        const f = [];
        const add = (l, v, s, note) => f.push({ stage: show(l, v, s), note });
        add([["base 80 MB", "is-done"]], "80 MB", "80 MB", "The image starts with an 80 MB base layer. It is read-only.");
        add([["archive 200 MB", "is-act"], ["base 80 MB", "is-done"]], "280 MB", "280 MB", "A <code>RUN</code> step downloads 200 MB. When the step ends, the files are committed in a new layer.");
        add([["archive 200 MB", "is-done"], ["base 80 MB", "is-done"]], "280 MB", "280 MB", "That layer is now read-only. No later step can change what it contains.");
        add([["new RUN: rm -rf", "is-act"], ["archive 200 MB", "is-done"], ["base 80 MB", "is-done"]], "280 MB", "280 MB", "A new <code>RUN</code> step deletes the files. It can write only into its own new upper layer.");
        add([["whiteout ~0 MB", "is-cmp"], ["archive 200 MB", "is-done"], ["base 80 MB", "is-done"]], "280 MB", "280 MB", "OverlayFS records the delete as a tiny <b>whiteout</b> entry, a 0/0 character device, in the upper layer.");
        add([["whiteout ~0 MB", "is-cmp"], ["archive 200 MB", "is-out"], ["base 80 MB", "is-done"]], { t: "80 MB", c: "is-done" }, "280 MB", "In the merged view the whiteout hides the files below, so the container sees only 80 MB.");
        add([["whiteout ~0 MB", "is-cmp"], ["archive 200 MB", "is-out"], ["base 80 MB", "is-done"]], { t: "80 MB", c: "is-done" }, { t: "280 MB", c: "is-out" }, "The 200 MB are still in the lower layer and are pushed and pulled: 80 + 200 + 0 = <b>280 MB</b> shipped.");
        add([["one RUN step", "is-act"], ["base 80 MB", "is-done"]], "80 MB", "80 MB", "Fix: download, use and delete inside the <b>same</b> <code>RUN</code> step. The layer is committed only after the delete.");
        add([["step result ~0 MB", "is-done"], ["base 80 MB", "is-done"]], { t: "80 MB", c: "is-done" }, { t: "80 MB", c: "is-done" }, "<b>Conclusion.</b> Each <code>RUN</code> freezes a layer. A later delete only hides files, so remove temporary data in the step that created it.");
        return f;
    },
};

VIZ["q-19-pull-rate-limit"] = {
    title: "Why only the new nodes hit 429",
    legend: [["lg-act", "pulling or changing"], ["lg-done", "running"], ["lg-cmp", "shared limit"], ["lg-out", "blocked"]],
    build() {
        const show = (old, neu, reg) => panesHTML([["Old nodes", old], ["12 new nodes", neu], ["Registry", reg]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        const f = [];
        const add = (o, n, r, note) => f.push({ stage: show(o, n, r), note });
        const old = [["image on disk", "is-done"], ["Pods run", "is-done"]];
        add(old, [["not yet added"]], [["100 pulls / 6 h", "is-cmp"]], "Monday 09:00. Old nodes already have the images on disk. Unauthenticated pulls from Docker Hub are limited to 100 per 6 hours.");
        add(old, [["empty disks", "is-act"]], [["100 pulls / 6 h", "is-cmp"]], "The autoscaler adds twelve nodes. Their disks are empty, so they must download everything.");
        add(old, [["all images", "is-act"], ["DaemonSets too", "is-act"]], [["many pulls", "is-act"]], "All twelve pull at the same time, application images and DaemonSet images alike.");
        add(old, [["one shared IP", "is-cmp"], ["no login", "is-cmp"]], [["counted per IP", "is-cmp"]], "They have no login, so the registry counts all pulls against one shared IP address.");
        add(old, [["ImagePullBackOff", "is-out"]], [["429 refused", "is-out"]], "The limit is used up. Further pulls get <code>429 Too Many Requests</code> and the Pods on new nodes hang.");
        add(old, [["add pull secret", "is-act"]], [["counts account", "is-act"]], "End the incident: add an <code>imagePullSecret</code> for an account. The limit then counts per account instead of per address.");
        add(old, [["Pods run", "is-done"]], [["pulls accepted", "is-done"]], "The retries now succeed. If the image is also in your own registry, pointing the Deployment there works too.");
        add(old, [["pull via cache", "is-act"]], [["own registry", "is-act"]], "Make it impossible: production never pulls from Docker Hub directly, only through your own registry or a pull-through cache.");
        add(old, [["from own cache", "is-done"]], [["Hub down? OK", "is-done"]], "A scale-up no longer spends Docker Hub quota, and images stay available when Docker Hub is down.");
        add(old, [["from own cache", "is-done"]], [["check remaining", "is-act"]], "Notice earlier: the registry sends <code>ratelimit-remaining</code> in a response header, for example 76 of 100. Check it in CI.");
        add([["cached image", "is-cmp"]], [["must pull", "is-cmp"]], [["own registry", "is-done"]], "<b>Conclusion.</b> A missing login stays hidden until new nodes pull everything at once. Authenticate pulls and serve production images from your own registry or cache.");
        return f;
    },
};

VIZ["q-20-localhost-call"] = {
    title: "gateway calls localhost and finds only itself",
    legend: [["lg-act", "sending"], ["lg-done", "answered"], ["lg-cmp", "listening"], ["lg-out", "refused"]],
    build() {
        const show = (gw, orders, via) => panesHTML([["gateway container", gw], ["Network", via], ["orders container", orders]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        const f = [];
        const add = (g, o, v, note) => f.push({ stage: show(g, o, v), note });
        const lis = [[":8000 listening", "is-cmp"]];
        add([["app"]], lis, [["Compose net"]], "Compose runs <code>gateway</code> and <code>orders</code> in separate containers. <code>orders</code> listens on port 8000.");
        add([["own namespace", "is-act"]], [["own namespace", "is-act"]], [["Compose net"]], "Each container has its own network namespace, with its own <code>127.0.0.1</code>.");
        add([["URL: localhost", "is-act"]], lis, [["Compose net"]], "<code>gateway</code> is configured to call <code>localhost:8000</code>.");
        add([["127.0.0.1:8000", "is-act"]], lis, [["not used"]], "<code>localhost</code> resolves to <code>127.0.0.1</code>, so the request loops back inside <code>gateway</code> and never leaves it.");
        add([["ECONNREFUSED", "is-out"]], lis, [["not used"]], "Nothing in <code>gateway</code> listens on 8000, so the connection is refused. Exposing port 8000 on <code>orders</code> does not help.");
        add([["URL: orders:8000", "is-act"]], lis, [["Compose net"]], "Fix the URL: call the service by its name, <code>http://orders:8000</code>.");
        add([["asks: orders?", "is-act"]], lis, [["Compose DNS", "is-act"]], "Compose's built-in DNS server turns the name <code>orders</code> into the address of the <code>orders</code> container.");
        add([["request sent", "is-act"]], [["receives", "is-act"]], [["to orders:8000", "is-act"]], "The request now crosses the Compose network and reaches the process that is listening.");
        add([["response", "is-done"]], [["answers", "is-done"]], [["connected", "is-done"]], "<code>orders</code> answers and the error is gone.");
        add([["check at start", "is-act"], ["no localhost", "is-done"]], lis, [["Compose DNS"]], "Guard it: at start-up, reject a URL that points to <code>localhost</code> inside a container, with a clear message.");
        add([["localhost = me", "is-cmp"]], [["name = peer", "is-done"]], [["DNS by name", "is-done"]], "<b>Conclusion.</b> Inside a container, <code>localhost</code> is that container. Call another service by its service name.");
        return f;
    },
};

VIZ["q-21-numeric-user"] = {
    title: "runAsNonRoot needs a numeric user",
    legend: [["lg-act", "checking"], ["lg-done", "proven or fixed"], ["lg-cmp", "unknown"], ["lg-out", "refused"]],
    build() {
        const show = (img, kube, pod) => panesHTML([["Image config", img], ["kubelet check", kube], ["Pod", pod]].map(([title, list]) =>
            ({ title, items: list.map(([text, cls]) => ({ text, cls })) })));
        const f = [];
        const add = (i, k, p, note) => f.push({ stage: show(i, k, p), note });
        const rule = ["runAsNonRoot", "is-act"];
        add([["USER node"]], [["not started"]], [["runAsNonRoot"]], "The Dockerfile ends with <code>USER node</code> and the Deployment now sets <code>runAsNonRoot: true</code>.");
        add([["USER node"]], [["UID not 0?", "is-act"]], [rule], "Before it starts the container, the kubelet must prove that the user is not UID 0.");
        add([["user: node", "is-act"]], [["finds a name", "is-cmp"]], [rule], "It reads the user from the image configuration and finds a name, <code>node</code>, not a number.");
        add([["/etc/passwd", "is-cmp"]], [["does not read", "is-cmp"]], [rule], "It will not open <code>/etc/passwd</code> in the image. The image controls that file and could map <code>node</code> to 0.");
        add([["user: node", "is-cmp"]], [["cannot verify", "is-out"]], [["ConfigError", "is-out"]], "So it refuses, although the user is not root. The Pod is stuck in <code>CreateContainerConfigError</code>.");
        add([["id node", "is-act"], ["uid=1000", "is-act"]], [["cannot verify", "is-out"]], [["ConfigError", "is-out"]], "Find the number: <code>docker run --rm node:26-alpine id node</code> shows <code>uid=1000</code>.");
        add([["USER 1000", "is-done"]], [["reads 1000", "is-act"]], [["or runAsUser", "is-done"]], "Smallest fix: write <code>USER 1000</code> in the Dockerfile, or set <code>runAsUser: 1000</code> in the <code>securityContext</code>.");
        add([["USER 1000", "is-done"]], [["1000 is not 0", "is-done"]], [["starts", "is-done"]], "The kubelet can now compare numbers: 1000 is not 0, so the container starts.");
        add([["root-only files?", "is-out"]], [["passed", "is-done"]], [["read may fail", "is-out"]], "Check files too: with a new UID, the app may be unable to read files copied as root with tight permissions.");
        add([["--chown=1000:1000", "is-done"]], [["passed", "is-done"]], [["reads files", "is-done"]], "<code>COPY --chown=1000:1000</code> gives those files to the user that runs the app.");
        add([["numeric UID", "is-done"]], [["can verify", "is-done"]], [["keep the rule", "is-done"]], "<b>Conclusion.</b> Keep <code>runAsNonRoot</code> and give the user as a number. The kubelet cannot prove that a user name is not root.");
        return f;
    },
};

/* ---- question animations, batch 3 ---- */

VIZ["q-22-sigkill-137"] = {
    title: "Stuck in Terminating: 30 seconds, then exit code 137",
    legend: [["lg-act", "working now"], ["lg-cmp", "waiting"], ["lg-done", "safe"], ["lg-out", "failed"]],
    build() {
        const draw = (api, kubelet, pid, clock, sig = "e-idle", cap = "") => {
            let s = boxHTML(20, 16, 150, 40, "API server", api);
            s += boxHTML(190, 16, 150, 40, "kubelet", kubelet);
            s += arrowHTML(265, 58, 265, 104, sig);
            s += boxHTML(190, 108, 150, 44, pid[0], pid[1]);
            s += boxHTML(20, 108, 150, 44, clock[0], clock[1]);
            if (cap) s += capHTML(180, 180, cap);
            return svgHTML(360, 196, s);
        };
        const f = [];
        f.push({ stage: draw("n-idle", "n-idle", ["PID 1 running", "n-idle"], ["grace 30 s", "n-idle"]), note: "The Pod runs one container. <code>terminationGracePeriodSeconds</code> is 30. Every deploy removes this Pod." });
        f.push({ stage: draw("n-act", "n-idle", ["PID 1 running", "n-idle"], ["t = 0 s", "n-act"], "e-idle", "deletionTimestamp set"), note: "At t=0s Kubernetes sets <code>deletionTimestamp</code>. The Pod now shows as <b>Terminating</b>." });
        f.push({ stage: draw("n-done", "n-act", ["PID 1 running", "n-idle"], ["t = 0 s", "n-act"], "e-act", "SIGTERM"), note: "<code>SIGTERM</code> is sent to <b>PID 1</b> in the container. This is the polite request to stop." });
        f.push({ stage: draw("n-done", "n-cmp", ["/bin/sh?", "n-act"], ["t = 0 s", "n-act"], "e-done", "cause 1: shell-form CMD"), note: "First possible cause: a shell-form <code>CMD</code> makes PID 1 <code>/bin/sh</code>, which ignores <code>SIGTERM</code>. The app never hears it." });
        f.push({ stage: draw("n-done", "n-cmp", ["app, no handler", "n-act"], ["t = 0 s", "n-act"], "e-done", "cause 2: no handler, or it hangs"), note: "Other possible cause: the app is PID 1 but has no <code>SIGTERM</code> handler, or its handler hangs on an idle database connection." });
        f.push({ stage: draw("n-done", "n-cmp", ["still running", "n-cmp"], ["waiting...", "n-cmp"], "e-done", "Pod stays Terminating"), note: "Nothing exits. The kubelet waits out the grace period, so the Pod sits in <b>Terminating</b>." });
        f.push({ stage: draw("n-done", "n-act", ["SIGKILL", "n-out"], ["t = 30 s", "n-out"], "e-act", "grace period is over"), note: "At t=30s the kubelet gives up and sends <code>SIGKILL</code>. A process cannot catch or ignore it." });
        f.push({ stage: draw("n-done", "n-done", ["exit 137", "n-out"], ["t = 30 s", "n-out"], "e-done", "137 = 128 + 9 (SIGKILL)"), note: "The container ends with exit code <b>137</b>. Open requests and connections are cut off." });
        f.push({ stage: panesHTML([{ title: "Budget: grace 30 s", items: [{ text: "preStop: 5 s", cls: "is-cmp" }, { text: "longest request: 60 s", cls: "is-out" }, { text: "close pools: 2 s", cls: "is-cmp" }, { text: "67 s of 30 s: cut off", cls: "is-out" }] }]), note: "A handler alone may not be enough. Everything must fit in the grace period: 5 + 60 + 2 = 67s does not fit in 30s." });
        f.push({ stage: panesHTML([{ title: "Budget: grace 35 s", items: [{ text: "preStop: 5 s", cls: "is-done" }, { text: "longest request: 18 s", cls: "is-done" }, { text: "close pools: 2 s", cls: "is-done" }, { text: "25 s of 35 s: safe", cls: "is-done" }] }]), note: "With requests of 18s and a grace period of 35s, the total is 25s. The process can finish before <code>SIGKILL</code>." });
        f.push({ stage: panesHTML([{ title: "Fix checklist", items: [{ text: "app receives SIGTERM", cls: "is-done" }, { text: "handler closes connections", cls: "is-done" }, { text: "work fits the grace period", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Exit 137 here means the process never finished after <code>SIGTERM</code>. Make sure the app gets the signal, handles it, and finishes inside the grace period." });
        return f;
    },
};

VIZ["q-23-job-sidecar"] = {
    title: "A log shipper that keeps a nightly Job from completing",
    legend: [["lg-act", "running"], ["lg-done", "finished"], ["lg-out", "stuck or skipped"], ["lg-idle", "not started"]],
    build() {
        const draw = (boxes, job, next) => {
            let s = bandHTML(10, 8, 340, 100, "Pod of the Job");
            s += boxHTML(24, 40, 150, 44, boxes[0][0], boxes[0][1]);
            s += boxHTML(186, 40, 150, 44, boxes[1][0], boxes[1][1]);
            s += arrowHTML(180, 112, 180, 134, "e-idle");
            s += boxHTML(24, 138, 150, 44, job[0], job[1]);
            s += boxHTML(186, 138, 150, 44, next[0], next[1]);
            return svgHTML(360, 196, s);
        };
        const f = [];
        f.push({ stage: draw([["invoices", "n-act"], ["log shipper", "n-act"]], ["Job active", "n-act"], ["Forbid", "n-idle"]), note: "The Pod now has two normal containers: the invoice job and the new log shipper. <code>concurrencyPolicy</code> is <code>Forbid</code>." });
        f.push({ stage: draw([["exit after 4 min", "n-done"], ["log shipper", "n-act"]], ["Job active", "n-act"], ["Forbid", "n-idle"]), note: "After four minutes the invoice container ends. The shipper keeps running, because it is built to run forever." });
        f.push({ stage: draw([["1/2 done", "n-done"], ["never exits", "n-out"]], ["Job not done", "n-out"], ["no alert", "n-cmp"]), note: "A Job is finished only when <b>all normal containers</b> have ended. The Pod shows <code>1/2 NotReady</code>. Nothing failed, so nothing alerted." });
        f.push({ stage: draw([["1/2 done", "n-done"], ["never exits", "n-out"]], ["still active", "n-out"], ["night 2 skipped", "n-out"]), note: "The next night comes. The old Job is still active, so <code>Forbid</code> does what it says and skips the new run." });
        f.push({ stage: draw([["1/2 done", "n-done"], ["never exits", "n-out"]], ["still active", "n-out"], ["6 days skipped", "n-out"]), note: "This repeats every night. No new run has started for six days." });
        f.push({ stage: panesHTML([{ title: "The fix", items: [{ text: "initContainers:", cls: "is-act" }, { text: "- name: log shipper", cls: "is-act" }, { text: "  restartPolicy: Always", cls: "is-act" }] }]), note: "The modern fix is a <b>native sidecar</b>: move the shipper to <code>initContainers</code> and give it <code>restartPolicy: Always</code>." });
        f.push({ stage: draw([["invoices", "n-act"], ["sidecar", "n-act"]], ["Job active", "n-act"], ["new run", "n-act"]), note: "With the fix, a run starts. The sidecar ships logs while the invoice container works." });
        f.push({ stage: draw([["exit 0", "n-done"], ["sidecar", "n-cmp"]], ["Job active", "n-act"], ["new run", "n-act"]), note: "The main container ends. A sidecar does not count towards completion, so Kubernetes now stops it." });
        f.push({ stage: draw([["completed", "n-done"], ["stopped", "n-done"]], ["Job complete", "n-done"], ["next night runs", "n-done"]), note: "The Pod shows <code>0/2 Completed</code> and the Job is <code>1/1</code>. The next night is no longer blocked." });
        f.push({ stage: panesHTML([{ title: "Safety nets", items: [{ text: "activeDeadlineSeconds", cls: "is-done" }, { text: "alert: last success too old", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Run helpers as native sidecars. Always set <code>activeDeadlineSeconds</code>, and alert on a missing success, not only on failures." });
        return f;
    },
};

VIZ["q-24-egress-dns"] = {
    title: "An egress policy that forgets DNS",
    legend: [["lg-act", "in use"], ["lg-done", "allowed"], ["lg-out", "blocked"], ["lg-idle", "not used"]],
    build() {
        const draw = (pod, pg, dns, ext, e1 = "e-idle", e2 = "e-idle", e3 = "e-idle") => {
            let s = boxHTML(105, 12, 150, 44, "API Pod", pod);
            s += arrowHTML(125, 58, 62, 122, e1);
            s += arrowHTML(180, 58, 180, 122, e2);
            s += arrowHTML(235, 58, 298, 122, e3);
            s += boxHTML(8, 126, 108, 44, "Postgres", pg);
            s += boxHTML(126, 126, 108, 44, "CoreDNS", dns, "port 53");
            s += boxHTML(244, 126, 108, 44, "Stripe API", ext);
            return svgHTML(360, 196, s);
        };
        const f = [];
        f.push({ stage: draw("n-idle", "n-idle", "n-idle", "n-idle"), note: "The API Pods talk to Postgres and also call outside services such as <code>api.stripe.com</code>. No egress policy yet." });
        f.push({ stage: draw("n-act", "n-done", "n-idle", "n-idle", "e-done"), note: "You add an egress <code>NetworkPolicy</code> that allows <b>only Postgres</b>. Database traffic still works." });
        f.push({ stage: draw("n-act", "n-done", "n-act", "n-idle", "e-idle", "e-act"), note: "An HTTP call starts. Before it can connect, the Pod must ask CoreDNS in <code>kube-system</code> for the address." });
        f.push({ stage: draw("n-out", "n-done", "n-out", "n-idle", "e-idle", "e-idle"), note: "The policy also blocks UDP and TCP port <code>53</code>. The question never reaches CoreDNS." });
        f.push({ stage: draw("n-out", "n-done", "n-out", "n-out", "e-idle", "e-idle"), note: "The call fails with <code>Could not resolve host</code>. Internal names fail the same way. A plain IP call works only if the policy allows that IP." });
        f.push({ stage: draw("n-act", "n-done", "n-done", "n-idle", "e-done", "e-done"), note: "Add an egress rule to the <code>kube-dns</code> Pods in <code>kube-system</code>, for both <code>UDP 53</code> and <code>TCP 53</code>." });
        f.push({ stage: codeHTML(["api.stripe.com.prod.svc.cluster.local", "api.stripe.com.svc.cluster.local", "api.stripe.com.cluster.local", "api.stripe.com"], { 0: "is-act" }), note: "DNS works again. <code>api.stripe.com</code> has 2 dots, fewer than <code>ndots</code> 5, so a search domain is tried first." });
        f.push({ stage: codeHTML(["api.stripe.com.prod.svc.cluster.local", "api.stripe.com.svc.cluster.local", "api.stripe.com.cluster.local", "api.stripe.com"], { 0: "is-out", 1: "is-out", 2: "is-out", 3: "is-done" }), note: "The three cluster names do not exist. The fourth lookup, the real name, succeeds." });
        f.push({ stage: draw("n-act", "n-done", "n-done", "n-cmp", "e-done", "e-done", "e-idle"), note: "Resolving is not connecting. The external call also needs its own egress rule, because this policy still lists only Postgres and DNS." });
        f.push({ stage: draw("n-done", "n-done", "n-done", "n-done", "e-done", "e-done", "e-done"), note: "<b>Conclusion.</b> An egress policy blocks everything it does not list. Allow DNS on port 53 (UDP and TCP) first, then each destination the Pods really need." });
        return f;
    },
};

VIZ["q-25-drain-pdb"] = {
    title: "kubectl drain against a budget that allows 0 disruptions",
    legend: [["lg-act", "being changed"], ["lg-done", "Ready"], ["lg-out", "refused"], ["lg-idle", "empty"]],
    build() {
        const draw = (a, b, c, budget, drain) => {
            let s = bandHTML(8, 8, 110, 120, "node 1 (drain)");
            s += bandHTML(125, 8, 227, 120, "other nodes");
            s += boxHTML(18, 52, 90, 40, a[0], a[1]);
            s += boxHTML(138, 52, 96, 40, b[0], b[1]);
            s += boxHTML(244, 52, 96, 40, c[0], c[1]);
            s += boxHTML(20, 142, 155, 40, budget[0], budget[1]);
            s += boxHTML(185, 142, 155, 40, drain[0], drain[1]);
            return svgHTML(360, 196, s);
        };
        const A = ["pod 1", "n-done"], B = ["pod 2", "n-done"], none = ["no pod", "n-idle"];
        const f = [];
        f.push({ stage: draw(A, B, none, ["minAvailable: 2", "n-cmp"], ["upgrade due", "n-idle"]), note: "The Deployment has 2 replicas, both healthy. Its PDB says <code>minAvailable: 2</code>. The platform team wants to upgrade the nodes." });
        f.push({ stage: draw(A, B, none, ["allowed: 0", "n-out"], ["upgrade due", "n-idle"]), note: "The arithmetic: 2 healthy Pods minus <code>minAvailable</code> 2 leaves <b>0 allowed disruptions</b>." });
        f.push({ stage: draw(["pod 1", "n-act"], B, none, ["allowed: 0", "n-out"], ["drain: evict", "n-act"]), note: "<code>kubectl drain</code> asks to evict the Pod on node 1." });
        f.push({ stage: draw(A, B, none, ["allowed: 0", "n-out"], ["refused", "n-out"]), note: "The eviction would violate the budget, so it is refused. Without an eviction no new Pod appears elsewhere, so it is refused forever." });
        f.push({ stage: draw(A, B, ["starting", "n-act"], ["allowed: 0", "n-out"], ["waiting", "n-cmp"]), note: "Fix without risk: <code>kubectl scale --replicas=3</code> (with an HPA, raise <code>minReplicas</code>). A third Pod starts, but it does not count until Ready." });
        f.push({ stage: draw(A, B, ["pod 3", "n-done"], ["allowed: 1", "n-done"], ["retrying", "n-act"]), note: "The third Pod is Ready: 3 minus 2 leaves <b>1 allowed disruption</b>." });
        f.push({ stage: draw(["evicted", "n-act"], B, ["pod 3", "n-done"], ["allowed: 0", "n-cmp"], ["drain goes on", "n-done"]), note: "The eviction is accepted. Two healthy Pods remain, so users are still protected and the drain continues." });
        f.push({ stage: draw(none, B, ["pod 3", "n-done"], ["maxUnavailable: 1", "n-done"], ["drained", "n-done"]), note: "For good, write <code>maxUnavailable: 1</code> in the PDB. It stays correct when the replica count changes." });
        f.push({ stage: panesHTML([{ title: "Not a solution", items: [{ text: "drain --disable-eviction", cls: "is-out" }, { text: "delete Pods by hand", cls: "is-out" }] }]), note: "Both of these go around the budget, which exists to protect users." });
        f.push({ stage: panesHTML([{ title: "The mistake", items: [{ text: "in the PDB", cls: "is-out" }, { text: "not in the drain", cls: "is-done" }] }]), note: "<b>Conclusion.</b> <code>minAvailable</code> equal to the replica count means never touch this service. Add a spare replica now, and use <code>maxUnavailable: 1</code> from then on." });
        return f;
    },
};

VIZ["q-26-retry-charges"] = {
    title: "Timeout budgets and double charges",
    legend: [["lg-act", "working now"], ["lg-cmp", "waiting"], ["lg-done", "succeeded"], ["lg-out", "failed or harmful"]],
    build() {
        const draw = (web, ord, pay, clock, state = "n-cmp", e1 = "e-idle", e2 = "e-idle") => {
            let s = boxHTML(80, 8, 200, 38, web[0], web[1]);
            s += arrowHTML(180, 48, 180, 72, e1);
            s += boxHTML(80, 76, 200, 38, ord[0], ord[1]);
            s += arrowHTML(180, 116, 180, 140, e2);
            s += boxHTML(80, 144, 200, 38, pay[0], pay[1]);
            s += boxHTML(292, 76, 62, 38, clock, state);
            return svgHTML(360, 196, s);
        };
        const f = [];
        f.push({ stage: draw(["web: waits 2 s", "n-idle"], ["orders: 3 x 1 s", "n-idle"], ["payments: slow", "n-cmp"], "0 s", "n-idle"), note: "<code>web</code> gives up after 2s. <code>orders</code> calls <code>payments</code> with a 1s timeout and up to 3 attempts. Payments is slow." });
        f.push({ stage: draw(["web waiting", "n-cmp"], ["attempt 1", "n-act"], ["charging...", "n-act"], "0 s", "n-act", "e-act", "e-act"), note: "The customer presses buy. <code>orders</code> starts attempt 1." });
        f.push({ stage: draw(["web waiting", "n-cmp"], ["attempt 2", "n-act"], ["still slow", "n-cmp"], "1 s", "n-act", "e-act", "e-act"), note: "After 1s attempt 1 times out. The retry puts more load on a service that is already slow." });
        f.push({ stage: draw(["web: error", "n-out"], ["attempt 3", "n-act"], ["still slow", "n-cmp"], "2 s", "n-out", "e-idle", "e-act"), note: "At 2s <code>web</code> gives up and shows an error. <code>orders</code> keeps going, but nobody is listening. Mistake 1: inner budget of 3s, outer budget of 2s." });
        f.push({ stage: draw(["web: error", "n-out"], ["attempt 3", "n-done"], ["charged", "n-done"], "< 3 s", "n-cmp", "e-idle", "e-done"), note: "Attempt 3 can still succeed. The customer is charged, but sees an error." });
        f.push({ stage: draw(["click again", "n-act"], ["new order", "n-act"], ["charged twice", "n-out"], "later", "n-cmp", "e-act", "e-act"), note: "The customer presses buy again. For the server this is a new order, so it charges again. Mistake 2: no idempotency key." });
        f.push({ stage: draw(["key: per checkout", "n-done"], ["same key sent", "n-done"], ["stores key+result", "n-done"], "fix 1", "n-done", "e-done", "e-done"), note: "Fix the double charge: the browser makes one <code>Idempotency-Key</code> per checkout. <code>orders</code> sends it on each attempt, and payments stores it with the result." });
        f.push({ stage: draw(["click again", "n-act"], ["same key", "n-act"], ["stored result", "n-done"], "replay", "n-done", "e-act", "e-done"), note: "A second click reuses the key. Payments returns the stored result and does not charge again." });
        f.push({ stage: draw(["sends deadline", "n-done"], ["retry only if fits", "n-done"], ["payments: slow", "n-cmp"], "2 s", "n-done", "e-done", "e-done"), note: "Fix the budget: pass the remaining time along (a deadline). <code>orders</code> starts an attempt only if it can finish in time, for example 3 x 0.5s = 1.5s." });
        f.push({ stage: draw(["checking payment", "n-cmp"], ["status query", "n-act"], ["result known", "n-done"], "after", "n-cmp", "e-act", "e-act"), note: "Fix the message: after a timeout the state is <b>unknown</b>, not failed. Show \"we are checking your payment\" and ask for the status." });
        f.push({ stage: panesHTML([{ title: "Two design mistakes", items: [{ text: "inner budget > outer budget", cls: "is-out" }, { text: "no idempotency key", cls: "is-out" }] }, { title: "Fixes", items: [{ text: "pass a deadline", cls: "is-done" }, { text: "one key per checkout", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Retries are safe only when the callee can recognise a repeat, and useful only while the caller is still waiting." });
        return f;
    },
};

VIZ["q-27-connection-cap"] = {
    title: "Scaling up runs out of database connections",
    legend: [["lg-act", "changing"], ["lg-done", "healthy"], ["lg-out", "over the limit"], ["lg-cmp", "fixed limit"]],
    build() {
        const draw = (pods, conns, db, hpa = ["HPA", "n-idle"], mid = "", e = "e-idle") => {
            let s = boxHTML(105, 8, 150, 38, hpa[0], hpa[1]);
            s += arrowHTML(180, 48, 180, 66, e);
            s += boxHTML(70, 70, 220, 42, pods[0], pods[1]);
            s += arrowHTML(180, 114, 180, 142, e);
            if (mid) s += capHTML(270, 132, mid);
            s += boxHTML(20, 146, 160, 42, conns[0], conns[1]);
            s += boxHTML(190, 146, 160, 42, db[0], db[1]);
            return svgHTML(360, 196, s);
        };
        const max = ["Postgres max 500", "n-cmp"];
        const f = [];
        f.push({ stage: draw(["10 Pods x 20", "n-done"], ["200 conns", "n-done"], max), note: "The API runs 10 Pods, each with a pool of 20. That is 200 connections. Postgres allows 500." });
        f.push({ stage: draw(["10 Pods x 20", "n-act"], ["200 conns", "n-done"], max, ["traffic x2", "n-act"], "", "e-act"), note: "Traffic doubles and the HPA reacts, exactly as configured." });
        f.push({ stage: draw(["40 Pods x 20", "n-act"], ["800 wanted", "n-out"], max, ["HPA: 40", "n-act"], "", "e-act"), note: "At 40 Pods the pools want 40 x 20 = 800 connections, far above 500." });
        f.push({ stage: draw(["new Pods fail", "n-out"], ["slots reserved", "n-out"], ["DB busy", "n-out"], ["HPA: 40", "n-idle"], "", "e-idle"), note: "The database refuses connections (<code>remaining connection slots are reserved</code>) and spends time on connections, not queries. New Pods fail readiness or crash." });
        f.push({ stage: draw(["old Pods slower", "n-out"], ["CPU goes up", "n-out"], ["DB busy", "n-out"], ["adds more Pods", "n-out"], "", "e-idle"), note: "Old Pods get slower and their CPU rises, so the HPA asks for even more Pods. Scaling feeds the problem." });
        f.push({ stage: codeHTML(["max connections        500", "- reserved for admins   20", "= for the API          480", "/ pool per Pod          20   -> 24", "- surge Pod in rollout   1   -> 23"], { 4: "is-act" }), note: "Immediate action: cap <code>maxReplicas</code> from the database limit: (500 - 20) / 20 - 1 = <b>23</b>." });
        f.push({ stage: draw(["23 Pods x 20", "n-done"], ["460 conns", "n-done"], max, ["maxReplicas 23", "n-cmp"], "", "e-done"), note: "With 23 Pods the API opens 460 connections. The database accepts them all, even with one surge Pod." });
        f.push({ stage: draw(["23 Pods x 5", "n-act"], ["pooler", "n-act"], max, ["maxReplicas 23", "n-cmp"], "PgBouncer", "e-act"), note: "Real fix: put a pooler (PgBouncer, RDS Proxy) in front of the database and make each Pod's pool small. Most services need far fewer than 20." });
        f.push({ stage: codeHTML(["(500 - 20) / 5 = 96", "96 - 1 surge Pod = 95"], { 1: "is-done" }), note: "With 5 connections per Pod the same formula gives <code>maxReplicas</code> 95, so 40 Pods now fit." });
        f.push({ stage: draw(["40 Pods x 5", "n-done"], ["200 via pooler", "n-done"], ["DB healthy", "n-done"], ["HPA: 40", "n-done"], "PgBouncer", "e-done"), note: "<b>Conclusion.</b> An autoscaler moves the bottleneck to the next part that cannot scale. Calculate <code>maxReplicas</code> from the weakest dependency." });
        return f;
    },
};

VIZ["q-28-helm-checksum"] = {
    title: "helm upgrade succeeded, but the Pods keep the old log level",
    legend: [["lg-act", "changed"], ["lg-done", "new value"], ["lg-out", "old value"], ["lg-cmp", "unchanged"]],
    build() {
        const draw = (cm, tpl, pods) => {
            let s = boxHTML(20, 8, 155, 42, cm[0], cm[1]);
            s += boxHTML(185, 8, 155, 42, tpl[0], tpl[1]);
            s += capHTML(180, 82, "Pods");
            pods.forEach((p, i) => { s += boxHTML(10 + i * 86, 94, 80, 42, p[0], p[1]); });
            return svgHTML(360, 150, s);
        };
        const all = (l, c) => [[l, c], [l, c], [l, c], [l, c]];
        const tpl = ["template", "n-cmp"];
        const f = [];
        f.push({ stage: draw(["ConfigMap: old", "n-cmp"], tpl, all("old", "n-cmp")), note: "The Pods read their environment from the ConfigMap <code>orders-config</code>. Four Pods are drawn here, all with the old level." });
        f.push({ stage: draw(["ConfigMap: new", "n-act"], tpl, all("old", "n-out")), note: "<code>helm upgrade</code> writes the new value into the ConfigMap. That is what \"success\" means, and <code>helm get values</code> shows it." });
        f.push({ stage: draw(["ConfigMap: new", "n-done"], ["same template", "n-cmp"], all("old", "n-out")), note: "The Pod template still says \"take env from <code>orders-config</code>\". It did not change, so there is <b>no rollout</b>. Environment variables are read only at start." });
        f.push({ stage: draw(["ConfigMap: new", "n-done"], tpl, [["new", "n-done"], ["old", "n-out"], ["old", "n-out"], ["old", "n-out"]]), note: "Later a node drain replaces one Pod. The replacement starts fresh and reads the new value." });
        f.push({ stage: draw(["ConfigMap: new", "n-done"], tpl, [["new", "n-done"], ["new", "n-done"], ["old", "n-out"], ["old", "n-out"]]), note: "The HPA replaces or adds another one. Now two Pods behave differently, although nobody deployed anything." });
        f.push({ stage: codeHTML(["spec:", "  template:", "    metadata:", "      annotations:", "        checksum/config: <sha256>"], { 4: "is-act" }), note: "Fix in Helm: put a checksum of the ConfigMap into an annotation of the Pod template." });
        f.push({ stage: draw(["ConfigMap: new", "n-done"], ["new checksum", "n-act"], [["new", "n-done"], ["new", "n-done"], ["old", "n-out"], ["old", "n-out"]]), note: "Now a new value gives a new checksum. The template has changed, so a normal rollout starts." });
        f.push({ stage: draw(["ConfigMap: new", "n-done"], ["new checksum", "n-done"], all("new", "n-done")), note: "The rollout replaces the remaining old Pods. Every Pod now has the same level." });
        f.push({ stage: panesHTML([{ title: "Kustomize", items: [{ text: "configMapGenerator", cls: "is-act" }, { text: "hash in ConfigMap name", cls: "is-act" }, { text: "old map stays: rollback works", cls: "is-done" }] }]), note: "Kustomize does the same with <code>configMapGenerator</code>: a new value gives a new ConfigMap name, so the template changes." });
        f.push({ stage: panesHTML([{ title: "Three observations", items: [{ text: "success: ConfigMap updated", cls: "is-done" }, { text: "old level: no rollout", cls: "is-out" }, { text: "two differ: restarted later", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> A config change reaches running Pods only through a rollout. Tie the config's hash to the Pod template so the rollout happens by itself." });
        return f;
    },
};

VIZ["q-29-merge-queue"] = {
    title: "Two green PRs, one broken main",
    legend: [["lg-act", "running now"], ["lg-done", "green"], ["lg-out", "broken"], ["lg-cmp", "waiting"]],
    build() {
        const draw = (p1, p2, main) => {
            let s = boxHTML(12, 10, 160, 44, p1[0], p1[1], p1[2]);
            s += boxHTML(188, 10, 160, 44, p2[0], p2[1], p2[2]);
            s += arrowHTML(92, 76, 150, 112, "e-idle");
            s += arrowHTML(268, 76, 210, 112, "e-idle");
            s += boxHTML(80, 116, 200, 44, main[0], main[1], main[2]);
            return svgHTML(360, 184, s);
        };
        const f = [];
        f.push({ stage: draw(["PR #101", "n-idle", "rename helper"], ["PR #102", "n-idle", "new caller"], ["main", "n-done", "has calc_tax"]), note: "<code>#101</code> renames <code>calc_tax</code> to <code>compute_tax</code>. <code>#102</code> adds a new caller of <code>calc_tax</code>." });
        f.push({ stage: draw(["CI green", "n-done", "#101 + main"], ["PR #102", "n-cmp", "new caller"], ["main", "n-done", "has calc_tax"]), note: "CI tests <code>#101</code> against <code>main</code>: the rename is complete, so it passes." });
        f.push({ stage: draw(["CI green", "n-done", "#101 + main"], ["CI green", "n-done", "#102 + main"], ["main", "n-done", "has calc_tax"]), note: "CI tests <code>#102</code> against the same <code>main</code>: <code>calc_tax</code> still exists, so it passes too. The two were never tested together." });
        f.push({ stage: draw(["merged", "n-done", "#101"], ["CI green", "n-done", "old result"], ["main", "n-act", "compute_tax only"]), note: "<code>#101</code> is merged. <code>calc_tax</code> is now gone from <code>main</code>." });
        f.push({ stage: draw(["merged", "n-done", "#101"], ["merged", "n-act", "#102"], ["main", "n-act", "clean merge"]), note: "Within 2 minutes <code>#102</code> is merged too. They touched different lines, so Git reports no conflict." });
        f.push({ stage: draw(["merged", "n-done", "#101"], ["merged", "n-done", "#102"], ["main broken", "n-out", "calls calc_tax"]), note: "<code>main</code> now calls a function that no longer exists. This is a <b>semantic conflict</b>." });
        f.push({ stage: draw(["#101 queued", "n-act", "test main+101"], ["#102 queued", "n-cmp", "waits"], ["main", "n-done", "has calc_tax"]), note: "Replay with a <b>merge queue</b>. <code>#101</code> is tested on top of <code>main</code> before <code>main</code> advances." });
        f.push({ stage: draw(["green", "n-done", "main+101"], ["#102 queued", "n-act", "main+101+102"], ["main", "n-done", "not moved by 102"]), note: "<code>#102</code> is tested on the combined tree: <code>main</code> plus <code>#101</code> plus <code>#102</code>." });
        f.push({ stage: draw(["merged", "n-done", "#101"], ["CI red", "n-out", "calc_tax missing"], ["main green", "n-done", "compute_tax"]), note: "That run fails, so <code>#102</code> is not merged. <code>main</code> stays green and its author updates the call." });
        f.push({ stage: panesHTML([{ title: "Either option", items: [{ text: "merge queue", cls: "is-done" }, { text: "require up-to-date branch", cls: "is-done" }] }]), note: "<b>Conclusion.</b> A green PR proves only that it works with the <code>main</code> it was tested against. Test the combined tree before <code>main</code> moves." });
        return f;
    },
};

VIZ["q-30-concurrency"] = {
    title: "Cancel old runs on pull requests, queue them on main",
    legend: [["lg-act", "running"], ["lg-done", "finished"], ["lg-out", "cancelled or damaged"], ["lg-cmp", "waiting"]],
    build() {
        const draw = (title, a, b, c, target) => {
            let s = capHTML(180, 18, title);
            [a, b, c].forEach((x, i) => { s += boxHTML(10 + i * 116, 34, 108, 44, x[0], x[1]); });
            s += arrowHTML(180, 82, 180, 112, "e-idle");
            s += boxHTML(80, 116, 200, 44, target[0], target[1]);
            return svgHTML(360, 174, s);
        };
        const no = ["no run", "n-idle"];
        const f = [];
        f.push({ stage: draw("pull request, cancel: true", ["run 1", "n-act"], no, no, ["test result", "n-idle"]), note: "A commit on a pull request starts a test run." });
        f.push({ stage: draw("pull request, cancel: true", ["cancelled", "n-out"], ["run 2", "n-act"], no, ["test result", "n-idle"]), note: "A new commit makes run 1 obsolete. It is cancelled, which saves CI minutes." });
        f.push({ stage: draw("pull request, cancel: true", ["cancelled", "n-out"], ["run 2 done", "n-done"], no, ["newest tested", "n-done"]), note: "Feedback arrives sooner, and nothing is harmed: a test run changes nothing outside." });
        f.push({ stage: draw("main deploy, cancel: true", ["deploy 1", "n-act"], no, no, ["half applied", "n-cmp"]), note: "Now on <code>main</code>: deploy 1 is in the middle of a <code>terraform apply</code> or a Kubernetes rollout." });
        f.push({ stage: draw("main deploy, cancel: true", ["killed", "n-out"], ["deploy 2", "n-cmp"], no, ["lock still held", "n-out"]), note: "Cancelling it mid-flight can leave the state lock held or the rollout half finished. That is why it is dangerous." });
        f.push({ stage: draw("main deploy, cancel: false", ["deploy 1", "n-act"], ["waiting", "n-cmp"], no, ["rolling out", "n-act"]), note: "Set <code>cancel-in-progress: false</code>. Deploy 1 finishes, and deploy 2 waits in the group." });
        f.push({ stage: draw("main deploy, cancel: false", ["deploy 1", "n-act"], ["replaced", "n-out"], ["waiting", "n-cmp"], ["rolling out", "n-act"]), note: "By default only one run can wait. A third commit cancels the waiting run 2 and takes its place. Run 1 is not touched." });
        f.push({ stage: draw("main deploy, cancel: false", ["done", "n-done"], ["replaced", "n-out"], ["deploy 3", "n-act"], ["newest rolling", "n-act"]), note: "Run 3 starts after run 1. This is usually fine, because the newest commit contains the older ones." });
        f.push({ stage: draw("main, queue: max", ["running", "n-act"], ["waiting", "n-cmp"], ["waiting", "n-cmp"], ["every run", "n-done"]), note: "When every run must happen, such as one migration per commit, set <code>queue: max</code>. Up to 100 runs wait in order." });
        f.push({ stage: panesHTML([{ title: "Pull request", items: [{ text: "cancel-in-progress: true", cls: "is-done" }] }, { title: "main deploy", items: [{ text: "cancel-in-progress: false", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Cancel runs whose result nobody needs. Never interrupt a run that is changing real infrastructure: queue it." });
        return f;
    },
};

VIZ["q-31-moved-block"] = {
    title: "A rename that plans a destroy, fixed with a moved block",
    legend: [["lg-act", "being compared"], ["lg-done", "matched"], ["lg-out", "destroy"], ["lg-cmp", "to create"]],
    build() {
        const draw = (code, state, bucket, plan) => {
            let s = boxHTML(8, 24, 164, 42, code[0], code[1]);
            s += boxHTML(188, 24, 164, 42, state[0], state[1]);
            s += capHTML(90, 16, "code") + capHTML(270, 16, "state");
            s += arrowHTML(270, 68, 270, 92, "e-idle");
            s += boxHTML(188, 96, 164, 42, bucket[0], bucket[1]);
            s += boxHTML(40, 156, 280, 40, plan[0], plan[1]);
            return svgHTML(360, 204, s);
        };
        const real = ["real bucket", "n-done"];
        const f = [];
        f.push({ stage: draw(["uploads", "n-done"], ["uploads", "n-done"], real, ["no changes", "n-done"]), note: "The state maps the address <code>aws_s3_bucket.uploads</code> to the real bucket <code>acme-orders-uploads-prod</code>. Code and state agree." });
        f.push({ stage: draw(["order_files", "n-act"], ["uploads", "n-done"], real, ["not planned yet", "n-idle"]), note: "You rename the resource to <code>order_files</code> in the code only. The bucket is not touched." });
        f.push({ stage: draw(["order_files", "n-cmp"], ["uploads", "n-done"], real, ["1 to add", "n-cmp"]), note: "The state does not know the address <code>order_files</code>, so Terraform plans to create it." });
        f.push({ stage: draw(["order_files", "n-cmp"], ["uploads", "n-out"], ["real bucket", "n-out"], ["1 to add, 1 to destroy", "n-out"]), note: "The code no longer has <code>uploads</code>, so Terraform plans to destroy it, with its customer files." });
        f.push({ stage: draw(["order_files", "n-cmp"], ["uploads", "n-out"], ["files at risk", "n-out"], ["do not apply", "n-out"]), note: "An apply would try to delete the bucket. <code>prevent_destroy</code> stops it; without that, only S3's refusal to delete a non-empty bucket saves you." });
        f.push({ stage: codeHTML(["moved {", "  from = aws_s3_bucket.uploads", "  to   = aws_s3_bucket.order_files", "}"], { 1: "is-act", 2: "is-act" }), note: "Fix: add a <code>moved</code> block. It tells Terraform that the old and new addresses are the same object." });
        f.push({ stage: draw(["order_files + moved", "n-act"], ["uploads", "n-act"], real, ["planning", "n-act"]), note: "On the next plan, Terraform reads the block and looks up <code>uploads</code> in the state." });
        f.push({ stage: draw(["order_files + moved", "n-done"], ["order_files", "n-done"], real, ["0 add, 0 destroy", "n-done"]), note: "The plan says <code>uploads has moved to order_files</code>: 0 to add, 0 to change, 0 to destroy." });
        f.push({ stage: panesHTML([{ title: "moved block", items: [{ text: "reviewed in the PR", cls: "is-done" }, { text: "works in every environment", cls: "is-done" }] }, { title: "terraform state mv", items: [{ text: "manual, per state", cls: "is-out" }] }]), note: "The block beats a manual <code>terraform state mv</code>. Delete it only after all environments have applied it once." });
        f.push({ stage: draw(["order_files", "n-done"], ["order_files", "n-done"], real, ["no changes", "n-done"]), note: "<b>Conclusion.</b> Terraform tracks addresses, not intentions. Record a rename as a move, and read every plan for a destroy before you apply." });
        return f;
    },
};

/* ---- question animations, batch 4 ---- */

VIZ["q-32-canary-share"] = {
    title: "Why a 5% canary gets 10% or 33% of the traffic",
    legend: [["lg-act", "canary Pod"], ["lg-done", "stable Pod"], ["lg-cmp", "being worked out"], ["lg-idle", "idle"]],
    build() {
        const draw = (states, top, caption, sub = "") => {
            let s = boxHTML(110, 8, 130, 38, top, "n-cmp") + capHTML(175, 64, sub);
            states.forEach((st, i) => {
                const x = 8 + (i % 5) * 69;
                const y = 78 + Math.floor(i / 5) * 48;
                s += boxHTML(x, y, 62, 38, st === "n-act" ? "canary" : "stable", st);
            });
            s += capHTML(175, 190, caption);
            return svgHTML(350, 200, s);
        };
        const ten = (first) => [first, ...runOf(9)];
        const three = (first) => [first, ...runOf(2)];
        const f = [];
        f.push({ stage: draw(runOf(10), "Service", "10 replicas, all stable"), note: "The rollout has 10 replicas, a first step of <code>setWeight: 5</code> and no traffic router." });
        f.push({ stage: draw(ten("n-cmp"), "Service", "5% of 10 Pods = 0.5 Pod", "no router: only Pod count"), note: "Without a router the only tool is the <b>number of Pods</b>. 5% of 10 Pods is 0.5 Pod." });
        f.push({ stage: draw(ten("n-act"), "Service", "rounded up: 1 canary + 9 stable"), note: "Pods are whole numbers, so 0.5 is rounded up to <b>1 canary Pod</b>. It stands beside 9 stable ones." });
        f.push({ stage: draw(ten("n-act"), "Service", "1 of 10 Pods = 10% of requests", "even spread over Ready Pods"), note: "The Service spreads requests evenly over all Ready Pods. The canary gets <b>10%</b>, not 5%. This is what the dashboard shows." });
        f.push({ stage: draw(runOf(3), "Service", "second service: 3 replicas"), note: "Two days later the same step runs on a service with only 3 replicas." });
        f.push({ stage: draw(three("n-act"), "Service", "1 canary + 2 stable = 33%"), note: "5% of 3 is 0.15 Pod, rounded up to 1. One Pod of three is <b>33%</b> of all users." });
        f.push({ stage: stackHTML(panesHTML([{ title: "100 replicas, 1% step", items: [{ text: "1 canary Pod", cls: "is-act" }, { text: "99 stable Pods", cls: "is-done" }, { text: "canary share: 1%", cls: "is-cmp" }] }])), note: "The smallest step without a router is <b>one Pod</b>. A real 1% step would need about 100 Pods." });
        f.push({ stage: draw(ten("n-act"), "Router 95 / 5", "canary gets 5%", "Gateway API, mesh or load balancer"), note: "The fix is to let something in the request path split by weight. The same 10 Pods now give the canary <b>5%</b>." });
        f.push({ stage: draw(three("n-act"), "Router 95 / 5", "3 replicas: canary still 5%", "weight ignores Pod count"), note: "With a router the weight no longer depends on the number of Pods. The small service also gets 5%." });
        f.push({ stage: panesHTML([{ title: "Weight on requests", items: [{ text: "request 1: new version", cls: "is-act" }, { text: "request 2: old version", cls: "is-done" }] }, { title: "Split by user", items: [{ text: "header or cookie", cls: "is-cmp" }, { text: "feature flag", cls: "is-cmp" }] }]), note: "A weight on requests means one user can meet both versions. If that hurts, split by header or cookie, or use a feature flag." });
        f.push({ stage: panesHTML([{ title: "No router", items: [{ text: "10 Pods: 10%", cls: "is-out" }, { text: "3 Pods: 33%", cls: "is-out" }] }, { title: "With router", items: [{ text: "10 Pods: 5%", cls: "is-done" }, { text: "3 Pods: 5%", cls: "is-done" }] }]), note: "<b>Conclusion.</b> It is not a bug. Without a router the canary share is its share of Pods, rounded up. Add a traffic router to get exact weights." });
        return f;
    },
};

VIZ["q-33-hpa-flap"] = {
    title: "Argo CD and an HPA fight over one field",
    legend: [["lg-act", "writing now"], ["lg-cmp", "comparing"], ["lg-done", "settled"], ["lg-out", "conflict"]],
    build() {
        const draw = (git, live, o = {}) => {
            let s = boxHTML(10, 20, 120, 46, "Git", o.git || "n-idle", git);
            s += boxHTML(215, 20, 120, 46, "Argo CD", o.argo || "n-idle", "selfHeal: true");
            s += boxHTML(110, 130, 130, 46, "Cluster", o.live || "n-idle", "replicas: " + live);
            s += boxHTML(110, 238, 130, 46, "HPA", o.hpa || "n-idle", o.cpu || "CPU normal");
            s += arrowHTML(132, 43, 211, 43, o.read || "e-idle");
            s += arrowHTML(270, 88, 225, 126, o.sync || "e-idle");
            s += arrowHTML(175, 234, 175, 198, o.scale || "e-idle");
            return svgHTML(345, 305, s);
        };
        const hot = "CPU high";
        const f = [];
        f.push({ stage: draw("replicas: 3", 3, { git: "n-done", live: "n-done" }), note: "Git says <code>replicas: 3</code> and the cluster runs 3 Pods. An HPA has just been added." });
        f.push({ stage: draw("replicas: 3", 3, { hpa: "n-act", cpu: hot }), note: "A traffic peak arrives. CPU is high, so the HPA decides on 9 Pods." });
        f.push({ stage: draw("replicas: 3", 9, { hpa: "n-act", live: "n-act", scale: "e-act", cpu: hot }), note: "The HPA writes <code>replicas: 9</code> to the Deployment." });
        f.push({ stage: draw("replicas: 3", 9, { argo: "n-cmp", git: "n-cmp", live: "n-cmp", read: "e-act", cpu: hot }), note: "Argo CD compares: the cluster says 9, Git says 3. For Argo CD this is drift." });
        f.push({ stage: draw("replicas: 3", 3, { argo: "n-act", live: "n-out", sync: "e-act", cpu: hot }), note: "<code>selfHeal</code> sets the value back to 3 within seconds. Six Pods are removed in the middle of the peak." });
        f.push({ stage: draw("replicas: 3", 9, { hpa: "n-act", live: "n-out", scale: "e-act", cpu: "CPU higher" }), note: "The HPA sees overloaded Pods and writes 9 again. The count jumps between 3 and 9, and errors rise." });
        f.push({ stage: draw("replicas: 3", "3 / 9", { argo: "n-out", hpa: "n-out", live: "n-out", sync: "e-act", scale: "e-act", cpu: hot }), note: "Both controllers work correctly. The mistake is the configuration: <b>one field has two owners</b>." });
        f.push({ stage: draw("no replicas line", 9, { git: "n-act", hpa: "n-done", cpu: hot }), note: "The fix: delete the <code>replicas</code> line from the manifest in Git." });
        f.push({ stage: draw("no replicas line", 9, { argo: "n-done", git: "n-done", live: "n-done", hpa: "n-done", read: "e-done", scale: "e-done", cpu: hot }), note: "Argo CD now has no opinion about the field. The HPA is the only owner, and 9 Pods stay." });
        f.push({ stage: codeHTML(["ignoreDifferences:", "  - group: apps", "    kind: Deployment", "    jsonPointers:", "      - /spec/replicas", "syncPolicy:", "  syncOptions:", "    - RespectIgnoreDifferences=true"], { 4: "is-act", 7: "is-act" }), note: "If a chart you cannot change sets the line, tell Argo CD to ignore <code>/spec/replicas</code>, also while a sync is applied." });
        f.push({ stage: panesHTML([{ title: "One owner per field", items: [{ text: "image: Git", cls: "is-done" }, { text: "replicas: HPA", cls: "is-done" }] }, { title: "Same pattern elsewhere", items: [{ text: "VPA and requests", cls: "is-cmp" }, { text: "mesh sidecar", cls: "is-cmp" }, { text: "CA bundle", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> A field in the desired state must have exactly one owner. Remove <code>replicas</code> from Git when an HPA manages it." });
        return f;
    },
};

VIZ["q-34-kill-switch"] = {
    title: "Why a kill switch needs a full minute",
    legend: [["lg-act", "polls now"], ["lg-done", "flag off"], ["lg-out", "still broken"], ["lg-idle", "idle"]],
    build() {
        const OFFSETS = [2, 11, 19, 33, 47, 58];
        const draw = (t, now, caption) => {
            let s = boxHTML(100, 8, 150, 38, "Flag service", t < 0 ? "n-idle" : "n-done", t < 0 ? "flag: on" : "flag: off");
            OFFSETS.forEach((o, i) => {
                const x = 8 + (i % 3) * 114;
                const y = 80 + Math.floor(i / 3) * 70;
                const st = o === now ? "n-act" : t >= o ? "n-done" : "n-out";
                s += boxHTML(x, y, 106, 38, "polls at :" + String(o).padStart(2, "0"), st, t >= o ? "off" : "on");
            });
            s += capHTML(175, 228, caption);
            return svgHTML(350, 238, s);
        };
        const f = [];
        f.push({ stage: draw(-1, null, "13:59: feature on, and broken"), note: "Six groups of Pods keep the flag rules in memory. Each polls every 60 seconds, at its own second of the minute." });
        f.push({ stage: draw(0, null, "14:00:00: 100% use the old value"), note: "At 14:00:00 the operator turns the flag off. The service knows at once, but no Pod has asked yet." });
        const notes = [
            "The group that polls at second 2 learns of the change. Errors drop by one step.",
            "Second 11: another group polls. Evaluation is local, so a Pod knows nothing until its own poll.",
            "Second 19: half of the groups now have the new rules.",
            "Second 33: two thirds are fixed. Each step in the error graph is one group of Pods.",
            "Second 47: only the last group still serves the broken feature.",
            "Second 58: the last group polls. By 14:01:00 no Pod uses the old value.",
        ];
        const pct = [83, 67, 50, 33, 17, 0];
        OFFSETS.forEach((o, i) => {
            f.push({ stage: draw(o, o, `second ${o}: ${pct[i]}% use the old value`), note: notes[i] });
        });
        f.push({ stage: panesHTML([{ title: "Polling", items: [{ text: "SDK asks every 60 s", cls: "is-out" }, { text: "up to 1 minute late", cls: "is-out" }] }, { title: "Streaming", items: [{ text: "open connection", cls: "is-done" }, { text: "push in milliseconds", cls: "is-done" }] }]), note: "\"Milliseconds\" means streaming. A proxy or firewall often closes that connection, and the SDK silently falls back to polling. Check its log." });
        f.push({ stage: panesHTML([{ title: "Payment kill switch", items: [{ text: "use streaming", cls: "is-done" }, { text: "fast poll as fallback", cls: "is-done" }, { text: "metric: age of rules", cls: "is-act" }, { text: "check CDN and Redis", cls: "is-cmp" }] }]), note: "Also watch caches: output cached in a CDN or Redis lives on until it expires, whatever the flag says." });
        f.push({ stage: panesHTML([{ title: "Release flag", items: [{ text: "1 minute is fine", cls: "is-done" }] }, { title: "Kill switch for payments", items: [{ text: "1 minute is too slow", cls: "is-out" }] }]), note: "<b>Conclusion.</b> The minute is the SDK polling interval. That is fine for a release flag, but a critical kill switch needs streaming and monitoring of rule age." });
        return f;
    },
};

VIZ["q-35-rename-lost"] = {
    title: "How an old name comes back during a column rename",
    legend: [["lg-act", "writing"], ["lg-cmp", "reading"], ["lg-done", "correct"], ["lg-out", "wrong or stale"]],
    build() {
        const draw = (step, name, full, shown, c = {}) => panesHTML([
            { title: "Who acts", items: [{ text: step, cls: c.step || "is-cmp" }] },
            { title: "Row of Ada", items: [{ text: "name: " + name, cls: c.name }, { text: "full_name: " + full, cls: c.full }] },
            { title: "Profile shows", items: [{ text: shown, cls: c.shown }] },
        ]);
        const L = "Ada Lovelace";
        const K = "Ada King";
        const f = [];
        f.push({ stage: draw("rollout starts", "Ada", "NULL", "Ada"), note: "Version 2 writes both columns and reads <code>COALESCE(full_name, name)</code>. Old and new Pods run side by side for 20 minutes." });
        f.push({ stage: draw("min 3: new Pod", L, L, L, { step: "is-act", name: "is-act", full: "is-act", shown: "is-done" }), note: "Minute 3: Ada saves \"Ada Lovelace\". A new Pod handles it and writes <b>both</b> columns." });
        f.push({ stage: draw("min 9: old Pod", K, L, "not read yet", { step: "is-act", name: "is-act", full: "is-out" }), note: "Minute 9: Ada changes it to \"Ada King\". An old Pod updates only <code>name</code>, so <code>full_name</code> is now stale." });
        f.push({ stage: draw("min 10: new Pod", K, L, L, { name: "is-done", full: "is-cmp", shown: "is-out" }), note: "Minute 10: a new Pod reads the profile. <code>full_name</code> is not empty, so <code>COALESCE</code> returns the old name. No error is logged." });
        f.push({ stage: draw("backfill job", K, L, L, { full: "is-out", shown: "is-out" }), note: "The backfill skips this row, because <code>full_name</code> is already filled. The stale value survives." });
        f.push({ stage: draw("drop name", "(dropped)", L, L, { step: "is-out", name: "is-out", full: "is-out", shown: "is-out" }), note: "If <code>name</code> is dropped now, the only correct value is gone for good." });
        f.push({ stage: draw("fix: read name", K, L, K, { step: "is-act", name: "is-done", full: "is-out", shown: "is-done" }), note: "The fix: while old Pods run, <code>name</code> is the only truth. New Pods write both, but read <code>name</code>." });
        f.push({ stage: draw("all Pods are new", K, L, K, { name: "is-done", full: "is-out", shown: "is-done" }), note: "The rollout ends. Every write now sets both columns, but rows written by old Pods can still differ." });
        f.push({ stage: stackHTML(draw("repair", K, K, K, { step: "is-act", name: "is-done", full: "is-act", shown: "is-done" }), codeHTML(["UPDATE users SET full_name = name", " WHERE full_name", "   IS DISTINCT FROM name;"], { 0: "is-act" })), note: "Before you switch the reads, run a repair that copies <code>name</code> into every row where the two differ." });
        f.push({ stage: draw("read full_name", K, K, K, { name: "is-done", full: "is-done", shown: "is-done" }), note: "Now it is safe to read <code>full_name</code>. Both columns hold \"Ada King\"." });
        f.push({ stage: panesHTML([{ title: "Safe order", items: [{ text: "write both, read name", cls: "is-done" }, { text: "repair differences", cls: "is-done" }, { text: "read full_name", cls: "is-done" }] }, { title: "Alternative", items: [{ text: "trigger copies name", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> Mixed versions are normal in a rollout. Keep the old column as the truth until no old Pod writes, then repair, then switch reads. A database trigger also works." });
        return f;
    },
};

VIZ["q-36-rotation"] = {
    title: "A password rotation without overlap",
    legend: [["lg-act", "changes now"], ["lg-done", "works"], ["lg-out", "fails"], ["lg-cmp", "still old"]],
    build() {
        const draw = (time, sm, sec, pod, db, c = {}) => stackHTML(
            panesHTML([{ title: "Time", items: [time] }]),
            panesHTML([
                { title: "Secrets Manager", items: [{ text: sm, cls: c.sm }] },
                { title: "K8s Secret", items: [{ text: sec, cls: c.sec }] },
                { title: "Pod env var", items: [{ text: pod, cls: c.pod }] },
                { title: "Database", items: [{ text: db, cls: c.db }] },
            ]));
        const f = [];
        f.push({ stage: draw("09:59", "old", "old", "old", "accepts old", { sm: "is-done", sec: "is-done", pod: "is-done", db: "is-done" }), note: "ESO copies the password into a Kubernetes Secret every hour. The Pods read it once, from an environment variable." });
        f.push({ stage: draw("10:00", "new", "old", "old", "accepts new only", { sm: "is-act", db: "is-act", sec: "is-cmp", pod: "is-cmp" }), note: "10:00: the team rotates the password and deletes the old one. Only the new one is valid." });
        f.push({ stage: draw("just after 10:00", "new", "old", "open connections OK", "accepts new only", { sm: "is-done", sec: "is-cmp", pod: "is-done", db: "is-done" }), note: "Open connections keep working, because the database checks a password only when a connection is opened." });
        f.push({ stage: draw("a little later", "new", "old", "new connection fails", "rejects old", { sm: "is-done", sec: "is-cmp", pod: "is-out", db: "is-out" }), note: "The pool opens a new connection with the old password. The <b>first errors</b> appear, late enough to hide the cause." });
        f.push({ stage: draw("by 11:00", "new", "new", "old", "rejects old", { sm: "is-done", sec: "is-act", pod: "is-out", db: "is-out" }), note: "At its next refresh, up to an hour later, ESO copies the new value into the Secret." });
        f.push({ stage: draw("after refresh", "new", "new", "old: still errors", "rejects old", { sm: "is-done", sec: "is-done", pod: "is-out", db: "is-out" }), note: "Errors continue. A running process never reads its environment variables again." });
        f.push({ stage: draw("one Pod crashes", "new", "new", "mixed: old and new", "rejects old", { sm: "is-done", sec: "is-done", pod: "is-cmp", db: "is-cmp" }), note: "A Pod that crashes and restarts gets the new value. Some Pods work and others fail." });
        f.push({ stage: draw("rollout restart", "new", "new", "new", "accepts new", { sm: "is-done", sec: "is-done", pod: "is-act", db: "is-done" }), note: "Replacing the Pods ends the errors. <code>force-sync</code> plus <code>kubectl rollout restart</code> does this without waiting." });
        f.push({ stage: draw("next time: 1. issue", "new", "old", "old", "accepts old + new", { sm: "is-act", sec: "is-cmp", pod: "is-done", db: "is-done" }), note: "The correct order starts with <b>issue</b>: create the new credential while the old one stays valid." });
        f.push({ stage: draw("2. switch, 3. check", "new", "new", "new", "old user: 0 sessions", { sm: "is-done", sec: "is-done", pod: "is-act", db: "is-cmp" }), note: "Switch the Pods, then check <code>pg_stat_activity</code> that nobody uses the old user any more." });
        f.push({ stage: draw("4. revoke", "new", "new", "new", "accepts new", { sm: "is-done", sec: "is-done", pod: "is-done", db: "is-done" }), note: "Only now revoke the old one. Stakater Reloader, or a mounted file read per connection, makes the switch automatic." });
        f.push({ stage: panesHTML([{ title: "Broken", items: [{ text: "revoke, then switch", cls: "is-out" }] }, { title: "Safe", items: [{ text: "issue", cls: "is-done" }, { text: "switch", cls: "is-done" }, { text: "check", cls: "is-done" }, { text: "revoke", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Old and new credentials must be valid at the same time. Issue, switch, check that the old one is unused, then revoke." });
        return f;
    },
};

VIZ["q-37-flat-p99"] = {
    title: "Why the p99 line is stuck at 2.5 s",
    legend: [["lg-act", "counted now"], ["lg-done", "counted"], ["lg-out", "no upper end"], ["lg-idle", "not counted"]],
    build() {
        const LE = ["le 0.1", "le 0.25", "le 0.5", "le 1", "le 2.5", "le +Inf"];
        const draw = (counts, shown, states, caption) => {
            let s = "";
            LE.forEach((label, i) => {
                const x = 8 + (i % 3) * 114;
                const y = 12 + Math.floor(i / 3) * 72;
                s += boxHTML(x, y, 106, 40, label, states[i] || "n-idle", i < shown ? String(counts[i]) : "");
            });
            s += capHTML(175, 165, caption);
            return svgHTML(350, 175, s);
        };
        const SLOW = [600, 850, 900, 920, 940, 1000];
        const fill = (n) => [...runOf(n - 1), "n-act"];
        const f = [];
        f.push({ stage: draw(SLOW, 0, [], "dashboard: p99 = 2.5 s, flat for days"), note: "The histogram has limits 0.1, 0.25, 0.5, 1 and 2.5 s, plus <code>+Inf</code>. Users report waits of 20 s and more." });
        const notes = [
            "Counts are cumulative. Of 1000 requests in this example, 600 took at most 0.1 s.",
            "850 requests took at most 0.25 s.",
            "900 requests took at most 0.5 s.",
            "920 requests took at most 1 s.",
            "940 requests took at most 2.5 s. This is the highest real limit.",
            "<code>+Inf</code> holds all 1000. The other 60 requests, 6%, were slower than 2.5 s, with no upper end.",
        ];
        notes.forEach((note, i) => {
            const n = i + 1;
            const states = fill(n);
            if (n === 6) states[5] = "n-out";
            f.push({ stage: draw(SLOW, n, states, n === 6 ? "60 of 1000 are above 2.5 s" : `${SLOW[i]} of 1000 counted`), note });
        });
        f.push({ stage: draw(SLOW, 6, [...runOf(5), "n-out"], "p99 = request number 990: in +Inf"), note: "The p99 is request number 990. That is above 940, so it falls into <code>+Inf</code>." });
        f.push({ stage: draw(SLOW, 6, [...runOf(4), "n-act", "n-out"], "answer: 2.5, meaning 2.5 s or more"), note: "Prometheus cannot interpolate without an upper end. It returns the highest known limit, <b>2.5</b>, however slow requests get." });
        f.push({ stage: draw([600, 900, 980, 995, 1000, 1000], 6, [...runOf(3), "n-act", ...runOf(2)], "healthy data: p99 = 0.83 s"), note: "Compare healthy data: request 990 falls between 0.5 and 1 s, so the value can be interpolated to <code>0.83</code>." });
        f.push({ stage: panesHTML([{ title: "Add buckets", items: [{ text: "5 s, 10 s, 30 s", cls: "is-act" }, { text: "up to your timeout", cls: "is-cmp" }] }, { title: "Near the target", items: [{ text: "SLO 300 ms: le 0.3", cls: "is-done" }, { text: "or native histograms", cls: "is-done" }] }]), note: "The fix is more buckets above 2.5, up to the timeout, and a limit exactly at your SLO target." });
        f.push({ stage: panesHTML([{ title: "Warning signs", items: [{ text: "flat line", cls: "is-out" }, { text: "value equals a limit", cls: "is-out" }] }, { title: "Meaning", items: [{ text: "2.5 s or more", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> A flat p99 that equals the top bucket limit means the real value is unknown and higher. Extend the buckets." });
        return f;
    },
};

VIZ["q-38-queue-trace"] = {
    title: "Carrying the trace across a queue",
    legend: [["lg-act", "working now"], ["lg-done", "in trace A"], ["lg-out", "context lost"], ["lg-idle", "idle"]],
    build() {
        const draw = (o) => {
            let s = boxHTML(90, 10, 170, 44, "POST /orders", o.api || "n-idle", o.apiSub || "");
            s += boxHTML(90, 108, 170, 44, "Queue message", o.q || "n-idle", o.qSub || "no message yet");
            s += boxHTML(90, 206, 170, 44, "E-mail worker", o.w || "n-idle", o.wSub || "");
            s += arrowHTML(175, 76, 175, 104, o.e1 || "e-idle");
            s += arrowHTML(175, 174, 175, 202, o.e2 || "e-idle");
            return svgHTML(350, 270, s);
        };
        const a = "trace A, 180 ms";
        const f = [];
        f.push({ stage: draw({ api: "n-done", apiSub: a }), note: "The trace of <code>POST /orders</code> shows all database calls, 180 ms, everything green. The e-mail is not in it." });
        f.push({ stage: panesHTML([{ title: "HTTP call", items: [{ text: "out: write traceparent", cls: "is-done" }, { text: "in: read traceparent", cls: "is-done" }] }, { title: "Queue", items: [{ text: "no automatic header", cls: "is-out" }] }]), note: "HTTP \"just works\" because the instrumentation writes and reads the <code>traceparent</code> header. A queue message has no automatic header." });
        f.push({ stage: draw({ api: "n-act", apiSub: a, q: "n-out", qSub: "headers: empty", e1: "e-act" }), note: "The API puts the message on the queue. Nobody copies the context into it." });
        f.push({ stage: draw({ api: "n-done", apiSub: a, q: "n-out", qSub: "headers: empty", w: "n-act", wSub: "finds no parent", e1: "e-done", e2: "e-act" }), note: "The worker receives the message and finds no context." });
        f.push({ stage: draw({ api: "n-done", apiSub: a, q: "n-idle", qSub: "consumed", w: "n-out", wSub: "new trace B" }), note: "So it starts a new trace with its own <code>trace_id</code>. You see two separate traces." });
        f.push({ stage: draw({ api: "n-act", apiSub: "propagation.inject", q: "n-done", qSub: "has traceparent", e1: "e-act" }), note: "The fix on the producer side: <code>propagation.inject</code> writes <code>traceparent</code> into the message headers." });
        f.push({ stage: draw({ api: "n-done", apiSub: a, q: "n-done", qSub: "has traceparent", w: "n-act", wSub: "propagation.extract", e1: "e-done", e2: "e-act" }), note: "The consumer reads the headers with <code>propagation.extract</code> and gets the parent context." });
        f.push({ stage: draw({ api: "n-done", apiSub: a, q: "n-done", qSub: "consumed", w: "n-done", wSub: "trace A, child span", e1: "e-done", e2: "e-done" }), note: "The span <code>send-confirmation</code> has the same <code>trace_id</code>, and its parent is the producer span." });
        f.push({ stage: panesHTML([{ title: "Usually automatic", items: [{ text: "Kafka, AMQP", cls: "is-done" }] }, { title: "Check yourself", items: [{ text: "SQS", cls: "is-cmp" }, { text: "database queue", cls: "is-cmp" }] }]), note: "Many Kafka and AMQP instrumentations do this for you. For SQS or your own database queue, check it." });
        f.push({ stage: panesHTML([{ title: "500 messages", items: [{ text: "from 500 traces", cls: "is-cmp" }] }, { title: "One worker run", items: [{ text: "cannot have 500 parents", cls: "is-out" }, { text: "span link to each", cls: "is-done" }] }]), note: "A batch is the exception: one run cannot have 500 parents. Add a <b>span link</b> to each producer instead." });
        f.push({ stage: panesHTML([{ title: "Send", items: [{ text: "inject into headers", cls: "is-done" }] }, { title: "Receive", items: [{ text: "extract from headers", cls: "is-done" }] }]), note: "<b>Conclusion.</b> Context travels only if something carries it. Across a queue, inject it into the message headers and extract it in the worker." });
        return f;
    },
};

VIZ["q-39-slow-burn"] = {
    title: "A slow burn empties the budget without a page",
    legend: [["lg-act", "changes now"], ["lg-done", "catches it"], ["lg-out", "misses it"], ["lg-idle", "not there"]],
    build() {
        const draw = (day, used, rules) => {
            let s = capHTML(175, 16, `${day}: ${used}% of the budget used`);
            s += `<rect x="25" y="26" width="300" height="24" rx="6" class="n-idle" stroke-width="2"/>`;
            if (used) s += `<rect x="25" y="26" width="${3 * used}" height="24" rx="6" class="${used >= 100 ? "n-out" : "n-act"}" stroke-width="2"/>`;
            [["14.4x: page", 0], ["6x, 6 h: page", 1], ["1x, 3 d: ticket", 2]].forEach(([label, i]) => {
                s += boxHTML(90, 72 + i * 52, 170, 38, label, rules[i] || "n-idle");
            });
            return svgHTML(350, 230, s);
        };
        const f = [];
        f.push({ stage: draw("day 0", 0, ["n-cmp"]), note: "The only alert pages at a burn rate of 14.4. The error budget covers 30 days." });
        f.push({ stage: draw("day 0, 1 endpoint breaks", 0, ["n-out"]), note: "A small endpoint breaks and causes a constant burn rate of <b>2</b>. That is far below 14.4, so nothing fires." });
        f.push({ stage: draw("day 5", 33, ["n-out"]), note: "At rate 2 the 30-day budget lasts 30 / 2 = 15 days. After 5 days a third is gone." });
        f.push({ stage: draw("day 10", 67, ["n-out"]), note: "Day 10: two thirds are used. Still nobody has been paged." });
        f.push({ stage: draw("day 15", 100, ["n-out"]), note: "Day 15: the budget is used up, and no alert ever fired." });
        f.push({ stage: draw("add a second alert", 0, ["n-cmp", "n-act"]), note: "Missing alert one: burn <b>6x</b> over six hours pages. At 6x the budget would last only 5 days." });
        f.push({ stage: draw("add a third alert", 0, ["n-cmp", "n-cmp", "n-act"]), note: "Missing alert two: burn rate <b>1</b> over three days opens a ticket, not a page." });
        f.push({ stage: draw("replay: day 3", 20, ["n-out", "n-out", "n-done"]), note: "Replay the rate-2 fault. Over 3 days it is above 1x, so a ticket exists with about 80% of the budget left." });
        f.push({ stage: panesHTML([{ title: "Ticket", items: [{ text: "no one woken", cls: "is-done" }, { text: "read on a workday", cls: "is-act" }] }, { title: "Weekly review", items: [{ text: "budget remaining", cls: "is-act" }, { text: "steers decisions", cls: "is-cmp" }] }]), note: "Somebody must look at the ticket on a working day. Also review the remaining budget every week." });
        f.push({ stage: panesHTML([{ title: "Burn rate to days", items: [{ text: "1x: 30 days", cls: "is-cmp" }, { text: "2x: 15 days", cls: "is-cmp" }, { text: "6x: 5 days", cls: "is-act" }, { text: "14.4x: 2.1 days", cls: "is-out" }] }]), note: "<b>Conclusion.</b> One fast-burn alert is not enough. Add a slower page at 6x and a ticket at 1x, so that slow burns are seen too." });
        return f;
    },
};

VIZ["q-40-first-five"] = {
    title: "The first five minutes after a bad deploy",
    legend: [["lg-act", "doing now"], ["lg-done", "done or healthy"], ["lg-out", "broken"], ["lg-cmp", "later or checking"]],
    build() {
        const draw = (time, version, vc, rate, rc, action, ac = "is-act") => panesHTML([
            { title: "Clock", items: [time] },
            { title: "Serving", items: [{ text: version, cls: vc }] },
            { title: "5xx rate", items: [{ text: rate, cls: rc }] },
            { title: "You", items: [{ text: action, cls: ac }] },
        ]);
        const bad = "v2.8.0";
        const good = "v2.7.9";
        const f = [];
        f.push({ stage: draw("2:14 PM", bad, "is-act", "0.05%", "is-done", "deploy v2.8.0"), note: "At 2:14 PM you deploy v2.8.0 of <code>checkout-api</code>. The 5xx rate is 0.05%." });
        f.push({ stage: draw("2:18 PM", bad, "is-out", "8%", "is-out", "alert fires", "is-out"), note: "Four minutes later the SLO burn-rate alert fires. The 5xx rate is now 8%." });
        f.push({ stage: draw("minute 0", bad, "is-out", "8%", "is-out", "ack page, declare"), note: "Acknowledge the page and declare an incident in the team channel." });
        f.push({ stage: draw("minute 1", bad, "is-cmp", "8%", "is-out", "check recent changes"), note: "Check recent deploys and config changes. v2.8.0 landed just before the alert, so it is the first suspect." });
        f.push({ stage: draw("minute 1 to 3", good, "is-act", "8%", "is-out", "roll back"), note: "Mitigate before you diagnose: <code>kubectl rollout undo</code>, a GitOps <code>git revert</code>, or turn the feature flag off." });
        f.push({ stage: draw("minute 3", good, "is-done", "falling", "is-cmp", "watch dashboard"), note: "Do not assume the rollback worked. Watch the 5xx dashboard." });
        f.push({ stage: draw("minute 4", good, "is-done", "0.05%", "is-done", "confirm baseline", "is-done"), note: "The rate is back at its baseline of 0.05%. Users are no longer affected." });
        f.push({ stage: draw("minute 5", good, "is-done", "0.05%", "is-done", "post all-clear"), note: "Post an all-clear status update, so that others stop guessing." });
        f.push({ stage: draw("after minute 5", good, "is-done", "0.05%", "is-done", "read v2.8.0 logs"), note: "Only now inspect the captured logs and traces of v2.8.0 to find the root cause." });
        f.push({ stage: draw("follow-up", good, "is-done", "0.05%", "is-done", "regression test"), note: "Write a regression test, so that the same fault is caught before the next deploy." });
        f.push({ stage: panesHTML([{ title: "First", items: [{ text: "declare", cls: "is-done" }, { text: "mitigate", cls: "is-done" }, { text: "verify", cls: "is-done" }] }, { title: "Then", items: [{ text: "diagnose", cls: "is-cmp" }, { text: "prevent", cls: "is-cmp" }] }]), note: "<b>Conclusion.</b> Restore service first and find the cause afterwards. A rollback within minutes beats debugging while 8% of requests fail." });
        return f;
    },
};

VIZ["q-41-sbom-query"] = {
    title: "Asking the SBOMs who is affected",
    legend: [["lg-act", "checking"], ["lg-out", "affected"], ["lg-done", "safe"], ["lg-cmp", "known, not yet checked"]],
    build() {
        const NAMES = ["orders", "billing", "gateway", "reports"];
        const VERS = ["3.0.12", "3.0.15", "3.0.9", "none"];
        const VERDICT = ["affected", "safe", "affected", "safe"];
        const draw = (checked, active, fill = "is-cmp") => {
            const rows = [["service", "openssl", "result"]];
            const marks = { "0,0": "is-head", "0,1": "is-head", "0,2": "is-head" };
            NAMES.forEach((n, i) => {
                const done = i < checked;
                rows.push([n, VERS[i], done ? VERDICT[i] : "?"]);
                const cls = i === active ? "is-act" : done ? (VERDICT[i] === "affected" ? "is-out" : "is-done") : fill;
                marks[`${i + 1},0`] = cls;
                marks[`${i + 1},1`] = cls;
                marks[`${i + 1},2`] = cls;
            });
            return dataGridHTML(rows, marks);
        };
        const f = [];
        f.push({ stage: panesHTML([{ title: "Announcement", items: [{ text: "openssl 3.0.12 flaw", cls: "is-out" }, { text: "fixed in 3.0.13", cls: "is-done" }] }]), note: "A critical flaw in <code>openssl 3.0.12</code> is announced. The fix is 3.0.13, so every older version is affected." });
        f.push({ stage: draw(0, -1), note: "One SBOM is stored for each deployed image digest. The index already lists the packages of all four services." });
        f.push({ stage: draw(0, 0), note: "Query: which services have <code>openssl</code> older than 3.0.13? First row: <code>orders</code>." });
        f.push({ stage: draw(1, 1), note: "<code>orders</code> has 3.0.12, so it is <b>affected</b>. Next: <code>billing</code>." });
        f.push({ stage: draw(2, 2), note: "<code>billing</code> has 3.0.15, newer than the fix, so it is safe. Next: <code>gateway</code>." });
        f.push({ stage: draw(3, 3), note: "<code>gateway</code> has 3.0.9. Compared as numbers, 9 is older than 13, so it is affected. A text search for 3.0.12 would miss it." });
        f.push({ stage: draw(4, -1), note: "<code>reports</code> has no openssl. In seconds the answer is <code>['orders', 'gateway']</code>." });
        f.push({ stage: panesHTML([{ title: "orders + gateway", items: [{ text: "bump base image", cls: "is-act" }, { text: "rebuild", cls: "is-cmp" }, { text: "re-scan and sign", cls: "is-cmp" }, { text: "roll out", cls: "is-cmp" }] }]), note: "Bump the base image in the two Dockerfiles. CI rebuilds, re-scans, signs and rolls out." });
        f.push({ stage: panesHTML([{ title: "Without SBOMs", items: [{ text: "inspect 40 repos", cls: "is-out" }, { text: "exec into clusters", cls: "is-out" }, { text: "guess; takes days", cls: "is-out" }] }]), note: "Without SBOMs, engineers inspect 40 repositories by hand and exec into containers to guess what they hold." });
        f.push({ stage: panesHTML([{ title: "With SBOMs", items: [{ text: "one query", cls: "is-done" }, { text: "exact service list", cls: "is-done" }] }, { title: "Without", items: [{ text: "manual search", cls: "is-out" }] }]), note: "<b>Conclusion.</b> Store an SBOM for every deployed digest. Then a new flaw becomes a quick query instead of a days-long hunt." });
        return f;
    },
};

});
