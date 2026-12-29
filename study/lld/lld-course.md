<!--
Source: lld-course.html
Title: Low Level Design Course | TechToday
Description: A complete Low Level Design (LLD) course from Basic foundations (Parnas information hiding, Ousterhout deep modules, GRASP, UML, DDD aggregates, type-driven design, Design by Contract, SOLID, API design, hexagonal boundaries, Vending Machine, Parking Lot, Board Game Engine) to Advanced depth (concurrency primitives, lock striping, CAS, idempotency, backpressure, resilience, Cache, Rate Limiter, Logging, Scheduler, Pub/Sub, Rules Engine, Elevator, Movie Booking, Interval Reservations, Ride-Hailing, Food Delivery, Splitwise, Double-Entry Ledger, Chess, File System, testability, refactoring, playbooks and cheat sheet) with 111 worked questions, class diagrams, interactive animations and runnable Python and JavaScript code.
Theme-color: #0b0d10
Stylesheets: lld-study.css, ../../site-header.css
Scripts: lld-viz.js, lld-diagrams.js, lld-study.js
Back-href: lld-courses.html
Back-label: Low Level Design Courses
Footer: Low Level Design Course
-->

Navigation: [TechToday](../../index.html) · [← Low Level Design Courses](lld-courses.html)

<a id="lld-course"></a>

# Low Level Design

Low Level Design (LLD) is the discipline of turning ambiguous product requirements into clean, modular, bug-resistant code whose invariants hold under real traffic and shifting business rules. Start with **Basic** (15 topics) for first-principles modularity, domain modeling, contracts, API ergonomics and starter systems, then continue to **Advanced** (27 topics) for concurrency design, resilience, infrastructure libraries, contention-heavy case studies, refactoring and a complete problem-solving toolkit. Every teaching topic has three worked questions, and Topic 39 lists 42 common design prompts to practise on. Expand any topic, solution or animation to explore step by step.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What Low Level Design Really Is: Managing Complexity](#1-what-lld-is)
2. [Requirements, Use Cases, Invariants & Scope Boundaries](#2-requirements-and-invariants)
3. [Deep Modules, Information Hiding & Avoiding Classitis](#3-deep-modules-and-information-hiding)
4. [Assigning Responsibilities: OOP Pillars & GRASP Principles](#4-oop-and-grasp)
5. [Visualizing Designs: Class, Sequence & State Diagrams in Practice](#5-uml-in-practice)
6. [Rich Domain Modeling: Entities, Value Objects & Aggregates](#6-domain-modeling-and-aggregates)
7. [Type-Driven Design: Parse Don't Validate & Unrepresentable Illegal States](#7-type-driven-design)
8. [Design by Contract & SOLID Principles in Practice](#8-contracts-and-solid)
9. [Designing Clean APIs, Error Contracts & Defining Errors Out of Existence](#9-api-and-error-design)
10. [Architecture Inside a Service: Hexagonal Boundaries, Functional Core & Storage Mapping](#10-boundaries-and-storage)
11. [Applying Core Patterns Without Over-Engineering](#11-applying-core-patterns)
12. [State Machines & Lifecycle Modeling: Vending Machine](#12-vending-machine)
13. [Resource Allocation & Pluggable Policies: Parking Lot System](#13-parking-lot)
14. [Turn-Based Rules & Extensible Engines: Board Game Engine](#14-board-game-engine)
15. [Basic Recap](#15-basic-recap)

**Advanced**

16. [Designing Thread-Safe Classes: Immutability, Confinement & Safe Publication](#16-thread-safe-class-design)
17. [Synchronization Primitives: Mutexes, Read-Write Locks, Semaphores & Condition Variables](#17-synchronization-primitives)
18. [Optimistic vs Pessimistic Concurrency, CAS, Versioning & Idempotency](#18-optimistic-pessimistic-idempotency)
19. [Deadlocks, Livelocks, Starvation, Lock Ordering & Backpressure](#19-deadlocks-and-backpressure)
20. [Domain Events, Pub/Sub Decoupling & Resilience Primitives](#20-events-and-resilience)
21. [In-Memory Cache Engine: LRU, LFU, TTL & Striped Concurrency](#21-in-memory-cache)
22. [Rate Limiter Library: Token Bucket, Leaky Bucket & Sliding Window](#22-rate-limiter)
23. [Asynchronous Logging & Telemetry Sink Pipeline](#23-logging-framework)
24. [Thread Pool, Task Scheduler & Delayed Job Queue](#24-task-scheduler)
25. [In-Memory Pub/Sub Broker & Consumer Groups](#25-pubsub-broker)
26. [Rule-Driven Pricing, Promotion & Notification Engine](#26-rules-and-notification-engine)
27. [Elevator Control & Dispatch System](#27-elevator-system)
28. [Movie Ticket Booking System: Seat Holds, TTL Expiry & Payment Coordination](#28-movie-ticket-booking)
29. [Interval Reservation System: Hotel & Car Rental Booking](#29-interval-reservation-system)
30. [Ride-Hailing Dispatch System: Spatial Indexing, Matching & Trip FSM](#30-ride-hailing-dispatch)
31. [Food Delivery & Multi-Actor Fulfillment System](#31-food-delivery)
32. [Splitwise Expense-Sharing & Debt-Simplification Engine](#32-splitwise)
33. [Digital Wallet, ATM & Double-Entry Ledger System](#33-wallet-and-ledger)
34. [Chess Game Engine: Complex Rule Validation, Check & Replay](#34-chess-engine)
35. [In-Memory File System & Composable Search Engine](#35-in-memory-file-system)
36. [Collaborative Undo/Redo Document Editor & Q&A Platform Modeling](#36-editor-and-social-modeling)
37. [Testability by Design: Fakes, Deterministic Clocks, Property & Contract Tests](#37-testability-by-design)
38. [Code Smells, Refactoring Legacy LLD & Evolving Public APIs Safely](#38-refactoring-and-api-evolution)
39. [How to Approach & Solve Different Kinds of LLD Problems](#39-problem-solving-playbook)
40. [Mental Models & Visualisation Guide for LLD](#40-mental-models-and-visualisation)
41. [Machine Coding Execution, Practical Tips & Common LLD Pitfalls](#41-tips-and-pitfalls)
42. [LLD Cheat Sheet, Reusable Blueprints & Where to Go Next](#42-cheat-sheet)

---

<a id="basic"></a>

## Basic

The fifteen foundational topics every software engineer relies on daily: managing complexity, scoping invariants, deep modules, GRASP responsibility assignment, UML sketches, DDD aggregates, type-driven modeling, Design by Contract, SOLID, clean APIs, hexagonal boundaries, pragmatic patterns, and three complete starter systems. Stop after Basic and you can design clean, extensible single-process modules with confidence.

<a id="unit-1"></a>

## Unit 1 — Fighting Complexity: Modularity, Responsibilities & Visual Thinking

Why software rots, how to decompose a system by hidden design decisions rather than execution steps, who should own each method, and how to sketch designs quickly before coding.

---

<a id="1-what-lld-is"></a>

## 1. What Low Level Design Really Is: Managing Complexity

### Theory

- **Primary Enemy** `Complexity` <!-- bad -->
- **Root Causes** `Dependencies + Obscurity` <!-- ok -->
- **Core Goal** `Localized Change` <!-- great -->
- **Best Habit** `Design It Twice` <!-- great -->

**Low Level Design (LLD)** is the craft of decomposing a single service, library or subsystem into modules, data structures, interfaces and state transitions so that a team can understand, test and evolve it over years without breaking invariants. Whereas High Level Design (HLD) decides *which machines, queues and databases talk across the network*, LLD decides *what lives inside each process* — the class boundaries, ownership of state, error contracts and concurrency rules.

1. **Complexity is the real bottleneck.** Following John Ousterhout (*A Philosophy of Software Design*), complexity is anything that makes software hard to understand or modify. It shows up in three symptoms: **change amplification** (a tiny tweak edits ten files), **cognitive load** (you must hold half the codebase in working memory to change one function), and **unknown unknowns** (it is not obvious which piece of code must be updated).
2. **Complexity has exactly two root causes: dependencies and obscurity.** A *dependency* exists whenever code cannot be understood or changed in isolation. *Obscurity* exists when important information (invariants, side effects, unit conventions) is missing or non-obvious.
3. **Decompose by design decisions likely to change, not by execution order.** In his seminal 1972 paper, David Parnas showed that splitting a system along flowchart steps (*Read → Parse → Transform → Write*, called **temporal decomposition**) leaks data-format knowledge across every stage. Splitting by *hidden design decisions* (one module owns the storage format; callers only ask semantic questions) isolates change to one module.
4. **Strategic programming beats tactical patching.** Tactical programming ("just hack it in so tests pass today") saves ten minutes now and compounds complexity every week. Strategic programming spends an extra 10–20% up front on clean boundaries so future features stay fast.
5. **Design it twice.** Never commit to your first class diagram. Sketch two genuinely different decompositions (for example, state-centric vs event-centric), list what each makes easy and painful, and pick the cleaner boundary.

#### Temporal Decomposition vs Information-Hiding Decomposition

1. **Temporal decomposition** splits code by *when* steps run: `OrderReader`, `OrderValidator`, `OrderPricer`, `OrderWriter`. If the order representation changes (for instance, adding tax-exempt line items), all four classes change together.
2. **Information-hiding decomposition** splits code by *secret knowledge*: `Order` hides line-item storage and invariants; `TaxPolicy` hides regional tax rules; `OrderRepository` hides persistence encoding. Changing tax rules touches only `TaxPolicy`.

> **Diagram:** `schema-change-one-module` — One JSON key renamed: 4 modules edited vs 1. Split by time steps: the change `line_items` → `lines` hits `OrderReader`, `OrderValidator`, `OrderPricer` and `OrderWriter` (4 edits). Split by secret: the same change hits `OrderSerializer` only; `Order` and `TaxPolicy` stay untouched (1 edit).

> **Analogy** 🎬
>
> **Picture it — a car's steering wheel vs exposed linkage rods**
>
> A driver turns one steering wheel regardless of whether the car uses hydraulic power steering, electric assist, or steer-by-wire. The steering column hides a complex, evolving mechanism behind a narrow, stable interface. Good LLD builds steering wheels between parts of your codebase so changing the engine does not require relearning how to steer.

> **Interactive animation:** `lld-complexity-decomp`

#### When to Use It & How to Approach Problems with It

1. **Ask "what is likely to change?" before naming a single class.** List the 3–4 axes of volatility (pricing rules, storage backend, notification channel, dispatch algorithm).
2. **Draw one box per secret.** Every volatile decision gets its own module behind a narrow interface.
3. **Compare two candidate boundaries.** Ask: "If requirement X changes next sprint, how many files do I edit in Design A vs Design B?"

```python
# Comparing temporal decomposition (leaked format) vs information hiding (localized secret)
class Invoice:
    """Hides line-item storage and total calculation behind one cohesive boundary."""

    def __init__(self, items):
        self._items = list(items)  # (name, unit_cents, qty)

    def subtotal_cents(self):
        return sum(price * qty for _, price, qty in self._items)


class FlatTaxPolicy:
    def __init__(self, rate):
        self._rate = rate

    def tax_cents(self, subtotal_cents):
        return round(subtotal_cents * self._rate)


inv = Invoice([("Book", 1500, 2), ("Pen", 250, 3)])
tax = FlatTaxPolicy(0.10)
print(inv.subtotal_cents(), tax.tax_cents(inv.subtotal_cents()))  # 3750 375
```

```javascript
// Comparing temporal decomposition (leaked format) vs information hiding (localized secret)
class Invoice {
    #items; // [name, unitCents, qty] - hidden behind one boundary
    constructor(items) { this.#items = [...items]; }
    subtotalCents() { return this.#items.reduce((sum, [, price, qty]) => sum + price * qty, 0); }
}

class FlatTaxPolicy {
    constructor(rate) { this.rate = rate; }
    taxCents(subtotalCents) { return Math.round(subtotalCents * this.rate); }
}

const inv = new Invoice([["Book", 1500, 2], ["Pen", 250, 3]]);
const tax = new FlatTaxPolicy(0.10);
console.log(inv.subtotalCents(), tax.taxCents(inv.subtotalCents()));  // 3750 375
```

- **Strength — Predictable change cost.** Each requirement tweak maps to one obvious owner instead of a codebase-wide grep.
- **Weakness — Slight upfront design time.** Requires 5–10 minutes of boundary thinking before writing code.

> **Key idea**
>
> Good LLD is not about maximizing the number of classes or design patterns. It is about **minimizing the number of places a future change must touch** while keeping every invariant obvious.

> **Interview**
>
> When an interviewer asks "Why did you separate `PricingPolicy` from `Order`?", answer in Parnas terms: "Because pricing rules vary independently from order lifecycle state; hiding each behind its own interface prevents change amplification."

### Questions

1. Refactoring a Monolithic Checkout Script into Change-Isolated Modules **Change Amplification**

```text
Scenario: A 40-line checkout function parses a raw dict, computes discounts, formats an
email receipt, and writes a CSV line. Product now wants: (a) a new VIP discount tier,
and (b) JSON audit logs alongside CSV.
Design two approaches and contrast how many units change when a new discount or sink is added.
```

#### 1. Procedural / Temporal Script (Baseline) **Coupled · High Change Amplification**

Putting parsing, pricing and formatting in one procedure works for a prototype, but every new discount tier or output sink forces edits inside the same branching function and risks breaking unrelated logic.

```python
# Approach 1: Monolithic procedural script (tactical baseline)
def checkout_script(order_dict, tier, output_format):
    subtotal = sum(item["price"] * item["qty"] for item in order_dict["items"])
    if tier == "VIP":
        total = round(subtotal * 0.85)
    else:
        total = subtotal
    if output_format == "csv":
        return f"{order_dict['id']},{total}"
    return f'{{"id":"{order_dict["id"]}","total":{total}}}'


sample = {"id": "ORD-1", "items": [{"price": 1000, "qty": 2}]}
print(checkout_script(sample, "VIP", "csv"))   # ORD-1,1700
print(checkout_script(sample, "VIP", "json"))  # {"id":"ORD-1","total":1700}
# Trade-off: 1 function, but every new tier or sink edits and re-tests the whole function.
```

```javascript
// Approach 1: Monolithic procedural script (tactical baseline)
function checkoutScript(orderObj, tier, outputFormat) {
    const subtotal = orderObj.items.reduce((s, it) => s + it.price * it.qty, 0);
    const total = tier === "VIP" ? Math.round(subtotal * 0.85) : subtotal;
    if (outputFormat === "csv") return `${orderObj.id},${total}`;
    return JSON.stringify({ id: orderObj.id, total });
}

const sample = { id: "ORD-1", items: [{ price: 1000, qty: 2 }] };
console.log(checkoutScript(sample, "VIP", "csv"));   // ORD-1,1700
console.log(checkoutScript(sample, "VIP", "json"));  // {"id":"ORD-1","total":1700}
// Trade-off: Simple at day 1, but pricing and formatting changes collide in one function.
```

#### 2. Information-Hiding Decomposition (Optimal) **Localized Change · 1 Module per Secret**

Identify the two independent axes of change — **discount policy** and **output formatter** — and hide each behind a narrow callable/interface. `CheckoutService` orchestrates them without knowing any discount math or serialization syntax.

```python
# Approach 2: Decompose by hidden design decisions (Parnas / Ousterhout)
# Secret 1: Discount calculation rule. Secret 2: Audit record encoding.
class VipDiscount:
    def apply(self, subtotal_cents):
        return round(subtotal_cents * 0.85)


class CsvFormatter:
    def format(self, order_id, total_cents):
        return f"{order_id},{total_cents}"


class JsonFormatter:
    def format(self, order_id, total_cents):
        return f'{{"id":"{order_id}","total":{total_cents}}}'


class CheckoutService:
    def __init__(self, discount_policy, formatter):
        self._discount = discount_policy
        self._formatter = formatter

    def process(self, order_id, items):
        subtotal = sum(price * qty for price, qty in items)
        total = self._discount.apply(subtotal)
        return self._formatter.format(order_id, total)


items = [(1000, 2)]
print(CheckoutService(VipDiscount(), CsvFormatter()).process("ORD-1", items))   # ORD-1,1700
print(CheckoutService(VipDiscount(), JsonFormatter()).process("ORD-1", items))  # {"id":"ORD-1","total":1700}
# Trade-off: Adding a HolidayDiscount or ParquetFormatter touches 0 lines of CheckoutService.
```

```javascript
// Approach 2: Decompose by hidden design decisions (Parnas / Ousterhout)
const vipDiscount = { apply: (subtotal) => Math.round(subtotal * 0.85) };
const csvFormatter = { format: (id, total) => `${id},${total}` };
const jsonFormatter = { format: (id, total) => JSON.stringify({ id, total }) };

class CheckoutService {
    constructor(discountPolicy, formatter) {
        this.discount = discountPolicy;
        this.formatter = formatter;
    }

    process(orderId, items) {
        const subtotal = items.reduce((s, [price, qty]) => s + price * qty, 0);
        const total = this.discount.apply(subtotal);
        return this.formatter.format(orderId, total);
    }
}

const items = [[1000, 2]];
console.log(new CheckoutService(vipDiscount, csvFormatter).process("ORD-1", items));   // ORD-1,1700
console.log(new CheckoutService(vipDiscount, jsonFormatter).process("ORD-1", items));  // {"id":"ORD-1","total":1700}
// Trade-off: Pricing rules and serialization formats evolve independently without touching CheckoutService.
```

> **Interactive animation:** `q-checkout-decomp`

2. Applying "Design It Twice" to a Notification Preference Store **Interface Depth**

```text
Scenario: Users can mute email/SMS alerts per category ("billing", "marketing").
Compare two API designs: (A) exposing raw mutable preference dicts to callers vs
(B) hiding preference resolution behind a deep `NotificationPreferences` object.
```

#### 1. Exposing Raw Nested Maps (Leaky Design) **High Cognitive Load**

Callers must remember dict key names, default-value semantics (`True` when missing?), and global mute precedence in every call site.

```python
# Approach 1: Leaky raw dict - every caller duplicates precedence & default logic
def should_send_leaky(prefs, user_id, category, channel):
    user = prefs.get(user_id, {})
    if user.get("global_mute", False):
        return False
    return user.get("categories", {}).get(category, {}).get(channel, True)


raw_prefs = {"u1": {"global_mute": False, "categories": {"marketing": {"email": False}}}}
print(should_send_leaky(raw_prefs, "u1", "marketing", "email"))  # False
print(should_send_leaky(raw_prefs, "u1", "billing", "email"))    # True
# Trade-off: Any schema rename ("global_mute" -> "dnd") breaks every caller across the codebase.
```

```javascript
// Approach 1: Leaky raw object - callers hardcode internal key structure & defaults
function shouldSendLeaky(prefs, userId, category, channel) {
    const user = prefs[userId] || {};
    if (user.globalMute) return false;
    return user.categories?.[category]?.[channel] ?? true;
}

const rawPrefs = { u1: { globalMute: false, categories: { marketing: { email: false } } } };
console.log(shouldSendLeaky(rawPrefs, "u1", "marketing", "email"));  // false
console.log(shouldSendLeaky(rawPrefs, "u1", "billing", "email"));    // true
// Trade-off: Internal schema leaks everywhere; callers can also mutate prefs into invalid states.
```

#### 2. Deep Preference Object (Information Hiding) **Narrow API · Safe Evolution**

Pull default rules, precedence (mandatory security alerts always override the global mute), and storage structure *downward* inside `NotificationPreferences`. Callers ask one semantic question: `can_notify(category, channel)`.

```python
# Approach 2: Deep module hiding precedence rules and storage layout
class NotificationPreferences:
    NON_MUTABLE = {"security"}

    def __init__(self):
        self._global_mute = False
        self._muted = set()  # (category, channel)

    def set_global_mute(self, enabled):
        self._global_mute = bool(enabled)

    def mute(self, category, channel):
        if category in self.NON_MUTABLE:
            raise ValueError(f"Cannot mute mandatory category: {category}")
        self._muted.add((category, channel))

    def can_notify(self, category, channel):
        if category in self.NON_MUTABLE:
            return True
        if self._global_mute:
            return False
        return (category, channel) not in self._muted


prefs = NotificationPreferences()
prefs.mute("marketing", "email")
print(prefs.can_notify("marketing", "email"))  # False
print(prefs.can_notify("billing", "email"))    # True
print(prefs.can_notify("security", "email"))   # True
# Trade-off: Precedence and invariants live in one place; storage can switch to bitmasks transparently.
```

```javascript
// Approach 2: Deep module hiding precedence rules and storage layout
class NotificationPreferences {
    static NON_MUTABLE = new Set(["security"]);

    constructor() {
        this.globalMute = false;
        this.muted = new Set();
    }

    setGlobalMute(enabled) {
        this.globalMute = Boolean(enabled);
    }

    mute(category, channel) {
        if (NotificationPreferences.NON_MUTABLE.has(category)) {
            throw new Error(`Cannot mute mandatory category: ${category}`);
        }
        this.muted.add(`${category}:${channel}`);
    }

    canNotify(category, channel) {
        if (NotificationPreferences.NON_MUTABLE.has(category)) return true;
        if (this.globalMute) return false;
        return !this.muted.has(`${category}:${channel}`);
    }
}

const prefs = new NotificationPreferences();
prefs.mute("marketing", "email");
console.log(prefs.canNotify("marketing", "email"));  // false
console.log(prefs.canNotify("billing", "email"));    // true
console.log(prefs.canNotify("security", "email"));   // true
// Trade-off: Small surface area; business invariant (security alerts unmutable) is enforced centrally.
```

3. Which Split Survives Next Quarter's Changes? **Counting Change Amplification**

```text
A report tool reads sales rows, groups them, and prints a table. Two teammates propose:
  Split A (by step):    RowReader, RowGrouper, RowPrinter   (all pass around raw arrays)
  Split B (by secret):  SalesTable (owns the row layout), Grouping (a rule), Renderer (a format)
Expected changes: (1) a new column at the front, (2) group by week, (3) HTML output.
Count how many modules each change touches, then pick a split.
```

#### Answer: Count edits per change, not classes **Split A: 5 edits · Split B: 3 edits**

1. **New column at the front.** In Split A every step uses positions such as `row[2]`, so all 3 modules change. In Split B only `SalesTable` knows the positions, so 1 module changes.
2. **Group by week.** One module changes in both splits (`RowGrouper` or `Grouping`).
3. **HTML output.** One module changes in both splits (`RowPrinter` or `Renderer`).
4. **Verdict.** Split B wins because the row layout is a *secret* that only one module knows. Both splits have three classes, so class count tells you nothing.

The code shows the first change landing on Split B. Moving every column means editing one line.

```python
class SalesTable:
    """The only place that knows where each value sits in a raw row."""
    REGION, AMOUNT = 1, 2  # a new first column moved these from 0, 1: the only edit needed

    def __init__(self, rows):
        self._rows = rows

    def sales(self):
        return [(r[self.REGION], r[self.AMOUNT]) for r in self._rows]


def total_by(sales, key):
    totals = {}
    for region, amount in sales:
        totals[key(region)] = totals.get(key(region), 0) + amount
    return totals


table = SalesTable([("2026-01-05", "EU", 30), ("2026-01-06", "US", 50), ("2026-01-09", "EU", 20)])
print(total_by(table.sales(), key=lambda region: region))  # {'EU': 50, 'US': 50}
```

```javascript
class SalesTable { // The only place that knows where each value sits in a raw row
    static REGION = 1; // a new first column moved these from 0 and 1: the only edit needed
    static AMOUNT = 2;
    constructor(rows) { this.rows = rows; }
    sales() {
        return this.rows.map((r) => ({ region: r[SalesTable.REGION], amount: r[SalesTable.AMOUNT] }));
    }
}

function totalBy(sales, key) {
    const totals = {};
    for (const s of sales) totals[key(s)] = (totals[key(s)] ?? 0) + s.amount;
    return totals;
}

const table = new SalesTable([["2026-01-05", "EU", 30], ["2026-01-06", "US", 50], ["2026-01-09", "EU", 20]]);
console.log(totalBy(table.sales(), (s) => s.region));  // { EU: 50, US: 50 }
```

---

<a id="2-requirements-and-invariants"></a>

## 2. Requirements, Use Cases, Invariants & Scope Boundaries

### Theory

- **First 5 Minutes** `Clarify & Bound` <!-- great -->
- **Key Artifact** `Core Invariants` <!-- great -->
- **Classic Trap** `Premature Coding` <!-- bad -->
- **Rule (Bloch)** `Distill Problems, Not Solutions` <!-- good -->

The single highest-leverage habit in Low Level Design — both in production RFCs and 60-minute machine coding interviews — is refusing to name classes until you have pinned down **actors, core use cases, non-functional constraints, and system invariants**. As Joshua Bloch puts it, *"Gather requirements with a healthy degree of skepticism: users often propose specific solutions rather than stating their underlying problems."*

1. **Separate functional requirements from non-functional constraints.** Functional requirements define *what* actions exist (park a vehicle, reserve a seat, cancel an order). Non-functional constraints define *how* the design must behave (thread-safe under concurrent buyers, `O(1)` eviction, extensible pricing strategies, deterministic unit tests).
2. **Identify actors and core happy-path + failure-path use cases.** For every actor (Customer, Operator, System Clock/Expiry Job), list the 3–5 verbs they trigger and what happens when preconditions fail.
3. **State explicit out-of-scope boundaries.** Saying *"We will keep persistence behind an in-memory repository interface and treat payment processing as an injected gateway port"* prevents scope creep while showing architectural maturity.
4. **Extract system invariants before drawing a single class.** An **invariant** is a truth that must hold before and after every valid operation — e.g., *"A seat cannot belong to two active bookings simultaneously"*, *"Total wallet balance equals the sum of all ledger entries"*, *"A cancelled order can never transition to shipped."* Invariants directly dictate where locks, aggregates and state checks belong.
5. **Identify axes of future extension.** Ask which 2–3 rules will change most often (pricing, matching, eviction, payment providers) so you create seams *only* there and nowhere else.

#### The 5-Step LLD Requirements Checklist

1. **Actors & Verbs**: Who interacts with the system (including background timers/schedulers)?
2. **Core Operations (MVP)**: What are the 4–6 commands and queries that form the vertical slice?
3. **Invariants**: What must *never* become true, even under retries, invalid input, or concurrent threads?
4. **Scale & Contention Hotspots**: Where do multiple callers contend on the same resource (one parking spot, one seat, one account)?
5. **Explicit Non-Goals**: What is intentionally mocked, abstracted behind a port, or deferred to v2?

> **Diagram:** `auction-prompt-to-spec` — One vague prompt becomes five short lists. "Design an auction" → Actors (Seller, Bidder, Clock) → Core verbs (createAuction, placeBid, closeAuction, getHighestBid) → Invariants (bid > highest, seller cannot bid, no bids once now >= endTime) → Contention (two bids on one auction in the final second) → Out of scope (payment behind a port, UI).

> **Analogy** 🎬
>
> **Picture it — surveying the lot before pouring concrete**
>
> An architect checks load limits, zoning setbacks and soil drainage before sketching rooms. Discovering you needed a basement *after* pouring the slab means jackhammering concrete. Listing invariants and concurrency hotspots up front is surveying the lot before writing classes.

> **Interactive animation:** `lld-req-to-invariants`

#### When to Use It & How to Approach Problems with It

1. **Turn every vague noun into a concrete question.** If someone says "support discounts," ask: "Do discounts stack? Percentage vs flat? Order-level vs item-level? Floor at zero?"
2. **Convert every "never" statement into an enforceable invariant.** "Never double-book a room" → interval-overlap invariant inside the `RoomSchedule` aggregate.
3. **Write a one-page mini-spec before coding** (Bloch's rule): 5 bullets for requirements, 3 invariants, 4 interfaces.

> **Diagram:** `auction-three-checks-timeline` — Every bid meets the same three checks; only one gets through. Auction starts at `1000`, `end_ts = 100`: `now = 50` buyer-1 bids `1200` → accepted (`1200 > 1000`), highest becomes `1200` → `now = 60` seller-1 bids `1500` → rejected (seller cannot bid) → `now = 80` buyer-2 bids `1100` → rejected (`1100 <= 1200`) → `now = 100` buyer-2 bids `1300` → rejected (`100 >= end_ts`). After every rejected bid the highest bid is still `1200`.

```python
# Encoding explicit invariants directly in a minimal Auction aggregate
class Auction:
    def __init__(self, auction_id, seller_id, start_price_cents, end_ts):
        if start_price_cents <= 0:
            raise ValueError("Start price must be positive")
        self.auction_id = auction_id
        self.seller_id = seller_id
        self.highest_bid = start_price_cents
        self.highest_bidder = None
        self.end_ts = end_ts
        self.closed = False

    def place_bid(self, bidder_id, amount_cents, now_ts):
        if self.closed or now_ts >= self.end_ts:
            raise ValueError("Auction is closed")
        if bidder_id == self.seller_id:
            raise ValueError("Seller cannot bid on own auction")
        if amount_cents <= self.highest_bid:
            raise ValueError("Bid must exceed current highest bid")
        self.highest_bid = amount_cents
        self.highest_bidder = bidder_id


a = Auction("AUC-1", "seller-1", 1000, end_ts=100)
a.place_bid("buyer-1", 1200, now_ts=50)
print(a.highest_bidder, a.highest_bid)  # buyer-1 1200
```

```javascript
// Encoding explicit invariants directly in a minimal Auction aggregate
class Auction {
    constructor(auctionId, sellerId, startPriceCents, endTs) {
        if (startPriceCents <= 0) throw new Error("Start price must be positive");
        Object.assign(this, { auctionId, sellerId, endTs });
        this.highestBid = startPriceCents;
        this.highestBidder = null;
        this.closed = false;
    }

    placeBid(bidderId, amountCents, nowTs) {
        if (this.closed || nowTs >= this.endTs) throw new Error("Auction is closed");
        if (bidderId === this.sellerId) throw new Error("Seller cannot bid on own auction");
        if (amountCents <= this.highestBid) throw new Error("Bid must exceed current highest bid");
        this.highestBid = amountCents;
        this.highestBidder = bidderId;
    }
}

const a = new Auction("AUC-1", "seller-1", 1000, 100);
a.placeBid("buyer-1", 1200, 50);
console.log(a.highestBidder, a.highestBid);  // buyer-1 1200
```

- **Strength — Prevents architectural rework.** Catching one concurrency or expiry invariant early avoids rewriting half your classes later.
- **Weakness — Analysis paralysis risk.** Spending 25 minutes on edge-case trivia leaves no time to implement; cap discovery at 5–8 minutes.

> **Tip**
>
> Always ask **"Is there a clock or expiry involved?"** (seat holds, OTPs, TTL caches, auction end times). Injecting a `Clock` interface from minute one turns flaky time-dependent bugs into instant deterministic unit tests.

> **Warning**
>
> Never start an LLD session by saying "Let's create a `User` class with `id`, `name`, `email`, `phone`, `address`." Starting with boilerplate CRUD fields wastes time and hides the real domain invariants.

### Questions

1. Scoped Invariant Enforcement for an Online Auction **Invariants & Clock Injection**

```text
Given an Auction with a start price and end timestamp, enforce all three invariants:
(1) bids strictly increase, (2) seller cannot self-bid, (3) bids at or after end_ts are rejected.
Compare an ad-hoc system-clock check against an explicit injected-clock invariant model.
```

#### 1. Ad-Hoc Checks Scattered in Caller + System Clock (Baseline) **Untestable · Leaky**

Checking rules outside the auction object and reading wall-clock time directly makes tests slow/flaky and allows another caller to forget a rule.

```python
# Approach 1: Scattered checks using wall-clock time (hard to test deterministically)
import time


def place_bid_adhoc(auction, bidder_id, amount):
    # Relies on real wall-clock time; cannot simulate expiry cleanly in unit tests
    if time.time() >= auction["end_ts"]:
        return False
    if amount > auction["highest"]:
        auction["highest"] = amount
        auction["winner"] = bidder_id
        return True
    return False


auc = {"seller": "s1", "highest": 500, "winner": None, "end_ts": time.time() + 60}
# Notice: caller forgot the "seller cannot self-bid" invariant!
print(place_bid_adhoc(auc, "s1", 600), auc["winner"])  # True s1
# Trade-off: Fragile invariants and non-deterministic clock coupling.
```

```javascript
// Approach 1: Scattered checks using Date.now() (non-deterministic & leaky)
function placeBidAdhoc(auction, bidderId, amount) {
    if (Date.now() >= auction.endTs) return false;
    if (amount > auction.highest) {
        auction.highest = amount;
        auction.winner = bidderId;
        return true;
    }
    return false;
}

const auc = { seller: "s1", highest: 500, winner: null, endTs: Date.now() + 60000 };
console.log(placeBidAdhoc(auc, "s1", 600), auc.winner);  // true s1
// Trade-off: Missing self-bid guard and tight coupling to real system time.
```

#### 2. Invariant-Guarded Aggregate with Injected Clock (Optimal) **Deterministic · Unbypassable**

Keep every invariant inside `Auction.place_bid` and inject a `clock` function so expiry transitions are 100% deterministic and zero callers can bypass rules.

```python
# Approach 2: Centralized invariants + injected deterministic clock
class FakeClock:
    def __init__(self, now=0):
        self.now = now

    def __call__(self):
        return self.now

    def advance(self, seconds):
        self.now += seconds


class GuardedAuction:
    def __init__(self, seller_id, start_price, end_ts, clock):
        self._seller_id = seller_id
        self._highest = start_price
        self._winner = None
        self._end_ts = end_ts
        self._clock = clock

    def place_bid(self, bidder_id, amount):
        if self._clock() >= self._end_ts:
            raise ValueError("Auction expired")
        if bidder_id == self._seller_id:
            raise ValueError("Seller cannot self-bid")
        if amount <= self._highest:
            raise ValueError("Bid too low")
        self._highest = amount
        self._winner = bidder_id
        return (self._winner, self._highest)


clock = FakeClock(now=10)
auction = GuardedAuction("s1", 500, end_ts=20, clock=clock)
print(auction.place_bid("b1", 650))  # ('b1', 650)
clock.advance(15)
try:
    auction.place_bid("b2", 700)
except ValueError as err:
    print(err)  # Auction expired
# Trade-off: Instant deterministic tests and all invariants enforced in one place.
```

```javascript
// Approach 2: Centralized invariants + injected deterministic clock
class FakeClock {
    constructor(now = 0) { this.now = now; }
    time() { return this.now; }
    advance(sec) { this.now += sec; }
}

class GuardedAuction {
    constructor(sellerId, startPrice, endTs, clock) {
        this.sellerId = sellerId;
        this.highest = startPrice;
        this.winner = null;
        this.endTs = endTs;
        this.clock = clock;
    }

    placeBid(bidderId, amount) {
        if (this.clock.time() >= this.endTs) throw new Error("Auction expired");
        if (bidderId === this.sellerId) throw new Error("Seller cannot self-bid");
        if (amount <= this.highest) throw new Error("Bid too low");
        this.highest = amount;
        this.winner = bidderId;
        return [this.winner, this.highest];
    }
}

const clock = new FakeClock(10);
const auction = new GuardedAuction("s1", 500, 20, clock);
console.log(auction.placeBid("b1", 650));  // [ 'b1', 650 ]
clock.advance(15);
try {
    auction.placeBid("b2", 700);
} catch (err) {
    console.log(err.message);  // Auction expired
}
// Trade-off: All three invariants enforced centrally; time is fully controllable in tests.
```

> **Interactive animation:** `q-auction-invariants`

2. Turning "Design a Library" into a Mini-Spec **Scoping Practice**

```text
The interviewer says only: "Design a library management system."
Write the questions you would ask, then a mini-spec you could start coding from.
```

#### Answer: Ask six questions, then write one page **5 Minutes**

1. **Questions to ask first:**
   - Can the library own several copies of one book?
   - How many books may a member borrow, and for how long?
   - Is there a late fine? Does an unpaid fine block borrowing?
   - Can members reserve a book that is out?
   - Do we need search? By title, author, or both?
   - One process or many? Do we store data for real, or behind an interface?
2. **Actors:** Member, Librarian, and the Clock (loans become overdue without anyone acting).
3. **Verbs for version 1:** `borrow(member, isbn)`, `return_copy(copy)`, `reserve(member, isbn)`, `search(text)`.
4. **Invariants:**
   - A copy has at most one open loan.
   - A member never has more than 5 open loans.
   - A returned copy goes to the first person in the queue, not to whoever asks next.
5. **Things that will change:** the fine rule, the loan length per member type, and how people are notified. Give each its own small interface.
6. **Out of scope, said aloud:** login, payments, user interface, real database.

The question people forget is the first one. "Book" hides two ideas: the **title** (an ISBN, an author) and the **copy** (a barcode on a shelf). You search titles, but you lend copies. Mixing them up breaks the whole design.

3. Limit Each Customer in a Flash Sale **Two Invariants, One Check**

```text
A flash sale has 3 phones and allows at most 1 per customer. Write reserve(customer).
Two invariants must hold after every call:
  (1) reserved phones never exceed stock     (2) no customer holds more than the limit
```

#### Answer: Check every rule first, change state last **O(1) per Call**

Put both rules in the one class that owns both numbers. Check everything, and only then change anything, so a refusal leaves no trace.

```python
class FlashSale:
    def __init__(self, stock, per_customer):
        self._left = stock
        self._limit = per_customer
        self._held = {}  # customer -> count

    def reserve(self, customer):
        if self._held.get(customer, 0) >= self._limit:
            return "LIMIT_REACHED"
        if self._left == 0:
            return "SOLD_OUT"
        self._left -= 1  # both checks passed, so both changes happen
        self._held[customer] = self._held.get(customer, 0) + 1
        return "RESERVED"


sale = FlashSale(stock=3, per_customer=1)
print([sale.reserve(c) for c in ("ana", "ana", "ben", "cy", "dee")])
# ['RESERVED', 'LIMIT_REACHED', 'RESERVED', 'RESERVED', 'SOLD_OUT']
```

```javascript
class FlashSale {
    #left;
    #held = new Map(); // customer -> count
    constructor(stock, perCustomer) { this.#left = stock; this.limit = perCustomer; }

    reserve(customer) {
        const held = this.#held.get(customer) ?? 0;
        if (held >= this.limit) return "LIMIT_REACHED";
        if (this.#left === 0) return "SOLD_OUT";
        this.#left -= 1; // both checks passed, so both changes happen
        this.#held.set(customer, held + 1);
        return "RESERVED";
    }
}

const sale = new FlashSale(3, 1);
console.log(["ana", "ana", "ben", "cy", "dee"].map((c) => sale.reserve(c)).join(" "));
// RESERVED LIMIT_REACHED RESERVED RESERVED SOLD_OUT
```

**Follow-up: what if two servers run this?** The check and the change must then be one step in the shared store, such as `UPDATE sale SET left = left - 1 WHERE id = 1 AND left > 0`, plus a unique row per customer (Topic 28).

---

<a id="3-deep-modules-and-information-hiding"></a>

## 3. Deep Modules, Information Hiding & Avoiding Classitis

### Theory

- **Ideal Shape** `Small API, Rich Internals` <!-- great -->
- **Anti-Pattern** `Shallow Pass-Throughs` <!-- bad -->
- **Rule** `Pull Complexity Downwards` <!-- great -->
- **Rule** `Different Layer, Different Abstraction` <!-- good -->

A common mistake among engineers learning LLD is **classitis** — slicing a simple feature into a dozen tiny wrapper classes (`UserValidator`, `UserMapper`, `UserHelper`, `UserFacade`, `UserManager`) that each add five lines of boilerplate and pass arguments straight through. John Ousterhout explains why this backfires using the rectangle model of **module depth**.

1. **Module depth = functionality (area) divided by interface cost (top edge).** A **deep module** exposes a tiny, obvious interface while hiding substantial machinery inside (think of Unix file I/O: just `open`, `read`, `write`, `close` hiding disk blocks, page cache, permissions, and journaling). A **shallow module** has a complex interface relative to the trivial work it does — the interface costs more cognitive load than it saves.
2. **Avoid pass-through methods and pass-through variables.** When `Controller.cancel(id, ctx)` calls `Service.cancel(id, ctx)` which calls `Manager.cancel(id, ctx)` which calls `Repo.cancel(id, ctx)` with identical signatures and zero added abstraction, adjacent layers share the same abstraction. Collapse redundant layers unless each layer introduces a genuinely distinct abstraction or policy boundary.
3. **Pull complexity downwards.** When complexity cannot be eliminated, absorb it inside the module implementation rather than forcing every caller to configure ten flags or manage edge cases. One implementer suffers once so fifty callers stay simple.
4. **Information leakage is the silent killer of modularity.** Whenever two modules both know the same hidden detail (a binary header layout, a key delimiter like `user:123`, or a sorting order), changing that detail breaks both. Merge shared secrets into one module or expose a semantic helper.
5. **General-purpose modules are often deeper than hyper-specialized ones.** Making an interface *somewhat* general-purpose (for instance, a generic `TextBuffer` with `insert`/`delete`/`get_range` rather than `backspace_on_cursor` and `delete_selected_word` methods) shrinks the API surface while enabling future features cleanly.

#### Visualizing Deep vs Shallow Modules

> **Diagram:** `deep-vs-shallow-module` — Deep module: four calls on top, all the hard work hidden below. Deep (Unix file I/O): interface `open`, `read`, `write`, `close` → hides disk blocks, page cache, permissions, journaling. Shallow: `Controller.cancel(id, ctx)` → `Service.cancel(id, ctx)` → `Manager.cancel(id, ctx)` → `Repo.cancel(id, ctx)`, the same signature 4 times with nothing hidden.

> **Analogy** 🎬
>
> **Picture it — a thermostat vs raw furnace valves**
>
> A home thermostat exposes one number (`21°C`) and hides temperature sensing, hysteresis, compressor delay protection and fan staging. A "shallow" thermostat would force you to manually open the gas valve, start the blower motor, and set a 3-minute cooldown timer yourself.

> **Interactive animation:** `lld-deep-vs-shallow`

#### When to Use It & How to Approach Problems with It

1. **Audit every class you propose by asking:** "What non-trivial secret or invariant does this class hide?" If the answer is "nothing — it just forwards calls," delete or merge it.
2. **Check constructor parameter counts.** If callers must wire 4 helper objects just to read a config file (classic Java `FileInputStream` → `BufferedInputStream` → `ObjectInputStream`), provide a deep default facade or factory that absorbs the common case.
3. **Prefer sensible defaults over configuration explosion.** Expose tuning knobs only when callers truly need them; pull smart defaults inside the module.

> **Diagram:** `config-one-call-four-hidden-steps` — One call on top, four jobs hidden below: `get_int("port")` returns `8080`. The caller writes `cfg.get_int("port", 3000)` → inside `ConfigStore`: strip the `#` comment from `"port = 8080 # web"` → split on `=` (key `port`, value `"8080"`) → apply overrides (none for `port`, skipped) → `int("8080") = 8080` → the caller gets `8080`. With no `timeout` line, `get_int("timeout", 30)` returns the default `30`.

```python
# Deep module: one method hides parsing, comment stripping, env overrides & type coercion
class ConfigStore:
    def __init__(self, raw_lines, overrides=None):
        self._data = {}
        for line in raw_lines:
            clean = line.split("#", 1)[0].strip()
            if "=" in clean:
                k, v = clean.split("=", 1)
                self._data[k.strip()] = v.strip()
        if overrides:
            self._data.update(overrides)

    def get_int(self, key, default):
        raw = self._data.get(key)
        return int(raw) if raw is not None else default


cfg = ConfigStore(["port = 8080 # web", "workers = 4"], overrides={"workers": "8"})
print(cfg.get_int("port", 3000), cfg.get_int("workers", 1), cfg.get_int("timeout", 30))  # 8080 8 30
```

```javascript
// Deep module: one method hides parsing, comment stripping, env overrides & type coercion
class ConfigStore {
    #data = new Map();

    constructor(rawLines, overrides = {}) {
        for (const line of rawLines) {
            const clean = line.split("#")[0].trim();
            const eq = clean.indexOf("=");
            if (eq !== -1) this.#data.set(clean.slice(0, eq).trim(), clean.slice(eq + 1).trim());
        }
        for (const [k, v] of Object.entries(overrides)) this.#data.set(k, v);
    }

    getInt(key, fallback) {
        return this.#data.has(key) ? Number.parseInt(this.#data.get(key), 10) : fallback;
    }
}

const cfg = new ConfigStore(["port = 8080 # web", "workers = 4"], { workers: "8" });
console.log(cfg.getInt("port", 3000), cfg.getInt("workers", 1), cfg.getInt("timeout", 30));  // 8080 8 30
```

- **Strength — Drastically lower cognitive load.** Readers learn 3 deep interfaces instead of chasing call chains across 18 shallow wrappers.
- **Weakness — Risk of over-merging into a God Class.** Only merge pieces that share a secret or invariant; keep truly independent policies separate.

> **Warning**
>
> "Smaller classes" is NOT automatically "cleaner design." Splitting one cohesive 80-line class into six 15-line classes that constantly call each other *increases* total complexity because you added six interfaces and cross-class dependencies.

### Questions

1. Eliminating Pass-Through Layers & Information Leakage in a Key-Value Cache **Module Depth**

```text
Scenario: A codebase has separate `KeyEncoder`, `ExpiryHelper`, and `MapWrapper` classes
where callers manually encode keys ("ns:key"), check expiry timestamps, and call the map.
Refactor this shallow tangle into one deep `NamespacedCache` module.
```

#### 1. Shallow Fragmented Wrappers (Leaky Baseline) **3 Classes · Leaked Key Format & Expiry**

Every caller must know the exact call sequence (encode key → fetch entry → check expiry → delete if expired) and the delimiter convention.

```python
# Approach 1: Shallow wrappers leaking orchestration and key-delimiter secrets to callers
class KeyEncoder:
    def encode(self, ns, key):
        return f"{ns}:{key}"


class ExpiryHelper:
    def is_expired(self, expires_at, now):
        return now >= expires_at


class RawStore:
    def __init__(self):
        self.data = {}

    def put(self, full_key, entry):
        self.data[full_key] = entry

    def get(self, full_key):
        return self.data.get(full_key)


enc, exp, store = KeyEncoder(), ExpiryHelper(), RawStore()
k = enc.encode("user", "42")
store.put(k, ("Alice", 100))
entry = store.get(enc.encode("user", "42"))
val = None if (entry is None or exp.is_expired(entry[1], now=50)) else entry[0]
print(val)  # Alice
# Trade-off: 3 shallow classes, yet every caller still manually checks expiry and encodes keys.
```

```javascript
// Approach 1: Shallow wrappers leaking key format and expiry orchestration
class KeyEncoder { encode(ns, key) { return `${ns}:${key}`; } }
class ExpiryHelper { isExpired(expiresAt, now) { return now >= expiresAt; } }
class RawStore {
    constructor() { this.data = new Map(); }
    put(k, entry) { this.data.set(k, entry); }
    get(k) { return this.data.get(k); }
}

const enc = new KeyEncoder(), exp = new ExpiryHelper(), store = new RawStore();
store.put(enc.encode("user", "42"), ["Alice", 100]);
const entry = store.get(enc.encode("user", "42"));
const val = !entry || exp.isExpired(entry[1], 50) ? null : entry[0];
console.log(val);  // Alice
// Trade-off: High caller burden; forgetting isExpired returns stale data silently.
```

#### 2. Deep `NamespacedCache` Module (Optimal) **2 Methods · All Secrets Hidden**

Pull namespace isolation, tuple/composite keys (no delimiter collision bugs like `"a:b"` + `"c"` == `"a"` + `"b:c"`), and lazy expiration downward into one deep module.

```python
# Approach 2: Deep module absorbing namespacing, collision safety, and lazy TTL expiry
class NamespacedCache:
    def __init__(self, clock):
        self._clock = clock
        self._entries = {}  # (namespace, key) -> (value, expires_at)

    def set(self, namespace, key, value, ttl_seconds):
        if ttl_seconds <= 0:
            raise ValueError("TTL must be positive")
        self._entries[(namespace, key)] = (value, self._clock() + ttl_seconds)

    def get(self, namespace, key, default=None):
        composite = (namespace, key)
        entry = self._entries.get(composite)
        if entry is None:
            return default
        value, expires_at = entry
        if self._clock() >= expires_at:
            del self._entries[composite]
            return default
        return value


now = [10]
cache = NamespacedCache(clock=lambda: now[0])
cache.set("user", "42", "Alice", ttl_seconds=90)
print(cache.get("user", "42"))  # Alice
now[0] = 100
print(cache.get("user", "42", default="MISS"))  # MISS
# Trade-off: Tiny 2-method API; eliminates delimiter collisions and stale-read bugs at once.
```

```javascript
// Approach 2: Deep module absorbing namespacing, collision safety, and lazy TTL expiry
class NamespacedCache {
    constructor(clock) {
        this.clock = clock;
        this.namespaces = new Map(); // ns -> Map(key -> { value, expiresAt })
    }

    set(ns, key, value, ttlSeconds) {
        if (ttlSeconds <= 0) throw new Error("TTL must be positive");
        if (!this.namespaces.has(ns)) this.namespaces.set(ns, new Map());
        this.namespaces.get(ns).set(key, { value, expiresAt: this.clock() + ttlSeconds });
    }

    get(ns, key, fallback = null) {
        const bucket = this.namespaces.get(ns);
        const entry = bucket?.get(key);
        if (!entry) return fallback;
        if (this.clock() >= entry.expiresAt) {
            bucket.delete(key);
            return fallback;
        }
        return entry.value;
    }
}

let now = 10;
const cache = new NamespacedCache(() => now);
cache.set("user", "42", "Alice", 90);
console.log(cache.get("user", "42"));  // Alice
now = 100;
console.log(cache.get("user", "42", "MISS"));  // MISS
// Trade-off: Nested Map avoids "a:b"+"c" collisions and keeps expiry strictly hidden inside.
```

> **Interactive animation:** `q-deep-cache-refactor`

2. Shrinking a Download Client from Seven Settings to One Call **Pull Complexity Down**

```text
Callers of a download client must pass: retries, base delay, max delay, which status codes to
retry, a sleep function, a timeout, and a "raise on 404" flag. Most of the 40 callers copy the
same values, and three copied them wrongly. Redesign the interface.
```

#### Answer: Good defaults inside, one optional override **7 Settings → 1 Call**

The module's author knows which status codes are worth retrying. A caller usually does not. So the module should decide, and expose only what callers truly vary.

```python
class Downloader:
    """get(url) either returns the body or raises. Retrying is the module's own business."""
    _RETRYABLE = {429, 502, 503, 504}

    def __init__(self, fetch, sleep, attempts=4):  # fetch and sleep are injected for tests
        self._fetch, self._sleep, self._attempts = fetch, sleep, attempts

    def get(self, url):
        for attempt in range(1, self._attempts + 1):
            status, body = self._fetch(url)
            if status == 200:
                return body
            if status not in self._RETRYABLE or attempt == self._attempts:
                raise RuntimeError(f"GET {url} failed: {status} after {attempt} attempt(s)")
            self._sleep(2 ** (attempt - 1))


replies = {"/a": [(503, ""), (503, ""), (200, "hello")], "/b": [(404, "")]}
waits = []
client = Downloader(fetch=lambda url: replies[url].pop(0), sleep=waits.append)
print(client.get("/a"), waits)  # hello [1, 2]
try:
    client.get("/b")
except RuntimeError as err:
    print(err)  # GET /b failed: 404 after 1 attempt(s)
```

```javascript
class Downloader {
    static RETRYABLE = new Set([429, 502, 503, 504]);
    constructor(fetchFn, sleep, attempts = 4) { Object.assign(this, { fetchFn, sleep, attempts }); }

    async get(url) { // returns the body or throws; retrying is the module's own business
        for (let attempt = 1; ; attempt++) {
            const { status, body } = await this.fetchFn(url);
            if (status === 200) return body;
            if (!Downloader.RETRYABLE.has(status) || attempt === this.attempts) {
                throw new Error(`GET ${url} failed: ${status} after ${attempt} attempt(s)`);
            }
            await this.sleep(2 ** (attempt - 1));
        }
    }
}

const replies = { "/a": [{ status: 503 }, { status: 503 }, { status: 200, body: "hello" }], "/b": [{ status: 404 }] };
const waits = [];
const client = new Downloader(async (url) => replies[url].shift(), async (s) => { waits.push(s); });

(async () => {
    console.log(await client.get("/a"), waits);  // hello [ 1, 2 ]
    await client.get("/b").catch((err) => console.log(err.message));  // GET /b failed: 404 after 1 attempt(s)
})();
```

The error message still says what happened and how often it tried. Hiding a decision is fine. Hiding a failure is not.

3. Keep, Merge or Delete? Reviewing Six Small Classes **Module Depth in Code Review**

```text
A pull request adds these classes. Which would you keep, merge or delete?
  1. Money            (cents + currency, checks currency on add)
  2. OrderManager     (every method calls the same method on OrderService)
  3. EmailValidator   (one method, used only by EmailAddress.parse)
  4. Clock            (one method: now())
  5. OrderIdHelper    (joins "ORD-" and a number; three other files split it apart again)
  6. RetryPolicy      (decides whether and when to try again)
```

#### Answer: Ask what each class hides **Small Is Fine, Shallow Is Not**

1. **Money: keep.** It is small, but it hides a rule that callers would otherwise forget.
2. **OrderManager: delete.** It adds an interface and hides nothing. Call `OrderService` directly.
3. **EmailValidator: merge** into `EmailAddress`. The two only make sense together.
4. **Clock: keep.** One method, but it is a real boundary: tests replace it.
5. **OrderIdHelper: merge** into an `OrderId` value object with both `format` and `parse`. Right now the ID layout leaks into four files.
6. **RetryPolicy: keep.** It hides a decision that changes on its own schedule.

A class earns its place by what it **hides**, not by its size. A five-line class can be deep and a 300-line class can be shallow.

---

<a id="4-oop-and-grasp"></a>

## 4. Assigning Responsibilities: OOP Pillars & GRASP Principles

### Theory

- **Core Question** `Which class owns this method?` <!-- ok -->
- **Key Rule** `Information Expert` <!-- great -->
- **Structure Rule** `Composition > Inheritance` <!-- great -->
- **Behavior Rule** `Tell, Don't Ask` <!-- good -->

Beginners often understand OOP syntax (`class`, `extends`, `private`) yet still stall on the hardest practical LLD question: **"I have five classes — which class should own `calculateTotal()`, `createLineItem()`, or `assignDriver()`?"** Craig Larman's **GRASP** (*General Responsibility Assignment Software Patterns*) combined with disciplined OOP answers this systematically.

1. **Encapsulation & Tell, Don't Ask.** Encapsulation is not "private fields with public getters and setters." True encapsulation hides state representation and exposes *intent-revealing commands* (`account.withdraw(amount)` instead of `if account.get_balance() >= amount: account.set_balance(...)`). Tell objects what to do; do not pull their data out to make decisions on their behalf.
2. **Composition over Inheritance.** Inheritance couples a subclass tightly to its parent's internals (the fragile base-class problem) and locks behavior at compile/creation time. Composition holds a collaborator reference (`self._pricing = pricing_policy`), letting you mix and swap behaviors at runtime without class explosions (`ElectricAutonomousDiscountedTruck`).
3. **GRASP — Information Expert.** Assign a responsibility to the class that already has the data needed to fulfill it. `Order` holds `LineItem`s, so `Order.total()` asks each `LineItem.subtotal()` instead of an external `OrderCalculator` ripping lists out of `Order`.
4. **GRASP — Creator.** Give class `B` responsibility to create `A` when `B` contains/aggregates `A`, closely uses `A`, or already holds the initialization data for `A` (e.g., `Order.add_item(sku, qty, unit_price)` creates `LineItem`).
5. **GRASP — Protected Variations & Polymorphism.** Identify points of predicted variation (tax rules, payment gateways, eviction policies) and wrap them in a stable interface with polymorphic implementations so callers never write `if type == ...` ladders.
6. **GRASP — Pure Fabrication & Indirection.** When assigning a responsibility to a domain class would ruin its cohesion (e.g., making `Order` know SQL or SMTP), invent a *Pure Fabrication* (`OrderRepository`, `EmailNotifier`) to keep domain objects pure and loosely coupled.

> **Diagram:** `subclasses-double-parts-add-one` — Three optional features: 8 truck subclasses, or 1 truck plus 3 parts. Classes you write as features are added: `Truck` only → 1 subclass vs 1 part; + Electric → 2 vs 2; + Autonomous → 4 vs 3; + Discounted → 8 vs 4. `ElectricAutonomousDiscountedTruck` is one of the 8 subclasses. Subclasses multiply (1, 2, 4, 8); composed parts add (1, 2, 3, 4).

#### Quick GRASP Decision Map

> **Diagram:** `grasp-decision-ladder` — Where does this method go? Ask five questions in order. A domain class already holds the data? → Information Expert (`Order.total()`). Else: class B contains or owns A? → Creator (`Order.add_item()` creates `LineItem`). Else: behaviour varies by type or policy? → Polymorphism (`TaxPolicy` interface). Else: would it add SQL or email to the domain? → Pure Fabrication (`OrderRepository`, `EmailNotifier`). Else: two classes too tightly coupled? → Indirection (Mediator, Adapter, EventBus).

> **Analogy** 🎬
>
> **Picture it — a restaurant kitchen**
>
> A waiter does not walk behind the stove, grab ingredients from the chef's pantry, and check oven temperatures ("Ask"). The waiter hands over an order ticket ("Tell"), the chef (Information Expert) prepares the dish using their own station, and the expediter (Indirection) coordinates plating without waiter and grill cook blocking each other.

> **Interactive animation:** `lld-grasp-assignment`

#### Cohesion and Coupling: Two Quick Tests

1. **Cohesion: do the methods use the same fields?** If half the methods use `email` and `phone` and the other half use `items` and `total`, you have two classes sharing one name. Split it.
2. **Coupling: what must I know to call this?** Weakest and best is a plain value (`charge(cents)`). Worse is a flag that steers the inside (`charge(cents, true)`). Worst is reaching into another object's fields.
3. **They pull together.** When things that change together live together (high cohesion), fewer facts cross the boundary (low coupling). If a split makes two classes call each other all the time, it was one class.

> **Structure diagram:** `cart-grasp` — Cart creates and owns its line items, but receives its shipping policy from outside. The part with the green outline is the one you swap.

#### When to Use It & How to Approach Problems with It

1. **Check for "Feature Envy."** If `ServiceA` calls three getters on `EntityB` just to compute a value, move that method onto `EntityB` (Information Expert).
2. **Use inheritance strictly for genuine behavioral `is-a` substitutability** (usually 1 level deep, implementing an interface/ABC). Use composition for everything else.
3. **Name Pure Fabrications honestly** (`PaymentGateway`, `ReceiptRenderer`, `SeatLockStore`) instead of dumping unrelated methods into `Utils` or `Manager`.

```python
# GRASP in action: Information Expert + Creator + Composition (Protected Variations)
class LineItem:
    def __init__(self, sku, unit_cents, qty):
        self.sku = sku
        self._unit_cents = unit_cents
        self._qty = qty

    def subtotal_cents(self):  # Information Expert: LineItem holds unit_cents & qty
        return self._unit_cents * self._qty


class Cart:
    def __init__(self, shipping_policy):  # Composition for Protected Variations
        self._items = []
        self._shipping_policy = shipping_policy

    def add_item(self, sku, unit_cents, qty):  # Creator: Cart owns LineItem lifecycle
        self._items.append(LineItem(sku, unit_cents, qty))

    def grand_total_cents(self):  # Information Expert: Cart aggregates items
        subtotal = sum(item.subtotal_cents() for item in self._items)
        return subtotal + self._shipping_policy.fee_cents(subtotal)


class FreeOverThresholdShipping:
    def __init__(self, threshold_cents, flat_fee_cents):
        self._threshold = threshold_cents
        self._fee = flat_fee_cents

    def fee_cents(self, subtotal_cents):
        return 0 if subtotal_cents >= self._threshold else self._fee


cart = Cart(FreeOverThresholdShipping(threshold_cents=5000, flat_fee_cents=500))
cart.add_item("BOOK-1", 2000, 2)
print(cart.grand_total_cents())  # 4500
cart.add_item("MUG-1", 1500, 1)
print(cart.grand_total_cents())  # 5500
```

```javascript
// GRASP in action: Information Expert + Creator + Composition (Protected Variations)
class LineItem {
    constructor(sku, unitCents, qty) { Object.assign(this, { sku, unitCents, qty }); }
    subtotalCents() { return this.unitCents * this.qty; } // Information Expert
}

class Cart {
    #items = [];
    constructor(shippingPolicy) { this.shippingPolicy = shippingPolicy; } // Protected Variations
    addItem(sku, unitCents, qty) { this.#items.push(new LineItem(sku, unitCents, qty)); } // Creator
    grandTotalCents() {
        const subtotal = this.#items.reduce((sum, item) => sum + item.subtotalCents(), 0);
        return subtotal + this.shippingPolicy.feeCents(subtotal);
    }
}

const freeOver = (threshold, flatFee) => ({ feeCents: (subtotal) => (subtotal >= threshold ? 0 : flatFee) });

const cart = new Cart(freeOver(5000, 500));
cart.addItem("BOOK-1", 2000, 2);
console.log(cart.grandTotalCents());  // 4500
cart.addItem("MUG-1", 1500, 1);
console.log(cart.grandTotalCents());  // 5500
```

- **Strength — Objective method placement.** GRASP replaces guesswork with repeatable reasoning during code reviews and interviews.
- **Weakness — Over-applying Pure Fabrication.** Creating unnecessary service layers for trivial domain calculations leads to Anemic Domain Models (covered in Topic 6).

> **Tip**
>
> Whenever you catch yourself writing `obj.get_x()` followed immediately by an `if` and `obj.set_x(...)`, pause and ask: *"Should this decision be a method ON `obj`?"* Nine times out of ten, Tell-Don't-Ask yields cleaner code.

### Questions

1. Fixing Inheritance Explosion in a Notification & Pricing Domain **Composition over Inheritance**

```text
Scenario: A ride-hailing app models fare rules with subclasses:
`StandardRide`, `SurgeStandardRide`, `AirportStandardRide`, `SurgeAirportPremiumRide`.
With 3 ride tiers × 2 surge states × 2 airport modes = 12 subclasses!
Compare the inheritance hierarchy against a composed rule pipeline.
```

#### 1. Subclass Combinatorial Explosion (Anti-Pattern) **O(M × N × K) Classes**

Every orthogonal feature axis multiplies the number of subclasses and forces code duplication across sibling branches.

```python
# Approach 1: Rigid inheritance hierarchy - adding one modifier doubles the class count
class StandardRide:
    def fare(self, km):
        return 100 * km


class SurgeStandardRide(StandardRide):
    def fare(self, km):
        return round(super().fare(km) * 1.5)


class SurgeAirportStandardRide(SurgeStandardRide):
    def fare(self, km):
        return super().fare(km) + 500


print(SurgeAirportStandardRide().fare(10))  # 2000
# Trade-off: Adding "NightSurcharge" or "PromoCode" explodes the hierarchy exponentially.
```

```javascript
// Approach 1: Rigid inheritance hierarchy - orthogonal features multiply subclasses
class StandardRide {
    fare(km) { return 100 * km; }
}
class SurgeStandardRide extends StandardRide {
    fare(km) { return Math.round(super.fare(km) * 1.5); }
}
class SurgeAirportStandardRide extends SurgeStandardRide {
    fare(km) { return super.fare(km) + 500; }
}

console.log(new SurgeAirportStandardRide().fare(10));  // 2000
// Trade-off: Cannot toggle surge or airport fees dynamically without swapping class types.
```

#### 2. Composed Pricing Modifiers (Optimal) **O(M + N + K) Components**

Separate base rate from composable fare modifiers. Adding a new modifier adds 1 small object instead of doubling the class hierarchy.

```python
# Approach 2: Composition + Protected Variations (linear growth in components)
class BaseDistanceRate:
    def __init__(self, cents_per_km):
        self._cents_per_km = cents_per_km

    def compute(self, km):
        return self._cents_per_km * km


class SurgeMultiplier:
    def __init__(self, factor):
        self._factor = factor

    def adjust(self, current_cents):
        return round(current_cents * self._factor)


class FlatSurcharge:
    def __init__(self, extra_cents):
        self._extra = extra_cents

    def adjust(self, current_cents):
        return current_cents + self._extra


class FareCalculator:
    def __init__(self, base_rate, modifiers=()):
        self._base = base_rate
        self._modifiers = list(modifiers)

    def calculate(self, km):
        total = self._base.compute(km)
        for mod in self._modifiers:
            total = mod.adjust(total)
        return total


calc = FareCalculator(BaseDistanceRate(100), [SurgeMultiplier(1.5), FlatSurcharge(500)])
print(calc.calculate(10))  # 2000
# Trade-off: Modifiers compose in any order at runtime with zero subclass explosion.
```

```javascript
// Approach 2: Composition + Protected Variations (linear growth in components)
class FareCalculator {
    constructor(baseRate, modifiers = []) {
        this.baseRate = baseRate;
        this.modifiers = modifiers;
    }

    calculate(km) {
        return this.modifiers.reduce((amt, mod) => mod.adjust(amt), this.baseRate.compute(km));
    }
}

const standardBase = { compute: (km) => 100 * km };
const surge = (factor) => ({ adjust: (amt) => Math.round(amt * factor) });
const flatFee = (extra) => ({ adjust: (amt) => amt + extra });

const calc = new FareCalculator(standardBase, [surge(1.5), flatFee(500)]);
console.log(calc.calculate(10));  // 2000
// Trade-off: Independent pricing rules are testable in isolation and dynamically composable.
```

> **Interactive animation:** `q-composition-vs-inheritance`

2. Library System: Who Calculates the Fine? **Information Expert**

```text
Classes: Library, Member, Book (a title), Copy (one physical item), Loan (who, which copy, due day).
Place these jobs: is a loan overdue? how much is the fine? may this member borrow? which copy is free?
A member may hold 2 loans at most. A late book costs 20 cents a day.
```

#### Answer: Follow the data **One Owner per Question**

1. **Is it overdue, and by how many days?** `Loan`. It has the due day.
2. **How much is the fine?** A separate `fine_policy`. The rule changes often, and it needs only the days late.
3. **May this member borrow?** `Member`. It holds the open loans.
4. **Which copy is free?** `Library`. No single copy can see the others.
5. **Who creates a Loan?** `Library.borrow`, because it has all the parts (the *Creator* rule).

```python
class Loan:
    def __init__(self, copy_id, member, due_day):
        self.copy_id, self.member, self.due_day = copy_id, member, due_day

    def days_late(self, today):
        return max(0, today - self.due_day)


class Member:
    MAX_LOANS = 2

    def __init__(self, name):
        self.name, self.loans = name, []

    def can_borrow(self):
        return len(self.loans) < self.MAX_LOANS


class Library:
    def __init__(self, copies, fine_policy, loan_days=14):
        self._free = {isbn: list(ids) for isbn, ids in copies.items()}
        self._isbn_of = {c: isbn for isbn, ids in copies.items() for c in ids}
        self._open = {}  # copy_id -> Loan, so a copy can never have two open loans
        self._fine, self._loan_days = fine_policy, loan_days

    def borrow(self, member, isbn, today):
        if not member.can_borrow():
            return "LIMIT_REACHED"
        if not self._free[isbn]:
            return "NO_COPY_FREE"
        loan = Loan(self._free[isbn].pop(0), member, today + self._loan_days)
        self._open[loan.copy_id] = loan
        member.loans.append(loan)
        return loan.copy_id

    def give_back(self, copy_id, today):
        loan = self._open.pop(copy_id)
        loan.member.loans.remove(loan)
        self._free[self._isbn_of[copy_id]].append(copy_id)
        return self._fine(loan.days_late(today))


lib = Library({"DDD": ["c1", "c2"], "APoSD": ["c3"]}, fine_policy=lambda days: days * 20)
ana, ben = Member("Ana"), Member("Ben")
print(lib.borrow(ana, "DDD", 0), lib.borrow(ana, "APoSD", 0), lib.borrow(ana, "DDD", 1))  # c1 c3 LIMIT_REACHED
print(lib.borrow(ben, "APoSD", 1), lib.give_back("c3", 17), lib.borrow(ben, "APoSD", 17))  # NO_COPY_FREE 60 c3
```

```javascript
class Loan {
    constructor(copyId, member, dueDay) { Object.assign(this, { copyId, member, dueDay }); }
    daysLate(today) { return Math.max(0, today - this.dueDay); }
}

class Member {
    static MAX_LOANS = 2;
    loans = new Set();
    constructor(name) { this.name = name; }
    canBorrow() { return this.loans.size < Member.MAX_LOANS; }
}

class Library {
    #free = new Map();   // isbn -> free copy IDs
    #isbnOf = new Map(); // copy ID -> isbn
    #open = new Map();   // copy ID -> Loan, so a copy can never have two open loans

    constructor(copies, finePolicy, loanDays = 14) {
        for (const [isbn, ids] of Object.entries(copies)) {
            this.#free.set(isbn, [...ids]);
            for (const id of ids) this.#isbnOf.set(id, isbn);
        }
        this.finePolicy = finePolicy;
        this.loanDays = loanDays;
    }

    borrow(member, isbn, today) {
        if (!member.canBorrow()) return "LIMIT_REACHED";
        const copyId = this.#free.get(isbn).shift();
        if (!copyId) return "NO_COPY_FREE";
        const loan = new Loan(copyId, member, today + this.loanDays);
        this.#open.set(copyId, loan);
        member.loans.add(loan);
        return copyId;
    }

    giveBack(copyId, today) {
        const loan = this.#open.get(copyId);
        this.#open.delete(copyId);
        loan.member.loans.delete(loan);
        this.#free.get(this.#isbnOf.get(copyId)).push(copyId);
        return this.finePolicy(loan.daysLate(today));
    }
}

const lib = new Library({ DDD: ["c1", "c2"], APoSD: ["c3"] }, (days) => days * 20);
const ana = new Member("Ana"), ben = new Member("Ben");
console.log(lib.borrow(ana, "DDD", 0), lib.borrow(ana, "APoSD", 0), lib.borrow(ana, "DDD", 1));  // c1 c3 LIMIT_REACHED
console.log(lib.borrow(ben, "APoSD", 1), lib.giveBack("c3", 17), lib.borrow(ben, "APoSD", 17));  // NO_COPY_FREE 60 c3
```

**Follow-up: add reservations.** Keep a queue per ISBN in `Library`. On return, hand the copy to the first person waiting instead of putting it back on the shelf.

3. The Counter That Counts Twice: Fragile Base Class **Inheritance vs Composition**

```text
You extend a list class to count how many items were ever added. You override add() and add_all().
Adding 3 items at once reports 6. Why? Fix it without reading the parent's source.
```

#### 1. Inheritance (Broken) **Depends on the Parent's Private Habits**

The parent's `add_all` calls `self.add` for each item. That is an internal detail nobody promised. The subclass counts 3 in `add_all`, then 1 more in each of the 3 `add` calls.

```python
class Bag:
    def __init__(self):
        self.items = []

    def add(self, x):
        self.items.append(x)

    def add_all(self, xs):
        for x in xs:
            self.add(x)  # an internal shortcut the subclass knows nothing about


class CountingBag(Bag):
    added = 0

    def add(self, x):
        self.added += 1
        super().add(x)

    def add_all(self, xs):
        self.added += len(xs)
        super().add_all(xs)


bag = CountingBag()
bag.add_all(["a", "b", "c"])
print(bag.added)  # 6
```

```javascript
class Bag {
    items = [];
    add(x) { this.items.push(x); }
    addAll(xs) { for (const x of xs) this.add(x); } // an internal shortcut the subclass knows nothing about
}

class CountingBag extends Bag {
    added = 0;
    add(x) { this.added += 1; super.add(x); }
    addAll(xs) { this.added += xs.length; super.addAll(xs); }
}

const bag = new CountingBag();
bag.addAll(["a", "b", "c"]);
console.log(bag.added);  // 6
```

#### 2. Composition (Correct) **Depends Only on the Public Contract**

Hold a `Bag` instead of being one. Now the inner object's calls to itself never come back through your code. (Never fix this by deleting the count in `add_all`: it works only until the parent changes its shortcut.)

```python
class Bag:
    def __init__(self):
        self.items = []

    def add(self, x):
        self.items.append(x)

    def add_all(self, xs):
        for x in xs:
            self.add(x)


class CountingBag:
    def __init__(self, inner):
        self._inner = inner
        self.added = 0

    def add(self, x):
        self.added += 1
        self._inner.add(x)

    def add_all(self, xs):
        self.added += len(xs)
        self._inner.add_all(xs)


bag = CountingBag(Bag())
bag.add_all(["a", "b", "c"])
bag.add("d")
print(bag.added)  # 4
```

```javascript
class Bag {
    items = [];
    add(x) { this.items.push(x); }
    addAll(xs) { for (const x of xs) this.add(x); }
}

class CountingBag {
    added = 0;
    constructor(inner) { this.inner = inner; }
    add(x) { this.added += 1; this.inner.add(x); }
    addAll(xs) { this.added += xs.length; this.inner.addAll(xs); }
}

const bag = new CountingBag(new Bag());
bag.addAll(["a", "b", "c"]);
bag.add("d");
console.log(bag.added);  // 4
```

---

<a id="5-uml-in-practice"></a>

## 5. Visualizing Designs: Class, Sequence & State Diagrams in Practice

### Theory

- **Diagrams You Need** `Class + Sequence + State` <!-- great -->
- **Role of UML** `Thinking Tool, Not Paperwork` <!-- great -->
- **Key Arrows** `Composition vs Aggregation` <!-- ok -->
- **Time Budget** `2–4 min sketch` <!-- good -->

UML is often taught as tedious textbook notation with 14 diagram types. In modern engineering and LLD interviews, you only need **three lightweight diagrams**, each answering a fundamentally different question: **Class Diagrams** (what objects exist and how they connect), **Sequence Diagrams** (who calls whom in what order over time), and **State Diagrams** (which lifecycle transitions are legal).

1. **Class Diagram — Static structure & ownership.** Each box lists Class Name, key state fields, and key behavioral methods. The arrows matter far more than decorations:
   - **Composition (`*──`, filled diamond)**: strong whole-part ownership; when the whole dies, parts die (`Order *── LineItem`, `ParkingFloor *── ParkingSpot`).
   - **Aggregation (`o──`, hollow diamond)**: weak "has-a" container; parts survive independently (`Library o── Book`, `Team o── Player`).
   - **Association (`──>`)**: long-lived reference between peers (`Ticket ──> Vehicle`).
   - **Dependency (`- - >`)**: transient use as a parameter or local variable (`CheckoutService - - > Receipt`).
   - **Realization (`- - |>`)** vs **Inheritance (`──|>`)**: implementing an interface vs extending a base class.
2. **Sequence Diagram — Runtime choreography & concurrency.** Class diagrams hide *time*. A sequence diagram lays participants left-to-right and time top-to-bottom, exposing hidden round-trips, lock scopes, failure rollbacks, and race windows between two concurrent actors.
3. **State Transition Diagram — Legal lifecycles.** Whenever an entity has a `status` field (`PENDING`, `HELD`, `CONFIRMED`, `CANCELLED`, `EXPIRED`), draw nodes for states and labelled arrows for `event [guard] / action`. Any missing arrow is an illegal transition you must reject.
4. **Keep diagrams "just enough."** Omit trivial getters/setters and utility types; focus every box and arrow on ownership boundaries, interfaces and invariants.

#### The Three Essential LLD Sketches Side by Side

> **Diagram:** `parking-lot-class-view` — Class view: who owns what, and who depends on the interface. `ParkingLot` owns 1..* `ParkingFloor` → each floor owns 1..* `ParkingSpot` (composition: the part dies with its owner); `ParkingLot` uses `SpotAllocationStrategy` «interface» ← `NearestSpotStrategy` implements it.

> **Diagram:** `seat-hold-sequence` — Sequence view: the seat is locked before the card is charged. Buyer → BookingService: `hold(S1)` → BookingService → SeatLockStore: `tryLock(S1)` (OK, TTL = 5 min) → Buyer → BookingService: `confirm()` → BookingService → PaymentGateway: charge card → Ticket back to the Buyer.

> **Diagram:** `seat-state-machine` — State view: a seat can only move along the drawn arrows. `AVAILABLE` → `hold()` → `LOCKED` → `pay()` → `BOOKED` → `cancel()` → `CANCELLED`; `LOCKED` → timeout / release → `AVAILABLE`; `pay()` without `hold()` has no arrow, so it is rejected.

> **Analogy** 🎬
>
> **Picture it — building blueprints vs plumbing schedule vs electrical interlock**
>
> A floor plan (Class Diagram) shows which rooms exist and which walls are load-bearing; a construction timeline (Sequence Diagram) shows which crew enters in what order so painters don't block electricians; a safety interlock chart (State Diagram) guarantees the elevator doors never open while the car is moving. You need all three views because no single view shows structure, time, and safety simultaneously.

> **Interactive animation:** `lld-uml-three-views`

#### From Arrow to Code

1. **Composition** (`Order *── OrderLine`): the owner creates the part inside itself and never hands it out for others to keep.
2. **Aggregation** (`Team o── Player`): the part is created elsewhere and passed in. The owner keeps a reference.
3. **Association** (`Ticket ──> Spot`): a field. Across aggregates, store the ID instead of the object.
4. **Dependency** (`Report - - > Printer`): only a parameter or a local variable.
5. **Realization** (`StripeGateway - - |> PaymentGateway`): `implements` in typed languages. In Python and JavaScript, the same method names plus a shared contract test.

> **Structure diagram:** `uml-arrows` — The five arrows in one picture. The solid diamond owns its part, the hollow one borrows it, and the dashed triangle means "implements".

#### When to Use It & How to Approach Problems with It

1. **Draw a State Diagram first** for lifecycle-heavy systems (Vending Machine, Order Fulfillment, Ride Trip, Circuit Breaker).
2. **Draw a Sequence Diagram** whenever two threads or external ports interact (Seat Hold + Payment, Cache Miss + DB Load, Transfer between two accounts).
3. **Draw a Class Diagram** to verify dependency direction: arrows should point *toward* stable abstractions/interfaces, with zero cycles.

```python
# Translating a State Diagram directly into an explicit transition table
ALLOWED_TRANSITIONS = {
    "AVAILABLE": {"LOCKED"},
    "LOCKED": {"BOOKED", "AVAILABLE"},
    "BOOKED": {"CANCELLED"},
    "CANCELLED": set(),
}


class Seat:
    def __init__(self, seat_id):
        self.seat_id = seat_id
        self.state = "AVAILABLE"

    def transition(self, next_state):
        if next_state not in ALLOWED_TRANSITIONS[self.state]:
            raise ValueError(f"Illegal transition: {self.state} -> {next_state}")
        self.state = next_state


seat = Seat("A1")
seat.transition("LOCKED")
seat.transition("BOOKED")
print(seat.seat_id, seat.state)  # A1 BOOKED
```

```javascript
// Translating a State Diagram directly into an explicit transition table
const ALLOWED_TRANSITIONS = {
    AVAILABLE: ["LOCKED"],
    LOCKED: ["BOOKED", "AVAILABLE"],
    BOOKED: ["CANCELLED"],
    CANCELLED: [],
};

class Seat {
    constructor(seatId) { this.seatId = seatId; this.state = "AVAILABLE"; }
    transition(nextState) {
        if (!ALLOWED_TRANSITIONS[this.state].includes(nextState)) {
            throw new Error(`Illegal transition: ${this.state} -> ${nextState}`);
        }
        this.state = nextState;
    }
}

const seat = new Seat("A1");
seat.transition("LOCKED");
seat.transition("BOOKED");
console.log(seat.seatId, seat.state);  // A1 BOOKED
```

- **Strength — Catches design flaws in 2 minutes on paper.** Spot circular dependencies, missing lock releases, and illegal state transitions before writing 300 lines of code.
- **Weakness — Stale diagrams mislead.** Keep diagrams small and aligned with code; never spend half an interview drawing getters in ASCII boxes.

> **Tip**
>
> Check your Class Diagram for **dependency cycles** (`A -> B -> A`). Almost every cycle means a shared abstraction or domain event is missing.

### Questions

1. Catching a Hidden Race Condition with a Sequence Diagram **Runtime Choreography**

```text
Scenario: Two buyers concurrently click "Book Seat A1".
Compare (1) an uncoordinated check-then-act sequence vs (2) an atomic lock-before-pay
sequence modeled directly from the Sequence + State diagrams.
```

#### 1. Uncoordinated Check-Then-Act (Broken Sequence) **Double-Booking Race**

When the check (`is_available`) and mutation (`book`) are separated by payment latency, two interleaved calls both observe `AVAILABLE` and double-book the seat.

```python
# Approach 1: Check-then-act race (no LOCKED intermediate state)
class NaiveSeatStore:
    def __init__(self):
        self.seats = {"A1": "AVAILABLE"}

    def check(self, seat_id):
        return self.seats[seat_id] == "AVAILABLE"

    def confirm(self, seat_id, user):
        self.seats[seat_id] = f"BOOKED:{user}"


store = NaiveSeatStore()
# Interleaved sequence: both buyers check before either confirms
b1_ok = store.check("A1")
b2_ok = store.check("A1")
if b1_ok:
    store.confirm("A1", "Alice")
if b2_ok:
    store.confirm("A1", "Bob")
print(b1_ok, b2_ok, store.seats["A1"])  # True True BOOKED:Bob
# Trade-off: Alice paid, yet Bob silently overwrote her seat!
```

```javascript
// Approach 1: Check-then-act race (missing LOCKED state)
const seats = { A1: "AVAILABLE" };
const b1Ok = seats.A1 === "AVAILABLE";
const b2Ok = seats.A1 === "AVAILABLE";
if (b1Ok) seats.A1 = "BOOKED:Alice";
if (b2Ok) seats.A1 = "BOOKED:Bob";
console.log(b1Ok, b2Ok, seats.A1);  // true true BOOKED:Bob
// Trade-off: Double-booking occurs because payment sits between check and state change.
```

#### 2. Atomic Hold-Then-Confirm State Machine (Safe Sequence) **Single-Owner Invariant**

Introducing an explicit `LOCKED` state with an atomic `try_hold` ensures only one buyer owns the hold token; the second buyer is rejected immediately before payment even starts.

```python
# Approach 2: Explicit AVAILABLE -> LOCKED -> BOOKED transition with ownership token
class SafeSeat:
    def __init__(self, seat_id):
        self.seat_id = seat_id
        self.state = "AVAILABLE"
        self.holder = None

    def try_hold(self, user):
        if self.state != "AVAILABLE":
            return False
        self.state = "LOCKED"
        self.holder = user
        return True

    def confirm(self, user):
        if self.state != "LOCKED" or self.holder != user:
            raise ValueError(f"{user} does not hold lock on {self.seat_id}")
        self.state = "BOOKED"


seat = SafeSeat("A1")
print(seat.try_hold("Alice"), seat.try_hold("Bob"))  # True False
seat.confirm("Alice")
print(seat.state, seat.holder)  # BOOKED Alice
# Trade-off: Adding the intermediate LOCKED state eliminates double-booking cleanly.
```

```javascript
// Approach 2: Explicit AVAILABLE -> LOCKED -> BOOKED transition with ownership token
class SafeSeat {
    constructor(seatId) {
        this.seatId = seatId;
        this.state = "AVAILABLE";
        this.holder = null;
    }

    tryHold(user) {
        if (this.state !== "AVAILABLE") return false;
        this.state = "LOCKED";
        this.holder = user;
        return true;
    }

    confirm(user) {
        if (this.state !== "LOCKED" || this.holder !== user) {
            throw new Error(`${user} does not hold lock on ${this.seatId}`);
        }
        this.state = "BOOKED";
    }
}

const seat = new SafeSeat("A1");
console.log(seat.tryHold("Alice"), seat.tryHold("Bob"));  // true false
seat.confirm("Alice");
console.log(seat.state, seat.holder);  // BOOKED Alice
// Trade-off: Second buyer fails fast before payment is ever attempted.
```

> **Interactive animation:** `q-seat-sequence-race`

2. Choosing the Right Arrow for Seven Relationships **Class Diagram Practice**

```text
Pick composition, aggregation, association, dependency, inheritance or realization:
  1. House and Room              5. StripeGateway and the PaymentGateway interface
  2. Playlist and Song           6. SavingsAccount and Account
  3. Order and Customer          7. Invoice and one of its InvoiceLines
  4. ReportService and a PdfWriter that is passed to one method
```

#### Answer: Ask three short questions **Lifetime · Field · Kind**

1. **House and Room: composition.** Demolish the house and its rooms are gone.
2. **Playlist and Song: aggregation.** Delete the playlist and the songs stay.
3. **Order and Customer: association.** An order remembers its customer, but neither is a part of the other.
4. **ReportService and PdfWriter: dependency.** It is only a parameter. No field keeps it.
5. **StripeGateway and PaymentGateway: realization.** A class implements an interface.
6. **SavingsAccount and Account: inheritance.** It extends a class that has code in it.
7. **Invoice and InvoiceLine: composition.** A line has no meaning outside its invoice.

The three questions, in order:

1. Is one a *kind of* the other? Use inheritance or realization.
2. Is there a field that keeps it? If not, it is a dependency.
3. If the owner dies, does the part die too? Yes means composition. No means aggregation, or plain association when "part of" sounds wrong.

If you hesitate between aggregation and association in an interview, draw the plain arrow and say who owns the lifetime. That sentence matters more than the diamond.

3. Finding Bugs in a State Diagram Before Coding **Graph Check**

```text
A teammate sends this order lifecycle as a table:
  NEW -> PAID, CANCELLED      PAID -> SHIPPED        SHIPPED -> DELIVERED
  ON_HOLD -> PAID             DELIVERED -> (end)     CANCELLED -> (end)
Find states nobody can reach, and states with no way out that are not meant to be final.
```

#### Answer: A state diagram is a graph, so search it **O(States + Arrows)**

Walk from the start state. Anything you never visit is unreachable. Anything with no outgoing arrow must be on the list of final states.

```python
def check_lifecycle(arrows, start, finals):
    seen, todo = {start}, [start]
    while todo:
        for nxt in arrows[todo.pop()]:
            if nxt not in seen:
                seen.add(nxt)
                todo.append(nxt)
    unreachable = sorted(set(arrows) - seen)
    stuck = sorted(s for s, out in arrows.items() if not out and s not in finals)
    return unreachable, stuck


arrows = {
    "NEW": ["PAID", "CANCELLED"], "PAID": ["SHIPPED"], "SHIPPED": ["DELIVERED"],
    "ON_HOLD": ["PAID"], "DELIVERED": [], "CANCELLED": [],
}
print(check_lifecycle(arrows, "NEW", {"DELIVERED", "CANCELLED"}))  # (['ON_HOLD'], [])
arrows["PAID"] = ["SHIPPED", "ON_HOLD", "REFUND_PENDING"]
arrows["REFUND_PENDING"] = []  # someone forgot the arrow to REFUNDED
print(check_lifecycle(arrows, "NEW", {"DELIVERED", "CANCELLED"}))  # ([], ['REFUND_PENDING'])
```

```javascript
function checkLifecycle(arrows, start, finals) {
    const seen = new Set([start]), todo = [start];
    while (todo.length) {
        for (const next of arrows[todo.pop()]) {
            if (!seen.has(next)) { seen.add(next); todo.push(next); }
        }
    }
    const states = Object.keys(arrows);
    return {
        unreachable: states.filter((s) => !seen.has(s)),
        stuck: states.filter((s) => arrows[s].length === 0 && !finals.includes(s)),
    };
}

const arrows = {
    NEW: ["PAID", "CANCELLED"], PAID: ["SHIPPED"], SHIPPED: ["DELIVERED"],
    ON_HOLD: ["PAID"], DELIVERED: [], CANCELLED: [],
};
console.log(checkLifecycle(arrows, "NEW", ["DELIVERED", "CANCELLED"]));  // { unreachable: [ 'ON_HOLD' ], stuck: [] }
arrows.PAID = ["SHIPPED", "ON_HOLD", "REFUND_PENDING"];
arrows.REFUND_PENDING = []; // someone forgot the arrow to REFUNDED
console.log(checkLifecycle(arrows, "NEW", ["DELIVERED", "CANCELLED"]));  // { unreachable: [], stuck: [ 'REFUND_PENDING' ] }
```

Keep this as a unit test next to your transition table. It costs ten lines and catches every forgotten arrow.

<a id="unit-2"></a>

## Unit 2 — Domain Modeling, Contracts & Clean Boundaries

How to build rich domain models that protect business invariants, eliminate illegal states by construction, combine Design by Contract with SOLID, design ergonomic APIs under Hyrum's Law, and isolate pure domain logic from storage and I/O.

---

<a id="6-domain-modeling-and-aggregates"></a>

## 6. Rich Domain Modeling: Entities, Value Objects & Aggregates

### Theory

- **Identity Matters** `Entity` <!-- good -->
- **Value Matters** `Immutable Value Object` <!-- great -->
- **Consistency Unit** `Aggregate Root` <!-- great -->
- **Anti-Pattern** `Anemic Domain Model` <!-- bad -->

Most real-world LLD failures happen not because someone picked the wrong design pattern, but because their domain objects are **Anemic Domain Models** — passive bags of getters and setters (`order.setStatus("PAID")`) while business rules scatter across five different service classes. Eric Evans and Vaughn Vernon's **Domain-Driven Design (DDD) tactical patterns** give us precise structural primitives to keep invariants airtight.

1. **Entities have continuous identity across time and mutation.** Two `User` objects with the same name are still different users if their `user_id` differs; a `User` who changes email is still the same entity. Equality is defined by identity (`id`), never by mutable attributes.
2. **Value Objects have no identity, are completely immutable, and compare by value.** `Money(500, "USD")`, `DateRange(start, end)`, `EmailAddress`, and `SeatCoordinate(row, col)` are Value Objects. Wrapping primitives in Value Objects eliminates **Primitive Obsession** (accidentally adding USD to EUR, or swapping `start_ts` and `end_ts`).
3. **Aggregates define transactional consistency boundaries.** An **Aggregate** is a cluster of Entities and Value Objects treated as one atomic unit of change, guarded by a single entry point called the **Aggregate Root** (e.g., `Order` is the root owning `OrderLine` items).
4. **External code may ONLY hold references to Aggregate Roots and mutate via root commands.** Nobody outside `Order` may directly mutate `order.lines.append(...)` or `order.status = "PAID"`. Instead, callers invoke intent-revealing commands (`order.add_line(...)`, `order.mark_paid(receipt)`) that enforce every cross-field invariant atomically.
5. **Reference other Aggregates by ID, not direct object graphs.** Keeping Aggregates small (e.g., `Order` stores `customer_id`, not the entire mutable `Customer` object) prevents giant object graphs, avoids lock contention across unrelated entities, and maps cleanly to databases.

> **Diagram:** `entity-vs-value-object` — Entity: same ID, same thing. Value object: same values, equal. Entity (compared by id): `User u-7` with `alice@old.com` == `User u-7` with `alice@new.com` (email changed, id kept: the same user); `User u-7` named Alice != `User u-9` named Alice (a different user). Value object (compared by value): `Money(500, "USD")` == `Money(500, "USD")` (swap one for the other); `Money(500, "USD")` != `Money(500, "EUR")`. A value never changes: `add()` returns a new one.

#### Rich Aggregate vs Anemic Domain Model

> **Diagram:** `aggregate-root-one-door` — Rich aggregate: every change goes through the root's checks. Anemic: `OrderService` runs `order.items.append(x)` (no `status == DRAFT` check) and `RefundService` sets `order.status = "REFUNDED"` (no check that it was `PAID`) on public fields. Rich: Callers → `Order` (root) → `add_item(sku, money, qty)` checks `status == DRAFT` and `qty > 0`; `mark_paid(receipt)` checks `total == receipt.amount`; `refund()` checks `status == PAID`.

> **Analogy** 🎬
>
> **Picture it — a bank vault door vs an open cash drawer**
>
> An Anemic Model is an open cash drawer in the lobby: every clerk grabs bills directly and is merely *hoped* to write a receipt. An Aggregate Root is a vault with one teller window: every deposit and withdrawal passes through the same guarded counter so the ledger can never go out of balance.

> **Interactive animation:** `lld-ddd-aggregate`

#### Which Building Block Is This?

1. **Does it have a life of its own?** You track it over time by an ID → **Entity** (`Order`, `Member`).
2. **Is it only a value?** Two equal ones can replace each other → **Value Object** (`Money`, `DateRange`).
3. **Is it an action on several aggregates that belongs to none of them?** → **Domain Service** (`transfer(from, to, amount)`). It keeps no state.
4. **Does it load and save whole aggregates?** → **Repository** (`orders.get(id)`, `orders.save(order)`). One per aggregate root, not one per table.
5. **Is building it complicated, or are there several valid ways?** → **Factory** (`Order.from_cart(cart)`). It never returns a half-built object.
6. **Did something happen that others care about?** → **Domain Event** (`OrderPlaced`). Name it in the past tense and never change it.

#### When to Use It & How to Approach Problems with It

1. **Hunt for Primitive Obsession first.** Whenever you see raw `float` for money, raw `(start, end)` ints for bookings, or raw `str` for emails/currencies, turn them into immutable Value Objects.
2. **Draw boxes around invariants to find Aggregate Roots.** Ask: "Which objects MUST change together to keep business rules true?" Group those inside one Aggregate; link separate Aggregates by ID.
3. **Replace every `set_status()` with a domain verb.** Prefer `order.submit()`, `order.cancel(reason)`, `booking.confirm(payment_id)`.

```python
# Immutable Value Object (Money) + Rich Aggregate Root (Order)
from dataclasses import dataclass


@dataclass(frozen=True)
class Money:
    cents: int
    currency: str

    def __post_init__(self):
        if self.cents < 0:
            raise ValueError("Money cannot be negative")

    def add(self, other):
        if self.currency != other.currency:
            raise ValueError(f"Currency mismatch: {self.currency} vs {other.currency}")
        return Money(self.cents + other.cents, self.currency)


class Order:
    def __init__(self, order_id, currency="USD"):
        self.order_id = order_id
        self._currency = currency
        self._lines = []
        self._status = "DRAFT"

    def add_line(self, sku, unit_price, qty):
        if self._status != "DRAFT":
            raise ValueError("Cannot modify a submitted order")
        if qty <= 0:
            raise ValueError("Quantity must be positive")
        self._lines.append((sku, unit_price, qty))

    def total(self):
        acc = Money(0, self._currency)
        for _, price, qty in self._lines:
            acc = acc.add(Money(price.cents * qty, price.currency))
        return acc

    def submit(self):
        if not self._lines:
            raise ValueError("Cannot submit an empty order")
        self._status = "SUBMITTED"


order = Order("O-1", "USD")
order.add_line("KB-1", Money(5000, "USD"), 2)
order.submit()
print(order.total().cents, order.total().currency, order._status)  # 10000 USD SUBMITTED
```

```javascript
// Immutable Value Object (Money) + Rich Aggregate Root (Order)
class Money {
    constructor(cents, currency) {
        if (!Number.isInteger(cents) || cents < 0) throw new Error("Money must be whole, non-negative cents");
        this.cents = cents;
        this.currency = currency;
        Object.freeze(this);
    }
    add(other) {
        if (this.currency !== other.currency) throw new Error(`Currency mismatch: ${this.currency} vs ${other.currency}`);
        return new Money(this.cents + other.cents, this.currency);
    }
}

class Order {
    #lines = [];
    #status = "DRAFT";
    constructor(orderId, currency = "USD") { this.orderId = orderId; this.currency = currency; }
    get status() { return this.#status; }

    addLine(sku, unitPrice, qty) {
        if (this.#status !== "DRAFT") throw new Error("Cannot modify a submitted order");
        if (qty <= 0) throw new Error("Quantity must be positive");
        this.#lines.push({ sku, unitPrice, qty });
    }
    total() {
        return this.#lines.reduce(
            (sum, l) => sum.add(new Money(l.unitPrice.cents * l.qty, l.unitPrice.currency)),
            new Money(0, this.currency),
        );
    }
    submit() {
        if (this.#lines.length === 0) throw new Error("Cannot submit an empty order");
        this.#status = "SUBMITTED";
    }
}

const order = new Order("O-1", "USD");
order.addLine("KB-1", new Money(5000, "USD"), 2);
order.submit();
console.log(order.total().cents, order.total().currency, order.status);  // 10000 USD SUBMITTED
```

- **Strength — Impossible to bypass invariants.** Every mutation enters through the Aggregate Root, eliminating duplicate checks across services.
- **Weakness — Oversized Aggregates hurt concurrency.** Never bundle an entire `Customer` + all historical `Orders` into one Aggregate; keep Aggregates as small as the true consistency invariant allows.

> **Warning**
>
> Never store money as binary `float` (`0.1 + 0.2 == 0.30000000000000004`). Always model `Money` as integer minor units (`cents`) + `currency` (or exact `Decimal`), and validate currency equality on every arithmetic operation.

### Questions

1. Enforcing Cross-Entity Invariants in an E-Commerce Order Aggregate **Aggregate Root vs Anemic Model**

```text
Scenario: An Order holds OrderLines and a discount coupon. Invariants:
(1) total discount can never exceed subtotal,
(2) no lines can be added or removed once CONFIRMED,
(3) confirming an empty order is forbidden.
Compare an Anemic Service approach against a Rich Aggregate Root.
```

#### 1. Anemic Data Bag + External Service (Fragile Baseline) **Bypassable Invariants**

With public mutable fields, any secondary service or admin script can add items after confirmation or apply a discount larger than the order total.

```python
# Approach 1: Anemic data bag - invariants depend on every caller remembering all rules
class AnemicOrder:
    def __init__(self, order_id):
        self.id = order_id
        self.items = []      # public mutable list
        self.discount = 0
        self.status = "DRAFT"


def confirm_order(order):
    order.status = "CONFIRMED"


o = AnemicOrder("O-9")
o.items.append(("Mouse", 2000))
confirm_order(o)
o.items.append(("SneakyItem", 9999))  # silently breaks post-confirm invariant!
o.discount = 50000                    # negative total!
print(o.status, len(o.items), sum(p for _, p in o.items) - o.discount)  # CONFIRMED 2 -38001
# Trade-off: Zero protection; every caller must defensively re-check status and totals.
```

```javascript
// Approach 1: Anemic plain object - invariants can be broken from anywhere
const order = { id: "O-9", items: [["Mouse", 2000]], discount: 0, status: "DRAFT" };
order.status = "CONFIRMED";
order.items.push(["SneakyItem", 9999]); // breaks invariant silently
order.discount = 50000;                 // yields negative net total
const net = order.items.reduce((s, [, p]) => s + p, 0) - order.discount;
console.log(order.status, order.items.length, net);  // CONFIRMED 2 -38001
// Trade-off: Business rules scatter across callers and drift out of sync.
```

#### 2. Rich `Order` Aggregate Root with Value Objects (Optimal) **Self-Validating · Atomic**

Encapsulate `_items`, `_discount`, and `_status` privately; return defensive snapshots on read; enforce all three invariants on every command.

```python
# Approach 2: Rich Aggregate Root enforcing all invariants atomically
class RichOrder:
    def __init__(self, order_id):
        self.order_id = order_id
        self._items = []
        self._discount_cents = 0
        self._status = "DRAFT"

    def add_item(self, sku, price_cents):
        if self._status != "DRAFT":
            raise ValueError("Cannot edit confirmed order")
        if price_cents <= 0:
            raise ValueError("Price must be positive")
        self._items.append((sku, price_cents))

    def apply_discount(self, cents):
        if self._status != "DRAFT":
            raise ValueError("Cannot discount confirmed order")
        if cents < 0 or cents > self.subtotal_cents():
            raise ValueError("Discount exceeds subtotal")
        self._discount_cents = cents

    def subtotal_cents(self):
        return sum(p for _, p in self._items)

    def net_total_cents(self):
        return self.subtotal_cents() - self._discount_cents

    def confirm(self):
        if not self._items:
            raise ValueError("Cannot confirm empty order")
        self._status = "CONFIRMED"

    def items_snapshot(self):
        return tuple(self._items)  # defensive immutable copy


order = RichOrder("O-9")
order.add_item("Mouse", 2000)
order.apply_discount(500)
order.confirm()
print(order._status, len(order.items_snapshot()), order.net_total_cents())  # CONFIRMED 1 1500
# Trade-off: All three invariants are guaranteed structurally; callers cannot corrupt state.
```

```javascript
// Approach 2: Rich Aggregate Root enforcing all invariants atomically
class RichOrder {
    #items = [];
    #discountCents = 0;
    #status = "DRAFT";

    constructor(orderId) { this.orderId = orderId; }

    addItem(sku, priceCents) {
        if (this.#status !== "DRAFT") throw new Error("Cannot edit confirmed order");
        if (priceCents <= 0) throw new Error("Price must be positive");
        this.#items.push(Object.freeze({ sku, priceCents }));
    }

    applyDiscount(cents) {
        if (this.#status !== "DRAFT") throw new Error("Cannot discount confirmed order");
        if (cents < 0 || cents > this.subtotalCents()) throw new Error("Discount exceeds subtotal");
        this.#discountCents = cents;
    }

    subtotalCents() { return this.#items.reduce((s, it) => s + it.priceCents, 0); }
    netTotalCents() { return this.subtotalCents() - this.#discountCents; }

    confirm() {
        if (this.#items.length === 0) throw new Error("Cannot confirm empty order");
        this.#status = "CONFIRMED";
    }

    get status() { return this.#status; }
    itemsSnapshot() { return Object.freeze([...this.#items]); }
}

const order = new RichOrder("O-9");
order.addItem("Mouse", 2000);
order.applyDiscount(500);
order.confirm();
console.log(order.status, order.itemsSnapshot().length, order.netTotalCents());  // CONFIRMED 1 1500
// Trade-off: Private fields + frozen snapshots protect invariants against accidental mutation.
```

> **Interactive animation:** `q-aggregate-vs-anemic`

2. The Same Invoice, One Cent Apart in Two Services **Rounding Is a Business Rule**

```text
A Python service and a Node service both charge 5% tax on 250 cents (exactly 12.5 cents).
One returns 12 and the other returns 13. Explain the difference and fix it for good.
```

#### Answer: Put rounding inside Money and do it in whole numbers **1 Rule, 1 Place**

Python's `round()` rounds a half to the nearest **even** number, so 12.5 becomes 12. JavaScript's `Math.round()` rounds a half **up**, so 12.5 becomes 13. Neither is wrong. They are different rules, and nobody chose one.

Store the rate in basis points (5% = 500) and use integer math, so no float is involved. Then both languages must agree.

```python
def percent_half_up(cents, basis_points):
    """Half-up rounding with whole numbers only. For non-negative amounts."""
    return (cents * basis_points + 5000) // 10000


print(round(250 * 0.05), percent_half_up(250, 500))  # 12 13
print(percent_half_up(1999, 825))                    # 165
```

```javascript
// Half-up rounding with whole numbers only. For non-negative amounts.
function percentHalfUp(cents, basisPoints) {
    return Math.floor((cents * basisPoints + 5000) / 10000);
}

console.log(Math.round(250 * 0.05), percentHalfUp(250, 500));  // 13 13
console.log(percentHalfUp(1999, 825));                         // 165
```

1. Ask the business (or the tax office) which rule applies. Write it down once, inside `Money`.
2. Decide *where* to round: once per line, or once on the total. The two can differ by a few cents.
3. JavaScript integers are exact only up to `Number.MAX_SAFE_INTEGER` (about 9 quadrillion). Use `BigInt` beyond that.

3. Where Does a Transfer Between Two Accounts Belong? **Domain Service**

```text
Account is an aggregate: it protects "balance never drops below zero".
A transfer changes two accounts. Should it be Account.transfer(other), or something else?
```

#### Answer: A small domain service that uses both aggregates **Neither Account Is the Expert**

Neither account knows the other's rules, so `a.transfer_to(b)` would make one aggregate change another. Put the action in its own verb. The rules stay in the accounts, and the service only decides the order: take first, because that is the step that can fail.

```python
class Account:
    def __init__(self, account_id, cents):
        self.account_id, self._cents = account_id, cents

    @property
    def cents(self):
        return self._cents

    def withdraw(self, cents):
        if cents <= 0 or cents > self._cents:
            raise ValueError(f"{self.account_id}: cannot withdraw {cents}")
        self._cents -= cents

    def deposit(self, cents):
        if cents <= 0:
            raise ValueError("deposit must be positive")
        self._cents += cents


def transfer(source, target, cents):  # the domain service: no state of its own
    source.withdraw(cents)  # the only step that can refuse, so it goes first
    target.deposit(cents)


a, b = Account("A", 500), Account("B", 0)
transfer(a, b, 200)
try:
    transfer(a, b, 900)
except ValueError as err:
    print(err, "|", a.cents, b.cents)  # A: cannot withdraw 900 | 300 200
```

```javascript
class Account {
    #cents;
    constructor(accountId, cents) { this.accountId = accountId; this.#cents = cents; }
    get cents() { return this.#cents; }
    withdraw(cents) {
        if (cents <= 0 || cents > this.#cents) throw new Error(`${this.accountId}: cannot withdraw ${cents}`);
        this.#cents -= cents;
    }
    deposit(cents) {
        if (cents <= 0) throw new Error("deposit must be positive");
        this.#cents += cents;
    }
}

function transfer(source, target, cents) { // the domain service: no state of its own
    source.withdraw(cents); // the only step that can refuse, so it goes first
    target.deposit(cents);
}

const a = new Account("A", 500), b = new Account("B", 0);
transfer(a, b, 200);
try {
    transfer(a, b, 900);
} catch (err) {
    console.log(err.message, "|", a.cents, b.cents);  // A: cannot withdraw 900 | 300 200
}
```

In a real system both saves go in one database transaction, or you record the transfer as one ledger entry (Topic 33).

---

<a id="7-type-driven-design"></a>

## 7. Type-Driven Design: Parse Don't Validate & Unrepresentable Illegal States

### Theory

- **Boundary Rule** `Parse, Don't Validate` <!-- great -->
- **Modeling Rule** `Make Illegal States Unrepresentable` <!-- great -->
- **Anti-Pattern** `Boolean & Nullable Soup` <!-- bad -->
- **Payoff** `Zero Redundant Checks Inside Core` <!-- good -->

Two ideas popularized by Yaron Minsky and Alexis King have reshaped modern low-level design across TypeScript, Rust, Kotlin, Java (`sealed` classes), and Python (`dataclass` + union types): **Make Illegal States Unrepresentable** and **Parse, Don't Validate**. Together, they turn runtime defensive-programming spaghetti into clean, self-verifying domain models.

1. **Boolean and nullable flag soup breeds illegal states.** Consider a `Payment` record with `{ status, paid_at, failure_reason, refund_id }`. Nothing stops code from creating a `FAILED` payment with a non-null `paid_at` and a null `failure_reason`. Every downstream consumer must add paranoid `if` checks because the data shape permits nonsensical combinations.
2. **Make illegal states unrepresentable with tagged state types (Sum Types / ADTs).** Model each mutually exclusive lifecycle state as its own distinct type holding *only* the fields valid in that state:
   - `PendingPayment(amount)`
   - `CapturedPayment(amount, paid_at, receipt_id)`
   - `FailedPayment(amount, reason)`
   - `RefundedPayment(amount, receipt_id, refund_id)`
   Now a `FailedPayment` literally cannot hold a `receipt_id`, and a `CapturedPayment` is guaranteed to have `paid_at`.
3. **Validation forgets; parsing remembers.** A *validator* takes a raw `str`, checks `if "@" in email`, returns `True`, and leaves the value as an untyped `str`. Three functions deeper, the next engineer has no proof that the `str` was checked, so they validate it again (shotgun parsing). A *parser* checks the raw input **once at the system boundary** and transforms it into a refined domain type (`EmailAddress`, `NonEmptyList`, `PositiveCents`).
4. **Core domain functions accept only parsed types.** Once untrusted JSON/HTTP/CLI input is parsed at the boundary, inner domain methods assume validity and stay remarkably clean, fast, and branch-free.

#### Flag Soup vs Tagged State Modeling

```text
Flag Soup (16 combinations; only 4 are legal!)
  Payment { is_paid: bool, is_failed: bool, paid_at: Optional, reason: Optional }

Tagged State Types (4 constructors; 100% legal!)
  Payment = Pending(amount)
          | Captured(amount, paid_at, receipt_id)
          | Failed(amount, reason)
          | Refunded(amount, receipt_id, refund_id)
```

> **Diagram:** `payment-flags-vs-tagged-types` — Tagged types: a failed payment has no slot for a receipt. One record with four loose fields allows `status = FAILED`, `paid_at = 10:02`, `failure_reason = null`, `refund_id = null`. Four types hold only valid fields: `PendingPayment(amount)`, `CapturedPayment(amount, paid_at, receipt_id)`, `FailedPayment(amount, reason)`, `RefundedPayment(amount, receipt_id, refund_id)`.

> **Analogy** 🎬
>
> **Picture it — airport security vs checking passports at every boarding gate seat**
>
> Parsing at the boundary is airport security: once you pass the checkpoint, you receive a stamped boarding pass (a refined type). Gate agents and flight attendants don't x-ray your luggage again at every row — possessing the boarding pass *is* the proof.

> **Diagram:** `parse-at-the-boundary` — Parse once at the edge: the core only ever sees `EmailAddress`. `" Alice@Example.COM "` → `EmailAddress.parse()` (strip + lower, needs `@`, needs `.` after `@`) → `EmailAddress("alice@example.com")` → `send_receipt()` with no re-check. `"bob"` → `EmailAddress.parse()` → `ValueError: Invalid email: 'bob'` → `send_receipt()` is never called.

> **Interactive animation:** `lld-parse-dont-validate`

#### When to Use It & How to Approach Problems with It

1. **Inspect any class with 2+ booleans (`is_loading`, `is_error`, `is_cancelled`) or optional fields that depend on a `status` enum.** Replace them with explicit state classes or tagged unions.
2. **Create smart constructors / `parse()` factory methods** at system edges (API controllers, CLI parsers, file readers) that return either a valid domain object or a structured error.
3. **Keep core domain logic ignorant of raw strings, nulls and wire formats.**

```python
# Parse once at the boundary into refined Value Objects + Tagged States
from dataclasses import dataclass


@dataclass(frozen=True)
class EmailAddress:
    value: str

    @classmethod
    def parse(cls, raw):
        cleaned = str(raw).strip().lower()
        if "@" not in cleaned or "." not in cleaned.split("@")[-1]:
            raise ValueError(f"Invalid email: {raw!r}")
        return cls(cleaned)


@dataclass(frozen=True)
class GuestUser:
    session_id: str


@dataclass(frozen=True)
class VerifiedUser:
    user_id: str
    email: EmailAddress


def send_receipt(user):  # Only VerifiedUser even HAS an email attribute
    if isinstance(user, GuestUser):
        return f"skip:{user.session_id}"
    return f"sent:{user.email.value}"


u = VerifiedUser("u1", EmailAddress.parse("  Alice@Example.COM "))
print(send_receipt(GuestUser("s9")), send_receipt(u))  # skip:s9 sent:alice@example.com
```

```javascript
// Parse once at the boundary into refined Value Objects + Tagged States
class EmailAddress {
    constructor(value) { this.value = value; Object.freeze(this); }
    static parse(raw) {
        const cleaned = String(raw).trim().toLowerCase();
        if (!cleaned.includes("@") || !cleaned.split("@").at(-1).includes(".")) {
            throw new Error(`Invalid email: ${raw}`);
        }
        return new EmailAddress(cleaned);
    }
}

const guest = (sessionId) => Object.freeze({ kind: "GUEST", sessionId });
const verified = (userId, email) => Object.freeze({ kind: "VERIFIED", userId, email });

function sendReceipt(user) { // Only a verified user even HAS an email
    return user.kind === "GUEST" ? `skip:${user.sessionId}` : `sent:${user.email.value}`;
}

const u = verified("u1", EmailAddress.parse("  Alice@Example.COM "));
console.log(sendReceipt(guest("s9")), sendReceipt(u));  // skip:s9 sent:alice@example.com
```

- **Strength — Eliminates entire categories of null-pointer and impossible-state bugs.** Reviewers and compilers verify completeness automatically.
- **Weakness — Slight verbosity in dynamic languages.** Even in Python/JS, small frozen dataclasses or tagged objects pay for themselves quickly on core lifecycle entities.

> **Tip**
>
> Whenever you write a comment like `# only non-null when status == SHIPPED`, treat that comment as a flashing alarm bell: split that entity into distinct state types so the invariant is enforced by structure instead of comments.

### Questions

1. Eliminating Illegal States in an Async Connection / Request Lifecycle **Tagged States vs Flag Soup**

```text
Scenario: Model a remote fetch / payment job that moves through IDLE, IN_FLIGHT,
SUCCEEDED (has data), or FAILED (has error).
Compare a nullable boolean-flag object against tagged state variants.
```

#### 1. Nullable Boolean Flags (Illegal States Possible) **Defensively Checked Everywhere**

Callers can easily set `error = "timeout"` while forgetting to clear `is_loading = True` or stale `data`, creating contradictory states.

```python
# Approach 1: Nullable flag soup allows contradictory states (loading AND failed AND data)
class FlagJob:
    def __init__(self):
        self.loading = False
        self.data = None
        self.error = None


job = FlagJob()
job.loading = True
job.data = {"tx": 1}
job.error = "timeout"  # Contradictory state silently permitted!
print(job.loading, job.data is not None, job.error)  # True True timeout
# Trade-off: Every consumer must guess precedence between loading, data, and error.
```

```javascript
// Approach 1: Nullable flag soup allows contradictory states
const job = { loading: true, data: { tx: 1 }, error: "timeout" };
console.log(job.loading, job.data !== null, job.error);  // true true timeout
// Trade-off: Impossible combinations sneak into UI/services whenever one field is forgotten.
```

#### 2. Tagged State Variants with Boundary Parser (Optimal) **100% Legal States**

Each variant carries *only* the fields valid for that state, and `render_status` handles every variant cleanly with zero null ambiguity.

```python
# Approach 2: Mutually exclusive tagged states (illegal combinations unrepresentable)
from dataclasses import dataclass


@dataclass(frozen=True)
class Idle:
    pass


@dataclass(frozen=True)
class InFlight:
    attempt: int


@dataclass(frozen=True)
class Succeeded:
    receipt_id: str


@dataclass(frozen=True)
class Failed:
    reason: str


def describe(state):
    if isinstance(state, Idle):
        return "ready"
    if isinstance(state, InFlight):
        return f"running#{state.attempt}"
    if isinstance(state, Succeeded):
        return f"ok:{state.receipt_id}"
    if isinstance(state, Failed):
        return f"err:{state.reason}"
    raise TypeError(f"Unknown state: {state!r}")


states = [Idle(), InFlight(1), Succeeded("RX-77"), Failed("timeout")]
print([describe(s) for s in states])  # ['ready', 'running#1', 'ok:RX-77', 'err:timeout']
# Trade-off: Zero stale-field bugs; switching states replaces the whole immutable state object.
```

```javascript
// Approach 2: Mutually exclusive discriminated union states
const Idle = () => Object.freeze({ kind: "IDLE" });
const InFlight = (attempt) => Object.freeze({ kind: "IN_FLIGHT", attempt });
const Succeeded = (receiptId) => Object.freeze({ kind: "SUCCEEDED", receiptId });
const Failed = (reason) => Object.freeze({ kind: "FAILED", reason });

function describe(state) {
    switch (state.kind) {
        case "IDLE": return "ready";
        case "IN_FLIGHT": return `running#${state.attempt}`;
        case "SUCCEEDED": return `ok:${state.receiptId}`;
        case "FAILED": return `err:${state.reason}`;
        default: throw new Error(`Unknown state: ${state.kind}`);
    }
}

const states = [Idle(), InFlight(1), Succeeded("RX-77"), Failed("timeout")];
console.log(states.map(describe).join(", "));  // ready, running#1, ok:RX-77, err:timeout
// Trade-off: Discriminated `kind` guarantees only valid fields exist per state.
```

> **Interactive animation:** `q-illegal-states-adt`

2. Make the Compiler or the Test Find the Missing Case **Exhaustive Matching**

```text
Payment has three variants: CARD, UPI, CASH. Someone adds WALLET. Five places switch on the
variant, and only four are updated. How do you make sure the fifth cannot go unnoticed?
```

#### Answer: No default that hides the gap **Fail on the Unknown Case**

A `default: return 0` turns a forgotten case into a silent wrong answer. Do one of these instead:

1. **Typed languages:** let the type checker prove that every case is handled. TypeScript uses the `never` type, and Python uses `assert_never`, which mypy and pyright check.
2. **Plain JavaScript or Python:** keep the variants in one list, throw on an unknown one, and add one test that loops over the list.

```python
from enum import Enum


class Method(Enum):
    CARD = "card"
    UPI = "upi"
    CASH = "cash"
    WALLET = "wallet"  # newly added


def fee_cents(method, cents):
    match method:
        case Method.CARD:
            return cents * 2 // 100
        case Method.UPI | Method.CASH:
            return 0
        case _:
            raise NotImplementedError(f"No fee rule for {method.name}")


missing = []
for m in Method:  # one loop tests every variant, including ones added later
    try:
        fee_cents(m, 1000)
    except NotImplementedError as err:
        missing.append(str(err))
print(missing)  # ['No fee rule for WALLET']
```

```javascript
const METHODS = Object.freeze(["CARD", "UPI", "CASH", "WALLET"]); // WALLET is newly added

function feeCents(method, cents) {
    switch (method) {
        case "CARD": return Math.floor((cents * 2) / 100);
        case "UPI":
        case "CASH": return 0;
        default: throw new Error(`No fee rule for ${method}`);
    }
}

const missing = [];
for (const m of METHODS) { // one loop tests every variant, including ones added later
    try { feeCents(m, 1000); } catch (err) { missing.push(err.message); }
}
console.log(missing);  // [ 'No fee rule for WALLET' ]
```

3. Parse a Sign-Up Form and Report Every Problem at Once **Collect Errors at the Edge**

```text
Raw input: {"email": "bob", "age": "17", "country": "in"}. Rules: valid email, age 18 or more,
country is one of IN, US, DE. Return either a fully valid SignUp or the list of ALL problems.
```

#### Answer: One parser per field, one place that combines them **All Errors or a Valid Object**

Stopping at the first error makes the user fix the form three times. Run every field parser, collect the failures, and build the object only when there are none. Nothing half-valid ever leaves this function.

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class SignUp:
    email: str
    age: int
    country: str


def parse_email(raw):
    value = str(raw or "").strip().lower()
    if value.count("@") != 1 or "." not in value.split("@")[1]:
        raise ValueError("must be a valid address")
    return value


def parse_age(raw):
    if not str(raw).isdigit() or int(raw) < 18:
        raise ValueError("must be a whole number, 18 or more")
    return int(raw)


def parse_country(raw):
    value = str(raw or "").upper()
    if value not in ("IN", "US", "DE"):
        raise ValueError("is not supported")
    return value


PARSERS = {"email": parse_email, "age": parse_age, "country": parse_country}


def parse_sign_up(raw):
    values, errors = {}, []
    for field, parse in PARSERS.items():
        try:
            values[field] = parse(raw.get(field))
        except ValueError as err:
            errors.append(f"{field} {err}")
    return (None, errors) if errors else (SignUp(**values), [])


print(parse_sign_up({"email": "bob", "age": "17", "country": "in"}))
# (None, ['email must be a valid address', 'age must be a whole number, 18 or more'])
print(parse_sign_up({"email": " Bob@Mail.com", "age": "30", "country": "in"})[0])
# SignUp(email='bob@mail.com', age=30, country='IN')
```

```javascript
const fail = (message) => { throw new Error(message); };

const PARSERS = {
    email(raw) {
        const value = String(raw ?? "").trim().toLowerCase();
        return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) ? value : fail("must be a valid address");
    },
    age(raw) {
        return /^\d+$/.test(String(raw)) && Number(raw) >= 18 ? Number(raw) : fail("must be a whole number, 18 or more");
    },
    country(raw) {
        const value = String(raw ?? "").toUpperCase();
        return ["IN", "US", "DE"].includes(value) ? value : fail("is not supported");
    },
};

function parseSignUp(raw) {
    const values = {}, errors = [];
    for (const [field, parse] of Object.entries(PARSERS)) {
        try { values[field] = parse(raw[field]); } catch (err) { errors.push(`${field} ${err.message}`); }
    }
    return errors.length ? { errors } : { value: Object.freeze(values) };
}

console.log(parseSignUp({ email: "bob", age: "17", country: "in" }).errors.join("; "));
// email must be a valid address; age must be a whole number, 18 or more
console.log(JSON.stringify(parseSignUp({ email: " Bob@Mail.com", age: "30", country: "in" }).value));
// {"email":"bob@mail.com","age":30,"country":"IN"}
```

---

<a id="8-contracts-and-solid"></a>

## 8. Design by Contract & SOLID Principles in Practice

### Theory

- **Correctness** `Design by Contract (Meyer)` <!-- great -->
- **Structure** `SOLID (Martin)` <!-- great -->
- **Coupling Guard** `Law of Demeter` <!-- good -->
- **Pragmatism** `KISS + YAGNI + DRY` <!-- good -->

SOLID principles are often recited as vague slogans. Pairing Robert Martin's **SOLID** with Bertrand Meyer's **Design by Contract (DbC)** turns those slogans into sharp, verifiable engineering rules — especially for the Liskov Substitution Principle, which is mathematically *defined* by contracts.

1. **Design by Contract (Meyer) defines three mutual obligations between caller and supplier:**
   - **Preconditions (`requires`)**: what the caller must satisfy before calling (e.g., `amount > 0`).
   - **Postconditions (`ensures`)**: what the method guarantees upon return (e.g., `balance == old_balance + amount`).
   - **Class Invariants**: what holds true before and after every public method (e.g., `balance >= -overdraft_limit`).
2. **S — Single Responsibility Principle (SRP).** A module should have *one reason to change* (one actor/stakeholder driving its rules). Test it via DbC: if a class mixes unrelated invariants (e.g., payroll tax rules AND HTML table rendering), split it.
3. **O — Open/Closed Principle (OCP).** Open for extension, closed for modification. Add new behaviors by plugging in a new implementation behind a stable interface (e.g., `DiscountStrategy`), not by editing an ever-growing `if/elif` chain.
4. **L — Liskov Substitution Principle (LSP) via DbC rules.** A subtype `Sub` is safely substitutable for `Base` if and only if:
   - **Preconditions are NOT strengthened** (`Sub` must accept every valid input `Base` accepts).
   - **Postconditions are NOT weakened** (`Sub` must deliver at least everything `Base` promised).
   - **Invariants are preserved** (`Sub` never breaks a `Base` invariant — this is why mutable `Square extends Rectangle` violates LSP: calling `set_width(5)` breaks the postcondition that `height` stays unchanged!).
5. **I — Interface Segregation Principle (ISP).** Keep interfaces small and role-focused (`ReadableStore`, `WritableStore`) so clients aren't forced to implement stub methods raising `NotImplementedError`.
6. **D — Dependency Inversion Principle (DIP).** High-level business policies must not import low-level concrete drivers (PostgreSQL, Stripe SDK); both depend on a narrow abstraction owned by the domain.
7. **Law of Demeter, KISS, YAGNI & DRY.** Talk only to immediate collaborators (avoid train wrecks like `order.get_customer().get_wallet().get_bank().charge()`), build only the extensibility justified by real requirements (YAGNI), and remember DRY means **don't duplicate knowledge**, not "merge two unrelated pieces of code that happen to look similar today."

#### How DbC + SOLID Lock Together

```text
  SRP  ──► Each class owns ONE coherent set of invariants
  OCP  ──► Extend via new implementations of stable contracts
  LSP  ──► Subtypes NEVER strengthen preconditions or weaken postconditions
  ISP  ──► Split fat contracts so no subtype throws UnsupportedOperation
  DIP  ──► Domain defines the contract; infrastructure implements it
```

> **Analogy** 🎬
>
> **Picture it — a standard electrical wall outlet**
>
> The outlet specifies a strict contract: 120V/230V AC, 50/60Hz, standard prongs (DIP + ISP). Any toaster, lamp, or laptop charger can plug in without rewiring the wall (OCP). If a "smart" outlet secretly drops to 5V or refuses three-prong plugs, it violates the contract (LSP).

> **Interactive animation:** `lld-solid-dbc`

#### When to Use It & How to Approach Problems with It

1. **Spot LSP violations fast:** any subclass throwing `NotImplementedError`, silently ignoring a method call, or requiring `isinstance(x, SpecialSub)` in callers is breaking LSP.
2. **Apply ISP whenever a mock in tests needs 8 stub methods** just to test 1 read operation.
3. **Respect YAGNI:** do NOT create `IUserService` + `UserServiceImpl` when there is only one implementation and zero axis of variation. Introduce interfaces at *real* boundaries (I/O ports, swappable policies, external providers).

```python
# LSP violation fix: separate the read contract from the write contract (ISP + LSP)
class ReadableStore:
    def __init__(self, initial):
        self._data = dict(initial)

    def get(self, key):
        return self._data.get(key)


class WritableStore(ReadableStore):
    def put(self, key, value):
        self._data[key] = value


def read_setting(store, key):  # Needs only the read contract
    return store.get(key)


ro = ReadableStore({"theme": "dark"})
rw = WritableStore({"theme": "light"})
rw.put("theme", "midnight")
print(read_setting(ro, "theme"), read_setting(rw, "theme"))  # dark midnight
```

```javascript
// LSP violation fix: separate the read contract from the write contract (ISP + LSP)
class ReadableStore {
    constructor(initial) { this.data = new Map(Object.entries(initial)); }
    get(key) { return this.data.get(key); }
}

class WritableStore extends ReadableStore {
    put(key, value) { this.data.set(key, value); }
}

const readSetting = (store, key) => store.get(key); // Needs only the read contract

const ro = new ReadableStore({ theme: "dark" });
const rw = new WritableStore({ theme: "light" });
rw.put("theme", "midnight");
console.log(readSetting(ro, "theme"), readSetting(rw, "theme"));  // dark midnight
```

- **Strength — Prevents brittle hierarchies and cascading edits.** Contracts make substitution safe without reading every subclass implementation.
- **Weakness — Blindly applying SOLID causes over-abstraction.** Balance SOLID against Ousterhout's Deep Modules and YAGNI.

> **Interview**
>
> If asked for a real-world LSP violation beyond `Square/Rectangle`, cite **a `ReadOnlyFile` subclassing `File` and throwing `UnsupportedOperationError` on `write()`**, or a `FreeShippingPromo` throwing an error for orders under \$50 when `PromoPolicy` promises to accept any non-negative subtotal.

### Questions

1. Fixing an LSP + ISP Violation in a Payment Processor Hierarchy **DbC Contract Conformance**

```text
Scenario: A base `PaymentMethod` exposes `authorize(amount)`, `capture(tx_id)`, and
`refund(tx_id)`. Now product adds `GiftCard` (supports authorize & capture, CANNOT refund)
and `CashOnDelivery` (cannot pre-authorize online).
Contrast a broken single-interface hierarchy against segregated, LSP-safe contracts.
```

#### 1. Fat Interface with Unsupported Overrides (LSP & ISP Violation) **Runtime Surprises**

Forcing every payment method to implement `refund()` causes callers holding a `PaymentMethod` reference to crash at runtime when a `GiftCard` is passed in.

```python
# Approach 1: Fat base class forces subclasses to break contracts with NotImplementedError
class FatPaymentMethod:
    def charge(self, amount): raise NotImplementedError
    def refund(self, tx_id): raise NotImplementedError


class CreditCard(FatPaymentMethod):
    def charge(self, amount): return f"cc_charged:{amount}"
    def refund(self, tx_id): return f"cc_refunded:{tx_id}"


class GiftCard(FatPaymentMethod):
    def charge(self, amount): return f"gc_charged:{amount}"
    def refund(self, tx_id): raise RuntimeError("GiftCard does not support refunds")


for pm in [CreditCard(), GiftCard()]:
    try:
        print(pm.charge(500), "|", pm.refund("TX-1"))
    except RuntimeError as e:
        print(pm.charge(500), "|", e)
# cc_charged:500 | cc_refunded:TX-1
# gc_charged:500 | GiftCard does not support refunds
# Trade-off: Breaks LSP; callers cannot trust refund() without isinstance checks.
```

```javascript
// Approach 1: Fat base class forces subclasses to throw unsupported errors
class CreditCard {
    charge(amount) { return `cc_charged:${amount}`; }
    refund(txId) { return `cc_refunded:${txId}`; }
}
class GiftCard {
    charge(amount) { return `gc_charged:${amount}`; }
    refund() { throw new Error("GiftCard does not support refunds"); }
}

for (const pm of [new CreditCard(), new GiftCard()]) {
    try {
        console.log(`${pm.charge(500)} | ${pm.refund("TX-1")}`);
    } catch (e) {
        console.log(`${pm.charge(500)} | ${e.message}`);
    }
}
// cc_charged:500 | cc_refunded:TX-1
// gc_charged:500 | GiftCard does not support refunds
// Trade-off: Violates LSP and ISP; refund flows crash unexpectedly on GiftCard.
```

#### 2. Role-Segregated Capabilities (`Chargeable` + `Refundable`) (Optimal) **LSP-Safe · Explicit**

Split the fat contract into narrow capabilities. Checkout requires only `Chargeable`; the Refund service requires `Refundable`. Every implementation strictly honors 100% of every contract it implements.

```python
# Approach 2: Segregated capability contracts (ISP + LSP compliant)
from typing import Protocol, runtime_checkable


@runtime_checkable
class Chargeable(Protocol):
    def charge(self, amount_cents: int) -> str: ...


@runtime_checkable
class Refundable(Protocol):
    def refund(self, tx_id: str) -> str: ...


class CreditCardGateway:
    def charge(self, amount_cents: int) -> str:
        return f"cc_charged:{amount_cents}"

    def refund(self, tx_id: str) -> str:
        return f"cc_refunded:{tx_id}"


class GiftCardGateway:
    def charge(self, amount_cents: int) -> str:
        return f"gc_charged:{amount_cents}"


def process_refund(gateway: Refundable, tx_id: str) -> str:
    return gateway.refund(tx_id)


cc, gc = CreditCardGateway(), GiftCardGateway()
print(cc.charge(500), gc.charge(500))  # cc_charged:500 gc_charged:500
print(isinstance(cc, Refundable), isinstance(gc, Refundable), process_refund(cc, "TX-1"))  # True False cc_refunded:TX-1
# Trade-off: Zero NotImplementedError stubs; GiftCard cannot even be passed to process_refund.
```

```javascript
// Approach 2: Segregated capability contracts (ISP + LSP compliant)
class CreditCardGateway {
    charge(amount) { return `cc_charged:${amount}`; }
    refund(txId) { return `cc_refunded:${txId}`; }
}

class GiftCardGateway {
    charge(amount) { return `gc_charged:${amount}`; }
}

const isRefundable = (gw) => typeof gw.refund === "function";

const cc = new CreditCardGateway();
const gc = new GiftCardGateway();
console.log(cc.charge(500), gc.charge(500));  // cc_charged:500 gc_charged:500
console.log(isRefundable(cc), isRefundable(gc), cc.refund("TX-1"));  // true false cc_refunded:TX-1
// Trade-off: Callers depend only on the exact capability they invoke; no broken overrides.
```

> **Interactive animation:** `q-lsp-payment-segregation`

2. Prove That a Square Is Not a Rectangle (Here) **Testing Substitution**

```text
A Square is a rectangle in geometry. Why is "class Square extends Rectangle" still a bug when both
can be resized? Write one test that every Rectangle must pass, then fix the design.
```

#### Answer: Write the parent's promise as a test **LSP Is About Behaviour**

`Rectangle` promises that `set_width` leaves the height alone. `Square` cannot keep that promise. The problem is not the word "square". It is *mutation*: once the shapes cannot change, the broken promise disappears.

```python
class Rectangle:
    def __init__(self, w, h):
        self.w, self.h = w, h

    def set_width(self, w):
        self.w = w


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)

    def set_width(self, w):  # must change both sides to stay a square
        self.w = self.h = w


def keeps_promise(rect):  # the contract test: changing width leaves height alone
    before = rect.h
    rect.set_width(rect.w + 5)
    return rect.h == before


print(keeps_promise(Rectangle(2, 3)), keeps_promise(Square(2)))  # True False


# Fix: immutable shapes. "Changing" a square's width honestly returns a Rectangle.
class FixedRectangle:
    def __init__(self, w, h):
        self.w, self.h = w, h

    def with_width(self, w):
        return FixedRectangle(w, self.h)


class FixedSquare(FixedRectangle):
    def __init__(self, side):
        super().__init__(side, side)


wider = FixedSquare(2).with_width(7)
print(type(wider).__name__, wider.w, wider.h)  # FixedRectangle 7 2
```

```javascript
class Rectangle {
    constructor(w, h) { this.w = w; this.h = h; }
    setWidth(w) { this.w = w; }
}

class Square extends Rectangle {
    constructor(side) { super(side, side); }
    setWidth(w) { this.w = w; this.h = w; } // must change both sides to stay a square
}

function keepsPromise(rect) { // the contract test: changing width leaves height alone
    const before = rect.h;
    rect.setWidth(rect.w + 5);
    return rect.h === before;
}

console.log(keepsPromise(new Rectangle(2, 3)), keepsPromise(new Square(2)));  // true false

// Fix: immutable shapes. "Changing" a square's width honestly returns a Rectangle.
class FixedRectangle {
    constructor(w, h) { this.w = w; this.h = h; Object.freeze(this); }
    withWidth(w) { return new FixedRectangle(w, this.h); }
}
class FixedSquare extends FixedRectangle {
    constructor(side) { super(side, side); }
}

const wider = new FixedSquare(2).withWidth(7);
console.log(wider.constructor.name, wider.w, wider.h);  // FixedRectangle 7 2
```

3. Five Pull Requests, Five SOLID Questions **Name the Rule, Then the Fix**

```text
For each change, name the principle at stake (if any) and what you would ask for:
  1. OrderService now builds the PDF invoice too.
  2. A new "elif kind == 'crypto'" is added to a payment switch that already has 6 branches.
  3. ReadOnlyWallet extends Wallet and throws on withdraw().
  4. The domain package imports the Stripe SDK.
  5. IUserFormatter is added for the only UserFormatter, "in case we need another one".
```

#### Answer: Four problems and one over-reaction **Rule → Fix**

1. **Single Responsibility.** Invoice layout and order rules change for different people. Move the PDF to its own `InvoiceRenderer`.
2. **Open/Closed.** Six branches prove that the list keeps growing. Use a registry of payment handlers (Topic 11).
3. **Liskov.** Code that accepts a `Wallet` will crash. Split it: `Wallet` can be read, `SpendableWallet` can also withdraw.
4. **Dependency Inversion.** Declare a `PaymentGateway` interface in the domain and put the Stripe code in an adapter that implements it. The *domain* owns the interface, so it speaks the domain's language, not Stripe's.
5. **No SOLID problem, but YAGNI.** One class with no second version on the way needs no interface. Add it the day the second one arrives.

SOLID explains *why* a change will hurt. If you cannot name the future change that would hurt, leave the code alone.

---

<a id="9-api-and-error-design"></a>

## 9. Designing Clean APIs, Error Contracts & Defining Errors Out of Existence

### Theory

- **Golden Rule (Bloch)** `Public APIs Are Forever` <!-- bad -->
- **Reality Check** `Hyrum's Law` <!-- ok -->
- **Error Strategy** `Define Errors Out of Existence` <!-- great -->
- **Caller Ergonomics** `Hard to Misuse` <!-- great -->

Every class, interface and package you design *is* an API for your teammates and your future self. Combining Joshua Bloch's *"How to Design a Good API"*, John Ousterhout's *"Define Errors Out of Existence"*, and Titus Winters's **Hyrum's Law** gives us a sharp playbook for designing interfaces that stay clean for years.

1. **Hyrum's Law:** *"With a sufficient number of users of an API, it does not matter what you promise in the contract: all observable behaviors of your system will be depended on by somebody."* Return order, error message text, subtle timing, and null semantics all become de-facto contracts. Therefore: **minimize public surface area aggressively.** When in doubt, leave it private — you can always expose a method later, but removing one breaks callers.
2. **Make APIs easy to use and hard to misuse (Bloch).**
   - Keep parameter lists short (≤ 3–4 args); never accept consecutive parameters of the same type like `transfer(str, str, int, int)` where callers easily swap `from_id` and `to_id` or `amount` and `fee` — use named parameter objects or distinct Value Objects.
   - Return empty collections (`[]`), never `null`/`None`, for multi-item queries so callers skip boilerplate null checks.
   - Minimize mutability and make defensive copies of mutable inputs/outputs.
3. **Define errors out of existence whenever semantics allow (Ousterhout).** Every exception forces callers to add branches and error-recovery code. Where possible, make edge cases have clean, natural behavior:
   - `delete(key)` on an absent key is a safe idempotent no-op (the postcondition *"key is absent"* already holds!).
   - `substring(s, start, end)` clamping out-of-range indices (like Python slicing `s[start:end]`) removes hundreds of bounds checks.
4. **When an error truly matters, fail fast with typed, actionable contracts — never silently corrupt state.** Distinguish two error classes cleanly:
   - **Domain / Expected Outcomes** (insufficient funds, seat already locked, rate limit exceeded): return a structured `Result` object or raise a specific domain exception (`InsufficientFundsError(available, requested)`) carrying structured data callers can act on.
   - **Programmer / Contract Bugs** (null ID, negative quantity, corrupted invariant): fail fast immediately at the boundary.

#### Error Handling Decision Matrix (Numbered Rules)

1. **Can the edge case have a clean, lossless natural meaning?** (e.g., `remove(absent_item)`, `cancel(already_cancelled)` idempotently, empty list for no search matches) → **Define the error out of existence.**
2. **Is it an expected business rejection the caller must branch on?** (e.g., `SeatAlreadyTaken`, `CardDeclined`) → **Return a typed `Result(ok, value, error_code)` or raise a specific domain exception.**
3. **Is it a bug or violated precondition?** (e.g., `limit <= 0`, `currency is None`) → **Fail fast immediately** so bugs never propagate silently.

```text
  API Surface Checklist (Bloch + Ousterhout + Hyrum)
  1. Smallest possible public surface (hide internal fields/helpers)
  2. Distinct types / options object instead of positional (str, str, bool, bool)
  3. Empty collection [] instead of None/null
  4. Define trivial edge errors out of existence; fail fast on invariant breaks
  5. Consistent naming ("the API is a little language": get/find/try_*)
```

> **Analogy** 🎬
>
> **Picture it — a USB-C plug vs a 40-pin ribbon cable**
>
> A ribbon cable lets you plug it in upside-down and fry the motherboard (easy to misuse). USB-C is symmetrical (defined upside-down errors out of existence) and physically rejects incompatible plugs (fail-fast). Great class APIs feel like USB-C.

> **Interactive animation:** `lld-api-error-design`

#### Naming That Tells the Caller What to Expect

1. `find_user(id)` may return nothing. `get_user(id)` must return a user or raise.
2. `list_orders(user)` returns a list, and possibly an empty one.
3. `try_acquire()` returns true or false at once. `acquire()` may wait.
4. `is_…` and `has_…` answer a question and change nothing.
5. `ensure_folder(path)` may be called twice. `create_folder(path)` complains the second time.
6. Put units in names: `timeout_ms`, `price_cents`, `weight_kg`. A bare `timeout=30` has caused real outages.

#### When to Use It & How to Approach Problems with It

1. **Name lookup methods consistently to signal null/error behavior:** `find_by_id(id) -> Optional[T]` (absence is normal), `get_by_id(id) -> T` (raises `NotFoundError`), `list_by_user(uid) -> list[T]` (always returns a list, possibly `[]`).
2. **Avoid boolean trap arguments** like `cache.put(k, v, True, False)`. Use explicit keyword arguments or enum options (`overwrite=True`, `eviction=EvictionPolicy.LRU`).

```python
# Clean API: idempotent delete (error defined out of existence) + structured Result for domain rejection
from dataclasses import dataclass


@dataclass(frozen=True)
class Result:
    ok: bool
    value: object = None
    error: str = ""


class TagRegistry:
    def __init__(self):
        self._tags = {}  # item_id -> set[str]

    def add_tag(self, item_id, tag):
        clean = tag.strip().lower()
        if not clean:
            return Result(False, error="EMPTY_TAG")
        self._tags.setdefault(item_id, set()).add(clean)
        return Result(True, value=clean)

    def remove_tag(self, item_id, tag):
        # Defined out of existence: removing a missing tag leaves postcondition satisfied
        self._tags.get(item_id, set()).discard(tag.strip().lower())

    def list_tags(self, item_id):
        # Always returns a sorted deterministic list (never None, never arbitrary set order!)
        return sorted(self._tags.get(item_id, ()))


reg = TagRegistry()
print(reg.add_tag("i1", "  Urgent ").ok, reg.add_tag("i1", "   ").error)  # True EMPTY_TAG
reg.remove_tag("i1", "nonexistent")  # no exception
print(reg.list_tags("i1"), reg.list_tags("unknown"))  # ['urgent'] []
```

```javascript
// Clean API: idempotent delete (error defined out of existence) + structured result for domain rejection
class TagRegistry {
    #tags = new Map(); // itemId -> Set of tags

    addTag(itemId, tag) {
        const clean = tag.trim().toLowerCase();
        if (!clean) return { ok: false, error: "EMPTY_TAG" };
        if (!this.#tags.has(itemId)) this.#tags.set(itemId, new Set());
        this.#tags.get(itemId).add(clean);
        return { ok: true, value: clean };
    }

    // Removing a missing tag is fine: "the tag is absent" already holds
    removeTag(itemId, tag) { this.#tags.get(itemId)?.delete(tag.trim().toLowerCase()); }

    // Always a sorted array, never null and never in arbitrary order
    listTags(itemId) { return [...(this.#tags.get(itemId) ?? [])].sort(); }
}

const reg = new TagRegistry();
console.log(reg.addTag("i1", "  Urgent ").ok, reg.addTag("i1", "   ").error);  // true EMPTY_TAG
reg.removeTag("i1", "nonexistent"); // no exception
console.log(reg.listTags("i1"), reg.listTags("unknown"));  // [ 'urgent' ] []
```

- **Strength — Callers write linear, bug-free code with minimal boilerplate.** Deterministic return ordering also prevents Hyrum's Law surprises.
- **Weakness — Over-suppressing real errors hides bugs.** Never swallow payment failures or corrupted state as silent no-ops.

> **Warning**
>
> Never return unordered hash-set iteration order from a public API if callers might snapshot or paginate it. Hyrum's Law guarantees someone will rely on that order — sort explicitly or document and test non-ordering.

### Questions

1. Redesigning a Misuse-Prone Transfer API **Hard to Misuse + Typed Result**

```text
Scenario: A legacy wallet API exposes `transfer(a, b, amt, flag)` where callers frequently
swap `a`/`b`, pass negative `amt`, or misremember whether `flag=True` means allow_overdraft
or dry_run, and the method returns `None` on failure!
Compare the misuse-prone API against an ergonomic, contract-safe API.
```

#### 1. Positional Primitive API Returning Ambiguous `None` (Anti-Pattern) **Easy to Misuse**

Swapping two string IDs or passing `True` for the wrong flag compiles/runs without complaint, and returning `None` hides *why* the transfer failed.

```python
# Approach 1: Misuse-prone positional primitives and ambiguous None returns
def transfer_legacy(balances, a, b, amt, flag=False):
    if amt <= 0:
        return None
    if not flag and balances.get(a, 0) < amt:
        return None
    balances[a] = balances.get(a, 0) - amt
    balances[b] = balances.get(b, 0) + amt
    return balances[a]


bals = {"alice": 100, "bob": 50}
print(transfer_legacy(bals, "alice", "bob", 200, False))  # None
print(transfer_legacy(bals, "alice", "bob", -10, False))  # None
# Trade-off: Callers cannot distinguish insufficient funds from invalid input, and `flag` is obscure.
```

```javascript
// Approach 1: Misuse-prone positional primitives and ambiguous null returns
function transferLegacy(balances, a, b, amt, flag = false) {
    if (amt <= 0) return null;
    if (!flag && (balances[a] ?? 0) < amt) return null;
    balances[a] = (balances[a] ?? 0) - amt;
    balances[b] = (balances[b] ?? 0) + amt;
    return balances[a];
}

const bals = { alice: 100, bob: 50 };
console.log(transferLegacy(bals, "alice", "bob", 200, false));  // null
console.log(transferLegacy(bals, "alice", "bob", -10, false));  // null
// Trade-off: Opaque boolean flag and indistinguishable null failures.
```

#### 2. Named Request Object + Fail-Fast Preconditions + Typed Result (Optimal) **Self-Documenting**

Use an explicit `TransferRequest` with named fields, fail fast on programmer errors (a zero or negative amount), treat a self-transfer as a harmless no-op, and return a structured `TransferResult` for expected domain rejections (`INSUFFICIENT_FUNDS`).

```python
# Approach 2: Explicit request contract, fail-fast bugs, typed Result for business rejections
from dataclasses import dataclass


@dataclass(frozen=True)
class TransferRequest:
    from_account: str
    to_account: str
    amount_cents: int
    allow_overdraft: bool = False


@dataclass(frozen=True)
class TransferResult:
    ok: bool
    new_sender_balance: int = 0
    error_code: str = ""


class WalletLedger:
    def __init__(self, balances):
        self._balances = dict(balances)

    def transfer(self, req: TransferRequest) -> TransferResult:
        # Fail fast on programmer / contract errors
        if req.amount_cents <= 0:
            raise ValueError("amount_cents must be positive")
        if req.from_account == req.to_account:
            return TransferResult(ok=True, new_sender_balance=self._balances.get(req.from_account, 0))
        bal = self._balances.get(req.from_account, 0)
        if not req.allow_overdraft and bal < req.amount_cents:
            return TransferResult(ok=False, new_sender_balance=bal, error_code="INSUFFICIENT_FUNDS")
        self._balances[req.from_account] = bal - req.amount_cents
        self._balances[req.to_account] = self._balances.get(req.to_account, 0) + req.amount_cents
        return TransferResult(ok=True, new_sender_balance=self._balances[req.from_account])


ledger = WalletLedger({"alice": 100, "bob": 50})
r1 = ledger.transfer(TransferRequest(from_account="alice", to_account="bob", amount_cents=200))
r2 = ledger.transfer(TransferRequest(from_account="alice", to_account="bob", amount_cents=40))
print(r1.ok, r1.error_code, "|", r2.ok, r2.new_sender_balance)  # False INSUFFICIENT_FUNDS | True 60
# Trade-off: Impossible to confuse arguments; self-transfer is a clean no-op; domain failure is structured.
```

```javascript
// Approach 2: Named options contract, fail-fast preconditions, typed result object
class WalletLedger {
    constructor(balances) { this.balances = { ...balances }; }

    transfer({ fromAccount, toAccount, amountCents, allowOverdraft = false }) {
        if (amountCents <= 0) throw new Error("amountCents must be positive");
        if (fromAccount === toAccount) {
            return { ok: true, newSenderBalance: this.balances[fromAccount] ?? 0, errorCode: "" };
        }
        const bal = this.balances[fromAccount] ?? 0;
        if (!allowOverdraft && bal < amountCents) {
            return { ok: false, newSenderBalance: bal, errorCode: "INSUFFICIENT_FUNDS" };
        }
        this.balances[fromAccount] = bal - amountCents;
        this.balances[toAccount] = (this.balances[toAccount] ?? 0) + amountCents;
        return { ok: true, newSenderBalance: this.balances[fromAccount], errorCode: "" };
    }
}

const ledger = new WalletLedger({ alice: 100, bob: 50 });
const r1 = ledger.transfer({ fromAccount: "alice", toAccount: "bob", amountCents: 200 });
const r2 = ledger.transfer({ fromAccount: "alice", toAccount: "bob", amountCents: 40 });
console.log(`${r1.ok} ${r1.errorCode} | ${r2.ok} ${r2.newSenderBalance}`);  // false INSUFFICIENT_FUNDS | true 60
// Trade-off: Self-documenting call sites and explicit error codes instead of silent nulls.
```

> **Interactive animation:** `q-api-transfer-redesign`

2. Paging Through a List That Keeps Changing **Cursor Pagination**

```text
list_orders(page=2, size=2) returns newest orders first. While a client reads page 1, a new order
arrives. Page 2 now repeats an order the client already saw. Design an API without this bug.
```

#### 1. Page Numbers (Broken) **Positions Shift**

A page number means "skip N items". When an item arrives at the top, everything moves down one place.

```python
orders = [5, 4, 3, 2, 1]  # newest first


def page(items, number, size):
    return items[(number - 1) * size : number * size]


first = page(orders, 1, 2)
orders.insert(0, 6)  # a new order arrives between the two calls
print(first, page(orders, 2, 2))  # [5, 4] [4, 3]
```

```javascript
const orders = [5, 4, 3, 2, 1]; // newest first
const page = (items, number, size) => items.slice((number - 1) * size, number * size);

const first = page(orders, 1, 2);
orders.unshift(6); // a new order arrives between the two calls
console.log(first, page(orders, 2, 2));  // [ 5, 4 ] [ 4, 3 ]
```

#### 2. Cursor (Correct) **"After This Item" Never Shifts**

Return a `next` cursor that means "continue after order 4". New items cannot change what comes after order 4. A `null` cursor means the end, so clients never have to guess.

```python
def list_orders(items, size, after=None):
    rest = [o for o in items if after is None or o < after]
    chunk = rest[:size]
    more = len(rest) > size
    return {"items": chunk, "next": chunk[-1] if more else None}


orders = [5, 4, 3, 2, 1]
first = list_orders(orders, 2)
orders.insert(0, 6)
second = list_orders(orders, 2, after=first["next"])
print(first, second)  # {'items': [5, 4], 'next': 4} {'items': [3, 2], 'next': 2}
print(list_orders(orders, 2, after=second["next"]))  # {'items': [1], 'next': None}
```

```javascript
function listOrders(items, size, after = null) {
    const rest = items.filter((o) => after === null || o < after);
    const chunk = rest.slice(0, size);
    return { items: chunk, next: rest.length > size ? chunk.at(-1) : null };
}

const orders = [5, 4, 3, 2, 1];
const first = listOrders(orders, 2);
orders.unshift(6);
const second = listOrders(orders, 2, first.next);
console.log(first, second);  // { items: [ 5, 4 ], next: 4 } { items: [ 3, 2 ], next: 2 }
console.log(listOrders(orders, 2, second.next));  // { items: [ 1 ], next: null }
```

Two details matter in practice. Sort by something **unique**, such as `(created_at, id)`, or items with the same time get lost. And send the cursor as an opaque string, so clients cannot depend on its contents (Hyrum's Law).

3. Null, Result, Exception or Nothing? Eight Quick Decisions **Error Contract Practice**

```text
Choose how each call should report its unusual case:
  1. find a user by email: no such user        5. withdraw(500) with a balance of 300
  2. list a user's orders: there are none      6. withdraw(-5)
  3. delete a file that is already gone        7. the database is down
  4. set.add(x) when x is already there        8. parse "abc" as an amount typed by a user
```

#### Answer: Who can do something about it? **Expected · Bug · Outage**

1. **Return null (or an Optional).** Not finding a user is a normal answer to "find". Name it `find_…`, and keep `get_…` for "must exist".
2. **Return an empty list.** Callers can loop over it without a check.
3. **Nothing.** The caller wanted it gone, and it is gone.
4. **Nothing.** For the same reason.
5. **A typed result or a specific exception,** with the available amount in it. The caller will show it to the user.
6. **Throw at once.** This is a bug in the calling code. Do not return a polite result that someone may ignore.
7. **Throw an infrastructure error** and let one outer layer log it, retry or answer 503. Business code cannot fix it.
8. **A result listing the problem.** Bad user input is expected at the edge (Topic 7).

The rule underneath: *expected* outcomes go in the return value, *bugs* fail loudly, and *outages* travel up to the one layer that can deal with them.

---

<a id="10-boundaries-and-storage"></a>

## 10. Architecture Inside a Service: Hexagonal Boundaries, Functional Core & Storage Mapping

### Theory

- **Architecture** `Hexagonal (Ports & Adapters)` <!-- great -->
- **Execution Model** `Functional Core, Imperative Shell` <!-- great -->
- **Rule** `Dependencies Point Inward` <!-- great -->
- **Scale Bridge** `Domain Model != DB Schema` <!-- ok -->

Even a brilliant set of domain classes rots quickly if SQL queries, HTTP status codes and Stripe SDK calls get tangled directly into business methods. Three complementary ideas — Martin Fowler's **Transaction Script vs Domain Model**, Alistair Cockburn's **Hexagonal Architecture (Ports & Adapters)**, and Gary Bernhardt's **Functional Core, Imperative Shell** — keep internal service architecture clean, fast to test, and easy to migrate.

1. **Transaction Script vs Domain Model (Fowler).** A *Transaction Script* is a single procedural function per endpoint (`handle_create_user`) — great for simple CRUD with zero complex invariants. A *Domain Model* places rules inside cohesive entities/aggregates — essential once lifecycles, policies, and cross-field invariants appear. Pick the right weight for the module; don't force heavy DDD on a static settings endpoint.
2. **Hexagonal Architecture (Ports & Adapters — Cockburn).** Draw a hard boundary around your core business logic:
   - **Driving (Inbound) Adapters** (HTTP controllers, CLI runners, message consumers) translate external input into domain commands.
   - **Driven (Outbound) Ports** are narrow interfaces owned by the core (`OrderRepository`, `PaymentGateway`, `Clock`).
   - **Driven Adapters** (PostgreSQL repo, In-Memory fake repo, Stripe HTTP client) implement those ports on the outside. **All source-code dependencies point inward** toward the core.
3. **Functional Core, Imperative Shell (Bernhardt).** Push I/O to the outer shell:
   - The **Imperative Shell** loads data from repositories/network, calls the pure core, then persists the resulting state changes and emits events.
   - The **Functional Core** makes decisions using pure in-memory inputs and returns new states/decisions/events with zero I/O — making unit tests instantaneous and rock-solid.
4. **Separate domain models from storage schemas & in-memory indexes.** Your domain `Reservation` object should not inherit ORM base classes or leak SQL join shapes. In memory (and in LLD interviews), repositories encapsulate secondary indexes (`by_id`, `by_user_id`, `by_room_intervals`) behind one clean interface so you can swap `dict` for PostgreSQL or Redis without touching domain code.

#### Inside a Clean Service (Hexagonal + Functional Core)

```text
  [HTTP / CLI Adapter] ──► (Driving Port: BookingService / Imperative Shell)
                                  │
                     loads state  │  passes pure data
                                  ▼
                         ┌─────────────────┐
                         │ Functional Core │  ◄── Pure domain rules, invariants,
                         │ (Domain Models) │      pricing, state transitions (0 I/O)
                         └─────────────────┘
                                  │
                  returns new state + events
                                  ▼
           (Driven Ports: Repository, PaymentGateway, Clock)
                    ▲                          ▲
       [InMemoryRepo (Tests)]         [PostgresRepo (Prod)]
```

> **Analogy** 🎬
>
> **Picture it — a chess engine vs the physical board & clock**
>
> The chess engine (Functional Core) takes a board position and returns the best legal move. Whether those moves come from a wooden electronic board, a web browser, or an automated test harness (Adapters), the core rules never change and never know what socket or screen exists outside.

> **Interactive animation:** `lld-hexagonal-core-shell`

#### Dependency Injection in Three Sentences

1. A class **receives** its collaborators (repository, gateway, clock) instead of creating them.
2. One start-up function, the **composition root**, builds the real objects and passes them in. Tests build fakes and do the same.
3. You need no framework for this: constructor parameters are enough until wiring by hand becomes a chore.

> **Structure diagram:** `hexagonal-ports` — The service depends only on the interface that the domain owns. The database code points inwards, never the other way round.

#### When to Use It & How to Approach Problems with It

1. **Always put storage behind a Repository interface** (`save`, `find_by_id`, `find_by_...`) even in single-file machine coding — it cleanly isolates secondary indexes from domain rules.
2. **Never pass raw HTTP request objects or DB cursors into domain methods.** Parse into domain types in the adapter first.
3. **Keep pure decision functions separate from side-effect execution** (e.g., compute the refund amount & new state purely; then charge/refund via the gateway port in the shell).

```python
# Functional Core (pure policy) + Imperative Shell (orchestrates Repository & Gateway ports)
from dataclasses import dataclass


@dataclass(frozen=True)
class RefundDecision:
    approved: bool
    refund_cents: int
    reason: str


# Functional Core: 100% pure, zero I/O, instant to test
def evaluate_refund(paid_cents, already_refunded, hours_since_purchase):
    if already_refunded:
        return RefundDecision(False, 0, "ALREADY_REFUNDED")
    if hours_since_purchase <= 24:
        return RefundDecision(True, paid_cents, "FULL_24H_WINDOW")
    if hours_since_purchase <= 72:
        return RefundDecision(True, paid_cents // 2, "PARTIAL_72H_WINDOW")
    return RefundDecision(False, 0, "WINDOW_EXPIRED")


# Imperative Shell: coordinates Ports (repo + gateway) around the pure core
class RefundApplicationService:
    def __init__(self, order_repo, payment_gateway, clock):
        self._repo = order_repo
        self._gateway = payment_gateway
        self._clock = clock

    def request_refund(self, order_id):
        order = self._repo.get(order_id)
        age_hours = self._clock() - order["purchased_hr"]
        decision = evaluate_refund(order["paid_cents"], order["refunded"], age_hours)
        if decision.approved:
            self._gateway.refund(order_id, decision.refund_cents)
            order["refunded"] = decision.refund_cents
            self._repo.save(order_id, order)
        return decision


repo = {"O1": {"paid_cents": 4000, "purchased_hr": 10, "refunded": 0}}
sent = []
class InMemoryRepo:
    def get(self, oid): return repo[oid]
    def save(self, oid, data): repo[oid] = data
class FakeGateway:
    def refund(self, oid, cents): sent.append((oid, cents))

svc = RefundApplicationService(InMemoryRepo(), FakeGateway(), clock=lambda: 40)
dec = svc.request_refund("O1")
print(dec.approved, dec.refund_cents, dec.reason, sent)  # True 2000 PARTIAL_72H_WINDOW [('O1', 2000)]
print(svc.request_refund("O1").reason, sent)             # ALREADY_REFUNDED [('O1', 2000)]
```

```javascript
// Functional Core (pure policy) + Imperative Shell (orchestrates Repository & Gateway ports)
const decision = (approved, refundCents, reason) => Object.freeze({ approved, refundCents, reason });

// Functional Core: no I/O, instant to test
function evaluateRefund(paidCents, alreadyRefunded, ageHours) {
    if (alreadyRefunded) return decision(false, 0, "ALREADY_REFUNDED");
    if (ageHours <= 24) return decision(true, paidCents, "FULL_24H_WINDOW");
    if (ageHours <= 72) return decision(true, Math.floor(paidCents / 2), "PARTIAL_72H_WINDOW");
    return decision(false, 0, "WINDOW_EXPIRED");
}

// Imperative Shell: loads, asks the core, then performs the side effects
class RefundApplicationService {
    constructor(repo, gateway, clock) { Object.assign(this, { repo, gateway, clock }); }
    requestRefund(orderId) {
        const order = this.repo.get(orderId);
        const result = evaluateRefund(order.paidCents, order.refunded, this.clock() - order.purchasedHr);
        if (result.approved) {
            this.gateway.refund(orderId, result.refundCents);
            this.repo.set(orderId, { ...order, refunded: result.refundCents });
        }
        return result;
    }
}

const sent = [];
const repo = new Map([["O1", { paidCents: 4000, purchasedHr: 10, refunded: 0 }]]); // a Map works as the fake repo
const svc = new RefundApplicationService(repo, { refund: (id, cents) => sent.push([id, cents]) }, () => 40);
const first = svc.requestRefund("O1");
console.log(first.approved, first.refundCents, first.reason);           // true 2000 PARTIAL_72H_WINDOW
console.log(svc.requestRefund("O1").reason, JSON.stringify(sent));      // ALREADY_REFUNDED [["O1",2000]]
```

- **Strength — Instantaneous tests and painless infrastructure swaps.** Replacing in-memory dicts with SQL or switching payment vendors touches only outer adapters.
- **Weakness — Extra mapping boilerplate for tiny CRUD.** Use a lightweight Transaction Script when there are no real domain rules to isolate.

> **Tip**
>
> A great sanity check in any LLD design: **Can you test 90% of your business rules without starting a database, HTTP server, or sleeping on a real clock?** If yes, your Hexagonal + Functional Core boundaries are healthy.

### Questions

1. Decoupling a Tightly Coupled In-Memory Repository & Secondary Index **Ports & Adapters**

```text
Scenario: A `LibraryService` directly embeds its storage dicts (`books`, `by_author`)
inside its business logic methods, making it impossible to swap storage or test queries cleanly.
Compare embedded storage maps against a `BookRepository` port encapsulating secondary indexes.
```

#### 1. Business Logic Tangled with Storage Indexes (Coupled Baseline) **Mixed Concerns**

Every service method manually maintains multiple hash maps; forgetting to update `by_author` on removal silently corrupts search results.

```python
# Approach 1: Storage indexes directly mutated inside service logic
class CoupledLibrary:
    def __init__(self):
        self.books = {}
        self.by_author = {}

    def add_book(self, isbn, title, author):
        self.books[isbn] = {"isbn": isbn, "title": title, "author": author, "borrowed": False}
        self.by_author.setdefault(author, []).append(isbn)

    def borrow(self, isbn):
        if self.books[isbn]["borrowed"]:
            return False
        self.books[isbn]["borrowed"] = True
        return True


lib = CoupledLibrary()
lib.add_book("111", "DDIA", "Kleppmann")
print(lib.borrow("111"), lib.borrow("111"))  # True False
# Trade-off: Persistence indexes and lending rules live in the same class; cannot swap DB cleanly.
```

```javascript
// Approach 1: Storage indexes directly mutated inside service logic
class CoupledLibrary {
    constructor() { this.books = new Map(); this.byAuthor = new Map(); }
    addBook(isbn, title, author) {
        this.books.set(isbn, { isbn, title, author, borrowed: false });
        if (!this.byAuthor.has(author)) this.byAuthor.set(author, []);
        this.byAuthor.get(author).push(isbn);
    }
    borrow(isbn) {
        const b = this.books.get(isbn);
        if (!b || b.borrowed) return false;
        b.borrowed = true;
        return true;
    }
}

const lib = new CoupledLibrary();
lib.addBook("111", "DDIA", "Kleppmann");
console.log(lib.borrow("111"), lib.borrow("111"));  // true false
// Trade-off: Storage indexing and domain state transitions are fused together.
```

#### 2. Domain Aggregate + Driven `BookRepository` Port (Optimal) **Clean Hexagonal Boundary**

`Book` enforces lending state invariants; `InMemoryBookRepository` hides secondary indexes behind a narrow port; `LendingService` orchestrates them cleanly.

```python
# Approach 2: Clean separation - Book (domain), BookRepository (driven port), LendingService (shell)
class Book:
    def __init__(self, isbn, title, author):
        self.isbn = isbn
        self.title = title
        self.author = author
        self._borrowed = False

    def checkout(self):
        if self._borrowed:
            raise ValueError(f"Book {self.isbn} already borrowed")
        self._borrowed = True


class InMemoryBookRepository:
    def __init__(self):
        self._by_isbn = {}
        self._by_author = {}

    def save(self, book):
        self._by_isbn[book.isbn] = book
        self._by_author.setdefault(book.author, set()).add(book.isbn)

    def get(self, isbn):
        if isbn not in self._by_isbn:
            raise KeyError(f"Unknown ISBN: {isbn}")
        return self._by_isbn[isbn]

    def find_by_author(self, author):
        return [self._by_isbn[i] for i in sorted(self._by_author.get(author, ()))]


class LendingService:
    def __init__(self, book_repo):
        self._repo = book_repo

    def checkout_book(self, isbn):
        book = self._repo.get(isbn)
        book.checkout()
        self._repo.save(book)
        return book.title


repo = InMemoryBookRepository()
repo.save(Book("111", "DDIA", "Kleppmann"))
svc = LendingService(repo)
print(svc.checkout_book("111"), len(repo.find_by_author("Kleppmann")))  # DDIA 1
# Trade-off: Swapping InMemoryBookRepository for PostgresBookRepository touches 0 lines of Book or LendingService.
```

```javascript
// Approach 2: Clean Hexagonal boundary (Book domain + Repository port + Service shell)
class Book {
    constructor(isbn, title, author) {
        this.isbn = isbn;
        this.title = title;
        this.author = author;
        this.borrowed = false;
    }

    checkout() {
        if (this.borrowed) throw new Error(`Book ${this.isbn} already borrowed`);
        this.borrowed = true;
    }
}

class InMemoryBookRepository {
    constructor() { this.byIsbn = new Map(); this.byAuthor = new Map(); }

    save(book) {
        this.byIsbn.set(book.isbn, book);
        if (!this.byAuthor.has(book.author)) this.byAuthor.set(book.author, new Set());
        this.byAuthor.get(book.author).add(book.isbn);
    }

    get(isbn) {
        const b = this.byIsbn.get(isbn);
        if (!b) throw new Error(`Unknown ISBN: ${isbn}`);
        return b;
    }

    findByAuthor(author) {
        return [...(this.byAuthor.get(author) ?? [])].sort().map((i) => this.byIsbn.get(i));
    }
}

class LendingService {
    constructor(bookRepo) { this.repo = bookRepo; }
    checkoutBook(isbn) {
        const book = this.repo.get(isbn);
        book.checkout();
        this.repo.save(book);
        return book.title;
    }
}

const repo = new InMemoryBookRepository();
repo.save(new Book("111", "DDIA", "Kleppmann"));
const svc = new LendingService(repo);
console.log(svc.checkoutBook("111"), repo.findByAuthor("Kleppmann").length);  // DDIA 1
// Trade-off: Secondary index maintenance lives strictly inside the repository adapter.
```

> **Interactive animation:** `q-hexagonal-library-repo`

2. Save the Order and the Stock Together **Unit of Work**

```text
place_order changes two repositories: it saves an Order and lowers the Stock. If the second save
fails, the first must not remain. Business code must not know about SQL transactions.
```

#### Answer: Collect the changes, then commit once **All or Nothing**

A **Unit of Work** hands out repositories, remembers every change, and applies them in one `commit()`. If the block fails, nothing is applied. The in-memory version below lets you test exactly this behaviour. The SQL version would call `BEGIN` and `COMMIT`.

```python
class InMemoryUnitOfWork:
    def __init__(self, tables):
        self._tables = tables  # the shared "database"

    def __enter__(self):
        self.orders = dict(self._tables["orders"])  # work on copies
        self.stock = dict(self._tables["stock"])
        return self

    def commit(self):
        self._tables["orders"], self._tables["stock"] = self.orders, self.stock

    def __exit__(self, *exc):
        return False  # leaving without commit() simply drops the copies


def place_order(uow, order_id, sku, qty):
    with uow:
        uow.orders[order_id] = (sku, qty)
        if uow.stock[sku] < qty:
            raise ValueError("not enough stock")
        uow.stock[sku] -= qty
        uow.commit()


db = {"orders": {}, "stock": {"PEN": 5}}
place_order(InMemoryUnitOfWork(db), "O1", "PEN", 2)
try:
    place_order(InMemoryUnitOfWork(db), "O2", "PEN", 9)
except ValueError as err:
    print(err, "|", db)  # not enough stock | {'orders': {'O1': ('PEN', 2)}, 'stock': {'PEN': 3}}
```

```javascript
class InMemoryUnitOfWork {
    constructor(tables) { this.tables = tables; } // the shared "database"

    run(work) { // run the block on copies; publish them only if it finishes
        const tx = { orders: new Map(this.tables.orders), stock: new Map(this.tables.stock) };
        const result = work(tx);
        this.tables.orders = tx.orders;
        this.tables.stock = tx.stock;
        return result;
    }
}

function placeOrder(uow, orderId, sku, qty) {
    return uow.run(({ orders, stock }) => {
        orders.set(orderId, { sku, qty });
        if (stock.get(sku) < qty) throw new Error("not enough stock");
        stock.set(sku, stock.get(sku) - qty);
    });
}

const db = { orders: new Map(), stock: new Map([["PEN", 5]]) };
const uow = new InMemoryUnitOfWork(db);
placeOrder(uow, "O1", "PEN", 2);
try {
    placeOrder(uow, "O2", "PEN", 9);
} catch (err) {
    console.log(err.message, "|", [...db.orders.keys()], db.stock.get("PEN"));  // not enough stock | [ 'O1' ] 3
}
```

3. Where Do All the Objects Get Created? **Composition Root**

```text
SignUpService needs a user repository, a mailer and a clock. A teammate writes
"this.mailer = new SmtpMailer()" inside the constructor. What is wrong, and where should "new" live?
```

#### Answer: One start-up function wires everything **`new` for Services Lives in One File**

When a class builds its own mailer, every test sends real mail and nothing can swap it. Pass collaborators in, and build the whole object graph in **one** place that runs at start-up. That place is the *composition root*. You do not need a framework for it.

```python
class SignUpService:
    def __init__(self, users, mailer, clock):
        self._users, self._mailer, self._clock = users, mailer, clock

    def sign_up(self, email):
        if email in self._users:
            return "ALREADY_REGISTERED"
        self._users[email] = self._clock()
        self._mailer(email, "Welcome!")
        return "OK"


def build_app(overrides=None):  # the composition root: the only place that knows the real parts
    def smtp_mailer(to, text):
        raise RuntimeError("would send a real mail")

    parts = {"users": {}, "mailer": smtp_mailer, "clock": lambda: 0, **(overrides or {})}
    return SignUpService(**parts)


outbox = []
app = build_app({"mailer": lambda to, text: outbox.append((to, text)), "clock": lambda: 1700})
print(app.sign_up("a@x.io"), app.sign_up("a@x.io"), outbox)  # OK ALREADY_REGISTERED [('a@x.io', 'Welcome!')]
```

```javascript
class SignUpService {
    constructor({ users, mailer, clock }) { Object.assign(this, { users, mailer, clock }); }
    signUp(email) {
        if (this.users.has(email)) return "ALREADY_REGISTERED";
        this.users.set(email, this.clock());
        this.mailer(email, "Welcome!");
        return "OK";
    }
}

function buildApp(overrides = {}) { // the composition root: the only place that knows the real parts
    const smtpMailer = () => { throw new Error("would send a real mail"); };
    return new SignUpService({ users: new Map(), mailer: smtpMailer, clock: Date.now, ...overrides });
}

const outbox = [];
const app = buildApp({ mailer: (to, text) => outbox.push([to, text]), clock: () => 1700 });
console.log(app.signUp("a@x.io"), app.signUp("a@x.io"), outbox);  // OK ALREADY_REGISTERED [ [ 'a@x.io', 'Welcome!' ] ]
```

Value objects and entities are different. Creating a `Money` or an `Order` inside business code is fine, because nobody needs to swap those.

<a id="unit-3"></a>

## Unit 3 — Pragmatic Patterns, Starter Systems & Basic Recap

Applying the highest-leverage design patterns only where real variation exists, then putting every Basic principle to work across three complete end-to-end systems — Vending Machine, Parking Lot, and an extensible Board Game Engine — before locking in the Basic Recap.

---

<a id="11-applying-core-patterns"></a>

## 11. Applying Core Patterns Without Over-Engineering

### Theory

- **Rule of Three** `Wait Until Real Variation Appears` <!-- great -->
- **Big 6 in LLD** `Strategy, State, Factory, Observer, Decorator, Command` <!-- great -->
- **Core Purpose** `Protected Variations (GRASP)` <!-- good -->
- **Anti-Pattern** `Pattern-First Resume-Driven Design` <!-- bad -->

Design patterns are **not** a checklist to cram into every problem. In real LLD, a pattern earns its keep only when it isolates a genuine axis of variation or complexity. Reaching for a `FactoryBuilderVisitorProxy` when a plain function suffices violates Ousterhout's Deep Modules and creates pure shallow-class noise.

1. **Strategy — Swappable algorithms & business policies.** Use whenever *one* operation has multiple interchangeable rules (parking fee calculation, spot allocation, eviction policy, surge pricing, discount calculation). In Python/JS, a Strategy can be a tiny class *or* a plain function!
2. **State — Explicit object lifecycles.** Use whenever an entity behaves differently across 3+ lifecycle stages (`IDLE`, `HAS_MONEY`, `DISPENSING`) and illegal transitions must be rejected cleanly without a 200-line `if/elif` matrix.
3. **Factory / Registry — Decoupling creation from selection.** Use when object construction depends on runtime input (vehicle type, payment provider, rule type) so callers don't duplicate `if kind == "CAR": ...` ladders everywhere.
4. **Observer — Decoupled side effects.** Use when one state change triggers multiple independent reactions (order confirmed → send email, update analytics, notify kitchen) without coupling the core domain to downstream listeners.
5. **Decorator — Stacking orthogonal behaviors.** Use when optional modifiers wrap a shared interface (retry + logging + caching around a repository, or fare surcharges + discounts around a base rate).
6. **Command — Reifying actions as objects.** Use when actions must be queued, logged, retried, or undone/redone (text editor edits, chess move history, background job queues).

#### Pattern Selection Quick-Map (Variation → Pattern)

1. **Swappable algorithm or policy** → **Strategy** (or plain first-class function).
2. **Behavior depends heavily on lifecycle phase** → **State** (or explicit transition table).
3. **Constructing concrete subtypes from config/input** → **Factory / Registry**.
4. **1 event triggers N independent listeners** → **Observer / Event Bus**.
5. **Stacking cross-cutting wrappers dynamically** → **Decorator**.
6. **Undo/redo, queuing, or audit replay of actions** → **Command**.

```text
  Ask: "What changes independently here?"
    ├── Nothing changes yet           ──► Plain class / function (YAGNI!)
    ├── Algorithm / policy varies     ──► Strategy
    ├── Lifecycle rules vary by phase ──► State
    └── Side-effect subscribers vary  ──► Observer
```

> **Analogy** 🎬
>
> **Picture it — a carpenter's tool belt**
>
> A master carpenter doesn't use a router, biscuit joiner, and miter saw on a project just to prove they own them — they pick the exact tool that fits the joint. In LLD, every pattern carries an indirection cost; pay that cost only when variation repays it.

> **Interactive animation:** `lld-pattern-selection`

#### Six More Patterns You Will Meet

1. **Adapter:** wraps a foreign interface so that it fits yours. Every payment SDK behind a `PaymentGateway` port is one.
2. **Facade:** one simple entry to a complicated subsystem. A good deep module is often a facade.
3. **Builder:** helps when an object has many optional parts. In Python and JavaScript, named arguments or an options object usually do the job.
4. **Template Method:** the parent fixes the steps and the child fills in one. Passing a function (Strategy) is more flexible and does not need inheritance.
5. **Chain of Responsibility:** a request passes through handlers until one deals with it. Web middleware and approval levels work this way.
6. **Singleton:** one shared instance. Create one object at start-up and pass it in, instead of a global `getInstance()` that hides the dependency.

For all 23 classic patterns with diagrams, see the [Design Patterns course](../design-patterns/design-patterns-course.html).

#### When to Use It & How to Approach Problems with It

1. **Start simple, then extract at the real seam.** If a policy has only one implementation today, keep it as a method or single collaborator; extract a Strategy interface as soon as a second concrete rule arrives (or is explicitly required).
2. **Prefer functions over single-method interfaces** in Python/JavaScript when a Strategy holds no complex internal state.

```python
# Lightweight Strategy + Decorator without boilerplate class hierarchies
def standard_fee(hours):
    return hours * 500


def weekend_fee(hours):
    return hours * 300


def with_daily_cap(policy, cap_cents):
    def wrapped(hours):
        return min(policy(hours), cap_cents)
    return wrapped


capped_standard = with_daily_cap(standard_fee, cap_cents=2000)
print(capped_standard(3), capped_standard(6), weekend_fee(4))  # 1500 2000 1200
```

```javascript
// Lightweight Strategy + Decorator without boilerplate class hierarchies
const standardFee = (hours) => hours * 500;
const weekendFee = (hours) => hours * 300;
const withDailyCap = (policy, capCents) => (hours) => Math.min(policy(hours), capCents);

const cappedStandard = withDailyCap(standardFee, 2000);
console.log(cappedStandard(3), cappedStandard(6), weekendFee(4));  // 1500 2000 1200
```

- **Strength — High leverage when matched to true variation.** Six core patterns solve ~90% of real LLD extensibility requirements.
- **Weakness — Pattern abuse destroys readability.** Wrapping trivial logic in unnecessary Factories and AbstractVisitors hides intent behind indirection.

> **Interview**
>
> Never say *"I'll use Strategy Pattern here because it's a best practice."* Always justify it concretely: *"Pricing rules will change per city and promotion, so injecting a `PricingStrategy` keeps `ParkingLot` closed for modification."*

### Questions

1. Replacing Type-Tag `if/elif` Ladders with a Strategy Registry **OCP + Protected Variations**

```text
Scenario: A notification dispatcher formats messages for SMS, Email, and Slack using a
growing `if/elif` block inside `send()`. Adding Push notifications requires modifying the
core dispatcher and risks breaking existing channels.
Compare the branching dispatcher against an extensible Strategy Registry.
```

#### 1. Hardcoded `if/elif` Branching (Closed to Extension) **High Change Amplification**

Every new channel forces edits inside `send_notification`, violating Open/Closed and mixing formatting details of all channels together.

```python
# Approach 1: Hardcoded branching inside core dispatcher
def send_legacy(channel, to, msg):
    if channel == "email":
        return f"EMAIL({to}): <p>{msg}</p>"
    elif channel == "sms":
        return f"SMS({to}): {msg[:16]}"
    elif channel == "slack":
        return f"SLACK(#{to}): *{msg}*"
    raise ValueError(f"Unknown channel: {channel}")


print(send_legacy("sms", "555", "Your order shipped today"))  # SMS(555): Your order shipp
# Trade-off: Every new channel edits send_legacy and re-tests all existing channels.
```

```javascript
// Approach 1: Hardcoded branching inside core dispatcher
function sendLegacy(channel, to, msg) {
    if (channel === "email") return `EMAIL(${to}): <p>${msg}</p>`;
    if (channel === "sms") return `SMS(${to}): ${msg.slice(0, 16)}`;
    if (channel === "slack") return `SLACK(#${to}): *${msg}*`;
    throw new Error(`Unknown channel: ${channel}`);
}

console.log(sendLegacy("sms", "555", "Your order shipped today"));  // SMS(555): Your order shipp
// Trade-off: Violates Open/Closed; channel logic cannot be deployed or tested independently.
```

#### 2. Pluggable Channel Registry (Strategy + Factory) (Optimal) **Open for Extension**

Register channel strategies by key so new channels (like `"push"`) plug in without modifying one line of `NotificationDispatcher`.

```python
# Approach 2: Registry of channel strategies (Open/Closed + Protected Variations)
class NotificationDispatcher:
    def __init__(self):
        self._channels = {}

    def register(self, name, sender_fn):
        self._channels[name] = sender_fn

    def send(self, channel, to, msg):
        if channel not in self._channels:
            raise ValueError(f"Unsupported channel: {channel}")
        return self._channels[channel](to, msg)


dispatcher = NotificationDispatcher()
dispatcher.register("email", lambda to, m: f"EMAIL({to}): <p>{m}</p>")
dispatcher.register("sms", lambda to, m: f"SMS({to}): {m[:16]}")
dispatcher.register("push", lambda to, m: f"PUSH({to}): {m}")
print(dispatcher.send("sms", "555", "Your order shipped today"))  # SMS(555): Your order shipp
print(dispatcher.send("push", "dev-1", "Arriving now"))           # PUSH(dev-1): Arriving now
# Trade-off: Adding new channels touches zero lines of NotificationDispatcher.
```

```javascript
// Approach 2: Registry of channel strategies (Open/Closed + Protected Variations)
class NotificationDispatcher {
    constructor() { this.channels = new Map(); }
    register(name, fn) { this.channels.set(name, fn); }
    send(channel, to, msg) {
        const fn = this.channels.get(channel);
        if (!fn) throw new Error(`Unsupported channel: ${channel}`);
        return fn(to, msg);
    }
}

const dispatcher = new NotificationDispatcher();
dispatcher.register("email", (to, m) => `EMAIL(${to}): <p>${m}</p>`);
dispatcher.register("sms", (to, m) => `SMS(${to}): ${m.slice(0, 16)}`);
dispatcher.register("push", (to, m) => `PUSH(${to}): ${m}`);
console.log(dispatcher.send("sms", "555", "Your order shipped today"));  // SMS(555): Your order shipp
console.log(dispatcher.send("push", "dev-1", "Arriving now"));           // PUSH(dev-1): Arriving now
// Trade-off: Zero conditional ladders; each channel is isolated and trivially unit-testable.
```

> **Interactive animation:** `q-strategy-registry`

2. Does the Order of Decorators Matter? **Cache, Retry and Count**

```text
You wrap a price lookup with retry(2 tries) and count(calls made). Compare count(retry(lookup))
with retry(count(lookup)) when the first try fails. Which number do you want on a dashboard?
```

#### Answer: Each wrapper sees only what is inside it **Outside In**

The outer decorator sees one request. The inner one sees every attempt. Both numbers are useful, but they answer different questions.

```python
def flaky_lookup():
    state = {"calls": 0}

    def lookup(sku):
        state["calls"] += 1
        if state["calls"] == 1:
            raise TimeoutError("slow")
        return 499
    return lookup


def retry(fn, tries=2):
    def wrapped(sku):
        for attempt in range(1, tries + 1):
            try:
                return fn(sku)
            except TimeoutError:
                if attempt == tries:
                    raise
    return wrapped


def count(fn, log):
    def wrapped(sku):
        log.append(sku)
        return fn(sku)
    return wrapped


outer, inner = [], []
print(count(retry(flaky_lookup()), outer)("PEN"), len(outer))  # 499 1
print(retry(count(flaky_lookup(), inner))("PEN"), len(inner))  # 499 2
```

```javascript
function flakyLookup() {
    let calls = 0;
    return () => {
        calls += 1;
        if (calls === 1) throw new Error("slow");
        return 499;
    };
}

const retry = (fn, tries = 2) => (sku) => {
    for (let attempt = 1; ; attempt++) {
        try { return fn(sku); } catch (err) { if (attempt === tries) throw err; }
    }
};
const count = (fn, log) => (sku) => { log.push(sku); return fn(sku); };

const outer = [], inner = [];
console.log(count(retry(flakyLookup()), outer)("PEN"), outer.length);  // 499 1
console.log(retry(count(flakyLookup(), inner))("PEN"), inner.length);  // 499 2
```

1. **Count outside retry** tells you how many requests your users made.
2. **Count inside retry** tells you how much load the supplier received.
3. The same thinking puts a **cache outside** everything, so a hit skips the retries and the network.

3. Coffee Shop: Decorator Classes or Plain Data? **Spotting Over-Engineering**

```text
Drinks have a base price, and add-ons have a price: milk 50, shot 80, syrup 60. Textbooks solve
this with one decorator class per add-on. When is a list of add-ons the better design?
```

#### 1. One Class per Add-On **3 Classes for 3 Numbers**

It works, but each class differs only by a name and a number. Asking "does this drink contain milk?" means unwrapping layers.

```python
class Espresso:
    def cents(self): return 200
    def label(self): return "espresso"


class AddOn:
    name, price = "", 0

    def __init__(self, inner): self._inner = inner
    def cents(self): return self._inner.cents() + self.price
    def label(self): return f"{self._inner.label()}+{self.name}"


class Milk(AddOn): name, price = "milk", 50
class Shot(AddOn): name, price = "shot", 80


drink = Shot(Milk(Espresso()))
print(drink.label(), drink.cents())  # espresso+milk+shot 330
```

```javascript
class Espresso { cents() { return 200; } label() { return "espresso"; } }
class AddOn {
    constructor(inner, name, price) { Object.assign(this, { inner, name, price }); }
    cents() { return this.inner.cents() + this.price; }
    label() { return `${this.inner.label()}+${this.name}`; }
}
class Milk extends AddOn { constructor(inner) { super(inner, "milk", 50); } }
class Shot extends AddOn { constructor(inner) { super(inner, "shot", 80); } }

const drink = new Shot(new Milk(new Espresso()));
console.log(drink.label(), drink.cents());  // espresso+milk+shot 330
```

#### 2. Add-Ons as Data **New Add-On = New Row**

The add-ons vary in *values*, not in *behaviour*, so they are data. New ones can come from a database, and rules such as "at most two shots" become one line.

```python
ADD_ONS = {"milk": 50, "shot": 80, "syrup": 60}


def make_drink(base_cents, add_ons):
    unknown = [a for a in add_ons if a not in ADD_ONS]
    if unknown or add_ons.count("shot") > 2:
        raise ValueError(f"invalid add-ons: {unknown or 'too many shots'}")
    return base_cents + sum(ADD_ONS[a] for a in add_ons)


print(make_drink(200, ["milk", "shot"]))  # 330
```

```javascript
const ADD_ONS = { milk: 50, shot: 80, syrup: 60 };

function makeDrink(baseCents, addOns) {
    const unknown = addOns.filter((a) => !(a in ADD_ONS));
    if (unknown.length) throw new Error(`unknown add-ons: ${unknown}`);
    if (addOns.filter((a) => a === "shot").length > 2) throw new Error("too many shots");
    return addOns.reduce((sum, a) => sum + ADD_ONS[a], baseCents);
}

console.log(makeDrink(200, ["milk", "shot"]));  // 330
```

Choose decorators when each layer **does** something different (retry, cache, log). Choose data when each layer only **is** something different.

---

<a id="12-vending-machine"></a>

## 12. State Machines & Lifecycle Modeling: Vending Machine

### Theory

- **Archetype** `Finite State Machine (FSM)` <!-- great -->
- **Core Invariant** `Balance + Inventory Atomicity` <!-- great -->
- **Key Pattern** `State Pattern + Coin Change` <!-- good -->
- **Classic Edge Case** `Cannot Make Exact Change` <!-- bad -->

A **Vending Machine** is the canonical LLD benchmark for **lifecycle-driven systems**. Its challenge is not storing products — it is guaranteeing that money, product inventory, and physical dispensing stay strictly atomic across every valid sequence (and reject every invalid sequence like dispensing without payment or cancelling mid-dispense).

1. **Clarify requirements & invariants first:**
   - Operations: `select_item(code)`, `insert_coin(cents)`, `dispense()`, `cancel()` (plus admin `restock`).
   - **Invariant 1 (No free items):** Item stock decrements if and only if `inserted >= price`.
   - **Invariant 2 (Exact change guarantee):** Before dispensing, verify the coin bank can actually return `inserted - price` in available denominations; if not, reject and refund the exact inserted coins instead of trapping the buyer's money!
   - **Invariant 3 (No illegal transitions):** Cancelling in `IDLE` is a clean no-op (or rejected explicitly); inserting coins in `IDLE` before selecting (or vice versa — pick one flow cleanly and enforce it).
2. **Model the Finite State Machine explicitly:**
   - `IDLE`: waits for `select_item(code)` (checks stock > 0) → transitions to `ACCEPTING_MONEY`.
   - `ACCEPTING_MONEY`: accumulates `insert_coin(denom)`, allows `cancel()` (full refund → `IDLE`), allows `dispense()` when `balance >= price` → verifies change, decrements stock, updates coin bank, returns `(item, change)` → `IDLE`.
3. **Separate `Inventory` and `CoinBank` as cohesive Information Experts.** `Inventory` owns slot codes, prices and quantities; `CoinBank` owns coin denominations and exact-change calculation (greedy only works while every coin is well stocked; once counts are limited, even US coins need the exact search in Question 2). `VendingMachine` coordinates state transitions without mixing coin math into item stock.

#### Vending Machine State Graph & Architecture

```text
  [IDLE] --select_item(code) [in_stock]--> [ACCEPTING_MONEY]
     ▲                                        │    │
     │             cancel() / refund_all      │    │ insert_coin(c) [self-loop]
     ├────────────────────────────────────────┘    │
     │                                             ▼
     └──── dispense() [balance >= price & change ok] / dec_stock + give_change
```

> **Analogy** 🎬
>
> **Picture it — an airlock chamber**
>
> An airlock never opens the outer hatch while the inner hatch is unsealed. Each vending state acts like an interlock: `ACCEPTING_MONEY` accepts coins and refunds, the `dispense()` transition commits stock and change together, and `IDLE` resets cleanly for the next buyer.

> **Interactive animation:** `lld-vending-fsm`

#### Class Diagram of the Machine

> **Structure diagram:** `vending-machine` — The machine passes every button press to its current state object. Stock and coins each have one owner. The green outline marks what you add for a new state.

#### When to Use It & How to Approach Problems with It

1. **Draw the State × Event table first** (mentally or as a numbered list) so you never forget an edge case like `cancel()` after inserting 2 coins or `select_item()` while already mid-purchase.
2. **Commit changes transactionally:** check *all* preconditions (sufficient balance, item in stock, exact change possible) **before** mutating either `Inventory` or `CoinBank`.

```python
# CoinBank Information Expert: checks & dispenses exact change atomically (greedy)
class CoinBank:
    def __init__(self, counts):
        self._counts = dict(counts)  # denom_cents -> count

    def add_coins(self, coins):
        for c in coins:
            self._counts[c] = self._counts.get(c, 0) + 1

    def make_change(self, amount):
        plan = []
        rem = amount
        for denom in sorted(self._counts.keys(), reverse=True):
            avail = self._counts[denom]
            take = min(rem // denom, avail)
            if take > 0:
                plan.extend([denom] * take)
                rem -= denom * take
        if rem != 0:
            return None  # Cannot make exact change; nothing mutated!
        for c in plan:
            self._counts[c] -= 1
        return plan


bank = CoinBank({25: 1, 10: 2, 5: 1})
print(bank.make_change(35), bank.make_change(40))  # [25, 10] None
```

```javascript
// CoinBank Information Expert: checks & dispenses exact change atomically (greedy)
class CoinBank {
    constructor(counts) { this.counts = new Map(counts); } // denomCents -> count

    makeChange(amount) {
        const plan = [];
        let rem = amount;
        for (const denom of [...this.counts.keys()].sort((x, y) => y - x)) {
            const take = Math.min(Math.floor(rem / denom), this.counts.get(denom));
            plan.push(...Array(take).fill(denom));
            rem -= denom * take;
        }
        if (rem !== 0) return null; // Cannot make exact change; nothing mutated!
        for (const c of plan) this.counts.set(c, this.counts.get(c) - 1);
        return plan;
    }
}

const bank = new CoinBank([[25, 1], [10, 2], [5, 1]]);
console.log(bank.makeChange(35), bank.makeChange(40));  // [ 25, 10 ] null
```

- **Strength — Explicit states make invalid user flows impossible.** Adding a new `OUT_OF_SERVICE` or `CARD_AUTH` state is localized and clean.
- **Weakness — Full State-class objects can be verbose for 2–3 states.** For tiny machines, an enum + explicit state-handler map gives the same clarity with half the boilerplate.

> **Warning**
>
> The #1 bug in Vending Machine implementations is mutating `inventory` or `coin_bank` *before* checking whether exact change can be returned. Always validate change availability first so failed purchases leave machine state 100% untouched.

### Questions

1. Complete Vending Machine with State Pattern, Atomic Change & Refund **FSM + Transactional Rollback**

```text
Design a VendingMachine supporting: select_item(code), insert_coin(cents), dispense(),
and cancel(). Must reject out-of-stock items, reject illegal state calls, verify exact
change before committing stock, and refund exact inserted coins on cancel or change failure.
Compare (1) a monolithic flag-based machine vs (2) State Pattern + Inventory/CoinBank experts.
```

#### 1. Monolithic `if/elif` Status Flags (Baseline) **Scattered Checks**

Mixing stock maps, coin counters, and status string checks in one class quickly turns messy as states (`MAINTENANCE`, `CARD_PAYMENT`) grow.

```python
# Approach 1: Single-class flag-driven vending machine (baseline)
class SimpleVending:
    def __init__(self, items):
        self.items = dict(items)  # code -> [price, qty]
        self.selected = None
        self.balance = 0

    def select(self, code):
        if self.selected or self.items[code][1] <= 0:
            return False
        self.selected = code
        return True

    def insert(self, cents):
        if not self.selected:
            return False
        self.balance += cents
        return True

    def dispense(self):
        price, qty = self.items[self.selected]
        if self.balance < price:
            return None
        self.items[self.selected][1] = qty - 1
        change = self.balance - price
        self.selected, self.balance = None, 0
        return (price, change)


vm = SimpleVending({"A1": [65, 2]})
vm.select("A1")
vm.insert(50)
vm.insert(25)
print(vm.dispense())  # (65, 10)
# Trade-off: Ignores physical coin denominations; change can fail in real machines!
```

```javascript
// Approach 1: Single-class flag-driven vending machine (baseline)
class SimpleVending {
    constructor(items) { this.items = items; this.selected = null; this.balance = 0; }
    select(code) {
        if (this.selected || this.items[code].qty <= 0) return false;
        this.selected = code;
        return true;
    }
    insert(cents) {
        if (!this.selected) return false;
        this.balance += cents;
        return true;
    }
    dispense() {
        const it = this.items[this.selected];
        if (this.balance < it.price) return null;
        it.qty -= 1;
        const change = this.balance - it.price;
        this.selected = null;
        this.balance = 0;
        return [it.price, change];
    }
}

const vm = new SimpleVending({ A1: { price: 65, qty: 2 } });
vm.select("A1"); vm.insert(50); vm.insert(25);
console.log(vm.dispense());  // [ 65, 10 ]
// Trade-off: No coin-denomination accounting or clean state separation.
```

#### 2. State Pattern + Cohesive `Inventory` & `CoinBank` Experts (Optimal) **Atomic · Extensible**

Each state class (`IdleState`, `AcceptingMoneyState`) explicitly defines legal commands and rejects illegal ones. `CoinBank` makes change from coins already in the bank *plus* the buyer's inserted coins, committing atomically or rolling back completely. It uses a short greedy search here; Question 2 replaces it with an exact one.

```python
# Approach 2: State Pattern + atomic Inventory & CoinBank experts
class IdleState:
    def select_item(self, vm, code):
        if not vm.inventory.has_stock(code):
            raise ValueError(f"Item {code} out of stock")
        vm.selected_code = code
        vm.state = vm.accepting_state

    def insert_coin(self, vm, coin):
        raise ValueError("Select an item before inserting coins")

    def dispense(self, vm):
        raise ValueError("No item selected")

    def cancel(self, vm):
        return []  # Error defined out of existence: cancelling while idle returns []


class AcceptingMoneyState:
    def select_item(self, vm, code):
        raise ValueError("Finish or cancel current selection first")

    def insert_coin(self, vm, coin):
        if coin <= 0:
            raise ValueError("Invalid coin")
        vm.inserted_coins.append(coin)

    def cancel(self, vm):
        refund = list(vm.inserted_coins)
        vm.reset()
        return refund

    def dispense(self, vm):
        price = vm.inventory.price_of(vm.selected_code)
        paid = sum(vm.inserted_coins)
        if paid < price:
            raise ValueError(f"Insufficient funds: need {price - paid} more")
        change = vm.coin_bank.commit_and_make_change(vm.inserted_coins, paid - price)
        if change is None:
            refund = list(vm.inserted_coins)
            vm.reset()
            return (None, refund, "NO_EXACT_CHANGE")
        item = vm.inventory.deduct(vm.selected_code)
        vm.reset()
        return (item, change, "OK")


class Inventory:
    def __init__(self, slots):
        self._slots = {k: list(v) for k, v in slots.items()}  # code -> [name, price, qty]

    def has_stock(self, code):
        return code in self._slots and self._slots[code][2] > 0

    def price_of(self, code):
        return self._slots[code][1]

    def deduct(self, code):
        self._slots[code][2] -= 1
        return self._slots[code][0]


class AtomicCoinBank:
    def __init__(self, counts):
        self._counts = dict(counts)

    def commit_and_make_change(self, inserted, change_due):
        trial = dict(self._counts)
        for c in inserted:
            trial[c] = trial.get(c, 0) + 1
        plan, rem = [], change_due
        for denom in sorted(trial.keys(), reverse=True):
            take = min(rem // denom, trial[denom])
            if take > 0:
                plan.extend([denom] * take)
                trial[denom] -= take
                rem -= denom * take
        if rem != 0:
            return None  # Atomic rollback: self._counts untouched!
        self._counts = trial
        return plan


class VendingMachine:
    def __init__(self, slots, coins):
        self.inventory = Inventory(slots)
        self.coin_bank = AtomicCoinBank(coins)
        self.idle_state = IdleState()
        self.accepting_state = AcceptingMoneyState()
        self.state = self.idle_state
        self.selected_code = None
        self.inserted_coins = []

    def reset(self):
        self.selected_code = None
        self.inserted_coins = []
        self.state = self.idle_state

    def select_item(self, code): self.state.select_item(self, code)
    def insert_coin(self, coin): self.state.insert_coin(self, coin)
    def dispense(self): return self.state.dispense(self)
    def cancel(self): return self.state.cancel(self)


vm = VendingMachine({"A1": ("Cola", 65, 2)}, {25: 1, 10: 1})
vm.select_item("A1")
vm.insert_coin(50)
vm.insert_coin(25)
print(vm.dispense())  # ('Cola', [10], 'OK')
vm.select_item("A1")
vm.insert_coin(100)   # Needs 35c change, only 50s/25s left -> cannot make 35c!
print(vm.dispense())  # (None, [100], 'NO_EXACT_CHANGE')
# Trade-off: Zero stock loss or trapped coins on change failure; states isolate transition rules.
```

```javascript
// Approach 2: State Pattern + atomic Inventory & CoinBank experts
class Inventory {
    constructor(slots) { this.slots = new Map(Object.entries(slots)); }
    hasStock(code) { return (this.slots.get(code)?.qty ?? 0) > 0; }
    priceOf(code) { return this.slots.get(code).price; }
    deduct(code) { const s = this.slots.get(code); s.qty -= 1; return s.name; }
}

class AtomicCoinBank {
    constructor(counts) { this.counts = { ...counts }; }
    commitAndMakeChange(inserted, changeDue) {
        const trial = { ...this.counts };
        for (const c of inserted) trial[c] = (trial[c] ?? 0) + 1;
        const plan = [];
        let rem = changeDue;
        const denoms = Object.keys(trial).map(Number).sort((a, b) => b - a);
        for (const d of denoms) {
            const take = Math.min(Math.floor(rem / d), trial[d]);
            for (let i = 0; i < take; i++) plan.push(d);
            trial[d] -= take;
            rem -= d * take;
        }
        if (rem !== 0) return null;
        this.counts = trial;
        return plan;
    }
}

const IdleState = {
    selectItem(vm, code) {
        if (!vm.inventory.hasStock(code)) throw new Error(`Item ${code} out of stock`);
        vm.selectedCode = code;
        vm.state = AcceptingMoneyState;
    },
    insertCoin() { throw new Error("Select an item first"); },
    dispense() { throw new Error("No item selected"); },
    cancel() { return []; },
};

const AcceptingMoneyState = {
    selectItem() { throw new Error("Finish or cancel current selection first"); },
    insertCoin(vm, coin) {
        if (coin <= 0) throw new Error("Invalid coin");
        vm.insertedCoins.push(coin);
    },
    cancel(vm) { const r = [...vm.insertedCoins]; vm.reset(); return r; },
    dispense(vm) {
        const price = vm.inventory.priceOf(vm.selectedCode);
        const paid = vm.insertedCoins.reduce((a, b) => a + b, 0);
        if (paid < price) throw new Error(`Need ${price - paid} more`);
        const change = vm.coinBank.commitAndMakeChange(vm.insertedCoins, paid - price);
        if (!change) { const r = [...vm.insertedCoins]; vm.reset(); return [null, r, "NO_EXACT_CHANGE"]; }
        const item = vm.inventory.deduct(vm.selectedCode);
        vm.reset();
        return [item, change, "OK"];
    },
};

class VendingMachine {
    constructor(slots, coins) {
        this.inventory = new Inventory(slots);
        this.coinBank = new AtomicCoinBank(coins);
        this.reset();
    }
    reset() { this.selectedCode = null; this.insertedCoins = []; this.state = IdleState; }
    selectItem(code) { this.state.selectItem(this, code); }
    insertCoin(coin) { this.state.insertCoin(this, coin); }
    dispense() { return this.state.dispense(this); }
    cancel() { return this.state.cancel(this); }
}

const vm = new VendingMachine({ A1: { name: "Cola", price: 65, qty: 2 } }, { 25: 1, 10: 1 });
vm.selectItem("A1"); vm.insertCoin(50); vm.insertCoin(25);
console.log(JSON.stringify(vm.dispense()));  // ["Cola",[10],"OK"]
vm.selectItem("A1"); vm.insertCoin(100);
console.log(JSON.stringify(vm.dispense()));  // [null,[100],"NO_EXACT_CHANGE"]
// Trade-off: Atomic trial coin bank guarantees machine never corrupts state on failed change.
```

> **Interactive animation:** `q-vending-machine-flow`

2. Exact Change When Coins Are Limited **Greedy vs Dynamic Programming**

```text
The machine holds one 25, three 10s and one 5... or sometimes no 5 at all. A buyer is owed 30.
Show where the greedy method fails with ordinary US coins, then always give the fewest coins.
```

#### Answer: Try every amount up to the change due **O(Amount × Coins in the Bank)**

With coins `{25: 1, 10: 3}` greedy takes the 25, is left with 5, and gives up. Three 10s would have worked. Greedy is only safe when no coin can run out.

Build a table instead. `best[a]` is the shortest list of coins that makes amount `a`. Add the real coins one at a time, going from high amounts to low, so that each coin is used at most once.

```python
def exact_change(counts, amount):
    best = [None] * (amount + 1)
    best[0] = []
    for denom, n in counts.items():
        for _ in range(n):  # one pass per physical coin
            for a in range(amount, denom - 1, -1):  # high to low: each coin used once
                prev = best[a - denom]
                if prev is not None and (best[a] is None or len(prev) + 1 < len(best[a])):
                    best[a] = prev + [denom]
    return best[amount]


print(exact_change({25: 1, 10: 3}, 30))        # [10, 10, 10]
print(exact_change({25: 1, 10: 3, 5: 1}, 30))  # [25, 5]
print(exact_change({25: 1, 10: 1}, 30))        # None
```

```javascript
function exactChange(counts, amount) {
    const best = Array(amount + 1).fill(null);
    best[0] = [];
    for (const [denom, n] of counts) {
        for (let coin = 0; coin < n; coin++) { // one pass per physical coin
            for (let a = amount; a >= denom; a--) { // high to low: each coin used once
                const prev = best[a - denom];
                if (prev && (!best[a] || prev.length + 1 < best[a].length)) best[a] = [...prev, denom];
            }
        }
    }
    return best[amount];
}

console.log(exactChange([[25, 1], [10, 3]], 30));          // [ 10, 10, 10 ]
console.log(exactChange([[25, 1], [10, 3], [5, 1]], 30));  // [ 25, 5 ]
console.log(exactChange([[25, 1], [10, 1]], 30));          // null
```

Swap this into `CoinBank` and nothing else in the machine changes. That is the payoff of giving coin math its own class.

3. Traffic Light with an Emergency Override **Timed State Machine**

```text
A crossing cycles GREEN 30s, YELLOW 5s, RED 20s. An ambulance forces RED at once. When it has
passed, the light must not jump back to where it was: it starts a fresh RED, then continues.
Rule that must never break: GREEN is never followed directly by RED in the normal cycle.
```

#### Answer: A table for the cycle, one flag-free override state **State = Name + When It Ends**

Put the timing in a table. Store *when the state ends*, not a countdown, so late ticks still land in the right place. Treat the emergency as its own state, not as a boolean beside the others.

```python
class TrafficLight:
    CYCLE = {"GREEN": ("YELLOW", 5), "YELLOW": ("RED", 20), "RED": ("GREEN", 30)}

    def __init__(self, now=0):
        self.state, self._ends = "GREEN", now + 30

    def tick(self, now):
        while self.state != "EMERGENCY_RED" and now >= self._ends:  # while: catches up after a late tick
            self.state, seconds = self.CYCLE[self.state]
            self._ends += seconds
        return self.state

    def emergency(self):
        self.state = "EMERGENCY_RED"  # no end time: it lasts until cleared

    def clear(self, now):
        if self.state == "EMERGENCY_RED":
            self.state, self._ends = "RED", now + 20


light = TrafficLight()
print([light.tick(t) for t in (0, 30, 35, 55)])  # ['GREEN', 'YELLOW', 'RED', 'GREEN']
light.emergency()
print(light.tick(500))                           # EMERGENCY_RED
light.clear(500)
print([light.tick(t) for t in (519, 520)])       # ['RED', 'GREEN']
```

```javascript
class TrafficLight {
    static CYCLE = { GREEN: ["YELLOW", 5], YELLOW: ["RED", 20], RED: ["GREEN", 30] };
    constructor(now = 0) { this.state = "GREEN"; this.ends = now + 30; }

    tick(now) {
        while (this.state !== "EMERGENCY_RED" && now >= this.ends) { // while: catches up after a late tick
            const [next, seconds] = TrafficLight.CYCLE[this.state];
            this.state = next;
            this.ends += seconds;
        }
        return this.state;
    }
    emergency() { this.state = "EMERGENCY_RED"; } // no end time: it lasts until cleared
    clear(now) {
        if (this.state === "EMERGENCY_RED") { this.state = "RED"; this.ends = now + 20; }
    }
}

const light = new TrafficLight();
console.log([0, 30, 35, 55].map((t) => light.tick(t)));  // [ 'GREEN', 'YELLOW', 'RED', 'GREEN' ]
light.emergency();
console.log(light.tick(500));  // EMERGENCY_RED
light.clear(500);
console.log([519, 520].map((t) => light.tick(t)));  // [ 'RED', 'GREEN' ]
```

**Follow-up: a full crossing.** Two roads must never both be green. Make one controller own both lights and store the *phase* (`NORTH_GREEN`, `ALL_RED`, `EAST_GREEN`), so "both green" has no name and cannot happen.

---

<a id="13-parking-lot"></a>

## 13. Resource Allocation & Pluggable Policies: Parking Lot System

### Theory

- **Archetype** `Resource Allocation & Capacity` <!-- great -->
- **Key Invariants** `1 Spot = ≤1 Vehicle · Size Fit` <!-- great -->
- **Axes of Change** `Allocation + Pricing Strategies` <!-- good -->
- **Data Structure** `Min-Heap / Indexed Free Pools` <!-- good -->

The **Parking Lot** is the quintessential LLD resource-allocation problem. Its design tests whether you can separate **physical topology** (`ParkingLot *── Floor *── Spot`), **lifecycle entities** (`Ticket`), and **pluggable policies** (`SpotAllocationStrategy`, `PricingStrategy`) without turning the lot into a giant scanning loop.

1. **Core requirements & invariants:**
   - Multi-floor lot with typed spots (`SMALL`, `MEDIUM`, `LARGE`, with `EV` as a common extension) and typed vehicles (`BIKE`, `CAR`, `TRUCK`).
   - **Invariant 1:** A spot holds at most one vehicle at a time, and only a size-compatible vehicle (`BIKE` fits in `SMALL`/`MEDIUM`/`LARGE`; `CAR` fits in `MEDIUM`/`LARGE`; `TRUCK` fits only in `LARGE`).
   - **Invariant 2:** Every active vehicle has exactly one open `Ticket`; closing a ticket frees its spot and calculates fee atomically (preventing double-exit or leaked spots).
2. **Identify the two independent axes of change (Parnas):**
   - **Spot Allocation Policy** (nearest to entrance gate, lowest floor first, spread load across floors, smallest-fit first so bikes don't waste `LARGE` spots!).
   - **Pricing Policy** (hourly flat rate, tiered first-hour-free, vehicle-type multiplier, weekend cap).
3. **Avoid `O(S)` linear scans under scale.** Maintaining per-type free pools (e.g., min-heaps keyed by `(floor, spot_num)` or gate distance) turns spot assignment from `O(total_spots)` into `O(log S)` and makes displaying live floor availability `O(1)`.

#### Parking Lot Boundaries & Compatibility

```text
  ParkingLot (Aggregate / Coordinator)
   ├── Floors *── Spots (free pools indexed by SpotType)
   ├── ActiveTickets: ticket_id -> Ticket(id, plate, spot, entry_ts)
   ├── AllocationStrategy (SmallestFitNearest / LowestFloor)
   └── PricingStrategy (HourlyRate / TieredRate)

  Size Compatibility (Smallest-Fit Priority):
    BIKE  ──► [SMALL, MEDIUM, LARGE]
    CAR   ──► [MEDIUM, LARGE]
    TRUCK ──► [LARGE]
```

> **Analogy** 🎬
>
> **Picture it — a restaurant host stand**
>
> A smart host never seats a solo diner at an 8-person booth while 2-tops are empty (smallest-fit allocation), tracks open tables by size on a board (`O(1)` lookup instead of walking the dining room every minute), and leaves the bill calculation to the kitchen/POS policy (PricingStrategy).

> **Interactive animation:** `lld-parking-lot-alloc`

#### Class Diagram of the Parking Lot

> **Structure diagram:** `parking-lot` — The lot creates tickets, but receives its allocation and pricing rules. Each green box can be replaced without touching the lot.

#### When to Use It & How to Approach Problems with It

1. **Always model `Ticket` as an immutable entry receipt + explicit `exit_ts` settlement** (never store entry time on the `Spot` alone, or you lose billing history once the spot is freed!).
2. **Inject a `Clock`** so duration billing (`ceil((exit - entry) / 3600)`) is deterministically testable without sleeping.

```python
# Smallest-fit spot compatibility + O(log S) heap allocation preview
import heapq

COMPAT = {"BIKE": ("SMALL", "MEDIUM", "LARGE"), "CAR": ("MEDIUM", "LARGE"), "TRUCK": ("LARGE",)}
pools = {"SMALL": [(1, "F1-S1")], "MEDIUM": [(1, "F1-M1")], "LARGE": [(1, "F1-L1")]}
for q in pools.values():
    heapq.heapify(q)


def allocate(vehicle_type):
    for spot_type in COMPAT[vehicle_type]:
        if pools[spot_type]:
            return (spot_type, heapq.heappop(pools[spot_type])[1])
    return None


print(allocate("CAR"), allocate("CAR"), allocate("TRUCK"))  # ('MEDIUM', 'F1-M1') ('LARGE', 'F1-L1') None
```

```javascript
// Smallest-fit spot compatibility preview (each pool is kept in nearest-first order)
const COMPAT = { BIKE: ["SMALL", "MEDIUM", "LARGE"], CAR: ["MEDIUM", "LARGE"], TRUCK: ["LARGE"] };
const pools = { SMALL: ["F1-S1"], MEDIUM: ["F1-M1"], LARGE: ["F1-L1"] };

function allocate(vehicleType) {
    const spotType = COMPAT[vehicleType].find((type) => pools[type].length > 0);
    return spotType ? `${spotType}:${pools[spotType].shift()}` : null;
}

console.log(allocate("CAR"), allocate("CAR"), allocate("TRUCK"));  // MEDIUM:F1-M1 LARGE:F1-L1 null
```

- **Strength — Clean separation of topology, allocation, and billing.** Swapping pricing or adding `EV_CHARGING` spots touches zero core lot logic.
- **Weakness — Multi-gate concurrency needs synchronization.** In Advanced Unit 4 we add per-pool locks and optimistic checks for simultaneous entry gates.

> **Interview**
>
> A classic follow-up twist: *"What if there are 4 entry gates and each wants the spot nearest to THAT gate?"* Answer: maintain one min-heap per `(gate_id, spot_type)` ordered by precomputed distance, lazily discarding already-occupied spots popped from another gate's heap!

### Questions

1. Complete Parking Lot with Smallest-Fit Allocation & Pluggable Pricing **O(log S) Allocation + Strategy**

```text
Design a ParkingLot supporting park(plate, vehicle_type) -> Ticket and unpark(ticket_id) -> Receipt.
Compare (1) linear scan allocation + hardcoded hourly rate vs (2) indexed smallest-fit pools +
pluggable PricingStrategy with injected Clock.
```

#### 1. Linear Spot Scan + Hardcoded Pricing (Baseline) **T(S) Park · Coupled Billing**

Scanning every spot on every arrival is `O(S)` and mixes size matching, availability tracking, and billing math inside one class.

```python
# Approach 1: Linear scan over flat spot list + hardcoded hourly rate
import math


class LinearParkingLot:
    def __init__(self, spots):
        # spots: list of [spot_id, spot_type, occupied]
        self.spots = [list(s) for s in spots]
        self.tickets = {}
        self.seq = 0

    def park(self, plate, vtype, now_sec):
        allowed = {"CAR": ("MEDIUM", "LARGE"), "TRUCK": ("LARGE",)}[vtype]
        for s in self.spots:
            if not s[2] and s[1] in allowed:
                s[2] = True
                self.seq += 1  # a counter, not len(tickets): closed tickets must not free their ID
                tid = f"T-{self.seq}"
                self.tickets[tid] = (plate, s, now_sec)
                return tid
        return None

    def unpark(self, tid, now_sec):
        plate, spot, start = self.tickets.pop(tid)
        spot[2] = False
        hours = max(1, math.ceil((now_sec - start) / 3600))
        return (spot[0], hours * 500)


lot = LinearParkingLot([("L1", "LARGE", False), ("M1", "MEDIUM", False)])
# Notice: CAR grabs L1 (first in list) instead of preserving LARGE for TRUCK!
t1 = lot.park("KA-01", "CAR", 0)
t2 = lot.park("KA-02", "TRUCK", 60)
print(t1, t2, lot.unpark(t1, 3700))  # T-1 None ('L1', 1000)
# Trade-off: O(S) scan AND wastes LARGE spots on small cars when list order isn't smallest-fit.
```

```javascript
// Approach 1: Linear scan over flat spot list (wastes LARGE spots on smaller cars)
class LinearParkingLot {
    constructor(spots) { this.spots = spots.map((s) => ({ ...s, taken: false })); this.tickets = new Map(); this.seq = 0; }
    park(plate, vtype, nowSec) {
        const allowed = { CAR: ["MEDIUM", "LARGE"], TRUCK: ["LARGE"] }[vtype];
        const spot = this.spots.find((s) => !s.taken && allowed.includes(s.type));
        if (!spot) return null;
        spot.taken = true;
        const tid = `T-${++this.seq}`;
        this.tickets.set(tid, { plate, spot, start: nowSec });
        return tid;
    }
    unpark(tid, nowSec) {
        const { spot, start } = this.tickets.get(tid);
        this.tickets.delete(tid);
        spot.taken = false;
        const hours = Math.max(1, Math.ceil((nowSec - start) / 3600));
        return [spot.id, hours * 500];
    }
}

const lot = new LinearParkingLot([{ id: "L1", type: "LARGE" }, { id: "M1", type: "MEDIUM" }]);
const t1 = lot.park("KA-01", "CAR", 0);
const t2 = lot.park("KA-02", "TRUCK", 60);
console.log(t1, t2, JSON.stringify(lot.unpark(t1, 3700)));  // T-1 null ["L1",1000]
// Trade-off: Linear scan and poor utilization because CAR grabbed the only LARGE spot.
```

#### 2. Smallest-Fit Indexed Pools + Pluggable Pricing Strategy (Optimal) **O(log S) Park · Decoupled Policies**

Separate `SmallestFitAllocator` (per-size min-heaps preserving `LARGE` spots for trucks) and `TieredHourlyPricing` (first hour \$5, extra hours \$3) with an injected `clock`.

```python
# Approach 2: Indexed smallest-fit allocation + pluggable pricing strategy + injected clock
import heapq
import math
from dataclasses import dataclass


@dataclass(frozen=True)
class Spot:
    floor: int
    spot_id: str
    spot_type: str


@dataclass(frozen=True)
class Ticket:
    ticket_id: str
    plate: str
    vehicle_type: str
    spot: Spot
    entry_ts: int


class SmallestFitAllocator:
    COMPAT = {"BIKE": ("SMALL", "MEDIUM", "LARGE"), "CAR": ("MEDIUM", "LARGE"), "TRUCK": ("LARGE",)}

    def __init__(self, spots):
        self._pools = {"SMALL": [], "MEDIUM": [], "LARGE": []}
        for s in spots:
            heapq.heappush(self._pools[s.spot_type], (s.floor, s.spot_id, s))

    def allocate(self, vehicle_type):
        for stype in self.COMPAT[vehicle_type]:
            if self._pools[stype]:
                return heapq.heappop(self._pools[stype])[2]
        return None

    def release(self, spot):
        heapq.heappush(self._pools[spot.spot_type], (spot.floor, spot.spot_id, spot))


class TieredHourlyPricing:
    def compute_cents(self, vehicle_type, duration_sec):
        hours = max(1, math.ceil(duration_sec / 3600))
        first = 500 if vehicle_type != "TRUCK" else 800
        return first + (hours - 1) * 300


class ParkingLot:
    def __init__(self, allocator, pricing, clock):
        self._allocator = allocator
        self._pricing = pricing
        self._clock = clock
        self._active = {}
        self._seq = 0

    def park(self, plate, vehicle_type):
        if any(t.plate == plate for t in self._active.values()):
            raise ValueError(f"{plate} is already parked")  # one open ticket per vehicle
        spot = self._allocator.allocate(vehicle_type)
        if spot is None:
            return None
        self._seq += 1
        t = Ticket(f"T-{self._seq}", plate, vehicle_type, spot, self._clock())
        self._active[t.ticket_id] = t
        return t

    def unpark(self, ticket_id):
        if ticket_id not in self._active:
            raise ValueError(f"Unknown or closed ticket: {ticket_id}")
        t = self._active.pop(ticket_id)
        self._allocator.release(t.spot)
        fee = self._pricing.compute_cents(t.vehicle_type, self._clock() - t.entry_ts)
        return (t.spot.spot_id, fee)


now = [0]
alloc = SmallestFitAllocator([Spot(1, "L1", "LARGE"), Spot(1, "M1", "MEDIUM")])
lot = ParkingLot(alloc, TieredHourlyPricing(), clock=lambda: now[0])
t1 = lot.park("KA-01", "CAR")
t2 = lot.park("KA-02", "TRUCK")
now[0] = 3700
print(t1.spot.spot_id, t2.spot.spot_id, lot.unpark(t1.ticket_id))  # M1 L1 ('M1', 800)
# Trade-off: CAR gets M1 so TRUCK still gets L1; allocation is O(log S) and billing is swappable.
```

```javascript
// Approach 2: Indexed smallest-fit allocation + pluggable pricing strategy + injected clock
// JavaScript has no built-in heap, so short sorted arrays stand in for one here (Topic 24 has a real MinHeap).
class SmallestFitAllocator {
    static COMPAT = { BIKE: ["SMALL", "MEDIUM", "LARGE"], CAR: ["MEDIUM", "LARGE"], TRUCK: ["LARGE"] };
    constructor(spots) {
        this.pools = { SMALL: [], MEDIUM: [], LARGE: [] };
        for (const s of spots) this.pools[s.spotType].push(s);
        for (const k of Object.keys(this.pools)) {
            this.pools[k].sort((a, b) => a.floor - b.floor || a.spotId.localeCompare(b.spotId));
        }
    }
    allocate(vtype) {
        for (const st of SmallestFitAllocator.COMPAT[vtype]) {
            if (this.pools[st].length) return this.pools[st].shift();
        }
        return null;
    }
    release(spot) {
        const pool = this.pools[spot.spotType];
        pool.push(spot);
        pool.sort((a, b) => a.floor - b.floor || a.spotId.localeCompare(b.spotId));
    }
}

const tieredPricing = {
    computeCents(vtype, durationSec) {
        const hours = Math.max(1, Math.ceil(durationSec / 3600));
        const first = vtype === "TRUCK" ? 800 : 500;
        return first + (hours - 1) * 300;
    },
};

class ParkingLot {
    constructor(allocator, pricing, clock) {
        this.allocator = allocator; this.pricing = pricing; this.clock = clock;
        this.active = new Map(); this.seq = 0;
    }
    park(plate, vtype) {
        if ([...this.active.values()].some((t) => t.plate === plate)) throw new Error(`${plate} is already parked`);
        const spot = this.allocator.allocate(vtype);
        if (!spot) return null;
        const ticket = { ticketId: `T-${++this.seq}`, plate, vtype, spot, entryTs: this.clock() };
        this.active.set(ticket.ticketId, ticket);
        return ticket;
    }
    unpark(ticketId) {
        const t = this.active.get(ticketId);
        if (!t) throw new Error(`Unknown ticket: ${ticketId}`);
        this.active.delete(ticketId);
        this.allocator.release(t.spot);
        return [t.spot.spotId, this.pricing.computeCents(t.vtype, this.clock() - t.entryTs)];
    }
}

let now = 0;
const alloc = new SmallestFitAllocator([{ floor: 1, spotId: "L1", spotType: "LARGE" }, { floor: 1, spotId: "M1", spotType: "MEDIUM" }]);
const lot = new ParkingLot(alloc, tieredPricing, () => now);
const t1 = lot.park("KA-01", "CAR");
const t2 = lot.park("KA-02", "TRUCK");
now = 3700;
console.log(t1.spot.spotId, t2.spot.spotId, JSON.stringify(lot.unpark(t1.ticketId)));  // M1 L1 ["M1",800]
// Trade-off: Smallest-fit preserves LARGE spots; policies and clock are cleanly decoupled.
```

> **Interactive animation:** `q-parking-lot-smallest-fit`

2. Amazon Locker: Store a Parcel, Collect It with a Code **Smallest Fit + Expiring Lease**

```text
Lockers come in S, M and L. A courier stores a parcel and gets a 6-digit code. The customer opens
the locker with the code within 3 days. After that the parcel goes back and the locker is free.
```

#### Answer: A parking lot with a secret and a deadline **O(1) Collect**

It is the same problem as the parking lot: match a size, hand out a receipt. Two rules are new. The receipt is a **secret** (so use a secure random generator), and it **expires**. Look parcels up by code, and delete the code when it is used, so it works only once.

```python
class LockerBank:
    FITS = {"S": ("S", "M", "L"), "M": ("M", "L"), "L": ("L",)}

    def __init__(self, lockers, new_code, clock, days=3):
        self._free = {size: list(ids) for size, ids in lockers.items()}
        self._by_code = {}  # code -> (size, locker_id, expires_at)
        self._new_code, self._clock, self._ttl = new_code, clock, days

    def store(self, parcel_size):
        for size in self.FITS[parcel_size]:
            if self._free[size]:
                locker = self._free[size].pop(0)
                code = self._new_code()
                self._by_code[code] = (size, locker, self._clock() + self._ttl)
                return locker, code
        return None

    def collect(self, code):
        entry = self._by_code.get(code)
        if entry is None or self._clock() >= entry[2]:
            return "INVALID_OR_EXPIRED"  # do not tell a guesser which one it was
        del self._by_code[code]
        self._free[entry[0]].append(entry[1])
        return entry[1]

    def sweep_expired(self):  # the courier's daily round
        late = [c for c, e in self._by_code.items() if self._clock() >= e[2]]
        for code in late:
            size, locker, _ = self._by_code.pop(code)
            self._free[size].append(locker)
        return len(late)


day, codes = [0], iter(["111111", "222222", "333333"])
bank = LockerBank({"S": ["S1"], "M": ["M1"], "L": []}, new_code=lambda: next(codes), clock=lambda: day[0])
print(bank.store("S"), bank.store("S"), bank.store("M"))  # ('S1', '111111') ('M1', '222222') None
print(bank.collect("111111"), bank.collect("111111"))     # S1 INVALID_OR_EXPIRED
day[0] = 3
print(bank.collect("222222"), bank.sweep_expired(), bank.store("M"))  # INVALID_OR_EXPIRED 1 ('M1', '333333')
```

```javascript
class LockerBank {
    static FITS = { S: ["S", "M", "L"], M: ["M", "L"], L: ["L"] };
    #free;
    #byCode = new Map(); // code -> { size, locker, expiresAt }

    constructor(lockers, newCode, clock, days = 3) {
        this.#free = structuredClone(lockers);
        Object.assign(this, { newCode, clock, days });
    }
    store(parcelSize) {
        const size = LockerBank.FITS[parcelSize].find((s) => this.#free[s].length > 0);
        if (!size) return null;
        const locker = this.#free[size].shift();
        const code = this.newCode();
        this.#byCode.set(code, { size, locker, expiresAt: this.clock() + this.days });
        return [locker, code];
    }
    collect(code) {
        const entry = this.#byCode.get(code);
        if (!entry || this.clock() >= entry.expiresAt) return "INVALID_OR_EXPIRED"; // do not say which
        return this.#release(code);
    }
    sweepExpired() { // the courier's daily round
        const late = [...this.#byCode].filter(([, e]) => this.clock() >= e.expiresAt);
        for (const [code] of late) this.#release(code);
        return late.length;
    }
    #release(code) {
        const { size, locker } = this.#byCode.get(code);
        this.#byCode.delete(code); // a code works only once
        this.#free[size].push(locker);
        return locker;
    }
}

let day = 0;
const codes = ["111111", "222222", "333333"]; // in production: crypto.randomInt(0, 1e6), padded to 6 digits
const bank = new LockerBank({ S: ["S1"], M: ["M1"], L: [] }, () => codes.shift(), () => day);
console.log(bank.store("S"), bank.store("S"), bank.store("M"));  // [ 'S1', '111111' ] [ 'M1', '222222' ] null
console.log(bank.collect("111111"), bank.collect("111111"));     // S1 INVALID_OR_EXPIRED
day = 3;
console.log(bank.collect("222222"), bank.sweepExpired(), bank.store("M"));  // INVALID_OR_EXPIRED 1 [ 'M1', '333333' ]
```

**Say this too:** limit wrong attempts, because a 6-digit code has only a million values. And check that a new code is not already in use.

3. Four Gates, Each Wants Its Own Nearest Spot **One Heap per Gate**

```text
A lot has several gates. Each gate should assign the free spot nearest to THAT gate. One heap
sorted by a single distance no longer works. Support park(gate) and leave(spot) in O(G log S).
```

#### Answer: Every spot sits in every gate's heap, stale entries are skipped **Lazy Deletion**

Keep one heap per gate and one shared set of free spots. When gate A takes a spot, the other heaps still list it. Do not search for it there. Just check the set when an entry reaches the top, and throw it away if the spot is taken.

Freeing a spot adds it to every heap again. A stale copy may still be waiting, which leaves two entries. That is harmless: the first one to come out marks the spot as taken, and the second is then skipped.

```python
import heapq


class MultiGateLot:
    def __init__(self, distances):  # gate -> {spot: distance}
        self._dist = distances
        self._free = {s for d in distances.values() for s in d}
        self._heaps = {g: [(d, s) for s, d in spots.items()] for g, spots in distances.items()}
        for h in self._heaps.values():
            heapq.heapify(h)

    def park(self, gate):
        heap = self._heaps[gate]
        while heap:
            _, spot = heapq.heappop(heap)
            if spot in self._free:  # otherwise a stale entry: another gate took it
                self._free.remove(spot)
                return spot
        return None

    def leave(self, spot):
        self._free.add(spot)
        for gate, heap in self._heaps.items():
            heapq.heappush(heap, (self._dist[gate][spot], spot))


lot = MultiGateLot({"NORTH": {"A": 1, "B": 5, "C": 9}, "SOUTH": {"A": 8, "B": 2, "C": 3}})
print(lot.park("NORTH"), lot.park("SOUTH"), lot.park("SOUTH"), lot.park("NORTH"))  # A B C None
lot.leave("B")
print(lot.park("NORTH"), lot.park("SOUTH"))  # B None
```

```javascript
class MultiGateLot {
    constructor(distances) { // gate -> { spot: distance }
        this.dist = distances;
        this.free = new Set(Object.values(distances).flatMap(Object.keys));
        // Sorted arrays (nearest last, so pop() is O(1)) stand in for heaps
        this.queues = {};
        for (const [gate, spots] of Object.entries(distances)) {
            this.queues[gate] = Object.keys(spots).sort((a, b) => spots[b] - spots[a]);
        }
    }
    park(gate) {
        const queue = this.queues[gate];
        while (queue.length) {
            const spot = queue.pop();
            if (this.free.delete(spot)) return spot; // false means stale: another gate took it
        }
        return null;
    }
    leave(spot) {
        this.free.add(spot);
        for (const [gate, queue] of Object.entries(this.queues)) {
            queue.push(spot);
            queue.sort((a, b) => this.dist[gate][b] - this.dist[gate][a]);
        }
    }
}

const lot = new MultiGateLot({ NORTH: { A: 1, B: 5, C: 9 }, SOUTH: { A: 8, B: 2, C: 3 } });
console.log(lot.park("NORTH"), lot.park("SOUTH"), lot.park("SOUTH"), lot.park("NORTH"));  // A B C null
lot.leave("B");
console.log(lot.park("NORTH"), lot.park("SOUTH"));  // B null
```

---

<a id="14-board-game-engine"></a>

## 14. Turn-Based Rules & Extensible Engines: Board Game Engine

### Theory

- **Archetype** `Turn-Based Rule Engine` <!-- great -->
- **Key Separation** `State vs Rules vs Players` <!-- great -->
- **Win Check** `O(1) Counters vs O(N^2) Scan` <!-- good -->
- **Extensibility** `N×N Grid · K-in-a-Row · Bots` <!-- good -->

Designing **Tic-Tac-Toe** looks deceptively simple — until the interviewer asks: *"Now make it `N×N`, support 3 players, add an AI Bot player, add Undo, and check winners in `O(1)` time."* This is where separating **Board State**, **Rule / Win Evaluator**, **Turn Manager**, and **Player Controller** shines.

1. **Decouple the four distinct responsibilities (SRP + GRASP):**
   - `Board`: owns grid dimensions, cell occupancy, bounds checking, and move placement/undo — *zero* knowledge of turns or win logic.
   - `WinEvaluator` (Strategy): checks whether the latest move `(r, c, symbol)` wins (either `O(1)` counter-based for standard `N×N` full-line win, or `O(K)` ray-scan for Connect-`K`).
   - `Player` (Human / Bot Strategy): supplies the next move given a read-only board view.
   - `GameEngine`: enforces game lifecycle (`IN_PROGRESS`, `WON`, `DRAW`), turn order (round-robin deque), move history stack for `undo()`, and coordinates `Board` + `WinEvaluator`.
2. **Never scan the entire `N×N` board on every turn when incremental invariants work.** For `N×N` Tic-Tac-Toe (need `N` in a row), maintaining per-player arrays `rows[r]`, `cols[c]`, `diag`, `anti_diag` checks wins in `O(1)` time and `O(P·N)` space — and reversing a counter on `undo()` is equally `O(1)`.
3. **Model `Move` as an immutable Value Object / Command.** Storing `Move(player, r, c)` on a history stack gives you free move replay, audit logging, and `undo()`.

#### Clean Turn-Based Engine Separation

```text
  GameEngine (Lifecycle + Turn Queue + Move History Stack)
     ├── Board (N×N occupancy + bounds invariant)
     ├── WinEvaluator (O(1) N-in-a-row counters OR O(K) directional ray check)
     └── Players[] (HumanController / BotStrategy)
```

> **Analogy** 🎬
>
> **Picture it — a tournament referee, wooden board, and rulebook**
>
> The wooden board only holds pieces on squares. The players only decide where to move. The referee enforces whose turn it is, records moves on a scoresheet (for replay/undo), and checks the rulebook for a winner. Swapping a human player for a chess bot doesn't change the board or the referee.

> **Interactive animation:** `lld-board-engine-o1`

#### Class Diagram of the Game Engine

> **Structure diagram:** `board-game` — The engine owns the board and the move history. Players and win rules are plugged in.

#### When to Use It & How to Approach Problems with It

1. **Always pass a read-only snapshot (or query methods) to Bot players** so a buggy bot cannot illegally overwrite opponent pieces on the board.
2. **Enforce terminal-state invariants:** once `status != IN_PROGRESS`, reject any further `play_move()` calls cleanly.

```python
# O(1) incremental win evaluator for N×N Tic-Tac-Toe with undo support
class FastWinEvaluator:
    def __init__(self, n):
        self.n = n
        self._stats = {}  # symbol -> {rows, cols, diag, anti}

    def _bucket(self, sym):
        if sym not in self._stats:
            self._stats[sym] = {"rows": [0] * self.n, "cols": [0] * self.n, "diag": 0, "anti": 0}
        return self._stats[sym]

    def record(self, sym, r, c, delta=1):
        b = self._bucket(sym)
        b["rows"][r] += delta
        b["cols"][c] += delta
        if r == c:
            b["diag"] += delta
        if r + c == self.n - 1:
            b["anti"] += delta
        return self.n in (b["rows"][r], b["cols"][c], b["diag"], b["anti"])


ev = FastWinEvaluator(3)
print(ev.record("X", 0, 0), ev.record("X", 1, 1), ev.record("X", 2, 2))  # False False True
```

```javascript
// O(1) incremental win evaluator for N×N Tic-Tac-Toe with undo support
class FastWinEvaluator {
    constructor(n) { this.n = n; this.stats = new Map(); } // symbol -> counters

    record(sym, r, c, delta = 1) {
        if (!this.stats.has(sym)) {
            this.stats.set(sym, { rows: Array(this.n).fill(0), cols: Array(this.n).fill(0), diag: 0, anti: 0 });
        }
        const b = this.stats.get(sym);
        b.rows[r] += delta;
        b.cols[c] += delta;
        if (r === c) b.diag += delta;
        if (r + c === this.n - 1) b.anti += delta;
        return [b.rows[r], b.cols[c], b.diag, b.anti].includes(this.n);
    }
}

const ev = new FastWinEvaluator(3);
console.log(ev.record("X", 0, 0), ev.record("X", 1, 1), ev.record("X", 2, 2));  // false false true
```

- **Strength — Adding undo, bots, or Connect-K touches only one collaborator.**
- **Weakness — `O(1)` counters assume win length `K == N`.** For generalized Connect-`K` on an `M×N` board, swap in a directional ray-scan `WinEvaluator` strategy (`O(K)` per move).

### Questions

1. Extensible `N×N` Board Game Engine with Undo & Swappable Win Rules **O(1) Win Check vs O(K) Ray Scan**

```text
Build a turn-based BoardGame supporting play_move(r, c), undo(), draw detection, and
extensible win rules. Compare (1) O(1) counter-based N-in-a-row engine vs (2) O(K)
ray-scan evaluator supporting arbitrary K-in-a-row on M×N boards.
```

#### 1. `O(1)` Counter-Based `N×N` Engine with Undo **T(1) Win Check · S(P·N)**

Tracks row/col/diagonal counts incrementally per player, decrementing cleanly on `undo()`.

```python
# Approach 1: O(1) incremental counter engine with turn rotation & undo stack
from collections import deque


class TicTacToeEngine:
    def __init__(self, n, players):
        self.n = n
        self.grid = [[None] * n for _ in range(n)]
        self.turns = deque(players)
        self.history = []
        self.stats = {p: {"r": [0] * n, "c": [0] * n, "d": 0, "a": 0} for p in players}
        self.winner = None

    def play(self, r, c):
        if self.winner or len(self.history) == self.n * self.n:
            raise ValueError("Game already finished")
        if not (0 <= r < self.n and 0 <= c < self.n) or self.grid[r][c] is not None:
            raise ValueError("Invalid move")
        p = self.turns[0]
        self.grid[r][c] = p
        self.history.append((p, r, c))
        s = self.stats[p]
        s["r"][r] += 1
        s["c"][c] += 1
        if r == c: s["d"] += 1
        if r + c == self.n - 1: s["a"] += 1
        if self.n in (s["r"][r], s["c"][c], s["d"], s["a"]):
            self.winner = p
            return f"WIN:{p}"
        self.turns.rotate(-1)
        return "DRAW" if len(self.history) == self.n * self.n else "CONTINUE"

    def undo(self):
        if not self.history:
            return None
        p, r, c = self.history.pop()
        self.grid[r][c] = None
        s = self.stats[p]
        s["r"][r] -= 1
        s["c"][c] -= 1
        if r == c: s["d"] -= 1
        if r + c == self.n - 1: s["a"] -= 1
        if self.winner is None:
            self.turns.rotate(1)
        self.winner = None
        return (p, r, c)


g = TicTacToeEngine(3, ["X", "O"])
g.play(0, 0); g.play(0, 1); g.play(1, 1); g.play(0, 2)
print(g.play(2, 2))  # WIN:X
print(g.undo(), g.winner)  # ('X', 2, 2) None
# Time Complexity: O(1) per play() and undo(); Space Complexity: O(N^2) for board.
```

```javascript
// Approach 1: O(1) incremental counter engine with turn rotation & undo stack
class TicTacToeEngine {
    constructor(n, players) {
        this.n = n;
        this.grid = Array.from({ length: n }, () => Array(n).fill(null));
        this.players = [...players];
        this.turnIdx = 0;
        this.history = [];
        this.stats = Object.fromEntries(players.map((p) => [p, { r: Array(n).fill(0), c: Array(n).fill(0), d: 0, a: 0 }]));
        this.winner = null;
    }

    play(r, c) {
        if (this.winner || this.history.length === this.n * this.n) throw new Error("Game finished");
        if (r < 0 || r >= this.n || c < 0 || c >= this.n || this.grid[r][c] !== null) throw new Error("Invalid move");
        const p = this.players[this.turnIdx];
        this.grid[r][c] = p;
        this.history.push([p, r, c]);
        const s = this.stats[p];
        s.r[r]++; s.c[c]++;
        if (r === c) s.d++;
        if (r + c === this.n - 1) s.a++;
        if ([s.r[r], s.c[c], s.d, s.a].includes(this.n)) {
            this.winner = p;
            return `WIN:${p}`;
        }
        this.turnIdx = (this.turnIdx + 1) % this.players.length;
        return this.history.length === this.n * this.n ? "DRAW" : "CONTINUE";
    }

    undo() {
        if (!this.history.length) return null;
        const [p, r, c] = this.history.pop();
        this.grid[r][c] = null;
        const s = this.stats[p];
        s.r[r]--; s.c[c]--;
        if (r === c) s.d--;
        if (r + c === this.n - 1) s.a--;
        if (!this.winner) this.turnIdx = (this.turnIdx - 1 + this.players.length) % this.players.length;
        this.winner = null;
        return [p, r, c];
    }
}

const g = new TicTacToeEngine(3, ["X", "O"]);
g.play(0, 0); g.play(0, 1); g.play(1, 1); g.play(0, 2);
console.log(g.play(2, 2));  // WIN:X
console.log(JSON.stringify(g.undo()), g.winner);  // ["X",2,2] null
// Time Complexity: O(1) per play() and undo(); Space Complexity: O(N^2).
```

#### 2. Generalized `K`-in-a-Row Ray-Scan Strategy (`M×N` Board) **T(K) Win Check · Arbitrary K**

When `K < N` (like Gomoku 5-in-a-row on a 15×15 board, or Connect-4), row/col sums no longer work because pieces must be *contiguous*. Scanning 4 axis pairs outward from the last move `(r, c)` checks contiguity in `O(K)` time with zero extra counter memory.

```python
# Approach 2: Generalized K-in-a-row Strategy (checks 4 axes from last move in O(K))
class ConnectKEvaluator:
    AXES = ((0, 1), (1, 0), (1, 1), (1, -1))

    def __init__(self, k):
        self.k = k

    def is_winner(self, grid, r, c, sym):
        if grid[r][c] != sym:
            return False
        rows, cols = len(grid), len(grid[0])
        for dr, dc in self.AXES:
            count = 1
            for sign in (1, -1):
                nr, nc = r + dr * sign, c + dc * sign
                while 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == sym:
                    count += 1
                    nr += dr * sign
                    nc += dc * sign
            if count >= self.k:
                return True
        return False


board = [[None] * 5 for _ in range(5)]
ev = ConnectKEvaluator(k=3)
for pos in [(1, 1), (2, 2), (3, 3)]:
    board[pos[0]][pos[1]] = "X"
print(ev.is_winner(board, 3, 3, "X"), ev.is_winner(board, 0, 0, "X"))  # True False
# Time Complexity: O(K) per move; works for any M×N grid and any streak length K.
```

```javascript
// Approach 2: Generalized K-in-a-row Strategy (scans 4 axes outward in O(K))
class ConnectKEvaluator {
    static AXES = [[0, 1], [1, 0], [1, 1], [1, -1]];
    constructor(k) { this.k = k; }

    isWinner(grid, r, c, sym) {
        if (grid[r][c] !== sym) return false;
        const rows = grid.length, cols = grid[0].length;
        for (const [dr, dc] of ConnectKEvaluator.AXES) {
            let count = 1;
            for (const sign of [1, -1]) {
                let nr = r + dr * sign, nc = c + dc * sign;
                while (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === sym) {
                    count++; nr += dr * sign; nc += dc * sign;
                }
            }
            if (count >= this.k) return true;
        }
        return false;
    }
}

const board = Array.from({ length: 5 }, () => Array(5).fill(null));
const ev = new ConnectKEvaluator(3);
[[1, 1], [2, 2], [3, 3]].forEach(([r, c]) => { board[r][c] = "X"; });
console.log(ev.isWinner(board, 3, 3, "X"), ev.isWinner(board, 0, 0, "X"));  // true false
// Time Complexity: O(K) per move; handles non-square boards and arbitrary K cleanly.
```

> **Interactive animation:** `q-board-win-strategies`

2. Snake and Ladder: Rules as Data **Injected Dice**

```text
Design Snake and Ladder for N players. A roll that would pass the last square is wasted. Landing on
a ladder's foot moves you up, and on a snake's head moves you down. A 6 gives another turn, but
three 6s in a row lose the turn. Tests must not depend on luck.
```

#### Answer: One `jumps` map, one loop, and a dice you pass in **O(1) per Roll**

Snakes and ladders are the same thing: "from here, go there". One map covers both, and no `Snake` or `Ladder` class is needed. Pass the dice in as a function, and a test can play a whole game from a fixed list.

```python
class SnakeAndLadder:
    def __init__(self, size, jumps, players, roll):
        if any(start in (1, size) or end in jumps for start, end in jumps.items()):
            raise ValueError("bad board: a jump may not start at an end or lead into another jump")
        self._size, self._jumps, self._roll = size, jumps, roll
        self.at = {p: 0 for p in players}
        self._order, self._turn = list(players), 0
        self.winner = None

    def take_turn(self):
        player, sixes = self._order[self._turn], 0
        start = self.at[player]
        while self.winner is None:
            n = self._roll()
            sixes = sixes + 1 if n == 6 else 0
            if sixes == 3:
                self.at[player] = start  # three 6s: the whole turn is lost
                break
            target = self.at[player] + n
            if target <= self._size:  # a roll that passes the end is wasted
                self.at[player] = self._jumps.get(target, target)
            if self.at[player] == self._size:
                self.winner = player
            if n != 6:
                break
        self._turn = (self._turn + 1) % len(self._order)
        return player, self.at[player]


rolls = iter([4, 6, 1, 6, 6, 6, 5, 3])
game = SnakeAndLadder(30, {4: 14, 17: 7}, ["Ana", "Ben"], roll=lambda: next(rolls))
print([game.take_turn() for _ in range(4)])  # [('Ana', 14), ('Ben', 7), ('Ana', 14), ('Ben', 12)]
print(game.take_turn(), game.winner)         # ('Ana', 7) None
```

```javascript
class SnakeAndLadder {
    constructor(size, jumps, players, roll) {
        for (const [start, end] of Object.entries(jumps)) {
            if (+start === 1 || +start === size || end in jumps) throw new Error("bad board");
        }
        Object.assign(this, { size, jumps, players, roll, turn: 0, winner: null });
        this.at = Object.fromEntries(players.map((p) => [p, 0]));
    }

    takeTurn() {
        const player = this.players[this.turn];
        const start = this.at[player];
        for (let sixes = 0; this.winner === null; ) {
            const n = this.roll();
            sixes = n === 6 ? sixes + 1 : 0;
            if (sixes === 3) { this.at[player] = start; break; } // three 6s: the whole turn is lost
            const target = this.at[player] + n;
            if (target <= this.size) this.at[player] = this.jumps[target] ?? target; // else: wasted roll
            if (this.at[player] === this.size) this.winner = player;
            if (n !== 6) break;
        }
        this.turn = (this.turn + 1) % this.players.length;
        return `${player}:${this.at[player]}`;
    }
}

const rolls = [4, 6, 1, 6, 6, 6, 5, 3];
const game = new SnakeAndLadder(30, { 4: 14, 17: 7 }, ["Ana", "Ben"], () => rolls.shift());
console.log([1, 2, 3, 4].map(() => game.takeTurn()));  // [ 'Ana:14', 'Ben:7', 'Ana:14', 'Ben:12' ]
console.log(game.takeTurn(), game.winner);  // Ana:7 null
```

Ana lands on 4 and climbs to 14. Later she rolls three 6s and stays at 14. Then a 3 takes her to 17, where a snake drops her to 7.

3. A Bot That Never Loses at Tic-Tac-Toe **Player as a Strategy**

```text
Add a computer player. The engine must not care whether a move comes from a person or a bot, and
the bot must not be able to change the board. Make the bot unbeatable on 3×3.
```

#### Answer: A player is "board in, move out" **Minimax**

A player is one function: `choose(board, me) -> cell`. A person's version reads the keyboard. The bot gets a **copy** of the board, so it can try moves freely.

The bot uses *minimax*: try each move, assume the opponent answers as well as possible, and keep the move with the best guaranteed result (+1 win, 0 draw, −1 loss). On 3×3 it can look all the way to the end.

```python
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


def winner(b):
    return next((b[i] for i, j, k in LINES if b[i] != " " and b[i] == b[j] == b[k]), None)


def best(b, me, turn):
    """Returns (score for me, cell) with both sides playing perfectly."""
    won = winner(b)
    if won or " " not in b:
        return (0 if not won else 1 if won == me else -1), None
    other = "O" if turn == "X" else "X"
    options = []
    for i in [i for i, c in enumerate(b) if c == " "]:
        options.append((best(b[:i] + [turn] + b[i + 1:], me, other)[0], i))  # always a new list
    pick = max if turn == me else min
    return pick(options, key=lambda o: o[0])


def play(players):  # the engine: it only knows "ask the next player"
    b, turn = [" "] * 9, "X"
    while not winner(b) and " " in b:
        b[players[turn](list(b), turn)] = turn
        turn = "O" if turn == "X" else "X"
    return winner(b) or "DRAW"


bot = lambda board, me: best(board, me, me)[1]
first_free = lambda board, me: board.index(" ")
print(best(list("XX  O    "), "O", "O"))  # (0, 2)
print(play({"X": first_free, "O": bot}), play({"X": bot, "O": bot}))  # O DRAW
```

```javascript
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winner = (b) => {
    const line = LINES.find(([i, j, k]) => b[i] !== " " && b[i] === b[j] && b[j] === b[k]);
    return line ? b[line[0]] : null;
};
const other = (p) => (p === "X" ? "O" : "X");

function best(b, me, turn) { // [score for me, cell] with both sides playing perfectly
    const won = winner(b);
    if (won || !b.includes(" ")) return [won ? (won === me ? 1 : -1) : 0, null];
    let result = null;
    b.forEach((cell, i) => {
        if (cell !== " ") return;
        const [score] = best(b.with(i, turn), me, other(turn)); // with() returns a new array
        if (!result || (turn === me ? score > result[0] : score < result[0])) result = [score, i];
    });
    return result;
}

function play(players) { // the engine: it only knows "ask the next player"
    const b = Array(9).fill(" ");
    for (let turn = "X"; !winner(b) && b.includes(" "); turn = other(turn)) b[players[turn]([...b], turn)] = turn;
    return winner(b) ?? "DRAW";
}

const bot = (board, me) => best(board, me, me)[1];
const firstFree = (board) => board.indexOf(" ");
console.log(best([..."XX  O    "], "O", "O"));  // [ 0, 2 ]
console.log(play({ X: firstFree, O: bot }), play({ X: bot, O: bot }));  // O DRAW
```

The first line of output shows the bot blocking square 2, where X was about to win.

For a bigger board the full search is too slow. Stop after a few moves and score the position by rule of thumb, or remember positions you have already solved.

---

<a id="15-basic-recap"></a>

## 15. Basic Recap

### Theory

- **Basic Topics** `1–14 Complete` <!-- great -->
- **Core Lens** `Localized Change + Protected Invariants` <!-- great -->
- **Next Level** `Concurrency, Infra & Contention Systems` <!-- good -->

You now own the complete single-process Low Level Design foundation. Everything in **Advanced** builds directly on these core habits without repeating them.

#### Core Mental Models Locked In

1. **Fight complexity at the root (Parnas & Ousterhout):** Complexity comes from *dependencies* and *obscurity*. Decompose by **hidden design decisions likely to change**, never by temporal execution order, and aim for **deep modules** (small interface, rich internals) instead of shallow wrapper "classitis."
2. **Pin down invariants before classes:** Every LLD session starts with actors, core verbs, non-functional constraints, explicit non-goals, and the 3–5 invariants that must *never* break — plus injecting a `Clock` whenever time or expiry exists.
3. **Assign responsibilities objectively (GRASP + OOP):** Put behavior where the data lives (**Information Expert**), let containers instantiate parts (**Creator**), wrap volatile rules behind interfaces (**Protected Variations**), isolate I/O in **Pure Fabrications**, and favor **Composition + Tell-Don't-Ask** over deep inheritance.
4. **Sketch just-enough UML:** Class diagrams show static ownership (`*──` vs `o──`), Sequence diagrams expose runtime order & race windows, and State diagrams lock down legal lifecycles.
5. **Protect invariants structurally (DDD + Type-Driven Design):** Wrap primitives in immutable **Value Objects**, guard multi-field invariants inside **Aggregate Roots** (never Anemic data bags), **Parse, Don't Validate** at system edges, and replace boolean/nullable flag soup with tagged states that **make illegal states unrepresentable**.
6. **Design strict, ergonomic contracts (Meyer + SOLID + Bloch + Hyrum):** Preconditions, postconditions and invariants mathematically govern LSP; keep public surfaces minimal (Hyrum's Law), return `[]` instead of `None`, **define trivial edge errors out of existence**, and fail fast on contract violations.
7. **Isolate pure logic from I/O:** Keep domain rules in a **Functional Core** behind **Ports & Adapters** (Repositories, Gateways, Clocks) so business logic runs deterministically with zero database or network dependencies.
8. **Use patterns pragmatically:** Reach for Strategy, State, Factory, Observer, Decorator, and Command *only* at real seams of variation — demonstrated end-to-end in Vending Machine (FSM + atomic rollback), Parking Lot (smallest-fit pools + pricing strategy), and Board Game Engine (`O(1)` vs `O(K)` win evaluators + undo).

#### You Can Now…

1. Break down an open-ended LLD prompt in 5 minutes into actors, invariants, boundaries, and 3 quick diagrams.
2. Spot and fix Anemic Domain Models, Primitive Obsession, shallow pass-through wrappers, and LSP/ISP contract violations during code reviews.
3. Build clean, unit-testable single-process engines (Vending Machine, Parking Lot, Board Games, Order/Lending services) with zero leaked storage details and deterministic clocks.

> **Key idea**
>
> Ready for **Advanced**? Real production LLD gets hard the moment **multiple threads contend on the same aggregate**, **locks deadlock**, **network calls fail halfway**, or **in-memory structures must stay `O(1)` under high throughput**. Let's dive into Unit 4!

#### Practise: Six Small Designs from Memory

Give each one 20 minutes with a blank page: requirements, three invariants, a class sketch, then code. After that, compare with the topic.

1. **Parking lot for one floor** with two sizes and an hourly price (Topic 13).
2. **Library** with several copies per book and late fines (Topic 4, Question 2).
3. **Vending machine** that refuses a sale when it cannot give change (Topic 12).
4. **Amazon Locker** with codes that expire (Topic 13, Question 2).
5. **Snake and Ladder** with dice you pass in (Topic 14, Question 2).
6. **Traffic light** with an emergency override (Topic 12, Question 3).

Check yourself with four questions. Can a caller break a rule from outside? Does time come in from outside? If the price rule changes, how many files change? Can you test it without waiting or sleeping?

---

<a id="advanced"></a>

## Advanced

Deep production and staff-level Low Level Design: thread-safe class engineering, synchronization primitives, optimistic/pessimistic consistency, deadlock prevention, resilience, high-throughput infrastructure libraries, contention-heavy booking and dispatch systems, double-entry financial ledgers, testability, refactoring, and a complete problem-solving toolkit.

<a id="unit-4"></a>

## Unit 4 — Concurrency, Consistency & Event-Driven LLD

How to preserve class invariants when multiple threads execute simultaneously, choose between immutability, confinement, locks and CAS, prevent deadlocks and overload, and decouple side effects safely under partial failures.

---

<a id="16-thread-safe-class-design"></a>

## 16. Designing Thread-Safe Classes: Immutability, Confinement & Safe Publication

### Theory

- **Rule 1 (Goetz)** `Prefer Immutability First` <!-- great -->
- **Rule 2** `Confine Mutable State to 1 Thread` <!-- great -->
- **Rule 3** `Tie Every Lock to an Invariant` <!-- good -->
- **Classic Bug** `Check-Then-Act & Escape` <!-- bad -->

Most engineers treat concurrency as "slap a `Lock` on every method." As Brian Goetz (*Java Concurrency in Practice*) demonstrates, blindly synchronizing individual methods is both **slow** and **often still broken** because compound check-then-act invariants span multiple fields or multiple method calls.

1. **Follow Goetz's 3-step thread-safe class design procedure:**
   - **Identify all state variables** (including fields inside referenced mutable objects!).
   - **Identify the invariants** constraining those variables (e.g., `lower <= upper`, `reserved <= capacity`).
   - **Establish a synchronization policy** that guards *every* variable participating in an invariant with the **same** lock — or eliminates shared mutability altogether.
2. **Climb the Concurrency Safety Ladder from safest to hardest:**
   - **Tier 1 — Immutability:** Immutable objects (`frozen` dataclasses, `Object.freeze` snapshots) are *automatically* thread-safe with zero locks, zero contention, and zero defensive-copy bugs.
   - **Tier 2 — Thread Confinement:** If mutable state lives solely on one thread's stack or inside one dedicated actor/event-loop worker (like Node.js single-threaded event loop or an actor mailbox), no locks are needed.
   - **Tier 3 — Guarded Shared Mutable State:** Protect compound operations atomically under an explicit guard lock.
   - **Tier 4 — Lock-Free Atomics (CAS):** Fast under light contention, but hard to get right. Reach for a proven library first.
3. **Publish safely at every tier.** Never let a partly built object or an internal mutable collection escape. Returning `self._items` directly lets another thread change it outside your lock, so return a snapshot such as `tuple(self._items)`.
4. **Beware "thread-safe components don't compose into thread-safe compounds."** Two individually thread-safe methods `get_balance()` and `set_balance()` still race when called back-to-back (`bal = get(); set(bal - 50)`). The *entire* check-then-act invariant must execute atomically inside one guarded method.

#### Goetz's Concurrency Safety Ladder

```text
  Safest & Fastest ──► [1. Immutable Value Objects]   (0 locks, freely shareable)
                   ──► [2. Thread / Actor Confined]   (0 locks, 1 owner thread)
                   ──► [3. Guarded by Explicit Lock]  (1 lock per invariant boundary)
  Hardest          ──► [4. Lock-Free / CAS Atomics]   (high throughput, subtle memory order)
```

> **Analogy** 🎬
>
> **Picture it — a printed menu vs a chalkboard**
>
> Handing 20 diners printed laminated menus (Immutability) requires zero traffic control — everyone reads safely at once. Letting 20 people erase and rewrite one shared chalkboard (Shared Mutable State) demands a single chalk-holder rule so two people don't write half a price on top of each other.

> **Interactive animation:** `lld-goetz-safety-ladder`

#### Concurrency in JavaScript: What Can and Cannot Go Wrong

1. **Between two `await`s, your code runs alone.** One thread runs one function at a time, so `if (left > 0) left -= 1;` is safe.
2. **Every `await` is a door.** Anything you checked before it may be false after it. Check again, or claim the resource *before* you wait.
3. **Worker threads have separate memory.** Messages are copied, so ordinary objects cannot be raced. The exception is `SharedArrayBuffer`, which needs `Atomics`.
4. **Several server processes are several threads again.** An in-memory lock protects one process only. Across processes the database has to decide (Topic 28).

> **Interactive animation:** `lld-await-gap`

```python
# The same rule in asyncio: a check made before an await may be stale after it
import asyncio


async def buy_broken(shop):
    if shop["left"] > 0:
        await asyncio.sleep(0)  # payment: other buyers run here
        shop["left"] -= 1


async def buy_safe(shop):
    if shop["left"] > 0:
        shop["left"] -= 1  # claim first
        try:
            await asyncio.sleep(0)  # then pay
        except Exception:
            shop["left"] += 1  # payment failed: give it back
            raise


async def main():
    for buy in (buy_broken, buy_safe):
        shop = {"left": 1}
        await asyncio.gather(*(buy(shop) for _ in range(3)))
        print(buy.__name__, shop["left"])


asyncio.run(main())
# buy_broken -2
# buy_safe 0
```

```javascript
// A check made before an await may be stale after it
const pay = async () => {}; // other buyers run during this await

async function buyBroken(shop) {
    if (shop.left > 0) {
        await pay();
        shop.left -= 1;
    }
}

async function buySafe(shop) {
    if (shop.left > 0) {
        shop.left -= 1; // claim first
        try {
            await pay(); // then pay
        } catch (err) {
            shop.left += 1; // payment failed: give it back
            throw err;
        }
    }
}

(async () => {
    for (const buy of [buyBroken, buySafe]) {
        const shop = { left: 1 };
        await Promise.all([buy(shop), buy(shop), buy(shop)]);
        console.log(buy.name, shop.left);
    }
})();
// buyBroken -2
// buySafe 0
```

#### When to Use It & How to Approach Problems with It

1. **Document your lock policy in one comment above every mutable field** (e.g., `# Guarded by self._lock`).
2. **Never return raw mutable internals** (`list`, `dict`, `set`) from a thread-safe class; return immutable snapshots or defensive copies.
3. **Bundle related fields into one immutable Value Object** (like `PriceRange(low, high)`) and swap the single reference atomically instead of locking two separate setters.

```python
# Immutable Value Object replacement guarantees invariant (low <= high) without torn reads
from dataclasses import dataclass
import threading


@dataclass(frozen=True)
class Bounds:
    low: int
    high: int

    def __post_init__(self):
        if self.low > self.high:
            raise ValueError("Invariant violated: low > high")


class AtomicBoundsHolder:
    def __init__(self, low, high):
        self._lock = threading.Lock()
        self._bounds = Bounds(low, high)

    def update(self, low, high):
        new_val = Bounds(low, high)  # validates before acquiring lock
        with self._lock:
            self._bounds = new_val

    def snapshot(self):
        return self._bounds  # Immutable object: safe to read without lock


holder = AtomicBoundsHolder(10, 50)
holder.update(20, 40)
snap = holder.snapshot()
print(snap.low, snap.high)  # 20 40
```

```javascript
// Replace one immutable object instead of changing two fields: no reader can see a half-updated pair
class Bounds {
    constructor(low, high) {
        if (low > high) throw new Error("Invariant violated: low > high");
        this.low = low;
        this.high = high;
        Object.freeze(this);
    }
}

class BoundsHolder {
    #bounds;
    constructor(low, high) { this.#bounds = new Bounds(low, high); }
    update(low, high) { this.#bounds = new Bounds(low, high); } // validates first, then swaps one reference
    snapshot() { return this.#bounds; }
}

const holder = new BoundsHolder(10, 50);
const before = holder.snapshot();
holder.update(20, 40);
console.log(before.low, before.high, "->", holder.snapshot().low, holder.snapshot().high);  // 10 50 -> 20 40
```

- **Strength — Eliminates entire classes of torn reads and stale-reference bugs.**
- **Weakness — Copying large collections on every mutation costs `O(N)`.** Use copy-on-write for small/read-heavy state; use explicit locks for large write-heavy structures.

> **Warning**
>
> Check-then-act races happen even in Python and JavaScript. Python's GIL only protects single bytecode steps, so threads still switch in the middle of a method, and the free-threaded builds (3.13 onwards) have no GIL at all. JavaScript `async` functions interleave at every `await`.

### Questions

1. Fixing Broken Compound Invariants & Escaped Internals in a Range Tracker **Atomic Invariant Guard**

```text
Scenario: A `SafeRange` tracks `(low, high)` with invariant `low <= high`.
Compare (1) independently locked `set_low` / `set_high` (broken under interleaving)
against (2) immutable `Bounds` snapshot + atomic guarded update.
```

#### 1. Separate Per-Field Setters (Broken Compound Invariant) **Torn State Race**

Even if `set_low` and `set_high` each acquire a lock, two interleaved calls (`set_low(8)` and `set_high(4)` starting from `(0, 10)`) both pass their individual checks and leave `(8, 4)`!

```python
# Approach 1: Individual checks pass in isolation, yet interleaved updates violate low <= high
class BrokenRange:
    def __init__(self, low, high):
        self.low = low
        self.high = high

    def check_and_set_low(self, new_low, observed_high):
        if new_low <= observed_high:
            self.low = new_low

    def check_and_set_high(self, new_high, observed_low):
        if new_high >= observed_low:
            self.high = new_high


r = BrokenRange(0, 10)
# Thread A reads high=10, Thread B reads low=0; both checks pass -> broken invariant (8 > 4)!
obs_high, obs_low = r.high, r.low
r.check_and_set_low(8, obs_high)
r.check_and_set_high(4, obs_low)
print(r.low, r.high, r.low <= r.high)  # 8 4 False
# Trade-off: Checking against stale reads breaks multi-field invariants.
```

```javascript
// Approach 1: Separate async/interleaved checks break low <= high invariant
const range = { low: 0, high: 10 };
const obsHigh = range.high; // Task A reads 10 before await
const obsLow = range.low;   // Task B reads 0 before await
if (8 <= obsHigh) range.low = 8;
if (4 >= obsLow) range.high = 4;
console.log(range.low, range.high, range.low <= range.high);  // 8 4 false
// Trade-off: Stale check-then-act leaves impossible state (8, 4).
```

#### 2. Single-Lock Compound Guard + Immutable Snapshot (Optimal) **Invariant Preserved**

Guard *both* `low` and `high` under one lock (or one atomic transition) so the second conflicting write always observes the first write's result and rejects cleanly.

```python
# Approach 2: Single lock guarding the full (low <= high) compound invariant
import threading


class ThreadSafeRange:
    def __init__(self, low, high):
        if low > high:
            raise ValueError("low > high")
        self._lock = threading.Lock()
        self._low = low
        self._high = high

    def set_low(self, new_low):
        with self._lock:
            if new_low > self._high:
                return False
            self._low = new_low
            return True

    def set_high(self, new_high):
        with self._lock:
            if new_high < self._low:
                return False
            self._high = new_high
            return True

    def snapshot(self):
        with self._lock:
            return (self._low, self._high)


r = ThreadSafeRange(0, 10)
print(r.set_low(8), r.set_high(4), r.snapshot())  # True False (8, 10)
# Trade-off: Second writer sees low=8 under the same lock and safely rejects high=4.
```

```javascript
// Approach 2: Atomic invariant guard + immutable snapshot return
class SafeRange {
    #low;
    #high;

    constructor(low, high) {
        if (low > high) throw new Error("low > high");
        this.#low = low;
        this.#high = high;
    }

    setLow(newLow) {
        if (newLow > this.#high) return false;
        this.#low = newLow;
        return true;
    }

    setHigh(newHigh) {
        if (newHigh < this.#low) return false;
        this.#high = newHigh;
        return true;
    }

    snapshot() { return Object.freeze([this.#low, this.#high]); }
}

const r = new SafeRange(0, 10);
console.log(r.setLow(8), r.setHigh(4), JSON.stringify(r.snapshot()));  // true false [8,10]
// Trade-off: Synchronous non-yielding check+write keeps invariant airtight.
```

> **Interactive animation:** `q-range-compound-race`

2. Two Callers, One Expensive Object: Lazy Creation Done Safely **Check-Then-Create Race**

```text
getConnection() creates a connection the first time it is called. Under load, two callers arrive
together and two connections are opened. Show the race and fix it in Python and in JavaScript.
```

#### 1. Check, Then Create (Broken) **Two Objects**

Both callers see "nothing there yet", and both create one. In JavaScript the gap is the `await`. In Python the gap can be anywhere, because threads may switch at any time.

```python
import threading

created = []
barrier = threading.Barrier(2)  # makes the unlucky timing happen every time


class Lazy:
    value = None

    def get(self):
        if self.value is None:
            barrier.wait()  # both threads are now past the check
            created.append(1)
            self.value = object()
        return self.value


lazy = Lazy()
threads = [threading.Thread(target=lazy.get) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print("created:", len(created))  # created: 2
```

```javascript
let created = 0;
let connection = null;
const connect = async () => { created += 1; return { id: created }; };

async function getConnection() {
    if (connection === null) {
        connection = await connect(); // the second caller runs the check during this await
    }
    return connection;
}

Promise.all([getConnection(), getConnection()]).then(() => console.log("created:", created));  // created: 2
```

#### 2. Make "Check and Claim" One Step (Correct) **One Object**

Python: hold a lock around the check **and** the creation. JavaScript: store the *promise* at once, before any `await`, so the second caller waits for the same promise. If creation fails, clear the slot, or every later call gets the old error forever.

```python
import threading


class Lazy:
    def __init__(self, create):
        self._create, self._lock, self._value = create, threading.Lock(), None

    def get(self):
        with self._lock:  # the check and the creation are now one step
            if self._value is None:
                self._value = self._create()
            return self._value


created = []
lazy = Lazy(lambda: created.append(1) or "conn")
threads = [threading.Thread(target=lazy.get) for _ in range(20)]
for t in threads: t.start()
for t in threads: t.join()
print("created:", len(created), lazy.get())  # created: 1 conn
```

```javascript
function lazy(create) {
    let pending = null;
    return () => {
        pending ??= create().catch((err) => { pending = null; throw err; }); // stored before any await
        return pending;
    };
}

let created = 0;
const getConnection = lazy(async () => {
    created += 1;
    if (created === 1) throw new Error("network down");
    return "conn";
});

(async () => {
    const first = await Promise.allSettled([getConnection(), getConnection()]);
    console.log(first.map((r) => r.status), "attempts:", created);  // [ 'rejected', 'rejected' ] attempts: 1
    console.log(await getConnection(), "attempts:", created);       // conn attempts: 2
})();
```

3. The Frozen Object That Still Changed **Shallow vs Deep Immutability**

```text
A settings object is "frozen" and shared between threads (or between async tasks). One of them
still manages to change the list inside it. Why, and what do you do about it?
```

#### Answer: Freezing stops at the first level **Freeze What You Hold, Too**

`Object.freeze` and `@dataclass(frozen=True)` only stop you from replacing the fields. A list inside is a separate object, and it is still open to change. Use immutable parts all the way down (tuples, frozen sets, frozen objects), and **copy** what you receive, because the caller still holds the original.

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class Shallow:
    hosts: list


@dataclass(frozen=True)
class Deep:
    hosts: tuple

    @classmethod
    def of(cls, hosts):
        return cls(tuple(hosts))  # copies, so the caller's list no longer matters

    def with_host(self, host):  # a "change" is a new object
        return Deep(self.hosts + (host,))


mine = ["db1"]
s, d = Shallow(mine), Deep.of(mine)
mine.append("evil")
print(s.hosts, d.hosts)             # ['db1', 'evil'] ('db1',)
print(d.with_host("db2").hosts, d.hosts)  # ('db1', 'db2') ('db1',)
```

```javascript
const mine = ["db1"];
const shallow = Object.freeze({ hosts: mine });
mine.push("evil");
console.log(shallow.hosts);  // [ 'db1', 'evil' ]

function deepFreeze(value) {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        Object.freeze(value);
        Object.values(value).forEach(deepFreeze);
    }
    return value;
}

const source = { hosts: ["db1"] };
const deep = deepFreeze(structuredClone(source)); // copy first, then freeze every level
source.hosts.push("evil");
const next = deepFreeze({ ...deep, hosts: [...deep.hosts, "db2"] }); // a "change" is a new object
console.log(deep.hosts, next.hosts);  // [ 'db1' ] [ 'db1', 'db2' ]
```

Outside strict mode, writing to a frozen object in JavaScript fails **silently**. ES modules and classes are always strict, so there it throws a `TypeError`.

---

<a id="17-synchronization-primitives"></a>

## 17. Synchronization Primitives: Mutexes, Read-Write Locks, Semaphores & Condition Variables

### Theory

- **Mutual Exclusion** `Mutex / ReentrantLock` <!-- good -->
- **Read-Heavy Scale** `ReadWriteLock` <!-- great -->
- **Bounded Access** `Semaphore` <!-- good -->
- **High Contention** `Lock Striping (N Buckets)` <!-- great -->

Choosing the right synchronization primitive is a core LLD skill: using a single coarse mutex where 95% of operations are reads or touch independent keys creates an artificial bottleneck, whereas picking the wrong primitive (like busy-waiting in a `while` loop) burns CPU cores.

1. **Mutex (`Lock` / `RLock`) — Exclusive ownership of a critical section.** Only one thread enters at a time. Keep critical sections tiny: **never perform network I/O, disk flushes, or unknown callbacks while holding a mutex.**
2. **Read-Write Lock (`RWLock`) — Many concurrent readers, one exclusive writer.** Ideal for configuration stores, routing tables, or feature flags where reads outnumber writes 100:1. Watch out for *writer starvation* if continuous readers keep the read count > 0; production RW locks use writer-preference or fair queuing.
3. **Semaphore — Counting permit pool (`N` concurrent entrants).** Unlike a mutex (owned by 1 thread), a semaphore caps concurrency across `N` permits (database connection pool of 10, max 4 concurrent downloads, bounded queue slot counts).
4. **Condition Variable (`Condition`) — Sleep until a predicate becomes true.** Eliminates busy-spinning in Producer-Consumer queues and Task Schedulers. **Golden rule:** always wait inside a **`while not condition:`** loop (never `if`), because of spurious wakeups and another waiter stealing the state between `notify()` and lock re-acquisition.
5. **Lock Striping (Goetz) — Partition one coarse lock into `M` independent bucket locks.** Just like `ConcurrentHashMap`, hashing `key -> lock_idx = hash(key) % M` allows `M` writers on different keys to run completely in parallel while keeping memory overhead tiny (e.g., 16 or 64 locks instead of 10 million per-key locks).

#### Choosing the Right Primitive (Numbered Decision Guide)

1. **Single critical section, balanced read/write** → **Mutex (`Lock`)**.
2. **90%+ reads, rare writes, moderate read duration** → **Read-Write Lock**.
3. **Limiting `K` concurrent users of a resource pool** → **Semaphore(`K`)**.
4. **Waiting for state changes (`not_empty`, `not_full`, `next_job_due`)** → **Condition Variable + `while` loop**.
5. **High-throughput key-value map / cache / per-key rate limiter** → **Lock Striping (`M` stripe locks)**.

```text
Coarse Single Lock:  [T1 key=A] ──► [T2 key=B waits!] ──► [T3 key=C waits!]
Striped Locks (4):   Stripe 0: [T1 key=A]  (runs in parallel!)
                     Stripe 1: [T2 key=B]  (runs in parallel!)
                     Stripe 2: [T3 key=C]  (runs in parallel!)
```

> **Analogy** 🎬
>
> **Picture it — one cashier vs 16 supermarket lanes**
>
> A coarse global mutex is a giant store with one checkout register: a customer buying gum waits behind a full cart. Lock striping opens 16 lanes hashed by customer bucket — throughput scales 16× without building a private register for every person in the city.

> **Interactive animation:** `lld-lock-striping`

#### When to Use It & How to Approach Problems with It

1. **Always check if operations touch 1 key or all keys.** Single-key operations use `stripe_lock(key)`; rare global operations (like `total_size()` or `snapshot_all()`) acquire all stripes in fixed ascending index order `0..M-1` (zero deadlock!).
2. **In Condition Variables, pair every state mutation with `notify()` or `notify_all()`** and re-check the predicate in a `while` loop.

```python
# Lock-striped concurrent counter map (16 stripes -> high parallel throughput)
import threading


class StripedCounterMap:
    def __init__(self, stripes=16):
        self._stripes = [threading.Lock() for _ in range(stripes)]
        self._buckets = [{} for _ in range(stripes)]

    def _idx(self, key):
        return hash(key) % len(self._stripes)

    def increment(self, key, delta=1):
        i = self._idx(key)
        with self._stripes[i]:
            self._buckets[i][key] = self._buckets[i].get(key, 0) + delta
            return self._buckets[i][key]

    def total_all(self):
        # Acquire stripes in strict ascending order 0..M-1 to guarantee deadlock-free snapshot
        acquired = []
        try:
            for lock in self._stripes:
                lock.acquire()
                acquired.append(lock)
            return sum(v for b in self._buckets for v in b.values())
        finally:
            for lock in reversed(acquired):
                lock.release()


m = StripedCounterMap(stripes=4)
print(m.increment("hits", 2), m.increment("misses", 1), m.total_all())  # 2 1 3
```

```javascript
// Real shared-memory threads in Node: 16 lock-free counters, one Atomics slot per stripe
const { Worker } = require("node:worker_threads");

const STRIPES = 16;
const shared = new Int32Array(new SharedArrayBuffer(STRIPES * 4)); // memory that every worker can see
const workerCode = `
    const { workerData } = require("node:worker_threads");
    for (let i = 0; i < 10000; i++) Atomics.add(workerData.shared, i % ${STRIPES}, 1);
`;

const run = () => new Promise((resolve, reject) => {
    new Worker(workerCode, { eval: true, workerData: { shared } }).on("exit", resolve).on("error", reject);
});

Promise.all([run(), run(), run(), run()]).then(() => {
    console.log(shared.reduce((sum, v) => sum + v, 0));  // 40000
});
// `shared[i]++` instead of Atomics.add would lose updates, because read-add-write is three steps.
```

- **Strength — Scales linearly across CPU cores up to stripe count with `O(M)` lock memory.**
- **Weakness — Global cross-stripe scans must lock all stripes in canonical order.**

### Questions

1. Bounded Blocking Producer-Consumer Queue with Condition Variables **Condition Variable + `while` Invariant**

```text
Design a thread-safe BoundedQueue(capacity) supporting put(item) (blocks when full)
and get() (blocks when empty).
Compare (1) single-lock polling / busy-wait vs (2) Condition Variable `not_full` / `not_empty`.
```

#### 1. Naive Busy-Wait Spin Polling (Anti-Pattern) **Wastes 100% CPU**

Spinning in a tight loop checking `len(q) < cap` burns CPU cycles and starves the very producer/consumer thread trying to free a slot.

```python
# Approach 1: Bounded non-blocking check (demo of why polling needs manual retries)
from collections import deque


class NonBlockingBoundedQueue:
    def __init__(self, capacity):
        self._cap = capacity
        self._q = deque()

    def try_put(self, item):
        if len(self._q) >= self._cap:
            return False  # Caller forced to spin/retry
        self._q.append(item)
        return True

    def try_get(self):
        return self._q.popleft() if self._q else None


q = NonBlockingBoundedQueue(2)
print(q.try_put("A"), q.try_put("B"), q.try_put("C"), q.try_get())  # True True False A
# Trade-off: Without a Condition wait queue, callers either drop work or waste CPU spinning.
```

```javascript
// Approach 1: Non-blocking bounded ring (no waiter wakeup queue)
class NonBlockingQueue {
    constructor(cap) { this.cap = cap; this.items = []; }
    tryPut(x) { if (this.items.length >= this.cap) return false; this.items.push(x); return true; }
    tryGet() { return this.items.length ? this.items.shift() : null; }
}

const q = new NonBlockingQueue(2);
console.log(q.tryPut("A"), q.tryPut("B"), q.tryPut("C"), q.tryGet());  // true true false A
// Trade-off: Caller must implement manual backoff or lose work when full.
```

#### 2. Blocking Bounded Queue with `not_full` & `not_empty` Condition Variables (Optimal) **0% Idle CPU · Thread-Safe**

Producers sleep on `not_full` whenever `len == capacity`; consumers sleep on `not_empty` whenever `len == 0`; both loop with `while` to guard against spurious wakeups and races. (In JavaScript's async event loop, the exact equivalent uses parked Promise resolver queues!)

```python
# Approach 2: Thread-safe BoundedBlockingQueue using Condition variables
from collections import deque
import threading


class BoundedBlockingQueue:
    def __init__(self, capacity):
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self._cap = capacity
        self._q = deque()
        self._lock = threading.Lock()
        self._not_empty = threading.Condition(self._lock)
        self._not_full = threading.Condition(self._lock)

    def put(self, item):
        with self._not_full:
            while len(self._q) >= self._cap:  # ALWAYS while, never if!
                self._not_full.wait()
            self._q.append(item)
            self._not_empty.notify()

    def get(self):
        with self._not_empty:
            while not self._q:
                self._not_empty.wait()
            item = self._q.popleft()
            self._not_full.notify()
            return item


bq = BoundedBlockingQueue(2)
results = []
t = threading.Thread(target=lambda: [bq.put(x) for x in ("J1", "J2", "J3")])
t.start()
for _ in range(3):
    results.append(bq.get())
t.join()
print(results)  # ['J1', 'J2', 'J3']
# Trade-off: Zero busy-waiting; backpressure naturally throttles fast producers.
```

```javascript
// Approach 2: Async BoundedBlockingQueue (Promise waiter queues = JS Condition equivalent)
class AsyncBoundedQueue {
    constructor(cap) {
        this.cap = cap;
        this.items = [];
        this.putWaiters = [];
        this.getWaiters = [];
    }

    async put(item) {
        while (this.items.length >= this.cap) {
            await new Promise((resolve) => this.putWaiters.push(resolve));
        }
        this.items.push(item);
        if (this.getWaiters.length) this.getWaiters.shift()();
    }

    async get() {
        while (this.items.length === 0) {
            await new Promise((resolve) => this.getWaiters.push(resolve));
        }
        const item = this.items.shift();
        if (this.putWaiters.length) this.putWaiters.shift()();
        return item;
    }
}

(async () => {
    const q = new AsyncBoundedQueue(2);
    const producer = (async () => { for (const x of ["J1", "J2", "J3"]) await q.put(x); })();
    const out = [await q.get(), await q.get(), await q.get()];
    await producer;
    console.log(JSON.stringify(out));  // ["J1","J2","J3"]
})();
// Trade-off: Parks producers/consumers cleanly with zero polling and built-in backpressure.
```

> **Interactive animation:** `q-bounded-blocking-queue`

2. Database Connection Pool **Semaphore + Timeout + Safe Return**

```text
Build a pool of at most N connections. acquire() waits when all are busy, but not forever: it fails
after a timeout. A connection must go back even when the caller's work throws.
```

#### Answer: Count the permits, and return them in one place **O(1) Acquire and Release**

A semaphore counts free permits. Waiting has a limit, so a leak shows up as a clear error instead of a frozen server. Offer a `with` block (Python) or a `use(fn)` method (JavaScript), so callers cannot forget to give the connection back.

```python
import threading
from collections import deque
from contextlib import contextmanager


class ConnectionPool:
    def __init__(self, connect, size, timeout):
        self._idle, self._connect, self._timeout = deque(), connect, timeout
        self._permits = threading.BoundedSemaphore(size)
        self._lock = threading.Lock()

    @contextmanager
    def connection(self):
        if not self._permits.acquire(timeout=self._timeout):
            raise TimeoutError("no free connection")
        try:
            with self._lock:
                conn = self._idle.popleft() if self._idle else None
            conn = conn or self._connect()  # slow work happens outside the lock
            yield conn
            with self._lock:
                self._idle.append(conn)  # only healthy connections are reused
        finally:
            self._permits.release()  # always, even if connecting or the caller's work failed


made = []
pool = ConnectionPool(lambda: made.append(1) or f"conn-{len(made)}", size=1, timeout=0.01)
with pool.connection() as c:
    print(c)  # conn-1
    try:
        with pool.connection():
            pass
    except TimeoutError as err:
        print(err)  # no free connection
with pool.connection() as c:
    print(c, "opened:", len(made))  # conn-1 opened: 1
```

```javascript
class ConnectionPool {
    #idle = [];
    #waiters = [];
    #open = 0;
    constructor(connect, size, timeoutMs) { Object.assign(this, { connect, size, timeoutMs }); }

    async use(work) { // the only public method, so nobody can forget to release
        await this.#permit();
        try {
            const conn = this.#idle.pop() ?? (await this.connect());
            const result = await work(conn);
            this.#idle.push(conn); // only healthy connections are reused
            return result;
        } finally {
            const next = this.#waiters.shift();
            if (next) next(); // hand the permit straight to the next in line
            else this.#open -= 1;
        }
    }

    #permit() {
        if (this.#open < this.size) { this.#open += 1; return Promise.resolve(); }
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.#waiters.splice(this.#waiters.indexOf(grant), 1);
                reject(new Error("no free connection"));
            }, this.timeoutMs);
            const grant = () => { clearTimeout(timer); resolve(); };
            this.#waiters.push(grant);
        });
    }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let made = 0;
const pool = new ConnectionPool(async () => `conn-${++made}`, 1, 20);
(async () => {
    const slow = pool.use(async (c) => { await sleep(60); return c; });
    await pool.use(async () => {}).catch((err) => console.log(err.message));  // no free connection
    console.log(await slow, await pool.use(async (c) => c), "opened:", made);  // conn-1 conn-1 opened: 1
})();
```

**Follow-ups:** check a connection that has been idle for long before reusing it, replace connections after a maximum age, and report how long callers wait. A growing wait time is the first sign of a leak.

3. Read-Write Lock That Cannot Starve Writers **Condition Variable Practice**

```text
Many threads read a routing table and one updates it now and then. Readers may run together, a
writer must be alone, and a steady stream of readers must not keep the writer waiting forever.
```

#### Answer: New readers queue behind a waiting writer **Writer Preference**

Track three numbers: active readers, whether a writer is active, and how many writers wait. A reader may enter only when no writer is active **or waiting**. That last word is the whole fix for starvation.

```python
import threading


class ReadWriteLock:
    def __init__(self):
        self._cond = threading.Condition()
        self._readers = 0
        self._writing = False
        self._writers_waiting = 0

    def acquire_read(self):
        with self._cond:
            while self._writing or self._writers_waiting:  # let a waiting writer go first
                self._cond.wait()
            self._readers += 1

    def release_read(self):
        with self._cond:
            self._readers -= 1
            if self._readers == 0:
                self._cond.notify_all()

    def acquire_write(self):
        with self._cond:
            self._writers_waiting += 1
            while self._writing or self._readers:
                self._cond.wait()
            self._writers_waiting -= 1
            self._writing = True

    def release_write(self):
        with self._cond:
            self._writing = False
            self._cond.notify_all()


table, lock, bad_reads = {"a": 0, "b": 0}, ReadWriteLock(), []


def writer():
    for _ in range(200):
        lock.acquire_write()
        table["a"] += 1
        table["b"] += 1  # a and b must always be equal
        lock.release_write()


def reader():
    for _ in range(200):
        lock.acquire_read()
        if table["a"] != table["b"]:
            bad_reads.append(dict(table))
        lock.release_read()


threads = [threading.Thread(target=f) for f in (writer, reader, reader, writer)]
for t in threads: t.start()
for t in threads: t.join()
print(table, "bad reads:", len(bad_reads))  # {'a': 400, 'b': 400} bad reads: 0
```

```javascript
// The same rules for async tasks. Waiters are served in order, so nobody starves.
class AsyncReadWriteLock {
    #readers = 0;
    #writing = false;
    #queue = []; // { kind, start }

    #pump() {
        while (this.#queue.length) {
            const { kind, start } = this.#queue[0];
            if (this.#writing || (kind === "write" && this.#readers > 0)) return;
            this.#queue.shift();
            if (kind === "write") this.#writing = true; else this.#readers += 1;
            start();
        }
    }
    async #run(kind, work) {
        await new Promise((start) => { this.#queue.push({ kind, start }); this.#pump(); });
        try { return await work(); } finally {
            if (kind === "write") this.#writing = false; else this.#readers -= 1;
            this.#pump();
        }
    }
    read(work) { return this.#run("read", work); }
    write(work) { return this.#run("write", work); }
}

const lock = new AsyncReadWriteLock();
const log = [];
const task = (name) => async () => { log.push(`${name}+`); await null; await null; log.push(`${name}-`); };
Promise.all([lock.read(task("r1")), lock.read(task("r2")), lock.write(task("w")), lock.read(task("r3"))])
    .then(() => console.log(log.join(" ")));  // r1+ r2+ r1- r2- w+ w- r3+ r3-
```

The output shows both rules at once: `r1` and `r2` overlap, and `r3` waits for the writer that arrived before it. Measure before you use one of these. For very short reads a plain mutex is often faster, because the read-write lock has more bookkeeping.

---

<a id="18-optimistic-pessimistic-idempotency"></a>

## 18. Optimistic vs Pessimistic Concurrency, CAS, Versioning & Idempotency

### Theory

- **Low Contention** `Optimistic (Version / CAS)` <!-- great -->
- **High Contention** `Pessimistic (Locking)` <!-- good -->
- **Retry Safety** `Idempotency Key` <!-- great -->
- **Classic Trap** `Double-Charge on Timeout` <!-- bad -->

When two requests try to update the same booking, inventory item, or account balance, holding an exclusive lock across network calls or user think-time stalls the whole system. Understanding **pessimistic locking**, **optimistic concurrency control (OCC / CAS)**, and **idempotency keys** lets you design safe APIs under both high concurrency and flaky networks.

1. **Pessimistic Concurrency — Assume conflict, lock before reading.** Acquires a lock (`SELECT ... FOR UPDATE` or in-memory mutex) before inspecting state, guaranteeing zero wasted work on conflict — ideal when contention on one row/seat is *very high* (e.g., last concert ticket) and the critical section is *short* (microseconds, never across user think-time).
2. **Optimistic Concurrency (OCC / Compare-And-Swap) — Assume rare conflict, verify version on commit.** Read `(state, version=v)` with zero locks, compute the new state, then atomically write *only if* `current_version == v` (incrementing to `v + 1`). If another writer won first, reject with `VersionConflictError` (or retry the read-compute-CAS loop). Ideal for read-heavy workloads, collaborative edits, and multi-second user workflows.
3. **Compare-And-Swap (`CAS(addr, expected, new_val)`)** is the hardware/atomic foundation of lock-free counters and OCC: it updates only when the value still equals `expected`, preventing lost updates without blocking readers.
4. **Idempotency Keys — Making retries safe across uncertain networks.** If a client calls `charge(order_id, $50)` and the HTTP response times out, the client retries. Without an **idempotency key** (`idem_key -> stored_response`), the server charges the card twice! Store the key + request hash + result atomically alongside the state mutation so duplicate requests return the original response instead of re-executing side effects.

#### Pessimistic vs Optimistic Decision Guide

1. **Short critical section + very high contention on one hot key** → **Pessimistic Lock** (avoids livelock of endless CAS retries).
2. **Low-to-moderate contention OR long read/think phase before write** → **Optimistic Versioning (OCC)** (never holds locks while waiting on users/I/O).
3. **Any mutating command callers might retry on timeout (payments, bookings, ledger posts)** → **Mandatory Idempotency Key** (reject with `409 Conflict` if the same key is reused with a *different* payload!).

```text
Optimistic Concurrency (Version = 3)
  Writer A reads v=3 ──► computes v3->v4 ──► CAS(expected=3, new=4) ──► COMMIT (v=4)
  Writer B reads v=3 ──► computes v3->v4 ──► CAS(expected=3, new=4) ──► CONFLICT (retry from v=4!)

Idempotency Store
  Req 1 (key="K-9", amt=50) ──► executes charge ──► saves K-9 -> {tx:"TX-1", amt:50}
  Req 2 (key="K-9", amt=50) ──► cache HIT       ──► returns {tx:"TX-1", amt:50} (0 extra charge!)
```

> **Analogy** 🎬
>
> **Picture it — editing a wiki page vs reserving a conference room**
>
> A wiki uses Optimistic Concurrency: two editors type freely without locking the page, and whoever saves second gets an edit-conflict diff rather than overwriting the first person's edits. A conference room uses a Pessimistic Lock while booking because two teams trying to hold a meeting in the same room at once can't merge cleanly.

> **Interactive animation:** `lld-occ-vs-pessimistic`

#### The Same Ideas in a Database

1. **Optimistic:** `UPDATE page SET text = ?, version = version + 1 WHERE id = ? AND version = ?`. Zero changed rows means that someone was faster.
2. **Pessimistic:** `SELECT … FOR UPDATE` locks the row until the transaction ends. Keep that transaction short.
3. **Atomic change:** `UPDATE stock SET left = left - 1 WHERE sku = ? AND left > 0`. No separate read, so no gap.
4. **Unique constraint:** `UNIQUE (idempotency_key)` lets exactly one of two racing inserts succeed. It protects you even from your own bugs.
5. **Work queue:** `SELECT … FOR UPDATE SKIP LOCKED LIMIT 1` hands each worker a different job (PostgreSQL, MySQL 8 and later).
6. **Isolation levels help, but read the small print.** `READ COMMITTED`, the default in PostgreSQL, does not stop lost updates in read-then-write code. `SERIALIZABLE` does, but some transactions will fail and must be retried.

#### When to Use It & How to Approach Problems with It

1. **Add an integer `version` field to every Aggregate Root** that can be updated concurrently from multiple sessions.
2. **Validate payload fingerprint on idempotency replay:** if a client sends `idem_key="K1"` with `$50` and later sends `idem_key="K1"` with `$90`, fail fast with `IdempotencyPayloadMismatchError`.

```python
# Optimistic Versioned Inventory Store (compare-and-swap commit)
import threading


class VersionConflictError(Exception):
    pass


class OptimisticInventory:
    def __init__(self, stock):
        self._lock = threading.Lock()  # held only for the tiny compare-and-write step
        self._stock = stock
        self._version = 1

    def read(self):
        with self._lock:
            return (self._stock, self._version)

    def commit_deduct(self, qty, expected_version):
        with self._lock:  # comparing and writing must be one atomic step
            if self._version != expected_version:
                raise VersionConflictError(f"Expected v{expected_version}, found v{self._version}")
            if self._stock < qty:
                raise ValueError("Out of stock")
            self._stock -= qty
            self._version += 1
            return (self._stock, self._version)


inv = OptimisticInventory(5)
s1, v1 = inv.read()
s2, v2 = inv.read()
print(inv.commit_deduct(2, v1))  # (3, 2)
try:
    inv.commit_deduct(2, v2)
except VersionConflictError as err:
    print(err)  # Expected v1, found v2
```

```javascript
// Optimistic Versioned Inventory Store (compare-and-swap commit)
class VersionConflictError extends Error {}

class OptimisticInventory {
    #stock;
    #version = 1;
    constructor(stock) { this.#stock = stock; }
    read() { return { stock: this.#stock, version: this.#version }; }

    commitDeduct(qty, expectedVersion) { // no await inside, so the check and the write are one step
        if (this.#version !== expectedVersion) {
            throw new VersionConflictError(`Expected v${expectedVersion}, found v${this.#version}`);
        }
        if (this.#stock < qty) throw new Error("Out of stock");
        this.#stock -= qty;
        this.#version += 1;
        return this.read();
    }
}

const inv = new OptimisticInventory(5);
const a = inv.read(), b = inv.read();
console.log(inv.commitDeduct(2, a.version));  // { stock: 3, version: 2 }
try {
    inv.commitDeduct(2, b.version);
} catch (err) {
    console.log(err.message);  // Expected v1, found v2
}
```

- **Strength — High concurrency without holding locks across think-time or I/O.**
- **Weakness — Under extreme hot-key contention, OCC causes retry storms.** Fall back to pessimistic queuing or per-key locks when conflict rates exceed ~20–30%.

### Questions

1. Idempotent Payment Processor with an Atomic Balance Check **Idempotency Key + One Critical Section**

```text
Design a PaymentService supporting charge(idem_key, account_id, amount_cents).
Guarantees: (1) retrying the exact same idem_key returns the original receipt without double-charging,
(2) reusing idem_key with a different amount raises a conflict error,
(3) concurrent balance updates never lose an update.
Compare (1) non-idempotent charging vs (2) saving the key and the new balance in one critical section.
```

#### 1. Non-Idempotent Charge (Double-Charge Bug) **Unsafe on Retries**

When a client retries after a network timeout, the balance is debited a second time because the service has no memory of the prior request key.

```python
# Approach 1: Non-idempotent debit - network retry charges the user twice!
class NaiveBilling:
    def __init__(self, balances):
        self.balances = dict(balances)
        self.seq = 0

    def charge(self, acct, cents):
        self.balances[acct] -= cents
        self.seq += 1
        return f"TX-{self.seq}"


b = NaiveBilling({"u1": 1000})
print(b.charge("u1", 300), b.charge("u1", 300), b.balances["u1"])  # TX-1 TX-2 400
# Trade-off: Retrying one logical purchase drained 600 instead of 300!
```

```javascript
// Approach 1: Non-idempotent debit - retry charges user twice
const bal = { u1: 1000 };
let seq = 0;
const charge = (acct, cents) => { bal[acct] -= cents; return `TX-${++seq}`; };
console.log(charge("u1", 300), charge("u1", 300), bal.u1);  // TX-1 TX-2 400
// Trade-off: Unsafe across any network timeout or client retry.
```

#### 2. Idempotency-Key Guarded Service with Payload Fingerprinting (Optimal) **Exactly-Once Effect**

Store `(fingerprint, receipt)` keyed by `idem_key` inside the atomic critical section. Identical retries replay the exact saved receipt; conflicting payloads fail loudly.

```python
# Approach 2: Atomic idempotency store + payload mismatch detection
import threading


class IdempotentBillingService:
    def __init__(self, balances):
        self._lock = threading.Lock()
        self._balances = dict(balances)
        self._idem = {}  # idem_key -> (fingerprint, receipt)
        self._seq = 0

    def charge(self, idem_key, acct, cents):
        if cents <= 0:
            raise ValueError("cents must be positive")
        fingerprint = (acct, cents)
        with self._lock:
            if idem_key in self._idem:
                saved_fp, saved_receipt = self._idem[idem_key]
                if saved_fp != fingerprint:
                    raise ValueError(f"Idempotency key {idem_key} reused with different payload")
                return saved_receipt
            if self._balances.get(acct, 0) < cents:
                raise ValueError("Insufficient funds")
            self._balances[acct] -= cents
            self._seq += 1
            receipt = {"tx_id": f"TX-{self._seq}", "acct": acct, "cents": cents, "balance": self._balances[acct]}
            self._idem[idem_key] = (fingerprint, receipt)
            return receipt


svc = IdempotentBillingService({"u1": 1000})
r1 = svc.charge("K-42", "u1", 300)
r2 = svc.charge("K-42", "u1", 300)  # retry!
print(r1["tx_id"], r2["tx_id"], r2["balance"])  # TX-1 TX-1 700
try:
    svc.charge("K-42", "u1", 500)
except ValueError as err:
    print(err)  # Idempotency key K-42 reused with different payload
# Trade-off: Safe retries with zero double-charging and strict misuse detection.
```

```javascript
// Approach 2: Idempotency-key store + payload fingerprint verification
class IdempotentBillingService {
    constructor(balances) {
        this.balances = { ...balances };
        this.idem = new Map();
        this.seq = 0;
    }

    charge(idemKey, acct, cents) {
        if (cents <= 0) throw new Error("cents must be positive");
        const fp = `${acct}:${cents}`;
        if (this.idem.has(idemKey)) {
            const { fp: savedFp, receipt } = this.idem.get(idemKey);
            if (savedFp !== fp) throw new Error(`Idempotency key ${idemKey} reused with different payload`);
            return receipt;
        }
        if ((this.balances[acct] ?? 0) < cents) throw new Error("Insufficient funds");
        this.balances[acct] -= cents;
        const receipt = { txId: `TX-${++this.seq}`, acct, cents, balance: this.balances[acct] };
        this.idem.set(idemKey, { fp, receipt });
        return receipt;
    }
}

const svc = new IdempotentBillingService({ u1: 1000 });
const r1 = svc.charge("K-42", "u1", 300);
const r2 = svc.charge("K-42", "u1", 300);
console.log(r1.txId, r2.txId, r2.balance);  // TX-1 TX-1 700
try {
    svc.charge("K-42", "u1", 500);
} catch (err) {
    console.log(err.message);  // Idempotency key K-42 reused with different payload
}
// Trade-off: Retries return the exact prior receipt; mismatched reuse fails fast.
```

> **Interactive animation:** `q-idempotent-charge`

2. Two Editors Save the Same Page **Optimistic Retry Loop**

```text
save(page_id, change) must never lose an update. Use a version number instead of holding a lock.
Retry when someone else saved first, but give up after a few tries.
```

#### Answer: Read, compute, compare-and-swap, repeat **Retry Only the Pure Part**

Put the change in a **function**, not in a finished value. After a conflict you must recompute from the *new* text. Saving your old result again would wipe out the other person's work.

```python
class Conflict(Exception):
    pass


class PageStore:
    def __init__(self):
        self._pages = {}  # page_id -> (version, text)

    def read(self, page_id):
        return self._pages.get(page_id, (0, ""))

    def write(self, page_id, text, expected_version):  # one atomic step in a real store
        version, _ = self.read(page_id)
        if version != expected_version:
            raise Conflict(f"expected v{expected_version}, found v{version}")
        self._pages[page_id] = (version + 1, text)


def save(store, page_id, change, tries=3, before_write=lambda: None):
    for attempt in range(1, tries + 1):
        version, text = store.read(page_id)
        new_text = change(text)  # recomputed on every try
        before_write()
        try:
            store.write(page_id, new_text, version)
            return attempt
        except Conflict:
            if attempt == tries:
                raise


store = PageStore()
save(store, "home", lambda text: text + "Hello.")
rival = iter([lambda: save(store, "home", lambda text: text + " Ben was here.")])
attempts = save(store, "home", lambda text: text + " Ana was here.", before_write=lambda: next(rival, lambda: None)())
print(attempts, store.read("home"))  # 2 (3, 'Hello. Ben was here. Ana was here.')
```

```javascript
class PageStore {
    #pages = new Map(); // pageId -> { version, text }
    async read(id) { return this.#pages.get(id) ?? { version: 0, text: "" }; }
    async write(id, text, expectedVersion) {
        const { version } = this.#pages.get(id) ?? { version: 0 };
        if (version !== expectedVersion) return false; // someone saved first
        this.#pages.set(id, { version: version + 1, text });
        return true;
    }
}

async function save(store, id, change, tries = 5) {
    for (let attempt = 1; attempt <= tries; attempt++) {
        const { version, text } = await store.read(id);
        if (await store.write(id, change(text), version)) return attempt; // recomputed on every try
    }
    throw new Error(`gave up after ${tries} conflicts`);
}

const store = new PageStore();
(async () => {
    await save(store, "home", (text) => `${text}Hello.`);
    const tries = await Promise.all(["Ana", "Ben", "Cy"].map((name) => save(store, "home", (t) => `${t} ${name}.`)));
    console.log(tries, await store.read("home"));  // [ 1, 2, 3 ] { version: 4, text: 'Hello. Ana. Ben. Cy.' }
})();
```

Keep emails and payments out of the retried function, because it may run several times. For a hot record, wait a short random time between tries.

3. The Retry That Arrives While the First Request Is Still Running **Idempotency Has Three States**

```text
A client sends "pay" with key K1 and hits its timeout. It retries at once, while the server is
still talking to the bank. The key has no saved result yet, so the server charges again. Fix it.
```

#### Answer: Record IN PROGRESS before the slow call **Claim · Work · Save**

Checking for a *finished* result is not enough. The key must be claimed in the same step that checks it. A second request then finds "in progress". It can either wait for the same result (easy inside one process) or get `409 Conflict` with "try again soon" (usual across servers).

```python
import threading


class IdempotentRunner:
    """Runs work once per key. Callers that arrive during the run get the same outcome."""

    def __init__(self):
        self._lock = threading.Lock()
        self._slots = {}  # key -> {"done": Event, "result": ...}

    def run(self, key, work):
        with self._lock:
            slot = self._slots.get(key)
            owner = slot is None
            if owner:
                slot = self._slots[key] = {"done": threading.Event(), "result": None}
        if not owner:
            slot["done"].wait()
            return slot["result"]
        try:
            slot["result"] = work()  # slow, so never under the lock
            return slot["result"]
        except Exception:
            with self._lock:
                del self._slots[key]  # failed: a later retry may try again
            raise
        finally:
            slot["done"].set()


charges, runner, results = [], IdempotentRunner(), []
bank_is_slow = threading.Event()


def charge():
    bank_is_slow.wait()
    charges.append(500)
    return f"TX-{len(charges)}"


threads = [threading.Thread(target=lambda: results.append(runner.run("K1", charge))) for _ in range(3)]
for t in threads: t.start()
bank_is_slow.set()
for t in threads: t.join()
print(results, "charges:", len(charges))  # ['TX-1', 'TX-1', 'TX-1'] charges: 1
```

```javascript
class IdempotentRunner {
    #slots = new Map(); // key -> promise of the result (in progress or finished)

    run(key, work) {
        if (!this.#slots.has(key)) { // no await between the check and the set: one atomic step
            const promise = work();
            this.#slots.set(key, promise);
            promise.catch(() => this.#slots.delete(key)); // failed: a later retry may try again
        }
        return this.#slots.get(key);
    }
}

let charges = 0;
const charge = async () => {
    await new Promise((r) => setTimeout(r, 10)); // the bank is slow
    return `TX-${++charges}`;
};

const runner = new IdempotentRunner();
Promise.all([runner.run("K1", charge), runner.run("K1", charge), runner.run("K1", charge)])
    .then((results) => console.log(results, "charges:", charges));  // [ 'TX-1', 'TX-1', 'TX-1' ] charges: 1
```

1. **Across servers,** the claim is an `INSERT` into a table with a unique key. The one insert that succeeds does the work.
2. **If the owner crashes,** the row says "in progress" forever. Store a start time, and before taking over ask the bank whether the payment went through.
3. **"Failed" is not always failed.** After a timeout from the bank you do not know. Keep the claim and check, instead of charging again.

---

<a id="19-deadlocks-and-backpressure"></a>

## 19. Deadlocks, Livelocks, Starvation, Lock Ordering & Backpressure

### Theory

- **Deadlock Fix** `Canonical Lock Ordering` <!-- great -->
- **Overload Fix** `Bounded Queues + Shedding` <!-- great -->
- **Livelock Fix** `Randomized Backoff` <!-- good -->
- **Never Do** `Unbounded Queue in Production` <!-- bad -->

Even when every individual lock is correct, acquiring **multiple locks** can freeze a service forever (deadlock), spin forever making zero progress (livelock), or let an unbounded queue exhaust RAM under traffic spikes.

1. **Deadlock requires all four Coffman conditions simultaneously:** Mutual Exclusion, Hold-and-Wait, No Preemption, and **Circular Wait** (Thread 1 holds A waiting for B; Thread 2 holds B waiting for A). Break *Circular Wait* and deadlock becomes mathematically impossible!
2. **Canonical (Total) Lock Ordering breaks Circular Wait cleanly.** Whenever an operation locks two or more resources (like transferring money between `acct_a` and `acct_b`, or locking seats `[S5, S2, S9]`), sort them by a unique total key (`min(a.id, b.id)` first, then `max(a.id, b.id)`). Every thread acquires locks in strictly ascending order, so no cycle can ever form.
3. **Timed `try_lock` + randomized backoff** is a secondary defense when dynamic lock graphs cannot be ordered upfront (and breaks **livelock**, where two polite threads keep releasing and retrying in lockstep).
4. **Starvation happens when unfair locks or priorities permanently postpone low-priority work.** Fix with fair FIFO queues or priority aging (boosting wait-time priority gradually).
5. **Backpressure prevents cascading OOM crashes.** Never put an unbounded queue between producers and consumers! Use a **bounded queue** with an explicit overload policy:
   - **Block producer** (natural backpressure in pipelines),
   - **Fail fast / Load shed** (`QueueFullError` → HTTP `429`/`503` so callers back off), or
   - **Drop oldest / Drop newest** (for telemetry/metrics where freshness beats completeness).

#### Breaking Circular Wait & Applying Backpressure

```text
Deadlock (Arbitrary Order):
  T1: transfer(A -> B) locks A, waits for B ──┐
  T2: transfer(B -> A) locks B, waits for A ◄─┘ (CYCLE -> FROZEN FOREVER)

Deadlock-Free (Canonical Order A < B):
  T1: transfer(A -> B) locks A, then locks B ──► commits, releases B, A
  T2: transfer(B -> A) locks A (waits for T1), then locks B ──► commits!
```

> **Analogy** 🎬
>
> **Picture it — single-lane bridge rules & nightclub capacity**
>
> Total lock ordering is a one-way traffic rule ("always cross from North to South"): two cars can never meet nose-to-nose in the middle. Backpressure is a bouncer holding a clicker at the door: refusing entry when full keeps everyone inside safe instead of collapsing the floor.

> **Interactive animation:** `lld-deadlock-ordering`

#### When to Use It & How to Approach Problems with It

1. **Audit every method that acquires 2+ locks** (wallet transfers, multi-seat bookings, graph edge updates): sort resource IDs first and deduplicate before locking!
2. **Audit every in-memory queue or buffer in your LLD:** always specify `max_size` and state what happens when full (`REJECT`, `BLOCK`, or `DROP_OLDEST`).

```python
# Canonical lock ordering for deadlock-free multi-account transfers
import threading


class Account:
    def __init__(self, acct_id, balance):
        self.acct_id = acct_id
        self.balance = balance
        self.lock = threading.Lock()


def safe_transfer(src, dst, amount):
    if src.acct_id == dst.acct_id:
        return True
    first, second = (src, dst) if src.acct_id < dst.acct_id else (dst, src)
    with first.lock:
        with second.lock:
            if src.balance < amount:
                return False
            src.balance -= amount
            dst.balance += amount
            return True


a, b = Account("A", 500), Account("B", 500)
t1 = threading.Thread(target=lambda: [safe_transfer(a, b, 10) for _ in range(25)])
t2 = threading.Thread(target=lambda: [safe_transfer(b, a, 10) for _ in range(25)])
t1.start(); t2.start(); t1.join(); t2.join()
print(a.balance, b.balance, a.balance + b.balance)  # 500 500 1000
```

```javascript
// Async locks can deadlock too: each await gives another task a chance to run
class AsyncLock {
    #tail = Promise.resolve();
    async run(fn) {
        const previous = this.#tail;
        let release;
        this.#tail = new Promise((resolve) => { release = resolve; });
        await previous;
        try { return await fn(); } finally { release(); }
    }
}

const account = (id, balance) => ({ id, balance, lock: new AsyncLock() });

async function safeTransfer(src, dst, amount) {
    if (src === dst) return true;
    const [first, second] = src.id < dst.id ? [src, dst] : [dst, src]; // one global order
    return first.lock.run(() => second.lock.run(async () => {
        if (src.balance < amount) return false;
        await null; // stands in for a real database call
        src.balance -= amount;
        dst.balance += amount;
        return true;
    }));
}

const a = account("A", 500), b = account("B", 500);
const jobs = Array.from({ length: 50 }, (_, i) => (i % 2 ? safeTransfer(a, b, 10) : safeTransfer(b, a, 10)));
Promise.all(jobs).then(() => console.log(a.balance, b.balance, a.balance + b.balance));  // 500 500 1000
```

- **Strength — Zero deadlock with zero global serialization bottleneck.** Transfers on `(A, B)` and `(C, D)` run completely in parallel!
- **Weakness — Requires a strict, immutable ordering key** (e.g., `account_id` or `seat_id`).

> **Warning**
>
> Watch out for **hidden nested locks via callbacks**! If `Order.confirm()` holds `self._lock` and calls `listener.on_order_confirmed()`, and that listener calls back into `Order` or locks another service, you have an invisible deadlock waiting to happen. Always invoke callbacks/observers **after releasing locks** (open calls — Goetz).

### Questions

1. Multi-Seat Atomic Lock Acquisition with Backpressure & Load Shedding **Canonical Ordering + Bounded Admission**

```text
Scenario: A booking engine lets users atomically lock a set of seats (e.g., ["B2", "A1"])
while capping concurrent in-flight checkout admissions to `max_inflight` (load shedding).
Compare (1) unsorted lock acquisition with unbounded admission vs (2) canonical sorted
multi-lock acquisition + bounded semaphore load-shedding.
```

#### 1. Unsorted Multi-Lock Acquisition (Deadlock Risk) **Circular Wait Possible**

Locking seats in caller-supplied order (`["A1", "B2"]` vs `["B2", "A1"]`) lets two concurrent buyers each hold one seat and wait forever for the other.

```python
# Approach 1: Showing the lock order conflict when callers pass seats in different orders
def acquire_order_unsorted(req_seats):
    return list(req_seats)


u1_order = acquire_order_unsorted(["A1", "B2"])
u2_order = acquire_order_unsorted(["B2", "A1"])
# Conflict: u1 acquires A1 then waits for B2; u2 acquires B2 then waits for A1!
print(u1_order, "vs", u2_order, "cycle=", u1_order[0] == u2_order[1] and u2_order[0] == u1_order[1])  # ['A1', 'B2'] vs ['B2', 'A1'] cycle= True
# Trade-off: Unsorted acquisition can deadlock whenever two overlapping multi-seat requests interleave.
```

```javascript
// Approach 1: Unsorted multi-seat lock order creates a circular wait cycle
const u1 = ["A1", "B2"];
const u2 = ["B2", "A1"];
console.log(u1.join(">"), "vs", u2.join(">"), "cycle=", u1[0] === u2[1] && u2[0] === u1[1]);  // A1>B2 vs B2>A1 cycle= true
// Trade-off: Opposite acquisition orders can deadlock as soon as two buyers interleave.
```

#### 2. Canonical Sorted Multi-Lock + Bounded Admission Shedding (Optimal) **Deadlock-Free · Overload-Safe**

Deduplicate and sort seat IDs into canonical order before acquiring locks, and guard entry with a non-blocking semaphore so excess traffic fails fast (`OVERLOADED`) instead of piling up unbounded threads.

```python
# Approach 2: Canonical sorted multi-seat locking + non-blocking load-shedding admission
import threading


class SeatLockManager:
    def __init__(self, seat_ids, max_inflight=2):
        self._locks = {s: threading.Lock() for s in seat_ids}
        self._held_by = {}
        self._admission = threading.BoundedSemaphore(max_inflight)

    def try_hold_group(self, user_id, seat_ids):
        if not self._admission.acquire(blocking=False):
            return (False, "OVERLOADED")
        ordered = sorted(set(seat_ids))  # Canonical order eliminates circular wait
        acquired = []
        try:
            for sid in ordered:
                self._locks[sid].acquire()
                acquired.append(self._locks[sid])
            if any(sid in self._held_by for sid in ordered):
                return (False, "SEAT_CONFLICT")
            for sid in ordered:
                self._held_by[sid] = user_id
            return (True, ordered)
        finally:
            for lk in reversed(acquired):
                lk.release()
            self._admission.release()


mgr = SeatLockManager(["A1", "A2", "B1", "B2"], max_inflight=2)
print(mgr.try_hold_group("Alice", ["B2", "A1"]))  # (True, ['A1', 'B2'])
print(mgr.try_hold_group("Bob", ["A1", "A2"]))    # (False, 'SEAT_CONFLICT')
print(mgr.try_hold_group("Carol", ["B1", "A2"]))  # (True, ['A2', 'B1'])
# Trade-off: Deadlock-free atomic multi-seat holds + fail-fast load shedding under spikes.
```

```javascript
// Approach 2: Canonical sorted seat locking + bounded concurrency admission gate
class SeatLockManager {
    constructor(seatIds, maxInflight = 2) {
        this.valid = new Set(seatIds);
        this.heldBy = new Map();
        this.maxInflight = maxInflight;
        this.inflight = 0;
    }

    tryHoldGroup(userId, seatIds) {
        if (this.inflight >= this.maxInflight) return [false, "OVERLOADED"];
        this.inflight++;
        try {
            const ordered = [...new Set(seatIds)].sort(); // canonical lock order
            if (ordered.some((s) => !this.valid.has(s) || this.heldBy.has(s))) {
                return [false, "SEAT_CONFLICT"];
            }
            for (const s of ordered) this.heldBy.set(s, userId);
            return [true, ordered];
        } finally {
            this.inflight--;
        }
    }
}

const mgr = new SeatLockManager(["A1", "A2", "B1", "B2"], 2);
console.log(JSON.stringify(mgr.tryHoldGroup("Alice", ["B2", "A1"])));  // [true,["A1","B2"]]
console.log(JSON.stringify(mgr.tryHoldGroup("Bob", ["A1", "A2"])));    // [false,"SEAT_CONFLICT"]
console.log(JSON.stringify(mgr.tryHoldGroup("Carol", ["B1", "A2"])));  // [true,["A2","B1"]]
// Trade-off: Canonical ordering prevents deadlocks; admission cap protects against overload.
```

> **Interactive animation:** `q-seat-canonical-lock`

2. Find the Deadlock from a Lock Report **Wait-For Graph**

```text
A stuck server prints who holds what and who waits for what:
  T1 holds A, waits for B     T2 holds B, waits for C     T3 holds C, waits for A     T4 waits for A
Which threads are deadlocked, and which are just waiting?
```

#### Answer: Draw "waits for" arrows and look for a cycle **O(Threads)**

Turn locks into arrows between threads: T1 → T2 means "T1 waits for a lock that T2 holds". Each thread waits for at most one lock, so just follow the arrows. If you come back to where you started, those threads are deadlocked.

```python
def find_deadlock(holds, waits):  # holds: lock -> thread, waits: thread -> lock
    for start in sorted(waits):
        path, t = [], start
        while t is not None and t not in path:
            path.append(t)
            t = holds.get(waits.get(t))  # the thread that t is waiting for
        if t == start:
            return path
    return None


holds = {"A": "T1", "B": "T2", "C": "T3"}
waits = {"T1": "B", "T2": "C", "T3": "A", "T4": "A"}
print(find_deadlock(holds, waits))                       # ['T1', 'T2', 'T3']
print(find_deadlock({"A": "T1", "B": "T2"}, {"T1": "B"}))  # None
```

```javascript
function findDeadlock(holds, waits) { // holds: lock -> thread, waits: thread -> lock
    for (const start of Object.keys(waits).sort()) {
        const path = [];
        let t = start;
        while (t !== undefined && !path.includes(t)) {
            path.push(t);
            t = holds[waits[t]]; // the thread that t is waiting for
        }
        if (t === start) return path;
    }
    return null;
}

const holds = { A: "T1", B: "T2", C: "T3" };
const waits = { T1: "B", T2: "C", T3: "A", T4: "A" };
console.log(findDeadlock(holds, waits));                             // [ 'T1', 'T2', 'T3' ]
console.log(findDeadlock({ A: "T1", B: "T2" }, { T1: "B" }));  // null
```

T4 is only waiting, but it will wait forever because T1 never finishes. Databases run this same check, pick one transaction as the *victim* and roll it back. That is why database code must be ready to retry a transaction after a "deadlock detected" error. In your own code, prevention by lock ordering is simpler than detection.

3. The Queue Is Full: Block, Reject or Drop? **Choosing an Overload Policy**

```text
A producer is faster than its consumer. Build a bounded buffer with a policy you can swap, then
choose a policy for: payment requests, a live temperature feed, and a log-file import job.
```

#### Answer: Decide what may be lost and who may wait **3 Policies**

1. **Payment requests: reject.** The caller is waiting and can retry later. Losing one silently is not acceptable, and a long queue only means that they time out anyway.
2. **Live temperature feed: drop the oldest.** Only the newest reading matters.
3. **Log-file import: block the producer.** Nobody is waiting, and nothing may be lost. The file will still be there in a second.

```python
from collections import deque


class BoundedBuffer:
    def __init__(self, size, when_full):
        self._items, self._size, self._when_full = deque(), size, when_full
        self.dropped = 0

    def offer(self, item):
        if len(self._items) == self._size:
            if self._when_full == "reject":
                return False
            self._items.popleft()  # "drop_oldest"
            self.dropped += 1
        self._items.append(item)
        return True

    def drain(self):
        out = list(self._items)
        self._items.clear()
        return out


payments, temps = BoundedBuffer(2, "reject"), BoundedBuffer(2, "drop_oldest")
print([payments.offer(p) for p in ("p1", "p2", "p3")], payments.drain())  # [True, True, False] ['p1', 'p2']
print([temps.offer(t) for t in (20.1, 20.4, 20.9)], temps.drain(), temps.dropped)  # [True, True, True] [20.4, 20.9] 1
```

```javascript
// "Block" in async code: offer() returns a promise that resolves once there is room
class BlockingBuffer {
    #items = [];
    #waiting = [];
    constructor(size) { this.size = size; }

    offer(item) {
        if (this.#items.length < this.size) { this.#items.push(item); return Promise.resolve(); }
        return new Promise((resolve) => this.#waiting.push({ item, resolve }));
    }
    take() {
        const item = this.#items.shift();
        const next = this.#waiting.shift();
        if (next) { this.#items.push(next.item); next.resolve(); } // room again: let one producer go on
        return item;
    }
}

(async () => {
    const buffer = new BlockingBuffer(2), log = [];
    const producer = (async () => {
        for (const line of ["l1", "l2", "l3"]) { await buffer.offer(line); log.push(`stored ${line}`); }
    })();
    await new Promise((r) => setTimeout(r));
    log.push(`took ${buffer.take()}`);
    await producer;
    console.log(log);  // [ 'stored l1', 'stored l2', 'took l1', 'stored l3' ]
})();
```

Whatever you choose, **count** it. A dropped or rejected item that nobody counts looks exactly like a system that works.

---

<a id="20-events-and-resilience"></a>

## 20. Domain Events, Pub/Sub Decoupling & Resilience Primitives

### Theory

- **Decoupling** `Domain Events` <!-- great -->
- **Transient Faults** `Retry + Exp Backoff + Jitter` <!-- great -->
- **Cascading Faults** `Circuit Breaker FSM` <!-- great -->
- **Blast Radius** `Timeouts + Bulkheads` <!-- good -->

When `Order.confirm()` finishes, five downstream subsystems care: email receipts, loyalty points, analytics, warehouse picking, and fraud scoring. Calling all five synchronously inside `OrderService` turns one flaky email server into a checkout outage. **Domain Events** decouple secondary side effects, while **Resilience Primitives** (Timeouts, Retries with Jitter, Circuit Breakers, Bulkheads) protect outbound ports from cascading failures.

1. **Domain Events (DDD) record facts that already happened** (past-tense immutable records like `OrderConfirmed(order_id, total_cents, occurred_at)`). The Aggregate appends events internally; the Imperative Shell dispatches them **after** persisting the state change and releasing locks (open calls).
2. **Handler isolation:** One failing subscriber (e.g., analytics throwing an exception) must never roll back the core domain commit or prevent other subscribers from running. Wrap each listener call with error isolation / dead-letter capture.
3. **Retry with Exponential Backoff + Jitter — for transient, idempotent faults only.** Never retry non-idempotent writes without an idempotency key, and never retry `400 Bad Request` validation errors. Adding randomized **jitter** prevents synchronized "thundering herd" retry waves.
4. **Circuit Breaker State Machine — stop hammering an already-dead dependency:**
   - `CLOSED`: requests flow normally; tracks consecutive failures (or sliding failure rate).
   - `OPEN`: once failures cross `failure_threshold`, short-circuit calls *immediately* (`CircuitOpenError`) for `cooldown_sec` — freeing threads and letting the downstream recover.
   - `HALF_OPEN`: after `cooldown_sec`, let `1` probe call through; success resets to `CLOSED`, failure trips straight back to `OPEN`.
5. **Timeouts & Bulkheads:** Every outbound port call needs a strict timeout; separate semaphore pools (Bulkheads) ensure slow recommendation calls cannot consume all threads needed by checkout.

#### Circuit Breaker Finite State Machine

```text
  [CLOSED] ──(failures >= threshold)──► [OPEN] (fail fast, 0 downstream load)
     ▲                                     │
     │ probe succeeds                      │ (now >= opened_at + cooldown)
     │                                     ▼
     └─────────────────────────────── [HALF_OPEN] ──(probe fails)──► [OPEN]
```

> **Analogy** 🎬
>
> **Picture it — a household electrical breaker panel**
>
> When a toaster shorts out, the kitchen circuit breaker trips (`OPEN`) so the wire doesn't melt and burn down the house. Your bedroom lights stay on (Bulkhead). After you unplug the broken toaster, flipping the breaker back tests if the circuit is healthy (`HALF_OPEN` → `CLOSED`).

> **Interactive animation:** `lld-circuit-breaker-fsm`

#### Outbox and Saga: Keeping Two Systems in Step

1. **The problem:** you cannot save to your database *and* send a message in one transaction. A crash between the two leaves them out of step.
2. **Transactional outbox:** save the event in your own database together with the change. A relay sends it later. It may arrive twice, so receivers ignore IDs they have already seen (Question 3).
3. **Saga:** a business action across several services becomes a row of local steps. Each step has a **compensation** that makes up for it: reserve seat ↔ release seat, charge card ↔ refund card.
4. **Order the steps by risk.** Put the step that cannot be undone, such as handing over cash, at the very end.

#### When to Use It & How to Approach Problems with It

1. **Keep resilience policies as Decorators around outbound Ports** — never pollute domain logic with retry loops or sleep timers. The usual order, from the outside in, is `Retry(CircuitBreaker(Timeout(StripeGateway)))`: every attempt is counted by the breaker, and the retry must give up at once on `CircuitOpenError`.
2. **Always inject a `Clock`** into Circuit Breakers and Backoff calculators so cooldown transitions test in milliseconds.

```python
# In-process Domain Event Bus with isolated subscriber failures
class EventBus:
    def __init__(self):
        self._subs = {}

    def subscribe(self, event_type, handler):
        self._subs.setdefault(event_type, []).append(handler)

    def publish(self, event_type, payload):
        errors = []
        for h in self._subs.get(event_type, ()):
            try:
                h(payload)
            except Exception as err:
                errors.append((h.__name__, str(err)))
        return errors


log = []
bus = EventBus()
def send_email(p): log.append(f"email:{p['id']}")
def flaky_analytics(p): raise RuntimeError("timeout")
def award_points(p): log.append(f"pts:{p['id']}")
bus.subscribe("OrderConfirmed", send_email)
bus.subscribe("OrderConfirmed", flaky_analytics)
bus.subscribe("OrderConfirmed", award_points)
errs = bus.publish("OrderConfirmed", {"id": "O-7"})
print(log, errs)  # ['email:O-7', 'pts:O-7'] [('flaky_analytics', 'timeout')]
```

```javascript
// In-process Domain Event Bus with isolated subscriber failures
class EventBus {
    #subs = new Map();
    subscribe(type, handler) {
        if (!this.#subs.has(type)) this.#subs.set(type, []);
        this.#subs.get(type).push(handler);
    }
    publish(type, payload) {
        const errors = [];
        for (const handler of this.#subs.get(type) ?? []) {
            try { handler(payload); } catch (err) { errors.push(`${handler.name}: ${err.message}`); }
        }
        return errors;
    }
}

const log = [];
const bus = new EventBus();
bus.subscribe("OrderConfirmed", function sendEmail(e) { log.push(`email:${e.id}`); });
bus.subscribe("OrderConfirmed", function flakyAnalytics() { throw new Error("timeout"); });
bus.subscribe("OrderConfirmed", function awardPoints(e) { log.push(`pts:${e.id}`); });
const errs = bus.publish("OrderConfirmed", { id: "O-7" });
console.log(log, errs);  // [ 'email:O-7', 'pts:O-7' ] [ 'flakyAnalytics: timeout' ]
```

- **Strength — Isolates blast radius and keeps core aggregates clean and fast.**
- **Weakness — Eventual consistency across subscribers.** For critical cross-service events (like payment → shipping), production systems pair domain events with a transactional outbox table.

### Questions

1. Implementing a Clock-Injected Circuit Breaker Decorator **FSM + Resilience Decorator**

```text
Build a CircuitBreaker(fn, failure_threshold, cooldown_sec, clock) protecting an unreliable
downstream payment port. Transitions: CLOSED -> OPEN on threshold failures -> HALF_OPEN after
cooldown -> CLOSED on probe success (or OPEN on probe failure).
Compare (1) naive blind retries against (2) Circuit Breaker Decorator with injected clock.
```

#### 1. Naive Unbounded Retry Loop (Amplifies Outage) **Cascading Load**

Blindly retrying a down dependency multiplies traffic by 3–5× right when the downstream is struggling to recover.

```python
# Approach 1: Blind retries hit an already-failing service repeatedly with every request
calls = 0
def flaky_port():
    global calls
    calls += 1
    raise RuntimeError("503 down")


def call_with_blind_retry(fn, retries=3):
    for _ in range(retries):
        try:
            return fn()
        except RuntimeError:
            pass
    return "FAILED"


print(call_with_blind_retry(flaky_port), call_with_blind_retry(flaky_port), "total_calls=", calls)  # FAILED FAILED total_calls= 6
# Trade-off: 2 incoming requests sent 6 doomed calls to a dead downstream service!
```

```javascript
// Approach 1: Blind retries multiply traffic on a failing downstream
let calls = 0;
const flakyPort = () => { calls++; throw new Error("503 down"); };
function blindRetry(fn, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try { return fn(); } catch {}
    }
    return "FAILED";
}
console.log(blindRetry(flakyPort), blindRetry(flakyPort), "total_calls=", calls);  // FAILED FAILED total_calls= 6
// Trade-off: Amplifies outage load instead of failing fast.
```

#### 2. Clock-Injected Circuit Breaker Decorator (Optimal) **Fail-Fast · Self-Healing**

Trips to `OPEN` after `failure_threshold` failures, fails fast with zero downstream calls during cooldown, then probes once in `HALF_OPEN` to recover cleanly.

```python
# Approach 2: Explicit Circuit Breaker FSM Decorator with injected clock
class CircuitOpenError(Exception):
    pass


class CircuitBreaker:
    def __init__(self, failure_threshold, cooldown_sec, clock):
        self._threshold = failure_threshold
        self._cooldown = cooldown_sec
        self._clock = clock
        self.state = "CLOSED"
        self._failures = 0
        self._opened_at = 0

    def call(self, fn):
        if self.state == "OPEN":
            if self._clock() - self._opened_at >= self._cooldown:
                self.state = "HALF_OPEN"
            else:
                raise CircuitOpenError("Circuit is OPEN")
        try:
            res = fn()
        except Exception:
            self._failures += 1
            if self.state == "HALF_OPEN" or self._failures >= self._threshold:
                self.state = "OPEN"
                self._opened_at = self._clock()
            raise
        self._failures = 0
        self.state = "CLOSED"
        return res


now = [0]
cb = CircuitBreaker(failure_threshold=2, cooldown_sec=30, clock=lambda: now[0])
def fail(): raise RuntimeError("503")
def ok(): return "200 OK"

for _ in range(2):
    try: cb.call(fail)
    except RuntimeError: pass
print("after 2 fails:", cb.state)  # after 2 fails: OPEN
try: cb.call(ok)
except CircuitOpenError as e: print("during cooldown:", e)  # during cooldown: Circuit is OPEN
now[0] = 35
print("after cooldown:", cb.call(ok), cb.state)  # after cooldown: 200 OK CLOSED
# Trade-off: Protects downstream during an outage and heals by itself once the cooldown passes.
# In production: guard the state with a lock, let only one probe through, and count only
# dependency faults (timeouts, 5xx), not the caller's own 4xx errors.
```

```javascript
// Approach 2: Explicit Circuit Breaker FSM Decorator with injected clock
class CircuitBreaker {
    constructor(threshold, cooldownSec, clock) {
        this.threshold = threshold;
        this.cooldown = cooldownSec;
        this.clock = clock;
        this.state = "CLOSED";
        this.failures = 0;
        this.openedAt = 0;
    }

    call(fn) {
        if (this.state === "OPEN") {
            if (this.clock() - this.openedAt >= this.cooldown) {
                this.state = "HALF_OPEN";
            } else {
                throw new Error("Circuit is OPEN");
            }
        }
        try {
            const res = fn();
            this.failures = 0;
            this.state = "CLOSED";
            return res;
        } catch (err) {
            this.failures++;
            if (this.state === "HALF_OPEN" || this.failures >= this.threshold) {
                this.state = "OPEN";
                this.openedAt = this.clock();
            }
            throw err;
        }
    }
}

let now = 0;
const cb = new CircuitBreaker(2, 30, () => now);
const fail = () => { throw new Error("503"); };
const ok = () => "200 OK";

for (let i = 0; i < 2; i++) { try { cb.call(fail); } catch {} }
console.log("after 2 fails:", cb.state);  // after 2 fails: OPEN
try { cb.call(ok); } catch (e) { console.log("during cooldown:", e.message); }  // during cooldown: Circuit is OPEN
now = 35;
console.log("after cooldown:", cb.call(ok), cb.state);  // after cooldown: 200 OK CLOSED
// Trade-off: Zero wasted downstream calls while OPEN; deterministic recovery test via clock.
// For an async port, make call() async and write `await fn()`, or rejected promises will never be counted.
```

> **Interactive animation:** `q-circuit-breaker-flow`

2. Retry with Backoff and Jitter **Three Decisions in One Helper**

```text
Write retry(fn) for calls to another service. Decide: which errors are worth another try, how long
to wait between tries, and when to stop. 1,000 clients may fail at the same moment.
```

#### Answer: Doubling limit, random wait inside it, few tries **Full Jitter**

1. **Which errors?** Timeouts, 429 and 5xx. Never 400 or 404, because the same request will fail the same way.
2. **How long?** Double an upper limit each time (100, 200, 400 ms) up to a cap, then wait a **random** time between 0 and that limit. Without randomness all 1,000 clients come back at the same instant and knock the service over again.
3. **When to stop?** After a few tries, or when the caller's own deadline has passed.

```python
class ServiceError(Exception):
    def __init__(self, status):
        super().__init__(f"HTTP {status}")
        self.status = status


def retry(fn, sleep, rand, tries=4, base_ms=100, cap_ms=1000):
    for attempt in range(tries):
        try:
            return fn()
        except ServiceError as err:
            worth_it = err.status == 429 or err.status >= 500
            if not worth_it or attempt == tries - 1:
                raise
            limit = min(cap_ms, base_ms * 2 ** attempt)
            sleep(round(rand() * limit))  # "full jitter": anywhere from 0 to the limit


def scripted(*outcomes):
    steps = iter(outcomes)

    def fn():
        step = next(steps)
        if isinstance(step, int):
            raise ServiceError(step)
        return step
    return fn


waits = []
print(retry(scripted(503, 503, "ok"), waits.append, rand=lambda: 0.5), waits)  # ok [50, 100]
try:
    retry(scripted(404, "never reached"), waits.append, rand=lambda: 0.5)
except ServiceError as err:
    print(err, waits)  # HTTP 404 [50, 100]
```

```javascript
class ServiceError extends Error {
    constructor(status) { super(`HTTP ${status}`); this.status = status; }
}

async function retry(fn, { sleep, rand = Math.random, tries = 4, baseMs = 100, capMs = 1000 }) {
    for (let attempt = 0; ; attempt++) {
        try {
            return await fn();
        } catch (err) {
            const worthIt = err.status === 429 || err.status >= 500;
            if (!worthIt || attempt === tries - 1) throw err;
            const limit = Math.min(capMs, baseMs * 2 ** attempt);
            await sleep(Math.round(rand() * limit)); // "full jitter": anywhere from 0 to the limit
        }
    }
}

const scripted = (...steps) => async () => {
    const step = steps.shift();
    if (typeof step === "number") throw new ServiceError(step);
    return step;
};

(async () => {
    const waits = [];
    const options = { sleep: async (ms) => { waits.push(ms); }, rand: () => 0.5 };
    console.log(await retry(scripted(503, 503, "ok"), options), waits);  // ok [ 50, 100 ]
    await retry(scripted(404, "never reached"), options).catch((err) => console.log(err.message, waits));  // HTTP 404 [ 50, 100 ]
})();
```

Retry in **one** layer only. If three layers each try 4 times, one click can become 64 calls. And if the server sends `Retry-After`, wait at least that long.

3. The Order Was Saved but the Email Never Went Out **Transactional Outbox**

```text
place_order saves an order, then publishes OrderPlaced. The process crashes between the two steps,
so the warehouse never hears about the order. Swapping the steps announces orders that were never
saved. Fix it without a distributed transaction.
```

#### Answer: Save the event in the same transaction, send it later **At-Least-Once Delivery**

Write the event to an `outbox` table in the **same** database transaction as the order. Now both exist or neither does. A separate relay reads unsent rows, publishes them, and marks them as sent. If the relay crashes after publishing but before marking, the event goes out twice, so receivers must ignore event IDs they have already handled.

```python
class Shop:
    def __init__(self):
        self.orders, self.outbox = {}, []  # imagine two tables in one database

    def place_order(self, order_id):
        event = {"id": f"evt-{order_id}", "type": "OrderPlaced", "order": order_id, "sent": False}
        self.orders[order_id] = "PLACED"  # these two lines share one transaction
        self.outbox.append(event)


def relay(shop, publish, crash_before_mark=False):
    for event in shop.outbox:
        if not event["sent"]:
            publish(event)
            if crash_before_mark:
                return  # simulated crash: published, but not marked
            event["sent"] = True


class Warehouse:
    def __init__(self):
        self.seen, self.packed = set(), []

    def handle(self, event):
        if event["id"] in self.seen:  # the "inbox" check makes duplicates harmless
            return
        self.seen.add(event["id"])
        self.packed.append(event["order"])


shop, warehouse, wire = Shop(), Warehouse(), []


def publish(event):
    wire.append(event["id"])
    warehouse.handle(event)


shop.place_order("O1")
relay(shop, publish, crash_before_mark=True)
relay(shop, publish)  # after the restart
print(wire, warehouse.packed)  # ['evt-O1', 'evt-O1'] ['O1']
```

```javascript
class Shop {
    orders = new Map();
    outbox = []; // imagine two tables in one database
    placeOrder(orderId) {
        this.orders.set(orderId, "PLACED"); // these two lines share one transaction
        this.outbox.push({ id: `evt-${orderId}`, type: "OrderPlaced", order: orderId, sent: false });
    }
}

function relay(shop, publish, { crashBeforeMark = false } = {}) {
    for (const event of shop.outbox.filter((e) => !e.sent)) {
        publish(event);
        if (crashBeforeMark) return; // simulated crash: published, but not marked
        event.sent = true;
    }
}

class Warehouse {
    #seen = new Set();
    packed = [];
    handle(event) {
        if (this.#seen.has(event.id)) return; // the "inbox" check makes duplicates harmless
        this.#seen.add(event.id);
        this.packed.push(event.order);
    }
}

const shop = new Shop(), warehouse = new Warehouse(), wire = [];
const publish = (event) => { wire.push(event.id); warehouse.handle(event); };
shop.placeOrder("O1");
relay(shop, publish, { crashBeforeMark: true });
relay(shop, publish); // after the restart
console.log(wire, warehouse.packed);  // [ 'evt-O1', 'evt-O1' ] [ 'O1' ]
```

> **Interactive animation:** `q-outbox-relay`

<a id="unit-5"></a>

## Unit 5 — Core Infrastructure, Library & Platform LLD

Reusable infrastructure libraries where algorithmic complexity (`O(1)` eviction, `O(log N)` scheduling), clean Strategy seams, and thread safety must work together seamlessly.

---

<a id="21-in-memory-cache"></a>

## 21. In-Memory Cache Engine: LRU, LFU, TTL & Striped Concurrency

### Theory

- **Core Ops** `O(1) get() & put()` <!-- great -->
- **Pluggable Seam** `EvictionPolicy (LRU / LFU)` <!-- great -->
- **Expiry Strategy** `Lazy + Active TTL` <!-- good -->
- **Concurrency** `Striped / Sharded Cache` <!-- great -->

Designing an **In-Memory Cache** tests whether you can combine clean LLD seams (`Storage` + `EvictionPolicy` + `Clock`) with `O(1)` pointer manipulation and high-concurrency sharding.

1. **Decouple the two volatile decisions:**
   - **Storage**: `key -> Entry(value, expires_at)` backed by a hash map.
   - **EvictionPolicy (Strategy)**: tracks access order/frequency and decides *which* key to evict when capacity is reached (`LRU`, `LFU`, `FIFO`).
2. **Why `O(1)` LRU uses Hash Map + Doubly Linked List:**
   - A hash map gives `O(1)` lookup of the list node for any key.
   - A doubly linked list lets you detach a node from anywhere and move it to the head (most-recent) or pop from the tail (least-recent) in `O(1)` without scanning.
3. **Why `O(1)` LFU uses `freq -> DoublyLinkedList` + `min_freq`:**
   - Keep a map from integer frequency `f` to an ordered list of keys with frequency `f`, plus an integer `min_freq`.
   - On `get(k)`: increment `k`'s frequency from `f` to `f+1`, move `k` to bucket `f+1`, and if bucket `f` becomes empty and `f == min_freq`, increment `min_freq`. Eviction simply pops the oldest key from `buckets[min_freq]` in `O(1)`!
4. **TTL expiration needs BOTH lazy and active cleanup:**
   - **Lazy check on `get()`:** guarantees callers *never* read an expired entry.
   - **Active background sweep (or sampling like Redis):** reclaims memory for expired keys that are never read again.
5. **Scaling concurrency via Sharded/Striped Cache:** Splitting one cache of capacity `C` into `S` independent sub-caches (each with its own lock and capacity `C // S`, routed by `hash(key) % S`) removes the single global lock bottleneck on reads (remember: even an LRU `get()` mutates the linked list, so a ReadWriteLock alone does NOT allow concurrent LRU reads!).

#### LRU vs LFU + Sharded Architecture

```text
  ShardedCache (S=16 shards)
    key ──► hash(key) % 16 ──► Shard[i] (own Lock + own EvictionPolicy + own Storage)

  LRU Internals:  HEAD [most recent] ◄──► [B] ◄──► [A] ◄──► TAIL [evict next]
  LFU Internals:  freq=1: [k3 -> k1] (min_freq=1)  |  freq=3: [k2]
```

> **Analogy** 🎬
>
> **Picture it — a chef's prep counter**
>
> LRU keeps the ingredients you just touched closest to the cutting board and puts the one sitting untouched longest back in the fridge. LFU counts how many dishes used each spice today and shelves the least-used jar first.

> **Interactive animation:** `lld-cache-lru-lfu`

#### Class Diagram and Write Policies

> **Structure diagram:** `cache-engine` — The cache asks its policy which key to drop. The policy never sees the values, so a new rule needs no change in the cache.

1. **Cache-aside** (the most common): read the cache; on a miss read the database and fill the cache. On a write, update the database and **delete** the cached entry.
2. **Write-through:** write to both at once. Reads are always fresh, but every write is slower.
3. **Write-behind:** write to the cache and save later in batches. Very fast, but a crash loses recent writes.
4. **Why delete instead of update on a write?** Two writers can finish in a different order in the cache than in the database, and then a stale value stays. Deleting is safe to repeat.
5. **Cache "not found" too,** for a short time. Otherwise requests for missing items hit the database every time.

#### When to Use It & How to Approach Problems with It

1. **Always check whether `get()` mutates eviction metadata.** Because LRU/LFU `get()` mutates pointers, sharding (`N` independent shards) scales far better than an RWLock.
2. **Handle edge cases explicitly:** updating an *existing* key should NOT evict another key even when the cache is at full capacity!

```python
# O(1) LRU + Lazy TTL Cache with injected Clock
from collections import OrderedDict


class LruTtlCache:
    def __init__(self, capacity, clock):
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self._cap = capacity
        self._clock = clock
        self._data = OrderedDict()  # key -> (val, expires_at)

    def get(self, key):
        if key not in self._data:
            return None
        val, exp = self._data[key]
        if exp is not None and self._clock() >= exp:
            del self._data[key]
            return None
        self._data.move_to_end(key)
        return val

    def put(self, key, val, ttl=None):
        exp = None if ttl is None else self._clock() + ttl
        if key in self._data:
            self._data.move_to_end(key)
        elif len(self._data) >= self._cap:
            self._data.popitem(last=False)  # Evict least-recently used
        self._data[key] = (val, exp)


now = [0]
c = LruTtlCache(2, clock=lambda: now[0])
c.put("a", 1, ttl=10); c.put("b", 2)
c.get("a")       # "a" becomes MRU; "b" becomes LRU
c.put("c", 3)    # evicts "b"
print(c.get("a"), c.get("b"), c.get("c"))  # 1 None 3
now[0] = 12
print(c.get("a"))  # None
```

```javascript
// O(1) LRU + Lazy TTL Cache with injected Clock (a Map remembers insertion order)
class LruTtlCache {
    #data = new Map(); // key -> { value, exp }
    constructor(capacity, clock) {
        if (capacity <= 0) throw new Error("capacity must be positive");
        this.capacity = capacity;
        this.clock = clock;
    }

    get(key) {
        const entry = this.#data.get(key);
        if (!entry) return null;
        this.#data.delete(key);
        if (this.clock() >= entry.exp) return null; // expired: stay deleted
        this.#data.set(key, entry); // re-insert at the end = most recently used
        return entry.value;
    }

    put(key, value, ttl = Infinity) {
        if (!this.#data.delete(key) && this.#data.size >= this.capacity) {
            this.#data.delete(this.#data.keys().next().value); // first key = least recently used
        }
        this.#data.set(key, { value, exp: this.clock() + ttl });
    }
}

let now = 0;
const c = new LruTtlCache(2, () => now);
c.put("a", 1, 10); c.put("b", 2);
c.get("a");     // "a" becomes most recently used
c.put("c", 3);  // evicts "b"
console.log(c.get("a"), c.get("b"), c.get("c"));  // 1 null 3
now = 12;
console.log(c.get("a"));  // null
```

- **Strength — `O(1)` lookup, update, and eviction with pluggable policies.**
- **Weakness — Sharding makes eviction approximate globally** (one hot shard can evict slightly earlier than another cold shard — an intentional scalability trade-off).
- **Weakness — Plain LFU never forgets.** A key that was popular last week keeps its high count and blocks newer keys. Real caches age the counts; W-TinyLFU (used by Caffeine) does this.

### Questions

1. Pluggable Eviction Cache: LRU vs `O(1)` LFU Strategy **Strategy + O(1) Data Structures**

```text
Design a Cache(capacity, eviction_policy) that swaps cleanly between LRU and LFU eviction
without changing Cache's public API. Both get() and put() must run in O(1) time.
Compare (1) LRU Policy vs (2) O(1) LFU Policy (frequency buckets + min_freq).
```

#### 1. LRU Eviction Policy (`OrderedDict` / Doubly-Linked List) **T(1) Get/Put · S(C)**

Evicts the least-recently accessed key. Great for temporal locality; vulnerable to one-off full-table scans flushing hot entries.

```python
# Approach 1: Pluggable LRU EvictionPolicy paired with Cache facade
from collections import OrderedDict


class LruPolicy:
    def __init__(self):
        self._order = OrderedDict()

    def on_access(self, key):
        if key in self._order:
            self._order.move_to_end(key)

    def on_insert(self, key):
        self._order[key] = None
        self._order.move_to_end(key)

    def evict(self):
        return self._order.popitem(last=False)[0]


class PluggableCache:
    def __init__(self, capacity, policy):
        self._cap = capacity
        self._policy = policy
        self._store = {}

    def get(self, key):
        if key not in self._store:
            return None
        self._policy.on_access(key)
        return self._store[key]

    def put(self, key, val):
        if key in self._store:
            self._store[key] = val
            self._policy.on_access(key)
            return
        if len(self._store) >= self._cap:
            victim = self._policy.evict()
            del self._store[victim]
        self._store[key] = val
        self._policy.on_insert(key)


cache = PluggableCache(2, LruPolicy())
cache.put("k1", 10); cache.put("k2", 20); cache.get("k1"); cache.put("k3", 30)
print(cache.get("k1"), cache.get("k2"), cache.get("k3"))  # 10 None 30
# Time Complexity: O(1) get/put; Space Complexity: O(capacity).
```

```javascript
// Approach 1: Pluggable LRU EvictionPolicy (JS Map preserves insertion order in O(1))
class LruPolicy {
    constructor() { this.order = new Set(); }
    onAccess(key) { this.order.delete(key); this.order.add(key); }
    onInsert(key) { this.order.add(key); }
    evict() { const first = this.order.values().next().value; this.order.delete(first); return first; }
}

class PluggableCache {
    constructor(capacity, policy) { this.cap = capacity; this.policy = policy; this.store = new Map(); }
    get(key) {
        if (!this.store.has(key)) return null;
        this.policy.onAccess(key);
        return this.store.get(key);
    }
    put(key, val) {
        if (this.store.has(key)) { this.store.set(key, val); this.policy.onAccess(key); return; }
        if (this.store.size >= this.cap) this.store.delete(this.policy.evict());
        this.store.set(key, val);
        this.policy.onInsert(key);
    }
}

const cache = new PluggableCache(2, new LruPolicy());
cache.put("k1", 10); cache.put("k2", 20); cache.get("k1"); cache.put("k3", 30);
console.log(cache.get("k1"), cache.get("k2"), cache.get("k3"));  // 10 null 30
// Time Complexity: O(1) get/put; Space Complexity: O(capacity).
```

#### 2. `O(1)` LFU Eviction Policy (Frequency Buckets + `min_freq`) **T(1) Get/Put · Scan-Resistant**

Maintains `freq[key]`, `buckets[f]` (LRU-ordered keys at frequency `f`), and `min_freq`. Ties in frequency break by LRU! Plugs into the *exact same* `PluggableCache` with zero changes to `PluggableCache`.

```python
# Approach 2: O(1) LFU Policy (frequency buckets + min_freq with LRU tie-breaker)
from collections import OrderedDict


class LfuPolicy:
    def __init__(self):
        self._freq = {}
        self._buckets = {}
        self._min_freq = 0

    def on_access(self, key):
        f = self._freq[key]
        del self._buckets[f][key]
        if not self._buckets[f]:
            del self._buckets[f]
            if self._min_freq == f:
                self._min_freq += 1
        nf = f + 1
        self._freq[key] = nf
        self._buckets.setdefault(nf, OrderedDict())[key] = None

    def on_insert(self, key):
        self._freq[key] = 1
        self._buckets.setdefault(1, OrderedDict())[key] = None
        self._min_freq = 1

    def evict(self):
        victim, _ = self._buckets[self._min_freq].popitem(last=False)
        if not self._buckets[self._min_freq]:
            del self._buckets[self._min_freq]
        del self._freq[victim]
        return victim


# Reuse the exact same cache coordinator pattern
class CacheWithPolicy:
    def __init__(self, cap, policy):
        self._cap, self._policy, self._store = cap, policy, {}
    def get(self, k):
        if k not in self._store: return None
        self._policy.on_access(k)
        return self._store[k]
    def put(self, k, v):
        if k in self._store:
            self._store[k] = v; self._policy.on_access(k); return
        if len(self._store) >= self._cap:
            del self._store[self._policy.evict()]
        self._store[k] = v; self._policy.on_insert(k)


c = CacheWithPolicy(2, LfuPolicy())
c.put("hot", 1); c.get("hot"); c.get("hot")  # freq("hot") = 3
c.put("cold", 2)                              # freq("cold") = 1 (more recent than hot!)
c.put("new", 3)                               # LFU evicts "cold", keeps "hot"!
print(c.get("hot"), c.get("cold"), c.get("new"))  # 1 None 3
# Time Complexity: O(1) get/put/evict; Space Complexity: O(capacity).
```

```javascript
// Approach 2: O(1) LFU Policy (frequency buckets + minFreq with LRU tie-breaker)
class LfuPolicy {
    constructor() { this.freq = new Map(); this.buckets = new Map(); this.minFreq = 0; }
    onAccess(key) {
        const f = this.freq.get(key);
        const bucket = this.buckets.get(f);
        bucket.delete(key);
        if (bucket.size === 0) {
            this.buckets.delete(f);
            if (this.minFreq === f) this.minFreq++;
        }
        const nf = f + 1;
        this.freq.set(key, nf);
        if (!this.buckets.has(nf)) this.buckets.set(nf, new Set());
        this.buckets.get(nf).add(key);
    }
    onInsert(key) {
        this.freq.set(key, 1);
        if (!this.buckets.has(1)) this.buckets.set(1, new Set());
        this.buckets.get(1).add(key);
        this.minFreq = 1;
    }
    evict() {
        const bucket = this.buckets.get(this.minFreq);
        const victim = bucket.values().next().value;
        bucket.delete(victim);
        if (bucket.size === 0) this.buckets.delete(this.minFreq);
        this.freq.delete(victim);
        return victim;
    }
}

class CacheWithPolicy {
    constructor(cap, policy) { this.cap = cap; this.policy = policy; this.store = new Map(); }
    get(k) { if (!this.store.has(k)) return null; this.policy.onAccess(k); return this.store.get(k); }
    put(k, v) {
        if (this.store.has(k)) { this.store.set(k, v); this.policy.onAccess(k); return; }
        if (this.store.size >= this.cap) this.store.delete(this.policy.evict());
        this.store.set(k, v); this.policy.onInsert(k);
    }
}

const c = new CacheWithPolicy(2, new LfuPolicy());
c.put("hot", 1); c.get("hot"); c.get("hot");
c.put("cold", 2);
c.put("new", 3);
console.log(c.get("hot"), c.get("cold"), c.get("new"));  // 1 null 3
// Time Complexity: O(1) get/put/evict; Space Complexity: O(capacity).
```

> **Interactive animation:** `q-cache-lru-vs-lfu`

2. Build an LRU Cache Without a Ready-Made Ordered Map **Hash Map + Doubly Linked List**

```text
Interviewers often forbid OrderedDict and Map ordering. Implement get and put in O(1) with your own
linked list. Name the two tricks that remove almost every null check.
```

#### Answer: Two dummy ends and two tiny helpers **T(1), S(Capacity)**

1. **Dummy nodes at both ends.** Every real node then always has a neighbour on each side, so no special case for "first" or "last" is needed.
2. **Only two list operations:** `unlink(node)` and `push_front(node)`. Everything else is built from them.

The node stores its **key** as well as its value. Without it you could not delete the evicted entry from the map.

```python
class Node:
    __slots__ = ("key", "value", "prev", "next")

    def __init__(self, key=None, value=None):
        self.key, self.value = key, value


class LRUCache:
    def __init__(self, capacity):
        self._cap, self._map = capacity, {}
        self._head, self._tail = Node(), Node()  # dummies: head side = newest
        self._head.next, self._tail.prev = self._tail, self._head

    def _unlink(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def _push_front(self, node):
        node.prev, node.next = self._head, self._head.next
        self._head.next.prev = node
        self._head.next = node

    def get(self, key):
        node = self._map.get(key)
        if node is None:
            return None
        self._unlink(node)
        self._push_front(node)
        return node.value

    def put(self, key, value):
        if key in self._map:
            self._unlink(self._map[key])
        elif len(self._map) == self._cap:
            oldest = self._tail.prev
            self._unlink(oldest)
            del self._map[oldest.key]  # this is why a node stores its key
        node = self._map[key] = Node(key, value)
        self._push_front(node)


c = LRUCache(2)
c.put("a", 1); c.put("b", 2)
c.get("a")
c.put("c", 3)   # evicts b
c.put("a", 10)  # an update must not evict anything
print(c.get("a"), c.get("b"), c.get("c"))  # 10 None 3
```

```javascript
class LRUCache {
    #map = new Map();
    #head = {}; // dummies: head side = newest
    #tail = {};
    constructor(capacity) {
        this.capacity = capacity;
        this.#head.next = this.#tail;
        this.#tail.prev = this.#head;
    }
    #unlink(node) { node.prev.next = node.next; node.next.prev = node.prev; }
    #pushFront(node) {
        node.prev = this.#head;
        node.next = this.#head.next;
        this.#head.next.prev = node;
        this.#head.next = node;
    }
    get(key) {
        const node = this.#map.get(key);
        if (!node) return null;
        this.#unlink(node);
        this.#pushFront(node);
        return node.value;
    }
    put(key, value) {
        if (this.#map.has(key)) {
            this.#unlink(this.#map.get(key));
        } else if (this.#map.size === this.capacity) {
            const oldest = this.#tail.prev;
            this.#unlink(oldest);
            this.#map.delete(oldest.key); // this is why a node stores its key
        }
        const node = { key, value };
        this.#map.set(key, node);
        this.#pushFront(node);
    }
}

const c = new LRUCache(2);
c.put("a", 1); c.put("b", 2);
c.get("a");
c.put("c", 3);  // evicts b
c.put("a", 10); // an update must not evict anything
console.log(c.get("a"), c.get("b"), c.get("c"));  // 10 null 3
```

> **Interactive animation:** `q-lru-linked-list`

3. A Popular Key Expires and 500 Requests Hit the Database **Cache Stampede**

```text
The home page is cached for 60 seconds. When it expires, every request misses at the same moment and
runs the same 2-second query. Fix it inside the cache, so that callers do not change.
```

#### Answer: One loads, the rest wait for that load **Single Flight**

Offer `get_or_load(key, load)` instead of separate `get` and `put`. The cache can then see that a load for this key is already running and share its result.

```python
import threading


class LoadingCache:
    def __init__(self, load):
        self._load, self._values = load, {}
        self._guard, self._key_locks = threading.Lock(), {}

    def get(self, key):
        if key in self._values:
            return self._values[key]
        with self._guard:  # short: only finds or creates the lock for this key
            key_lock = self._key_locks.setdefault(key, threading.Lock())
        with key_lock:  # one loader per key; other keys are not held up
            if key not in self._values:  # check again: the previous holder may have loaded it
                self._values[key] = self._load(key)
            return self._values[key]


queries = []
cache = LoadingCache(lambda key: queries.append(key) or f"<{key}>")
threads = [threading.Thread(target=cache.get, args=("home",)) for _ in range(50)]
for t in threads: t.start()
for t in threads: t.join()
print(cache.get("home"), "queries:", len(queries))  # <home> queries: 1
```

```javascript
class LoadingCache {
    #entries = new Map(); // key -> { promise, exp }
    constructor(load, ttl, clock) { Object.assign(this, { load, ttl, clock }); }

    get(key) {
        const hit = this.#entries.get(key);
        if (hit && this.clock() < hit.exp) return hit.promise;
        const promise = this.load(key);
        this.#entries.set(key, { promise, exp: this.clock() + this.ttl }); // stored before it resolves
        promise.catch(() => { // never cache a failure
            if (this.#entries.get(key)?.promise === promise) this.#entries.delete(key);
        });
        return promise;
    }
}

let queries = 0, now = 0;
const cache = new LoadingCache(async (key) => { queries += 1; return `<${key}>`; }, 60, () => now);
(async () => {
    await Promise.all(Array.from({ length: 500 }, () => cache.get("home")));
    now = 60; // the entry has expired
    await Promise.all(Array.from({ length: 500 }, () => cache.get("home")));
    console.log("requests: 1000 queries:", queries);  // requests: 1000 queries: 2
})();
```

1. **Spread out expiry times.** Add a few random seconds to each TTL, or keys that were cached together all expire together.
2. **Serve the old value while refreshing.** The first request after expiry starts a reload, and everyone gets the slightly old page at once.
3. **Several servers:** each one sends one query. That is usually fine: 20 queries instead of 10,000.

---

<a id="22-rate-limiter"></a>

## 22. Rate Limiter Library: Token Bucket, Leaky Bucket & Sliding Window

### Theory

- **Burst-Friendly** `Token Bucket (O(1) Space)` <!-- great -->
- **Smooth Output** `Leaky Bucket` <!-- good -->
- **Exact Window** `Sliding Window Log / Counter` <!-- good -->
- **Critical Rule** `Monotonic Clock (Never Wall Clock)` <!-- great -->

A **Rate Limiter** protects APIs and downstream services from abuse and traffic spikes by enforcing quotas per client/tenant/route (`allow(key) -> Decision(allowed, remaining, retry_after)`). Good LLD separates **quota lookup / key routing**, **algorithm Strategy**, **monotonic clock**, and **per-key concurrency**.

1. **Token Bucket (most common in production APIs):**
   - Each key holds a bucket with `capacity` (max burst) and `refill_rate` (tokens/sec).
   - **Lazy refill on arrival** (no background timer thread needed!): `tokens = min(capacity, tokens + (now - last_ts) * rate)`. If `tokens >= 1`, deduct 1 and allow; else reject with `retry_after = (1 - tokens) / rate`.
   - `O(1)` time and `O(1)` memory per key; permits controlled short bursts while enforcing the long-term average rate.
2. **Leaky Bucket (queue/smoothing):** Requests drip out at a fixed constant rate; excess requests overflow and drop. Smooths bursty input into flat steady outflow.
3. **Fixed Window Counter vs Sliding Window Log vs Sliding Window Counter:**
   - **Fixed Window** (`count[floor(now/W)]`) is `O(1)` memory but suffers the **boundary burst bug** (2× allowed traffic right across a minute boundary!).
   - **Sliding Window Log** stores exact timestamps in a deque (`popleft` while `<= now - W`): 100% accurate, `O(limit)` memory per key.
   - **Sliding Window Counter** blends current and previous fixed windows weighted by overlap ratio: `O(1)` memory and eliminates almost all boundary spikes!
4. **Always use a monotonic clock (`time.monotonic()`)** — never wall-clock time (`time.time()`), which can jump backward on NTP adjustments and break `now - last_ts`.

#### Comparing the Three Main Rate-Limiting Algorithms

```text
Token Bucket:          [Refill at R/s] ──► (Bucket cap B) ──► allows burst up to B, avg R/s
Sliding Window Log:    Deque [t1, t2, t3] ──► evict <= now-W ──► exact count, O(limit) RAM
Sliding Window Counter: prev_count * (1 - elapsed/W) + curr_count ──► O(1) RAM, smooth edge
```

> **Analogy** 🎬
>
> **Picture it — subway turnstile tokens vs a nightclub 60-second clicker**
>
> Token Bucket hands you a refillable pouch of transit tokens so you can pass a small group through quickly, then wait for new tokens to mint. Sliding Window Log checks the exact timestamp of every person who entered in the last 60 seconds.

> **Interactive animation:** `lld-rate-limiter-algos`

#### Class Diagram, and Moving from One Server to Many

> **Structure diagram:** `rate-limiter` — The limiter finds the right bucket for a key. The algorithm behind it can change without the callers noticing.

1. **One server:** a map in memory, with one lock per group of keys.
2. **Many servers, exact:** keep the counters in Redis and run read-compute-write as one Lua script, so that two servers cannot interleave.
3. **Many servers, cheap:** give each of N servers a limit of `limit / N`. It is good enough when traffic is spread evenly.
4. **If Redis is down,** decide in advance. Letting requests through (fail open) keeps the site up. Refusing them (fail closed) protects a login or payment endpoint.

#### When to Use It & How to Approach Problems with It

1. **Return rich `RateLimitDecision(allowed, remaining, retry_after_sec)`** — never just a bare boolean — so HTTP middleware can emit the standard `Retry-After` header (whole seconds, so round up) and the common `X-RateLimit-Remaining` one.
2. **Guard per-key state with striped locks** and periodically evict idle keys (TTL) so millions of one-time IPs don't leak memory.

```python
# O(1) Lazy Token Bucket returning rich RateLimitDecision
from dataclasses import dataclass


@dataclass(frozen=True)
class Decision:
    allowed: bool
    remaining: int
    retry_after: float


class TokenBucket:
    def __init__(self, capacity, refill_per_sec, clock):
        self._cap = float(capacity)
        self._rate = float(refill_per_sec)
        self._clock = clock
        self._tokens = float(capacity)
        self._last = clock()

    def allow(self, cost=1):
        if cost > self._cap:
            raise ValueError("cost can never exceed capacity")  # would wait forever
        now = self._clock()
        elapsed = max(0.0, now - self._last)
        self._tokens = min(self._cap, self._tokens + elapsed * self._rate)
        self._last = now
        if self._tokens >= cost:
            self._tokens -= cost
            return Decision(True, int(self._tokens), 0.0)
        wait = (cost - self._tokens) / self._rate
        return Decision(False, 0, round(wait, 2))


t = [0.0]
tb = TokenBucket(capacity=2, refill_per_sec=0.5, clock=lambda: t[0])
print(tb.allow().allowed, tb.allow().allowed, tb.allow().retry_after)  # True True 2.0
t[0] = 2.0
print(tb.allow().allowed)  # True
```

```javascript
// O(1) Lazy Token Bucket returning a rich decision
class TokenBucket {
    constructor(capacity, refillPerSec, clock) {
        Object.assign(this, { capacity, refillPerSec, clock, tokens: capacity, last: clock() });
    }
    allow(cost = 1) {
        if (cost > this.capacity) throw new Error("cost can never exceed capacity");
        const now = this.clock();
        this.tokens = Math.min(this.capacity, this.tokens + Math.max(0, now - this.last) * this.refillPerSec);
        this.last = now;
        if (this.tokens >= cost) {
            this.tokens -= cost;
            return { allowed: true, remaining: Math.floor(this.tokens), retryAfter: 0 };
        }
        return { allowed: false, remaining: 0, retryAfter: (cost - this.tokens) / this.refillPerSec };
    }
}

let t = 0; // seconds; in production use performance.now() / 1000, which never jumps backwards
const tb = new TokenBucket(2, 0.5, () => t);
console.log(tb.allow().allowed, tb.allow().allowed, tb.allow().retryAfter);  // true true 2
t = 2;
console.log(tb.allow().allowed);  // true
```

- **Strength — Lazy refill needs zero background threads and runs in `O(1)` time & memory.**
- **Weakness — Single-process memory state doesn't coordinate across a fleet** (multi-node rate limiting pushes the exact same algorithm into a Redis Lua script).

### Questions

1. Multi-Tenant Rate Limiter: Token Bucket vs Sliding Window Log Strategy **Pluggable Policy + Rich Decisions**

```text
Design a RateLimiter(policy_factory) supporting per-user quotas with swappable algorithms.
Compare (1) Token Bucket (O(1) memory, burst-friendly) vs (2) Sliding Window Log
(exact rolling window, O(limit) memory) on the same request timestamps.
```

#### 1. Token Bucket Strategy (Lazy Refill) **T(1), S(1) per Key**

Refills tokens lazily on every call; allows burst up to `capacity` and computes exact `retry_after` when empty.

```python
# Approach 1: Per-key RateLimiter using Token Bucket strategy (O(1) memory per key)
class TokenBucketLimiter:
    def __init__(self, capacity, refill_per_sec, clock):
        self._cap = capacity
        self._rate = refill_per_sec
        self._clock = clock
        self._state = {}  # key -> [tokens, last_ts]

    def allow(self, key):
        now = self._clock()
        tokens, last = self._state.get(key, [float(self._cap), now])
        tokens = min(float(self._cap), tokens + max(0.0, now - last) * self._rate)
        if tokens >= 1.0:
            self._state[key] = [tokens - 1.0, now]
            return True
        self._state[key] = [tokens, now]
        return False


now = [0.0]
rl = TokenBucketLimiter(capacity=2, refill_per_sec=1.0, clock=lambda: now[0])
out = []
for ts in (0.0, 0.1, 0.2, 1.2):
    now[0] = ts
    out.append(rl.allow("u1"))
print(out)  # [True, True, False, True]
# Time Complexity: O(1); Space Complexity: O(1) per active key.
```

```javascript
// Approach 1: Per-key Token Bucket rate limiter (O(1) time & space per key)
class TokenBucketLimiter {
    constructor(capacity, refillPerSec, clock) {
        this.cap = capacity; this.rate = refillPerSec; this.clock = clock;
        this.state = new Map();
    }
    allow(key) {
        const now = this.clock();
        const cur = this.state.get(key) ?? { tokens: this.cap, last: now };
        const tokens = Math.min(this.cap, cur.tokens + Math.max(0, now - cur.last) * this.rate);
        if (tokens >= 1) {
            this.state.set(key, { tokens: tokens - 1, last: now });
            return true;
        }
        this.state.set(key, { tokens, last: now });
        return false;
    }
}

let now = 0;
const rl = new TokenBucketLimiter(2, 1.0, () => now);
const out = [0.0, 0.1, 0.2, 1.2].map((ts) => { now = ts; return rl.allow("u1"); });
console.log(JSON.stringify(out));  // [true,true,false,true]
// Time Complexity: O(1); Space Complexity: O(1) per active key.
```

#### 2. Sliding Window Log Strategy (Exact Rolling Window) **T(1) Amortized, S(Limit) per Key**

Maintains a timestamp deque per key, evicting entries older than `now - window_sec`. Guarantees zero boundary-burst violations at the cost of storing up to `limit` timestamps per key.

```python
# Approach 2: Sliding Window Log rate limiter (100% exact rolling window)
from collections import deque


class SlidingWindowLogLimiter:
    def __init__(self, limit, window_sec, clock):
        self._limit = limit
        self._window = window_sec
        self._clock = clock
        self._logs = {}

    def allow(self, key):
        now = self._clock()
        q = self._logs.setdefault(key, deque())
        cutoff = now - self._window
        while q and q[0] <= cutoff:
            q.popleft()
        if len(q) >= self._limit:
            return False
        q.append(now)
        return True


now = [0.0]
rl = SlidingWindowLogLimiter(limit=2, window_sec=1.0, clock=lambda: now[0])
out = []
for ts in (0.0, 0.4, 0.9, 1.05):
    now[0] = ts
    out.append(rl.allow("u1"))
print(out)  # [True, True, False, True]
# Time Complexity: O(1) amortized (each timestamp appended & popped once); Space: O(limit) per key.
```

```javascript
// Approach 2: Sliding Window Log rate limiter (exact rolling window)
class SlidingWindowLogLimiter {
    constructor(limit, windowSec, clock) {
        this.limit = limit; this.window = windowSec; this.clock = clock;
        this.logs = new Map();
    }
    allow(key) {
        const now = this.clock();
        if (!this.logs.has(key)) this.logs.set(key, []);
        const q = this.logs.get(key);
        const cutoff = now - this.window;
        while (q.length && q[0] <= cutoff) q.shift();
        if (q.length >= this.limit) return false;
        q.push(now);
        return true;
    }
}

let now = 0;
const rl = new SlidingWindowLogLimiter(2, 1.0, () => now);
const out = [0.0, 0.4, 0.9, 1.05].map((ts) => { now = ts; return rl.allow("u1"); });
console.log(JSON.stringify(out));  // [true,true,false,true]
// Time Complexity: O(1) amortized; Space Complexity: O(limit) per active key.
```

> **Interactive animation:** `q-rate-limiter-compare`

2. The Double Burst at the Edge of a Window **Fixed Window vs Sliding Counter**

```text
Limit: 10 requests per 60 seconds. With a fixed window, a client sends 10 at second 59 and 10 more at
second 61. Both batches pass. Show it, then fix it while storing only two numbers per key.
```

#### Answer: Count part of the previous window too **O(1) Memory, Close to Exact**

Keep the current count and the previous count. Suppose we are 1 second into the new window. Then 59/60 of the previous window still lies inside the last 60 seconds, so count 59/60 of its requests.

```python
class FixedWindow:
    def __init__(self, limit, window):
        self._limit, self._window, self._id, self._count = limit, window, None, 0

    def allow(self, now):
        window_id = now // self._window
        if window_id != self._id:
            self._id, self._count = window_id, 0
        if self._count >= self._limit:
            return False
        self._count += 1
        return True


class SlidingCounter:
    def __init__(self, limit, window):
        self._limit, self._window = limit, window
        self._id, self._now_count, self._prev_count = 0, 0, 0

    def allow(self, now):
        window_id = now // self._window
        if window_id != self._id:
            self._prev_count = self._now_count if window_id == self._id + 1 else 0
            self._id, self._now_count = window_id, 0
        overlap = 1 - (now % self._window) / self._window
        if self._prev_count * overlap + self._now_count >= self._limit:
            return False
        self._now_count += 1
        return True


for limiter in (FixedWindow(10, 60), SlidingCounter(10, 60)):
    passed = [sum(limiter.allow(t) for _ in range(10)) for t in (59, 61, 90)]
    print(type(limiter).__name__, passed)
# FixedWindow [10, 10, 0]
# SlidingCounter [10, 1, 4]
```

```javascript
class FixedWindow {
    #id = null;
    #count = 0;
    constructor(limit, window) { this.limit = limit; this.window = window; }
    allow(now) {
        const id = Math.floor(now / this.window);
        if (id !== this.#id) { this.#id = id; this.#count = 0; }
        return this.#count < this.limit && ++this.#count > 0;
    }
}

class SlidingCounter {
    #id = 0;
    #current = 0;
    #previous = 0;
    constructor(limit, window) { this.limit = limit; this.window = window; }
    allow(now) {
        const id = Math.floor(now / this.window);
        if (id !== this.#id) {
            this.#previous = id === this.#id + 1 ? this.#current : 0;
            this.#id = id;
            this.#current = 0;
        }
        const overlap = 1 - (now % this.window) / this.window;
        if (this.#previous * overlap + this.#current >= this.limit) return false;
        this.#current += 1;
        return true;
    }
}

for (const limiter of [new FixedWindow(10, 60), new SlidingCounter(10, 60)]) {
    const passed = [59, 61, 90].map((t) => Array.from({ length: 10 }, () => limiter.allow(t)).filter(Boolean).length);
    console.log(limiter.constructor.name, passed);
}
// FixedWindow [ 10, 10, 0 ]
// SlidingCounter [ 10, 1, 4 ]
```

The fixed window lets 20 requests through in 2 seconds. The sliding counter lets 11 through. It is an estimate, because it assumes that the earlier requests were spread evenly. In practice the small error rarely matters.

3. Two Limits at Once: 2 per Second and 5 per Minute **No Partial Charges**

```text
A plan allows 2 requests per second AND 5 per minute. A simple version asks the first limiter, then the
second. When the second one refuses, the first has already used up a token. Fix this unfair charge.
```

#### Answer: Ask all of them first, then charge all of them **Peek, Then Take**

Split `allow` into two steps: `can_take` changes nothing, and `take` commits. It is the same "check everything, then change" rule as the vending machine. With threads, run both steps under one lock per key.

```python
from collections import deque


class WindowLog:
    def __init__(self, limit, window):
        self._limit, self._window, self._times = limit, window, deque()

    def wait_time(self, now):  # 0 means there is room; changes nothing that matters
        while self._times and self._times[0] <= now - self._window:
            self._times.popleft()
        return 0 if len(self._times) < self._limit else self._times[0] + self._window - now

    def take(self, now):
        self._times.append(now)


class AllOf:
    def __init__(self, *limits):
        self._limits = limits

    def allow(self, now):
        wait = max(limit.wait_time(now) for limit in self._limits)
        if wait > 0:
            return f"wait {wait}s"  # nobody was charged
        for limit in self._limits:
            limit.take(now)
        return "ok"


plan = AllOf(WindowLog(2, 1), WindowLog(5, 60))
print([plan.allow(t) for t in (0, 0, 0, 1, 1, 2, 3, 60)])
# ['ok', 'ok', 'wait 1s', 'ok', 'ok', 'ok', 'wait 57s', 'ok']
```

```javascript
class WindowLog {
    #times = [];
    constructor(limit, window) { this.limit = limit; this.window = window; }
    waitTime(now) { // 0 means there is room; changes nothing that matters
        this.#times = this.#times.filter((t) => t > now - this.window);
        return this.#times.length < this.limit ? 0 : this.#times[0] + this.window - now;
    }
    take(now) { this.#times.push(now); }
}

class AllOf {
    constructor(...limits) { this.limits = limits; }
    allow(now) {
        const wait = Math.max(...this.limits.map((l) => l.waitTime(now)));
        if (wait > 0) return `wait ${wait}s`; // nobody was charged
        for (const limit of this.limits) limit.take(now);
        return "ok";
    }
}

const plan = new AllOf(new WindowLog(2, 1), new WindowLog(5, 60));
console.log([0, 0, 0, 1, 1, 2, 3, 60].map((t) => plan.allow(t)).join(", "));
// ok, ok, wait 1s, ok, ok, ok, wait 57s, ok
```

Returning the *longest* wait is the honest answer. A client that waits only for the shorter limit would be refused again.

---

<a id="23-logging-framework"></a>

## 23. Asynchronous Logging & Telemetry Sink Pipeline

### Theory

- **Core Pipeline** `Filter -> Format -> Async Queue -> Sinks` <!-- great -->
- **Patterns** `Chain / Strategy / Observer / Bounded Buffer` <!-- good -->
- **Overload Policy** `Drop Low-Level vs Block` <!-- great -->
- **Critical Rule** `Never Block Hot Request Thread on Disk I/O` <!-- bad -->

A production **Logging Framework** (like Log4j2, Zap, or Python `logging` + `QueueHandler`) is a textbook example of separating **message capture**, **severity filtering**, **structured formatting**, **asynchronous buffering**, and **pluggable output sinks**.

1. **Four clean, orthogonal components:**
   - `LogRecord` (immutable Value Object): `(timestamp, level, logger_name, message, context_dict)`.
   - `LevelFilter` (`DEBUG < INFO < WARN < ERROR`): drops below-threshold records *before* expensive string formatting or serialization!
   - `Formatter` (Strategy): renders a `LogRecord` as plain text, JSON, or key-value logfmt.
   - `LogSink` / `Appender` (Observer / Strategy): writes formatted records to Console, Rotating File, or Remote HTTP collector — each sink can even carry its own minimum level (e.g., `INFO+` to console, `ERROR+` to PagerDuty).
2. **Synchronous vs Asynchronous Logging:**
   - Writing directly to disk or network inside `logger.info(...)` puts slow disk/socket latency on your hot request path (and locks every thread behind one file handle!).
   - An **Async Logger** pushes immutable `LogRecord`s into a **bounded ring/queue** in microseconds; a dedicated background flusher thread batches and writes them to sinks.
3. **Explicit overload policy (Backpressure):** When the bounded log queue fills during an incident spike, NEVER allow logging to OOM or deadlock the application! Drop `DEBUG`/`INFO` messages (and increment a `dropped_logs` counter) while preserving `ERROR` records, and always provide `shutdown(flush=True)` so buffered logs drain cleanly on process exit.

#### Structured Async Logging Pipeline

```text
  App Thread: logger.error("db down", {"host":"db1"})
       │ (level >= threshold?)
       ▼
  [Immutable LogRecord] ──► [Bounded Queue (cap=1024)] ──► (returns immediately!)
                                       │
                              Background Flusher
                                       ▼
                     ┌─────────────────┴─────────────────┐
                     ▼                                   ▼
            [ConsoleSink (Text)]              [AlertSink (JSON, ERROR only)]
```

> **Analogy** 🎬
>
> **Picture it — a restaurant order spike & kitchen printer**
>
> Servers don't hand-carve tickets into stone tablets while tables wait — they tap an order into a fast buffer and walk right back to guests, while the kitchen printer and receipt archive print asynchronously from the queue.

> **Interactive animation:** `lld-async-logger-pipeline`

#### Class Diagram of the Logger

> **Structure diagram:** `logger` — One logger, many sinks. Each sink combines its own minimum level with a formatter.

#### When to Use It & How to Approach Problems with It

1. **Always check level BEFORE building expensive payloads** (lazy evaluation or structured dict fields instead of eager f-strings for `DEBUG` logs).
2. **Isolate sink errors:** if the remote HTTP log collector times out, the local Console/File sink must still receive the log!

```python
# Structured Logger with per-sink level threshold + pluggable Formatter
from dataclasses import dataclass

LEVELS = {"DEBUG": 10, "INFO": 20, "WARN": 30, "ERROR": 40}


@dataclass(frozen=True)
class LogRecord:
    ts: int
    level: str
    msg: str
    fields: tuple


class MemorySink:
    def __init__(self, min_level, formatter):
        self.min_level = LEVELS[min_level]
        self._fmt = formatter
        self.lines = []

    def emit(self, rec):
        if LEVELS[rec.level] >= self.min_level:
            self.lines.append(self._fmt(rec))


class Logger:
    def __init__(self, min_level, sinks, clock):
        self._min = LEVELS[min_level]
        self._sinks = list(sinks)
        self._clock = clock

    def log(self, level, msg, **fields):
        if LEVELS[level] < self._min:
            return
        rec = LogRecord(self._clock(), level, msg, tuple(sorted(fields.items())))
        for s in self._sinks:
            s.emit(rec)


all_sink = MemorySink("INFO", lambda r: f"[{r.level}] {r.msg} {dict(r.fields)}")
err_sink = MemorySink("ERROR", lambda r: f"ALERT:{r.msg}")
lg = Logger("INFO", [all_sink, err_sink], clock=lambda: 100)
lg.log("DEBUG", "trace")
lg.log("INFO", "started", port=8080)
lg.log("ERROR", "disk full", pct=99)
print(len(all_sink.lines), err_sink.lines)  # 2 ['ALERT:disk full']
```

```javascript
// Structured Logger with per-sink level threshold + pluggable Formatter
const LEVELS = { DEBUG: 10, INFO: 20, WARN: 30, ERROR: 40 };

class MemorySink {
    constructor(minLevel, format) { this.min = LEVELS[minLevel]; this.format = format; this.lines = []; }
    emit(rec) { if (LEVELS[rec.level] >= this.min) this.lines.push(this.format(rec)); }
}

class Logger {
    constructor(minLevel, sinks, clock) { this.min = LEVELS[minLevel]; this.sinks = sinks; this.clock = clock; }
    log(level, msg, fields = {}) {
        if (LEVELS[level] < this.min) return; // drop early, before any formatting work
        const rec = Object.freeze({ ts: this.clock(), level, msg, fields });
        for (const sink of this.sinks) sink.emit(rec);
    }
}

const all = new MemorySink("INFO", (r) => `[${r.level}] ${r.msg} ${JSON.stringify(r.fields)}`);
const alerts = new MemorySink("ERROR", (r) => `ALERT:${r.msg}`);
const lg = new Logger("INFO", [all, alerts], () => 100);
lg.log("DEBUG", "trace");
lg.log("INFO", "started", { port: 8080 });
lg.log("ERROR", "disk full", { pct: 99 });
console.log(all.lines.length, alerts.lines);  // 2 [ 'ALERT:disk full' ]
```

- **Strength — Decouples hot-path latency from slow I/O sinks and isolates failing appenders.**
- **Weakness — Buffered async logs can be lost on abrupt `SIGKILL`** unless flushed explicitly on graceful shutdown.

### Questions

1. Async Bounded Logger with Priority-Aware Drop Policy & Graceful Flush **Bounded Queue + Drop Counter**

```text
Design an AsyncLogger with a bounded buffer of size `cap`. When the buffer is full,
drop DEBUG/INFO records (incrementing `dropped`), while still evicting a queued INFO
record if needed, so an ERROR is lost only when the buffer holds nothing but ERRORs.
Compare (1) synchronous direct sink dispatch vs (2) bounded async buffer + background flush.
```

#### 1. Synchronous Direct Sink Dispatch (Baseline) **Zero Queue · Blocks Caller**

Simple and crash-safe, but every caller thread pays the full latency of all sinks sequentially.

```python
# Approach 1: Synchronous fan-out (simple, zero drops, but blocks caller on slowest sink)
class SyncLogger:
    def __init__(self, sinks):
        self._sinks = sinks

    def log(self, level, msg):
        for s in self._sinks:
            s(f"{level}:{msg}")


out = []
lg = SyncLogger([out.append])
lg.log("INFO", "boot"); lg.log("ERROR", "boom")
print(out)  # ['INFO:boot', 'ERROR:boom']
# Trade-off: Zero async complexity, but slow file/network sinks stall application threads.
```

```javascript
// Approach 1: Synchronous fan-out (blocks caller on every sink write)
class SyncLogger {
    constructor(sinks) { this.sinks = sinks; }
    log(level, msg) { for (const s of this.sinks) s(`${level}:${msg}`); }
}
const out = [];
const lg = new SyncLogger([(x) => out.push(x)]);
lg.log("INFO", "boot"); lg.log("ERROR", "boom");
console.log(JSON.stringify(out));  // ["INFO:boot","ERROR:boom"]
// Trade-off: Simple, but slow sinks directly add latency to hot request paths.
```

#### 2. Priority-Aware Bounded Async Buffer with Graceful Drain (Optimal) **Non-Blocking · Preserves Errors**

Queues immutable records up to `cap`, tracks dropped low-severity logs under pressure, prioritizes `ERROR` over queued `INFO`, and flushes deterministically via `flush()`.

```python
# Approach 2: Bounded async log buffer with error-preserving drop policy & graceful flush
from collections import deque


class BufferedAsyncLogger:
    PRIO = {"DEBUG": 10, "INFO": 20, "WARN": 30, "ERROR": 40}

    def __init__(self, capacity, sinks):
        self._cap = capacity
        self._sinks = list(sinks)
        self._buf = deque()
        self.dropped = 0

    def enqueue(self, level, msg):
        if len(self._buf) < self._cap:
            self._buf.append((level, msg))
            return True
        # Buffer full: if incoming is ERROR, evict oldest lower-severity entry
        if self.PRIO[level] >= self.PRIO["ERROR"]:
            for idx, (lv, _) in enumerate(self._buf):
                if self.PRIO[lv] < self.PRIO["ERROR"]:
                    del self._buf[idx]
                    self.dropped += 1
                    self._buf.append((level, msg))
                    return True
        self.dropped += 1
        return False

    def flush(self):
        while self._buf:
            lv, msg = self._buf.popleft()
            for s in self._sinks:
                try:
                    s(f"{lv}:{msg}")
                except Exception:
                    pass  # Isolate sink failure


written = []
logger = BufferedAsyncLogger(capacity=2, sinks=[written.append])
logger.enqueue("INFO", "req-1")
logger.enqueue("INFO", "req-2")
logger.enqueue("INFO", "req-3")   # dropped
logger.enqueue("ERROR", "db-err") # evicts INFO req-1 so ERROR survives!
logger.flush()
print(written, "dropped=", logger.dropped)  # ['INFO:req-2', 'ERROR:db-err'] dropped= 2
# Trade-off: Bounded memory, non-blocking hot path, and errors survive overload spikes.
```

```javascript
// Approach 2: Bounded async log buffer with error-preserving drop policy & flush
class BufferedAsyncLogger {
    static PRIO = { DEBUG: 10, INFO: 20, WARN: 30, ERROR: 40 };
    constructor(cap, sinks) { this.cap = cap; this.sinks = sinks; this.buf = []; this.dropped = 0; }

    enqueue(level, msg) {
        if (this.buf.length < this.cap) { this.buf.push([level, msg]); return true; }
        if (BufferedAsyncLogger.PRIO[level] >= BufferedAsyncLogger.PRIO.ERROR) {
            const idx = this.buf.findIndex(([lv]) => BufferedAsyncLogger.PRIO[lv] < BufferedAsyncLogger.PRIO.ERROR);
            if (idx !== -1) {
                this.buf.splice(idx, 1);
                this.dropped++;
                this.buf.push([level, msg]);
                return true;
            }
        }
        this.dropped++;
        return false;
    }

    flush() {
        while (this.buf.length) {
            const [lv, msg] = this.buf.shift();
            for (const s of this.sinks) {
                try { s(`${lv}:${msg}`); } catch {}
            }
        }
    }
}

const written = [];
const logger = new BufferedAsyncLogger(2, [(x) => written.push(x)]);
logger.enqueue("INFO", "req-1");
logger.enqueue("INFO", "req-2");
logger.enqueue("INFO", "req-3");
logger.enqueue("ERROR", "db-err");
logger.flush();
console.log(JSON.stringify(written), "dropped=", logger.dropped);  // ["INFO:req-2","ERROR:db-err"] dropped= 2
// Trade-off: Protects RAM under log storms while ensuring ERROR events aren't silently lost.
```

> **Interactive animation:** `q-async-logger-drop`

2. Follow One Request Through a Busy Log **Context and Child Loggers**

```text
Hundreds of requests write to one log at the same time, so the lines are mixed. Add a request ID to
every line without passing it as a parameter to forty functions.
```

#### Answer: Keep the context beside the call, not in the call **Contextvars / AsyncLocalStorage**

Both languages have storage that follows one request through its `await`s: `contextvars` in Python and `AsyncLocalStorage` in Node. Set the ID once at the edge, and the logger reads it. A normal global variable would mix up requests, because they take turns on the same thread.

```python
import asyncio
import contextvars

request_id = contextvars.ContextVar("request_id", default="-")
lines = []


def log(msg):
    lines.append(f"[{request_id.get()}] {msg}")


async def load_cart():
    await asyncio.sleep(0)  # other requests run here
    log("cart loaded")      # no ID was passed in


async def handle(rid):
    request_id.set(rid)  # once, at the edge
    log("start")
    await load_cart()


async def main():
    await asyncio.gather(handle("req-1"), handle("req-2"))
    print(lines)


asyncio.run(main())  # ['[req-1] start', '[req-2] start', '[req-1] cart loaded', '[req-2] cart loaded']
```

```javascript
const { AsyncLocalStorage } = require("node:async_hooks");

const context = new AsyncLocalStorage();
const lines = [];
const log = (msg) => lines.push(`[${context.getStore()?.requestId ?? "-"}] ${msg}`);

async function loadCart() {
    await null;          // other requests run here
    log("cart loaded");  // no ID was passed in
}

const handle = (requestId) => context.run({ requestId }, async () => { // once, at the edge
    log("start");
    await loadCart();
});

Promise.all([handle("req-1"), handle("req-2")]).then(() => console.log(lines.join(" | ")));
// [req-1] start | [req-2] start | [req-1] cart loaded | [req-2] cart loaded
```

Send the same ID to the services you call (the standard header is `traceparent`), so that one search finds the whole story. And never put passwords, tokens or card numbers in the context.

3. Flush by Size or by Time? Both **Batching Writer**

```text
Sending each log line in its own HTTP call is slow. Batching 100 lines is fast, but on a quiet night one
line may wait for hours. Also, nothing may be lost when the process stops normally.
```

#### Answer: Flush when the batch is full OR its oldest line is too old **Two Triggers + close()**

Start the clock when the **first** line enters an empty batch. Then every line waits at most `max_age`, however quiet it is. `close()` sends whatever is left.

```python
class BatchWriter:
    def __init__(self, send, clock, max_items=3, max_age=5):
        self._send, self._clock = send, clock
        self._max_items, self._max_age = max_items, max_age
        self._batch, self._opened_at = [], None

    def write(self, line):
        if not self._batch:
            self._opened_at = self._clock()  # the age of a batch is the age of its oldest line
        self._batch.append(line)
        if len(self._batch) >= self._max_items:
            self.flush()

    def tick(self):  # called by a timer
        if self._batch and self._clock() - self._opened_at >= self._max_age:
            self.flush()

    def flush(self):
        batch, self._batch = self._batch, []  # swap first, so new lines go to a new batch
        if batch:
            self._send(batch)

    close = flush


now, sent = [0], []
w = BatchWriter(sent.append, clock=lambda: now[0])
for line in ("a", "b", "c", "d"):
    w.write(line)
now[0] = 4; w.tick()
print(sent)  # [['a', 'b', 'c']]
now[0] = 5; w.tick()
w.write("e"); w.close()
print(sent)  # [['a', 'b', 'c'], ['d'], ['e']]
```

```javascript
class BatchWriter {
    #batch = [];
    #openedAt = null;
    constructor(send, clock, { maxItems = 3, maxAge = 5 } = {}) { Object.assign(this, { send, clock, maxItems, maxAge }); }

    write(line) {
        if (this.#batch.length === 0) this.#openedAt = this.clock(); // age of the oldest line
        this.#batch.push(line);
        if (this.#batch.length >= this.maxItems) this.flush();
    }
    tick() { // called by a timer
        if (this.#batch.length && this.clock() - this.#openedAt >= this.maxAge) this.flush();
    }
    flush() {
        const batch = this.#batch;
        this.#batch = []; // swap first, so new lines go to a new batch
        if (batch.length) this.send(batch);
    }
    close() { this.flush(); } // call it on SIGTERM
}

let now = 0;
const sent = [];
const w = new BatchWriter((batch) => sent.push(batch.join("")), () => now);
for (const line of ["a", "b", "c", "d"]) w.write(line);
now = 4; w.tick();
console.log(sent);  // [ 'abc' ]
now = 5; w.tick();
w.write("e"); w.close();
console.log(sent);  // [ 'abc', 'd', 'e' ]
```

A sudden kill (`SIGKILL`, power loss) still loses the last batch. If that is not acceptable, as with an audit log, write to local disk first and send from there.

---

<a id="24-task-scheduler"></a>

## 24. Thread Pool, Task Scheduler & Delayed Job Queue

### Theory

- **Core Structure** `Min-Heap keyed by next_run_ts` <!-- great -->
- **Wait Strategy** `Condition.wait(timeout=delta)` <!-- great -->
- **Cancellation** `Lazy Tombstone Flag (O(1))` <!-- great -->
- **Execution** `Fixed Worker Pool + Graceful Shutdown` <!-- good -->

A **Task Scheduler / Delayed Job Queue** (like Java's `ScheduledThreadPoolExecutor`, Go timers, or Celery beat) runs one-shot delayed tasks (`schedule_once`), fixed-rate recurring tasks (`schedule_fixed_rate`), and fixed-delay recurring tasks (`schedule_fixed_delay`) on a bounded pool of worker threads without busy-looping.

1. **Min-Heap + Condition Variable beats 1-thread-per-task and beats sleep-polling:**
   - Store scheduled jobs in a **min-heap** ordered by `(run_at, seq_id)` so the earliest due job is always at `heap[0]` in `O(1)` peek and `O(log N)` insert/pop.
   - The dispatcher thread peeks `heap[0]`: if `heap[0].run_at > now`, it calls `cond.wait(timeout=run_at - now)`. Whenever a *new* task arrives earlier than `heap[0]`, `schedule()` calls `cond.notify()` to wake the dispatcher immediately!
2. **Fixed-Rate vs Fixed-Delay recurring semantics:**
   - **Fixed-Rate (`period`):** next run = `scheduled_at + period` (preserves steady cadence like "every 10s on the tick").
   - **Fixed-Delay (`delay`):** next run = `finished_at + delay` (guarantees a breathing gap after slow jobs so runs never overlap!).
3. **O(1) Lazy Cancellation:** Removing an arbitrary item from the middle of a binary heap costs `O(N)` to find. Instead, give every scheduled handle a `cancelled = True` flag (tombstone): when the dispatcher pops a cancelled task, it discards it in `O(1)`.
4. **Separate Dispatcher from Worker Pool:** Never run user task callbacks directly on the dispatcher thread! A slow 5-second task would block every other due task in the heap. Dispatch due tasks into a bounded `WorkerPool` and support `shutdown(wait=True)` to drain cleanly.

#### Delayed Task Scheduler Architecture

```text
  schedule(fn, delay) ──► Min-Heap [(t=12, J2), (t=15, J1), (t=30, J3)]
                                   │ (cond.wait until heap[0].run_at)
                                   ▼
                             [Dispatcher] ──► [Bounded Ready Queue] ──► [Workers 1..W]
```

> **Analogy** 🎬
>
> **Picture it — a kitchen expo board with a single egg timer**
>
> Instead of hiring one cook to stare at every simmering pot (1 thread per task), the expo chef keeps tickets sorted by finish time (min-heap), sets *one* timer for the earliest dish (`cond.wait(delta)`), resets it if a rush order jumps to the front, and hands ready tickets to line cooks (worker pool).

> **Interactive animation:** `lld-task-scheduler-heap`

#### Class Diagram of the Scheduler

> **Structure diagram:** `scheduler` — The scheduler only decides *when*. The worker pool runs the task, so a slow task never delays the clock.

#### When to Use It & How to Approach Problems with It

1. **Always include a monotonic tie-breaker `seq`** in heap tuples `(run_at, seq, task)` so equal timestamps never try to compare two `Task` objects (which raises `TypeError` in Python!).
2. **Wrap task execution in `try/except`** so one crashing user callback never kills a worker thread or stops a recurring schedule unexpectedly.

```python
# Deterministic Min-Heap Task Scheduler with O(1) lazy cancel & fixed-rate recurrence
import heapq


class TaskHandle:
    def __init__(self, task_id, fn, interval=None):
        self.task_id = task_id
        self.fn = fn
        self.interval = interval
        self.cancelled = False

    def cancel(self):
        self.cancelled = True


class InMemoryScheduler:
    def __init__(self, clock):
        self._clock = clock
        self._heap = []
        self._seq = 0

    def schedule(self, delay, fn, interval=None):
        if interval is not None and interval <= 0:
            raise ValueError("interval must be positive")  # 0 would loop forever in tick()
        self._seq += 1
        handle = TaskHandle(self._seq, fn, interval)
        heapq.heappush(self._heap, (self._clock() + delay, self._seq, handle))
        return handle

    def tick(self):
        ran = []
        now = self._clock()
        while self._heap and self._heap[0][0] <= now:
            run_at, _, handle = heapq.heappop(self._heap)
            if handle.cancelled:
                continue
            ran.append(handle.fn())
            if handle.interval is not None and not handle.cancelled:
                self._seq += 1
                heapq.heappush(self._heap, (run_at + handle.interval, self._seq, handle))
        return ran


now = [0]
sched = InMemoryScheduler(clock=lambda: now[0])
h1 = sched.schedule(5, lambda: "ping", interval=10)
h2 = sched.schedule(8, lambda: "cancel-me")
h2.cancel()
now[0] = 16
print(sched.tick())  # ['ping', 'ping']
```

```javascript
// Task scheduler with O(1) lazy cancel & fixed-rate recurrence
// A sorted array keeps this short; the question below builds a real binary heap.
class InMemoryScheduler {
    #queue = []; // [runAt, seq, handle], earliest first
    #seq = 0;
    constructor(clock) { this.clock = clock; }

    #push(runAt, handle) {
        this.#queue.push([runAt, ++this.#seq, handle]);
        this.#queue.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    }
    schedule(delay, fn, interval = null) {
        if (interval !== null && interval <= 0) throw new Error("interval must be positive");
        const handle = { fn, interval, cancelled: false, cancel() { this.cancelled = true; } };
        this.#push(this.clock() + delay, handle);
        return handle;
    }
    tick() {
        const ran = [];
        while (this.#queue.length && this.#queue[0][0] <= this.clock()) {
            const [runAt, , handle] = this.#queue.shift();
            if (handle.cancelled) continue;
            ran.push(handle.fn());
            if (handle.interval !== null && !handle.cancelled) this.#push(runAt + handle.interval, handle);
        }
        return ran;
    }
}

let now = 0;
const sched = new InMemoryScheduler(() => now);
sched.schedule(5, () => "ping", 10);
sched.schedule(8, () => "cancel-me").cancel();
now = 16;
console.log(sched.tick());  // [ 'ping', 'ping' ]
```

- **Strength — `O(log N)` scheduling, `O(1)` cancellation, zero busy-waiting.**
- **Weakness — Lazy tombstones stay in RAM until their scheduled `run_at` arrives** (compact heap only if cancelled count exceeds 50% of heap size).

### Questions

1. Delayed & Recurring Task Scheduler: Linear Scan vs Min-Heap + Lazy Cancel **T(log N) vs T(N)**

```text
Implement a TaskScheduler supporting schedule_once(delay, fn), schedule_fixed_rate(delay, period, fn),
cancel(handle), and run_due(now).
Compare (1) scanning an unsorted task list on every tick vs (2) a Min-Heap with monotonic
tie-breakers and O(1) lazy cancellation.
```

#### 1. Unsorted List Poll Scan (Baseline) **T(N) per Tick · Poor at Scale**

Inspecting every registered task on every clock tick degrades linearly as thousands of future jobs accumulate.

```python
# Approach 1: Linear scan over all tasks every tick (O(N) even when 0 tasks are due)
class LinearScheduler:
    def __init__(self):
        self.tasks = []

    def schedule_once(self, run_at, name):
        self.tasks.append([run_at, name, False])

    def run_due(self, now):
        due = []
        for t in self.tasks:
            if not t[2] and t[0] <= now:
                t[2] = True
                due.append((t[0], t[1]))
        return [name for _, name in sorted(due)]  # earliest run_at first


s = LinearScheduler()
s.schedule_once(10, "B"); s.schedule_once(5, "A"); s.schedule_once(20, "C")
print(s.run_due(12))  # ['A', 'B']
# Time Complexity: O(N) per tick regardless of how many tasks are actually due.
```

```javascript
// Approach 1: Linear scan over all tasks every tick
class LinearScheduler {
    constructor() { this.tasks = []; }
    scheduleOnce(runAt, name) { this.tasks.push({ runAt, name, done: false }); }
    runDue(now) {
        const due = [];
        for (const t of this.tasks) {
            if (!t.done && t.runAt <= now) { t.done = true; due.push(t); }
        }
        return due.sort((a, b) => a.runAt - b.runAt).map((t) => t.name);  // earliest runAt first
    }
}
const s = new LinearScheduler();
s.scheduleOnce(10, "B"); s.scheduleOnce(5, "A"); s.scheduleOnce(20, "C");
console.log(JSON.stringify(s.runDue(12)));  // ["A","B"]
// Time Complexity: O(N) per tick even if nothing is due.
```

#### 2. Min-Heap Scheduler with Fixed-Rate, Fixed-Delay & Lazy Cancel (Optimal) **T(K log N) for K Due Tasks**

Only pops tasks whose `run_at <= now`, skips cancelled handles in `O(1)`, and reschedules recurring jobs cleanly according to `fixed_rate` vs `fixed_delay`.

```python
# Approach 2: Min-Heap scheduler with fixed-rate / fixed-delay modes & O(1) lazy cancellation
import heapq


class ScheduledTask:
    def __init__(self, name, period=None, mode="once", duration=0):
        self.name = name
        self.period = period
        self.mode = mode  # "once" | "fixed_rate" | "fixed_delay"
        self.duration = duration
        self.cancelled = False


class HeapScheduler:
    def __init__(self):
        self._heap = []
        self._seq = 0

    def submit(self, run_at, task):
        self._seq += 1
        heapq.heappush(self._heap, (run_at, self._seq, task))
        return task

    def run_until(self, now):
        executed = []
        while self._heap and self._heap[0][0] <= now:
            run_at, _, task = heapq.heappop(self._heap)
            if task.cancelled:
                continue
            executed.append((run_at, task.name))
            if task.mode == "fixed_rate":
                self.submit(run_at + task.period, task)
            elif task.mode == "fixed_delay":
                self.submit(run_at + task.duration + task.period, task)
        return executed


sched = HeapScheduler()
sched.submit(0, ScheduledTask("rate", period=10, mode="fixed_rate", duration=3))
sched.submit(0, ScheduledTask("delay", period=10, mode="fixed_delay", duration=3))
c = sched.submit(5, ScheduledTask("ghost"))
c.cancelled = True
print(sched.run_until(20))  # [(0, 'rate'), (0, 'delay'), (10, 'rate'), (13, 'delay'), (20, 'rate')]
# Time Complexity: O(log N) per submit/pop; O(1) lazy cancellation.
```

```javascript
// Approach 2: Binary Min-Heap scheduler with fixed_rate / fixed_delay & O(1) cancel
class MinHeap {
    constructor() { this.a = []; }
    push(x) {
        this.a.push(x);
        let i = this.a.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.a[p].runAt < this.a[i].runAt || (this.a[p].runAt === this.a[i].runAt && this.a[p].seq < this.a[i].seq)) break;
            [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
            i = p;
        }
    }
    peek() { return this.a[0]; }
    pop() {
        const top = this.a[0], last = this.a.pop();
        if (this.a.length) {
            this.a[0] = last;
            let i = 0;
            while (true) {
                let s = i, l = 2 * i + 1, r = 2 * i + 2;
                const cmp = (x, y) => x.runAt < y.runAt || (x.runAt === y.runAt && x.seq < y.seq);
                if (l < this.a.length && cmp(this.a[l], this.a[s])) s = l;
                if (r < this.a.length && cmp(this.a[r], this.a[s])) s = r;
                if (s === i) break;
                [this.a[i], this.a[s]] = [this.a[s], this.a[i]];
                i = s;
            }
        }
        return top;
    }
}

class HeapScheduler {
    constructor() { this.heap = new MinHeap(); this.seq = 0; }
    submit(runAt, task) { this.heap.push({ runAt, seq: ++this.seq, task }); return task; }
    runUntil(now) {
        const out = [];
        while (this.heap.peek() && this.heap.peek().runAt <= now) {
            const { runAt, task } = this.heap.pop();
            if (task.cancelled) continue;
            out.push([runAt, task.name]);
            if (task.mode === "fixed_rate") this.submit(runAt + task.period, task);
            else if (task.mode === "fixed_delay") this.submit(runAt + task.duration + task.period, task);
        }
        return out;
    }
}

const sched = new HeapScheduler();
sched.submit(0, { name: "rate", period: 10, mode: "fixed_rate", duration: 3, cancelled: false });
sched.submit(0, { name: "delay", period: 10, mode: "fixed_delay", duration: 3, cancelled: false });
const ghost = sched.submit(5, { name: "ghost", mode: "once", cancelled: false });
ghost.cancelled = true;
console.log(JSON.stringify(sched.runUntil(20)));  // [[0,"rate"],[0,"delay"],[10,"rate"],[13,"delay"],[20,"rate"]]
// Time Complexity: O(log N) per submit/pop; O(1) lazy cancellation.
```

> **Interactive animation:** `q-scheduler-heap-recurrence`

2. Build a Thread Pool from Scratch **Workers + Queue + Shutdown**

```text
Implement a pool with N workers: submit(fn) returns a handle whose result() waits for the answer (or
re-raises the error), and shutdown() finishes queued work. In JavaScript, build the async twin:
run at most N tasks at a time.
```

#### Answer: N loops that share one queue **Queue + Future + Stop Signal**

1. Each worker loops: take a job, run it, store the result **or the error**.
2. A job that throws must not kill its worker, or the pool slowly shrinks to nothing.
3. To stop, put one stop signal per worker at the end of the queue, so all earlier work finishes first.

```python
import queue
import threading


class Future:
    def __init__(self):
        self._done, self._value, self._error = threading.Event(), None, None

    def run(self, fn):
        try:
            self._value = fn()
        except Exception as err:  # keep the error for the caller; the worker lives on
            self._error = err
        self._done.set()

    def result(self):
        self._done.wait()
        if self._error:
            raise self._error
        return self._value


class ThreadPool:
    _STOP = object()

    def __init__(self, size):
        self._jobs, self._open = queue.Queue(), True
        self._workers = [threading.Thread(target=self._work) for _ in range(size)]
        for w in self._workers:
            w.start()

    def _work(self):
        while (job := self._jobs.get()) is not self._STOP:
            future, fn = job
            future.run(fn)

    def submit(self, fn):
        if not self._open:
            raise RuntimeError("pool is shut down")
        future = Future()
        self._jobs.put((future, fn))
        return future

    def shutdown(self):
        self._open = False
        for _ in self._workers:
            self._jobs.put(self._STOP)  # behind all queued work
        for w in self._workers:
            w.join()


pool = ThreadPool(2)
squares = [pool.submit(lambda n=n: n * n) for n in range(5)]
broken = pool.submit(lambda: 1 / 0)
pool.shutdown()
print([f.result() for f in squares])  # [0, 1, 4, 9, 16]
try:
    broken.result()
except ZeroDivisionError as err:
    print("error:", err)  # error: division by zero
```

```javascript
class TaskPool { // at most `size` tasks run at the same time
    #queue = [];
    #running = 0;
    constructor(size) { this.size = size; }

    submit(task) {
        return new Promise((resolve, reject) => {
            this.#queue.push({ task, resolve, reject });
            this.#next();
        });
    }
    async #next() {
        if (this.#running >= this.size || this.#queue.length === 0) return;
        const { task, resolve, reject } = this.#queue.shift();
        this.#running += 1;
        try { resolve(await task()); } catch (err) { reject(err); }
        this.#running -= 1; // also after an error, or the pool would shrink
        this.#next();
    }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let active = 0, peak = 0;
const square = (n) => async () => {
    peak = Math.max(peak, ++active);
    await sleep(5);
    active -= 1;
    return n * n;
};

const pool = new TaskPool(2);
(async () => {
    const broken = pool.submit(async () => { throw new Error("boom"); }).catch((err) => err.message);
    const squares = await Promise.all([0, 1, 2, 3, 4].map((n) => pool.submit(square(n))));
    console.log(squares, "peak:", peak, "|", await broken);  // [ 0, 1, 4, 9, 16 ] peak: 2 | boom
})();
```

**How many workers?** For work that keeps the CPU busy, about one per core. For work that mostly waits (network, disk), more: roughly `cores × (1 + wait time / compute time)`. In Python, use processes instead of threads for heavy computing, unless you run a free-threaded build.

3. The Laptop Slept Through Three Runs **Missed Schedules**

```text
A job runs every 10 minutes. The machine sleeps from 09:05 to 09:42, so the runs at 09:10, 09:20, 09:30
and 09:40 are missed. What should happen at 09:42? Give two policies and say when each is right.
```

#### Answer: Catch up, or skip to the newest **Decide per Job**

1. **Run every missed time (catch up).** Right when each run handles its *own* period, such as "build the report for 09:10–09:20".
2. **Run once, then continue on schedule (coalesce).** Right when a run means "bring things up to date", such as refreshing a cache or polling a mailbox. Four refreshes in a row help nobody.

Compute the next time from the **schedule**, not from "now". Otherwise the job drifts to 09:52, 10:02 and so on.

```python
def due_runs(next_run, period, now, policy):
    """Returns (run times to execute now, the next planned time)."""
    missed = []
    while next_run <= now:
        missed.append(next_run)
        next_run += period
    if policy == "coalesce":
        missed = missed[-1:]  # only the newest one
    return missed, next_run


# Minutes after 09:00
print(due_runs(10, 10, now=42, policy="catch_up"))  # ([10, 20, 30, 40], 50)
print(due_runs(10, 10, now=42, policy="coalesce"))  # ([40], 50)
print(due_runs(50, 10, now=42, policy="coalesce"))  # ([], 50)
```

```javascript
function dueRuns(nextRun, period, now, policy) {
    let missed = [];
    for (; nextRun <= now; nextRun += period) missed.push(nextRun);
    if (policy === "coalesce") missed = missed.slice(-1); // only the newest one
    return { missed, nextRun };
}

// Minutes after 09:00
console.log(dueRuns(10, 10, 42, "catch_up"));  // { missed: [ 10, 20, 30, 40 ], nextRun: 50 }
console.log(dueRuns(10, 10, 42, "coalesce"));  // { missed: [ 40 ], nextRun: 50 }
console.log(dueRuns(50, 10, 42, "coalesce"));  // { missed: [], nextRun: 50 }
```

Two more questions show experience. *May a run start while the last one is still going?* Usually not, so skip it and log it. *What does "every day at 02:30" mean when the clocks change?* That time can happen twice or not at all, so store the time zone and pick a rule.

---

<a id="25-pubsub-broker"></a>

## 25. In-Memory Pub/Sub Broker & Consumer Groups

### Theory

- **Core Model** `Append-Only Log + Per-Subscriber Offset` <!-- great -->
- **Replay** `reset_offset(topic, group, idx)` <!-- great -->
- **Fault Isolation** `Dead-Letter Queue (DLQ)` <!-- good -->
- **Key Difference** `Fan-Out Groups vs Competing Workers` <!-- good -->

A naive Observer list (`for cb in listeners: cb(msg)`) breaks down fast: slow subscribers stall publishers, missed messages can't be replayed, and failed deliveries vanish forever. Modeling an **In-Memory Pub/Sub Broker** like Kafka/NATS with an **append-only topic log** and **explicit subscriber offsets** solves all three cleanly.

1. **Topics own an immutable append-only message log (`messages[0..N-1]`).** Publishing simply appends `Message(offset, key, payload)` in `O(1)` and never mutates prior entries.
2. **Subscribers / Consumer Groups track their own `next_offset` independently:**
   - **Pub/Sub Fan-Out (different groups):** Group `"email"` and Group `"analytics"` each keep their own offset, so *every* group receives every message independently.
   - **Competing Consumers (workers inside ONE group):** Multiple workers share one group's progress so each message is processed by **one** worker in that group. Kafka does this by splitting the topic into partitions and giving each partition to one worker (Question 2).
3. **Replay & Slow-Consumer Isolation:** Because messages remain in the append-only log (up to retention limit), a slow or restarted consumer reads at its own pace without blocking publishers or faster groups — and can rewind `reset_offset(0)` to replay history!
4. **Retries + Dead-Letter Queue (DLQ):** When a consumer fails to process message `offset`, try it up to `max_attempts` times and then route the poison pill to a dedicated `DLQ` instead of infinitely blocking the partition offset.

#### Append-Only Topic Log + Independent Offsets

```text
  Topic "orders":  [0: Ord1] [1: Ord2] [2: Ord3] [3: Ord4]
                                 ▲                   ▲
                     Group "billing" (off=1)   Group "email" (off=3)
                                               (independent speeds + replay!)
```

> **Analogy** 🎬
>
> **Picture it — a shared newspaper archive with personal bookmarks**
>
> Instead of shouting news once into a room where anyone who stepped out misses it, the publisher files numbered issues on a shelf (append-only log). Each reader keeps their own bookmark (offset), reads at their own speed, and can flip back to Issue #1 anytime.

> **Interactive animation:** `lld-pubsub-offsets`

#### Class Diagram of the Broker

> **Structure diagram:** `pubsub-broker` — Messages live in the topic. Each consumer group keeps only its own position, so groups never disturb each other.

#### When to Use It & How to Approach Problems with It

1. **Never invoke subscriber callbacks inside the topic's publish lock.** Append under lock, release, and let consumer loops poll/drain asynchronously.
2. **Always support `ack(offset)` and `reset_offset(offset)`** cleanly so consumers achieve at-least-once delivery with idempotent handlers.

```python
# Append-only Topic Log with independent consumer-group offsets and replay.
# poll() moves the offset at once, so a crash after poll() skips messages (at-most-once).
# Question 3 shows how to commit after the work instead.
class Topic:
    def __init__(self, name):
        self.name = name
        self._log = []
        self._offsets = {}  # group -> next_offset

    def publish(self, payload):
        offset = len(self._log)
        self._log.append((offset, payload))
        return offset

    def poll(self, group, max_items=1):
        pos = self._offsets.get(group, 0)
        batch = self._log[pos : pos + max_items]
        self._offsets[group] = pos + len(batch)
        return batch

    def reset_offset(self, group, offset=0):
        self._offsets[group] = max(0, min(offset, len(self._log)))


t = Topic("orders")
t.publish("O1"); t.publish("O2"); t.publish("O3")
print(t.poll("email", 2), t.poll("billing", 1))  # [(0, 'O1'), (1, 'O2')] [(0, 'O1')]
t.reset_offset("email", 0)
print(t.poll("email", 1))  # [(0, 'O1')]
```

```javascript
// Append-only Topic Log with independent consumer-group offsets and replay.
// poll() moves the offset at once, so a crash after poll() skips messages (at-most-once).
class Topic {
    #log = [];
    #offsets = new Map(); // group -> next offset
    publish(payload) { return this.#log.push(payload) - 1; }
    poll(group, maxItems = 1) {
        const pos = this.#offsets.get(group) ?? 0;
        const batch = this.#log.slice(pos, pos + maxItems);
        this.#offsets.set(group, pos + batch.length);
        return batch;
    }
    resetOffset(group, offset = 0) { this.#offsets.set(group, Math.max(0, Math.min(offset, this.#log.length))); }
}

const t = new Topic();
for (const order of ["O1", "O2", "O3"]) t.publish(order);
console.log(t.poll("email", 2), t.poll("billing", 1));  // [ 'O1', 'O2' ] [ 'O1' ]
t.resetOffset("email", 0);
console.log(t.poll("email", 1));  // [ 'O1' ]
```

- **Strength — Decouples publisher speed from consumer speed; trivial replay and fan-out.**
- **Weakness — Unbounded retention grows RAM forever** unless capped by ring-buffer/retention window.

### Questions

1. In-Memory Broker with Consumer Groups, Offset Replay & Dead-Letter Queue **Offsets + DLQ Isolation**

```text
Build a Broker supporting create_topic, publish, subscribe(topic, group, handler),
poll_group(topic, group) with max_attempts -> DLQ, and reset_offset for replay.
Compare (1) direct push Observer list vs (2) offset-tracked log + DLQ poison-pill isolation.
```

#### 1. Direct Push Observer List (Baseline) **No Replay · Poison Pill Blocks**

Pushing straight into callbacks loses history for late subscribers and lets one failing handler disrupt delivery.

```python
# Approach 1: Simple synchronous push Observer (no offset history, no replay)
class SimplePushBus:
    def __init__(self):
        self.subs = {}

    def subscribe(self, topic, fn):
        self.subs.setdefault(topic, []).append(fn)

    def publish(self, topic, msg):
        for fn in self.subs.get(topic, ()):
            fn(msg)


seen = []
bus = SimplePushBus()
bus.publish("events", "missed-before-sub")
bus.subscribe("events", seen.append)
bus.publish("events", "live-msg")
print(seen)  # ['live-msg']
# Trade-off: Late subscribers miss earlier events; zero replay or DLQ support.
```

```javascript
// Approach 1: Synchronous push Observer (no history, no replay)
class SimplePushBus {
    constructor() { this.subs = new Map(); }
    subscribe(topic, fn) {
        if (!this.subs.has(topic)) this.subs.set(topic, []);
        this.subs.get(topic).push(fn);
    }
    publish(topic, msg) { for (const fn of this.subs.get(topic) ?? []) fn(msg); }
}
const seen = [];
const bus = new SimplePushBus();
bus.publish("events", "missed-before-sub");
bus.subscribe("events", (m) => seen.push(m));
bus.publish("events", "live-msg");
console.log(JSON.stringify(seen));  // ["live-msg"]
// Trade-off: No offset tracking, no replay, and slow handlers block publishers.
```

#### 2. Offset-Tracked Broker with Retries, Replay & DLQ (Optimal) **Fault-Isolated · Replayable**

Each consumer group maintains its own offset cursor. A failing message gets `max_attempts` tries before moving to the group's DLQ so subsequent valid messages keep flowing without stalling.

```python
# Approach 2: Offset-tracked Pub/Sub Broker with retry budget, DLQ & offset replay
class OffsetBroker:
    def __init__(self, max_attempts=2):
        self._topics = {}   # topic -> list[msg]
        self._offsets = {}  # (topic, group) -> int
        self._max_attempts = max_attempts
        self.dlq = []       # list[(topic, group, offset, msg, err)]

    def publish(self, topic, msg):
        log = self._topics.setdefault(topic, [])
        log.append(msg)
        return len(log) - 1

    def reset_offset(self, topic, group, offset=0):
        self._offsets[(topic, group)] = offset

    def drain(self, topic, group, handler):
        log = self._topics.get(topic, [])
        pos = self._offsets.get((topic, group), 0)
        delivered = []
        while pos < len(log):
            msg = log[pos]
            ok, last_err = False, ""
            for _ in range(self._max_attempts):
                try:
                    handler(msg)
                    ok = True
                    break
                except Exception as e:
                    last_err = str(e)
            if ok:
                delivered.append(msg)
            else:
                self.dlq.append((topic, group, pos, msg, last_err))
            pos += 1
        self._offsets[(topic, group)] = pos
        return delivered


broker = OffsetBroker(max_attempts=2)
broker.publish("pay", "OK-1"); broker.publish("pay", "POISON"); broker.publish("pay", "OK-2")
def handle(m):
    if m == "POISON":
        raise ValueError("bad payload")
out = broker.drain("pay", "ledger", handle)
print(out, "dlq=", [(x[2], x[3]) for x in broker.dlq])  # ['OK-1', 'OK-2'] dlq= [(1, 'POISON')]
# Trade-off: Poison pills move to DLQ instead of stalling the whole topic; offsets enable full replay.
```

```javascript
// Approach 2: Offset-tracked Pub/Sub Broker with retries, DLQ & replay
class OffsetBroker {
    constructor(maxAttempts = 2) {
        this.topics = new Map();
        this.offsets = new Map();
        this.maxAttempts = maxAttempts;
        this.dlq = [];
    }
    publish(topic, msg) {
        if (!this.topics.has(topic)) this.topics.set(topic, []);
        const log = this.topics.get(topic);
        log.push(msg);
        return log.length - 1;
    }
    resetOffset(topic, group, offset = 0) { this.offsets.set(`${topic}:${group}`, offset); }
    drain(topic, group, handler) {
        const log = this.topics.get(topic) ?? [];
        const key = `${topic}:${group}`;
        let pos = this.offsets.get(key) ?? 0;
        const delivered = [];
        while (pos < log.length) {
            const msg = log[pos];
            let ok = false, errMsg = "";
            for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
                try { handler(msg); ok = true; break; } catch (e) { errMsg = e.message; }
            }
            if (ok) delivered.push(msg);
            else this.dlq.push([pos, msg, errMsg]);
            pos++;
        }
        this.offsets.set(key, pos);
        return delivered;
    }
}

const broker = new OffsetBroker(2);
broker.publish("pay", "OK-1"); broker.publish("pay", "POISON"); broker.publish("pay", "OK-2");
const out = broker.drain("pay", "ledger", (m) => { if (m === "POISON") throw new Error("bad"); });
console.log(JSON.stringify(out), "dlq=", JSON.stringify(broker.dlq.map(([o, m]) => [o, m])));  // ["OK-1","OK-2"] dlq= [[1,"POISON"]]
// Trade-off: Poison pill isolated to DLQ; consumer groups progress & replay independently.
```

> **Interactive animation:** `q-pubsub-dlq-offsets`

2. Keep Each Customer's Messages in Order with Three Workers **Partitions**

```text
Messages for one customer must be handled in order: "created", then "paid". With one queue and three
workers, "paid" can overtake "created". Add parallel workers without losing the order per customer.
```

#### Answer: Same key, same partition, one worker per partition **Order per Key, Not Overall**

Split the topic into partitions and choose one with `hash(key) % partitions`. All messages of one customer land in the same partition, and each partition belongs to exactly one worker. Order between *different* customers is lost, and nobody needs it.

```python
import zlib


class PartitionedTopic:
    def __init__(self, partitions):
        self.partitions = [[] for _ in range(partitions)]

    def publish(self, key, value):
        p = zlib.crc32(key.encode()) % len(self.partitions)  # stable: hash() changes per process
        self.partitions[p].append((key, value))


def assign(partition_count, workers):
    owners = {w: [] for w in workers}
    for p in range(partition_count):
        owners[workers[p % len(workers)]].append(p)
    return owners


topic = PartitionedTopic(4)
for step in ("created", "paid"):
    for customer in ("ana", "ben", "cy"):
        topic.publish(customer, step)
print([[v for k, v in p if k == "ana"] for p in topic.partitions if any(k == "ana" for k, _ in p)])  # [['created', 'paid']]
print(assign(4, ["w1", "w2", "w3"]))  # {'w1': [0, 3], 'w2': [1], 'w3': [2]}
print(assign(4, ["w1", "w2", "w3", "w4", "w5"])["w5"])  # []
```

```javascript
function stableHash(key) { // FNV-1a: the same key always gives the same number
    let h = 2166136261;
    for (const ch of key) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return h >>> 0;
}

class PartitionedTopic {
    constructor(count) { this.partitions = Array.from({ length: count }, () => []); }
    publish(key, value) { this.partitions[stableHash(key) % this.partitions.length].push([key, value]); }
}

function assign(partitionCount, workers) {
    const owners = Object.fromEntries(workers.map((w) => [w, []]));
    for (let p = 0; p < partitionCount; p++) owners[workers[p % workers.length]].push(p);
    return owners;
}

const topic = new PartitionedTopic(4);
for (const step of ["created", "paid"]) for (const customer of ["ana", "ben", "cy"]) topic.publish(customer, step);
const homes = topic.partitions.filter((p) => p.some(([k]) => k === "ana"));
console.log(homes.map((p) => p.filter(([k]) => k === "ana").map(([, v]) => v)));  // [ [ 'created', 'paid' ] ]
console.log(assign(4, ["w1", "w2", "w3"]));  // { w1: [ 0, 3 ], w2: [ 1 ], w3: [ 2 ] }
console.log(assign(4, ["w1", "w2", "w3", "w4", "w5"]).w5);  // []
```

1. **More workers than partitions is wasted money.** The last line shows a fifth worker with nothing to do. The partition count is your limit on parallel work.
2. **Adding partitions later moves keys,** which can break the order for a while. Start with more than you need.
3. **One very busy customer** still fills one partition. Splitting that key means giving up its order.

3. The Worker Crashed: Lost Message or Double Message? **When to Commit the Offset**

```text
A worker reads message M2, crashes in the middle, and restarts. Show what happens when the offset is
saved BEFORE the work and when it is saved AFTER. Which one do you want for sending invoices?
```

#### Answer: Before = may lose, after = may repeat **Pick "After" and Make Work Repeatable**

No order of these two steps is perfect, because the crash can come between them. Losing an invoice is worse than handling it twice, so save the offset **after** the work, and make the work safe to repeat.

```python
def consume(log, state, commit_first, crash_on=None):
    while state["offset"] < len(log):
        msg = log[state["offset"]]
        if commit_first:
            state["offset"] += 1
            if msg == crash_on:
                return  # crash: the offset moved on, but the work was never done
            state["sent"].append(msg)
        else:
            state["sent"].append(msg)
            if msg == crash_on:
                return  # crash: the work was done, but the offset did not move
            state["offset"] += 1


log = ["M1", "M2", "M3"]
for commit_first in (True, False):
    state = {"offset": 0, "sent": []}
    consume(log, state, commit_first, crash_on="M2")
    consume(log, state, commit_first)  # restart
    print("before" if commit_first else "after ", state["sent"])
# before ['M1', 'M3']
# after  ['M1', 'M2', 'M2', 'M3']


sent = {}  # idempotent handler: the message ID is the key, so a repeat changes nothing
for msg in ["M1", "M2", "M2", "M3"]:
    sent.setdefault(msg, f"invoice for {msg}")
print(len(sent))  # 3
```

```javascript
function consume(log, state, { commitFirst, crashOn = null }) {
    while (state.offset < log.length) {
        const msg = log[state.offset];
        if (commitFirst) {
            state.offset += 1;
            if (msg === crashOn) return; // crash: the offset moved on, but the work was never done
            state.sent.push(msg);
        } else {
            state.sent.push(msg);
            if (msg === crashOn) return; // crash: the work was done, but the offset did not move
            state.offset += 1;
        }
    }
}

const log = ["M1", "M2", "M3"];
for (const commitFirst of [true, false]) {
    const state = { offset: 0, sent: [] };
    consume(log, state, { commitFirst, crashOn: "M2" });
    consume(log, state, { commitFirst }); // restart
    console.log(commitFirst ? "before" : "after ", state.sent);
}
// before [ 'M1', 'M3' ]
// after  [ 'M1', 'M2', 'M2', 'M3' ]
```

"Exactly once" in a product's marketing usually means the second choice plus a check for repeats. If both the offset and the result live in the same database, you can save them in one transaction, and then the effect really happens once.

---

<a id="26-rules-and-notification-engine"></a>

## 26. Rule-Driven Pricing, Promotion & Notification Engine

### Theory

- **Core Pattern** `Specification + Rule Pipeline` <!-- great -->
- **Composability** `And / Or / Not Combinators` <!-- great -->
- **Explainability** `Audit Trail of Applied Rules` <!-- good -->
- **Notification** `Template + Preference + Channel Port` <!-- good -->

Real-world commerce and platform LLD constantly revolves around **dynamic business rules**: *"Apply 15% off if cart ≥ \$100 AND user is VIP AND NOT already using a clearance coupon, capped at \$30 — and explain why each promo applied or failed."* Hardcoding nested `if` trees is unmaintainable; combining **Specification** (boolean eligibility trees) with an ordered **Rule Engine** solves it cleanly.

1. **Specification Pattern (Evans & Fowler) turns eligibility predicates into composable trees:**
   - Every rule implements `is_satisfied_by(ctx) -> bool`.
   - Combinators `AndSpec(a, b)`, `OrSpec(a, b)`, `NotSpec(a)` let product teams build arbitrarily rich conditions without writing new custom classes for every combination.
2. **Separate Eligibility (`Spec`) from Effect (`Action`) and Conflict Resolution (`Policy`):**
   - `PromoRule(id, priority, spec, discount_fn, stackable)`.
   - Sort candidate rules by `priority`; resolve conflicts explicitly (`BEST_SINGLE` vs `STACKABLE_ORDER`), and floor net price at `0` (invariant: never pay a customer negative money!).
3. **Return an explainable `PricingBreakdown(subtotal, applied_rules, total)`** — never just a bare integer — so checkout UIs, invoices, and customer support can explain *why* the total is \$85.
4. **Apply the same composable design to Multi-Channel Notification Engines:** `Eligibility/Preference Filter` → `Template Renderer` → `Channel Adapter (Email/SMS/Push)` → `Retry/Fallback Policy`.

#### Specification Tree + Explainable Rule Pipeline

```text
  Eligibility Spec Tree:
        AND
       /   \
  MinCart(100)  OR
               /  \
          IsVIP    FirstOrder

  Rule Pipeline:  [Subtotal] ──► Rule 1 (if spec) ──► Rule 2 (if stackable & spec) ──► Breakdown
```

> **Analogy** 🎬
>
> **Picture it — Lego logic gates feeding an itemized receipt**
>
> Instead of welding custom metal brackets for every marketing campaign, Specification gives you reusable snap-together `AND`/`OR`/`NOT` blocks, and the pipeline prints every discount line cleanly on the receipt.

> **Interactive animation:** `lld-rules-spec-pipeline`

#### Class Diagram of the Rule Engine

> **Structure diagram:** `rule-engine` — A rule joins a condition with an action. `AndSpec` is itself a condition, so conditions can be nested as deep as you like.

#### When to Use It & How to Approach Problems with It

1. **Keep `PricingContext` immutable** during rule evaluation (pass current running subtotal cleanly) so rule order bugs are easy to trace and reproduce.
2. **Always define conflict resolution upfront:** Can two coupons stack? Do percentage discounts apply before or after flat coupons?

```python
# Composable Specification combinators + explainable PromoRule evaluation
class Spec:
    def check(self, ctx): raise NotImplementedError
    def __and__(self, other): return AndSpec(self, other)
    def __or__(self, other): return OrSpec(self, other)
    def __invert__(self): return NotSpec(self)


class AndSpec(Spec):
    def __init__(self, a, b): self.a, self.b = a, b
    def check(self, ctx): return self.a.check(ctx) and self.b.check(ctx)


class OrSpec(Spec):
    def __init__(self, a, b): self.a, self.b = a, b
    def check(self, ctx): return self.a.check(ctx) or self.b.check(ctx)


class NotSpec(Spec):
    def __init__(self, a): self.a = a
    def check(self, ctx): return not self.a.check(ctx)


class FnSpec(Spec):
    def __init__(self, fn): self.fn = fn
    def check(self, ctx): return self.fn(ctx)


eligible = FnSpec(lambda c: c["subtotal"] >= 5000) & (
    FnSpec(lambda c: c["vip"]) | FnSpec(lambda c: c["first_order"])
) & ~FnSpec(lambda c: c["clearance"])
print(eligible.check({"subtotal": 6000, "vip": True, "first_order": False, "clearance": False}))  # True
print(eligible.check({"subtotal": 6000, "vip": True, "first_order": False, "clearance": True}))   # False
```

```javascript
// Composable Specification combinators: plain functions are enough in JavaScript
const and = (...specs) => (ctx) => specs.every((s) => s(ctx));
const or = (...specs) => (ctx) => specs.some((s) => s(ctx));
const not = (spec) => (ctx) => !spec(ctx);

const minCart = (cents) => (c) => c.subtotal >= cents;
const isVip = (c) => c.vip;
const isFirstOrder = (c) => c.firstOrder;
const hasClearance = (c) => c.clearance;

const eligible = and(minCart(5000), or(isVip, isFirstOrder), not(hasClearance));
console.log(eligible({ subtotal: 6000, vip: true, firstOrder: false, clearance: false }));  // true
console.log(eligible({ subtotal: 6000, vip: true, firstOrder: false, clearance: true }));   // false
```

- **Strength — Infinite rule combinations from a tiny library of atomic specs, with full explainability.**
- **Weakness — Over-abstracting into a generic DSL when you only have 2 static rules violates YAGNI.**

### Questions

1. Explainable Promotion Engine: Stackable vs Best-Single Conflict Resolution **Specification + Audit Trail**

```text
Given a cart context and a list of PromoRules (each with id, spec, discount_fn, stackable),
compute the final price and itemized audit trail.
Compare (1) best-single non-stackable selection vs (2) priority-ordered stackable pipeline
with a floor-at-zero invariant.
```

#### 1. Best-Single Non-Stackable Evaluator **Max Savings · 1 Rule Applied**

Evaluates every eligible rule against the original subtotal and picks the single rule yielding the largest discount.

```python
# Approach 1: Best-single promotion selector (picks highest saving among eligible rules)
def apply_best_single(ctx, rules):
    best_id, best_off = None, 0
    for r in rules:
        if r["spec"](ctx):
            off = min(ctx["subtotal"], r["discount"](ctx["subtotal"]))
            if off > best_off:
                best_id, best_off = r["id"], off
    return {"total": ctx["subtotal"] - best_off, "applied": [best_id] if best_id else []}


rules = [
    {"id": "VIP15", "spec": lambda c: c["vip"], "discount": lambda s: round(s * 0.15)},
    {"id": "FLAT10", "spec": lambda c: c["subtotal"] >= 4000, "discount": lambda s: 1000},
]
print(apply_best_single({"subtotal": 5000, "vip": True}, rules))  # {'total': 4000, 'applied': ['FLAT10']}
# Trade-off: Guarantees customer gets best single deal without unbounded discount stacking.
```

```javascript
// Approach 1: Best-single promotion selector
function applyBestSingle(ctx, rules) {
    let bestId = null, bestOff = 0;
    for (const r of rules) {
        if (r.spec(ctx)) {
            const off = Math.min(ctx.subtotal, r.discount(ctx.subtotal));
            if (off > bestOff) { bestId = r.id; bestOff = off; }
        }
    }
    return { total: ctx.subtotal - bestOff, applied: bestId ? [bestId] : [] };
}

const rules = [
    { id: "VIP15", spec: (c) => c.vip, discount: (s) => Math.round(s * 0.15) },
    { id: "FLAT10", spec: (c) => c.subtotal >= 4000, discount: () => 1000 },
];
console.log(JSON.stringify(applyBestSingle({ subtotal: 5000, vip: true }, rules)));  // {"total":4000,"applied":["FLAT10"]}
// Trade-off: Deterministic best single discount with zero unintended stacking.
```

#### 2. Priority-Ordered Stackable Pipeline with Itemized Breakdown (Optimal) **Explainable · Floor >= 0**

Evaluates rules in priority order; stops chaining after a non-stackable rule, floors total at 0, and emits an audit line for every applied rule.

```python
# Approach 2: Priority-ordered stackable rule pipeline with full audit breakdown
def evaluate_promo_pipeline(ctx, rules):
    remaining = ctx["subtotal"]
    breakdown = []
    for r in sorted(rules, key=lambda x: x["priority"]):
        if not r["spec"](ctx):
            continue
        off = min(remaining, r["discount"](remaining))
        if off <= 0:
            continue
        remaining -= off
        breakdown.append((r["id"], off))
        if not r["stackable"]:
            break
    return {"total": remaining, "breakdown": breakdown}


rules = [
    {"id": "VIP15", "priority": 1, "stackable": True, "spec": lambda c: c["vip"], "discount": lambda s: round(s * 0.15)},
    {"id": "FLAT10", "priority": 2, "stackable": False, "spec": lambda c: c["subtotal"] >= 4000, "discount": lambda s: 1000},
    {"id": "EXTRA5", "priority": 3, "stackable": True, "spec": lambda c: True, "discount": lambda s: 500},
]
print(evaluate_promo_pipeline({"subtotal": 5000, "vip": True}, rules))  # {'total': 3250, 'breakdown': [('VIP15', 750), ('FLAT10', 1000)]}
# Trade-off: Priority order + stackable flag + itemized breakdown prevent negative totals & mystery math.
```

```javascript
// Approach 2: Priority-ordered stackable rule pipeline with itemized breakdown
function evaluatePromoPipeline(ctx, rules) {
    let remaining = ctx.subtotal;
    const breakdown = [];
    for (const r of [...rules].sort((a, b) => a.priority - b.priority)) {
        if (!r.spec(ctx)) continue;
        const off = Math.min(remaining, r.discount(remaining));
        if (off <= 0) continue;
        remaining -= off;
        breakdown.push([r.id, off]);
        if (!r.stackable) break;
    }
    return { total: remaining, breakdown };
}

const rules = [
    { id: "VIP15", priority: 1, stackable: true, spec: (c) => c.vip, discount: (s) => Math.round(s * 0.15) },
    { id: "FLAT10", priority: 2, stackable: false, spec: (c) => c.subtotal >= 4000, discount: () => 1000 },
    { id: "EXTRA5", priority: 3, stackable: true, spec: () => true, discount: () => 500 },
];
console.log(JSON.stringify(evaluatePromoPipeline({ subtotal: 5000, vip: true }, rules)));  // {"total":3250,"breakdown":[["VIP15",750],["FLAT10",1000]]}
// Trade-off: Transparent audit trail and explicit non-stackable termination guard.
```

> **Interactive animation:** `q-promo-rules-pipeline`

2. Notification Service: Preferences, Quiet Hours, Fallback **Pipeline of Small Decisions**

```text
send(user, message): respect opted-out categories, stay silent from 22:00 to 08:00 unless the message is
urgent, try the user's channels in order until one works, and say what happened and why.
```

#### Answer: Filter first, then try channels **Decision Is Data**

Keep the *decision* (pure, easy to test) apart from the *sending* (slow, can fail). Return a reason every time. "Why didn't I get this?" is the question your support team will ask most.

```python
def is_quiet(hour, start=22, end=8):
    return hour >= start or hour < end  # the range crosses midnight, hence "or"


def decide(prefs, message, hour):
    if message["category"] in prefs["muted"] and message["category"] != "security":
        return "SKIP", "muted by user"
    if is_quiet(hour) and not message["urgent"]:
        return "DELAY", "quiet hours until 08:00"
    return "SEND", ""


def notify(prefs, message, hour, channels):
    action, reason = decide(prefs, message, hour)
    if action != "SEND":
        return f"{action}: {reason}"
    failed = []
    for name in prefs["channels"]:
        try:
            channels[name](message["text"])
            return f"SENT by {name}" + (f" after {', '.join(failed)} failed" if failed else "")
        except ConnectionError:
            failed.append(name)
    return "FAILED: " + ", ".join(failed)


def push_down(text):
    raise ConnectionError


channels = {"push": push_down, "sms": lambda text: None}
prefs = {"muted": {"marketing"}, "channels": ["push", "sms"]}
offer = {"category": "marketing", "text": "Sale!", "urgent": False}
login = {"category": "security", "text": "New login", "urgent": True}
parcel = {"category": "orders", "text": "Shipped", "urgent": False}
for msg, hour in ((offer, 12), (parcel, 23), (parcel, 7), (login, 3)):
    print(notify(prefs, msg, hour, channels))
# SKIP: muted by user
# DELAY: quiet hours until 08:00
# DELAY: quiet hours until 08:00
# SENT by sms after push failed
```

```javascript
const isQuiet = (hour, start = 22, end = 8) => hour >= start || hour < end; // crosses midnight, hence ||

function decide(prefs, message, hour) {
    if (prefs.muted.has(message.category) && message.category !== "security") return ["SKIP", "muted by user"];
    if (isQuiet(hour) && !message.urgent) return ["DELAY", "quiet hours until 08:00"];
    return ["SEND", ""];
}

async function notify(prefs, message, hour, channels) {
    const [action, reason] = decide(prefs, message, hour);
    if (action !== "SEND") return `${action}: ${reason}`;
    const failed = [];
    for (const name of prefs.channels) {
        try {
            await channels[name](message.text);
            return `SENT by ${name}${failed.length ? ` after ${failed.join(", ")} failed` : ""}`;
        } catch { failed.push(name); }
    }
    return `FAILED: ${failed.join(", ")}`;
}

const channels = { push: async () => { throw new Error("down"); }, sms: async () => {} };
const prefs = { muted: new Set(["marketing"]), channels: ["push", "sms"] };
const offer = { category: "marketing", text: "Sale!", urgent: false };
const login = { category: "security", text: "New login", urgent: true };
const parcel = { category: "orders", text: "Shipped", urgent: false };
(async () => {
    for (const [msg, hour] of [[offer, 12], [parcel, 23], [parcel, 7], [login, 3]]) {
        console.log(await notify(prefs, msg, hour, channels));
    }
})();
// SKIP: muted by user
// DELAY: quiet hours until 08:00
// DELAY: quiet hours until 08:00
// SENT by sms after push failed
```

Use the user's **own** time zone for quiet hours. And give every message an ID, so that a retry after a crash does not text the user twice.

3. Feature Flags with a 20% Rollout **Stable Bucketing**

```text
is_enabled(flag, user): off for everyone, on for listed users, or on for a percentage of users. The same
user must always get the same answer, and going from 20% to 50% must not switch anyone off.
```

#### Answer: Hash the user into a fixed bucket from 0 to 99 **O(1), Nothing Stored per User**

A random number gives a new answer on every request. A hash of `flag + user` gives each user a fixed bucket. "20%" means buckets 0–19, so raising it to 50% only **adds** buckets.

Put the flag name in the hash. Otherwise the same unlucky 20% of users would get every experiment.

```python
import hashlib


def bucket(flag, user):
    digest = hashlib.sha256(f"{flag}:{user}".encode()).digest()
    return int.from_bytes(digest[:4], "big") % 100


def is_enabled(flags, flag, user):
    rule = flags.get(flag)
    if rule is None or not rule["on"]:  # unknown flag: off, never an exception
        return False
    return user in rule.get("users", ()) or bucket(flag, user) < rule.get("percent", 0)


flags = {"new_cart": {"on": True, "users": {"tester"}, "percent": 20}}
users = [f"user-{i}" for i in range(10_000)]
at20 = {u for u in users if is_enabled(flags, "new_cart", u)}
flags["new_cart"]["percent"] = 50
at50 = {u for u in users if is_enabled(flags, "new_cart", u)}
print(len(at20), len(at50), at20 <= at50)  # 2040 5005 True
print(is_enabled(flags, "new_cart", "tester"), is_enabled(flags, "missing", "tester"))  # True False
```

```javascript
const { createHash } = require("node:crypto");

const bucket = (flag, user) => createHash("sha256").update(`${flag}:${user}`).digest().readUInt32BE(0) % 100;

function isEnabled(flags, flag, user) {
    const rule = flags[flag];
    if (!rule?.on) return false; // unknown flag: off, never an exception
    return (rule.users ?? []).includes(user) || bucket(flag, user) < (rule.percent ?? 0);
}

const flags = { new_cart: { on: true, users: ["tester"], percent: 20 } };
const users = Array.from({ length: 10_000 }, (_, i) => `user-${i}`);
const at20 = users.filter((u) => isEnabled(flags, "new_cart", u));
flags.new_cart.percent = 50;
const at50 = new Set(users.filter((u) => isEnabled(flags, "new_cart", u)));
console.log(at20.length, at50.size, at20.every((u) => at50.has(u)));  // 2040 5005 true
console.log(isEnabled(flags, "new_cart", "tester"), isEnabled(flags, "missing", "tester"));  // true false
```

Both languages give the same numbers, so a Python service and a Node service agree about every user. Delete a flag once it reaches 100%. Old flags are the quickest way to code that nobody dares to touch.

<a id="unit-6"></a>

## Unit 6 — Contention-Heavy Booking, Inventory & Dispatch Systems

Real-world systems where physical constraints, multi-actor state machines, temporary leases, time-interval overlaps, and spatial matching collide under high concurrency.

---

<a id="27-elevator-system"></a>

## 27. Elevator Control & Dispatch System

### Theory

- **Archetype** `Real-Time Directional Scheduler` <!-- great -->
- **Key Algorithm** `LOOK (Two-Heap Sweep)` <!-- great -->
- **Pluggable Seam** `DispatcherStrategy (Nearest / Same-Dir)` <!-- good -->
- **Safety Invariant** `Doors Closed While Moving` <!-- bad -->

An **Elevator Control System** is a classic two-layer LLD problem: a **Building Dispatcher** assigns external hall calls (`floor, UP/DOWN`) across `K` elevator cars, while each **ElevatorCar** maintains its own directional stop schedule and physical safety FSM (`IDLE`, `MOVING_UP`, `MOVING_DOWN`, `DOORS_OPEN`, `MAINTENANCE`).

1. **Why FCFS fails and LOOK wins:**
   - First-Come-First-Served (`FCFS`) ping-pongs wildly (`1 → 10 → 2 → 9`), wasting travel time and energy.
   - **LOOK Algorithm** sweeps in the current direction serving all stops ahead, and reverses as soon as no further requests remain in that direction (unlike classic SCAN, LOOK does *not* travel needlessly to the top/bottom floor if nobody asked for it!).
2. **Two-Heap Stop Queue inside each `ElevatorCar`:**
   - `up_stops`: **min-heap** (serves ascending floors above current position).
   - `down_stops`: **max-heap** (serves descending floors below current position).
   - Adding a stop is `O(log F)` (with a `set` to deduplicate repeated button presses!).
3. **Multi-Car Dispatch Strategy (Protected Variations):**
   - Score each eligible (non-maintenance, non-overloaded) car:
     - **Priority 1:** Car already moving *toward* the hall call in the *same* direction (cost = `|car.floor - call.floor|`).
     - **Priority 2:** `IDLE` car (cost = `|car.floor - call.floor|`).
     - **Priority 3:** Car moving away or opposite direction (penalized by distance to its turnaround floor + return distance).
4. **Safety & capacity invariants:** Reject movement while `doors_open` or `current_weight > max_weight`; bypass overloaded cars in the dispatcher automatically.

#### Multi-Car Elevator Architecture

```text
  HallButton(floor, dir) ──► ElevatorDispatcher (DispatchStrategy)
                                      │ selects lowest-cost car
                                      ▼
                     ElevatorCar[i] (FSM: IDLE/UP/DOWN/MAINTENANCE)
                       ├── up_stops   (min-heap)
                       └── down_stops (max-heap)
```

> **Analogy** 🎬
>
> **Picture it — a city bus loop vs a private taxi**
>
> FCFS behaves like one taxi ping-ponging across town for every passenger. LOOK behaves like a smart shuttle that picks up everyone heading North along the avenue, then turns around at the last North rider's stop to serve everyone heading South.

> **Interactive animation:** `lld-elevator-look`

#### Class Diagram of the Lift System

> **Structure diagram:** `elevator` — The dispatcher picks a car, and the car plans its own stops. The two change for different reasons, so they are separate.

#### When to Use It & How to Approach Problems with It

1. **Always separate `ExternalRequest(floor, dir)` from `InternalRequest(target_floor)`:** external hall calls go to `Dispatcher`; internal cabin buttons go directly to that `ElevatorCar`.
2. **Prevent duplicate stops** by pairing each heap with a deduplicating `set`.

```python
# LOOK sweep step order on one ElevatorCar using min-heap (UP) + max-heap (DOWN)
import heapq


class LookElevatorCar:
    def __init__(self, car_id, start_floor=1):
        self.car_id = car_id
        self.floor = start_floor
        self.direction = "UP"
        self._up = []     # min-heap
        self._down = []   # max-heap via negated floor
        self._seen = set()

    def add_stop(self, target):
        if target == self.floor or target in self._seen:
            return
        self._seen.add(target)
        if target > self.floor:
            heapq.heappush(self._up, target)
        else:
            heapq.heappush(self._down, -target)

    def run_all(self):
        visited = []
        while self._up or self._down:
            if self.direction == "UP":
                if self._up:
                    self.floor = heapq.heappop(self._up)
                    self._seen.remove(self.floor)
                    visited.append(self.floor)
                else:
                    self.direction = "DOWN"
            else:
                if self._down:
                    self.floor = -heapq.heappop(self._down)
                    self._seen.remove(self.floor)
                    visited.append(self.floor)
                else:
                    self.direction = "UP"
        return visited


car = LookElevatorCar("E1", start_floor=4)
for f in (7, 2, 5, 9, 1):
    car.add_stop(f)
print(car.run_all())  # [5, 7, 9, 2, 1]
```

```javascript
// LOOK sweep on one car: finish the current direction, then turn around
class LookElevatorCar {
    #stops = new Set(); // a Set ignores repeated button presses
    constructor(floor = 1) { this.floor = floor; this.direction = "UP"; }
    addStop(target) { if (target !== this.floor) this.#stops.add(target); }

    nextStop() {
        const above = [...this.#stops].filter((f) => f > this.floor);
        const below = [...this.#stops].filter((f) => f < this.floor);
        if (this.direction === "UP" && !above.length) this.direction = "DOWN";
        else if (this.direction === "DOWN" && !below.length) this.direction = "UP";
        const next = this.direction === "UP" ? Math.min(...above) : Math.max(...below);
        this.#stops.delete(next);
        this.floor = next;
        return next;
    }
    runAll() {
        const visited = [];
        while (this.#stops.size) visited.push(this.nextStop());
        return visited;
    }
}

const car = new LookElevatorCar(4);
for (const f of [7, 2, 5, 9, 1]) car.addStop(f);
console.log(car.runAll());  // [ 5, 7, 9, 2, 1 ]
// O(F) per stop here, which is fine for one building. Two heaps make it O(log F).
```

- **Strength — Dramatically cuts total floor travel vs FCFS and prevents starvation on both ends.**
- **Weakness — Extreme traffic on one direction can delay opposite-direction waiting calls** unless bounded by max-wait aging in the dispatcher.

### Questions

1. Multi-Elevator Dispatch: FCFS Ping-Pong vs Direction-Aware LOOK Dispatcher **Travel Distance + Dispatch Strategy**

```text
A passenger at floor 5 wants to go DOWN. E1 is at floor 6 moving UP to 10; E2 is IDLE at
floor 8; E3 is at floor 5 but in MAINTENANCE.
Compare (1) naive nearest-floor ignoring direction vs (2) direction-aware cost scoring
dispatcher.
```

#### 1. Naive Nearest-Car Dispatcher (Ignores Direction) **Suboptimal Turnarounds**

Picking solely by `abs(car.floor - call.floor)` assigns a `DOWN` call at floor 5 to a car already heading `UP` past 5 toward 10, causing unnecessary delay.

```python
# Approach 1: Nearest-car ignoring direction of travel
def dispatch_nearest(cars, call_floor):
    return min(cars, key=lambda c: abs(c["floor"] - call_floor))["id"]


cars = [
    {"id": "E1", "floor": 6, "dir": "UP", "furthest": 10},
    {"id": "E2", "floor": 8, "dir": "IDLE", "furthest": 8},
]
# Call at floor 5 going DOWN: E1 is closer (dist 1) but heading AWAY to 10!
print(dispatch_nearest(cars, 5))  # E1
# Trade-off: Ignores car momentum; E1 actually travels 4 up + 5 down = 9 floors vs E2's 3 floors!
```

```javascript
// Approach 1: Nearest-car ignoring direction of travel
function dispatchNearest(cars, callFloor) {
    return cars.reduce((best, c) => Math.abs(c.floor - callFloor) < Math.abs(best.floor - callFloor) ? c : best).id;
}
const cars = [
    { id: "E1", floor: 6, dir: "UP", furthest: 10 },
    { id: "E2", floor: 8, dir: "IDLE", furthest: 8 },
];
console.log(dispatchNearest(cars, 5));  // E1
// Trade-off: E1 travels 9 floors (6->10->5) while IDLE E2 was only 3 floors away!
```

#### 2. Direction-Aware Turnaround Cost Dispatcher (Optimal) **Minimum True ETA**

Estimates real floor-distance cost including turnaround distance whenever a car is moving away from the call or in the opposite direction, skipping cars in `MAINTENANCE`.

```python
# Approach 2: Direction-aware ETA cost dispatcher (accounts for turnaround distance)
def estimated_cost(car, call_floor, call_dir):
    if car["status"] != "ACTIVE":
        return float("inf")
    cur, d, end = car["floor"], car["dir"], car["furthest"]
    if d == "IDLE":
        return abs(cur - call_floor)
    if d == call_dir:
        if (d == "UP" and cur <= call_floor) or (d == "DOWN" and cur >= call_floor):
            return abs(cur - call_floor)  # On the way!
    # Must finish the current sweep to `end` before turning around to reach call_floor.
    # (A same-direction call the car has already passed really needs two turnarounds; add that leg for accuracy.)
    return abs(end - cur) + abs(end - call_floor)


def dispatch_smart(cars, call_floor, call_dir):
    return min(cars, key=lambda c: estimated_cost(c, call_floor, call_dir))["id"]


cars = [
    {"id": "E1", "floor": 6, "dir": "UP", "furthest": 10, "status": "ACTIVE"},
    {"id": "E2", "floor": 8, "dir": "IDLE", "furthest": 8, "status": "ACTIVE"},
    {"id": "E3", "floor": 5, "dir": "IDLE", "furthest": 5, "status": "MAINTENANCE"},
]
print(
    dispatch_smart(cars, 5, "DOWN"),
    estimated_cost(cars[0], 5, "DOWN"),
    estimated_cost(cars[1], 5, "DOWN"),
)  # E2 9 3
# Trade-off: Picks E2 (3 floors) over E1 (9 floors) and skips MAINTENANCE car E3.
```

```javascript
// Approach 2: Direction-aware ETA cost dispatcher (accounts for turnaround distance)
function estimatedCost(car, callFloor, callDir) {
    if (car.status !== "ACTIVE") return Infinity;
    const { floor: cur, dir: d, furthest: end } = car;
    if (d === "IDLE") return Math.abs(cur - callFloor);
    if (d === callDir && ((d === "UP" && cur <= callFloor) || (d === "DOWN" && cur >= callFloor))) {
        return Math.abs(cur - callFloor);
    }
    return Math.abs(end - cur) + Math.abs(end - callFloor);
}

const cars = [
    { id: "E1", floor: 6, dir: "UP", furthest: 10, status: "ACTIVE" },
    { id: "E2", floor: 8, dir: "IDLE", furthest: 8, status: "ACTIVE" },
    { id: "E3", floor: 5, dir: "IDLE", furthest: 5, status: "MAINTENANCE" },
];
const best = cars.reduce((a, b) => estimatedCost(a, 5, "DOWN") <= estimatedCost(b, 5, "DOWN") ? a : b);
console.log(best.id, estimatedCost(cars[0], 5, "DOWN"), estimatedCost(cars[1], 5, "DOWN"));  // E2 9 3
// Trade-off: Accurate turnaround ETA avoids wasting momentum and skips offline cars.
```

> **Interactive animation:** `q-elevator-dispatch-cost`

2. Simulate One Lift with Doors, Step by Step **Tick-Based State Machine**

```text
Model one car that moves one floor per tick. It must stop with doors open for one tick at each requested
floor, never move with open doors, and refuse to leave while overloaded.
```

#### Answer: One `tick()` that does exactly one thing **State: IDLE · MOVING · DOORS_OPEN**

A tick-based model is easy to test, because no real time passes. Check in this order: doors open? then close them (or wait if overloaded). Stop wanted here? then open. Otherwise move one floor towards the next stop. A single `state` field makes "moving with doors open" impossible to write down.

```python
class Lift:
    MAX_KG = 600

    def __init__(self, floor=0):
        self.floor, self.state, self.load_kg = floor, "IDLE", 0
        self._stops, self._direction = set(), 1

    def request(self, floor):
        self._stops.add(floor)

    def tick(self):
        if self.state == "DOORS_OPEN" and self.load_kg > self.MAX_KG:
            return "OVERLOAD"  # doors stay open until someone steps out
        if self.floor in self._stops:
            self._stops.remove(self.floor)
            self.state = "DOORS_OPEN"
        elif not self._stops:
            self.state = "IDLE"
        else:
            if not any((s - self.floor) * self._direction > 0 for s in self._stops):
                self._direction *= -1  # nothing ahead: turn around (LOOK)
            self.floor += self._direction
            self.state = "MOVING"
        return f"{self.state}@{self.floor}"


lift = Lift()
lift.request(2)
print([lift.tick() for _ in range(3)])  # ['MOVING@1', 'MOVING@2', 'DOORS_OPEN@2']
lift.load_kg = 700
lift.request(1)
print(lift.tick(), lift.floor)          # OVERLOAD 2
lift.load_kg = 500
print([lift.tick() for _ in range(3)])  # ['MOVING@1', 'DOORS_OPEN@1', 'IDLE@1']
```

```javascript
class Lift {
    static MAX_KG = 600;
    #stops = new Set();
    #direction = 1;
    loadKg = 0;
    state = "IDLE";
    constructor(floor = 0) { this.floor = floor; }
    request(floor) { this.#stops.add(floor); }

    tick() {
        if (this.state === "DOORS_OPEN" && this.loadKg > Lift.MAX_KG) return "OVERLOAD"; // doors stay open
        if (this.#stops.delete(this.floor)) {
            this.state = "DOORS_OPEN";
        } else if (this.#stops.size === 0) {
            this.state = "IDLE";
        } else {
            const ahead = [...this.#stops].some((s) => (s - this.floor) * this.#direction > 0);
            if (!ahead) this.#direction *= -1; // nothing ahead: turn around (LOOK)
            this.floor += this.#direction;
            this.state = "MOVING";
        }
        return `${this.state}@${this.floor}`;
    }
}

const lift = new Lift();
const ticks = (n) => Array.from({ length: n }, () => lift.tick());
lift.request(2);
console.log(ticks(3));  // [ 'MOVING@1', 'MOVING@2', 'DOORS_OPEN@2' ]
lift.loadKg = 700;
lift.request(1);
console.log(lift.tick(), lift.floor);  // OVERLOAD 2
lift.loadKg = 500;
console.log(ticks(3));  // [ 'MOVING@1', 'DOORS_OPEN@1', 'IDLE@1' ]
```

3. FCFS, Nearest-First or LOOK? Measure It **Total Travel vs Longest Wait**

```text
A car at floor 5 has requests 6, 1, 7, 2, 8 (in that order). Compare three orders of service by total
floors travelled, and by how far the car travels before the request for floor 1 is served.
```

#### Answer: LOOK is close to the best on both numbers **Compare with Numbers, Not Opinions**

1. **First come, first served** is fair by arrival, but it zigzags.
2. **Nearest first** travels little, but while people keep pressing buttons near the car, someone far away may never be served.
3. **LOOK** finishes one direction, then turns around. Nobody waits longer than about two sweeps.

```python
def fcfs(start, stops):
    return list(stops)


def nearest_first(start, stops):
    order, at, left = [], start, list(stops)
    while left:
        at = min(left, key=lambda f: (abs(f - at), f))
        left.remove(at)
        order.append(at)
    return order


def look_up_first(start, stops):
    return sorted(f for f in stops if f >= start) + sorted((f for f in stops if f < start), reverse=True)


def measure(start, order, target):
    total, at, until_target = 0, start, None
    for f in order:
        total, at = total + abs(f - at), f
        if f == target:
            until_target = total
    return total, until_target


for policy in (fcfs, nearest_first, look_up_first):
    order = policy(5, [6, 1, 7, 2, 8])
    print(policy.__name__, order, measure(5, order, target=1))
# fcfs [6, 1, 7, 2, 8] (23, 6)
# nearest_first [6, 7, 8, 2, 1] (10, 10)
# look_up_first [6, 7, 8, 2, 1] (10, 10)
print(nearest_first(5, [1, 6, 5, 6, 5, 6])[-1])  # 1
```

```javascript
const fcfs = (start, stops) => [...stops];

function nearestFirst(start, stops) {
    const order = [], left = [...stops];
    for (let at = start; left.length; ) {
        left.sort((a, b) => Math.abs(a - at) - Math.abs(b - at) || a - b);
        at = left.shift();
        order.push(at);
    }
    return order;
}

const lookUpFirst = (start, stops) => [
    ...stops.filter((f) => f >= start).sort((a, b) => a - b),
    ...stops.filter((f) => f < start).sort((a, b) => b - a),
];

function measure(start, order, target) {
    let total = 0, at = start, untilTarget = null;
    for (const f of order) {
        total += Math.abs(f - at);
        at = f;
        if (f === target) untilTarget = total;
    }
    return [total, untilTarget];
}

for (const policy of [fcfs, nearestFirst, lookUpFirst]) {
    const order = policy(5, [6, 1, 7, 2, 8]);
    console.log(policy.name, order.join(","), measure(5, order, 1));
}
// fcfs 6,1,7,2,8 [ 23, 6 ]
// nearestFirst 6,7,8,2,1 [ 10, 10 ]
// lookUpFirst 6,7,8,2,1 [ 10, 10 ]
console.log(nearestFirst(5, [1, 6, 5, 6, 5, 6]).at(-1));  // 1
```

> **Interactive animation:** `q-elevator-policies`

On this small example nearest-first and LOOK agree. The last line shows the difference: floor 1 was pressed first, but with constant traffic around floors 5 and 6 nearest-first serves it last. If that traffic never stops, "last" becomes "never".

---

<a id="28-movie-ticket-booking"></a>

## 28. Movie Ticket Booking System: Seat Holds, TTL Expiry & Payment Coordination

### Theory

- **Archetype** `Temporary Lease + Hold-Then-Confirm` <!-- great -->
- **Core Invariant** `Zero Double-Booking Across ShowSeats` <!-- great -->
- **Key Mechanism** `Monotonic TTL Seat Lock` <!-- great -->
- **Critical Trap** `Stale Payment After Hold Expired` <!-- bad -->

A **Movie Ticket Booking System** (BookMyShow / Fandango) is the gold-standard LLD concurrency problem. Hundreds of fans click the exact same center-row seats for a premiere simultaneously, while payment gateways take 10–90 seconds to confirm.

1. **Separate static catalog from per-show seat inventory:**
   - `Theater *── Screen *── Seat` (physical layout: row/col/tier — immutable per screen).
   - `Show(show_id, movie, screen, start_ts)` creates independent `ShowSeat(show_id, seat_id)` records for *that* specific screening. Never mutate `Seat` directly, or booking the 7 PM show blocks the 10 PM show!
2. **Two-step booking flow with TTL Seat Holds** (this is hold-then-confirm, not the distributed "two-phase commit" protocol)**:**
   - **Phase 1 — `hold_seats(show_id, seat_ids, user_id, ttl_sec)`:** Atomically checks that every requested seat is neither `BOOKED` nor actively `HELD` (`now < lock.expires_at`), then creates a `SeatHold(hold_id, user_id, seat_ids, expires_at)`. All-or-nothing (if 1 of 3 seats is taken, release all and fail cleanly!).
   - **Phase 2 — `confirm_booking(hold_id, user_id, payment_id)`:** Inside the lock, **re-verify `now < hold.expires_at`** and `hold.user_id == user_id` *before* marking seats `BOOKED`.
3. **Handling the classic race: payment succeeds 1 second *after* hold expired!**
   - If the lock expired at `t=300` and another user grabbed seat `A1` at `t=301`, then User 1's late payment callback arrives at `t=302`: `confirm_booking` MUST reject the stale hold and trigger an **automatic compensating refund** via `PaymentGateway` — never silently overwrite User 2's seat!
4. **Canonical sorted locking across multi-seat holds** prevents deadlock when User 1 requests `["A1", "A2"]` and User 2 requests `["A2", "A1"]`.

#### ShowSeat Lifecycle with TTL Hold & Late-Payment Guard

```text
  [AVAILABLE] ──try_hold(user, ttl)──► [HELD(user, exp)]
       ▲                                  │         │
       │  (now >= exp) lazy expiry        │         │ confirm(user) [now < exp]
       └──────────────────────────────────┘         ▼
                                                [BOOKED]
  (If payment arrives when now >= exp ──► Reject + Compensating Refund!)
```

> **Analogy** 🎬
>
> **Picture it — a 5-minute checkout timer at a concert box office**
>
> Putting seats in your cart places a temporary sticky note with an expiration timestamp on them. If you pay before the buzzer, the seats are permanently stamped with your name; if the buzzer rings first, the sticky note dissolves automatically so another fan isn't locked out forever.

> **Interactive animation:** `lld-movie-seat-ttl`

#### Class Diagram of the Booking System

> **Structure diagram:** `movie-booking` — A Seat belongs to the hall and never changes. A ShowSeat belongs to one screening and carries the status.

#### When to Use It & How to Approach Problems with It

1. **Always check expiry lazily (`now >= lock.expires_at`) inside every `hold` and `confirm` check** — never rely solely on a background cleanup thread (a 1-second sweep lag would let expired holds block real buyers or confirm stale holds!).
2. **Make `confirm_booking` idempotent by `hold_id`** so a retried payment webhook returns the confirmed `Booking`. If the retry carries a *different* payment ID, the buyer paid twice, so refund the second payment.

```python
# Lazy-expiry SeatHold verification preventing stale confirmation
class SeatLock:
    def __init__(self, user_id, expires_at):
        self.user_id = user_id
        self.expires_at = expires_at

    def is_active(self, now):
        return now < self.expires_at


lock = SeatLock("Alice", expires_at=300)
print(lock.is_active(299), lock.is_active(300))  # True False
```

```javascript
// Lazy-expiry SeatHold verification preventing stale confirmation
class SeatLock {
    constructor(userId, expiresAt) { this.userId = userId; this.expiresAt = expiresAt; }
    isActive(now) { return now < this.expiresAt; }
}

const lock = new SeatLock("Alice", 300);
console.log(lock.isActive(299), lock.isActive(300));  // true false
```

- **Strength — Zero double-booking even when buyers abandon carts or payments lag past TTL.**
- **Weakness — Needs compensating refund workflow when external payment capture beats expiry by milliseconds.**

### Questions

1. Atomic Multi-Seat Hold, Lazy TTL Expiry & Late-Payment Refund Guard **All-or-Nothing + Compensation**

```text
Design a ShowBookingEngine supporting hold_seats(user, seats, ttl), confirm(hold_id, user),
and available_seats(). Must handle: (1) all-or-nothing multi-seat holds, (2) automatic lazy
expiry once clock >= expires_at, (3) rejecting late payment after hold expiry with refund.
Compare (1) permanent lock without TTL (cart-abandonment deadlock) vs (2) TTL hold +
expiry re-check + compensating refund hook.
```

#### 1. Non-Expiring Seat Lock (Cart-Abandonment Leak) **Permanent Starvation**

Holding seats without a TTL allows a user who closes their browser tab to lock prime seats permanently until manual admin cleanup.

```python
# Approach 1: Non-expiring lock (abandoned checkout permanently blocks seats)
class LeakySeatLocker:
    def __init__(self, seats):
        self.held = {}
        self.seats = set(seats)

    def hold(self, user, seat):
        if seat in self.held:
            return False
        self.held[seat] = user
        return True


lk = LeakySeatLocker(["A1", "A2"])
print(lk.hold("Alice", "A1"), lk.hold("Bob", "A1"))  # True False
# Trade-off: If Alice closes her browser, Bob can NEVER book A1!
```

```javascript
// Approach 1: Non-expiring lock (abandoned checkout locks seat forever)
const held = new Map();
const hold = (user, seat) => { if (held.has(seat)) return false; held.set(seat, user); return true; };
console.log(hold("Alice", "A1"), hold("Bob", "A1"));  // true false
// Trade-off: No expiry means abandoned carts starve real buyers indefinitely.
```

#### 2. Atomic Multi-Seat TTL Hold + Confirm Guard + Compensating Refund (Optimal) **Leak-Free · Race-Safe**

Checks availability with lazy TTL evaluation, holds all seats atomically, re-validates expiry on confirm, and invokes `refund_fn` if payment completed after expiry.

```python
# Approach 2: Atomic multi-seat TTL holds + confirm expiry guard + compensating refund
import threading


class ShowBookingEngine:
    def __init__(self, seat_ids, clock, refund_fn):
        self._lock = threading.Lock()
        self._seats = set(seat_ids)
        self._clock = clock
        self._refund = refund_fn
        self._booked = {}     # seat_id -> booking_id
        self._seat_hold = {}  # seat_id -> hold_id
        self._holds = {}      # hold_id -> {user, seats, exp, paid_by}
        self._seq = 0

    def _is_seat_taken(self, seat_id, now):
        if seat_id in self._booked:
            return True
        hid = self._seat_hold.get(seat_id)
        if hid is None:
            return False
        h = self._holds[hid]
        if now >= h["exp"]:
            del self._seat_hold[seat_id]  # Lazy eviction of expired hold
            return False
        return True

    def hold_seats(self, user, seat_ids, ttl_sec):
        ordered = sorted(set(seat_ids))
        with self._lock:
            now = self._clock()
            if not ordered or any(s not in self._seats or self._is_seat_taken(s, now) for s in ordered):
                return None  # All-or-nothing rejection
            self._seq += 1
            hid = f"H-{self._seq}"
            self._holds[hid] = {"user": user, "seats": ordered, "exp": now + ttl_sec, "paid_by": None}
            for s in ordered:
                self._seat_hold[s] = hid
            return hid

    def confirm(self, hold_id, user, payment_tx):
        with self._lock:
            result, refund_reason = self._decide(hold_id, user, payment_tx)
        if refund_reason:  # Call the payment gateway only after releasing the lock
            self._refund(payment_tx, refund_reason)
        return result

    def _decide(self, hold_id, user, payment_tx):
        h = self._holds.get(hold_id)
        if not h or h["user"] != user:
            return (False, "INVALID_HOLD"), "INVALID_HOLD"
        if h["paid_by"]:  # Same payment again = safe replay; a second payment = refund it
            return (True, f"B-{hold_id}"), None if h["paid_by"] == payment_tx else "DUPLICATE_PAYMENT"
        if self._clock() >= h["exp"]:
            return (False, "HOLD_EXPIRED_REFUNDED"), "HOLD_EXPIRED"
        h["paid_by"] = payment_tx
        for s in h["seats"]:
            self._booked[s] = f"B-{hold_id}"
            self._seat_hold.pop(s, None)
        return (True, f"B-{hold_id}"), None


now = [0]
refunds = []
eng = ShowBookingEngine(["A1", "A2"], clock=lambda: now[0], refund_fn=lambda tx, r: refunds.append((tx, r)))
h_alice = eng.hold_seats("Alice", ["A1", "A2"], ttl_sec=60)
now[0] = 30
print("bob_at_30:", eng.hold_seats("Bob", ["A1"], ttl_sec=60))  # bob_at_30: None
now[0] = 65  # Alice's hold expired!
h_bob = eng.hold_seats("Bob", ["A1"], ttl_sec=60)
print("alice_late:", eng.confirm(h_alice, "Alice", "PAY-1"), "refunds:", refunds)  # alice_late: (False, 'HOLD_EXPIRED_REFUNDED') refunds: [('PAY-1', 'HOLD_EXPIRED')]
print("bob_ok:", eng.confirm(h_bob, "Bob", "PAY-2"))  # bob_ok: (True, 'B-H-2')
print("bob_paid_twice:", eng.confirm(h_bob, "Bob", "PAY-3"), refunds[-1])  # bob_paid_twice: (True, 'B-H-2') ('PAY-3', 'DUPLICATE_PAYMENT')
# Trade-off: Guarantees zero double-bookings and safe automatic refunds on late payments.
```

```javascript
// Approach 2: Atomic multi-seat TTL holds + confirm expiry guard + compensating refund
class ShowBookingEngine {
    constructor(seatIds, clock, refundFn) {
        this.seats = new Set(seatIds);
        this.clock = clock;
        this.refundFn = refundFn;
        this.booked = new Map();
        this.seatHold = new Map();
        this.holds = new Map();
        this.seq = 0;
    }

    isTaken(seatId, now) {
        if (this.booked.has(seatId)) return true;
        const hid = this.seatHold.get(seatId);
        if (!hid) return false;
        const h = this.holds.get(hid);
        if (now >= h.exp) { this.seatHold.delete(seatId); return false; }
        return true;
    }

    holdSeats(user, seatIds, ttlSec) {
        const now = this.clock();
        const ordered = [...new Set(seatIds)].sort();
        if (!ordered.length || ordered.some((s) => !this.seats.has(s) || this.isTaken(s, now))) return null;
        const hid = `H-${++this.seq}`;
        this.holds.set(hid, { user, seats: ordered, exp: now + ttlSec, paidBy: null });
        for (const s of ordered) this.seatHold.set(s, hid);
        return hid;
    }

    confirm(holdId, user, paymentTx) {
        const now = this.clock();
        const h = this.holds.get(holdId);
        if (!h || h.user !== user) { this.refundFn(paymentTx, "INVALID_HOLD"); return [false, "INVALID_HOLD"]; }
        if (h.paidBy) { // Same payment again = safe replay; a second payment = refund it
            if (h.paidBy !== paymentTx) this.refundFn(paymentTx, "DUPLICATE_PAYMENT");
            return [true, `B-${holdId}`];
        }
        if (now >= h.exp) {
            this.refundFn(paymentTx, "HOLD_EXPIRED");
            return [false, "HOLD_EXPIRED_REFUNDED"];
        }
        h.paidBy = paymentTx;
        for (const s of h.seats) { this.booked.set(s, `B-${holdId}`); this.seatHold.delete(s); }
        return [true, `B-${holdId}`];
    }
}

let now = 0;
const refunds = [];
const eng = new ShowBookingEngine(["A1", "A2"], () => now, (tx, r) => refunds.push([tx, r]));
const hAlice = eng.holdSeats("Alice", ["A1", "A2"], 60);
now = 30;
console.log("bob_at_30:", eng.holdSeats("Bob", ["A1"], 60));  // bob_at_30: null
now = 65;
const hBob = eng.holdSeats("Bob", ["A1"], 60);
console.log("alice_late:", JSON.stringify(eng.confirm(hAlice, "Alice", "PAY-1")), "refunds:", JSON.stringify(refunds));  // alice_late: [false,"HOLD_EXPIRED_REFUNDED"] refunds: [["PAY-1","HOLD_EXPIRED"]]
console.log("bob_ok:", JSON.stringify(eng.confirm(hBob, "Bob", "PAY-2")));  // bob_ok: [true,"B-H-2"]
console.log("bob_paid_twice:", JSON.stringify(eng.confirm(hBob, "Bob", "PAY-3")), JSON.stringify(refunds.at(-1)));  // bob_paid_twice: [true,"B-H-2"] ["PAY-3","DUPLICATE_PAYMENT"]
// Trade-off: All-or-nothing holds, lazy TTL eviction, and compensating refunds on late payment.
```

> **Interactive animation:** `q-movie-booking-ttl-race`

2. Which SQL Statement Really Prevents Double Booking? **Move the Rule into the Database**

```text
The in-memory lock stops working once you run two servers. Two servers send these statements for the
same seat. Find the version that is safe, and explain why the first is not.
```

#### 1. SELECT, Then UPDATE (Broken) **The Gap Is Still There**

Both servers run the `SELECT`, both see `FREE`, and both run the `UPDATE`. The second one silently takes the seat. This is the same check-then-act race as in Topic 5, only now it runs across a network.

```sql
-- Server 1 and server 2 both run:
SELECT status FROM show_seat WHERE show_id = 7 AND seat = 'A1';   -- both see FREE
UPDATE show_seat SET status = 'HELD', held_by = 'ben' WHERE show_id = 7 AND seat = 'A1';
```

#### 2. One Conditional UPDATE (Safe) **Check + Change in One Statement**

The condition moves into the `WHERE`. The database locks the row while it updates it, so the second statement runs against the new state and changes 0 rows. Your code only has to look at the row count. An expired hold counts as free.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE show_seat (show_id INT, seat TEXT, held_by TEXT, held_until INT, booking INT,
              PRIMARY KEY (show_id, seat))""")
db.execute("INSERT INTO show_seat VALUES (7, 'A1', NULL, 0, NULL)")


def hold(user, seat, now, ttl=300):
    cur = db.execute(
        "UPDATE show_seat SET held_by = ?, held_until = ? "
        "WHERE show_id = 7 AND seat = ? AND booking IS NULL AND held_until <= ?",
        (user, now + ttl, seat, now))
    return cur.rowcount == 1


print(hold("ana", "A1", now=0), hold("ben", "A1", now=10), hold("ben", "A1", now=300))  # True False True
```

```javascript
// The same rule against a stand-in for the database: one synchronous step = one SQL statement
const row = { showId: 7, seat: "A1", heldBy: null, heldUntil: 0, booking: null };

function updateHold(user, now, ttl = 300) { // returns the number of changed rows, like a real driver
    if (row.booking !== null || row.heldUntil > now) return 0;
    Object.assign(row, { heldBy: user, heldUntil: now + ttl });
    return 1;
}

const hold = (user, now) => updateHold(user, now) === 1;
console.log(hold("ana", 0), hold("ben", 10), hold("ben", 300));  // true false true
```

1. **Several seats:** update them all in one transaction, always in seat order. If fewer rows changed than you asked for, roll back.
2. **Safety net:** add `UNIQUE (show_id, seat)` to the `booking_seat` table. Even a bug cannot sell a seat twice then.
3. **`SELECT … FOR UPDATE`** also works, but it holds the lock until the transaction ends. Never keep such a transaction open while the user pays.

3. Find the Best Seats Together **Sliding Window over a Row**

```text
A group wants k seats next to each other. Among all free runs, choose the one closest to the middle of
the hall. Prefer rows further back when two choices are equally central.
```

#### Answer: Score every window of k free seats **O(Rows × Seats)**

Slide a window of `k` seats along each row. Skip windows with a taken seat. Score the rest by the distance from the window's centre to the row's centre. The scoring is one small function, so "best" can mean something else in another cinema.

```python
def best_together(rows, k):
    """rows: strings, front row first. '.' = free, 'x' = taken."""
    best = None
    for r, row in enumerate(rows):
        centre = (len(row) - 1) / 2
        for start in range(len(row) - k + 1):
            if "x" in row[start : start + k]:
                continue
            off_centre = abs(start + (k - 1) / 2 - centre)
            score = (off_centre, -r)  # central first, then further back
            if best is None or score < best[0]:
                best = (score, r, start)
    return None if best is None else [f"{chr(65 + best[1])}{best[2] + i + 1}" for i in range(k)]


hall = ["........",
        "...xx...",
        "x......."]
print(best_together(hall, 2))  # ['C4', 'C5']
print(best_together(hall, 3))  # ['C3', 'C4', 'C5']
print(best_together(["x.x."], 2))  # None
```

```javascript
function bestTogether(rows, k) { // rows: strings, front row first. "." = free, "x" = taken
    let best = null;
    rows.forEach((row, r) => {
        const centre = (row.length - 1) / 2;
        for (let start = 0; start + k <= row.length; start++) {
            if (row.slice(start, start + k).includes("x")) continue;
            const offCentre = Math.abs(start + (k - 1) / 2 - centre);
            if (!best || offCentre < best.offCentre || (offCentre === best.offCentre && r > best.r)) {
                best = { offCentre, r, start }; // central first, then further back
            }
        }
    });
    return best && Array.from({ length: k }, (_, i) => `${String.fromCharCode(65 + best.r)}${best.start + i + 1}`);
}

const hall = ["........",
              "...xx...",
              "x......."];
console.log(bestTogether(hall, 2));  // [ 'C4', 'C5' ]
console.log(bestTogether(hall, 3));  // [ 'C3', 'C4', 'C5' ]
console.log(bestTogether(["x.x."], 2));  // null
```

This only *suggests* seats. Another buyer can take them a moment later, so the group still needs the atomic hold. If the hold fails, search again.

---

<a id="29-interval-reservation-system"></a>

## 29. Interval Reservation System: Hotel & Car Rental Booking

### Theory

- **Archetype** `Time-Interval Inventory & Overlap` <!-- great -->
- **Golden Convention** `Half-Open Intervals [start, end)` <!-- great -->
- **Overlap Formula** `a.start < b.end and b.start < a.end` <!-- great -->
- **Query Speed** `Sorted Intervals + Binary Search O(log N)` <!-- good -->

Unlike a movie seat (booked for one discrete showtime), **Hotels, Car Rentals, and Meeting Rooms** are booked across continuous **time intervals**. Two bugs plague naive interval designs: off-by-one boundary overlaps (can Guest B check in on the exact day Guest A checks out?) and scanning every historical booking linearly.

1. **Always model date/time spans as half-open Value Objects `[start, end)` with invariant `start < end`.**
   - Guest A books `[Day 1, Day 4)` (nights 1, 2, 3; checks out Day 4 morning).
   - Guest B books `[Day 4, Day 6)` (checks in Day 4 afternoon).
   - Half-open overlap test `a.start < b.end and b.start < a.end` yields `1 < 6 and 4 < 4 == False` — back-to-back check-out/check-in works cleanly with zero off-by-one hacks!
2. **Distinguish Unit-Specific vs Pool/Category Inventory:**
   - **Unit-specific** (Meeting Room 4B, Car VIN #99): maintain sorted non-overlapping `[start, end)` intervals per unit; binary search checks overlap in `O(log N)`.
   - **Category/Pool** (20 Deluxe Rooms in a hotel): track per-day (or sweep-line event) active counts; a booking `[s, e)` succeeds if `max_occupied(d) < total_rooms` for every day `d` in `[s, e)` — assigning a physical room number only at check-in avoids artificial fragmentation!
3. **Separate `PricingPolicy` (seasonal/weekend rates) and `CancellationPolicy` (tiered refund windows)** from `ReservationSchedule` so pricing tweaks never risk breaking overlap invariants.

#### Half-Open `[start, end)` Non-Overlapping Schedule

```text
  Room 101 Timeline:
    [Day 1 ────────► Day 4)   [Day 4 ────► Day 6)     (back-to-back: NO overlap!)
                  [Day 3 ──────► Day 5)                (3 < 4 && 1 < 5: CONFLICT!)
```

> **Analogy** 🎬
>
> **Picture it — hotel nights vs hotel days**
>
> Thinking in half-open intervals `[check_in, check_out)` counts the *nights* you occupy the bed (days 1, 2, 3 for `[1, 4)`), so the next guest checking in on day 4 never collides with your checkout morning.

> **Interactive animation:** `lld-interval-booking`

#### Class Diagram of the Reservation System

> **Structure diagram:** `reservation` — The schedule protects the "no overlap" rule. Prices and refunds are separate policies.

#### When to Use It & How to Approach Problems with It

1. **Validate `start < end` inside the `DateRange` Value Object constructor** (Parse, Don't Validate) so negative or zero-length bookings are impossible anywhere in the system.
2. **Prefer Category-Pool booking for hotels/rental fleets** so you never strand a room. With two rooms, putting `[1,3)` in Room 1 and `[3,5)` in Room 2 blocks a later `[1,5)` guest, although both short stays would fit in Room 1.

```python
# Immutable DateRange Value Object with half-open [start, end) overlap check
from dataclasses import dataclass


@dataclass(frozen=True)
class DateRange:
    start: int
    end: int

    def __post_init__(self):
        if self.start >= self.end:
            raise ValueError(f"Invalid half-open range: [{self.start}, {self.end})")

    def overlaps(self, other):
        return self.start < other.end and other.start < self.end

    def nights(self):
        return self.end - self.start


a = DateRange(1, 4)
b = DateRange(4, 6)
c = DateRange(3, 5)
print(a.overlaps(b), a.overlaps(c), a.nights())  # False True 3
```

```javascript
// Immutable DateRange Value Object with half-open [start, end) overlap check
class DateRange {
    constructor(start, end) {
        if (start >= end) throw new Error(`Invalid half-open range: [${start}, ${end})`);
        this.start = start;
        this.end = end;
        Object.freeze(this);
    }
    overlaps(other) { return this.start < other.end && other.start < this.end; }
    nights() { return this.end - this.start; }
}

const a = new DateRange(1, 4), b = new DateRange(4, 6), c = new DateRange(3, 5);
console.log(a.overlaps(b), a.overlaps(c), a.nights());  // false true 3
```

- **Strength — Half-open intervals eliminate checkout/checkin boundary bugs completely.**
- **Weakness — Pool booking defers physical room assignment until check-in** (if a guest specifically requests "Room 305 Ocean View," treat that as unit-specific).

### Questions

1. Interval Conflict Detection: Linear Scan vs Sorted Binary-Search Schedule **T(log N) vs T(N)**

```text
Design a RoomSchedule supporting book(start, end) -> booking_id and cancel(booking_id) using
half-open [start, end) intervals.
Compare (1) unsorted linear scan over all bookings vs (2) sorted interval list with
binary search (`bisect`) checking only the immediate left and right neighbors.
```

#### 1. Unsorted Linear Scan (Baseline) **T(N) per Booking**

Checks overlap against every existing reservation on that unit.

```python
# Approach 1: Linear overlap scan over unsorted bookings
class LinearRoomSchedule:
    def __init__(self):
        self.bookings = []

    def book(self, start, end):
        if start >= end:
            raise ValueError("Invalid range")
        for s, e in self.bookings:
            if start < e and s < end:
                return False
        self.bookings.append((start, end))
        return True


rs = LinearRoomSchedule()
print(rs.book(1, 4), rs.book(4, 7), rs.book(3, 5))  # True True False
# Time Complexity: O(N) per booking check.
```

```javascript
// Approach 1: Linear overlap scan over unsorted bookings
class LinearRoomSchedule {
    constructor() { this.bookings = []; }
    book(start, end) {
        if (start >= end) throw new Error("Invalid range");
        if (this.bookings.some(([s, e]) => start < e && s < end)) return false;
        this.bookings.push([start, end]);
        return true;
    }
}
const rs = new LinearRoomSchedule();
console.log(rs.book(1, 4), rs.book(4, 7), rs.book(3, 5));  // true true false
// Time Complexity: O(N) per booking check.
```

#### 2. Sorted Non-Overlapping Intervals with Binary Search (Optimal) **T(log N) Conflict Check**

Because all stored intervals are sorted and disjoint, a new interval `[start, end)` can ONLY collide with the neighbor immediately before (`idx - 1`) or at (`idx`) its insertion point! (In balanced-BST languages like Java `TreeMap`, both lookup and insert are `O(log N)`.)

```python
# Approach 2: Sorted disjoint intervals - binary search checks only 2 adjacent neighbors
import bisect


class SortedRoomSchedule:
    def __init__(self):
        self._starts = []
        self._intervals = []  # sorted list of (start, end, booking_id)
        self._seq = 0

    def book(self, start, end):
        if start >= end:
            raise ValueError("Invalid half-open range")
        idx = bisect.bisect_left(self._starts, start)
        if idx > 0 and self._intervals[idx - 1][1] > start:
            return None  # Overlaps predecessor
        if idx < len(self._intervals) and self._intervals[idx][0] < end:
            return None  # Overlaps successor
        self._seq += 1
        bid = f"R-{self._seq}"
        self._starts.insert(idx, start)
        self._intervals.insert(idx, (start, end, bid))
        return bid

    def cancel(self, booking_id):
        for i, (_, _, bid) in enumerate(self._intervals):
            if bid == booking_id:
                self._starts.pop(i)
                self._intervals.pop(i)
                return True
        return False


sch = SortedRoomSchedule()
r1 = sch.book(10, 14)
r2 = sch.book(14, 18)
r3 = sch.book(13, 15)  # conflicts with r1
sch.cancel(r1)
r4 = sch.book(12, 14)  # now fits!
print(r1, r2, r3, r4)  # R-1 R-2 None R-3
# Time Complexity: O(log N) conflict check (O(log N) insert with balanced BST / TreeMap).
```

```javascript
// Approach 2: Sorted disjoint intervals - binary search checks only immediate neighbors
class SortedRoomSchedule {
    constructor() { this.intervals = []; this.seq = 0; }

    _lowerBound(start) {
        let lo = 0, hi = this.intervals.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (this.intervals[mid][0] < start) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    book(start, end) {
        if (start >= end) throw new Error("Invalid range");
        const idx = this._lowerBound(start);
        if (idx > 0 && this.intervals[idx - 1][1] > start) return null;
        if (idx < this.intervals.length && this.intervals[idx][0] < end) return null;
        const bid = `R-${++this.seq}`;
        this.intervals.splice(idx, 0, [start, end, bid]);
        return bid;
    }

    cancel(bid) {
        const i = this.intervals.findIndex((x) => x[2] === bid);
        if (i === -1) return false;
        this.intervals.splice(i, 1);
        return true;
    }
}

const sch = new SortedRoomSchedule();
const r1 = sch.book(10, 14), r2 = sch.book(14, 18), r3 = sch.book(13, 15);
sch.cancel(r1);
const r4 = sch.book(12, 14);
console.log(r1, r2, r3, r4);  // R-1 R-2 null R-3
// Time Complexity: O(log N) conflict check; half-open [10,14) & [14,18) never collide.
```

> **Interactive animation:** `q-interval-bisect-booking`

2. How Many Meeting Rooms Do We Need, and Who Goes Where? **Min-Heap of End Times**

```text
Given meetings as [start, end), find the smallest number of rooms and give each meeting a room.
A meeting that ends at 10 and one that starts at 10 can share a room.
```

#### Answer: Always reuse the room that frees up first **T(N log N), S(N)**

Go through the meetings by start time. Keep the busy rooms in a min-heap ordered by end time. If the room at the top is free by the time the meeting starts, reuse it. If even that one is still busy, all of them are, so open a new room.

```python
import heapq


def assign_rooms(meetings):
    busy, plan, rooms = [], {}, 0  # busy: (end, room)
    for start, end, name in sorted(meetings):
        if busy and busy[0][0] <= start:  # <= because [9,10) and [10,11) do not overlap
            _, room = heapq.heappop(busy)
        else:
            rooms += 1
            room = rooms
        plan[name] = room
        heapq.heappush(busy, (end, room))
    return rooms, plan


print(assign_rooms([(9, 10, "standup"), (9, 12, "design"), (10, 11, "1:1"), (11, 13, "review")]))
# (2, {'standup': 1, 'design': 2, '1:1': 1, 'review': 1})
```

```javascript
function assignRooms(meetings) {
    const busy = [], plan = {}; // busy: [end, room], kept sorted by end (use a heap for large inputs)
    let rooms = 0;
    for (const [start, end, name] of [...meetings].sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
        const room = busy.length && busy[0][0] <= start ? busy.shift()[1] : ++rooms;
        plan[name] = room;
        busy.push([end, room]);
        busy.sort((a, b) => a[0] - b[0]);
    }
    return { rooms, plan };
}

const { rooms, plan } = assignRooms([[9, 10, "standup"], [9, 12, "design"], [10, 11, "1:1"], [11, 13, "review"]]);
console.log(rooms, JSON.stringify(plan));  // 2 {"standup":1,"design":2,"1:1":1,"review":1}
```

> **Interactive animation:** `q-meeting-rooms`

**Follow-up: "find a time when all five people are free for 30 minutes."** Merge everyone's busy intervals into one sorted list, then look for the first gap that is long enough.

3. Hotel Rooms by Type: Count Nights, Not Rooms **Pool Inventory**

```text
A hotel has 2 deluxe rooms. Guests book a type, not a room number. Accept a booking only if a room is left
on every night of the stay, and support cancelling.
```

#### Answer: One counter per night **O(Nights) per Booking**

Keep a counter per `(type, night)`. A stay `[3, 6)` uses nights 3, 4 and 5. Check **all** the nights first, then add one to each. A physical room is chosen at check-in, so the hotel can shuffle rooms freely until then.

```python
class RoomPool:
    def __init__(self, capacity):
        self._capacity = capacity  # type -> number of rooms
        self._booked = {}          # (type, night) -> count

    def _left(self, kind, night):
        return self._capacity[kind] - self._booked.get((kind, night), 0)

    def book(self, kind, check_in, check_out):
        if check_in >= check_out:
            raise ValueError("stay must be at least one night")
        full = [n for n in range(check_in, check_out) if self._left(kind, n) == 0]
        if full:
            return f"FULL on night {full[0]}"
        self._change(kind, check_in, check_out, +1)
        return "BOOKED"

    def cancel(self, kind, check_in, check_out):
        self._change(kind, check_in, check_out, -1)

    def _change(self, kind, check_in, check_out, by):
        for n in range(check_in, check_out):
            self._booked[(kind, n)] = self._booked.get((kind, n), 0) + by


pool = RoomPool({"deluxe": 2})
print(pool.book("deluxe", 1, 3), pool.book("deluxe", 3, 5), pool.book("deluxe", 1, 5))  # BOOKED BOOKED BOOKED
print(pool.book("deluxe", 4, 6), pool.book("deluxe", 5, 6))  # FULL on night 4 BOOKED
pool.cancel("deluxe", 3, 5)
print(pool.book("deluxe", 4, 5))  # BOOKED
```

```javascript
class RoomPool {
    #booked = new Map(); // "type:night" -> count
    constructor(capacity) { this.capacity = capacity; } // type -> number of rooms

    #left(kind, night) { return this.capacity[kind] - (this.#booked.get(`${kind}:${night}`) ?? 0); }
    #change(kind, checkIn, checkOut, by) {
        for (let n = checkIn; n < checkOut; n++) {
            this.#booked.set(`${kind}:${n}`, (this.#booked.get(`${kind}:${n}`) ?? 0) + by);
        }
    }
    book(kind, checkIn, checkOut) {
        if (checkIn >= checkOut) throw new Error("stay must be at least one night");
        for (let n = checkIn; n < checkOut; n++) {
            if (this.#left(kind, n) === 0) return `FULL on night ${n}`;
        }
        this.#change(kind, checkIn, checkOut, +1);
        return "BOOKED";
    }
    cancel(kind, checkIn, checkOut) { this.#change(kind, checkIn, checkOut, -1); }
}

const pool = new RoomPool({ deluxe: 2 });
console.log(pool.book("deluxe", 1, 3), pool.book("deluxe", 3, 5), pool.book("deluxe", 1, 5));  // BOOKED BOOKED BOOKED
console.log(pool.book("deluxe", 4, 6), pool.book("deluxe", 5, 6));  // FULL on night 4 BOOKED
pool.cancel("deluxe", 3, 5);
console.log(pool.book("deluxe", 4, 5));  // BOOKED
```

The first line shows why pools win. The third guest stays nights 1–4, which fits because the two short stays can share one physical room. In production, `cancel` should take a booking ID, so that nobody can cancel a stay twice. Hotels also oversell a little on purpose. That is one number: raise the capacity above the real room count.

---

<a id="30-ride-hailing-dispatch"></a>

## 30. Ride-Hailing Dispatch System: Spatial Indexing, Matching & Trip FSM

### Theory

- **Archetype** `Spatial Matching + Multi-Actor FSM` <!-- great -->
- **Spatial Index** `Grid / Geohash Cell Buckets` <!-- great -->
- **Core Invariant** `1 Driver = ≤1 Active Trip` <!-- great -->
- **Pluggable Seams** `MatchingStrategy + SurgePricingStrategy` <!-- good -->

A **Ride-Hailing Dispatch System** (Uber / Lyft LLD) blends **spatial proximity search**, **driver-offer concurrency** (preventing two riders from claiming the same driver), **dynamic surge pricing**, and a strict **Trip Finite State Machine**.

1. **Spatial Indexing without scanning all `D` drivers:**
   - Partition 2D coordinates `(x, y)` into uniform grid cells `(floor(x / cell_size), floor(y / cell_size))` (a clean in-memory equivalent of Geohash / H3 hex cells).
   - Moving a driver updates their cell bucket in `O(1)`. Finding nearby available drivers searches the rider's cell + expanding ring of 8 neighbor cells instead of scanning 100,000 drivers!
2. **Strict Trip FSM & Driver State Invariant:**
   - `Trip`: `REQUESTED` → `DRIVER_ASSIGNED` → `IN_PROGRESS` → `COMPLETED` (or `CANCELLED` before completion).
   - `Driver`: `OFFLINE` ↔ `AVAILABLE` → `ON_TRIP` → `AVAILABLE`.
   - **Invariant:** Transitioning a driver from `AVAILABLE` to `ON_TRIP` must be atomic so two concurrent ride requests never double-assign the same driver.
3. **Pluggable Matching & Pricing Strategies:**
   - `MatchingStrategy`: Nearest Available, Highest-Rated Within Radius, or ETA-weighted.
   - `PricingStrategy`: Base + Distance + Time × `SurgeMultiplier(demand / supply)` (computed from active requests vs available drivers in the pickup cell!).

#### Ride-Hailing Architecture & Trip Lifecycle

```text
  SpatialGrid: cell(gx, gy) -> set[driver_id] (O(1) move, local 3×3 search)
  Trip FSM:    [REQUESTED] ──assign──► [ASSIGNED] ──start──► [IN_PROGRESS] ──end──► [COMPLETED]
                    │                      │
                    └──────cancel──────────┴──► [CANCELLED] (releases driver!)
```

> **Analogy** 🎬
>
> **Picture it — a city taxi dispatcher using a gridded map with magnetic pins**
>
> Rather than calling every taxi in the country to ask where they are, the dispatcher looks only at the map square around the caller (plus adjacent squares), grabs the closest green magnet (atomic claim), and flips it to red until the ride finishes.

> **Interactive animation:** `lld-ride-hailing-grid`

#### Class Diagram of the Dispatch System

> **Structure diagram:** `ride-hailing` — The grid answers "who is near?", the strategy answers "who is best?", and the trip guards its own life cycle.

#### When to Use It & How to Approach Problems with It

1. **Always check cancellation cleanup:** cancelling an `ASSIGNED` trip MUST transition the driver back to `AVAILABLE` and re-register them in the spatial grid.
2. **Handle driver decline / offer timeout cleanly:** keep a `rejected_driver_ids` set on the `Trip` so re-matching skips drivers who already declined.

```python
# Grid-cell SpatialIndex for O(1) driver updates and local neighborhood queries
import math


class SpatialGrid:
    def __init__(self, cell_size=10):
        self._size = cell_size
        self._cells = {}      # (gx, gy) -> set[driver_id]
        self._pos = {}        # driver_id -> (x, y)

    def _cell(self, x, y):
        return (int(math.floor(x / self._size)), int(math.floor(y / self._size)))

    def update(self, driver_id, x, y):
        if driver_id in self._pos:
            old_c = self._cell(*self._pos[driver_id])
            self._cells.get(old_c, set()).discard(driver_id)
        self._pos[driver_id] = (x, y)
        self._cells.setdefault(self._cell(x, y), set()).add(driver_id)

    def remove(self, driver_id):
        if driver_id in self._pos:
            old_c = self._cell(*self._pos.pop(driver_id))
            self._cells.get(old_c, set()).discard(driver_id)

    def nearby(self, x, y, ring=1):
        cx, cy = self._cell(x, y)
        found = []
        for dx in range(-ring, ring + 1):
            for dy in range(-ring, ring + 1):
                for did in self._cells.get((cx + dx, cy + dy), ()):
                    px, py = self._pos[did]
                    found.append((math.hypot(px - x, py - y), did))
        return sorted(found)


grid = SpatialGrid(cell_size=10)
grid.update("D1", 2, 3); grid.update("D2", 50, 50); grid.update("D3", 8, 9)
print([(round(dist, 1), did) for dist, did in grid.nearby(5, 5)])  # [(3.6, 'D1'), (5.0, 'D3')]
```

```javascript
// Grid-cell SpatialIndex for O(1) driver updates and local neighborhood queries
class SpatialGrid {
    #cells = new Map(); // "gx,gy" -> Set of driver IDs
    #pos = new Map();   // driver ID -> [x, y]
    constructor(cellSize = 10) { this.cellSize = cellSize; }
    #cell(x, y) { return [Math.floor(x / this.cellSize), Math.floor(y / this.cellSize)]; }

    update(id, x, y) {
        this.remove(id);
        this.#pos.set(id, [x, y]);
        const key = this.#cell(x, y).join();
        if (!this.#cells.has(key)) this.#cells.set(key, new Set());
        this.#cells.get(key).add(id);
    }
    remove(id) {
        const at = this.#pos.get(id);
        if (at) this.#cells.get(this.#cell(...at).join()).delete(id);
        this.#pos.delete(id);
    }
    nearby(x, y, ring = 1) {
        const [cx, cy] = this.#cell(x, y);
        const found = [];
        for (let dx = -ring; dx <= ring; dx++) {
            for (let dy = -ring; dy <= ring; dy++) {
                for (const id of this.#cells.get(`${cx + dx},${cy + dy}`) ?? []) {
                    const [px, py] = this.#pos.get(id);
                    found.push([id, Math.hypot(px - x, py - y)]);
                }
            }
        }
        return found.sort((p, q) => p[1] - q[1]);
    }
}

const grid = new SpatialGrid(10);
grid.update("D1", 2, 3); grid.update("D2", 50, 50); grid.update("D3", 8, 9);
console.log(grid.nearby(5, 5).map(([id, d]) => `${id}:${d.toFixed(1)}`));  // [ 'D1:3.6', 'D3:5.0' ]
```

- **Strength — Local cell search avoids `O(D)` global scans and naturally computes cell-level surge ratios.**
- **Weakness — Sparse rural regions may need expanding ring radii (`ring = 1, 2, 3`)** until a driver is found.
- **Weakness — The first match is not always the nearest.** A 3×3 search only guarantees the closest driver when that driver is within one `cell_size`. If the best match is farther, search one more ring before deciding.

### Questions

1. Ride Dispatch Engine with Spatial Grid, Atomic Driver Claim & Trip FSM **Spatial Index + Surge Pricing**

```text
Design a RideDispatcher supporting set_driver_available, request_ride(rider, pickup, dropoff),
start_trip(trip_id), complete_trip(trip_id), and cancel_trip(trip_id).
Compare (1) brute-force O(D) driver scan vs (2) SpatialGrid cell lookup + atomic
AVAILABLE->ON_TRIP claim + surge fare calculation.
```

#### 1. Brute-Force Global Driver Scan (Baseline) **T(D) per Request**

Iterates over every driver in the city on every ride request.

```python
# Approach 1: Brute-force linear scan across all drivers
import math


def match_linear(drivers, px, py):
    avail = [d for d in drivers if d["avail"]]
    if not avail:
        return None
    best = min(avail, key=lambda d: math.hypot(d["x"] - px, d["y"] - py))
    best["avail"] = False
    return best["id"]


drivers = [{"id": "D1", "x": 40, "y": 40, "avail": True}, {"id": "D2", "x": 3, "y": 4, "avail": True}]
print(match_linear(drivers, 0, 0), match_linear(drivers, 0, 0))  # D2 D1
# Time Complexity: O(D) per ride request regardless of city size.
```

```javascript
// Approach 1: Brute-force linear scan across all drivers
function matchLinear(drivers, px, py) {
    let best = null, bestD = Infinity;
    for (const d of drivers) {
        if (!d.avail) continue;
        const dist = Math.hypot(d.x - px, d.y - py);
        if (dist < bestD) { bestD = dist; best = d; }
    }
    if (best) best.avail = false;
    return best?.id ?? null;
}
const drivers = [{ id: "D1", x: 40, y: 40, avail: true }, { id: "D2", x: 3, y: 4, avail: true }];
console.log(matchLinear(drivers, 0, 0), matchLinear(drivers, 0, 0));  // D2 D1
// Time Complexity: O(D) per ride request.
```

#### 2. Spatial Grid + Atomic Driver Claim + Trip FSM & Surge Pricing (Optimal) **O(K_local) Match · Clean Lifecycle**

Matches locally within grid cells, removes claimed driver from the available grid immediately (preventing double-dispatch), and restores the driver at the dropoff coordinates upon completion (or pickup on cancel).

```python
# Approach 2: SpatialGrid + Atomic Claim + Trip FSM + Surge Fare
import math


class RideDispatchEngine:
    def __init__(self, cell_size=10):
        self._size = cell_size
        self._cells = {}
        self._drivers = {}  # id -> {x, y, state}
        self._trips = {}
        self._seq = 0

    def _cell(self, x, y):
        return (int(math.floor(x / self._size)), int(math.floor(y / self._size)))

    def set_driver_available(self, did, x, y):
        if did in self._drivers:
            old = self._drivers[did]
            if old["state"] == "ON_TRIP":
                raise ValueError(f"{did} is on a trip")
            self._cells.get(self._cell(old["x"], old["y"]), set()).discard(did)
        self._drivers[did] = {"x": x, "y": y, "state": "AVAILABLE"}
        self._cells.setdefault(self._cell(x, y), set()).add(did)

    def request_ride(self, rider, pickup, dropoff, surge=1.0):
        cx, cy = self._cell(*pickup)
        candidates = []
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for did in self._cells.get((cx + dx, cy + dy), ()):
                    d = self._drivers[did]
                    if d["state"] == "AVAILABLE":
                        candidates.append((math.hypot(d["x"] - pickup[0], d["y"] - pickup[1]), did))
        if not candidates:
            return None
        _, chosen = min(candidates)
        d = self._drivers[chosen]
        d["state"] = "ON_TRIP"
        self._cells[self._cell(d["x"], d["y"])].discard(chosen)
        self._seq += 1
        tid = f"TRIP-{self._seq}"
        dist = math.hypot(dropoff[0] - pickup[0], dropoff[1] - pickup[1])
        fare = round((300 + dist * 150) * surge)
        self._trips[tid] = {"rider": rider, "driver": chosen, "dropoff": dropoff, "state": "ASSIGNED", "fare": fare}
        return (tid, chosen, fare)

    def complete_trip(self, tid):
        t = self._move(tid, "IN_PROGRESS", "COMPLETED")
        self._release(t["driver"], *t["dropoff"])
        return (t["state"], t["fare"])

    def start_trip(self, tid):
        return self._move(tid, "ASSIGNED", "IN_PROGRESS")["state"]

    def cancel_trip(self, tid):  # Allowed only before pickup; the driver goes back into the grid
        t = self._move(tid, "ASSIGNED", "CANCELLED")
        d = self._drivers[t["driver"]]
        self._release(t["driver"], d["x"], d["y"])
        return t["state"]

    def _move(self, tid, expected, new_state):
        t = self._trips[tid]
        if t["state"] != expected:
            raise ValueError(f"Trip is {t['state']}, expected {expected}")
        t["state"] = new_state
        return t

    def _release(self, did, x, y):
        self._drivers[did]["state"] = "AVAILABLE"
        self.set_driver_available(did, x, y)


eng = RideDispatchEngine(cell_size=10)
eng.set_driver_available("D1", 2, 2)
eng.set_driver_available("D2", 80, 80)
r1 = eng.request_ride("Alice", (0, 0), (3, 4), surge=1.5)
r2 = eng.request_ride("Bob", (1, 1), (4, 5))  # D1 busy, D2 outside local ring!
print(r1, r2)  # ('TRIP-1', 'D1', 1575) None
eng.start_trip("TRIP-1")
print(eng.complete_trip("TRIP-1"))  # ('COMPLETED', 1575)
r3 = eng.request_ride("Bob", (1, 1), (4, 5))  # D1 is free again at (3, 4)
print(r3[1], eng.cancel_trip(r3[0]), eng.request_ride("Cara", (0, 0), (0, 9))[1])  # D1 CANCELLED D1
# Trade-off: Local grid search + atomic driver removal guarantees 1 driver <= 1 active trip.
```

```javascript
// Approach 2: SpatialGrid + Atomic Driver Claim + Trip FSM + Surge Fare
class RideDispatchEngine {
    constructor(cellSize = 10) {
        this.size = cellSize; this.cells = new Map(); this.drivers = new Map(); this.trips = new Map(); this.seq = 0;
    }
    _key(x, y) { return `${Math.floor(x / this.size)},${Math.floor(y / this.size)}`; }

    setDriverAvailable(did, x, y) {
        if (this.drivers.has(did)) {
            const old = this.drivers.get(did);
            if (old.state === "ON_TRIP") throw new Error(`${did} is on a trip`);
            this.cells.get(this._key(old.x, old.y))?.delete(did);
        }
        this.drivers.set(did, { x, y, state: "AVAILABLE" });
        const k = this._key(x, y);
        if (!this.cells.has(k)) this.cells.set(k, new Set());
        this.cells.get(k).add(did);
    }

    requestRide(rider, pickup, dropoff, surge = 1.0) {
        const cx = Math.floor(pickup[0] / this.size), cy = Math.floor(pickup[1] / this.size);
        let best = null, bestDist = Infinity;
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                for (const did of this.cells.get(`${cx + dx},${cy + dy}`) ?? []) {
                    const d = this.drivers.get(did);
                    if (d.state !== "AVAILABLE") continue;
                    const dist = Math.hypot(d.x - pickup[0], d.y - pickup[1]);
                    if (dist < bestDist) { bestDist = dist; best = did; }
                }
            }
        }
        if (!best) return null;
        const d = this.drivers.get(best);
        d.state = "ON_TRIP";
        this.cells.get(this._key(d.x, d.y)).delete(best);
        const tid = `TRIP-${++this.seq}`;
        const fare = Math.round((300 + Math.hypot(dropoff[0] - pickup[0], dropoff[1] - pickup[1]) * 150) * surge);
        this.trips.set(tid, { rider, driver: best, dropoff, state: "ASSIGNED", fare });
        return [tid, best, fare];
    }

    completeTrip(tid) {
        const t = this._move(tid, "IN_PROGRESS", "COMPLETED");
        this._release(t.driver, ...t.dropoff);
        return [t.state, t.fare];
    }

    startTrip(tid) { return this._move(tid, "ASSIGNED", "IN_PROGRESS").state; }

    cancelTrip(tid) { // Allowed only before pickup; the driver goes back into the grid
        const t = this._move(tid, "ASSIGNED", "CANCELLED");
        const d = this.drivers.get(t.driver);
        this._release(t.driver, d.x, d.y);
        return t.state;
    }

    _move(tid, expected, newState) {
        const t = this.trips.get(tid);
        if (t.state !== expected) throw new Error(`Trip is ${t.state}, expected ${expected}`);
        t.state = newState;
        return t;
    }

    _release(did, x, y) {
        this.drivers.get(did).state = "AVAILABLE";
        this.setDriverAvailable(did, x, y);
    }
}

const eng = new RideDispatchEngine(10);
eng.setDriverAvailable("D1", 2, 2);
eng.setDriverAvailable("D2", 80, 80);
const r1 = eng.requestRide("Alice", [0, 0], [3, 4], 1.5);
const r2 = eng.requestRide("Bob", [1, 1], [4, 5]);
console.log(JSON.stringify(r1), r2);  // ["TRIP-1","D1",1575] null
eng.startTrip("TRIP-1");
console.log(JSON.stringify(eng.completeTrip("TRIP-1")));  // ["COMPLETED",1575]
const r3 = eng.requestRide("Bob", [1, 1], [4, 5]); // D1 is free again at (3, 4)
console.log(r3[1], eng.cancelTrip(r3[0]), eng.requestRide("Cara", [0, 0], [0, 9])[1]);  // D1 CANCELLED D1
// Trade-off: O(local) spatial matching, atomic driver lock, and clean dropoff re-indexing.
```

> **Interactive animation:** `q-ride-dispatch-grid`

2. The Driver Says No, or Says Nothing **Offers with a Deadline**

```text
An offered ride can be accepted, declined, or ignored for 15 seconds. After a decline or a timeout, offer
it to the next nearest driver, never to the same one twice. An answer that arrives late must not count.
```

#### Answer: One open offer per trip, with an ID and a deadline **State: OFFERED → ASSIGNED**

A late "accept" is the dangerous case: driver 1 answers at second 16, after driver 2 was already asked. So compare the answer with the **current** offer. Anything else is stale and is refused. A driver with an open offer is reserved, so two riders cannot be offered the same car.

```python
class Dispatcher:
    OFFER_SECONDS = 15

    def __init__(self, ranked_drivers, clock):
        self._ranked, self._clock = ranked_drivers, clock  # nearest first
        self._reserved = set()

    def request(self):
        trip = {"state": "SEARCHING", "driver": None, "asked": set(), "deadline": None}
        self._offer_next(trip)
        return trip

    def _offer_next(self, trip):
        self._reserved.discard(trip["driver"])
        free = [d for d in self._ranked if d not in trip["asked"] and d not in self._reserved]
        if not free:
            trip.update(state="NO_DRIVER", driver=None)
            return
        trip["asked"].add(free[0])
        self._reserved.add(free[0])
        trip.update(state="OFFERED", driver=free[0], deadline=self._clock() + self.OFFER_SECONDS)

    def tick(self, trip):  # a timer calls this
        if trip["state"] == "OFFERED" and self._clock() >= trip["deadline"]:
            self._offer_next(trip)

    def answer(self, trip, driver, accept):
        self.tick(trip)  # expire first, so a late answer always sees the truth
        if trip["state"] != "OFFERED" or trip["driver"] != driver:
            return "TOO_LATE"
        if accept:
            trip["state"] = "ASSIGNED"  # the driver stays reserved
        else:
            self._offer_next(trip)
        return "OK"


now = [0]
dispatcher = Dispatcher(["D1", "D2", "D3"], clock=lambda: now[0])
trip = dispatcher.request()
print(trip["driver"])  # D1
now[0] = 16
print(dispatcher.answer(trip, "D1", accept=True), trip["driver"])   # TOO_LATE D2
print(dispatcher.answer(trip, "D2", accept=False), trip["driver"])  # OK D3
print(dispatcher.answer(trip, "D3", accept=True), trip["state"])    # OK ASSIGNED
```

```javascript
class Dispatcher {
    static OFFER_SECONDS = 15;
    #reserved = new Set();
    constructor(rankedDrivers, clock) { this.ranked = rankedDrivers; this.clock = clock; } // nearest first

    request() {
        const trip = { state: "SEARCHING", driver: null, asked: new Set(), deadline: null };
        this.#offerNext(trip);
        return trip;
    }
    #offerNext(trip) {
        this.#reserved.delete(trip.driver);
        const next = this.ranked.find((d) => !trip.asked.has(d) && !this.#reserved.has(d));
        if (!next) { Object.assign(trip, { state: "NO_DRIVER", driver: null }); return; }
        trip.asked.add(next);
        this.#reserved.add(next);
        Object.assign(trip, { state: "OFFERED", driver: next, deadline: this.clock() + Dispatcher.OFFER_SECONDS });
    }
    tick(trip) { // a timer calls this
        if (trip.state === "OFFERED" && this.clock() >= trip.deadline) this.#offerNext(trip);
    }
    answer(trip, driver, accept) {
        this.tick(trip); // expire first, so a late answer always sees the truth
        if (trip.state !== "OFFERED" || trip.driver !== driver) return "TOO_LATE";
        if (accept) trip.state = "ASSIGNED"; // the driver stays reserved
        else this.#offerNext(trip);
        return "OK";
    }
}

let now = 0;
const dispatcher = new Dispatcher(["D1", "D2", "D3"], () => now);
const trip = dispatcher.request();
console.log(trip.driver);  // D1
now = 16;
console.log(dispatcher.answer(trip, "D1", true), trip.driver);   // TOO_LATE D2
console.log(dispatcher.answer(trip, "D2", false), trip.driver);  // OK D3
console.log(dispatcher.answer(trip, "D3", true), trip.state);    // OK ASSIGNED
```

3. Quote a Fare the Rider Can Trust **Pricing Pipeline + Locked Quote**

```text
Fare = base 300 + 120 per km + 25 per minute, times surge, with a minimum of 700. Surge depends on
requests and free drivers nearby, moves in steps of 0.1 and never passes 3.0. The rider must pay the
price shown, even if surge rises a minute later.
```

#### Answer: Compute once, store the quote, charge the quote **Integer Tenths, No Floats**

Keep surge as whole tenths (15 means 1.5×), so all the money math stays in integers. The quote is an immutable object with an expiry time. `charge` uses the quote and never recalculates.

```python
from dataclasses import dataclass


def surge_tenths(requests, free_drivers):
    ratio = requests * 10 // max(1, free_drivers)  # demand divided by supply, in tenths
    return min(30, max(10, ratio))


def fare_cents(km, minutes, tenths):
    return max(700, (300 + 120 * km + 25 * minutes) * tenths // 10)


@dataclass(frozen=True)
class Quote:
    cents: int
    tenths: int
    expires_at: int


def make_quote(km, minutes, requests, free_drivers, now, ttl=120):
    tenths = surge_tenths(requests, free_drivers)
    return Quote(fare_cents(km, minutes, tenths), tenths, now + ttl)


def charge(quote, now):
    if now >= quote.expires_at:
        raise ValueError("quote expired: show a new price first")
    return quote.cents  # never recalculated


print([surge_tenths(r, d) for r, d in ((5, 10), (15, 10), (90, 10), (4, 0))])  # [10, 15, 30, 30]
quote = make_quote(km=5, minutes=12, requests=15, free_drivers=10, now=0)
print(quote, charge(quote, now=60))  # Quote(cents=1800, tenths=15, expires_at=120) 1800
print(fare_cents(1, 2, 10))          # 700
```

```javascript
const surgeTenths = (requests, freeDrivers) => // demand divided by supply, in tenths
    Math.min(30, Math.max(10, Math.floor((requests * 10) / Math.max(1, freeDrivers))));

const fareCents = (km, minutes, tenths) =>
    Math.max(700, Math.floor(((300 + 120 * km + 25 * minutes) * tenths) / 10));

function makeQuote({ km, minutes, requests, freeDrivers, now, ttl = 120 }) {
    const tenths = surgeTenths(requests, freeDrivers);
    return Object.freeze({ cents: fareCents(km, minutes, tenths), tenths, expiresAt: now + ttl });
}

function charge(quote, now) {
    if (now >= quote.expiresAt) throw new Error("quote expired: show a new price first");
    return quote.cents; // never recalculated
}

console.log([[5, 10], [15, 10], [90, 10], [4, 0]].map(([r, d]) => surgeTenths(r, d)));  // [ 10, 15, 30, 30 ]
const quote = makeQuote({ km: 5, minutes: 12, requests: 15, freeDrivers: 10, now: 0 });
console.log(quote, charge(quote, 60));  // { cents: 1800, tenths: 15, expiresAt: 120 } 1800
console.log(fareCents(1, 2, 10));  // 700
```

---

<a id="31-food-delivery"></a>

## 31. Food Delivery & Multi-Actor Fulfillment System

### Theory

- **Archetype** `Multi-Actor Orchestration + Compensation` <!-- great -->
- **Bounded Contexts** `Cart · Order · Kitchen · Courier` <!-- great -->
- **Critical Invariant** `Immutable Price Snapshot at Checkout` <!-- great -->
- **Failure Path** `Restaurant Rejects -> Auto-Refund` <!-- bad -->

A **Food Delivery System** (DoorDash / Swiggy / UberEats) tests whether you can design clean **Bounded Contexts** across three independent actors — Customer, Restaurant Kitchen, and Delivery Courier — and handle real-world cancellations/compensations without creating a 1,000-line `FoodDeliveryGodClass`.

1. **Split into four clean Aggregates / Bounded Contexts:**
   - `MenuCatalog`: owns restaurant menus, item prices, and stock availability.
   - `Cart` (mutable draft): single-restaurant invariant (adding an item from Restaurant B either rejects or clears Restaurant A's cart explicitly).
   - `Order` (immutable line-item snapshot!): **snapshot item prices and names at checkout time!** If the restaurant raises Pizza from \$12 to \$15 five minutes later, already-placed orders MUST keep their original \$12 price.
   - `DeliveryAssignment`: matches an available courier once the kitchen accepts (`PREPARING`) and tracks pickup/drop-off.
2. **Multi-Actor Order Lifecycle & Compensation:**
   - `CREATED` → `PAID` → `PREPARING` (the kitchen accepted) → `PICKED_UP` → `DELIVERED`.
   - **Failure/Compensation paths:** If the restaurant rejects or times out after payment, move to `REFUNDED` and invoke a compensating refund automatically; once `PREPARING` begins, disallow free customer cancellation (or apply cancellation fee policy).
3. **Decouple cross-actor notifications via Domain Events:** `OrderAccepted` notifies the customer and wakes the `CourierMatcher`; `OrderPickedUp` updates live ETA without `Order` knowing SMS/Push details.

#### Multi-Actor Order Fulfillment & Compensation Flow

```text
  [PAID] ──kitchen_accepts──► [PREPARING] ──courier_pickup──► [PICKED_UP] ──► [DELIVERED]
     │                            │
     └──kitchen_rejects──► [REFUNDED]   (Domain Event ──► CourierMatcher + CustomerNotifier)
```

> **Analogy** 🎬
>
> **Picture it — a paper kitchen ticket carbon-copied at checkout**
>
> The moment you pay, the register prints a fixed receipt (immutable price snapshot). Even if the restaurant chalks a new price on the wall board two minutes later, your printed order ticket stays locked at what you paid.

> **Interactive animation:** `lld-food-delivery-fsm`

#### Class Diagram of Food Delivery

> **Structure diagram:** `food-delivery` — The order copies the price into its own lines at checkout. That is why no arrow leads from the order back to the menu.

#### When to Use It & How to Approach Problems with It

1. **Always snapshot mutable catalog items into Value Objects (`OrderItem(sku, title, unit_cents, qty)`) inside `Order`.** Never reference live mutable `MenuItem` objects from a placed order!
2. **Enforce single-restaurant cart invariant** inside `Cart.add_item()`.

```python
# Immutable Order price snapshot vs live MenuCatalog mutation
from dataclasses import dataclass


@dataclass(frozen=True)
class OrderLine:
    item_id: str
    unit_cents: int
    qty: int


menu_prices = {"PIZZA": 1200}
order_lines = (OrderLine("PIZZA", menu_prices["PIZZA"], 2),)  # Frozen snapshot!
menu_prices["PIZZA"] = 1500  # Menu changes 1 minute later
order_total = sum(l.unit_cents * l.qty for l in order_lines)
print("order_total=", order_total, "new_menu_price=", menu_prices["PIZZA"])  # order_total= 2400 new_menu_price= 1500
```

```javascript
// Immutable Order price snapshot vs live menu changes
const menuPrices = { PIZZA: 1200 };
const orderLines = Object.freeze([
    Object.freeze({ itemId: "PIZZA", unitCents: menuPrices.PIZZA, qty: 2 }), // copied, not referenced
]);
menuPrices.PIZZA = 1500; // Menu changes 1 minute later

const orderTotal = orderLines.reduce((sum, l) => sum + l.unitCents * l.qty, 0);
console.log("order_total=", orderTotal, "new_menu_price=", menuPrices.PIZZA);  // order_total= 2400 new_menu_price= 1500
```

- **Strength — Clean bounded contexts keep Cart, Menu, Order and Delivery independently evolvable.**
- **Weakness — Multi-actor flows have many failure transitions** (kitchen rejects, courier cancels mid-way); an explicit transition table prevents dangling states.

### Questions

1. Food Order Aggregate with Price Snapshotting, Restaurant Rejection Refund & Courier Assignment **Bounded Contexts + Compensation**

```text
Design a FulfillmentService supporting place_order, restaurant_accept (which also assigns a
courier), restaurant_reject (auto-refunds the customer), mark_picked_up, and mark_delivered.
Compare (1) live menu reference + ad-hoc status flags vs (2) immutable price snapshot +
guarded FSM + automatic refund compensation & event emission.
```

#### 1. Live Menu Reference & Unguarded Status Mutation (Broken Baseline) **Price Drift + Missing Refund**

Referencing live menu prices retroactively changes past order totals, and setting `status = "REJECTED"` forgets to refund the customer.

```python
# Approach 1: Live menu dict reference causes historical order total to drift!
menu = {"BURGER": 800}
order = {"items": [("BURGER", 2)], "status": "PAID"}
menu["BURGER"] = 1000  # Menu price updated after checkout
total = sum(menu[sku] * qty for sku, qty in order["items"])
print("drifted_total=", total)  # drifted_total= 2000
# Trade-off: Customer was charged 1600, yet order now claims 2000!
```

```javascript
// Approach 1: Live menu reference causes historical order total to drift
const menu = { BURGER: 800 };
const order = { items: [["BURGER", 2]], status: "PAID" };
menu.BURGER = 1000;
const total = order.items.reduce((s, [sku, qty]) => s + menu[sku] * qty, 0);
console.log("drifted_total=", total);  // drifted_total= 2000
// Trade-off: Mutating catalog corrupts already-placed orders.
```

#### 2. Immutable Price Snapshot + Guarded Multi-Actor FSM & Auto-Refund (Optimal) **Consistent · Compensated**

Snapshots menu prices at order creation, enforces valid actor transitions, automatically issues a compensating refund on restaurant rejection, and emits domain events for downstream subscribers.

```python
# Approach 2: Immutable price snapshot + guarded multi-actor FSM + compensating refund + events
class FoodOrder:
    def __init__(self, order_id, restaurant_id, lines):
        self.order_id = order_id
        self.restaurant_id = restaurant_id
        self.lines = tuple(lines)  # immutable (sku, unit_cents, qty) snapshot
        self.total_cents = sum(p * q for _, p, q in self.lines)
        self.state = "PAID"
        self.courier_id = None


class FulfillmentService:
    def __init__(self, menu, refund_port, events):
        self._menu = menu
        self._refund = refund_port
        self._events = events
        self._orders = {}

    def place_order(self, order_id, restaurant_id, items):
        snapshot = [(sku, self._menu[sku], qty) for sku, qty in items]
        order = FoodOrder(order_id, restaurant_id, snapshot)
        self._orders[order_id] = order
        self._events.append(f"OrderPaid:{order_id}:{order.total_cents}")
        return order

    def _move(self, order_id, expected, new_state):  # One guard for every transition
        o = self._orders[order_id]
        if o.state != expected:
            raise ValueError(f"{order_id} is {o.state}, expected {expected}")
        o.state = new_state
        return o

    def restaurant_reject(self, order_id, reason):
        o = self._move(order_id, "PAID", "REFUNDED")
        self._refund.append((order_id, o.total_cents, reason))
        self._events.append(f"OrderRefunded:{order_id}")

    def restaurant_accept(self, order_id, courier_id):
        self._move(order_id, "PAID", "PREPARING").courier_id = courier_id
        self._events.append(f"CourierAssigned:{order_id}:{courier_id}")

    def mark_picked_up(self, order_id):
        self._move(order_id, "PREPARING", "PICKED_UP")

    def mark_delivered(self, order_id):
        self._move(order_id, "PICKED_UP", "DELIVERED")


menu = {"BURGER": 800}
refunds, events = [], []
svc = FulfillmentService(menu, refunds, events)
o1 = svc.place_order("O1", "R1", [("BURGER", 2)])
o2 = svc.place_order("O2", "R1", [("BURGER", 1)])
menu["BURGER"] = 1000  # Price rises; o1 and o2 totals stay locked!
svc.restaurant_accept("O1", "C-9")
svc.restaurant_reject("O2", "OUT_OF_BUNS")
print(o1.total_cents, o1.state, refunds, events)  # 1600 PREPARING [('O2', 800, 'OUT_OF_BUNS')] ['OrderPaid:O1:1600', 'OrderPaid:O2:800', 'CourierAssigned:O1:C-9', 'OrderRefunded:O2']
svc.mark_picked_up("O1"); svc.mark_delivered("O1")
try:
    svc.mark_delivered("O2")
except ValueError as err:
    print(o1.state, "|", err)  # DELIVERED | O2 is REFUNDED, expected PICKED_UP
# Trade-off: Price snapshots stay immutable; rejection triggers compensating refund cleanly.
```

```javascript
// Approach 2: Immutable price snapshot + guarded FSM + compensating refund + events
class FulfillmentService {
    constructor(menu, refunds, events) {
        this.menu = menu; this.refunds = refunds; this.events = events; this.orders = new Map();
    }
    placeOrder(orderId, restaurantId, items) {
        const lines = Object.freeze(items.map(([sku, qty]) => Object.freeze([sku, this.menu[sku], qty])));
        const totalCents = lines.reduce((s, [, p, q]) => s + p * q, 0);
        const order = { orderId, restaurantId, lines, totalCents, state: "PAID", courierId: null };
        this.orders.set(orderId, order);
        this.events.push(`OrderPaid:${orderId}:${totalCents}`);
        return order;
    }
    _move(orderId, expected, newState) { // One guard for every transition
        const o = this.orders.get(orderId);
        if (o.state !== expected) throw new Error(`${orderId} is ${o.state}, expected ${expected}`);
        o.state = newState;
        return o;
    }
    markPickedUp(orderId) { this._move(orderId, "PREPARING", "PICKED_UP"); }
    markDelivered(orderId) { this._move(orderId, "PICKED_UP", "DELIVERED"); }
    restaurantAccept(orderId, courierId) {
        this._move(orderId, "PAID", "PREPARING").courierId = courierId;
        this.events.push(`CourierAssigned:${orderId}:${courierId}`);
    }
    restaurantReject(orderId, reason) {
        const o = this._move(orderId, "PAID", "REFUNDED");
        this.refunds.push([orderId, o.totalCents, reason]);
        this.events.push(`OrderRefunded:${orderId}`);
    }
}

const menu = { BURGER: 800 }, refunds = [], events = [];
const svc = new FulfillmentService(menu, refunds, events);
const o1 = svc.placeOrder("O1", "R1", [["BURGER", 2]]);
svc.placeOrder("O2", "R1", [["BURGER", 1]]);
menu.BURGER = 1000;
svc.restaurantAccept("O1", "C-9");
svc.restaurantReject("O2", "OUT_OF_BUNS");
console.log(o1.totalCents, o1.state, JSON.stringify(refunds), events.length);  // 1600 PREPARING [["O2",800,"OUT_OF_BUNS"]] 4
svc.markPickedUp("O1"); svc.markDelivered("O1");
try { svc.markDelivered("O2"); } catch (err) { console.log(o1.state, "|", err.message); }  // DELIVERED | O2 is REFUNDED, expected PICKED_UP
// Trade-off: Locked order snapshots + automatic compensation on restaurant rejection.
```

> **Interactive animation:** `q-food-delivery-compensation`

2. A Cart with Two Rules: One Restaurant, Honest Prices **Draft vs Placed Order**

```text
A cart may hold items from one restaurant only. Prices can change while the cart is open. At checkout the
customer must not be charged a price they have not seen. Design add_item and checkout.
```

#### Answer: Remember the price the customer saw, compare at checkout **Tell, Then Charge**

The cart stores the price **as shown**. At checkout, compare it with today's menu. If anything changed, refuse with the list of changes and update the cart, so the customer can look and confirm. Never swallow the difference silently, in either direction.

```python
class Cart:
    def __init__(self):
        self.restaurant, self._lines = None, {}  # sku -> [seen_price, qty]

    def add_item(self, restaurant, sku, price, qty=1):
        if self.restaurant not in (None, restaurant):
            return f"CART_HAS_ITEMS_FROM {self.restaurant}"  # let the screen ask: "start a new cart?"
        self.restaurant = restaurant
        line = self._lines.setdefault(sku, [price, 0])
        line[1] += qty
        return "ADDED"

    def checkout(self, menu):
        changes = {}
        for sku, line in self._lines.items():
            now = menu.get(sku)  # None means it is no longer sold
            if now != line[0]:
                changes[sku] = (line[0], now)
                line[0] = now
        self._lines = {sku: line for sku, line in self._lines.items() if line[0] is not None}
        if changes:
            return {"ok": False, "changes": changes}
        return {"ok": True, "total": sum(p * q for p, q in self._lines.values())}


cart = Cart()
print(cart.add_item("Roma", "PIZZA", 1200), cart.add_item("Wok", "RICE", 500))  # ADDED CART_HAS_ITEMS_FROM Roma
cart.add_item("Roma", "COLA", 200, qty=2)
menu = {"PIZZA": 1300, "COLA": 200}
print(cart.checkout(menu))  # {'ok': False, 'changes': {'PIZZA': (1200, 1300)}}
print(cart.checkout(menu))  # {'ok': True, 'total': 1700}
```

```javascript
class Cart {
    restaurant = null;
    #lines = new Map(); // sku -> { price: as seen by the customer, qty }

    addItem(restaurant, sku, price, qty = 1) {
        if (this.restaurant !== null && this.restaurant !== restaurant) {
            return `CART_HAS_ITEMS_FROM ${this.restaurant}`; // let the screen ask: "start a new cart?"
        }
        this.restaurant = restaurant;
        const line = this.#lines.get(sku) ?? { price, qty: 0 };
        line.qty += qty;
        this.#lines.set(sku, line);
        return "ADDED";
    }

    checkout(menu) {
        const changes = {};
        for (const [sku, line] of this.#lines) {
            const now = menu[sku] ?? null; // null means it is no longer sold
            if (now === line.price) continue;
            changes[sku] = [line.price, now];
            if (now === null) this.#lines.delete(sku);
            else line.price = now;
        }
        if (Object.keys(changes).length) return { ok: false, changes };
        return { ok: true, total: [...this.#lines.values()].reduce((sum, l) => sum + l.price * l.qty, 0) };
    }
}

const cart = new Cart();
console.log(cart.addItem("Roma", "PIZZA", 1200), cart.addItem("Wok", "RICE", 500));  // ADDED CART_HAS_ITEMS_FROM Roma
cart.addItem("Roma", "COLA", 200, 2);
const menu = { PIZZA: 1300, COLA: 200 };
console.log(JSON.stringify(cart.checkout(menu)));  // {"ok":false,"changes":{"PIZZA":[1200,1300]}}
console.log(JSON.stringify(cart.checkout(menu)));  // {"ok":true,"total":1700}
```

3. Who May Cancel, and What Does It Cost? **Policy Table: State × Actor**

```text
Customers cancel free before cooking starts and pay 50% while it cooks. They cannot cancel after pickup.
Restaurants may cancel any time before pickup, with a full refund. Avoid nested ifs.
```

#### Answer: Put the rule in a table, keep the code generic **Data Instead of Branches**

The answer depends on two things, state and actor. That is a table. Anything missing from the table is not allowed, so a new state is safe until someone decides otherwise.

```python
REFUND_PERCENT = {  # (state, actor) -> refund; a missing pair means "not allowed"
    ("PAID", "customer"): 100,
    ("PREPARING", "customer"): 50,
    ("PAID", "restaurant"): 100,
    ("PREPARING", "restaurant"): 100,
}


def cancel(order, actor):
    percent = REFUND_PERCENT.get((order["state"], actor))
    if percent is None:
        return f"{actor} cannot cancel a {order['state']} order"
    order["state"] = "CANCELLED"
    return f"refund {order['cents'] * percent // 100}"


for state, actor in (("PAID", "customer"), ("PREPARING", "customer"), ("PREPARING", "restaurant"), ("PICKED_UP", "customer")):
    print(cancel({"state": state, "cents": 1700}, actor))
# refund 1700
# refund 850
# refund 1700
# customer cannot cancel a PICKED_UP order
```

```javascript
const REFUND_PERCENT = { // state -> actor -> refund; a missing entry means "not allowed"
    PAID: { customer: 100, restaurant: 100 },
    PREPARING: { customer: 50, restaurant: 100 },
};

function cancel(order, actor) {
    const percent = REFUND_PERCENT[order.state]?.[actor];
    if (percent === undefined) return `${actor} cannot cancel a ${order.state} order`;
    order.state = "CANCELLED";
    return `refund ${Math.floor((order.cents * percent) / 100)}`;
}

for (const [state, actor] of [["PAID", "customer"], ["PREPARING", "customer"], ["PREPARING", "restaurant"], ["PICKED_UP", "customer"]]) {
    console.log(cancel({ state, cents: 1700 }, actor));
}
// refund 1700
// refund 850
// refund 1700
// customer cannot cancel a PICKED_UP order
```

A product manager can read this table and correct it. That is a good test for any business rule in code.

<a id="unit-7"></a>

## Unit 7 — Financial Integrity, Complex Rule Engines & Hierarchical Domains

Systems where penny-exact accounting invariants, immutable double-entry ledgers, intricate multi-piece validation rules, recursive Composite trees, and undo/redo history stacks define design quality.

---

<a id="32-splitwise"></a>

## 32. Splitwise Expense-Sharing & Debt-Simplification Engine

### Theory

- **Archetype** `Financial Split Strategy + Graph Simplification` <!-- great -->
- **Penny Invariant** `sum(shares) == total_cents` <!-- great -->
- **Zero-Sum Invariant** `sum(net_balances) == 0` <!-- great -->
- **Simplification** `Greedy Two-Heap vs Backtracking Min-Tx` <!-- good -->

**Splitwise** is a superb LLD problem because it combines **immutable integer-cent money invariants**, **Strategy-based split validation** (`EQUAL`, `EXACT`, `PERCENT`, `SHARES`), and **debt-graph simplification** (turning a tangled web of IOUs into the fewest settlement transfers).

1. **Money & Penny-Allocation Invariant (No Lost Pennies!):**
   - Never use floats! Splitting \$10.00 (`1000` cents) equally among 3 people gives `333 + 333 + 333 = 999` — 1 cent vanished!
   - Use **Largest-Remainder / Deterministic Remainder Allocation:** `base = total // n`, `rem = total % n`, distributing `+1` cent to the first `rem` participants so `sum(shares) == total` holds 100% of the time.
2. **Pluggable `SplitStrategy` (Strategy Pattern):**
   - `EqualSplit`: divides `total_cents` evenly with deterministic penny remainder.
   - `ExactSplit`: validates `sum(exact_amounts) == total_cents` and every amount `>= 0`.
   - `PercentSplit`: validates `sum(percents) == 100` (or `10000` basis points) and reconciles rounding remainder cleanly.
3. **Net Balance Accounting (Zero-Sum Invariant):**
   - For each expense where `payer` paid `total` and participant `u` owes `share[u]`: `net[payer] += total` and `net[u] -= share[u]`.
   - Across the entire group, `sum(net.values()) == 0` is an unbreakable mathematical invariant!
4. **Debt Simplification (Minimizing Settlements):**
   - Partition non-zero users into **Creditors (`net > 0`)** and **Debtors (`net < 0`)**.
   - **Greedy Max-Match (`O(U log U)`):** Repeatedly match the largest creditor with the largest debtor via two max-heaps, settling `min(cred, debt)` in at most `U - 1` transactions.
   - **Exact Minimum Transactions (Subset-Sum Backtracking):** Optimal when small subgroups cancel out to zero (NP-hard in general, fast for group sizes up to about 12).

#### Penny-Exact Split + Net-Balance Graph Simplification

```text
  Raw IOUs:  Alice -> Bob $10,  Bob -> Carol $10,  Carol -> Alice $10
  Net Balances:  Alice: 0,  Bob: 0,  Carol: 0   ──► 0 transfers needed!

  General Group:
    Debtors:  [Deb1: -600, Deb2: -400]   ──►  Greedy Match  ──►  Creditors: [+1000]
    Settlements: Deb1 -> Cred (600), Deb2 -> Cred (400)  (<= U - 1 transfers!)
```

> **Analogy** 🎬
>
> **Picture it — pooling chips on a poker table**
>
> Instead of everyone handing cash back and forth after every single hand (O(N²) IOUs), everyone tracks only their net chip gain or loss relative to the pot, and settles once at the end of the night in a handful of transfers.

> **Interactive animation:** `lld-splitwise-simplify`

#### Class Diagram of the Expense Splitter

> **Structure diagram:** `splitwise` — An expense uses a split rule to create its shares. Balances are calculated from the expenses and never stored as the truth.

#### When to Use It & How to Approach Problems with It

1. **Store immutable `Expense` events as the source of truth** and derive/cache `net_balances` from them so editing or deleting an expense recalculates cleanly without drift.
2. **Keep `SplitStrategy` strictly validating its inputs** (e.g., reject negative shares or percentages not summing to 100).

```python
# Penny-exact EqualSplit + Zero-Sum net balance check
def equal_split_cents(total_cents, users):
    n = len(users)
    base, rem = divmod(total_cents, n)
    return {u: base + (1 if i < rem else 0) for i, u in enumerate(users)}


shares = equal_split_cents(1000, ["Alice", "Bob", "Carol"])
print(shares, "sum=", sum(shares.values()))  # {'Alice': 334, 'Bob': 333, 'Carol': 333} sum= 1000
```

```javascript
// Penny-exact EqualSplit: the first `rem` people pay one extra cent
function equalSplitCents(totalCents, users) {
    const base = Math.floor(totalCents / users.length);
    const rem = totalCents % users.length;
    return Object.fromEntries(users.map((u, i) => [u, base + (i < rem ? 1 : 0)]));
}

const shares = equalSplitCents(1000, ["Alice", "Bob", "Carol"]);
console.log(shares);  // { Alice: 334, Bob: 333, Carol: 333 }
console.log(Object.values(shares).reduce((x, y) => x + y));  // 1000
```

- **Strength — Zero penny drift, extensible split types, and clean separation of ledger vs settlement optimization.**
- **Weakness — Greedy is not always minimal.** With debts `200, 200, 300` and credits `400, 300`, greedy needs 4 transfers, while the exact answer is 3 (the two 200s pay the 400, and the 300 pays the 300).

### Questions

1. Expense-Sharing Group: Greedy Max-Heap vs Exact Min-Transaction Debt Simplification **O(U log U) vs Exact Backtracking**

```text
Given a group's net balances (positive = owed money, negative = owes money, sum == 0),
compute settlement transfers `(debtor, creditor, cents)`.
Compare (1) Greedy Max-Heap matching (<= U - 1 transfers, fast for large groups) vs
(2) Backtracking exact minimum-transaction solver (optimal for small groups).
```

#### 1. Greedy Two-Heap Debt Simplification **T(U log U), S(U) · ≤ U−1 Transfers**

Matches the largest debtor with the largest creditor iteratively. Fast, deterministic, and guarantees at most `U - 1` transfers.

```python
# Approach 1: Greedy two-heap debt simplification (O(U log U))
import heapq


def simplify_greedy(net_balances):
    creditors = [(-amt, u) for u, amt in net_balances.items() if amt > 0]
    debtors = [(amt, u) for u, amt in net_balances.items() if amt < 0]
    heapq.heapify(creditors)
    heapq.heapify(debtors)
    txs = []
    while creditors and debtors:
        neg_c, cred = heapq.heappop(creditors)
        debt, deb = heapq.heappop(debtors)
        pay = min(-neg_c, -debt)
        txs.append((deb, cred, pay))
        if -neg_c > pay:
            heapq.heappush(creditors, (-(-neg_c - pay), cred))
        if -debt > pay:
            heapq.heappush(debtors, (debt + pay, deb))
    return txs


nets = {"A": -700, "B": -300, "C": 600, "D": 400}
print(simplify_greedy(nets))  # [('A', 'C', 600), ('B', 'D', 300), ('A', 'D', 100)]
# Greedy can miss exact matches: here 3 transfers are enough, but it uses 4.
print(len(simplify_greedy({"A": -200, "B": -200, "C": -300, "D": 400, "E": 300})))  # 4
# Time Complexity: O(U log U); Space Complexity: O(U).
```

```javascript
// Approach 1: Greedy max-creditor / max-debtor matching
function simplifyGreedy(netBalances) {
    const creds = Object.entries(netBalances).filter(([, v]) => v > 0).map(([u, v]) => ({ u, v }));
    const debs = Object.entries(netBalances).filter(([, v]) => v < 0).map(([u, v]) => ({ u, v: -v }));
    const txs = [];
    while (creds.length && debs.length) {
        creds.sort((a, b) => b.v - a.v);
        debs.sort((a, b) => b.v - a.v);
        const c = creds[0], d = debs[0];
        const pay = Math.min(c.v, d.v);
        txs.push([d.u, c.u, pay]);
        c.v -= pay; d.v -= pay;
        if (c.v === 0) creds.shift();
        if (d.v === 0) debs.shift();
    }
    return txs;
}

console.log(JSON.stringify(simplifyGreedy({ A: -700, B: -300, C: 600, D: 400 })));  // [["A","C",600],["B","D",300],["A","D",100]]
// Greedy can miss exact matches: here 3 transfers are enough, but it uses 4.
console.log(simplifyGreedy({ A: -200, B: -200, C: -300, D: 400, E: 300 }).length);  // 4
// Time Complexity: O(U^2 log U) with sort (O(U log U) with binary heaps).
```

#### 2. Exact Minimum-Transaction Backtracking Solver **Optimal Transfers for Small Groups**

Searches opposite-sign settlements recursively with pruning (skipping duplicate balance values). It finds the true minimum when a subgroup cancels out by itself: debts `200, 200, 300` against credits `400, 300` need 3 transfers, where greedy used 4.

```python
# Approach 2: Exact minimum-transaction count via pruned backtracking (for small groups)
def min_transfers_exact(net_balances):
    debts = [v for v in net_balances.values() if v != 0]

    def dfs(start):
        while start < len(debts) and debts[start] == 0:
            start += 1
        if start == len(debts):
            return 0
        best = float("inf")
        seen = set()
        for i in range(start + 1, len(debts)):
            if debts[start] * debts[i] < 0 and debts[i] not in seen:
                seen.add(debts[i])
                debts[i] += debts[start]
                best = min(best, 1 + dfs(start + 1))
                debts[i] -= debts[start]
                if debts[start] + debts[i] == 0:
                    break  # Exact zero-cancellation is always optimal for this branch!
        return best

    return dfs(0)


print(min_transfers_exact({"A": -700, "B": -300, "C": 600, "D": 400}))  # 3
print(min_transfers_exact({"A": -200, "B": -200, "C": -300, "D": 400, "E": 300}))  # 3
# Time Complexity: Exponential worst-case (practical for U <= 12); finds true minimum.
```

```javascript
// Approach 2: Exact minimum-transaction count via pruned backtracking
function minTransfersExact(netBalances) {
    const debts = Object.values(netBalances).filter((v) => v !== 0);
    function dfs(start) {
        while (start < debts.length && debts[start] === 0) start++;
        if (start === debts.length) return 0;
        let best = Infinity;
        const seen = new Set();
        for (let i = start + 1; i < debts.length; i++) {
            if (debts[start] * debts[i] < 0 && !seen.has(debts[i])) {
                seen.add(debts[i]);
                debts[i] += debts[start];
                best = Math.min(best, 1 + dfs(start + 1));
                debts[i] -= debts[start];
                if (debts[start] + debts[i] === 0) break;
            }
        }
        return best;
    }
    return dfs(0);
}

console.log(minTransfersExact({ A: -700, B: -300, C: 600, D: 400 }));  // 3
console.log(minTransfersExact({ A: -200, B: -200, C: -300, D: 400, E: 300 }));  // 3
// Trade-off: Finds exact minimum count; use Greedy when group size U > 12.
```

> **Interactive animation:** `q-splitwise-greedy-vs-exact`

2. Split by Percent and by Shares Without Losing a Cent **Largest Remainder**

```text
Split 1000 cents as 33% / 33% / 34%, and split 100 cents by shares 1 : 1 : 1 and 2 : 1. The parts must
always add up to the total, whatever the weights are.
```

#### Answer: Percentages and shares are both weights **One Function for Every Split**

Give everyone the rounded-down amount. A few cents are left over, always fewer than there are people. Hand them out one by one to those who lost the most in rounding. Equal, percent and share splits all become a call to the same function.

```python
def split_by_weight(total_cents, weights):
    whole = sum(weights.values())
    if whole <= 0 or min(weights.values()) < 0:
        raise ValueError("weights must be non-negative and not all zero")
    shares = {u: total_cents * w // whole for u, w in weights.items()}
    lost = {u: total_cents * w % whole for u, w in weights.items()}  # what rounding down cut off
    left_over = total_cents - sum(shares.values())
    for u in sorted(weights, key=lambda u: -lost[u])[:left_over]:
        shares[u] += 1
    return shares


print(split_by_weight(1000, {"ana": 33, "ben": 33, "cy": 34}))  # {'ana': 330, 'ben': 330, 'cy': 340}
print(split_by_weight(100, {"ana": 1, "ben": 1, "cy": 1}))      # {'ana': 34, 'ben': 33, 'cy': 33}
print(split_by_weight(100, {"ana": 2, "ben": 1}))               # {'ana': 67, 'ben': 33}
```

```javascript
function splitByWeight(totalCents, weights) {
    const people = Object.entries(weights);
    const whole = people.reduce((sum, [, w]) => sum + w, 0);
    if (whole <= 0 || people.some(([, w]) => w < 0)) throw new Error("weights must be non-negative and not all zero");
    const parts = people.map(([user, w]) => ({
        user,
        cents: Math.floor((totalCents * w) / whole),
        lost: (totalCents * w) % whole, // what rounding down cut off
    }));
    let leftOver = totalCents - parts.reduce((sum, p) => sum + p.cents, 0);
    for (const p of [...parts].sort((a, b) => b.lost - a.lost)) {
        if (leftOver-- <= 0) break;
        p.cents += 1;
    }
    return Object.fromEntries(parts.map((p) => [p.user, p.cents]));
}

console.log(splitByWeight(1000, { ana: 33, ben: 33, cy: 34 }));  // { ana: 330, ben: 330, cy: 340 }
console.log(splitByWeight(100, { ana: 1, ben: 1, cy: 1 }));      // { ana: 34, ben: 33, cy: 33 }
console.log(splitByWeight(100, { ana: 2, ben: 1 }));             // { ana: 67, ben: 33 }
```

With equal shares the first person always pays the extra cent. If your users notice, start from a different person each time, for example from `expense_id % people`.

3. Someone Edits an Expense from Last Week **Derived Balances**

```text
Balances are stored as running totals. A user corrects an old expense from 900 to 600 cents, and another
deletes one. How do you keep the balances right, and show who changed what?
```

#### Answer: Keep every version, derive the balances **Never Patch a Total**

If you patch totals by hand, one missed case leaves them wrong forever, and you cannot tell when it happened. Store each change as an event and calculate the balances from the latest version of each expense. If that gets slow, cache the result. A cache can be rebuilt; a wrong total cannot.

```python
class Group:
    def __init__(self):
        self._events = []  # append-only: (expense_id, who, payer, shares or None)

    def save(self, expense_id, by, payer, shares):
        self._events.append((expense_id, by, payer, dict(shares)))  # new or edited

    def delete(self, expense_id, by):
        self._events.append((expense_id, by, None, None))

    def balances(self):
        latest = {e[0]: e for e in self._events}  # a later event replaces an earlier one
        net = {}
        for _, _, payer, shares in latest.values():
            for user, cents in (shares or {}).items():
                net[payer] = net.get(payer, 0) + cents
                net[user] = net.get(user, 0) - cents
        return net

    def history(self, expense_id):
        return [f"{by}: {'deleted' if s is None else sum(s.values())}" for i, by, _, s in self._events if i == expense_id]


g = Group()
g.save("E1", "ana", "ana", {"ana": 300, "ben": 300, "cy": 300})
g.save("E2", "ben", "ben", {"ana": 100, "ben": 100})
print(g.balances())  # {'ana': 500, 'ben': -200, 'cy': -300}
g.save("E1", "ben", "ana", {"ana": 200, "ben": 200, "cy": 200})
g.delete("E2", "ben")
print(g.balances(), g.history("E1"))  # {'ana': 400, 'ben': -200, 'cy': -200} ['ana: 900', 'ben: 600']
```

```javascript
class Group {
    #events = []; // append-only
    save(expenseId, by, payer, shares) { this.#events.push({ expenseId, by, payer, shares: { ...shares } }); }
    delete(expenseId, by) { this.#events.push({ expenseId, by, payer: null, shares: null }); }

    balances() {
        const latest = new Map(this.#events.map((e) => [e.expenseId, e])); // later events replace earlier ones
        const net = {};
        for (const { payer, shares } of latest.values()) {
            for (const [user, cents] of Object.entries(shares ?? {})) {
                net[payer] = (net[payer] ?? 0) + cents;
                net[user] = (net[user] ?? 0) - cents;
            }
        }
        return net;
    }
    history(expenseId) {
        const total = (shares) => Object.values(shares).reduce((a, b) => a + b, 0);
        return this.#events.filter((e) => e.expenseId === expenseId)
            .map((e) => `${e.by}: ${e.shares ? total(e.shares) : "deleted"}`);
    }
}

const g = new Group();
g.save("E1", "ana", "ana", { ana: 300, ben: 300, cy: 300 });
g.save("E2", "ben", "ben", { ana: 100, ben: 100 });
console.log(g.balances());  // { ana: 500, ben: -200, cy: -300 }
g.save("E1", "ben", "ana", { ana: 200, ben: 200, cy: 200 });
g.delete("E2", "ben");
console.log(g.balances(), g.history("E1"));  // { ana: 400, ben: -200, cy: -200 } [ 'ana: 900', 'ben: 600' ]
```

---

<a id="33-wallet-and-ledger"></a>

## 33. Digital Wallet, ATM & Double-Entry Ledger System

### Theory

- **Gold Standard** `Immutable Double-Entry Ledger` <!-- great -->
- **Invariant** `Sum(Debits) == Sum(Credits)` <!-- great -->
- **Auditability** `Append-Only (Reversals, Never Edits)` <!-- great -->
- **ATM Dispense** `State FSM + Cassette Dispense Strategy` <!-- good -->

If you build a Digital Wallet by storing a single mutable column `balance = 500` and overwriting `balance -= 100`, you will eventually suffer an un-debuggable accounting discrepancy. Every serious financial LLD uses **Double-Entry Bookkeeping** — an immutable append-only ledger where every monetary movement writes balanced debit and credit legs.

1. **Double-Entry Invariant:** Every `JournalEntry(tx_id, idem_key, legs)` consists of at least two immutable `LedgerLeg(account_id, delta_cents)` records whose deltas sum to **strictly `0`** (`Alice: -100`, `Bob: +100`). Money is never created or destroyed inside the ledger — external deposits move money from a system `EXTERNAL_FUNDING` account into `Alice`.
2. **Never `UPDATE` or `DELETE` posted ledger rows.** To fix a mistake or process a refund, append a *new* compensating `JournalEntry` reversing the legs. Your audit trail is 100% immutable and reconstructible at any historical timestamp!
3. **Materialized Balance Cache + Canonical Lock Ordering:** Computing `balance(acct)` by summing millions of rows on every transfer is slow, so maintain a cached `balance` updated atomically inside the same lock/transaction as the appended `JournalEntry` — acquiring account locks in canonical ascending ID order (`min(src, dst) < max(src, dst)`) to eliminate deadlocks.
4. **ATM Cash Dispenser LLD (State Machine + Dispensing Algorithm):**
   - FSM: `IDLE` → `CARD_INSERTED` → `AUTHENTICATED` → `DISPENSING` → `IDLE` (eject card on every exit path!).
   - **Cassette Dispensing Trap:** A naive greedy dispenser (`$100 -> $50 -> $20`) **fails** to dispense `$60` when the ATM holds `{50: 1, 20: 3}` (greedy picks `$50`, gets stuck with `$10` left, even though `3 × $20 = $60` works!). Bounded Dynamic Programming / backtracking finds an exact cassette plan whenever one exists.

#### Double-Entry Ledger + ATM Cassette Architecture

```text
  JournalEntry #42 (idem="K-9", sum == 0):
    Leg 1: Account(Alice)  -500 cents
    Leg 2: Account(Bob)    +500 cents
    ──► Reversal = New JournalEntry #43 (Alice +500, Bob -500) [Never edit #42!]
```

> **Analogy** 🎬
>
> **Picture it — an ink-pen accounting book vs an erasable whiteboard**
>
> A mutable `balance` field is a whiteboard: once erased, nobody knows why \$50 disappeared. A double-entry ledger is a numbered ink book where every dollar leaving one column enters another column on the same line, and corrections are written as new reversal lines.

> **Interactive animation:** `lld-double-entry-ledger`

#### Class Diagram of the Ledger

> **Structure diagram:** `ledger` — An entry owns two or more legs that add up to zero. Accounts are only referred to by ID.

#### When to Use It & How to Approach Problems with It

1. **Always check `sum(leg.delta for leg in legs) == 0` inside `Ledger.post()`** — fail fast if any transfer isn't balanced.
2. **Combine Double-Entry + Idempotency Key + Canonical Lock Ordering** for production-grade financial transfers.

```python
# Immutable Double-Entry Ledger enforcing zero-sum journal entries & auditability
from dataclasses import dataclass


@dataclass(frozen=True)
class Leg:
    account_id: str
    delta_cents: int


class DoubleEntryLedger:
    def __init__(self):
        self._entries = []
        self._balances = {}
        self._seen_idem = {}

    def post(self, idem_key, legs):
        if idem_key in self._seen_idem:
            return self._seen_idem[idem_key]
        if sum(l.delta_cents for l in legs) != 0:
            raise ValueError("Unbalanced journal entry: deltas must sum to 0")
        # Enforce non-negative balance for customer accounts (not SYSTEM_FUNDING)
        change = {}  # Add up legs first: one entry may touch the same account twice
        for l in legs:
            change[l.account_id] = change.get(l.account_id, 0) + l.delta_cents
        for acct, delta in change.items():
            if not acct.startswith("SYS_") and self._balances.get(acct, 0) + delta < 0:
                raise ValueError(f"Insufficient funds in {acct}")
        entry_id = f"JE-{len(self._entries) + 1}"
        self._entries.append((entry_id, tuple(legs)))
        for acct, delta in change.items():
            self._balances[acct] = self._balances.get(acct, 0) + delta
        self._seen_idem[idem_key] = entry_id
        return entry_id

    def balance(self, acct):
        return self._balances.get(acct, 0)


led = DoubleEntryLedger()
led.post("dep-1", [Leg("SYS_BANK", -1000), Leg("Alice", 1000)])
led.post("tx-1", [Leg("Alice", -350), Leg("Bob", 350)])
led.post("tx-1", [Leg("Alice", -350), Leg("Bob", 350)])  # idempotent retry!
print(led.balance("Alice"), led.balance("Bob"), sum(led._balances.values()))  # 650 350 0
```

```javascript
// Immutable Double-Entry Ledger enforcing zero-sum journal entries & auditability
class DoubleEntryLedger {
    #entries = [];
    #balances = new Map();
    #seen = new Map(); // idempotency key -> entry ID
    balance(acct) { return this.#balances.get(acct) ?? 0; }

    post(idemKey, legs) { // legs: [accountId, deltaCents]
        if (this.#seen.has(idemKey)) return this.#seen.get(idemKey);
        if (legs.reduce((sum, [, d]) => sum + d, 0) !== 0) throw new Error("Unbalanced entry: deltas must sum to 0");
        const change = new Map(); // add up legs first: one entry may touch an account twice
        for (const [acct, d] of legs) change.set(acct, (change.get(acct) ?? 0) + d);
        for (const [acct, d] of change) {
            if (!acct.startsWith("SYS_") && this.balance(acct) + d < 0) throw new Error(`Insufficient funds in ${acct}`);
        }
        const entryId = `JE-${this.#entries.length + 1}`;
        this.#entries.push(Object.freeze({ entryId, legs }));
        for (const [acct, d] of change) this.#balances.set(acct, this.balance(acct) + d);
        this.#seen.set(idemKey, entryId);
        return entryId;
    }
}

const led = new DoubleEntryLedger();
led.post("dep-1", [["SYS_BANK", -1000], ["Alice", 1000]]);
led.post("tx-1", [["Alice", -350], ["Bob", 350]]);
led.post("tx-1", [["Alice", -350], ["Bob", 350]]); // idempotent retry!
console.log(led.balance("Alice"), led.balance("Bob"), led.balance("SYS_BANK"));  // 650 350 -1000
```

- **Strength — Complete audit trail, mathematically verifiable conservation of money (`sum == 0`), effortless reconciliation.**
- **Weakness — Slightly more write volume (2+ rows per transfer)**, which is negligible compared to the cost of silent balance corruption.

### Questions

1. ATM Cash Dispenser: Greedy Chain of Responsibility vs Exact Bounded-Cassette Solver **Greedy Failure vs Exact Search**

```text
Scenario: An ATM holds cassettes `{50: 1, 20: 3}` and a customer withdraws `$60`.
Compare (1) Greedy Chain of Responsibility (fails on $60 because it grabs $50 first!)
vs (2) Exact Bounded-Cassette solver (finds `{20: 3}` and commits atomically).
```

#### 1. Greedy Denomination Chain (Fails on Non-Canonical Cassettes) **False Rejection**

Greedy always takes the largest bill first, getting stuck at remainder `$10` when `{50: 1, 20: 3}` is asked for `$60`.

```python
# Approach 1: Greedy dispenser (fast, but misses valid combinations like 3x$20 for $60)
def dispense_greedy(cassettes, amount):
    plan, rem = {}, amount
    for bill in sorted(cassettes.keys(), reverse=True):
        take = min(rem // bill, cassettes[bill])
        if take > 0:
            plan[bill] = take
            rem -= bill * take
    return plan if rem == 0 else None


print(dispense_greedy({50: 1, 20: 3}, 60))  # None
# Trade-off: Fails on {50:1, 20:3} for $60 even though 3x$20 = $60 is available!
```

```javascript
// Approach 1: Greedy dispenser (misses 3x$20 when $50 bill is present)
function dispenseGreedy(cassettes, amount) {
    const plan = {};
    let rem = amount;
    for (const bill of Object.keys(cassettes).map(Number).sort((a, b) => b - a)) {
        const take = Math.min(Math.floor(rem / bill), cassettes[bill]);
        if (take > 0) { plan[bill] = take; rem -= bill * take; }
    }
    return rem === 0 ? plan : null;
}
console.log(dispenseGreedy({ 50: 1, 20: 3 }, 60));  // null
// Trade-off: Greedy fails whenever a larger bill leaves an unmakeable remainder.
```

#### 2. Exact Bounded-Cassette Backtracking Dispenser (Optimal) **100% Exact · Atomic Commit**

Searches largest-bill-first (like greedy, so plans usually stay short, though not always the shortest) but backtracks when a remainder cannot be made, committing cassette decrements *only* after finding an exact plan.

```python
# Approach 2: Exact bounded-cassette solver (tries large bills first, never false-rejects)
class AtmDispenser:
    def __init__(self, cassettes):
        self._cassettes = dict(cassettes)

    def dispense(self, amount):
        bills = sorted(self._cassettes.keys(), reverse=True)

        def solve(idx, rem, chosen):
            if rem == 0:
                return dict(chosen)
            if idx == len(bills):
                return None
            b = bills[idx]
            max_take = min(rem // b, self._cassettes[b])
            for take in range(max_take, -1, -1):
                if take > 0:
                    chosen[b] = take
                elif b in chosen:
                    del chosen[b]
                res = solve(idx + 1, rem - b * take, chosen)
                if res is not None:
                    return res
            chosen.pop(b, None)
            return None

        plan = solve(0, amount, {})
        if plan is None:
            return None
        for b, cnt in plan.items():
            self._cassettes[b] -= cnt
        return plan


atm = AtmDispenser({50: 1, 20: 3})
print(atm.dispense(60), atm._cassettes)  # {20: 3} {50: 1, 20: 0}
# Trade-off: Finds exact 3x$20 cleanly and commits cassette inventory atomically.
```

```javascript
// Approach 2: Exact bounded-cassette backtracking dispenser (atomic commit)
class AtmDispenser {
    constructor(cassettes) { this.cassettes = { ...cassettes }; }

    dispense(amount) {
        const bills = Object.keys(this.cassettes).map(Number).sort((a, b) => b - a);
        const solve = (idx, rem, chosen) => {
            if (rem === 0) return { ...chosen };
            if (idx === bills.length) return null;
            const b = bills[idx];
            const maxTake = Math.min(Math.floor(rem / b), this.cassettes[b]);
            for (let take = maxTake; take >= 0; take--) {
                if (take > 0) chosen[b] = take; else delete chosen[b];
                const res = solve(idx + 1, rem - b * take, chosen);
                if (res) return res;
            }
            delete chosen[b];
            return null;
        };
        const plan = solve(0, amount, {});
        if (!plan) return null;
        for (const [b, cnt] of Object.entries(plan)) this.cassettes[b] -= cnt;
        return plan;
    }
}

const atm = new AtmDispenser({ 50: 1, 20: 3 });
console.log(JSON.stringify(atm.dispense(60)), JSON.stringify(atm.cassettes));  // {"20":3} {"20":0,"50":1}
// Trade-off: Never falsely rejects valid cassette combinations; atomic stock update.
```

> **Interactive animation:** `q-atm-greedy-vs-exact`

2. A Hotel Blocks 200 on Your Card **Authorize, Capture, Release**

```text
At check-in a hotel reserves 200. At check-out it takes 150 and the rest is freed. A guest must not spend
reserved money twice. Model this in a wallet without moving any money at check-in.
```

#### Answer: Two numbers, balance and available **available = balance − open holds**

The **balance** changes only when money really moves. A **hold** only lowers what is *available*. Capturing takes money (at most the held amount) and closes the hold. Releasing just closes it. A closed hold can never be captured again.

```python
class Wallet:
    def __init__(self, cents):
        self.balance, self._holds, self._seq = cents, {}, 0

    @property
    def available(self):
        return self.balance - sum(self._holds.values())

    def authorize(self, cents):
        if cents <= 0 or cents > self.available:
            raise ValueError(f"only {self.available} available")
        self._seq += 1
        self._holds[f"H{self._seq}"] = cents
        return f"H{self._seq}"

    def capture(self, hold_id, cents):
        if not 0 < cents <= self._holds.get(hold_id, 0):
            raise ValueError("hold is closed or too small")
        del self._holds[hold_id]  # the rest is freed at the same moment
        self.balance -= cents

    def release(self, hold_id):
        self._holds.pop(hold_id, None)  # releasing twice is harmless


w = Wallet(300)
hold = w.authorize(200)
print(w.balance, w.available)  # 300 100
try:
    w.authorize(150)
except ValueError as err:
    print(err)  # only 100 available
w.capture(hold, 150)
print(w.balance, w.available)  # 150 150
```

```javascript
class Wallet {
    #holds = new Map();
    #seq = 0;
    constructor(cents) { this.balance = cents; }
    get available() { return this.balance - [...this.#holds.values()].reduce((a, b) => a + b, 0); }

    authorize(cents) {
        if (cents <= 0 || cents > this.available) throw new Error(`only ${this.available} available`);
        const id = `H${++this.#seq}`;
        this.#holds.set(id, cents);
        return id;
    }
    capture(holdId, cents) {
        if (!(cents > 0 && cents <= (this.#holds.get(holdId) ?? 0))) throw new Error("hold is closed or too small");
        this.#holds.delete(holdId); // the rest is freed at the same moment
        this.balance -= cents;
    }
    release(holdId) { this.#holds.delete(holdId); } // releasing twice is harmless
}

const w = new Wallet(300);
const hold = w.authorize(200);
console.log(w.balance, w.available);  // 300 100
try { w.authorize(150); } catch (err) { console.log(err.message); }  // only 100 available
w.capture(hold, 150);
console.log(w.balance, w.available);  // 150 150
```

Holds need an expiry date too, or a hotel that forgets to release one blocks the money forever. This is the seat hold from Topic 28 again, with money instead of seats.

3. Match Buyers and Sellers: A Stock Order Book **Price-Time Priority**

```text
Limit orders arrive one at a time. Match each new order against the best price on the other side. At the
same price, the older order goes first. The trade happens at the resting order's price. Orders can fill
partly, and can be cancelled.
```

#### Answer: One heap per side, ordered by price and then by arrival **T(log N) per Match**

Python and JavaScript heaps are min-heaps, so store bids with a negative price: the highest bid then comes out first. The arrival number breaks ties and gives time priority for free. A cancelled order is only marked, and it is skipped when it reaches the top.

```python
import heapq


class OrderBook:
    def __init__(self):
        self._heaps = {"BUY": [], "SELL": []}
        self._live, self._seq = {}, 0  # order_id -> quantity left

    def submit(self, order_id, side, price, qty):
        other = "SELL" if side == "BUY" else "BUY"
        trades = []
        while qty > 0 and (best := self._best(other)):
            best_price, maker = best
            if (price < best_price) if side == "BUY" else (price > best_price):
                break  # prices do not cross
            traded = min(qty, self._live[maker])
            trades.append((maker, traded, best_price))  # the resting order sets the price
            qty -= traded
            self._live[maker] -= traded
        if qty > 0:
            self._seq += 1
            self._live[order_id] = qty
            heapq.heappush(self._heaps[side], (-price if side == "BUY" else price, self._seq, order_id))
        return trades

    def cancel(self, order_id):
        return self._live.pop(order_id, 0) > 0

    def _best(self, side):
        heap = self._heaps[side]
        while heap and self._live.get(heap[0][2], 0) == 0:  # filled or cancelled
            self._live.pop(heapq.heappop(heap)[2], None)
        return (abs(heap[0][0]), heap[0][2]) if heap else None


book = OrderBook()
book.submit("S1", "SELL", 101, 5)
book.submit("S2", "SELL", 100, 5)
book.submit("S3", "SELL", 100, 5)
print(book.submit("B1", "BUY", 100, 7))  # [('S2', 5, 100), ('S3', 2, 100)]
print(book.cancel("S3"), book.submit("B2", "BUY", 102, 6))  # True [('S1', 5, 101)]
print(book.submit("S4", "SELL", 90, 3))  # [('B2', 1, 102)]
```

```javascript
class OrderBook {
    // Sorted arrays keep this readable; a real engine uses a heap or a tree of price levels
    #books = { BUY: [], SELL: [] };
    #seq = 0;
    #better = { BUY: (a, b) => b.price - a.price || a.seq - b.seq, SELL: (a, b) => a.price - b.price || a.seq - b.seq };

    submit(id, side, price, qty) {
        const other = this.#books[side === "BUY" ? "SELL" : "BUY"];
        const crosses = (best) => (side === "BUY" ? price >= best.price : price <= best.price);
        const trades = [];
        while (qty > 0 && other.length && crosses(other[0])) {
            const maker = other[0];
            const traded = Math.min(qty, maker.qty);
            trades.push(`${maker.id}:${traded}@${maker.price}`); // the resting order sets the price
            qty -= traded;
            maker.qty -= traded;
            if (maker.qty === 0) other.shift();
        }
        if (qty > 0) {
            this.#books[side].push({ id, price, qty, seq: ++this.#seq });
            this.#books[side].sort(this.#better[side]);
        }
        return trades;
    }
    cancel(id) {
        for (const book of Object.values(this.#books)) {
            const i = book.findIndex((o) => o.id === id);
            if (i !== -1) { book.splice(i, 1); return true; }
        }
        return false;
    }
}

const book = new OrderBook();
book.submit("S1", "SELL", 101, 5);
book.submit("S2", "SELL", 100, 5);
book.submit("S3", "SELL", 100, 5);
console.log(book.submit("B1", "BUY", 100, 7));  // [ 'S2:5@100', 'S3:2@100' ]
console.log(book.cancel("S3"), book.submit("B2", "BUY", 102, 6));  // true [ 'S1:5@101' ]
console.log(book.submit("S4", "SELL", 90, 3));  // [ 'B2:1@102' ]
```

> **Interactive animation:** `q-order-book-match`

**Why no locks?** Real exchanges run each stock on **one thread**. Orders arrive through a queue, so matching is simple, repeatable and very fast. That is thread confinement from Topic 16.

---

<a id="34-chess-engine"></a>

## 34. Chess Game Engine: Complex Rule Validation, Check & Replay

### Theory

- **Archetype** `Complex Polymorphic Rule Engine` <!-- great -->
- **Key Split** `Pseudo-Legal vs Fully Legal Moves` <!-- great -->
- **Patterns** `Strategy (Piece) + Command (Move/Undo)` <!-- great -->
- **Key Invariant** `Own King Never Left in Check` <!-- bad -->

**Chess** is the ultimate test of separating **piece movement geometry** from **global board invariants**. Engineers who try to compute "does this move expose my king to a pin?" inside `Rook.can_move()` end up with a knotted mess. Real chess engines split validation cleanly into two stages.

1. **Two-Stage Move Validation (The Secret of Clean Chess LLD):**
   - **Stage 1 — Pseudo-Legal Moves (Piece Strategy):** Each piece type (`King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`) generates candidate squares based *only* on its movement geometry and path obstruction (sliding rays stop at the first piece; knights jump).
   - **Stage 2 — Global Legality Filter (`Board` + `KingSafety`):** Temporarily execute the candidate move (`apply_move`), test `not is_in_check(moving_color)`, and immediately roll it back (`undo_move`). Any move that leaves your own king under attack (pinned pieces, failing to escape check) is automatically filtered out!
2. **Command / MoveRecord Object for `undo()` and PGN Replay:**
   - Every executed move records `MoveRecord(from_sq, to_sq, moved_piece, captured_piece, prev_has_moved)` so `undo()` restores the *exact* prior board state in `O(1)` — powering both Stage-2 king-safety simulation and player undo/game replay!
3. **Checkmate vs Stalemate fall out cleanly from `legal_moves(color)`:**
   - `len(legal_moves(color)) == 0` AND `is_in_check(color)` → **CHECKMATE**.
   - `len(legal_moves(color)) == 0` AND `not is_in_check(color)` → **STALEMATE**.

#### Two-Stage Chess Move Pipeline

```text
  PieceStrategy.pseudo_moves(board, sq)
       │ (geometry + ray obstruction only)
       ▼
  For each candidate move:
    apply_move(m) ──► is_in_check(my_color)? ──► undo_move(m)
                            │ No
                            ▼
                     Fully Legal Move!
```

> **Analogy** 🎬
>
> **Picture it — a draft-and-verify safety check**
>
> Instead of teaching every individual chess piece how every *other* piece on the board might pin it, each piece knows only how it walks, and the referee runs a 1-move "what-if" simulation to verify the king stays safe before approving the move.

> **Interactive animation:** `lld-chess-two-stage`

#### Class Diagram of the Chess Engine

> **Structure diagram:** `chess` — Pieces know how they walk. The position knows whether the king is safe. The move record makes undo exact.

#### When to Use It & How to Approach Problems with It

1. **Reuse one sliding-ray helper** for Rook (`orthogonal`), Bishop (`diagonal`), and Queen (`orthogonal + diagonal`) — zero duplicated loop logic.
2. **Track `king_pos[color]` directly on `Board`** so `is_in_check(color)` never has to scan 64 squares just to find the king.

```python
# Shared ray generator reused cleanly by Rook, Bishop & Queen strategies
def sliding_moves(grid, r, c, color, dirs):
    moves = []
    for dr, dc in dirs:
        nr, nc = r + dr, c + dc
        while 0 <= nr < 8 and 0 <= nc < 8:
            target = grid[nr][nc]
            if target is None:
                moves.append((nr, nc))
            else:
                if target[0] != color:
                    moves.append((nr, nc))  # capture enemy
                break  # blocked by any piece
            nr += dr
            nc += dc
    return moves


g = [[None] * 8 for _ in range(8)]
g[0][0] = ("W", "R"); g[0][2] = ("B", "P"); g[2][0] = ("W", "P")
print(sliding_moves(g, 0, 0, "W", [(0, 1), (0, -1), (1, 0), (-1, 0)]))  # [(0, 1), (0, 2), (1, 0)]
```

```javascript
// Shared ray generator reused cleanly by Rook, Bishop & Queen strategies
function slidingMoves(grid, r, c, color, dirs) {
    const moves = [];
    for (const [dr, dc] of dirs) {
        for (let nr = r + dr, nc = c + dc; nr >= 0 && nr < 8 && nc >= 0 && nc < 8; nr += dr, nc += dc) {
            const target = grid[nr][nc];
            if (target === null) { moves.push([nr, nc]); continue; }
            if (target.color !== color) moves.push([nr, nc]); // capture enemy
            break; // blocked by any piece
        }
    }
    return moves;
}

const g = Array.from({ length: 8 }, () => Array(8).fill(null));
g[0][0] = { color: "W", kind: "R" };
g[0][2] = { color: "B", kind: "P" };
g[2][0] = { color: "W", kind: "P" };
const ORTHOGONAL = [[0, 1], [0, -1], [1, 0], [-1, 0]];
console.log(JSON.stringify(slidingMoves(g, 0, 0, "W", ORTHOGONAL)));  // [[0,1],[0,2],[1,0]]
```

- **Strength — Keeps every Piece class tiny and guarantees 100% accurate pin, check, checkmate & stalemate handling.**
- **Weakness — Special rules (castling rights, en passant target square, promotion) must also be stored on `MoveRecord` for exact undo.**

### Questions

1. Detecting Pinned Pieces & Checkmate via Two-Stage Apply/Undo Filtering **Two-Stage Validation**

```text
Scenario: White King at (0,0), White Rook at (0,1), Black Rook at (0,4). The White Rook is
horizontally pinned to its King — moving vertically to (1,1) would expose the White King!
Compare (1) Pseudo-legal move generation alone (allows illegal pinned move) vs
(2) Two-stage Apply -> Check-Test -> Undo legal-move filtering.
```

#### 1. Pseudo-Legal Generation Only (Allows Illegal Pin Exposure) **Broken King-Safety Invariant**

Checking only rook ray geometry allows moving `(0,1) -> (1,1)`, illegally exposing the White King at `(0,0)` to the Black Rook at `(0,4)`.

```python
# Approach 1: Pseudo-legal moves only (ignores king safety / pins)
def rook_pseudo(board, r, c, color):
    out = []
    for dr, dc in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        nr, nc = r + dr, c + dc
        while 0 <= nr < 8 and 0 <= nc < 8:
            if (nr, nc) not in board:
                out.append((nr, nc))
            else:
                if board[(nr, nc)][0] != color:
                    out.append((nr, nc))
                break
            nr += dr; nc += dc
    return out


pos = {(0, 0): ("W", "K"), (0, 1): ("W", "R"), (0, 4): ("B", "R")}
# Notice (1, 1) is in pseudo-moves even though it exposes W-King to B-Rook!
print((1, 1) in rook_pseudo(pos, 0, 1, "W"))  # True
# Trade-off: Violates chess invariant by leaving own king in check.
```

```javascript
// Approach 1: Pseudo-legal moves only (misses horizontal pin on White Rook)
function rookPseudo(board, r, c, color) {
    const out = [];
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const k = `${nr},${nc}`;
            if (!board.has(k)) out.push(k);
            else { if (board.get(k)[0] !== color) out.push(k); break; }
            nr += dr; nc += dc;
        }
    }
    return out;
}
const pos = new Map([["0,0", ["W", "K"]], ["0,1", ["W", "R"]], ["0,4", ["B", "R"]]]);
console.log(rookPseudo(pos, 0, 1, "W").includes("1,1"));  // true
// Trade-off: Fails to reject moves that expose own king to check.
```

#### 2. Two-Stage Legal Move Filter with Reversible `apply`/`undo` (Optimal) **Pin-Safe · Clean Separation**

Simulates each pseudo-legal move, verifies no enemy piece attacks the moving side's king, and undoes cleanly. Only moves staying along the pin ray `(0,2), (0,3), (0,4)` survive!

```python
# Approach 2: Two-stage Apply -> Check-Test -> Undo legal move filtering
class MiniChessBoard:
    DIRS = {"R": ((0, 1), (0, -1), (1, 0), (-1, 0)), "K": ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1))}

    def __init__(self, pieces):
        self.pieces = dict(pieces)  # (r,c) -> (color, kind)

    def pseudo_moves(self, sq):
        color, kind = self.pieces[sq]
        r, c = sq
        out = []
        for dr, dc in self.DIRS[kind]:
            nr, nc = r + dr, c + dc
            while 0 <= nr < 8 and 0 <= nc < 8:
                if (nr, nc) not in self.pieces:
                    out.append((nr, nc))
                else:
                    if self.pieces[(nr, nc)][0] != color:
                        out.append((nr, nc))
                    break
                if kind == "K":
                    break
                nr += dr; nc += dc
        return out

    def is_in_check(self, color):
        king_sq = next(sq for sq, p in self.pieces.items() if p == (color, "K"))
        for sq, (c, _) in self.pieces.items():
            if c != color and king_sq in self.pseudo_moves(sq):
                return True
        return False

    def legal_moves(self, sq):
        color = self.pieces[sq][0]
        legal = []
        for dst in self.pseudo_moves(sq):
            moved = self.pieces.pop(sq)
            captured = self.pieces.get(dst)
            self.pieces[dst] = moved
            if not self.is_in_check(color):
                legal.append(dst)
            # Undo move in O(1)
            self.pieces[sq] = self.pieces.pop(dst)
            if captured is not None:
                self.pieces[dst] = captured
        return sorted(legal)


b = MiniChessBoard({(0, 0): ("W", "K"), (0, 1): ("W", "R"), (0, 4): ("B", "R")})
print("pinned_rook_legal:", b.legal_moves((0, 1)))  # pinned_rook_legal: [(0, 2), (0, 3), (0, 4)]
# Trade-off: Piece geometry stays simple while pins, checks, and checkmate are 100% exact.
```

```javascript
// Approach 2: Two-stage Apply -> Check-Test -> Undo legal move filtering
class MiniChessBoard {
    static DIRS = {
        R: [[0, 1], [0, -1], [1, 0], [-1, 0]],
        K: [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]],
    };
    constructor(entries) { this.pieces = new Map(entries); }

    pseudoMoves(sq) {
        const [color, kind] = this.pieces.get(sq);
        const [r, c] = sq.split(",").map(Number);
        const out = [];
        for (const [dr, dc] of MiniChessBoard.DIRS[kind]) {
            let nr = r + dr, nc = c + dc;
            while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
                const k = `${nr},${nc}`;
                if (!this.pieces.has(k)) out.push(k);
                else { if (this.pieces.get(k)[0] !== color) out.push(k); break; }
                if (kind === "K") break;
                nr += dr; nc += dc;
            }
        }
        return out;
    }

    isInCheck(color) {
        let kingSq = null;
        for (const [sq, [c, k]] of this.pieces) if (c === color && k === "K") kingSq = sq;
        for (const [sq, [c]] of this.pieces) {
            if (c !== color && this.pseudoMoves(sq).includes(kingSq)) return true;
        }
        return false;
    }

    legalMoves(sq) {
        const color = this.pieces.get(sq)[0];
        const legal = [];
        for (const dst of this.pseudoMoves(sq)) {
            const moved = this.pieces.get(sq);
            const captured = this.pieces.get(dst);
            this.pieces.delete(sq);
            this.pieces.set(dst, moved);
            if (!this.isInCheck(color)) legal.push(dst);
            this.pieces.delete(dst);
            this.pieces.set(sq, moved);
            if (captured) this.pieces.set(dst, captured);
        }
        return legal.sort();
    }
}

const b = new MiniChessBoard([["0,0", ["W", "K"]], ["0,1", ["W", "R"]], ["0,4", ["B", "R"]]]);
console.log("pinned_rook_legal:", JSON.stringify(b.legalMoves("0,1")));  // pinned_rook_legal: ["0,2","0,3","0,4"]
// Trade-off: Cleanly filters out vertical moves that would expose the White King.
```

> **Interactive animation:** `q-chess-pin-filter`

2. Checkmate, Stalemate or Just Check? **Reusing the Legality Filter**

```text
Extend the engine with a queen, and write status(color). Black's king is on a8. Check three positions:
white queen on b7 protected by its king, white queen on b6, and white queen on a1.
```

#### Answer: Two questions give four answers **In Check? × Any Legal Move?**

No legal move and in check: **checkmate**. No legal move and not in check: **stalemate**, which is a draw. A legal move and in check: **check**. Otherwise, play on. There is no special code for "mate".

```python
LINES = ((0, 1), (0, -1), (1, 0), (-1, 0))
DIAGONALS = ((1, 1), (1, -1), (-1, 1), (-1, -1))
MOVES = {"R": LINES, "B": DIAGONALS, "Q": LINES + DIAGONALS, "K": LINES + DIAGONALS}


def attacks(pieces, sq):
    color, kind = pieces[sq]
    for dr, dc in MOVES[kind]:
        r, c = sq[0] + dr, sq[1] + dc
        while 0 <= r < 8 and 0 <= c < 8:
            target = pieces.get((r, c))
            if target is None or target[0] != color:
                yield (r, c)
            if target is not None or kind == "K":
                break
            r, c = r + dr, c + dc


def in_check(pieces, color):
    king = next(sq for sq, p in pieces.items() if p == (color, "K"))
    return any(king in attacks(pieces, sq) for sq, p in pieces.items() if p[0] != color)


def has_legal_move(pieces, color):
    for sq in [s for s, p in pieces.items() if p[0] == color]:
        for dst in attacks(pieces, sq):
            after = {s: p for s, p in pieces.items() if s != sq}  # try the move on a copy
            after[dst] = pieces[sq]
            if not in_check(after, color):
                return True
    return False


def status(pieces, color):
    check, can_move = in_check(pieces, color), has_legal_move(pieces, color)
    return {(True, False): "CHECKMATE", (False, False): "STALEMATE", (True, True): "CHECK"}.get((check, can_move), "PLAY")


def square(name):  # "a8" -> (0, 0), "h1" -> (7, 7)
    return 8 - int(name[1]), ord(name[0]) - 97


for queen, king in (("b7", "b6"), ("b6", "e1"), ("a1", "e1")):
    pieces = {square("a8"): ("B", "K"), square(queen): ("W", "Q"), square(king): ("W", "K")}
    print(queen, status(pieces, "B"))
# b7 CHECKMATE
# b6 STALEMATE
# a1 CHECK
```

```javascript
const LINES = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const DIAGONALS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const MOVES = { R: LINES, B: DIAGONALS, Q: [...LINES, ...DIAGONALS], K: [...LINES, ...DIAGONALS] };

// pieces: Map of square index (0 = a8 ... 63 = h1) -> "WQ", "BK", ...
function attacks(pieces, sq) {
    const [color, kind] = pieces.get(sq), out = [];
    for (const [dr, dc] of MOVES[kind]) {
        for (let r = Math.floor(sq / 8) + dr, c = (sq % 8) + dc; r >= 0 && r < 8 && c >= 0 && c < 8; r += dr, c += dc) {
            const target = pieces.get(r * 8 + c);
            if (!target || target[0] !== color) out.push(r * 8 + c);
            if (target || kind === "K") break;
        }
    }
    return out;
}

function inCheck(pieces, color) {
    const [king] = [...pieces].find(([, p]) => p === `${color}K`);
    return [...pieces].some(([sq, p]) => p[0] !== color && attacks(pieces, sq).includes(king));
}

function hasLegalMove(pieces, color) {
    return [...pieces].some(([sq, p]) => p[0] === color && attacks(pieces, sq).some((dst) => {
        const after = new Map(pieces); // try the move on a copy
        after.delete(sq);
        after.set(dst, p);
        return !inCheck(after, color);
    }));
}

function status(pieces, color) {
    const check = inCheck(pieces, color);
    if (hasLegalMove(pieces, color)) return check ? "CHECK" : "PLAY";
    return check ? "CHECKMATE" : "STALEMATE";
}

const square = (name) => (8 - Number(name[1])) * 8 + name.charCodeAt(0) - 97;
for (const [queen, king] of [["b7", "b6"], ["b6", "e1"], ["a1", "e1"]]) {
    console.log(queen, status(new Map([[square("a8"), "BK"], [square(queen), "WQ"], [square(king), "WK"]]), "B"));
}
// b7 CHECKMATE
// b6 STALEMATE
// a1 CHECK
```

3. Castling, En Passant, Promotion: Where Does Each Rule Live? **Placing Awkward Rules**

```text
Three special moves do not fit "each piece knows how it walks". For each, say what extra state is needed,
who checks it, and what undo must restore.
```

#### Answer: The position holds the memory, the move holds the undo data **State · Generator · Undo**

1. **Castling** (king and rook move together).
   - State: four flags for who may still castle where. A flag is lost when that king or rook moves, **or when the rook is captured**.
   - Check: the king's generator offers it only if the flag is set, the squares between are empty, and the king is not in check and does not cross or land on an attacked square.
   - Undo: both pieces and the old flags.
2. **En passant** (a pawn captures a pawn that has just moved two squares).
   - State: one optional square, set by a two-square pawn move and cleared by the very next move.
   - Check: the pawn's generator treats that square as capturable.
   - Undo: the captured pawn, which stood on a **different** square than the target, and the old en-passant square.
3. **Promotion** (a pawn reaches the last row).
   - State: none.
   - Check: the generator creates four moves, one each for queen, rook, bishop and knight. The choice is part of the move.
   - Undo: put a **pawn** back, not the new piece.

The pattern: whatever a rule must *remember* belongs to the position. Whatever undo must *restore* belongs to the move record. Then the two-stage filter from this topic works for all three without any change.

---

<a id="35-in-memory-file-system"></a>

## 35. In-Memory File System & Composable Search Engine

### Theory

- **Core Pattern** `Composite Tree (File + Directory)` <!-- great -->
- **Search Pattern** `Specification Filter Combinators` <!-- great -->
- **Path Parsing** `Normalize / Split Segments Safely` <!-- good -->
- **Classic Extension** `Permissions + Size Caching` <!-- good -->

Designing an **In-Memory File System** (plus Unix `find`-style search) is a favorite Amazon/Google LLD interview question because it pairs the **Composite Pattern** (uniform recursive tree of `FileNode` and `DirectoryNode`) with **Specification Filters** (composable search by extension, min size, name prefix, or modified time).

1. **Composite Hierarchy (`FSNode` → `File` | `Directory`):**
   - Both `File` and `Directory` share common metadata (`name`, `created_at`, `owner`, `permissions`) and a uniform `size_bytes()` method (`File` returns `len(content)`; `Directory` sums children recursively or reads a maintained size counter).
   - Keep `Directory`-only operations (`add_child`, `list_children`) off `File` (ISP!) so `File` never throws `NotImplementedError` on `add_child()`.
2. **Path Normalization & Traversal Safety:**
   - Parse `/a/b/../c/` at the boundary into clean segments `["a", "c"]`. Going above the root stays at the root, as Unix does (`/../x` is `/x`), so a caller can never escape the tree.
   - `mkdir_p(path)` creates missing parent directories along the path, failing cleanly if an intermediate segment is a `File`!
3. **Composable `find(root, spec)` Search Engine:**
   - Instead of writing `find_by_ext()`, `find_by_size()`, `find_by_ext_and_size()`, pass any **Specification** predicate (`ExtSpec(".log") & MinSizeSpec(1024)`) into one DFS/BFS traversal!

#### Composite File Tree + Composable Search Filter

```text
  / (Directory)
   ├── logs/ (Directory)
   │     ├── app.log (File, 2048 B)    ◄── matches Ext(".log") AND Size >= 1000
   │     └── tiny.log (File, 100 B)
   └── README.md (File, 1500 B)
```

> **Analogy** 🎬
>
> **Picture it — Russian nesting boxes with smart search lenses**
>
> A folder holds either documents or more folders (Composite). Instead of building a separate flashlight for every search query, you stack color lenses (`AND`, `OR`, `NOT` Specifications) onto one universal scanner.

> **Interactive animation:** `lld-fs-composite-search`

#### Class Diagram of the File System

> **Structure diagram:** `file-system` — The Composite pattern: a directory is a node that holds nodes, so `size()` works the same on a file and on a whole tree.

#### When to Use It & How to Approach Problems with It

1. **Always check intermediate path conflicts:** creating `/a/b` when `/a` is already a `File` must fail fast with a clear `NotADirectoryError`.
2. **Return deterministic sorted listings** from `ls()` (Hyrum's Law!) so callers never depend on hash insertion order.

```python
# Clean path normalization handling repeated slashes and '..' segments safely
def normalize_path(raw_path):
    parts = []
    for seg in raw_path.split("/"):
        if seg in ("", "."):
            continue
        if seg == "..":
            if parts:
                parts.pop()
        else:
            parts.append(seg)
    return parts


print(normalize_path("/var/log/../tmp//app.log"))  # ['var', 'tmp', 'app.log']
```

```javascript
// Clean path normalization handling repeated slashes and '..' segments safely
function normalizePath(rawPath) {
    const parts = [];
    for (const seg of rawPath.split("/")) {
        if (seg === "" || seg === ".") continue;
        if (seg === "..") parts.pop(); // pop() on an empty array is a no-op, so we stay at /
        else parts.push(seg);
    }
    return parts;
}

console.log(normalizePath("/var/log/../tmp//app.log"), normalizePath("/../x"));  // [ 'var', 'tmp', 'app.log' ] [ 'x' ]
```

- **Strength — Infinite search combinations via tiny Specification objects; zero `if/elif` bloat.**
- **Weakness — Deep recursive DFS can hit stack limits** on ultra-deep trees; iterative BFS/stack traversal handles arbitrary depth safely.

### Questions

1. In-Memory File System with `mkdir`, `write_file`, `ls` & Composable `find` **Composite + Specification**

```text
Build an InMemoryFS supporting mkdir(path), write_file(path, content), read_file(path),
ls(path), and find(start_path, spec_fn).
Compare (1) hardcoded single-purpose search methods vs (2) Composite tree + composable
Specification filter predicates.
```

#### 1. Hardcoded Search Methods (Combinatorial API Bloat) **Rigid Interface**

Adding every filter combination (`find_by_ext`, `find_by_min_size`, `find_by_ext_and_min_size`) bloats the FileSystem API endlessly.

```python
# Approach 1: Separate method per filter combination (does not scale with new criteria)
files = [("a.log", 2000), ("b.log", 50), ("c.txt", 3000)]
def find_by_ext_and_size(items, ext, min_sz):
    return [name for name, sz in items if name.endswith(ext) and sz >= min_sz]


print(find_by_ext_and_size(files, ".log", 1000))  # ['a.log']
# Trade-off: Every new search attribute (owner, mtime, prefix) forces more methods on FileSystem.
```

```javascript
// Approach 1: Dedicated method per search combination (bloated API)
const files = [["a.log", 2000], ["b.log", 50], ["c.txt", 3000]];
const findByExtAndSize = (items, ext, minSz) => items.filter(([n, s]) => n.endsWith(ext) && s >= minSz).map(([n]) => n);
console.log(JSON.stringify(findByExtAndSize(files, ".log", 1000)));  // ["a.log"]
// Trade-off: Combinatorial explosion of search methods as criteria grow.
```

#### 2. Composite `File`/`Directory` Tree + Composable Specification `find()` (Optimal) **Extensible · Clean ISP**

`Directory` and `File` form a clean Composite tree; `find(path, predicate)` traverses iteratively and matches any composed Specification (`and_spec`, `or_spec`, `not_spec`).

```python
# Approach 2: Composite FileSystem + Composable Specification search filters
class FileNode:
    def __init__(self, name, content=""):
        self.name = name
        self.content = content

    def size_bytes(self):
        return len(self.content.encode("utf-8"))  # bytes, not characters: "é" is 2 bytes


class DirNode:
    def __init__(self, name):
        self.name = name
        self.children = {}  # name -> FileNode | DirNode

    def size_bytes(self):
        return sum(ch.size_bytes() for ch in self.children.values())


class InMemoryFS:
    def __init__(self):
        self.root = DirNode("")

    def _segs(self, path):
        parts = []
        for s in path.split("/"):
            if s in ("", "."): continue
            if s == "..":
                if parts: parts.pop()
            else: parts.append(s)
        return parts

    def _mkdir_node(self, segs):
        cur = self.root
        for s in segs:
            if s not in cur.children:
                cur.children[s] = DirNode(s)
            elif not isinstance(cur.children[s], DirNode):
                raise ValueError(f"{s} is a file, not a directory")
            cur = cur.children[s]
        return cur

    def write_file(self, path, content):
        segs = self._segs(path)
        if not segs:
            raise ValueError("Cannot write to /")
        parent = self._mkdir_node(segs[:-1])
        if isinstance(parent.children.get(segs[-1]), DirNode):
            raise ValueError(f"{path} is a directory")  # never overwrite a whole folder
        parent.children[segs[-1]] = FileNode(segs[-1], content)

    def mkdir(self, path):
        self._mkdir_node(self._segs(path))

    def _node(self, path):
        cur = self.root
        for s in self._segs(path):
            if not isinstance(cur, DirNode) or s not in cur.children:
                raise KeyError(f"No such path: {path}")
            cur = cur.children[s]
        return cur

    def read_file(self, path):
        return self._node(path).content

    def ls(self, path):
        node = self._node(path)
        return sorted(node.children) if isinstance(node, DirNode) else [node.name]

    def find(self, start_path, predicate):
        matches = []
        stack = [("/" + "/".join(self._segs(start_path)), self._node(start_path))]
        while stack:
            prefix, node = stack.pop()
            if isinstance(node, FileNode):
                if predicate(node):
                    matches.append(prefix)
            else:
                for name in sorted(node.children.keys(), reverse=True):
                    child_path = f"{prefix.rstrip('/')}/{name}"
                    stack.append((child_path, node.children[name]))
        return matches


fs = InMemoryFS()
fs.write_file("/logs/app.log", "x" * 2000)
fs.write_file("/logs/tiny.log", "hi")
fs.write_file("/docs/readme.md", "y" * 1500)
and_spec = lambda *fns: (lambda f: all(fn(f) for fn in fns))
ext = lambda suffix: (lambda f: f.name.endswith(suffix))
min_size = lambda n: (lambda f: f.size_bytes() >= n)
print(fs.find("/", and_spec(ext(".log"), min_size(1000))), fs.root.size_bytes())  # ['/logs/app.log'] 3502
print(fs.ls("/logs"), fs.read_file("/logs/tiny.log"))  # ['app.log', 'tiny.log'] hi
# Trade-off: Single find() method supports unlimited filter compositions with iterative traversal.
```

```javascript
// Approach 2: Composite FileSystem + Composable Specification search filters
class FileNode {
    constructor(name, content = "") { this.name = name; this.content = content; this.isDir = false; }
    sizeBytes() { return new TextEncoder().encode(this.content).length; } // bytes, not characters
}
class DirNode {
    constructor(name) { this.name = name; this.children = new Map(); this.isDir = true; }
    sizeBytes() { let s = 0; for (const ch of this.children.values()) s += ch.sizeBytes(); return s; }
}

class InMemoryFS {
    constructor() { this.root = new DirNode(""); }
    _segs(path) {
        const parts = [];
        for (const s of path.split("/")) {
            if (!s || s === ".") continue;
            if (s === "..") parts.pop(); else parts.push(s);
        }
        return parts;
    }
    _mkdirNode(segs) {
        let cur = this.root;
        for (const s of segs) {
            if (!cur.children.has(s)) cur.children.set(s, new DirNode(s));
            else if (!cur.children.get(s).isDir) throw new Error(`${s} is a file`);
            cur = cur.children.get(s);
        }
        return cur;
    }
    writeFile(path, content) {
        const segs = this._segs(path);
        if (!segs.length) throw new Error("Cannot write to /");
        const parent = this._mkdirNode(segs.slice(0, -1));
        const name = segs.at(-1);
        if (parent.children.get(name)?.isDir) throw new Error(`${path} is a directory`); // never overwrite a folder
        parent.children.set(name, new FileNode(name, content));
    }
    mkdir(path) { this._mkdirNode(this._segs(path)); }
    _node(path) {
        let cur = this.root;
        for (const s of this._segs(path)) {
            cur = cur.isDir ? cur.children.get(s) : undefined;
            if (!cur) throw new Error(`No such path: ${path}`);
        }
        return cur;
    }
    readFile(path) { return this._node(path).content; }
    ls(path) { const n = this._node(path); return n.isDir ? [...n.children.keys()].sort() : [n.name]; }
    find(startPath, pred) {
        const matches = [];
        const stack = [["/" + this._segs(startPath).join("/"), this._node(startPath)]];
        while (stack.length) {
            const [prefix, node] = stack.pop();
            if (!node.isDir) { if (pred(node)) matches.push(prefix); }
            else {
                for (const name of [...node.children.keys()].sort().reverse()) {
                    stack.push([`${prefix.replace(/\/$/, "")}/${name}`, node.children.get(name)]);
                }
            }
        }
        return matches;
    }
}

const fs = new InMemoryFS();
fs.writeFile("/logs/app.log", "x".repeat(2000));
fs.writeFile("/logs/tiny.log", "hi");
fs.writeFile("/docs/readme.md", "y".repeat(1500));
const andSpec = (...fns) => (f) => fns.every((fn) => fn(f));
const ext = (suf) => (f) => f.name.endsWith(suf);
const minSize = (n) => (f) => f.sizeBytes() >= n;
console.log(JSON.stringify(fs.find("/", andSpec(ext(".log"), minSize(1000)))), fs.root.sizeBytes());  // ["/logs/app.log"] 3502
console.log(JSON.stringify(fs.ls("/logs")), fs.readFile("/logs/tiny.log"));  // ["app.log","tiny.log"] hi
// Trade-off: Clean Composite size aggregation + infinite composable search filters.
```

> **Interactive animation:** `q-fs-composite-find`

2. Folder Sizes in O(1) Instead of Walking the Tree **Cached Aggregates**

```text
size("/") walks every file and is too slow for a large tree. Make reading a folder's size O(1), and keep it
correct when files are written, overwritten and deleted.
```

#### Answer: Push the difference up to the parents **Read O(1), Write O(Depth)**

Store a running total in every folder. On a write, compute `new size − old size` once and add it to each parent. Working with the **difference** covers create, overwrite and delete with the same line.

```python
class Dir:
    def __init__(self, parent=None):
        self.parent, self.children, self.size = parent, {}, 0


class SizedFS:
    def __init__(self):
        self._root = Dir()

    def _folder(self, segments):
        node = self._root
        for s in segments:
            node = node.children.setdefault(s, Dir(node))
        return node

    def _set(self, path, new_size):
        *folders, name = path.strip("/").split("/")
        folder = self._folder(folders)
        delta = (new_size or 0) - folder.children.pop(name, 0)
        if new_size is not None:
            folder.children[name] = new_size  # a file is just its size in this sketch
        while folder is not None:  # every parent gets the same difference
            folder.size += delta
            folder = folder.parent

    def write(self, path, size): self._set(path, size)
    def delete(self, path): self._set(path, None)
    def size(self, path): return self._folder([s for s in path.split("/") if s]).size


fs = SizedFS()
fs.write("/logs/app.log", 2000); fs.write("/logs/old/a.log", 500); fs.write("/readme", 100)
print(fs.size("/"), fs.size("/logs"), fs.size("/logs/old"))  # 2600 2500 500
fs.write("/logs/app.log", 300)
fs.delete("/logs/old/a.log")
print(fs.size("/"), fs.size("/logs"), fs.size("/logs/old"))  # 400 300 0
```

```javascript
class Dir {
    children = new Map();
    size = 0;
    constructor(parent = null) { this.parent = parent; }
}

class SizedFS {
    #root = new Dir();

    #folder(segments) {
        let node = this.#root;
        for (const s of segments) {
            if (!node.children.has(s)) node.children.set(s, new Dir(node));
            node = node.children.get(s);
        }
        return node;
    }
    #set(path, newSize) {
        const segments = path.split("/").filter(Boolean), name = segments.pop();
        const folder = this.#folder(segments);
        const delta = (newSize ?? 0) - (folder.children.get(name) ?? 0);
        if (newSize === null) folder.children.delete(name);
        else folder.children.set(name, newSize); // a file is just its size in this sketch
        for (let f = folder; f; f = f.parent) f.size += delta; // every parent gets the same difference
    }
    write(path, size) { this.#set(path, size); }
    delete(path) { this.#set(path, null); }
    size(path) { return this.#folder(path.split("/").filter(Boolean)).size; }
}

const fs = new SizedFS();
fs.write("/logs/app.log", 2000); fs.write("/logs/old/a.log", 500); fs.write("/readme", 100);
console.log(fs.size("/"), fs.size("/logs"), fs.size("/logs/old"));  // 2600 2500 500
fs.write("/logs/app.log", 300);
fs.delete("/logs/old/a.log");
console.log(fs.size("/"), fs.size("/logs"), fs.size("/logs/old"));  // 400 300 0
```

Test it by comparing the cached total with a full walk after a few hundred random writes. If the two ever differ, the cache has a bug.

3. Move a Folder Without Breaking the Tree **Preconditions of `mv`**

```text
Implement mv(source, target_folder). List what can go wrong before writing code. Which mistake would make
part of the tree disappear?
```

#### Answer: Moving a folder into itself cuts it off **Check the Target's Parents**

What can go wrong: the source does not exist, the target is not a folder, the name is already taken, you try to move the root, or you move a folder **into its own child**. The last one is the nasty one. The two folders then point only at each other, and nothing under the root leads to them any more.

To check it, start at the target and walk up through the parents. If you meet the source, refuse.

```python
class Node:
    def __init__(self, name, is_dir=True):
        self.name, self.parent, self.children = name, None, {} if is_dir else None

    def add(self, child):
        self.children[child.name] = child
        child.parent = self
        return child

    def path(self):
        return "/" if self.parent is None else self.parent.path().rstrip("/") + "/" + self.name


def mv(source, target):
    if source.parent is None:
        raise ValueError("cannot move the root")
    if target.children is None:
        raise ValueError("target is not a folder")
    if source.name in target.children:
        raise ValueError(f"{source.name} already exists there")
    node = target
    while node is not None:
        if node is source:
            raise ValueError("cannot move a folder into itself")
        node = node.parent
    del source.parent.children[source.name]
    target.add(source)


root = Node("")
docs, pics = root.add(Node("docs")), root.add(Node("pics"))
drafts = docs.add(Node("drafts"))
note = drafts.add(Node("note.txt", is_dir=False))
mv(drafts, pics)
print(note.path())  # /pics/drafts/note.txt
for source, target in ((pics, drafts), (docs, note)):
    try:
        mv(source, target)
    except ValueError as err:
        print(err)
# cannot move a folder into itself
# target is not a folder
```

```javascript
class Node {
    parent = null;
    constructor(name, isDir = true) { this.name = name; this.children = isDir ? new Map() : null; }
    add(child) { this.children.set(child.name, child); child.parent = this; return child; }
    path() { return this.parent === null ? "/" : `${this.parent.path().replace(/\/$/, "")}/${this.name}`; }
}

function mv(source, target) {
    if (source.parent === null) throw new Error("cannot move the root");
    if (target.children === null) throw new Error("target is not a folder");
    if (target.children.has(source.name)) throw new Error(`${source.name} already exists there`);
    for (let node = target; node !== null; node = node.parent) {
        if (node === source) throw new Error("cannot move a folder into itself");
    }
    source.parent.children.delete(source.name);
    target.add(source);
}

const root = new Node("");
const docs = root.add(new Node("docs")), pics = root.add(new Node("pics"));
const drafts = docs.add(new Node("drafts"));
const note = drafts.add(new Node("note.txt", false));
mv(drafts, pics);
console.log(note.path());  // /pics/drafts/note.txt
for (const [source, target] of [[pics, drafts], [docs, note]]) {
    try { mv(source, target); } catch (err) { console.log(err.message); }
}
// cannot move a folder into itself
// target is not a folder
```

The same check protects org charts, category trees and comment threads. Any tree whose nodes can be moved needs it.

---

<a id="36-editor-and-social-modeling"></a>

## 36. Collaborative Undo/Redo Document Editor & Q&A Platform Modeling

### Theory

- **Undo/Redo** `Command Stack vs Memento Snapshots` <!-- great -->
- **Collaboration** `Versioned Ops (OT / CRDT Intuition)` <!-- good -->
- **Social/Q&A** `Vote Uniqueness + Reputation Invariant` <!-- great -->
- **Key Trade-Off** `RAM (Snapshots) vs Complexity (Inverse Ops)` <!-- ok -->

Two distinct real-world interactive domains round out Unit 7: **Document Editors** (where every edit must be cleanly reversible and mergeable) and **Social / Q&A Platforms** like Stack Overflow (where voting uniqueness, reputation deltas, and tag/search indexes must stay consistent).

1. **Undo / Redo Modeling — Memento vs Reversible Command:**
   - **Memento (Full Snapshots):** Store full immutable document snapshots on an undo stack (`O(doc_size)` memory per edit). Trivial to implement and bug-free for small documents, expensive for 10 MB files.
   - **Reversible Command (Delta Operations):** Store tiny `Insert(pos, text)` and `Delete(pos, deleted_text)` commands (`O(edit_size)` memory). Executing a new command **clears the redo stack** (crucial invariant!).
   - **Collaborative Editing Intuition:** When Alice inserts `"X"` at index 2 and Bob concurrently deletes index 0, Bob's delete shifts Alice's index to 1 (**Operational Transformation** transforms offsets against concurrent ops, while **CRDTs** assign globally unique ordered character IDs so operations commute regardless of arrival order).
2. **Social Q&A / Feed Modeling (Stack Overflow LLD):**
   - **Vote Uniqueness Invariant:** One user gets at most **one** active vote (`+1` or `-1`) per post, and cannot vote on their own post! Changing an upvote to a downvote shifts score by `-2`, not `-1` (storing `votes[(user_id, post_id)] = +1 | -1` prevents double-voting and makes toggle/flip math exact!).
   - **Keep Post Aggregate separate from Tag Index & Reputation Listener:** Emit `PostVoted(post_id, author_id, score_delta)` so the `ReputationService` updates author karma cleanly without tangling karma rules inside `Question`.

#### Command Undo/Redo Stack + Q&A Vote State

```text
  Editor Command Stacks:
    undo_stack: [Insert(0,"Hi"), Insert(2,"!")]  ──undo()──►  redo_stack: [Insert(2,"!")]
    (Any new edit clears redo_stack!)

  Q&A Vote Toggle Math:
    None -> +1 (delta +1)  |  +1 -> -1 (delta -2)  |  +1 -> +1 (toggle off: delta -1)
```

> **Analogy** 🎬
>
> **Picture it — keeping receipts of individual edits vs photocopying the whole book**
>
> Memento photocopies the entire 500-page book every time you fix a comma. Command writes a tiny sticky note ("inserted 'a' on page 4, line 2") so undoing or replaying takes almost zero paper.

> **Interactive animation:** `lld-editor-undo-redo`

#### Class Diagram of the Editor

> **Structure diagram:** `text-editor` — The editor keeps commands, not copies of the text. Each command knows how to undo itself.

#### When to Use It & How to Approach Problems with It

1. **Always clear `redo_stack` on any new forward edit** — forgetting this lets `redo()` apply stale edits from an abandoned timeline and corrupts document offsets!
2. **In Q&A / social voting, compute `delta = new_vote - old_vote`** so creating, flipping (`+1` → `-1`), and toggling off (`+1` → `0`) all share one unified 3-line formula!

```python
# Unified Q&A Vote Toggle & Flip Math (prevents double-voting and self-voting)
class PostVotes:
    def __init__(self, author_id):
        self.author_id = author_id
        self._votes = {}  # user_id -> +1 or -1
        self.score = 0

    def vote(self, user_id, value):  # value in (+1, -1)
        if user_id == self.author_id:
            raise ValueError("Cannot vote on own post")
        old = self._votes.get(user_id, 0)
        new = 0 if old == value else value  # Clicking same vote toggles it off
        delta = new - old
        if new == 0:
            self._votes.pop(user_id, None)
        else:
            self._votes[user_id] = new
        self.score += delta
        return (self.score, delta)


pv = PostVotes("author-1")
print(pv.vote("u1", 1), pv.vote("u1", -1), pv.vote("u1", -1))  # (1, 1) (-1, -2) (0, 1)
```

```javascript
// Unified Q&A Vote Toggle & Flip Math (prevents double-voting and self-voting)
class PostVotes {
    #votes = new Map(); // userId -> +1 or -1
    score = 0;
    constructor(authorId) { this.authorId = authorId; }

    vote(userId, value) {
        if (userId === this.authorId) throw new Error("Cannot vote on own post");
        const old = this.#votes.get(userId) ?? 0;
        const next = old === value ? 0 : value; // same button again = take the vote back
        if (next === 0) this.#votes.delete(userId);
        else this.#votes.set(userId, next);
        this.score += next - old;
        return [this.score, next - old];
    }
}

const pv = new PostVotes("author-1");
console.log(pv.vote("u1", 1), pv.vote("u1", -1), pv.vote("u1", -1));  // [ 1, 1 ] [ -1, -2 ] [ 0, 1 ]
```

- **Strength — Reversible Commands scale to huge documents; delta vote math makes reputation updates exact.**
- **Weakness — Complex macro operations require Composite Commands** so one `undo()` reverses an entire find-and-replace atomically.

### Questions

1. Text Editor Undo/Redo: Memento Snapshots vs Reversible Command Stack **Memory vs Delta Complexity**

```text
Design a TextEditor supporting insert(pos, text), delete(pos, length), undo(), and redo().
Compare (1) Memento full-string snapshots vs (2) Reversible Command objects storing only
minimal edit deltas (clearing redo stack on new edits).
```

#### 1. Memento Full-String Snapshots (Simple, High Memory) **S(E × DocSize)**

Stores the entire previous string before each edit — dead simple, but copying a 5 MB document on every keystroke wastes gigabytes.

```python
# Approach 1: Memento full-document snapshots on undo/redo stacks
class SnapshotEditor:
    def __init__(self):
        self.text = ""
        self._undo = []
        self._redo = []

    def insert(self, pos, s):
        self._undo.append(self.text)
        self._redo.clear()
        self.text = self.text[:pos] + s + self.text[pos:]

    def undo(self):
        if not self._undo: return
        self._redo.append(self.text)
        self.text = self._undo.pop()

    def redo(self):
        if not self._redo: return
        self._undo.append(self.text)
        self.text = self._redo.pop()


ed = SnapshotEditor()
ed.insert(0, "Hello"); ed.insert(5, " World"); ed.undo()
print(ed.text)  # Hello
ed.redo()
print(ed.text)  # Hello World
# Space Complexity: O(edits * doc_length).
```

```javascript
// Approach 1: Memento full-document snapshots
class SnapshotEditor {
    constructor() { this.text = ""; this.undoStack = []; this.redoStack = []; }
    insert(pos, s) {
        this.undoStack.push(this.text);
        this.redoStack.length = 0;
        this.text = this.text.slice(0, pos) + s + this.text.slice(pos);
    }
    undo() { if (this.undoStack.length) { this.redoStack.push(this.text); this.text = this.undoStack.pop(); } }
    redo() { if (this.redoStack.length) { this.undoStack.push(this.text); this.text = this.redoStack.pop(); } }
}
const ed = new SnapshotEditor();
ed.insert(0, "Hello"); ed.insert(5, " World"); ed.undo();
console.log(ed.text);  // Hello
ed.redo();
console.log(ed.text);  // Hello World
// Space Complexity: O(edits * doc_length).
```

#### 2. Reversible Delta Command Stack (Optimal) **S(Total Edited Chars) · Exact Undo/Redo**

Each `InsertCmd` / `DeleteCmd` captures only the delta (`pos`, `text`) needed to apply and invert itself, clearing `redo_stack` whenever a fresh command branches history.

```python
# Approach 2: Reversible Command Pattern storing only O(delta) edit payloads
class InsertCmd:
    def __init__(self, pos, text):
        self.pos, self.text = pos, text

    def apply(self, buf):
        return buf[:self.pos] + self.text + buf[self.pos:]

    def revert(self, buf):
        return buf[:self.pos] + buf[self.pos + len(self.text):]


class DeleteCmd:
    def __init__(self, pos, length):
        self.pos, self.length = pos, length
        self.deleted = ""

    def apply(self, buf):
        self.deleted = buf[self.pos : self.pos + self.length]
        return buf[:self.pos] + buf[self.pos + self.length:]

    def revert(self, buf):
        return buf[:self.pos] + self.deleted + buf[self.pos:]


class CommandEditor:
    def __init__(self):
        self.text = ""
        self._undo = []
        self._redo = []

    def execute(self, cmd):
        self.text = cmd.apply(self.text)
        self._undo.append(cmd)
        self._redo.clear()  # Branching history invalidates old redo branch!

    def undo(self):
        if not self._undo: return
        cmd = self._undo.pop()
        self.text = cmd.revert(self.text)
        self._redo.append(cmd)

    def redo(self):
        if not self._redo: return
        cmd = self._redo.pop()
        self.text = cmd.apply(self.text)
        self._undo.append(cmd)


ed = CommandEditor()
ed.execute(InsertCmd(0, "Hello World"))
ed.execute(DeleteCmd(5, 6))
print("after_del:", ed.text)  # after_del: Hello
ed.undo()
print("after_undo:", ed.text)  # after_undo: Hello World
ed.execute(InsertCmd(11, "!"))  # clears redo stack
ed.redo()                       # no-op because redo stack cleared
print("after_branch:", ed.text)  # after_branch: Hello World!
# Space Complexity: O(total edited characters) instead of O(edits * doc_length).
```

```javascript
// Approach 2: Reversible Command Pattern storing only O(delta) edit payloads
class InsertCmd {
    constructor(pos, text) { this.pos = pos; this.text = text; }
    apply(buf) { return buf.slice(0, this.pos) + this.text + buf.slice(this.pos); }
    revert(buf) { return buf.slice(0, this.pos) + buf.slice(this.pos + this.text.length); }
}
class DeleteCmd {
    constructor(pos, len) { this.pos = pos; this.len = len; this.deleted = ""; }
    apply(buf) { this.deleted = buf.slice(this.pos, this.pos + this.len); return buf.slice(0, this.pos) + buf.slice(this.pos + this.len); }
    revert(buf) { return buf.slice(0, this.pos) + this.deleted + buf.slice(this.pos); }
}

class CommandEditor {
    constructor() { this.text = ""; this.undoStack = []; this.redoStack = []; }
    execute(cmd) { this.text = cmd.apply(this.text); this.undoStack.push(cmd); this.redoStack.length = 0; }
    undo() { if (!this.undoStack.length) return; const c = this.undoStack.pop(); this.text = c.revert(this.text); this.redoStack.push(c); }
    redo() { if (!this.redoStack.length) return; const c = this.redoStack.pop(); this.text = c.apply(this.text); this.undoStack.push(c); }
}

const ed = new CommandEditor();
ed.execute(new InsertCmd(0, "Hello World"));
ed.execute(new DeleteCmd(5, 6));
console.log("after_del:", ed.text);  // after_del: Hello
ed.undo();
console.log("after_undo:", ed.text);  // after_undo: Hello World
ed.execute(new InsertCmd(11, "!"));
ed.redo();
console.log("after_branch:", ed.text);  // after_branch: Hello World!
// Space Complexity: O(total edited characters); clean redo invalidation on history branch.
```

> **Interactive animation:** `q-editor-command-undo`

2. Two People Type at the Same Time **Operational Transformation**

```text
The document is "abc". Ana inserts "X" at position 1. At the same moment Ben inserts "Y" at position 2.
Each sees their own edit first, then receives the other's. Both screens must end up the same.
```

#### Answer: Shift the other edit past your own **Transform, Then Apply**

If each side applies the other's edit as sent, the positions are wrong. Before you apply a remote insert, move it right by the length of any local insert that sits before it. When both use the **same** position, someone must go first, so break the tie with a fixed rule such as the lower user ID.

```python
def apply(text, op):
    return text[: op["pos"]] + op["text"] + text[op["pos"] :]


def transform(op, applied):
    """Rewrite op so that it still means the same thing after `applied` has happened."""
    before = applied["pos"] < op["pos"] or (applied["pos"] == op["pos"] and applied["user"] < op["user"])
    return {**op, "pos": op["pos"] + len(applied["text"])} if before else op


ana = {"user": "ana", "pos": 1, "text": "X"}
ben = {"user": "ben", "pos": 2, "text": "Y"}
print(apply(apply("abc", ana), ben), apply(apply("abc", ben), ana))  # aXYbc aXbYc
print(apply(apply("abc", ana), transform(ben, ana)), apply(apply("abc", ben), transform(ana, ben)))  # aXbYc aXbYc
same = {**ben, "pos": 1}
print(apply(apply("abc", ana), transform(same, ana)), apply(apply("abc", same), transform(ana, same)))  # aXYbc aXYbc
```

```javascript
const apply = (text, op) => text.slice(0, op.pos) + op.text + text.slice(op.pos);

function transform(op, applied) { // rewrite op so that it still means the same after `applied`
    const before = applied.pos < op.pos || (applied.pos === op.pos && applied.user < op.user);
    return before ? { ...op, pos: op.pos + applied.text.length } : op;
}

const ana = { user: "ana", pos: 1, text: "X" };
const ben = { user: "ben", pos: 2, text: "Y" };
console.log(apply(apply("abc", ana), ben), apply(apply("abc", ben), ana));  // aXYbc aXbYc
console.log(apply(apply("abc", ana), transform(ben, ana)), apply(apply("abc", ben), transform(ana, ben)));  // aXbYc aXbYc
const same = { ...ben, pos: 1 };
console.log(apply(apply("abc", ana), transform(same, ana)), apply(apply("abc", same), transform(ana, same)));  // aXYbc aXYbc
```

> **Interactive animation:** `q-ot-transform`

Deletes need more cases, for example two overlapping deletes, and three or more users need a server that fixes one order. That is where the real difficulty is. CRDTs avoid transforming altogether by giving every character a permanent ID. Use a library such as Yjs or Automerge in real products.

3. A Tiny Spreadsheet with Formulas **Dependency Graph**

```text
Cells hold a number or a formula such as "=A1+B1". Changing A1 must update everything that depends on it.
A formula that depends on itself, even through other cells, must be refused.
```

#### Answer: Store who needs whom, and refuse a cycle before saving **Depth-First Search**

Two maps are enough: the raw input of each cell, and the cells it refers to. Before saving a formula, follow the references from the new formula. If you can get back to the cell you are editing, it is a cycle. Values are computed on read here, which can never be out of date. A real spreadsheet caches them and recalculates only the cells that depend on the change.

```python
import re


class Sheet:
    def __init__(self):
        self._raw = {}  # cell -> number or "=A1+B1"

    def _refs(self, raw):
        return re.findall(r"[A-Z]+\d+", raw) if isinstance(raw, str) else []

    def _reaches(self, start_refs, goal):
        todo, seen = list(start_refs), set()
        while todo:
            cell = todo.pop()
            if cell == goal:
                return True
            if cell not in seen:
                seen.add(cell)
                todo.extend(self._refs(self._raw.get(cell, 0)))
        return False

    def set(self, cell, raw):
        if self._reaches(self._refs(raw), cell):
            raise ValueError(f"{cell} would depend on itself")
        self._raw[cell] = raw  # checked first, so a refused edit changes nothing

    def get(self, cell):
        raw = self._raw.get(cell, 0)  # an empty cell counts as 0
        if not isinstance(raw, str):
            return raw
        return sum(int(t) if t.isdigit() else self.get(t) for t in raw[1:].split("+"))


s = Sheet()
s.set("A1", 2); s.set("B1", "=A1+10"); s.set("C1", "=A1+B1")
print(s.get("C1"))  # 14
s.set("A1", 5)
print(s.get("C1"))  # 20
try:
    s.set("A1", "=C1+1")
except ValueError as err:
    print(err, "|", s.get("C1"))  # A1 would depend on itself | 20
```

```javascript
class Sheet {
    #raw = new Map(); // cell -> number or "=A1+B1"
    #refs(raw) { return typeof raw === "string" ? raw.match(/[A-Z]+\d+/g) ?? [] : []; }

    #reaches(startRefs, goal) {
        const todo = [...startRefs], seen = new Set();
        while (todo.length) {
            const cell = todo.pop();
            if (cell === goal) return true;
            if (seen.has(cell)) continue;
            seen.add(cell);
            todo.push(...this.#refs(this.#raw.get(cell)));
        }
        return false;
    }
    set(cell, raw) {
        if (this.#reaches(this.#refs(raw), cell)) throw new Error(`${cell} would depend on itself`);
        this.#raw.set(cell, raw); // checked first, so a refused edit changes nothing
    }
    get(cell) {
        const raw = this.#raw.get(cell) ?? 0; // an empty cell counts as 0
        if (typeof raw !== "string") return raw;
        return raw.slice(1).split("+").reduce((sum, t) => sum + (/^\d+$/.test(t) ? Number(t) : this.get(t)), 0);
    }
}

const s = new Sheet();
s.set("A1", 2); s.set("B1", "=A1+10"); s.set("C1", "=A1+B1");
console.log(s.get("C1"));  // 14
s.set("A1", 5);
console.log(s.get("C1"));  // 20
try {
    s.set("A1", "=C1+1");
} catch (err) {
    console.log(err.message, "|", s.get("C1"));  // A1 would depend on itself | 20
}
```

> **Interactive animation:** `q-spreadsheet-recalc`

Build systems, package managers and course prerequisites are the same graph with other names.

<a id="unit-8"></a>

## Unit 8 — API Evolution, Refactoring & LLD Problem-Solving Toolkit

Designing for effortless testing, dismantling legacy smells and evolving public APIs safely under Hyrum's Law, followed by your complete LLD problem-solving playbook, mental-models & visualisation guide, machine coding tips & pitfalls, and quick-reference cheat sheet.

---

<a id="37-testability-by-design"></a>

## 37. Testability by Design: Fakes, Deterministic Clocks, Property & Contract Tests

### Theory

- **Diagnostic Signal** `Hard to Test == Design Smell` <!-- great -->
- **Test Double Rule** `Prefer In-Memory Fakes Over Mock Chains` <!-- great -->
- **Determinism** `Inject Clock, RNG & ID Generator` <!-- great -->
- **LSP Proof** `Shared Contract Test Suite` <!-- good -->

As *Software Engineering at Google* emphasizes, **testability is a live diagnostic for low-level design quality**. If writing a unit test for a class requires patching globals, mocking 7 internal method calls, or calling `sleep(2)`, the test isn't the problem — the class has hidden dependencies, mixed I/O, or weak seams.

1. **Test behavior through public contracts, not internal mocks (Winters et al.).** Over-mocking (`expect(repo.query).calledWith("SELECT ...")`) couples tests to implementation details — refactoring breaks 40 tests even when behavior is identical! Prefer **in-memory Fakes** (`InMemoryOrderRepo`, `FakePaymentGateway`) that honor the same contract as production adapters.
2. **Eliminate all three sources of non-determinism via Constructor Injection:**
   - **Time:** inject `clock` (`() -> float`) instead of calling `time.time()` / `Date.now()`.
   - **Randomness:** inject `rng` (seeded random generator) for jitter, shuffles, or A/B buckets.
   - **IDs:** inject `id_gen` (`() -> str`) instead of calling `uuid4()` inline.
3. **Contract Test Suites enforce LSP mechanically.** Write one shared suite `run_cache_contract_tests(cache_factory)` (verifying capacity cap, hit/miss, overwrite without eviction) and run it against *every* implementation (`LruCache`, `LfuCache`, `ShardedCache`) — proving substitutability automatically!
4. **Property-Based / Invariant Testing catches edge cases humans miss.** Instead of asserting only 2 hand-picked examples, generate 100 random command sequences (`deposit`, `transfer`, `refund`) and assert your **core invariant** (`sum(balances) == 0` and no negative customer balance) after *every single step*!

#### Test Double Hierarchy (Most Reliable to Most Brittle)

```text
  1. Real Pure Domain Objects (Functional Core)     ──► Zero doubles needed!
  2. In-Memory Fakes implementing Driven Ports      ──► High fidelity, refactor-safe
  3. Stubs (canned return values for error paths)   ──► Good for simulating 503 / timeout
  4. Interaction Mocks (asserting internal calls)   ──► Use sparingly (brittle on refactor!)
```

> **Analogy** 🎬
>
> **Picture it — a flight simulator vs taping cardboard over cockpit gauges**
>
> An in-memory Fake is a real flight simulator: pull the stick back and the horizon genuinely pitches up, testing real piloting behavior. A fragile mock chain only checks whether you touched switch #4 in a memorized order — useless the moment the cockpit layout changes.

> **Interactive animation:** `lld-testability-fakes`

#### When to Use It & How to Approach Problems with It

1. **Never use `sleep()` in unit tests** for TTL caches, rate limiters, seat holds, or circuit breakers — advance your injected `FakeClock` in 0.001 milliseconds.
2. **Write one contract test suite per core interface** (`EvictionPolicy`, `RateLimiter`, `Repository`) so every new implementation inherits instant verification.

```python
# Shared LSP Contract Test verifying two different Cache implementations uniformly
class DictCache:
    def __init__(self, cap): self.cap, self.d = cap, {}
    def put(self, k, v):
        if k not in self.d and len(self.d) >= self.cap:
            del self.d[next(iter(self.d))]
        self.d[k] = v
    def get(self, k): return self.d.get(k)


def verify_cache_contract(make_cache):
    c = make_cache(2)
    c.put("a", 1); c.put("b", 2)
    assert c.get("a") == 1 and c.get("b") == 2
    c.put("a", 99)  # Overwriting existing key must NOT evict "b"!
    assert c.get("a") == 99 and c.get("b") == 2
    return "CONTRACT_PASSED"


print(verify_cache_contract(DictCache))  # CONTRACT_PASSED
```

```javascript
// Shared LSP Contract Test: run the same checks against every Cache implementation
const assert = require("node:assert/strict");

class MapCache {
    #data = new Map();
    constructor(capacity) { this.capacity = capacity; }
    put(k, v) {
        if (!this.#data.has(k) && this.#data.size >= this.capacity) this.#data.delete(this.#data.keys().next().value);
        this.#data.set(k, v);
    }
    get(k) { return this.#data.get(k) ?? null; }
}

function verifyCacheContract(makeCache) {
    const c = makeCache(2);
    c.put("a", 1); c.put("b", 2);
    assert.deepEqual([c.get("a"), c.get("b")], [1, 2]);
    c.put("a", 99); // Overwriting an existing key must NOT evict "b"!
    assert.deepEqual([c.get("a"), c.get("b")], [99, 2]);
    return "CONTRACT_PASSED";
}

console.log(verifyCacheContract((cap) => new MapCache(cap)));  // CONTRACT_PASSED
```

- **Strength — Fast (<10 ms), flake-free tests that survive aggressive internal refactoring.**
- **Weakness — Fakes must stay faithful to production adapter semantics** (run the same contract tests against both the Fake and the real DB adapter in CI!).

### Questions

1. Refactoring an Untestable Coupon Service into a Deterministic, Fake-Tested Design **Injected Clock + In-Memory Fake**

```text
Scenario: A `CouponRedeemer` reads `time.time()`, generates random receipt IDs, and talks
directly to a hardcoded global dict — making expiry & replay tests flaky and order-dependent.
Compare (1) coupled global/wall-clock implementation vs (2) injected Clock, IDGen, and
In-Memory Fake Repo with an invariant test harness.
```

#### 1. Hardcoded Wall Clock & Global State (Flaky Baseline) **Slow · Order-Dependent**

Tests depend on real system time and shared global dictionaries, causing flaky CI failures across runs.

```python
# Approach 1: Coupled to wall clock & global state (hard to test deterministically)
import time

GLOBAL_COUPONS = {"SAVE10": {"expires_at": time.time() + 100, "used": False}}


def redeem_coupled(code):
    c = GLOBAL_COUPONS.get(code)
    if not c or c["used"] or time.time() >= c["expires_at"]:
        return False
    c["used"] = True
    return True


print(redeem_coupled("SAVE10"), redeem_coupled("SAVE10"))  # True False
# Trade-off: Cannot test expiry without sleeping 100s or monkey-patching time.time!
```

```javascript
// Approach 1: Coupled to Date.now() and global state
const GLOBAL_COUPONS = { SAVE10: { expiresAt: Date.now() + 100000, used: false } };
function redeemCoupled(code) {
    const c = GLOBAL_COUPONS[code];
    if (!c || c.used || Date.now() >= c.expiresAt) return false;
    c.used = true;
    return true;
}
console.log(redeemCoupled("SAVE10"), redeemCoupled("SAVE10"));  // true false
// Trade-off: Cannot verify expiration cleanly without real waits or brittle global mocks.
```

#### 2. Dependency-Injected Service with Fake Repo, Fake Clock & Sequential IDGen (Optimal) **100% Deterministic · Zero Flakes**

Every external dependency (`repo`, `clock`, `id_gen`) is injected at construction, allowing instant testing of valid redemptions, duplicate rejections, and exact boundary expiration (`now == expires_at`).

```python
# Approach 2: Clean DI (FakeRepo + FakeClock + Deterministic IDGen)
class FakeCouponRepo:
    def __init__(self, initial):
        self._store = {k: dict(v) for k, v in initial.items()}

    def get(self, code):
        return self._store.get(code)

    def save(self, code, record):
        self._store[code] = record


class CouponRedeemer:
    def __init__(self, repo, clock, id_gen):
        self._repo = repo
        self._clock = clock
        self._id_gen = id_gen

    def redeem(self, code):
        rec = self._repo.get(code)
        if not rec:
            return (False, "NOT_FOUND")
        if rec["used"]:
            return (False, "ALREADY_USED")
        if self._clock() >= rec["expires_at"]:
            return (False, "EXPIRED")
        rec["used"] = True
        self._repo.save(code, rec)
        return (True, self._id_gen())


now = [50]
seq = [0]
def next_id():
    seq[0] += 1
    return f"R-{seq[0]}"

repo = FakeCouponRepo({"SAVE10": {"expires_at": 100, "used": False}, "OLD": {"expires_at": 50, "used": False}})
svc = CouponRedeemer(repo, clock=lambda: now[0], id_gen=next_id)
print(svc.redeem("SAVE10"), svc.redeem("SAVE10"), svc.redeem("OLD"))  # (True, 'R-1') (False, 'ALREADY_USED') (False, 'EXPIRED')
# Trade-off: Deterministic in <1ms; exact boundary (50 >= 50) verified with zero sleeps.
```

```javascript
// Approach 2: Clean DI (FakeRepo + FakeClock + Deterministic IDGen)
class FakeCouponRepo {
    constructor(init) { this.store = new Map(Object.entries(init).map(([k, v]) => [k, { ...v }])); }
    get(code) { return this.store.get(code) ?? null; }
    save(code, rec) { this.store.set(code, rec); }
}

class CouponRedeemer {
    constructor(repo, clock, idGen) { this.repo = repo; this.clock = clock; this.idGen = idGen; }
    redeem(code) {
        const rec = this.repo.get(code);
        if (!rec) return [false, "NOT_FOUND"];
        if (rec.used) return [false, "ALREADY_USED"];
        if (this.clock() >= rec.expiresAt) return [false, "EXPIRED"];
        rec.used = true;
        this.repo.save(code, rec);
        return [true, this.idGen()];
    }
}

let now = 50, seq = 0;
const repo = new FakeCouponRepo({ SAVE10: { expiresAt: 100, used: false }, OLD: { expiresAt: 50, used: false } });
const svc = new CouponRedeemer(repo, () => now, () => `R-${++seq}`);
console.log(JSON.stringify([svc.redeem("SAVE10"), svc.redeem("SAVE10"), svc.redeem("OLD")]));  // [[true,"R-1"],[false,"ALREADY_USED"],[false,"EXPIRED"]]
// Trade-off: Zero global state, zero sleeps, and 100% reproducible outputs.
```

> **Interactive animation:** `q-di-deterministic-test`

2. Let Random Tests Find the Bug You Did Not Think Of **Property-Based Testing**

```text
This sorted-interval calendar passed its three hand-written tests. Write a test that finds the bug without
knowing where it is: overlaps are missed when a new booking completely covers an old one.
```

#### Answer: Compare with a slow version that is obviously right **Fixed Seed, Many Small Cases**

Write a second version so simple that it cannot be wrong, and feed both the same random bookings. When they disagree, print the input. Use a **fixed seed**, so the failure repeats, and **small numbers**, so that collisions are common and the example is easy to read.

```python
import random


def buggy_overlaps(a, b):  # forgets the case where b covers a completely
    return b[0] <= a[0] < b[1] and a[1] > b[1] or a[0] <= b[0] < a[1]


def fixed_overlaps(a, b):
    return a[0] < b[1] and b[0] < a[1]


def obviously_right(a, b):  # slow but simple: do the two share a single day?
    return bool(set(range(*a)) & set(range(*b)))


def find_counterexample(overlaps, seed=7, tries=500):
    rng = random.Random(seed)
    for n in range(1, tries + 1):
        a, b = (tuple(sorted(rng.sample(range(6), 2))) for _ in range(2))
        if overlaps(a, b) != obviously_right(a, b):
            return f"wrong for {a} {b}"
    return f"{n} cases passed"


print(find_counterexample(buggy_overlaps).startswith("wrong for"))      # True
print(buggy_overlaps((2, 3), (1, 5)), obviously_right((2, 3), (1, 5)))  # False True
print(find_counterexample(fixed_overlaps))  # 500 cases passed
```

```javascript
function seededRandom(seed) { // a small repeatable generator (mulberry32)
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// The buggy version forgets the case where b covers a completely
const buggyOverlaps = (a, b) => (b[0] <= a[0] && a[0] < b[1] && a[1] > b[1]) || (a[0] <= b[0] && b[0] < a[1]);
const fixedOverlaps = (a, b) => a[0] < b[1] && b[0] < a[1];
const days = ([s, e]) => Array.from({ length: e - s }, (_, i) => s + i);
const obviouslyRight = (a, b) => days(a).some((d) => days(b).includes(d)); // slow but simple

function findCounterexample(overlaps, seed = 7, tries = 500) {
    const rand = seededRandom(seed);
    const range = () => { const s = Math.floor(rand() * 5); return [s, s + 1 + Math.floor(rand() * (5 - s))]; };
    for (let n = 0; n < tries; n++) {
        const a = range(), b = range();
        if (overlaps(a, b) !== obviouslyRight(a, b)) return "found a wrong answer";
    }
    return `${tries} cases passed`;
}

console.log(findCounterexample(buggyOverlaps));  // found a wrong answer
console.log(buggyOverlaps([2, 3], [1, 5]), obviouslyRight([2, 3], [1, 5]));  // false true
console.log(findCounterexample(fixedOverlaps));  // 500 cases passed
```

If you have no simple second version, test a **property** instead: *undo after do gives the original*, *the total never changes*, *sorting twice equals sorting once*. Libraries such as Hypothesis (Python) and fast-check (JavaScript) also shrink the failing input to the smallest one.

3. This Test Fails Once a Week **Diagnosing Flaky Tests**

```text
Name the likely cause of each flaky test, and the design change that removes it:
  1. Fails only around midnight.                 4. Passes alone, fails in the full run.
  2. Fails when the build machine is busy.       5. Fails when tests run in parallel.
  3. Compares a list read from a set.            6. Fails when a partner's test server is down.
```

#### Answer: Each cause is a hidden input **Make the Input Explicit**

1. **The real clock.** "Today" changes between two lines. Inject a clock and set it.
2. **Sleeping for a guess.** `sleep(100)` hopes the work is done by then. Wait for the event itself (a promise, a `join`, a condition), or use fake time.
3. **Unordered data.** A set promises no order. Compare as sets, or sort first. If callers see that order too, sort in the *product*.
4. **Left-over state.** An earlier test changed a global or a database row. Build fresh objects for each test instead of cleaning up afterwards.
5. **Shared outside things.** Two tests use the same port, file or user name. Give each test its own: port 0, a temporary folder, a random name.
6. **A real network call.** Put the partner behind an interface and use a fake. Keep one separate contract test against the real server, which does not block every build.

Do not just re-run until it is green. A flaky test often shows a real race that your users will meet as well. Fix it, or remove it and write down why.

---

<a id="38-refactoring-and-api-evolution"></a>

## 38. Code Smells, Refactoring Legacy LLD & Evolving Public APIs Safely

### Theory

- **Top Smells** `God Class · Feature Envy · Shotgun Surgery` <!-- bad -->
- **Safe Migration** `Expand-Contract (Parallel Change)` <!-- great -->
- **Legacy Seam** `Strangler Fig / Facade Adapter` <!-- great -->
- **Hyrum Guard** `Graceful Deprecation Windows` <!-- good -->

In real jobs, you spend 80% of your career **evolving existing designs** rather than writing greenfield code. Recognizing Martin Fowler's structural **code smells**, refactoring incrementally without big-bang rewrites, and evolving public APIs safely under Hyrum's Law separates senior engineers from beginners.

1. **Five High-Signal LLD Code Smells & Exact Cures (Fowler):**
   - **God Class / Divergent Change:** One class edits for 4 unrelated reasons (billing, notifications, SQL, PDFs) → Extract cohesive domain classes & Ports.
   - **Shotgun Surgery:** One tiny business change forces edits in 9 scattered files → Consolidate the leaked design decision into one Deep Module (Parnas).
   - **Feature Envy:** Method in `ClassA` calls 4 getters on `ClassB` to compute a result → Move the method onto `ClassB` (GRASP Information Expert).
   - **Primitive Obsession & Data Clumps:** Same 3 primitives `(amount, currency)` or `(start, end)` passed together everywhere → Extract an immutable Value Object.
   - **Speculative Generality (Over-Engineering):** Empty abstract bases, 1-implementation factories, unused hooks "just in case" → Delete the indirection (YAGNI!).
2. **Evolving Public APIs Safely Under Hyrum's Law — Expand-Contract (Parallel Change):**
   - Never rename or change a widely used signature in one breaking commit!
   - **Phase 1 (Expand):** Introduce the new method/field alongside the old one; route the old method internally through the new implementation (single source of truth).
   - **Phase 2 (Migrate & Deprecate):** Mark the old method deprecated (emit warning/telemetry), migrate callers incrementally.
   - **Phase 3 (Contract):** Remove the old method only once telemetry confirms zero callers remain.
3. **Never rewrite from scratch without characterization tests.** Wrap the legacy module in a **Strangler Seam** (adapter preserving exact external behavior), lock down existing behavior with tests, then replace internals piece by piece.

#### Expand-Contract Safe API Evolution

```text
  v1 (Legacy):   charge(cents)
  v2 (Expand):   charge_money(Money)  ◄── legacy charge(cents) delegates here + logs deprecation
  v3 (Contract): charge_money(Money)  (legacy charge removed once callers == 0)
```

> **Analogy** 🎬
>
> **Picture it — replacing a highway bridge without shutting down traffic**
>
> You don't dynamite the old bridge on Monday and hope to finish the new one by Friday. You build the new span alongside (Expand), redirect lanes gradually while monitoring traffic (Migrate), and demolish the old span only after the last car crosses (Contract).

> **Interactive animation:** `lld-expand-contract-api`

#### When to Use It & How to Approach Problems with It

1. **Before refactoring legacy code, write 5–10 characterization tests** pinning down its observable outputs.
2. **Prefer 5 small behavior-preserving commits** (Extract Value Object → Move Method → Introduce Seam → Swap Policy → Remove Dead Wrapper) over one 2,000-line rewrite PR.

```python
# Expand-Contract API evolution: old positional API delegates cleanly to new Money API
from dataclasses import dataclass


@dataclass(frozen=True)
class Money:
    cents: int
    currency: str


class PaymentClient:
    def __init__(self):
        self.deprecations = 0

    # New v2 API (Expand)
    def charge_money(self, amount: Money):
        return f"CHARGED:{amount.cents}:{amount.currency}"

    # Legacy v1 API delegates to v2 -> zero duplicated logic, zero breaking change!
    def charge(self, cents: int):
        self.deprecations += 1
        return self.charge_money(Money(cents, "USD"))


client = PaymentClient()
print(client.charge(500), client.charge_money(Money(500, "EUR")), "legacy_calls=", client.deprecations)  # CHARGED:500:USD CHARGED:500:EUR legacy_calls= 1
```

```javascript
// Expand-Contract API evolution: the old API delegates cleanly to the new Money API
class PaymentClient {
    deprecations = 0;

    // New v2 API (Expand)
    chargeMoney({ cents, currency }) { return `CHARGED:${cents}:${currency}`; }

    // Legacy v1 API delegates to v2 -> no duplicated logic, no breaking change
    charge(cents) {
        this.deprecations += 1;
        return this.chargeMoney({ cents, currency: "USD" });
    }
}

const client = new PaymentClient();
console.log(client.charge(500), client.chargeMoney({ cents: 500, currency: "EUR" }));  // CHARGED:500:USD CHARGED:500:EUR
console.log("legacy_calls=", client.deprecations);  // legacy_calls= 1
```

- **Strength — Zero-downtime refactoring with continuous rollback safety.**
- **Weakness — Temporary dual-API maintenance until Phase 3 (Contract) finishes** — always track a removal deadline so deprecated methods don't live forever!

### Questions

1. Dismantling Feature Envy + Shotgun Surgery in a Shipping Estimator **Refactoring Without Breaking Callers**

```text
Scenario: A legacy `InvoicePrinter` reaches deep into `order.customer.address.country`
and duplicates international shipping surcharge math also copy-pasted in `CheckoutService`.
Compare (1) duplicated Feature Envy across callers vs (2) Information Expert extraction
with backwards-compatible delegation.
```

#### 1. Feature Envy + Duplicated Knowledge (Shotgun Surgery Trap) **2+ Places to Edit**

Both checkout and invoice rendering navigate 3 objects deep (violating Law of Demeter) and duplicate the `country != "US"` surcharge rule.

```python
# Approach 1: Feature Envy + Law of Demeter violation + duplicated shipping rule
class LegacyOrder:
    def __init__(self, subtotal, country):
        self.subtotal = subtotal
        self.customer = {"address": {"country": country}}


def checkout_total_legacy(order):
    ship = 500 if order.customer["address"]["country"] == "US" else 2000
    return order.subtotal + ship


def invoice_summary_legacy(order):
    ship = 500 if order.customer["address"]["country"] == "US" else 2000
    return f"sub={order.subtotal},ship={ship}"


o = LegacyOrder(3000, "UK")
print(checkout_total_legacy(o), "|", invoice_summary_legacy(o))  # 5000 | sub=3000,ship=2000
# Trade-off: Changing UK shipping to 2500 forces Shotgun Surgery across every caller!
```

```javascript
// Approach 1: Feature Envy + duplicated shipping rule across callers
const o = { subtotal: 3000, customer: { address: { country: "UK" } } };
const checkoutTotal = (ord) => ord.subtotal + (ord.customer.address.country === "US" ? 500 : 2000);
const invoiceSummary = (ord) => `sub=${ord.subtotal},ship=${ord.customer.address.country === "US" ? 500 : 2000}`;
console.log(`${checkoutTotal(o)} | ${invoiceSummary(o)}`);  // 5000 | sub=3000,ship=2000
// Trade-off: Duplicated business knowledge + Law of Demeter train-wreck navigation.
```

#### 2. Information Expert + Single Shipping Policy (Optimal Refactor) **1 Source of Truth**

Pull `destination_country()` inside `Order` (Law of Demeter) and centralize shipping rates inside one `ShippingPolicy` (single source of truth). Both checkout and invoice formatting stay clean and synchronized automatically.

```python
# Approach 2: Law of Demeter + single ShippingPolicy (zero Shotgun Surgery)
class Order:
    def __init__(self, subtotal_cents, country):
        self.subtotal_cents = subtotal_cents
        self._country = country

    def destination_country(self):
        return self._country


class ShippingPolicy:
    RATES = {"US": 500, "CA": 1200}

    def fee_for(self, order):
        return self.RATES.get(order.destination_country(), 2000)


policy = ShippingPolicy()
order = Order(3000, "UK")
print(order.subtotal_cents + policy.fee_for(order), "|", f"sub={order.subtotal_cents},ship={policy.fee_for(order)}")  # 5000 | sub=3000,ship=2000
# Trade-off: Updating international shipping edits exactly 1 map entry in ShippingPolicy.
```

```javascript
// Approach 2: Law of Demeter + single ShippingPolicy (zero Shotgun Surgery)
class Order {
    constructor(subtotalCents, country) { this.subtotalCents = subtotalCents; this.country = country; }
    destinationCountry() { return this.country; }
}
class ShippingPolicy {
    static RATES = { US: 500, CA: 1200 };
    feeFor(order) { return ShippingPolicy.RATES[order.destinationCountry()] ?? 2000; }
}

const policy = new ShippingPolicy();
const order = new Order(3000, "UK");
console.log(`${order.subtotalCents + policy.feeFor(order)} | sub=${order.subtotalCents},ship=${policy.feeFor(order)}`);  // 5000 | sub=3000,ship=2000
// Trade-off: One authoritative policy; callers no longer dig through nested address chains.
```

> **Interactive animation:** `q-refactor-feature-envy`

2. Clean Up a Function That Nobody Dares to Touch **Characterization Tests First**

```text
def ship(w, c, x): ... has nested ifs, magic numbers and no tests. Product wants a new country. How do you
change it safely?
```

#### Answer: Record what it does today, then change its shape **Tests → Table → New Row**

1. **Record.** Run the old function over a grid of inputs and save the results. You are not judging whether they are right, only what they *are*.
2. **Restructure.** Write the new version and compare it with the old one over the same grid. Any difference shows up at once.
3. **Extend.** Only now add the new country. It is one row.

```python
def ship_old(w, c, x):
    if c == "US":
        if w > 10:
            r = 500 + (w - 10) * 40
        else:
            r = 500
    else:
        if w > 10:
            r = 2000 + (w - 10) * 90
        else:
            r = 2000
    if x:
        r = r * 2
    return r


RATES = {"US": (500, 40)}  # country -> (base, extra per kg above 10)
DEFAULT_RATE = (2000, 90)
FREE_KG = 10


def shipping_cents(weight_kg, country, express):
    base, per_extra_kg = RATES.get(country, DEFAULT_RATE)
    cents = base + max(0, weight_kg - FREE_KG) * per_extra_kg
    return cents * 2 if express else cents


grid = [(w, c, x) for w in (0, 1, 10, 11, 50) for c in ("US", "FR", "") for x in (True, False)]
print(len(grid), all(ship_old(*case) == shipping_cents(*case) for case in grid))  # 30 True
RATES["IN"] = (900, 25)
print(shipping_cents(12, "IN", express=False), shipping_cents(12, "FR", express=False))  # 950 2180
```

```javascript
function shipOld(w, c, x) {
    let r;
    if (c === "US") {
        if (w > 10) r = 500 + (w - 10) * 40; else r = 500;
    } else {
        if (w > 10) r = 2000 + (w - 10) * 90; else r = 2000;
    }
    if (x) r = r * 2;
    return r;
}

const RATES = { US: { base: 500, perExtraKg: 40 } };
const DEFAULT_RATE = { base: 2000, perExtraKg: 90 };
const FREE_KG = 10;

function shippingCents(weightKg, country, { express = false } = {}) {
    const { base, perExtraKg } = RATES[country] ?? DEFAULT_RATE;
    const cents = base + Math.max(0, weightKg - FREE_KG) * perExtraKg;
    return express ? cents * 2 : cents;
}

const grid = [0, 1, 10, 11, 50].flatMap((w) => ["US", "FR", ""].flatMap((c) => [true, false].map((x) => [w, c, x])));
console.log(grid.length, grid.every(([w, c, x]) => shipOld(w, c, x) === shippingCents(w, c, { express: x })));  // 30 true
RATES.IN = { base: 900, perExtraKg: 25 };
console.log(shippingCents(12, "IN"), shippingCents(12, "FR"));  // 950 2180
```

Commit the restructuring and the new country **separately**. If something breaks, you know at once which kind of change caused it. And if the old function has a bug, keep it in step 2 and fix it in its own commit, because somebody may depend on it.

3. Is This Change Breaking? Eight Quick Calls **API Compatibility**

```text
A library or HTTP API is used by teams you do not know. Which changes can break them?
  1. add an optional parameter            5. return results in a different order
  2. add a field to a JSON response       6. make a rule stricter (max length 50 instead of 100)
  3. add a value to an enum in a reply    7. throw a more specific subclass of the same error
  4. rename a field, keeping the old one  8. make a call twice as slow
```

#### Answer: Loosen what you accept, never what you promise **5 Can Hurt**

1. **Safe,** if it goes last or is named, and its default keeps the old behaviour.
2. **Usually safe.** Clients should ignore fields they do not know. Say so in the docs, because a strict parser would break.
3. **Can break.** A client's `switch` has no case for it. Tell clients from day one to handle unknown values.
4. **Safe.** This is the *expand* step. Removing the old field later is the breaking part.
5. **Can break.** You never promised an order, but someone relies on it (Hyrum's Law).
6. **Breaking.** Input that worked yesterday now fails.
7. **Safe.** Code that catches the parent still works.
8. **Can break.** Timeouts are part of the contract too.

The rule is the Liskov principle again. A new version must accept **at least** what the old one accepted, and promise **at least** what the old one promised. When you must break that, add a new version beside the old one, watch who still uses the old one, and only then remove it.

---

<a id="39-problem-solving-playbook"></a>

## 39. How to Approach & Solve Different Kinds of LLD Problems

### Theory

- **Universal Method** `6-Step Repeatable Playbook` <!-- great -->
- **Archetypes** `7 Core LLD Problem Families` <!-- great -->
- **Golden Pivot** `Start Simple -> Spot Invariant -> Extract Seam` <!-- good -->

Every Low Level Design prompt — whether a familiar Vending Machine or a brand-new domain you have never seen before (like an Airport Runway Scheduler or Feature-Flag Evaluation Engine) — belongs to one or two of **seven recurring LLD archetypes**. Once you recognize the archetype, the right entities, data structures, concurrency strategy, and extension seams almost assemble themselves.

#### The 7 LLD Problem Archetypes & Recognition Signals

1. **Lifecycle / Finite State Machine Systems** (*Vending Machine, ATM, Order Fulfillment, Circuit Breaker, Traffic Signal, Loan Approval*)
   - **Recognition cues:** Words like *"states," "transitions," "cancel only before X," "refund if step Y fails."*
   - **Reach for:** Explicit **State Pattern** (or transition table), immutable state variants (make illegal states unrepresentable), and transactional pre-checks before mutating inventory/money.
2. **Resource Allocation & Capacity Pools** (*Parking Lot, Amazon Locker, Connection Pool, Cloud VM Scheduler*)
   - **Recognition cues:** Typed resources (`SMALL`/`MEDIUM`/`LARGE`), compatibility rules, *"assign nearest / smallest-fit / least-loaded."*
   - **Reach for:** Per-type indexed free pools (**min-heaps / balanced sets**), pluggable **`AllocationStrategy` + `PricingStrategy`**, and immutable `Ticket`/`Lease` receipts.
3. **Contention-Heavy Booking & Time-Interval Inventory** (*Movie Seat Booking, Hotel/Car Rental, Meeting Room Scheduler, Flash Sale Inventory*)
   - **Recognition cues:** *"No double-booking," "hold for 5 minutes," "overlapping check-in/check-out dates," "concurrent buyers."*
   - **Reach for:** **Half-open intervals `[start, end)`** (sorted binary search / `TreeMap`), **TTL Holds with lazy expiry check + injected `Clock`**, **canonical sorted multi-lock ordering**, idempotent confirm, and compensating refunds on late payment.
4. **Real-Time Spatial Matching & Dispatch** (*Uber/Lyft Dispatch, Elevator Controller, Food Delivery Courier Matching*)
   - **Recognition cues:** Moving agents (cars, elevators, couriers), directional or geographic proximity, *"pick best available."*
   - **Reach for:** **Two-heap LOOK sweep** (1D elevators) or **Spatial Grid / Geohash buckets** (2D maps), pluggable **`DispatchStrategy`** scoring true ETA/turnaround cost, and atomic `AVAILABLE -> BUSY` agent claims.
5. **Financial Integrity, Splits & Ledgers** (*Digital Wallet, Payment Gateway, Splitwise, Stock Order Book, Billing System*)
   - **Recognition cues:** Money, balances, refunds, multi-party splits, audit logs, *"never lose a penny," "safe retries."*
   - **Reach for:** Integer minor units (`Money(cents, currency)`), **Immutable Double-Entry Ledger (`sum(legs) == 0`)**, mandatory **Idempotency Keys** with payload fingerprinting, canonical account lock ordering, and deterministic penny remainder allocation.
6. **High-Throughput Infrastructure & Utility Libraries** (*LRU/LFU Cache, Rate Limiter, Async Logger, Task Scheduler, Pub/Sub Broker, Thread Pool*)
   - **Recognition cues:** Strict Big-O latency (`O(1)` get/put/allow, `O(log N)` schedule), memory caps, backpressure, thread safety.
   - **Reach for:** **Hash Map + Doubly Linked List / Frequency Buckets**, **Min-Heap + Condition Variable**, **Append-Only Offset Logs**, **Lock Striping**, **Bounded Queues** with explicit drop/shedding policies, and monotonic `Clock` injection.
7. **Complex Rule, Tree & History Engines** (*Chess, Board Games, Promotion/Coupon Engine, In-Memory File System, Text Editor, Q&A Voting*)
   - **Recognition cues:** Composable filters (`AND`/`OR`/`NOT`), nested hierarchies, undo/redo, move validation, pluggable rules.
   - **Reach for:** **Composite** (trees), **Specification** (boolean filter combinators), **Two-Stage Apply/Test/Undo** (global rule validation like Chess pins), and **Reversible Command** stacks (clearing redo on branch).

#### The Universal 6-Step Solving Workflow (Works on Any Unseen Prompt)

1. **Clarify & Bound (3–5 min):** Name actors, 4–6 core verbs, non-functional constraints (scale, concurrency, Big-O), and explicitly state what sits behind an outbound Port (DB, Payment, Clock).
2. **Write Down the 3–5 Unbreakable Invariants:** Every *"never"* rule (*never double-book, never negative balance, never lose a penny, never move with doors open*). These dictate your Aggregate boundaries and lock scopes.
3. **Identify Volatile Axes of Change (Parnas):** List the 2–3 policies likely to evolve (pricing, matching, eviction, formatting) — add Strategy/Port interfaces *only* there (YAGNI everywhere else).
4. **Sketch Core Aggregates, Key Data Structures & One Critical Sequence:** Verify dependency arrows have zero cycles, choose `O(1)`/`O(log N)` indexes for hot queries, and trace the #1 concurrency/failure sequence.
5. **Implement a Working Vertical Slice First:** Write clean, deep modules with immutable Value Objects, Parse-at-boundary constructors, and deterministic injected `Clock`.
6. **Stress-Test Against Failure Twists:** Ask *"What if two threads call this simultaneously? What if the network retries? What if a hold expires 1 ms before payment confirms? What if input is empty or huge?"*

```text
Prompt arrives ──► Identify Archetype(s) (1..7)
                       │
                       ▼
   [1. Scope & Verbs] ─► [2. Invariants] ─► [3. Volatile Axes]
                                                   │
   [6. Concurrency/Retry Audit] ◄─ [5. Vertical Slice] ◄─ [4. Data Structures & Ports]
```

> **Interactive animation:** `lld-archetype-router`

> **Key idea**
>
> When your first design hits a wall (for example, `O(N)` scan becomes too slow, or two threads deadlock on a multi-seat hold), **pivot along the exact bottleneck**: slow lookup → add an encapsulated index inside the Repository; hot-lock contention → stripe locks or split Aggregates; cross-field race → merge into one Aggregate or wrap in an immutable Value Object.

#### Practice Bank: 42 Common Design Prompts

The number in brackets is the topic that teaches the main idea. "Q" means that a worked question covers it.

1. **State machines:** Vending Machine (12), Traffic Light (12, Q3), ATM (33), Coffee Machine (11, Q3), Order Tracking (31), Circuit Breaker (20), Elevator (27, Q2).
2. **Handing out resources:** Parking Lot (13), Amazon Locker (13, Q2), Connection Pool (17, Q2), Thread Pool (24, Q2), Library (4, Q2), Car Rental (29).
3. **Booking and time:** Movie Tickets (28), Meeting Rooms (29, Q2), Hotel (29, Q3), Flash Sale (2, Q3), Online Auction (2), Doctor Appointments (29).
4. **Matching and dispatch:** Ride Hailing (30), Food Delivery (31), Courier Assignment (30, Q2), Stock Exchange (33, Q3).
5. **Money:** Splitwise (32), Digital Wallet (33), Card Holds (33, Q2), Shopping Cart (31, Q2), Coupons (26).
6. **Building blocks:** LRU Cache (21, Q2), Rate Limiter (22), Logger (23), Task Scheduler (24), Message Queue (25), Feature Flags (26, Q3), Notification Service (26, Q2).
7. **Rules, trees and history:** Tic-Tac-Toe (14), Snake and Ladder (14, Q2), Chess (34), File System (35), Text Editor (36), Spreadsheet (36, Q3), Stack Overflow (36).

**How to use it:** pick one from a different group each day. For a prompt that is not on the list, find its group first. A *cinema snack counter* is a cart plus a state machine. A *gym class booking* is a movie booking with a waiting list.

---

<a id="40-mental-models-and-visualisation"></a>

## 40. Mental Models & Visualisation Guide for LLD

### Theory

- **Core Skill** `Sketch Before Coding` <!-- great -->
- **Visual Lenses** `6 Scratchpad Diagrams` <!-- great -->
- **Mental Anchor** `1 Invariant per Sketch` <!-- great -->

Great software designers rarely think directly in lines of code — they hold **compact visual mental models** in working memory and sketch them on a whiteboard or scratchpad in 60 seconds. Below are the **six visualisations** that cover nearly every LLD problem, what to draw for each, the single invariant to watch, and how changing one requirement shifts the picture.

#### 1. The Secret-Box Diagram (Modularity & Module Depth)

1. **What to draw:** Tall rectangles (deep modules) with tiny top lids (narrow public interfaces) and arrows showing *who knows what secret*.
2. **Invariant to track:** *"Every volatile design decision (storage layout, pricing formula, external SDK) sits inside ONE box only."*
3. **Constraint shift:** If changing one requirement forces you to draw red marks inside 3 different boxes, information has leaked — merge the shared secret or extract a dedicated policy box.

```text
  Good (Tall & Narrow)          Smell (Wide & Shallow)
   ┌──────┐  2 methods          ┌────────────────────────┐ 12 pass-through methods
   │      │                     │  leaks internal format │
   │ deep │                     └────────────────────────┘
   └──────┘
```

#### 2. The Aggregate Vault Box (DDD Consistency Boundaries)

1. **What to draw:** A dashed security perimeter around an Aggregate Root and its owned children, with **one door** (root commands) and ID-only dotted strings to other vaults.
2. **Invariant to track:** *"No external arrow may cross the dashed wall directly to a child entity or raw field."*
3. **Constraint shift:** Adding high concurrent writes across two child lists inside one vault? Split into two smaller Aggregate vaults connected by IDs + Domain Events to eliminate lock contention.

```text
  ┌ ─ ─ Order Vault ─ ─ ┐          ┌ ─ ─ Customer Vault ─ ─ ┐
  │  [Order (Root)]     │─ ─id─ ─► │  [Customer (Root)]     │
  │   └── OrderLine[]   │          └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
```

#### 3. The State Interlock Graph (Lifecycles & Illegal States)

1. **What to draw:** Circles for mutually exclusive states, labelled arrows for `event [guard] / action`, and explicit terminal sinks (`COMPLETED`, `CANCELLED`, `REFUNDED`).
2. **Invariant to track:** *"Every missing arrow is forbidden; every state carries ONLY the data valid in that state."*
3. **Constraint shift:** Adding a delayed payment confirmation? Introduce an explicit intermediate `HELD(expires_at)` circle with a timeout escape arrow back to `AVAILABLE`.

#### 4. The Contention Timeline (Concurrency, Locks & TTL Races)

1. **What to draw:** Two vertical lifelines (`Thread A`, `Thread B`) running top-to-bottom, with shaded brackets for lock acquisition/release and horizontal arrows for reads/writes/expiries.
2. **Invariant to track:** *"No two threads ever overlap inside the same invariant's critical section, and lock arrows never cross in opposite orders."*
3. **Constraint shift:** Adding a 2-second external HTTP payment call inside the shaded lock bracket? Pull the network call *outside* the bracket by switching to a `HELD` state + optimistic version check!

```text
  Thread A            Shared Seat A1            Thread B
     │── lock(A1) ─────────►│                      │
     │── hold(exp=60) ─────►│                      │
     │── unlock(A1) ───────►│                      │
     │   (slow payment...)  │◄── lock(A1) ─────────│
     │                      │◄── sees HELD -> FAIL │
```

#### 5. The Pointer & Index Layout (Infrastructure & O(1)/O(log N) Structures)

1. **What to draw:** Draw the exact dual-structure bridge — hash map slots pointing directly into doubly-linked list nodes (LRU/LFU), a min-heap triangle beside a tombstone map (Scheduler), or a 2D cell grid (Ride-Hailing).
2. **Invariant to track:** *"Every mutation updates BOTH the primary store and every secondary index atomically inside one private method."*
3. **Constraint shift:** Changing LRU (`O(1)` recency) to LFU (`O(1)` frequency)? Replace the single doubly-linked list with a `freq -> list` bucket map plus a `min_freq` pointer.

#### 6. The Dependency-Direction Compass (Hexagonal / Ports & Adapters)

1. **What to draw:** Concentric rings — pure Domain Core in the center, Ports on the rim, Databases/HTTP/Clocks on the outside — with **all import arrows pointing strictly inward**.
2. **Invariant to track:** *"Zero arrows point from the inner Domain Core outward to SQL, HTTP, or wall-clock APIs."*
3. **Constraint shift:** Need to add a second client (CLI or gRPC alongside REST) or swap in-memory storage for PostgreSQL? Only add one outer adapter arrow — the center ring stays untouched.

> **Interactive animation:** `lld-mental-models-gallery`

> **Tip**
>
> Whenever you feel stuck mid-design, stop typing for 30 seconds and pick **one** of these six sketches. Almost every LLD bug — race conditions, leaked formats, illegal transitions, or circular imports — becomes visually obvious the moment you draw the right diagram.

---

<a id="41-tips-and-pitfalls"></a>

## 41. Machine Coding Execution, Practical Tips & Common LLD Pitfalls

### Theory

- **Interview Window** `45–90 Minutes Time-Boxed` <!-- ok -->
- **Golden Rule** `Working Clean MVP First, Extensions Second` <!-- great -->
- **Top Mistake** `Boilerplate Getters & Over-Engineering` <!-- bad -->
- **Standout Signal** `Proactive Concurrency + Edge-Case Demo` <!-- great -->

Whether you are leading a production design review or facing a 60-minute machine coding round at a top tech company, **execution discipline** matters just as much as technical knowledge.

#### Time-Boxed Machine Coding Playbook (60-Minute Split)

1. **Minutes 0–7 — Requirements, Invariants & Scope:** Confirm 4–6 core verbs, identify 3–5 invariants, clarify concurrency/scale expectations, and explicitly park out-of-scope pieces (DB persistence, real payment gateways) behind clean interfaces.
2. **Minutes 7–15 — Design It Twice (Lightweight Sketch):** Name your 4–6 core classes/Aggregates, identify 1–2 Strategy/Port seams, pick your hot data structures (`OrderedDict`, heap, interval list, spatial grid), and verify zero circular dependencies.
3. **Minutes 15–40 — Build the Runnable Vertical Slice (MVP):** Implement immutable Value Objects, rich Aggregates, In-Memory Repositories, and a clean Service layer. Keep classes **deep** (avoid shallow wrapper noise!). Run a driver script every 10 minutes so your code is *always* executable.
4. **Minutes 40–52 — Concurrency, Edge Cases & Extensions:** Add thread safety (locks / canonical ordering / atomic transitions), lazy TTL expiry, idempotency, or the interviewer's surprise extension (e.g., *"Now add a new pricing tier or undo"*).
5. **Minutes 52–60 — Deterministic Verification Suite:** Run end-to-end tests with an injected `FakeClock` proving happy paths, edge rejections, concurrent conflicts, and zero invariant violations.

#### 10 Practical Heuristics & Rules of Thumb

1. **Inject `Clock` and `IdGenerator` whenever time or IDs appear.** It costs 2 lines and makes every TTL, rate limit, or billing test instant and flake-free.
2. **Represent money as integer minor units (`cents`) + `currency`, never `float`.**
3. **Represent continuous bookings as half-open intervals `[start, end)`** (`a.start < b.end and b.start < a.end`).
4. **Return empty collections `[]` instead of `None`/`null`**, and sort public outputs deterministically (Hyrum's Law).
5. **Validate and parse untrusted inputs once at the boundary** into immutable Value Objects.
6. **Check all preconditions BEFORE mutating state** (Vending Machine exact change, multi-seat holds, double-entry balance checks) so failures leave state 100% clean.
7. **Sort resource IDs canonically before acquiring multiple locks** (`sorted(set(ids))`) to make deadlocks mathematically impossible.
8. **Never call unknown callbacks, observers, or network I/O while holding a mutex** (open calls prevent deadlocks and stalls).
9. **Keep one-sentence lock comments above mutable shared fields** (`# Guarded by self._lock`).
10. **Stop abstracting once real variation is covered (YAGNI).** One concrete class with clean methods beats five empty abstract interfaces.

#### 10 High-Frequency LLD Pitfalls to Avoid

1. **Starting with a 20-field `User` CRUD class** instead of modeling the core domain invariants and contention hotspots.
2. **Anemic Domain Models:** putting public mutable lists/status fields on entities and scattering `if` checks across bloated `*Manager` classes.
3. **Classitis:** creating 15 shallow pass-through classes (`OrderValidatorHelperFacadeImpl`) that add interfaces without hiding complexity.
4. **Forgetting lazy TTL checks:** relying only on a background cleanup thread for seat holds or cache TTLs, allowing stale reads/confirmations between sweeps.
5. **Mutable live references inside historical records:** referencing live `MenuItem` prices from a placed `Order` instead of snapshotting immutable line items.
6. **Using wall-clock time (`time.time()`) for elapsed durations or rate limits** instead of monotonic time (`time.monotonic()`).
7. **Checking `if not condition:` instead of `while not condition:`** on Condition Variable waits.
8. **Forgetting to clear `redo_stack`** when a user performs a new edit after `undo()`.
9. **Greedy-only ATM / coin dispensing** without checking non-canonical cassette failures (`{50: 1, 20: 3}` for `$60`).
10. **Non-idempotent payment or booking retries** that double-charge or double-book when a client retries after a timeout.

> **Interview**
>
> Communicate trade-offs proactively as you build: *"I'm using a single lock per `Show` right now for simplicity; if one mega-concert show gets 10k req/s, I'd switch to canonical sorted per-seat locks or striped locks."* Naming the exact scaling upgrade path signals senior/staff-level judgment immediately.

#### A 45-Minute Session, Start to Finish

The prompt: *"Design Amazon Locker."* This is what a strong candidate says and does.

1. **0–5 min, ask and decide.** "Do lockers have sizes? How long may a parcel stay? One parcel per locker? I will leave payments and the courier app out. Agreed?"
2. **5–8 min, say the rules that must hold.** "A locker holds at most one parcel. A code opens exactly one locker, once. After three days the code stops working."
3. **8–12 min, sketch and name what will change.** "`LockerBank` owns the lockers and codes. The clock and the code generator come in from outside. *Which locker to choose* may change, so I keep it in one method for now."
4. **12–30 min, write the main path first.** `store`, then `collect`, and run them. Only then add expiry. The code always runs.
5. **30–38 min, attack your own design.** "Two couriers at once? One lock around `store`, because the work inside is tiny. Guessing codes? Limit the attempts. Two parcels with the same code? Check before handing it out."
6. **38–45 min, take the twist.** "*Customers want to pick a location.* Then a `LockerNetwork` holds many `LockerBank`s and chooses one. Nothing inside `LockerBank` changes."

The full code is in Topic 13, Question 2.

#### What Interviewers Look For

1. **Do you ask before you build?** Silent coding for ten minutes is the most common way to fail.
2. **Does it run?** A small working design beats a big unfinished one.
3. **Are the rules protected?** Can a caller put your object into a broken state?
4. **Is change cheap?** When they add a requirement, how much do you rewrite?
5. **Do you know the weak spots?** Name one before they do, and say how you would fix it.
6. **Can you say no?** "I would not add an interface here yet, and this is why" shows more judgement than a fifth pattern.

#### Answers to Common Follow-Up Questions

1. *"What if it must survive a restart?"* Put the repository on a database. The domain classes stay the same.
2. *"What if there are ten servers?"* In-memory locks stop working. Use a conditional update or a unique constraint, and an idempotency key for retries.
3. *"What if the payment service is slow?"* Hold first, pay outside the lock, confirm afterwards, and let holds expire.
4. *"How would you test this?"* Fake clock, fake gateway, and one test that throws random commands at it and checks the invariants after each.
5. *"How would you monitor it?"* Count refusals, expired holds, queue length and waiting time. Each one is an invariant under pressure.

---

<a id="42-cheat-sheet"></a>

## 42. LLD Cheat Sheet, Reusable Blueprints & Where to Go Next

### Theory

- **Format** `2-Minute Pre-Review & Interview Scan` <!-- great -->
- **Includes** `Decision Rules · Templates · Checklist · Glossary` <!-- great -->

#### Quick-Reference Decision Rules ("When You See X → Reach For Y")

1. **Volatile business rule (pricing, tax, matching, eviction)** → **Strategy** (or first-class function) injected into coordinator.
2. **3+ lifecycle phases with forbidden transitions** → **State Pattern** / explicit transition map + tagged state types.
3. **1 event triggers N independent downstream side effects** → **Domain Events + EventBus** (invoked *outside* locks, with per-handler error isolation).
4. **Nested hierarchies (`File`/`Directory`, org charts, nested rules)** → **Composite** + **Specification (`&`, `|`, `~`)**.
5. **Undo / Redo / Audit Replay / Queued Work** → **Reversible Command** stack (clear redo on new branch).
6. **`O(1)` recency/frequency eviction** → **Hash Map + Doubly-Linked List** (LRU) or **`freq -> OrderedDict` + `min_freq`** (LFU).
7. **Delayed / recurring jobs without polling** → **Min-Heap `(run_at, seq, task)` + Condition Variable + `O(1)` lazy tombstone cancel**.
8. **Time-span bookings (hotels, cars, rooms)** → **Half-open `[start, end)`** Value Object + sorted binary search (`O(log N)`) or category pool counts.
9. **2D proximity search (drivers, couriers, restaurants)** → **Spatial Grid / Geohash cell buckets** (`O(1)` updates, local 3×3 neighborhood lookup).
10. **Money & balances** → Integer minor units (`cents`) + **Immutable Double-Entry Ledger (`sum(legs) == 0`)** + **Idempotency Keys**.
11. **Multi-resource atomic updates (transfers, multi-seat holds)** → **Canonical sorted lock ordering (`sorted(set(ids))`)**.
12. **High-contention key-value map / cache** → **Lock Striping (`hash(key) % M`)** + **Immutability** for snapshots.
13. **Slow / flaky outbound dependency** → **Decorator stack**, outside in: `Retry(exp backoff + jitter)` → `CircuitBreaker` → `Bulkhead` → `Timeout`. Retry only idempotent calls.
14. **Breaking public API change under Hyrum's Law** → **Expand-Contract (Parallel Change)**: add new API → delegate legacy API to new + log deprecation → remove only when callers hit 0.

#### Reusable Starter Blueprints (Copy-Ready Skeletons)

**1. Lease store:** temporary holds on several things at once, with expiry. Use it for seats, lockers, stock and drivers.

```python
import threading


class LeaseStore:
    def __init__(self, clock):
        self._clock, self._lock = clock, threading.Lock()
        self._leases = {}  # resource_id -> (owner, expires_at)

    def acquire_all(self, owner, resource_ids, ttl_sec):
        ids = sorted(set(resource_ids))
        with self._lock:
            now = self._clock()
            for rid in ids:  # check everything first...
                holder, expires_at = self._leases.get(rid, (owner, 0))
                if holder != owner and now < expires_at:
                    return f"CONFLICT:{rid}"
            for rid in ids:  # ...then change everything
                self._leases[rid] = (owner, now + ttl_sec)
            return "OK"


now = [100]
store = LeaseStore(clock=lambda: now[0])
print(store.acquire_all("u1", ["S2", "S1"], 30), store.acquire_all("u2", ["S1", "S3"], 30))  # OK CONFLICT:S1
now[0] = 130
print(store.acquire_all("u2", ["S1", "S3"], 30))  # OK
```

```javascript
class LeaseStore {
    #leases = new Map(); // resourceId -> { owner, expiresAt }
    constructor(clock) { this.clock = clock; }

    acquireAll(owner, resourceIds, ttlSec) {
        const now = this.clock();
        const ids = [...new Set(resourceIds)].sort();
        const taken = ids.find((id) => { // check everything first...
            const lease = this.#leases.get(id);
            return lease && lease.owner !== owner && now < lease.expiresAt;
        });
        if (taken) return `CONFLICT:${taken}`;
        for (const id of ids) this.#leases.set(id, { owner, expiresAt: now + ttlSec }); // ...then change everything
        return "OK";
    }
}

let now = 100;
const store = new LeaseStore(() => now);
console.log(store.acquireAll("u1", ["S2", "S1"], 30), store.acquireAll("u2", ["S1", "S3"], 30));  // OK CONFLICT:S1
now = 130;
console.log(store.acquireAll("u2", ["S1", "S3"], 30));  // OK
```

**2. State machine from a table:** every missing entry is refused. Use it for orders, trips, bookings and payments.

```python
class Lifecycle:
    def __init__(self, table, start):
        self._table, self.state, self.history = table, start, [start]

    def fire(self, event):
        target = self._table.get((self.state, event))
        if target is None:
            raise ValueError(f"cannot {event} while {self.state}")
        self.state = target
        self.history.append(target)


ORDER = {("NEW", "pay"): "PAID", ("NEW", "cancel"): "CANCELLED", ("PAID", "ship"): "SHIPPED", ("PAID", "cancel"): "REFUNDED"}
order = Lifecycle(ORDER, "NEW")
order.fire("pay"); order.fire("ship")
try:
    order.fire("cancel")
except ValueError as err:
    print(order.history, err)  # ['NEW', 'PAID', 'SHIPPED'] cannot cancel while SHIPPED
```

```javascript
class Lifecycle {
    constructor(table, start) { this.table = table; this.state = start; this.history = [start]; }
    fire(event) {
        const target = this.table[this.state]?.[event];
        if (!target) throw new Error(`cannot ${event} while ${this.state}`);
        this.state = target;
        this.history.push(target);
    }
}

const ORDER = { NEW: { pay: "PAID", cancel: "CANCELLED" }, PAID: { ship: "SHIPPED", cancel: "REFUNDED" } };
const order = new Lifecycle(ORDER, "NEW");
order.fire("pay"); order.fire("ship");
try {
    order.fire("cancel");
} catch (err) {
    console.log(order.history, err.message);  // [ 'NEW', 'PAID', 'SHIPPED' ] cannot cancel while SHIPPED
}
```

**3. Repository with a second index:** both maps change in one method, so they cannot drift apart. Use it wherever you search by something other than the ID.

```python
class InMemoryRepo:
    def __init__(self, index_by):
        self._index_by, self._rows, self._index = index_by, {}, {}

    def save(self, row):
        self.delete(row["id"])  # drops the old index entry if the row has changed
        self._rows[row["id"]] = dict(row)
        self._index.setdefault(row[self._index_by], set()).add(row["id"])

    def delete(self, row_id):
        old = self._rows.pop(row_id, None)
        if old:
            self._index[old[self._index_by]].discard(row_id)

    def find_by_index(self, value):
        return [dict(self._rows[i]) for i in sorted(self._index.get(value, ()))]


repo = InMemoryRepo(index_by="user")
repo.save({"id": 1, "user": "ana"}); repo.save({"id": 2, "user": "ana"})
repo.save({"id": 1, "user": "ben"})  # the row moves to another user
print(repo.find_by_index("ana"), repo.find_by_index("ben"))  # [{'id': 2, 'user': 'ana'}] [{'id': 1, 'user': 'ben'}]
```

```javascript
class InMemoryRepo {
    #rows = new Map();
    #index = new Map();
    constructor(indexBy) { this.indexBy = indexBy; }

    save(row) {
        this.delete(row.id); // drops the old index entry if the row has changed
        this.#rows.set(row.id, { ...row });
        const key = row[this.indexBy];
        if (!this.#index.has(key)) this.#index.set(key, new Set());
        this.#index.get(key).add(row.id);
    }
    delete(id) {
        const old = this.#rows.get(id);
        if (old) this.#index.get(old[this.indexBy]).delete(id);
        this.#rows.delete(id);
    }
    findByIndex(value) { return [...(this.#index.get(value) ?? [])].sort((a, b) => (a < b ? -1 : 1)).map((id) => ({ ...this.#rows.get(id) })); }
}

const repo = new InMemoryRepo("user");
repo.save({ id: 1, user: "ana" }); repo.save({ id: 2, user: "ana" });
repo.save({ id: 1, user: "ben" }); // the row moves to another user
console.log(repo.findByIndex("ana"), repo.findByIndex("ben"));  // [ { id: 2, user: 'ana' } ] [ { id: 1, user: 'ben' } ]
```

#### Cost of the Structures You Will Reach For

1. **Hash map:** get, put and delete in `O(1)` on average. No order.
2. **Binary heap:** see the smallest in `O(1)`, add and remove it in `O(log N)`. Finding any other item is `O(N)`, so cancel lazily.
3. **Sorted array:** search in `O(log N)`, but insert in `O(N)`. Fine up to a few thousand items.
4. **Balanced tree** (Java `TreeMap`; not built into Python or JavaScript): search, insert and neighbours in `O(log N)`.
5. **Hash map + doubly linked list:** everything an LRU cache needs in `O(1)`.
6. **Double-ended queue:** add and remove at both ends in `O(1)`. In JavaScript, `array.shift()` is `O(N)` on large arrays.
7. **Grid of cells:** move a point in `O(1)` and look at the 9 nearest cells. Good for "who is close to me?"

#### Final Pre-Submission & PR Edge-Case Checklist

1. **Empty / Boundary Inputs:** `0` items, empty strings, `capacity == 1`, `start == end`, `now == expires_at` (use `>=` consistently!).
2. **Idempotency & Retries:** What happens if the exact same request arrives twice? What if the same idempotency key arrives with a *different* payload?
3. **Concurrency & Locking:** Are multi-field invariants guarded by the *same* lock? Are multi-resource locks sorted canonically? Are callbacks/I/O called *outside* locks?
4. **Resource Leaks & Memory Bounds:** Do caches, queues, and log buffers have strict max capacities? Do expired holds/keys clean up lazily *and* reclaim memory?
5. **Determinism & Testability:** Zero wall-clock `sleep()`, zero global singletons, and deterministic return ordering on public methods.

#### Mini-Glossary of Frequently Confused LLD Terms

1. **Entity vs Value Object:** Entities are compared by *identity* (`user_id`) and evolve over time; Value Objects are *immutable* and compared solely by *attribute values* (`Money(500, "USD")`).
2. **Aggregation (`o──`) vs Composition (`*──`):** In Composition, the parent owns the child's lifetime (deleting `Order` deletes its `OrderLine`s); in Aggregation, parts live independently (`Team` and `Player`).
3. **Deep Module vs Shallow Module (Ousterhout):** Deep = narrow interface hiding rich complexity; Shallow = wide interface doing trivial pass-through work.
4. **Optimistic (OCC) vs Pessimistic Concurrency:** OCC verifies a `version` at commit time without holding locks across reads; Pessimistic acquires exclusive locks before reading.
5. **Fixed-Rate vs Fixed-Delay Scheduling:** Fixed-Rate schedules from the previous *start* time; Fixed-Delay schedules from the previous *finish* time.
6. **Stub vs Fake vs Mock:** Stub returns canned answers; Fake is a working lightweight implementation (e.g., `InMemoryRepo`); Mock asserts specific internal method interactions.

#### Where to Go Next

1. Browse all courses in the [Low Level Design Catalog](lld-courses.html) and pair this course with [Design Patterns](../design-patterns/design-patterns-course.html) for an exhaustive tour of all 23 Gang of Four patterns.
2. Read the foundational primary sources behind this curriculum:
   - David L. Parnas (1972), *"On the Criteria To Be Used in Decomposing Systems into Modules"* — the origin of information hiding.
   - John Ousterhout, *A Philosophy of Software Design* (2nd ed.) — deep modules, complexity, and defining errors out of existence.
   - Joshua Bloch, *"How to Design a Good API and Why it Matters"* ([Google Research](https://research.google/pubs/how-to-design-a-good-api-and-why-it-matters/)) & Titus Winters et al., *Software Engineering at Google* ([abseil.io/resources/swe-book](https://abseil.io/resources/swe-book)).
   - Eric Evans, *Domain-Driven Design* & Brian Goetz et al., *Java Concurrency in Practice*.
