<!--
Source: javascript-crash-course.html
Title: JavaScript Crash Course | TechToday
Description: JavaScript crash course in 30 topics: Basic covers values, scope, operators, objects, arrays, functions, errors, promises, modules, DOM, fetch and debugging; Advanced covers closures, this, prototypes, classes, collections, generators, Proxy, the event loop, concurrency, workers, engine internals, GC, storage, Node.js, testing, security and a complete cheat sheet.
Theme-color: #0b0d10
Stylesheets: javascript-study.css, ../../../site-header.css
Scripts: javascript-crash-diagrams.js, javascript-crash-viz.js, javascript-study.js
Back-href: ../programming-languages.html
Back-label: Programming Languages
Toolbar: Theory, Animated Solutions &amp; Runnable JavaScript Code
Footer: JavaScript Crash Course
-->

Navigation: [TechToday](../../../index.html) · [← Programming Languages](../programming-languages.html)

<a id="javascript-crash-course"></a>

# JavaScript Crash Course

Updated on 31 Dec 2026

JavaScript is the single-threaded, event-driven language that powers every web browser and, through Node.js, servers and CLI tools too. This crash course covers the **whole subject quickly** in **30 topics** (14 Basic, 16 Advanced) using one running example — an **online bookshop** (books, cart, orders and search) — so you see how every piece fits together before going deeper in the [full JavaScript Course](javascript-course.html). Expand any topic, solution or animation to explore step by step; every animation shows its code beside the picture and marks the line that runs. The course teaches ECMAScript 2026, and every runnable snippet was tested on Node.js 22.23.5.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [JavaScript in One Picture](#1-javascript-in-one-picture)
2. [Values, Primitive Types & `typeof`](#2-values-and-types)
3. [Variables, Block Scope & the Temporal Dead Zone](#3-variables-and-scope)
4. [Operators, Truthiness & Equality (`===` vs `==`)](#4-operators-and-equality)
5. [Strings, Numbers, Template Literals & Control Flow](#5-strings-numbers-control-flow)
6. [Objects, References & Property Access](#6-objects-and-references)
7. [Arrays & Essential Array Methods](#7-arrays-and-methods)
8. [Functions, Parameters, Destructuring & Arrow Functions](#8-functions-and-arrows)
9. [Errors & Exception Handling](#9-errors-and-exceptions)
10. [Promises & `async` / `await` Basics](#10-promises-and-async-basics)
11. [ES Modules (`import` / `export`)](#11-es-modules)
12. [The DOM & Browser Events](#12-dom-and-events)
13. [Fetching Data with `fetch` & JSON](#13-fetch-and-json)
14. [Debugging, Console & DevTools Essentials](#14-debugging-essentials)

**Advanced**

15. [Execution Contexts, Call Stack & Closures](#15-execution-and-closures)
16. [`this` — The Four Binding Rules](#16-this-binding)
17. [Prototypes, the Prototype Chain & Classes](#17-prototypes-and-classes)
18. [`Map`, `Set`, `WeakMap`, `WeakSet` & Symbols](#18-collections-and-symbols)
19. [Iterators, Generators & Lazy Pipelines](#19-iterators-and-generators)
20. [`Proxy`, `Reflect` & Metaprogramming](#20-proxy-and-reflect)
21. [The Event Loop: Tasks, Microtasks & Rendering](#21-event-loop)
22. [Promise Combinators, Cancellation & Concurrency Control](#22-async-concurrency)
23. [Web Workers, `SharedArrayBuffer` & Off-Thread JS](#23-web-workers)
24. [Numbers, `BigInt`, Binary Data, RegExp & `Intl`](#24-numbers-binary-regex-intl)
25. [Engine Internals, Memory & Garbage Collection](#25-engine-and-memory)
26. [Browser Storage, Realtime & DOM Performance](#26-browser-storage-and-perf)
27. [Node.js Essentials](#27-nodejs-essentials)
28. [Testing, Tooling & Modern Ecosystem](#28-testing-and-tooling)
29. [JavaScript Security & Performance Patterns](#29-security-and-performance)
30. [Cheat Sheet](#30-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday foundation: how JavaScript runs, stores values, transforms objects and arrays, handles errors and async calls, organises code into modules, and drives the browser.

<a id="unit-1"></a>

## Unit 1 — The Mental Model, Values & Control Flow

Everything in JavaScript starts from one picture: a single-threaded engine executes your code on a call stack and heap, while the host runtime handles timers, network I/O and UI events.

---

<a id="1-javascript-in-one-picture"></a>

## 1. JavaScript in One Picture

### Theory

- **Standard** `ECMAScript 2026` <!-- great -->
- **Execution** `Single-threaded + Event Loop` <!-- good -->
- **Tested on** `Node.js 22.23.5` <!-- great -->

JavaScript solves the problem of making programs react to users and I/O without freezing the interface. An **engine** (such as V8 in Chrome and Node.js) parses and runs your code on one call stack and one heap, while the **host** (browser or Node.js) supplies APIs like `fetch`, timers, the DOM or the filesystem and feeds completed callbacks back through the event loop.

1. **ECMAScript vs Host**: ECMAScript (currently ES2026, 17th edition) defines the core language — types, syntax, `Promise`, `Map`, `Array`. The host adds environment APIs (`document` in browsers, `node:fs` in Node.js, `fetch` in both).
2. **Engine pipeline**: source code is parsed into an AST, compiled to bytecode and run immediately; hot functions are promoted to optimised machine code by a JIT compiler ([topic 25](#25-engine-and-memory)).
3. **One thread, non-blocking I/O**: JavaScript runs one piece of code at a time (run-to-completion), so slow work like network calls is handed to the host and resumed later via the event loop ([topic 21](#21-event-loop)).
4. **How this course fits together**: Unit 1–2 cover values, scope, objects, arrays, functions and errors; Unit 3 covers async basics, modules, the DOM and `fetch`; Unit 4–6 unpack closures, `this`, prototypes, the event loop, workers, V8 internals, Node.js, testing and security.

> **Diagram:** `js-one-picture` — JavaScript in One Picture: Engine + Host Runtime + Event Loop. Source → Parser/Bytecode/JIT → Call Stack + Heap ↔ Host APIs (DOM, fetch, Timers, fs) → Microtask & Task Queues → Event Loop.

> **Analogy** 🎬
>
> **Picture it — a single chef with a ticket rail**
>
> One chef (the JS thread) cooks one dish at a time on the prep counter (call stack). When a dish needs the oven (a network request or timer), the chef hands it to the kitchen staff (host APIs) and moves to the next ticket instead of standing idle.

> **Interactive animation:** `crash-01-runtime`

#### First Working Bookshop Example

```javascript
// Bookshop catalog: prices stored in whole cents to avoid float drift
const books = [
  { id: 1, title: "Clean Code", price: 3200, stock: 4 },
  { id: 2, title: "You Don't Know JS", price: 2500, stock: 0 },
  { id: 3, title: "Designing Data-Intensive Apps", price: 4500, stock: 2 },
];

const available = books.filter((b) => b.stock > 0);
const totalCents = available.reduce((sum, b) => sum + b.price, 0);

console.log(`Available: ${available.length}, Total: $${(totalCents / 100).toFixed(2)}`);
// Available: 2, Total: $77.00
```

- **Strength — Runs everywhere.** One language covers browsers, servers (Node.js/Deno/Bun), CLIs and edge workers.
- **Weakness — Blocking the single thread stalls everything.** A heavy synchronous loop freezes UI clicks in browsers and blocks all concurrent requests in Node.js.

> **Warning**
>
> Never block the main thread with long CPU loops or synchronous file I/O (`fs.readFileSync`) in a server handler. Offload heavy CPU work to a Worker ([topic 23](#23-web-workers)).

Go deeper: [What JavaScript Is — Engines, Runtimes & How It Runs](javascript-course.html#1-what-javascript-is) in the full course.

### Questions

1. Why does a `setTimeout(..., 0)` callback run after synchronous code below it?

```text
Predict the output order:
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

#### 1. Run-to-Completion Before Any Queued Task **1 stack, 1 queue**

`setTimeout` hands the timer to the host and returns immediately. The engine finishes the entire current synchronous script (`"A"`, then `"C"`) before the event loop can pull `"B"` off the task queue.

```javascript
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
// A
// C
// B
```

---

<a id="2-values-and-types"></a>

## 2. Values, Primitive Types & `typeof`

### Theory

- **Primitives** `7 immutable types` <!-- great -->
- **Objects** `1 mutable reference type` <!-- good -->
- **Typing** `Dynamic (values have types)` <!-- ok -->

In JavaScript, **values** have types, not variables. Every value is either one of **7 immutable primitives** (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`) or an **object** (plain objects, arrays, functions, dates, maps, sets).

1. **Primitives are immutable and copied by value**: changing a copy never alters the original. Primitives have no methods of their own; accessing `"js".toUpperCase()` briefly auto-boxes the string into a temporary wrapper object.
2. **Objects are mutable and copied by reference**: assigning an object copies the pointer to the heap, not the object's contents ([topic 6](#6-objects-and-references)).
3. **`undefined` vs `null`**: `undefined` means "no value was assigned yet" (uninitialised variable, missing argument, missing property). `null` means "intentionally empty".
4. **`typeof` quirks to memorise**: `typeof null === "object"` (a historic 1995 bug kept for backwards compatibility), `typeof fn === "function"` (functions are callable objects), and `typeof [] === "object"` (use `Array.isArray(x)` instead).

> **Diagram:** `js-type-tree` — JavaScript's 8 Types: 7 Primitives vs Objects. Primitives (copied by value) vs Objects (copied by reference) with `typeof` results and the two classic quirks (`null` and `[]`).

> **Analogy** 🎬
>
> **Picture it — sticky notes vs warehouse shelves**
>
> Primitives are values written directly on a sticky note: copying the note gives you an independent copy. Objects live on a warehouse shelf, and your variable only holds the shelf address.

> **Interactive animation:** `crash-02-types`

#### Checking Types Safely

```javascript
console.log(typeof "Clean Code");     // string
console.log(typeof 3200);             // number
console.log(typeof 9007199254740993n);// bigint
console.log(typeof true);             // boolean
console.log(typeof undefined);        // undefined
console.log(typeof Symbol("id"));     // symbol
console.log(typeof null);             // object
console.log(typeof (() => {}));       // function
console.log(Array.isArray([1, 2]));   // true
```

- **Strength — Simple mental model.** Only 8 types exist in the entire language.
- **Weakness — `typeof` alone misclassifies `null` and arrays.** Always check `x === null` and `Array.isArray(x)`.

> **Tip**
>
> Use `typeof x === "undefined"` or `x === null` for primitives, `Array.isArray(x)` for arrays, and `x instanceof Date` (or `Error.isError(x)` in ES2026) for built-in objects.

Go deeper: [Values, Primitive Types & `typeof`](javascript-course.html#2-values-and-types) in the full course.

### Questions

1. Write a safe `isPlainRecord(value)` check that rejects `null` and arrays.

```text
isPlainRecord({ id: 1 }) -> true
isPlainRecord(null)      -> false
isPlainRecord([1, 2])    -> false
```

#### 1. Guard Against `null` and Arrays Explicitly **O(1)**

Because `typeof null` and `typeof []` both return `"object"`, check `value !== null` and `!Array.isArray(value)` alongside `typeof value === "object"`.

```javascript
function isPlainRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

console.log(isPlainRecord({ id: 1 })); // true
console.log(isPlainRecord(null));      // false
console.log(isPlainRecord([1, 2]));    // false
```

---

<a id="3-variables-and-scope"></a>

## 3. Variables, Block Scope & the Temporal Dead Zone

### Theory

- **Default** `const` <!-- great -->
- **Reassignable** `let` <!-- good -->
- **Avoid** `var` <!-- bad -->

Variables bind names to values inside a **scope** (global, module, function, or `{ ... }` block). Always declare with `const` by default, switch to `let` only when reassignment is needed, and avoid `var` in modern code.

1. **`const` locks the binding, not the object**: `const cart = []` prevents `cart = []`, but `cart.push("book")` is still allowed because the reference itself did not change.
2. **Block scope (`let` / `const`) vs function scope (`var`)**: `let` and `const` live only inside their enclosing `{ ... }` block; `var` leaks out of `if` and `for` blocks to the nearest function or global scope.
3. **Hoisting and the Temporal Dead Zone (TDZ)**: all declarations are registered when a scope starts. `var` is initialised to `undefined` immediately (hiding bugs), while `let` and `const` stay uninitialised in the **TDZ** until their declaration line runs — reading them early throws a `ReferenceError`.
4. **Strict mode**: ES modules and `class` bodies are automatically in strict mode (`"use strict"`), which turns silent mistakes like assigning to an undeclared variable into immediate `ReferenceError`s.

> **Diagram:** `js-scope-tdz` — `const` / `let` TDZ vs `var` Hoisting. Scope entry registers all bindings, but `let`/`const` throw in the TDZ while `var` reads `undefined`.

> **Analogy** 🎬
>
> **Picture it — a reserved seat with a "do not sit yet" sign**
>
> When a block starts, the engine reserves a seat for `let price`, but puts a TDZ sign on it. Touching `price` before the `let price = 3200` line throws immediately instead of silently handing you `undefined`.

> **Interactive animation:** `crash-03-tdz`

#### Block Scope and `const` Mutation in Action

```javascript
const book = { title: "Clean Code", stock: 4 };
book.stock = 3; // valid: mutating property, not reassigning binding
console.log(book.stock); // 3

if (true) {
  let discount = 500;
  var leaked = 100;
  console.log(discount); // 500
}
console.log(leaked); // 100
console.log(typeof discount); // undefined (not in scope)
```

- **Strength — `const` + block scope catches accidental overwrites early.** Readers know a `const` name always points to the same binding.
- **Weakness — `var` in loops and blocks causes subtle leaks.** Every iteration of `for (var i = 0; ...)` shares one single `i` ([topic 15](#15-execution-and-closures)).

> **Warning**
>
> Never omit `const` or `let` before a variable name. In non-strict scripts, `total = 10` silently creates a global property on `globalThis`.

Go deeper: [Variables, Scope & the Temporal Dead Zone](javascript-course.html#3-variables-and-scope) in the full course.

### Questions

1. Why does this code throw a `ReferenceError` even though `tax` is declared in the outer scope?

```text
const tax = 10;
function calc() {
  console.log(tax);
  const tax = 20;
}
```

#### 1. Inner `const` Shadows Outer `tax` and Enters TDZ **Block TDZ**

The inner `const tax = 20` is hoisted to the top of `calc()`, shadowing the outer `tax`. Because it is uninitialised until line 4, reading it on line 3 hits the TDZ.

```javascript
const tax = 10;
function calc() {
  try {
    return eval("console.log(tax); const tax = 20;");
  } catch (err) {
    console.log(err.name); // ReferenceError
  }
}
calc();
```

---

<a id="4-operators-and-equality"></a>

## 4. Operators, Truthiness & Equality (`===` vs `==`)

### Theory

- **Always prefer** `===` and `!==` <!-- great -->
- **Nullish fallback** `??` <!-- great -->
- **Safe access** `?.` <!-- good -->

JavaScript automatically converts types during loose comparisons and boolean checks. Knowing the exact **8 falsy values** and preferring `===`, `??`, and `?.` eliminates an entire class of silent bugs.

1. **The exact 8 falsy values**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN`. Everything else is truthy — including `"0"`, `"false"`, `[]`, and `{}`.
2. **`===` (strict) vs `==` (loose) vs `Object.is`**: `===` compares type and value with no coercion (`"5" === 5` is `false`). `==` coerces operands (`"" == 0` is `true`, `null == undefined` is `true`). `Object.is(a, b)` matches `===` except `Object.is(NaN, NaN)` is `true` and `Object.is(+0, -0)` is `false`.
3. **Nullish coalescing (`??`) vs logical OR (`||`)**: `a || b` falls back on *any* falsy value (breaking `0` or `""`), while `a ?? b` falls back **only** when `a` is `null` or `undefined`.
4. **Optional chaining (`?.`)**: `order?.customer?.name` short-circuits to `undefined` instead of throwing a `TypeError` when an intermediate property is `null` or `undefined`.

> **Diagram:** `js-equality-nullish` — `||` vs `??` on Bookshop Stock & Prices. Shows how `0 || 10` wrongly replaces zero stock with `10`, while `0 ?? 10` preserves `0`.

> **Analogy** 🎬
>
> **Picture it — checking an empty shelf vs a missing shelf**
>
> `stock || 5` treats "0 books left" the same as "no data" and invents 5 books. `stock ?? 5` only uses the fallback when the field is genuinely missing (`null` or `undefined`).

> **Interactive animation:** `crash-04-operators`

#### Equality, Nullish Coalescing & Optional Chaining

```javascript
console.log(0 === false, 0 == false);      // false true
console.log(NaN === NaN, Object.is(NaN, NaN)); // false true

const stock = 0;
console.log(stock || 10); // 10 (bug: 0 is falsy!)
console.log(stock ?? 10); // 0  (correct: only null/undefined fall back)

const order = { id: 42, coupon: null };
console.log(order.coupon?.code ?? "NONE"); // NONE
```

- **Strength — `??` and `?.` make defensive code concise.** No nested `if (a && a.b && a.b.c)` pyramids.
- **Weakness — `==` has non-transitive coercion rules.** `[] == ![]` is `true`; avoid `==` except optionally `x == null` to test both `null` and `undefined`.

> **Warning**
>
> Because `[]` and `{}` are truthy, `if (cart.items)` is `true` even for an empty array `[]`. Always check `cart.items.length > 0`.

Go deeper: [Operators, Truthiness & the Two Equalities](javascript-course.html#4-operators-and-equality) in the full course.

### Questions

1. A book's `discount` can be `0` (explicitly no discount) or `undefined` (use default `500` cents). Why does `book.discount || 500` fail, and how do you fix it?

```text
getDiscount({ discount: 0 })         -> 0
getDiscount({ discount: undefined }) -> 500
getDiscount({})                      -> 500
```

#### 1. Replace `||` with Nullish Coalescing (`??`) **O(1)**

`||` treats `0` as falsy and overwrites an explicit zero discount with `500`. `??` falls back only for `null` and `undefined`.

```javascript
function getDiscount(book) {
  return book.discount ?? 500;
}

console.log(getDiscount({ discount: 0 }));         // 0
console.log(getDiscount({ discount: undefined })); // 500
console.log(getDiscount({}));                      // 500
```

---

<a id="5-strings-numbers-control-flow"></a>

## 5. Strings, Numbers, Template Literals & Control Flow

### Theory

- **Numbers** `64-bit IEEE-754 float` <!-- ok -->
- **Safe ints** `±(2^53 - 1)` <!-- good -->
- **Loop arrays** `for...of` <!-- great -->

JavaScript has one everyday `number` type (64-bit IEEE-754 floating point), immutable UTF-16 strings with template literals, and standard C-style control flow plus `for...of` for iterating values.

1. **Numbers & money**: `0.1 + 0.2 === 0.30000000000000004` in binary floating point. Store money as integer cents (`3200`) and format only for display. Use `Number.isNaN(x)` and `Number.isFinite(x)` (not global `isNaN`, which coerces strings).
2. **Strings & template literals**: backticks `` `Total: $${price}` `` support interpolation and multi-line strings. Key methods: `trim()`, `slice(start, end)`, `includes()`, `split()`, `replaceAll()`.
3. **Control flow**: `if / else`, ternary `cond ? a : b` for simple expressions, and `switch` (which uses `===` and needs `break` to prevent fall-through).
4. **Loops**: use `for...of` to iterate array/string/Map/Set **values**, classic `for (let i = 0; ...)` when you need the index, and `for...in` only for object keys (never arrays — it iterates string keys and inherited enumerable properties).

> **Diagram:** `js-loops-compare` — Choosing the Right Loop in JavaScript. Compares `for...of` (values of iterables), classic `for` (index control), and `for...in` (enumerable object keys) on a book array.

> **Analogy** 🎬
>
> **Picture it — `for...of` walks the books, `for...in` reads the shelf labels**
>
> `for...of` hands you each book in order. `for...in` hands you string property names (`"0"`, `"1"`, plus any custom properties tacked onto the array).

> **Interactive animation:** `crash-05-loops`

#### Formatting Prices and Looping Cleanly

```javascript
const prices = [1999, 2500, 1250];
let sum = 0;
for (const cents of prices) {
  sum += cents;
}
console.log(`Items: ${prices.length}, Total: $${(sum / 100).toFixed(2)}`);
// Items: 3, Total: $57.49

console.log(0.1 + 0.2 === 0.3);           // false
console.log(Number.isNaN(Number("abc"))); // true
console.log(Number.isNaN("abc"));         // false
```

- **Strength — `for...of` works uniformly across arrays, strings, Maps, Sets and generators.** Supports `break` and `continue` (unlike `.forEach()`).
- **Weakness — `forEach` cannot be broken out of early** and does not `await` async callbacks.

> **Warning**
>
> `parseInt("08")` is safe in modern JS (defaults to base 10), but always pass the radix `parseInt(str, 10)` or use `Number(str)` so `"12px"` becomes `NaN` instead of silently parsing `12`.

Go deeper: [Strings, Numbers & Template Literals](javascript-course.html#5-strings-and-numbers) in the full course.

### Questions

1. Sum all book prices in cents and stop early as soon as a budget is exceeded.

```text
prices = [1500, 2000, 1800, 900], budget = 4000
Should include 1500 + 2000 = 3500 and stop before 1800.
```

#### 1. `for...of` with Early `break` **O(N), S(1)**

`for...of` lets you `break` as soon as adding the next book would exceed the budget — something `.forEach()` cannot do.

```javascript
function fillBudget(prices, budget) {
  let total = 0;
  let count = 0;
  for (const price of prices) {
    if (total + price > budget) break;
    total += price;
    count++;
  }
  return { count, total };
}

console.log(fillBudget([1500, 2000, 1800, 900], 4000));
// { count: 2, total: 3500 }
```

---

<a id="unit-2"></a>

## Unit 2 — Data Structures, Functions & Errors

Every real JavaScript program models state with objects and arrays, transforms it with first-class functions, and guards against failures with structured exceptions.

---

<a id="6-objects-and-references"></a>

## 6. Objects, References & Property Access

### Theory

- **Lookup** `O(1) average` <!-- great -->
- **Keys** `Strings or Symbols` <!-- good -->
- **Copy** `Shallow ({...}) vs Deep (structuredClone)` <!-- ok -->

Objects are dynamic collections of `key: value` pairs stored on the heap. Variables hold **references** (memory pointers) to objects, so assigning `const b = a` shares the exact same object.

1. **Dot vs bracket access**: use `book.title` for fixed identifiers and `book[key]` when the key is dynamic, has spaces, or comes from a variable.
2. **Checking existence**: `"stock" in book` checks own + inherited properties; `Object.hasOwn(book, "stock")` (ES2022) checks **own** properties only — prefer it over `hasOwnProperty`.
3. **Iterating objects**: `Object.keys(obj)`, `Object.values(obj)`, and `Object.entries(obj)` return arrays of own enumerable entries; `Object.fromEntries(pairs)` turns `[key, val]` pairs back into an object.
4. **Shallow vs deep copy**: `{ ...book }` and `Object.assign({}, book)` copy only top-level properties — nested objects are still shared! Use `structuredClone(order)` for a true deep clone (works on nested objects, arrays, Dates, Maps, Sets, and circular references, though not functions).

> **Diagram:** `js-object-refs` — Shallow Copy vs `structuredClone`. Shows `{ ...order }` sharing the nested `items` array reference, while `structuredClone(order)` allocates an independent copy.

> **Analogy** 🎬
>
> **Picture it — photocopying the cover page vs the whole binder**
>
> `{ ...order }` photocopies only the top folder: any nested folders inside still point to the original tabs. `structuredClone(order)` photocopies every page inside every nested folder.

> **Interactive animation:** `crash-06-objects`

#### References, `Object.entries` & Safe Cloning

```javascript
const order = { id: 101, items: ["Clean Code"] };
const shallow = { ...order };
shallow.items.push("JS Guide");
console.log(order.items.length); // 2 (mutated original!)

const deep = structuredClone(order);
deep.items.push("Node Handbook");
console.log(order.items.length, deep.items.length); // 2 3

const prices = { js: 2500, ts: 3000 };
const doubled = Object.fromEntries(
  Object.entries(prices).map(([k, v]) => [k, v * 2])
);
console.log(doubled); // { js: 5000, ts: 6000 }
```

- **Strength — Instant structured data with literal syntax.** Shorthand `{ title, price }` and computed keys `{ [id]: book }` keep code compact.
- **Weakness — Accidental shared mutation.** Mutating a nested property on a shallow copy silently corrupts the original state.

> **Warning**
>
> `JSON.parse(JSON.stringify(obj))` is an older deep-copy hack that silently drops `undefined`, `Symbol`, functions, turns `Date` into strings, turns `NaN`/`Infinity` into `null`, and throws on circular references or `BigInt`. Prefer `structuredClone()`.

Go deeper: [Objects & References](javascript-course.html#7-objects-and-references) in the full course.

### Questions

1. Update a nested shipping city on an `order` without mutating the original `order` object.

```text
order = { id: 7, shipping: { city: "Pune", zip: "411001" } }
Return a new order with shipping.city = "Mumbai", leaving original unchanged.
```

#### 1. Copy Each Level Along the Updated Path **O(K), immutable**

Spread both the outer object and the nested `shipping` object so the original `order.shipping` stays untouched.

```javascript
const order = { id: 7, shipping: { city: "Pune", zip: "411001" } };
const updated = {
  ...order,
  shipping: { ...order.shipping, city: "Mumbai" },
};

console.log(order.shipping.city);   // Pune
console.log(updated.shipping.city); // Mumbai
```

---

<a id="7-arrays-and-methods"></a>

## 7. Arrays & Essential Array Methods

### Theory

- **Index / Push / Pop** `O(1)` <!-- great -->
- **Shift / Unshift / Splice** `O(N)` <!-- ok -->
- **Non-mutating sort** `toSorted()` <!-- great -->

Arrays are ordered, zero-indexed lists that can hold mixed types (though keeping elements the same shape is faster for engines — [topic 25](#25-engine-and-memory)). Master the functional transformation methods and know which methods mutate in place.

1. **Transform without mutating**:
   - `map(fn)` transforms every item (same length).
   - `filter(fn)` keeps items where `fn` is truthy.
   - `reduce(fn, init)` folds an array into one value (always pass an initial value!).
   - `find(fn)` / `findIndex(fn)` returns the first match; `some(fn)` / `every(fn)` return booleans.
   - `flatMap(fn)` maps and flattens one level in a single pass.
2. **Mutating vs copy-by-change (ES2023)**: `sort()`, `reverse()`, and `splice()` **mutate the original array**. Use `toSorted()`, `toReversed()`, `toSpliced()`, and `with(i, val)` to get a new array without touching the original.
3. **Numeric sort trap**: `[10, 2, 1].sort()` sorts **lexicographically as strings** (`[1, 10, 2]`). Always pass a comparator: `.toSorted((a, b) => a - b)`.
4. **Grouping (ES2024)**: `Object.groupBy(books, (b) => b.category)` groups items into a null-prototype object in one line.

> **Diagram:** `js-array-pipeline` — Functional Array Pipeline on the Bookshop. `books` → `filter(stock > 0)` → `toSorted(by price)` → `map(title)` → `reduce(total)`.

> **Analogy** 🎬
>
> **Picture it — a factory conveyor belt**
>
> `filter` removes out-of-stock books from the belt, `map` puts a price tag on each remaining book, and `reduce` packs them into one box with a total on the lid.

> **Interactive animation:** `crash-07-arrays`

#### Pipelines, Safe Sorting & `Object.groupBy`

```javascript
const books = [
  { title: "Clean Code", category: "eng", price: 3200 },
  { title: "Refactoring", category: "eng", price: 4100 },
  { title: "Dune", category: "scifi", price: 1400 },
];

const byPrice = books.toSorted((a, b) => a.price - b.price);
console.log(byPrice.map((b) => b.title));
// [ 'Dune', 'Clean Code', 'Refactoring' ]
console.log(books[0].title); // Clean Code (original untouched)

const grouped = Object.groupBy(books, (b) => b.category);
console.log(Object.keys(grouped), grouped.eng.length); // [ 'eng', 'scifi' ] 2
```

- **Strength — Declarative pipelines read like English.** Chaining `filter`, `map`, and `reduce` eliminates index boilerplate.
- **Weakness — `sort()` mutates and defaults to string order.** Forgetting `(a, b) => a - b` is one of the most common JS bugs.

> **Warning**
>
> Calling `reduce` on an empty array without an initial value throws `TypeError: Reduce of empty array with no initial value`. Always pass the second argument (e.g. `0`, `[]`, `{}`).

Go deeper: [Arrays & the Essential Array Methods](javascript-course.html#8-arrays-and-methods) in the full course.

### Questions

1. Compute total revenue in cents for `"paid"` orders only, returning `0` if none are paid.

```text
orders = [{ status: "paid", cents: 3200 }, { status: "pending", cents: 1500 }, { status: "paid", cents: 1800 }]
Expected: 5000
```

#### 1. `filter` + `reduce` with Initial Value `0` **O(N), S(N)**

Filter to paid orders first, then sum their `cents` starting from `0` so an empty result returns `0` safely.

```javascript
function paidRevenue(orders) {
  return orders
    .filter((o) => o.status === "paid")
    .reduce((sum, o) => sum + o.cents, 0);
}

const orders = [
  { status: "paid", cents: 3200 },
  { status: "pending", cents: 1500 },
  { status: "paid", cents: 1800 },
];
console.log(paidRevenue(orders)); // 5000
console.log(paidRevenue([]));     // 0
```

---

<a id="8-functions-and-arrows"></a>

## 8. Functions, Parameters, Destructuring & Arrow Functions

### Theory

- **First-class** `Functions are values` <!-- great -->
- **Arrow `this`** `Lexical (no own this)` <!-- good -->
- **Defaults** `Evaluated per call` <!-- great -->

Functions are first-class values in JavaScript: you can store them in variables, pass them as callbacks, and return them from other functions. Destructuring, default parameters, and rest/spread make function signatures clean and self-documenting.

1. **Three forms**:
   - **Declaration** `function add(a, b) {}`: hoisted completely (callable before its line).
   - **Expression** `const add = function(a, b) {}`: follows `const` TDZ rules.
   - **Arrow** `const add = (a, b) => a + b`: concise, implicit return for single expressions, **no own `this` or `arguments`**, cannot be called with `new`.
2. **Default parameters**: `function tax(cents, rate = 0.1)` triggers **only** when the argument is `undefined` (not `null` or `0`), and default expressions run fresh on every call — unlike Python's mutable default trap.
3. **Rest (`...args`) vs Spread (`...arr`)**: in parameter lists or destructuring, `...rest` **collects** remaining items into an array; in calls or literals, `...spread` **expands** an iterable or object.
4. **Destructuring**: unpack object properties by name (`const { title, price = 0 } = book`) or array items by position (`const [first, ...others] = books`), including directly in function parameters.

> **Diagram:** `js-fn-forms` — Function Declaration vs Arrow Function & Destructuring. Contrasts hoisting, `this` binding, and parameter unpacking side by side.

> **Analogy** 🎬
>
> **Picture it — named slots vs numbered seats**
>
> Passing an options object `{ title, discount = 0 }` with destructuring lets callers name arguments in any order and skip optional ones cleanly.

> **Interactive animation:** `crash-08-functions`

#### Destructuring, Defaults, Rest & Arrow Functions

```javascript
const formatLine = ({ title, price, qty = 1 }) =>
  `${title} x${qty} = $${((price * qty) / 100).toFixed(2)}`;

console.log(formatLine({ title: "Clean Code", price: 3200 }));
// Clean Code x1 = $32.00

const sumAll = (...nums) => nums.reduce((a, b) => a + b, 0);
const cartPrices = [3200, 1400, 2500];
console.log(sumAll(...cartPrices)); // 7100
```

- **Strength — Arrow functions eliminate `this` bugs in callbacks.** Passing `items.map((b) => this.format(b))` preserves the surrounding `this`.
- **Weakness — Returning an object literal from an arrow requires parentheses.** `() => ({ ok: true })` returns an object; `() => { ok: true }` is a block with a label and returns `undefined`!

> **Warning**
>
> Never use an arrow function as an object method (`{ total: () => this.price }`) or a constructor (`new Fn()`). Arrow functions inherit `this` from the outer scope, not the object ([topic 16](#16-this-binding)).

Go deeper: [Functions, Parameters & Arrow Functions](javascript-course.html#9-functions-and-arrows) in the full course.

### Questions

1. Write `applyPromo(book, { percent = 10, minPrice = 1000 } = {})` that returns a new book with discounted `price` if `book.price >= minPrice`, working even when the second argument is omitted.

```text
applyPromo({ title: "Dune", price: 2000 })              -> { title: "Dune", price: 1800 }
applyPromo({ title: "Zine", price: 500 }, { percent: 50 }) -> { title: "Zine", price: 500 }
```

#### 1. Destructure with an Empty Object Fallback (`= {}`) **O(1)**

Adding `= {}` after the destructured parameter prevents a `TypeError` when the caller omits the options object altogether.

```javascript
function applyPromo(book, { percent = 10, minPrice = 1000 } = {}) {
  const price = book.price >= minPrice
    ? Math.round(book.price * (1 - percent / 100))
    : book.price;
  return { ...book, price };
}

console.log(applyPromo({ title: "Dune", price: 2000 }));
// { title: 'Dune', price: 1800 }
console.log(applyPromo({ title: "Zine", price: 500 }, { percent: 50 }));
// { title: 'Zine', price: 500 }
```

---

<a id="9-errors-and-exceptions"></a>

## 9. Errors & Exception Handling

### Theory

- **Always throw** `Error` instances <!-- great -->
- **Wrap context** `{ cause: err }` <!-- great -->
- **Cross-realm check** `Error.isError` (ES2026) <!-- good -->

Exceptions separate normal control flow from failure handling. When something goes wrong, `throw` an `Error` (never a raw string) so the engine captures a stack trace, and catch it at the boundary that knows how to recover.

1. **Built-in error types**: `Error` (base), `TypeError` (wrong type, e.g. reading property of `null`), `ReferenceError` (undeclared or TDZ variable), `RangeError` (invalid length or stack overflow), `SyntaxError` (bad code or `JSON.parse`), and `AggregateError` (multiple errors, e.g. `Promise.any`).
2. **`try / catch / finally`**: code in `finally` **always** runs — whether `try` succeeds, throws, or `return`s — making it ideal for cleanup (releasing locks, hiding spinners).
3. **Custom errors & `cause` (ES2022)**: subclass `Error` for domain failures (`class OutOfStockError extends Error`) and chain underlying failures with `new Error("Checkout failed", { cause: err })` so the root stack trace is preserved.
4. **Checking caught values**: in JS, anything can be thrown (`throw "oops"`). Check `err instanceof Error` (or `Error.isError(err)` in ES2026, which also works across iframes/realms).

> **Diagram:** `js-error-flow` — `try / catch / finally` Stack Unwinding & Error Chaining. Traces a thrown `OutOfStockError` unwinding to `catch`, wrapping with `{ cause }`, and running `finally` cleanup.

> **Analogy** 🎬
>
> **Picture it — a fire escape staircase**
>
> Throwing an error exits the current room and drops straight down the call stack until it hits a `catch` floor. Every `finally` block on the way down still locks the door behind it.

> **Interactive animation:** `crash-09-errors`

#### Custom Error with `{ cause }` and `finally`

```javascript
class OutOfStockError extends Error {
  constructor(title, options) {
    super(`Out of stock: ${title}`, options);
    this.name = "OutOfStockError";
  }
}

function checkout(book) {
  try {
    if (book.stock <= 0) throw new OutOfStockError(book.title);
    return "ordered";
  } catch (err) {
    throw new Error("Order failed", { cause: err });
  } finally {
    // Cleanup always runs even when rethrowing
  }
}

try {
  checkout({ title: "JS Guide", stock: 0 });
} catch (err) {
  console.log(err.message, "<-", err.cause.name, err.cause.message);
  // Order failed <- OutOfStockError Out of stock: JS Guide
}
```

- **Strength — Preserves root cause and stack trace.** Error chaining (`{ cause }`) makes production logs immediately actionable.
- **Weakness — Swallowing errors (`catch {}`) hides bugs.** Only catch errors you can handle, log, or rethrow with context.

> **Warning**
>
> Never `return` inside a `finally` block — it silently overrides any `return` or `throw` from `try` or `catch`!

Go deeper: [Errors & Exception Handling](javascript-course.html#11-errors-and-exceptions) in the full course.

### Questions

1. Parse untrusted JSON safely, returning `{ ok: true, data }` on success or `{ ok: false, error }` on invalid JSON.

```text
safeParse('{"id":1}') -> { ok: true, data: { id: 1 } }
safeParse('{bad}')    -> { ok: false, error: 'SyntaxError' }
```

#### 1. Targeted `try / catch` Returning a Result Object **O(N)**

Wrap only the throwing call (`JSON.parse`) in `try` so unrelated bugs are not accidentally swallowed.

```javascript
function safeParse(raw) {
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.name : "Unknown" };
  }
}

console.log(safeParse('{"id":1}')); // { ok: true, data: { id: 1 } }
console.log(safeParse("{bad}"));    // { ok: false, error: 'SyntaxError' }
```

---

<a id="unit-3"></a>

## Unit 3 — Async Basics, Modules & the Browser

Real JavaScript apps talk to servers, split code across files, update web pages, and get debugged in DevTools. This unit finishes Basic by connecting the core language to the host runtime.

---

<a id="10-promises-and-async-basics"></a>

## 10. Promises & `async` / `await` Basics

### Theory

- **States** `pending → fulfilled | rejected` <!-- great -->
- **Settled** `Immutable once settled` <!-- good -->
- **Parallel** `Promise.all([...])` <!-- great -->

A **Promise** is a placeholder object for a future value from an asynchronous operation (like `fetch` or a timer). `async` / `await` is syntactic sugar over Promises that lets you write asynchronous code that reads top-to-bottom like synchronous code.

1. **Three states**: every Promise starts `pending` and settles **at most once** to either `fulfilled` (with a value) or `rejected` (with a reason). Once settled, its state never changes.
2. **`.then()` / `.catch()` / `.finally()`**: every `.then()` returns a **new** Promise, enabling flat chains instead of nested callback pyramids.
3. **`async` / `await`**: marking a function `async` makes it always return a Promise. `await expr` pauses **only that function** (never the thread!) until the Promise settles, then resumes with the value or throws the rejection inside `try / catch`.
4. **Sequential vs parallel**: two consecutive `await` calls wait one after the other (`t1 + t2`). When two operations are independent, start them together with `Promise.all([p1, p2])` (`max(t1, t2)`).

> **Diagram:** `js-promise-lifecycle` — Promise State Machine & Sequential vs Parallel `await`. Left: `pending` → `fulfilled` / `rejected` (immutable). Right: sequential `await` (`200ms + 200ms = 400ms`) vs `Promise.all` (`200ms`).

> **Analogy** 🎬
>
> **Picture it — a restaurant buzzer**
>
> Ordering a book or API call hands you a buzzer (a Promise). You keep doing other work while it is `pending`; when it buzzes (`fulfilled` or `rejected`), you pick up the result.

> **Interactive animation:** `crash-10-async`

#### Sequential vs Parallel `async` / `await`

```javascript
const fetchPrice = (id) => Promise.resolve(id * 1000);

async function loadCartTotal() {
  // Independent requests: run in parallel, not one by one
  const [p1, p2] = await Promise.all([fetchPrice(1), fetchPrice(2)]);
  return p1 + p2;
}

loadCartTotal().then((total) => console.log("Cart total:", total));
// Cart total: 3000
```

- **Strength — `try / catch` works uniformly for sync and async errors** inside an `async` function.
- **Weakness — Accidental sequential `await` in loops slows apps down.** Use `Promise.all(ids.map(fetchBook))` for independent work.

> **Warning**
>
> Always handle rejections (`.catch()` or `try / catch` around `await`). An unhandled Promise rejection crashes Node.js by default and logs an error in browsers.

Go deeper: [Promises & `async` / `await` Basics](javascript-course.html#12-promises-and-async-basics) in the full course.

### Questions

1. Fetch a book's price and stock concurrently, returning `{ price, inStock }`, and fall back to `{ price: 0, inStock: false }` if either fails.

```text
getPrice() -> Promise(3200), getStock() -> Promise(4)
Returns: { price: 3200, inStock: true }
```

#### 1. `Promise.all` Inside `try / catch` **max(t1, t2)**

Start both promises simultaneously with `Promise.all` so they overlap, and wrap the `await` in `try / catch` for a safe fallback.

```javascript
async function loadBookInfo(getPrice, getStock) {
  try {
    const [price, stock] = await Promise.all([getPrice(), getStock()]);
    return { price, inStock: stock > 0 };
  } catch {
    return { price: 0, inStock: false };
  }
}

loadBookInfo(() => Promise.resolve(3200), () => Promise.resolve(4))
  .then((info) => console.log(info));
// { price: 3200, inStock: true }
```

---

<a id="11-es-modules"></a>

## 11. ES Modules (`import` / `export`)

### Theory

- **Standard** `ESM (import / export)` <!-- great -->
- **Mode** `Strict mode by default` <!-- great -->
- **Bindings** `Live, read-only` <!-- good -->

**ES Modules (ESM)** are JavaScript's official, built-in module system in both browsers (`<script type="module">`) and Node.js (`"type": "module"` in `package.json` or `.mjs` files). Each file has its own top-level scope, avoiding global namespace collisions.

1. **Named vs default exports**: a module can have many named exports (`export function total() {}`, imported as `import { total } from "./cart.js"`) and at most one default export (`export default class Cart {}`, imported with any name `import Cart from "./cart.js"`).
2. **Static structure & tree-shaking**: top-level `import` / `export` statements are parsed before any code runs. Bundlers use this static dependency graph to remove unused exports (**tree-shaking**).
3. **Live read-only bindings**: an imported variable is a live view of the exporting module's variable (not a copy). If the exporter mutates it, importers see the new value, but importers cannot reassign it.
4. **Dynamic `import()` & top-level `await`**: use `const mod = await import("./heavy.js")` to lazy-load code on demand. Top-level `await` works inside ESM modules (blocking dependent modules until it settles).

> **Diagram:** `js-esm-graph` — ES Module Static Graph & Live Bindings. `app.js` imports `{ total }` from `cart.js` and `format` from `money.js`; static edges enable tree-shaking while unused `debugLog` is dropped.

> **Analogy** 🎬
>
> **Picture it — a glass window into another room**
>
> An ES module `import` does not photocopy a variable; it gives you a read-only window into the exporting module's binding. When the exporter updates the counter, you immediately see the new number through the window.

> **Interactive animation:** `crash-11-modules`

#### ESM Exports, Imports & Lazy Loading

```javascript
// cart.js (ESM: strict mode automatically, file-private scope)
export const TAX_RATE = 0.08;
export function withTax(cents) {
  return Math.round(cents * (1 + TAX_RATE));
}

// app.js (simulated inline usage)
console.log(withTax(3200)); // 3456
```

- **Strength — Works natively in browsers and Node.js** with static analysis, strict mode, and async loading.
- **Weakness — ESM vs CommonJS friction in legacy Node packages.** In Node ESM, relative imports require file extensions (`./cart.js`), and `__dirname` is replaced by `import.meta.dirname` (Node 20.11+).

> **Tip**
>
> Prefer **named exports** over default exports: they keep names consistent across files, improve IDE auto-imports, and make refactoring safer.

Go deeper: [Modules (`import` / `export`)](javascript-course.html#13-modules-basics) in the full course.

### Questions

1. When should you use static `import` vs dynamic `import()`?

```text
Case A: Core helper `formatPrice` needed on every page load.
Case B: Heavy PDF invoice exporter only clicked by 2% of users.
```

#### 1. Static for Core Code, Dynamic `import()` for Lazy Features **Smaller initial bundle**

Use static `import { formatPrice } from "./money.js"` for Case A so bundlers can analyse and tree-shake it. Use `const { exportPdf } = await import("./pdf.js")` inside the click handler for Case B so 98% of users never download the PDF library.

```javascript
// Demonstrating dynamic import() returning a Promise for an on-demand module
async function loadFormatter(useUpper) {
  const fn = useUpper ? (s) => s.toUpperCase() : (s) => s;
  return fn("invoice #42");
}

loadFormatter(true).then((out) => console.log(out));
// INVOICE #42
```

---

<a id="12-dom-and-events"></a>

## 12. The DOM & Browser Events

### Theory

- **Safe text** `el.textContent` <!-- great -->
- **Event flow** `Capture → Target → Bubble` <!-- good -->
- **Scaling listeners** `Event delegation` <!-- great -->

In the browser, HTML is parsed into a live tree of nodes called the **DOM (Document Object Model)**. JavaScript reads and updates this tree and reacts to user interactions through the event system.

1. **Selecting & updating**: use `document.querySelector(".book")` (first match) and `querySelectorAll(".book")` (static `NodeList`). Always use `el.textContent = userText` (safe, escapes HTML) instead of `el.innerHTML` (executes injected HTML/scripts — XSS risk, [topic 29](#29-security-and-performance)).
2. **Event propagation (3 phases)**: when a user clicks a button inside a `<ul>`, the event travels **down** from `window` to the button (**capture**), fires on the button (**target**), and travels **back up** to `window` (**bubble**).
3. **Event delegation**: instead of attaching 1,000 click listeners to 1,000 book rows, attach **one** listener on the parent `<ul>` and inspect `e.target.closest("button[data-id]")`. It uses less memory and works automatically for newly added rows.
4. **`preventDefault()` vs `stopPropagation()`**: `preventDefault()` cancels the browser's default action (e.g. form reload); `stopPropagation()` stops the event from bubbling further up the tree.

> **Diagram:** `js-dom-bubbling` — DOM Event Propagation & Delegation. Shows a click on `<button data-id="3">` travelling Capture (`document → ul → li → button`) then Bubbling (`button → li → ul`), caught by one delegated listener on `ul`.

> **Analogy** 🎬
>
> **Picture it — one receptionist for the whole building**
>
> Event delegation puts one receptionist at the lobby (`<ul>`) instead of one guard outside every office door (`<li>`). When a request bubbles down to the lobby, the receptionist reads the badge (`e.target.closest(...)`) and handles it.

> **Interactive animation:** `crash-12-dom-events`

#### Event Delegation Pattern (Browser Pattern + Runnable Simulation)

```javascript
// Browser pattern:
// list.addEventListener("click", (e) => {
//   const btn = e.target.closest("button[data-id]");
//   if (!btn) return;
//   addToCart(Number(btn.dataset.id));
// });

// Pure JS simulation of delegated dispatch
function handleListClick(target) {
  let node = target;
  while (node) {
    if (node.tag === "BUTTON" && node.dataset?.id) {
      return `Added book #${node.dataset.id}`;
    }
    node = node.parent;
  }
  return "ignored";
}

const span = { tag: "SPAN", parent: { tag: "BUTTON", dataset: { id: "3" }, parent: null } };
console.log(handleListClick(span)); // Added book #3
```

- **Strength — One delegated listener handles dynamic lists** with O(1) memory and zero re-binding after DOM updates.
- **Weakness — Some events do not bubble** (e.g. `focus`, `blur`, `scroll`). Use `focusin`/`focusout` or `{ capture: true }` when delegating them.

> **Warning**
>
> Always clean up listeners attached to long-lived objects (`window`, `document`) using `{ signal: controller.signal }` or `removeEventListener`, or they will leak memory ([topic 25](#25-engine-and-memory)).

Go deeper: [The Browser — DOM & Events Basics](javascript-course.html#14-dom-and-events-basics) in the full course.

### Questions

1. A user clicks an icon `<span>` inside `<button data-action="buy"><span>Buy</span></button>`. Why does checking `e.target.dataset.action` fail, and how do you fix it?

```text
e.target is the inner <span>, whose dataset.action is undefined.
```

#### 1. Use `e.target.closest("button[data-action]")` **Handles nested children**

`e.target` is the deepest clicked element (`<span>`), not necessarily the button. `.closest(selector)` walks up from `e.target` to find the enclosing button cleanly.

```javascript
function findAction(node) {
  while (node) {
    if (node.action) return node.action;
    node = node.parent;
  }
  return null;
}

const btn = { tag: "BUTTON", action: "buy", parent: null };
const iconSpan = { tag: "SPAN", parent: btn };
console.log(findAction(iconSpan)); // buy
```

---

<a id="13-fetch-and-json"></a>

## 13. Fetching Data with `fetch` & JSON

### Theory

- **Two-step flow** `await fetch()` → `await res.json()` <!-- good -->
- **Gotcha** `404 / 500 do NOT reject` <!-- bad -->
- **Timeouts** `AbortSignal.timeout(ms)` <!-- great -->

`fetch()` is the standard promise-based HTTP client built into both browsers and Node.js (v18+). It works in **two steps**: first the headers arrive (`Response`), then you read the body (`res.json()` or `res.text()`).

1. **Always check `res.ok`**: `fetch()` only rejects on **network failures** (DNS error, offline, aborted). HTTP error statuses like `404 Not Found` or `500 Internal Server Error` **resolve** with `res.ok === false`!
2. **Sending JSON**: pass `method: "POST"`, `headers: { "Content-Type": "application/json" }`, and `body: JSON.stringify(payload)`.
3. **Timeouts & cancellation**: pass `signal: AbortSignal.timeout(5000)` (or an `AbortController`'s `signal`) so slow servers do not hang your UI or Node worker forever.
4. **JSON limits**: JSON supports objects, arrays, strings, finite numbers, booleans, and `null`. It drops `undefined`/functions, converts `Date` to ISO strings, and throws on `BigInt` or circular references.

> **Diagram:** `js-fetch-flow` — The Two-Step `fetch()` Pipeline & `res.ok` Gate. Request (+ `AbortSignal`) → Network → `Response` headers → `res.ok?` (false → throw HTTP error; true → `await res.json()` → parsed data).

> **Analogy** 🎬
>
> **Picture it — checking the envelope before opening the box**
>
> The first `await fetch(url)` hands you the envelope with the status stamp (`res.status`, `res.ok`). Always check the stamp before calling `await res.json()` to unpack the contents.

> **Interactive animation:** `crash-13-fetch`

#### Safe `fetchJson` Helper (Tested with Mock Response)

```javascript
async function fetchJson(fetchImpl, url, ms = 5000) {
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(ms) });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

// Simulated 200 OK and 404 Not Found responses
const okFetch = async () => ({ ok: true, status: 200, json: async () => ({ title: "Dune" }) });
const errFetch = async () => ({ ok: false, status: 404, json: async () => ({}) });

fetchJson(okFetch, "/api/books/1").then((b) => console.log(b));
fetchJson(errFetch, "/api/books/99").catch((e) => console.log(e.message));
// HTTP 404 for /api/books/99
// { title: 'Dune' }
```

- **Strength — One standard API across browsers, Node.js, Deno, Bun and Edge workers.**
- **Weakness — Forgetting `res.ok` silently tries to parse HTML error pages as JSON**, throwing a confusing `SyntaxError: Unexpected token '<'`.

> **Warning**
>
> In browsers, cross-origin requests are governed by **CORS** (the server must send `Access-Control-Allow-Origin`). `fetch()` also omits cookies on cross-origin requests unless you pass `credentials: "include"`.

Go deeper: [Fetching Data with `fetch` & JSON](javascript-course.html#15-fetch-and-json) in the full course.

### Questions

1. Why does `fetch("/api/missing").then(r => r.json()).catch(handleErr)` often report a `SyntaxError` instead of an HTTP 404 error?

```text
Server returns 404 with an HTML body "<html>Not Found</html>".
```

#### 1. `fetch()` Resolves on 404, Then `res.json()` Fails to Parse HTML **Check `res.ok` first**

Because HTTP 404 does not reject `fetch()`, execution continues to `r.json()`, which tries to parse `<html>...` as JSON and throws a `SyntaxError`. Always check `if (!r.ok) throw new Error(...)` before reading the body.

```javascript
async function parseResponse(res) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

parseResponse({ ok: false, status: 404, json: () => JSON.parse("<html>") })
  .catch((err) => console.log(err.message));
// HTTP 404
```

---

<a id="14-debugging-essentials"></a>

## 14. Debugging, Console & DevTools Essentials

### Theory

- **Pause live** `debugger;` / Breakpoints <!-- great -->
- **Structured logs** `console.table()` <!-- good -->
- **Stack trace** `Read top-down` <!-- great -->

Fast debugging separates productive engineers from people who guess for hours. Read stack traces systematically, use structured console helpers, and reach for breakpoints instead of scattering dozens of `console.log` statements.

1. **Reading a stack trace**: read the **error type and message** first (`TypeError: Cannot read properties of undefined (reading 'price')`), then the **top frame** in your own source file (file name, line, column) to find the exact expression that evaluated to `undefined`.
2. **Beyond `console.log`**:
   - `console.table(books)` prints arrays of objects as readable rows.
   - `console.time("search")` / `console.timeEnd("search")` measures quick timings.
   - `console.assert(cond, msg)` logs only when an invariant fails.
   - `console.log({ book, qty })` wraps values in an object so labels print automatically.
3. **Breakpoints beat logs**: clicking a line number in DevTools (or VS Code / `node --inspect`) pauses execution with full access to local scope, the call stack, watch expressions, and conditional breakpoints (`price > 3000`).
4. **Live-object log trap**: in browser DevTools, `console.log(obj)` shows a live reference when you expand it later — by the time you click it, `obj` may have already mutated! Log a snapshot (`structuredClone(obj)` or `JSON.stringify(obj)`) when tracing mutations.

> **Diagram:** `js-debug-workflow` — 4-Step JavaScript Debugging Loop. Reproduce → Read Top Frame & Error Type → Inspect State (Breakpoint / Snapshot) → Fix & Add Regression Test.

> **Analogy** 🎬
>
> **Picture it — a freeze-frame camera vs squinting at a blur**
>
> `console.log(obj)` is like taking a photo of a moving car that updates itself after the car drives away. A breakpoint freezes the entire scene so you can walk around and inspect every variable.

> **Interactive animation:** `crash-14-debugging`

#### Guarding Invariants & Snapshot Logging

```javascript
const cart = [{ title: "Dune", price: 1400 }];
// Snapshot before mutation so logs reflect the exact moment
console.log("Before:", JSON.stringify(cart));
// Before: [{"title":"Dune","price":1400}]

cart.push({ title: "Clean Code", price: 3200 });
console.assert(cart.length === 2, "Expected 2 items in cart");
console.log("After count:", cart.length);
// After count: 2
```

- **Strength — Built-in DevTools and `node --inspect` require zero third-party setup.**
- **Weakness — Logging mutable objects without snapshotting misleads you** in browser consoles.

> **Tip**
>
> In Chrome DevTools, enable **Pause on uncaught exceptions** (and temporarily **Pause on caught exceptions**) to stop at the exact line an error is thrown before the stack unwinds.

Go deeper: [Tooling, Testing & Debugging](javascript-course.html#45-tooling-testing-debugging) in the full course.

### Questions

1. You log `console.log(cart)` right before `cart.items.push(book)`, yet when you expand `cart` in Chrome DevTools it already contains `book`. Why?

```text
const cart = { items: [] };
console.log(cart); // DevTools preview shows items: [], but expanding shows 1 item!
cart.items.push("Clean Code");
```

#### 1. DevTools Evaluates Expanded Objects Lazily Against Live Memory **Snapshot to inspect**

The console stores a reference to `cart`, not a copy. Expanding it reads `cart`'s current properties *after* `push` ran. Log `structuredClone(cart)` or `JSON.stringify(cart)` — or pause with a breakpoint — to see the value at that exact moment.

```javascript
const cart = { items: [] };
const snap = structuredClone(cart);
cart.items.push("Clean Code");
console.log(snap.items.length, cart.items.length); // 0 1
```

---

<a id="advanced"></a>

## Advanced

Under the hood and at production scale: closures, `this`, prototypes, modern collections, generators, `Proxy`, the event loop, async concurrency, workers, V8 internals, garbage collection, Node.js, testing, security and performance.

<a id="unit-4"></a>

## Unit 4 — Execution, Scope, `this` & Objects Inside

Now we open the hood of the engine from [topic 1](#1-javascript-in-one-picture): how execution contexts stack up, how closures keep variables alive, how `this` is bound at call time, and how prototypes, classes, collections, iterators and proxies power JavaScript's object model.

---

<a id="15-execution-and-closures"></a>

## 15. Execution Contexts, Call Stack & Closures

### Theory

- **Scope model** `Lexical (author-time)` <!-- great -->
- **Closure** `Function + outer Environment Record` <!-- great -->
- **Stack overflow** `RangeError: Maximum call stack size exceeded` <!-- bad -->

Every function call pushes an **execution context** onto the **call stack** (with its own lexical environment record and `this` binding) and pops it on return. A **closure** happens when an inner function remembers and accesses variables from its outer lexical scope even after the outer function has returned.

1. **Two phases per execution context**: **creation** (allocates bindings, hoists function declarations, puts `let`/`const` in TDZ) and **execution** (runs statements line by line).
2. **Lexical scope**: a function's outer scope is fixed where it is **written** in the source code, never where it is called.
3. **How closures work**: if an inner function references an outer variable, the engine keeps that outer environment record alive on the heap instead of discarding it when the outer frame pops.
4. **Where closures shine**: private state (encapsulation without classes), function factories (`makeDiscount(0.15)`), memoization caches, and event/async callbacks.

> **Diagram:** `js-closure-env` — Call Stack Pop vs Heap Closure Environment. `makeCounter()` pops off the Call Stack, but `inc` keeps a `[[Environment]]` pointer to `{ count: 1 }` on the Heap.

> **Analogy** 🎬
>
> **Picture it — a backpack carried out of the room**
>
> When `makeCounter()` finishes, its stack frame is torn down, but the returned `inc` function walks out wearing a backpack containing live references to the outer variables it uses.

> **Interactive animation:** `crash-15-closures`

#### Private State & Classic Loop Closure Trap

```javascript
function makeOrderSeq(start = 100) {
  let nextId = start; // private: unreachable from outside
  return () => ++nextId;
}

const nextOrder = makeOrderSeq(100);
console.log(nextOrder(), nextOrder()); // 101 102

// Classic trap: var shares 1 binding across iterations; let creates 1 per iteration
const fnsVar = [];
for (var i = 0; i < 3; i++) fnsVar.push(() => i);
const fnsLet = [];
for (let j = 0; j < 3; j++) fnsLet.push(() => j);

console.log(fnsVar.map((f) => f())); // [ 3, 3, 3 ]
console.log(fnsLet.map((f) => f())); // [ 0, 1, 2 ]
```

- **Strength — True data privacy and clean partial application** with zero class boilerplate.
- **Weakness — Unintended memory retention.** A long-lived closure can accidentally keep a large outer object alive in memory ([topic 25](#25-engine-and-memory)).

> **Warning**
>
> Closures capture **live bindings (references)**, not snapshots of values. That is why `for (var i = 0; i < 3; i++)` logs `3, 3, 3` — all three callbacks share the same `i`.

Go deeper: [Scope Chain & Closures In Depth](javascript-course.html#19-scope-chain-and-closures) in the full course.

### Questions

1. Write `memoize(fn)` using a closure and `Map` so repeated calls with the same single argument return the cached result.

```text
const slowTax = memoize((cents) => Math.round(cents * 0.08));
slowTax(3200) -> 256 (computed)
slowTax(3200) -> 256 (cache hit)
```

#### 1. Close Over a Private `Map` Cache **O(1) hit**

`cache` lives inside `memoize`'s lexical environment — hidden from callers yet preserved across every call to the returned wrapper.

```javascript
function memoize(fn) {
  const cache = new Map();
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg);
    const val = fn(arg);
    cache.set(arg, val);
    return val;
  };
}

let calls = 0;
const calcTax = memoize((cents) => {
  calls++;
  return Math.round(cents * 0.08);
});

console.log(calcTax(3200), calcTax(3200), "calls:", calls);
// 256 256 calls: 1
```

---

<a id="16-this-binding"></a>

## 16. `this` — The Four Binding Rules

### Theory

- **Regular fn** `Determined at call site` <!-- ok -->
- **Arrow fn** `Lexical (enclosing scope)` <!-- great -->
- **Priority** `new > explicit > implicit > default` <!-- great -->

For a regular `function`, `this` is **not** fixed when the function is written — it is determined by **how the function is called**. Four rules in strict priority order explain every single case.

1. **`new` binding (highest)**: `new Book("Dune")` creates a brand-new object and binds `this` to it.
2. **Explicit binding**: `fn.call(obj, a, b)`, `fn.apply(obj, [a, b])`, or `const bound = fn.bind(obj)` forces `this` to be `obj`. (`bind` returns a permanently bound new function.)
3. **Implicit binding**: `cart.total()` binds `this` to the object directly to the left of the dot (`cart`). Detaching the method (`const fn = cart.total; fn()`) **loses** `this`!
4. **Default binding (lowest)**: a plain `fn()` call sets `this` to `undefined` in strict mode (and ESM), or `globalThis` in sloppy mode.
5. **Arrow functions bypass all four rules**: an arrow function has no `this` of its own; it captures `this` lexically from the enclosing scope and cannot be rebound with `call`, `apply`, or `bind`.

> **Diagram:** `js-this-rules` — Decision Tree for `this` in JavaScript. Arrow function? → Lexical `this`. Else: `new`? → new instance; `call/apply/bind`? → explicit arg; `obj.fn()`? → `obj`; else → `undefined` (strict).

> **Analogy** 🎬
>
> **Picture it — "who is calling me right now?"**
>
> For a regular function, `this` is the caller ID on the phone (`cart.total()` shows `cart`; detaching `const f = cart.total; f()` hides the caller ID and turns `this` into `undefined`). An arrow function ignores caller ID and always uses its parent's name.

> **Interactive animation:** `crash-16-this`

#### Losing `this` in a Callback & Fixing It

```javascript
"use strict";
const cart = {
  prefix: "USD",
  format(cents) {
    return `${this.prefix} ${(cents / 100).toFixed(2)}`;
  },
};

console.log(cart.format(3200)); // USD 32.00

// Detached method loses implicit `this`
const detached = cart.format;
try {
  detached(3200);
} catch (err) {
  console.log(err.name); // TypeError
}

// Fix 1: bind; Fix 2: wrap in an arrow function
const bound = cart.format.bind(cart);
console.log([1400, 2500].map(bound)); // [ 'USD 14.00', 'USD 25.00' ]
```

- **Strength — Explicit `call` / `apply` / `bind` lets methods be borrowed across objects.**
- **Weakness — Passing `obj.method` directly to `setTimeout` or `addEventListener` silently detaches `this`.**

> **Warning**
>
> `boundFn.call(otherObj)` will **not** override an earlier `.bind(cart)` — once bound, `this` stays locked (except when called with `new`).

Go deeper: [`this` — The Four Binding Rules](javascript-course.html#20-this-binding) in the full course.

### Questions

1. Fix a timer callback inside a `BookCart` method where `this.count` logs `undefined`.

```text
const cart = {
  count: 3,
  logLater() {
    setTimeout(function () { console.log(this.count); }, 0); // bug!
  }
};
```

#### 1. Use an Arrow Callback to Inherit `logLater`'s `this` **Lexical `this`**

A regular `function ()` inside `setTimeout` gets default binding (`undefined` in strict mode). Switching to an arrow function `() => this.count` captures `cart` from `logLater`.

```javascript
const cart = {
  count: 3,
  getDeferredCount() {
    const reader = () => this.count;
    return reader();
  },
};

console.log(cart.getDeferredCount()); // 3
```

---

<a id="17-prototypes-and-classes"></a>

## 17. Prototypes, the Prototype Chain & Classes

### Theory

- **Inheritance** `Delegation via [[Prototype]]` <!-- great -->
- **Private fields** `#field` (enforced by engine) <!-- great -->
- **Null-proto dict** `Object.create(null)` <!-- good -->

JavaScript does not copy methods onto every instance like classical languages. Instead, every object has an internal **`[[Prototype]]`** link to another object. When you read `book.toString()`, the engine walks up the **prototype chain** until it finds the property or hits `null`.

1. **Prototype chain lookup**: `myBook` → `Book.prototype` → `Object.prototype` → `null`. Methods live once on `Book.prototype` and are shared by all instances, saving memory.
2. **`class` syntax (ES2015+)**: `class` is clean, strict-mode syntax over prototypes: methods go on `ClassName.prototype`, `static` methods go on the constructor itself, and `extends` / `super` wire up the prototype chain.
3. **True private fields (`#`)**: `#stock` is enforced at the language level — inaccessible outside the class body (not even via `Object.keys` or `Proxy`).
4. **Property descriptors**: every property has attributes (`value`, `writable`, `enumerable`, `configurable`, or `get`/`set`). `Object.freeze(obj)` makes all own properties non-writable and non-configurable (shallow!).

> **Diagram:** `js-prototype-chain` — The Prototype Chain Behind `class EBook extends Book`. `ebook` (own: `title`, `#price`) → `EBook.prototype` (`download()`) → `Book.prototype` (`label()`) → `Object.prototype` (`toString()`) → `null`.

> **Analogy** 🎬
>
> **Picture it — a fallback chain of reference desks**
>
> Asking `ebook.label()` checks the instance desk first. Not there? Follow the arrow to `EBook.prototype`, then `Book.prototype` (found!), stopping at `null` if no desk has it.

> **Interactive animation:** `crash-17-prototypes`

#### Classes, Inheritance & True Private Fields

```javascript
class Book {
  #price;
  constructor(title, price) {
    this.title = title;
    this.#price = price;
  }
  get price() {
    return this.#price;
  }
  label() {
    return `${this.title} ($${(this.#price / 100).toFixed(2)})`;
  }
}

class EBook extends Book {
  constructor(title, price, format) {
    super(title, price);
    this.format = format;
  }
  label() {
    return `${super.label()} [${this.format}]`;
  }
}

const eb = new EBook("Clean Code", 3200, "EPUB");
console.log(eb.label());                              // Clean Code ($32.00) [EPUB]
console.log(eb instanceof Book, Object.keys(eb));     // true [ 'title', 'format' ]
```

- **Strength — One shared prototype per class** keeps instance memory tiny and plays well with engine Hidden Classes ([topic 25](#25-engine-and-memory)).
- **Weakness — Mutating `Object.prototype` or `Array.prototype` pollutes every object in the program** and breaks `for...in` loops. Never modify built-in prototypes.

> **Warning**
>
> `Object.freeze(order)` is **shallow**: nested objects like `order.items` can still be mutated unless frozen recursively.

Go deeper: [Prototypes & the Prototype Chain](javascript-course.html#23-prototypes-and-chain) and [Classes, Inheritance & Private Fields](javascript-course.html#24-classes-and-private-fields) in the full course.

### Questions

1. Why is `Object.create(null)` safer than `{}` when storing arbitrary user-supplied keys (like tag counts)?

```text
User passes key "__proto__" or "toString".
```

#### 1. Zero Prototype Means Zero Inherited Key Collisions **No `Object.prototype`**

`{}` inherits `toString`, `constructor`, and `__proto__` from `Object.prototype`, so `"toString" in counts` is `true` even on an empty object. `Object.create(null)` has `[[Prototype]] === null` — or even better, use a `Map` ([topic 18](#18-collections-and-symbols)).

```javascript
const plain = {};
const dict = Object.create(null);

console.log("toString" in plain); // true
console.log("toString" in dict);  // false
```

---

<a id="18-collections-and-symbols"></a>

## 18. `Map`, `Set`, `WeakMap`, `WeakSet` & Symbols

### Theory

- **`Map` / `Set` lookup** `O(1) average` <!-- great -->
- **Order** `Insertion order preserved` <!-- great -->
- **Weak keys** `Objects only (GC-friendly)` <!-- good -->

Plain objects are great for fixed-shape records, but for dynamic key-value dictionaries, unique value sets, or leak-free object metadata, JavaScript's built-in keyed collections (`Map`, `Set`, `WeakMap`, `WeakSet`) and `Symbol` are the right tools.

1. **`Map` vs plain object**: `Map` accepts **any** key type (objects, numbers, functions), has O(1) `.size`, preserves insertion order, has no prototype key collisions, and is optimised for frequent additions/deletions. (ES2026 also adds `map.getOrInsert(key, defaultVal)`.)
2. **`Set` & ES2025 Set methods**: stores unique values (using SameValueZero, so `NaN` equals `NaN`). Modern JS includes built-in `union()`, `intersection()`, `difference()`, `symmetricDifference()`, `isSubsetOf()`, and `isDisjointFrom()`.
3. **`WeakMap` & `WeakSet`**: keys must be objects (or non-registered Symbols) and are held **weakly** — if nothing else references the key object, garbage collection frees both key and value automatically. Ideal for attaching private metadata or caches to DOM nodes without leaking memory. (Not iterable, no `.size`.)
4. **`Symbol` & well-known symbols**: `Symbol("tag")` creates a guaranteed-unique property key that never collides with string keys. Well-known symbols (`Symbol.iterator`, `Symbol.toStringTag`) hook custom objects into built-in language protocols.

> **Diagram:** `js-collections-map` — Choosing Between Object, `Map`, `Set`, and `WeakMap`. Decision guide mapping data shape (fixed record, dynamic keys, unique items, GC-safe object metadata) to the right collection.

> **Analogy** 🎬
>
> **Picture it — sticky tags that vanish with the book**
>
> A `WeakMap` is like writing notes on a sticky tag attached to a book: the moment the book leaves the library (becomes unreachable), the tag disappears with it — no manual cleanup needed.

> **Interactive animation:** `crash-18-collections`

#### `Map`, ES2025 `Set` Operations & `WeakMap`

```javascript
const stock = new Map([["Clean Code", 4], ["Dune", 2]]);
stock.set("Refactoring", 1);
console.log(stock.size, stock.get("Dune")); // 3 2

const userTags = new Set(["js", "node", "sql"]);
const bookTags = new Set(["js", "web", "sql"]);
console.log([...userTags.intersection(bookTags)]); // [ 'js', 'sql' ]
console.log([...userTags.difference(bookTags)]);   // [ 'node' ]

const meta = new WeakMap();
let bookObj = { title: "Dune" };
meta.set(bookObj, { views: 12 });
console.log(meta.get(bookObj).views); // 12
```

- **Strength — `Map` and `Set` avoid prototype pollution and coercion bugs** (`"1"` and `1` stay distinct keys in a `Map`).
- **Weakness — `Map` and `Set` do not serialise directly with `JSON.stringify()`** — convert with `[...set]` or `Object.fromEntries(map)` first.

> **Tip**
>
> Use `{}` for fixed-shape records and JSON payloads; use `Map` whenever keys are dynamic, non-strings, or frequently added and deleted.

Go deeper: [`Map`, `Set`, `WeakMap` & `WeakSet`](javascript-course.html#27-map-set-weak-collections) in the full course.

### Questions

1. Find all unique book tags shared by two customers in O(N + M) time.

```text
a = ["js", "css", "node", "js"]
b = ["node", "rust", "js"]
Expected: ["js", "node"]
```

#### 1. `Set` + Built-In `intersection()` **O(N + M), S(N + M)**

Convert both lists to `Set`s to deduplicate in O(N + M), then call `.intersection()` (ES2025).

```javascript
function sharedTags(a, b) {
  return [...new Set(a).intersection(new Set(b))];
}

console.log(sharedTags(["js", "css", "node", "js"], ["node", "rust", "js"]));
// [ 'js', 'node' ]
```

---

<a id="19-iterators-and-generators"></a>

## 19. Iterators, Generators & Lazy Pipelines

### Theory

- **Protocol** `[Symbol.iterator]() → { next() }` <!-- great -->
- **Memory** `O(1) lazy evaluation` <!-- great -->
- **ES2025 Helpers** `Iterator.from().filter().take()` <!-- great -->

JavaScript's **iteration protocol** is what makes `for...of`, spread (`...`), and destructuring work on arrays, strings, `Map`, `Set`, and your own custom data structures. **Generators** (`function*`) let you write lazy iterators that pause on `yield` and compute items on demand.

1. **Iterable vs Iterator**: an **iterable** has `[Symbol.iterator]()` returning an **iterator** — an object with `.next()` returning `{ value, done }`.
2. **Generators (`function*`)**: calling a generator does not run its body yet; it returns a paused iterator. Each `.next()` runs until the next `yield`, saving all local variables automatically. Ideal for infinite sequences, paginated APIs, and tree traversals.
3. **ES2025 Iterator Helpers**: `Iterator.from(iterable)` exposes lazy `.map()`, `.filter()`, `.take(n)`, `.drop(n)`, and `.toArray()` — unlike array methods, they allocate **zero** intermediate arrays and stop immediately after `take(n)`.
4. **Async iteration**: `async function*` + `for await (const chunk of stream)` consumes asynchronous streams (paginated APIs, Node file streams, `fetch` bodies) one chunk at a time.

> **Diagram:** `js-generator-lazy` — Eager Array Chain vs Lazy Generator + Iterator Helpers. Array `.filter().map().slice(0, 2)` processes all 1,000 books and allocates 2 intermediate arrays; `Iterator.from(books).filter().map().take(2)` stops after 2 matches with O(1) extra space.

> **Analogy** 🎬
>
> **Picture it — a bookmark in a book**
>
> A regular function reads the whole chapter before returning. A generator reads one page, puts a bookmark at `yield`, hands you that page, and waits until you call `.next()` for the next page.

> **Interactive animation:** `crash-19-generators`

#### Generator + ES2025 Lazy Iterator Pipeline

```javascript
function* bookIds(start = 1) {
  let id = start;
  while (true) yield id++; // infinite sequence, O(1) memory
}

const firstThreeEven = Iterator.from(bookIds(1))
  .filter((id) => id % 2 === 0)
  .map((id) => `BK-${id}`)
  .take(3)
  .toArray();

console.log(firstThreeEven); // [ 'BK-2', 'BK-4', 'BK-6' ]
```

- **Strength — Processes huge or infinite streams in O(1) memory** without building intermediate arrays.
- **Weakness — Iterators are single-use.** Once exhausted (`done: true`), iterating again yields nothing; create a fresh iterator from the iterable.

> **Tip**
>
> Whenever you only need the first `k` matching items from a huge dataset, use `Iterator.from(data).filter(...).take(k).toArray()` instead of `data.filter(...).slice(0, k)`.

Go deeper: [Iterators & Generators](javascript-course.html#29-iterators-and-generators) in the full course.

### Questions

1. Write a generator `chunk(items, size)` that lazily yields slices of at most `size` books at a time.

```text
[...chunk(["A", "B", "C", "D", "E"], 2)] -> [["A", "B"], ["C", "D"], ["E"]]
```

#### 1. `function*` Stepping by `size` **O(N) time, O(size) active memory**

Yield `items.slice(i, i + size)` on demand so callers can process one batch at a time (e.g. bulk API uploads) and stop early if needed.

```javascript
function* chunk(items, size) {
  for (let i = 0; i < items.length; i += size) {
    yield items.slice(i, i + size);
  }
}

console.log([...chunk(["A", "B", "C", "D", "E"], 2)]);
// [ [ 'A', 'B' ], [ 'C', 'D' ], [ 'E' ] ]
```

---

<a id="20-proxy-and-reflect"></a>

## 20. `Proxy`, `Reflect` & Metaprogramming

### Theory

- **Purpose** `Intercept object operations` <!-- great -->
- **Pair with** `Reflect.*` <!-- great -->
- **Cost** `Slower than direct access` <!-- ok -->

A **`Proxy`** wraps a target object and intercepts fundamental language operations — reading a property (`get`), writing (`set`), checking `in` (`has`), deleting (`deleteProperty`), or calling a function (`apply`) — through handler functions called **traps**.

1. **Always pair `Proxy` with `Reflect`**: `Reflect.get(target, prop, receiver)` and `Reflect.set(target, prop, value, receiver)` mirror every trap with the exact default engine behaviour, preserving `this` (`receiver`) on getters and returning a boolean status for `set`.
2. **Real-world use cases**: fine-grained reactivity (Vue 3 tracks reads in `get` and notifies watchers in `set`), runtime validation, read-only views, and logging/mocking in tests.
3. **When NOT to use `Proxy`**: avoid wrapping hot inner-loop data structures (proxies add overhead and defeat inline caches) and remember that private `#fields` on classes cannot be accessed through a naive proxy unless methods are bound to the target.

> **Diagram:** `js-proxy-trap` — `Proxy` Interception with `Reflect`. `proxy.price = -5` → `set` trap validates → rejects with `RangeError`; `proxy.price = 2900` → `Reflect.set()` writes to `target` and returns `true`.

> **Analogy** 🎬
>
> **Picture it — a security guard at the store room**
>
> Every read or write to the book object passes through the guard (`Proxy`). Valid requests are forwarded cleanly to the shelf (`Reflect.set`); invalid ones (like negative prices) are blocked at the door.

> **Interactive animation:** `crash-20-proxy`

#### Validating Book Writes with `Proxy` + `Reflect`

```javascript
function validatedBook(target) {
  return new Proxy(target, {
    set(obj, prop, value, receiver) {
      if (prop === "price" && (typeof value !== "number" || value < 0)) {
        throw new RangeError("Price must be a non-negative integer");
      }
      return Reflect.set(obj, prop, value, receiver);
    },
  });
}

const book = validatedBook({ title: "Dune", price: 1400 });
book.price = 1600;
console.log(book.price); // 1600
try {
  book.price = -10;
} catch (err) {
  console.log(err.name, err.message);
  // RangeError Price must be a non-negative integer
}
```

- **Strength — Intercepts dynamically added properties too** (unlike `Object.defineProperty`, which only wraps known keys).
- **Weakness — Adds indirection overhead** and breaks strict identity checks (`proxy !== target`).

> **Warning**
>
> In strict mode, a `set` trap **must** return `true` on success; returning `false` or `undefined` throws a `TypeError`. Returning `Reflect.set(...)` handles this automatically.

Go deeper: [`Proxy` & `Reflect`](javascript-course.html#26-proxy-and-reflect) in the full course.

### Questions

1. Build a `readOnly(obj)` wrapper that throws a `TypeError` on any property write or `delete`.

```text
const cfg = readOnly({ currency: "USD" });
cfg.currency = "EUR" -> throws TypeError
```

#### 1. Trap `set` and `deleteProperty` **O(1)**

Intercept both mutation traps and throw a clear `TypeError` instead of mutating `target`.

```javascript
function readOnly(target) {
  return new Proxy(target, {
    set() { throw new TypeError("Object is read-only"); },
    deleteProperty() { throw new TypeError("Object is read-only"); },
  });
}

const cfg = readOnly({ currency: "USD" });
try {
  cfg.currency = "EUR";
} catch (err) {
  console.log(err.message); // Object is read-only
}
```

---

<a id="unit-5"></a>

## Unit 5 — Concurrency, Event Loop & Async Mastery

This unit unpacks the right-hand side of [topic 1](#1-javascript-in-one-picture): the exact tick order of the event loop, how to coordinate and cancel concurrent async work, and how to move heavy CPU jobs onto true background threads with Web Workers.

---

<a id="21-event-loop"></a>

## 21. The Event Loop: Tasks, Microtasks & Rendering

### Theory

- **Microtasks** `Promise.then, await, queueMicrotask` <!-- great -->
- **Macrotasks** `setTimeout, I/O, click, MessageChannel` <!-- good -->
- **Rule** `Drain ALL microtasks before next task/paint` <!-- great -->

The **Event Loop** is the coordinator between JavaScript's single call stack and the host's asynchronous queues. Mastering its exact turn order explains every "why did this log first?" puzzle and prevents UI jank.

1. **One turn of the loop**:
   - Run **one** macrotask (the initial script, a `setTimeout` callback, a click handler, or a network callback) until the **Call Stack is empty**.
   - **Microtask checkpoint**: drain the **entire** microtask queue (`Promise.then/catch/finally`, continuations after `await`, `queueMicrotask`). If a microtask queues another microtask, that runs too before the checkpoint finishes!
   - **Render (browsers, ~16.7ms at 60Hz)**: if a frame is due, run `requestAnimationFrame`, recalculate styles/layout, and paint.
   - Pick the next macrotask and repeat.
2. **Microtask starvation**: recursively calling `queueMicrotask` or resolving Promises in an infinite microtask loop freezes the tab completely because the event loop never reaches rendering or the next click task.
3. **Timer clamping**: per the WHATWG HTML Standard, `setTimeout(fn, 0)` is a *minimum* delay, never a guarantee; after 5 nested timers, browsers clamp the delay to at least `4ms`.
4. **Node.js note**: Node's libuv event loop runs phases (timers → poll I/O → check `setImmediate`), draining `process.nextTick` and Promise microtasks between phases.

> **Diagram:** `js-event-loop-order` — Event Loop Turn Order: Stack → All Microtasks → Render → Next Task. Traces `sync` (`1`, `4`) → Microtask (`Promise.then` → `3`) → Macrotask (`setTimeout` → `2`).

> **Analogy** 🎬
>
> **Picture it — a VIP express line before the next regular customer**
>
> After finishing one regular order (macrotask), the cashier serves **every single person** in the VIP express line (microtasks) — even new VIPs who walk in while the line is moving — before calling the next regular ticket or repainting the menu board.

> **Interactive animation:** `crash-21-event-loop`

#### Predicting Exact Execution Order

```javascript
console.log("1: sync start");

setTimeout(() => console.log("4: macrotask (setTimeout)"), 0);

Promise.resolve().then(() => {
  console.log("3: microtask (Promise.then)");
});

console.log("2: sync end");
// 1: sync start
// 2: sync end
// 3: microtask (Promise.then)
// 4: macrotask (setTimeout)
```

- **Strength — Deterministic, race-free single-threaded state updates** (no mutexes needed on the main thread).
- **Weakness — Long synchronous work (>50ms) or microtask floods freeze UI rendering and input.**

> **Warning**
>
> `await x` always splits the function at the `await` point: everything *before* `await` runs synchronously; everything *after* `await` is scheduled as a **microtask** once `x` settles.

Go deeper: [The Event Loop — Tasks, Microtasks & Rendering](javascript-course.html#33-event-loop) in the full course.

### Questions

1. Predict the exact output order when `async/await`, `queueMicrotask`, and `setTimeout` are mixed.

```text
async function run() {
  console.log("A");
  await Promise.resolve();
  console.log("B");
}
run();
setTimeout(() => console.log("C"), 0);
queueMicrotask(() => console.log("D"));
console.log("E");
```

#### 1. Sync (`A`, `E`) → Microtasks in FIFO Order (`B`, `D`) → Macrotask (`C`) **FIFO queues**

`run()` logs `"A"` synchronously, hits `await` and queues `"B"` as microtask #1. `setTimeout` queues `"C"` as a macrotask. `queueMicrotask` queues `"D"` as microtask #2. Sync finishes with `"E"`, then microtasks drain (`"B"`, `"D"`), then macrotask (`"C"`).

```javascript
async function run() {
  console.log("A");
  await Promise.resolve();
  console.log("B");
}
run();
setTimeout(() => console.log("C"), 0);
queueMicrotask(() => console.log("D"));
console.log("E");
// A
// E
// B
// D
// C
```

---

<a id="22-async-concurrency"></a>

## 22. Promise Combinators, Cancellation & Concurrency Control

### Theory

- **All succeed** `Promise.all` (fail-fast) <!-- good -->
- **All results** `Promise.allSettled` (never rejects) <!-- great -->
- **Cancel work** `AbortController` <!-- great -->

Real apps rarely await one request at a time. You need to combine multiple promises cleanly, cancel stale requests when the user keeps typing, and limit concurrency so you do not overwhelm a server.

1. **The four Promise combinators**:
   - `Promise.all(list)`: resolves with all values; **rejects immediately** on the first rejection (fail-fast).
   - `Promise.allSettled(list)`: waits for all and returns `{ status: "fulfilled", value }` or `{ status: "rejected", reason }` — ideal for dashboards or bulk book updates where partial results matter.
   - `Promise.race(list)`: settles with whichever promise settles first (fulfilled **or** rejected) — useful for timeouts.
   - `Promise.any(list)`: resolves with the **first fulfilled** promise; rejects with `AggregateError` only if *all* reject — useful for racing redundant mirrors.
2. **Cancellation with `AbortController`**: pass `controller.signal` into `fetch`, timers, or event listeners; calling `controller.abort()` cancels stale in-flight work (e.g. an older book search query).
3. **Debounce vs Throttle**: **debounce** waits until events stop for `N` ms (live search box); **throttle** fires at most once every `N` ms (scroll/resize tracking).
4. **Bounded concurrency**: instead of firing 500 `fetch()` calls at once with `Promise.all`, run a small worker pool of `limit` (e.g. 4) concurrent promises.

> **Diagram:** `js-promise-combinators` — Comparing the 4 Promise Combinators on 3 Requests (100ms ok, 50ms fail, 150ms ok). Shows `all` failing at 50ms, `allSettled` returning all 3 at 150ms, `race` failing at 50ms, and `any` succeeding at 100ms.

> **Analogy** 🎬
>
> **Picture it — 4 checkout counters instead of 500 shoppers rushing 1 clerk**
>
> Bounded concurrency puts a fixed number of workers (say 4) pulling from one shared queue of book IDs: fast throughput without melting the API or hitting rate limits.

> **Interactive animation:** `crash-22-concurrency`

#### `Promise.allSettled` + Bounded Concurrency Pool

```javascript
async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i]);
    }
  });
  await Promise.all(runners);
  return results;
}

mapLimit([1, 2, 3, 4], 2, async (id) => `book-${id}`)
  .then((res) => console.log(res));
// [ 'book-1', 'book-2', 'book-3', 'book-4' ]
```

- **Strength — `allSettled` + `AbortController` + bounded pools prevent cascading failures and stale UI races.**
- **Weakness — `Promise.all` does NOT cancel remaining requests** when one rejects; pass a shared `AbortController` if you need to abort siblings.

> **Tip**
>
> For a live search box, combine **debounce** (wait 250ms after typing stops) with **`AbortController`** (abort the previous in-flight `fetch` if a new query starts) so out-of-order responses never overwrite newer results.

Go deeper: [Promises In Depth](javascript-course.html#35-promises-in-depth) and [Concurrency Patterns, Async Iteration & Cancellation](javascript-course.html#37-concurrency-and-cancellation) in the full course.

### Questions

1. Load 3 book prices where one endpoint fails, and return only the successful prices without rejecting the whole batch.

```text
tasks = [Promise.resolve(3200), Promise.reject("503"), Promise.resolve(1400)]
Expected: [3200, 1400]
```

#### 1. `Promise.allSettled` + Filter Fulfilled Entries **Partial-failure resilient**

Unlike `Promise.all`, `Promise.allSettled` never short-circuits on a single failure, letting you collect every fulfilled value.

```javascript
async function collectPrices(promises) {
  const settled = await Promise.allSettled(promises);
  return settled
    .filter((r) => r.status === "fulfilled")
    .map((r) => r.value);
}

collectPrices([Promise.resolve(3200), Promise.reject("503"), Promise.resolve(1400)])
  .then((prices) => console.log(prices));
// [ 3200, 1400 ]
```

---

<a id="23-web-workers"></a>

## 23. Web Workers, `SharedArrayBuffer` & Off-Thread JS

### Theory

- **Isolation** `Separate OS thread + own heap` <!-- great -->
- **Zero-copy** `Transferable ArrayBuffer` <!-- great -->
- **Shared memory** `SharedArrayBuffer + Atomics` <!-- ok -->

Because JavaScript's main thread handles UI rendering and events, heavy CPU work (indexing 100,000 books, image/PDF processing, encryption) will freeze the page. **Web Workers** (browsers) and **`node:worker_threads`** (Node.js) run JS on real background OS threads.

1. **Message passing (`postMessage`)**: workers have **no access to the DOM** and no shared JS objects. Threads communicate via `postMessage(data)`, which copies data using the **structured clone** algorithm.
2. **Transferables (zero-copy)**: copying a 50 MB `ArrayBuffer` is slow; passing it in the transfer list `worker.postMessage(buf, [buf])` transfers ownership in O(1) time (the sender's buffer becomes detached, length `0`).
3. **Shared memory (`SharedArrayBuffer` + `Atomics`)**: when multiple workers truly need shared bytes, `SharedArrayBuffer` shares the same backing memory and `Atomics.add` / `Atomics.wait` prevent data races. In browsers, `SharedArrayBuffer` requires cross-origin isolation headers (`COOP: same-origin` and `COEP: require-corp`).
4. **Worker types**: **Dedicated Workers** (one tab), **Shared Workers** (shared across same-origin tabs), and **Service Workers** (offline caching & network proxy).

> **Diagram:** `js-worker-threads` — Main Thread ↔ Web Worker Communication. Main Thread stays responsive for UI/clicks while Worker runs CPU search; compares Structured Clone (copy) vs Transferable (`[buf]`, O(1) ownership move).

> **Analogy** 🎬
>
> **Picture it — a back-office analyst**
>
> The main thread stays at the front counter greeting customers (60fps UI). Heavy catalog indexing is handed to a back-office worker via a sealed envelope (`postMessage`), who slides the result back when done.

> **Interactive animation:** `crash-23-workers`

#### Atomic Counter on Shared Memory (Runnable in Node.js)

```javascript
// SharedArrayBuffer + Atomics guarantees race-free updates across threads
const shared = new SharedArrayBuffer(4);
const view = new Int32Array(shared);

Atomics.add(view, 0, 5);
Atomics.add(view, 0, 3);
console.log("Atomic total:", Atomics.load(view, 0));
// Atomic total: 8
```

- **Strength — Keeps UI at 60fps and scales CPU-bound Node services across CPU cores.**
- **Weakness — Spawning workers has startup cost (~10–40ms) and serialisation cost.** Reuse a small worker pool instead of spawning a worker per click.

> **Warning**
>
> Do not offload tiny tasks (< 1ms) to a worker — the `postMessage` serialisation overhead will cost more than running it directly on the main thread.

Go deeper: [Web Workers & Off-Thread Parallelism](javascript-course.html#38-web-workers) in the full course.

### Questions

1. You need to send a 20 MB binary book index (`Uint8Array`) from a Web Worker back to the main thread without doubling memory usage. How?

```text
const bytes = new Uint8Array(20 * 1024 * 1024);
// postMessage(bytes) would copy all 20 MB!
```

#### 1. Pass `bytes.buffer` as a Transferable **O(1) zero-copy**

Call `postMessage(bytes.buffer, [bytes.buffer])`. Ownership moves instantly to the main thread and `bytes.byteLength` becomes `0` in the worker.

```javascript
// Transferable ArrayBuffer demonstration using structuredClone({ transfer })
const buf = new Uint8Array([10, 20, 30, 40]).buffer;
const moved = structuredClone(buf, { transfer: [buf] });

console.log("Original byteLength:", buf.byteLength);   // Original byteLength: 0
console.log("Moved byteLength:", moved.byteLength);    // Moved byteLength: 4
```

---

<a id="unit-6"></a>

## Unit 6 — Specialized Built-ins, Internals, Runtimes & Production

The final unit connects the language to real-world engineering: binary data and formatting, V8's JIT and garbage collector, browser storage and DOM speed, Node.js servers, testing, security, and a full single-page cheat sheet.

---

<a id="24-numbers-binary-regex-intl"></a>

## 24. Numbers, `BigInt`, Binary Data, RegExp & `Intl`

### Theory

- **`BigInt`** `Arbitrary-precision integers` <!-- great -->
- **Binary** `ArrayBuffer + Uint8Array` <!-- good -->
- **Locale formatting** `Intl.NumberFormat / DateTimeFormat` <!-- great -->

Beyond everyday primitives, JavaScript ships specialised built-ins for exact large integers, raw binary buffers, pattern matching, and locale-aware formatting.

1. **Numbers & `BigInt`**: `Number.MAX_SAFE_INTEGER` is `2^53 - 1` (`9007199254740991`). For 64-bit database IDs or cryptography, use `BigInt` (`9007199254740993n`). You cannot mix `BigInt` and `Number` in `+` without explicit conversion (`BigInt(n)`). (ES2026 also adds `Math.sumPrecise(iter)` for accurate float sums.)
2. **Binary data (`ArrayBuffer`, `Uint8Array`, `DataView`)**: `ArrayBuffer` allocates raw fixed-length bytes; TypedArrays like `Uint8Array` or `Float64Array` view those bytes without boxing overhead. (ES2026 adds native `toBase64()` / `fromBase64()` / `toHex()` / `fromHex()` on `Uint8Array`.)
3. **Regular Expressions**: use literal `/pattern/flags` (`g` global, `i` ignoreCase, `u` unicode, `m` multiline). Watch out for **sticky `lastIndex` state** on `/g` regexes with `.test()` and **catastrophic backtracking (ReDoS)** from nested quantifiers like `(a+)+$`.
4. **Dates & `Intl`**: `Date` months are 0-indexed (`0` = Jan) and mutable; store timestamps as UTC ISO strings (`toISOString()`) or epoch ms (`Date.now()`). Always format currencies, numbers, and dates with **`Intl.NumberFormat`** and **`Intl.DateTimeFormat`** instead of hand-rolled string slicing.

> **Diagram:** `js-binary-views` — `ArrayBuffer` with Multiple TypedArray Views. One 8-byte `ArrayBuffer` viewed simultaneously as `Uint8Array` (8 bytes) and `Uint32Array` (2 × 32-bit ints) with zero copying.

> **Analogy** 🎬
>
> **Picture it — different lenses over the same strip of bytes**
>
> An `ArrayBuffer` is a raw strip of memory. `Uint8Array` views it one byte at a time; `Int32Array` views the exact same bytes four at a time.

> **Interactive animation:** `crash-24-builtins`

#### `BigInt`, `Uint8Array`, RegExp & `Intl`

```javascript
// BigInt avoids precision loss above 2^53 - 1
console.log(9007199254740991 + 2 === 9007199254740992); // true (precision lost!)
console.log(9007199254740991n + 2n);                    // 9007199254740993n

// Locale-aware currency formatting
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
console.log(usd.format(32)); // $32.00

// Named capture group in RegExp
const match = "ISBN-978-0132350884".match(/ISBN-(?<prefix>\d{3})-(?<code>\d+)/);
console.log({ ...match.groups }); // { prefix: '978', code: '0132350884' }
```

- **Strength — `Intl` handles currencies, plurals, relative times and time zones** with zero external libraries.
- **Weakness — Reusing a `/g` regex with `.test()` mutates `re.lastIndex`**, causing alternating `true`/`false` results on the same string.

> **Warning**
>
> Never pass untrusted user input directly into `new RegExp(userInput)` without escaping metacharacters (or checking length) — a crafted pattern can freeze the event loop via catastrophic backtracking (ReDoS).

Go deeper: [Numbers, Floating Point, `BigInt` & TypedArrays](javascript-course.html#30-numbers-bigint-typedarrays) and [Dates, JSON & `Intl`](javascript-course.html#32-dates-json-intl) in the full course.

### Questions

1. Why does `re.test("JS")` return `true` on the first call and `false` on the second call when `const re = /JS/g`?

```text
const re = /JS/g;
re.test("JS") -> true
re.test("JS") -> false
```

#### 1. Remove the `g` Flag for Single-Match Checks **Stateless regex**

The `g` flag advances `re.lastIndex` after each match (to index `2`), so the next `.test("JS")` starts at index `2` and fails. Drop `g` when you only want a boolean match.

```javascript
const stateful = /JS/g;
console.log(stateful.test("JS"), stateful.test("JS")); // true false

const stateless = /JS/;
console.log(stateless.test("JS"), stateless.test("JS")); // true true
```

---

<a id="25-engine-and-memory"></a>

## 25. Engine Internals, Memory & Garbage Collection

### Theory

- **V8 tiers** `Ignition → Sparkplug → Maglev → TurboFan` <!-- great -->
- **Fast properties** `Hidden Classes + Inline Caches` <!-- good -->
- **GC model** `Generational Mark-and-Sweep` <!-- good -->

Modern JS engines like V8 run JavaScript close to native speed by turning dynamic objects into fixed-layout structs at runtime and reclaiming unreachable memory automatically.

1. **Tiered JIT pipeline (V8)**: source parses to an AST → **Ignition** generates and runs bytecode fast → hot functions compile through baseline (**Sparkplug**), mid-tier (**Maglev**), and optimising (**TurboFan**) JIT compilers using runtime type feedback. If a type assumption breaks (e.g. a number function suddenly receives a string), V8 **deoptimises** back to bytecode.
2. **Hidden Classes (Shapes) & Inline Caches (ICs)**: objects created with the **same properties in the same order** share one Hidden Class, letting property reads compile to a single fixed-offset memory load. Adding properties in different orders or using `delete obj.prop` breaks the shape and slows access.
3. **Generational Garbage Collection**: most objects die young (nursery / Young Generation, collected rapidly by copying survivors). Survivors move to Old Generation, collected by concurrent incremental Mark-and-Sweep starting from GC roots (`globalThis`, call stack, closures).
4. **Top 4 JavaScript memory leaks**: forgotten `addEventListener` / `setInterval` callbacks, **detached DOM nodes** still referenced in JS arrays/closures, unbounded in-memory caches (`Map` without eviction), and accidental globals.

> **Diagram:** `js-v8-pipeline` — V8 Execution Pipeline & Hidden Classes. Source → Ignition Bytecode → Maglev/TurboFan JIT (with Deopt fallback); bottom compares monomorphic `{ title, price }` (1 Hidden Class) vs polymorphic shapes.

> **Analogy** 🎬
>
> **Picture it — a mailroom that memorises standard envelopes**
>
> When every book object has `{ id, title, price }` in the same order, V8 puts them in one standard template (Hidden Class) and jumps straight to offset +16 for `price` without searching a dictionary.

> **Interactive animation:** `crash-25-v8-gc`

#### Keeping Object Shapes Consistent (Monomorphic vs Polymorphic)

```javascript
// Good: always initialise all properties in the same order (1 Hidden Class)
function makeBook(title, price, discount = 0) {
  return { title, price, discount };
}

const b1 = makeBook("Clean Code", 3200);
const b2 = makeBook("Dune", 1400, 200);
console.log(Object.keys(b1), Object.keys(b2));
// [ 'title', 'price', 'discount' ] [ 'title', 'price', 'discount' ]
```

- **Strength — Writing clean, predictable object shapes gets JIT speed automatically** with no manual memory management.
- **Weakness — Unbounded caches and forgotten timers/listeners keep objects reachable from GC roots**, causing steady heap growth and OOM crashes.

> **Tip**
>
> To find a memory leak in DevTools or Node, take **two Heap Snapshots** before and after repeating the suspect action (e.g. opening/closing a modal 5 times) and filter by **Objects allocated between Snapshot 1 and Snapshot 2**.

Go deeper: [How Engines Optimise](javascript-course.html#40-engine-internals) and [Memory, Garbage Collection & Leaks](javascript-course.html#41-memory-and-gc) in the full course.

### Questions

1. A bookshop search cache stores every query in a `Map` and slowly crashes the server after 3 days. How do you fix it?

```text
const cache = new Map(); // grows forever!
```

#### 1. Cap Size with an LRU Eviction Policy **Bounded O(1) memory**

Because `Map` preserves insertion order, deleting and re-inserting on hit moves a key to the newest end; when `cache.size > max`, evict `cache.keys().next().value` (the oldest key).

```javascript
function makeLruCache(max = 2) {
  const map = new Map();
  return {
    get(k) {
      if (!map.has(k)) return undefined;
      const v = map.get(k);
      map.delete(k);
      map.set(k, v);
      return v;
    },
    set(k, v) {
      if (map.has(k)) map.delete(k);
      map.set(k, v);
      if (map.size > max) map.delete(map.keys().next().value);
    },
    keys() { return [...map.keys()]; },
  };
}

const cache = makeLruCache(2);
cache.set("js", [1]);
cache.set("ts", [2]);
cache.get("js");        // refresh "js"
cache.set("node", [3]); // evicts "ts"
console.log(cache.keys()); // [ 'js', 'node' ]
```

---

<a id="26-browser-storage-and-perf"></a>

## 26. Browser Storage, Realtime & DOM Performance

### Theory

- **Small prefs** `localStorage (~5 MB, sync)` <!-- ok -->
- **Large data** `IndexedDB (async, structured)` <!-- great -->
- **Auth tokens** `HttpOnly + Secure + SameSite Cookie` <!-- great -->

Browsers give JavaScript multiple ways to persist state, receive live server updates, and keep DOM updates smooth at 60 frames per second.

1. **Choosing browser storage**:
   - **`localStorage` / `sessionStorage`**: simple synchronous string key-value store (~5 MB). Good for UI preferences (dark mode, draft cart); **never** store secrets/JWTs (any XSS script can read it).
   - **`IndexedDB`**: asynchronous transactional database for megabytes of structured objects and offline catalogs.
   - **Cookies**: sent automatically with HTTP requests (~4 KB). Store session tokens in **`HttpOnly`**, **`Secure`**, **`SameSite=Lax`** cookies so JavaScript cannot read them even if XSS occurs.
2. **Realtime updates**:
   - **Server-Sent Events (`EventSource`)**: lightweight one-way server → browser stream over plain HTTP with automatic reconnect (live order status, stock tickers).
   - **WebSockets (`new WebSocket(url)`)**: full-duplex two-way binary/text channel (chat, collaborative editing, multiplayer).
3. **Avoiding layout thrashing**: reading a geometric property (`el.offsetHeight`, `getBoundingClientRect()`) immediately after writing styles forces a synchronous browser reflow. **Batch all DOM reads first, then batch all DOM writes**, and insert multiple nodes at once with a `DocumentFragment`.

> **Diagram:** `js-storage-realtime` — Browser Storage & Realtime Decision Matrix. Maps Preferences (`localStorage`), Auth (`HttpOnly Cookie`), Large/Offline (`IndexedDB`), One-way push (`SSE`), and Two-way (`WebSocket`).

> **Analogy** 🎬
>
> **Picture it — measuring every brick after laying it vs measuring once**
>
> Interleaving DOM reads (`offsetHeight`) and writes (`style.height = ...`) in a loop forces the browser to re-measure the whole page on every iteration. Batch reads, then batch writes.

> **Interactive animation:** `crash-26-storage-perf`

#### Batching DOM Writes & Safe Storage Wrapper

```javascript
// Safe JSON persistence helper (works with any Storage-like interface)
function saveState(storage, key, value) {
  storage.setItem(key, JSON.stringify(value));
}
function loadState(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const mem = new Map();
const fakeStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
saveState(fakeStorage, "cart", [{ id: 1, qty: 2 }]);
console.log(loadState(fakeStorage, "cart", []));
// [ { id: 1, qty: 2 } ]
```

- **Strength — Matching storage and transport to the job** avoids security holes and main-thread jank.
- **Weakness — `localStorage` is synchronous and throws `QuotaExceededError`** when full or in restricted private modes — always wrap writes in `try / catch`.

> **Warning**
>
> Never store authentication tokens in `localStorage` if your app renders any user-generated content. Use `HttpOnly`, `Secure`, `SameSite` cookies set by the server.

Go deeper: [Browser Storage & Realtime](javascript-course.html#43-browser-storage) and [DOM Performance, Events & Fetch In Depth](javascript-course.html#42-dom-and-fetch-in-depth) in the full course.

### Questions

1. Your bookshop needs live stock-count updates pushed from the server to 10,000 browsers, with no client-to-server messages over the stream. Should you use WebSocket or Server-Sent Events (SSE)?

```text
Direction: Server -> Browser only. Needs automatic reconnect over standard HTTP.
```

#### 1. Server-Sent Events (`EventSource`) **Simpler, HTTP-native, auto-reconnect**

SSE runs over standard HTTP/2, reconnects automatically with `Last-Event-ID`, works cleanly through proxies/CDNs, and needs no custom ping/pong framing. Reserve WebSockets for true bidirectional traffic.

```javascript
// Parsing a standard SSE frame ("event: stock\ndata: {\"id\":1,\"left\":3}\n\n")
function parseSseData(frame) {
  const dataLine = frame.split("\n").find((l) => l.startsWith("data:"));
  return dataLine ? JSON.parse(dataLine.slice(5).trim()) : null;
}

console.log(parseSseData('event: stock\ndata: {"id":1,"left":3}\n\n'));
// { id: 1, left: 3 }
```

---

<a id="27-nodejs-essentials"></a>

## 27. Node.js Essentials

### Theory

- **Prefix** `node:fs/promises`, `node:path`, `node:http` <!-- great -->
- **Large files** `Streams + pipeline()` <!-- great -->
- **Built-in** `fetch`, `node:test`, `node:crypto` <!-- good -->

**Node.js** pairs the V8 engine with **libuv** (non-blocking I/O) and server-side built-in modules. Always import core modules with the explicit `node:` prefix (`import fs from "node:fs/promises"`).

1. **Async filesystem & paths**: use `node:fs/promises` (`readFile`, `writeFile`) instead of `*Sync` methods in servers, and always join paths with `path.join()` / `path.resolve()` so code works across Linux, macOS, and Windows.
2. **Streams & backpressure**: never `readFile()` a 2 GB log file into RAM. Stream it with `fs.createReadStream()` + `stream.promises.pipeline()` (or `for await (const chunk of stream)`), which automatically applies **backpressure** so a fast reader does not flood a slow writer.
3. **`EventEmitter` & HTTP**: `EventEmitter` powers Node's event-driven APIs (`on`, `once`, `emit`); `node:http` provides the low-level HTTP server that Express and Fastify build on.
4. **Configuration & graceful shutdown**: read secrets from `process.env` (never commit them), handle `SIGTERM` / `SIGINT` by closing the server (`server.close()`) so in-flight requests finish cleanly, and use `node:crypto` (`randomUUID()`, `scrypt`) for secure IDs and password hashing.

> **Diagram:** `js-node-streams` — `readFile` vs Streaming `pipeline()` with Backpressure. `readFile` loads all 2 GB into the Heap (OOM risk); `Readable → Transform → Writable` streams 64 KB chunks in O(1) memory.

> **Analogy** 🎬
>
> **Picture it — a garden hose vs hauling a swimming pool**
>
> `readFile` tries to lift the entire 2 GB pool into RAM at once. A Stream connects a hose (`pipeline`) and processes 64 KB buckets as they flow through, pausing the tap whenever the receiver is busy (backpressure).

> **Interactive animation:** `crash-27-nodejs`

#### Built-In `node:path`, `node:crypto` & `EventEmitter`

```javascript
const path = require("node:path");
const { EventEmitter } = require("node:events");
const crypto = require("node:crypto");

const invoicePath = path.join("data", "invoices", "order-101.json");
console.log(invoicePath); // data/invoices/order-101.json

const bus = new EventEmitter();
bus.once("order:paid", (id) => console.log("Receipt sent for", id));
bus.emit("order:paid", "ORD-101"); // Receipt sent for ORD-101

const hash = crypto.createHash("sha256").update("bookshop").digest("hex").slice(0, 12);
console.log("Hash prefix:", hash); // Hash prefix: 0299706ac912
```

- **Strength — Rich built-in standard library** (`fetch`, `node:test`, `node:crypto`, `node:sqlite`, streams) cuts third-party dependencies.
- **Weakness — Unhandled `error` events on an `EventEmitter` crash the process** immediately unless an `.on("error", ...)` listener is attached.

> **Warning**
>
> Never use `fs.readFileSync()` or `crypto.pbkdf2Sync()` inside an HTTP request handler — one slow call blocks the single Node.js event loop for *every* connected user.

Go deeper: [Node.js Essentials](javascript-course.html#44-nodejs-essentials) in the full course.

### Questions

1. How do you count lines containing `"ERROR"` in a 10 GB server log file in Node.js without running out of memory?

```text
File size: 10 GB. Available RAM: 512 MB.
```

#### 1. Stream Line-by-Line with `node:readline` + `for await...of` **O(N) time, O(1) memory**

Pair `fs.createReadStream(file)` with `readline.createInterface({ input, crlfDelay: Infinity })` and iterate with `for await (const line of rl)` so only one line stays in memory at a time.

```javascript
const { Readable } = require("node:stream");
const readline = require("node:readline");

async function countErrors(stream) {
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  let count = 0;
  for await (const line of rl) {
    if (line.includes("ERROR")) count++;
  }
  return count;
}

const sample = Readable.from(["INFO ok\nERROR timeout\nINFO ok\nERROR 502\n"]);
countErrors(sample).then((n) => console.log("Errors:", n));
// Errors: 2
```

---

<a id="28-testing-and-tooling"></a>

## 28. Testing, Tooling & Modern Ecosystem

### Theory

- **Zero-dep tests** `node --test` + `node:assert/strict` <!-- great -->
- **Quality gates** `ESLint + Prettier + TypeScript` <!-- great -->
- **Reproducibility** `Lockfile + npm ci` <!-- good -->

Production JavaScript relies on automated tests, static checks, and reproducible builds to catch bugs before users do.

1. **Built-in testing (`node:test` + `node:assert/strict`)**: Node.js ships a fast, zero-dependency test runner (`node --test`) with `describe`, `it`, strict assertions (`assert.deepStrictEqual`), and `mock.fn()` / `mock.timers` for faking clocks and dependencies. (Vitest and Jest share the same mental model for frontend/full-stack projects.)
2. **Test pyramid**: write many fast **unit tests** for pure business logic (discounts, cart totals), targeted **integration tests** for API/DB boundaries, and a few **end-to-end tests** (Playwright) for critical user flows (checkout).
3. **Linting, formatting & types**: **ESLint** (or Biome) catches bug-prone patterns (`no-unused-vars`, `eqeqeq`); **Prettier** enforces consistent formatting automatically; **TypeScript** adds static type checking on top of JavaScript and compiles away at build time.
4. **Packages & bundlers**: `package.json` declares scripts and dependencies; always commit the **lockfile** (`package-lock.json` / `pnpm-lock.yaml`) and run `npm ci` in CI for deterministic installs. Bundlers (Vite, esbuild, Rollup) resolve ESM graphs, tree-shake dead code, and split chunks for browsers.

> **Diagram:** `js-tooling-pipeline` — Modern JavaScript Delivery Pipeline. Source (JS/TS) → Lint & Format (ESLint/Prettier) → Type Check (`tsc`) → Unit/Integration Tests (`node --test`) → Bundle & Tree-Shake (Vite/esbuild) → Production.

> **Analogy** 🎬
>
> **Picture it — pre-flight checks before takeoff**
>
> Formatters keep the cockpit tidy, linters flag dangerous switches, tests verify the engines respond, and the lockfile guarantees every plane is built from the exact same parts list.

> **Interactive animation:** `crash-28-testing`

#### Strict Assertions & Dependency Injection for Testability

```javascript
const assert = require("node:assert/strict");

// Pure function: easy to unit test with zero mocks
function cartTotal(items, taxRate = 0.1) {
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  return Math.round(subtotal * (1 + taxRate));
}

assert.equal(cartTotal([{ price: 1000, qty: 2 }]), 2200);
assert.equal(cartTotal([]), 0);
console.log("All assertions passed");
// All assertions passed
```

- **Strength — Pure functions + injected dependencies (`fetchImpl`, clock) make tests instant and flake-free.**
- **Weakness — Over-mocking implementation details** creates brittle tests that break on safe refactors while missing real integration bugs.

> **Tip**
>
> Always use `node:assert/strict` (not legacy `node:assert`) so `assert.equal("1", 1)` fails instead of passing via loose `==` coercion.

Go deeper: [Tooling, Testing & Debugging](javascript-course.html#45-tooling-testing-debugging) in the full course.

### Questions

1. How do you test a `debounce(fn, 300)` helper deterministically without making your test suite wait 300 real milliseconds?

```text
Real timers make tests slow and flaky on loaded CI machines.
```

#### 1. Inject or Fake the Clock (`mock.timers` / Fake Timers) **0ms, deterministic**

Enable fake timers (`t.mock.timers.enable({ apis: ["setTimeout"] })`), call the debounced function, advance time with `t.mock.timers.tick(300)`, and assert `fn` ran exactly once.

```javascript
function debounce(fn, ms, setTimer = setTimeout, clearTimer = clearTimeout) {
  let id;
  return (...args) => {
    clearTimer(id);
    id = setTimer(() => fn(...args), ms);
  };
}

// Deterministic fake timer in 5 lines
let pending = null;
const calls = [];
const search = debounce((q) => calls.push(q), 300, (cb) => { pending = cb; return 1; }, () => { pending = null; });
search("j");
search("js");
pending(); // simulate 300ms passing
console.log(calls); // [ 'js' ]
```

---

<a id="29-security-and-performance"></a>

## 29. JavaScript Security & Performance Patterns

### Theory

- **Stop XSS** `textContent` + CSP + `HttpOnly` <!-- great -->
- **Stop Pollution** `Object.create(null)` / `Map` <!-- great -->
- **Stop ReDoS / `eval`** `Never eval() user input` <!-- bad -->

JavaScript runs directly in users' browsers and on internet-facing Node.js servers. A handful of security and performance habits prevent the vast majority of real-world incidents.

1. **Cross-Site Scripting (XSS)**: inserting untrusted strings into `el.innerHTML` lets attackers execute arbitrary JS in your user's session. Use **`textContent`** for plain text, sanitise rich HTML with a vetted library (e.g. DOMPurify), enforce a strict **Content-Security-Policy (CSP)** header, and protect session cookies with `HttpOnly`.
2. **Prototype Pollution**: recursively merging untrusted JSON into plain objects without blocking `"__proto__"`, `"constructor"`, and `"prototype"` can mutate `Object.prototype` for the entire process! Block those keys, validate schemas, or store dynamic keys in a `Map` / `Object.create(null)`.
3. **Avoid `eval()` / `new Function()` & supply-chain risks**: never execute strings as code. Audit npm dependencies (`npm audit`), pin versions via lockfiles, and prefer built-in APIs (`fetch`, `structuredClone`, `node:test`) over extra packages.
4. **High-impact performance checklist**:
   - Fix **O(N²) loops** first (replace `.find()` inside `.map()` with a `Map` lookup → O(N)).
   - Load non-critical JS lazily (`import()`, `<script defer>`).
   - Debounce noisy inputs, batch DOM reads/writes, and move >50ms CPU work to a Worker ([topic 23](#23-web-workers)).
   - **Measure before optimising** with Chrome Performance / Memory panels or `node --cpu-prof`.

> **Diagram:** `js-security-defenses` — Top 3 JavaScript Attack Vectors & Defences. XSS (`innerHTML` → `textContent` + CSP), Prototype Pollution (`__proto__` merge → key allowlist / `Map`), and Code Injection (`eval` → `JSON.parse`).

> **Analogy** 🎬
>
> **Picture it — treating every user input as data, never as instructions**
>
> `textContent` and `JSON.parse` treat user text strictly as inert data. `innerHTML` and `eval` hand that text straight to the parser as executable code.

> **Interactive animation:** `crash-29-security`

#### Preventing Prototype Pollution & O(N²) Lookup Bottlenecks

```javascript
// 1. Safe merge blocking prototype pollution keys
const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
function safeMerge(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (FORBIDDEN.has(k)) continue;
    target[k] = v;
  }
  return target;
}

const payload = JSON.parse('{"title":"Dune","__proto__":{"isAdmin":true}}');
const clean = safeMerge({}, payload);
console.log(clean.title, ({}).isAdmin); // Dune undefined

// 2. O(N) Map join instead of O(N*M) nested .find()
const books = [{ id: 1, title: "Clean Code" }, { id: 2, title: "Dune" }];
const byId = new Map(books.map((b) => [b.id, b.title]));
console.log([2, 1, 2].map((id) => byId.get(id)));
// [ 'Dune', 'Clean Code', 'Dune' ]
```

- **Strength — Simple defaults (`textContent`, `Map`, `JSON.parse`, `npm ci`) block whole categories of exploits.**
- **Weakness — Micro-optimising syntax before profiling wastes time** while an O(N²) lookup or unindexed DB query dominates latency.

> **Warning**
>
> Even `location.href = userUrl` is an XSS vector if `userUrl` starts with `javascript:alert(1)`! Always validate URL schemes (`url.protocol === "https:" || url.protocol === "http:"`) using `new URL()`.

Go deeper: [Security — XSS, Prototype Pollution, eval & the Supply Chain](javascript-course.html#46-security) and [Performance Patterns & Pitfalls](javascript-course.html#47-performance-patterns) in the full course.

### Questions

1. A bookshop page joins 5,000 cart lines against 5,000 catalog items using `cart.map(c => books.find(b => b.id === c.bookId))` and stalls the browser. How do you speed it up?

```text
5,000 x 5,000 = 25,000,000 comparisons per render (O(N * M)).
```

#### 1. Index `books` into a `Map` Once, Then Lookup in O(1) **O(N + M), S(M)**

Build `const byId = new Map(books.map(b => [b.id, b]))` once in O(M), reducing total work from 25,000,000 comparisons to ~10,000 operations.

```javascript
function attachTitles(cart, books) {
  const byId = new Map(books.map((b) => [b.id, b.title]));
  return cart.map((c) => ({ ...c, title: byId.get(c.bookId) ?? "Unknown" }));
}

const books = [{ id: 1, title: "Clean Code" }, { id: 2, title: "Dune" }];
const cart = [{ bookId: 2, qty: 1 }, { bookId: 1, qty: 3 }];
console.log(attachTitles(cart, books));
// [ { bookId: 2, qty: 1, title: 'Dune' }, { bookId: 1, qty: 3, title: 'Clean Code' } ]
```

---

<a id="30-cheat-sheet"></a>

## 30. Cheat Sheet

### Theory

Everything in JavaScript on one page — revise the entire subject from this section alone.

#### The Whole Subject at a Glance

**Unit 1 — The Mental Model, Values & Control Flow**

1. [JavaScript in One Picture](#1-javascript-in-one-picture): single-threaded engine (Call Stack + Heap + JIT) paired with host APIs and an event loop for non-blocking I/O.
2. [Values, Primitive Types & `typeof`](#2-values-and-types): 7 immutable primitives (copied by value) vs mutable objects (copied by reference); check `x === null` and `Array.isArray(x)`.
3. [Variables, Block Scope & the Temporal Dead Zone](#3-variables-and-scope): default to `const`, use `let` when reassigning, avoid `var`; `let`/`const` are block-scoped and throw in the TDZ.
4. [Operators, Truthiness & Equality (`===` vs `==`)](#4-operators-and-equality): 8 falsy values; always prefer `===`, `??` (nullish only), and `?.` (safe chaining).
5. [Strings, Numbers, Template Literals & Control Flow](#5-strings-numbers-control-flow): IEEE-754 floats (use integer cents for money), `Number.isNaN`, template literals, and `for...of` for values.

**Unit 2 — Data Structures, Functions & Errors**

6. [Objects, References & Property Access](#6-objects-and-references): `Object.hasOwn`, `Object.entries`/`fromEntries`, shallow spread `{ ...obj }` vs deep `structuredClone(obj)`.
7. [Arrays & Essential Array Methods](#7-arrays-and-methods): `map`/`filter`/`reduce` (always pass initial value), non-mutating `toSorted((a, b) => a - b)` and `Object.groupBy`.
8. [Functions, Parameters, Destructuring & Arrow Functions](#8-functions-and-arrows): first-class values, per-call defaults, rest/spread `...`, destructuring with `= {}`, lexical-`this` arrows.
9. [Errors & Exception Handling](#9-errors-and-exceptions): throw `Error` instances, wrap with `{ cause: err }`, clean up in `finally` (never `return` there), check `err instanceof Error` / `Error.isError`.

**Unit 3 — Async Basics, Modules & the Browser**

10. [Promises & `async` / `await` Basics](#10-promises-and-async-basics): `pending → fulfilled | rejected` (immutable); `await` pauses one function, not the thread; use `Promise.all` for parallel work.
11. [ES Modules (`import` / `export`)](#11-es-modules): static graph enables tree-shaking, strict mode by default, live read-only bindings, dynamic `import()` for lazy loading.
12. [The DOM & Browser Events](#12-dom-and-events): `textContent` over `innerHTML`, capture → target → bubble, event delegation via `e.target.closest(...)`.
13. [Fetching Data with `fetch` & JSON](#13-fetch-and-json): two-step `fetch` → `res.json()`; always check `res.ok` (404/500 do not reject) and set `AbortSignal.timeout(ms)`.
14. [Debugging, Console & DevTools Essentials](#14-debugging-essentials): read stack traces top-down, use breakpoints and `console.table`, snapshot mutable objects before logging.

**Unit 4 — Execution, Scope, `this` & Objects Inside**

15. [Execution Contexts, Call Stack & Closures](#15-execution-and-closures): lexical scope fixed at author time; closures keep outer environment records alive on the heap for private state and memoization.
16. [`this` — The Four Binding Rules](#16-this-binding): `new` > explicit (`call`/`apply`/`bind`) > implicit (`obj.fn()`) > default (`undefined` in strict mode); arrows inherit lexical `this`.
17. [Prototypes, the Prototype Chain & Classes](#17-prototypes-and-classes): `[[Prototype]]` delegation chain, `class`/`extends`/`super`, true `#private` fields, shallow `Object.freeze`, `Object.create(null)`.
18. [`Map`, `Set`, `WeakMap`, `WeakSet` & Symbols](#18-collections-and-symbols): `Map` for dynamic keys, `Set` + ES2025 `union`/`intersection`/`difference`, `WeakMap` for GC-safe metadata, unique `Symbol` keys.
19. [Iterators, Generators & Lazy Pipelines](#19-iterators-and-generators): `[Symbol.iterator]`, `function*` / `yield`, ES2025 `Iterator.from().filter().take()`, `for await...of` for async streams.
20. [`Proxy`, `Reflect` & Metaprogramming](#20-proxy-and-reflect): intercept `get`/`set`/`has`/`apply` traps, always pair with `Reflect.*`, keep off hot inner loops.

**Unit 5 — Concurrency, Event Loop & Async Mastery**

21. [The Event Loop: Tasks, Microtasks & Rendering](#21-event-loop): 1 macrotask → drain ALL microtasks (`Promise.then`, `queueMicrotask`) → browser render → next macrotask.
22. [Promise Combinators, Cancellation & Concurrency Control](#22-async-concurrency): `all` (fail-fast), `allSettled` (all outcomes), `race` (first settled), `any` (first fulfilled), `AbortController`, debounce/throttle, bounded pools.
23. [Web Workers, `SharedArrayBuffer` & Off-Thread JS](#23-web-workers): background OS threads with no DOM access; `postMessage` clone vs O(1) Transferable `ArrayBuffer` vs `SharedArrayBuffer` + `Atomics`.

**Unit 6 — Specialized Built-ins, Internals, Runtimes & Production**

24. [Numbers, `BigInt`, Binary Data, RegExp & `Intl`](#24-numbers-binary-regex-intl): `BigInt` for >`2^53 - 1`, `ArrayBuffer`/`Uint8Array`, avoid `/g` with `.test()` and ReDoS, format with `Intl`.
25. [Engine Internals, Memory & Garbage Collection](#25-engine-and-memory): V8 Ignition → Sparkplug → Maglev → TurboFan; consistent object shapes = fast Hidden Classes; generational GC; watch for detached DOM and unbounded caches.
26. [Browser Storage, Realtime & DOM Performance](#26-browser-storage-and-perf): `localStorage` (small prefs), `IndexedDB` (large/offline), `HttpOnly` Cookies (auth); SSE (1-way) vs WebSocket (2-way); batch DOM reads then writes.
27. [Node.js Essentials](#27-nodejs-essentials): `node:` prefix, async `node:fs/promises`, Streams + `pipeline()` for backpressure, `EventEmitter`, graceful `SIGTERM` shutdown.
28. [Testing, Tooling & Modern Ecosystem](#28-testing-and-tooling): `node --test` + `node:assert/strict`, fake timers, ESLint + Prettier + TypeScript, lockfiles + `npm ci`, Vite/esbuild bundling.
29. [JavaScript Security & Performance Patterns](#29-security-and-performance): prevent XSS (`textContent` + CSP), Prototype Pollution (block `__proto__` / use `Map`), never `eval()`, fix O(N²) loops with `Map`.

#### Syntax, Commands and Templates

```javascript
// 1. Safe fetch with timeout and res.ok check
async function fetchJson(url, { signal, timeoutMs = 5000 } = {}) {
  const sig = signal ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs);
  const res = await fetch(url, { signal: sig });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json();
}

// 2. Non-mutating numeric sort & grouping
const sorted = books.toSorted((a, b) => a.price - b.price);
const byCat = Object.groupBy(books, (b) => b.category);

// 3. Lazy iterator pipeline (ES2025, zero intermediate arrays)
const top3 = Iterator.from(books).filter((b) => b.stock > 0).map((b) => b.title).take(3).toArray();

// 4. Event delegation (browser)
// list.addEventListener("click", (e) => {
//   const btn = e.target.closest("button[data-id]");
//   if (btn) handleBook(btn.dataset.id);
// });

// 5. CLI commands (Node.js)
// node --test                  # run built-in test runner
// node --watch app.js          # restart automatically on file change
// node --inspect app.js        # attach Chrome DevTools / VS Code debugger
// npm ci                       # deterministic clean install from lockfile
```

#### Numbers, Defaults and Limits

1. **8 exact falsy values**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.
2. **Safe integer range (`Number`)**: `-(2^53 - 1)` to `+(2^53 - 1)` (`±9,007,199,254,740,991`).
3. **Browser frame budget (60Hz)**: `16.67 ms` per frame (keep main-thread tasks under `50 ms` for responsive input).
4. **Nested timer clamp (WHATWG HTML)**: `>= 4 ms` after 5 nested `setTimeout` calls.
5. **Browser storage limits**: Cookies `~4 KB` per cookie; `localStorage` / `sessionStorage` `~5 MB` per origin (synchronous); `IndexedDB` tens of MBs to GBs (asynchronous).

#### When You See X, Use Y

1. **Variable that never gets reassigned** → `const` (switch to `let` only when needed; never `var`).
2. **Fallback that must keep `0`, `""`, or `false`** → `value ?? fallback` (not `||`).
3. **Deep clone of nested objects/arrays/Maps/Dates** → `structuredClone(obj)` (not `{ ...obj }` or JSON round-trip).
4. **Sort numbers without mutating the original array** → `arr.toSorted((a, b) => a - b)`.
5. **Dynamic user keys, non-string keys, or frequent deletes** → `new Map()` (not `{}`).
6. **Unique items or set math (union/intersection/difference)** → `new Set()`.
7. **Attach metadata/cache to DOM nodes or objects without leaking** → `new WeakMap()`.
8. **First `k` matches from a huge or infinite sequence** → `Iterator.from(src).filter(...).take(k).toArray()`.
9. **Independent async operations** → `Promise.all([...])` (or `Promise.allSettled([...])` if partial failures are allowed).
10. **Cancel stale `fetch` / search request** → `AbortController` + `signal`.
11. **Heavy CPU work (>50 ms)** → Web Worker (browser) or `node:worker_threads` (Node.js).
12. **One-way live updates from server** → Server-Sent Events (`EventSource`); **two-way realtime** → `WebSocket`.
13. **Large file (>50 MB) in Node.js** → `fs.createReadStream()` + `stream.promises.pipeline()`.
14. **Render user text safely into DOM** → `el.textContent` (never `el.innerHTML`).

#### Easily Confused Terms

1. **`undefined` vs `null`**: `undefined` = uninitialised/missing (default by engine); `null` = intentionally empty (set by developer).
2. **`===` vs `==` vs `Object.is`**: `===` has no type coercion (`NaN !== NaN`); `==` coerces types; `Object.is` matches `===` except `Object.is(NaN, NaN)` is `true` and `Object.is(+0, -0)` is `false`.
3. **`||` vs `??`**: `||` falls back on any falsy value (`0`, `""`, `false`); `??` falls back only on `null` or `undefined`.
4. **`for...of` vs `for...in`**: `for...of` iterates **values** of iterables; `for...in` iterates enumerable **property names** (including inherited ones).
5. **Microtask vs Macrotask**: ALL queued microtasks (`Promise.then`, `await`, `queueMicrotask`) drain immediately after the current stack empties, before the next macrotask (`setTimeout`, click, I/O) or repaint.
6. **`Promise.all` vs `Promise.allSettled`**: `all` rejects immediately on the first failure; `allSettled` waits for all and never rejects.
7. **`Promise.race` vs `Promise.any`**: `race` settles on the first fulfilled **or** rejected promise; `any` resolves on the first **fulfilled** promise.
8. **Debounce vs Throttle**: debounce resets its timer on every event and fires once after silence; throttle fires at most once per fixed interval.
9. **Shallow copy vs Deep copy**: `{ ...obj }` shares nested object references; `structuredClone(obj)` clones nested structures independently.
10. **`preventDefault()` vs `stopPropagation()`**: `preventDefault` cancels the browser's default action; `stopPropagation` stops bubbling to parent listeners.

#### Common Mistakes and Fixes

1. **Symptom: `[10, 2, 1].sort()` returns `[1, 10, 2]` and mutates the array.** Cause: default sort compares UTF-16 strings in place. Fix: `arr.toSorted((a, b) => a - b)`.
2. **Symptom: `fetch()` `.catch()` never runs on HTTP 404 or 500.** Cause: `fetch` only rejects on network errors. Fix: ``if (!res.ok) throw new Error(`HTTP ${res.status}`)``.
3. **Symptom: `0 || 10` returns `10` instead of `0`.** Cause: `0` is falsy. Fix: use nullish coalescing `0 ?? 10`.
4. **Symptom: `this` is `undefined` inside a callback or detached method.** Cause: detaching `obj.method` loses implicit binding. Fix: use an arrow callback `() => obj.method()` or `obj.method.bind(obj)`.
5. **Symptom: `0.1 + 0.2 === 0.3` is `false`.** Cause: IEEE-754 binary floating-point representation. Fix: store money as integer cents (`3200`) or compare with tolerance (`Math.abs(a - b) < 1e-9`).
6. **Symptom: `const copy = { ...order }; copy.items.push(x)` mutates `order.items`.** Cause: spread is a shallow copy. Fix: copy nested paths or use `structuredClone(order)`.
7. **Symptom: `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` prints `3, 3, 3`.** Cause: `var` shares one binding across iterations. Fix: use `let i`.
8. **Symptom: `/JS/g.test("JS")` alternates `true`, `false`, `true`.** Cause: `/g` advances `regex.lastIndex`. Fix: omit `g` when using `.test()`.

#### Also Good to Know

Minor and left-out areas that did not need their own crash-course topic, and when they matter:

1. **ECMAScript 2026 (June 2026) new additions**: `Array.fromAsync`, `Error.isError`, `Math.sumPrecise`, `Uint8Array` Base64/hex methods (`toBase64`, `fromBase64`, `toHex`, `fromHex`), `Iterator.concat`, `JSON.parse` source text access / `JSON.rawJSON`, and `Map`/`WeakMap` `getOrInsert` & `getOrInsertComputed`.
2. **Upcoming ECMAScript 2027 highlights**: `Temporal` (modern immutable date/time/timezone API replacing `Date`) and Explicit Resource Management (`using` / `await using` for deterministic cleanup).
3. **Automatic Semicolon Insertion (ASI)**: JS inserts semicolons at line breaks, except when the next line starts with `(`, `[`, `` ` ``, `+`, `-`, or `/` — use Prettier or consistent semicolons so ASI never bites you.
4. **Tagged template literals (``tag`...` ``) & `String.raw`**: powers safe SQL builders, GraphQL queries, and CSS-in-JS by receiving literal chunks and interpolated values separately.
5. **Bitwise operators (`&`, `|`, `^`, `<<`, `>>`, `>>>`)**: coerce operands to 32-bit signed integers; useful for bitmasks, permissions flags, and binary protocol parsing.
6. **`WeakRef` & `FinalizationRegistry`**: low-level weak object references and GC finaliser callbacks — avoid in application code unless building specialised caches or WASM/native resource wrappers.
7. **Left out of this crash course**: sloppy-mode quirks (`with`, `arguments.callee`, legacy octal literals — forbidden in strict mode/ESM), legacy module loaders (AMD, UMD, RequireJS — superseded by ESM), deprecated browser APIs (`XMLHttpRequest`, `document.write` — superseded by `fetch` and modern DOM APIs), and UI frameworks (React, Angular, Vue — covered in dedicated courses).

#### Where to Go Next

1. [JavaScript Course](javascript-course.html): the full 52-topic deep-dive course on this site (with 147 worked questions, 132 code-synced animations, 152 diagrams, and the complete Live Book Search case study).
2. [Programming Languages Catalog](../programming-languages.html): all language courses on TechToday, including Python.
3. [React Stack Course](../../react-stack/react-stack-course.html): build component-driven UIs with modern JavaScript.
4. [MERN Stack Course](../../mern-stack/mern-stack-course.html): the same bookshop built end-to-end with Node.js, Express, MongoDB and React.
5. [Web Security Course](../../web-security/web-security-course.html): XSS, CSRF, CSP, cookies and browser defences in depth.
6. [ECMAScript 2026 Language Specification (ECMA-262)](https://tc39.es/ecma262/2026/): the authoritative official standard.
7. [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) & [MDN JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference): the best day-to-day API reference and browser compatibility tables.
8. [WHATWG HTML Standard — Event Loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops): the exact browser task, microtask and rendering model.
9. [Node.js Documentation](https://nodejs.org/api/): official reference for `node:fs`, streams, `node:test`, workers and built-ins.
10. [V8 Blog](https://v8.dev/blog): deep dives from the V8 team on JIT tiers, Hidden Classes and GC.
