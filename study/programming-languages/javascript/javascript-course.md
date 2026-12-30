<!--
Source: javascript-course.html
Title: JavaScript Course | TechToday
Description: A complete JavaScript course from everyday fundamentals (types, scope, arrays, functions, async/await, modules, DOM) to engine internals, closures, prototypes, Proxy & Reflect, the event loop, Web Workers, Node.js, and testing.
Stylesheets: javascript-study.css, ../../../site-header.css
Scripts: javascript-diagrams.js, javascript-viz.js, javascript-study.js
-->

<a id="javascript-course"></a>

# JavaScript

Updated on 29 Dec 2026

This course runs from everyday JavaScript fundamentals to engine internals and production engineering on one page. Start with **Basic** (Topics 1–16) to become productive in browsers and Node.js, then continue into **Advanced** (Topics 17–46) once the everyday syntax feels natural. Every teaching topic ends with worked questions, so try to answer before you open the solution. Press **Play** on the interactive animations to watch each mechanism step through in real time. The code was run with Node.js 26; features that are newer than Node.js 22 are marked.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [What JavaScript Is — Engines, Runtimes & How It Runs](#1-what-javascript-is)
2. [Values, Primitive Types & `typeof`](#2-values-and-types)
3. [Variables, Scope & the Temporal Dead Zone](#3-variables-and-scope)
4. [Operators, Truthiness & the Two Equalities](#4-operators-and-equality)
5. [Strings, Numbers & Template Literals](#5-strings-and-numbers)
6. [Control Flow & Loops](#6-control-flow-and-loops)
7. [Objects & References](#7-objects-and-references)
8. [Arrays & the Essential Array Methods](#8-arrays-and-methods)
9. [Functions, Parameters & Arrow Functions](#9-functions-and-arrows)
10. [Destructuring, Rest & Spread](#10-destructuring-rest-spread)
11. [Errors & Exception Handling](#11-errors-and-exceptions)
12. [Promises & `async` / `await` Basics](#12-promises-and-async-basics)
13. [Modules (`import` / `export`)](#13-modules-basics)
14. [The Browser — DOM & Events Basics](#14-dom-and-events-basics)
15. [Fetching Data with `fetch` & JSON](#15-fetch-and-json)
16. [Basic Recap](#16-basic-recap)

**Advanced**

17. [Syntax, Statements, Expressions & ASI](#17-syntax-and-asi)
18. [Execution Contexts & the Call Stack](#18-execution-contexts-and-call-stack)
19. [Scope Chain & Closures In Depth](#19-scope-chain-and-closures)
20. [`this` — The Four Binding Rules](#20-this-binding)
21. [Objects & Property Descriptors](#21-property-descriptors)
22. [Prototypes & the Prototype Chain](#22-prototypes-and-chain)
23. [Classes, Inheritance & Private Fields](#23-classes-and-private-fields)
24. [Copying, Immutability & Equality Deep Dive](#24-copying-and-immutability)
25. [`Proxy` & `Reflect`](#25-proxy-and-reflect)
26. [`Map`, `Set`, `WeakMap` & `WeakSet`](#26-map-set-weak-collections)
27. [Symbols & Well-Known Symbols](#27-symbols)
28. [Iterators & Generators](#28-iterators-and-generators)
29. [Numbers, Floating Point, `BigInt` & TypedArrays](#29-numbers-bigint-typedarrays)
30. [Regular Expressions](#30-regular-expressions)
31. [Dates, JSON & `Intl`](#31-dates-json-intl)
32. [The Event Loop — Tasks, Microtasks & Rendering](#32-event-loop)
33. [Callbacks & Inversion of Control](#33-callbacks-and-ioc)
34. [Promises In Depth](#34-promises-in-depth)
35. [`async` / `await` Internals & Pitfalls](#35-async-await-internals)
36. [Concurrency Patterns, Async Iteration & Cancellation](#36-concurrency-and-cancellation)
37. [Web Workers & Off-Thread Parallelism](#37-web-workers)
38. [Modules In Depth — ESM vs CommonJS](#38-modules-in-depth)
39. [Memory, Garbage Collection & Leaks](#39-memory-and-gc)
40. [DOM Performance, Events & Fetch In Depth](#40-dom-and-fetch-in-depth)
41. [Node.js Essentials](#41-nodejs-essentials)
42. [Tooling, Testing & Debugging](#42-tooling-testing-debugging)
43. [Performance Patterns & Pitfalls](#43-performance-patterns)
44. [Case Study: The Live Book Search](#44-case-study)
45. [How to Approach Different Kinds of JavaScript Problems](#45-how-to-approach)
46. [Mental Models & Visualisation Guide](#46-mental-models)
47. [Tips, Heuristics & Common Pitfalls](#47-tips-and-pitfalls)
48. [Cheat Sheet, Templates & Where to Go Next](#48-cheat-sheet)
---

<a id="basic"></a>

## Basic

The everyday fundamentals you touch every week — types, scope, functions, arrays, async/await, modules, and the browser. If you stop after Topic 16, you can read, write, and ship clean modern JavaScript.

<a id="unit-1"></a>

## Unit 1 — Language Core

How JavaScript executes, how values and variables behave, and how to control program flow without falling into classic traps.

<a id="1-what-javascript-is"></a>

## 1. What JavaScript Is — Engines, Runtimes & How It Runs

### Theory

- **Execution model** `Single-threaded + event loop` <!-- great -->
- **Typing** `Dynamic & weakly typed` <!-- ok -->
- **Specification** `ECMAScript, a new edition every June (ES2026)` <!-- good -->
- **Global object** `globalThis` <!-- great -->

JavaScript is a high-level, garbage-collected, dynamically typed language defined by the **ECMAScript** specification. A crucial mental distinction makes the rest of the language immediately legible: the **engine** (such as V8 in Chrome/Node.js, SpiderMonkey in Firefox, or JavaScriptCore in Safari) only executes pure ECMAScript — variables, functions, objects, Promises, and garbage collection. Everything that touches the outside world (`fetch`, `setTimeout`, the DOM, `fs`, sockets) is provided by the **runtime** (the browser, Node.js, Deno, or Bun) wrapping that engine.

> **Analogy** 🎬
>
> **Picture it — a car engine on a test stand vs inside a car**
>
> V8 is the engine on a test stand: it burns fuel (your JS code) and spins a shaft (executes computations), but it has no steering wheel, headlights, or GPS. The browser and Node.js are two different cars built around the same engine — one gives you a windshield and pedals (the DOM and `fetch`), the other gives you a cargo bed and towing hitch (the filesystem and HTTP servers).

> **Diagram:** `engine-inside-runtime` — The engine runs your code; the runtime adds fetch, timers and the DOM. Runtime (browser or Node.js) → Web / Node APIs, event loop, task and microtask queues → inside it the engine: parser → bytecode → JIT machine code, plus the call stack and the heap.

*An engine executes ECMAScript; the runtime supplies I/O APIs and the event loop.*

```javascript
// globalThis works identically in browsers, Node.js, Deno, and Web Workers
console.log(typeof globalThis);   // object
// setTimeout comes from the runtime, not the ECMAScript spec itself
console.log(typeof setTimeout);   // function
```

```bash
# Run any JavaScript file directly with Node.js
node app.js
```

#### When to Use It & How to Approach Problems with It

1. **Is something missing, like `fetch`, `fs` or the DOM?** Ask whether it comes from the engine or the runtime. The engine only runs ECMAScript.
2. **Code moves from the browser to Node.js?** The language stays the same. Check every API that touches the outside world.
3. **Many network requests at once?** Start them all and let one thread wait. Non-blocking I/O is what JavaScript does by default.
4. **A long calculation on the main thread?** One thread runs your code, so nothing else runs until it ends. See [topic 32](#32-event-loop).

- **Strength — Runs everywhere with zero install** Every browser ships a JIT-compiled JS engine, and Node.js/Bun/Deno run the same language on servers and CLIs.
- **Strength — Non-blocking I/O by default** Async APIs keep one thread serving thousands of concurrent network requests or 60 fps UI frames.
- **Weakness — Single main thread** Heavy synchronous CPU loops freeze both browser rendering and Node.js request handling unless offloaded to Workers.
- **Weakness — Runtime differences** `document` and `window` exist in browsers, `process` and `node:fs` exist in Node.js — always know which runtime owns an API.

> **Warning**
>
> Classic `<script>` tags run in sloppy mode where assigning to an undeclared variable silently creates a global property. Always use ES modules (`<script type="module">` or `"type": "module"` in `package.json`), which enable `"use strict"` automatically.

#### What happens to your code before it runs

1. **Parse:** the engine reads the text and builds a syntax tree. A syntax error stops the whole file here, before any line runs.
2. **Compile to bytecode:** a compact form that starts quickly.
3. **Run and watch:** the engine counts which functions run often and which types they see.
4. **Compile hot code to machine code:** the just-in-time (JIT) compiler assumes the types stay the same. If a function suddenly gets a different type, the engine throws the fast version away and falls back. That is called **deoptimisation**.

> **Diagram:** `source-to-machine-code` — From text to machine code: hot functions get compiled, surprises fall back. `add(1, 2)` source text → parse (syntax tree) → bytecode → run and watch → machine code that assumes numbers; `add("1", 2)` → deoptimise → back to bytecode.

> **Interactive animation:** `jit-pipeline` — rendered by the page script in the HTML version.

#### What each yearly edition added

JavaScript gets a new edition every June. You do not need to memorise the years, but these names appear in job interviews and release notes:

1. **ES2015 (ES6):** `let` / `const`, arrow functions, classes, modules, promises, destructuring.
2. **ES2017–ES2020:** `async` / `await`, object spread, `?.` and `??`, `BigInt`, dynamic `import()`.
3. **ES2022–ES2023:** `#private` fields, top-level `await`, `.at()`, `Error.cause`, `.toSorted()`.
4. **ES2024:** `Object.groupBy()`, `Promise.withResolvers()`, the regex `v` flag.
5. **ES2025:** iterator helpers, `Set` methods such as `.union()`, `RegExp.escape()`, `Promise.try()`, JSON modules.
6. **ES2026:** `Map.prototype.getOrInsert()`, `Array.fromAsync()`, `Error.isError()`, `Math.sumPrecise()`, base64 for `Uint8Array`.
7. **Finished, planned for ES2027:** `Temporal` dates and `using` for automatic cleanup.

> **Tip**
>
> A feature in the standard is not automatically in your users' browsers. Check the compatibility table on MDN, and test with `typeof` before you use something new.

### Questions

1. What is the difference between ECMAScript, V8, and Node.js?

#### 1. Spec, Engine and Runtime **Only one is a spec**

ECMAScript is the written language specification maintained by TC39. V8 is a C++ engine that implements ECMAScript (parsing, bytecode interpretation, JIT compilation, and garbage collection). Node.js is a server-side runtime that embeds V8 alongside `libuv` (an event loop and OS thread pool) and APIs like `fs`, `http`, and `process` that do not exist in ECMAScript itself.

2. How can one thread download three files at once?

JavaScript is single-threaded. How can it download three files at the same time?

#### 1. Hand Off the Waiting **Parallel waiting, one thread**

Your **code** runs on one thread, but the waiting does not. The runtime hands network work to the browser or the operating system, which can handle many downloads at once. When data arrives, the runtime puts a callback in a queue and your single thread picks it up. So waiting happens in parallel, and running JavaScript does not.

```javascript
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const start = Date.now();
await Promise.all([wait(50), wait(50), wait(50)]);
console.log(Date.now() - start < 120);   // true
```

> **Interactive animation:** `q-1-three-downloads`

<a id="2-values-and-types"></a>

## 2. Values, Primitive Types & `typeof`

### Theory

- **Primitives** `7 immutable types` <!-- great -->
- **Objects** `Mutable by reference` <!-- ok -->
- **Historic bug** `typeof null === "object"` <!-- bad -->
- **Array check** `Array.isArray(x)` <!-- great -->

In JavaScript, **values have types, variables do not**. A variable can hold a number now and a string later. Every value falls into one of two worlds: the **7 primitives** (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`), which are immutable, and **objects** (plain objects, arrays, functions, dates, maps, sets, regexes), which are mutable. Assigning or passing an object copies the **reference**, not the object, so two variables can lead to the same object.

> **Analogy** 🎬
>
> **Picture it — photocopies vs shared Google Docs**
>
> Primitives are like handing someone a printed sheet of paper: if they scribble on their copy, yours stays untouched. Objects are like sharing a Google Doc link: if they edit the document through their link, you see the change through yours.

> **Diagram:** `primitive-or-object-typeof` — Every value is a primitive or an object, and `typeof` is wrong twice. A value → one of 7 immutable primitives (`"hi"` → `"string"`, `42` → `"number"`, … `null` → `"object"`, wrong) or a mutable object (`{}` → `"object"`, `() => {}` → `"function"`, `[1, 2]` → `"object"`, wrong).

```javascript
// The 6 primitives where typeof tells the truth
console.log(
  typeof "hi",         // string
  typeof 42,           // number
  typeof 42n,          // bigint
  typeof true,         // boolean
  typeof undefined,    // undefined
  typeof Symbol("id")  // symbol
);
// string number bigint boolean undefined symbol

// Historic 1995 bug: null reports "object"
console.log(typeof null);                  // object

// Objects, arrays, and functions
console.log(typeof {}, typeof [], typeof (() => {}));
// object object function

// Always use Array.isArray() to test for arrays
console.log(Array.isArray([1, 2]), Array.isArray({}));
// true false
```

#### When to Use It & How to Approach Problems with It

1. **Is it really a plain object?** `typeof` says `"object"` for `null` and arrays too. Check `val === null` and `Array.isArray(val)` first.
2. **A function changed your data?** Objects are passed as a copy of the reference. Mutation reaches the caller, reassignment does not. See [topic 7](#7-objects-and-references).
3. **No value on purpose?** Set `null`. Leave `undefined` to mean that nobody set it.
4. **Text that should be a number?** Convert it explicitly, so the reader can see it happen. Never use `new String`.

- **Strength — Simple mental model** Only 7 primitive types exist; everything else is an object.
- **Weakness — `typeof` has two sharp edges** `typeof null` returns `"object"`, and `typeof []` also returns `"object"`. Check `val === null` and `Array.isArray(val)` instead.

> **Warning**
>
> `undefined` means "not yet assigned" (the engine's default for missing arguments, uninitialized variables, and missing object properties). `null` means "intentionally empty" (a value you explicitly set). To say "no value on purpose", prefer `null`, so readers can tell it apart from "nobody set this".

#### Converting between types on purpose

Convert explicitly, so the reader can see it. The three functions you need are `Number()`, `String()` and `Boolean()`.

```javascript
console.log(Number("42"), Number(""), Number("4x"));      // 42 0 NaN
console.log(Number(null), Number(undefined));             // 0 NaN
console.log(String(null), String([1, 2]), String({}));    // null 1,2 [object Object]
console.log(Boolean("0"), Boolean(""), Boolean([]));      // true false true

// + joins when either side is a string; the other operators convert to numbers
console.log("5" + 3, "5" - 3, 1 + 2 + "3");               // 53 2 33
```

> **Diagram:** `plus-joins-minus-converts` — With a string, `+` joins; every other operator converts to numbers. `"5" + 3` → `String(3)` → `"53"`. `"5" - 3` → `Number("5")` → `2`.

> **Interactive animation:** `plus-operator` — rendered by the page script in the HTML version.

### Questions

1. Check that `x` is a plain object, not `null` or an array

How do you reliably check if a value `x` is a plain non-null object (not `null` and not an array)?

#### 1. Rule Out Both Traps **typeof alone misleads**

Because `typeof null === "object"` and `typeof [] === "object"`, you must rule out both `null` and arrays explicitly.

```javascript
function isPlainObject(x) {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

console.log(isPlainObject({ a: 1 }));  // true
console.log(isPlainObject(null));      // false
console.log(isPlainObject([1, 2]));    // false
console.log(isPlainObject("hi"));      // false
```

2. A function changes its parameter. When does the caller see the change?

#### 1. Copy of the Reference **Mutation yes, reassignment no**

The function receives a copy of the **reference**. Changing a property goes through that reference to the shared object, so the caller sees it. Assigning a new value to the parameter only points the local variable somewhere else.

```javascript
function rename(user) {
  user.name = "Grace";      // changes the shared object
  user = { name: "Zoe" };   // moves the local variable only
}

const person = { name: "Ada" };
rename(person);
console.log(person.name);   // Grace
```

> **Interactive animation:** `q-2-change-parameter`

3. What is the difference between `"hi"` and `new String("hi")`?

#### 1. Primitive Versus Wrapper Object **Never use `new String`**

The first is a primitive and the second is an object that wraps one. Two wrapper objects are never equal, and a wrapper around `false` is truthy. Never write `new String`, `new Number` or `new Boolean`. Calling them **without** `new` is fine and converts a value.

```javascript
console.log(typeof "hi", typeof new String("hi"));    // string object
console.log(new String("hi") === new String("hi"));   // false
console.log(Boolean(new Boolean(false)));             // true
```

<a id="3-variables-and-scope"></a>

## 3. Variables, Scope & the Temporal Dead Zone

### Theory

- **Default choice** `const` <!-- great -->
- **Reassignable** `let` (block-scoped) <!-- good -->
- **Legacy** `var` (function-scoped, avoid) <!-- bad -->
- **TDZ error** `ReferenceError` <!-- ok -->

Modern JavaScript gives you `const` and `let`, both **block-scoped** — they live only inside the nearest `{ ... }` block (`if`, `for`, function, or bare block). The legacy `var` keyword ignores block boundaries and scopes to the entire enclosing function (or global scope), which caused decades of loop bugs. Every declaration is registered when its scope starts (hoisting), but `let` and `const` stay uninitialized in the **Temporal Dead Zone (TDZ)** until execution reaches their declaration line.

> **Analogy** 🎬
>
> **Picture it — a reserved restaurant table**
>
> With `var`, the host seats you immediately at an empty plate (`undefined`) before the kitchen opens. With `let`/`const`, the table has a "Reserved" sign on it from the moment you enter the room (hoisted), but sitting down before your reservation time gets you kicked out with a `ReferenceError` (TDZ).

> **Diagram:** `var-function-let-block` — `let` and `const` stay inside their block; `var` leaks to the whole function. Inside `if (true) { var a = 1; let b = 2; }` → after the block `console.log(a)` → `1`, `console.log(b)` → `ReferenceError`.

> **Diagram:** `tdz-timeline` — Hoisted but not ready: `let` sits in the dead zone until its line runs. Scope starts → `var nick` is `undefined`, `let age` throws `ReferenceError` → declaration line runs → `'Ada'` and `36`.

> **Interactive animation:** `hoisting` — rendered by the page script in the HTML version.

```javascript
const taxRate = 0.08;
let total = 100;
total += total * taxRate;
console.log(total);        // 108

// const freezes the binding (reassignment), NOT the object's contents
const user = { name: "Ada" };
user.name = "Grace";
console.log(user.name);    // Grace

// Reassigning a const binding throws:
// user = {};              // TypeError: Assignment to constant variable.
```

#### When to Use It & How to Approach Problems with It

1. **Declaring a new name?** Start with `const`. Switch to `let` only when you have to reassign it, and avoid `var`.
2. **Timers in a loop all print the last number?** Look for `var`. `let` gives each iteration a fresh binding. More in [topic 19](#19-scope-chain-and-closures).
3. **`ReferenceError` although an outer variable has that name?** An inner `let` or `const` shadows it and is not initialised yet.
4. **Must an object stay unchanged?** `const` only stops reassignment. Use `Object.freeze()` or update by making a copy.

- **Strength — `const` by default reduces mental load** Readers immediately know the variable name will never be pointed at a different value.
- **Weakness — `const` does not mean immutable** Mutating properties of a `const` object or pushing into a `const` array is completely legal. Use `Object.freeze()` or immutable updates when you need value immutability.

> **Warning**
>
> Reading a `let` or `const` variable before its declaration line throws `ReferenceError: Cannot access '...' before initialization` — even if an outer scope has a variable with the same name, because the inner binding shadows the outer one for the entire block.

### Questions

1. Why do timers in a `var` loop print 3, 3, 3, but `let` prints 0, 1, 2?

Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print `3, 3, 3`, whereas changing `var` to `let` prints `0, 1, 2`?

#### 1. Fresh Binding per Iteration **One shared `i` or three**

Because `var` creates a single function-scoped binding `i` shared by all three callbacks; by the time the timers fire, the loop has finished and `i` is `3`. With `let`, JavaScript creates a fresh block-scoped binding `i` on every iteration, so each callback closes over its own iteration's value (`0`, `1`, `2`).

```javascript
// Using let creates a new binding per iteration
const fns = [];
for (let i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map((fn) => fn()));   // [ 0, 1, 2 ]
```

> **Interactive animation:** `q-3-loop-timers`

2. What does this print, and why does it not print the outer value?

#### 1. Inner Name Shadows Block **Throws before assignment**

The inner `const` belongs to the whole block, including the lines above it. From the start of the block, `price` means the inner variable, which has no value yet. So reading it throws, although an outer `price` exists.

```javascript
const price = 10;
try {
  console.log(price);
  const discount = price;
} catch (err) {
  console.log(err.name);
}
// 10

try {
  console.log(cost);        // the block's own `cost`, still in the TDZ
  const cost = 5;
} catch (err) {
  console.log(err.name);    // ReferenceError
}
```

3. What is the difference between `undefined`, "not defined" and the Temporal Dead Zone?

#### 1. Separate Value From Errors **One value, two errors**

1. **`undefined`** is a value. The variable exists and nothing was assigned.
2. **"x is not defined"** is a `ReferenceError`: no such variable exists in any scope.
3. **"Cannot access 'x' before initialization"** is also a `ReferenceError`: the variable exists, but its `let`, `const` or `class` line has not run yet.

```javascript
let empty;
console.log(empty);              // undefined
console.log(typeof notDeclared); // undefined

try { notDeclared; } catch (err) { console.log(err.message); }   // notDeclared is not defined
```

<a id="4-operators-and-equality"></a>

## 4. Operators, Truthiness & the Two Equalities

### Theory

- **Strict equality** `===` (no coercion) <!-- great -->
- **Loose equality** `==` (coerces types) <!-- bad -->
- **Nullish coalescing** `??` (only `null`/`undefined`) <!-- great -->
- **Optional chaining** `?.` (safe property access) <!-- great -->

JavaScript has two equality operators: **strict equality (`===`)** compares type and value directly with zero surprises, while **loose equality (`==`)** runs a complex type-coercion algorithm before comparing. In conditions (`if`, `&&`, `||`), every value is evaluated as truthy or falsy — only **8 values are falsy**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN`. Everything else (including `[]`, `{}`, and `"0"`) is truthy.

> **Analogy** 🎬
>
> **Picture it — a strict customs officer vs a helpful translator**
>
> `===` is a strict customs officer: if your passport says `"5"` (string) and the list says `5` (number), you don't match. `==` is an over-eager translator who tries to convert both sides until they look alike — which is how `"" == 0` and `[] == ![]` end up `true`.

> **Diagram:** `strict-vs-loose-steps` — `5 == "5"` is true because `==` converts first; `===` stops at the type check. Strict: `5 === "5"` → same type? no → `false`. Loose: `5 == "5"` → same type? no → `Number("5")` → `5 == 5` → `true`.

> **Interactive animation:** `coercion` — rendered by the page script in the HTML version.

```javascript
// Strict vs loose equality
console.log(5 === "5", 5 == "5");                 // false true
console.log(null == undefined, null === undefined); // true false

// || falls back on ANY falsy value (including 0 and ""); ?? only on null/undefined
console.log(0 || "fallback", 0 ?? "fallback");    // fallback 0
console.log("" ?? "fallback", undefined ?? "fallback");
//  fallback

// Optional chaining short-circuits to undefined instead of throwing TypeError
const cfg = { retry: { count: 0 } };
console.log(cfg.retry?.count, cfg.timeout?.ms);   // 0 undefined
```

> **Diagram:** `or-vs-nullish-table` — `||` replaces every falsy value; `??` replaces only `null` and `undefined`. `0` → `||` gives `"fallback"`, `??` keeps `0`. `""` → `||` gives `"fallback"`, `??` keeps `""`. `null` and `undefined` → both give `"fallback"`.

#### When to Use It & How to Approach Problems with It

1. **Comparing two values?** Use `===`. The one common exception is `x == null`, which matches both `null` and `undefined`.
2. **Setting a default?** If `0` or `""` is a valid value, use `??`, not `||`.
3. **Reading a deep property that may be missing?** Use `?.` and add `??` for the fallback.
4. **A condition behaves strangely?** Check the falsy list. `[]`, `{}` and `"0"` are all truthy. To test for `NaN`, use `Number.isNaN(x)`.

- **Strength — `??` and `?.` eliminate defensive boilerplate** You can safely read deep nested properties and apply defaults without clobbering `0`, `false`, or `""`.
- **Weakness — `||` silently breaks on `0` and `""`** Using `count || 10` when `count` is legitimately `0` overwrites it with `10`. Always reach for `??` for defaults.

> **Warning**
>
> `NaN === NaN` is `false` — `NaN` is the only value in JavaScript not equal to itself. Always test for it with `Number.isNaN(x)` (not the global `isNaN(x)`, which coerces `"hello"` to `NaN` and returns `true`).

#### Logical assignment

`??=`, `||=` and `&&=` assign only when the left side asks for it. `??=` is the one you will use most: fill in a value only if it is missing.

```javascript
const options = { retries: 0, name: "" };
options.retries ??= 3;       // 0 is a real value, keep it
options.timeout ??= 5000;    // missing, so set it
options.name ||= "guest";    // empty text counts as missing here
console.log(options);        // { retries: 0, name: 'guest', timeout: 5000 }
```

> **Warning**
>
> `a?.b.c` protects only against `a` being missing. If `a` exists but `a.b` does not, it still throws. Write `a?.b?.c` when either one can be missing. Do not add `?.` everywhere: it hides the bug when a value should always be there.

### Questions

1. When is `x == null` actually idiomatic in JavaScript, and why?

#### 1. Loose Check for Nullish **Covers null and undefined**

In the ECMAScript spec, `null` and `undefined` are loosely equal to each other and to *nothing else*. So `x == null` is a concise, safe check for "is `x` either `null` or `undefined`?" — equivalent to `x === null || x === undefined`. For every other comparison, use `===`.

```javascript
const checkNullish = (x) => x == null;
console.log(checkNullish(null));       // true
console.log(checkNullish(undefined));  // true
console.log(checkNullish(0));          // false
console.log(checkNullish(""));         // false
```

2. Predict each line: `[] + []`, `[] == false`, `null >= 0`, `null == 0`.

#### 1. Trace the Coercion Rules **Just use `===`**

An array turns into text by joining its items, so `[] + []` is an empty string, and `[] == false` compares `0` with `0`. For `null`, the operators `>` `<` `>=` `<=` convert it to `0`, but `==` has a special rule: `null` equals only `null` and `undefined`. The lesson is not to learn the table, but to use `===` and convert values yourself.

```javascript
console.log(JSON.stringify([] + []));   // ""
console.log([] == false);               // true
console.log(null >= 0, null == 0);      // true false
```

> **Interactive animation:** `q-4-coercion-trace`

3. What does `a && b` return?

#### 1. Return One Operand **Not a boolean**

It returns one of the two **values**, not a boolean: `a` if `a` is falsy, otherwise `b`. This is why `items.length && <List/>` shows a `0` on the page in React. Write `items.length > 0 && ...`.

```javascript
console.log(0 && "shown", 5 && "shown");   // 0 shown
```

<a id="5-strings-and-numbers"></a>

## 5. Strings, Numbers & Template Literals

### Theory

- **Strings** `Immutable UTF-16` <!-- great -->
- **Numbers** `IEEE 754 64-bit float` <!-- ok -->
- **Safe integer max** `2^53 - 1` (`Number.MAX_SAFE_INTEGER`) <!-- good -->
- **Arbitrary integers** `BigInt` (`42n`) <!-- great -->

Strings in JavaScript are immutable sequences of UTF-16 code units, and **template literals** (backticks `` `...` ``) support multi-line text and `${expression}` interpolation cleanly. JavaScript has a single `number` type for both integers and decimals (64-bit IEEE 754 floating point), plus `BigInt` (`123n`) when you need exact integers larger than `9,007,199,254,740,991` (such as 64-bit database IDs or cryptography).

> **Analogy** 🎬
>
> **Picture it — a fixed-width calculator display**
>
> Just as `1 / 3` becomes `0.3333333` in base-10, `0.1` and `0.2` are repeating fractions in base-2. A 64-bit float rounds them to the nearest binary slot, so `0.1 + 0.2` lands on `0.30000000000000004` — not a JavaScript quirk, just binary arithmetic shared by Python, Java, C, and Go.

> **Diagram:** `float-nearest-slot` — `0.1 + 0.2` lands one slot above `0.3`: a float can hold only certain values. `0.3` → stored at 0.299999999999999989; `0.1 + 0.2` → rounded to 0.300000000000000044 → one slot apart → `0.1 + 0.2 === 0.3` is `false`.

> **Interactive animation:** `float-sum` — rendered by the page script in the HTML version.

```javascript
// Template literals & everyday string methods
const item = "Coffee";
const price = 4.5;
console.log(`${item}: $${price.toFixed(2)}`);          // Coffee: $4.50
console.log("  Hello, World!  ".trim().toLowerCase()); // hello, world!
console.log("a,b,c".split(",").join(" | "));           // a | b | c

// Floating-point precision & BigInt
console.log(0.1 + 0.2);                                // 0.30000000000000004
console.log(Math.round((0.1 + 0.2) * 100) / 100);      // 0.3
console.log(9007199254740991n + 2n);                   // 9007199254740993n
```

#### When to Use It & How to Approach Problems with It

1. **Handling money?** Store integer cents and format only when you display it. Floats drift.
2. **Parsing user input?** Prefer `Number(str)`, which rejects trailing garbage. With `parseInt`, pass radix `10`.
3. **An ID or value larger than `Number.MAX_SAFE_INTEGER`?** Use `BigInt`, and convert explicitly before you mix it with `number`.
4. **Counting characters for a user?** `.length` counts UTF-16 units, so an emoji can count as 2. Count code points or graphemes.

- **Strength — Rich, non-mutating string API** Methods like `.trim()`, `.slice()`, `.includes()`, `.startsWith()`, `.replaceAll()`, and `.split()` never modify the original string.
- **Weakness — Money in floats loses pennies** Storing `$19.99` as a float leads to rounding drift. Store money as integer cents (`1999`) and format only when displaying.

> **Warning**
>
> Never mix `BigInt` and `number` in the same arithmetic expression (`1n + 1` throws `TypeError: Cannot mix BigInt and other types`). Explicitly convert with `Number(x)` or `BigInt(x)`.

#### String methods worth knowing

```javascript
const file = "report-2026.pdf";
console.log(file.at(-1), file.slice(-4));               // f .pdf
console.log(file.slice(0, 6), file.indexOf("-"));       // report 6
console.log("7".padStart(3, "0"), "=".repeat(5));       // 007 =====
console.log("a-b-a".replace("a", "x"));                 // x-b-a
console.log("a-b-a".replaceAll("a", "x"));              // x-b-x

// Sort words the way people expect
const words = ["Zoe", "ada", "Élan"];
console.log(words.toSorted());                                // [ 'Zoe', 'ada', 'Élan' ]
console.log(words.toSorted((a, b) => a.localeCompare(b)));    // [ 'ada', 'Élan', 'Zoe' ]
```

> **Diagram:** `slice-report-pdf` — Slicing `"report-2026.pdf"`: count from the front, or from the end with a minus. Indexes 0 to 14 from the front, -15 to -1 from the end → `slice(0, 6)` → `"report"`; `indexOf("-")` → `6`; `slice(-4)` → `".pdf"`; `at(-1)` → `"f"`.

### Questions

1. Why should you pass radix `10` to `parseInt(str, 10)`, or prefer `Number(str)`?

#### 1. Strict Parsing With Number **Rejects trailing garbage**

`parseInt("42px", 10)` parses leading digits and silently ignores trailing garbage (`"px"`), whereas `Number("42px")` returns `NaN` — making `Number()` safer for validating user input. Passing radix `10` to `parseInt` also avoids hex parsing surprises on strings starting with `"0x"`.

```javascript
console.log(parseInt("42px", 10));  // 42
console.log(Number("42px"));        // NaN
console.log(Number("  42  "));      // 42
```

2. Why does `"👍".length` return 2, and how do you count characters correctly?

#### 1. Count Code Points or Graphemes **UTF-16 units mislead**

`.length` counts UTF-16 units, and characters outside the basic range need two. Spreading a string walks over whole code points. Some emoji are several code points joined together, so `Intl.Segmenter` is the right tool when you must count what the user sees.

```javascript
console.log("👍".length, [..."👍"].length);   // 2 1

const count = (text) => [...new Intl.Segmenter("en").segment(text)].length;
console.log([..."👨‍👩‍👧"].length, count("👨‍👩‍👧"));     // 5 1
```

3. Why does `(1.005).toFixed(2)` give `"1.00"` instead of `"1.01"`?

#### 1. Binary Storage Rounds Down **Store money in cents**

The number 1.005 cannot be stored exactly in binary. The stored value is slightly smaller, so it rounds down. Keep money in whole cents, and format it only for display.

```javascript
console.log((1.005).toFixed(2));       // 1.00
const cents = 1999 * 3;
console.log((cents / 100).toFixed(2)); // 59.97
```

> **Interactive animation:** `q-5-tofixed-rounding`

<a id="6-control-flow-and-loops"></a>

## 6. Control Flow & Loops

### Theory

- **Iterate values** `for...of` (arrays, strings, Maps, Sets) <!-- great -->
- **Iterate keys** `Object.entries(obj)` + `for...of` <!-- great -->
- **Avoid on arrays** `for...in` (iterates string keys + inherited) <!-- bad -->
- **Switch matching** Strict `===` <!-- good -->

Control flow in JavaScript uses familiar C-style `if`/`else`, `switch`, `while`, and `for` statements, plus modern **`for...of`** for iterating over any iterable's values (arrays, strings, `Map`, `Set`). Unlike `forEach`, a `for...of` loop supports `break`, `continue`, and `await`.

> **Analogy** 🎬
>
> **Picture it — reading a playlist vs reading track numbers**
>
> `for...of` hands you each song directly (`"Track A"`, `"Track B"`). `for...in` hands you every label stuck on the album cover — including inherited labels from the prototype — as strings (`"0"`, `"1"`), which is why you should skip `for...in` for arrays.

> **Diagram:** `for-of-values-for-in-keys` — `for...of` gives the values; `for...in` gives every key, as a string. `songs = ["Track A", "Track B"]` plus `songs.note = "live"` → `for...of` → `"Track A"`, `"Track B"`; `for...in` → `"0"`, `"1"`, `"note"`.

> **Interactive animation:** `loop-control` — rendered by the page script in the HTML version.

```javascript
// for...of iterates values and supports break/continue
const scores = [82, 95, 67];
for (const s of scores) {
  if (s >= 90) console.log(s, "A");
}
// 95 A

// Iterate plain objects cleanly with Object.entries()
const obj = { a: 1, b: 2 };
for (const [k, v] of Object.entries(obj)) {
  console.log(`${k}=${v}`);
}
// a=1
// b=2
```

#### When to Use It & How to Approach Problems with It

1. **Making a new array?** Use `map` or `filter`. Need to stop early or `await`? Use `for...of`.
2. **About to write `for...in` on an array?** Do not. It gives string keys, inherited ones too. Use `for...of` or `.entries()`.
3. **A long `switch` that only maps a value to another?** Replace it with a lookup object and guard it with `Object.hasOwn`.
4. **A `case` needs its own variable?** Wrap that case in braces, because all cases share one block scope.

- **Strength — `for...of` works on every iterable** Arrays, strings, `Set`, `Map`, `NodeList`, and generators all share the same loop syntax.
- **Weakness — Missing `break` in `switch` causes fall-through** Execution silently continues into the next `case` unless you end with `break` or `return`.

> **Warning**
>
> Never use `for...in` on an array: it yields string indices (`"0"`, `"1"`), and it also visits inherited enumerable properties and any extra properties someone added to the array. Use `for...of` or `.entries()` instead.

#### Which loop should you choose?

1. **Make a new array:** `map` or `filter`.
2. **Do something for each item, maybe stop early, maybe `await`:** `for...of`.
3. **Need the index too:** `for (const [i, item] of items.entries())`.
4. **Go through an object:** `for (const [key, value] of Object.entries(obj))`.
5. **Repeat until something changes:** `while`.

> **Diagram:** `which-loop-decision` — Which loop? Ask what you need out of it. Making a new array? → `map` / `filter`. Walking an object? → `for...of` over `Object.entries(obj)`. Repeat until something changes? → `while`. Need the index too? → `for...of` over `items.entries()`. None of these → `for (const item of items)`.

```javascript
for (const [i, name] of ["Ana", "Bob"].entries()) {
  console.log(i, name);
}
// 0 Ana
// 1 Bob

// A label lets you leave two loops at once
const grid = [[1, 2], [3, 4]];
search: for (const row of grid) {
  for (const cell of row) {
    if (cell === 2) break search;
    console.log("checked", cell);   // checked 1
  }
}
```

### Questions

1. Why can't you exit an `Array.prototype.forEach()` loop early with `break` or `return`?

#### 1. Switch to for...of **Return acts like continue**

`forEach` invokes a separate callback function for every element. `break` is a syntax error inside a callback, and `return` only exits that single callback invocation (acting like `continue`). If you need early exit, use `for...of`, `.some()`, `.every()`, or `.find()`.

```javascript
const firstEven = [1, 3, 4, 6].find((n) => n % 2 === 0);
console.log(firstEven);   // 4
```

> **Interactive animation:** `q-6-leave-loop-early`

2. Rewrite a long `switch` that only maps one value to another.

#### 1. Object Lookup Table **Guard with `Object.hasOwn`**

Use an object as a lookup table. Check with `Object.hasOwn` so that a key like `"constructor"` from the user does not find something on the prototype.

```javascript
const MESSAGES = { 404: "Not found", 500: "Server error" };
const describe = (code) =>
  Object.hasOwn(MESSAGES, code) ? MESSAGES[code] : "Unknown";

console.log(describe(404), "/", describe(418), "/", describe("constructor"));
// Not found / Unknown / Unknown
```

3. Why do two different `case` blocks complain that a variable "has already been declared"?

#### 1. Brace Each Case **One shared block scope**

All cases of one `switch` share **one** block, so two `const result` lines clash. Give each case its own braces.

```javascript
function area(shape) {
  switch (shape.type) {
    case "square": {
      const side = shape.size;
      return side * side;
    }
    case "circle": {
      const side = shape.size;       // no clash: separate block
      return Math.round(Math.PI * side * side);
    }
    default:
      throw new TypeError(`Unknown shape: ${shape.type}`);
  }
}
console.log(area({ type: "square", size: 3 }), area({ type: "circle", size: 1 }));   // 9 3
```

<a id="unit-2"></a>

## Unit 2 — Objects, Arrays & Functions

The three building blocks of every JavaScript codebase: reference-based objects, functional array pipelines, and first-class functions.

<a id="7-objects-and-references"></a>

## 7. Objects & References

### Theory

- **Lookup** `O(1)` on average <!-- great -->
- **Equality** Compared by reference, not value <!-- ok -->
- **Keys** Strings or Symbols <!-- good -->
- **Iteration** `Object.keys / values / entries` <!-- great -->

An object is a collection of key-value pairs where keys are strings (or Symbols) and values can be anything — including other objects and functions. Variables do not hold objects directly; they hold a **reference** (pointer) to the object in heap memory. Assigning an object to another variable copies the reference, so both variables point to the exact same object.

> **Analogy** 🎬
>
> **Picture it — two house keys to the same apartment**
>
> `const b = a` cuts a duplicate key to the same apartment. If `b` paints the living room wall, `a` walks in and sees the new colour. Comparing `a === b` checks whether both keys open the exact same apartment, not whether two apartments have identical furniture.

> **Diagram:** `two-names-one-object` — `const b = a` copies the reference; both names lead to one object. `a` → the object ← `b`; `b.name = "Grace"` → `a.name` is `"Grace"` and `a === b` is `true`; two separate `{ x: 1 }` objects → `===` is `false`.

> **Interactive animation:** `object-reference` — rendered by the page script in the HTML version.

```javascript
// Variables hold references to objects in memory
const a = { name: "Ada" };
const b = a;
b.name = "Grace";
console.log(a.name, a === b);          // Grace true

// Two separate objects with identical contents are NOT equal
console.log({ x: 1 } === { x: 1 });    // false

// Property shorthand & computed property names
const role = "admin";
const account = { name: "Ada", role, ["can_" + role]: true };
console.log(Object.keys(account));     // [ 'name', 'role', 'can_admin' ]
```

#### When to Use It & How to Approach Problems with It

1. **Two variables, one object.** Before you change an object you received, decide whether the caller should see the change. If not, copy it first.
2. **Comparing two objects?** `===` only checks that they are the same object. Compare keys and values yourself.
3. **Keys are objects?** A plain object turns them into strings and they collide. Use a `Map` ([topic 26](#26-map-set-weak-collections)).
4. **Changing every value of an object?** Go through `Object.entries`, use array methods, then build the object again.

- **Strength — Zero-ceremony structured data** Object literals `{ key: value }` need no class definition and map naturally to JSON.
- **Weakness — Accidental shared mutation** Passing an object into a function lets that function mutate the caller's object unless you copy it first.

> **Warning**
>
> Use dot notation (`obj.name`) for static identifiers and bracket notation (`obj[dynamicKey]`) when the key is in a variable or contains spaces/hyphens. `obj.key` always looks up the literal property `"key"`, never the variable `key`.

#### In which order do keys come out?

The order is defined, and it is not always the order you wrote:

1. Keys that look like whole numbers come first, from small to large.
2. Then all other string keys, in the order they were added.
3. Then symbols, in the order they were added.

> **Diagram:** `object-key-order` — `Object.keys` puts number-like keys first, then the rest in the order added. You wrote `b`, `10`, `a`, `2` → `Object.keys` gives `"2"`, `"10"` (small to large) → then `"b"`, `"a"` (order added).

```javascript
const scores = { b: 1, 10: "ten", a: 2, 2: "two" };
console.log(Object.keys(scores));         // [ '2', '10', 'b', 'a' ]

// Checking for a key
const user = { name: "Ada", email: undefined };
console.log("email" in user, user.email); // true undefined
console.log(Object.hasOwn(user, "phone")); // false
delete user.email;
console.log(user);                        // { name: 'Ada' }
```

> **Tip**
>
> If the order matters and the keys are numeric ids, use a `Map` or an array of pairs. A `Map` always keeps insertion order.

### Questions

1. What does `{ a: 1 } === { a: 1 }` evaluate to, and how do you compare two objects by value?

#### 1. Compare Keys and Values **Reference check gives false**

It evaluates to `false` because each `{ a: 1 }` allocates a distinct object in heap memory with a different reference. To compare by value, compare their keys and values recursively (or use a library like `node:util`'s `isDeepStrictEqual` / `lodash.isEqual`).

```javascript
const sameShallow = (o1, o2) => {
  const k1 = Object.keys(o1);
  return k1.length === Object.keys(o2).length && k1.every((k) => o1[k] === o2[k]);
};
console.log(sameShallow({ a: 1 }, { a: 1 }));  // true
console.log(sameShallow({ a: 1 }, { a: 2 }));  // false
```

2. Key users by id and transform all values of an object

Turn an array of users into an object keyed by id, and transform all values of an object.

#### 1. Entries and Back Again **Array methods on objects**

`Object.fromEntries` is the opposite of `Object.entries`. Together they let you use array methods on objects.

```javascript
const users = [{ id: 7, name: "Ada" }, { id: 9, name: "Lin" }];
const byId = Object.fromEntries(users.map((u) => [u.id, u.name]));
console.log(byId);     // { '7': 'Ada', '9': 'Lin' }

const prices = { tea: 2, cake: 5 };
const doubled = Object.fromEntries(
  Object.entries(prices).map(([item, price]) => [item, price * 2])
);
console.log(doubled);  // { tea: 4, cake: 10 }
```

> **Interactive animation:** `q-7-entries-and-back`

3. What is the value of `cache[key]` when `key` is an object?

#### 1. Use a Map for Objects **Every object key collides**

Object keys are always strings or symbols, so the object is turned into the text `"[object Object]"`. Every object lands on the same key and overwrites the last one. Use a `Map`, which keeps the object itself as the key.

```javascript
const cache = {};
cache[{ id: 1 }] = "first";
cache[{ id: 2 }] = "second";
console.log(cache);   // { '[object Object]': 'second' }
```

<a id="8-arrays-and-methods"></a>

## 8. Arrays & the Essential Array Methods

### Theory

- **Transform** `.map()` (1-to-1, new array) <!-- great -->
- **Filter** `.filter()` (subset, new array) <!-- great -->
- **Collapse** `.reduce()` (single value) <!-- good -->
- **Non-mutating sort** `.toSorted()` (ES2023) <!-- great -->

In modern JavaScript, declarative array methods replace 90% of manual `for` loops. `.map()`, `.filter()`, `.find()`, `.some()`, `.every()`, `.flatMap()`, and `.reduce()` leave the original array untouched and return a new value. ES2023 also added **change-array-by-copy** methods — `.toSorted()`, `.toReversed()`, `.toSpliced()`, and `.with(i, v)` — which give you safe, non-mutating alternatives to `.sort()`, `.reverse()`, and `.splice()`.

> **Analogy** 🎬
>
> **Picture it — a factory conveyor belt**
>
> `.filter()` pulls defective parts off the belt, `.map()` paints every remaining part, and `.reduce()` packs all the finished parts into a single shipping crate. The raw materials bin (your original array) is never altered.

> **Diagram:** `map-filter-reduce-shapes` — Same `nums`, three shapes out: `map` keeps the length, `filter` shrinks, `reduce` folds. `[10, 2, 30, 4]` → `map` → `[20, 4, 60, 8]`; `filter` → `[10, 30]`; `reduce` → `46`; `nums` itself is unchanged.

> **Interactive animation:** `array-methods` — rendered by the page script in the HTML version.

```javascript
const nums = [10, 2, 30, 4];

console.log(nums.map((n) => n * 2));                 // [ 20, 4, 60, 8 ]
console.log(nums.filter((n) => n >= 10));            // [ 10, 30 ]
console.log(nums.reduce((sum, n) => sum + n, 0));    // 46

// ES2023 toSorted() returns a sorted copy without mutating nums
console.log(nums.toSorted((x, y) => x - y));         // [ 2, 4, 10, 30 ]
console.log(nums);                                   // [ 10, 2, 30, 4 ]

// ES2024 Object.groupBy() groups array items cleanly
const grouped = Object.groupBy(["apple", "apricot", "banana"], (w) => w[0]);
console.log(grouped);
// [Object: null prototype] { a: [ 'apple', 'apricot' ], b: [ 'banana' ] }
```

#### When to Use It & How to Approach Problems with It

1. **Need a new list, a subset or one total?** Start with `map`, `filter` or `reduce` before you write a loop.
2. **Sorting numbers?** Pass `(a, b) => a - b`. Use `toSorted` when the original must stay as it is. See also [topic 24](#24-copying-and-immutability).
3. **Unsure whether a method changes the array?** `push`, `splice`, `sort` and `reverse` do. `map`, `filter` and `slice` return something new.
4. **Passing a built-in to `map`?** It also receives the index. Wrap it, or `parseInt` reads the index as the radix.

- **Strength — Readable data pipelines** Chaining `.filter().map()` expresses *what* you want instead of index-juggling *how* to loop.
- **Weakness — Chaining allocates intermediate arrays** On huge arrays (millions of items) in a hot loop, a single `for...of` or `.reduce()` avoids extra allocations.

> **Warning**
>
> `[10, 2, 30].sort()` converts elements to **strings** and sorts lexicographically (`[10, 2, 30]`), AND mutates the original array in place! Always pass a numeric comparator `(a, b) => a - b` and prefer `.toSorted((a, b) => a - b)`.

#### Changes the array, or returns a new one?

1. **Change the array in place:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`.
2. **Return something new:** `map`, `filter`, `slice`, `concat`, `flat`, `flatMap`, `toSorted`, `toReversed`, `toSpliced`, `with`.
3. **Return one answer:** `find`, `findLast`, `indexOf`, `includes`, `some`, `every`, `reduce`, `at`.

Adding or removing at the **end** is fast. Doing it at the front (`shift`, `unshift`) moves every other item, which is `O(n)`.

> **Diagram:** `sort-vs-tosorted` — `sort()` rearranges your array; `toSorted()` leaves it alone and returns a copy. `nums.sort(...)` → `nums` becomes `[2, 4, 10, 30]`. `nums.toSorted(...)` → new array `[2, 4, 10, 30]`, `nums` is still `[10, 2, 30, 4]`.

```javascript
const nums = [1, 2, 3];
console.log(nums.push(4), nums);          // 4 [ 1, 2, 3, 4 ]
console.log(nums.with(0, 99), nums.at(-1)); // [ 99, 2, 3, 4 ] 4
console.log([[1, 2], [3]].flat());        // [ 1, 2, 3 ]
console.log(Array.from({ length: 3 }, (_, i) => i * i)); // [ 0, 1, 4 ]
```

### Questions

1. Why does `[10, 2, 30, 4].sort()` not sort by number?

Why does `[10, 2, 30, 4].sort()` return `[10, 2, 30, 4]` instead of `[2, 4, 10, 30]`?

#### 1. Pass a Numeric Comparator **Default sorts as strings**

Without a comparator function, `Array.prototype.sort` converts each element to a UTF-16 string and sorts alphabetically — `"10"` comes before `"2"` because `"1" < "2"`. Passing `(a, b) => a - b` tells the engine to compare numerically (negative means `a` before `b`).

```javascript
console.log([10, 2, 30, 4].toSorted());                  // [ 10, 2, 30, 4 ]
console.log([10, 2, 30, 4].toSorted((a, b) => a - b));   // [ 2, 4, 10, 30 ]
```

2. Split an array into chunks of a given size.

#### 1. Step and Slice **No special last case**

Move forward by `size` and take a slice each time. `slice` stops at the end by itself, so the last chunk may be shorter and needs no special case.

```javascript
function chunk(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

console.log(chunk([1, 2, 3, 4, 5], 2));   // [ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]
```

> **Interactive animation:** `q-8-chunk-array`

3. Why does `["1", "2", "3"].map(parseInt)` return `[1, NaN, NaN]`?

#### 1. Wrap the Callback **Index becomes the radix**

`map` calls its function with **three** arguments: the item, the index and the array. `parseInt` takes a radix as its second argument, so it receives `parseInt("2", 1)` and `parseInt("3", 2)`, which are not valid. Wrap the call, or use `Number`.

```javascript
console.log(["1", "2", "3"].map(parseInt));   // [ 1, NaN, NaN ]
console.log(["1", "2", "3"].map(Number));     // [ 1, 2, 3 ]
```

4. Remove duplicate objects by id.

#### 1. Map From Id to Item **Last duplicate wins**

A `Set` does not help, because two objects with the same content are still different objects. Build a `Map` from id to item. Later items replace earlier ones.

```javascript
const items = [{ id: 1, v: "old" }, { id: 2, v: "x" }, { id: 1, v: "new" }];
const unique = [...new Map(items.map((item) => [item.id, item])).values()];
console.log(unique);   // [ { id: 1, v: 'new' }, { id: 2, v: 'x' } ]
```

<a id="9-functions-and-arrows"></a>

## 9. Functions, Parameters & Arrow Functions

### Theory

- **First-class** Functions are values (pass, return, store) <!-- great -->
- **Arrow functions** Concise + lexical `this` <!-- great -->
- **Defaults** Trigger only on `undefined` <!-- good -->
- **Rest params** `(...args)` collects real Array <!-- great -->

Functions in JavaScript are **first-class values**: you can store them in variables, pass them as callbacks, and return them from other functions. You will write two main forms every day: **function declarations** (`function add(a, b) {}`, which are hoisted so you can call them before they appear) and **arrow functions** (`const add = (a, b) => a + b`, which are concise, not hoisted, and inherit `this` from their surrounding scope).

> **Analogy** 🎬
>
> **Picture it — a recipe card you can hand to another chef**
>
> Because functions are values, you don't just run a recipe — you can pass the recipe card itself to `.map(double)` or `setTimeout(notify, 1000)` and let someone else decide when to cook it.

> **Diagram:** `declaration-vs-arrow-table` — Declaration or arrow? Four differences decide it. Call before its line: declaration yes (hoisted), arrow no (`ReferenceError`). Own `this`: yes / no (uses the outer `this`). `arguments`: yes / no (use `...args`). Works with `new`: yes / no (`TypeError`).

```javascript
// Default parameter triggers when argument is omitted or undefined
const greet = (name = "stranger") => `Hi, ${name}!`;
console.log(greet("Sam"), greet());   // Hi, Sam! Hi, stranger!

// Rest parameter (...xs) gathers remaining arguments into a real Array
const sumAll = (...xs) => xs.reduce((a, b) => a + b, 0);
console.log(sumAll(1, 2, 3, 4));      // 10
```

#### When to Use It & How to Approach Problems with It

1. **Passing a callback?** Use an arrow function, so `this` stays the one of the surrounding method.
2. **Writing a method, a constructor or a generator?** Do not use an arrow. See [topic 20](#20-this-binding).
3. **Returning an object from an arrow?** Wrap it in parentheses, or the braces are read as the function body.
4. **Need to call it above its line?** Only a function declaration allows that. A `const` arrow is not ready yet.

- **Strength — Arrow functions eliminate `this` bugs in callbacks** Passing an arrow callback into `.map()` or `setTimeout()` preserves the enclosing method's `this` automatically.
- **Weakness — Arrow functions cannot be constructors** Calling `new ArrowFn()` throws a `TypeError`, and arrows have no `arguments` object (use `...args` instead).

> **Warning**
>
> Returning an object literal directly from an arrow function requires parentheses: `() => ({ id: 1 })`. Writing `() => { id: 1 }` is parsed as a function block with a label `id:` and returns `undefined`!

#### Functions that take or return functions

A function that receives another function, or returns one, is called a **higher-order function**. It lets you write the repeated part once and pass in the part that changes.

```javascript
const multiplyBy = (factor) => (n) => n * factor;
const double = multiplyBy(2);
console.log(double(21), [1, 2, 3].map(multiplyBy(10)));   // 42 [ 10, 20, 30 ]

const pipe = (...fns) => (value) => fns.reduce((acc, fn) => fn(acc), value);
const slugify = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replaceAll(" ", "-")
);
console.log(slugify("  Hello Big World "));               // hello-big-world
```

> **Diagram:** `multiply-by-factory` — `multiplyBy(2)` returns a new function that remembers `factor = 2`. `multiplyBy(factor)` → `double` = `(n) => n * 2` → `double(21)` → `42`; `multiplyBy(10)` → `(n) => n * 10` → `[1, 2, 3].map(…)` → `[10, 20, 30]`.

> **Interactive animation:** `pipe-steps` — rendered by the page script in the HTML version.

### Questions

1. Declaration or arrow function: which can be called before its line?

What is the difference between a function declaration and a function expression (or arrow function) when called before its line in the file?

#### 1. Hoisting Versus the TDZ **Only declarations work early**

A function declaration (`function f() {}`) is fully hoisted — both its name and its body are available from the top of its scope. A `const` arrow function or function expression is in the Temporal Dead Zone until its assignment executes, so calling it earlier throws a `ReferenceError`.

```javascript
console.log(declared());   // works before its line
function declared() { return "works before its line"; }

// expr();                 // ReferenceError: Cannot access 'expr' before initialization
const expr = () => "only after assignment";
console.log(expr());       // only after assignment
```

2. Is a default parameter created once or on every call?

#### 1. Evaluate on Each Call **No shared default list**

On every call that needs it. That is different from Python, where a default list is shared between calls. A default can also use the parameters before it.

```javascript
function add(item, list = []) {
  list.push(item);
  return list;
}
console.log(add(1), add(2));          // [ 1 ] [ 2 ]

const box = (w, h = w) => `${w}x${h}`;
console.log(box(3), box(3, 5), box(3, null));   // 3x3 3x5 3xnull
```

> **Interactive animation:** `q-9-default-each-call`

3. When should you not use an arrow function?

#### 1. Check Whether You Need this **Methods, constructors, generators**

1. As an object method that needs `this` ([topic 20](#20-this-binding)).
2. As a constructor, because `new` does not work with it.
3. As a generator, because there is no arrow form of `function*`.
4. As a DOM listener in which you want `this` to be the element. Better still, use `event.currentTarget` and avoid the question.

<a id="10-destructuring-rest-spread"></a>

## 10. Destructuring, Rest & Spread

### Theory

- **Object destructuring** Match by property name `{ a, b }` <!-- great -->
- **Array destructuring** Match by position `[first, second]` <!-- great -->
- **Rest (`...`)** Collects remaining items <!-- good -->
- **Spread (`...`)** Expands items (shallow copy) <!-- good -->

Destructuring unpacks values from arrays or properties from objects into distinct variables in a single expression — with renaming and default values built in. The `...` syntax plays two opposite roles depending on where it sits: on the left side (or in parameters) it is **rest** (gathering remaining items together); on the right side (or in calls/literals) it is **spread** (expanding items outward).

> **Analogy** 🎬
>
> **Picture it — unpacking vs repacking a suitcase**
>
> Destructuring is reaching into a suitcase and pulling out just `{ passport, charger }` onto the hotel desk. Spread (`{ ...defaults, ...overrides }`) is dumping two suitcases onto the bed to pack a fresh combined suitcase.

> **Diagram:** `destructure-rename-default` — Destructuring matches by key; a missing key gets the default. `name: "Lin"` → `name: userName` → `userName = "Lin"`; no `role` key → `role: userRole = "viewer"` → `userRole = "viewer"`.

> **Interactive animation:** `destructuring` — rendered by the page script in the HTML version.

```javascript
// Object destructuring with renaming and default value
const { name: userName, role: userRole = "viewer" } = { name: "Lin" };
console.log(userName, userRole);     // Lin viewer

// Array destructuring with rest
const [first, ...rest] = [10, 20, 30, 40];
console.log(first, rest);            // 10 [ 20, 30, 40 ]

// Object spread: later keys overwrite earlier keys (shallow copy)
const merged = { ...{ a: 1, b: 2 }, b: 99, c: 3 };
console.log(merged);                 // { a: 1, b: 99, c: 3 }
```

> **Diagram:** `rest-gathers-spread-expands` — Same three dots, opposite jobs: rest gathers, spread expands. Rest: `[10, 20, 30, 40]` → `first = 10`, `rest = [20, 30, 40]`. Spread: `a: 1`, `b: 2`, then `b: 99`, `c: 3` → `{ a: 1, b: 99, c: 3 }` (the later `b` wins).

#### When to Use It & How to Approach Problems with It

1. **Many parameters or unclear booleans?** Take one options object and destructure it with defaults.
2. **Need the object without one field?** Destructure that field out and collect the rest. The original stays unchanged.
3. **Copying with `...`?** It copies one level only. Copy each level on the path you change, or see [topic 24](#24-copying-and-immutability).
4. **The value may be `null`?** A default applies only to `undefined`. Add `?? {}` before you destructure.

- **Strength — Self-documenting function options** `function connect({ host = "localhost", port = 5432 } = {})` replaces cryptic positional booleans.
- **Weakness — Spread is always shallow** Nested objects inside `{ ...original }` still share the same inner references. For deep copies, use `structuredClone(original)`.

> **Warning**
>
> Destructuring `null` or `undefined` throws `TypeError: Cannot destructure property ... of 'null'`. Always provide a fallback object (`const { id } = user ?? {}`) or default parameter (`= {}`).

### Questions

1. Swap two variables and omit `password` without mutating

How can you swap two variables `a` and `b` without a temporary variable, and how do you omit a property `password` from an object without mutating it?

#### 1. Destructure and Collect Rest **No temporary variable**

Array destructuring swaps variables in one line (`[a, b] = [b, a]`), and object destructuring with rest creates a shallow copy excluding specific keys.

```javascript
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);   // 2 1

const user = { id: 7, name: "Mia", password: "secret" };
const { password, ...safeUser } = user;
console.log(safeUser);   // { id: 7, name: 'Mia' }
```

2. Update a nested value without changing the original object.

#### 1. Copy the Changed Path **Share the untouched parts**

Copy every level on the path to the change and share the rest. The parts you did not touch stay the **same** objects, so libraries like React can see quickly what changed.

```javascript
const state = { user: { name: "Ada", address: { city: "Pune" } }, theme: "dark" };

const next = {
  ...state,
  user: { ...state.user, address: { ...state.user.address, city: "Oslo" } },
};
console.log(state.user.address.city, next.user.address.city);   // Pune Oslo
console.log(next.user === state.user);                          // false
```

> **Interactive animation:** `q-10-copy-the-path`

3. Does a default in destructuring apply to `null`?

#### 1. Follow Up With Nullish Coalescing **Only for undefined**

No. Defaults apply only to `undefined`. An API that sends `null` for missing fields will get past your default, so use `??` after destructuring.

```javascript
const { limit = 10, page = 1 } = { limit: null };
console.log(limit, page, limit ?? 10);   // null 1 10
```

<a id="11-errors-and-exceptions"></a>

## 11. Errors & Exception Handling

### Theory

- **Catching** `try { ... } catch (err) { ... } finally { ... }` <!-- great -->
- **Throwing** Always throw `new Error("...")` <!-- great -->
- **Chaining** `new Error("msg", { cause: err })` (ES2022) <!-- great -->
- **Cleanup** `finally` runs whether it succeeds or throws <!-- good -->

When something goes wrong at runtime, JavaScript throws an exception that unwinds the call stack until a `catch` block handles it (or crashes the program). Always throw genuine `Error` instances (or subclasses like `TypeError`, `RangeError`, or your own custom class) so you preserve the `.name`, `.message`, and `.stack` trace. When re-throwing a lower-level error with higher-level context, attach the original error using `{ cause: err }`.

> **Analogy** 🎬
>
> **Picture it — a fire alarm climbing floors**
>
> `throw` pulls the fire alarm on the current floor. Execution stops immediately and jumps up the call stack until a `catch` block answers the alarm. `finally` is the automatic sprinkler shutoff that always runs at the end, whether there was a fire or a false alarm.

> **Diagram:** `throw-unwinds-to-catch` — A throw Climbs Back Down the Call Stack Until a catch Takes It. A `throw` climbs back down the call stack until a `catch` takes it. `fetchUser()` throws → `loadProfile()` catches, adds `{ cause: err }` and throws again → `loadPage()` handles it.

> **Interactive animation:** `throw-unwind` — rendered by the page script in the HTML version.

```javascript
try {
  JSON.parse("{bad");
} catch (err) {
  console.log(err.name);      // SyntaxError
} finally {
  console.log("cleanup ran"); // cleanup ran
}

// ES2022 Error.cause preserves the original failure chain
const root = new Error("ECONNREFUSED");
const wrapped = new Error("Failed to load profile", { cause: root });
console.log(wrapped.message, "<-", wrapped.cause.message);
// Failed to load profile <- ECONNREFUSED
```

#### When to Use It & How to Approach Problems with It

1. **Adding context to a failure?** Throw a new `Error` with `{ cause: err }`, so the original error stays attached.
2. **`try` / `catch` does not catch it?** Check whether the code runs later, as in `setTimeout`. Put the `try` inside that callback. Async code: [topic 35](#35-async-await-internals).
3. **Cleanup that must always happen?** Put it in `finally`, and never `return` from there, or the error is lost.
4. **Tempted to write an empty `catch`?** Do it only for one failure you expect and mean to ignore.

- **Strength — `Error.cause` makes production debugging vastly easier** You can surface a clean domain error to callers while keeping the underlying network or DB error attached.
- **Weakness — `try/catch` only catches synchronous errors (and `await`ed promises)** It will *not* catch an error thrown inside an un-awaited `setTimeout` callback.

> **Warning**
>
> Never swallow errors with an empty `catch {}` block unless you explicitly intend to ignore a specific failure (like probing whether `localStorage` is available). Silent catches turn five-minute bugs into five-hour mysteries.

#### Your own error classes

Create a class when callers must react **differently** to different failures. Check with `instanceof` or a stable `code`, never by comparing the message text, because messages change.

```javascript
class HttpError extends Error {
  constructor(status, options) {
    super(`Request failed with ${status}`, options);
    this.name = "HttpError";
    this.status = status;
  }
}

function load(status) {
  if (status >= 400) throw new HttpError(status);
  return "data";
}

try {
  load(404);
} catch (err) {
  if (!(err instanceof HttpError)) throw err;   // not ours: pass it on
  console.log(err.name, err.status, err.message);
}
// HttpError 404 Request failed with 404
```

> **Tip**
>
> `catch` receives **anything** that was thrown, even a string. Code that must handle unknown values can use `Error.isError(value)` (ES2026), which also works for errors from another iframe, where `instanceof` fails.

### Questions

1. What happens if `finally` returns while `try` has thrown an error?

What happens if a `finally` block executes a `return` statement while an error was thrown in `try`?

#### 1. Keep Return Out of Finally **Error silently lost**

A `return` inside `finally` overrides both the normal return value of `try`/`catch` AND silently suppresses any uncaught exception! Never put `return` inside `finally`.

```javascript
function tricky() {
  try {
    throw new Error("boom");
  } finally {
    return "swallowed!";
  }
}
console.log(tricky());   // swallowed!
```

2. Why does this `try` / `catch` not catch the error?

#### 1. Catch Inside the Callback **Callback runs too late**

The callback runs later, when the `try` block is long gone from the call stack. Put the `try` inside the callback, or turn the timer into a promise and `await` it.

```javascript
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Wrong: try { setTimeout(() => { throw new Error("late"); }, 10); } catch {}
try {
  await wait(10);
  throw new Error("late");
} catch (err) {
  console.log("caught:", err.message);   // caught: late
}
```

> **Interactive animation:** `q-11-late-callback`

<a id="unit-3"></a>

## Unit 3 — Everyday Async, Modules & the Browser

The practical skills that turn syntax into real applications: awaiting asynchronous work, organizing code into ES modules, manipulating the DOM, and talking to HTTP APIs.

<a id="12-promises-and-async-basics"></a>

## 12. Promises & `async` / `await` Basics

### Theory

- **States** `pending` → `fulfilled` or `rejected` (once) <!-- great -->
- **Everyday syntax** `async function` + `await` <!-- great -->
- **Parallelism** `await Promise.all([p1, p2])` <!-- great -->
- **Error handling** `try / catch` around `await` <!-- good -->

A **Promise** is an object representing the eventual result of an asynchronous operation (a network request, timer, or file read). It starts `pending` and settles exactly once — either `fulfilled` with a value or `rejected` with an error. `async`/`await` is clean syntax built directly on top of Promises: marking a function `async` makes it always return a Promise, and `await` pauses only that function until the Promise settles — leaving the rest of your app responsive.

> **Analogy** 🎬
>
> **Picture it — a restaurant pager buzzer**
>
> When you order food, the cashier hands you a pager (a Promise). You don't stand frozen at the counter blocking the line; you sit down and chat while the kitchen cooks. When the pager buzzes, it either gives you your food (`fulfilled`) or tells you they ran out of salmon (`rejected`).

> **Diagram:** `sequential-await-vs-promise-all` — Two await Lines Wait in Turn — Promise.all Waits for Both at Once. Two `await` lines wait in turn, `Promise.all` waits for both at once. Two 200 ms requests: one after the other → about 400 ms; together → about 200 ms.

> **Interactive animation:** `promise-states` — rendered by the page script in the HTML version.

```javascript
const delay = (ms, val) => new Promise((res) => setTimeout(() => res(val), ms));

async function loadDashboard() {
  // Run independent requests in parallel with Promise.all
  const [a, b] = await Promise.all([delay(10, "users"), delay(10, "posts")]);
  console.log(a, b);   // users posts

  // Handle rejections with ordinary try / catch
  try {
    await Promise.reject(new Error("offline"));
  } catch (err) {
    console.log("caught:", err.message);   // caught: offline
  }
}

loadDashboard();
```

#### When to Use It & How to Approach Problems with It

1. **Waiting for a request, timer or file?** Use `async` / `await` with `try` / `catch` around it.
2. **Two tasks that do not depend on each other?** Start both first, then await them with `Promise.all`. See [topic 36](#36-concurrency-and-cancellation).
3. **You got a `Promise` instead of a value?** Look for a missing `await`. Without it, a rejection also skips your `catch`.
4. **Retrying a failed call?** Loop, keep the last error, and retry only errors that are temporary.

- **Strength — Reads top-to-bottom like synchronous code** `async`/`await` eliminates nested `.then()` pyramids and works seamlessly with `try`/`catch`.
- **Weakness — Accidental waterfalls** Writing two sequential `await` lines for independent requests doubles your latency. Start them together with `Promise.all()`.

> **Warning**
>
> Forgetting `await` before a Promise-returning function means you hold a `Promise { <pending> }` object instead of its resolved value — and any rejection escapes your `try`/`catch` block!

#### From callbacks to `await`

The same three steps, written in the two styles you will meet. Both do exactly the same work.

```javascript
const getUser = async (id) => ({ id, name: "Ada" });
const getPosts = async (user) => [`${user.name}'s post`];

// 1. Promise chain
getUser(1)
  .then((user) => getPosts(user))
  .then((posts) => console.log("chain:", posts[0]))   // chain: Ada's post
  .catch((err) => console.error(err));

// 2. async / await
const user = await getUser(1);
const posts = await getPosts(user);
console.log("await:", posts[0]);                       // await: Ada's post
```

### Questions

1. Why are two `await` calls in a row slower than `Promise.all`?

Why is `const a = await fetchA(); const b = await fetchB();` slower than `const [a, b] = await Promise.all([fetchA(), fetchB()]);`?

#### 1. Start Requests Together **max, not sum**

In the first version, `fetchB()` does not even *start* until `fetchA()` finishes — total time is `time(A) + time(B)`. With `Promise.all()`, both requests launch concurrently, so total time is `max(time(A), time(B))`.

2. Show the difference between waiting one by one and waiting together.

#### 1. Create First, Await Later **Starts on creation**

The promise starts working when you **create** it, not when you `await` it. Create both first, then wait for both.

```javascript
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const time = async (fn) => {
  const start = performance.now();
  await fn();
  return performance.now() - start;
};

const oneByOne = await time(async () => { await wait(50); await wait(50); });
const together = await time(async () => { await Promise.all([wait(50), wait(50)]); });
console.log(oneByOne > 95, together < 90);   // true true
```

> **Interactive animation:** `q-12-await-together`

3. Write `retry(fn, times)` that tries an async function again when it fails.

#### 1. Loop and Keep Last Error **Retry only temporary errors**

Loop, return on success, and remember the last error. In real code add a growing delay between tries, and retry only errors that can go away, such as a timeout. A `400 Bad Request` will fail every time.

```javascript
async function retry(fn, times, delayMs = 0) {
  let lastError;
  for (let attempt = 1; attempt <= times; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, delayMs * 2 ** (attempt - 1)));
    }
  }
  throw lastError;
}

const result = await retry(async (attempt) => {
  if (attempt < 3) throw new Error("not yet");
  return `worked on try ${attempt}`;
}, 5);
console.log(result);   // worked on try 3
```

<a id="13-modules-basics"></a>

## 13. Modules (`import` / `export`)

### Theory

- **Standard format** ES Modules (`import` / `export`) <!-- great -->
- **Strict mode** Automatic in every module <!-- great -->
- **Scope** Module-private (nothing leaks to global) <!-- great -->
- **Node.js opt-in** `"type": "module"` in `package.json` or `.mjs` <!-- good -->

ES Modules (ESM) let you split a program across files with explicit dependencies. Every variable declared at the top level of a module stays **private to that file** unless you explicitly `export` it. You can have any number of **named exports** (`export function sum() {}`) and at most one **default export** (`export default class Client {}`) per file.

> **Analogy** 🎬
>
> **Picture it — a clean workshop with labelled drawers**
>
> Before modules, every `<script>` dumped all its tools onto one giant global workbench where files overwrote each other's names. With ES modules, every file is its own locked toolbox and you explicitly check out only the tools you `import`.

> **Diagram:** `module-exports-and-imports` — A Module Shares Only What It Exports — Everything Else Stays Private. A module shares only what it exports. `math.js` exports `PI`, `area` and a default → `app.js` imports them; the private `cache` cannot be reached.

> **Interactive animation:** `module-bindings` — rendered by the page script in the HTML version.

```javascript
// math.js — named exports + one optional default export
export const PI = 3.14159;
export function area(r) {
  return PI * r * r;
}
export default function double(n) {
  return n * 2;
}
```

```javascript
// app.js — import default without braces, named exports inside { }
import double, { PI, area } from "./math.js";

console.log(double(5), area(2).toFixed(2), PI);
// 10 12.57 3.14159
```

#### When to Use It & How to Approach Problems with It

1. **One file is doing too much?** Move a part into its own module and export only what others need.
2. **Named or default export?** Prefer named exports. The spelling stays the same everywhere and renaming is easier.
3. **"Cannot use import statement outside a module"?** Declare the file a module, for example with `"type": "module"` or `.mjs` in Node.js.
4. **An import is not found in the browser or in Node.js ESM?** Write the full relative path, including `.js`.

- **Strength — Static structure enables tree-shaking** Because `import`/`export` are static at the top level, bundlers can safely strip unused exports from production bundles.
- **Weakness — File extensions matter in native ESM** Both browsers and Node.js ESM require the full relative path including `.js` (`import "./math.js"`), unlike bundlers that allow omitting it.

> **Warning**
>
> Prefer **named exports** over default exports in most files: named exports enforce consistent spelling across the codebase, auto-import cleanly in IDEs, and make refactoring painless.

#### More ways to import and export

```javascript
// Rename while importing or exporting
import { area as circleArea } from "./math.js";
import * as math from "./math.js";          // everything, as one object

// index.js: collect exports so callers need one import path
export { area, PI } from "./math.js";
export { default as double } from "./math.js";

// JSON modules (ES2025): the `with` part is required
import config from "./config.json" with { type: "json" };
```

### Questions

1. `import { foo }` or `import foo`: what is the difference?

What is the difference between `import { foo } from "./mod.js"` and `import foo from "./mod.js"`?

#### 1. Named Versus Default Export **Braces need exact name**

Curly braces `{ foo }` import a **named export** whose exact exported identifier is `foo` (you can rename it with `as`). Without braces, `import foo` imports the module's **default export**, and you can choose any local variable name you like.

2. Two files import the same module. Does its code run twice?

#### 1. Single Shared Module Instance **Runs once**

No. A module runs once, and every importer gets the same instance. That makes a module a natural place for one shared object, such as a database pool. It also means tests can affect each other through state kept in a module.

> **Interactive animation:** `q-13-runs-once`

3. Fix "Cannot use import statement outside a module"

You see `SyntaxError: Cannot use import statement outside a module`. What is wrong?

#### 1. Declare the File a Module **Loaded as classic script**

The file is being loaded as a classic script. In the browser, add `type="module"` to the `<script>` tag. In Node.js, set `"type": "module"` in `package.json`, or name the file `.mjs`.

<a id="14-dom-and-events-basics"></a>

## 14. The Browser — DOM & Events Basics

### Theory

- **Querying** `document.querySelector(css)` <!-- great -->
- **Safe text** `el.textContent = ...` (prevents XSS) <!-- great -->
- **Listening** `el.addEventListener("click", fn)` <!-- great -->
- **Propagation** Capture ↓ → Target → Bubble ↑ <!-- good -->

When a browser parses HTML, it builds a live tree of JavaScript objects called the **DOM (Document Object Model)**. You find elements with CSS selectors (`querySelector` / `querySelectorAll`), update them with `.textContent` and `.classList`, and react to user interaction with `addEventListener()`. Most events **bubble** upward from the clicked element through its ancestors to `window` — which enables **event delegation** (attaching one listener to a parent list instead of a hundred listeners to every row).

> **Analogy** 🎬
>
> **Picture it — a live family tree with a receptionist**
>
> Clicking a `<button>` inside an `<li>` inside a `<ul>` sends a note all the way up the family tree. Instead of hiring a receptionist for every single `<li>`, you put one receptionist on the `<ul>` who checks `event.target.closest("li")` to see which row was clicked.

> **Diagram:** `click-bubbles-to-one-listener` — A Click Bubbles Upward — One Listener on the List Serves Every Item. A click bubbles upward, so one listener on the list serves every item. Click on `li` → `ul` listener → `closest("li")` → keeps bubbling to `document` and `window`.

> **Interactive animation:** `dom-events` — rendered by the page script in the HTML version.

```javascript
// Safe DOM update and delegated click handler (browser environment)
const list = document.querySelector("#todo-list");

list.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item) return;                    // clicked padding outside any <li>
  item.classList.toggle("is-done");
  console.log("Toggled:", item.textContent.trim());
});
// Clicking <li>Buy milk</li> logs:
// Toggled: Buy milk
```

#### When to Use It & How to Approach Problems with It

1. **Showing text from a user?** Use `textContent`. `innerHTML` with untrusted text is a security hole.
2. **Many rows, or rows added later?** Put one listener on the parent and find the row with `event.target.closest`. Speed tips: [topic 40](#40-dom-and-fetch-in-depth).
3. **`querySelector` returns `null`?** Check that the script runs after the page is parsed, for example with `defer`.
4. **Form reloads the page?** Call `preventDefault()`. `stopPropagation()` only stops the bubbling.

- **Strength — `textContent` is fast and XSS-safe** It treats input as plain text, never parsing `<script>` or HTML tags.
- **Weakness — `innerHTML` with untrusted text is a security hole** Never interpolate user-supplied strings into `innerHTML`; build elements with `document.createElement()` and `.textContent`.

> **Warning**
>
> `event.preventDefault()` stops the browser's default action (such as submitting a form or following a link), while `event.stopPropagation()` stops the event from bubbling to parent listeners. The two are completely independent.

#### Creating elements and reading a form

```javascript
// Browser code
const form = document.querySelector("#signup");

form.addEventListener("submit", (event) => {
  event.preventDefault();                          // stay on the page
  const data = Object.fromEntries(new FormData(form));

  const item = document.createElement("li");
  item.textContent = data.name;                    // safe: treated as text
  item.dataset.id = "42";                          // becomes data-id="42"
  document.querySelector("#people").append(item);
  form.reset();
});
```

1. Listen for `submit` on the **form**, not for `click` on the button. Then the Enter key works too.
2. `FormData` uses the `name` attribute of each input. An input without a `name` is left out.
3. `append` adds at the end, `prepend` at the start, `replaceWith` swaps an element, and `remove` deletes it.

### Questions

1. What is the difference between `event.target` and `currentTarget`?

What is the difference between `event.target` and `event.currentTarget` inside an event listener?

#### 1. Origin Versus Listener Element **Deepest element versus attached**

`event.target` is the deepest element where the event originally occurred (e.g., an `<span>` icon inside a `<button>`). `event.currentTarget` is the element to which the currently executing `addEventListener` was attached (e.g., the `<ul>` or `<button>`).

2. Rows added later ignore clicks. How do you fix it?

You add a click listener to every row, but rows added later do not react. How do you fix it?

#### 1. Delegate to the Parent **One listener, new rows too**

The listeners were attached to the rows that existed at that moment. Put **one** listener on the parent. Clicks bubble up to it from every row, including new ones.

```javascript
// Browser code
document.querySelector("#rows").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action='delete']");
  if (!button) return;
  button.closest("li").remove();
});
```

> **Interactive animation:** `q-14-delegate-rows`

3. A script in the `<head>` gets `null` from `querySelector`. Why?

#### 1. Defer the Script **Ran before page parsed**

The script ran before the browser had read the rest of the page. Add `defer` to the tag, or use `type="module"`, which is deferred by default. Both run after the HTML has been parsed.

<a id="15-fetch-and-json"></a>

## 15. Fetching Data with `fetch` & JSON

### Theory

- **Built-in HTTP** `fetch(url, options)` (Browsers & Node 18+) <!-- great -->
- **Gotcha** `404` / `500` do NOT reject! Check `res.ok` <!-- bad -->
- **Serialization** `JSON.stringify()` / `JSON.parse()` <!-- great -->
- **Two awaits** `await fetch()` then `await res.json()` <!-- good -->

`fetch()` is the standard Promise-based HTTP client built into both browsers and modern Node.js. It resolves as soon as the **response headers** arrive — giving you a `Response` object whose body you then read asynchronously via `await res.json()` or `await res.text()`. **JSON** (`JavaScript Object Notation`) is the universal text wire format for APIs, converted with `JSON.stringify()` and `JSON.parse()`.

> **Analogy** 🎬
>
> **Picture it — receiving a package at the door**
>
> The first `await fetch(url)` is the courier arriving at your door with the shipping label (status `200` or `404` and headers). The second `await res.json()` is opening the box and unpacking its contents.

> **Diagram:** `fetch-two-awaits` — fetch Needs Two awaits — and a 404 Does Not Reject. `fetch` needs two `await`s, and a 404 does not reject. `await fetch(url)` → check `res.ok` → `await res.json()` → data. `res.ok` false → throw yourself; no reply → `fetch` rejects.

> **Interactive animation:** `fetch-flow` — rendered by the page script in the HTML version.

```javascript
// JSON serialization drops undefined keys and functions
const payload = { id: 1, active: true, skip: undefined };
const text = JSON.stringify(payload);
console.log(text);                   // {"id":1,"active":true}
console.log(JSON.parse(text).id);    // 1
```

```javascript
// Complete, safe fetch() pattern with res.ok check
async function createTask(title) {
  const res = await fetch("https://api.example.com/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }
  return res.json();
}
// Resolves to the parsed JSON object, or throws on network error OR 4xx/5xx status
```

#### When to Use It & How to Approach Problems with It

1. **Every `fetch` call:** check `res.ok` before you read the body. A 404 or 500 does not reject.
2. **Calling an API from several places?** Write one helper that handles bad statuses, timeouts and invalid JSON.
3. **User input in a URL?** Build it with `URL` and `URLSearchParams`, never by joining strings. Timeouts: [topic 36](#36-concurrency-and-cancellation).
4. **Sending a `Map`, a date or `undefined` as JSON?** Check what `JSON.stringify` does with it first. A `Map` becomes `{}`.

- **Strength — One standard API across browser and server** The same `fetch`, `Request`, `Response`, and `Headers` classes work in Chrome, Safari, Firefox, Node.js, Deno, and Bun.
- **Weakness — `fetch()` only rejects on network failures** An HTTP `404 Not Found` or `500 Internal Server Error` still resolves the Promise with `res.ok === false`. Always check `if (!res.ok) throw ...`.

> **Warning**
>
> `JSON.parse()` throws a `SyntaxError` on invalid JSON (such as an HTML error page returned by a misconfigured server). Always verify `res.ok` before calling `res.json()`, and wrap untrusted `JSON.parse()` calls in `try`/`catch`.

#### Building URLs safely

Never glue user input into a URL by hand. `URL` and `URLSearchParams` escape spaces, `&` and other special characters for you.

```javascript
const url = new URL("https://api.example.com/search");
url.searchParams.set("q", "tea & cake");
url.searchParams.set("page", 2);
console.log(url.href);
// https://api.example.com/search?q=tea+%26+cake&page=2

console.log(new URLSearchParams("?tag=js&tag=css").getAll("tag"));   // [ 'js', 'css' ]
```

#### What the status code tells you

1. **2xx:** it worked. `204` has no body, so do not call `res.json()`.
2. **4xx:** your request is wrong. `401` means sign in, `403` means not allowed, `404` means not found, and `429` means slow down.
3. **5xx:** the server failed. Trying again later may help.

### Questions

1. Why does `fetch()` need two `await` calls?

Why does `fetch()` require two `await` calls (`const res = await fetch(url); const data = await res.json();`)?

#### 1. Headers First, Body Second **Check status early**

The first `await` resolves as soon as the server sends the HTTP status line and headers — before the response body has finished streaming over the network. That lets you inspect `res.status` or `res.headers` immediately (or stream large bodies) before deciding whether to buffer and parse the body with `res.json()`.

2. Write a small `getJson` helper that handles bad statuses, timeouts and invalid JSON.

#### 1. Centralise All the Checks **Data or clear error**

Keep all the checks in one place, so that every caller gets either data or a clear error. The example starts a tiny local server, so you can run it as it is in Node.js.

```javascript
import { createServer } from "node:http";

async function getJson(url, { timeout = 5000 } = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${new URL(url).pathname}`);
  return res.status === 204 ? null : res.json();
}

const server = createServer((req, res) => {
  if (req.url === "/ok") return res.end('{"ok":true}');
  if (req.url === "/slow") return;             // never answers
  res.writeHead(500).end("oops");
});
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://localhost:${server.address().port}`;

console.log(await getJson(`${base}/ok`));                                       // { ok: true }
await getJson(`${base}/bad`).catch((e) => console.log(e.message));              // HTTP 500 for /bad
await getJson(`${base}/slow`, { timeout: 50 }).catch((e) => console.log(e.name)); // TimeoutError
server.closeAllConnections();
server.close();
```

> **Interactive animation:** `q-15-get-json`

3. What does `JSON.stringify` do with a `Date`, `undefined`, `NaN` and a `Map`?

#### 1. Check Each Special Type **Map becomes `{}`**

A date becomes a string and stays a string when you parse it. `undefined` disappears from objects and becomes `null` in arrays. `NaN` becomes `null`. A `Map` becomes `{}`, so convert it with `Object.fromEntries` first.

```javascript
const data = { when: new Date(0), gone: undefined, bad: NaN, map: new Map([["a", 1]]) };
console.log(JSON.stringify(data));
// {"when":"1970-01-01T00:00:00.000Z","bad":null,"map":{}}
console.log(JSON.stringify([undefined, 1]));                    // [null,1]
console.log(JSON.stringify(Object.fromEntries(data.map)));      // {"a":1}
```

<a id="16-basic-recap"></a>

## 16. Basic Recap

### Theory

Before moving into **Advanced**, here is the entire Basic toolkit compressed into one quick reference:

1. **Runtime vs Engine ([topic 1](#1-what-javascript-is)):** V8/SpiderMonkey/JSC execute ECMAScript; browsers and Node.js provide `fetch`, timers, DOM, and `fs`.
2. **Types & Variables (topics [2](#2-values-and-types)–[3](#3-variables-and-scope)):** 7 immutable primitives + mutable objects by reference. Default to `const`, use `let` when reassigning, avoid `var`. Check `val === null` and `Array.isArray(val)`.
3. **Equality & Operators ([topic 4](#4-operators-and-equality)):** Always use `===` (except `x == null` to test `null | undefined`). Use `??` for defaults and `?.` for safe property chains.
4. **Strings, Numbers & Flow (topics [5](#5-strings-and-numbers)–[6](#6-control-flow-and-loops)):** Template literals for interpolation; store money in integer cents; iterate values with `for...of` and plain objects with `Object.entries()`.
5. **Objects, Arrays & Functions (topics [7](#7-objects-and-references)–[10](#10-destructuring-rest-spread)):** Objects copy references; transform arrays with `.map()`, `.filter()`, `.reduce()`, and non-mutating `.toSorted()`. Use arrow functions for callbacks, destructuring for options, and `...` for rest/spread.
6. **Errors, Async, Modules & Web (topics [11](#11-errors-and-exceptions)–[15](#15-fetch-and-json)):** Throw `new Error(msg, { cause })`; use `async`/`await` + `Promise.all()` for concurrent work; organize files with ES modules; update the DOM safely with `.textContent` + delegated listeners; always check `res.ok` on `fetch()`.

**You can now…**

- Read and write clean, idiomatic ES2024+ JavaScript in both browsers and Node.js.
- Avoid the classic JavaScript traps (`var` hoisting, `==` coercion, mutating `.sort()`, missing `res.ok`, and `innerHTML` XSS).
- Build interactive browser features and fetch data from JSON APIs without callback hell.

Ready to look under the hood? **Advanced (Topics 17–46)** takes apart the engine: execution contexts, closures, `this`, prototypes, `Proxy`, generators, the event loop, Web Workers, garbage collection, Node.js internals, testing, and production patterns.

#### Three small projects to try before Advanced

1. **To-do list in the browser:** add, tick and delete items with one delegated listener, and save them in `localStorage`. Uses [topic 8](#8-arrays-and-methods), [topic 10](#10-destructuring-rest-spread) and [topic 14](#14-dom-and-events-basics).
2. **Weather lookup:** a form that calls a public JSON API and shows loading, error and empty states. Uses [topic 11](#11-errors-and-exceptions), [topic 12](#12-promises-and-async-basics) and [topic 15](#15-fetch-and-json).
3. **Word counter in Node.js:** read a text file and print the ten most common words. Uses [topic 5](#5-strings-and-numbers), [topic 7](#7-objects-and-references) and [topic 13](#13-modules-basics).

> **Key idea**
>
> Finish one of these without looking at a solution. The place where you get stuck tells you which topic to read again.

<a id="advanced"></a>

## Advanced

Everything beneath the surface: engine execution contexts, closures, `this`, prototypes, `Proxy` & `Reflect`, generators, the event loop, Web Workers, garbage collection, Node.js internals, testing, and production performance.

<a id="unit-4"></a>

## Unit 4 — Execution, Scope & Functions In Depth

How the JavaScript engine actually parses your syntax, builds execution contexts on the call stack, resolves variables across lexical environments, and binds `this`.

<a id="17-syntax-and-asi"></a>

## 17. Syntax, Statements, Expressions & ASI

### Theory

- **Expression** Produces a value (`1 + 2`, `fn()`, `x ? a : b`) <!-- great -->
- **Statement** Performs an action (`if`, `for`, `return`) <!-- good -->
- **ASI** Automatic Semicolon Insertion at parse time <!-- ok -->
- **Strict mode** Automatic in ES modules & classes <!-- great -->

In [topic 1](#1-what-javascript-is) you saw that ES modules enable strict mode automatically. Under the hood, the parser distinguishes **expressions** (anything that evaluates to a value and can sit on the right side of `=`) from **statements** (control structures that do not produce a value). When you omit semicolons, the parser applies **Automatic Semicolon Insertion (ASI)** — a deterministic set of grammar rules, *not* "insert a semicolon at every newline".

> **Analogy** 🎬
>
> **Picture it — reading a sentence without periods**
>
> Most of the time, a human reader guesses where one sentence ends and the next begins. Occasionally two lines accidentally glue together into one bizarre sentence — like starting the next line with `(` or `[` right after a line without a semicolon.

#### The three ASI traps

1. **Restricted productions (`return`, `break`, `continue`, `yield`):** A newline immediately after `return` forces a semicolon right after `return`, turning the next line into unreachable code. A newline after `throw` is a `SyntaxError`, because `throw` always needs a value.
2. **Leading `(`, `[`, `` ` ``, `/`, `+`, `-`:** If a statement has no trailing semicolon and the next line begins with `[` or `(`, the parser reads it as property access or a function call on the previous line!
3. **Postfix `++` / `--`:** A newline before `++` splits the statement (`a\n++b` parses as `a; ++b;`).

> **Diagram:** `asi-return-newline` — A Newline After return Ends the Statement — ASI Adds the Semicolon There. A newline after `return` ends the statement. `return` then `{ ok: true };` on the next line → `undefined`; `return {` on one line → the object.

> **Interactive animation:** `asi-parser` — rendered by the page script in the HTML version.

```javascript
// Trap 1: newline after return triggers ASI -> returns undefined!
function asiTrap() {
  return
  { ok: true };
}
console.log(asiTrap());   // undefined

// Safe: always put the opening brace or value on the same line as return
const a = 1;
const b = 2;
console.log(a + b);       // 3
```

#### When to Use It & How to Approach Problems with It

1. **A `TypeError` on a line that looks fine?** See whether the next line starts with `[` or `(` and the line above has no semicolon.
2. **A function returns `undefined`?** Look for a line break right after `return`.
3. **A line that starts with `{`?** It is read as a block. Wrap the object in parentheses to make it an expression.
4. **Tired of thinking about semicolons?** Pick one style and let Prettier and ESLint enforce it.

- **Best practice — Let Prettier/ESLint enforce one consistent semicolon style** Either always write semicolons (eliminating leading `[` / `(` traps) or let a formatter insert defensive leading `;` where required.
- **Anti-pattern — Putting `{` on a new line after `return`** JavaScript is not C#; Allman-style braces after `return` silently return `undefined`.

> **Interview**
>
> Interviewers often ask what `return\n{ a: 1 }` returns, or why `[1, 2]\n[0]` fails without a semicolon. Both come down to ASI: `return` forbids a line terminator before its expression, while `[` continues the previous expression as bracket indexing.

### Questions

1. Why does a missing semicolon before `[1, 2, 3]` throw a TypeError?

Why does `const x = 1\n[1, 2, 3].forEach(console.log)` throw a `TypeError` when semicolons are omitted?

#### 1. Trace the Joined Lines **Parsed as property access**

Without a semicolon after `1`, the parser joins the two lines into `const x = 1[1, 2, 3].forEach(...)`. The comma operator `(1, 2, 3)` evaluates to `3`, `1[3]` evaluates to `undefined`, and calling `.forEach` on `undefined` throws `TypeError: Cannot read properties of undefined`.

> **Interactive animation:** `q-17-joined-lines`

2. What three silent bugs does `"use strict"` turn into thrown errors?

#### 1. Strict Mode Error Checks **Fails loudly**

1. Assigning to an undeclared variable throws `ReferenceError` instead of creating a global property. 2. Assigning to a non-writable property or deleting a non-configurable property throws `TypeError` instead of failing silently. 3. Standalone function calls have `this === undefined` instead of silently binding `this` to `globalThis`.

3. Why does `{}.toString()` at the start of a line fail, while `({}).toString()` works?

#### 1. Force an Expression **Brace opens a block**

At the start of a statement, `{` opens a **block**, not an object. Brackets around it force an expression. The same rule explains `(function () { ... })()` and `() => ({ id: 1 })`.

```javascript
console.log(({}).toString());                        // [object Object]
console.log((function () { return "ran at once"; })());   // ran at once
```

<a id="18-execution-contexts-and-call-stack"></a>

## 18. Execution Contexts & the Call Stack

### Theory

- **Call stack** LIFO stack of execution contexts <!-- great -->
- **Two phases** Creation (hoist + env) → Execution <!-- good -->
- **Stack overflow** `RangeError: Maximum call stack size exceeded` <!-- bad -->
- **Thread count** Exactly 1 call stack per thread (agent) <!-- ok -->

Whenever the engine runs a script or invokes a function, it pushes a new **Execution Context** onto the **Call Stack**. Each execution context is created in two phases: during the **Creation Phase**, the engine allocates a Lexical Environment, registers `var` bindings (initialized to `undefined`), registers `let`/`const` bindings (uninitialized in the TDZ), hoists function declarations, and determines `this`. During the **Execution Phase**, it runs bytecode line by line. When the function returns, its frame pops off the stack.

> **Analogy** 🎬
>
> **Picture it — a spring-loaded stack of cafeteria trays**
>
> Calling `first()` places a tray on the stack; when `first()` calls `second()`, a new tray goes on top. The engine can only ever work on the single top tray. When `second()` returns, its tray is removed and work resumes on `first()`. If recursion never stops, the tray stack hits the ceiling (`RangeError`).

> **Diagram:** `context-creation-then-execution` — Every Context Is Built in Two Phases — Names First, Then Line by Line. Every context is built in two phases. Creation: `x` = `undefined`, `y` uninitialized, `f` = the whole function → execution: `x` = `1`, `y` = `2`.

> **Interactive animation:** `call-stack` — rendered by the page script in the HTML version.

```javascript
function first() {
  return second() + 1;
}
function second() {
  return 41;
}
console.log(first());   // 42

// Infinite recursion overflows the finite call stack (~10,000 frames in V8):
// function boom() { return boom(); }
// boom();              // RangeError: Maximum call stack size exceeded
```

#### When to Use It & How to Approach Problems with It

1. **`RangeError: Maximum call stack size exceeded`?** Check the base case of the recursion first.
2. **A very deep tree or graph?** Replace recursion with your own stack array. Do not count on tail-call optimisation in V8.
3. **Clicks and timers are not reacting?** Look for long synchronous work. Nothing else runs until the stack is empty. See [topic 32](#32-event-loop).
4. **Reading a stack trace:** the top frame is where it failed. The frames below show who called it.

- **Best practice — Guard every recursive function with a clear base case** For deep trees or graphs (depth > 10,000), convert recursion to an explicit heap-allocated stack (`const stack = [root]`) because V8 does not implement Proper Tail Calls.
- **Anti-pattern — Blocking the call stack with synchronous work** Because there is only one stack, a 500 ms synchronous loop prevents *all* click handlers, animations, and promise callbacks from running until the stack empties.

> **Interview**
>
> Know the exact distinction between the **Call Stack** (stores primitive local variables, function frames, and object references in LIFO order) and the **Heap** (unstructured memory pool where objects, arrays, and closures are allocated and garbage-collected).

### Questions

1. Do Node.js and Chrome optimise tail-recursive functions?

Does JavaScript optimize tail-recursive functions (Proper Tail Calls) in Node.js and Chrome?

#### 1. Loop or Explicit Stack **Only Safari implements it**

Even though ES6 specified Proper Tail Calls in strict mode, V8 (Chrome and Node.js) and SpiderMonkey (Firefox) intentionally do **not** implement them (only Safari/JavaScriptCore does) because they complicate stack traces and DevTools debugging. Always use an iterative loop or explicit stack for unbounded depth.

2. Why can't `setTimeout(fn, 0)` interrupt a running loop?

Why does a `setTimeout(fn, 0)` callback never interrupt a currently running synchronous loop?

#### 1. Run to Completion **Stack must be empty**

Because JavaScript has run-to-completion semantics on its single call stack. The event loop can only push a queued callback onto the call stack once the stack is completely empty.

3. Rewrite a deep recursive tree walk without recursion

Your recursive tree walk crashes on very deep data. Rewrite it without recursion.

#### 1. Keep Your Own Stack **Limited by heap memory**

Keep your own stack in an array. The array lives on the heap, so its size is limited by memory and not by the call stack.

```javascript
function depthOf(root) {
  let deepest = 0;
  const stack = [[root, 1]];
  while (stack.length) {
    const [node, depth] = stack.pop();
    deepest = Math.max(deepest, depth);
    for (const child of node.children ?? []) stack.push([child, depth + 1]);
  }
  return deepest;
}

let tree = {};
for (let i = 0; i < 200_000; i++) tree = { children: [tree] };
console.log(depthOf(tree));   // 200001
```

> **Interactive animation:** `q-18-own-stack`

<a id="19-scope-chain-and-closures"></a>

## 19. Scope Chain & Closures In Depth

### Theory

- **Scope model** Lexical (decided where code is written) <!-- great -->
- **Closure** Function + its captured outer lexical environment <!-- great -->
- **Lookup** Innermost scope → outer scopes → global → `ReferenceError` <!-- good -->
- **Memory note** Closures keep captured bindings alive on the heap <!-- ok -->

In [topic 3](#3-variables-and-scope) you learned that `let` and `const` are block-scoped. The deeper mechanism is **lexical scoping**: every function remembers the exact **Lexical Environment** where it was *defined* (not where it is called). When a function is returned or passed outside its creating scope, it carries a hidden link (`[[Environment]]`) to that outer environment. That bundle — function plus its preserved outer bindings — is a **closure**.

> **Analogy** 🎬
>
> **Picture it — a backpack packed at birth**
>
> When `makeCounter()` creates `inc` and `get`, it packs a shared backpack containing `let count = 10` and straps it onto both functions. Even after `makeCounter()` finishes and pops off the call stack, `inc` and `get` still carry that live backpack everywhere they go.

> **Diagram:** `closure-shared-binding` — Each makeCounter Call Creates One count — Its Two Functions Share It. Each `makeCounter` call creates one `count`, shared by its two functions. `c.inc` twice → `c.get()` is `12`; `d` has its own `count`, so `d.get()` is `0`.

> **Interactive animation:** `scope-chain` — rendered by the page script in the HTML version.

> **Interactive animation:** `closure` — rendered by the page script in the HTML version.

#### Data encapsulation and live references

Closures capture **live bindings (references)**, not frozen snapshots of values. Two closures created inside the same call share the exact same `count` binding, while a second call to `makeCounter()` creates an independent environment.

```javascript
function makeCounter(start = 0) {
  let count = start;
  return {
    inc: () => ++count,
    get: () => count,
  };
}

const c = makeCounter(10);
console.log(c.inc(), c.inc(), c.get());   // 11 12 12
```

#### When to Use It & How to Approach Problems with It

1. **State that only a few functions may touch?** Keep it in an outer function and return the functions that use it.
2. **Need `once`, a cache or a preset argument?** Let a closure hold the state between calls.
3. **Writing a cache like `memoize`?** Decide how it stays small. A plain private `Map` grows without limit. See [topic 39](#39-memory-and-gc).
4. **A closure reads an unexpected value?** It sees the live variable, not a copy taken when it was created.

- **Best practice — Use closures for private state, memoization, and partial application** Factories, debouncers, and React hooks all rely on closures.
- **Anti-pattern — Accidentally retaining huge objects in a long-lived closure** If a tiny event handler closes over a 50 MB buffer in the same scope, the garbage collector cannot free that buffer until the handler itself is removed.

> **Interview**
>
> Watch out for **stale closures** in UI frameworks (like React `useEffect` or `setInterval`): if a closure captures an older `const count` from a previous render, calling it later reads the old value unless the closure is re-created or reads from a mutable ref.

### Questions

1. Write `once(fn)` so that `fn` runs at most one time

Write a `once(fn)` utility using a closure so `fn` runs at most one time and returns the cached result on all subsequent calls.

#### 1. Closure Holds the State **Cached after first call**

Keep a `called` boolean and `result` variable inside `once`'s lexical environment so callers cannot tamper with them.

```javascript
function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

const init = once((x) => x * 10);
console.log(init(3), init(99));   // 30 30
```

> **Interactive animation:** `q-19-once`

2. Does a returned closure keep an unused huge array in memory?

If `outer()` declares `const huge = new Array(1e6)` and `const small = 42`, and returns `() => small`, does V8 keep `huge` in memory?

#### 1. Capture Only Referenced Variables **Normally collected**

Modern engines like V8 perform **scope analysis** and only allocate a Context slot for variables actually referenced by at least one inner closure — so `huge` is normally collected. However, if *any* sibling closure in the same scope references `huge` (or if `eval()` is present), the shared context keeps `huge` alive for all closures in that scope!

3. Write `memoize(fn)` and name its weak points.

#### 1. Private Map Cache **Grows without limit**

Store results in a `Map` that only the returned function can see. The weak points: the cache grows without limit, and `JSON.stringify` as a key fails for functions, cycles and objects whose keys are in a different order.

```javascript
function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}

let calls = 0;
const slowSquare = memoize((n) => { calls++; return n * n; });
console.log(slowSquare(9), slowSquare(9), "calls:", calls);   // 81 81 calls: 1
```

<a id="20-this-binding"></a>

## 20. `this` — The Four Binding Rules

### Theory

- **Decided at** Call-site (for regular functions) <!-- ok -->
- **Arrow functions** Lexical `this` (ignores all 4 rules) <!-- great -->
- **Precedence** `new` > `call`/`apply`/`bind` > `obj.fn()` > default <!-- great -->
- **Strict default** `undefined` (not `globalThis`) <!-- good -->

Unlike lexical scope (which is fixed where you *write* a function), **`this` for a regular function is determined at the moment you *call* it**. Only four rules exist, checked in strict precedence order:

1. **`new` binding:** `new Person("Lin")` creates a fresh object and binds `this` to it.
2. **Explicit binding:** `fn.call(ctx, a, b)`, `fn.apply(ctx, [a, b])`, or `fn.bind(ctx)` sets `this` to `ctx`.
3. **Implicit binding:** `user.greet()` sets `this` to the object immediately left of the dot (`user`).
4. **Default binding:** A bare call `greet()` sets `this` to `undefined` in strict mode (or `globalThis` in sloppy mode).

Arrow functions opt out of all four rules — they permanently inherit `this` from their enclosing lexical scope, and `.call()`/`.bind()` cannot override it.

> **Analogy** 🎬
>
> **Picture it — pronouns in English**
>
> `this` is like the word "I": its meaning depends on *who is speaking* at the call-site (`user.greet()` means `user` is speaking). Detaching the method (`const fn = user.greet; fn()`) strips away the speaker, so "I" becomes `undefined`. An arrow function is a tape recording — it always remembers who originally recorded it.

> **Diagram:** `this-four-rules` — Which this? Look at the Call and Take the First Rule That Matches. Which `this`? Take the first rule that matches. `new` → the new object; `call`/`apply`/`bind` → `ctx`; `user.greet()` → `user`; bare call → `undefined` in strict mode.

> **Interactive animation:** `this-binding` — rendered by the page script in the HTML version.

```javascript
const user = {
  name: "Ada",
  greet() { return `Hi, ${this.name}`; },
};

// 1. Implicit binding (left of the dot)
console.log(user.greet());                         // Hi, Ada

// 2. Explicit binding with call() and bind()
const detached = user.greet;
console.log(detached.call({ name: "Grace" }));     // Hi, Grace
const bound = user.greet.bind(user);
console.log(bound());                              // Hi, Ada

// 3. new binding
function Person(name) { this.name = name; }
console.log(new Person("Lin").name);               // Lin
```

#### When to Use It & How to Approach Problems with It

1. **`this` is `undefined`?** Look at the call, not at where the function is written. Was the method detached from its object?
2. **Passing a method as a callback?** Use `bind`, or wrap the call in an arrow function.
3. **Writing a method on an object?** Use method shorthand. Keep arrows for the callbacks inside it.
4. **To work out `this`,** check in order: `new`, then `call` / `apply` / `bind`, then the object left of the dot, then the default.

- **Best practice — Use arrow functions for callbacks inside methods, regular methods on objects/classes** That way object methods get dynamic `this`, and inner `.map()` / `setTimeout()` callbacks inherit it cleanly.
- **Anti-pattern — Passing an unbound method directly as a callback (`setTimeout(user.greet, 100)`)** Detaching `user.greet` loses its implicit `user` receiver; pass `() => user.greet()` or `user.greet.bind(user)`.

> **Interview**
>
> Calling `.bind()` twice (`fn.bind(a).bind(b)`) does **not** rebind `this` to `b` — the first `.bind(a)` permanently locks `this` to `a`. Only `new` can override a hard-bound function's `this`.

### Questions

1. Why does an arrow function fail as an object method?

Why does defining an object method as an arrow function (`const obj = { name: "Ada", greet: () => this.name }`) fail?

#### 1. Use Method Shorthand **Literals create no scope**

An object literal `{ ... }` does **not** create a lexical scope! So the arrow function inherits `this` from the surrounding module or global scope (`undefined` in ESM), *not* `obj`. Use method shorthand (`greet() { return this.name; }`) for object methods.

2. What is the difference between `call`, `apply`, and `bind`?

#### 1. Invoke Now or Bind Later **Only bind defers**

`call` and `apply` invoke the function immediately with the specified `this` (`call` takes comma-separated arguments, `apply` takes an array of arguments). `bind` does **not** invoke the function — it returns a new function with `this` (and optional leading arguments) permanently bound.

> **Interactive animation:** `q-20-call-apply-bind`

3. Predict the output of each call.

#### 1. Look Left of the Dot **Arrows borrow outer this**

Ask one question for every call: "what is directly left of the dot, at the moment of the call?" The nested arrow function has no `this` of its own, so it uses the one from `team()`.

```javascript
const club = {
  name: "Chess",
  members: ["Ana", "Bob"],
  title() { return this?.name; },
  team() { return this.members.map((m) => `${m}@${this.name}`); },
};

const other = { name: "Go", title: club.title };
const { title } = club;
console.log(club.title(), other.title(), title());   // Chess Go undefined
console.log(club.team());                            // [ 'Ana@Chess', 'Bob@Chess' ]
```

<a id="unit-5"></a>

## Unit 5 — Objects, Prototypes & Metaprogramming

What every JavaScript object really is under the hood: property descriptors, prototype delegation, `class` syntax with true private fields, deep copying, and intercepting object operations with `Proxy` and `Reflect`.

<a id="21-property-descriptors"></a>

## 21. Objects & Property Descriptors

### Theory

- **Data descriptor** `value`, `writable`, `enumerable`, `configurable` <!-- great -->
- **Accessor descriptor** `get`, `set`, `enumerable`, `configurable` <!-- great -->
- **Immutability tiers** `preventExtensions` < `seal` < `freeze` <!-- good -->
- **Inspect** `Object.getOwnPropertyDescriptor(obj, key)` <!-- great -->

In [topic 7](#7-objects-and-references) you used objects as simple key-value maps. Internally, every property is not just a value — it is a **Property Descriptor** carrying metadata flags: `writable` (can its value change?), `enumerable` (does it show up in `Object.keys()` and `for...in`?), and `configurable` (can it be deleted or have its flags changed?). Alternatively, a property can be an **accessor** (`get` / `set`) that runs logic whenever it is read or written.

> **Analogy** 🎬
>
> **Picture it — a museum display case**
>
> A normal property `{ x: 1 }` sits on an open table (`writable: true, enumerable: true, configurable: true`). `Object.defineProperty()` puts it in a locked glass case: you can make it read-only (`writable: false`), hide it from inventory scans (`enumerable: false`), or bolt the case to the floor (`configurable: false`).

#### Data descriptors, accessors, and freeze levels

1. **`Object.preventExtensions(obj)`:** No new properties can be added; existing ones can still be modified or deleted.
2. **`Object.seal(obj)`:** Prevents extensions AND sets `configurable: false` on all existing properties (values remain writable).
3. **`Object.freeze(obj)`:** Seals AND sets `writable: false` on all data properties — shallowly immutable!

> **Diagram:** `freeze-levels-table` — Three Lock Levels — Each One Forbids One More Thing. Three lock levels, each forbidding one more thing. `preventExtensions` → no adding; `seal` → also no deleting; `freeze` → also no changing values.

> **Interactive animation:** `property-flags` — rendered by the page script in the HTML version.

```javascript
const cfg = {};
Object.defineProperty(cfg, "apiKey", {
  value: "sk-123",
  writable: false,
  enumerable: false,
  configurable: false,
});
console.log(cfg.apiKey, Object.keys(cfg));   // sk-123 []

// Getters and setters validate reads/writes transparently
const box = {
  _v: 10,
  get value() { return this._v; },
  set value(n) {
    if (n < 0) throw new RangeError("neg");
    this._v = n;
  },
};
box.value = 25;
console.log(box.value);                      // 25
```

#### When to Use It & How to Approach Problems with It

1. **A property does not show up in `Object.keys`?** Read its flags with `Object.getOwnPropertyDescriptor` and check `enumerable`.
2. **Shared config that nobody may change?** `Object.freeze` it. It is shallow, so nested objects need their own freeze.
3. **Which level do you need?** `preventExtensions` stops new keys, `seal` also stops deletion, `freeze` also stops writes.
4. **Logic on read or write of one property?** Use `get` and `set`. For every property, see [topic 25](#25-proxy-and-reflect).

- **Best practice — Use `Object.freeze()` on shared config constants** In strict mode, accidental mutation immediately throws a `TypeError`.
- **Anti-pattern — Assuming `Object.freeze()` is deep** Nested objects inside a frozen object are still mutable unless frozen recursively.

> **Interview**
>
> When you add a property via `Object.defineProperty(obj, "k", { value: 1 })`, any omitted flags default to **`false`** — the exact opposite of `obj.k = 1`, where all three flags default to `true`.

### Questions

1. Why doesn't `array.length` appear when you run `Object.keys([10, 20])`?

#### 1. Check the Enumerable Flag **Non-enumerable property**

Because `length` is defined on arrays with `enumerable: false`. `Object.keys()` only returns own **enumerable** string keys, whereas `Object.getOwnPropertyNames([10, 20])` returns `['0', '1', 'length']`.

2. Write `deepFreeze`, and say when you would not use it.

#### 1. Freeze Children First **Costly on large data**

Freeze the object first, then its children. Skip values that are already frozen, which also stops endless loops on circular data. Freezing large data costs time, so many teams do it only in development and rely on not mutating in production.

```javascript
function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
}

const config = deepFreeze({ db: { host: "localhost" } });
try {
  config.db.host = "evil";
} catch (err) {
  console.log(err.name, config.db.host);   // TypeError localhost
}
```

> **Interactive animation:** `q-21-deep-freeze`

<a id="22-prototypes-and-chain"></a>

## 22. Prototypes & the Prototype Chain

### Theory

- **Internal link** `[[Prototype]]` (read via `Object.getPrototypeOf`) <!-- great -->
- **Delegation** Property lookup walks up the chain until `null` <!-- great -->
- **Own check** `Object.hasOwn(obj, key)` (ES2022) <!-- great -->
- **Avoid** Mutating `__proto__` at runtime (deoptimizes V8) <!-- bad -->

JavaScript does not copy methods onto every instance like classical class-based languages. Instead, every object holds a hidden internal link called **`[[Prototype]]`** pointing to another object (or `null` at the top of the chain). When you read `dev.greet()`, the engine checks `dev` first; if not found, it follows `[[Prototype]]` to `proto`, then `Object.prototype`, and finally `null` (returning `undefined`). Writing `dev.x = 1`, by contrast, normally creates or updates an **own property** directly on `dev`. There are two exceptions: if the chain has a **setter** for `x`, that setter runs instead, and if it has a **read-only** `x`, the write fails (a `TypeError` in strict mode).

> **Analogy** 🎬
>
> **Picture it — a help-desk escalation chain**
>
> You ask Tier-1 support (`dev`) for `greet`. They don't know it, so they escalate to Tier-2 (`proto`), who has the answer. If nobody up to the CEO (`Object.prototype`) knows it, the chain ends at `null` and you get `undefined`.

> **Diagram:** `prototype-lookup-walk` — dev.greet Is Not on dev — the Lookup Follows [[Prototype]] to Find It. `dev.greet` is found through `[[Prototype]]`. `dev` (no `greet`) → `proto` (found) → it runs with `this` = `dev`. A missing name walks to `Object.prototype` → `null` → `undefined`.

> **Interactive animation:** `prototype-chain` — rendered by the page script in the HTML version.

```javascript
const proto = { greet() { return `Hello, ${this.name}`; } };
const dev = Object.create(proto);
dev.name = "Ada";

console.log(dev.greet());                                  // Hello, Ada
console.log(Object.hasOwn(dev, "name"), Object.hasOwn(dev, "greet"));
// true false
console.log(Object.getPrototypeOf(dev) === proto);         // true
```

#### When to Use It & How to Approach Problems with It

1. **Where does this method come from?** Check the object first, then walk up with `Object.getPrototypeOf` until `null`.
2. **Own property or inherited?** Ask `Object.hasOwn(obj, key)`. It also works on objects with a null prototype.
3. **Keys come from untrusted input?** Use a `Map` or `Object.create(null)`, so there are no inherited keys.
4. **Tempted to add a method to `Array.prototype`?** Write a plain function instead. Patching built-ins breaks other code.

- **Best practice — Use `Object.create(null)` for untrusted dictionary maps** A null-prototype object has no inherited `toString` or `__proto__` keys, preventing prototype-pollution bugs (or better yet, use `Map`).
- **Anti-pattern — Monkey-patching `Array.prototype` or `Object.prototype`** Mutating built-in prototypes breaks libraries, causes name collisions with future ECMAScript methods, and slows down property lookups globally.

> **Interview**
>
> Distinguish **`Fn.prototype`** (the object that becomes the `[[Prototype]]` of instances created by `new Fn()`) from **`Object.getPrototypeOf(fn)`** (the function object's own prototype, which is `Function.prototype`).

#### How `instanceof` decides

`value instanceof Class` walks up the prototype chain of `value` and looks for `Class.prototype`. It asks about **links**, not about who created the object. That is why it fails for objects from another iframe, which has its own `Array` and its own `Error`.

```javascript
class Animal {}
class Dog extends Animal {}
const rex = new Dog();

console.log(rex instanceof Dog, rex instanceof Animal);       // true true
console.log(Animal.prototype.isPrototypeOf(rex));             // true
console.log(Object.create(null) instanceof Object);           // false
```

### Questions

1. What four steps happen when you execute `new Person("Ada")`?

#### 1. Create, Link, Call, Return **Four small steps**

1. A brand-new empty object is created. 2. Its `[[Prototype]]` is linked to `Person.prototype`. 3. `Person` is called with `this` bound to that new object. 4. If `Person` does not explicitly return a non-null object, the newly created object is returned automatically.

2. Why is `Object.hasOwn(obj, key)` preferred over `obj.hasOwnProperty(key)`?

#### 1. Call the Static Method **Works on null prototype**

If `obj` was created with `Object.create(null)` (like `Object.groupBy()` returns), `obj.hasOwnProperty` does not exist and throws a `TypeError`. `Object.hasOwn(obj, key)` is a static method that works safely on every object, including null-prototype objects.

3. Write your own version of `new`.

#### 1. Rebuild the Four Steps **Nothing magic inside**

This shows that `new` is only four small steps.

```javascript
function create(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype);   // 1 and 2: new object, linked
  const result = Constructor.apply(obj, args);        // 3: run with this = obj
  return result !== null && typeof result === "object" ? result : obj;   // 4
}

function Person(name) { this.name = name; }
Person.prototype.hi = function () { return `Hi, ${this.name}`; };

const p = create(Person, "Ada");
console.log(p.hi(), p instanceof Person);   // Hi, Ada true
```

> **Interactive animation:** `q-22-my-new`

<a id="23-classes-and-private-fields"></a>

## 23. Classes, Inheritance & Private Fields

### Theory

- **Under the hood** Syntactic sugar over prototypes + `constructor` <!-- great -->
- **Private fields** `#balance` (hard engine-enforced privacy) <!-- great -->
- **Inheritance** `extends` + `super()` before `this` <!-- good -->
- **Hoisting** Name is hoisted but in the TDZ, like let <!-- ok -->

ES6 `class` syntax is a clean, readable layer over JavaScript's prototype system — methods declared inside `class Account` live on `Account.prototype` (shared by all instances, non-enumerable), while class fields live on each instance. Modern JavaScript also adds **true private fields and methods (`#balance`)**, enforced by the engine itself: accessing `acc.#balance` outside the class is a compile-time `SyntaxError`, and private fields never appear in `Object.keys()` or `JSON.stringify()`.

> **Diagram:** `class-fields-vs-prototype` — Each Instance Owns Its Fields — All Instances Share the Methods. `acc` (`owner`, `#balance: 150`) and `bob` (`owner`, `#balance: 20`) each keep their own fields → both link through `[[Prototype]]` to one `Account.prototype` holding `deposit()` and `get balance`.

> **Analogy** 🎬
>
> **Picture it — a bank vault vs a sticky note saying "Do Not Touch"**
>
> The old `_balance` naming convention was just a polite sticky note — any caller could still read or overwrite `acc._balance`. A `#balance` field is a real steel vault door that only methods defined inside `class Account` have the key to open.

```javascript
class Account {
  #balance = 0;
  constructor(owner, initial = 0) {
    this.owner = owner;
    this.#balance = initial;
  }
  deposit(amt) { this.#balance += amt; }
  get balance() { return this.#balance; }
}

const acc = new Account("Ada", 100);
acc.deposit(50);
console.log(acc.owner, acc.balance, Object.keys(acc));
// Ada 150 [ 'owner' ]
```

#### When to Use It & How to Approach Problems with It

1. **Data that outside code must never touch?** Use a `#` field. A leading underscore is only a convention.
2. **Subclass needs a parent's private field?** Offer a getter or setter. Subclasses cannot reach `#` fields.
3. **Method passed as a callback fails on a private field?** It lost `this`. Keep it with an arrow, as in [topic 20](#20-this-binding).
4. **Reaching for a third level of `extends`?** Compose helper objects or functions instead.

- **Best practice — Prefer composition over deep `extends` chains** Keep class hierarchies 1–2 levels deep; compose shared capabilities with helper objects or functions.
- **Anti-pattern — Using `this` in a subclass `constructor` before calling `super()`** In derived classes, `super()` allocates `this`; touching `this` before `super()` throws a `ReferenceError`.

> **Interview**
>
> Class bodies always run in **strict mode**, class methods are **non-enumerable**, and calling a class without `new` throws a `TypeError` (unlike legacy constructor functions).

#### In which order does a new object get built?

> **Interactive animation:** `class-init-order` — rendered by the page script in the HTML version.

The parent is built completely before the fields of the child exist. So a parent constructor that calls an overridden method will see the child's fields as `undefined`.

```javascript
class Base {
  constructor() { this.describe(); }
  describe() { console.log("base"); }
}
class Child extends Base {
  label = "ready";
  describe() { console.log("label is", this.label); }
}
new Child();                         // label is undefined
console.log(new Child().label);
// label is undefined
// ready
```

> **Warning**
>
> Do not call methods that a subclass can override from a constructor. Build the object first, then call `start()` or a static factory method.

#### Static members and private helpers

1. **`static`** members belong to the class itself: `Temperature.fromF(212)`. They suit factory methods and constants.
2. **`static { ... }`** blocks run once, when the class is created.
3. **`#name in obj`** checks whether an object really was built by this class.
4. **Getters** compute a value on every read, and **setters** can check a value before storing it.

```javascript
class Temperature {
  static #count = 0;
  #celsius;
  constructor(celsius) { this.#celsius = celsius; Temperature.#count++; }
  static fromF(f) { return new Temperature(((f - 32) * 5) / 9); }
  static get count() { return Temperature.#count; }
  static isTemperature(x) { return typeof x === "object" && x !== null && #celsius in x; }
  get celsius() { return this.#celsius; }
}

const t = Temperature.fromF(212);
console.log(t.celsius, Temperature.count);                                       // 100 1
console.log(Temperature.isTemperature(t), Temperature.isTemperature({ celsius: 1 }));   // true false
```

### Questions

1. Can a subclass access a parent class's `#privateField`?

#### 1. Expose a Getter or Setter **Not even subclasses**

No! `#privateField` is strictly private to the lexical class body that declared it — not even subclasses can read it. Expose a getter/setter or a protected convention if subclasses need controlled access.

2. You pass `counter.increment` as a callback and get "Cannot read private member". Why?

#### 1. Keep this With Arrows **Detached method loses this**

The method was detached from its object, so `this` is `undefined`. Pass an arrow function, or declare the method as an arrow **field**. The field costs one function per instance, while a normal method is shared.

```javascript
class Counter {
  #n = 0;
  increment() { return ++this.#n; }
  incrementBound = () => ++this.#n;
}
const counter = new Counter();
const run = (fn) => { try { return fn(); } catch (err) { return err.name; } };

console.log(run(counter.increment));            // TypeError
console.log(run(() => counter.increment()));    // 1
console.log(run(counter.incrementBound));       // 2
```

> **Interactive animation:** `q-23-private-callback`

3. Share behaviour between classes that have no common parent.

#### 1. Composition or a Mixin **No common parent needed**

Use composition, or a **mixin**: a function that takes a class and returns a subclass with extra methods.

```javascript
const Timestamped = (Base) => class extends Base {
  createdAt = 0;
  age(now) { return now - this.createdAt; }
};

class Note { text = "hi"; }
class Photo { size = 3; }
const TimedNote = Timestamped(Note);
const TimedPhoto = Timestamped(Photo);
console.log(new TimedNote().age(5), new TimedNote().text, new TimedPhoto().size);   // 5 hi 3
```

<a id="24-copying-and-immutability"></a>

## 24. Copying, Immutability & Equality Deep Dive

### Theory

- **Shallow copy** `{ ...obj }`, `Object.assign()`, `[...arr]` <!-- good -->
- **Deep copy** `structuredClone(obj)` (built-in!) <!-- great -->
- **SameValue** `Object.is(a, b)` (handles `NaN` & `-0`) <!-- great -->
- **Clone limits** `structuredClone` cannot clone functions or DOM nodes <!-- ok -->

In [topic 10](#10-destructuring-rest-spread) you saw that object/array spread (`{ ...a }`, `[...arr]`) only copies the top level — nested objects and arrays still point to the same shared references. The built-in **`structuredClone()`** solves deep copying natively: it handles nested objects, arrays, `Date`, `Map`, `Set`, `RegExp`, `ArrayBuffer`, and even circular references — without the data loss of the old `JSON.parse(JSON.stringify(x))` hack (which silently turns `Date` into strings, drops `undefined`, and crashes on `BigInt` or cycles).

> **Diagram:** `shallow-vs-structured-clone` — push(30) Leaks Through a Shallow Copy, Not a Deep One. Shallow: `orig.scores` and `shallow.scores` point to one array, so `push(30)` changes both. Deep: `structuredClone` makes two arrays, so `orig` stays `[10, 20]`.

> **Analogy** 🎬
>
> **Picture it — copying a folder of shortcuts vs copying the actual files**
>
> A shallow copy (`{ ...orig }`) duplicates the outer folder, but every nested subfolder inside is still a shortcut pointing back to the original. `structuredClone()` recursively duplicates every folder and file inside.

> **Interactive animation:** `copy-depth` — rendered by the page script in the HTML version.

```javascript
const orig = { name: "Ada", scores: [10, 20] };

// Shallow copy shares the inner `scores` array!
const shallow = { ...orig };
shallow.scores.push(30);
console.log(orig.scores);                // [ 10, 20, 30 ]

// structuredClone() creates an independent deep copy
const deep = structuredClone(orig);
deep.scores.push(99);
console.log(orig.scores, deep.scores);   // [ 10, 20, 30 ] [ 10, 20, 30, 99 ]

// Object.is() fixes the two edge cases of ===: NaN and signed zero
console.log(Object.is(NaN, NaN), Object.is(+0, -0));   // true false
```

#### When to Use It & How to Approach Problems with It

1. **Only top-level changes?** A spread copy is enough. Nested changes need a copy of each level or a deep copy.
2. **Need a full copy of data?** Use `structuredClone`. It handles `Date`, `Map`, `Set` and cycles.
3. **Copying functions or class instances?** `structuredClone` throws on functions and drops the prototype. Write a clone method.
4. **Comparing by content?** Walk the keys recursively and compare the end values with `Object.is`.

- **Best practice — Use `structuredClone()` for deep cloning data** It is built into browsers and Node 17+, handles circular references, and preserves `Map`/`Set`/`Date`.
- **Anti-pattern — Using `JSON.parse(JSON.stringify(obj))` to deep clone** It destroys `Date`, `Map`, `Set`, `RegExp`, `Infinity`, `NaN`, and `undefined` properties, and throws on circular references.

> **Interview**
>
> Know JavaScript's three equality algorithms: `==` (Abstract Equality with coercion), `===` (Strict Equality: `NaN !== NaN`, `+0 === -0`), and `Object.is()` / SameValue (`Object.is(NaN, NaN)` is `true`, `Object.is(+0, -0)` is `false`). `Map` and `Set` use SameValueZero (`NaN` equals `NaN`, `+0` equals `-0`).

### Questions

1. What happens if you pass an object containing a function to `structuredClone()`?

#### 1. Rebuild Functions Separately **Throws DataCloneError**

`structuredClone()` throws a `DataCloneError` (`DOMException`), because functions and closures cannot be serialized by the structured clone algorithm. Strip or rebuild functions separately if you need to clone a hybrid object.

2. What does `structuredClone` lose when you copy an instance of your own class?

#### 1. Write a Clone Method **Prototype and methods gone**

It copies the public data, but the result is a plain object: the prototype, the methods and the private fields are gone. Getters become plain values. Give the class its own `clone()` method instead.

```javascript
class Point {
  constructor(x, y) { this.x = x; this.y = y; }
  length() { return Math.hypot(this.x, this.y); }
  clone() { return new Point(this.x, this.y); }
}
const p = new Point(3, 4);
console.log(structuredClone(p) instanceof Point, p.clone().length());   // false 5
```

> **Interactive animation:** `q-24-clone-class`

3. Write `deepEqual(a, b)` for plain objects, arrays and primitives.

#### 1. Recurse Over Keys **`Object.is` handles NaN**

`Object.is` settles primitives, including `NaN`. For objects, compare the number of keys and then each key. For real code use `isDeepStrictEqual` from `node:util` or a tested library, which also handles `Map`, `Date` and cycles.

```javascript
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}

console.log(deepEqual({ a: [1, { b: NaN }] }, { a: [1, { b: NaN }] }));   // true
console.log(deepEqual([1, 2], { 0: 1, 1: 2 }));                          // false
```

<a id="25-proxy-and-reflect"></a>

## 25. `Proxy` & `Reflect`

### Theory

- **Metaprogramming** Intercept `get`, `set`, `has`, `deleteProperty`, `apply` <!-- great -->
- **Forwarding** Always pair with `Reflect.*` <!-- great -->
- **Real-world use** Vue 3 reactivity, validation, mocking, negative indexing <!-- great -->
- **Overhead** Slower than direct property access in hot loops <!-- ok -->

A **`Proxy`** wraps a target object and intercepts fundamental language operations — property reads (`get`), writes (`set`), `in` checks (`has`), `delete`, and even function calls (`apply`) — via handler **traps**. Unlike getters/setters ([topic 21](#21-property-descriptors)), which must be defined one property name at a time, a `Proxy` intercepts *every* property, including keys that do not exist yet. Always forward default behaviour through **`Reflect`** (`Reflect.get`, `Reflect.set`), which mirrors every Proxy trap 1-to-1 and preserves the proper `receiver` (`this`) for inherited getters.

> **Diagram:** `proxy-set-trap` — Every Write Passes the set Trap Before It Reaches the Target. `validated.age = 31` → `set` trap check passes → `Reflect.set` writes the target. `validated.age = -5` → check fails → `RangeError`, target stays `31`.

> **Analogy** 🎬
>
> **Picture it — a security checkpoint in front of a vault**
>
> Every visitor asking to read or modify anything inside the vault (`target`) must pass through the checkpoint guard (`handler`). The guard can inspect, log, transform, or reject the request — and when approved, hands it through the official pass-through window (`Reflect`).

> **Interactive animation:** `proxy-trap` — rendered by the page script in the HTML version.

```javascript
const target = { age: 30 };

const validated = new Proxy(target, {
  set(obj, prop, val, receiver) {
    if (prop === "age" && (typeof val !== "number" || val < 0)) {
      throw new RangeError("age must be a non-negative number");
    }
    return Reflect.set(obj, prop, val, receiver);
  },
});

validated.age = 31;
console.log(validated.age);   // 31

try {
  validated.age = -5;
} catch (e) {
  console.log(e.name + ":", e.message);
  // RangeError: age must be a non-negative number
}
```

#### When to Use It & How to Approach Problems with It

1. **Need to react to any property, even ones that do not exist yet?** Use a `Proxy`. For one known name, a getter or setter is simpler.
2. **Writing a trap?** Forward the default work through `Reflect`, and return `Reflect.set(...)` from a `set` trap.
3. **The target has `#` fields?** Calls through a proxy can throw a `TypeError`. See [topic 23](#23-classes-and-private-fields).
4. **Code in a hot loop?** A proxy is slower than direct property access, so measure before you keep it there.

- **Best practice — Always return `Reflect.set(obj, prop, val, receiver)` from a `set` trap** In strict mode, returning a falsy value (or forgetting `return`) throws a `TypeError` even if the write succeeded!
- **Anti-pattern — Wrapping objects with `#private` fields blindly in a `Proxy`** Private field lookups check the exact receiver object identity (`this`), so calling a method through a Proxy throws `TypeError: Cannot read private member` unless the method is bound to the target.

> **Interview**
>
> Why does `Reflect.get(target, prop, receiver)` take a third `receiver` argument instead of just doing `target[prop]`? Because if `target` inherits a getter that accesses `this.otherProp`, passing `receiver` ensures `this` inside that getter points to the Proxy (so nested reads are also intercepted), rather than bypassing the Proxy!

### Questions

1. Add Python-style negative array indexing using a `Proxy`

How can you implement Python-style negative array indexing (`arr[-1]`) using a `Proxy`?

#### 1. Intercept the Get Trap **`arr[-1]` works**

Intercept `get`: if the property is a negative integer string, convert it to `target.length + index` before calling `Reflect.get`.

```javascript
const negArray = (arr) => new Proxy(arr, {
  get(target, prop, receiver) {
    const idx = Number(prop);
    if (Number.isInteger(idx) && idx < 0) {
      return Reflect.get(target, String(target.length + idx), receiver);
    }
    return Reflect.get(target, prop, receiver);
  },
});

const letters = negArray(["a", "b", "c"]);
console.log(letters[-1], letters[-2]);   // c b
```

2. Build a tiny reactive object: run a function again whenever a value it uses changes.

#### 1. Track Reads, Rerun on Set **The idea behind Vue**

This is the idea behind Vue. The `get` trap records **who** is reading, and the `set` trap runs those readers again.

```javascript
let activeEffect = null;

function reactive(target) {
  const readers = new Map();                       // key -> functions that read it
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (activeEffect) {
        if (!readers.has(key)) readers.set(key, new Set());
        readers.get(key).add(activeEffect);
      }
      return Reflect.get(obj, key, receiver);
    },
    set(obj, key, value, receiver) {
      const ok = Reflect.set(obj, key, value, receiver);
      readers.get(key)?.forEach((fn) => fn());
      return ok;
    },
  });
}
function effect(fn) { activeEffect = fn; fn(); activeEffect = null; }

const state = reactive({ count: 1, name: "x" });
effect(() => console.log("count is", state.count));
state.count = 2;
state.name = "y";        // nobody reads name, so nothing runs
// count is 1
// count is 2
```

> **Interactive animation:** `q-25-reactive-effect`

<a id="unit-6"></a>

## Unit 6 — Built-in Collections, Iteration & Data

Moving beyond plain objects and arrays: hash collections, unique symbols, lazy generators, binary buffers, regular expressions, and locale-aware formatting.

<a id="26-map-set-weak-collections"></a>

## 26. `Map`, `Set`, `WeakMap` & `WeakSet`

### Theory

- **`Map`** Any key type, `O(1)` size, insertion-ordered <!-- great -->
- **`Set`** Unique values + ES2025 `union`/`intersection`/`difference` <!-- great -->
- **`WeakMap` / `WeakSet`** Keys held weakly (no GC leaks) <!-- great -->
- **Equality** SameValueZero (`NaN` matches `NaN`) <!-- good -->

Plain objects `{}` only accept string or symbol keys and suffer from prototype collisions (`"toString"`, `"constructor"`). **`Map`** is a true hash map: any value (including objects or functions) can be a key, `.size` is `O(1)`, and frequent insertions/deletions are optimized by engines. **`Set`** stores unique values with `O(1)` `.has()` lookup, and ES2025 added mathematical set operations (`.union()`, `.intersection()`, `.difference()`, `.symmetricDifference()`, `.isSubsetOf()`). **`WeakMap`** and **`WeakSet`** hold object keys *weakly*: once no other reference to a key object exists, the garbage collector automatically frees both the key and its associated entry — ideal for attaching metadata or caches to DOM nodes without leaking memory.

> **Diagram:** `map-vs-weakmap-reachability` — After user = null, Map Keeps the Object Alive — WeakMap Does Not. After `user = null`: a `Map` entry still holds `{ id: 1 }` strongly (size 1) → a `WeakMap` entry holds it weakly, so the garbage collector may free both.

> **Interactive animation:** `weakmap-release` — rendered by the page script in the HTML version.

> **Analogy** 🎬
>
> **Picture it — coat-check tags that evaporate when the guest leaves**
>
> A `Map` keeps holding a guest's coat forever even after the guest has left the building (memory leak if you forget to `.delete()`). A `WeakMap` is a magic coat-check: the instant the guest leaves (no references left to the object), their coat vanishes automatically.

```javascript
// Map accepts object keys and tracks size in O(1)
const scores = new Map();
const userObj = { id: 1 };
scores.set(userObj, 98);
console.log(scores.get(userObj), scores.size);   // 98 1

// ES2025 Set methods
const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);
console.log([...a.union(b)], [...a.intersection(b)], [...a.difference(b)]);
// [ 1, 2, 3, 4 ] [ 2, 3 ] [ 1 ]
```

#### When to Use It & How to Approach Problems with It

1. **Keys added and removed all the time, or keys that are objects?** Use a `Map`.
2. **Asking "have I seen this?" again and again?** Use a `Set` and `has`, not `includes` on an array.
3. **Extra data about an object you do not own, such as a DOM node?** Use a `WeakMap`, so the entry can be freed with the object.
4. **Need to list the entries or count them?** A `WeakMap` cannot do that. Use a `Map` and delete entries yourself.

- **Best practice — Use `Map` for dynamic dictionaries and `Set` for membership checks** `set.has(x)` is `O(1)` vs `array.includes(x)` at `O(n)`.
- **Anti-pattern — Trying to iterate a `WeakMap` or check its `.size`** Because garbage collection timing is non-deterministic, `WeakMap` and `WeakSet` intentionally have no `.size`, `.keys()`, or iteration methods.

> **Interview**
>
> When should you choose a plain object `{}` over `Map`? Use `{}` for fixed-shape records that need `JSON.stringify()` or destructuring. Use `Map` for dynamic key-value tables with frequent adds/deletes, non-string keys, or untrusted user-supplied keys.

#### Grouping and filling in missing entries

`Map.groupBy` groups by any key, including objects. `getOrInsert` and `getOrInsertComputed` (ES2026) replace the usual "check, then set" lines. On older engines, write the check yourself.

```javascript
const orders = [
  { city: "Oslo", total: 5 }, { city: "Pune", total: 9 }, { city: "Oslo", total: 2 },
];
const byCity = Map.groupBy(orders, (order) => order.city);
console.log([...byCity].map(([city, list]) => `${city}:${list.length}`));   // [ 'Oslo:2', 'Pune:1' ]

const index = new Map();
for (const word of ["apple", "avocado", "banana"]) {
  // ES2026: index.getOrInsertComputed(word[0], () => []).push(word);
  if (!index.has(word[0])) index.set(word[0], []);
  index.get(word[0]).push(word);
}
console.log(Object.fromEntries(index));   // { a: [ 'apple', 'avocado' ], b: [ 'banana' ] }
```

### Questions

1. Remove duplicate primitives in one line, keeping insertion order

How do you deduplicate an array of primitives in one line while preserving insertion order?

#### 1. Spread a Set **Order preserved**

Pass the array to `new Set(arr)` and spread it back into an array: `[...new Set(arr)]`. Both `Set` and `Map` strictly preserve insertion order.

```javascript
console.log([...new Set([3, 1, 2, 1, 3])]);   // [ 3, 1, 2 ]
```

2. Build an LRU cache with a `Map`

Build an LRU cache (drops the least recently used item) with a `Map`.

#### 1. Reinsert on Every Use **O(1) per step**

A `Map` remembers insertion order. Deleting a key and setting it again moves it to the end, so the first key is always the oldest. Every step is `O(1)`.

```javascript
class LRU {
  #items = new Map();
  constructor(capacity) { this.capacity = capacity; }
  get(key) {
    if (!this.#items.has(key)) return undefined;
    const value = this.#items.get(key);
    this.#items.delete(key);
    this.#items.set(key, value);          // now the newest
    return value;
  }
  set(key, value) {
    this.#items.delete(key);
    this.#items.set(key, value);
    if (this.#items.size > this.capacity) {
      this.#items.delete(this.#items.keys().next().value);
    }
  }
  keys() { return [...this.#items.keys()]; }
}

const cache = new LRU(2);
cache.set("a", 1);
cache.set("b", 2);
cache.get("a");
cache.set("c", 3);
console.log(cache.keys());   // [ 'a', 'c' ]
```

> **Interactive animation:** `q-26-lru-cache`

<a id="27-symbols"></a>

## 27. Symbols & Well-Known Symbols

### Theory

- **Uniqueness** Every `Symbol("x")` is globally unique <!-- great -->
- **Hidden from** `Object.keys()`, `for...in`, `JSON.stringify()` <!-- good -->
- **Well-known** `Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag` <!-- great -->
- **Shared registry** `Symbol.for("key")` (cross-realm) <!-- ok -->

A **`Symbol`** is a primitive value guaranteed to be unique — `Symbol("id") === Symbol("id")` is always `false`. That makes Symbols collision-free property keys for metadata that won't clash with user properties or show up in `JSON.stringify()`. Even more importantly, JavaScript uses **Well-Known Symbols** (like `Symbol.iterator`, `Symbol.asyncIterator`, and `Symbol.toPrimitive`) as internal protocol hooks: implementing `[Symbol.iterator]()` on any object makes it work natively with `for...of`, spread `[...obj]`, and destructuring.

> **Diagram:** `symbol-iterator-hook` — [...range] Works Because range Has a Symbol.iterator Method. `[...range]` → `range[Symbol.iterator]()` → iterator object → `next()` gives 1, 2, 3, then `done: true` → `[1, 2, 3]`.

> **Interactive animation:** `symbol-iterator` — rendered by the page script in the HTML version.

> **Analogy** 🎬
>
> **Picture it — a standardized USB port on custom hardware**
>
> `for...of` and `[...x]` don't care what kind of object you built — they just look for the `[Symbol.iterator]` port. Plug that method into your custom `Range` or `Tree` class and every built-in language feature immediately knows how to read values out of it.

```javascript
// Collision-free symbol property (invisible to Object.keys)
const ID = Symbol("id");
const rec = { name: "Ada", [ID]: 42 };
console.log(rec[ID], Object.keys(rec));   // 42 [ 'name' ]

// Well-known Symbol.iterator makes any object iterable
const range = {
  from: 1,
  to: 3,
  [Symbol.iterator]() {
    let cur = this.from;
    return {
      next: () => (cur <= this.to ? { value: cur++, done: false } : { done: true }),
    };
  },
};
console.log([...range]);                  // [ 1, 2, 3 ]
```

#### When to Use It & How to Approach Problems with It

1. **Adding a hidden tag to someone else's object?** A symbol key will not clash with their keys.
2. **Should your class work with `for...of` and spread?** Add `[Symbol.iterator]`, as in [topic 28](#28-iterators-and-generators).
3. **Must the data reach JSON?** Do not use a symbol key. `JSON.stringify` skips it.
4. **Need real privacy?** Symbols are still visible through `Reflect.ownKeys`. Use `#` fields.

- **Best practice — Use well-known symbols to integrate custom classes with JS syntax** `[Symbol.iterator]` enables `for...of`; `[Symbol.toStringTag]` customizes `Object.prototype.toString.call(obj)`.
- **Anti-pattern — Treating Symbols as security/privacy** `Object.getOwnPropertySymbols(obj)` and `Reflect.ownKeys(obj)` reveal all symbol keys. Use `#private` class fields ([topic 23](#23-classes-and-private-fields)) for true privacy.

> **Interview**
>
> `Symbol("foo")` creates a brand-new unique symbol every time; `Symbol.for("foo")` looks up `"foo"` in the global symbol registry and returns the *same* symbol across modules and iframes/realms.

#### `using`: automatic cleanup

`using` calls the object's `[Symbol.dispose]()` method when the block ends, even after an error or an early `return`. It is the JavaScript version of Python's `with`. For async cleanup there is `await using` with `[Symbol.asyncDispose]()`. It is planned for ES2027 and already works in Node.js 24+, Chromium browsers and TypeScript.

```javascript
const openFile = (name) => {
  console.log("open", name);
  return { name, [Symbol.dispose]() { console.log("close", name); } };
};

{
  using a = openFile("a.txt");
  using b = openFile("b.txt");
  console.log("working with", a.name, b.name);
}
// open a.txt
// open b.txt
// working with a.txt b.txt
// close b.txt
// close a.txt
```

### Questions

1. Why does `JSON.stringify` leave out symbol-keyed properties?

Why doesn't `JSON.stringify({ [Symbol("a")]: 1, b: 2 })` include the symbol property?

#### 1. String Keys Only **Silently skipped**

JSON only supports string keys. By specification, `JSON.stringify` completely skips all symbol-keyed properties (just as it skips `undefined` and function values).

2. Make a `Money` object that works in both `${money}` and `money * 2`.

#### 1. Define toPrimitive **One method, every conversion**

`[Symbol.toPrimitive](hint)` is called for every conversion. The hint says what the operation wants: `"string"`, `"number"` or `"default"`.

```javascript
class Money {
  constructor(cents) { this.cents = cents; }
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? `$${(this.cents / 100).toFixed(2)}` : this.cents;
  }
}
const price = new Money(1250);
console.log(`${price}`, price * 2, price > new Money(999));   // $12.50 2500 true
```

> **Interactive animation:** `q-27-to-primitive`

<a id="28-iterators-and-generators"></a>

## 28. Iterators & Generators

### Theory

- **Iterator protocol** `{ next() { return { value, done }; } }` <!-- great -->
- **Generator** `function*` pauses at every `yield` <!-- great -->
- **Lazy evaluation** Computes items on demand (even infinite streams) <!-- great -->
- **Delegation** `yield* otherIterable` <!-- good -->

Writing `[Symbol.iterator]()` by hand with manual state variables gets verbose quickly. A **generator function (`function*`)** compiles that state machine for you automatically: calling it does *not* run its body — it returns a lazy **Generator** object (which is both an iterator and an iterable). Each `.next()` call resumes execution until the next `yield` expression, freezes the function's entire stack frame, and returns `{ value, done: false }`.

> **Diagram:** `generator-pause-resume` — Each next() Runs the Generator Only Up to the Next yield. `ids(100)` returns a generator object without running → each `next()` resumes to the next `yield` and pauses → `100`, `101`, `102`.

> **Analogy** 🎬
>
> **Picture it — a bookmarkable novel**
>
> A normal function reads the entire book in one sitting and returns only the last page. A generator lets you read one chapter (`yield`), drop a bookmark, go do something else, and pick up on the exact sentence where you paused (`.next()`).

> **Interactive animation:** `generator` — rendered by the page script in the HTML version.

```javascript
// Infinite lazy sequence — zero memory allocated upfront
function* ids(start = 1) {
  let n = start;
  while (true) yield n++;
}

const gen = ids(100);
console.log(gen.next().value, gen.next().value, gen.next().value);
// 100 101 102
```

#### When to Use It & How to Approach Problems with It

1. **Data too large or endless to put in an array?** Yield the items one at a time from a `function*`.
2. **Walking a tree?** Write a generator and hand each subtree on with `yield*`.
3. **The generator holds a resource?** Clean up in `finally`. It also runs when a `for...of` loop stops early.
4. **The second loop gives nothing?** The generator is used up. Call the generator function again.

- **Best practice — Use generators for lazy pipelines, tree traversals, and paginated streams** You can represent infinite sequences or traverse a 10-million-node graph without materializing an array in memory.
- **Anti-pattern — Re-iterating an already exhausted generator** Once a generator returns `{ done: true }`, it is permanently finished; calling `for...of` on it a second time yields zero items. Call the generator function again to get a fresh iterator.

> **Interview**
>
> Generators support **two-way communication**: passing an argument into `gen.next(val)` injects `val` as the result of the *currently paused* `yield` expression! (That exact mechanism is how `async`/`await` was originally transpiled before native support existed.)

#### Iterator helpers (ES2025)

Iterators now have their own `map`, `filter`, `take`, `drop`, `flatMap` and `toArray`. They are **lazy**: each item travels through the whole chain before the next one starts, and `take(2)` stops everything after two results. The array versions would build a full array at every step.

> **Interactive animation:** `iterator-helpers` — rendered by the page script in the HTML version.

```javascript
function* numbers() {
  let n = 1;
  while (true) { console.log("make", n); yield n++; }
}

const result = numbers()
  .filter((n) => n % 2 === 0)
  .map((n) => n * n)
  .take(2)
  .toArray();
console.log(result);
// make 1
// make 2
// make 3
// make 4
// [ 4, 16 ]

// Maps and Sets give you iterators, so no spread is needed
const ages = new Map([["Ana", 31], ["Bob", 17]]);
console.log(ages.entries().filter(([, age]) => age >= 18).map(([name]) => name).toArray());   // [ 'Ana' ]
```

### Questions

1. Write a generator `take(iterable, n)` that yields at most `n` items

Write a generator `take(iterable, n)` that lazily yields at most `n` items from any iterable (including an infinite generator).

#### 1. Return Early From for...of **Safe with infinite sources**

Loop with `for...of` and `return` as soon as `n` items have been yielded — stopping pulls no further items from the source.

```javascript
function* take(iterable, n) {
  if (n <= 0) return;
  let i = 0;
  for (const item of iterable) {
    yield item;
    if (++i >= n) return;   // stop before the loop asks for one more
  }
}
function* naturals() { let n = 1; while (true) yield n++; }
console.log([...take(naturals(), 4)]);   // [ 1, 2, 3, 4 ]
```

2. Walk a tree in order with a generator.

#### 1. Delegate With yield* **Left, node, right**

`yield*` hands over to another generator. The code reads like the definition: left side, this node, right side.

```javascript
function* inOrder(node) {
  if (!node) return;
  yield* inOrder(node.left);
  yield node.value;
  yield* inOrder(node.right);
}

const tree = {
  value: 5,
  left: { value: 2, left: { value: 1 }, right: { value: 4 } },
  right: { value: 8 },
};
console.log([...inOrder(tree)]);                             // [ 1, 2, 4, 5, 8 ]
console.log(inOrder(tree).find((v) => v > 2));               // 4
```

> **Interactive animation:** `q-28-tree-walk`

3. What happens to a generator when a `for...of` loop stops early?

#### 1. Clean Up in Finally **`return()` runs finally**

The loop calls the iterator's `return()` method. The generator finishes at its paused `yield`, and its `finally` block runs. So cleanup code in `finally` is safe even when the caller uses `break`.

```javascript
function* rows() {
  try {
    yield 1;
    yield 2;
  } finally {
    console.log("closed");
  }
}
for (const row of rows()) {
  console.log(row);
  break;
}
// 1
// closed
```

<a id="29-numbers-bigint-typedarrays"></a>

## 29. Numbers, Floating Point, `BigInt` & TypedArrays

### Theory

- **Float precision** 53-bit mantissa (`Number.EPSILON` ≈ `2.22e-16`) <!-- ok -->
- **`BigInt`** Arbitrary-precision integers (`10n ** 100n`) <!-- great -->
- **Raw memory** `ArrayBuffer` (fixed byte block) <!-- great -->
- **Typed views** `Uint8Array`, `Int32Array`, `Float64Array`, `DataView` <!-- great -->

In [topic 5](#5-strings-and-numbers) you saw `0.1 + 0.2 !== 0.3`. When comparing computed floats, check that the difference is tiny **for the size of the numbers**. `Math.abs(a - b) < Number.EPSILON` works only for values around 1, because larger numbers have larger gaps between them. For money, use integers. When working with raw binary data — network packets, WebGL textures, audio buffers, images, cryptography, or file streams — regular JS arrays are a poor fit, because an array can hold any mix of values and gives you no control over how each number is laid out in memory. **TypedArrays** give you C-like contiguous memory: allocate raw bytes with `new ArrayBuffer(n)` and read/write them through fixed-width views like `Uint8Array` (unsigned 8-bit bytes, wrapping mod 256) or `Float32Array`, or use `DataView` when you need explicit endianness control.

> **Diagram:** `arraybuffer-typed-views` — One 4-Byte Buffer, Read Through Different Views. Same 4 bytes: `Uint8Array` → `[255, 0, 0, 0]`, `Uint16Array` → `[255, 0]`, `Int32Array` → `[255]` (little-endian).

> **Interactive animation:** `typed-array-views` — rendered by the page script in the HTML version.

> **Analogy** 🎬
>
> **Picture it — a block of raw clay vs cookie cutters**
>
> An `ArrayBuffer` is a raw slab of bytes you cannot touch directly. `Uint8Array`, `Int32Array`, and `Float64Array` are different cookie cutters pressed onto that *same* slab — letting you read the exact same memory as 1-byte unsigned integers, 4-byte signed integers, or 8-byte floats.

```javascript
// Compare floats with a tolerance that grows with the numbers
const nearlyEqual = (a, b) =>
  Math.abs(a - b) <= Number.EPSILON * Math.max(1, Math.abs(a), Math.abs(b));
console.log(nearlyEqual(0.1 + 0.2, 0.3));                    // true
console.log(nearlyEqual(1000.1 + 1000.2, 2000.3));           // true

// Contiguous binary memory with ArrayBuffer + Uint8Array
const buf = new ArrayBuffer(4);
const bytes = new Uint8Array(buf);
bytes[0] = 255;
bytes[1] = 256;    // wraps modulo 256 -> 0
console.log(bytes[0], bytes[1], bytes.byteLength);           // 255 0 4
```

#### When to Use It & How to Approach Problems with It

1. **Money or exact totals?** Work in whole units. Small float errors add up.
2. **Comparing computed floats?** Allow a tiny difference that fits the size of the numbers. `Number.EPSILON` alone suits values near 1.
3. **Raw bytes from a file or network?** Use an `ArrayBuffer` with `Uint8Array`, and `DataView` when byte order matters.
4. **Writing into a byte array?** Decide what overflow should do: `Uint8Array` wraps, `Uint8ClampedArray` clamps.

- **Best practice — Use `Uint8Array` + `TextEncoder`/`TextDecoder` for binary & UTF-8 work** It works identically in browsers and Node.js (where Node's `Buffer` is itself a subclass of `Uint8Array`).
- **Anti-pattern — Storing raw binary data as base64 strings in memory** Base64 inflates size by ~33% and forces extra encoding/decoding passes; keep binary in `Uint8Array` / `ArrayBuffer` until serialization.

> **Interview**
>
> Why does `JSON.stringify(10n)` throw a `TypeError`? Because JSON has no `BigInt` type and silently converting a 64-bit+ integer to a JSON `number` would lose precision. Convert to string (`n.toString()`) or define a `toJSON` / replacer function explicitly.

### Questions

1. What is the difference between `Uint8Array` and `Uint8ClampedArray`?

#### 1. Wrap or Clamp Overflow **256 becomes 0 or 255**

When you assign `256` or `-5` to a `Uint8Array`, it wraps around modulo 256 (`0` and `251`). `Uint8ClampedArray` (used by HTML `<canvas>` pixel `ImageData`) clamps out-of-range values to `0` and `255`, preventing colour wraparound glitches.

2. Add up `0.1` ten times. Why is the result not 1, and what can you do?

#### 1. Sum in Whole Units **Small errors add up**

Every addition rounds a little, and the small errors add up. Use whole units such as cents where you can. ES2026 adds `Math.sumPrecise(list)`, which adds a list of floats and rounds only once at the end. Check support before you rely on it.

```javascript
const tenths = Array(10).fill(0.1);
console.log(tenths.reduce((a, b) => a + b, 0));                          // 0.9999999999999999
console.log(tenths.reduce((sum, n) => sum + Math.round(n * 100), 0) / 100);   // 1
```

> **Interactive animation:** `q-29-tenths-sum`

3. Why do you need `DataView` when you already have typed arrays?

#### 1. Choose Byte Order per Read **Networks use big-endian**

A typed array uses the byte order of the machine, which is little-endian almost everywhere. Network formats usually use big-endian. `DataView` lets you choose the order for each read, and read different types from any position.

```javascript
const view = new DataView(new ArrayBuffer(4));
view.setUint16(0, 258);                              // big-endian by default: bytes 1, 2
console.log(view.getUint8(0), view.getUint8(1));     // 1 2
console.log(view.getUint16(0), view.getUint16(0, true));   // 258 513
```

<a id="30-regular-expressions"></a>

## 30. Regular Expressions

### Theory

- **Named groups** `(?<name>...)` → `match.groups.name` <!-- great -->
- **All matches** `str.matchAll(/.../g)` (lazy iterator, safe) <!-- great -->
- **Flags** `g` global, `i` ignoreCase, `m` multiline, `s` dotAll, `u` unicode <!-- good -->
- **Security risk** Catastrophic backtracking (ReDoS) <!-- bad -->

Regular expressions match and extract text patterns. Modern JavaScript regexes support **named capture groups (`(?<date>...)`)**, **lookbehind (`(?<=...)` / `(?<!...)`)**, Unicode property escapes (`\p{Emoji}` with `/u`), and `str.matchAll(/.../g)`, which returns a clean iterator of every match along with its capture groups — avoiding the stateful `lastIndex` bug of `regex.exec()` loops.

> **Diagram:** `regex-named-groups` — Each Named Group Catches One Piece of the Log Line. `2026-12-08` → `(?<date>…)` → `groups.date`; `ERROR` → `(?<level>…)` → `groups.level`; `timeout` → `(?<msg>…)` → `groups.msg`.

> **Analogy** 🎬
>
> **Picture it — a blueprint stencil placed over text**
>
> A regex is a stencil with labelled cutouts (`(?<date>...)`, `(?<level>...)`). When you slide it across a log line, the text showing through each cutout lands directly in `match.groups`.

```javascript
// Named capture groups make regexes self-documenting
const logLine = "2026-12-08 ERROR timeout";
const m = logLine.match(/(?<date>\d{4}-\d{2}-\d{2}) (?<level>\w+) (?<msg>.+)/);
console.log(m.groups);
// [Object: null prototype] {
//   date: '2026-12-08',
//   level: 'ERROR',
//   msg: 'timeout'
// }

// matchAll() extracts every match cleanly without mutating regex.lastIndex
console.log([..."a1 b22 c333".matchAll(/\d+/g)].map((x) => x[0]));
// [ '1', '22', '333' ]
```

#### When to Use It & How to Approach Problems with It

1. **Pulling parts out of a line?** Use named groups, and `matchAll` when there can be several matches.
2. **`test` answers `true`, then `false`?** Remove the `g` flag. It makes the regex remember a position.
3. **Matching too much?** Change `.*` to the lazy `.*?`.
4. **Input from strangers?** Avoid nested quantifiers like `(a+)+`, and escape user text before you build a pattern from it.

- **Best practice — Always use `matchAll()` or non-`g` regexes with `.test()`** A regex literal with `/g` is stateful: calling `/a/g.test("a")` twice returns `true`, then `false`!
- **Anti-pattern — Nested quantifiers like `(a+)+$` on untrusted input** Evil inputs cause exponential backtracking (**ReDoS**), freezing the single JS thread for minutes.

> **Interview**
>
> Why does `const re = /foo/g; console.log(re.test("foo"), re.test("foo"));` print `true false`? Because the `g` (global) flag advances `re.lastIndex` to `3` after the first match, so the second `.test()` starts searching at index `3` and fails (which then resets `lastIndex` to `0`). Never put `/g` on a regex used only with `.test()`.

> **Interactive animation:** `regex-lastindex` — rendered by the page script in the HTML version.

#### The flags, and escaping user input

1. **`g`** find all, **`i`** ignore case, **`m`** make `^` and `$` match at each line, **`s`** let `.` match a newline.
2. **`y`** (sticky) match only exactly at `lastIndex`. Hand-written tokenizers use it.
3. **`d`** also return the start and end position of each group.
4. **`v`** full Unicode support plus set operations inside `[...]`. It replaces `u`.

When part of a pattern comes from the user, escape it with `RegExp.escape()` (ES2025). Otherwise a search for `c++` or `.` means something else, or throws.

```javascript
const escapeRegExp = (text) =>
  RegExp.escape?.(text) ?? text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const highlight = (text, term) =>
  text.replace(new RegExp(escapeRegExp(term), "gi"), (hit) => `[${hit}]`);
console.log(highlight("C++ and c++ and cc", "c++"));   // [C++] and [c++] and cc

const m = "id=42".match(/id=(\d+)/d);
console.log(m[1], m.indices[1]);                        // 42 [ 3, 5 ]
console.log("2026-12-08".replace(/(\d+)-(\d+)-(\d+)/, "$3/$2/$1"));   // 08/12/2026
```

### Questions

1. What is the difference between greedy (`.*`) and lazy (`.*?`) quantifiers?

#### 1. Longest or Shortest Match **`.*?` stops early**

Greedy `.*` consumes as many characters as possible and backtracks only if needed (`"<b>hi</b><b>ok</b>".match(/<b>.*<\/b>/)[0]` matches the *entire* string). Lazy `.*?` stops at the *first* possible closing match (`"<b>hi</b>"`).

2. Add thousands separators to a number with a regex, then say what you would really use.

#### 1. Lookahead for Digit Groups **Prefer `Intl.NumberFormat`**

A lookahead finds every position that is followed by groups of exactly three digits. It inserts a comma without consuming anything. In real code use `Intl.NumberFormat`, which also knows that other countries write numbers differently.

```javascript
const withCommas = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
console.log(withCommas(1234567));                              // 1,234,567
console.log(new Intl.NumberFormat("de-DE").format(1234567));   // 1.234.567
```

> **Interactive animation:** `q-30-thousands`

<a id="31-dates-json-intl"></a>

## 31. Dates, JSON & `Intl`

### Theory

- **UTC wire format** Always store/send ISO 8601 UTC (`date.toISOString()`) <!-- great -->
- **Formatting** `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.Collator` <!-- great -->
- **JSON hooks** `replacer`, `reviver`, and `toJSON()` <!-- good -->
- **Legacy quirk** `Date` months are 0-indexed (`0 = Jan`, `11 = Dec`) <!-- bad -->

JavaScript's built-in `Date` wraps a single UTC millisecond timestamp since `1970-01-01T00:00:00Z`, but its mutable API and 0-indexed months (`new Date(2026, 0, 1)` is January!) are notorious footguns. Store and transmit timestamps as UTC ISO 8601 strings (`toISOString()`) or epoch milliseconds (`Date.now()`), and format them for humans with the built-in **`Intl`** namespace — which handles timezones, currencies, plurals, and locale-aware sorting with zero external dependencies. (The newer **`Temporal`** API fixes these problems; see below.)

> **Diagram:** `one-instant-many-zones` — Store One UTC Instant — Format It Only When You Show It. `2026-12-08T12:00:00Z` → `Intl.DateTimeFormat` with a `timeZone` → Kolkata `17:30`, UTC `12:00`, New York `07:00`.

> **Analogy** 🎬
>
> **Picture it — a universal stopwatch vs local wall clocks**
>
> Store time as a single universal stopwatch reading (UTC ISO string or epoch ms). Only convert it to a local wall clock (`Intl.DateTimeFormat`) at the very last moment when displaying it to a user.

```javascript
// Always serialize dates in UTC ISO 8601
const d = new Date("2026-12-08T12:00:00Z");
console.log(d.toISOString());                         // 2026-12-08T12:00:00.000Z

// Built-in Intl formats currencies, dates, and numbers per locale
const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
console.log(fmt.format(1234.5));                      // $1,234.50

// JSON.stringify replacer filters or transforms keys on the fly
const json = JSON.stringify({ a: 1, secret: "x" }, (k, v) =>
  k === "secret" ? undefined : v
);
console.log(json);                                    // {"a":1}
```

#### When to Use It & How to Approach Problems with It

1. **Saving or sending a moment in time?** Use UTC in ISO 8601 or epoch milliseconds. Format only for display.
2. **Showing dates, numbers or money?** Use `Intl` instead of building the text by hand.
3. **A birthday or other calendar date?** Do not treat it as midnight UTC, or some users see the day before.
4. **Adding months with `Date`?** Test the end of the month, and remember that months start at `0`.

- **Best practice — Use `Intl.NumberFormat` and `Intl.DateTimeFormat` instead of hand-rolled formatting** They handle locale separators, timezones (`timeZone: "Asia/Kolkata"`), and daylight saving rules accurately.
- **Anti-pattern — Parsing non-ISO date strings with `new Date("12/08/2026")`** The specification leaves this format to each engine, and in practice it is read as month/day, which surprises readers who write day/month. Also, date-only ISO strings (`"2026-12-08"`) parse as UTC midnight while date-time without `Z` parses as local time!

> **Interview**
>
> If an object defines a `toJSON()` method (like `Date.prototype.toJSON` does), `JSON.stringify()` calls it automatically before serializing the object.

> **Interactive animation:** `json-round-trip` — rendered by the page script in the HTML version.

#### `Temporal`: the modern date API

`Temporal` has a separate type for each idea, its values never change, and months start at 1. It is finished and planned for ES2027. Node.js 26 and the newest versions of Chrome, Firefox and Safari have it, and a polyfill (`@js-temporal/polyfill`) covers older ones.

1. **`Temporal.Instant`** is an exact moment, like a timestamp.
2. **`Temporal.PlainDate`** is a date without a time, such as a birthday.
3. **`Temporal.ZonedDateTime`** is a moment in a named time zone. It handles clock changes for you.
4. **`Temporal.Duration`** is a length of time.

```javascript
if (globalThis.Temporal) {                              // needs Node.js 26+ or a recent browser
  const date = Temporal.PlainDate.from("2026-01-31");
  console.log(date.add({ months: 1 }).toString());      // 2026-02-28
  console.log(date.until("2026-03-02").days);           // 30

  const start = Temporal.ZonedDateTime.from("2026-03-07T12:00[America/New_York]");
  const next = start.add({ days: 1 });
  console.log(next.toString());                         // 2026-03-08T12:00:00-04:00[America/New_York]
  console.log(start.until(next, { largestUnit: "hours" }).hours);   // 23
}
```

#### `Intl` beyond money

```javascript
const utc = new Date("2026-12-08T12:00:00Z");
const inZone = (timeZone) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone }).format(utc);
console.log(inZone("Asia/Kolkata"));                    // 8 Dec 2026, 17:30

const ago = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
console.log(ago.format(-1, "day"), "/", ago.format(3, "week"));       // yesterday / in 3 weeks
console.log(new Intl.ListFormat("en").format(["tea", "milk", "cake"]));   // tea, milk, and cake
console.log(new Intl.PluralRules("en", { type: "ordinal" }).select(2));   // two
```

### Questions

1. Add one month to 31 January with `Date`. What goes wrong?

#### 1. Use Day Zero **Rolls into March**

`Date` has no 31 February, so it rolls over into March. If you want the last day of the month, use day `0` of the month after, which means "the day before the first". Creating the dates in UTC also avoids surprises with time zones.

```javascript
const d = new Date(Date.UTC(2026, 0, 31));
d.setUTCMonth(1);
console.log(d.toISOString().slice(0, 10));                    // 2026-03-03

const lastDay = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
console.log(lastDay(2026, 2), lastDay(2028, 2));              // 28 29
```

> **Interactive animation:** `q-31-month-overflow`

2. Users west of London see a birthday one day early. Why?

#### 1. Treat Birthdays as Dates **Midnight UTC shifts back**

`new Date("2026-12-08")` means midnight **UTC**. In New York that moment is still the evening of 7 December. A birthday is a date, not a moment. Keep it as text or a `PlainDate`, or format it with `timeZone: "UTC"`.

```javascript
const birthday = new Date("2026-12-08");
const show = (timeZone) => birthday.toLocaleDateString("en-US", { timeZone });
console.log(show("America/New_York"), show("UTC"));   // 12/7/2026 12/8/2026
```

<a id="unit-7"></a>

## Unit 7 — Asynchronous JavaScript & Concurrency Internals

How one thread juggles thousands of concurrent operations without blocking — from the event loop's microtask queue to `AbortController`, async generators, and true off-thread parallelism with Web Workers.

<a id="32-event-loop"></a>

## 32. The Event Loop — Tasks, Microtasks & Rendering

### Theory

- **Priority order** Call Stack → **all** Microtasks → 1 Macrotask (+ Paint) <!-- great -->
- **Microtasks** `Promise.then/catch/finally`, `await` continuations, `queueMicrotask` <!-- great -->
- **Macrotasks** `setTimeout`, `setInterval`, I/O callbacks, UI events <!-- good -->
- **Starvation risk** Infinite microtask loop freezes rendering & timers <!-- bad -->

In [topic 18](#18-execution-contexts-and-call-stack) you saw that JavaScript has one Call Stack. The **Event Loop** is the coordinator that decides what runs next whenever that stack becomes empty. Its single most important rule: **after every synchronous script or macrotask finishes, the engine drains the *entire* Microtask Queue (including any new microtasks queued while draining) before taking the next Macrotask or letting the browser paint a frame.**

> **Diagram:** `event-loop-turn-order` — Sync Code, Then All Microtasks, Then One Task. Call stack (`1-sync`, `2-sync`) → all microtasks (`3-microtask`) → render if needed → one task (`4-macrotask`) → drain microtasks again.

> **Analogy** 🎬
>
> **Picture it — a doctor's clinic with VIP follow-ups**
>
> Regular patients wait in the Macrotask lobby (`setTimeout`, click events). VIP follow-ups (`Promise.then`, `queueMicrotask`) wait at the front desk. The doctor finishes the current patient, then sees *every single VIP* at the front desk before calling the next regular patient from the lobby.

> **Interactive animation:** `event-loop` — rendered by the page script in the HTML version.

```javascript
const order = [];
order.push("1-sync");
setTimeout(() => order.push("4-macrotask"), 0);
Promise.resolve().then(() => order.push("3-microtask"));
order.push("2-sync");

setTimeout(() => console.log(order.join(", ")), 20);
// 1-sync, 2-sync, 3-microtask, 4-macrotask
```

#### When to Use It & How to Approach Problems with It

1. **Predicting the output order?** Run the synchronous lines first, then all microtasks, then one timer or other task.
2. **Page frozen during a big loop?** Cut it into slices with a task between them. Microtasks do not let the browser paint. Or use a worker: [topic 37](#37-web-workers).
3. **Is `setTimeout(fn, 0)` late?** The delay is only a minimum. It waits for the stack and all microtasks.
4. **Animating something?** Use `requestAnimationFrame`, which runs right before the paint.

- **Best practice — Schedule visual animations with `requestAnimationFrame()`** It runs right before the browser paints (~60–120 Hz), never wasting CPU while a tab is hidden.
- **Anti-pattern — Recursively queueing microtasks (`function spin() { Promise.resolve().then(spin); }`)** Because the microtask queue must empty completely before rendering or timers run, a recursive microtask loop locks up the tab completely.

> **Interview**
>
> "What does this print?" event-loop puzzles are one of the most common senior JS interview questions. Always trace in 3 passes: 1. Run all synchronous code top-to-bottom (remembering that the `new Promise((res) => { ... })` executor body runs **synchronously**!). 2. Drain all microtasks (`then`, `await` resumes, `queueMicrotask`). 3. Run the next macrotask (`setTimeout`).

### Questions

1. Does `setTimeout(fn, 0)` run after 0 milliseconds?

What does `setTimeout(fn, 0)` actually mean? Does it run after 0 milliseconds?

#### 1. Queue as a Macrotask **Minimum delay only**

No — `0` is a **minimum delay**, not a guarantee. The callback is queued as a macrotask and can only execute after the current synchronous stack empties, all microtasks drain, and any earlier queued macrotasks finish (plus browsers clamp nested `setTimeout` chains beyond depth 5 to at least 4 ms).

2. In which order are these lines printed?

#### 1. Sync, Microtasks, Then Timers **Timer comes last**

Run the synchronous code first: `A`, then `B` (the executor runs at once), then `E`. Now empty the microtask queue: `C`, then `D`, which was added while `C` ran. The timer comes last.

```javascript
console.log("A");
setTimeout(() => console.log("timer"), 0);
new Promise((resolve) => { console.log("B"); resolve(); })
  .then(() => {
    console.log("C");
    queueMicrotask(() => console.log("D"));
  });
console.log("E");
// A
// B
// E
// C
// D
// timer
```

> **Interactive animation:** `q-32-print-order`

3. Keep the page responsive during a 100,000-item loop without a Worker

A loop over 100,000 items freezes the page. How do you keep the page responsive without a Worker?

#### 1. Yield Between Small Slices **Microtasks do not paint**

Work in small slices and give control back between them. A **macrotask** lets the browser handle clicks and paint. A microtask (`await null`) does not, because the microtask queue is emptied before painting. Newer browsers also offer `scheduler.yield()` for this.

```javascript
const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

async function sumInSlices(items, size = 25_000) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i];
    if (i > 0 && i % size === 0) await pause();   // the page can react here
  }
  return total;
}
console.log(await sumInSlices(Array(100_000).fill(1)));   // 100000
```

<a id="33-callbacks-and-ioc"></a>

## 33. Callbacks & Inversion of Control

### Theory

- **Error-first** Node legacy pattern: `callback(err, data)` <!-- ok -->
- **Inversion of Control** Handing your continuation to third-party code <!-- bad -->
- **Zalgo** Calling a callback sync sometimes and async other times <!-- bad -->
- **Bridge** Wrap callback APIs with `new Promise(...)` or `util.promisify` <!-- great -->

Before Promises, asynchronous JavaScript relied on passing callback functions (like Node's error-first `fs.readFile(path, (err, data) => ...)`). The deeper problem with raw callbacks wasn't just nested indentation ("pyramid of doom") — it was **Inversion of Control**: you handed your continuation to another library and had to *trust* it wouldn't call your callback twice, never call it, or call it synchronously on cache hits and asynchronously on cache misses (**releasing Zalgo**, which breaks caller ordering assumptions).

> **Diagram:** `callback-vs-promise-control` — A Callback Hands Over Control — a Promise Takes It Back. Raw callback: the library may call it twice, never, or synchronously. Promise: settles at most once, `then` always runs later, errors become rejections.

> **Analogy** 🎬
>
> **Picture it — handing over your credit card vs paying with a one-time voucher**
>
> A raw callback is handing a stranger your credit card and hoping they charge it once. A Promise is a one-time voucher enforced by the JavaScript engine itself: it settles at most once, always asynchronously in a microtask, and guarantees either a value or an error.

```javascript
// Wrapping a legacy callback API into a safe, one-shot Promise
function legacyRead(id, cb) {
  setTimeout(() => cb(null, `record-${id}`), 5);
}

const readAsync = (id) =>
  new Promise((resolve, reject) => {
    legacyRead(id, (err, data) => (err ? reject(err) : resolve(data)));
  });

readAsync(7).then((res) => console.log(res));   // record-7
```

#### When to Use It & How to Approach Problems with It

1. **An old API takes `(err, data)`?** Wrap it once at the boundary with `util.promisify` or `new Promise`, then use `await`.
2. **Writing a function that takes a callback?** Call it always later or always at once, never a mix of both.
3. **Handing your next step to a library?** Check what happens if it calls you twice or never. A promise settles only once ([topic 34](#34-promises-in-depth)).
4. **In an error-first callback,** handle `err` first and return, so the success code does not run.

- **Best practice — Promisify legacy callback APIs at the boundary** In Node.js, use `node:fs/promises` or `util.promisify(fn)` so the rest of your codebase stays pure `async`/`await`.
- **Anti-pattern — Mixing synchronous and asynchronous returns in a callback API** If a cache hit invokes `cb(null, cached)` synchronously while a cache miss invokes it asynchronously, callers cannot reason about execution order. Use `queueMicrotask()` (or return a Promise) so it is *always* async.

> **Interview**
>
> Why did Promises fix Inversion of Control? Because the Promise specification guarantees: 1. Settling is **immutable** (calling `resolve()` twice ignores the second call). 2. `.then()` handlers **always** run asynchronously in a microtask (never synchronously — zero Zalgo). 3. Synchronous exceptions thrown inside the executor or `.then()` automatically become rejections.

> **Interactive animation:** `zalgo-order` — rendered by the page script in the HTML version.

### Questions

1. Write your own `promisify` for callbacks of the form `(err, data)`.

#### 1. Wrap in a Promise **Keeps `this` for methods**

Return a new function that adds the callback as the last argument and settles a promise from it. Keep `this`, so that it also works for methods.

```javascript
const promisify = (fn) => function (...args) {
  return new Promise((resolve, reject) => {
    fn.call(this, ...args, (err, data) => (err ? reject(err) : resolve(data)));
  });
};

const divide = (a, b, cb) =>
  setTimeout(() => (b === 0 ? cb(new Error("divide by zero")) : cb(null, a / b)), 1);

const divideAsync = promisify(divide);
console.log(await divideAsync(10, 4));                             // 2.5
await divideAsync(1, 0).catch((err) => console.log(err.message));  // divide by zero
```

> **Interactive animation:** `q-33-promisify`

<a id="34-promises-in-depth"></a>

## 34. Promises In Depth

### Theory

- **Chaining** Every `.then()` / `.catch()` returns a **new** Promise <!-- great -->
- **Flattening** Returning a Promise inside `.then()` unwraps it <!-- great -->
- **ES2024 helper** `Promise.withResolvers()` <!-- great -->
- **Danger** Unhandled rejections crash modern Node.js <!-- bad -->

In [topic 12](#12-promises-and-async-basics) you learned basic Promise usage. Internally, a Promise is an immutable state machine (`pending` → `fulfilled` or `rejected`). Every `.then(onFulfilled, onRejected)` allocates and returns a **brand-new Promise** whose settlement depends on what your handler returns (or throws). Returning a value fulfills the next Promise; throwing an error rejects it; returning another Promise links the two together. ES2024 also added **`Promise.withResolvers()`**, which cleanly gives you `{ promise, resolve, reject }` when you need to settle a Promise from outside its constructor (e.g., bridging an event stream).

> **Analogy** 🎬
>
> **Picture it — an error-skipping assembly line**
>
> A `.then()` chain is an assembly line with two tracks: a green track (values) and a red track (errors). If step 2 throws, the item hops onto the red track and skips every `.then()` station until it hits the first `.catch()` repair station, which can fix it and return it to the green track.

```javascript
// ES2024 Promise.withResolvers() exposes resolve/reject cleanly
const { promise, resolve } = Promise.withResolvers();
resolve("ready!");
promise.then((v) => console.log("withResolvers:", v));
// withResolvers: ready!

// Error propagation and recovery along a Promise chain
Promise.resolve(1)
  .then((x) => x + 1)
  .then(() => { throw new Error("fail"); })
  .catch((e) => "recovered:" + e.message)
  .then((v) => console.log("chain:", v));
// chain: recovered:fail
```

> **Diagram:** `promise-chain-two-tracks` — A throw moves the chain to the error track until .catch() repairs it. `resolve(1)` → `x + 1` gives `2` → `throw` rejects with `fail` → `.catch()` returns `recovered:fail` → the last `.then()` prints it.

> **Interactive animation:** `promise-chain-flow` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Inside `.then`,** return the next promise. If you forget, the chain does not wait for it.
2. **About to wrap a promise in `new Promise`?** Just return it. Use the constructor for callback APIs.
3. **Need to resolve from outside, for example on an event?** Use `Promise.withResolvers()`.
4. **Where is the `catch`?** Every chain needs one at its end. In Node.js an unhandled rejection stops the process.

- **Best practice — Always return or `await` Promises, and attach a `.catch()` at chain boundaries** In Node.js, an unhandled rejection terminates the process by default.
- **Anti-pattern — The Promise constructor anti-pattern** Wrapping an already Promise-returning function inside `new Promise((res, rej) => fetch(u).then(res).catch(rej))` is redundant and hides synchronous errors; just `return fetch(u)`.

> **Interview**
>
> What is the difference between `p.then(onOk, onErr)` and `p.then(onOk).catch(onErr)`? In the first form, if `onOk` itself throws an error, `onErr` will **not** catch it! In the second form, `.catch(onErr)` catches rejections from *both* `p` and `onOk`.

#### Starting a chain safely with `Promise.try`

You often have a function that may be synchronous or asynchronous, and may throw at once. `Promise.try(fn)` (ES2025) turns all of those cases into one promise. On older engines, `new Promise((resolve) => resolve(fn()))` does the same.

```javascript
const attempt = (fn) =>
  Promise.try ? Promise.try(fn) : new Promise((resolve) => resolve(fn()));

console.log(await attempt(() => 1));                                    // 1
console.log(await attempt(async () => 2));                              // 2
console.log(await attempt(() => JSON.parse("{")).catch((e) => e.name)); // SyntaxError
```

### Questions

1. Why does a promise still fulfil with 1 after more resolve and throw?

Why does `new Promise((resolve) => { resolve(1); resolve(2); throw new Error("ignored"); })` still fulfill with `1`?

#### 1. Settle Only Once **Later calls ignored**

A Promise settles **at most once**. The first `resolve(1)` locks its state to `fulfilled` with value `1`; every subsequent `resolve`, `reject`, or `throw` inside the executor is silently ignored.

2. Implement `Promise.all` yourself.

#### 1. One Slot per Input **Input order kept**

Keep one slot per input so that the results stay in the **input** order, whatever finishes first. Count how many are still open. Do not forget the empty list, which must resolve at once.

```javascript
function all(promises) {
  return new Promise((resolve, reject) => {
    const list = [...promises];
    const results = Array(list.length);
    let open = list.length;
    if (open === 0) return resolve(results);
    list.forEach((p, i) => {
      Promise.resolve(p).then((value) => {
        results[i] = value;
        if (--open === 0) resolve(results);
      }, reject);
    });
  });
}

const later = (value, ms) => new Promise((r) => setTimeout(() => r(value), ms));
console.log(await all([later("slow", 20), "plain", later("fast", 1)]));   // [ 'slow', 'plain', 'fast' ]
console.log(await all([]));                                               // []
await all([later(1, 5), Promise.reject(new Error("no"))]).catch((e) => console.log(e.message));   // no
```

> **Interactive animation:** `q-34-promise-all`

<a id="35-async-await-internals"></a>

## 35. `async` / `await` Internals & Pitfalls

### Theory

- **Under the hood** State machine (like a generator yielding Promises) <!-- great -->
- **Return value** An `async` function *always* returns a Promise <!-- great -->
- **Suspension** `await x` yields control back to the event loop <!-- good -->
- **`return await`** Required inside `try/catch` to catch rejections! <!-- bad -->

When execution hits `await expr` inside an `async` function, the engine wraps `expr` in `Promise.resolve(expr)`, suspends the function's execution frame, returns a pending Promise to the caller immediately, and schedules the remainder of the function as a **microtask** once `expr` settles. Even `await 42` yields for one microtask tick!

> **Analogy** 🎬
>
> **Picture it — pausing a video call to check a document**
>
> Hitting `await` doesn't freeze the whole office (the main thread). It just puts *your* function on hold and hands the phone back to the event loop; when your data arrives, the event loop resumes your function on the very next line.

> **Interactive animation:** `async-await` — rendered by the page script in the HTML version.

```javascript
// Critical pitfall: `return promise` vs `return await promise` inside try/catch
async function buggyCatch() {
  try {
    return Promise.reject(new Error("boom"));   // escapes try/catch!
  } catch {
    return "recovered";
  }
}

async function safeCatch() {
  try {
    return await Promise.reject(new Error("boom")); // caught properly!
  } catch {
    return "recovered";
  }
}

safeCatch().then((v) => console.log("safe:", v));          // safe: recovered
buggyCatch().catch((e) => console.log("buggy:", e.message)); // buggy: boom
```

> **Diagram:** `return-await-inside-try` — Only return await lets try/catch see the rejection. `return promise` leaves `try` at once → `catch` never runs → `buggy: boom`; `return await promise` waits inside `try` → `catch` returns `"recovered"` → `safe: recovered`.

#### When to Use It & How to Approach Problems with It

1. **Using `await` in `forEach`?** Change it. Use `for...of` for one after another, or `map` with `Promise.all` for all together.
2. **`return` of a promise inside `try`?** Write `return await`, or the `catch` never sees the rejection.
3. **Predicting output?** An `async` function runs at once until its first `await`. The rest runs as a microtask.
4. **Starting requests you await later?** Attach handlers right away, for example with `Promise.all`, so none is left unhandled.

- **Best practice — Always use `return await` inside `try/catch`, and use `for...of` (not `.forEach`) for sequential `await`** `arr.forEach(async (x) => await save(x))` fires all callbacks without awaiting any of them!
- **Anti-pattern — Sequential `await` inside a loop for independent network calls** If you need to fetch 10 independent URLs, use `Promise.all(urls.map(fetch))` (or a concurrency-limited pool) instead of awaiting them one by one.

> **Interview**
>
> Top-level `await` is valid inside ES modules (browsers and Node.js ESM), pausing dependent modules until the awaited initialization finishes — use it sparingly for startup config, never for slow network calls that block module graph loading.

### Questions

1. Why does `forEach` with an async callback finish before the work?

Why does `[1, 2, 3].forEach(async (n) => { await work(n); })` finish before any `work(n)` completes?

#### 1. Use for...of or Promise.all **Returned promises ignored**

`Array.prototype.forEach` ignores the Promises returned by its `async` callback and never awaits them. Use `for (const n of [1, 2, 3]) await work(n)` for sequential execution, or `await Promise.all([1, 2, 3].map(work))` for parallel execution.

2. In which order does this print, and which line surprises most people?

#### 1. Run Until First Await **2 before 3**

An `async` function runs **synchronously** until its first `await`. So `2` is printed before `3`. Everything after the `await` becomes a microtask.

```javascript
async function work() {
  console.log(2);
  await null;
  console.log(4);
}
console.log(1);
work();
console.log(3);
// 1
// 2
// 3
// 4
```

3. If a second request fails first, why may Node.js exit?

You start two requests and await them one after the other. If the second fails first, Node.js may exit. Why?

#### 1. Attach Handlers Right Away **Unhandled rejection ends process**

While you wait for the first promise, nobody is handling the second. If it rejects in that time, it counts as an **unhandled rejection**, which ends a Node.js process. Pass both to `Promise.all`, or to `Promise.allSettled`, right away. Then both have a handler from the start.

```javascript
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const slow = async () => { await wait(20); return "ok"; };
const failsFast = async () => { throw new Error("early failure"); };

// Risky: const a = slow(); const b = failsFast(); await a; await b;
const results = await Promise.allSettled([slow(), failsFast()]);
console.log(results.map((r) => r.value ?? r.reason.message));   // [ 'ok', 'early failure' ]
```

> **Interactive animation:** `q-35-early-rejection`

<a id="36-concurrency-and-cancellation"></a>

## 36. Concurrency Patterns, Async Iteration & Cancellation

### Theory

- **All succeed** `Promise.all` (fail-fast on first rejection) <!-- great -->
- **All results** `Promise.allSettled` (never rejects; returns statuses) <!-- great -->
- **First settled / fulfilled** `Promise.race` / `Promise.any` <!-- good -->
- **Cancellation** `AbortController` + `AbortSignal.timeout(ms)` <!-- great -->

Real applications rarely await a single Promise in isolation. JavaScript provides four combinators for coordinating concurrent Promises, **`for await...of`** + `async function*` for streaming paginated or chunked data, and **`AbortController`** as the universal cancellation token for `fetch()`, streams, timers, and event listeners.

> **Interactive animation:** `promise-concurrency` — rendered by the page script in the HTML version.

#### The four Promise combinators

1. **`Promise.all(list)`:** Fulfills with an array of values when *all* fulfill; rejects immediately on the *first* rejection.
2. **`Promise.allSettled(list)`:** Always fulfills with `[{ status: "fulfilled", value } | { status: "rejected", reason }]` once *every* Promise settles.
3. **`Promise.race(list)`:** Settles with the *first* Promise to fulfill OR reject (useful for timeouts).
4. **`Promise.any(list)`:** Fulfills with the *first* Promise to fulfill; rejects with `AggregateError` only if *all* reject (useful for redundant mirrors).

> **Diagram:** `combinators-same-three-promises` — Same three promises, four combinators, different answers. A rejects with `e1` at 10 ms, B gives `b` at 20 ms, C gives `c` at 30 ms → `all` and `race` reject at 10 ms → `any` fulfills with `b` at 20 ms → `allSettled` returns three results at 30 ms.

```javascript
// Combinators in action
Promise.allSettled([Promise.resolve("ok"), Promise.reject("bad")]).then((r) =>
  console.log("allSettled:", r.map((x) => x.status))
);
// allSettled: [ 'fulfilled', 'rejected' ]

Promise.any([Promise.reject("e1"), Promise.resolve("winner")]).then((v) =>
  console.log("any:", v)
);
// any: winner

// Universal cancellation with AbortController
const ac = new AbortController();
ac.signal.addEventListener("abort", () =>
  console.log("aborted:", ac.signal.reason)
);
ac.abort("user-cancelled");
// aborted: user-cancelled

// Async generator consumed with for await...of
async function* chunks() {
  yield "part-1";
  yield "part-2";
}
(async () => {
  const out = [];
  for await (const c of chunks()) out.push(c);
  console.log("for-await:", out);
  // for-await: [ 'part-1', 'part-2' ]
})();
```

#### When to Use It & How to Approach Problems with It

1. **Must all succeed?** Use `Promise.all`. **Want every result, failed ones too?** Use `Promise.allSettled`.
2. **Hundreds of jobs?** Run a small pool of workers with a limit instead of starting everything at once.
3. **A request can hang or the user can cancel?** Pass an `AbortSignal`. Combine a timeout with a Cancel button.
4. **An old reply overwrites a newer one?** Abort the earlier request before you start the next. See [topic 15](#15-fetch-and-json).

- **Best practice — Pass `signal: AbortSignal.timeout(5000)` to every production `fetch()`** Hanging requests without timeouts leak sockets and stall users forever.
- **Anti-pattern — Firing `Promise.all` on 5,000 URLs at once** Unbounded concurrency overwhelms remote APIs and exhausts local file descriptors. Use a worker-pool helper that caps concurrency (e.g., 5–10 in-flight requests).

> **Interview**
>
> `AbortController` doesn't magically kill a running JS function — it flips `signal.aborted = true` and fires the `"abort"` event. Cooperative APIs (`fetch`, `addEventListener`, Node `fs`/`timers`) listen for that signal and cancel their underlying work cleanly.

#### The stale response problem

A user types "ja" and then "java". Two requests start, and nothing promises that they finish in the same order. If the answer for "ja" arrives last, it overwrites the right one. Cancel the old request whenever a new one starts.

> **Interactive animation:** `stale-fetch` — rendered by the page script in the HTML version.

```javascript
// A fake search: the shorter the query, the slower the answer
const search = (query, signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => resolve(`results for ${query}`), 40 / query.length);
  signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); });
});

let current;
async function onType(query) {
  current?.abort();                          // the older request is no longer needed
  const controller = (current = new AbortController());
  try {
    console.log(await search(query, controller.signal));
  } catch (err) {
    if (err.name !== "AbortError") throw err;
    console.log("cancelled:", query);
  }
}
await Promise.all([onType("ja"), onType("java")]);
// cancelled: ja
// results for java
```

### Questions

1. Run many async jobs with at most `limit` running at once.

#### 1. Pool of Limit Workers **No duplicate jobs**

Start `limit` workers that all take jobs from the same list. JavaScript runs one piece of code at a time, so two workers can never take the same index.

```javascript
async function mapLimit(items, limit, fn) {
  const results = Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

let running = 0, peak = 0;
const out = await mapLimit([1, 2, 3, 4, 5], 2, async (n) => {
  peak = Math.max(peak, ++running);
  await new Promise((r) => setTimeout(r, 5));
  running--;
  return n * 10;
});
console.log(out, "peak:", peak);   // [ 10, 20, 30, 40, 50 ] peak: 2
```

> **Interactive animation:** `q-36-pool-of-workers`

2. Let a request stop on a timeout **or** when the user clicks Cancel.

#### 1. Combine Abort Signals **Reason names the cause**

`AbortSignal.any` combines several signals. The reason tells you which one fired: a timeout has the name `TimeoutError`, and a manual cancel has the name `AbortError`.

```javascript
const user = new AbortController();
const signal = AbortSignal.any([user.signal, AbortSignal.timeout(10)]);

await new Promise((resolve) => {
  const keepAlive = setTimeout(() => {}, 1000);   // Node.js would exit without open work
  signal.addEventListener("abort", () => { clearTimeout(keepAlive); resolve(); });
});
console.log(signal.reason.name);   // TimeoutError
```

<a id="37-web-workers"></a>

## 37. Web Workers & Off-Thread Parallelism

### Theory

- **Execution** Separate OS thread, separate heap & event loop <!-- great -->
- **Communication** `postMessage()` (structured clone) or Transferables <!-- great -->
- **Transferable** Zero-copy `O(1)` ownership move (`ArrayBuffer`) <!-- great -->
- **Restriction** No DOM / `window` access inside a Worker <!-- ok -->

Because the browser's main thread handles JavaScript, layout, and painting at 60 fps (~16.6 ms per frame), any heavy CPU task (image filters, parsing a 20 MB CSV, syntax highlighting, encryption, local ML inference) freezes the UI. **Web Workers** (and **`node:worker_threads`** in Node.js) spin up a real background OS thread with its own JS engine instance. Threads share *no* ordinary JS objects — eliminating classic mutex deadlocks — and communicate via message passing (`postMessage`). For large binary buffers, passing an `ArrayBuffer` in the **transfer list** moves ownership in `O(1)` time with zero copying.

> **Analogy** 🎬
>
> **Picture it — a restaurant front-of-house waiter and a back-kitchen chef**
>
> The main thread is the waiter greeting guests and keeping the dining room smooth. Rather than chopping 50 pounds of onions at the table (freezing the UI), the waiter passes an order ticket (`postMessage`) to a back-kitchen chef (the Worker) and serves other tables until the kitchen rings the bell (`onmessage`).

> **Interactive animation:** `web-worker` — rendered by the page script in the HTML version.

```javascript
// main.js (browser) — offload a 32 MB buffer with zero-copy transfer
const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
const buffer = new ArrayBuffer(32 * 1024 * 1024);

// Passing [buffer] transfers ownership instead of copying 32 MB
worker.postMessage(buffer, [buffer]);
console.log(buffer.byteLength);   // 0 (detached from main thread!)

worker.onmessage = (event) => {
  console.log("Processed bytes:", event.data.byteLength);
  // Processed bytes: 33554432
};
```

```javascript
// worker.js — runs on a separate OS thread
self.onmessage = (event) => {
  const bytes = new Uint8Array(event.data);
  // Heavy CPU work happens here without dropping a single UI frame
  bytes[0] = 42;
  self.postMessage(bytes.buffer, [bytes.buffer]);
};
```

> **Diagram:** `worker-clone-vs-transfer` — Cloning 32 MB doubles the memory, transferring moves it. `postMessage(buffer)` → both threads hold 32 MB; `postMessage(buffer, [buffer])` → the sender sees `byteLength` 0 and only the worker holds the 32 MB.

#### When to Use It & How to Approach Problems with It

1. **Heavy work that freezes the page?** Move it into a worker. Waiting on the network does not need one.
2. **A worker needs the DOM?** It has none. Send it data and let the main thread update the page.
3. **Sending large buffers?** Put the `ArrayBuffer` in the transfer list, so it moves instead of being copied.
4. **Many small tasks?** Keep workers alive and tag each message with an id. Start-up and copying can cost more than the work.

- **Best practice — Transfer `ArrayBuffer`s when sending megabytes between threads** Structured cloning 32 MB takes tens of milliseconds and doubles RAM; transferring takes microseconds.
- **Anti-pattern — Spawning a brand-new Worker per tiny 1 ms task** Worker startup costs ~5–30 ms and several megabytes of memory; reuse a small long-lived worker pool (`navigator.hardwareConcurrency`).

> **Interview**
>
> When *can* two JS threads share memory directly? With **`SharedArrayBuffer`** paired with **`Atomics`** (`Atomics.add`, `Atomics.wait`, `Atomics.notify`), which requires cross-origin isolation headers (`COOP` + `COEP`) in browsers to mitigate Spectre side-channel attacks.

#### The same idea in Node.js

This file runs as it is. The main thread starts the worker with its own source file, sends one number and waits for the answer.

```javascript
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const countPrimes = (max) => {
  let count = 0;
  for (let n = 2; n <= max; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (prime) count++;
  }
  return count;
};

if (isMainThread) {
  const worker = new Worker(new URL(import.meta.url), { workerData: 50_000 });
  worker.on("message", (count) => console.log("primes:", count));   // primes: 5133
  worker.on("error", (err) => console.error("worker failed:", err));
} else {
  parentPort.postMessage(countPrimes(workerData));
}
```

### Questions

1. A Worker made your code slower. How is that possible?

#### 1. Weigh Overhead Against Work **Start-up and copy costs**

You pay for starting the thread and for copying the data both ways. If the job takes 2 ms, the overhead is larger than the work. Workers pay off when the calculation takes longer than about one frame (16 ms) and the data is small or can be **transferred**. Keep a pool of workers alive and measure both versions.

2. How do you match Worker answers to their requests?

How do you know which answer belongs to which request when a Worker handles many?

#### 1. Tag Requests With Ids **No built-in replies**

`postMessage` has no built-in replies. Send an `id` with each request, keep the `resolve` functions in a `Map`, and have the worker send the same `id` back.

```javascript
class Client {
  #pending = new Map();
  #nextId = 1;
  constructor(port) {
    this.port = port;
    port.onmessage = ({ data }) => {
      this.#pending.get(data.id)(data.result);
      this.#pending.delete(data.id);
    };
  }
  call(value) {
    const id = this.#nextId++;
    return new Promise((resolve) => {
      this.#pending.set(id, resolve);
      this.port.postMessage({ id, value });
    });
  }
}

const { port1, port2 } = new MessageChannel();       // stands in for a Worker
port2.onmessage = ({ data }) => port2.postMessage({ id: data.id, result: data.value * 2 });
const client = new Client(port1);
console.log(await Promise.all([client.call(1), client.call(21)]));   // [ 2, 42 ]
port1.close();
```

> **Interactive animation:** `q-37-request-ids`

<a id="unit-8"></a>

## Unit 8 — Modules, Memory, Runtimes & Production Mastery

Shipping, profiling, testing, and scaling real JavaScript systems across browsers and Node.js — plus the one-page cheat sheet and decision playbook.

<a id="38-modules-in-depth"></a>

## 38. Modules In Depth — ESM vs CommonJS

### Theory

- **ESM (`import`/`export`)** Static, async-capable, live read-only bindings <!-- great -->
- **CommonJS (`require`)** Dynamic, synchronous, value copies (Node legacy) <!-- ok -->
- **Code splitting** Dynamic `await import("./heavy.js")` <!-- great -->
- **Bundler win** Tree-shaking requires static ESM <!-- great -->

In [topic 13](#13-modules-basics) you learned everyday `import`/`export` syntax. Under the hood, **ES Modules (ESM)** and Node's legacy **CommonJS (CJS)** work in fundamentally different ways:

1. **Loading:** ESM parses the entire module graph *before* executing any line of code (Construction → Instantiation → Evaluation), enabling static tree-shaking and top-level `await`. CommonJS runs `require()` dynamically at runtime on the exact line it appears.
2. **Bindings vs copies:** ESM exports **live read-only bindings** — if module A increments an exported `let count`, module B immediately reads the updated value. With CommonJS, `const { count } = require("./a")` copies the value once and never sees later changes (reading `a.count` through the exports object does see them).
3. **Code splitting:** Dynamic `import("./chart.js")` returns a Promise that loads a module lazily on demand — keeping initial page load bundles tiny.

> **Diagram:** `esm-live-binding-vs-cjs-copy` — After inc(), an ESM import sees 1 and a destructured require() copy keeps 0. ESM: `a.js` `count` 0 → 1 → live link → `b.js` reads 1. CommonJS: `const { count } = require(...)` copied 0 once → `b.js` still has 0.

> **Interactive animation:** `module-graph` — rendered by the page script in the HTML version.

```javascript
// Lazy-load a heavy module only when the user clicks "Export PDF"
async function exportPdf(data) {
  const { renderPdf } = await import("./pdf-renderer.js");
  return renderPdf(data);
}
// pdf-renderer.js is never downloaded or parsed until exportPdf() is called
```

#### When to Use It & How to Approach Problems with It

1. **New package or app?** Write it as ES modules with `"type": "module"`.
2. **A big part that is rarely used?** Load it with `await import(...)` when you need it.
3. **Unused code stays in the bundle?** Check that the module is ESM and has no side effects when loaded.
4. **`ReferenceError` on an imported `const`?** Look for a circular import and move the shared code into a third module.

- **Best practice — Author new Node.js and browser packages in ESM (`"type": "module"`)** Every modern runtime (browsers, Node.js, Deno, Bun) supports ESM natively.
- **Anti-pattern — Circular module dependencies with top-level side effects** While ESM handles circular references via live bindings, reading an imported `const` before the other module finishes evaluating throws a TDZ `ReferenceError`. Extract shared code into a third leaf module.

> **Interview**
>
> Modules are **singletons**: importing `./config.js` from 20 different files executes `./config.js` *exactly once* and hands every importer the same module namespace object.

#### Using both module systems in Node.js

1. **ESM can import CommonJS.** `import pkg from "old-lib"` gives you `module.exports`.
2. **CommonJS can now `require()` an ES module** in current Node.js versions (22.12 and later), as long as that module has no top-level `await`. Before that you had to use dynamic `import()`.
3. **`__dirname` does not exist in ESM.** Use `import.meta.dirname` and `import.meta.filename`.
4. **The `exports` field** in `package.json` decides which files of a package other people may import.

```javascript
import { createRequire } from "node:module";
import path from "node:path";

console.log(typeof import.meta.dirname, path.isAbsolute(import.meta.filename));   // string true
console.log(typeof __dirname, typeof require);                                    // undefined undefined

const require2 = createRequire(import.meta.url);      // a require() for ES modules
console.log(require2("node:os").EOL.length > 0);      // true
```

### Questions

1. What does "live binding" mean? Show it.

#### 1. Read-Only View of Export **Not a copy**

The importer does not get a copy of the value. It gets a read-only view of the exporter's variable. When the exporter changes it, the importer sees the new value. The example builds a small module from text, so it fits in one file.

```javascript
const source = "export let count = 0; export const add = () => { count++; };";
const counter = await import(`data:text/javascript,${encodeURIComponent(source)}`);

console.log(counter.count);   // 0
counter.add();
console.log(counter.count);   // 1
try { counter.count = 5; } catch (err) { console.log(err.name); }   // TypeError
```

> **Interactive animation:** `q-38-live-binding`

2. Tree-shaking does not remove code you never use. What are the usual reasons?

#### 1. Check Format and Side Effects **CommonJS blocks analysis**

1. The package ships CommonJS, so the bundler cannot know what is used.
2. A module has **side effects**: it changes something global when it loads, so removing it could break the app. A package can promise the opposite with `"sideEffects": false`.
3. You import one big object (`import _ from "lodash"`) instead of named functions.

<a id="39-memory-and-gc"></a>

## 39. Memory, Garbage Collection & Leaks

### Theory

- **Algorithm** Mark-and-Sweep (reachability from GC roots) <!-- great -->
- **Generational** Young space (Scavenge) + Old space (Mark-Compact) <!-- good -->
- **Top leak causes** Forgotten listeners, un-cleared timers, unbounded caches, detached DOM <!-- bad -->
- **Tools** Chrome DevTools Memory → Heap Snapshot comparison <!-- great -->

JavaScript manages memory automatically using a **tracing garbage collector** (Mark-and-Sweep). Starting from **GC roots** (the global object, active call stack frames, and active closures), the engine traverses every reachable object reference and marks it alive; anything unreachable is swept and freed. V8 splits the heap into a **Young Generation** (short-lived objects cleaned rapidly by a copying Scavenger) and an **Old Generation** (long-lived objects cleaned incrementally by Mark-Sweep-Compact). Memory leaks in JavaScript happen when your code accidentally keeps a reference path from a root to objects you no longer need.

> **Analogy** 🎬
>
> **Picture it — a moving crew checking sticky notes**
>
> The garbage collector doesn't care how old an object is — it only checks whether a chain of pointers still connects it to a live root. Even one forgotten `window.addEventListener("resize", handler)` keeps `handler`, its closure, and any detached DOM subtree it touches alive forever.

> **Diagram:** `reachable-stays-unreachable-swept` — The GC keeps what a root can reach, even a forgotten listener. `window` → resize handler → `<button>` → detached `<div>` are all kept (a leak); objects `a` ↔ `b` have no path from a root, so they are swept.

> **Interactive animation:** `garbage-collection` — rendered by the page script in the HTML version.

```javascript
// Leak-free pattern: pair addEventListener with AbortController cleanup
const ac = new AbortController();
window.addEventListener("resize", () => console.log("resized"), {
  signal: ac.signal,
});

// One call removes every listener registered with this signal
ac.abort();
```

#### Four classic JavaScript memory leaks

1. **Unremoved event listeners:** Adding listeners to `window`/`document` inside components that mount and unmount without calling `removeEventListener` or `ac.abort()`.
2. **Forgotten `setInterval` timers:** An interval callback keeps its entire closure alive until `clearInterval(id)` is called.
3. **Unbounded caches:** Storing user or request objects in a module-level `Map` without an eviction limit (LRU) or `WeakMap`.
4. **Detached DOM nodes:** Removing a `<div>` from the document while a JS variable still references one of its child `<button>` elements keeps the *entire* detached DOM tree in RAM.

> **Interview**
>
> Why did Mark-and-Sweep replace Reference Counting in modern engines? Reference counting cannot collect **circular references** (`a.ref = b; b.ref = a`) when both become unreachable from roots. Mark-and-Sweep handles cycles effortlessly because neither `a` nor `b` is reachable from any root.

#### `WeakRef` and `FinalizationRegistry`

A `WeakRef` points to an object without keeping it alive. A `FinalizationRegistry` can call you **some time** after an object is gone, or never. Use them only for optional work such as trimming a cache. Never close a file or save data this way.

```javascript
let big = { size: 1_000_000 };
const ref = new WeakRef(big);
console.log(ref.deref()?.size);   // 1000000
big = null;                       // from now on, deref() may return undefined
```

#### When to Use It & How to Approach Problems with It

1. **Memory keeps growing?** Repeat the action, compare heap snapshots and read what still holds the objects.
2. **Adding a listener or an interval?** Decide now where you remove it.
3. **Building a cache?** Give it a size limit, or key it by object in a `WeakMap` ([topic 26](#26-map-set-weak-collections)).
4. **First places to look:** listeners, timers, caches without a limit and DOM nodes removed from the page but still referenced.

### Questions

1. Memory grows each time a dialog opens and closes. Find the cause

Memory grows a little each time a user opens and closes a dialog. How do you find the cause?

#### 1. Compare Heap Snapshots **Check the retainers**

1. Open DevTools → Memory and take a heap snapshot.
2. Open and close the dialog ten times, then take a second snapshot.
3. Choose **Comparison** and sort by the number of new objects. Things that appear exactly ten times are your suspects.
4. Look at **Retainers**. This path shows who still holds the object: often a listener on `window`, a timer, or an array in a module.

2. This cache leaks. Fix it in two different ways.

#### 1. WeakMap or Size Limit **Old entries released**

`const cache = new Map()` with user objects as keys keeps every user forever. If entries belong to an object, use a `WeakMap`: the entry goes away with its object. If keys are strings, set a maximum size and drop the oldest entry, as in [topic 26](#26-map-set-weak-collections).

```javascript
const permissions = new WeakMap();
function getPermissions(user) {
  if (!permissions.has(user)) permissions.set(user, ["read"]);
  return permissions.get(user);
}

const user = { id: 1 };
console.log(getPermissions(user) === getPermissions(user));   // true

const recent = new Map();
function remember(key, value, max = 2) {
  recent.set(key, value);
  if (recent.size > max) recent.delete(recent.keys().next().value);
}
["a", "b", "c"].forEach((k) => remember(k, 1));
console.log([...recent.keys()]);                              // [ 'b', 'c' ]
```

> **Interactive animation:** `q-39-two-cache-fixes`

<a id="40-dom-and-fetch-in-depth"></a>

## 40. DOM Performance, Events & Fetch In Depth

### Theory

- **Observers** `IntersectionObserver` & `MutationObserver` (zero scroll jank) <!-- great -->
- **Event options** `{ passive: true }`, `{ once: true }`, `{ signal }` <!-- great -->
- **Layout thrashing** Never interleave DOM reads & writes in a loop <!-- bad -->
- **Streaming `fetch`** Read `res.body.getReader()` chunk by chunk <!-- great -->

In topics [14](#14-dom-and-events-basics)–[15](#15-fetch-and-json) you learned everyday DOM and `fetch`. At scale, two browser pitfalls dominate performance: **layout thrashing** (reading geometric properties like `el.offsetHeight` right after mutating styles inside a loop, forcing the browser to synchronously recalculate layout on every iteration) and **scroll-event spam**. Replace scroll listeners with **`IntersectionObserver`** (for lazy-loading images and infinite scroll), pass `{ passive: true }` on `wheel`/`touchstart` listeners so the browser can scroll smoothly without waiting for JS, and pass `signal: AbortSignal.timeout(8000)` to `fetch()` calls.

> **Interactive animation:** `layout-thrashing` — rendered by the page script in the HTML version.

```javascript
// Batch DOM writes with DocumentFragment (1 reflow instead of 1,000)
function renderItems(listEl, items) {
  const frag = document.createDocumentFragment();
  for (const text of items) {
    const li = document.createElement("li");
    li.textContent = text;
    frag.appendChild(li);
  }
  listEl.appendChild(frag);
}
// Single DOM insertion triggers only one layout/paint cycle
```

```javascript
// Fetch with timeout + streaming response body
async function streamText(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let total = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += decoder.decode(value, { stream: true });
  }
  return total;
}
```

#### When to Use It & How to Approach Problems with It

1. **A DOM loop is slow?** Do all the reads first, then all the writes.
2. **Need to know when an element comes into view?** Use `IntersectionObserver`, not a `scroll` listener.
3. **A `wheel` or `touchstart` listener that never calls `preventDefault`?** Mark it `{ passive: true }`.
4. **The browser blocks a response from another origin?** That is CORS. The fix is on the server, including the `OPTIONS` preflight.

- **Best practice — Batch all DOM reads first, then all DOM writes** Or schedule writes inside `requestAnimationFrame`.
- **Anti-pattern — Polling `window.addEventListener("scroll", ...)` to check element visibility** Use `IntersectionObserver` — the browser runs visibility checks off the main thread.

> **Interview**
>
> What is **CORS** (Cross-Origin Resource Sharing)? It is a *browser-enforced* security policy that blocks JavaScript on `https://app.example.com` from reading responses from `https://api.other.com` unless the server explicitly sends `Access-Control-Allow-Origin`. CORS never blocks server-to-server `fetch()` in Node.js.

#### What a style change costs

The browser works through these steps: **Style → Layout → Paint → Composite**. How early you enter decides the price.

1. Changing `width`, `top` or the text runs **all** steps, starting with layout.
2. Changing `color` or `box-shadow` skips layout but still paints.
3. Changing `transform` or `opacity` can go straight to the composite step on the GPU. Use these two for animations.

> **Diagram:** `style-change-pipeline-cost` — The property you change decides how much work the browser redoes. `width` → Style, Layout, Paint, Composite; `color` → Style, Paint, Composite; `transform` → Style, Composite.

### Questions

1. This loop is slow. Why, and how do you fix it?

#### 1. Batch Reads Before Writes **One layout, not many**

Reading `offsetWidth` after writing a style forces the browser to calculate the layout **inside** the loop, once per item. Do all reads first, then all writes, so the layout is calculated once.

```javascript
// Browser code
const boxes = [...document.querySelectorAll(".box")];

// Slow: write, read, write, read ...
// for (const box of boxes) box.style.width = box.offsetWidth + 10 + "px";

// Fast: read everything, then write everything
const widths = boxes.map((box) => box.offsetWidth);
boxes.forEach((box, i) => { box.style.width = `${widths[i] + 10}px`; });
```

2. Load more items when the user reaches the end of a list.

#### 1. Watch a Sentinel Element **Reports only changes**

Put an empty element at the end and watch it with an `IntersectionObserver`. The `rootMargin` starts loading a little before it becomes visible. The observer reports only **changes**, so if the new items do not push the element off the screen, it stays silent. Observing the element again asks for a fresh report.

```javascript
// Browser code
const sentinel = document.querySelector("#end-of-list");
let page = 1;
let loading = false;

const observer = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting || loading) return;
  loading = true;
  const items = await loadPage(page++);        // your own function
  renderItems(document.querySelector("#list"), items);
  loading = false;
  observer.unobserve(sentinel);
  if (items.length > 0) observer.observe(sentinel);   // still visible? then load again
}, { rootMargin: "300px" });

observer.observe(sentinel);
```

> **Interactive animation:** `q-40-sentinel-scroll`

3. The browser sends an `OPTIONS` request before your `POST`. Why?

#### 1. Answer the CORS Preflight **Permission asked first**

It is a CORS **preflight**. For cross-origin requests that a plain HTML form could not send, the browser first asks the server for permission. A JSON `Content-Type`, an `Authorization` header, or the methods `PUT` and `DELETE` all trigger it. The server must answer with the matching `Access-Control-Allow-*` headers, and `Access-Control-Max-Age` lets the browser remember the answer.

<a id="41-nodejs-essentials"></a>

## 41. Node.js Essentials

### Theory

- **Core prefix** `node:fs/promises`, `node:path`, `node:http`, `node:events` <!-- great -->
- **I/O engine** `libuv` (event loop + OS thread pool for fs/crypto/DNS) <!-- great -->
- **Streams** Process multi-GB files in constant memory with `pipeline()` <!-- great -->
- **Web standards** Built-in `fetch`, `URL`, `AbortController`, `WebCrypto` <!-- good -->

Node.js embeds V8 alongside **`libuv`**, a C library that drives asynchronous OS networking (`epoll`/`kqueue`/IOCP) and a default 4-thread pool for blocking operations like filesystem I/O, compression, and crypto. Always import built-ins with the explicit **`node:`** prefix (`import fs from "node:fs/promises"`), use **`streams` + `pipeline()`** for large files or HTTP payloads so backpressure prevents out-of-memory crashes, and never call `*Sync` methods (`fs.readFileSync`) inside an HTTP request handler.

> **Analogy** 🎬
>
> **Picture it — a garden hose vs filling a swimming pool first**
>
> `fs.readFile("2gb.log")` tries to load all 2 GB into RAM before processing byte 1 (often crashing with OOM). `pipeline(createReadStream(), transform, createWriteStream())` streams 64 KB chunks through a hose — automatically pausing the reader (**backpressure**) whenever the writer falls behind.

> **Diagram:** `node-one-thread-libuv-pool` — One JavaScript thread, and libuv hands the waiting to the OS or a pool. Your JavaScript → libuv → network sockets go to the operating system; `fs`, `crypto`, `zlib` and `dns.lookup` go to the 4-thread pool → done → callback or `await` resumes.

```javascript
import { EventEmitter } from "node:events";

const bus = new EventEmitter();
bus.on("order", (id) => console.log("received:", id));
bus.emit("order", "ORD-42");
// received: ORD-42
```

#### When to Use It & How to Approach Problems with It

1. **File larger than memory?** Stream it and join the steps with `pipeline()`.
2. **Inside a request handler,** never call `*Sync` functions. They stall every other user.
3. **Settings and secrets:** read them from environment variables at start-up, never from the code.
4. **Deploying a server?** Handle `SIGTERM`: finish open requests, then exit, with a timeout as a backstop.

- **Best practice — Use `stream/promises` `pipeline()` instead of `.pipe()`** `pipeline()` propagates errors cleanly and destroys all streams automatically on failure, avoiding file-descriptor leaks.
- **Anti-pattern — Blocking the Node event loop with `fs.readFileSync` or `JSON.parse` on huge payloads** One 200 ms synchronous call stalls *every* concurrent user connected to that Node process.

> **Interview**
>
> In Node.js callbacks and CommonJS files, `process.nextTick()` callbacks run **before** `Promise.then()` microtasks. At the top level of an ES module the order can be reversed, because the module body may itself run inside a microtask (it always does after a top-level `await`). Do not write code that depends on this order. Prefer `queueMicrotask()` for portable cross-runtime code unless you specifically need Node's `nextTick` semantics.

#### Which Node.js version should you use?

Use a version in **LTS** (long-term support). Even-numbered releases become LTS in the October after they appear and get fixes for about three years in total. At the end of 2026, versions 22, 24 and 26 are supported, and 26 is the newest LTS. From version 27 on, there is one major release a year, and every one becomes LTS.

#### Streams in practice

A stream passes a large file through memory in small pieces. When the writer is slower than the reader, `pipeline` pauses the reader. That is **backpressure**.

> **Interactive animation:** `stream-backpressure` — rendered by the page script in the HTML version.

```javascript
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pipeline } from "node:stream/promises";

const dir = await mkdtemp(path.join(tmpdir(), "demo-"));
await writeFile(path.join(dir, "in.txt"), "error one\nerror two\n");

await pipeline(
  createReadStream(path.join(dir, "in.txt"), "utf8"),
  async function* (chunks) {
    for await (const chunk of chunks) yield chunk.toUpperCase();
  },
  createWriteStream(path.join(dir, "out.txt"))
);

console.log((await readFile(path.join(dir, "out.txt"), "utf8")).split("\n")[0]);   // ERROR ONE
await rm(dir, { recursive: true });
```

### Questions

1. Count the lines that contain "ERROR" in a file larger than memory.

#### 1. Stream Line by Line **Never loads whole file**

`readline` gives you one line at a time from a stream. Do not split the chunks yourself, because a chunk can end in the middle of a line.

```javascript
import readline from "node:readline";
import { Readable } from "node:stream";

async function countErrors(stream) {
  let count = 0;
  for await (const line of readline.createInterface({ input: stream })) {
    if (line.includes("ERROR")) count++;
  }
  return count;
}

// In real code: createReadStream("app.log")
const fake = Readable.from(["INFO ok\nERR", "OR disk\nERROR net\n"]);
console.log(await countErrors(fake));   // 2
```

> **Interactive animation:** `q-41-line-by-line`

2. How do you shut down a Node.js server without dropping requests?

#### 1. Drain Before Exiting **Handle SIGTERM with timeout**

When the platform wants to stop your process it sends `SIGTERM`. Stop accepting new connections, finish the open requests, close the database, and then exit. Set a time limit in case a request hangs.

```javascript
import { createServer } from "node:http";

const server = createServer((req, res) => res.end("ok"));
await new Promise((resolve) => server.listen(0, resolve));

process.once("SIGTERM", () => {
  console.log("stopping");
  const limit = setTimeout(() => process.exit(1), 10_000);
  server.close(() => {               // called when all open requests are done
    clearTimeout(limit);
    console.log("closed cleanly");
  });
});

process.emit("SIGTERM");             // simulate the signal for this example
// stopping
// closed cleanly
```

3. Where should secrets and settings live in a Node.js app?

#### 1. Environment Variables at Start-Up **Never in the code**

In environment variables, never in the code. Node.js can read a local file with `node --env-file=.env app.js`. Check all required values once at start-up, so a missing one stops the app at once with a clear message instead of failing later.

```javascript
function readConfig(env) {
  const missing = ["DATABASE_URL", "API_KEY"].filter((name) => !env[name]);
  if (missing.length) throw new Error(`Missing settings: ${missing.join(", ")}`);
  return { databaseUrl: env.DATABASE_URL, port: Number(env.PORT ?? 3000) };
}

console.log(readConfig({ DATABASE_URL: "db://x", API_KEY: "k" }).port);   // 3000
try { readConfig({}); } catch (err) { console.log(err.message); }
// Missing settings: DATABASE_URL, API_KEY
```

<a id="42-tooling-testing-debugging"></a>

## 42. Tooling, Testing & Debugging

### Theory

- **Built-in test runner** `node --test` + `node:assert/strict` (zero deps!) <!-- great -->
- **Ecosystem** Vite (bundler/dev), Vitest (tests), ESLint + Prettier, TypeScript <!-- great -->
- **Lockfiles** Always commit `package-lock.json` / `pnpm-lock.yaml` <!-- great -->
- **Debugging** `debugger;` statement, DevTools breakpoints, `node --inspect` <!-- good -->

Modern JavaScript projects rely on a tight tooling stack: **npm / pnpm** with committed lockfiles for reproducible builds (`npm ci` in CI), **TypeScript** for compile-time type safety (erased to plain JS at build time), **Vite / esbuild** for millisecond bundling, and **ESLint + Prettier** for catching bugs and formatting automatically. For testing, modern Node.js ships a zero-dependency test runner (`node:test` + `node:assert/strict`), while **Vitest** adds fast watch mode, mocking, and browser DOM testing.

```javascript
// Zero-dependency unit test with Node's built-in node:test and node:assert/strict
import assert from "node:assert/strict";

const add = (a, b) => a + b;
assert.equal(add(2, 3), 5);
console.log("assert passed");   // assert passed
```

```bash
# Run all *.test.js files with Node's built-in runner
node --test

# Attach Chrome DevTools debugger to any Node.js script
node --inspect-brk app.js
```

#### When to Use It & How to Approach Problems with It

1. **No tests yet?** Start where a bug costs the most. When you find a bug, write its test before the fix.
2. **Testing timers or network calls?** Use fake timers and a mocked `fetch`, so tests are fast and repeatable.
3. **A bug you cannot explain?** Set a breakpoint with `debugger` or `node --inspect` instead of adding more logs.
4. **Installing in CI?** Commit the lockfile and use `npm ci`.

- **Best practice — Mock network calls and timers in unit tests** Never let unit tests hit live APIs or sleep for real seconds; mock `fetch` and use fake timers so your suite runs in milliseconds.
- **Anti-pattern — Debugging exclusively with `console.log` for async or memory bugs** Conditional breakpoints, async stack traces, and Heap Snapshots in DevTools (`node --inspect` or Chrome) find race conditions and leaks 10× faster.

> **Interview**
>
> What is the difference between `dependencies`, `devDependencies`, and `peerDependencies` in `package.json`? `dependencies` are required at runtime in production; `devDependencies` (linters, test runners, TypeScript, Vite) are only needed during development/build; `peerDependencies` declare a host library (like React) that the consuming app must provide so only one copy exists.

#### A real test file

```javascript
// price.test.js: run it with `node --test`
import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";

const total = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);

async function loadTotal(fetchCart) {
  const cart = await fetchCart();
  if (!cart.length) throw new Error("empty cart");
  return total(cart);
}

describe("loadTotal", () => {
  it("adds up price times quantity", async () => {
    const fetchCart = mock.fn(async () => [{ price: 5, qty: 2 }, { price: 1, qty: 3 }]);
    assert.equal(await loadTotal(fetchCart), 13);
    assert.equal(fetchCart.mock.callCount(), 1);
  });

  it("rejects an empty cart", async () => {
    await assert.rejects(loadTotal(async () => []), /empty cart/);
  });
});
```

> **Interactive animation:** `test-run-mock` — rendered by the page script in the HTML version.

#### Running TypeScript without a build step

Current Node.js versions can run a `.ts` file directly: `node app.ts`. Node.js only **removes** the types and does not check them, so keep `tsc --noEmit` in your CI. Features that need real code generation, such as `enum`, are not supported in this mode.

#### What the version signs mean in `package.json`

1. `^1.4.2` allows `1.4.2` up to, but not including, `2.0.0`. This is the default.
2. `~1.4.2` allows only bug fixes: `1.4.x`.
3. `^0.4.2` is stricter: below version 1, the caret stays inside `0.4.x`.
4. `npm ci` installs exactly what the lockfile says. Use it in CI and in Docker builds.

> **Diagram:** `semver-range-signs` — ^ and ~ decide which newer versions npm may install. `^1.4.2` allows `1.4.9` and `1.9.0`, not `2.0.0`; `~1.4.2` allows `1.4.9`, not `1.5.0`; `^0.4.2` allows `0.4.9`, not `0.5.0`.

### Questions

1. Test a `debounce` function without waiting for real time.

#### 1. Use Fake Timers **Fast and repeatable**

Replace the timers with fake ones and move the clock forward yourself. The test is fast and always gives the same result.

```javascript
import assert from "node:assert/strict";
import { mock } from "node:test";

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

mock.timers.enable({ apis: ["setTimeout"] });
const save = mock.fn();
const debounced = debounce(save, 1000);

debounced("a");
mock.timers.tick(999);
debounced("b");                       // the clock starts again
mock.timers.tick(999);
assert.equal(save.mock.callCount(), 0);
mock.timers.tick(1);
assert.deepEqual(save.mock.calls[0].arguments, ["b"]);
console.log("debounce works");        // debounce works
mock.timers.reset();
```

> **Interactive animation:** `q-42-fake-timers`

2. Which tests should you write first when a project has none?

#### 1. Start Where Bugs Cost Most **Bug first, then fix**

Start where a bug costs the most and the logic is easy to call: price calculations, permissions, parsing. Add one or two end-to-end tests for the main path, such as "sign in and buy". From then on, write a test for every bug **before** you fix it. A project full of tests that only repeat the code is slower to change and no safer.

<a id="43-performance-patterns"></a>

## 43. Performance Patterns & Pitfalls

### Theory

- **Debounce** Wait for pause in events (search input, resize) <!-- great -->
- **Throttle** Run at most once per interval (scroll, mousemove) <!-- great -->
- **V8 shapes** Keep object property shapes consistent (monomorphic) <!-- good -->
- **Rule #1** Measure with Profiler / DevTools before optimizing <!-- great -->

Two rate-limiting patterns appear in almost every frontend and backend JS codebase: **debounce** (reset a timer on every event and run only after the user *stops* typing for `ms` milliseconds) and **throttle** (run at most once every `ms` milliseconds while events stream continuously). At the engine level, V8 compiles hot functions with **Hidden Classes (Shapes)** and **Inline Caches**: initializing all properties of an object in the same order in its constructor keeps lookups monomorphic and blazingly fast, whereas `delete obj.prop` can turn the object into a slower dictionary-mode hash map.

> **Analogy** 🎬
>
> **Picture it — an elevator door vs a subway turnstile**
>
> **Debounce** is an elevator door: every time another person walks in, the close-door timer resets; the elevator only moves once nobody arrives for 3 seconds. **Throttle** is a subway turnstile: no matter how fast people push, at most one person passes every second.

> **Diagram:** `debounce-vs-throttle-timeline` — Same five events with 100 ms: debounce waits for quiet, throttle paces. Events at 0, 30, 60, 90 and 300 ms → debounce runs at 190 ms (value 4) and 400 ms (value 5) → throttle runs at 0 ms (1), 100 ms (4) and 300 ms (5).

> **Interactive animation:** `debounce-throttle` — rendered by the page script in the HTML version.

```javascript
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

const log = debounce((x) => console.log("debounced:", x), 10);
log("a");
log("b");
log("c");
// debounced: c
```

#### When to Use It & How to Approach Problems with It

1. **Something feels slow?** Profile first, then change only the hot part.
2. **Waiting for the user to stop typing?** Debounce. **Steady updates while scrolling?** Throttle. Order of work: [topic 32](#32-event-loop).
3. **Searching one list inside a loop over another?** Build a `Map` by id once, then look up.
4. **A `reduce` that spreads the accumulator?** It copies on every step. Change the accumulator you created instead.

- **Best practice — Profile first, optimize the hot 5%** Use Chrome Performance tab or `node --cpu-prof` to find the actual bottleneck instead of micro-optimizing cold code.
- **Anti-pattern — Using `delete obj.key` on hot objects** `delete` can push an object into slow dictionary mode. In hot code, set `obj.key = undefined` or build a new object with rest destructuring. For a table whose keys come and go, use a `Map`.

> **Interview**
>
> Be ready to write both `debounce(fn, ms)` and `throttle(fn, ms)` from scratch in 10 lines — and explain when to choose each (search-as-you-type = debounce; scroll progress bar or game fire button = throttle).

#### Throttle

Debounce waits for silence. Throttle runs **now** and then ignores calls until the time has passed. This version also runs once more at the end, so the last value is never lost.

```javascript
function throttle(fn, ms) {
  let waiting = false;
  let lastArgs = null;
  return function run(...args) {
    if (waiting) { lastArgs = args; return; }
    fn.apply(this, args);
    waiting = true;
    setTimeout(() => {
      waiting = false;
      if (lastArgs) { const next = lastArgs; lastArgs = null; run.apply(this, next); }
    }, ms);
  };
}

const log = throttle((x) => console.log("throttled:", x), 20);
[1, 2, 3, 4].forEach((n) => log(n));
// throttled: 1
// throttled: 4
```

#### Where the time really goes

1. **Network first.** One request saved beats any change to a loop. Send less JavaScript, and compress and cache it.
2. **Then the algorithm.** A `find` inside a `map` is `O(n²)`. Build a `Map` first.
3. **Then the DOM.** Avoid layout thrashing ([topic 40](#40-dom-and-fetch-in-depth)), and render only the rows that are visible.
4. **Engine details last.** Object shapes matter only in code that runs millions of times.

### Questions

1. Join two lists of 10,000 items by id faster

Join two lists of 10,000 items by id. Your version takes seconds. Fix it.

#### 1. Build a Map Once **O(1) per lookup**

`users.find(...)` inside `orders.map(...)` scans the users again for every order, so 10,000 × 10,000 comparisons. Build a `Map` once, and each lookup is `O(1)`.

```javascript
const users = Array.from({ length: 10_000 }, (_, id) => ({ id, name: `user${id}` }));
const orders = Array.from({ length: 10_000 }, (_, i) => ({ userId: 9_999 - i }));

const userById = new Map(users.map((u) => [u.id, u]));            // O(n), once
const joined = orders.map((o) => ({ ...o, name: userById.get(o.userId).name }));
console.log(joined[0], joined.length);   // { userId: 9999, name: 'user9999' } 10000
```

> **Interactive animation:** `q-43-join-with-map`

2. What is wrong with `items.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})`?

#### 1. Mutate the Accumulator **Quadratic copying**

The spread copies the whole result again for every item, so the work grows with the square of the list. Change the accumulator, which is safe because nobody else can see it, or use `Object.fromEntries`.

```javascript
const items = [{ id: "a", n: 1 }, { id: "b", n: 2 }];
console.log(Object.fromEntries(items.map((x) => [x.id, x.n])));   // { a: 1, b: 2 }
```

<a id="44-case-study"></a>

## 44. Case Study: The Live Book Search

### Theory

- **Goal** `List matches the box` <!-- great -->
- **Requests** `1 per typing pause` <!-- great -->
- **Repeat query** `0 requests` <!-- good -->
- **Topics used** `11, 15, 36, 43` <!-- ok -->

A shop has a search box. The list under it changes while the customer types. It looks like a ten-line job. But typing is fast, the network is slow, and answers can fail or arrive in the wrong order. The question at each step is: **what if the user types again right now?**

#### Requirements

1. Send a request only after the user pauses, not for every key.
2. The list always belongs to the text in the box.
3. A query that was answered before asks the server no second time.
4. A slow or broken server gives a message. The next try still works.
5. Book titles appear as text, never as HTML.

> **Diagram:** `case-search-path` — Every key cancels old work, and only a quiet, unknown query reaches the server. key → abort and restart the timer → pause → in the cache? yes: show it → no: fetch with a signal → `res.ok`? yes: save and show, no: show a message.

#### Step 1: One Safe Request

Start with a single request, before any typing. `URL` escapes the user's text, and `res.ok` turns a bad status into an error ([topic 15](#15-fetch-and-json)). The function takes `fetch` as a parameter, so a test can pass in a fake one.

```javascript
class HttpError extends Error {
  constructor(status) {
    super(`Request failed with ${status}`);
    this.name = "HttpError";
    this.status = status;
  }
}

async function getBooks(query, { fetchFn = fetch, signal } = {}) {
  const url = new URL("https://shop.example.com/books");
  url.searchParams.set("q", query);
  const res = await fetchFn(url, { signal });
  if (!res.ok) throw new HttpError(res.status);        // a 500 does not reject on its own
  return res.json();
}

const ok = async (url) => {
  console.log(url.search);
  return new Response('["Tea & Cake"]');
};
const broken = async () => new Response("oops", { status: 500 });

console.log(await getBooks("tea & cake", { fetchFn: ok }));
// ?q=tea+%26+cake
// [ 'Tea & Cake' ]
console.log(await getBooks("tea", { fetchFn: broken }).catch((e) => e.message));
// Request failed with 500
```

#### Step 2: Wait for a Pause

**Debounce** means: restart a timer on every event, and run only when the timer is allowed to end ([topic 43](#43-performance-patterns)). Four keys, five milliseconds apart, give one search.

```javascript
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

const search = debounce((q) => console.log("search:", q), 30);
["d", "du", "dun", "dune"].forEach((text, i) => setTimeout(() => search(text), i * 5));
// search: dune
```

#### Step 3: Cancel Old Work and Remember Answers

Now join the parts. Every key stops the timer and aborts the running request with an `AbortController` ([topic 36](#36-concurrency-and-cancellation)). A `Map` keeps the answers by query ([topic 26](#26-map-set-weak-collections)). A time limit comes from `AbortSignal.timeout`. The waits here are short so that the script ends quickly. In a shop, use about 300 ms for the pause and a few seconds for the limit.

```javascript
// A fake server: each query has its own delay and status
const delays = { du: 60, dune: 10, slow: 500, bad: 10 };
let requests = 0;
const fetchFn = (url, { signal }) => new Promise((resolve, reject) => {
  const q = url.searchParams.get("q");
  requests++;
  const timer = setTimeout(() => resolve(new Response(JSON.stringify([`${q} book`]), { status: q === "bad" ? 500 : 200 })), delays[q]);
  signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); });
});

function createSearch({ show, wait = 20, limit = 100 }) {
  const cache = new Map();                                   // query -> books
  let timer, controller;

  async function run(query) {
    if (cache.has(query)) return show(query, cache.get(query));
    controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(limit)]);
    try {
      const url = new URL("https://shop.example.com/books");
      url.searchParams.set("q", query);
      const res = await fetchFn(url, { signal });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      const books = await res.json();
      cache.set(query, books);                               // only good answers are saved
      show(query, books);
    } catch (err) {
      if (err.name === "AbortError") return;                 // we cancelled it ourselves
      show(query, err.name === "TimeoutError" ? "too slow, try again" : err.message);
    }
  }

  return function type(text) {
    clearTimeout(timer);
    controller?.abort();                                     // the old answer is not wanted any more
    const query = text.trim().toLowerCase();
    if (!query) return show("", []);
    timer = setTimeout(() => run(query), wait);
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const type = createSearch({ show: (q, result) => console.log(q || "(empty)", "->", result) });

type("du");   await sleep(40);    // the request for "du" is now running
type("dune"); await sleep(80);    // "du" is cancelled, "dune" answers
// dune -> [ 'dune book' ]
type("dune"); await sleep(40);    // from the cache
// dune -> [ 'dune book' ]
type("bad");  await sleep(60);
// bad -> Request failed with 500
type("slow"); await sleep(160);
// slow -> too slow, try again
type("   ");
// (empty) -> []
console.log("requests:", requests);
// requests: 4
```

> **Interactive animation:** `case-book-search`

#### Step 4: Show the Result Safely

In the browser, `show` builds list items with `textContent`, so a title such as `<img onerror=...>` stays plain text ([topic 14](#14-dom-and-events-basics)).

```javascript
// Browser code
const list = document.querySelector("#results");

function show(query, result) {
  const lines = Array.isArray(result) ? result : [result];    // an error message is one line
  list.replaceChildren(...lines.map((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    return li;
  }));
}

document.querySelector("#search").addEventListener("input", (e) => type(e.target.value));
```

#### What Happens When Something Fails Half-Way?

1. **The user types while a request runs.** It is aborted. The `catch` sees `AbortError` and stays silent.
2. **The server is too slow.** The signal aborts with `TimeoutError`. The user sees a message.
3. **The server answers 500.** `fetch` does not reject, so your `res.ok` check throws ([topic 11](#11-errors-and-exceptions)).
4. **The network is down.** `fetch` rejects with a `TypeError`. The same `catch` shows its message.
5. **After any failure.** Nothing went into the cache, so typing the query again asks the server again.

A real `fetch` also uses the signal while the body is being read. So an abort between the headers and `res.json()` still ends in the same `catch`.

#### When to Use It & How to Approach Problems with It

1. **Input fires faster than you can answer?** Debounce it.
2. **A newer request makes the older one useless?** Abort the older one. Do this for reads. Aborting a request that saves data does not undo it on the server.
3. **The same question comes back often?** Cache good answers only, and give the cache a size limit.
4. **Something shows the wrong data now and then?** Draw the requests on a timeline and look for answers in a different order.
5. **Hard to test?** Pass `fetch` and the delays in as parameters.

> **Key idea**
>
> Treat every answer as possibly too old, too slow or broken. Decide what happens in each case before you write the happy path.

### Questions

1. The cached answer is overwritten. Find the bug.

The user types "teapot", then deletes back to "tea", which is already in the cache. The list first shows the results for "tea" and then jumps to "teapot". In this version the timer is left out: `run` is called at once.

#### 1. Abort Just Before fetch **Wrong: a cache hit skips it**

The function returns early for a cached query. The line with `abort()` is never reached, so the slow request stays alive and writes last.

#### 2. Abort Before Anything Returns **Correct**

A new query makes the old request useless, even when the new one needs no request. So cancel first. The script runs both orders.

```javascript
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const answer = (q, ms, signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => resolve(`results for ${q}`), ms);
  signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); });
});

async function demo(abortFirst) {
  const cache = new Map([["tea", "results for tea"]]);
  let controller, screen;
  async function run(q) {
    if (abortFirst) controller?.abort();
    if (cache.has(q)) return (screen = cache.get(q));
    if (!abortFirst) controller?.abort();                 // too late for a cached query
    controller = new AbortController();
    try { screen = await answer(q, 20, controller.signal); }
    catch (err) { if (err.name !== "AbortError") throw err; }
  }
  run("teapot");                                          // slow request starts
  run("tea");                                             // the user deletes "pot"
  await sleep(50);
  return screen;
}

console.log(await demo(false));   // results for teapot
console.log(await demo(true));    // results for tea
```

2. Stop the cache from growing for ever

A customer types thousands of different queries. Keep only the most recently used answers.

#### 1. Delete the Oldest Key in a Map **Least recently used**

A `Map` lists its keys in the order they were added. On every use, delete the key and add it again. Then the first key is always the one that was not used for the longest time.

```javascript
function createCache(max) {
  const map = new Map();                       // a Map keeps the order of insertion
  return {
    get(key) {
      if (!map.has(key)) return undefined;
      const value = map.get(key);
      map.delete(key);                         // move to the newest end
      map.set(key, value);
      return value;
    },
    set(key, value) {
      map.delete(key);
      map.set(key, value);
      if (map.size > max) map.delete(map.keys().next().value);   // the oldest key
    },
    keys: () => [...map.keys()],
  };
}

const cache = createCache(2);
cache.set("tea", 1);
cache.set("jam", 2);
cache.get("tea");                              // "tea" was used, so "jam" is now the oldest
cache.set("pie", 3);
console.log(cache.keys());                     // [ 'tea', 'pie' ]
```

<a id="45-how-to-approach"></a>

## 45. How to Approach Different Kinds of JavaScript Problems

### Theory

When you hit a recurring design problem, reach for the matching tool:

1. **Need a default value that preserves `0`, `""`, and `false`?** Reach for `??` (nullish coalescing), never `||`.
2. **Sorting numbers without mutating state?** Reach for `arr.toSorted((a, b) => a - b)`.
3. **Dynamic dictionary with frequent adds/deletes or non-string keys?** Reach for `Map` instead of `{}`.
4. **Fast membership testing (`O(1)`) or deduplication?** Reach for `Set` (and ES2025 `.intersection()` / `.difference()`).
5. **Attaching metadata or cache entries to objects/DOM nodes without leaking memory?** Reach for `WeakMap`.
6. **Deep-cloning nested state (including `Date`, `Map`, `Set`, cycles)?** Reach for `structuredClone(obj)`.
7. **Intercepting reads/writes across unknown or dynamic property names?** Reach for `Proxy` + `Reflect`.
8. **Generating a lazy or infinite sequence without allocating an array?** Reach for a generator (`function*` + `yield`).
9. **Running independent async requests together?** Reach for `Promise.all()` (or `Promise.allSettled()` if partial failures are OK). For hundreds of them, use a concurrency limit ([topic 36](#36-concurrency-and-cancellation)).
10. **Cancelling stale `fetch()` requests, timeouts, or groups of event listeners?** Reach for `AbortController` / `AbortSignal.timeout(ms)`.
11. **Handling clicks on a dynamic list of 1,000 items?** Reach for **event delegation** (one listener on the parent + `e.target.closest(...)`).
12. **Heavy CPU computation freezing a browser UI or Node.js server?** Reach for a **Web Worker** (browser) or `node:worker_threads` (Node) with Transferable `ArrayBuffer`s.
13. **Processing a multi-gigabyte file in Node.js?** Reach for `stream/promises` `pipeline()` — never `fs.readFile()`.
14. **Rate-limiting a search box vs a scroll handler?** Reach for **debounce** for search-as-you-type and **throttle** for continuous scroll/resize updates.

#### How to approach a JavaScript problem

1. **Restate it with an example.** Write one input and its exact output. Add an empty input and one odd case.
2. **Decide: value, event or time?** Changing data needs array methods. Reacting to a user needs events. Waiting needs promises.
3. **Choose the data structure.** Lookups need a `Map`, unique values a `Set`, ordered data an array.
4. **Write the simple version** and run it.
5. **Ask what can go wrong.** Empty list, `null`, a rejected promise, a double click, answers in the wrong order.
6. **Only then make it faster**, and measure before and after.

> **Diagram:** `value-event-or-time` — First ask: is this about a value, an event or time? Data changes → array methods (with `Map`, `Set` or array); a user acts → event listeners; you must wait → promises and `await`.

#### What to draw for each kind of problem

1. **References:** variables on the left, objects on the right, arrows between them. Two arrows to one object explain most surprise changes.
2. **Closures:** a box for each scope, with an arrow to the box around it.
3. **Async order:** three columns called *stack*, *microtasks* and *tasks*. Move each line of code through them.
4. **Prototype lookups:** a chain of boxes that ends in `null`.

#### Error messages, translated

1. **`Cannot read properties of undefined (reading 'x')`** — the thing **before** `.x` is missing. Often data has not loaded yet.
2. **`x is not a function`** — the name exists but holds something else. Common causes: a default import used as a named one, or a missing semicolon ([topic 17](#17-syntax-and-asi)).
3. **`x is not iterable`** — you used spread, `for...of` or destructuring on `undefined` or a plain object.
4. **`Assignment to constant variable`** — use `let`, or change the content instead of the variable.
5. **`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`** — the server sent an HTML page, usually an error page. Check `res.ok` and the URL.
6. **`Converting circular structure to JSON`** — the object contains itself. Pick the fields you need.
7. **`blocked by CORS policy`** — the **server** must allow your origin. You cannot fix it in the browser code ([topic 40](#40-dom-and-fetch-in-depth)).
8. **`Maximum call stack size exceeded`** — recursion without an end, or two setters calling each other ([topic 18](#18-execution-contexts-and-call-stack)).

#### Common myths

1. **"`const` makes a value unchangeable."** It only stops you from assigning the variable again ([topic 3](#3-variables-and-scope)).
2. **"`async` makes code run in another thread."** It only lets other code run while you wait ([topic 35](#35-async-await-internals)).
3. **"`setTimeout(fn, 0)` runs at once."** It runs after the current code and all microtasks ([topic 32](#32-event-loop)).
4. **"Arrow functions are just shorter functions."** They have no own `this`, no `arguments`, and no `new` ([topic 9](#9-functions-and-arrows)).
5. **"`for` loops are always faster, so avoid `map`."** The difference rarely matters. Choose the clearer one and measure hot code.
6. **"Classes are a new object system."** They are built on prototypes ([topic 23](#23-classes-and-private-fields)).

<a id="46-mental-models"></a>

## 46. Mental Models & Visualisation Guide

### Theory

Most JavaScript surprises come from a wrong picture in your head. For each kind of problem, draw one small picture and keep one sentence true. Where the sentence stops being true, you have found the bug.

#### Picture 1: Names and Objects

Draw variables on the left, objects on the right, and an arrow from each name to its value. It stays true that assigning or passing an object copies the arrow, not the object ([topic 7](#7-objects-and-references)).

> **Diagram:** `mm-two-names-one-object` — Two arrows to one object share every change. `a` and `b` point to one object, `c` is a spread copy → `b.qty = 2` → `a.qty` is 2, `c.qty` stays 1.

#### Picture 2: Boxes Inside Boxes

Draw one box for each scope, around the code that is written inside it. A name is searched from the inner box outwards, never inwards. A function keeps the boxes around its place of birth, and that is a closure ([topic 19](#19-scope-chain-and-closures)).

> **Diagram:** `mm-closure-boxes` — A name is looked up outwards, and the outer box stays alive. `tick()` needs `count` → not in its own box → found in the box of `makeCounter()`, which still holds `count = 2`.

#### Picture 3: The Dot Before the Call

For `this`, circle the call, not the function. In `cart.total()`, the thing before the dot is `this`. It stays true that an ordinary function gets `this` when it is called, and an arrow function takes it from the code around it ([topic 20](#20-this-binding)).

```text
  cart.total()                 this = cart
  const f = cart.total; f()    no dot: undefined in strict code
  new Cart()                   this = the new object
  f.call(other)                this = other
```

#### Picture 4: The Chain of Links

Draw the object, then its prototype, then the next one, down to `null`. A read walks down the chain until it finds the name. A normal write stays on the object you write to, unless a setter or a read-only property further down takes over ([topic 22](#22-prototypes-and-chain)).

```text
  dog { name } --> Dog.prototype { bark } --> Animal.prototype { eat }
                                          --> Object.prototype --> null
```

#### Picture 5: Stack and Two Queues

Draw three columns: stack, microtasks, tasks. Run the stack until it is empty, then all microtasks, then one task. Running code is never interrupted ([topic 32](#32-event-loop)).

```text
  stack            microtasks        tasks
  log("A")         then -> "C"       timeout -> "D"
  log("B")
  output:  A  B  C  D
```

#### Picture 6: One Bar per Request

For async work, draw time from left to right and one bar per request. Mark where each `await` waits. It stays true that the order you start in says nothing about the order you finish in ([topic 36](#36-concurrency-and-cancellation)).

```text
  "ja"    |=====================|   answers last, and overwrites
  "java"       |========|           answers first
```

#### Picture 7: The Conveyor Belt

For array work, draw the list before and after each step. `filter` keeps or drops items, `map` keeps the count and changes each item, and `reduce` folds them into one value ([topic 8](#8-arrays-and-methods)).

```text
  [5, 12, 8] --filter(n > 6)--> [12, 8] --map(n * 2)--> [24, 16] --reduce(+)--> 40
```

#### Picture 8: The Rope from a Root

For memory, start at the roots and follow the references. What you can reach stays. To fix a leak, cut the rope: remove the listener, clear the timer or delete the cache entry ([topic 39](#39-memory-and-gc)).

```text
  root --> cache Map --> entry --> big array     kept
           entry deleted:          big array     can be freed
```

#### How a New Condition Changes the Picture

1. **The data comes from the network:** one value becomes a bar on a timeline, with a failed state next to it.
2. **The user can act twice:** draw a second bar and ask which answer wins.
3. **The function is passed around:** check the dot before the call again, because `this` can be lost.
4. **The object is nested and you copy it:** draw the inner arrows too. A spread copies only the first level.
5. **The list grows to millions:** replace the search through a list with a `Map`, and move heavy work to a worker.

> **Tip**
>
> Draw by hand, with real values. Then run the code and compare. The first difference is where your picture was wrong.

<a id="47-tips-and-pitfalls"></a>

## 47. Tips, Heuristics & Common Pitfalls

### Theory

These habits prevent the bugs that come back most often. The topic links lead to the full explanation.

#### Rules of Thumb with Numbers

1. **A task longer than 50 ms** counts as a long task in the browser. Split it or use a worker ([topic 37](#37-web-workers)).
2. **Pause for search typing:** about 300 ms of debounce.
3. **Every `fetch`:** give it a time limit, for example `AbortSignal.timeout(5000)`.
4. **Many requests:** run about 5 to 10 at once, not all of them.
5. **Integers are exact** up to `Number.MAX_SAFE_INTEGER`, about 9 × 10^15. Above that, use `BigInt` ([topic 29](#29-numbers-bigint-typedarrays)).
6. **Money:** keep whole cents, not fractions.

#### Classic Mistakes and Their Repair

1. **`||` as a default:** it replaces `0` and `""` too. Use `??`.
2. **`==`:** it converts types. Use `===`.
3. **`[10, 1, 2].sort()` gives `[1, 10, 2]`:** pass `(a, b) => a - b`.
4. **`sort` changes the original array:** use `toSorted`.
5. **`["1", "2", "3"].map(parseInt)` gives `[1, NaN, NaN]`:** use `map(Number)`.
6. **`x === NaN` is always false:** use `Number.isNaN(x)`.
7. **`Number("")` is `0`:** check for empty text before you convert.
8. **`{ ...obj }` treated as a full copy:** use `structuredClone` for nested data.
9. **`await` missing:** you get a promise instead of the value.
10. **`forEach` with an `async` callback:** it does not wait. Use `for...of`, or `Promise.all` with `map`.
11. **`fetch` without `res.ok`:** a 404 looks like success. Check it.
12. **A method passed as a callback loses `this`:** wrap it in an arrow function, or use `bind`.
13. **`{` on the line after `return`:** the function returns `undefined`. Keep the brace on the same line.
14. **`innerHTML` with user text:** use `textContent`.
15. **Listeners and intervals never removed:** plan the removal when you add them.
16. **`catch {}` that does nothing:** handle the expected error and throw the rest again.

#### Debugging Shortcuts

1. **See nested objects in Node.js:** `console.dir(value, { depth: null })`.
2. **See a list of objects:** `console.table(rows)`.
3. **Who called this function?** `console.trace()`.
4. **Stop and look around:** write `debugger;` and open the developer tools, or start `node --inspect-brk app.js`.
5. **The log shows a later state:** the console may read an object only when you open it. Log `structuredClone(obj)`.
6. **`[object Object]` in the output:** you joined an object to a string. Log it as a separate argument.
7. **Order looks wrong:** number your logs, then compare with the stack and queue picture.

#### Edge Cases to Test Every Time

1. An empty array, one item, and very many items.
2. `null`, `undefined`, `0`, `""`, `NaN` and `false`.
3. Text with spaces around it, `&`, quotes and emoji. `"👍".length` is 2.
4. Fractions: `0.1 + 0.2` is `0.30000000000000004`.
5. The end of a month: adding one month to 31 January 2026 with `setMonth` gives 3 March.
6. A double click, a slow answer, a failed answer and answers in the wrong order.

> **Warning**
>
> `[].every(...)` is `true` for an empty list, and `Math.max()` with no numbers is `-Infinity`. Decide what an empty input means before you call them.

<a id="48-cheat-sheet"></a>

## 48. Cheat Sheet, Templates & Where to Go Next

### Theory

A one-screen reference for the rules you reach for every week:

1. **Declarations:** `const` by default; `let` when reassigning; never `var`. Both `const` and `let` are block-scoped with a TDZ.
2. **Types & Checks:** 7 primitives (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`) + `object`. Check `x === null`, `Array.isArray(x)`, `Number.isNaN(x)`, and `Object.hasOwn(obj, key)`.
3. **Equality & Coercion:** Always use `===` (except `x == null` to match `null | undefined`). `Object.is(NaN, NaN)` is `true` and `Object.is(+0, -0)` is `false`. Only 8 falsy values: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.
4. **Safe Operators:** `a ?? b` (fallback only on `null`/`undefined`); `obj?.a?.b` (safe optional chain); `a ||= b` / `a ??= b` (logical assignment).
5. **Non-Mutating Arrays:** `.map()`, `.filter()`, `.reduce()`, `.flatMap()`, `.find()`, `.some()`, `.every()`, `.toSorted((a, b) => a - b)`, `.toReversed()`, `.toSpliced()`, `.with(i, v)`, `Object.groupBy(arr, fn)`.
6. **`this` Precedence:** Arrow function (lexical `this`) → `new` → `call`/`apply`/`bind` → `obj.fn()` → default (`undefined` in strict mode).
7. **Copying:** Shallow: `{ ...obj }`, `[...arr]`. Deep: `structuredClone(obj)`.
8. **Event Loop Order:** Synchronous Call Stack → **all** Microtasks (`Promise.then`, `await` resume, `queueMicrotask`) → next Macrotask (`setTimeout`, I/O, UI events) + Render.
9. **Promise Combinators:** `Promise.all` (all succeed, fail-fast), `Promise.allSettled` (wait for all statuses), `Promise.race` (first settled), `Promise.any` (first fulfilled), `Promise.withResolvers()` (external resolve/reject).
10. **Cancellation & Streams:** `new AbortController()`, `AbortSignal.timeout(ms)`, `for await (const chunk of stream)`.
11. **Collections:** `Map` (dynamic key-value), `Set` (unique values + `.union`/`.intersection`/`.difference`), `WeakMap` (object metadata without leaks).
12. **Modules:** Static `import { a } from "./mod.js"` / `export function a() {}`; lazy `await import("./heavy.js")`.
13. **Lazy Iterators (ES2025):** `iterator.filter(fn).map(fn).take(n).toArray()` works on generators, `map.entries()` and `set.values()`.
14. **Newest Additions:** `RegExp.escape(text)`, `Promise.try(fn)` (ES2025); `map.getOrInsert(key, value)`, `Error.isError(x)` (ES2026); `Temporal` and `using` (ES2027).

#### Where to Go Next

1. [Programming Languages Catalog](../programming-languages.html) — return to the TechToday Programming Languages hub for the Python courses.
2. [MDN Web Docs — JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) — the authoritative reference for every built-in method, Web API, and compatibility table.
3. [The Modern JavaScript Tutorial (javascript.info)](https://javascript.info/) — deep, well-tested explanations and interactive exercises across the language and browser APIs.
4. [TC39 ECMAScript Specification & Proposals](https://tc39.es/) — follow upcoming JavaScript features moving from Stage 1 to Stage 4 (`Temporal` and explicit resource management with `using` are already finished and planned for ES2027).

