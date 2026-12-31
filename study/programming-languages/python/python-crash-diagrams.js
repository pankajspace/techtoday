/* ==========================================================================
   Python Crash Course - whiteboard SVG diagrams
   Fills every <div class="cs-diagram" data-cs-diagram="key"></div>.
   Same visual language as study/dsa/dsa-my-diagrams.js. No dependencies.
   ========================================================================== */
(() => {
    const F = 'font-family="ui-monospace,SFMono-Regular,Consolas,monospace"';
    const C = { bg: "#0d1116", text: "#f3f8fc", muted: "#94a0ad" };
    const P = {
        b: ["#8cc8ff", "rgba(140,200,255,0.12)", "blue"],
        a: ["#e0af68", "rgba(224,175,104,0.12)", "amber"],
        g: ["#73c991", "rgba(115,201,145,0.14)", "green"],
        p: ["#c586c0", "rgba(197,134,192,0.12)", "purple"],
        r: ["#f7768e", "rgba(247,118,142,0.12)", "red"],
        s: ["#8ea0b5", C.bg, "slate"],
    };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    const box = (x, y, w, h, k = "b", rx = 7, sw = 1.6) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${P[k][1]}" stroke="${P[k][0]}" stroke-width="${sw}"/>`;
    const txt = (x, y, s, fill = C.text, size = 11, anchor = "middle") =>
        `<text x="${x}" y="${y}" fill="${fill}" ${F} font-size="${size}" font-weight="700" text-anchor="${anchor}">${esc(s)}</text>`;
    const note = (x, y, s, k = "", anchor = "start", size = 10) =>
        txt(x, y, s, k === "w" ? C.text : k ? P[k][0] : C.muted, size, anchor);
    const mid = (x, y, s, k = "", size = 10) => note(x, y, s, k, "middle", size);
    const card = (x, y, w, h, label, k = "b", size = 11) =>
        box(x, y, w, h, k) + txt(x + w / 2, y + h / 2 + 4, label, k === "s" ? C.muted : C.text, size);
    const card2 = (x, y, w, h, label, sub, k = "b") =>
        box(x, y, w, h, k, 8, 1.7) +
        txt(x + w / 2, y + h / 2 - 3, label, C.text, 10.8) +
        txt(x + w / 2, y + h / 2 + 12, sub, P[k][0], 9.4);
    const panel = (x, y, w, h, title, k = "b") =>
        box(x, y, w, h, k, 10) +
        txt(x + w / 2, y + 20, title, P[k][0], 10.4) +
        `<line x1="${x + 12}" y1="${y + 29}" x2="${x + w - 12}" y2="${y + 29}" stroke="${P[k][0]}" stroke-opacity="0.35"/>`;
    const pill = (x, y, w, h, label, k = "b", size = 10.2) =>
        box(x, y, w, h, k, 7, 1.4) + txt(x + w / 2, y + h / 2 + 4, label, P[k][0], size);

    const seg = (x1, y1, x2, y2, k = "s", dash = "", sw = 1.6) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${P[k][0]}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
    const arr = (x1, y1, x2, y2, k = "s", dash = "") =>
        seg(x1, y1, x2, y2, k, dash, 1.8).replace("/>", ` marker-end="url(#arr-${P[k][2]})"/>`);

    let uid = 0;
    const diagram = (title, H, draw, takeaway, k = "b") => ({
        title,
        render() {
            const id = `pycd-${++uid}`;
            const defs = Object.values(P).map(([stroke, , name]) =>
                `<marker id="arr-${name}-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5Z" fill="${stroke}"/></marker>`
            ).join("");
            const body = draw().replace(/url\(#arr-([a-z]+)\)/g, `url(#arr-$1-${id})`);
            const foot = takeaway
                ? box(14, H - 40, 692, 28, k, 6, 1.2) + txt(360, H - 22, takeaway, P[k][0], 10.2)
                : "";
            return `<svg viewBox="0 0 720 ${H}" width="720" height="${H}" role="img" aria-label="${esc(title)}">` +
                `<defs>${defs}</defs><rect width="720" height="${H}" rx="10" fill="${C.bg}"/>${body}${foot}</svg>`;
        },
    });

    const DIAGRAMS = {
        /* 1. Python in One Picture */
        "py-one-picture": diagram(
            "Python in One Picture — Source Compiles to Bytecode and Drives Heap Objects",
            255,
            () => [
                card2(20, 26, 130, 56, "spendbook.py", "UTF-8 source", "b"),
                arr(150, 54, 186, 54, "a"),
                card2(190, 26, 130, 56, "Parser & AST", "syntax check", "p"),
                arr(320, 54, 356, 54, "a"),
                card2(360, 26, 140, 56, "Bytecode (.pyc)", "__pycache__", "a"),
                arr(500, 54, 536, 54, "g"),
                card2(540, 26, 160, 56, "CPython Eval Loop", "adaptive VM / JIT", "g"),
                arr(620, 82, 620, 122, "g"),
                panel(20, 126, 330, 74, "Object Heap (Everything is an Object)", "b"),
                pill(34, 163, 88, 26, "int / str", "b"),
                pill(134, 163, 94, 26, "list / dict", "a"),
                pill(240, 163, 96, 26, "fn / class", "p"),
                panel(370, 126, 330, 74, "Batteries-Included Runtime", "g"),
                pill(384, 163, 94, 26, "Stdlib", "g"),
                pill(490, 163, 94, 26, "C Extensions", "p"),
                pill(596, 163, 90, 26, "GC + GIL/No", "a"),
                arr(370, 163, 352, 163, "b", "4 3"),
            ].join(""),
            "Variables are labels pointing to heap objects; CPython executes bytecode over them.",
            "g"
        ),

        /* 2. Names, Objects, Identity and Mutability */
        "py-names-objects": diagram(
            "Aliasing vs Rebinding — Mutating a Shared List Affects Every Name Pointing to It",
            235,
            () => [
                panel(18, 18, 332, 162, "Aliasing: tags_b = tags_a", "a"),
                card(36, 60, 84, 32, "tags_a", "b"),
                card(36, 118, 84, 32, "tags_b", "a"),
                arr(120, 76, 174, 100, "b"),
                arr(120, 134, 174, 114, "a"),
                card2(178, 78, 154, 58, "['food', 'coffee']", "same list (id 0x10)", "a"),
                mid(255, 156, "tags_b.append() changes both", "a"),

                panel(370, 18, 332, 162, "Copy: tags_c = tags_a.copy()", "g"),
                card(388, 60, 84, 32, "tags_a", "b"),
                card(388, 118, 84, 32, "tags_c", "g"),
                arr(472, 76, 524, 76, "b"),
                arr(472, 134, 524, 134, "g"),
                card2(528, 52, 156, 46, "['food', 'coffee']", "id 0x10", "b"),
                card2(528, 112, 156, 46, "['food', 'coffee']", "id 0x24 (new list)", "g"),
            ].join(""),
            "Assignment (=) binds a name without copying; == checks value, is checks identity.",
            "a"
        ),

        /* 3. Numbers, Strings, f-strings and Bytes */
        "py-str-bytes-boundary": diagram(
            "Text-to-Bytes Boundary — Decode UTF-8 on Input, Work in str, Encode on Output",
            220,
            () => [
                card2(24, 54, 164, 74, "bytes (UTF-8)", 'b"Caf\\xc3\\xa9"', "b"),
                arr(188, 91, 272, 91, "p"),
                mid(230, 78, '.decode("utf-8")', "p", 9.6),
                card2(276, 54, 168, 74, "str (Unicode)", '"Café" (4 chars)', "g"),
                arr(444, 91, 528, 91, "a"),
                mid(486, 78, '.encode("utf-8")', "a", 9.6),
                card2(532, 54, 164, 74, "bytes (UTF-8)", "5 raw bytes", "b"),
                mid(360, 150, "Python 3.15 (PEP 686): open() defaults to UTF-8 everywhere", "g"),
            ].join(""),
            "Keep str inside your app and bytes at I/O boundaries; use Decimal for money.",
            "g"
        ),

        /* 4. Conditions, Truthiness, Loops and match/case */
        "py-loop-else-flow": diagram(
            "Loop Control Flow — break Skips else, Normal Completion Runs else",
            235,
            () => [
                card2(24, 76, 154, 58, "for amt in amounts", "check amt > 50", "b"),
                arr(178, 90, 266, 62, "r"),
                mid(222, 54, "amt > 50", "r", 9.6),
                card2(270, 32, 140, 52, "break / return", "early exit", "r"),
                arr(410, 58, 526, 98, "r"),

                arr(178, 120, 266, 144, "g"),
                mid(222, 152, "exhausted", "g", 9.6),
                card2(270, 118, 140, 52, "else: block", "no break hit", "g"),
                arr(410, 144, 526, 112, "g"),

                card2(530, 76, 166, 58, "After Loop", "continue program", "p"),
            ].join(""),
            "Think of loop else: as 'if no break occurred' — ideal for search loops.",
            "b"
        ),

        /* 5. Lists, Tuples, Slicing and Unpacking */
        "py-list-vs-tuple": diagram(
            "List vs Tuple Memory — List Over-Allocates Spare Slots, Tuple Is Fixed & Compact",
            235,
            () => [
                panel(18, 20, 684, 76, "list: mutable dynamic pointer array (append = amortised O(1))", "a"),
                card(38, 56, 108, 28, "[0] 'Bus'", "a"),
                card(156, 56, 108, 28, "[1] 'Lunch'", "a"),
                card(274, 56, 108, 28, "[2] 'Coffee'", "a"),
                card(392, 56, 108, 28, "spare slot", "s"),
                card(510, 56, 108, 28, "spare slot", "s"),

                panel(18, 108, 684, 72, "tuple: immutable fixed-size array (smaller RAM, hashable)", "g"),
                card(38, 142, 130, 28, "[0] 'Lunch'", "g"),
                card(178, 142, 130, 28, "[1] 12.75", "g"),
                note(332, 160, "No spare capacity; cannot append or reassign items.", "g"),
            ].join(""),
            "Use list for growing sequences, tuple for fixed records, deque for O(1) left pops.",
            "a"
        ),

        /* 6. Dictionaries, Sets and Hashability */
        "py-dict-hash-table": diagram(
            "Compact Dict Lookup — hash(key) Jumps to One Index Slot Pointing to Dense Entries",
            245,
            () => [
                card2(20, 74, 136, 56, 'totals["food"]', "key lookup", "a"),
                arr(156, 102, 194, 102, "p"),
                card2(198, 74, 132, 56, "hash('food')", "& mask = slot 2", "p"),
                arr(330, 102, 368, 102, "a"),
                panel(372, 24, 114, 160, "Indices", "b"),
                card(386, 60, 86, 24, "0: empty", "s", 9.6),
                card(386, 90, 86, 24, "1: -> 0", "b", 9.6),
                card(386, 120, 86, 24, "2: -> 1", "a", 9.6),
                card(386, 150, 86, 24, "3: empty", "s", 9.6),
                arr(472, 132, 514, 132, "g"),
                panel(518, 24, 184, 160, "Dense Entries (ordered)", "g"),
                card(532, 66, 156, 30, "0: 'travel' -> 2.25", "b", 10),
                card(532, 116, 156, 32, "1: 'food' -> 17.25", "g", 10),
            ].join(""),
            "Compact dicts stay O(1) average while preserving insertion order; keys must be hashable.",
            "g"
        ),

        /* 7. Comprehensions and Generator Expressions */
        "py-comp-vs-genexpr": diagram(
            "Eager List Comprehension vs Lazy Generator Expression",
            235,
            () => [
                panel(18, 20, 332, 158, "List Comp: [a for _, a in rows]", "a"),
                card(38, 62, 64, 34, "4.50", "a"),
                card(112, 62, 64, 34, "12.75", "a"),
                card(186, 62, 64, 34, "2.25", "a"),
                card(260, 62, 64, 34, "24.00", "a"),
                mid(184, 124, "Builds full list in RAM up front", "a"),
                mid(184, 148, "RAM: O(N) | Reusable", "w"),

                panel(370, 20, 332, 158, "Gen Expr: (a for _, a in rows)", "g"),
                card2(394, 60, 108, 42, "yield 4.50", "1 item at a time", "g"),
                arr(502, 81, 552, 81, "g"),
                card2(556, 60, 126, 42, "sum(gen)", "running total", "b"),
                mid(536, 124, "Computes lazily on each next()", "g"),
                mid(536, 148, "RAM: O(1) | Single-pass", "w"),
            ].join(""),
            "Pass a generator expression directly to sum(), any(), all() or max() for O(1) memory.",
            "g"
        ),

        /* 8. Functions, Arguments and LEGB Scope */
        "py-legb-scope": diagram(
            "LEGB Scope Lookup — Python Searches Innermost Local Outward to Built-ins",
            245,
            () => [
                box(24, 18, 672, 168, "s", 10, 1.4),
                note(40, 38, "B — Built-in (len, sum, ValueError)", "s"),
                box(44, 48, 632, 124, "b", 9, 1.5),
                note(60, 68, "G — Global / Module (TAX_RATE, make_tax_calc)", "b"),
                box(64, 78, 592, 82, "p", 8, 1.6),
                note(80, 98, "E — Enclosing Closure (rate = 0.08)", "p"),
                box(84, 108, 552, 40, "a", 7, 1.8),
                txt(360, 132, "L — Local Frame (amount, currency)  <-- lookup starts here", C.text, 10.6),
            ].join(""),
            "Lookup goes L -> E -> G -> B; assigning inside a function binds Local unless nonlocal/global.",
            "a"
        ),

        /* 9. Exceptions */
        "py-try-except-flow": diagram(
            "Exception Control Flow — else Runs Only on Success, finally Always Runs",
            240,
            () => [
                card2(20, 76, 124, 56, "try:", "float(raw)", "b"),
                arr(144, 90, 218, 60, "g"),
                mid(176, 54, "OK", "g", 9.8),
                card2(222, 30, 150, 52, "else:", "validate > 0", "g"),
                arr(372, 56, 456, 94, "g"),

                arr(144, 118, 218, 146, "r"),
                mid(176, 156, "Error", "r", 9.8),
                card2(222, 118, 150, 52, "except ValueError:", "handle or chain", "r"),
                arr(372, 144, 456, 112, "r"),

                card2(460, 76, 236, 56, "finally: (always runs)", "release resources, no return!", "a"),
            ].join(""),
            "Keep try: narrow, put success-only follow-up in else:, and reserve finally: for cleanup.",
            "b"
        ),

        /* 10. Files, pathlib, Context Managers and JSON/CSV */
        "py-path-io-pipeline": diagram(
            "Safe File I/O Pipeline — Path + with open + UTF-8 + Atomic Replace",
            225,
            () => [
                card2(20, 58, 140, 62, "pathlib.Path", 'Path("data")/"a.json"', "b"),
                arr(160, 89, 198, 89, "a"),
                card2(202, 58, 156, 62, "with open(...)", 'encoding="utf-8"', "a"),
                arr(358, 89, 396, 89, "p"),
                card2(400, 58, 134, 62, "json / csv", "dump / writerows", "p"),
                arr(534, 89, 572, 89, "g"),
                card2(576, 58, 124, 62, "auto close()", "+ os.replace()", "g"),
            ].join(""),
            "with open() guarantees closing on errors; write to temp + os.replace() for crash safety.",
            "g"
        ),

        /* 11. Classes, Instances and Inheritance */
        "py-class-instance-dict": diagram(
            "Instance vs Class Lookup — Data Lives on Each Instance, Methods Live Once on the Class",
            245,
            () => [
                panel(20, 24, 210, 156, "e1 (Expense instance)", "a"),
                card(36, 64, 178, 30, 'name: "Coffee"', "a", 10),
                card(36, 102, 178, 30, "amount: 4.50", "a", 10),
                mid(125, 156, "e1.__dict__ (per instance)", "a"),

                arr(230, 102, 286, 102, "b"),
                mid(258, 90, "__class__", "b", 9.4),

                panel(290, 24, 224, 156, "Expense (class object)", "b"),
                card(306, 64, 192, 30, 'currency: "USD"', "b", 10),
                card(306, 102, 192, 30, "summary(self): <fn>", "p", 10),
                mid(402, 156, "Expense.__dict__ (shared)", "b"),

                arr(514, 102, 558, 102, "s"),
                card2(562, 68, 138, 66, "object", "base class", "s"),
            ].join(""),
            "Put mutable attributes in __init__ (on self), never as shared class attributes.",
            "b"
        ),

        /* 12. Dataclasses, Enums and Named Tuples */
        "py-dataclass-enum-choice": diagram(
            "Choosing a Data Container — Enum, NamedTuple, or @dataclass",
            245,
            () => [
                card2(20, 74, 148, 56, "Need a data type?", "pick by shape", "b"),
                arr(168, 86, 232, 48, "p"),
                card2(236, 20, 196, 50, "Closed set of choices?", "StrEnum / Enum", "p"),
                arr(432, 45, 496, 45, "g"),
                card(500, 24, 200, 42, "class Category(StrEnum)", "g", 10),

                arr(168, 102, 232, 102, "a"),
                card2(236, 78, 196, 50, "Tiny unpackable tuple?", "NamedTuple", "a"),
                arr(432, 103, 496, 103, "g"),
                card(500, 82, 200, 42, "class Row(NamedTuple)", "g", 10),

                arr(168, 118, 232, 156, "b"),
                card2(236, 136, 196, 50, "Rich domain record?", "@dataclass", "b"),
                arr(432, 161, 496, 161, "g"),
                card(500, 140, 200, 42, "@dataclass(frozen, slots)", "g", 10),
            ].join(""),
            "Use @dataclass(frozen=True, slots=True) for value objects and StrEnum for fixed labels.",
            "g"
        ),

        /* 13. Modules, Packages, Virtual Environments and pip */
        "py-module-venv-layout": diagram(
            "Modern Python Project Layout — Isolated .venv Beside src/ Package & pyproject.toml",
            245,
            () => [
                panel(20, 20, 680, 164, "spendbook/ (project root)", "b"),
                card2(40, 62, 186, 56, "pyproject.toml", "deps, metadata, tools", "p"),
                card2(254, 62, 204, 56, "src/spendbook/", "__init__.py, cli.py", "g"),
                card2(486, 62, 194, 56, ".venv/ (gitignored)", "isolated site-packages", "a"),
                pill(40, 136, 290, 30, "python3 -m spendbook.cli", "g"),
                pill(354, 136, 326, 30, "if __name__ == '__main__':", "b"),
            ].join(""),
            "One .venv per project + pyproject.toml + src/ layout prevents import and version conflicts.",
            "p"
        ),

        /* 14. Standard Library Essentials */
        "py-stdlib-toolbox": diagram(
            "Standard Library Toolbox — Reach for Built-In Modules Before PyPI",
            245,
            () => [
                card2(24, 24, 210, 68, "collections", "Counter, defaultdict, deque", "b"),
                card2(255, 24, 210, 68, "datetime + zoneinfo", "UTC storage, IANA zones", "g"),
                card2(486, 24, 210, 68, "re (raw strings)", 'r"\\$\\d+\\.\\d{2}"', "p"),
                card2(24, 110, 210, 68, "sqlite3", "embedded SQL with ? params", "a"),
                card2(255, 110, 210, 68, "argparse & logging", "CLI flags & lazy %s logs", "b"),
                card2(486, 110, 210, 68, "subprocess.run", "arg list, shell=False", "g"),
            ].join(""),
            "Python's stdlib covers counting, timezones, regex, SQLite, CLIs, logging and subprocesses.",
            "b"
        ),

        /* 15. Reading Tracebacks, Debugging and Testing Basics */
        "py-traceback-anatomy": diagram(
            "Reading a Traceback Bottom-Up — Start at the Exception Line, Climb to Your Code",
            245,
            () => [
                card(40, 20, 440, 34, "Frame 1: cli.py:12 in main()  -> run_report()", "s", 10.2),
                card(40, 62, 440, 34, "Frame 2: report.py:28 in total()  -> row['amt']", "a", 10.2),
                card(40, 104, 440, 34, "Frame 3: (library frame, if any)", "s", 10.2),
                card(40, 146, 440, 36, "KeyError: 'amt'  <-- 1. READ THIS LINE FIRST", "r", 10.6),
                arr(520, 164, 520, 82, "a"),
                note(536, 128, "2. Climb up to", "a"),
                note(536, 144, "your own code", "a"),
                note(536, 164, "3. Fix & add", "g"),
                note(536, 180, "a pytest test", "g"),
            ].join(""),
            "Read tracebacks bottom-up, inspect with breakpoint() or f'{x=}', and lock fixes with pytest.",
            "r"
        ),

        /* 16. The Data Model: Special (Dunder) Methods */
        "py-dunder-dispatch": diagram(
            "Data Model Dispatch — Syntax Calls Dunders on the Class, Falling Back on NotImplemented",
            235,
            () => [
                card2(20, 64, 128, 56, "a + b", "Python syntax", "b"),
                arr(148, 92, 186, 92, "a"),
                card2(190, 64, 174, 56, "type(a).__add__(a, b)", "checked on class", "a"),
                arr(364, 78, 428, 48, "g"),
                mid(394, 46, "result", "g", 9.6),
                card(432, 26, 264, 44, "Return value (e.g. Money(1725))", "g", 10.2),
                arr(364, 106, 428, 134, "p"),
                mid(396, 142, "NotImplemented", "p", 9.4),
                card2(432, 108, 264, 52, "type(b).__radd__(b, a)", "else raise TypeError", "p"),
            ].join(""),
            "Return NotImplemented (never raise TypeError) from binary dunders so reflected ops work.",
            "p"
        ),

        /* 17. Iterators, Generators and itertools */
        "py-generator-pipeline": diagram(
            "Lazy Generator Pipeline — One Item Flows Through Each Stage in O(1) RAM",
            230,
            () => [
                card2(20, 62, 136, 58, "open(file)", "yields 1 line", "b"),
                arr(156, 91, 194, 91, "a"),
                card2(198, 62, 136, 58, "parse()", "yields Entry", "p"),
                arr(334, 91, 372, 91, "a"),
                card2(376, 62, 136, 58, "filter(>=10)", "yields match", "a"),
                arr(512, 91, 550, 91, "g"),
                card2(554, 62, 146, 58, "sum() / islice()", "pulls via next()", "g"),
                mid(360, 148, "Pull-driven: upstream pauses at yield until downstream calls next()", "g"),
            ].join(""),
            "Chained generators process multi-GB streams in O(1) memory; use itertools for C-speed steps.",
            "g"
        ),

        /* 18. Decorators and functools */
        "py-decorator-wrap": diagram(
            "Decorator Wrapping — @audit Replaces the Function Name While @wraps Preserves Metadata",
            235,
            () => [
                card2(20, 74, 132, 54, "format_entry()", "caller invokes", "b"),
                arr(152, 101, 190, 101, "a"),
                panel(194, 24, 344, 152, "wrapper(*args, **kwargs)  [@wraps(fn)]", "a"),
                card(212, 62, 114, 34, "before hook", "p", 10),
                arr(326, 79, 362, 79, "a"),
                card(366, 62, 154, 34, "original fn(*a)", "g", 10),
                arr(443, 96, 443, 122, "g"),
                card(212, 126, 308, 34, "after hook -> return '[audited] ...'", "a", 10),
                arr(538, 101, 574, 101, "g"),
                card2(578, 74, 122, 54, "Result", "__name__ kept", "g"),
            ].join(""),
            "@dec runs at definition time; always apply @functools.wraps(fn) inside your wrapper.",
            "a"
        ),

        /* 19. Context Managers and contextlib */
        "py-context-manager-lifecycle": diagram(
            "Context Manager Lifecycle — __exit__ Always Runs on Normal Exit or Exception",
            235,
            () => [
                card2(20, 68, 140, 58, "with tx(ledger):", "enter block", "b"),
                arr(160, 97, 198, 97, "a"),
                card2(202, 68, 132, 58, "__enter__()", "save snapshot", "a"),
                arr(334, 97, 372, 97, "p"),
                card2(376, 68, 132, 58, "with body", "OK or raise", "p"),
                arr(508, 97, 546, 97, "g"),
                card2(550, 68, 150, 58, "__exit__(t,v,tb)", "commit / rollback", "g"),
                mid(360, 152, "Return True from __exit__ to suppress exc; False/None re-raises it.", "a"),
            ].join(""),
            "Always wrap yield in try/finally inside @contextmanager so exceptions still run cleanup.",
            "g"
        ),

        /* 20. Attribute Lookup, Properties, Descriptors and __slots__ */
        "py-attr-lookup-chain": diagram(
            "Attribute Lookup Priority — Data Descriptors Beat obj.__dict__, Which Beats Methods",
            235,
            () => [
                card2(14, 66, 98, 58, "obj.attr", "lookup start", "b"),
                arr(112, 95, 138, 95, "a"),
                card2(142, 66, 126, 58, "1. Data Desc", "__get__+__set__", "a"),
                arr(268, 95, 294, 95, "g"),
                card2(298, 66, 118, 58, "2. obj.__dict__", "instance attrs", "g"),
                arr(416, 95, 442, 95, "p"),
                card2(446, 66, 118, 58, "3. Non-Data", "methods/class", "p"),
                arr(564, 95, 590, 95, "s"),
                card2(594, 66, 112, 58, "4. __getattr__", "fallback", "s"),
                mid(360, 152, "@property is a data descriptor; plain methods are non-data descriptors.", "a"),
            ].join(""),
            "Descriptors power @property, methods and __slots__; __slots__ drops per-instance __dict__.",
            "a"
        ),

        /* 21. MRO, ABCs, Protocols and Class Creation */
        "py-diamond-mro": diagram(
            "Diamond Inheritance & C3 MRO — super() Visits Each Class Exactly Once",
            250,
            () => [
                card(298, 18, 124, 34, "A (base)", "g"),
                card(162, 74, 124, 34, "B(A)", "b"),
                card(434, 74, 124, 34, "C(A)", "p"),
                card(298, 130, 124, 34, "D(B, C)", "a"),
                arr(224, 74, 324, 52, "b"),
                arr(496, 74, 396, 52, "p"),
                arr(336, 130, 248, 108, "a"),
                arr(384, 130, 472, 108, "a"),
                pill(90, 174, 540, 24, "MRO: D  ->  B  ->  C  ->  A  ->  object", "a", 10.2),
            ].join(""),
            "Use cooperative super() for diamond MRO, Protocol for duck typing, and __init_subclass__ first.",
            "p"
        ),

        /* 22. Type Hints, Generics and Static Type Checking */
        "py-type-checking-flow": diagram(
            "Static Type Checking vs Runtime — Checkers Catch Bugs Before CPython Runs",
            235,
            () => [
                card2(24, 74, 160, 58, "spendbook.py", "def f[T](x: T) -> T", "b"),
                arr(184, 88, 266, 58, "g"),
                card2(270, 28, 194, 56, "mypy / pyright", "static analysis (CI)", "g"),
                arr(464, 56, 526, 56, "g"),
                card(530, 36, 166, 40, "Catches None/types", "g", 10),

                arr(184, 118, 266, 146, "a"),
                card2(270, 116, 194, 56, "CPython Runtime", "ignores hints (PEP 649)", "a"),
                arr(464, 144, 526, 144, "p"),
                card(530, 124, 166, 40, "Zero runtime check", "p", 10),
            ].join(""),
            "Type hints are checked statically; validate untrusted runtime input explicitly at boundaries.",
            "g"
        ),

        /* 23. Concurrency Models, the GIL, Threads and Pools */
        "py-gil-io-vs-cpu": diagram(
            "GIL Behaviour — I/O Threads Overlap While Waiting; CPU Threads Take Turns on One Core",
            245,
            () => [
                panel(18, 18, 332, 164, "I/O-Bound Threads (GIL Released)", "g"),
                note(32, 78, "T1", "b"),
                card(60, 60, 74, 26, "py", "a", 9.6),
                card(138, 60, 120, 26, "socket wait", "s", 9.6),
                card(262, 60, 72, 26, "py", "g", 9.6),
                note(32, 122, "T2", "b"),
                card(60, 104, 74, 26, "wait", "s", 9.6),
                card(138, 104, 120, 26, "runs py + I/O", "g", 9.6),
                card(262, 104, 72, 26, "done", "g", 9.6),
                mid(184, 160, "Both finish in ~1x wait time", "g"),

                panel(370, 18, 332, 164, "CPU-Bound Threads (GIL Contention)", "r"),
                note(384, 78, "T1", "b"),
                card(412, 60, 90, 26, "holds GIL", "a", 9.6),
                card(506, 60, 90, 26, "blocked", "r", 9.6),
                card(600, 60, 86, 26, "holds GIL", "a", 9.6),
                note(384, 122, "T2", "b"),
                card(412, 104, 90, 26, "blocked", "r", 9.6),
                card(506, 104, 90, 26, "holds GIL", "a", 9.6),
                card(600, 104, 86, 26, "blocked", "r", 9.6),
                mid(536, 160, "Only 1 core active -> use processes/3.15t", "r"),
            ].join(""),
            "Threads overlap blocking I/O well; always protect shared writes with Lock or Queue.",
            "a"
        ),

        /* 24. asyncio */
        "py-asyncio-loop": diagram(
            "asyncio Event Loop — One Thread Multiplexes Thousands of Tasks at await Points",
            245,
            () => [
                card2(24, 68, 180, 68, "Event Loop", "1 OS thread (epoll)", "a"),
                arr(204, 82, 286, 46, "g"),
                card2(290, 22, 196, 44, "Task A: fetch Coffee", "paused at await", "b"),
                arr(204, 102, 286, 102, "a"),
                card2(290, 80, 196, 44, "Task B: fetch Lunch", "running now", "g"),
                arr(204, 122, 286, 158, "p"),
                card2(290, 138, 196, 44, "Task C: query DB", "paused at await", "p"),

                arr(486, 44, 540, 86, "b", "4 3"),
                arr(486, 102, 540, 102, "g"),
                arr(486, 160, 540, 118, "p", "4 3"),
                card2(544, 68, 154, 68, "TaskGroup", "structured join", "g"),
            ].join(""),
            "Never call blocking I/O or heavy CPU inside async def — offload with asyncio.to_thread().",
            "g"
        ),

        /* 25. Multiprocessing, Free Threading and Subinterpreters */
        "py-parallel-models": diagram(
            "Multi-Core Python Models — Isolation vs Sharing Trade-Off",
            245,
            () => [
                panel(18, 20, 214, 162, "multiprocessing", "b"),
                card(36, 62, 178, 30, "N OS Processes", "b", 10),
                card(36, 100, 178, 30, "Own GIL & Heap", "a", 10),
                mid(125, 156, "Highest isolation, pickle IPC", "b", 9.4),

                panel(253, 20, 214, 162, "Subinterpreters (3.14+)", "p"),
                card(271, 62, 178, 30, "1 Process, N Interpreters", "p", 10),
                card(271, 100, 178, 30, "Per-Interpreter GIL", "a", 10),
                mid(360, 156, "Lighter than processes", "p", 9.4),

                panel(488, 20, 214, 162, "Free-Threaded (3.14+/15t)", "g"),
                card(506, 62, 178, 30, "1 Process, N Threads", "g", 10),
                card(506, 100, 178, 30, "No GIL, Shared Heap", "g", 10),
                mid(595, 156, "Zero-copy, needs locks", "g", 9.4),
            ].join(""),
            "All three saturate multiple CPU cores; pick based on isolation and C-extension support.",
            "g"
        ),

        /* 26. CPython Internals, Reference Counting and GC */
        "py-refcount-gc": diagram(
            "CPython Memory Reclamation — Immediate Refcounting + Cyclic Garbage Collector",
            240,
            () => [
                panel(18, 20, 330, 160, "Normal Objects: Refcount -> 0", "g"),
                card2(36, 62, 118, 46, "items = [4.5]", "ob_refcnt = 1", "b"),
                arr(154, 85, 198, 85, "g"),
                card2(202, 62, 128, 46, "del items", "rc=0 -> freed NOW", "g"),
                mid(183, 142, "Deterministic, zero GC pause", "g"),

                panel(372, 20, 330, 160, "Reference Cycles: Cyclic GC", "p"),
                card2(390, 62, 92, 46, "node A", "rc = 1", "a"),
                card2(506, 62, 92, 46, "node B", "rc = 1", "a"),
                arr(482, 76, 504, 76, "r"),
                arr(506, 94, 484, 94, "r"),
                card(612, 66, 76, 38, "GC sweeps", "p", 9.6),
                mid(537, 142, "3.14+ incremental GC cuts pause spikes", "p"),
            ].join(""),
            "Refcounting frees most objects instantly; cyclic GC handles cycles; use with for files.",
            "p"
        ),

        /* 27. The Import System, Lazy Imports and Modern Packaging */
        "py-import-lifecycle": diagram(
            "Import Resolution — sys.modules Cache First, Then Finders & Loaders (or 3.15 Lazy)",
            240,
            () => [
                card2(20, 74, 134, 56, "import json", "or lazy import", "b"),
                arr(154, 102, 194, 102, "a"),
                card2(198, 74, 146, 56, "In sys.modules?", "dict cache check", "a"),
                arr(344, 88, 412, 56, "g"),
                mid(378, 52, "Hit", "g", 9.8),
                card(416, 34, 282, 44, "Return cached module immediately", "g", 10.2),

                arr(344, 116, 412, 146, "p"),
                mid(378, 154, "Miss", "p", 9.8),
                card2(416, 116, 282, 56, "meta_path Finder -> Loader", "cache first, then exec body", "p"),
            ].join(""),
            "Caching in sys.modules before exec prevents infinite loops; 3.15 lazy import defers misses.",
            "a"
        ),

        /* 28. Testing at Scale, Profiling and Performance */
        "py-perf-ladder": diagram(
            "Performance Optimisation Ladder — Profile First, Fix Algorithms Before Native Code",
            225,
            () => [
                card2(20, 48, 150, 88, "1. Measure", "Tachyon & tracemalloc", "b"),
                arr(170, 92, 198, 92, "a"),
                card2(202, 48, 154, 88, "2. Algorithm", "set O(1) vs list O(N)", "g"),
                arr(356, 92, 384, 92, "a"),
                card2(388, 48, 148, 88, "3. Python C-Core", "sum, join, __slots__", "a"),
                arr(536, 92, 564, 92, "p"),
                card2(568, 48, 134, 88, "4. Native", "NumPy / C / Rust", "p"),
            ].join(""),
            "80% of Python speedups come from steps 1 and 2 — never optimise blind.",
            "g"
        ),

        /* 29. Security Pitfalls and Modern Python (3.10-3.15) */
        "py-security-traps": diagram(
            "Safe vs Unsafe Python Patterns — Never Trust External Data with Code-Executing APIs",
            250,
            () => [
                panel(18, 18, 316, 174, "Unsafe with Untrusted Input", "r"),
                card(34, 54, 284, 24, "eval(s) / pickle.loads(b)", "r", 10),
                card(34, 84, 284, 24, 'subprocess.run(cmd, shell=True)', "r", 10),
                card(34, 114, 284, 24, 'f"SELECT * WHERE id={uid}"', "r", 10),
                card(34, 144, 284, 24, "random.randint() for tokens", "r", 10),

                arr(336, 66, 382, 66, "g"),
                arr(336, 96, 382, 96, "g"),
                arr(336, 126, 382, 126, "g"),
                arr(336, 156, 382, 156, "g"),

                panel(386, 18, 316, 174, "Safe Standard-Library Alternative", "g"),
                card(402, 54, 284, 24, "ast.literal_eval(s) / json.loads(b)", "g", 10),
                card(402, 84, 284, 24, 'subprocess.run(["grep", term])', "g", 10),
                card(402, 114, 284, 24, 'execute("... WHERE id=?", (uid,))', "g", 10),
                card(402, 144, 284, 24, "secrets.token_hex() + compare_digest", "g", 10),
            ].join(""),
            "Replace eval, pickle, shell=True, string SQL and random with safe stdlib APIs or t-strings.",
            "g"
        ),
    };

    const mount = () => {
        document.querySelectorAll("[data-cs-diagram]").forEach((el) => {
            const d = DIAGRAMS[el.dataset.csDiagram];
            if (!d || el.dataset.csMounted) return;
            el.dataset.csMounted = "1";
            el.innerHTML = `<div class="cs-diagram-title">${esc(d.title)}</div><div class="cs-diagram-stage">${d.render()}</div>`;
        });
    };
    if (typeof module !== "undefined" && module.exports) module.exports = DIAGRAMS;
    if (typeof window !== "undefined") window.CS_DIAGRAMS = DIAGRAMS;
    if (typeof document !== "undefined") {
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
        else mount();
    }
})();
