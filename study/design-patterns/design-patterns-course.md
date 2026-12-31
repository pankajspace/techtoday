<!--
Source: design-patterns-course.html
Title: Design Patterns My Course | TechToday
Description: A complete Design Patterns course from Basic everyday patterns (coupling, composition, Singleton, DI, Factory Method, Builder, Adapter, Facade, Decorator, Strategy, Observer, Command, State) to Advanced depth (UML, SOLID, all 23 Gang of Four patterns, Repository and Unit of Work, functional patterns, anti-patterns, refactoring and testability) with interactive animations and runnable Python and TypeScript code.
Theme-color: #0b0d10
Stylesheets: design-patterns-study.css, ../../site-header.css
Scripts: design-patterns-diagrams.js, design-patterns-viz.js, design-patterns-study.js
-->

Navigation: [TechToday](../../index.html) · [← Design Patterns Courses](design-patterns-courses.html)

<a id="design-patterns-course"></a>

# Design Patterns

Updated on 29 Dec 2026

A design pattern is a named, reusable answer to a design problem that keeps coming back — usually when one part of the code keeps changing and you want each change to touch one place instead of twenty. Start with **Basic** (15 topics) for the core principles and the everyday patterns working engineers use every week, then continue to **Advanced** (27 topics) for UML, SOLID, the remaining thirteen Gang of Four patterns, architecture-level patterns, refactoring and testability. Each pattern has a class diagram, a short guide to when it fits, and worked questions, so try to answer before you open a solution. Press **Play** on any animation to watch the objects move. The code was run with Python 3.14 and Node.js 22, and the TypeScript passes strict type checking.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What a Design Pattern Is](#1-what-a-pattern-is)
2. [Coupling, Cohesion & Change](#2-coupling-and-cohesion)
3. [Composition, Delegation & Inheritance](#3-composition-and-delegation)
4. [Singleton](#4-singleton)
5. [Dependency Injection & Inversion of Control](#5-dependency-injection)
6. [Factory Method](#6-factory-method)
7. [Builder](#7-builder)
8. [Adapter](#8-adapter)
9. [Facade](#9-facade)
10. [Decorator](#10-decorator)
11. [Strategy](#11-strategy)
12. [Observer](#12-observer)
13. [Command](#13-command)
14. [State](#14-state)
15. [Basic Recap](#15-basic-recap)

**Advanced**

16. [Reading Class Diagrams](#16-reading-uml)
17. [SOLID I: Single Responsibility & Open/Closed](#17-srp-and-ocp)
18. [SOLID II: Liskov, Interface Segregation & Dependency Inversion](#18-lsp-isp-dip)
19. [Abstract Factory](#19-abstract-factory)
20. [Prototype](#20-prototype)
21. [Bridge](#21-bridge)
22. [Composite](#22-composite)
23. [Flyweight](#23-flyweight)
24. [Proxy](#24-proxy)
25. [Template Method](#25-template-method)
26. [Chain of Responsibility](#26-chain-of-responsibility)
27. [Iterator & Generators](#27-iterator)
28. [Mediator](#28-mediator)
29. [Memento](#29-memento)
30. [Visitor](#30-visitor)
31. [Interpreter](#31-interpreter)
32. [Null Object, Value Object & Specification](#32-small-patterns)
33. [Repository & Unit of Work](#33-repository-and-unit-of-work)
34. [Functional Patterns: When Patterns Disappear](#34-functional-patterns)
35. [Anti-Patterns & Over-Engineering](#35-anti-patterns)
36. [Refactoring Toward Patterns](#36-refactoring-to-patterns)
37. [Patterns and Testability](#37-patterns-and-testing)
38. [Case Study: The Order Notification Service](#38-case-study)
39. [How to Approach Different Kinds of Design Problems](#39-how-to-approach)
40. [Mental Models & Visualisation Guide](#40-mental-models)
41. [Tips, Heuristics & Common Pitfalls](#41-tips-and-pitfalls)
42. [Cheat Sheet, Templates & Where to Go Next](#42-cheat-sheet)
---

<a id="basic"></a>

## Basic

The fifteen topics every software engineer meets at work: coupling, composition over inheritance, Singleton, Dependency Injection, Factory Method, Builder, Adapter, Facade, Decorator, Strategy, Observer, Command and State — each with a mental model, an animation and runnable Python and TypeScript code. Stop here and you can already design clean, testable application code.

<a id="unit-1"></a>

## Unit 1 — Core Principles

What design patterns actually are, why coupling is the bill every change pays, and why composition beats deep inheritance.

<a id="1-what-a-pattern-is"></a>

## 1. What a Design Pattern Is

### Theory

- **Patterns in the GoF catalog** `23` <!-- ok -->
- **Creational** `5` <!-- good -->
- **Structural** `7` <!-- good -->
- **Behavioural** `11` <!-- good -->

> **Key idea**
>
> Every pattern in this course does the same underlying move: **it finds the part of the code that changes and puts it behind a stable interface**, so a change touches one class instead of every caller. Start with **Basic** (sections 1–15) for the fundamentals and everyday patterns, then continue to **Advanced** (sections 16–40) for formal SOLID/UML foundations, the remaining thirteen GoF patterns, architecture patterns and judgement.

A **design pattern** is a named description of a solution to a design problem that keeps coming back, written so you can apply it in many different contexts. It isn't code you can download. A library is code you call, and a framework is code that calls you, but a pattern is an *idea* that you implement again each time, adapted to the language and the problem in front of you. Two implementations of Observer can share no lines of code and still be the same pattern, because they solve the same problem in the same way: one object announces changes to others without knowing who they are.

> **Diagram:** `pattern-vs-library-framework` — A pattern is an idea you write again, not code you import. Library: your code → calls `requests.get()`. Framework: FastAPI → calls your handler. Pattern: the idea "Observer" → written once in Python and once in TypeScript, with zero shared lines.

The idea came from architecture, not software. In *A Pattern Language* (1977), the architect Christopher Alexander described 253 patterns for towns and buildings, and wrote that each one *"describes a problem which occurs over and over again in our environment, and then describes the core of the solution to that problem, in such a way that you can use this solution a million times over, without ever doing it the same way twice."* In 1994, Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides, soon nicknamed the **Gang of Four** (GoF), published *Design Patterns: Elements of Reusable Object-Oriented Software*. It catalogued 23 patterns from real object-oriented systems, gave each one a name, and organised them by purpose.

> **Analogy** 📐
>
> **Picture it — architectural blueprints**
>
> A "courtyard house" isn't a prefabricated house you buy off a truck. It's a named layout idea — rooms facing a shared open centre for light and airflow — that architects adapt to wood in Kyoto, stone in Seville, or concrete in Phoenix. Two courtyard houses share zero bricks, yet any architect recognises the pattern immediately. Software design patterns work the same way.

#### When to Use It & How to Approach Problems with It

1. **Does a change hit many callers?** Find the part that keeps changing and put it behind a stable interface.
2. **Asked to "use more patterns"?** Ask which change hurts today. Start from that pain, not from the catalog.
3. **Two diagrams look the same?** Compare intent, not shape: who swaps the object, and why.
4. **Studying a new pattern?** Learn the problem it solves first. You implement the idea again each time, fitted to your language.

<a id="1-1-anatomy"></a>

#### The anatomy of a pattern

Every GoF pattern is described with the same headings, and those headings are what make a pattern more than a code snippet. The most useful ones are *intent* and *consequences*. Intent tells you whether the pattern fits your problem. Consequences tell you what it will cost.

```text
Name            a shared word: "make it a Strategy" replaces a paragraph of explanation
Intent          the one-sentence problem it solves
Motivation      a concrete scenario where the problem hurts
Applicability   the situations where it fits, and where it doesn't
Structure       the classes and objects involved, as a diagram
Participants    the role each class plays: Context, Strategy, ConcreteStrategy ...
Consequences    what you gain and what you pay: every pattern trades something
Implementation  pitfalls and language-specific variations
Related         patterns that are often confused with it, or combined with it
```

The book sorts the patterns two ways. **Purpose** asks what the pattern is *for*. *Creational* patterns decide how objects get created. *Structural* patterns decide how objects are put together into larger structures. *Behavioural* patterns decide how objects split up work and communicate. **Scope** asks whether the relationship is fixed at compile time through inheritance (class scope), or set up at runtime between objects (object scope). Only four patterns are class-scoped, which tells you how strongly the book prefers composition.

1. **Creational** — *Class scope (inheritance):* Factory Method; *Object scope (composition):* Abstract Factory, Builder, Prototype, Singleton
2. **Structural** — *Class scope (inheritance):* Adapter (class form); *Object scope (composition):* Adapter (object form), Bridge, Composite, Decorator, Facade, Flyweight, Proxy
3. **Behavioural** — *Class scope (inheritance):* Interpreter, Template Method; *Object scope (composition):* Chain of Responsibility, Command, Iterator, Mediator, Memento, Observer, State, Strategy, Visitor

> **Diagram:** `gof-catalog-by-purpose` — The GoF catalog: 23 patterns, only 4 rely on inheritance. Creational 5 (Factory Method is class-scoped) → Structural 7 (Adapter's class form) → Behavioural 11 (Interpreter, Template Method) → every other pattern is object-scoped.

<a id="1-2-pattern-vs-other-things"></a>

#### Patterns, idioms, algorithms and architectures

1. **Idiom** — *Scale:* one language feature, a few lines; *Example:* Python's `with` block; JavaScript's `??=`; *Is it code?:* yes, language-specific
2. **Algorithm** — *Scale:* a procedure with a defined result; *Example:* binary search; Dijkstra; *Is it code?:* yes, precise steps
3. **Design pattern** — *Scale:* a few cooperating classes or functions; *Example:* Strategy; Observer; Adapter; *Is it code?:* no, a reusable design
4. **Architectural pattern** — *Scale:* a whole system or service; *Example:* layered; hexagonal; event-driven; MVC; *Is it code?:* no, a system shape

- **Strength — a shared vocabulary.** "Wrap the client in a caching proxy" is a complete design instruction to anyone who knows the words. That is the biggest benefit of patterns, and it costs nothing.
- **Strength — solutions with known trade-offs.** A pattern comes with its consequences already written down, so you can compare designs before you build either one.
- **Weakness — they invite over-use.** Knowing 23 hammers makes everything look like a nail. Code with a pattern on every line is harder to change, not easier.
- **Weakness — some patterns are workarounds for missing language features.** Several GoF patterns exist because C++ in 1994 had no first-class functions. In Python and TypeScript, they shrink to a single feature (section 34).

<a id="1-3-how-to-study-one-pattern"></a>

#### How to study one pattern

Reading 23 definitions in a row doesn't stick. Take each pattern through the same five steps, in this order:

1. **Feel the problem.** Look at the "before" code and say out loud which change would hurt.
2. **Name what varies.** Every pattern isolates one thing: an algorithm, a class name, a step, a listener, a state.
3. **Draw it.** Two to four boxes and the arrows between them. If you can't draw it from memory, you don't know it yet.
4. **State the price.** Each pattern costs some indirection. Say what a reader now has to look up.
5. **Find it in the wild.** Spot it in a library you already use. That is what makes the name stay.

> **Tip**
>
> The structure diagrams in this course use the standard notation from section 16. The short version: a **hollow triangle** points at a parent or an interface, a **diamond** sits on the object that holds the other one, and a **dashed line** is a weaker link, such as "creates" or "implements".

> **Tip**
>
> When you describe a design, **name the pattern and the roles**. "`PricingRule` is the Strategy, and `Checkout` is the Context" tells a reviewer which parts are meant to vary and which are meant to stay fixed. A class called `PricingManager` tells them nothing. Names are the cheapest documentation you'll ever write.

### Questions

1. Name the design pattern behind each of these everyday lines of code.

#### 1. Classify by Intent **Intent over syntax**

Classify each one by its **intent**, not by its syntax. **1** passes a swappable algorithm into `sort`, so it's **Strategy**. **2** returns a wrapper with the same call signature that adds caching, so it's **Decorator**; because it also decides whether the real function runs at all, it's a caching **Proxy** too. **3** walks a collection without knowing how it's stored, so it's **Iterator**. **4** registers a callback that runs when something happens, so it's **Observer**. **5** returns the same shared object for the same key every time. Python's documentation guarantees that repeated `getLogger()` calls with the same name return the same `Logger`. That's a keyed registry of shared instances, sometimes called a *Multiton*, and closely related to **Flyweight**. **6** isn't a GoF pattern at all. It's the *Execute Around* idiom, also called RAII: setup and teardown wrapped around a block of code by the language. The point of the exercise is that you already use patterns every day. Learning their names lets you talk about them, and see when a design is missing one.

```python
import functools
import logging

orders.sort(key=lambda o: o.total)                       # 1

@functools.lru_cache(maxsize=1024)                       # 2
def exchange_rate(currency: str) -> float: ...

for line in open("orders.csv"):                          # 3
    print(line)

button.bind("<Button-1>", on_click)                      # 4 (tkinter)

log = logging.getLogger("payments")                      # 5

with db.transaction():                                   # 6
    db.execute("update accounts set ...")
```

```typescript
orders.sort((a, b) => a.total - b.total);               // 1

const cachedRate = memoize(exchangeRate);               // 2

for (const line of readLines("orders.csv")) {           // 3
  console.log(line);
}

button.addEventListener("click", onClick);              // 4

const key = Symbol.for("payments");                     // 5: same symbol for the same key

{
  await using tx = await db.transaction();              // 6: TS 5.2 explicit resource management
  await tx.execute("update accounts set ...");
}
```

> **Interactive animation:** `q-1-classify-intent`

2. Same class diagram: what makes Strategy, State and Bridge differ?

Strategy, State and Bridge have almost the same class diagram. If the structure is the same, what makes them different patterns?

#### 1. Compare Intent, Not Shape **Who swaps the object**

The **intent**. A pattern is a problem plus a solution, not a shape. In all three, one object holds another behind an interface. Ask *who changes the held object, and why*. In **Strategy**, someone outside picks an algorithm. In **State**, the object replaces it itself as its lifecycle moves on. In **Bridge**, both sides are whole hierarchies that were split on purpose so each can grow. The name you choose tells the next reader which kind of change to expect, and that is the information the diagram alone can't give.

3. A teammate asks for more design patterns. What do you answer?

A teammate says "we should use more design patterns in this codebase". What do you answer?

#### 1. Start From the Pain **Cheaper change is the goal**

Ask which **change** is painful today. "More patterns" isn't a goal; cheaper change is. If the answer is concrete, such as "every new payment provider touches nine files", then a pattern is a reasonable tool, and you can say which one. If there's no concrete pain, adding patterns only adds indirection. A good team rule is: name the change you want to make cheap, show the last two times it was expensive, and then choose the smallest design that fixes it, which is often a function.

<a id="2-coupling-and-cohesion"></a>

## 2. Coupling, Cohesion & Change

### Theory

- **Goal for coupling** `low, and explicit` <!-- great -->
- **Goal for cohesion** `high: one reason to change` <!-- great -->
- **Worst coupling** `shared mutable globals` <!-- bad -->
- **Duplication vs wrong abstraction** `duplication is cheaper` <!-- ok -->

**Coupling** measures how much one module depends on another: how much it has to know, and how likely a change in one is to force a change in the other. **Cohesion** measures how strongly the parts *inside* a module belong together. The two were described in the 1970s by Larry Constantine and Ed Yourdon in their work on *structured design*, long before objects were common. Their ideas still explain why patterns exist. A system is easy to change when each module has a single, clear job (high cohesion) and depends on others only through small, stable interfaces (low coupling). Every pattern in this course moves code towards that shape, along some particular axis.

> **Analogy** 🔌
>
> **Picture it — the wall socket**
>
> Your laptop doesn't care which power station made the electricity. It depends on the shape of the socket, which is a standard interface. The power company can replace a coal plant with a wind farm and nobody rewires their house. Wiring the laptop straight into the generator would work fine, right up until the first time anything changed.

> **Diagram:** `change-firewall` — An interface is a firewall for change: moving from Stripe to Adyen. Wired to the vendor: `OrderService`, `RefundService`, `InvoiceJob`, `Renewals` → `StripeClient` becomes `AdyenClient` → 4 files edited. Behind an interface: the same 4 callers → `PaymentGateway.charge()` ← `AdyenGateway` → 1 new file and 1 line in `main()`.

> **Interactive animation:** `change-ripple` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Does one change force edits elsewhere?** Name what one module knows about the other, then shrink that knowledge.
2. **A function keeps gaining flags?** It has more than one job. Split it into one function per job and compose them.
3. **A long chain like `order.customer.address`?** Ask the nearest object for the answer instead of digging through it.
4. **Added an event bus?** Check what both sides still share. The message shape is a contract, so they are not fully decoupled.

<a id="2-1-kinds-of-coupling"></a>

#### Kinds of coupling, from worst to best

Not all coupling is equal. The classic list orders it by how much one module knows about another's internals. The first rows are the ones patterns help remove.

1. **Content** — *What it looks like:* one module reaches into another's private fields; *Why it hurts:* any internal change breaks the other module; *Typical fix:* encapsulate; expose a method
2. **Common (global)** — *What it looks like:* modules share a global or a singleton; *Why it hurts:* anyone can change it; tests leak state; *Typical fix:* dependency injection (section 5)
3. **Control** — *What it looks like:* a caller passes a flag that selects behaviour; *Why it hurts:* the caller must know the callee's internal branches; *Typical fix:* split the function, or use Strategy
4. **Stamp** — *What it looks like:* passing a whole record when two fields are needed; *Why it hurts:* changes to unused fields still ripple; *Typical fix:* pass only what's needed
5. **Data** — *What it looks like:* passing plain values through parameters; *Why it hurts:* minimal: this is the goal
6. **Message** — *What it looks like:* sending messages or events to an interface; *Why it hurts:* the lowest coupling: no shared types beyond the message; *Typical fix:* Observer, Command, queues

> **Diagram:** `coupling-ladder` — Six kinds of coupling: the less a caller knows, the safer the change. Worst to best: `cart._items.append(x)` (content) → `CONFIG["tax"] = 0.2` (common) → `save(order, fast=True)` (control) → `ship_cost(order)` (stamp) → `ship_cost(weight, zip)` (data) → `emit("order.paid")` (message).

A finer-grained vocabulary is **connascence**, from Meilir Page-Jones. Two pieces of code are *connascent* if changing one requires changing the other. The weak forms are static and easy to spot: agreeing on a *name*, a *type*, or the *meaning* of a value (is `status = 3` "shipped"?), or the *position* of arguments. The strong forms are dynamic and only show up at runtime: the *order* in which calls must happen, their *timing*, and *identity* (two parts of the code must hold the very same object). The rule of thumb is to turn strong connascence into weaker forms, and to keep any strong connascence inside a single module. Patterns do exactly that. A Builder turns positional arguments into names. A State class turns "call these in the right order" into "only legal calls exist".

<a id="2-2-kinds-of-cohesion"></a>

#### Cohesion

The worst kind of cohesion is *coincidental*: a `utils.py` whose functions share nothing but a file. Next comes *logical* cohesion, where things are grouped because they're the same kind of thing, such as "all the validators". Then *temporal* cohesion, where things happen at the same time, like everything in `on_startup()`. The best kind is **functional** cohesion: every part of the module contributes to one well-defined job. A practical test is to describe the module in one sentence without using "and". "Calculates shipping cost" passes. "Validates the order and sends the email and updates stock" doesn't.

> **Diagram:** `cohesion-one-job` — High cohesion: each change request lands in one small module. Low cohesion: new tax rule, new email text and new warehouse → all edit `OrderManager`. High cohesion: new tax rule → `OrderValidator`, new email text → `ReceiptMailer`, new warehouse → `StockUpdater`.

- **Strength — change stays local.** Low coupling and high cohesion together put a limit on how far one change can spread. That limit is what makes a large codebase possible to work in.
- **Strength — modules can be understood alone.** You can read a cohesive module with explicit dependencies without opening five other files.
- **Weakness — decoupling has a price.** Every interface adds a layer of indirection. Coupling isn't evil. *Unnecessary* coupling across a line that changes often is.
- **Weakness — removing duplication can add coupling.** Merging two similar functions that change for different reasons couples them. When one requirement changes, the shared function grows a flag.

> **Warning**
>
> **Don't deduplicate code that changes for different reasons.** Two functions that look the same today but serve different business rules aren't duplicates. They're coincidentally similar. Merge them, and the first divergent requirement adds a flag, which brings back control coupling. Sandi Metz put it well: *"duplication is far cheaper than the wrong abstraction."* Wait until you've seen the same change needed in several places before you extract the shared part.

### Questions

1. Fix an `export` function with a growing list of flags

A function `export(rows, fmt, compress=False, legacy_dates=False)` has eleven call sites, each passing a different mix of flags. What's wrong with it, and how would you fix it?

#### 1. From Flags to Composition **One job per function**

It's **control coupling**. Every caller has to know the function's internal decision tree to choose the right flags. Every new requirement adds another flag, and the number of combinations to test doubles each time. The function also has low cohesion: date formatting, serialisation and compression are three jobs that change for three different reasons. The fix is to split it into small functions that each do one job, and let callers *compose* them. The callers already know what they want, so they might as well say it directly. If formats must be chosen at runtime, say from a config file, a registry of serialiser functions (a Strategy) replaces the `fmt` string. Notice that the new code has *more* functions but *less* coupling, because no caller depends on a branch it doesn't use.

```python
import csv
import gzip
import io
import json
from datetime import date

# Before: every caller drives the internal branches with flags.
def export(rows, fmt="csv", compress=False, legacy_dates=False):
    if legacy_dates:
        rows = [{**r, "date": r["date"].strftime("%d/%m/%Y")} for r in rows]
    if fmt == "csv":
        data = to_csv(rows)
    elif fmt == "json":
        data = to_json(rows)
    else:
        raise ValueError(f"unknown format {fmt!r}")
    return gzip.compress(data) if compress else data

# After: one job per function. Callers compose exactly what they need.
def legacy_dates(rows: list[dict]) -> list[dict]:
    return [{**r, "date": r["date"].strftime("%d/%m/%Y")} for r in rows]

def to_csv(rows: list[dict]) -> bytes:
    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
    return buffer.getvalue().encode()

def to_json(rows: list[dict]) -> bytes:
    return json.dumps(rows, default=str).encode()

SERIALISERS = {"csv": to_csv, "json": to_json}  # only where the choice is runtime data

rows = [{"id": 1, "date": date(2026, 3, 1), "total": 42}]
nightly = gzip.compress(to_csv(legacy_dates(rows)))   # the old export(rows, "csv", True, True)
api_body = SERIALISERS["json"](rows)                  # the old export(rows, "json")
```

```typescript
import { gzipSync } from "node:zlib";

type Row = Record<string, unknown> & { date: Date };

// Before: every caller drives the internal branches with flags.
export function exportRows(rows: Row[], fmt = "csv", compress = false, legacyDates = false): Uint8Array {
  const out = legacyDates ? rows.map((r) => ({ ...r, date: r.date.toLocaleDateString("en-GB") })) : rows;
  const data = fmt === "csv" ? toCsv(out) : fmt === "json" ? toJson(out) : fail(fmt);
  return compress ? gzipSync(data) : data;
}

// After: one job per function. Callers compose exactly what they need.
const legacyDatesOf = (rows: Row[]) => rows.map((r) => ({ ...r, date: r.date.toLocaleDateString("en-GB") }));

function toCsv(rows: Record<string, unknown>[]): Uint8Array {
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => `"${String(v).replaceAll('"', '""')}"`;
  const lines = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))];
  return new TextEncoder().encode(lines.join("\n"));
}

const toJson = (rows: unknown[]) => new TextEncoder().encode(JSON.stringify(rows));

function fail(fmt: string): never {
  throw new Error(`unknown format ${fmt}`);
}

export const SERIALISERS: Record<string, (rows: Record<string, unknown>[]) => Uint8Array> = {
  csv: toCsv,
  json: toJson,
};

const rows: Row[] = [{ id: 1, date: new Date("2026-03-01"), total: 42 }];
const nightly = gzipSync(toCsv(legacyDatesOf(rows))); // the old exportRows(rows, "csv", true, true)
const apiBody = SERIALISERS.json(rows); // the old exportRows(rows, "json")
```

2. What is wrong with `order.customer.address.country.vat_rate`, and how do you fix it?

#### 1. Ask, Don't Dig **Knows four classes**

This line knows the shape of **four** classes. Rename a field in `Address`, or let a customer have two addresses, and this line breaks along with every other line like it. The guideline is called the **Law of Demeter**: talk to your direct collaborators, not to their insides. The fix is to ask the nearest object for what you actually want, and let each object answer with its own knowledge. Don't take it too literally. Chains over plain data, or fluent chains that return the same kind of object, are fine.

```python
from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class Address:
    country: str

@dataclass(frozen=True)
class Customer:
    address: Address

    def tax_country(self) -> str:  # hides where the country is stored
        return self.address.country

VAT = {"DE": Decimal("0.19"), "FR": Decimal("0.20")}

@dataclass(frozen=True)
class Order:
    customer: Customer
    net: Decimal

    def total(self) -> Decimal:  # callers ask for the total, not for the parts
        rate = VAT.get(self.customer.tax_country(), Decimal("0"))
        return (self.net * (1 + rate)).quantize(Decimal("0.01"))

print(Order(Customer(Address("DE")), Decimal("100")).total())  # 119.00
```

```typescript
class Address {
  constructor(readonly country: string) {}
}

class Customer {
  constructor(private readonly address: Address) {}

  // Hides where the country is stored.
  taxCountry(): string {
    return this.address.country;
  }
}

const VAT_PERCENT: Record<string, number> = { DE: 19, FR: 20 };

class Order {
  constructor(private readonly customer: Customer, private readonly netCents: number) {}

  // Callers ask for the total, not for the parts.
  totalCents(): number {
    const percent = VAT_PERCENT[this.customer.taxCountry()] ?? 0;
    return Math.round((this.netCents * (100 + percent)) / 100);
  }
}

console.log(new Order(new Customer(new Address("DE")), 10_000).totalCents()); // 11900
```

> **Interactive animation:** `q-2-ask-dont-dig`

3. Is a team using an event bus now "fully decoupled"?

A team replaces direct calls between services with an event bus and says they are now "fully decoupled". Are they?

#### 1. Find the Shared Contract **Not fully decoupled**

No. They removed one kind of coupling and kept another. The publisher no longer knows *who* reacts or *when*, which is a real gain. But both sides still share the **event's name, fields and meaning**. Rename `total_cents`, or change it from net to gross, and every consumer breaks, now without a compiler error. The flow also becomes harder to follow, because no line of code says "and then the invoice is created". So treat events as a public contract: give them a schema and a version, add fields instead of changing them, and document who listens.

<a id="3-composition-and-delegation"></a>

## 3. Composition, Delegation & Inheritance

### Theory

- **Inheritance couples you to** `the parent's internals` <!-- bad -->
- **Composition couples you to** `the collaborator's interface` <!-- great -->
- **Delegation costs** `one forwarding method each` <!-- ok -->
- **Python method resolution order** `C3 linearisation` <!-- ok -->

Inheritance does two jobs at once, and most of its problems come from mixing them up. **Interface inheritance** (subtyping) says "this class can be used wherever the parent is expected", which is LSP's territory. **Implementation inheritance** says "reuse the parent's code". Interface inheritance is a promise. Implementation inheritance is a dependency on the parent's *internals*: which methods call which, in what order, and which fields they touch. None of that is part of any documented contract. Composition gets reuse without that dependency. The new class *holds* an instance of the other and **delegates** to it, so it depends only on the other class's public interface.

> **Analogy** 🧱
>
> **Picture it — a carved statue versus LEGO**
>
> A carved statue of a knight on a horse is one solid piece. If you want the knight on foot, you carve a new statue. A LEGO knight and a LEGO horse clip together, so you can swap the horse for a dragon without touching the knight. Inheritance carves the combination into the type. Composition clips the parts together when the object is built.

> **Diagram:** `inheritance-multiplies-bars` — Two axes of change: inheritance multiplies classes, composition adds them. 2 x 2 → 4 vs 4 · 3 x 3 → 9 vs 6 · 4 x 4 → 16 vs 8 · 5 x 5 → 25 vs 10.

> **Interactive animation:** `class-explosion` (variant `inheritance`) — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Want to reuse another class's code?** Hold an instance and delegate to it. You then depend only on its public interface.
2. **Reaching for inheritance?** Use it when the child can stand wherever the parent is expected, with a shallow tree and planned hooks.
3. **Two features vary on their own?** Compose the parts instead of carving each combination into a subclass.
4. **Mixins override the same method?** Print the method resolution order and read which one runs first.

<a id="3-1-fragile-base-class"></a>

#### The fragile base class problem

Joshua Bloch made the classic example famous in *Effective Java*: a set that counts how many items were ever added. Override both `add` and `add_all` to count, and the count comes out double. The parent's `add_all` happens to call `add` internally, so each item is counted twice. The subclass is correct only for one particular version of the parent's private implementation. If the parent's author later changes `add_all` to append directly, which is a harmless optimisation from the parent's point of view, the subclass breaks the other way. A base class is **fragile** when you can't safely change its implementation without reading every subclass.

> **Diagram:** `fragile-base-double-count` — Fragile base class: `add_all` of 3 items counts 6 by inheriting, 3 by wrapping. Inheritance: `added += 3` → `super().add_all(items)` → the parent calls `self.add(item)` 3 times → our `add()` runs again → `added = 6`. Composition: `added += 3` → `inner.add_all(items)` → the inner object's own `add()` → `added = 3`.

**The fragile base class, and the composition fix**

```python
class Collection:
    def __init__(self) -> None:
        self._items: list = []

    def add(self, item) -> None:
        self._items.append(item)

    def add_all(self, items) -> None:
        for item in items:
            self.add(item)  # an implementation detail...

    def __len__(self) -> int:
        return len(self._items)

class CountingCollection(Collection):  # inheritance: depends on that detail
    def __init__(self) -> None:
        super().__init__()
        self.added = 0

    def add(self, item) -> None:
        self.added += 1
        super().add(item)

    def add_all(self, items) -> None:
        items = list(items)
        self.added += len(items)
        super().add_all(items)  # ...which calls our add() again

broken = CountingCollection()
broken.add_all(["a", "b", "c"])
print(broken.added)  # 6, not 3

class CountingWrapper:  # composition: depends only on the public interface
    def __init__(self, inner: Collection) -> None:
        self._inner = inner
        self.added = 0

    def add(self, item) -> None:
        self.added += 1
        self._inner.add(item)

    def add_all(self, items) -> None:
        items = list(items)
        self.added += len(items)
        self._inner.add_all(items)  # the inner add() is the inner object's business

    def __len__(self) -> int:
        return len(self._inner)

fixed = CountingWrapper(Collection())
fixed.add_all(["a", "b", "c"])
print(fixed.added)  # 3, whatever Collection.add_all does inside
```

```typescript
class Collection<T> {
  protected items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  addAll(items: Iterable<T>): void {
    for (const item of items) this.add(item); // an implementation detail...
  }

  get size(): number {
    return this.items.length;
  }
}

class CountingCollection<T> extends Collection<T> {
  // Inheritance: depends on that detail.
  added = 0;

  override add(item: T): void {
    this.added++;
    super.add(item);
  }

  override addAll(items: Iterable<T>): void {
    const list = [...items];
    this.added += list.length;
    super.addAll(list); // ...which calls our add() again
  }
}

const broken = new CountingCollection<string>();
broken.addAll(["a", "b", "c"]);
console.log(broken.added); // 6, not 3

class CountingWrapper<T> {
  // Composition: depends only on the public interface.
  added = 0;

  constructor(private readonly inner: Collection<T>) {}

  add(item: T): void {
    this.added++;
    this.inner.add(item);
  }

  addAll(items: Iterable<T>): void {
    const list = [...items];
    this.added += list.length;
    this.inner.addAll(list); // the inner add() is the inner object's business
  }

  get size(): number {
    return this.inner.size;
  }
}

const fixed = new CountingWrapper(new Collection<string>());
fixed.addAll(["a", "b", "c"]);
console.log(fixed.added); // 3, whatever Collection.addAll does inside
```

<a id="3-2-mixins-and-multiple-inheritance"></a>

#### Mixins and multiple inheritance

Python supports multiple inheritance and resolves method lookups using the **C3 linearisation**, which you can inspect as `Class.__mro__`. `super()` follows that order, not "the parent", which is what makes cooperative *mixins* work: small classes that each add one capability, like `JsonMixin` or `TimestampMixin`, combined into one class. TypeScript classes have single inheritance only. The usual mixin technique there is a function that takes a class and returns a subclass of it, `const Timestamped = <B extends Ctor>(Base: B) => class extends Base { ... }`. Mixins are still inheritance, so the fragile-base-class risk still applies. Keep them small, stateless where possible, and independent of each other.

> **Diagram:** `mro-super-next-in-line` — super() means the next class in the MRO, not "my parent". `Invoice().save()` on `class Invoice(Validated, Audited, Model)` → first `save()` in the MRO is `Validated` → `super().save()` lands on `Audited` (not on `object`, Validated's only parent) → `super().save()` lands on `Model` → the lists come back as `["write row"]` → `["audit", "write row"]` → `["validate", "audit", "write row"]`.

- **Strength — composition depends only on interfaces.** The wrapped class can change its internals freely, and the wrapper can't tell.
- **Strength — composition works at runtime.** Delegates can be swapped per instance, and the same delegate can be shared by several wrappers.
- **Weakness — delegation means forwarding code.** Every method you want to expose needs a one-line forwarder. In TypeScript there's no shortcut. In Python, `__getattr__` can forward automatically, with a catch (see below).
- **Weakness — inheritance is sometimes simply right.** A framework base class *designed* for extension, with documented hooks, is the cheapest correct design. Fighting it with composition only adds code.

> **Warning**
>
> Python's `__getattr__` looks like free delegation: define it to return `getattr(self._inner, name)` and every method is forwarded. **It doesn't forward special methods.** `len(wrapper)`, `for x in wrapper`, `wrapper == other` and `wrapper[0]` look up `__len__`, `__iter__`, `__eq__` and `__getitem__` on the *type*, skipping `__getattr__` entirely. So the wrapper quietly isn't a collection any more. Either define the dunder methods you need explicitly, or subclass a base like `collections.UserList` that already does.

### Questions

1. When is inheritance the right choice?

When is inheritance the right choice? Give concrete criteria, and show a base class that is designed to be extended.

#### 1. Inheritance Done on Purpose **Shallow, designed hooks**

Use inheritance when **all** of these hold. **One:** the subclass really *is* a kind of the parent in every context, and LSP holds, so it can be used anywhere the parent can. **Two:** the parent is **designed for extension**. Its author decided which methods subclasses may override (the *hooks*), documented when they're called, and doesn't call overridable methods in surprising places. **Three:** the hierarchy stays **shallow**, one or two levels deep. **Four:** you need polymorphism *and* shared behaviour together, which an interface alone can't give you. Exception hierarchies satisfy all four. So do framework classes like `unittest.TestCase` and HTTP handler base classes. A base designed for extension usually looks like a Template Method (section 25): one public method that subclasses don't override, which calls protected hooks that they do.

```python
from abc import ABC, abstractmethod
from typing import final

class PaymentError(Exception):  # exception hierarchies: the classic good case
    """Base for every payment failure; callers can catch this one type."""

class CardDeclined(PaymentError):
    def __init__(self, reason: str) -> None:
        super().__init__(f"card declined: {reason}")
        self.reason = reason

class ProviderUnavailable(PaymentError):
    retryable = True

class Importer(ABC):
    """Designed for extension: one fixed algorithm, documented hooks."""

    @final  # type checkers reject overrides of the template itself
    def run(self, raw: bytes) -> int:
        rows = self.parse(raw)          # required hook
        rows = [r for r in rows if self.keep(r)]
        for row in rows:
            self.save(row)              # required hook
        self.after_import(len(rows))    # optional hook
        return len(rows)

    @abstractmethod
    def parse(self, raw: bytes) -> list[dict]: ...

    @abstractmethod
    def save(self, row: dict) -> None: ...

    def keep(self, row: dict) -> bool:  # optional hook with a safe default
        return True

    def after_import(self, count: int) -> None:  # optional hook, does nothing by default
        pass
```

```typescript
export class PaymentError extends Error {
  // Exception hierarchies: the classic good case.
  override name = "PaymentError";
}

export class CardDeclined extends PaymentError {
  override name = "CardDeclined";
  constructor(readonly reason: string) {
    super(`card declined: ${reason}`);
  }
}

export class ProviderUnavailable extends PaymentError {
  override name = "ProviderUnavailable";
  readonly retryable = true;
}

export abstract class Importer {
  // Designed for extension: one fixed algorithm, documented hooks.
  // TypeScript has no `final`; the convention is not to override run().
  run(raw: Uint8Array): number {
    const rows = this.parse(raw).filter((r) => this.keep(r)); // required hook, optional hook
    for (const row of rows) this.save(row); // required hook
    this.afterImport(rows.length); // optional hook
    return rows.length;
  }

  protected abstract parse(raw: Uint8Array): Record<string, unknown>[];
  protected abstract save(row: Record<string, unknown>): void;

  protected keep(_row: Record<string, unknown>): boolean {
    return true; // optional hook with a safe default
  }

  protected afterImport(_count: number): void {
    // optional hook, does nothing by default
  }
}
```

2. A `Stack` inherits from `list`. What is wrong?

A `Stack` class inherits from the built-in list so it gets storage for free. What is wrong, and what does the composed version look like?

#### 1. Hold the List **Only stack operations**

A stack promises one thing: last in, first out. By inheriting from a list it also **publishes** `insert`, `sort`, indexing and everything else, so any caller can break that promise. That's inheritance used for convenience, not because a stack *is* a list. With composition the list becomes a private detail. The class exposes only the operations a stack should have, and you can change the storage later without touching a caller.

```python
class LeakyStack(list):
    def push(self, item):
        self.append(item)

leaky = LeakyStack()
leaky.push("a")
leaky.push("b")
leaky.insert(0, "oops")  # allowed, and it breaks the stack's promise
print(leaky)             # ['oops', 'a', 'b']

class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

    def __len__(self) -> int:
        return len(self._items)

stack = Stack[str]()
stack.push("a")
stack.push("b")
print(stack.pop(), len(stack))    # b 1
print(hasattr(stack, "insert"))   # False
```

```typescript
class LeakyStack<T> extends Array<T> {}

const leaky = new LeakyStack<string>();
leaky.push("a", "b");
leaky.unshift("oops"); // allowed, and it breaks the stack's promise
console.log(leaky.join(",")); // oops,a,b

class Stack<T> {
  readonly #items: T[] = [];

  push(item: T): void {
    this.#items.push(item);
  }

  pop(): T | undefined {
    return this.#items.pop();
  }

  get size(): number {
    return this.#items.length;
  }
}

const stack = new Stack<string>();
stack.push("a");
stack.push("b");
console.log(stack.pop(), stack.size); // b 1
console.log("unshift" in stack); // false
```

3. Two mixins override `save()`. In what order do they run?

Two mixins both override `save()`. In what order do they run, and how do you find out without guessing?

#### 1. Print the Order **Read the MRO**

In Python the order is the class's **MRO**, which you can print with `__mro__`. Each mixin calls `super().save()`, and `super()` means "the next class in that list", not "my parent". So the first mixin written in the class header is the outermost layer. In TypeScript a mixin is a function that returns a subclass, so the order is simply the nesting of the calls, and the outermost call runs first. In both languages the order is visible in **one line** of code. That line is where a reader should look first.

```python
class Model:
    def save(self) -> list[str]:
        return ["write row"]

class Validated:
    def save(self) -> list[str]:
        return ["validate", *super().save()]

class Audited:
    def save(self) -> list[str]:
        return ["audit", *super().save()]

class Invoice(Validated, Audited, Model):
    pass

print([c.__name__ for c in Invoice.__mro__])  # ['Invoice', 'Validated', 'Audited', 'Model', 'object']
print(Invoice().save())                       # ['validate', 'audit', 'write row']
```

```typescript
class Model {
  save(): string[] {
    return ["write row"];
  }
}

type Ctor<T> = new (...args: any[]) => T;

const Validated = <B extends Ctor<Model>>(Base: B) =>
  class extends Base {
    save(): string[] {
      return ["validate", ...super.save()];
    }
  };

const Audited = <B extends Ctor<Model>>(Base: B) =>
  class extends Base {
    save(): string[] {
      return ["audit", ...super.save()];
    }
  };

class Invoice extends Validated(Audited(Model)) {}

console.log(new Invoice().save().join(" > ")); // validate > audit > write row
```

> **Interactive animation:** `q-3-mixin-mro`

<a id="unit-2"></a>

## Unit 2 — Everyday Creational Patterns

The four object-creation tools you meet every week: Singleton, Dependency Injection, Factory Method and Builder.

<a id="4-singleton"></a>

## 4. Singleton

### Theory

- **Instances per process** `exactly one` <!-- ok -->
- **Python's built-in singleton** `the module` <!-- good -->
- **Thread-safe lazy creation needs** `a lock, checked twice` <!-- ok -->
- **The real cost** `hidden global state` <!-- bad -->

**Intent:** *ensure a class only has one instance, and provide a global point of access to it.* That sentence contains two separate promises, and they deserve separate verdicts. **One instance** is often a legitimate requirement: one connection pool, one in-memory cache, one loaded machine-learning model. **A global point of access** is the part that causes the damage. Every function that calls `Thing.instance()` has a dependency you can't see in its signature, can't swap in a test, and can't reason about locally. Section 5 shows how to keep the first promise without the second. This section covers how to implement Singleton correctly when you do need it, which mostly means being careful about **lazy creation** and **concurrency**.

> **Analogy** 🏨
>
> **Picture it — the lobby safe**
>
> A singleton is one shared safe in the hotel lobby. Everyone knows where it is and anyone can open it, so when something goes missing you can't tell who touched it. There is only one safe, which sounds tidy — right until two guests try to use it at the same time during a test.

> **Interactive animation:** `singleton-vs-di` (variant `singleton`) — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Do you need exactly one instance?** A connection pool or a loaded model is a fair case. In Python, a module-level object is enough.
2. **Tempted by global access?** Pass the object in instead, as in [topic 5](#5-dependency-injection).
3. **Creating it lazily?** Guard the race: take a lock, or cache the in-flight creation.
4. **Does the object hold data about the current user?** Do not share it as one instance.

<a id="4-1-implementations"></a>

#### Six ways to get one instance

1. **Module-level object** — *Language:* Python, TS/JS; *Lazy?:* no, created on first import; *Notes:* The simplest and most idiomatic. Import caching guarantees one module object
2. **`instance()` class method** — *Language:* both; *Lazy?:* yes; *Notes:* Needs a lock for thread-safe lazy creation in Python
3. **`__new__` returning a cached instance** — *Language:* Python; *Lazy?:* yes; *Notes:* `__init__` still runs on every call, which surprises people
4. **Metaclass with an instance cache** — *Language:* Python; *Lazy?:* yes; *Notes:* Works for many classes at once, but it's heavy machinery for the job
5. **`@functools.cache` on a getter** — *Language:* Python; *Lazy?:* yes; *Notes:* Thread-safe cache, but the getter can run twice under a race
6. **Borg (shared `__dict__`)** — *Language:* Python; *Notes:* Many instances that share one state. Same globals problem, more confusing

The `functools.cache` row is worth a closer look. The Python documentation says the cache stays consistent under concurrent use, but *the wrapped function may be called more than once* if a second thread calls it before the first call has finished and been cached. For a function that opens a connection pool, "more than once" means two pools. When creation must happen exactly once, use an explicit lock.

> **Diagram:** `double-checked-lock` — Double-checked locking: the second check stops Thread B building another `Settings`. Thread A: is None? yes → takes the lock → re-check: still None → creates `Settings #1` → releases the lock. Thread B: is None? yes → waits for the lock → gets the lock → re-check: set, so skip → both threads return `Settings #1`.

**Singleton — thread-safe lazy creation, and the async version**

```python
import os
import threading
from typing import ClassVar

def load_settings() -> dict[str, str]:
    return {"region": os.environ.get("REGION", "eu-west-1")}

class Settings:
    _instance: ClassVar["Settings | None"] = None
    _lock: ClassVar[threading.Lock] = threading.Lock()

    def __init__(self, values: dict[str, str]) -> None:
        self.values = values

    @classmethod
    def instance(cls) -> "Settings":
        if cls._instance is None:  # fast path: no lock once created
            with cls._lock:
                if cls._instance is None:  # re-check: another thread may have won the race
                    cls._instance = cls(load_settings())
        return cls._instance

    @classmethod
    def reset_for_tests(cls) -> None:
        with cls._lock:
            cls._instance = None

# The idiomatic alternative: the module itself is the singleton.
# settings.py
#     values = load_settings()          # runs once, on first import
# anywhere.py
#     from settings import values
```

```typescript
function loadSettings(): Record<string, string> {
  return { region: process.env.REGION ?? "eu-west-1" };
}

export class Settings {
  private static instance?: Settings;

  private constructor(readonly values: Readonly<Record<string, string>>) {}

  static get(): Settings {
    // JavaScript runs one thread per isolate, so synchronous creation can't race.
    return (Settings.instance ??= new Settings(Object.freeze(loadSettings())));
  }

  static resetForTests(): void {
    Settings.instance = undefined;
  }
}

// The idiomatic alternative: the module itself is the singleton.
// settings.ts
//   export const values = Object.freeze(loadSettings());   // runs once, on first import
```

- **Strength — one instance of something expensive.** Pools, caches and loaded models really should exist once, and Singleton guarantees it.
- **Strength — lazy creation.** Nothing is built until the first caller asks, which keeps startup fast for programs that may never need it.
- **Weakness — hidden dependencies.** A function's signature no longer tells you what it uses, so neither readers nor tests can see it.
- **Weakness — shared mutable state across tests.** State leaks from one test to the next, and the suite can't safely run in parallel. Hence the `reset_for_tests` methods every singleton eventually grows.

> **Tip**
>
> **Migrating a codebase off `get_instance()` without a big-bang rewrite (three safe PRs):** **Step 1:** add an optional constructor parameter (`db: Database | None = None`) that defaults to `Database.get_instance()`. Production stays identical while tests can already pass a fake. **Step 2:** construct the single real `Database` once in your composition root (`main()` / `create_app()`) and pass it explicitly down the graph. **Step 3:** once no caller relies on the default, make the parameter required and delete `get_instance()`. There is still one instance — it is just passed explicitly instead of looked up globally.

> **Diagram:** `module-loaded-twice` — One file, two module objects: each gets its own "single" instance. `app/config.py` → `python app/config.py` → module `__main__` → `values #1`. The same file → `import app.config` → module `app.config` → `load_settings()` runs again → `values #2`.

<a id="4-2-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `singleton` — Both clients reach the same object through a global access point. That hidden dashed arrow is the cost. *(Drawn by the page script in the HTML version.)*

1. **Use it when** the program must share one expensive resource: a connection pool, a loaded model, a metrics registry.
2. **Prefer** creating that one object in `main()` and passing it down. You still have one instance, without the global access.
3. **Skip it when** "there is only one *today*". One tenant, one region or one database tends to become two.
4. **Skip it when** the object holds per-user or per-request data. Shared state plus concurrency means one user sees another user's data.
5. **You have already used it in** Python modules, `logging.getLogger()`, and the `window` object in a browser.

> **Warning**
>
> **"One instance" really means "one per module object", and a program can load the same module twice.** In Node, two versions of a package in `node_modules`, or a package bundled twice, each get their own module-level singleton, so "the" event bus or registry quietly splits in two. In Python, running `python app/config.py` loads that file as `__main__`, and a later `import app.config` loads it *again* under its real name. The same thing happens if the file is reachable as both `config` and `app.config` through `sys.path`. If identity matters, put the singleton in a module that is never run as a script, and check for duplicate packages with `npm ls <pkg>`.

### Questions

1. Build a lazy database client singleton without a race

Implement a lazily initialised singleton database client in an async TypeScript service, where the first request triggers the connection. What race condition do most implementations have, and how do you fix it?

#### 1. Cache the In-Flight Creation **Store the promise**

The naive version checks `if (!client) client = await connect()`. JavaScript has no threads here, but it does have **interleaving at every `await`**. Two requests arrive together. Both see `client` as undefined, both call `connect()`, and both `await`. Now there are two connection pools, and one of them is never closed. The fix is to **cache the promise, not the result**. The first caller stores the pending `connect()` promise, and every later caller, including ones that arrive while it's still connecting, awaits *the same promise*. If the connection attempt fails, clear the cached promise so the next caller can retry, instead of every future caller inheriting the same rejection forever. Python's `asyncio` has the same race, and the same fix: share one task, or hold an `asyncio.Lock` while creating.

```python
import asyncio

class Database:
    @classmethod
    async def connect(cls, url: str) -> "Database":
        await asyncio.sleep(0.1)  # stands in for the real handshake
        return cls()

_db_task: asyncio.Task | None = None

async def get_db(url: str) -> Database:
    global _db_task
    if _db_task is None:
        _db_task = asyncio.ensure_future(Database.connect(url))  # share the in-flight attempt
    try:
        return await _db_task
    except Exception:
        _db_task = None  # a failed attempt must not be cached forever
        raise

async def main() -> None:
    a, b = await asyncio.gather(get_db("postgres://..."), get_db("postgres://..."))
    assert a is b  # both callers got the one connection

asyncio.run(main())
```

```typescript
class Database {
  static async connect(url: string): Promise<Database> {
    await new Promise((resolve) => setTimeout(resolve, 100)); // stands in for the real handshake
    return new Database();
  }
}

let dbPromise: Promise<Database> | undefined;

export function getDb(url: string): Promise<Database> {
  // Cache the promise, not the result: callers that arrive mid-connect share it.
  dbPromise ??= Database.connect(url).catch((err) => {
    dbPromise = undefined; // a failed attempt must not be cached forever
    throw err;
  });
  return dbPromise;
}

const [a, b] = await Promise.all([getDb("postgres://..."), getDb("postgres://...")]);
console.assert(a === b); // both callers got the one connection
```

> **Interactive animation:** `q-4-promise-cache`

2. This Python singleton uses `__new__`. Why does its counter go back to zero?

#### 1. Module-Level Object **`__init__` runs every call**

`Settings()` always runs **two** steps: `__new__` returns the object, then `__init__` runs on whatever came back, as long as it is an instance of the class. `__new__` hands out the same object each time, but `__init__` still runs on **every** call and resets the fields. That's the trap in the `__new__` row of the table above. The simplest cure is not to be clever: create one object at module level. JavaScript has a similar trap in another place. A constructor that returns an existing instance works, but readers see `new` and expect a new object, so a static accessor is clearer.

```python
class Settings:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        self.reads = 0  # runs on every Settings() call

first = Settings()
first.reads = 5
second = Settings()
print(first is second, first.reads)  # True 0

class PlainSettings:
    def __init__(self) -> None:
        self.reads = 0

settings = PlainSettings()  # one object, made once, in its own module
settings.reads = 5
print(settings.reads)  # 5
```

```typescript
class Settings {
  static #instance: Settings | undefined;
  reads = 0;

  private constructor() {} // new Settings() is a compile error outside the class

  static get(): Settings {
    return (Settings.#instance ??= new Settings());
  }
}

Settings.get().reads = 5;
console.log(Settings.get() === Settings.get(), Settings.get().reads); // true 5

// The plain alternative: one object, exported from its own module.
export const settings = { reads: 0 };
```

3. Decide which of these objects should be a single shared instance

For each of these, is one shared instance right: a logger, the current user, a database pool, a random number generator, a shopping cart?

#### 1. Judge State and Scope **Not for current user**

1. **Logger: yes.** It's stateless from the caller's point of view, and every library already works that way.
2. **Current user: no.** It differs per request. Pass it as an argument, or keep it in request-scoped context such as `contextvars` or `AsyncLocalStorage`.
3. **Database pool: yes, one per process,** created at start-up and injected. A single shared *connection* would be wrong, because two requests would mix their transactions.
4. **Random generator: inject it.** A shared one makes tests unrepeatable. Passing a seeded generator makes them exact.
5. **Shopping cart: no.** It belongs to one customer. A singleton cart is how customers see each other's items.

<a id="5-dependency-injection"></a>

## 5. Dependency Injection & Inversion of Control

### Theory

- **Forms of injection** `constructor · setter · parameter` <!-- ok -->
- **The best default** `constructor injection` <!-- great -->
- **Where objects get built** `one composition root` <!-- great -->
- **The look-alike anti-pattern** `service locator` <!-- bad -->

**Inversion of Control** (IoC) is the general idea that a framework calls *your* code, rather than your code calling the framework. It's often summarised as the *Hollywood Principle*: "don't call us, we'll call you". Template Method, Observer and every web framework's route handlers are examples. **Dependency Injection** (DI) is IoC applied to one specific question: *how does an object get its collaborators?* Martin Fowler gave the technique its name in a 2004 article. Without DI, the object creates or looks up its collaborators itself, with `Database.get_instance()` or `new StripeClient()`. With DI, the collaborators are created somewhere else and *handed in*. The object only declares what it needs.

There are three forms. **Constructor injection** passes collaborators as constructor parameters. It's the right default, because the object is complete and valid from the moment it exists, and its dependencies are listed in one obvious place. **Setter injection** assigns collaborators after construction. Use it only for optional collaborators, because the object is incomplete until someone remembers to call the setter. **Parameter injection** passes a collaborator to a single method call, such as `render(template, clock=clock)`. It fits when only one method needs the collaborator.

> **Diagram:** `injection-forms-timeline` — Three ways to hand in a collaborator: when is the object ready? Constructor: `OrderService(db)` → ready from the moment it exists. Setter: `OrderService()` → incomplete while `db` is None → ready after `set_db(db)`. Parameter: holds no clock → `render(tpl, clock=clock)` → holds no clock.

#### When to Use It & How to Approach Problems with It

1. **Cannot test a class without a real database or clock?** Pass the collaborator in through the constructor.
2. **Only one method needs it?** Pass it as a parameter. A plain function often needs no framework at all.
3. **Where do objects get built?** In one composition root. Wire by hand first and add a container when lifetimes get hard to manage.
4. **A long-lived object holds a short-lived one?** That is a captive dependency. Inject a factory instead.

<a id="5-1-composition-root"></a>

#### The composition root, and containers

Every application with DI has a **composition root**: one place, as close to the program's entry point as possible, where the concrete objects are created and wired together. That's the only place that names concrete classes. In a small or medium application, writing the wiring by hand, known as *pure DI*, is perfectly good. It's ordinary code that the type checker can verify. A **DI container** automates the wiring. You register how to build each type and how long each instance should live, and the container resolves whole object graphs on demand. FastAPI's `Depends`, NestJS providers, InversifyJS and .NET's built-in container are all examples.

Containers bring one idea that's genuinely new: **lifetimes**. A *singleton* is created once per application. A *scoped* instance is created once per scope, typically one HTTP request, which is the right lifetime for a database session or unit of work. A *transient* instance is created fresh every time it's requested. Lifetimes are where the classic container bug lives, as the interview question below shows.

> **Diagram:** `di-lifetimes-nested` — Three lifetimes: one per app, one per request, one per `resolve()`. Container → one singleton `Database`. Request 1 scope → `UnitOfWork #1` → shared by transient `OrderService a` and `OrderService b`. Request 2 scope → `UnitOfWork #2` → used by `OrderService c`. Both units of work → the same `Database`.

> **Analogy** 🔑
>
> **Picture it — the front desk handing out room keys**
>
> Instead of every guest hunting down a shared lobby safe, the front desk hands each guest the exact key they need at check-in. There is still only one front desk (the composition root), and still one database pool, but who can access what is decided in one place and visible in every constructor.

> **Interactive animation:** `di-container` — rendered by the page script in the HTML version.

**A dependency injection container from scratch**

```python
import time
from enum import Enum
from typing import Any, Callable, TypeVar

T = TypeVar("T")

class Lifetime(Enum):
    SINGLETON = "singleton"
    SCOPED = "scoped"
    TRANSIENT = "transient"

class Container:
    def __init__(self) -> None:
        self.providers: dict[type, tuple[Callable[["Scope"], Any], Lifetime]] = {}
        self.singletons: dict[type, Any] = {}

    def register(self, token: type[T], factory: Callable[["Scope"], T], lifetime: Lifetime) -> None:
        self.providers[token] = (factory, lifetime)

    def scope(self) -> "Scope":
        return Scope(self)

class Scope:
    """One per request. Scoped instances live here; singletons live on the container."""

    def __init__(self, container: Container) -> None:
        self._container = container
        self._scoped: dict[type, Any] = {}
        self._resolving: list[type] = []  # the current chain, for cycle and lifetime checks

    def resolve(self, token: type[T]) -> T:
        if token not in self._container.providers:
            raise LookupError(f"nothing registered for {token.__name__}")
        if token in self._resolving:
            chain = " -> ".join(t.__name__ for t in [*self._resolving, token])
            raise RuntimeError(f"dependency cycle: {chain}")
        factory, lifetime = self._container.providers[token]
        if lifetime is Lifetime.SCOPED:
            for parent in self._resolving:
                if self._container.providers[parent][1] is Lifetime.SINGLETON:
                    raise RuntimeError(f"captive dependency: singleton {parent.__name__} "
                                       f"would keep scoped {token.__name__} alive forever")
        cache = {Lifetime.SINGLETON: self._container.singletons, Lifetime.SCOPED: self._scoped}.get(lifetime)
        if cache is not None and token in cache:
            return cache[token]
        self._resolving.append(token)
        try:
            instance = factory(self)
        finally:
            self._resolving.pop()
        if cache is not None:
            cache[token] = instance
        return instance

# --- wiring an application -----------------------------------------------------
class Database:
    def __init__(self, url: str) -> None:
        self.url = url

class Clock:
    def now(self) -> float:
        return time.time()

class UnitOfWork:
    def __init__(self, db: Database) -> None:
        self.db = db

class OrderService:
    def __init__(self, uow: UnitOfWork, clock: Clock) -> None:
        self.uow, self.clock = uow, clock

container = Container()
container.register(Database, lambda s: Database("postgres://orders"), Lifetime.SINGLETON)
container.register(Clock, lambda s: Clock(), Lifetime.SINGLETON)
container.register(UnitOfWork, lambda s: UnitOfWork(s.resolve(Database)), Lifetime.SCOPED)
container.register(OrderService, lambda s: OrderService(s.resolve(UnitOfWork), s.resolve(Clock)), Lifetime.TRANSIENT)

request_1, request_2 = container.scope(), container.scope()
a, b = request_1.resolve(OrderService), request_1.resolve(OrderService)
c = request_2.resolve(OrderService)
assert a is not b                 # transient: new every time
assert a.uow is b.uow             # scoped: shared within one request
assert a.uow is not c.uow         # ...but not across requests
assert a.uow.db is c.uow.db       # singleton: shared by everyone
```

```typescript
type Ctor<T> = abstract new (...args: never[]) => T;
type Lifetime = "singleton" | "scoped" | "transient";
type Factory<T> = (scope: Scope) => T;

export class Container {
  readonly providers = new Map<Ctor<unknown>, { factory: Factory<unknown>; lifetime: Lifetime }>();
  readonly singletons = new Map<Ctor<unknown>, unknown>();

  register<T>(token: Ctor<T>, factory: Factory<T>, lifetime: Lifetime): this {
    this.providers.set(token, { factory, lifetime });
    return this;
  }

  scope(): Scope {
    return new Scope(this);
  }
}

export class Scope {
  // One per request. Scoped instances live here; singletons live on the container.
  private readonly scoped = new Map<Ctor<unknown>, unknown>();
  private readonly resolving: Ctor<unknown>[] = []; // the current chain, for cycle and lifetime checks

  constructor(private readonly container: Container) {}

  resolve<T>(token: Ctor<T>): T {
    const provider = this.container.providers.get(token);
    if (!provider) throw new Error(`nothing registered for ${token.name}`);
    if (this.resolving.includes(token)) {
      throw new Error(`dependency cycle: ${[...this.resolving, token].map((t) => t.name).join(" -> ")}`);
    }
    if (provider.lifetime === "scoped") {
      const owner = this.resolving.find((t) => this.container.providers.get(t)?.lifetime === "singleton");
      if (owner) throw new Error(`captive dependency: singleton ${owner.name} would keep scoped ${token.name} alive forever`);
    }
    const cache =
      provider.lifetime === "singleton" ? this.container.singletons : provider.lifetime === "scoped" ? this.scoped : undefined;
    if (cache?.has(token)) return cache.get(token) as T;
    this.resolving.push(token);
    try {
      const instance = provider.factory(this) as T;
      cache?.set(token, instance);
      return instance;
    } finally {
      this.resolving.pop();
    }
  }
}

// --- wiring an application ---------------------------------------------------
class Database {
  constructor(readonly url: string) {}
}
class Clock {
  now(): number {
    return Date.now();
  }
}
class UnitOfWork {
  constructor(readonly db: Database) {}
}
class OrderService {
  constructor(readonly uow: UnitOfWork, readonly clock: Clock) {}
}

const container = new Container()
  .register(Database, () => new Database("postgres://orders"), "singleton")
  .register(Clock, () => new Clock(), "singleton")
  .register(UnitOfWork, (s) => new UnitOfWork(s.resolve(Database)), "scoped")
  .register(OrderService, (s) => new OrderService(s.resolve(UnitOfWork), s.resolve(Clock)), "transient");

const request1 = container.scope();
const request2 = container.scope();
const [a, b, c] = [request1.resolve(OrderService), request1.resolve(OrderService), request2.resolve(OrderService)];
console.assert(a !== b); // transient: new every time
console.assert(a.uow === b.uow); // scoped: shared within one request
console.assert(a.uow !== c.uow); // ...but not across requests
console.assert(a.uow.db === c.uow.db); // singleton: shared by everyone
```

- **Strength — dependencies are explicit and swappable.** Every collaborator shows up in a signature, so tests pass fakes and nothing needs patching.
- **Strength — lifetimes are managed in one place.** "One per request" and "one per app" become configuration rather than scattered caching code.
- **Weakness — containers add magic.** Auto-wiring by type or decorator moves wiring errors from compile time to startup, and makes "where does this come from?" harder to answer.
- **Weakness — DI can't fix a design that needs too many collaborators.** It only makes them visible. A constructor with nine parameters is a class with too many jobs.

> **Warning**
>
> **A service locator is a singleton with better marketing.** `ServiceLocator.get(OrderRepository)` called from inside a class *looks* like DI, because it uses a container. But the dependency is still hidden inside method bodies rather than declared in the constructor, so you're back to everything section 4 warned about. Mark Seemann's rule of thumb: the container should be referenced **only from the composition root**. If application code asks the container for things, it's a locator.

### Questions

1. What is a captive dependency, and how would a container detect it?

#### 1. Inject a Factory **Lifetime mismatch**

A **captive dependency** is a longer-lived object holding on to a shorter-lived one. The classic case is a *singleton* that receives a *scoped* object, such as a per-request database session, in its constructor. The singleton is created once, during the first request, so it captures *that request's* session and keeps it for the life of the process. Every later request then talks through a session that belongs to a finished request. That leads to stale data, "session is closed" errors, or, worst of all, data from one user's transaction leaking into another's. A container can detect it while it resolves the graph. It keeps the chain of types currently being built, and if a scoped type is requested while any singleton is in that chain, it fails at startup, as the `resolve` method above does. The fix is to make the outer object scoped too, or to have the singleton depend on a **factory** and open a fresh scoped object per call.

```python
from typing import Callable

class PricingCache:  # wrong: a singleton that holds a request's unit of work
    def __init__(self, uow: UnitOfWork) -> None:
        self.uow = uow

container.register(PricingCache, lambda s: PricingCache(s.resolve(UnitOfWork)), Lifetime.SINGLETON)
try:
    container.scope().resolve(PricingCache)
except RuntimeError as err:
    print(err)  # captive dependency: singleton PricingCache would keep scoped UnitOfWork alive forever

class SafePricingCache:  # right: depends on a factory and opens a fresh unit of work per call
    def __init__(self, new_uow: Callable[[], UnitOfWork]) -> None:
        self._new_uow = new_uow
        self._prices: dict[str, int] = {}

    def price(self, sku: str) -> int:
        if sku not in self._prices:
            uow = self._new_uow()  # short-lived, never stored
            self._prices[sku] = len(uow.db.url) + len(sku)  # stands in for a real query
        return self._prices[sku]

container.register(
    SafePricingCache,
    lambda s: SafePricingCache(lambda: container.scope().resolve(UnitOfWork)),
    Lifetime.SINGLETON,
)
print(container.scope().resolve(SafePricingCache).price("A-17"))
```

```typescript
class PricingCache {
  // Wrong: a singleton that holds a request's unit of work.
  constructor(readonly uow: UnitOfWork) {}
}

container.register(PricingCache, (s) => new PricingCache(s.resolve(UnitOfWork)), "singleton");
try {
  container.scope().resolve(PricingCache);
} catch (err) {
  console.log((err as Error).message); // captive dependency: singleton PricingCache would keep scoped UnitOfWork alive forever
}

class SafePricingCache {
  // Right: depends on a factory and opens a fresh unit of work per call.
  private readonly prices = new Map<string, number>();

  constructor(private readonly newUow: () => UnitOfWork) {}

  price(sku: string): number {
    if (!this.prices.has(sku)) {
      const uow = this.newUow(); // short-lived, never stored
      this.prices.set(sku, uow.db.url.length + sku.length); // stands in for a real query
    }
    return this.prices.get(sku)!;
  }
}

container.register(SafePricingCache, () => new SafePricingCache(() => container.scope().resolve(UnitOfWork)), "singleton");
console.log(container.scope().resolve(SafePricingCache).price("A-17"));
```

> **Interactive animation:** `q-5-captive-dependency`

2. Make a function that reads the clock and randomness testable

This function can only be tested at certain times of day: it calls the system clock and a random generator inside. Make it testable without a framework.

#### 1. Inputs as Parameters **No framework needed**

The clock and the random generator are **hidden inputs**. Dependency injection makes them visible: take them as parameters, with the real ones as defaults. Production code doesn't change at all, and a test passes fixed values. You don't need a container, an interface or a mocking library for this. A function that takes a function is the smallest form of DI.

```python
import random
from collections.abc import Callable
from datetime import datetime, time

def greeting(
    name: str,
    now: Callable[[], datetime] = datetime.now,
    pick: Callable[[list[str]], str] = random.choice,
) -> str:
    part = "morning" if now().time() < time(12) else "afternoon"
    return pick([f"Good {part}, {name}", f"Hello {name}, have a nice {part}"])

# The test controls both inputs, so the result is always the same.
at_nine = lambda: datetime(2026, 5, 4, 9, 0)
first = lambda options: options[0]
print(greeting("Mia", now=at_nine, pick=first))  # Good morning, Mia
```

```typescript
type Clock = () => Date;
type Pick = (options: string[]) => string;

const randomPick: Pick = (options) => options[Math.floor(Math.random() * options.length)];

function greeting(name: string, now: Clock = () => new Date(), pick: Pick = randomPick): string {
  const part = now().getHours() < 12 ? "morning" : "afternoon";
  return pick([`Good ${part}, ${name}`, `Hello ${name}, have a nice ${part}`]);
}

// The test controls both inputs, so the result is always the same.
const atNine: Clock = () => new Date(2026, 4, 4, 9, 0);
console.log(greeting("Mia", atNine, (options) => options[0])); // Good morning, Mia
```

3. When is a DI container worth it, and when is wiring by hand better?

#### 1. Start Wiring by Hand **Container for lifetimes**

Start by hand. A `main()` with twenty lines of constructor calls is easy to read, the type checker verifies it, and "go to definition" works. A container starts to pay for itself when you have **lifetimes** to manage, such as one session per request, or a graph so large that hand wiring needs constant merging. Your framework may also decide for you: FastAPI, NestJS and .NET already include one. The warning sign is needing the container in a unit test. If you can't build a class with a plain constructor call, the container is hiding a design problem.

<a id="6-factory-method"></a>

## 6. Factory Method

### Theory

- **Scope** `class: uses inheritance` <!-- ok -->
- **Who picks the concrete product** `a subclass` <!-- ok -->
- **Composition alternative** `inject a factory function` <!-- good -->
- **Often confused with** `static factory methods` <!-- bad -->

**Intent:** *define an interface for creating an object, but let subclasses decide which class to instantiate.* A base class contains an algorithm that needs to create some object along the way, like a writer, a connection or a parser, but it shouldn't decide which concrete class that is. So it calls an overridable method, the **factory method**, and each subclass overrides it to return its own product. The algorithm stays in the base class, written once. Only the "which class" decision varies.

It's the creational twin of Template Method (section 25). The base class's algorithm is a template, and one of its steps happens to be "create the thing". It's one of only four GoF patterns that work through inheritance rather than composition. In Python and TypeScript, the composition version, passing in a factory *function*, is often simpler. The inheritance version is right when you're already subclassing for other reasons, such as framework extension points.

> **Diagram:** `factory-method-report-job` — Factory Method: `run()` is written once, a subclass picks the writer. `ReportJob.run(rows)`: `writer = create_writer()` → `writer.write(row)` per row → `return writer.getvalue()`. Step 1 is overridden: `CsvReportJob` returns `CsvWriter()` → CSV bytes; `JsonLinesReportJob` returns `JsonLinesWriter()` → JSON Lines bytes.

#### When to Use It & How to Approach Problems with It

1. **A base class must create an object but should not pick its class?** Give it a method that subclasses override.
2. **Not subclassing for any other reason?** Pass in a factory function. It is often simpler.
3. **An `if` chain picks the class by name?** Use a registry, so a new format is one new file.
4. **Object needs network data before it is usable?** Use an async static factory, so nobody sees a half-loaded one.

<a id="6-1-three-things-called-factory"></a>

#### Three different things called "factory"

1. **Simple factory** — *What it is:* a function or registry that returns the right object for an input; *Example:* `make_sender("sms")` (e.g. a registry dict mapping names to constructors)
2. **Static factory method** — *What it is:* a named alternative constructor on the class itself; *Example:* `datetime.fromisoformat(s)`, `dict.fromkeys(k)`, `Array.from(it)`, `Promise.resolve(v)`
3. **GoF Factory Method** — *What it is:* an overridable method that subclasses use to choose the product; *Example:* `ReportJob.create_writer()` below

> **Diagram:** `three-kinds-of-factory` — Three things called "factory", only one is the GoF pattern. Simple factory: `make_sender("sms")` → registry lookup → `SmsSender()`. Static factory method: `Money.from_cents(1250)` and `Money.parse("12.50 GBP")` → one `Money` class. GoF Factory Method: `ReportJob.run()` → `create_writer()`, overridden by a subclass → `CsvWriter()`.

Static factory methods are worth using everywhere. They have *names*, so `Money.from_cents(1250)` and `Money.parse("12.50 GBP")` can coexist, which two plain constructors can't. They can return a cached instance or a subclass, and they can validate before anything is built. But they aren't the GoF pattern, because nothing is overridden.

> **Analogy** 🍕
>
> **Picture it — ordering at the counter**
>
> You say "one margherita". You don't walk into the kitchen, choose the dough and light the oven. You don't even know whether today's chef uses gas or wood. The counter turns a request into the right process and hands you a finished pizza. When the menu gets a new item, the kitchen learns a new recipe, and customers order exactly as before.

> **Interactive animation:** `factory-registry` — rendered by the page script in the HTML version.

**Factory Method — the job is fixed, the writer varies**

```python
import csv
import io
import json
from abc import ABC, abstractmethod
from typing import Iterable

class RowWriter(ABC):
    @abstractmethod
    def write(self, row: dict) -> None: ...

    @abstractmethod
    def getvalue(self) -> bytes: ...

class CsvWriter(RowWriter):
    def __init__(self) -> None:
        self._buffer = io.StringIO()
        self._writer: csv.DictWriter | None = None

    def write(self, row: dict) -> None:
        if self._writer is None:  # the header comes from the first row
            self._writer = csv.DictWriter(self._buffer, fieldnames=list(row))
            self._writer.writeheader()
        self._writer.writerow(row)

    def getvalue(self) -> bytes:
        return self._buffer.getvalue().encode()

class JsonLinesWriter(RowWriter):
    def __init__(self) -> None:
        self._lines: list[str] = []

    def write(self, row: dict) -> None:
        self._lines.append(json.dumps(row, default=str))

    def getvalue(self) -> bytes:
        return ("\n".join(self._lines) + "\n").encode()

class ReportJob(ABC):
    def run(self, rows: Iterable[dict]) -> bytes:
        writer = self.create_writer()  # the factory method
        for row in rows:
            writer.write(self.transform(row))
        return writer.getvalue()

    @abstractmethod
    def create_writer(self) -> RowWriter: ...

    def transform(self, row: dict) -> dict:  # a second, optional hook
        return row

class CsvReportJob(ReportJob):
    def create_writer(self) -> RowWriter:
        return CsvWriter()

class JsonLinesReportJob(ReportJob):
    def create_writer(self) -> RowWriter:
        return JsonLinesWriter()

    def transform(self, row: dict) -> dict:
        return {**row, "exported": True}

rows = [{"sku": "A-17", "qty": 2}, {"sku": "B-02", "qty": 1}]
print(CsvReportJob().run(rows).decode())
# sku,qty
# A-17,2
# B-02,1
print(JsonLinesReportJob().run(rows).decode())
# {"sku": "A-17", "qty": 2, "exported": true}
# {"sku": "B-02", "qty": 1, "exported": true}
```

```typescript
interface RowWriter {
  write(row: Record<string, unknown>): void;
  getValue(): string;
}

class CsvWriter implements RowWriter {
  private columns?: string[];
  private readonly lines: string[] = [];

  write(row: Record<string, unknown>): void {
    if (!this.columns) {
      // The header comes from the first row.
      this.columns = Object.keys(row);
      this.lines.push(this.columns.join(","));
    }
    this.lines.push(this.columns.map((c) => `"${String(row[c]).replaceAll('"', '""')}"`).join(","));
  }

  getValue(): string {
    return this.lines.join("\n");
  }
}

class JsonLinesWriter implements RowWriter {
  private readonly lines: string[] = [];

  write(row: Record<string, unknown>): void {
    this.lines.push(JSON.stringify(row));
  }

  getValue(): string {
    return this.lines.join("\n") + "\n";
  }
}

abstract class ReportJob {
  run(rows: Iterable<Record<string, unknown>>): string {
    const writer = this.createWriter(); // the factory method
    for (const row of rows) writer.write(this.transform(row));
    return writer.getValue();
  }

  protected abstract createWriter(): RowWriter;

  protected transform(row: Record<string, unknown>): Record<string, unknown> {
    return row; // a second, optional hook
  }
}

class CsvReportJob extends ReportJob {
  protected createWriter(): RowWriter {
    return new CsvWriter();
  }
}

class JsonLinesReportJob extends ReportJob {
  protected createWriter(): RowWriter {
    return new JsonLinesWriter();
  }

  protected override transform(row: Record<string, unknown>) {
    return { ...row, exported: true };
  }
}

const rows = [{ sku: "A-17", qty: 2 }, { sku: "B-02", qty: 1 }];
console.log(new CsvReportJob().run(rows));
// sku,qty
// "A-17","2"
// "B-02","1"
console.log(new JsonLinesReportJob().run(rows));
// {"sku":"A-17","qty":2,"exported":true}
// {"sku":"B-02","qty":1,"exported":true}
```

- **Strength — the algorithm is written once.** `run()` lives in one place, and every job type reuses it, including its error handling and logging.
- **Strength — a natural extension point.** Frameworks expose factory methods so users can plug in their own classes without forking framework code.
- **Weakness — a subclass per product.** If the *only* thing a subclass does is pick a product, that's a whole class to express one constructor call.
- **Weakness — tied to inheritance.** You can't change the product at runtime, or pick it per call, without creating another subclass.

<a id="6-2-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `factory-method` — The creator's algorithm works with the Product interface. Each subclass decides which product is created. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** a base class owns the algorithm, but subclasses must decide which object it works with.
2. **Use it when** you publish a framework, and users plug in their own classes by overriding one method.
3. **Prefer a factory function or a registry** when the choice depends on *data*, such as a file extension or a config value.
4. **Skip it when** there is one product and no second one in sight. Call the constructor.
5. **You have already used it in** Django's `get_queryset()`, and `socketserver`'s `finish_request()`, which builds the request handler.

> **Warning**
>
> **Never call a factory method, or any other overridable method, from the base class constructor.** In TypeScript and JavaScript, a subclass's field initialisers run *after* `super()` returns. So when the base constructor calls an overridden method, that method sees the subclass's fields as `undefined`. In the example above, a `createConnection` called from `HttpClient`'s constructor would read `this.ca` before it was set. Python has the same trap if a subclass sets its attributes after calling `super().__init__()`. Create products lazily, on first use, as `get()` does here.

### Questions

1. Let a team change how `HttpClient` creates connections

Your `HttpClient` base class creates `Connection` objects internally. A team needs connections that trust a custom certificate authority. How do you allow that without editing `HttpClient`, and what's the composition alternative?

#### 1. Override or Inject a Factory **No edits to `HttpClient`**

The inheritance answer is a **factory method**. `HttpClient` calls `self.create_connection(host)` wherever it needs a connection, and the default implementation returns a plain `Connection`. The team subclasses it as `CustomCaHttpClient` and overrides only that one method. The composition answer, usually the better one in Python and TypeScript, is to **inject a factory**: a constructor parameter `connection_factory`, defaulting to the plain `Connection` constructor. Callers pass a function that builds the special connection, with no subclass needed, and the choice can differ per instance. Choose inheritance when the subclass also overrides other hooks. Choose injection when picking the product is the only variation.

```python
import ssl
from typing import Callable

class Connection:
    def __init__(self, host: str, context: ssl.SSLContext | None = None) -> None:
        self.host = host
        self.context = context or ssl.create_default_context()

    def send(self, request: bytes) -> bytes:
        return b"HTTP/1.1 200 OK"  # real socket work elided

# 1. Factory Method: a subclass overrides one hook.
class HttpClient:
    def get(self, host: str, path: str) -> bytes:
        conn = self.create_connection(host)  # the factory method
        return conn.send(f"GET {path} HTTP/1.1\r\nHost: {host}\r\n\r\n".encode())

    def create_connection(self, host: str) -> Connection:
        return Connection(host)

class CustomCaHttpClient(HttpClient):
    def __init__(self, ca_file: str) -> None:
        self._context = ssl.create_default_context(cafile=ca_file)

    def create_connection(self, host: str) -> Connection:
        return Connection(host, self._context)

# 2. Composition: inject the factory; no subclass at all.
class InjectedHttpClient:
    def __init__(self, connection_factory: Callable[[str], Connection] = Connection) -> None:
        self._connect = connection_factory

    def get(self, host: str, path: str) -> bytes:
        return self._connect(host).send(f"GET {path} HTTP/1.1\r\nHost: {host}\r\n\r\n".encode())

internal_ctx = ssl.create_default_context(cafile="/etc/ssl/internal-ca.pem")
client = InjectedHttpClient(lambda host: Connection(host, internal_ctx))
```

```typescript
import { readFileSync } from "node:fs";

class Connection {
  constructor(readonly host: string, readonly ca?: Buffer) {}

  async send(request: string): Promise<string> {
    return "HTTP/1.1 200 OK"; // real socket work elided
  }
}

// 1. Factory Method: a subclass overrides one hook.
class HttpClient {
  get(host: string, path: string): Promise<string> {
    const conn = this.createConnection(host); // the factory method
    return conn.send(`GET ${path} HTTP/1.1\r\nHost: ${host}\r\n\r\n`);
  }

  protected createConnection(host: string): Connection {
    return new Connection(host);
  }
}

class CustomCaHttpClient extends HttpClient {
  constructor(private readonly ca: Buffer) {
    super();
  }

  protected override createConnection(host: string): Connection {
    return new Connection(host, this.ca);
  }
}

// 2. Composition: inject the factory; no subclass at all.
type ConnectionFactory = (host: string) => Connection;

class InjectedHttpClient {
  constructor(private readonly connect: ConnectionFactory = (host) => new Connection(host)) {}

  get(host: string, path: string): Promise<string> {
    return this.connect(host).send(`GET ${path} HTTP/1.1\r\nHost: ${host}\r\n\r\n`);
  }
}

const internalCa = readFileSync("/etc/ssl/internal-ca.pem");
const client = new InjectedHttpClient((host) => new Connection(host, internalCa));
```

> **Interactive animation:** `q-6-connection-factory`

2. Replace an exporter `if` chain with a self-registering registry

Exporters are chosen by file extension, and every new format means editing one long `if` chain. Write a registry that new formats can join by themselves.

#### 1. Self-Registering Factory **One new file per format**

A **registry** is a dictionary from a key to a constructor. Each exporter registers itself where it's defined, so adding a format is one new file and no edits elsewhere. Two details make it production-ready. An unknown key should fail with the list of valid keys, because that error message will be read at 2 a.m. And registering the same key twice should fail loudly instead of silently replacing the first one.

```python
from collections.abc import Callable

Exporter = Callable[[list[dict]], str]
EXPORTERS: dict[str, Exporter] = {}

def exporter(extension: str):
    def register(fn: Exporter) -> Exporter:
        if extension in EXPORTERS:
            raise ValueError(f"{extension!r} is already registered")
        EXPORTERS[extension] = fn
        return fn
    return register

@exporter("csv")
def to_csv(rows: list[dict]) -> str:
    return "\n".join(",".join(map(str, r.values())) for r in rows)

@exporter("txt")
def to_text(rows: list[dict]) -> str:
    return "\n".join(" | ".join(map(str, r.values())) for r in rows)

def make_exporter(filename: str) -> Exporter:
    extension = filename.rsplit(".", 1)[-1]
    try:
        return EXPORTERS[extension]
    except KeyError:
        raise ValueError(f"no exporter for {extension!r}, known: {sorted(EXPORTERS)}") from None

print(make_exporter("out.txt")([{"sku": "A-17", "qty": 2}]))  # A-17 | 2
try:
    make_exporter("out.pdf")
except ValueError as err:
    print(err)  # no exporter for 'pdf', known: ['csv', 'txt']
```

```typescript
type Row = Record<string, unknown>;
type Exporter = (rows: Row[]) => string;

const exporters = new Map<string, Exporter>();

function register(extension: string, exporter: Exporter): void {
  if (exporters.has(extension)) throw new Error(`"${extension}" is already registered`);
  exporters.set(extension, exporter);
}

register("csv", (rows) => rows.map((r) => Object.values(r).join(",")).join("\n"));
register("txt", (rows) => rows.map((r) => Object.values(r).join(" | ")).join("\n"));

function makeExporter(filename: string): Exporter {
  const extension = filename.split(".").at(-1) ?? "";
  const exporter = exporters.get(extension);
  if (!exporter) throw new Error(`no exporter for "${extension}", known: ${[...exporters.keys()].join(", ")}`);
  return exporter;
}

console.log(makeExporter("out.txt")([{ sku: "A-17", qty: 2 }])); // A-17 | 2
try {
  makeExporter("out.pdf");
} catch (err) {
  console.log((err as Error).message); // no exporter for "pdf", known: csv, txt
}
```

3. Create a `Report` that needs network data before it is usable

A `Report` object needs data from the network before it is usable, but a constructor can't `await`. How do you create it safely?

#### 1. Async Static Factory **No half-loaded objects**

Use a **static factory method**. The constructor stays private and only stores finished values. The factory does the slow work, checks the result, and then calls the constructor. Nobody can ever hold a half-loaded object. The common alternative, a public constructor plus an `init()` method, is worse: every caller must remember to call `init()`, and the object is broken until they do.

```python
import asyncio

class Report:
    def __init__(self, rows: list[int]) -> None:
        self.rows = rows  # already loaded: the object is complete

    @classmethod
    async def load(cls, fetch) -> "Report":
        rows = await fetch()
        if not rows:
            raise ValueError("the report has no rows")
        return cls(rows)

    def total(self) -> int:
        return sum(self.rows)

async def fake_fetch() -> list[int]:
    return [3, 4, 5]

report = asyncio.run(Report.load(fake_fetch))
print(report.total())  # 12
```

```typescript
class Report {
  // Private: the only way in is Report.load().
  private constructor(private readonly rows: readonly number[]) {}

  static async load(fetchRows: () => Promise<number[]>): Promise<Report> {
    const rows = await fetchRows();
    if (rows.length === 0) throw new Error("the report has no rows");
    return new Report(rows);
  }

  total(): number {
    return this.rows.reduce((sum, n) => sum + n, 0);
  }
}

const report = await Report.load(async () => [3, 4, 5]);
console.log(report.total()); // 12
```

<a id="7-builder"></a>

## 7. Builder

### Theory

- **GoF intent** `same steps, different representations` <!-- ok -->
- **Everyday use** `readable, validated construction` <!-- good -->
- **Test data builders** `defaults plus overrides` <!-- great -->
- **The Director** `optional: owns the step order` <!-- ok -->

Builder is best known for its everyday job: building a complex object step by step and validating it once in `build()`. The original GoF intent is even broader: *separate the construction of a complex object from its representation, so that the same construction process can create different representations.* The book's example was a document converter. It reads a rich-text file once, and calls the same steps (`convert_paragraph`, `convert_font_change`) on whichever builder it's given: plain text, TeX, or a widget tree. The object that knows the *order of steps* is the **Director**. The objects that know how to *produce one representation* are the **Builders**. Change the builder and the same document comes out in a different format.

> **Diagram:** `builder-same-steps-two-outputs` — Builder: one director, the same four steps, two different documents. `ReportDirector` calls `title("Weekly sales")` → `section("By region")` → `table(sales)` → `note("2 regions reported")` → `builder.result()`. `MarkdownBuilder` turns them into `# Weekly sales` … a Markdown string; `HtmlBuilder` turns them into `<h1>Weekly sales</h1>` … an escaped HTML string.

> **Analogy** 🥪
>
> **Picture it — a sandwich counter**
>
> You don't say "sourdough, true, false, false, true, 2, mayo". You say "sourdough… add turkey… no onions… toast it". At the end, the person at the counter checks the order makes sense and hands you one finished sandwich. You never hold a half-made one.

> **Diagram:** `fluent-builder-build-gate` — Fluent builder: steps set one field each, build() checks them together. `.method("post")` → `.json({"sku": "A-17"})` → `.timeout(5)` → `build()` runs its three rules → a frozen `Request`. `.json({"sku": "A-17"})` → `.method("get")` → `build()` → `ValueError: GET requests cannot have a body`, and nothing is built.

> **Interactive animation:** `builder-steps` — rendered by the page script in the HTML version.

**GoF Builder — one director, two representations**

```python
import html
from typing import Protocol

class ReportBuilder(Protocol):
    def title(self, text: str) -> None: ...
    def section(self, heading: str) -> None: ...
    def table(self, rows: list[dict]) -> None: ...
    def note(self, text: str) -> None: ...
    def result(self) -> str: ...

class MarkdownBuilder:
    def __init__(self) -> None:
        self._parts: list[str] = []

    def title(self, text: str) -> None:
        self._parts.append(f"# {text}\n")

    def section(self, heading: str) -> None:
        self._parts.append(f"\n## {heading}\n")

    def table(self, rows: list[dict]) -> None:
        cols = list(rows[0])
        self._parts.append("| " + " | ".join(cols) + " |")
        self._parts.append("| " + " | ".join("---" for _ in cols) + " |")
        self._parts += ["| " + " | ".join(str(r[c]) for c in cols) + " |" for r in rows]

    def note(self, text: str) -> None:
        self._parts.append(f"\n> {text}")

    def result(self) -> str:
        return "\n".join(self._parts)

class HtmlBuilder:
    def __init__(self) -> None:
        self._parts: list[str] = []

    def title(self, text: str) -> None:
        self._parts.append(f"<h1>{html.escape(text)}</h1>")  # data is untrusted: always escape

    def section(self, heading: str) -> None:
        self._parts.append(f"<h2>{html.escape(heading)}</h2>")

    def table(self, rows: list[dict]) -> None:
        cols = list(rows[0])
        head = "".join(f"<th>{html.escape(c)}</th>" for c in cols)
        body = "".join("<tr>" + "".join(f"<td>{html.escape(str(r[c]))}</td>" for c in cols) + "</tr>" for r in rows)
        self._parts.append(f"<table><tr>{head}</tr>{body}</table>")

    def note(self, text: str) -> None:
        self._parts.append(f"<p class='note'>{html.escape(text)}</p>")

    def result(self) -> str:
        return "\n".join(self._parts)

class ReportDirector:
    """Knows the order of the steps; knows nothing about any format."""

    def build(self, builder: ReportBuilder, sales: list[dict]) -> str:
        builder.title("Weekly sales")
        builder.section("By region")
        builder.table(sales)
        builder.note(f"{len(sales)} regions reported")
        return builder.result()

sales = [{"region": "EU", "total": 1200}, {"region": "US <West>", "total": 900}]
print(ReportDirector().build(MarkdownBuilder(), sales))
# # Weekly sales
# ## By region
# | region | total |
# | --- | --- |
# | EU | 1200 |
# | US <West> | 900 |
# > 2 regions reported
print(ReportDirector().build(HtmlBuilder(), sales))
# <h1>Weekly sales</h1>
# <h2>By region</h2>
# <table><tr><th>region</th><th>total</th></tr><tr><td>EU</td><td>1200</td></tr><tr><td>US &lt;West&gt;</td><td>900</td></tr></table>
# <p class='note'>2 regions reported</p>
```

```typescript
interface ReportBuilder {
  title(text: string): void;
  section(heading: string): void;
  table(rows: Record<string, unknown>[]): void;
  note(text: string): void;
  result(): string;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

class MarkdownBuilder implements ReportBuilder {
  private readonly parts: string[] = [];
  title(text: string) {
    this.parts.push(`# ${text}\n`);
  }
  section(heading: string) {
    this.parts.push(`\n## ${heading}\n`);
  }
  table(rows: Record<string, unknown>[]) {
    const cols = Object.keys(rows[0]);
    this.parts.push(`| ${cols.join(" | ")} |`, `| ${cols.map(() => "---").join(" | ")} |`);
    for (const r of rows) this.parts.push(`| ${cols.map((c) => String(r[c])).join(" | ")} |`);
  }
  note(text: string) {
    this.parts.push(`\n> ${text}`);
  }
  result() {
    return this.parts.join("\n");
  }
}

class HtmlBuilder implements ReportBuilder {
  private readonly parts: string[] = [];
  title(text: string) {
    this.parts.push(`<h1>${escapeHtml(text)}</h1>`); // data is untrusted: always escape
  }
  section(heading: string) {
    this.parts.push(`<h2>${escapeHtml(heading)}</h2>`);
  }
  table(rows: Record<string, unknown>[]) {
    const cols = Object.keys(rows[0]);
    const head = cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const body = rows.map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(String(r[c]))}</td>`).join("")}</tr>`).join("");
    this.parts.push(`<table><tr>${head}</tr>${body}</table>`);
  }
  note(text: string) {
    this.parts.push(`<p class="note">${escapeHtml(text)}</p>`);
  }
  result() {
    return this.parts.join("\n");
  }
}

class ReportDirector {
  // Knows the order of the steps; knows nothing about any format.
  build(builder: ReportBuilder, sales: Record<string, unknown>[]): string {
    builder.title("Weekly sales");
    builder.section("By region");
    builder.table(sales);
    builder.note(`${sales.length} regions reported`);
    return builder.result();
  }
}

const sales = [{ region: "EU", total: 1200 }, { region: "US <West>", total: 900 }];
console.log(new ReportDirector().build(new MarkdownBuilder(), sales));
// # Weekly sales
// ## By region
// | region | total |
// | --- | --- |
// | EU | 1200 |
// | US <West> | 900 |
// > 2 regions reported
console.log(new ReportDirector().build(new HtmlBuilder(), sales));
// <h1>Weekly sales</h1>
// <h2>By region</h2>
// <table><tr><th>region</th><th>total</th></tr><tr><td>EU</td><td>1200</td></tr><tr><td>US &lt;West&gt;</td><td>900</td></tr></table>
// <p class="note">2 regions reported</p>
```

#### When to Use It & How to Approach Problems with It

1. **A long list of positional arguments?** Try named arguments or an options object first. Add a builder only when that is not enough.
2. **Rules that span several fields?** Check them once in `build()`, so no half-made object escapes.
3. **Tests repeat a big object?** Write a test data builder with defaults, so each test states only what matters.
4. **Same steps, different output formats?** Let a director order the steps and write one builder per format.

- **Strength — one construction process, many outputs.** Adding a PDF report is one new builder. The director, and the order of the steps, are untouched.
- **Strength — construction reads like a specification.** Both GoF and fluent builders name each step, which is far easier to review than a long positional constructor.
- **Weakness — two objects where one might do.** A builder for a class with three fields is ceremony. Use keyword arguments or an options object.
- **Weakness — builders are easy to share by accident.** A mutable builder held in a shared variable leaks steps from one build into the next — always create a fresh builder per object or reset it cleanly.

<a id="7-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `builder` — The director owns the order of the steps. Each builder turns the same steps into a different result. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** an object needs many steps or optional parts, and some rules involve several parts at once.
2. **Use it when** the same steps must produce different outputs, such as Markdown and HTML.
3. **Use it in tests,** where a builder supplies boring defaults and each test sets only what it cares about.
4. **Skip it when** named arguments or an options object already read well. That covers most small classes.
5. **You have already used it in** SQLAlchemy's `select(...).where(...).limit(...)`, `URLSearchParams`, and `argparse.ArgumentParser`.

> **Tip**
>
> For small immutable objects you often don't need a builder class at all. **`dataclasses.replace(obj, status="shipped")`** in Python and **`{ ...obj, status: "shipped" }`** in TypeScript give you "copy with changes" for free, and that covers most of what test builders do. Keep a builder class for when you need *defaults that live in one place*, *validation across several fields*, or *domain-named steps* like `.with_line()` that do more than set one field.

### Questions

1. Write a reusable test data builder for a fifteen-field `Order`

Tests in your codebase each build an `Order` with fifteen fields, and most tests care about only one or two of them. Write a test data builder that fixes this, and make it safe to reuse.

#### 1. Immutable Test Data Builder **Tests state what matters**

This is the **test data builder** that Nat Pryce described, and it may be the most valuable use of Builder in a real codebase. The builder starts with *valid, boring defaults* for every field, so a test only states what it cares about: `an_order().with_status("shipped").build()`. That makes each test say *why* it exists. When `Order` gains a sixteenth field, only the builder's defaults change, not two hundred tests. The "safe to reuse" part matters. If each `with_` method returned `self` after mutating it, a shared base builder would leak changes between tests. So make every step return a **new builder** (copy-on-write). Python's `dataclasses.replace` and TypeScript's object spread make that a one-liner per step.

```python
from dataclasses import dataclass, field, replace
from datetime import date
from decimal import Decimal

@dataclass(frozen=True)
class Line:
    sku: str
    qty: int
    price: Decimal

@dataclass(frozen=True)
class Order:
    id: str
    customer_id: str
    status: str
    placed_on: date
    lines: tuple[Line, ...]
    currency: str = "GBP"

@dataclass(frozen=True)
class OrderBuilder:
    _id: str = "order-1"
    _customer: str = "customer-1"
    _status: str = "pending"
    _placed_on: date = date(2026, 1, 15)
    _lines: tuple[Line, ...] = field(default_factory=lambda: (Line("SKU-1", 1, Decimal("10.00")),))

    # Every step returns a NEW builder, so a shared base can never be corrupted.
    def with_status(self, status: str) -> "OrderBuilder":
        return replace(self, _status=status)

    def for_customer(self, customer_id: str) -> "OrderBuilder":
        return replace(self, _customer=customer_id)

    def placed_on(self, day: date) -> "OrderBuilder":
        return replace(self, _placed_on=day)

    def with_line(self, sku: str, qty: int = 1, price: str = "10.00") -> "OrderBuilder":
        return replace(self, _lines=(*self._lines, Line(sku, qty, Decimal(price))))

    def build(self) -> Order:
        return Order(self._id, self._customer, self._status, self._placed_on, self._lines)

def an_order() -> OrderBuilder:
    return OrderBuilder()

base = an_order().for_customer("vip-7")
shipped = base.with_status("shipped").build()
pending = base.build()
assert pending.status == "pending"  # base was not mutated by the line above
```

```typescript
interface Line {
  readonly sku: string;
  readonly qty: number;
  readonly pricePence: number;
}

interface Order {
  readonly id: string;
  readonly customerId: string;
  readonly status: string;
  readonly placedOn: string;
  readonly lines: readonly Line[];
  readonly currency: string;
}

class OrderBuilder {
  private constructor(private readonly fields: Order) {}

  static anOrder(): OrderBuilder {
    return new OrderBuilder({
      id: "order-1",
      customerId: "customer-1",
      status: "pending",
      placedOn: "2026-01-15",
      lines: [{ sku: "SKU-1", qty: 1, pricePence: 1000 }],
      currency: "GBP",
    });
  }

  // Every step returns a NEW builder, so a shared base can never be corrupted.
  withStatus(status: string): OrderBuilder {
    return new OrderBuilder({ ...this.fields, status });
  }

  forCustomer(customerId: string): OrderBuilder {
    return new OrderBuilder({ ...this.fields, customerId });
  }

  placedOn(placedOn: string): OrderBuilder {
    return new OrderBuilder({ ...this.fields, placedOn });
  }

  withLine(sku: string, qty = 1, pricePence = 1000): OrderBuilder {
    return new OrderBuilder({ ...this.fields, lines: [...this.fields.lines, { sku, qty, pricePence }] });
  }

  build(): Order {
    return Object.freeze({ ...this.fields, lines: Object.freeze([...this.fields.lines]) });
  }
}

const base = OrderBuilder.anOrder().forCustomer("vip-7");
const shipped = base.withStatus("shipped").build();
const pending = base.build();
console.assert(pending.status === "pending"); // base was not mutated by the line above
```

> **Interactive animation:** `q-7-immutable-builder`

2. Make "forgot the table" impossible in a query builder

A query must have a table before it can run. How do you make "forgot the table" impossible, rather than an error at runtime?

#### 1. Required First, Optional Later **Type error, not runtime**

Let each step return a **different type** that offers only the next legal steps. This is called a *step builder*. The first object has no `build()` at all, so calling it too early is a type error in the editor. In Python the same idea is usually simpler: make the required value a normal argument, and reserve the chained methods for the optional parts. That is the general rule. **Required things belong in the constructor; optional things belong in the steps.**

```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Query:
    table: str  # required: there is no way to skip it
    filters: tuple[str, ...] = ()
    row_limit: int | None = None

    def where(self, condition: str) -> "Query":
        return replace(self, filters=(*self.filters, condition))

    def limit(self, n: int) -> "Query":
        return replace(self, row_limit=n)

    def sql(self) -> str:
        text = f"SELECT * FROM {self.table}"
        if self.filters:
            text += " WHERE " + " AND ".join(self.filters)
        return text + (f" LIMIT {self.row_limit}" if self.row_limit else "")

base = Query("orders").where("status = 'open'")
print(base.limit(10).sql())  # SELECT * FROM orders WHERE status = 'open' LIMIT 10
print(base.sql())            # SELECT * FROM orders WHERE status = 'open'
```

```typescript
interface NeedsTable {
  from(table: string): Ready; // the only thing you can do first
}

interface Ready {
  where(condition: string): Ready;
  limit(n: number): Ready;
  sql(): string;
}

function ready(table: string, filters: readonly string[] = [], max?: number): Ready {
  return {
    where: (condition) => ready(table, [...filters, condition], max),
    limit: (n) => ready(table, filters, n),
    sql: () =>
      `SELECT * FROM ${table}` +
      (filters.length ? ` WHERE ${filters.join(" AND ")}` : "") +
      (max === undefined ? "" : ` LIMIT ${max}`),
  };
}

const query: NeedsTable = { from: (table) => ready(table) };

console.log(query.from("orders").where("status = 'open'").limit(10).sql());
// SELECT * FROM orders WHERE status = 'open' LIMIT 10
// query.sql(); // compile error: Property 'sql' does not exist on type 'NeedsTable'
```

3. Builder, options object or named arguments: how do you choose?

#### 1. Default to the Built-In **Builder only when needed**

1. **Named arguments (Python) or an options object (TypeScript)** are the default. They're built in, readable, and need no extra class.
2. **A builder with steps** is better when the object grows over time, for example when filters are added in a loop or in different functions.
3. **A builder with a final `build()`** is better when rules involve several fields, such as "a refund needs a reason and an approver". The check then happens once, at the end.
4. **GoF Builder with a director** is only for the case where one set of steps produces several representations.

If you're unsure, start with the first one. Moving to a builder later doesn't change the object being built.

<a id="unit-3"></a>

## Unit 3 — Everyday Structural Patterns

Wrapping, simplifying and layering existing objects without rewriting them: Adapter, Facade and Decorator.

<a id="8-adapter"></a>

## 8. Adapter

### Theory

- **Object adapter** `holds the adaptee` <!-- great -->
- **Class adapter** `inherits from the adaptee` <!-- ok -->
- **Translates** `calls · values · errors · units` <!-- good -->
- **At system scale** `anti-corruption layer` <!-- ok -->

**Intent:** *convert the interface of a class into another interface clients expect. Adapter lets classes work together that couldn't otherwise because of incompatible interfaces.* There are three roles. The **Target** is the interface your code already uses. The **Adaptee** is the existing class with the wrong shape, often a vendor SDK or legacy module. The **Adapter** implements the Target by calling the Adaptee. Beyond wrapping a single class, this section covers the two structural forms, adapting a whole *style* of API, and the system-scale version.

> **Diagram:** `adapter-translates-charge` — Adapter: `charge(4250, "USD")` becomes `make_payment(42.5, "usd")`, and back. Our side: `charge(4250, "USD")` → `LegacyPayAdapter`: `4250 / 100 = 42.5`, `"USD".lower() = "usd"` → their side: `make_payment(42.5, "usd")` → `{"status": "OK", "ref": "LP-4250"}` → adapter: status dict → `Charge`, `DECLINED` → raise `CardDeclined` → `Charge("LP-4250", 4250)`.

An **object adapter** holds an instance of the adaptee and delegates to it. It works in every language, can adapt any subclass of the adaptee, and is the default choice. A **class adapter** *inherits* from the adaptee and implements the target itself. It saves one object and can override adaptee behaviour, but it is tied to one concrete adaptee class, and it also exposes every method it inherits, so callers can go round the adapter. In TypeScript that is `extends Adaptee implements Target`. At the scale of whole systems, Eric Evans's *Domain-Driven Design* describes an **anti-corruption layer**: a set of adapters and translators around a legacy system or a partner's API, so its model, names and quirks never leak into yours.

> **Diagram:** `object-vs-class-adapter` — Object adapter holds the adaptee; class adapter inherits it and leaks its methods. Object adapter: caller → `LegacyPayAdapter.charge()` → holds `LegacyPayClient`, whose `make_payment()` is not exposed. Class adapter: caller → `LegacyPayClassAdapter.charge()`, but the inherited `make_payment()` is also callable, so callers can go round the adapter.

> **Analogy** 🧳
>
> **Picture it — a travel plug**
>
> A travel plug doesn't generate electricity. It changes the shape of your plug's pins so your charger fits a foreign wall socket. That's an Adapter: same capability underneath, different interface on the outside.

> **Interactive animation:** `adapter-facade` (variant `adapter`) — rendered by the page script in the HTML version.

**Adapter — object and class forms, translating units and errors**

```python
from dataclasses import dataclass
from decimal import Decimal
from typing import Protocol

# --- the Target: our interface, our units (integer cents), our errors ----------
class CardDeclined(Exception):
    pass

@dataclass(frozen=True)
class Charge:
    reference: str
    amount_cents: int

class PaymentGateway(Protocol):
    def charge(self, amount_cents: int, currency: str) -> Charge: ...

# --- the Adaptee: a legacy client with a different shape ------------------------
class LegacyPayClient:
    def make_payment(self, amount: float, curr: str) -> dict:
        """Takes dollars as a float and a lower-case currency; returns a status dict."""
        if amount > 10_000:
            return {"status": "DECLINED", "why": "limit"}
        return {"status": "OK", "ref": f"LP-{int(amount * 100)}"}

# --- object adapter: holds the adaptee (the default choice) --------------------
class LegacyPayAdapter:
    def __init__(self, client: LegacyPayClient) -> None:
        self._client = client

    def charge(self, amount_cents: int, currency: str) -> Charge:
        dollars = Decimal(amount_cents) / 100  # units: cents -> dollars, exactly
        result = self._client.make_payment(float(dollars), currency.lower())
        if result["status"] != "OK":  # errors: status strings -> our exception
            raise CardDeclined(result.get("why", "unknown"))
        return Charge(reference=result["ref"], amount_cents=amount_cents)

# --- class adapter: inherits from the adaptee ----------------------------------
class LegacyPayClassAdapter(LegacyPayClient):
    def charge(self, amount_cents: int, currency: str) -> Charge:
        result = self.make_payment(float(Decimal(amount_cents) / 100), currency.lower())
        if result["status"] != "OK":
            raise CardDeclined(result.get("why", "unknown"))
        return Charge(result["ref"], amount_cents)

gateway: PaymentGateway = LegacyPayAdapter(LegacyPayClient())
print(gateway.charge(4_250, "USD"))  # Charge(reference='LP-4250', amount_cents=4250)
```

```typescript
// --- the Target: our interface, our units (integer cents), our errors --------
export class CardDeclined extends Error {}

export interface Charge {
  readonly reference: string;
  readonly amountCents: number;
}

export interface PaymentGateway {
  charge(amountCents: number, currency: string): Promise<Charge>;
}

// --- the Adaptee: a legacy client with a different shape ----------------------
type LegacyResult = { status: "OK"; ref: string } | { status: "DECLINED"; why: string };

class LegacyPayClient {
  // Takes dollars as a number and a lower-case currency; returns a status object.
  async makePayment(amount: number, curr: string): Promise<LegacyResult> {
    return amount > 10_000 ? { status: "DECLINED", why: "limit" } : { status: "OK", ref: `LP-${Math.round(amount * 100)}` };
  }
}

// --- object adapter: holds the adaptee (the default choice) -------------------
export class LegacyPayAdapter implements PaymentGateway {
  constructor(private readonly client: LegacyPayClient) {}

  async charge(amountCents: number, currency: string): Promise<Charge> {
    const result = await this.client.makePayment(amountCents / 100, currency.toLowerCase()); // units
    if (result.status !== "OK") throw new CardDeclined(result.why); // errors
    return { reference: result.ref, amountCents };
  }
}

// --- class adapter: inherits from the adaptee ---------------------------------
export class LegacyPayClassAdapter extends LegacyPayClient implements PaymentGateway {
  async charge(amountCents: number, currency: string): Promise<Charge> {
    const result = await this.makePayment(amountCents / 100, currency.toLowerCase());
    if (result.status !== "OK") throw new CardDeclined(result.why);
    return { reference: result.ref, amountCents };
  }
}

const gateway: PaymentGateway = new LegacyPayAdapter(new LegacyPayClient());
console.log(await gateway.charge(4250, "USD")); // { reference: 'LP-4250', amountCents: 4250 }
```

#### When to Use It & How to Approach Problems with It

1. **A vendor class has the wrong shape?** Write the interface your code wants, then an adapter that calls the vendor.
2. **Two providers for one job?** Keep one target interface and translate calls, values, errors and units in each adapter.
3. **Which form?** Hold the adaptee by default. Inheriting from it lets callers go round the adapter.
4. **Testing an adapter?** Check the translation, then run contract tests against the real service. Mocks are not enough.

- **Strength — reuse without rewriting.** Existing, tested code joins a new design without being edited, even when it's code you can't edit.
- **Strength — one place for translation.** Units, names, error types and pagination quirks are converted once, at the boundary, with tests around them.
- **Weakness — adapters can hide a mismatch in meaning.** If the adaptee *can't* honour the target's contract (no idempotency, different rounding), the adapter only hides the problem until production.
- **Weakness — adapter chains.** Adapting an adapter of an adapter is a sign that two models should be reconciled, not wrapped again.

<a id="8-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `adapter` — The client only knows the Target. The adapter implements it and translates every call for the adaptee. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** you need a class you can't change, such as a vendor SDK or legacy module, behind an interface you own.
2. **Use it when** you want to swap vendors later, or use a fake in tests. The adapter is the only file that knows the vendor.
3. **Skip it when** you own both sides. Change one of them instead of adding a translator.
4. **Watch out for** meaning, not just names: units, time zones, rounding, retries and error types.
5. **You have already used it in** `io.TextIOWrapper`, which makes a byte stream look like a text stream, and `util.promisify` in Node.

> **Warning**
>
> **The dangerous adapter bugs are about meaning, not method names.** Dollars versus cents, seconds versus milliseconds, 0-based versus 1-based page numbers, local time versus UTC, "inclusive" versus "exclusive" end dates. The code compiles, the call succeeds, and the number is a hundred times wrong. Convert units explicitly, with exact types such as `Decimal` or integer cents rather than floats. Then test the adapter against the real adaptee with a *contract test* (section 37), not just against a mock.

### Questions

1. Adapt a callback-based `fetch_user` to `async`/`await`

A legacy library offers `fetch_user(user_id, on_done, on_error)`, calling one of the two callbacks later, possibly from another thread. Adapt it so modern code can write `user = await fetch_user(user_id)`.

#### 1. Wrap Callbacks in a Future **Caller just uses `await`**

This adapts an entire API *style*, callbacks, to another, awaitables. The structure is the same: implement the target shape by calling the adaptee. In TypeScript, wrap the call in a `new Promise` whose `resolve` and `reject` *are* the two callbacks. That's what Node's `util.promisify` does for its own callback convention. In Python, create a `Future` on the running event loop, and have the callbacks complete it. If the library calls back **from another thread**, the callbacks must hand the result to the loop with `loop.call_soon_threadsafe`, because asyncio objects aren't thread-safe. Also guard against libraries that call back *twice*: a future can only be completed once, so check `done()` first.

```python
import asyncio
import threading

def legacy_fetch_user(user_id: str, on_done, on_error) -> None:
    """The adaptee: calls back later, from its own worker thread."""
    def work() -> None:
        if user_id.startswith("u-"):
            on_done({"id": user_id, "name": "Ana"})
        else:
            on_error(ValueError(f"bad id {user_id!r}"))
    threading.Timer(0.05, work).start()

async def fetch_user(user_id: str) -> dict:
    """The adapter: the same operation, as a coroutine."""
    loop = asyncio.get_running_loop()
    future: asyncio.Future = loop.create_future()

    def settle(fn, value) -> None:  # runs on the loop's thread
        if not future.done():  # tolerate libraries that call back twice
            fn(value)

    legacy_fetch_user(
        user_id,
        lambda user: loop.call_soon_threadsafe(settle, future.set_result, user),
        lambda err: loop.call_soon_threadsafe(settle, future.set_exception, err),
    )
    return await future

print(asyncio.run(fetch_user("u-42")))  # {'id': 'u-42', 'name': 'Ana'}
```

```typescript
type Callback<T> = (value: T) => void;

// The adaptee: calls back later.
function legacyFetchUser(userId: string, onDone: Callback<{ id: string; name: string }>, onError: Callback<Error>): void {
  setTimeout(() => (userId.startsWith("u-") ? onDone({ id: userId, name: "Ana" }) : onError(new Error(`bad id ${userId}`))), 50);
}

// The adapter: the same operation, as a promise. A promise settles once, so
// libraries that call back twice are harmless.
export function fetchUser(userId: string): Promise<{ id: string; name: string }> {
  return new Promise((resolve, reject) => legacyFetchUser(userId, resolve, reject));
}

// The same idea, generalised: promisify any (args..., onDone, onError) function.
export function promisify2<A extends unknown[], T>(
  fn: (...args: [...A, Callback<T>, Callback<Error>]) => void,
): (...args: A) => Promise<T> {
  return (...args: A) => new Promise<T>((resolve, reject) => fn(...args, resolve, reject));
}

console.log(await fetchUser("u-42")); // { id: 'u-42', name: 'Ana' }
console.log(await promisify2(legacyFetchUser)("u-7")); // { id: 'u-7', name: 'Ana' }
```

> **Interactive animation:** `q-8-callback-to-await`

2. Put two weather providers behind one interface

Two weather providers return different shapes: one gives Fahrenheit in `temp_f`, the other gives a string such as `"21.5C"`. Put both behind one interface.

#### 1. One Target, Two Adapters **Celsius everywhere**

First design the interface **you** want, without looking at either vendor: a function that returns degrees Celsius as a number. Then write one small adapter per vendor that does the translation. The rest of the program compares and displays temperatures without a single `if vendor ==`. A plain function is enough here. An adapter only needs to be a class when it has state, such as a client or a token.

```python
from collections.abc import Callable

# The target: what our code wants.
Thermometer = Callable[[str], float]  # city -> degrees Celsius

# Two adaptees with different shapes.
def acme_lookup(city: str) -> dict:
    return {"city": city, "temp_f": 68.0}

def zen_lookup(city: str) -> str:
    return "21.5C"

# One adapter per vendor.
def acme_thermometer(city: str) -> float:
    return round((acme_lookup(city)["temp_f"] - 32) * 5 / 9, 1)

def zen_thermometer(city: str) -> float:
    return float(zen_lookup(city).removesuffix("C"))

def warmest(city: str, sources: list[Thermometer]) -> float:
    return max(source(city) for source in sources)

print(acme_thermometer("Oslo"), zen_thermometer("Oslo"))         # 20.0 21.5
print(warmest("Oslo", [acme_thermometer, zen_thermometer]))      # 21.5
```

```typescript
// The target: what our code wants.
type Thermometer = (city: string) => number; // degrees Celsius

// Two adaptees with different shapes.
const acmeLookup = (city: string) => ({ city, temp_f: 68 });
const zenLookup = (_city: string) => "21.5C";

// One adapter per vendor.
const acmeThermometer: Thermometer = (city) => Math.round(((acmeLookup(city).temp_f - 32) * 50) / 9) / 10;
const zenThermometer: Thermometer = (city) => Number.parseFloat(zenLookup(city));

const warmest = (city: string, sources: Thermometer[]) => Math.max(...sources.map((read) => read(city)));

console.log(acmeThermometer("Oslo"), zenThermometer("Oslo")); // 20 21.5
console.log(warmest("Oslo", [acmeThermometer, zenThermometer])); // 21.5
```

3. How do you test an adapter?

How do you test an adapter? Mocking the vendor's SDK seems too easy.

#### 1. Translation and Contract Tests **Mocks are not enough**

It is too easy. A mock only repeats what you *believe* the vendor does. Test an adapter at two levels. First, fast unit tests for the **translation**: recorded real responses go in, and your own types and errors come out. Include the ugly ones, such as a missing field, a declined payment and a timeout. Second, a few **contract tests** (section 37) that run against the vendor's sandbox on a schedule, so you notice when the vendor changes. The rest of the codebase doesn't test against the vendor at all. It uses a fake of *your* interface.

<a id="9-facade"></a>

## 9. Facade

### Theory

- **Interface it offers** `new, smaller, simpler` <!-- great -->
- **The subsystem** `still reachable directly` <!-- ok -->
- **What the subsystem knows about it** `nothing` <!-- great -->
- **Becomes a god object when** `it holds business rules` <!-- bad -->

**Intent:** *provide a unified interface to a set of interfaces in a subsystem. Facade defines a higher-level interface that makes the subsystem easier to use.* A subsystem with many parts usually has one or two common paths through it, and every client re-implements them: the right calls, in the right order, with the right clean-up when something fails. A facade writes that path down once. The parts stay public, because a facade is a *convenience*, not a wall, but most callers never need to go beneath it.

> **Diagram:** `facade-publish-video` — Facade: one `publish()` call runs five steps in the right order. controller → `VideoPublishing.publish()` → 1. `ObjectStore.put(original)` → 2. `Transcoder.to_renditions(raw)` → 3. `Thumbnailer.frame_at(raw, 3.0)` → 4. `Cdn.publish(keys)` → 5. `Notifier.followers(url)`, only after steps 1-4 succeed. If a step fails, the stored keys are deleted, newest first, and the error is raised again.

The standard libraries are full of facades. Python's `subprocess.run()` is the documented recommended entry point, and `Popen` sits underneath it for the cases `run()` doesn't cover. `requests.get()` is a facade over connection pools, retries, encoding and redirects. In a layered application, the **application service** or use-case layer is a set of facades over the domain and infrastructure. Two comparisons sharpen the idea. A facade *invents* an interface, while an adapter *conforms to* an existing one. And a facade's subsystem doesn't know the facade exists, so communication is one-way. A **Mediator** (section 28) is different: its colleagues talk *to* the mediator and it talks back, so communication is two-way.

> **Diagram:** `facade-adapter-mediator` — Facade, Adapter, Mediator: which way do the calls go? Facade: caller → Facade → parts A, B, C, one-way, a new simpler interface. Adapter: caller → Adapter (implements Target) → Adaptee, one-way, an interface that already exists. Mediator: colleagues A, B, C ↔ Mediator, two-way.

> **Analogy** 🛎️
>
> **Picture it — a hotel concierge**
>
> You say "dinner for two at eight", and the concierge calls the restaurant, books the taxi and tells the doorman. Those services still exist, and you could call them yourself. You just don't have to — the concierge gives you one calm entry point over a noisy subsystem.

> **Interactive animation:** `adapter-facade` (variant `facade`) — rendered by the page script in the HTML version.

**Facade — publishing a video in one call, with clean-up on failure**

```python
import logging
from dataclasses import dataclass

log = logging.getLogger(__name__)

# --- the subsystem: useful parts, each with its own interface -----------------
class ObjectStore:
    def __init__(self) -> None:
        self.objects: dict[str, bytes] = {}

    def put(self, key: str, data: bytes) -> str:
        self.objects[key] = data
        return key

    def delete(self, key: str) -> None:
        self.objects.pop(key, None)

class Transcoder:
    def to_renditions(self, data: bytes) -> dict[str, bytes]:
        return {"720p": data[: len(data) // 2], "1080p": data}

class Thumbnailer:
    def frame_at(self, data: bytes, seconds: float) -> bytes:
        return data[:16]

class Cdn:
    def publish(self, keys: list[str]) -> str:
        return f"https://cdn.example.com/{keys[0].split('/')[1]}"

class Notifier:
    def followers(self, channel_id: str, url: str) -> None:
        log.info("notify followers of %s: %s", channel_id, url)

@dataclass(frozen=True)
class Published:
    video_id: str
    url: str

# --- the facade: one call that owns the order of the steps --------------------
class VideoPublishing:
    def __init__(self, store: ObjectStore, transcoder: Transcoder, thumbs: Thumbnailer, cdn: Cdn, notifier: Notifier) -> None:
        self._store, self._transcoder, self._thumbs = store, transcoder, thumbs
        self._cdn, self._notifier = cdn, notifier

    def publish(self, channel_id: str, video_id: str, raw: bytes) -> Published:
        written: list[str] = []
        try:
            written.append(self._store.put(f"videos/{video_id}/original", raw))
            for name, data in self._transcoder.to_renditions(raw).items():
                written.append(self._store.put(f"videos/{video_id}/{name}", data))
            thumb = self._thumbs.frame_at(raw, seconds=3.0)
            written.append(self._store.put(f"videos/{video_id}/thumb.jpg", thumb))
            url = self._cdn.publish(written)
        except Exception:
            for key in reversed(written):  # clean up what we created, newest first
                self._store.delete(key)
            raise  # never swallow the failure
        self._notifier.followers(channel_id, url)  # only after everything succeeded
        return Published(video_id, url)

facade = VideoPublishing(ObjectStore(), Transcoder(), Thumbnailer(), Cdn(), Notifier())
print(facade.publish("chan-9", "v-123", b"\x00" * 64))
# Published(video_id='v-123', url='https://cdn.example.com/v-123')
```

```typescript
// --- the subsystem: useful parts, each with its own interface ---------------
class ObjectStore {
  readonly objects = new Map<string, Uint8Array>();
  async put(key: string, data: Uint8Array): Promise<string> {
    this.objects.set(key, data);
    return key;
  }
  async delete(key: string): Promise<void> {
    this.objects.delete(key);
  }
}

class Transcoder {
  async toRenditions(data: Uint8Array): Promise<Record<string, Uint8Array>> {
    return { "720p": data.slice(0, data.length / 2), "1080p": data };
  }
}

class Thumbnailer {
  async frameAt(data: Uint8Array, _seconds: number): Promise<Uint8Array> {
    return data.slice(0, 16);
  }
}

class Cdn {
  async publish(keys: string[]): Promise<string> {
    return `https://cdn.example.com/${keys[0].split("/")[1]}`;
  }
}

class Notifier {
  async followers(channelId: string, url: string): Promise<void> {
    console.log(`notify followers of ${channelId}: ${url}`);
  }
}

// --- the facade: one call that owns the order of the steps ------------------
export class VideoPublishing {
  constructor(
    private readonly store: ObjectStore,
    private readonly transcoder: Transcoder,
    private readonly thumbs: Thumbnailer,
    private readonly cdn: Cdn,
    private readonly notifier: Notifier,
  ) {}

  async publish(channelId: string, videoId: string, raw: Uint8Array): Promise<{ videoId: string; url: string }> {
    const written: string[] = [];
    let url: string;
    try {
      written.push(await this.store.put(`videos/${videoId}/original`, raw));
      for (const [name, data] of Object.entries(await this.transcoder.toRenditions(raw))) {
        written.push(await this.store.put(`videos/${videoId}/${name}`, data));
      }
      written.push(await this.store.put(`videos/${videoId}/thumb.jpg`, await this.thumbs.frameAt(raw, 3)));
      url = await this.cdn.publish(written);
    } catch (err) {
      for (const key of written.reverse()) await this.store.delete(key); // clean up, newest first
      throw err; // never swallow the failure
    }
    await this.notifier.followers(channelId, url); // only after everything succeeded
    return { videoId, url };
  }
}

const facade = new VideoPublishing(new ObjectStore(), new Transcoder(), new Thumbnailer(), new Cdn(), new Notifier());
console.log(await facade.publish("chan-9", "v-123", new Uint8Array(64)));
// notify followers of chan-9: https://cdn.example.com/v-123
// { videoId: 'v-123', url: 'https://cdn.example.com/v-123' }
```

#### When to Use It & How to Approach Problems with It

1. **Do callers repeat the same steps in the same order?** Write that path down once in a facade.
2. **Keep the parts public.** The common case takes one call, and unusual callers can still go beneath it.
3. **Is the facade collecting business rules?** It is turning into a god object. Let it coordinate, and split it by use case.
4. **The interface already exists and you must match it?** That is Adapter ([topic 8](#8-adapter)), not a facade.

- **Strength — the common path is written once.** The order of steps, the clean-up and the logging live in one method, not in every controller and job.
- **Strength — callers are insulated.** Reordering or replacing subsystem steps changes the facade, not its many callers.
- **Weakness — it attracts everything.** Every new feature looks like "one more method on the facade", until it's a 3,000-line class that every team edits.
- **Weakness — it can hide the subsystem's power.** Callers that need an unusual combination of steps get pushed into awkward workarounds if the parts aren't also reachable.

<a id="9-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `facade` — One call for the client, several calls behind it. The subsystem has no arrow back to the facade. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** callers repeat the same calls in the same order to do one common job.
2. **Use it when** you want one stable entry point in front of a module that is still changing inside.
3. **Skip it when** each caller needs a different combination of steps. A facade for ten different paths is ten functions in a coat.
4. **Keep it thin.** It coordinates calls. Business rules stay in the objects behind it.
5. **You have already used it in** `subprocess.run()`, `requests.get()`, `fetch()` and `shutil.copytree()`.

> **Warning**
>
> **A facade that hides failures is worse than no facade.** If step four of five fails, the caller must find out, and the subsystem mustn't be left half-updated. Either clean up what the facade already did, as `publish()` does, or make each step idempotent so the whole call can be safely retried. Catching an exception and returning `None` or `false` from a facade turns a loud, debuggable failure into silent corruption.

### Questions

1. Split a 40-method `CheckoutFacade` without breaking callers

Your `CheckoutFacade` has grown to 40 methods, and three teams edit it every week. What went wrong, and how do you fix it without breaking callers?

#### 1. One Class per Use Case **Coordinate, don't decide**

Two things went wrong. First, the facade became the **only door** into the subsystem, so every new capability was added to it, including ones used by a single caller. Second, it started to hold **business rules**, like discount eligibility and stock reservation policy, instead of only coordinating calls. Those rules belong to the domain objects. The fix is to split the facade **by use case**. Each operation, such as `PlaceOrder`, `CancelOrder` or `ApplyCoupon`, becomes its own small application-service class with one public method. Shared rules move down into the domain. The old facade can stay temporarily as a thin layer that delegates to the new classes, so callers migrate one at a time, and it's deleted when nobody uses it.

```python
from dataclasses import dataclass

# Before: one class, 40 methods, owned by everyone.
#
# class CheckoutFacade:
#     def place_order(...): ...
#     def cancel_order(...): ...
#     def apply_coupon(...): ...     # holds coupon rules itself
#     ... 37 more ...

@dataclass(frozen=True)
class PlaceOrderCommand:
    cart_id: str
    payment_token: str

class PlaceOrder:  # one use case, one public method, one owning team
    def __init__(self, carts, payments, orders) -> None:
        self._carts, self._payments, self._orders = carts, payments, orders

    def __call__(self, cmd: PlaceOrderCommand) -> str:
        cart = self._carts.get(cmd.cart_id)
        cart.ensure_checkoutable()  # the rule lives in the domain object, not here
        charge = self._payments.charge(cmd.payment_token, cart.total())
        return self._orders.create_from(cart, charge)

class CancelOrder:
    def __init__(self, orders, payments) -> None:
        self._orders, self._payments = orders, payments

    def __call__(self, order_id: str) -> None:
        order = self._orders.get(order_id)
        order.cancel()  # raises if the order's state forbids it
        self._payments.refund(order.charge_id)

class CheckoutFacade:  # temporary: delegates while callers migrate, then deleted
    def __init__(self, place: PlaceOrder, cancel: CancelOrder) -> None:
        self.place_order, self.cancel_order = place, cancel
```

```typescript
// Before: one class, 40 methods, owned by everyone.
//
// class CheckoutFacade {
//   placeOrder(...) {}
//   cancelOrder(...) {}
//   applyCoupon(...) {}   // holds coupon rules itself
//   ... 37 more ...
// }

interface Cart {
  ensureCheckoutable(): void;
  total(): number;
}
interface Order {
  chargeId: string;
  cancel(): void;
}
interface Carts {
  get(id: string): Promise<Cart>;
}
interface Orders {
  get(id: string): Promise<Order>;
  createFrom(cart: Cart, chargeId: string): Promise<string>;
}
interface Payments {
  charge(token: string, amount: number): Promise<string>;
  refund(chargeId: string): Promise<void>;
}

export class PlaceOrder {
  // One use case, one public method, one owning team.
  constructor(private readonly carts: Carts, private readonly payments: Payments, private readonly orders: Orders) {}

  async execute(cmd: { cartId: string; paymentToken: string }): Promise<string> {
    const cart = await this.carts.get(cmd.cartId);
    cart.ensureCheckoutable(); // the rule lives in the domain object, not here
    const chargeId = await this.payments.charge(cmd.paymentToken, cart.total());
    return this.orders.createFrom(cart, chargeId);
  }
}

export class CancelOrder {
  constructor(private readonly orders: Orders, private readonly payments: Payments) {}

  async execute(orderId: string): Promise<void> {
    const order = await this.orders.get(orderId);
    order.cancel(); // throws if the order's state forbids it
    await this.payments.refund(order.chargeId);
  }
}

/** @deprecated Temporary: delegates while callers migrate, then deleted. */
export class CheckoutFacade {
  constructor(private readonly place: PlaceOrder, private readonly cancel: CancelOrder) {}
  placeOrder(cmd: { cartId: string; paymentToken: string }) {
    return this.place.execute(cmd);
  }
  cancelOrder(orderId: string) {
    return this.cancel.execute(orderId);
  }
}
```

> **Interactive animation:** `q-9-split-facade`

2. Design an e-mail facade with a one-line common case

Design a small facade for sending e-mail so that common use is one line, but callers can still reach the parts.

#### 1. Sensible Defaults, Public Parts **Easy and flexible**

A good facade has **sensible defaults** and leaves the parts public. Here `send_mail()` builds the message and hands it to a transport. Most code calls the one-liner. A caller that needs attachments builds the message with `make_message()` and still uses the same transport. The transport is a parameter, so tests don't send anything.

```python
from collections.abc import Callable
from email.message import EmailMessage

Transport = Callable[[EmailMessage], None]

def make_message(to: str, subject: str, body: str) -> EmailMessage:
    message = EmailMessage()
    message["To"], message["Subject"] = to, subject
    message.set_content(body)
    return message

def send_mail(to: str, subject: str, body: str, transport: Transport) -> None:
    """The facade: the common path in one call."""
    transport(make_message(to, subject, body))

outbox: list[EmailMessage] = []
send_mail("mia@example.com", "Hello", "Your order has shipped.", outbox.append)

# The parts are still there for the unusual case.
special = make_message("mia@example.com", "Invoice", "See attachment.")
special.add_attachment(b"%PDF", maintype="application", subtype="pdf", filename="invoice.pdf")
outbox.append(special)

print([m["Subject"] for m in outbox])                      # ['Hello', 'Invoice']
print([a.get_filename() for a in special.iter_attachments()])  # ['invoice.pdf']
```

```typescript
interface Message {
  to: string;
  subject: string;
  body: string;
  attachments: string[];
}
type Transport = (message: Message) => void;

const makeMessage = (to: string, subject: string, body: string, attachments: string[] = []): Message => ({
  to,
  subject,
  body,
  attachments,
});

// The facade: the common path in one call.
function sendMail(to: string, subject: string, body: string, transport: Transport): void {
  transport(makeMessage(to, subject, body));
}

const outbox: Message[] = [];
const collect: Transport = (message) => void outbox.push(message);

sendMail("mia@example.com", "Hello", "Your order has shipped.", collect);
// The parts are still there for the unusual case.
collect(makeMessage("mia@example.com", "Invoice", "See attachment.", ["invoice.pdf"]));

console.log(outbox.map((m) => m.subject).join(", ")); // Hello, Invoice
```

3. Is an API gateway a facade? Is a service layer?

#### 1. Same Idea, Different Sizes **Yes, at two scales**

Both apply the same idea at different sizes. A **service layer** is a set of facades inside one program, usually one function per use case. An **API gateway** is a facade across a network: one address in front of many services. The gateway usually also does things a plain facade doesn't, such as authentication, rate limiting and caching, which makes it partly a **proxy** too. The same warning applies at every size. When business rules start to live in the gateway or the service layer, it has stopped being a facade.

<a id="10-decorator"></a>

## 10. Decorator

### Theory

- **Interface after wrapping** `unchanged` <!-- great -->
- **Layers** `stack at runtime` <!-- good -->
- **Classic example** `I/O streams` <!-- ok -->
- **Python's `@` syntax** `related, but not the same` <!-- ok -->

**Intent:** *attach additional responsibilities to an object dynamically. Decorators provide a flexible alternative to subclassing for extending functionality.* The structure has four parts. A **Component** interface. A **ConcreteComponent** that does the real work. A **Decorator** base class that implements the same interface, holds a component and forwards every call to it. And **ConcreteDecorators** that override only the methods they change, doing something before or after forwarding. Because a decorator *is* a component, decorators wrap other decorators, and the stack is assembled at runtime in whatever order you need.

You use a real decorator stack every time you open a text file in Python. `open("data.csv")` returns a `TextIOWrapper` (bytes to text), wrapped around a `BufferedReader` (buffering), wrapped around a `FileIO` (raw system calls). Each layer has the same file-like interface, and each adds one responsibility. `gzip.open` adds one more layer, decompression. Java's `java.io` streams were the GoF book's era example. TypeScript 5.0 also supports the standardised ECMAScript `@decorator` syntax for classes and methods. Like Python's `@`, it wraps *definitions* rather than *objects at runtime*.

> **Diagram:** `io-decorator-stack` — `open("data.csv")` is already a decorator stack: three layers, one interface. `f.read()` → `TextIOWrapper` (adds bytes → text) → `BufferedReader` (adds buffering) → `FileIO` (the real work: raw system calls) → back out through the same layers → text as `str`.

> **Analogy** 🎁
>
> **Picture it — gift wrap around a box**
>
> Wrap a present in paper, put it in a box, then add a ribbon. Each layer adds behaviour around the same gift, and the gift inside doesn't change. You can stack layers in any order or leave one off, without inventing a new kind of present for every combination.

> **Interactive animation:** `wrapper-layers` (variant `decorator`) — rendered by the page script in the HTML version.

**Decorator — compression and checksums around an output sink**

```python
import hashlib
import zlib
from typing import Protocol

class Sink(Protocol):  # Component
    def write(self, data: bytes) -> None: ...
    def close(self) -> None: ...

class FileSink:  # ConcreteComponent: the real work
    def __init__(self, path: str) -> None:
        self._file = open(path, "wb")

    def write(self, data: bytes) -> None:
        self._file.write(data)

    def close(self) -> None:
        self._file.close()

class SinkDecorator:  # Decorator base: forwards everything by default
    def __init__(self, inner: Sink) -> None:
        self._inner = inner

    def write(self, data: bytes) -> None:
        self._inner.write(data)

    def close(self) -> None:
        self._inner.close()

class GzipSink(SinkDecorator):
    def __init__(self, inner: Sink) -> None:
        super().__init__(inner)
        self._zip = zlib.compressobj(wbits=31)  # 31 = gzip container format

    def write(self, data: bytes) -> None:
        self._inner.write(self._zip.compress(data))

    def close(self) -> None:
        self._inner.write(self._zip.flush())  # emit the trailer before closing
        super().close()

class ChecksumSink(SinkDecorator):
    def __init__(self, inner: Sink) -> None:
        super().__init__(inner)
        self.sha256 = hashlib.sha256()

    def write(self, data: bytes) -> None:
        self.sha256.update(data)
        super().write(data)

# Checksum OUTSIDE gzip: hashes the uncompressed CSV the reader will see.
sink = ChecksumSink(GzipSink(FileSink("orders.csv.gz")))
sink.write(b"id,total\n1,42.00\n2,13.50\n")
sink.close()
print("csv sha256:", sink.sha256.hexdigest())   # csv sha256: fb4e9b18d1f8abcfb6f5c1fd3be3dec4a199cc590cd430ff9041fd83b2338a12

# Checksum INSIDE gzip: hashes the compressed file as stored on disk.
inner = ChecksumSink(FileSink("orders2.csv.gz"))
sink2 = GzipSink(inner)
sink2.write(b"id,total\n1,42.00\n2,13.50\n")
sink2.close()
print("file sha256:", inner.sha256.hexdigest())  # file sha256: a57373c9c44f457df31019ceba0ca5a7eec4b4f80bcd54a9cb1a7251d231aa29 (varies with the zlib version)
```

```typescript
import { createHash, type Hash } from "node:crypto";
import { closeSync, openSync, writeSync } from "node:fs";
import { gzipSync } from "node:zlib";

interface Sink {
  // Component
  write(data: Uint8Array): void;
  close(): void;
}

class FileSink implements Sink {
  // ConcreteComponent: the real work.
  private readonly fd: number;
  constructor(path: string) {
    this.fd = openSync(path, "w");
  }
  write(data: Uint8Array) {
    writeSync(this.fd, data);
  }
  close() {
    closeSync(this.fd);
  }
}

abstract class SinkDecorator implements Sink {
  // Decorator base: forwards everything by default.
  constructor(protected readonly inner: Sink) {}
  write(data: Uint8Array) {
    this.inner.write(data);
  }
  close() {
    this.inner.close();
  }
}

class GzipSink extends SinkDecorator {
  private readonly chunks: Uint8Array[] = [];
  override write(data: Uint8Array) {
    this.chunks.push(data); // buffered: gzipSync needs the whole payload
  }
  override close() {
    this.inner.write(gzipSync(Buffer.concat(this.chunks)));
    super.close();
  }
}

class ChecksumSink extends SinkDecorator {
  readonly sha256: Hash = createHash("sha256");
  override write(data: Uint8Array) {
    this.sha256.update(data);
    super.write(data);
  }
}

// Checksum OUTSIDE gzip: hashes the uncompressed CSV the reader will see.
const sink = new ChecksumSink(new GzipSink(new FileSink("orders.csv.gz")));
sink.write(new TextEncoder().encode("id,total\n1,42.00\n2,13.50\n"));
sink.close();
console.log("csv sha256:", sink.sha256.digest("hex"));  // csv sha256: fb4e9b18d1f8abcfb6f5c1fd3be3dec4a199cc590cd430ff9041fd83b2338a12
```

> **Diagram:** `decorator-order-checksum` — Same two decorators, different order, a different checksum. `ChecksumSink(GzipSink(FileSink))`: write 25 bytes of CSV → `ChecksumSink` hashes the 25 CSV bytes → `GzipSink` compresses → `FileSink` → `csv sha256: fb4e9b18...`. `GzipSink(ChecksumSink(FileSink))`: write → `GzipSink` compresses → `ChecksumSink` hashes the compressed bytes → `FileSink` → `file sha256: a57373c9...`.

#### When to Use It & How to Approach Problems with It

1. **Need caching, retries or timing around a call?** Wrap it in an object with the same interface instead of editing it.
2. **Stacking several?** Decide what each layer should see. Order changes the behaviour, such as a retry placed closest to the client.
3. **Surprised by the output?** Trace the calls from the outside in, then the returns from the inside out.
4. **Caching inside a method decorator?** Keep one cache per instance, or old objects may never be freed.

- **Strength — responsibilities combine freely.** Compression, checksums, encryption, metrics and rate limits are each one class, combined per use without a subclass per combination.
- **Strength — single responsibility per layer.** Each decorator is small, does one thing, and can be tested by wrapping a fake.
- **Weakness — order is semantic.** The two stacks above produce different checksums, and both are correct for different purposes. Document which one you meant.
- **Weakness — identity and type checks break.** A decorated object isn't `is` the original, and `isinstance(sink, FileSink)` is false, so code that checks concrete types stops working.

<a id="10-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `decorator` — The two arrows from Decorator to Component are the whole pattern: it is a component, and it wraps a component. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** you want to add behaviour around a call, such as logging, retries, caching or compression, without editing the class.
2. **Use it when** the extras are optional and can be combined. Three wrappers replace eight subclasses.
3. **Skip it when** the extra behaviour is always on. Put it in the class.
4. **Skip it when** the interface has thirty methods. Every wrapper has to forward all of them. Split the interface first.
5. **You have already used it in** `io.BufferedReader`, `gzip.open()`, Express middleware, and every Python `@decorator`.

> **Warning**
>
> **A GoF decorator must forward the *whole* interface,** including the methods it doesn't change. That's why the examples above use a forwarding base class. If you hand-write a decorator and forget one method, say `flush()`, then calls to it go nowhere, or raise `AttributeError` only on the code path that uses it. In Python, don't solve this with `__getattr__` forwarding alone, because special methods like `__enter__`, `__iter__` and `__len__` bypass it (section 3).

### Questions

1. Write a `ttl_cache` decorator for methods

Write a `ttl_cache(seconds)` decorator for methods that caches results per instance and per arguments. What goes wrong with the obvious `functools.lru_cache` approach?

#### 1. Per-Instance TTL Cache **No memory leak**

`@functools.lru_cache` on a method looks right, but the cache lives on the *function*, which belongs to the class, and the key includes `self`. So every instance that ever called the method is **kept alive by the cache** until it's evicted. With an unbounded cache, that's never: a memory leak in a long-running service. Linters warn about it (flake8-bugbear's B019). It also can't expire entries by age. The fix is to keep a separate cache **per instance**, stored in a `WeakKeyDictionary` (Python) or a `WeakMap` (TypeScript), so an instance's cache disappears when the instance does. Each entry stores its timestamp, so it can expire. Use a monotonic clock, because wall-clock time can jump backwards. Arguments must be hashable, or serialisable for the key.

```python
import functools
import time
import weakref

def ttl_cache(seconds: float):
    def decorate(method):
        caches: weakref.WeakKeyDictionary = weakref.WeakKeyDictionary()  # dies with each instance

        @functools.wraps(method)
        def wrapper(self, *args):
            cache = caches.setdefault(self, {})
            now = time.monotonic()  # immune to wall-clock jumps
            hit = cache.get(args)
            if hit is not None and now - hit[0] < seconds:
                return hit[1]
            value = method(self, *args)
            cache[args] = (now, value)
            return value

        return wrapper

    return decorate

class RatesClient:
    def __init__(self) -> None:
        self.calls = 0

    @ttl_cache(seconds=60)
    def rate(self, currency: str) -> float:
        self.calls += 1
        return {"EUR": 1.08, "JPY": 0.0067}[currency]

client = RatesClient()
client.rate("EUR")
client.rate("EUR")
assert client.calls == 1  # the second call was served from the cache
```

```typescript
export function ttlCache(seconds: number) {
  return function <This extends object, A extends unknown[], R>(
    method: (this: This, ...args: A) => R,
    _context: ClassMethodDecoratorContext<This, (this: This, ...args: A) => R>,
  ) {
    const caches = new WeakMap<This, Map<string, { at: number; value: R }>>(); // dies with each instance
    return function (this: This, ...args: A): R {
      let cache = caches.get(this);
      if (!cache) caches.set(this, (cache = new Map()));
      const key = JSON.stringify(args);
      const now = performance.now(); // monotonic: immune to wall-clock jumps
      const hit = cache.get(key);
      if (hit && now - hit.at < seconds * 1000) return hit.value;
      const value = method.call(this, ...args);
      cache.set(key, { at: now, value });
      return value;
    };
  };
}

class RatesClient {
  calls = 0;

  @ttlCache(60) // TypeScript 5.0+ standard decorators
  rate(currency: string): number {
    this.calls++;
    return ({ EUR: 1.08, JPY: 0.0067 } as Record<string, number>)[currency];
  }
}

const client = new RatesClient();
client.rate("EUR");
client.rate("EUR");
console.assert(client.calls === 1); // the second call was served from the cache
```

2. What does this print, and why does the order of the two decorators matter?

#### 1. Trace the Wrapping Order **Outside-in, then inside-out**

Decorators are applied **from the bottom up**, so `f` is wrapped by `inner` first and by `outer` last. At call time you enter from the outside: `outer` starts, then `inner`, then the function, and they finish in reverse. TypeScript code usually wraps by calling functions, so the order is the nesting you can see.

```python
import functools

def tag(name):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args):
            print(f"{name}: start")
            result = fn(*args)
            print(f"{name}: end")
            return result
        return wrapper
    return decorate

@tag("outer")
@tag("inner")
def work():
    print("working")

work()
# outer: start
# inner: start
# working
# inner: end
# outer: end
```

```typescript
type Fn = () => void;

const tag =
  (name: string, fn: Fn): Fn =>
  () => {
    console.log(`${name}: start`);
    fn();
    console.log(`${name}: end`);
  };

const work = tag("outer", tag("inner", () => console.log("working")));

work();
// outer: start
// inner: start
// working
// inner: end
// outer: end
```

> **Interactive animation:** `q-10-decorator-order`

3. In what order do you stack a cache, a retry and a timer?

You wrap an API client with a cache, a retry and a timer. In which order do you stack them?

#### 1. Ask What Each Layer Sees **Retry closest to client**

Think about what each layer should **see**. From the outside in, a good default is *timer, cache, retry, client*.

1. **Timer outside** measures what the user experiences, including cache hits and retries.
2. **Cache before retry,** so a hit returns at once and never enters the retry loop.
3. **Retry closest to the client,** so only real network failures are repeated.

Now swap two layers and see what breaks. With retry *outside* the timer, each attempt is measured alone, and a request that took three tries looks fast. With the cache *inside* the retry, nothing is wrong at first, but every cached read pays for the retry logic. There's no single correct order, so write the reason next to the line that builds the stack.

<a id="unit-4"></a>

## Unit 4 — Everyday Behavioural Patterns & Recap

Swapping algorithms, broadcasting events, modelling actions and lifecycles — followed by a one-screen Basic recap.

<a id="11-strategy"></a>

## 11. Strategy

### Theory

- **Participants** `Context · Strategy · ConcreteStrategy` <!-- ok -->
- **Chosen** `at runtime, from outside` <!-- great -->
- **Stateless strategies** `can be shared, or be functions` <!-- good -->
- **Hidden contract** `comparators must be consistent` <!-- bad -->

**Intent:** *define a family of algorithms, encapsulate each one, and make them interchangeable. Strategy lets the algorithm vary independently from clients that use it.* The **Context** holds a **Strategy** and delegates one step of its work to it, and **ConcreteStrategies** implement that step in different ways. This section covers the decisions that come after: how a strategy gets the data it needs, who picks it, and what promises a strategy has to keep.

**How a strategy gets its data.** The context can *push* exactly the values the algorithm needs (`cost(weight, subtotal)`), or it can pass *itself* so the strategy can pull what it needs (`cost(cart)`). Pushing keeps strategies independent of the context, but every new strategy that needs another value changes the interface. Passing the context is more flexible, but couples each strategy to the context's shape. A good middle ground is a small, purpose-built input object. **Who picks the strategy.** Usually configuration, through a registry (section 6), or a *selector* that chooses per request. **Sharing.** A strategy with no per-call state can be one shared instance, or simply a function. Standard libraries are full of function strategies: `sorted(key=...)`, `functools.cmp_to_key`, `Array.prototype.sort(compare)`. Passport.js even calls its authentication plug-ins "strategies".

> **Analogy** 🗺️
>
> **Picture it — a maps app**
>
> You type the destination once, then tap *car*, *bike* or *walk*. The map, the ETA and the turn-by-turn screen all stay the same. Only the route-finding algorithm changes. When the team added *public transport*, they didn't rewrite the app — they wrote one more routing strategy and added one more button.

> **Diagram:** `strategy-table-picks-compressor` — The Table Picks the Strategy — ResponseWriter Never Asks Which One. encode(body, "text/html") → BY_CONTENT_TYPE picks Gzip(level=9) → compress(body) → ("gzip", 43 bytes). JSON gets Gzip(level=6) and PNG gets Identity().

> **Interactive animation:** `strategy-swap` — rendered by the page script in the HTML version.

**Strategy — compression chosen per content type, as classes or functions**

```python
import gzip
import zlib
from dataclasses import dataclass
from typing import Callable, Protocol

class Compressor(Protocol):  # the Strategy interface
    name: str
    def compress(self, data: bytes) -> bytes: ...

@dataclass(frozen=True)
class Gzip:  # configured strategy: a class earns its keep here
    level: int = 6
    name: str = "gzip"

    def compress(self, data: bytes) -> bytes:
        return gzip.compress(data, compresslevel=self.level)

@dataclass(frozen=True)
class Identity:
    name: str = "identity"

    def compress(self, data: bytes) -> bytes:
        return data

# Selection lives in one table, not in the context.
BY_CONTENT_TYPE: dict[str, Compressor] = {
    "text/html": Gzip(level=9),
    "application/json": Gzip(level=6),
    "image/png": Identity(),  # already compressed: don't waste CPU
}

class ResponseWriter:  # the Context
    def __init__(self, choose: Callable[[str], Compressor]) -> None:
        self._choose = choose

    def encode(self, body: bytes, content_type: str) -> tuple[str, bytes]:
        strategy = self._choose(content_type)
        return strategy.name, strategy.compress(body)

writer = ResponseWriter(lambda ct: BY_CONTENT_TYPE.get(ct, Identity()))
encoding, payload = writer.encode(b"<p>hello</p>" * 100, "text/html")
print(encoding, len(payload))  # gzip 43

# The same idea with a plain function as the strategy:
deflate: Callable[[bytes], bytes] = lambda data: zlib.compress(data, 6)
```

```typescript
import { gzipSync } from "node:zlib";

interface Compressor {
  // The Strategy interface.
  readonly name: string;
  compress(data: Uint8Array): Uint8Array;
}

class Gzip implements Compressor {
  // Configured strategy: a class earns its keep here.
  readonly name = "gzip";
  constructor(private readonly level = 6) {}
  compress(data: Uint8Array) {
    return gzipSync(data, { level: this.level });
  }
}

const identity: Compressor = { name: "identity", compress: (data) => data }; // a plain object works too

// Selection lives in one table, not in the context.
const BY_CONTENT_TYPE: Record<string, Compressor> = {
  "text/html": new Gzip(9),
  "application/json": new Gzip(6),
  "image/png": identity, // already compressed: don't waste CPU
};

class ResponseWriter {
  // The Context.
  constructor(private readonly choose: (contentType: string) => Compressor) {}

  encode(body: Uint8Array, contentType: string): [string, Uint8Array] {
    const strategy = this.choose(contentType);
    return [strategy.name, strategy.compress(body)];
  }
}

const writer = new ResponseWriter((ct) => BY_CONTENT_TYPE[ct] ?? identity);
const [encoding, payload] = writer.encode(new TextEncoder().encode("<p>hello</p>".repeat(100)), "text/html");
console.log(encoding, payload.length);  // gzip 43
```

#### When to Use It & How to Approach Problems with It

1. **An `if` chain picks between ways to do one step?** Make each branch a strategy and choose it from outside.
2. **No per-call state?** A function is enough. A dictionary of functions gives one line per method.
3. **What should the strategy receive?** Only the values it needs, or a small input object, so it stays independent of the context.
4. **Does the object swap its own behaviour as it changes?** That is State ([topic 14](#14-state)), not Strategy.

- **Strength — algorithms are isolated and testable.** Each one can be benchmarked and tested on its own, and the context's tests just use a stub strategy.
- **Strength — runtime choice.** Per customer, per request, per experiment arm: the context is the same, and only the object it receives changes.
- **Weakness — the interface must fit every algorithm.** If one strategy needs data the others don't, the interface either grows for everyone or the context gets passed in whole.
- **Weakness — selection logic can sprawl.** The `if/elif` you removed can reappear in the selector. Keep selection data-driven, in a table, wherever possible.

<a id="11-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `strategy` — The context holds one strategy, chosen from outside, and never asks which one it is. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** the same step can be done in several ways, and the choice comes from data, configuration or the user.
2. **Use it when** an `if` / `elif` on a type or mode appears in more than one place.
3. **Use a plain function** when the strategy has one method and no state. A class adds nothing.
4. **Skip it when** there are two fixed branches that never change. An `if` is easier to read.
5. **You have already used it in** `sorted(key=...)`, `Array.prototype.sort(compare)`, and pluggable authentication such as Passport.js.

> **Warning**
>
> **A comparator is a strategy with a contract, and breaking it breaks sorting.** `items.sort((a, b) => a.price > b.price)` is a classic JavaScript bug. The callback returns `true` or `false`, which become `1` or `0` and never a negative number, so the sort gets inconsistent answers and returns a wrongly ordered array, with no error. A comparator must return negative, zero or positive, and must be *consistent*: if `a < b` and `b < c`, then `a < c`. Python avoids the trap by preferring `key=` functions. Do the same in TypeScript: `(a, b) => a.price - b.price`.

### Questions

1. Route card payments to the cheapest provider, with fallback

Route each card payment to the cheapest provider that supports its card network and country, and fall back to the next cheapest when a provider is down. Design it with Strategy.

#### 1. Composed Strategies **Two separate variations**

There are two separate variations here, so use two strategies. Each **provider** is a strategy for *how* to charge, behind one `charge()` interface. The **routing policy** is a strategy for *which* providers to try, and in what order. It's a function from a payment to a ranked list, and you might swap "cheapest first" for "highest approval rate first" in an experiment. The fallback behaviour is itself a strategy that *composes* others: a `FallbackGateway` implements `charge()` by trying each ranked provider until one succeeds. That's the same move as `FreeOver` wrapping another rule (a decorator-like strategy). The checkout only ever sees one `PaymentGateway`. Fall back only on errors that prove the payment was *not* made, such as a refused connection. A decline is a real answer, so stop there. A **timeout** is the dangerous case: the first provider may have taken the money already, and charging a second one can bill the customer twice. Check the first payment's status, using its idempotency key, before you move on.

```python
from dataclasses import dataclass
from typing import Callable, Protocol

class ProviderDown(Exception):
    """The provider couldn't be reached: safe to try another one."""

@dataclass(frozen=True)
class Payment:
    amount_cents: int
    network: str  # "visa", "amex", ...
    country: str

class Provider(Protocol):
    name: str
    fee_bps: int  # basis points
    networks: frozenset[str]
    def charge(self, payment: Payment) -> str: ...

Router = Callable[[Payment, list[Provider]], list[Provider]]

def cheapest_first(payment: Payment, providers: list[Provider]) -> list[Provider]:
    eligible = [p for p in providers if payment.network in p.networks]
    return sorted(eligible, key=lambda p: p.fee_bps)

class FallbackGateway:  # a strategy composed of strategies
    def __init__(self, providers: list[Provider], route: Router = cheapest_first) -> None:
        self._providers, self._route = providers, route

    def charge(self, payment: Payment) -> str:
        tried = []
        for provider in self._route(payment, self._providers):
            try:
                return provider.charge(payment)  # a decline raises something else and stops here
            except ProviderDown:
                tried.append(provider.name)  # only "unavailable" moves on to the next one
        raise ProviderDown(f"no provider available (tried {tried or 'none eligible'})")

@dataclass
class FakeProvider:
    name: str
    fee_bps: int
    networks: frozenset[str]
    up: bool = True

    def charge(self, payment: Payment) -> str:
        if not self.up:
            raise ProviderDown(self.name)
        return f"{self.name}:{payment.amount_cents}"

gateway = FallbackGateway([
    FakeProvider("acme", 140, frozenset({"visa", "mastercard"}), up=False),
    FakeProvider("zenpay", 175, frozenset({"visa", "amex"})),
])
print(gateway.charge(Payment(4_200, "visa", "GB")))  # acme is down, so zenpay:4200
```

```typescript
export class ProviderDown extends Error {}

interface Payment {
  amountCents: number;
  network: string;
  country: string;
}

interface Provider {
  readonly name: string;
  readonly feeBps: number;
  readonly networks: ReadonlySet<string>;
  charge(payment: Payment): Promise<string>;
}

type Router = (payment: Payment, providers: Provider[]) => Provider[];

export const cheapestFirst: Router = (payment, providers) =>
  providers.filter((p) => p.networks.has(payment.network)).sort((a, b) => a.feeBps - b.feeBps);

export class FallbackGateway {
  // A strategy composed of strategies.
  constructor(private readonly providers: Provider[], private readonly route: Router = cheapestFirst) {}

  async charge(payment: Payment): Promise<string> {
    const tried: string[] = [];
    for (const provider of this.route(payment, this.providers)) {
      try {
        return await provider.charge(payment); // a decline throws something else and stops here
      } catch (err) {
        if (!(err instanceof ProviderDown)) throw err;
        tried.push(provider.name); // only "unavailable" moves on to the next one
      }
    }
    throw new ProviderDown(`no provider available (tried ${tried.join(", ") || "none eligible"})`);
  }
}

const fake = (name: string, feeBps: number, networks: string[], up = true): Provider => ({
  name,
  feeBps,
  networks: new Set(networks),
  async charge(p) {
    if (!up) throw new ProviderDown(name);
    return `${name}:${p.amountCents}`;
  },
});

const gateway = new FallbackGateway([fake("acme", 140, ["visa", "mastercard"], false), fake("zenpay", 175, ["visa", "amex"])]);
console.log(await gateway.charge({ amountCents: 4200, network: "visa", country: "GB" })); // zenpay:4200
```

2. Replace a shipping-cost `if` chain with strategies

Replace this growing `if` / `elif` chain for shipping costs with strategies, using as little code as possible.

#### 1. Dictionary of Functions **One line per method**

Each branch is a small calculation with the same inputs, so each one can be a **function**. Put them in a dictionary, and the chain becomes a lookup. Adding a method is one line, the list of methods can be shown in a menu, and each rule can be tested on its own. Amounts are whole cents, so nothing is lost to rounding.

```python
from collections.abc import Callable

Rule = Callable[[int], int]  # weight in grams -> cost in cents

SHIPPING: dict[str, Rule] = {
    "pickup": lambda grams: 0,
    "standard": lambda grams: 399 + 50 * (grams // 1000),
    "express": lambda grams: 999 + 80 * (grams // 1000),
}

def shipping_cost(method: str, grams: int) -> int:
    if method not in SHIPPING:
        raise ValueError(f"unknown method {method!r}, choose from {sorted(SHIPPING)}")
    return SHIPPING[method](grams)

print(shipping_cost("standard", 2500))  # 499
print(min(SHIPPING, key=lambda m: shipping_cost(m, 2500)))  # pickup
```

```typescript
// weight in grams -> cost in cents
const shipping = {
  pickup: () => 0,
  standard: (grams: number) => 399 + 50 * Math.floor(grams / 1000),
  express: (grams: number) => 999 + 80 * Math.floor(grams / 1000),
} satisfies Record<string, (grams: number) => number>;

type Method = keyof typeof shipping; // "pickup" | "standard" | "express"

const shippingCost = (method: Method, grams: number): number => shipping[method](grams);

console.log(shippingCost("standard", 2500)); // 499
// shippingCost("teleport", 1); // compile error: not assignable to parameter of type Method
```

> **Interactive animation:** `q-11-shipping-dict`

3. Strategy, State and Template Method all swap behaviour. When do you use which?

#### 1. Ask Who Chooses **Outside, itself or subclass**

1. **Strategy:** someone *outside* chooses one algorithm, and it usually stays the same during the call. Strategies don't know about each other.
2. **State:** the object changes its *own* behaviour as events arrive. States do know about each other, because each one decides what comes next.
3. **Template Method:** the *order* of steps is fixed in a base class, and subclasses fill in some of the steps. The choice is made when you write the class, not at runtime.

A quick test is to ask "who makes the change, and when?". The caller, per call: Strategy. The object, over time: State. The programmer, once: Template Method.

<a id="12-observer"></a>

## 12. Observer

### Theory

- **Notification model** `push data, or let them pull` <!-- ok -->
- **Delivery** `synchronous by default` <!-- bad -->
- **Leak-proof subscriptions** `weak refs or an unsubscribe` <!-- good -->
- **Pub/sub adds** `a broker and topics` <!-- ok -->

**Intent:** *define a one-to-many dependency between objects so that when one object changes state, all its dependents are notified and updated automatically.* Underneath any event bus or pub/sub mechanism are four design decisions that every real implementation has to make on purpose.

**Push or pull.** In the *push* model, the subject sends the changed data with the notification. In the *pull* model, it sends only "something changed", and observers read what they need from the subject. Push is simpler and avoids extra calls. Pull lets each observer decide what it needs, but it can read state that has changed *again* since the notification. **Synchronous or asynchronous.** Synchronous delivery runs observers in the publisher's call stack, which is simple, ordered and debuggable, but slow observers block the publisher. Asynchronous delivery queues notifications, which decouples timing but gives up ordering guarantees and immediate errors. **Lifetime.** A subject holding strong references keeps every observer alive. That's the *lapsed listener* leak, the most common Observer bug. **Re-entrancy.** An observer that changes the subject, or publishes another event, while a notification is in progress can see half-updated state or loop forever.

Observer is in-process and direct: the subject keeps the list of observers itself. **Publish/subscribe** puts a broker in the middle with named *topics*, so publishers and subscribers don't even share a reference to each other. That's what message buses and Kafka provide across processes. RxJS-style reactive streams combine Observer with Iterator: an observable is a stream of values over time, with operators like `map` and `filter`.

> **Analogy** 📰
>
> **Picture it — a newspaper subscription**
>
> The paper doesn't know who you are beyond an address on a list. You subscribe, and the paper arrives every morning; you cancel, and it stops. The newsroom doesn't change how it writes the paper when a new reader signs up. But if you move house and forget to cancel, papers keep piling up at an empty address — the classic Observer memory leak.

> **Diagram:** `observer-weak-method-lists` — A Deleted Observer Stays Silent — Its Method Was Held Weakly. price.set(899) → log lambda (held strongly), then badge.render (held weakly). After del badge and stop_log(), price.set(799) reaches nobody.

> **Interactive animation:** `observer-notify` — rendered by the page script in the HTML version.

**Observer — an observable value with leak-proof subscriptions**

```python
import weakref
from typing import Callable, Generic, TypeVar

T = TypeVar("T")

class Observable(Generic[T]):
    """Holds a value; notifies observers (push model) when it changes."""

    def __init__(self, value: T) -> None:
        self._value = value
        self._functions: list[Callable[[T, T], None]] = []
        self._methods: list[weakref.WeakMethod] = []  # don't keep observer objects alive

    @property
    def value(self) -> T:
        return self._value

    def set(self, new: T) -> None:
        old, self._value = self._value, new
        if old == new:
            return  # no change, no notification
        self._methods = [ref for ref in self._methods if ref() is not None]  # drop dead observers
        for fn in [*self._functions, *(ref() for ref in self._methods)]:
            if fn is not None:
                fn(old, new)

    def subscribe(self, fn: Callable[[T, T], None]) -> Callable[[], None]:
        if hasattr(fn, "__self__"):  # a bound method: hold it weakly
            ref = weakref.WeakMethod(fn)
            self._methods.append(ref)
            return lambda: ref in self._methods and self._methods.remove(ref)
        self._functions.append(fn)
        return lambda: fn in self._functions and self._functions.remove(fn)

class PriceBadge:
    def __init__(self, price: Observable[int]) -> None:
        price.subscribe(self.render)  # weakly held: the badge can be garbage-collected

    def render(self, old: int, new: int) -> None:
        print(f"badge: {old} -> {new}")

price = Observable(999)
badge = PriceBadge(price)
stop_log = price.subscribe(lambda old, new: print(f"log: price changed by {new - old}"))
price.set(899)  # badge and log both notified
# log: price changed by -100
# badge: 999 -> 899
del badge  # no unsubscribe needed for the weakly held method
stop_log()
price.set(799)  # nobody is listening any more
```

```typescript
type Listener<T> = (oldValue: T, newValue: T) => void;

export class Observable<T> {
  private readonly target = new EventTarget();

  constructor(private current: T) {}

  get value(): T {
    return this.current;
  }

  set(next: T): void {
    const previous = this.current;
    if (Object.is(previous, next)) return; // no change, no notification
    this.current = next;
    this.target.dispatchEvent(new CustomEvent("change", { detail: [previous, next] }));
  }

  // Unsubscribe by aborting the signal: one AbortController can end many subscriptions at once.
  subscribe(listener: Listener<T>, signal?: AbortSignal): void {
    this.target.addEventListener(
      "change",
      (event) => {
        const [previous, next] = (event as CustomEvent<[T, T]>).detail;
        listener(previous, next);
      },
      { signal },
    );
  }
}

const price = new Observable(999);
const widgetLifetime = new AbortController(); // tied to a UI component's lifetime

price.subscribe((old, next) => console.log(`badge: ${old} -> ${next}`), widgetLifetime.signal);
price.subscribe((old, next) => console.log(`log: price changed by ${next - old}`), widgetLifetime.signal);
price.set(899); // both notified
widgetLifetime.abort(); // the component unmounts: every subscription it made ends
price.set(799); // nobody is listening any more
```

#### When to Use It & How to Approach Problems with It

1. **"When this happens, also do that"?** Let the subject notify listeners it does not know.
2. **Must the step succeed?** Call it directly, like reserving stock. Keep observers for reactions that may fail on their own.
3. **Publishing an event?** Loop over a copy of the listeners and collect errors, so one failure does not stop the rest.
4. **Memory keeps growing?** Look for listeners that subscribed and never unsubscribed.

- **Strength — subjects stay ignorant of observers.** New reactions don't touch the subject, and the dependency points from the observers to the subject.
- **Strength — it composes into larger systems.** UI data binding, reactive streams, domain events and pub/sub all build on the same idea.
- **Weakness — cascades are hard to follow.** An observer that updates another observable that notifies more observers can turn one change into an avalanche nobody can trace.
- **Weakness — lifetime is everyone's problem.** Without weak references or disciplined unsubscription, observers outlive their usefulness and leak memory.

<a id="12-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `observer` — The subject knows only the Observer interface, so new observers don't change it. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** one change must trigger several reactions, and the list of reactions keeps growing.
2. **Use it when** the source must not depend on who listens, for example a domain model that shouldn't know about the UI.
3. **Skip it when** there is exactly one reaction, or the result of the reaction matters. Call the function directly.
4. **Always plan the end:** who unsubscribes, and when?
5. **You have already used it in** `addEventListener`, Node's `EventEmitter`, Django signals, and reactive state in Vue or MobX.

> **Warning**
>
> **`weakref.ref(obj.method)` is dead the moment you create it.** Each `obj.method` access builds a *new* bound-method object, and nothing else refers to that object, so the weak reference to it is cleared immediately and the observer never fires. Use `weakref.WeakMethod(obj.method)`, which holds the instance and the function separately, as `Observable.subscribe` does. In JavaScript, prefer explicit unsubscription, such as an `AbortSignal` or a returned dispose function. `WeakRef` cleanup timing is up to the garbage collector, so code shouldn't depend on it.

### Questions

1. Make event dispatch safe when observers change the bus

While a subject is notifying its observers, one observer publishes another event on the same bus, and another observer unsubscribes itself. What can go wrong, and how do you make dispatch safe?

#### 1. Re-Entrancy-Safe Dispatcher **Three hazards handled**

Three things go wrong with naive, re-entrant dispatch. **Ordering:** the nested event is delivered *in the middle* of the outer one, so some observers see event B before they've seen event A. **Mutation during iteration:** an observer that unsubscribes changes the list being looped over, so the next observer can be skipped, or the language raises an error. **Unbounded recursion:** two observers that each publish in response to the other loop until the stack overflows. The fix is a **dispatch queue**. `publish` appends to a queue. If no dispatch is running, it drains the queue in order, and each event is delivered to a *snapshot* of the subscribers taken when it's dispatched. Events published during dispatch wait in the queue, so every observer sees events in the order they were published. A cap on events per drain turns runaway loops into a clear error.

```python
from collections import deque
from typing import Callable

Handler = Callable[[str, dict], None]

class SafeBus:
    MAX_EVENTS_PER_DRAIN = 10_000

    def __init__(self) -> None:
        self._handlers: dict[str, list[Handler]] = {}
        self._queue: deque[tuple[str, dict]] = deque()
        self._draining = False

    def subscribe(self, event: str, handler: Handler) -> Callable[[], None]:
        self._handlers.setdefault(event, []).append(handler)
        return lambda: handler in self._handlers[event] and self._handlers[event].remove(handler)

    def publish(self, event: str, payload: dict) -> None:
        self._queue.append((event, payload))
        if self._draining:  # nested publish: it waits its turn
            return
        self._draining = True
        try:
            delivered = 0
            while self._queue:
                name, data = self._queue.popleft()
                for handler in list(self._handlers.get(name, [])):  # snapshot of subscribers
                    handler(name, data)
                delivered += 1
                if delivered > self.MAX_EVENTS_PER_DRAIN:
                    raise RuntimeError("event storm: observers are publishing in a loop")
        finally:
            self._draining = False
            self._queue.clear()

bus, seen = SafeBus(), []
bus.subscribe("a", lambda n, d: (seen.append("A1"), bus.publish("b", {})))
bus.subscribe("a", lambda n, d: seen.append("A2"))
bus.subscribe("b", lambda n, d: seen.append("B"))
bus.publish("a", {})
print(seen)  # ['A1', 'A2', 'B']: every observer saw A before anyone saw B
```

```typescript
type Handler = (name: string, payload: unknown) => void;

export class SafeBus {
  static readonly MAX_EVENTS_PER_DRAIN = 10_000;
  private readonly handlers = new Map<string, Handler[]>();
  private readonly queue: [string, unknown][] = [];
  private draining = false;

  subscribe(event: string, handler: Handler): () => void {
    const list = this.handlers.get(event) ?? [];
    this.handlers.set(event, [...list, handler]);
    return () => this.handlers.set(event, (this.handlers.get(event) ?? []).filter((h) => h !== handler));
  }

  publish(event: string, payload: unknown): void {
    this.queue.push([event, payload]);
    if (this.draining) return; // nested publish: it waits its turn
    this.draining = true;
    try {
      let delivered = 0;
      while (this.queue.length) {
        const [name, data] = this.queue.shift()!;
        for (const handler of [...(this.handlers.get(name) ?? [])]) handler(name, data); // snapshot
        if (++delivered > SafeBus.MAX_EVENTS_PER_DRAIN) throw new Error("event storm: observers are publishing in a loop");
      }
    } finally {
      this.draining = false;
      this.queue.length = 0;
    }
  }
}

const bus = new SafeBus();
const seen: string[] = [];
bus.subscribe("a", () => {
  seen.push("A1");
  bus.publish("b", {});
});
bus.subscribe("a", () => seen.push("A2"));
bus.subscribe("b", () => seen.push("B"));
bus.publish("a", {});
console.log(seen); // ['A1', 'A2', 'B']: every observer saw A before anyone saw B
```

2. Write an event bus where one failing listener doesn't stop others

Write a small event bus with `on`, `once` and `emit`, where one failing listener doesn't stop the others.

#### 1. Copy Listeners, Collect Errors **Everyone gets told**

Three details separate a toy from a usable bus. `on` returns a function that **unsubscribes**, so callers can't lose the reference they need. `emit` loops over a **copy** of the listeners, so a listener can remove itself while it runs. And errors are **collected** and reported after everyone has been told, because one broken listener shouldn't hide the event from the rest. `once` is then just a listener that unsubscribes itself first.

```python
from collections import defaultdict
from collections.abc import Callable
from typing import Any

Listener = Callable[[Any], object]

class EventBus:
    def __init__(self) -> None:
        self._listeners: dict[str, list[Listener]] = defaultdict(list)

    def on(self, event: str, listener: Listener) -> Callable[[], None]:
        self._listeners[event].append(listener)
        return lambda: self._listeners[event].remove(listener)

    def once(self, event: str, listener: Listener) -> None:
        def wrapper(payload: Any) -> None:
            off()
            listener(payload)
        off = self.on(event, wrapper)

    def emit(self, event: str, payload: Any) -> list[Exception]:
        errors = []
        for listener in list(self._listeners[event]):  # a copy: safe if one leaves
            try:
                listener(payload)
            except Exception as err:
                errors.append(err)
        return errors

bus = EventBus()
bus.once("paid", lambda p: print("first payment:", p))
bus.on("paid", lambda p: 1 / 0)
bus.on("paid", lambda p: print("receipt for", p))

print(bus.emit("paid", 20))
# first payment: 20
# receipt for 20
# [ZeroDivisionError('division by zero')]
bus.emit("paid", 35)  # receipt for 35
```

```typescript
type Listener<T> = (payload: T) => void;

class EventBus<Events extends object> {
  readonly #listeners = new Map<keyof Events, Set<Listener<any>>>();

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    const set = this.#listeners.get(event) ?? new Set();
    this.#listeners.set(event, set.add(listener));
    return () => void set.delete(listener);
  }

  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void {
    const off = this.on(event, (payload) => {
      off();
      listener(payload);
    });
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): unknown[] {
    const errors: unknown[] = [];
    // A copy: safe if a listener leaves while we loop.
    for (const listener of [...(this.#listeners.get(event) ?? [])]) {
      try {
        listener(payload);
      } catch (err) {
        errors.push(err);
      }
    }
    return errors;
  }
}

const bus = new EventBus<{ paid: number }>();
bus.once("paid", (p) => console.log("first payment:", p));
bus.on("paid", () => {
  throw new Error("broken listener");
});
bus.on("paid", (p) => console.log("receipt for", p));

console.log(bus.emit("paid", 20).length, "error");
// first payment: 20
// receipt for 20
// 1 error
bus.emit("paid", 35); // receipt for 35
```

> **Interactive animation:** `q-12-safe-emit`

3. Which reactions to "Order placed" belong in observers?

"Order placed" should send an e-mail, update stock and give loyalty points. Which of these belong in observers, and which should be direct calls?

#### 1. Ask What Failure Means **Stock is a direct call**

Ask what happens if the reaction **fails**. If stock can't be reserved, the order must not be placed, so that step is part of the operation: call it directly, inside the same transaction. The e-mail and the points may arrive a minute later without harm, so they're good observers. They should also run **after** the order is saved, otherwise a customer can get an e-mail for an order that was rolled back (section 33 shows how to make that reliable). In short: *must succeed together* means a direct call, and *should happen eventually* means an event.

<a id="13-command"></a>

## 13. Command

### Theory

- **Participants** `Command · Receiver · Invoker · Client` <!-- ok -->
- **Naming** `imperative: ReserveStock` <!-- ok -->
- **Commands compose into** `macro commands` <!-- good -->
- **Across processes, send** `data, never live objects` <!-- bad -->

**Intent:** *encapsulate a request as an object, thereby letting you parameterise clients with different requests, queue or log requests, and support undoable operations.* There are four roles. The **Command** has an `execute()` method, and often `undo()`. The **Receiver** is the object that actually does the work, like a document, a wallet or an inventory. The **Invoker** triggers commands without knowing what they do: a button, a scheduler, a queue worker, an undo manager. The **Client** creates the command and connects it to its receiver. The animation shows the classic undo and redo design: two stacks, where any new command clears the redo stack. The ideas below are what you need for production systems.

**Commands versus events.** A command is a *request* that may be refused, so it's named in the imperative: `ReserveStock`, `ChargeCard`. An event is a *fact* that already happened, named in the past tense: `StockReserved`. Keeping the two apart is the backbone of CQRS and message-driven systems. **Macro commands** are Composite applied to Command: a command made of commands, executed in order. If they need to be all-or-nothing, a failure part-way through undoes the completed ones in reverse. That's a small, in-process version of the *saga* pattern. **Two ways to undo:** a command can apply an *inverse* operation, like credit after debit, or restore a *snapshot* taken before it ran (Memento, section 29). Inverses are cheap but must be exact. Snapshots are simple but cost memory.

> **Analogy** 🧾
>
> **Picture it — a restaurant order slip**
>
> The waiter doesn't shout instructions straight into the chef's ear and hope they remember. They write the order on a paper slip and clip it to the rail. Because the request is now an object, the kitchen can queue it, reorder it, log it, or cross it off when a diner cancels.

> **Diagram:** `command-macro-rollback` — A Failed Macro Undoes the Finished Steps — Balance Returns to 50. wallet 50, stock 1 → Debit(30) leaves 20 → Reserve(2) raises out of stock → Debit is undone → wallet 50.

> **Interactive animation:** `command-undo` — rendered by the page script in the HTML version.

**Command — a macro command that rolls back on failure**

```python
from typing import Protocol

class Command(Protocol):
    def execute(self) -> None: ...
    def undo(self) -> None: ...

class Wallet:  # receiver
    def __init__(self, balance: int) -> None:
        self.balance = balance

    def debit(self, amount: int) -> None:
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

    def credit(self, amount: int) -> None:
        self.balance += amount

class Inventory:  # receiver
    def __init__(self, stock: dict[str, int]) -> None:
        self.stock = stock

    def take(self, sku: str, qty: int) -> None:
        if self.stock.get(sku, 0) < qty:
            raise ValueError(f"out of stock: {sku}")
        self.stock[sku] -= qty

    def put_back(self, sku: str, qty: int) -> None:
        self.stock[sku] += qty

class Debit:
    def __init__(self, wallet: Wallet, amount: int) -> None:
        self.wallet, self.amount = wallet, amount

    def execute(self) -> None:
        self.wallet.debit(self.amount)

    def undo(self) -> None:
        self.wallet.credit(self.amount)  # the exact inverse

class Reserve:
    def __init__(self, inventory: Inventory, sku: str, qty: int) -> None:
        self.inventory, self.sku, self.qty = inventory, sku, qty

    def execute(self) -> None:
        self.inventory.take(self.sku, self.qty)

    def undo(self) -> None:
        self.inventory.put_back(self.sku, self.qty)

class Macro:
    """A command made of commands: all of them happen, or none do."""

    def __init__(self, *steps: Command) -> None:
        self.steps = steps
        self._done: list[Command] = []

    def execute(self) -> None:
        self._done = []
        try:
            for step in self.steps:
                step.execute()
                self._done.append(step)
        except Exception:
            self.undo()  # roll back the completed steps
            raise

    def undo(self) -> None:
        for step in reversed(self._done):
            step.undo()
        self._done = []

wallet, inventory = Wallet(50), Inventory({"A-17": 1})
purchase = Macro(Debit(wallet, 30), Reserve(inventory, "A-17", 2))  # asks for 2, only 1 in stock
try:
    purchase.execute()
except ValueError as err:
    print(err, "| balance restored to", wallet.balance)  # out of stock: A-17 | balance restored to 50
```

```typescript
interface Command {
  execute(): void;
  undo(): void;
}

class Wallet {
  // Receiver.
  constructor(public balance: number) {}
  debit(amount: number) {
    if (amount > this.balance) throw new Error("insufficient funds");
    this.balance -= amount;
  }
  credit(amount: number) {
    this.balance += amount;
  }
}

class Inventory {
  // Receiver.
  constructor(private readonly stock: Map<string, number>) {}
  take(sku: string, qty: number) {
    if ((this.stock.get(sku) ?? 0) < qty) throw new Error(`out of stock: ${sku}`);
    this.stock.set(sku, this.stock.get(sku)! - qty);
  }
  putBack(sku: string, qty: number) {
    this.stock.set(sku, (this.stock.get(sku) ?? 0) + qty);
  }
}

const debit = (wallet: Wallet, amount: number): Command => ({
  execute: () => wallet.debit(amount),
  undo: () => wallet.credit(amount), // the exact inverse
});

const reserve = (inventory: Inventory, sku: string, qty: number): Command => ({
  execute: () => inventory.take(sku, qty),
  undo: () => inventory.putBack(sku, qty),
});

class Macro implements Command {
  // A command made of commands: all of them happen, or none do.
  private done: Command[] = [];
  constructor(private readonly steps: Command[]) {}

  execute(): void {
    this.done = [];
    try {
      for (const step of this.steps) {
        step.execute();
        this.done.push(step);
      }
    } catch (err) {
      this.undo(); // roll back the completed steps
      throw err;
    }
  }

  undo(): void {
    for (const step of this.done.reverse()) step.undo();
    this.done = [];
  }
}

const wallet = new Wallet(50);
const inventory = new Inventory(new Map([["A-17", 1]]));
try {
  new Macro([debit(wallet, 30), reserve(inventory, "A-17", 2)]).execute(); // asks for 2, only 1 in stock
} catch (err) {
  console.log((err as Error).message, "| balance restored to", wallet.balance); // out of stock: A-17 | ... 50
}
```

#### When to Use It & How to Approach Problems with It

1. **Need to undo, queue or log a request?** Turn it into a command object. If you only need to run it, use a function.
2. **Building undo and redo?** Keep two stacks, and clear the redo stack on every new command.
3. **Sending it to another process?** Send plain data, never live objects, and make the handler safe to run twice.
4. **Name it as an order,** like `ReserveStock`. A fact that already happened is an event, like `StockReserved`.

- **Strength — requests become data.** They can be queued, scheduled, logged for audit, replayed after a bug fix, or sent to another process.
- **Strength — invokers stay generic.** One undo manager, job runner or button class works for every command.
- **Weakness — two representations of every operation.** The direct method call and the command object must stay in step as the receiver evolves.
- **Weakness — rollback is only as good as the inverses.** An inverse that isn't exact, or a side effect that can't be reversed, like an email already sent, breaks all-or-nothing.

<a id="13-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `command` — The invoker runs commands without knowing the receiver. The command connects the two. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** an action must outlive the call: undo it, queue it, retry it, schedule it or log it.
2. **Use it when** buttons, menus and shortcuts should trigger the same action without knowing how it works.
3. **Skip it when** you only need to call something later in the same process. A closure does that.
4. **Decide early** whether the command stays in memory or crosses a process. Across a process it must be plain data.
5. **You have already used it in** job queues such as Celery and BullMQ, database migrations, and Redux actions.

> **Warning**
>
> **Commands that hold live object references can't cross a process boundary, and they go stale.** A `Debit(wallet, 30)` holding a `Wallet` object works in memory. Put it on a queue and you'd have to serialise the wallet *as it was*, and replaying it tomorrow would act on yesterday's balance. Commands that leave the process should carry **IDs and values**, like `{"wallet_id": "w-9", "amount": 30}`, and the handler should load the current state when it runs.

### Questions

1. Design job commands and handlers that are safe to retry

Background jobs are commands put on a queue and run by workers. The queue delivers at least once, so a job can run twice. Design the command format and the handler so retries are safe.

#### 1. Plain Data, Idempotent Handlers **At-least-once safe**

First, the command on the queue must be **plain data**, never a pickled object or a closure: a type name, a schema version, the arguments as IDs and values, and a unique **command ID**. Workers look up a handler for the type in a registry. That keeps producers and consumers independent, and lets you deploy new handler code without losing queued jobs. Second, because delivery is at least once, every handler must be **idempotent**. Before doing the work, the handler records the command ID in a table with a *unique constraint*, inside the same database transaction as the work itself. A redelivered command fails that insert and is acknowledged without being run again. Third, distinguish errors: a transient failure is re-raised so the queue retries it, and a permanent one, like a validation error, goes to a dead-letter queue instead of retrying forever.

```python
import json
import sqlite3
import uuid
from typing import Callable

HANDLERS: dict[str, Callable[[sqlite3.Connection, dict], None]] = {}

def handles(kind: str):
    def register(fn):
        HANDLERS[kind] = fn
        return fn
    return register

def make_command(kind: str, **args) -> str:  # what producers put on the queue: plain JSON
    return json.dumps({"id": str(uuid.uuid4()), "kind": kind, "version": 1, "args": args})

@handles("grant_credit")
def grant_credit(db: sqlite3.Connection, args: dict) -> None:
    db.execute("update accounts set credit = credit + ? where id = ?", (args["amount"], args["account_id"]))

def run(db: sqlite3.Connection, message: str) -> None:
    command = json.loads(message)
    with db:  # one transaction: the dedupe record and the work commit together
        try:
            db.execute("insert into processed_commands (id) values (?)", (command["id"],))
        except sqlite3.IntegrityError:
            return  # already processed: acknowledge and move on
        HANDLERS[command["kind"]](db, command["args"])

db = sqlite3.connect(":memory:")
db.executescript("""
    create table processed_commands (id text primary key);
    create table accounts (id text primary key, credit integer not null);
    insert into accounts values ('acc-1', 0);
""")
message = make_command("grant_credit", account_id="acc-1", amount=500)
run(db, message)
run(db, message)  # redelivered: safely ignored
print(db.execute("select credit from accounts").fetchone())  # (500,)
```

```typescript
import { randomUUID } from "node:crypto";

interface CommandMessage {
  id: string;
  kind: string;
  version: number;
  args: Record<string, unknown>;
}

interface Tx {
  // A database transaction: everything inside commits or rolls back together.
  insertProcessed(id: string): Promise<boolean>; // false if the id already exists (unique constraint)
  addCredit(accountId: string, amount: number): Promise<void>;
}
interface Db {
  transaction<T>(work: (tx: Tx) => Promise<T>): Promise<T>;
}

const handlers = new Map<string, (tx: Tx, args: Record<string, unknown>) => Promise<void>>();
handlers.set("grant_credit", (tx, args) => tx.addCredit(String(args.accountId), Number(args.amount)));

// What producers put on the queue: plain JSON.
export const makeCommand = (kind: string, args: Record<string, unknown>): string =>
  JSON.stringify({ id: randomUUID(), kind, version: 1, args } satisfies CommandMessage);

export async function run(db: Db, message: string): Promise<void> {
  const command = JSON.parse(message) as CommandMessage;
  const handler = handlers.get(command.kind);
  if (!handler) throw new Error(`no handler for ${command.kind}`); // permanent: dead-letter it
  await db.transaction(async (tx) => {
    // The dedupe record and the work commit together.
    if (!(await tx.insertProcessed(command.id))) return; // already processed: acknowledge and move on
    await handler(tx, command.args);
  });
}
```

2. Build undo and redo for a text field with two stacks

Build undo and redo for a text field with two stacks. What must happen to the redo stack when the user types something new?

#### 1. Two Stacks, One Rule **New typing clears redo**

Doing something moves a command onto the **undo** stack. Undo pops it, reverses it, and pushes it onto the **redo** stack. When the user types something *new*, the redo stack must be **cleared**. Its commands were recorded for a text that no longer exists, so replaying them would corrupt the document. That one line is the bug interviewers look for. The delete command shows a second detail: it has to remember **what it removed**, because "delete 3 characters" can't be reversed without them.

```python
from dataclasses import dataclass, field
from typing import Protocol

class Edit(Protocol):
    def apply(self, text: str) -> str: ...
    def revert(self, text: str) -> str: ...

@dataclass
class Insert:
    added: str

    def apply(self, text: str) -> str:
        return text + self.added

    def revert(self, text: str) -> str:
        return text[: -len(self.added)]

@dataclass
class DeleteLast:
    count: int
    removed: str = ""

    def apply(self, text: str) -> str:
        self.removed = text[-self.count:]  # remember it, or undo is impossible
        return text[: -self.count]

    def revert(self, text: str) -> str:
        return text + self.removed

@dataclass
class TextField:
    text: str = ""
    undo_stack: list[Edit] = field(default_factory=list)
    redo_stack: list[Edit] = field(default_factory=list)

    def do(self, edit: Edit) -> None:
        self.text = edit.apply(self.text)
        self.undo_stack.append(edit)
        self.redo_stack.clear()  # the old future no longer exists

    def undo(self) -> None:
        if self.undo_stack:
            edit = self.undo_stack.pop()
            self.text = edit.revert(self.text)
            self.redo_stack.append(edit)

    def redo(self) -> None:
        if self.redo_stack:
            edit = self.redo_stack.pop()
            self.text = edit.apply(self.text)
            self.undo_stack.append(edit)

box = TextField()
box.do(Insert("hello world"))
box.do(DeleteLast(6))
box.undo()
print(box.text)  # hello world
box.redo()
print(box.text)  # hello
box.undo()
box.do(Insert("!"))
box.redo()       # nothing to redo
print(box.text)  # hello world!
```

```typescript
interface Edit {
  apply(text: string): string;
  revert(text: string): string;
}

const insert = (added: string): Edit => ({
  apply: (text) => text + added,
  revert: (text) => text.slice(0, -added.length),
});

function deleteLast(count: number): Edit {
  let removed = ""; // remember it, or undo is impossible
  return {
    apply(text) {
      removed = text.slice(-count);
      return text.slice(0, -count);
    },
    revert: (text) => text + removed,
  };
}

class TextField {
  text = "";
  readonly #undo: Edit[] = [];
  #redo: Edit[] = [];

  do(edit: Edit): void {
    this.text = edit.apply(this.text);
    this.#undo.push(edit);
    this.#redo = []; // the old future no longer exists
  }

  undo(): void {
    const edit = this.#undo.pop();
    if (!edit) return;
    this.text = edit.revert(this.text);
    this.#redo.push(edit);
  }

  redo(): void {
    const edit = this.#redo.pop();
    if (!edit) return;
    this.text = edit.apply(this.text);
    this.#undo.push(edit);
  }
}

const box = new TextField();
box.do(insert("hello world"));
box.do(deleteLast(6));
box.undo();
console.log(box.text); // hello world
box.redo();
console.log(box.text); // hello
box.undo();
box.do(insert("!"));
box.redo(); // nothing to redo
console.log(box.text); // hello world!
```

> **Interactive animation:** `q-13-text-undo`

3. When is a command object worth it over a plain function?

A command with only `execute()` looks like a function. When is the object worth it?

#### 1. Need More Than Running **Undo, log or queue**

When you need **more than running it**. A closure can only be called. An object can also be undone, compared, described to a user ("Undo *delete 3 rows*"), given an ID, checked for permission before it runs, merged with the previous one, or turned into JSON for a queue. If none of these apply, pass the function. A useful middle step is a small record that holds a function plus a label.

<a id="14-state"></a>

## 14. State

### Theory

- **Two implementations** `state classes, or a table` <!-- ok -->
- **A transition table is** `data you can print and test` <!-- great -->
- **Guards and actions** `conditions and effects on arrows` <!-- ok -->
- **Booleans as state** `allow impossible combinations` <!-- bad -->

**Intent:** *allow an object to alter its behaviour when its internal state changes. The object will appear to change its class.* The GoF form uses one class per state: the object forwards each event to its current state object, and a transition replaces that object. The first interview question below builds it. The other standard implementation is a **table-driven finite state machine** (FSM). Its states and events are values, and a table maps each `(state, event)` pair to the next state. Two additions make tables practical. A **guard** is a condition that must hold for the transition to fire, like "has a payment method". An **action** is a side effect that runs when the transition fires, like "send the welcome email". Choose classes when states differ in *behaviour*. Choose a table when they mostly differ in *which transitions are allowed*. Tables are easier to visualise, review and test exhaustively.

Large machines grow two more ideas from David Harel's *statecharts*. **Hierarchical states** let a `Paused` sub-state live inside an `Active` state and inherit its transitions. **Parallel regions** model independent dimensions, like billing status and shipping status, without multiplying their states together. Libraries such as XState for TypeScript and `transitions` for Python implement them. Reach for one when a hand-written table passes about twenty transitions.

> **Analogy** 🚦
>
> **Picture it — a vending machine**
>
> Pressing the same button ("dispense") does completely different things depending on whether the machine is idle, has coins inserted, or is out of stock. Instead of one giant `if/elif` checking flags on every button press, each state is its own small object that knows what the buttons mean right now and which state comes next.

> **Diagram:** `subscription-transition-table` — Only Listed (State, Event) Pairs Move — the Rest Raise an Error. TRIALING → convert [has card] → ACTIVE → payment_failed → PAST_DUE → payment_succeeded → ACTIVE. cancel leads from all three to CANCELLED; any other pair raises InvalidTransition.

> **Interactive animation:** `state-machine` — rendered by the page script in the HTML version.

**State — a table-driven machine with guards and actions**

```python
from dataclasses import dataclass, field
from enum import Enum
from typing import Callable

class S(Enum):
    TRIALING = "trialing"
    ACTIVE = "active"
    PAST_DUE = "past_due"
    CANCELLED = "cancelled"

class E(Enum):
    CONVERT = "convert"
    PAYMENT_FAILED = "payment_failed"
    PAYMENT_SUCCEEDED = "payment_succeeded"
    CANCEL = "cancel"

@dataclass
class Subscription:
    id: str
    state: S = S.TRIALING
    has_card: bool = False
    log: list[str] = field(default_factory=list)

Guard = Callable[[Subscription], bool]
Action = Callable[[Subscription], None]

@dataclass(frozen=True)
class Transition:
    target: S
    guard: Guard = lambda sub: True
    action: Action = lambda sub: None

TABLE: dict[tuple[S, E], Transition] = {
    (S.TRIALING, E.CONVERT): Transition(S.ACTIVE, guard=lambda s: s.has_card, action=lambda s: s.log.append("welcome email")),
    (S.TRIALING, E.CANCEL): Transition(S.CANCELLED),
    (S.ACTIVE, E.PAYMENT_FAILED): Transition(S.PAST_DUE, action=lambda s: s.log.append("dunning email")),
    (S.ACTIVE, E.CANCEL): Transition(S.CANCELLED, action=lambda s: s.log.append("exit survey")),
    (S.PAST_DUE, E.PAYMENT_SUCCEEDED): Transition(S.ACTIVE),
    (S.PAST_DUE, E.CANCEL): Transition(S.CANCELLED),
}

class InvalidTransition(Exception):
    pass

def fire(sub: Subscription, event: E) -> None:
    transition = TABLE.get((sub.state, event))
    if transition is None:
        raise InvalidTransition(f"{event.value} is not allowed from {sub.state.value}")
    if not transition.guard(sub):
        raise InvalidTransition(f"guard failed for {event.value} from {sub.state.value}")
    transition.action(sub)
    sub.state = transition.target

sub = Subscription("sub-1", has_card=True)
for event in (E.CONVERT, E.PAYMENT_FAILED, E.PAYMENT_SUCCEEDED, E.CANCEL):
    fire(sub, event)
print(sub.state, sub.log)  # S.CANCELLED ['welcome email', 'dunning email', 'exit survey']
```

```typescript
type State = "trialing" | "active" | "past_due" | "cancelled";
type Event = "convert" | "payment_failed" | "payment_succeeded" | "cancel";

interface Subscription {
  id: string;
  state: State;
  hasCard: boolean;
  log: string[];
}

interface Transition {
  target: State;
  guard?: (sub: Subscription) => boolean;
  action?: (sub: Subscription) => void;
}

// Partial: only the legal (state, event) pairs appear. Anything missing is illegal.
const TABLE: Partial<Record<State, Partial<Record<Event, Transition>>>> = {
  trialing: {
    convert: { target: "active", guard: (s) => s.hasCard, action: (s) => s.log.push("welcome email") },
    cancel: { target: "cancelled" },
  },
  active: {
    payment_failed: { target: "past_due", action: (s) => s.log.push("dunning email") },
    cancel: { target: "cancelled", action: (s) => s.log.push("exit survey") },
  },
  past_due: {
    payment_succeeded: { target: "active" },
    cancel: { target: "cancelled" },
  },
};

export class InvalidTransition extends Error {}

export function fire(sub: Subscription, event: Event): void {
  const transition = TABLE[sub.state]?.[event];
  if (!transition) throw new InvalidTransition(`${event} is not allowed from ${sub.state}`);
  if (transition.guard && !transition.guard(sub)) throw new InvalidTransition(`guard failed for ${event} from ${sub.state}`);
  transition.action?.(sub);
  sub.state = transition.target;
}

const sub: Subscription = { id: "sub-1", state: "trialing", hasCard: true, log: [] };
for (const event of ["convert", "payment_failed", "payment_succeeded", "cancel"] as const) fire(sub, event);
console.log(sub.state, sub.log); // cancelled ['welcome email', 'dunning email', 'exit survey']
```

#### When to Use It & How to Approach Problems with It

1. **Several booleans describe one status?** Name the states instead, so impossible combinations cannot be written.
2. **Do states behave differently?** Use one class per state. If only the allowed moves differ, use a transition table.
3. **Before you code:** list every state and event, and decide what happens to an illegal pair.
4. **Testing the machine?** Check every state and event pair, including the ones that must be rejected.

- **Strength — illegal moves are impossible, not just discouraged.** Every event goes through one function that checks the table, so no code path can skip the rules.
- **Strength — the machine can be inspected.** A table can be printed as a diagram, reviewed by product managers, and tested pair by pair.
- **Weakness — logic spreads into guards and actions.** If they grow large, the table gets hard to read. Keep them as named functions, not inline lambdas.
- **Weakness — flat machines explode.** Independent dimensions multiplied together give dozens of states. That's when you need hierarchy or parallel regions.

<a id="14-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `state` — It looks like Strategy, with one extra arrow: a state knows which state comes next. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** most methods of a class start by checking the same status field.
2. **Use it when** some operations are only legal in some phases, and breaking that rule costs money or trust.
3. **Use a table** when phases differ in *which moves are allowed*. **Use classes** when they differ in *what the methods do*.
4. **Skip it when** there are two phases and one check. A boolean is honest.
5. **You have already used it in** TCP connections, a JavaScript `Promise` (pending, fulfilled, rejected), and media players.

> **Warning**
>
> **Booleans are a state machine with no rules.** An order with `is_paid`, `is_shipped` and `is_cancelled` has eight possible combinations, and most of them are nonsense: shipped but not paid, cancelled and shipped. Every one is still representable, so eventually some code path produces one. Model the lifecycle as **one** state field whose type only allows legal values: a Python `Enum`, or a TypeScript union of string literals. Use a TypeScript *discriminated union* when each state carries different data, such as a tracking number only when shipped. That makes illegal states unrepresentable, so the compiler, not a code review, rejects them.

### Questions

1. Model an order lifecycle from pending to delivered

Model an order lifecycle: pending → paid → shipped → delivered. An order can be cancelled only before it ships (cancelling a paid order refunds it), and a delivered order can be refunded.

#### 1. One Class per State **Illegal moves rejected**

Draw the diagram first; the code follows from it. Each state class implements only the events that are legal from that state. A base class implements every event as "reject", so an illegal move like shipping an unpaid order fails in one place with a clear message. The rule lives in the *structure*, not in an `if` someone might forget. The `Order` (the *context*) holds the current state, forwards each event to it, and exposes `status` as the state's name for storage. A lookup from name to class rebuilds the state when the order is loaded from the database.

```python
from __future__ import annotations

class InvalidTransition(Exception):
    pass

class OrderState:
    """Every event is illegal unless a state says otherwise."""

    name = "?"

    def pay(self, order: Order) -> None:
        self._reject("pay")

    def ship(self, order: Order, tracking: str) -> None:
        self._reject("ship")

    def deliver(self, order: Order) -> None:
        self._reject("deliver")

    def cancel(self, order: Order) -> None:
        self._reject("cancel")

    def refund(self, order: Order) -> None:
        self._reject("refund")

    def _reject(self, event: str) -> None:
        raise InvalidTransition(f"cannot {event} an order that is {self.name}")

class Pending(OrderState):
    name = "pending"

    def pay(self, order: Order) -> None:
        order.transition(Paid())

    def cancel(self, order: Order) -> None:
        order.transition(Cancelled())

class Paid(OrderState):
    name = "paid"

    def ship(self, order: Order, tracking: str) -> None:
        order.tracking = tracking
        order.transition(Shipped())

    def cancel(self, order: Order) -> None:
        order.transition(Refunded())  # cancelling after payment means refunding

class Shipped(OrderState):
    name = "shipped"

    def deliver(self, order: Order) -> None:
        order.transition(Delivered())

class Delivered(OrderState):
    name = "delivered"

    def refund(self, order: Order) -> None:
        order.transition(Refunded())

class Cancelled(OrderState):
    name = "cancelled"

class Refunded(OrderState):
    name = "refunded"

STATES = {cls.name: cls for cls in (Pending, Paid, Shipped, Delivered, Cancelled, Refunded)}

class Order:
    def __init__(self, order_id: str, status: str = "pending") -> None:
        self.id = order_id
        self.tracking: str | None = None
        self._state: OrderState = STATES[status]()  # rebuilt from the stored name
        self.history = [status]

    @property
    def status(self) -> str:
        return self._state.name

    def transition(self, new_state: OrderState) -> None:
        self._state = new_state
        self.history.append(new_state.name)

    # The context only forwards. There is no `if status == ...` anywhere.
    def pay(self) -> None:
        self._state.pay(self)

    def ship(self, tracking: str) -> None:
        self._state.ship(self, tracking)

    def deliver(self) -> None:
        self._state.deliver(self)

    def cancel(self) -> None:
        self._state.cancel(self)

    def refund(self) -> None:
        self._state.refund(self)

order = Order("A-1")
order.pay()
order.ship("1Z999")
order.cancel()  # InvalidTransition: cannot cancel an order that is shipped
```

```typescript
export class InvalidTransition extends Error {}

abstract class OrderState {
  abstract readonly name: string;

  // Every event is illegal unless a state says otherwise.
  pay(order: Order): void {
    this.reject("pay");
  }
  ship(order: Order, tracking: string): void {
    this.reject("ship");
  }
  deliver(order: Order): void {
    this.reject("deliver");
  }
  cancel(order: Order): void {
    this.reject("cancel");
  }
  refund(order: Order): void {
    this.reject("refund");
  }

  protected reject(event: string): never {
    throw new InvalidTransition(`cannot ${event} an order that is ${this.name}`);
  }
}

class Pending extends OrderState {
  readonly name = "pending";
  pay(order: Order) {
    order.transition(new Paid());
  }
  cancel(order: Order) {
    order.transition(new Cancelled());
  }
}

class Paid extends OrderState {
  readonly name = "paid";
  ship(order: Order, tracking: string) {
    order.tracking = tracking;
    order.transition(new Shipped());
  }
  cancel(order: Order) {
    order.transition(new Refunded()); // cancelling after payment means refunding
  }
}

class Shipped extends OrderState {
  readonly name = "shipped";
  deliver(order: Order) {
    order.transition(new Delivered());
  }
}

class Delivered extends OrderState {
  readonly name = "delivered";
  refund(order: Order) {
    order.transition(new Refunded());
  }
}

class Cancelled extends OrderState {
  readonly name = "cancelled";
}

class Refunded extends OrderState {
  readonly name = "refunded";
}

const STATES: Record<string, () => OrderState> = {
  pending: () => new Pending(),
  paid: () => new Paid(),
  shipped: () => new Shipped(),
  delivered: () => new Delivered(),
  cancelled: () => new Cancelled(),
  refunded: () => new Refunded(),
};

export class Order {
  tracking?: string;
  readonly history: string[];
  private state: OrderState;

  constructor(readonly id: string, status = "pending") {
    this.state = STATES[status](); // rebuilt from the stored name
    this.history = [status];
  }

  get status(): string {
    return this.state.name;
  }

  transition(next: OrderState): void {
    this.state = next;
    this.history.push(next.name);
  }

  // The context only forwards. There is no `if (status === ...)` anywhere.
  pay() { this.state.pay(this); }
  ship(tracking: string) { this.state.ship(this, tracking); }
  deliver() { this.state.deliver(this); }
  cancel() { this.state.cancel(this); }
  refund() { this.state.refund(this); }
}

const order = new Order("A-1");
order.pay();
order.ship("1Z999");
order.cancel(); // InvalidTransition: cannot cancel an order that is shipped
```

> **Interactive animation:** `q-14-order-lifecycle`

2. How do you test a state machine thoroughly?

How do you test a state machine thoroughly, so that adding a transition can't silently allow something it shouldn't?

#### 1. Exhaustive Pair Testing **S × E pairs**

Test **every pair**, not just the happy path. A machine with *S* states and *E* events has exactly *S × E* `(state, event)` pairs, and each one is either a specified transition or an error. Write the expected behaviour as its own small table in the test, listing only the *legal* pairs and their targets. Then loop over the full cross-product. For legal pairs, assert the new state. For everything else, assert that `InvalidTransition` is raised. Because the test enumerates the whole product, a transition added to the production table without being added to the expected table fails the build. Guards get extra cases, one with the guard true and one with it false. Generating a diagram from the table, for example as Mermaid text, gives reviewers something they can actually check.

```python
import itertools

import pytest

EXPECTED = {  # the spec, written independently of TABLE
    (S.TRIALING, E.CONVERT): S.ACTIVE,
    (S.TRIALING, E.CANCEL): S.CANCELLED,
    (S.ACTIVE, E.PAYMENT_FAILED): S.PAST_DUE,
    (S.ACTIVE, E.CANCEL): S.CANCELLED,
    (S.PAST_DUE, E.PAYMENT_SUCCEEDED): S.ACTIVE,
    (S.PAST_DUE, E.CANCEL): S.CANCELLED,
}

@pytest.mark.parametrize("state,event", list(itertools.product(S, E)))
def test_every_state_event_pair(state: S, event: E) -> None:
    sub = Subscription("t", state=state, has_card=True)
    if (state, event) in EXPECTED:
        fire(sub, event)
        assert sub.state is EXPECTED[(state, event)]
    else:
        with pytest.raises(InvalidTransition):
            fire(sub, event)

def test_convert_requires_a_card() -> None:
    with pytest.raises(InvalidTransition, match="guard"):
        fire(Subscription("t", has_card=False), E.CONVERT)

def as_mermaid() -> str:  # a diagram generated from the real table, for reviews and docs
    lines = ["stateDiagram-v2"]
    lines += [f"    {s.value} --> {t.target.value}: {e.value}" for (s, e), t in TABLE.items()]
    return "\n".join(lines)
```

```typescript
import { describe, expect, test } from "vitest";

const STATES: State[] = ["trialing", "active", "past_due", "cancelled"];
const EVENTS: Event[] = ["convert", "payment_failed", "payment_succeeded", "cancel"];

const EXPECTED: Record<string, State> = {
  // The spec, written independently of TABLE.
  "trialing/convert": "active",
  "trialing/cancel": "cancelled",
  "active/payment_failed": "past_due",
  "active/cancel": "cancelled",
  "past_due/payment_succeeded": "active",
  "past_due/cancel": "cancelled",
};

describe("subscription state machine", () => {
  const pairs = STATES.flatMap((state) => EVENTS.map((event) => [state, event] as const));

  test.each(pairs)("%s + %s", (state, event) => {
    const sub: Subscription = { id: "t", state, hasCard: true, log: [] };
    const expected = EXPECTED[`${state}/${event}`];
    if (expected) {
      fire(sub, event);
      expect(sub.state).toBe(expected);
    } else {
      expect(() => fire(sub, event)).toThrow(InvalidTransition);
    }
  });

  test("convert requires a card", () => {
    expect(() => fire({ id: "t", state: "trialing", hasCard: false, log: [] }, "convert")).toThrow(/guard/);
  });
});
```

3. Model a download so invalid reads cannot be written

A download is idle, running, done or failed. Model it so that reading the file before it is done, or the error when there is none, cannot even be written.

#### 1. One Type per State **Invalid states impossible**

Give each state **its own data**. A single class with an optional `path`, an optional `error` and a `progress` field allows nonsense such as "failed, with a path and 40% progress". With one type per state, the field simply doesn't exist until you've checked which state you're in. In TypeScript this is a *discriminated union*, and the compiler enforces it. In Python, a union of small dataclasses with `match` gives the same shape, checked by mypy or pyright.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Idle: ...

@dataclass(frozen=True)
class Running:
    percent: int

@dataclass(frozen=True)
class Done:
    path: str

@dataclass(frozen=True)
class Failed:
    error: str

Download = Idle | Running | Done | Failed

def label(state: Download) -> str:
    match state:
        case Idle():
            return "Start"
        case Running(percent):
            return f"{percent}%"
        case Done(path):
            return f"Open {path}"
        case Failed(error):
            return f"Retry ({error})"

states: list[Download] = [Idle(), Running(40), Done("a.zip"), Failed("timeout")]
for state in states:
    print(label(state))
# Start
# 40%
# Open a.zip
# Retry (timeout)
```

```typescript
type Download =
  | { status: "idle" }
  | { status: "running"; percent: number }
  | { status: "done"; path: string }
  | { status: "failed"; error: string };

function label(state: Download): string {
  switch (state.status) {
    case "idle":
      return "Start"; // state.path here would be a compile error
    case "running":
      return `${state.percent}%`;
    case "done":
      return `Open ${state.path}`;
    case "failed":
      return `Retry (${state.error})`;
  }
}

const states: Download[] = [
  { status: "idle" },
  { status: "running", percent: 40 },
  { status: "done", path: "a.zip" },
  { status: "failed", error: "timeout" },
];
console.log(states.map(label).join(" | ")); // Start | 40% | Open a.zip | Retry (timeout)
```

<a id="15-basic-recap"></a>

## 15. Basic Recap

### Theory

- **Core principle** `encapsulate what varies` <!-- great -->
- **Everyday creational** `Singleton · DI · Factory · Builder` <!-- good -->
- **Everyday structural** `Adapter · Facade · Decorator` <!-- good -->
- **Everyday behavioural** `Strategy · Observer · Command · State` <!-- good -->

You now have the mental models and working code for the core principles and the eleven patterns engineers reach for every week. Every single one of them does the same underlying move: **find the part of the code that changes, put it behind a stable interface, and keep callers decoupled from the concrete implementation.**

1. **Keep change local** — *Pattern:* Coupling & Interfaces ([topic 2](#2-coupling-and-cohesion)); *One-line cue:* Depend on a behaviour, not a concrete class
2. **Combine independent axes** — *Pattern:* Composition ([topic 3](#3-composition-and-delegation)); *One-line cue:* Hold collaborators instead of multiplying subclasses
3. **One shared resource, testable** — *Pattern:* Singleton & DI (topics [4](#4-singleton)–[5](#5-dependency-injection)); *One-line cue:* Create once at the composition root; inject everywhere else
4. **Let subclasses or a registry pick the class** — *Pattern:* Factory Method ([topic 6](#6-factory-method)); *One-line cue:* Separate *which* class is built from *how* it's used
5. **Many optional fields or validation at the end** — *Pattern:* Builder ([topic 7](#7-builder)); *One-line cue:* Configure step by step; return one valid, immutable object
6. **Fit a third-party SDK to your interface** — *Pattern:* Adapter ([topic 8](#8-adapter)); *One-line cue:* Translate shape without changing either side
7. **Hide a noisy multi-step subsystem** — *Pattern:* Facade ([topic 9](#9-facade)); *One-line cue:* One calm entry point; underlying classes stay accessible
8. **Stack optional behaviour around a call** — *Pattern:* Decorator ([topic 10](#10-decorator)); *One-line cue:* Same interface in and out; compose retries, logging, caching
9. **Swap an algorithm at runtime** — *Pattern:* Strategy ([topic 11](#11-strategy)); *One-line cue:* Inject the rule instead of branching on a type code
10. **Broadcast events to unknown listeners** — *Pattern:* Observer ([topic 12](#12-observer)); *One-line cue:* Publisher emits; subscribers attach and detach independently
11. **Queue, log or undo an action** — *Pattern:* Command ([topic 13](#13-command)); *One-line cue:* Turn a method call into a value with `execute()` / `undo()`
12. **Behaviour changes by lifecycle phase** — *Pattern:* State ([topic 14](#14-state)); *One-line cue:* Replace flag-driven `if/elif` with explicit state transitions

#### You can now…

1. **Spot tight coupling in a code review** and introduce a seam (interface or protocol) before a vendor change ripples across twenty files.
2. **Replace inheritance explosions with composition** when a type varies along two or more independent axes.
3. **Eliminate hidden global singletons** by migrating safely to constructor injection and a single composition root.
4. **Choose the right everyday pattern** among Factory, Builder, Adapter, Facade, Decorator, Strategy, Observer, Command and State — and explain the trade-off each one pays.
5. **Know when to stop:** if nothing varies yet, plain code is better than a speculative abstraction.

> **Tip**
>
> If your goal is day-to-day backend or application engineering, stopping after Basic already makes you productive. Continue to **Advanced** when you want formal UML and SOLID foundations, the remaining thirteen GoF patterns (Abstract Factory through Interpreter), Repository and Unit of Work, functional alternatives, anti-patterns, and safe refactoring techniques.

#### When to Use It & How to Approach Problems with It

1. **Start from what varies.** If nothing varies yet, write plain code and skip the pattern.
2. **Looking at a wrapper?** Check the interface: converted is Adapter, kept is Decorator, new and simpler is Facade.
3. **A mode flag checked in many methods?** Choose once, outside, and pass in a strategy, as in [topic 11](#11-strategy).
4. **New reaction wanted after an action?** Publish an event as a small first step.

### Questions

1. Name the pattern behind three kinds of wrapper

Name the pattern: (a) you wrap a payment SDK so your code sees `charge(cents)`; (b) you wrap your own client to log every call; (c) you write one function that calls five services to publish a video.

#### 1. Check the Interface Change **Converted, kept or new**

(a) **Adapter**, because the interface changes to one your code already expects. (b) **Decorator**, because the interface stays the same and behaviour is added. (c) **Facade**, because a new, simpler interface is put in front of many parts. All three are "wrappers", and the question that separates them is always the same: *what happened to the interface?* Converted, kept, or newly invented.

2. A `mode` flag is checked in four methods. What should replace it?

A class has `mode="fast" | "safe"` and checks it in four methods. Nothing changes the mode after the constructor. Strategy, State or two subclasses?

#### 1. Pass In a Strategy **Chosen once, outside**

**Strategy**. The behaviour is picked once, from outside, and never changes by itself, so it isn't State. Two subclasses would work until a second option appears, such as `format="json" | "csv"`, and then you need four. Pull the four mode-specific steps into one object with four methods and pass it in. If only *one* of the methods really differs, pass a single function.

3. Marketing wants a coupon after each order. What changes first?

Your handler creates the order, sends an e-mail and writes an audit line. Marketing now wants a coupon too, and next month there will be more. What do you change first?

#### 1. Publish an Event **One small first step**

Keep creating the order as a direct call and publish an `order_placed` event **after** it is saved. Move the e-mail and the coupon to listeners (**Observer**). Before you do that, ask about the audit line. If the law requires it, it must not be lost, so it belongs in the same transaction as the order and not in a listener. The first safe step is small: add the event and move *one* reaction, then stop and look.

> **Interactive animation:** `q-15-order-event`

4. Which of these situations need a pattern?

Which of these need a pattern: (a) two tax rules that haven't changed in five years; (b) an exporter with one format; (c) a third payment provider arriving next sprint?

#### 1. Look for Real Variation **Only the third provider**

Only **(c)**. You have two real cases and a third on the way, so you know what varies, and a `PaymentGateway` interface with one adapter per provider will pay off at once. For **(a)** an `if` is fine, because the code isn't changing. For **(b)** there's nothing to vary yet. Write the exporter as a plain function; turning it into a strategy later takes minutes. Knowing when *not* to use a pattern is the part of this course that saves the most code.

<a id="advanced"></a>

## Advanced

Everything beyond the everyday patterns in full depth: UML class diagrams, the five SOLID principles, the remaining thirteen Gang of Four patterns (Abstract Factory through Interpreter), Repository and Unit of Work, functional alternatives, anti-patterns, safe refactoring, testability, a cheat sheet and a six-week practice roadmap.

<a id="unit-5"></a>

## Unit 5 — Formal Foundations: UML & SOLID

The notation for reading class diagrams and the five SOLID principles that explain why patterns are shaped the way they are.

<a id="16-reading-uml"></a>

## 16. Reading Class Diagrams

### Theory

- **Relationships to know** `6` <!-- good -->
- **Hollow triangle** `inherits / implements` <!-- ok -->
- **Diamond** `whole–part` <!-- ok -->
- **Dashed line** `weaker: depends / implements` <!-- ok -->

Every pattern catalog draws its patterns as **UML class diagrams**, so you need to be able to read them. You don't need much of UML (the Unified Modeling Language). A class is a box with up to three compartments: its name, its fields and its methods. *Italic* names are abstract, and `«interface»` above a name marks an interface. A prefix on each member gives its visibility: `+` public, `-` private, `#` protected. The lines between boxes are where the meaning is. There are six kinds, and each one maps to a specific shape of code.

<figure class="figure">
<svg viewBox="0 0 760 400" width="760" role="img" aria-label="The six UML class relationships: association, aggregation, composition, dependency, inheritance and realization, each drawn between two classes">
  <g>
    <rect x="20" y="14" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="90" y="33" class="n-label">Order</text>
    <rect x="320" y="14" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="390" y="33" class="n-label">Customer</text>
    <line x1="160" y1="33" x2="318" y2="33" class="e-done"/><path d="M306 27 L318 33 L306 39" class="e-done"/>
    <text x="300" y="25" class="n-sub">1</text>
    <text x="490" y="37" class="vz-text" style="text-anchor:start">association: holds a reference</text>
  </g>
  <g>
    <rect x="20" y="78" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="90" y="97" class="n-label">Team</text>
    <rect x="320" y="78" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="390" y="97" class="n-label">Player</text>
    <path d="M160 97 L172 91 L184 97 L172 103 Z" class="e-done" fill="none"/><line x1="184" y1="97" x2="320" y2="97" class="e-done"/>
    <text x="304" y="89" class="n-sub">*</text>
    <text x="490" y="101" class="vz-text" style="text-anchor:start">aggregation: has parts it didn't create</text>
  </g>
  <g>
    <rect x="20" y="142" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="90" y="161" class="n-label">Order</text>
    <rect x="320" y="142" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="390" y="161" class="n-label">OrderLine</text>
    <path d="M160 161 L172 155 L184 161 L172 167 Z" class="n-done"/><line x1="184" y1="161" x2="320" y2="161" class="e-done"/>
    <text x="304" y="153" class="n-sub">1..*</text>
    <text x="490" y="165" class="vz-text" style="text-anchor:start">composition: creates and owns its parts</text>
  </g>
  <g>
    <rect x="20" y="206" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="90" y="225" class="n-label">Checkout</text>
    <rect x="320" y="206" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="390" y="225" class="n-label">Clock</text>
    <line x1="160" y1="225" x2="318" y2="225" class="e-act" stroke-dasharray="6 5"/><path d="M306 219 L318 225 L306 231" class="e-act"/>
    <text x="490" y="229" class="vz-text" style="text-anchor:start">dependency: uses it, holds no field</text>
  </g>
  <g>
    <rect x="20" y="270" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="90" y="289" class="n-label">Card</text>
    <rect x="320" y="270" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="390" y="289" class="n-label" style="font-style:italic">PaymentMethod</text>
    <line x1="160" y1="289" x2="306" y2="289" class="e-done"/><path d="M306 281 L320 289 L306 297 Z" class="e-done"/>
    <text x="490" y="293" class="vz-text" style="text-anchor:start">inheritance: is a kind of</text>
  </g>
  <g>
    <rect x="20" y="334" width="140" height="38" rx="6" class="n-idle" stroke-width="2"/><text x="90" y="353" class="n-label">StripeGateway</text>
    <rect x="320" y="328" width="140" height="50" rx="6" class="n-idle" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="390" y="342" class="n-sub">«interface»</text><text x="390" y="359" class="n-label">PaymentGateway</text>
    <line x1="160" y1="353" x2="306" y2="353" class="e-done" stroke-dasharray="6 5"/><path d="M306 345 L320 353 L306 361 Z" class="e-done"/>
    <text x="490" y="357" class="vz-text" style="text-anchor:start">realization: implements an interface</text>
  </g>
</svg>
<figcaption>The six relationships. Arrows point from the class that knows to the class that is known. Diamonds sit on the "whole" side, and hollow triangles point at the parent or the interface.</figcaption>
</figure>

Three rules make most diagrams easy to read. First, **arrows point towards the thing being depended on**. If you change the class at the arrowhead, the class at the tail may have to change too. Second, **solid lines are stronger than dashed ones**. A solid line means a field or a parent class, a long-lived relationship. A dashed line means a parameter, a local variable, or "implements". Third, **diamonds are about lifetime**. A filled diamond (composition) means the whole creates its parts and they die with it. A hollow diamond (aggregation) means the parts are passed in and can outlive the whole.

#### When to Use It & How to Approach Problems with It

1. **Need to explain a structure?** Draw a class diagram. To show calls over time, draw a sequence diagram.
2. **Which arrow?** Ask how long the link lasts: a parameter is dashed, a field is solid, a parent gets a hollow triangle.
3. **Filled or hollow diamond?** If the parts die with the whole, fill it. If they can outlive it, leave it hollow.
4. **Turning a diagram into code?** Read one arrow at a time and write the field, parameter or parent it means.

<a id="16-1-sequence-diagrams"></a>

#### Sequence diagrams

Class diagrams show structure. **Sequence diagrams** show behaviour over time. Each object gets a vertical *lifeline*, time flows downwards, and a horizontal arrow is a message, meaning a method call. A solid arrowhead is a synchronous call. A dashed arrow going back is its return. An open arrowhead is an asynchronous message. You'll see sequence diagrams for the behavioural patterns, where *who calls whom, in what order* is the whole point.

> **Diagram:** `sequence-checkout-total` — A Sequence Diagram Reads Top to Bottom — Who Calls Whom, in Order. client → total(cart) → Checkout → cost(cart) → ShippingRule → returns 4.80 → Checkout → returns 46.80 → client.

> **Interactive animation:** `sequence-read` — rendered by the page script in the HTML version.

> **Tip**
>
> People argue a lot about **aggregation versus composition**, and the argument rarely matters. The useful question is about *lifetime*: who creates the part, and does the part outlive the whole? Delete an order and its lines go too (composition). Delete a team and the players still exist (aggregation). If the answer doesn't affect your design, a plain association line is fine. Most real diagrams use only association, inheritance, realization and dependency.

### Questions

1. Draw the class diagram for orders, lines, products and payment

Draw the class diagram for this: an Order has one or more OrderLines; each line refers to a Product from the catalogue; an Order is paid with a PaymentMethod, which is either a Card or a Wallet. Then show the code for each relationship.

#### 1. Follow Each Relationship's Lifetime **Diagram to code**

Go through the nouns and decide how long each relationship lasts. Lines are **created by** the order and mean nothing without it, so that's **composition** (a filled diamond on `Order`, multiplicity `1..*`). Products exist in the catalogue whether or not anyone orders them, so a line **refers to** a product: a plain **association**. `PaymentMethod` is abstract, and `Card` and `Wallet` **inherit** from it, so hollow triangles point up at it. The order **holds** whichever payment method was chosen, which is another association, to the abstract type. That's what lets either kind be used. In code, composition shows up as the whole *constructing* its parts. Association shows up as a field *passed in*.

```text
                       «abstract»
 Order  ─────────────▶  PaymentMethod
   ◆ 1                     △      △
   │                       │      │
   │ 1..*                Card   Wallet
 OrderLine ──────────▶ Product
```

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from decimal import Decimal

@dataclass(frozen=True)
class Product:                       # exists independently in the catalogue
    sku: str
    price: Decimal

@dataclass(frozen=True)
class OrderLine:
    product: Product                 # association: refers to, doesn't own
    quantity: int

    def subtotal(self) -> Decimal:
        return self.product.price * self.quantity

class PaymentMethod(ABC):            # abstract: italic name in UML
    @abstractmethod
    def authorise(self, amount: Decimal) -> str: ...

class Card(PaymentMethod):           # inheritance: hollow triangle to the parent
    def __init__(self, token: str) -> None:
        self.token = token

    def authorise(self, amount: Decimal) -> str:
        return f"card-auth-{self.token[-4:]}-{amount}"

class Wallet(PaymentMethod):
    def __init__(self, wallet_id: str) -> None:
        self.wallet_id = wallet_id

    def authorise(self, amount: Decimal) -> str:
        return f"wallet-auth-{self.wallet_id}-{amount}"

@dataclass
class Order:
    payment: PaymentMethod                                 # association, to the abstraction
    lines: list[OrderLine] = field(default_factory=list)   # composition: created here

    def add(self, product: Product, quantity: int) -> None:
        self.lines.append(OrderLine(product, quantity))    # the whole creates its parts

    def pay(self) -> str:
        return self.payment.authorise(sum((l.subtotal() for l in self.lines), Decimal("0")))
```

```typescript
class Product {
  // Exists independently in the catalogue.
  constructor(readonly sku: string, readonly pricePence: number) {}
}

class OrderLine {
  // Association: refers to a product, doesn't own it.
  constructor(readonly product: Product, readonly quantity: number) {}

  subtotal(): number {
    return this.product.pricePence * this.quantity;
  }
}

abstract class PaymentMethod {
  // Abstract: italic name in UML.
  abstract authorise(amountPence: number): string;
}

class Card extends PaymentMethod {
  constructor(private readonly token: string) {
    super();
  }
  authorise(amountPence: number): string {
    return `card-auth-${this.token.slice(-4)}-${amountPence}`;
  }
}

class Wallet extends PaymentMethod {
  constructor(private readonly walletId: string) {
    super();
  }
  authorise(amountPence: number): string {
    return `wallet-auth-${this.walletId}-${amountPence}`;
  }
}

class Order {
  private readonly lines: OrderLine[] = []; // composition: created and owned here

  constructor(private readonly payment: PaymentMethod) {} // association, to the abstraction

  add(product: Product, quantity: number): void {
    this.lines.push(new OrderLine(product, quantity)); // the whole creates its parts
  }

  pay(): string {
    return this.payment.authorise(this.lines.reduce((sum, l) => sum + l.subtotal(), 0));
  }
}
```

2. Which class relationship is it in each of these four cases?

Which relationship is it: an engine passed into a car, a chapter created by its book, a function that takes a logger as a parameter, a `Dog` that is an `Animal`?

#### 1. Ask About Lifetime and Use **Four different arrows**

1. **Engine passed into the car: aggregation.** The car holds it, but the engine existed before and can outlive the car.
2. **Chapter created by its book: composition.** The book builds it, and deleting the book deletes the chapter.
3. **Logger as a parameter: dependency,** the dashed arrow. The function uses it for a moment and keeps nothing.
4. **Dog and Animal: inheritance,** a solid line with a hollow triangle pointing at `Animal`.

The code tells you the answer each time: a field set from a parameter, a field built inside, a plain parameter, or a parent class.

3. Turn a class diagram into code

Turn this diagram into code. The key question is where each arrow becomes a field, a parameter or a parent.

#### 1. Read One Arrow at a Time **Field, parameter or parent**

Read one line at a time. `Cart ◇──▶ PriceRule` is a hollow diamond on `Cart`, so `Cart` has a **field** that is passed in. The star means a **list**. `HalfPrice ┄┄▷ PriceRule` is a dashed line with a hollow triangle, so `HalfPrice` **implements** the interface. `Cart ┄┄> Receipt` is a dashed arrow with no field behind it, so `Cart` only **creates or returns** one.

```text
  Cart ◇────────▶ * «interface» PriceRule
    ┆                 + apply(cents): int
    ┆ creates             △
    ▼                     ┆ implements
  Receipt             HalfPrice
```

```python
from dataclasses import dataclass
from typing import Protocol

class PriceRule(Protocol):
    def apply(self, cents: int) -> int: ...

class HalfPrice:  # dashed line, hollow triangle: implements PriceRule
    def apply(self, cents: int) -> int:
        return cents // 2

@dataclass(frozen=True)
class Receipt:
    total: int

class Cart:
    def __init__(self, rules: list[PriceRule]) -> None:
        self._rules = rules  # hollow diamond and *: a list, passed in

    def checkout(self, cents: int) -> Receipt:
        for rule in self._rules:
            cents = rule.apply(cents)
        return Receipt(cents)  # dashed arrow: created, not stored

print(Cart([HalfPrice()]).checkout(1000))  # Receipt(total=500)
```

```typescript
interface PriceRule {
  apply(cents: number): number;
}

// Dashed line, hollow triangle: implements PriceRule.
class HalfPrice implements PriceRule {
  apply(cents: number): number {
    return Math.floor(cents / 2);
  }
}

class Receipt {
  constructor(readonly total: number) {}
}

class Cart {
  // Hollow diamond and *: a list, passed in.
  constructor(private readonly rules: PriceRule[]) {}

  checkout(cents: number): Receipt {
    // Dashed arrow: created, not stored.
    return new Receipt(this.rules.reduce((sum, rule) => rule.apply(sum), cents));
  }
}

console.log(new Cart([new HalfPrice()]).checkout(1000).total); // 500
```

> **Interactive animation:** `q-16-arrows-to-code`

<a id="17-srp-and-ocp"></a>

## 17. SOLID I: Single Responsibility & Open/Closed

### Theory

- **SRP: a module answers to** `one actor` <!-- great -->
- **OCP: add behaviour by** `adding code, not editing it` <!-- great -->
- **"Open/closed" coined by** `Bertrand Meyer, 1988` <!-- ok -->
- **SOLID collected by** `Robert C. Martin, ~2000` <!-- ok -->

**SOLID** is five principles that Robert C. Martin collected around 2000. Michael Feathers later noticed their initials spelled the acronym. They aren't patterns. They're the *reasons* patterns take the shape they do, and each GoF pattern can be read as a way of satisfying one or more of them. This section covers the first two, and the next section covers the other three.

The **Single Responsibility Principle** (SRP) is usually quoted as "a class should have only one reason to change". That's easy to agree with and hard to apply, because almost anything can be described as one reason or as five. Martin later sharpened it: *a module should be responsible to one, and only one, actor*. An *actor* is a group of people who request changes, such as finance, operations or the database team. If two different groups can ask you to change the same class for unrelated reasons, the class has two responsibilities. Sooner or later, a change for one group will break something for the other.

The **Open/Closed Principle** (OCP) comes from Bertrand Meyer's *Object-Oriented Software Construction* (1988): *software entities should be open for extension, but closed for modification*. In practice, it means arranging code so that the *expected* kinds of change are made by **adding** new code, such as a new class, function or registry entry, rather than by **editing** code that already works and is already tested. Strategy, Decorator, Observer, Factory registries and Visitor are all ways to make one particular axis of a system open/closed.

> **Interactive animation:** `ocp-switch` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Do two groups ask you to change one class?** Split it by actor. The number of methods tells you little.
2. **Each new case edits the same branches?** Arrange the code so a new case is a new class, function or rule.
3. **Which changes should stay cheap?** Open the design only for the kind of change you expect.
4. **The new types are injected from outside?** See [topic 5](#5-dependency-injection) for where to wire them.

<a id="17-1-srp-in-practice"></a>

#### SRP in practice: split by actor

The usual SRP violation is a domain class that has also become the place for formatting and persistence. Each of those concerns belongs to a different group of people, changes at a different rate, and needs different things to test it. Splitting them gives each group one file to change. It also means the domain logic can be tested without a database or a PDF library.

> **Diagram:** `srp-split-by-actor` — Split by Actor — Each Group's Change Lands in One Class. Before: finance, design and the DBA all edit Invoice. After: finance → Invoice, design → InvoiceRenderer, DBA → InvoiceRepository.

**SRP — one class per actor**

```python
from dataclasses import dataclass
from decimal import Decimal

# Before: finance, design and the DBA all edit this one class.
#
# class Invoice:
#     def total(self) -> Decimal: ...        # finance's tax rules
#     def to_pdf(self) -> bytes: ...         # the design team's layout
#     def save(self, conn) -> None: ...      # the DBA's schema

@dataclass(frozen=True)
class InvoiceLine:
    description: str
    amount: Decimal

@dataclass(frozen=True)
class Invoice:  # finance: the business rules, and nothing else
    number: str
    lines: tuple[InvoiceLine, ...]
    vat_rate: Decimal = Decimal("0.20")

    def net(self) -> Decimal:
        return sum((line.amount for line in self.lines), Decimal("0"))

    def total(self) -> Decimal:
        return (self.net() * (1 + self.vat_rate)).quantize(Decimal("0.01"))

class InvoiceRenderer:  # design: layout changes land here
    def to_text(self, invoice: Invoice) -> str:
        rows = [f"{l.description:<30}{l.amount:>10}" for l in invoice.lines]
        return "\n".join([f"Invoice {invoice.number}", *rows, f"{'Total':<30}{invoice.total():>10}"])

class InvoiceRepository:  # the DBA: schema changes land here
    def __init__(self, conn) -> None:
        self._conn = conn

    def save(self, invoice: Invoice) -> None:
        self._conn.execute(
            "insert into invoices (number, total) values (?, ?)",
            (invoice.number, str(invoice.total())),
        )
```

```typescript
// Before: finance, design and the DBA all edit this one class.
//
// class Invoice {
//   total(): number { ... }        // finance's tax rules
//   toPdf(): Uint8Array { ... }    // the design team's layout
//   save(db: Db): void { ... }     // the DBA's schema
// }

interface InvoiceLine {
  readonly description: string;
  readonly amountPence: number;
}

class Invoice {
  // Finance: the business rules, and nothing else.
  constructor(
    readonly number: string,
    readonly lines: readonly InvoiceLine[],
    readonly vatRate = 0.2,
  ) {}

  net(): number {
    return this.lines.reduce((sum, l) => sum + l.amountPence, 0);
  }

  total(): number {
    return Math.round(this.net() * (1 + this.vatRate));
  }
}

class InvoiceRenderer {
  // Design: layout changes land here.
  toText(invoice: Invoice): string {
    const rows = invoice.lines.map((l) => `${l.description.padEnd(30)}${String(l.amountPence).padStart(10)}`);
    return [`Invoice ${invoice.number}`, ...rows, `${"Total".padEnd(30)}${String(invoice.total()).padStart(10)}`].join("\n");
  }
}

class InvoiceRepository {
  // The DBA: schema changes land here.
  constructor(private readonly db: { run(sql: string, params: unknown[]): Promise<void> }) {}

  save(invoice: Invoice): Promise<void> {
    return this.db.run("insert into invoices (number, total) values (?, ?)", [invoice.number, invoice.total()]);
  }
}
```

<a id="17-2-ocp-in-practice"></a>

#### OCP in practice: a list of rules instead of a list of branches

The pricing engine below is *closed* for modification: its loop never changes. It's *open* for extension, because a new promotion is a new class added to the list. That's the same shape as Strategy (section 11), applied to many rules at once.

**OCP — new promotions are new classes**

```python
from dataclasses import dataclass
from decimal import Decimal
from typing import Iterable, Protocol

@dataclass(frozen=True)
class Order:
    subtotal: Decimal
    items: int
    first_order: bool

class DiscountRule(Protocol):
    def amount(self, order: Order) -> Decimal: ...

@dataclass(frozen=True)
class PercentOver:
    threshold: Decimal
    percent: Decimal

    def amount(self, order: Order) -> Decimal:
        return order.subtotal * self.percent / 100 if order.subtotal >= self.threshold else Decimal("0")

@dataclass(frozen=True)
class FirstOrder:
    flat: Decimal

    def amount(self, order: Order) -> Decimal:
        return self.flat if order.first_order else Decimal("0")

class PricingEngine:
    """Closed: this loop never changes. Open: pass in more rules."""

    def __init__(self, rules: Iterable[DiscountRule]) -> None:
        self._rules = tuple(rules)

    def price(self, order: Order) -> Decimal:
        best = max((rule.amount(order) for rule in self._rules), default=Decimal("0"))
        return max(order.subtotal - best, Decimal("0"))

engine = PricingEngine([PercentOver(Decimal("100"), Decimal("10")), FirstOrder(Decimal("15"))])
print(engine.price(Order(subtotal=Decimal("120"), items=3, first_order=True)))  # 120 - max(12, 15) = 105
```

```typescript
interface Order {
  subtotalPence: number;
  items: number;
  firstOrder: boolean;
}

interface DiscountRule {
  amount(order: Order): number;
}

class PercentOver implements DiscountRule {
  constructor(private readonly thresholdPence: number, private readonly percent: number) {}
  amount(order: Order): number {
    return order.subtotalPence >= this.thresholdPence ? Math.round((order.subtotalPence * this.percent) / 100) : 0;
  }
}

class FirstOrder implements DiscountRule {
  constructor(private readonly flatPence: number) {}
  amount(order: Order): number {
    return order.firstOrder ? this.flatPence : 0;
  }
}

class PricingEngine {
  // Closed: this loop never changes. Open: pass in more rules.
  constructor(private readonly rules: readonly DiscountRule[]) {}

  price(order: Order): number {
    const best = Math.max(0, ...this.rules.map((r) => r.amount(order)));
    return Math.max(order.subtotalPence - best, 0);
  }
}

const engine = new PricingEngine([new PercentOver(10_000, 10), new FirstOrder(1500)]);
console.log(engine.price({ subtotalPence: 12_000, items: 3, firstOrder: true })); // 12000 - max(1200, 1500) = 10500
```

- **Strength — SRP isolates whoever asks for changes.** A finance change can't break the PDF layout, because they don't share a file any more.
- **Strength — OCP protects tested code.** Extending by adding means existing tests keep passing, and reviews only have to cover the new class.
- **Weakness — SRP can be over-applied.** Splitting a 40-line class into five 8-line classes, each with one caller, scatters one idea across five files.
- **Weakness — OCP needs a prediction.** You can only close code against the kinds of change you expect. Guess wrong, and the abstraction gets in the way of the change that actually comes.

> **Warning**
>
> **OCP isn't a rule against editing code.** No design is closed against every change, and trying to make one gives you abstraction everywhere and clarity nowhere. Choose the axes that actually change, such as new payment providers, new promotions or new export formats, and close the code against those. Everything else can stay simple, direct, and editable. When a new kind of change shows up a second time, *then* add the seam.

### Questions

1. Split an `Employee` class that serves three different teams

An `Employee` class has `calculate_pay()`, used by finance, `report_hours()`, used by operations, and `save()`, used by the database team. Both `calculate_pay` and `report_hours` call a private helper, `regular_hours()`. Finance asks for a change to how regular hours are counted. What goes wrong, and how should the class be split?

#### 1. One Class per Actor **Shared data only**

This is Martin's own example. The developer changes `regular_hours()` for finance, and finance's tests pass. But operations' `report_hours()` silently starts reporting different numbers, because it shared the helper. Nobody in operations asked for a change, and nobody on the finance side knew operations depended on it. The cause is **two actors sharing one module**. The fix is to give each actor its own class: a `PayCalculator` and an `HoursReporter`, each with its own copy of the regular-hours rule, which is free to drift. They share only the plain employee *data*. If callers want one convenient object, an `Employee` facade can delegate to both. The apparent duplication is deliberate: the two rules look the same today, but they belong to different people.

```python
from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class EmployeeData:  # plain data, no behaviour: safe to share
    id: str
    hourly_rate: Decimal
    hours_by_day: tuple[float, ...]

class PayCalculator:  # finance's rules
    def regular_hours(self, e: EmployeeData) -> float:
        return sum(min(h, 8.0) for h in e.hours_by_day)  # finance: cap at 8 hours per day

    def calculate_pay(self, e: EmployeeData) -> Decimal:
        overtime = sum(e.hours_by_day) - self.regular_hours(e)
        return e.hourly_rate * Decimal(str(self.regular_hours(e))) + e.hourly_rate * Decimal("1.5") * Decimal(str(overtime))

class HoursReporter:  # operations' rules: free to differ from finance's
    def regular_hours(self, e: EmployeeData) -> float:
        return sum(h for h in e.hours_by_day if h <= 10.0)  # ops: ignore anomalous days

    def report_hours(self, e: EmployeeData) -> str:
        return f"{e.id}: {self.regular_hours(e):.1f} regular hours"

class EmployeeFacade:  # optional: one entry point that delegates
    def __init__(self, data: EmployeeData) -> None:
        self._data = data
        self._pay, self._hours = PayCalculator(), HoursReporter()

    def calculate_pay(self) -> Decimal:
        return self._pay.calculate_pay(self._data)

    def report_hours(self) -> str:
        return self._hours.report_hours(self._data)
```

```typescript
interface EmployeeData {
  // Plain data, no behaviour: safe to share.
  readonly id: string;
  readonly hourlyRatePence: number;
  readonly hoursByDay: readonly number[];
}

class PayCalculator {
  // Finance's rules.
  regularHours(e: EmployeeData): number {
    return e.hoursByDay.reduce((sum, h) => sum + Math.min(h, 8), 0); // finance: cap at 8 hours per day
  }

  calculatePay(e: EmployeeData): number {
    const regular = this.regularHours(e);
    const overtime = e.hoursByDay.reduce((a, b) => a + b, 0) - regular;
    return Math.round(e.hourlyRatePence * regular + e.hourlyRatePence * 1.5 * overtime);
  }
}

class HoursReporter {
  // Operations' rules: free to differ from finance's.
  regularHours(e: EmployeeData): number {
    return e.hoursByDay.filter((h) => h <= 10).reduce((a, b) => a + b, 0); // ops: ignore anomalous days
  }

  reportHours(e: EmployeeData): string {
    return `${e.id}: ${this.regularHours(e).toFixed(1)} regular hours`;
  }
}

class EmployeeFacade {
  // Optional: one entry point that delegates.
  private readonly pay = new PayCalculator();
  private readonly hours = new HoursReporter();

  constructor(private readonly data: EmployeeData) {}

  calculatePay(): number {
    return this.pay.calculatePay(this.data);
  }

  reportHours(): string {
    return this.hours.reportHours(this.data);
  }
}
```

2. Make `total_area` accept new shapes without editing it

`total_area(shapes)` checks the type of each shape with `isinstance`. Make it open for new shapes without editing it.

#### 1. Ask Each Shape **New shape, new class**

The function must be edited for every new shape because it **knows how each shape works**. Move that knowledge into the shapes: each one gets an `area()` method, and the function only adds up the results. A new shape is now a new class. Notice what this design is *not* closed against. A new **operation**, such as `perimeter()`, now touches every shape. You always choose one axis. If new operations are the likely change, look at Visitor (section 30).

```python
import math
from dataclasses import dataclass
from typing import Protocol

class Shape(Protocol):
    def area(self) -> float: ...

@dataclass(frozen=True)
class Circle:
    r: float

    def area(self) -> float:
        return math.pi * self.r**2

@dataclass(frozen=True)
class Rect:
    w: float
    h: float

    def area(self) -> float:
        return self.w * self.h

def total_area(shapes: list[Shape]) -> float:  # never edited again
    return sum(s.area() for s in shapes)

@dataclass(frozen=True)
class Triangle:  # added later: one new class, nothing else changes
    base: float
    h: float

    def area(self) -> float:
        return self.base * self.h / 2

print(round(total_area([Circle(1), Rect(2, 3), Triangle(4, 5)]), 2))  # 19.14
```

```typescript
interface Shape {
  area(): number;
}

class Circle implements Shape {
  constructor(private readonly r: number) {}
  area(): number {
    return Math.PI * this.r ** 2;
  }
}

class Rect implements Shape {
  constructor(private readonly w: number, private readonly h: number) {}
  area(): number {
    return this.w * this.h;
  }
}

// Never edited again.
const totalArea = (shapes: Shape[]): number => shapes.reduce((sum, s) => sum + s.area(), 0);

// Added later: one new class, nothing else changes.
class Triangle implements Shape {
  constructor(private readonly base: number, private readonly h: number) {}
  area(): number {
    return (this.base * this.h) / 2;
  }
}

console.log(totalArea([new Circle(1), new Rect(2, 3), new Triangle(4, 5)]).toFixed(2)); // 19.14
```

> **Interactive animation:** `q-17-total-area`

3. Does a class with ten methods break the Single Responsibility Principle?

#### 1. Count Sources of Change **Not by method count**

Not by itself. SRP counts **sources of change**, not methods. A `Money` class with ten arithmetic methods has one reason to change: the rules for money. A class with two methods, `calculate_tax()` and `render_pdf()`, has two, because the finance team and the design team will ask for changes at different times. The practical test is the version history. If unrelated tickets keep editing the same class, it has more than one responsibility, however small it is.

<a id="18-lsp-isp-dip"></a>

## 18. SOLID II: Liskov, Interface Segregation & Dependency Inversion

### Theory

- **LSP: a subtype must** `keep every promise of its parent` <!-- great -->
- **ISP: interface size** `what one client needs` <!-- good -->
- **DIP: who owns the interface** `the high-level policy` <!-- great -->
- **DIP is not** `the same as DI` <!-- bad -->

The **Liskov Substitution Principle** (LSP) comes from Barbara Liskov's 1987 keynote and was formalised with Jeannette Wing in 1994: *if φ(x) is a property provable about objects x of type T, then φ(y) should be true for objects y of type S, where S is a subtype of T.* In plain words: **anywhere the code expects a parent type, any subtype must work without the caller noticing**. That's a promise about *behaviour*, not just method signatures. A subclass that has all the right methods but behaves differently breaks every caller that relied on how the parent behaved.

Behavioural subtyping turns that into checkable rules. A subtype may **not strengthen preconditions**: it can't accept less than the parent did. It may **not weaken postconditions**: it can't promise less than the parent did. It must **preserve invariants**, and it must **not throw new kinds of exception** that callers of the parent couldn't have expected. The textbook violation is `Square extends Rectangle`. Mathematically, a square is a rectangle. Behaviourally, it isn't, because a rectangle promises that setting its width leaves its height alone.

> **Interactive animation:** `lsp-square` — rendered by the page script in the HTML version.

The **Interface Segregation Principle** (ISP) says that *clients shouldn't be forced to depend on methods they don't use*. A "fat" interface, such as a `Machine` with `print`, `scan`, `fax` and `staple`, forces a simple printer to implement `fax` by throwing an error. That's an LSP violation waiting to happen. It also means every client recompiles, or at least gets re-reviewed, when an unrelated method changes. Split the interface by *client need*: `Printer`, `Scanner`, `Fax`. A class can implement several small interfaces, and each client depends on only the one it uses. In Python, `Protocol`, and in TypeScript, structural typing, make this nearly free: the *consumer* can declare the narrow interface it needs, right next to the function that uses it.

The **Dependency Inversion Principle** (DIP) says that *high-level modules shouldn't depend on low-level modules; both should depend on abstractions*. It also says *abstractions shouldn't depend on details*. The key word is *inversion*. In the naive design, the business policy (`ReportService`) imports the storage detail (`PostgresClient`), so the arrows point from policy to detail. Under DIP, the policy *defines and owns* an interface describing what it needs (`ReportStore`), and the detail implements it. The source-code arrow now points from the detail *towards* the policy. That's the opposite direction to the flow of control, which is why it's called an inversion. This is the root idea behind *hexagonal* (ports and adapters) and *clean* architectures.

> **Diagram:** `dip-arrow-flips` — Dependency Inversion Flips the Arrow — the Detail Now Depends on the Policy. Before: ReportService → PostgresClient. After: ReportService → «interface» ReportStore ← implements ← PostgresReportStore.

**DIP — the domain owns the port, the adapter implements it**

```python
# domain/reports.py -- imports nothing from infrastructure.
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Protocol

@dataclass(frozen=True)
class Sale:
    day: date
    amount: Decimal

class ReportStore(Protocol):  # the port: shaped by what the policy needs
    def sales_between(self, start: date, end: date) -> list[Sale]: ...

class ReportService:  # high-level policy
    def __init__(self, store: ReportStore) -> None:
        self._store = store

    def weekly_total(self, week_start: date, week_end: date) -> Decimal:
        return sum((s.amount for s in self._store.sales_between(week_start, week_end)), Decimal("0"))

# adapters/postgres.py -- depends on the domain, never the other way round.
class PostgresReportStore:
    def __init__(self, conn) -> None:
        self._conn = conn

    def sales_between(self, start: date, end: date) -> list[Sale]:
        rows = self._conn.execute("select day, amount from sales where day between %s and %s", (start, end))
        return [Sale(day, Decimal(amount)) for day, amount in rows]

class InMemoryReportStore:  # a second adapter: tests and local runs
    def __init__(self, sales: list[Sale]) -> None:
        self._sales = sales

    def sales_between(self, start: date, end: date) -> list[Sale]:
        return [s for s in self._sales if start <= s.day <= end]
```

```typescript
// domain/reports.ts -- imports nothing from infrastructure.
export interface Sale {
  readonly day: string; // ISO date
  readonly amountPence: number;
}

export interface ReportStore {
  // The port: shaped by what the policy needs.
  salesBetween(start: string, end: string): Promise<Sale[]>;
}

export class ReportService {
  // High-level policy.
  constructor(private readonly store: ReportStore) {}

  async weeklyTotal(weekStart: string, weekEnd: string): Promise<number> {
    const sales = await this.store.salesBetween(weekStart, weekEnd);
    return sales.reduce((sum, s) => sum + s.amountPence, 0);
  }
}

// adapters/postgres.ts -- depends on the domain, never the other way round.
type Pool = { query(sql: string, params: unknown[]): Promise<{ rows: { day: string; amount: number }[] }> };

export class PostgresReportStore implements ReportStore {
  constructor(private readonly pool: Pool) {}

  async salesBetween(start: string, end: string): Promise<Sale[]> {
    const { rows } = await this.pool.query("select day, amount from sales where day between $1 and $2", [start, end]);
    return rows.map((r) => ({ day: r.day, amountPence: r.amount }));
  }
}

export class InMemoryReportStore implements ReportStore {
  // A second adapter: tests and local runs.
  constructor(private readonly sales: Sale[]) {}

  async salesBetween(start: string, end: string): Promise<Sale[]> {
    return this.sales.filter((s) => s.day >= start && s.day <= end);
  }
}
```

#### When to Use It & How to Approach Problems with It

1. **Writing a subclass?** Check that it keeps every promise of the parent, not just the method names.
2. **A method only raises "not supported"?** The interface is too big. Split it into one interface per capability.
3. **High-level code imports low-level details?** Let the policy own the interface and have the details implement it.
4. **A subtype must remove behaviour?** Turn the hierarchy round, for example with a read-only supertype.

- **Strength — LSP makes polymorphism safe.** If every subtype keeps its parent's promises, code written against the parent works with every subtype, including ones written years later.
- **Strength — DIP protects the core from the edges.** Databases, frameworks and vendors can be swapped, or faked in tests, without touching the business rules.
- **Weakness — ISP taken too far makes many tiny interfaces.** Ten one-method interfaces for one class are hard to navigate. Split by real client needs, not by method count.
- **Weakness — DIP adds a layer.** Each port is an interface plus at least one adapter. For a small script that will only ever talk to one database, that's ceremony.

> **Warning**
>
> **Dependency inversion and dependency injection are different things.** Injection is a *technique*: an object gets its collaborators from outside, through its constructor. Inversion is about *which way the source-code dependency points*, and *who owns the interface*. You can inject a `PostgresClient` straight into `ReportService`. That's DI, but no inversion, because the policy still imports the detail. DIP is satisfied only when the interface lives with, and is shaped by, the high-level code that uses it.

### Questions

1. Is a `ReadOnlyList` that extends `list` an LSP violation?

A `ReadOnlyList` class extends `list` and overrides `append` to raise an error. Is that an LSP violation? How do Python and TypeScript model read-only collections instead?

#### 1. Read-Only Supertype **Yes, flip the hierarchy**

Yes. Code that accepts a `list` is allowed to call `append`, because that's part of `list`'s contract. Passing it a `ReadOnlyList` makes that code fail at runtime, so `ReadOnlyList` has **strengthened a precondition**: "you may call append" became "you may not". The fix is to flip the hierarchy. The *read-only* interface is the **supertype**, and the mutable one extends it, because a mutable list can do everything a read-only list can, plus more. That's exactly how both standard libraries are built. Python's `collections.abc.Sequence` has no mutating methods, and `MutableSequence` extends it. A function that only reads should accept `Sequence`. In TypeScript, `ReadonlyArray<T>` has no `push`, and a normal `T[]` can be passed anywhere a `readonly T[]` is expected, but not the other way round. This is ISP and LSP working together: callers ask for the narrowest interface they need.

```python
from collections.abc import MutableSequence, Sequence

# LSP violation: a "list" that breaks list's contract.
class ReadOnlyList(list):
    def append(self, item):
        raise TypeError("read-only")  # callers of list never expected this

def add_default(items: list[str]) -> None:
    items.append("default")  # valid for every list... except ReadOnlyList

# The standard library's design: read-only is the supertype.
def total(prices: Sequence[float]) -> float:  # asks only for what it uses
    return sum(prices)

def add_tax_line(prices: MutableSequence[float], tax: float) -> None:
    prices.append(tax)  # asks for mutation explicitly

assert issubclass(list, MutableSequence) and issubclass(tuple, Sequence)
assert not issubclass(tuple, MutableSequence)

print(total([9.99, 5.00]), total((9.99, 5.00)))  # both work: lists and tuples are Sequences
```

```typescript
// LSP violation: an "array" that breaks Array's contract.
class ReadOnlyList<T> extends Array<T> {
  override push(..._items: T[]): number {
    throw new TypeError("read-only"); // callers of Array never expected this
  }
}

// The language's design: ReadonlyArray is the supertype.
function total(prices: readonly number[]): number {
  // asks only for what it uses
  return prices.reduce((a, b) => a + b, 0);
}

function addTaxLine(prices: number[], tax: number): void {
  prices.push(tax); // asks for mutation explicitly
}

const cart: number[] = [999, 500];
total(cart); // OK: a mutable array is assignable to readonly number[]

const frozen: readonly number[] = cart;
// addTaxLine(frozen, 120);  // compile error: 'push' does not exist on type 'readonly number[]'
```

2. Fix a printer forced to implement `scan()` and `fax()`

A cheap printer must implement `scan()` and `fax()` just to satisfy the `Machine` interface, so both raise an error. Fix the design.

#### 1. One Interface per Capability **Type error, not crash**

This is an **Interface Segregation** problem. The interface describes the richest machine, and poorer ones have to lie. Split it by what a *client* needs: one interface for printing and one for scanning. A class implements as many as it can honour. A function then asks only for the capability it uses, and passing it a machine without that capability becomes a type error instead of a runtime crash.

```python
from typing import Protocol

class Printer(Protocol):
    def print_page(self, text: str) -> str: ...

class Scanner(Protocol):
    def scan(self) -> str: ...

class CheapPrinter:  # honours one promise, and makes no others
    def print_page(self, text: str) -> str:
        return f"printed {text}"

class OfficeMachine:  # honours both
    def print_page(self, text: str) -> str:
        return f"printed {text}"

    def scan(self) -> str:
        return "scanned page"

def print_invoice(printer: Printer) -> str:
    return printer.print_page("invoice")

def archive(scanner: Scanner) -> str:
    return scanner.scan()

print(print_invoice(CheapPrinter()))  # printed invoice
print(archive(OfficeMachine()))       # scanned page
# archive(CheapPrinter())  -> mypy: incompatible type "CheapPrinter"; expected "Scanner"
```

```typescript
interface Printer {
  printPage(text: string): string;
}
interface Scanner {
  scan(): string;
}

// Honours one promise, and makes no others.
class CheapPrinter implements Printer {
  printPage(text: string): string {
    return `printed ${text}`;
  }
}

// Honours both.
class OfficeMachine implements Printer, Scanner {
  printPage(text: string): string {
    return `printed ${text}`;
  }
  scan(): string {
    return "scanned page";
  }
}

const printInvoice = (printer: Printer) => printer.printPage("invoice");
const archive = (scanner: Scanner) => scanner.scan();

console.log(printInvoice(new CheapPrinter())); // printed invoice
console.log(archive(new OfficeMachine())); // scanned page
// archive(new CheapPrinter()); // compile error: Property 'scan' is missing
```

> **Interactive animation:** `q-18-split-printer`

3. Which of these subclasses break Liskov?

Which of these subclasses break Liskov: (a) a cache whose `get()` may return `None` when the parent promised to raise; (b) a queue that accepts more types than its parent; (c) a file store that raises `NetworkError` where the parent only raised `NotFound`?

#### 1. Check the Parent's Promises **Two of three break it**

(a) **Breaks it.** Callers rely on the exception to detect a missing key. Now they receive `None` and fail later, somewhere else. (b) **Fine.** Accepting *more* than the parent is always safe, because every old caller still works. (c) **Breaks it,** because callers handle `NotFound` and nothing else, so the new error escapes. The store should translate it, or the base type should declare a general `StoreError` from the start. The rule to remember: a subtype may **ask for less and promise more**, never the other way round.

<a id="unit-6"></a>

## Unit 6 — Deeper Creational & Structural Patterns

The remaining creational and structural GoF patterns: Abstract Factory, Prototype, Bridge, Composite, Flyweight and Proxy.

<a id="19-abstract-factory"></a>

## 19. Abstract Factory

### Theory

- **Creates** `a family of matching objects` <!-- great -->
- **Guarantees** `families are never mixed` <!-- great -->
- **Adding a new family** `one new factory class` <!-- good -->
- **Adding a new product kind** `edit every factory` <!-- bad -->

**Intent:** *provide an interface for creating families of related or dependent objects without specifying their concrete classes.* Some objects only make sense together. Your app needs a blob store, a queue and a secrets store, and in production all three must come from the same cloud, while in tests all three should be in memory. If each piece of code chooses its own implementation, sooner or later somebody pairs an AWS queue with a local blob store and gets a bug that only shows up in staging. An **abstract factory** is one object with a creation method for each product. Each concrete factory produces a whole consistent *family*. The application receives one factory and asks it for everything, so it can't mix families even by accident.

> **Diagram:** `abstract-factory-one-choice` — Choose the Factory Once — the Whole Family Follows. app code → CloudFactory → LocalFactory (InMemoryBlobStore, InMemoryQueue, EnvSecretStore) or AwsFactory (S3BlobStore, SqsQueue, SecretsManagerStore).

> **Interactive animation:** `abstract-factory-families` — rendered by the page script in the HTML version.

**Abstract Factory — one family per environment**

```python
import os
from collections import defaultdict, deque
from typing import Protocol

class BlobStore(Protocol):
    def put(self, key: str, data: bytes) -> None: ...
    def get(self, key: str) -> bytes: ...

class Queue(Protocol):
    def send(self, body: str) -> None: ...
    def receive(self) -> str | None: ...

class SecretStore(Protocol):
    def get(self, name: str) -> str: ...

class CloudFactory(Protocol):
    def blob_store(self) -> BlobStore: ...
    def queue(self, name: str) -> Queue: ...
    def secrets(self) -> SecretStore: ...

# --- the local family: in memory, for tests and laptops -----------------------
class InMemoryBlobStore:
    def __init__(self) -> None:
        self._data: dict[str, bytes] = {}

    def put(self, key: str, data: bytes) -> None:
        self._data[key] = data

    def get(self, key: str) -> bytes:
        return self._data[key]

class InMemoryQueue:
    def __init__(self) -> None:
        self._messages: deque[str] = deque()

    def send(self, body: str) -> None:
        self._messages.append(body)

    def receive(self) -> str | None:
        return self._messages.popleft() if self._messages else None

class EnvSecretStore:
    def get(self, name: str) -> str:
        return os.environ[name]

class LocalFactory:
    def __init__(self) -> None:
        self._blobs = InMemoryBlobStore()
        self._queues: dict[str, InMemoryQueue] = defaultdict(InMemoryQueue)

    def blob_store(self) -> BlobStore:
        return self._blobs

    def queue(self, name: str) -> Queue:
        return self._queues[name]  # the same name gives the same queue

    def secrets(self) -> SecretStore:
        return EnvSecretStore()

# --- the AWS family: every product talks to the same account and region -------
class S3BlobStore:
    def __init__(self, s3, bucket: str) -> None:
        self._s3, self._bucket = s3, bucket

    def put(self, key: str, data: bytes) -> None:
        self._s3.put_object(Bucket=self._bucket, Key=key, Body=data)

    def get(self, key: str) -> bytes:
        return self._s3.get_object(Bucket=self._bucket, Key=key)["Body"].read()

class SqsQueue:
    def __init__(self, sqs, url: str) -> None:
        self._sqs, self._url = sqs, url

    def send(self, body: str) -> None:
        self._sqs.send_message(QueueUrl=self._url, MessageBody=body)

    def receive(self) -> str | None:
        messages = self._sqs.receive_message(QueueUrl=self._url, MaxNumberOfMessages=1).get("Messages", [])
        if not messages:
            return None
        self._sqs.delete_message(QueueUrl=self._url, ReceiptHandle=messages[0]["ReceiptHandle"])
        return messages[0]["Body"]

class SecretsManagerStore:
    def __init__(self, client) -> None:
        self._client = client

    def get(self, name: str) -> str:
        return self._client.get_secret_value(SecretId=name)["SecretString"]

class AwsFactory:
    def __init__(self, session, bucket: str, queue_urls: dict[str, str]) -> None:
        self._session, self._bucket, self._urls = session, bucket, queue_urls

    def blob_store(self) -> BlobStore:
        return S3BlobStore(self._session.client("s3"), self._bucket)

    def queue(self, name: str) -> Queue:
        return SqsQueue(self._session.client("sqs"), self._urls[name])

    def secrets(self) -> SecretStore:
        return SecretsManagerStore(self._session.client("secretsmanager"))
```

```typescript
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { DeleteMessageCommand, ReceiveMessageCommand, SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";
import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";

export interface BlobStore {
  put(key: string, data: Uint8Array): Promise<void>;
  get(key: string): Promise<Uint8Array>;
}
export interface Queue {
  send(body: string): Promise<void>;
  receive(): Promise<string | undefined>;
}
export interface SecretStore {
  get(name: string): Promise<string>;
}
export interface CloudFactory {
  blobStore(): BlobStore;
  queue(name: string): Queue;
  secrets(): SecretStore;
}

// --- the local family: in memory, for tests and laptops ---------------------
class InMemoryBlobStore implements BlobStore {
  private readonly data = new Map<string, Uint8Array>();
  async put(key: string, data: Uint8Array) {
    this.data.set(key, data);
  }
  async get(key: string) {
    const value = this.data.get(key);
    if (!value) throw new Error(`no such key: ${key}`);
    return value;
  }
}

class InMemoryQueue implements Queue {
  private readonly messages: string[] = [];
  async send(body: string) {
    this.messages.push(body);
  }
  async receive() {
    return this.messages.shift();
  }
}

class EnvSecretStore implements SecretStore {
  async get(name: string) {
    const value = process.env[name];
    if (value === undefined) throw new Error(`missing secret ${name}`);
    return value;
  }
}

export class LocalFactory implements CloudFactory {
  private readonly blobs = new InMemoryBlobStore();
  private readonly queues = new Map<string, InMemoryQueue>();

  blobStore() {
    return this.blobs;
  }
  queue(name: string) {
    if (!this.queues.has(name)) this.queues.set(name, new InMemoryQueue()); // same name, same queue
    return this.queues.get(name)!;
  }
  secrets() {
    return new EnvSecretStore();
  }
}

// --- the AWS family: every product talks to the same account and region -----
class S3BlobStore implements BlobStore {
  constructor(private readonly s3: S3Client, private readonly bucket: string) {}
  async put(key: string, data: Uint8Array) {
    await this.s3.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: data }));
  }
  async get(key: string) {
    const out = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    return out.Body!.transformToByteArray();
  }
}

class SqsQueue implements Queue {
  constructor(private readonly sqs: SQSClient, private readonly url: string) {}
  async send(body: string) {
    await this.sqs.send(new SendMessageCommand({ QueueUrl: this.url, MessageBody: body }));
  }
  async receive() {
    const out = await this.sqs.send(new ReceiveMessageCommand({ QueueUrl: this.url, MaxNumberOfMessages: 1 }));
    const message = out.Messages?.[0];
    if (!message) return undefined;
    await this.sqs.send(new DeleteMessageCommand({ QueueUrl: this.url, ReceiptHandle: message.ReceiptHandle }));
    return message.Body;
  }
}

class SecretsManagerStore implements SecretStore {
  constructor(private readonly client: SecretsManagerClient) {}
  async get(name: string) {
    const out = await this.client.send(new GetSecretValueCommand({ SecretId: name }));
    return out.SecretString!;
  }
}

export class AwsFactory implements CloudFactory {
  constructor(
    private readonly region: string,
    private readonly bucket: string,
    private readonly queueUrls: Record<string, string>,
  ) {}

  blobStore() {
    return new S3BlobStore(new S3Client({ region: this.region }), this.bucket);
  }
  queue(name: string) {
    return new SqsQueue(new SQSClient({ region: this.region }), this.queueUrls[name]);
  }
  secrets() {
    return new SecretsManagerStore(new SecretsManagerClient({ region: this.region }));
  }
}
```

#### When to Use It & How to Approach Problems with It

1. **Must several objects match, like a queue and a store from one cloud?** Build them all from one factory.
2. **Choose the factory once,** at the composition root, so the rest of the code cannot mix families.
3. **Only one product?** A plain function or Factory Method ([topic 6](#6-factory-method)) is enough.
4. **Expect new product kinds often?** Think twice: each one changes the interface and every concrete factory.

- **Strength — consistency is guaranteed.** Code that only ever talks to one factory can't combine products from two families.
- **Strength — switching a whole environment is one decision.** Local, AWS, or a future GCP family: the composition root picks one factory, and nothing else changes.
- **Weakness — new product kinds are expensive.** Adding a `cache()` method means editing the interface *and* every concrete factory. The pattern is closed against new families, not against new products.
- **Weakness — heavyweight for one product.** If a "family" has one member, this is just a factory with extra ceremony.

<a id="19-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `abstract-factory` — One factory creates every product of a family, so products from two families never meet. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** several objects must come from the same family, and mixing families would be a bug.
2. **Use it when** you switch whole environments: local, staging, production, or one cloud for another.
3. **Skip it when** there is only one product. That's a Factory Method or a plain function.
4. **Expect to pay** when a new *kind* of product appears, because every factory must learn it.
5. **You have already used it in** Python's DB-API, where one driver module gives you a matching `connect()`, cursor and exception types.

> **Tip**
>
> In Python and TypeScript, a "family" doesn't have to be a class hierarchy. **A module that exports matching constructors is an abstract factory**: `import storage.local as cloud` versus `import storage.aws as cloud`, where both modules define `blob_store()`, `queue()` and `secrets()`. Use classes when a factory needs its own state, like a shared session, a region or a cache of queues, as both factories above do.

### Questions

1. Where do you choose the factory, and how do you keep it enforced?

Where should the choice of factory happen, and how do you stop the rest of the code from creating products some other way?

#### 1. Choose at the Composition Root **Choose once**

The choice happens **once**, in the composition root, based on configuration such as an environment variable. Everything below that receives a `CloudFactory`, or better, only the specific products it needs, already created. Two habits keep families from being mixed. First, **the concrete product classes aren't imported outside the factory module**. Many teams enforce that with a lint rule or by not exporting the classes. Second, **application code depends on the interfaces** (`BlobStore`, `Queue`), never on `S3BlobStore`. Then the only way to get a queue is from the factory, so the only queues that exist come from the chosen family. Tests use `LocalFactory` and get a full, consistent, in-memory world without touching the network.

```python
import os

import boto3

def build_factory() -> CloudFactory:
    env = os.environ.get("APP_ENV", "local")
    if env == "local":
        return LocalFactory()
    if env in {"staging", "production"}:
        session = boto3.Session(region_name=os.environ["AWS_REGION"])
        urls = {"orders": os.environ["ORDERS_QUEUE_URL"]}
        return AwsFactory(session, bucket=os.environ["BUCKET"], queue_urls=urls)
    raise ValueError(f"unknown APP_ENV {env!r}")

class ReceiptService:  # sees only interfaces, built from one family
    def __init__(self, blobs: BlobStore, queue: Queue) -> None:
        self._blobs, self._queue = blobs, queue

    def store(self, order_id: str, pdf: bytes) -> None:
        key = f"receipts/{order_id}.pdf"
        self._blobs.put(key, pdf)
        self._queue.send(key)

factory = build_factory()
receipts = ReceiptService(factory.blob_store(), factory.queue("orders"))

def test_receipt_is_stored_and_announced() -> None:
    local = LocalFactory()
    ReceiptService(local.blob_store(), local.queue("orders")).store("A-1", b"%PDF")
    assert local.blob_store().get("receipts/A-1.pdf") == b"%PDF"
    assert local.queue("orders").receive() == "receipts/A-1.pdf"
```

```typescript
export function buildFactory(env = process.env.APP_ENV ?? "local"): CloudFactory {
  if (env === "local") return new LocalFactory();
  if (env === "staging" || env === "production") {
    return new AwsFactory(process.env.AWS_REGION!, process.env.BUCKET!, {
      orders: process.env.ORDERS_QUEUE_URL!,
    });
  }
  throw new Error(`unknown APP_ENV ${env}`);
}

export class ReceiptService {
  // Sees only interfaces, built from one family.
  constructor(private readonly blobs: BlobStore, private readonly queue: Queue) {}

  async store(orderId: string, pdf: Uint8Array): Promise<void> {
    const key = `receipts/${orderId}.pdf`;
    await this.blobs.put(key, pdf);
    await this.queue.send(key);
  }
}

const factory = buildFactory();
export const receipts = new ReceiptService(factory.blobStore(), factory.queue("orders"));

test("receipt is stored and announced", async () => {
  const local = new LocalFactory();
  await new ReceiptService(local.blobStore(), local.queue("orders")).store("A-1", new Uint8Array([37]));
  expect(await local.blobStore().get("receipts/A-1.pdf")).toEqual(new Uint8Array([37]));
  expect(await local.queue("orders").receive()).toBe("receipts/A-1.pdf");
});
```

> **Interactive animation:** `q-19-choose-factory`

2. Do light and dark themes need a factory class hierarchy?

A design system has light and dark themes. Buttons, dialogs and inputs must never mix. Do you need a class hierarchy?

#### 1. Object of Functions **No classes needed**

No. The pattern is the **guarantee that things match**, not the classes. An object that maps each product name to a constructor is already an abstract factory. The interface is the set of keys, and the type checker makes sure that every theme provides all of them. If you add a `tooltip`, each incomplete theme fails to compile, which is exactly the reminder you want.

```python
from collections.abc import Callable
from dataclasses import dataclass

@dataclass(frozen=True)
class Theme:  # the abstract factory: every field is required
    button: Callable[[str], str]
    dialog: Callable[[str], str]

light = Theme(
    button=lambda text: f"[white button: {text}]",
    dialog=lambda text: f"(white dialog: {text})",
)
dark = Theme(
    button=lambda text: f"[black button: {text}]",
    dialog=lambda text: f"(black dialog: {text})",
)

def confirm_box(theme: Theme) -> str:  # uses one family and cannot mix two
    return theme.dialog("Delete?") + " " + theme.button("Yes")

print(confirm_box(dark))  # (black dialog: Delete?) [black button: Yes]
```

```typescript
// The abstract factory: every key is required.
interface Theme {
  button(text: string): string;
  dialog(text: string): string;
}

const light: Theme = {
  button: (text) => `[white button: ${text}]`,
  dialog: (text) => `(white dialog: ${text})`,
};
const dark: Theme = {
  button: (text) => `[black button: ${text}]`,
  dialog: (text) => `(black dialog: ${text})`,
};

// Uses one family and cannot mix two.
const confirmBox = (theme: Theme) => `${theme.dialog("Delete?")} ${theme.button("Yes")}`;

console.log(confirmBox(dark)); // (black dialog: Delete?) [black button: Yes]
console.log(confirmBox(light)); // (white dialog: Delete?) [white button: Yes]
```

3. Factory Method, Abstract Factory, Builder: what does each decide?

Factory Method, Abstract Factory and Builder are all "creational". What does each one decide?

#### 1. Compare What Each Decides **Class, family or assembly**

1. **Factory Method** decides *which class* one object has. A subclass answers.
2. **Abstract Factory** decides *which family* a group of objects comes from. One object answers for all of them.
3. **Builder** decides *how one complex object is put together*. The class is usually fixed, and the steps vary.

They also combine. An abstract factory is often implemented with one factory method per product, and one of those products can be a builder.

<a id="20-prototype"></a>

## 20. Prototype

### Theory

- **New objects come from** `copying an existing one` <!-- ok -->
- **A shallow copy shares** `every nested object` <!-- bad -->
- **Python** `copy.copy · copy.deepcopy` <!-- ok -->
- **JavaScript** `structuredClone · Object.create` <!-- ok -->

**Intent:** *specify the kinds of objects to create using a prototypical instance, and create new objects by copying this prototype.* Sometimes building an object from scratch is expensive or awkward. It might be loaded from a file, assembled from many settings, or tuned by hand. And what you really want is "one like that, with these changes". Prototype keeps a few fully configured instances, the *prototypes*, and creates new objects by **cloning** one and adjusting the copy. It's also a way to create objects without naming their class: whoever holds a prototype can produce more of whatever it is.

JavaScript is built on a language-level version of this idea. Every object has a *prototype* that it delegates missing properties to, and `Object.create(proto)` makes a new object whose prototype is `proto`. That's delegation, not copying, but it has the same trap as a shallow copy, as you'll see below. The hard part of the pattern is never the cloning call. It's deciding **how deep the copy goes**.

> **Diagram:** `shallow-vs-deep-clone` — Set beta = True on the Clone — a Shallow Copy Changes the Template Too. Shallow: enterprise and acme → the same features dict, so beta = True shows in both. Deep: acme gets its own dict, so the template keeps beta = False.

> **Analogy** 📄
>
> **Picture it — a folder of document templates**
>
> You don't write every invoice from a blank page. You open the templates folder, duplicate "Invoice — EU customer", and change the name and the amount. Now imagine the copies all *pointed at* the template's logo file instead of including their own: recolour the logo in one invoice, and every invoice changes with it. That's the shallow-copy bug.

> **Interactive animation:** `prototype-copy` — rendered by the page script in the HTML version.

**Prototype — a registry of configured templates with a controlled deep copy**

```python
import copy
from dataclasses import dataclass, field
from typing import ClassVar

class TemplateCache:
    """Expensive to build, read-only once built: safe to share between clones."""

    def __init__(self, names: list[str]) -> None:
        self.templates = {n: f"<template {n}>" for n in names}

@dataclass
class TenantConfig:
    name: str
    features: dict[str, bool] = field(default_factory=dict)
    limits: dict[str, int] = field(default_factory=dict)
    regions: list[str] = field(default_factory=list)
    templates: TemplateCache | None = None

    _shared: ClassVar[frozenset[str]] = frozenset({"templates"})

    def __deepcopy__(self, memo: dict) -> "TenantConfig":
        cls = type(self)
        clone = cls.__new__(cls)
        memo[id(self)] = clone  # register first, so cycles resolve to this copy
        for name, value in vars(self).items():
            setattr(clone, name, value if name in self._shared else copy.deepcopy(value, memo))
        return clone

class PrototypeRegistry:
    def __init__(self) -> None:
        self._prototypes: dict[str, TenantConfig] = {}

    def register(self, key: str, prototype: TenantConfig) -> None:
        self._prototypes[key] = prototype

    def create(self, key: str, **overrides) -> TenantConfig:
        clone = copy.deepcopy(self._prototypes[key])
        for attr, value in overrides.items():
            setattr(clone, attr, value)
        return clone

shared = TemplateCache(["welcome", "invoice", "reset-password"])
registry = PrototypeRegistry()
registry.register("starter", TenantConfig("starter", {"sso": False, "beta": False}, {"seats": 5}, ["eu-west-1"], shared))
registry.register("enterprise", TenantConfig("enterprise", {"sso": True, "beta": False}, {"seats": 500}, ["eu-west-1", "us-east-1"], shared))

acme = registry.create("enterprise", name="acme")
acme.features["beta"] = True                                     # changes acme only
assert registry.create("enterprise").features["beta"] is False   # the prototype is untouched
assert acme.templates is shared                                  # the expensive part is shared on purpose
```

```typescript
class TemplateCache {
  // Expensive to build, read-only once built: safe to share between clones.
  readonly templates: ReadonlyMap<string, string>;
  constructor(names: string[]) {
    this.templates = new Map(names.map((n) => [n, `<template ${n}>`]));
  }
}

class TenantConfig {
  constructor(
    public name: string,
    public features: Record<string, boolean>,
    public limits: Record<string, number>,
    public regions: string[],
    readonly templates: TemplateCache, // shared on purpose
  ) {}

  // structuredClone(this) would return a plain object and lose the class and its
  // methods, so clone deliberately: deep-copy data, share the read-only cache.
  clone(): TenantConfig {
    return new TenantConfig(
      this.name,
      structuredClone(this.features),
      structuredClone(this.limits),
      [...this.regions],
      this.templates,
    );
  }
}

class PrototypeRegistry {
  private readonly prototypes = new Map<string, TenantConfig>();

  register(key: string, prototype: TenantConfig): void {
    this.prototypes.set(key, prototype);
  }

  create(key: string, overrides: Partial<Pick<TenantConfig, "name">> = {}): TenantConfig {
    const prototype = this.prototypes.get(key);
    if (!prototype) throw new Error(`no prototype "${key}"`);
    return Object.assign(prototype.clone(), overrides);
  }
}

const shared = new TemplateCache(["welcome", "invoice", "reset-password"]);
const registry = new PrototypeRegistry();
registry.register("starter", new TenantConfig("starter", { sso: false, beta: false }, { seats: 5 }, ["eu-west-1"], shared));
registry.register("enterprise", new TenantConfig("enterprise", { sso: true, beta: false }, { seats: 500 }, ["eu-west-1", "us-east-1"], shared));

const acme = registry.create("enterprise", { name: "acme" });
acme.features.beta = true; // changes acme only
console.assert(registry.create("enterprise").features.beta === false); // the prototype is untouched
console.assert(acme.templates === shared); // the expensive part is shared on purpose
```

#### When to Use It & How to Approach Problems with It

1. **Need "one like that, with these changes"?** Keep a configured instance and copy it.
2. **Before you clone:** decide field by field what to share and what to deep-copy.
3. **A change in one copy shows up in others?** A shallow copy is sharing a nested object.
4. **Building from scratch is cheap and simple?** Call the constructor and skip the pattern.

- **Strength — configured objects are cheap to make.** Ten tenant tiers, game units or document templates, each built once and then cloned as often as needed.
- **Strength — creation without naming the class.** Code holding a prototype can produce more of it, even if it was loaded from config or a plugin.
- **Weakness — copy depth is a design decision.** Every field has to be classified as copied or shared, and an unclassified field is a bug waiting to happen.
- **Weakness — deep copies can be slow and surprising.** `deepcopy` walks the entire object graph, including things you never meant to copy.

<a id="20-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `prototype` — The client asks an existing object to copy itself, so it doesn't need to know the class. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** new objects are mostly "like that one, with small changes".
2. **Use it when** building from scratch is slow, such as parsing, loading or many validation steps.
3. **Prefer immutable data** when you can. Then a copy with changes is one line, and nothing can leak.
4. **Skip it when** the object holds live resources: connections, locks, open files.
5. **You have already used it in** `dict.copy()`, `dataclasses.replace()`, `structuredClone()`, and "Duplicate" in any design tool.

> **Warning**
>
> **Deep copy copies too much.** `copy.deepcopy` walks every reference, so a config holding a lock, a database connection or an open file fails with errors like `TypeError: cannot pickle '_thread.lock' object`, or worse, quietly duplicates a resource. JavaScript's `structuredClone` throws a `DataCloneError` on functions, and it returns plain objects for class instances, losing their methods. Decide per field what is copied and what is shared, and write that decision down in a `clone()` or `__deepcopy__` method, as above.

### Questions

1. A tenant's beta flag shows up for other tenants. Fix it

Each tenant's config is created by copying a template config. After a support engineer turns on a beta flag for one tenant, other tenants start seeing the beta feature too. What happened, and what are two fixes?

#### 1. Deep-Copy Mutable Parts **Shallow copy bug**

The copy was **shallow**. `copy.copy(template)`, `dict(template)`, `{ ...template }` and `Object.assign({}, template)` all create a new *outer* object, but nested dicts and lists are still the *same objects* as the template's. Setting `tenant.features["beta"] = True` writes into the shared `features` dict, which changes the template and every tenant copied from it. The first fix is to **deep-copy** the mutable parts, with `copy.deepcopy` or `structuredClone`, or by copying each nested field yourself as `TenantConfig.clone()` does. The second fix, usually the better one, is to make the config **immutable**. When nothing can be changed in place, sharing is safe, copies are never needed, and "change a flag" becomes "create a new config with a new flags mapping".

```python
import copy
from dataclasses import dataclass, replace
from types import MappingProxyType

template = {"plan": "pro", "features": {"beta": False}}

# The bug: a shallow copy shares the nested dict.
tenant_a = copy.copy(template)
tenant_a["features"]["beta"] = True
assert template["features"]["beta"] is True  # every tenant now has beta

# Fix 1: deep-copy the mutable parts.
template = {"plan": "pro", "features": {"beta": False}}
tenant_b = copy.deepcopy(template)
tenant_b["features"]["beta"] = True
assert template["features"]["beta"] is False

# Fix 2: make the config immutable, so sharing is safe and copies are unnecessary.
@dataclass(frozen=True)
class Config:
    plan: str
    features: MappingProxyType  # a read-only view of a dict

base = Config("pro", MappingProxyType({"beta": False}))
tenant_c = replace(base, features=MappingProxyType({**base.features, "beta": True}))
assert base.features["beta"] is False and tenant_c.features["beta"] is True
```

```typescript
type Features = Record<string, boolean>;

let template = { plan: "pro", features: { beta: false } as Features };

// The bug: a shallow copy shares the nested object.
const tenantA = { ...template };
tenantA.features.beta = true;
console.assert(template.features.beta === true); // every tenant now has beta

// Fix 1: deep-copy the data.
template = { plan: "pro", features: { beta: false } };
const tenantB = structuredClone(template);
tenantB.features.beta = true;
console.assert(template.features.beta === false);

// Fix 2: make the config immutable, so sharing is safe and copies are unnecessary.
interface Config {
  readonly plan: string;
  readonly features: Readonly<Features>;
}

const base: Config = Object.freeze({ plan: "pro", features: Object.freeze({ beta: false }) });
const tenantC: Config = { ...base, features: { ...base.features, beta: true } };
console.assert(base.features.beta === false && tenantC.features.beta === true);
```

> **Interactive animation:** `q-20-shared-flags`

2. Write a correct `clone()` for TypeScript and Python

You clone a class instance with `structuredClone()` and its methods are gone. In Python, `copy.copy()` keeps the methods but shares a list. Write a correct `clone()` for both.

#### 1. A Clone You Control **Choose copy per field**

Generic copy tools know the **data**, not your intent. `structuredClone` copies plain data and drops the class, so methods and private fields disappear. `copy.copy` keeps the class but copies one level only. A `clone()` method written by hand solves both, because it goes through the constructor and decides per field what to copy and what to share. In Python you can hook into the standard tool by defining `__copy__`, so `copy.copy(obj)` does the right thing everywhere.

```python
import copy

class Playlist:
    def __init__(self, title: str, songs: list[str], cover: bytes) -> None:
        self.title, self.songs, self.cover = title, songs, cover

    def __copy__(self) -> "Playlist":
        # songs: copied, because it changes. cover: shared, because bytes can't change.
        return Playlist(self.title, list(self.songs), self.cover)

original = Playlist("Focus", ["A", "B"], b"...")
twin = copy.copy(original)
twin.songs.append("C")
print(original.songs, twin.songs)     # ['A', 'B'] ['A', 'B', 'C']
print(twin.cover is original.cover)   # True
```

```typescript
class Playlist {
  constructor(readonly title: string, readonly songs: string[], readonly cover: Uint8Array) {}

  add(song: string): void {
    this.songs.push(song);
  }

  clone(): Playlist {
    // songs: copied, because it changes. cover: shared, because nobody edits it.
    return new Playlist(this.title, [...this.songs], this.cover);
  }
}

const original = new Playlist("Focus", ["A", "B"], new Uint8Array(3));

const lost = structuredClone(original);
console.log(lost instanceof Playlist, typeof lost.add); // false undefined

const twin = original.clone();
twin.add("C");
console.log(original.songs.join(), twin.songs.join()); // A,B A,B,C
```

3. JavaScript has "prototypes" built in. Is that the Prototype pattern?

#### 1. Copying Versus Sharing **A relative, not the same**

It's a relative, not the same thing. The **pattern** makes a new object by *copying* a configured one, so afterwards the two are independent. JavaScript's **prototype chain** *shares*: an object that lacks a property looks it up in its prototype, live. Change the prototype later, and every object that didn't override the property sees the change. That's useful for methods, which is why `class` puts them there. It's a trap for mutable data, because pushing into an array found on the prototype changes it for everyone.

<a id="21-bridge"></a>

## 21. Bridge

### Theory

- **Separates** `abstraction from implementation` <!-- ok -->
- **Classes for M × N combinations** `M + N` <!-- great -->
- **When you apply it** `up front, by design` <!-- ok -->
- **Classic example** `database drivers` <!-- good -->

**Intent:** *decouple an abstraction from its implementation so that the two can vary independently.* The words are confusing, because here "abstraction" and "implementation" don't mean "interface" and "class". They mean **two separate hierarchies**. The *abstraction* hierarchy is what clients use, the high-level operations: an `Alert`, a `Digest`, a `Reminder`. The *implementor* hierarchy is the low-level platform those operations run on: `Email`, `SMS`, `Slack`. The abstraction **holds** an implementor (that reference is the "bridge") and builds its high-level behaviour out of the implementor's small set of **primitive operations**. Either side can grow without touching the other.

You've already met the problem Bridge solves: it's the class explosion from section 3. Bridge is that composition fix, applied deliberately, *up front*, when you can see two dimensions of change from the start. Python's database API (PEP 249) is a real-world bridge. Application code and ORMs are written against the API's connection and cursor operations, and each database *driver* implements those primitives for Postgres, MySQL or SQLite. Python's `logging` has the same shape: loggers decide *what* to record, and handlers decide *where* it goes.

> **Diagram:** `bridge-two-axes` — Bridge: Alert calls send(), whichever channel it holds. Alert, Digest, Reminder on one side; Email, SMS, Slack, Push on the other → one reference (`self.channel`) joins them; 3 + 4 = 7 classes cover 12 combinations.

> **Interactive animation:** `bridge-matrix` — rendered by the page script in the HTML version.

**Bridge — notifications over channels**

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass

# --- implementor: the platform's primitive operations ---------------------------
class Channel(ABC):
    max_length: int = 10_000

    @abstractmethod
    def send(self, to: str, subject: str, body: str) -> None: ...

class EmailChannel(Channel):
    def send(self, to: str, subject: str, body: str) -> None:
        print(f"[email] to={to} subject={subject!r}\n{body}")

class SmsChannel(Channel):
    max_length = 160

    def send(self, to: str, subject: str, body: str) -> None:
        print(f"[sms] to={to}: {body}")  # SMS has no subject line

class SlackChannel(Channel):
    max_length = 4_000

    def send(self, to: str, subject: str, body: str) -> None:
        print(f"[slack] {to}: *{subject}* {body}")

# --- abstraction: high-level operations built from the primitives ---------------
class Notification(ABC):
    def __init__(self, channel: Channel) -> None:
        self.channel = channel  # the bridge

    def fit(self, text: str) -> str:
        limit = self.channel.max_length
        return text if len(text) <= limit else text[: limit - 1] + "…"

    @abstractmethod
    def notify(self, to: str) -> None: ...

@dataclass
class Incident:
    service: str
    summary: str

class Alert(Notification):
    def __init__(self, channel: Channel, incident: Incident) -> None:
        super().__init__(channel)
        self.incident = incident

    def notify(self, to: str) -> None:
        subject = f"ALERT {self.incident.service}"
        self.channel.send(to, subject, self.fit(f"{subject}: {self.incident.summary}"))

class Digest(Notification):
    def __init__(self, channel: Channel, items: list[str]) -> None:
        super().__init__(channel)
        self.items = items

    def notify(self, to: str) -> None:
        body = "\n".join(f"- {item}" for item in self.items)
        self.channel.send(to, f"Your digest ({len(self.items)} items)", self.fit(body))

Alert(SmsChannel(), Incident("payments", "p99 latency above 2s for 5 minutes")).notify("+44 7700 900123")
# [sms] to=+44 7700 900123: ALERT payments: p99 latency above 2s for 5 minutes
Digest(EmailChannel(), ["3 new orders", "1 refund"]).notify("ops@example.com")
# [email] to=ops@example.com subject='Your digest (2 items)'
# - 3 new orders
# - 1 refund
```

```typescript
// --- implementor: the platform's primitive operations -------------------------
interface Channel {
  readonly maxLength: number;
  send(to: string, subject: string, body: string): void;
}

class EmailChannel implements Channel {
  readonly maxLength = 10_000;
  send(to: string, subject: string, body: string) {
    console.log(`[email] to=${to} subject=${JSON.stringify(subject)}\n${body}`);
  }
}

class SmsChannel implements Channel {
  readonly maxLength = 160;
  send(to: string, _subject: string, body: string) {
    console.log(`[sms] to=${to}: ${body}`); // SMS has no subject line
  }
}

class SlackChannel implements Channel {
  readonly maxLength = 4_000;
  send(to: string, subject: string, body: string) {
    console.log(`[slack] ${to}: *${subject}* ${body}`);
  }
}

// --- abstraction: high-level operations built from the primitives -------------
abstract class Notification {
  constructor(protected readonly channel: Channel) {} // the bridge

  protected fit(text: string): string {
    const limit = this.channel.maxLength;
    return text.length <= limit ? text : text.slice(0, limit - 1) + "…";
  }

  abstract notify(to: string): void;
}

class Alert extends Notification {
  constructor(channel: Channel, private readonly incident: { service: string; summary: string }) {
    super(channel);
  }
  notify(to: string) {
    const subject = `ALERT ${this.incident.service}`;
    this.channel.send(to, subject, this.fit(`${subject}: ${this.incident.summary}`));
  }
}

class Digest extends Notification {
  constructor(channel: Channel, private readonly items: string[]) {
    super(channel);
  }
  notify(to: string) {
    const body = this.items.map((item) => `- ${item}`).join("\n");
    this.channel.send(to, `Your digest (${this.items.length} items)`, this.fit(body));
  }
}

new Alert(new SmsChannel(), { service: "payments", summary: "p99 latency above 2s for 5 minutes" }).notify("+44 7700 900123");
// [sms] to=+44 7700 900123: ALERT payments: p99 latency above 2s for 5 minutes
new Digest(new EmailChannel(), ["3 new orders", "1 refund"]).notify("ops@example.com");
// [email] to=ops@example.com subject="Your digest (2 items)"
// - 3 new orders
// - 1 refund
```

#### When to Use It & How to Approach Problems with It

1. **Class names combine two ideas?** You have two dimensions. Give each its own hierarchy and let one hold the other.
2. **First step:** list the few primitive operations the platform side offers, then build the high-level features from them.
3. **M times N classes looming?** A bridge needs about M plus N. See [topic 3](#3-composition-and-delegation).
4. **Only one side ever varies?** A single injected collaborator is enough.

- **Strength — two axes grow independently.** A new channel works with every notification type at once, and a new notification type works on every channel.
- **Strength — the platform stays hidden.** Clients only see `Alert` and `Digest`. Which channel is used can be decided per user, at runtime.
- **Weakness — you need the primitives right.** If the implementor's operations are too narrow, every new abstraction needs a new primitive, which means editing every channel.
- **Weakness — it's up-front design.** If only one axis ever varies, the second hierarchy is ceremony.

<a id="21-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `bridge` — Two hierarchies grow separately. The single arrow between them is the bridge. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** you can name **two** independent axes of change, such as *what is sent* and *how it is sent*.
2. **Use it when** class names start to combine words: `PdfInvoiceEmail`, `HtmlInvoiceEmail`, `PdfInvoiceSms`.
3. **Skip it when** only one axis varies. Then it's a Strategy, or just a parameter.
4. **Put the effort** into the small set of primitive operations between the two sides.
5. **You have already used it in** Python's `logging` (loggers and handlers) and in database toolkits (queries and drivers).

> **Tip**
>
> The hard part of Bridge is choosing the **primitive operations**. Make them the smallest set every platform can genuinely support, like `send(to, subject, body)` and `max_length`, and keep platform-specific features, such as Slack threads or email attachments, out of the shared interface. If one platform needs a capability others lack, expose it as an optional capability check, like `supports_attachments`, rather than a method that the others implement by throwing.

### Questions

1. Add WhatsApp and Escalation to a Bridge notification design

Product asks for WhatsApp (1,000-character limit, no subject line) and for a new notification type, `Escalation`, which repeats an alert to a manager. How many classes change in the Bridge design, and how is Bridge different from Strategy and Adapter?

#### 1. Two Additions, No Edits **Zero classes changed**

**Zero existing classes change.** WhatsApp is one new implementor, and `Escalation` is one new abstraction that composes existing behaviour. Both work with everything already there, and that's the whole payoff: two additions instead of the seven a subclass-per-combination design would need. On the comparison: **Strategy** has the same shape, an object holding a swappable collaborator, but the collaborator is one *algorithm* inside one class. **Bridge** splits a whole design into *two hierarchies*, each expected to grow, and connects them through a set of primitives. **Adapter** is the after-the-fact cousin. You use it when two existing interfaces don't fit, whereas Bridge is designed in from the start so that they never have to be adapted.

```python
class WhatsAppChannel(Channel):  # one new implementor
    max_length = 1_000

    def send(self, to: str, subject: str, body: str) -> None:
        print(f"[whatsapp] {to}: {body}")  # no subject line, like SMS

class Escalation(Notification):  # one new abstraction, built from existing ones
    def __init__(self, channel: Channel, alert: Alert, manager: str) -> None:
        super().__init__(channel)
        self.alert, self.manager = alert, manager

    def notify(self, to: str) -> None:
        self.alert.notify(to)
        incident = self.alert.incident
        self.channel.send(self.manager, "Escalated", self.fit(f"Unacknowledged: {incident.service}: {incident.summary}"))

alert = Alert(WhatsAppChannel(), Incident("search", "index lag 15 minutes"))
Escalation(SlackChannel(), alert, manager="@oncall-lead").notify("+44 7700 900456")
```

```typescript
class WhatsAppChannel implements Channel {
  // One new implementor.
  readonly maxLength = 1_000;
  send(to: string, _subject: string, body: string) {
    console.log(`[whatsapp] ${to}: ${body}`); // no subject line, like SMS
  }
}

class Escalation extends Notification {
  // One new abstraction, built from existing ones.
  constructor(
    channel: Channel,
    private readonly alert: Alert,
    private readonly incident: { service: string; summary: string },
    private readonly manager: string,
  ) {
    super(channel);
  }
  notify(to: string) {
    this.alert.notify(to);
    this.channel.send(this.manager, "Escalated", this.fit(`Unacknowledged: ${this.incident.service}: ${this.incident.summary}`));
  }
}

const incident = { service: "search", summary: "index lag 15 minutes" };
new Escalation(new SlackChannel(), new Alert(new WhatsAppChannel(), incident), incident, "@oncall-lead").notify("+44 7700 900456");
```

2. Make any remote work with any device, then add a party remote

Model remote controls and devices so that any remote works with any device. Then add a "party" remote.

#### 1. Separate Features From Primitives **7 classes, not 12**

There are two axes. **Devices** know primitives: power and volume. **Remotes** offer features built from them. The remote holds a device, and that field is the bridge. The party remote is one new class, and it works with every device that exists, including ones written later. Count the classes: 3 remotes and 4 devices need 7 classes. One subclass per pair would need 12.

```python
from typing import Protocol

class Device(Protocol):  # the implementor: small primitives
    name: str
    volume: int

class Tv:
    name, volume = "TV", 10

class Radio:
    name, volume = "Radio", 30

class Remote:  # the abstraction: features built from the primitives
    def __init__(self, device: Device) -> None:
        self.device = device  # the bridge

    def louder(self) -> str:
        self.device.volume = min(100, self.device.volume + 10)
        return f"{self.device.name} at {self.device.volume}"

class PartyRemote(Remote):  # one new class, works with every device
    def party(self) -> str:
        self.device.volume = 100
        return f"{self.device.name} at full volume"

print(Remote(Tv()).louder())         # TV at 20
print(PartyRemote(Radio()).party())  # Radio at full volume
print(PartyRemote(Tv()).louder())    # TV at 20
```

```typescript
// The implementor: small primitives.
interface Device {
  readonly name: string;
  volume: number;
}

const tv = (): Device => ({ name: "TV", volume: 10 });
const radio = (): Device => ({ name: "Radio", volume: 30 });

// The abstraction: features built from the primitives.
class Remote {
  constructor(protected readonly device: Device) {} // the bridge

  louder(): string {
    this.device.volume = Math.min(100, this.device.volume + 10);
    return `${this.device.name} at ${this.device.volume}`;
  }
}

// One new class, works with every device.
class PartyRemote extends Remote {
  party(): string {
    this.device.volume = 100;
    return `${this.device.name} at full volume`;
  }
}

console.log(new Remote(tv()).louder()); // TV at 20
console.log(new PartyRemote(radio()).party()); // Radio at full volume
```

> **Interactive animation:** `q-21-remote-bridge`

3. How can you tell a Bridge was needed and never built?

You open an old codebase. What tells you that a Bridge was needed and never built?

#### 1. Spot the Combined Names **Three warning signs**

Three signs. **Class names that are combinations**, such as `WindowsDarkButton`, `WindowsLightButton` and `MacDarkButton`. **Multiplying work**: adding one platform means adding one class per theme. **Copied code** between classes that differ in only one of the two words. To fix it, pick the axis with the smaller set of operations and make it an interface, then move one combination over at a time. You don't have to convert everything in one step.

<a id="22-composite"></a>

## 22. Composite

### Theory

- **Structure** `a part–whole tree` <!-- ok -->
- **Leaf and group are treated** `identically` <!-- great -->
- **Typical traversal** `recursive, post-order` <!-- ok -->
- **What bites** `cycles and very deep trees` <!-- bad -->

**Intent:** *compose objects into tree structures to represent part–whole hierarchies. Composite lets clients treat individual objects and compositions of objects uniformly.* A file is a node, and a folder is a node that contains nodes. A product is priced, and a bundle is priced from the products inside it, some of which may be bundles themselves. The client calls `size()` or `price()` on whatever it's holding and never asks "is this a leaf or a group?". A **Leaf** answers directly. A **Composite** answers by asking its children and combining their answers. The DOM, UI component trees, abstract syntax trees, organisation charts and permission groups are all composites.

The one real design decision is where the child-management methods, like `add` and `remove`, live. Put them on the shared **Component** interface for *transparency*: clients never need to know what they're holding, but calling `add` on a leaf must then fail at runtime. Put them only on **Composite** for *safety*: the type system prevents adding children to a leaf, but clients sometimes have to check the type. GoF leans towards transparency. Typed languages usually choose safety.

> **Diagram:** `composite-price-rollup` — kit.price(): children answer first, then each bundle discounts. Headset 30.00 + Stand 13.20, less 5% = 41.04 → Keyboard 25.00 + Audio 41.04, less 10% = 59.44.

> **Interactive animation:** `composite-tree` — rendered by the page script in the HTML version.

**Composite — products and nested bundles**

```python
from __future__ import annotations

from abc import ABC, abstractmethod
from decimal import ROUND_HALF_UP, Decimal
from typing import Iterator

CENT = Decimal("0.01")

class Item(ABC):
    def __init__(self, name: str) -> None:
        self.name = name

    @abstractmethod
    def price(self) -> Decimal: ...

    @abstractmethod
    def leaves(self) -> Iterator[Product]: ...

class Product(Item):  # leaf
    def __init__(self, name: str, price: str) -> None:
        super().__init__(name)
        self._price = Decimal(price)

    def price(self) -> Decimal:
        return self._price

    def leaves(self) -> Iterator[Product]:
        yield self

class Bundle(Item):  # composite: "safe" design, children only here
    def __init__(self, name: str, discount_percent: int = 0) -> None:
        super().__init__(name)
        self.discount = Decimal(discount_percent) / 100
        self.children: list[Item] = []

    def add(self, *items: Item) -> Bundle:
        for item in items:
            if item is self or (isinstance(item, Bundle) and item.contains(self)):
                raise ValueError(f"adding {item.name!r} would create a cycle")
            self.children.append(item)
        return self

    def contains(self, target: Item) -> bool:
        return any(child is target or (isinstance(child, Bundle) and child.contains(target)) for child in self.children)

    def price(self) -> Decimal:  # post-order: children first, then this node
        subtotal = sum((child.price() for child in self.children), Decimal("0"))
        return (subtotal * (1 - self.discount)).quantize(CENT, ROUND_HALF_UP)

    def leaves(self) -> Iterator[Product]:
        for child in self.children:
            yield from child.leaves()

audio = Bundle("Audio", discount_percent=5).add(Product("Headset", "30.00"), Product("Stand", "13.20"))
kit = Bundle("Starter kit", discount_percent=10).add(Product("Keyboard", "25.00"), audio)
print(kit.price())                          # 59.44
print([p.name for p in kit.leaves()])       # ['Keyboard', 'Headset', 'Stand']
```

```typescript
interface Item {
  readonly name: string;
  pricePence(): number;
  leaves(): Generator<Product>;
}

class Product implements Item {
  // Leaf.
  constructor(readonly name: string, private readonly pence: number) {}

  pricePence(): number {
    return this.pence;
  }

  *leaves(): Generator<Product> {
    yield this;
  }
}

class Bundle implements Item {
  // Composite: "safe" design, children only here.
  private readonly children: Item[] = [];

  constructor(readonly name: string, private readonly discountPercent = 0) {}

  add(...items: Item[]): this {
    for (const item of items) {
      if (item === this || (item instanceof Bundle && item.contains(this))) {
        throw new Error(`adding "${item.name}" would create a cycle`);
      }
      this.children.push(item);
    }
    return this;
  }

  contains(target: Item): boolean {
    return this.children.some((c) => c === target || (c instanceof Bundle && c.contains(target)));
  }

  pricePence(): number {
    // Post-order: children first, then this node.
    const subtotal = this.children.reduce((sum, c) => sum + c.pricePence(), 0);
    return Math.round(subtotal * (1 - this.discountPercent / 100));
  }

  *leaves(): Generator<Product> {
    for (const child of this.children) yield* child.leaves();
  }
}

const audio = new Bundle("Audio", 5).add(new Product("Headset", 3000), new Product("Stand", 1320));
const kit = new Bundle("Starter kit", 10).add(new Product("Keyboard", 2500), audio);
console.log(kit.pricePence()); // 5944
console.log([...kit.leaves()].map((p) => p.name)); // ['Keyboard', 'Headset', 'Stand']
```

#### When to Use It & How to Approach Problems with It

1. **Do items contain items, like files and folders?** Give leaf and group one interface and let the group ask its children.
2. **Where do `add` and `remove` go?** Put them on the group, so nobody can add a child to a leaf.
3. **Can the structure loop back?** Keep a visited set while you walk it.
4. **Very deep tree?** Walk it with your own stack instead of recursion.

- **Strength — clients stay simple.** One call, `price()`, works on a single product or a bundle of bundles, with no type checks.
- **Strength — new node types slot in.** A `Subscription` leaf or a `BuyTwoGetOne` composite works everywhere the tree is used.
- **Weakness — the uniform interface can be too general.** Operations that make sense only for leaves or only for groups end up on the shared interface, or need type checks.
- **Weakness — hidden cost.** One `price()` call may walk thousands of nodes. Cache subtotals on composites if the tree is large and read often.

<a id="22-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `composite` — A composite is a component and also holds components. That loop is what makes a tree. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** the data is a tree, and callers want to treat one item and a group the same way.
2. **Use it when** an operation on a group is the combination of the same operation on its children: size, price, render, permission.
3. **Skip it when** the nesting is fixed at two levels, such as an order and its lines. A list is enough.
4. **Protect against** cycles and very deep trees if the data comes from users.
5. **You have already used it in** the DOM, React component trees, file systems and JSON.

> **Warning**
>
> **A composite that can contain itself never finishes.** A bundle added to one of its own sub-bundles, a group nested inside its own member group, or a symlink pointing at a parent folder all send a recursive `price()` or `size()` into infinite recursion. Prevent cycles when adding children, as `Bundle.add` does, or detect them while traversing with a visited set, as `total_sizes` does. Do both if the data can come from outside.

### Questions

1. Total the size of a directory tree 50,000 levels deep

Compute the total size of a directory tree that can be 50,000 levels deep (a generated build artefact). Why does the obvious recursive Composite fail, and what do you do instead?

#### 1. Iterative Post-Order Walk **No stack overflow**

The recursive version, `size = sum(child.size() for child in children)`, uses one stack frame per level. Python's default recursion limit is about 1,000 frames (`sys.getrecursionlimit()`), and a JavaScript engine typically allows around ten thousand frames before throwing `RangeError: Maximum call stack size exceeded`. So a deep but otherwise ordinary tree crashes the program. The fix keeps the Composite *structure* but changes the *traversal*: walk the tree **iteratively, with an explicit stack** that lives on the heap. That needs a post-order traversal, because a folder's size is known only after all its children are. One clean way is two passes. First collect the nodes in pre-order with a stack, then process that list in reverse, which visits every child before its parent. Track visited nodes as well, because real file systems contain symlink cycles.

```python
from dataclasses import dataclass, field

@dataclass(eq=False)
class Node:
    name: str
    own_bytes: int = 0
    children: list["Node"] = field(default_factory=list)

def total_sizes(root: Node) -> dict[int, int]:
    """Size of every subtree, without recursion. Keys are id(node)."""
    order, stack, seen = [], [root], set()
    while stack:  # pass 1: pre-order on an explicit stack
        node = stack.pop()
        if id(node) in seen:  # cycle or shared node (e.g. a symlink loop)
            continue
        seen.add(id(node))
        order.append(node)
        stack.extend(node.children)
    sizes: dict[int, int] = {}
    for node in reversed(order):  # pass 2: every child is finished before its parent
        sizes[id(node)] = node.own_bytes + sum(sizes.get(id(c), 0) for c in node.children)
    return sizes

# A chain 50,000 levels deep: recursion would exceed the default limit.
root = node = Node("d0", 1)
for depth in range(1, 50_000):
    child = Node(f"d{depth}", 1)
    node.children.append(child)
    node = child
print(total_sizes(root)[id(root)])  # 50000
```

```typescript
interface Node {
  name: string;
  ownBytes: number;
  children: Node[];
}

export function totalSizes(root: Node): Map<Node, number> {
  // Size of every subtree, without recursion.
  const order: Node[] = [];
  const stack: Node[] = [root];
  const seen = new Set<Node>();
  while (stack.length) {
    // Pass 1: pre-order on an explicit stack.
    const node = stack.pop()!;
    if (seen.has(node)) continue; // cycle or shared node (e.g. a symlink loop)
    seen.add(node);
    order.push(node);
    stack.push(...node.children);
  }
  const sizes = new Map<Node, number>();
  for (const node of order.reverse()) {
    // Pass 2: every child is finished before its parent.
    sizes.set(node, node.ownBytes + node.children.reduce((sum, c) => sum + (sizes.get(c) ?? 0), 0));
  }
  return sizes;
}

// A chain 50,000 levels deep: recursion would overflow the call stack.
const root: Node = { name: "d0", ownBytes: 1, children: [] };
let node = root;
for (let depth = 1; depth < 50_000; depth++) {
  const child: Node = { name: `d${depth}`, ownBytes: 1, children: [] };
  node.children.push(child);
  node = child;
}
console.log(totalSizes(root).get(root)); // 50000
```

2. Check nested group membership that survives a cycle

Users can be in groups, and groups can contain groups. Write a check for "does this group contain Mia, directly or indirectly?" that survives a cycle.

#### 1. Recursive Check With Visited Set **Cycle safe**

A user and a group answer the same question, "do you contain this name?", so this is a Composite. The user compares names. The group asks its members. Real directories also contain **cycles**, because someone adds group A to B and B to A. Keep a set of groups you've already visited and skip them. `any()` and `some()` stop at the first match, so the check doesn't walk more of the tree than it needs.

```python
from dataclasses import dataclass, field

@dataclass(eq=False)
class User:
    name: str

    def contains(self, name: str, seen: set[int]) -> bool:
        return self.name == name

@dataclass(eq=False)
class Group:
    title: str
    members: list["User | Group"] = field(default_factory=list)

    def contains(self, name: str, seen: set[int]) -> bool:
        if id(self) in seen:  # already asked this group: a cycle or a shared member
            return False
        seen.add(id(self))
        return any(member.contains(name, seen) for member in self.members)

staff = Group("staff")
backend = Group("backend", [User("Mia"), staff])  # the cycle
staff.members += [User("Ben"), backend]

print(staff.contains("Mia", set()))  # True
print(staff.contains("Zoe", set()))  # False
```

```typescript
interface Member {
  contains(name: string, seen?: Set<Member>): boolean;
}

class User implements Member {
  constructor(private readonly name: string) {}

  contains(name: string): boolean {
    return this.name === name;
  }
}

class Group implements Member {
  readonly members: Member[] = [];

  contains(name: string, seen = new Set<Member>()): boolean {
    if (seen.has(this)) return false; // already asked this group: a cycle or a shared member
    seen.add(this);
    return this.members.some((member) => member.contains(name, seen));
  }
}

const staff = new Group();
const backend = new Group();
backend.members.push(new User("Mia"), staff); // the cycle
staff.members.push(new User("Ben"), backend);

console.log(staff.contains("Mia")); // true
console.log(staff.contains("Zoe")); // false
```

> **Interactive animation:** `q-22-group-cycle`

3. Should `add(child)` live on every node, or only on groups?

#### 1. Keep It on Groups **Type safety wins**

It's a trade between two good things. On **every node**, clients never check types, but calling `add` on a leaf must fail at runtime. On **groups only**, the type checker stops you from adding to a leaf, but a client holding a plain node may have to ask "are you a group?". Choose *groups only* in typed code. Most clients read the tree far more often than they change it, and the code that builds the tree already knows which nodes are groups.

<a id="23-flyweight"></a>

## 23. Flyweight

### Theory

- **What's shared** `intrinsic, immutable state` <!-- great -->
- **What the caller supplies** `extrinsic state, per use` <!-- ok -->
- **Python's own flyweights** `small ints · interned strings` <!-- ok -->
- **A flyweight must be** `immutable` <!-- bad -->

**Intent:** *use sharing to support large numbers of fine-grained objects efficiently.* Some programs need millions of small objects: characters in a document, markers on a map, trees in a game world, cells in a spreadsheet. Most of each object's data is the same as thousands of others. Every tree of a given species has the same mesh, texture and colour. Only its position and size differ. Flyweight splits the state in two. **Intrinsic** state is shared, immutable, and stored once per distinct value in a flyweight object. **Extrinsic** state is unique per use, stored compactly by the client, and passed in when needed. A **factory** with a cache makes sure each distinct intrinsic state exists exactly once.

> **Diagram:** `flyweight-shared-styles` — 100,000 markers, only 2 style objects. each marker keeps its position, label and a style reference → one blue and one red `MarkerStyle`, each with its 24 KB icon, are shared.

Language runtimes use flyweights all the time. CPython pre-allocates small integers (from −5 to 256, and up to 1024 since Python 3.15) and returns the same objects every time. String literals that look like identifiers are *interned*, and `sys.intern()` lets you intern your own strings, which saves memory and makes dictionary lookups on repeated keys faster. JavaScript engines intern strings and share *hidden classes* (shapes) between objects created with the same properties in the same order. A related but separate optimisation is shrinking each object, with `__slots__` in Python or typed arrays in JavaScript. Real systems often combine the two.

```text
Without flyweights: 1,000,000 markers × (icon 24 KB + font + colour) ≈ 24 GB
With flyweights:    3 MarkerStyle objects × ~24 KB                   ≈ 72 KB
                  + 1,000,000 × (lat 8 B + lon 8 B + style index 1 B) ≈ 17 MB
```

> **Analogy** 🔤
>
> **Picture it — a typeface on a page**
>
> A book page holds thousands of letter "e"s, but the font file stores the shape of "e" only once. Each "e" on the page only records where it sits and how big it is. Flyweight splits every object the same way: shared immutable state stored once, unique per-use state passed in.

> **Interactive animation:** `flyweight-share` — rendered by the page script in the HTML version.

**Flyweight — shared marker styles, compact per-marker data**

```python
from dataclasses import dataclass
from functools import cache

@dataclass(frozen=True, slots=True)
class MarkerStyle:  # flyweight: intrinsic, immutable, shared
    icon: str
    colour: str
    font: str
    icon_bytes: bytes  # the expensive part, loaded once per style

    def draw(self, lat: float, lon: float, label: str) -> str:  # extrinsic state passed in
        return f"{self.icon}@({lat:.4f},{lon:.4f}) {label} [{self.colour}]"

@cache  # the flyweight factory: one object per distinct intrinsic state
def marker_style(icon: str, colour: str, font: str = "Inter") -> MarkerStyle:
    return MarkerStyle(icon, colour, font, icon_bytes=b"\x89PNG" + b"\x00" * 24_000)

@dataclass(slots=True)  # extrinsic state: small, one per marker
class Marker:
    lat: float
    lon: float
    label: str
    style: MarkerStyle  # a reference, not a copy

markers = [
    Marker(51.5 + i * 1e-5, -0.12, f"store {i}", marker_style("pin", "red" if i % 2 else "blue"))
    for i in range(100_000)
]
styles = {id(m.style) for m in markers}
print(len(markers), "markers share", len(styles), "style objects")  # 100000 markers share 2 style objects
print(markers[7].style.draw(markers[7].lat, markers[7].lon, markers[7].label))  # pin@(51.5001,-0.1200) store 7 [red]
```

```typescript
interface MarkerStyle {
  // Flyweight: intrinsic, immutable, shared.
  readonly icon: string;
  readonly colour: string;
  readonly font: string;
  readonly iconBytes: Uint8Array; // the expensive part, loaded once per style
}

const styles = new Map<string, MarkerStyle>();

// The flyweight factory: one object per distinct intrinsic state.
export function markerStyle(icon: string, colour: string, font = "Inter"): MarkerStyle {
  const key = `${icon}|${colour}|${font}`;
  let style = styles.get(key);
  if (!style) {
    style = Object.freeze({ icon, colour, font, iconBytes: new Uint8Array(24_000) });
    styles.set(key, style);
  }
  return style;
}

export function draw(style: MarkerStyle, lat: number, lon: number, label: string): string {
  return `${style.icon}@(${lat.toFixed(4)},${lon.toFixed(4)}) ${label} [${style.colour}]`; // extrinsic state passed in
}

interface Marker {
  // Extrinsic state: small, one per marker.
  lat: number;
  lon: number;
  label: string;
  style: MarkerStyle; // a reference, not a copy
}

const markers: Marker[] = Array.from({ length: 100_000 }, (_, i) => ({
  lat: 51.5 + i * 1e-5,
  lon: -0.12,
  label: `store ${i}`,
  style: markerStyle("pin", i % 2 ? "red" : "blue"),
}));
console.log(markers.length, "markers share", new Set(markers.map((m) => m.style)).size, "style objects");  // 100000 markers share 2 style objects
console.log(draw(markers[7].style, markers[7].lat, markers[7].lon, markers[7].label));                      // pin@(51.5001,-0.1200) store 7 [red]
```

#### When to Use It & How to Approach Problems with It

1. **Millions of objects eating memory?** Store the repeated part once and pass the unique part in.
2. **Before you build it:** count the objects and the distinct shared values, and work out the saving.
3. **Never change a shared object.** It must be immutable, or every user sees the change.
4. **Objects handed out, used and returned in turn?** That is an object pool, not a flyweight.

- **Strength — memory drops by orders of magnitude.** The shared part is stored once per distinct value, not once per object.
- **Strength — cheaper comparisons.** Shared flyweights can be compared by identity, and interned strings make dictionary lookups faster.
- **Weakness — extrinsic state moves to the client.** Code has to pass position and label into every call, which makes APIs clumsier.
- **Weakness — only pays off at scale.** For a few thousand objects, the factory and the split state are complexity without a measurable benefit.

<a id="23-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `flyweight` — Clients keep the unique data. The factory hands out one shared flyweight per kind. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** you have very many objects, and most of their data repeats. Measure first.
2. **Split the state:** what is the same for thousands of objects goes into the shared part, and what is unique stays outside.
3. **Skip it when** you have a few thousand objects, or when the repeated part is small.
4. **Never share** something that can change.
5. **You have already used it in** Python's small integers and interned strings, fonts, and sprite sheets in games.

<a id="23-2-object-pool-sharing-one-after-another"></a>

#### Object pool: sharing one after another

An **object pool** looks similar and solves a different problem. A flyweight is shared by many users **at the same time**, so it must never change. A pooled object is used by **one user at a time**, handed back, and then given to the next one. Pools are for things that are slow to create, such as database connections, threads and large buffers.

> **Interactive animation:** `object-pool` — rendered by the page script in the HTML version.

Three rules make a pool safe:

1. **Always give it back,** even when the code fails. Use `with` or `try` / `finally`.
2. **Reset it before reuse.** Otherwise one user's data leaks into the next user's request.
3. **Limit the size, and wait with a timeout.** An unlimited pool only moves the overload to the database.

**A small pool with a limit**

```python
from collections.abc import Iterator
from contextlib import contextmanager
from queue import Empty, Queue

class Connection:
    created = 0

    def __init__(self) -> None:
        Connection.created += 1
        self.id = Connection.created
        self.in_transaction = False

    def reset(self) -> None:
        self.in_transaction = False

class Pool:
    def __init__(self, size: int) -> None:
        self._free: Queue[Connection] = Queue()
        for _ in range(size):
            self._free.put(Connection())

    @contextmanager
    def borrow(self, timeout: float = 1.0) -> Iterator[Connection]:
        try:
            conn = self._free.get(timeout=timeout)
        except Empty:
            raise TimeoutError("every connection is busy") from None
        try:
            yield conn
        finally:
            conn.reset()         # no leftovers for the next user
            self._free.put(conn)  # runs even if the caller raised

pool = Pool(size=1)
with pool.borrow() as first:
    try:
        with pool.borrow(timeout=0.01):
            pass
    except TimeoutError as err:
        print(err)  # every connection is busy

with pool.borrow() as second:
    print(second is first, Connection.created)  # True 1
```

```typescript
class Connection {
  static created = 0;
  readonly id = ++Connection.created;
  inTransaction = false;

  reset(): void {
    this.inTransaction = false;
  }
}

class Pool {
  readonly #free: Connection[];
  readonly #waiting: ((conn: Connection) => void)[] = [];

  constructor(size: number) {
    this.#free = Array.from({ length: size }, () => new Connection());
  }

  // Runs fn with a connection and always gives it back.
  async use<T>(fn: (conn: Connection) => Promise<T>): Promise<T> {
    const conn = this.#free.pop() ?? (await new Promise<Connection>((ready) => this.#waiting.push(ready)));
    try {
      return await fn(conn);
    } finally {
      conn.reset(); // no leftovers for the next user
      const next = this.#waiting.shift();
      if (next) next(conn);
      else this.#free.push(conn);
    }
  }
}

const pool = new Pool(1);
const ids = await Promise.all([1, 2, 3].map((job) => pool.use(async (conn) => `job ${job} on connection ${conn.id}`)));
console.log(ids.join("; ")); // job 1 on connection 1; job 2 on connection 1; job 3 on connection 1
console.log(Connection.created); // 1
```

> **Tip**
>
> Don't pool ordinary objects. Creating a small object is very cheap in both languages, and the garbage collector is good at throwing it away. A pool of plain objects is usually slower, and it adds the risk of forgetting a reset.

> **Warning**
>
> **A flyweight must be immutable, because everyone shares it.** If one marker changes its style object's colour to show it's selected, a hundred thousand markers turn yellow. Freeze flyweights (`frozen=True`, `Object.freeze`) and model per-object variation as extrinsic state. A related Python trap: `a is b` happens to be `True` for small cached integers and interned strings, which tempts people into using `is` for equality. It breaks as soon as a value is outside the cache: `int("5000") is int("5000")` is `False`, although the numbers are equal. Use `==` for values, and `is` only for identity, such as `is None`.

### Questions

1. Shrink a map of two million markers that uses 3 GB

A map shows two million markers, each an object holding its own icon bitmap, colour, font and coordinates. The browser tab uses 3 GB and stutters when panning. Redesign the data.

#### 1. Shared Styles, Columnar Data **Stop copying bitmaps**

Find the **intrinsic** state: the icon, colour and font repeat across almost every marker, because there are only a handful of marker *kinds*. Make those a few shared, frozen style objects from a factory. That alone removes the bitmaps from two million objects. Then look at the **extrinsic** state: latitude, longitude and a style choice per marker. At two million entries, even small objects carry overhead per object. So store the extrinsic state as **columns** instead of objects: one `Float64Array` of latitudes, one of longitudes, and a `Uint8Array` of style indexes into the style table. That's 17 bytes per marker, and it's cache-friendly to iterate when deciding what's on screen. The flyweights handle what's shared, and the column layout handles what isn't.

```python
from array import array

class MarkerLayer:
    def __init__(self, styles: list[MarkerStyle]) -> None:
        self.styles = styles  # the flyweights, stored once
        self.lats = array("d")  # 8 bytes per marker
        self.lons = array("d")  # 8 bytes per marker
        self.style_ids = bytearray()  # 1 byte per marker (up to 256 styles)

    def add(self, lat: float, lon: float, style_id: int) -> None:
        self.lats.append(lat)
        self.lons.append(lon)
        self.style_ids.append(style_id)

    def visible(self, south: float, north: float, west: float, east: float):
        for i in range(len(self.lats)):
            if south <= self.lats[i] <= north and west <= self.lons[i] <= east:
                yield self.lats[i], self.lons[i], self.styles[self.style_ids[i]]

layer = MarkerLayer([marker_style("pin", "red"), marker_style("pin", "blue"), marker_style("star", "gold")])
for i in range(2_000_000):
    layer.add(51.0 + (i % 1000) * 1e-3, -1.0 + (i // 1000) * 1e-3, i % 3)
print(sum(1 for _ in layer.visible(51.2, 51.21, -0.5, -0.49)))  # markers in one small viewport
```

```typescript
export class MarkerLayer {
  private lats: Float64Array; // 8 bytes per marker
  private lons: Float64Array; // 8 bytes per marker
  private styleIds: Uint8Array; // 1 byte per marker (up to 256 styles)
  private count = 0;

  constructor(private readonly styles: MarkerStyle[], capacity: number) {
    this.lats = new Float64Array(capacity);
    this.lons = new Float64Array(capacity);
    this.styleIds = new Uint8Array(capacity);
  }

  add(lat: number, lon: number, styleId: number): void {
    this.lats[this.count] = lat;
    this.lons[this.count] = lon;
    this.styleIds[this.count] = styleId;
    this.count++;
  }

  *visible(south: number, north: number, west: number, east: number) {
    for (let i = 0; i < this.count; i++) {
      const lat = this.lats[i];
      const lon = this.lons[i];
      if (lat >= south && lat <= north && lon >= west && lon <= east) yield { lat, lon, style: this.styles[this.styleIds[i]] };
    }
  }
}

const layer = new MarkerLayer([markerStyle("pin", "red"), markerStyle("pin", "blue"), markerStyle("star", "gold")], 2_000_000);
for (let i = 0; i < 2_000_000; i++) layer.add(51 + (i % 1000) * 1e-3, -1 + Math.floor(i / 1000) * 1e-3, i % 3);
console.log([...layer.visible(51.2, 51.21, -0.5, -0.49)].length); // markers in one small viewport
```

> **Interactive animation:** `q-23-marker-columns`

2. Before building a flyweight, how do you estimate what it will save?

#### 1. Do the Arithmetic First **About 99% here**

Do the arithmetic on paper first. Say one million markers each hold a 2 KB icon, and there are 5 different icons.

1. **Before:** 1,000,000 × 2 KB ≈ 2 GB.
2. **After:** 5 × 2 KB of icons, plus one reference of 8 bytes per marker ≈ 8 MB.
3. **What stays:** the unique data, such as two coordinates, is needed either way. Two 8-byte numbers per marker are 16 MB.

So sharing saves about 99% here, and it's worth it. If the repeated part were 20 bytes and you had 5,000 objects, you'd save 100 KB, and the extra factory wouldn't be worth reading.

3. What is the difference between a cache, a flyweight and an object pool?

#### 1. Ask Who Shares and Why **Reuse, memory or set-up**

1. **Cache:** keeps *results* so you don't compute them again. Entries can be thrown away at any time, and the program still works.
2. **Flyweight:** keeps *identical immutable objects* so that many users share one copy at the same moment. The goal is memory.
3. **Object pool:** keeps *expensive mutable objects* and lends each to one user at a time. The goal is to avoid set-up time.

Ask two questions: can two users hold it at the same time, and may it change? Yes and no is a flyweight. No and yes is a pool.

<a id="24-proxy"></a>

## 24. Proxy

### Theory

- **Interface** `same as the real subject` <!-- great -->
- **Kinds** `virtual · protection · remote · caching` <!-- ok -->
- **Built into the language** `JS Proxy · Python __getattr__` <!-- good -->
- **Classic ORM trap** `N + 1 lazy loads` <!-- bad -->

**Intent:** *provide a surrogate or placeholder for another object to control access to it.* A proxy implements the same interface as the **real subject** and sits in front of it, so it has the same shape as a Decorator (section 10). The difference is intent: a decorator adds behaviour, while a proxy *controls access*. The common kinds are named by what they control. A **virtual proxy** controls *when* the real object is created, by creating it lazily on first use. A **protection proxy** controls *who* may call it, by checking permissions. A **remote proxy** controls *where* it runs: every gRPC or RPC client stub is a local object standing in for a remote one. A **caching proxy** controls *whether* the real call happens at all. A **smart reference** adds bookkeeping, such as reference counting, locking or access logging.

Both languages have proxy machinery built in. JavaScript's `Proxy` object wraps any target with *traps* for `get`, `set`, `has`, `deleteProperty` and more, and `Reflect` provides the default behaviour for each trap. Vue 3's reactivity system is built on it: reading a property through the proxy records a dependency, and writing one triggers updates. In Python, `__getattr__` intercepts lookups of missing attributes, `weakref.proxy` makes a proxy that doesn't keep its target alive, and `unittest.mock` objects are proxies that record calls. ORMs use virtual proxies for **lazy loading**: `order.customer` looks like a field, but the first access runs a query.

> **Diagram:** `proxy-guard-then-load` — Two proxies guard one report: it loads only when allowed and used. client → access proxy (permission check) → lazy proxy (load on first use) → `Report`; without permission it raises `PermissionError` and nothing is loaded.

> **Interactive animation:** `wrapper-layers` (variant `proxy`) — rendered by the page script in the HTML version.

**Proxy — virtual and protection proxies, by hand and with language support**

```python
from typing import Callable, Generic, TypeVar

T = TypeVar("T")

class Report:
    def __init__(self, report_id: str) -> None:
        print(f"loading 40 MB for {report_id}...")  # expensive
        self.report_id = report_id

    def export_pdf(self) -> bytes:
        return f"%PDF {self.report_id}".encode()

class LazyProxy(Generic[T]):
    """Virtual proxy: creates the real object on first attribute access."""

    def __init__(self, factory: Callable[[], T]) -> None:
        self._factory = factory
        self._target: T | None = None

    def _real(self) -> T:
        if self._target is None:
            self._target = self._factory()
        return self._target

    def __getattr__(self, name: str):  # called only for attributes the proxy lacks
        return getattr(self._real(), name)

    @property
    def __class__(self):  # isinstance() also consults __class__, so the proxy passes type checks
        return type(self._real())

class ReportAccessProxy:
    """Protection proxy: same interface, checks permission first."""

    def __init__(self, report: Report, permissions: set[str]) -> None:
        self._report, self._permissions = report, permissions

    def export_pdf(self) -> bytes:
        if "reports:export" not in self._permissions:
            raise PermissionError("missing permission reports:export")
        return self._report.export_pdf()

lazy = LazyProxy(lambda: Report("q3-sales"))  # nothing loaded yet
print(isinstance(lazy, Report))  # loads now, then True
print(ReportAccessProxy(lazy, {"reports:export"}).export_pdf())
# loading 40 MB for q3-sales...
# b'%PDF q3-sales'
```

```typescript
class Report {
  constructor(readonly reportId: string) {
    console.log(`loading 40 MB for ${reportId}...`); // expensive
  }
  exportPdf(): string {
    return `%PDF ${this.reportId}`;
  }
}

// Virtual proxy with the built-in Proxy: creates the real object on first use.
export function lazy<T extends object>(factory: () => T): T {
  let target: T | undefined;
  const real = () => (target ??= factory());
  return new Proxy({} as T, {
    get(_shell, prop) {
      const value = Reflect.get(real(), prop);
      return typeof value === "function" ? value.bind(real()) : value; // bind: built-ins need their real `this`
    },
    set: (_shell, prop, value) => Reflect.set(real(), prop, value),
    has: (_shell, prop) => Reflect.has(real(), prop),
    getPrototypeOf: () => Reflect.getPrototypeOf(real()), // keeps instanceof working
  });
}

// Protection proxy, written as a class: same interface, checks permission first.
export class ReportAccessProxy {
  constructor(private readonly report: Pick<Report, "exportPdf">, private readonly permissions: Set<string>) {}

  exportPdf(): string {
    if (!this.permissions.has("reports:export")) throw new Error("missing permission reports:export");
    return this.report.exportPdf();
  }
}

// A generic read-only view: every nested object comes back wrapped too.
export function readonlyView<T extends object>(target: T): Readonly<T> {
  return new Proxy(target, {
    get(t, prop, receiver) {
      const value = Reflect.get(t, prop, receiver);
      return typeof value === "object" && value !== null ? readonlyView(value) : value;
    },
    set() {
      throw new TypeError("read-only");
    },
    deleteProperty() {
      throw new TypeError("read-only");
    },
  });
}

const report = lazy(() => new Report("q3-sales")); // nothing loaded yet
console.log(report instanceof Report); // loads now, then true
console.log(new ReportAccessProxy(report, new Set(["reports:export"])).exportPdf());
// loading 40 MB for q3-sales...
// %PDF q3-sales
```

#### When to Use It & How to Approach Problems with It

1. **Need to delay, guard or cache access to an object?** Stand in front of it with the same interface.
2. **Adding behaviour rather than controlling access?** That is Decorator ([topic 10](#10-decorator)).
3. **A list page runs one query per row?** Lazy-loading proxies are the usual cause. Load the relationships up front.
4. **Calling a service that keeps failing?** A circuit breaker stops the calls for a while instead of piling them up.

- **Strength — control without changing the subject.** Laziness, permissions, caching and remoting are added to a class that knows nothing about them.
- **Strength — transparent to callers.** Callers program against the interface and get the right behaviour without knowing a proxy is involved.
- **Weakness — hidden cost.** An innocent-looking attribute read can be a network call or a database query. That's exactly how the N+1 problem below happens.
- **Weakness — identity and introspection get murky.** `proxy is real` is false, debuggers show the proxy, and generic proxies must forward every trap or behave strangely.

<a id="24-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `proxy` — The proxy and the real subject share an interface. The proxy decides if and when the real one is used. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** something must happen *before* the real object is reached: a permission check, a cache lookup, loading it for the first time.
2. **Use it when** the real object lives somewhere else, and callers shouldn't care.
3. **Skip it when** callers need to know about the delay or the failure. Hiding a network call behind a field access is how slow pages are born.
4. **Keep the interface identical.** If it changes, you've built an adapter.
5. **You have already used it in** ORM lazy relations, Vue's reactive objects, generated API clients, and nginx in front of an app.

<a id="24-2-circuit-breaker-a-proxy-that-protects-a-failing-service"></a>

#### Circuit breaker: a proxy that protects a failing service

When a service you depend on is down, every call to it waits for a timeout. Requests pile up, and soon *your* service is down too. A **circuit breaker** is a proxy that counts failures and then stops calling for a while. It has three states, just like the State pattern:

1. **Closed:** calls go through. Failures are counted, and a success sets the count back to zero.
2. **Open:** after too many failures, calls fail at once without touching the service. That gives it time to recover.
3. **Half-open:** after a pause, one trial call goes through. If it works, the breaker closes. If it fails, it opens again.

> **Interactive animation:** `circuit-breaker` — rendered by the page script in the HTML version.

**A circuit breaker in thirty lines**

```python
import time
from collections.abc import Callable

class CircuitOpen(Exception):
    pass

class CircuitBreaker:
    def __init__(self, max_failures: int, pause: float, now: Callable[[], float] = time.monotonic) -> None:
        self._max, self._pause, self._now = max_failures, pause, now
        self._failures = 0
        self._opened_at: float | None = None

    def call[T](self, fn: Callable[[], T]) -> T:
        if self._opened_at is not None and self._now() - self._opened_at < self._pause:
            raise CircuitOpen("not calling the service")  # open: fail fast
        try:  # closed, or half-open after the pause
            result = fn()
        except Exception:
            self._failures += 1
            if self._failures >= self._max:
                self._opened_at = self._now()  # open, or open again
            raise
        self._failures, self._opened_at = 0, None  # success closes it
        return result

clock = [0.0]
breaker = CircuitBreaker(max_failures=2, pause=30, now=lambda: clock[0])

def broken() -> str:
    raise ConnectionError("service down")

for _ in range(3):
    try:
        breaker.call(broken)
    except Exception as err:
        print(type(err).__name__)
# ConnectionError
# ConnectionError
# CircuitOpen

clock[0] = 31  # the pause is over: one trial call goes through
print(breaker.call(lambda: "ok"))  # ok
```

```typescript
class CircuitOpen extends Error {
  override readonly name = "CircuitOpen";
}

class CircuitBreaker {
  #failures = 0;
  #openedAt: number | null = null;

  constructor(
    private readonly maxFailures: number,
    private readonly pauseMs: number,
    private readonly now: () => number = () => performance.now(),
  ) {}

  async call<T>(fn: () => Promise<T>): Promise<T> {
    if (this.#openedAt !== null && this.now() - this.#openedAt < this.pauseMs) {
      throw new CircuitOpen("not calling the service"); // open: fail fast
    }
    try {
      const result = await fn(); // closed, or half-open after the pause
      this.#failures = 0;
      this.#openedAt = null; // success closes it
      return result;
    } catch (err) {
      this.#failures += 1;
      if (this.#failures >= this.maxFailures) this.#openedAt = this.now(); // open, or open again
      throw err;
    }
  }
}

let clock = 0;
const breaker = new CircuitBreaker(2, 30_000, () => clock);
const broken = async (): Promise<string> => {
  throw new TypeError("service down");
};

for (let i = 0; i < 3; i++) {
  await breaker.call(broken).catch((err: Error) => console.log(err.name));
}
// TypeError
// TypeError
// CircuitOpen

clock = 31_000; // the pause is over: one trial call goes through
console.log(await breaker.call(async () => "ok")); // ok
```

This small version has one gap: several callers that arrive together after the pause all count as trial calls. Production libraries let exactly one through. Combine a breaker with **timeouts** (so a call can't hang) and with **retries that wait longer each time** (so you don't attack a service that is trying to come back). Put the retry *inside* the breaker, and don't retry when the breaker is open.

> **Warning**
>
> **JavaScript proxies around built-in objects break in a surprising way.** `new Proxy(new Map(), {})` looks like a map, but calling `.get()` on it throws `TypeError: Method Map.prototype.get called on incompatible receiver`. `Map`, `Set`, `Date` and class instances with `#private` fields keep their data in internal slots that only the real object has. Inside the `get` trap, bind methods to the real target, as `lazy()` does with `value.bind(real())`, or don't proxy those types.

### Questions

1. Fix a page that runs 51 queries to list 50 orders

A page lists 50 orders with their customer names and takes two seconds. The ORM's SQL log shows 51 queries. Explain what's happening and fix it.

#### 1. Eager-Load the Relationships **51 queries down to 2**

This is the **N+1 query problem**, and lazy-loading proxies cause it. The first query loads 50 orders. Each `order.customer` is a virtual proxy, and the template touches `order.customer.name` 50 times, so each access triggers *one more query* to load that customer: 1 + 50 = 51 round trips. Each query is fast, but the latency adds up. The fix is to tell the ORM, **at query time**, which relationships you'll need, so it can load them in bulk. Load them with a `JOIN`, or with one extra `IN (...)` query for all 50 customers at once. In SQLAlchemy that's `selectinload` or `joinedload`, and in Prisma it's `include`. Where you can't change the query, for example in GraphQL resolvers, a *DataLoader* collects the IDs requested in one tick and fetches them in a single batch. As a guardrail, add a test that counts queries per page, or turn on the ORM's warnings for lazy loads.

```python
from sqlalchemy import ForeignKey, String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload

class Base(DeclarativeBase):
    pass

class Customer(Base):
    __tablename__ = "customers"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id"))
    customer: Mapped[Customer] = relationship()  # lazy="select" by default: a lazy-loading proxy

engine = create_engine("sqlite://", echo=True)  # echo shows every query
Base.metadata.create_all(engine)

with Session(engine) as session:
    # N + 1: one query for orders, then one per order on first access to .customer.
    for order in session.scalars(select(Order).limit(50)):
        print(order.id, order.customer.name)

    # 2 queries: orders, then ONE "WHERE customers.id IN (...)" for all of them.
    stmt = select(Order).options(selectinload(Order.customer)).limit(50)
    for order in session.scalars(stmt):
        print(order.id, order.customer.name)
```

```typescript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({ log: ["query"] }); // log shows every query

// N + 1: one query for orders, then one per order for its customer.
const orders = await prisma.order.findMany({ take: 50 });
for (const order of orders) {
  const customer = await prisma.customer.findUnique({ where: { id: order.customerId } });
  console.log(order.id, customer?.name);
}

// 2 queries: orders, then ONE batched lookup for all their customers.
const withCustomers = await prisma.order.findMany({ take: 50, include: { customer: true } });
for (const order of withCustomers) console.log(order.id, order.customer.name);
```

> **Interactive animation:** `q-24-n-plus-one`

2. Write a generic proxy that records every method call

Write a generic proxy that records every method call on any object, without knowing its class.

#### 1. Intercept Attribute Access **Works on any object**

Both languages can intercept attribute access. In Python, `__getattr__` runs when the proxy doesn't have the attribute itself. It fetches the real method and returns a wrapper that records the call. In JavaScript, a `Proxy` with a `get` trap does the same. Note the `apply` and `bind` details in the TypeScript version: the method must run with the **real object** as `this`, otherwise private fields and built-ins such as `Map` fail.

```python
class Recorder:
    def __init__(self, target) -> None:
        self._target = target
        self.calls: list[tuple] = []

    def __getattr__(self, name):  # only runs for names Recorder doesn't have
        value = getattr(self._target, name)
        if not callable(value):
            return value

        def wrapper(*args, **kwargs):
            self.calls.append((name, args))
            return value(*args, **kwargs)

        return wrapper

items = Recorder([3, 1, 2])
items.append(0)
items.sort()
print(items.pop())   # 3
print(items.calls)   # [('append', (0,)), ('sort', ()), ('pop', ())]
```

```typescript
function record<T extends object>(target: T): { proxy: T; calls: string[] } {
  const calls: string[] = [];
  const proxy = new Proxy(target, {
    get(real, key) {
      const value = Reflect.get(real, key, real);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        calls.push(`${String(key)}(${args.join(", ")})`);
        return value.apply(real, args); // the real object as this
      };
    },
  });
  return { proxy, calls };
}

const { proxy: scores, calls } = record(new Map<string, number>());
scores.set("Mia", 7);
console.log(scores.get("Mia")); // 7
console.log(calls.join("; ")); // set(Mia, 7); get(Mia)
```

3. Is a caching wrapper a Decorator or a Proxy?

A caching wrapper returns a stored result instead of calling the real object. Is it a Decorator or a Proxy?

#### 1. Judge by Intent **Proxy**

By structure you can't tell, because both keep the interface and hold the real object. By **intent**, it's a Proxy, because it decides *whether* the real object is reached at all. A Decorator always passes the call on and adds something around it. There's a second difference in who builds the stack. Callers usually **choose** decorators and combine them. A proxy is often put there **without the caller knowing**, and it may even create the real object itself. In a code review the label matters less than one question: can this wrapper skip the real call, and does the caller know that?

<a id="unit-7"></a>

## Unit 7 — Deeper Behavioural Patterns

The remaining behavioural GoF patterns: Template Method, Chain of Responsibility, Iterator, Mediator, Memento, Visitor and Interpreter.

<a id="25-template-method"></a>

## 25. Template Method

### Theory

- **The skeleton lives in** `a base-class method` <!-- ok -->
- **Subclasses override** `steps and hooks only` <!-- good -->
- **Control flow** `inverted: the base calls you` <!-- ok -->
- **Composition alternative** `pass the steps as functions` <!-- great -->

**Intent:** *define the skeleton of an algorithm in an operation, deferring some steps to subclasses. Template Method lets subclasses redefine certain steps of an algorithm without changing the algorithm's structure.* The base class has one public method, the **template method**, which calls a sequence of steps. Some steps are **abstract**, and every subclass must provide them. Some are **hooks** with a default, usually doing nothing, that subclasses may override. The base class controls the *order*, the error handling and the bookkeeping, so subclasses can't get those wrong. This is inversion of control in its oldest form: you don't call the framework, the framework's template method calls your steps.

> **Diagram:** `template-run-skeleton` — run() fixes the order; PriceImport only fills in the steps. `before()` → `fetch()` → `process(item)` → `on_error(item, exc)` → `after(ok, failed)`; 2 prices imported, `bad row` rejected.

You meet it constantly. `unittest.TestCase.run` calls `setUp`, the test method and `tearDown`. Django's class-based views dispatch to `get` or `post`. A `socketserver` request handler calls `setup`, `handle` and `finish`. React class components exposed lifecycle hooks the framework called in a fixed order. Template Method is the inheritance-based relative of Strategy. Strategy varies one step by *composing* in an object. Template Method varies several steps by *overriding* methods.

> **Interactive animation:** `template-method` — rendered by the page script in the HTML version.

**Template Method — a batch job skeleton with steps and hooks**

```python
import time
from abc import ABC, abstractmethod
from typing import Any, Iterable, final

class BatchJob(ABC):
    """The skeleton: timing, per-item error isolation and reporting are fixed here."""

    @final
    def run(self) -> dict[str, int]:
        started = time.perf_counter()
        ok = failed = 0
        self.before()                          # hook
        for item in self.fetch():              # abstract step
            try:
                self.process(item)             # abstract step
                ok += 1
            except Exception as exc:
                failed += 1
                self.on_error(item, exc)       # hook
        self.after(ok, failed)                 # hook
        return {"ok": ok, "failed": failed, "ms": round((time.perf_counter() - started) * 1000)}

    @abstractmethod
    def fetch(self) -> Iterable[Any]: ...

    @abstractmethod
    def process(self, item: Any) -> None: ...

    def before(self) -> None:  # hooks: safe defaults, override if needed
        pass

    def on_error(self, item: Any, exc: Exception) -> None:
        print(f"skipped {item!r}: {exc}")

    def after(self, ok: int, failed: int) -> None:
        pass

class PriceImport(BatchJob):
    def __init__(self, rows: list[str]) -> None:
        self.rows, self.prices = rows, {}

    def fetch(self) -> Iterable[str]:
        return self.rows

    def process(self, row: str) -> None:
        sku, price = row.split(",")
        self.prices[sku] = round(float(price) * 100)

    def after(self, ok: int, failed: int) -> None:
        print(f"imported {ok} prices, {failed} rejected")

print(PriceImport(["A-1,9.99", "bad row", "B-2,4.50"]).run())
# skipped 'bad row': not enough values to unpack (expected 2, got 1)
# imported 2 prices, 1 rejected
# {'ok': 2, 'failed': 1, 'ms': 0}
```

```typescript
export abstract class BatchJob<T> {
  // The skeleton: timing, per-item error isolation and reporting are fixed here.
  // TypeScript has no `final`; by convention, subclasses don't override run().
  async run(): Promise<{ ok: number; failed: number; ms: number }> {
    const started = performance.now();
    let ok = 0;
    let failed = 0;
    await this.before(); // hook
    for await (const item of this.fetch()) {
      // abstract step
      try {
        await this.process(item); // abstract step
        ok++;
      } catch (err) {
        failed++;
        this.onError(item, err as Error); // hook
      }
    }
    await this.after(ok, failed); // hook
    return { ok, failed, ms: Math.round(performance.now() - started) };
  }

  protected abstract fetch(): AsyncIterable<T> | Iterable<T>;
  protected abstract process(item: T): Promise<void> | void;

  // Hooks: safe defaults, override if needed.
  protected async before(): Promise<void> {}
  protected onError(item: T, err: Error): void {
    console.log(`skipped ${JSON.stringify(item)}: ${err.message}`);
  }
  protected async after(_ok: number, _failed: number): Promise<void> {}
}

class PriceImport extends BatchJob<string> {
  readonly prices = new Map<string, number>();
  constructor(private readonly rows: string[]) {
    super();
  }
  protected fetch() {
    return this.rows;
  }
  protected process(row: string) {
    const [sku, price] = row.split(",");
    if (price === undefined) throw new Error("expected sku,price");
    this.prices.set(sku, Math.round(Number(price) * 100));
  }
  protected override async after(ok: number, failed: number) {
    console.log(`imported ${ok} prices, ${failed} rejected`);
  }
}

console.log(await new PriceImport(["A-1,9.99", "bad row", "B-2,4.50"]).run());
// skipped "bad row": expected sku,price
// imported 2 prices, 1 rejected
// { ok: 2, failed: 1, ms: 1 }
```

#### When to Use It & How to Approach Problems with It

1. **Same steps in the same order, with a few that differ?** Write the order once and let subclasses fill the steps.
2. **Must clean-up always run?** Keep it in the base method and offer hooks, so nobody has to call `super()`.
3. **Do the steps need to mix freely?** Pass them in as functions instead of subclassing.
4. **Testing it?** Test the skeleton with stand-in steps, then test each real step on its own.

- **Strength — the invariant parts can't be skipped.** Timing, error isolation and reporting happen for every job, because subclasses never write `run()`.
- **Strength — very little code per variant.** A new job is two short methods.
- **Weakness — inheritance coupling.** Subclasses depend on when and in what order hooks are called. Change the skeleton and every subclass may need checking.
- **Weakness — steps can't be mixed and matched.** A job that wants `PriceImport`'s `fetch` with another job's `process` needs yet another subclass.

<a id="25-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `template-method` — The base class fixes the order in run(). Subclasses only fill in the steps. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** several classes follow the same steps in the same order, and only some steps differ.
2. **Use it when** the order must be guaranteed, for example "always close the file, always write the log line".
3. **Prefer passing functions** when only one or two steps vary, or when you want to mix steps freely.
4. **Keep the hooks few and named after what they mean,** such as `on_row_failed`, not `hook1`.
5. **You have already used it in** `unittest.TestCase` (`setUp`, test, `tearDown`) and Django's class-based views.

> **Warning**
>
> **Overriding the template method itself defeats the pattern.** If a subclass overrides `run()`, the guarantees, such as error isolation and timing, silently disappear for that job. In Python, mark the template with `@typing.final`, which type checkers like mypy and pyright enforce. TypeScript has no `final` keyword, so document it, and keep `run()` free of logic that subclasses might want to change. Put that logic in hooks instead. The opposite mistake is a hook that *must* call `super()` to work. If forgetting `super()` breaks the job, the base class should call that code itself, outside the hook.

### Questions

1. Rewrite `BatchJob` using composition instead of inheritance

Rewrite `BatchJob` using composition instead of inheritance. When is the inheritance version the better choice?

#### 1. Pass the Steps In **Steps mix freely**

Turn each step into a **parameter**. The skeleton becomes a function, or a small class, that takes `fetch` and `process` as functions and the hooks as optional functions with defaults. That's the "pass the steps" form, which is Strategy applied to every step. Now steps from different jobs can be combined freely, each step can be tested as a plain function, and nothing needs to subclass anything. The inheritance version is still better when the steps **share state**: a subclass's `fetch` and `process` can share fields, such as an open file or a cursor, through `self`, while separate functions would need that state threaded through them. It's also better when a framework *expects* you to subclass, so users can discover the hooks with "go to definition". Use composition when steps vary independently, and inheritance when they form one coherent unit.

```python
import time
from typing import Any, Callable, Iterable

def run_batch(
    fetch: Callable[[], Iterable[Any]],
    process: Callable[[Any], None],
    on_error: Callable[[Any, Exception], None] = lambda item, exc: print(f"skipped {item!r}: {exc}"),
) -> dict[str, int]:
    started = time.perf_counter()
    ok = failed = 0
    for item in fetch():
        try:
            process(item)
            ok += 1
        except Exception as exc:
            failed += 1
            on_error(item, exc)
    return {"ok": ok, "failed": failed, "ms": round((time.perf_counter() - started) * 1000)}

prices: dict[str, int] = {}

def store_price(row: str) -> None:
    sku, price = row.split(",")
    prices[sku] = round(float(price) * 100)

print(run_batch(lambda: ["A-1,9.99", "bad row", "B-2,4.50"], store_price))
# skipped 'bad row': not enough values to unpack (expected 2, got 1)
# {'ok': 2, 'failed': 1, 'ms': 0}
```

```typescript
export async function runBatch<T>(
  fetch: () => Iterable<T> | AsyncIterable<T>,
  process: (item: T) => void | Promise<void>,
  onError: (item: T, err: Error) => void = (item, err) => console.log(`skipped ${JSON.stringify(item)}: ${err.message}`),
): Promise<{ ok: number; failed: number; ms: number }> {
  const started = performance.now();
  let ok = 0;
  let failed = 0;
  for await (const item of fetch()) {
    try {
      await process(item);
      ok++;
    } catch (err) {
      failed++;
      onError(item, err as Error);
    }
  }
  return { ok, failed, ms: Math.round(performance.now() - started) };
}

const prices = new Map<string, number>();
const storePrice = (row: string) => {
  const [sku, price] = row.split(",");
  if (price === undefined) throw new Error("expected sku,price");
  prices.set(sku, Math.round(Number(price) * 100));
};

console.log(await runBatch(() => ["A-1,9.99", "bad row", "B-2,4.50"], storePrice));
// skipped "bad row": expected sku,price
// { ok: 2, failed: 1, ms: 1 }
```

> **Interactive animation:** `q-25-run-batch`

2. Design a base class so nobody can forget `super().close()`

Every subclass must remember to call `super().close()`, and one forgot. How do you design the base class so that nobody can forget?

#### 1. The Base Class Calls You **Nothing to remember**

Any rule of the form "remember to call super" will be broken sooner or later. Turn it round. The **base class** owns the public method and does the part that must always happen. It then calls an empty hook that subclasses may fill in. Now there's nothing to remember, because the important work isn't in the overridable method.

```python
class Resource:
    def __init__(self) -> None:
        self.log: list[str] = []

    def close(self) -> None:  # the template: not meant to be overridden
        try:
            self.on_close()
        finally:
            self.log.append("handle released")  # always happens

    def on_close(self) -> None:
        """Hook: override to add your own clean-up. No super() needed."""

class TempFile(Resource):
    def on_close(self) -> None:
        self.log.append("file deleted")

resource = TempFile()
resource.close()
print(resource.log)  # ['file deleted', 'handle released']
```

```typescript
abstract class Resource {
  readonly log: string[] = [];

  // The template: not meant to be overridden.
  close(): void {
    try {
      this.onClose();
    } finally {
      this.log.push("handle released"); // always happens
    }
  }

  // Hook: override to add your own clean-up. No super needed.
  protected onClose(): void {}
}

class TempFile extends Resource {
  protected override onClose(): void {
    this.log.push("file deleted");
  }
}

const resource = new TempFile();
resource.close();
console.log(resource.log.join(", ")); // file deleted, handle released
```

3. How do you test a class built with Template Method?

#### 1. Test the Two Halves **Skeleton and steps apart**

Test the two halves separately. For the **base class**, write a tiny subclass inside the test that records which steps ran. Then check the order, and check what happens when a step fails. For each **real subclass**, test its steps as ordinary methods with ordinary inputs. You don't need to run the whole template for every subclass, because the base class tests already cover the order. If the steps can't be called on their own, that's a hint that they share too much hidden state.

<a id="26-chain-of-responsibility"></a>

## 26. Chain of Responsibility

### Theory

- **Classic form** `handle it, or pass it on` <!-- ok -->
- **Pipeline form** `every handler takes a turn` <!-- ok -->
- **Seen in** `DOM bubbling · logging · middleware` <!-- good -->
- **Always end with** `a default handler` <!-- bad -->

**Intent:** *avoid coupling the sender of a request to its receiver by giving more than one object a chance to handle the request. Chain the receiving objects and pass the request along the chain until an object handles it.* Two forms share the name. In the **classic** GoF form, each handler holds a link to its *successor*, and either handles the request completely or passes it on. At most one handler deals with it. Approval hierarchies, help systems and fallback resolvers work this way. In the **pipeline** form, which is what middleware uses, every handler gets a turn, can change the request or response, and *may* stop the chain early. This section builds the classic form first, then the pipeline form with error handling.

> **Diagram:** `chain-expense-approval` — A 12,000 travel expense walks the chain until someone may approve. team lead (500) passes → manager (5,000) passes → finance director (50,000) approves; the board is not reached.

You've used both without naming them. DOM events **bubble**: a click is offered to the target element, then its parent, and so on up to the document, and any listener can call `stopPropagation()`. Python's `logging` passes each record up the logger hierarchy, from `app.payments` to `app` to the root logger, offering it to each logger's handlers along the way. Exception handling is a chain too: an exception travels up the call stack until a frame with a matching `except` or `catch` takes responsibility.

> **Interactive animation:** `middleware-chain` — rendered by the page script in the HTML version.

**Chain of Responsibility — expense approvals with successors**

```python
from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class Expense:
    employee: str
    amount: Decimal
    category: str

class Approver:
    def __init__(self, name: str, limit: Decimal, successor: Approver | None = None) -> None:
        self.name, self.limit, self.successor = name, limit, successor

    def handle(self, expense: Expense) -> str:
        if self.can_approve(expense):
            return f"approved by {self.name}"
        if self.successor is None:  # the end of the chain must decide something
            return f"rejected: nobody may approve {expense.amount}"
        return self.successor.handle(expense)

    def can_approve(self, expense: Expense) -> bool:
        return expense.amount <= self.limit

class FinanceDirector(Approver):
    def can_approve(self, expense: Expense) -> bool:  # handlers can apply their own rules
        return expense.category != "gifts" and super().can_approve(expense)

def build_chain() -> Approver:
    board = Approver("the board", Decimal("1_000_000"))
    director = FinanceDirector("finance director", Decimal("50_000"), board)
    manager = Approver("manager", Decimal("5_000"), director)
    return Approver("team lead", Decimal("500"), manager)

chain = build_chain()
print(chain.handle(Expense("ana", Decimal("120"), "travel")))      # approved by team lead
print(chain.handle(Expense("ana", Decimal("12_000"), "travel")))   # approved by finance director
print(chain.handle(Expense("ana", Decimal("12_000"), "gifts")))    # approved by the board
```

```typescript
interface Expense {
  employee: string;
  amountPence: number;
  category: string;
}

class Approver {
  constructor(
    readonly name: string,
    protected readonly limitPence: number,
    private readonly successor?: Approver,
  ) {}

  handle(expense: Expense): string {
    if (this.canApprove(expense)) return `approved by ${this.name}`;
    if (!this.successor) return `rejected: nobody may approve ${expense.amountPence}`; // the end must decide
    return this.successor.handle(expense);
  }

  protected canApprove(expense: Expense): boolean {
    return expense.amountPence <= this.limitPence;
  }
}

class FinanceDirector extends Approver {
  protected override canApprove(expense: Expense): boolean {
    return expense.category !== "gifts" && super.canApprove(expense); // handlers can apply their own rules
  }
}

function buildChain(): Approver {
  const board = new Approver("the board", 100_000_000);
  const director = new FinanceDirector("finance director", 5_000_000, board);
  const manager = new Approver("manager", 500_000, director);
  return new Approver("team lead", 50_000, manager);
}

const chain = buildChain();
console.log(chain.handle({ employee: "ana", amountPence: 12_000, category: "travel" })); // approved by team lead
console.log(chain.handle({ employee: "ana", amountPence: 1_200_000, category: "travel" })); // approved by finance director
console.log(chain.handle({ employee: "ana", amountPence: 1_200_000, category: "gifts" })); // approved by the board
```

#### When to Use It & How to Approach Problems with It

1. **Several handlers might deal with a request?** Link them and let each one handle it or pass it on.
2. **Should every handler take a turn?** Use the pipeline form, like middleware, and decide who may stop the chain.
3. **What if nobody handles it?** End the chain with a default handler.
4. **Looking up a value in several sources?** The first one that knows wins, and `0` still counts as an answer.

- **Strength — the sender doesn't know the receiver.** Callers submit to the head of the chain. Who handles the request is a property of the chain, which can be rearranged without touching callers.
- **Strength — each handler has one rule.** Adding a "travel desk" approver is one new link, not an edit to a nested `if`.
- **Weakness — no guarantee anyone handles it.** Without an explicit final handler, requests can fall off the end silently.
- **Weakness — hard to see who acted.** Debugging means walking the chain. Log which handler took responsibility.

<a id="26-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `chain-of-responsibility` — Every handler holds the next one. It handles the request or passes it on. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** several handlers *might* deal with a request, and you don't know in advance which one will.
2. **Use it when** the list of checks changes per route, per customer or per environment.
3. **Skip it when** the choice depends on one key. A dictionary lookup is direct and faster to read.
4. **Always finish the chain** with a default, so that nothing disappears silently.
5. **You have already used it in** Express and Django middleware, DOM event bubbling, and `try` / `except` blocks up the call stack.

> **Warning**
>
> **In Python's `logging`, the chain causes duplicate log lines.** Records *propagate* up the logger hierarchy and are offered to every logger's handlers on the way. If you add a handler to `logging.getLogger("app.payments")` *and* the root logger has one, every payment message is printed twice. Either attach handlers only at the root, which is the usual approach, or set `propagate = False` on the logger that has its own handler. More generally, any chain where several handlers may act needs a clear rule about whether a handler that acts also stops the request.

### Questions

1. Build a pipeline that routes errors like Express

In Express, an error thrown in any middleware skips the remaining normal middleware and goes to error-handling middleware. Implement that behaviour in a small pipeline.

#### 1. Error-Handling Lane **Errors skip normal steps**

The pipeline has **two kinds of handler**. Express tells them apart by arity: a function with four parameters, `(err, req, res, next)`, is an error handler. The runner walks the list with an index, and *what it's carrying* decides which kind runs next. While there's no error, it calls only normal handlers and skips error handlers. When a normal handler throws, or passes an error to `next`, the runner switches to carrying that error. From then on it skips normal handlers and offers the error to error handlers, each of which can either respond or pass it on. If the error reaches the end of the chain, a final default handler turns it into a 500, so nothing is ever silently swallowed. The version below makes the two kinds explicit instead of counting parameters.

```python
from typing import Callable

Request = dict
Response = dict
Next = Callable[..., Response]  # next() continues; next(err) switches to the error lane
Handler = Callable[[Request, Next], Response]
ErrorHandler = Callable[[Exception, Request, Next], Response]

def pipeline(normal: list[Handler], errors: list[ErrorHandler]) -> Callable[[Request], Response]:
    def handle(request: Request) -> Response:
        def run_normal(i: int) -> Response:
            if i >= len(normal):
                return {"status": 404, "body": "not found"}
            try:
                return normal[i](request, lambda err=None: run_errors(0, err) if err else run_normal(i + 1))
            except Exception as raised:
                return run_errors(0, raised)  # a throw joins the error lane

        def run_errors(i: int, err: Exception) -> Response:
            if i >= len(errors):
                return {"status": 500, "body": "internal error"}  # the default at the end
            try:
                return errors[i](err, request, lambda passed=None: run_errors(i + 1, passed or err))
            except Exception as raised:
                return run_errors(i + 1, raised)

        return run_normal(0)

    return handle

def parse_json(req: Request, nxt: Next) -> Response:
    if req.get("body") == "{bad":
        raise ValueError("malformed JSON")
    return nxt()

def endpoint(req: Request, nxt: Next) -> Response:
    return {"status": 200, "body": "ok"}

def bad_request(err: Exception, req: Request, nxt: Next) -> Response:
    if isinstance(err, ValueError):
        return {"status": 400, "body": str(err)}
    return nxt(err)  # not mine: pass it along the error lane

app = pipeline([parse_json, endpoint], [bad_request])
print(app({"body": "{}"}))      # {'status': 200, 'body': 'ok'}
print(app({"body": "{bad"}))    # {'status': 400, 'body': 'malformed JSON'}
```

```typescript
type Req = { body?: string };
type Res = { status: number; body: string };
type Next = (err?: Error) => Res;
type Handler = (req: Req, next: Next) => Res;
type ErrorHandler = (err: Error, req: Req, next: Next) => Res;

export function pipeline(normal: Handler[], errors: ErrorHandler[]) {
  return (req: Req): Res => {
    const runNormal = (i: number): Res => {
      if (i >= normal.length) return { status: 404, body: "not found" };
      try {
        return normal[i](req, (err) => (err ? runErrors(0, err) : runNormal(i + 1)));
      } catch (err) {
        return runErrors(0, err as Error); // a throw joins the error lane
      }
    };
    const runErrors = (i: number, err: Error): Res => {
      if (i >= errors.length) return { status: 500, body: "internal error" }; // default at the end
      try {
        return errors[i](err, req, (next) => runErrors(i + 1, next ?? err));
      } catch (thrown) {
        return runErrors(i + 1, thrown as Error);
      }
    };
    return runNormal(0);
  };
}

const parseJson: Handler = (req, next) => {
  if (req.body === "{bad") throw new SyntaxError("malformed JSON");
  return next();
};
const endpoint: Handler = () => ({ status: 200, body: "ok" });
const badRequest: ErrorHandler = (err, _req, next) =>
  err instanceof SyntaxError ? { status: 400, body: err.message } : next(err); // not mine: pass it on

const app = pipeline([parseJson, endpoint], [badRequest]);
console.log(app({ body: "{}" })); // { status: 200, body: 'ok' }
console.log(app({ body: "{bad" })); // { status: 400, body: 'malformed JSON' }
```

2. Resolve a setting from four sources as a chain

A setting can come from the command line, an environment variable, a config file or a default, in that order. Build it as a chain.

#### 1. First Source That Knows Wins **`0` is a real answer**

Each source is a handler that either **returns a value** or says "not mine". The chain asks them in order and stops at the first answer. The order *is* the business rule, and it's visible in one list. Returning where the value came from is worth the extra line, because "why is this setting 5?" is the question people really ask. Be careful with "empty": `0` and `""` are real answers, so test for `None` or `undefined`, not for truthiness.

```python
from collections.abc import Callable, Mapping

Source = Callable[[str], str | None]

def from_mapping(values: Mapping[str, str]) -> Source:
    return lambda key: values.get(key)

def resolve(key: str, chain: list[tuple[str, Source]]) -> tuple[str, str]:
    for name, source in chain:
        value = source(key)
        if value is not None:  # "" and "0" are real answers
            return value, name
    raise KeyError(f"no value for {key!r}")  # the end of the chain is explicit

chain = [
    ("command line", from_mapping({"port": "9000"})),
    ("environment", from_mapping({"port": "8000", "debug": ""})),
    ("defaults", from_mapping({"port": "80", "debug": "1", "host": "localhost"})),
]
print(resolve("port", chain))   # ('9000', 'command line')
print(resolve("debug", chain))  # ('', 'environment')
print(resolve("host", chain))   # ('localhost', 'defaults')
```

```typescript
type Source = { name: string; get(key: string): string | undefined };

const from = (name: string, values: Record<string, string>): Source => ({
  name,
  get: (key) => values[key],
});

function resolve(key: string, chain: Source[]): string {
  for (const source of chain) {
    const value = source.get(key);
    if (value !== undefined) return `${key}="${value}" from ${source.name}`; // "" is a real answer
  }
  throw new Error(`no value for ${key}`); // the end of the chain is explicit
}

const chain = [
  from("command line", { port: "9000" }),
  from("environment", { port: "8000", debug: "" }),
  from("defaults", { port: "80", debug: "1", host: "localhost" }),
];
console.log(resolve("port", chain)); // port="9000" from command line
console.log(resolve("debug", chain)); // debug="" from environment
console.log(resolve("host", chain)); // host="localhost" from defaults
```

> **Interactive animation:** `q-26-setting-chain`

3. Is middleware Chain of Responsibility or Decorator?

Middleware is called a chain, but each piece also wraps the next one. Is it Chain of Responsibility or Decorator?

#### 1. Look at Both Behaviours **A bit of each**

It has parts of both, and that's normal. Because each middleware receives `next` and can run code **before and after** it, it works like a Decorator around the rest of the pipeline. Because it may decide **not to call** `next`, and answer the request itself, it's also a Chain of Responsibility. The useful point in practice is the shape: the first middleware is the *outermost* layer. It sees the request first and the response last, so error handling and timing belong at the front.

<a id="27-iterator"></a>

## 27. Iterator & Generators

### Theory

- **Python protocol** `__iter__ · __next__ · StopIteration` <!-- ok -->
- **JavaScript protocol** `[Symbol.iterator] · next() → {value, done}` <!-- ok -->
- **Generators are** `iterators written as functions` <!-- great -->
- **A generator can be consumed** `exactly once` <!-- bad -->

**Intent:** *provide a way to access the elements of an aggregate object sequentially without exposing its underlying representation.* The collection might be an array, a linked list, a tree, a paginated API or a file larger than memory, and the consumer shouldn't care. An **external iterator** is an object the consumer drives, asking for the next element when it wants one. An **internal iterator** takes a function and applies it to every element itself, like `forEach`. External iterators are more flexible: you can stop early, interleave two of them, or pass one around.

Both languages build Iterator into their syntax. In Python, `for` calls `iter(obj)`, which calls `__iter__`, and then calls `__next__` until it raises `StopIteration`. In JavaScript, `for...of` calls `obj[Symbol.iterator]()` and then `next()` until it returns `{ done: true }`. Writing those classes by hand means managing state between calls. **Generators** remove that work. A function containing `yield` returns an iterator whose state is the function's own paused stack frame. Generators make iteration **lazy**: each value is computed only when the consumer asks for it, so pipelines over huge or infinite sources use constant memory and stop as soon as the consumer stops. Async generators (`async def ... yield`, `async function*`) extend the idea to values that arrive over time, consumed with `async for` and `for await`.

> **Diagram:** `iterator-stops-early` — Looking for the first key > 5: the iterator stops at 6. `next()` gives 1, then 3, then 6, using a saved stack; 10 and 14 are never visited.

> **Interactive animation:** `iterator-lazy` — rendered by the page script in the HTML version.

**Iterator — the same tree traversal as a class and as a generator**

```python
from __future__ import annotations

from dataclasses import dataclass
from typing import Iterator

@dataclass
class Node:
    key: int
    left: Node | None = None
    right: Node | None = None

class InOrderIterator:
    """An external iterator written by hand: the state is an explicit stack."""

    def __init__(self, root: Node | None) -> None:
        self._stack: list[Node] = []
        self._push_left(root)

    def _push_left(self, node: Node | None) -> None:
        while node is not None:
            self._stack.append(node)
            node = node.left

    def __iter__(self) -> InOrderIterator:
        return self

    def __next__(self) -> int:
        if not self._stack:
            raise StopIteration
        node = self._stack.pop()
        self._push_left(node.right)
        return node.key

def in_order(node: Node | None) -> Iterator[int]:
    """The same traversal as a generator: the paused frame keeps the state."""
    if node is not None:
        yield from in_order(node.left)
        yield node.key
        yield from in_order(node.right)

class Tree:  # the aggregate: callers iterate without seeing nodes at all
    def __init__(self, root: Node | None) -> None:
        self.root = root

    def __iter__(self) -> Iterator[int]:
        return InOrderIterator(self.root)

tree = Tree(Node(8, Node(3, Node(1), Node(6)), Node(10, None, Node(14))))
print(list(tree))                       # [1, 3, 6, 8, 10, 14]
print(list(in_order(tree.root)))        # the same, from the generator
print(next(k for k in tree if k > 5))   # 6: stops early, the rest is never visited
```

```typescript
interface TreeNode {
  key: number;
  left?: TreeNode;
  right?: TreeNode;
}

class InOrderIterator implements Iterator<number> {
  // An external iterator written by hand: the state is an explicit stack.
  private readonly stack: TreeNode[] = [];

  constructor(root?: TreeNode) {
    this.pushLeft(root);
  }

  private pushLeft(node?: TreeNode): void {
    for (; node; node = node.left) this.stack.push(node);
  }

  next(): IteratorResult<number> {
    const node = this.stack.pop();
    if (!node) return { done: true, value: undefined };
    this.pushLeft(node.right);
    return { done: false, value: node.key };
  }
}

// The same traversal as a generator: the paused frame keeps the state.
function* inOrder(node?: TreeNode): Generator<number> {
  if (!node) return;
  yield* inOrder(node.left);
  yield node.key;
  yield* inOrder(node.right);
}

class Tree implements Iterable<number> {
  // The aggregate: callers iterate without seeing nodes at all.
  constructor(private readonly root?: TreeNode) {}
  [Symbol.iterator](): Iterator<number> {
    return new InOrderIterator(this.root);
  }
}

const tree = new Tree({ key: 8, left: { key: 3, left: { key: 1 }, right: { key: 6 } }, right: { key: 10, right: { key: 14 } } });
console.log([...tree]); // [1, 3, 6, 8, 10, 14]
console.log([...inOrder({ key: 2, left: { key: 1 }, right: { key: 3 } })]); // [1, 2, 3]
for (const key of tree) {
  if (key > 5) {
    console.log(key); // 6: stops early, the rest is never visited
    break;
  }
}
```

#### When to Use It & How to Approach Problems with It

1. **Data too big for memory or spread over pages?** Write a generator and fetch each part only when asked.
2. **Callers only need the first few items?** Keep every step of the pipeline lazy, so work stops when they stop.
3. **The second loop finds nothing?** A generator can be consumed only once. Create a new one or store the items.
4. **Walking a tree, as in [topic 22](#22-composite)?** Expose it as an iterator, so callers never see how it is stored.

- **Strength — consumers don't depend on representation.** Swap a list for a tree, a database cursor or an API and `for` loops don't change.
- **Strength — laziness.** Values are produced on demand, so huge or infinite sequences are fine, and stopping early saves the rest of the work.
- **Weakness — one pass, in one direction.** Most iterators can't rewind or be reused. Code that needs two passes must buffer the values or ask for a new iterator.
- **Weakness — laziness moves errors.** A generator's body runs when it's *consumed*, not when it's *created*, so an exception surfaces far from the line that built the pipeline.

<a id="27-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `iterator` — The collection hands out iterators. Each iterator remembers its own position. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** callers should loop over your collection without knowing how it's stored.
2. **Use a generator when** the data is large, endless or slow to fetch. Work happens only when someone asks for the next item.
3. **Skip it when** the data is a small list. Return the list.
4. **Return a fresh iterator** from each `for` loop, so that two loops don't disturb each other.
5. **You have already used it in** every `for` loop, `file` objects, `range()`, and the spread operator `[...items]`.

> **Warning**
>
> **Generators are one-shot.** `customers = all_customers(api)`, then `len(list(customers))`, then a `for` loop over `customers` again: the second pass sees nothing, with no error, because the generator is already exhausted. The same is true of `map`, `filter` and `zip` objects in Python, and of any JavaScript generator. Either materialise once with `list(...)`, or return an *iterable* object whose `__iter__` or `[Symbol.iterator]` creates a fresh iterator each time, like `Tree` above. A related trap: changing a collection while iterating it. Python raises `RuntimeError: dictionary changed size during iteration`, and lists silently skip elements, so iterate over a copy.

### Questions

1. Write a lazy iterator over a paginated customer API

An API returns customers 100 per page with a `next_cursor`. Write an iterator that yields customers one at a time, fetches pages only when needed, and stops making requests as soon as the consumer stops.

#### 1. Lazy Pagination Generator **No wasted requests**

A generator is the right tool, because the pagination state, the current cursor, becomes ordinary local variables. Loop: fetch a page, `yield` each customer, and if the response has no `next_cursor`, return. Because generators are lazy, a consumer that breaks out after 30 customers causes exactly **one** request, and pages that are never needed are never fetched. In TypeScript, use an *async generator* consumed with `for await`. The fetch happens at the `await`, and breaking out of the loop calls the generator's `return()`, which ends it cleanly. Add a guard against cursors that repeat, because a buggy API can otherwise send you into an infinite loop.

```python
from typing import Iterator

class FakeApi:  # stands in for an HTTP client
    def __init__(self, total: int) -> None:
        self.total, self.requests = total, 0

    def list_customers(self, cursor: int | None, limit: int = 100) -> dict:
        self.requests += 1
        start = cursor or 0
        items = [{"id": f"c-{i}"} for i in range(start, min(start + limit, self.total))]
        next_cursor = start + limit if start + limit < self.total else None
        return {"items": items, "next_cursor": next_cursor}

def all_customers(api: FakeApi) -> Iterator[dict]:
    cursor, seen = None, set()
    while True:
        page = api.list_customers(cursor)
        yield from page["items"]
        cursor = page["next_cursor"]
        if cursor is None:
            return
        if cursor in seen:  # a buggy API must not loop us forever
            raise RuntimeError(f"cursor {cursor} repeated")
        seen.add(cursor)

api = FakeApi(total=1_000)
for customer in all_customers(api):
    if customer["id"] == "c-30":
        break
print(api.requests)  # 1: the other nine pages were never requested
```

```typescript
interface Page {
  items: { id: string }[];
  nextCursor?: string;
}

export async function* allCustomers(fetchPage: (cursor?: string) => Promise<Page>): AsyncGenerator<{ id: string }> {
  let cursor: string | undefined;
  const seen = new Set<string>();
  do {
    const page = await fetchPage(cursor); // runs only when the consumer asks for more
    yield* page.items;
    cursor = page.nextCursor;
    if (cursor && seen.has(cursor)) throw new Error(`cursor ${cursor} repeated`); // a buggy API must not loop us forever
    if (cursor) seen.add(cursor);
  } while (cursor);
}

let requests = 0;
const fakeApi = async (cursor?: string): Promise<Page> => {
  requests++;
  const start = Number(cursor ?? 0);
  const items = Array.from({ length: 100 }, (_, i) => ({ id: `c-${start + i}` }));
  return { items, nextCursor: start + 100 < 1000 ? String(start + 100) : undefined };
};

for await (const customer of allCustomers(fakeApi)) {
  if (customer.id === "c-30") break; // calls the generator's return(): it stops cleanly
}
console.log(requests); // 1: the other nine pages were never requested
```

> **Interactive animation:** `q-27-lazy-pages`

2. Show that a lazy pipeline reads fewer numbers

Show that a lazy pipeline does less work: find the first two even squares in a million numbers, and count how many numbers were read.

#### 1. Pull Only What You Need **4 reads, not a million**

Each step pulls **one item at a time** from the step before it. When the consumer has two results, it stops asking, and nothing upstream runs again. Only 4 numbers are read, not a million. Written with lists, each step would first process the whole input. The same idea makes it possible to work with endless sources.

```python
from itertools import islice

read = 0

def numbers(limit: int):
    global read
    for n in range(1, limit + 1):
        read += 1
        yield n

squares = (n * n for n in numbers(1_000_000))
evens = (s for s in squares if s % 2 == 0)

print(list(islice(evens, 2)), "numbers read:", read)  # [4, 16] numbers read: 4
```

```typescript
let read = 0;

function* numbers(limit: number) {
  for (let n = 1; n <= limit; n++) {
    read++;
    yield n;
  }
}

// Iterator helpers: Node.js 22+ and current browsers.
const evens = numbers(1_000_000)
  .map((n) => n * n)
  .filter((square) => square % 2 === 0)
  .take(2)
  .toArray();

console.log(evens.join(", "), "| numbers read:", read); // 4, 16 | numbers read: 4
```

3. What is the difference between an iterable, an iterator and a generator?

#### 1. Source, Walk and Function **Iterators get used up**

1. An **iterable** can be looped over. It hands out an iterator when asked. Lists, strings and maps are iterables, and you can loop over them many times.
2. An **iterator** is one walk through the data. It remembers its position and is used up at the end.
3. A **generator** is the easiest way to write an iterator: a function with `yield` in it.

The common bug is storing an *iterator* where an *iterable* is expected. The first loop works, and the second one sees nothing.

<a id="28-mediator"></a>

## 28. Mediator

### Theory

- **Links between N peers** `N, not N(N − 1) / 2` <!-- great -->
- **What each peer knows** `only the mediator` <!-- great -->
- **Direction of talk** `two-way, through the hub` <!-- ok -->
- **The risk** `a god mediator` <!-- bad -->

**Intent:** *define an object that encapsulates how a set of objects interact. Mediator promotes loose coupling by keeping objects from referring to each other explicitly, and lets you vary their interaction independently.* Picture a checkout form. Changing the country must update the postcode validation, the shipping options and the tax line. Choosing express shipping must recalculate the total and maybe the delivery date. If every widget talks directly to every other one, five widgets need up to ten links, every widget has to know about the others, and none of them can be reused on another form. With a mediator, each widget knows exactly one thing: *tell the mediator when I change*. The mediator holds the rules about who reacts to what.

> **Diagram:** `mediator-country-change` — Change country to DE: one field reports, the form updates the rest. country field → `changed(self)` → `CheckoutForm` → options, shipping, tax rate and postcode check are updated.

Air-traffic control is the textbook analogy: planes talk to the tower, never to each other. In software, a chat room routes messages between users. A dialog controller coordinates form fields. A UI framework's *lifted state*, or a central store, coordinates components. MediatR in .NET dispatches requests to handlers in-process. Compared with its neighbours: **Observer** is one-to-many broadcasting where the subject doesn't know its listeners. **Facade** is one-way, because the subsystem doesn't know the facade exists. **Mediator** is many-to-many coordination, where the peers do know the mediator and talk *to* it.

> **Interactive animation:** `mediator-hub` — rendered by the page script in the HTML version.

**Mediator — a checkout form whose fields only talk to the hub**

```python
from __future__ import annotations

from typing import Protocol

class Mediator(Protocol):
    def changed(self, sender: Field, event: str) -> None: ...

class Field:
    def __init__(self, mediator: Mediator, name: str, value: str = "") -> None:
        self._mediator, self.name, self.value = mediator, name, value
        self.error = ""

    def set(self, value: str) -> None:
        self.value = value
        self._mediator.changed(self, "changed")  # the only thing a field knows

class CheckoutForm:  # the mediator: all the "who reacts to what" lives here
    RATES = {"GB": 0.20, "DE": 0.19, "US": 0.0}
    SHIPPING = {"GB": ["standard", "express"], "DE": ["standard"], "US": ["standard", "express", "overnight"]}

    def __init__(self) -> None:
        self.country = Field(self, "country", "GB")
        self.postcode = Field(self, "postcode")
        self.shipping = Field(self, "shipping", "standard")
        self.options: list[str] = self.SHIPPING["GB"]
        self.tax_rate = self.RATES["GB"]

    def changed(self, sender: Field, event: str) -> None:
        if sender is self.country:
            self.options = self.SHIPPING.get(sender.value, ["standard"])
            if self.shipping.value not in self.options:
                self.shipping.value = self.options[0]  # set quietly: no event loop
            self.tax_rate = self.RATES.get(sender.value, 0.0)
            self._validate_postcode()
        elif sender is self.postcode:
            self._validate_postcode()

    def _validate_postcode(self) -> None:
        rules = {"GB": lambda p: 5 <= len(p.replace(" ", "")) <= 7, "US": lambda p: p.isdigit() and len(p) == 5}
        valid = rules.get(self.country.value, lambda p: bool(p))(self.postcode.value)
        self.postcode.error = "" if valid else f"not a valid {self.country.value} postcode"

form = CheckoutForm()
form.shipping.set("express")
form.country.set("DE")  # express isn't offered in DE: shipping falls back, tax changes
print(form.shipping.value, form.tax_rate, form.options)  # standard 0.19 ['standard']
form.country.set("US")
form.postcode.set("SW1A 1AA")
print(form.postcode.error)  # not a valid US postcode
```

```typescript
interface Mediator {
  changed(sender: Field, event: string): void;
}

class Field {
  error = "";
  constructor(private readonly mediator: Mediator, readonly name: string, public value = "") {}

  set(value: string): void {
    this.value = value;
    this.mediator.changed(this, "changed"); // the only thing a field knows
  }
}

const RATES: Record<string, number> = { GB: 0.2, DE: 0.19, US: 0 };
const SHIPPING: Record<string, string[]> = { GB: ["standard", "express"], DE: ["standard"], US: ["standard", "express", "overnight"] };
const POSTCODE_RULES: Record<string, (p: string) => boolean> = {
  GB: (p) => p.replace(/ /g, "").length >= 5 && p.replace(/ /g, "").length <= 7,
  US: (p) => /^\d{5}$/.test(p),
};

class CheckoutForm implements Mediator {
  // The mediator: all the "who reacts to what" lives here.
  readonly country = new Field(this, "country", "GB");
  readonly postcode = new Field(this, "postcode");
  readonly shipping = new Field(this, "shipping", "standard");
  options = SHIPPING.GB;
  taxRate = RATES.GB;

  changed(sender: Field): void {
    if (sender === this.country) {
      this.options = SHIPPING[sender.value] ?? ["standard"];
      if (!this.options.includes(this.shipping.value)) this.shipping.value = this.options[0]; // set quietly: no event loop
      this.taxRate = RATES[sender.value] ?? 0;
      this.validatePostcode();
    } else if (sender === this.postcode) {
      this.validatePostcode();
    }
  }

  private validatePostcode(): void {
    const valid = (POSTCODE_RULES[this.country.value] ?? ((p: string) => p.length > 0))(this.postcode.value);
    this.postcode.error = valid ? "" : `not a valid ${this.country.value} postcode`;
  }
}

const form = new CheckoutForm();
form.shipping.set("express");
form.country.set("DE"); // express isn't offered in DE: shipping falls back, tax changes
console.log(form.shipping.value, form.taxRate, form.options); // standard 0.19 ['standard']
form.country.set("US");
form.postcode.set("SW1A 1AA");
console.log(form.postcode.error); // not a valid US postcode
```

#### When to Use It & How to Approach Problems with It

1. **Do many objects all talk to each other?** Make each one tell a hub, and keep the reaction rules there.
2. **Only one object announcing to unknown listeners?** Use Observer ([topic 12](#12-observer)) instead.
3. **The mediator's method keeps growing?** Turn it into a table with one rule per interaction.
4. **Watch for a god object.** The hub should coordinate, not own each member's own work.

- **Strength — peers become reusable.** A `Field` knows nothing about countries or tax, so it works on any form.
- **Strength — interaction rules live in one place.** "What happens when the country changes" is answered by reading one method.
- **Weakness — the mediator centralises complexity.** It doesn't remove the rules, it gathers them, and a busy form's mediator can become the hardest class in the codebase.
- **Weakness — event loops.** A mediator that updates a peer, which notifies the mediator, which updates the peer... Update peers quietly, or guard against re-entrancy.

<a id="28-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `mediator` — Colleagues have arrows to the mediator and none to each other. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** several objects affect each other in both directions, and the rules are spread across all of them.
2. **Use it when** you want to reuse the parts elsewhere without their relationships.
3. **Skip it when** the talk is one-way. Use an event or a direct call.
4. **Watch its size.** When it grows too big, split it by topic or turn the rules into a table.
5. **You have already used it in** chat servers, React's "lift the state up", and Redux-style stores.

> **Tip**
>
> Use a mediator when **several peers interact in both directions** and you want them reusable. Don't use one to put a single relationship behind a hub. If only one object ever reacts to another, a direct call or an Observer subscription is simpler and easier to follow. A mediator is worth it when the alternative is a web of objects that all import each other.

### Questions

1. Tame a 400-line mediator `changed()` method

Your checkout mediator's `changed()` method is now 400 lines of `if sender is ...` branches. How do you keep a mediator manageable?

#### 1. Rule-Table Mediator **One rule per interaction**

Keep the mediator's *role*, being the only place that knows about interactions, but stop writing the interactions as one long method. Turn each interaction into a small, named **rule** that declares *what it listens to* and *what it does*, and make the mediator a dispatcher over a table of rules. A new interaction then becomes a new rule, which is open/closed applied to the mediator itself. Each rule can be tested alone by firing one event at a form. The dispatcher also becomes the natural place for loop protection: track which rules are running, and refuse to re-enter one. If the rules start forming chains of their own, that's a sign the form has a lifecycle, and a state machine (section 14) may describe it better.

```python
from collections import defaultdict
from typing import Callable

Rule = Callable[["RuleForm"], None]

class RuleForm:
    def __init__(self) -> None:
        self.values: dict[str, str] = {"country": "GB", "shipping": "standard", "postcode": ""}
        self.derived: dict[str, object] = {}
        self._rules: dict[str, list[Rule]] = defaultdict(list)
        self._running: set[Rule] = set()

    def on(self, field: str):  # declare what a rule listens to
        def register(rule: Rule) -> Rule:
            self._rules[field].append(rule)
            return rule
        return register

    def set(self, field: str, value: str) -> None:
        self.values[field] = value
        for rule in self._rules[field]:
            if rule in self._running:  # loop protection lives in one place
                continue
            self._running.add(rule)
            try:
                rule(self)
            finally:
                self._running.discard(rule)

form = RuleForm()

@form.on("country")
def shipping_options(f: RuleForm) -> None:
    options = {"DE": ["standard"]}.get(f.values["country"], ["standard", "express"])
    f.derived["options"] = options
    if f.values["shipping"] not in options:
        f.set("shipping", options[0])

@form.on("country")
def tax_rate(f: RuleForm) -> None:
    f.derived["tax_rate"] = {"GB": 0.20, "DE": 0.19}.get(f.values["country"], 0.0)

form.set("shipping", "express")
form.set("country", "DE")
print(form.values["shipping"], form.derived)  # standard {'options': ['standard'], 'tax_rate': 0.19}
```

```typescript
type Rule = (form: RuleForm) => void;

export class RuleForm {
  readonly values: Record<string, string> = { country: "GB", shipping: "standard", postcode: "" };
  readonly derived: Record<string, unknown> = {};
  private readonly rules = new Map<string, Rule[]>();
  private readonly running = new Set<Rule>();

  on(field: string, rule: Rule): this {
    // Declare what a rule listens to.
    this.rules.set(field, [...(this.rules.get(field) ?? []), rule]);
    return this;
  }

  set(field: string, value: string): void {
    this.values[field] = value;
    for (const rule of this.rules.get(field) ?? []) {
      if (this.running.has(rule)) continue; // loop protection lives in one place
      this.running.add(rule);
      try {
        rule(this);
      } finally {
        this.running.delete(rule);
      }
    }
  }
}

const shippingOptions: Rule = (f) => {
  const options = f.values.country === "DE" ? ["standard"] : ["standard", "express"];
  f.derived.options = options;
  if (!options.includes(f.values.shipping)) f.set("shipping", options[0]);
};
const taxRate: Rule = (f) => {
  f.derived.taxRate = ({ GB: 0.2, DE: 0.19 } as Record<string, number>)[f.values.country] ?? 0;
};

const form = new RuleForm().on("country", shippingOptions).on("country", taxRate);
form.set("shipping", "express");
form.set("country", "DE");
console.log(form.values.shipping, form.derived); // standard { options: ['standard'], taxRate: 0.19 }
```

2. Build a chat room with muting and no member references

Build a chat room where members never hold references to each other, and one member can mute another.

#### 1. The Room Owns the Rules **Members know only room**

The room is the mediator. A member knows only the room and says "send this". The room knows the members and the rules: don't echo to the sender, and respect who has muted whom. Adding a rule such as "admins can write to everyone" changes the room and no member. With direct references, every member would need a copy of every rule.

```python
class Room:
    def __init__(self) -> None:
        self._members: dict[str, "Member"] = {}
        self._muted: set[tuple[str, str]] = set()  # (listener, speaker)

    def join(self, name: str) -> "Member":
        member = Member(name, self)
        self._members[name] = member
        return member

    def mute(self, listener: str, speaker: str) -> None:
        self._muted.add((listener, speaker))

    def broadcast(self, speaker: str, text: str) -> None:
        for name, member in self._members.items():
            if name != speaker and (name, speaker) not in self._muted:
                member.inbox.append(f"{speaker}: {text}")

class Member:
    def __init__(self, name: str, room: Room) -> None:
        self.name, self._room = name, room  # knows the room, and nobody else
        self.inbox: list[str] = []

    def say(self, text: str) -> None:
        self._room.broadcast(self.name, text)

room = Room()
mia, ben, zoe = room.join("Mia"), room.join("Ben"), room.join("Zoe")
room.mute("Zoe", "Mia")
mia.say("lunch?")
ben.say("yes!")
print(ben.inbox)  # ['Mia: lunch?']
print(zoe.inbox)  # ['Ben: yes!']
```

```typescript
class Room {
  readonly #members = new Map<string, Member>();
  readonly #muted = new Set<string>(); // "listener<speaker"

  join(name: string): Member {
    const member = new Member(name, this);
    this.#members.set(name, member);
    return member;
  }

  mute(listener: string, speaker: string): void {
    this.#muted.add(`${listener}<${speaker}`);
  }

  broadcast(speaker: string, text: string): void {
    for (const [name, member] of this.#members) {
      if (name !== speaker && !this.#muted.has(`${name}<${speaker}`)) member.inbox.push(`${speaker}: ${text}`);
    }
  }
}

class Member {
  readonly inbox: string[] = [];

  // Knows the room, and nobody else.
  constructor(private readonly name: string, private readonly room: Room) {}

  say(text: string): void {
    this.room.broadcast(this.name, text);
  }
}

const room = new Room();
const [mia, ben, zoe] = ["Mia", "Ben", "Zoe"].map((name) => room.join(name));
room.mute("Zoe", "Mia");
mia.say("lunch?");
ben.say("yes!");
console.log(ben.inbox.join()); // Mia: lunch?
console.log(zoe.inbox.join()); // Ben: yes!
```

> **Interactive animation:** `q-28-chat-room`

3. Mediator, Observer and Facade: how do you keep them apart?

Mediator, Observer and Facade all put something in the middle. How do you keep them apart?

#### 1. Ask Who Knows Whom **Where the rules live**

Look at **who knows whom**, and at what the middle object does.

1. **Observer:** the subject announces, and anyone may listen. The middle has no rules. It only passes messages on.
2. **Mediator:** the parts report to the middle, and the middle *decides* what the others must do. The rules live there.
3. **Facade:** clients call the middle, and it calls the parts. The parts don't know that it exists.

They're often combined: a mediator frequently uses events to hear from its parts.

<a id="29-memento"></a>

## 29. Memento

### Theory

- **Participants** `Originator · Memento · Caretaker` <!-- ok -->
- **The memento is** `opaque to all but its originator` <!-- great -->
- **The cost** `memory per snapshot` <!-- bad -->
- **Cheap snapshots come from** `immutable, shared state` <!-- good -->

**Intent:** *without violating encapsulation, capture and externalise an object's internal state so that the object can be restored to this state later.* There are three roles. The **Originator** is the object whose state matters, like an editor, a game or a form. It can create a snapshot, `save()`, and restore one, `restore(m)`. The **Memento** is the snapshot. The key rule is that it's *opaque*: only the originator can read what's inside. The **Caretaker**, such as an undo history, a checkpoint store or a "discard changes" button, holds mementos and hands them back, but never looks inside. That opacity is the pattern's whole point. The history can be generic, and the originator can change its internals without breaking the history code.

> **Diagram:** `memento-undo-restore` — Undo puts back a saved snapshot: no inverse logic needed. checkpoint (m1) → type "Hello" → checkpoint (m2) → type ", world" → `undo()` restores m2: "Hello", cursor 5.

Memento and Command (section 13) are the two ways to implement undo. Commands store the *operation* and must know its exact inverse. Mementos store the *state* and just put it back, so they need no inverse logic, but they cost memory for every snapshot. The memory cost largely disappears with **immutable state**. If each edit produces a new state that *shares* the unchanged parts with the old one, a snapshot is just a reference to the old state. Persistent data structures and Redux-style immutable updates work this way, and so does "time-travel" debugging in front-end tools.

> **Interactive animation:** `memento-history` — rendered by the page script in the HTML version.

**Memento — an editor with opaque snapshots and a bounded history**

```python
from __future__ import annotations

from collections import deque
from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class _EditorSnapshot:  # the memento: frozen, and private by convention
    text: str
    cursor: int
    selection: tuple[int, int] | None

class Editor:  # the originator
    def __init__(self) -> None:
        self._text, self._cursor = "", 0
        self._selection: tuple[int, int] | None = None

    def type(self, s: str) -> None:
        self._text = self._text[: self._cursor] + s + self._text[self._cursor :]
        self._cursor += len(s)

    def select(self, start: int, end: int) -> None:
        self._selection = (start, end)

    def save(self) -> object:  # callers get an opaque object
        return _EditorSnapshot(self._text, self._cursor, self._selection)

    def restore(self, memento: object) -> None:
        if not isinstance(memento, _EditorSnapshot):
            raise TypeError("not a snapshot from this editor")
        self._text, self._cursor, self._selection = memento.text, memento.cursor, memento.selection

    def __repr__(self) -> str:
        return f"Editor({self._text!r}, cursor={self._cursor})"

class History:  # the caretaker: stores snapshots, never looks inside
    def __init__(self, editor: Editor, limit: int = 100) -> None:
        self._editor = editor
        self._undo: deque[object] = deque(maxlen=limit)  # oldest snapshots fall off the end

    def checkpoint(self) -> None:
        self._undo.append(self._editor.save())

    def undo(self) -> None:
        if self._undo:
            self._editor.restore(self._undo.pop())

editor = Editor()
history = History(editor, limit=50)
history.checkpoint()
editor.type("Hello")
history.checkpoint()
editor.type(", world")
print(editor)  # Editor('Hello, world', cursor=12)
history.undo()
print(editor)  # Editor('Hello', cursor=5)
```

```typescript
class EditorSnapshot {
  // The memento: fields are #private, so only code in this file can read them.
  readonly #text: string;
  readonly #cursor: number;
  constructor(text: string, cursor: number) {
    this.#text = text;
    this.#cursor = cursor;
  }
  static read(s: EditorSnapshot): { text: string; cursor: number } {
    return { text: s.#text, cursor: s.#cursor };
  }
}

export type Memento = { readonly __brand: "EditorMemento" }; // what callers see: nothing usable

export class Editor {
  // The originator.
  private text = "";
  private cursor = 0;

  type(s: string): void {
    this.text = this.text.slice(0, this.cursor) + s + this.text.slice(this.cursor);
    this.cursor += s.length;
  }

  save(): Memento {
    return new EditorSnapshot(this.text, this.cursor) as unknown as Memento;
  }

  restore(memento: Memento): void {
    if (!(memento instanceof EditorSnapshot)) throw new TypeError("not a snapshot from this editor");
    ({ text: this.text, cursor: this.cursor } = EditorSnapshot.read(memento));
  }

  toString(): string {
    return `Editor(${JSON.stringify(this.text)}, cursor=${this.cursor})`;
  }
}

export class History {
  // The caretaker: stores snapshots, never looks inside.
  private readonly undoStack: Memento[] = [];
  constructor(private readonly editor: Editor, private readonly limit = 100) {}

  checkpoint(): void {
    this.undoStack.push(this.editor.save());
    if (this.undoStack.length > this.limit) this.undoStack.shift(); // oldest snapshots fall off
  }

  undo(): void {
    const memento = this.undoStack.pop();
    if (memento) this.editor.restore(memento);
  }
}

const editor = new Editor();
const history = new History(editor, 50);
history.checkpoint();
editor.type("Hello");
history.checkpoint();
editor.type(", world");
console.log(String(editor)); // Editor("Hello, world", cursor=12)
history.undo();
console.log(String(editor)); // Editor("Hello", cursor=5)
```

#### When to Use It & How to Approach Problems with It

1. **Need to restore an earlier state?** Let the object make its own snapshot, and let the history hold it without looking inside.
2. **Snapshots too big?** Use immutable state and share the parts that did not change.
3. **Is each change easy to reverse?** A command with an inverse ([topic 13](#13-command)) may cost less memory. You can use both.
4. **Cancel button on a form?** Take one snapshot when it opens and restore it on cancel.

- **Strength — encapsulation survives.** The history stores and returns snapshots without depending on the editor's fields, so those fields can change freely.
- **Strength — restore is trivially correct.** There's no inverse logic to get wrong, because the old state is simply put back.
- **Weakness — memory.** A snapshot per keystroke of a large document is expensive unless state is shared, so bound the history and checkpoint at sensible moments.
- **Weakness — external state isn't captured.** A snapshot restores the object, not the email it sent or the file it wrote.

<a id="29-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `memento` — The originator creates and reads the memento. The caretaker only keeps it. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** you need "go back to exactly this": undo, drafts, checkpoints, cancel buttons.
2. **Use it when** reversing the operation is hard, such as undoing a blur filter or a sort.
3. **Prefer commands with an inverse** when the state is large and each change is small.
4. **Limit the history.** Decide how many snapshots you keep, and merge tiny changes into one step.
5. **You have already used it in** database savepoints, Git commits, virtual machine snapshots and game saves.

> **Warning**
>
> **A snapshot that holds mutable objects isn't a snapshot.** If `save()` stores `self._lines` (a list) instead of a copy, every later edit to the list also edits the "saved" state, and undo restores the present instead of the past. Either copy the mutable parts deeply enough when saving, or make the state immutable so that sharing is safe. The `frozen=True` dataclass and `readonly` interfaces above exist precisely to make this mistake hard to write.

### Questions

1. Keep snapshot undo without copying a 50 MB document

Your design tool snapshots the whole document, 50 MB, before every change, and memory runs out after a few hundred edits. How do you keep snapshot-based undo without copying everything?

#### 1. Structurally Shared Snapshots **Only changes are new**

Make the document **immutable and structurally shared**. Instead of editing the document in place and copying it to snapshot it, every edit creates a *new* document value that **reuses every part that didn't change**. Move one shape on one page, and the new document is a new root, a new page and a new shape list, all pointing at the same objects as the old document for everything else. A snapshot is then just *a reference to the previous root*: constant time to take, and its memory cost is only the parts that actually changed. Undo means swapping the root reference back. This is how persistent data structures, Git's trees and Redux-style stores make history cheap. Bound the history anyway, and checkpoint per *user action* rather than per mouse-move event.

```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Shape:
    id: str
    x: int
    y: int

@dataclass(frozen=True)
class Page:
    name: str
    shapes: tuple[Shape, ...]

@dataclass(frozen=True)
class Document:
    pages: tuple[Page, ...]

def move(doc: Document, page_i: int, shape_id: str, dx: int, dy: int) -> Document:
    page = doc.pages[page_i]
    shapes = tuple(replace(s, x=s.x + dx, y=s.y + dy) if s.id == shape_id else s for s in page.shapes)
    pages = doc.pages[:page_i] + (replace(page, shapes=shapes),) + doc.pages[page_i + 1 :]
    return Document(pages)  # untouched pages and shapes are the SAME objects as before

v1 = Document(tuple(Page(f"p{i}", tuple(Shape(f"s{j}", j, j) for j in range(1000))) for i in range(50)))
history = [v1]  # a snapshot is just a reference
v2 = move(v1, 3, "s7", 10, 0)
history.append(v2)

print(v2.pages[0] is v1.pages[0])                    # True: other pages are shared
print(v2.pages[3].shapes[8] is v1.pages[3].shapes[8])  # True: even unchanged shapes on the edited page
print(v2.pages[3].shapes[7].x)                       # 17
```

```typescript
interface Shape {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}
interface Page {
  readonly name: string;
  readonly shapes: readonly Shape[];
}
interface Doc {
  readonly pages: readonly Page[];
}

function move(doc: Doc, pageIndex: number, shapeId: string, dx: number, dy: number): Doc {
  const page = doc.pages[pageIndex];
  const shapes = page.shapes.map((s) => (s.id === shapeId ? { ...s, x: s.x + dx, y: s.y + dy } : s));
  const pages = doc.pages.map((p, i) => (i === pageIndex ? { ...page, shapes } : p));
  return { pages }; // untouched pages and shapes are the SAME objects as before
}

const v1: Doc = {
  pages: Array.from({ length: 50 }, (_, i) => ({
    name: `p${i}`,
    shapes: Array.from({ length: 1000 }, (_, j) => ({ id: `s${j}`, x: j, y: j })),
  })),
};
const history: Doc[] = [v1]; // a snapshot is just a reference
const v2 = move(v1, 3, "s7", 10, 0);
history.push(v2);

console.log(v2.pages[0] === v1.pages[0]); // true: other pages are shared
console.log(v2.pages[3].shapes[8] === v1.pages[3].shapes[8]); // true: even unchanged shapes on the edited page
console.log(v2.pages[3].shapes[7].x); // 17
```

2. Use one snapshot for both Cancel and Save on a form

A form needs a Cancel button that restores what was there when it opened, and a Save button that is only active when something changed. One snapshot can do both. How?

#### 1. One Snapshot, Two Features **Nothing extra to copy**

Take a snapshot when the form opens. **Cancel** restores it. **"Has anything changed?"** compares the current state with it. **Save** takes a new snapshot, which becomes the point that the next Cancel returns to. With immutable state the snapshot is just the old value, so there's nothing to copy, and in Python comparing dataclasses is one `!=`.

```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Profile:
    name: str
    city: str

class ProfileForm:
    def __init__(self, profile: Profile) -> None:
        self.current = self._saved = profile  # the memento is the old value itself

    def edit(self, **changes: str) -> None:
        self.current = replace(self.current, **changes)

    @property
    def dirty(self) -> bool:
        return self.current != self._saved

    def cancel(self) -> None:
        self.current = self._saved

    def save(self) -> None:
        self._saved = self.current

form = ProfileForm(Profile("Mia", "Oslo"))
form.edit(city="Rome")
print(form.dirty, form.current.city)  # True Rome
form.edit(city="Oslo")
print(form.dirty)                     # False
form.edit(name="M.")
form.cancel()
print(form.current)                   # Profile(name='Mia', city='Oslo')
```

```typescript
interface Profile {
  readonly name: string;
  readonly city: string;
}

class ProfileForm {
  #saved: Profile;
  current: Profile;

  constructor(profile: Profile) {
    this.current = this.#saved = profile; // the memento is the old value itself
  }

  edit(changes: Partial<Profile>): void {
    this.current = { ...this.current, ...changes };
  }

  // Objects compare by identity in JavaScript, so compare the fields.
  get dirty(): boolean {
    return (Object.keys(this.#saved) as (keyof Profile)[]).some((key) => this.current[key] !== this.#saved[key]);
  }

  cancel(): void {
    this.current = this.#saved;
  }

  save(): void {
    this.#saved = this.current;
  }
}

const form = new ProfileForm({ name: "Mia", city: "Oslo" });
form.edit({ city: "Rome" });
console.log(form.dirty, form.current.city); // true Rome
form.edit({ city: "Oslo" });
console.log(form.dirty); // false
form.edit({ name: "M." });
form.cancel();
console.log(form.current.name); // Mia
```

> **Interactive animation:** `q-29-form-snapshot`

3. For image editor undo, commands with inverses or mementos?

You must add undo to an image editor. Would you use commands with an inverse, or mementos?

#### 1. Choose per Operation **Use both**

Use **both, per operation**. Moving a layer has a cheap and exact inverse, so store the command: 20 bytes instead of 50 MB. A blur can't be reversed, so store a snapshot, but only of the **area that changed**. Many editors also take a full checkpoint every so often and replay commands from there. The rule is simple. If the inverse is exact and cheap, reverse the operation. If it isn't, restore the state.

<a id="30-visitor"></a>

## 30. Visitor

### Theory

- **Adding an operation** `one new visitor` <!-- great -->
- **Adding an element type** `edit every visitor` <!-- bad -->
- **Mechanism** `double dispatch` <!-- ok -->
- **Modern alternative** `matching on a closed union` <!-- good -->

**Intent:** *represent an operation to be performed on the elements of an object structure. Visitor lets you define a new operation without changing the classes of the elements on which it operates.* Take a syntax tree with `Num`, `Add` and `Mul` nodes. You want many operations over it: evaluate, pretty-print, type-check, optimise, compile. Putting every operation as a method on every node class scatters each operation across all the classes, and every new operation edits all of them. Visitor turns that around. Each operation becomes one **visitor** class with a method per node type (`visit_num`, `visit_add`), and each node gets one generic method, `accept(visitor)`, that calls the right one.

The mechanism is **double dispatch**. Which code runs depends on *two* runtime types: the node's and the visitor's. A method call normally dispatches on one type, the receiver. So `node.accept(v)` dispatches on the node's type, and inside, `v.visit_add(self)` dispatches on the visitor's. This is a deliberate trade, and it has a name: the **expression problem**, which Philip Wadler named in 1998. Object-oriented classes make it easy to add *types* and hard to add *operations*. Visitor makes it easy to add *operations* and hard to add *types*. Real tools pick Visitor when the node types are fixed and the operations keep growing. Python's `ast.NodeVisitor` dispatches to `visit_` plus the class name, and Babel and ESLint plugins are visitors keyed by node type.

> **Diagram:** `visitor-expression-problem` — Visitor Makes a New Operation Cheap and a New Node Type Costly. node types Num, Var, Add, Mul × operations Show, Evaluate → new operation TypeCheck adds one column → new type Neg forces an edit in every visitor.

> **Interactive animation:** `visitor-dispatch` — rendered by the page script in the HTML version.

**Visitor — two operations over one expression tree**

```python
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Generic, TypeVar

R = TypeVar("R")

class Visitor(ABC, Generic[R]):
    @abstractmethod
    def visit_num(self, node: Num) -> R: ...
    @abstractmethod
    def visit_var(self, node: Var) -> R: ...
    @abstractmethod
    def visit_add(self, node: Add) -> R: ...
    @abstractmethod
    def visit_mul(self, node: Mul) -> R: ...

class Expr(ABC):
    @abstractmethod
    def accept(self, visitor: Visitor[R]) -> R: ...

@dataclass(frozen=True)
class Num(Expr):
    value: float
    def accept(self, v: Visitor[R]) -> R:
        return v.visit_num(self)  # second dispatch: on the visitor

@dataclass(frozen=True)
class Var(Expr):
    name: str
    def accept(self, v: Visitor[R]) -> R:
        return v.visit_var(self)

@dataclass(frozen=True)
class Add(Expr):
    left: Expr
    right: Expr
    def accept(self, v: Visitor[R]) -> R:
        return v.visit_add(self)

@dataclass(frozen=True)
class Mul(Expr):
    left: Expr
    right: Expr
    def accept(self, v: Visitor[R]) -> R:
        return v.visit_mul(self)

class Evaluate(Visitor[float]):  # operation 1: no node class was edited to add it
    def __init__(self, env: dict[str, float]) -> None:
        self.env = env
    def visit_num(self, n: Num) -> float:
        return n.value
    def visit_var(self, n: Var) -> float:
        return self.env[n.name]
    def visit_add(self, n: Add) -> float:
        return n.left.accept(self) + n.right.accept(self)
    def visit_mul(self, n: Mul) -> float:
        return n.left.accept(self) * n.right.accept(self)

class Show(Visitor[str]):  # operation 2
    def visit_num(self, n: Num) -> str:
        return f"{n.value:g}"
    def visit_var(self, n: Var) -> str:
        return n.name
    def visit_add(self, n: Add) -> str:
        return f"({n.left.accept(self)} + {n.right.accept(self)})"
    def visit_mul(self, n: Mul) -> str:
        return f"{n.left.accept(self)} * {n.right.accept(self)}"

expr = Add(Num(2), Mul(Var("x"), Num(3)))  # 2 + x * 3
print(expr.accept(Show()), "=", expr.accept(Evaluate({"x": 4})))  # (2 + x * 3) = 14.0
```

```typescript
interface Visitor<R> {
  visitNum(node: Num): R;
  visitVar(node: Var): R;
  visitAdd(node: Add): R;
  visitMul(node: Mul): R;
}

interface Expr {
  accept<R>(visitor: Visitor<R>): R;
}

class Num implements Expr {
  constructor(readonly value: number) {}
  accept<R>(v: Visitor<R>): R {
    return v.visitNum(this); // second dispatch: on the visitor
  }
}
class Var implements Expr {
  constructor(readonly name: string) {}
  accept<R>(v: Visitor<R>): R {
    return v.visitVar(this);
  }
}
class Add implements Expr {
  constructor(readonly left: Expr, readonly right: Expr) {}
  accept<R>(v: Visitor<R>): R {
    return v.visitAdd(this);
  }
}
class Mul implements Expr {
  constructor(readonly left: Expr, readonly right: Expr) {}
  accept<R>(v: Visitor<R>): R {
    return v.visitMul(this);
  }
}

class Evaluate implements Visitor<number> {
  // Operation 1: no node class was edited to add it.
  constructor(private readonly env: Record<string, number>) {}
  visitNum = (n: Num) => n.value;
  visitVar = (n: Var) => this.env[n.name];
  visitAdd = (n: Add): number => n.left.accept(this) + n.right.accept(this);
  visitMul = (n: Mul): number => n.left.accept(this) * n.right.accept(this);
}

class Show implements Visitor<string> {
  // Operation 2.
  visitNum = (n: Num) => String(n.value);
  visitVar = (n: Var) => n.name;
  visitAdd = (n: Add): string => `(${n.left.accept(this)} + ${n.right.accept(this)})`;
  visitMul = (n: Mul): string => `${n.left.accept(this)} * ${n.right.accept(this)}`;
}

const expr = new Add(new Num(2), new Mul(new Var("x"), new Num(3))); // 2 + x * 3
console.log(expr.accept(new Show()), "=", expr.accept(new Evaluate({ x: 4 }))); // (2 + x * 3) = 14
```

#### When to Use It & How to Approach Problems with It

1. **Fixed node types, growing list of operations?** Put each operation in its own visitor.
2. **New node types arrive often?** Keep the methods on the nodes, since every visitor would need an edit.
3. **Your language has closed unions?** Match on the type and let the checker find the cases you missed.
4. **You do not own the classes?** Dispatch on their type from outside, with no `accept()`.

- **Strength — operations are cohesive.** Everything about evaluation is in `Evaluate`, and a new analysis is one new class that touches no node.
- **Strength — visitors can accumulate state.** A type-checker or code generator carries its context (scopes, output buffer) in the visitor while walking the tree.
- **Weakness — new element types are expensive.** Adding `Neg` means a new method on the visitor interface *and* in every existing visitor.
- **Weakness — elements must expose their insides.** Visitors read node fields directly, so the nodes can't keep much encapsulated.

<a id="30-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `visitor` — The element calls back the visitor method for its own type: that is double dispatch. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** the set of node types is stable, and new operations keep arriving: compilers, linters, document exporters.
2. **Prefer pattern matching** over a closed union in modern Python and TypeScript. You get the same safety with less code.
3. **Skip it when** new *types* arrive often. Ordinary methods on each class are better then.
4. **Let one place do the walking,** so that each operation doesn't repeat the recursion.
5. **You have already used it in** Python's `ast.NodeVisitor`, Babel plugins and ESLint rules.

> **Tip**
>
> Choose by **which axis changes more often**. If new *kinds of thing* arrive regularly and the operations are few, keep behaviour on the classes, which is ordinary polymorphism. If the kinds are stable and new *operations* keep arriving, which is typical of compilers, linters, serialisers and report generators, use Visitor or a closed union with pattern matching. Getting this choice wrong is what makes a codebase feel like every change touches twenty files.

### Questions

1. Add a `Neg` node: Visitor versus a closed union

You add a `Neg` (unary minus) node. Show what has to change in the Visitor design, and compare it with a closed union plus pattern matching. Which do modern Python and TypeScript favour?

#### 1. Exhaustive Closed Union **Every operation checked**

In the Visitor design, you add the `Neg` class with an `accept`, add `visit_neg` to the `Visitor` interface, and then implement it in **every** visitor. The type checker flags each visitor that's missing the method, which is the pattern's safety net. With a **closed union**, such as a TypeScript discriminated union or a Python union of dataclasses, an operation is just a function with a `switch` or `match` over the node type, and there's no `accept` at all. Adding `Neg` means adding it to the union, and an **exhaustiveness check** makes the compiler list every operation that hasn't handled it. That's `never` in TypeScript, or `typing.assert_never` with mypy or pyright in Python. You get the same safety net with less ceremony, and plain data nodes. Modern code in both languages favours the union-plus-match form. Classic Visitor is still useful when the element hierarchy is open to plugins, or when you need to dispatch on classes you don't own.

```python
from __future__ import annotations

from dataclasses import dataclass
from typing import assert_never

@dataclass(frozen=True)
class Num:
    value: float

@dataclass(frozen=True)
class Var:
    name: str

@dataclass(frozen=True)
class Add:
    left: Expr
    right: Expr

@dataclass(frozen=True)
class Neg:  # the new node type
    operand: Expr

Expr = Num | Var | Add | Neg

def evaluate(e: Expr, env: dict[str, float]) -> float:
    match e:
        case Num(value):
            return value
        case Var(name):
            return env[name]
        case Add(left, right):
            return evaluate(left, env) + evaluate(right, env)
        case Neg(operand):  # delete this case and mypy/pyright flag assert_never below
            return -evaluate(operand, env)
        case _:
            assert_never(e)

print(evaluate(Add(Num(2), Neg(Var("x"))), {"x": 5}))  # -3.0
```

```typescript
type Expr =
  | { kind: "num"; value: number }
  | { kind: "var"; name: string }
  | { kind: "add"; left: Expr; right: Expr }
  | { kind: "neg"; operand: Expr }; // the new node type

function assertNever(x: never): never {
  throw new Error(`unhandled node: ${JSON.stringify(x)}`);
}

export function evaluate(e: Expr, env: Record<string, number>): number {
  switch (e.kind) {
    case "num":
      return e.value;
    case "var":
      return env[e.name];
    case "add":
      return evaluate(e.left, env) + evaluate(e.right, env);
    case "neg": // delete this case and the compiler rejects assertNever(e) below
      return -evaluate(e.operand, env);
    default:
      return assertNever(e);
  }
}

console.log(evaluate({ kind: "add", left: { kind: "num", value: 2 }, right: { kind: "neg", operand: { kind: "var", name: "x" } } }, { x: 5 })); // -3
```

> **Interactive animation:** `q-30-neg-node`

2. Convert types you don't own into JSON-friendly data

You need to turn values of types you don't own, such as dates, sets and decimals, into JSON-friendly data. You can't add an `accept()` method to them. What do you do?

#### 1. Dispatch From Outside **No `accept()` needed**

Keep the operation **outside** the types and dispatch on the type yourself. Python has this built in: `functools.singledispatch` picks an implementation from the type of the first argument, and other modules can register more types without editing yours. In TypeScript, use a list of "test and convert" pairs, or a `switch` with type guards. Both give you what Visitor is for, a new operation over existing types, without touching the types.

```python
from datetime import date
from decimal import Decimal
from functools import singledispatch

@singledispatch
def to_json(value):
    raise TypeError(f"cannot convert {type(value).__name__}")

@to_json.register
def _(value: str | int | bool | None):
    return value

@to_json.register
def _(value: date):
    return value.isoformat()

@to_json.register
def _(value: Decimal):
    return str(value)

@to_json.register(set)
@to_json.register(list)
def _(value):
    return [to_json(item) for item in value]

print(to_json([date(2026, 5, 4), Decimal("9.90"), {7}]))  # ['2026-05-04', '9.90', [7]]
try:
    to_json(object())
except TypeError as err:
    print(err)  # cannot convert object
```

```typescript
type Json = string | number | boolean | null | Json[];

function toJson(value: unknown): Json {
  if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Set) return [...value].map(toJson);
  if (Array.isArray(value)) return value.map(toJson);
  throw new TypeError(`cannot convert ${Object.prototype.toString.call(value)}`);
}

console.log(JSON.stringify(toJson([new Date("2026-05-04"), 990n, new Set([7])]))); // ["2026-05-04","990",[7]]
```

3. Why does Visitor need the odd `accept()` method?

Why does Visitor need the odd `accept()` method? Why not just call `visitor.visit(node)`?

#### 1. Double Dispatch **Picks by two types**

Because in most languages a method call picks the code from the type of **one** object: the one before the dot. `visitor.visit(node)` knows the visitor's type, but not which kind of node it received. In Java, overloads are chosen from the *declared* type at compile time, and Python and JavaScript have no overloads at all. `node.accept(visitor)` first picks by node type, and the call inside, `visitor.visit_add(self)`, then picks by visitor type. Two calls, two types: *double dispatch*. Pattern matching looks at the node's type directly, so it doesn't need the trick.

<a id="31-interpreter"></a>

## 31. Interpreter

### Theory

- **Each grammar rule becomes** `one class` <!-- ok -->
- **Good for** `small, stable languages` <!-- great -->
- **Bad for** `anything general-purpose` <!-- bad -->
- **Never** `eval() a user's string` <!-- bad -->

**Intent:** *given a language, define a representation for its grammar along with an interpreter that uses the representation to interpret sentences in the language.* Some problems are best solved with a tiny language: feature-flag rules (`plan == "pro" and seats > 5`), search filters, pricing rules, alert conditions, routing expressions. Interpreter maps each **grammar rule** to a class. *Terminal* expressions, like a comparison or a literal, evaluate directly. *Non-terminal* expressions, like `and`, `or` and `not`, combine their children. A sentence is a tree of those objects, an **abstract syntax tree** (AST), and evaluating it is a recursive `evaluate(context)` call down the tree. The structure is Composite, and adding operations over the tree is Visitor's job.

GoF Interpreter covers the AST and its evaluation. A real feature also needs a **parser** that turns text into the tree. For small grammars, a hand-written *recursive-descent* parser, with one function per grammar rule, is short, fast and produces clear error messages. The pattern stops scaling when the language grows: hundreds of grammar rules, performance needs and good diagnostics call for parser generators, bytecode and a real compiler pipeline. Keep Interpreter for languages small enough to describe on one page.

```text
rule  := or
or    := and ("or" and)*
and   := not ("and" not)*
not   := "not" not | atom
atom  := "(" rule ")" | FIELD OP VALUE
OP    := == | != | > | >= | < | <=
VALUE := number | "string" | true | false

plan == "pro" and (seats > 5 or not trial)   →   And(Cmp(plan == "pro"), Or(Cmp(seats > 5), Not(Cmp(trial == true))))
```

> **Diagram:** `interpreter-rule-tree` — A Rule Is a Tree — Each Node Asks Its Children for True or False. `ctx {plan "pro", seats 3, trial false}` → `plan == "pro"` true, `seats > 5` false, `not (trial == true)` true → Or true → And true.

> **Interactive animation:** `interpreter-eval` — rendered by the page script in the HTML version.

**Interpreter — the rule language's AST and its evaluation**

```python
import operator
from dataclasses import dataclass
from typing import Any, Protocol

OPS = {"==": operator.eq, "!=": operator.ne, ">": operator.gt, ">=": operator.ge, "<": operator.lt, "<=": operator.le}

class Rule(Protocol):
    def evaluate(self, ctx: dict[str, Any]) -> bool: ...

@dataclass(frozen=True)
class Cmp:  # terminal expression
    field: str
    op: str
    value: Any

    def evaluate(self, ctx: dict[str, Any]) -> bool:
        if self.field not in ctx:
            return False  # unknown attributes never match
        return OPS[self.op](ctx[self.field], self.value)

@dataclass(frozen=True)
class And:  # non-terminal expressions
    left: Rule
    right: Rule

    def evaluate(self, ctx: dict[str, Any]) -> bool:
        return self.left.evaluate(ctx) and self.right.evaluate(ctx)  # short-circuits

@dataclass(frozen=True)
class Or:
    left: Rule
    right: Rule

    def evaluate(self, ctx: dict[str, Any]) -> bool:
        return self.left.evaluate(ctx) or self.right.evaluate(ctx)

@dataclass(frozen=True)
class Not:
    operand: Rule

    def evaluate(self, ctx: dict[str, Any]) -> bool:
        return not self.operand.evaluate(ctx)

rule = And(Cmp("plan", "==", "pro"), Or(Cmp("seats", ">", 5), Not(Cmp("trial", "==", True))))
print(rule.evaluate({"plan": "pro", "seats": 3, "trial": False}))  # True: not on trial
print(rule.evaluate({"plan": "pro", "seats": 3, "trial": True}))   # False
```

```typescript
type Ctx = Record<string, string | number | boolean>;
type Op = "==" | "!=" | ">" | ">=" | "<" | "<=";

const OPS: Record<Op, (a: any, b: any) => boolean> = {
  "==": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  ">": (a, b) => a > b,
  ">=": (a, b) => a >= b,
  "<": (a, b) => a < b,
  "<=": (a, b) => a <= b,
};

export interface Rule {
  evaluate(ctx: Ctx): boolean;
}

export class Cmp implements Rule {
  // Terminal expression.
  constructor(readonly field: string, readonly op: Op, readonly value: string | number | boolean) {}
  evaluate(ctx: Ctx): boolean {
    return this.field in ctx && OPS[this.op](ctx[this.field], this.value); // unknown attributes never match
  }
}

export class And implements Rule {
  // Non-terminal expressions.
  constructor(readonly left: Rule, readonly right: Rule) {}
  evaluate(ctx: Ctx) {
    return this.left.evaluate(ctx) && this.right.evaluate(ctx); // short-circuits
  }
}
export class Or implements Rule {
  constructor(readonly left: Rule, readonly right: Rule) {}
  evaluate(ctx: Ctx) {
    return this.left.evaluate(ctx) || this.right.evaluate(ctx);
  }
}
export class Not implements Rule {
  constructor(readonly operand: Rule) {}
  evaluate(ctx: Ctx) {
    return !this.operand.evaluate(ctx);
  }
}

const rule = new And(new Cmp("plan", "==", "pro"), new Or(new Cmp("seats", ">", 5), new Not(new Cmp("trial", "==", true))));
console.log(rule.evaluate({ plan: "pro", seats: 3, trial: false })); // true: not on trial
console.log(rule.evaluate({ plan: "pro", seats: 3, trial: true })); // false
```

#### When to Use It & How to Approach Problems with It

1. **Users write small rules like filters or flags?** Map each grammar rule to a node and evaluate the tree.
2. **Never `eval()` a user's string.** Parse it, or accept JSON and allow only listed operators.
3. **Start small:** one parser function per grammar rule, with clear error messages.
4. **Users ask for loops or variables?** Stop and ask why before you grow a language of your own.

- **Strength — rules become data.** Product managers can edit `plan == "pro" and seats > 5` in an admin screen without a deployment, and the rules can be stored, versioned and audited.
- **Strength — easy to extend the grammar.** A new operator, like `in`, is one new class and one parser branch.
- **Weakness — tree-walking is slow.** That's fine for rules evaluated thousands of times a second, but not for a general-purpose language running hot loops.
- **Weakness — a language is forever.** Once users have written rules, every grammar change must stay backwards-compatible. Design the grammar carefully before shipping it.

<a id="31-1-structure-and-when-to-use-it"></a>

#### Structure, and when to use it

> **Structure diagram:** `interpreter` — Terminal expressions compare values. Nonterminal expressions contain other expressions, as in Composite. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

1. **Use it when** people who don't deploy code must write rules, and the rules are small.
2. **Use it when** the same expression must be stored, shown, checked *and* evaluated.
3. **Skip it when** a list of options in a form is enough. A language is a long-term promise.
4. **Look for an existing language first:** SQL, regular expressions, JSON Logic, or Google's CEL.
5. **You have already used it in** regular expressions, template engines, SQL, and spreadsheet formulas.

> **Warning**
>
> **Never evaluate rule text with `eval`, `exec`, `new Function` or a template engine.** Every one of them turns "a rule an admin typed" into "code your server runs". Python's `ast.literal_eval` is safe only for literal values, like numbers, strings and lists, not for expressions with comparisons and field names. Parse a grammar you control into nodes you defined, check field names against an allow-list, and limit the rule's length and nesting depth so a hostile rule can't exhaust memory or the stack.

### Questions

1. Parse feature-flag rules safely instead of using `eval`

Let product managers write feature-flag rules like `plan == "pro" and seats > 5`. Someone suggests evaluating them with `eval`. Explain why not, and write the parser that turns the text into the AST above.

#### 1. Tokenizer and Recursive Descent **`eval` runs any code**

`eval` executes **arbitrary code** in your process. A "rule" like `__import__("os").system("...")` would run with your service's permissions. Restricting the globals doesn't fix it, because Python's object model lets determined input escape any sandbox you build around `eval`. JavaScript's `eval` and `new Function` have the same problem. A dedicated parser for a **tiny grammar** is safer by construction, because it can only ever produce the node types you defined. It's also *better*: it can validate field names against an allow-list, report errors with positions, and cap length and depth. The parser has two parts. A **tokenizer** uses one regular expression to split the text into tokens. Then a **recursive-descent parser** has one function per grammar rule, and the precedence (`not` binds tighter than `and`, which binds tighter than `or`) comes from which function calls which.

```python
import re
from typing import Any

TOKEN = re.compile(r'\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|(==|!=|>=|<=|>|<)|(\(|\))|([A-Za-z_]\w*))')
ALLOWED_FIELDS = {"plan", "seats", "trial", "country"}

def tokenize(text: str) -> list[tuple[str, Any]]:
    if len(text) > 500:
        raise ValueError("rule too long")
    tokens, pos = [], 0
    while pos < len(text.rstrip()):
        m = TOKEN.match(text, pos)
        if not m:
            raise ValueError(f"unexpected character at {pos}: {text[pos:pos + 10]!r}")
        number, string, op, paren, word = m.groups()
        if number is not None:
            tokens.append(("value", float(number) if "." in number else int(number)))
        elif string is not None:
            tokens.append(("value", string))
        elif op:
            tokens.append(("op", op))
        elif paren:
            tokens.append((paren, paren))
        elif word in ("and", "or", "not"):
            tokens.append((word, word))
        elif word in ("true", "false"):
            tokens.append(("value", word == "true"))
        else:
            tokens.append(("field", word))
        pos = m.end()
    return tokens

class Parser:
    def __init__(self, text: str) -> None:
        self.tokens, self.i, self.depth = tokenize(text), 0, 0

    def parse(self) -> Rule:
        rule = self.or_()
        if self.i != len(self.tokens):
            raise ValueError(f"unexpected {self.tokens[self.i][1]!r}")
        return rule

    def peek(self) -> str | None:
        return self.tokens[self.i][0] if self.i < len(self.tokens) else None

    def take(self, kind: str) -> Any:
        if self.peek() != kind:
            raise ValueError(f"expected {kind}, found {self.peek() or 'end of rule'}")
        self.i += 1
        return self.tokens[self.i - 1][1]

    def or_(self) -> Rule:
        rule = self.and_()
        while self.peek() == "or":
            self.take("or")
            rule = Or(rule, self.and_())
        return rule

    def and_(self) -> Rule:
        rule = self.not_()
        while self.peek() == "and":
            self.take("and")
            rule = And(rule, self.not_())
        return rule

    def not_(self) -> Rule:
        if self.peek() == "not":
            self.take("not")
            return Not(self.not_())
        return self.atom()

    def atom(self) -> Rule:
        if self.peek() == "(":
            self.depth += 1
            if self.depth > 20:
                raise ValueError("rule nested too deeply")
            self.take("(")
            rule = self.or_()
            self.take(")")
            self.depth -= 1
            return rule
        field = self.take("field")
        if field not in ALLOWED_FIELDS:
            raise ValueError(f"unknown field {field!r}")
        return Cmp(field, self.take("op"), self.take("value"))

rule = Parser('plan == "pro" and (seats > 5 or not trial == true)').parse()
print(rule.evaluate({"plan": "pro", "seats": 3, "trial": False}))  # True
```

```typescript
type Token = { kind: "value"; value: string | number | boolean } | { kind: "op"; value: Op } | { kind: "field"; value: string } | { kind: "(" | ")" | "and" | "or" | "not" };

const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|(==|!=|>=|<=|>|<)|([()])|([A-Za-z_]\w*))/y;
const ALLOWED_FIELDS = new Set(["plan", "seats", "trial", "country"]);

export function tokenize(text: string): Token[] {
  if (text.length > 500) throw new Error("rule too long");
  const tokens: Token[] = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.trimEnd().length) {
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(text);
    if (!m) throw new Error(`unexpected character at ${at}: ${JSON.stringify(text.slice(at, at + 10))}`);
    const [, num, str, op, paren, word] = m;
    if (num !== undefined) tokens.push({ kind: "value", value: Number(num) });
    else if (str !== undefined) tokens.push({ kind: "value", value: str });
    else if (op) tokens.push({ kind: "op", value: op as Op });
    else if (paren) tokens.push({ kind: paren as "(" | ")" });
    else if (word === "and" || word === "or" || word === "not") tokens.push({ kind: word });
    else if (word === "true" || word === "false") tokens.push({ kind: "value", value: word === "true" });
    else tokens.push({ kind: "field", value: word });
  }
  return tokens;
}

export function parse(text: string): Rule {
  const tokens = tokenize(text);
  let i = 0;
  let depth = 0;
  const peek = () => tokens[i]?.kind;
  const take = <K extends Token["kind"]>(kind: K): Extract<Token, { kind: K }> => {
    if (peek() !== kind) throw new Error(`expected ${kind}, found ${peek() ?? "end of rule"}`);
    return tokens[i++] as Extract<Token, { kind: K }>;
  };
  const or = (): Rule => {
    let rule = and();
    while (peek() === "or") {
      take("or");
      rule = new Or(rule, and());
    }
    return rule;
  };
  const and = (): Rule => {
    let rule = not();
    while (peek() === "and") {
      take("and");
      rule = new And(rule, not());
    }
    return rule;
  };
  const not = (): Rule => {
    if (peek() !== "not") return atom();
    take("not");
    return new Not(not());
  };
  const atom = (): Rule => {
    if (peek() === "(") {
      if (++depth > 20) throw new Error("rule nested too deeply");
      take("(");
      const rule = or();
      take(")");
      depth--;
      return rule;
    }
    const field = take("field").value;
    if (!ALLOWED_FIELDS.has(field)) throw new Error(`unknown field ${field}`);
    return new Cmp(field, take("op").value, take("value").value);
  };
  const rule = or();
  if (i !== tokens.length) throw new Error(`unexpected token ${peek()}`);
  return rule;
}

console.log(parse('plan == "pro" and (seats > 5 or not trial == true)').evaluate({ plan: "pro", seats: 3, trial: false })); // true
```

2. Evaluate a rule stored as JSON without writing a parser

A rule is stored in the database as JSON: `["and", ["==", "plan", "pro"], [">", "seats", 5]]`. Evaluate it safely, without writing a parser.

#### 1. Operator Dictionary Allow-List **No parsing needed**

JSON already gives you the tree, so there's no text to parse. That's often the best first version of a rule engine, because a form can produce it. Each list is `[operator, ...arguments]`. A dictionary maps operator names to functions, which also works as the **allow-list**: an unknown operator is an error, never code. `and` and `or` get special treatment because they contain other rules.

```python
import operator

COMPARE = {"==": operator.eq, "!=": operator.ne, ">": operator.gt, "<": operator.lt}

def evaluate(rule: list, facts: dict) -> bool:
    op, *args = rule
    if op == "and":
        return all(evaluate(arg, facts) for arg in args)
    if op == "or":
        return any(evaluate(arg, facts) for arg in args)
    if op == "not":
        return not evaluate(args[0], facts)
    if op not in COMPARE:
        raise ValueError(f"unknown operator {op!r}")
    field, expected = args
    return COMPARE[op](facts[field], expected)

rule = ["and", ["==", "plan", "pro"], [">", "seats", 5]]
print(evaluate(rule, {"plan": "pro", "seats": 8}))   # True
print(evaluate(rule, {"plan": "free", "seats": 8}))  # False
try:
    evaluate(["exec", "rm -rf /"], {})
except ValueError as err:
    print(err)  # unknown operator 'exec'
```

```typescript
type Facts = Record<string, string | number>;
type Rule =
  | ["and" | "or", ...Rule[]]
  | ["not", Rule]
  | ["==" | "!=" | ">" | "<", string, string | number];

function evaluate(rule: Rule, facts: Facts): boolean {
  switch (rule[0]) {
    case "and":
      return (rule.slice(1) as Rule[]).every((r) => evaluate(r, facts));
    case "or":
      return (rule.slice(1) as Rule[]).some((r) => evaluate(r, facts));
    case "not":
      return !evaluate(rule[1], facts);
    case "==":
      return facts[rule[1]] === rule[2];
    case "!=":
      return facts[rule[1]] !== rule[2];
    case ">":
      return facts[rule[1]] > rule[2];
    case "<":
      return facts[rule[1]] < rule[2];
    default:
      throw new Error(`unknown operator ${rule[0] as string}`); // the JSON came from outside
  }
}

const rule: Rule = ["and", ["==", "plan", "pro"], [">", "seats", 5]];
console.log(evaluate(rule, { plan: "pro", seats: 8 })); // true
console.log(evaluate(rule, { plan: "free", seats: 8 })); // false
```

> **Interactive animation:** `q-31-json-rule`

3. Users want loops in your rule language. What do you do?

Your rule language has `==`, `>`, `and` and `or`. Users now ask for variables, functions and loops. What do you do?

#### 1. Stop and Ask Why **Avoid building a language**

Stop and change direction. A small expression language is easy to check: every rule ends, and you can show it in a form. With **loops** a rule may never finish, and with **functions** you need error messages, tests, a debugger and documentation. You'd be building a programming language with one customer. First ask what users are trying to achieve, because the need is often one extra operator, such as `in` or `days_since`. If they really need programming, embed an existing language in a sandbox with time and memory limits, and let its authors maintain it.

<a id="unit-8"></a>

## Unit 8 — Beyond the Gang of Four & Judgement

Small domain patterns, Repository and Unit of Work, functional equivalents, anti-patterns, safe refactoring and testability.

<a id="32-small-patterns"></a>

## 32. Null Object, Value Object & Specification

### Theory

- **Null Object replaces** `if x is None checks` <!-- good -->
- **Value Object equality** `by value, not identity` <!-- great -->
- **Value Objects are** `immutable and self-validating` <!-- great -->
- **Specification** `business rules you can combine` <!-- ok -->

Three small patterns that appear in almost every codebase, described after the GoF book. A **Null Object** (Bobby Woolf, 1996) is an object that implements the expected interface by *doing nothing*: a logger that discards messages, a guest user with no permissions, a discount of zero. Callers stop writing `if logger is not None:` before every use, because there's always *something* to call. Python's own `logging.NullHandler` is one. It's what libraries attach so they don't print warnings when the application hasn't configured logging.

A **Value Object**, popularised by Eric Evans's *Domain-Driven Design* (2003) and by Martin Fowler, is a small **immutable** type defined entirely by its values. Two `Money(10, "GBP")` objects are *equal*, even though they're different objects, and neither can be changed. Value objects cure *primitive obsession*: passing amounts around as floats and currencies as strings, so nothing stops you adding pounds to yen. They **validate on construction**, so an invalid email address or a negative quantity can't exist at all. A **Specification** (Evans and Fowler) turns a business rule into an object with one method, `is_satisfied_by(candidate)`, plus `and`, `or` and `not` combinators. Rules become reusable, testable values that can be combined, named, and even translated into a database query.

**Value Object and Null Object — money that can't be misused, and a do-nothing discount**

```python
from __future__ import annotations

from dataclasses import dataclass
from decimal import ROUND_HALF_EVEN, Decimal
from typing import Protocol

@dataclass(frozen=True)  # immutable; __eq__ and __hash__ compare by value
class Money:
    amount: Decimal
    currency: str

    def __post_init__(self) -> None:  # self-validating: invalid Money can't exist
        if len(self.currency) != 3 or not self.currency.isupper():
            raise ValueError(f"bad currency {self.currency!r}")
        object.__setattr__(self, "amount", Decimal(self.amount).quantize(Decimal("0.01"), ROUND_HALF_EVEN))

    def __add__(self, other: Money) -> Money:
        self._same_currency(other)
        return Money(self.amount + other.amount, self.currency)

    def __sub__(self, other: Money) -> Money:
        self._same_currency(other)
        return Money(self.amount - other.amount, self.currency)

    def times(self, factor: Decimal | int) -> Money:
        return Money(self.amount * Decimal(factor), self.currency)

    def _same_currency(self, other: Money) -> None:
        if other.currency != self.currency:
            raise ValueError(f"can't combine {self.currency} and {other.currency}")

class Discount(Protocol):
    def apply(self, price: Money) -> Money: ...

@dataclass(frozen=True)
class PercentOff:
    percent: int

    def apply(self, price: Money) -> Money:
        return price - price.times(Decimal(self.percent) / 100)

class NoDiscount:  # Null Object: a real Discount that does nothing
    def apply(self, price: Money) -> Money:
        return price

def checkout_total(price: Money, discount: Discount = NoDiscount()) -> Money:
    return discount.apply(price)  # no "if discount is not None" anywhere

assert Money(Decimal("10"), "GBP") == Money(Decimal("10.00"), "GBP")  # equal by value
print(checkout_total(Money(Decimal("80"), "GBP"), PercentOff(25)))     # Money(amount=Decimal('60.00'), currency='GBP')
print(checkout_total(Money(Decimal("80"), "GBP")))                     # unchanged
```

```typescript
export class Money {
  // Immutable; stored as integer minor units, so there are no float rounding errors.
  private constructor(readonly minor: number, readonly currency: string) {
    Object.freeze(this);
  }

  static of(amount: string, currency: string): Money {
    // Self-validating: invalid Money can't exist.
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error(`bad currency ${currency}`);
    if (!/^-?\d+(\.\d{1,2})?$/.test(amount)) throw new Error(`bad amount ${amount}`);
    const [whole, frac = ""] = amount.split(".");
    const sign = whole.startsWith("-") ? -1 : 1;
    return new Money(Number(whole) * 100 + sign * Number(frac.padEnd(2, "0")), currency);
  }

  plus(other: Money): Money {
    this.sameCurrency(other);
    return new Money(this.minor + other.minor, this.currency);
  }

  minus(other: Money): Money {
    this.sameCurrency(other);
    return new Money(this.minor - other.minor, this.currency);
  }

  percent(p: number): Money {
    return new Money(Math.round((this.minor * p) / 100), this.currency);
  }

  equals(other: Money): boolean {
    // TypeScript has no operator overloading: === compares identity, so values need equals().
    return this.minor === other.minor && this.currency === other.currency;
  }

  toString(): string {
    return `${(this.minor / 100).toFixed(2)} ${this.currency}`;
  }

  private sameCurrency(other: Money): void {
    if (other.currency !== this.currency) throw new Error(`can't combine ${this.currency} and ${other.currency}`);
  }
}

interface Discount {
  apply(price: Money): Money;
}

const percentOff = (p: number): Discount => ({ apply: (price) => price.minus(price.percent(p)) });
const noDiscount: Discount = { apply: (price) => price }; // Null Object: a real Discount that does nothing

const checkoutTotal = (price: Money, discount: Discount = noDiscount) => discount.apply(price); // no null checks

console.assert(Money.of("10", "GBP").equals(Money.of("10.00", "GBP"))); // equal by value
console.log(String(checkoutTotal(Money.of("80", "GBP"), percentOff(25)))); // 60.00 GBP
console.log(String(checkoutTotal(Money.of("80", "GBP")))); // 80.00 GBP
```

> **Interactive animation:** `null-object-money` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **`is not None` checks before every call?** Pass an object that does nothing instead.
2. **The same value checked and cleaned in many places?** Make an immutable value object that does it in the constructor.
3. **Business rules that combine and change?** Write each as a specification and join them with `and`, `or` and `not`.
4. **Does `None` hide a failure?** Return it only for "not found", and raise when something broke.

- **Strength — Null Object removes defensive clutter.** One do-nothing implementation replaces dozens of `None` checks, and the "nothing" case becomes explicit and testable.
- **Strength — Value Objects make bad states unrepresentable.** Currency mismatches and invalid emails fail at construction, once, instead of everywhere they're used.
- **Weakness — Null Objects can hide real problems.** A missing configuration that silently becomes a no-op logger means you find out about it during an incident.
- **Weakness — value objects cost some ceremony.** Every boundary, such as JSON, the database or forms, needs conversion code to and from the primitive form.

<a id="32-1-choosing-how-to-say-nothing-here"></a>

#### Choosing how to say "nothing here"

Every codebase has to express a missing value. There are four honest ways, and each one tells the caller something different:

1. **Raise an error** when absence is a bug. Example: `get_order(id)` for an ID that must exist.
2. **Return `None` or `undefined`** when absence is normal and the caller must decide. Example: `find_user_by_email()`.
3. **Return a Null Object** when absence is normal and *doing nothing is always right*. Example: `NoDiscount`.
4. **Return an empty collection** when the answer is a list. Never return `None` instead of `[]`, because every caller will loop over it.

> **Diagram:** `nothing-here-choice` — "Nothing Here" Has Four Honest Answers — Pick by What Absence Means. bug → raise; caller decides → `None`; doing nothing is right → Null Object; list → `[]`.

> **Warning**
>
> **A Null Object is right only when "do nothing" is genuinely correct.** `NoDiscount` is fine, because no discount is a legitimate business case. A `NullPaymentGateway` returned when configuration is missing isn't: every checkout would "succeed" without charging anyone. If absence is an *error*, fail loudly at startup. If absence is a *valid choice*, model it as a Null Object. If the caller needs to *know* whether something was there, return an explicit optional value (`None`, `undefined`, a `Result`) and let the type checker force the check.

### Questions

1. Model changing promotion rules so they combine and test alone

A promotion applies to customers who are new or in the gold loyalty tier, and who are not in a sanctioned country. Marketing changes these rules every month. Model them so the rules can be combined, reused and tested on their own.

#### 1. Composable Specifications **Rules read like logic**

Each condition is a **Specification**: an object with `is_satisfied_by(customer)`. `IsNew`, `TierAtLeast("gold")` and `CountryIn(sanctioned)` are small, separately testable classes. Combinators *compose* them, so the promotion rule is literally `(IsNew() | TierAtLeast("gold")) & ~CountryIn(SANCTIONED)`. In Python, overload `&`, `|` and `~`, the operators `pandas` and SQLAlchemy also use for combining conditions. TypeScript has no operator overloading, so use `.and()`, `.or()` and `.not()` methods. Marketing's monthly change becomes a new combination of existing specifications. Each spec can also produce a description of itself, which is useful for "why wasn't I eligible?" messages and for logs.

```python
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta

@dataclass(frozen=True)
class Customer:
    joined: date
    tier: str
    country: str

class Spec:
    def is_satisfied_by(self, c: Customer) -> bool:
        raise NotImplementedError

    def __and__(self, other: Spec) -> Spec:
        return AllOf(self, other)

    def __or__(self, other: Spec) -> Spec:
        return AnyOf(self, other)

    def __invert__(self) -> Spec:
        return Not(self)

@dataclass(frozen=True)
class AllOf(Spec):
    a: Spec
    b: Spec

    def is_satisfied_by(self, c: Customer) -> bool:
        return self.a.is_satisfied_by(c) and self.b.is_satisfied_by(c)

@dataclass(frozen=True)
class AnyOf(Spec):
    a: Spec
    b: Spec

    def is_satisfied_by(self, c: Customer) -> bool:
        return self.a.is_satisfied_by(c) or self.b.is_satisfied_by(c)

@dataclass(frozen=True)
class Not(Spec):
    inner: Spec

    def is_satisfied_by(self, c: Customer) -> bool:
        return not self.inner.is_satisfied_by(c)

@dataclass(frozen=True)
class IsNew(Spec):
    days: int = 30

    def is_satisfied_by(self, c: Customer) -> bool:
        return date.today() - c.joined <= timedelta(days=self.days)

@dataclass(frozen=True)
class TierAtLeast(Spec):
    tier: str
    ORDER = ("basic", "silver", "gold", "platinum")

    def is_satisfied_by(self, c: Customer) -> bool:
        return self.ORDER.index(c.tier) >= self.ORDER.index(self.tier)

@dataclass(frozen=True)
class CountryIn(Spec):
    countries: frozenset[str]

    def is_satisfied_by(self, c: Customer) -> bool:
        return c.country in self.countries

SANCTIONED = frozenset({"XX", "YY"})
eligible = (IsNew() | TierAtLeast("gold")) & ~CountryIn(SANCTIONED)

print(eligible.is_satisfied_by(Customer(date(2019, 5, 1), "platinum", "GB")))  # True: gold or above
print(eligible.is_satisfied_by(Customer(date.today(), "basic", "XX")))         # False: sanctioned
```

```typescript
interface Customer {
  joined: Date;
  tier: "basic" | "silver" | "gold" | "platinum";
  country: string;
}

export class Spec {
  constructor(readonly test: (c: Customer) => boolean, readonly describe: string) {}

  isSatisfiedBy(c: Customer): boolean {
    return this.test(c);
  }
  and(other: Spec): Spec {
    return new Spec((c) => this.test(c) && other.test(c), `(${this.describe} and ${other.describe})`);
  }
  or(other: Spec): Spec {
    return new Spec((c) => this.test(c) || other.test(c), `(${this.describe} or ${other.describe})`);
  }
  not(): Spec {
    return new Spec((c) => !this.test(c), `not ${this.describe}`);
  }
}

const TIERS = ["basic", "silver", "gold", "platinum"] as const;
const isNew = (days = 30) => new Spec((c) => Date.now() - c.joined.getTime() <= days * 86_400_000, `joined in the last ${days} days`);
const tierAtLeast = (tier: Customer["tier"]) => new Spec((c) => TIERS.indexOf(c.tier) >= TIERS.indexOf(tier), `tier >= ${tier}`);
const countryIn = (countries: Set<string>) => new Spec((c) => countries.has(c.country), `country in ${[...countries].join("/")}`);

const SANCTIONED = new Set(["XX", "YY"]);
const eligible = isNew().or(tierAtLeast("gold")).and(countryIn(SANCTIONED).not());

console.log(eligible.describe); // ((joined in the last 30 days or tier >= gold) and not country in XX/YY)
console.log(eligible.isSatisfiedBy({ joined: new Date("2019-05-01"), tier: "platinum", country: "GB" })); // true
console.log(eligible.isSatisfiedBy({ joined: new Date(), tier: "basic", country: "XX" })); // false
```

2. Fix messy e-mail comparisons with a value object

Emails are compared in many places, sometimes in different upper and lower case, and sometimes with spaces. Fix it once with a value object, and use it as a key.

#### 1. Clean Once in the Constructor **Always normalised**

Put the cleaning and the check into the **constructor** of a small type. From then on, every `Email` in the program is valid and normalised, so nobody has to clean it again. In Python a frozen dataclass also gives you equality and hashing by value, so it works as a dictionary key. JavaScript compares objects by **identity**, so two equal `Email` objects are two different `Map` keys. The usual answer is to use the string `email.value` as the key.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Email:
    value: str

    def __post_init__(self) -> None:
        clean = self.value.strip().lower()
        if clean.count("@") != 1 or clean.startswith("@") or clean.endswith("@"):
            raise ValueError(f"not an email address: {self.value!r}")
        object.__setattr__(self, "value", clean)  # the way to set a frozen field

visits = {Email("mia@example.com"): 3}
print(visits[Email("  Mia@Example.com ")])  # 3
try:
    Email("mia.example.com")
except ValueError as err:
    print(err)  # not an email address: 'mia.example.com'
```

```typescript
class Email {
  readonly value: string;

  constructor(raw: string) {
    this.value = raw.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+$/.test(this.value)) throw new Error(`not an email address: "${raw}"`);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}

const a = new Email("mia@example.com");
const b = new Email("  Mia@Example.com ");
console.log(a === b, a.equals(b)); // false true

const byObject = new Map([[a, 3]]);
const byValue = new Map([[a.value, 3]]);
console.log(byObject.get(b), byValue.get(b.value)); // undefined 3
```

> **Interactive animation:** `q-32-email-value`

3. `null` means both "not found" and "database down". Fix it

A function returns `null` for "user not found" and also `null` for "database down". What is wrong, and what should it return?

#### 1. Separate Absence From Failure **Raise on failure**

Two different facts were squeezed into one value. The caller will show "no such user" while the database is on fire. They need different treatment, so make them different: **not found** is a normal answer, so return `None` or `undefined`. **Database down** is a failure, so raise an error. The test for any return value is: "can the caller do the right thing with only this information?" If the answer is no, the type is hiding something.

<a id="33-repository-and-unit-of-work"></a>

## 33. Repository & Unit of Work

### Theory

- **A repository looks like** `an in-memory collection` <!-- great -->
- **One repository per** `aggregate, not per table` <!-- ok -->
- **A unit of work commits** `every change in one transaction` <!-- great -->
- **ORM sessions already are** `units of work` <!-- ok -->

Two patterns from Martin Fowler's *Patterns of Enterprise Application Architecture* (2002), both central to Domain-Driven Design. A **Repository** *mediates between the domain and data-mapping layers using a collection-like interface for accessing domain objects*. Domain code calls `orders.get(order_id)` and `orders.add(order)` as if the orders lived in memory. Whether they come from Postgres, DynamoDB or a dictionary in a test is the repository's business. Its query methods speak the domain's language, like `overdue_since(date)`, rather than exposing SQL or a query builder. It's dependency inversion (section 18) applied to persistence. The domain owns the repository *interface*, and infrastructure implements it.

A **Unit of Work** *maintains a list of objects affected by a business transaction and coordinates the writing out of changes*. A use case may load three objects, change two and create one. The unit of work tracks them as *new*, *dirty* or *removed*, and on `commit()` writes everything in **one database transaction**, in a safe order (inserts before the rows that reference them). If anything fails, nothing is written. It usually includes an **Identity Map**: within one unit of work, loading the same row twice returns the *same* object, so two copies can't disagree. SQLAlchemy's `Session` and Entity Framework's `DbContext` are both units of work with an identity map. Percival and Gregory's *Architecture Patterns with Python* builds both patterns from scratch and is a good next step.

> **Interactive animation:** `unit-of-work` — rendered by the page script in the HTML version.

**Repository and Unit of Work — a domain-owned interface with two implementations**

```python
from __future__ import annotations

import sqlite3
from dataclasses import dataclass
from typing import Protocol

@dataclass
class Account:  # a domain object: knows nothing about storage
    id: str
    balance: int

    def withdraw(self, amount: int) -> None:
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

    def deposit(self, amount: int) -> None:
        self.balance += amount

class AccountRepository(Protocol):  # owned by the domain
    def get(self, account_id: str) -> Account: ...
    def add(self, account: Account) -> None: ...

class SqliteAccountRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn
        self._identity_map: dict[str, Account] = {}  # one object per row, per unit of work
        self.seen: set[str] = set()

    def get(self, account_id: str) -> Account:
        if account_id not in self._identity_map:
            row = self._conn.execute("select id, balance from accounts where id = ?", (account_id,)).fetchone()
            if row is None:
                raise KeyError(account_id)
            self._identity_map[account_id] = Account(*row)
        self.seen.add(account_id)
        return self._identity_map[account_id]

    def add(self, account: Account) -> None:
        self._identity_map[account.id] = account
        self.seen.add(account.id)

    def flush(self) -> None:  # write every tracked object (a real UoW would track only dirty ones)
        for account in self._identity_map.values():
            self._conn.execute(
                "insert into accounts (id, balance) values (?, ?) on conflict(id) do update set balance = excluded.balance",
                (account.id, account.balance),
            )

class UnitOfWork:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def __enter__(self) -> UnitOfWork:
        self.accounts = SqliteAccountRepository(self._conn)
        return self

    def commit(self) -> None:
        self.accounts.flush()
        self._conn.commit()  # everything, or...

    def __exit__(self, exc_type, exc, tb) -> None:
        self._conn.rollback()  # ...nothing: anything not committed is discarded

def transfer(uow: UnitOfWork, source: str, target: str, amount: int) -> None:  # a use case
    with uow:
        uow.accounts.get(source).withdraw(amount)
        uow.accounts.get(target).deposit(amount)
        uow.commit()  # both balances change together, or neither does

conn = sqlite3.connect(":memory:")
conn.execute("create table accounts (id text primary key, balance integer not null)")
conn.executemany("insert into accounts values (?, ?)", [("a", 100), ("b", 0)])
conn.commit()
transfer(UnitOfWork(conn), "a", "b", 30)
print(conn.execute("select * from accounts order by id").fetchall())  # [('a', 70), ('b', 30)]
```

```typescript
export class Account {
  // A domain object: knows nothing about storage.
  constructor(readonly id: string, public balance: number) {}
  withdraw(amount: number) {
    if (amount > this.balance) throw new Error("insufficient funds");
    this.balance -= amount;
  }
  deposit(amount: number) {
    this.balance += amount;
  }
}

export interface AccountRepository {
  // Owned by the domain.
  get(id: string): Promise<Account>;
  add(account: Account): void;
}

export interface UnitOfWork {
  readonly accounts: AccountRepository;
  commit(): Promise<void>;
}

// An in-memory unit of work: the same contract, for tests and local runs.
export class InMemoryUnitOfWork implements UnitOfWork {
  private readonly pending = new Map<string, Account>(); // identity map for this unit of work
  committed = false;

  constructor(private readonly store: Map<string, { id: string; balance: number }>) {}

  readonly accounts: AccountRepository = {
    get: async (id) => {
      if (!this.pending.has(id)) {
        const row = this.store.get(id);
        if (!row) throw new Error(`no account ${id}`);
        this.pending.set(id, new Account(row.id, row.balance));
      }
      return this.pending.get(id)!;
    },
    add: (account) => void this.pending.set(account.id, account),
  };

  async commit(): Promise<void> {
    for (const a of this.pending.values()) this.store.set(a.id, { id: a.id, balance: a.balance });
    this.committed = true; // nothing reaches the store until here
  }
}

export async function transfer(uow: UnitOfWork, source: string, target: string, amount: number): Promise<void> {
  (await uow.accounts.get(source)).withdraw(amount);
  (await uow.accounts.get(target)).deposit(amount);
  await uow.commit(); // both balances change together, or neither does
}

const store = new Map([["a", { id: "a", balance: 100 }], ["b", { id: "b", balance: 0 }]]);
await transfer(new InMemoryUnitOfWork(store), "a", "b", 30);
console.log([...store.values()]); // [{ id: 'a', balance: 70 }, { id: 'b', balance: 30 }]
```

#### When to Use It & How to Approach Problems with It

1. **Domain code full of queries?** Give it a collection-like interface with methods in business words.
2. **Several writes must succeed together?** Commit them in one unit of work. Your ORM session may already be one.
3. **Two users edit the same row?** Check a version on save, so the second write cannot silently erase the first.
4. **Making one repository per table?** Make one per aggregate instead. An identity map keeps one object per row.

- **Strength — the domain is free of persistence.** Business rules are tested with an in-memory repository in milliseconds, with no database.
- **Strength — consistency per use case.** A unit of work makes "all or nothing" the default, rather than something each handler has to remember.
- **Weakness — another layer over the ORM.** If you already use an ORM session well, a hand-written repository and unit of work can be pure duplication.
- **Weakness — query needs leak.** Reports and search screens want flexible queries that don't fit a collection-like interface. Let them use a separate, read-only query path.

<a id="33-1-structure-of-a-repository"></a>

#### Structure of a repository

> **Structure diagram:** `repository` — The use case and the interface belong to the domain. Both implementations point up at the interface. *(Drawn by the page script in the HTML version. A green outline marks the part you add or swap.)*

The arrow to look at is the one from the bottom right. `SqlOrders` points **up** at an interface that belongs to the domain. The domain never points down at the database.

<a id="33-2-the-outbox-commit-the-data-and-the-event-together"></a>

#### The outbox: commit the data and the event together

Saving an order and publishing "order placed" are two systems: a database and a message broker. No transaction covers both. If you publish first and the commit fails, other services act on an order that doesn't exist. If you commit first and the process crashes before publishing, nobody ever hears about the order.

The **transactional outbox** solves this with one table:

1. In the *same* database transaction, save the order **and** insert the event into an `outbox` table. Both happen, or neither does.
2. A separate **relay** reads unsent rows, publishes them, and marks them as sent.
3. If the relay crashes after publishing but before marking, it sends the event again. So delivery is **at least once**, and consumers must ignore repeats (section 13).

> **Diagram:** `outbox-crash-gap` — Save the Order and the Event in One Transaction. publish first or commit first leaves a gap → order and outbox row in one transaction → relay publishes and marks sent.

> **Interactive animation:** `outbox-flow` — rendered by the page script in the HTML version.

**An outbox with a real transaction**

```python
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE orders (id TEXT PRIMARY KEY, total_cents INTEGER);
    CREATE TABLE outbox (id INTEGER PRIMARY KEY, event TEXT, body TEXT, sent INTEGER DEFAULT 0);
""")

def place_order(order_id: str, total_cents: int) -> None:
    with db:  # one transaction: both rows are written, or neither
        db.execute("INSERT INTO orders VALUES (?, ?)", (order_id, total_cents))
        body = json.dumps({"order_id": order_id, "total_cents": total_cents})
        db.execute("INSERT INTO outbox (event, body) VALUES (?, ?)", ("order_placed", body))

def relay(publish) -> int:
    rows = db.execute("SELECT id, event, body FROM outbox WHERE sent = 0 ORDER BY id").fetchall()
    for row_id, event, body in rows:
        publish(event, json.loads(body))  # a crash after this line means: sent twice
        with db:
            db.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (row_id,))
    return len(rows)

place_order("A-1", 4200)
try:
    place_order("A-1", 9900)  # duplicate id: the whole transaction rolls back
except sqlite3.IntegrityError as err:
    print(err)  # UNIQUE constraint failed: orders.id

print(relay(lambda event, body: print(event, body["order_id"])))
# order_placed A-1
# 1
print(relay(print))  # 0
```

```typescript
interface OutboxRow {
  id: number;
  event: string;
  orderId: string;
  sent: boolean;
}

// A stand-in for a database with transactions: all changes, or none.
class Db {
  orders = new Map<string, number>();
  outbox: OutboxRow[] = [];

  transaction(work: (tx: Db) => void): void {
    const tx = new Db();
    tx.orders = new Map(this.orders);
    tx.outbox = [...this.outbox];
    work(tx); // if this throws, the copies are simply dropped
    this.orders = tx.orders;
    this.outbox = tx.outbox;
  }
}

const db = new Db();

function placeOrder(orderId: string, totalCents: number): void {
  db.transaction((tx) => {
    tx.outbox.push({ id: tx.outbox.length + 1, event: "order_placed", orderId, sent: false });
    if (tx.orders.has(orderId)) throw new Error(`duplicate order ${orderId}`);
    tx.orders.set(orderId, totalCents);
  });
}

async function relay(publish: (row: OutboxRow) => Promise<void>): Promise<number> {
  const unsent = db.outbox.filter((row) => !row.sent);
  for (const row of unsent) {
    await publish(row); // a crash after this line means: sent twice
    row.sent = true;
  }
  return unsent.length;
}

placeOrder("A-1", 4200);
try {
  placeOrder("A-1", 9900); // the event of the failed order disappears with it
} catch (err) {
  console.log((err as Error).message); // duplicate order A-1
}
console.log(await relay(async (row) => console.log(row.event, row.orderId)));
// order_placed A-1
// 1
console.log(await relay(async () => {})); // 0
```

> **Tip**
>
> **If you use an ORM, you already have a unit of work.** SQLAlchemy's `Session` and Entity Framework's `DbContext` track changed objects and commit them together. Django's `transaction.atomic()` and Prisma's `$transaction` give you the all-or-nothing part, but you save each object yourself. Wrapping them in your own repository is worth it when you need the **seam**, for fast in-memory tests of business rules or for keeping ORM types out of the domain. Don't add it by reflex. A thin repository over a good ORM is fine. A thick one that re-implements the ORM is a maintenance burden.

### Questions

1. Is one generic `Repository[T]` for every table a good idea?

A teammate proposes a generic `Repository[T]` with `find(predicate)`, `find_all()`, `save(entity)` and `delete(entity)` for every table. Is that a good idea?

#### 1. Intention-Revealing Repository **Usually not**

Usually not. A generic repository looks reusable, but it gives up what makes the pattern worthwhile. First, `find(predicate)` either **leaks the query language**, so callers pass SQL fragments or ORM expressions and are coupled to the database again, or it loads everything and filters in memory, which works in tests and collapses in production. Second, "one per table" ignores **aggregates**. An `Order` and its `OrderLine`s should be loaded and saved as one unit, with one repository, so their invariants hold. Third, it exposes operations the domain shouldn't use, like deleting an order that has shipped. Prefer **one repository per aggregate**, with **intention-revealing methods** named in the domain's language. Sharing *implementation* code between repositories behind the scenes is fine. Sharing a generic *interface* isn't.

```python
from datetime import date
from typing import Callable, Protocol, TypeVar

T = TypeVar("T")

# Leaky: callers decide how to query, and every table looks the same.
class GenericRepository(Protocol[T]):
    def find(self, predicate: Callable[[T], bool]) -> list[T]: ...  # loads everything, or leaks SQL
    def save(self, entity: T) -> None: ...
    def delete(self, entity: T) -> None: ...  # even for orders that already shipped?

# Intention-revealing: one per aggregate, named in the domain's language.
class OrderRepository(Protocol):
    def get(self, order_id: str) -> "Order": ...  # loads the order WITH its lines
    def add(self, order: "Order") -> None: ...
    def unpaid_since(self, day: date) -> list["Order"]: ...  # implemented with an indexed query
    def for_customer(self, customer_id: str, limit: int = 20) -> list["Order"]: ...
    # no delete(): orders are cancelled through the domain, never removed
```

```typescript
// Leaky: callers decide how to query, and every table looks the same.
interface GenericRepository<T> {
  find(predicate: (entity: T) => boolean): Promise<T[]>; // loads everything, or leaks SQL
  save(entity: T): Promise<void>;
  delete(entity: T): Promise<void>; // even for orders that already shipped?
}

interface Order {
  id: string;
  customerId: string;
  lines: { sku: string; qty: number }[];
}

// Intention-revealing: one per aggregate, named in the domain's language.
interface OrderRepository {
  get(orderId: string): Promise<Order>; // loads the order WITH its lines
  add(order: Order): Promise<void>;
  unpaidSince(day: Date): Promise<Order[]>; // implemented with an indexed query
  forCustomer(customerId: string, limit?: number): Promise<Order[]>;
  // no delete(): orders are cancelled through the domain, never removed
}
```

2. Stop a second save from silently erasing the first

Two support agents open the same order. Both change it and both save. The second save silently erases the first. How does a repository prevent that?

#### 1. Optimistic Locking **No lost updates**

This is a **lost update**. The usual cure is **optimistic locking**. Each row has a version number. The repository remembers the version it loaded, and the save says "update this row *only if* the version is still the same". If no row was changed, someone else was faster, and the repository raises an error. The user then sees the new state and decides again. It's called optimistic because nobody waits for a lock. You check at the end, which works well when conflicts are rare.

```python
import sqlite3
from dataclasses import dataclass, replace

class StaleOrder(Exception):
    pass

@dataclass(frozen=True)
class Order:
    id: str
    note: str
    version: int

class OrderRepository:
    def __init__(self, db: sqlite3.Connection) -> None:
        self._db = db

    def get(self, order_id: str) -> Order:
        row = self._db.execute("SELECT id, note, version FROM orders WHERE id = ?", (order_id,)).fetchone()
        return Order(*row)

    def save(self, order: Order) -> None:
        cursor = self._db.execute(
            "UPDATE orders SET note = ?, version = version + 1 WHERE id = ? AND version = ?",
            (order.note, order.id, order.version),
        )
        if cursor.rowcount == 0:  # the version moved on since we loaded it
            raise StaleOrder(f"order {order.id} was changed by someone else")

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (id TEXT, note TEXT, version INTEGER)")
db.execute("INSERT INTO orders VALUES ('A-1', '', 1)")
orders = OrderRepository(db)

mia, ben = orders.get("A-1"), orders.get("A-1")  # both load version 1
orders.save(replace(mia, note="call customer"))
try:
    orders.save(replace(ben, note="refund"))
except StaleOrder as err:
    print(err)              # order A-1 was changed by someone else
print(orders.get("A-1"))    # Order(id='A-1', note='call customer', version=2)
```

```typescript
interface Order {
  readonly id: string;
  readonly note: string;
  readonly version: number;
}

class StaleOrder extends Error {}

class OrderRepository {
  readonly #rows = new Map<string, Order>([["A-1", { id: "A-1", note: "", version: 1 }]]);

  get(id: string): Order {
    const row = this.#rows.get(id);
    if (!row) throw new Error(`no order ${id}`);
    return row;
  }

  // SQL: UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?
  save(order: Order): void {
    if (this.get(order.id).version !== order.version) {
      throw new StaleOrder(`order ${order.id} was changed by someone else`);
    }
    this.#rows.set(order.id, { ...order, version: order.version + 1 });
  }
}

const orders = new OrderRepository();
const mia = orders.get("A-1");
const ben = orders.get("A-1"); // both load version 1
orders.save({ ...mia, note: "call customer" });
try {
  orders.save({ ...ben, note: "refund" });
} catch (err) {
  console.log((err as Error).message); // order A-1 was changed by someone else
}
console.log(orders.get("A-1").note, orders.get("A-1").version); // call customer 2
```

> **Interactive animation:** `q-33-optimistic-lock`

3. You load one customer twice and change both. Which change wins?

Inside one request, you load the same customer twice and change both objects. Which change wins, and what does an identity map do about it?

#### 1. Identity Map per Request **One object per row**

Without an identity map you have **two objects for one row**. Whichever is saved last wins, and the other change disappears. An **identity map** is a dictionary inside the unit of work, keyed by type and ID. The second load finds the entry and returns the *same* object, so both changes land on it. It also saves a query, but correctness is the main point. Keep it scoped to one request. An identity map that lives longer turns into a cache with stale data.

<a id="34-functional-patterns"></a>

## 34. Functional Patterns: When Patterns Disappear

### Theory

- **Strategy, Command, Template Method** `become plain functions` <!-- great -->
- **Pipelines** `compose small functions` <!-- good -->
- **Errors as values** `Result types` <!-- ok -->
- **Architecture** `functional core, imperative shell` <!-- great -->

In languages with first-class functions, several GoF patterns shrink to a single language feature. This section unpacks the functional *techniques* that replace patterns, and the one architectural idea that matters most. Functions can be passed and returned, so **higher-order functions** replace Strategy, Template Method and Command. **Closures** capture configuration, which replaces small single-method classes. **Partial application** pre-fills arguments, which replaces simple factories. **Composition** builds a function from functions, which replaces Decorator for functions and Chain of Responsibility for pipelines. **Immutability** makes Prototype, Memento and defensive copying largely unnecessary.

The idea with the biggest effect on design is **functional core, imperative shell**, from Gary Bernhardt's 2012 talk *Boundaries*. Put the *decisions* in pure functions: data in, data out, no I/O, no clock, no randomness. Put the *effects* (reading the database, calling APIs, sending email) in a thin outer shell that gathers inputs, calls the core and carries out what it decided. The core can be tested with plain values, millions of cases a second, with no mocks. The shell is so simple that a few integration tests cover it. It's dependency inversion with the dependency removed altogether: the core doesn't call the database through an interface, it never calls it at all.

> **Diagram:** `functional-core-shell` — Decide in a Pure Core — Do the I/O in a Thin Shell Around It. shell reads `trialEnds = 1 Mar` and `today = 28 Feb` → pure `shouldRemind()` returns true → shell sends the email.

> **Analogy** ✂️
>
> **Picture it — a sewing pattern versus a shop-bought shirt**
>
> A sewing pattern tells you how to cut cloth into a shirt. If the shop already sells the shirt you want, you don't need the pattern. Knowing the pattern still tells you why the seams are where they are. First-class functions and closures are the shop-bought shirts, and knowing the GoF pattern helps you see what `sorted(key=...)` is quietly doing for you.

> **Interactive animation:** `pattern-to-function` — rendered by the page script in the HTML version.

**Functional building blocks — composition and errors as values**

```python
from __future__ import annotations

import re
from dataclasses import dataclass
from functools import partial, reduce
from typing import Callable, Generic, TypeVar

A = TypeVar("A")
E = TypeVar("E")

def pipe(*fns: Callable) -> Callable:
    """pipe(f, g, h)(x) == h(g(f(x))): left-to-right composition."""
    return lambda x: reduce(lambda acc, fn: fn(acc), fns, x)

@dataclass(frozen=True)
class Ok(Generic[A]):
    value: A

@dataclass(frozen=True)
class Err(Generic[E]):
    error: E

Result = Ok[A] | Err[E]

def parse_quantity(text: str) -> Result[int, str]:
    if not text.strip().isdigit():
        return Err(f"not a number: {text!r}")
    qty = int(text)
    return Ok(qty) if 1 <= qty <= 99 else Err(f"out of range: {qty}")

def describe(result: Result[int, str]) -> str:
    match result:  # the caller must handle both cases: errors are values, not surprises
        case Ok(qty):
            return f"{qty} item(s)"
        case Err(message):
            return f"rejected ({message})"

normalise = pipe(str.strip, str.lower, partial(re.sub, r"\s+", "-"))  # partial pre-fills pattern and replacement
print(normalise("  Summer Sale  "))                                     # summer-sale
print([describe(parse_quantity(t)) for t in ("3", "0", "abc")])         # ['3 item(s)', 'rejected (out of range: 0)', ...]
```

```typescript
export const pipe =
  <T>(...fns: Array<(x: T) => T>) =>
  (x: T): T =>
    fns.reduce((acc, fn) => fn(acc), x); // left-to-right composition

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export function parseQuantity(text: string): Result<number, string> {
  if (!/^\s*\d+\s*$/.test(text)) return err(`not a number: ${JSON.stringify(text)}`);
  const qty = Number(text);
  return qty >= 1 && qty <= 99 ? ok(qty) : err(`out of range: ${qty}`);
}

const describe = (r: Result<number, string>) => (r.ok ? `${r.value} item(s)` : `rejected (${r.error})`); // both cases handled

const replaceSpaces = (sep: string) => (s: string) => s.replaceAll(" ", sep); // a closure: a pre-filled function
const normalise = pipe<string>((s) => s.trim(), (s) => s.toLowerCase(), replaceSpaces("-"));
console.log(normalise("  Summer Sale  ")); // summer-sale
console.log(["3", "0", "abc"].map((t) => describe(parseQuantity(t)))); // ['3 item(s)', 'rejected (out of range: 0)', ...]
```

#### When to Use It & How to Approach Problems with It

1. **A class with one method and little state?** Pass a function or a closure instead.
2. **Logic tangled with I/O?** Move the decisions into pure functions and keep the reads and writes in a thin outer shell.
3. **Need several wrapping steps?** Compose functions into one pipeline.
4. **Several methods or changing state?** Keep the class. A closure would hide too much.

- **Strength — less structure for the same decoupling.** A function parameter is a seam, just as an interface is, with no extra types or classes.
- **Strength — pure cores are trivially testable.** No mocks, no setup, no clock: give it values and assert on values.
- **Weakness — composition can obscure intent.** A chain of twelve anonymous functions is harder to debug than three named steps. Name the stages.
- **Weakness — errors-as-values spread.** Once one function returns a `Result`, every caller must handle it. That's the point, but it's also friction where exceptions would be simpler.

> **Warning**
>
> **Point-free cleverness is the functional version of pattern-itis.** `compose(map(prop("total")), filter(complement(propEq("status", "void"))), sortBy(prop("date")))` is a puzzle to anyone who didn't write it, and its stack traces point at library internals. Functional style earns its place by making *data flow* obvious. A list comprehension or a short loop over named helper functions is often clearer than a combinator chain. The aim is code that's easy to change, not code with no loops in it.

### Questions

1. Restructure an untested 150-line renewal reminder job

A nightly job loads subscriptions, works out who needs a renewal reminder (7 days before renewal, unless they already got one, and never for cancelled plans), sends emails and records what it sent. It's one 150-line function full of database and email calls, and it has no tests. Restructure it.

#### 1. Functional Core, Imperative Shell **Rules testable as data**

Split it into **decide** and **do**. The *core* is a pure function: `reminders_due(subscriptions, already_sent, today) -> list[Reminder]`. Every business rule, including the 7-day window, the "already sent" check and the cancelled-plan exclusion, lives there and takes plain data, including `today`, so tests never need to fake a clock. The *shell* is a short function that loads subscriptions and the sent log from the database, calls the core, sends each reminder, and records it. Now the rules can be tested exhaustively with plain values, the shell is too simple to hide bugs, and a "dry run" mode is just calling the core and printing its output.

```python
from dataclasses import dataclass
from datetime import date, timedelta

@dataclass(frozen=True)
class Subscription:
    id: str
    email: str
    renews_on: date
    cancelled: bool

@dataclass(frozen=True)
class Reminder:
    subscription_id: str
    email: str
    renews_on: date

# --- the functional core: pure decisions, plain data in and out -----------------
def reminders_due(subs: list[Subscription], already_sent: set[str], today: date) -> list[Reminder]:
    window_end = today + timedelta(days=7)
    return [
        Reminder(s.id, s.email, s.renews_on)
        for s in subs
        if not s.cancelled and today <= s.renews_on <= window_end and s.id not in already_sent
    ]

# --- the imperative shell: gathers inputs, calls the core, performs effects -----
def run_nightly(db, mailer, today: date | None = None) -> int:
    today = today or date.today()
    reminders = reminders_due(db.load_subscriptions(), db.load_sent_ids(), today)
    for r in reminders:
        mailer.send(r.email, f"Your plan renews on {r.renews_on:%d %B}")
        db.record_sent(r.subscription_id)
    return len(reminders)

def test_core_without_mocks() -> None:
    today = date(2026, 3, 1)
    subs = [
        Subscription("s1", "a@x.io", date(2026, 3, 5), cancelled=False),   # due
        Subscription("s2", "b@x.io", date(2026, 3, 5), cancelled=True),    # cancelled
        Subscription("s3", "c@x.io", date(2026, 3, 20), cancelled=False),  # too early
        Subscription("s4", "d@x.io", date(2026, 3, 2), cancelled=False),  # already sent
    ]
    assert [r.subscription_id for r in reminders_due(subs, {"s4"}, today)] == ["s1"]
```

```typescript
interface Subscription {
  id: string;
  email: string;
  renewsOn: string; // ISO date
  cancelled: boolean;
}
interface Reminder {
  subscriptionId: string;
  email: string;
  renewsOn: string;
}

const addDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);

// --- the functional core: pure decisions, plain data in and out -------------
export function remindersDue(subs: Subscription[], alreadySent: Set<string>, today: string): Reminder[] {
  const windowEnd = addDays(today, 7);
  return subs
    .filter((s) => !s.cancelled && s.renewsOn >= today && s.renewsOn <= windowEnd && !alreadySent.has(s.id))
    .map((s) => ({ subscriptionId: s.id, email: s.email, renewsOn: s.renewsOn }));
}

// --- the imperative shell: gathers inputs, calls the core, performs effects --
interface Db {
  loadSubscriptions(): Promise<Subscription[]>;
  loadSentIds(): Promise<Set<string>>;
  recordSent(id: string): Promise<void>;
}
interface Mailer {
  send(to: string, text: string): Promise<void>;
}

export async function runNightly(db: Db, mailer: Mailer, today = new Date().toISOString().slice(0, 10)): Promise<number> {
  const reminders = remindersDue(await db.loadSubscriptions(), await db.loadSentIds(), today);
  for (const r of reminders) {
    await mailer.send(r.email, `Your plan renews on ${r.renewsOn}`);
    await db.recordSent(r.subscriptionId);
  }
  return reminders.length;
}

test("core without mocks", () => {
  const subs: Subscription[] = [
    { id: "s1", email: "a@x.io", renewsOn: "2026-03-05", cancelled: false }, // due
    { id: "s2", email: "b@x.io", renewsOn: "2026-03-05", cancelled: true }, // cancelled
    { id: "s3", email: "c@x.io", renewsOn: "2026-03-20", cancelled: false }, // too early
    { id: "s4", email: "d@x.io", renewsOn: "2026-03-02", cancelled: false }, // already sent
  ];
  expect(remindersDue(subs, new Set(["s4"]), "2026-03-01").map((r) => r.subscriptionId)).toEqual(["s1"]);
});
```

2. Build a middleware stack with one line of `reduce`

Middleware, decorators and pipelines are all "wrap a function in a function". Build a middleware stack with one line of `reduce`.

#### 1. Compose the Middleware **No classes needed**

A middleware takes the next handler and returns a new handler: `(next) => (request) => response`. Stacking them is function composition. Start with the real handler and wrap it with each middleware, from last to first, so that the first in the list ends up on the outside. No classes and no registration are needed, and the list itself documents the order.

```python
from collections.abc import Callable
from functools import reduce

Handler = Callable[[dict], str]
Middleware = Callable[[Handler], Handler]

def logged(next_: Handler) -> Handler:
    def handle(request: dict) -> str:
        response = next_(request)
        print(request["path"], "->", response)
        return response
    return handle

def require_user(next_: Handler) -> Handler:
    return lambda request: next_(request) if request.get("user") else "401"

def build(handler: Handler, stack: list[Middleware]) -> Handler:
    return reduce(lambda inner, wrap: wrap(inner), reversed(stack), handler)

app = build(lambda request: f"hello {request['user']}", [logged, require_user])
app({"path": "/", "user": "Mia"})  # / -> hello Mia
app({"path": "/admin"})            # /admin -> 401
```

```typescript
interface Req {
  path: string;
  user?: string;
}
type Handler = (request: Req) => string;
type Middleware = (next: Handler) => Handler;

const logged: Middleware = (next) => (request) => {
  const response = next(request);
  console.log(request.path, "->", response);
  return response;
};

const requireUser: Middleware = (next) => (request) => (request.user ? next(request) : "401");

const build = (handler: Handler, stack: Middleware[]): Handler =>
  stack.reduceRight((inner, wrap) => wrap(inner), handler);

const app = build((request) => `hello ${request.user}`, [logged, requireUser]);
app({ path: "/", user: "Mia" }); // / -> hello Mia
app({ path: "/admin" }); // /admin -> 401
```

> **Interactive animation:** `q-34-middleware`

3. A closure can replace a one-method class. When should you keep the class?

#### 1. Keep Classes for More **Otherwise use a closure**

Keep the class when at least one of these is true:

1. It has **more than one operation** on the same data, such as `execute` and `undo`.
2. Other code needs to **see its data**, for logging, comparing or saving it.
3. It has a **name worth finding**. `PercentageDiscount` shows up in a search; an anonymous function doesn't.
4. It must be **sent somewhere else**. A closure can't be turned into JSON, and Python can't pickle a lambda.

Otherwise prefer the function. Both languages also offer a middle way: a small frozen dataclass, or a plain object, passed to ordinary functions.

<a id="35-anti-patterns"></a>

## 35. Anti-Patterns & Over-Engineering

### Theory

- **The rule of three** `abstract on the third repetition` <!-- good -->
- **YAGNI** `you aren't gonna need it` <!-- ok -->
- **Most common anti-pattern** `the god object` <!-- bad -->
- **Cheapest fix available** `delete the abstraction` <!-- great -->

An **anti-pattern** is a common response to a recurring problem that *looks* like a solution but makes things worse. The term was popularised by the 1998 book *AntiPatterns*. Patterns fail in two opposite directions. **Under-design** means one class doing everything, globals everywhere, and copy-paste instead of abstraction. **Over-design** means interfaces with one implementation, factories that build one thing, and three layers of indirection around a function call. Over-design is the one that experienced developers fall into, because every individual abstraction looks responsible. The result is code where finding the line that actually *does* something takes six "go to definition" jumps.

Two heuristics keep you between the extremes. **YAGNI**, "you aren't gonna need it" from Extreme Programming, says don't build for requirements you only imagine. Add the seam when the second case actually arrives. The **rule of three**, which Martin Fowler credits to Don Roberts in *Refactoring*, says the first time you write something, just write it. The second time, you can duplicate it, wincing. The third time, extract the abstraction, because by then you know which parts really vary.

> **Diagram:** `rule-of-three` — Extract the Abstraction on the Third Case, Not the First. CSV: write it → JSON: duplicate it → XML: extract an `Exporter`.

1. **God object** — *Symptom:* one class that everything imports and every change touches; *Fix:* split by responsibility or actor (section 17)
2. **Singleton abuse** — *Symptom:* `get_instance()` calls everywhere, tests depend on run order; *Fix:* dependency injection, composition root (section 5)
3. **Service locator** — *Symptom:* dependencies fetched from a container inside methods; *Fix:* constructor injection
4. **Anemic domain model** — *Symptom:* data-only classes plus "service" classes holding every rule; *Fix:* move behaviour next to the data it protects
5. **Speculative generality** — *Symptom:* interfaces, factories and hooks for cases that don't exist; *Fix:* inline them; add the seam when the second case arrives
6. **Poltergeist** — *Symptom:* a class that only passes calls on to another and holds nothing; *Fix:* delete it; call the real object
7. **Yo-yo problem** — *Symptom:* understanding a method means bouncing through 6 levels of inheritance; *Fix:* flatten the hierarchy; prefer composition (section 3)
8. **Golden hammer** — *Symptom:* the team's favourite pattern applied to every problem; *Fix:* choose by the problem's axis of change, not by habit
9. **Lava flow** — *Symptom:* dead code and half-finished abstractions nobody dares remove; *Fix:* delete with tests as the safety net (section 36)
10. **Pattern-itis** — *Symptom:* `AbstractPaymentStrategyFactoryProvider`; *Fix:* name things after the domain, not the pattern stack

**Speculative generality — and the code the requirement actually needed**

```python
from abc import ABC, abstractmethod

# Before: four types, one factory and a provider, to send one kind of email.
class NotificationStrategy(ABC):
    @abstractmethod
    def send(self, user, message: str) -> None: ...

class EmailNotificationStrategy(NotificationStrategy):
    def __init__(self, smtp) -> None:
        self._smtp = smtp

    def send(self, user, message: str) -> None:
        self._smtp.send(user.email, message)

class NotificationStrategyFactory:
    def __init__(self, smtp) -> None:
        self._smtp = smtp

    def create(self, kind: str) -> NotificationStrategy:
        if kind == "email":
            return EmailNotificationStrategy(self._smtp)
        raise ValueError(kind)  # the only other kind that has ever existed

class NotificationStrategyFactoryProvider:
    factory: NotificationStrategyFactory | None = None

    @classmethod
    def get(cls) -> NotificationStrategyFactory:
        assert cls.factory is not None, "provider not configured"
        return cls.factory

# NotificationStrategyFactoryProvider.get().create("email").send(user, "Welcome!")

# After: what the requirement actually asks for today.
def send_welcome(smtp, user) -> None:
    smtp.send(user.email, "Welcome!")

# When SMS genuinely arrives, introduce a Notifier protocol THEN, with two real implementations.
```

```typescript
// Before: four types, one factory and a provider, to send one kind of email.
interface NotificationStrategy {
  send(user: { email: string }, message: string): Promise<void>;
}

class EmailNotificationStrategy implements NotificationStrategy {
  constructor(private readonly smtp: { send(to: string, body: string): Promise<void> }) {}
  send(user: { email: string }, message: string) {
    return this.smtp.send(user.email, message);
  }
}

class NotificationStrategyFactory {
  constructor(private readonly smtp: { send(to: string, body: string): Promise<void> }) {}
  create(kind: string): NotificationStrategy {
    if (kind === "email") return new EmailNotificationStrategy(this.smtp);
    throw new Error(kind); // the only other kind that has ever existed
  }
}

class NotificationStrategyFactoryProvider {
  static factory?: NotificationStrategyFactory;
  static get(): NotificationStrategyFactory {
    if (!this.factory) throw new Error("provider not configured");
    return this.factory;
  }
}

// await NotificationStrategyFactoryProvider.get().create("email").send(user, "Welcome!");

// After: what the requirement actually asks for today.
export const sendWelcome = (smtp: { send(to: string, body: string): Promise<void> }, user: { email: string }) =>
  smtp.send(user.email, "Welcome!");

// When SMS genuinely arrives, introduce a Notifier interface THEN, with two real implementations.
```

> **Interactive animation:** `remove-layers` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **An interface with one implementation and no second in sight?** Delete the layer and call the code directly.
2. **Copying code for the second time?** Wait for the third before you extract an abstraction.
3. **A method reads mostly another object's fields?** Move the behaviour to where the data is.
4. **Reviewing added layers?** Ask which requirement needs each one. Patterns should earn their place, as in [topic 1](#1-what-a-pattern-is).

- **Strength — naming anti-patterns speeds up reviews.** "This is speculative generality" is a precise, impersonal comment that points straight at the fix.
- **Strength — deleting abstractions is cheap.** Inlining an unnecessary layer is usually a safe, mechanical refactoring, and it makes the code smaller.
- **Weakness — the labels can be misused.** "YAGNI" isn't an argument against *every* seam. A real second implementation, including a test fake, justifies an interface.
- **Weakness — hindsight bias.** Some abstractions look speculative until the day they're needed. Judge by evidence in the requirements, not by taste.

> **Tip**
>
> In code review, ask **"what would break if we deleted this layer?"** If the honest answer is "nothing, we'd just call the real thing directly", the layer is speculative. Ask for it to be removed now, and re-added when a second implementation or a real variation shows up. Adding an abstraction later is rarely hard, because your tools find every call site. Living with a wrong abstraction for years is what's expensive.

### Questions

1. Fix an `Order` with no behaviour and a 2,000-line service

Your `Order` class is a bag of fields, and an `OrderService` with 2,000 lines holds every rule: adding lines, applying discounts, cancelling. A bug let someone add a line to a shipped order. What's the anti-pattern, and what does the fix look like?

#### 1. Move Rules Into the Object **Anemic domain model**

It's the **anemic domain model**, a name Martin Fowler gave it in 2003. The objects *look* like domain objects, but they have no behaviour, so nothing protects their **invariants**. Any code holding an `Order` can set `status = "cancelled"` or append to `lines` without the checks, and the bug happened because one code path skipped the service. The fix is to move each rule **next to the data it protects**. `Order` gets methods like `add_line()` and `cancel()` that enforce the rules, keeps its fields private or read-only, and *computes* derived values like the total instead of storing them. The service shrinks to coordination: load, call a domain method, save. Now there's exactly one way to add a line, and it always checks the status.

```python
from dataclasses import dataclass
from decimal import Decimal

# Before (anemic): any code can put the order into an invalid state.
#
# @dataclass
# class Order:
#     status: str
#     lines: list
#     total: Decimal             # stored, so it can drift from the lines
#
# class OrderService:
#     def add_line(self, order, line):
#         if order.status != "draft":
#             raise ValueError(...)  # ...but nothing forces callers to come here
#         order.lines.append(line)
#         order.total += line.price * line.qty

@dataclass(frozen=True)
class Line:
    sku: str
    qty: int
    price: Decimal

class Order:  # after: the rules live with the data
    def __init__(self, order_id: str) -> None:
        self.id = order_id
        self._status = "draft"
        self._lines: list[Line] = []

    @property
    def status(self) -> str:
        return self._status

    @property
    def lines(self) -> tuple[Line, ...]:  # read-only view: no appending from outside
        return tuple(self._lines)

    @property
    def total(self) -> Decimal:  # derived, so it can never drift
        return sum((l.price * l.qty for l in self._lines), Decimal("0"))

    def add_line(self, line: Line) -> None:
        if self._status != "draft":
            raise ValueError(f"can't add lines to a {self._status} order")
        if line.qty <= 0:
            raise ValueError("quantity must be positive")
        self._lines.append(line)

    def place(self) -> None:
        if not self._lines:
            raise ValueError("can't place an empty order")
        self._status = "placed"

    def cancel(self) -> None:
        if self._status in ("shipped", "delivered"):
            raise ValueError(f"can't cancel a {self._status} order")
        self._status = "cancelled"
```

```typescript
// Before (anemic): any code can put the order into an invalid state.
//
// interface Order { status: string; lines: Line[]; total: number }   // total stored, so it can drift
// class OrderService {
//   addLine(order: Order, line: Line) { ...check status... order.lines.push(line); order.total += ... }
// }

interface Line {
  readonly sku: string;
  readonly qty: number;
  readonly pricePence: number;
}

export class Order {
  // After: the rules live with the data.
  #status: "draft" | "placed" | "shipped" | "delivered" | "cancelled" = "draft";
  readonly #lines: Line[] = [];

  constructor(readonly id: string) {}

  get status() {
    return this.#status;
  }

  get lines(): readonly Line[] {
    return [...this.#lines]; // a copy: no pushing from outside
  }

  get total(): number {
    return this.#lines.reduce((sum, l) => sum + l.pricePence * l.qty, 0); // derived, so it can never drift
  }

  addLine(line: Line): void {
    if (this.#status !== "draft") throw new Error(`can't add lines to a ${this.#status} order`);
    if (line.qty <= 0) throw new Error("quantity must be positive");
    this.#lines.push(line);
  }

  place(): void {
    if (this.#lines.length === 0) throw new Error("can't place an empty order");
    this.#status = "placed";
  }

  cancel(): void {
    if (this.#status === "shipped" || this.#status === "delivered") throw new Error(`can't cancel a ${this.#status} order`);
    this.#status = "cancelled";
  }
}
```

> **Interactive animation:** `q-35-anemic-order`

2. An `InvoicePrinter` method reads six `Customer` fields. Fix it

A method in `InvoicePrinter` reads six fields of `Customer` to build an address label. What is the smell, and what is the fix?

#### 1. Move Behaviour to the Data **Feature envy**

It's **feature envy**: a method that is more interested in another object's data than in its own. The knowledge of "how to write this customer's address" sits in the printer, so the e-mail module and the export module will each write their own version. Move the method to the data it uses. The printer then asks for the label. Be careful with the opposite mistake. Don't move *printing* into `Customer`. Only the part that is about the customer belongs there.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Customer:
    name: str
    street: str
    postcode: str
    city: str
    country: str = "DE"

    def address_label(self, from_country: str) -> str:
        lines = [self.name, self.street, f"{self.postcode} {self.city}"]
        if self.country != from_country:  # one rule, in one place
            lines.append(self.country)
        return "\n".join(lines)

class InvoicePrinter:
    def header(self, customer: Customer) -> str:
        return "INVOICE\n" + customer.address_label(from_country="DE")

print(InvoicePrinter().header(Customer("Mia Berg", "Hauptstr. 5", "10115", "Berlin")))
# INVOICE
# Mia Berg
# Hauptstr. 5
# 10115 Berlin
```

```typescript
class Customer {
  constructor(
    readonly name: string,
    private readonly street: string,
    private readonly postcode: string,
    private readonly city: string,
    private readonly country = "DE",
  ) {}

  addressLabel(fromCountry: string): string {
    const lines = [this.name, this.street, `${this.postcode} ${this.city}`];
    if (this.country !== fromCountry) lines.push(this.country); // one rule, in one place
    return lines.join("\n");
  }
}

class InvoicePrinter {
  header(customer: Customer): string {
    return "INVOICE\n" + customer.addressLabel("DE");
  }
}

console.log(new InvoicePrinter().header(new Customer("Mia Berg", "Hauptstr. 5", "10115", "Berlin")));
// INVOICE
// Mia Berg
// Hauptstr. 5
// 10115 Berlin
```

3. Review a pull request with four user-service types for one read

A pull request adds `IUserService`, `UserServiceImpl`, `UserServiceFactory` and `UserServiceConfig` to read one user by ID. What do you write in the review?

#### 1. Point to the Requirement **Start with a function**

Be specific and kind, and point to the requirement. For example: "We have one way to load a user and no second one planned. Could we start with a `get_user(id)` function? If we need another source later, adding an interface then is a small change, because our tools will find all the callers." Then check the one good reason for an interface: **do the tests need a fake?** If they do, keep the interface and drop the other three. The goal of the comment is fewer files to read, not winning an argument about patterns.

<a id="36-refactoring-to-patterns"></a>

## 36. Refactoring Toward Patterns

### Theory

- **Safety net first** `characterisation tests` <!-- great -->
- **Step size** `small, always green` <!-- great -->
- **The classic move** `replace conditional with polymorphism` <!-- ok -->
- **The book** `Kerievsky, 2004` <!-- ok -->

Patterns are rarely designed in on day one. Usually they're **refactored into** code that has started to hurt. Joshua Kerievsky's *Refactoring to Patterns* (2004) built on Martin Fowler's *Refactoring* by treating each pattern as a *destination*, reached through a sequence of small, behaviour-preserving steps, with the tests passing after every step. Kerievsky is equally clear about the reverse: **refactoring away from patterns**, such as inlining a singleton or collapsing a hierarchy, when a pattern no longer pays for itself.

Every refactoring starts with a **safety net**. If the code has good tests, those are it. Legacy code usually doesn't, so first you write **characterisation tests**, a term from Michael Feathers's *Working Effectively with Legacy Code*: tests that record what the code *currently* does, bugs included, so that any change in behaviour is visible. Then you change the *structure* in tiny steps, running the tests each time, and keep refactoring commits separate from commits that change behaviour.

1. **a `switch` on a type code, repeated in several methods** — *Refactoring:* replace conditional with polymorphism; *Destination pattern:* Strategy, or State
2. **a constructor with many parameters, some optional** — *Refactoring:* introduce parameter object, then a builder; *Destination pattern:* Builder
3. **`new ConcreteThing()` scattered through the code** — *Refactoring:* move creation knowledge to a factory; *Destination pattern:* Factory / registry
4. **optional extras tangled into a core method** — *Refactoring:* move embellishment to a decorator; *Destination pattern:* Decorator
5. **a tree built from strings or nested dicts** — *Refactoring:* replace implicit tree with composite; *Destination pattern:* Composite
6. **a big `if/elif` that dispatches requests by name** — *Refactoring:* replace conditional dispatcher with command; *Destination pattern:* Command + registry
7. **a vendor API called from everywhere** — *Refactoring:* wrap it, then route every call through the wrapper; *Destination pattern:* Adapter
8. **a singleton with one real use** — *Refactoring:* inline singleton (refactoring *away*); *Destination pattern:* plain object, injected

**Replace conditional with polymorphism — the steps, with the final result**

```python
from dataclasses import dataclass
from decimal import Decimal
from typing import Protocol

# Before: the same switch on `method` appears in cost() AND in eta_days().
#
# def cost(method, weight):
#     if method == "standard": return Decimal("3.99") + weight * Decimal("0.5")
#     elif method == "express": return Decimal("9.99") + weight * Decimal("0.8")
#     elif method == "pickup": return Decimal("0")
#
# def eta_days(method):
#     if method == "standard": return 4
#     ...
#
# Step 1: write characterisation tests for cost() and eta_days() for every method.
# Step 2: introduce the interface, and one class per branch, copying each branch's body.
# Step 3: add a lookup from the old string to the new class (keeps every caller working).
# Step 4: make cost() and eta_days() delegate through the lookup. Run the tests.
# Step 5: migrate callers to hold a ShippingMethod object; delete the string functions.

class ShippingMethod(Protocol):
    def cost(self, weight_kg: Decimal) -> Decimal: ...
    def eta_days(self) -> int: ...

@dataclass(frozen=True)
class Standard:
    def cost(self, weight_kg: Decimal) -> Decimal:
        return Decimal("3.99") + weight_kg * Decimal("0.5")

    def eta_days(self) -> int:
        return 4

@dataclass(frozen=True)
class Express:
    def cost(self, weight_kg: Decimal) -> Decimal:
        return Decimal("9.99") + weight_kg * Decimal("0.8")

    def eta_days(self) -> int:
        return 1

@dataclass(frozen=True)
class Pickup:
    def cost(self, weight_kg: Decimal) -> Decimal:
        return Decimal("0")

    def eta_days(self) -> int:
        return 0

METHODS: dict[str, ShippingMethod] = {"standard": Standard(), "express": Express(), "pickup": Pickup()}

def cost(method: str, weight_kg: Decimal) -> Decimal:  # step 4: the old API delegates, callers unchanged
    return METHODS[method].cost(weight_kg)
```

```typescript
// Before: the same switch on `method` appears in cost() AND in etaDays().
//
// function cost(method: string, weightKg: number) {
//   switch (method) { case "standard": return 399 + weightKg * 50; case "express": ...; case "pickup": return 0; }
// }
//
// Step 1: write characterisation tests for cost() and etaDays() for every method.
// Step 2: introduce the interface, and one object per branch, copying each branch's body.
// Step 3: add a lookup from the old string to the new object (keeps every caller working).
// Step 4: make cost() and etaDays() delegate through the lookup. Run the tests.
// Step 5: migrate callers to hold a ShippingMethod; delete the string functions.

interface ShippingMethod {
  costPence(weightKg: number): number;
  etaDays(): number;
}

const standard: ShippingMethod = { costPence: (kg) => 399 + Math.round(kg * 50), etaDays: () => 4 };
const express: ShippingMethod = { costPence: (kg) => 999 + Math.round(kg * 80), etaDays: () => 1 };
const pickup: ShippingMethod = { costPence: () => 0, etaDays: () => 0 };

const METHODS: Record<string, ShippingMethod> = { standard, express, pickup };

export function cost(method: string, weightKg: number): number {
  // Step 4: the old API delegates, callers unchanged.
  const shipping = METHODS[method];
  if (!shipping) throw new Error(`unknown shipping method ${method}`);
  return shipping.costPence(weightKg);
}
```

#### When to Use It & How to Approach Problems with It

1. **Code without tests?** Write characterisation tests first, so any change in behaviour shows.
2. **Work in tiny steps** and run the tests after each one. Keep refactoring commits apart from behaviour changes.
3. **Refactor toward a pattern only when the code hurts.** Name the smell before you name the pattern.
4. **A pattern with no remaining variation?** Refactor away from it and inline the layer.

- **Strength — small steps keep risk low.** Every step is reviewable, and if a test fails you know exactly which small change caused it.
- **Strength — patterns arrive when they're proven necessary.** The pattern is introduced because the smell is real, not because someone predicted it.
- **Weakness — characterisation tests freeze bugs.** They record current behaviour, wrong answers included. Fix bugs in separate, deliberate commits after the refactor.
- **Weakness — it takes discipline.** Mixing "while I'm here" behaviour changes into a refactor makes review impossible and hides regressions.

<a id="36-1-watch-the-steps"></a>

#### Watch the steps

> **Interactive animation:** `refactor-steps` — rendered by the page script in the HTML version.

<a id="36-2-replacing-something-big-strangler-fig-and-branch-by-abstraction"></a>

#### Replacing something big: strangler fig and branch by abstraction

A refactoring that takes three months can't live on a branch for three months. Two techniques let you replace a large part of a system while you keep releasing:

1. **Strangler fig.** Put a facade or a router in front of the old system. Move one feature at a time to the new system, and send that feature's traffic there. When nothing goes to the old system any more, delete it. Martin Fowler named it after a plant that grows around a tree and slowly replaces it.
2. **Branch by abstraction.** Inside one codebase, put an interface in front of the old module and make every caller use it. Build the new module behind the same interface. Switch over with a configuration flag, then delete the old one.
3. **Compare before you switch.** For a while, run both versions, return the *old* answer, and log every difference. The log tells you when the new one is ready.

> **Diagram:** `strangler-fig-stages` — Strangler Fig — Move One Feature at a Time Behind a Router. all features on the old system → payments moved to the new one → all moved, old system deleted.

Both start with a pattern from this course: a **Facade** in the first case, and an **Adapter** or **Strategy** in the second. The pattern is a temporary tool here, and the last step is to remove what you no longer need.

> **Warning**
>
> **Never mix a refactoring and a behaviour change in one commit.** A refactoring commit should pass the *unchanged* test suite. That's the proof that it changed only structure. If it also changes behaviour, a reviewer can't tell whether a modified test is intended or a regression being covered up. Refactor, merge, then change behaviour. Kent Beck's phrasing: *"make the change easy (warning: this may be hard), then make the easy change."*

### Questions

1. Safely change an untested 600-line `calculate_fee()`

You inherit a 600-line `calculate_fee()` with nested conditionals on provider, country, currency and amount, and no tests. Product wants a new provider next sprint. How do you change it safely?

#### 1. Golden Master Test **Pin behaviour first**

Don't start by restructuring. Start by **pinning down current behaviour** with a *golden master* test, a kind of characterisation test. Generate a large, deterministic set of inputs, using a seeded random generator over every provider, country, currency and a spread of amounts including the edges. Run them through the current function, and save the outputs, including exceptions, to a file. The test then reruns those inputs and compares the results with the file. Any behavioural change, intended or not, fails loudly. With that net in place, refactor in small steps, such as extracting a per-provider fee strategy, *without* adding the new provider, with the golden master passing after each step. Only then add the new provider as a new strategy, in a separate commit, and add *its* expected outputs to the golden file deliberately.

```python
import json
import random
from pathlib import Path

def legacy_fee(provider: str, country: str, currency: str, amount: int) -> int:
    ...  # the 600-line function under test

def generate_cases(n: int = 2_000, seed: int = 42):
    rng = random.Random(seed)  # seeded: the same inputs on every run
    edges = [0, 1, 99, 100, 101, 9_999, 10_000, 10_001, 1_000_000]
    for i in range(n):
        yield {
            "provider": rng.choice(["stripe", "adyen", "paypal"]),
            "country": rng.choice(["GB", "US", "DE", "IN", "BR"]),
            "currency": rng.choice(["GBP", "USD", "EUR", "INR"]),
            "amount": edges[i % len(edges)] if i % 4 == 0 else rng.randint(1, 500_000),
        }

def run_case(case: dict) -> dict:
    try:
        return {"fee": legacy_fee(**case)}
    except Exception as exc:  # errors are behaviour too
        return {"error": type(exc).__name__}

def test_fees_match_golden_master() -> None:
    golden = Path(__file__).with_name("fees.golden.json")
    actual = [run_case(case) for case in generate_cases()]
    if not golden.exists():  # the first run records today's behaviour, bugs included
        golden.write_text(json.dumps(actual, indent=1))
    assert actual == json.loads(golden.read_text())
```

```typescript
import { expect, test } from "vitest";

declare function legacyFee(provider: string, country: string, currency: string, amount: number): number; // the code under test

function mulberry32(seed: number) {
  // A tiny seeded PRNG: the same inputs on every run.
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function* generateCases(n = 2000, seed = 42) {
  const rand = mulberry32(seed);
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)];
  const edges = [0, 1, 99, 100, 101, 9_999, 10_000, 10_001, 1_000_000];
  for (let i = 0; i < n; i++) {
    yield {
      provider: pick(["stripe", "adyen", "paypal"]),
      country: pick(["GB", "US", "DE", "IN", "BR"]),
      currency: pick(["GBP", "USD", "EUR", "INR"]),
      amount: i % 4 === 0 ? edges[i % edges.length] : 1 + Math.floor(rand() * 500_000),
    };
  }
}

test("fees match the golden master", () => {
  const actual = [...generateCases()].map((c) => {
    try {
      return { fee: legacyFee(c.provider, c.country, c.currency, c.amount) };
    } catch (err) {
      return { error: (err as Error).name }; // errors are behaviour too
    }
  });
  expect(actual).toMatchSnapshot(); // the first run records today's behaviour, bugs included
});
```

> **Interactive animation:** `q-36-golden-master`

2. Refactor five functions that take the same four arguments

Five functions all take `(start, end, currency, region)`. Refactor them in small, safe steps.

#### 1. Introduce Parameter Object **One commit each**

Four values that always travel together are a missing type. This refactoring is called **Introduce Parameter Object**. Work in steps, and run the tests after each one:

1. Create the small immutable type, with a check that the start is not after the end.
2. Change **one** function to accept the new type, and adapt its callers.
3. Repeat for the other four, one commit each.
4. Now look for logic that belongs to the new type, such as "how many days is that?", and move it there.

Step 4 is the real reward. The type starts as a bag of values and becomes the home of rules that were copied in five places.

```python
from dataclasses import dataclass
from datetime import date

@dataclass(frozen=True)
class ReportScope:
    start: date
    end: date
    currency: str = "EUR"
    region: str = "EU"

    def __post_init__(self) -> None:
        if self.start > self.end:
            raise ValueError("start is after end")

    @property
    def days(self) -> int:  # this used to be copied in five functions
        return (self.end - self.start).days + 1

def revenue_per_day(total_cents: int, scope: ReportScope) -> str:
    return f"{total_cents / 100 / scope.days:.2f} {scope.currency}/day"

may = ReportScope(date(2026, 5, 1), date(2026, 5, 31))
print(may.days)                         # 31
print(revenue_per_day(3_100_000, may))  # 1000.00 EUR/day
```

```typescript
const DAY_MS = 24 * 60 * 60 * 1000;

class ReportScope {
  constructor(
    readonly start: Date,
    readonly end: Date,
    readonly currency = "EUR",
    readonly region = "EU",
  ) {
    if (start > end) throw new RangeError("start is after end");
  }

  // This used to be copied in five functions.
  get days(): number {
    return Math.round((this.end.getTime() - this.start.getTime()) / DAY_MS) + 1;
  }
}

const revenuePerDay = (totalCents: number, scope: ReportScope): string =>
  `${(totalCents / 100 / scope.days).toFixed(2)} ${scope.currency}/day`;

const may = new ReportScope(new Date("2026-05-01"), new Date("2026-05-31"));
console.log(may.days); // 31
console.log(revenuePerDay(3_100_000, may)); // 1000.00 EUR/day
```

3. When should you remove a pattern instead of adding one?

#### 1. Remove Unused Variation **Nothing left to hide**

When it no longer hides any **variation**. Typical cases: a Strategy with one strategy left after an experiment ended, a factory that always returns the same class, an Observer with a single listener that never changes, and a Decorator that is always applied. The refactoring has the same rules as going the other way: tests first, then small steps. Replace the call through the interface with a direct call, delete the interface, and rename what remains after what it *does*. Code gets better in both directions.

<a id="37-patterns-and-testing"></a>

## 37. Patterns and Testability

### Theory

- **A seam is** `a place to change behaviour without editing` <!-- great -->
- **Test doubles** `dummy · stub · spy · mock · fake` <!-- ok -->
- **Fakes stay honest through** `contract tests` <!-- great -->
- **Don't mock** `what you don't own` <!-- bad -->

Michael Feathers defines a **seam** as *a place where you can alter behaviour in your program without editing in that place*. Testability is mostly a question of seams. If a class creates its own database client, reads the system clock and calls a vendor SDK directly, there's no way to run it in a test without the real database, the real time and the real vendor. Patterns are, among other things, a catalogue of seams. **Dependency injection**, **Strategy**, **Adapter**, **Factory** and **Observer** each create one. **Singleton**, static method calls, `new` inside constructors, and hidden reads of the clock or a random generator destroy them.

When a seam exists, a test puts a **test double** in it. Gerard Meszaros's *xUnit Test Patterns* (2007) named five kinds, and using the right word avoids a lot of confusion. A **dummy** is passed in but never used, only to fill a parameter. A **stub** returns canned answers, like a fixed clock. A **spy** records how it was called, so the test can assert on it afterwards. A **mock** is created with expectations about the calls it should receive, and fails if they don't happen. A **fake** is a working, simplified implementation, like an in-memory repository. Meszaros also described the **Humble Object** pattern: when something is hard to test, like a UI widget, an HTTP handler or a cron entry point, move the logic out into a plain object, and leave the hard-to-test part so thin it barely needs tests. That's functional core, imperative shell (section 34) seen from the testing side.

> **Diagram:** `seams-swap-doubles` — A Seam Lets a Test Swap Every Outside Part — the Class Is Unchanged. `TrialReminder` takes users, mailer, clock, audit_log → production passes real parts, the test passes a fake, spy, stub and dummy.

**The five test doubles, in one test file**

```python
from dataclasses import dataclass
from datetime import datetime, timedelta
from unittest.mock import Mock

@dataclass
class User:
    id: str
    email: str
    trial_ends: datetime

class TrialReminder:
    def __init__(self, users, mailer, clock, audit_log) -> None:
        self.users, self.mailer, self.clock, self.audit_log = users, mailer, clock, audit_log

    def run(self, user_id: str) -> None:
        user = self.users.get(user_id)
        if user.trial_ends.date() - self.clock.now().date() == timedelta(days=1):
            self.mailer.send(user.email, "Your trial ends tomorrow")

class FixedClock:  # stub: returns a canned answer
    def __init__(self, at: datetime) -> None:
        self.at = at

    def now(self) -> datetime:
        return self.at

class RecordingMailer:  # spy: records calls for the test to inspect
    def __init__(self) -> None:
        self.sent: list[tuple[str, str]] = []

    def send(self, to: str, body: str) -> None:
        self.sent.append((to, body))

class InMemoryUsers:  # fake: a working, simplified implementation
    def __init__(self) -> None:
        self._rows: dict[str, User] = {}

    def add(self, user: User) -> None:
        self._rows[user.id] = user

    def get(self, user_id: str) -> User:
        return self._rows[user_id]

def test_reminder_sent_the_day_before_the_trial_ends() -> None:
    users = InMemoryUsers()
    users.add(User("u1", "a@x.io", trial_ends=datetime(2026, 3, 1, 9)))
    mailer = RecordingMailer()
    TrialReminder(users, mailer, FixedClock(datetime(2026, 2, 28, 23)), audit_log=None).run("u1")  # None: a dummy
    assert mailer.sent == [("a@x.io", "Your trial ends tomorrow")]

def test_reminder_with_a_mock() -> None:
    users = InMemoryUsers()
    users.add(User("u1", "a@x.io", trial_ends=datetime(2026, 3, 1)))
    mailer = Mock()  # mock: the interaction itself is what's verified
    TrialReminder(users, mailer, FixedClock(datetime(2026, 2, 28)), audit_log=None).run("u1")
    mailer.send.assert_called_once_with("a@x.io", "Your trial ends tomorrow")
```

```typescript
import { expect, test, vi } from "vitest";

interface User {
  id: string;
  email: string;
  trialEnds: Date;
}

class TrialReminder {
  constructor(
    private readonly users: { get(id: string): User },
    private readonly mailer: { send(to: string, body: string): void },
    private readonly clock: { now(): Date },
    private readonly auditLog: unknown,
  ) {}

  run(userId: string): void {
    const user = this.users.get(userId);
    const days = Math.round((startOfDay(user.trialEnds) - startOfDay(this.clock.now())) / 86_400_000);
    if (days === 1) this.mailer.send(user.email, "Your trial ends tomorrow");
  }
}

const startOfDay = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

const fixedClock = (at: Date) => ({ now: () => at }); // stub: returns a canned answer

class RecordingMailer {
  // Spy: records calls for the test to inspect.
  readonly sent: [string, string][] = [];
  send(to: string, body: string) {
    this.sent.push([to, body]);
  }
}

class InMemoryUsers {
  // Fake: a working, simplified implementation.
  private readonly rows = new Map<string, User>();
  add(user: User) {
    this.rows.set(user.id, user);
  }
  get(id: string): User {
    const user = this.rows.get(id);
    if (!user) throw new Error(`no user ${id}`);
    return user;
  }
}

test("reminder sent the day before the trial ends", () => {
  const users = new InMemoryUsers();
  users.add({ id: "u1", email: "a@x.io", trialEnds: new Date("2026-03-01T09:00:00Z") });
  const mailer = new RecordingMailer();
  new TrialReminder(users, mailer, fixedClock(new Date("2026-02-28T23:00:00Z")), null).run("u1"); // null: a dummy
  expect(mailer.sent).toEqual([["a@x.io", "Your trial ends tomorrow"]]);
});

test("reminder with a mock", () => {
  const users = new InMemoryUsers();
  users.add({ id: "u1", email: "a@x.io", trialEnds: new Date("2026-03-01T00:00:00Z") });
  const mailer = { send: vi.fn() }; // mock: the interaction itself is what's verified
  new TrialReminder(users, mailer, fixedClock(new Date("2026-02-28T00:00:00Z")), null).run("u1");
  expect(mailer.send).toHaveBeenCalledOnce();
  expect(mailer.send).toHaveBeenCalledWith("a@x.io", "Your trial ends tomorrow");
});
```

#### When to Use It & How to Approach Problems with It

1. **Hard to test?** Find what you cannot replace, such as the clock or a vendor call, and add a seam there.
2. **Pick the double by need:** a stub gives answers, a spy records calls, a fake works in a simple way.
3. **Do not mock what you don't own.** Wrap it in an adapter ([topic 8](#8-adapter)) and fake your own interface.
4. **Using a fake?** Run one contract test suite against the fake and the real thing.

- **Strength — seams make tests fast and focused.** Business rules run in milliseconds against fakes and stubs, with no network, database or clock.
- **Strength — the vocabulary sharpens test design.** Asking "do I need a stub or a mock here?" separates testing *results* from testing *interactions*.
- **Weakness — over-mocking couples tests to implementation.** Tests that assert every internal call break on every refactor, even when the behaviour is unchanged.
- **Weakness — fakes can drift.** An in-memory fake that behaves differently from the real thing makes tests pass and production fail.

<a id="37-1-watch-a-contract-test-catch-a-lying-fake"></a>

#### Watch a contract test catch a lying fake

> **Interactive animation:** `contract-tests` — rendered by the page script in the HTML version.

> **Warning**
>
> **Don't mock what you don't own.** That's advice from Steve Freeman and Nat Pryce's *Growing Object-Oriented Software, Guided by Tests*. If your tests mock the AWS SDK or an HTTP library directly, they encode *your guess* about how that library behaves, and they keep passing when the guess is wrong. Wrap the third-party API in an **adapter you own** (section 8). Mock or fake *your adapter* in unit tests, and test the adapter itself against the real service, or a faithful local emulator, in a small set of integration and contract tests.

### Questions

1. Keep an in-memory fake from drifting from the real storage

Your tests use an in-memory fake of the storage interface, and production uses a database-backed implementation. How do you make sure the fake doesn't drift from the real thing?

#### 1. Shared Contract Tests **One suite, every adapter**

Write one suite of **contract tests** against the *interface*, and run that same suite against **every implementation**: the fake and the real adapter. The contract captures the behaviour callers rely on. For example: `get` after `put` returns the same bytes, a missing key raises `KeyNotFound` rather than returning `None`, and `put` overwrites. The real adapter runs the suite in an integration job against a disposable database or container, and the fake runs it in milliseconds. If someone changes the real adapter's behaviour, or adds a fake shortcut that the database doesn't honour, the shared suite fails for whichever one diverged. Then every *other* test that uses the fake inherits that guarantee. In pytest this is a parametrised fixture. In Vitest or Jest it's `describe.each` over factory functions.

```python
import sqlite3

import pytest

class KeyNotFound(Exception):
    pass

class InMemoryStore:
    def __init__(self) -> None:
        self._data: dict[str, bytes] = {}

    def put(self, key: str, value: bytes) -> None:
        self._data[key] = value

    def get(self, key: str) -> bytes:
        if key not in self._data:
            raise KeyNotFound(key)
        return self._data[key]

class SqliteStore:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn
        conn.execute("create table if not exists kv (k text primary key, v blob not null)")

    def put(self, key: str, value: bytes) -> None:
        self._conn.execute("insert into kv values (?, ?) on conflict(k) do update set v = excluded.v", (key, value))

    def get(self, key: str) -> bytes:
        row = self._conn.execute("select v from kv where k = ?", (key,)).fetchone()
        if row is None:
            raise KeyNotFound(key)
        return row[0]

@pytest.fixture(params=["memory", "sqlite"])
def store(request):  # every test below runs once per implementation
    if request.param == "memory":
        return InMemoryStore()
    return SqliteStore(sqlite3.connect(":memory:"))

def test_get_returns_what_was_put(store) -> None:
    store.put("a", b"\x00\x01")
    assert store.get("a") == b"\x00\x01"

def test_missing_key_raises_key_not_found(store) -> None:
    with pytest.raises(KeyNotFound):
        store.get("nope")

def test_put_overwrites(store) -> None:
    store.put("a", b"old")
    store.put("a", b"new")
    assert store.get("a") == b"new"
```

```typescript
import { describe, expect, test } from "vitest";

export class KeyNotFound extends Error {}

export interface Store {
  put(key: string, value: Uint8Array): Promise<void>;
  get(key: string): Promise<Uint8Array>;
}

class InMemoryStore implements Store {
  private readonly data = new Map<string, Uint8Array>();
  async put(key: string, value: Uint8Array) {
    this.data.set(key, value);
  }
  async get(key: string) {
    const value = this.data.get(key);
    if (!value) throw new KeyNotFound(key);
    return value;
  }
}

declare function createPostgresStore(): Promise<Store>; // the real adapter, against a disposable database

const implementations: [string, () => Promise<Store>][] = [
  ["memory", async () => new InMemoryStore()],
  ...(process.env.INTEGRATION ? [["postgres", createPostgresStore] as [string, () => Promise<Store>]] : []),
];

describe.each(implementations)("Store contract: %s", (_name, create) => {
  // Every test below runs once per implementation.
  test("get returns what was put", async () => {
    const store = await create();
    await store.put("a", new Uint8Array([0, 1]));
    expect(await store.get("a")).toEqual(new Uint8Array([0, 1]));
  });

  test("missing key throws KeyNotFound", async () => {
    await expect((await create()).get("nope")).rejects.toBeInstanceOf(KeyNotFound);
  });

  test("put overwrites", async () => {
    const store = await create();
    await store.put("a", new TextEncoder().encode("old"));
    await store.put("a", new TextEncoder().encode("new"));
    expect(new TextDecoder().decode(await store.get("a"))).toBe("new");
  });
});
```

2. Test a 15-minute token expiry without waiting

A login token expires after 15 minutes. Test that without waiting 15 minutes and without patching the system clock.

#### 1. A Clock You Can Move **Instant, exact edges**

Time is a dependency, so **pass it in**. The class asks an injected `now` function instead of calling the system clock. The test owns a small fake clock and moves it forward by hand. The test is instant, it never fails at midnight, and it can check the exact edge: one second before, and exactly at the limit.

```python
from collections.abc import Callable
from datetime import datetime, timedelta, timezone

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class Token:
    LIFETIME = timedelta(minutes=15)

    def __init__(self, now: Callable[[], datetime] = utc_now) -> None:
        self._now = now
        self._expires = now() + self.LIFETIME

    def valid(self) -> bool:
        return self._now() < self._expires

class FakeClock:
    def __init__(self) -> None:
        self.time = datetime(2026, 1, 1, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        return self.time

    def advance(self, **delta: int) -> None:
        self.time += timedelta(**delta)

def test_token_expires_after_15_minutes() -> None:
    clock = FakeClock()
    token = Token(now=clock)
    clock.advance(minutes=14, seconds=59)
    assert token.valid()
    clock.advance(seconds=1)
    assert not token.valid()  # the exact edge

test_token_expires_after_15_minutes()
print("ok")  # ok
```

```typescript
import assert from "node:assert/strict";

const LIFETIME_MS = 15 * 60 * 1000;

class Token {
  readonly #expires: number;

  constructor(private readonly now: () => number = Date.now) {
    this.#expires = now() + LIFETIME_MS;
  }

  valid(): boolean {
    return this.now() < this.#expires;
  }
}

function testTokenExpiresAfter15Minutes(): void {
  let time = 0;
  const token = new Token(() => time);
  time = LIFETIME_MS - 1;
  assert.equal(token.valid(), true);
  time = LIFETIME_MS;
  assert.equal(token.valid(), false); // the exact edge
}

testTokenExpiresAfter15Minutes();
console.log("ok"); // ok
```

> **Interactive animation:** `q-37-fake-clock`

3. Which test doubles for saving an order and sending an e-mail?

For a function that saves an order and sends an e-mail, which test doubles do you use?

#### 1. Match Double to Dependency **Fakes, spies and stubs**

1. **Storage: a fake.** An in-memory repository lets the test check the *result*: is the order there, with the right total?
2. **E-mail: a spy,** or a fake that collects messages. The e-mail is an effect with no return value, so you check that exactly one was sent, and to whom.
3. **Clock and ID generator: stubs** with fixed answers, so the result is the same every time.
4. **Pure helpers, such as the tax calculation: use the real ones.** Faking your own logic only tests the fake.

The general rule is to replace what is slow, random or outside your control, and to use the real thing for everything else.

<a id="unit-9"></a>

## Unit 9 — Reference & Mastery

One-page cheat sheet, pattern-recognition playbook, six-week practice roadmap and where to go next.

<a id="38-case-study"></a>

## 38. Case Study: The Order Notification Service

### Theory

- **Goal** `No silently lost message` <!-- great -->
- **Delivery** `At least once` <!-- ok -->
- **Vendor names** `Only in adapters` <!-- good -->
- **Main risk** `A duplicate message` <!-- bad -->

A shop must tell customers that an order was paid or shipped. It looks like one function call. Then a vendor is slow, a process crashes, and marketing wants a new channel. No single pattern solves this, so we put several together.

#### Requirements

1. A paid order sends an email. A shipped order sends an email and a text message (SMS).
2. A failing vendor must not stop the checkout.
3. A crash must not lose a message.
4. A customer should not get the same message twice.
5. Tests run without a network.

> **Diagram:** `case-notify-path` — Save First, Send Later, and Keep Vendors at the Edge. One transaction saves order and outbox row → relay reads the row → route table picks channels → retry and circuit breaker → adapter → vendor.

#### Step 1: Save the Fact, Not the Message

The checkout does not call a vendor. In one database transaction it saves the order and one row in an `outbox` table. This is the transactional outbox from [topic 33](#33-repository-and-unit-of-work). A separate **relay** (a small background loop) reads unsent rows and sends them.

```text
orders:  A-1  paid
outbox:  evt-7  order_paid  A-1  sent = no
```

#### Step 2: One Interface, One Adapter per Vendor

Our code wants `send(to, text, key)`. Each vendor offers something else. An adapter translates the call and turns vendor errors into our own `SendFailed` ([topic 8](#8-adapter)). A route table says which channels each event uses. Each channel is a swappable strategy ([topic 11](#11-strategy)).

```python
ROUTES = {"paid": ["email"], "shipped": ["email", "sms"]}

def plan(event):
    return ROUTES.get(event, [])

print(plan("shipped"), plan("lost"))  # ['email', 'sms'] []
```

A new channel means one new adapter and one new entry in a route. The relay stays as it is. An unknown event returns an empty list here, so the real relay should log it and leave the row unsent.

#### Step 3: Wrap the Sender

Retries and failure protection are not vendor logic. Put them in wrappers with the same `send` method, so no adapter changes.

```text
relay -> Retry -> CircuitBreaker -> EmailAdapter -> vendor SDK
```

1. **Retry** is a decorator ([topic 10](#10-decorator)). It tries a network error again, up to 3 times, with a growing pause.
2. **The circuit breaker** is a proxy ([topic 24](#24-proxy)). After repeated failures it fails at once, without calling the vendor.
3. Retry must not retry the breaker's `CircuitOpen` error. Question 2 shows why.
4. Each channel has its own breaker. A dead SMS vendor must not stop email.

#### Step 4: Build It in One Place

Only the composition root, the start-up code, names concrete classes. Everything else receives its collaborators ([topic 5](#5-dependency-injection)). A test passes in a sender that records messages in a list, so it needs no network ([topic 37](#37-patterns-and-testing)). Run one contract test against every adapter: the same checks for each.

#### What Fails Half-Way

1. **The transaction fails:** no order and no row. Nothing is sent.
2. **The vendor is down:** the row stays unsent. A later run tries again.
3. **The relay dies after sending, before marking:** the row is sent again. Give each event and channel a fixed **idempotency key** (an ID that lets the receiver spot a repeat), as in [topic 13](#13-command).
4. **Email works, SMS fails:** keep one sent flag per channel, so the retry does not repeat the email.
5. **A row fails every time:** after a set number of runs, move it to a "failed" list that a person reads.

> **Interactive animation:** `case-notify-relay`

#### When to Use It & How to Approach Problems with It

1. **A slow or unreliable side effect?** Save the fact first and send later.
2. **A vendor type in your business code?** Define the interface you want, then adapt.
3. **The same retry code at many calls?** Move it into one wrapper.
4. **One channel and no second in sight?** Write one plain function behind the outbox. Add the route table when the second channel arrives.
5. **Crash question:** at each arrow, ask what happens if the process dies right there.

> **Key idea**
>
> Each pattern takes one worry: the adapter the vendor's shape, the wrappers the failures, the outbox the crash, the key the repeat.

### Questions

1. Stop a relay restart from sending the same email twice

The relay sends, then marks the row as sent. It dies between the two. Show the duplicate, then remove it.

#### 1. Send and Mark **Sends twice**

The restarted relay sees an unsent row and cannot know that the provider already has the message. Marking first is no fix: a crash before the send then loses the message.

```python
class Provider:
    def __init__(self):
        self.inbox, self.keys = [], set()

    def send(self, text, key=None):
        if key in self.keys:          # seen this key: do nothing
            return
        if key:
            self.keys.add(key)
        self.inbox.append(text)

def relay(rows, provider, crash=False):
    for row in rows:
        if not row["sent"]:
            provider.send(row["text"])
            if crash:
                return                # dies before marking the row
            row["sent"] = True

rows, provider = [{"id": "evt-7", "text": "A-1 paid", "sent": False}], Provider()
relay(rows, provider, crash=True)
relay(rows, provider)                 # the restart
print(provider.inbox)                 # ['A-1 paid', 'A-1 paid']
```

```javascript
class Provider {
  inbox = [];
  keys = new Set();

  send(text, key) {
    if (this.keys.has(key)) return;   // seen this key: do nothing
    if (key) this.keys.add(key);
    this.inbox.push(text);
  }
}

function relay(rows, provider, crash = false) {
  for (const row of rows.filter((r) => !r.sent)) {
    provider.send(row.text);
    if (crash) return;                // dies before marking the row
    row.sent = true;
  }
}

const rows = [{ id: "evt-7", text: "A-1 paid", sent: false }];
const provider = new Provider();
relay(rows, provider, true);
relay(rows, provider);                // the restart
console.log(provider.inbox);          // [ 'A-1 paid', 'A-1 paid' ]
```

#### 2. Send with the Event ID as Key **One email**

Pass the row's ID with every attempt. The receiver remembers the keys and ignores a repeat. Many providers accept such a key, but check yours: some forget it after a while, and some have none. Then a rare duplicate stays possible.

```python
class Provider:
    def __init__(self):
        self.inbox, self.keys = [], set()

    def send(self, text, key=None):
        if key in self.keys:          # seen this key: do nothing
            return
        if key:
            self.keys.add(key)
        self.inbox.append(text)

def relay(rows, provider, crash=False):
    for row in rows:
        if not row["sent"]:
            provider.send(row["text"], key=row["id"])
            if crash:
                return                # dies before marking the row
            row["sent"] = True

rows, provider = [{"id": "evt-7", "text": "A-1 paid", "sent": False}], Provider()
relay(rows, provider, crash=True)
relay(rows, provider)                 # the restart
print(provider.inbox)                 # ['A-1 paid']
```

```javascript
class Provider {
  inbox = [];
  keys = new Set();

  send(text, key) {
    if (this.keys.has(key)) return;   // seen this key: do nothing
    if (key) this.keys.add(key);
    this.inbox.push(text);
  }
}

function relay(rows, provider, crash = false) {
  for (const row of rows.filter((r) => !r.sent)) {
    provider.send(row.text, row.id);
    if (crash) return;                // dies before marking the row
    row.sent = true;
  }
}

const rows = [{ id: "evt-7", text: "A-1 paid", sent: false }];
const provider = new Provider();
relay(rows, provider, true);
relay(rows, provider);                // the restart
console.log(provider.inbox);          // [ 'A-1 paid' ]
```

2. Retry around a circuit breaker without wasted attempts

The SMS vendor is down. Four messages wait. The breaker opens after 2 failures. The retry allows 3 tries per message. This short breaker never closes again, and the pauses are left out.

#### 1. Retry Every Error **12 attempts**

The breaker protects the vendor: it gets only 2 calls. But the retry also retries `CircuitOpen`, which cannot succeed yet. With real pauses, the relay would wait for nothing.

```python
class CircuitOpen(Exception):
    pass

calls = attempts = failures = 0

def vendor():                         # the SMS service is down
    global calls
    calls += 1
    raise ConnectionError("down")

def breaker():                        # opens after 2 failures
    global failures
    if failures >= 2:
        raise CircuitOpen()
    try:
        vendor()
    except ConnectionError:
        failures += 1
        raise

def retry(send, retry_on, times=3):
    global attempts
    for n in range(times):
        attempts += 1
        try:
            return send()
        except retry_on:
            if n == times - 1:
                raise

for message in range(4):
    try:
        retry(breaker, Exception)     # retries every error
    except Exception:
        pass                          # the row stays unsent
print(calls, attempts)                # 2 12
```

```javascript
class CircuitOpen extends Error {}
let calls = 0, attempts = 0, failures = 0;

function vendor() {                   // the SMS service is down
  calls++;
  throw new TypeError("down");
}

function breaker() {                  // opens after 2 failures
  if (failures >= 2) throw new CircuitOpen();
  try {
    vendor();
  } catch (err) {
    failures++;
    throw err;
  }
}

function retry(send, retryOn, times = 3) {
  for (let n = 1; ; n++) {
    attempts++;
    try {
      return send();
    } catch (err) {
      if (n === times || !(err instanceof retryOn)) throw err;
    }
  }
}

for (let message = 0; message < 4; message++) {
  try {
    retry(breaker, Error);            // retries every error
  } catch {}                          // the row stays unsent
}
console.log(calls, attempts);         // 2 12
```

#### 2. Retry Only Network Errors **6 attempts**

`CircuitOpen` now goes straight up. The first message takes 3 attempts and the other three take 1 each. Network errors are `ConnectionError` in the Python code, and `TypeError` in the JavaScript code, which is what `fetch` throws for them.

```python
class CircuitOpen(Exception):
    pass

calls = attempts = failures = 0

def vendor():                         # the SMS service is down
    global calls
    calls += 1
    raise ConnectionError("down")

def breaker():                        # opens after 2 failures
    global failures
    if failures >= 2:
        raise CircuitOpen()
    try:
        vendor()
    except ConnectionError:
        failures += 1
        raise

def retry(send, retry_on, times=3):
    global attempts
    for n in range(times):
        attempts += 1
        try:
            return send()
        except retry_on:
            if n == times - 1:
                raise

for message in range(4):
    try:
        retry(breaker, ConnectionError)  # only network errors
    except Exception:
        pass                          # the row stays unsent
print(calls, attempts)                # 2 6
```

```javascript
class CircuitOpen extends Error {}
let calls = 0, attempts = 0, failures = 0;

function vendor() {                   // the SMS service is down
  calls++;
  throw new TypeError("down");
}

function breaker() {                  // opens after 2 failures
  if (failures >= 2) throw new CircuitOpen();
  try {
    vendor();
  } catch (err) {
    failures++;
    throw err;
  }
}

function retry(send, retryOn, times = 3) {
  for (let n = 1; ; n++) {
    attempts++;
    try {
      return send();
    } catch (err) {
      if (n === times || !(err instanceof retryOn)) throw err;
    }
  }
}

for (let message = 0; message < 4; message++) {
  try {
    retry(breaker, TypeError);        // only network errors
  } catch {}                          // the row stays unsent
}
console.log(calls, attempts);         // 2 6
```

<a id="39-how-to-approach"></a>

## 39. How to Approach Different Kinds of Design Problems

### Theory

Patterns are hard to recognise from their names and easy to recognise from their **symptoms**. This playbook starts from what you see in the code or the requirements, and works back to the pattern and the first safe step towards it.

#### When to Use It & How to Approach Problems with It

1. **Stuck on which pattern fits?** Start from the symptom: is it about creating, structure or behaviour?
2. **In a design question,** say what will change before you name any pattern.
3. **Two candidates look alike?** Compare who chooses and why, using the pairs that people mix up.
4. **Facing a 300-line function?** Add tests and extract functions first. A pattern comes last, as in [topic 36](#36-refactoring-to-patterns).

<a id="39-1-symptoms"></a>

#### From symptom to pattern

1. **the same `if/elif` on a type field in several methods** — *Likely pattern:* Strategy, or State if it changes over time; *First safe step:* characterisation tests, then one class per branch (section 36)
2. **a status field checked at the top of most methods** — *Likely pattern:* State; *First safe step:* draw the state diagram; write the transition table
3. **`ConcreteThing(...)` constructed in many files** — *Likely pattern:* Factory / registry; *First safe step:* route every construction through one function
4. **constructors with 8+ parameters, or half-built objects** — *Likely pattern:* Builder; *First safe step:* introduce a parameter object, then a builder with `build()` validation
5. **`get_instance()` everywhere, tests depend on run order** — *Likely pattern:* Dependency injection; *First safe step:* add a constructor parameter defaulting to the singleton (section 4)
6. **vendor types and errors in domain code** — *Likely pattern:* Adapter; *First safe step:* define the interface you wish you had; implement it over the SDK
7. **callers repeat the same 5 calls in the same order** — *Likely pattern:* Facade; *First safe step:* extract the sequence into one use-case function
8. **retry, cache or timing code copy-pasted around calls** — *Likely pattern:* Decorator; *First safe step:* wrap one call site; then move the others onto the wrapper
9. **expensive objects loaded "just in case"** — *Likely pattern:* Proxy (virtual); *First safe step:* load lazily behind the same interface
10. **"when X happens, also do Y and Z" requirements** — *Likely pattern:* Observer; *First safe step:* publish an event after the commit; move Y and Z into subscribers
11. **a need for undo, audit logs, queues or retries** — *Likely pattern:* Command; *First safe step:* represent the request as data with an ID
12. **checks that each may reject a request** — *Likely pattern:* Chain of Responsibility; *First safe step:* one middleware per check, with an explicit default at the end
13. **`for` loops that page through an API by hand** — *Likely pattern:* Iterator / generator; *First safe step:* hide paging behind a generator that yields items
14. **UI components that all update each other** — *Likely pattern:* Mediator; *First safe step:* route changes through one coordinator or rule table
15. **many new operations over a stable set of node types** — *Likely pattern:* Visitor / pattern matching; *First safe step:* a closed union and one function per operation
16. **business users who want to write their own rules** — *Likely pattern:* Interpreter + Specification; *First safe step:* a tiny grammar, a parser and an allow-list; never `eval`
17. **one subclass per *combination* of two features** — *Likely pattern:* Bridge / composition; *First safe step:* split each axis into its own interface
18. **millions of near-identical objects** — *Likely pattern:* Flyweight; *First safe step:* separate intrinsic from extrinsic state; cache the intrinsic part

<a id="39-2-decision-flow"></a>

#### Questions that pick the pattern

```text
Is the problem about CREATING objects?
    which class depends on config or input? ................ Factory / registry
    several objects that must come from the same family? ... Abstract Factory
    many optional parts, rules that span fields? ........... Builder
    copies of a configured template? ....................... Prototype
    exactly one, shared? ................................... one instance, injected

Is it about STRUCTURE: wrapping, combining, sharing?
    an interface that doesn't fit? ......................... Adapter
    too many calls to do one thing? ........................ Facade
    extra behaviour, same interface? ....................... Decorator
    laziness, permissions or remoteness? ................... Proxy
    a part-whole tree? ..................................... Composite
    two independent dimensions of variation? ............... Bridge
    huge numbers of near-identical objects? ................ Flyweight

Is it about BEHAVIOUR and communication?
    one step of an algorithm varies? ....................... Strategy (or a function)
    a fixed skeleton with varying steps? ................... Template Method
    "when X, also do Y"? ................................... Observer
    undo, queue, log, retry? ............................... Command
    behaviour depends on a lifecycle stage? ................ State
    a request passing through a series of checks? .......... Chain of Responsibility
    walking a collection or a stream lazily? ............... Iterator / generator
    many peers interacting in both directions? ............. Mediator
    save now, restore later? ............................... Memento
    many operations over a stable set of types? ............ Visitor / pattern matching
    users writing their own expressions? ................... Interpreter

None of the above, or nothing varies yet? .................. no pattern: write the plain code
```

<a id="39-3-red-flags"></a>

#### Red flags in a code review

1. **An interface with one implementation and no test fake.** Ask what second implementation is expected, and when.
2. **Class names built from pattern names.** `OrderStrategyFactoryManager` describes the plumbing, not the domain.
3. **A pattern without its intent.** A "Decorator" that changes the interface, or a "Facade" that holds business rules, is a different, unnamed thing.
4. **Hidden global state.** `get_instance()`, module-level mutable state, or `datetime.now()` deep inside business logic.
5. **Inheritance more than two levels deep,** or a subclass that overrides a method only to call `super()` with different arguments.
6. **Observers doing slow or irreversible work synchronously,** inside the publisher's transaction.
7. **Shallow copies of mutable templates,** and snapshots that hold references to live, mutable state.
8. **Anything that `eval`s, `exec`s or `new Function`s user input.**

> **Tip**
>
> When you aren't sure, **write the straightforward code first** and wait for the second and third change requests. They tell you which axis actually varies, and *that* tells you the pattern. Refactoring into a pattern with tests in place is cheap. Unwinding the wrong pattern after a year of other code has been built on it is not.

<a id="39-4-how-to-approach-a-design-question"></a>

#### How to approach a design question

Whether it is an interview or a planning meeting, the same order works. The pattern comes **fourth**, not first.

1. **Restate the problem with one example.** "A user uploads a photo, and three sizes appear." Ask what is out of scope.
2. **List what will change.** New formats? New providers? More steps? Ask which change is most likely. This is the most valuable question in the whole exercise.
3. **Write the simplest version first,** in five lines or with three boxes. Say what would hurt when the likely change arrives.
4. **Put a seam at that point,** and name the pattern together with its roles: "`Resizer` is the Strategy, and `UploadJob` is the Context."
5. **Walk through one change** to prove it. "To add WebP we write one class and add one line. Nothing else is edited."
6. **Say what it costs, and what you left out.** "There's one more file to open. I didn't add a plugin system, because nobody has asked for one."

> **Diagram:** `design-question-order` — In a Design Question, the Pattern Comes Fourth, Not First. restate → list changes → simplest version → seam and pattern name → walk a change → say the cost.

> **Interactive animation:** `design-walkthrough` — rendered by the page script in the HTML version.

<a id="39-5-what-to-draw-for-each-kind-of-problem"></a>

#### What to draw for each kind of problem

1. **Wrappers** (Adapter, Decorator, Facade, Proxy): nested boxes. Write the interface on the edge of each box. If two edges say the same thing, it's a Decorator or a Proxy.
2. **Lifecycles** (State): circles and arrows. Then make a grid of every state against every event, and fill in each cell, including "not allowed".
3. **Notifications** (Observer, Mediator, outbox): one vertical line per object, with time going down. Mark where the commit happens.
4. **Trees** (Composite, Visitor, Interpreter): the tree itself, with the answer written next to each node from the bottom up.
5. **Choices** (Strategy, factories): a table with one row per option and one column per thing that differs. If only one column differs, pass a value instead of an object.
6. **Lifetimes** (Singleton, scopes, pools): one bar per object on a timeline. A long bar that holds a short one is a bug.

<a id="39-6-pairs-that-people-mix-up"></a>

#### Pairs that people mix up

1. **Adapter or Facade?** An adapter fits an interface that *already exists*. A facade invents a simpler one.
2. **Decorator or Proxy?** A decorator adds and always calls through. A proxy decides whether to call at all.
3. **Strategy or State?** Strategy is chosen from outside. State changes itself.
4. **Strategy or Bridge?** Strategy varies one step. Bridge connects two whole hierarchies.
5. **Factory Method or Abstract Factory?** One product, or a matching family of products.
6. **Observer or Mediator?** An observer announces to unknown listeners. A mediator decides what each known part must do.
7. **Command or Strategy?** A command is *what* to do, and can be stored. A strategy is *how* to do it.
8. **Memento or Command, for undo?** Restore the old state, or run the opposite operation.

### Questions

1. Design a notification service with channels and retries

Design a notification service: e-mail, SMS and push; users choose their channels; failed sends are retried; marketing can add new message types every week.

#### 1. Separate What Changes When **Message types as data**

**What changes?** Message types change weekly, channels change yearly, and user preferences change all the time.

1. **Channels** are adapters behind one interface, `send(to, message)`, because each vendor's SDK is different.
2. **Message types** are *data*: a template with a name and a list of allowed channels. Something that changes weekly shouldn't need a deployment.
3. **Which channels to use** is a small routing function, from the user's preferences and the message type to a list of channels. That's a Strategy written as a function.
4. **Retries** are a Decorator around a channel, plus a queue of commands with IDs, so that a restart doesn't lose or repeat a message.
5. **The trigger** is an Observer: the order service publishes "order shipped" and knows nothing about notifications.

**Left out on purpose:** no Bridge, because message types are data and not a class hierarchy. If they later need behaviour of their own, add it then.

2. Design undo for a drawing app with shapes, groups, move, colour and delete.

#### 1. Composite Plus Commands **Two history stacks**

**What changes?** New kinds of shapes and new kinds of edits.

1. **Shapes and groups** form a Composite, so moving a group moves everything inside it.
2. **Each edit is a Command** with `apply` and `revert`. *Move* stores the distance, *Colour* stores the old colour, and *Delete* stores the removed shape and its position.
3. **History** is two stacks, and any new edit clears the redo stack.
4. **Dragging** creates hundreds of small moves, so merge consecutive moves of the same shape into one command.
5. **If the document is immutable,** all of this becomes simpler: history is a list of old versions that share unchanged parts, and no edit needs a `revert`.

Say the trade-off out loud: commands are small but need an exact inverse, while versions need no inverse but require immutable data everywhere.

3. Design a client for a slow, rate-limited, flaky API

Design a client for a third-party API that is slow, limited to 100 calls a minute, and sometimes down.

#### 1. Wrap Layers Outwards **100 calls a minute**

Start from the inside and wrap outwards. Every layer has the same interface, so each can be tested alone:

1. **Adapter:** turns the vendor's JSON and error codes into your own types.
2. **Timeout:** no call may wait forever.
3. **Retry** with growing, slightly random pauses, and only for errors that are safe to repeat.
4. **Circuit breaker:** stop calling when the service is clearly down.
5. **Rate limiter:** wait before the hundredth call instead of being blocked after it.
6. **Cache:** outermost, so a hit costs none of the above.

The position of the rate limiter deserves a sentence in an interview. If it sits *outside* the retry, repeated attempts aren't counted, and you can go over the limit. Moving it inside, next to the adapter, makes it count every real call. That is why "draw the layers and follow one failing request through them" is worth the two minutes.

> **Interactive animation:** `q-39-api-client`

4. Design a plugin system for third-party export formats

Design a plugin system: third parties add new export formats to your app without changing your code.

#### 1. Small Versioned Contract **No core code changes**

1. **Contract:** a small interface with a version number, such as `name`, `extensions` and `export(document) -> bytes`. Keep it tiny, because you can never take anything away again.
2. **Discovery:** a registry (section 6). In Python, packages announce themselves through *entry points* in `pyproject.toml`. In Node, use a naming rule or a list in the config file.
3. **Isolation:** wrap each plugin call, so that an error or a slow plugin doesn't take the app down. Report the plugin's name in the error.
4. **Data:** give plugins a read-only view of the document, not the live object.
5. **Test kit:** ship the contract tests (section 37), so authors can check their own plugin.

**The honest warning:** a plugin runs with your program's rights. If you don't trust the authors, a separate process or WebAssembly is needed, and that is a much bigger project.

5. Which pattern would you use on a 300-line function?

You are shown a 300-line function in a review and asked, "Which pattern would you use here?" How do you answer?

#### 1. Tests First, Then Extract **Pattern comes last**

"I don't know yet" is a good start, followed by a plan. First find the **tests**, or write a few that record what it does today. Then **extract functions** and give each a name, which needs no pattern at all and often solves the whole problem. Only then look for what repeats. The same `if` on a type in several places suggests a Strategy or State. Calls to vendors in the middle of rules suggest an Adapter and a pure core. Nested clean-up suggests a context manager. Naming a pattern before reading the code is the mistake the question is testing for.

<a id="40-mental-models"></a>

## 40. Mental Models & Visualisation Guide

### Theory

A pattern is easier to choose when you can draw it. For each kind of problem there is one picture and one sentence that must stay true: the **invariant**. When the code breaks that sentence, the design has a leak.

#### Picture 1: The Wall with One Door

Draw it when something is likely to change: a vendor, a format, a rule. Put the callers left, the changing parts right, and one interface between them. *Invariant: callers know only the door.* Adapter and Strategy both fit this picture.

> **Diagram:** `mm-one-door` — Callers Know the Door, Never What Is Behind It. `checkout` and `invoices` → `Sender.send()` → `EmailAdapter`, `SmsAdapter` or `FakeSender`.

#### Picture 2: The Rings Around a Core

Draw it for wrappers. A call goes in through each ring and the answer comes back out. *Invariant: every ring has the same interface.* The order of the rings changes the behaviour, so write it down.

> **Diagram:** `mm-rings` — Same Interface at Every Ring, and the Order Matters. `send()` → logging → retry → breaker → real sender.

#### Picture 3: Who Picks?

Draw the object that holds the swappable part, and an arrow from whoever changes it. *Invariant: you can name who chooses.*

```text
Strategy:  caller or config ----picks----> [context] ---> [algorithm]
State:     event ----> [context] ---> [state] --replaces itself--> [next state]
```

#### Picture 4: Circles and Arrows

Draw it for orders, subscriptions and jobs. *Invariant: the object is in exactly one state, and only drawn arrows are allowed.*

```text
trialing --convert--> active <--paid / failed--> past_due
    \                   |                          /
     +----------------> cancelled <---------------+
```

#### Picture 5: One Source, Many Listeners

Draw it when one change must reach several parts. *Invariant: the source knows only its list.* Draw the unsubscribe arrow too. A missing one means a memory leak.

```text
price ---> [ badge, log, chart ]   <--- subscribe / unsubscribe
```

#### Picture 6: The Tree

Draw it for folders, menus and price rules. *Invariant: a leaf and a group answer the same call.*

```text
box.total()
  +-- item.total()        leaf
  +-- box.total()         group
        +-- item.total()
```

#### Picture 7: Two Stacks

Draw it for undo and redo. *Invariant: a new command empties the redo stack.*

```text
undo: [ type A | type B ]        redo: [ ]
press undo  ->  undo: [ type A ]   redo: [ type B ]
```

#### Picture 8: The Timeline with a Crash

Draw the steps in a row and put a cross between two of them. *Invariant: after a restart, repeating a step does no harm.*

```text
save --X--> send --X--> mark sent
```

#### How a New Condition Changes the Picture

1. **A second vendor arrives:** the direct arrow to the vendor becomes a door with two adapters.
2. **The choice changes while the object lives:** a strategy box becomes circles and arrows.
3. **A side effect must survive a crash:** the call becomes a row in an outbox, plus a relay.
4. **The work crosses processes:** the command object becomes plain data with an ID.
5. **A second case never arrives:** remove the door and draw one direct arrow again.

> **Tip**
>
> Draw the change you expect in a different colour. If nothing is coloured, you may not need a pattern.

<a id="41-tips-and-pitfalls"></a>

## 41. Tips, Heuristics & Common Pitfalls

### Theory

These rules come from the topics of this course. Treat the numbers as signals to look, not as laws.

#### Rules of Thumb with Numbers

1. **First case:** write it. **Second:** copy it. **Third:** extract the shared part.
2. **A constructor with 8 or more parameters?** Think about a Builder or a parameter object.
3. **A transition table with more than about 20 transitions?** Consider a state machine library.
4. **6 levels of inheritance to follow one method?** Flatten them and compose.
5. **An interface with one implementation and no test double?** Delete it until it is needed.
6. **Two candidate patterns?** Compare who chooses and why, not the class diagram.

#### Classic Mistakes and Their Repair

1. **Naming the pattern first:** say what will change first.
2. **`get_instance()` inside methods:** pass the object in through the constructor.
3. **A lazy singleton without a lock:** use a module-level object, or lock and check twice.
4. **Trusting `functools.cache` to create only once:** two threads can both run the function on the first call.
5. **Inheriting to reuse code:** hold the object and forward the calls.
6. **A vendor error in business code:** translate it in the adapter.
7. **Business rules in a facade:** move them into domain objects.
8. **A decorator that forgets to forward a method:** put forwarding in one base class.
9. **A caching proxy outside a permission check:** check permission first.
10. **An observer that never unsubscribes:** return an unsubscribe function.
11. **A plain `weakref.ref` to a bound method:** it is dead at once. Use `weakref.WeakMethod`.
12. **Booleans such as `is_paid` and `is_cancelled`:** use one state value.
13. **Sending live objects to a queue:** send data and an ID.
14. **Publishing an event before the commit:** use an outbox.
15. **A Null Object for a real failure:** raise an error instead.
16. **A fake that drifts from the real class:** run the same contract test on both.

#### Debugging Shortcuts

1. **A test passes alone but fails in the suite:** look for shared global state.
2. **A handler runs twice:** something subscribed twice.
3. **The second loop over a generator is empty:** it is used up. Create a new one.
4. **Every callback in a Python loop sees the last value:** bind it with `lambda i=i: i`.
5. **`this` is `undefined` in a JavaScript callback:** you passed a method without its object. Use `bind` or an arrow function.
6. **An observer is skipped:** the list changed during the loop. Loop over a copy.
7. **A change in a clone shows in the original:** the copy was shallow.

#### Edge Cases to Test Every Time

1. No observers, no strategy found, an empty composite.
2. An unknown key in a registry or route table.
3. An event that the current state does not allow.
4. The same command or message twice.
5. A failure in the middle of a macro command, and in its undo.
6. A listener that throws: do the others still run?
7. Two threads or two requests on the first use of a lazy object.

> **Warning**
>
> Every pattern adds a step to follow. If you cannot name the change it makes cheap, leave it out.

<a id="42-cheat-sheet"></a>

## 42. Cheat Sheet, Templates & Where to Go Next

### Theory

The whole course, compressed for revision. Every row links back to its section through the sidebar.

<a id="38-1-gof-patterns"></a>

#### The 23 Gang of Four patterns

1. **Factory Method** — *Kind:* creational; *Intent in one line:* a subclass decides which product to create; *Idiomatic Python / TypeScript:* override a `create_x()` hook, or inject a factory function
2. **Abstract Factory** — *Kind:* creational; *Intent in one line:* create families of objects that must match; *Idiomatic Python / TypeScript:* one factory object or module per family
3. **Builder** — *Kind:* creational; *Intent in one line:* assemble step by step, validate once; *Idiomatic Python / TypeScript:* fluent builder; `dataclasses.replace` or spread for small cases
4. **Prototype** — *Kind:* creational; *Intent in one line:* make new objects by copying a configured one; *Idiomatic Python / TypeScript:* explicit `clone()`; `copy.deepcopy`; `structuredClone` for plain data
5. **Singleton** — *Kind:* creational; *Intent in one line:* one instance with global access; *Idiomatic Python / TypeScript:* a module-level object, passed in by injection
6. **Adapter** — *Kind:* structural; *Intent in one line:* make an existing class fit an interface you need; *Idiomatic Python / TypeScript:* a wrapper that translates calls, values, errors and units
7. **Bridge** — *Kind:* structural; *Intent in one line:* let an abstraction and its implementation vary independently; *Idiomatic Python / TypeScript:* the abstraction holds an implementor with primitive operations
8. **Composite** — *Kind:* structural; *Intent in one line:* treat leaves and groups the same way in a tree; *Idiomatic Python / TypeScript:* a recursive method on a shared interface; iterative for deep trees
9. **Decorator** — *Kind:* structural; *Intent in one line:* add behaviour and keep the interface; *Idiomatic Python / TypeScript:* a forwarding wrapper class; `@decorator` for functions
10. **Facade** — *Kind:* structural; *Intent in one line:* one simple entry point to a subsystem; *Idiomatic Python / TypeScript:* a use-case function or application service
11. **Flyweight** — *Kind:* structural; *Intent in one line:* share immutable state between many objects; *Idiomatic Python / TypeScript:* a cached factory; `sys.intern`; typed arrays for extrinsic state
12. **Proxy** — *Kind:* structural; *Intent in one line:* control access to the real object; *Idiomatic Python / TypeScript:* a wrapper class; `__getattr__`; JavaScript `Proxy`
13. **Chain of Responsibility** — *Kind:* behavioural; *Intent in one line:* pass a request along handlers until one deals with it; *Idiomatic Python / TypeScript:* a middleware list; successor links
14. **Command** — *Kind:* behavioural; *Intent in one line:* turn a request into an object; *Idiomatic Python / TypeScript:* a closure in-process; data plus a handler registry across processes
15. **Interpreter** — *Kind:* behavioural; *Intent in one line:* evaluate sentences of a small language; *Idiomatic Python / TypeScript:* AST classes plus a recursive-descent parser
16. **Iterator** — *Kind:* behavioural; *Intent in one line:* sequential access without exposing the structure; *Idiomatic Python / TypeScript:* generators; `__iter__`; `[Symbol.iterator]`
17. **Mediator** — *Kind:* behavioural; *Intent in one line:* peers coordinate through one hub; *Idiomatic Python / TypeScript:* a controller object or a rule table
18. **Memento** — *Kind:* behavioural; *Intent in one line:* an opaque snapshot to restore later; *Idiomatic Python / TypeScript:* a frozen dataclass; immutable, shared state
19. **Observer** — *Kind:* behavioural; *Intent in one line:* notify dependents when something changes; *Idiomatic Python / TypeScript:* a callback list; `EventTarget`; signals
20. **State** — *Kind:* behavioural; *Intent in one line:* behaviour changes with internal state; *Idiomatic Python / TypeScript:* state classes, or a transition table with guards
21. **Strategy** — *Kind:* behavioural; *Intent in one line:* interchangeable algorithms; *Idiomatic Python / TypeScript:* pass a function, or an object for configured strategies
22. **Template Method** — *Kind:* behavioural; *Intent in one line:* a fixed skeleton with overridable steps; *Idiomatic Python / TypeScript:* a base class with hooks, or the steps passed as functions
23. **Visitor** — *Kind:* behavioural; *Intent in one line:* add operations without changing element classes; *Idiomatic Python / TypeScript:* `match` or a discriminated union with an exhaustive `switch`

<a id="38-2-beyond-gof"></a>

#### Beyond the catalogue

1. **Dependency Injection** — *Intent in one line:* collaborators are passed in, built once in a composition root; *Section:* 5
2. **Null Object** — *Intent in one line:* a do-nothing implementation instead of `None` checks; *Section:* 32
3. **Value Object** — *Intent in one line:* small, immutable, equal by value, valid by construction; *Section:* 32
4. **Specification** — *Intent in one line:* business rules as combinable predicate objects; *Section:* 32
5. **Repository** — *Intent in one line:* a collection-like interface over persistence, owned by the domain; *Section:* 33
6. **Unit of Work** — *Intent in one line:* track changes and commit them in one transaction; *Section:* 33
7. **Functional core, imperative shell** — *Intent in one line:* pure decisions inside, effects at the edge; *Section:* 34
8. **Humble Object** — *Intent in one line:* move logic out of hard-to-test boundaries; *Section:* 37
9. **Object Pool** — *Intent in one line:* lend expensive objects to one user at a time; *Section:* 23
10. **Circuit Breaker** — *Intent in one line:* stop calling a service that keeps failing; *Section:* 24
11. **Transactional Outbox** — *Intent in one line:* commit data and its event together; *Section:* 33
12. **Strangler Fig** — *Intent in one line:* replace a large system piece by piece; *Section:* 36

<a id="38-3-same-shape"></a>

#### Same shape, different intent

```text
A wrapper with the SAME interface as what it wraps
    adds behaviour around calls ......................... Decorator
    controls access, creation or location ............... Proxy

A wrapper with a DIFFERENT interface
    conforms to an interface that already exists ........ Adapter
    invents a simpler interface over many parts ......... Facade

An object holding a swappable collaborator
    one algorithm, chosen from outside .................. Strategy
    swapped by the object itself as it changes .......... State
    a whole second hierarchy, designed up front ......... Bridge

A tree of objects behind one interface
    leaves and groups answer the same calls ............. Composite
    nodes of a small language, evaluated ................ Interpreter
    operations kept outside the node classes ............ Visitor

Requests flowing through objects
    each handler may stop or pass it on ................. Chain of Responsibility
    the request itself is a storable, undoable object ... Command
    peers talk through one coordinator .................. Mediator
    one subject broadcasts to many listeners ............ Observer
```

<a id="38-4-principles"></a>

#### The principles underneath

1. **Encapsulate what varies.** Find the axis of change and put it behind a seam.
2. **Program to an interface, not an implementation.** Depend on capabilities, not on vendors or concrete classes.
3. **Favour composition over inheritance.** Inherit for a true is-a with designed hooks; compose for everything else.
4. **Single responsibility.** One module answers to one actor.
5. **Open/closed.** Make the *expected* changes by adding code, not by editing tested code.
6. **Liskov substitution.** A subtype keeps every promise its parent made.
7. **Interface segregation.** Clients depend only on the methods they use.
8. **Dependency inversion.** Policy owns the interfaces, and details implement them.
9. **YAGNI and the rule of three.** Add the abstraction when the second or third real case arrives, not before.

> **Key idea**
>
> Every row in these tables is a way to make one kind of change cheap, and every one of them costs some indirection. The skill isn't knowing all 23. It's recognising **which kind of change your code actually faces**, and picking the one pattern, or the plain function, that makes that change cheap.

#### Where to Go Next

Reading about patterns builds vocabulary. Judgement comes from *applying* them to real code and living with the consequences. This six-week plan alternates reading with deliberate practice, and each week ends with something you can show in a code review.

<a id="40-1-six-weeks"></a>

#### Six weeks, one theme a week

1. **Week 1 — Core Principles & Formal Foundations (sections 1–3, 16–18).** Take a large class from your own codebase. List the *actors* who request changes to it (SRP), find one flag argument (control coupling), and draw its class diagram. Exercise: split one class by actor, with tests passing before and after.
2. **Week 2 — Creational & DI (sections 4–7, 19–20).** Find one `get_instance()` or hidden `new` and replace it with constructor injection, using the three-step migration from section 4. Write a test data builder for your most-used domain object. Exercise: build the toy DI container from section 5 and make it detect a captive dependency.
3. **Week 3 — Structural (sections 8–10, 21–24).** Wrap one vendor SDK behind an adapter you own, with contract tests that run against both a fake and the real service. Add retries as a decorator rather than inline code. Exercise: find and fix an N+1 query with eager loading.
4. **Week 4 — Everyday Behavioural (sections 11–14, 25–26).** Refactor one type-code `switch` into strategies, following section 36's steps. Model one entity's lifecycle as a transition table with exhaustive pair tests. Exercise: write a middleware pipeline with an error lane.
5. **Week 5 — Deeper Behavioural (sections 27–31).** Replace a hand-written pagination loop with a generator. Write the rule-language parser and interpreter from section 31, then add an `in` operator. Exercise: rewrite a Visitor as a discriminated union with an exhaustiveness check.
6. **Week 6 — Judgement (sections 32–37).** Find one speculative abstraction in your codebase and delete it. Restructure one job into a functional core and an imperative shell. Exercise: the Gilded Rose kata below, using a golden master test first.

<a id="40-2-katas"></a>

#### Refactoring katas worth doing

1. 🏪 [Gilded Rose](https://github.com/emilybache/GildedRose-Refactoring-Kata) — a legendary tangle of nested conditionals. Golden master first, then Strategy or polymorphism. Available in dozens of languages, including Python and TypeScript.
2. 🦜 [Parrot](https://github.com/emilybache/Parrot-Refactoring-Kata) — a short exercise in replacing a type-code `switch` with polymorphism.
3. 🎾 [Tennis](https://github.com/emilybache/Tennis-Refactoring-Kata) — three badly written implementations of one scoring rule. Practise small, safe steps and naming.
4. ✈️ [Trip Service](https://github.com/sandromancuso/trip-service-kata) — legacy code with a hidden singleton and a static call. Practise creating seams and characterisation tests.

<a id="40-3-reading"></a>

#### Reading list

1. *Design Patterns: Elements of Reusable Object-Oriented Software* — Gamma, Helm, Johnson, Vlissides (1994). The original catalogue. Read chapters 1 and 2 closely, and use the rest as a reference.
2. *Head First Design Patterns* (2nd edition, 2020) — Freeman and Robson. The friendliest first read, with Java examples that translate easily.
3. *Refactoring* (2nd edition, 2018) — Martin Fowler. The catalogue of small, safe steps, with JavaScript examples.
4. *Refactoring to Patterns* — Joshua Kerievsky (2004). How to arrive at, or leave, each pattern by refactoring.
5. *Working Effectively with Legacy Code* — Michael Feathers (2004). Seams and characterisation tests: how to get untested code under test.
6. *Patterns of Enterprise Application Architecture* — Martin Fowler (2002). Repository, Unit of Work, Identity Map and the rest of the application-level patterns.
7. *Architecture Patterns with Python* — Harry Percival and Bob Gregory (2020). Repository, Unit of Work, message bus and dependency injection built step by step. Free to read at [cosmicpython.com](https://www.cosmicpython.com/).

<a id="40-4-where-next"></a>

#### Where to go next

1. 📚 Browse the [Design Patterns Courses catalog](design-patterns-courses.html).
2. 🧭 [Refactoring.Guru — Design Patterns](https://refactoring.guru/design-patterns) — an illustrated reference for every GoF pattern, with code in many languages.
3. 🐍 [Brandon Rhodes — Python Design Patterns](https://python-patterns.guide/) — which patterns matter in Python, and which a language feature replaces.
4. 🧠 [Peter Norvig — Design Patterns in Dynamic Languages](https://norvig.com/design-patterns/) — the 1996 talk showing how 16 of the 23 patterns simplify with first-class functions.

> *"Favor object composition over class inheritance."* — Gamma, Helm, Johnson & Vlissides, *Design Patterns* (1994)

