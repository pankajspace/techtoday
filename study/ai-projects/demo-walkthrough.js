/* ==========================================================================
   TechToday — AI demo walkthrough engine

   Each project page (NN-project/index.html) loads its own walkthrough-data.js,
   which sets window.PROJECT_WALKTHROUGH, and then this file. This file draws
   the page:

     - a side list of the project's demos (one demo is on screen at a time)
     - a short introduction to the chosen demo
     - a numbered step bar and Play / Back / Next buttons
     - two halves: "What the user sees" (a copy of the app's screen) and
       "What happens behind the scenes" (the explanation of the current step)
     - the things to remember, the code and a link to the full explanation

   Data fields this file reads (the ones marked "optional" are the newer,
   plain-language fields; when one is missing the older field is used):

     project   id, icon, title, tagline, docLink { href, label }, demos[]
     demo      id, title, concept, endpoint, explainerHref, actionLabel,
               busyLabel, nodes[], scenarios[], codeFile, code, takeaways[]
               summary   (optional)  "What this demo shows"   -> else concept
               watchFor  (optional)  "What to watch for"      -> else hidden
     node      name, sub   (kind is kept in the data but no longer shown)
     scenario  label, chipLabel, options[], fields[], metrics[], output, steps[]
     step      title, uiState, nodeStates[], nodeSubs{}, payload, buttonText,
               partialOutput, fieldOverrides, metrics, output
               (statusText is kept in older data but no longer shown: the
               busy button already says that the app is working)
               what        (optional)  "What happens"    -> else narrative
               why         (optional)  "Why it matters"  -> else desc, shown
                                       under the heading "In more detail"
               dataCaption (optional)  caption of the data -> else meta
   ========================================================================== */

(() => {
    /* ---------------------------------------------------------------------
       Small helpers
       --------------------------------------------------------------------- */

    // Make any text safe to place inside HTML.
    const esc = (s) =>
        String(s ?? "").replace(/[&<>"]/g, (c) => (
            { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]
        ));

    // Text between two backticks (`like this`) is shown as a short piece of
    // code. The input must already be HTML (escaped text, or text from the
    // data that uses <code> and <strong>).
    const ticksToCode = (html) => String(html ?? "").replace(/`([^`<>\n]+)`/g, "<code>$1</code>");

    const PY_KW = new Set(
        ("False None True and as assert async await break class continue def del elif else except " +
            "finally for from global if import in is lambda nonlocal not or pass raise return try " +
            "while with yield match case self cls").split(" ")
    );

    // Colour a block of Python code (used in the code drawer).
    const highlightPython = (code) => {
        const src = String(code || "").trim();
        const re = /(#[^\n]*)|([rbfuRBFU]{0,2}"""[\s\S]*?"""|[rbfuRBFU]{0,2}'''[\s\S]*?'''|[rbfuRBFU]{0,2}"(?:\\.|[^"\\\n])*"|[rbfuRBFU]{0,2}'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|(@[A-Za-z_]\w*|\b[A-Za-z_]\w*\b)/g;
        let out = "";
        let last = 0;
        let prevWord = "";
        let m;
        while ((m = re.exec(src)) !== null) {
            out += esc(src.slice(last, m.index));
            last = m.index + m[0].length;
            const [, com, str, num, word] = m;
            if (com !== undefined) {
                out += `<span class="tok-com">${esc(com)}</span>`;
            } else if (str !== undefined) {
                out += `<span class="tok-str">${esc(str)}</span>`;
            } else if (num !== undefined) {
                out += `<span class="tok-num">${esc(num)}</span>`;
            } else if (word !== undefined) {
                const nextChar = src.slice(last).match(/^\s*\(/);
                let cls = "";
                if (word.startsWith("@")) cls = "tok-fn";
                else if (PY_KW.has(word)) cls = "tok-kw";
                else if (prevWord === "def" || prevWord === "class" || nextChar) cls = "tok-fn";
                out += cls ? `<span class="${cls}">${esc(word)}</span>` : esc(word);
                prevWord = word;
                continue;
            }
            prevWord = "";
        }
        return out + esc(src.slice(last));
    };

    // Colour the data of one step (JSON, an HTTP request, a few code lines).
    const highlightPayload = (text) => {
        const src = String(text || "").trim();
        const re = /(#[^\n]*|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*")(\s*:)?|(\b(?:true|false|null|None|True|False|POST|GET|HTTP)\b)|(\b\d+(?:\.\d+)?\b)/g;
        let out = "";
        let last = 0;
        let m;
        while ((m = re.exec(src)) !== null) {
            out += esc(src.slice(last, m.index));
            last = m.index + m[0].length;
            const [, com, str, colon, kw, num] = m;
            if (com !== undefined) {
                out += `<span class="tok-com">${esc(com)}</span>`;
            } else if (str !== undefined) {
                if (colon !== undefined) {
                    out += `<span class="tok-key">${esc(str)}</span>${esc(colon)}`;
                } else {
                    out += `<span class="tok-str">${esc(str)}</span>`;
                }
            } else if (kw !== undefined) {
                out += `<span class="tok-kw">${esc(kw)}</span>`;
            } else if (num !== undefined) {
                out += `<span class="tok-num">${esc(num)}</span>`;
            }
        }
        return out + esc(src.slice(last));
    };

    const copyToClipboard = async (text) => {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
    };

    /* ---------------------------------------------------------------------
       Reading the data: newer plain-language fields first, older ones second
       --------------------------------------------------------------------- */

    const demoSummary = (demo) => demo.summary || demo.concept || "";
    const stepWhat = (step) => step.what || step.narrative || step.desc || "";
    // The second paragraph of a step. New data gives the reason ("why"). Older
    // data only has a second description ("desc"), which is not always a
    // reason, so it gets a neutral heading. Nothing is shown twice: if "desc"
    // already served as "What happens", there is no second paragraph.
    const stepSecond = (step) => {
        if (step.why) return { label: "Why it matters", text: step.why };
        if (step.desc && (step.what || step.narrative)) return { label: "In more detail", text: step.desc };
        return { label: "", text: "" };
    };
    const stepDataCaption = (step) => step.dataCaption || step.meta || "";

    // What the app's screen looks like at a step. The data normally says so;
    // if not: first step = typing, last step = finished, in between = working.
    const stepUiState = (step, idx, total) =>
        step.uiState || (idx === 0 ? "input" : idx === total - 1 ? "complete" : "processing");

    // Step titles up to this many characters fit under the step bar at the
    // normal size; longer ones switch the bar to its smaller "wordy" style.
    const STEP_TITLE_COMFORT = 26;
    // Step titles longer than this are printed a little smaller as a heading.
    const STEP_HEADING_COMFORT = 32;

    // How long one step stays on screen while Play is running (milliseconds).
    const SPEEDS = [
        { label: "Slow", ms: 7500 },
        { label: "Normal", ms: 4800 },
        { label: "Fast", ms: 2600 },
    ];
    const DEFAULT_SPEED = 1;

    /* ---------------------------------------------------------------------
       The page
       --------------------------------------------------------------------- */

    const initProjectWalkthrough = () => {
        const cfg = window.PROJECT_WALKTHROUGH;
        const root = document.getElementById("dw-app");
        if (!cfg || !root) return;

        const demos = cfg.demos || [];

        // The page frame: top bar, side column (project + demo list), main column.
        const pickerHTML =
            demos.length > 1
                ? `<nav class="dw-picker" aria-label="Demos in this project">
                       <p class="dw-label" id="dw-picker-label">Demos in this project</p>
                       <ol class="dw-picker-list" aria-labelledby="dw-picker-label">
                           ${demos
                               .map(
                                   (d, i) => `
                               <li>
                                   <button type="button" class="dw-picker-btn" data-demo="${i}">
                                       <span class="dw-picker-num">${i + 1}</span>
                                       <span class="dw-picker-name">${esc(d.title)}</span>
                                   </button>
                               </li>`
                               )
                               .join("")}
                       </ol>
                   </nav>`
                : "";

        const docLinkHTML = cfg.docLink
            ? `<a class="dw-link dw-side-link" href="${esc(cfg.docLink.href)}">${esc(cfg.docLink.label)} <span aria-hidden="true">&rarr;</span></a>`
            : "";

        // "Updated on" date: .github/scripts/stamp-course-dates.js writes it on the app element.
        const updated = /^(\d{4})-(\d{2})-(\d{2})$/.exec(root.dataset.updated || "");
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const updatedHTML = updated
            ? `<p class="dw-project-updated">Updated on <time datetime="${updated[0]}">${Number(updated[3])} ${months[updated[2] - 1]} ${updated[1]}</time></p>`
            : "";

        root.innerHTML = `
            <header class="dw-site-header">
                <div class="dw-container dw-site-nav">
                    <a href="../../../index.html" class="dw-brand">
                        <span class="dw-brand-logo" aria-hidden="true"></span>
                        <span>TechToday</span>
                    </a>
                    <a href="../ai-projects.html" class="dw-back-link"><span aria-hidden="true">&larr;</span> All AI demos</a>
                </div>
            </header>

            <div class="dw-container dw-layout">
                <aside class="dw-side">
                    <div class="dw-project">
                        <span class="dw-project-icon" aria-hidden="true">${esc(cfg.icon || "✨")}</span>
                        <h1 class="dw-project-title">${esc(cfg.title)}</h1>
                    </div>
                    <p class="dw-project-tagline">${esc(cfg.tagline)}</p>
                    ${updatedHTML}
                    ${pickerHTML}
                    ${docLinkHTML}
                </aside>
                <main class="dw-main" id="dw-main"></main>
            </div>

            <footer class="dw-footer">
                <div class="dw-container">TechToday &middot; ${esc(cfg.title)} &middot; step-by-step demos</div>
            </footer>
        `;

        const mainEl = root.querySelector("#dw-main");
        const headerEl = root.querySelector(".dw-site-header");
        const sideEl = root.querySelector(".dw-side");
        const pickerBtns = Array.from(root.querySelectorAll(".dw-picker-btn"));

        // The side column stays in view while the page scrolls. If it is
        // taller than the window (a long list of demos) it scrolls away with
        // the page instead, so that no demo is hidden below the window's edge.
        const fitSide = () => {
            sideEl.classList.remove("is-tall");
            sideEl.classList.toggle("is-tall", sideEl.scrollHeight > sideEl.clientHeight + 1);
        };
        fitSide();
        window.addEventListener("resize", fitSide);

        // On a narrow screen the two halves sit one under the other. There the
        // explanation comes first, right under the step bar, because it is the
        // part that changes with every step.
        const narrow = window.matchMedia("(max-width: 860px)");
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

        if (!demos.length) {
            mainEl.innerHTML = `<p class="dw-empty">This project has no demos yet.</p>`;
            return;
        }

        // What is on screen right now.
        let demoIdx = -1;
        let scenarioIdx = 0;
        let stepIdx = 0;
        let timer = null;
        let speedIdx = DEFAULT_SPEED;
        let el = {}; // the parts of the current demo that change from step to step

        const currentDemo = () => demos[demoIdx];
        const currentScenario = () => {
            const list = currentDemo().scenarios || [];
            return list[scenarioIdx] || list[0] || { steps: [] };
        };
        const currentSteps = () => currentScenario().steps || [];

        // A short fade that tells the eye "this part just changed". The class
        // is taken off again when the fade ends (see "animationend" below).
        const fade = (node) => {
            node.classList.remove("is-fresh");
            void node.offsetWidth;
            node.classList.add("is-fresh");
        };
        let shownKey = ""; // demo / example / step that the explanation shows

        const stopTimer = () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        };

        /* -----------------------------------------------------------------
           Draw one demo. Called when a demo is chosen. Everything that does
           not change from step to step is written here, once.
           ----------------------------------------------------------------- */
        const mountDemo = () => {
            const demo = currentDemo();
            const scenarios = demo.scenarios || [];
            const action = demo.actionLabel || "Run demo";
            const summary = demoSummary(demo);

            const introHTML = `
                <div class="dw-intro-grid${demo.watchFor ? "" : " is-single"}">
                    ${
                        summary
                            ? `<div>
                                   <h3 class="dw-label">What this demo shows</h3>
                                   <p class="dw-intro-text">${esc(summary)}</p>
                               </div>`
                            : ""
                    }
                    ${
                        demo.watchFor
                            ? `<div>
                                   <h3 class="dw-label">What to watch for</h3>
                                   <p class="dw-intro-text">${esc(demo.watchFor)}</p>
                               </div>`
                            : ""
                    }
                </div>`;

            const examplesHTML =
                scenarios.length > 1
                    ? `<div class="dw-examples">
                           <span class="dw-examples-label" id="dw-examples-label">Try an example</span>
                           <div class="dw-chips" role="group" aria-labelledby="dw-examples-label">
                               ${scenarios
                                   .map(
                                       (s, i) =>
                                           `<button type="button" class="dw-chip" data-sc="${i}" title="${esc(s.label)}">${esc(s.chipLabel || s.label)}</button>`
                                   )
                                   .join("")}
                           </div>
                       </div>`
                    : "";

            const takeaways = demo.takeaways || [];
            const takeawaysHTML = takeaways.length
                ? `<section class="dw-remember">
                       <h3 class="dw-section-title">Key things to remember</h3>
                       <ol class="dw-remember-list">
                           ${takeaways.map((t) => `<li>${ticksToCode(t)}</li>`).join("")}
                       </ol>
                   </section>`
                : "";

            const codeHTML = demo.code
                ? `<details class="dw-fold dw-code">
                       <summary class="dw-fold-summary">
                           <span class="dw-fold-arrow" aria-hidden="true"></span>
                           <span>See the code behind this demo</span>
                       </summary>
                       <div class="dw-fold-body">
                           <p class="dw-fold-caption">
                               This is the main Python code of the demo${demo.codeFile ? `, from the file <code>${esc(demo.codeFile)}</code>` : ""}.${
                                   demo.endpoint
                                       ? ` The app&rsquo;s screen reaches it through <code>${esc(demo.endpoint)}</code>.`
                                       : ""
                               }
                           </p>
                           <div class="dw-code-box">
                               <button type="button" class="dw-copy-btn" data-action="copy-code">Copy</button>
                               <pre class="dw-pre"><code>${highlightPython(demo.code)}</code></pre>
                           </div>
                       </div>
                   </details>`
                : "";

            const explainerHTML = demo.explainerHref
                ? `<p class="dw-more"><a class="dw-link" href="${esc(demo.explainerHref)}">Read the full explanation of this demo <span aria-hidden="true">&rarr;</span></a></p>`
                : "";

            // Where to go when this demo is finished.
            const nextDemo = demos[demoIdx + 1];
            const onwardHTML = nextDemo
                ? `<p class="dw-more"><button type="button" class="dw-link dw-link-btn" data-goto-demo="${demoIdx + 1}">Next demo: ${esc(nextDemo.title)} <span aria-hidden="true">&rarr;</span></button></p>`
                : demos.length > 1
                  ? `<p class="dw-more dw-more-end">That was the last demo of this project. <a class="dw-link" href="../ai-projects.html">Back to all AI demos <span aria-hidden="true">&rarr;</span></a></p>`
                  : "";

            mainEl.innerHTML = `
                <article class="dw-demo" id="demo-${esc(demo.id)}">
                    <header class="dw-intro">
                        <p class="dw-eyebrow">${demos.length > 1 ? `Demo ${demoIdx + 1} of ${demos.length}` : "Demo"}</p>
                        <h2 class="dw-demo-title">${esc(demo.title)}</h2>
                        ${introHTML}
                    </header>

                    <section class="dw-player" aria-label="Step-by-step walkthrough">
                        <div class="dw-controls">
                            <p class="dw-howto" data-role="howto"></p>
                            <div class="dw-transport">
                                <button type="button" class="dw-btn dw-btn-primary" data-action="play"></button>
                                <button type="button" class="dw-btn" data-action="prev" title="Previous step (Left arrow key)"><span aria-hidden="true">&larr;</span> Back</button>
                                <span class="dw-transport-count" data-role="transport-count" aria-hidden="true"></span>
                                <button type="button" class="dw-btn" data-action="next" title="Next step (Right arrow key)">Next <span aria-hidden="true">&rarr;</span></button>
                                <label class="dw-speed">
                                    <span>Speed</span>
                                    <select data-role="speed" aria-label="Play speed">
                                        ${SPEEDS.map(
                                            (s, i) => `<option value="${i}"${i === speedIdx ? " selected" : ""}>${s.label}</option>`
                                        ).join("")}
                                    </select>
                                </label>
                            </div>
                        </div>

                        <ol class="dw-stepbar" data-role="stepbar" aria-label="Steps of this demo"></ol>

                        <div class="dw-stage">
                            <section class="dw-screen" aria-label="What the user sees">
                                <h3 class="dw-half-title">What the user sees</h3>
                                ${examplesHTML}
                                <div class="dw-app" data-role="app">
                                    <div class="dw-app-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                                    <div class="dw-app-fields" data-role="fields"></div>
                                    <button type="button" class="dw-app-btn" data-action="sim-run"></button>
                                    <div class="dw-field">
                                        <span class="dw-field-label">Result</span>
                                        <div class="dw-output" data-role="output"></div>
                                    </div>
                                </div>
                                <div class="dw-numbers" data-role="numbers" hidden></div>
                            </section>

                            <section class="dw-behind" aria-label="What happens behind the scenes">
                                <h3 class="dw-half-title">
                                    What happens behind the scenes
                                    <span class="dw-half-count" data-role="count"></span>
                                </h3>
                                <div class="dw-explain" data-role="explain" aria-live="polite"></div>
                                <div class="dw-where">
                                    <p class="dw-label">Where it happens</p>
                                    <ol class="dw-pipe" data-role="pipe"></ol>
                                    <div class="dw-pipe-detail" data-role="pipe-detail"></div>
                                </div>
                                <details class="dw-fold dw-data">
                                    <summary class="dw-fold-summary">
                                        <span class="dw-fold-arrow" aria-hidden="true"></span>
                                        <span class="dw-when-closed">Show the data for this step</span>
                                        <span class="dw-when-open">Hide the data for this step</span>
                                    </summary>
                                    <div class="dw-fold-body">
                                        <p class="dw-fold-caption" data-role="data-caption"></p>
                                        <pre class="dw-pre" data-role="data"></pre>
                                    </div>
                                </details>
                            </section>
                        </div>
                    </section>

                    <div class="dw-after">
                        ${takeawaysHTML}
                        ${codeHTML}
                        ${explainerHTML}
                        ${onwardHTML}
                    </div>
                </article>
            `;

            const q = (sel) => mainEl.querySelector(sel);
            el = {
                article: q(".dw-demo"),
                player: q(".dw-player"),
                transport: q(".dw-transport"),
                stage: q(".dw-stage"),
                screen: q(".dw-screen"),
                behind: q(".dw-behind"),
                howto: q('[data-role="howto"]'),
                play: q('[data-action="play"]'),
                prev: q('[data-action="prev"]'),
                next: q('[data-action="next"]'),
                stepbar: q('[data-role="stepbar"]'),
                chips: Array.from(mainEl.querySelectorAll(".dw-chip")),
                app: q('[data-role="app"]'),
                fields: q('[data-role="fields"]'),
                appBtn: q('[data-action="sim-run"]'),
                output: q('[data-role="output"]'),
                numbers: q('[data-role="numbers"]'),
                count: q('[data-role="count"]'),
                transportCount: q('[data-role="transport-count"]'),
                explain: q('[data-role="explain"]'),
                pipe: q('[data-role="pipe"]'),
                pipeDetail: q('[data-role="pipe-detail"]'),
                dataCaption: q('[data-role="data-caption"]'),
                data: q('[data-role="data"]'),
                action,
            };

            orderHalves();
            mountStepBar();
            update();
        };

        const orderHalves = () => {
            if (!el.stage) return;
            const first = narrow.matches ? el.behind : el.screen;
            if (el.stage.firstElementChild !== first) el.stage.prepend(first);
        };
        narrow.addEventListener("change", orderHalves);

        /* -----------------------------------------------------------------
           Keeping the explanation in view. After Play, Back, Next or an
           arrow key the page scrolls to the walkthrough if the explanation
           of the step is not fully on screen and scrolling can fix that.
           ----------------------------------------------------------------- */
        const viewEdges = () => {
            const barFixed = window.getComputedStyle(el.transport).position === "fixed";
            return {
                barFixed,
                top: headerEl.getBoundingClientRect().bottom,
                bottom: window.innerHeight - (barFixed ? el.transport.offsetHeight : 0),
            };
        };

        const explanationStarted = () => {
            const { top, bottom } = viewEdges();
            const r = el.explain.getBoundingClientRect();
            return r.top < bottom - 60 && r.bottom > top;
        };

        const showExplanation = () => {
            const { barFixed, top, bottom } = viewEdges();
            const gap = 16;
            const r = el.explain.getBoundingClientRect();
            // Buttons fixed to the screen's edge (phone): the step bar goes to
            // the top. Otherwise the whole player, buttons included.
            const target = (barFixed ? el.stepbar : el.player).getBoundingClientRect();
            const startHidden = r.top < top;
            const endHidden = r.bottom > bottom && target.top > top + gap + 1;
            if (!startHidden && !endHidden) return;
            window.scrollTo({
                top: window.scrollY + target.top - top - gap,
                behavior: reduceMotion.matches ? "auto" : "smooth",
            });
        };

        /* -----------------------------------------------------------------
           The numbered step bar. Its titles depend on the chosen example,
           so it is redrawn when the example changes (not on every step, so
           a focused step button keeps the keyboard focus).
           ----------------------------------------------------------------- */
        const mountStepBar = () => {
            const steps = currentSteps();
            el.stepbar.style.setProperty("--dw-steps", String(steps.length || 1));
            // Titles that were not shortened yet get a smaller, tighter style.
            el.stepbar.classList.toggle(
                "is-wordy",
                steps.some((st) => String(st.title || "").length > STEP_TITLE_COMFORT)
            );
            el.stepbar.innerHTML = steps
                .map(
                    (st, i) => `
                    <li class="dw-step">
                        <button type="button" class="dw-step-btn" data-step="${i}" title="Step ${i + 1}: ${esc(st.title)}">
                            <span class="dw-step-num" aria-hidden="true"><span class="dw-step-digit">${i + 1}</span><span class="dw-step-tick">&#10003;</span></span>
                            <span class="dw-step-title"><span class="dw-sr">Step ${i + 1}: </span>${esc(st.title)}</span>
                        </button>
                    </li>`
                )
                .join("");
            el.stepBtns = Array.from(el.stepbar.querySelectorAll(".dw-step-btn"));
            el.howto.innerHTML =
                `Press <strong>Play</strong> to watch all ${steps.length} steps, ` +
                `or go one step at a time with <strong>Next</strong>.`;
        };

        /* -----------------------------------------------------------------
           Show the current step. Called after every change.
           ----------------------------------------------------------------- */
        const update = () => {
            const demo = currentDemo();
            const sc = currentScenario();
            const steps = currentSteps();
            if (!steps.length) return;
            stepIdx = Math.max(0, Math.min(stepIdx, steps.length - 1));
            const step = steps[stepIdx];
            const isLast = stepIdx === steps.length - 1;
            const uiState = stepUiState(step, stepIdx, steps.length);
            const busy = uiState === "submitting" || uiState === "processing";
            const done = uiState === "complete";

            // 1. Buttons and step bar
            el.prev.disabled = stepIdx === 0;
            el.next.disabled = isLast;
            el.play.classList.toggle("is-playing", Boolean(timer));
            el.play.innerHTML = timer
                ? `<span aria-hidden="true">&#10074;&#10074;</span> Pause`
                : isLast
                  ? `<span aria-hidden="true">&#8634;</span> Play again`
                  : `<span aria-hidden="true">&#9654;</span> Play`;

            el.stepBtns.forEach((btn, i) => {
                btn.parentElement.classList.toggle("is-active", i === stepIdx);
                btn.parentElement.classList.toggle("is-done", i < stepIdx);
                if (i === stepIdx) btn.setAttribute("aria-current", "step");
                else btn.removeAttribute("aria-current");
            });
            el.chips.forEach((chip, i) => {
                chip.classList.toggle("is-active", i === scenarioIdx);
                chip.setAttribute("aria-pressed", i === scenarioIdx ? "true" : "false");
            });

            // 2. Left half: the copy of the app's screen
            el.app.className = `dw-app state-${uiState}`;

            let fieldsHTML = "";
            if (sc.options && sc.options.length) {
                fieldsHTML += `<div class="dw-field-row">${sc.options
                    .map(
                        (opt) => `
                        <div class="dw-field">
                            <span class="dw-field-label">${esc(opt.label)}</span>
                            <div class="dw-input">${esc(opt.value)}</div>
                        </div>`
                    )
                    .join("")}</div>`;
            }
            (sc.fields || []).forEach((f, i) => {
                const value =
                    step.fieldOverrides && step.fieldOverrides[i] !== undefined ? step.fieldOverrides[i] : f.value;
                fieldsHTML += `
                    <div class="dw-field">
                        <span class="dw-field-label">${esc(f.label)}</span>
                        <div class="dw-input">${esc(value)}</div>
                    </div>`;
            });
            el.fields.innerHTML = fieldsHTML;

            if (busy) {
                el.appBtn.className = "dw-app-btn is-busy";
                el.appBtn.innerHTML = `<span class="dw-spinner" aria-hidden="true"></span><span>${esc(step.buttonText || demo.busyLabel || "Working…")}</span>`;
            } else if (done) {
                el.appBtn.className = "dw-app-btn is-done";
                el.appBtn.innerHTML = `<span aria-hidden="true">&#10003;</span><span>${esc(el.action)}</span>`;
            } else {
                el.appBtn.className = "dw-app-btn";
                el.appBtn.innerHTML = `<span>${esc(el.action)}</span>`;
            }
            el.appBtn.title = done ? "Play the demo again" : "Play the demo";

            // The result box. While the app is busy it stays quiet: the button
            // above it already shows that the app is working, and the other
            // half of the page says what the app is doing.
            const wasReady = el.output.classList.contains("is-ready");
            if (done) {
                el.output.className = "dw-output is-ready";
                el.output.innerHTML = ticksToCode(esc(step.output || sc.output || ""));
                if (!wasReady) fade(el.output);
            } else if (step.partialOutput) {
                el.output.className = "dw-output";
                el.output.innerHTML = ticksToCode(esc(step.partialOutput));
            } else if (busy) {
                el.output.className = "dw-output is-waiting";
                el.output.innerHTML = `<span>The result appears here at the last step.</span>`;
            } else {
                el.output.className = "dw-output is-waiting";
                el.output.innerHTML = `<span>Nothing yet. Press <strong>${esc(el.action)}</strong> or <strong>Play</strong> to start.</span>`;
            }

            // The numbers of the finished run, shown once the demo is done.
            const metrics = step.metrics || sc.metrics || [];
            if (done && metrics.length) {
                if (el.numbers.hidden) fade(el.numbers);
                el.numbers.hidden = false;
                el.numbers.innerHTML = `
                    <p class="dw-label">This run in numbers</p>
                    <dl class="dw-numbers-list">
                        ${metrics.map((m) => `<div><dt>${esc(m.k)}</dt><dd>${esc(m.v)}</dd></div>`).join("")}
                    </dl>`;
            } else {
                el.numbers.hidden = true;
                el.numbers.innerHTML = "";
            }

            // 3. Right half: the explanation of this step
            el.count.textContent = `step ${stepIdx + 1} of ${steps.length}`;
            el.transportCount.textContent = `${stepIdx + 1} / ${steps.length}`;
            const title = String(step.title || "");
            const what = stepWhat(step);
            const second = stepSecond(step);
            el.explain.innerHTML = `
                <h4 class="dw-step-heading${title.length > STEP_HEADING_COMFORT ? " is-long" : ""}">${esc(title)}</h4>
                ${what ? `<p class="dw-label">What happens</p><p class="dw-explain-text">${ticksToCode(what)}</p>` : ""}
                ${second.text ? `<p class="dw-label">${second.label}</p><p class="dw-explain-text">${ticksToCode(second.text)}</p>` : ""}`;
            const key = `${demoIdx}/${scenarioIdx}/${stepIdx}`;
            if (key !== shownKey) fade(el.explain);
            shownKey = key;

            // 4. The strip that shows which part of the system is working
            const nodes = demo.nodes || [];
            const states = step.nodeStates || [];
            const subs = step.nodeSubs || {};
            el.pipe.innerHTML = nodes
                .map((n, i) => {
                    const st = states[i] || "idle";
                    const cls =
                        st === "active" || st === "tool" ? "is-active" : st === "warn" ? "is-warn" : st === "done" ? "is-done" : "";
                    const word =
                        st === "active" ? "working now" : st === "tool" ? "tool running" : st === "warn" ? "take note" : st === "done" ? "finished" : "not reached yet";
                    return `<li class="dw-pipe-node ${cls}"><span class="dw-pipe-name">${esc(n.name)}</span><span class="dw-sr"> (${word})</span></li>`;
                })
                .join("");

            // One line of detail, only for the parts that matter in this step:
            // the highlighted one (it is working now), and any that is marked
            // "take note".
            const detailOf = (label) => (i) =>
                `<p class="dw-pipe-line">${label ? `<span class="dw-pipe-tag">${label}</span> ` : ""}<strong>${esc(nodes[i].name)}</strong>${
                    subs[i] || nodes[i].sub ? ` &mdash; ${esc(subs[i] || nodes[i].sub)}` : ""
                }</p>`;
            const indexesOf = (...wanted) => nodes.map((_, i) => i).filter((i) => wanted.includes(states[i]));
            let detailHTML =
                indexesOf("active", "tool").map(detailOf("")).join("") +
                indexesOf("warn").map(detailOf("Take note:")).join("");
            if (!detailHTML && nodes.length && nodes.every((_, i) => states[i] === "done")) {
                detailHTML = `<p class="dw-pipe-line">Every part has finished its work.</p>`;
            }
            el.pipeDetail.innerHTML = detailHTML;

            // 5. The folded data of this step
            el.dataCaption.textContent = stepDataCaption(step);
            el.dataCaption.hidden = !stepDataCaption(step);
            el.data.innerHTML = highlightPayload(step.payload || "");
            el.data.closest(".dw-data").hidden = !step.payload;
        };

        /* -----------------------------------------------------------------
           Play, pause and moving between steps
           ----------------------------------------------------------------- */
        const goToStep = (idx) => {
            stopTimer();
            stepIdx = idx;
            update();
        };

        const startTimer = () => {
            stopTimer();
            timer = setInterval(() => {
                const last = currentSteps().length - 1;
                if (stepIdx < last) stepIdx += 1;
                if (stepIdx >= last) stopTimer();
                update();
            }, SPEEDS[speedIdx].ms);
        };

        const play = () => {
            const last = currentSteps().length - 1;
            if (last < 1) return;
            // From the end, start again. From step 1, if its explanation is on
            // screen (so it was read), move on at once so the click has a
            // visible effect; if not, show step 1 first.
            if (stepIdx >= last) stepIdx = 0;
            else if (stepIdx === 0 && explanationStarted()) stepIdx = 1;
            if (stepIdx < last) startTimer();
            update();
            showExplanation();
        };

        const pause = () => {
            stopTimer();
            update();
        };

        /* -----------------------------------------------------------------
           Choosing a demo (side list, or #demo-<id> in the address)
           ----------------------------------------------------------------- */
        const selectDemo = (idx, opts = {}) => {
            if (idx < 0 || idx >= demos.length) return;
            // Put the demo in the address, so the page can be shared or reloaded.
            if (opts.setHash && window.history?.replaceState) {
                window.history.replaceState(null, "", `#demo-${demos[idx].id}`);
            }
            if (idx === demoIdx) return;
            stopTimer();
            demoIdx = idx;
            scenarioIdx = 0;
            stepIdx = 0;
            pickerBtns.forEach((btn, i) => {
                btn.classList.toggle("is-active", i === idx);
                if (i === idx) btn.setAttribute("aria-current", "true");
                else btn.removeAttribute("aria-current");
            });
            mountDemo();

            if (opts.fromUser) {
                // Keep the chosen demo's name visible in the list (it scrolls
                // sideways on small screens) and start reading from the top.
                const btn = pickerBtns[idx];
                const list = btn?.closest(".dw-picker-list");
                if (list && list.scrollWidth > list.clientWidth) {
                    list.scrollLeft += btn.getBoundingClientRect().left - list.getBoundingClientRect().left - 12;
                }
                if (mainEl.getBoundingClientRect().top < 0) mainEl.scrollIntoView({ block: "start" });
            }
        };

        const demoIndexFromHash = () => {
            const id = decodeURIComponent(window.location.hash.replace(/^#/, "")).replace(/^demo-/, "");
            return id ? demos.findIndex((d) => d.id === id) : -1;
        };

        /* -----------------------------------------------------------------
           Clicks and keys
           ----------------------------------------------------------------- */
        root.addEventListener("click", async (e) => {
            const demoBtn = e.target.closest("[data-demo], [data-goto-demo]");
            if (demoBtn) {
                const idx = parseInt(demoBtn.dataset.demo ?? demoBtn.dataset.gotoDemo, 10) || 0;
                selectDemo(idx, { setHash: true, fromUser: true });
                return;
            }

            const chip = e.target.closest("[data-sc]");
            if (chip) {
                stopTimer();
                scenarioIdx = parseInt(chip.dataset.sc, 10) || 0;
                stepIdx = 0;
                mountStepBar();
                update();
                return;
            }

            const stepBtn = e.target.closest("[data-step]");
            if (stepBtn) {
                goToStep(parseInt(stepBtn.dataset.step, 10) || 0);
                return;
            }

            const actEl = e.target.closest("[data-action]");
            if (!actEl) return;
            const act = actEl.dataset.action;
            if (act === "play" || act === "sim-run") {
                if (timer) pause();
                else play();
            } else if (act === "prev") {
                goToStep(stepIdx - 1);
                showExplanation();
            } else if (act === "next") {
                goToStep(stepIdx + 1);
                showExplanation();
            } else if (act === "copy-code") {
                try {
                    await copyToClipboard((currentDemo().code || "").trim());
                    actEl.textContent = "Copied";
                } catch (_) {
                    actEl.textContent = "Could not copy";
                }
                setTimeout(() => {
                    actEl.textContent = "Copy";
                }, 1400);
            }
        });

        root.addEventListener("animationend", (e) => {
            e.target.classList.remove("is-fresh");
        });

        root.addEventListener("change", (e) => {
            if (!e.target.matches('[data-role="speed"]')) return;
            speedIdx = parseInt(e.target.value, 10) || 0;
            if (timer) startTimer();
        });

        // Left and Right arrow keys move one step, as long as the keyboard is
        // not busy elsewhere (a menu, the demo list, or a box that scrolls).
        document.addEventListener("keydown", (e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            const t = e.target;
            const inDemo = t === document.body || (el.article && el.article.contains(t));
            if (!inDemo || t.closest("select, input, textarea, pre")) return;
            e.preventDefault();
            const last = currentSteps().length - 1;
            if (e.key === "ArrowRight" && stepIdx < last) goToStep(stepIdx + 1);
            if (e.key === "ArrowLeft" && stepIdx > 0) goToStep(stepIdx - 1);
            showExplanation();
        });

        window.addEventListener("hashchange", () => {
            const idx = demoIndexFromHash();
            if (idx >= 0) selectDemo(idx);
        });

        const fromHash = demoIndexFromHash();
        selectDemo(fromHash >= 0 ? fromHash : 0);
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initProjectWalkthrough);
    } else {
        initProjectWalkthrough();
    }
})();
