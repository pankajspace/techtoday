<!--
Source: python-course.html
Title: Python Course | TechToday
Description: A complete Python course from everyday fundamentals (variables, collections, functions, OOP, files) to CPython internals, descriptors, generators, decorators, typing, asyncio, concurrency, and testing.
-->

<a id="python-course"></a>

# Python

Updated on 29 Dec 2026

This course runs from everyday Python fundamentals to CPython internals and production engineering on one page. Start with **Basic** (Topics 1–16) to get productive quickly, then move into **Advanced** (Topics 17–42) once the core syntax feels natural. Every teaching topic ends with worked questions, so try to answer before you open the solution. Press **Play** on the interactive animations to watch each mechanism step through in real time. The code was run with Python 3.14.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [Hello Python & How It Runs](#1-hello-python)
2. [Variables, Names & Core Types](#2-variables-and-types)
3. [Operators & Expressions](#3-operators)
4. [Strings & Formatting](#4-strings)
5. [Control Flow](#5-control-flow)
6. [Loops & Iteration](#6-loops)
7. [Lists & Tuples](#7-lists-and-tuples)
8. [Dictionaries & Sets](#8-dicts-and-sets)
9. [Comprehensions](#9-comprehensions)
10. [Functions](#10-functions)
11. [Classes & OOP Basics](#11-classes-basics)
12. [Error Handling](#12-error-handling)
13. [Modules, Packages & Imports](#13-modules-and-imports)
14. [File I/O & Context Managers](#14-file-io)
15. [Virtual Environments & Packages](#15-virtual-environments)
16. [Basic Recap](#16-basic-recap)

**Advanced**

17. [CPython Object Model & Memory](#17-object-model-and-memory)
18. [Scope, Namespaces & Closures](#18-scope-and-closures)
19. [Advanced Functions: `*args`, `**kwargs`, `/` & `*`](#19-advanced-functions)
20. [Unpacking, Destructuring & Pattern Matching](#20-unpacking-and-matching)
21. [Strings, Bytes & Encoding In Depth](#21-strings-and-encoding)
22. [OOP In Depth: Inheritance, MRO & Composition](#22-oop-in-depth)
23. [Magic / Dunder Methods (Data Model)](#23-dunder-methods)
24. [Descriptors & Attribute Lookup](#24-descriptors)
25. [Dataclasses & Enums](#25-dataclasses-and-enums)
26. [Iterators & Generators](#26-iterators-and-generators)
27. [Decorators](#27-decorators)
28. [Context Managers In Depth](#28-context-managers)
29. [Functional Tools: `map`, `filter`, `reduce` & `functools`](#29-functional-tools)
30. [Type Hints & Static Typing](#30-type-hints)
31. [Collections & `itertools` Deep Dive](#31-collections-and-itertools)
32. [Regular Expressions (`re`)](#32-regular-expressions)
33. [Date, Time & Timezones (`datetime`, `zoneinfo`)](#33-datetime)
34. [Advanced File I/O, Serialization & Logging](#34-files-serialization-logging)
35. [Async / Await (`asyncio`)](#35-asyncio)
36. [Threading, Multiprocessing & the GIL](#36-concurrency-and-gil)
37. [Packaging, Dependency Management & Tooling](#37-packaging-and-tooling)
38. [Testing & Debugging](#38-testing-and-debugging)
39. [Pythonic Idioms, Pitfalls & Performance](#39-pythonic-idioms)
40. [Case Study: The Nightly Order Importer](#40-case-study)
41. [How to Approach Different Kinds of Python Problems](#41-how-to-approach)
42. [Mental Models & Visualisation Guide](#42-mental-models)
43. [Tips, Heuristics & Common Pitfalls](#43-tips-and-pitfalls)
44. [Cheat Sheet, Templates & Where to Go Next](#44-cheat-sheet)
---

<a id="basic"></a>

## Basic

The everyday fundamentals you use every week — values, collections, functions, classes, files, and environments. If you stop after Topic 16, you can write clean, idiomatic Python scripts and small applications.

<a id="unit-1"></a>

## Unit 1 — Core Foundations

How Python executes your code, how names bind to objects, and the core building blocks of expressions, text, branching, and loops.

<a id="1-hello-python"></a>

## 1. Hello Python & How It Runs

### Theory

- **Execution** `Bytecode VM` <!-- great -->
- **Typing** `Dynamic, Strong` <!-- good -->
- **Blocks** `4-space indent` <!-- great -->
- **Entry** `python3 app.py` <!-- good -->

Python is an **interpreted, bytecode-compiled** language. You never run a separate compile step yourself: when you run `python3 app.py`, CPython reads the source file, parses it into an Abstract Syntax Tree (AST), compiles it into compact **bytecode** instructions (cached in `__pycache__/*.pyc` for imported modules), and executes those instructions on the CPython Virtual Machine. Because execution happens top to bottom at runtime, statements like `def` and `class` are executable code — nothing is hoisted ahead of time, and type errors surface only when a line actually runs.

> **Analogy** 🎬
>
> **Picture it — a chef reading a recipe card line by line**
>
> A compiled language like C translates the entire recipe into machine movements before entering the kitchen. Python translates each recipe into shorthand notes (bytecode) on the fly and executes one step at a time. You can taste and tweak immediately, though a typo on step 9 only shows up when the chef reaches step 9.

> **Diagram:** `py-source-to-bytecode` — python3 app.py: one line becomes bytecode, then the VM runs it. `total = price * 2` → parse → AST `Assign(BinOp *)` → compile → bytecode (`LOAD_NAME price`, `LOAD_CONST 2`, `BINARY_OP *`, `STORE_NAME total`) → CPython VM runs it step by step → `total = 20`.

> **Interactive animation:** `py-exec-pipeline` — rendered by the page script in the HTML version.

Python uses **indentation** (4 spaces by convention, PEP 8) instead of `{ }` braces to define blocks. Comments starting with `#` are discarded by the tokenizer, whereas a triple-quoted string as the first statement of a module, function, or class is stored on its `__doc__` attribute and read by `help()`.

> **Diagram:** `indentation-blocks` — Indentation is the block: step in to enter, step back out to leave. `def greet(name):` at 0 spaces → `if name:` at 4 spaces (inside `greet`) → `return f"Hello, {name}!"` at 8 spaces (inside the `if`) → back to 4 spaces (the `if` is over) → back to 0 spaces (the `def` is over).

```bash
python3 --version
# Python 3.14.6
python3 hello.py
# Hello, Python!
```

```python
# Comments explain intent; docstrings attach to __doc__
def greet(name):
    """Return a friendly greeting."""
    return f"Hello, {name}!"

print(greet("Python"))   # Hello, Python!
print(greet.__doc__)     # Return a friendly greeting.
```

#### When to Use It & How to Approach Problems with It

1. **Want to try an idea right now?** Run `python3` to open the REPL, then explore objects with `dir(obj)` and `help(obj)`.
2. **An error shows up only halfway through a run?** Python finds type errors when the line runs, so run every branch you care about.
3. **Calling a function before its `def` line has run?** It fails, because `def` is an executable statement and nothing is hoisted.
4. **Someone says Python is only interpreted?** Explain both steps: CPython compiles to bytecode, then its virtual machine runs that bytecode.

- **Strength — Instant feedback loop** Edit a file and run it immediately, or explore objects live in the REPL (`python3`) with `dir(obj)` and `help(obj)`.
- **Weakness — Runtime error discovery** Typos in variable names or type mismatches on rarely-taken branches are not caught until that branch executes (mitigated later with type hints and tests).

> **Warning**
>
> Never mix tabs and spaces in the same file — Python 3 raises `TabError: inconsistent use of tabs and spaces in indentation`. Configure your editor to insert 4 spaces per Tab.

#### Which Python version should you use?

Python ships one feature release every October, and each one gets about five years of fixes. Use the newest version your libraries support, and declare it in `pyproject.toml` ([topic 37](#37-packaging-and-tooling)). These are the versions whose features this course uses:

1. **3.10:** `match` / `case`, `int | None` type syntax, `zip(strict=True)`.
2. **3.11:** noticeably faster interpreter, `asyncio.TaskGroup`, `except*`, `StrEnum`, precise error locations in tracebacks.
3. **3.12:** `def first[T](...)` generics, any quotes inside f-strings, `itertools.batched`.
4. **3.13:** new interactive REPL, experimental free-threaded build.
5. **3.14:** template strings (`t"..."`), annotations evaluated only when needed, free-threaded build officially supported.
6. **3.15:** UTF-8 as the default text encoding, `lazy import`, built-in `frozendict`.

> **Tip**
>
> Check the version inside a script with `sys.version_info >= (3, 12)`. Compare tuples, not strings: as text, `"3.9"` is greater than `"3.12"`.

### Questions

1. Is Python interpreted or compiled, and what are `.pyc` files in `__pycache__`?

#### 1. Compile, Then Interpret **Cached bytecode**

CPython does both. First it compiles `.py` source code into platform-independent bytecode instructions (`.pyc`), then its virtual machine interprets that bytecode. When a module is imported, CPython caches the compiled bytecode in `__pycache__` so future imports skip parsing and compilation unless the source file's timestamp or size changes.

```python
import dis

def add_one(n):
    return n + 1

print(add_one(5))   # 6
# Inspecting the bytecode CPython actually executes
# (Python 3.14; opcode names change between versions):
dis.dis(add_one)
# 3           RESUME                   0
#
# 4           LOAD_FAST_BORROW         0 (n)
#             LOAD_SMALL_INT           1
#             BINARY_OP                0 (+)
#             RETURN_VALUE
```

> **Interactive animation:** `q-1-pyc-cache`

2. What is the difference between Python and CPython?

#### 1. Language Versus Implementation **Don't rely on internals**

**Python** is the language: its syntax and rules. **CPython** is the most widely used program that runs it, written in C, and it is what you get from python.org. Others exist, such as **PyPy**, which has a strong just-in-time compiler. Details like reference counting, the GIL and small-integer caching belong to CPython, not to the language, so correct code should not depend on them.

```python
import sys

print(sys.version_info >= (3, 10))   # True
print("3.9" > "3.12")                # True
print((3, 9) > (3, 12))              # False
```

<a id="2-variables-and-types"></a>

## 2. Variables, Names & Core Types

### Theory

- **Model** `Names → Objects` <!-- great -->
- **Immutable** `int, float, str, bool, tuple, None` <!-- good -->
- **Mutable** `list, dict, set` <!-- ok -->
- **Check** `isinstance(x, int)` <!-- great -->

The single most important mental model in Python: **a variable is a name (a sticky label), not a box**. Writing `count = 42` creates an `int` object on the heap and attaches the label `count` to it. Writing `alias = count` does not copy `42`; it attaches a second label to the exact same object. Types belong to objects, never to names — which is why Python is **dynamically typed** (a name can be rebound to any type) yet **strongly typed** (it refuses implicit nonsense like `"5" + 3`).

> **Analogy** 🎬
>
> **Picture it — sticky notes on jars**
>
> In C or Java primitives, a variable is a box holding a value. In Python, values are jars on a shelf (the heap) and variables are sticky notes pointing at jars. Moving a sticky note (`x = "hi"`) never changes the old jar; putting two sticky notes on the same mutable jar (`b = a`) means edits through `b` change what `a` sees.

> **Diagram:** `alias-vs-copy` — `b = a` shares one list, `b = a.copy()` makes a second one. Alias: names `a` and `b` → the same list → `b.append(3)` → `a` sees `[1, 2, 3]` too (`a is b` is `True`). Copy: `a` → `[1, 2]` unchanged, `b` → its own `[1, 2, 3]` (`a is b` is `False`).

> **Interactive animation:** `name-binding` — rendered by the page script in the HTML version.

```python
name = "Alice"          # str (immutable)
age = 30                # int (arbitrary precision, immutable)
ratio = 0.75            # float (IEEE 754 double, immutable)
is_active = True        # bool (subclass of int, immutable)
nothing = None          # NoneType (singleton)

print(type(age), isinstance(is_active, int))   # <class 'int'> True
print(int("42") + 8)                           # 50
print(str(42) + "px")                          # 42px

# Strong typing prevents silent string + int coercion
"5" + 3   # TypeError: can only concatenate str (not "int") to str
```

#### When to Use It & How to Approach Problems with It

1. **A list changed "by itself"?** Two names probably point at one object. `b = a` never copies. For copies, see [topic 17](#17-object-model-and-memory).
2. **Predicting what a function does to its argument?** Ask whether it mutates the object or rebinds the name. Only mutation is visible to the caller.
3. **Testing for `None`?** Use `is None` or `is not None`, never `== None`.
4. **Working with money or comparing floats?** Use `decimal.Decimal` built from strings, or compare with `math.isclose()`.

- **Strength — Zero-ceremony flexibility** Arbitrary-precision integers never overflow, and dynamic binding makes prototyping and data manipulation effortless.
- **Weakness — Aliasing surprises on mutables** Assigning `b = a` on a `list` or `dict` shares the underlying object; mutating `b` mutates `a` too.

> **Warning**
>
> Always check `None` with `is None` / `is not None`, never `== None` (a custom object can override `__eq__` and return `True` for `None`). And remember `0.1 + 0.2 == 0.3` is `False` in binary floating point — use `math.isclose()` or `decimal.Decimal` for money.

#### Converting between types

Python never guesses a conversion for you, so you call the type you want. Three results surprise beginners:

1. `int(3.9)` **cuts off** the decimals and gives `3`. It does not round.
2. `round(2.5)` gives `2`, because ties go to the nearest **even** number.
3. `bool("0")` is `True`, because any non-empty string is truthy.

```python
from decimal import Decimal
import math

print(int(3.9), int(-3.9), round(2.5), round(3.5))   # 3 -3 2 4
print(int("ff", 16), bin(10), hex(255))              # 255 0b1010 0xff

# Floats are binary, so compare with a tolerance; use Decimal for money
print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))   # False True
print(Decimal("0.10") + Decimal("0.20"))                # 0.30

int("3.9")   # ValueError: invalid literal for int() with base 10: '3.9'
```

### Questions

1. What does the following code print, and why do the two cases behave differently?

#### 1. Rebind Versus Mutate **Only lists change in place**

Integers are immutable, so `b = b + 1` creates a new `int` object and rebinds `b`, leaving `a` untouched. Lists are mutable, so `y.append(3)` modifies the shared list object in place, which both `x` and `y` still reference.

```python
a = 10
b = a
b = b + 1
print(a, b)   # 10 11

x = [1, 2]
y = x
y.append(3)
print(x, y)   # [1, 2, 3] [1, 2, 3]
```

2. Why is `Decimal(0.1)` different from `Decimal("0.1")`?

#### 1. Build From Strings **No rounding error**

`0.1` is already a rounded binary float before `Decimal` sees it, so `Decimal(0.1)` faithfully copies the rounding error. The string `"0.1"` has no error to copy. Always build `Decimal` values from strings or integers.

```python
from decimal import Decimal

print(Decimal("0.1") * 3 == Decimal("0.3"))   # True
print(Decimal(0.1) == Decimal("0.1"))         # False
```

3. Does a caller see changes a function makes to its list?

If you pass a list to a function and the function changes it, does the caller see the change?

#### 1. Shared Object, New Label **Depends on mutate or rebind**

It depends on whether the function **mutates** the object or **rebinds** its own name. The parameter starts as a second label on the caller's object. `items.append()` changes that shared object. `items = [...]` only moves the function's own label to a new object.

```python
def mutate(items):
    items.append(99)      # changes the shared list

def rebind(items):
    items = [0]           # moves the local label only

nums = [1, 2]
mutate(nums)
rebind(nums)
print(nums)   # [1, 2, 99]
```

> **Interactive animation:** `q-2-mutate-vs-rebind`

<a id="3-operators"></a>

## 3. Operators & Expressions

### Theory

- **Division** `/ float`, `// floor`, `% mod` <!-- great -->
- **Equality** `== value`, `is identity` <!-- great -->
- **Short-circuit** `and`, `or` return operand <!-- good -->
- **Walrus** `:=` assign in expr <!-- ok -->

Python operators follow mathematical intuition with a few high-leverage twists. `/` always returns a `float` (even `6 / 2` is `3.0`), while `//` performs **floor division** (rounding toward negative infinity, so `-7 // 2 == -4`). Comparisons can be **chained** (`0 <= score <= 100`), which reads like algebra and evaluates `score` only once. Most importantly, `and` and `or` **short-circuit** and return the actual deciding operand — not necessarily `True` or `False`.

> **Diagram:** `floor-division-number-line` — `//` always rounds down the number line: `7 // 2 = 3` but `-7 // 2 = -4`. `7 / 2 = 3.5` → floor → `3`; `-7 / 2 = -3.5` → floor → `-4` (not `-3`: it does not chop toward zero).

> **Analogy** 🎬
>
> **Picture it — a relay race with an early whistle**
>
> In `a and b`, the referee blows the whistle the instant any runner is falsy and hands you that runner; if all pass, you get the last runner. In `a or b`, the whistle blows on the very first truthy runner. The remaining runners never even leave the blocks.

> **Interactive animation:** `short-circuit` — rendered by the page script in the HTML version.

```python
print(7 / 2, 7 // 2, 7 % 2, 2 ** 4)   # 3.5 3 1 16
print(-7 // 2)                         # -4

# Chained comparison
score = 85
print(0 <= score <= 100)               # True

# Short-circuit returns the deciding operand
username = ""
display = username or "Guest"
print(display)                         # Guest
print("ok" and [1, 2])                 # [1, 2]

# Value equality vs object identity
a = [1, 2]
b = [1, 2]
print(a == b, a is b)                  # True False

# Walrus operator := (Python 3.8+) assigns inside an expression
data = [10, 20, 30, 40]
if (n := len(data)) > 3:
    print(f"Batch of {n} items")       # Batch of 4 items
```

#### When to Use It & How to Approach Problems with It

1. **Comparing values?** Use `==`. Keep `is` for `None` and for checking that two names point to the same object.
2. **Checking a range?** Chain the comparison, as in `0 <= score <= 100`, so `score` is evaluated once.
3. **Using `and` or `or` to pick a value?** They return one of the operands, not always `True` or `False`.
4. **Negative numbers with `//` or `%`?** Floor division rounds toward negative infinity, so check the signs before you trust the result.

- **Strength — Expressive and readable** Chained comparisons, membership tests (`"a" in text`), and truthiness (`if items:`) eliminate boilerplate.
- **Weakness — `is` vs `==` confusion** CPython caches small integers (`-5..256`, and up to `1024` since 3.15), so `a = 100; b = 100; a is b` happens to be `True`, tricking beginners into using `is` for numbers or strings.

> **Warning**
>
> Never use `is` to compare numbers or strings (`x is 1000` can be `False` even when `x == 1000`). Use `is` strictly for singletons like `None` (`x is None`) or when you genuinely want to test whether two variables point to the exact same object in memory.

#### Precedence you need to remember

When several operators meet, Python applies them in a fixed order. You only need a few rules, and brackets for everything else:

1. `**` binds tighter than a minus sign on its left, so `-2 ** 2` is `-4`.
2. `*`, `/`, `//` and `%` come before `+` and `-`.
3. Comparisons come before `not`, then `and`, then `or`.
4. `x == 1 or 2` does **not** mean "x is 1 or 2". It means `(x == 1) or 2`, which is always truthy. Write `x in (1, 2)`.

> **Diagram:** `or-precedence-tree` — `x == 1 or 2` is read as `(x == 1) or 2`, which is always truthy. With `x = 5`: `x == 1` → `False` → `False or 2` → returns `2` (truthy, so the `if` always runs). What you meant: `x in (1, 2)` → `False`.

```python
print(-2 ** 2, (-2) ** 2)        # -4 4
print(True or False and False)   # True

x = 5
print(bool(x == 1 or 2))         # True
print(x in (1, 2))               # False

# divmod gives the quotient and the remainder together
minutes, seconds = divmod(135, 60)
print(minutes, seconds)          # 2 15
```

### Questions

1. Why does `bool("False")` evaluate to `True`, and what values are falsy in Python?

#### 1. Emptiness Decides Truth **Non-empty string is truthy**

In Python, truthiness is based on whether a value is "empty" or zero, not on its English meaning. The falsy built-in values are `False`, `None`, numeric zero (`0`, `0.0`, `0j`, `Decimal(0)`), and any empty collection (`""`, `b""`, `[]`, `()`, `{}`, `set()`, `range(0)`). Because `"False"` is a non-empty string of length 5, it is truthy.

```python
values = [0, "", [], {}, None, False, "False", [0]]
print([bool(v) for v in values])   # [False, False, False, False, False, False, True, True]
```

2. Why is `-7 // 2` equal to `-4`, and what is `-7 % 2`?

#### 1. Floor Division Rule **Remainder follows divisor sign**

`//` rounds down, towards negative infinity, so `-3.5` becomes `-4`. The remainder is chosen so that `(a // b) * b + a % b == a` always holds, which gives `-7 % 2 == 1`. The result of `%` always takes the sign of the right-hand side. That is useful for wrapping round, because `(i - 1) % n` is never negative.

```python
print(-7 // 2, -7 % 2)              # -4 1
print((-7 // 2) * 2 + (-7 % 2))     # -7

days = ["Mon", "Tue", "Wed"]
print(days[(0 - 1) % len(days)])    # Wed
```

> **Interactive animation:** `q-3-floor-division`

3. What does `a = b = []` do, and why is it risky?

#### 1. Create Separate Lists **One list, two names**

It creates **one** list and gives it two names, so a change through one name shows up in the other. Create two lists if you want two lists.

```python
a = b = []
a.append(1)
print(b)        # [1]

c, d = [], []
c.append(1)
print(d)        # []
```

<a id="4-strings"></a>

## 4. Strings & Formatting

### Theory

- **Mutability** `Immutable` <!-- great -->
- **Indexing** `0..n-1` & `-1..-n` <!-- great -->
- **Slicing** `s[start:stop:step]` <!-- great -->
- **Formatting** `f"{val:.2f}"` <!-- great -->

A Python `str` is an **immutable sequence of Unicode characters**. Because strings cannot be modified in place, every method (`upper()`, `strip()`, `replace()`) returns a brand-new string. Negative indices count from the end (`-1` is the last character), and slicing `s[start:stop:step]` extracts substrings safely without raising `IndexError` if bounds overshoot. For formatting, **f-strings** (`f"..."`) are the standard: fast, readable, and capable of inline format specifiers and `=` debugging.

> **Analogy** 🎬
>
> **Picture it — a sealed train of lettered railcars**
>
> You can read any railcar by counting from the engine (`0, 1, 2`) or from the caboose (`-1, -2`), and you can photograph any slice of cars (`[1:4]`). You cannot swap a letter inside a car — to change the message, you assemble a new train.

> **Diagram:** `string-index-slice` — `word[1:4]` takes indexes 1, 2 and 3; the stop index is left out. `"Python"` with indexes `0..5` (or `-6..-1` from the end) → start `1` → `y`, `t`, `h` → stop `4` is not taken → new string `"yth"`.

> **Interactive animation:** `string-slicing` — rendered by the page script in the HTML version.

```python
word = "Python"
print(word[0], word[-1])        # P n
print(word[1:4], word[::-1])    # yth nohtyP

raw = "  Alice, Bob, Carol  "
names = [n.strip() for n in raw.split(",")]
print(names)                    # ['Alice', 'Bob', 'Carol']
print(" | ".join(names))        # Alice | Bob | Carol

price = 19.5
qty = 3
print(f"Total: ${price * qty:,.2f}")   # Total: $58.50
print(f"{qty=}, {price=}")             # qty=3, price=19.5
```

#### When to Use It & How to Approach Problems with It

1. **A string method seems to do nothing?** Strings are immutable, so keep the result: `text = text.strip()`.
2. **Building text in a loop?** Collect the parts in a list, then call `"".join(parts)` once.
3. **Splitting on spaces?** Choose `split()` for runs of whitespace and `split(" ")` only when empty pieces mean something.
4. **Showing a number or debugging a value?** Use an f-string with a format spec, such as `f"{val:.2f}"`.

- **Strength — Rich built-in methods & f-strings** Common text cleaning (`strip`, `split`, `join`, `startswith`, `removeprefix`) and formatting need zero imports.
- **Weakness — Repeated `+=` in loops** Because strings are immutable, concatenating inside a loop copies the growing string repeatedly; collect parts in a list and call `"".join(parts)` instead.

> **Warning**
>
> Calling `text.strip()` without reassigning does nothing to `text` because strings are immutable. Always capture the result: `text = text.strip()`. Also, `"a".join(...)` takes an iterable of strings — passing ints raises `TypeError`.

#### Format specs worth memorising

After the colon in an f-string comes a small formatting language. The general shape is `{value:fill align width , .precision type}`.

1. `:.2f` keeps two decimals, `:,` adds thousands separators, and `:.1%` shows a percentage.
2. `:>8`, `:<8` and `:^8` align right, left and centre in 8 columns.
3. `:05d` pads with zeros, and `:b` and `:x` show binary and hexadecimal.
4. `!r` shows the `repr()` of a value, which makes hidden spaces and quotes visible.

> **Diagram:** `fstring-format-spec` — `f"{total:,.2f}"`: each part after the colon does one job. Value `1234567.891` → `,` adds thousands commas → `.2` keeps 2 decimals → `f` formats as a rounded fixed-point number → prints `1,234,567.89`.

```python
total = 1234567.891
print(f"{total:,.2f}")            # 1,234,567.89
print(f"{0.1234:.1%}")            # 12.3%
print(f"{42:05d} {255:b} {255:x}")   # 00042 11111111 ff

for name, qty in [("tea", 3), ("coffee", 12)]:
    print(f"|{name:<8}|{qty:>4}|")
# |tea     |   3|
# |coffee  |  12|

value = "hi "
print(f"{value!r}")               # 'hi '
```

### Questions

1. Reverse a string and check for a palindrome

How do you reverse a string and check if a phrase is a palindrome ignoring case and spaces?

#### 1. Normalize, Then Reverse Slice **O(n) time and space**

Normalize the string once (filter alphanumeric characters and lowercase them), then compare the cleaned string with its reverse slice `[::-1]`. Both steps run in `O(n)` time and `O(n)` space.

```python
def is_palindrome(text):
    cleaned = "".join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

print(is_palindrome("A man, a plan, a canal: Panama"))   # True
print(is_palindrome("Python"))                            # False
```

2. Find the first character that appears only once in a string.

#### 1. Count, Then Scan Again **Two passes, still O(n)**

Count every character in one pass, then walk the string again and return the first one with a count of 1. Two passes over `n` characters is still `O(n)`.

```python
from collections import Counter

def first_unique(text):
    counts = Counter(text)
    for ch in text:
        if counts[ch] == 1:
            return ch
    return None

print(first_unique("swiss"))   # w
print(first_unique("aabb"))    # None
```

> **Interactive animation:** `q-4-first-unique`

3. What is the difference between `split()` and `split(" ")`?

#### 1. Split on Whitespace Runs **No empty pieces**

With no argument, `split()` cuts on any run of whitespace and drops empty pieces. `split(" ")` cuts at **every single space**, so double spaces create empty strings. For user input you almost always want `split()`.

```python
text = "  a  b "
print(text.split())      # ['a', 'b']
print(text.split(" "))   # ['', '', 'a', '', 'b', '']
```

<a id="5-control-flow"></a>

## 5. Control Flow

### Theory

- **Branches** `if / elif / else` <!-- great -->
- **Ternary** `a if cond else b` <!-- good -->
- **Dispatch** `match / case` (3.10+) <!-- good -->
- **Guard** Early `return` <!-- great -->

Control flow directs which block executes based on conditions. Python evaluates `if` and `elif` clauses top to bottom and runs **only the first matching branch** (there is no fall-through). For simple two-way value selection, Python offers a readable inline conditional expression (`a if cond else b`). Since Python 3.10, `match`/`case` adds structural pattern matching for clean multi-way dispatch.

> **Analogy** 🎬
>
> **Picture it — a railway switchyard**
>
> A train approaches a sequence of switches (`if`, `elif`, `else`). The first switch whose signal is green diverts the train onto that track, and it never visits the remaining tracks.

> **Diagram:** `if-elif-first-match` — `classify_http(404)`: the first true test wins, the rest are never checked. `status = 404` → `200 <= status < 300` is `False` → `400 <= status < 500` is `True` → returns `"client_error"` → `status >= 500` and `else` are never tested.

> **Interactive animation:** `control-flow` — rendered by the page script in the HTML version.

```python
def classify_http(status):
    if 200 <= status < 300:
        return "success"
    elif 400 <= status < 500:
        return "client_error"
    elif status >= 500:
        return "server_error"
    else:
        return "other"

print(classify_http(201))   # success
print(classify_http(404))   # client_error

# Inline conditional (ternary)
age = 20
tier = "adult" if age >= 18 else "minor"
print(tier)                 # adult

# Basic match / case (Python 3.10+)
def handle_cmd(cmd):
    match cmd:
        case "start":
            return "Engine on"
        case "stop" | "halt":
            return "Engine off"
        case _:
            return "Unknown"

print(handle_cmd("halt"))   # Engine off
```

#### When to Use It & How to Approach Problems with It

1. **Nested `if` blocks keep growing?** Check the bad cases first and return early.
2. **One value mapped to one result in a long chain?** A dictionary lookup is shorter, and a new case is one line. See [topic 8](#8-dicts-and-sets).
3. **Conditions overlap?** Test the most specific one first, because only the first true branch runs.
4. **Is `0` a valid value?** Then write `if count is not None:`, since `if count:` treats `0` as false.

- **Strength — Flat, readable guards** Using early `return` on invalid inputs avoids deeply nested `if` pyramids.
- **Weakness — `match` is not a C `switch`** A bare variable name in `case x:` acts as a wildcard capture that binds `x` and matches *anything* — use dotted constants (`Status.OK`) or literals to match values.

> **Warning**
>
> In `if cond:`, Python checks truthiness — so `if count:` is `False` when `count == 0`. If `0` is a valid value distinct from `None`, write `if count is not None:`.

### Questions

1. Refactor a deeply nested validation function using guard clauses.

#### 1. Return Early With Guards **Nesting cut to one level**

Guard clauses invert each failure condition and return early, keeping the happy path unindented at the bottom. This cuts nesting depth from three levels to one and makes failure reasons scannable.

```python
def can_checkout(user, cart):
    if user is None:
        return "login_required"
    if not user.get("verified"):
        return "verify_email"
    if not cart:
        return "empty_cart"
    return "ready"

print(can_checkout({"verified": True}, ["book"]))   # ready
print(can_checkout({"verified": True}, []))         # empty_cart
```

2. Write FizzBuzz, and explain why the order of the checks matters.

#### 1. Most Specific Check First **First true branch wins**

Only the first true branch runs, so the most specific case must come first. If you test `n % 3` before `n % 15`, the number 15 prints `Fizz` and never reaches `FizzBuzz`.

```python
def fizzbuzz(n):
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)

print([fizzbuzz(n) for n in (1, 3, 5, 15)])   # ['1', 'Fizz', 'Buzz', 'FizzBuzz']
```

> **Interactive animation:** `q-5-fizzbuzz-order`

3. When is a dictionary better than a long `if` / `elif` chain?

#### 1. Dictionary Lookup Table **New case, one line**

Use a dictionary when every branch only maps one value to another value or to a function. The data then sits in one place, and adding a case is one new line. Keep `if` / `elif` when the conditions are ranges or tests that differ from each other.

```python
import operator

OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul}

def calculate(a, symbol, b):
    if symbol not in OPS:
        raise ValueError(f"unknown operator: {symbol}")
    return OPS[symbol](a, b)

print(calculate(6, "*", 7))   # 42
calculate(1, "?", 2)          # ValueError: unknown operator: ?
```

<a id="6-loops"></a>

## 6. Loops & Iteration

### Theory

- **Primary** `for item in iterable:` <!-- great -->
- **Index + item** `enumerate(seq)` <!-- great -->
- **Parallel** `zip(a, b)` <!-- great -->
- **Loop `else`** Runs if no `break` <!-- ok -->

Python's `for` loop is a **for-each loop**: it pulls items directly from any iterable (lists, strings, dicts, files, generators) without manual index counters. When you need indices, wrap the iterable in `enumerate()`; when you need to walk two sequences together, use `zip()`. Use `while` only when the stopping condition depends on state changing inside the loop rather than a known sequence.

> **Analogy** 🎬
>
> **Picture it — a conveyor belt with a stop button**
>
> `for` pulls the next item off the belt automatically. `continue` tosses the current item aside and grabs the next one; `break` hits the emergency stop button. A loop's `else` clause runs only if the belt finished cleanly without anyone hitting the emergency stop.

> **Diagram:** `for-else-break` — `for` / `else`: a `break` skips the `else`, a clean finish runs it. `[2, 4, 6, 8]` → no odd number, no `break` → `else` runs → `"All even"`. `[2, 4, 5, 8]` → `5` is odd → `break` → `"Found odd: 5"`, `8` is not visited and the `else` is skipped.

> **Interactive animation:** `loop-iteration` — rendered by the page script in the HTML version.

```python
fruits = ["apple", "banana", "cherry"]
for idx, fruit in enumerate(fruits, start=1):
    print(f"{idx}. {fruit}")
# 1. apple
# 2. banana
# 3. cherry

prices = [1.2, 0.5, 2.5]
for fruit, price in zip(fruits, prices):
    print(f"{fruit}: ${price:.2f}")
# apple: $1.20
# banana: $0.50
# cherry: $2.50

# for / else: else runs only if break was NOT hit
nums = [2, 4, 6, 8]
for n in nums:
    if n % 2 != 0:
        print("Found odd:", n)
        break
else:
    print("All even")
# All even
```

#### When to Use It & How to Approach Problems with It

1. **Need each item?** Loop over the collection directly. Add `enumerate()` for positions and `zip()` for two sequences.
2. **Do you not know the number of rounds in advance?** Use `while`, and check that something inside changes the condition.
3. **Removing items while you loop?** Build a new list or loop over a copy, such as `items[:]`. Or write a [topic 9](#9-comprehensions) comprehension.
4. **Two inputs must have the same length?** Pass `strict=True` to `zip()`, or the extra items are silently dropped.

- **Strength — No off-by-one index bugs** Iterating items directly with `enumerate()` and `zip()` is cleaner and faster than `for i in range(len(seq))`.
- **Weakness — `zip()` silently truncates** If two iterables have different lengths, `zip()` stops at the shorter one unless you pass `strict=True` (Python 3.10+).

> **Warning**
>
> Never add or remove elements from a `list` or `dict` while iterating over it directly — you will skip elements or raise `RuntimeError: dictionary changed size during iteration`. Iterate over a copy (`items[:]`) or build a new filtered collection instead.

#### `range`, `reversed` and `while`

1. `range(stop)`, `range(start, stop)` and `range(start, stop, step)` never include `stop`. A `range` stores only those three numbers, so `range(10**9)` uses almost no memory.
2. `reversed(seq)` walks backwards without making a copy.
3. Use `while` when you do not know how many rounds you need, for example "repeat until the number is small enough".

> **Diagram:** `range-number-line` — `range(2, 10, 3)` yields 2, 5, 8 and never reaches the stop. Start `2` → `+3` → `5` → `+3` → `8` → `+3 = 11` is past stop `10`, so it ends → `[2, 5, 8]`.

```python
print(list(range(2, 10, 3)))         # [2, 5, 8]
print(list(range(3, 0, -1)))         # [3, 2, 1]
print(999 in range(0, 10**9, 3))     # True

n, steps = 40, 0
while n > 1:
    n //= 2
    steps += 1
print(steps)                         # 5
```

### Questions

1. Why does removing items during a loop skip elements?

Why does removing items from a list while iterating over it skip elements, and how do you fix it?

#### 1. Build a New List **Hidden index shifts**

A list iterator tracks a hidden index (`0, 1, 2...`). When you remove index `0`, every remaining element shifts left by one, so the old index `1` moves into slot `0` while the iterator advances to slot `1` — skipping it completely. Build a new list with a comprehension instead.

```python
nums = [1, 2, 3, 4, 5, 6]
# Safe: build a new list with only odd numbers
odds = [n for n in nums if n % 2 != 0]
print(odds)   # [1, 3, 5]
```

> **Interactive animation:** `q-6-remove-while-looping`

2. How do you leave two nested loops at once?

#### 1. Return From a Function **No flag variable**

`break` only leaves the inner loop. The cleanest answer is to put the loops in a function and `return`. The result then has a name, and no flag variable is needed.

```python
def find(grid, target):
    for r, row in enumerate(grid):
        for c, value in enumerate(row):
            if value == target:
                return r, c
    return None

print(find([[1, 2], [3, 4]], 3))   # (1, 0)
print(find([[1, 2], [3, 4]], 9))   # None
```

3. Catch two lists that should be the same length but are not

Two lists should have the same length. How do you catch the mistake when they do not?

#### 1. Strict Zip **No silent data loss**

Pass `strict=True` to `zip()`. Without it, the extra items are dropped silently and your totals are simply wrong.

```python
names = ["Ana", "Bob", "Cy"]
ages = [30, 25]

print(list(zip(names, ages)))           # [('Ana', 30), ('Bob', 25)]
list(zip(names, ages, strict=True))     # ValueError: zip() argument 2 is shorter than argument 1
```

<a id="unit-2"></a>

## Unit 2 — Data Structures & Functions

The four built-in collections (`list`, `tuple`, `dict`, `set`), expressive comprehensions, and how to package logic into reusable functions.

<a id="7-lists-and-tuples"></a>

## 7. Lists & Tuples

### Theory

- **List access** `O(1)` <!-- great -->
- **List append** `O(1) amortized` <!-- great -->
- **List insert(0)** `O(n)` <!-- bad -->
- **Tuple** `Immutable, hashable` <!-- great -->

A `list` is a **mutable dynamic array** of object references: fast random access by index (`items[i]`) and fast `append()`/`pop()` at the right end, because CPython overallocates extra slots whenever the array grows. A `tuple` is an **immutable fixed-size sequence**: it uses less memory, prevents accidental mutation, and can serve as a dictionary key or set member (when all its elements are hashable). Use a `list` for homogeneous collections that grow or change; use a `tuple` for fixed records like `(x, y)` or `(host, port)`.

> **Analogy** 🎬
>
> **Picture it — a binder vs a laminated card**
>
> A `list` is a three-ring binder: you can add, remove, or reorder pages freely, though inserting a page at the very front forces you to slide every other page down. A `tuple` is a laminated ID card: compact, tamper-proof, and fixed once printed.

> **Diagram:** `append-vs-insert-front` — `append` touches one slot, `insert(0, x)` shifts every item. `[10, 20, 30]` plus one spare slot → `append(40)` → 40 drops into the spare slot, 1 write. The same list → `insert(0, 5)` → `10`, `20`, `30` each shift one slot right → then `5` fits at the front.

> **Interactive animation:** `list-resize` — rendered by the page script in the HTML version.

```python
tasks = ["code", "test", "ship"]
tasks.append("monitor")
print(tasks[1:3])              # ['test', 'ship']

# sort() mutates in place and returns None; sorted() returns a new list
scores = [40, 10, 30, 20]
print(sorted(scores))          # [10, 20, 30, 40]
print(scores)                  # [40, 10, 30, 20]
scores.sort(reverse=True)
print(scores)                  # [40, 30, 20, 10]

# Tuple unpacking & single-element trailing comma
point = (10, 20)
x, y = point
print(x, y)                    # 10 20
single = (42,)
not_a_tuple = (42)
print(type(single).__name__, type(not_a_tuple).__name__)   # tuple int
```

#### When to Use It & How to Approach Problems with It

1. **Data that grows or changes?** Use a list. A fixed record such as `(host, port)` fits a tuple.
2. **Taking items from the front again and again?** `list.pop(0)` shifts the whole list, so use a `deque` from [topic 31](#31-collections-and-itertools).
3. **Need a 2D grid?** Write `[[0] * 3 for _ in range(3)]`, never `[[0] * 3] * 3`.
4. **Before you write your own ordering loop:** pass a `key` function to `sorted()` or `sort()`.

- **Strength — Fast indexing and rich slicing** Both lists and tuples support `O(1)` indexing, negative indices, and concise slicing.
- **Weakness — `list.pop(0)` and `x in list` are `O(n)`** Searching a list scans element by element, and inserting/deleting at the front shifts the entire array.

> **Warning**
>
> Never write `grid = [[0] * 3] * 3` to make a 2D matrix — all three rows point to the **exact same** inner list, so `grid[0][0] = 1` changes all three rows. Use a comprehension: `grid = [[0] * 3 for _ in range(3)]`.

> **Diagram:** `shared-rows-trap` — `[[0] * 3] * 3` makes three names for one row. `grid[0]`, `grid[1]`, `grid[2]` → the same inner list → `grid[0][0] = 1` → `[[1, 0, 0], [1, 0, 0], [1, 0, 0]]`. With `[[0] * 3 for _ in range(3)]` each name → its own list → `[[1, 0, 0], [0, 0, 0], [0, 0, 0]]`.

#### Sorting with a key

`sort()` and `sorted()` accept a `key` function. Python calls it once per item and compares the results instead of the items. Return a **tuple** to sort by several fields, and negate a number to reverse only that field.

> **Diagram:** `sort-key-tuple` — `sorted(people, key=...)` compares the keys, then returns the items. `("Ana", 30)`, `("Bob", 25)`, `("Cy", 30)` → keys `(-30, "Ana")`, `(-25, "Bob")`, `(-30, "Cy")` → sort the keys (tie at `-30`: name decides) → `("Ana", 30)`, `("Cy", 30)`, `("Bob", 25)`.

> **Interactive animation:** `python-sorting` — rendered by the page script in the HTML version.

```python
people = [("Ana", 30), ("Bob", 25), ("Cy", 30)]

# Oldest first; for equal ages, by name
print(sorted(people, key=lambda p: (-p[1], p[0])))
# [('Ana', 30), ('Cy', 30), ('Bob', 25)]

print(sorted(["b", "A", "c"], key=str.lower))   # ['A', 'b', 'c']
print(max(people, key=lambda p: len(p[0])))     # ('Ana', 30)
```

### Questions

1. Can you change a list stored inside a tuple?

Can you mutate a list stored inside a tuple? What happens when you try `t[0].append(3)`?

#### 1. Frozen References, Not Objects **Tuple becomes unhashable**

Yes. A tuple's immutability means its **references** cannot be rebound to different objects — it does not freeze the objects those references point to. Mutating an inner list succeeds, though it also makes that tuple unhashable (unable to be a dict key).

```python
t = ([1, 2], "ok")
t[0].append(3)
print(t)        # ([1, 2, 3], 'ok')
hash(t)         # TypeError: unhashable type: 'list'
```

2. Remove duplicates from a list but keep the original order.

#### 1. Ordered Dictionary Keys **O(n), order kept**

`set()` removes duplicates but loses the order. Dictionary keys are unique **and** remember insertion order, so `dict.fromkeys()` does both in `O(n)`.

```python
items = [3, 1, 3, 2, 1]
print(list(dict.fromkeys(items)))   # [3, 1, 2]
```

3. Merge overlapping intervals

Merge overlapping intervals such as `[[1, 3], [2, 6], [8, 10]]`.

#### 1. Sort by Start Time **O(n log n)**

Sort by start time. Then any interval that overlaps must overlap the **last** merged one, so a single comparison is enough. Sorting dominates the cost: `O(n log n)`.

```python
def merge(intervals):
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged

print(merge([[1, 3], [2, 6], [8, 10]]))   # [[1, 6], [8, 10]]
print(merge([[1, 9], [2, 3]]))            # [[1, 9]]
```

> **Interactive animation:** `q-7-merge-intervals`

<a id="8-dicts-and-sets"></a>

## 8. Dictionaries & Sets

### Theory

- **Lookup / insert** `O(1) average` <!-- great -->
- **Dict order** `Insertion-ordered` <!-- great -->
- **Keys** `Hashable only` <!-- good -->
- **Set** `Unique items + math ops` <!-- great -->

A `dict` maps hashable keys to values using a compact **hash table** (preserving insertion order since Python 3.7). A `set` is a hash table of unique keys with no values — ideal for deduplication, `O(1)` membership testing, and set algebra (`|`, `&`, `-`, `^`). Both achieve average `O(1)` lookup by hashing the key directly to a table slot instead of scanning every item.

> **Analogy** 🎬
>
> **Picture it — a coat-check room with numbered hooks**
>
> Searching a list is like checking every coat on a rack one by one. A `dict` runs your key through a hash function that immediately tells the attendant which hook number to look at — constant time whether there are 10 coats or 10 million.

> **Diagram:** `dict-hash-to-slot` — `user["role"]` hashes the key and jumps straight to one slot. `"role"` → `hash("role") % 4` = 2 in this run → slot 2 → stored key `"role"` matches → value `"admin"` returned; the other slots are never looked at.

> **Interactive animation:** `dict-hash-lookup` — rendered by the page script in the HTML version.

```python
user = {"name": "Ana", "role": "admin"}
print(user.get("email", "none"))   # none

# Merge dicts with | (Python 3.9+)
defaults = {"theme": "dark", "lang": "en"}
prefs = defaults | {"lang": "es"}
print(prefs)                       # {'theme': 'dark', 'lang': 'es'}

# Iterate key-value pairs cleanly
for k, v in user.items():
    print(f"{k}={v}")
# name=Ana
# role=admin

# Set operations
a = {1, 2, 3}
b = {3, 4, 5}
print(sorted(a | b))   # [1, 2, 3, 4, 5]
print(sorted(a & b))   # [3]
print(sorted(a - b))   # [1, 2]
print(sorted(a ^ b))   # [1, 2, 4, 5]
```

#### When to Use It & How to Approach Problems with It

1. **Asking "have I seen this?" inside a loop?** Use a set or dict, so each check no longer scans a list.
2. **Grouping or looking up by something?** Decide the key first. It must be hashable, so use a tuple or string, not a list.
3. **A key may be missing?** Use `d.get(key, default)` instead of `d[key]`.
4. **Comparing two groups of items?** Use set operators: `|`, `&`, `-` and `^`. Write `set()` for an empty set.

- **Strength — Constant-time lookup and membership** Switching `if x in big_list:` to `if x in big_set:` turns `O(n)` scans into `O(1)` hash lookups.
- **Weakness — Higher memory overhead & hashable-only keys** Hash tables keep spare empty slots to avoid collisions, and mutable objects (`list`, `dict`, `set`) cannot be keys.

> **Warning**
>
> `{}` creates an empty **`dict`**, not a `set`. Always write `set()` for an empty set. Also, `d[key]` raises `KeyError` on missing keys — use `d.get(key, default)` when a key may be absent.

#### Sets in action

A set answers "is it there?" without scanning, and compares whole groups in one expression.

> **Diagram:** `set-algebra-venn` — Two sets, four questions: `a = {1, 2, 3}` and `b = {3, 4, 5}`. `a | b` → `{1, 2, 3, 4, 5}` (in either) · `a & b` → `{3}` (in both) · `a - b` → `{1, 2}` (only in `a`) · `a ^ b` → `{1, 2, 4, 5}` (in exactly one).

> **Interactive animation:** `set-operations` — rendered by the page script in the HTML version.

```python
required = {"name", "email"}
form = {"name": "Ana", "age": 30}

print(required - form.keys())            # {'email'}
print(required <= {"name", "email", "x"})  # True

# setdefault: read the value, or store a default first
index = {}
for word in ["apple", "avocado", "banana"]:
    index.setdefault(word[0], []).append(word)
print(index)   # {'a': ['apple', 'avocado'], 'b': ['banana']}
```

> **Tip**
>
> Python 3.15 adds a built-in `frozendict`: a dictionary that cannot change and can be used as a key. On older versions, `types.MappingProxyType(d)` gives you a read-only **view** of a normal dictionary.

### Questions

1. Find two numbers that add up to a target

Given a list of integers and a target sum, return the indices of two numbers that add up to the target in `O(n)` time.

#### 1. Remember Seen Numbers **O(n), one pass**

As you scan the list once, store each number's index in a `seen` dictionary. For every `num`, check if `target - num` is already in `seen` (`O(1)` lookup). If so, you found the pair without nested loops.

```python
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
```

> **Interactive animation:** `q-8-two-sum`

2. Group words that are anagrams of each other.

#### 1. Sorted Letters as Key **Key must be hashable**

Anagrams have the same letters, so their sorted letters are identical. Use that as the dictionary key. A list cannot be a key, so turn it into a string or a tuple.

```python
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word))].append(word)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat']]
```

3. Why can a tuple be a dictionary key but a list cannot?

#### 1. Stable Hash Requirement **Mutable means unhashable**

The dictionary uses the key's hash to choose a slot. If the key could change later, its hash would change too, and Python would look in the wrong slot. So mutable built-ins refuse to be hashed. A tuple works only if **everything inside it** is hashable.

```python
seats = {("A", 1): "Ana"}
print(seats[("A", 1)])     # Ana

seats[["A", 2]] = "Bob"    # TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
```

<a id="9-comprehensions"></a>

## 9. Comprehensions

### Theory

- **List** `[expr for x in src if cond]` <!-- great -->
- **Dict** `{k: v for k, v in pairs}` <!-- great -->
- **Set** `{expr for x in src}` <!-- good -->
- **Readability** `Max 2 clauses` <!-- good -->

Comprehensions build a new `list`, `dict`, or `set` by transforming and filtering an iterable in a single declarative expression. They are not just shorter than an equivalent `for` loop with `.append()` — they usually run a little faster in CPython because the `LIST_APPEND` bytecode appends directly, without calling the `.append` method on every iteration.

> **Analogy** 🎬
>
> **Picture it — a factory sorting-and-painting line**
>
> Raw items enter on the right (`for x in src`), pass through an optional inspection gate (`if cond`), get painted or reshaped on the left (`expr`), and drop neatly into a finished container (`[...]`, `{...}`).

> **Diagram:** `comprehension-anatomy` — `[n * n for n in nums if n % 2 == 0]`: read it as source, filter, then expression. `nums = [1, 2, 3, 4, 5, 6]` → take each item → keep `2`, `4`, `6` (odd ones are dropped) → `n * n` → `[4, 16, 36]`.

> **Interactive animation:** `comprehension-pipeline` — rendered by the page script in the HTML version.

```python
nums = [1, 2, 3, 4, 5, 6]

# Filter + transform
even_squares = [n * n for n in nums if n % 2 == 0]
print(even_squares)                              # [4, 16, 36]

# Conditional expression (if/else goes BEFORE for)
labels = ["even" if n % 2 == 0 else "odd" for n in nums[:4]]
print(labels)                                    # ['odd', 'even', 'odd', 'even']

# Dict comprehension
words = ["hi", "python", "code"]
lengths = {w: len(w) for w in words}
print(lengths)                                   # {'hi': 2, 'python': 6, 'code': 4}

# Set comprehension (deduplicated)
initials = {w[0] for w in ["apple", "apricot", "banana"]}
print(sorted(initials))                          # ['a', 'b']

# Flattening a 2D list (outer loop first, inner loop second)
matrix = [[1, 2], [3, 4]]
flat = [cell for row in matrix for cell in row]
print(flat)                                      # [1, 2, 3, 4]
```

> **Diagram:** `comprehension-if-position` — `if` after `for` drops items, `if`/`else` before `for` keeps every item. `[1, 2, 3, 4]` → `[n * n for n in nums if n % 2 == 0]` → 4 items in, 2 out: `[4, 16]`. The same list → `["even" if n % 2 == 0 else "odd" for n in nums]` → 4 items in, 4 out: `["odd", "even", "odd", "even"]`.

#### When to Use It & How to Approach Problems with It

1. **A loop that only filters or transforms into a new collection?** Write it as a comprehension.
2. **Where does the `if` go?** After `for` it filters items out. Before `for`, with `else`, it picks a value for every item.
3. **Only printing or saving each item?** Use a plain `for` loop, so you do not build a list of `None`.
4. **More than two clauses or hard to read aloud?** Go back to a normal loop, as in [topic 6](#6-loops).

- **Strength — Concise and faster than `.append()` loops** Expresses *what* collection you want rather than manual accumulator plumbing.
- **Weakness — Unreadable when over-nested** Three nested loops or complex side effects inside a comprehension hurt clarity; use a normal `for` loop when logic grows beyond two clauses.

> **Warning**
>
> Never use a comprehension purely for side effects like `[print(x) for x in items]` — it allocates and throws away a list of `None`s. Use a plain `for` loop for side effects.

### Questions

1. Swap keys and values of a dictionary in one comprehension

Invert a dictionary `{key: value}` into `{value: key}`, assuming values are unique, using a single comprehension.

#### 1. Swap in a Dict Comprehension **Values must be unique**

Iterate over `d.items()` and swap the key/value positions in a dict comprehension.

```python
ports = {"http": 80, "https": 443, "ssh": 22}
by_port = {port: name for name, port in ports.items()}
print(by_port)   # {80: 'http', 443: 'https', 22: 'ssh'}
```

2. Transpose a matrix (turn rows into columns) in one line.

#### 1. Unpack Rows Into Zip **One line**

`zip(*matrix)` passes every row as a separate argument, so `zip` hands back the first items together, then the second items, and so on. Those groups are the columns.

```python
matrix = [[1, 2, 3], [4, 5, 6]]
print([list(col) for col in zip(*matrix)])   # [[1, 4], [2, 5], [3, 6]]
```

3. Tell apart an `if` before `for` and an `if` after it

What is the difference between `[x if x > 0 else 0 for x in xs]` and `[x for x in xs if x > 0]`?

#### 1. Expression Versus Filter **Same length or shorter**

The first one **changes** values, so the result has the same length. The second one **filters** values, so the result can be shorter. An `if ... else` before `for` is part of the expression; an `if` after `for` is a gate.

```python
xs = [3, -1, 5]
print([x if x > 0 else 0 for x in xs])   # [3, 0, 5]
print([x for x in xs if x > 0])          # [3, 5]
```

> **Tip**
>
> Python 3.15 also allows unpacking inside a comprehension: `[*row for row in matrix]` flattens one level, the same as `[x for row in matrix for x in row]`.

> **Interactive animation:** `q-9-if-position`

<a id="10-functions"></a>

## 10. Functions

### Theory

- **Definition** `def name(params):` <!-- great -->
- **Return** `None` if omitted <!-- good -->
- **Defaults** Evaluated **once** at `def` <!-- bad -->
- **First-class** Functions are objects <!-- great -->

Functions bundle reusable logic under a name. In Python, functions are **first-class objects**: you can assign them to variables, pass them as arguments (like `key=len` in `sorted()`), and return them from other functions. Parameters support default values, keyword arguments, variable positional arguments (`*args`), and variable keyword arguments (`**kwargs`). A function without an explicit `return` implicitly returns `None`.

> **Analogy** 🎬
>
> **Picture it — a kitchen appliance with preset dials**
>
> Calling a function feeds ingredients (arguments) into a fresh workspace (a call frame), runs the steps, and hands back a plate (`return`). Default parameters are preset dial positions — but they are configured once when the appliance is built (`def`), not reset every time you press Start.

> **Diagram:** `mutable-default-shared` — A default list is built once at `def`, and every call shares it. `def add(item, bucket=[])`: `add(1)` → the one default list → `[1]`; `add(2)` → the same list → `[1, 2]`. `def add(item, bucket=None)`: `add(1)` → new list → `[1]`; `add(2)` → new list → `[2]`.

> **Interactive animation:** `call-stack-defaults` — rendered by the page script in the HTML version.

```python
def apply_discount(price, rate=0.10, *, round_to=2):
    """Return price after subtracting rate fraction."""
    return round(price * (1 - rate), round_to)

print(apply_discount(100))                  # 90.0
print(apply_discount(100, 0.25))            # 75.0
print(apply_discount(99.99, round_to=1))    # 90.0

# Returning multiple values (actually returns a tuple)
def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([8, 3, 15, 1])
print(lo, hi)                               # 1 15

# Lambda for short throwaway keys
users = [{"name": "Bob", "age": 30}, {"name": "Ana", "age": 22}]
by_age = sorted(users, key=lambda u: u["age"])
print([u["name"] for u in by_age])          # ['Ana', 'Bob']
```

> **Diagram:** `call-binds-arguments` — `apply_discount(99.99, round_to=1)`: each parameter gets its value one way. `99.99` → `price` by position · nothing passed → `rate` uses its default `0.10` · `round_to=1` → `round_to` by name → a fresh call frame → `round(89.991, 1)` → returns `90.0`.

#### When to Use It & How to Approach Problems with It

1. **Copying the same lines, or a name needs an "and"?** Make one function per job.
2. **Default is a list or dict?** Use `None` as the default and create the object inside the function. More on defaults in [topic 19](#19-advanced-functions).
3. **A call gives `None`?** Check for a missing `return`. Return the value and let the caller print it.
4. **Arguments that are easy to mix up?** Pass them by keyword, as in `connect(timeout=5, retries=3)`.

- **Strength — Keyword arguments make call sites self-documenting** Passing `connect(timeout=5, retries=3)` prevents positional argument mix-ups.
- **Weakness — Mutable default argument trap** Writing `def add(item, bucket=[]):` shares the same `bucket` list across every call that omits it.

> **Warning**
>
> Never use a mutable object (`[]`, `{}`) as a default parameter value. Default values are evaluated **once** when `def` executes, not on each call. Always use `None` as the sentinel:
> `def add(item, bucket=None): bucket = [] if bucket is None else bucket`.

#### Writing a function people can use

1. **Do one job.** If the name needs an "and", split the function.
2. **Return, do not print.** A returned value can be tested, stored and reused.
3. **Return one kind of thing.** If a result may be missing, return `None` or raise an exception, and say which in the docstring.
4. **Do not change your arguments** unless the name makes it obvious. Return a new value instead.

```python
def with_tax(prices, rate):
    """Return new prices including tax. The input list is not changed."""
    return [round(p * (1 + rate), 2) for p in prices]

prices = [10, 20]
print(with_tax(prices, 0.2), prices)   # [12.0, 24.0] [10, 20]
```

### Questions

1. Find why a list default is shared between calls

What does this buggy function print on two consecutive calls, and how do you fix it?

#### 1. Default to None **Created once at definition**

Because `items=[]` is created once at function definition time, both calls mutate the exact same list object. Replacing the default with `None` and creating a fresh list inside the function fixes it.

```python
def bad_append(val, items=[]):
    items.append(val)
    return items

print(bad_append(1))   # [1]
print(bad_append(2))   # [1, 2]

def good_append(val, items=None):
    if items is None:
        items = []
    items.append(val)
    return items

print(good_append(1))   # [1]
print(good_append(2))   # [2]
```

2. Write a recursive function that sums a nested list, and name its limit.

#### 1. Base Case and Recursion **About 1,000 nested calls**

A recursive function needs a **base case** that stops and a step that makes the problem smaller. Here a plain number is the base case. Python allows about 1,000 nested calls by default, so use an explicit stack for very deep data.

```python
def deep_sum(data):
    total = 0
    for item in data:
        total += deep_sum(item) if isinstance(item, list) else item
    return total

def deep_sum_stack(data):
    total, stack = 0, [data]
    while stack:
        item = stack.pop()
        if isinstance(item, list):
            stack.extend(item)
        else:
            total += item
    return total

nested = [1, [2, [3, 4]], 5]
print(deep_sum(nested), deep_sum_stack(nested))   # 15 15
```

> **Interactive animation:** `q-10-recursive-sum`

3. What does this print: `def f(x): x + 1` followed by `print(f(2))`?

#### 1. Return the Result **Value thrown away**

It prints `None`. The function computes `3` and throws it away, because there is no `return`. This is one of the most common beginner bugs.

```python
def f(x):
    x + 1

print(f(2))   # None
```

<a id="unit-3"></a>

## Unit 3 — Practical Programs

Structuring real scripts with classes, clean error handling, modules, files, and isolated virtual environments — finishing with a one-screen Basic recap.

<a id="11-classes-basics"></a>

## 11. Classes & OOP Basics

### Theory

- **Blueprint** `class Name:` <!-- great -->
- **Initializer** `def __init__(self, ...):` <!-- great -->
- **Instance ref** `self` (explicit) <!-- good -->
- **Inheritance** `class Dog(Animal):` <!-- good -->

A `class` bundles **state** (attributes) and **behavior** (methods) into a reusable blueprint. Calling `Account("Ana", 100)` creates a new instance and invokes `__init__` with `self` bound to that instance. Unlike Java or C++, Python passes `self` explicitly as the first parameter of every instance method. When you access `obj.attr`, Python checks the instance's own `__dict__` first, then the class, then parent classes.

> **Analogy** 🎬
>
> **Picture it — an architectural blueprint and built houses**
>
> The `class` is the blueprint (methods live here, shared by all houses). Each instance (`Account(...)`) is a built house with its own furniture (`self.balance`). A subclass (`SavingsAccount(Account)`) extends the blueprint by adding a patio or overriding how interest is calculated.

> **Interactive animation:** `class-instance-lookup` — rendered by the page script in the HTML version.

```python
class BankAccount:
    currency = "USD"                 # class attribute (shared)

    def __init__(self, owner, balance=0):
        self.owner = owner           # instance attribute
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self.balance

    def __repr__(self):
        return f"BankAccount({self.owner!r}, balance={self.balance})"

class SavingsAccount(BankAccount):
    def __init__(self, owner, balance=0, rate=0.05):
        super().__init__(owner, balance)
        self.rate = rate

    def apply_interest(self):
        self.balance = round(self.balance * (1 + self.rate), 2)

acct = SavingsAccount("Ana", 100)
acct.deposit(50)
acct.apply_interest()
print(acct)            # BankAccount('Ana', balance=157.5)
print(acct.currency)   # USD
```

> **Diagram:** `attribute-lookup-path` — acct.currency: check the object, then its class, then the parent. `acct.currency` → `acct.__dict__` (no) → `SavingsAccount` (no) → `BankAccount` → `'USD'`.

#### When to Use It & How to Approach Problems with It

1. **Data and the actions on it belong together?** Write a class. With no state to keep, a function and plain data are enough.
2. **Each object needs its own list?** Create it in `__init__` as `self.tags = []`, not on the class body.
3. **Debug output is hard to read?** Implement `__repr__` first.
4. **Writing `__init__` only to store fields?** Look at `@dataclass` in [topic 25](#25-dataclasses-and-enums).

- **Strength — Explicit and inspectable** Explicit `self` removes ambiguity between local variables and attributes, and `__repr__` makes debugging effortless.
- **Weakness — Shared mutable class attributes** Putting `items = []` directly on the class body shares one list across *every* instance unless initialized inside `__init__`.

> **Warning**
>
> Never define a mutable default like `tags = []` as a class attribute if each instance needs its own list — mutating `a.tags.append("x")` mutates `b.tags` too. Initialize per-instance mutables inside `__init__` (`self.tags = []`).

#### Class attribute or instance attribute?

Reading `obj.name` looks at the object first and then at its class. **Writing** `obj.name = ...` always creates or updates the attribute on the object itself. The class stays unchanged.

```python
class Dog:
    legs = 4            # one value, shared through the class

a, b = Dog(), Dog()
a.legs = 3              # creates a new attribute on a only
print(a.legs, b.legs, Dog.legs)   # 3 4 4
print(a.__dict__, b.__dict__)     # {'legs': 3} {}
```

> **Key idea**
>
> Use class attributes for constants and defaults that never change per object. Put everything else in `__init__`.

### Questions

1. What is the difference between `__str__` and `__repr__`?

#### 1. Developer and User Views **Implement `__repr__` first**

`__repr__` is for developers and debugging (aimed at being unambiguous, ideally valid Python code like `Point(1, 2)`), used by the REPL and `repr()`. `__str__` is for end-user display, used by `print()` and `str()`. If you implement only one, implement `__repr__`, because `str()` falls back to `__repr__` automatically.

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __repr__(self):
        return f"Point({self.x}, {self.y})"
    def __str__(self):
        return f"({self.x}, {self.y})"

p = Point(3, 4)
print(str(p), repr(p))   # (3, 4) Point(3, 4)
```

2. Build a `Stack` class with `push`, `pop`, `peek` and a length.

#### 1. Wrap a Private List **Only stack operations**

Keep a private list and expose only the operations a stack should have. The user of the class cannot insert into the middle by accident, and you can change the storage later.

```python
class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        if not self._items:
            raise IndexError("pop from an empty stack")
        return self._items.pop()

    def peek(self):
        return self._items[-1] if self._items else None

    def __len__(self):
        return len(self._items)

s = Stack()
s.push("a")
s.push("b")
print(s.pop(), s.peek(), len(s))   # b a 1
```

> **Interactive animation:** `q-11-stack-class`

3. When should you not write a class?

#### 1. Prefer Functions and Data **No state, no class**

If there is no state to keep between calls, a function is simpler. If there is only data and no behaviour, use a `dict`, a tuple or a dataclass ([topic 25](#25-dataclasses-and-enums)). A class with just `__init__` and one method is usually a function in disguise.

```python
class Greeter:                       # more ceremony than needed
    def __init__(self, name):
        self.name = name
    def greet(self):
        return f"Hi, {self.name}"

def greet(name):                     # same result
    return f"Hi, {name}"

print(Greeter("Ana").greet() == greet("Ana"))   # True
```

<a id="12-error-handling"></a>

## 12. Error Handling

### Theory

- **Catch** `try / except SpecificError:` <!-- great -->
- **No error** `else:` block <!-- good -->
- **Cleanup** `finally:` always runs <!-- great -->
- **Idiom** `EAFP` over `LBYL` <!-- great -->

When something goes wrong at runtime, Python **raises an exception** object that unwinds the call stack until a matching `except` block catches it (or crashes the program with a traceback). Python embraces **EAFP** (*Easier to Ask Forgiveness than Permission*): try the operation and catch the specific failure, rather than pre-checking every condition (**LBYL**, *Look Before You Leap*), which avoids race conditions and keeps the happy path clean.

> **Analogy** 🎬
>
> **Picture it — a safety net under a tightrope**
>
> `try` is the tightrope walk; `except` is the safety net tuned for a specific slip (`ValueError`, `FileNotFoundError`); `else` is the bow you take only if you didn't fall; `finally` is turning off the stadium lights whether you fell or succeeded.

> **Interactive animation:** `exception-propagation` — rendered by the page script in the HTML version.

```python
def parse_port(raw):
    try:
        port = int(raw)
    except ValueError as err:
        return f"invalid: {err}"
    else:
        if not (1 <= port <= 65535):
            raise ValueError(f"out of range: {port}")
        return port
    finally:
        pass   # cleanup hooks go here

print(parse_port("8080"))   # 8080
print(parse_port("abc"))    # invalid: invalid literal for int() with base 10: 'abc'

# Custom domain exception
class InsufficientFundsError(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFundsError(f"need {amount}, have {balance}")
    return balance - amount

try:
    withdraw(50, 80)
except InsufficientFundsError as err:
    print("Blocked:", err)   # Blocked: need 80, have 50
```

> **Diagram:** `try-except-else-finally` — Three calls to parse_port, three routes, and finally runs on all of them. `'8080'` → try → else → finally → 8080; `'abc'` → try → except → finally → message; `'70000'` → try → else raises → finally → crashes.

#### When to Use It & How to Approach Problems with It

1. **A program crashed?** Read the traceback from the bottom up: the error first, then the path that led there.
2. **Can you fix or explain this failure here?** Catch that exact exception. If not, let it travel up.
3. **Never write bare `except: pass`.** It hides bugs and also swallows Ctrl+C.
4. **Cleanup that must always run?** Put it in `finally` or use `with`, and do not `return` from `finally`. See [topic 28](#28-context-managers).

- **Strength — Clean separation of happy path and error path** Exceptions bubble across call layers without cluttering every return value with error codes.
- **Weakness — Bare `except:` hides bugs** Catching `except:` (or `except BaseException:`) swallows `KeyboardInterrupt` (Ctrl+C) and `SystemExit`, making scripts unkillable.

> **Warning**
>
> Never write a bare `except: pass`. Always catch the narrowest exception you actually know how to handle (`except (ValueError, KeyError) as err:`), and at minimum use `except Exception:` if you must log and re-raise (`raise`).

#### How to read a traceback

Read it from the **bottom up**. The last line says what went wrong. The lines above it show the path to that point, with the most recent call last. Start at the lowest line that is in **your** file, not in a library.

```text
Traceback (most recent call last):
  File "shop.py", line 12, in <module>      <- 3. where it started
    print(total(cart))
  File "shop.py", line 7, in total          <- 2. your code: look here
    return sum(item["price"] for item in cart)
KeyError: 'price'                           <- 1. read this first
```

#### Raising from another error

When you turn a low-level error into one that your callers understand, write `raise NewError(...) from err`. Python then keeps the original as `__cause__` and shows both in the traceback.

```python
class ConfigError(Exception):
    """The settings are missing or wrong."""

def read_port(cfg):
    try:
        return int(cfg["port"])
    except (KeyError, ValueError) as err:
        raise ConfigError("port is missing or not a number") from err

try:
    read_port({"port": "abc"})
except ConfigError as err:
    print(err)                          # port is missing or not a number
    print(type(err.__cause__).__name__)   # ValueError
```

#### Several errors at once: notes, groups and `except*`

1. **`err.add_note("...")`** (3.11+) attaches extra information to an exception that is already on its way. It appears under the traceback. Use it to say *which* item failed.
2. **`ExceptionGroup`** (3.11+) carries several exceptions together. You'll meet it when several tasks fail at the same time, for example in an `asyncio.TaskGroup` ([topic 35](#35-asyncio)).
3. **`except*`** handles the matching part of a group and lets the rest continue. More than one `except*` block can run for the same group.

```python
def load_all(rows):
    errors, numbers = [], []
    for line, text in enumerate(rows, start=1):
        try:
            numbers.append(int(text))
        except ValueError as err:
            err.add_note(f"in line {line}")   # say where it happened
            errors.append(err)
    if errors:
        raise ExceptionGroup("bad rows", errors)
    return numbers

try:
    load_all(["1", "x", "3", "y"])
except* ValueError as group:
    for err in group.exceptions:
        print(err, "|", err.__notes__[0])
# invalid literal for int() with base 10: 'x' | in line 2
# invalid literal for int() with base 10: 'y' | in line 4
```

> **Tip**
>
> Collect errors when a person has to fix the input, such as an uploaded file. Reporting all ten bad rows at once is much kinder than stopping at the first one ten times.

### Questions

1. When does `else` run in a `try`, and why use it?

When does the `else` block of a `try` statement execute, and why not just put that code at the end of `try`?

#### 1. Keep the Try Block Small **Runs only on success**

`else` executes only if the `try` block raised **no** exception. Putting follow-up code in `else` keeps the `try` block tiny so you don't accidentally catch an exception raised by the follow-up code instead of the risky operation you meant to guard.

```python
def load_int(mapping, key):
    try:
        raw = mapping[key]
    except KeyError:
        return 0
    else:
        return int(raw)   # ValueError here is NOT swallowed as a missing key

print(load_int({"n": "42"}, "n"))   # 42
print(load_int({}, "n"))            # 0
```

> **Interactive animation:** `q-12-try-else`

2. What is the difference between `raise` and `raise err` inside an `except` block?

#### 1. Bare Re-Raise **No extra traceback line**

A bare `raise` sends the current exception on as it is, and it is the normal choice. `raise err` raises the same object but adds the current line to its traceback, which is noise. Use `raise Other(...) from err` when you want to change the type.

```python
def load():
    try:
        return 1 / 0
    except ZeroDivisionError:
        print("logging the failure")
        raise               # same exception, clean traceback

load()
# logging the failure
# ZeroDivisionError: division by zero
```

3. What does this function return, and why is it a trap?

#### 1. Cleanup Only in Finally **Error silently disappears**

It returns `"finally"`, and the error disappears. A `return` inside `finally` replaces both the earlier return value and any exception on its way out. Python 3.14 even prints a `SyntaxWarning` for it. Use `finally` for cleanup only.

```python
def trap():
    try:
        return 1 / 0
    finally:
        return "finally"

print(trap())   # finally
```

<a id="13-modules-and-imports"></a>

## 13. Modules, Packages & Imports

### Theory

- **Module** Any `.py` file <!-- great -->
- **Package** Folder of modules (`__init__.py`) <!-- good -->
- **Entry guard** `if __name__ == "__main__":` <!-- great -->
- **Search path** `sys.path` <!-- ok -->

Every `.py` file is a **module**; a directory of modules is a **package**. When you `import math`, Python locates the module along `sys.path`, executes it **once**, caches the module object in `sys.modules`, and binds the name `math` in your namespace. The idiom `if __name__ == "__main__":` lets a file act both as a runnable script (`__name__ == "__main__"`) and as an importable library (`__name__ == "my_module"`) without running side effects on import.

> **Analogy** 🎬
>
> **Picture it — a tool library with a checkout registry**
>
> Importing a module checks the registry (`sys.modules`) first. If it is already loaded, Python hands you a reference to the same toolbox instead of rebuilding it. `if __name__ == "__main__":` is the "demo mode" switch that only runs when you launch the file directly.

```python
import math
from pathlib import Path
from collections import Counter

print(math.sqrt(81))                           # 9.0
print(Path("/var/log/app.log").suffix)         # .log
print(Counter("banana").most_common(2))        # [('a', 3), ('n', 2)]

# Script vs import guard
def run_cli():
    return "CLI running"

if __name__ == "__main__":
    print(run_cli())                           # CLI running
```

#### When to Use It & How to Approach Problems with It

1. **A file should run as a script and also be imported?** Put the run code under `if __name__ == "__main__":`.
2. **An import gives strange missing attributes?** Check that your own file is not named like a standard library module, such as `random.py`.
3. **Edited a module but see the old behaviour?** It is cached in `sys.modules`, so start a new Python process.
4. **Tempted by a star import?** Import the names you need, so readers can see where each one comes from.

- **Strength — Batteries-included standard library** `pathlib`, `json`, `math`, `random`, `datetime`, `collections`, and `itertools` cover huge ground with zero third-party installs.
- **Weakness — Shadowing standard library names** Naming your own file `random.py` or `json.py` puts your file ahead of the standard library on `sys.path`, breaking `import random`.

> **Warning**
>
> Avoid `from module import *` in production code — it pollutes your namespace, makes it impossible for readers (or linters) to tell where a name came from, and can silently overwrite existing names.

#### What happens on `import`

> **Diagram:** `import-cache-decision` — import tax runs the file once and later imports reuse the cached module. `import tax` → in `sys.modules`? → yes: bind the name; no: find on `sys.path` → run once → store → bind.

> **Interactive animation:** `python-import-pipeline` — rendered by the page script in the HTML version.

Inside a package you can write imports in two ways:

1. **Absolute:** `from shop.cart import total`. It is clear and works from anywhere. Prefer it.
2. **Relative:** `from .cart import total`. It is short, but works only when the file runs as part of the package. Running that file directly fails with `ImportError: attempted relative import with no known parent package`. Run it with `python3 -m shop.checkout` instead.

> **Tip**
>
> Heavy imports slow down start-up. You can move a rarely used import inside the function that needs it. Python 3.15 adds a cleaner way: `lazy import pandas` at the top of the file loads the module only when you first use the name.

### Questions

1. Why does `if __name__ == "__main__":` matter when writing reusable modules?

#### 1. Main Guard **No side effects on import**

Python executes all top-level code in a file when it is imported. Without the `__name__ == "__main__"` guard, importing a helper function from `script.py` would immediately execute `script.py`'s CLI logic, network calls, or prints. With the guard, those statements only run when `python3 script.py` is invoked directly.

```python
# Imagine this lives in tax.py
def add_tax(amount, rate=0.08):
    return round(amount * (1 + rate), 2)

# Only runs via `python3 tax.py`, skipped on `import tax`
if __name__ == "__main__":
    print(add_tax(100))   # 108.0
```

2. Why does re-importing an edited `helpers.py` change nothing?

You edit `helpers.py` while the REPL is open and import it again, but nothing changes. Why?

#### 1. Cached Module Lookup **File runs only once**

The second `import` finds the module in `sys.modules` and does not run the file again. Restart the interpreter, or use `importlib.reload(helpers)` while experimenting. Names you imported earlier with `from helpers import x` still point at the old object even after a reload.

```python
import sys
import math
import math as again

print(math is again)           # True
print("math" in sys.modules)   # True
```

> **Interactive animation:** `q-13-module-cache`

3. You name your script `random.py` and `random.randint` stops working. What happened?

#### 1. Script Folder Shadows Library **Rename your file**

The folder of the script comes first in `sys.path`, so `import random` finds **your** file instead of the standard library. The error is `AttributeError: module 'random' has no attribute 'randint'`, and recent versions add a hint to rename the file. Print `module.__file__` whenever an import looks wrong.

<a id="14-file-io"></a>

## 14. File I/O & Context Managers

### Theory

- **Safe open** `with open(p, encoding="utf-8") as f:` <!-- great -->
- **Paths** `pathlib.Path` <!-- great -->
- **Formats** `json`, `csv` built in <!-- great -->
- **Streaming** `for line in f:` (`O(1)` RAM) <!-- great -->

Always open files with a `with` statement (a **context manager**). It guarantees the OS file descriptor is flushed and closed automatically when the block exits — even if an exception is raised halfway through reading or writing. Prefer `pathlib.Path` over string-based `os.path` joins: `Path("data") / "users.json"` works cleanly across Linux, macOS, and Windows.

> **Diagram:** `with-always-closes` — with open(...) as f: both ways out of the block close the file. open → body → finishes or raises → `__exit__` closes → next line or the error goes on.

> **Analogy** 🎬
>
> **Picture it — a self-closing hotel room door**
>
> Calling `f = open(...)` and `f.close()` manually is like propping a door open and hoping you remember to lock it even during a fire alarm. `with open(...) as f:` puts a hydraulic closer on the door so it always shuts the moment you leave.

> **Interactive animation:** `context-manager-file` — rendered by the page script in the HTML version.

```python
import json
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    cfg = Path(tmp) / "config.json"

    # Write JSON cleanly
    payload = {"app": "techtoday", "retries": 3}
    cfg.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    # Read back with a context manager
    with cfg.open("r", encoding="utf-8") as f:
        loaded = json.load(f)

    print(loaded["app"], loaded["retries"])   # techtoday 3
```

#### When to Use It & How to Approach Problems with It

1. **Opening any file?** Use `with` and pass `encoding="utf-8"` for text.
2. **File may be large?** Loop with `for line in f:` instead of reading it all at once. [topic 26](#26-iterators-and-generators) shows the same lazy idea.
3. **Before you use mode `"w"`:** it empties an existing file. Use `"a"` to add, or `"x"` to fail if the file exists.
4. **Second read comes back empty?** The position is at the end. Move back with `f.seek(0)` or open the file again.

- **Strength — Line-by-line streaming** Iterating `for line in f:` reads one line at a time, letting you process a 10 GB log file in a few megabytes of RAM.
- **Weakness — Platform default encodings** Up to Python 3.14, omitting `encoding="utf-8"` uses the OS locale (often CP1252 on Windows), causing `UnicodeDecodeError` or garbled non-ASCII text. Python 3.15 makes UTF-8 the default everywhere, but passing it explicitly is still the safe habit.

> **Warning**
>
> Opening an existing file with mode `"w"` **immediately truncates it to zero bytes**. Use `"a"` to append, or `"x"` to fail safely if the file already exists.

#### File modes and the `Path` methods you use most

1. `"r"` reads, `"w"` replaces the whole file, `"a"` adds to the end, and `"x"` creates the file but fails if it exists.
2. Add `"b"` for bytes (images, zip files). Then you must not pass `encoding`.
3. `Path.read_text()` and `Path.write_text()` open and close the file for you. Use them for small files.
4. `Path.glob("*.csv")` finds files, `path.exists()` checks, and `path.mkdir(parents=True, exist_ok=True)` creates folders safely.

```python
import csv
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp) / "reports" / "2026"
    folder.mkdir(parents=True, exist_ok=True)

    target = folder / "sales.csv"
    with target.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["city", "amount"])
        writer.writerow(["New York, NY", 120])   # the comma is quoted for you

    print([p.name for p in Path(tmp).rglob("*.csv")])   # ['sales.csv']
    print(target.read_text(encoding="utf-8").splitlines()[1])   # "New York, NY",120
    print(target.stem, target.suffix)                   # sales .csv
```

### Questions

1. Count the `ERROR` lines in a 5 GB log without running out of memory

How would you count the lines containing `"ERROR"` in a 5 GB log file without running out of memory?

#### 1. Stream Lines Lazily **O(1) memory**

Never call `f.read()` or `f.readlines()`, which load the entire file into RAM. Stream lines lazily with a generator expression inside `sum()`, keeping memory usage `O(1)`.

```python
import io

# Simulating a file stream with StringIO
fake_log = io.StringIO("INFO start\nERROR disk full\nINFO retry\nERROR timeout\n")
error_count = sum(1 for line in fake_log if "ERROR" in line)
print(error_count)   # 2
```

> **Interactive animation:** `q-14-stream-count`

2. Find the three most common words in a large text file.

#### 1. Line-by-Line Counter **Memory tracks unique words**

Read line by line so memory stays small, and update one `Counter`. Memory now depends on the number of **different** words, not on the size of the file.

```python
import io
from collections import Counter

def top_words(lines, k):
    counts = Counter()
    for line in lines:
        counts.update(line.lower().split())
    return counts.most_common(k)

text = io.StringIO("the cat and the dog\nthe cat sat\n")
print(top_words(text, 2))   # [('the', 3), ('cat', 2)]
```

3. Why does reading a file twice give an empty result the second time?

#### 1. Rewind the File Position **Position stays at end**

A file object remembers its position. After the first read the position is at the end. Go back with `f.seek(0)`, or keep the first result in a variable.

```python
import io

f = io.StringIO("hello")
print(repr(f.read()), repr(f.read()))   # 'hello' ''
f.seek(0)
print(f.read())                         # hello
```

<a id="15-virtual-environments"></a>

## 15. Virtual Environments & Packages

### Theory

- **Create** `python3 -m venv .venv` <!-- great -->
- **Install** `pip install requests` <!-- great -->
- **Pin** `pip freeze > requirements.txt` <!-- good -->
- **Rule** Never commit `.venv/` <!-- great -->

Every Python project should have its own **virtual environment** — an isolated directory (`.venv`) containing its own Python binary and `site-packages` folder. Without isolation, Project A needing `requests==2.28` and Project B needing `requests==2.32` would overwrite each other in your global Python installation and break one of the projects.

> **Diagram:** `venv-two-projects` — One .venv per project lets two versions of requests live side by side. One global `site-packages` holds one version; `shop-a/.venv` has 2.28 and `shop-b/.venv` has 2.32.

> **Analogy** 🎬
>
> **Picture it — separate toolboxes per job site**
>
> Instead of dumping every wrench from every project into one shared garage drawer, each project gets its own labelled toolbox (`.venv`). Deleting a project cleanly removes its toolbox without touching anything else on your machine.

```bash
# 1. Create an isolated environment
python3 -m venv .venv

# 2. Activate it (Linux / macOS)
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1

# 3. Install packages into .venv only
pip install requests pytest

# 4. Record exact versions for teammates / CI
pip freeze > requirements.txt

# 5. Recreate the environment elsewhere
pip install -r requirements.txt
```

#### When to Use It & How to Approach Problems with It

1. **Starting a project that needs packages?** Create `.venv` first, then install into it.
2. **An installed package cannot be imported?** Check that `pip` and `python3` are the same Python. Run `python3 -m pip install`.
3. **Sharing the project?** Commit `requirements.txt` or `pyproject.toml`, and add `.venv/` to `.gitignore`. See [topic 37](#37-packaging-and-tooling).
4. **See `externally-managed-environment`?** Do not force the install. Work inside a virtual environment.

- **Strength — Reproducible, conflict-free builds** Every teammate and CI runner installs the exact same dependency versions.
- **Weakness — Forgetting to activate** Running `pip install` without activating installs into the global Python — use `.venv/bin/python -m pip install ...` if you want to be 100% certain.

> **Warning**
>
> Add `.venv/` to `.gitignore` immediately. Virtual environments are OS- and path-specific and hundreds of megabytes large — commit `requirements.txt` or `pyproject.toml`, never `.venv/`.

#### What isolation looks like

> **Interactive animation:** `venv-isolation` — rendered by the page script in the HTML version.

#### The error `externally-managed-environment`

On many Linux systems and with Homebrew, `pip install` outside a virtual environment now stops with `error: externally-managed-environment`. The operating system uses that Python itself, and your packages could break it. Do not force it with `--break-system-packages`. Create a `.venv`, or use `pipx install <tool>` for command-line tools.

#### The same steps with `uv`

`uv` is a fast tool that creates the environment, installs packages, writes a lockfile and can even download Python itself.

```bash
uv init shop && cd shop      # new project with a pyproject.toml
uv add requests              # install and record the dependency
uv run python main.py        # run inside .venv, no activation needed
uv sync                      # recreate the exact environment elsewhere
uvx ruff check .             # run a tool without installing it in the project
```

### Questions

1. Why run `python3 -m pip install` instead of bare `pip install`?

Why do experienced Python developers often run `python3 -m pip install ...` instead of bare `pip install ...`?

#### 1. Run Pip Through Python **Right interpreter guaranteed**

On machines with multiple Python versions, the `pip` executable on your `PATH` can point to a different interpreter than `python3`. Running `python3 -m pip` guarantees packages install into the exact `python3` interpreter you are running.

2. Choose between `requirements.txt` and `pyproject.toml`

`requirements.txt` or `pyproject.toml`: which one should list your dependencies?

#### 1. Declare and Lock Separately **Identical installs**

Put the packages you **use directly**, with loose ranges, in `pyproject.toml`. Put the **exact versions of everything**, including indirect packages, in a lockfile such as `uv.lock` or a generated `requirements.txt`. The first says what you need. The second makes every install identical.

3. Find why an installed `requests` cannot be imported

`pip install requests` worked, but `import requests` says `ModuleNotFoundError`. How do you find the cause?

#### 1. Check Both Installations **Two different Pythons**

`pip` and `python3` are almost certainly two different installations. Ask each one where it lives, then install with the interpreter you actually run.

```bash
python3 -c "import sys; print(sys.executable)"   # which Python runs your code
python3 -m pip --version                         # which site-packages this pip writes to
python3 -m pip install requests                  # now they match
```

> **Interactive animation:** `q-15-two-pythons`

<a id="16-basic-recap"></a>

## 16. Basic Recap

### Theory

- **Status** `Productive in Python` <!-- great -->
- **Next** `Level 2: Advanced (Topics 17–42)` <!-- good -->

If you have mastered Topics 1–15, you already have the everyday toolkit used in 80% of production Python code. Here is the one-screen summary of the Basic mental models:

1. **Execution & Names (topics [1](#1-hello-python)–[2](#2-variables-and-types)):** CPython compiles `.py` → bytecode → VM. Variables are sticky labels pointing to heap objects; types live on objects; `list`/`dict`/`set` are mutable while `int`/`float`/`str`/`bool`/`tuple`/`None` are immutable.
2. **Operators & Text (topics [3](#3-operators)–[4](#4-strings)):** `/` is float division, `//` is floor division, `==` compares value while `is` compares identity (`is None`), `and`/`or` short-circuit to the deciding operand, and f-strings (`f"{x:.2f}"`) handle formatting.
3. **Flow & Loops (topics [5](#5-control-flow)–[6](#6-loops)):** Use guard clauses to keep code flat, `enumerate()` for indices, `zip()` for parallel iteration, and never mutate a collection while iterating over it.
4. **Collections & Comprehensions (topics [7](#7-lists-and-tuples)–[9](#9-comprehensions)):** `list` for ordered mutable sequences (`O(1)` index/append), `tuple` for immutable records, `dict`/`set` for `O(1)` hash lookup, and comprehensions for concise filter/transform pipelines.
5. **Functions, Classes & Errors (topics [10](#10-functions)–[12](#12-error-handling)):** Avoid mutable default arguments (`items=None`), initialize per-instance state in `__init__`, implement `__repr__`, and catch specific exceptions (EAFP) with `try`/`except`/`else`/`finally`.
6. **Modules, Files & Venvs (topics [13](#13-modules-and-imports)–[15](#15-virtual-environments)):** Guard script entry points with `if __name__ == "__main__":`, open files with `with open(..., encoding="utf-8")` and `pathlib.Path`, and isolate every project inside `.venv`.

**You can now:**

1. Write clean, idiomatic Python scripts that parse JSON/CSV/text files safely.
2. Choose the right built-in data structure (`list`, `tuple`, `dict`, `set`) for the job.
3. Structure multi-file projects with functions, classes, custom exceptions, and isolated virtual environments.
4. Move into **Level 2 — Advanced** to understand CPython internals, descriptors, generators, decorators, static typing, `asyncio`, concurrency, and testing.

#### Three small projects to try before Advanced

1. **Expense tracker:** read a CSV file, total the amounts per category, and print an aligned table. Uses [topic 4](#4-strings), [topic 8](#8-dicts-and-sets) and [topic 14](#14-file-io).
2. **Log summary:** stream a log file, count each level, and list the five most common errors. Uses [topic 6](#6-loops), [topic 8](#8-dicts-and-sets) and [topic 12](#12-error-handling).
3. **To-do command:** `todo add "buy milk"`, `todo list` and `todo done 2`, saved as JSON. Uses [topic 10](#10-functions), [topic 11](#11-classes-basics) and [topic 14](#14-file-io).

> **Key idea**
>
> Finish one of these without looking at a solution. If you get stuck, the place where you stop tells you which topic to read again.

#### When to Use It & How to Approach Problems with It

1. **Predicting output?** Draw each name and the object it points to before you follow the code.
2. **A value changed or is `None` when you did not expect it?** Check for a shared inner list, or a method such as `.sort()` that returns `None`.
3. **Reviewing a function?** Look for a mutable default, a broad `except` and a file opened without `with`.
4. **Stuck on a small project?** Start with plain functions and data, and add a class from [topic 11](#11-classes-basics) only when state needs a home.

### Questions

1. Predict the output when a sliced list's inner list is changed

Predict the output, then explain it: a list is copied with `b = a[:]`, and then one inner list is changed.

#### 1. Shallow Copy Sharing **Inner list is shared**

The slice makes a new **outer** list, so appending to `b` doesn't touch `a`. But both outer lists point to the same **inner** list, so changing that shows up in both. This is a shallow copy ([topic 2](#2-variables-and-types), [topic 7](#7-lists-and-tuples)). You'll meet the full story in [topic 17](#17-object-model-and-memory).

```python
a = [1, [2, 3]]
b = a[:]
b.append(4)
b[1].append(99)
print(a)   # [1, [2, 3, 99]]
print(b)   # [1, [2, 3, 99], 4]
```

> **Interactive animation:** `q-16-shallow-copy`

2. Predict the output: `sorted()` and `list.sort()` in the same program.

#### 1. New List or In Place **`.sort()` returns None**

`sorted()` returns a **new** list. `list.sort()` changes the list **in place** and returns `None`. Saving the result of `.sort()` is one of the most common beginner bugs, because the name now holds `None`.

```python
nums = [3, 1, 2]
ordered = sorted(nums)
result = nums.sort(reverse=True)
print(ordered)   # [1, 2, 3]
print(nums)      # [3, 2, 1]
print(result)    # None
```

3. Predict the output: a dictionary is changed through `.get()`.

#### 1. Store the Default First **First append is lost**

`d.get(key, [])` gives you a new empty list when the key is missing, but it does **not** store that list. So the first `append` is lost. `setdefault` stores the default and returns it. A `defaultdict(list)` does the same without the extra call ([topic 31](#31-collections-and-itertools)).

```python
groups = {}
groups.get("a", []).append(1)
print(groups)   # {}
groups.setdefault("a", []).append(1)
print(groups)   # {'a': [1]}
```

4. Find the three bugs in this function that reads a price list.

#### 1. Close, Catch, Fresh Default **No silent failures**

1. The file is never closed if a line is broken. Use `with` ([topic 14](#14-file-io)).
2. `except:` also hides typing mistakes and Ctrl+C. Catch `ValueError` only ([topic 12](#12-error-handling)).
3. `prices={}` is created once and shared by every call ([topic 10](#10-functions)).

The fixed version also strips each line and says which lines it skipped, so nothing disappears silently.

```python
import tempfile
from pathlib import Path

def broken(path, prices={}):
    f = open(path)
    for line in f:
        try:
            name, price = line.split(",")
            prices[name] = float(price)
        except:
            pass
    return prices

def load_prices(path):
    prices, skipped = {}, []
    with open(path, encoding="utf-8") as f:
        for number, line in enumerate(f, start=1):
            try:
                name, cents = line.strip().split(",")
                prices[name] = int(cents)     # whole cents, not float
            except ValueError:
                skipped.append(number)
    return prices, skipped

with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / "prices.csv"
    path.write_text("tea,250\nbroken line\nmilk,120\n", encoding="utf-8")
    print(load_prices(path))   # ({'tea': 250, 'milk': 120}, [2])
```

5. Write `password_problems` to list everything wrong with a password

Write `password_problems(text)`: at least 8 characters, one digit and one capital letter. Return a list of everything that's wrong.

#### 1. Rules as Data **All problems at once**

Returning a **list of problems** is more useful than `True` or `False`: an empty list means "fine", and the user sees everything at once. Keep the rules as data, a list of pairs with a message and a test, so that a new rule is one new line. `any()` with a generator expression reads almost like the sentence it implements ([topic 9](#9-comprehensions)).

```python
RULES = [
    ("at least 8 characters", lambda s: len(s) >= 8),
    ("one digit", lambda s: any(c.isdigit() for c in s)),
    ("one capital letter", lambda s: any(c.isupper() for c in s)),
]

def password_problems(text):
    return [message for message, ok in RULES if not ok(text)]

print(password_problems("hello"))
# ['at least 8 characters', 'one digit', 'one capital letter']
print(password_problems("Hello2026"))   # []
```

<a id="advanced"></a>

## Advanced

Everything beneath the surface — CPython's object and memory model, closures, descriptors, the data model, lazy generators, decorators, static typing, the standard library toolkit, `asyncio`, threading/multiprocessing, testing, and production idioms.

<a id="unit-4"></a>

## Unit 4 — Memory Model, Scope & Internals

How CPython allocates and frees objects, resolves variable scopes, binds arguments, destructures data, and encodes Unicode text.

<a id="17-object-model-and-memory"></a>

## 17. CPython Object Model & Memory

### Theory

- **Primary GC** `Reference counting` <!-- great -->
- **Cycle GC** `Generational (gen 0/1/2)` <!-- good -->
- **Identity** `id(obj)` (heap address) <!-- good -->
- **Memory trim** `__slots__` removes `__dict__` <!-- great -->

In [topic 2](#2-variables-and-types) you saw that variables are sticky labels pointing to objects. Under the hood in CPython, **every value is a heap-allocated C struct (`PyObject`)** carrying a reference count (`ob_refcnt`), a pointer to its type (`ob_type`), and its payload. When `ob_refcnt` drops to zero, CPython frees the object **immediately**. (A few objects that live for the whole program, such as `None`, `True` and small integers, are **immortal** since Python 3.12: their count never changes.) Because reference counting alone cannot free **reference cycles** (`a.other = b; b.other = a`), CPython also runs a **generational cyclic garbage collector** (`gc`) that periodically scans container objects in generations 0, 1, and 2.

> **Analogy** 🎬
>
> **Picture it — library books with checkout counters and a lost-and-found sweep**
>
> The sticky-label model from [topic 2](#2-variables-and-types) was a simplification; really, every jar has a mechanical clicker (`ob_refcnt`) counting how many labels point to it. When the clicker hits `0`, the jar is recycled on the spot. Once in a while, a janitor (`gc`) walks the aisles looking for pairs of jars that only point to each other and nobody else.

> **Interactive animation:** `refcount-gc` — rendered by the page script in the HTML version.

#### Shallow copy vs deep copy

Assignment (`b = a`) creates an alias. A **shallow copy** (`list(a)`, `a.copy()`, `copy.copy(a)`) creates a new outer container but keeps references to the same inner objects. `copy.deepcopy(a)` recursively duplicates nested objects as well.

```python
import copy
import sys

orig = [[1, 2], [3, 4]]
shallow = orig.copy()
deep = copy.deepcopy(orig)

orig[0].append(99)
print("orig:   ", orig)      # orig:    [[1, 2, 99], [3, 4]]
print("shallow:", shallow)   # shallow: [[1, 2, 99], [3, 4]]
print("deep:   ", deep)      # deep:    [[1, 2], [3, 4]]

# Inspecting reference counts (getrefcount adds +1 for its own arg)
token = object()
print(sys.getrefcount(token))   # 2
alias = token
print(sys.getrefcount(token))   # 3
```

> **Diagram:** `shallow-vs-deep-copy` — After `orig[0].append(99)` the shallow copy changes too, the deep one does not. `orig` and `shallow` point to the same inner lists; `deep` has its own `[1, 2]` and `[3, 4]`.

#### Interning and `__slots__`

CPython caches small integers (`-5` to `256`, and up to `1024` since Python 3.15) and identifier-like strings (interning), so two literals may share one `PyObject` — an implementation detail you must never rely on for equality. For classes with millions of instances, defining `__slots__ = ("x", "y")` replaces each instance's per-object `__dict__` hash table with a fixed C array, cutting memory use by ~40–60% and speeding up attribute access.

```python
import sys

class RegularPoint:
    def __init__(self, x, y):
        self.x, self.y = x, y

class SlottedPoint:
    __slots__ = ("x", "y")
    def __init__(self, x, y):
        self.x, self.y = x, y

r = RegularPoint(1, 2)
s = SlottedPoint(1, 2)
print("regular has __dict__:", hasattr(r, "__dict__"))   # regular has __dict__: True
print("slotted has __dict__:", hasattr(s, "__dict__"))   # slotted has __dict__: False
print("slotted < regular+dict:", sys.getsizeof(s) < sys.getsizeof(r) + sys.getsizeof(r.__dict__))   # slotted < regular+dict: True

# Edge case: __slots__ forbids arbitrary new attributes
s.z = 3   # AttributeError: 'SlottedPoint' object has no attribute 'z' and no __dict__ for setting new attributes
```

**Memory & copy trade-offs:**

1. **Alias (`b = a`):** `O(1)` time, `0` extra memory — mutations visible through both names.
2. **Shallow copy (`a.copy()`):** `O(n)` time, copies outer references only — nested mutables are still shared.
3. **Deep copy (`copy.deepcopy(a)`):** `O(total nodes)` time and memory — fully isolated, slowest.
4. **`__slots__`:** `O(1)` fixed memory per instance, faster attribute access, but disallows dynamic attributes and requires care with multiple inheritance.

#### When to Use It & How to Approach Problems with It

1. **Memory keeps growing?** Compare memory snapshots over time, then find what still holds the objects.
2. **Changing a nested structure without touching the original?** Use `copy.deepcopy()`. A shallow copy shares the inner objects.
3. **Must a file or connection close at a known time?** Use a context manager from [topic 28](#28-context-managers), not `__del__`.
4. **Millions of small objects with fixed attributes?** Consider `__slots__` to drop the per-object `__dict__`.

- **Strength — Deterministic cleanup via refcounting** Files and sockets without cycles are often freed immediately when their last reference leaves scope (though always use `with`, never rely on `__del__`).
- **Weakness — Reference cycles & `__del__` overhead** Circular references wait for the generational GC, and `copy.deepcopy()` is expensive on large graphs.

> **Interview**
>
> Interviewers frequently ask why `a = 256; b = 256; a is b` is `True` while `a = 257; b = 257` may be `False` across REPL lines (the small-integer cache ends at 256 before Python 3.15, and at 1024 from then on), and how CPython frees circular references (the generational cyclic GC, not reference counting).

#### Finding what uses your memory

1. `sys.getsizeof(obj)` measures one object only, **not** the objects it points to. A list of a million strings looks small.
2. `tracemalloc` shows which **lines** of your code allocated the memory. Take one snapshot before and one after, then compare them.
3. A `weakref` points to an object without keeping it alive. Use `weakref.WeakValueDictionary` for a cache that should not stop objects from being freed.

```python
import sys
import weakref

print(sys.getsizeof([]) < sys.getsizeof([0] * 100))   # True
print(sys.getsizeof(["x" * 1_000_000]) < 100)         # True

class Image:
    pass

cache = weakref.WeakValueDictionary()
img = Image()
cache["logo"] = img
print("logo" in cache)   # True
del img                  # last strong reference is gone
print("logo" in cache)   # False
```

### Questions

1. Why should you never rely on `__del__` to close files or database connections?

#### 1. Use a Context Manager **Deterministic release**

CPython does not guarantee when (or even whether, at interpreter shutdown) `__del__` runs if an object is part of a reference cycle or if a traceback frame still holds a reference to it. Always use a context manager (`with`) for deterministic resource release.

```python
import gc

class Node:
    def __init__(self, name):
        self.name = name
        self.peer = None

a, b = Node("A"), Node("B")
a.peer, b.peer = b, a     # reference cycle!
del a, b                  # refcounts drop from 2 to 1 (not freed yet)
collected = gc.collect()  # cyclic GC breaks the cycle
print("Cycle collected:", collected >= 2)   # Cycle collected: True
```

2. When does `copy.deepcopy()` fail or surprise you?

#### 1. Memo Handles Cycles Only **Locks and sockets fail**

`deepcopy()` handles cycles via an internal `memo` dict, but it cannot copy open file handles, locks, or sockets (raising `TypeError`), and it is orders of magnitude slower than shallow copying or constructing new immutable dataclasses.

```python
import copy, threading

lock = threading.Lock()
copy.deepcopy(lock)   # TypeError: cannot pickle '_thread.lock' object
```

3. A long-running service grows by 50 MB every hour. How do you find the leak?

#### 1. Compare Memory Snapshots **Something still holds it**

In Python, a "leak" is nearly always an object that something still points to. The usual suspects are module-level dictionaries used as caches, `@lru_cache(maxsize=None)`, lists that only grow, and callbacks that are never removed. Compare two `tracemalloc` snapshots to find the line that allocates, then find who keeps the reference.

```python
import tracemalloc

store = []                            # the "leak": it only ever grows

tracemalloc.start()
before = tracemalloc.take_snapshot()
for _ in range(1000):
    store.append(bytes(2000))
after = tracemalloc.take_snapshot()

top = after.compare_to(before, "lineno")[0]
print(top.size_diff > 1_000_000)      # True
tracemalloc.stop()
```

> **Interactive animation:** `q-17-find-leak`

<a id="18-scope-and-closures"></a>

## 18. Scope, Namespaces & Closures

### Theory

- **Lookup** `L → E → G → B` <!-- great -->
- **Rebind outer** `nonlocal` / `global` <!-- ok -->
- **Closure** Function + `__closure__` cells <!-- great -->
- **Trap** Late binding in loops <!-- bad -->

Python resolves every unqualified variable name using the **LEGB** rule: **L**ocal (current function) → **E**nclosing (outer functions) → **G**lobal (current module) → **B**uilt-ins (`len`, `print`, `int`). Crucial detail: **scope is decided at compile time**, not runtime. If a variable is assigned *anywhere* inside a function body, Python marks that name as **local for the entire function** — so reading it before the assignment raises `UnboundLocalError`, even if a global with the same name exists.

> **Analogy** 🎬
>
> **Picture it — searching concentric rooms with a backpack**
>
> To find a name, Python checks your desk (Local), then the office around it (Enclosing), then the whole building (Global), then the public library (Built-ins). A **closure** is an inner function that leaves the office carrying a small backpack (`__closure__`) containing live links (cells) to the enclosing variables it needs.

> **Interactive animation:** `legb-closure` — rendered by the page script in the HTML version.

#### Closures and `nonlocal`

When an inner function references a variable from an enclosing function, Python stores that variable in a shared **cell object** so it survives even after the outer function returns. To *rebind* that enclosing variable from inside the inner function, declare `nonlocal`.

```python
def make_counter(start=0):
    count = start
    def inc(step=1):
        nonlocal count
        count += step
        return count
    return inc

c1 = make_counter(10)
c2 = make_counter(0)
print(c1(), c1(5))   # 11 16
print(c2())          # 1
print(c1.__closure__[0].cell_contents)   # 16
```

#### Edge cases: `UnboundLocalError` and late binding in loops

Two classic bugs stem directly from Python's lexical scoping:

```python
# 1. UnboundLocalError: assignment anywhere makes `total` local everywhere
total = 100
def broken_add():
    total = total + 1
broken_add()   # UnboundLocalError: cannot access local variable 'total' where it is not associated with a value

# 2. Late-binding closure trap in a loop
buggy_fns = [lambda: i for i in range(3)]
print([fn() for fn in buggy_fns])   # [2, 2, 2]

# Fix: capture the current value via a default argument
fixed_fns = [lambda i=i: i for i in range(3)]
print([fn() for fn in fixed_fns])   # [0, 1, 2]
```

> **Diagram:** `late-binding-cells` — Lambdas made in a loop share one i, and a default argument saves each value. Three functions → one cell `i = 2` → `[2, 2, 2]`; with `i=i` each keeps 0, 1, 2.

**Scope keywords compared:**

1. **No keyword (read-only):** Reads from L → E → G → B; assigning creates a new local.
2. **`nonlocal x`:** Rebinds `x` in the nearest enclosing function scope (cannot refer to a global).
3. **`global x`:** Rebinds `x` at the module level (avoid in library code; prefer returning values or passing state).

#### When to Use It & How to Approach Problems with It

1. **See `UnboundLocalError`?** The function assigns that name somewhere, so Python treats it as local in the whole body.
2. **Need a little private state between calls?** Use a closure, and declare `nonlocal` if you rebind the variable. Closures also power [topic 27](#27-decorators).
3. **Functions made in a loop all return the last value?** Bind the value early, as in `lambda i=i: i`.
4. **A built-in stopped working?** Check whether you used its name, such as `list`, for your own variable.

- **Strength — Lightweight stateful factories** Closures replace single-method classes cleanly for counters, memoizers, and decorators.
- **Weakness — Late binding catches everyone once** Loop variables are shared across iterations in a single cell; lambdas created in a loop see the *final* loop value unless captured early.

> **Interview**
>
> The late-binding loop closure (`[lambda: i for i in range(3)]`) is one of the most common Python interview questions. Explain that closures capture **variables (cells)**, not values — so all three lambdas look up the same `i` cell when called, which holds `2` after the loop finishes.

#### Class bodies are not part of the chain

Methods do **not** see names from the class body as plain variables. The lookup jumps from the function straight to the enclosing *function* or the module. Inside a method, write `self.name` or `ClassName.name`.

```python
class Shop:
    tax = 0.2

    def price(self, net):
        return net * (1 + self.tax)   # plain `tax` would raise NameError

print(Shop().price(100))   # 120.0
```

### Questions

1. Why do lambdas in a comprehension all return 2? Fix it

Why does `[fn() for fn in [lambda: i for i in range(3)]]` print `[2, 2, 2]`, and what are two ways to fix it?

#### 1. Bind the Value Early **Shared closure cell**

All three lambdas share the same enclosing cell for `i`, which ends at `2` when the comprehension finishes. Fix it either by binding the value eagerly as a default parameter (`lambda i=i: i`) or with `functools.partial`.

```python
from functools import partial

fns = [partial(lambda x: x * 10, i) for i in range(3)]
print([fn() for fn in fns])   # [0, 10, 20]
```

2. What happens if you shadow a built-in like `list`?

What happens if you shadow a built-in like `list = [1, 2, 3]` in a module or function?

#### 1. Name Lookup Order **TypeError on later call**

Because Local and Global scopes are searched before Built-ins (LEGB), `list` now resolves to your variable instead of the built-in `list` constructor, causing `TypeError: 'list' object is not callable` when you later call `list(...)`. Never name variables `list`, `dict`, `id`, `str`, or `type`.

```python
def safe_names(items):
    # Use `item_list` or `values` instead of shadowing `list`
    result = list(items)
    return result

print(safe_names((1, 2, 3)))   # [1, 2, 3]
```

3. Write a `memoize` function with a closure.

#### 1. Cache in Enclosing Scope **Private and persistent**

The dictionary lives in the enclosing function, so it survives between calls and nobody outside can touch it. `functools.cache` does the same job and is what you would use in real code.

```python
def memoize(fn):
    cache = {}
    def wrapper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]
    return wrapper

calls = []

@memoize
def square(n):
    calls.append(n)
    return n * n

print(square(4), square(4), calls)   # 16 16 [4]
```

> **Interactive animation:** `q-18-memoize`

<a id="19-advanced-functions"></a>

## 19. Advanced Functions: `*args`, `**kwargs`, `/` & `*`

### Theory

- **Positional-only** Before `/` (3.8+) <!-- good -->
- **Keyword-only** After `*` <!-- great -->
- **Variadic** `*args` (tuple), `**kwargs` (dict) <!-- great -->
- **Partial** `functools.partial` <!-- good -->

In [topic 10](#10-functions) you used positional and default arguments. Python's full parameter signature gives library authors exact control over how callers may pass arguments: `def f(pos_only, /, standard, *args, kw_only, **kwargs)`. Everything before `/` **must** be passed positionally (letting you rename parameters later without breaking callers); everything after `*` **must** be passed by keyword (making boolean flags and options self-documenting at call sites).

> **Analogy** 🎬
>
> **Picture it — a shipping manifest with fixed slots and overflow crates**
>
> Positional-only parameters (`/`) are numbered slots on the truck; keyword-only parameters (`*`) are labelled boxes that must carry a name tag; `*args` sweeps any extra unlabeled parcels into a tuple, and `**kwargs` sweeps any extra labelled parcels into a dictionary.

> **Interactive animation:** `arg-binding` — rendered by the page script in the HTML version.

#### Full signature order and call-site unpacking

```python
def request(method, url, /, timeout=5, *headers, retries=1, **query):
    return {
        "method": method,
        "url": url,
        "timeout": timeout,
        "headers": headers,
        "retries": retries,
        "query": query,
    }

res = request("GET", "/items", 10, "Accept: json", retries=3, page=2)
print(res["method"], res["headers"], res["retries"], res["query"])
# GET ('Accept: json',) 3 {'page': 2}

# Unpacking iterables (*) and dicts (**) into a call
args = ("POST", "/orders")
opts = {"retries": 2, "dry_run": True}
print(request(*args, **opts)["query"])   # {'dry_run': True}

# Edge case: passing a positional-only parameter by keyword fails
def area(width, height, /):
    return width * height

area(width=3, height=4)
# TypeError: area() got some positional-only arguments passed as keyword arguments: 'width, height'

# With **query in the signature, those names land in query instead,
# so Python reports the positional slots as missing:
request(method="GET", url="/items")
# TypeError: request() missing 2 required positional arguments: 'method' and 'url'
```

> **Diagram:** `signature-slot-binding` — request("GET", "/items", 10, ...): where each value lands. The call is `request("GET", "/items", 10, "Accept: json", retries=3, page=2)`. `method` and `url` by position → `timeout` = 10 → `*headers` takes the extra value → `retries` by name → `**query` takes `page`.

#### `functools.partial` and `singledispatch`

`functools.partial` freezes some arguments of a function to produce a specialized callable. `@functools.singledispatch` lets you overload a function based on the **type of its first argument** — clean polymorphism without `if isinstance(...)` chains.

```python
from functools import partial, singledispatch

base2 = partial(int, base=2)
print(base2("10110"))   # 22

@singledispatch
def summarize(val):
    return f"other: {val}"

@summarize.register(int)
def _(val):
    return f"int({val * 2})"

@summarize.register(list)
def _(val):
    return f"list(len={len(val)})"

print(summarize(21))          # int(42)
print(summarize([1, 2, 3]))   # list(len=3)
print(summarize("hi"))        # other: hi
```

#### When to Use It & How to Approach Problems with It

1. **A boolean flag or option in a public function?** Put it after `*` so callers must name it.
2. **Writing a wrapper for any function?** Accept any positional and keyword arguments, and pass them all on unchanged.
3. **Passing the same arguments again and again?** Freeze them with `functools.partial`.
4. **Is `None` a real value here?** Use a private sentinel object as the default and compare it with `is`.

- **Strength — Unambiguous public APIs** Putting `*` before optional flags (`def export(data, *, compress=False, indent=2):`) prevents unreadable calls like `export(data, True, 2)`.
- **Weakness — Overusing `**kwargs` hides signatures** Accepting arbitrary `**kwargs` everywhere defeats IDE autocomplete, typos go unnoticed, and static type checkers lose visibility.

> **Interview**
>
> Interviewers look for when to use `*` (keyword-only) in real code: whenever a function has boolean flags or more than 2–3 optional settings, forcing keyword arguments makes every call site self-documenting and future-proof against parameter reordering.

### Questions

1. What is the exact required order of parameter kinds in a Python function definition?

#### 1. Fixed Parameter Order **Wrong order, SyntaxError**

From left to right: (1) positional-only (`/`), (2) positional-or-keyword, (3) `*args` (or bare `*`), (4) keyword-only, (5) `**kwargs`. Violating this order is a `SyntaxError`.

```python
def valid(a, /, b, c=0, *args, d, e=1, **kwargs):
    return (a, b, c, args, d, e, kwargs)

print(valid(1, 2, 3, 4, 5, d=6, extra=7))   # (1, 2, 3, (4, 5), 6, 1, {'extra': 7})
```

2. Write a wrapper that logs every call to any function

Write a forwarding wrapper that logs every call to any function regardless of its signature.

#### 1. Forward All Arguments **Works with any signature**

Accept `(*args, **kwargs)` and forward them with `fn(*args, **kwargs)`.

```python
def call_and_log(fn, *args, **kwargs):
    result = fn(*args, **kwargs)
    return f"{fn.__name__} -> {result}"

print(call_and_log(round, 3.14159, ndigits=2))   # round -> 3.14
```

3. How do you tell "not passed" from "passed None"?

`None` is a valid value for your parameter. How do you tell "not passed" from "passed `None`"?

#### 1. Private Sentinel Object **Compare with `is`**

Create a private marker object that no caller can pass by accident, and compare it with `is`. Python 3.15 has a built-in `sentinel` type for exactly this. A plain `object()` works on every version.

```python
_MISSING = object()

def update_user(user, *, nickname=_MISSING):
    if nickname is not _MISSING:
        user["nickname"] = nickname      # None means "clear it"
    return user

print(update_user({"nickname": "Ace"}))                  # {'nickname': 'Ace'}
print(update_user({"nickname": "Ace"}, nickname=None))   # {'nickname': None}
```

> **Interactive animation:** `q-19-sentinel`

<a id="20-unpacking-and-matching"></a>

## 20. Unpacking, Destructuring & Pattern Matching

### Theory

- **Starred** `head, *mid, tail = seq` <!-- great -->
- **Nested** `(a, (b, c)) = nested` <!-- good -->
- **Match** `match / case` (PEP 634) <!-- great -->
- **Guards** `case [x, y] if x == y:` <!-- good -->

Python's **iterable unpacking** works on any iterable (lists, tuples, strings, generators), and the starred target (`*rest`) always captures a `list` of zero or more remaining items. Building on that idea, **structural pattern matching** (`match`/`case`, Python 3.10+) matches both the **shape** (sequence length, dict keys, class attributes) and **values** of data while binding sub-parts in one step — far more powerful than a C `switch`.

> **Analogy** 🎬
>
> **Picture it — a shape-sorting mailbox**
>
> Each `case` slot has a cutout shape (a 2-element list, a dict with `"type": "click"`, a `Point(x, 0)` on the X-axis) plus an optional `if` guard lock. Data slides into the first slot whose shape and guard match, unpacking its inner pieces straight into local variables.

> **Interactive animation:** `pattern-matching` — rendered by the page script in the HTML version.

#### Starred and nested unpacking

> **Interactive animation:** `star-unpacking` — rendered by the page script in the HTML version.

```python
first, *middle, last = [10, 20, 30, 40, 50]
print(first, middle, last)   # 10 [20, 30, 40] 50

# Works even when starred slice is empty
a, *rest = [99]
print(a, rest)               # 99 []

# Nested destructuring in loops
records = [("Ana", (90, 95)), ("Bob", (80, 88))]
for name, (math_s, sci_s) in records:
    print(f"{name}: avg={(math_s + sci_s) / 2}")
# Ana: avg=92.5
# Bob: avg=84.0
```

#### Structural `match`/`case` with sequences, mappings, classes & guards

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def describe(event):
    match event:
        case {"type": "click", "pos": [x, y]} if x >= 0 and y >= 0:
            return f"Click at ({x}, {y})"
        case Point(x=0, y=0):
            return "Origin"
        case Point(x=x, y=y) if x == y:
            return f"Diagonal at {x}"
        case ["quit" | "exit", *rest]:
            return f"Stopping (extra={rest})"
        case _:
            return "Unhandled"

print(describe({"type": "click", "pos": [12, 34], "ts": 999}))   # Click at (12, 34)
print(describe(Point(5, 5)))                                      # Diagonal at 5
print(describe(["exit", "--force"]))                              # Stopping (extra=['--force'])
```

> **Diagram:** `match-first-case-wins` — describe(Point(5, 5)): cases are tried top to bottom until one fits. dict case (no) → `Point(x=0, y=0)` (no) → `Point(x=x, y=y) if x == y` (yes) → `'Diagonal at 5'`.

Notice a subtle rule: **mapping patterns ignore extra keys** (`"ts": 999` above still matched!), whereas **sequence patterns require an exact length** unless `*rest` is present.

#### When to Use It & How to Approach Problems with It

1. **Need the first, the last or the rest of a sequence?** Unpack it, as in `head, *mid, tail = seq`, instead of indexing.
2. **Branching on the shape of data, such as dicts or nested lists?** Use `match`/`case` with a guard for extra conditions.
3. **A `case` matches everything?** A bare name captures. Use a dotted name such as `HTTP.OK` to compare.
4. **Extra keys must be rejected?** A mapping pattern ignores them, so check for them yourself.

- **Strength — Eliminates fragile `isinstance` + indexing boilerplate** Parsing JSON payloads, AST nodes, and CLI commands becomes declarative and readable.
- **Weakness — Bare names capture instead of comparing** Writing `OK = 200; case OK:` binds a new local `OK` and matches *everything*! Use dotted names (`HTTP.OK`) or `Enum` members so Python treats them as value patterns.

> **Interview**
>
> Watch for the bare-name capture gotcha in `match`/`case`: `case TARGET:` is a **capture pattern** (matches anything and overwrites `TARGET`), while `case Constants.TARGET:` (dotted) is a **value pattern** (compares `==`).

### Questions

1. Swap or rotate variables without a temporary variable

How do you swap two variables or rotate three variables in Python without a temporary variable?

#### 1. Tuple Packing and Unpacking **Right side evaluated first**

Tuple packing and unpacking evaluate the entire right-hand side into a tuple before binding the left-hand targets, so no value is overwritten before it is read.

```python
a, b, c = 1, 2, 3
a, b, c = c, a, b
print(a, b, c)   # 3 1 2
```

2. Why does `case {"a": x}:` match `{"a": 1, "b": 2}` while `case [x]:` does not match `[1, 2]`?

#### 1. Partial Versus Exact Matching **Extra dict keys ignored**

Mapping patterns in PEP 634 perform **partial matching** (extra keys are ignored unless you capture them with `**rest`), because real JSON/event dicts often carry metadata keys. Sequence patterns match exact length unless a starred target (`[x, *rest]`) is included.

```python
def inspect_payload(p):
    match p:
        case {"id": uid, **extra}:
            return f"id={uid}, extra_keys={sorted(extra)}"
        case _:
            return "no id"

print(inspect_payload({"id": 7, "role": "dev", "active": True}))   # id=7, extra_keys=['active', 'role']
```

3. Evaluate a small expression tree with `match`

Evaluate a small expression tree such as `("+", 1, ("*", 2, 3))` with `match`.

#### 1. Match Tagged Shapes **Recursion follows the data**

Pattern matching works best on nested data with a tag. Each `case` states the shape and names its parts, and the recursion follows the structure of the data.

```python
def evaluate(node):
    match node:
        case int() | float():
            return node
        case ("+", left, right):
            return evaluate(left) + evaluate(right)
        case ("*", left, right):
            return evaluate(left) * evaluate(right)
        case _:
            raise ValueError(f"unknown node: {node!r}")

print(evaluate(("+", 1, ("*", 2, 3))))   # 7
evaluate(("?", 1))                       # ValueError: unknown node: ('?', 1)
```

> **Interactive animation:** `q-20-expr-match`

<a id="21-strings-and-encoding"></a>

## 21. Strings, Bytes & Encoding In Depth

### Theory

- **`str`** Sequence of Unicode code points <!-- great -->
- **`bytes`** Immutable sequence of `0..255` <!-- great -->
- **Boundary** `encode()` → bytes, `decode()` → str <!-- great -->
- **Concat** `"".join(parts)` is `O(n)` <!-- great -->

In [topic 4](#4-strings) we treated strings as sequences of characters. More precisely, a Python 3 `str` is a sequence of **Unicode code points** (abstract numbers like `U+0041` for `'A'` or `U+1F40D` for `'🐍'`), whereas `bytes` is a sequence of **raw 8-bit octets** (`0..255`) used for files, sockets, and cryptography. Python 3 strictly refuses to mix `str` and `bytes` implicitly — you must explicitly **encode** `str → bytes` on output and **decode** `bytes → str` on input (the "Unicode Sandwich" pattern).

> **Analogy** 🎬
>
> **Picture it — sheet music (`str`) vs an MP3 file (`bytes`)**
>
> Sheet music represents abstract musical notes (Unicode code points). To send music over a wire or save it to disk, you **encode** it into bytes (UTF-8). To read it back as notes, you must **decode** those bytes using the same encoding.

> **Interactive animation:** `unicode-utf8` — rendered by the page script in the HTML version.

#### Encoding, decoding, and `bytearray`

```python
text = "café 🐍"
raw = text.encode("utf-8")
print(len(text), len(raw))          # 6 10
print(raw)                          # b'caf\xc3\xa9 \xf0\x9f\x90\x8d'
print(raw.decode("utf-8"))          # café 🐍

# Code point inspection
print(ord("A"), chr(65), hex(ord("🐍")))   # 65 A 0x1f40d

# Mutable byte buffer for binary protocols
buf = bytearray(b"hello")
buf[0] = ord("H")
print(bytes(buf))                   # b'Hello'

# Edge case: decoding with the wrong codec or mixing str + bytes
b"hello" + " world"   # TypeError: can't concat str to bytes
```

> **Diagram:** `str-encode-utf8-bytes` — "café 🐍" is 6 code points but 10 bytes in UTF-8. c, a, f, space take 1 byte each → é takes 2 → 🐍 takes 4.

#### Performance: `"".join()` vs `+=`

Because `str` is immutable, building a string with `out += chunk` in a loop can degrade toward `O(n²)` across implementations (CPython has a fragile optimization when `refcnt == 1`, which breaks the moment another reference exists). Collecting chunks in a list and calling `"".join(chunks)` is guaranteed `O(n)` everywhere because Python measures the total length once and allocates a single buffer.

#### When to Use It & How to Approach Problems with It

1. **Data from a file or socket?** Decode to `str` at the edge, work in `str`, and encode only on the way out. Files are in [topic 14](#14-file-io).
2. **Input may hold bad bytes?** Choose an error handler in `decode()` on purpose.
3. **Two strings look the same but are not equal?** Check their code points, then normalize both before you compare.
4. **Writing a regex or a path full of backslashes?** Use a raw string, and remember it cannot end in a single backslash.

- **Strength — Explicit Unicode Sandwich prevents Mojibake** Decoding at I/O boundaries and keeping all internal logic in `str` eliminates encoding corruption bugs.
- **Weakness — `len(str)` counts code points, not visual graphemes or bytes** Emoji sequences with skin tones or combining accents can have `len(s) > 1` for a single visible glyph, and UTF-8 byte length is often larger than `len(s)`.

> **Interview**
>
> Interviewers often ask: "What is the difference between `str` and `bytes` in Python 3, and why does `len('café'.encode('utf-8'))` equal `5` while `len('café')` is `4`?" Because `'é'` (`U+00E9`) is 1 Unicode code point in `str`, which UTF-8 encodes as 2 bytes (`\xc3\xa9`).

#### Same text, different code points

`é` can be stored as one code point, or as `e` followed by a combining accent. The two look the same on screen but are not equal. Normalise both sides with `unicodedata.normalize("NFC", text)` before you compare or store text. To ignore case, use `casefold()`, which handles more languages than `lower()`.

```python
import unicodedata

one = "caf\u00e9"
two = "cafe\u0301"
print(one == two, len(one), len(two))                 # False 4 5
print(unicodedata.normalize("NFC", two) == one)       # True
print("Straße".casefold() == "STRASSE".casefold())    # True
```

#### Template strings (Python 3.14+)

An f-string gives you finished text. A **t-string** gives you a `Template` object that still knows which parts were typed by you and which were inserted. A library can then escape the inserted values, which is what you need to build HTML or SQL safely.

```python
from html import escape
from string.templatelib import Interpolation

def html(template):
    parts = []
    for part in template:
        parts.append(escape(str(part.value)) if isinstance(part, Interpolation) else part)
    return "".join(parts)

name = "<script>"
print(html(t"<p>Hello {name}</p>"))   # <p>Hello &lt;script&gt;</p>
```

### Questions

1. Safely decode network bytes that may hold invalid UTF-8

How do you safely decode bytes from an untrusted network source that might contain invalid UTF-8 sequences?

#### 1. Choose an Error Handler **No crash on bad bytes**

Pass `errors="replace"` (substitutes the replacement character `�`, `U+FFFD`) or `errors="ignore"` to `.decode("utf-8", errors="replace")` so malformed bytes don't crash your parser with `UnicodeDecodeError`.

```python
corrupt = b"ok-\xff-end"
print(corrupt.decode("utf-8", errors="replace"))   # ok-�-end
```

> **Interactive animation:** `q-21-decode-replace`

2. Why do raw strings exist, and what can they not end with?

Why do raw strings (`r"..."`) exist, and what is the one thing a raw string cannot end with?

#### 1. Literal Backslashes **No odd trailing backslash**

Raw strings treat backslashes as literal characters — essential for regexes (`r"\d+\s+"`) and Windows paths. However, a raw string cannot end with an **odd number of backslashes** (`r"C:\"` is a `SyntaxError`) because the trailing `\"` still escapes the closing quote during lexing.

```python
pattern = r"\d{3}-\d{4}"
print(pattern, len(pattern))   # \d{3}-\d{4} 11
```

3. `len()` of an emoji gives 5 or 7. Is that a bug?

#### 1. Count Code Points **Not a bug**

No. `len()` counts code points, and many emoji are several code points joined together. A family emoji is made of separate people joined by an invisible character called a *zero-width joiner*. If you must count what a person sees, use a library such as `regex` with the pattern `\X`.

```python
family = "\U0001F468\u200D\U0001F469\u200D\U0001F467"   # man + joiner + woman + joiner + girl
print(len(family))                    # 5
print(len(family.encode("utf-8")))    # 18
```

<a id="unit-5"></a>

## Unit 5 — Object-Oriented Design & Protocols

Mastering Python's class system: C3 MRO and cooperative `super()`, the Python Data Model (dunders), descriptors, dataclasses, and enums.

<a id="22-oop-in-depth"></a>

## 22. OOP In Depth: Inheritance, MRO & Composition

### Theory

- **MRO** `C3 Linearization` (`Cls.__mro__`) <!-- great -->
- **`super()`** Next class in **MRO**, not parent <!-- great -->
- **Methods** Instance / `@classmethod` / `@staticmethod` <!-- good -->
- **Rule** Favor composition over deep inheritance <!-- great -->

In [topic 11](#11-classes-basics) you saw single inheritance. Python supports **multiple inheritance** and solves the classic "diamond problem" deterministically using **C3 Linearization**, producing a flat Method Resolution Order (`Cls.__mro__`) where every subclass appears before its parents and parent order is preserved. Crucially, `super()` does **not** mean "call my parent class" — it means "call the **next class in `type(self).__mro__`**", enabling cooperative mixins.

> **Analogy** 🎬
>
> **Picture it — a relay baton passed down a pre-computed guest list**
>
> When `D` inherits from `(B, C)` which both inherit from `A`, Python computes one guest list: `[D, B, C, A, object]`. Each `super()` call hands the baton to the next person on that list so `A` is called exactly once instead of twice.

> **Interactive animation:** `mro-diamond` — rendered by the page script in the HTML version.

#### Cooperative `super()` and MRO

```python
class Base:
    def trace(self):
        return ["Base"]

class Left(Base):
    def trace(self):
        return ["Left"] + super().trace()

class Right(Base):
    def trace(self):
        return ["Right"] + super().trace()

class Diamond(Left, Right):
    def trace(self):
        return ["Diamond"] + super().trace()

print([c.__name__ for c in Diamond.__mro__])   # ['Diamond', 'Left', 'Right', 'Base', 'object']
print(Diamond().trace())                        # ['Diamond', 'Left', 'Right', 'Base']
```

#### `@property`, `@classmethod`, `@staticmethod` and ABCs

1. **`@property`:** Exposes computed or validated state using attribute syntax (`obj.temp = 25`), so you never need Java-style `get_x()`/`set_x()` boilerplate up front.
2. **`@classmethod`:** Receives `cls` (the class, respecting subclasses) — ideal for **alternative constructors** like `User.from_json(raw)`.
3. **`@staticmethod`:** Receives neither `self` nor `cls` — a plain utility function namespaced on the class.
4. **Abstract Base Classes (`abc.ABC`, `@abstractmethod`):** Enforce that subclasses implement required methods before they can be instantiated.

> **Diagram:** `method-kinds-first-arg` — Three Method Kinds — Each Gets a Different First Argument. Three method kinds, each gets a different first argument. `t.is_freezing()` gets `self = t` → `Temperature.from_fahrenheit(212)` gets `cls = Temperature` → `Temperature.c_to_f(100)` gets nothing extra.

```python
from abc import ABC, abstractmethod

class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("Below absolute zero")
        self._celsius = value

    @classmethod
    def from_fahrenheit(cls, f):
        return cls((f - 32) * 5 / 9)

t = Temperature.from_fahrenheit(212)
print(t.celsius)   # 100.0

class Notifier(ABC):
    @abstractmethod
    def send(self, msg): ...

# Edge case: instantiating an ABC without implementing abstract methods fails
Notifier()   # TypeError: Can't instantiate abstract class Notifier without an implementation for abstract method 'send'
```

#### When to Use It & How to Approach Problems with It

1. **Is it an "is a" or a "has a" relation?** For "has a", pass an object in and use composition.
2. **Using multiple inheritance?** Call `super().__init__()` in every class, never `Parent.__init__(self)` by name.
3. **An attribute now needs validation?** Turn it into a `@property` and callers keep the same syntax.
4. **Behaviour looks wrong?** Print `Cls.__mro__` to see which class `super()` calls next.

- **Strength — `@property` lets you start simple and add validation later** Callers keep using `obj.price` without breaking when you later add bounds checking.
- **Weakness — Deep inheritance hierarchies become brittle** Prefer **composition** (holding a `Logger` or `Storage` helper inside `self`) and small single-purpose mixins over 5-level class trees.

> **Interview**
>
> Interviewers love asking the difference between `@classmethod` and `@staticmethod`: `@classmethod` receives `cls` so `Subclass.from_str(...)` returns an instance of `Subclass`, whereas `@staticmethod` hardcodes or ignores the class and cannot participate in subclass polymorphism.

#### How a class is created

`class` is a statement that runs. Python executes the body, collects the names in a dictionary, and calls a **metaclass** (normally `type`) to build the class object. Creating an instance is another call, with two steps.

> **Interactive animation:** `class-creation` — rendered by the page script in the HTML version.

1. **`__new__(cls, ...)`** creates the empty object. You need it only for immutable types (a subclass of `str` or `tuple`) and similar special cases.
2. **`__init__(self, ...)`** fills the object in. This is where nearly all your code belongs.
3. **`__init_subclass__(cls, ...)`** runs on the parent every time someone subclasses it. It covers most jobs that used to need a metaclass, such as registering plugins.

```python
class Exporter:
    registry = {}

    def __init_subclass__(cls, *, fmt, **kwargs):
        super().__init_subclass__(**kwargs)
        Exporter.registry[fmt] = cls

class CsvExporter(Exporter, fmt="csv"):
    pass

class JsonExporter(Exporter, fmt="json"):
    pass

print(sorted(Exporter.registry))                      # ['csv', 'json']
print(type(CsvExporter), type(CsvExporter()).__name__)   # <class 'type'> CsvExporter
```

### Questions

1. Why does `Parent.__init__(self)` break multiple inheritance?

Why does calling `Parent.__init__(self)` directly break cooperative multiple inheritance?

#### 1. Cooperative Super Calls **Each class runs once**

Calling `Parent.__init__(self)` bypasses the MRO, causing the shared base class (`Base.__init__`) to be invoked twice in a diamond hierarchy (or skipping sibling mixins entirely). Using `super().__init__(...)` walks the C3 MRO cleanly so every class runs once.

```python
class A:
    def __init__(self):
        self.log = ["A"]

class B(A):
    def __init__(self):
        super().__init__()
        self.log.append("B")

class C(A):
    def __init__(self):
        super().__init__()
        self.log.append("C")

class D(B, C):
    def __init__(self):
        super().__init__()
        self.log.append("D")

print(D().log)   # ['A', 'C', 'B', 'D']
```

> **Interactive animation:** `q-22-cooperative-super`

2. How does Python handle "private" attributes (`_x` vs `__x`)?

#### 1. Convention and Name Mangling **Not true security**

A single leading underscore (`_x`) is a convention meaning "internal API — don't rely on this". A double leading underscore (`__x`, without trailing underscores) triggers **name mangling** to `_ClassName__x`, which prevents accidental name collisions in subclasses (not true security encapsulation).

```python
class Secret:
    def __init__(self):
        self.__code = 42

s = Secret()
print(s._Secret__code)   # 42
```

3. Save a report to disk or cloud using composition

Replace inheritance with composition in this case: "a report that can be saved to disk or to the cloud".

#### 1. Plug In a Storage Object **No class per combination**

With inheritance you would need a class for every combination (`DiskReport`, `CloudReport`, `CloudPdfReport`...). With composition the report **has a** storage object. You can mix any report with any storage, and pass a fake one in tests.

```python
class MemoryStorage:
    def __init__(self):
        self.files = {}

    def save(self, name, text):
        self.files[name] = text

class Report:
    def __init__(self, storage):
        self.storage = storage          # any object with a save() method

    def publish(self):
        self.storage.save("report.txt", "total: 42")

storage = MemoryStorage()
Report(storage).publish()
print(storage.files)   # {'report.txt': 'total: 42'}
```

<a id="23-dunder-methods"></a>

## 23. Magic / Dunder Methods (Data Model)

### Theory

- **Protocol** Syntax → `__dunder__` hook <!-- great -->
- **Equality** `__eq__` + `__hash__` contract <!-- great -->
- **Containers** `__len__`, `__getitem__`, `__contains__` <!-- good -->
- **Operators** `__add__`, `__lt__`, `__call__` <!-- good -->

Python's elegance comes from its **Data Model**: built-in functions and operators (`len(x)`, `a + b`, `x in c`, `for item in c`, `obj()`) don't hardcode knowledge of your classes — they dispatch directly to **dunder** (double-underscore) methods (`__len__`, `__add__`, `__contains__`, `__iter__`, `__call__`). Implementing these hooks makes your custom objects behave like native Python types.

> **Analogy** 🎬
>
> **Picture it — standard wall outlets for appliances**
>
> Python's syntax (`+`, `len()`, `[]`, `in`, `with`) is the wall outlet. Dunder methods are the standard prongs on your plug. Give your class `__len__` and `__getitem__`, and it plugs straight into `len()`, indexing, slicing, and `for` loops.

> **Interactive animation:** `dunder-dispatch` — rendered by the page script in the HTML version.

#### Value objects, operators, and containers

```python
from functools import total_ordering

@total_ordering
class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))

    def __lt__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x**2 + self.y**2) < (other.x**2 + other.y**2)

    def __bool__(self):
        return bool(self.x or self.y)

v1, v2 = Vector(1, 2), Vector(3, 4)
print(v1 + v2)                # Vector(4, 6)
print(v1 < v2, v1 <= v2)      # True True
print(bool(Vector(0, 0)))     # False
print({v1: "start"}[Vector(1, 2)])   # start
```

#### The `__eq__` / `__hash__` contract and `NotImplemented`

1. **Always return `NotImplemented` (not `raise TypeError`)** for unsupported types in binary operators (`__add__`, `__eq__`, `__lt__`). That tells Python to try the right operand's reflected method (`__radd__`) before raising `TypeError`.
2. **Hash contract:** If `a == b`, then `hash(a) == hash(b)` **must** hold, and hashable objects should be immutable. Defining `__eq__` without `__hash__` automatically sets `__hash__ = None` (making instances unhashable) to protect dicts and sets from silent corruption.

> **Diagram:** `mutated-key-lost` — Change a Hashed Object and the Set Can No Longer Find It. Change a hashed object and the set can no longer find it. `s = {v1}` → `v1.x = 9` → `v1 in s` is `False` and `Vector(1, 2) in s` is `False`, yet `len(s)` is still 1.

#### When to Use It & How to Approach Problems with It

1. **Your object should work with `len()`, `in` or a `for` loop?** Add the matching dunder methods instead of custom method names.
2. **Writing `__eq__`?** Decide about `__hash__` too, or instances stop working in sets and as dict keys. Recall keys in [topic 8](#8-dicts-and-sets).
3. **An operator gets a type you do not support?** Return `NotImplemented` so Python can try the other operand.
4. **Need sorting and `min()` to work?** Define `__eq__` and `__lt__`, then add `@total_ordering`.

- **Strength — Seamless integration with built-ins** Implementing `__lt__` + `@total_ordering` gives you `sorted()`, `min()`, `max()`, and `heapq` for free.
- **Weakness — Mutating a hashed object breaks dicts/sets** If an object's hash changes after insertion into a `set` or `dict`, lookups will silently fail to find it.

> **Interview**
>
> If you define `__eq__` on a class, Python automatically sets `__hash__ = None`. Interviewers ask why: because default `object.__hash__` hashes by memory identity (`id`), which would violate the invariant `a == b => hash(a) == hash(b)`.

### Questions

1. Make a `Playlist` work with `len()`, indexing, `in` and loops

Make a custom `Playlist` class work with `len()`, indexing, slicing, `in`, and `for` loops.

#### 1. Sequence Protocol Methods **Just two methods**

Implementing `__len__` and `__getitem__` is enough for all of those — Python even falls back to sequential `__getitem__` for iteration and `in` if `__iter__` / `__contains__` are absent.

```python
class Playlist:
    def __init__(self, tracks):
        self._tracks = list(tracks)
    def __len__(self):
        return len(self._tracks)
    def __getitem__(self, idx):
        return self._tracks[idx]

pl = Playlist(["Intro", "Chorus", "Outro"])
print(len(pl), pl[1], "Outro" in pl)   # 3 Chorus True
```

2. What does `__call__` enable, and when would you use it over a plain function?

#### 1. Callable Instances **Callable with state**

Implementing `__call__` makes an instance callable like a function (`obj(x)`), which is useful when you want a callable that carries inspectable mutable state, configuration, or multiple helper methods (such as ML layers, rate limiters, or stateful validators).

```python
class Multiplier:
    def __init__(self, factor):
        self.factor = factor
    def __call__(self, x):
        return x * self.factor

double = Multiplier(2)
print(double(21), callable(double))   # 42 True
```

3. Your `__add__` works for `money + 5` but `sum(list_of_money)` fails. Why?

#### 1. Reflected Addition **Sum starts from 0**

`sum()` starts from `0`, so its first step is `0 + money`. The `int` does not know your class and returns `NotImplemented`, so Python tries `money.__radd__(0)`. Define `__radd__`, or give `sum()` a proper start value.

```python
class Money:
    def __init__(self, cents):
        self.cents = cents

    def __add__(self, other):
        if isinstance(other, Money):
            return Money(self.cents + other.cents)
        if other == 0:                  # the start value of sum()
            return self
        return NotImplemented

    __radd__ = __add__

    def __repr__(self):
        return f"Money({self.cents})"

print(sum([Money(100), Money(250)]))   # Money(350)
Money(100) + "x"   # TypeError: unsupported operand type(s) for +: 'Money' and 'str'
```

> **Interactive animation:** `q-23-sum-radd`

<a id="24-descriptors"></a>

## 24. Descriptors & Attribute Lookup

### Theory

- **Protocol** `__get__`, `__set__`, `__delete__` <!-- great -->
- **Data desc** Defines `__set__` or `__delete__` <!-- great -->
- **Non-data desc** Defines only `__get__` <!-- good -->
- **Powers** `@property`, methods, `@classmethod` <!-- great -->

Descriptors are the hidden engine behind almost all of Python's object-oriented machinery: **`@property`, bound methods, `@classmethod`, `@staticmethod`, and `__slots__` are all implemented as descriptors**. Any object defining `__get__`, `__set__`, or `__delete__` and stored as a **class attribute** intercepts attribute access on instances.

> **Analogy** 🎬
>
> **Picture it — a strict concierge vs a fallback receptionist**
>
> When you ask for `obj.attr`, Python checks in exact priority order:
> 1. **Data descriptor** on the class (the strict concierge — overrides even `obj.__dict__`!).
> 2. **Instance `obj.__dict__`** (your own room key).
> 3. **Non-data descriptor** or plain class attribute (the fallback receptionist — e.g., methods or cached properties).
> 4. **`__getattr__`** (last-resort hook, only called if everything above missed).

> **Interactive animation:** `descriptor-lookup` — rendered by the page script in the HTML version.

#### Building a reusable validated descriptor

Instead of copy-pasting five identical `@property` setters for positive numbers, write one descriptor with `__set_name__` (Python 3.6+):

```python
class PositiveNumber:
    def __set_name__(self, owner, name):
        self.private_name = f"_{name}"

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return getattr(obj, self.private_name)

    def __set__(self, obj, value):
        if not isinstance(value, (int, float)) or value <= 0:
            raise ValueError(f"{self.private_name[1:]} must be > 0, got {value!r}")
        setattr(obj, self.private_name, value)

class Order:
    price = PositiveNumber()
    qty = PositiveNumber()

    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

    @property
    def total(self):
        return self.price * self.qty

o = Order(12.5, 4)
print(o.total)          # 50.0

# Edge case: invalid assignment is rejected automatically
o.qty = -2   # ValueError: qty must be > 0, got -2
```

> **Diagram:** `descriptor-shared-state-on-obj` — One Descriptor on the Class, One Value per Instance. One descriptor on the class, one value per instance. `Order.price` and `Order.qty` are shared → `__set__` stores `_price` and `_qty` in each object's `__dict__` → `o.qty = -2` raises `ValueError` and `o._qty` stays 4.

#### `__getattribute__` vs `__getattr__`

1. **`__getattribute__(self, name)`** runs on **every** attribute lookup (easy to cause infinite recursion unless you delegate to `super().__getattribute__(name)`).
2. **`__getattr__(self, name)`** runs **only** when normal lookup raises `AttributeError` — ideal for dynamic proxies and lazy fallbacks.

#### When to Use It & How to Approach Problems with It

1. **The same check copied into several properties?** Write one descriptor with `__set_name__` and reuse it.
2. **Only one attribute needs logic?** A plain `@property` is enough.
3. **An attribute gives an unexpected value?** Check in order: data descriptor, instance `__dict__`, class attribute, `__getattr__`.
4. **Need a fallback for missing names?** Use `__getattr__`. Override `__getattribute__` only if every access must be intercepted.

- **Strength — Reusable field validation and ORM columns** Django models, SQLAlchemy columns, and `@functools.cached_property` all rely on descriptors.
- **Weakness — Storing state on `self` (the descriptor) instead of `obj` (the instance)** Because the descriptor lives on the *class*, storing `self.value = value` would share one value across all instances! Always store per-instance state on `obj` (e.g. `setattr(obj, self.private_name, value)`).

> **Interview**
>
> A classic senior Python question: "How does `obj.method()` know what `self` is?" Functions in Python are **non-data descriptors** — accessing `obj.method` invokes `Function.__get__(obj, Class)`, which returns a **bound method** object pairing the function with `obj`.

### Questions

1. Why does `cached_property` compute once but `property` every time?

Why does `@functools.cached_property` compute a value only once, while `@property` recomputes on every access?

#### 1. Non-Data Descriptor Caching **Instance dict wins**

`@property` is a **data descriptor** (it defines `__set__`), so it always takes priority over `obj.__dict__`. `@functools.cached_property` is a **non-data descriptor** (only `__get__`): on first access it computes the value and stores it in `obj.__dict__[name]`. Every subsequent access hits `obj.__dict__` directly at `O(1)` speed, bypassing the descriptor!

```python
from functools import cached_property

class Report:
    def __init__(self, nums):
        self.nums = nums
        self.computes = 0

    @cached_property
    def total(self):
        self.computes += 1
        return sum(self.nums)

r = Report([10, 20, 30])
print(r.total, r.total, r.computes)   # 60 60 1
```

2. What happens when a descriptor is accessed on the class itself?

What happens when a descriptor is accessed on the class itself (`Order.price`) instead of an instance (`o.price`)?

#### 1. Return the Descriptor Itself **`obj` is None**

`__get__(self, obj, objtype)` is called with `obj=None` and `objtype=Order`. By convention, descriptors return `self` when `obj is None` so callers can introspect the descriptor object itself.

```python
class Tag:
    def __get__(self, obj, objtype=None):
        return self if obj is None else "instance-val"

class Box:
    label = Tag()

print(isinstance(Box.label, Tag), Box().label)   # True instance-val
```

3. Write a lazy descriptor that computes a value once

Write a small `lazy` descriptor that computes a value once, like `cached_property`.

#### 1. Store in Instance Dict **Only `__get__` defined**

Define only `__get__`, which makes it a **non-data** descriptor. After the first access, store the result in the instance `__dict__` under the same name. From then on the instance value wins, and the descriptor is not called again.

```python
class lazy:
    def __init__(self, fn):
        self.fn = fn

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        value = obj.__dict__[self.name] = self.fn(obj)
        return value

class Page:
    @lazy
    def words(self):
        print("counting...")
        return 3

p = Page()
print(p.words, p.words)
# counting...
# 3 3
```

> **Interactive animation:** `q-24-lazy-descriptor`

<a id="25-dataclasses-and-enums"></a>

## 25. Dataclasses & Enums

### Theory

- **`@dataclass`** Auto `__init__`, `__repr__`, `__eq__` <!-- great -->
- **Immutable** `@dataclass(frozen=True, slots=True)` <!-- great -->
- **Mutable field** `field(default_factory=list)` <!-- great -->
- **`Enum`** Type-safe fixed constants <!-- great -->

Writing repetitive `__init__`, `__repr__`, and `__eq__` methods for data-holding classes is noisy and error-prone. `@dataclass` (Python 3.7+) generates them automatically from type annotations when the class is created; after that, calling them costs the same as hand-written methods. Pair it with `Enum` / `StrEnum` (3.11+) to replace fragile magic strings and integer codes with self-documenting, iterable constants.

> **Analogy** 🎬
>
> **Picture it — a printed form template and a dropdown menu**
>
> A `@dataclass` is a clean form template that automatically knows how to fill itself in (`__init__`), print itself (`__repr__`), and compare two forms (`__eq__`). An `Enum` is a locked dropdown menu: only the listed choices are valid.

#### Dataclasses: `frozen`, `slots`, `default_factory`, and `__post_init__`

> **Interactive animation:** `dataclass-build` — rendered by the page script in the HTML version.

```python
from dataclasses import dataclass, field, asdict, replace

@dataclass(frozen=True, slots=True)
class Money:
    cents: int                    # whole cents: never store money as float (§2)
    currency: str = "USD"

    def __post_init__(self):
        if self.cents < 0:
            raise ValueError("cents cannot be negative")

m1 = Money(1999)
m2 = replace(m1, cents=2999)      # clean copy with one field changed
print(m1)                         # Money(cents=1999, currency='USD')
print(m2)                         # Money(cents=2999, currency='USD')
print(asdict(m1))                 # {'cents': 1999, 'currency': 'USD'}

# Mutable defaults MUST use default_factory (dataclass rejects bare [])
@dataclass
class Cart:
    owner: str
    items: list[str] = field(default_factory=list)

c1, c2 = Cart("Ana"), Cart("Bob")
c1.items.append("book")
print(c1.items, c2.items)         # ['book'] []

# Edge case: mutating a frozen dataclass raises FrozenInstanceError
m1.cents = 0   # FrozenInstanceError: cannot assign to field 'cents'
```

#### `Enum`, `IntEnum`, `StrEnum`, and `auto()`

```python
from enum import Enum, StrEnum, auto

class Role(StrEnum):
    ADMIN = auto()     # "admin"
    EDITOR = auto()    # "editor"
    VIEWER = auto()    # "viewer"

print(Role.ADMIN, Role.ADMIN == "admin")   # admin True
print([r.value for r in Role])             # ['admin', 'editor', 'viewer']
print(Role("editor") is Role.EDITOR)       # True
```

**Choosing a record type:**

1. **`@dataclass(slots=True)`:** Default choice for mutable domain models with methods.
2. **`@dataclass(frozen=True, slots=True)`:** Default choice for hashable, immutable value objects (can be dict keys / set elements).
3. **`typing.NamedTuple`:** Ultra-lightweight immutable tuple subclass when you want tuple unpacking (`x, y = pt`).
4. **`TypedDict`:** Typing plain JSON `dict`s without changing runtime representation.

> **Diagram:** `pick-record-type` — Which Record Type? Answer Three Questions in Order. Which record type? Plain JSON dict → `TypedDict`; else tuple unpacking → `NamedTuple`; else dict key or never changes → `@dataclass(frozen=True, slots=True)`; else `@dataclass(slots=True)`.

#### When to Use It & How to Approach Problems with It

1. **A class that mainly holds data?** Use `@dataclass`, and `frozen=True` when it must be a dict key.
2. **A field holds a list or dict?** Write `field(default_factory=list)` so each object gets its own.
3. **Comparing against magic strings?** Make an `Enum` or `StrEnum` so typos fail loudly.
4. **Only typing a plain JSON dict?** `TypedDict`, covered in [topic 30](#30-type-hints), adds hints and leaves the value a dict.

- **Strength — Eliminates boilerplate and catches mutable default bugs** `@dataclass` refuses `items: list = []` at class-definition time with a helpful `ValueError`.
- **Weakness — `frozen=True` is shallow** Just like a tuple, a frozen dataclass prevents reassigning fields, not mutating a `list` inside a field — use `tuple[str, ...]` for deeply immutable records.

> **Interview**
>
> Interviewers often ask: "How do you validate or normalize fields in a `frozen=True` dataclass inside `__post_init__`?" You can read attributes normally, and if you need to normalize one, use `object.__setattr__(self, "field", normalized_val)`.

#### More dataclass and enum options

1. **`kw_only=True`** forces callers to name every field. It also lets a subclass add required fields after optional ones.
2. **`order=True`** adds `<`, `<=`, `>` and `>=`, comparing the fields from top to bottom.
3. **`field(compare=False)`** leaves a field out of `==` and ordering. **`field(repr=False)`** hides secrets from logs.
4. **`Flag`** is an enum whose members can be combined with `|`, which suits permissions.

```python
from dataclasses import dataclass, field
from enum import Flag, auto

@dataclass(order=True)
class Task:
    priority: int
    name: str = field(compare=False)

print(min(Task(2, "ship"), Task(1, "test")).name)   # test

class Permission(Flag):
    READ = auto()
    WRITE = auto()
    DELETE = auto()

mine = Permission.READ | Permission.WRITE
print(Permission.WRITE in mine, Permission.DELETE in mine)   # True False
```

### Questions

1. Why does `@dataclass` reject a list as a default value?

Why does `@dataclass` raise `ValueError: mutable default <class 'list'> for field items is not allowed`?

#### 1. Default Factory **Fresh list per instance**

To save you from the classic shared-mutable-class-attribute bug ([topic 11](#11-classes-basics)). Using `field(default_factory=list)` calls `list()` inside the generated `__init__`, giving every instance its own fresh list.

```python
from dataclasses import dataclass, field

@dataclass
class TagSet:
    tags: set[str] = field(default_factory=set)

a, b = TagSet(), TagSet()
a.tags.add("python")
print(sorted(a.tags), sorted(b.tags))   # ['python'] []
```

> **Interactive animation:** `q-25-default-factory`

2. How does `Enum` differ from a plain class with uppercase constants?

#### 1. Singleton Members **No accidental reassignment**

`Enum` members are singletons compared with `is`, cannot be accidentally reassigned, support reverse lookup by value (`Role("editor")`), can be iterated, and work cleanly with `match`/`case` value patterns and static exhaustiveness checks.

```python
from enum import Enum

class Status(Enum):
    PENDING = 1
    DONE = 2

print(Status.PENDING.name, Status.PENDING.value)   # PENDING 1
```

3. `NamedTuple`, `dataclass` or `dict`: how do you choose?

#### 1. Match Type to Data **Tuple, class or mapping**

A `NamedTuple` **is** a tuple, so it unpacks, has a fixed order, and compares equal to a plain tuple. That is handy for small return values and surprising for domain objects. A dataclass is a real class with its own identity and options. A `dict` fits data whose keys are only known at run time.

```python
from typing import NamedTuple
from dataclasses import dataclass

class PointT(NamedTuple):
    x: int
    y: int

@dataclass(frozen=True)
class PointD:
    x: int
    y: int

x, y = PointT(1, 2)
print(x, y, PointT(1, 2) == (1, 2))   # 1 2 True
print(PointD(1, 2) == (1, 2))         # False
```

<a id="unit-6"></a>

## Unit 6 — Pythonic Power Tools

Lazy data pipelines with iterators and generators, reusable cross-cutting wrappers with decorators and context managers, functional tools, and modern static typing.

<a id="26-iterators-and-generators"></a>

## 26. Iterators & Generators

### Theory

- **Protocol** `__iter__()` + `__next__()` <!-- great -->
- **Generator** `yield` pauses & resumes frame <!-- great -->
- **Memory** `O(1)` lazy streaming <!-- great -->
- **Caveat** Single-pass (exhaustible) <!-- bad -->

In [topic 6](#6-loops) you used `for` loops over lists. Under the hood, `for x in obj:` calls `it = iter(obj)` (which calls `obj.__iter__()`), then repeatedly calls `next(it)` (`it.__next__()`) until `StopIteration` is raised. A **generator function** (any function containing `yield`) automatically builds an iterator whose **entire execution frame** — local variables and instruction pointer — freezes on each `yield` and resumes on the next `next()`. This lets you process infinite or multi-gigabyte streams in `O(1)` memory.

> **Analogy** 🎬
>
> **Picture it — a chef cooking dishes to order vs a buffet table**
>
> A list comprehension lays out all 10,000 plates on a buffet table upfront (`O(n)` RAM). A generator is a chef who cooks one plate, hands it through the window (`yield`), and pauses with the pan still warm until you ask for the next plate (`next()`).

> **Interactive animation:** `generator-yield` — rendered by the page script in the HTML version.

#### Generator functions, generator expressions, and `yield from`

```python
def fibonacci(limit):
    a, b = 0, 1
    while a <= limit:
        yield a
        a, b = b, a + b

print(list(fibonacci(20)))   # [0, 1, 1, 2, 3, 5, 8, 13]

# Generator expression: lazy O(1) memory, parentheses instead of brackets
total = sum(n * n for n in range(1, 6))
print(total)                 # 55

# yield from delegates cleanly to a sub-iterable
def flatten(nested):
    for item in nested:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item

print(list(flatten([1, [2, [3, 4]], 5])))   # [1, 2, 3, 4, 5]
```

#### Edge case: generator exhaustion

```python
gen = (x * 10 for x in range(3))
print(list(gen))   # [0, 10, 20]
print(list(gen))   # []  (exhausted — iterators are single-pass!)

# Calling next() past the end raises StopIteration
next(gen)   # StopIteration:
```

**List vs Generator:**

1. **List (`[...]`):** `O(n)` memory, supports `len()`, indexing, slicing, and multiple passes.
2. **Generator (`(...)` / `yield`):** `O(1)` memory, supports infinite streams and short-circuiting (`any()`, `next()`), single-pass only.

#### When to Use It & How to Approach Problems with It

1. **Data too big to hold, or only a few results needed?** Yield items one at a time.
2. **Need `len()`, indexing or two passes?** Build a list instead. See [topic 9](#9-comprehensions).
3. **The second loop gets nothing?** A generator runs once. Return a new one from `__iter__` or call the function again.
4. **Several steps over one stream?** Chain generators, such as lines, then parsed, then filtered.

- **Strength — Composable streaming pipelines** Chain generators (`lines → parsed → filtered`) and memory stays flat regardless of file size.
- **Weakness — Single-pass exhaustion bugs** Passing a generator to a function that iterates over its input twice silently sees an empty sequence on the second pass.

> **Interview**
>
> Know the difference between an **iterable** (has `__iter__`, e.g. `list`, can produce fresh iterators repeatedly) and an **iterator** (has both `__iter__` returning `self` and `__next__`, single-use). Every iterator is an iterable, but not every iterable is an iterator.

#### Pipelines, `send()` and `close()`

Small generators connect like pipes. Each one pulls a single item from the one before it, so nothing is stored in between. A generator can also **receive** values: `gen.send(value)` resumes it, and the paused `yield` expression returns that value. `gen.close()` stops it early and still runs its `finally` block.

> **Diagram:** `generator-pipeline-pull` — list(only("ERROR", read(log))) Pulls One Line at a Time. `list(only("ERROR", read(log)))` pulls one line at a time. `ERROR disk` is kept → `INFO ok` is skipped and the next line is pulled → `ERROR net` is kept → `StopIteration` ends the list.

```python
def read(lines):
    for line in lines:
        yield line.strip()

def only(level, lines):
    return (line for line in lines if line.startswith(level))

log = ["ERROR disk\n", "INFO ok\n", "ERROR net\n"]
print(list(only("ERROR", read(log))))   # ['ERROR disk', 'ERROR net']

def running_average():
    total = count = 0
    average = None
    while True:
        value = yield average
        total += value
        count += 1
        average = total / count

avg = running_average()
next(avg)                               # run to the first yield
print(avg.send(10), avg.send(20))       # 10.0 15.0
avg.close()
```

### Questions

1. Write a lazy `chunked` generator for any iterable

Write a lazy `chunked(iterable, size)` generator that yields slices of length `size` from any iterable (including generators).

#### 1. Repeated Islice Batches **No full list built**

Use `itertools.islice` inside a `while` loop with the walrus operator so it works on arbitrary iterators without converting the whole input to a list.

```python
from itertools import islice

def chunked(iterable, size):
    it = iter(iterable)
    while batch := list(islice(it, size)):
        yield batch

print(list(chunked(range(7), 3)))   # [[0, 1, 2], [3, 4, 5], [6]]
```

2. Get the first matching item with a default, without building a list

How do you get the first matching item from a sequence with a fallback default without building a list?

#### 1. Next Over a Generator **Stops at first match**

Combine `next()` with a generator expression and a default second argument. It stops scanning the instant it finds a match (`O(1)` extra memory).

```python
users = [{"id": 1, "active": False}, {"id": 2, "active": True}, {"id": 3, "active": True}]
first_active = next((u["id"] for u in users if u["active"]), None)
print(first_active)   # 2
```

3. Write an iterable class whose object can be looped over many times.

#### 1. Fresh Generator Per Loop **Second loop still works**

Put the loop state in a **generator method**, not on the object. `__iter__` written with `yield` returns a fresh iterator for every loop. If `__iter__` returns `self` instead, the second loop finds nothing left.

```python
class Countdown:
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        n = self.start
        while n > 0:
            yield n
            n -= 1

c = Countdown(3)
print(list(c), list(c))   # [3, 2, 1] [3, 2, 1]
```

4. Merge several sorted streams into one sorted stream without loading them all.

#### 1. Heap-Based Merge **One item per stream**

`heapq.merge` keeps only the next item of each stream in a small heap. Memory depends on the number of streams, not on their length. This is how you combine sorted log files that are larger than RAM.

```python
from heapq import merge

a = iter([1, 4, 9])
b = iter([2, 3, 10])
print(list(merge(a, b)))   # [1, 2, 3, 4, 9, 10]
```

> **Interactive animation:** `q-26-heap-merge`

<a id="27-decorators"></a>

## 27. Decorators

### Theory

- **Syntax** `@dec` ≡ `fn = dec(fn)` <!-- great -->
- **Preserve meta** `@functools.wraps(fn)` <!-- great -->
- **Runs at** Definition time, not call time <!-- ok -->
- **Built-ins** `@lru_cache`, `@cache`, `@property` <!-- great -->

A **decorator** is a higher-order function that takes a callable (or class) and returns a wrapped or modified callable. The `@dec` syntax is pure syntactic sugar for `fn = dec(fn)` executed **at function definition time** (when the module loads), while the inner `wrapper(*args, **kwargs)` runs every time `fn(...)` is called. Always apply `@functools.wraps(fn)` to the inner wrapper so `fn.__name__`, `fn.__doc__`, and `inspect.signature` stay intact.

> **Analogy** 🎬
>
> **Picture it — gift-wrapping a box before putting it on the shelf**
>
> Decorating `def fetch(): ...` with `@retry` wraps the function box once when it is placed on the shelf (definition time). Later, every time someone opens the gift (calls `fetch()`), they pass through the outer wrapper layer first.

> **Interactive animation:** `decorator-wrap` — rendered by the page script in the HTML version.

#### Basic decorator, parameterized decorator, and `@lru_cache`

```python
from functools import wraps, lru_cache

def trace(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        result = fn(*args, **kwargs)
        print(f"{fn.__name__}{args} -> {result}")
        return result
    return wrapper

@trace
def multiply(a, b):
    """Multiply two numbers."""
    return a * b

multiply(6, 7)                  # multiply(6, 7) -> 42
print(multiply.__name__)        # multiply

# Parameterized decorator (3 levels: factory -> decorator -> wrapper)
def repeat(times):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            return [fn(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(3)
def ping():
    return "pong"

print(ping())                   # ['pong', 'pong', 'pong']

# Built-in memoization
@lru_cache(maxsize=128)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(30), fib.cache_info().hits > 0)   # 832040 True
```

#### Edge case: stacking order & forgetting `@wraps`

When two decorators are stacked, the **bottom** one wraps `fn` first:
`@outer` over `@inner` means `fn = outer(inner(fn))` — so at call time `outer` enters first, calls `inner`, which calls `fn`. And forgetting `@wraps(fn)` causes `fn.__name__` to become `"wrapper"`, breaking logging, `pytest`, and serialization tools.

> **Diagram:** `stacked-decorator-order` — @outer Over @inner — a Call Passes Through outer First. `@outer` over `@inner`: a call passes through `outer` first. outer before → inner before → `fn()` → inner after → outer after.

#### When to Use It & How to Approach Problems with It

1. **The same caching, retry or timing code around many functions?** Move it into one decorator.
2. **Writing the wrapper?** Forward every argument, return the result and add `@functools.wraps(fn)`.
3. **Adding `@lru_cache`?** Every argument must be hashable.
4. **Stacked decorators behave oddly?** The bottom one wraps first, and the top one runs first at call time.

- **Strength — Clean separation of cross-cutting concerns** Caching, retries, auth checks, timing, and registration stay out of core business logic.
- **Weakness — Debugging indirection and unhashable cache args** `@lru_cache` requires all arguments to be hashable (passing a `list` raises `TypeError: unhashable type: 'list'`), and deeply stacked decorators lengthen tracebacks.

> **Interview**
>
> Interviewers often ask why `@lru_cache` on an instance method can cause a **memory leak**: the cache lives on the function (class level) and stores `(self, ...)` keys, keeping every instance alive forever! Use `@functools.cached_property` or cache a standalone/static helper instead.

#### Keeping the types of a decorated function

A wrapper typed as `Callable[..., Any]` makes the type checker forget the real signature. `ParamSpec` (written `**P` since Python 3.12) carries the parameters through, so callers still get completion and errors.

```python
from collections.abc import Callable
from functools import wraps

def logged[**P, R](fn: Callable[P, R]) -> Callable[P, R]:
    @wraps(fn)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        print(f"calling {fn.__name__}")
        return fn(*args, **kwargs)
    return wrapper

@logged
def add(a: int, b: int) -> int:
    return a + b

print(add(2, 3))
# calling add
# 5
```

### Questions

1. Write a decorator that retries a function on `ValueError`

Write a `@retry(max_attempts=3)` decorator that retries a function when it raises `ValueError`.

#### 1. Three-Layer Decorator **Last error re-raised**

Use a 3-layer parameterized decorator with `@wraps(fn)`, looping up to `max_attempts` and re-raising the last error if all attempts fail.

```python
from functools import wraps

def retry(max_attempts=3):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, max_attempts + 1):
                try:
                    return fn(*args, **kwargs)
                except ValueError:
                    if attempt == max_attempts:
                        raise
        return wrapper
    return decorator

calls = 0
@retry(max_attempts=3)
def flaky():
    global calls
    calls += 1
    if calls < 3:
        raise ValueError("not ready")
    return f"succeeded on try {calls}"

print(flaky())   # succeeded on try 3
```

> **Interactive animation:** `q-27-retry`

2. In what order do `@A` and `@B` execute when stacked on `def f(): ...`?

#### 1. Bottom-Up Wrapping **B applies first, A runs first**

At definition time: `B(f)` runs first, then `A(result)` runs second. At call time: `A`'s wrapper runs before `B`'s wrapper, which runs before `f`.

```python
def tag(name):
    def dec(fn):
        def wrap():
            return f"{name}({fn()})"
        return wrap
    return dec

@tag("A")
@tag("B")
def core():
    return "x"

print(core())   # A(B(x))
```

3. Write a decorator that works both as `@timed` and as `@timed(label="db")`.

#### 1. Partial When Unbracketed Missing **One decorator, two forms**

When it is used without brackets, Python passes the function as the first argument. When it is used with brackets, the first argument is missing. Test for that, and use `partial` to wait for the function.

```python
from functools import partial, wraps

def timed(fn=None, *, label=None):
    if fn is None:
        return partial(timed, label=label)
    name = label or fn.__name__

    @wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"[{name}] start")
        return fn(*args, **kwargs)
    return wrapper

@timed
def a():
    return 1

@timed(label="db")
def b():
    return 2

print(a() + b())
# [a] start
# [db] start
# 3
```

<a id="28-context-managers"></a>

## 28. Context Managers In Depth

### Theory

- **Protocol** `__enter__()` + `__exit__(exc_type, exc_val, tb)` <!-- great -->
- **Generator form** `@contextlib.contextmanager` <!-- great -->
- **Dynamic stack** `contextlib.ExitStack` <!-- good -->
- **Suppress** Returning `True` from `__exit__` swallows error <!-- ok -->

In [topic 14](#14-file-io) you used `with open(...) as f:`. Any object implementing `__enter__` and `__exit__` works with `with` — locks, database transactions, temporary directories, timers, and mocks. When the `with` block exits (normally or via an exception), Python always calls `__exit__(exc_type, exc_val, exc_tb)`. If `__exit__` returns a truthy value (`True`), the exception is **suppressed**; otherwise it propagates normally.

> **Analogy** 🎬
>
> **Picture it — a surgical checklist with guaranteed cleanup**
>
> `__enter__` scrubs in and hands you the tool (`as value`). `__exit__` always sterilizes and puts the tool away — whether the procedure succeeded or raised an alarm (`exc_type`).

> **Interactive animation:** `context-exit` — rendered by the page script in the HTML version.

#### Class-based vs `@contextmanager` vs `ExitStack`

```python
from contextlib import contextmanager, suppress, ExitStack

# 1. Class-based context manager
class Timer:
    def __enter__(self):
        self.events = ["started"]
        return self
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.events.append("stopped" if exc_type is None else f"failed:{exc_type.__name__}")
        return False   # do NOT suppress exceptions

with Timer() as t:
    t.events.append("work")
print(t.events)   # ['started', 'work', 'stopped']

# 2. Generator-based context manager (always wrap yield in try/finally!)
@contextmanager
def managed_list(items):
    snapshot = list(items)
    try:
        yield items
    except Exception:
        items[:] = snapshot   # rollback on error!
        raise

data = [1, 2]
try:
    with managed_list(data) as d:
        d.append(3)
        raise RuntimeError("boom")
except RuntimeError:
    pass
print("Rolled back:", data)   # Rolled back: [1, 2]

# 3. contextlib.suppress for clean intentional ignoring
with suppress(KeyError):
    del {"a": 1}["missing"]
print("Continued cleanly")    # Continued cleanly
```

#### Edge case: forgetting `try/finally` in `@contextmanager`

In a `@contextmanager` generator, if code inside the `with` block raises an exception, Python throws that exception **into the `yield` line**. Without `try: yield ... finally: cleanup()`, your cleanup code after `yield` is skipped!

> **Diagram:** `contextmanager-try-finally` — An Error in the with Block Is Raised at the yield Line. An error in the `with` block is raised at the `yield` line. Plain `yield`: `lock.release()` is skipped. `try: yield finally:`: the lock is released, then the error carries on.

#### When to Use It & How to Approach Problems with It

1. **Every "start" needs an "end"?** Locks, transactions and temporary settings all fit `with`.
2. **Using `@contextmanager`?** Wrap `yield` in `try`/`finally`, or cleanup is skipped when the block raises.
3. **Errors vanish inside a `with` block?** Check that `__exit__` does not return `True` for every exception.
4. **Number of resources known only at run time?** Use `contextlib.ExitStack`.

- **Strength — Guaranteed resource safety and rollback semantics** Ideal for database transactions (commit on success, rollback on error), locks, and temporary overrides.
- **Weakness — Accidental exception suppression** Returning `True` from `__exit__` silently swallows bugs if you didn't specifically check `exc_type`.

> **Interview**
>
> When asked to write a context manager with `@contextmanager`, always wrap `yield` in `try ... finally` — interviewers specifically watch for whether your cleanup still runs when the `with` block raises an exception.

### Questions

1. Open a changing number of files in one `with` statement

How do you open a dynamic number of files (e.g. from a list of paths) inside a single `with` statement?

#### 1. Stack Context Managers **Exits in reverse order**

Use `contextlib.ExitStack()`, which lets you call `stack.enter_context(cm)` inside a loop and guarantees every entered context manager exits in reverse (LIFO) order.

```python
from contextlib import ExitStack
import io

streams = [io.StringIO("a"), io.StringIO("b"), io.StringIO("c")]
with ExitStack() as stack:
    opened = [stack.enter_context(s) for s in streams]
    print([s.read() for s in opened])   # ['a', 'b', 'c']
print(all(s.closed for s in streams))   # True
```

2. What is the async equivalent of `__enter__`/`__exit__`?

#### 1. Async Context Protocol **Used with `async with`**

`__aenter__` and `__aexit__` (or `@contextlib.asynccontextmanager`), used with `async with` for async network clients, connection pools, and `asyncio.TaskGroup`.

3. Write an async context manager that commits on success and rolls back on error.

#### 1. Try, Except, Else Around Yield **Commit only on success**

The shape is the same as the normal version, with `async def` and `async with`. The `else` block runs only when the body finished without an error.

```python
import asyncio
from contextlib import asynccontextmanager

@asynccontextmanager
async def transaction(log):
    log.append("begin")
    try:
        yield
    except Exception:
        log.append("rollback")
        raise
    else:
        log.append("commit")

async def main():
    log = []
    async with transaction(log):
        pass
    try:
        async with transaction(log):
            raise ValueError("bad data")
    except ValueError:
        pass
    return log

print(asyncio.run(main()))   # ['begin', 'commit', 'begin', 'rollback']
```

> **Interactive animation:** `q-28-async-transaction`

<a id="29-functional-tools"></a>

## 29. Functional Tools: `map`, `filter`, `reduce` & `functools`

### Theory

- **Lazy** `map(fn, it)`, `filter(fn, it)` <!-- good -->
- **Fold** `functools.reduce(fn, it)` <!-- ok -->
- **Fast ops** `operator.itemgetter`, `attrgetter` <!-- great -->
- **Idiom** Prefer comprehensions over `map`/`filter` + `lambda` <!-- great -->

Python is multi-paradigm and includes functional staples — `map()`, `filter()`, `functools.reduce()`, and the `operator` module. In Python 3, `map()` and `filter()` return **lazy iterators** (not lists). As a rule of thumb: if you already have a named function (`map(int, raw_nums)`), `map`/`filter` is clean and fast; if you would have to write a `lambda`, a comprehension or generator expression is almost always clearer.

> **Analogy** 🎬
>
> **Picture it — plumbing adapters between pipes**
>
> `map` transforms each item flowing through a pipe, `filter` drops items that fail a predicate, and `reduce` collapses the entire stream into a single accumulated value (like `sum` or `math.prod`).

```python
from functools import reduce
from operator import itemgetter, mul

# Named function with map/filter: clean and lazy
raw = ["10", "20", "30"]
nums = list(map(int, raw))
print(nums)   # [10, 20, 30]

# Comprehension is usually cleaner than filter + lambda
big = [n for n in nums if n > 15]
print(big)    # [20, 30]

# reduce: fold a sequence (note: prefer sum() / math.prod() when available)
product = reduce(mul, [2, 3, 4, 5])
print(product)   # 120

# operator.itemgetter is faster and cleaner than lambda r: r["score"]
rows = [{"name": "Bob", "score": 82}, {"name": "Ana", "score": 95}]
print(sorted(rows, key=itemgetter("score"), reverse=True))
# [{'name': 'Ana', 'score': 95}, {'name': 'Bob', 'score': 82}]
```

> **Diagram:** `map-filter-reduce-flow` — map Changes Items, a Filter Drops Some, reduce Folds Into One. map changes items, a filter drops some, reduce folds into one. `"10", "20", "30"` → `map(int)` → `10, 20, 30` → keep `n > 15` → `20, 30`. `reduce(mul, [2, 3, 4, 5])`: 2 → 6 → 24 → 120.

> **Interactive animation:** `lazy-map-filter` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Already have a named function?** `map(int, raw_nums)` reads well. If you need a `lambda`, write a comprehension.
2. **Before you use `reduce`:** check whether `sum()`, `max()`, `any()`, `all()` or `math.prod()` already does it.
3. **Indexing a `map` or `filter` result fails?** It is a lazy iterator, so turn it into a list first.
4. **Need only the k smallest or largest items?** Use `heapq` instead of sorting everything.

- **Strength — `operator.itemgetter`/`attrgetter` run in C** Faster than Python `lambda` callbacks in `sorted()`, `min()`, `max()`, and `itertools.groupby()`.
- **Weakness — `reduce` hurts readability for simple aggregates** Always prefer `sum()`, `any()`, `all()`, `min()`, `max()`, or `math.prod()` over `reduce()`.

> **Interview**
>
> When asked "comprehension vs `map`/`filter`?", answer: comprehensions are more Pythonic when filtering+transforming or when a `lambda` would be needed, whereas `map(str.strip, lines)` with an existing C-level builtin/method can be slightly faster and cleaner.

### Questions

1. Why can you loop a `map` result into a list but not index it?

Why does `list(map(int, ["1", "2"]))` work in Python 3, while `map(int, ["1", "2"])[0]` raises `TypeError`?

#### 1. Lazy Map Iterator **No indexing until listed**

In Python 3, `map()` returns a lazy `map` iterator (not a `list`), so it doesn't support indexing until materialized with `list()` or consumed with `next()`.

```python
m = map(int, ["1", "2"])
print(next(m), next(m))   # 1 2
```

2. Write `compose(f, g, h)` so that `compose(f, g, h)(x)` equals `f(g(h(x)))`.

#### 1. Reduce Right to Left **Reads better than loop**

Use `reduce` over the functions from right to left. This is one of the few places where `reduce` reads better than a loop.

```python
from functools import reduce

def compose(*fns):
    return lambda x: reduce(lambda value, fn: fn(value), reversed(fns), x)

clean = compose(str.title, str.strip)
print(clean("  ada lovelace "))   # Ada Lovelace
```

3. Find the three cheapest products without sorting the whole list.

#### 1. Keep K Smallest in Heap **O(n log k)**

`heapq.nsmallest(k, items, key=...)` keeps only `k` candidates while it scans. That is `O(n log k)` instead of `O(n log n)`. For a small list, `sorted(...)[:3]` is just as good and more familiar.

```python
from heapq import nsmallest
from operator import itemgetter

products = [("pen", 2), ("bag", 40), ("cup", 7), ("cap", 12)]
print(nsmallest(3, products, key=itemgetter(1)))
# [('pen', 2), ('cup', 7), ('cap', 12)]
```

> **Interactive animation:** `q-29-three-cheapest`

<a id="30-type-hints"></a>

## 30. Type Hints & Static Typing

### Theory

- **Modern syntax** `list[str]`, `int | None` (3.10+) <!-- great -->
- **Enforcement** Static (`mypy` / `pyright`), **not** runtime <!-- bad -->
- **Structural** `Protocol` (static duck typing) <!-- great -->
- **Generics** `def first[T](xs: list[T]) -> T:` (3.12+) <!-- good -->

Python remains dynamically typed at runtime — **type hints are ignored by the CPython interpreter** during execution (they are stored in `__annotations__`). Their power comes from **static type checkers** (`mypy`, `pyright`) and IDE autocomplete catching `None` dereferences, wrong dict keys, and interface mismatches *before* code ever runs.

> **Analogy** 🎬
>
> **Picture it — architectural blueprints checked by an inspector before pouring concrete**
>
> Type annotations don't slow down the building (zero runtime enforcement); they let a static inspector (`mypy`/`pyright`) flag mismatched pipes across 100 files in seconds before deployment.

#### Modern annotations, `Protocol`, `TypedDict`, and `Generic`

```python
from typing import Protocol, TypedDict, Callable, Literal, TypeVar

# Structural typing (duck typing checked statically!)
class Closable(Protocol):
    def close(self) -> None: ...

def shutdown(resource: Closable) -> str:
    resource.close()
    return "closed"

class FakeConn:   # Notice: does NOT inherit from Closable!
    def close(self) -> None:
        pass

print(shutdown(FakeConn()))   # closed

# TypedDict for structured JSON dicts
class UserPayload(TypedDict):
    id: int
    name: str
    role: Literal["admin", "member"]

def format_user(u: UserPayload) -> str:
    return f"{u['name']} ({u['role']})"

print(format_user({"id": 1, "name": "Ana", "role": "admin"}))   # Ana (admin)

# Generic function using TypeVar (works on Python 3.10+)
T = TypeVar("T")
def first_or_none(items: list[T]) -> T | None:
    return items[0] if items else None

print(first_or_none(["a", "b"]), first_or_none([]))   # a None
```

> **Diagram:** `protocol-vs-abc` — FakeConn Has close() but No Base Class — Who Accepts It?. `FakeConn` has `close()` but no base class. With a `Protocol` the checker looks at the shape → accepted. With an `ABC` it looks at the parents → rejected.

#### Runtime reality & `Callable`

Because CPython does not enforce type hints at runtime, passing an `int` where `str` is annotated will **not** automatically raise `TypeError` — if you need runtime validation at API boundaries, use **Pydantic** or explicit checks.

#### When to Use It & How to Approach Problems with It

1. **A codebase is hard to refactor?** Add hints to function signatures first and run `mypy` or `pyright`.
2. **Data comes from outside the program?** Hints check nothing at run time, so validate with explicit checks or Pydantic.
3. **Accepting any value?** Prefer `object` and narrow with `isinstance()`, because `Any` switches checking off.
4. **Function only reads its list argument?** Annotate it as `Sequence` so more callers type-check.

- **Strength — Refactoring confidence at scale** Renaming a field or changing a return type to `User | None` immediately highlights every caller that forgot to check `None`.
- **Weakness — `Any` silently disables checking** Returning `Any` spreads unchecked types downstream; prefer `object` when accepting arbitrary values you will narrow with `isinstance()`.

> **Interview**
>
> Know `Protocol` vs `ABC`: an `ABC` requires explicit inheritance (**nominal typing**), whereas a `Protocol` accepts *any* class that implements the required methods (**structural / duck typing**), matching Python's philosophy even for third-party classes you don't own.

#### Generics step by step

> **Interactive animation:** `generics-typevar` — rendered by the page script in the HTML version.

#### Narrowing: how a checker follows your `if`

After `if user is None: return`, the checker knows that `user` is not `None` on the lines below. The same happens with `isinstance()` and with comparisons to `Literal` values. This is called **narrowing**. `assert_never` uses it to prove that you handled every case.

```python
from typing import Literal, assert_never

Status = Literal["open", "closed"]

def label(status: Status) -> str:
    if status == "open":
        return "Open"
    elif status == "closed":
        return "Closed"
    else:
        assert_never(status)   # the checker complains here if you add a new status

print(label("open"))   # Open
```

#### Annotations since Python 3.14

Annotations are no longer evaluated when the function or class is defined. They are computed only when something asks for them. You can now refer to a class that is defined later without quotes, and without `from __future__ import annotations`.

```python
class Node:
    def __init__(self, next_node: Node | None = None):   # no quotes needed on 3.14+
        self.next_node = next_node

print(Node(Node()).next_node is not None)   # True
```

#### Small typing tools you will meet in real code

1. **`Self`** (3.11+) means "the class of this object". Use it for methods that return `self`, so that subclasses keep their own type.
2. **`@override`** (3.12+) says that a method replaces one from the parent. If you misspell the name, or the parent method is renamed, the checker complains.
3. **`NewType`** gives a plain value its own name, so a `UserId` can't be passed where an `OrderId` is expected. It costs nothing at run time.
4. **`TypeIs`** (3.13+) marks your own test function as a type check, so the checker narrows after it.
5. **`@overload`** describes a function whose return type depends on its arguments.

```python
from collections.abc import Sequence
from typing import NewType, Self, TypeIs, override

UserId = NewType("UserId", int)
OrderId = NewType("OrderId", int)

class Query:
    def __init__(self) -> None:
        self.parts: list[str] = []

    def where(self, text: str) -> Self:   # a subclass gets its own type back
        self.parts.append(text)
        return self

    def describe(self) -> str:
        return " AND ".join(self.parts)

class LoudQuery(Query):
    @override                             # a typo in the name is now an error
    def describe(self) -> str:
        return super().describe().upper()

def is_text_list(values: Sequence[object]) -> TypeIs[Sequence[str]]:
    return all(isinstance(v, str) for v in values)

def load_user(user_id: UserId) -> str:
    return f"user {user_id}"

print(LoudQuery().where("a = 1").where("b = 2").describe())   # A = 1 AND B = 2
print(load_user(UserId(7)))                                   # user 7
print(is_text_list(["a", "b"]), is_text_list(["a", 1]))       # True False
# load_user(OrderId(7))  -> mypy: expected "UserId", got "OrderId"
```

### Questions

1. What is the difference between `Any` and `object` in Python type hints?

#### 1. Unchecked Versus Top Type **`object` needs narrowing**

`Any` disables static type checking (compatible with every type in both directions — you can call `.foo()` on it without error). `object` is the top of the type hierarchy (accepts any value, but the checker forbids calling methods until you narrow it with `isinstance()`).

```python
def describe_obj(val: object) -> str:
    if isinstance(val, str):
        return f"str(len={len(val)})"
    return f"other({type(val).__name__})"

print(describe_obj("hello"), describe_obj(42))   # str(len=5) other(int)
```

2. Does `def f(name: str = None)` mean the argument is optional?

#### 1. Separate Default From Type **Write `str or None`**

It has a default, so you may leave it out, but the **type** is wrong: `None` is not a `str`. Write `name: str | None = None`. The two ideas are separate. "Has a default" is about calling the function, and `| None` is about which values are allowed.

```python
def greet(name: str | None = None) -> str:
    return f"Hi, {name or 'stranger'}"

print(greet(), greet("Ana"))   # Hi, stranger Hi, Ana
```

3. Why is `list[bool]` rejected where `list[int]` is expected?

Why does a checker reject passing `list[bool]` where `list[int]` is expected, although `bool` is a kind of `int`?

#### 1. Invariance of Mutable Types **Read-only? Use `Sequence`**

Because the function could append `5` to your list of booleans. A type that can be written to must match exactly, which is called being **invariant**. If the function only reads, ask for `Sequence[int]` or `Iterable[int]`. They accept both.

```python
from collections.abc import Iterable

def total(values: Iterable[int]) -> int:   # reads only, so it accepts more
    return sum(values)

print(total([True, True]), total((1, 2)), total({3, 4}))   # 2 3 7
```

> **Interactive animation:** `q-30-invariance`

<a id="unit-7"></a>

## Unit 7 — The Standard Library Toolkit

Batteries-included modules that replace hundreds of lines of custom code: `collections`, `itertools`, `re`, `datetime`/`zoneinfo`, binary/CSV/JSON serialization, and structured `logging`.

<a id="31-collections-and-itertools"></a>

## 31. Collections & `itertools` Deep Dive

### Theory

- **Counting** `collections.Counter` <!-- great -->
- **Grouping** `collections.defaultdict` <!-- great -->
- **Queue** `collections.deque` (`O(1)` both ends) <!-- great -->
- **Combinatorics** `itertools` (lazy C speed) <!-- great -->

In topics [7](#7-lists-and-tuples)–[8](#8-dicts-and-sets) you used `list`, `tuple`, `dict`, and `set`. The `collections` and `itertools` modules provide specialized, C-implemented containers and lazy iterator building blocks that solve common algorithmic and data-processing problems faster and cleaner than hand-written loops.

> **Analogy** 🎬
>
> **Picture it — a double-ended train yard (`deque`) vs a dead-end siding (`list`)**
>
> Removing the front car from a `list` (`pop(0)`) forces every remaining car to roll forward one spot (`O(n)`). A `deque` is a doubly-linked chain of blocks — detaching from either the head (`popleft()`) or tail (`pop()`) is instant (`O(1)`).

> **Interactive animation:** `deque-vs-list` — rendered by the page script in the HTML version.

#### `Counter`, `defaultdict`, `deque`, and `ChainMap`

```python
from collections import Counter, defaultdict, deque, ChainMap

# Counter: frequency maps and top-k in one line
counts = Counter(["py", "go", "py", "rs", "py", "go"])
print(counts.most_common(2))   # [('py', 3), ('go', 2)]

# defaultdict: group items without KeyError boilerplate
by_len = defaultdict(list)
for word in ["cat", "dog", "bird", "ant"]:
    by_len[len(word)].append(word)
print(dict(by_len))            # {3: ['cat', 'dog', 'ant'], 4: ['bird']}

# deque: O(1) queue & bounded sliding window (maxlen)
recent = deque(maxlen=3)
for x in [10, 20, 30, 40]:
    recent.append(x)
print(list(recent))            # [20, 30, 40]
print(recent.popleft(), list(recent))   # 20 [30, 40]

# ChainMap: layered config lookup without merging dicts
defaults = {"host": "localhost", "port": 8000}
env_cfg = {"port": 9000}
cfg = ChainMap(env_cfg, defaults)
print(cfg["host"], cfg["port"])   # localhost 9000
```

#### `itertools` lazy combinators

```python
import itertools as it

# chain: flatten multiple iterables lazily
print(list(it.chain([1, 2], [3, 4])))              # [1, 2, 3, 4]

# islice: slice any iterator without converting to list
print(list(it.islice(it.count(10, 5), 4)))         # [10, 15, 20, 25]

# groupby: groups CONSECUTIVE equal keys (always sort first if needed!)
rows = [("a", 1), ("a", 2), ("b", 3)]
grouped = {k: [v for _, v in g] for k, g in it.groupby(rows, key=lambda r: r[0])}
print(grouped)                                     # {'a': [1, 2], 'b': [3]}

# combinations & product
print(list(it.combinations(["A", "B", "C"], 2)))   # [('A', 'B'), ('A', 'C'), ('B', 'C')]
```

#### When to Use It & How to Approach Problems with It

1. **Counting or grouping?** Reach for `Counter` to count and `defaultdict(list)` to group. Basics are in [topic 8](#8-dicts-and-sets).
2. **Queue or breadth-first search?** Use `deque` with `popleft()`, not `list.pop(0)`.
3. **Using `itertools.groupby`?** Sort by the same key first, or equal keys that are apart form separate groups.
4. **Only checking a `defaultdict` key?** Use `in`, because reading a missing key adds it.

- **Strength — C-speed primitives** `deque`, `Counter`, and `itertools` run their inner loops in C with minimal memory overhead.
- **Weakness — `itertools.groupby` only merges *adjacent* keys** Unsorted input like `["a", "b", "a"]` produces **three** groups instead of two — sort by the same key first, or use `defaultdict(list)`.

> **Diagram:** `groupby-adjacent-only` — groupby Starts a New Group Every Time the Key Changes. `groupby` starts a new group every time the key changes. `["a", "b", "a"]` → 3 groups; sorted `["a", "a", "b"]` → 2 groups.

> **Interview**
>
> For BFS (breadth-first search) or sliding windows in coding interviews, **always** use `collections.deque` (`popleft()` is `O(1)`), never `list.pop(0)` (`O(n)` turns an `O(V + E)` BFS into `O(V²)`).

#### `heapq` and `bisect`: order without a full sort

A **heap** always gives you the smallest item in `O(1)` and removes it in `O(log n)`. **`bisect`** finds a position in a sorted list by halving the range.

> **Interactive animation:** `heap-top-k` — rendered by the page script in the HTML version.

```python
import heapq
from bisect import bisect_right
from itertools import accumulate, batched, pairwise

tasks = [(3, "email"), (1, "fix outage"), (2, "review")]
heapq.heapify(tasks)
print(heapq.heappop(tasks))              # (1, 'fix outage')

# Grade lookup: which band does the score fall into?
bands, grades = [60, 70, 80, 90], "FDCBA"
print([grades[bisect_right(bands, s)] for s in (59, 70, 95)])   # ['F', 'C', 'A']

print(list(accumulate([1, 2, 3, 4])))                 # [1, 3, 6, 10]
print([b - a for a, b in pairwise([10, 13, 11])])     # [3, -2]
print(list(batched("ABCDE", 2)))                      # [('A', 'B'), ('C', 'D'), ('E',)]
```

### Questions

1. Explain the hidden bug in reading a missing `defaultdict` key

Why can `defaultdict(list)` cause a subtle bug if you check a missing key with `d[k]` instead of `k in d`?

#### 1. Check Without Inserting **Lookup adds the key**

Reading `d[missing_key]` on a `defaultdict` **inserts** `missing_key: []` into the dictionary as a side effect, inflating `len(d)` and polluting future iterations. Use `if k in d:` or `d.get(k)` when you only want to inspect without mutating.

```python
from collections import defaultdict
d = defaultdict(list)
_ = d["ghost"]
print(dict(d))   # {'ghost': []}
```

2. Build an LRU cache with `OrderedDict`

Build an LRU cache (drops the least recently used item) with `OrderedDict`.

#### 1. Reorder on Every Use **O(1) operations**

`move_to_end` marks an item as fresh, and `popitem(last=False)` removes the oldest. Both are `O(1)`.

```python
from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()

    def get(self, key):
        if key not in self.items:
            return None
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)

cache = LRU(2)
cache.put("a", 1)
cache.put("b", 2)
cache.get("a")          # "a" is now the freshest
cache.put("c", 3)       # drops "b"
print(list(cache.items))   # ['a', 'c']
```

> **Interactive animation:** `q-31-lru-cache`

3. Keep the `k` largest numbers from a stream of unknown length.

#### 1. Min-Heap of Size K **O(log k) per item**

Keep a **min**-heap of size `k`. Its smallest item is the one to beat, so each new number needs one comparison and at most one `O(log k)` swap.

```python
import heapq

def top_k(stream, k):
    heap = []
    for n in stream:
        if len(heap) < k:
            heapq.heappush(heap, n)
        elif n > heap[0]:
            heapq.heapreplace(heap, n)
    return sorted(heap, reverse=True)

print(top_k(iter([5, 1, 9, 3, 7]), 3))   # [9, 7, 5]
```

<a id="32-regular-expressions"></a>

## 32. Regular Expressions (`re`)

### Theory

- **Always use** Raw strings `r"..."` <!-- great -->
- **Match** `re.search` (anywhere) vs `re.match` (start) <!-- great -->
- **Reuse** `re.compile(pat)` for hot loops <!-- good -->
- **Danger** Catastrophic backtracking (`(a+)+b`) <!-- bad -->

The `re` module implements a backtracking NFA regex engine for pattern extraction, validation, and substitution. Always write patterns as **raw strings** (`r"\d+"`) so backslashes aren't eaten by Python's string literal parser. Remember the crucial difference: `re.search()` finds a match **anywhere** in the string, whereas `re.match()` anchors implicitly to index `0` (and `re.fullmatch()` requires the entire string to match).

> **Analogy** 🎬
>
> **Picture it — a maze runner dropping breadcrumbs**
>
> A greedy quantifier (`.*`) sprints as far down the hallway as it can. When the next rule fails, the runner backtracks one breadcrumb at a time until the rest of the pattern fits — or until every branch fails.

> **Interactive animation:** `regex-backtrack` — rendered by the page script in the HTML version.

#### Named groups, non-greedy quantifiers, and lookarounds

```python
import re

# Named capturing groups + re.compile
LOG_RE = re.compile(r"(?P<level>INFO|ERROR)\s+(?P<code_id>\d+):\s+(?P<msg>.+)")
m = LOG_RE.search("2026-12-08 ERROR 503: Service unavailable")
print(m.groupdict())   # {'level': 'ERROR', 'code_id': '503', 'msg': 'Service unavailable'}

# Greedy (.*) vs Non-greedy (.*?)
html = "<b>one</b> and <b>two</b>"
print(re.findall(r"<b>.*</b>", html))    # ['<b>one</b> and <b>two</b>']
print(re.findall(r"<b>.*?</b>", html))   # ['<b>one</b>', '<b>two</b>']

# Positive lookahead (?=...): match digits followed by "px" without consuming "px"
print(re.findall(r"\d+(?=px)", "width: 120px; height: 48px; margin: 10em"))   # ['120', '48']

# Substitution with a function
print(re.sub(r"\d+", lambda m: str(int(m.group()) * 2), "a1 b20"))   # a2 b40
```

> **Diagram:** `greedy-vs-lazy-span` — .* takes all it can, .*? stops at the first </b>. On "<b>one</b> and <b>two</b>" the greedy pattern gives one match from the first <b> to the last </b> → the lazy one gives <b>one</b>, skips " and ", then gives <b>two</b>.

#### Edge case: catastrophic backtracking (ReDoS)

Nested quantifiers like `r"(a+)+b"` on `"aaaaaaaaaaaaaaaaaaaaaaaa!"` explore `2^n` backtracking paths, freezing your Python process on a 30-character string! Avoid nested ambiguous quantifiers (`(a+)+`, `(.*a){20}`) and prefer negated character classes (`[^"]+`) over `.*?`.

#### When to Use It & How to Approach Problems with It

1. **A plain string method is enough?** Use it. Reach for `re` when the text follows a pattern.
2. **Nested data such as HTML or JSON?** Use a real parser, such as `json` or `html.parser`, not a regex.
3. **A match is missing?** Check your function: `match` looks at the start only, `search` looks anywhere, `fullmatch` needs the whole string.
4. **A pattern hangs on some input?** Look for nested quantifiers such as `(a+)+` and rewrite them.

- **Strength — Concise log/text extraction** Named groups (`(?P<name>...)`) turn unstructured log lines into structured dicts in one call.
- **Weakness — Not a parser for nested grammars** Don't parse arbitrary HTML, JSON, or balanced parentheses with regex — use `json`, `html.parser`, or a real parser.

> **Interview**
>
> Interviewers often test `re.match` vs `re.search` vs `re.fullmatch`, and greedy (`.*`) vs lazy (`.*?`) matching. Remember: for validating an entire field (like an email or ID), use `re.fullmatch()` rather than `re.match()`, which ignores trailing garbage!

#### Pattern pieces you use every week

1. `\d` digit, `\w` letter, digit or `_`, `\s` whitespace. The capital letter means the opposite: `\D`, `\W`, `\S`.
2. `+` one or more, `*` zero or more, `?` optional, `{2,4}` between two and four.
3. `^` start, `$` end, `\b` word boundary. With `re.MULTILINE`, `^` and `$` also match at every line.
4. `[abc]` one of these, `[^abc]` none of these, `(?:...)` a group you do not want to capture.
5. `re.VERBOSE` lets you spread a pattern over several lines with comments.

```python
import re

PHONE = re.compile(r"""
    (?P<area>\d{3})     # area code
    [-.\s]?             # optional separator
    (?P<number>\d{4})   # local number
""", re.VERBOSE)
print(PHONE.search("call 555-1234 now").groupdict())   # {'area': '555', 'number': '1234'}

print(re.split(r"[,;]\s*", "a, b;c"))                  # ['a', 'b', 'c']
print(re.sub(r"(\w+)@(\w+)", r"\2 at \1", "me@home"))  # home at me
```

> **Tip**
>
> Since Python 3.11 you can write **possessive** quantifiers such as `a++`, and atomic groups `(?>...)`. They never give characters back, so they stop runaway backtracking.

### Questions

1. Extract all `#hashtags` from a social post without capturing trailing punctuation.

#### 1. Match Word Characters **Punctuation left out**

Use a word-character class `\w+` after `#` inside `re.findall`.

```python
import re

post = "Learning #Python3 and #asyncio! #clean_code."
print(re.findall(r"#(\w+)", post))   # ['Python3', 'asyncio', 'clean_code']
```

2. Hide the middle of every email address in a text.

#### 1. Capture and Rebuild **Keep the pattern simple**

Capture what you want to keep and rebuild the match with a function. Keep the pattern simple: a regex can find things that look like email addresses, but only a confirmation email proves that an address is real.

```python
import re

EMAIL = re.compile(r"\b(\w)[\w.+-]*@([\w-]+\.[\w.-]+)\b")

def mask(text):
    return EMAIL.sub(lambda m: f"{m[1]}***@{m[2]}", text)

print(mask("Write to ana.lee@example.com today"))   # Write to a***@example.com today
```

3. Why does `findall` with `(ab)+` return only one `ab`?

Why does `re.findall(r"(ab)+", "ababab")` return `['ab']` instead of the whole match?

#### 1. Non-Capturing Group **Last repeat only**

When the pattern has a capturing group, `findall` returns the **group**, and a repeated group keeps only its last round. Use a non-capturing group, or `finditer` with `.group(0)`.

```python
import re

print(re.findall(r"(ab)+", "ababab"))     # ['ab']
print(re.findall(r"(?:ab)+", "ababab"))   # ['ababab']
```

> **Interactive animation:** `q-32-repeated-group`

<a id="33-datetime"></a>

## 33. Date, Time & Timezones (`datetime`, `zoneinfo`)

### Theory

- **Always store** Timezone-aware UTC (`timezone.utc`) <!-- great -->
- **Zones** `zoneinfo.ZoneInfo` (3.9+) <!-- great -->
- **Format** ISO 8601 (`isoformat` / `fromisoformat`) <!-- great -->
- **Benchmarks** `time.perf_counter()` (monotonic) <!-- great -->

Working with dates and times has one golden rule: **store and compute in timezone-aware UTC, and convert to local time only at the display edge**. A **naive** `datetime` (where `tzinfo is None`) is ambiguous across daylight saving time transitions and cannot be compared or subtracted against an **aware** `datetime` (raising `TypeError`). Since Python 3.9, `zoneinfo.ZoneInfo` brings the IANA timezone database straight into the standard library.

> **Analogy** 🎬
>
> **Picture it — airport departure boards synced to Greenwich**
>
> Every flight computer tracks one universal clock (UTC) so durations and schedules never jump backward during Daylight Saving Time. Only the terminal display screen translates that instant into `Asia/Kolkata` or `America/New_York`.

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

# Create a timezone-aware UTC timestamp
utc_dt = datetime(2026, 12, 8, 12, 0, tzinfo=timezone.utc)
print(utc_dt.isoformat())   # 2026-12-08T12:00:00+00:00

# Convert to local zones with zoneinfo
ist = utc_dt.astimezone(ZoneInfo("Asia/Kolkata"))
ny = utc_dt.astimezone(ZoneInfo("America/New_York"))
print(ist.strftime("%Y-%m-%d %H:%M %Z"))   # 2026-12-08 17:30 IST
print(ny.strftime("%Y-%m-%d %H:%M %Z"))    # 2026-12-08 07:00 EST

# Arithmetic with timedelta & ISO parsing
deadline = utc_dt + timedelta(days=3, hours=4)
parsed = datetime.fromisoformat("2026-12-11T16:00:00+00:00")
print(deadline == parsed)                  # True

# Edge case: comparing naive and aware datetimes raises TypeError
datetime(2026, 12, 8, 12, 0) < utc_dt   # TypeError: can't compare offset-naive and offset-aware datetimes
```

> **Diagram:** `utc-store-local-show` — One stored UTC instant, a different wall clock in each zone. 2026-12-08 12:00+00:00 → astimezone → 17:30 IST in Asia/Kolkata and 07:00 EST in America/New_York. A naive 12:00 compared with aware UTC → TypeError.

#### Measuring elapsed time: `time.perf_counter()` vs `time.time()`

Never measure latency with `time.time()` — NTP clock adjustments can jump it backward and produce negative durations. Always use **`time.perf_counter()`** (or `time.monotonic()`), which is guaranteed monotonic and high-resolution.

#### When to Use It & How to Approach Problems with It

1. **Recording when something happened?** Call `datetime.now(timezone.utc)` and save it as ISO 8601.
2. **A repeating event at a local clock time?** Store the local time and the zone name, such as `Europe/London`.
3. **Timing how long code takes?** Use `time.perf_counter()`, not `time.time()`.
4. **Subtraction raises `TypeError`?** You are mixing naive and aware datetimes. Make both aware.

- **Strength — Built-in IANA zones and ISO 8601** No third-party `pytz` needed on Python 3.9+.
- **Weakness — `datetime.utcnow()` is deprecated** `datetime.utcnow()` returned a *naive* datetime! Always use `datetime.now(timezone.utc)` instead.

> **Interview**
>
> If asked how to handle timestamps in a global backend: (1) always call `datetime.now(timezone.utc)`, (2) serialize as ISO 8601 with offset (`+00:00` or `Z`), (3) never mix naive and aware datetimes, and (4) use `time.perf_counter()` for durations.

#### The daylight-saving trap

Adding a `timedelta` to an aware local time moves the **clock on the wall**, not the real elapsed time. On the day the clocks change, "one day later" can be 23 or 25 real hours. For elapsed time, convert to UTC first. For "same time tomorrow", local arithmetic is what you want.

> **Interactive animation:** `dst-day` — rendered by the page script in the HTML version.

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

ny = ZoneInfo("America/New_York")
start = datetime(2026, 3, 7, 12, 0, tzinfo=ny)     # clocks go forward that night
same_clock = start + timedelta(days=1)
print(same_clock.isoformat())                      # 2026-03-08T12:00:00-04:00

real = same_clock.astimezone(timezone.utc) - start.astimezone(timezone.utc)
print(real)                                        # 23:00:00

# Subtracting two times in the SAME zone ignores the change
print(same_clock - start)                          # 1 day, 0:00:00
```

### Questions

1. Why did Python 3.12 deprecate `datetime.utcnow()`?

#### 1. Use Aware Datetimes **Naive result misleads**

Because it returned a **naive** `datetime` object (`tzinfo=None`) that claimed to be UTC only in the programmer's head — leading to silent timezone bugs and `TypeError` when mixed with aware datetimes. `datetime.now(timezone.utc)` returns a properly timezone-aware UTC object.

```python
from datetime import datetime, timezone

now_utc = datetime.now(timezone.utc)
print(now_utc.tzinfo is timezone.utc)   # True
```

2. Work out a person's age from their birthday.

#### 1. Compare Month and Day **Leap-year safe**

Subtract the years, then take one off if this year's birthday has not happened yet. Comparing `(month, day)` tuples handles that in one line. Dividing the number of days by 365 drifts because of leap years.

```python
from datetime import date

def age(born, today):
    return today.year - born.year - ((today.month, today.day) < (born.month, born.day))

print(age(date(2000, 12, 31), date(2026, 12, 30)))   # 25
print(age(date(2000, 12, 31), date(2026, 12, 31)))   # 26
```

> **Interactive animation:** `q-33-age`

3. A meeting is every Monday at 09:00 in London. Should you store it in UTC?

#### 1. Local Time Plus Zone **Offset changes twice yearly**

No. Past events belong in UTC, but a **future local time** should be stored as the local time plus the zone name (`Europe/London`). The offset changes twice a year, and governments sometimes change the rules. Work out the UTC moment only when you need the next occurrence.

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

london = ZoneInfo("Europe/London")
for month in (1, 7):
    local = datetime(2026, month, 5, 9, 0, tzinfo=london)
    print(local.astimezone(timezone.utc).strftime("%H:%M UTC"))
# 09:00 UTC
# 08:00 UTC
```

<a id="34-files-serialization-logging"></a>

## 34. Advanced File I/O, Serialization & Logging

### Theory

- **JSON** `json` (safe, cross-language) <!-- great -->
- **Pickle** **Never** unpickle untrusted data <!-- bad -->
- **CSV** `csv.DictReader` / `DictWriter` <!-- great -->
- **Logs** `logging` module, not `print()` <!-- great -->

In [topic 14](#14-file-io) you read and wrote basic text and JSON files. Production Python services also handle structured CSV tables, custom JSON encoders, safe temporary files, binary streams, and — most critically — **structured `logging`** instead of scattered `print()` calls.

> **Analogy** 🎬
>
> **Picture it — a flight data recorder (`logging`) vs shouting in the cockpit (`print`)**
>
> `print()` dumps unlabelled text to stdout with no severity, timestamp, or way to silence noisy debug lines in production. `logging` tags every message with a module name, level (`DEBUG` → `CRITICAL`), and timestamp, and routes it to files, stderr, or JSON log aggregators via configurable handlers.

#### Custom JSON serialization, `csv.DictReader`, and `logging`

```python
import csv
import io
import json
import logging
from datetime import date

# Custom JSON serializer for non-JSON types (dates, sets, dataclasses)
def json_default(obj):
    if isinstance(obj, date):
        return obj.isoformat()
    raise TypeError(f"Not JSON serializable: {type(obj).__name__}")

payload = {"event": "launch", "day": date(2026, 12, 8)}
print(json.dumps(payload, default=json_default))   # {"event": "launch", "day": "2026-12-08"}

# CSV DictReader (handles quoting and embedded commas safely)
csv_buf = io.StringIO('name,city\n"Ana","New York, NY"\n"Bob","London"\n')
rows = list(csv.DictReader(csv_buf))
print(rows[0]["name"], "->", rows[0]["city"])      # Ana -> New York, NY

# Structured logging with a dedicated logger and lazy % formatting
log_stream = io.StringIO()
logger = logging.getLogger("orders.service")
logger.setLevel(logging.INFO)
handler = logging.StreamHandler(log_stream)
handler.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
logger.addHandler(handler)

order_id = 42
logger.debug("Skipped because level is INFO: %s", order_id)
logger.info("Processed order %s", order_id)
print(log_stream.getvalue().strip())               # INFO orders.service: Processed order 42
```

#### Edge case: `pickle` is a remote code execution vector

`pickle` serializes arbitrary Python objects by emitting stack-machine opcodes that call arbitrary Python callables during `pickle.loads()`. **Unpickling untrusted bytes executes arbitrary code on your machine.** Use `json` (or `msgpack`/`protobuf`) for any data crossing a trust boundary.

> **Diagram:** `json-vs-pickle-loads` — Bytes from a stranger: json reads data, pickle can run code. json.loads → only dict, list, str, number, bool, None. pickle.loads → follows opcodes → an opcode can name any function → that function is called.

#### When to Use It & How to Approach Problems with It

1. **Data crosses a trust boundary?** Use `json`. Never unpickle bytes you did not create and protect.
2. **Readers must never see a half-written file?** Write to a temporary file, then rename it over the target.
3. **Reaching for `print()` in a service?** Use `logging.getLogger(__name__)` and leave the setup to the application.
4. **Need queries over your data, not one big file?** Try `sqlite3` from the standard library.

- **Strength — Lazy formatting in `logging`** Writing `logger.debug("User %s", user)` skips string formatting entirely when `DEBUG` is disabled, unlike `logger.debug(f"User {user}")`.
- **Weakness — `logging.basicConfig()` in libraries** Libraries should never call `basicConfig()` or attach handlers to the root logger; they should only call `logging.getLogger(__name__)` and let the application configure output.

> **Interview**
>
> Two classic production questions: (1) Why should you never `pickle.loads()` user input? (Arbitrary code execution via `__reduce__`.) (2) Why use `logger.info("id=%s", x)` over f-strings in hot paths? (Lazy formatting avoids building strings for filtered-out log levels.)

#### Where a log record goes

> **Interactive animation:** `logging-pipeline` — rendered by the page script in the HTML version.

#### `sqlite3`: a real database in the standard library

SQLite stores a whole database in one file and needs no server. Always pass values with `?` placeholders. Building SQL with an f-string opens the door to SQL injection.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)")

with db:   # commits on success, rolls back on error (it does not close the connection)
    db.executemany("INSERT INTO users (name) VALUES (?)", [("Ana",), ("Bob",)])

name = "Ana' OR '1'='1"       # a hostile value stays a plain value
print(db.execute("SELECT * FROM users WHERE name = ?", (name,)).fetchall())   # []
print(db.execute("SELECT name FROM users ORDER BY id").fetchall())            # [('Ana',), ('Bob',)]
db.close()
```

#### Running other programs

Use `subprocess.run` with a **list** of arguments. `check=True` turns a failure into an exception, and `timeout` stops a program that hangs. Avoid `shell=True` with any text you did not write yourself.

```python
import subprocess
import sys

result = subprocess.run(
    [sys.executable, "-c", "print('hello from a child')"],
    capture_output=True, text=True, check=True, timeout=10,
)
print(result.stdout.strip(), result.returncode)   # hello from a child 0
```

#### Reading configuration

Settings that differ between your laptop and the server don't belong in the code. Two places cover nearly everything:

1. **Environment variables** for secrets and for what changes per environment. They're always strings, so convert them.
2. **A TOML file** for settings that developers edit. `tomllib` (3.11+) reads it. Open the file in **binary** mode.

Read everything **once at start-up** into a frozen dataclass, and pass that object around. A missing or wrong setting then stops the program at once with a clear message, instead of failing an hour later.

```python
import os
import tomllib
from dataclasses import dataclass

@dataclass(frozen=True)
class Settings:
    db_url: str
    workers: int
    debug: bool

def load_settings(env, toml_text):
    file = tomllib.loads(toml_text)
    if "DB_URL" not in env:
        raise SystemExit("DB_URL is not set")
    return Settings(
        db_url=env["DB_URL"],
        workers=int(env.get("WORKERS", file["workers"])),   # the environment wins
        debug=env.get("DEBUG", "").lower() in {"1", "true", "yes"},
    )

env = {"DB_URL": "sqlite://", "WORKERS": "8", "DEBUG": "false"}   # os.environ in real code
print(load_settings(env, "workers = 2"))
# Settings(db_url='sqlite://', workers=8, debug=False)
print(bool("false"))   # True: this is why bool(os.environ["DEBUG"]) is a bug
```

> **Warning**
>
> Never commit secrets, and never print the whole settings object to a log. Keep a local `.env` file out of Git, and mark secret fields with `field(repr=False)` ([topic 25](#25-dataclasses-and-enums)).

#### Calling a web API

Four things turn a quick script into a call you can trust: a **timeout**, a check of the **status code**, a clear **error** for the caller, and **retries** only for problems that go away by themselves. The example starts its own small server, so you can run it offline. Real projects usually use `httpx` or `requests`, where `response.raise_for_status()` does the status check.

```python
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.error import HTTPError
from urllib.request import urlopen

class Api(BaseHTTPRequestHandler):
    def do_GET(self):
        found = self.path == "/users/1"
        self.send_response(200 if found else 404)
        self.end_headers()
        self.wfile.write(json.dumps({"name": "Mia"} if found else {}).encode())

    def log_message(self, *args):   # keep the example quiet
        pass

server = HTTPServer(("127.0.0.1", 0), Api)   # port 0: any free port
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

def get_user(user_id):
    try:
        with urlopen(f"{base}/users/{user_id}", timeout=5) as response:   # never without a timeout
            return json.load(response)
    except HTTPError as err:
        if err.code == 404:
            return None        # a normal answer: there is no such user
        raise                  # everything else is a real problem

print(get_user(1))   # {'name': 'Mia'}
print(get_user(2))   # None
server.shutdown()
```

> **Tip**
>
> Repeat a request only if it is **safe to repeat**. Reading is safe. Creating a payment is not, unless the API accepts an *idempotency key*. Wait longer after each attempt, and give up after a few.

### Questions

1. Write a file so readers never see it half-written

How do you write a file atomically so readers never see a half-written file if the process crashes?

#### 1. Temp File, Then Rename **Atomic replace**

Write to a temporary file in the **same directory** (same filesystem), flush it, and call `os.replace(tmp_path, target_path)`, which is an atomic rename on POSIX filesystems.

```python
import os, tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as d:
    target = Path(d) / "state.json"
    tmp = Path(d) / "state.json.tmp"
    tmp.write_text('{"ok": true}', encoding="utf-8")
    os.replace(tmp, target)
    print(target.read_text(encoding="utf-8"))   # {"ok": true}
```

2. Why is one big JSON array bad for 20 GB, and what is better?

You have a 20 GB file of JSON records. Why is one big JSON array a bad format, and what is better?

#### 1. Switch to JSON Lines **Streamable, one per line**

`json.load` must read the whole array before it gives you anything. With **JSON Lines** (one object per line) you can stream it, append to it, and skip one broken line without losing the rest.

```python
import io
import json

stream = io.StringIO('{"id": 1, "ok": true}\nnot json\n{"id": 2, "ok": false}\n')

def records(lines):
    for number, line in enumerate(lines, start=1):
        try:
            yield json.loads(line)
        except json.JSONDecodeError:
            print(f"skipping line {number}")

print([r["id"] for r in records(stream)])
# skipping line 2
# [1, 2]
```

> **Interactive animation:** `q-34-json-lines`

3. How do you log an exception with its full traceback?

#### 1. Log Inside the Except **Traceback included**

Call `logger.exception("message")` inside the `except` block. It logs at `ERROR` level and adds the traceback. `logger.error(str(err))` loses the line numbers you need.

```python
import io
import logging

buf = io.StringIO()
log = logging.getLogger("demo.exc")
log.addHandler(logging.StreamHandler(buf))
log.propagate = False

try:
    {}["missing"]
except KeyError:
    log.exception("lookup failed")

lines = buf.getvalue().splitlines()
print(lines[0])    # lookup failed
print(lines[1])    # Traceback (most recent call last):
print(lines[-1])   # KeyError: 'missing'
```

<a id="unit-8"></a>

## Unit 8 — Concurrency, Tooling & Production Mastery

Async I/O, threads vs processes and the GIL, modern packaging and linting, `pytest` and debugging, Pythonic idioms, a one-screen cheat sheet, a decision playbook, and next steps.

<a id="35-asyncio"></a>

## 35. Async / Await (`asyncio`)

### Theory

- **Model** Single-threaded cooperative event loop <!-- great -->
- **Best for** High-concurrency I/O (HTTP, DB, WebSockets) <!-- great -->
- **Structured** `asyncio.TaskGroup` (3.11+) / `gather` <!-- great -->
- **Cardinal sin** Blocking the event loop (`time.sleep`) <!-- bad -->

`asyncio` runs thousands of concurrent I/O operations on **one OS thread** using a cooperative **event loop**. Calling an `async def` function returns a **coroutine object** (it doesn't run yet!). Only when you `await` it or schedule it as a `Task` does it execute. When an `await` has to **wait** (on a socket, a timer, another task), control goes back to the event loop so other tasks can make progress. An `await` on something that is already finished does not pause at all, so a long loop of such awaits can still starve other tasks.

> **Analogy** 🎬
>
> **Picture it — one chess grandmaster playing 20 boards simultaneously**
>
> The grandmaster makes a move on board 1 (`await fetch()`), immediately walks to board 2 while opponent 1 thinks (network wait), and returns as soon as a board is ready. If the grandmaster stops for 10 seconds to solve a math puzzle on board 1 (blocking CPU work or `time.sleep`), all 19 other boards freeze.

> **Interactive animation:** `asyncio-event-loop` — rendered by the page script in the HTML version.

#### `asyncio.gather`, `TaskGroup`, timeouts, and `to_thread`

```python
import asyncio

async def fetch_item(item_id, delay):
    await asyncio.sleep(delay)   # non-blocking wait
    return f"item-{item_id}"

async def main():
    # Concurrent execution: total time ≈ max(delays), not sum(delays)
    results = await asyncio.gather(
        fetch_item(1, 0.02),
        fetch_item(2, 0.01),
        fetch_item(3, 0.01),
    )
    print("gather:", results)   # gather: ['item-1', 'item-2', 'item-3']

    # Structured concurrency with TaskGroup (Python 3.11+)
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch_item(10, 0.01))
        t2 = tg.create_task(fetch_item(20, 0.01))
    print("TaskGroup:", t1.result(), t2.result())   # TaskGroup: item-10 item-20

    # Offload blocking sync I/O safely with asyncio.to_thread
    res = await asyncio.to_thread(sum, [1, 2, 3, 4])
    print("to_thread:", res)    # to_thread: 10

asyncio.run(main())
```

> **Diagram:** `gather-overlapping-waits` — gather waits for three fetches side by side. Delays of 20, 10 and 10 ms under gather → done at 20 ms. The same three awaited one by one → done at 40 ms.

#### Edge case: forgetting `await` or blocking the loop

1. **Calling `fetch_item(1, 0.1)` without `await`** never runs the body and emits `RuntimeWarning: coroutine 'fetch_item' was never awaited`.
2. **Calling `requests.get()` or `time.sleep()` inside `async def`** blocks the entire event loop! Use async clients (`httpx.AsyncClient`, `aiohttp`) or wrap unavoidable sync calls in `await asyncio.to_thread(...)`.
3. **Limiting fan-out:** Wrap concurrent requests with `asyncio.Semaphore(10)` so you don't overwhelm downstream APIs or exhaust file descriptors.

#### When to Use It & How to Approach Problems with It

1. **Mostly waiting on many network calls?** `asyncio` fits. For heavy computing, see [topic 36](#36-concurrency-and-gil).
2. **Async code is no faster?** Start the tasks together with `TaskGroup` or `gather` before you wait for them.
3. **Everything freezes at once?** Find the blocking call, such as `time.sleep()`, and replace it or use `asyncio.to_thread`.
4. **Calling many endpoints?** Limit how many run at once with a semaphore.

- **Strength — Scales to 10,000+ concurrent connections with tiny memory** Coroutines use kilobytes instead of megabytes per OS thread, with no preemptive data races between `await` points.
- **Weakness — "Function coloring" & no CPU speedup** Everything in the call chain must be `async`, and CPU-heavy loops still need `multiprocessing` or a C extension.

> **Interview**
>
> Interviewers often ask: "What happens if you call `time.sleep(5)` inside an `async def` endpoint in FastAPI/asyncio?" It freezes the entire event loop thread for 5 seconds, stalling every other concurrent request. Always use `await asyncio.sleep(5)` or `await asyncio.to_thread(...)`.

#### Cancellation and queues

Cancelling a task raises `asyncio.CancelledError` at its current `await`. Clean up in `finally`, and let the error continue. Swallowing it makes the task impossible to stop. For steady work, start a fixed number of workers that read from an `asyncio.Queue`. The queue's `maxsize` slows the producer down when the workers fall behind.

```python
import asyncio

async def worker(queue, done):
    while True:
        item = await queue.get()
        try:
            done.append(item * 10)
        finally:
            queue.task_done()

async def main():
    queue, done = asyncio.Queue(maxsize=2), []
    workers = [asyncio.create_task(worker(queue, done)) for _ in range(3)]
    for n in range(5):
        await queue.put(n)         # waits while the queue is full
    await queue.join()             # every item has been handled
    for w in workers:
        w.cancel()
    await asyncio.gather(*workers, return_exceptions=True)
    print(sorted(done))            # [0, 10, 20, 30, 40]

asyncio.run(main())
```

> **Warning**
>
> Keep a reference to every task you start with `asyncio.create_task()`. The event loop holds only a weak reference, so a task that nobody points to can disappear before it finishes. A `TaskGroup` does this for you.

#### Data that belongs to one request: `contextvars`

A web server handles many requests at the same time on one thread, so a global variable for "the current request ID" would be overwritten by the next request. A **`ContextVar`** looks like a global, but every task sees its **own** value. Logging and database libraries use it to know which request they're working for.

```python
import asyncio
from contextvars import ContextVar

request_id: ContextVar[str] = ContextVar("request_id", default="-")

def log(message):
    return f"[{request_id.get()}] {message}"   # no parameter needed

async def handle(name):
    request_id.set(name)          # only this task sees the change
    await asyncio.sleep(0.01)     # other tasks run here
    return log("done")

async def main():
    print(await asyncio.gather(handle("A"), handle("B")))
    print(log("outside"))

asyncio.run(main())
# ['[A] done', '[B] done']
# [-] outside
```

### Questions

1. Why does `asyncio.TaskGroup` improve over `asyncio.gather`?

#### 1. Structured Concurrency **No leaked tasks**

`TaskGroup` enforces **structured concurrency**: if any task inside the `async with asyncio.TaskGroup()` block raises an exception, all sibling tasks are automatically cancelled and awaited before exiting the block, preventing leaked background tasks.

```python
import asyncio

async def demo_timeout():
    try:
        async with asyncio.timeout(0.01):
            await asyncio.sleep(1)
    except TimeoutError:
        return "timed out cleanly"

print(asyncio.run(demo_timeout()))   # timed out cleanly
```

2. Fetch 6 pages with at most 2 requests running at the same time.

#### 1. Limit With a Semaphore **At most 2 at once**

A `Semaphore` is a counter of free places. Each task takes one before it starts and gives it back at the end. The example records the highest number of tasks that ever ran together.

> **Interactive animation:** `asyncio-semaphore`

```python
import asyncio

async def main():
    limit = asyncio.Semaphore(2)
    running = peak = 0

    async def fetch(page):
        nonlocal running, peak
        async with limit:
            running += 1
            peak = max(peak, running)
            await asyncio.sleep(0.01)   # stands for the network call
            running -= 1
            return page

    pages = await asyncio.gather(*(fetch(p) for p in range(6)))
    print(pages, "peak:", peak)         # [0, 1, 2, 3, 4, 5] peak: 2

asyncio.run(main())
```

3. Why is `await fetch(url)` in a loop still slow?

This code is `async` but still slow: `for url in urls: await fetch(url)`. Why?

#### 1. Start Tasks Before Waiting **Waits add up**

Each `await` finishes before the next request starts, so the waits add up. `async` only gives you the **chance** to run things together. You must start several tasks, with `gather` or a `TaskGroup`, before you wait for them.

```python
import asyncio
import time

async def fetch(_):
    await asyncio.sleep(0.05)

async def main():
    t0 = time.perf_counter()
    for i in range(4):
        await fetch(i)
    one_by_one = time.perf_counter() - t0

    t0 = time.perf_counter()
    await asyncio.gather(*(fetch(i) for i in range(4)))
    together = time.perf_counter() - t0
    print(one_by_one > 0.19, together < 0.15)   # True True

asyncio.run(main())
```

<a id="36-concurrency-and-gil"></a>

## 36. Threading, Multiprocessing & the GIL

### Theory

- **GIL** One thread executes Python bytecode at a time <!-- bad -->
- **I/O-bound** `ThreadPoolExecutor` / `asyncio` <!-- great -->
- **CPU-bound** `ProcessPoolExecutor` / C extensions <!-- great -->
- **3.14+ note** Free-threaded build is supported, but optional <!-- ok -->

In standard CPython, the **Global Interpreter Lock (GIL)** is a mutex that allows only **one thread at a time** to execute Python bytecode (protecting CPython's reference-counting memory management). Crucially, CPython **releases the GIL during blocking I/O** (sockets, disk, `time.sleep`) and in many C libraries (`numpy`, `hashlib`, `zlib`). That is why `threading` speeds up I/O-bound workloads dramatically, while CPU-bound pure-Python loops need `multiprocessing` (separate OS processes, each with its own Python interpreter and GIL). *(Python 3.13 added an experimental **free-threaded** build without the GIL, PEP 703. Python 3.14 made it officially supported, but it is still a separate, optional build: the normal `python3` you install has a GIL.)*

> **Analogy** 🎬
>
> **Picture it — one talking stick (`GIL`) vs separate conference rooms (`multiprocessing`)**
>
> Threads share one conference room (shared memory) and must hold the talking stick (GIL) to run Python code. Whenever someone dials a phone (I/O), they put the stick down so another thread can speak. For heavy number-crunching, open separate conference rooms (`multiprocessing`) so every CPU core talks at once.

> **Interactive animation:** `gil-vs-mp` — rendered by the page script in the HTML version.

#### `concurrent.futures`: the clean high-level API

Prefer `ThreadPoolExecutor` and `ProcessPoolExecutor` over manually spawning `threading.Thread` / `multiprocessing.Process` — they share the exact same `submit()` / `map()` / `as_completed()` interface and integrate with `with`.

```python
from concurrent.futures import ThreadPoolExecutor
import threading

# Thread-safe shared counter using a Lock
lock = threading.Lock()
counter = 0

def bump(n):
    global counter
    for _ in range(n):
        with lock:
            counter += 1
    return n

with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(bump, [100, 100, 100, 100]))

print(results, counter)   # [100, 100, 100, 100] 400
```

**Choosing a concurrency model:**

1. **`asyncio`:** Thousands of concurrent I/O operations (HTTP APIs, WebSockets, scrapers) with async-native libraries.
2. **`ThreadPoolExecutor`:** Tens to hundreds of blocking I/O tasks using synchronous libraries (`requests`, legacy DB drivers).
3. **`ProcessPoolExecutor`:** Pure-Python CPU-bound work (parsing, image/data crunching, simulations) — remember to guard entry with `if __name__ == "__main__":` and keep inter-process payloads small (they are pickled!).

> **Diagram:** `pick-concurrency-model` — Pick the tool by where the time goes. Waiting on I/O with async libraries → asyncio. Waiting with blocking libraries → ThreadPoolExecutor. Pure-Python computing → ProcessPoolExecutor.

#### When to Use It & How to Approach Problems with It

1. **First ask: is the work waiting or computing?** Use threads for waiting and processes for computing in pure Python.
2. **A pool job seems to fail silently?** Call `result()` on its future to see the error.
3. **Taking two locks?** Take them in the same order everywhere to avoid deadlock.
4. **Using multiprocessing?** Start the workers under `if __name__ == "__main__":`.

- **Strength — `concurrent.futures` unifies threads and processes** Switching from threads to processes is often a one-line class swap.
- **Weakness — Race conditions and pickling overhead** Even with the GIL, compound operations like `counter += 1` are **not atomic** (read → add → write can interleave across threads) — always guard shared mutable state with a `threading.Lock` or communicate via `queue.Queue`.

> **Interview**
>
> Never say "the GIL makes Python thread-safe"! The GIL only protects CPython's internal memory structures, **not** your application invariants. `counter += 1` is several bytecode steps (load, add, store), and Python makes no promise that a thread switch cannot happen between them. Exactly where CPython switches changes from version to version, so a race may stay hidden for years and then lose updates. Use a `Lock`.

#### Watch the three tools work

> **Interactive animation:** `thread-pool-io` — rendered by the page script in the HTML version.

> **Interactive animation:** `process-pool-cpu` — rendered by the page script in the HTML version.

> **Interactive animation:** `lock-and-queue` — rendered by the page script in the HTML version.

#### Beyond the GIL: two newer options

1. **Free-threaded build (3.13+, supported since 3.14):** a separate build, often named `python3.14t`, in which threads really run Python code in parallel. Single-threaded code runs a little slower, and C extensions must support it. Your own locks matter **more** here, not less.
2. **Subinterpreters (3.14+):** `concurrent.futures.InterpreterPoolExecutor` runs work in separate interpreters inside one process. Each one has its own GIL, so CPU work runs in parallel, and starting one is cheaper than starting a process. Data still has to be copied between them.

```python
import sys

# True on the normal build, False on a free-threaded build with the GIL off
print(sys._is_gil_enabled())   # True
```

### Questions

1. Why must `multiprocessing` code be placed inside `if __name__ == "__main__":`?

#### 1. Guard Worker Imports **Avoids RuntimeError**

Windows and macOS use the `spawn` start method, and Linux uses `forkserver` since Python 3.14 (it used `fork` before). With both, each worker process starts clean and **imports** your main module. Without the guard, every worker would try to start more workers while importing, so Python stops it with a `RuntimeError`. The guard also means scripts that only worked on Linux because of `fork` now need it everywhere.

```python
from concurrent.futures import ProcessPoolExecutor

def cube(n):              # must be a top-level function so it can be pickled
    return n ** 3

def main():
    with ProcessPoolExecutor(max_workers=2) as pool:
        return list(pool.map(cube, [1, 2, 3]))

if __name__ == "__main__":
    print(main())         # [1, 8, 27]
```

2. Show how two locks can deadlock, and prevent it

Two threads each need two locks. How can they block each other forever, and how do you prevent it?

#### 1. Fixed Lock Order **No circular wait**

Thread 1 holds A and waits for B, while thread 2 holds B and waits for A. That is a **deadlock**. The simplest cure is one fixed order for taking locks everywhere. Here the order is the account id.

```python
from concurrent.futures import ThreadPoolExecutor
from threading import Lock

class Account:
    def __init__(self, id, balance):
        self.id, self.balance, self.lock = id, balance, Lock()

def transfer(src, dst, amount):
    first, second = sorted((src, dst), key=lambda acc: acc.id)
    with first.lock, second.lock:       # always the lower id first
        src.balance -= amount
        dst.balance += amount

a, b = Account(1, 1000), Account(2, 1000)
with ThreadPoolExecutor(4) as pool:
    for _ in range(100):
        pool.submit(transfer, a, b, 1)
        pool.submit(transfer, b, a, 1)
print(a.balance, b.balance)   # 1000 1000
```

> **Interactive animation:** `q-36-deadlock`

3. Where did the error go when a submitted pool job fails?

You `submit()` a job to a pool, it fails, and nothing is printed. Where did the error go?

#### 1. Ask the Future **Raised only on `result()`**

It is stored in the `Future` and raised only when you ask for the result. Always call `result()`, for example while looping over `as_completed()`.

```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def work(n):
    if n == 2:
        raise ValueError("bad input")
    return n * 10

with ThreadPoolExecutor() as pool:
    futures = {pool.submit(work, n): n for n in (1, 2)}
    report = {}
    for fut in as_completed(futures):
        n = futures[fut]
        try:
            report[n] = fut.result()
        except ValueError as err:
            report[n] = f"failed: {err}"

print(sorted(report.items()))   # [(1, 10), (2, 'failed: bad input')]
```

<a id="37-packaging-and-tooling"></a>

## 37. Packaging, Dependency Management & Tooling

### Theory

- **Config** `pyproject.toml` (PEP 621 standard) <!-- great -->
- **Fast tool** `uv` (env + deps + lockfile) <!-- great -->
- **Lint/format** `ruff` (replaces flake8 + black + isort) <!-- great -->
- **Types** `mypy` / `pyright` <!-- great -->

Modern Python has converged on a single project metadata file: **`pyproject.toml`**, replacing the legacy zoo of `setup.py`, `setup.cfg`, `.flake8`, and `pytest.ini`. Today's standard toolchain pairs `pyproject.toml` with **`uv`** (or `poetry`/`pip`) for fast, lockfile-pinned environments, **`ruff`** for millisecond linting and formatting, and **`mypy`/`pyright`** for static type checking.

> **Analogy** 🎬
>
> **Picture it — a ship's manifest (`pyproject.toml`) and automated customs scanner (`ruff` + `mypy`)**
>
> Instead of five scattered clipboards, one `pyproject.toml` declares your project's dependencies, Python version, linter rules, and CLI entry points — and `ruff` + `mypy` inspect every commit in milliseconds before it sails.

#### A clean modern `pyproject.toml`

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "order-service"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["httpx>=0.27", "pydantic>=2.7"]

[project.optional-dependencies]
dev = ["pytest>=8.0", "ruff>=0.6", "mypy>=1.11"]   # see also: dependency groups, below

[tool.ruff]
line-length = 100
target-version = "py311"

[tool.pytest.ini_options]
testpaths = ["tests"]
```

```bash
# Modern workflow with pip (or uv)
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"   # editable install so src/ edits take effect immediately
ruff check --fix .        # lint + auto-fix imports and style
ruff format .             # deterministic code formatting
mypy src/                 # static type check
pytest                    # run test suite
```

#### Avoiding circular imports

When `a.py` imports `b.py` and `b.py` imports `a.py`, Python raises `ImportError: cannot import name ... from partially initialized module`. Fix it structurally:

1. Extract shared types/models into a leaf module (`models.py`) that neither depends on the other.
2. For type-only references, guard imports with `if TYPE_CHECKING:` (runs only for `mypy`/`pyright`, skipped at runtime).

> **Diagram:** `circular-import-leaf` — Two modules importing each other fail, a leaf module breaks the loop. orders.py imports billing → billing.py asks orders for Order before it is defined → ImportError. Fixed: orders and billing both import Order from models.py, which imports neither.

> **Interactive animation:** `circular-import` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Starting a project that others will install?** Describe it in `pyproject.toml` and use a `src/` layout.
2. **Tired of reinstalling after each edit?** Run `pip install -e .` once.
3. **`cannot import name` from a partly loaded module?** Break the circle by moving shared types into a third module.
4. **Writing version ranges for a library?** Set the lowest version you need, and add upper limits only with a reason.

- **Strength — `src/` layout + editable install prevents accidental local-import bugs** Putting package code in `src/mypkg/` ensures tests always test the *installed* package rather than accidentally importing from the working directory.
- **Weakness — Unpinned dependencies break builds silently** Always commit a lockfile (`uv.lock`, `poetry.lock`, or `pip-compile` output) for applications (leave library ranges looser in `pyproject.toml`).

> **Interview**
>
> Know the difference between **application** vs **library** dependency pinning: libraries specify flexible lower bounds (`httpx>=0.27,<1.0`) so they stay compatible with consumers, while deployable applications pin exact hashes/versions in a lockfile for reproducible builds.

#### A project layout that works

```text
order-service/
├── pyproject.toml        <- metadata, dependencies, tool settings
├── uv.lock               <- exact versions (commit this for an application)
├── README.md
├── src/
│   └── order_service/    <- import name: underscores, not dashes
│       ├── __init__.py
│       ├── __main__.py   <- runs with: python -m order_service
│       └── pricing.py
└── tests/
    └── test_pricing.py
```

#### Development-only packages

`[project.optional-dependencies]` creates extras that **users** can install, such as `pip install order-service[postgres]`. Tools that only developers need belong in a **dependency group** (PEP 735). It is never published with your package.

```toml
[dependency-groups]
dev = ["pytest>=8.0", "ruff>=0.6", "mypy>=1.11"]

[project.scripts]
orders = "order_service.cli:main"   # installs an `orders` command
```

```bash
uv sync                    # installs the project and the dev group
uv run orders --help
pip install --group dev    # the same group with pip 25.1 or newer
```

#### A command-line interface with `argparse`

```python
import argparse

def build_parser():
    parser = argparse.ArgumentParser(prog="orders")
    parser.add_argument("city")
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--verbose", action="store_true")
    return parser

args = build_parser().parse_args(["Pune", "--limit", "3"])
print(args.city, args.limit, args.verbose)   # Pune 3 False
```

### Questions

1. What does `pip install -e .` (editable install) do?

#### 1. Link to Source Folder **No reinstall after edits**

Instead of copying your package files into `.venv/lib/python.../site-packages/`, an editable install links directly to your working `src/` directory. Edits you save to `.py` files take effect immediately when running tests or scripts without re-installing.

2. What do `>=2.1`, `==2.1.*`, `~=2.1` and `~=2.1.3` allow?

#### 1. Read Version Ranges **Upper limits cause conflicts**

1. `>=2.1` allows any newer version, including 3.0, which may break you.
2. `==2.1.*` allows any 2.1 release.
3. `~=2.1` means `>=2.1, <3.0`: the same major version.
4. `~=2.1.3` means `>=2.1.3, <2.2`: bug fixes only.

For a library, avoid upper limits unless you know that a version breaks you. Every limit makes conflicts more likely for the people who install it.

3. Make a package run with `python3 -m todo` and as a `todo` command

How do you make your package runnable, both as `python3 -m todo` and as a plain `todo` command?

#### 1. One Main, Two Entry Points **Testable exit code**

Put the work in a function `main()`, and connect it in two places. A file named `__main__.py` inside the package makes `python3 -m todo` work. An entry in `[project.scripts]` makes the installer create a `todo` command. Let `main()` accept the arguments as a parameter, so that a test can call it without starting a new process, and let it return the exit code.

```toml
[project.scripts]
todo = "todo.cli:main"
```

```python
import argparse

def main(argv: list[str] | None = None) -> int:   # None means: use sys.argv
    parser = argparse.ArgumentParser(prog="todo")
    parser.add_argument("text")
    args = parser.parse_args(argv)
    print("added:", args.text)
    return 0

# todo/__main__.py contains:  raise SystemExit(main())
print(main(["buy milk"]))
# added: buy milk
# 0
```

> **Interactive animation:** `q-37-two-entry-points`

<a id="38-testing-and-debugging"></a>

## 38. Testing & Debugging

### Theory

- **Runner** `pytest` (plain `assert` statements) <!-- great -->
- **Setup** `@pytest.fixture` (setup + teardown) <!-- great -->
- **Matrix** `@pytest.mark.parametrize` <!-- great -->
- **Debug** `breakpoint()` + `cProfile` / `timeit` <!-- great -->

`pytest` is the de facto testing framework in Python. Unlike `unittest`'s verbose `self.assertEqual(...)` classes, `pytest` uses plain Python `assert` statements and rewrites them on failure to display rich diffs. **Fixtures** inject reusable setup/teardown resources by parameter name, **`@pytest.mark.parametrize`** runs one test across dozens of edge cases cleanly, and **`unittest.mock`** isolates external APIs and clocks.

> **Analogy** 🎬
>
> **Picture it — a crash-test lab with resettable stages (`fixture`)**
>
> Each test declares the stage props it needs (a temporary database, a fake clock) as function arguments. `pytest` builds each prop before the test, runs the test, and tears down every prop cleanly afterward via `yield`.

> **Interactive animation:** `pytest-fixture` — rendered by the page script in the HTML version.

#### Testing with `unittest` / `pytest` patterns & `unittest.mock`

```python
from unittest.mock import Mock, patch
import timeit

def fetch_price(client, sku):
    data = client.get_json(f"/prices/{sku}")
    return round(data["price"] * 1.1, 2)

# Dependency injection + Mock (zero network calls)
fake_client = Mock()
fake_client.get_json.return_value = {"price": 20.0}

print(fetch_price(fake_client, "BOOK-1"))          # 22.0
fake_client.get_json.assert_called_once_with("/prices/BOOK-1")
print("Call verified:", fake_client.get_json.call_count)   # Call verified: 1

# Micro-benchmarking with timeit
t_comp = timeit.timeit("[x * 2 for x in range(100)]", number=1000)
print("Benchmark ran:", t_comp > 0)                # Benchmark ran: True
```

```python
# Idiomatic pytest file (tests/test_pricing.py)
import pytest

@pytest.fixture
def sample_cart():
    cart = ["book", "pen"]
    yield cart          # test runs here
    cart.clear()        # teardown runs even if test fails

@pytest.mark.parametrize("price,rate,expected", [
    (100, 0.10, 90.0),
    (50, 0.0, 50.0),
    (0, 0.25, 0.0),
])
def test_discount(price, rate, expected):
    assert round(price * (1 - rate), 2) == expected

def test_invalid_raises():
    with pytest.raises(ValueError, match="negative"):
        raise ValueError("amount cannot be negative")
```

#### Debugging & profiling essentials

1. **`breakpoint()` (Python 3.7+):** Drops straight into `pdb` (`n` next line, `s` step in, `c` continue, `p expr` print, `l` list source, `q` quit).
2. **`python3 -m cProfile -s cumtime app.py`:** Shows which functions actually consume wall/CPU time before you optimize anything.
3. **Mock where it is *looked up*, not where it is *defined*:** If `app.py` does `from requests import get`, patch `"app.get"`, not `"requests.get"`.

> **Diagram:** `patch-where-looked-up` — app.py did "from requests import get", so patch app.get. patch("requests.get") → app.get still points to the real function → network call. patch("app.get") → app.py calls the Mock.

#### When to Use It & How to Approach Problems with It

1. **Fixing a bug?** Write a `pytest` test that fails first, then change the code.
2. **Code depends on the clock or the network?** Pass it in, or mock it where it is looked up.
3. **Same test with different inputs?** Use `@pytest.mark.parametrize` and include empty and negative cases.
4. **Unsure what a value is?** Stop there with `breakpoint()`. For slow code, start with `cProfile`.

- **Strength — Parametrized tests catch edge cases without copy-paste** Testing `0`, negative numbers, empty lists, and Unicode takes 4 tuple rows instead of 4 test functions.
- **Weakness — Over-mocking couples tests to implementation details** Prefer dependency injection and thin fakes over mocking 6 private methods.

> **Interview**
>
> The #1 `unittest.mock.patch` gotcha interviewers ask: "Why didn't `patch('module_a.func')` intercept the call in `module_b`?" Because `module_b` already executed `from module_a import func`, binding its own reference! Always patch the name **where it is used** (`patch('module_b.func')`).

#### Built-in fixtures and tools worth knowing

1. **`tmp_path`** gives each test its own empty folder, as a `Path`.
2. **`monkeypatch`** changes an attribute or an environment variable and restores it afterwards.
3. **`capsys`** captures printed output, and **`caplog`** captures log records.
4. **`pytest -x --lf`** stops at the first failure and reruns only the tests that failed last time.
5. **`pytest --cov=src`** (from the `pytest-cov` plugin) shows lines that no test ran. High coverage does not prove that the checks are good.
6. **Hypothesis** generates inputs for you and shrinks a failure to its smallest example.

```python
# tests/test_config.py
import pytest

def load_token(env):
    return env["API_TOKEN"].strip()

def save_note(folder, text):
    path = folder / "note.txt"
    path.write_text(text, encoding="utf-8")
    return path

def test_save_note(tmp_path):
    assert save_note(tmp_path, "hi").read_text(encoding="utf-8") == "hi"

def test_token_is_trimmed(monkeypatch):
    import os
    monkeypatch.setenv("API_TOKEN", " abc \n")
    assert load_token(os.environ) == "abc"

def test_greeting(capsys):
    print("hello")
    assert capsys.readouterr().out == "hello\n"
```

#### Measuring a small piece of code

`cProfile` finds the slow function. **`timeit`** then compares two ways of writing it. It runs the code many times and switches the garbage collector off while it measures.

1. From a terminal: `python3 -m timeit -s "xs = list(range(1000))" "999 in xs"`. The part after `-s` is the set-up and isn't measured.
2. In code, use `timeit.repeat()` and take the **smallest** number. The larger ones include noise from other programs.
3. Compare with realistic sizes. A `set` and a `list` are equally fast for five items and very different for a million.

```python
import timeit

setup = "xs = list(range(10_000)); s = set(xs)"
in_list = min(timeit.repeat("9_999 in xs", setup, number=200, repeat=3))
in_set = min(timeit.repeat("9_999 in s", setup, number=200, repeat=3))
print(in_set * 50 < in_list)   # True: the set is far more than 50 times faster here
```

### Questions

1. Test that a function raises a given exception and message

How do you test that a function raises a specific exception with a specific message in `pytest`?

#### 1. Assert With Pytest Raises **Fails if nothing raised**

Use `with pytest.raises(ValueError, match="expected substring"):` — if no exception is raised (or the message doesn't match), the test fails immediately.

2. How do you test code that depends on the current time?

#### 1. Pass Time as Argument **Deterministic tests**

Do not call `datetime.now()` deep inside the logic. Accept the time as an argument, so the test can pass any moment it likes. The same idea works for random numbers and for network clients.

```python
from datetime import datetime, timedelta, timezone

def is_expired(created, *, ttl=timedelta(hours=1), now=None):
    now = now or datetime.now(timezone.utc)
    return now - created > ttl

t0 = datetime(2026, 1, 1, 12, 0, tzinfo=timezone.utc)
print(is_expired(t0, now=t0 + timedelta(minutes=59)))   # False
print(is_expired(t0, now=t0 + timedelta(minutes=61)))   # True
```

3. Test that a function retries after a failure, without a real network.

#### 1. Scripted Mock Side Effects **No real network**

Give the mock's `side_effect` a list. Each call takes the next item, and an exception in the list is raised.

```python
from unittest.mock import Mock

def fetch_with_retry(get, attempts=3):
    for attempt in range(1, attempts + 1):
        try:
            return get()
        except ConnectionError:
            if attempt == attempts:
                raise

get = Mock(side_effect=[ConnectionError("down"), ConnectionError("down"), "ok"])
print(fetch_with_retry(get), get.call_count)   # ok 3
```

> **Interactive animation:** `q-38-mock-retry`

<a id="39-pythonic-idioms"></a>

## 39. Pythonic Idioms, Pitfalls & Performance

### Theory

- **Zen** `import this` (clarity > cleverness) <!-- great -->
- **Big-O** `set`/`dict` `O(1)` vs `list` `O(n)` <!-- great -->
- **Strings** `"".join()` over `+=` in loops <!-- great -->
- **Rule** Profile first, optimize second <!-- great -->

Writing *Pythonic* code means leaning into the language's idioms so your intent is obvious at a glance and your algorithms avoid accidental `O(n²)` traps. Below are the highest-leverage idioms and the classic pitfalls that trip up even experienced engineers moving from other languages.

#### High-leverage idioms vs classic traps

```python
# 1. Membership test: O(1) set vs O(n) list
allowed = {"admin", "editor", "author"}
print("editor" in allowed)   # True

# 2. Dict counting / grouping: Counter or dict.get
counts = {}
for ch in "abracadabra":
    counts[ch] = counts.get(ch, 0) + 1
print(counts["a"], counts["b"])   # 5 2

# 3. Any / all with lazy generator expressions (short-circuits!)
nums = [2, 4, 6, 9, 10]
print(any(n % 2 != 0 for n in nums))   # True
print(all(n > 0 for n in nums))        # True

# 4. EAFP instead of LBYL
cfg = {"timeout": "30"}
try:
    timeout = int(cfg["timeout"])
except (KeyError, ValueError):
    timeout = 10
print(timeout)   # 30
```

**Big-O cheat sheet of built-in operations:**

1. **`list`:** `a[i]` `O(1)` · `append`/`pop()` `O(1)` amortized · `insert(0)`/`pop(0)` `O(n)` · `x in a` `O(n)` · `sort()` `O(n log n)` (Timsort).
2. **`dict` / `set`:** `d[k]` / `k in s` / add / delete `O(1)` average (`O(n)` worst-case hash collision).
3. **`collections.deque`:** `append`/`appendleft`/`pop`/`popleft` `O(1)` · middle index `d[i]` `O(n)`.
4. **`heapq`:** `heappush`/`heappop` `O(log n)` · `heapify` `O(n)` · peek min `h[0]` `O(1)`.

#### When to Use It & How to Approach Problems with It

1. **Code is slow?** Profile it first, then fix the worst algorithm before any small tuning.
2. **`x in some_list` inside a loop?** Build a set once and test against it, as in [topic 8](#8-dicts-and-sets).
3. **Writing a counter, index or accumulator by hand?** Check for a built-in such as `enumerate()`, `sum()` or `any()`.
4. **Two ways to write it?** Choose the one a reader understands at first sight.

- **Strength — Timsort & C-level built-ins** Built-ins (`sum`, `min`, `max`, `sorted`, `any`, `all`, `"".join`) execute their loops in C and are dramatically faster than equivalent Python `for` loops.
- **Weakness — Premature micro-optimization** Replacing readable Python with obscure bit tricks saves nanoseconds while hiding bugs; always run `cProfile` first and fix the `O(n²)` algorithm or N+1 query before micro-tuning.

> **Interview**
>
> Be ready to name the top 5 Python pitfalls from memory: (1) mutable default arguments (`def f(x=[])`), (2) late-binding closures in loops, (3) `[[0]*3]*3` shared-row aliasing, (4) mutating a list/dict while iterating, and (5) using `is` instead of `==` for values.

#### A speed-up order that works

1. **Measure.** Run `cProfile` and find the function that takes the time.
2. **Fix the algorithm.** Turn a scan inside a loop into a `set` or `dict` lookup. This is usually the biggest win.
3. **Do less I/O.** Send one query instead of 500, and read a file once.
4. **Use built-ins.** `sum`, `sorted`, `str.join` and `Counter` loop in C.
5. **Cache** results that repeat, with `functools.lru_cache`.
6. **Only then** use NumPy, several processes, or a compiled extension.

> **Diagram:** `scan-in-loop-vs-set` — 500 orders and 10,000 banned IDs. List: each order is checked against up to 10,000 IDs → up to 5,000,000 checks. Set (built once): hash the user → one bucket → about 500 checks in all.

> **Interactive animation:** `list-vs-set-loop` — rendered by the page script in the HTML version.

#### Common myths

1. **"Python passes by reference."** It passes the object itself. The function can change the object, but it cannot rebind your variable ([topic 2](#2-variables-and-types)).
2. **"The GIL means threads are useless."** Threads help whenever the program waits for the network or the disk ([topic 36](#36-concurrency-and-gil)).
3. **"`is` is a faster `==`."** They answer different questions ([topic 3](#3-operators)).
4. **"Type hints make Python faster or safer at run time."** Python ignores them while running ([topic 30](#30-type-hints)).
5. **"Tuples are just constant lists."** They also work as records and as dictionary keys ([topic 7](#7-lists-and-tuples)).
6. **"`del x` frees the memory."** It removes one name. The object goes away when nothing points to it ([topic 17](#17-object-model-and-memory)).

#### Small standard-library modules that save you code

1. **`secrets`** makes tokens and passwords: `secrets.token_urlsafe(32)`. Never use `random` for these, because its output can be predicted.
2. **`random.Random(42)`** gives you your own generator with a fixed start, so tests and simulations repeat exactly.
3. **`statistics`** has `mean`, `median`, `quantiles` and `stdev`.
4. **`textwrap`** has `dedent` for multi-line strings and `shorten` for previews.
5. **`shutil`** copies and deletes folders, finds programs with `which`, and reports free disk space.
6. **`tempfile`** gives you temporary files and folders that clean up after themselves.
7. **`pprint`** prints nested data so that you can read it.

```python
import random
import secrets
import statistics
import textwrap

dice = random.Random(42)
again = random.Random(42)
print([dice.randint(1, 6) for _ in range(5)] == [again.randint(1, 6) for _ in range(5)])   # True

waits = [12, 15, 11, 14, 240]                 # one very slow request
print(statistics.mean(waits), statistics.median(waits))   # 58.4 14

print(textwrap.shorten("The quick brown fox jumps over the dog", width=25))   # The quick brown fox [...]
print(len(secrets.token_hex(16)))             # 32
```

> **Tip**
>
> The numbers above show why a **median** is often a better summary than an average: one slow request moved the mean from about 13 to 58, and the median didn't notice.

### Questions

1. Which algorithm does `sorted()` use, and is it stable?

What sorting algorithm does Python's `sorted()` / `list.sort()` use, and is it stable?

#### 1. Timsort **Stable, O(n log n)**

Python uses **Timsort** — a hybrid of Merge Sort and Insertion Sort invented by Tim Peters (since Python 3.11 it picks which runs to merge with the **Powersort** strategy). It runs in `O(n log n)` worst-case, `O(n)` on already-sorted or nearly-sorted data, and is **guaranteed stable** (equal keys preserve their original relative order, which lets you sort by secondary key first and primary key second).

```python
items = [("b", 2), ("a", 2), ("c", 1)]
# Stable sort: ties on item[1] preserve ("b", 2) before ("a", 2)
print(sorted(items, key=lambda x: x[1]))   # [('c', 1), ('b', 2), ('a', 2)]
```

2. This function is slow for large inputs. Explain why and fix it.

#### 1. Convert to a Set **O(n + m)**

`x in second` scans the whole list for every `x`, so the work is `O(n × m)`. Turn the second list into a set once, and each check becomes `O(1)` on average. The total is `O(n + m)`, and the order of the first list is kept.

```python
def common_slow(first, second):
    return [x for x in first if x in second]

def common_fast(first, second):
    lookup = set(second)
    return [x for x in first if x in lookup]

a, b = list(range(0, 3000, 2)), list(range(0, 3000, 3))
print(common_slow(a, b) == common_fast(a, b), len(common_fast(a, b)))   # True 500
```

> **Interactive animation:** `q-39-set-lookup`

3. Name the features that replace four manual patterns

Name the Python feature that replaces each of these patterns: manual index, manual close, manual counting, manual swap.

#### 1. Built-In Idioms **Fewer common bugs**

`enumerate`, `with`, `Counter`, and tuple unpacking. Code reviewers look for these because each one removes a common kind of bug: an index off by one, a file left open, a missing first count, and a value overwritten too early.

<a id="40-case-study"></a>

## 40. Case Study: The Nightly Order Importer

### Theory

- **Goal** `Each order stored exactly once` <!-- great -->
- **Memory** `A small batch, not the whole file` <!-- good -->
- **Bad lines** `Noted, not fatal` <!-- good -->
- **Danger** `The process dies half-way` <!-- bad -->

Every night some shops send one file with their orders. The format is **JSON Lines**: one JSON object per line. Your program must load it into a database and write the total per shop. In this case study we build it from pieces of the course.

#### Requirements

1. The file may be larger than the memory of the machine.
2. A broken or wrong line is reported with its line number. The other lines still count.
3. Money is stored in whole cents.
4. You can start the program again at any time. No order is counted twice.
5. A reader of the report never sees a half-written file.

> **Diagram:** `case-import-pipeline` — Each batch is all or nothing, so a rerun only adds what is missing. File lines → check → batches of 2 → database. A crash loses the open batch; the second run adds it.

#### Step 1: Read and Check One Line at a Time

`read_orders` is a **generator** ([topic 26](#26-iterators-and-generators)): it hands out one order, then pauses. So memory does not grow with the number of good lines. Pass it an open file, and it reads line by line ([topic 14](#14-file-io)).

`Order` is a frozen dataclass ([topic 25](#25-dataclasses-and-enums)). A dataclass does not check types, so `parse` checks them. All kinds of bad input become one exception of our own ([topic 12](#12-error-handling)).

```python
import json
from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class Order:
    order_id: str
    shop: str
    cents: int                                    # whole cents, never a float

class BadLine(ValueError):
    pass

def parse(line):
    try:
        data = json.loads(line)
        order = Order(data["id"], data["shop"], data["cents"])
    except (json.JSONDecodeError, KeyError, TypeError) as err:
        raise BadLine(type(err).__name__) from err
    if type(order.cents) is not int or order.cents <= 0:
        raise BadLine("cents must be a positive whole number")
    return order

def read_orders(lines, rejected):
    for number, line in enumerate(lines, start=1):
        try:
            yield parse(line)
        except BadLine as err:
            rejected.append((number, str(err)))   # remember it and go on

lines = [
    '{"id": "A1", "shop": "north", "cents": 1200}',
    '{"id": "A2", "shop": "south", "cents": 800}',
    'oops',
    '{"id": "A3", "shop": "north", "cents": "500"}',
]
rejected = []
for order in read_orders(lines, rejected):
    print(order.order_id, order.shop, order.cents)
# A1 north 1200
# A2 south 800
print(rejected)
# [(3, 'JSONDecodeError'), (4, 'cents must be a positive whole number')]
```

The line `"cents": "500"` is valid JSON, but the value is text. Without the check it would be stored and break the totals later.

#### Step 2: Store Each Order Once

The order id is the **primary key**: the database refuses a second row with the same id. `ON CONFLICT (order_id) DO NOTHING` skips such a row without an error. `batched` cuts the stream into small groups, and each group is one **transaction**: all its rows are saved, or none ([topic 34](#34-files-serialization-logging)).

```python
import sqlite3
from itertools import batched                     # Python 3.12+

def store(db, orders, size=2):
    added = 0
    for batch in batched(orders, size):
        with db:                                  # one transaction: all of the batch or nothing
            cursor = db.executemany(
                "INSERT INTO orders VALUES (?, ?, ?) ON CONFLICT (order_id) DO NOTHING", batch)
        added += cursor.rowcount                  # rows really inserted
    return added

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (order_id TEXT PRIMARY KEY, shop TEXT, cents INTEGER)")
rows = [("A1", "north", 1200), ("A2", "south", 800), ("A3", "north", 500), ("A4", "south", 950)]

print("first run: ", store(db, rows))       # first run:  4
print("second run:", store(db, rows))       # second run: 0
print(db.execute("SELECT COUNT(*), SUM(cents) FROM orders").fetchone())
# (4, 3450)
db.close()
```

A batch of 2 keeps the example small. In real use, start with about 1,000 and measure.

#### Step 3: Write the Report in One Move

Write into a temporary file in the same folder, then rename it over the old report. `os.replace` swaps the name in one step.

```python
import json
import os
import sqlite3
import tempfile
from pathlib import Path

def write_report(db, target):
    totals = dict(db.execute("SELECT shop, SUM(cents) FROM orders GROUP BY shop ORDER BY shop"))
    temp = target.with_suffix(".tmp")             # same folder as the target
    with temp.open("w", encoding="utf-8") as file:
        json.dump(totals, file)
        file.flush()
        os.fsync(file.fileno())                   # ask the system to put it on disk
    os.replace(temp, target)                      # old report or new one, never half

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (order_id TEXT PRIMARY KEY, shop TEXT, cents INTEGER)")
db.executemany("INSERT INTO orders VALUES (?, ?, ?)",
               [("A1", "north", 1200), ("A2", "south", 800), ("A3", "north", 500), ("A4", "south", 950)])

with tempfile.TemporaryDirectory() as folder:
    target = Path(folder) / "report.json"
    write_report(db, target)
    print(target.read_text(encoding="utf-8"))   # {"north": 1700, "south": 1750}
    print(os.listdir(folder))                   # ['report.json']
db.close()
```

> **Interactive animation:** `case-import-crash`

#### What Holds If the Process Dies Here?

1. **While reading or checking?** Nothing from the open batch is saved. Start again.
2. **Inside a transaction?** The database undoes the whole batch.
3. **Between two batches?** The saved batches stay. The next run skips their ids.
4. **While writing the report?** The old report is still there. A `.tmp` file may remain, and the next run overwrites it.
5. **The list of rejected lines?** It lives in memory, so it is lost. The next run finds the same lines again. For a very bad file, write rejects to a log as you go, or the list grows too large.

#### When to Use It & How to Approach Problems with It

1. **A job reads a lot and writes to a store?** Stream the input and write in batches.
2. **It may run twice?** Find an id that comes with the data. Do not make a new random id on each run.
3. **Input comes from outside?** Check it at the door, and use typed objects after that.
4. **Unsure about a crash?** Point at each step and ask: what is on disk if the program stops exactly here?
5. **Testing it?** Pass in the lines and the database, so a test needs no real file ([topic 38](#38-testing-and-debugging)).

> **Key idea**
>
> Do not try to prevent every crash. Make the work safe to repeat: small transactions, a unique id and an atomic rename.

### Questions

1. The program is killed in the middle. What is in the database after you start it again?

The file has four orders: A1 1200, A2 800, A3 500 and A4 950 cents. The program dies after the third one. Then you run it again.

#### 1. Commit Every Row **Orders counted twice**

Each row is saved at once, and nothing stops a second copy. The second run cannot know where the first one stopped, so it inserts everything again.

```python
# Approach: commit every row by itself, with no unique key.
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (order_id TEXT, cents INTEGER)")
rows = [("A1", 1200), ("A2", 800), ("A3", 500), ("A4", 950)]

def run(crash_after=None):
    for count, row in enumerate(rows, start=1):
        with db:
            db.execute("INSERT INTO orders VALUES (?, ?)", row)
        if count == crash_after:
            raise RuntimeError("power cut")

try:
    run(crash_after=3)
except RuntimeError as err:
    print(err)                                    # power cut
run()                                             # start again
print(db.execute("SELECT COUNT(*), SUM(cents) FROM orders").fetchone())
# (7, 5950)   the right answer is (4, 3450): A1, A2 and A3 are in twice
db.close()
```

#### 2. Batch and Primary Key **Safe to run again**

The child process dies with `os._exit`, so no `except` or `finally` runs. Row 3 was inserted but not committed. The second run skips A1 and A2 and adds A3 and A4.

```python
# Approach: one transaction per batch, and the order id is the primary key.
import os
import sqlite3
import subprocess
import sys
import tempfile

CHILD = """
import os, sqlite3, sys
db = sqlite3.connect(sys.argv[1])
rows = [("A1", 1200), ("A2", 800), ("A3", 500), ("A4", 950)]
for start in (0, 2):
    with db:
        for number, row in enumerate(rows[start:start + 2], start=start + 1):
            db.execute("INSERT INTO orders VALUES (?, ?) ON CONFLICT DO NOTHING", row)
            if number == int(sys.argv[2]):
                os._exit(1)                       # die at once: no commit, no cleanup
"""

with tempfile.TemporaryDirectory() as folder:
    path = os.path.join(folder, "shop.db")
    db = sqlite3.connect(path)
    db.execute("CREATE TABLE orders (order_id TEXT PRIMARY KEY, cents INTEGER)")
    for crash_at in (3, 0):                       # die at row 3, then run again
        code = subprocess.run([sys.executable, "-c", CHILD, path, str(crash_at)], timeout=30).returncode
        print(code, db.execute("SELECT COUNT(*), SUM(cents) FROM orders").fetchone())
    # 1 (2, 2000)
    # 0 (4, 3450)
    db.close()
```

2. The same order id arrives again, with a different amount

A shop sends `A1` for 1200 cents, sends it once more, and later sends `A1` for 1500 cents. What should happen?

#### 1. Replace the Row **Silently changes money**

The last line wins. Nobody learns that the two amounts differ, and an old file that is run again can put an old value back.

```python
# Approach: replace the row, whatever was there.
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (order_id TEXT PRIMARY KEY, cents INTEGER)")
for order in [("A1", 1200), ("A1", 1500)]:
    with db:
        db.execute("INSERT OR REPLACE INTO orders VALUES (?, ?)", order)
print(db.execute("SELECT * FROM orders").fetchall())   # [('A1', 1500)]
db.close()
```

#### 2. Skip, Compare and Report **Conflicts become visible**

The same values are a harmless repeat. Different values are a question for a person, so keep the stored row and report the conflict.

```python
# Approach: skip the id if it exists, but compare the values first.
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (order_id TEXT PRIMARY KEY, cents INTEGER)")

def add(order_id, cents):
    with db:
        cursor = db.execute("INSERT INTO orders VALUES (?, ?) ON CONFLICT DO NOTHING", (order_id, cents))
        if cursor.rowcount == 1:
            return "added"
        (stored,) = db.execute("SELECT cents FROM orders WHERE order_id = ?", (order_id,)).fetchone()
    return "repeat" if stored == cents else f"conflict: stored {stored}, got {cents}"

for order in [("A1", 1200), ("A1", 1200), ("A1", 1500)]:
    print(add(*order))
# added
# repeat
# conflict: stored 1200, got 1500
db.close()
```

<a id="41-how-to-approach"></a>

## 41. How to Approach Different Kinds of Python Problems

### Theory

- **Use** `When you see X → reach for Y` <!-- great -->

1. **Need fast membership checks (`if x in ...`) or deduplication:** Reach for `set` (`O(1)`), not `list` (`O(n)`).
2. **Need a FIFO queue or bounded sliding window:** Reach for `collections.deque(maxlen=k)` (`O(1)` `popleft`), never `list.pop(0)` (`O(n)`).
3. **Need to group or count items:** Reach for `collections.Counter` (counting / top-k) or `collections.defaultdict(list)` (grouping).
4. **Processing a multi-gigabyte file or infinite stream:** Reach for generators (`yield` / generator expressions) + `itertools.islice` (`O(1)` memory).
5. **Need a simple data-holding class:** Reach for `@dataclass(slots=True)` (or `frozen=True` if immutable/hashable), not hand-written `__init__`/`__repr__`/`__eq__`.
6. **Need a fixed set of named constants:** Reach for `Enum` / `StrEnum`, not magic strings or bare globals.
7. **Need cross-cutting behavior (caching, retries, timing, auth):** Reach for a decorator with `@functools.wraps(fn)` (or `@lru_cache` / `@cached_property`).
8. **Need guaranteed cleanup or rollback (files, locks, DB transactions):** Reach for a context manager (`with`, `@contextmanager` with `try/finally`, or `ExitStack`).
9. **Need to validate/reuse attribute logic across many fields:** Reach for `@property` (one field) or a Descriptor with `__set_name__` (reused across fields).
10. **Need static duck typing across unrelated classes:** Reach for `typing.Protocol`, not an `ABC` base class.
11. **Workload is waiting on 1,000+ network calls:** Reach for `asyncio` (`httpx.AsyncClient` + `TaskGroup` + `Semaphore`).
12. **Workload is waiting on 20–100 sync I/O calls:** Reach for `concurrent.futures.ThreadPoolExecutor`.
13. **Workload is pure-Python CPU crunching:** Reach for `concurrent.futures.ProcessPoolExecutor` (or NumPy / Rust / C extensions).
14. **Need timestamps across users/servers:** Reach for `datetime.now(timezone.utc)` + `zoneinfo.ZoneInfo` at the display edge, and `time.perf_counter()` for elapsed durations.
15. **Need to serialize data across untrusted boundaries:** Reach for `json` (never `pickle`).

#### How to approach a Python problem

1. **Restate it with an example.** Write one input and its exact output. Add an empty input and one odd case.
2. **Choose the data structure first.** Looking things up points to `dict` or `set`. Keeping order points to `list`. Taking from both ends points to `deque`. Always needing the smallest points to `heapq`.
3. **Write the simple version.** A clear `O(n²)` answer that works beats a clever one that does not.
4. **Find the repeated work.** Ask "what do I compute again and again?" and store it.
5. **Check the edges.** Empty, one item, duplicates, negative numbers, `None`, and very large input.
6. **Clean up.** Good names, small functions, and a test for each bug you met.

> **Diagram:** `pick-data-structure` — Choose the data structure by what you do most. Find by key → dict. Have I seen this → set. Keep order and read by position → list. Add and remove at both ends → deque. Always take the smallest → heapq.

> **Interactive animation:** `solve-first-repeat` — rendered by the page script in the HTML version.

#### What to draw for each kind of problem

1. **Aliasing bugs:** names on the left, objects on the right, arrows between them. Two arrows to one box explain most "why did it change?" questions.
2. **Recursion:** the call tree, with the base cases at the bottom.
3. **Generators and `asyncio`:** one lane per task on a timeline. Mark where each one pauses.
4. **Inheritance:** the MRO as a flat list from left to right.

#### Error messages, translated

1. **`TypeError: 'NoneType' object is not subscriptable`** — a function returned `None`. Often you forgot `return`, or kept the result of `list.sort()`.
2. **`TypeError: 'list' object is not callable`** — you named a variable `list`, or wrote `items(0)` instead of `items[0]`.
3. **`UnboundLocalError`** — you assign to the name somewhere in this function, so Python treats it as local ([topic 18](#18-scope-and-closures)).
4. **`AttributeError: partially initialized module ...`** — a circular import, or your file has the same name as a library ([topic 13](#13-modules-and-imports)).
5. **`RuntimeError: dictionary changed size during iteration`** — loop over `list(d)` instead ([topic 6](#6-loops)).
6. **`RuntimeWarning: coroutine ... was never awaited`** — you called an async function without `await` ([topic 35](#35-asyncio)).
7. **`UnicodeDecodeError`** — the bytes are not in the encoding you asked for ([topic 21](#21-strings-and-encoding)).
8. **`RecursionError`** — the base case is missing or is never reached ([topic 10](#10-functions)).

#### When you are stuck: a debugging checklist

1. Read the last line of the traceback, then the lowest line in your own code.
2. Print `type(x)` and `repr(x)`. Many bugs are a string where you expected a number, or a hidden space.
3. Make the input smaller until the bug nearly disappears. The last thing you removed is the clue.
4. Put `breakpoint()` just before the failing line and look around.
5. Check that the file you edit is the file that runs: `print(__file__)`.
6. Write a test that fails because of the bug, then fix it.

#### When to Use It & How to Approach Problems with It

1. **Facing a new task?** Write down the input, the output and the size, then look for the matching signal in the list.
2. **Which operation repeats most?** Pick the structure for it: set for membership, `deque` for a queue, `Counter` for counts.
3. **Choosing a concurrency tool?** Decide first whether the program waits or computes.
4. **Stuck on an error?** Read the last traceback line, then shrink the input until you can reproduce it in a few lines.

### Questions

1. From a log, find the top two error codes and their hours

From a log, find the two most common error codes and the hours in which they happened.

#### 1. Count and Group **One pass**

**Recognise it:** "count things" points to `Counter`, and "group things" points to `defaultdict`. One pass over the lines can do both. Take the lines as an *iterable*, so that the function works with a list in a test and with an open file in production.

```python
from collections import Counter, defaultdict

def top_errors(lines, n=2):
    counts, hours = Counter(), defaultdict(set)
    for line in lines:
        time, level, code = line.split()
        if level == "ERROR":
            counts[code] += 1
            hours[code].add(time[:2])
    return [(code, count, sorted(hours[code])) for code, count in counts.most_common(n)]

log = [
    "09:15 ERROR E42",
    "09:20 INFO E42",
    "10:01 ERROR E7",
    "11:30 ERROR E42",
    "11:31 ERROR E9",
    "11:59 ERROR E7",
    "12:05 ERROR E42",
]
print(top_errors(log))   # [('E42', 3, ['09', '11', '12']), ('E7', 2, ['10', '11'])]
```

2. Allow at most 3 calls per user in any 10 seconds.

#### 1. Sliding Window With Deques **O(1) average per call**

**Recognise it:** "in any N seconds" is a sliding window, and old entries leave from the front, so use a `deque` per user. Drop the timestamps that are too old, then check how many are left. Pass the time in as an argument, so that the test doesn't have to wait ([topic 38](#38-testing-and-debugging)). Each timestamp is added once and removed once, so the average cost per call is `O(1)`.

```python
from collections import defaultdict, deque

class RateLimiter:
    def __init__(self, limit, seconds):
        self.limit, self.seconds = limit, seconds
        self.calls = defaultdict(deque)

    def allow(self, user, now):
        window = self.calls[user]
        while window and now - window[0] >= self.seconds:
            window.popleft()              # too old: outside the window
        if len(window) >= self.limit:
            return False
        window.append(now)
        return True

limiter = RateLimiter(limit=3, seconds=10)
print([limiter.allow("mia", t) for t in (0, 1, 2, 3, 10, 11.5)])
# [True, True, True, False, True, True]
print(limiter.allow("ben", 3))   # True
```

> **Interactive animation:** `q-41-sliding-window`

3. Flatten nested settings into dotted keys

Flatten nested settings: `{"db": {"host": "x", "port": 1}}` becomes `{"db.host": "x", "db.port": 1}`.

#### 1. Recursive Generator **Handles any depth**

**Recognise it:** the data is nested to an unknown depth, so use recursion, with "the value isn't a dictionary" as the base case. A generator with `yield from` is the cleanest form, because no helper list has to be passed around ([topic 26](#26-iterators-and-generators)). Say what you do with an empty dictionary: here it simply disappears.

```python
def flatten(data, prefix=""):
    for key, value in data.items():
        name = f"{prefix}{key}"
        if isinstance(value, dict):
            yield from flatten(value, f"{name}.")
        else:
            yield name, value

settings = {"db": {"host": "x", "pool": {"max": 5}}, "debug": False}
print(dict(flatten(settings)))
# {'db.host': 'x', 'db.pool.max': 5, 'debug': False}
```

4. Retry a function with growing waits, only for temporary errors

Retry a function up to 4 times, waiting 1, 2 and 4 seconds between attempts, and only for errors that can go away.

#### 1. Backoff Retry Decorator **Original error re-raised**

**Recognise it:** extra behaviour around a call points to a decorator ([topic 27](#27-decorators)). Three details matter. Name the exceptions that may be retried, because repeating a `ValueError` only fails again. Don't sleep after the last attempt. And let the original error out at the end, so the caller sees the real reason. Real systems also add a little randomness to each wait, so that a thousand clients don't come back at the same moment.

```python
import functools
import time

def retry(*errors, attempts=4, first_wait=1.0, sleep=time.sleep):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(attempts):
                try:
                    return fn(*args, **kwargs)
                except errors:
                    if attempt == attempts - 1:
                        raise                          # out of attempts: the real error
                    sleep(first_wait * 2 ** attempt)   # 1, 2, 4 ...
        return wrapper
    return decorate

waits, results = [], iter([ConnectionError(), ConnectionError(), "ok"])

@retry(ConnectionError, sleep=waits.append)   # the test records the waits and doesn't sleep
def fetch():
    result = next(results)
    if isinstance(result, Exception):
        raise result
    return result

print(fetch(), waits)   # ok [1.0, 2.0]
```

5. Tasks depend on each other. Print them in an order that works, and detect a circle.

#### 1. Topological Sort **CycleError on circles**

**Recognise it:** "must come before" is a graph, and an order that respects it is a **topological sort**. You can write it with a queue of tasks that have no open dependencies, but the standard library already has it. `graphlib.TopologicalSorter` takes a dictionary from each task to the tasks it **needs**, and raises `CycleError` for a circle. Knowing that it exists is the real answer. In an interview, offer to write the queue version by hand.

```python
from graphlib import CycleError, TopologicalSorter

needs = {"deploy": {"test", "build"}, "test": {"build"}, "build": {"install"}}
print(list(TopologicalSorter(needs).static_order()))
# ['install', 'build', 'test', 'deploy']

try:
    list(TopologicalSorter({"a": {"b"}, "b": {"a"}}).static_order())
except CycleError as err:
    print(err.args[0])   # nodes are in a cycle
```

6. Pick a concurrency tool for resizing, fetching or chat

Which tool do you pick: resize 5,000 images, call 5,000 URLs, or keep a chat open for 5,000 users?

#### 1. Match Tool to Workload **CPU work or waiting**

1. **Resizing images** is work for the CPU. Use a `ProcessPoolExecutor`. If the image library releases the GIL while it works, as Pillow often does, threads may be enough, so measure.
2. **Calling 5,000 URLs** is waiting. Use `asyncio` with an async client and a `Semaphore`. A `ThreadPoolExecutor` with 50 threads is simpler, and fine if you only have a blocking library.
3. **5,000 open chats** are long waits that all exist at the same time. Use `asyncio`. One thread per user would work, but each thread costs memory.

The question to ask is always the same: *is the program calculating or waiting, and how many waits happen at once?* ([topic 35](#35-asyncio), [topic 36](#36-concurrency-and-gil))

<a id="42-mental-models"></a>

## 42. Mental Models & Visualisation Guide

### Theory

A good picture makes a Python problem smaller. For each kind of problem, draw one picture and find the sentence that must always be true. Where it stops being true, the bug is near.

#### Picture 1: Names and Arrows

Write names on the left, objects on the right, and one arrow per name. Use it for "why did it change?" questions. **Always true:** assignment moves an arrow; it never copies an object.

> **Diagram:** `mm-names-arrows` — b = a adds a second arrow to one list; a.copy() makes a new list. a and b → one list, both see the 3; c → its own list, a stays [1, 2].

#### Picture 2: The Numbered Buckets

Draw a row of boxes for every `dict` or `set`. The hash of a key picks the box. **Always true:** a key's hash must not change while it is stored. That is why a list cannot be a key.

#### Picture 3: The Conveyor Belt

For generators, draw stations on a belt: read → check → store. One item travels through all stations before the next one starts. **Always true:** nothing moves until the last station asks for an item.

```text
  file --line--> parse --Order--> batch --rows--> database
                                    ^ asks for the next one
```

#### Picture 4: The Stack of Plates

For recursion and tracebacks, draw each call as a plate on top of its caller. **Always true:** only the top plate runs. A function returns to the plate below it. Without a base case the stack grows until `RecursionError`, at about 1,000 calls by default.

#### Picture 5: One Lane per Task

For `asyncio` and threads, draw time from left to right and one lane per task. Mark working and waiting with different strokes. **Always true for asyncio:** only one task runs at a time, and it gives up the thread only at an `await` that has to wait.

```text
  task A: ##....##          # = working
  task B:   ##......#       . = waiting
```

#### Picture 6: The Two Edges

Draw your program as a box with data going in and out. Outside there are bytes; inside there is text. The same edge is the place to check input and to attach time zones.

> **Diagram:** `mm-text-boundary` — Text is str inside the program and bytes only at the edges. bytes b'caf\xc3\xa9' → decode → str 'café' → encode → bytes.

#### Picture 7: The Flat Line of Classes

For inheritance, write the **MRO** (method resolution order, the order in which Python searches the classes) as one line from left to right. **Always true:** the first class that has the name wins, and `super()` means "the next one in this line".

#### Picture 8: The Door That Closes Itself

For files, locks and transactions, draw a room with one door in and one door out. **Always true:** if you got in through `with`, the exit code runs, also after an exception. A killed process runs no exit code at all, so data on disk needs its own protection.

#### How a New Condition Changes the Picture

1. **The file no longer fits in memory:** the list becomes a conveyor belt.
2. **Two threads use one dictionary:** add one lane per thread, and put a door with a lock around every read-then-write.
3. **The work changes from waiting to computing:** one `asyncio` thread is not enough; draw several processes, each with its own memory.
4. **The program may run twice:** the store needs a unique id on every item.
5. **Data comes from a stranger:** draw a checkpoint on the edge, and never unpickle it.

<a id="43-tips-and-pitfalls"></a>

## 43. Tips, Heuristics & Common Pitfalls

### Theory

Short rules for daily work. The topic links lead to the explanation.

#### Rules of Thumb with Numbers

1. **Many `in` tests on the same list?** Build a `set` once: about `O(1)` per test, not `O(n)`.
2. **Taking items from the front?** Use `deque`: `popleft()` is `O(1)`, `list.pop(0)` is `O(n)`.
3. **20 to 100 blocking I/O calls?** A `ThreadPoolExecutor` is often enough.
4. **1,000 or more waits at once?** Use `asyncio`, with a `Semaphore` to limit them.
5. **Pure-Python heavy calculation?** Use processes; threads of the standard build share one GIL ([topic 36](#36-concurrency-and-gil)).
6. **Recursion deeper than about 1,000?** Rewrite it with your own stack.
7. **Network call or child program?** Always give a `timeout`.

#### Classic Mistakes and Their Repair

1. **`def f(items=[])`:** use `None`, and make the list inside ([topic 10](#10-functions)).
2. **`[[0] * 3] * 3`:** use `[[0] * 3 for _ in range(3)]`.
3. **Lambdas in a loop all see the last value:** bind it with `lambda i=i: i` ([topic 18](#18-scope-and-closures)).
4. **`x = items.sort()` gives `None`:** use `sorted(items)`.
5. **Changing a list while looping over it:** build a new list.
6. **`is` to compare values:** use `==`; keep `is` for `None`.
7. **`except:` or `except Exception: pass`:** catch the errors you expect, and log them.
8. **Money as `float`:** use whole cents or `Decimal`.
9. **`open(path)` without an encoding:** write `encoding="utf-8"`.
10. **`bool("False")` is `True`:** compare the text, for example `value.lower() == "true"`.
11. **`datetime.now()` for stored times:** use `datetime.now(timezone.utc)` ([topic 33](#33-datetime)).
12. **`time.time()` to measure a duration:** use `time.perf_counter()`.
13. **`time.sleep()` inside `async def`:** use `await asyncio.sleep()` ([topic 35](#35-asyncio)).
14. **SQL built with an f-string:** pass values with `?` placeholders.
15. **`pickle.loads` on foreign data:** use `json`.
16. **A file called `random.py` or `json.py`:** rename it; it can hide the standard module.

#### Debugging Shortcuts

1. **Read a traceback from the bottom:** the error type first, then the lowest line in your code.
2. **A value looks right but fails:** print `repr(x)` to see quotes and hidden spaces.
3. **Need to look around:** put `breakpoint()` before the failing line.
4. **Your change has no effect:** print `module.__file__` to see which file is loaded.
5. **A script hangs:** run it with `python3 -X faulthandler`, then on Linux or macOS send `kill -ABRT` to see where it is.
6. **Slow code:** run `python3 -m cProfile -s cumulative app.py` before you change anything.

#### Edge Cases to Test Every Time

1. Empty input, one item, many items.
2. Duplicates, and input that is already sorted or reversed.
3. Zero, negative numbers, very large numbers.
4. `None`, an empty string, only spaces, accents and emoji.
5. A missing file, a missing key, a wrong type.
6. The end of a month, 29 February, and the night the clocks change.
7. The same run twice, and a stop in the middle.

> **Tip**
>
> After a bug that cost you an hour, add a test for it and one line to your own list of mistakes.

<a id="44-cheat-sheet"></a>

## 44. Cheat Sheet, Templates & Where to Go Next

### Theory

- **Scope** `Topics 1–39 in one screen` <!-- great -->

#### Core Syntax & Collections

1. **Types & Checks:** `int`, `float`, `bool`, `str`, `None`, `bytes` (immutable) · `list`, `dict`, `set`, `bytearray` (mutable) · `isinstance(x, (int, float))` · `x is None`.
2. **Strings:** `s[start:stop:step]`, `s[::-1]`, `s.strip()`, `s.split(",")`, `",".join(parts)`, `f"{val:,.2f}"`, `f"{var=}"`, `s.encode("utf-8")` / `b.decode("utf-8")`.
3. **Lists & Tuples:** `a.append(x)`, `a.extend(it)`, `a.pop()`, `sorted(a, key=..., reverse=True)`, `x, *mid, y = seq`, single tuple `(42,)`.
4. **Dicts & Sets:** `d.get(k, default)`, `d.setdefault(k, [])`, `d1 | d2`, `for k, v in d.items():`, empty set `set()`, ops `a | b`, `a & b`, `a - b`, `a ^ b`.
5. **Comprehensions:** `[f(x) for x in xs if ok(x)]` · `{k: v for k, v in pairs}` · `{x for x in xs}` · lazy generator `(f(x) for x in xs)`.

#### Functions, OOP & Protocols

1. **Signatures:** `def f(pos_only, /, std, *args, kw_only=1, **kwargs):` · never `items=[]`, always `items=None`.
2. **Scope:** LEGB (`Local → Enclosing → Global → Built-in`) · `nonlocal` rebinds enclosing · capture loop vars via `lambda i=i: i`.
3. **OOP & Dataclasses:** `@dataclass(frozen=True, slots=True)` · `field(default_factory=list)` · `@property` · `@classmethod` (alt constructor) · `super()` walks `Cls.__mro__`.
4. **Dunders:** `__repr__`, `__str__`, `__eq__` + `__hash__`, `__lt__` + `@total_ordering`, `__len__`, `__getitem__`, `__iter__`/`__next__`, `__enter__`/`__exit__`, `__call__`.
5. **Decorators & Contexts:** `@functools.wraps(fn)` · `@lru_cache` / `@cached_property` · `@contextlib.contextmanager` with `try: yield finally: ...`.

#### Stdlib, Concurrency & CLI

1. **Stdlib:** `pathlib.Path`, `collections` (`Counter`, `defaultdict`, `deque`), `itertools` (`islice`, `chain`, `groupby`), `heapq` (`nsmallest`, `merge`), `bisect`, `re.compile(r"...")`, `datetime.now(timezone.utc)`, `ZoneInfo`, `logging.getLogger(__name__)`.
2. **Concurrency:** `asyncio.run(main())`, `asyncio.TaskGroup`, `await asyncio.to_thread(sync_fn)` · `ThreadPoolExecutor` (I/O) · `ProcessPoolExecutor` (CPU).
3. **CLI:** `python3 -m venv .venv` · `pip install -e ".[dev]"` · `uv sync` · `uv run pytest` · `ruff check --fix . && ruff format .` · `mypy src/` · `pytest -q` · `python3 -m cProfile -s cumtime app.py`.

#### Where to Go Next

1. [Programming Languages Catalog](../programming-languages.html) — Browse the other Python and JavaScript courses on TechToday.
2. [Official Python Documentation](https://docs.python.org/3/) — Authoritative reference for the Language Reference, Data Model (`3.3`), and Standard Library.
3. [Python Enhancement Proposals (PEPs)](https://peps.python.org/) — Read the design rationale behind PEP 8 (Style), PEP 484 (Type Hints), PEP 634 (Pattern Matching), PEP 703 (Free-Threaded CPython), PEP 750 (Template Strings), and PEP 810 (Lazy Imports).
4. [CPython Developer's Guide](https://devguide.python.org/) — Dive into CPython's C internals, bytecode compiler, memory allocator, and contribution workflow.

