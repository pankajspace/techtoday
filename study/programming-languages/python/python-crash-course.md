<!--
Source: python-crash-course.html
Title: Python Crash Course | TechToday
Description: Python crash course in 30 topics: Basic covers values, collections, functions, exceptions, files, classes, modules, stdlib and debugging; Advanced covers the data model, generators, decorators, descriptors, MRO, type hints, GIL, asyncio, free threading, CPython internals, packaging, testing, profiling, security and a full cheat sheet.
Theme-color: #0b0d10
Stylesheets: python-study.css, ../../../site-header.css
Scripts: python-crash-diagrams.js, python-crash-viz.js, python-study.js
Back-href: ../programming-languages.html
Back-label: Programming Languages
Footer: Python Crash Course
-->

Navigation: [TechToday](../../../index.html) · [← Programming Languages](../programming-languages.html)

<a id="python-crash-course"></a>

# Python Crash Course

Updated on 31 Dec 2026

Python is a readable, dynamically typed, general-purpose language with a rich standard library, used for web backends, data pipelines, automation, CLI tools and AI. This crash course covers the **whole subject quickly** in **30 topics** (15 Basic, 15 Advanced) using one running example — **Spendbook**, a small expense tracker — so you see how every piece fits together before deciding where to go deeper in the [full Python Course](python-course.html). Expand any topic, solution or animation to explore step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [Python in One Picture](#1-python-in-one-picture)
2. [Names, Objects, Identity and Mutability](#2-names-objects-mutability)
3. [Numbers, Strings, f-strings and Bytes](#3-numbers-strings-bytes)
4. [Conditions, Truthiness, Loops and match/case](#4-control-flow-and-loops)
5. [Lists, Tuples, Slicing and Unpacking](#5-lists-and-tuples)
6. [Dictionaries, Sets and Hashability](#6-dicts-and-sets)
7. [Comprehensions and Generator Expressions](#7-comprehensions)
8. [Functions, Arguments and LEGB Scope](#8-functions-and-scope)
9. [Exceptions: try, except, else, finally and raise](#9-exceptions)
10. [Files, pathlib, Context Managers and JSON/CSV](#10-files-paths-and-formats)
11. [Classes, Instances and Inheritance](#11-classes-and-objects)
12. [Dataclasses, Enums and Named Tuples](#12-dataclasses-and-enums)
13. [Modules, Packages, Virtual Environments and pip](#13-modules-packages-venv)
14. [Standard Library Essentials](#14-stdlib-essentials)
15. [Reading Tracebacks, Debugging and Testing Basics](#15-tracebacks-and-debugging)

**Advanced**

16. [The Data Model: Special (Dunder) Methods](#16-data-model-dunders)
17. [Iterators, Generators and itertools](#17-iterators-and-generators)
18. [Decorators and functools](#18-decorators-and-functools)
19. [Context Managers and contextlib](#19-context-managers)
20. [Attribute Lookup, Properties, Descriptors and `__slots__`](#20-attributes-properties-descriptors)
21. [MRO, ABCs, Protocols and Class Creation](#21-mro-abcs-metaclasses)
22. [Type Hints, Generics and Static Type Checking](#22-type-hints-and-generics)
23. [Concurrency Models, the GIL, Threads and Pools](#23-gil-threads-and-pools)
24. [asyncio: Event Loop, Coroutines and Structured Concurrency](#24-asyncio)
25. [Multiprocessing, Free Threading (No-GIL) and Subinterpreters](#25-free-threading-subinterpreters)
26. [CPython Internals: Bytecode, Frames, Reference Counting and GC](#26-memory-gc-and-cpython)
27. [The Import System, Lazy Imports and Modern Packaging](#27-import-system-and-packaging)
28. [Testing at Scale, Profiling and Performance](#28-testing-profiling-performance)
29. [Security Pitfalls and Modern Python (3.10–3.15)](#29-security-and-python-versions)
30. [Cheat Sheet](#30-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday foundation: how Python executes code, stores objects, works with built-in collections, structures functions and classes, handles files and errors, and uses the standard library.

<a id="unit-1"></a>

## Unit 1 — The Mental Model & Core Values

Everything in Python starts from one picture: source code compiles to bytecode for the CPython virtual machine, and every variable is a name pointing to a typed object on the heap.

---

<a id="1-python-in-one-picture"></a>

## 1. Python in One Picture

### Theory

- **Current Release** `Python 3.15` <!-- great -->
- **Typing** `Dynamic, Strong` <!-- good -->
- **Execution** `Bytecode VM` <!-- ok -->

Python trades raw CPU speed for developer clarity and a "batteries-included" standard library. Instead of compiling straight to machine code, CPython (the reference interpreter) parses your `.py` file into an Abstract Syntax Tree (AST), compiles it into platform-independent **bytecode** (`.pyc`), and executes that bytecode in an evaluation loop.

1. **One mental model unlocks the language**: *everything is an object on the heap, and every variable is just a label pointing to an object.* Numbers, strings, functions, classes and modules are all objects with a type, a value and an identity (`id`).
2. **Dynamic and strong typing**: names have no fixed type (you can rebind `x = 1` then `x = "tea"`), but objects know their own type and refuse silent nonsense (`"5" + 2` raises `TypeError` instead of guessing).
3. **Indentation defines blocks**: 4 spaces per level replace `{ ... }`, so what you see is what runs.
4. **Version note**: this course teaches **Python 3.15** (current stable 3.15.3, released December 2026). All runnable snippets below were executed on **Python 3.12.16**, with Python 3.13–3.15 additions explicitly tagged where behaviour changed.

> **Diagram:** `py-one-picture` — Python in One Picture: source compiles to bytecode and drives heap objects through the CPython VM. `.py source` → `Parser & AST` → `Bytecode (.pyc)` → `CPython Eval Loop` ↔ `Heap Objects & Stdlib`.

> **Analogy** 🎬
>
> **Picture it — a kitchen following a printed recipe**
>
> Your `.py` source is the handwritten recipe, `.pyc` bytecode is the pre-chopped prep list cached in `__pycache__`, and the CPython VM is the chef executing one step at a time while reaching into the pantry (the heap and standard library) for ingredients.

> **Interactive animation:** `py-pipeline-viz`

```python
# First Spendbook script: sum a day's expenses
expenses = [("Coffee", 4.50), ("Lunch", 12.75), ("Bus", 2.25)]
total = sum(amount for _, amount in expenses)
print(f"Items: {len(expenses)}, Total: ${total:.2f}")  # Items: 3, Total: $19.50
```

- **Strength — High leverage.** Concise syntax, huge standard library and C-backed extensions let small scripts do serious work.
- **Weakness — Pure-Python CPU loops are slower than C/Rust.** Offload tight numeric loops to built-ins, C extensions or separate processes.

> **Warning**
>
> Python is **not** weakly typed: `"10" + 5` raises `TypeError`. Convert explicitly with `int("10") + 5`.

Go deeper: [How Python Runs Your Code](python-course.html#1-how-python-runs) in the full course.

### Questions

1. Predict what happens when a `.py` file is run twice without edits

```text
You run `python3 spendbook.py` once, then run it again immediately. Does CPython re-parse the source both times, and why does `__pycache__` appear only for imported modules?
```

#### 1. Script vs Imported Module Caching **O(1) startup skip**

CPython compiles the top-level script to bytecode in memory without writing a `.pyc` file, but caches bytecode in `__pycache__/<mod>.cpython-3xx.pyc` for every **imported** module whose source timestamp/hash matches.

```python
import sys

# Show the interpreter version and where compiled bytecode is cached
print(sys.version_info[:2])        # (3, 12)
print(sys.dont_write_bytecode)     # False
```

---

<a id="2-names-objects-mutability"></a>

## 2. Names, Objects, Identity and Mutability

### Theory

- **Assignment** `Rebinds name` <!-- great -->
- **Equality** `== value, is identity` <!-- good -->

In Python, variables are **not boxes** that hold bytes; they are **sticky notes (references)** attached to objects in memory. Understanding this one rule prevents 90% of beginner bugs with shared lists and function arguments.

1. **Assignment never copies**: `b = a` makes `b` point to the exact same object as `a`. Both share the same `id()`.
2. **Immutable vs mutable**: `int`, `float`, `str`, `bytes`, `tuple`, `frozenset` (and Python 3.15's `frozendict`) cannot change in place—operations create a new object. `list`, `dict`, `set` and most custom objects can mutate in place, so every name pointing to them sees the change.
3. **`==` vs `is`**: `==` compares **values** (`[1, 2] == [1, 2]` is `True`), whereas `is` compares **object identity** (`id(a) == id(b)`). Use `is` only for singletons (`is None`, `is True`, `is False`).
4. **Shallow vs deep copy**: `list.copy()` or `copy.copy()` duplicates only the outer container; nested mutable items are still shared. Use `copy.deepcopy()` when you need an independent copy all the way down.

> **Diagram:** `py-names-objects` — Aliasing vs Rebinding: mutating a shared list updates both names, while rebinding moves one sticky note. `a, b -> [4.5, 12.75]` → `b.append(2.25)` updates both; `b = []` detaches `b`.

> **Interactive animation:** `py-aliasing-viz`

```python
# Aliasing vs shallow copy on Spendbook tags
tags_a = ["food", "travel"]
tags_b = tags_a              # alias: same list object
tags_b.append("coffee")
print(tags_a)                # ['food', 'travel', 'coffee']
print(tags_a is tags_b)      # True

tags_c = tags_a.copy()       # new outer list
print(tags_a == tags_c, tags_a is tags_c)  # True False
```

- **Strength — Cheap passing.** Calling a function passes object references in `O(1)`, never copying large lists or dicts.
- **Weakness — Accidental aliasing.** Mutating a list or dict passed into a function mutates the caller's object too.

> **Warning**
>
> Never write `if x is 1000:` or `if name is "tea":`. CPython caches small integers (`-5` to `256`) and some interned strings as an implementation detail—relying on `is` for value equality breaks unpredictably.

Go deeper: [Names, Objects and Assignment](python-course.html#2-names-and-objects) in the full course.

### Questions

1. Fix the shared-row bug when creating a 2×3 weekly budget grid

```text
A developer writes `grid = [[0] * 3] * 2` and sets `grid[0][0] = 50`. Why does `grid[1][0]` also become `50`, and how do you fix it?
```

#### 1. Shared Inner List Reference **Buggy**

Multiplying a list of lists repeats the **same** inner list reference twice, so mutating row 0 mutates row 1.

```python
grid = [[0] * 3] * 2
grid[0][0] = 50
print(grid)  # [[50, 0, 0], [50, 0, 0]]
```

#### 2. Independent Rows via Comprehension **O(R * C), Safe**

A list comprehension evaluates `[0] * 3` fresh on each iteration, creating distinct row objects.

```python
grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 50
print(grid)  # [[50, 0, 0], [0, 0, 0]]
```

---

<a id="3-numbers-strings-bytes"></a>

## 3. Numbers, Strings, f-strings and Bytes

### Theory

- **`int`** `Arbitrary precision` <!-- great -->
- **`float`** `64-bit IEEE 754` <!-- ok -->
- **`str`** `Immutable Unicode` <!-- great -->

Python separates **exact integers**, **binary floating-point numbers**, **Unicode text (`str`)**, and **raw binary data (`bytes`)**. Keeping those four boundaries crisp eliminates precision bugs and encoding crashes.

1. **Numbers**: `int` never overflows (limited only by RAM). `/` always returns `float`, `//` is floor division, `**` is exponentiation. Binary `float` cannot represent `0.1` exactly (`0.1 + 0.2 == 0.30000000000000004`); use `decimal.Decimal("0.10")` (or integer cents) for money in Spendbook.
2. **Strings (`str`)**: immutable sequences of Unicode code points. Prefer **f-strings** (`f"{label:<10} ${amount:>6.2f}"`) for formatting, and `"".join(parts)` instead of `+` inside a loop (`O(N)` vs `O(N^2)`).
3. **`str` vs `bytes`**: `str` is text for humans; `bytes` (`b"..."`) is raw octets for disks and sockets. Always convert at program boundaries: `text.encode("utf-8")` → `bytes`, and `raw.decode("utf-8")` → `str`.
4. **Python 3.15 UTF-8 default (PEP 686)**: `open()` without `encoding=` now defaults to UTF-8 everywhere, regardless of OS locale. Still pass `encoding="utf-8"` explicitly if your code must support older Pythons.

> **Diagram:** `py-str-bytes-boundary` — Text-to-Bytes Boundary: decode bytes to str on input, work in Unicode, encode back to UTF-8 on output. `bytes (UTF-8)` — `.decode("utf-8")` → `str (Unicode)` — `.encode("utf-8")` → `bytes (UTF-8)`.

> **Interactive animation:** `py-decimal-vs-float-viz`

```python
from decimal import Decimal

# Money math: binary float vs exact Decimal
print(0.1 + 0.2)                                  # 0.30000000000000004
print(Decimal("0.10") + Decimal("0.20"))          # 0.30

# Unicode str <-> UTF-8 bytes
note = "Café €4.50"
raw = note.encode("utf-8")
print(len(note), len(raw))                        # 10 13
print(raw.decode("utf-8"))                        # Café €4.50
```

- **Strength — No integer overflow and clean Unicode.** Arbitrary-precision ints and native Unicode strings avoid whole classes of C bugs.
- **Weakness — Float surprises in finance.** Using `float` for currency or equality checks (`a == b`) silently drifts; use `Decimal` or `math.isclose()`.

> **Warning**
>
> Never construct `Decimal(0.1)` from a `float`—that captures the binary rounding error (`Decimal('0.10000000000000000555...')`). Always pass a string: `Decimal("0.1")`.

Go deeper: [Numbers and Arithmetic](python-course.html#3-numbers) and [Text, Unicode and Bytes](python-course.html#25-unicode-bytes) in the full course.

### Questions

1. Format an aligned Spendbook receipt line with exact currency totals

```text
Given items `[("Coffee", "4.50"), ("Bagel", "3.25")]`, compute the exact total using `Decimal` and print each row aligned to 10 characters with 2 decimal places.
```

#### 1. Exact Decimal Accumulation + f-string Alignment **O(N) time**

Convert string prices directly to `Decimal`, accumulate with `sum(..., Decimal("0"))`, and format with f-string alignment specifiers (`<10` left, `>6.2f` right).

```python
from decimal import Decimal

items = [("Coffee", "4.50"), ("Bagel", "3.25")]
total = sum((Decimal(p) for _, p in items), Decimal("0"))
for name, price in items:
    print(f"{name:<10} ${Decimal(price):>6.2f}")
# Coffee     $  4.50
# Bagel      $  3.25
print(f"{'TOTAL':<10} ${total:>6.2f}")
# TOTAL      $  7.75
```

---

<a id="4-control-flow-and-loops"></a>

## 4. Conditions, Truthiness, Loops and match/case

### Theory

- **Truthiness** `Empty = False` <!-- great -->
- **Loops** `for iterates items` <!-- good -->
- **`match/case`** `Structural (3.10+)` <!-- good -->

Python's control flow favours reading like prose: chained comparisons, truthy containers, direct iteration over items (not indices), and structural pattern matching for branching on data shapes.

1. **Truthiness**: `False`, `None`, numeric `0`/`0.0`, and any empty container (`""`, `[]`, `{}`, `set()`) are falsy; almost everything else is truthy. Check `if items:` instead of `if len(items) > 0:`, and `if x is None:` when `0` or `""` is a valid value.
2. **Chained comparisons & short-circuiting**: `0 < amount <= 100` evaluates `amount` once. `and` / `or` stop early and return one of their operands (`label = user_label or "Uncategorized"`).
3. **Idiomatic loops**: `for item in items:` iterates directly. Use `enumerate(items, start=1)` when you need indices, `zip(a, b, strict=True)` to pair sequences safely, and `range(start, stop, step)` for integer counts.
4. **Loop `else` and `match/case`**: a `for`/`while` `else:` block runs **only if the loop finished without hitting `break`** (great for search loops). `match subject:` (3.10+) unpacks tuples, dicts and objects by structure—not just value equality like C's `switch`.

> **Diagram:** `py-loop-else-flow` — Loop Control Flow: break jumps past else, while normal completion runs else. `for item in seq` → `break` (skips `else`) vs `exhausted` (runs `else`).

> **Interactive animation:** `py-control-flow-viz`

```python
# Structural pattern matching on Spendbook commands
def handle_command(cmd):
    match cmd.split():
        case ["add", category, amount]:
            return f"Logged {category}: ${float(amount):.2f}"
        case ["quit" | "exit"]:
            return "Goodbye"
        case _:
            return "Unknown command"


print(handle_command("add food 12.5"))  # Logged food: $12.50
print(handle_command("exit"))           # Goodbye
```

- **Strength — Readable iteration.** `enumerate`, `zip(..., strict=True)` and `match/case` eliminate manual index bookkeeping.
- **Weakness — `or` default pitfall.** `budget = user_budget or 100` treats `0` as missing; write `100 if user_budget is None else user_budget`.

> **Warning**
>
> Never mutate (remove/insert items from) a list while iterating over it with `for x in lst:`—indices shift and elements get skipped. Build a new list or iterate over a copy (`lst[:]`).

Go deeper: [Conditions, Truthiness and Comparisons](python-course.html#5-conditions) and [Structural Pattern Matching](python-course.html#30-pattern-matching) in the full course.

### Questions

1. Find the first expense above a budget threshold using `for ... else`

```text
Given `amounts = [4.50, 12.75, 65.00, 9.00]` and `limit = 50.0`, print the first over-limit item with its 1-based position, or `"All within budget"` if none exceed `limit`.
```

#### 1. `enumerate` + `for ... else` **O(N) time, O(1) space**

`enumerate(..., 1)` gives 1-based numbering without a manual counter, and `else:` runs only if no `break` occurred.

```python
def check_budget(amounts, limit):
    for pos, amt in enumerate(amounts, start=1):
        if amt > limit:
            return f"Alert at #{pos}: ${amt:.2f}"
    else:
        return "All within budget"


print(check_budget([4.50, 12.75, 65.00, 9.00], 50.0))  # Alert at #3: $65.00
print(check_budget([4.50, 12.75], 50.0))               # All within budget
```

---

<a id="unit-2"></a>

## Unit 2 — Built-in Collections

Python's four workhorse containers — `list`, `tuple`, `dict` and `set` — are implemented in C and power almost every Python program. Choosing the right one turns `O(N)` scans into `O(1)` lookups.

---

<a id="5-lists-and-tuples"></a>

## 5. Lists, Tuples, Slicing and Unpacking

### Theory

- **Index / Append** `O(1) amortised` <!-- great -->
- **Insert / Pop at 0** `O(N)` <!-- bad -->
- **Membership `in`** `O(N)` <!-- ok -->

A **`list`** is a mutable dynamic array of object pointers (CPython over-allocates capacity so `.append()` is amortised `O(1)`). A **`tuple`** is an immutable fixed-size sequence—smaller in memory, hashable if its elements are hashable, and ideal for fixed records like `(category, amount)`.

1. **Slicing `seq[start:stop:step]`**: returns a **new** shallow copy; `stop` is exclusive. Negative indices count from the end (`seq[-1]`), and `seq[::-1]` reverses a sequence.
2. **Unpacking**: `cat, amt = ("food", 12.5)` unpacks any iterable. Starred unpacking captures the middle or tail: `first, *middle, last = scores`.
3. **Sorting**: `lst.sort(key=..., reverse=...)` mutates in place and returns `None`; `sorted(iterable, key=...)` works on any iterable and returns a new list. Both use Timsort (`O(N log N)` worst case, stable).
4. **When not to use `list`**: for frequent pops from the left (a queue), use `collections.deque` (`O(1)` at both ends). For frequent membership checks (`x in seen`), use a `set`.

> **Diagram:** `py-list-vs-tuple` — List vs Tuple Memory: list holds a resizable pointer array with spare capacity; tuple is fixed and compact. `list -> [ptr0, ptr1, ptr2, spare]` vs `tuple -> [ptr0, ptr1]`.

> **Interactive animation:** `py-slicing-unpack-viz`

```python
# Unpacking, slicing, and sorting Spendbook entries
entries = [("Bus", 2.25), ("Lunch", 12.75), ("Coffee", 4.50)]
by_cost = sorted(entries, key=lambda e: e[1], reverse=True)
top, *rest = by_cost
print(top)               # ('Lunch', 12.75)
print(rest)              # [('Coffee', 4.5), ('Bus', 2.25)]
print(by_cost[:2])       # [('Lunch', 12.75), ('Coffee', 4.5)]
```

- **Strength — Fast random access & C-speed Timsort.** Indexing is `O(1)` and sorting is stable and adaptive.
- **Weakness — `pop(0)` shifts every remaining element.** Using a `list` as a FIFO queue degrades to `O(N^2)` over `N` pops.

> **Warning**
>
> A one-element tuple needs a trailing comma: `("food",)`. Without the comma, `("food")` is just the string `"food"`. Also never write `x = lst.sort()`—`.sort()` returns `None`!

Go deeper: [Lists](python-course.html#7-lists) and [Tuples and Unpacking](python-course.html#8-tuples) in the full course.

### Questions

1. Sort Spendbook expenses by category ascending, then amount descending

```text
Given `rows = [("food", 4.50), ("travel", 2.25), ("food", 12.75)]`, return a new list sorted alphabetically by category and highest amount first within each category.
```

#### 1. Tuple Key with Negated Numeric Field **O(N log N) time, O(N) space**

Python compares tuples element by element; negating the numeric field reverses only that tie-breaker in a single stable `sorted()` pass.

```python
rows = [("food", 4.50), ("travel", 2.25), ("food", 12.75)]
result = sorted(rows, key=lambda r: (r[0], -r[1]))
print(result)  # [('food', 12.75), ('food', 4.5), ('travel', 2.25)]
```

---

<a id="6-dicts-and-sets"></a>

## 6. Dictionaries, Sets and Hashability

### Theory

- **Lookup / Insert** `O(1) average` <!-- great -->
- **Order** `Insertion-ordered (dict)` <!-- great -->
- **Key Rule** `Must be hashable` <!-- ok -->

Both `dict` and `set` are open-addressing **hash tables** implemented in C. Since Python 3.7, `dict` is guaranteed to preserve insertion order while using a compact array layout that saves memory.

1. **Hashability rule**: a key (or set element) must implement `__hash__` and `__eq__` consistently—if `a == b`, then `hash(a) == hash(b)`. Immutable built-ins (`int`, `str`, `bytes`, `tuple` of hashables, `frozenset`) are hashable; mutable ones (`list`, `dict`, `set`) are unhashable (`TypeError`).
2. **Everyday `dict` idioms**: `d.get(k, default)` avoids `KeyError`; `d.setdefault(k, []).append(v)` (or `collections.defaultdict`) groups items; `d1 | d2` merges two dicts into a new dict (right-hand keys win).
3. **Sets**: `set` stores unique hashable items and supports set algebra—union (`|`), intersection (`&`), difference (`-`), and symmetric difference (`^`). Empty set is `set()`, because `{}` creates an empty `dict`.
4. **Immutable mappings**: `frozenset` is an immutable, hashable set; **Python 3.15 (PEP 814)** adds built-in **`frozendict`**—an immutable, hashable mapping (when its keys and values are hashable) ideal for config snapshots and cache keys.

> **Diagram:** `py-dict-hash-table` — Compact Dict Lookup: hash("food") indexes a sparse slot table that points into a dense entry array. `hash("food") & mask` → `indices[slot] = 1` → `entries[1] = ("food", 17.25)`.

> **Interactive animation:** `py-dict-set-viz`

```python
# Grouping Spendbook totals and comparing tag sets
totals = {"food": 17.25, "travel": 2.25}
totals["coffee"] = totals.get("coffee", 0.0) + 4.50
merged = totals | {"books": 15.00}
print(merged)                              # {'food': 17.25, 'travel': 2.25, 'coffee': 4.5, 'books': 15.0}

allowed = {"food", "travel", "books"}
used = {"food", "coffee"}
print(used - allowed)                      # {'coffee'}
```

- **Strength — Constant-time membership and grouping.** Checking `k in d` or `x in s` stays `O(1)` even with millions of entries.
- **Weakness — Higher memory overhead than sequences.** Each entry stores hash + key pointer (+ value pointer).

> **Warning**
>
> Never mutate an object's key attributes after putting it in a `dict` or `set`, and never add/delete keys from a `dict` while iterating over it (`RuntimeError: dictionary changed size during iteration`).

Go deeper: [Dictionaries](python-course.html#9-dictionaries) and [Hashing: How dict and set Work Inside](python-course.html#28-hashing) in the full course.

### Questions

1. Find duplicate categories across two Spendbook reports in `O(N + M)`

```text
Given `jan = ["food", "travel", "books"]` and `feb = ["travel", "coffee", "food"]`, return the categories present in both months.
```

#### 1. Set Intersection **O(N + M) time, O(N + M) space**

Converting both lists to sets replaces an `O(N * M)` nested loop with an `O(N + M)` hash intersection.

```python
jan = ["food", "travel", "books"]
feb = ["travel", "coffee", "food"]
common = sorted(set(jan) & set(feb))
print(common)  # ['food', 'travel']
```

---

<a id="7-comprehensions"></a>

## 7. Comprehensions and Generator Expressions

### Theory

- **List / Dict / Set Comp** `Eager, builds container` <!-- good -->
- **Generator Expr** `Lazy, O(1) memory` <!-- great -->

Comprehensions express "transform and filter an iterable into a new collection" in one readable expression, running slightly faster than manual `.append()` loops in CPython.

1. **Four forms**: list `[expr for x in it if cond]`, dict `{k: v for x in it}`, set `{expr for x in it}`, and **generator expression** `(expr for x in it)` which computes items lazily one at a time.
2. **Pass generator expressions straight to reductions**: `sum(e[1] for e in expenses)` computes the total in `O(1)` extra memory—no temporary list needed.
3. **Python 3.15 unpacking in comprehensions (PEP 798)**: you can now flatten directly with `[*group for group in groups]` or `{**d for d in dicts}` instead of nested `for` clauses.
4. **Readability rule**: stop at one or two clauses. If a comprehension has nested loops, complex conditions, or side effects (like `print()`), write a plain `for` loop instead.

> **Diagram:** `py-comp-vs-genexpr` — Eager List Comprehension vs Lazy Generator Expression: list allocates all items up front; generator yields one value per step. `[x*2 for x in data]` (RAM: O(N)) vs `(x*2 for x in data)` (RAM: O(1)).

> **Interactive animation:** `py-comp-gen-viz`

```python
# Eager list comprehension vs lazy generator expression
expenses = [("Coffee", 4.50), ("Lunch", 12.75), ("Bus", 2.25), ("Dinner", 24.00)]
big = [name for name, amt in expenses if amt >= 10.0]
print(big)                                         # ['Lunch', 'Dinner']

# Lazy sum: O(1) extra memory
over_ten_total = sum(amt for _, amt in expenses if amt >= 10.0)
print(over_ten_total)                              # 36.75

# Dict comprehension
price_map = {name.lower(): amt for name, amt in expenses}
print(price_map["coffee"])                         # 4.5
```

- **Strength — Concise and fast.** Expresses map + filter cleanly without boilerplate `result = []` + `.append()`.
- **Weakness — Easy to abuse.** Deeply nested comprehensions become write-only puzzles, and generator expressions can only be iterated **once**.

> **Warning**
>
> A generator expression exhausts on its first pass. Calling `sum(gen)` and then `max(gen)` on the same generator raises `ValueError: max() iterable argument is empty`.

Go deeper: [Comprehensions and Looping Idioms](python-course.html#11-comprehensions) in the full course.

### Questions

1. Invert a category-to-code mapping while filtering out empty codes

```text
Given `codes = {"food": "F1", "travel": "T1", "misc": ""}`, build a dictionary mapping non-empty codes back to their category names.
```

#### 1. Filtered Dict Comprehension **O(N) time, O(N) space**

Iterate over `.items()`, skip falsy codes with `if code`, and swap `code: cat`.

```python
codes = {"food": "F1", "travel": "T1", "misc": ""}
by_code = {code: cat for cat, code in codes.items() if code}
print(by_code)  # {'F1': 'food', 'T1': 'travel'}
```

---

<a id="unit-3"></a>

## Unit 3 — Functions, Errors and Files

With values and collections in hand, Unit 3 turns scripts into reusable building blocks: functions with clear signatures and scope rules, structured exception handling, and safe file/format I/O.

---

<a id="8-functions-and-scope"></a>

## 8. Functions, Arguments and LEGB Scope

### Theory

- **Scope Order** `L → E → G → B` <!-- great -->
- **Functions** `First-class objects` <!-- great -->

Functions are first-class objects in Python—you can assign them to variables, pass them as callbacks (like `key=`), and return them from other functions.

1. **Parameter kinds**: positional-or-keyword `(a, b=1)`, positional-only before `/`, keyword-only after `*`, variable positional `*args` (tuple), and variable keyword `**kwargs` (dict).
2. **LEGB name lookup**: when Python reads a name, it searches **L**ocal → **E**nclosing (outer functions) → **G**lobal (module) → **B**uilt-ins (`len`, `sum`). Assigning to a name inside a function makes it local unless declared `nonlocal` (enclosing) or `global` (module).
3. **Closures**: an inner function remembers variables from its enclosing function even after the outer function returns—stored in `__closure__` cells.
4. **The mutable default argument trap**: default values are evaluated **once at `def` time**, not on each call. Never write `def add_item(item, items=[]):`—use `items=None` and create a fresh list inside.

> **Diagram:** `py-legb-scope` — LEGB Lookup Chain: Python resolves a name from innermost Local scope outward to Built-ins. `Local` → `Enclosing` → `Global` → `Built-in` (else `NameError`).

> **Interactive animation:** `py-mutable-default-viz`

```python
# Closure + safe default argument + keyword-only parameter
def make_tax_calc(rate):
    def apply(amount, *, currency="USD"):
        return f"{currency} {amount * (1 + rate):.2f}"
    return apply


ny_tax = make_tax_calc(0.08)
print(ny_tax(10.0))                    # USD 10.80
print(ny_tax(10.0, currency="EUR"))    # EUR 10.80
```

- **Strength — Expressive APIs.** Keyword-only args (`*`) make call sites self-documenting and prevent swapped arguments.
- **Weakness — Late binding in closures.** Creating lambdas/closures inside a `for` loop captures the loop *variable*, not its current value—bind it with a default arg (`lambda x=i: x`).

> **Warning**
>
> Reading a global variable inside a function works, then assigning to it later in the same function raises `UnboundLocalError` because Python decides local vs global at compile time for the whole function body.

Go deeper: [Functions](python-course.html#12-functions) and [Scope and Namespaces](python-course.html#13-scope) in the full course.

### Questions

1. Fix a function whose default list leaks expenses across calls

```text
`def log_expense(item, ledger=[]): ledger.append(item); return ledger` shares one list across unrelated callers. Show the bug and the standard fix.
```

#### 1. Buggy Mutable Default vs `None` Sentinel **O(1) time**

Use `None` as the default (or Python 3.15's `sentinel` when `None` itself is a valid value) and allocate a fresh list inside the function body.

```python
def log_expense_safe(item, ledger=None):
    if ledger is None:
        ledger = []
    ledger.append(item)
    return ledger


print(log_expense_safe("Coffee"))  # ['Coffee']
print(log_expense_safe("Bus"))     # ['Bus']
```

---

<a id="9-exceptions"></a>

## 9. Exceptions: try, except, else, finally and raise

### Theory

- **Style** `EAFP (ask forgiveness)` <!-- great -->
- **Base Class** `Inherit Exception` <!-- good -->

Python uses exceptions for both runtime errors and normal control signals (like `StopIteration` at the end of a loop). Idiomatic Python prefers **EAFP** (*Easier to Ask for Forgiveness than Permission*): try the operation and catch the specific failure, rather than pre-checking every condition (**LBYL**).

1. **Four clauses of `try`**: `try:` runs the risky code; `except ValueError as exc:` catches specific errors; `else:` runs **only if `try` succeeded** (keeping the `try` block tiny); `finally:` **always** runs for cleanup (even on `return` or unhandled exceptions).
2. **Exception hierarchy**: `BaseException` splits into `SystemExit`, `KeyboardInterrupt` and `Exception`. Always catch `Exception` (or a narrower subclass), never bare `except:` which swallows `Ctrl-C`.
3. **Chaining & custom errors**: subclass `Exception` for domain errors (`class BudgetExceededError(Exception): pass`). Re-raise with context using `raise DomainError("bad row") from exc`.
4. **Modern additions**: `ExceptionGroup` + `except*` (3.11+) handle multiple concurrent failures (such as `asyncio.TaskGroup`). Python 3.14 (PEP 758) allows unbracketed `except ValueError, KeyError:` when not using `as`, and PEP 765 warns against `return`/`break` inside `finally`.

> **Diagram:** `py-try-except-flow` — Exception Control Flow: success takes try -> else -> finally; failure takes try -> except -> finally. `try` → (no error) `else` → `finally`; `try` → (error) `except` → `finally`.

> **Interactive animation:** `py-exceptions-viz`

```python
class InvalidAmountError(ValueError):
    pass


def parse_amount(raw):
    try:
        value = float(raw)
    except ValueError as exc:
        raise InvalidAmountError(f"Not a number: {raw!r}") from exc
    else:
        if value <= 0:
            raise InvalidAmountError("Amount must be positive")
        return value


print(parse_amount("12.50"))  # 12.5
try:
    parse_amount("abc")
except InvalidAmountError as err:
    print(f"Caught: {err}")   # Caught: Not a number: 'abc'
```

- **Strength — Keeps happy-path code clean.** Errors propagate up to the layer that knows how to handle or report them.
- **Weakness — Broad `except Exception:` hides bugs.** Catching too broadly turns typos (`NameError`, `AttributeError`) into silent failures.

> **Warning**
>
> Putting `return` inside a `finally:` block silently discards any active exception (Python 3.14 emits a `SyntaxWarning` for it). Reserve `finally` strictly for cleanup.

Go deeper: [Exceptions: try, except, raise](python-course.html#14-exceptions) and [Exceptions in Depth](python-course.html#36-exceptions-in-depth) in the full course.

### Questions

1. Distinguish `else` vs putting extra lines inside `try`

```text
Why should `total = value * 1.08` live in `else:` rather than inside `try:` when parsing `value = float(raw)`?
```

#### 1. Narrow `try` Block Prevents Accidental Catching **Best Practice**

Putting only the single fallible call inside `try:` guarantees that a `ValueError` raised by downstream logic is not misattributed to parsing.

```python
def parse_with_tax(raw):
    try:
        value = float(raw)
    except ValueError:
        return None
    else:
        return round(value * 1.08, 2)


print(parse_with_tax("10.0"))  # 10.8
print(parse_with_tax("bad"))   # None
```

---

<a id="10-files-paths-and-formats"></a>

## 10. Files, pathlib, Context Managers and JSON/CSV

### Theory

- **Paths** `pathlib.Path` <!-- great -->
- **Default Encoding** `UTF-8 (Python 3.15)` <!-- great -->
- **Safe Closing** `with open(...)` <!-- great -->

Modern Python handles filesystem paths as objects (`pathlib.Path`) rather than raw strings, closes file handles automatically with `with`, and includes built-in parsers for JSON, CSV and TOML.

1. **`with open(...)`**: a context manager guarantees `.close()` runs even if an exception occurs mid-write—preventing leaked file descriptors and truncated buffers.
2. **`pathlib.Path`**: join paths portably with `/` (`Path("data") / "spendbook.json"`), inspect `.exists()`, `.suffix`, `.parent`, and read/write small files in one line with `.read_text(encoding="utf-8")` / `.write_text(...)`.
3. **Structured formats**: `json.dumps` / `json.loads` (and `dump` / `load` for files) for JSON; `csv.DictReader` / `csv.DictWriter` with `newline=""` for CSV; `tomllib.loads` (3.11+, read-only) for `pyproject.toml` and config files.
4. **Atomic writes**: writing directly over a live file leaves it half-written on crash. Write to a temp file in the same directory, flush, and call `os.replace(tmp, target)` (atomic on POSIX).

> **Diagram:** `py-path-io-pipeline` — Safe File I/O Pipeline: Path resolves the target, with open manages the handle, and json/csv serialise text as UTF-8. `Path` → `with open(..., encoding="utf-8")` → `json/csv` → `auto close()`.

> **Interactive animation:** `py-file-io-viz`

```python
import io, json, csv

# Round-trip Spendbook data through JSON and CSV in memory
records = [{"item": "Coffee", "amount": 4.5}, {"item": "Bus", "amount": 2.25}]
payload = json.dumps(records)
print(json.loads(payload)[0]["item"])  # Coffee

buf = io.StringIO()
writer = csv.DictWriter(buf, fieldnames=["item", "amount"])
writer.writeheader()
writer.writerows(records)
buf.seek(0)
print([row["item"] for row in csv.DictReader(buf)])  # ['Coffee', 'Bus']
```

- **Strength — Cross-platform and clean.** `pathlib.Path` works identically across Linux, macOS and Windows.
- **Weakness — `json` only handles basic types.** `Decimal`, `datetime`, `set` and custom classes raise `TypeError` unless you pass a `default=` serialiser.

> **Warning**
>
> Always open CSV files with `newline=""` (`open(p, "w", newline="", encoding="utf-8")`). Without it, Windows writes doubled blank lines between every row.

Go deeper: [Files, Paths and Text Encoding](python-course.html#15-files) and [Data Formats: JSON, CSV, TOML and XML](python-course.html#51-data-formats) in the full course.

### Questions

1. Stream a large log file line by line without loading it into RAM

```text
A Spendbook CSV export is 2 GB. Why does `path.read_text().splitlines()` crash or slow down, and what is the `O(1)`-memory alternative?
```

#### 1. Streaming File Iterator **O(N) time, O(1) RAM**

Iterating directly over a file object (`for line in f:`) reads one line at a time using buffered I/O instead of allocating the entire file in memory.

```python
import io

fake_file = io.StringIO("Coffee,4.50\nLunch,12.75\nBus,2.25\n")
total = 0.0
for line in fake_file:
    _, amt = line.strip().split(",")
    total += float(amt)
print(f"Total: {total:.2f}")  # Total: 19.50
```

---

<a id="unit-4"></a>

## Unit 4 — Objects, Modules and Everyday Tooling

Unit 4 rounds out everyday Python: defining classes and lightweight data containers, organising code into modules and virtual environments, leveraging the standard library, and debugging with confidence.

---

<a id="11-classes-and-objects"></a>

## 11. Classes, Instances and Inheritance

### Theory

- **`self`** `Explicit instance ref` <!-- good -->
- **Instance State** `Stored in __dict__` <!-- ok -->

A **`class`** bundles data (attributes) and behaviour (methods) into a reusable blueprint. Every instance stores its own attributes in an internal dictionary (`obj.__dict__`), while shared methods live once on the class.

1. **`__init__` and `self`**: `__init__(self, ...)` initialises a freshly created instance (`__new__` actually allocates it). Python passes the instance automatically as the first argument (`self`).
2. **Instance vs class attributes**: `self.total = 0` creates an attribute on *that* instance; writing `currency = "USD"` directly in the class body creates a **class attribute** shared by all instances. Never put a mutable list/dict as a class attribute expecting each instance to get its own.
3. **Inheritance & `super()`**: `class Sub(Base):` reuses behaviour from `Base`. Call `super().__init__(...)` to delegate cleanly to the next class in the Method Resolution Order (MRO).
4. **Composition over inheritance**: prefer "has-a" (a `Spendbook` *has* a `Storage` object) over deep inheritance trees ("is-a"). Inheritance couples subclasses tightly to parent internals.

> **Diagram:** `py-class-instance-dict` — Class vs Instance Lookup: reading obj.attr checks obj.__dict__ first, then falls back to Class.__dict__ for methods and defaults. `e1.__dict__ {"amount": 4.5}` → `Expense.__dict__ {"currency": "USD", "label": fn}`.

> **Interactive animation:** `py-class-lookup-viz`

```python
class Expense:
    currency = "USD"  # shared class attribute

    def __init__(self, name, amount):
        self.name = name
        self.amount = amount

    def summary(self):
        return f"{self.name}: {self.currency} {self.amount:.2f}"


e = Expense("Coffee", 4.50)
print(e.summary())  # Coffee: USD 4.50
```

- **Strength — Clean encapsulation & polymorphism.** Any object providing the expected methods works without ceremony (duck typing).
- **Weakness — Over-engineering with classes.** If a class has only `__init__` and one method, a plain function (or `@dataclass`) is simpler.

> **Warning**
>
> Assigning `self.items = []` in `__init__` gives each instance its own list. Writing `items = []` at class scope makes every instance share the **same** list!

Go deeper: [Classes and Objects](python-course.html#17-classes) in the full course.

### Questions

1. Spot and fix the shared mutable class attribute bug

```text
`class Wallet: entries = []` causes two wallets `w1` and `w2` to share entries when `w1.entries.append("Coffee")` runs. Fix it so each wallet is isolated.
```

#### 1. Move Mutable State into `__init__` **O(1) per instance**

Initialise mutable containers inside `__init__` so each instance receives a distinct list in its own `__dict__`.

```python
class Wallet:
    def __init__(self):
        self.entries = []


w1, w2 = Wallet(), Wallet()
w1.entries.append("Coffee")
print(w1.entries, w2.entries)  # ['Coffee'] []
```

---

<a id="12-dataclasses-and-enums"></a>

## 12. Dataclasses, Enums and Named Tuples

### Theory

- **`@dataclass`** `Auto __init__/__repr__/__eq__` <!-- great -->
- **`frozen=True`** `Immutable & hashable` <!-- great -->
- **`Enum`** `Closed set of constants` <!-- good -->

Writing boilerplate `__init__`, `__repr__` and `__eq__` methods by hand for data-holding classes is tedious and error-prone. Python provides three standard-library tools that generate them cleanly.

1. **`@dataclass`**: inspects type annotations and generates `__init__`, `__repr__`, and `__eq__` automatically. Add `frozen=True` for immutability (and hashability), `slots=True` (3.10+) for lower memory and faster attribute access, and `field(default_factory=list)` for mutable defaults.
2. **`Enum` and `StrEnum`**: replace magic strings (`"food"`, `"FOOD"`) with a closed set of named constants. `StrEnum` (3.11+) behaves as a `str` so it serialises naturally to JSON and SQL.
3. **`typing.NamedTuple`**: an immutable tuple subclass with named fields—smallest memory footprint and unpackable (`name, amt = entry`), best for lightweight fixed records.
4. **When to pick which**: `NamedTuple` for tiny unpackable records; `@dataclass(slots=True)` for mutable domain models; `@dataclass(frozen=True, slots=True)` for immutable value objects; `Enum`/`StrEnum` for fixed choices.

> **Diagram:** `py-dataclass-enum-choice` — Choosing a Data Container: pick NamedTuple for tiny unpackable records, dataclass for domain models, and Enum for fixed choices. `Need fixed choices?` → `Enum`; `Need unpacking?` → `NamedTuple`; `Else` → `@dataclass(frozen, slots)`.

> **Interactive animation:** `py-dataclass-viz`

```python
from dataclasses import dataclass, field
from enum import StrEnum


class Category(StrEnum):
    FOOD = "food"
    TRAVEL = "travel"


@dataclass(frozen=True, slots=True)
class Entry:
    name: str
    amount: float
    category: Category = Category.FOOD
    tags: tuple[str, ...] = field(default_factory=tuple)


e = Entry("Coffee", 4.50, Category.FOOD, ("morning",))
print(e)                # Entry(name='Coffee', amount=4.5, category=<Category.FOOD: 'food'>, tags=('morning',))
print(e.category == "food")  # True
```

- **Strength — Zero boilerplate & safer defaults.** `@dataclass` even raises `ValueError` if you accidentally write `tags: list = []`.
- **Weakness — `frozen=True` is shallow.** A frozen dataclass holding a mutable `list` still allows `e.tags.append(...)`; store a `tuple` instead.

> **Warning**
>
> Never compare an `Enum` to a raw string unless it subclasses `StrEnum`—plain `Enum.FOOD == "food"` is always `False`.

Go deeper: [Dataclasses and Enums](python-course.html#18-dataclasses-enums) in the full course.

### Questions

1. Make a Spendbook `Entry` usable as a `dict` key or `set` element

```text
A plain `@dataclass` raises `TypeError: unhashable type` when added to a `set`. What two changes make it safely hashable?
```

#### 1. `frozen=True` + Hashable Fields **O(1) hash**

Setting `frozen=True` tells `@dataclass` to generate `__hash__`, provided all fields themselves are hashable (use `tuple`, not `list`).

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    name: str
    cents: int


seen = {Item("Coffee", 450), Item("Coffee", 450)}
print(len(seen))  # 1
```

---

<a id="13-modules-packages-venv"></a>

## 13. Modules, Packages, Virtual Environments and pip

### Theory

- **Module** `Any .py file` <!-- great -->
- **Package** `Directory of modules` <!-- good -->
- **Isolation** `venv + pyproject.toml` <!-- great -->

Every `.py` file is a **module**, and a directory of modules (traditionally with `__init__.py`) is a **package**. Virtual environments isolate each project's third-party dependencies so two projects never fight over package versions.

1. **`import` forms**: `import math` keeps names qualified (`math.sqrt`); `from pathlib import Path` imports specific names. Avoid `from mod import *`—it pollutes the namespace and hides where names came from.
2. **`if __name__ == "__main__":`**: when you run `python3 spendbook.py`, `__name__` is `"__main__"`; when another file imports `spendbook`, `__name__` is `"spendbook"`. Guarding CLI entry code here lets the file work as both a script and an importable library.
3. **Virtual environments**: create one per project (`python3 -m venv .venv`), activate it (`source .venv/bin/activate`), and install dependencies with `pip install ...` (or fast all-in-one tools like `uv`). Never `pip install` into the OS system Python.
4. **Modern project config**: `pyproject.toml` (PEP 621) is the single standard file for project metadata, dependencies, and tool settings (replacing legacy `setup.py`).

> **Diagram:** `py-module-venv-layout` — Project & Virtual Environment Layout: isolated .venv holds third-party packages while src/ holds your package and pyproject.toml declares dependencies. `spendbook/` → `pyproject.toml`, `src/spendbook/`, `.venv/lib/site-packages/`.

> **Interactive animation:** `py-import-main-viz`

```python
# Demonstrating __name__ guard in a reusable module
def format_usd(amount):
    return f"${amount:.2f}"


if __name__ == "__main__":
    print(__name__)            # __main__
    print(format_usd(19.5))    # $19.50
```

- **Strength — Reproducible builds.** Isolated environments plus pinned dependencies ensure "works on my machine" works in CI and production.
- **Weakness — Shadowing stdlib names.** Naming your script `json.py` or `random.py` shadows the standard library module because the script's directory is first on `sys.path`.

> **Warning**
>
> Never name a script after a standard-library or third-party module (e.g., `logging.py`, `requests.py`). Python searches the current directory before site-packages, causing baffling `AttributeError`s.

Go deeper: [Modules, Imports and the Standard Library](python-course.html#16-modules) and [Virtual Environments and pip](python-course.html#19-venv-pip) in the full course.

### Questions

1. Fix an `ImportError` caused by running a package submodule directly

```text
Running `python3 spendbook/cli.py` fails on `from spendbook.core import total`. What is the right command to run a module inside a package?
```

#### 1. Run with `-m` (Module Mode) **Standard CLI Pattern**

`python3 -m spendbook.cli` puts the current working directory on `sys.path` and sets `__package__` properly, so package imports resolve cleanly.

```python
# Equivalent check of how Python resolves package paths
import sys
print(isinstance(sys.path, list), len(sys.path) > 0)  # True True
```

---

<a id="14-stdlib-essentials"></a>

## 14. Standard Library Essentials

### Theory

- **Counting/Grouping** `collections` <!-- great -->
- **Time Zones** `datetime + zoneinfo` <!-- great -->
- **Local DB** `sqlite3` <!-- good -->

Python's "batteries included" standard library solves most everyday backend and scripting tasks with zero third-party dependencies.

1. **`collections`**: `Counter` tallies frequencies (`Counter(cats).most_common(2)`), `defaultdict(list)` groups without `.setdefault()`, and `deque` provides `O(1)` appends and pops from both ends.
2. **`datetime` + `zoneinfo`**: always store **timezone-aware UTC** timestamps (`datetime.now(timezone.utc)`) and convert to local zones via `ZoneInfo("Asia/Kolkata")` only for display. Avoid naive `datetime.now()` in stored data.
3. **`re` (regular expressions)**: use raw strings `r"\d+\.\d{2}"` so backslashes aren't eaten by Python string escapes; use `re.compile()` for patterns reused in loops.
4. **`sqlite3`, `argparse`, `logging`, `subprocess`**: `sqlite3` embeds a full SQL database in one file (always use `?` placeholders); `argparse` parses CLI flags; `logging` replaces `print()` with levels and handlers; `subprocess.run(["ls", "-l"], check=True)` runs external commands safely as a list (never `shell=True` with untrusted input).

> **Diagram:** `py-stdlib-toolbox` — Standard Library Toolbox: match the everyday problem to its built-in module before reaching for PyPI. `Counts/Queues -> collections`, `Time -> datetime+zoneinfo`, `SQL -> sqlite3`, `CLI -> argparse`, `Logs -> logging`, `Shell -> subprocess`.

> **Interactive animation:** `py-stdlib-viz`

```python
from collections import Counter, defaultdict
from datetime import datetime, timezone
import re

# Counter and defaultdict on Spendbook categories
cats = ["food", "travel", "food", "coffee", "food"]
print(Counter(cats).most_common(2))  # [('food', 3), ('travel', 1)]

grouped = defaultdict(list)
for c, amt in [("food", 4.5), ("food", 12.75), ("travel", 2.25)]:
    grouped[c].append(amt)
print(dict(grouped))                 # {'food': [4.5, 12.75], 'travel': [2.25]}

# Regex extraction with raw string
prices = re.findall(r"\$(\d+\.\d{2})", "Coffee $4.50 and Lunch $12.75")
print(prices)                        # ['4.50', '12.75']

# Timezone-aware UTC date
utc_now = datetime(2026, 12, 31, 12, 0, tzinfo=timezone.utc)
print(utc_now.isoformat())           # 2026-12-31T12:00:00+00:00
```

- **Strength — Battle-tested, zero install.** Available everywhere Python runs.
- **Weakness — Some stdlib APIs are lower-level.** For complex HTTP clients (`httpx`), CLI apps (`typer`/`click`) or validation (`pydantic`), third-party libraries are ergonomics upgrades.

> **Warning**
>
> Never format `logging` messages eagerly with f-strings (`logging.debug(f"rows={heavy()}")`) in hot paths—use lazy `%s` placeholders (`logging.debug("rows=%s", val)`) so formatting is skipped when the level is disabled.

Go deeper: [The collections Module](python-course.html#29-collections-module) and [Dates, Times and Time Zones](python-course.html#53-datetime) in the full course.

### Questions

1. Query an in-memory SQLite Spendbook table safely with parameterised SQL

```text
Insert `("Coffee", 4.50)` and `("Lunch", 12.75)` into an in-memory `sqlite3` database and query total spend for items over `5.0`.
```

#### 1. Context-Managed `sqlite3` with `?` Placeholders **Safe against SQLi**

Using `with conn:` commits automatically on success (or rolls back on error), and `?` placeholders bind parameters safely.

```python
import sqlite3

with sqlite3.connect(":memory:") as conn:
    conn.execute("CREATE TABLE expenses (item TEXT, amount REAL)")
    conn.executemany(
        "INSERT INTO expenses VALUES (?, ?)",
        [("Coffee", 4.50), ("Lunch", 12.75)],
    )
    row = conn.execute("SELECT SUM(amount) FROM expenses WHERE amount > ?", (5.0,)).fetchone()
    print(row[0])  # 12.75
```

---

<a id="15-tracebacks-and-debugging"></a>

## 15. Reading Tracebacks, Debugging and Testing Basics

### Theory

- **Traceback** `Read bottom-up` <!-- great -->
- **Debugger** `breakpoint() → pdb` <!-- great -->
- **Testing** `pytest + assert` <!-- great -->

Fast debugging is a skill: read the traceback from the bottom up, inspect live state with `breakpoint()`, and lock every bug fix in with an automated test.

1. **Reading tracebacks bottom-up**: the **last line** names the exception type and message (`KeyError: 'food'`); the frame right above it is where it crashed; walk upward until you hit **your own code** (skipping library frames at first). Python 3.11+ underlines the exact failing sub-expression with `~~~^~~~`.
2. **Interactive debugging**: drop `breakpoint()` anywhere in your code to pause in `pdb`. Key commands: `n` (next line), `s` (step into), `c` (continue), `p expr` (print), `l` (list code), `q` (quit).
3. **Quick printf debugging**: f-string `=` syntax (`print(f"{total=}, {len(items)=}")`) prints both the expression and its value.
4. **Testing with `pytest`**: write plain functions named `test_*` using Python's built-in `assert` (`assert total == 19.50`). `pytest` rewrites `assert` to show rich diffs on failure, and `unittest.mock.patch` isolates external I/O or clocks.

> **Diagram:** `py-traceback-anatomy` — Reading a Traceback Bottom-Up: start at the exception type on the last line, then climb frames to the first line in your code. `Frame 1 (entry)` → `Frame 2 (your code)` → `Frame 3 (crash)` → `ExceptionType: message (start here)`.

> **Interactive animation:** `py-debug-test-viz`

```python
# Self-contained test + f-string debug output
def compute_total(amounts):
    return round(sum(amounts), 2)


def test_compute_total():
    assert compute_total([4.50, 12.75, 2.25]) == 19.50
    assert compute_total([]) == 0


test_compute_total()
sample = [4.50, 12.75]
print(f"{sample=}, {compute_total(sample)=}")  # sample=[4.5, 12.75], compute_total(sample)=17.25
```

- **Strength — Tight feedback loop.** `f"{x=}"`, `breakpoint()` and `pytest` cut debugging time dramatically.
- **Weakness — `assert` is stripped under `python -O`.** Never use `assert` for production input validation or permission checks—raise `ValueError` or `PermissionError` instead.

> **Warning**
>
> Remove `breakpoint()` calls before committing, or set `PYTHONBREAKPOINT=0` in CI so forgotten breakpoints never hang a test suite.

Go deeper: [Reading Tracebacks and Debugging](python-course.html#20-debugging-basics) and [Testing with unittest, doctest and mock](python-course.html#66-unittest) in the full course.

### Questions

1. Verify that a function raises `ValueError` on negative input

```text
Write a small check that passes only when `parse_positive(-5)` raises `ValueError` (mirroring `pytest.raises(ValueError)`).
```

#### 1. Explicit Exception Assertion **Standard Test Pattern**

In `pytest`, write `with pytest.raises(ValueError): parse_positive(-5)`. Using pure stdlib `unittest` or a `try/except`, fail explicitly if no exception was raised.

```python
def parse_positive(x):
    if x < 0:
        raise ValueError("must be non-negative")
    return x


try:
    parse_positive(-5)
    raise AssertionError("Expected ValueError")
except ValueError as exc:
    print(f"Passed: {exc}")  # Passed: must be non-negative
```

---

<a id="advanced"></a>

## Advanced

How Python works under the hood and at scale: the data model, lazy iteration, metaprogramming, the type system, concurrency models, CPython internals, packaging, profiling and security.

<a id="unit-5"></a>

## Unit 5 — The Python Data Model & Protocols

Every piece of Python syntax (`len(x)`, `x + y`, `for i in x`, `with x:`) delegates to a double-underscore ("dunder") method. Implementing these protocols makes your own objects behave like built-ins.

---

<a id="16-data-model-dunders"></a>

## 16. The Data Model: Special (Dunder) Methods

### Theory

- **Dispatch** `len(x) → type(x).__len__(x)` <!-- great -->
- **Fallback** `Return NotImplemented` <!-- good -->

Python's **Data Model** is the contract between syntax and objects. Instead of inventing custom `.size()` or `.add()` methods, you implement special methods (`__len__`, `__add__`, `__repr__`) so built-in functions and operators work seamlessly.

1. **`__repr__` vs `__str__`**: `__repr__` is for developers and debugging (unambiguous, ideally valid Python like `Money(450, 'USD')`). `__str__` is for end users (`$4.50`). If you define only one, define `__repr__`—`str()` falls back to it.
2. **Equality & hashing**: if you define `__eq__`, Python sets `__hash__ = None` (making instances unhashable) unless you also implement `__hash__` using only immutable fields so `a == b` implies `hash(a) == hash(b)`.
3. **Containers & callables**: `__len__`, `__getitem__`, `__contains__`, `__bool__` turn your class into a sequence/mapping; `__call__` lets an instance be invoked like a function.
4. **Operator overloading**: implement `__add__`, `__lt__`, etc., and return `NotImplemented` (not `raise TypeError`) when given an unsupported type—this lets Python try the right-hand operand's reflected method (`__radd__`).

> **Diagram:** `py-dunder-dispatch` — Data Model Dispatch: Python operators and built-ins look up dunder methods on the object's type, falling back to reflected methods on NotImplemented. `a + b` → `type(a).__add__(a, b)` → `NotImplemented?` → `type(b).__radd__(b, a)`.

> **Interactive animation:** `py-dunder-viz`

```python
class Money:
    def __init__(self, cents, currency="USD"):
        self.cents = cents
        self.currency = currency

    def __repr__(self):
        return f"Money({self.cents}, {self.currency!r})"

    def __str__(self):
        return f"{self.currency} {self.cents / 100:.2f}"

    def __add__(self, other):
        if not isinstance(other, Money) or other.currency != self.currency:
            return NotImplemented
        return Money(self.cents + other.cents, self.currency)


total = Money(450) + Money(1275)
print(repr(total), "|", str(total))  # Money(1725, 'USD') | USD 17.25
```

- **Strength — Idiomatic APIs.** Custom types plug straight into `sum()`, `sorted()`, `in`, and `f"{obj}"`.
- **Weakness — Surprising operators.** Overloading `+` or `|` for non-obvious meanings hurts readability—stick to natural analogies.

> **Warning**
>
> Special methods are looked up on the **class**, not on the instance (`obj.__dict__`). Attaching `obj.__len__ = lambda: 5` on an instance is ignored by `len(obj)`.

Go deeper: [The Data Model: Special Methods](python-course.html#23-data-model) in the full course.

### Questions

1. Why should `__add__` return `NotImplemented` instead of raising `TypeError`?

```text
You write `Money(100) + 5`. What does Python do if `Money.__add__` returns `NotImplemented` versus raising `TypeError` immediately?
```

#### 1. Reflected Fallback Protocol **Data Model Rule**

Returning `NotImplemented` gives the right operand (`int.__radd__`) a chance to handle the operation; only if both sides return `NotImplemented` does Python raise `TypeError`.

```python
class Tag:
    def __add__(self, other):
        return NotImplemented


try:
    _ = Tag() + 1
except TypeError as exc:
    print(type(exc).__name__)  # TypeError
```

---

<a id="17-iterators-and-generators"></a>

## 17. Iterators, Generators and itertools

### Theory

- **Protocol** `__iter__ + __next__` <!-- great -->
- **Memory** `O(1) streaming` <!-- great -->

An **iterable** (like `list`, `str`, `dict`) can be looped over repeatedly because `__iter__()` returns a fresh **iterator**. An **iterator** tracks position via `__next__()` and raises `StopIteration` when exhausted.

1. **Generators (`yield`)**: any function containing `yield` returns a generator object—an iterator whose local state and instruction pointer pause at each `yield` and resume on the next `next()` call.
2. **Delegation (`yield from`)**: `yield from sub_iter` forwards values cleanly from a nested generator without writing an inner `for` loop.
3. **Composable lazy pipelines**: chain generators (`read_lines → parse_rows → filter_over_10 → sum`) to process gigabytes of Spendbook logs in constant memory.
4. **`itertools` building blocks**: C-speed lazy tools—`islice` (slice any iterator), `chain` (concatenate), `groupby` (group consecutive keys—sort first!), `batched` (3.12+, fixed-size chunks), and `count`/`cycle`.

> **Diagram:** `py-generator-pipeline` — Lazy Generator Pipeline: each item flows through parse -> filter -> sum one at a time in O(1) RAM. `lines` → `parse()` → `filter(>=10)` → `sum()` (1 item in flight).

> **Interactive animation:** `py-generator-viz`

```python
from itertools import islice


def running_totals(amounts):
    total = 0.0
    for amt in amounts:
        total += amt
        yield round(total, 2)


gen = running_totals([4.50, 12.75, 2.25, 8.00])
print(list(islice(gen, 3)))  # [4.5, 17.25, 19.5]
print(next(gen))             # 27.5
```

- **Strength — Constant memory and infinite streams.** Works on files larger than RAM and unbounded event streams.
- **Weakness — Single-use.** Once exhausted, a generator yields nothing on a second loop—convert to `list` only if you truly need random access or multiple passes.

> **Warning**
>
> `itertools.groupby(data, key=...)` only groups **consecutive** matching items—just like UNIX `uniq`. Always sort by the same `key` first unless the input is already grouped.

Go deeper: [Iterators and itertools](python-course.html#31-iterators) and [Generators](python-course.html#32-generators) in the full course.

### Questions

1. Process Spendbook amounts in fixed batches of 2 using `itertools.batched`

```text
Split `[4.5, 12.75, 2.25, 8.0, 3.0]` into chunks of 2 lazily and print each chunk's sum.
```

#### 1. `itertools.batched` (Python 3.12+) **O(N) time, O(k) space**

`batched(iterable, n)` yields tuples of up to `n` items without slicing or copying the whole input.

```python
from itertools import batched

amounts = [4.5, 12.75, 2.25, 8.0, 3.0]
chunk_sums = [round(sum(chunk), 2) for chunk in batched(amounts, 2)]
print(chunk_sums)  # [17.25, 10.25, 3.0]
```

---

<a id="18-decorators-and-functools"></a>

## 18. Decorators and functools

### Theory

- **Syntax** `@dec ≡ f = dec(f)` <!-- great -->
- **Metadata** `Always @functools.wraps` <!-- great -->

A **decorator** is a callable that takes a function (or class) and returns a wrapped or modified version. `@dec` above `def f():` is pure syntactic sugar for `f = dec(f)` executed at **definition (import) time**.

1. **Preserve metadata with `@functools.wraps(fn)`**: without it, the wrapper hides the original `__name__`, `__doc__`, `__annotations__`, and `inspect.signature`, breaking debuggers, docs and frameworks.
2. **Decorator factories (decorators with arguments)**: `@retry(times=3)` adds one outer layer: `retry(3)` returns the actual decorator, which then wraps `fn`.
3. **Stacking order**: `@a` above `@b` means `f = a(b(f))`—bottom decorator wraps first, top decorator runs outermost on call.
4. **Essential `functools` tools**: `@cache` / `@lru_cache(maxsize=128)` memoises pure functions with hashable args; `partial(fn, fixed_arg)` pre-fills arguments; `@singledispatch` dispatches by the first argument's type.

> **Diagram:** `py-decorator-wrap` — Decorator Wrapping: @log replaces the name with wrapper while @wraps copies metadata from the inner function. `call(args)` → `wrapper (before)` → `original fn` → `wrapper (after)`.

> **Interactive animation:** `py-decorator-viz`

```python
from functools import wraps, lru_cache


def audit(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        result = fn(*args, **kwargs)
        return f"[audited] {result}"
    return wrapper


@audit
def format_entry(name, amt):
    return f"{name}: ${amt:.2f}"


print(format_entry("Coffee", 4.5))  # [audited] Coffee: $4.50
print(format_entry.__name__)        # format_entry
```

- **Strength — Clean cross-cutting concerns.** Logging, caching, timing, auth checks and retries stay out of business logic.
- **Weakness — `@lru_cache` on instance methods leaks memory.** Caching `self` keeps instances alive in the cache forever—cache pure helper functions or use `weakref` instead.

> **Warning**
>
> Decorator code runs at **import time**, not call time. Never do network calls or heavy I/O in the decorator body outside `wrapper`.

Go deeper: [Decorators and functools](python-course.html#34-decorators) in the full course.

### Questions

1. Build a parameterised `@require_positive` decorator factory

```text
Write a decorator `@cap_amount(limit)` that raises `ValueError` if the first positional argument exceeds `limit`.
```

#### 1. Three-Level Decorator Factory + `@wraps` **O(1) overhead**

The outer function captures `limit`, the middle function takes `fn`, and the inner `wrapper` validates on every call.

```python
from functools import wraps


def cap_amount(limit):
    def decorator(fn):
        @wraps(fn)
        def wrapper(amount, *args, **kwargs):
            if amount > limit:
                raise ValueError(f"{amount} exceeds limit {limit}")
            return fn(amount, *args, **kwargs)
        return wrapper
    return decorator


@cap_amount(100)
def record(amount):
    return f"Recorded ${amount:.2f}"


print(record(25))  # Recorded $25.00
```

---

<a id="19-context-managers"></a>

## 19. Context Managers and contextlib

### Theory

- **Protocol** `__enter__ + __exit__` <!-- great -->
- **Shortcut** `@contextmanager` <!-- great -->

Context managers guarantee deterministic setup and teardown around a `with` block—closing files, releasing locks, rolling back database transactions, or restoring temporary state even when an exception fires.

1. **Class protocol**: `__enter__(self)` sets up and returns the value bound to `as target`. `__exit__(self, exc_type, exc_val, exc_tb)` always runs on exit; returning `True` **suppresses** the exception, while returning `False`/`None` lets it propagate.
2. **`@contextlib.contextmanager`**: turns a single-`yield` generator into a context manager. Code before `yield` is `__enter__`; code after `yield` (wrapped in `try ... finally:`) is `__exit__`.
3. **Handy `contextlib` tools**: `ExitStack()` manages a dynamic number of resources (e.g., opening `N` files); `suppress(FileNotFoundError)` replaces a silent `try/except: pass`; `redirect_stdout` captures prints in tests.
4. **Async context managers**: `async with` uses `__aenter__` / `__aexit__` (or `@asynccontextmanager`) for async DB pools and HTTP sessions.

> **Diagram:** `py-context-manager-lifecycle` — Context Manager Lifecycle: __enter__ acquires the resource, body runs, and __exit__ always releases it whether normal or exception. `with mgr as x` → `__enter__()` → `body` → `__exit__(exc_type, val, tb)`.

> **Interactive animation:** `py-context-manager-viz`

```python
from contextlib import contextmanager, suppress


@contextmanager
def transaction(ledger):
    snapshot = ledger.copy()
    try:
        yield ledger
    except Exception:
        ledger[:] = snapshot  # rollback on failure
        raise


entries = ["Coffee"]
with suppress(ValueError):
    with transaction(entries) as tx:
        tx.append("BadItem")
        raise ValueError("corrupt row")

print(entries)  # ['Coffee']
```

- **Strength — Deterministic cleanup.** Unlike `__del__` (which runs at an unpredictable GC time), `__exit__` runs immediately when leaving the `with` block.
- **Weakness — Missing `try/finally` in `@contextmanager`.** If the `with` body raises an exception, code after a bare `yield` is skipped unless wrapped in `finally:`.

> **Warning**
>
> Always put cleanup in a `finally:` block inside a `@contextmanager` generator; otherwise an exception in the `with` body skips teardown completely.

Go deeper: [Context Managers and contextlib](python-course.html#35-context-managers) in the full course.

### Questions

1. Manage a variable number of resources cleanly with `ExitStack`

```text
Open a list of 3 `io.StringIO` streams using `contextlib.ExitStack` so all of them are guaranteed to close when leaving the `with` block.
```

#### 1. `contextlib.ExitStack` **O(K) resources, LIFO cleanup**

`stack.enter_context(cm)` registers each resource dynamically and unwinds them in reverse (LIFO) order on exit.

```python
from contextlib import ExitStack
import io

with ExitStack() as stack:
    streams = [stack.enter_context(io.StringIO(f"row-{i}")) for i in range(3)]
    data = [s.read() for s in streams]

print(data, all(s.closed for s in streams))  # ['row-0', 'row-1', 'row-2'] True
```

---

<a id="unit-6"></a>

## Unit 6 — Object-Oriented Internals & Type System

Unit 6 lifts the hood on Python's object system: how `obj.attr` actually resolves through descriptors and `__slots__`, how multiple inheritance computes the MRO, and how static type hints catch bugs before runtime.

---

<a id="20-attributes-properties-descriptors"></a>

## 20. Attribute Lookup, Properties, Descriptors and `__slots__`

### Theory

- **Lookup Order** `Data desc → __dict__ → Non-data` <!-- great -->
- **`__slots__`** `Drops per-instance __dict__` <!-- good -->

When you write `obj.attr`, Python runs a precise lookup chain powered by **descriptors**—the single mechanism behind `@property`, bound methods, `@classmethod`, and `@staticmethod`.

1. **Attribute lookup order (`object.__getattribute__`)**: (1) **Data descriptors** on `type(obj)` (define `__get__` and `__set__`/`__delete__`, like `@property`), (2) the instance dictionary `obj.__dict__`, (3) **Non-data descriptors** (define only `__get__`, like functions/methods) and plain class attributes, (4) `__getattr__` fallback if defined, else `AttributeError`.
2. **`@property`**: turns a method into a validated or computed attribute without changing caller syntax (`expense.amount = 5.0` runs your `@amount.setter`).
3. **Custom descriptors**: reuse the same validation rule across many attributes or classes by implementing `__set_name__`, `__get__`, and `__set__` once.
4. **`__slots__`**: replaces the per-instance `__dict__` with fixed C-level descriptor slots—cutting RAM usage by ~40–60% for millions of small objects (and rejecting typo attributes).

> **Diagram:** `py-attr-lookup-chain` — Attribute Lookup Priority: data descriptors beat instance __dict__, which beats non-data descriptors and class attributes. `obj.attr` → `1. Data Descriptor` → `2. obj.__dict__` → `3. Non-Data Descriptor / Class` → `4. __getattr__`.

> **Interactive animation:** `py-descriptor-viz`

```python
class PositiveAmount:
    def __set_name__(self, owner, name):
        self.private = f"_{name}"

    def __get__(self, obj, objtype=None):
        return self if obj is None else getattr(obj, self.private)

    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError("amount must be positive")
        setattr(obj, self.private, value)


class Expense:
    amount = PositiveAmount()

    def __init__(self, amount):
        self.amount = amount


e = Expense(4.50)
print(e.amount)  # 4.5
```

- **Strength — Zero-change refactoring.** Start with a plain attribute; add `@property` validation later without breaking any caller.
- **Weakness — `__slots__` breaks dynamic attributes & weakrefs** unless `"__dict__"` or `"__weakref__"` is explicitly included in `__slots__`.

> **Warning**
>
> Inside a `@property` setter, writing `self.amount = value` instead of `self._amount = value` calls the setter recursively until `RecursionError`.

Go deeper: [Attribute Lookup, Properties and `__slots__`](python-course.html#37-attribute-lookup) and [Descriptors](python-course.html#38-descriptors) in the full course.

### Questions

1. Compare memory overhead of regular classes vs `__slots__`

```text
Why does adding `__slots__ = ("name", "amount")` reduce memory for 1 million `Expense` objects, and what happens if you try `e.extra = 1`?
```

#### 1. Fixed Slot Array vs Per-Instance `__dict__` **~50% less RAM**

Each regular instance allocates a hash table (`__dict__`); `__slots__` stores fields in fixed offsets on the instance struct, raising `AttributeError` on undeclared attributes.

```python
class SlottedExpense:
    __slots__ = ("name", "amount")

    def __init__(self, name, amount):
        self.name = name
        self.amount = amount


s = SlottedExpense("Coffee", 4.50)
print(hasattr(s, "__dict__"), s.name)  # False Coffee
```

---

<a id="21-mro-abcs-metaclasses"></a>

## 21. MRO, ABCs, Protocols and Class Creation

### Theory

- **MRO** `C3 linearisation` <!-- great -->
- **Interfaces** `ABC (nominal) vs Protocol (structural)` <!-- great -->
- **Hooks** `Prefer __init_subclass__` <!-- good -->

Python supports multiple inheritance, runtime and static interfaces, and hooks into class creation—knowing the simpler hook saves you from reaching for heavy metaclasses.

1. **C3 MRO & cooperative `super()`**: `Class.__mro__` is the deterministic search order computed by C3 linearisation (children before parents, left-to-right bases preserved). `super()` delegates to the **next class in `self`'s MRO**, not necessarily the direct parent—solving the diamond problem cleanly when every class calls `super()`.
2. **ABCs vs `typing.Protocol`**: `abc.ABC` + `@abstractmethod` enforces **nominal** subtyping at instantiation time (subclasses must inherit from the ABC). `typing.Protocol` enforces **structural** subtyping (duck typing checked statically—no inheritance required).
3. **Class creation hooks**: `__new__` controls instance allocation (used for immutable subclasses like `str`/`tuple` or singletons); `__init_subclass__` runs whenever a class is subclassed (great for plugin registries).
4. **Metaclasses**: `type` is the default metaclass (the class of classes). Only write a custom metaclass when `__init_subclass__` and class decorators cannot do the job (e.g., customising the class namespace via `__prepare__` or altering class-level dunders).

> **Diagram:** `py-diamond-mro` — Diamond Inheritance & C3 MRO: super() visits each class in D -> B -> C -> A exactly once. `D(B, C)` → `B(A)` → `C(A)` → `A` → `object`.

> **Interactive animation:** `py-mro-viz`

```python
class Exporter:
    registry = {}

    def __init_subclass__(cls, fmt=None, **kwargs):
        super().__init_subclass__(**kwargs)
        if fmt:
            Exporter.registry[fmt] = cls


class CsvExporter(Exporter, fmt="csv"):
    pass


class JsonExporter(Exporter, fmt="json"):
    pass


print(sorted(Exporter.registry.keys()))  # ['csv', 'json']
```

- **Strength — Clean plugin registration.** `__init_subclass__` gives 90% of metaclass power with 10% of the complexity.
- **Weakness — Metaclass conflicts.** Inheriting from two classes with unrelated metaclasses raises `TypeError: metaclass conflict`.

> **Warning**
>
> Never hardcode `Parent.__init__(self)` in a multiple-inheritance hierarchy—it runs the diamond base twice. Use cooperative `super().__init__(...)`.

Go deeper: [Inheritance, super() and the MRO](python-course.html#39-inheritance-mro) and [Class Creation: `__new__`, `__init_subclass__` and Metaclasses](python-course.html#40-class-creation) in the full course.

### Questions

1. Inspect the C3 MRO of a diamond hierarchy

```text
Given `class A`, `class B(A)`, `class C(A)`, `class D(B, C)`, print the MRO of `D` and verify `A` appears only once at the end.
```

#### 1. Inspect `__mro__` Order **Deterministic C3**

Python linearises `D` as `D → B → C → A → object`, visiting `A` once after both `B` and `C`.

```python
class A: pass
class B(A): pass
class C(A): pass
class D(B, C): pass

print([cls.__name__ for cls in D.__mro__])  # ['D', 'B', 'C', 'A', 'object']
```

---

<a id="22-type-hints-and-generics"></a>

## 22. Type Hints, Generics and Static Type Checking

### Theory

- **Runtime Enforcement** `None (static checkers)` <!-- ok -->
- **Modern Syntax** `list[int], X | None, def f[T]` <!-- great -->
- **Annotations** `Deferred in 3.14+ (PEP 649)` <!-- great -->

Type hints document contracts and let static checkers (**mypy**, **pyright** / **ty**) catch `None` dereferences, wrong dict keys, and mismatched arguments before code ever runs. Python itself ignores annotations at runtime unless a library (like `pydantic` or `dataclasses`) inspects them.

1. **Modern syntax (3.10–3.12+)**: use built-in generics (`list[str]`, `dict[str, float]`), union `|` (`int | None`), `type` aliases (`type ExpenseRow = tuple[str, float]`), and PEP 695 generic functions/classes (`def first[T](items: Sequence[T]) -> T:`).
2. **Rich structural types**: `Protocol` (duck-typed interfaces), `TypedDict` (typed JSON/dict shapes; 3.15 PEP 728 adds `extra_items`), `Literal["USD", "EUR"]` (exact values), `Callable[[int], str]`, and `ParamSpec` (preserving decorated function signatures).
3. **Variance & narrowing**: accept abstract read-only types (`Sequence[T]`, `Mapping[K, V]`) as inputs and return concrete types (`list[T]`, `dict[K, V]`). Use `isinstance()` or `assert x is not None` to narrow unions.
4. **Deferred annotations (Python 3.14+, PEP 649/749)**: annotations are evaluated lazily on demand (no more quoting forward references `"Node"`!), inspected safely via `annotationlib`.

> **Diagram:** `py-type-checking-flow` — Static Type Checking vs Runtime: mypy/pyright verify type hints before execution, while CPython executes without runtime type checks. `.py with hints` → `mypy / pyright (catches bugs)` | `CPython (runs code)`.

> **Interactive animation:** `py-typing-viz`

```python
from collections.abc import Sequence
from typing import Protocol, TypedDict


class EntryDict(TypedDict):
    name: str
    amount: float


class Priced(Protocol):
    amount: float


def sum_amounts[T: Priced](items: Sequence[T]) -> float:
    return round(sum(i.amount for i in items), 2)


class Row:
    def __init__(self, amount: float) -> None:
        self.amount = amount


print(sum_amounts([Row(4.5), Row(12.75)]))  # 17.25
```

- **Strength — Refactoring confidence.** Static checkers catch broken call sites across large codebases in seconds.
- **Weakness — `Any` silently disables checking.** Typing a parameter as `Any` turns off type checking for every operation on it; use `object` when you truly accept any value safely.

> **Warning**
>
> Type hints do **not** validate untrusted user input at runtime—a JSON payload can still contain a string where `int` was annotated. Validate boundaries explicitly (or with `pydantic`).

Go deeper: [Type Hints Fundamentals](python-course.html#44-type-hints) and [Generics: TypeVar, ParamSpec and Variance](python-course.html#45-generics) in the full course.

### Questions

1. Why should a function accept `Sequence[int]` instead of `list[int]`?

```text
A function `def total(nums: list[int]) -> int` rejects a `tuple[int, ...]` in mypy even though it only iterates over `nums`. Why, and what fixes it?
```

#### 1. Covariance of Read-Only `Sequence` **Liskov Safe**

`list[T]` is invariant (because it is mutable), whereas `collections.abc.Sequence[T]` is read-only and accepts `list`, `tuple`, and `range`.

```python
from collections.abc import Sequence


def total(nums: Sequence[int]) -> int:
    return sum(nums)


print(total([1, 2, 3]), total((4, 5, 6)))  # 6 15
```

---

<a id="unit-7"></a>

## Unit 7 — Concurrency & Parallelism

Concurrency is about handling many tasks at once (waiting on network/disk I/O); parallelism is about running CPU work across multiple cores simultaneously. Unit 7 shows how Python's GIL shapes both—and how modern Python solves CPU scaling.

---

<a id="23-gil-threads-and-pools"></a>

## 23. Concurrency Models, the GIL, Threads and Pools

### Theory

- **Standard CPython** `GIL: 1 Python thread/core` <!-- ok -->
- **I/O-Bound** `Threads or asyncio` <!-- great -->
- **CPU-Bound** `Processes or Free-Threaded` <!-- great -->

In standard CPython, the **Global Interpreter Lock (GIL)** allows only one thread to execute Python bytecode at a time—protecting CPython's reference counts. Crucially, the GIL is **released** during blocking I/O (sockets, files, `time.sleep`) and in many C extensions (NumPy, hashlib, sqlite3).

1. **When threads shine**: I/O-bound workloads (HTTP requests, DB queries, disk reads) with blocking libraries. Threads overlap waiting time cleanly.
2. **When threads stall**: pure-Python CPU-bound loops under the GIL—threads contend for the GIL and can even run *slower* than a single thread.
3. **Synchronisation**: shared mutable state still needs `threading.Lock` (or `queue.Queue`, which is thread-safe by design) because the GIL switches between bytecode instructions—`counter += 1` is **not** atomic!
4. **`concurrent.futures` (high-level API)**: use `ThreadPoolExecutor` for I/O-bound tasks and `ProcessPoolExecutor` for CPU-bound tasks—same `submit()` / `map()` / `as_completed()` interface.

> **Diagram:** `py-gil-io-vs-cpu` — GIL Behaviour: I/O threads release the GIL while waiting (overlap), while CPU threads take turns on one core. `I/O: T1 waits -> T2 runs` vs `CPU: T1 holds GIL -> T2 blocked`.

> **Interactive animation:** `py-gil-threads-viz`

```python
from concurrent.futures import ThreadPoolExecutor


def fetch_rate(currency):
    rates = {"EUR": 0.92, "GBP": 0.79, "JPY": 150.0}
    return currency, rates[currency]


with ThreadPoolExecutor(max_workers=3) as pool:
    results = dict(pool.map(fetch_rate, ["EUR", "GBP", "JPY"]))

print(results)  # {'EUR': 0.92, 'GBP': 0.79, 'JPY': 150.0}
```

- **Strength — Works with any blocking library.** `ThreadPoolExecutor` parallelises legacy synchronous SDKs in three lines.
- **Weakness — Race conditions and deadlocks.** Never assume the GIL makes your data structures thread-safe; always guard shared writes with a `Lock` or pass messages via `queue.Queue`.

> **Warning**
>
> `x += 1` compiles to `LOAD`, `BINARY_OP`, `STORE`—another thread can interleave between them and lose updates. Always wrap shared mutations in `with lock:`.

Go deeper: [Concurrency Models and the GIL](python-course.html#59-concurrency-gil) and [concurrent.futures: Thread and Process Pools](python-course.html#61-futures) in the full course.

### Questions

1. Protect a shared Spendbook total across worker threads

```text
Two threads each add `1` to `total` 100 times. Show the safe pattern with `threading.Lock` so no updates are lost.
```

#### 1. Context-Managed `threading.Lock` **Thread-Safe**

`with lock:` acquires the mutex before reading/writing and guarantees release even if an exception occurs.

```python
import threading

lock = threading.Lock()
total = 0


def worker():
    global total
    for _ in range(100):
        with lock:
            total += 1


threads = [threading.Thread(target=worker) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(total)  # 200
```

---

<a id="24-asyncio"></a>

## 24. asyncio: Event Loop, Coroutines and Structured Concurrency

### Theory

- **Model** `Single-thread cooperative` <!-- great -->
- **Scale** `10,000+ sockets` <!-- great -->
- **Structuring** `asyncio.TaskGroup (3.11+)` <!-- great -->

`asyncio` runs thousands of concurrent I/O operations on a **single thread** using a cooperative **event loop**. Instead of OS threads switching unpredictably, coroutines voluntarily pause at `await` while waiting for sockets or timers.

1. **Coroutines vs Tasks**: calling `async def fetch():` returns a coroutine object—it does **not** run until awaited or scheduled as a `Task` (`asyncio.create_task()`). Simply awaiting two coroutines in sequence runs them serially, not concurrently!
2. **Structured concurrency (`asyncio.TaskGroup`, 3.11+)**: spawns tasks inside an `async with asyncio.TaskGroup() as tg:` block. All tasks finish before leaving the block; if one fails, the rest are cancelled and errors surface as an `ExceptionGroup`.
3. **Timeouts & cancellation**: wrap waits in `async with asyncio.timeout(5):` (3.11+). Cancellation raises `asyncio.CancelledError` (a `BaseException`) at the current `await`—never swallow it silently.
4. **The golden rule & 3.14 introspection**: **never run blocking I/O or heavy CPU inside `async def`**—it freezes the entire event loop for every task. Offload blocking calls with `await asyncio.to_thread(fn, ...)`. Python 3.14 adds `python -m asyncio ps PID` / `pstree PID` to inspect stuck async tasks live.

> **Diagram:** `py-asyncio-loop` — asyncio Event Loop: one thread multiplexes many tasks, switching whenever a task yields at await. `Event Loop` ↔ `Task A (await HTTP)` | `Task B (await DB)` | `Task C (running)`.

> **Interactive animation:** `py-asyncio-viz`

```python
import asyncio


async def fetch_price(name, delay, price):
    await asyncio.sleep(delay)
    return name, price


async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch_price("Coffee", 0.01, 4.50))
        t2 = tg.create_task(fetch_price("Lunch", 0.01, 12.75))
    return dict([t1.result(), t2.result()])


print(asyncio.run(main()))  # {'Coffee': 4.5, 'Lunch': 12.75}
```

- **Strength — Low memory, huge concurrency, fewer data races.** Switching happens only at explicit `await` points.
- **Weakness — Contagious `async` & blocking hazards.** Libraries must be async-aware (`httpx`, `asyncpg`); one accidental `time.sleep(5)` stalls every request.

> **Warning**
>
> Always keep a strong reference to tasks created with `asyncio.create_task()` (or use `TaskGroup`)—the event loop holds only weak references, so unreferenced background tasks can be garbage-collected mid-flight!

Go deeper: [asyncio: Coroutines, Tasks and the Event Loop](python-course.html#63-asyncio-basics) and [asyncio in Practice](python-course.html#64-asyncio-practice) in the full course.

### Questions

1. Fix sequential `await` so two async calls run concurrently

```text
`a = await fetch(1); b = await fetch(2)` takes `2 * delay`. Rewrite it with `asyncio.TaskGroup` so both run in parallel.
```

#### 1. Schedule Both Tasks Inside `TaskGroup` **1x latency instead of 2x**

`tg.create_task(...)` schedules both coroutines on the event loop immediately before awaiting their completion at the end of the `async with` block.

```python
import asyncio


async def fetch(item, val):
    await asyncio.sleep(0.01)
    return f"{item}={val}"


async def run():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch("a", 1))
        t2 = tg.create_task(fetch("b", 2))
    return [t1.result(), t2.result()]


print(asyncio.run(run()))  # ['a=1', 'b=2']
```

---

<a id="25-free-threading-subinterpreters"></a>

## 25. Multiprocessing, Free Threading (No-GIL) and Subinterpreters

### Theory

- **Multi-Core Classic** `multiprocessing` <!-- good -->
- **Subinterpreters** `concurrent.interpreters (3.14+)` <!-- good -->
- **No-GIL** `Free-Threaded (PEP 779)` <!-- great -->

When pure-Python CPU work must saturate multiple CPU cores, Python now gives you **three** distinct options—each with a different isolation vs overhead trade-off.

1. **`multiprocessing`**: spawns separate OS processes, each with its own Python interpreter and GIL. Highest isolation, but highest startup cost and data must be pickled across processes (or placed in `multiprocessing.shared_memory`). Guard entry points with `if __name__ == "__main__":` (mandatory on `spawn`, the default on macOS/Windows and Linux 3.14+).
2. **Subinterpreters (`concurrent.interpreters`, Python 3.14+, PEP 734)**: multiple isolated Python interpreters inside **one process**, each with its own GIL. Lighter than OS processes, sharing memory safely via message queues or `memoryview`.
3. **Free-Threaded Python (No-GIL, PEP 703 / officially supported in 3.14 via PEP 779, Stable ABI in 3.15 via PEP 803)**: a build (`python3.15t`) with the GIL disabled, letting standard `threading` threads run Python bytecode on multiple cores simultaneously while sharing memory directly.
4. **How to choose**: `asyncio` for 1,000+ I/O connections; `ThreadPoolExecutor` for blocking I/O (or CPU on free-threaded builds); `ProcessPoolExecutor` / subinterpreters for CPU-bound work on standard GIL builds.

> **Diagram:** `py-parallel-models` — Multi-Core Python Models: compare Processes (isolated RAM, pickle IPC), Subinterpreters (1 process, per-interpreter GIL), and Free-Threaded (1 process, shared heap, no GIL). `multiprocessing` | `subinterpreters` | `free-threaded (3.14+/3.15t)`.

> **Interactive animation:** `py-parallel-choice-viz`

```python
import os
from concurrent.futures import ProcessPoolExecutor


def square_sum(n):
    return sum(i * i for i in range(n))


if __name__ == "__main__":
    # Works identically across spawn and fork start methods
    print("CPUs available:", os.cpu_count() >= 1)  # CPUs available: True
    print(square_sum(10))                          # 285
```

- **Strength — True multi-core scaling.** Pick the exact trade-off between memory isolation and zero-copy sharing.
- **Weakness — IPC & extension compatibility.** `multiprocessing` pays pickling overhead; some C extensions still re-enable the GIL on free-threaded builds until rebuilt for PEP 803.

> **Warning**
>
> Never use `fork` start method in a process that already has active threads—forking a multithreaded process can deadlock locks held by other threads. Prefer `spawn` or `forkserver` (Linux default in Python 3.14+).

Go deeper: [multiprocessing](python-course.html#62-multiprocessing) and [Free Threading and Subinterpreters](python-course.html#65-free-threading) in the full course.

### Questions

1. Pick the right concurrency model for three Spendbook workloads

```text
Choose between `asyncio`, `ThreadPoolExecutor`, and `ProcessPoolExecutor` (or free-threaded) for: (A) 5,000 concurrent webhook HTTP calls, (B) 20 blocking legacy SQL queries, (C) compressing 500 MB of pure-Python report data.
```

#### 1. Workload-to-Model Mapping **Decision Rule**

1. **(A) 5,000 HTTP calls** → `asyncio` (lightweight coroutines scale to thousands of sockets).
2. **(B) 20 blocking SQL queries** → `ThreadPoolExecutor` (threads release the GIL during blocking I/O).
3. **(C) Pure-Python CPU crunching** → `ProcessPoolExecutor` (or free-threaded `python3.15t` threads) to run across multiple CPU cores.

---

<a id="unit-8"></a>

## Unit 8 — Internals, Performance, Packaging & Security

Unit 8 closes the loop with production engineering: how CPython executes bytecode and manages memory, how imports and packaging work, how to test and profile real bottlenecks, how to avoid classic security bugs, and a complete Cheat Sheet.

---

<a id="26-memory-gc-and-cpython"></a>

## 26. CPython Internals: Bytecode, Frames, Reference Counting and GC

### Theory

- **Primary Memory** `Reference counting` <!-- great -->
- **Cycle Collector** `Generational / Incremental GC` <!-- good -->
- **Execution** `Specialising adaptive VM` <!-- great -->

Knowing how CPython executes your code and reclaims memory explains why Python behaves the way it does—from `dis` bytecode output to why reference cycles linger.

1. **Bytecode & frames**: CPython compiles each function into a `code` object (`fn.__code__`) of stack-based instructions (inspectable with `dis.dis(fn)`). Each call pushes a frame holding local variables and an evaluation stack. Since Python 3.11, the **specialising adaptive interpreter** rewrites hot bytecode instructions in place for observed types (e.g., `int + int`), and Python 3.13–3.15 adds an **upgraded experimental JIT** compiler.
2. **Reference counting**: every `PyObject` carries `ob_refcnt`. When a reference count drops to `0`, CPython frees the object **immediately**—no waiting for a GC pause.
3. **Cyclic garbage collector**: reference counting alone cannot free cycles (`a.next = b; b.next = a`). CPython runs a cyclic GC (improved to **incremental GC** in Python 3.14 to cut pause spikes) that scans container objects and breaks unreachable cycles.
4. **Weak references (`weakref`)**: reference an object without keeping it alive—useful for caches and observer registries so entries vanish automatically once no strong reference remains.

> **Diagram:** `py-refcount-gc` — Memory Management: normal objects free immediately at refcount == 0; unreachable cycles wait for the cyclic GC. `x = [1, 2] (rc=1) -> del x (rc=0 -> freed)` vs `a <-> b (rc=1 each -> cyclic GC sweeps)`.

> **Interactive animation:** `py-cpython-gc-viz`

```python
import dis, sys


def add_tax(price):
    return price * 1.08


# Inspect reference count and bytecode instruction count
items = [4.50, 12.75]
print("refcount >= 2:", sys.getrefcount(items) >= 2)  # refcount >= 2: True
ops = [ins.opname for ins in dis.get_instructions(add_tax)]
print("LOAD_FAST" in ops, "RETURN_VALUE" in ops)      # True True
```

- **Strength — Immediate deterministic reclamation for non-cyclic objects.** Low memory footprint without stop-the-world pauses for everyday code.
- **Weakness — Reference cycles & `__del__` surprises.** Never rely on `__del__` for closing files or sockets—use context managers (`with`).

> **Warning**
>
> `sys.getrefcount(obj)` always reports at least `1` higher than expected because passing `obj` as an argument to `getrefcount()` itself creates a temporary reference.

Go deeper: [Object Lifetime: Reference Counting, Garbage Collection and weakref](python-course.html#43-object-lifetime) and [CPython Internals: Bytecode, Frames and the Evaluation Loop](python-course.html#70-cpython-internals) in the full course.

### Questions

1. Explain why a self-referencing list is not freed by reference counting alone

```text
You create `a = []; a.append(a); del a`. Why is `a`'s reference count still `1`, and what eventually frees it?
```

#### 1. Cyclic GC Collects Unreachable Cycles **Automatic in CPython**

`a` holds a reference to itself, so `del a` drops its count from `2` to `1`. The cyclic garbage collector (`gc`) detects that no external root can reach the cycle and reclaims it.

```python
import gc

a = []
a.append(a)
del a
collected = gc.collect()
print("cycle collected:", collected >= 1)  # cycle collected: True
```

---

<a id="27-import-system-and-packaging"></a>

## 27. The Import System, Lazy Imports and Modern Packaging

### Theory

- **Cache** `sys.modules` <!-- great -->
- **3.15 Startup** `lazy import (PEP 810)` <!-- great -->
- **Config** `pyproject.toml (PEP 621)` <!-- great -->

Understanding `import` stops circular-import headaches, and modern `pyproject.toml` packaging makes sharing or deploying Python projects clean and reproducible.

1. **How `import foo` works**: CPython checks `sys.modules["foo"]` first (cache hit = instant return). On a miss, it asks `sys.meta_path` **finders** to locate a `ModuleSpec`, creates an empty module object, inserts it into `sys.modules` *before* executing its body (preventing infinite recursion on cycles), then runs the **loader**.
2. **Circular imports**: happen when `a.py` imports `b.py` at top level while `b.py` imports an attribute from `a.py` that hasn't been defined yet. Fix by extracting shared types into a third module, moving the import inside a function, or using `if TYPE_CHECKING:` for type-only imports.
3. **Explicit lazy imports (Python 3.15, PEP 810)**: `lazy import json` or `lazy from pathlib import Path` defers loading the module until its name is first accessed—dramatically speeding up CLI startup when optional modules are unused.
4. **Modern packaging**: declare name, version, dependencies and entry points in `pyproject.toml`; build **wheels** (`.whl`, pre-built fast installs) and **sdists** (`.tar.gz`, source archives) with `python -m build` or `uv build`; use a `src/` layout so tests always import the installed package rather than accidental local files.

> **Diagram:** `py-import-lifecycle` — Import Resolution: sys.modules cache is checked first; misses run meta_path finders and loaders before caching. `import mod` → `In sys.modules?` → `Yes: return cached` | `No: find -> register -> exec -> return`.

> **Interactive animation:** `py-import-viz`

```python
import sys

# A module executes once and stays cached in sys.modules
import json
print("json" in sys.modules)              # True
print(sys.modules["json"] is json)        # True
```

- **Strength — Single-file project metadata.** `pyproject.toml` unifies build backends (`hatchling`, `setuptools`), linters (`ruff`), type checkers (`mypy`/`pyright`) and `pytest`.
- **Weakness — Lazy imports defer `ImportError`.** With Python 3.15's `lazy import`, a missing dependency fails at first use rather than startup—always test those paths in CI.

> **Warning**
>
> Never depend on import side effects (like registering plugins) from a `lazy import`—if the name is never referenced, the module never executes.

Go deeper: [The Import System](python-course.html#47-import-system) and [Packaging and Dependency Management](python-course.html#48-packaging) in the full course.

### Questions

1. Break a circular import used only for type hints

```text
`models.py` needs `Spendbook` from `store.py` only in a type annotation, and `store.py` imports `Entry` from `models.py`. How do you break the cycle cleanly?
```

#### 1. `typing.TYPE_CHECKING` Guard **Zero Runtime Import**

`TYPE_CHECKING` is `True` for static type checkers and `False` at runtime, breaking the runtime import cycle completely.

```python
from typing import TYPE_CHECKING

print("Runtime TYPE_CHECKING:", TYPE_CHECKING)  # Runtime TYPE_CHECKING: False
```

---

<a id="28-testing-profiling-performance"></a>

## 28. Testing at Scale, Profiling and Performance

### Theory

- **Test Runner** `pytest` <!-- great -->
- **Rule #1** `Measure before optimising` <!-- great -->
- **3.15 Profiler** `profiling.sampling (Tachyon)` <!-- great -->

Fast, reliable Python projects rely on structured `pytest` suites and profiling-driven optimisation—never guessing where time or memory goes.

1. **`pytest` at scale**: use **fixtures** (`@pytest.fixture`) for reusable setup/teardown (temp dirs via built-in `tmp_path`), **`@pytest.mark.parametrize`** to run one test across many inputs, and **`monkeypatch`** to override env vars, clocks or network calls cleanly.
2. **Measure before optimising**: use `timeit` for micro-benchmarks, `cProfile` / `profiling.tracing` (3.15) for deterministic call counts, **`profiling.sampling` (Tachyon, Python 3.15 PEP 799)** for near-zero-overhead production sampling & flamegraphs, and **`tracemalloc`** for pinpointing memory leaks.
3. **High-leverage Python speedups (in order)**: (1) better algorithm/data structure (`set` lookup instead of `list` scan), (2) move tight loops into built-ins/C (`sum`, `"".join`, `sorted`, comprehensions), (3) cache pure computations (`@functools.cache`), (4) use NumPy/Polars or C/Rust extensions for heavy numeric work.
4. **Python 3.15 frame pointers (PEP 831)**: enabled by default so OS profilers (`perf`) and Tachyon capture accurate call stacks in production.

> **Diagram:** `py-perf-ladder` — Performance Optimisation Ladder: fix algorithm and data structures first, then built-ins/C, before reaching for native extensions. `1. Profile (Tachyon/cProfile)` → `2. Algorithm & dict/set` → `3. Built-ins & __slots__` → `4. C/Rust / NumPy`.

> **Interactive animation:** `py-perf-viz`

```python
import timeit

# Classic Python speedup: O(N) list scan vs O(1) set lookup
data_list = list(range(1000))
data_set = set(data_list)

t_list = timeit.timeit(lambda: 999 in data_list, number=5000)
t_set = timeit.timeit(lambda: 999 in data_set, number=5000)
print("set is faster:", t_set < t_list)  # set is faster: True
```

- **Strength — Huge wins from small idiomatic changes.** Switching a list membership check to a `set` often yields 100x+ speedups with one line of code.
- **Weakness — Premature micro-optimisation.** Hand-rolling ugly code before profiling wastes time and hurts maintainability.

> **Warning**
>
> Never benchmark with a single `time.time()` call—use `time.perf_counter()` or `timeit`, which use monotonic high-resolution clocks and average over many runs.

Go deeper: [Testing with pytest](python-course.html#67-pytest) and [Profiling and Performance](python-course.html#69-profiling-performance) in the full course.

### Questions

1. Find the top memory-allocating line using `tracemalloc`

```text
Start `tracemalloc`, allocate a 10,000-item list, and verify `tracemalloc.get_traced_memory()` reports positive current and peak bytes.
```

#### 1. `tracemalloc` Snapshot **Built-in Memory Profiler**

`tracemalloc` tracks every Python heap allocation back to its exact file and line number with no external tools.

```python
import tracemalloc

tracemalloc.start()
rows = [f"item-{i}" for i in range(1000)]
current, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
print("peak >= current > 0:", peak >= current > 0)  # peak >= current > 0: True
```

---

<a id="29-security-and-python-versions"></a>

## 29. Security Pitfalls and Modern Python (3.10–3.15)

### Theory

- **Never Untrusted** `pickle, eval, shell=True` <!-- bad -->
- **Tokens** `secrets (not random)` <!-- great -->
- **3.14+ Safe DSL** `t-strings (PEP 750)` <!-- great -->

Most Python security incidents come from five well-known traps—and recent Python releases (3.10–3.15) directly address both safety and ergonomics.

1. **Five critical security rules**:
   1. **Never unpickle untrusted data**: `pickle.loads()` executes arbitrary code—use `json` instead.
   2. **Never pass user input to `eval()` / `exec()` or `yaml.load()`**: use `ast.literal_eval()` for literals and `yaml.safe_load()` for YAML.
   3. **Never concatenate SQL or HTML strings**: use parameterised queries (`?` / `%s`), `html.escape()`, or **Python 3.14+ template strings (`t"..."`, PEP 750)** which separate static template parts from interpolated values so libraries can auto-escape safely.
   4. **Never pass untrusted input with `subprocess.run(..., shell=True)`**: pass a list of args (`["grep", term, path]`) with `shell=False` (the default).
   5. **Use `secrets` (not `random`)** for passwords, tokens and API keys, and `hmac.compare_digest()` to compare secrets without timing leaks.
2. **Modern Python milestones (3.10 → 3.15)**:
   1. **3.10**: `match/case`, `X | Y` unions, `@dataclass(slots=True)`.
   2. **3.11**: `ExceptionGroup`/`except*`, `asyncio.TaskGroup`, `tomllib`, specialising adaptive interpreter (~25% faster).
   3. **3.12**: PEP 695 generic syntax (`def f[T]`, `type Alias = ...`), `itertools.batched`, flexible f-strings.
   4. **3.13**: Improved interactive REPL, experimental free-threading & JIT, PEP 594 dead-battery removals.
   5. **3.14**: Officially supported free-threading (PEP 779), deferred annotations (PEP 649/749), `t-strings` (PEP 750), `concurrent.interpreters` (PEP 734), `compression.zstd` (PEP 784), incremental GC.
   6. **3.15**: `lazy import` (PEP 810), `frozendict` (PEP 814), `sentinel` (PEP 661), UTF-8 default (PEP 686), `*`/`**` unpacking in comprehensions (PEP 798), `profiling.sampling` Tachyon (PEP 799), upgraded JIT.

> **Diagram:** `py-security-traps` — Safe vs Unsafe Python Patterns: replace eval, pickle, shell=True, random, and SQL string concat with their safe stdlib equivalents. `eval -> ast.literal_eval`, `pickle -> json`, `shell=True -> arg list`, `random -> secrets`, `f-SQL -> ? / t-strings`.

> **Interactive animation:** `py-security-viz`

```python
import ast, hmac, secrets

# Safe literal parsing + cryptographic token + constant-time compare
parsed = ast.literal_eval("['food', 4.5]")
token = secrets.token_hex(8)
print(parsed, len(token))                          # ['food', 4.5] 16
print(hmac.compare_digest(token, token))           # True
```

- **Strength — Safe defaults in stdlib.** `ast.literal_eval`, `secrets`, `hmac.compare_digest`, `sqlite3` `?` placeholders and `t-strings` make secure code concise.
- **Weakness — Catastrophic regex backtracking (ReDoS).** Nested quantifiers like `(a+)+$` on untrusted input can freeze a CPU core—keep patterns linear or bound input length.

> **Warning**
>
> `random` uses the Mersenne Twister PRNG, whose internal state can be recovered after observing 624 outputs. Never generate session IDs, reset tokens or passwords with `random`.

Go deeper: [Security Pitfalls in Python Code](python-course.html#71-security) and [Python Versions and Upgrading: 3.10 to 3.15](python-course.html#74-versions-upgrading) in the full course.

### Questions

1. Parse a user-supplied list literal safely without `eval()`

```text
Given user text `raw = "[10, 20, 30]"`, parse it safely so malicious input like `"__import__('os').system('id')"` raises `ValueError` instead of executing.
```

#### 1. `ast.literal_eval` **Safe Literal Parser**

`ast.literal_eval` only evaluates Python literals (strings, numbers, tuples, lists, dicts, booleans, `None`) and rejects function calls or attribute access.

```python
import ast

print(ast.literal_eval("[10, 20, 30]"))  # [10, 20, 30]
try:
    ast.literal_eval("__import__('os').system('id')")
except ValueError:
    print("Blocked unsafe expression")   # Blocked unsafe expression
```

---

<a id="30-cheat-sheet"></a>

## 30. Cheat Sheet

### Theory

Everything taught in this crash course on one page—use it to revise Python from fundamentals to internals in minutes.

#### The Whole Subject at a Glance

**Unit 1 — The Mental Model & Core Values**

1. [Topic 1 — Python in One Picture](#1-python-in-one-picture): `.py` compiles to bytecode for the CPython VM; every variable is a name pointing to a heap object.
2. [Topic 2 — Names, Objects, Identity and Mutability](#2-names-objects-mutability): assignment rebinds names (`=` never copies); use `==` for value, `is` only for singletons (`None`).
3. [Topic 3 — Numbers, Strings, f-strings and Bytes](#3-numbers-strings-bytes): arbitrary-precision `int`, `Decimal` for money, Unicode `str` vs UTF-8 `bytes` (UTF-8 default in 3.15).
4. [Topic 4 — Conditions, Truthiness, Loops and match/case](#4-control-flow-and-loops): empty containers are falsy; iterate with `enumerate`/`zip(..., strict=True)`; `for ... else` runs when no `break` hits.

**Unit 2 — Built-in Collections**

5. [Topic 5 — Lists, Tuples, Slicing and Unpacking](#5-lists-and-tuples): `list` is a dynamic array (`O(1)` append, `O(N)` `pop(0)`); `tuple` is immutable and hashable; `sorted()` returns new list.
6. [Topic 6 — Dictionaries, Sets and Hashability](#6-dicts-and-sets): `O(1)` hash tables, insertion-ordered `dict`, set algebra (`& | - ^`), keys must be hashable; 3.15 adds `frozendict`.
7. [Topic 7 — Comprehensions and Generator Expressions](#7-comprehensions): concise map/filter; `(expr for x in it)` streams in `O(1)` RAM; 3.15 allows `*`/`**` unpacking inside comprehensions.

**Unit 3 — Functions, Errors and Files**

8. [Topic 8 — Functions, Arguments and LEGB Scope](#8-functions-and-scope): `/` positional-only, `*` keyword-only, LEGB lookup, closures; never use a mutable default (`[]`/`{}`).
9. [Topic 9 — Exceptions](#9-exceptions): prefer EAFP; narrow `try:`, `else:` for success-only code, `finally:` for cleanup; chain with `raise ... from exc`.
10. [Topic 10 — Files, pathlib, Context Managers and JSON/CSV](#10-files-paths-and-formats): `pathlib.Path` + `with open(..., encoding="utf-8")`; `json`, `csv` (`newline=""`), `tomllib`; atomic `os.replace`.

**Unit 4 — Objects, Modules and Everyday Tooling**

11. [Topic 11 — Classes, Instances and Inheritance](#11-classes-and-objects): instance state in `__dict__`, shared methods on class; keep mutable state in `__init__`; favour composition.
12. [Topic 12 — Dataclasses, Enums and Named Tuples](#12-dataclasses-and-enums): `@dataclass(frozen=True, slots=True)` eliminates boilerplate; `StrEnum` replaces magic strings; `NamedTuple` for tiny records.
13. [Topic 13 — Modules, Packages, Virtual Environments and pip](#13-modules-packages-venv): guard CLI scripts with `if __name__ == "__main__":`; isolate every project with `.venv` + `pyproject.toml`.
14. [Topic 14 — Standard Library Essentials](#14-stdlib-essentials): `collections`, UTC `datetime` + `zoneinfo`, raw-string `re`, parameterised `sqlite3`, `argparse`, `logging`, `subprocess.run`.
15. [Topic 15 — Reading Tracebacks, Debugging and Testing Basics](#15-tracebacks-and-debugging): read tracebacks bottom-up; debug with `f"{x=}"` and `breakpoint()`; test with `pytest` + `assert`.

**Unit 5 — The Python Data Model & Protocols**

16. [Topic 16 — The Data Model: Special (Dunder) Methods](#16-data-model-dunders): syntax dispatches to class dunders (`__repr__`, `__eq__`, `__len__`, `__add__`); return `NotImplemented` for unsupported operands.
17. [Topic 17 — Iterators, Generators and itertools](#17-iterators-and-generators): `__iter__`/`__next__`, `yield` pauses state in `O(1)` RAM, `yield from`, `itertools` (`islice`, `chain`, `groupby`, `batched`).
18. [Topic 18 — Decorators and functools](#18-decorators-and-functools): `@dec` wraps at definition time; always use `@functools.wraps`; `@cache`/`@lru_cache`, `partial`, `singledispatch`.
19. [Topic 19 — Context Managers and contextlib](#19-context-managers): `__enter__`/`__exit__`, `@contextmanager` with `try/finally`, `ExitStack` for dynamic resources, `suppress`.

**Unit 6 — Object-Oriented Internals & Type System**

20. [Topic 20 — Attribute Lookup, Properties, Descriptors and `__slots__`](#20-attributes-properties-descriptors): lookup order is data descriptor → `obj.__dict__` → non-data descriptor/class → `__getattr__`; `__slots__` cuts RAM.
21. [Topic 21 — MRO, ABCs, Protocols and Class Creation](#21-mro-abcs-metaclasses): C3 MRO + cooperative `super()`; `ABC` (nominal) vs `Protocol` (structural); prefer `__init_subclass__` over metaclasses.
22. [Topic 22 — Type Hints, Generics and Static Type Checking](#22-type-hints-and-generics): checked by `mypy`/`pyright` (not CPython); modern `[T]` & `X | None`; deferred annotations in 3.14+ (PEP 649).

**Unit 7 — Concurrency & Parallelism**

23. [Topic 23 — Concurrency Models, the GIL, Threads and Pools](#23-gil-threads-and-pools): GIL serialises pure-Python CPU threads but releases on I/O; guard shared writes with `Lock` or `Queue`; `concurrent.futures`.
24. [Topic 24 — asyncio](#24-asyncio): single-thread cooperative event loop for 10,000+ sockets; use `TaskGroup` & `timeout`; never block the loop (`asyncio.to_thread`).
25. [Topic 25 — Multiprocessing, Free Threading (No-GIL) and Subinterpreters](#25-free-threading-subinterpreters): `multiprocessing` (isolated processes), `concurrent.interpreters` (3.14+), free-threaded `python3.15t` (PEP 779/803).

**Unit 8 — Internals, Performance, Packaging & Security**

26. [Topic 26 — CPython Internals, Reference Counting and GC](#26-memory-gc-and-cpython): stack-based bytecode + adaptive specialising VM + experimental JIT; immediate refcounting + cyclic/incremental GC + `weakref`.
27. [Topic 27 — The Import System, Lazy Imports and Modern Packaging](#27-import-system-and-packaging): `sys.modules` cache + `meta_path` finders; `TYPE_CHECKING` breaks cycles; 3.15 `lazy import`; `src/` + `pyproject.toml` + wheels.
28. [Topic 28 — Testing at Scale, Profiling and Performance](#28-testing-profiling-performance): `pytest` fixtures/parametrize/monkeypatch; profile with `timeit`, `cProfile`, 3.15 `profiling.sampling` (Tachyon) and `tracemalloc`.
29. [Topic 29 — Security Pitfalls and Modern Python (3.10–3.15)](#29-security-and-python-versions): never untrusted `pickle`/`eval`/`shell=True`; use `secrets`, `?` SQL / `t-strings`; key features from 3.10 through 3.15.

#### Syntax, Commands and Templates

1. **Virtual environment & running a package module**:
   ```text
   python3 -m venv .venv && source .venv/bin/activate
   python3 -m pip install -e ".[dev]"
   python3 -m spendbook.cli
   ```
2. **Safe file I/O + JSON**:
   ```text
   from pathlib import Path; import json
   data = json.loads(Path("data.json").read_text(encoding="utf-8"))
   ```
3. **Immutable slotted dataclass**:
   ```text
   @dataclass(frozen=True, slots=True)
   class Entry:
       name: str
       cents: int
       tags: tuple[str, ...] = ()
   ```
4. **Decorator with `@wraps`**:
   ```text
   def dec(fn):
       @functools.wraps(fn)
       def wrapper(*args, **kwargs):
           return fn(*args, **kwargs)
       return wrapper
   ```
5. **Structured async concurrency**:
   ```text
   async with asyncio.timeout(5), asyncio.TaskGroup() as tg:
       t1 = tg.create_task(fetch_a())
       t2 = tg.create_task(fetch_b())
   ```
6. **Profiling & inspecting live processes (Python 3.14–3.15)**:
   ```text
   python3 -m profiling.sampling run script.py --flamegraph   # 3.15 Tachyon
   python3 -m asyncio pstree <PID>                            # 3.14+ async tasks
   ```

#### Numbers, Defaults and Limits

1. **Current stable release**: Python **3.15.3** (3.15.0 released 9 Oct 2026; 3.15.3 released 8 Dec 2026).
2. **Default recursion limit**: `sys.getrecursionlimit()` is **`1000`** frames.
3. **Small integer cache (CPython)**: `-5` through `256` (implementation detail—never use `is` for numbers).
4. **Default text encoding**: **UTF-8** everywhere since Python 3.15 (PEP 686); OS locale before 3.15.
5. **GIL switch interval**: `sys.getswitchinterval()` defaults to **`0.005` seconds (5 ms)**.
6. **Container average complexities**: `list` index/append `O(1)`, `pop(0)`/`in` `O(N)`; `deque` ends `O(1)`; `dict`/`set` lookup/insert `O(1)` average; Timsort `O(N log N)` stable.
7. **Tachyon sampling profiler (3.15)**: up to **1,000,000 Hz** out-of-process sampling with near-zero runtime overhead.

#### When You See X, Use Y

1. **Exact money or tax math** → `decimal.Decimal("...")` or integer cents (never `float`).
2. **Frequent `x in collection` checks** → `set` or `dict` (`O(1)`), not `list` (`O(N)`).
3. **FIFO queue (`append` + `popleft`)** → `collections.deque`, not `list.pop(0)`.
4. **Millions of small records** → `@dataclass(slots=True)` or `NamedTuple`.
5. **Fixed set of string choices** → `enum.StrEnum`.
6. **Streaming multi-GB file** → generator pipeline + `for line in f:` (`O(1)` RAM).
7. **Dynamic number of `with` resources** → `contextlib.ExitStack`.
8. **Register subclasses automatically** → `__init_subclass__` (before writing a metaclass).
9. **Accept read-only sequence in type hint** → `collections.abc.Sequence[T]` (not `list[T]`).
10. **1,000+ concurrent network calls** → `asyncio` + `TaskGroup`.
11. **20 blocking legacy I/O calls** → `concurrent.futures.ThreadPoolExecutor`.
12. **Heavy pure-Python CPU work** → `ProcessPoolExecutor`, `concurrent.interpreters` (3.14+), or free-threaded `python3.15t`.
13. **Parse untrusted literal or YAML** → `ast.literal_eval()` / `yaml.safe_load()` (never `eval`/`pickle`).

#### Easily Confused Terms

1. **`==` vs `is`**: value equality vs same object in memory (`id(a) == id(b)`).
2. **`list.sort()` vs `sorted()`**: mutates list in place and returns `None` vs works on any iterable and returns a new list.
3. **Iterable vs Iterator**: object you can loop over repeatedly (`__iter__`) vs single-use stateful stream (`__next__`).
4. **Shallow copy vs Deep copy**: copies only the outer container (nested mutables shared) vs recursively copies nested objects too.
5. **`__repr__` vs `__str__`**: unambiguous developer representation vs human-friendly display text.
6. **`@classmethod` vs `@staticmethod`**: receives the class `cls` as first argument (supports subclassing) vs plain function namespaced inside a class.
7. **`ABC` vs `typing.Protocol`**: nominal subtyping (must inherit) vs structural subtyping (duck typing checked statically).
8. **`multiprocessing` vs `threading` vs `asyncio`**: separate OS processes (multi-core CPU) vs OS threads sharing memory (blocking I/O or free-threaded CPU) vs single-thread cooperative event loop (massive I/O).
9. **f-string vs t-string (3.14+)**: immediately evaluates to `str` vs returns a `Template` object separating static text from interpolated values for safe escaping.
10. **`sdist` vs `wheel`**: source archive that may need a compiler at install time vs pre-built `.whl` archive that unzips directly.

#### Common Mistakes and Fixes

1. **Symptom: list passed as default argument retains old items across calls.** Cause: `def f(x=[]):` evaluates `[]` once at `def` time. Fix: use `def f(x=None): x = [] if x is None else x`.
2. **Symptom: mutating `grid[0][0]` changes every row.** Cause: `[[0]*3]*2` repeats the same inner list reference. Fix: `[[0]*3 for _ in range(2)]`.
3. **Symptom: `UnboundLocalError` on a global variable.** Cause: assigning to the name later in the function marks it local for the whole function. Fix: avoid mutating globals, or pass and return values explicitly.
4. **Symptom: all lambdas created in a loop return the final loop value.** Cause: closures capture variables by reference (late binding). Fix: bind the current value as a default arg (`lambda i=i: i`).
5. **Symptom: `AttributeError: module 'json' has no attribute 'loads'`.** Cause: local file named `json.py` shadows the stdlib module. Fix: rename your local file and delete stale `.pyc`.
6. **Symptom: `asyncio` server stalls for all users during one request.** Cause: synchronous blocking I/O or CPU loop inside `async def`. Fix: use an async driver or `await asyncio.to_thread(...)`.
7. **Symptom: `x = my_list.sort()` leaves `x` as `None`.** Cause: `.sort()` mutates in place. Fix: use `x = sorted(my_list)` or call `my_list.sort()` without assigning.
8. **Symptom: `0.1 + 0.2 == 0.3` is `False`.** Cause: IEEE 754 binary floating-point representation. Fix: use `math.isclose()` for floats or `Decimal("0.1")` for money.

#### Also Good to Know

Minor and left-out areas that did not need their own crash-course topic, and when they matter:

1. **Native extensions (`ctypes`, `cffi`, Cython, PyO3/Rust, C API & PEP 803 Stable ABI)**: drop into C or Rust when profiling proves pure-Python CPU loops are the bottleneck.
2. **Low-level binary views (`memoryview`, `array`, `struct`, buffer protocol)**: zero-copy slicing of large byte buffers and C structs for networking, images, and numerical libraries.
3. **Built-in GUI/TUI toolkits (`tkinter`, `turtle`, `curses`, `cmd`)**: lightweight desktop dialogs, teaching graphics, terminal UIs, and interactive command shells without external installs.
4. **Older/lower-level stdlib modules (`xml.etree.ElementTree`, `configparser`, `urllib.request`, `http.server`, `socket`)**: useful when zero dependencies are required; most apps prefer `httpx`/`fastapi`/`lxml` in production.
5. **Advanced runtime hooks (`doctest`, `faulthandler`, `sys.monitoring` PEP 669, `sys.remote_exec` PEP 768)**: crash stack dumps on segfaults, low-overhead coverage/debuggers, and safe external debugger attachment (3.14+).
6. **Recent focused additions**: `compression.zstd` (3.14 PEP 784), `math.integer` (3.15), `sentinel` built-in (3.15 PEP 661), and `.start` package startup config files (3.15 PEP 829).
7. **Alternative Python runtimes**: **PyPy** (tracing JIT for long-running pure-Python services), **MicroPython** (microcontrollers), and **Pyodide** (CPython compiled to WebAssembly in the browser).
8. **Left out of this crash course**: Python 2 (end-of-life since January 2020), removed "dead battery" stdlib modules from PEP 594 (`cgi`, `imghdr`, `telnetlib`, etc., removed in 3.13), legacy `distutils`/`setup.py` packaging (removed in 3.12), and third-party ecosystems like Django, FastAPI, NumPy, pandas and PyTorch.

#### Where to Go Next

1. [Python Course](python-course.html): the full 79-topic deep-dive course on this site (with 295 worked questions, 313 animations, 452 diagrams, and the complete Spendbook case study).
2. [Programming Languages Catalog](../programming-languages.html): all language courses on TechToday.
3. [Data Structures and Algorithms](../../dsa/dsa-my-course.html): algorithmic problem solving with Python & JavaScript.
4. [Machine Learning Course](../../machine-learning/machine-learning-course.html): where Python powers real data and ML pipelines.
5. [Python 3.15 Documentation](https://docs.python.org/3.15/): the authoritative official reference.
6. [The Python Tutorial](https://docs.python.org/3.15/tutorial/index.html): official guided tour.
7. [The Python Language Reference](https://docs.python.org/3.15/reference/index.html): exact syntax, data model and execution rules.
8. [The Python Standard Library](https://docs.python.org/3.15/library/index.html): every built-in and stdlib module.
9. [What's New in Python 3.15](https://docs.python.org/3.15/whatsnew/3.15.html): full release highlights and porting notes.
10. [Python Packaging User Guide](https://packaging.python.org/): modern `pyproject.toml`, wheels, and publishing.
