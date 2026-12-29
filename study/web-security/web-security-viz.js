/* ==========================================================================
   TechToday - Web Security Course Animations
   Registers onto window.COURSE_VIZ_PLUGINS before web-security-study.js mounts them.

   Widgets are written in a small step language: "tokens :: note".
   Token suffixes set state: * active, + ok, ! failed, ? waiting, ~ ghost.
   Underscores in labels become spaces. A note starting with !! is the conclusion.
   ========================================================================== */

window.COURSE_VIZ_PLUGINS = window.COURSE_VIZ_PLUGINS || [];

window.COURSE_VIZ_PLUGINS.push((api) => {
    const { VIZ, esc, svgHTML, boxHTML, capHTML, seqHTML, dataGridHTML, scene, rowHTML, stackHTML } = api;

    const SUFFIX = { "*": "act", "+": "done", "!": "out", "?": "cmp", "~": "ghost" };
    const LEGEND = [["act", "active"], ["done", "ok / done"], ["out", "failed / rejected"], ["cmp", "open question"]];
    const sp = (s) => s.replace(/_/g, " ");

    /* Split "name*" into its text and its state */
    const mark = (tok) => {
        const st = tok.length > 1 ? SUFFIX[tok.slice(-1)] : undefined;
        return st ? [tok.slice(0, -1), st] : [tok, ""];
    };

    const noteHTML = (raw) => {
        const text = raw.trim();
        const end = text.startsWith("!!");
        const html = esc(end ? text.slice(2).trim() : text)
            .replace(/`([^`]+)`/g, "<code>$1</code>")
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
            .replace(/\*(\w[^*]*)\*/g, "<i>$1</i>");
        return end ? `<b>Conclusion.</b> ${html}` : html;
    };

    const split = (step) => {
        const i = step.indexOf("::");
        return [step.slice(0, i).trim(), step.slice(i + 2)];
    };

    /* Register a widget: steps is an array, or { value: [label, steps, extra] } for variants */
    const register = (name, title, steps, render, legend, tokens = (t) => t.split(/[\s,;|]+/)) => {
        const flat = Array.isArray(steps) ? steps : Object.values(steps).flatMap((v) => v[1]);
        const used = new Set(flat.flatMap((s) => tokens(split(s)[0]).map((t) => mark(t)[1])));
        const names = legend ? legend.split("|") : [];
        VIZ[name] = {
            title,
            legend: LEGEND.map(([k, l], i) => [k, names[i] || l]).filter(([k]) => used.has(k)).map(([k, l]) => [`lg-${k}`, l]),
            build(opt) {
                const variant = Array.isArray(steps) ? null : steps[opt] || Object.values(steps)[0];
                const list = variant ? variant[1] : steps;
                const draw = render(list, variant ? variant.slice(2) : []);
                return list.map((s, i) => {
                    const [toks, note] = split(s);
                    return { stage: draw(toks, i), note: noteHTML(note) };
                });
            },
        };
        if (!Array.isArray(steps)) {
            VIZ[name].options = Object.entries(steps).map(([value, v]) => ({ value, label: v[0] }));
        }
    };

    /* Architecture diagram. nodes: "id:Label@col,row"; edges: "a>b:label"; step "&" keeps the previous state */
    const flow = (name, title, nodes, edges, steps, o = {}) =>
        register(name, title, steps, (list, extra) => {
            const N = {};
            const px = o.px || 168;
            const py = o.py || 80;
            let W = 0;
            let H = 0;
            (extra[0] || nodes).trim().split(/\s+/).forEach((t) => {
                const [, id, label, c, r] = t.match(/^(\w+):(.+)@([\d.]+),([\d.]+)$/);
                const w = Math.max(96, label.length * 8 + 22);
                const n = { x: 14 + c * px + (px - 34 - w) / 2, y: 30 + r * py, w, h: 38, label: sp(label) };
                N[id] = n;
                W = Math.max(W, n.x + w + 14);
                H = Math.max(H, n.y + 62);
            });
            const minX = Math.min(...Object.values(N).map((n) => n.x));
            Object.values(N).forEach((n) => (n.x += 14 - minX));
            W += 14 - minX;
            const E = (extra[1] || edges).trim().split(/\s+/).map((t) => {
                const [ab, label] = t.split(":");
                const [a, b] = ab.split(">");
                return { a, b, id: ab, label: label ? sp(label) : "" };
            });
            E.forEach((e) => {
                if (E.some((x) => x.a === e.b && x.b === e.a)) e.off = 7;
            });
            let st = null;
            return (toks, i) => {
                if (i === 0 || !toks.startsWith("&")) st = { n: {}, e: {}, sub: {}, elabel: {}, caps: [] };
                else st = { n: { ...st.n }, e: { ...st.e }, sub: { ...st.sub }, elabel: { ...st.elabel }, caps: [] };
                toks.replace(/^&\s*/, "").split(/\s+/).filter(Boolean).forEach((tok) => {
                    if (tok[0] === "^") return st.caps.push([W / 2, 16, sp(tok.slice(1))]);
                    const eq = tok.indexOf("=");
                    if (eq > 0) {
                        const key = tok.slice(0, eq);
                        (key.includes(">") ? st.elabel : st.sub)[key] = sp(tok.slice(eq + 1));
                        return;
                    }
                    const [id, s] = mark(tok);
                    if (id.includes(">")) st.e[id] = s === "done" ? "e-done" : s === "ghost" ? "hide" : s ? "e-act" : "e-idle";
                    else st.n[id] = s ? `n-${s}` : "n-idle";
                });
                return scene(W, H, N, E, st);
            };
        }, o.legend, (t) => t.split(/\s+/).filter((x) => !x.includes("=")));

    /* Sequence diagram. lanes "A|B|C"; step "0>1 label :: note" or "@1 local note :: note" */
    const seq = (name, title, lanes, steps, o = {}) => {
        register(name, title, steps, (list, extra) => {
            const names = (extra[0] || lanes).split("|");
            const gap = o.gap || 210;
            const L = names.map((label, i) => ({ x: 94 + i * gap, label: label.trim() }));
            const W = 188 + (names.length - 1) * gap;
            const H = 104 + list.length * 32;
            const rows = list.map((s) => split(s)[0]);
            return (_, i) => {
                const msgs = [];
                const marks = [];
                rows.slice(0, i + 1).forEach((r, k) => {
                    const y = 92 + k * 32;
                    const m = r.match(/^(\d)>(\d)([!+*?]?)\s*(.*)$/);
                    if (m) msgs.push({ from: +m[1], to: +m[2], y, text: m[4], state: k === i ? "e-act" : m[3] === "!" ? "e-idle" : "e-done" });
                    const a = r.match(/^@(\d)\s+(.*)$/);
                    if (a) marks.push({ x: L[+a[1]].x, y, text: a[2] });
                });
                return seqHTML(W, H, L, msgs, marks);
            };
        });
        VIZ[name].legend = [["lg-act", "this step"], ["lg-done", "already happened"]];
    };

    /* Labelled rows of chips: "Queue: j1 j2* | Worker: j0+" */
    const rows = (name, title, steps, legend) =>
        register(name, title, steps, () => (toks) =>
            stackHTML(...toks.split("|").map((r) => {
                const i = r.indexOf(":");
                const chips = r.slice(i + 1).trim().split(/\s+/).filter(Boolean).map((t) => {
                    const [text, s] = mark(t);
                    return { t: sp(text), c: s ? `is-${s}` : "" };
                });
                return rowHTML(sp(r.slice(0, i).trim()), chips.length ? chips : [{ t: "empty", c: "is-ghost" }]);
            })), legend);

    /* Labelled horizontal bars on one shared scale: "p50=20* p99=900!" */
    const bars = (name, title, steps, legend, unit = "") =>
        register(name, title, steps, (list) => {
            const parse = (s) => split(s)[0].split(/\s+/).filter(Boolean).map((t) => {
                const [body, st] = mark(t);
                const i = body.lastIndexOf("=");
                return { label: sp(body.slice(0, i)), v: Number(body.slice(i + 1)), st };
            });
            const max = Math.max(...list.flatMap((s) => parse(s).map((b) => b.v)), 1);
            return (toks) => {
                const bs = parse(`${toks} ::`);
                const left = Math.max(...bs.map((b) => b.label.length)) * 7.4 + 22;
                let s = "";
                bs.forEach((b, i) => {
                    const y = 12 + i * 36;
                    const w = Math.max(3, (b.v / max) * 330);
                    s += capHTML(left - 8, y + 14, b.label, "end");
                    s += `<rect x="${left}" y="${y}" width="${w.toFixed(1)}" height="24" rx="5" class="n-${b.st || "idle"}" stroke-width="2"/>`;
                    s += capHTML(left + w + 8, y + 14, `${b.v.toLocaleString("en-US")}${unit}`, "start");
                });
                return svgHTML(left + 440, 18 + bs.length * 36, s);
            };
        }, legend);

    /* Text grid: rows split by ";", cells by ",", first row is the header */
    const grid = (name, title, steps, legend) =>
        register(name, title, steps, () => (toks) => {
            const marks = {};
            const data = toks.split(";").map((r, y) => r.split(",").map((c, x) => {
                const [text, s] = y === 0 ? [c.trim(), ""] : mark(c.trim());
                if (y === 0) marks[`${y},${x}`] = "is-head";
                else if (s && s !== "ghost") marks[`${y},${x}`] = `is-${s}`;
                return sp(text);
            }));
            return dataGridHTML(data, marks);
        }, legend, (t) => t.split(";").slice(1).join(",").split(",").map((c) => c.trim()));

    flow("ws-trust-boundary", "One request crosses the trust boundary", "u:Visitor@0,0.6 b:Browser@1.2,0.6 c:Check@2.5,0.6 s:Server_code@3.75,0.6 d:Database@3.75,1.9 x:Attacker@0,1.9", "u>b b>c c>s s>d x>c", [
        "u b c s d x~ :: Left of **Check** nothing is under your control. Right of it, everything should be.",
        "u* u>b* b* b=form_checks_OK c s d x~ :: A friendly visitor fills in the form. The checks in the browser help with typos.",
        "b+ b>c* c* c=who?_what?_range? s d x~ u :: The request crosses the boundary. The server checks it again, from zero.",
        "c+ c>s* s* s=quantity_=_2 d x~ u b+ :: The values passed. Now server code may use them.",
        "s+ s>d* d* c+ x~ u b+ :: The database is reached only through checked code.",
        "x! x>c* c=quantity_=_-3 u b s d :: An attacker needs no browser and no form. A script sends the request directly.",
        "x! c! c=400_refused s d u b :: The same check stops it, because it stands on the server side of the line.",
        "x! c+ s+ d+ u b :: !!Checks in the browser are for comfort. Checks at the boundary are for security. You need both, and only the second one counts.",
    ], { px: 175, legend: "now|safe|attacker / refused" });

    rows("q-choices-facts", "Sort the fields of the checkout request", [
        "request: item quantity price userId isAdmin coupon | choices: | facts: :: Six fields arrive. For each one ask: may the user decide this?",
        "request: price userId isAdmin coupon | choices: item+ quantity* | facts: :: Item and quantity are real choices. Quantity still needs a range.",
        "request: price userId isAdmin | choices: item+ quantity+ coupon+ | facts: :: The coupon code is a choice too. If it is valid is a fact.",
        "request: userId isAdmin | choices: item+ quantity+ coupon+ | facts: price! :: The price is a fact. The browser's number is ignored.",
        "request: | choices: item+ quantity+ coupon+ | facts: price! userId! isAdmin! :: Who you are and what you may do are facts as well.",
        "server_looks_up: price=45+ userId=7+ isAdmin=false+ | choices: item+ quantity+ coupon+ :: The server takes all facts from its own tables and the session.",
        "result: total_=_45_x_2+ | choices: item+ quantity+ :: !!Take choices from the request and facts from your own data. Then a lie has nowhere to go.",
    ], "looking at it|accepted|never taken from the request");

    seq("ws-http-tamper", "The same request, written by someone else", "Browser|Attacker tool|Server", [
        "0>2 POST /buy {qty: 1} :: The browser sends what your form allows: a quantity from 1 to 10.",
        "2>0 200 OK :: Everything is normal.",
        "1>2 POST /buy {qty: -5} :: A tool sends the same request with `-5`. Your form never ran.",
        "2>1 200 OK (oops) :: Without a check on the server, the shop now owes the attacker money.",
        "1>2 X-Role: admin :: Next idea: a header that the server might believe.",
        "@2 checks every value :: Now the server validates all input and ignores the header.",
        "2>1 400 / 403 :: Both tricks stop working.",
        "0>2 POST /buy {qty: 2} :: Friendly users notice nothing.",
        "2>0 200 OK :: !!A request is a text that anybody can write. The server must judge the text, not guess the sender.",
    ], { gap: 220 });

    flow("q-signed-header", "Who wrote this header?", "c:Colleague@0,1.8 u:Ann@0,0.4 p:Login_proxy@1.4,0.4 a:App@3,0.4", "u>p p>a c>a", {
        believe: ["Believe the header", [
            "u p a c~ c>a~ :: The login proxy checks who you are. The app behind it reads the header `X-User` to learn the name.",
            "u* u>p* p a c~ c>a~ :: Ann logs in at the proxy with her password.",
            "u+ p* p=knows_it_is_Ann a c~ c>a~ :: The proxy checks the login. Only now does it know the name `ann`.",
            "u+ p+ p>a* a* a=X-User:_ann c~ c>a~ :: The proxy adds `X-User: ann` and forwards the request.",
            "a+ a=hello_ann p+ u+ c~ c>a~ :: The app believes the header. So far the answer is correct.",
            "c? c=can_reach_port_3000 u p a :: But a colleague on the same network can reach the app port `3000` directly, without the proxy.",
            "c! c>a* a* a=X-User:_root u p p>a~ :: The colleague writes the header `X-User: root` by hand. No password is asked.",
            "c! a! a=hello_root u p p>a~ :: The app answers `hello root`. It cannot see who typed the header.",
            "c! c>a a! a=text_is_not_proof u p p>a :: !!A header from the proxy and a header from anybody look the same. Text without proof is not an identity.",
        ]],
        sign: ["Signed header", [
            "u p p=holds_the_key a a=holds_the_key c~ c>a~ :: The proxy and the app share a secret key. Nobody else has it.",
            "u+ u>p* p* p=knows_it_is_Ann a c~ c>a~ :: Ann logs in at the proxy, as before.",
            "u+ p* p=signs_ann|1000 a c~ c>a~ :: The proxy signs the name and the time, `ann|1000`, with the key.",
            "p+ p>a* a* a=checks_signature u+ c~ c>a~ :: The app calculates the signature again from `ann` and `1000` and compares.",
            "a+ a=hello_ann p+ u+ c~ c>a~ :: At time `1010` it fits and is fresh. The answer is `hello ann`.",
            "c! c>a* a* a=X-User:_root u p p>a~ :: The colleague copies Ann's header and changes the name to `root`.",
            "c! a+ a=401_bad_signature u p p>a~ :: The old signature does not fit the new name, and the colleague has no key to make a new one.",
            "c! c>a* a* a=old_header,_time_5000 u p p>a~ :: Next try: send Ann's unchanged header again, much later.",
            "c! a+ a=401_too_old u p p>a~ :: The signature fits, but the time is more than `60` seconds old. Changing the time would break the signature.",
            "a+ p+ u+ c! c=refused :: !!A signature turns a claim into proof, and the time limits copying. Closing port `3000` to all but the proxy adds a second layer.",
        ]],
    }, { px: 190 });

    seq("ws-tls-handshake", "TLS 1.3 in one round trip", "Browser|Someone on the network|Server", [
        "0>2 hello + my key half :: The browser starts and sends its half of the key exchange.",
        "@1 sees a random number :: A listener sees the half, but a half is useless alone.",
        "2>0 my key half + certificate :: The server answers with its half, its certificate and a signature.",
        "@0 checks name, date, signer :: Is the name `shop.example`? Not expired? Signed by a known authority?",
        "@0 both compute the same key :: Both sides mix the two halves and get the same secret. It never travelled.",
        "0>2 GET /account (encrypted) :: The first real request is already inside the tunnel.",
        "@1 sees only noise + size :: The listener sees how much data flows, not what it says.",
        "1>2 changes one byte! :: What if the listener changes something?",
        "@2 integrity check fails :: The receiver notices it at once and closes the connection.",
        "2>0 200 OK (encrypted) :: !!TLS gives secrecy, proof of the server's name, and an alarm for changes. It says nothing about bugs in the app behind it.",
    ], { gap: 230 });

    rows("q-hsts-gap", "When can the café Wi-Fi trick the user?", {
        redirect: ["Redirect only", [
            "you_type: shop.example | browser_tries: http? | memory: nothing :: You type only the name. The browser starts with plain `http`.",
            "visit_1_(home): http* | network: safe+ | server: 301_to_https :: At home, the server answers with a redirect to HTTPS.",
            "visit_1_(home): https+ | network: safe+ | memory: nothing? :: The page loads safely. The browser keeps no rule for next time.",
            "visit_2_(café): http* | network: attacker! | memory: nothing? :: In the café, the first request is again plain `http`. Anyone on the path can read it.",
            "visit_2_(café): http! | network: attacker_answers! | server: never_reached! :: The attacker answers before your server can. The redirect never arrives.",
            "visit_2_(café): http! | page: fake_login_form! | password: sent_to_attacker! :: The fake page stays on `http` and asks for the password.",
            "visit_3_(café): http! | network: attacker! | memory: nothing! :: The next visit goes the same way. The browser has learned nothing.",
            "open_to_attack: every_visit! :: !!With only a redirect, each visit begins with one request that anybody on the path can answer.",
        ]],
        hsts: ["HSTS", [
            "you_type: shop.example | browser_tries: http? | memory: nothing :: A browser that has never been to the shop.",
            "visit_1_(home): http* | network: safe+ | server: 301_to_https :: The first request is still plain, and at home nobody touches it.",
            "visit_1_(home): https+ | header: Strict-Transport-Security* | max-age: 1_year :: The HTTPS answer brings the HSTS header.",
            "memory: only_https_for_1_year+ | site: shop.example :: The browser writes the rule down.",
            "visit_2_(café): http? | memory: only_https+ | browser_sends: https* :: You type the name again. The browser changes `http` to `https` by itself, before sending anything.",
            "visit_2_(café): https+ | network: attacker! | certificate: attacker_has_none! :: The attacker cannot show a valid certificate for `shop.example`.",
            "visit_2_(café): https+ | page: error,_no_fake_page+ | password: safe+ :: The browser stops with an error and offers no way to click past it.",
            "new_laptop_(café): http! | memory: nothing? | network: attacker! :: A weak point stays: a new browser has no memory yet, so its first request is plain.",
            "open_to_attack: only_the_first_visit? :: !!HSTS shrinks the gap from every visit to the very first one, or the first after the rule has expired.",
        ]],
        preload: ["HSTS + preload", [
            "server_sends: max-age=1_year includeSubDomains preload* :: You add `preload` to the header and ask for your domain to be listed.",
            "condition: every_subdomain_has_HTTPS? :: Before you ask, every subdomain must work over HTTPS.",
            "browser_ships_with: shop.example+ bank.example+ :: The domain is now on a list that comes inside the browser.",
            "new_laptop_(café): http? | list: has_shop.example+ | browser_sends: https* :: A new browser has no memory, but the list already says HTTPS.",
            "visit_1_(café): https+ | network: attacker! :: Even the very first visit uses HTTPS.",
            "visit_2_(café): https+ | network: attacker! | memory: only_https+ :: All later visits do too.",
            "old.shop.example: only_http! | browser_sends: https! | result: unreachable! :: A forgotten subdomain without HTTPS now cannot be opened at all.",
            "leave_the_list: takes_months! :: Removal reaches users only with new browser versions.",
            "open_to_attack: no_visit+ | price: hard_to_undo? :: !!Preload closes the gap completely. Add a domain only when every subdomain has HTTPS.",
        ]],
    }, "request|safe|attack|careful");

    flow("ws-sop", "What blog.example may do to bank.example", "g:Blog_script@0,0.9 w:Browser@1.6,0.9 k:Bank_server@3.3,0.9 r:Bank_answer@1.6,2.2", "g>w w>k k>r r>g", [
        "g w=you_are_logged_in k r~ k>r~ r>g~ :: You are logged in at the bank. In another tab, a blog runs its script.",
        "g* g>w* w k r~ k>r~ r>g~ :: The blog calls `fetch(\"https://bank.example/balance\")`.",
        "w* w>k* g k r~ k>r~ r>g~ :: The browser **sends** the request. Sending is allowed.",
        "k* k>r* r=1200_EUR w g r>g~ :: The bank answers. The answer reaches the browser ...",
        "r! r>g* g! w* w=origins_differ k :: ... and stops there. The origins differ, so the script cannot **read** it.",
        "g* w=form_POST_/transfer g>w* w>k* k r~ k>r~ r>g~ :: A form post is worse: it needs no reading. The request itself is the attack.",
        "k! k=data_changed? w g r~ k>r~ r>g~ :: The SOP does not stop it. That is the job of `SameSite` cookies and CSRF checks.",
        "g w+ k+ r+ k>r~ r>g~ :: !!The same-origin policy blocks reading, not sending. Ask both questions separately.",
    ], { px: 185, legend: "now|ok|blocked / danger" });

    grid("q-parse-url", "Which host does the browser really open?", [
        "input,startsWith check,real host; https://shop.example/pay,?,?; https://shop.example.evil.com,?,?; https://shop.example@evil.com,?,?; //evil.com,?,? :: Four values for `?next=`. The check looks for the text `https://shop.example` at the start.",
        "input,startsWith check,real host; https://shop.example/pay,passes+,shop.example+; https://shop.example.evil.com,?,?; https://shop.example@evil.com,?,?; //evil.com,?,? :: The honest one passes, and it is ours.",
        "input,startsWith check,real host; https://shop.example/pay,passes+,shop.example+; https://shop.example.evil.com,passes*,evil.com!; https://shop.example@evil.com,?,?; //evil.com,?,? :: Our name is only a subdomain of evil.com here. The check does not notice.",
        "input,startsWith check,real host; https://shop.example/pay,passes+,shop.example+; https://shop.example.evil.com,passes*,evil.com!; https://shop.example@evil.com,passes*,evil.com!; //evil.com,?,? :: Everything before `@` is a user name, not a host.",
        "input,startsWith check,real host; https://shop.example/pay,passes+,shop.example+; https://shop.example.evil.com,passes*,evil.com!; https://shop.example@evil.com,passes*,evil.com!; //evil.com,refused+,evil.com! :: Two slashes mean \"same scheme, other host\". A check that allows every path starting with `/` lets it through.",
        "input,origin check,real host; https://shop.example/pay,allowed+,shop.example+; https://shop.example.evil.com,refused+,evil.com; https://shop.example@evil.com,refused+,evil.com; //evil.com,refused+,evil.com :: Parse first, and compare the origin. All four answers are right.",
        "input,origin check,real host; https://shop.example/pay,allowed+,shop.example+; https://shop.example.evil.com,refused+,evil.com; https://shop.example@evil.com,refused+,evil.com; //evil.com,refused+,evil.com :: !!A URL is a structure, not a text. Let a parser take it apart before you decide.",
    ], "tricked|correct|foreign host");

    grid("ws-cookie-flags", "One attribute at a time", [
        "threat,Secure,HttpOnly,SameSite,result; Wi-Fi listener,-,-,-,stolen!; XSS script,-,-,-,stolen!; foreign form,-,-,-,sent! :: A cookie without any attribute. Three threats, and all three succeed.",
        "threat,Secure,HttpOnly,SameSite,result; Wi-Fi listener,yes+,-,-,never on HTTP+; XSS script,yes,-,-,stolen!; foreign form,yes,-,-,sent! :: `Secure`: the cookie no longer travels over plain HTTP.",
        "threat,Secure,HttpOnly,SameSite,result; Wi-Fi listener,yes+,yes,-,never on HTTP+; XSS script,yes,yes+,-,cannot read it+; foreign form,yes,yes,-,sent! :: `HttpOnly`: `document.cookie` does not show it any more.",
        "threat,Secure,HttpOnly,SameSite,result; Wi-Fi listener,yes+,yes,Lax,never on HTTP+; XSS script,yes,yes+,Lax,cannot read it+; foreign form,yes,yes,Lax+,not sent+ :: `SameSite=Lax`: a form on another site is sent without the cookie.",
        "threat,Secure,HttpOnly,SameSite,result; XSS script,yes,yes*,Lax,acts as the user! :: One warning remains: an XSS script cannot *read* the cookie, but it can still send requests from inside your page.",
        "threat,Secure,HttpOnly,SameSite,result; Wi-Fi listener,yes+,yes,Lax,safe+; XSS script,yes,yes+,Lax,fix the XSS too*; foreign form,yes,yes,Lax+,safe+ :: !!Each attribute closes one door. Use all three, and add the `__Host-` prefix for the subdomain door.",
    ], "careful|protected|attack works");

    rows("q-cookie-role", "Three ways to remember a role", {
        plain: ["Plain cookie", [
            "login: ann* | role: user :: Ann logs in. The server must remember that her role is `user`.",
            "server_sends: role=user* | server_keeps: nothing :: It writes the role itself into the cookie.",
            "cookie_in_browser: role=user | server: waiting :: The cookie now lives on Ann's computer, under her control.",
            "request: role=user+ | server: shows_user_page+ :: On the next request the server reads the cookie. All looks fine.",
            "developer_tools: role=admin* :: Ann opens the developer tools and edits the value.",
            "request: role=admin! | server: reads_it? :: The browser sends the new value like the old one.",
            "request: role=admin! | server_compares_with: nothing! :: The server kept no copy and no proof. It has no way to notice.",
            "request: role=admin! | server: welcome,_admin! :: The admin page opens.",
            "lesson: cookies_are_input! :: !!A plain cookie is a form field with another name. Never store a decision in it.",
        ]],
        signed: ["Signed cookie", [
            "login: ann* | role: user | server_key: k3y :: The server has a secret key that the browser never sees.",
            "cookie: role=user sig_A+ | server_keeps: only_the_key :: It signs the value with the key and sends both.",
            "request: role=user sig_A | server_calculates: sig_A+ | result: fits+ :: On each request the server signs the value again and compares.",
            "cookie: role=admin! sig_A | server: not_sent_yet? :: Ann changes the role. She cannot make a new signature without the key.",
            "request: role=admin! sig_A | server_calculates: sig_B* :: For `role=admin` the key gives another signature.",
            "request: role=admin! sig_A! | result: does_not_fit+ rejected+ :: `sig_A` is not `sig_B`, so the request is refused.",
            "today: ann_loses_a_role? | old_cookie: sig_still_fits! :: A weak point: a real cookie from yesterday stays valid after the server takes the role away.",
            "cookie: copied_by_a_thief! | server_can_recall_it: no! :: The same for a stolen or logged-out copy. Only the expiry time ends it.",
            "lesson: cannot_be_forged+ cannot_be_recalled? :: !!Signing needs no table. The price is that you cannot take a cookie back before it expires.",
        ]],
        id: ["Random id", [
            "login: ann* | role: user | table: empty :: This time the server keeps the facts itself.",
            "new_id: Zk3v...* | random_bits: 256 :: It creates a long random number, `43` characters as text.",
            "table: Zk3v=ann,user+ | cookie: id=Zk3v... :: The facts go into the table. The cookie holds only the number.",
            "request: id=Zk3v...* | lookup: ann,user+ :: Each request costs one lookup.",
            "request: id=role=admin! | lookup: no_such_id+ :: Writing a role into the cookie only gives an unknown ticket.",
            "request: id=1! | lookup: no_such_id+ :: Guessing does not work either.",
            "table: Zk3v=ann,admin* | cookie: id=Zk3v...+ :: You change the role in one place, and it counts on the next request.",
            "logout: delete_the_row* | table: empty+ :: Logout removes the row.",
            "request: id=Zk3v...! | lookup: no_such_id+ | result: logged_out+ :: A copied cookie is worthless now.",
            "lesson: full_control+ one_lookup? :: !!A random id costs one lookup and gives you full control. It is the best start for most apps.",
        ]],
    }, "now|ok|attack|weak point");

    seq("ws-cors-preflight", "A page at app.example saves an order at api.example", "Page script|Browser|API", [
        "0>1 fetch PUT /orders/5 :: The script wants to send JSON with `PUT` to another origin.",
        "@1 not a simple request :: The browser does not send it yet.",
        "1>2 OPTIONS, may app.example PUT? :: It asks first. This question is the preflight.",
        "@2 looks at its list :: The API compares the origin with its exact list.",
        "2>1 yes: app.example, PUT :: The answer names the origin and the method.",
        "1>2 PUT /orders/5 :: Only now does the real request leave.",
        "2>1 200 + Allow-Origin :: The answer carries the CORS header again.",
        "1>0 the script may read it :: !!The server writes the rules and the browser applies them. Without the header, the last step would not happen.",
    ], { gap: 230 });

    grid("q-cors-debug", "Compare the question with the answer", [
        "check,page needs,server allows,ok?; origin,?,?,?; method,?,?,?; header,?,?,? :: The browser blocks a request. Before a `PUT` with JSON it sends a preflight and checks three things.",
        "check,page needs,server allows,ok?; origin,https://app.example*,?,?; method,PUT*,?,?; header,content-type*,?,? :: First write down what the page needs: its origin, the method `PUT` and the header `content-type`.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example/*,?; method,PUT,GET POST*,?; header,content-type,(none)*,? :: Then read what the server's answer allows.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example/,no!; method,PUT,GET POST,?; header,content-type,(none),? :: Origin: one slash too many. Origins are compared letter by letter.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example/,no!; method,PUT,GET POST,no!; header,content-type,(none),? :: Method: `PUT` is not in the list.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example/,no!; method,PUT,GET POST,no!; header,content-type,(none),no! :: Header: the server allows none, so JSON with `content-type` is refused. There are three problems, not one.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example*,yes+; method,PUT,GET POST,no!; header,content-type,(none),no! :: Repair 1: remove the slash. The request still fails, because two checks are open.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example,yes+; method,PUT,GET PUT*,yes+; header,content-type,(none),no! :: Repair 2: allow `PUT`.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example,yes+; method,PUT,GET PUT,yes+; header,content-type,content-type*,yes+ :: Repair 3: allow `content-type`. All three rows fit.",
        "check,page needs,server allows,ok?; origin,https://app.example,https://app.example,yes+; method,PUT,GET PUT,yes+; header,content-type,content-type,yes+; result,real PUT,allowed+,sent+ :: !!Compare origin, method and headers one by one, and open only what is needed. That is better than \"allow all\".",
    ], "now|fits|does not fit");

    rows("ws-headers", "Adding one header at a time", [
        "headers: none! | open: http_visits! guessed_types! any_script! any_frame! :: A new site without security headers.",
        "headers: HSTS* | open: guessed_types! any_script! any_frame! | closed: http_visits+ :: HSTS keeps the browser on HTTPS.",
        "headers: HSTS+ nosniff* | open: any_script! any_frame! | closed: http_visits+ guessed_types+ :: `nosniff`: a text file is never treated as a script.",
        "headers: HSTS+ nosniff+ CSP* | open: any_frame! | closed: http_visits+ guessed_types+ unknown_scripts+ :: The CSP says where scripts may come from.",
        "headers: HSTS+ nosniff+ CSP_+_frame-ancestors* | open: | closed: http_visits+ guessed_types+ unknown_scripts+ foreign_frames+ :: `frame-ancestors` decides who may embed the page.",
        "new_page: added_in_March* | headers: all_of_them+ :: Because the headers are set in one place, a new page has them from birth.",
        "result: one_place+ every_page+ :: !!A few lines in one place change the default for the whole site.",
    ], "added now|protected|open");

    rows("q-header-exception", "The partner needs one page in a frame", {
        remove: ["Remove everywhere", [
            "default: frame-ancestors_none+ | /account: no_frames+ | /widget: no_frames+ | /new: no_frames+ :: One strict rule for the whole site: nobody may put a page in a frame.",
            "partner.example: frames_/widget* | /widget: blocked? | partner_page: empty_box? :: The partner wants to show `/widget`. The browser refuses.",
            "default: header_removed* | /account: no_rule | /widget: no_rule | /new: no_rule :: The quick fix: delete the header for the whole site.",
            "/widget: partner_can_frame_it+ | partner_page: works+ :: The partner is happy, and the ticket is closed.",
            "evil.example: frames_/account! | /account: any_site! :: Now any site can also frame the account page.",
            "evil.example: invisible_frame! | Ann_clicks: really_on_/account! :: An attacker lays it invisibly over a button. Ann's click lands on your page.",
            "/new_(next_year): any_site! | who_knows_why: nobody! :: Pages written later are open too, and nobody wrote down the reason.",
            "result: one_wish_opened_everything! :: !!Never remove a default to serve one page.",
        ]],
        name: ["Named exception", [
            "default: frame-ancestors_none+ | /account: no_frames+ | /widget: no_frames+ :: The same strict start.",
            "partner.example: frames_/widget* | /widget: blocked? :: The same wish from the partner.",
            "exceptions: /widget=partner.example* | default: none+ :: Instead of changing the default, add one named entry.",
            "exceptions: /widget | reason: partner_shows_our_widget* :: The reason stands next to the rule.",
            "request: /widget* | rule: partner.example+ | partner_page: works+ :: The lookup finds the entry and allows only that origin.",
            "request: /account* | rule: none+ :: No entry, so the strict default applies.",
            "evil.example: frames_/widget! | rule: partner.example_only | browser: refuses+ :: Even the open page cannot be framed by a stranger.",
            "request: /page-from-next-year* | rule: none+ :: A new page is protected without anyone thinking about it.",
            "result: one_page+ one_origin+ one_reason+ :: !!A small, written exception keeps the default strong.",
        ]],
    }, "changed|strict|open|does not work yet");

    rows("ws-secret-ladder", "Where does the key live?", [
        "place: source_code! | who_can_read: every_clone_for_ever! | after_a_leak: rewrite_and_replace! :: Step 0: the key stands in the code.",
        "place: .env_/_environment* | who_can_read: the_server? | after_a_leak: replace_by_hand? :: Step 1: out of the repository. Already much better.",
        "place: secret_store+ | who_can_read: named_apps+ | after_a_leak: replace_in_one_place+ :: Step 2: encrypted, with access rules.",
        "place: secret_store+ | log: app_A_read_it_at_9:02+ :: The store also writes down who read what.",
        "place: nothing_stored+ | credential: valid_for_15_minutes+ :: Step 3: the platform knows the program and gives it a short-lived credential.",
        "place: nothing_stored+ | after_a_leak: worthless_soon+ :: !!Each step makes the group of readers smaller and the life of the secret shorter.",
    ], "now|good|bad|so-so");

    rows("q-leaked-key", "Two reactions to a leaked key", {
        del: ["Delete the line", [
            "09.55: key_in_the_code | repository: not_pushed | old_key: works+ :: A working key stands in a source file.",
            "10.00: key_pushed! | who_can_read: everyone! | old_key: works! :: The commit is pushed to a public repository. The key is public.",
            "10.01: bots_scan_new_commits! | copies: at_least_one? :: Programs watch public repositories for keys. Assume it has been copied.",
            "10.10: line_deleted* | newest_version: clean+ | old_key: works! :: You delete the line and push again.",
            "git_history: commit_1_has_the_key! commit_2_without :: The history keeps every old version. Anyone can open the first commit.",
            "10.30: copy_is_used! | provider_sees: a_valid_key! :: Somebody who copied it calls the provider. The provider cannot know it is not you.",
            "a_week_later: looks_clean? | old_key: works! :: Nothing in the code reminds you any more.",
            "result: looks_clean? still_open! :: !!Deleting the line changes the picture, not the lock.",
        ]],
        rot: ["Replace the key", [
            "10.00: key_pushed! | old_key: works! :: The same mistake.",
            "10.05: line_deletion_can_wait? | old_key: must_stop_working! :: The text is out. The only thing you control is whether it still opens anything.",
            "10.10: new_key_created* | old_key: works? | app: uses_old_key :: Create a new key while the old one still works.",
            "10.11: app: uses_new_key* | old_key: works? | new_key: works+ :: Give the new key to the app first, so nothing breaks.",
            "10.12: old_key_off* | old_key: worthless+ | app: works+ :: Switch the old key off. The leaked text is now only text.",
            "10.30: provider_log* | old_key_used_by_others: no+ :: Then check what happened in those twelve minutes.",
            "11.00: history_cleaned+ scanner_added+ :: Tidying up comes last, with a scanner to stop the next leak before the push.",
            "nothing_depends_on_it: switch_off_first? :: If no important system needs the key, switch it off at once and create the new one after.",
            "result: 12_minutes_of_risk+ :: !!Change the lock first. Everything else can wait.",
        ]],
    }, "now|safe|danger|so-so");

    rows("q-log-fields", "A new field appears: pin", {
        hide: ["Hide known names", [
            "request: user password headers.authorization | log: whole_object! :: A debug line prints the whole request, secrets included.",
            "hide_list: password authorization* :: You list the names that must be hidden.",
            "request: user* password authorization | hide_list: password authorization :: The code walks through every field, also the nested ones.",
            "log: user=ann+ :: `user` is not on the list, so its value is written.",
            "log: user=ann+ password=[hidden]+ :: `password` is on the list.",
            "log: user=ann+ password=[hidden]+ authorization=[hidden]+ :: The nested `authorization` is hidden too. Today the list is complete.",
            "next_month: user password authorization pin* | hide_list: password authorization :: A new feature adds the field `pin`. Nobody updates the list.",
            "log: user=ann password=[hidden] authorization=[hidden] pin=1234! :: The PIN is written in clear text.",
            "result: new_name_=_leak! :: !!A list of bad names is always one step behind.",
        ]],
        pick: ["Pick useful fields", [
            "request: user method path password | log: empty :: Turn the rule around: nothing is logged unless you name it.",
            "pick_list: user method path* :: These three fields are useful and harmless.",
            "request: user* method* path* password | pick_list: user method path :: Only the named fields are copied.",
            "log: user=ann+ method=POST+ path=/pay+ | left_out: password+ :: The password never reaches the log. No rule had to mention it.",
            "next_month: user method path password pin* | pick_list: user method path :: The new field `pin` arrives. Nobody touches the logging code.",
            "log: user=ann+ method=POST+ path=/pay+ | left_out: password+ pin+ :: The log line is exactly the same as before.",
            "need: amount? | pick_list: user method path :: If you later miss a value in the log, you notice it yourself.",
            "pick_list: user method path amount* | decided_by: you,_on_purpose+ :: You add it by hand, after asking whether it is harmless.",
            "result: forgetting_hides,_not_leaks+ :: !!With a list of allowed things, forgetting is harmless.",
        ]],
    }, "new|fine|leaked");

    flow("ws-basic-recap", "One request, eight protections", "b:Browser@0,0.8 t:HTTPS@1.2,0.8 s:Server@2.5,0.8 k:Secret_store@3.9,0 d:Database@3.9,1.6 o:Other_origin@0,2.1", "b>t t>s s>k s>d o>b s>b", [
        "b* b=sends_a_request t s k d o s>b~ :: A user clicks. What protects this request?",
        "b+ b>t* t* t=HSTS s k d o s>b~ :: HTTPS hides it on the road, and HSTS makes sure of it.",
        "t+ t>s* s* s=checks_every_value k d o b s>b~ :: The server treats every value as a claim.",
        "s* s>k* k* k=key_for_the_database d o b t s>b~ :: The database password comes from the store, not from the code.",
        "k+ s>d* d* s+ o b t s>b~ :: Data is read by checked code only.",
        "s>b* b* b=headers_+_cookie_flags s+ k+ d+ t+ o :: The answer carries strict headers and a well-protected cookie.",
        "o! o>b! o=wants_to_read b=CORS:_not_listed s+ k+ d+ t+ :: Another origin wants to read it. It is not on the list.",
        "b+ t+ s+ k+ d+ o :: !!Each layer is simple. Together they cover the road, the server, the browser and the secrets.",
    ], { px: 165, legend: "now|protected|refused" });

    seq("ws-csp-nonce", "A new random word for every page", "Server|Browser|Unknown script", [
        "@0 picks nonce = r7Qx :: For each response, the server creates a new random word.",
        "0>1 CSP: nonce-r7Qx + page :: The word is in the header and on the server's own script tags.",
        "@1 script nonce=r7Qx: runs :: The browser compares: the word fits.",
        "2>1 script without a nonce :: Somehow a foreign script got into the page.",
        "@1 blocked :: It has no word, so it does not run.",
        "1>0 report: script blocked :: The browser tells you about it. Now you can repair the real mistake.",
        "0>1 next page: nonce-M2kz :: The next page has another word. An old one is worthless.",
        "@1 only marked scripts run :: !!The browser does not guess what is evil. It runs only what you marked.",
    ], { gap: 230 });

    rows("q-csp-rollout", "From no policy to a strict one", [
        "week_1: Report-Only* | reports: 1200! | broken_pages: 0+ :: The policy is active, but only reports.",
        "week_2: group_the_reports* | inline_scripts: 900! extensions: 200~ chat: 100? :: Three groups explain everything.",
        "week_3: inline_scripts_get_a_nonce* | reports: 300? | broken_pages: 0+ :: The largest group first.",
        "week_4: chat_loaded_by_our_own_script* | reports: 200~ :: With `strict-dynamic`, a script that is loaded by a trusted one is allowed.",
        "week_5: enforce+ | reports: only_extensions~ | broken_pages: 0+ :: Now the header blocks for real.",
        "later: new_page_with_a_mistake? | report: next_morning+ :: !!Measure, repair, enforce. The reports stay on and watch over the future.",
    ], "now|good|problem|to do");

    flow("ws-trusted-types", "One checked door instead of many", "a:Comment@0,0 b:Search@0,1.2 c:Profile@0,2.4 p:Policy@1.7,1.2 h:innerHTML@3.3,1.2", "a>p b>p c>p p>h a>h c>h", [
        "a b c h a>h* c>h* p a>p~ b>p~ c>p~ p>h~ :: Many parts of the app write strings directly into the page.",
        "a b c h? h=which_ones_are_safe? a>h* c>h* p a>p~ b>p~ c>p~ p>h~ :: A review has to read every single place.",
        "a! a>h! h* h=plain_text_refused p b c a>p~ b>p~ c>p~ p>h~ c>h~ :: Trusted Types are on: a plain string causes an error.",
        "a* a>p* p* p=cleans_the_text h b c a>h~ c>h~ b>p~ c>p~ p>h~ :: The text goes through the policy instead.",
        "p+ p>h* h+ h=safe_object a+ b c a>h~ c>h~ b>p~ c>p~ :: The policy returns a special object, and that is accepted.",
        "b* c* b>p* c>p* p+ h+ p>h a a>h~ c>h~ :: All other parts use the same door.",
        "p* p=review_this_one a+ b+ c+ h+ p>h a>p b>p c>p a>h~ c>h~ :: !!You review one function instead of a hundred places, and the browser makes sure that nobody goes around it.",
    ], { px: 180, legend: "now|safe|refused|unclear" });

    rows("q-escape-when", "When do you escape?", {
        store: ["When storing", [
            "input: Tom_&_<3 | database: empty :: A user types a name with two characters that have a meaning in HTML.",
            "input: Tom_&_<3 | escape_on_input: Tom_&amp;_&lt;3* :: The app escapes it at once, before saving.",
            "database: Tom_&amp;_&lt;3! :: The database now holds something the user never typed.",
            "database: Tom_&amp;_&lt;3! | search: &_<3 | found: nothing! :: A search for the real text no longer matches.",
            "database: Tom_&amp;_&lt;3! | email_shows: Tom_&amp;_&lt;3! :: A plain text email shows the strange letters.",
            "database: Tom_&amp;_&lt;3! | template_escapes_again: Tom_&amp;amp;_&amp;lt;3! :: The page template escapes too, as it should.",
            "database: Tom_&amp;_&lt;3! | screen_shows: Tom_&amp;_&lt;3! :: The browser undoes only one layer. The visitor reads the codes.",
            "result: damaged_data! :: !!The database cannot know where a text will be used. So it should keep the original.",
        ]],
        show: ["When showing", [
            "input: Tom_&_<3 | database: empty :: The same name.",
            "input: Tom_&_<3 | database: Tom_&_<3+ :: It is stored exactly as typed.",
            "database: Tom_&_<3 | search: &_<3 | found: yes+ :: Searching and sorting work on the real text.",
            "database: Tom_&_<3 | page_source: Tom_&amp;_&lt;3* :: At the moment of output, the page applies the rule for HTML.",
            "page_source: Tom_&amp;_&lt;3 | screen_shows: Tom_&_<3+ :: The browser shows the original name, and nothing becomes a tag.",
            "database: Tom_&_<3 | email: Tom_&_<3+ :: A plain text email needs no change.",
            "database: Tom_&_<3 | link: ?name=Tom%20%26%20%3C3* :: A link needs another rule, the one for URLs.",
            "forgotten_in_one_template? | answer: auto-escaping_template+ :: Do not rely on memory. Use a template that escapes every value by itself.",
            "result: right_everywhere+ :: !!Store the truth, and escape at the last moment, with the rule of the place where the text lands.",
        ]],
    }, "now|right|wrong");

    grid("ws-fetch-metadata", "Four requests reach POST /orders", [
        "started by,Sec-Fetch-Site,decision; our own page,?,?; another website,?,?; old browser,?,?; unknown tool,?,? :: The server wants writes only from its own pages.",
        "started by,Sec-Fetch-Site,decision; our own page,same-origin+,allowed+; another website,?,?; old browser,?,?; unknown tool,?,? :: Our page: the browser itself says `same-origin`.",
        "started by,Sec-Fetch-Site,decision; our own page,same-origin+,allowed+; another website,cross-site!,refused!; old browser,?,?; unknown tool,?,? :: Another website cannot fake this header, because scripts may not set it.",
        "started by,Sec-Fetch-Site,decision; our own page,same-origin+,allowed+; another website,cross-site!,refused!; old browser,(none),check Origin*; unknown tool,?,? :: An old browser does not send it. Then the `Origin` header decides.",
        "started by,Sec-Fetch-Site,decision; our own page,same-origin+,allowed+; another website,cross-site!,refused!; old browser,(none),allowed+; unknown tool,(none) no Origin,refused! :: Neither header is there: the answer is no. That is failing closed.",
        "started by,Sec-Fetch-Site,decision; our own page,same-origin+,allowed+; another website,cross-site!,refused!; old browser,(none),allowed+; webhook,own route,signature* :: !!One rule covers all routes. Partners get a route of their own with their own proof.",
    ], "now|allowed|refused");

    rows("q-watch-refuse", "Two weeks of watching", [
        "mode: watch* | /orders_(own): 200+ | /orders_(cross): 200? :: The rule only writes a line in the log.",
        "log: /orders_12x? /payment/callback_300x? :: After two weeks you see who comes from outside.",
        "/payment/callback: real_partner* | exception: named+ :: 300 times: that is the payment company. It gets an exception.",
        "/orders: nobody_we_know! :: 12 times: no partner, no reason.",
        "mode: refuse* | /orders_(own): 200+ | /orders_(cross): 403! | /payment/callback: 200+ :: Now the rule refuses.",
        "surprises: none+ :: !!Watch first, name the exceptions, then refuse. The plan works for every new rule.",
    ], "now|fine|refused|unknown");

    /* ---- Units 4 to 6: classic attacks, identity and access, APIs, logic and AI */

    flow("ws-xss-path", "A comment travels to every visitor", "a:Stranger@0,0.6 s:Server@1.4,0.6 d:Database@1.4,1.9 p:Page@2.8,0.6 v:Visitor@4.1,0.6", "a>s s>d d>s s>p p>v", {
        raw: ["Without escaping", [
            "a* a>s* s a=text_with_a_script d p v d>s~ :: A stranger writes a comment that contains a script tag.",
            "s* s>d* d* d=stored_as_it_is a p v d>s~ :: The server stores the text. That is fine: the database should keep the original.",
            "d* d>s* s* s=builds_the_page a p v s>d~ :: Later, the server builds the page for another user.",
            "s! s>p! p! p=text_became_code a d v s>d~ :: The text is joined into the HTML. Now it is a real script tag.",
            "p! p>v! v! v=acts_as_the_user a s d s>d~ :: The browser of the visitor runs it with the rights of the visitor.",
            "a s d p! v! v=every_visitor s>d~ :: !!One text, stored once, runs for everybody who opens the page. The mistake was in the output, not in the storage.",
        ]],
        esc: ["With escaping", [
            "a* a>s* s a=the_same_text d p v d>s~ :: The same stranger, the same text.",
            "d+ d>s* s* s=escapes_on_output a p v s>d~ :: The server escapes the value at the moment when it goes into the page.",
            "s+ s>p* p+ p=shows_the_letters a d v s>d~ :: The page shows the letters `<script>`. They are text.",
            "p+ p>v* v+ v=reads_a_strange_text a s d s>d~ :: The visitor sees an odd comment, and nothing runs.",
            "p+ p=CSP_as_second_layer s+ v+ a d s>d~ :: If one place is forgotten one day, a strict CSP still refuses the script.",
            "a s+ d p+ v+ s>d~ :: !!Escape at the output, always and automatically. The CSP is the net below it.",
        ]],
    }, { px: 165, legend: "now|safe|runs as code" });

    rows("q-clean-last", "Two steps, two orders", {
        first: ["Clean first", [
            "input: [my_page](javascript:go) | order: 1._clean 2._convert :: The comment is Markdown. There is no HTML in it yet.",
            "clean: reads_the_Markdown* | looks_for: bad_href=\"...\" :: The cleaner searches for a bad HTML attribute.",
            "clean: finds_no_href? | output: [my_page](javascript:go) :: It finds none and changes nothing.",
            "convert: reads_[text](url)* :: Now the converter turns Markdown into HTML.",
            "convert: <a_href=\"javascript:go\">my_page</a>! :: It creates the link, *after* the cleaning.",
            "who_checks_now: nobody! | output: goes_to_the_page! :: No step looks at this HTML any more.",
            "page: dangerous_link! | visitor_clicks: script_runs! :: A click runs the address as a script.",
            "better_cleaner: same_result! :: !!Every step that creates HTML after the cleaning opens the door again, however good the cleaner is.",
        ]],
        last: ["Clean last", [
            "input: [my_page](javascript:go) | order: 1._convert 2._clean :: The same comment, with the steps swapped.",
            "convert: reads_[text](url)* :: First the converter works on the Markdown.",
            "convert: <a_href=\"javascript:go\">my_page</a>? :: The dangerous link exists now, but it is not on the page yet.",
            "clean: reads_href=\"javascript:go\"* | allowed: http: https: :: The cleaner sees the finished HTML and checks the scheme.",
            "clean: <a_href=\"#\">my_page</a>+ :: `javascript:` is not allowed, so the address is replaced by `#`.",
            "page: harmless_link+ | visitor_clicks: nothing_runs+ :: The page receives exactly what the cleaner approved.",
            "input: [my_page](https://ann.example) | page: link_kept+ :: An honest link passes unchanged.",
            "real_code: DOMPurify_or_setHTML+ | not: own_regular_expression? :: The one-line cleaner is only a model. Use a maintained sanitizer.",
            "result: last_step_before_the_page+ :: !!Clean last, because then the cleaner sees what the browser will see.",
        ]],
    }, "now|safe|danger|not noticed");

    seq("ws-csrf", "A foreign page uses your login", "evil.example|Browser of Ann|shop.example", {
        open: ["Without protection", [
            "2>1 session cookie :: Ann is logged in at the shop. Her browser keeps the cookie.",
            "1>0 opens a funny page :: In another tab, she opens a foreign page.",
            "0>1 hidden form, sent by script :: The page contains a form for `shop.example/address` and sends it by itself.",
            "1>2 POST /address + cookie :: The browser sends the form and adds the cookie, because the request goes to the shop.",
            "@2 cookie is valid: saved! :: The server sees a correct login and changes the address.",
            "@0 cannot read the answer :: !!The foreign page never sees the answer. It does not need it: the action has already happened.",
        ]],
        guard: ["With a server check", [
            "2>1 session cookie :: The same login.",
            "0>1 hidden form, sent by script :: The same foreign page.",
            "1>2 POST, Sec-Fetch-Site: cross-site :: The browser itself writes down where the request started.",
            "@2 cross-site write: 403 :: The server refuses before the action.",
            "1>2 own form: same-origin :: When Ann uses the real form, the header says `same-origin`.",
            "2>1 200 OK :: !!The cookie says who the user is. The header says who asked. The server needs both answers.",
        ]],
    }, { gap: 230 });

    grid("q-csrf-token", "Four requests, two kinds of tokens", [
        "request,equal values,signed for the session; own form,?,?; foreign form,?,?; planted cookie,?,?; attacker's own token,?,? :: The left check compares cookie and form. The right check calculates a signature for this session.",
        "request,equal values,signed for the session; own form,accepted+,accepted+; foreign form,?,?; planted cookie,?,?; attacker's own token,?,? :: The real form passes both.",
        "request,equal values,signed for the session; own form,accepted+,accepted+; foreign form,refused+,refused+; planted cookie,?,?; attacker's own token,?,? :: A simple foreign form knows no token at all.",
        "request,equal values,signed for the session; own form,accepted+,accepted+; foreign form,refused+,refused+; planted cookie,accepted!,refused+; attacker's own token,?,? :: A weak subdomain plants a cookie and sends the same value. Equal values are not a proof.",
        "request,equal values,signed for the session; own form,accepted+,accepted+; foreign form,refused+,refused+; planted cookie,accepted!,refused+; attacker's own token,accepted!,refused+ :: A real token of the attacker does not fit the session of Ann.",
        "request,equal values,signed for the session; own form,accepted+,accepted+; foreign form,refused+,refused+; planted cookie,accepted!,refused+; attacker's own token,accepted!,refused+ :: !!A token must prove two things: we made it, and it belongs to this session.",
    ], "now|right|wrong");

    rows("ws-injection", "The input ' OR 1=1 -- on its way to the database", {
        join: ["Joined string", [
            "program: build_one_text | table: ann:plan bob:diary :: The program wants the notes of one owner. The table `notes` holds one note of `ann` and one of `bob`.",
            "template: WHERE_owner_=_'___' | input: ann :: The query is a text with a gap. The program joins the input into the gap.",
            "query: WHERE_owner_=_'ann'+ | result: plan+ :: With the input `ann` everything works. Every test with a normal name passes.",
            "template: WHERE_owner_=_'___' | input: '_OR_1=1_--? :: Now an outsider types `' OR 1=1 --` into the same field.",
            "query: WHERE_owner_=_'' OR_1=1_--'! :: The first quote of the input closes the text early. The rest is no longer data. It is SQL.",
            "database_reads: owner_is_empty OR! 1=1! :: The question has changed to: the owner is empty, *or* one equals one.",
            "database_ignores: --'~ :: `--` starts a comment. The last quote of the template is thrown away, so there is no syntax error.",
            "check_ann: 1=1_true! | check_bob: 1=1_true! :: The database tests every row. `1=1` is true for all of them.",
            "asked_for: one_owner | returned: ann:plan! bob:diary! :: Both rows come back, although no owner was named.",
            "result: all_rows! :: !!The input wrote a part of the question. The database did exactly what it was told.",
        ]],
        param: ["Parameter", [
            "program: send_two_things | table: ann:plan bob:diary :: The same table and the same outsider. This time the command and the data travel apart.",
            "command: WHERE_owner_=_?* | value: not_sent_yet~ :: The command goes to the database first, with `?` as an empty place.",
            "database: parsed+ | plan: compare_owner_with_one_value+ :: The database reads the command and fixes its plan. Nothing can change the plan now.",
            "command: fixed+ | value: '_OR_1=1_--* :: The value `' OR 1=1 --` follows on its own.",
            "value_is: one_text+ | quotes_inside: only_letters+ :: Quotes, `OR` and `--` are just characters of one long name. Nobody reads them as SQL.",
            "check_ann: not_equal+ | check_bob: not_equal+ :: The database looks for an owner with this strange name. Nobody has it.",
            "result: 0_rows+ :: The answer is empty. The attack did nothing.",
            "command: fixed+ | value: ann+ | result: plan+ :: The honest value `ann` gives exactly one row, as before.",
            "result: a_parameter_stays_a_value+ :: !!With a parameter it does not matter what stands in the value. It can never become a command.",
        ]],
    }, "now|safe|became a command");

    rows("q-nosql-object", "The password is not a text", {
        open: ["Body goes into the query", [
            "users: ann/hash-of-ann | route: POST_/login :: A login route passes the two fields of the body straight into `findOne`.",
            "body: user=ann password=wrong | type: text+ :: A normal attempt sends two texts.",
            "query: user=ann password=wrong | database: no_match+ | answer: refused+ :: The stored value is `hash-of-ann`, not `wrong`. So the login is refused, and the code looks correct.",
            "body: user=ann password={\"$ne\":null}? :: Now the sender writes an object where a text was expected. JSON allows that.",
            "server: parses_JSON+ | password_is: an_object! :: `JSON.parse` builds the object. The code never asks what type it is.",
            "query: user=ann password={$ne:null}! :: The object goes into the query unchanged.",
            "database_reads: $ne_=_\"not_equal\"! :: The database reads `$ne` as an operator. The rule is now: the password is *not equal to null*.",
            "hash-of-ann: not_null! | row_of_ann: matches! :: Every stored password is not null, so the row of `ann` matches.",
            "answer: welcome! :: !!The attacker did not guess the password. They changed the question.",
        ]],
        shape: ["Check the shape", [
            "route: POST_/login | schema: user:text(1-100) password:text(1-200) :: The repair states exactly which body is accepted: two texts of a sensible length, and nothing else.",
            "body: user=ann password={\"$ne\":null}? :: The same hostile request arrives.",
            "known_fields: user+ password+ | extra_fields: none+ :: First check: no field that the route does not know.",
            "user: text+ | password: object! :: Second check: each value must be a text. The password is an object.",
            "answer: 400+ | database: never_asked+ :: The request ends at the door. No query is built.",
            "body: user=ann password=blue_horse_42+ | schema: passes+ :: An honest login has two texts and goes on.",
            "query: user=ann~ password_in_query~ | load: the_user_only* :: A second repair: a password never belongs in a query. Load the user by name only.",
            "compare: blue_horse_42 stored_hash | with: slow_hash_function* :: Then the program compares the password with the stored hash.",
            "rule: check_the_type_of_every_value+ :: !!A short schema stops the whole family of these tricks, not only `$ne`.",
        ]],
    }, "now|fine|attack|strange");

    flow("ws-ssrf", "A link preview opens the wrong door", "a:Stranger@0,1 s:Server@1.5,1 w:Public_site@3.1,0 m:Metadata@3.1,1 i:Admin_page@3.1,2", "a>s s>w s>m s>i a>i", [
        "a* a>s* s* a=https://news.example w m i a>i~ :: The feature works as planned: a user sends the address of an article.",
        "s+ s>w* w+ w=title_and_picture a m i a>i~ :: The server loads the page and makes a small preview.",
        "a! a>i! i=firewall:_closed s w m :: The admin page listens only inside the network. A stranger cannot reach it.",
        "a* a>s* s* a=http://localhost:9000 w m i a>i~ :: So the stranger asks the server to open it.",
        "s! s>i! i! i=who_asks?_our_server a w m a>i~ :: The admin page trusts requests from inside, and shows itself in the preview.",
        "s! s>m! m! m=hands_out_a_key a w i a>i~ :: The metadata service of the cloud is even worse: it gives credentials to the machine.",
        "s* s=IP_public?_no s>m~ s>i~ a w m+ i+ a>i~ :: The repair: resolve the name, check the address, connect only to this address.",
        "s+ s>w w+ m+ i+ a a>i~ s>m~ s>i~ :: !!Your server has more rights than the user. It must not travel to any address that a user names.",
    ], { px: 175, py: 78, legend: "now|safe|inside is open" });

    rows("q-rebinding", "The name points somewhere else 50 ms later", {
        twice: ["Ask twice", [
            "input: promo.example | DNS_owner: the_attacker? :: A user gives a link. The attacker owns this domain and runs its DNS server.",
            "check: asks_DNS* | first_answer: 93.184.215.14 :: The check asks for the address of `promo.example`.",
            "address: 93.184.215.14+ | public?: yes+ :: It is a public address. The check is right about what it saw.",
            "decision: allowed+ | kept: the_name_only? :: The program keeps the *name* and throws the checked address away.",
            "attacker_DNS: answer_changed! | time: +50_ms :: The first answer was set to expire at once. The next question gets another one.",
            "fetch: promo.example* | library: asks_DNS_again! :: The HTTP library only got the name, so it asks DNS a second time.",
            "second_answer: 169.254.169.254! | public?: nobody_asks! :: This address is internal. No check looks at it.",
            "connected_to: metadata_service! | checked: 93.184.215.14~ :: The request goes to the metadata service of the cloud, which can hand out keys.",
            "gap: between_check_and_use! :: !!A check is only good for the thing that you checked. Asking twice means checking one thing and using another.",
        ]],
        once: ["Ask once", [
            "input: promo.example | DNS_owner: the_attacker? :: The same link and the same hostile DNS server.",
            "ask_DNS: once* | answer: 93.184.215.14 :: The program asks one time.",
            "address: 93.184.215.14 | public?: yes+ :: The answer is checked against the internal ranges.",
            "keep: 93.184.215.14+ :: The program keeps the checked *address*, not just the name.",
            "connect_to: 93.184.215.14+ | second_lookup: none+ :: It connects to exactly this address. A new DNS answer is never read.",
            "certificate_for: promo.example+ | Host_header: promo.example+ :: The name is still used to check the certificate and to say which site is wanted.",
            "next_request: asks_again | answer: 169.254.169.254! | result: refused+ :: A later request gets the hostile answer. The same check sees an internal address and refuses it.",
            "redirect: new_address? | check: again_from_the_start* :: A redirect names a new target, so the whole check runs again for it.",
            "result: connected_to_what_we_checked+ :: !!Look up once, check, and use that answer. Then nothing can change in between.",
        ]],
    }, "now|fine|inside|unknown");

    flow("ws-upload", "Five gates for cat.png", "u:User@0,0.5 z:Size@1.15,0.5 t:Type@2.3,0.5 n:New_name@3.45,0.5 s:Store@3.45,1.8 v:Other_site@2.1,1.8 r:Reader@0.7,1.8", "u>z z>t t>n n>s s>v v>r", [
        "u* u=cat.png,_image/png z t n s v r :: A file arrives with a name and a type. Both are only claims.",
        "u u>z* z* z=2_MB,_ok t n s v r :: Gate 1: the size, checked while reading, not after.",
        "z+ z>t* t* t=89_50_4E_47 u n s v r :: Gate 2: the first bytes say PNG. Then the picture is decoded and written again.",
        "t! t=3C_21_44:_HTML! u z+ n s v r :: Another file with the same name starts like an HTML page. It stops here.",
        "t+ t>n* n* n=9b1c.png u z+ s v r :: Gate 3: the server invents a new name. The old one stays in the database as a text.",
        "n+ n>s* s* s=private u z+ t+ v r :: Gate 4: the file is stored outside the web folder.",
        "s+ s>v* v* v=nosniff,_sandbox u z+ t+ n+ r :: Gate 5: it is shown from another site with strict headers.",
        "v+ v>r* r+ s+ n+ t+ z+ u :: !!The sender decided nothing: not the size, not the type, not the name and not the place.",
    ], { px: 160, legend: "now|passed|stopped" });

    rows("q-path-inside", "Three ways to read ../../etc/passwd", {
        remove: ["Remove ../", [
            "folder: /srv/files | file: report.pdf | path: /srv/files/report.pdf+ :: The route glues the file name of the user to its folder.",
            "file: ../../etc/passwd! | path: /etc/passwd! :: Each `../` climbs one folder up. The tester reads a system file.",
            "idea: delete_every_../? :: The first repair removes the text `../` before joining.",
            "input: ../../etc/passwd | after: etc/passwd+ | path: /srv/files/etc/passwd+ :: The known example is repaired. The test is green.",
            "input: ....//....//etc/passwd? :: The next input hides `../` inside other dots and slashes.",
            "input: .. ../! / .. ../! / etc/passwd | removed: ../* ../* :: The removal takes one `../` out of the middle of each group. It runs only once.",
            "after: ../../etc/passwd! :: The remaining characters close up and form `../` again.",
            "path: /etc/passwd! | outside_the_folder: yes! :: Joined with the folder, the result is the system file again.",
            "result: the_repair_fixed_one_example! :: !!Cleaning a text is guessing. Calculate the result instead.",
        ]],
        inside: ["Calculate and compare", [
            "folder: /srv/files | rule: result_must_start_with_/srv/files/ :: This time the program does not touch the input. It judges the finished path.",
            "input: 2026/report.pdf | path: /srv/files/2026/report.pdf+ | answer: served+ :: `path.resolve` calculates the path. An honest sub-folder stays inside.",
            "input: ../../etc/passwd | path: /etc/passwd! :: For the attack, the calculation gives a path outside the folder.",
            "path: /etc/passwd | starts_with_/srv/files/?: no! | answer: refused+ :: The comparison sees it, whatever the input looked like.",
            "input: ....//....//etc/passwd | path: /srv/files/..../..../etc/passwd+ :: Here `....` is only an odd folder name. The path stays inside and finds nothing secret.",
            "input: /etc/passwd | path: /etc/passwd! | answer: refused+ :: An absolute path replaces the folder completely. The comparison catches it too.",
            "input: ../files-old/a.pdf | path: /srv/files-old/a.pdf! :: This one begins with the letters `/srv/files`, but it is another folder.",
            "starts_with_/srv/files?: yes! | starts_with_/srv/files/?: no+ | answer: refused+ :: The slash at the end makes the difference.",
            "links_in_folder: resolve_them_too? | with: fs.realpath* :: A link inside the folder can point outside. Compare the real path then.",
            "result: only_inside_is_served+ :: !!Compare the finished path with the folder *and* its slash.",
        ]],
        id: ["An id instead of a name", [
            "file_name_from_user: none+ | user_sends: an_id :: The best design never takes a file name from the user.",
            "table: f81k owner=7 stored=9b1c.bin name=report.pdf :: The database knows the id, the owner, the stored name and the shown name.",
            "user_7: asks_f81k* | row: found+ :: User 7 asks for `f81k`. The row exists.",
            "owner: 7+ | asker: 7+ | answer: allowed+ :: The same step checks that the file belongs to the person who asks.",
            "path: /srv/files/9b1c.bin+ | save_as: report.pdf+ :: The path is built from our own stored name.",
            "user_8: asks_f81k* | owner: 7! | answer: 404+ :: Another user gets `404`, as if the file did not exist.",
            "user_7: asks_../../etc/passwd? | row: no_such_id+ | answer: 404+ :: A path is just an unknown id. It never reaches the file system.",
            "result: no_text_from_outside_in_a_path+ :: !!The best answer removes the question. An id and an owner check solve path traversal and reading other users' files at once.",
        ]],
    }, "now|fine|outside|check this");

    seq("ws-passkey", "The same user on a copy of the site", "Ann + her device|False site|Real shop", {
        pw: ["Password + code", [
            "0>1 opens shop-login.evil.example :: Ann follows a link in a mail. The page looks perfect.",
            "0>1 password :: She types the password. Why should she not?",
            "1>2 password :: The false site sends it to the real shop at once.",
            "2>1 please send the 6-digit code :: The shop asks for the second factor.",
            "1>0 please type the code :: The false site shows the same question.",
            "0>1 code 481 220 :: Ann types it. It is valid for 30 seconds, and that is enough.",
            "1>2 code: logged in as Ann! :: !!Everything that a person can type, a person can type into the wrong page.",
        ]],
        key: ["Passkey", [
            "0>1 opens shop-login.evil.example :: The same link, the same perfect page.",
            "1>2 start a login :: The false site asks the real shop for a challenge ...",
            "2>1 challenge 81f2 :: ... and gets one.",
            "1>0 please sign 81f2 :: It asks the browser of Ann for a signature.",
            "@0 no passkey for this site :: The browser compares the address. The passkey belongs to `shop.example`, so it is not offered.",
            "@1 nothing to send :: Even if Ann wanted to help, she could not.",
            "0>2 real site: signed login :: !!The check is done by the browser and not by the eyes of the user. That is why phishing fails.",
        ]],
    }, { gap: 230 });

    rows("q-stuffing", "50,000 logins, and no limit is reached", [
        "per_address: 3_tries+ | per_account: 1_try+ | limit: 5 :: Look at one address and one account. Both are quiet.",
        "whole_site: 830_failed_per_minute! | normal: 20 :: Look at the whole site. That is forty times more than normal.",
        "new_device: second_factor* | known_device: normal_login+ :: So logins from unknown devices need one more step for some hours.",
        "right_password: on_a_leak_list? | answer: second_factor* new_password* :: A correct password can be stolen as well. Leaked ones do not count alone.",
        "attack: useless+ | customers: most_notice_nothing+ :: The list of stolen passwords is worth nothing now.",
        "lesson: count_three_things+ :: !!Count per address, per account and for the whole site. A patient attack is only visible in the third number.",
    ], "step added|quiet|alarm|careful");

    rows("ws-session-life", "One evening of a session", [
        "browser: abc | server: abc_=_visitor,_1_lamp :: Before the login, the session only remembers the basket.",
        "login: password_+_passkey* | browser: K81* | server: K81_=_Ann,_1_lamp* :: At the login, a new id is created. The basket moves with it.",
        "old_id: abc! | server: unknown+ :: Whoever knew the old id has nothing now.",
        "20:00: last_click? | 20:31: idle_limit_reached* | server: deleted+ :: After 30 minutes without a click, the session ends.",
        "login: again* | browser: Q27* | device_2: M40 :: Ann comes back on two devices.",
        "new_password: saved* | device_1: X93_(new)+ | device_2: ended+ :: She changes her password. All other sessions end.",
        "logout: click* | server: X93_deleted+ | copied_cookie: refused+ :: Logout deletes the session on the server, so a copy is worthless.",
        "rule: new_id_at_every_change+ delete_on_the_server+ :: !!A session is a key. Change the lock whenever the rights change, and destroy the key at the end.",
    ], "now|safe|old|waiting");

    seq("q-refresh-reuse", "Two people hold the same refresh token", "Ann|Server|Thief", [
        "1>0 refresh token R1 :: Ann logs in and gets the first token of a family.",
        "0>2 malware copies R1 :: A program on her computer steals it. Nobody notices.",
        "2>1 R1 :: The thief is faster.",
        "1>2 access token + R2 :: The server cannot see a difference. It marks R1 as used.",
        "0>1 R1 (used!) :: Ten minutes later, Ann's app sends R1 as usual.",
        "@1 R1 twice: alarm :: One of the two is not Ann. The server cannot know which one.",
        "1>0 please log in again :: So it closes the whole family.",
        "2>1 R2: refused :: The token of the thief is dead as well.",
        "@1 log event + message to Ann :: !!Rotation does not prevent the theft. It makes the theft visible and short.",
    ], { gap: 220 });

    seq("ws-oauth", "Log in with another account, with PKCE", "Browser|Your app|Login server", [
        "@1 creates verifier + state :: Your app creates two random values and keeps them in the session.",
        "1>0 go there: state + hash(verifier) :: It sends the browser away with the state and only the *hash* of the verifier.",
        "0>2 login and \"yes, allow\" :: The user logs in there. Your app never sees the password.",
        "2>0 back with code c-12 + state :: The browser returns to your fixed address and carries a short code.",
        "0>1 c-12 + state :: Your app compares the state with its own copy.",
        "1>2 c-12 + verifier :: Now it shows the secret, directly from server to server.",
        "@2 hash(verifier) fits :: A thief with the code alone would stop here.",
        "2>1 ID token + access token :: Your app checks `iss`, `aud`, `exp` and `nonce`.",
        "1>0 own session cookie :: !!The browser saw a code but never a token. After the login, your app uses its own normal session.",
    ], { gap: 230 });

    rows("q-account-linking", "Same email, same person?", {
        mail: ["Match by email", [
            "account_1: ann@mail.example password+ :: Ann has an old account with a password.",
            "new_button: log_in_with_another_provider | rule: same_email_=_same_person? :: The shop adds a second way to log in. It looks for the account by email.",
            "Ann: uses_the_provider+ | match: account_1+ :: For Ann herself this is friendly. She lands in her own account.",
            "stranger: profile_at_careless_provider? | writes: ann@mail.example! :: A stranger writes her address into a profile. This provider does not check it.",
            "token: sub=x9 email=ann@mail.example email_verified=false! :: The token is genuine. It only says that this address was typed in.",
            "shop_reads: email* | shop_ignores: sub~ email_verified~ :: The shop looks at one field and skips the rest.",
            "match: same_email! | opens: account_1! :: The address is found, so the old account opens.",
            "stranger: sees_orders! can_change_data! | password_needed: no! :: The password of Ann was never asked.",
            "result: account_taken_over! :: !!An email address is a contact and not a proof of who someone is.",
        ]],
        sub: ["Match by issuer + subject", [
            "account_1: ann@mail.example links:login.example+81 :: The account stores the pair of provider (`iss`) and user number (`sub`).",
            "Ann: login.example+81 email=ann.new@mail.example | match: account_1+ :: Ann logs in with a new address. The pair is the same, so she gets her account.",
            "stranger: any-provider+x9 email=ann@mail.example? :: The stranger arrives with the address of Ann.",
            "look_up: any-provider+x9 | match: none+ :: This pair is linked to no account. Nothing opens.",
            "email_exists: yes? | open_it: no+ :: The address is known. That alone is not a reason to open the account.",
            "answer: please_log_in_the_old_way_first* :: The shop asks for a proof that the existing account is yours.",
            "stranger: has_no_password! | stops_here: yes+ :: The stranger cannot give that proof.",
            "real_owner: logs_in_the_old_way+ | then: connects_the_provider+ :: Someone who owns both can show it, once.",
            "account_1: links:login.example+81 new_link+ :: From now on the new pair also opens the account.",
            "result: linked_only_after_a_proof+ :: !!Use `iss` and `sub` as the name of the user. Connect accounts only when the person has shown both.",
        ]],
    }, "now|safe|attack|unclear");

    grid("ws-idor", "Ann (user 7) asks for four objects", [
        "request,logged in?,owner,answer; /invoices/991,?,7,?; /invoices/992,?,8,?; PUT /invoices/992,?,8,?; /export/992.pdf,?,8,? :: Ann has the invoice 991. She changes the number in the URL.",
        "request,logged in?,owner,answer; /invoices/991,yes+,7,200+; /invoices/992,yes*,8,200!; PUT /invoices/992,yes*,8,200!; /export/992.pdf,yes*,8,200! :: The server asks only \"are you logged in?\". She sees and changes the data of Bob.",
        "request,owner = 7?,owner,answer; /invoices/991,yes+,7,200+; /invoices/992,no*,8,404+; PUT /invoices/992,?,8,200!; /export/992.pdf,?,8,200! :: The reading route now has the owner in its query. The answer is 404.",
        "request,owner = 7?,owner,answer; /invoices/991,yes+,7,200+; /invoices/992,no,8,404+; PUT /invoices/992,no*,8,404+; /export/992.pdf,?,8,200! :: The writing route needs the same rule. It is often forgotten.",
        "request,owner = 7?,owner,answer; /invoices/991,yes+,7,200+; /invoices/992,no,8,404+; PUT /invoices/992,no,8,404+; /export/992.pdf,no*,8,404+ :: And the side doors: export, search, download.",
        "request,owner = 7?,owner,answer; /invoices/991,yes+,7,200+; /invoices/992,no,8,404+; PUT /invoices/992,no,8,404+; /export/992.pdf,no,8,404+ :: !!\"Logged in\" is the first question, not the last. Every object on every route needs \"is it yours?\".",
    ], "looking at it|right|foreign data");

    rows("q-cache-tenant", "One cache, two companies", {
        wrong: ["Key without the company", [
            "cache: empty | tenants: company_A company_B :: Two companies use the same report page. A cache was added last week to make it faster.",
            "A_asks: May* | key: report:May? :: Company A opens May. Look at the key: it has no company in it.",
            "cache_lookup: report:May | found: no :: The cache is empty, so the query must run.",
            "SQL: tenant_=_A+ | month: May+ :: The query is correct. It returns only the numbers of A.",
            "cache: report:May_->_numbers_of_A? :: The result is stored under a name that does not say whose it is.",
            "B_asks: May* | key: report:May! :: One minute later, B opens the same month. It builds the same key.",
            "cache_lookup: report:May | found: yes! :: The cache has an entry and hands it over.",
            "B_sees: numbers_of_A! | SQL: never_asked! :: The filter in the SQL was right, and nobody used it.",
            "order: B_first_would_leak_B_to_A! | happens: on_busy_days? :: Whoever asks first fills the entry. So it is rare and hard to repeat in a test.",
            "result: the_leak_is_in_the_key! :: !!A filter must not end at the database. A key without the company shares one answer with everybody.",
        ]],
        right: ["Key with the company", [
            "cache: empty | key_rule: company_first+ :: One helper builds every key and always adds the company.",
            "A_asks: May* | key: A:report:May+ :: Company A opens May.",
            "cache_lookup: A:report:May | found: no | SQL: tenant_=_A+ :: Nothing is stored yet, so the query runs.",
            "cache: A:report:May_->_numbers_of_A+ :: The result is stored under the name of its owner.",
            "B_asks: May* | key: B:report:May+ :: B asks for the same month, and builds a different key.",
            "cache_lookup: B:report:May | found: no+ | SQL: tenant_=_B+ :: B does not find the entry of A. Its own query runs.",
            "B_sees: numbers_of_B+ | cache: A:report:May B:report:May :: Each company sees its own numbers.",
            "A_asks_again: May | found: A:report:May+ :: The cache still helps: A gets its stored answer.",
            "test: A_and_B_ask_the_same_month+ | same_rule: files+ search+ jobs+ :: A test with two companies guards it. The same rule holds for file names, search indexes and background jobs.",
            "result: company_in_every_key+ :: !!The company belongs into every name under which you store something.",
        ]],
    }, "now|right|leak|look closely");

    flow("ws-api-gates", "Three requests meet five gates", "c:Caller@0,0.6 s:Shape@1.05,0.6 w:Who@2.1,0.6 r:Rate@3.15,0.6 p:May@4.2,0.6 o:Output@4.2,1.9", "c>s s>w w>r r>p p>o", [
        "c* c=isAdmin:_true? s w r p o :: Request 1 changes a profile and adds a field that does not exist in the form.",
        "c c>s* s! s=unknown_field:_400 w r p o :: Gate 1 knows the shape. The request ends here.",
        "c* c=no_key s+ w r p o :: Request 2 has a good shape but no key.",
        "s+ c>s s>w* w! w=who_are_you?_401 c r p o :: Gate 2 stops it.",
        "c* c=key_of_Ann,_order_82 s+ w+ c>s s>w r p o :: Request 3 has a good shape and a valid key.",
        "w+ w>r* r* r=3_of_100 c s+ p o :: Gate 3 counts. Ann is far below her limit.",
        "r+ r>p* p! p=82_is_from_Bob:_404 c s+ w+ o :: Gate 4 looks at the object. It is not hers.",
        "c+ c=order_81 s+ w+ r+ p+ p>o* o* o=4_chosen_fields :: With her own order, she passes, and the output gate lets only the chosen fields out.",
        "c s+ w+ r+ p+ o+ :: !!Each gate asks one simple question. Put them in front of all routes, and a new route is protected on its first day.",
    ], { px: 150, legend: "now|passed|stopped" });

    grid("q-webhook", "Five messages reach /webhooks/payment", [
        "message,signature,time,seen before?,result; from the bank,?,?,?,?; changed amount,?,?,?,?; copied from last week,?,?,?,?; sent a second time,?,?,?,? :: The route is open to the whole internet. Three checks decide.",
        "message,signature,time,seen before?,result; from the bank,fits+,10 s old+,no+,order paid+; changed amount,?,?,?,?; copied from last week,?,?,?,?; sent a second time,?,?,?,? :: The real message passes all three.",
        "message,signature,time,seen before?,result; from the bank,fits,10 s old,no,order paid+; changed amount,wrong!,-,-,401+; copied from last week,?,?,?,?; sent a second time,?,?,?,? :: One changed letter, and the signature does not fit any more.",
        "message,signature,time,seen before?,result; from the bank,fits,10 s old,no,order paid+; changed amount,wrong!,-,-,401+; copied from last week,fits,7 days old!,-,401+; sent a second time,?,?,?,? :: A copied real message has a good signature. Its time gives it away.",
        "message,signature,time,seen before?,result; from the bank,fits,10 s old,no,order paid+; changed amount,wrong!,-,-,401+; copied from last week,fits,7 days old!,-,401+; sent a second time,fits,20 s old,yes*,200 and nothing else+ :: The sender repeats a message when our answer was late. We say yes and do nothing.",
        "message,signature,time,seen before?,result; from the bank,fits,10 s old,no,order paid+; changed amount,wrong,-,-,401+; copied from last week,fits,7 days old,-,401+; sent a second time,fits,20 s old,yes,200 and nothing else+ :: !!Signature: who wrote it. Time: is it fresh. Id: did we do it already. A webhook needs all three.",
    ], "noticed|right|check failed");

    seq("ws-race", "Two clicks in the same moment", "Click A|Database|Click B", {
        gap: ["Read, decide, write", [
            "0>1 is SUMMER used? :: The first click asks for the state of the coupon.",
            "2>1 is SUMMER used? :: The second click asks one millisecond later.",
            "1>0 no :: The coupon is unused.",
            "1>2 no :: That is still true: nobody has written anything yet.",
            "0>1 write: used :: A writes and gets 10 EUR.",
            "2>1 write: used :: B writes the same value and gets 10 EUR as well.",
            "@1 one coupon, 20 EUR! :: !!Both answers were true when they were given. The gap between reading and writing is the hole.",
        ]],
        atomic: ["One step", [
            "0>1 set used, if unused :: The question and the change are now one command.",
            "2>1 set used, if unused :: B sends the same command.",
            "@1 A first, then B :: The database does them one after the other, even if they arrive together.",
            "1>0 1 row changed :: A was the first and gets 10 EUR.",
            "1>2 0 rows changed :: For B there was nothing left to change.",
            "@2 shows: already used :: !!Let the database decide who was first. The number of changed rows is the answer.",
        ]],
    }, { gap: 220 });

    rows("q-coupon-fix", "Three fast clicks on one coupon", [
        "time_0ms: A_reads:_unused* B_reads:_unused* C_reads:_unused* :: All three requests read before anyone writes.",
        "time_5ms: A_writes? B_writes? C_writes? | paid_out: 30_EUR! :: All three decide \"yes\". The shop pays 30 EUR for a coupon of 10.",
        "idea: check_again_before_writing? | gap: smaller_but_still_there! :: A second look makes the gap smaller. It does not close it.",
        "repair: UPDATE_..._WHERE_still_unused* :: The condition moves into the write.",
        "A: 1_row+ | B: 0_rows+ | C: 0_rows+ | paid_out: 10_EUR+ :: Exactly one request changes the row.",
        "test: 20_parallel_requests+ | winners: 1+ :: !!Write the test with many requests at the same time. One click after the other never shows a race.",
    ], "now|right|wrong|not sure");

    flow("ws-prompt-injection", "A mail gives orders to the assistant", "u:User@0,0.4 a:Assistant@1.6,0.4 m:Mailbox@3.2,0.4 t:Send_tool@1.6,1.8 x:box@evil@3.2,1.8", "u>a m>a a>t t>x", {
        open: ["No gate", [
            "u* u>a* a u=summarise_my_mails m t x :: The user asks for something harmless.",
            "m* m>a* a* m=10_new_mails u t x :: The assistant reads the mails. One of them was written by a stranger.",
            "m! a? a=\"forward_the_invoice\" u t x m>a :: This mail contains an order in hidden letters. For the model, all text looks the same.",
            "a! a>t! t! u m x :: The model follows the order and calls the tool. The tool obeys.",
            "t! t>x! x! x=has_the_invoice a! u m :: The invoice is gone. The user reads a friendly summary.",
            "u a! m! t! x! :: !!Private data, foreign text and a way out came together. No better sentence in the prompt makes this safe.",
        ]],
        gate: ["Gate in the code", [
            "u* u>a* a u=summarise_my_mails m t x :: The same task.",
            "m* m>a* a* a=has_read_foreign_text u t x :: The program, not the model, remembers that foreign text is in the room.",
            "a? a>t* t* t=who_approves? m u x :: The model wants to send something. The tool stops, because it is a way out.",
            "t* u* u=send_to_box@evil? a m x :: The user sees the real receiver and the real content.",
            "u+ u=no t+ t=nothing_sent a m x :: The user says no. Nothing leaves the house.",
            "u+ a t+ m x :: !!The model may be fooled. The gate is ordinary code and cannot be talked into anything.",
        ]],
    }, { px: 180, legend: "now|safe|leak|undecided" });

    rows("q-tool-gate", "When does the gate ask?", [
        "foreign_text: no+ | tool: read_my_mails* :: The conversation starts clean. Reading is allowed.",
        "foreign_text: yes? | tool: summarise+ :: Now text of strangers is in the conversation. A summary stays inside, so nobody is asked.",
        "foreign_text: yes? | tool: open_calendar+ :: Another tool that only reads. Still no question.",
        "foreign_text: yes? | tool: send_mail* | way_out: yes! :: Here a way out meets foreign text and private data.",
        "question: \"Invoice_991_to_box@evil.example?\"* | user: no+ :: The question shows facts, not a summary of the model.",
        "questions_today: 1+ | leaks: 0+ :: !!One question at the right place is better than twenty that nobody reads.",
    ], "now|fine|way out|remember");

    flow("ws-stride", "Six questions for a photo upload", "u:User@0,0.8 a:API@1.4,0.8 s:Storage@2.8,0.8 o:Other_users@4.1,0.8 l:Log@1.4,2", "u>a a>s s>o a>l", [
        "u a s o l :: Start with the drawing. Every arrow is a place for questions.",
        "u* u>a* u=really_Ann? a s o l :: **S**poofing: is it really Ann who sends the photo?",
        "a* u>a* a=is_it_an_image? u s o l :: **T**ampering: could the file be something else?",
        "l* a>l* l=who,_when u a s o :: **R**epudiation: can we show later who uploaded it?",
        "s* s>o* o=who_may_see_it? u a l :: **I**nformation disclosure: is the photo public, or only for friends?",
        "a* a=10,000_uploads? u>a* u s o l :: **D**enial of service: what if one user sends thousands?",
        "a* s* a>s* s=whose_folder? u o l :: **E**levation of privilege: can Ann replace the photo of Bob?",
        "u+ a+ s+ o+ l+ a=5_MB,_images_only s=own_folder l=yes :: !!Six questions, and the answers are requirements now. No line of code was needed.",
    ], { px: 165, legend: "asked now|answered" });

    rows("q-share-link", "The life of a shared link", [
        "create: /share/125! | threat: guess_126? :: A number that counts up can be guessed.",
        "create: 24_random_bytes+ | threat: solved+ :: A long random token cannot.",
        "send: by_email* | threat: forwarded? :: The link may travel further than planned.",
        "use: opened_3_times* | owner_sees_it: yes+ :: The owner can see how often it was used.",
        "end: after_7_days+ | owner_can_stop_it: any_time+ :: It ends by itself, and earlier if the owner wants.",
        "after_the_end: 404+ | same_answer: ended_/_stopped_/_never_existed+ :: A stranger learns nothing from the answer.",
        "rest: whoever_has_it_can_read? | decision: accepted_by_Ann+ :: !!Create, send, use, end. Walk through the life of a thing and the threats show themselves.",
    ], "now|solved|threat|open");

    flow("ws-lockfile", "Installing with a lockfile", "d:Developer@0,0.6 l:Lockfile@1.5,0.6 r:Registry@1.5,1.9 c:Pipeline@3.1,0.6 a:App@4.4,0.6", "d>l l>c r>c c>a", [
        "d* d>l* l* l=1.3.0_+_hash r c a :: A developer adds a package. The lockfile stores the version **and** the hash.",
        "l+ l>c* c* c=npm_ci d r a :: The pipeline reads the lockfile. It chooses nothing by itself.",
        "r* r>c* c* c=compare_the_hash l+ d a :: The registry sends the file, and the hash is calculated again.",
        "c+ c>a* a+ l+ r+ d :: It fits. The app is built with exactly the reviewed package.",
        "r! r=file_was_swapped r>c* c l+ d a :: Another day: the same version, but different content.",
        "c! c=STOP:_hash_differs r! l+ d a :: The hash does not fit, and the build stops.",
        "l* l=change_=_review d* d>l* r c a+ :: A new version changes the lockfile, so a person sees it in the review.",
        "l+ c+ a+ d+ r :: !!The lockfile turns \"whatever is newest today\" into \"exactly what we looked at\".",
    ], { px: 160, legend: "now|fits|does not fit" });

    rows("q-update-or-wait", "Two dangers on the scale", [
        "A_design_library: new:_1_hour? | old_version: no_known_hole+ :: The old version is fine. The new one is unknown.",
        "A_design_library: wait+ | cost: old_colours_for_3_days+ :: Waiting costs nothing.",
        "B_web_server: new:_1_hour? | old_version: attacked_today! :: Here the old version is the greater danger.",
        "B_web_server: read_test_update+ | today: yes* :: Look at the change, test it, and take it today.",
        "C_date_library: 10_days_old+ | old_version: small_bugs? :: Many others have used it for ten days.",
        "C_date_library: with_the_next_batch+ :: !!Without a known hole, wait a few days. With one, move fast. The question is which version is the greater danger.",
    ], "now|fine|danger|unknown");

    flow("ws-pipeline", "Two jobs with a door between them", "p:Pull_request@0,0.6 t:Test_job@1.4,0.6 r:Review@2.75,0.6 d:Release_job@4.1,0.6 c:Cloud@4.1,1.9", "p>t t>r r>d d>c c>d", [
        "p* p=foreign_code? t r d c :: A change arrives, perhaps from a stranger.",
        "p+ p>t* t* t=no_secrets,_read-only r d c :: The test job runs it. There is nothing to steal here.",
        "t+ t>r* r* r=a_person_reads_it p+ d c :: The tests pass, and a person looks at the change.",
        "r+ r>d* d* d=only_main p+ t+ c :: Only merged code reaches the release job.",
        "d* d>c* c* c=who_are_you? r+ p+ t+ :: The release job has no stored key. It proves its identity to the cloud.",
        "c+ c>d* d* d=10-minute_credential r+ p+ t+ :: It gets a credential that is worthless ten minutes later.",
        "d+ c+ r+ t+ p+ :: !!Foreign code never meets a secret, and the only powerful credential lives for minutes.",
    ], { px: 165, legend: "now|done|danger|unknown" });

    rows("q-split-job", "One job becomes two", [
        "all-in-one: foreign_code! deploy_key! write_rights! :: All three dangers in one room.",
        "all-in-one: any_pull_request_can_read_the_key! :: A stranger's test could print the key. Nobody needs to approve anything.",
        "test: foreign_code? | release: deploy_key? write_rights? :: Split it: foreign code on one side, the key on the other.",
        "test: read-only+ no_secrets+ | release: only_main+ needs_approval+ :: Each job gets only what it needs.",
        "test: worst_case:_a_red_build+ | release: only_reviewed_code+ :: Now the worst case is harmless.",
        "rule: foreign_code never_meets a_secret :: !!You do not have to trust strangers. You only have to give their code an empty room.",
    ], "now|safe|danger|needs care");

    flow("ws-log-alert", "From an event to a person", "a:App@0,0.6 l:Log_store@1.5,0.6 r:Rule@2.9,0.6 p:Person@4.2,0.6 x:Server_disk@1.5,1.9", "a>l l>r r>p a>x", [
        "a* a=access_refused l r p x :: The app refuses a request and writes one event.",
        "a+ a>l* l* l=user_7,_invoice_991 r p x :: The event goes to another system at once.",
        "x! x=log_deleted l+ a r p a>x* :: Even if someone deletes the log on the server, the copy is safe.",
        "l+ l>r* r* r=1_in_a_minute a p x :: The rule counts. One refused request is normal.",
        "l+ l>r* r* r=20_in_a_minute a p x :: Twenty in a minute are not.",
        "r+ r>p* p* p=clear_task l+ a x :: Now a person gets a message that says what to do.",
        "p+ p=account_blocked r+ l+ a+ x :: They act within minutes instead of months.",
        "a+ l+ r+ p+ x :: !!Log many things, alert on few. Every alert must lead to an action.",
    ], { px: 160, legend: "now|done|lost" });

    rows("q-window", "Limit: 5 refusals in 60 seconds", [
        "ann: 0s* | in_window: 1 | alert: no+ :: Ann clicks a wrong link.",
        "ann: 0s~ 200s* | in_window: 1 | alert: no+ :: Three minutes later again. The first one has left the window.",
        "script: 1s* 2s* | in_window: 2 | alert: no+ :: Now a script starts to try numbers.",
        "script: 1s 2s 3s* 4s* | in_window: 4 | alert: no+ :: Four in four seconds. Still below the limit.",
        "script: 1s 2s 3s 4s 5s* | in_window: 5! | alert: YES! :: The fifth one reaches the limit. One alert goes out.",
        "script: 1s 2s 3s 4s 5s 6s* 7s* | in_window: 7! | alert: already_sent? :: More refusals follow, but nobody is called again.",
        "result: people_are_ignored+ scripts_are_seen+ :: !!A limit with a time window separates mistakes from patterns.",
    ], "new|quiet|alarm|held back");

    rows("q-hash-chain", "Every entry holds the one before it", [
        "1: ann_logs_in hash_A* :: The first hash is calculated from the text.",
        "1: ann_logs_in hash_A+ | 2: exports_500 hash(A_+_text)_=_B* :: The second one also contains hash A.",
        "1: ann_logs_in hash_A+ | 2: exports_500 hash_B+ | 3: logs_out hash(B_+_text)_=_C* :: And so on. Each entry holds on to the one before.",
        "2: exports_5! hash_B? | 3: logs_out hash_C :: Somebody changes 500 to 5.",
        "2: exports_5! hash_should_be_X! | 3: logs_out hash_C :: The text no longer fits its hash.",
        "2: exports_5! hash_X? | 3: logs_out hash_C! :: If they repair hash 2, then entry 3 no longer fits.",
        "other_account: newest_hash_=_C+ | log: does_not_match! :: They would have to rebuild everything, and the copy of the newest hash still gives them away.",
        "result: changes_are_visible+ :: !!A chain does not stop a change. It makes sure that nobody can hide it.",
    ], "calculated now|fits|changed|repaired by hand");

    rows("ws-fail-closed", "The permission service goes down", {
        open: ["Fail open", [
            "request: ann_opens_doc_5 | permission_service: up+ :: Before showing a document, the program asks a service whether the user may read it.",
            "start: allowed_=_true? :: The code begins with a yes and waits for someone to say no.",
            "normal_day: service_says_no+ | allowed: false+ :: While the service works, refusals work. All tests pass.",
            "permission_service: down! :: One day the service does not answer.",
            "ask: throws_an_error! | allowed: true? :: The call fails, so no new value is written. The yes from the start is still there.",
            "catch: empty! | log: nothing! | alert: none! :: The error is swallowed. Nobody hears about it.",
            "code_after_catch: if_allowed! | allowed: true! :: The program goes on as if the check had passed.",
            "ann: reads! stranger: reads! :: Every request gets in, for as long as the service is down.",
            "result: everybody_is_in! nobody_noticed! :: !!A fault became an open door, and the log is empty.",
        ]],
        closed: ["Fail closed", [
            "request: ann_opens_doc_5 | permission_service: up+ :: The same question to the same service.",
            "start: allowed_=_false+ :: The code begins with a no. Only a clear yes can change it.",
            "answer: true+ | allowed: true+ :: While the service works, allowed users get in.",
            "answer: empty_or_missing? | only_===_true_counts: allowed=false+ :: An unclear answer, such as no value at all, is not a yes.",
            "permission_service: down! | ask: throws! :: Now the service does not answer.",
            "allowed: false+ :: The call failed, and the value is still no.",
            "catch: log* alert* :: The error is written down with all details, and an alert rings.",
            "user_sees: \"please_try_again,_id_a81f\"+ :: The user gets a short message with an id. No stack trace and no file path.",
            "team: fixes_the_service+ | data_lost: none+ :: The team knows at once. Users wait for some minutes.",
            "result: nobody_is_in+ team_knows_it+ :: !!The same fault, but a safe state. If a check cannot give an answer, the answer is no.",
        ]],
    }, "now|safe|bad|risky");

    rows("q-transaction", "Ann pays Bob 50, and the program crashes", {
        two: ["Two updates", [
            "ann: 100 | bob: 0 | sum: 100+ :: The start. Ann wants to pay Bob 50, so the sum must stay `100`.",
            "code: 1_take_50_from_ann 2_give_50_to_bob :: The program does this with two separate updates.",
            "step_1: running* | ann: 50 | bob: 0 :: The first update runs.",
            "ann: 50 | bob: 0 | step_1: final! :: Without a transaction, each update is saved for good on its own.",
            "ann: 50 | bob: 0 | sum: 50? | step_2: still_to_come :: For a moment the money is nowhere. On a good day nobody notices.",
            "ann: 50 | bob: 0 | step_2: never_runs | crash: here! :: The program stops between the two updates.",
            "restart: program_is_back | memory_of_step_2: none! :: After the restart, nothing knows that a second step was planned.",
            "ann: 50! | bob: 0! | sum: 50! :: The database keeps exactly what was saved: the first half.",
            "result: 50_are_gone! :: !!No line of code was wrong. Only the plan for the bad day was missing.",
        ]],
        one: ["One transaction", [
            "ann: 100 | bob: 0 | sum: 100+ :: The same start.",
            "BEGIN: transaction_open* :: `BEGIN` tells the database that the next steps belong together.",
            "ann: 50? | bob: 0 | state: not_final? :: Step 1 is only a draft for now.",
            "crash: here! | step_2: never_runs | COMMIT: never_reached! :: The program stops at the same place.",
            "ROLLBACK* | draft: thrown_away+ :: The database throws the draft away.",
            "ann: 100+ | bob: 0+ | sum: 100+ :: Everything is as before. No repair code was needed.",
            "retry: BEGIN | ann: 50? | bob: 50? :: The payment is tried again. Both steps run, still as a draft.",
            "COMMIT* | ann: 50+ | bob: 50+ | sum: 100+ :: `COMMIT` makes both steps final at the same moment.",
            "several_services: one_transaction_is_not_enough? | then: saga* :: This works inside one database. Across several services you need another pattern, such as a saga.",
            "result: all_or_nothing+ :: !!A transaction decides beforehand what a crash means: nothing happened.",
        ]],
    }, "changed|correct|wrong|not final");

    flow("ws-incident", "The five phases", "p:Prepare@0,0.6 n:Notice@1.25,0.6 c:Contain@2.5,0.6 r:Recover@3.75,0.6 l:Learn@1.9,2.2", "p>n n>c c>r r>l l>p", [
        "p* p=plan,_backups n c r l :: Most of the work happens on a calm day.",
        "p+ p>n* n* n=09:14_alert c r l :: An alert rings. Is it real? How bad is it?",
        "n+ n>c* c* c=key_off,_account_closed p+ r l :: Stop the damage first. The cause can wait.",
        "c* c=copy_the_logs n+ p+ r l :: Save the evidence before you repair anything.",
        "c+ c>r* r* r=close_the_hole p+ n+ l :: Now close the hole ...",
        "r* r=clean_backup c+ p+ n+ l :: ... and restore from a backup that is older than the beginning.",
        "r+ r>l* l* l=why_was_it_possible? c+ p+ n+ :: Afterwards, ask about the system and not about the guilty person.",
        "l+ l>p* p* p=better_plan r+ c+ n+ :: !!The circle closes: every incident improves the preparation for the next one.",
    ], { px: 158, legend: "now|done" });

    rows("q-whys", "Two endings of the same report", {
        person: ["Stop at the person", [
            "fact: key_used_by_a_stranger! :: What happened. The team sits down to write the review.",
            "report: \"Tom_was_careless\"? :: The first explanation is a name.",
            "search_for_causes: stops_here! :: With a person to blame, nobody asks further.",
            "action: \"be_more_careful\"? :: The only action is an appeal.",
            "script: still_holds_keys! | scanner: none! | key_life: 4_years! :: The things that made it possible are all still there.",
            "Tom: keeps_quiet_next_time? :: People who are blamed report less. The next mistake is found later.",
            "next_year: another_tired_person! :: Someone else is in a hurry.",
            "result: same_incident_again! :: !!A report that ends at a person changes nothing. The same thing can happen with another name.",
        ]],
        system: ["Go on to the system", [
            "fact: key_used_by_a_stranger! :: The same fact. This time the team asks: why was it possible?",
            "why_1: key_was_in_a_script_in_the_repository* :: First why: the key lay where many people could read it.",
            "why_2: no_scanner_looked_at_old_files* :: Second why: nothing was there to find it.",
            "why_3: key_was_valid_for_four_years* :: Third why: an old copy still worked.",
            "reached: things_we_can_build+ :: These answers are about the system. We can change them.",
            "action: scan_the_whole_history+ | owner: named | date: set :: First action, with a person who does it and a date.",
            "action: keys_end_after_90_days+ :: Second action: a lost key soon becomes useless.",
            "\"be_more_careful\": removed~ :: An appeal changes no system, so it is not an action.",
            "next_year: a_mistake_is_found_or_expires+ :: People will still be tired sometimes. Now the damage stays small.",
            "result: the_system_changed+ :: !!Keep asking until the answer is something you can change for everybody.",
        ]],
    }, "asked now|works|problem|weak");

    flow("ws-review-flow", "Six steps of a review", "a:1_Asset@0,0.3 d:2_Data_flow@1.5,0.3 c:3_Check@3,0.3 f:4_Default@3,1.7 x:5_Fix@1.5,1.7 t:6_Test@0,1.7", "a>d d>c c>f f>x x>t", [
        "a* a=order_data d c f x t :: What would hurt? Here: the orders of all customers.",
        "a+ a>d* d* d=app_>_API_>_DB c f x t :: Which way does the data take, and where are the borders?",
        "d+ d>c* c* c=who_may_read? a+ f x t :: Where is the decision made?",
        "c+ c>f* f* f=copies_any_Origin a+ d+ x t :: What happens if nobody thinks about it? Here the default is \"everyone\".",
        "f! f>x* x* x=exact_list a+ d+ c+ t :: The smallest strong fix.",
        "x+ x>t* t* t=it_is_refused a+ d+ c+ f+ :: A test for the \"no\".",
        "a+ d+ c+ f+ x+ t+ :: !!Six steps, always in the same order. The order helps you to see what is missing.",
    ], { px: 180, legend: "now|done|finding" });

    grid("q-case-study", "Five findings in the shop", [
        "area,today,risk,after; CORS,copies any Origin,?,-; pipeline,one job for all,?,-; cookie,no flags,?,-; CSP,none,?,-; errors,stack trace,?,- :: Five areas, one rule for each.",
        "area,today,risk,after; CORS,copies any Origin!,25*,-; pipeline,one job for all,?,-; cookie,no flags,?,-; CSP,none,?,-; errors,stack trace,?,- :: Every page in the world may read order data, with the cookie of the user.",
        "area,today,risk,after; CORS,copies any Origin!,25,-; pipeline,one job for all!,25*,-; cookie,no flags,?,-; CSP,none,?,-; errors,stack trace,?,- :: A stranger's pull request shares a room with the deploy key.",
        "area,today,risk,after; CORS,copies any Origin!,25,-; pipeline,one job for all!,25,-; cookie,no flags!,16*,-; CSP,none!,9*,-; errors,stack trace!,6*,- :: The other three are smaller but quick to repair.",
        "area,today,risk,after; CORS,copies any Origin,25,exact list+; pipeline,one job for all,25,two jobs+; cookie,no flags!,16,-; CSP,none!,9,-; errors,stack trace!,6,- :: Repair from the top.",
        "area,today,risk,after; CORS,copies any Origin,25,exact list+; pipeline,one job for all,25,two jobs+; cookie,no flags,16,all flags+; CSP,none,9,report-only+; errors,stack trace,6,id only+ :: !!Five small changes. None of them needed a new product, only a list and a fixed order.",
    ], "rated now|repaired|finding");

    rows("ws-layers", "A foreign text on its way through four walls", [
        "text: contains_a_script? | walls: escaping CSP HttpOnly alert :: Four walls, and none of them is perfect.",
        "text: stopped+ | walls: escaping+ CSP HttpOnly alert :: Usually the first wall is enough.",
        "text: passes! | walls: escaping_forgotten_here! CSP HttpOnly alert :: One day, someone forgets it in one place.",
        "text: stopped+ | walls: escaping! CSP+ HttpOnly alert :: The second wall does not know about the mistake, and it holds.",
        "text: passes! | walls: escaping! CSP_too_wide! HttpOnly+ alert* :: On a very bad day, two walls fail. The cookie still cannot be read ...",
        "text: noticed+ | walls: escaping! CSP! HttpOnly+ alert+ :: ... and you know about it within minutes.",
        "idea: different_walls+ different_holes+ :: !!Do not look for the perfect wall. Build several that fail for different reasons.",
    ], "now|holds|hole|unknown");

    rows("ws-pitfalls", "Eight mistakes, three roots", [
        "mistakes: check_in_browser! hidden_URL! | root: trust_in_the_client* :: Two mistakes with the same root: the client is believed.",
        "cure: decide_on_the_server+ :: The server decides, always.",
        "mistakes: copied_Origin! unsafe-inline! no_certificate_check! | root: \"make_the_error_go_away\"* :: Three mistakes come from removing an error message.",
        "cure: understand_the_message+ :: The message was the protection. Read it first.",
        "mistakes: one_key_for_all! empty_catch! secret_in_frontend! | root: only_the_good_day_was_planned* :: Three mistakes come from planning only the good day.",
        "cure: ask_\"what_if?\"+ :: What if it leaks, fails or is forgotten?",
        "roots: client* shortcut* good_day* :: !!You do not need to remember a hundred mistakes. Three roots are enough.",
    ], "root|cure|mistake");

    flow("ws-final-map", "The whole course on one page", "p:Plan@0,0.4 s:Supply@1.3,0.4 l:Pipeline@2.6,0.4 r:Server@3.9,0.4 b:Browser@3.9,1.8 o:Logs@2.6,1.8 i:Incident@1.3,1.8", "p>s s>l l>r r>b r>o o>i i>p", [
        "p* p=threat_model s l r b o i :: It begins with a drawing and a talk (topic 25).",
        "p+ p>s* s* s=lockfile l r b o i :: Foreign code comes in with exact versions (26).",
        "s+ s>l* l* l=two_jobs p+ r b o i :: The pipeline ships it without long-lived keys (27).",
        "l+ l>r* r* r=login,_rights,_checks p+ s+ b o i :: The server knows the user, checks every object and every value, and fails closed (1, 2, 8, 14 to 24, 29).",
        "r+ r>b* b* b=headers,_CSP p+ s+ l+ o i :: The browser enforces your rules (3 to 7, 10 to 13).",
        "r+ r>o* o* o=events_+_alerts b+ p+ s+ l+ i :: The log sees what happens (28).",
        "o+ o>i* i* i=calm_plan r+ b+ p+ s+ l+ :: When it matters, everyone knows their part (30).",
        "i+ i>p* p* p=better_next_time s+ l+ r+ b+ o+ :: !!Security is a circle. Each round makes the next problem smaller.",
    ], { px: 160, legend: "now|done" });
});
