<!--
Source: javascript-course.html
Title: JavaScript Course | TechToday
Description: A complete JavaScript course on ECMAScript 2026: Basic covers types, scope, functions, objects, arrays, errors, async/await, modules, the DOM and fetch; Advanced covers closures, this, prototypes, Proxy, generators, the event loop, workers, engine internals, memory, browser storage, Node.js, testing, security and performance.
Theme-color: #0b0d10
Stylesheets: javascript-study.css, ../../../site-header.css
Scripts: javascript-diagrams.js, javascript-viz.js, javascript-study.js
Back-href: ../programming-languages.html
Back-label: Programming Languages
Toolbar: Theory, Animated Solutions &amp; Runnable JavaScript Code
Footer: JavaScript Course
-->

Navigation: [TechToday](../../../index.html) · [← Programming Languages](../programming-languages.html)

<a id="javascript-course"></a>

# JavaScript

Updated on 31 Dec 2026

JavaScript is the language that runs in every browser and, with Node.js, on servers too. Many examples in this course use one small online bookshop: its books, cart, orders and search box. Start with **Basic** (16 topics) for the everyday mental models and the code you write every week, then continue to **Advanced** (36 topics) for internals, performance, edge cases and production patterns. Expand any topic, solution or animation to explore it step by step; every animation shows its code beside the picture and marks the line that runs. The course teaches ECMAScript 2026, and every runnable snippet was run on Node.js 26.15.1 LTS.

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
21. [Functional Patterns — Higher-Order Functions, Currying, Composition & Tagged Templates](#21-functional-patterns)
22. [Objects & Property Descriptors](#22-property-descriptors)
23. [Prototypes & the Prototype Chain](#23-prototypes-and-chain)
24. [Classes, Inheritance & Private Fields](#24-classes-and-private-fields)
25. [Copying, Immutability & Equality Deep Dive](#25-copying-and-immutability)
26. [`Proxy` & `Reflect`](#26-proxy-and-reflect)
27. [`Map`, `Set`, `WeakMap` & `WeakSet`](#27-map-set-weak-collections)
28. [Symbols & Well-Known Symbols](#28-symbols)
29. [Iterators & Generators](#29-iterators-and-generators)
30. [Numbers, Floating Point, `BigInt` & TypedArrays](#30-numbers-bigint-typedarrays)
31. [Regular Expressions](#31-regular-expressions)
32. [Dates, JSON & `Intl`](#32-dates-json-intl)
33. [The Event Loop — Tasks, Microtasks & Rendering](#33-event-loop)
34. [Callbacks & Inversion of Control](#34-callbacks-and-ioc)
35. [Promises In Depth](#35-promises-in-depth)
36. [`async` / `await` Internals & Pitfalls](#36-async-await-internals)
37. [Concurrency Patterns, Async Iteration & Cancellation](#37-concurrency-and-cancellation)
38. [Web Workers & Off-Thread Parallelism](#38-web-workers)
39. [Modules In Depth — ESM vs CommonJS](#39-modules-in-depth)
40. [How Engines Optimise — Bytecode, JIT Tiers, Hidden Classes & Inline Caches](#40-engine-internals)
41. [Memory, Garbage Collection & Leaks](#41-memory-and-gc)
42. [DOM Performance, Events & Fetch In Depth](#42-dom-and-fetch-in-depth)
43. [Browser Storage & Realtime — Web Storage, IndexedDB, Cookies, WebSocket & SSE](#43-browser-storage)
44. [Node.js Essentials](#44-nodejs-essentials)
45. [Tooling, Testing & Debugging](#45-tooling-testing-debugging)
46. [Security — XSS, Prototype Pollution, eval & the Supply Chain](#46-security)
47. [Performance Patterns & Pitfalls](#47-performance-patterns)
48. [Case Study: The Live Book Search](#48-case-study)
49. [How to Approach Different Kinds of JavaScript Problems](#49-how-to-approach)
50. [Mental Models & Visualisation Guide](#50-mental-models)
51. [Tips, Heuristics & Common Pitfalls](#51-tips-and-pitfalls)
52. [Cheat Sheet, Templates & Where to Go Next](#52-cheat-sheet)

---

<a id="basic"></a>

## Basic

The everyday toolkit: values and types, variables and scope, functions, objects and arrays, errors, promises with `async` / `await`, modules, the DOM and `fetch`. After Basic you can read, write and ship clean modern JavaScript in the browser and in Node.js.

<a id="unit-1"></a>

## Unit 1 — Language Core

How JavaScript runs, how values and variables behave, and how to steer a program with conditions and loops. It comes first because every later topic uses these words.

<a id="1-what-javascript-is"></a>

## 1. What JavaScript Is — Engines, Runtimes & How It Runs

### Theory

- **Execution model** `Single-threaded + event loop` <!-- great -->
- **Typing** `Dynamic & weakly typed` <!-- ok -->
- **Specification** `ECMAScript, a new edition every June (ES2026)` <!-- good -->
- **Global object** `globalThis` <!-- great -->

JavaScript is a language with dynamic types: a variable can hold any kind of value. It frees unused memory for you (garbage collection). The **ECMAScript** specification defines the language. Keep two things apart. The **engine** (V8 in Chrome and Node.js, SpiderMonkey in Firefox, JavaScriptCore in Safari) runs the language itself: variables, functions, objects, promises. The **runtime** (the browser, Node.js, Deno or Bun) wraps the engine and adds everything that touches the outside world: `fetch`, `setTimeout`, the DOM, `fs`, sockets.

This course was written and tested on **ECMAScript 2026** and **Node.js 26.15.1 LTS** (V8 14.6). Every output comment in the code comes from that version.

> **Analogy** 🎬
>
> **Picture it — a car engine on a test stand vs inside a car**
>
> V8 is an engine on a test stand. It burns fuel (your code) and turns a shaft (computes results), but it has no steering wheel, headlights or GPS. The browser and Node.js are two different cars built around the same engine. One gives you a windshield and pedals (the DOM and `fetch`). The other gives you a cargo bed and a tow hitch (files and HTTP servers).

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

> **Key idea**
>
> The engine runs the language. The runtime gives it the outside world. One thread runs your code, and the runtime does the waiting.

#### When to Use It & How to Approach Problems with It

1. **Is something missing, like `fetch`, `fs` or the DOM?** Ask whether it comes from the engine or the runtime. The engine only runs ECMAScript.
2. **Code moves from the browser to Node.js?** The language stays the same. Check every API that touches the outside world.
3. **Many network requests at once?** Start them all and let one thread wait. Non-blocking I/O is what JavaScript does by default.
4. **A long calculation on the main thread?** One thread runs your code, so nothing else runs until it ends. See [topic 33](#33-event-loop).

- **Strength — Runs everywhere with zero install** Every browser ships a JavaScript engine. Node.js, Bun and Deno run the same language on servers and in command-line tools.
- **Strength — Non-blocking I/O by default** Network and file calls do not stop the thread. One thread can serve thousands of open requests, or keep a page smooth at 60 frames per second.
- **Weakness — Single main thread** A long loop freezes the page in a browser and stops every request in Node.js. Move heavy work to a Worker.
- **Weakness — Runtime differences** `document` and `window` exist in browsers. `process` and `node:fs` exist in Node.js. Know which runtime owns an API before you use it.

> **Warning**
>
> A classic `<script>` tag runs in sloppy mode. There, assigning to a name you never declared creates a global property without any error. Use ES modules instead (`<script type="module">`, or `"type": "module"` in `package.json`). Modules always run in strict mode, where the same mistake throws a `ReferenceError`.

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
5. **ES2025:** iterator helpers, `Set` methods such as `.union()`, `RegExp.escape()`, `Promise.try()`, `Float16Array`, import attributes and JSON modules, regex modifiers and duplicate named groups.
6. **ES2026:** `Map.prototype.getOrInsert()` and `getOrInsertComputed()`, `Array.fromAsync()`, `Error.isError()`, `Math.sumPrecise()`, base64 and hex for `Uint8Array`, `Iterator.concat()`, source text access in `JSON.parse`.
7. **Finished, planned for ES2027:** `Temporal` dates and times, `using` for automatic cleanup, `Iterator.zip()`, iterator chunking, plus `includes` and `join` on iterators, `Atomics.pause()`.

> **Diagram:** `editions-timeline` — One edition every June: what the last five years added. ES2023 `toSorted()` → ES2024 `Object.groupBy()` → ES2025 iterator helpers, `Set` methods → ES2026 `Map` `getOrInsert()`, `Array.fromAsync()` (this course) → ES2027, finished and waiting: `Temporal`, `using`, `Iterator.zip()`.

> **Tip**
>
> The standard and the engines move at different speeds. Node.js 26.15.1 already runs `Temporal` and `using` from the ES2027 list, but it does not have `Math.sumPrecise()` from ES2026. Check the compatibility table on MDN, and test with `typeof` before you use something new.

### Questions

1. What is the difference between ECMAScript, V8, and Node.js?

#### 1. Spec, Engine and Runtime **Only one is a spec**

Sort the three names by what they are: a document, a program that runs code, and a program built around that program. **ECMAScript** is the written specification of the language. The TC39 committee maintains it. **V8** is an engine written in C++. It implements ECMAScript: it parses code, runs bytecode, compiles hot code and collects garbage. **Node.js** is a runtime. It embeds V8 and adds `libuv` (an event loop and a thread pool) and APIs such as `fs`, `http` and `process`. Those APIs are not part of ECMAScript.

> **Diagram:** `spec-engine-runtime-layers` — ECMAScript is the rulebook, V8 follows it, Node.js is built around V8. ECMAScript (a document: syntax, types, promises) → V8 implements it (parser, bytecode, JIT, garbage collector) → Node.js embeds V8 and adds libuv, `fs`, `http`, `process`.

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

In JavaScript, **values have types, variables do not**. A variable can hold a number now and a string later. Every value is one of two kinds. The **7 primitives** (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`) are immutable: you cannot change one, you can only make a new one. **Objects** (plain objects, arrays, functions, dates, maps, sets, regexes) are mutable: you can change them in place. Assigning or passing an object copies the **reference**, not the object, so two variables can lead to the same object.

> **Analogy** 🎬
>
> **Picture it — photocopies vs shared Google Docs**
>
> A primitive is like a printed sheet of paper that you hand to someone. If they scribble on their copy, yours stays clean. An object is like a link to a shared Google Doc. If they edit the document through their link, you see the change through yours.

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

> **Key idea**
>
> A primitive is copied when you assign it. An object is shared: assigning it copies only the reference.

#### When to Use It & How to Approach Problems with It

1. **Is it really a plain object?** `typeof` says `"object"` for `null` and arrays too. Check `val === null` and `Array.isArray(val)` first.
2. **A function changed your data?** Objects are passed as a copy of the reference. Mutation reaches the caller, reassignment does not. See [topic 7](#7-objects-and-references).
3. **No value on purpose?** Set `null`. Leave `undefined` to mean that nobody set it.
4. **Text that should be a number?** Convert it explicitly, so the reader can see it happen. Never use `new String`.

- **Strength — Simple mental model** Only 7 primitive types exist; everything else is an object.
- **Weakness — `typeof` has two sharp edges** `typeof null` returns `"object"`, and `typeof []` also returns `"object"`. Check `val === null` and `Array.isArray(val)` instead.

> **Warning**
>
> `undefined` means "not assigned yet". The engine uses it for a missing argument, a variable without a value and a property that does not exist. `null` means "empty on purpose": a value that you set yourself. To say "no value on purpose", use `null`, so readers can tell it apart from "nobody set this".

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

> **Diagram:** `number-conversion-inputs` — `Number()` turns empty text and `null` into 0, and broken text and `undefined` into `NaN`. `"42"` → `42`. `""` → `0`. `null` → `0`. `"4x"` → `NaN`. `undefined` → `NaN`.

> **Diagram:** `plus-joins-minus-converts` — With a string, `+` joins; every other operator converts to numbers. `"5" + 3` → `String(3)` → `"53"`. `"5" - 3` → `Number("5")` → `2`.

> **Interactive animation:** `plus-operator` — rendered by the page script in the HTML version.

### Questions

1. Check that `x` is a plain object, not `null` or an array

How do you reliably check if a value `x` is a plain non-null object (not `null` and not an array)?

#### 1. Rule Out Both Traps **typeof alone misleads**

`typeof` says `"object"` for three things: a real object, `null` and an array. So one check is not enough. Start with `typeof x === "object"`, then remove the two impostors: `x !== null` and `!Array.isArray(x)`. Test your function with `null` first, because that is the case people forget.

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

Declare variables with `const` and `let`. Both are **block-scoped**: they live only inside the nearest `{ ... }` (an `if`, a `for`, a function or a bare block). The old `var` keyword ignores blocks. A `var` belongs to the whole function around it, or to the global scope, and that caused many loop bugs. The engine registers every declaration when its scope starts. This is called **hoisting**. A `var` starts as `undefined`. A `let` or `const` has no value until its line runs, and reading it earlier throws. That stretch is the **Temporal Dead Zone (TDZ)**.

> **Analogy** 🎬
>
> **Picture it — a reserved restaurant table**
>
> With `var`, the host seats you at once in front of an empty plate (`undefined`), before the kitchen opens. With `let` and `const`, your table has a "Reserved" sign from the moment you enter the room (hoisted). If you sit down before your reservation time, you are thrown out with a `ReferenceError` (the TDZ).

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

> **Diagram:** `const-locks-binding` — `const` locks the arrow from the name to the object, not the object. `const user` → `{ name: "Ada" }`. `user.name = "Grace"` changes the object: allowed. `user = {}` moves the arrow: `TypeError`.

> **Key idea**
>
> A `let` or `const` lives from `{` to `}` of its block, and you can read it only after its line has run. `const` stops reassignment. It does not freeze the value.

#### When to Use It & How to Approach Problems with It

1. **Declaring a new name?** Start with `const`. Switch to `let` only when you have to reassign it, and avoid `var`.
2. **Timers in a loop all print the last number?** Look for `var`. `let` gives each iteration a fresh binding. More in [topic 19](#19-scope-chain-and-closures).
3. **`ReferenceError` although an outer variable has that name?** An inner `let` or `const` shadows it and is not initialised yet.
4. **Must an object stay unchanged?** `const` only stops reassignment. Use `Object.freeze()` or update by making a copy.

- **Strength — `const` by default reduces mental load** The reader knows that this name will never point at a different value.
- **Weakness — `const` does not mean immutable** You may still change a property of a `const` object or push into a `const` array. Use `Object.freeze()`, or update by making a copy, when the value itself must not change.

> **Warning**
>
> Reading a `let` or `const` variable above its declaration line throws `ReferenceError: Cannot access '...' before initialization`. This happens even if an outer scope has a variable with the same name. The inner name **shadows** (hides) the outer one for the whole block.

### Questions

1. Why do timers in a `var` loop print 3, 3, 3, but `let` prints 0, 1, 2?

Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print `3, 3, 3`, whereas changing `var` to `let` prints `0, 1, 2`?

#### 1. Fresh Binding per Iteration **One shared `i` or three**

Count how many variables named `i` exist. With `var` there is one `i` for the whole function, and all three callbacks read it. The timers fire after the loop has ended, when `i` is `3`. With `let`, each iteration gets its own new `i`, so each callback keeps the value of its own round: `0`, `1`, `2`.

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

Look for a `let` or `const` with the same name further down in the block. The inner `const price` belongs to the whole block, including the lines above it. From the start of the block, `price` means the inner variable, which has no value yet. So reading it throws, although an outer `price` exists.

```javascript
const price = 10;
{
  console.log(price);       // 10: no inner `price` in this block
}

try {
  console.log(price);       // the block's own `price`, still in the TDZ
  const price = 5;
} catch (err) {
  console.log(err.name);    // ReferenceError
}
```

3. What is the difference between `undefined`, "not defined" and the Temporal Dead Zone?

#### 1. Separate Value From Errors **One value, two errors**

Ask two questions: does the variable exist, and has it been given a value? That gives three cases. Note the edge case in the code: `typeof` on a name that does not exist returns `"undefined"` and does not throw.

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

JavaScript has two equality operators. **Strict equality (`===`)** compares type and value and converts nothing. **Loose equality (`==`)** first converts the two sides to a common type, and that conversion is called **coercion**. In a condition (`if`, `&&`, `||`), every value counts as truthy or falsy. Only **8 values are falsy**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`. Everything else is truthy, including `[]`, `{}` and `"0"`.

> **Analogy** 🎬
>
> **Picture it — a strict customs officer vs a helpful translator**
>
> `===` is a strict customs officer. If your passport says `"5"` (a string) and the list says `5` (a number), you do not match. `==` is a translator who tries too hard. He converts both sides until they look alike, which is how `"" == 0` and `[] == ![]` end up `true`.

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

> **Key idea**
>
> `===` never converts. `??` and `?.` react only to `null` and `undefined`, so a real `0`, `""` or `false` survives.

#### When to Use It & How to Approach Problems with It

1. **Comparing two values?** Use `===`. The one common exception is `x == null`, which matches both `null` and `undefined`.
2. **Setting a default?** If `0` or `""` is a valid value, use `??`, not `||`.
3. **Reading a deep property that may be missing?** Use `?.` and add `??` for the fallback.
4. **A condition behaves strangely?** Check the falsy list. `[]`, `{}` and `"0"` are all truthy. To test for `NaN`, use `Number.isNaN(x)`.

- **Strength — `??` and `?.` replace long safety checks** You can read a deep property and give it a default in one line, and a real `0`, `false` or `""` is kept.
- **Weakness — `||` breaks on `0` and `""`** `count || 10` turns a real `0` into `10` without any error. Use `??` for defaults.

> **Warning**
>
> `NaN === NaN` is `false`. `NaN` is the only value in JavaScript that is not equal to itself. Test for it with `Number.isNaN(x)`. Do not use the global `isNaN(x)`: it first converts `"hello"` to `NaN` and then returns `true`.

#### Logical assignment

`??=`, `||=` and `&&=` assign only when the left side asks for it. `??=` is the one you will use most: fill in a value only if it is missing.

```javascript
const options = { retries: 0, name: "" };
options.retries ??= 3;       // 0 is a real value, keep it
options.timeout ??= 5000;    // missing, so set it
options.name ||= "guest";    // empty text counts as missing here
console.log(options);        // { retries: 0, name: 'guest', timeout: 5000 }
```

> **Diagram:** `logical-assign-options` — `??=` fills only what is missing; `||=` also replaces an empty value. `retries: 0` with `??= 3` → stays `0`. `timeout` missing with `??= 5000` → `5000`. `name: ""` with `||= "guest"` → `"guest"`.

> **Warning**
>
> `a?.b.c` protects only against `a` being missing. If `a` exists but `a.b` does not, it still throws. Write `a?.b?.c` when either one can be missing. Do not add `?.` everywhere: it hides the bug when a value should always be there.

> **Diagram:** `optional-chain-stops-early` — `?.` stops the chain at a missing value; a plain dot throws there. `cfg = { retry: { count: 0 } }`. `cfg.timeout.ms` → `undefined.ms` → `TypeError`. `cfg.timeout?.ms` → stops → `undefined`. `cfg?.timeout.ms` → `?.` guards only `cfg` → `TypeError`.

### Questions

1. When is `x == null` actually idiomatic in JavaScript, and why?

#### 1. Loose Check for Nullish **Covers null and undefined**

Use it when "missing" can arrive as `null` or as `undefined` and you want to catch both. The spec says that `null` and `undefined` are loosely equal to each other and to nothing else. So `x == null` means the same as `x === null || x === undefined`, and it stays `false` for `0` and `""`. For every other comparison, use `===`.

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

A string is an immutable sequence of UTF-16 code units (16-bit numbers; most characters take one, some take two). A **template literal** is a string in backticks (`` `...` ``). It can span several lines and insert values with `${expression}`. JavaScript has one `number` type for whole numbers and decimals: a 64-bit IEEE 754 float. It holds whole numbers exactly up to `9,007,199,254,740,991`. Above that, use `BigInt` (`123n`), for example for 64-bit database IDs or cryptography.

> **Analogy** 🎬
>
> **Picture it — a fixed-width calculator display**
>
> In base 10, `1 / 3` becomes `0.3333333` and never ends. In base 2, `0.1` and `0.2` never end in the same way. A 64-bit float rounds each to the nearest value it can store, so `0.1 + 0.2` lands on `0.30000000000000004`. This is binary arithmetic, not a JavaScript quirk. Python, Java, C and Go give the same result.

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

> **Diagram:** `safe-integer-limit` — Above 2^53 − 1 a `number` skips whole numbers; a `BigInt` does not. `9007199254740991 + 2` → `…993` cannot be stored → rounds to `9007199254740992`. `9007199254740991n + 2n` → `9007199254740993n`, exact.

> **Key idea**
>
> A `number` is a binary float. It is exact for whole numbers up to 2^53 − 1 and only close for most decimals. A string never changes: every method returns a new one.

#### When to Use It & How to Approach Problems with It

1. **Handling money?** Store integer cents and format only when you display it. Floats drift.
2. **Parsing user input?** Prefer `Number(str)`, which rejects trailing garbage. With `parseInt`, pass radix `10`.
3. **An ID or value larger than `Number.MAX_SAFE_INTEGER`?** Use `BigInt`, and convert explicitly before you mix it with `number`.
4. **Counting characters for a user?** `.length` counts UTF-16 units, so an emoji can count as 2. Count code points or graphemes.

- **Strength — String methods never change the original** `.trim()`, `.slice()`, `.includes()`, `.startsWith()`, `.replaceAll()` and `.split()` all return a new value.
- **Weakness — Money in floats loses pennies** A price such as `19.99` stored as a float drifts when you add and multiply. Store money as integer cents (`1999`) and format only when you display it.

> **Warning**
>
> Never mix `BigInt` and `number` in one calculation. `1n + 1` throws `TypeError: Cannot mix BigInt and other types, use explicit conversions`. Convert one side first with `Number(x)` or `BigInt(x)`.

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

Decide whether the whole text must be a number. `parseInt("42px", 10)` reads the leading digits and ignores the rest (`"px"`) without any error. `Number("42px")` returns `NaN`, so it is the safer check for user input. The radix `10` matters for text that starts with `"0x"`: without it, `parseInt("0x1f")` reads hex and returns `31`. Watch one edge case: `Number("")` is `0`, so check for empty input first.

```javascript
console.log(parseInt("42px", 10));  // 42
console.log(Number("42px"));        // NaN
console.log(Number("  42  "));      // 42
```

2. Why does `"👍".length` return 2, and how do you count characters correctly?

#### 1. Count Code Points or Graphemes **UTF-16 units mislead**

`.length` counts UTF-16 units, and characters outside the basic range need two. Spreading a string walks over whole code points. Some emoji are several code points joined together, so `Intl.Segmenter` is the right tool when you must count what the user sees.

> **Diagram:** `utf16-units-thumbs-up` — One thumbs-up emoji is 1 code point but 2 UTF-16 units, and `.length` counts units. Thumbs up `U+1F44D` → units `D83D` + `DC4D` → `.length` → `2`; spread → `1`. Family emoji: 8 units, 5 code points, 1 grapheme.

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

JavaScript has the usual `if` / `else`, `switch`, `while` and `for` statements. It also has **`for...of`**, which walks over the values of any **iterable**: something you can loop over, such as an array, a string, a `Map` or a `Set`. Unlike `forEach`, a `for...of` loop supports `break`, `continue` and `await`.

> **Analogy** 🎬
>
> **Picture it — reading a playlist vs reading track numbers**
>
> `for...of` hands you each song itself (`"Track A"`, `"Track B"`). `for...in` hands you every label stuck on the album cover, as strings (`"0"`, `"1"`), and that includes labels inherited from the prototype. That is why you skip `for...in` for arrays.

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

> **Key idea**
>
> `for...of` gives you values and can stop early. `for...in` gives you keys as strings. A `switch` compares with `===` and runs on into the next `case` until it meets a `break`.

#### When to Use It & How to Approach Problems with It

1. **Making a new array?** Use `map` or `filter`. Need to stop early or `await`? Use `for...of`.
2. **About to write `for...in` on an array?** Do not. It gives string keys, inherited ones too. Use `for...of` or `.entries()`.
3. **A long `switch` that only maps a value to another?** Replace it with a lookup object and guard it with `Object.hasOwn`.
4. **A `case` needs its own variable?** Wrap that case in braces, because all cases share one block scope.

- **Strength — `for...of` works on every iterable** Arrays, strings, `Set`, `Map`, `NodeList`, and generators all share the same loop syntax.
- **Weakness — A missing `break` in `switch` causes fall-through** The code runs on into the next `case` without any error. End each case with `break` or `return`.

> **Diagram:** `switch-fall-through` — Without `break`, a `switch` runs on into the next `case`. `status = "paid"` → `case "new"` skipped → `case "paid"` matches → `pack()` → no `break` → `case "shipped"` runs too → `ship()` → `break` → out.

> **Warning**
>
> Never use `for...in` on an array. It gives the indexes as strings (`"0"`, `"1"`). It also visits inherited enumerable properties and any extra property someone added to the array. Use `for...of` or `.entries()` instead.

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

> **Diagram:** `label-break-two-loops` — A plain `break` leaves one loop; `break search` leaves both. `grid = [[1, 2], [3, 4]]`, stop at `2`. Plain `break` → checks `1`, leaves row 0, still checks `3` and `4`. `break search` → checks `1`, leaves both loops, row 1 is never visited.

### Questions

1. Why can't you exit an `Array.prototype.forEach()` loop early with `break` or `return`?

#### 1. Switch to for...of **Return acts like continue**

`forEach` calls your callback once for every element. `break` inside a callback is a syntax error, because the callback is a function and not a loop body. `return` ends only that one call, so it acts like `continue`. When you need to stop early, use `for...of`, `.some()`, `.every()` or `.find()`.

```javascript
const firstEven = [1, 3, 4, 6].find((n) => n % 2 === 0);
console.log(firstEven);   // 4
```

> **Interactive animation:** `q-6-leave-loop-early`

2. Rewrite a long `switch` that only maps one value to another.

#### 1. Object Lookup Table **Guard with `Object.hasOwn`**

When every `case` only returns a fixed value, the `switch` is a table in disguise. Put the pairs into an object and read the answer by key. Check with `Object.hasOwn` so that a key like `"constructor"` from the user does not find something on the prototype.

```javascript
const MESSAGES = { 404: "Not found", 500: "Server error" };
const describe = (code) =>
  Object.hasOwn(MESSAGES, code) ? MESSAGES[code] : "Unknown";

console.log(describe(404), "/", describe(418), "/", describe("constructor"));
// Not found / Unknown / Unknown
```

3. Why do two different `case` blocks complain that a variable "has already been declared"?

#### 1. Brace Each Case **One shared block scope**

Look at the braces: a `switch` has only one pair, around all its cases. So all cases share **one** block, and two `const side` lines clash with `SyntaxError: Identifier 'side' has already been declared`. Give each case its own braces, and each `side` gets its own scope.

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

The three things every JavaScript program is built from: objects, arrays and functions. It also covers taking values apart with destructuring and handling errors.

<a id="7-objects-and-references"></a>

## 7. Objects & References

### Theory

- **Lookup** `O(1)` on average <!-- great -->
- **Equality** Compared by reference, not value <!-- ok -->
- **Keys** Strings or Symbols <!-- good -->
- **Iteration** `Object.keys / values / entries` <!-- great -->

An **object** is a set of key-value pairs, such as `{ title: "Dune", price: 12 }`. A key is a string or a Symbol. A value can be anything, including another object or a function.

A variable does not hold the object itself. It holds a **reference**: a pointer to the place in memory where the object lives. `const b = a` copies that pointer, not the object. Both names now lead to the same object.

> **Analogy** 🎬
>
> **Picture it — two house keys to the same apartment**
>
> `const b = a` cuts a second key to the same apartment. If `b` paints the living room wall, `a` walks in and sees the new colour. `a === b` asks whether both keys open the same apartment. It does not ask whether two apartments have the same furniture.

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
3. **Keys are objects?** A plain object turns them into strings and they collide. Use a `Map` ([topic 27](#27-map-set-weak-collections)).
4. **Changing every value of an object?** Go through `Object.entries`, use array methods, then build the object again.

- **Strength — Zero-ceremony structured data** You write `{ key: value }` and have an object. No class is needed, and the shape matches JSON.
- **Weakness — Accidental shared mutation** A function that receives your object can change it, and you see the change. Copy the object first if that must not happen.

> **Key idea**
>
> A variable holds a reference to an object, never the object. Assigning, passing to a function and `===` all work on the reference.

> **Warning**
>
> `obj.key` always reads the property named `"key"`. It never reads the variable `key`. Use dot notation (`obj.name`) for a fixed name. Use brackets (`obj[dynamicKey]`) when the key is in a variable or contains a space or a hyphen.

#### In which order do keys come out?

The order is defined, and it is not always the order you wrote:

1. Keys that are whole numbers from `0` upwards, such as `"2"` and `"10"`, come first, from small to large. `"-1"`, `"1.5"` and `"01"` do not count as numbers here.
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

It is `false`. Each `{ a: 1 }` creates a new object, and `===` only asks "is this the same object?". To compare by value, check that both have the same number of keys and that every key holds the same value. The helper below compares one level. For nested objects use a deep comparison, such as `isDeepStrictEqual` from `node:util` or `lodash.isEqual`.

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

An object has no `map` or `filter`, but an array has. `Object.entries` turns an object into an array of `[key, value]` pairs, and `Object.fromEntries` turns such pairs back into an object. Picture three steps: object, pairs, object. Note that the number ids `7` and `9` come out as the string keys `'7'` and `'9'`.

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

An object key is always a string or a Symbol. So JavaScript first turns the key object into text, and every plain object becomes `"[object Object]"`. Both objects land on that one key, and the second value replaces the first. When keys are objects, use a `Map`. It keeps the object itself as the key.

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

Array methods replace most hand-written `for` loops. You say what you want, and the method does the looping. `.map()`, `.filter()`, `.find()`, `.some()`, `.every()`, `.flatMap()` and `.reduce()` leave the original array as it is and return a new value.

ES2023 added four methods that **copy instead of change**: `.toSorted()`, `.toReversed()`, `.toSpliced()` and `.with(i, v)`. Use them in place of `.sort()`, `.reverse()` and `.splice()`, which change the array you call them on.

> **Analogy** 🎬
>
> **Picture it — a factory conveyor belt**
>
> `.filter()` takes the faulty parts off the belt. `.map()` paints every part that is left. `.reduce()` packs all finished parts into one crate. The bin of raw parts (your original array) stays as it was.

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
2. **Sorting numbers?** Pass `(a, b) => a - b`. Use `toSorted` when the original must stay as it is. See also [topic 25](#25-copying-and-immutability).
3. **Unsure whether a method changes the array?** `push`, `splice`, `sort` and `reverse` do. `map`, `filter` and `slice` return something new.
4. **Passing a built-in to `map`?** It also receives the index. Wrap it, or `parseInt` reads the index as the radix.

- **Strength — Readable data pipelines** `.filter().map()` says *what* you want. A loop with an index says *how* to get it.
- **Weakness — Chaining allocates intermediate arrays** Every step of a chain builds a new array. For millions of items in code that runs very often, one `for...of` loop or one `.reduce()` avoids the extra arrays.

> **Key idea**
>
> For every array method, know two things: does it change the array, and what does it return? `map`, `filter` and `reduce` never change the array they are called on.

> **Warning**
>
> `[10, 2, 30].sort()` gives `[10, 2, 30]`. Without a comparator, `sort` turns the items into **strings** and compares them as text. It also changes the original array. For numbers, pass `(a, b) => a - b`, and prefer `.toSorted((a, b) => a - b)`.

#### Changes the array, or returns a new one?

1. **Change the array in place:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`.
2. **Return something new:** `map`, `filter`, `slice`, `concat`, `flat`, `flatMap`, `toSorted`, `toReversed`, `toSpliced`, `with`.
3. **Return one answer:** `find`, `findLast`, `indexOf`, `includes`, `some`, `every`, `reduce`, `at`.

Adding or removing at the **end** (`push`, `pop`) is fast. Doing it at the front (`shift`, `unshift`) gives every other item a new index, which is `O(n)`: the work grows with the length of the array.

> **Diagram:** `array-end-vs-front` — `push` adds at the end and moves nothing; `unshift` adds at the front and moves every item. `[10, 2, 30]`: `push(4)` → `4` lands at index 3, the others stay. `unshift(4)` → `4` takes index 0, and `10`, `2`, `30` each move one place to the right.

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

Without a comparator function, `sort` and `toSorted` turn every item into a string and compare the strings character by character (by UTF-16 code unit). `"10"` comes before `"2"` because `"1"` comes before `"2"`. Pass `(a, b) => a - b` to compare as numbers. A negative result means `a` goes first.

```javascript
console.log([10, 2, 30, 4].toSorted());                  // [ 10, 2, 30, 4 ]
console.log([10, 2, 30, 4].toSorted((a, b) => a - b));   // [ 2, 4, 10, 30 ]
```

2. Split an array into chunks of a given size.

#### 1. Step and Slice **No special last case**

Picture a window of `size` items that jumps along the array. Move the start index forward by `size`, and take `slice(i, i + size)` each time. `slice` stops at the end of the array by itself. So the last chunk may be shorter, and you need no special case for it.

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

`map` calls its function with **three** arguments: the item, the index and the array. `parseInt` reads its second argument as the **radix**, the number base (2 for binary, 10 for decimal). So the calls are `parseInt("1", 0)`, `parseInt("2", 1)` and `parseInt("3", 2)`. Radix `0` means "work it out" and gives `1`. Radix `1` is not allowed, and `3` is not a binary digit, so both give `NaN`. Wrap the call as `(s) => parseInt(s, 10)`, or use `Number`.

```javascript
console.log(["1", "2", "3"].map(parseInt));   // [ 1, NaN, NaN ]
console.log(["1", "2", "3"].map(Number));     // [ 1, 2, 3 ]
```

4. Remove duplicate objects by id.

#### 1. Map From Id to Item **Last duplicate wins**

A `Set` does not help here. Two objects with the same content are still two different objects, so the `Set` keeps both. Build a `Map` from id to item instead. A `Map` holds each key once, so a later item with the same id replaces the earlier one and keeps its position.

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

In JavaScript a function is a **value**, like a number or a string. You can store it in a variable, pass it to another function (a **callback**) and return it from a function. You will write two forms every day:

1. A **function declaration**: `function add(a, b) { return a + b; }`. It is **hoisted**: the engine sets it up before the code runs, so you can call it above its line.
2. An **arrow function**: `const add = (a, b) => a + b`. It is shorter, you cannot call it above its line, and it has no `this` of its own. It uses the `this` of the code around it.

> **Analogy** 🎬
>
> **Picture it — a recipe card you can hand to another chef**
>
> A function is a recipe card. You can cook from it yourself. You can also hand the card to `.map(double)` or `setTimeout(notify, 1000)` and let them decide when to cook.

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

- **Strength — Arrow functions eliminate `this` bugs in callbacks** An arrow passed to `.map()` or `setTimeout()` keeps the `this` of the method around it. You need no `bind` and no `const self = this`.
- **Weakness — Arrow functions cannot be constructors** `new` on an arrow function throws a `TypeError`. An arrow also has no `arguments` object. Use `...args` instead.

> **Key idea**
>
> A function is a value. `notify` is the function itself, and `notify()` runs it. Pass `notify` when someone else should call it later.

> **Warning**
>
> To return an object from an arrow, wrap it in parentheses: `() => ({ id: 1 })`. In `() => { id: 1 }` the braces are the function body and `id:` is a label. The function returns `undefined`, with no error.

> **Diagram:** `fn-arrow-object-parens` — After `=>`, braces mean a function body; add parentheses to return an object. `() => { id: 1 }` → braces = body, `id:` = label → returns `undefined`. `() => ({ id: 1 })` → parentheses = expression → returns `{ id: 1 }`.

#### Functions that take or return functions

A function that takes another function, or returns one, is called a **higher-order function**. `map` is one: the looping is written once, and you pass in what to do with each item. Below, `multiplyBy(2)` returns a new function that remembers `factor = 2`.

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

Look at how the function is created. A function declaration (`function f() {}`) is hoisted with its body, so it works from the first line of its scope. An arrow function or function expression stored in a `const` is an ordinary variable. Until its line has run, the variable is in the **Temporal Dead Zone**: it exists but cannot be used, and a call throws a `ReferenceError`.

```javascript
console.log(declared());   // works before its line
function declared() { return "works before its line"; }

// expr();                 // ReferenceError: Cannot access 'expr' before initialization
const expr = () => "only after assignment";
console.log(expr());       // only after assignment
```

2. Is a default parameter created once or on every call?

#### 1. Evaluate on Each Call **No shared default list**

On every call that needs it. Picture the default as a line of code that runs at the start of the call when the argument is missing or `undefined`. Each call of `add` gets a fresh `[]`. That is different from Python, where a default list is shared between calls. A default can also use the parameters before it, as `h = w` does. Watch out for `null`: it is a real value and does not trigger the default.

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

Ask one question: does the function need its own `this`, `new` or `yield`? An arrow has none of them. In these four places, write `function` or a method instead:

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

**Destructuring** takes values out of an array or an object and puts them into variables, in one line. `const { title, price } = book` reads two properties. You can rename a variable and give it a default in the same line.

The three dots `...` do two opposite jobs. It depends on where they stand:

1. **Rest** collects. On the left of `=`, or in a parameter list, `...rest` gathers the remaining items into one array or object.
2. **Spread** expands. In a call, an array literal or an object literal, `...items` lays the items out one by one.

> **Analogy** 🎬
>
> **Picture it — unpacking vs repacking a suitcase**
>
> Destructuring is reaching into a suitcase and taking out only `{ passport, charger }`. Spread (`{ ...defaults, ...overrides }`) is emptying two suitcases onto the bed and packing one new suitcase from both.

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
3. **Copying with `...`?** It copies one level only. Copy each level on the path you change, or see [topic 25](#25-copying-and-immutability).
4. **The value may be `null`?** A default applies only to `undefined`. Add `?? {}` before you destructure.

- **Strength — Self-documenting function options** `function connect({ host = "localhost", port = 5432 } = {})` names every option at the call: `connect({ port: 6000 })`. Compare that with `connect("localhost", 6000, true)`.
- **Weakness — Spread is always shallow** `{ ...original }` copies the top level only. A nested object inside is still shared by the original and the copy. For a copy of every level, use `structuredClone(original)`.

> **Diagram:** `spread-copies-one-level` — Spread copies the top level; the nested object is still shared. `order = { id: 7, book: { title: "Dune" } }` → `copy = { ...order }` → `copy.id` is its own value, but `copy.book` and `order.book` point to one object, so `copy.book.title = "Emma"` changes both.

> **Key idea**
>
> Object destructuring matches by **name**, array destructuring matches by **position**. A default is used only when the value is `undefined`.

> **Warning**
>
> Destructuring `null` or `undefined` throws a `TypeError`, for example `Cannot destructure property 'id' of 'null' as it is null.` Give a fallback object (`const { id } = user ?? {}`) or a default parameter (`= {}`).

### Questions

1. Swap two variables and omit `password` without mutating

How can you swap two variables `a` and `b` without a temporary variable, and how do you omit a property `password` from an object without mutating it?

#### 1. Destructure and Collect Rest **No temporary variable**

For the swap, build an array of the two values and destructure it straight back: `[a, b] = [b, a]`. The right side is built first, so nothing is lost. To leave out a property, destructure it by name and collect everything else with rest: `{ password, ...safeUser }`. `safeUser` is a new object and `user` is unchanged. The copy is one level deep, so nested objects are still shared.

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

Picture the object as a tree and mark the path from the root to the value you change: `state`, `user`, `address`. Make a new object for each level on that path with spread, and set the new value at the end. Everything off the path is not copied. It stays the **same** object in both versions. That is why libraries like React can find a change with a quick `===` check.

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

No. A default is used only when the value is `undefined`, which includes a missing key. `null` is a real value, so it gets past the default. Many APIs send `null` for an empty field. When the data comes from outside, follow up with `??`, which covers both `null` and `undefined`.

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

When something goes wrong while the code runs, JavaScript **throws** an error. The current function stops at once. So does the function that called it, and the one before that, until a `catch` block takes the error. If no `catch` takes it, the program ends (Node.js) or the error is logged in the console (browser).

1. **Throw `Error` objects.** Use `new Error("...")`, a built-in kind such as `TypeError` or `RangeError`, or your own class. Only an `Error` carries `.name`, `.message` and `.stack`, the list of calls that led to the error.
2. **Keep the original error.** When you catch a low-level error and throw a clearer one, attach the first: `new Error("Failed to load profile", { cause: err })`.

> **Analogy** 🎬
>
> **Picture it — a fire alarm climbing floors**
>
> `throw` pulls the fire alarm. Work stops on this floor, and the alarm passes from caller to caller until a `catch` block answers it. `finally` is the caretaker who locks up at the end of the day, whether there was a fire or not.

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

> **Diagram:** `error-try-catch-finally-paths` — `finally` runs on both paths: after a clean `try` and after a `catch`. No error: `try` finishes → `catch` is skipped → `finally`. Error: `JSON.parse("{bad")` throws a `SyntaxError` → the rest of `try` is skipped → `catch (err)` → `finally` prints `cleanup ran`.

#### When to Use It & How to Approach Problems with It

1. **Adding context to a failure?** Throw a new `Error` with `{ cause: err }`, so the original error stays attached.
2. **`try` / `catch` does not catch it?** Check whether the code runs later, as in `setTimeout`. Put the `try` inside that callback. Async code: [topic 36](#36-async-await-internals).
3. **Cleanup that must always happen?** Put it in `finally`, and never `return` from there, or the error is lost.
4. **Tempted to write an empty `catch`?** Do it only for one failure you expect and mean to ignore.

- **Strength — `Error.cause` makes production debugging easier** Callers get a clear message, such as "Failed to load profile". The network or database error that started it is still attached as `.cause`.
- **Weakness — `try/catch` only catches synchronous errors (and `await`ed promises)** It catches what happens while the `try` block runs, plus promises you `await` inside it. It does *not* catch an error thrown later in a `setTimeout` callback.

> **Key idea**
>
> A thrown error travels from caller to caller until the first `catch`. Catch it at the place that can do something useful about it, and let it pass everywhere else.

> **Warning**
>
> An empty `catch {}` hides the error, and you lose the only hint of what went wrong. Write one only for a single failure you expect and mean to ignore, such as testing whether `localStorage` is available.

#### Your own error classes

Write your own error class when callers must react **differently** to different failures: a `404` shows "not found", a dropped connection is tried again. Check the kind with `instanceof` or a fixed `code` property. Never compare the message text, because messages change.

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

> **Diagram:** `error-class-instanceof-check` — In `catch`, handle the errors you know and throw the rest again. `load(404)` throws `HttpError` → `err instanceof HttpError`? yes → handle it: `HttpError 404`. Any other error, such as a `TypeError` from a bug → no → `throw err` passes it on.

> **Tip**
>
> `catch` receives **anything** that was thrown, even a string. To test whether an unknown value is a real error, use `Error.isError(value)` (ES2026). It also says `true` for an error that comes from another iframe, where `instanceof Error` says `false`.

### Questions

1. What happens if `finally` returns while `try` has thrown an error?

What happens if a `finally` block executes a `return` statement while an error was thrown in `try`?

#### 1. Keep Return Out of Finally **Error silently lost**

`finally` runs last, so what it does wins. A `return` inside `finally` replaces the value that `try` or `catch` wanted to return. It also throws away an error that was on its way to the caller, with no message at all. Below, the caller gets `"swallowed!"` and never hears about `boom`. Keep `finally` for cleanup only: no `return`, `break` or `continue` in it.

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

Ask when the failing code runs. `setTimeout` only stores the callback and returns at once. The `try` block then finishes without an error. Ten milliseconds later the callback runs on its own, and no `try` is around it any more. Put the `try` inside the callback. Or turn the timer into a promise and `await` it inside the `try`, as below: then the `try` block is still waiting when the error comes.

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

The skills that turn syntax into a working page: waiting for slow work with promises, splitting code into modules, changing the page through the DOM, and loading data with `fetch`.

<a id="12-promises-and-async-basics"></a>

## 12. Promises & `async` / `await` Basics

### Theory

- **States** `pending` → `fulfilled` or `rejected` (once) <!-- great -->
- **Everyday syntax** `async function` + `await` <!-- great -->
- **Parallelism** `await Promise.all([p1, p2])` <!-- great -->
- **Error handling** `try / catch` around `await` <!-- good -->

Some work takes time: a network request, a timer, reading a file. JavaScript does not stop and wait for it. It hands you a **Promise**: an object that stands for a result that is not there yet.

1. **Three states.** A promise starts `pending`. Later it becomes `fulfilled` with a value or `rejected` with an error.
2. **It settles once.** After that, its state and its value never change.
3. **`async` and `await` are syntax for promises.** An `async` function always returns a promise. `await` pauses only that function until the promise settles. The rest of the program keeps running.

> **Diagram:** `promise-three-states` — A promise starts pending and settles once: fulfilled with a value or rejected with an error. `fetch("/books")` → `pending` → the answer arrives → `fulfilled`, and `await` gives you the value. Or the network is down → `rejected`, and `await` throws the error into your `catch`.

> **Analogy** 🎬
>
> **Picture it — a restaurant pager buzzer**
>
> You order food, and the cashier hands you a pager (a promise). You do not stand at the counter and block the queue. You sit down and talk while the kitchen cooks. Then the pager buzzes: your food is ready (`fulfilled`), or they have run out of salmon (`rejected`).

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
2. **Two tasks that do not depend on each other?** Start both first, then await them with `Promise.all`. See [topic 37](#37-concurrency-and-cancellation).
3. **You got a `Promise` instead of a value?** Look for a missing `await`. Without it, a rejection also skips your `catch`.
4. **Retrying a failed call?** Loop, keep the last error, and retry only errors that are temporary.

- **Strength — Reads top-to-bottom like synchronous code** With `async`/`await` you write the steps one under the other, without nested `.then()` calls, and you catch errors with ordinary `try`/`catch`.
- **Weakness — Accidental waterfalls** Two `await` lines in a row run one after the other. For two requests that do not depend on each other, that doubles the waiting time. Start both, then wait with `Promise.all()`.

> **Key idea**
>
> A promise settles once and keeps its result. `await` pauses only the `async` function it is in, never the whole program.

> **Warning**
>
> If you forget `await`, you hold a `Promise { <pending> }` object, not the value. A rejection then happens after your `try` block has finished, so your `catch` does not see it.

#### From callbacks to `await`

Here are the same steps in the two styles you will meet. In a **promise chain**, each `.then()` gets the result of the step before, and one `.catch()` at the end takes an error from any step. With **`await`**, each result is an ordinary variable, and `try` / `catch` takes the errors. Both do the same work.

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

> **Diagram:** `promise-chain-vs-await` — A `.then()` chain and `await` do the same work: each step waits for the one before. Chain: `getUser(1)` → `.then(getPosts)` → `.then(log)`, with `.catch` for an error from any step. `await`: `user = await getUser(1)` → `posts = await getPosts(user)` → log, with `try` / `catch` around it.

### Questions

1. Why are two `await` calls in a row slower than `Promise.all`?

Why is `const a = await fetchA(); const b = await fetchB();` slower than `const [a, b] = await Promise.all([fetchA(), fetchB()]);`?

#### 1. Start Requests Together **max, not sum**

Ask when each request **starts**. In the first version, `fetchB()` is not called until `fetchA()` has finished. The total is `time(A) + time(B)`. In the second version, both calls run before any waiting begins, so both requests are on their way at the same time. The total is the time of the slower one: `max(time(A), time(B))`. Use this only when B does not need the result of A.

2. Show the difference between waiting one by one and waiting together.

#### 1. Create First, Await Later **Starts on creation**

The work starts when you **call** the function and get the promise, not when you `await` it. So call both first, then wait for both. Picture two bars on a timeline: one after the other they take about 100 ms, side by side about 50 ms. The test checks limits, not exact times, because timers are never exact.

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

Use a loop with a counter. On success, `return` leaves the loop. On failure, keep the error and go round again. After the last try, throw the last error, so the caller sees why it failed. In real code, wait longer after each failure. Here the wait doubles each time: `delayMs`, then twice that, then four times. Retry only errors that can go away, such as a timeout. A `400 Bad Request` will fail every time.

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
- **Node.js** `.mjs` file, or `"type": "module"` in `package.json` <!-- good -->

**ES modules** (ESM) let you split a program into files. Each file is a module, and each module says what it needs (`import`) and what it shares (`export`).

1. **Private unless exported.** A variable at the top of a module can be used only in that file, until you `export` it.
2. **Named exports:** as many as you like, for example `export function area() {}`. The importer must use the same name.
3. **Default export:** at most one per file, for example `export default class Client {}`. The importer picks the name.

> **Analogy** 🎬
>
> **Picture it — a clean workshop with labelled drawers**
>
> Before modules, every `<script>` put its tools on one shared workbench, and two files with the same name for a tool overwrote each other. With ES modules, every file is its own locked toolbox. You take out only the tools you `import`.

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
3. **"Cannot use import statement outside a module"?** The file was loaded as an old-style script. Declare it a module: `type="module"` on the `<script>` tag, or `"type": "module"` or `.mjs` in Node.js.
4. **An import is not found in the browser or in Node.js ESM?** Write the full relative path, including `.js`.

- **Strength — Static structure enables tree-shaking** `import` and `export` stand at the top level of a file, so a tool can list them without running the code. A **bundler** (a tool that joins your modules into a few files for the browser) can then leave out exports that nobody imports. This is called tree-shaking.
- **Weakness — File extensions matter in native ESM** Browsers and Node.js need the full relative path with its extension: `import "./math.js"`. Many bundlers let you leave `.js` out, so code that works in a bundler can fail when run directly.

> **Key idea**
>
> A module shares only what it exports, and it runs once. Every file that imports it gets the same instance.

> **Warning**
>
> A default export has no fixed name, so one file imports it as `double` and another as `twice`, and a search finds only half of the uses. Prefer **named exports** in most files. The name is the same everywhere, the editor can add the import for you, and renaming is safe.

#### More ways to import and export

You can rename an import with `as`, or take all exports as one object with `* as`. An `index.js` that exports again what other files export is called a **barrel**: callers import everything from one path. The snippet shows two files in one listing, so it is not meant to run as it is.

> **Diagram:** `module-index-reexport` — An `index.js` passes exports on, so callers need one import path. `math.js` exports `area`, `PI` and a default → `index.js` re-exports them as `area`, `PI`, `double` → `app.js` writes one line: `import { area, PI, double } from "./index.js"`.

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

Look for the braces. `import { foo }` takes the **named export** that is called exactly `foo` in the other file. A wrong name is a `SyntaxError` before any code runs. You can rename it on your side with `as`. `import foo` without braces takes the **default export**, and the name is yours to choose: `import anything from "./mod.js"` gets the same value.

2. Two files import the same module. Does its code run twice?

#### 1. Single Shared Module Instance **Runs once**

No. The first `import` loads the module and runs its code. Every later `import` of the same file gets the module that is already there, with the same variables. That makes a module a good home for one shared object, such as a database pool. The other side: state kept in a module is shared too, so one test can change what the next test sees.

> **Interactive animation:** `q-13-runs-once`

3. Fix "Cannot use import statement outside a module"

You see `SyntaxError: Cannot use import statement outside a module`. What is wrong?

#### 1. Declare the File a Module **Loaded as classic script**

The file was loaded as a classic script, and `import` is allowed only in a module. So find out who decided it was a script. In the browser, add `type="module"` to the `<script>` tag. In Node.js, a `.cjs` file, or a `.js` file under a `package.json` with `"type": "commonjs"`, is always CommonJS (the older module system with `require`). Name the file `.mjs`, or set `"type": "module"` in `package.json`. Node.js 26 detects `import` by itself in a `.js` file when no `type` is set, but its documentation asks you to state the type.

<a id="14-dom-and-events-basics"></a>

## 14. The Browser — DOM & Events Basics

### Theory

- **Querying** `document.querySelector(css)` <!-- great -->
- **Safe text** `el.textContent = ...` (prevents XSS) <!-- great -->
- **Listening** `el.addEventListener("click", fn)` <!-- great -->
- **Propagation** Capture ↓ → Target → Bubble ↑ <!-- good -->

When a browser reads HTML, it builds a tree of objects from it: one object for every element. This tree is the **DOM** (Document Object Model). Change an object, and the page changes.

1. **Find** elements with a CSS selector: `querySelector` gives the first match, `querySelectorAll` gives all.
2. **Change** them with `.textContent` (the text) and `.classList` (the CSS classes).
3. **React** to the user with `addEventListener("click", fn)`.
4. **Most events bubble.** A click on an `<li>` is also reported to its `<ul>`, then to each element above it, up to `document` and `window`.

Bubbling makes **event delegation** possible: one listener on the list serves a hundred rows.

> **Analogy** 🎬
>
> **Picture it — a live family tree with a receptionist**
>
> A click on a `<button>` inside an `<li>` inside a `<ul>` sends a note up the family tree, from child to parent. You do not hire a receptionist for every `<li>`. You put one on the `<ul>`. She reads `event.target.closest("li")` to see which row the note came from.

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
2. **Many rows, or rows added later?** Put one listener on the parent and find the row with `event.target.closest`. Speed tips: [topic 42](#42-dom-and-fetch-in-depth).
3. **`querySelector` returns `null`?** Check that the script runs after the page is parsed, for example with `defer`.
4. **Form reloads the page?** Call `preventDefault()`. `stopPropagation()` only stops the bubbling.

- **Strength — `textContent` is fast and XSS-safe** It shows the string as plain text. `<b>` appears as the three characters `<b>`, and the HTML parser never runs.
- **Weakness — `innerHTML` with untrusted text is a security hole** `innerHTML` parses the string as HTML. Text typed by a user can then add elements that run the attacker's script on your page. This attack is called **XSS** (cross-site scripting). Build elements with `document.createElement()` and `.textContent`.

> **Key idea**
>
> The DOM is a live tree, and an event travels up it from the element where it happened. That is why one listener on a parent can serve all its children.

> **Warning**
>
> Two methods are often mixed up. `event.preventDefault()` cancels what the browser would do by itself, such as sending a form or following a link. `event.stopPropagation()` stops the event from bubbling to the listeners of parent elements. Neither one does the job of the other.

> **Diagram:** `dom-prevent-vs-stop` — `preventDefault()` cancels the browser's own action; `stopPropagation()` stops the bubbling. A click on a link inside a `<li>`: `preventDefault()` → the page does not change, the `<ul>` listener still runs. `stopPropagation()` → the `<ul>` listener does not run, the browser still follows the link.

#### Creating elements and reading a form

A sign-up form adds a name to a list. Read the form with `FormData`, build the new element with `createElement`, fill it with `textContent` and add it to the page with `append`.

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

> **Diagram:** `dom-form-submit-to-list` — From submit to a new list item in four steps, and the text never passes the HTML parser. `submit` → `preventDefault()` keeps the page → `new FormData(form)` gives `{ name: "Ada" }` → `createElement("li")` with `textContent = "Ada"` → `append` to `#people`.

1. Listen for `submit` on the **form**, not for `click` on the button. `submit` fires for a click on the submit button and for Enter in a text field, and only after the browser's own checks (such as `required`) have passed.
2. `FormData` uses the `name` attribute of each input. An input without a `name`, or a disabled one, is left out.
3. `append` adds at the end, `prepend` at the start, `replaceWith` swaps an element, and `remove` deletes it.

### Questions

1. What is the difference between `event.target` and `currentTarget`?

What is the difference between `event.target` and `event.currentTarget` inside an event listener?

#### 1. Origin Versus Listener Element **Deepest element versus attached**

`event.target` is the element where the event **happened**: the innermost one under the pointer, for example a `<span>` icon inside a `<button>`. `event.currentTarget` is the element whose **listener is running now**, for example the `<button>` or the `<ul>`. While the event bubbles, `target` stays the same and `currentTarget` changes from listener to listener. To find the clicked row, start at `event.target` and walk up with `closest("li")`.

2. Rows added later ignore clicks. How do you fix it?

You add a click listener to every row, but rows added later do not react. How do you fix it?

#### 1. Delegate to the Parent **One listener, new rows too**

`addEventListener` works on the elements that exist when it runs. A row you add later was not there, so it has no listener. Put **one** listener on the parent, which is there from the start. Clicks bubble up to it from every row, old and new. Inside, find the button with `closest`, and return early when the click was somewhere else.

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

The browser runs a plain `<script>` as soon as it reaches it. In the `<head>`, the `<body>` has not been read yet, so the element does not exist and `querySelector` returns `null`. Add `defer` to the tag, or use `type="module"`, which is deferred by default. Both run the script after the whole HTML has been parsed. Note that `defer` works only on a script with a `src`. It does nothing for an inline script.

<a id="15-fetch-and-json"></a>

## 15. Fetching Data with `fetch` & JSON

### Theory

- **Built-in HTTP** `fetch(url, options)` in browsers and Node.js <!-- great -->
- **Gotcha** `404` / `500` do NOT reject! Check `res.ok` <!-- bad -->
- **Serialization** `JSON.stringify()` / `JSON.parse()` <!-- great -->
- **Two awaits** `await fetch()` then `await res.json()` <!-- good -->

`fetch()` sends an HTTP request and returns a promise. It is built into browsers and into Node.js (a global since Node.js 18, stable since 21).

1. **The promise fulfils when the headers arrive.** You get a `Response` object with the status. The body may still be on its way.
2. **Reading the body is a second step.** `await res.json()` or `await res.text()` waits for the rest and converts it.
3. **JSON is the text format most APIs speak.** JSON stands for JavaScript Object Notation. `JSON.stringify()` turns a value into JSON text, and `JSON.parse()` turns the text back into a value.

> **Analogy** 🎬
>
> **Picture it — receiving a package at the door**
>
> The first `await fetch(url)` is the courier at your door, showing the label: status `200` or `404`, and the headers. The second `await res.json()` is opening the box and unpacking it.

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
3. **User input in a URL?** Build it with `URL` and `URLSearchParams`, never by joining strings. Timeouts: [topic 37](#37-concurrency-and-cancellation).
4. **Sending a `Map`, a date or `undefined` as JSON?** Check what `JSON.stringify` does with it first. A `Map` becomes `{}`.

- **Strength — One standard API across browser and server** The same `fetch`, `Request`, `Response` and `Headers` work in Chrome, Safari, Firefox, Node.js, Deno and Bun.
- **Weakness — `fetch()` only rejects on network failures** It rejects when no answer comes, for example when the network is down or the URL is malformed. A `404 Not Found` or `500 Internal Server Error` is an answer, so the promise fulfils, with `res.ok === false`. Always write `if (!res.ok) throw ...`.

> **Key idea**
>
> A fulfilled `fetch` means "an answer arrived", not "it worked". `res.ok` is `true` only for a status from 200 to 299.

> **Warning**
>
> `JSON.parse()` and `res.json()` throw a `SyntaxError` when the text is not valid JSON. That happens when a server sends an HTML error page. Check `res.ok` before you call `res.json()`, and put `JSON.parse()` of text you do not control inside `try`/`catch`.

#### Building URLs safely

Do not join user input into a URL by hand. A search for `tea & cake` would end the `q` value at the `&`. `URL` and `URLSearchParams` escape spaces, `&` and other special characters for you: the space becomes `+` and the `&` becomes `%26`.

```javascript
const url = new URL("https://api.example.com/search");
url.searchParams.set("q", "tea & cake");
url.searchParams.set("page", 2);
console.log(url.href);
// https://api.example.com/search?q=tea+%26+cake&page=2

console.log(new URLSearchParams("?tag=js&tag=css").getAll("tag"));   // [ 'js', 'css' ]
```

> **Diagram:** `fetch-url-search-params` — `searchParams.set` escapes the `&`; a URL joined by hand breaks in two. By hand: `"?q=" + "tea & cake"` → the server reads `q=tea ` and a second key ` cake`. With `searchParams.set("q", "tea & cake")` → `?q=tea+%26+cake` → the server reads `q = "tea & cake"`.

#### What the status code tells you

The first digit of the status tells you who has to act.

1. **2xx:** it worked. `204` has no body, so do not call `res.json()`.
2. **4xx:** your request is wrong. `401` means sign in, `403` means not allowed, `404` means not found, and `429` means slow down.
3. **5xx:** the server failed. Trying again later may help.

> **Diagram:** `fetch-status-families` — The first digit of the status says who must act: nobody, you, or the server. 2xx (`200`, `204`) → `res.ok` is `true`, read the data. 4xx (`401`, `403`, `404`, `429`) → fix the request, do not just retry. 5xx (`500`, `503`) → the server failed, a later retry may work.

### Questions

1. Why does `fetch()` need two `await` calls?

Why does `fetch()` require two `await` calls (`const res = await fetch(url); const data = await res.json();`)?

#### 1. Headers First, Body Second **Check status early**

An HTTP answer arrives in two parts: first the status and the headers, then the body, which can be large and slow. The first `await` ends when the first part is there. You can already read `res.status` and `res.headers` and decide what to do: throw on a bad status, skip the body, or read a large body piece by piece. The second `await` waits for the whole body and parses it.

2. Write a small `getJson` helper that handles bad statuses, timeouts and invalid JSON.

#### 1. Centralise All the Checks **Data or clear error**

List what can go wrong: no answer in time, a bad status, an empty body. Handle each one inside one helper, so that every caller gets either data or a clear error. `AbortSignal.timeout(ms)` stops the request after the time limit, and the promise rejects with a `TimeoutError`. Invalid JSON makes `res.json()` reject with a `SyntaxError`, which also reaches the caller. The example starts a small local server, so you can run it as it is in Node.js.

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

JSON knows only strings, numbers, booleans, `null`, arrays and plain objects. Everything else is converted or dropped, and `JSON.stringify` does not warn you. A date becomes a string and stays a string when you parse it. `undefined` disappears from objects and becomes `null` in arrays. `NaN` becomes `null`. A `Map` becomes `{}`, so convert it with `Object.fromEntries` first.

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

Here is the whole Basic level on one page. Read it before you start **Advanced**.

#### The takeaways, topic by topic

1. **Engine and runtime ([topic 1](#1-what-javascript-is)):** The engine (V8, SpiderMonkey, JavaScriptCore) runs the language. The runtime around it (a browser or Node.js) adds `fetch`, timers, the DOM and files.
2. **Types and variables (topics [2](#2-values-and-types)–[3](#3-variables-and-scope)):** There are 7 primitive types, and a primitive value cannot be changed. Everything else is an object, which can be changed and is passed by reference. Use `const` by default, `let` when you reassign, and never `var`. Test with `value === null` and `Array.isArray(value)`.
3. **Equality and operators ([topic 4](#4-operators-and-equality)):** Use `===`. The one exception is `value == null`, which is true for `null` and `undefined`. Use `??` for a default and `?.` to read a property that may not be there.
4. **Strings, numbers and loops (topics [5](#5-strings-and-numbers)–[6](#6-control-flow-and-loops)):** Build strings with template literals. Store money as whole cents. Loop over values with `for...of`, and over a plain object with `Object.entries()`.
5. **Objects, arrays and functions (topics [7](#7-objects-and-references)–[10](#10-destructuring-rest-spread)):** Assigning an object copies the reference, not the object. Transform arrays with `.map()`, `.filter()` and `.reduce()`, and sort a copy with `.toSorted()`. Use arrow functions for callbacks, destructuring for options, and `...` for rest and spread.
6. **Errors, async, modules and the web (topics [11](#11-errors-and-exceptions)–[15](#15-fetch-and-json)):** Throw `new Error(message, { cause })`. Use `async` / `await`, and `Promise.all()` for work that can run at the same time. Split code into ES modules. Put text on the page with `.textContent` and handle clicks with one delegated listener. Check `res.ok` after every `fetch()`.

#### The traps to remember

1. **`var`** is hoisted and ignores blocks. Use `const` and `let`.
2. **`==`** converts types before it compares. Use `===`.
3. **`.sort()`** changes the array and compares as text. Use `.toSorted((a, b) => a - b)`.
4. **A missing `await`** gives you a promise, and your `catch` does not see the error.
5. **`fetch()`** does not reject on a `404` or `500`. Check `res.ok`.
6. **`innerHTML`** with text from a user is an XSS hole. Use `.textContent`.

#### You Can Now …

1. Read and write modern JavaScript (ES2026) for browsers and for Node.js.
2. Avoid the six classic traps in the list above.
3. Build an interactive page: find elements, react to events, read a form.
4. Load data from a JSON API with `fetch`, `async` / `await` and proper error handling.
5. Split a program into modules that share only what they export.

The Advanced level takes apart the engine: execution contexts, closures, `this`, prototypes, `Proxy`, generators, the event loop, Web Workers, garbage collection, Node.js internals, testing and production patterns.

#### Three small projects to try before Advanced

1. **To-do list in the browser:** add, tick and delete items with one delegated listener, and save them in `localStorage`. Uses [topic 8](#8-arrays-and-methods), [topic 10](#10-destructuring-rest-spread) and [topic 14](#14-dom-and-events-basics).
2. **Weather lookup:** a form that calls a public JSON API and shows loading, error and empty states. Uses [topic 11](#11-errors-and-exceptions), [topic 12](#12-promises-and-async-basics) and [topic 15](#15-fetch-and-json).
3. **Word counter in Node.js:** read a text file and print the ten most common words. Uses [topic 5](#5-strings-and-numbers), [topic 7](#7-objects-and-references) and [topic 13](#13-modules-basics).

> **Key idea**
>
> Finish one of these without looking at a solution. The place where you get stuck tells you which topic to read again.

<a id="advanced"></a>

## Advanced

Everything below the everyday surface: how the engine runs and optimises code, closures, `this`, prototypes and classes, `Proxy`, iterators and generators, the event loop, workers, modules, memory, browser storage, Node.js, testing, security and performance. Advanced builds on Basic and does not repeat it.

<a id="unit-4"></a>

## Unit 4 — Execution, Scope & Functions In Depth

How the engine reads your code, runs it on the call stack, finds each variable through the scope chain, and decides what `this` is. It ends with the patterns that build functions from other functions.

<a id="17-syntax-and-asi"></a>

## 17. Syntax, Statements, Expressions & ASI

### Theory

- **Expression** Produces a value (`1 + 2`, `fn()`, `x ? a : b`) <!-- great -->
- **Statement** Performs an action (`if`, `for`, `return`) <!-- good -->
- **ASI** The parser adds missing semicolons by fixed rules <!-- ok -->
- **Strict mode** Automatic in ES modules & classes <!-- great -->

In [topic 1](#1-what-javascript-is) you saw that ES modules turn on strict mode by themselves. The parser sorts code into two kinds. An **expression** produces a value, so it can sit on the right side of `=`: `1 + 2`, `cart.total()`. A **statement** does something and produces no value: `if`, `for`, `return`. When you leave out a semicolon, the parser may add one for you. This is **Automatic Semicolon Insertion (ASI)**. It follows fixed grammar rules. It does *not* add a semicolon at every line break.

> **Key idea**
>
> A line break ends a statement only when the next token cannot continue it. If the next line can continue the line above, the parser joins them.

> **Analogy** 🎬
>
> **Picture it — reading a sentence without periods**
>
> A reader can usually guess where one sentence ends and the next begins. Sometimes two lines read as one odd sentence. In JavaScript that happens when a line has no semicolon and the next line starts with `(` or `[`.

#### The three ASI traps

1. **A line break after `return`, `break`, `continue` or `yield`:** the parser puts a semicolon right after the keyword. After `return`, the next line is never reached. A line break after `throw` is a `SyntaxError`, because `throw` always needs a value.
2. **A line that starts with `(`, `[`, `` ` ``, `/`, `+` or `-`:** if the line above has no semicolon, the parser joins the two lines. A leading `[` is read as property access on the line above. A leading `(` is read as a function call.
3. **A line break before `++` or `--`:** the operator goes with the next line. `a\n++b` is read as `a; ++b;`.

> **Diagram:** `asi-return-newline` — A Newline After return Ends the Statement — ASI Adds the Semicolon There. A newline after `return` ends the statement. `return` then `{ ok: true };` on the next line → `undefined`; `return {` on one line → the object.

> **Diagram:** `asi-leading-bracket` — A Line That Starts With [ Glues to the Line Above. `const total = 1` then `[1, 2, 3].forEach(...)` is read as `1[1, 2, 3].forEach(...)` → `1[3]` is `undefined` → `TypeError`. With a semicolon after `1` they are two statements.

> **Interactive animation:** `asi-parser` — rendered by the page script in the HTML version.

```javascript
// Trap 1: a line break after return adds a semicolon there, so it returns undefined
function asiTrap() {
  return
  { ok: true };
}
console.log(asiTrap());   // undefined

// Lines that cannot be joined are safe without thought: each is one statement
const a = 1;
const b = 2;
console.log(a + b);       // 3
```

#### When to Use It & How to Approach Problems with It

1. **A `TypeError` on a line that looks fine?** See whether the next line starts with `[` or `(` and the line above has no semicolon.
2. **A function returns `undefined`?** Look for a line break right after `return`.
3. **A line that starts with `{`?** It is read as a block. Wrap the object in parentheses to make it an expression.
4. **Tired of thinking about semicolons?** Pick one style and let Prettier and ESLint enforce it.

- **Best practice — Let Prettier and ESLint enforce one semicolon style** Either always write semicolons, which removes the leading `[` and `(` traps, or let the formatter put a `;` in front of the lines that need one.
- **Anti-pattern — Putting `{` on a new line after `return`** The function returns `undefined` and reports no error. Keep the brace on the `return` line.

> **Warning**
>
> A line that starts with `(` or `[` is the trap that passes review. Without a semicolon above it, `const total = 1` followed by `[1, 2, 3].forEach(...)` runs as one statement and throws a `TypeError`.

> **Interview**
>
> Two common questions: what does `return\n{ a: 1 }` return, and why does a line starting with `[` break the line above it? Both come from ASI. `return` does not allow a line break before its value, so the answer is `undefined`. A leading `[` continues the line above as an index.

### Questions

1. Why does a missing semicolon before `[1, 2, 3]` throw a TypeError?

Why does `const x = 1\n[1, 2, 3].forEach(console.log)` throw a `TypeError` when you leave out the semicolons?

#### 1. Trace the Joined Lines **Parsed as property access**

Write the two lines as one, the way the parser reads them: `const x = 1[1, 2, 3].forEach(...)`. Then work from the inside out. Inside the brackets, the comma operator keeps only the last value, so `1, 2, 3` is `3`. `1[3]` is `undefined`. Reading `.forEach` from `undefined` throws `TypeError: Cannot read properties of undefined (reading 'forEach')`. Tip: when an error points at a line that looks fine, read it together with the line above.

> **Interactive animation:** `q-17-joined-lines`

2. What three silent bugs does `"use strict"` turn into thrown errors?

#### 1. Strict Mode Error Checks **Fails loudly**

Think of strict mode as "fail now, not later". First, assigning to a name you never declared throws a `ReferenceError`. Without strict mode it creates a global variable. Second, writing to a read-only property, or deleting one that cannot be deleted, throws a `TypeError`. Without strict mode nothing happens and the code carries on. Third, a plain call such as `greet()` gets `this === undefined`, not `globalThis`, so `this.name` throws at once. ES modules and class bodies are always strict, so you rarely write `"use strict"` yourself.

3. Why does `{}.toString()` at the start of a line fail, while `({}).toString()` works?

#### 1. Force an Expression **Brace opens a block**

Look at where the `{` stands. At the start of a statement it opens a **block** of code, not an object. The parser then reads `{}` as an empty block and fails on `.toString()` with a `SyntaxError`. Parentheses around it force an expression, so `{}` becomes an object. The same rule explains `(function () { ... })()` and `() => ({ id: 1 })`.

```javascript
console.log(({}).toString());                        // [object Object]
console.log((function () { return "ran at once"; })());   // ran at once
```

<a id="18-execution-contexts-and-call-stack"></a>

## 18. Execution Contexts & the Call Stack

### Theory

- **Call stack** Last in, first out stack of execution contexts <!-- great -->
- **Two phases** Creation (set up names) → Execution <!-- good -->
- **Stack overflow** `RangeError: Maximum call stack size exceeded` <!-- bad -->
- **Thread count** Exactly 1 call stack per thread (agent) <!-- ok -->

Each time the engine starts a script or calls a function, it creates an **execution context**: a record of what that code needs while it runs. It puts the record on top of the **call stack**. One such record on the stack is called a **frame**. A context is built in two phases:

1. **Creation phase:** the engine sets up every name before any line runs. A `var` name gets the value `undefined`. A `let` or `const` name exists but has no value yet. That gap is the temporal dead zone (TDZ), and reading the name there throws. A function declaration is ready in full. The value of `this` is fixed.
2. **Execution phase:** the engine runs the code from top to bottom and fills in the values.

When the function returns, its frame leaves the stack.

> **Key idea**
>
> The engine only ever runs the top frame. A function cannot continue until every function it called has returned.

> **Analogy** 🎬
>
> **Picture it — a spring-loaded stack of cafeteria trays**
>
> Calling `first()` puts a tray on the stack. When `first()` calls `second()`, a new tray goes on top. The engine works only on the top tray. When `second()` returns, its tray comes off and work continues on `first()`. If recursion never stops, the trays hit the ceiling: a `RangeError`.

> **Diagram:** `context-creation-then-execution` — Every Context Is Built in Two Phases — Names First, Then Line by Line. Every context is built in two phases. Creation: `x` = `undefined`, `y` uninitialized, `f` = the whole function → execution: `x` = `1`, `y` = `2`.

> **Diagram:** `callstack-frames-over-time` — The Call Stack Grows With Each Call and Shrinks With Each Return. Start: `module`. Call `first()`: `first` on top. `first` calls `second()`: `second` on top. `second` returns `41`: `first` on top again. `first` returns `42`: only `module` is left.

> **Interactive animation:** `call-stack` — rendered by the page script in the HTML version.

```javascript
function first() {
  return second() + 1;
}
function second() {
  return 41;
}
console.log(first());   // 42

// Endless recursion fills the call stack (roughly 10,000 simple calls deep in Node 26):
// function boom() { return boom(); }
// boom();              // RangeError: Maximum call stack size exceeded
```

#### When to Use It & How to Approach Problems with It

1. **`RangeError: Maximum call stack size exceeded`?** Check the base case of the recursion first.
2. **A very deep tree or graph?** Replace recursion with your own stack array. Do not count on tail-call optimisation in V8.
3. **Clicks and timers are not reacting?** Look for long synchronous work. Nothing else runs until the stack is empty. See [topic 33](#33-event-loop).
4. **Reading a stack trace:** the top frame is where it failed. The frames below show who called it.

- **Best practice — Give every recursive function a clear base case** For trees or graphs that can be thousands of levels deep, keep your own stack in an array (`const stack = [root]`). V8 does not reuse the frame of a call in tail position, so deep recursion always grows the stack.
- **Anti-pattern — Blocking the call stack with long synchronous work** There is only one stack. A loop that runs for 500 ms stops every click handler, animation and promise callback until it ends.

> **Warning**
>
> The stack limit is a size in memory, not a fixed number of calls. A function with many local variables overflows sooner than a small one. Never rely on "about 10,000" in code.

> **Interview**
>
> Be ready to tell the **call stack** from the **heap**. The stack holds one frame per running call, in last-in, first-out order. A frame is removed when its call returns. The heap is the memory pool for objects, arrays and functions. A value stays there for as long as something can still reach it, and the garbage collector frees it after that.

### Questions

1. Do Node.js and Chrome optimise tail-recursive functions?

A **tail call** is a call that is the last thing a function does, such as `return walk(next)`. Does Node.js or Chrome reuse the frame for such a call (Proper Tail Calls)?

#### 1. Loop or Explicit Stack **Only Safari implements it**

No. ES2015 says that a tail call in strict mode must not add a frame. JavaScriptCore (Safari) implemented this. V8 (Chrome and Node.js) built it and then removed it, because frames that disappear make stack traces and debugging harder. Mozilla also raised objections. On Node 26 a tail-recursive function still overflows at about 10,000 calls. So when the depth has no limit, write a loop or keep your own stack.

2. Why can't `setTimeout(fn, 0)` interrupt a running loop?

Why does a `setTimeout(fn, 0)` callback never cut into a loop that is running?

#### 1. Run to Completion **Stack must be empty**

Picture the one call stack. JavaScript finishes the code that is running before it starts anything else. This rule is called **run to completion**. The timer only puts `fn` in a queue. The event loop moves a queued callback onto the stack when the stack is empty, and not before. So a loop that runs for two seconds delays a "0 ms" timer by two seconds.

3. Rewrite a deep recursive tree walk without recursion

Your recursive tree walk crashes on very deep data. Rewrite it without recursion.

#### 1. Keep Your Own Stack **Limited by heap memory**

Recursion uses the call stack to remember where to go next. Do that job yourself with an array. Push the root, then repeat: pop one node, handle it, push its children. Store the depth beside each node, because no frame remembers it for you. The array lives on the heap, so memory limits its size and the call stack does not. The tree below is 200,001 levels deep and still works.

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

In [topic 3](#3-variables-and-scope) you learned that `let` and `const` are block-scoped. The rule behind it is **lexical scoping**: a function can see the variables around the place where it was *written*, not the place where it is called. The engine stores those variables in a record called a **lexical environment**. Every function keeps a hidden link, `[[Environment]]`, to the record it was created in. The function keeps that link when you return it or pass it somewhere else. A function together with the outer variables it can still reach is a **closure**.

To find a name, the engine looks in the innermost scope first. If the name is not there, it follows the link to the next outer scope, and so on up to the global scope. This path is the **scope chain**. A name found nowhere throws a `ReferenceError`.

> **Key idea**
>
> A closure holds the variable itself, not a copy of its value. It always reads the current value.

> **Analogy** 🎬
>
> **Picture it — a backpack packed at birth**
>
> When `makeCounter(10)` creates `inc` and `get`, it packs one backpack with `count = 10` and gives it to both functions. `makeCounter` then returns and leaves the call stack. `inc` and `get` still carry the same backpack wherever they go.

> **Diagram:** `closure-shared-binding` — Each makeCounter Call Creates One count — Its Two Functions Share It. Each `makeCounter` call creates one `count`, shared by its two functions. `c.inc` twice → `c.get()` is `12`; `d` has its own `count`, so `d.get()` is `0`.

> **Diagram:** `scope-chain-lookup` — A Name Is Looked Up From the Inside Out. Inside `inc`: `count` is not local → found one scope out, in `makeCounter`. `shopName` → found two scopes out, in the module. `discount` → not found anywhere → `ReferenceError`.

> **Interactive animation:** `scope-chain` — rendered by the page script in the HTML version.

> **Interactive animation:** `closure` — rendered by the page script in the HTML version.

#### Data encapsulation and live references

A closure reads the variable as it is now, not as it was when the closure was made. Two closures created in the same call share one `count`. A second call to `makeCounter()` creates a new, separate `count`. No outside code can reach `count` except through `inc` and `get`, so it is private.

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
3. **Writing a cache like `memoize`?** Decide how it stays small. A plain private `Map` grows without limit. See [topic 41](#41-memory-and-gc).
4. **A closure reads an unexpected value?** It sees the live variable, not a copy taken when it was created.

- **Best practice — Use closures for private state, caches and preset arguments** Factories, debounce helpers and React hooks all work this way.
- **Anti-pattern — Keeping a huge object alive from a long-lived closure** If a small event handler uses a 50 MB buffer from its outer scope, the garbage collector cannot free the buffer until the handler is removed.

> **Warning**
>
> A closure made in an earlier run keeps reading the variables of that run. In a loop, declare the counter with `let`, so that each turn gets its own variable. With `var`, all the callbacks share one variable and see its last value.

> **Interview**
>
> Expect a question on **stale closures** in UI code, such as a React `useEffect` or a `setInterval` callback. Each render creates a new `const count`. A callback created in an earlier render still holds the old one, so it reads the old value. Fix it by creating the callback again, or by reading from a mutable ref.

### Questions

1. Write `once(fn)` so that `fn` runs at most one time

Write `once(fn)` with a closure. `fn` must run at most one time. Every later call returns the stored result.

#### 1. Closure Holds the State **Cached after first call**

You need memory that outlives one call but is hidden from callers. That is the sign for a closure. Keep two variables inside `once`: a `called` flag and the `result`. The returned function checks the flag, runs `fn` the first time only, and returns `result` every time. Pass `this` and the arguments on with `fn.apply(this, args)`, so `once` also works for methods. Use a flag, not `result === undefined`, because `fn` may return `undefined`.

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

`outer()` declares `const huge = new Array(1e6)` and `const small = 42`, and returns `() => small`. Does V8 keep `huge` in memory?

#### 1. Capture Only Referenced Variables **Normally collected**

Ask which inner functions use each variable. V8 checks this when it compiles `outer`. It keeps only the variables that at least one inner function uses, so `huge` is freed here. There are two exceptions. All inner functions of one call share one saved set of variables. So if any other inner function uses `huge`, it stays alive for as long as any of them lives, even `() => small`. A direct `eval()` inside an inner function also keeps everything, because the engine cannot know which names it will read. A test on Node 26 with `WeakRef` and a forced garbage collection confirms all three cases.

3. Write `memoize(fn)` and name its weak points.

#### 1. Private Map Cache **Grows without limit**

Use this when the same arguments always give the same result and the work is slow. Store each result in a `Map` that only the returned function can see. Turn the arguments into a key, look the key up, and call `fn` only on a miss. There are two weak points. The cache grows without limit. And `JSON.stringify` makes a poor key: it throws on cycles, it leaves functions out, and two objects with the same keys in a different order give two different keys.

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

- **Decided at** The call, for regular functions <!-- ok -->
- **Arrow functions** Take `this` from the code around them <!-- great -->
- **Precedence** `new` > `call`/`apply`/`bind` > `obj.fn()` > default <!-- great -->
- **Strict default** `undefined` (not `globalThis`) <!-- good -->

Scope is fixed by where you *write* a function. `this` is different: **for a regular function, `this` is set each time you *call* it**. There are only four rules. Check them in this order and take the first one that matches:

1. **`new`:** `new Person("Lin")` creates a new object, and `this` is that object.
2. **`call`, `apply`, `bind`:** `fn.call(ctx, a, b)`, `fn.apply(ctx, [a, b])` and `fn.bind(ctx)` set `this` to `ctx`.
3. **Object before the dot:** `user.greet()` sets `this` to `user`, the object directly left of the dot.
4. **Plain call:** `greet()` sets `this` to `undefined` in strict mode. In old non-strict scripts it is `globalThis`.

Arrow functions follow none of these rules. An arrow function has no `this` of its own. It uses the `this` of the code around it, and `call` and `bind` cannot change that.

> **Key idea**
>
> For a regular function, look at the call, not at the definition. The same function can get a different `this` on every call.

> **Analogy** 🎬
>
> **Picture it — pronouns in English**
>
> `this` is like the word "I": it means whoever is speaking. In `user.greet()`, `user` is speaking. Take the method off the object (`const fn = user.greet; fn()`) and nobody is speaking, so "I" is `undefined`. An arrow function is a tape recording. It always means the person who recorded it.

> **Diagram:** `this-four-rules` — Which this? Look at the Call and Take the First Rule That Matches. Which `this`? Take the first rule that matches. `new` → the new object; `call`/`apply`/`bind` → `ctx`; `user.greet()` → `user`; bare call → `undefined` in strict mode.

> **Diagram:** `this-detached-method` — Copy a Method Out of Its Object and It Loses this. `user.greet()` → `this` is `user` → `"Hi, Ada"`. `const detached = user.greet; detached()` → nothing left of the dot → `this` is `undefined` → `TypeError`. `user.greet.bind(user)` → `this` is `user` again.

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

- **Best practice — Regular methods on objects and classes, arrow functions for the callbacks inside them** The method gets `this` from the call. The `.map()` or `setTimeout()` callback inside it uses the same `this`.
- **Anti-pattern — Passing a method itself as a callback (`setTimeout(user.greet, 100)`)** The timer calls it as a plain function, so `user` is lost. Pass `() => user.greet()` or `user.greet.bind(user)`.

> **Warning**
>
> `const { greet } = user` and `const fn = user.greet` both copy only the function. The link to `user` is not copied. Calling the copy gives `this === undefined`.

> **Interview**
>
> `fn.bind(a).bind(b)` does **not** change `this` to `b`. The first `bind` fixes `this` to `a`, and the second value is ignored. Only `new` wins over a bound function: `new boundFn()` ignores the bound `this` and uses the new object.

### Questions

1. Why does an arrow function fail as an object method?

Why does `const user = { name: "Ada", greet: () => this.name }` fail?

#### 1. Use Method Shorthand **Literals create no scope**

Ask where the arrow function was written. An arrow uses the `this` of the code around it, and the braces of an object literal are not a scope. So the code around it is the module, where `this` is `undefined`, and `this.name` throws a `TypeError`. It is never `user`. Write the method in shorthand, `greet() { return this.name; }`, so that `user.greet()` sets `this` to `user`.

2. What is the difference between `call`, `apply`, and `bind`?

#### 1. Invoke Now or Bind Later **Only bind defers**

Ask two things: does it run now, and how do the arguments go in? `call` and `apply` run the function at once with the `this` you give. `call` takes the arguments one by one: `fn.call(ctx, a, b)`. `apply` takes them as one array: `fn.apply(ctx, [a, b])`. `bind` does **not** run the function. It returns a new function whose `this` is fixed for good, and you may also fix the first arguments. Use `bind` when you hand a method to a timer or an event listener.

> **Interactive animation:** `q-20-call-apply-bind`

3. Predict the output of each call.

#### 1. Look Left of the Dot **Arrows borrow outer this**

Ask one question for every call: "what is directly left of the dot at the moment of the call?" For `club.title()` it is `club`. For `other.title()` it is `other`, although the function is the same. For the plain `title()` nothing is there, so `this` is `undefined`, and `this?.name` gives `undefined` without throwing. The arrow function inside `team()` has no `this` of its own, so it uses the one from `team()`, which is `club`.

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

<a id="21-functional-patterns"></a>

## 21. Functional Patterns — Higher-Order Functions, Currying, Composition & Tagged Templates

### Theory

- **Pure function** Same input, same output, changes nothing outside <!-- great -->
- **Currying** f(a, b, c) becomes f(a)(b)(c) <!-- good -->
- **pipe vs compose** pipe runs left to right, compose right to left <!-- good -->
- **Tag call** tag(strings, ...values), strings frozen and cached per call site <!-- great -->

[Topic 9](#9-functions-and-arrows) showed that a function is a value: you can pass it in and return it. [Topic 19](#19-scope-chain-and-closures) showed that a returned function remembers the variables around it. This topic puts the two together. **Functional patterns** are ways to build a program from small functions that take a value and return a new value. You will meet four of them: pure functions, preset arguments (partial application and currying), joining functions into a pipeline (composition), and tag functions for template literals.

1. **A higher-order function takes a function or returns one.** `map`, `filter` and `reduce` take one. `multiplyBy(2)` from [topic 9](#9-functions-and-arrows) returns one.
2. **A pure function only calculates.** It reads its arguments and returns a result. It changes nothing that existed before the call.
3. **A closure keeps the preset arguments.** `discountBy(25)` returns a function that still sees `percent = 25`. Partial application and currying are built on this.
4. **Small functions join when their shapes match.** If one function returns what the next one takes, you can chain them with `pipe`.
5. **A tagged template is a function call.** `` html`<b>${title}</b>` `` calls `html` with the fixed text parts and the values kept apart. The function decides how to join them.

> **Analogy** 🎬
>
> **Picture it — a conveyor belt with stations**
>
> Each station takes one item, does one job and hands one item on. A station never reaches back to change an item that has already passed. Currying is setting the dial of a station before the belt starts: "25% off". Composition is the order of the stations on the belt.

#### Pure Functions and Side Effects

A **side effect** is anything a function does besides returning its result: changing an argument, writing to a variable outside, logging, saving to a database, sending a request. A **pure function** has no side effects, and the same arguments always give the same result.

1. **Same input, same output.** `sell(dune)` returns the same result today and tomorrow. `Date.now()` and `Math.random()` are not pure, because their result changes between calls.
2. **It changes nothing that existed before the call.** It may create new objects and change those. It must not change its arguments or outer variables.
3. **You can test it with one line.** Call it, compare the result. There is nothing to set up and nothing to clean.
4. **You can cache it.** `memoize` from [topic 19](#19-scope-chain-and-closures) is only correct for pure functions.
5. **Side effects are still needed.** A shop must save orders and draw pages. Keep the effects in a few outer functions, and keep the calculations between them pure.

> **Diagram:** `fp-pure-vs-impure` — A Pure Function Returns a New Book — an Impure One Changes Yours. Both get `dune` with `stock: 3`. `sellImpure(dune)` writes `stock: 2` into the same object and bumps the outer `sold`. `sell(dune)` leaves `dune` at 3 and returns a new object with `stock: 2`.

```javascript
const dune = Object.freeze({ id: 1, title: "Dune", price: 12, stock: 3 });
let sold = 0;

// Impure: changes its argument and a variable outside
const sellImpure = (book) => { book.stock -= 1; sold += 1; return book; };

// Pure: builds a new object, touches nothing else
const sell = (book) => ({ ...book, stock: book.stock - 1 });

const after = sell(dune);
console.log(dune.stock, after.stock, after === dune);   // 3 2 false

// Object.freeze turns the hidden change into an error (modules are strict)
try { sellImpure(dune); } catch (err) { console.log(err.message); }   // Cannot assign to read only property 'stock' of object '#<Object>'
```

Copying has a cost. `{ ...book }` copies one level only, as [topic 25](#25-copying-and-immutability) explains. For a large array in a hot loop, a local change inside the function is fine: nobody outside can see it, so the function is still pure.

#### Partial Application and Currying

Both patterns preset arguments. They are not the same thing.

1. **Partial application** fixes some arguments now and returns a function that takes the rest in one call. `lineTotal(25, 2, 12)` becomes `quarterOff(2, 12)`.
2. **Currying** turns a function of N arguments into a chain of N functions that take one argument each. `lineTotal(25, 2, 12)` becomes `curried(25)(2)(12)`.
3. **A function that takes one argument is called unary.** Unary functions fit into `map`, `filter` and `pipe` without a wrapper. That is the reason to curry.
4. **Put the argument that changes most last.** Write `(percent, price)`, not `(price, percent)`. Then `discountBy(25)` is ready for a list of prices.

There are three ways to preset arguments. All three use a closure or a bound function to remember them.

1. **An arrow function.** `(price) => lineTotal(25, 2, price)`. It can fix any argument, not only the first ones. It is the clearest choice in most code.
2. **`Function.prototype.bind`.** `lineTotal.bind(null, 25)` fixes `this` (here `null`, because the function does not use it) and then the leading arguments. Arguments you pass later are added after the fixed ones. `bind` cannot skip a position.
3. **A hand-written curried function.** `(discount) => (qty) => (price) => …`. Each call returns the next function.

> **Diagram:** `fp-curry-collects` — A Curried Function Collects One Argument per Call and Runs When It Has All Three. `total(25)` holds `[25]` and waits for 2 more → `(2)` holds `[25, 2]` and waits for 1 → `(12)` has all 3 → `lineTotal(25, 2, 12)` → `18`.

```javascript
// 2 copies of a $12 book with 25% off
const lineTotal = (discount, qty, price) => qty * price * (100 - discount) / 100;
console.log(lineTotal(25, 2, 12));                        // 18

// Partial application with bind: fix the first argument
const quarterOff = lineTotal.bind(null, 25);
console.log(quarterOff(2, 12), quarterOff.length, quarterOff.name);   // 18 2 bound lineTotal

// Partial application with an arrow: fix any arguments you like
const twoAtQuarterOff = (price) => lineTotal(25, 2, price);
console.log(twoAtQuarterOff(12));                         // 18

// Currying by hand: one argument per call
const curried = (discount) => (qty) => (price) => lineTotal(discount, qty, price);
console.log(curried(25)(2)(12));                          // 18
console.log([12, 8, 16].map(curried(25)(2)));             // [ 18, 12, 24 ]
```

A general `curry(fn)` helper must know how many arguments to wait for. It reads **`fn.length`**, the number of parameters the function declares. The count has three rules that surprise people:

1. Only parameters **before the first default value** are counted.
2. A **rest parameter** (`...prices`) is not counted.
3. A **destructuring pattern** counts as one parameter.

A bound function has its own `length`: the target's `length` minus the number of fixed arguments, never below 0. Its `name` is the target's name with `bound ` in front.

```javascript
const lineTotal = (discount, qty, price) => qty * price * (100 - discount) / 100;
console.log(lineTotal.length);                        // 3
console.log(((price, tax = 25, qty) => 0).length);    // 1
console.log(((...prices) => 0).length);               // 0
console.log((({ id }, [first]) => 0).length);         // 2

function format(currency, amount) { return currency + amount; }
const inDollars = format.bind(null, "$");
const fiveDollars = inDollars.bind(null, 5);
console.log(fiveDollars(), fiveDollars.length, fiveDollars.name);   // $5 0 bound bound format
```

> **Warning**
>
> An auto-curry helper waits for `fn.length` arguments. A function with a default value or a rest parameter reports a smaller number, so the helper calls it too early. `curry((...prices) => …)` runs at the first call, because the length is `0`. Pass the count yourself, as in `curry(sum, 3)`, or do not curry such functions.

#### Composition with pipe and compose

**Composition** means: feed the result of one function into the next. Nested calls do this already, but `format(addShipping(discount(subtotal(cart))))` reads from the inside out. A helper puts the steps in a list.

1. **`pipe(f, g, h)(value)`** runs `f` first, then `g`, then `h`. It reads in the order things happen. [Topic 9](#9-functions-and-arrows) built it with `reduce`.
2. **`compose(f, g, h)(value)`** runs `h` first, then `g`, then `f`. It is the same as `f(g(h(value)))`, the order used in maths. Build it with `reduceRight`.
3. **Every step takes one value and returns one value.** That is why curried, unary functions fit so well: `discountBy(25)` is already a one-argument step.
4. **The output of a step must be the input the next step expects.** A step that returns a promise, `undefined` or a different shape breaks every step after it.
5. **`pipe()` with no steps returns the value unchanged.** `reduce` starts from the value and has nothing to apply.

> **Diagram:** `fp-pipe-flow` — pipe Sends One Value Through the Steps From Left to Right. `cart` → `subtotal` → `32` → `discountBy(25)` → `24` → `addShipping(3)` → `27` → `format` → `"$27.00"`. `compose` lists the same steps in the opposite order.

```javascript
const pipe = (...fns) => (value) => fns.reduce((acc, fn) => fn(acc), value);
const compose = (...fns) => (value) => fns.reduceRight((acc, fn) => fn(acc), value);

const cart = [{ title: "Dune", price: 12, qty: 2 }, { title: "Emma", price: 8, qty: 1 }];
const subtotal = (items) => items.reduce((sum, item) => sum + item.price * item.qty, 0);
const discountBy = (percent) => (amount) => amount * (100 - percent) / 100;
const addShipping = (fee) => (amount) => amount + fee;
const format = (amount) => `$${amount.toFixed(2)}`;

const checkout = pipe(subtotal, discountBy(25), addShipping(3), format);
console.log(checkout(cart));                                            // $27.00

// compose: the same steps, written last-to-first
console.log(compose(format, addShipping(3), discountBy(25), subtotal)(cart));   // $27.00

// tap: look at the value between two steps without changing it
const tap = (label) => (value) => { console.log(label, value); return value; };
console.log(pipe(subtotal, tap("subtotal:"), discountBy(25), tap("discounted:"), format)(cart));
// subtotal: 32
// discounted: 24
// $24.00
console.log(pipe()(42));                                                // 42
```

JavaScript already has two other ways to chain steps. Choose by what the value is.

1. **Array method chains.** `books.filter(isInStock).map(toTitle)` chains methods that arrays own. Each step builds a full new array. Use it when the value is an array and the steps are array methods.
2. **Iterator helpers (ES2025).** `books.values().filter(isInStock).map(toTitle).take(1)` is the lazy version from [topic 29](#29-iterators-and-generators). One item travels through all steps before the next one starts, and `take(1)` stops the work early.
3. **`pipe`.** It chains any functions on any value: a number, a cart, a string. Use it when the steps are your own functions and not methods of the value.

```javascript
const books = [
  { id: 1, title: "Dune", price: 12, stock: 3 },
  { id: 2, title: "Emma", price: 8, stock: 0 },
  { id: 3, title: "Ulysses", price: 16, stock: 2 },
];
const isInStock = (book) => book.stock > 0;
const toTitle = (book) => book.title;

console.log(books.filter(isInStock).map(toTitle));                           // [ 'Dune', 'Ulysses' ]
console.log(books.values().filter(isInStock).map(toTitle).take(1).toArray());   // [ 'Dune' ]
```

A pipe operator (`value |> step`) is a TC39 proposal at stage 2. It is not part of ECMAScript 2026 and Node.js 26 does not run it. Until it lands, use a `pipe` function.

#### Point-Free Style and Its Limits

**Point-free style** means passing a function by name, without writing its argument: `prices.map(format)` and not `prices.map((price) => format(price))`. It is shorter. It is also the source of two classic bugs, because the caller decides which arguments arrive and what `this` is.

1. **The caller may pass more arguments than you think.** `map` calls its callback with three arguments: the item, the index and the array. `parseInt` takes two: the text and the radix (the number base). So `map(parseInt)` uses the index as the radix.
2. **A method passed by name loses its object.** `inStock.has` is only the function. Called without the set, its `this` is `undefined`. This is the detached method from [topic 20](#20-this-binding).
3. **The fix is the same for both.** Write the small arrow function, or use a function that takes exactly one argument (`Number`), or bind the method.

```javascript
const typed = ["12", "8", "15"];
// map calls parseInt("12", 0), parseInt("8", 1), parseInt("15", 2)
console.log(typed.map(parseInt));                    // [ 12, NaN, 1 ]
console.log(typed.map((text) => parseInt(text, 10)));   // [ 12, 8, 15 ]
console.log(typed.map(Number));                      // [ 12, 8, 15 ]

const inStock = new Set([1, 3]);
try { [1, 2, 3].filter(inStock.has); } catch (err) { console.log(err.message); }   // Method Set.prototype.has called on incompatible receiver undefined
console.log([1, 2, 3].filter((id) => inStock.has(id)));    // [ 1, 3 ]
console.log([1, 2, 3].filter(inStock.has.bind(inStock)));  // [ 1, 3 ]
```

Radix `0` means "work it out", so `"12"` reads as 12. Radix `1` is not allowed, so the result is `NaN`. Radix `2` is binary: `"15"` reads the `1` and stops at the `5`, which is not a binary digit.

#### Tagged Templates

[Topic 5](#5-strings-and-numbers) used template literals to build strings. Put a function name directly before the backtick and the literal becomes a **tagged template**: JavaScript does not build the string. It calls your function, the **tag**, and hands it the parts.

1. **The first argument is an array of the fixed text parts.** For `` show`\t${book.title} costs $${book.price}\n` `` it is `["\t", " costs $", "\n"]`.
2. **The other arguments are the values of the `${…}` slots**, in order, not turned into strings: `"Dune"` and `12`. Collect them with a rest parameter: `(strings, ...values)`.
3. **There is always one more text part than values.** A slot at the very start or end gives an empty string `""` on that side. The array is never empty.
4. **`strings.raw` holds the same parts as you typed them.** In `strings[0]` the two characters `\t` have become one tab character (the "cooked" text). In `strings.raw[0]` they are still a backslash and a `t`.
5. **The tag returns anything.** A string, an object, a DOM node, a function. The result of the tagged template is whatever the tag returns.
6. **The tag can be any member or call expression.** `` String.raw`…` `` and `` console.log`…` `` both work. Optional chaining before a template is a syntax error.

> **Diagram:** `fp-tag-call` — A Tagged Template Calls the Tag With the Text Parts and the Values Kept Apart. `` show`\t${book.title} costs $${book.price}\n` `` → `strings` = `["\t", " costs $", "\n"]` (3 parts), `strings.raw` = `["\\t", " costs $", "\\n"]`, `values` = `["Dune", 12]` (2 values).

```javascript
const book = { title: "Dune", price: 12 };

function show(strings, ...values) {
  console.log(strings, values);
  console.log(strings.raw);
  return strings.length - values.length;
}

console.log(show`\t${book.title} costs $${book.price}\n`);
// [ '\t', ' costs $', '\n' ] [ 'Dune', 12 ]
// [ '\\t', ' costs $', '\\n' ]
// 1

// A tag does not have to return a string
const sql = (strings, ...values) => ({
  text: strings.reduce((query, part, i) => `${query}$${i}${part}`),
  values,
});
console.log(sql`SELECT * FROM books WHERE title = ${"Dune"} AND price < ${20}`);
// {
//   text: 'SELECT * FROM books WHERE title = $1 AND price < $2',
//   values: [ 'Dune', 20 ]
// }
```

The `sql` tag shows why keeping the values apart matters. The text goes to the database as a query with placeholders, and the values travel separately. A value can then never be read as part of the query.

**`String.raw`** is the only tag built into the language. It joins the raw parts with the values, so escape sequences such as `\n` stay as typed. Use it for Windows paths and for regular expression sources, where every backslash would otherwise be doubled.

```javascript
console.log(String.raw`C:\new\table.csv`);                       // C:\new\table.csv
console.log(String.raw`Total:\t${6 * 2}`);                       // Total:\t12
console.log(String.raw`\n`.length, `\n`.length);                 // 2 1
console.log(new RegExp(String.raw`^\d{3}-\d{2}$`).test("978-01"));   // true

// Called as a plain function: an object with a raw list, then the values
console.log(String.raw({ raw: ["Dune", " x ", ""] }, 2, 99));    // Dune2 x 99

// In a tagged template a bad escape is allowed: cooked is undefined, raw is kept
const cookedAndRaw = (strings) => [strings[0], strings.raw[0]];
console.log(cookedAndRaw`\unicode`);                             // [ undefined, '\\unicode' ]
```

1. `String.raw` still follows template syntax. A backtick or `${` needs a backslash, and that backslash stays in the result.
2. A raw template cannot end in a single backslash, because `` \` `` escapes the closing backtick.
3. In an untagged template a bad escape such as `\unicode` is a `SyntaxError`. In a tagged one the cooked part is `undefined`, so check for it if your tag reads `strings`.

#### The Strings Array Is Frozen and Cached per Call Site

The engine does not build a new `strings` array on every call. The specification keeps a list in every realm (a realm is one global environment, such as one page or one worker). The list maps each tagged template **in the source code** to one array. The operation is called `GetTemplateObject`.

1. **First run of a call site:** the engine builds the array and its `raw` array, freezes both, and stores them under that place in the code.
2. **Every later run of the same call site** gets the very same array. Only the values are new.
3. **Another call site gets another array**, even when the text is identical.
4. **Frozen means read-only.** A tag cannot change or extend `strings` or `strings.raw`. In strict code a write throws a `TypeError`.
5. **Why it matters:** the array identity is a key for "this template". A tag can do expensive work once per template, such as parsing the HTML, and store it in a `WeakMap` ([topic 27](#27-map-set-weak-collections)) under `strings`. The values are never part of the key.

> **Diagram:** `fp-tag-cache` — One Place in the Code Gets One strings Array, However Often It Runs. `label("Dune")` and `label("Emma")` run the same template → both get array A from the realm's template list. The same text typed at a second place → array B. `A !== B`.

> **Interactive animation:** `fp-tag-call-site`

```javascript
const seen = [];
function tag(strings, ...values) {
  seen.push(strings);
  return strings.raw[0] + values[0];
}
const label = (title) => tag`Now:\t${title}`;

console.log(label("Dune"));                  // Now:\tDune
console.log(label("Emma"));                  // Now:\tEmma
console.log(seen[0] === seen[1]);            // true

// The same text at another place in the code: a new array
console.log(tag`Now:\t${"Emma"}`);           // Now:\tEmma
console.log(seen[2] === seen[0]);            // false

console.log(Object.isFrozen(seen[0]), Object.isFrozen(seen[0].raw));   // true true
try { seen[0][0] = "Soon: "; } catch (err) { console.log(err.message); }   // Cannot assign to read only property '0' of object '[object Array]'
```

#### When to Use It & How to Approach Problems with It

1. **The same first arguments in many calls?** Preset them. Use an arrow function, or `bind` when you also need to fix `this`.
2. **A callback needs one argument but your function takes two?** Curry it with the changing argument last: `prices.map(discountBy(25))`.
3. **A value goes through a fixed list of steps?** Write each step as a one-argument pure function and join them with `pipe`. If one step is asynchronous, use an async pipe (question 2).
4. **The value is an array or an iterator?** Use its own method chain first. Reach for `pipe` when the steps are not methods of the value.
5. **A result changes between runs, or a test needs a lot of setup?** Look for a hidden side effect. Move the calculation into a pure function and keep the effect outside.
6. **Passing a function by name?** Ask two questions. Which arguments will the caller pass? Does the function need `this`? If either answer worries you, write the arrow.
7. **Putting values into HTML, SQL, a URL or a shell command?** Use a tag that escapes or separates every value. Do not join strings by hand.
8. **Backslashes in a path or a regular expression source?** Use `String.raw`.
9. **To read a curried or piped expression,** follow one real value through it step by step and write the value after each step. The `tap` helper does this at run time.

- **Strength — Pure functions are easy to test and reuse.** A call with the same arguments always gives the same result, so a test is one line and a cache is safe.
- **Strength — Small unary steps fit everywhere.** A curried `discountBy(25)` works in `map`, in `pipe` and on its own.
- **Strength — A tag sees values before they become text.** It can escape, validate or separate them. Plain string joining has already lost that chance.
- **Weakness — Each layer costs a call and a closure.** `curry` and `pipe` create extra functions and longer stack traces. In a hot loop, a plain function call is faster and easier to profile.
- **Weakness — Point-free code hides the data.** A long pipeline of named steps tells you nothing about the shape of the value between them. Name the middle result when a reader would have to guess.
- **Weakness — Auto-curry depends on `fn.length`.** Default values and rest parameters make the count too small.
- **Best practice — Keep effects at the edges.** Fetch and save in the outer function. Pass plain data to pure functions in between.
- **Anti-pattern — Currying everything.** `add(1)(2)` instead of `add(1, 2)` gains nothing. Curry a function when you really pass the half-filled version around.

> **Key idea**
>
> All four patterns separate what stays the same from what changes. A pure function fixes the rule and takes the data. A curried function fixes the first arguments and waits for the last. A pipeline fixes the order of the steps. A tag gets the fixed text and the changing values as two separate lists.

> **Tip**
>
> When a pipeline gives a wrong result, do not read it harder. Insert `tap("after discount:")` between two steps and look at the real value. Remove it when the bug is found.

> **Warning**
>
> Three point-free traps cause most bugs here. `["12", "8", "15"].map(parseInt)` gives `[12, NaN, 1]`, because `map` passes the index as the radix. `list.filter(inStock.has)` throws, because the method lost its `this`. `curry(fn)` calls `fn` too early when `fn` has a default value or a rest parameter. In all three cases a short arrow function is the fix.

> **Interview**
>
> Expect "what is the difference between currying and partial application?" Answer with one example: partial application fixes some arguments and takes the rest in one call (`quarterOff(2, 12)`), currying takes exactly one argument per call (`curried(25)(2)(12)`). Follow-ups: write `curry` for any number of arguments and say why it needs `fn.length`; write `pipe` and then make it work with async steps; explain why `map(parseInt)` fails; and say what a tag function receives and why the `strings` array is the same object on every call.

### Questions

1. Write `curry(fn)` so that a function of any number of arguments can be called one argument at a time, or several at a time.

```text
lineTotal(discount, qty, price) = qty * price * (100 - discount) / 100
All of these must give 18:
  total(25)(2)(12)   total(25, 2)(12)   total(25)(2, 12)   total(25, 2, 12)
```

#### 1. Fixed Two-Argument Curry **Breaks at three arguments**

The first idea is to write the nesting by hand: take `a`, return a function that takes `b`, call `fn(a, b)`. It works for exactly two arguments. Give it the three-argument `lineTotal` and it calls too early with `price` missing, so the result is `NaN`. It also ignores a second argument passed in the same call.

```javascript
// Approach: hand-written nesting for exactly two arguments.
const curry2 = (fn) => (a) => (b) => fn(a, b);

const discountBy = curry2((percent, price) => price * (100 - percent) / 100);
console.log(discountBy(25)(12));          // 9

const lineTotal = (discount, qty, price) => qty * price * (100 - discount) / 100;
const broken = curry2(lineTotal);
// Runs lineTotal(25, 2, undefined): the third argument never arrives
console.log(broken(25)(2));               // NaN
try { broken(25)(2)(12); } catch (err) { console.log(err.message); }   // broken(...)(...) is not a function

// Two arguments in one call: the 12 is dropped and you get a function back
console.log(typeof discountBy(25, 12));   // function
// Cost: one helper per arity (curry2, curry3, ...) and no way to pass two arguments at once.
```

#### 2. Collect Until fn.length **Any arity**

Picture a tray that collects arguments. Each call adds its arguments to the tray. When the tray holds at least `fn.length` arguments, call the real function. Otherwise return a function that waits for more. Every call builds a new array, so `quarterOff` can be reused: the tray of one chain never leaks into another. Watch the edge case from Theory: with a default or rest parameter, pass the count as the second argument.

```javascript
// Approach: collect arguments in a closure until there are `arity` of them.
function curry(fn, arity = fn.length) {
  return function curried(...args) {
    // Enough arguments: run the real function
    if (args.length >= arity) return fn.apply(this, args);
    // Not enough: wait for more, keeping the ones collected so far
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}

const lineTotal = (discount, qty, price) => qty * price * (100 - discount) / 100;
const total = curry(lineTotal);
console.log(total(25)(2)(12), total(25, 2)(12), total(25)(2, 12), total(25, 2, 12));   // 18 18 18 18

// A half-filled function is a value: reuse it as often as you like
const quarterOff = total(25);
const pair = quarterOff(2);
console.log(pair(12), pair(8), quarterOff(1)(16));   // 18 12 12

// Rest parameter: length is 0, so the function runs at the first call
const sum = (...prices) => prices.reduce((a, b) => a + b, 0);
console.log(sum.length, curry(sum)(12));             // 0 12
console.log(curry(sum, 3)(12)(8)(16));               // 36
// Cost: one closure and one array copy per call; needs a true fn.length or an explicit arity.
```

- `fn.apply(this, args)` passes `this` on, so a curried method still works when it is called on its object.
- Extra arguments are passed through: `total(25)(2)(12, 99)` calls `lineTotal(25, 2, 12, 99)` and still gives `18`.

> **Interactive animation:** `q-fp-curry`

2. Write `pipe(...fns)`. One step of the checkout, `findBook`, is `async`. Show what goes wrong, then write `pipeAsync`.

```text
Steps: findBook(id) -> requireStock -> discountBy(25) -> toLabel
Book 1: Dune, $12, stock 3      expected: "Dune: $9.00"
Book 2: Emma, $8,  stock 0      expected: an error "Emma is sold out"
```

#### 1. Plain pipe With an Async Step **Passes a promise on**

`pipe` hands each result straight to the next step. `findBook` returns a promise, not a book. The next steps read `.stock`, `.price` and `.title` from the promise object and get `undefined`. Nothing throws. The pipeline returns a wrong label, which is worse than an error.

```javascript
// Approach: synchronous pipe. Fine until one step returns a promise.
const pipe = (...fns) => (value) => fns.reduce((acc, fn) => fn(acc), value);

const books = new Map([
  [1, { id: 1, title: "Dune", price: 12, stock: 3 }],
  [2, { id: 2, title: "Emma", price: 8, stock: 0 }],
]);
const findBook = async (id) => books.get(id);
const requireStock = (book) => {
  if (book.stock === 0) throw new Error(`${book.title} is sold out`);
  return book;
};
const discountBy = (percent) => (book) => ({ ...book, price: book.price * (100 - percent) / 100 });
const toLabel = (book) => `${book.title}: $${book.price.toFixed(2)}`;

// requireStock receives a Promise: promise.stock is undefined, so the check passes
console.log(pipe(findBook, requireStock, discountBy(25), toLabel)(1));   // undefined: $NaN
// The sold-out book is not caught either
console.log(pipe(findBook, requireStock, discountBy(25), toLabel)(2));   // undefined: $NaN
// Cost: zero overhead, but every step after an async one sees a promise instead of a value.
```

#### 2. Chain With then **Waits for each step**

Start from `Promise.resolve(value)` and let `reduce` add one `.then(step)` per function. `then` waits for the previous result and unwraps it, so every step gets a plain value whether the step before was async or not. If a step throws or rejects, the chain skips the remaining steps and the caller's `await` throws. Track one thing: the accumulator is always a promise.

```javascript
// Approach: fold the steps into one promise chain.
const pipeAsync = (...fns) => (value) =>
  fns.reduce((promise, fn) => promise.then(fn), Promise.resolve(value));

const books = new Map([
  [1, { id: 1, title: "Dune", price: 12, stock: 3 }],
  [2, { id: 2, title: "Emma", price: 8, stock: 0 }],
]);
const findBook = async (id) => books.get(id);
const requireStock = (book) => {
  if (book.stock === 0) throw new Error(`${book.title} is sold out`);
  return book;
};
const discountBy = (percent) => (book) => ({ ...book, price: book.price * (100 - percent) / 100 });
const toLabel = (book) => `${book.title}: $${book.price.toFixed(2)}`;

const priceLabel = pipeAsync(findBook, requireStock, discountBy(25), toLabel);
console.log(await priceLabel(1));                                        // Dune: $9.00
try { await priceLabel(2); } catch (err) { console.log(err.message); }   // Emma is sold out

// The same thing as a loop: easier to step through in a debugger
const pipeLoop = (...fns) => async (value) => {
  let acc = value;
  for (const fn of fns) acc = await fn(acc);
  return acc;
};
console.log(await pipeLoop(findBook, requireStock, discountBy(25), toLabel)(1));   // Dune: $9.00
// Cost: the result is always a promise, and every step costs one microtask, even a sync one.
```

- The steps run one after the other, never in parallel. For independent work use `Promise.all`, as in [topic 37](#37-concurrency-and-cancellation).
- The microtask (a tiny job that runs right after the current code) per step is explained in [topic 33](#33-event-loop).

> **Interactive animation:** `q-fp-pipe-async`

3. The bookshop shows reviews. Lin's review text contains HTML. Build the review card so that the text cannot run as markup.

```text
review = { user: "Lin", text: 'Loved it <img src=x onerror="alert(1)">' }
Wanted: the page shows the text exactly as typed. No <img> element is created.
```

#### 1. Plain Template Literal **Script injection**

A template literal turns every value into text and joins it. It does not know that the result will be read as HTML. Lin's `<img …>` lands in the string as a real tag. When the page assigns this string to `innerHTML`, the browser creates the image, the load fails and `onerror` runs the attacker's code. This attack is called cross-site scripting (XSS); [topic 14](#14-dom-and-events-basics) gives the DOM side.

```javascript
// Approach: join the strings and hope. Unsafe for any text a user typed.
const review = { user: "Lin", text: `Loved it <img src=x onerror="alert(1)">` };

const card = `<li><b>${review.user}</b>: ${review.text}</li>`;
console.log(card);   // <li><b>Lin</b>: Loved it <img src=x onerror="alert(1)"></li>
// Cost: nothing at run time; one forgotten escape call anywhere is a security hole.
```

#### 2. An html Tag That Escapes Every Value **Safe by default**

A tag gets the text you wrote (`strings`) and the values from outside (`values`) as two separate lists. Trust the first, escape the second. Escaping replaces the five characters that HTML reads as markup: `&`, `<`, `>`, `"` and `'`. One problem remains: a list of cards is built from inner `html` results, and escaping those again would show tags as text. So `html` returns a small `SafeHtml` object. A value of that class, or an array of them, is inserted as it is. Everything else is escaped.

```javascript
// Approach: a tag function. Literal parts are trusted, every value is escaped.
const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

// Marks text that html has already made safe, so it is not escaped twice
class SafeHtml {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

const render = (value) => {
  if (value instanceof SafeHtml) return value.text;
  if (Array.isArray(value)) return value.map(render).join("");
  return escapeHtml(value);
};

function html(strings, ...values) {
  // reduce starts with strings[0]; step i adds value i-1 and then text part i
  return new SafeHtml(strings.reduce((out, part, i) => out + render(values[i - 1]) + part));
}

const review = { user: "Lin", text: `Loved it <img src=x onerror="alert(1)">` };
console.log(String(html`<li><b>${review.user}</b>: ${review.text}</li>`));
// <li><b>Lin</b>: Loved it &lt;img src=x onerror=&quot;alert(1)&quot;&gt;</li>

// Nested templates: the inner results are SafeHtml, so only the user text is escaped
const reviews = [review, { user: "Ada", text: "Tom & Jerry's favourite" }];
const list = html`<ul>${reviews.map((r) => html`<li>${r.user}: ${r.text}</li>`)}</ul>`;
console.log(String(list));
// <ul><li>Lin: Loved it &lt;img src=x onerror=&quot;alert(1)&quot;&gt;</li><li>Ada: Tom &amp; Jerry&#x27;s favourite</li></ul>
// Cost: one pass over each value. Safe for element text and quoted attribute values only.
```

- These five replacements are the ones the OWASP XSS prevention cheat sheet lists for HTML content. Always put attribute values in quotes.
- This escaping does **not** make a value safe inside a `<script>` block, an `onclick` attribute, a `style` or a URL. Keep user values out of those places.
- In the browser, `element.textContent = review.text` needs no escaping at all. Use the tag when you must build an HTML string, for example on the server.

> **Interactive animation:** `q-fp-html-tag`

4. What does this code print? It counts how often each template runs.

```text
badge is a tag. It keeps a counter per strings array in a WeakMap.
tagBook("Dune"), tagBook("Emma") and one direct badge`…` call with the same text.
```

#### 1. Follow the strings Array, Not the Text **One array per call site**

Ask of every tagged template: "which place in the code is this?" The template inside `tagBook` is one place, so both calls get the same frozen `strings` array and the counter reaches 2. The direct call is a second place with the same text. It gets its own array and starts at 1. `String.raw` builds the label from `strings.raw`, so `\t` stays a backslash and a `t`.

```javascript
// Approach: use the cached strings array as a WeakMap key.
const calls = new WeakMap();

function badge(strings, ...values) {
  const count = (calls.get(strings) ?? 0) + 1;
  calls.set(strings, count);
  // String.raw reads strings.raw, so \t is not turned into a tab
  return `${String.raw(strings, ...values)} #${count}`;
}

const tagBook = (title) => badge`New:\t${title}`;

console.log(tagBook("Dune"));                       // New:\tDune #1
console.log(tagBook("Emma"));                       // New:\tEmma #2
// Same text, different place in the code: a new array, a new counter
console.log(badge`New:\t${"Ulysses"}`);             // New:\tUlysses #1

console.log(String.raw`\n`.length, `\n`.length);    // 2 1
console.log(String.raw`C:\books\new` === "C:\\books\\new");   // true

const parts = ((strings) => strings)`Dune\n`;
console.log(Object.isFrozen(parts), parts === ((strings) => strings)`Dune\n`);   // true false
// Cost: one WeakMap lookup per call; the entry goes away when the code that holds the template does.
```

- The values (`"Dune"`, `"Emma"`) are not part of the key. Only the fixed text and its position in the code are.
- A template in a loop body is still one call site: every round gets the same array.

5. `shop.priceOf(currency, book)` needs `this`. Pass it to `books.map` with the currency already set to `"$"`.

```text
shop  = { taxPercent: 25, priceOf(currency, book) { … } }
books = Dune $12, Emma $8          wanted: [ 'Dune: $15', 'Emma: $10' ]
```

#### 1. Pass the Method by Name **this is lost**

`books.map(shop.priceOf)` hands over only the function. `map` calls it without an object, so `this` is `undefined` and reading `this.taxPercent` throws. The arguments are wrong too: the book arrives as `currency` and the index as `book`.

```javascript
// Approach: point-free method reference. Fails twice: no this, wrong argument order.
const shop = {
  taxPercent: 25,
  priceOf(currency, book) {
    return `${book.title}: ${currency}${book.price * (100 + this.taxPercent) / 100}`;
  },
};
const books = [{ title: "Dune", price: 12 }, { title: "Emma", price: 8 }];

try { books.map(shop.priceOf); } catch (err) { console.log(err.message); }   // Cannot read properties of undefined (reading 'taxPercent')
// Cost: none, it does not work.
```

#### 2. bind Fixes this and the First Argument **One call, two presets**

`shop.priceOf.bind(shop, "$")` returns a bound function. It always runs with `this = shop`, and `"$"` is placed before whatever the caller passes. `map` passes `(book, index, array)`, so the real call is `priceOf("$", book, index, array)`. The two extra arguments are ignored here. The bound function keeps a reference to `shop`, not a copy: a later change to `shop.taxPercent` is visible. And a bound `this` cannot be replaced by `call` or by a second `bind`.

```javascript
// Approach: partial application with bind (fixes this and the leading arguments).
const shop = {
  taxPercent: 25,
  priceOf(currency, book) {
    return `${book.title}: ${currency}${book.price * (100 + this.taxPercent) / 100}`;
  },
};
const books = [{ title: "Dune", price: 12 }, { title: "Emma", price: 8 }];

const inDollars = shop.priceOf.bind(shop, "$");
console.log(books.map(inDollars));                                   // [ 'Dune: $15', 'Emma: $10' ]
console.log(inDollars.name, shop.priceOf.length, inDollars.length);  // bound priceOf 2 1

// The arrow version does the same and can fix any argument position
const inEuros = (book) => shop.priceOf("€", book);
console.log(books.map(inEuros));                                     // [ 'Dune: €15', 'Emma: €10' ]

// bind holds the object, not a snapshot of it
shop.taxPercent = 0;
console.log(inDollars(books[0]));                                    // Dune: $12

// A bound this cannot be replaced
const sale = { taxPercent: 50 };
console.log(inDollars.call(sale, books[0]), inDollars.bind(sale)(books[0]));   // Dune: $12 Dune: $12

// Trap: map's index lands in the next free parameter
const label = (prefix, book, suffix = "") => `${prefix} ${book.title}${suffix}`;
console.log(books.map(label.bind(null, "Book:")));                   // [ 'Book: Dune0', 'Book: Emma1' ]
console.log(books.map((book) => label("Book:", book)));              // [ 'Book: Dune', 'Book: Emma' ]
// Cost: one bound function object; bind fixes only leading arguments and passes all extras through.
```

- Choose `bind` when you must fix `this` and the leading arguments in one step. Choose the arrow when the fixed argument is not the first, or when extra arguments from the caller must be cut off.
- The rule "a bound `this` wins over `call` and a second `bind`" is the precedence from [topic 20](#20-this-binding).

<a id="unit-5"></a>

## Unit 5 — Objects, Prototypes & Metaprogramming

What an object really is: properties with flags, a link to a prototype, and `class` syntax on top of both. It also covers copying, freezing, and intercepting object operations with `Proxy` and `Reflect`.

<a id="22-property-descriptors"></a>

## 22. Objects & Property Descriptors

### Theory

- **Data descriptor** `value`, `writable`, `enumerable`, `configurable` <!-- great -->
- **Accessor descriptor** `get`, `set`, `enumerable`, `configurable` <!-- great -->
- **Lock levels** `preventExtensions` < `seal` < `freeze` <!-- good -->
- **Inspect** `Object.getOwnPropertyDescriptor(obj, key)` <!-- great -->

In [topic 7](#7-objects-and-references) you used objects as simple key-value maps. A property is more than its value. The engine also keeps three yes/no flags for it. Together, the value and the flags are the **property descriptor**:

1. **`writable`:** can the value change?
2. **`enumerable`:** does the property show up in `Object.keys()` and `for...in`?
3. **`configurable`:** can the property be deleted, and can its flags change?

A property with a value is a **data property**. The other kind is an **accessor property**. It has no stored value. It has a `get` function that runs on every read, a `set` function that runs on every write, or both.

> **Key idea**
>
> `book.price = 12` creates a property with all three flags `true`. `Object.defineProperty` sets every flag you leave out to `false`.

> **Analogy** 🎬
>
> **Picture it — a museum display case**
>
> A normal property such as `{ price: 12 }` lies on an open table: all three flags are `true`. `Object.defineProperty()` puts it in a glass case. You can lock the case (`writable: false`), leave it off the inventory list (`enumerable: false`), or bolt it to the floor (`configurable: false`).

> **Diagram:** `descriptor-assign-vs-define` — Assignment Sets All Three Flags to true, defineProperty Sets Them to false. `book.price = 12` → `writable`, `enumerable`, `configurable` all `true`. `Object.defineProperty(book, "isbn", { value: "978-0" })` → all three `false`: no write, hidden from `Object.keys`, no delete.

#### Data descriptors, accessors, and freeze levels

Three built-in functions lock a whole object. Each level adds one more limit:

1. **`Object.preventExtensions(obj)`:** nobody can add a property. Existing properties can still be changed or deleted.
2. **`Object.seal(obj)`:** the same, and it also sets `configurable: false` on every property. Nobody can delete one. Values can still change.
3. **`Object.freeze(obj)`:** the same as `seal`, and it also sets `writable: false` on every data property. Values cannot change either.

All three work on one level only. An object stored inside a frozen object can still be changed.

> **Diagram:** `freeze-levels-table` — Three Lock Levels — Each One Forbids One More Thing. Three lock levels, each forbidding one more thing. `preventExtensions` → no adding; `seal` → also no deleting; `freeze` → also no changing values.

> **Diagram:** `freeze-shallow-nested` — freeze Locks One Level — the Object Inside Stays Open. `Object.freeze(config)`: `config.port = 1` → `TypeError`. `config.db.host = "evil"` → works, because `config.db` is a separate object that was never frozen.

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

// A getter runs on every read, a setter on every write: the setter can check the value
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
4. **Logic on read or write of one property?** Use `get` and `set`. For every property, see [topic 26](#26-proxy-and-reflect).

- **Best practice — Use `Object.freeze()` on shared config constants** In strict mode, which includes every ES module, a write to a frozen object throws a `TypeError` at once.
- **Anti-pattern — Assuming `Object.freeze()` is deep** Objects inside a frozen object can still be changed. Freeze each of them too.

> **Warning**
>
> In non-strict code, a write to a frozen or read-only property fails without any error. The value simply stays the same. Use ES modules or `"use strict"` so that the mistake throws.

> **Interview**
>
> `Object.defineProperty(obj, "k", { value: 1 })` sets every flag you leave out to **`false`**. Plain assignment, `obj.k = 1`, does the opposite: all three flags are `true`.

### Questions

1. Why doesn't `array.length` appear when you run `Object.keys([10, 20])`?

#### 1. Check the Enumerable Flag **Non-enumerable property**

When a property exists but a listing leaves it out, check its `enumerable` flag. Arrays define `length` with `enumerable: false`. `Object.keys()` returns only the object's own **enumerable** string keys, so it gives `['0', '1']`. `Object.getOwnPropertyNames([10, 20])` ignores the flag and returns `['0', '1', 'length']`. To see the flags of any property, call `Object.getOwnPropertyDescriptor(arr, "length")`.

2. Write `deepFreeze`, and say when you would not use it.

#### 1. Freeze Children First **Costly on large data**

Picture the data as a tree and visit every object in it. Freeze the object first, then call the same function on each of its values. Stop at primitives and at values that are already frozen. That second check also ends the walk on circular data, because an object you meet again is frozen by then. Freezing visits every object once, so on large data it costs time. Many teams freeze only in development and rely on the habit of not changing data in production.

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

3. What is the difference between `Object.preventExtensions`, `Object.seal` and `Object.freeze`? Show what each one still allows.

```text
Start from: const book = { title: "Dune", stock: 3 };
Try on each level: add a key, delete a key, change stock.
```

#### 1. Three Levels, Each Adds One Lock **Shallow at every level**

Think of three locks that are added one after the other. `preventExtensions` stops new keys. `seal` also stops deleting and reconfiguring. `freeze` also stops writing. Track two flags per property, `writable` and `configurable`, and one flag per object, extensible. All three levels are shallow: a nested object stays open.

```javascript
"use strict";
const attempt = (label, fn) => {
  try { fn(); console.log(label, "ok"); }
  catch (err) { console.log(label, err.constructor.name); }
};

const book = Object.seal({ title: "Dune", stock: 3 });
attempt("add   ", () => { book.price = 9; });      // add    TypeError
attempt("delete", () => { delete book.title; });   // delete TypeError
attempt("write ", () => { book.stock = 2; });      // write  ok

Object.freeze(book);
attempt("write ", () => { book.stock = 1; });      // write  TypeError
console.log(book.stock);                           // 2
console.log(Object.isSealed(book), Object.isFrozen(book));   // true true
```

- Outside strict mode the failed writes do nothing and report nothing. Modules and classes are always strict.
- To check a level, use `Object.isExtensible`, `Object.isSealed` and `Object.isFrozen`.

> **Interactive animation:** `q-21-seal-vs-freeze`

<a id="23-prototypes-and-chain"></a>

## 23. Prototypes & the Prototype Chain

### Theory

- **Internal link** `[[Prototype]]` (read via `Object.getPrototypeOf`) <!-- great -->
- **Delegation** Property lookup walks up the chain until `null` <!-- great -->
- **Own check** `Object.hasOwn(obj, key)` (ES2022) <!-- great -->
- **Avoid** Changing an object's prototype later (very slow in every engine) <!-- bad -->

JavaScript does not copy methods into every object. Each object has a hidden link, **`[[Prototype]]`**, to one other object, or to `null`. That other object is its **prototype**. The links form the **prototype chain**, and the chain ends at `null`.

1. **Reading walks up.** For `dev.greet`, the engine looks on `dev` first. If `greet` is not there, it follows the link to `proto`, then to `Object.prototype`, then reaches `null` and gives `undefined`.
2. **Writing stays on the object.** `dev.level = 3` creates or updates an **own property** on `dev`. The prototype does not change.
3. **Two exceptions for writes.** If the chain has a **setter** for that name, the setter runs. If the chain has a **read-only** property with that name, the write fails: a `TypeError` in strict mode.

> **Key idea**
>
> Objects do not hold copies of inherited methods. They hold a link, and every lookup follows the links at the moment of the read.

> **Analogy** 🎬
>
> **Picture it — a help-desk escalation chain**
>
> You ask first-level support (`dev`) for `greet`. They do not know it, so they pass you to second level (`proto`), who has the answer. If nobody up to the head of the company (`Object.prototype`) knows, the chain ends at `null` and you get `undefined`.

> **Diagram:** `prototype-lookup-walk` — dev.greet Is Not on dev — the Lookup Follows [[Prototype]] to Find It. `dev.greet` is found through `[[Prototype]]`. `dev` (no `greet`) → `proto` (found) → it runs with `this` = `dev`. A missing name walks to `Object.prototype` → `null` → `undefined`.

> **Diagram:** `prototype-write-own` — A Read Walks Up the Chain, a Write Stays on the Object. Read `dev.level` → not on `dev` → found on `proto`: `1`. Write `dev.level = 3` → new own property on `dev`; `proto.level` is still `1`.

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

- **Best practice — Use a `Map` or `Object.create(null)` when keys come from users** An object with a `null` prototype inherits nothing, so keys such as `toString` or `__proto__` cannot hit an inherited property. This blocks **prototype pollution**: input that changes `Object.prototype` and so changes every object.
- **Anti-pattern — Adding methods to `Array.prototype` or `Object.prototype`** Every script on the page sees the change. It can break libraries, and it can clash with a method that a later ECMAScript version adds under the same name.

> **Warning**
>
> Do not change the prototype of an existing object with `Object.setPrototypeOf` or `__proto__`. It is very slow in every engine, and it also slows the code that uses the object afterwards. Choose the prototype when you create the object: `Object.create(proto)` or a class.

> **Interview**
>
> Keep two things apart. **`Person.prototype`** is a normal property of the function `Person`. It is the object that `new Person()` gives to each new object as its prototype. **`Object.getPrototypeOf(Person)`** is the prototype of the function itself, which is `Function.prototype`.

#### How `instanceof` decides

`value instanceof Class` walks up the prototype chain of `value` and looks for the object `Class.prototype`. It asks about **links**, not about who created the object. So an array that comes from another iframe gives `false` for `instanceof Array`: that iframe has its own `Array` with its own `Array.prototype`. Use `Array.isArray(value)` and `Error.isError(value)` for values that may come from elsewhere.

> **Diagram:** `instanceof-walks-chain` — instanceof Looks for Class.prototype on the Chain. `rex` → `Dog.prototype` → `Animal.prototype` → `Object.prototype` → `null`. `rex instanceof Animal` is `true` because `Animal.prototype` is on the path. An object made with `Object.create(null)` has an empty path, so `instanceof Object` is `false`.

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

Follow one object through the call. First, the engine creates a new empty object. Second, it links the object's `[[Prototype]]` to `Person.prototype`, so the object can find the shared methods. Third, it runs `Person` with `this` set to the new object, so `this.name = name` writes to it. Fourth, it returns the new object. Edge case: if the constructor itself returns an object or a function, `new` gives you that value. A returned primitive such as `5` is ignored.

2. Why is `Object.hasOwn(obj, key)` preferred over `obj.hasOwnProperty(key)`?

#### 1. Call the Static Method **Works on null prototype**

`obj.hasOwnProperty` is itself an inherited method. It comes from `Object.prototype`. An object made with `Object.create(null)` does not inherit it, and neither does the result of `Object.groupBy()`. There, `obj.hasOwnProperty(key)` throws a `TypeError`, because the method is missing. An object can also define its own `hasOwnProperty` that does something else. `Object.hasOwn(obj, key)` is called on `Object`, not on `obj`, so it works in both cases.

3. Write your own version of `new`.

#### 1. Rebuild the Four Steps **Nothing magic inside**

Rebuild the four steps of question 1 with ordinary functions. `Object.create(Constructor.prototype)` does steps 1 and 2: a new object with the right link. `Constructor.apply(obj, args)` does step 3. The last line does step 4: keep the constructor's own return value if it is an object, and use `obj` otherwise. This short version leaves out two details of the real `new`: a constructor that returns a function, and classes, which refuse to run without `new`.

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

<a id="24-classes-and-private-fields"></a>

## 24. Classes, Inheritance & Private Fields

### Theory

- **What a class is** Shorter syntax for prototypes plus a constructor <!-- great -->
- **Private fields** `#balance` (the engine blocks outside access) <!-- great -->
- **Inheritance** `extends` + `super()` before `this` <!-- good -->
- **Hoisting** Name is hoisted but in the TDZ, like let <!-- ok -->

A `class` is a shorter way to write what [topic 23](#23-prototypes-and-chain) showed with prototypes. An **instance** is one object made with `new`.

1. **Methods** written in `class Account` are stored once, on `Account.prototype`. All instances share them. They are not enumerable.
2. **Fields** such as `owner` are stored on each instance.
3. **Private fields and methods** start with `#`, as in `#balance`. Only code inside the class body can use them. Writing `acc.#balance` outside the class is a `SyntaxError`, so the code does not even start. Private fields never show up in `Object.keys()` or `JSON.stringify()`.

> **Key idea**
>
> Fields belong to each instance. Methods live once on the prototype. `#` names can be used only inside the class that declares them.

> **Diagram:** `class-fields-vs-prototype` — Each Instance Owns Its Fields — All Instances Share the Methods. `acc` (`owner`, `#balance: 150`) and `bob` (`owner`, `#balance: 20`) each keep their own fields → both link through `[[Prototype]]` to one `Account.prototype` holding `deposit()` and `get balance`.

> **Analogy** 🎬
>
> **Picture it — a bank vault vs a sticky note saying "Do Not Touch"**
>
> The old name `_balance` was only a sticky note. Any caller could still read or change `acc._balance`. `#balance` is a real vault door. Only the methods written inside `class Account` have the key.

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

- **Best practice — Prefer composition over long `extends` chains** Keep class trees one or two levels deep. Share other behaviour through helper objects or functions.
- **Anti-pattern — Using `this` in a subclass `constructor` before `super()`** In a subclass, the parent constructor creates the object. Until `super()` has run there is no `this`, and touching it throws a `ReferenceError`.

> **Interview**
>
> Three facts set classes apart from the old constructor functions. A class body always runs in **strict mode**. Class methods are **not enumerable**. Calling a class without `new` throws a `TypeError`.

#### In which order does a new object get built?

> **Interactive animation:** `class-init-order` — rendered by the page script in the HTML version.

`new Child()` runs in a fixed order. First the parent's fields are set and the parent constructor runs. Only after `super()` returns are the child's fields set. Then the rest of the child constructor runs. So the parent is finished before the child's fields exist. If the parent constructor calls a method that the child overrides, that method reads the child's fields as `undefined`.

> **Diagram:** `class-build-order` — The Parent Is Built First — the Child's Fields Come After super(). `new Child()` → `Base` constructor runs → it calls `describe()`, which is the child's version → `this.label` is still `undefined` → `super()` returns → `label = "ready"` is set.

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

1. **`static`** members belong to the class itself, not to its instances: `Temperature.fromF(212)`. They suit constants and **factory methods**, which are methods that build an instance for you.
2. **`static { ... }`** blocks run once, when the class is created.
3. **`#name in obj`** is `true` only if `obj` has that private field, so it tells you whether this class built the object.
4. **Getters** compute a value on every read. **Setters** can check a value before they store it.

> **Diagram:** `class-static-vs-instance` — static Members Live on the Class, Not on Each Instance. `Temperature` holds `fromF()`, `count` and `#count: 1` → `Temperature.prototype` holds `get celsius` → the instance `t` holds only `#celsius: 100`. `t.fromF` is `undefined`.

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

No. A `#` name works only between the braces of the class that declares it. A subclass is written in other braces, so `this.#privateField` there is a `SyntaxError`. JavaScript has no "protected" level. If subclasses need the value, give the parent a getter or a method that returns it. That also lets the parent decide whether subclasses may change it.

2. You pass `counter.increment` as a callback and get `TypeError: Cannot read properties of undefined (reading '#n')`. Why?

#### 1. Keep this With Arrows **Detached method loses this**

The message says the code read `#n` from `undefined`, so `this` is `undefined`. Passing `counter.increment` copies only the function. The link to `counter` is lost, as in [topic 20](#20-this-binding). There are two fixes. Pass an arrow function that makes the call with the dot: `() => counter.increment()`. Or declare the method as an arrow **field**, which keeps `this` for good. The field costs one function per instance. A normal method is shared by all instances.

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

A class can extend only one parent, so `extends` alone cannot share `age()` between `Note` and `Photo`. One answer is composition: put the behaviour in a helper object that both classes hold. The other is a **mixin**: a function that takes a class and returns a new subclass of it with extra fields and methods. `Timestamped(Note)` and `Timestamped(Photo)` are two different classes with the same additions. Keep mixins small, because two mixins with the same method name silently override each other.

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

<a id="25-copying-and-immutability"></a>

## 25. Copying, Immutability & Equality Deep Dive

### Theory

- **Shallow copy** `{ ...obj }`, `Object.assign()`, `[...arr]` <!-- good -->
- **Deep copy** `structuredClone(obj)` (built in) <!-- great -->
- **SameValue** `Object.is(a, b)` (NaN equals NaN, +0 differs from -0) <!-- great -->
- **Clone limits** `structuredClone` cannot clone functions or DOM nodes <!-- ok -->

In [topic 10](#10-destructuring-rest-spread) you saw that spread (`{ ...a }`, `[...arr]`) copies only the top level. This is a **shallow copy**: the objects and arrays inside are not copied, so the copy and the original share them. A **deep copy** also copies everything inside.

The built-in **`structuredClone()`** makes a deep copy. It handles nested objects, arrays, `Date`, `Map`, `Set`, `RegExp`, `ArrayBuffer` and circular references (an object that points back to itself). The old trick `JSON.parse(JSON.stringify(x))` loses data: a `Date` becomes a string, `undefined` properties vanish, and a `BigInt` or a cycle throws.

> **Key idea**
>
> A copy is independent only down to the level you copied. Below that level, both names point at the same object.

> **Diagram:** `shallow-vs-structured-clone` — push(30) Leaks Through a Shallow Copy, Not a Deep One. Shallow: `orig.scores` and `shallow.scores` point to one array, so `push(30)` changes both. Deep: `structuredClone` makes two arrays, so `orig` stays `[10, 20]`.

> **Analogy** 🎬
>
> **Picture it — copying a folder of shortcuts vs copying the actual files**
>
> A shallow copy (`{ ...orig }`) copies the outer folder. Every folder inside it is still a shortcut to the original. `structuredClone()` copies every folder and file inside as well.

> **Interactive animation:** `copy-depth` — rendered by the page script in the HTML version.

```javascript
const orig = { name: "Ada", scores: [10, 20] };

// A shallow copy shares the inner `scores` array
const shallow = { ...orig };
shallow.scores.push(30);
console.log(orig.scores);                // [ 10, 20, 30 ]

// structuredClone() makes a separate deep copy
const deep = structuredClone(orig);
deep.scores.push(99);
console.log(orig.scores, deep.scores);   // [ 10, 20, 30 ] [ 10, 20, 30, 99 ]

// Object.is() differs from === in two cases: NaN, and +0 against -0
console.log(Object.is(NaN, NaN), Object.is(+0, -0));   // true false
```

#### When to Use It & How to Approach Problems with It

1. **Only top-level changes?** A spread copy is enough. Nested changes need a copy of each level or a deep copy.
2. **Need a full copy of data?** Use `structuredClone`. It handles `Date`, `Map`, `Set` and cycles.
3. **Copying functions or class instances?** `structuredClone` throws on functions and drops the prototype. Write a clone method.
4. **Comparing by content?** Walk the keys recursively and compare the end values with `Object.is`.

- **Best practice — Use `structuredClone()` to deep-copy data** It is built into browsers and into Node.js since version 17. It handles circular references and keeps `Map`, `Set` and `Date`.
- **Anti-pattern — Using `JSON.parse(JSON.stringify(obj))` as a deep copy** A `Date` becomes a string. `Map`, `Set` and `RegExp` become `{}`. `Infinity` and `NaN` become `null`. `undefined` properties vanish. A cycle or a `BigInt` throws.

> **Diagram:** `json-vs-structured-clone` — The JSON Round Trip Loses Types — structuredClone Keeps Them. One order with a `Date`, a `Set`, `NaN` and `undefined`. JSON: string, `{}`, `null`, gone. `structuredClone`: `Date`, `Set`, `NaN`, `undefined`.

> **Warning**
>
> `structuredClone` copies data, not behaviour. A function or a DOM node anywhere in the value makes it throw a `DataCloneError`. An instance of your own class comes back as a plain object without its methods.

> **Interview**
>
> JavaScript has four ways to compare two values. `==` (loose equality) converts the types first. `===` (strict equality) does not convert, but `NaN !== NaN` and `+0 === -0`. `Object.is()` (the SameValue rule) says `NaN` equals `NaN` and `+0` differs from `-0`. `Map` keys, `Set` values and `includes()` use SameValueZero: `NaN` equals `NaN`, and `+0` equals `-0`.

> **Diagram:** `equality-nan-and-zero` — The Equality Rules Disagree Only on NaN and Signed Zero. `NaN` with `NaN`: `===` false, `Object.is` true, SameValueZero true. `+0` with `-0`: `===` true, `Object.is` false, SameValueZero true. For every other pair, such as `1` with `1`, all three agree.

### Questions

1. What happens if you pass an object containing a function to `structuredClone()`?

#### 1. Rebuild Functions Separately **Throws DataCloneError**

It throws. The error is a `DOMException` with the name `DataCloneError`. `structuredClone` can copy data only, and a function is code plus the variables it closes over, which cannot be copied. One function anywhere inside the value is enough to fail the whole call. So copy the data part on its own, and attach the functions to the copy afterwards. Wrap the call in `try` / `catch` when the value comes from code you do not control.

2. What does `structuredClone` lose when you copy an instance of your own class?

#### 1. Write a Clone Method **Prototype and methods gone**

Compare what an instance holds with what a plain object holds. `structuredClone` copies the public own properties, and the result is a plain object. The prototype is not copied, so the methods and the getters defined in the class are gone, and `instanceof` gives `false`. Private `#` fields are not copied either. A getter defined on the object itself becomes a plain value. So give the class its own `clone()` method, which builds a real instance with `new`.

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

Compare two values the way you would compare two trees. First try `Object.is`. It settles primitives, including `NaN`, and it also settles the case where both names point at the same object. Two different objects are equal when they are the same kind (both arrays or both plain objects), have the same number of keys, and every key is equal by the same test. Check `Object.hasOwn(b, k)` too, or `{ a: undefined }` would equal `{ b: 1 }`. This version loops forever on cycles and ignores `Map` and `Date`. In real code use `isDeepStrictEqual` from `node:util` or a tested library, which handle those.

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

<a id="26-proxy-and-reflect"></a>

## 26. `Proxy` & `Reflect`

### Theory

- **Traps** Intercept `get`, `set`, `has`, `deleteProperty`, `apply` and 8 more <!-- great -->
- **Forwarding** Do the default work with the matching `Reflect` method <!-- great -->
- **Real-world use** Vue 3 reactivity, validation, mocking, negative indexing <!-- great -->
- **Overhead** Slower than direct property access in hot loops <!-- ok -->

A **`Proxy`** is an object that stands in front of another object, the **target**. You give it a **handler**: an object whose methods are called **traps**. A trap runs in place of one basic operation on the target:

1. `get` runs on a property read, and `set` on a write.
2. `has` runs on `key in obj`, and `deleteProperty` on `delete`.
3. `apply` runs when the target is a function and you call it.

There are 13 traps in all. An operation without a trap goes straight to the target.

A getter or setter ([topic 22](#22-property-descriptors)) covers one property name that you know in advance. A `Proxy` covers *every* property, including keys that do not exist yet.

Inside a trap, do the normal work with **`Reflect`**. It has one method for each trap, with the same name and the same arguments: `Reflect.get`, `Reflect.set` and so on. Pass the last argument, `receiver`, along. It is the object the operation was started on, usually the proxy. With it, a getter on the target runs with `this` set to the proxy.

> **Key idea**
>
> A trap sees only the operations that go through the proxy. Code that holds the target itself skips every trap.

> **Diagram:** `proxy-set-trap` — Every Write Passes the set Trap Before It Reaches the Target. `validated.age = 31` → `set` trap check passes → `Reflect.set` writes the target. `validated.age = -5` → check fails → `RangeError`, target stays `31`.

> **Analogy** 🎬
>
> **Picture it — a security checkpoint in front of a vault**
>
> Every visitor who wants to read or change something in the vault (`target`) must pass the guard (`handler`). The guard can check, log, change or refuse the request. When the guard agrees, the request goes through the official window (`Reflect`).

> **Diagram:** `proxy-catches-every-key` — A Setter Guards One Name — a Proxy Guards Every Name. Setter on `price`: `book.price = -1` is checked, but `book.stock = -1` and the new key `book.sale = -1` go straight in. Proxy `set` trap: all three writes pass the same check.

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
3. **The target has `#` fields?** Calls through a proxy can throw a `TypeError`. See [topic 24](#24-classes-and-private-fields).
4. **Code in a hot loop?** A proxy is slower than direct property access, so measure before you keep it there.

- **Best practice — Return `Reflect.set(obj, prop, val, receiver)` from a `set` trap** The return value tells the engine whether the write worked. If you forget `return`, the trap returns `undefined`. In strict mode the assignment then throws a `TypeError`, although the value was written.
- **Anti-pattern — Wrapping an object that has `#private` fields in a `Proxy`** A private field belongs to one exact object, and the proxy is a different object. A method called through the proxy runs with `this` set to the proxy and throws `TypeError: Cannot read private member #x from an object whose class did not declare it`. Bind the method to the target in the `get` trap to avoid this.

> **Warning**
>
> A proxy and its target are two different objects: `proxy === target` is `false`. Hand out only the proxy. Any code that keeps the target can read and write it with no trap running.

> **Interview**
>
> Why write `Reflect.get(target, prop, receiver)` and not `target[prop]`? Suppose the target has a getter `total` that reads `this.price`. With `target[prop]`, `this` inside the getter is the target, so the read of `price` skips the proxy. With `receiver`, `this` is the proxy, so the `get` trap also sees the read of `price`.

### Questions

1. Add Python-style negative array indexing using a `Proxy`

In Python, `letters[-1]` is the last item. Make the same work for a JavaScript array with a `Proxy`.

#### 1. Intercept the Get Trap **`arr[-1]` works**

`letters[-1]` is a property read with the key `"-1"`, and a `get` trap sees every read. Property keys reach the trap as strings, so turn the key into a number first. If it is a negative whole number, read index `target.length + idx`: for three items, `-1` becomes `2`. Pass every other key on with `Reflect.get`, so `length` and `map` still work. Edge case: `Number(prop)` throws for symbol keys, which `for...of` and spread use. Add `typeof prop === "string"` to the check before you use this in real code.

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

> **Interactive animation:** `q-25-negative-index`

2. Build a tiny reactive object: run a function again whenever a value it uses changes.

#### 1. Track Reads, Rerun on Set **The idea behind Vue**

Vue 3 builds its reactive objects on this idea. Track two things: which function is running now, and which functions have read each key. `effect(fn)` stores `fn` in `activeEffect` and runs it. While it runs, the `get` trap adds it to the readers of every key it reads. Later, the `set` trap writes the value and then runs the readers of that key again. A key that nobody read has no readers, so writing `state.name` runs nothing.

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

3. You wrap the shop's stock `Map` in a logging `Proxy`. The first `get("Dune")` throws a `TypeError`. Why, and how do you fix it?

```text
const stockByTitle = new Map([["Dune", 3], ["Emma", 0]]);
logged.get("Dune")   ->  TypeError: Method Map.prototype.get called on incompatible receiver
```

#### 1. Forward With Reflect Only **Throws on Map**

A `Map` keeps its entries in an **internal slot**, a hidden storage place that only the real `Map` object has. The proxy is a different object, so it has no such slot. Follow `this`: the trap returns the real `get` method, but the call `logged.get("Dune")` runs it with `this` set to the proxy. The method looks for the slot on the proxy and throws. A `Date`, a `Set` and a class with `#` fields fail in the same way.

```javascript
// Forward every read through Reflect.get. Fine for plain objects, not for a Map.
const stockByTitle = new Map([["Dune", 3], ["Emma", 0]]);

const logged = new Proxy(stockByTitle, {
  get(target, key, receiver) {
    console.log("read", String(key));                 // read get
    return Reflect.get(target, key, receiver);        // receiver is the proxy
  },
});

try {
  // this is logged here, and logged has no Map storage
  logged.get("Dune");
} catch (err) {
  console.log(err.name + ":", err.message);
}
// read get
// TypeError: Method Map.prototype.get called on incompatible receiver #<Map>

class Cart {
  #items = ["Dune"];
  count() { return this.#items.length; }
}
try {
  new Proxy(new Cart(), {}).count();                  // even an empty handler fails
} catch (err) {
  console.log(err.message);   // Cannot read private member #items from an object whose class did not declare it
}
// Cost: nothing extra per read, but every method that needs hidden storage throws.
```

#### 2. Bind Methods to the Target **Works, with a cost**

Give the method the object that owns the storage. Read the property with the target as the receiver, and when the value is a function, return it bound to the target. Now `this` inside `get` is the real `Map`. Watch one edge: code that runs inside a bound method talks to the target directly, so the proxy does not see what it reads or writes there.

```javascript
// Read with the target as receiver, and bind methods to the target.
const stockByTitle = new Map([["Dune", 3], ["Emma", 0]]);

const watch = (target) => new Proxy(target, {
  get(obj, key) {
    console.log("read", String(key));
    const value = Reflect.get(obj, key, obj);         // getters such as size need the real object
    return typeof value === "function" ? value.bind(obj) : value;
  },
});

const stock = watch(stockByTitle);
console.log(stock.get("Dune"));
// read get
// 3
console.log(stock.size);
// read size
// 2
stock.set("Ulysses", 5);                              // read set
console.log(stockByTitle.get("Ulysses"));             // 5
// Cost: one new bound function per method read. Cache them in a Map if the code is hot.
```

- The same fix works for `Date`, `Set` and classes with `#` fields.
- For your own class there is a second way: wrap first, then let the class keep its private data in a `WeakMap` keyed by the target. Most code does not need that.

> **Interactive animation:** `q-25-proxy-internal-slots`

<a id="unit-6"></a>

## Unit 6 — Built-in Collections, Iteration & Data

The built-in tools beyond plain objects and arrays: `Map` and `Set`, symbols, iterators and generators, numbers and binary data, regular expressions, dates, JSON and `Intl` formatting.

<a id="27-map-set-weak-collections"></a>

## 27. `Map`, `Set`, `WeakMap` & `WeakSet`

### Theory

- **`Map`** Any key type, fast lookup, insertion-ordered <!-- great -->
- **`Set`** Unique values + ES2025 `union`/`intersection`/`difference` <!-- great -->
- **`WeakMap` / `WeakSet`** Keys held weakly (no GC leaks) <!-- great -->
- **Equality** SameValueZero (`NaN` matches `NaN`) <!-- good -->

A plain object `{}` takes only strings and symbols as keys. It also inherits keys such as `"toString"` and `"constructor"` from its prototype, so a lookup can find something you never stored. Four built-in collections fix this.

1. **`Map`** stores key-value pairs. Any value can be a key, including an object or a function. `.size` gives the count directly. The specification asks for lookups that are faster than checking every entry. Engines use hash tables, so treat `get`, `set`, `has` and `delete` as `O(1)`.
2. **`Set`** stores each value once, and `.has()` is a fast lookup. ES2025 added set maths: `.union()`, `.intersection()`, `.difference()`, `.symmetricDifference()`, `.isSubsetOf()`, `.isSupersetOf()` and `.isDisjointFrom()`.
3. **`WeakMap`** and **`WeakSet`** hold their keys *weakly*. A key must be an object (or a symbol that was not made with `Symbol.for`). When nothing else refers to the key, the garbage collector may free the key and its entry. Use them to attach data or a cache to a DOM node without leaking memory.
4. All four compare keys with **SameValueZero**. It works like `===`, except that `NaN` equals `NaN`.

> **Diagram:** `map-vs-weakmap-reachability` — After user = null, Map Keeps the Object Alive — WeakMap Does Not. After `user = null`: a `Map` entry still holds `{ id: 1 }` strongly (size 1) → a `WeakMap` entry holds it weakly, so the garbage collector may free both.

> **Interactive animation:** `weakmap-release` — rendered by the page script in the HTML version.

> **Key idea**
>
> A `Map` or a `Set` keeps everything you put in until you delete it. A `WeakMap` entry lives only as long as its key object.

> **Analogy** 🎬
>
> **Picture it — coat-check tags that disappear when the guest leaves**
>
> A `Map` holds a guest's coat forever, even after the guest has left the building. Forget to `.delete()` it and you have a memory leak. A `WeakMap` is a coat-check that clears itself: once the guest has left (no references to the object remain), the coat is thrown out at the next clean-up.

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

> **Diagram:** `set-ops-two-sets` — Three Set Methods, Three Parts of the Same Two Sets. `a = {1, 2, 3}`, `b = {2, 3, 4}` → `union` takes all four values, `intersection` the shared `2, 3`, `difference` only `1`.

> **Warning**
>
> An object key matches only the very same object. `map.get({ id: 1 })` builds a new object, so it returns `undefined` even when a key with the same content is stored. Keep the original object, or use its `id` as the key.

#### When to Use It & How to Approach Problems with It

1. **Keys added and removed all the time, or keys that are objects?** Use a `Map`.
2. **Asking "have I seen this?" again and again?** Use a `Set` and `has`, not `includes` on an array.
3. **Extra data about an object you do not own, such as a DOM node?** Use a `WeakMap`, so the entry can be freed with the object.
4. **Need to list the entries or count them?** A `WeakMap` cannot do that. Use a `Map` and delete entries yourself.

- **Best practice — Use `Map` for dictionaries that change and `Set` for "is it in there?" checks** `set.has(x)` is `O(1)`. `array.includes(x)` walks the array, which is `O(n)`.
- **Anti-pattern — Trying to loop over a `WeakMap` or read its `.size`** Nobody can predict when the garbage collector runs, so a list of keys would change at random moments. That is why `WeakMap` and `WeakSet` have no `.size`, no `.keys()` and no loop.

> **Interview**
>
> When should you choose a plain object `{}` over `Map`? Use `{}` for a record with a fixed set of fields that you pass to `JSON.stringify()` or destructure. Use `Map` for a table whose keys are added and deleted often, are not strings, or come from users you do not trust.

#### Grouping and filling in missing entries

`Map.groupBy(list, fn)` (ES2024) sorts a list into groups. The group key is whatever `fn` returns, and it can be any value, including an object.

`getOrInsert(key, value)` and `getOrInsertComputed(key, fn)` (ES2026) return the value stored under a key. If the key is missing, they store a default first. They replace the usual "check, then set" lines. Node.js 26 has both. The loop below writes the check by hand, so it also runs on older engines.

> **Diagram:** `map-groupby-cities` — Map.groupBy Sends Each Order to the List of Its City. Three orders (`Oslo 5`, `Pune 9`, `Oslo 2`) → the callback returns the city → `Oslo → [5, 2]`, `Pune → [9]`.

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

How do you remove the duplicates from an array of primitives in one line and keep the order of first appearance?

#### 1. Spread a Set **Order preserved**

A `Set` keeps each value once and remembers the order in which values first arrived. So pass the array to `new Set(arr)` and spread the set back into an array: `[...new Set(arr)]`. Picture each value at a door that lets it in only the first time. This works for primitives. Two objects with the same content are two different values, so both stay.

```javascript
console.log([...new Set([3, 1, 2, 1, 3])]);   // [ 3, 1, 2 ]
```

2. Build an LRU cache with a `Map`

Build an LRU cache with a `Map`. LRU means "least recently used": when the cache is full, it drops the item that was used longest ago.

#### 1. Reinsert on Every Use **O(1) per step**

A `Map` remembers insertion order. Picture it as a queue with the oldest key at the front and the newest at the back. Deleting a key and setting it again moves it to the back, so the first key is always the one to drop. Watch one detail: `set` on an existing key keeps its old place, so delete first. Every step is `O(1)`.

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

3. Ada and Lin each have a wish list. Which books are on both lists, and which are only on Ada's?

```text
Ada: Dune, Emma, Ulysses
Lin: Emma, Hamlet, Dune
Both: Dune, Emma        Only Ada: Ulysses
```

#### 1. Filter With includes **O(n × m) checks**

The first idea is to walk Ada's list and ask `includes` on Lin's list for each title. It is correct. Count the work, though: `includes` scans Lin's list from the start every time. With 3 and 3 titles that is 7 comparisons here. With 10,000 and 10,000 it can be 100 million.

```javascript
// For each of Ada's titles, scan Lin's whole list.
const ada = ["Dune", "Emma", "Ulysses"];
const lin = ["Emma", "Hamlet", "Dune"];

let comparisons = 0;
const linHas = (title) => lin.some((other) => { comparisons++; return other === title; });

console.log(ada.filter((title) => linHas(title)));    // [ 'Dune', 'Emma' ]
console.log(comparisons);                             // 7
// Cost: O(n × m) time. Fine for a handful of items, slow for big lists.
```

#### 2. Use the Set Methods **One lookup per item**

Put each list in a `Set`. A `Set` answers `has` in constant time on average, so `intersection` needs one lookup per title, not one scan. The Set methods (ES2025) return a **new** `Set` and leave both inputs alone. `intersection` walks the smaller of the two sets, and the result keeps that set's order.

```javascript
// One hash lookup per title, using the ES2025 Set methods.
const ada = new Set(["Dune", "Emma", "Ulysses"]);
const lin = new Set(["Emma", "Hamlet", "Dune"]);

console.log([...ada.intersection(lin)]);          // [ 'Dune', 'Emma' ]
console.log([...ada.difference(lin)]);            // [ 'Ulysses' ]
console.log([...ada.union(lin)]);                 // [ 'Dune', 'Emma', 'Ulysses', 'Hamlet' ]
console.log([...ada.symmetricDifference(lin)]);   // [ 'Ulysses', 'Hamlet' ]

// Yes-or-no questions about two sets
console.log(new Set(["Emma"]).isSubsetOf(ada));           // true
console.log(ada.isDisjointFrom(new Set(["Hamlet"])));     // true

// The argument only needs size, has() and keys(). A Map has all three.
const stockByTitle = new Map([["Dune", 3], ["Hamlet", 2]]);
console.log([...ada.intersection(stockByTitle)]);         // [ 'Dune' ]
// Cost: O(n + m) time, and one extra Set for the result.
```

- An array is not accepted as the argument: `ada.intersection(["Dune"])` throws a `TypeError`. Wrap it in `new Set(...)` first.
- A `Set` compares objects by identity. Two book objects with the same `id` are two different members, so put the ids in the sets.

> **Interactive animation:** `q-26-wish-lists`

<a id="28-symbols"></a>

## 28. Symbols & Well-Known Symbols

### Theory

- **Uniqueness** Every `Symbol("x")` is globally unique <!-- great -->
- **Hidden from** `Object.keys()`, `for...in`, `JSON.stringify()` <!-- good -->
- **Well-known** `Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag` <!-- great -->
- **Shared registry** `Symbol.for("key")` (cross-realm) <!-- ok -->

A **`Symbol`** is a primitive value that is unique. `Symbol("id") === Symbol("id")` is `false`: the text `"id"` is only a label for debugging. Symbols have two jobs.

1. **Keys that cannot clash.** A symbol key never collides with a string key or with another symbol. `Object.keys()`, `for...in` and `JSON.stringify()` skip it. Use it to attach your own data to an object without touching its normal properties.
2. **Hooks into the language.** JavaScript looks for certain **well-known symbols** to decide how an object behaves. Examples are `Symbol.iterator`, `Symbol.asyncIterator` and `Symbol.toPrimitive`. Give any object a `[Symbol.iterator]()` method and it works with `for...of`, spread `[...obj]` and destructuring.

> **Diagram:** `symbol-iterator-hook` — [...range] Works Because range Has a Symbol.iterator Method. `[...range]` → `range[Symbol.iterator]()` → iterator object → `next()` gives 1, 2, 3, then `done: true` → `[1, 2, 3]`.

> **Interactive animation:** `symbol-iterator` — rendered by the page script in the HTML version.

> **Key idea**
>
> Every `Symbol()` call makes a new value. Only code that holds that value can use it as a key, so two pieces of code can never pick the same key by accident.

> **Analogy** 🎬
>
> **Picture it — a standard USB port on your own hardware**
>
> `for...of` and `[...x]` do not care what kind of object you built. They only look for the `[Symbol.iterator]` port. Add that method to your own `Range` or `Tree` class and every built-in feature knows how to read values out of it.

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

> **Warning**
>
> A symbol does not turn into text by itself. A template literal that contains a symbol throws a `TypeError`, and so does `"" + Symbol("id")`. Call `.toString()` (gives `"Symbol(id)"`) or read `.description` (gives `"id"`).

#### `await using`: cleanup that must be awaited

Some cleanup takes time: closing a database connection, flushing a file. For these, give the object a `[Symbol.asyncDispose]()` method and declare it with `await using`. The `await` in the name does not wait when the variable is created. It waits at the **end of the block**, for the cleanup to finish.

1. `await using` works where `await` works: in an `async` function and at the top level of a module.
2. It looks for `[Symbol.asyncDispose]()` first. If the object has only `[Symbol.dispose]()`, it uses that.
3. You can mix `using` and `await using` in one block. All cleanups run in **reverse** order of the declarations, one after the other.
4. A value of `null` or `undefined` is allowed and is skipped. This helps with a resource that is optional.

```javascript
const connect = (name) => {
  console.log("open", name);                              // open orders-db
  return {
    name,
    async [Symbol.asyncDispose]() {
      await new Promise((resolve) => setTimeout(resolve, 10));   // closing takes time
      console.log("closed", name);                        // closed orders-db
    },
  };
};

async function saveOrder() {
  await using db = connect("orders-db");
  using lock = { [Symbol.dispose]() { console.log("unlock cart"); } };   // unlock cart
  console.log("saving the order for Ada");                // saving the order for Ada
  return "saved";
}

console.log(await saveOrder());                           // saved
// Order of the lines: open orders-db, saving the order for Ada, unlock cart, closed orders-db, saved
```

> **Diagram:** `await-using-timeline` — The Block Ends, Then Cleanups Run Last-Declared First. `db` is declared first and `lock` second → the body runs → `lock` is released → the function waits for `db` to close → only then the caller gets `"saved"`.

The status of this feature: explicit resource management is a finished TC39 proposal and is expected in ES2027. It runs in Node.js 26.15.1, where every snippet of this part was run.

#### `DisposableStack`: collect cleanups, hand them over

`using` ties a resource to one block. Sometimes that is too rigid: the number of resources is not known in advance, or a function must open several and give them to its caller. A **`DisposableStack`** is a container of cleanups. It is itself disposable, so you declare it with `using`. When it is disposed, it runs everything it holds, last added first.

1. **`stack.use(resource)`** adds an object that has `[Symbol.dispose]()` and returns it.
2. **`stack.adopt(value, onDispose)`** adds a value that has no dispose method, with the function that cleans it up.
3. **`stack.defer(fn)`** adds a plain cleanup function, like `defer` in Go.
4. **`stack.move()`** moves all cleanups into a new stack and returns it. The old stack is now empty and marked as disposed.
5. **`stack.dispose()`** runs the cleanups by hand. `stack.disposed` tells you if that has happened.

```javascript
function openShop() {
  using stack = new DisposableStack();
  const db = stack.use({ name: "db", [Symbol.dispose]() { console.log("close db"); } });
  const timer = stack.adopt(setInterval(() => {}, 1000), (id) => {
    clearInterval(id);
    console.log("stop timer");
  });
  stack.defer(() => console.log("delete temp file"));
  console.log("shop is open");
}
openShop();
// shop is open
// delete temp file
// stop timer
// close db
```

> **Diagram:** `disposable-stack-order` — A DisposableStack Runs Its Cleanups Last-In, First-Out. Added: `use(db)`, `adopt(timer)`, `defer(delete temp file)` → the block ends → run: delete temp file, stop timer, close db.

`move()` solves a common problem: a function opens two resources, and the second one fails. Everything that was opened so far must be closed. If all goes well, nothing must be closed, and the caller becomes the owner.

```javascript
function openBoth(cacheIsDown) {
  // On success, move() hands every cleanup to the caller. On an error, the stack runs them.
  using stack = new DisposableStack();
  stack.use({ [Symbol.dispose]() { console.log("close db"); } });         // close db
  if (cacheIsDown) throw new Error("cache is down");
  stack.use({ [Symbol.dispose]() { console.log("close cache"); } });      // close cache
  return stack.move();
}

try {
  openBoth(true);
} catch (err) {
  console.log("failed:", err.message);
}
// close db
// failed: cache is down

const owner = openBoth(false);
console.log(owner.disposed);   // false
owner.dispose();
// close cache
// close db
console.log(owner.disposed);   // true
```

`AsyncDisposableStack` is the same container for cleanups that must be awaited. Its `use`, `adopt` and `defer` also accept async functions. Declare it with `await using`, or call `await stack.disposeAsync()`.

> **Tip**
>
> Register a resource in the same expression that creates it: `stack.use(openFile())`. If you create it on one line and register it on a later line, an error between the two lines leaks the resource.

#### `SuppressedError`: when the cleanup also fails

A block throws, and then its cleanup throws too. Which error do you get? With `try...finally`, the error from `finally` replaces the first one, and the first one is lost. `using` loses nothing. It throws a **`SuppressedError`** that carries both.

1. **`error`** is the newer error, the one from the cleanup.
2. **`suppressed`** is the older error, the one that the newer error would have hidden.
3. All remaining cleanups still run. With three failures you get a `SuppressedError` whose `suppressed` is another `SuppressedError`.
4. If only the cleanup throws, you get that error as it is, with no wrapper.

```javascript
try {
  using printer = { [Symbol.dispose]() { throw new Error("printer jammed"); } };
  throw new Error("payment failed");
} catch (err) {
  console.log(err.name);                 // SuppressedError
  console.log(err.error.message);        // printer jammed
  console.log(err.suppressed.message);   // payment failed
}

try {
  using receipt = { [Symbol.dispose]() { throw new Error("only the cleanup failed"); } };
} catch (err) {
  console.log(err.name + ":", err.message);   // Error: only the cleanup failed
}
```

> **Diagram:** `suppressed-error-shape` — A SuppressedError Keeps Both Errors: the Newer in error, the Older in suppressed. The body throws "payment failed" → the cleanup throws "printer jammed" → one `SuppressedError` with `error: printer jammed` and `suppressed: payment failed`.

> **Warning**
>
> When you log an error from a block that uses `using`, also log `err.suppressed`. The first failure is usually the real cause, and it sits there.

#### When to Use It & How to Approach Problems with It

1. **Adding a hidden tag to someone else's object?** A symbol key will not clash with their keys.
2. **Should your class work with `for...of` and spread?** Add `[Symbol.iterator]`, as in [topic 29](#29-iterators-and-generators).
3. **Must the data reach JSON?** Do not use a symbol key. `JSON.stringify` skips it.
4. **Need real privacy?** Symbols are still visible through `Reflect.ownKeys`. Use `#` fields.

- **Best practice — Use well-known symbols to make your classes work with JavaScript syntax** `[Symbol.iterator]` makes `for...of` work. `[Symbol.toStringTag]` sets the name in `Object.prototype.toString.call(obj)`, for example `[object Cart]`.
- **Anti-pattern — Treating symbols as privacy** `Object.getOwnPropertySymbols(obj)` and `Reflect.ownKeys(obj)` list every symbol key. For real privacy use `#private` class fields ([topic 24](#24-classes-and-private-fields)).

> **Interview**
>
> `Symbol("id")` makes a new symbol on every call. `Symbol.for("id")` looks up `"id"` in one registry that the whole runtime shares, and creates the symbol only if it is missing. So every module, and every iframe or other realm, gets the *same* symbol back.

> **Diagram:** `symbol-for-registry` — Symbol("id") Is New Every Time — Symbol.for("id") Is Shared. Two `Symbol("id")` calls → two different symbols, `===` is `false`; two `Symbol.for("id")` calls → one registry entry, `===` is `true`.

#### `using`: automatic cleanup

A `using` declaration calls the object's `[Symbol.dispose]()` method when the block ends. This also happens after an error or an early `return`. Several resources close in reverse order: the one opened last closes first. Python has `with` for the same job.

For cleanup that must be awaited, write `await using`. It calls `[Symbol.asyncDispose]()`.

The feature is finished at TC39 and expected in ES2027. It already works in Node.js 24 and later, Chrome 134, Firefox 141, Safari 27.3 and TypeScript 5.2.

> **Diagram:** `using-dispose-order` — When the Block Ends, using Closes the Last Resource First. `open a.txt` → `open b.txt` → work → `}` → `close b.txt` → `close a.txt`.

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

JSON text has only string keys, so there is no way to write a symbol key. `JSON.stringify` therefore skips every symbol key, without an error. It also skips properties whose value is `undefined` or a function. If the data must reach JSON, store it under a string key or write a `toJSON()` method.

```javascript
// Approach: store a value under a symbol key and a string key, then compare
const TAG = Symbol("tag");
const book = { title: "Dune", [TAG]: "internal", note: undefined };
console.log(JSON.stringify(book));   // {"title":"Dune"}
console.log(book[TAG]);              // internal
// Trade-off: nothing warns you, so a value kept only under a symbol is lost in JSON.
```

2. Make a `Money` object that works in both `${money}` and `money * 2`.

#### 1. Define toPrimitive **One method, every conversion**

One object must act as text in one place and as a number in another. JavaScript asks the object to convert itself by calling `[Symbol.toPrimitive](hint)`. The hint says what the operation wants: a template literal passes `"string"`, `*` and `>` pass `"number"`, and `+` and `==` pass `"default"`. Return text for `"string"` and the cents otherwise. Then `price + 1` also gives a number, `1251`.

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

3. Your `isBook(value)` check returns `false` for a real book when two copies of your library are loaded. Why, and how does `Symbol.for` fix it?

A **brand** is a hidden mark that says "this object was made by my library". Two copies of one library can be loaded at the same time, for example when two packages each install their own version.

#### 1. Brand With a Local Symbol **Fails across copies**

Each copy of the module runs `Symbol("bookshop.book")` once. Every call to `Symbol()` gives a new symbol, even with the same description. So copy A marks the book with its symbol, and copy B looks for a different one. The snippet below models the two copies with a function that is called twice.

```javascript
// Each copy of the library creates its own brand symbol.
const loadLibrary = () => {
  const BRAND = Symbol("bookshop.book");              // new symbol on every load
  return {
    createBook: (title) => ({ title, [BRAND]: true }),
    isBook: (value) => value?.[BRAND] === true,
  };
};

const copyA = loadLibrary();
const copyB = loadLibrary();
const dune = copyA.createBook("Dune");

console.log(copyA.isBook(dune));   // true
console.log(copyB.isBook(dune));   // false
// Cost: nothing, but the check works only inside one copy of the code.
```

#### 2. Brand With Symbol.for **Shared, not secret**

`Symbol.for(key)` looks the key up in a registry that the whole runtime shares. The first call creates the symbol and every later call with the same key returns that same symbol. Both copies now use one brand. The price: anyone who knows the key can get the symbol too, so the brand says "looks like a book", not "is proven to be one". Pick a long key with your package name in it, so it does not clash with other libraries.

```javascript
// Both copies ask the shared registry for the same symbol.
const loadLibrary = () => {
  const BRAND = Symbol.for("bookshop.book");          // same symbol on every load
  return {
    createBook: (title) => ({ title, [BRAND]: true }),
    isBook: (value) => value?.[BRAND] === true,
  };
};

const copyA = loadLibrary();
const copyB = loadLibrary();
const emma = copyA.createBook("Emma");

console.log(copyA.isBook(emma), copyB.isBook(emma));       // true true
console.log(Symbol.keyFor(Symbol.for("bookshop.book")));   // bookshop.book
console.log(Symbol.keyFor(Symbol("bookshop.book")));       // undefined

// The brand stays out of JSON and Object.keys
console.log(JSON.stringify(emma), Object.keys(emma));      // {"title":"Emma"} [ 'title' ]

// It is not a secret: any code can add the mark
const fake = { title: "Fake", [Symbol.for("bookshop.book")]: true };
console.log(copyB.isBook(fake));                           // true
// Cost: one registry lookup per load. Anyone can forge the brand.
```

- `instanceof` has the same problem as the local symbol: each copy has its own class.
- Need a brand that cannot be forged? Use a `#` field and the check `#brand in value` from [topic 24](#24-classes-and-private-fields). It works inside one copy only.

> **Interactive animation:** `q-27-brand-check`

<a id="29-iterators-and-generators"></a>

## 29. Iterators & Generators

### Theory

- **Iterator protocol** `{ next() { return { value, done }; } }` <!-- great -->
- **Generator** `function*` pauses at every `yield` <!-- great -->
- **Lazy evaluation** Computes items on demand (even infinite streams) <!-- great -->
- **Delegation** `yield* otherIterable` <!-- good -->

You can write `[Symbol.iterator]()` by hand, but you must keep the position in your own variables, and the code grows fast. A **generator function** (`function*`) does that work for you.

1. Calling it does **not** run its body. It returns a **generator object**, which is both an iterator and an iterable.
2. Each `.next()` runs the body up to the next `yield`, returns `{ value, done: false }` and pauses there. All local variables keep their values while it waits.
3. When the body ends, `.next()` returns `{ value: undefined, done: true }`.

Values are made only when someone asks for them. This is called **lazy** evaluation, and it lets a generator describe a sequence that never ends.

> **Diagram:** `generator-pause-resume` — Each next() Runs the Generator Only Up to the Next yield. `ids(100)` returns a generator object without running → each `next()` resumes to the next `yield` and pauses → `100`, `101`, `102`.

> **Key idea**
>
> A generator runs only while someone calls `next()`. No call, no work.

> **Analogy** 🎬
>
> **Picture it — a novel with a bookmark**
>
> A normal function reads the whole book in one sitting and tells you only the ending. A generator reads one chapter (`yield`) and puts in a bookmark. You can do something else, and the next `.next()` continues at the exact sentence where it stopped.

> **Interactive animation:** `generator` — rendered by the page script in the HTML version.

```javascript
// Endless sequence: each id is made only when next() asks for it
function* ids(start = 1) {
  let n = start;
  while (true) yield n++;
}

const gen = ids(100);
console.log(gen.next().value, gen.next().value, gen.next().value);
// 100 101 102
```

> **Warning**
>
> `for...of` and spread ignore the value of a `return` inside a generator. With `yield 1; return 2;` the spread gives `[1]`. Use `yield` for every value that a loop should see.

#### `Iterator.concat` and `Iterator.from`

**`Iterator.concat(...iterables)`** (ES2026) joins several iterables into one iterator. It is the lazy version of `Array.prototype.concat`: it asks the second source for a value only after the first one is finished. Nothing is copied into an array. If you stop early, the later sources are never started.

```javascript
function* page(number, titles) {
  console.log("fetch page", number);
  yield* titles;
}

const titles = Iterator.concat(
  page(1, ["Dune", "Emma"]),
  page(2, ["Ulysses"]),
  page(3, ["Hamlet"]),
);
console.log("nothing fetched yet");       // nothing fetched yet
console.log(titles.take(3).toArray());
// fetch page 1
// fetch page 2
// [ 'Dune', 'Emma', 'Ulysses' ]
```

> **Diagram:** `iterator-concat-lazy` — Iterator.concat Opens the Next Source Only When the Current One Ends. `take(3)` pulls Dune and Emma from page 1 → page 1 ends, so page 2 opens and gives Ulysses → three values reached, page 3 is never fetched.

Every argument must be an iterable object, such as an array, a `Set`, a `Map` or a generator. A string is not accepted, and neither is an object that has only a `next()` method.

**`Iterator.from(value)`** (ES2025) turns any iterable or any object with a `next()` method into a real iterator, one that has the helper methods. Use it when a library gives you a hand-written iterator and `.map` is missing on it.

```javascript
// A hand-written iterator: it has next(), but none of the helpers
const countdown = {
  left: 3,
  next() {
    return this.left > 0 ? { value: this.left--, done: false } : { value: undefined, done: true };
  },
};
console.log(typeof countdown.map);        // undefined

const wrapped = Iterator.from(countdown);
console.log(wrapped.map((n) => `${n} left in stock`).toArray());
// [ '3 left in stock', '2 left in stock', '1 left in stock' ]

try {
  Iterator.concat("Dune");
} catch (err) {
  console.log(err.name);                  // TypeError
}
```

Two more helpers are finished at TC39 and expected in ES2027: `Iterator.zip`, which walks several iterators in step, and chunking (`chunks` and `windows`). Node.js 26.15.1 does not have them yet, so check before you use them.

#### When to Use It & How to Approach Problems with It

1. **Data too large or endless to put in an array?** Yield the items one at a time from a `function*`.
2. **Walking a tree?** Write a generator and hand each subtree on with `yield*`.
3. **The generator holds a resource?** Clean up in `finally`. It also runs when a `for...of` loop stops early.
4. **The second loop gives nothing?** The generator is used up. Call the generator function again.

- **Best practice — Use generators for lazy pipelines, tree walks and page-by-page data** You can describe an endless sequence, or walk a graph of 10 million nodes, without first building an array of all items in memory.
- **Anti-pattern — Looping over a generator that is already used up** Once a generator returns `{ done: true }`, it is finished for good. A second `for...of` over it gives zero items. Call the generator function again to get a fresh one.

> **Interview**
>
> A generator can also **receive** values. `gen.next(val)` makes `val` the result of the `yield` where the generator is paused. The first `next()` has no paused `yield`, so its argument is ignored. Babel used this to run `async` functions as generators on engines that did not have `async`/`await` yet.

#### Iterator helpers (ES2025)

Iterators have their own `map`, `filter`, `take`, `drop`, `flatMap`, `reduce`, `some`, `every`, `find`, `forEach` and `toArray`. They are **lazy**. Each item travels through the whole chain before the next one starts, and `take(2)` stops everything after two results. The array versions would build a full array at every step, which is impossible for an endless source.

> **Diagram:** `iterator-helpers-lazy` — One Item Goes Through the Whole Chain Before the Next Is Made. `1` fails the filter → `2` passes, becomes `4` → `3` fails → `4` passes, becomes `16` → `take(2)` has two results and stops; `5` is never made.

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

Write a generator `take(iterable, n)` that lazily yields at most `n` items from any iterable, including a generator that never ends.

#### 1. Return Early From for...of **Safe with infinite sources**

The source may never end, so you cannot collect it first and cut it afterwards. Loop with `for...of`, count what you yield, and `return` as soon as the count reaches `n`. Check the count right after the `yield`, not at the top of the loop. Otherwise the loop pulls one extra item from the source before it stops. Handle `n <= 0` first, so that nothing is pulled at all.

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

> **Interactive animation:** `q-28-take`

2. Walk a tree in order with a generator.

#### 1. Delegate With yield* **Left, node, right**

"In order" means: everything on the left, then the node itself, then everything on the right. A recursive generator reads exactly like that sentence. `yield*` hands over to another generator and passes each of its values on to your caller. Start with the empty case (`if (!node) return`), so a missing child ends the recursion. The result is lazy, so `find` below stops walking as soon as it has an answer.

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

When a `for...of` loop ends early (`break`, `return` or an error), it calls the iterator's `return()` method. For a generator this acts like a `return` statement at the `yield` where it is paused. So the `finally` block runs and the generator is finished. Put cleanup such as closing a file in `finally`, and it runs whether the caller reads every row or only the first.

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

<a id="30-numbers-bigint-typedarrays"></a>

## 30. Numbers, Floating Point, `BigInt` & TypedArrays

### Theory

- **Float precision** 53 bits of precision (`Number.EPSILON` ≈ `2.22e-16`) <!-- ok -->
- **`BigInt`** Arbitrary-precision integers (`10n ** 100n`) <!-- great -->
- **Raw memory** `ArrayBuffer` (fixed byte block) <!-- great -->
- **Typed views** `Uint8Array`, `Int32Array`, `Float64Array`, `DataView` <!-- great -->

In [topic 5](#5-strings-and-numbers) you saw `0.1 + 0.2 !== 0.3`. A `Number` is a 64-bit float with 53 bits of precision, so most decimal fractions are stored slightly rounded. Three rules follow.

1. **Compare computed floats with a tolerance.** Check that the difference is tiny **for the size of the numbers**. `Math.abs(a - b) < Number.EPSILON` works only for values around 1, because larger numbers have larger gaps between them. Near 1000 the gap between two neighbouring floats is about `1.1e-13`.
2. **For money, use integers.** Count cents, not dollars.
3. **For whole numbers above `Number.MAX_SAFE_INTEGER` (`2 ** 53 - 1`), use `BigInt`.** Write `10n ** 100n`. You cannot mix the two types: `1n + 1` throws a `TypeError`.

> **Diagram:** `float-gap-grows` — The Gap Between Neighbouring Floats Grows With the Number. Near `1` the next float is `2.2e-16` away → near `1000` it is `1.1e-13` away → at `2 ** 53` it is `2` away, so `2 ** 53 + 1` cannot be stored.

Raw binary data is a different problem. Network packets, WebGL textures, audio, images, cryptography and file streams are all rows of bytes. A normal array fits badly: it can hold any mix of values, and you cannot control how each number is laid out in memory. **Typed arrays** give you one unbroken block of memory, as in C. Reserve the bytes with `new ArrayBuffer(n)`. Read and write them through a view with a fixed width, such as `Uint8Array` (bytes from 0 to 255, where larger values wrap around modulo 256) or `Float32Array`. Use `DataView` when you must choose the byte order (endianness) yourself.

> **Diagram:** `arraybuffer-typed-views` — One 4-Byte Buffer, Read Through Different Views. Same 4 bytes: `Uint8Array` → `[255, 0, 0, 0]`, `Uint16Array` → `[255, 0]`, `Int32Array` → `[255]` (little-endian).

> **Interactive animation:** `typed-array-views` — rendered by the page script in the HTML version.

> **Key idea**
>
> An `ArrayBuffer` is only bytes. The view you put on it decides how many bytes make one number and how to read them.

> **Analogy** 🎬
>
> **Picture it — a slab of clay and cookie cutters**
>
> An `ArrayBuffer` is a slab of bytes that you cannot touch directly. `Uint8Array`, `Int32Array` and `Float64Array` are different cookie cutters pressed onto that *same* slab. They read the same memory as 1-byte unsigned integers, 4-byte signed integers or 8-byte floats.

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

> **Warning**
>
> Above `Number.MAX_SAFE_INTEGER` (9007199254740991) a `Number` can no longer hold every whole number. `2 ** 53 === 2 ** 53 + 1` is `true`. Large ids from a database or an API belong in a `BigInt` or a string.

#### `Float16Array`: half the memory, three good digits

`Float16Array` (ES2025) stores each number in 2 bytes. `Float32Array` needs 4 and `Float64Array` needs 8. The price is precision: a 16-bit float keeps about 3 significant decimal digits, whole numbers are exact only up to 2048, and the largest value is 65504. Anything larger becomes `Infinity`. Graphics and machine-learning code uses it, because a GPU often works with 16-bit floats and memory is tight there.

`Math.f16round(n)` tells you what a number becomes when it is stored as 16 bits. It is the small sibling of `Math.fround`, which does the same for 32 bits. `DataView` has `getFloat16` and `setFloat16` to match.

```javascript
const prices = [12, 9.5, 12.99];
console.log(new Float16Array(prices));   // Float16Array(3) [ 12, 9.5, 12.9921875 ]
console.log(new Float32Array(prices));   // Float32Array(3) [ 12, 9.5, 12.989999771118164 ]

console.log(new Float16Array(1000).byteLength, new Float64Array(1000).byteLength);   // 2000 8000

console.log(Math.f16round(12.99));                         // 12.9921875
console.log(Math.f16round(2049), Math.f16round(70000));    // 2048 Infinity
```

> **Diagram:** `float16-size-vs-precision` — Fewer Bytes per Number Means Fewer Correct Digits of 12.99. 2 bytes store 12.9921875 → 4 bytes store 12.989999771118164 → 8 bytes store 12.99.

> **Warning**
>
> Never keep money in a `Float16Array`. The price 12.99 comes back as 12.9921875. Use it for data where a small error does not matter, such as colours, weights of a model or sound samples.

#### Base64 and hex, built into `Uint8Array`

**Base64** writes bytes as text with 64 safe characters. Every 3 bytes become 4 characters. You need it to put binary data, such as a book cover, into JSON or a URL. The old functions `btoa` and `atob` are a poor fit for this:

1. They work on a "binary string", where each character stands for one byte. `btoa("Dune ✓")` throws, because `✓` does not fit in one byte.
2. To encode real bytes you must first turn the bytes into such a string, one character at a time.
3. They know only the standard alphabet. URLs need the other one, **base64url**, which uses `-` and `_` in place of `+` and `/`.

ES2026 adds the direct way: **`bytes.toBase64()`** and **`Uint8Array.fromBase64(text)`**, plus **`bytes.toHex()`** and **`Uint8Array.fromHex(text)`** for hexadecimal, where each byte is two characters.

```javascript
const bytes = new TextEncoder().encode("Dune ✓");        // text -> UTF-8 bytes
console.log(bytes.length);                               // 8
console.log(bytes.toBase64());                           // RHVuZSDinJM=
console.log(bytes.toBase64({ alphabet: "base64url", omitPadding: true }));   // RHVuZSDinJM
console.log(bytes.toHex());                              // 44756e6520e29c93

const back = Uint8Array.fromBase64("RHVuZSDinJM=");
console.log(new TextDecoder().decode(back));             // Dune ✓
console.log(Uint8Array.fromHex("44756e65"));             // Uint8Array(4) [ 68, 117, 110, 101 ]

try {
  btoa("Dune ✓");
} catch (err) {
  console.log(err.name);                                 // InvalidCharacterError
}
try {
  Uint8Array.fromBase64("RHV*ZQ==");
} catch (err) {
  console.log(err.name);                                 // SyntaxError
}
```

> **Diagram:** `base64-three-bytes-four-chars` — Base64 Regroups 3 Bytes (24 Bits) Into 4 Characters of 6 Bits Each. `D u n` = bytes 68, 117, 110 → 24 bits → four groups of 6 bits: 17, 7, 21, 46 → `R H V u`.

- `fromBase64` ignores spaces and line breaks in the text, and throws a `SyntaxError` for any other character that is not in the alphabet.
- The option `lastChunkHandling: "strict"` also rejects text with missing `=` padding.
- To decode into an array that already exists, use `target.setFromBase64(text)`. It returns how much was `read` and `written`.

#### Resizable `ArrayBuffer` and `transfer()`

A normal `ArrayBuffer` has a fixed size. To grow it, you had to make a larger buffer and copy every byte. ES2024 gives two better tools.

1. **Resizable buffer.** Pass `maxByteLength` when you create the buffer. Then `buffer.resize(n)` changes its size in place, up to that limit. New bytes are `0`.
2. **A view without a length follows the buffer.** `new Uint8Array(buffer)` grows and shrinks with it. A view with a fixed length, such as `new Uint8Array(buffer, 0, 2)`, keeps its length, and drops to length `0` if the buffer becomes too small for it.
3. **`buffer.transfer(newLength)`** moves the bytes into a new buffer and **detaches** the old one. A detached buffer has length `0` and cannot be used again. The engine may do this without copying.

```javascript
const buffer = new ArrayBuffer(4, { maxByteLength: 16 });
const view = new Uint8Array(buffer);              // no length given: it follows the buffer
view.set([1, 2, 3, 4]);
console.log(buffer.resizable, buffer.byteLength, view.length);   // true 4 4

buffer.resize(8);
console.log(buffer.byteLength, view.length);      // 8 8
console.log(view.join(" "));                      // 1 2 3 4 0 0 0 0

try {
  buffer.resize(32);                              // over maxByteLength
} catch (err) {
  console.log(err.name);                          // RangeError
}

// transfer: move the bytes, and make the old buffer unusable
const old = new ArrayBuffer(4);
new Uint8Array(old).set([9, 8, 7, 6]);
const moved = old.transfer(8);
console.log(old.detached, old.byteLength);        // true 0
console.log(new Uint8Array(moved).join(" "));     // 9 8 7 6 0 0 0 0
```

> **Diagram:** `arraybuffer-resize-in-place` — resize(8) Grows the Same Buffer — a View Without a Length Follows It. Before: 4 bytes `1 2 3 4` of at most 16, `view.length` 4 → `buffer.resize(8)` → after: `1 2 3 4 0 0 0 0`, `view.length` 8, same buffer object.

> **Tip**
>
> Use `transfer()` when you hand a buffer to other code and want to be sure that nobody keeps writing to the old one. After the call, every old view of it has length 0.

#### When to Use It & How to Approach Problems with It

1. **Money or exact totals?** Work in whole units. Small float errors add up.
2. **Comparing computed floats?** Allow a tiny difference that fits the size of the numbers. `Number.EPSILON` alone suits values near 1.
3. **Raw bytes from a file or network?** Use an `ArrayBuffer` with `Uint8Array`, and `DataView` when byte order matters.
4. **Writing into a byte array?** Decide what overflow should do: `Uint8Array` wraps, `Uint8ClampedArray` clamps.

- **Best practice — Use `Uint8Array` with `TextEncoder` and `TextDecoder` for bytes and UTF-8 text** The same code runs in browsers and in Node.js. Node's `Buffer` is itself a subclass of `Uint8Array`.
- **Anti-pattern — Keeping binary data in memory as base64 strings** Base64 writes every 3 bytes as 4 characters, so the data grows by about a third, and each use needs another encode or decode step. Keep the bytes in a `Uint8Array` or `ArrayBuffer` until you must send them as text.

> **Interview**
>
> Why does `JSON.stringify(10n)` throw a `TypeError`? JSON has no `BigInt` type. A reader that parsed the value as a normal number could lose digits, so the language makes you choose. Convert to a string (`n.toString()`), or handle it in a replacer function or a `toJSON` method.

### Questions

1. What is the difference between `Uint8Array` and `Uint8ClampedArray`?

#### 1. Wrap or Clamp Overflow **256 becomes 0 or 255**

Both hold bytes from 0 to 255. They differ in what happens to a value outside that range. A `Uint8Array` wraps around modulo 256: `256` becomes `0`, `-5` becomes `251`. A `Uint8ClampedArray` stops at the nearest edge: `256` becomes `255`, `-5` becomes `0`. Canvas pixels (`ImageData`) use the clamped kind, so a colour that gets too bright stays white and does not flip to black.

> **Diagram:** `typed-wrap-vs-clamp` — The Same Three Values, Wrapped or Clamped. `256, -5, 300` → `Uint8Array` stores `0, 251, 44` (wraps) → `Uint8ClampedArray` stores `255, 0, 255` (stops at the edge).

```javascript
// Approach: write the same out-of-range values into both kinds of byte array
const wrapped = new Uint8Array([256, -5, 300]);
const clamped = new Uint8ClampedArray([256, -5, 300]);
console.log(wrapped);   // Uint8Array(3) [ 0, 251, 44 ]
console.log(clamped);   // Uint8ClampedArray(3) [ 255, 0, 255 ]
// Trade-off: wrapping is right for raw byte maths, clamping is right for colours.
```

2. Add up `0.1` ten times. Why is the result not 1, and what can you do?

#### 1. Sum in Whole Units **Small errors add up**

`0.1` has no exact binary form, so every addition rounds a little, and the small errors add up. Where you can, work in whole units such as cents and divide once at the end. `Math.sumPrecise(list)` is part of ES2026. It adds a list of floats and rounds only once, at the end. Node.js 26.15.1 does not have it yet, so check before you call it: `typeof Math.sumPrecise === "function"`.

```javascript
const tenths = Array(10).fill(0.1);
console.log(tenths.reduce((a, b) => a + b, 0));                          // 0.9999999999999999
console.log(tenths.reduce((sum, n) => sum + Math.round(n * 100), 0) / 100);   // 1
console.log(typeof Math.sumPrecise === "function");                      // false (Node.js 26.15.1)
```

> **Interactive animation:** `q-29-tenths-sum`

3. Why do you need `DataView` when you already have typed arrays?

#### 1. Choose Byte Order per Read **Networks use big-endian**

A number of 2 or more bytes can be stored with the high byte first (big-endian) or the low byte first (little-endian). A typed array always uses the order of the machine, which is little-endian almost everywhere. Network formats and many file formats use big-endian. `DataView` lets you choose the order for each read, and read different types from any position. Its default is big-endian; pass `true` as the last argument for little-endian.

```javascript
const view = new DataView(new ArrayBuffer(4));
view.setUint16(0, 258);                              // big-endian by default: bytes 1, 2
console.log(view.getUint8(0), view.getUint8(1));     // 1 2
console.log(view.getUint16(0), view.getUint16(0, true));   // 258 513
```

> **Interactive animation:** `q-29-dataview`

<a id="31-regular-expressions"></a>

## 31. Regular Expressions

### Theory

- **Named groups** `(?<name>...)` → `match.groups.name` <!-- great -->
- **All matches** `str.matchAll(/.../g)` (lazy iterator, safe) <!-- great -->
- **Flags** `g` global, `i` ignoreCase, `m` multiline, `s` dotAll, `u` unicode <!-- good -->
- **Security risk** Catastrophic backtracking (ReDoS) <!-- bad -->

A regular expression (regex) is a pattern that finds pieces of text and pulls them out. Modern JavaScript regexes give you four tools.

1. **Named capture groups**: `(?<date>...)` stores what it matched under `match.groups.date`.
2. **Lookbehind**: `(?<=...)` and `(?<!...)` match only if the text just before fits (or does not fit), without making it part of the match. `/(?<=€)\d+/` finds `12` in `"€12"`.
3. **Unicode property escapes**: `\p{Emoji}` matches any emoji. It needs the `u` or `v` flag.
4. **`str.matchAll(/.../g)`**: returns an iterator of every match with its groups. You do not have to manage `lastIndex` yourself, as you do in a loop with `regex.exec()`.

> **Diagram:** `regex-named-groups` — Each Named Group Catches One Piece of the Log Line. `2026-12-08` → `(?<date>…)` → `groups.date`; `ERROR` → `(?<level>…)` → `groups.level`; `timeout` → `(?<msg>…)` → `groups.msg`.

> **Key idea**
>
> A regex describes the shape of a piece of text. The engine tries it at each position from left to right, and the first position that fits wins.

> **Analogy** 🎬
>
> **Picture it — a stencil laid over text**
>
> A regex is a stencil with labelled holes (`(?<date>...)`, `(?<level>...)`). Slide it along a log line. The text that shows through each hole lands in `match.groups`.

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

> **Warning**
>
> `matchAll` needs the `g` flag. `"a1".matchAll(/\d/)` throws a `TypeError`. For `test`, the rule is the opposite: leave `g` out.

#### When to Use It & How to Approach Problems with It

1. **Pulling parts out of a line?** Use named groups, and `matchAll` when there can be several matches.
2. **`test` answers `true`, then `false`?** Remove the `g` flag. It makes the regex remember a position.
3. **Matching too much?** Change `.*` to the lazy `.*?`.
4. **Input from strangers?** Avoid nested quantifiers like `(a+)+`, and escape user text before you build a pattern from it.

- **Best practice — Use `matchAll()` for all matches, and a regex without `g` for `.test()`** A regex with `g` remembers where it stopped. Call `test("a")` twice on the same `/a/g` and you get `true`, then `false`.
- **Anti-pattern — Nested quantifiers like `(a+)+$` on input you do not trust** A crafted input makes the engine try a number of paths that doubles with every extra character (**ReDoS**). About 28 characters can already block the single JavaScript thread for seconds.

> **Interview**
>
> Why does `const re = /foo/g; console.log(re.test("foo"), re.test("foo"));` print `true false`? The `g` (global) flag makes the regex store where the last match ended. After the first call `re.lastIndex` is `3`. The second `.test()` starts searching at index `3`, finds nothing, and resets `lastIndex` to `0`. Never put `g` on a regex that you use only with `.test()`.

> **Interactive animation:** `regex-lastindex` — rendered by the page script in the HTML version.

#### The flags, and escaping user input

1. **`g`** find all, **`i`** ignore case, **`m`** make `^` and `$` match at each line, **`s`** let `.` match a newline.
2. **`y`** (sticky) match only exactly at `lastIndex`. Hand-written tokenizers use it.
3. **`d`** also return the start and end position of each group.
4. **`u`** read the pattern as Unicode. **`v`** is its upgrade and adds set operations inside `[...]`. Use one or the other: both together throw a `SyntaxError`.

When part of a pattern comes from the user, escape it with `RegExp.escape()` (ES2025, in Node.js 24 and later). Otherwise a search for `.` matches every character, and a search for `c++` throws.

> **Diagram:** `regex-escape-term` — Escape the User's Text Before You Build a Pattern From It. `"c++"` straight into `new RegExp` → `SyntaxError: Nothing to repeat`; through `RegExp.escape` first → `\x63\+\+` → finds `C++` and `c++`.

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

Greedy `.*` first takes as many characters as it can. It gives characters back only when the rest of the pattern does not fit. Lazy `.*?` takes as few as it can and grows only when it must. Picture two `<b>` tags in one line: greedy runs to the **last** `</b>`, lazy stops at the **first**. When a match is too long, look for a `.*` that should be `.*?`.

> **Diagram:** `regex-greedy-vs-lazy` — Greedy Runs to the Last Closing Tag — Lazy Stops at the First. On `<b>hi</b><b>ok</b>`: `/<b>.*<\/b>/` matches the whole string → `/<b>.*?<\/b>/` matches only `<b>hi</b>`.

```javascript
// Approach: run both patterns on the same text and compare the match
const html = "<b>hi</b><b>ok</b>";
console.log(html.match(/<b>.*<\/b>/)[0]);    // <b>hi</b><b>ok</b>
console.log(html.match(/<b>.*?<\/b>/)[0]);   // <b>hi</b>
// Trade-off: lazy fixes this case, but a real HTML parser is the right tool for HTML.
```

2. Add thousands separators to a number with a regex, then say what you would really use.

#### 1. Lookahead for Digit Groups **Prefer `Intl.NumberFormat`**

A comma belongs at every position that has a multiple of three digits to its right. A lookahead `(?=(\d{3})+$)` finds those positions without taking any characters, so `replace` only inserts. `\B` keeps a comma away from the very start, as in `,123`. In real code use `Intl.NumberFormat`. It knows that Germany writes `1.234.567` and India writes `12,34,567`.

```javascript
const withCommas = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
console.log(withCommas(1234567));                              // 1,234,567
console.log(new Intl.NumberFormat("de-DE").format(1234567));   // 1.234.567
```

> **Interactive animation:** `q-30-thousands`

3. Split the price formula `12*3 $ 5` into tokens. The typo `$` must be reported, not skipped.

A **token** is one meaningful piece of the text: a number or an operator. A tokenizer cuts the text into tokens, from left to right, without gaps.

```text
"12*3 + 5"  ->  12  *  3  +  5
"12*3 $ 5"  ->  SyntaxError: unexpected "$" at index 5
```

#### 1. Search With the g Flag **Skips the typo**

With `g`, a failed match at the current position is not the end. The regex moves one character on and tries again, until it finds something. So the `$` is passed over without a word, and the formula gets a different meaning. Watch for this whenever "everything must match" is the rule.

```javascript
// Collect every match with a global regex. Text that matches nothing is passed over.
const TOKEN = /(?<number>\d+(?:\.\d+)?)|(?<op>[-+*()])|(?<space>\s+)/g;

const tokenizeLoose = (text) =>
  [...text.matchAll(TOKEN)]
    .filter((match) => match.groups.space === undefined)
    .map((match) => match[0]);

console.log(tokenizeLoose("12*3 + 5"));   // [ '12', '*', '3', '+', '5' ]
console.log(tokenizeLoose("12*3 $ 5"));   // [ '12', '*', '3', '5' ]
// Cost: O(n), but wrong input is accepted without an error.
```

#### 2. Match at lastIndex With y **Finds the typo**

The sticky flag `y` allows a match only exactly at `lastIndex`. After a match, `lastIndex` moves to the end of that match. If nothing matches there, `exec` returns `null` at once, and you know the exact position of the problem. Keep the position in your own variable, because a failed `exec` sets `lastIndex` back to `0`.

```javascript
// Match token after token with a sticky regex. Every character must belong to a token.
const TOKEN = /(?<number>\d+(?:\.\d+)?)|(?<op>[-+*()])|(?<space>\s+)/y;

function tokenize(text) {
  const tokens = [];
  let at = 0;
  while (at < text.length) {
    TOKEN.lastIndex = at;                         // try exactly here, nowhere else
    const match = TOKEN.exec(text);
    if (!match) throw new SyntaxError(`unexpected "${text[at]}" at index ${at}`);
    if (match.groups.space === undefined) tokens.push(match[0]);
    at = TOKEN.lastIndex;                         // the end of this token
  }
  return tokens;
}

console.log(tokenize("12*3 + 5"));   // [ '12', '*', '3', '+', '5' ]
try {
  tokenize("12*3 $ 5");
} catch (err) {
  console.log(err.name + ":", err.message);   // SyntaxError: unexpected "$" at index 5
}
// Cost: O(n) time, one exec call per token, and no input is skipped.
```

- `matchAll` throws a `TypeError` for a regex without `g`, so the sticky version uses a loop with `exec`.
- Setting `lastIndex` before every `exec` also makes the shared regex safe to use again after an error.

> **Interactive animation:** `q-30-sticky-tokenizer`

<a id="32-dates-json-intl"></a>

## 32. Dates, JSON & `Intl`

### Theory

- **UTC wire format** Always store/send ISO 8601 UTC (`date.toISOString()`) <!-- great -->
- **Formatting** `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.Collator` <!-- great -->
- **JSON hooks** `replacer`, `reviver`, and `toJSON()` <!-- good -->
- **Legacy quirk** `Date` months are 0-indexed (`0 = Jan`, `11 = Dec`) <!-- bad -->

A `Date` holds one number: the milliseconds since `1970-01-01T00:00:00Z` (UTC). It has no time zone inside. Two things in its API cause bugs. Methods such as `setMonth` change the object in place. And months count from 0, so `new Date(2026, 0, 1)` is 1 January.

1. **Store and send** a moment as a UTC string in ISO 8601 form (`toISOString()`) or as epoch milliseconds (`Date.now()`).
2. **Format for people** with the built-in **`Intl`** namespace. It handles time zones, currencies, plurals and sorting by the rules of a language, and it needs no library.
3. **In JSON**, a `Date` becomes its ISO string, and `JSON.parse` gives you back a string, not a `Date`. A `replacer` function changes values on the way out, and a `reviver` function changes them on the way in.
4. The newer **`Temporal`** API fixes the problems of `Date`. See below.

> **Diagram:** `one-instant-many-zones` — Store One UTC Instant — Format It Only When You Show It. `2026-12-08T12:00:00Z` → `Intl.DateTimeFormat` with a `timeZone` → Kolkata `17:30`, UTC `12:00`, New York `07:00`.

> **Key idea**
>
> A `Date` is a moment, not a calendar day and not a local time. A time zone appears only when you format it.

> **Analogy** 🎬
>
> **Picture it — one stopwatch and many wall clocks**
>
> Store time as one stopwatch reading that is the same everywhere (a UTC ISO string or epoch milliseconds). Turn it into a local wall-clock time (`Intl.DateTimeFormat`) only at the last moment, when you show it to a user.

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

#### Big numbers in JSON: `context.source` and `JSON.rawJSON`

JSON text can hold a number of any length. A JavaScript number cannot: above `9007199254740991` (`Number.MAX_SAFE_INTEGER`) not every whole number can be stored. So `JSON.parse` rounds a large order id without any warning, and you look up the wrong order. ES2026 closes the gap in both directions.

1. **Reading.** The reviver function now gets a third argument, `context`. For a number, string, boolean or `null`, `context.source` is the exact text of that value as it stood in the JSON. Build a `BigInt` from that text and nothing is lost.
2. **Writing.** `JSON.stringify` throws on a `BigInt`. **`JSON.rawJSON(text)`** makes a small frozen object that says "write this text as it is". The text must be valid JSON for one primitive value: a number, a string in quotes, `true`, `false` or `null`. Objects and arrays are not allowed.

```javascript
const text = '{"orderId":9007199254740993,"total":12.50,"qty":2}';

console.log(JSON.parse(text).orderId);            // 9007199254740992

const order = JSON.parse(text, (key, value, context) =>
  key === "orderId" ? BigInt(context.source) : value);
console.log(order.orderId);                       // 9007199254740993n

// context.source is the text as written, so "12.50" keeps its zero
JSON.parse(text, (key, value, context) => {
  if (key === "total") console.log(value, context.source);   // 12.5 12.50
  return value;
});

const out = JSON.stringify(order, (key, value) =>
  typeof value === "bigint" ? JSON.rawJSON(value.toString()) : value);
console.log(out);                                 // {"orderId":9007199254740993,"total":12.5,"qty":2}

try {
  JSON.rawJSON('{"qty":2}');                      // an object is not allowed
} catch (err) {
  console.log(err.name);                          // SyntaxError
}
```

> **Diagram:** `json-source-text-bigint` — The Reviver Reads the Original Digits, So the Order Id Stays Exact. JSON text `9007199254740993` → as a number: `9007199254740992`, off by one → with `context.source`: `BigInt("9007199254740993")` → `9007199254740993n`.

- `source` exists only for primitive values. For an object or an array the reviver gets an empty `context`.
- `JSON.isRawJSON(value)` tells you if a value was made by `JSON.rawJSON`.
- Both ends must agree. Another program that reads this JSON with plain number parsing still rounds the id. For ids, a string field is the safest choice.

#### When to Use It & How to Approach Problems with It

1. **Saving or sending a moment in time?** Use UTC in ISO 8601 or epoch milliseconds. Format only for display.
2. **Showing dates, numbers or money?** Use `Intl` instead of building the text by hand.
3. **A birthday or other calendar date?** Do not treat it as midnight UTC, or some users see the day before.
4. **Adding months with `Date`?** Test the end of the month, and remember that months start at `0`.

- **Best practice — Use `Intl.NumberFormat` and `Intl.DateTimeFormat` instead of formatting by hand** They know the separators of each locale, time zones (`timeZone: "Asia/Kolkata"`) and daylight saving rules.
- **Anti-pattern — Parsing date strings that are not ISO, such as `new Date("12/08/2026")`** The specification leaves this format to each engine. In practice engines read it as month/day, which surprises people who write day/month.

> **Warning**
>
> Two ISO strings that look alike mean different moments. A date alone (`"2026-12-08"`) is read as midnight **UTC**. A date with a time but no `Z` (`"2026-12-08T00:00"`) is read as **local** time.

> **Diagram:** `date-parse-utc-or-local` — The Shape of the String Decides UTC or Local Time. In New York: `"2026-12-08"` → `00:00Z` (UTC) → `"2026-12-08T00:00"` → `05:00Z` (local) → `"12/08/2026"` → the engine decides.

> **Interview**
>
> If an object has a `toJSON()` method, `JSON.stringify()` calls it first and serialises the result. `Date.prototype.toJSON` is the built-in example: it returns the ISO string.

> **Interactive animation:** `json-round-trip` — rendered by the page script in the HTML version.

#### `Temporal`: the modern date API

`Temporal` has a separate type for each idea. Its values never change: `add` returns a new value. Months start at 1.

TC39 finished `Temporal` in March 2026 (stage 4), and it is expected in ES2027. Node.js 26 has it without a flag; the code below was run on 26.15.1. Chrome 144, Firefox 139 and Safari 27.3 have it too. For older engines there is a polyfill, `@js-temporal/polyfill`.

1. **`Temporal.Instant`** is an exact moment, like a timestamp.
2. **`Temporal.PlainDate`** is a date without a time, such as a birthday.
3. **`Temporal.ZonedDateTime`** is a moment in a named time zone. It handles clock changes for you.
4. **`Temporal.Duration`** is a length of time.

> **Diagram:** `temporal-four-types` — Pick the Temporal Type That Matches What You Mean. A moment → `Instant`; a calendar day → `PlainDate`; a moment in a place → `ZonedDateTime`; a length of time → `Duration`.

The code shows two things that `Date` gets wrong. Adding a month to 31 January gives the last day of February. And in New York the clocks jump one hour forward on 8 March 2026, so "one day later" is only 23 hours later.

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

`Intl` also formats a moment for any time zone, relative times ("yesterday"), lists and plural forms.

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

Setting the month keeps the day number, so you ask for 31 February. `Date` does not reject that. It counts the extra days onward and lands on 3 March. Whenever you change a month, test with the 29th, 30th and 31st. To get the last day of a month, ask for day `0` of the month after, which means "the day before the 1st". Build the dates in UTC, so the local time zone cannot shift the day.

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

The clue is "one day early, and only west of UTC". `new Date("2026-12-08")` means midnight **UTC**. In New York that moment is still the evening of 7 December, so local formatting shows the 7th. A birthday is a calendar date, not a moment. Keep it as text or as a `Temporal.PlainDate`. If you already have a `Date`, format it with `timeZone: "UTC"`.

```javascript
const birthday = new Date("2026-12-08");
const show = (timeZone) => birthday.toLocaleDateString("en-US", { timeZone });
console.log(show("America/New_York"), show("UTC"));   // 12/7/2026 12/8/2026
```

3. An order placed at noon on 7 March in New York arrives at noon on 10 March. The page says "arrives in 2 days". Why, and how do you count the days correctly?

```text
Ordered: 2026-03-07 12:00 New York (UTC-5)
Arrives: 2026-03-10 12:00 New York (UTC-4)   the clocks moved forward on 8 March
Expected: 3 days
```

#### 1. Divide the Milliseconds **Off by one**

The usual trick is to subtract two `Date` values and divide by the milliseconds of a day. It assumes that every day has 24 hours. On 8 March 2026 the clocks in New York jump from 02:00 to 03:00, so that day has 23 hours. The three calendar days are only 71 hours long, and `Math.floor` turns 2.958 into 2.

```javascript
// Subtract two moments and divide by 24 hours.
const DAY = 24 * 60 * 60 * 1000;
const ordered = new Date("2026-03-07T12:00:00-05:00");   // noon in New York, winter time
const arrives = new Date("2026-03-10T12:00:00-04:00");   // noon in New York, summer time

console.log((arrives - ordered) / (60 * 60 * 1000));     // 71
console.log((arrives - ordered) / DAY);                  // 2.9583333333333335
console.log(Math.floor((arrives - ordered) / DAY));      // 2
// Cost: no library needed, but wrong whenever a clock change lies between the dates.
```

#### 2. Count Calendar Days With Temporal **Says 3 days**

"In how many days" is a question about **calendar dates**, not about hours. Turn each moment into a date in the customer's time zone, then subtract the dates. `Temporal.PlainDate` has no time and no zone, so a clock change cannot touch the result. Always name the time zone: the same moment is already 11 March in Tokyo.

```javascript
// Convert each moment to a calendar date in the customer's zone, then subtract dates.
const zone = "America/New_York";
const ordered = Temporal.Instant.from("2026-03-07T17:00:00Z").toZonedDateTimeISO(zone);
const arrives = Temporal.Instant.from("2026-03-10T16:00:00Z").toZonedDateTimeISO(zone);

console.log(ordered.toString());   // 2026-03-07T12:00:00-05:00[America/New_York]
console.log(arrives.toString());   // 2026-03-10T12:00:00-04:00[America/New_York]

const days = ordered.toPlainDate().until(arrives.toPlainDate()).days;
console.log(days);                                                  // 3
console.log(ordered.until(arrives, { largestUnit: "hours" }).hours);   // 71
console.log(ordered.add({ days: 1 }).hoursInDay);                   // 23

// The same moment is another date elsewhere
const inTokyo = Temporal.Instant.from("2026-03-10T16:00:00Z").toZonedDateTimeISO("Asia/Tokyo");
console.log(inTokyo.toPlainDate().toString());                      // 2026-03-11
// Cost: needs Temporal (Node.js 26, recent browsers, or the polyfill).
```

- Without `Temporal`, `Math.round` hides this case, because 2.958 rounds to 3. It is a patch, not a rule: it gives wrong answers when the two times of day differ.
- `ZonedDateTime.until` with `largestUnit: "days"` also answers 3 days here, because it counts calendar days in that zone.

> **Interactive animation:** `q-31-delivery-days`

<a id="unit-7"></a>

## Unit 7 — Asynchronous JavaScript & Concurrency Internals

How one thread handles many things at once without blocking: the event loop and its queues, callbacks, promises, `async` / `await`, cancelling work with `AbortController`, and real parallel work in Web Workers.

<a id="33-event-loop"></a>

## 33. The Event Loop — Tasks, Microtasks & Rendering

### Theory

- **Order** Current code → **all** microtasks → paint if due → one task <!-- great -->
- **Microtasks** `then` / `catch` / `finally` handlers, code after `await`, `queueMicrotask` <!-- great -->
- **Tasks (macrotasks)** `setTimeout`, `setInterval`, I/O callbacks, UI events <!-- good -->
- **Risk** An endless chain of microtasks blocks painting and timers <!-- bad -->

In [topic 18](#18-execution-contexts-and-call-stack) you saw that JavaScript has one call stack. The **event loop** decides what runs next each time that stack is empty. It picks from two queues:

1. A **task** (often called a macrotask) is one job that comes from outside your running code: a timer callback, a click handler, the result of a file read. The script itself is the first task.
2. A **microtask** is a small follow-up job that the running code queues: a `then` handler, the rest of a function after `await`, a `queueMicrotask` callback.

The loop runs one task to its end. Then it runs **every** microtask, including the ones that were added while it was doing so. Only then may the browser paint a frame, and only then does the next task start.

> **Diagram:** `event-loop-turn-order` — Sync Code, Then All Microtasks, Then One Task. Call stack (`1-sync`, `2-sync`) → all microtasks (`3-microtask`) → render if needed → one task (`4-macrotask`) → drain microtasks again.

> **Analogy** 🎬
>
> **Picture it — a doctor's clinic with VIP follow-ups**
>
> Regular patients wait in the lobby. They are the tasks: timers and click events. Follow-up patients wait at the front desk. They are the microtasks: `then` handlers and `queueMicrotask` callbacks. The doctor finishes the current patient, then sees *every* follow-up at the desk, also those who arrive meanwhile. Only then does the doctor call the next patient from the lobby.

> **Key idea**
>
> Microtasks always finish before the next task and before the next paint. So a `then` handler runs before a `setTimeout(fn, 0)` callback, even when the timer was set first.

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
2. **Page frozen during a big loop?** Cut it into slices with a task between them. Microtasks do not let the browser paint. Or use a worker: [topic 38](#38-web-workers).
3. **Is `setTimeout(fn, 0)` late?** The delay is only a minimum. The callback waits for the current code and all microtasks.
4. **Animating something?** Use `requestAnimationFrame`. The browser calls it right before the paint.

> **Diagram:** `eventloop-slices-let-paint` — Only a Task Between Slices Lets the Browser Paint. One long loop blocks the page for the whole run; slices split by `await null` still block it, because microtasks run before the paint; slices split by `setTimeout` leave a gap for paint and clicks after every slice.

- **Best practice — Schedule visual animations with `requestAnimationFrame()`** The browser calls it once per frame, right before it paints. That is usually 60 times a second, or more on a faster display. Most browsers pause it in a background tab, so a hidden page does no drawing work.
- **Anti-pattern — A microtask that queues itself again (`function spin() { Promise.resolve().then(spin); }`)** The microtask queue never becomes empty. No timer fires, no click is handled and nothing is painted. The tab hangs.

> **Warning**
>
> Node.js has no paint step, but it has two extra queues. `process.nextTick(fn)` runs `fn` as soon as the current code ends. In a CommonJS file that is before the promise microtasks; in an ES module the order can be the other way round. The Node.js docs mark `process.nextTick` as legacy and recommend `queueMicrotask`. `setImmediate(fn)` is a task: it runs after the I/O callbacks of the current loop turn.

> **Interview**
>
> "What does this print?" is a very common interview question. Trace it in three passes. 1. Run the synchronous code from top to bottom. The function you pass to `new Promise(...)` runs **synchronously**, at once. 2. Run all microtasks: `then` handlers, code after `await`, `queueMicrotask` callbacks. 3. Run the next task, for example a `setTimeout` callback.

### Questions

1. Does `setTimeout(fn, 0)` run after 0 milliseconds?

What does the `0` in `setTimeout(fn, 0)` mean?

#### 1. Queue as a Macrotask **Minimum delay only**

No. The `0` is a **minimum delay**, not a promise. The callback becomes a task. It has to wait for the current code, then for all microtasks, then for the tasks that are ahead of it. Two limits add more delay. In a browser, a timer that was set from inside a timer callback more than 5 levels deep waits at least 4 ms. In Node.js, a delay below 1 is set to 1 ms.

2. In which order are these lines printed?

#### 1. Sync, Microtasks, Then Timers **Timer comes last**

Sort every line into one of three groups: runs now, microtask, or task. Run the synchronous code first: `A`, then `B` (the function passed to `new Promise` runs at once), then `E`. Now empty the microtask queue: `C`, then `D`, which was added while `C` ran. The timer is a task, so it comes last.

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

Work in small slices and give control back between them. Waiting for a **task** (here a `setTimeout`) lets the browser handle clicks and paint. Waiting for a microtask (`await null`) does not, because all microtasks run before the paint. Chrome and Firefox also offer `scheduler.yield()` for this pause. Safari and Node.js 26 do not have it, so test for it before you call it.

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

> **Interactive animation:** `q-32-slices`

<a id="34-callbacks-and-ioc"></a>

## 34. Callbacks & Inversion of Control

### Theory

- **Error-first** The older Node.js style: `callback(err, data)` <!-- ok -->
- **Inversion of control** Other code decides when your next step runs <!-- bad -->
- **Zalgo** A callback that runs at once on some calls and later on others <!-- bad -->
- **Bridge** Wrap a callback API with `new Promise(...)` or `util.promisify` <!-- great -->

A **callback** is a function that you pass to another function, which calls it when the work is done. Before promises, all asynchronous code worked this way. Node.js uses the **error-first** form: `fs.readFile(path, (err, data) => ...)`. The error comes first, and it is `null` when all went well.

Callbacks inside callbacks are hard to read, but that is the smaller problem. The bigger one is **inversion of control**: your next step is now in the hands of someone else's code. You have to trust that code in three ways:

1. It calls your callback **once**, not twice. Twice could mean that an order is charged twice.
2. It calls your callback **at all**. If it never does, your program waits for ever.
3. It calls your callback **at the same moment every time**. Some functions call it at once when the answer is in a cache, and later when it is not. Programmers call this mistake **Zalgo**. The lines after the call then run before the callback on one call and after it on the next.

> **Diagram:** `callback-vs-promise-control` — A Callback Hands Over Control — a Promise Takes It Back. Raw callback: the library may call it twice, never, or synchronously. Promise: settles at most once, `then` always runs later, errors become rejections.

> **Analogy** 🎬
>
> **Picture it — handing over your credit card vs paying with a one-time voucher**
>
> A raw callback is like handing your credit card to a stranger. You hope they charge it once. A promise is like a voucher that works one time only. The engine enforces three rules: the promise settles at most once, its handlers always run later as microtasks, and you get either a value or an error.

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
3. **Handing your next step to a library?** Check what happens if it calls you twice or never. A promise settles only once ([topic 35](#35-promises-in-depth)).
4. **In an error-first callback,** handle `err` first and return, so the success code does not run.

- **Best practice — Turn old callback APIs into promises at the edge of your code** In Node.js, import from `node:fs/promises` or wrap the function with `util.promisify(fn)`. The rest of your code then uses only `async` and `await`.
- **Anti-pattern — Calling the callback at once on some calls and later on others** Say a cache hit calls `cb(null, cached)` at once, and a cache miss calls it after a file read. The caller can no longer tell which line runs first. On a hit, call it with `queueMicrotask(() => cb(null, cached))`, or return a promise. Then it always runs later.

> **Diagram:** `zalgo-hit-and-miss-order` — The Same Call Prints in Two Orders Until the Callback Is Always Late. Cache miss: `after`, then `Asha`. Cache hit with a direct call: `Asha`, then `after`. Cache hit with `queueMicrotask`: `after`, then `Asha` again.

> **Warning**
>
> In an error-first callback, check `err` first and `return`. Without the `return`, the code goes on and uses `data`, which is `undefined` after a failure.

> **Interview**
>
> Why do promises solve inversion of control? A promise gives three guarantees. 1. It settles **once**. A second call to `resolve()` or `reject()` does nothing. 2. A `.then()` handler **never** runs at once. It always runs later, as a microtask, so there is no Zalgo. 3. An error thrown in the executor (the function passed to `new Promise`) or in a `.then()` handler becomes a rejection.

> **Interactive animation:** `zalgo-order` — rendered by the page script in the HTML version.

### Questions

1. Write your own `promisify` for callbacks of the form `(err, data)`.

#### 1. Wrap in a Promise **Keeps `this` for methods**

Picture a wrapper around the old function. The wrapper passes your arguments on, adds its own callback as the last argument, and returns a promise. That callback rejects the promise when `err` is set and resolves it with `data` otherwise. Use a normal `function`, not an arrow, and pass `this` on with `call`, so that the wrapper also works for methods.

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

2. A payment library calls your callback twice for one order, and the book is shipped twice. How do you protect your code?

```text
pay(501, ship) should ship order 501 once.
Dune starts with stock 3. After one sale the stock must be 2, not 1.
```

#### 1. Trust the Library **Ships twice**

This is the bug. You hand `ship` to the library, and the library decides how often it runs. Here a retry inside `pay` reports success a second time. Your callback has no memory, so it ships again.

```javascript
// Baseline: pass the callback as it is and hope it runs once.
// A payment library with a bug: a retry reports success a second time.
const pay = (orderId, cb) => {
  setTimeout(() => cb(null, orderId), 1);
  setTimeout(() => cb(null, orderId), 2);
};

const dune = { id: 1, title: "Dune", price: 12, stock: 3 };
const ship = (err, orderId) => {
  dune.stock--;
  console.log(`order ${orderId} shipped, stock ${dune.stock}`);
  // order 501 shipped, stock 2
  // order 501 shipped, stock 1   (the second call)
};

pay(501, ship);
// Cost: one order, two parcels. The library controls how often your code runs.
```

#### 2. Wrap the Callback in once **Later calls ignored**

Give the library a guard instead of the real callback. The guard keeps one flag, `called`, in a closure. The first call sets the flag and passes its arguments on. Every later call sees the flag and stops.

```javascript
// Approach: a wrapper that lets only the first call through.
const once = (fn) => {
  let called = false;
  return function (...args) {
    if (called) return;            // the second call stops here
    called = true;
    return fn.apply(this, args);   // keep `this` and all arguments
  };
};

const pay = (orderId, cb) => {
  setTimeout(() => cb(null, orderId), 1);
  setTimeout(() => cb(null, orderId), 2);
};

const dune = { id: 1, title: "Dune", price: 12, stock: 3 };
const ship = (err, orderId) => {
  dune.stock--;
  console.log(`order ${orderId} shipped, stock ${dune.stock}`);
  // order 501 shipped, stock 2
};

pay(501, once(ship));
setTimeout(() => console.log("stock at the end:", dune.stock), 10);   // stock at the end: 2
// Cost: one flag per callback. It fixes "called twice", not "never called".
```

- A promise gives you the same guard for free: it settles once, and a second `resolve` does nothing. Wrapping `pay` in `new Promise` is the long-term fix.
- `once` does not help when the library never calls you. For that case add a timeout ([topic 37](#37-concurrency-and-cancellation)).

> **Interactive animation:** `q-33-once`

3. Three callbacks are nested to read a user, then the user's last order, then the book of that order. Rewrite the pyramid as a flat function.

```text
users:  7   -> { name: "Ada", lastOrderId: 501 }
orders: 501 -> { bookId: 1 }
books:  1   -> { title: "Dune" }
Wanted: "Ada bought Dune", and one clear error for user 8, who does not exist.
```

#### 1. Nested Callbacks **Error check on every level**

Each read needs the result of the read before it, so each callback sits inside the one before. The code grows to the right. Every level must repeat `if (err) return done(err)`. Forget it once and an error is lost.

```javascript
// Baseline: three reads, three levels of nesting, three error checks.
const users = { 7: { id: 7, name: "Ada", lastOrderId: 501 } };
const orders = { 501: { id: 501, bookId: 1 } };
const books = { 1: { id: 1, title: "Dune", price: 12, stock: 3 } };

// An error-first callback API: cb(err) or cb(null, record)
const read = (table, id, cb) =>
  setTimeout(() => (table[id] ? cb(null, table[id]) : cb(new Error(`no record ${id}`))), 1);

function lastBook(userId, done) {
  read(users, userId, (err, user) => {
    if (err) return done(err);
    read(orders, user.lastOrderId, (err, order) => {
      if (err) return done(err);
      read(books, order.bookId, (err, book) => {
        if (err) return done(err);
        done(null, `${user.name} bought ${book.title}`);
      });
    });
  });
}

lastBook(7, (err, text) => console.log(err ? err.message : text));   // Ada bought Dune
lastBook(8, (err, text) => console.log(err ? err.message : text));   // no record 8
// "no record 8" is printed first: that call fails after one read, the other needs three.
// Cost: one more level and one more error check for every step you add.
```

#### 2. Promisify Once, Then await **One try/catch**

Wrap the callback API one time with `promisify` from `node:util`. After that each read is one line with `await`, and the lines stay at the same depth. A failed read rejects its promise, the `await` throws, and one `try`/`catch` around the call sees every error.

```javascript
// Approach: turn read() into a promise function, then write the steps top to bottom.
import { promisify } from "node:util";

const users = { 7: { id: 7, name: "Ada", lastOrderId: 501 } };
const orders = { 501: { id: 501, bookId: 1 } };
const books = { 1: { id: 1, title: "Dune", price: 12, stock: 3 } };
const read = (table, id, cb) =>
  setTimeout(() => (table[id] ? cb(null, table[id]) : cb(new Error(`no record ${id}`))), 1);

const readAsync = promisify(read);   // (table, id) => Promise

async function lastBook(userId) {
  const user = await readAsync(users, userId);
  const order = await readAsync(orders, user.lastOrderId);
  const book = await readAsync(books, order.bookId);
  return `${user.name} bought ${book.title}`;
}

console.log(await lastBook(7));   // Ada bought Dune
try {
  await lastBook(8);
} catch (err) {
  console.log(err.message);       // no record 8
}
// Cost: the same three reads, one after another. Only the shape of the code changed.
```

> **Interactive animation:** `q-33-flat-async`

<a id="35-promises-in-depth"></a>

## 35. Promises In Depth

### Theory

- **Chaining** Every `.then()` / `.catch()` returns a **new** Promise <!-- great -->
- **Flattening** Returning a Promise inside `.then()` unwraps it <!-- great -->
- **ES2024 helper** `Promise.withResolvers()` <!-- great -->
- **Danger** An unhandled rejection stops a Node.js process <!-- bad -->

In [topic 12](#12-promises-and-async-basics) you used promises. Now look inside one. A promise is in one of three states. It starts as `pending`. It then becomes `fulfilled` (it has a value) or `rejected` (it has an error), and after that it never changes again.

Every call to `.then(onFulfilled, onRejected)` returns a **new** promise. What your handler does decides how that new promise ends:

1. The handler returns a value: the new promise is fulfilled with that value.
2. The handler throws: the new promise is rejected with that error.
3. The handler returns another promise: the new promise waits for it and ends the same way.

Sometimes the code that must settle a promise is outside the `new Promise(...)` call, for example in an event handler. **`Promise.withResolvers()`** (ES2024) is made for that. It returns `{ promise, resolve, reject }`.

> **Analogy** 🎬
>
> **Picture it — an error-skipping assembly line**
>
> A `.then()` chain is an assembly line with two tracks: a green track for values and a red track for errors. If a step throws, the item moves to the red track. It passes every `.then()` station without stopping, until it reaches the first `.catch()` station. That station can repair it and send it back to the green track.

> **Key idea**
>
> A promise settles once and never changes after that. Every `.then()` and `.catch()` returns a new promise, so a chain is a row of promises, each one decided by the handler before it.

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

- **Best practice — Return or `await` every promise, and end each chain with a `.catch()`** A rejection that no handler takes is an unhandled rejection. Since Node.js 15 the default is to throw it as an error, which ends the process, unless you listen for the `unhandledRejection` event.
- **Anti-pattern — Wrapping a promise in `new Promise`** `new Promise((res, rej) => fetch(u).then(res).catch(rej))` adds nothing, because `fetch(u)` already is a promise. It is also easy to forget the `.catch(rej)` part, and then an error leaves the new promise pending for ever. Write `return fetch(u)`.

> **Warning**
>
> A `.then()` handler that starts a promise and does not return it breaks the chain. The next step runs at once with `undefined`, and nobody catches an error from the forgotten promise.

> **Interview**
>
> What is the difference between `p.then(onOk, onErr)` and `p.then(onOk).catch(onErr)`? In the first form, `onErr` only sees a rejection of `p`. If `onOk` throws, `onErr` does **not** catch it. In the second form, `.catch(onErr)` catches a rejection of `p` and an error thrown by `onOk`.

#### Starting a chain safely with `Promise.try`

Some functions return a plain value, some return a promise, and some throw at once. `Promise.try(fn)` (ES2025) calls `fn` and gives you one promise for all three cases. A thrown error becomes a rejection, so one `.catch()` handles everything. On an older engine, `new Promise((resolve) => resolve(fn()))` does the same.

```javascript
const attempt = (fn) =>
  Promise.try ? Promise.try(fn) : new Promise((resolve) => resolve(fn()));

console.log(await attempt(() => 1));                                    // 1
console.log(await attempt(async () => 2));                              // 2
console.log(await attempt(() => JSON.parse("{")).catch((e) => e.name)); // SyntaxError
```

> **Diagram:** `promise-try-three-cases` — Promise.try Turns a Value, a Promise and a Throw Into One Promise. `() => 1` → fulfilled with `1`; `async () => 2` → fulfilled with `2`; `() => JSON.parse("{")` throws → rejected with `SyntaxError`, which `.catch()` receives.

### Questions

1. Why does a promise still fulfil with 1 after more resolve and throw?

Why does `new Promise((resolve) => { resolve(1); resolve(2); throw new Error("ignored"); })` still fulfill with `1`?

#### 1. Settle Only Once **Later calls ignored**

A promise settles **at most once**. Go through the executor line by line and stop at the first call that settles it. Here that is `resolve(1)`: the promise is now fulfilled with `1`. The later `resolve(2)` does nothing. The `throw` would normally reject the promise, but it comes too late and is ignored without any message.

> **Interactive animation:** `q-34-settle-once`

2. Implement `Promise.all` yourself.

#### 1. One Slot per Input **Input order kept**

Picture one empty slot per input and a counter of how many are still open. Each result goes into the slot of its own index, so the results stay in the **input** order, whatever finishes first. When the counter reaches 0, resolve with the slots. The first rejection rejects the whole result. Two edge cases: wrap each input in `Promise.resolve`, because it may be a plain value, and resolve an empty list at once.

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

3. What does this chain print, and what is the final result? It has a `.catch` in the middle and a `.finally` that returns a value.

```text
findBook("Ulysses") rejects with the error "Ulysses is out of stock".
The chain is: .then -> .catch -> .finally -> .then
```

#### 1. Follow the Value Through Each Step **finally passes it on**

Go through the chain one step at a time and ask two things: is the promise fulfilled or rejected, and does this step have a handler for that state? A `.then` with one function has no handler for a rejection, so it is skipped. A `.catch` that returns a value repairs the chain. `.finally` gets no argument and its return value is dropped. Only a `throw` inside `.finally` (or a rejected promise that it returns) changes the outcome.

```javascript
// Approach: trace the state (fulfilled or rejected) from one step to the next.
const findBook = (title) => Promise.reject(new Error(`${title} is out of stock`));

const result = await findBook("Ulysses")
  .then((book) => { console.log("then 1:", book); return book; })          // skipped
  .catch((err) => { console.log("catch:", err.message); return "Emma"; })  // catch: Ulysses is out of stock
  .finally(() => { console.log("finally"); return "ignored"; })            // finally
  .then((book) => { console.log("then 2:", book); return book.length; });  // then 2: Emma
console.log("result:", result);   // result: 4

// The one way finally changes the outcome: it throws.
await Promise.resolve("Dune")
  .finally(() => { throw new Error("cleanup failed"); })
  .catch((err) => console.log("after finally:", err.message));   // after finally: cleanup failed
// Cost: every step makes a new promise and runs in its own microtask.
```

- `then 1` never prints. The rejection goes past it to the first step that has a rejection handler.
- After `.catch` returns `"Emma"`, the chain is fulfilled again. That is why `then 2` runs.
- Use `.finally` for clean-up that must run in both cases, such as hiding a spinner. Do not use it to produce a value.

> **Interactive animation:** `q-34-catch-finally`

<a id="36-async-await-internals"></a>

## 36. `async` / `await` Internals & Pitfalls

### Theory

- **How it works** The function pauses at each `await` and continues later <!-- great -->
- **Return value** An `async` function *always* returns a promise <!-- great -->
- **Pausing** `await x` gives control back to the caller <!-- good -->
- **`return await`** Needed inside `try/catch` to catch a rejection <!-- bad -->

An `async` function runs like normal code until it reaches its first `await`. At `await expr`, four things happen:

1. If `expr` is not a promise, the engine wraps it in one, as `Promise.resolve(expr)` does.
2. The function pauses. Its local variables are kept.
3. The caller gets a pending promise back at once and goes on with its own next line.
4. When `expr` settles, the rest of the function is queued as a **microtask** ([topic 33](#33-event-loop)).

So even `await 42` pauses the function for one microtask.

> **Diagram:** `await-splits-the-function` — An async Function Runs at Once Until Its First await. Caller prints `1` → `work()` prints `2` and stops at `await null` → the caller goes on and prints `3` → the stack is empty, so the microtask resumes `work()` and prints `4`.

> **Analogy** 🎬
>
> **Picture it — pausing a video call to check a document**
>
> An `await` does not stop the whole office, which is the main thread. It only puts *your* function on hold, and everyone else keeps working. When your data arrives, the event loop lets your function continue on the next line.

> **Key idea**
>
> `await` pauses only the function it is in. The code before the first `await` runs at once. Everything after an `await` runs later, as a microtask.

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

- **Best practice — Write `return await` inside `try/catch`, and use `for...of` for one-after-another work** `arr.forEach(async (x) => await save(x))` starts every `save` and waits for none of them. `for (const x of arr) await save(x)` waits for each one.
- **Anti-pattern — Awaiting independent requests one by one in a loop** Ten requests that do not depend on each other then take ten times as long. Start them together with `Promise.all(urls.map((url) => fetch(url)))`, or use a pool with a limit ([topic 37](#37-concurrency-and-cancellation)).

> **Warning**
>
> `return promise` inside `try` does not wait. The function leaves the `try` block first, and a later rejection goes past your `catch` to the caller. Write `return await promise`.

> **Interview**
>
> You can use `await` at the top level of an ES module, in browsers and in Node.js. A module that imports such a module waits until that `await` has finished. So use it for quick start-up work such as reading a config file. A slow network call there delays every module that depends on it.

### Questions

1. Why does `forEach` with an async callback finish before the work?

Why does `[1, 2, 3].forEach(async (n) => { await work(n); })` finish before any `work(n)` completes?

#### 1. Use for...of or Promise.all **Returned promises ignored**

Ask who receives the promise that each callback returns. `forEach` throws its callback's return value away, so nobody waits for those three promises. `forEach` returns after it has started all three calls. Write `for (const n of [1, 2, 3]) await work(n)` to run them one after another. Write `await Promise.all([1, 2, 3].map((n) => work(n)))` to run them together and wait for all.

2. In which order does this print, and which line surprises most people?

#### 1. Run Until First Await **2 before 3**

An `async` function runs **synchronously** until its first `await`. So calling `work()` prints `2` right away, before the caller reaches `3`. This is the line that surprises people, because they expect an `async` function to start later. Everything after the `await` becomes a microtask, so `4` comes last.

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

> **Interactive animation:** `q-35-first-await`

3. If a second request fails first, why may Node.js exit?

You start two requests and await them one after the other. If the second fails first, Node.js may exit. Why?

#### 1. Attach Handlers Right Away **Unhandled rejection ends process**

Track which promise has a handler at each moment. While you wait for the first promise, the second has none. If it rejects in that time, it counts as an **unhandled rejection**, and by default that ends a Node.js process. Pass both to `Promise.all`, or to `Promise.allSettled`, right away. Then both have a handler from the start.

```javascript
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const slow = async () => { await wait(20); return "ok"; };
const failsFast = async () => { throw new Error("early failure"); };

// Risky: const a = slow(); const b = failsFast(); await a; await b;
const results = await Promise.allSettled([slow(), failsFast()]);
console.log(results.map((r) => r.value ?? r.reason.message));   // [ 'ok', 'early failure' ]
```

> **Interactive animation:** `q-35-early-rejection`

<a id="37-concurrency-and-cancellation"></a>

## 37. Concurrency Patterns, Async Iteration & Cancellation

### Theory

- **All succeed** `Promise.all` (rejects on the first rejection) <!-- great -->
- **All results** `Promise.allSettled` (never rejects; reports each outcome) <!-- great -->
- **First settled / fulfilled** `Promise.race` / `Promise.any` <!-- good -->
- **Cancellation** `AbortController` + `AbortSignal.timeout(ms)` <!-- great -->

A real program seldom waits for just one promise. The bookshop loads a book, its reviews and its stock at the same time. JavaScript gives you three tools for this:

1. Four **combinators**: functions that take a list of promises and return one promise for the whole list.
2. **`for await...of`** with `async function*`, to read data that arrives piece by piece, such as pages of search results.
3. **`AbortController`**, the standard way to cancel. Its signal works with `fetch()`, streams, timers and event listeners.

> **Interactive animation:** `promise-concurrency` — rendered by the page script in the HTML version.

#### The four Promise combinators

1. **`Promise.all(list)`:** Fulfills with an array of all values when *every* promise fulfills. Rejects as soon as *one* rejects.
2. **`Promise.allSettled(list)`:** Waits until *every* promise has settled and never rejects. It fulfills with one object per promise: `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.
3. **`Promise.race(list)`:** Ends the same way as the *first* promise that settles, whether it fulfills or rejects. Useful for a timeout.
4. **`Promise.any(list)`:** Fulfills with the *first* promise that fulfills. Rejects with an `AggregateError` only when *all* reject. Useful when several servers hold the same file.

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

// Cancelling with AbortController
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

- **Best practice — Give every `fetch()` a time limit, for example `signal: AbortSignal.timeout(5000)`** `fetch` has no timeout option. A request to a server that does not answer keeps its connection open and leaves the user waiting.
- **Anti-pattern — Passing 5,000 requests to `Promise.all` at once** All 5,000 start at the same moment. The server may refuse them, and your own machine can run out of connections. Run them through a pool with a limit, for example 5 to 10 at a time (see question 1).

> **Key idea**
>
> A combinator does not start, stop or speed up anything. The promises are already running when you pass them in. The combinator only decides when the combined promise settles and with what.

> **Warning**
>
> When `Promise.all` or `Promise.race` settles early, the other promises keep running. Their work is not cancelled. To stop it, pass an `AbortSignal` to each operation and abort it yourself.

> **Interview**
>
> `AbortController` cannot stop a running JavaScript function. Calling `abort()` does two things: it sets `signal.aborted` to `true`, and it fires an `abort` event on the signal. APIs that accept a signal react to it and stop their own work: `fetch`, `addEventListener`, and in Node.js `fs.readFile` and the timers of `node:timers/promises`. Your own long function must check `signal.aborted` itself.

#### The stale response problem

A user types "ja" and then "java". Two requests start, and nothing promises that they finish in the same order. If the answer for "ja" arrives last, it overwrites the right one. Cancel the old request whenever a new one starts.

> **Diagram:** `stale-response-abort-old` — The Last Answer Wins Unless You Abort the Older Request. Without abort: `java` answers at 10 ms, then `ja` answers at 20 ms and overwrites it. With abort: `ja` is cancelled when `java` starts, so `results for java` stays.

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

Picture `limit` workers at one shared list, with a counter `next` that points at the next free job. Each worker takes a job, waits for it, then takes the next one, until the list is empty. JavaScript runs one piece of code at a time, and `const i = next++` has no `await` in it, so two workers can never take the same index. Store each result at its own index to keep the input order.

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

You have two reasons to stop, so you need one signal that fires for either. `AbortSignal.any` takes a list of signals and returns a signal that aborts as soon as one of them does. Its `reason` is the reason of the signal that fired first. A timeout gives a `TimeoutError`. A call to `abort()` without an argument gives an `AbortError`. Check `signal.reason.name` to show the right message.

```javascript
const user = new AbortController();
const signal = AbortSignal.any([user.signal, AbortSignal.timeout(10)]);

await new Promise((resolve) => {
  const keepAlive = setTimeout(() => {}, 1000);   // Node.js would exit without open work
  signal.addEventListener("abort", () => { clearTimeout(keepAlive); resolve(); });
});
console.log(signal.reason.name);   // TimeoutError
```

3. Give any promise a time limit of 10 ms. Then explain why the slow work still finishes in the background, and stop it.

```text
slowSearch("dune") needs 30 ms. The limit is 10 ms.
Wanted: a TimeoutError after 10 ms, and no search that keeps running.
```

#### 1. Race Against a Timeout Signal **Loser keeps running**

`AbortSignal.timeout(10)` gives a signal that aborts by itself after 10 ms with a `TimeoutError`. Turn its `abort` event into a promise that rejects, and let it race against the work with `Promise.race`. The caller gets the error on time. But `Promise.race` only stops **waiting**. It cannot reach into `slowSearch`, so the search runs to the end and its result is thrown away.

```javascript
// Baseline: race the work against a promise that rejects when the signal aborts.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const log = [];
const slowSearch = async (query) => {
  await wait(30);
  log.push(`search "${query}" finished`);
  return [`results for ${query}`];
};

const withTimeout = (promise, ms) => {
  const signal = AbortSignal.timeout(ms);
  const timeout = new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
  return Promise.race([promise, timeout]);
};

try {
  await withTimeout(slowSearch("dune"), 10);
} catch (err) {
  console.log(err.name);   // TimeoutError
}
await wait(40);
console.log(log);          // [ 'search "dune" finished' ]
console.log(await withTimeout(slowSearch("emma"), 100));   // [ 'results for emma' ]
// Cost: the caller is free after 10 ms, but the search still uses time, memory and a connection.
```

#### 2. Hand the Signal to the Work **Work stops too**

Cancelling is cooperative: the work must listen to the signal. So `withTimeout` now takes a function, creates the signal, and passes it in. `wait` clears its timer and rejects when the signal aborts. Keep the race as well. It protects you from work that ignores the signal.

```javascript
// Approach: one signal does both jobs. It rejects the race and it stops the work.
const log = [];

// A wait that ends early when the signal aborts
const wait = (ms, signal) => new Promise((resolve, reject) => {
  signal?.throwIfAborted();
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
});

const slowSearch = async (query, signal) => {
  await wait(30, signal);                 // throws here when the signal aborts
  log.push(`search "${query}" finished`);
  return [`results for ${query}`];
};

const withTimeout = (start, ms) => {
  const signal = AbortSignal.timeout(ms);
  const timeout = new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
  return Promise.race([start(signal), timeout]);
};

try {
  await withTimeout((signal) => slowSearch("dune", signal), 10);
} catch (err) {
  console.log(err.name);   // TimeoutError
}
await wait(40);
console.log(log);          // []
console.log(await withTimeout((signal) => slowSearch("emma", signal), 100));   // [ 'results for emma' ]
// Cost: every slow step inside the work must accept the signal. fetch() already does.
```

- `AbortSignal.timeout()` has no cancel method. When the work wins, the timer still runs to its end. For very long limits use an `AbortController` with `setTimeout` and call `clearTimeout` when the work is done.
- With `fetch`, pass the signal as `fetch(url, { signal })`. The request is then aborted for you and the promise rejects.

> **Interactive animation:** `q-36-timeout-race`

<a id="38-web-workers"></a>

## 38. Web Workers & Off-Thread Parallelism

### Theory

- **Runs in** Its own thread, with its own memory and event loop <!-- great -->
- **Talks by** `postMessage()`: the data is copied, or transferred <!-- great -->
- **Transfer** Moves an `ArrayBuffer` to the other thread without copying it <!-- great -->
- **Limit** No DOM and no `window` inside a worker <!-- ok -->

The browser's main thread runs your JavaScript and also lays out and paints the page. At 60 frames a second, it has about 16.7 ms per frame for all of that. A long calculation takes that time away, and the page freezes. Examples are an image filter, parsing a 20 MB CSV file, or encrypting a file.

A **Web Worker** runs a script on a second thread. Node.js has the same idea in **`node:worker_threads`**. Three rules describe how workers behave:

1. A worker has its own global scope, its own memory and its own event loop. It cannot touch the page.
2. The threads share no ordinary objects, so two threads can never change the same object at the same time. They talk by sending messages with `postMessage`.
3. A message is **copied** by default. The copy is made with the structured clone algorithm, which also handles `Map`, `Set`, `Date` and nested objects, but not functions. For a large `ArrayBuffer`, name it in the **transfer list** (the second argument). Then the memory moves to the other thread and nothing is copied.

> **Analogy** 🎬
>
> **Picture it — a restaurant front-of-house waiter and a back-kitchen chef**
>
> The main thread is the waiter, who greets guests and keeps the dining room running. The waiter does not chop a sack of onions at the table, because every guest would have to wait. Instead the waiter hands an order ticket (`postMessage`) to the chef in the kitchen (the worker) and serves other tables until the kitchen rings the bell (`onmessage`).

> **Key idea**
>
> Threads do not share objects. Every message is either copied, so both sides have their own version, or transferred, so only the receiver has it.

> **Interactive animation:** `web-worker` — rendered by the page script in the HTML version.

```javascript
// main.js (browser) — send a 32 MB buffer to a worker without copying it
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
  // Heavy work here does not block the page
  bytes[0] = 42;
  self.postMessage(bytes.buffer, [bytes.buffer]);
};
```

> **Diagram:** `worker-clone-vs-transfer` — Cloning 32 MB doubles the memory, transferring moves it. `postMessage(buffer)` → both threads hold 32 MB; `postMessage(buffer, [buffer])` → the sender sees `byteLength` 0 and only the worker holds the 32 MB.

#### Shared memory: SharedArrayBuffer and Atomics

So far the threads have talked only with messages. There are three ways to hand bytes to another thread:

1. **Copy.** `postMessage(buffer)` clones the bytes. Each thread then has its own block, and a change in one is not seen in the other.
2. **Transfer.** `postMessage(buffer, [buffer])` moves the block. The sender's buffer becomes empty (`byteLength` is `0`).
3. **Share.** `postMessage(sharedBuffer)` with a `SharedArrayBuffer`. The receiver gets a new `SharedArrayBuffer` object, but both objects point to the **same block of memory**. A write in one thread is seen by the other. A `SharedArrayBuffer` cannot be put in the transfer list.

> **Diagram:** `worker-copy-transfer-share` — Copy Makes Two Blocks, Transfer Moves One, Share Lets Both Threads Use One. Copy: main and worker each hold 8 bytes. Transfer: main has `byteLength` 0, the worker has the 8 bytes. Share: both views read and write the same 8 bytes.

A buffer is only raw bytes. To read or write numbers you put a **typed array view** over it, such as `Int32Array`. Each `Int32Array` slot takes 4 bytes, so a buffer of 8 bytes gives two slots. Every thread makes its own view over the shared buffer.

This file runs as it is on Node.js. Slot 0 holds the stock of Dune. Slot 1 is a flag that the worker sets when it is done.

```javascript
import { Worker, isMainThread, workerData } from "node:worker_threads";

if (isMainThread) {
  const shared = new SharedArrayBuffer(8);            // 8 bytes = two 32-bit slots
  const view = new Int32Array(shared);                // [stock, done flag]
  view[0] = 3;                                        // Dune: 3 copies in stock
  new Worker(new URL(import.meta.url), { workerData: shared });
  Atomics.wait(view, 1, 0);                           // sleep while the flag is still 0
  console.log("stock:", Atomics.load(view, 0));       // stock: 2
  console.log("bytes:", shared.byteLength);           // bytes: 8
} else {
  const view = new Int32Array(workerData);            // a second view, the same memory
  Atomics.sub(view, 0, 1);                            // sell one copy
  Atomics.store(view, 1, 1);                          // set the done flag
  Atomics.notify(view, 1);                            // wake the thread that sleeps on slot 1
}
```

The main thread never received a message. It read the new stock straight from the shared memory. `byteLength` is still `8`, because sharing does not empty the sender's buffer.

**Why `view[0]++` can lose an update.** The line looks like one step, but the engine does three:

1. Read the value in `view[0]`.
2. Add 1 to that copy.
3. Write the result back to `view[0]`.

Two threads really run at the same time. Both can read `0` before either one writes. Then both write `1`, and one of the two additions is gone. This is called a **lost update**, and the situation is called a **race**: the result depends on which thread is faster.

> **Diagram:** `atomics-lost-update-lanes` — Two Threads Run view[0]++ and One Sale Is Lost; Atomics.add Counts Both. Plain `++`: A reads 0 → B reads 0 → A writes 1 → B writes 1 → `view[0]` is 1. `Atomics.add`: A adds as one step → 1, B adds as one step → 2.

> **Interactive animation:** `shared-counter-lost-update`

**The `Atomics` object** holds static methods (like `Math`) that work on one slot as a single step. An operation is **atomic** when no other thread can see or change the slot in the middle of it. The methods take an integer typed array, an index, and often a value:

1. `Atomics.load(view, i)` reads the slot.
2. `Atomics.store(view, i, value)` writes the slot and returns the value it stored.
3. `Atomics.add(view, i, n)` and `Atomics.sub(view, i, n)` change the slot and return the **old** value.
4. `Atomics.compareExchange(view, i, expected, replacement)` writes `replacement` only if the slot still holds `expected`. It always returns the old value. If the old value equals `expected`, the write happened. If not, another thread was faster: read again and retry.

```javascript
// The return values, shown on one thread. They are the same with several threads.
const stock = new Int32Array(new SharedArrayBuffer(4));

console.log(Atomics.store(stock, 0, 3));                // 3
console.log(Atomics.add(stock, 0, 2));                  // 3
console.log(Atomics.load(stock, 0));                    // 5
console.log(Atomics.compareExchange(stock, 0, 5, 4));   // 5
console.log(Atomics.compareExchange(stock, 0, 5, 9));   // 4
console.log(Atomics.load(stock, 0));                    // 4
console.log(typeof Atomics.pause);                      // function
```

The first `compareExchange` expected `5`, found `5` and wrote `4`. The second also expected `5` but found `4`, so it wrote nothing and the stock stayed `4`.

**Sleeping and waking.** A thread sometimes has to wait until another thread has changed a slot. These methods need an `Int32Array` or `BigInt64Array` view over a `SharedArrayBuffer`:

1. `Atomics.wait(view, i, value, timeout)` puts the thread to sleep, but only if the slot still holds `value`. It returns `"not-equal"` at once if the slot holds something else, `"ok"` when another thread wakes it, and `"timed-out"` when the optional timeout in milliseconds ends first.
2. `Atomics.wait` **blocks** the thread: nothing else runs on it. A browser does not allow that on the main thread and throws a `TypeError`. Use it in workers. Node.js allows it on the main thread, as in the snippet above, but the event loop stands still while it sleeps.
3. `Atomics.notify(view, i, count)` wakes up to `count` threads that sleep on that slot (all of them if you leave `count` out). It returns how many it woke.
4. `Atomics.waitAsync(view, i, value, timeout)` does not block. It returns `{ async: false, value: "not-equal" }` at once, or `{ async: true, value: promise }`. The promise fulfils with `"ok"` or `"timed-out"`. Use this form on the main thread.
5. `Atomics.pause()` tells the CPU that the thread is spinning in a short loop while it waits for a slot. The thread does not sleep. It is a finished proposal, expected in ES2027, and already works in Node.js 26.

**In the browser, sharing needs cross-origin isolation.** Browsers switched shared memory off at the start of 2018 because of the Spectre attack. Since 2020 they allow it again, but only on a page that is in a secure context (HTTPS) and is **cross-origin isolated**. A page becomes isolated when its server sends these two headers:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Check the global `crossOriginIsolated` before you create the buffer. When it is `false`, the `SharedArrayBuffer` constructor is hidden and `postMessage` throws for shared buffers. `Cross-Origin-Embedder-Policy` also accepts the value `credentialless`. Node.js has no such rule, so the snippets above run without any headers.

```javascript
// Browser only: fall back to a normal buffer and messages when the page is not isolated
const buffer = globalThis.crossOriginIsolated
  ? new SharedArrayBuffer(8)
  : new ArrayBuffer(8);
console.log(buffer.byteLength);   // 8
```

> **Warning**
>
> `Atomics` makes one operation safe, not a group of them. `if (Atomics.load(stock, 0) > 0) Atomics.sub(stock, 0, 1)` is still a race: two threads can both see `1` and both subtract, and the stock becomes `-1`. For "check, then change", read the value, compute the new one, and write it with `Atomics.compareExchange` in a retry loop.

> **Tip**
>
> Start with messages and transfers. They cannot lose an update. Move to shared memory only when you have measured that copying or message traffic is the slow part, for example with large images, audio buffers or WebAssembly threads.

#### When to Use It & How to Approach Problems with It

1. **Heavy work that freezes the page?** Move it into a worker. Waiting on the network does not need one.
2. **A worker needs the DOM?** It has none. Send it data and let the main thread update the page.
3. **Sending large buffers?** Put the `ArrayBuffer` in the transfer list, so it moves instead of being copied.
4. **Many small tasks?** Keep workers alive and tag each message with an id. Start-up and copying can cost more than the work.

- **Best practice — Transfer an `ArrayBuffer` when you send megabytes to another thread** A copy of 32 MB needs a second 32 MB of memory and took about 30 ms in our test on Node.js 26.15.1. The transfer took about 2 ms and needed no extra memory.
- **Anti-pattern — Starting a new worker for every 1 ms task** Starting a worker costs time and memory. In our test on Node.js 26.15.1, a new worker needed about 20 ms before its first answer came back. Keep a small pool of workers alive and reuse them. A good upper limit for the pool size is `navigator.hardwareConcurrency`, the number of logical processors.

> **Diagram:** `worker-startup-vs-job-size` — A Worker Pays Off Only When the Job Is Bigger Than Its Start-Up Cost. A 2 ms job: 2 ms on the main thread, but about 22 ms with a new worker. A 200 ms job: the main thread is blocked for 200 ms, or stays free while the worker computes.

> **Warning**
>
> After a transfer, the sender's buffer is detached: its `byteLength` is `0` and its data is gone on that side. Read or copy what you still need before you send it.

> **Interview**
>
> When *can* two threads share memory directly? With a **`SharedArrayBuffer`**, used together with **`Atomics`** (`Atomics.add`, `Atomics.wait`, `Atomics.notify`) so that reads and writes do not collide. In a browser the page must be cross-origin isolated: it is served over HTTPS with the headers `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`). Browsers switched shared memory off in 2018 because of the Spectre attack, and this rule is the condition for getting it back.

#### The same idea in Node.js

This file runs as it is. The main thread starts a worker from the same file and gives it one number as `workerData`. The worker counts the primes up to that number and sends the count back.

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

Add up what the worker costs before you compare. You pay for starting the thread, and for copying the data there and the result back. If the job takes 2 ms, these costs are larger than the work. A worker pays off when the calculation takes longer than about one frame (about 16 ms at 60 frames a second) and the data is small or can be **transferred**. Keep a pool of workers alive, and measure both versions.

2. How do you match Worker answers to their requests?

How do you know which answer belongs to which request when a Worker handles many?

#### 1. Tag Requests With Ids **No built-in replies**

`postMessage` only sends. It has no built-in reply, and answers may come back in any order. So give each request a number. Send an `id` with each request and keep its `resolve` function in a `Map` under that `id`. The worker sends the same `id` back, and the handler looks up the right `resolve` and deletes the entry. A real client would also store `reject`, for errors and timeouts.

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

3. Two workers count sales in one shared counter. Each adds 100,000. How do you make sure that the total is exactly 200,000?

```text
With sold[0]++ in both workers, one possible order of steps is:

worker A reads sold[0]   -> 41
worker B reads sold[0]   -> 41
worker A writes 41 + 1   -> sold[0] = 42
worker B writes 41 + 1   -> sold[0] = 42   (two sales, the counter grew by one)
```

#### 1. Count with Atomics.add **No lost update**

Put the counter in a `SharedArrayBuffer`, so both workers see the same four bytes. `sold[0]++` reads, adds and writes in three steps, and the other thread can run between them. `Atomics.add(sold, 0, 1)` does the three steps as one. No other thread can get in between. The main thread waits until both workers have exited and then reads the total with `Atomics.load`.

```javascript
// Approach: one shared Int32 slot, and Atomics.add as the only way to change it.
import { Worker, isMainThread, workerData } from "node:worker_threads";

if (isMainThread) {
  const shared = new SharedArrayBuffer(4);   // 4 bytes = one 32-bit counter
  const sold = new Int32Array(shared);
  const finished = (worker) => new Promise((resolve) => worker.on("exit", resolve));

  // Start this same file twice as a worker. Both get the same memory, not a copy.
  const tills = [1, 2].map(() => new Worker(new URL(import.meta.url), { workerData: shared }));
  await Promise.all(tills.map(finished));
  console.log("sold:", Atomics.load(sold, 0));   // sold: 200000
} else {
  const sold = new Int32Array(workerData);       // a view over the shared memory
  for (let i = 0; i < 100_000; i++) Atomics.add(sold, 0, 1);
}
// Cost: an atomic add is slower than a plain ++, but it is always correct.
```

- A lost update cannot be forced, so the wrong version often prints the right total in a small test. We ran `sold[0]++` with 20,000,000 additions per worker on a 4-core machine. Three runs gave about 23, 24 and 26 million instead of 40 million. The `Atomics.add` version gave 40,000,000.
- If each worker can count on its own, a simpler design is to count in a local variable and send one message with the total at the end. Then nothing is shared.

> **Interactive animation:** `q-37-shared-counter`

<a id="unit-8"></a>

## Unit 8 — Modules, Memory, Runtimes & Production Mastery

What it takes to ship real JavaScript: module systems, how engines optimise code, memory, the DOM and browser storage, Node.js, tooling and tests, security and performance. It ends with a case study and the four closing toolkit topics.

<a id="39-modules-in-depth"></a>

## 39. Modules In Depth — ESM vs CommonJS

### Theory

- **ESM (`import`/`export`)** All imports are found and linked before any code runs <!-- great -->
- **CommonJS (`require`)** Loads a file when the line runs, and hands over plain values <!-- ok -->
- **Code splitting** Load a part later with `await import("./heavy.js")` <!-- great -->
- **Tree-shaking** A bundler can drop unused exports only from static ESM <!-- great -->

[Topic 13](#13-modules-basics) showed the everyday `import` and `export` syntax. JavaScript has two module systems. **ES modules (ESM)** are the standard. **CommonJS (CJS)** is the older system of Node.js, with `require()` and `module.exports`. They differ in three ways:

1. **When files load.** ESM works in three phases. It first fetches and parses every file that the `import` lines name. It then links each import to its export. Only then does it run the code, the deepest module first. CommonJS has no such phases: `require()` loads and runs a file at the moment that line runs.
2. **What the importer gets.** An ESM import is a **live binding**: a read-only view of the exporter's variable. If `cart.js` exports `let count = 0` and later sets it to 1, every importer reads 1. With CommonJS, `const { count } = require("./cart")` copies the value once and never sees the change. Reading `cart.count` through the exports object does see it.
3. **Loading later.** `import("./chart.js")` is a function-like form. It returns a promise and loads the module only when the line runs. Use it for a part that few visitors need, so the first page load stays small.

Because the `import` lines are fixed text at the top level, a bundler can read them without running the code. That is why it can remove exports that nobody imports (**tree-shaking**), and why ESM allows `await` at the top level of a module.

> **Diagram:** `modules-esm-three-phases` — ESM links every import before the first line runs. `app.js` imports `cart.js` imports `prices.js` → 1 load and parse all three → 2 link imports to exports → 3 run `prices.js`, then `cart.js`, then `app.js`.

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

- **Best practice — Write new packages as ES modules (`"type": "module"`)** Browsers and Node.js both run ESM without a build step.
- **Anti-pattern — Two modules that import each other and run code at the top level** The import itself works. But if `a.js` reads a `const` from `b.js` before `b.js` has run that line, you get a `ReferenceError` (the temporal dead zone of [topic 3](#3-variables-and-scope)). Move the shared code into a third module that imports neither.

> **Key idea**
>
> An import is a view of the exporter's variable, not a copy. And a module runs once: every importer shares the same variables.

> **Warning**
>
> `const { count } = require("./cart")` is a copy. It keeps the old value for ever. If the value can change, read `cart.count` each time, or export a function that returns it.

> **Interview**
>
> A module runs **once**. If 20 files import `./config.js`, its code runs one time and all 20 get the same module object.

#### Using both module systems in Node.js

1. **ESM can import CommonJS.** `import pkg from "old-lib"` gives you `module.exports`.
2. **CommonJS can `require()` an ES module**, as long as that module has no top-level `await`. This works without a flag since Node.js 22.12 and is stable in Node.js 26. A module with top-level `await` throws `ERR_REQUIRE_ASYNC_MODULE`. Load that one with `import()`.
3. **`__dirname` does not exist in ESM.** Use `import.meta.dirname` and `import.meta.filename`.
4. **The `exports` field** in `package.json` decides which files of a package other people may import.

> **Diagram:** `modules-interop-node` — Both systems can load each other, except one case. ESM `import` of a CommonJS file → gets `module.exports` as the default. CommonJS `require()` of an ES module → gets its exports, unless the module uses top-level `await` → then an error.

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

The importer does not get a copy of the value. It gets a read-only view of the exporter's variable. When the exporter changes it, the importer sees the new value. Picture one box, `count`, that both modules look at. Only the exporter may write to it: the importer's assignment throws a `TypeError`. The example builds a small module from text, so it fits in one file.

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

A bundler removes an export only when it can prove that nobody uses it. So ask what stops the proof. Check these three causes in order:

1. The package ships CommonJS. `require()` can sit inside an `if` and build its path at run time, so the bundler cannot know what is used.
2. A module has **side effects**: it changes something global when it loads, so removing it could break the app. A package can promise the opposite with `"sideEffects": false` in its `package.json`. Bundlers such as webpack read this field.
3. You import one big object (`import _ from "lodash"`) instead of named functions. The whole object counts as used.

3. `cart.js` imports `pricing.js`, and `pricing.js` imports `cart.js`. The app crashes at start-up as ES modules, and prints `NaN` as CommonJS. What happens in each case, and how do you fix it?

```text
cart.js     needs withTax  from pricing.js, and exports TAX_RATE = 0.25
pricing.js  needs TAX_RATE from cart.js, and reads it on its first lines
Cart: Dune 12 + Emma 8 = 20. Expected total with tax: 25
```

#### 1. Read the Other Module While It Loads **Wrong: value not ready**

Two files that import each other form a **circular import**. One of them must run first, and that one cannot see the values of the other yet. Follow the order: Node.js starts with `cart`, sees its import, and runs all of `pricing` before `cart` has run a single line of its own. In ES modules the `const` exists but has no value yet (the temporal dead zone, [topic 3](#3-variables-and-scope)), so reading it throws. In CommonJS, `require` hands back the `exports` object as it is at that moment: still empty.

```javascript
// Approach: write the two files to a temp folder, load each pair, and read what happens.
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dir = await mkdtemp(path.join(tmpdir(), "shop-"));
const write = (name, text) => writeFile(path.join(dir, name), text);
const books = [{ title: "Dune", price: 12 }, { title: "Emma", price: 8 }];

// ES modules: cart.mjs imports pricing.mjs, and pricing.mjs imports cart.mjs
await write("cart.mjs", `
  import { withTax } from "./pricing.mjs";
  export const TAX_RATE = 0.25;
  export const cartTotal = (books) => books.reduce((sum, b) => sum + withTax(b.price), 0);`);
await write("pricing.mjs", `
  import { TAX_RATE } from "./cart.mjs";
  const factor = 1 + TAX_RATE;                  // runs before cart.mjs has run one line
  export const withTax = (price) => price * factor;`);

try { await import(pathToFileURL(path.join(dir, "cart.mjs"))); }
catch (err) { console.log(`${err.name}: ${err.message}`); }
// ReferenceError: Cannot access 'TAX_RATE' before initialization

// CommonJS: the same two files with require()
await write("cart.cjs", `
  const { withTax } = require("./pricing.cjs");
  exports.TAX_RATE = 0.25;
  exports.cartTotal = (books) => books.reduce((sum, b) => sum + withTax(b.price), 0);`);
await write("pricing.cjs", `
  const cart = require("./cart.cjs");           // cart.cjs is half-way: its exports are still {}
  console.log("pricing sees:", Object.keys(cart));
  const factor = 1 + cart.TAX_RATE;             // 1 + undefined
  exports.withTax = (price) => price * factor;`);

const require = createRequire(import.meta.url);
console.log(require(path.join(dir, "cart.cjs")).cartTotal(books));
// pricing sees: []
// NaN

await rm(dir, { recursive: true });
// Cost: ESM stops at load time with a clear error. CommonJS keeps running with a wrong number.
```

- CommonJS also prints a warning on `stderr`: `Accessing non-existent property 'TAX_RATE' of module exports inside circular dependency`. Read your warnings.
- The crash depends on which file is loaded first. If something imports `pricing` first, the order changes and the bug can hide.

#### 2. Move the Shared Value to a Third Module **Correct: arrows point one way**

Draw one arrow for every import. A circle of arrows is the problem. Put what both files need into a module that imports nothing, here `config.mjs`. Now `cart` needs `pricing`, `pricing` needs `config`, and nothing points back.

```javascript
// Approach: move the shared value into config.mjs, a module that imports nothing.
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dir = await mkdtemp(path.join(tmpdir(), "shop-"));
const write = (name, text) => writeFile(path.join(dir, name), text);

await write("config.mjs", `export const TAX_RATE = 0.25;`);
await write("pricing.mjs", `
  import { TAX_RATE } from "./config.mjs";
  const factor = 1 + TAX_RATE;
  export const withTax = (price) => price * factor;`);
await write("cart.mjs", `
  import { withTax } from "./pricing.mjs";
  export const cartTotal = (books) => books.reduce((sum, b) => sum + withTax(b.price), 0);`);

// The arrows now point one way: cart -> pricing -> config
const { cartTotal } = await import(pathToFileURL(path.join(dir, "cart.mjs")));
console.log(cartTotal([{ title: "Dune", price: 12 }, { title: "Emma", price: 8 }]));   // 25

await rm(dir, { recursive: true });
// Trade-off: one more small file, but the load order no longer matters.
```

- A second way out is to read the value later. `export const withTax = (price) => price * (1 + TAX_RATE);` works in ES modules, because the import is a live binding and the function runs after both files have loaded. It is fragile: one new top-level read brings the crash back.

> **Interactive animation:** `q-38-circular-import`

<a id="40-engine-internals"></a>

## 40. How Engines Optimise — Bytecode, JIT Tiers, Hidden Classes & Inline Caches

### Theory

- **Tiers in V8 14.6** Ignition, Sparkplug, Maglev, TurboFan <!-- great -->
- **Shape rule** Same keys added in the same order share one hidden class <!-- great -->
- **Inline cache** 1 shape monomorphic, 2 to 4 polymorphic, 5 or more megamorphic <!-- ok -->
- **Rule** Measure first. Shapes matter only in hot code <!-- good -->

[Topic 1](#1-what-javascript-is) said that the engine turns your text into bytecode, watches it run, and compiles hot code to machine code. This topic opens that box. It explains what the engine watches, what it remembers, and why some code stays fast while other code falls back to the slow path. The facts and outputs come from **V8 14.6**, the engine inside Node.js 26.15.1 and Chrome. Other engines use the same ideas under other names.

JavaScript is hard to run fast because nothing is fixed. `book.price` can be a number now and a string later. A key can appear or disappear at any time. The engine therefore does not prove that your code is fast. It **bets** that the code will keep doing what it did before, and it checks the bet every time.

1. **Start cheap.** The engine first turns a function into **bytecode**, a compact list of small instructions. Bytecode is quick to make and small in memory.
2. **Watch while running.** Every property read and every `+` or `*` records what it saw: which object layout, which kind of number. This record is called **type feedback**.
3. **Spend more on hot code.** A function that runs often is compiled again by a better compiler. Each step up is called a **tier**. A higher tier takes longer to compile and makes faster code.
4. **Guard every bet.** Optimised code first checks that the object still has the expected layout and the value still has the expected type. The check is called a **guard**.
5. **Fall back when a guard fails.** The engine throws the optimised code away and continues in the bytecode. This is **deoptimisation**. The result is always correct. Only the speed changes.

> **Analogy** 🎬
>
> **Picture it — a barista who learns your order**
>
> On your first visit the barista reads the whole menu with you. After a week she starts your flat white when you walk in. That is a bet. She still asks "the usual?", which is the guard. The day you order tea, she throws the half-made coffee away and goes back to the menu. Tidy, predictable customers get fast service. A customer who changes the order every day never does.

#### From Source Text to Machine Code: The Four Tiers

V8 does not compile everything at once. It moves a function up one tier at a time, and only when the function earns it.

1. **Lazy parsing.** The parser fully parses only the code that runs now. A function that is not called yet is **pre-parsed**: V8 checks its syntax and skips its body. The full parse happens at the first call. This keeps start-up short, because a page ships many functions that a visit never calls.
2. **Ignition, the interpreter.** Ignition turns the syntax tree into bytecode and runs it one instruction at a time. An **interpreter** is a program that reads instructions and carries them out without making machine code. Ignition also fills the feedback record.
3. **Sparkplug, the baseline compiler.** Sparkplug translates the bytecode to machine code in one straight pass. It does not optimise and it does not bet on feedback. It only removes the cost of reading and dispatching each bytecode, and its code keeps filling the feedback record. It came with V8 9.1 in 2021.
4. **Maglev, the mid-tier compiler.** Maglev is the first tier that reads the feedback. If `book.price` always saw one layout, Maglev emits a layout check and a direct load. The V8 team measured it as about 10 times slower to compile than Sparkplug and about 10 times faster than TurboFan. It came with Chrome 117 in 2023.
5. **TurboFan, the top tier.** TurboFan spends the most time and makes the fastest code. It inlines small functions, removes repeated checks and works on raw numbers. Maglev and TurboFan compile on a background thread, so your code keeps running in a lower tier meanwhile.
6. **Deoptimisation goes down again.** Maglev and TurboFan code can fail a guard. Execution then continues in a lower tier, and the feedback record gets wider.

> **Diagram:** `engine-tier-ladder` — Each Tier Costs More to Compile and Runs Faster; a Failed Guard Drops Back Down. `lineTotal` text → pre-parse → Ignition bytecode → Sparkplug → Maglev → TurboFan; a string price fails the guard and execution falls back to bytecode.

Here is the bytecode that Ignition makes for a one-line function. The command is `node --print-bytecode --print-bytecode-filter=lineTotal shop.js`. Addresses are removed.

```text
function lineTotal(book) { return book.price * book.qty; }

GetNamedProperty a0, [0:"price"], FBV[1]    read book.price into the accumulator
Star0                                       store it in register r0
GetNamedProperty a0, [1:"qty"], FBV[3]      read book.qty
Mul r0, FBV[0]                              multiply r0 by the accumulator
Return
```

1. `a0` is the first argument, `r0` is a register, and most results pass through one special register called the **accumulator**.
2. `FBV[1]`, `FBV[3]` and `FBV[0]` are slots in the function's **feedback vector**. Each property read and each operator has its own slot. The slot is where the engine remembers what this exact place in the code saw.

The next snippet moves one function through all four tiers by hand. It uses V8's debugging functions, which start with `%`. They are not JavaScript, so the code builds each call with `new Function`, and the module still parses. In real code V8 decides when to move up, and it uses call counts and loop counts to do so.

```javascript
import v8 from "node:v8";
// V8 debugging intrinsics, switched on by a flag. They are for learning and for V8's own tests.
// Never ship them: they can crash the process and they change between versions.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);

const TIERS = ["Ignition", "Sparkplug", "Maglev", "Turbofan"];
const tierOf = (fn) => TIERS.find((tier) => native("ActiveTierIs" + tier, "fn")(fn)) ?? "no code yet";
const prepare = native("PrepareFunctionForOptimization", "fn");

function lineTotal(book) { return book.price * book.qty; }
const dune = { title: "Dune", price: 12, qty: 2 };

console.log(tierOf(lineTotal));                    // no code yet
console.log(lineTotal(dune), tierOf(lineTotal));   // 24 Ignition

native("CompileBaseline", "fn")(lineTotal);
console.log(lineTotal(dune), tierOf(lineTotal));   // 24 Sparkplug

prepare(lineTotal); lineTotal(dune);               // collect feedback first
native("OptimizeMaglevOnNextCall", "fn")(lineTotal);
console.log(lineTotal(dune), tierOf(lineTotal));   // 24 Maglev

prepare(lineTotal); lineTotal(dune);
native("OptimizeFunctionOnNextCall", "fn")(lineTotal);
console.log(lineTotal(dune), tierOf(lineTotal));   // 24 Turbofan
```

1. **"no code yet"** is lazy parsing made visible. Before the first call there is no bytecode at all.
2. The answer is `24` in every tier. A tier changes the speed and never the result.
3. Other engines follow the same plan. SpiderMonkey (Firefox) has an interpreter, the Baseline Interpreter, the Baseline Compiler and WarpMonkey. JavaScriptCore (Safari) has an interpreter, the Baseline JIT, the DFG JIT and the FTL JIT.

> **Tip**
>
> To watch V8 decide by itself, run `node --trace-opt --trace-deopt shop.js`. It prints one line each time a function is marked for Maglev or TurboFan, with a reason such as `hot and stable`, and one line for every deoptimisation with its reason.

#### Hidden Classes: How the Engine Finds a Property

To your code an object is a bag of keys. A bag is slow, because every read needs a search by name. V8 avoids the search with a **hidden class**. V8's own name for it is **Map**, and other engines call it a **shape**. This topic says shape, so that nobody confuses it with the `Map` collection of [topic 27](#27-map-set-weak-collections).

1. **A shape is a layout.** It lists the keys of an object, their order, and the slot where each value sits. `{ title, price }` means: `title` in slot 0, `price` in slot 1.
2. **The object holds only the values.** Its first field points to the shape. Its other fields are the values. A thousand books with the same keys share one shape and store the key names once.
3. **Adding a key moves the object to a new shape.** V8 links the old shape to the new one with a **transition**: "from here, adding `price` leads there". The links form a tree.
4. **Same keys in the same order reach the same shape.** The second object follows the links that the first one made.
5. **A different order takes a different branch.** `{ title, price }` and `{ price, title }` have the same keys, but they end in two shapes.
6. **Values do not change the shape.** Two books with different titles and prices share a shape. The slot layout is the same.
7. **Array indices are not part of the shape.** V8 stores them apart, in the **elements** store. Adding `book[0]` creates no new shape.

> **Diagram:** `engine-shape-transition-tree` — Same Keys in a Different Order End in a Different Shape. Empty shape → add `title` → add `price` is the shape of Dune and Emma; empty shape → add `price` → add `title` is a second shape, used by Ulysses alone.

```javascript
import v8 from "node:v8";
// V8 debugging intrinsic, for learning only. Never use it in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const sameShape = new Function("a", "b", "return %HaveSameMap(a, b)");

const dune = { title: "Dune", price: 12 };
const emma = { title: "Emma", price: 9 };
const ulysses = { price: 30, title: "Ulysses" };   // same keys, other order

console.log(sameShape(dune, emma));      // true
console.log(sameShape(dune, ulysses));   // false

dune.stock = 3;                          // dune moves on to a new shape
console.log(sameShape(dune, emma));      // false
emma.stock = 5;                          // emma follows the same transition
console.log(sameShape(dune, emma));      // true
```

V8 keeps the values of an object in one of three places. The first two use the shape. The third does not.

1. **In-object properties** sit inside the object itself. They are the fastest, because a read is one load at a known offset.
2. **Fast properties** sit in a separate array that the object points to. The shape says which index. A read costs one extra hop.
3. **Slow properties**, also called **dictionary mode**, sit in a hash table that belongs to that one object. The key names move from the shared shape into the table. V8 switches to this when keys are added and removed a lot, and after `delete`. Inline caches, explained next, do not work on such an object.

#### Inline Caches: Remembering Where the Property Was

A shape alone does not make `book.price` fast. The engine would still search the shape for `price` on every read. An **inline cache** (IC) removes that search. It is a small memory that belongs to **one place in the code**, such as the `book.price` in line 2 of a function. It lives in the feedback vector slot you saw in the bytecode.

1. **First read: a miss.** The engine does the full lookup: find the shape, find `price` in it, get slot 1. Then it stores the pair "this shape → slot 1" in the cache.
2. **Next read: a hit.** The engine compares the object's shape with the cached shape. If they are equal, it loads slot 1 directly. No search by name.
3. **Monomorphic** means the cache has seen exactly one shape. This is the best state. One compare, one load.
4. **Polymorphic** means the cache has seen 2, 3 or 4 shapes. The engine compares against each in turn. It still works, with more checks. The limit of 4 is the default of the V8 flag `--max-valid-polymorphic-map-count`.
5. **Megamorphic** means the cache has seen more than 4 shapes. The site stops keeping its own list. V8 then looks the property up in one table that all megamorphic sites share, which is slower. The optimising tiers can no longer specialise this read for a layout.
6. **The states only go one way.** A cache that became megamorphic stays that way while the function keeps its feedback. Feeding it one shape afterwards does not repair it.

> **Diagram:** `engine-inline-cache-states` — One Read, Five Calls: the Cache Grows from One Shape to Four, Then Gives Up. `priceOf` is called with five books of five different shapes: call 1 monomorphic, calls 2 to 4 polymorphic, call 5 megamorphic.

```javascript
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);
const prepare = native("PrepareFunctionForOptimization", "fn");
// %GetFeedback lists every feedback slot. Keep the first word of the property-read slot.
const cacheState = (fn) =>
  native("GetFeedback", "fn")(fn).find(([kind]) => kind === "LoadProperty")[1].split("\n")[0];

function priceOf(book) { return book.price; }
prepare(priceOf);   // creates the feedback vector now; without one, %GetFeedback aborts the process

const books = [
  { price: 12 },
  { title: "Emma", price: 9 },
  { id: 3, price: 30 },
  { stock: 4, price: 15 },
  { isbn: "978-0", price: 20 },
];
for (const book of books) {
  priceOf(book);
  console.log(Object.keys(book).join(" + "), "→", cacheState(priceOf));
}
// price → MONOMORPHIC
// title + price → POLYMORPHIC
// id + price → POLYMORPHIC
// stock + price → POLYMORPHIC
// isbn + price → MEGAMORPHIC

priceOf({ price: 12 });            // the first shape again
console.log(cacheState(priceOf));  // MEGAMORPHIC
```

> **Key idea**
>
> A shape belongs to an object. An inline cache belongs to a place in the code. Fast code is a place that always meets the same shape. That is why "give all your books the same keys in the same order" is the one habit that matters.

#### Type Feedback, Speculation & Deoptimisation

Inline caches record shapes. Operators record types in the same way. The `*` in `book.price * book.qty` has its own slot, and it remembers the widest kind of input it saw.

1. **Small integers.** V8 stores whole numbers in a limited range directly, without a separate object. It calls them **Smi**, for small integer. If `*` only saw these, its slot says `SignedSmall`.
2. **Any number.** After `12.5 * 2` the slot says `Number`. The machine code then needs floating point.
3. **Anything.** After `"9" * 2` the slot says `Any`. Now `*` must be ready to convert strings, call `valueOf`, or throw for a `BigInt` mix.
4. **Speculation.** Maglev and TurboFan read the slots and bet on them. With `SignedSmall` and one shape, `lineTotal` shrinks to: check the shape, load two slots, multiply two integers.
5. **Guards protect the bet.** The machine code checks the shape and the number kind before it uses them. A check costs far less than the generic path.
6. **Deoptimisation.** When a guard fails, V8 rebuilds the interpreter's state at that exact point and continues in bytecode. The slot gets wider, so the next optimised version is more general and a little slower.
7. **Feedback only widens.** In every run on this page it went from narrow to wide and never back. One string in a million calls is enough to make the bet weaker for the rest of the run.

> **Diagram:** `engine-guard-check` — Optimised Code Checks Its Bet First; a Wrong Guess Costs One Deoptimisation. `lineTotal(book)` → is the shape the one seen before? → are `price` and `qty` small integers? → yes: load two slots and multiply; no: deoptimise and run the bytecode.

```javascript
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);
const TIERS = ["Ignition", "Sparkplug", "Maglev", "Turbofan"];
const tierOf = (fn) => TIERS.find((tier) => native("ActiveTierIs" + tier, "fn")(fn));
const prepare = native("PrepareFunctionForOptimization", "fn");
const optimize = native("OptimizeFunctionOnNextCall", "fn");
const mulFeedback = (fn) => native("GetFeedback", "fn")(fn).find(([kind]) => kind === "BinaryOp")[1];

function lineTotal(book) { return book.price * book.qty; }
const dune = { title: "Dune", price: 12, qty: 2 };
const emma = { title: "Emma", price: "9", qty: 2 };   // the price is a string

prepare(lineTotal);
lineTotal(dune);
console.log(mulFeedback(lineTotal));               // BinaryOp:SignedSmall
optimize(lineTotal); lineTotal(dune);
console.log(tierOf(lineTotal));                    // Turbofan

console.log(lineTotal(emma), tierOf(lineTotal));   // 18 Ignition
console.log(mulFeedback(lineTotal));               // BinaryOp:Any

optimize(lineTotal); lineTotal(dune);              // optimise again, with the wider feedback
console.log(lineTotal(emma), tierOf(lineTotal));   // 18 Turbofan
```

1. The first string gives the right answer, `18`, and costs one deoptimisation: `Turbofan` becomes `Ignition`.
2. The second optimised version is built on `Any`. It accepts the string without falling back, because it no longer bets on integers. It is also slower for every book, Dune included.
3. `dune` and `emma` have the same shape. Values do not change a shape. The shape guard passed and the number guard failed.

> **Interactive animation:** `engine-tiers-and-deopt`

#### Arrays: Elements Kinds

Array items live in the elements store, apart from named keys. V8 tags every array with an **elements kind** that says what the store holds. Loops and methods such as `map` and `reduce` pick a faster path for a more specific kind.

1. **`PACKED_SMI_ELEMENTS`:** only small integers and no gaps. The most specific kind. The garbage collector of [topic 41](#41-memory-and-gc) does not even need to look inside such an array, because it holds no pointers.
2. **`PACKED_DOUBLE_ELEMENTS`:** numbers, at least one of them not a small integer, such as `2.5`. V8 stores raw 64-bit floats.
3. **`PACKED_ELEMENTS`:** anything: strings, objects, mixed values.
4. **`HOLEY_…` versions of all three.** A **hole** is an index below `length` that has no value, as in `[1, , 3]`, after `delete list[1]`, or in `new Array(3)`. Reading a hole forces the engine to look up the prototype chain, so every read needs one more check.
5. **Dictionary elements.** A very sparse array, such as an empty array with `list[100000] = 1`, is stored as a hash table to save memory.
6. **Kinds only move one way:** from specific to general. Small integer → double → anything, and packed → holey. Removing the float or filling the hole afterwards does not move the array back.
7. **One exception since 2025:** `fill()` over the whole array may set a more specific kind again. On V8 14.6, `[1, 2, 3.5].fill(0)` is `PACKED_SMI` afterwards.

> **Diagram:** `engine-elements-kind-lattice` — Elements Kinds Only Move Right and Down, Never Back. `[3, 5, 0]` starts as PACKED_SMI → `push(2.5)` → PACKED_DOUBLE → `push("many")` → PACKED_ELEMENTS → `stock[9] = 1` → HOLEY_ELEMENTS.

```javascript
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const has = (what) => new Function("list", `return %Has${what}Elements(list)`);
const kindOf = (list) =>
  (has("Holey")(list) ? "HOLEY_" : "PACKED_") +
  (has("Smi")(list) ? "SMI" : has("Double")(list) ? "DOUBLE" : "ELEMENTS");

const stock = [3, 5, 0];
console.log(kindOf(stock));      // PACKED_SMI
stock.push(2.5);
console.log(kindOf(stock));      // PACKED_DOUBLE
stock[3] = 2;                    // the float is gone again
console.log(kindOf(stock));      // PACKED_DOUBLE
stock.push("many");
console.log(kindOf(stock));      // PACKED_ELEMENTS
stock[9] = 1;                    // indices 5 to 8 are holes now
console.log(kindOf(stock));      // HOLEY_ELEMENTS

console.log(kindOf(new Array(3)));           // HOLEY_SMI
console.log(kindOf([3, 2, 1, -0]));          // PACKED_DOUBLE
console.log(kindOf(new Array(3).fill(0)));   // PACKED_SMI
```

> **Warning**
>
> `-0`, `NaN` and `Infinity` are not small integers. One of them in an array of whole numbers turns the array into a double array. So does one price like `9.5`. If the bookshop stores prices in cents, the array of prices stays an array of small integers.

#### Seeing It Yourself, Safely

You cannot read a shape or a tier from JavaScript. These tools show them. All of them belong in a test file or a terminal, never in the application.

1. **`node --trace-opt --trace-deopt file.js`** prints each tier-up and each deoptimisation with its reason. Start here when a profile shows a slow function.
2. **`node --print-bytecode --print-bytecode-filter=name file.js`** prints the bytecode of one function.
3. **`node --allow-natives-syntax file.js`** switches on the `%` functions. Inside a module, `v8.setFlagsFromString("--allow-natives-syntax")` does the same, and `new Function` keeps the `%` out of the parsed file. The Node.js documentation warns that changing flags after start-up can crash the process or do nothing. The snippets on this page ran on Node 26.15.1.
4. **`node --v8-options`** lists every V8 flag of your Node version with its default. Node 26.15.1 lists, for example, `--invocation-count-for-maglev=400` and `--invocation-count-for-turbofan=3000`. Such thresholds change between versions, so read them there and do not learn them by heart.
5. **The profiler comes first.** Chrome DevTools ([topic 45](#45-tooling-testing-debugging)) and `node --cpu-prof` ([topic 47](#47-performance-patterns)) tell you which function is hot. Look at shapes only after that.

#### When to Use It & How to Approach Problems with It

1. **Is the code hot at all?** Profile first, as in [topic 47](#47-performance-patterns). Shapes matter in a function that runs many thousands of times. In a click handler they do not.
2. **A hot function reads objects that come from several places?** Check that every place builds them with the same keys in the same order. Use one factory function or one class.
3. **A key is optional?** Give it a value from the start, such as `discount: undefined` or `sale: false`. Do not add it later inside an `if`.
4. **You want to remove a key?** In hot code set it to `undefined`. If keys really come and go, the data is a table, and a `Map` is the right tool.
5. **A numeric array is slow?** Look for a hole, a float, `NaN`, or a string that slipped in. Build the array with `push`, `Array.from` or a literal, not with `new Array(n)` and later writes.
6. **Data arrives from JSON or a form?** Convert it once at the border: `Number(input.value)`. Then the hot code sees one type.
7. **A function is fast, then slow, then fast?** Run with `--trace-deopt` and read the reason. A deoptimisation loop means the input types keep changing.
8. **Still tempted to rewrite code for the engine?** Measure before and after on real data. If the number does not move, keep the readable version.

- **Best practice — One constructor, all fields, one order.** A class or a factory that sets every field gives every object the same shape, and every read of it stays monomorphic.
- **Best practice — Convert at the border.** Turn strings into numbers and API rows into your own objects once. The hot code then sees stable types and shapes.
- **Anti-pattern — Shaping objects on the way.** Adding keys in `if` branches, in a different order, or with `delete`, gives one kind of data many shapes.
- **Anti-pattern — Micro-optimising without a profile.** Network, algorithm and DOM cost far more than a polymorphic read. Engine rules also change between versions, so a trick tuned for one version may do nothing in the next.

> **Warning**
>
> Deoptimisation never makes a result wrong, and a megamorphic read is not a bug. Do not make code hard to read to avoid them in places that run a few times. Clear code with stable shapes is what engines are built to make fast.

> **Interview**
>
> A common question is "why is `delete` slow?" or "why should a constructor set all fields?". Answer with the chain: objects with the same keys in the same order share a hidden class; an inline cache at each property read remembers the shape and the slot; one shape means monomorphic, the optimising compiler bets on it, and a broken bet means deoptimisation. Then say that you would profile before changing anything.

### Questions

1. The cart total is hot. Three books have the same keys, `id`, `title` and `price`, but they were built in three places. Do they share a shape, and how do you make them?

```text
dune     comes from the catalogue:  { id, title, price }
emma     comes from the search API: { price, id, title }
ulysses  gets its price later:      { id, title }  then  ulysses.price = 30
```

#### 1. Build Each Object Where It Is Needed **3 shapes, polymorphic**

Picture the transition tree. Each object starts at an empty shape and walks one step for each key. A different first key is a different branch. A key that is added later, after the literal, also ends somewhere else on V8 14.6: the object keeps the starting shape of its two-key literal and walks on from there. Count the leaves that the objects end in. Here it is three, so the read of `book.price` meets three shapes.

```javascript
// Approach: build every book where it is needed, with the keys in whatever order is at hand.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);
const sameShape = native("HaveSameMap", "a", "b");
const prepare = native("PrepareFunctionForOptimization", "fn");
const cacheState = (fn) =>
  native("GetFeedback", "fn")(fn).find(([kind]) => kind === "LoadProperty")[1].split("\n")[0];

const dune = { id: 1, title: "Dune", price: 12 };
const emma = { price: 9, id: 2, title: "Emma" };   // other order
const ulysses = { id: 3, title: "Ulysses" };
ulysses.price = 30;                                // added after the literal

function priceOf(book) { return book.price; }
prepare(priceOf);
let total = 0;
for (const book of [dune, emma, ulysses]) total += priceOf(book);

console.log(total);                       // 51
console.log(sameShape(dune, emma));       // false
console.log(sameShape(dune, ulysses));    // false
console.log(cacheState(priceOf));         // POLYMORPHIC
// Cost: three shapes for one kind of data. Two more sources and the read is megamorphic.
```

#### 2. One Class Sets Every Field in One Order **1 shape, monomorphic**

Give the data one door. A class constructor, or one factory function, assigns every field in the same order, so every book walks the same path in the tree. An optional field gets a value from the start, here `discount = undefined`. Setting it later changes a value and not the shape.

```javascript
// Approach: one constructor assigns all fields, optional ones included, always in the same order.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);
const sameShape = native("HaveSameMap", "a", "b");
const prepare = native("PrepareFunctionForOptimization", "fn");
const cacheState = (fn) =>
  native("GetFeedback", "fn")(fn).find(([kind]) => kind === "LoadProperty")[1].split("\n")[0];

class Book {
  constructor(id, title, price) {
    this.id = id;
    this.title = title;
    this.price = price;
    this.discount = undefined;   // optional, but present from the start
  }
}
const dune = new Book(1, "Dune", 12);
const emma = new Book(2, "Emma", 9);
const ulysses = new Book(3, "Ulysses", 30);
ulysses.discount = 0.1;          // a new value in an existing slot

function priceOf(book) { return book.price; }
prepare(priceOf);
let total = 0;
for (const book of [dune, emma, ulysses]) total += priceOf(book);

console.log(total);                       // 51
console.log(sameShape(dune, emma));       // true
console.log(sameShape(dune, ulysses));    // true
console.log(cacheState(priceOf));         // MONOMORPHIC
// Cost: one extra slot for discount on every book. In return every read of a Book sees one shape.
```

- Objects made by `JSON.parse` from rows with the same key order also share one shape. An API that always sends the keys in one order is already tidy.
- A spread copy keeps the key order: `{ ...dune, price: 10 }` has the shape of `{ ...dune }`. `{ stock: 3, ...dune }` and `{ ...dune, stock: 3 }` do not match.

> **Interactive animation:** `q-engine-key-order`

2. A coupon is used up, and the code removes it with `delete book.coupon`. The function that reads books got slower. Why, and what do you write instead?

```text
const dune = { id: 1, title: "Dune", price: 12, coupon: "SPRING" };
delete dune.coupon;     // what happens to the object inside the engine?
```

#### 1. Remove the Key with `delete` **Dictionary mode**

`delete` is the one operator that takes a key out of an object. No transition leads back to "the same shape without `coupon`", so V8 gives up on a shared shape for this object. It moves the keys into a private hash table: **dictionary mode**, also called slow properties. Check two things: is the object still in fast mode, and does it still share its shape with its siblings?

```javascript
// Approach: delete the key. Simple, and right for cold code, but the object leaves fast mode.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const sameShape = new Function("a", "b", "return %HaveSameMap(a, b)");
const isFast = new Function("object", "return %HasFastProperties(object)");

const makeBook = (id, title) => ({ id, title, price: 12, coupon: "SPRING" });
const dune = makeBook(1, "Dune");
const emma = makeBook(2, "Emma");
console.log(isFast(dune), sameShape(dune, emma));   // true true

delete dune.coupon;
console.log("coupon" in dune);                      // false
console.log(isFast(dune), sameShape(dune, emma));   // false false
// Cost: dune is a hash table now. A read site that sees dune and emma is no longer monomorphic.
```

#### 2. Set It to `undefined`, or Use a `Map` **Shape kept**

If the hot code only needs "no coupon", write `undefined` into the slot. The key stays, the shape stays, and every sibling still matches. Watch the edge: `"coupon" in book` is still `true`, and `Object.keys` still lists it, but `JSON.stringify` leaves out a key whose value is `undefined`. If keys really come and go, the data is a lookup table. Use a `Map` ([topic 27](#27-map-set-weak-collections)), which is built for adding and deleting.

```javascript
// Approach: keep the key and clear the value; keep come-and-go keys in a Map.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const sameShape = new Function("a", "b", "return %HaveSameMap(a, b)");
const isFast = new Function("object", "return %HasFastProperties(object)");

const makeBook = (id, title) => ({ id, title, price: 12, coupon: "SPRING" });
const dune = makeBook(1, "Dune");
const emma = makeBook(2, "Emma");

dune.coupon = undefined;
console.log(isFast(dune), sameShape(dune, emma));   // true true
console.log("coupon" in dune, dune.coupon);         // true undefined
console.log(JSON.stringify(dune));                  // {"id":1,"title":"Dune","price":12}

// A copy without the key is a new, fast object. The original is untouched.
const { coupon, ...withoutCoupon } = emma;
console.log(withoutCoupon, isFast(withoutCoupon));  // { id: 2, title: 'Emma', price: 12 } true

// Keys that come and go: a Map from book id to coupon.
const coupons = new Map([[1, "SPRING"], [2, "SPRING"]]);
coupons.delete(1);
console.log(coupons.has(1), coupons.get(2));        // false SPRING
// Cost: the key still exists, so use === undefined, not `in`, to test for a coupon.
```

> **Interactive animation:** `q-engine-delete-field`

3. A report loops over the stock counts of 50,000 books. The array is created with `new Array(n)` and filled later, and one count is `2.5` for a half-sold box set. What kind of array does the engine see, and can you get the fast kind back?

```text
const stock = new Array(3);        // then stock[0] = 3, stock[1] = 5, stock[2] = 2.5
```

#### 1. Pre-size, Then Fill, Then Fix **Holey and double, for good**

Follow the elements kind after every line. It can only move from specific to general: small integer → double → anything, and packed → holey. `new Array(3)` starts with three holes, so the array is holey before the first write. Filling all three indices does not make it packed. Writing `2` over `2.5` does not make it an integer array.

```javascript
// Approach: create the array at full length and write the values in afterwards.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const has = (what) => new Function("list", `return %Has${what}Elements(list)`);
const kindOf = (list) =>
  (has("Holey")(list) ? "HOLEY_" : "PACKED_") +
  (has("Smi")(list) ? "SMI" : has("Double")(list) ? "DOUBLE" : "ELEMENTS");

const stock = new Array(3);
console.log(kindOf(stock));     // HOLEY_SMI
stock[0] = 3;
stock[1] = 5;
stock[2] = 2.5;
console.log(kindOf(stock));     // HOLEY_DOUBLE
stock[2] = 2;                   // the float is gone, every index has a value
console.log(stock, kindOf(stock));   // [ 3, 5, 2 ] HOLEY_DOUBLE
// Cost: every read checks for a hole, and every number is handled as a float, for the array's whole life.
```

#### 2. Build It Packed and Keep Whole Numbers **PACKED_SMI**

Do not try to repair the old array. Build the array the right way from the source data. Start empty and `push`, or use `map`, so there is never a hole. Keep the values whole numbers: count single books, or store money in cents. Watch the trap: a plain copy of a damaged array keeps the damaged kind.

```javascript
// Approach: never create a hole and never store a fraction; build from the source data.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const has = (what) => new Function("list", `return %Has${what}Elements(list)`);
const kindOf = (list) =>
  (has("Holey")(list) ? "HOLEY_" : "PACKED_") +
  (has("Smi")(list) ? "SMI" : has("Double")(list) ? "DOUBLE" : "ELEMENTS");

const books = [{ title: "Dune", stock: 3 }, { title: "Emma", stock: 5 }, { title: "Ulysses", stock: 2 }];

const pushed = [];
for (const book of books) pushed.push(book.stock);
console.log(pushed, kindOf(pushed));        // [ 3, 5, 2 ] PACKED_SMI

const mapped = books.map((book) => book.stock);
console.log(kindOf(mapped));                // PACKED_SMI

// A plain copy does not repair a damaged array: on V8 14.6 it keeps the kind.
const damaged = new Array(3);
damaged[0] = 3; damaged[1] = 5; damaged[2] = 2.5; damaged[2] = 2;
console.log(kindOf(Array.from(damaged)), kindOf([...damaged]));   // HOLEY_DOUBLE HOLEY_DOUBLE
// Cost: none at run time. The work is to find the one place that creates the hole or the fraction.
```

- For heavy number work, a typed array such as `Int32Array` ([topic 30](#30-numbers-bigint-typedarrays)) has one fixed element type and can never get a hole.
- Do not read past the end, as in `for (let i = 0; i <= list.length; i++)`. The last read finds nothing, walks the prototype chain, and puts `undefined` into the feedback of that loop.

> **Interactive animation:** `q-engine-elements-kinds`

4. One helper, `lineTotal(line)`, is called from the cart, the wishlist, the order history, the invoice and the gift page. Each page passes its own kind of object. What state is the helper's inline cache in after each call, and how do you fix it?

```text
cart line      { price, qty }
wishlist item  { sku, price, qty }
order row      { id, price, qty, gift }
invoice line   { qty, price }
gift line      { title, qty, price, addedBy }
```

#### 1. One Helper for Every Kind of Line **Megamorphic at call 5**

An inline cache belongs to a place in the code, not to a caller. The read of `line.price` inside `lineTotal` is one place, so it collects the shapes of **all** its callers. Count the different shapes that reach it: one is monomorphic, two to four are polymorphic, five is megamorphic. A small shared helper is exactly where shapes from the whole program meet.

```javascript
// Approach: one generic helper is called with whatever object each page has.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);
const prepare = native("PrepareFunctionForOptimization", "fn");
const cacheState = (fn) =>
  native("GetFeedback", "fn")(fn).find(([kind]) => kind === "LoadProperty")[1].split("\n")[0];

function lineTotal(line) { return line.price * line.qty; }
prepare(lineTotal);

const lines = [
  { price: 12, qty: 2 },                                // cart
  { sku: "D1", price: 9, qty: 1 },                      // wishlist
  { id: 7, price: 30, qty: 1, gift: true },             // order history
  { qty: 3, price: 5 },                                 // invoice
  { title: "Emma", qty: 1, price: 9, addedBy: "Lin" },  // gift page
];
let total = 0;
for (const line of lines) {
  total += lineTotal(line);
  console.log(total, cacheState(lineTotal));
}
// 24 MONOMORPHIC
// 33 POLYMORPHIC
// 63 POLYMORPHIC
// 78 POLYMORPHIC
// 87 MEGAMORPHIC
// Cost: after the fifth shape the read uses the slow shared lookup, for every caller.
```

#### 2. Normalise at the Border **Hot read monomorphic**

Convert every incoming object to one small shape before the hot code touches it. The converter `toLine` meets all five shapes, so **its** reads are megamorphic. That is fine: it runs once per line. The helper that runs in every pass now sees one shape. Do this only if a profile shows the helper is hot.

```javascript
// Approach: map every source to one { price, qty } shape first; the hot helper sees only that.
import v8 from "node:v8";
// V8 debugging intrinsics, for learning only. Never use them in production code.
v8.setFlagsFromString("--allow-natives-syntax");
const native = (name, ...params) => new Function(...params, `return %${name}(${params})`);
const prepare = native("PrepareFunctionForOptimization", "fn");
const cacheState = (fn) =>
  native("GetFeedback", "fn")(fn).find(([kind]) => kind === "LoadProperty")[1].split("\n")[0];

function lineTotal(line) { return line.price * line.qty; }
// One literal, so one shape, whatever comes in.
function toLine(source) { return { price: source.price, qty: source.qty }; }
prepare(lineTotal);
prepare(toLine);

const sources = [
  { price: 12, qty: 2 },
  { sku: "D1", price: 9, qty: 1 },
  { id: 7, price: 30, qty: 1, gift: true },
  { qty: 3, price: 5 },
  { title: "Emma", qty: 1, price: 9, addedBy: "Lin" },
];
const lines = sources.map(toLine);

let total = 0;
for (const line of lines) total += lineTotal(line);
console.log(total);                    // 87
console.log(cacheState(lineTotal));    // MONOMORPHIC
console.log(cacheState(toLine));       // MEGAMORPHIC
// Cost: one small extra object per line. The megamorphic read moved to code that runs once per line.
```

> **Interactive animation:** `q-engine-cache-states`

<a id="41-memory-and-gc"></a>

## 41. Memory, Garbage Collection & Leaks

### Theory

- **Rule** An object stays while a root can reach it <!-- great -->
- **Two areas in V8** Young (quick, frequent clean-up) and old (whole-heap clean-up) <!-- good -->
- **Top leak causes** Forgotten listeners, timers never cleared, caches without a limit, detached DOM <!-- bad -->
- **Tool** Chrome DevTools, Memory tab: compare two heap snapshots <!-- great -->

JavaScript frees memory for you. The part of the engine that does it is the **garbage collector** (GC). It works by **mark and sweep**:

1. **Start at the roots.** The roots are the global object and the variables of the functions that are running now (the call stack).
2. **Mark.** Follow every reference from the roots, then from those objects, and so on. Everything you reach is in use.
3. **Sweep.** Free everything that was not marked.

A **memory leak** in JavaScript is therefore not lost memory. It is a reference you forgot: some path still leads from a root to an object you no longer need.

> **Key idea**
>
> The collector asks one question about an object: can a root still reach it? Age, size and how often you use it do not matter.

> **Analogy** 🎬
>
> **Picture it — a rope from the ceiling**
>
> Every object hangs on ropes from the roots. The collector cuts nothing itself. It only removes what no rope holds any more. One forgotten `window.addEventListener("resize", handler)` is a rope: it holds `handler`, the variables that `handler` closes over, and any removed DOM nodes among them.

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

#### Young and old: two areas, two collectors

Most objects die young: a loop creates them and the next line drops them. V8 uses this fact and splits its memory (the **heap**) in two.

1. **Young generation.** Every new object starts here. A fast collector, the **Scavenger**, runs often. It copies the objects that are still reachable to a fresh page and frees the rest in one go.
2. **Old generation.** An object that survives two collections moves here. The **major collector** (mark, sweep and compact) cleans the whole heap. It runs less often and does much of its work in small steps and on helper threads, so pauses stay short.

> **Diagram:** `gc-young-to-old` — New objects start young, and survivors of two collections move to the old area. `cart`, `tmp1`, `tmp2` are created → Scavenger 1: `tmp1` and `tmp2` freed, `cart` kept → Scavenger 2: `cart` kept again → moved to the old generation.

#### Four classic JavaScript memory leaks

1. **Event listeners you never remove.** A dialog adds a listener to `window` or `document` each time it opens and never calls `removeEventListener` or `ac.abort()`.
2. **`setInterval` you never clear.** The timer holds its callback, and the callback holds every variable it uses, until you call `clearInterval(id)`.
3. **Caches without a limit.** A `Map` at module level that stores an entry per user or per request only grows. Give it a maximum size, or use a `WeakMap`.
4. **Detached DOM nodes.** You remove a `<div>` from the page, but a variable still points to a `<button>` inside it. The button links to its parent, so the whole removed tree stays in memory.

> **Interview**
>
> Why do engines not simply count references? Counting fails on a **cycle**: after `a.ref = b; b.ref = a`, each object has one reference, so neither count ever reaches zero, even when nothing else points to them. Mark and sweep has no such problem. No root reaches `a` or `b`, so both go. No current JavaScript engine uses reference counting for garbage collection.

#### `WeakRef` and `FinalizationRegistry`

A `WeakRef` points to an object without keeping it alive. A `FinalizationRegistry` can call you **some time** after an object is gone, or never. Use them only for optional work such as trimming a cache.

> **Warning**
>
> Never close a file or save data in a finalizer. The collector decides when it runs, and it may not run at all. A `deref()` can also keep returning the object long after you dropped it.

```javascript
let big = { size: 1_000_000 };
const ref = new WeakRef(big);
console.log(ref.deref()?.size);   // 1000000
big = null;                       // from now on, deref() may return undefined
```

#### When to Use It & How to Approach Problems with It

1. **Memory keeps growing?** Repeat the action, compare heap snapshots and read what still holds the objects.
2. **Adding a listener or an interval?** Decide now where you remove it.
3. **Building a cache?** Give it a size limit, or key it by object in a `WeakMap` ([topic 27](#27-map-set-weak-collections)).
4. **First places to look:** listeners, timers, caches without a limit and DOM nodes removed from the page but still referenced.

### Questions

1. Memory grows each time a dialog opens and closes. Find the cause

Memory grows a little each time a user opens and closes a dialog. How do you find the cause?

#### 1. Compare Heap Snapshots **Check the retainers**

Do not guess. A leak that grows with an action shows up when you repeat the action a known number of times and count what is new. Then ask who still holds those objects.

1. Open DevTools → Memory and take a heap snapshot.
2. Open and close the dialog ten times, then take a second snapshot.
3. Choose **Comparison** and sort by the number of new objects. Things that appear exactly ten times are your suspects.
4. Look at **Retainers**. This path shows who still holds the object: often a listener on `window`, a timer, or an array in a module.

2. This cache leaks. Fix it in two different ways.

#### 1. WeakMap or Size Limit **Old entries released**

`const cache = new Map()` with user objects as keys keeps every user for ever, because the `Map` itself is a rope to each key. First ask what the keys are. If entries belong to an object, use a `WeakMap`: the entry goes away with its object. If keys are strings, set a maximum size and drop the oldest entry, as in [topic 27](#27-map-set-weak-collections). A `WeakMap` cannot take a string as a key.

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

3. Each time a customer opens a book preview, the page keeps 1,000 more pages in memory, even after the preview is closed. The preview only adds one event listener. Why does it leak, and how do you stop it?

#### 1. Add a Listener and Never Remove It **Wrong: closed dialogs stay alive**

A listener is a function, and a function keeps the variables it uses (a closure, [topic 19](#19-scope-chain-and-closures)). The long-lived object `shop` holds the listener, the listener holds `pages`, so the garbage collector must keep all of it. You can see the leak without a memory tool: count the listeners, and fire the event. `getEventListeners` is a Node.js helper for debugging.

```javascript
// Approach: open and close the preview three times, then count who still listens.
import { getEventListeners } from "node:events";

const shop = new EventTarget();                  // lives as long as the page itself

function openPreview(title, { signal } = {}) {
  const pages = new Array(1000).fill(`${title} page`);        // the big data of one dialog
  // The listener is a closure: it holds `pages` for as long as `shop` holds the listener
  shop.addEventListener("price-change", () => console.log(title, "redraws", pages.length, "pages"), { signal });
}

// Leak: "close" forgets the listener
for (const title of ["Dune", "Emma", "Ulysses"]) openPreview(title);
console.log(getEventListeners(shop, "price-change").length);   // 3
shop.dispatchEvent(new Event("price-change"));                 // three closed dialogs still answer
// Dune redraws 1000 pages
// Emma redraws 1000 pages
// Ulysses redraws 1000 pages
```

#### 2. Remove the Listener When the Dialog Closes **Correct: one abort() call**

Decide where a listener ends at the moment you add it. Give each dialog its own `AbortController` and pass its `signal` to `addEventListener`. Closing the dialog calls `abort()`, and the listener is removed. For a handler that should run one time only, `{ once: true }` removes it after the first event.

```javascript
// Approach: every dialog gets an AbortController. Closing the dialog aborts it.
import { getEventListeners } from "node:events";

const shop = new EventTarget();

function openPreview(title) {
  const controller = new AbortController();
  const pages = new Array(1000).fill(`${title} page`);
  // The signal removes this listener, and any other added with it, in one call
  const redraw = () => console.log(title, "redraws", pages.length, "pages");
  shop.addEventListener("price-change", redraw, { signal: controller.signal });
  return { close: () => controller.abort() };
}

const dune = openPreview("Dune");
const emma = openPreview("Emma");
dune.close();
console.log(getEventListeners(shop, "price-change").length);   // 1
shop.dispatchEvent(new Event("price-change"));                 // Emma redraws 1000 pages
emma.close();
console.log(getEventListeners(shop, "price-change").length);   // 0

// A handler that must run one time only can remove itself
shop.addEventListener("first-visit", () => console.log("welcome, Ada"), { once: true });
shop.dispatchEvent(new Event("first-visit"));                  // welcome, Ada
shop.dispatchEvent(new Event("first-visit"));                  // prints nothing
console.log(getEventListeners(shop, "first-visit").length);    // 0
// Cost: one controller per dialog. Without it, each open adds 1,000 pages that never go away.
```

- `removeEventListener("price-change", redraw)` also works, but only with the **same function** you added. An arrow function written inline cannot be removed that way.
- One `signal` can be shared by many listeners, so one `abort()` cleans up a whole dialog.

> **Interactive animation:** `q-39-listener-leak`

<a id="42-dom-and-fetch-in-depth"></a>

## 42. DOM Performance, Events & Fetch In Depth

### Theory

- **Observers** `IntersectionObserver` tells you when an element comes into view <!-- great -->
- **Event options** `{ passive: true }`, `{ once: true }`, `{ signal }` <!-- great -->
- **Layout thrashing** Do not mix DOM reads and writes in a loop <!-- bad -->
- **Streaming `fetch`** Read `res.body.getReader()` chunk by chunk <!-- great -->

Topics [14](#14-dom-and-events-basics) and [15](#15-fetch-and-json) covered everyday DOM work and `fetch`. On a big page, four habits decide whether it feels fast:

1. **Do not read layout right after you write a style.** **Layout** is the step where the browser works out the size and position of every element. If a loop sets `box.style.width` and then reads `box.offsetWidth`, the browser must run layout again in every round to give you a correct number. This is **layout thrashing**.
2. **Do not check visibility in a `scroll` listener.** It fires many times a second. An `IntersectionObserver` calls you only when an element enters or leaves the view. Use it to load images late and for endless lists.
3. **Mark `wheel` and `touchstart` listeners `{ passive: true }`** when they never call `preventDefault()`. The browser can then scroll at once instead of waiting for your listener to finish.
4. **Give every `fetch` a time limit**, for example `signal: AbortSignal.timeout(8000)`.

> **Key idea**
>
> A write makes the old layout out of date. A read needs a fresh layout. So write, read, write, read costs one layout per round, and read, read, write, write costs one in total.

> **Diagram:** `dom-read-write-batching` — Three boxes: mixing writes and reads costs three layouts, batching costs one. Mixed: write, read (layout), write, read (layout), write, read (layout). Batched: read, read, read, then write, write, write → one layout before the next frame.

> **Interactive animation:** `layout-thrashing` — rendered by the page script in the HTML version.

A `DocumentFragment` is a container that is not part of the page. Build the list in it and insert it with one call. MDN notes that its speed benefit is often overstated, so do not expect a faster page from it. Use it because one insertion is easy to reason about.

```javascript
// Build the list off the page, then insert it with one call
function renderItems(listEl, items) {
  const frag = document.createDocumentFragment();
  for (const text of items) {
    const li = document.createElement("li");
    li.textContent = text;
    frag.appendChild(li);
  }
  listEl.appendChild(frag);
}
// The page changes once, and no code reads the layout in between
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

- **Best practice — Do all DOM reads first, then all DOM writes** Or put the writes in a `requestAnimationFrame` callback, which runs just before the next paint.
- **Anti-pattern — A `scroll` listener that measures elements to see if they are visible** Use `IntersectionObserver`. The browser does the watching and calls you only when something changes. Keep the callback short, because it runs on the main thread.

> **Warning**
>
> A passive listener cannot stop scrolling: `preventDefault()` inside it does nothing. Browsers already treat `wheel` and `touchstart` listeners on `window`, `document` and `<body>` as passive. If you must block the scroll there, pass `{ passive: false }`.

> **Interview**
>
> What is **CORS** (Cross-Origin Resource Sharing)? The **browser** enforces it. A script on `https://app.example.com` may not read a response from `https://api.other.com` unless that server sends `Access-Control-Allow-Origin` and names the origin. An **origin** is scheme, host and port together. Code that runs outside a browser, such as `fetch()` in Node.js, has no such check.

#### What a style change costs

After a change the browser works through four steps. **Style** finds which CSS rules apply. **Layout** works out sizes and positions. **Paint** draws the pixels. **Composite** puts the painted layers together on the screen. The property you change decides which steps run again.

1. Changing `width`, `top` or the text moves things, so layout, paint and composite all run.
2. Changing `color` or `box-shadow` moves nothing. Layout is skipped, but the element is painted again.
3. Changing `transform` or `opacity` on an element that has its own layer needs no layout and no paint. The browser only puts the layers together again. Use these two for animations.

> **Diagram:** `style-change-pipeline-cost` — The property you change decides how much work the browser redoes. `width` → Style, Layout, Paint, Composite; `color` → Style, Paint, Composite; `transform` → Style, Composite.

### Questions

1. This loop is slow. Why, and how do you fix it?

#### 1. Batch Reads Before Writes **One layout, not many**

Look for a read of a size or position (`offsetWidth`, `offsetHeight`, `getBoundingClientRect()`) that follows a style write in the same loop. That read forces the browser to calculate the layout **inside** the loop, once per item. Do all reads first, then all writes, so the layout is calculated once.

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

Put an empty element, the **sentinel**, at the end of the list and watch it with an `IntersectionObserver`. A `rootMargin` of 300px makes the watched area 300 pixels larger, so loading starts a little before the sentinel is visible. Track one flag, `loading`, so a second report cannot start a second request. Edge case: the observer reports only **changes**. If the new items do not push the sentinel off the screen, it stays silent. Observing the element again asks for a fresh report.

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

It is a CORS **preflight**: the browser asks the server for permission before it sends the real request. It does so for every cross-origin request that a plain HTML form could not send. Check three things in your request:

1. **The method.** `GET`, `HEAD` and `POST` need no preflight. `PUT` and `DELETE` do.
2. **The `Content-Type`.** Only the three form types pass without one: `application/x-www-form-urlencoded`, `multipart/form-data` and `text/plain`. `application/json` triggers a preflight.
3. **Extra headers.** An `Authorization` header triggers it too.

The server must answer the `OPTIONS` request with the matching `Access-Control-Allow-*` headers. `Access-Control-Max-Age` tells the browser how many seconds it may remember the answer. Without it the default is 5 seconds.

> **Diagram:** `cors-preflight-exchange` — A JSON POST to another origin makes two round trips: ask first, then send. Browser → `OPTIONS /orders` with the origin and the wanted method → server answers 204 with the allow headers → browser → `POST /orders` → 201 with `Access-Control-Allow-Origin`.

<a id="43-browser-storage"></a>

## 43. Browser Storage & Realtime — Web Storage, IndexedDB, Cookies, WebSocket & SSE

### Theory

- **Web Storage** Strings only, synchronous, about 5 MiB per origin for each of the two stores <!-- ok -->
- **IndexedDB** Asynchronous database with transactions, stores whole objects <!-- great -->
- **Login session** HttpOnly + Secure + SameSite cookie, never Web Storage <!-- great -->
- **Server push** SSE: one direction, reconnects alone. WebSocket: two directions, you reconnect <!-- good -->

Topics [14](#14-dom-and-events-basics), [15](#15-fetch-and-json) and [40](#42-dom-and-fetch-in-depth) showed how a page reads the DOM and asks a server for data with `fetch`. Two things are still missing in the bookshop. The cart must survive a reload, so the page has to **keep data in the browser**. And the stock number must change on screen when another shopper buys the last copy, so the **server has to send data without being asked**. This topic covers both.

1. **Pick the store by the job.** A setting of a few bytes, a cart, a catalogue of 10,000 books and a login session each belong in a different place. The decision tree below is the short version.
2. **Nothing in the browser is secret or trusted.** The user can open DevTools and read or change every stored value. Every script that runs on your page can do the same, including a script that an attacker managed to inject. Treat what you read back like input from a stranger: check it before you use it.
3. **Storage belongs to an origin.** An **origin** is the scheme, the host and the port together, for example `https://shop.example`. The page `http://shop.example` is another origin and sees another store.
4. **Storage is best effort.** The browser may delete an origin's data when the disk is full, and the user can clear it at any time. The server stays the source of truth for anything that matters, such as orders.
5. **Plain HTTP only answers.** For the server to speak first, the page must hold a connection open: a stream of Server-Sent Events or a WebSocket.

> **Diagram:** `storage-which-store` — Which Store? Ask What the Data Is and Who Must Read It. Login session → `HttpOnly` cookie; small setting → `localStorage`; only this tab → `sessionStorage`; many records or files → IndexedDB; whole responses for offline → Cache API; nothing matches → a variable in memory.

#### Web Storage — `localStorage` and `sessionStorage`

Web Storage is the simplest store: a list of key and value pairs with five methods. There are two of them, and they differ only in how long and how far the data lives.

1. **`localStorage`** is shared by every tab of the origin. It stays when the browser is closed and opened again.
2. **`sessionStorage`** belongs to one tab. It survives a reload of that tab and is gone when the tab closes. A second tab on the same page gets its own empty one.
3. **Keys and values are strings.** A number is turned into a string. An object is turned into the useless text `[object Object]`. So you store objects with `JSON.stringify` and read them with `JSON.parse`. What JSON loses on the way (a `Date` becomes a string, a `Map` becomes `{}`) is in [topic 32](#32-dates-json-intl).
4. **A missing key gives `null`**, not `undefined` and not an error.
5. **Every call is synchronous.** `getItem` and `setItem` block the main thread until the browser is done, which matters for large values. Workers and service workers have no Web Storage at all.
6. **The limit is about 5 MiB** for `localStorage` and another 5 MiB for `sessionStorage`, per origin. A write over the limit throws a `QuotaExceededError`.
7. **Reading the property can throw too.** If the user has blocked the site from storing data, touching `localStorage` throws a `SecurityError`. In a private window the store works, and the browser deletes it when the last private tab closes.

Node 26 has a global `sessionStorage` with the same methods, kept in memory. That lets you run the first example outside a browser.

```javascript
// Runs in the browser and in Node 26 (in-memory sessionStorage, same API)
const store = sessionStorage;

store.setItem("qty", 3);
console.log(typeof store.getItem("qty"));            // string
store.setItem("book", { id: 1, title: "Dune" });
console.log(store.getItem("book"));                  // [object Object]
console.log(store.getItem("missing"));               // null

// Objects go through JSON, both ways
store.setItem("book", JSON.stringify({ id: 1, title: "Dune", price: 12 }));
const book = JSON.parse(store.getItem("book"));
console.log(book.title, book.price + 1);             // Dune 13

console.log(store.length);                           // 2
store.removeItem("qty");
store.clear();
console.log(store.length);                           // 0
```

A full store does not fail quietly. `setItem` throws, and the old value stays. The class below copies the five methods and takes its limit as an argument, so you can watch that happen with a limit of 64 bytes.

```javascript
// A Storage-like class with a byte quota, to show what a full store does
class MemoryStorage {
  #items = new Map();
  #quota;
  constructor(quotaBytes) { this.#quota = quotaBytes; }
  #size(key, value) { return (key.length + value.length) * 2; }     // UTF-16: 2 bytes per unit
  get used() {
    let bytes = 0;
    for (const [key, value] of this.#items) bytes += this.#size(key, value);
    return bytes;
  }
  getItem(key) { return this.#items.get(String(key)) ?? null; }
  setItem(key, value) {
    key = String(key); value = String(value);
    const old = this.#items.get(key);
    const next = this.used - (old === undefined ? 0 : this.#size(key, old)) + this.#size(key, value);
    if (next > this.#quota) throw new DOMException("Setting the value exceeded the quota", "QuotaExceededError");
    this.#items.set(key, value);
  }
  removeItem(key) { this.#items.delete(String(key)); }
  clear() { this.#items.clear(); }
}

const store = new MemoryStorage(64);
store.setItem("cart", "[1,2]");
console.log(store.used);                                         // 18

const trySave = (key, value) => {
  try { store.setItem(key, value); return true; }
  catch (err) {
    if (err.name !== "QuotaExceededError") throw err;            // some other bug: do not hide it
    return false;
  }
};
console.log(trySave("recent", "Dune,Emma,Ulysses,Hamlet"));      // false
console.log(store.getItem("recent"), store.used);                // null 18
store.removeItem("cart");                                        // free space, then try again
console.log(trySave("recent", "Dune,Emma,Ulysses,Hamlet"), store.used);   // true 60
```

When one tab changes `localStorage`, the browser tells the **other** tabs of the origin with a `storage` event on `window`. The tab that made the change gets no event.

```javascript
// Browser only. Runs in every OTHER tab of the origin.
window.addEventListener("storage", (event) => {
  // event.key is null after clear(); event.newValue is null after removeItem() or clear()
  if (event.storageArea !== localStorage || event.key !== "cart:v2") return;
  console.log(event.oldValue, "->", event.newValue);   // [1] -> [1,2]
});
```

> **Warning**
>
> `localStorage` is not a database. Every read and write blocks the main thread, every value is parsed again from text, and two tabs can overwrite each other because nothing locks the store between a read and the write that follows it. Keep it for small things: a theme, a language, a cart of a few items. Use IndexedDB for anything large or anything you search.

#### Cookies from JavaScript

A **cookie** is a small named value that the browser keeps for a site and **sends back to the server with every matching request**. That is the difference from all the other stores: they stay in the browser until your code sends them. Cookies are for the server, above all for the login session. They are a poor place for data, because each cookie is limited to about 4 KB and travels with every request.

The page can read and write cookies through `document.cookie`, which is an odd property.

1. **Reading** gives one string with all visible cookies: `"theme=dark; cart=1%3A2"`. You only get names and values, never the attributes.
2. **Writing** sets or changes **one** cookie and leaves the others alone: `document.cookie = "theme=dark; Max-Age=3600"`. It looks like an assignment and works like a method call.
3. **Deleting** means writing the cookie again with `Max-Age=0` and the same `Path`.
4. **Values cannot contain semicolons, commas or spaces.** Run them through `encodeURIComponent`.
5. **It is synchronous**, like Web Storage. The newer **Cookie Store API** (`cookieStore.get`, `set`, `delete`) returns promises and also works in service workers. It needs HTTPS. It is in Chrome since version 87, Safari since 18.4 and Firefox since 140, so check that `cookieStore` exists before you use it.

The attributes decide who gets the cookie. The server sets them in the `Set-Cookie` response header, and most of them work in `document.cookie` too.

1. **`HttpOnly`**: JavaScript cannot see the cookie at all. It is missing from `document.cookie`. The browser still sends it with requests, also with `fetch`. Only the server can set it.
2. **`Secure`**: the cookie is sent over HTTPS only.
3. **`SameSite`**: decides if the cookie travels with requests that start on **another** site. `Strict` never sends it there. `Lax` sends it only when the user follows a link to your site with a safe method such as `GET`. `None` always sends it and requires `Secure`. Browsers that apply a default use `Lax`.
4. **`Max-Age`** (seconds) or **`Expires`** (a date): how long the cookie lives. With neither, it is a **session cookie** and goes when the browser closes. `Max-Age` wins when both are present.
5. **`Path` and `Domain`**: which URLs get the cookie. Without `Domain`, only the exact host that set it gets it, and that is the safer choice.
6. **Name prefixes**: a cookie named `__Host-sid` is only accepted with `Secure`, with `Path=/` and without `Domain`. The name itself then proves where the cookie came from.

Parsing and building these strings is plain string work, so it runs anywhere.

```javascript
// "name=value; name2=value2"  ->  { name: value }
function parseCookies(text) {
  const jar = {};
  for (const part of text.split(";")) {
    const pair = part.trim();
    if (pair === "") continue;
    const cut = pair.indexOf("=");                       // split at the FIRST "=": a value may contain more
    jar[decodeURIComponent(pair.slice(0, cut))] = decodeURIComponent(pair.slice(cut + 1));
  }
  return jar;
}

// One cookie as text, ready to assign in the page or to send in a Set-Cookie header
function serializeCookie(name, value, { maxAge, path = "/", sameSite = "Lax", secure = true } = {}) {
  const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(value)}`, `Path=${path}`];
  if (maxAge !== undefined) parts.push(`Max-Age=${maxAge}`);
  parts.push(`SameSite=${sameSite}`);
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

console.log(parseCookies("theme=dark; cart=1%3A2%3B3%3A1; note=a=b"));
// { theme: 'dark', cart: '1:2;3:1', note: 'a=b' }
console.log(serializeCookie("cart", "1:2;3:1", { maxAge: 3600 }));
// cart=1%3A2%3B3%3A1; Path=/; Max-Age=3600; SameSite=Lax; Secure
console.log(serializeCookie("cart", "", { maxAge: 0 }));     // this one deletes the cookie
// cart=; Path=/; Max-Age=0; SameSite=Lax; Secure
```

```javascript
// Browser only, on an HTTPS page. Output from Chromium.
// The server has set two cookies: "sid" with HttpOnly, and "theme" without.
console.log(document.cookie);                          // theme=dark
document.cookie = "cart=1%3A2; Max-Age=3600; Path=/; SameSite=Lax";
console.log(document.cookie);                          // theme=dark; cart=1%3A2

if ("cookieStore" in window) {                         // the promise-based API
  await cookieStore.set({ name: "lang", value: "en", path: "/" });
  console.log((await cookieStore.get("lang")).value);  // en
  console.log(await cookieStore.get("sid"));           // null   (HttpOnly stays hidden here too)
}
```

**Why the login session belongs in an `HttpOnly` cookie.** A cross-site scripting attack (XSS, [topic 14](#14-dom-and-events-basics)) means that a script of the attacker runs inside your page. That script can read all of `localStorage`, `sessionStorage` and IndexedDB, and send what it finds to its own server. A token stored there is stolen for good: it works from the attacker's machine until it expires. An `HttpOnly` cookie cannot be read by any script, so there is nothing to carry away. The OWASP guides say it in one line: do not keep session identifiers or tokens in Web Storage.

> **Diagram:** `storage-token-xss-reach` — An Injected Script Reads localStorage but Never an HttpOnly Cookie. Left: `localStorage.getItem("token")` → the token leaves the page. Right: `document.cookie` → `"theme=dark"`, the `sid` cookie is not in the list.

> **Warning**
>
> `HttpOnly` stops the theft of the session, not the attack. While the page is open, the injected script can still call your API, and the browser attaches the cookie for it. And because the browser attaches cookies on its own, another site can try to send requests in the user's name (CSRF). `SameSite=Lax` or `Strict` blocks most of that. So the full recipe is: `HttpOnly; Secure; SameSite`, and no XSS holes in the first place.

#### IndexedDB — a database in the browser

**IndexedDB** is the store for real amounts of data: thousands of records, binary files, anything you want to search. It is asynchronous, so it does not block the page, and it also works in workers ([topic 38](#38-web-workers)). It has more moving parts than Web Storage. These are the terms.

1. **Database**: has a name and a **version**, a whole number that starts at 1. An origin can have several databases.
2. **Object store**: like a table. It holds records, sorted by key. The bookshop has a store `books`.
3. **Key**: identifies a record and is unique in its store. With `{ keyPath: "id" }` the key is read from the property `id` of each record. With `{ autoIncrement: true }` the store numbers the records itself.
4. **Value**: a whole JavaScript value, copied with the **structured clone** algorithm, the same one `postMessage` uses in [topic 38](#38-web-workers). A `Date`, a `Map`, a `Set`, a `Blob` and nested objects arrive intact, with no JSON step. A function cannot be cloned: `put` throws a `DataCloneError`.
5. **Index**: a second sort order over a store, by another property, for example `byTitle`. It lets you find a record without knowing its key. An index with `{ unique: true }` rejects a second record with the same value.
6. **Transaction**: every read and write happens inside one. A transaction names the stores it touches and a mode: `readonly` (the default) or `readwrite`. Either all of its writes are saved or none.
7. **Request**: every operation returns a request object at once and fires `success` or `error` on it later. There are no promises in the API itself.

The life of a connection and of a transaction follows fixed steps.

1. `indexedDB.open("bookshop", 1)` asks for version 1.
2. If the database does not exist, or its version is lower, the browser fires **`upgradeneeded`**. This handler is the **only** place where you may create or delete stores and indexes. It runs inside a special `versionchange` transaction.
3. Then `success` fires and `request.result` is the open database.
4. `db.transaction("books", "readwrite")` starts a transaction. You place requests on it: `put`, `add`, `get`, `delete`. `add` fails with `ConstraintError` if the key exists, `put` overwrites.
5. The transaction stays alive only while a request is pending, or while you place a new request inside a `success` handler. When it has nothing left to do, it **commits by itself** and fires `complete`. There is normally no `commit()` call to write.
6. If any request fails and you do not handle the error, the whole transaction **aborts** and every write in it is undone.

> **Diagram:** `idb-open-upgrade-transaction` — An IndexedDB Transaction Commits by Itself When No Request Is Pending. `open("bookshop", 1)` → `upgradeneeded` (create store and index) → `success` → `transaction("books", "readwrite")` → requests → `complete`; an error or `abort()` → rolled back.

A one-line helper turns a request into a promise. With it, the code reads top to bottom.

```javascript
// Browser only. Output from Chromium.
const done = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const open = indexedDB.open("bookshop", 1);
open.onupgradeneeded = (event) => {                   // runs only when the version goes up
  console.log(event.oldVersion, "->", event.newVersion);                   // 0 -> 1
  const books = open.result.createObjectStore("books", { keyPath: "id" });
  books.createIndex("byTitle", "title", { unique: true });
};
const db = await done(open);

const tx = db.transaction("books", "readwrite");
const books = tx.objectStore("books");
console.log(await done(books.put({ id: 1, title: "Dune", price: 12, stock: 3, added: new Date(0) })));  // 1
const dune = await done(books.index("byTitle").get("Dune"));               // look up by title
console.log(dune.stock, dune.added instanceof Date);                       // 3 true
```

The rule in step 5 has one sharp edge. If you `await` something that is **not** an IndexedDB request, the transaction has nothing pending, commits, and is finished when your code continues.

```javascript
// Browser only. Output from Chromium. Uses done() and db from the indexedDB snippet above.
const tx = db.transaction("books", "readwrite");
const books = tx.objectStore("books");
const dune = await done(books.get(1));
await fetch("/api/stock/1");                          // not an IndexedDB request
try {
  books.put({ ...dune, stock: 2 });
} catch (err) {
  console.log(err.name);                              // TransactionInactiveError
}
```

> **Interactive animation:** `storage-idb-transaction`

> **Warning**
>
> Do all slow work **before** you open the transaction: fetch first, then open the transaction and write. Inside a transaction, only wait for IndexedDB requests. The same holds for a timer or any other promise that needs a new task.

Changing the schema later means opening with a higher version. Other tabs may still hold the old version open, so plan for that.

1. Open with version 2. `upgradeneeded` gets `event.oldVersion === 1`. Create only what is new.
2. Each tab that still has version 1 open receives a **`versionchange`** event on its `db` object. It should call `db.close()` and ask the user to reload.
3. If such a tab does not close its connection, your `open` request fires **`blocked`** and waits.
4. Opening with a version lower than the stored one fails with a `VersionError`.

```javascript
// Browser only
const open = indexedDB.open("bookshop", 2);
open.onupgradeneeded = (event) => {
  const db = open.result;
  if (event.oldVersion < 1) db.createObjectStore("books", { keyPath: "id" });
  if (event.oldVersion < 2) db.createObjectStore("orders", { autoIncrement: true });   // new in version 2
};
open.onblocked = () => console.log("Close the other tabs of the shop to finish the update.");
open.onsuccess = () => {
  const db = open.result;
  db.onversionchange = () => { db.close(); location.reload(); };   // a newer tab wants to upgrade
};
```

#### Quotas, eviction and `navigator.storage`

1. **Web Storage has its own small limit**, the 5 MiB from above. IndexedDB, the Cache API and the origin's private file system share one large quota.
2. **The large quota depends on the browser and on the size of the disk.** Chrome and Edge allow an origin up to 60% of the total disk. Firefox allows the smaller of 10% of the disk and 10 GiB. Safari allows around 60% of the disk for a page opened in the browser itself.
3. **Over the quota, the write fails** with `QuotaExceededError`: the transaction aborts or the promise rejects. Catch it, delete old data and try again.
4. **Eviction.** When the device runs out of space, the browser deletes data of the origin that was used longest ago, then the next one. It always deletes **everything** of an origin, never half.
5. **Safari** also deletes script-written data of a site the user has not touched for seven days of browser use, when its tracking prevention is on.
6. **`navigator.storage.estimate()`** resolves to `{ usage, quota }` in bytes. Both numbers are estimates.
7. **`navigator.storage.persist()`** asks the browser to keep the origin's data until the user deletes it. It resolves to `true` or `false`. Firefox asks the user. Chrome and Safari decide on their own, from how much the user uses the site.

```javascript
// Browser only, in a window on an HTTPS page. The numbers depend on the device.
const { usage, quota } = await navigator.storage.estimate();
console.log(`${(usage / 1024).toFixed(0)} KiB of ${(quota / 1024 ** 3).toFixed(0)} GiB used`);

if (!(await navigator.storage.persisted())) {
  const kept = await navigator.storage.persist();     // may show a prompt in Firefox
  console.log(kept ? "protected from eviction" : "still best effort");
}
```

#### The Cache API and service workers

The **Cache API** stores pairs of HTTP request and response. Its job is to make pages load fast and work offline. It does not look at HTTP caching headers and never expires an entry: your code adds and deletes them.

A **service worker** is a worker ([topic 38](#38-web-workers)) that sits between the pages of your origin and the network. It needs HTTPS, and it has no DOM and no Web Storage. It receives a `fetch` event for every request of the pages it controls, and it can answer from the cache.

1. The page registers the script once: `navigator.serviceWorker.register("/sw.js")`.
2. In its `install` event the worker fills a cache that carries a version in its name, such as `shop-v1`.
3. In its `fetch` event it answers with `caches.match(request)`, and falls back to the network when there is no match.
4. When the files change, ship a worker that uses `shop-v2` and delete `shop-v1`.

```javascript
// sw.js. Browser only. A service worker has no window and no document.
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("shop-v1").then((cache) => cache.addAll(["/", "/app.js", "/books.json"])));
});

self.addEventListener("fetch", (event) => {
  // Cache first: answer from the cache, go to the network only on a miss
  event.respondWith(caches.match(event.request).then((hit) => hit ?? fetch(event.request)));
});
```

> **Diagram:** `storage-sw-cache-first` — A Service Worker Answers from the Cache and Uses the Network Only on a Miss. Page `fetch("/books.json")` → `fetch` event in the service worker → `caches.match` → hit: cached response, no network; miss: network.

#### Realtime — polling, long polling, SSE and WebSocket

The shop wants to show "2 left" the moment the stock changes. There are four ways to get news from a server, from simple to powerful.

1. **Polling.** Call `fetch` every few seconds. It works everywhere and needs nothing special on the server. The news is late by up to one interval, and most answers say "nothing new".
2. **Long polling.** The page sends a request and the server **holds it open** until it has news, then answers. The page asks again at once. News arrives quickly, but every message costs a full request. Libraries use it as a fallback where WebSockets are blocked.
3. **Server-Sent Events (SSE).** The page opens one HTTP response that never ends, and the server writes events into it as text. The browser side is the `EventSource` object. Data flows **one way**, from server to page.
4. **WebSocket.** One connection on which **both sides** send messages at any time, text or binary. It starts as an HTTP request that the server answers with `101 Switching Protocols`. After that it is no longer HTTP.

What `EventSource` does for you:

1. It parses the stream. The server sends `Content-Type: text/event-stream`, in UTF-8. Each event is a few `field: value` lines followed by a blank line.
2. The fields are `data` (the payload, several lines are joined with a newline), `event` (a name: listen with `addEventListener(name, …)`, events without a name arrive as `message`), `id` and `retry`. A line that starts with a colon is a comment. Servers send one from time to time to keep the connection alive.
3. **It reconnects by itself.** When the connection drops, it fires `error`, waits (the server can set the wait in milliseconds with `retry`), and connects again.
4. **It tells the server where it stopped.** If events carried an `id`, the new request has the header `Last-Event-ID` with the last one. The server can send what was missed.
5. It stops only when you call `close()`, or when the server answers with status `204`.
6. Limits: text only, no request headers of your own, and over HTTP/1.1 a browser allows only 6 connections per site across all tabs. Over HTTP/2 this limit does not apply in practice (the default is 100 streams).

```javascript
// Browser only (a window or a worker). Output from Chromium, with a server that drops the connection once.
const source = new EventSource("/stock");               // same origin: cookies are sent
source.addEventListener("stock", (event) => {
  const { id, stock } = JSON.parse(event.data);
  console.log(`book ${id}: ${stock} left (event ${event.lastEventId})`);
});
source.onerror = () => console.log("lost, readyState", source.readyState);
// book 1: 2 left (event 7)
// lost, readyState 0          <- 0 = CONNECTING: it is already trying again
// book 1: 1 left (event 8)    <- this request carried "Last-Event-ID: 7"
```

The stream format is simple enough to parse by hand. This function does what `EventSource` does with the text, and runs in Node.

```javascript
// What EventSource does with the text it receives: a blank line sends the event
function parseEventStream(text) {
  const events = [];
  let lastEventId = "", retry = null;
  let type = "message", data = [];
  for (const line of text.split("\n")) {
    if (line === "") {                                   // blank line: dispatch what was collected
      if (data.length > 0) events.push({ type, data: data.join("\n"), lastEventId });
      type = "message"; data = [];
      continue;
    }
    if (line.startsWith(":")) continue;                  // comment, used as keep-alive
    const cut = line.indexOf(":");
    const field = cut === -1 ? line : line.slice(0, cut);
    const value = cut === -1 ? "" : line.slice(cut + 1).replace(/^ /, "");
    if (field === "data") data.push(value);
    else if (field === "event") type = value;
    else if (field === "id") lastEventId = value;        // stays set for the events that follow
    else if (field === "retry" && /^\d+$/.test(value)) retry = Number(value);
  }
  return { events, lastEventId, retry };
}

const stream = [
  ": keep-alive",
  "retry: 3000",
  "",
  "id: 7",
  "event: stock",
  'data: {"id":1,"stock":2}',
  "",
  "data: Sale ends",
  "data: at noon",
  "",
].join("\n");

const result = parseEventStream(stream);
console.log(result.events);
// [
//   { type: 'stock', data: '{"id":1,"stock":2}', lastEventId: '7' },
//   { type: 'message', data: 'Sale ends\nat noon', lastEventId: '7' }
// ]
console.log(result.lastEventId, result.retry);           // 7 3000
```

What a `WebSocket` gives you, and what it leaves to you:

1. **`readyState`** is `0` CONNECTING, `1` OPEN, `2` CLOSING or `3` CLOSED.
2. **`send(data)`** takes a string, an `ArrayBuffer`, a typed array or a `Blob`. Called while CONNECTING it throws `InvalidStateError`. Called after the close it **silently drops the data**.
3. **Events**: `open`, `message` (`event.data`), `error` and `close`.
4. **Close codes** arrive in the `close` event as `event.code`. `1000` is a normal close. `1001` means the other side is going away, for example the server shuts down or the user leaves the page. `1006` means the connection broke with no close message, and it is what you see when the network drops. Your own `close(code, reason)` may use `1000` or `3000`–`4999`; the range `4000`–`4999` is free for the application.
5. **No automatic reconnect.** After `close` the object is dead. You create a new `WebSocket`, wait a little longer each time, and ask the server for what you missed. Worked question 4 builds this.
6. **No backpressure.** `send` never waits. If you send faster than the network carries, the data queues up in memory. **`bufferedAmount`** tells you how many bytes are still waiting, so check it before you send more. In the other direction there is no brake at all: messages arrive as fast as the server sends them.
7. **Security.** Use `wss://`, the encrypted form. The browser sends the site's cookies and an `Origin` header with the opening request, and it does that for a page of any other site too. The server must check `Origin` against a list of allowed origins. If it does not, a foreign page can open a socket in the user's name.

```javascript
// Browser only (a window or a worker)
const socket = new WebSocket("wss://shop.example/live");
socket.addEventListener("open", () => socket.send(JSON.stringify({ watch: [1, 2] })));
socket.addEventListener("message", (event) => {
  const { id, stock } = JSON.parse(event.data);         // check the shape before you trust it
  console.log(`book ${id}: ${stock} left`);
});
socket.addEventListener("close", (event) => console.log(event.code, event.wasClean));
// 1006 false   <- what a dropped network looks like

const sendWhenRoom = (message) => {                     // a simple brake for big uploads
  if (socket.bufferedAmount > 1_000_000) return false;  // over 1 MB still queued: try later
  socket.send(message);
  return true;
};
```

> **Diagram:** `realtime-sse-vs-websocket` — SSE Is One Long Response That Reconnects by Itself; a WebSocket Talks Both Ways. SSE: `GET /stock` → events `id: 7`, `id: 8` → drop → the browser asks again with `Last-Event-ID: 8`. WebSocket: `GET` + `Upgrade` → `101` → messages in both directions → drop → `close` 1006, your code reconnects.

#### `BroadcastChannel` — messages from tab to tab

Two tabs of the shop are two separate programs. `BroadcastChannel` connects them without a server.

1. Every tab, iframe or worker of the origin that creates `new BroadcastChannel("cart")` joins the channel named `cart`.
2. `postMessage(value)` delivers the value to **all the others** on that channel. The sender does not get its own message.
3. The value is copied with structured clone, so objects, dates and maps arrive as they are. No JSON is needed.
4. Nothing is stored. A tab that opens later never sees old messages.
5. Call `close()` when you are done, so the channel can be freed.

Node has `BroadcastChannel` too, so this runs outside a browser. Three channel objects stand in for three tabs.

```javascript
// Three "tabs" on one channel. In the browser each line would run in its own tab.
const tabA = new BroadcastChannel("cart");
const tabB = new BroadcastChannel("cart");
const tabC = new BroadcastChannel("cart");

tabA.onmessage = (event) => console.log("A got", event.data.type);
tabB.onmessage = (event) => console.log("B got", event.data.type, event.data.at instanceof Date);
const done = new Promise((resolve) => {
  tabC.onmessage = (event) => { console.log("C got", event.data.type); resolve(); };
});

tabA.postMessage({ type: "cart-changed", at: new Date(0) });
await done;
for (const channel of [tabA, tabB, tabC]) channel.close();
// B got cart-changed true
// C got cart-changed
```

> **Diagram:** `storage-tab-sync-two-ways` — Two Ways to Tell the Other Tabs: a storage Event or a BroadcastChannel. Tab A writes `cart:v2` → the browser fires `storage` in tab B only. Tab A posts on channel `cart` → tab B and a worker get `message`.

> **Analogy** 🎬
>
> **Picture it — a shop counter, a back room and a phone line**
>
> `localStorage` is the sticky note on the counter: small, in plain sight, and anyone who walks in can read or rewrite it. IndexedDB is the back room with labelled shelves and a ledger: you sign in (a transaction), move several boxes, and sign out. A cookie is the loyalty card the customer shows at every visit, and an `HttpOnly` card stays in a sealed sleeve that only the cashier can open. SSE is the shop radio: the shop talks and you listen. A WebSocket is a phone call: both talk, and if the line drops, somebody has to dial again.

#### When to Use It & How to Approach Problems with It

1. **"It must survive a reload."** Ask how big it is and who must read it. Small text for this browser only: `localStorage`. This tab only, such as a half-filled form: `sessionStorage`. Many records, files, or offline data: IndexedDB. The server must see it on every request: a cookie.
2. **"Where does the token go?"** The server sets an `HttpOnly; Secure; SameSite` cookie. If your code can read the token, so can an injected script.
3. **You read a stored value.** Assume it can be missing, cut off, in an old shape, or changed by the user. Parse inside `try`, check the shape, and fall back to a default.
4. **You write a stored value.** Put a version in the key (`cart:v2`), store an expiry time next to the data, and catch `QuotaExceededError`.
5. **"Show changes from the server live."** Updates every minute or so: poll. Frequent updates in one direction (stock, prices, notifications, progress): SSE. Messages in both directions and often (chat, shared editing, a game): WebSocket.
6. **A long-lived connection.** Plan for the drop from day one: reconnect with growing waits and a random part, and fetch what was missed after each reconnect.
7. **Several tabs.** Decide what is the truth (the store) and tell the other tabs when it changes: the `storage` event for `localStorage`, a `BroadcastChannel` for everything else.

- **Best practice — One wrapper per stored key.** A single module that knows the key, the version, the expiry and the shape. The rest of the app never calls `getItem` or `JSON.parse` on stored data directly.
- **Best practice — Keep the session in an `HttpOnly; Secure; SameSite` cookie.** No script can read it, it is never sent over plain HTTP, and other sites cannot ride on it.
- **Best practice — Start with SSE for one-way updates.** It is plain HTTP, passes through proxies, and reconnects and resumes on its own.
- **Anti-pattern — A token or personal data in `localStorage`.** One XSS hole and it is gone. Anyone using the same computer profile can read it too.
- **Anti-pattern — `await fetch()` inside an IndexedDB transaction.** The transaction commits while you wait, and the next request throws `TransactionInactiveError`.
- **Anti-pattern — Reconnecting at once in a loop.** When the server restarts, every client returns in the same second and takes it down again.

> **Key idea**
>
> Browser storage is a **cache of convenience, owned by the user**. It can be read, changed, filled up or wiped at any moment. Code that reads it defensively and can rebuild it from the server is correct. Code that trusts it is a bug waiting for its day.

> **Tip**
>
> The browser's developer tools show what a page has stored: the **Application** panel in Chrome DevTools and the **Storage Inspector** in Firefox. Look there first when a stored value surprises you, and edit a value by hand to test how your code reads broken data.

> **Interview**
>
> "Where do you store a JWT in a single-page app?" The expected answer is not "localStorage". Say: in an `HttpOnly; Secure; SameSite` cookie set by the server, because a script cannot read it. Then name the two follow-ups before you are asked: cookies need CSRF protection (`SameSite` and, for sensitive actions, a CSRF token), and `HttpOnly` does not stop an injected script from **using** the session while the page is open, so XSS still has to be prevented.

### Questions

1. The bookshop keeps the cart in the browser so that it survives a reload. The first version is `JSON.parse(localStorage.cart)`. What can go wrong, and how do you write it so that it cannot break the page?

```text
The cart: { items: [{ id: 1, qty: 2 }] }      (book 1 is "Dune")
It should be forgotten after 60 seconds in this demo (in the shop: 30 days).
The runnable code uses sessionStorage, which Node 26 also has. The API of localStorage is the same.
```

#### 1. Parse Whatever Is There **Breaks on first visit**

This version assumes that the key exists, holds valid JSON, and has today's shape. None of that is promised. Picture the three visitors that break it: a new one (nothing stored), one whose value was cut off or edited, and one who last came a year ago when the cart was a plain array.

```javascript
// Approach: read the key and parse it, with no checks.
const store = sessionStorage;                  // same API as the store that persists
const loadCart = () => JSON.parse(store.getItem("cart"));

// Visitor 1: first visit. getItem gives null, and JSON.parse(null) gives null.
try { console.log(loadCart().items.length); }
catch (err) { console.log(err.name + ": " + err.message); }
// TypeError: Cannot read properties of null (reading 'items')

// Visitor 2: the text was cut off or edited by hand
store.setItem("cart", '{"items":[{"id":1,"qty":2}');
try { console.log(loadCart().items.length); }
catch (err) { console.log(err.name); }         // SyntaxError

// Visitor 3: last year's shape was a plain array, today's code wants { items }
store.setItem("cart", "[1,2]");
console.log(loadCart().items);                 // undefined
store.clear();
// Cost: one line now, a blank page for some users later. Nothing ever expires.
```

#### 2. One Guarded Wrapper **Never throws, expires**

Give the key one owner. It stores an **envelope** around the data: the version and the time when it stops being valid. On every read it checks, in order: is there a value, does it parse, is it still fresh, does the data have the right shape. Any "no" removes the stored value and returns a default. The version is part of the key (`cart:v2`), so a new format simply starts with an empty key. Pass the clock in, and the expiry becomes testable.

```javascript
// Approach: one wrapper owns the key. It stores an envelope { v, exp, data }
// and gives back the fallback whenever anything about the stored value is wrong.
function createStore(storage, { key, version, ttlMs, fallback, isValid, now = Date.now }) {
  const fullKey = `${key}:v${version}`;                 // a new version reads a new key
  return {
    load() {
      let raw;
      try { raw = storage.getItem(fullKey); } catch { return fallback(); }    // storage blocked
      if (raw === null) return fallback();                                    // nothing stored
      let box;
      try { box = JSON.parse(raw); } catch { box = null; }                    // corrupt text
      const fresh = box && typeof box.exp === "number" && box.exp > now();
      if (!fresh || !isValid(box.data)) {                                     // expired or wrong shape
        storage.removeItem(fullKey);
        return fallback();
      }
      return box.data;
    },
    save(data) {
      try {
        storage.setItem(fullKey, JSON.stringify({ v: version, exp: now() + ttlMs, data }));
        return true;
      } catch (err) {
        if (err.name === "QuotaExceededError") return false;                  // full: keep the cart in memory
        throw err;
      }
    },
  };
}

let clock = 1_000;                                       // a fake clock keeps the output fixed
const cartStore = createStore(sessionStorage, {
  key: "cart", version: 2, ttlMs: 60_000,
  fallback: () => ({ items: [] }),
  isValid: (data) => Array.isArray(data?.items),
  now: () => clock,
});

console.log(cartStore.load());                           // { items: [] }
console.log(cartStore.save({ items: [{ id: 1, qty: 2 }] }));   // true
console.log(sessionStorage.getItem("cart:v2"));
// {"v":2,"exp":61000,"data":{"items":[{"id":1,"qty":2}]}}
console.log(cartStore.load());                           // { items: [ { id: 1, qty: 2 } ] }

sessionStorage.setItem("cart:v2", '{"items":[{"id":1');  // corrupt it
console.log(cartStore.load(), sessionStorage.getItem("cart:v2"));   // { items: [] } null

cartStore.save({ items: [{ id: 1, qty: 2 }] });
clock += 60_001;                                         // a little more than 60 seconds later
console.log(cartStore.load());                           // { items: [] }
// Cost: about 30 lines once. Every read is safe, old formats and old data clean themselves up.
```

- The prices are **not** in the cart. The page stores ids and quantities and asks the server for prices, because a user can edit the stored text.
- In the browser, pass `localStorage` as the first argument. In a test, pass a fake with the same three methods.

> **Interactive animation:** `q-storage-cart-persist`

2. After login the API returns a token. A colleague wants to put it in `localStorage` "because it is easy to send with `fetch`". Where do you keep it, and why?

```text
Ada is logged in at https://shop.example. A book review on the page contains a script
that the shop failed to escape (XSS). The script runs in Ada's browser, inside the shop's page.
```

#### 1. Token in `localStorage` **Readable by XSS**

Ask one question: which code can read this value? For Web Storage the answer is every script on the page, yours or not. The injected script reads the token and sends it away. From then on the attacker does not need Ada's browser: the token works from any machine until it expires, and closing the tab does not help.

```javascript
// Browser only. The login code, then what ANY script on the page can do later.
localStorage.setItem("token", "eyJhbGciOi.ada.sig");       // the shop's own code, after login

// The injected script runs with the same rights as the shop's code:
const loot = localStorage.getItem("token");
console.log(loot);                                          // eyJhbGciOi.ada.sig
// One request to the attacker's server carries loot away. The token is now out of your hands.
```

#### 2. Session in a Cookie the Server Sets **HttpOnly cookie**

Let the server answer the login with `Set-Cookie` and the attributes `HttpOnly; Secure; SameSite=Lax`. Your JavaScript never sees the value, and neither does the injected script. `fetch` to your own origin sends the cookie without any code. Name the limits too: the script can still call the API while Ada's page is open, and cookies need protection against requests from other sites, which `SameSite` gives.

```javascript
// Browser only. Output from Chromium. The server answered the login with:
//   Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/
//   Set-Cookie: theme=dark; Path=/
console.log(document.cookie);                 // theme=dark        <- sid is not listed
document.cookie = "sid=stolen";               // a script cannot replace it either
console.log(document.cookie);                 // theme=dark

const res = await fetch("/api/orders");       // the browser attaches sid by itself
console.log(res.status);                      // 200
```

- A cross-origin API needs `fetch(url, { credentials: "include" })` and matching CORS headers ([topic 42](#42-dom-and-fetch-in-depth)).
- Keeping the token only in a JavaScript variable is a middle way: an injected script cannot find it in a store, but a reload logs the user out, and the script can still wrap `fetch`. It does not replace the cookie.

> **Interactive animation:** `q-storage-token-xss`

3. The page of "Dune" shows "3 left". It should change within a second or two when someone buys a copy. Do you poll, use Server-Sent Events, or open a WebSocket?

```text
2,000 shoppers have a book page open. Stock changes about twice a minute.
The page only listens. Buying still goes through a normal POST.
```

#### 1. Poll Every 5 Seconds **Simple, late, wasteful**

Start with the simplest thing and put numbers on it. With polling, the delay is up to one interval and the load does not depend on how much happens. Here it is 24,000 requests a minute to deliver 4,000 changes. Polling is still right when "within a minute" is good enough.

```javascript
// Approach: count what each choice costs for this page.
const shoppers = 2_000;
const changesPerMinute = 2;
const pollEveryMs = 5_000;

const pollRequests = shoppers * (60_000 / pollEveryMs);
const pushMessages = shoppers * changesPerMinute;
console.log(pollRequests, pushMessages);                          // 24000 4000
console.log(`${Math.round(100 - (pushMessages / pollRequests) * 100)}% of the polls find nothing new`);
// 83% of the polls find nothing new
console.log(`worst delay: ${pollEveryMs} ms`);                    // worst delay: 5000 ms
// Cost: no new server parts, but 6 requests for every useful answer and up to 5 s of delay.
```

#### 2. Server-Sent Events **One-way, reconnects alone**

The data flows one way and it is text. That is exactly what SSE is for. One `EventSource` per page, the server writes an event when stock changes, and the browser reconnects and sends `Last-Event-ID` after a drop. Serve it over HTTP/2, or the limit of 6 connections per site will bite users with many tabs.

```javascript
// Browser only
const source = new EventSource("/api/stock/stream?book=1");
source.addEventListener("stock", (event) => {
  const { stock } = JSON.parse(event.data);
  document.querySelector("#stock").textContent = `${stock} left`;   // textContent: safe
});
// When the user leaves the page:
// source.close();
```

#### 3. WebSocket **Only if the page talks back**

A WebSocket can do this too, but you would write by hand what SSE gives you: reconnecting, resuming, and a check of the `Origin` header on the server. Choose it when the page also sends many messages, for example a chat with the bookseller or several people editing one wish list. One request for one action, such as "buy", is still best as a `POST`.

4. The live connection of the shop is a WebSocket. When the server restarts, every client must reconnect. Write the reconnect logic so that 2,000 clients do not all come back in the same second.

```text
Waits should grow: 500 ms, 1 s, 2 s, 4 s, then stay at 8 s.
A close with code 1000 (normal) or 4001 (our code for "not logged in") must not reconnect.
The code must be testable without a network and without real waiting.
```

#### 1. Reconnect at Once **Thundering herd**

The first idea is to open a new socket inside the `close` handler. If the server is down, each client now tries many times a second. When the server comes back, all 2,000 clients hit it in the same moment and can push it over again. This is called a **thundering herd**.

```javascript
// Browser only (a window or a worker). Do not ship this.
function connect() {
  const socket = new WebSocket("wss://shop.example/live");
  socket.onclose = () => connect();           // no wait, no limit, no exit
}
```

#### 2. Exponential Backoff with Jitter and a Cap **Spreads the herd**

Three ideas fix it. **Backoff**: double the wait after each failure. **Cap**: stop doubling at a maximum, here 8 seconds. **Jitter**: pick a random wait between 0 and that value, so that clients that failed together do not return together. Reset the counter after a successful open. Pass the random function, the timer and the socket factory in as arguments: then a test can drive the whole loop with fixed numbers.

```javascript
// Approach: after every failed or dropped connection wait longer, up to a cap,
// and pick a random point inside that wait so that clients do not return together.
function backoffDelay(attempt, { baseMs = 500, capMs = 8000, random = Math.random } = {}) {
  const ceiling = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.round(random() * ceiling);                     // "full jitter": 0 .. ceiling
}

function connectWithRetry({ open, schedule, random, log }) {
  let attempt = 0;
  const connect = () => {
    const socket = open();
    socket.onopen = () => { attempt = 0; log("open"); };     // a good connection resets the wait
    socket.onclose = ({ code }) => {
      if (code === 1000 || code === 4001) return log(`closed ${code}, stop`);
      const wait = backoffDelay(attempt++, { random });
      log(`closed ${code}, retry ${attempt} in ${wait} ms`);
      schedule(connect, wait);
    };
  };
  connect();
}

// The ceilings, with a "random" that always gives 1
console.log([0, 1, 2, 3, 4, 5].map((n) => backoffDelay(n, { random: () => 1 })));
// [ 500, 1000, 2000, 4000, 8000, 8000 ]

// Test driver: a fake socket, a fake timer and fixed random numbers. No network.
const script = ["fail", "fail", "open-then-drop", "fail", "open-then-logout"];
const rolls = [0.5, 0.9, 0.2, 0.7];
const timers = [];
const lines = [];
const fakeOpen = () => {
  const socket = {};
  const what = script.shift();
  queueMicrotask(() => {                                     // events come later, as in a browser
    if (what !== "fail") socket.onopen();
    socket.onclose({ code: what === "open-then-logout" ? 4001 : 1006 });
  });
  return socket;
};
connectWithRetry({
  open: fakeOpen,
  schedule: (fn) => timers.push(fn),
  random: () => rolls.shift(),
  log: (line) => lines.push(line),
});
while (true) {
  await null;                                                // let the fake socket events run
  if (timers.length === 0) break;
  timers.shift()();                                          // "the wait is over"
}
console.log(lines.join("\n"));
// closed 1006, retry 1 in 250 ms
// closed 1006, retry 2 in 900 ms
// open
// closed 1006, retry 1 in 100 ms
// closed 1006, retry 2 in 700 ms
// open
// closed 4001, stop
// Cost: a restart is felt for a few seconds longer, and the server gets its load spread out.
```

- In the browser pass `open: () => new WebSocket(url)`, `schedule: setTimeout` and `random: Math.random`.
- After each `open`, ask for what you missed, for example by sending the id of the last message you saw. A WebSocket has no `Last-Event-ID`.
- `EventSource` reconnects on its own, so this loop is only needed for WebSockets and for streams you read with `fetch`.

> **Interactive animation:** `q-storage-reconnect-backoff`

5. Ada has the shop open in two tabs. She adds "Dune" in tab A and "Emma" in tab B. After a reload the cart holds only "Emma". Why, and how do you keep the tabs in step?

```text
Both tabs loaded the page when the cart was empty.
The code below models one origin: a shared store, and a change event that reaches
every tab except the one that wrote. That is the rule of the browser's storage event.
```

#### 1. Each Tab Keeps Its Own Copy **Last write wins**

Each tab read the cart once, at load time, and since then writes back its own copy. Tab B never learned about "Dune", so its write replaces the stored cart with `["Emma"]`. This is a **lost update**: two read-change-write rounds on the same data, with the second based on an old read.

```javascript
// Approach: read the cart once at start-up, then write the local copy back.
function createOrigin() {
  const data = new Map();
  const tabs = [];
  return {
    openTab(name) {
      const tab = {
        name,
        onchange: null,
        get: (key) => data.get(key) ?? null,
        set(key, newValue) {
          const oldValue = data.get(key) ?? null;
          if (oldValue === newValue) return;                 // same value: no event
          data.set(key, newValue);
          for (const other of tabs) if (other !== tab) other.onchange?.({ key, oldValue, newValue });
        },
      };
      tabs.push(tab);
      return tab;
    },
  };
}

function naiveCart(tab) {
  let items = JSON.parse(tab.get("cart") ?? "[]");           // read once
  return {
    add(title) { items = [...items, title]; tab.set("cart", JSON.stringify(items)); },
    get items() { return items; },
  };
}

const shop = createOrigin();
const tabA = naiveCart(shop.openTab("A"));
const tabB = naiveCart(shop.openTab("B"));
tabA.add("Dune");
tabB.add("Emma");                                            // B still thinks the cart is empty
console.log(tabA.items, tabB.items);                         // [ 'Dune' ] [ 'Emma' ]
console.log(shop.openTab("C").get("cart"));                  // ["Emma"]
// Cost: no extra code, and a book silently disappears from the cart.
```

#### 2. The Store Is the Truth, Tabs Listen **Fresh read, then notify**

Two rules. Before every write, **read the store again** and change that fresh value. And **listen** for changes from other tabs, take the new value over, and draw the cart again. With `localStorage` the browser sends the change for you as a `storage` event. With IndexedDB or data from the server, post a small message on a `BroadcastChannel` after each write and let the other tabs read again.

```javascript
// Approach: read the store again before every write, and take over every change
// that another tab reports.
function createOrigin() {
  const data = new Map();
  const tabs = [];
  return {
    openTab(name) {
      const tab = {
        name,
        onchange: null,
        get: (key) => data.get(key) ?? null,
        set(key, newValue) {
          const oldValue = data.get(key) ?? null;
          if (oldValue === newValue) return;
          data.set(key, newValue);
          for (const other of tabs) if (other !== tab) other.onchange?.({ key, oldValue, newValue });
        },
      };
      tabs.push(tab);
      return tab;
    },
  };
}

function syncedCart(tab, render) {
  const read = () => JSON.parse(tab.get("cart") ?? "[]");
  let items = read();
  tab.onchange = ({ key, newValue }) => {
    if (key !== "cart") return;                              // other keys are not ours
    items = newValue === null ? [] : JSON.parse(newValue);   // null means removed or cleared
    render(tab.name, items);
  };
  return {
    add(title) {
      items = [...read(), title];                            // fresh read, then write
      tab.set("cart", JSON.stringify(items));
      render(tab.name, items);
    },
  };
}

const shop = createOrigin();
const render = (name, items) => console.log(`tab ${name} shows`, items);
const tabA = syncedCart(shop.openTab("A"), render);
const tabB = syncedCart(shop.openTab("B"), render);
tabA.add("Dune");
// tab B shows [ 'Dune' ]
// tab A shows [ 'Dune' ]
tabB.add("Emma");
// tab A shows [ 'Dune', 'Emma' ]
// tab B shows [ 'Dune', 'Emma' ]
// Cost: one extra read per write. Both tabs show the same cart without a reload.
```

```javascript
// Browser only. The same two rules with the real APIs.
window.addEventListener("storage", (event) => {
  if (event.storageArea === localStorage && event.key === "cart:v2") renderCart(cartStore.load());
});

// For data that is not in localStorage: say "changed", and let the others read again
const channel = new BroadcastChannel("cart");
channel.onmessage = (event) => { if (event.data.type === "cart-changed") reloadCartFromDb(); };
// after every write in this tab:
channel.postMessage({ type: "cart-changed" });
```

- A fresh read just before the write makes the gap small, not zero: `localStorage` has no lock. When two tabs must never write at once, do the write inside an IndexedDB transaction, or take a lock with the Web Locks API (`navigator.locks.request`).
- For a cart that matters, the server holds the real cart, and the tabs only cache it.

> **Interactive animation:** `q-storage-tab-sync`

<a id="44-nodejs-essentials"></a>

## 44. Node.js Essentials

### Theory

- **Built-in modules** `node:fs/promises`, `node:path`, `node:http`, `node:events` <!-- great -->
- **Waiting** libuv: an event loop plus a pool of 4 threads for files, crypto, zlib and DNS lookups <!-- great -->
- **Streams** Handle a file of many gigabytes in small pieces with `pipeline()` <!-- great -->
- **Web standards** Built-in `fetch`, `URL`, `AbortController`, Web Crypto <!-- good -->

Node.js is V8 plus **libuv**, a C library that does the waiting. Your JavaScript runs on one thread. When you read a file or open a socket, libuv takes the job and your code goes on.

1. **Network** work goes to the operating system, which reports back when data arrives. No extra thread is needed.
2. **Files, `dns.lookup()`, and the async `crypto` and `zlib` functions** go to a **thread pool**. It has 4 threads by default. The environment variable `UV_THREADPOOL_SIZE` changes that.
3. **When a job is done,** libuv puts your callback in a queue, or your `await` continues.

Three habits follow. Import built-in modules with the **`node:`** prefix (`import fs from "node:fs/promises"`), so the name can never be confused with a package from npm. Use **streams** and `pipeline()` for large files and large HTTP bodies. And never call a `*Sync` function such as `fs.readFileSync` inside a request handler.

> **Key idea**
>
> There is one JavaScript thread for all users. While your code runs, nobody else is served. Hand the waiting to libuv and keep each piece of your own work short.

> **Analogy** 🎬
>
> **Picture it — a garden hose vs filling a swimming pool first**
>
> `fs.readFile("big.log")` reads the whole file into memory before your code sees the first byte. A file larger than the free memory makes that fail. `pipeline(createReadStream(...), transform, createWriteStream(...))` is a hose: the file flows through in chunks of 64 KB, and the reader pauses whenever the writer falls behind. That pause is called **backpressure**.

> **Diagram:** `node-one-thread-libuv-pool` — One JavaScript thread, and libuv hands the waiting to the OS or a pool. Your JavaScript → libuv → network sockets go to the operating system; `fs`, `crypto`, `zlib` and `dns.lookup` go to the 4-thread pool → done → callback or `await` resumes.

```javascript
import { EventEmitter } from "node:events";

const bus = new EventEmitter();
bus.on("order", (id) => console.log("received:", id));
bus.emit("order", "ORD-42");
// received: ORD-42
```

#### Built-in tools that replace common packages

Many jobs once needed a package from npm. Node.js 26 does them itself. Each package you do not install is one less thing to update and to check for security problems. Try the built-in tool first.

1. **Restart on save:** `node --watch app.js` starts the app again when the file, or a file it imports, changes. Stable.
2. **Load a `.env` file:** `node --env-file=.env app.js`, or `process.loadEnvFile()` inside the code. Stable. A variable that is already set in the environment wins over the file.
3. **Run a script from `package.json`:** `node --run test`. It does not run `pre` and `post` scripts as `npm run` does.
4. **Read command-line options:** `util.parseArgs()`. Stable.
5. **Colour terminal text:** `util.styleText("green", "in stock")`. Stable.
6. **HTTP requests and WebSockets:** global `fetch` and `WebSocket`, the same APIs as in the browser. Stable.
7. **A SQL database in one file:** `node:sqlite`. It is a release candidate in Node.js 26, so small details can still change.
8. **Limit what a script may touch:** `node --permission app.js` refuses file, network and child-process access that you did not allow with flags such as `--allow-fs-read`. Stable.

> **Diagram:** `node-builtin-tools-jobs` — Eight everyday jobs that Node.js 26 does without a package. restart on save → `node --watch`; read `.env` → `--env-file`; run a script → `node --run`; parse options → `util.parseArgs`; colour text → `util.styleText`; requests → `fetch`, `WebSocket`; SQL → `node:sqlite` (release candidate); limit access → `--permission`.

The command-line tools, with the real output of a small `server.js` and this `.env` file:

```bash
cat .env
# PORT=8080
# SHOP_NAME="Book Corner"

node --env-file=.env server.js       # server.js prints the two values
# Book Corner on port 8080

PORT=9 node --env-file=.env server.js    # the real environment wins
# Book Corner on port 9

node --run start                     # "start": "node --env-file=.env server.js"
# Book Corner on port 8080

node --env-file=.env --watch server.js
# Book Corner on port 8080
# Completed running 'server.js'. Waiting for file changes before restarting...

node --permission -e 'require("node:fs").readFileSync("/etc/hostname")'
# Error: Access to this API has been restricted. Use --allow-fs-read to manage permissions.
```

`parseArgs` turns the words after the file name into an object, and throws for an option it does not know. `styleText` wraps text in the colour codes of the terminal:

```javascript
import { parseArgs, styleText } from "node:util";

// In a real tool, leave `args` out: parseArgs then reads process.argv
const { values, positionals } = parseArgs({
  args: ["--port", "8080", "-v", "books.json"],
  options: {
    port: { type: "string", default: "3000" },
    verbose: { type: "boolean", short: "v" },
  },
  allowPositionals: true,
});
console.log(values.port, values.verbose, positionals);   // 8080 true [ 'books.json' ]

// styleText adds the colour codes of the terminal. JSON.stringify makes them visible here.
const label = styleText("green", "in stock", { validateStream: false });
console.log(JSON.stringify(label));                      // "\u001b[32min stock\u001b[39m"
console.log(typeof fetch, typeof WebSocket);             // function function
```

`node:sqlite` gives you a real SQL database with no server to install. Its calls are synchronous, so keep the queries short inside a request handler:

```javascript
import { Database } from "node:sqlite";

const db = new Database(":memory:");          // a file path keeps the data on disk
db.exec("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price INTEGER, stock INTEGER) STRICT");

const insert = db.prepare("INSERT INTO books (title, price, stock) VALUES (?, ?, ?)");
insert.run("Dune", 12, 3);
insert.run("Emma", 8, 0);

// The ? keeps user text out of the SQL, so it cannot change the query
const inStock = db.prepare("SELECT title, price FROM books WHERE stock > ?").all(0);
console.log(inStock.length, inStock[0].title, inStock[0].price);   // 1 Dune 12
db.close();
```

> **Warning**
>
> `--env-file` throws an error when the file is missing. On a server that gets its settings from the real environment, use `--env-file-if-exists=.env`.

#### When to Use It & How to Approach Problems with It

1. **File larger than memory?** Stream it and join the steps with `pipeline()`.
2. **Inside a request handler,** never call `*Sync` functions. They stall every other user.
3. **Settings and secrets:** read them from environment variables at start-up, never from the code.
4. **Deploying a server?** Handle `SIGTERM`: finish open requests, then exit, with a timeout as a backstop.

- **Best practice — Use `pipeline()` from `node:stream/promises`, not `.pipe()`** When one step fails, `pipeline()` passes the error on and closes every stream in the chain. With `.pipe()` the other streams stay open, and the open files leak.
- **Anti-pattern — Blocking the event loop with `fs.readFileSync` or `JSON.parse` on a huge body** One synchronous call of 200 ms makes *every* user of that process wait 200 ms.

> **Interview**
>
> Which runs first, `process.nextTick()` or a promise callback? In a CommonJS file and inside callbacks, `nextTick` runs first: Node.js empties the next-tick queue, then the microtask queue. In an ES module the order can turn round. On Node.js 26.15.1, after a top-level `await`, the promise callback runs first. Do not write code that depends on this order. The Node.js docs mark `process.nextTick()` as legacy and tell you to use `queueMicrotask()`, which also works in browsers.

#### Which Node.js version should you use?

For production, use a release line in **LTS** (long-term support). The official release schedule shows this state on 31 December 2026:

1. **Node.js 26 "Lithium" is the Active LTS line**, since 28 October 2026. It still gets new features and all fixes. On 20 October 2027 it moves to maintenance, and it ends on 30 April 2029. Start new projects here. This course is tested on 26.15.1.
2. **Node.js 24 "Krypton" is in maintenance** since 20 October 2026. It gets critical fixes and security updates until 30 April 2028.
3. **Node.js 22 "Jod" is in maintenance** and ends on 30 April 2027. Plan the upgrade now.
4. **No line is "Current" today.** Current means the newest line in its first six months, before it becomes LTS. Node.js 25 ended on 1 June 2026. Node.js 27 is in the new **Alpha** phase since 28 October 2026 and is not for production. It is planned to become Current on 22 April 2027 and LTS on 20 October 2027.
5. **Node.js 20 and older are past their end of life** (Node.js 20 on 30 April 2026). They get no security fixes.

The rules change with Node.js 27. Up to version 26, a new major version came every six months, and only the even ones became LTS. From 27 on there is one major version a year: six months of alpha from October, six months as Current from April, then 30 months of LTS. Every line becomes LTS, and the maintenance phase is gone. The schedule says that dates can change.

> **Diagram:** `node-release-lines-2026` — On 31 December 2026, Node.js 26 is Active LTS, 24 and 22 are in maintenance, 27 is alpha. Bars on a time axis: 22 maintenance until April 2027; 24 maintenance until April 2028; 26 Active LTS until October 2027, then maintenance until April 2029; 27 alpha → Current April 2027 → LTS October 2027 until April 2030.

#### Streams in practice

A stream passes a large file through memory in small pieces, called **chunks**. When the writer is slower than the reader, `pipeline` pauses the reader. That is **backpressure**.

> **Warning**
>
> A chunk ends wherever the buffer is full: in the middle of a line, or in the middle of a character that takes several bytes. Never split or decode chunks by hand. Pass an encoding such as `"utf8"` to the stream and use `readline` for lines.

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

"Larger than memory" means you must stream. `readline` gives you one line at a time from a stream. Track only one number, the count, so memory use does not grow with the file. Do not split the chunks yourself, because a chunk can end in the middle of a line. The test below cuts the word `ERROR` across two chunks on purpose.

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

When the platform (Docker, Kubernetes, a process manager) wants to stop your process, it sends the signal `SIGTERM`. Work in this order: stop accepting new connections, finish the open requests, close the database, and then exit. `server.close()` does the first two: it also closes connections that are idle. Set a time limit in case a request hangs.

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

> **Interactive animation:** `q-41-graceful-shutdown`

3. Where should secrets and settings live in a Node.js app?

#### 1. Environment Variables at Start-Up **Never in the code**

Keep them in environment variables, never in the code. Everyone who can read the repository can read a password in the code. On your own machine, Node.js can load the variables from a file with `node --env-file=.env app.js`. Check all required values once at start-up, so a missing one stops the app at once with a clear message instead of failing later.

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

> **Interactive animation:** `q-41-read-config`

<a id="45-tooling-testing-debugging"></a>

## 45. Tooling, Testing & Debugging

### Theory

- **Built-in test runner** `node --test` with `node:assert/strict`, nothing to install <!-- great -->
- **Common tools** Vite (dev server and bundler), Vitest (tests), ESLint, Prettier, TypeScript <!-- great -->
- **Lockfiles** Always commit `package-lock.json` or `pnpm-lock.yaml` <!-- great -->
- **Debugging** `debugger;` statement, DevTools breakpoints, `node --inspect` <!-- good -->

A JavaScript project needs a few tools around the code. Each one has one job:

1. **A package manager** (npm or pnpm) installs the packages you depend on. Its **lockfile** records the exact version of every package. Commit it, so every machine installs the same code.
2. **TypeScript** adds types that are checked before the code runs. The types are removed again, and plain JavaScript is what runs.
3. **A bundler** (Vite, esbuild) joins your modules into a few files for the browser.
4. **A linter and a formatter** (ESLint, Prettier) find likely bugs and keep the layout of the code the same everywhere.
5. **A test runner** runs your tests. Node.js has one built in: `node:test` with the checks of `node:assert/strict`. **Vitest** is a popular one for projects that use Vite.

> **Key idea**
>
> A good test is fast and gives the same result on every run. So it never waits for real time and never calls a real server.

```javascript
// Zero-dependency unit test with Node's built-in node:test and node:assert/strict
import assert from "node:assert/strict";

const add = (a, b) => a + b;
assert.equal(add(2, 3), 5);
console.log("assert passed");   // assert passed
```

```bash
# Run every test file: *.test.js, *-test.js, test-*.js, and all files in a test/ folder
node --test

# Attach Chrome DevTools debugger to any Node.js script
node --inspect-brk app.js
```

#### Source maps: debugging the code you wrote

The file that runs in production is often not the file you wrote. A bundler joins files and shortens names, and a compiler turns TypeScript or JSX into plain JavaScript. An error then points into the built file, for example `cart.min.js:1:32`: line 1, column 32 of one very long line. A **source map** is a second file that says which position in the built file came from which position in your own file.

1. **The map is a JSON file**, usually named like the built file plus `.map`: `cart.min.js.map`.
2. **`sources`** lists the original files, here `["cart.js"]`.
3. **`mappings`** is the position table, packed into one long string of letters.
4. **`names`** lists the original names that were shortened, here `book`, which became `n`.
5. **`sourcesContent`** is optional and holds the full text of the original files.
6. **The built file points to its map** with a comment on its last line: `//# sourceMappingURL=cart.min.js.map`.

> **Diagram:** `tools-source-map-lookup` — A source map turns a position in the built file back into your own line. `cart.js` → bundler → `cart.min.js` and `cart.min.js.map` → error at `cart.min.js:1:32` → look up in `mappings` → `cart.js:3:15`.

Node.js can read a map for you. The class `SourceMap` from `node:module` (marked experimental in the Node.js 26 documentation) answers the question directly:

```javascript
import { SourceMap } from "node:module";

// cart.min.js.map, as the bundler wrote it (the long "mappings" text is the position table)
const map = new SourceMap({
  version: 3,
  sources: ["cart.js"],
  names: ["book"],
  mappings: "AACA,SAAS,UAAUA,EAAM,CACvB,OAAOA,EAAK,MAAQA,EAAK,GAC3B,CAEA,MAAM,MAAQ,CAAC,CAAE,MAAO,OAAQ,MAAO,GAAI,IAAK,CAAE,EAAG,IAAI,EACzD,QAAQ,IAAI,MAAM,IAAI,SAAS,CAAC",
});

// The error says cart.min.js:1:32. Ask the map where that is in the file you wrote.
const { fileName, lineNumber, columnNumber } = map.findOrigin(1, 32);
console.log(`${fileName}:${lineNumber}:${columnNumber}`);   // cart.js:3:15
```

You rarely call it yourself. Start Node.js with `--enable-source-maps`, and every stack trace shows your own files:

```bash
node cart.min.js
# TypeError: Cannot read properties of null (reading 'price')
#     at lineTotal (/app/cart.min.js:1:32)

node --enable-source-maps cart.min.js
# TypeError: Cannot read properties of null (reading 'price')
#     at lineTotal (/app/cart.js:3:15)
```

- The flag makes reading `error.stack` slower, because Node.js must look up each position. That matters only in code that reads stacks very often.
- Running a `.ts` file directly with Node.js needs no map. Node.js replaces the types with spaces, so every line and column stays where it was.
- A map with `sourcesContent` contains your original code. Publish it only if everyone may read that code.

#### Why this course has no decorators

A **decorator** is a function that you attach to a class or a class member with `@name`, to change or record it when the class is defined. You will see decorators in TypeScript and framework code. They are not part of ECMAScript 2026. The TC39 proposal is not finished: at the end of 2026 the proposals list shows it at Stage 2.7, after some years at Stage 3. Node.js does not run the syntax, not even in a `.ts` file, so you need a compiler for it. Node.js 26.15.1 rejects it:

```javascript
// `new Function` compiles the text, so the syntax error can be caught and shown
try { new Function("@logged class Cart {}"); }
catch (err) { console.log(err.name); }   // SyntaxError
```

#### When to Use It & How to Approach Problems with It

1. **No tests yet?** Start where a bug costs the most. When you find a bug, write its test before the fix.
2. **Testing timers or network calls?** Use fake timers and a mocked `fetch`, so tests are fast and repeatable.
3. **A bug you cannot explain?** Set a breakpoint with `debugger` or `node --inspect` instead of adding more logs.
4. **Installing in CI?** Commit the lockfile and use `npm ci`.

- **Best practice — Replace network calls and timers in unit tests** A **mock** is a stand-in that you control and that records how it was called. Use a mocked `fetch` and fake timers, so no test calls a real API or waits real seconds.
- **Anti-pattern — Only `console.log` for bugs in async code or memory** The debugger shows more: a breakpoint with a condition stops only in the case you care about, the call stack includes the `await` that led here, and heap snapshots show what holds memory ([topic 41](#41-memory-and-gc)).

> **Interview**
>
> What is the difference between `dependencies`, `devDependencies` and `peerDependencies` in `package.json`? The app needs `dependencies` when it runs in production. It needs `devDependencies` (linter, test runner, TypeScript, Vite) only to develop and build. A plugin lists its host, such as React, in `peerDependencies`: the app that uses the plugin must provide it, so only one copy exists.

#### A real test file

`describe` groups tests and `it` is one test. `mock.fn` wraps a function and counts its calls. The test passes a fake `fetchCart` in, so no network is needed.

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

Node.js runs a `.ts` file directly: `node app.ts`. This is called **type stripping**. It is on by default since Node.js 22.18 and stable in Node.js 26. Node.js replaces every type with spaces and runs what is left. Three limits apply:

1. **Only syntax that can be erased works.** `enum` and a `namespace` with code in it need new JavaScript to be generated, so they throw an error. Node.js 26 removed the old flag `--experimental-transform-types` that allowed them.
2. **`tsconfig.json` is ignored.** Path aliases from it do not work.
3. **Imports need the file extension:** `import "./price.ts"`.

> **Diagram:** `ts-strip-types` — Node.js erases the types and runs the rest; it never checks them. `const price: number = "12"` → types replaced by spaces → `const price = "12"` runs without an error → only `tsc --noEmit` reports the wrong type.

> **Warning**
>
> Node.js does not check the types. `const price: number = "12"` runs without a complaint. Keep `tsc --noEmit` in your CI, so a type error still stops the build.

#### What the version signs mean in `package.json`

A version has three numbers: major, minor and patch. In `1.4.2`, a new major number means breaking changes, a new minor number means new features, and a new patch number means bug fixes.

1. `^1.4.2` allows `1.4.2` up to, but not including, `2.0.0`. `npm install` writes this sign by default.
2. `~1.4.2` allows only bug fixes: `1.4.2` up to, but not including, `1.5.0`.
3. `^0.4.2` is stricter: below version 1, the caret stays inside `0.4.x`, because a `0.x` package may break things in any minor version.
4. `npm ci` installs exactly what the lockfile says and never changes it. If the lockfile and `package.json` disagree, it stops with an error. Use it in CI and in Docker builds.

> **Diagram:** `semver-range-signs` — ^ and ~ decide which newer versions npm may install. `^1.4.2` allows `1.4.9` and `1.9.0`, not `2.0.0`; `~1.4.2` allows `1.4.9`, not `1.5.0`; `^0.4.2` allows `0.4.9`, not `0.5.0`.

### Questions

1. Test a `debounce` function without waiting for real time.

#### 1. Use Fake Timers **Fast and repeatable**

A test that really waits one second is slow, and it can fail on a busy machine. Replace the timers with fake ones and move the clock forward yourself with `tick(ms)`. Picture a clock that only you can turn. Test the edges: 1 ms before the wait ends nothing may have run, and a second call must start the wait again.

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

You cannot test everything at once, so rank the code by two questions: what does a bug here cost, and how easy is the code to call? Start where both answers are good: price calculations, permissions, parsing. Add one or two **end-to-end tests**, which drive the whole app like a user, for the main path such as "sign in and buy". From then on, write a test for every bug **before** you fix it. Watch out for tests that only repeat the code line by line: they make the project slower to change and no safer.

3. `getStock(id)` calls `fetch` and returns the stock of a book. Test it without a network, including a 404 answer and a network failure.

#### 1. Mock fetch With mock.method **Three paths, no network**

A **mock** is a stand-in function that returns what you tell it to and records how it was called. `mock.method(globalThis, "fetch", fn)` puts one in place of the real `fetch`. List the paths first: a good answer, a bad status and a rejected `fetch`. `mockImplementationOnce` changes the answer for the next call only. Always call `restore()` at the end, or the next test gets your fake.

```javascript
// Approach: replace globalThis.fetch with a mock, test three paths, then restore it.
import assert from "node:assert/strict";
import { mock } from "node:test";

async function getStock(id) {
  const res = await fetch(`https://shop.example.com/books/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()).stock;
}

// Path 1: the server answers 200 with a book
const fake = mock.method(globalThis, "fetch", async () => Response.json({ id: 1, title: "Dune", stock: 3 }));
assert.equal(await getStock(1), 3);
assert.equal(fake.mock.callCount(), 1);
assert.equal(fake.mock.calls[0].arguments[0], "https://shop.example.com/books/1");
console.log("ok: returns the stock");               // ok: returns the stock

// Path 2: the server answers 404. fetch resolves, so the code must throw itself
fake.mock.mockImplementationOnce(async () => new Response("", { status: 404 }));
await assert.rejects(getStock(9), { message: "HTTP 404" });
console.log("ok: 404 becomes an error");            // ok: 404 becomes an error

// Path 3: no network. fetch itself rejects
fake.mock.mockImplementationOnce(async () => { throw new TypeError("fetch failed"); });
await assert.rejects(getStock(1), TypeError);
console.log("ok: network error is passed on");      // ok: network error is passed on

console.log(fake.mock.callCount());                 // 3
fake.mock.restore();                                // the real fetch is back
console.log(fetch === fake);                        // false
// Cost: no network, so the test runs in milliseconds. It cannot prove the real server's format.
```

- Inside `test("...", (t) => { ... })`, use `t.mock.method(...)`. The test runner then restores every mock when that test ends.
- The other way is to pass `fetch` in as a parameter, as `getBooks` does in [topic 48](#48-case-study). Then nothing global is replaced.
- `assert.rejects` must be awaited. Without `await`, the script goes on before the check has run.

> **Interactive animation:** `q-42-mock-fetch`

<a id="46-security"></a>

## 46. Security — XSS, Prototype Pollution, eval & the Supply Chain

### Theory

- **Text from a user** element.textContent = text (never parsed as HTML) <!-- great -->
- **Dictionary with user keys** Map or Object.create(null) <!-- great -->
- **Text to data** JSON.parse, never eval or new Function <!-- good -->
- **Most common hole** innerHTML with untrusted text (XSS) <!-- bad -->

Security bugs in JavaScript code have one shape. Text that someone else controls reaches a place where the program treats it as **code** or as **structure**. A search query becomes HTML. A JSON key becomes a path into `Object.prototype`. A string becomes a program inside `eval`. A short input makes a regular expression run for minutes. This topic covers what JavaScript code itself does wrong and how to write it safely. The network side (HTTPS, cookies, CORS, CSRF) is in the [Web Security course](../../web-security/web-security-course.html).

Three principles explain every defence in this topic:

1. **All input is untrusted until checked.** Untrusted means: someone else chose the value. The URL, a form field, a JSON body, a file, a message from another window and the data of an npm package are all untrusted.
2. **Keep data and code apart.** Data may be shown, stored and compared. It must never be parsed as HTML, run as JavaScript or used as a property path without a check.
3. **Least privilege.** Give every part only what it needs. A page needs no `eval`. A report script needs no network. A dependency needs no install script. Then one mistake does less damage.

Words used below, in one line each:

1. **Source**: a place where untrusted data enters your code, such as `location.search`.
2. **Sink**: a function or property that does something powerful with its input, such as `innerHTML` or `eval`.
3. **Payload**: the text an attacker sends, written so that a sink misreads it.
4. **XSS (cross-site scripting)**: an attacker's script runs inside your page, with the rights of your user.

#### DOM XSS — Sources and Sinks

XSS happens in the browser when data flows from a source to a dangerous sink and nobody makes it safe on the way. Find the sinks first: there are few of them.

1. **Sources**: `location.search`, `location.hash`, `document.referrer`, form values, `localStorage`, a `message` event, and every server response that contains user text (a book review, a display name).
2. **HTML sinks** parse their input as markup: `innerHTML`, `outerHTML`, `insertAdjacentHTML()`, `document.write()`.
3. **JavaScript sinks** run their input as code: `eval()`, `new Function()`, a string given to `setTimeout`, the text of a `<script>` element, an `onclick="..."` attribute.
4. **URL sinks** load or run what the URL says: `a.href`, `iframe.src`, `script.src`, `location.href`. A URL that starts with `javascript:` runs code when it is followed.
5. **Safe sinks** treat the input as plain text: `textContent`, `insertAdjacentText()`, `createTextNode()`, `input.value`, and `setAttribute()` with a fixed, harmless attribute name such as `title`.

`innerHTML` does not run an inserted `<script>` element. That does not make it safe. The payload below needs no `<script>`: the image fails to load, and the `onerror` attribute runs.

```text
Source:  /search?q=<img src=x onerror="alert(1)">
Sink 1:  results.innerHTML   = "Results for " + query   → an <img> element is built, onerror runs
Sink 2:  results.textContent = "Results for " + query   → the page shows the 30 characters as text
```

> **Diagram:** `sec-xss-source-to-sink` — The Same Query Is Code in innerHTML and Text in textContent. `?q=<img src=x onerror="alert(1)">` → `query` → `innerHTML` builds an `<img>` and runs `onerror`; the same `query` → `textContent` shows the characters.

`textContent` is the default answer. [Topic 14](#14-dom-and-events-basics) uses it for every list item, and the case study in [topic 48](#48-case-study) builds its result list with it. Two limits are worth knowing. Do not set `textContent` (or `innerText`) of a `<script>` or `<style>` element from untrusted data: there the text is code. And `document.createElement(name)` is safe only when `name` is a constant or comes from your own allow-list.

#### Escaping, URL Checks and Sanitising

Sometimes you must build an HTML string: on the server, in an email, or in a template. Then choose one of three tools, by what the untrusted value is.

1. **The value is text → escape it.** Escaping replaces the five characters that can end a text or attribute context: `&`, `<`, `>`, `"` and `'`. The browser then shows them and never reads them as markup.
2. **The value is a URL → check its scheme.** Escaping does not help: `javascript:alert(1)` contains none of the five characters. Parse the value with `new URL()` and allow only `https:` and `http:`.
3. **The value is HTML that must stay HTML** (a review written in a rich-text editor) **→ sanitise it.** A sanitiser parses the HTML and removes everything that can run script. Use a maintained one, such as the DOMPurify library or the browser's `setHTML()` (next subsection). Never write your own with regular expressions.

Escaping is only correct between tags and inside a **quoted** attribute value. It does not make a value safe inside a `<script>` block, inside an event handler attribute, inside `<style>`, or as an attribute name. Keep untrusted data out of those places.

```javascript
// The five characters that can end a text or attribute context in HTML
const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);

const query = '<img src=x onerror="alert(1)">';
console.log(`<p>Results for ${query}</p>`);
// <p>Results for <img src=x onerror="alert(1)"></p>
console.log(`<p>Results for ${escapeHtml(query)}</p>`);
// <p>Results for &lt;img src=x onerror=&quot;alert(1)&quot;&gt;</p>
console.log(escapeHtml("Tom & Jerry's"));   // Tom &amp; Jerry&#x27;s
```

A URL check must parse the URL, not search the string. The URL parser removes tabs and line breaks and ignores upper case, so `java\tscript:` is still `javascript:`. A test such as `input.startsWith("javascript:")` misses it.

```javascript
// Allow only http: and https: links. Everything else becomes "#".
function safeLink(input, base = "https://bookshop.example/") {
  let url;
  try { url = new URL(input, base); } catch { return "#"; }
  return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
}

console.log(safeLink("/books/1"));                    // https://bookshop.example/books/1
console.log(safeLink("https://example.org/dune"));    // https://example.org/dune
console.log(safeLink("javascript:alert(1)"));         // #
console.log(safeLink(" JaVaScRiPt:alert(1)"));        // #
console.log(new URL("java\tscript:alert(1)").protocol);   // javascript:
console.log(safeLink("data:text/html,<b>hi</b>"));    // #
```

> **Warning**
>
> A framework escapes text for you, but it has a door marked dangerous: `dangerouslySetInnerHTML` in React, `v-html` in Vue, `[innerHTML]` in Angular. Each one is `innerHTML` again. Search your code for these names and for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` and `new Function`. That short list is your review list.

#### Trusted Types, Content Security Policy and `setHTML()`

Three browser features back up your own care. None of them replaces `textContent` and escaping.

1. **Content Security Policy (CSP)** is an HTTP response header that tells the browser which scripts may run. A strict policy allows only scripts that carry a random value (a nonce) chosen by the server for that response. A policy with `script-src` or `default-src` also stops inline event handlers such as `onerror="..."` and stops `eval()`, unless you add `'unsafe-inline'` or `'unsafe-eval'`. So an injected payload is parsed but does not run. Treat it as a second layer: OWASP warns against relying on CSP alone.
2. **Trusted Types** turns the dangerous sinks into type-checked ones. With the CSP directive `require-trusted-types-for 'script'`, `el.innerHTML = someString` throws a `TypeError`. The sink accepts only a `TrustedHTML` object, and only a policy that you write with `trustedTypes.createPolicy()` can make one. The policy is the one place where you sanitise. Trusted Types does not sanitise by itself. In the browser data that MDN publishes, it ships in Chrome and Edge since version 83, in Safari since 26 and in Firefox since 148.
3. **The HTML Sanitizer API** gives the browser its own sanitiser. `element.setHTML(text)` parses the text, removes `<script>`, event handler attributes and other unsafe parts, and inserts the rest. MDN recommends it, where supported, as a drop-in replacement for `innerHTML`. At the time of writing it ships in Chrome and Edge 146 and Firefox 148, and **not in Safari**. So feature-test it and keep a fallback.

```javascript
// Browser only. Show a review that may contain <b> or <i>, but never script.
const reviewBox = document.querySelector("#review");
const review = 'Loved <b>Dune</b>! <img src=x onerror="alert(1)">';

if (typeof reviewBox.setHTML === "function") {
  reviewBox.setHTML(review);          // <b> stays, the onerror attribute is removed
} else {
  reviewBox.textContent = review;     // fallback: show everything as plain text
}
```

`setHTMLUnsafe()` is a different method. It does not remove unsafe parts unless you pass a sanitiser, so it is a sink like `innerHTML`. The Web Security course has a full topic on each of these: Content Security Policy, and Trusted Types with the Sanitizer API.

#### Prototype Pollution — One Write Changes Every Object

[Topic 23](#23-prototypes-and-chain) showed that a property read climbs the prototype chain. Almost every object ends at the same shared object, `Object.prototype`. **Prototype pollution** means an attacker gets your code to add a property to that shared object. From then on every object in the program seems to have it.

The attacker needs code that writes `target[key1][key2] = value` with keys from input. Two key paths lead to `Object.prototype`:

1. `target["__proto__"]`: `__proto__` is an accessor property that returns the prototype.
2. `target["constructor"]["prototype"]`: `constructor` is inherited, and for a plain object it is `Object`.

Recursive merge functions, "set a value by path" helpers and query-string parsers that accept `?a[b][c]=1` all contain this code shape. The helper below is harmless with `theme.mode` and dangerous with `__proto__.isAdmin`.

```javascript
// A "set by path" helper, as many configuration and query-string libraries have
function setPath(target, path, value) {
  const keys = path.split(".");
  let node = target;
  for (const key of keys.slice(0, -1)) {
    node[key] ??= {};
    node = node[key];
  }
  node[keys.at(-1)] = value;
}

const settings = {};
setPath(settings, "theme.mode", "dark");
console.log(settings);                       // { theme: { mode: 'dark' } }

// The path comes from a request. The walk leaves settings and lands on Object.prototype.
setPath(settings, "__proto__.isAdmin", true);
const lin = { name: "Lin" };
console.log(Object.keys(lin), lin.isAdmin);  // [ 'name' ] true
console.log(Object.hasOwn(lin, "isAdmin"));  // false
delete Object.prototype.isAdmin;             // clean up the demonstration

// The second path needs no __proto__ at all
setPath(settings, "constructor.prototype.isAdmin", true);
console.log(lin.isAdmin);                    // true
delete Object.prototype.isAdmin;
console.log(lin.isAdmin);                    // undefined
```

> **Diagram:** `sec-pollution-reach` — One Write to Object.prototype Shows Up in Every Plain Object. `setPath(settings, "__proto__.isAdmin", true)` → `Object.prototype.isAdmin = true` → `lin.isAdmin`, `cart.isAdmin` and `{}.isAdmin` all read `true`; a `Map` and an `Object.create(null)` dictionary do not.

> **Interactive animation:** `security-proto-pollution`

What can go wrong after the write? Any code that reads an **optional** property and finds nothing of its own now finds the attacker's value: `if (user.isAdmin)`, `options.shell`, `config.templatePath`. The first result is often a crash, because a library meets a value it did not expect. The worst result is a changed decision or a changed command.

**What `JSON.parse` does.** In JSON, `__proto__` is an ordinary key. `JSON.parse` creates an **own** property with that name and does not touch the prototype. The parsed object is harmless. The danger starts when a later step copies that key with a plain assignment.

```javascript
const body = '{"theme":"dark","__proto__":{"isAdmin":true}}';
const parsed = JSON.parse(body);
console.log(Object.keys(parsed));                               // [ 'theme', '__proto__' ]
console.log(Object.getPrototypeOf(parsed) === Object.prototype); // true
console.log(parsed.isAdmin);                                    // undefined

// An object literal is different: there __proto__: sets the prototype
const literal = { theme: "dark", __proto__: { isAdmin: true } };
console.log(Object.keys(literal), literal.isAdmin);             // [ 'theme' ] true

// Spread defines own properties. Object.assign assigns, so the __proto__ setter runs.
const spread = { ...parsed };
console.log(Object.keys(spread), spread.isAdmin);               // [ 'theme', '__proto__' ] undefined
const assigned = Object.assign({}, parsed);
console.log(Object.keys(assigned), assigned.isAdmin);           // [ 'theme' ] true
console.log({}.isAdmin);                                        // undefined
```

`Object.assign` changed the prototype of **one** object (`assigned`), not of all objects: the last line still prints `undefined`. That is a smaller bug, but still a bug: `assigned.isAdmin` is `true`.

**Defences**, from the strongest to the last safety net:

1. **Validate the shape of the input.** Accept only the keys you know (an allow-list). Unknown keys are dropped or the request is rejected.
2. **Use a `Map` for a dictionary with user keys** ([topic 27](#27-map-set-weak-collections)). A `Map` key is data, never a property.
3. **Or use an object without a prototype**: `Object.create(null)` or the literal `{ __proto__: null }`. There is no chain to climb and no `constructor` to reach.
4. **In a merge or path helper, skip the keys `__proto__`, `constructor` and `prototype`**, and walk only into properties the target owns (`Object.hasOwn`).
5. **Read with `Object.hasOwn(obj, key)`** when the key comes from input, so an inherited or polluted property does not count.
6. **Freeze the shared prototype** with `Object.freeze(Object.prototype)` at start-up. A later write fails. In strict mode it throws. Test first: a library that adds to built-in prototypes breaks.
7. **In Node.js, start with `--disable-proto=delete`** (or `=throw`). The flag removes the `__proto__` accessor, or makes it throw `ERR_PROTO_ACCESS`. The `constructor.prototype` path still works, so this is one layer, not the fix.

```javascript
const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);

// 1. A dictionary with no prototype: there is nothing to climb to
const stockByTitle = Object.create(null);
stockByTitle["Dune"] = 3;
console.log(stockByTitle["__proto__"], "toString" in stockByTitle);   // undefined false

// 2. A Map: keys are data, never properties
const cart = new Map([["__proto__", 1], ["Dune", 2]]);
console.log(cart.get("__proto__"), cart.size, {}.Dune);               // 1 2 undefined

// 3. An own-property check instead of a plain read
const prices = { Dune: 12, Emma: 9 };
console.log(prices["constructor"] === Object, Object.hasOwn(prices, "constructor"));   // true false
console.log(Object.hasOwn(prices, "Dune"), BLOCKED.has("__proto__"));                  // true true

// 4. Freeze the shared prototype. A module is strict code, so the write throws.
Object.freeze(Object.prototype);
try {
  ({}).__proto__.isAdmin = true;
} catch (err) {
  console.log(err.constructor.name + ":", err.message);
  // TypeError: Cannot add property isAdmin, object is not extensible
}
console.log({}.isAdmin);                                              // undefined
```

```bash
# Node.js 26: remove the __proto__ accessor for the whole process
node --disable-proto=delete -e 'console.log("__proto__" in Object.prototype, ({}).__proto__)'
# false undefined
node --disable-proto=throw -e 'try { ({}).__proto__ } catch (err) { console.log(err.code) }'
# ERR_PROTO_ACCESS
```

#### Dynamic Code — `eval`, `new Function` and String Timers

Some APIs take a **string** and run it as a program. If any part of that string comes from input, the sender of the input writes your program.

1. **`eval(text)`** runs the text with access to the local variables around the call (direct eval). It is also slow: the engine cannot optimise code whose variables a string may change.
2. **`new Function("a", "b", "return a + b")`** compiles the text as a function in the global scope. It cannot see local variables. It still runs any code.
3. **`setTimeout("code", 100)` and `setInterval("code", 100)`** in a browser compile and run the string like `eval`. Always pass a function. Node.js refuses a string and throws `ERR_INVALID_ARG_TYPE`.
4. **`import(url)`, `script.src = url` and `new Worker(url)`** load code from a URL. Build the URL from constants, not from input.
5. **`node:vm` is not a security boundary.** The Node.js documentation says so: do not use it to run untrusted code.

JSON is the classic case. JSON looks like a JavaScript expression, so old code parsed it with `eval`. `eval` runs everything in the text. `JSON.parse` accepts only JSON and throws a `SyntaxError` on anything else ([topic 15](#15-fetch-and-json)).

```javascript
const fromApi = '{"title":"Dune","price":12}';
console.log(JSON.parse(fromApi).price);            // 12

// A "response" that is a program. It leaves a mark instead of doing harm.
const attack = '(globalThis.stolen = "cart of Ada", {"title":"Dune"})';
const viaEval = (0, eval)(attack);                 // (0, eval) is indirect eval: global scope
console.log(viaEval.title, globalThis.stolen);     // Dune cart of Ada
delete globalThis.stolen;                          // clean up the demonstration

try {
  JSON.parse(attack);
} catch (err) {
  console.log(err.name);                           // SyntaxError
}

try {
  setTimeout("console.log('late')", 0);            // a string, not a function
} catch (err) {
  console.log(err.code);                           // ERR_INVALID_ARG_TYPE
}
```

What to use instead of `eval`:

1. **Text to data**: `JSON.parse`.
2. **A property chosen by name**: `obj[key]` with `Object.hasOwn`, or a `Map` of allowed handlers.
3. **A formula typed by a user** (a discount rule): a small parser, or a fixed list of rules that the user picks from.
4. **A whole server without string code**: start Node.js with `--disallow-code-generation-from-strings`. Then `eval` and `new Function` throw `EvalError: Code generation from strings disallowed for this context`. In the browser a CSP without `'unsafe-eval'` does the same.

#### ReDoS — A Short Input That Freezes the Thread

[Topic 31](#31-regular-expressions) introduced backtracking. V8's regular expression engine tries one way to match. When that fails, it goes back and tries the next way. Some patterns give it an exponential number of ways. **ReDoS** (regular expression denial of service) is an input chosen to hit that case. JavaScript runs on one thread, so while the regex runs, a browser tab freezes and a Node.js server answers nobody.

The classic pattern is `/^(a+)+$/`. The inner `a+` and the outer `( )+` can share a run of the letter a in many ways: `aaa` is `(aaa)`, `(aa)(a)`, `(a)(aa)` or `(a)(a)(a)`. On `aaaa` the match succeeds at once. On `aaaa!` no split can succeed, and the engine tries all of them before it gives up.

Timing depends on the machine, so count steps instead. This small matcher follows the same rules as `/^(a+)+$/` and counts its attempts.

```javascript
// A tiny backtracking matcher for /^(a+)+$/ that counts its attempts
let steps = 0;
function groupPlus(text, from) {
  let end = from;
  while (text[end] === "a") end++;              // a+ takes every "a" it can
  for (let stop = end; stop > from; stop--) {   // then gives back one at a time
    steps++;
    if (stop === text.length) return true;      // $ matched
    if (groupPlus(text, stop)) return true;     // one more round of ( )+
  }
  return false;
}
const count = (text) => { steps = 0; const ok = groupPlus(text, 0); return `${ok} in ${steps} steps`; };

console.log(count("aaaa"));                     // true in 1 steps
console.log(count("aaaa!"));                    // false in 15 steps
console.log(count("a".repeat(8) + "!"));        // false in 255 steps
console.log(count("a".repeat(12) + "!"));       // false in 4095 steps
console.log(count("a".repeat(20) + "!"));       // false in 1048575 steps
console.log(/^(a+)+$/.test("aaaa!"), /^a+$/.test("aaaa!"));   // false false
```

The count is `2ⁿ − 1` for `n` letters: each extra letter doubles the work. With 20 letters it is about a million steps, with 30 about a billion. The simpler pattern `/^a+$/` gives the same answer for every input and has one way to match.

> **Diagram:** `sec-redos-growth` — Each Extra Letter Doubles the Work of /^(a+)+$/. `aa!` 3 steps → `aaa!` 7 → `aaaa!` 15 → `aaaaa!` 31 → `aaaaaa!` 63; `/^a+$/` needs one pass.

How to recognise a dangerous pattern, and what to do:

1. **A quantifier inside a quantified group**: `(a+)+`, `(\d+)*`, `(\w+\s?)+`. Rewrite it so that each character can match in one way only.
2. **Alternatives that overlap**: `(a|aa)+`, `(\w|\d)+`. Make the alternatives exclusive.
3. **The pattern must then fail late**: the trouble needs a character near the end that does not fit, so a `$` anchor or a required suffix follows the group.
4. **Limit the input length before you test.** An ISBN has at most 17 characters. A check of `text.length` costs nothing and removes the attack.
5. **Never build a pattern from user text.** If you must search for user text, escape it with `RegExp.escape()` ([topic 31](#31-regular-expressions)) or use `includes()`.
6. **Prefer a parser for structured text.** Use `new URL()` for URLs and `JSON.parse` for JSON, not a regex.

V8 also has an **experimental** engine that never backtracks. It sits behind two V8 flags: `--enable-experimental-regexp-engine` adds a non-standard `l` flag (`/(a+)+$/l`), and `--enable-experimental-regexp_engine-on-excessive-backtracks` switches engines when a match backtracks too much. Both flags work in Node.js 26.15.1, and the `l` flag rejects patterns it cannot run in linear time, such as backreferences. They are not part of the language, so fix the pattern and limit the length first.

#### The npm Supply Chain

Most of the code in a JavaScript project is written by strangers. A package you install can read your files, your environment variables and your network, during the install and every time it is imported. The **supply chain** is the path from an author's laptop to your `node_modules`. [Topic 45](#45-tooling-testing-debugging) introduced the lockfile; here is the security reason for each step.

1. **Commit `package-lock.json` and install with `npm ci`.** The lockfile records the exact version and a checksum (`integrity`) of every package. `npm ci` installs exactly that. It needs a lockfile, it stops with an error when the lockfile and `package.json` disagree, it deletes an old `node_modules` first, and it never writes to either file.
2. **Run `npm audit` in CI.** It sends the list of your dependencies to the registry and reports known vulnerabilities. It exits with a non-zero code when it finds one. `--audit-level=high` sets the level from which the build fails. `npm audit fix` installs patched versions where it can.
3. **Verify where packages come from.** `npm audit signatures` checks the registry signatures of the installed packages and their provenance attestations.
4. **Control install scripts.** A package can declare `preinstall`, `install` and `postinstall` scripts. They are shell commands that run on your machine during the install. `npm ci --ignore-scripts` runs none of them. npm now also has an allow-list: the `allowScripts` field in `package.json`, managed with `npm install-scripts approve <pkg>` and `npm install-scripts ls`.
5. **Wait before you install a brand-new version.** `min-release-age=7` in `.npmrc` makes npm install only versions that are older than 7 days. Many bad releases are found and removed within days.
6. **Check the name.** Typosquatting is a harmful package with a name one letter away from a popular one. Read the name, the publisher and the download count before `npm install`.
7. **If you publish packages**, use trusted publishing: your CI system proves its identity to the registry with OpenID Connect, so no long-lived token is stored. The published package then carries **provenance**, a signed statement that links it to the repository and the build that made it.

The default for install scripts differs between npm versions, so I tested it. npm 11.21.3, which ships with Node.js 26.15.1, **runs** the scripts of a dependency and prints a warning that lists them. With `--strict-allow-scripts` the install fails instead (`ESTRICTALLOWSCRIPTS`). The npm 12 changelog states that dependency scripts are blocked by default unless `allowScripts` allows them. Check with `npm --version` which rule you have.

```bash
# CI install: exactly the lockfile, no dependency scripts
npm ci --ignore-scripts

# Known vulnerabilities: fail the build from "high" upwards
npm audit --audit-level=high

# Registry signatures and provenance of what is installed
npm audit signatures

# Which dependencies want to run an install script? (npm 11.21.3 output for one test package)
npm install-scripts ls
# 1 package has install scripts not yet covered by allowScripts:
#   cover-art@1.0.0 (postinstall: node -e "...")
```

**Node's permission model** applies least privilege to a whole process. Start Node.js with `--permission` and the process loses access to the file system, the network, child processes, worker threads, native addons, WASI and the inspector. Give back only what the program needs with `--allow-fs-read`, `--allow-fs-write`, `--allow-net`, `--allow-child-process`, `--allow-worker`, `--allow-addons` and `--allow-wasi`. A denied operation throws `ERR_ACCESS_DENIED`. The model is stable since Node.js 22.13 and 23.5; `--allow-net` (added in Node.js 25) is still marked as in active development.

```bash
# report.mjs prints a title from ./books.json, then tries writeFileSync and fetch
# and prints the error code of each failure (for fetch: err.cause.code)
node --permission --allow-fs-read=/srv/bookshop report.mjs
# Dune
# ERR_ACCESS_DENIED FileSystemWrite
# ERR_ACCESS_DENIED fetch failed
```

```javascript
// Inside the program: ask before you try. Without --permission the property is undefined.
const canWrite = process.permission?.has("fs.write") ?? true;
console.log(typeof canWrite);   // boolean
```

The Node.js documentation is clear about the limit. The permission model is a seat belt for code you trust, so that a bug or a careless dependency does not touch what it should not. It is not a sandbox for code that is written to attack you, and symbolic links can lead outside the allowed folders. [Topic 44](#44-nodejs-essentials) covers the rest of the Node.js runtime.

> **Diagram:** `sec-supply-chain-gates` — Four Gates Between a Stranger's Package and Your Data. registry → `npm ci` (exact lockfile versions) → `--ignore-scripts` (no install code) → `npm audit` (known holes) → `node --permission` (limited process).

#### Secrets, Random Values and Safe Comparison

1. **Everything sent to the browser is public.** Bundled JavaScript, source maps, `localStorage` and every response can be read by the user. An API key in front-end code is a published key. Keep secrets on the server, in environment variables ([topic 44](#44-nodejs-essentials)), and let the browser call your server.
2. **Never commit or publish a secret.** Keep `.env` out of git, and check what `npm publish` would upload with `npm pack --dry-run`.
3. **`Math.random()` is not for security.** Its output can be predicted. For tokens, ids and codes use `crypto.randomUUID()`, `crypto.getRandomValues()` or, in Node.js, `randomBytes()` and `randomInt()` from `node:crypto`. They use a cryptographically secure generator.
4. **Compare secrets in constant time.** `===` on strings can stop at the first different character. The time it takes then tells an attacker how much of a guess was right. `crypto.timingSafeEqual(a, b)` from `node:crypto` always compares every byte. Both inputs must have the same byte length, or it throws.
5. **Do not log secrets.** A token in a log line is a token in every log tool your company uses.

```javascript
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";

// Tokens and ids: use the crypto generator (values differ on every run, so only shapes are shown)
console.log(crypto.randomUUID().length);                    // 36
console.log(randomBytes(16).toString("hex").length);        // 32
console.log(crypto.getRandomValues(new Uint8Array(4)).length);   // 4
console.log(randomInt(0, 6) < 6);                           // true

// Constant-time comparison needs two byte arrays of the same length
const stored = Buffer.from("7f3a9c1e");
console.log(timingSafeEqual(stored, Buffer.from("7f3a9c1e")));   // true
console.log(timingSafeEqual(stored, Buffer.from("00000000")));   // false
```

> **Diagram:** `sec-timing-compare` — An Early Exit Tells the Attacker How Many Characters Were Right. Guess `DUNE-XXXX-XXX` against `DUNE-2026-ADA`: `===` stops at index 5 after 6 comparisons; `timingSafeEqual` on two 32-byte digests always checks 32 bytes.

> **Analogy** 🎬
>
> **Picture it — the note and the cook**
>
> A customer hands the waiter a note for the kitchen. A careful waiter copies only the order onto the kitchen slip: "one soup". A careless waiter hands over the whole note, and the cook follows every line on it, including "and give this customer the keys to the till". Your code is the waiter. `textContent`, `JSON.parse`, a `Map` and an allow-list copy the order. `innerHTML`, `eval` and a blind merge hand over the note.

#### When to Use It & How to Approach Problems with It

1. **Text from a user goes on the page?** Use `textContent`. If you must build an HTML string, escape every value in one helper.
2. **A link or image address comes from input?** Parse it with `new URL()` and allow only `https:` and `http:`.
3. **Users may write formatted text?** Sanitise with `setHTML()` where it exists, or with a maintained library. Never with your own regex.
4. **Keys come from input** (`obj[key] = value`, a merge, a path)? Use a `Map` or `Object.create(null)`, an allow-list of keys, and `Object.hasOwn` for reads.
5. **A string is about to become code?** Stop. Use `JSON.parse` for data and a lookup table for behaviour.
6. **A regex meets input from strangers?** Check the length first, then look for a quantifier inside a quantified group.
7. **Comparing a token, a code or a signature?** Use `crypto.timingSafeEqual` on values of equal length, and add a rate limit.
8. **Installing or updating packages?** `npm ci`, `npm audit`, no install scripts you did not approve, and a process that runs with `--permission` where you can.
9. **Reviewing code?** Walk each input from its source to every sink it reaches. Ask at each sink: is this still data here?

- **Best practice — Make the safe way the only way.** One `html` template tag that escapes, one `safeLink()`, one `safeMerge()`. Reviewers then search for the few places that do not use them.
- **Best practice — Validate at the border.** Check type, length and allowed keys where the input enters (the request handler, the `message` listener). Code deeper inside can then trust its arguments.
- **Best practice — Add layers.** Escaping plus a Content Security Policy. An allow-list plus a frozen prototype. `npm ci` plus `--permission`. Each layer catches what another missed.
- **Anti-pattern — A block-list as the only defence.** Removing `<script>` or the word `javascript:` from a string fails against `<img onerror>` and `java\tscript:`. Allow what is known to be good instead.
- **Anti-pattern — Escaping on the way in.** Storing `Tom &amp; Jerry` in the database breaks search, length checks and every non-HTML output. Store the raw text and escape at the moment you write HTML.
- **Anti-pattern — "It is only an internal tool".** Internal tools read the same database, and a stored payload runs in the browser of whoever opens the page, often an administrator.

> **Key idea**
>
> Every bug in this topic is the same mistake: data crossed into code or structure without a check. Find the sinks, keep the list short, and put one safe helper in front of each.

> **Warning**
>
> A harmless-looking read can be the bug. After pollution, `if (options.debug)` is true for every `options` object that has no `debug` of its own. When a key or a flag is optional, read it with `Object.hasOwn`, or give the object every key up front.

> **Interview**
>
> "How do you prevent XSS?" Do not answer with one function. Say: untrusted text goes into safe sinks such as `textContent`; where HTML must be built, values are escaped for their context; URLs are checked for an `http:` or `https:` scheme; rich text goes through a sanitiser; and a Content Security Policy, ideally with Trusted Types, is the second layer. Then name the difference: **escaping** keeps the text and makes it harmless, **sanitising** removes the dangerous parts of real HTML.

For the wider picture (CSP in depth, CSRF, cookies, authentication, a full supply-chain topic), continue with the [Web Security course](../../web-security/web-security-course.html).

### Questions

1. The bookshop's search page shows "Results for …" with the query from the URL. A link with a crafted query runs script in the visitor's browser. Find the bug and fix it.

```text
Link sent to a victim:  /search?q=<img src=x onerror="alert(1)">
Expected on the page:   Results for <img src=x onerror="alert(1)">   (as text, nothing runs)
```

#### 1. Query Straight into the HTML String **Runs attacker script**

Follow the data: the source is the query string, the sink is `innerHTML`. The template literal joins trusted markup and untrusted text into one string, and after that nobody can tell them apart. The output below is what the browser would parse: it contains a real `<img>` element with an `onerror` handler.

```javascript
// Approach: build the page as one HTML string and trust the query (the bug).
// The query is data, but the browser will parse the whole string as markup.
const books = [
  { id: 1, title: "Dune", price: 12, stock: 3 },
  { id: 2, title: "Emma", price: 9, stock: 0 },
];

function renderResults(query) {
  const hits = books.filter((b) => b.title.toLowerCase().includes(query.toLowerCase()));
  // The query goes into the markup unchanged
  return `<h2>Results for ${query}</h2><p>${hits.length} found</p>`;
}

console.log(renderResults("dune"));
// <h2>Results for dune</h2><p>1 found</p>

// The attacker sends a victim a link with this query
const payload = '<img src=x onerror="alert(1)">';
console.log(renderResults(payload));
// <h2>Results for <img src=x onerror="alert(1)"></h2><p>0 found</p>

// Cost: one string and one innerHTML write. Any link can now run script on your page.
```

#### 2. Escape Every Value in One Template Tag **Text stays text**

Keep the template literal ([topic 5](#5-strings-and-numbers)), but put a **tag** in front of it. A tag is a function. Writing `html` directly before the opening backtick calls `html(parts, ...values)` with the fixed text parts and the `${value}` results, so the function can escape each value. The fixed parts are written by you and pass through unchanged. Because the escaping lives in the tag, no call site can forget it. Watch the limit: this is correct for text and for quoted attribute values, not for URLs or script blocks.

```javascript
// Approach: keep the template, but escape every value on its way into the markup.
// A tagged template does it in one place, so no call site can forget.
const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);

// html`...` escapes each ${value}; the fixed parts stay as they are
const html = (parts, ...values) =>
  parts.reduce((out, part, i) => out + escapeHtml(values[i - 1]) + part);

const books = [
  { id: 1, title: "Dune", price: 12, stock: 3 },
  { id: 2, title: "Emma", price: 9, stock: 0 },
];

function renderResults(query) {
  const hits = books.filter((b) => b.title.toLowerCase().includes(query.toLowerCase()));
  return html`<h2>Results for ${query}</h2><p>${hits.length} found</p>`;
}

console.log(renderResults("dune"));
// <h2>Results for dune</h2><p>1 found</p>

const payload = '<img src=x onerror="alert(1)">';
console.log(renderResults(payload));
// <h2>Results for &lt;img src=x onerror=&quot;alert(1)&quot;&gt;</h2><p>0 found</p>

console.log(renderResults("Tom & Jerry"));
// <h2>Results for Tom &amp; Jerry</h2><p>0 found</p>

// Cost: one replace per value. Safe for text and quoted attributes only.
```

#### 3. No HTML String at All **`textContent`**

In the browser the shortest fix needs no escaping. Create the elements and set their text. The payload never meets a parser, so there is nothing to escape and nothing to forget.

```javascript
// Browser only. The query is assigned as text and is never parsed as HTML.
const query = new URLSearchParams(location.search).get("q") ?? "";
const heading = document.createElement("h2");
heading.textContent = `Results for ${query}`;
document.querySelector("#results").replaceChildren(heading);
```

- Prefer approach 3 in the browser and approach 2 when you produce HTML as a string (server rendering, emails).
- A value that goes into `href` or `src` also needs the scheme check from the Theory part.

> **Interactive animation:** `q-sec-search-xss`

2. The bookshop saves user settings by merging the JSON body of a request into the defaults. After one request, every user object in the server has `isAdmin: true`. Explain it and write a safe merge.

```text
Request body: {"theme":"dark","__proto__":{"isAdmin":true}}
Afterwards:   const lin = { name: "Lin" };  lin.isAdmin  → true
```

#### 1. Recursive Merge That Copies Every Key **Pollutes all objects**

`JSON.parse` gives an object with an own key named `__proto__`. The merge then **reads** `target["__proto__"]`. That read does not find an own property; it returns `Object.prototype`. The recursion continues with `Object.prototype` as its target and writes `isAdmin` there. Picture the walk leaving the settings object and stepping onto the shared prototype.

```javascript
// Approach: a recursive merge that copies every key it finds (the bug).
// Reading target["__proto__"] returns Object.prototype, so the recursion writes there.
function merge(target, source) {
  for (const key of Object.keys(source)) {
    const value = source[key];
    if (value !== null && typeof value === "object") {
      if (target[key] === undefined) target[key] = {};
      merge(target[key], value);          // target["__proto__"] is Object.prototype
    } else {
      target[key] = value;
    }
  }
  return target;
}

const defaults = { theme: "light", notify: { email: true } };
const body = '{"theme":"dark","__proto__":{"isAdmin":true}}';   // sent by the attacker
const settings = merge(structuredClone(defaults), JSON.parse(body));

console.log(settings);                       // { theme: 'dark', notify: { email: true } }

// A different object, created somewhere else in the program
const lin = { name: "Lin" };
console.log(lin.isAdmin);                    // true
console.log(Object.hasOwn(lin, "isAdmin"));  // false

delete Object.prototype.isAdmin;             // clean up the demonstration
console.log(lin.isAdmin);                    // undefined

// Cost: one request changes every object in the process until it restarts.
```

#### 2. Allow-List Merge That Never Climbs **Only known keys**

Three locks, each cheap. Copy only keys from an allow-list. Skip `__proto__`, `constructor` and `prototype` even if someone adds them to the list by mistake. Walk into a nested object only when the target **owns** that property. The settings come out right and unknown keys such as `role` are dropped.

```javascript
// Approach: copy only known keys, skip the three dangerous names, never climb the chain.
const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);
const isPlain = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function safeMerge(target, source, allowed) {
  for (const key of Object.keys(source)) {
    // An allow-list is the real defence; the block-list is the second lock
    if (BLOCKED.has(key) || !allowed.has(key)) continue;
    const value = source[key];
    if (isPlain(value)) {
      // Only walk into a property the target owns itself
      if (!Object.hasOwn(target, key) || !isPlain(target[key])) target[key] = {};
      safeMerge(target[key], value, allowed);
    } else {
      target[key] = value;
    }
  }
  return target;
}

const ALLOWED = new Set(["theme", "notify", "email", "sms"]);
const defaults = { theme: "light", notify: { email: true } };
const body = '{"theme":"dark","notify":{"sms":true},"__proto__":{"isAdmin":true},"role":"admin"}';
const settings = safeMerge(structuredClone(defaults), JSON.parse(body), ALLOWED);

console.log(settings);
// { theme: 'dark', notify: { email: true, sms: true } }

const lin = { name: "Lin" };
console.log(lin.isAdmin, settings.role);     // undefined undefined
console.log("isAdmin" in Object.prototype);  // false

// Cost: one Set lookup per key. Unknown settings are dropped, which is what you want.
```

- For a flat object, `{ ...defaults, ...picked }` with only the picked keys is enough. Spread defines own properties and never calls the `__proto__` setter.
- A schema validator that rejects unknown keys does the same job at the border of the application.

> **Interactive animation:** `q-sec-merge`

3. The checkout accepts a secret promo code and compares it with `===`. A reviewer says the check leaks the code through timing. Show the leak without a stopwatch, then fix it.

```text
Secret:  DUNE-2026-ADA
Guesses: XXXX-XXXX-XXX, DXXX-XXXX-XXX, DUNE-XXXX-XXX
```

#### 1. Compare and Stop at the First Difference **Leaks the prefix**

A string comparison may stop at the first character that differs. So a guess with a correct first character takes one step longer than a guess with a wrong one. An attacker who can measure that learns the code one character at a time. Count the comparisons to see it: the count is the leak.

```javascript
// Approach: compare character by character and stop at the first difference.
// The work done depends on how much of the guess is right.
const PROMO = "DUNE-2026-ADA";

let compared = 0;
function leakyEqual(guess, secret) {
  if (guess.length !== secret.length) return false;
  for (let i = 0; i < secret.length; i++) {
    compared++;
    if (guess[i] !== secret[i]) return false;   // early exit: the leak
  }
  return true;
}

const tryGuess = (guess) => {
  compared = 0;
  const ok = leakyEqual(guess, PROMO);
  return `${ok} after ${compared} comparisons`;
};

console.log(tryGuess("XXXX-XXXX-XXX"));   // false after 1 comparisons
console.log(tryGuess("DXXX-XXXX-XXX"));   // false after 2 comparisons
console.log(tryGuess("DUNE-XXXX-XXX"));   // false after 6 comparisons
console.log(tryGuess("DUNE-2026-ADA"));   // true after 13 comparisons

// Cost: 13 positions x 37 possible characters = 481 guesses at most, instead of 37 ** 13.
```

#### 2. Hash, Then `timingSafeEqual` **Same work every time**

`crypto.timingSafeEqual` compares every byte, whatever the content. It needs two inputs of the same length, and the length of a guess must not leak either. So hash both sides first: an HMAC with a random key gives 32 bytes for any input, and a guess with a correct prefix gives a completely different digest. Keep the rate limit: constant time does not stop plain guessing.

```javascript
// Approach: hash both values to 32 bytes, then compare all 32 bytes in constant time.
// timingSafeEqual needs equal lengths; hashing gives that and hides the code's length.
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

const PROMO = "DUNE-2026-ADA";
const key = randomBytes(32);                       // made once when the server starts
const digest = (text) => createHmac("sha256", key).update(text).digest();

function promoMatches(guess) {
  // Both buffers are 32 bytes, whatever the guess was
  return timingSafeEqual(digest(String(guess)), digest(PROMO));
}

console.log(promoMatches("XXXX-XXXX-XXX"));        // false
console.log(promoMatches("DUNE-XXXX-XXX"));        // false
console.log(promoMatches("DUNE-2026-ADA"));        // true
console.log(promoMatches(""));                     // false
console.log(digest("D").length, digest(PROMO).length);   // 32 32

try {
  timingSafeEqual(Buffer.from("DUNE"), Buffer.from(PROMO));
} catch (err) {
  console.log(err.code);                           // ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH
}

// Cost: two HMACs per check. Add a rate limit: constant time does not stop plain guessing.
```

> **Interactive animation:** `q-sec-timing`

4. The ISBN field is validated with `/^(\d+-?)+$/`. A 21-character input freezes the server. Explain why, with step counts, and write a safe check.

```text
Valid:    978-0-441-17271-9   (Dune)
Attack:   97804411727199780441X   (20 digits and one letter)
```

#### 1. Count the Steps of the Ambiguous Pattern **Doubles per digit**

Look for a quantifier inside a quantified group: `\d+` inside `( )+`. The hyphen is optional, so `97` can be one round of the group or two. A valid ISBN matches on the first try. An input that fails at the very end makes the engine try every way to split the digits. The matcher below follows the same rules as the regex and counts attempts.

```javascript
// Approach: follow the rules of /^(\d+-?)+$/ by hand and count every attempt.
// "97" can be one round (97) or two (9)(7), so a failing input tries every split.
const isDigit = (ch) => ch >= "0" && ch <= "9";

let steps = 0;
function groupPlus(text, from) {
  let end = from;
  while (isDigit(text[end])) end++;               // \d+ takes every digit it can
  for (let stop = end; stop > from; stop--) {     // then gives back one at a time
    for (const next of text[stop] === "-" ? [stop + 1, stop] : [stop]) {   // -?
      steps++;
      if (next === text.length) return true;      // $ matched
      if (groupPlus(text, next)) return true;     // one more round of ( )+
    }
  }
  return false;
}
const check = (text) => { steps = 0; return `${groupPlus(text, 0)} in ${steps} steps`; };

console.log(check("978-0-441-17271-9"));          // true in 5 steps
console.log(check("9780441172719X"));             // false in 8191 steps
console.log(check("97804411727199780441X"));      // false in 1048575 steps
console.log(/^(\d+-?)+$/.test("9780441172719X")); // false

// Cost: 2 ** n - 1 steps for n digits. 13 digits: 8191. 20 digits: 1048575. 40 digits: never.
```

#### 2. Length Check, Then an Unambiguous Pattern **One pass**

Two fixes, and you want both. First check the length: an ISBN-13 with hyphens has 17 characters, so longer input is rejected before any regex runs. Then rewrite the pattern so every character has one role: `\d+(?:-\d+)*` is a run of digits, then zero or more parts that **must** start with a hyphen. The step counter for the new pattern grows by one per character.

```javascript
// Approach: cap the length first, then use a pattern in which each character matches one way.
// \d+(?:-\d+)* : a digit run, then zero or more "-digits" parts. A "-" must start each part.
const ISBN_SHAPE = /^\d+(?:-\d+)*$/;
const MAX_LENGTH = 17;                      // 13 digits + 4 hyphens

function looksLikeIsbn(text) {
  if (typeof text !== "string" || text.length > MAX_LENGTH) return false;   // cheap check first
  if (!ISBN_SHAPE.test(text)) return false;
  return text.replaceAll("-", "").length === 13;
}

console.log(looksLikeIsbn("978-0-441-17271-9"));        // true
console.log(looksLikeIsbn("9780441172719"));            // true
console.log(looksLikeIsbn("9780441172719X"));           // false
console.log(looksLikeIsbn("9".repeat(50000) + "X"));    // false

// The same kind of step counter, for the rewritten pattern
const isDigit = (ch) => ch >= "0" && ch <= "9";
function linearSteps(text) {
  let i = 0, steps = 0;
  const digits = () => { const start = i; while (isDigit(text[i])) { i++; steps++; } return i > start; };
  let ok = digits();
  while (ok && text[i] === "-") { i++; steps++; ok = digits(); }
  return `${ok && i === text.length} in ${steps} steps`;
}
console.log(linearSteps("9780441172719X"));             // false in 13 steps
console.log(linearSteps("97804411727199780441X"));      // false in 20 steps

// Cost: one pass over at most 17 characters. The check digit of the ISBN is a separate step.
```

- The same recipe fixes most email and URL patterns: limit the length, remove the nested quantifier, or use a parser (`new URL()`).
- A regex that runs on a server should be reviewed like a loop: ask what its worst input is.

5. The bookshop embeds a payment form in an `<iframe>` and listens for its `message` events. Any other site can now mark an order as paid. What is missing?

#### 1. Listener That Trusts Every Message **Any window can send**

`window.postMessage()` lets windows from different origins talk ([topic 38](#38-web-workers) uses the same call for workers). Any window that holds a reference to yours can send it a message: a page that opened your shop in a pop-up, or a page that embeds it in a frame. A `message` listener is therefore a source of untrusted data, like the URL.

```javascript
// Browser only. The bug: no check of who sent the message.
window.addEventListener("message", (event) => {
  if (event.data.type === "paid") markOrderPaid(event.data.orderId);
});
```

#### 2. Check the Origin, Then the Shape **Two guards**

Compare `event.origin` with the exact origin you expect, using `===`. Do not use `includes()` or `startsWith()`: `https://pay.bookshop.example.evil.test` starts with the right text. Then validate the data as you would validate a request body. When you send, name the receiver's origin instead of `"*"`, so the data cannot go to a page that replaced the frame.

```javascript
// Browser only. Guard 1: the sender's origin. Guard 2: the shape of the data.
const PAYMENT_ORIGIN = "https://pay.bookshop.example";

window.addEventListener("message", (event) => {
  if (event.origin !== PAYMENT_ORIGIN) return;
  const { type, orderId } = event.data ?? {};
  if (type !== "paid" || !Number.isInteger(orderId)) return;
  markOrderPaid(orderId);
});

// Sending: name the receiver, never "*"
paymentFrame.contentWindow.postMessage({ type: "start", orderId: 42 }, PAYMENT_ORIGIN);
```

- A message is a hint to the page, not proof of payment. The server must confirm the payment with the payment provider before it ships the order.
- Never pass `event.data` to `innerHTML` or `eval`: a `message` event is a source like any other.

<a id="47-performance-patterns"></a>

## 47. Performance Patterns & Pitfalls

### Theory

- **Debounce** Run once, after the events pause (search box, resize) <!-- great -->
- **Throttle** Run at most once per interval (scroll, mouse move) <!-- great -->
- **Object shapes** Create objects of one kind with the same properties in the same order <!-- good -->
- **Rule 1** Measure with a profiler before you change code <!-- great -->

Some events fire far more often than you can usefully answer: a key press, a scroll, a mouse move. Two small helpers limit how often your function runs.

1. **Debounce** restarts a timer on every event. The function runs only when the timer is allowed to end, which means the user has paused for `ms` milliseconds.
2. **Throttle** lets the function run at most once every `ms` milliseconds while the events keep coming.

The engine has its own rules for speed. V8 gives every object a **hidden class**, also called its **shape**: the list of its property names and where each one is stored. Code that always sees objects of the same shape can remember where a property is and skip the lookup. So set all properties of an object in its constructor, always in the same order. If you add and `delete` properties often, V8 can switch the object to a slower dictionary form, for which this memory trick does not work. [Topic 40](#40-engine-internals) explains shapes and inline caches in full.

> **Key idea**
>
> Measure first. Most of the time is spent in a small part of the code, and it is rarely the part you would guess.

> **Analogy** 🎬
>
> **Picture it — a lift door and a turnstile**
>
> **Debounce** is a lift door. Each person who walks in restarts the door timer. The lift moves only when nobody has come for 3 seconds. **Throttle** is a turnstile. However hard the crowd pushes, one person passes per second.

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
2. **Waiting for the user to stop typing?** Debounce. **Steady updates while scrolling?** Throttle. Order of work: [topic 33](#33-event-loop).
3. **Searching one list inside a loop over another?** Build a `Map` by id once, then look up.
4. **A `reduce` that spreads the accumulator?** It copies on every step. Change the accumulator you created instead.

- **Best practice — Profile first, then change only the hot part** A **profiler** records where the time goes. Use the Performance tab of Chrome DevTools, or `node --cpu-prof app.js`, which writes a profile file you can open there.
- **Anti-pattern — `delete obj.key` on objects in hot code** `delete` can push an object into the slow dictionary form. In hot code, set `obj.key = undefined` or build a new object with rest destructuring. For a table whose keys come and go, use a `Map`.

> **Warning**
>
> Create the debounced function once and reuse it. If you call `debounce(save, 300)` inside the event handler, every event gets a new timer of its own, and nothing is held back.

> **Interview**
>
> Be ready to write both `debounce(fn, ms)` and `throttle(fn, ms)` in about 10 lines, and to say when you choose each. Search while typing: debounce. A scroll progress bar or the fire button of a game: throttle.

#### Throttle

Debounce waits for silence. Throttle runs **now** and then ignores calls until the time has passed. A plain throttle drops the calls it ignores. This version remembers the newest ignored call and runs it when the wait ends, so the last value is never lost.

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

Look for lost time in this order. Each step usually saves more than all the steps after it.

1. **Network first.** One request saved beats any change to a loop. Send less JavaScript, and compress and cache it.
2. **Then the algorithm.** A `find` inside a `map` is `O(n²)`: for 10,000 orders and 10,000 users that is up to 100,000,000 comparisons. Build a `Map` first, and it is 20,000 steps.
3. **Then the DOM.** Avoid layout thrashing ([topic 42](#42-dom-and-fetch-in-depth)), and render only the rows that are visible.
4. **Engine details last.** Object shapes matter only in code that runs millions of times.

> **Diagram:** `perf-nested-find-vs-map` — Joining 10,000 orders to 10,000 users: a find per order does up to 100,000,000 steps, a Map does 20,000. `orders.map` + `users.find` → 10,000 × 10,000. Build `userById` once (10,000 steps) → 10,000 lookups of one step each.

### Questions

1. Join two lists of 10,000 items by id faster

Join two lists of 10,000 items by id. Your version takes seconds. Fix it.

#### 1. Build a Map Once **O(1) per lookup**

The signal is a search (`find`, `includes`, `indexOf`) inside a loop. `users.find(...)` inside `orders.map(...)` scans the users again for every order: up to 10,000 × 10,000 comparisons. Build a `Map` from id to user once. Then each lookup is one step, `O(1)`. The price is memory for the `Map`. Decide what happens when an id is missing: here `get` returns `undefined` and `.name` would throw.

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

Look at what each round does: `{ ...acc }` copies every key collected so far. Round 1 copies 0 keys, round 2 copies 1, round 1,000 copies 999. So the work grows with the square of the list. Change the accumulator instead (`acc[x.id] = x; return acc;`). That is safe here, because you created the object in this call and nobody else can see it. Or use `Object.fromEntries`.

```javascript
const items = [{ id: "a", n: 1 }, { id: "b", n: 2 }];
console.log(Object.fromEntries(items.map((x) => [x.id, x.n])));   // { a: 1, b: 2 }
```

> **Interactive animation:** `q-43-reduce-spread`

3. The shop builds a list of 5,000 book rows in one loop. While it runs, the page does not react to the keyboard. Keep the page responsive without a worker.

#### 1. One Long Loop **Wrong: input waits for 5,000 rows**

JavaScript runs one thing at a time ([topic 33](#33-event-loop)). A key press becomes a task in the queue, and the task can start only when the running code has finished. Do not print times to see this. Count how many rows exist at the moment the key is handled.

```javascript
// Approach: one loop builds all 5,000 rows. A key press arrives while it runs.
const books = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, title: `Book ${i + 1}` }));
const rows = [];

function renderAll() {
  for (const book of books) rows.push(`<li>${book.title}</li>`);
}

// The key press is a task in the queue. It can only run when the stack is empty.
setTimeout(() => console.log("key handled after", rows.length, "rows"), 0);   // key handled after 5000 rows (printed last)
renderAll();
console.log("render done:", rows.length);   // render done: 5000 (printed first)
// Cost: the page ignores the user for the whole loop.
```

#### 2. Work in Chunks and Yield **Correct: input waits for 1,000 rows**

Cut the work into chunks. After each chunk, **yield**: stop for a moment so the event loop can run the waiting tasks, then continue. Browsers offer `await scheduler.yield()` for this (Chrome 129 and Firefox 142 have it, Safari does not yet). Node.js 26 has no global `scheduler`, so the helper falls back to a timer with a delay of zero. Choose the chunk size so that one chunk stays well under 50 ms.

```javascript
// Approach: build 1,000 rows, give the event loop one turn, then go on.
const books = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, title: `Book ${i + 1}` }));
const rows = [];

// scheduler.yield() where the runtime has it, a zero-delay timer everywhere else
const pause = () => globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0));

async function renderInChunks(size = 1000) {
  let pauses = 0;
  for (let start = 0; start < books.length; start += size) {
    for (const book of books.slice(start, start + size)) rows.push(`<li>${book.title}</li>`);
    if (start + size < books.length) { await pause(); pauses++; }   // waiting tasks run here
  }
  return pauses;
}

setTimeout(() => console.log("key handled after", rows.length, "rows"), 0);   // key handled after 1000 rows (printed first)
const pauses = await renderInChunks();
console.log("render done:", rows.length, "pauses:", pauses);   // render done: 5000 pauses: 4
// Cost: 4 extra trips through the event loop. In return the user waits for 1,000 rows, not 5,000.
```

- The data can change between two chunks, because other code runs in the pauses. Work on a copy, or check that the list is still the one you started with.
- If a new render can start before the old one ends, cancel the old one with an `AbortSignal` ([topic 37](#37-concurrency-and-cancellation)).
- Chunking keeps the page alive, but the total work stays the same. For heavy calculation use a worker ([topic 38](#38-web-workers)).

> **Interactive animation:** `q-43-chunked-render`

<a id="48-case-study"></a>

## 48. Case Study: The Live Book Search

### Theory

- **Goal** `List matches the box` <!-- great -->
- **Requests** `1 per typing pause` <!-- great -->
- **Repeat query** `0 requests` <!-- good -->
- **Topics used** `11, 15, 36, 43` <!-- ok -->

The bookshop has a search box. The list under it changes while the customer types. It looks like a ten-line job. But typing is fast, the network is slow, and answers can fail or arrive in the wrong order. Ask one question at each step: **what if the user types again right now?**

#### Requirements

1. Send a request only after the user pauses, not for every key.
2. The list always belongs to the text in the box.
3. A query that was answered before does not go to the server a second time.
4. A slow or broken server gives a message. The next try still works.
5. Book titles appear as text, never as HTML.

> **Diagram:** `case-search-path` — Every key cancels old work, and only a quiet, unknown query reaches the server. key → abort and restart the timer → pause → in the cache? yes: show it → no: fetch with a signal → `res.ok`? yes: save and show, no: show a message.

#### Step 1: One Safe Request

Start with a single request, before any typing. `URL` escapes the user's text: a space becomes `+` and `&` becomes `%26`. The `res.ok` check turns a bad status into an error ([topic 15](#15-fetch-and-json)). The function takes `fetch` as a parameter, so a test can pass in a fake one.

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

**Debounce** means: restart a timer on every event, and run only when the timer is allowed to end ([topic 47](#47-performance-patterns)). Four keys, five milliseconds apart, give one search.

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

Now join the parts. Each key press does four things:

1. **It stops the timer** and aborts the running request with an `AbortController` ([topic 37](#37-concurrency-and-cancellation)).
2. **It starts a new timer.** When the timer ends, `run` looks in a `Map` that keeps the answers by query ([topic 27](#27-map-set-weak-collections)).
3. **Only an unknown query goes to the server.** `AbortSignal.any` joins two signals: our own, and a time limit from `AbortSignal.timeout`.
4. **Only a good answer is saved** and shown.

The waits here are short so that the script ends quickly. In a real shop, use about 300 ms for the pause and a few seconds for the limit.

> **Diagram:** `case-abort-old-request` — Typing "dune" at 40 ms aborts the request for "du", so only one answer reaches the list. "du" typed at 0 → request starts at 20, would answer at 80 → "dune" typed at 40 aborts it → request starts at 60 → answer at 70 is shown.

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

> **Warning**
>
> Stay silent only for `AbortError`. A `catch` that hides every error leaves an empty list on the screen, and the customer never learns that the server is down.

### Questions

1. The cached answer is overwritten. Find the bug.

The user types "teapot", then deletes back to "tea", which is already in the cache. The list first shows the results for "tea" and then jumps to "teapot". In this version the timer is left out: `run` is called at once.

#### 1. Abort Just Before fetch **Wrong: a cache hit skips it**

The symptom is a list that is right for a moment and then turns wrong. That points to a late writer. Read the function from the top and look for an early `return` above the `abort()`. Here the function returns early for a cached query. The line with `abort()` is never reached, so the slow request for "teapot" stays alive and writes last.

#### 2. Abort Before Anything Returns **Correct**

A new query makes the old request useless, even when the new one needs no request. So cancel first, before any line that can return. Picture two bars on a timeline: the "teapot" bar must end at the moment "tea" is typed. The script runs both orders, so you see the wrong and the right result side by side.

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

A cache that drops the entry that was not used for the longest time is called **LRU** (least recently used). A `Map` lists its keys in the order they were added. On every use, delete the key and add it again. Then the first key is always the oldest one. Note the edge case in `get`: a read counts as a use, so it must move the key too.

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

3. The search server sometimes answers `503 Service Unavailable` for a moment. Try again a few times before you show an error, but never repeat a request that was aborted or that got a 4xx answer.

```text
503, 503, 200   ->  3 requests, the books are shown
404             ->  1 request, the error is shown at once
abort           ->  no further request, and the wait ends too
```

#### 1. Retry Every Error **Wrong: repeats what cannot succeed**

A plain `catch` that tries again treats all errors alike. A 404 gives the same answer every time, so two more requests are wasted. An `AbortError` means the user typed again, so a retry would bring back the request that was cancelled on purpose. And a retry without a pause hits a server that is already overloaded.

#### 2. Retry Only What Can Heal, With Backoff **Correct: 503 yes, 404 and abort no**

Sort the errors first. A 502, 503 or 504 can go away by itself, so it is worth a new try. Wait before each new try, and double the wait each time. This is called **backoff**. Pass the same `signal` to the request **and** to the wait, so a new key press ends both. The code reuses `HttpError` and `getBooks` from Step 1.

```javascript
// Approach: wrap getBooks from Step 1. Retry only an error that can heal, wait longer each time,
// and let the caller's signal end both the request and the wait.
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
  if (!res.ok) throw new HttpError(res.status);
  return res.json();
}

// A wait that an abort can end early
const sleep = (ms, signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
});

const canHeal = (err) => err instanceof HttpError && [502, 503, 504].includes(err.status);

async function getBooksWithRetry(query, { fetchFn, signal, tries = 3, firstWait = 10 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await getBooks(query, { fetchFn, signal });
    } catch (err) {
      // An abort, a timeout and a 404 all leave here at once
      if (!canHeal(err) || attempt === tries) throw err;
      const wait = firstWait * 2 ** (attempt - 1);            // 10, 20, 40 ...
      console.log(`try ${attempt}: ${err.status}, next try in ${wait} ms`);
      await sleep(wait, signal);
    }
  }
}

// A fake server that answers with the given statuses, one per call
const server = (...statuses) => {
  const fetchFn = async (url, { signal }) => {
    signal?.throwIfAborted();
    const status = statuses[Math.min(fetchFn.calls++, statuses.length - 1)];
    return new Response(JSON.stringify(["Dune"]), { status });
  };
  fetchFn.calls = 0;
  return fetchFn;
};

const busy = server(503, 503, 200);
console.log(await getBooksWithRetry("dune", { fetchFn: busy }), busy.calls);
// try 1: 503, next try in 10 ms
// try 2: 503, next try in 20 ms
// [ 'Dune' ] 3

const missing = server(404);
console.log(await getBooksWithRetry("dune", { fetchFn: missing }).catch((e) => e.message), missing.calls);
// Request failed with 404 1

const down = server(503);
console.log(await getBooksWithRetry("dune", { fetchFn: down }).catch((e) => e.message), down.calls);
// try 1: 503, next try in 10 ms
// try 2: 503, next try in 20 ms
// Request failed with 503 3

// The user types again during the first wait: the retry stops
const controller = new AbortController();
const slow = server(503);
const pending = getBooksWithRetry("dune", { fetchFn: slow, signal: controller.signal, firstWait: 50 });
setTimeout(() => controller.abort(), 5);
console.log(await pending.catch((e) => e.name), slow.calls);
// try 1: 503, next try in 50 ms
// AbortError 1
// Cost: a broken server is asked 3 times, not 1, and the user waits up to 30 ms longer here.
```

- A 503 answer may carry a `Retry-After` header with the time the server asks you to wait. If it is there, use it in place of your own number.
- Retry reads only. Sending an order a second time can create two orders.
- In `createSearch`, call `getBooksWithRetry` where `fetchFn` is called now. The cache rule stays the same: only a good answer is saved.

> **Interactive animation:** `q-44-retry-backoff`

<a id="49-how-to-approach"></a>

## 49. How to Approach Different Kinds of JavaScript Problems

### Theory

Most JavaScript problems are one of a few kinds. Learn to spot the kind first. The signal tells you which tool to reach for, and the reason tells you when the tool stops fitting. Each line below reads: **when you see this → reach for that, because of this**.

#### Kind 1: Change or look up data

1. **A default value that must keep `0`, `""` and `false`** → `??`, because `||` replaces every falsy value ([topic 4](#4-operators-and-equality)).
2. **A sorted list, and the original must stay as it is** → `toSorted((a, b) => a - b)`, because `sort` changes the array in place and compares as text without a function ([topic 8](#8-arrays-and-methods)).
3. **A lookup by id inside a loop** → build a `Map` once, because `find` scans the whole list every time ([topic 47](#47-performance-patterns)).
4. **Keys that come and go, or keys that are not strings** → `Map` instead of `{}`, because a `Map` takes any value as a key and knows its `size` ([topic 27](#27-map-set-weak-collections)).
5. **"Is it in the list?" asked often, or duplicates to remove** → `Set`, because `has` is one step. `union`, `intersection` and `difference` compare two sets (ES2025).
6. **A copy of nested data** → `structuredClone(value)`, because a spread copies only the first level. It handles `Date`, `Map`, `Set` and objects that contain themselves. It throws on functions ([topic 25](#25-copying-and-immutability)).
7. **Extra data for an object you do not own, such as a DOM node** → `WeakMap`, because the entry goes away with the object ([topic 41](#41-memory-and-gc)).
8. **A long or endless sequence where you need only the first few** → a generator with iterator helpers such as `take(5)`, because values are made one at a time ([topic 29](#29-iterators-and-generators)).

#### Kind 2: Wait, order and cancel

1. **Several requests that do not depend on each other** → `Promise.all`, because the waits overlap. If some may fail, use `Promise.allSettled` ([topic 35](#35-promises-in-depth)).
2. **Hundreds of requests** → a limit of about 5 to 10 at once, because the server or the browser cannot serve them all together ([topic 37](#37-concurrency-and-cancellation)).
3. **A newer request makes the older one useless** → `AbortController`, because an old answer that arrives late would overwrite the new one ([topic 48](#48-case-study)). The same signal also removes a group of event listeners in one call.
4. **A request that may hang** → `AbortSignal.timeout(ms)`, because `fetch` has no time limit of its own.
5. **Events that fire faster than you can answer** → debounce for "after the pause" (search box), throttle for "at most once per interval" (scroll), because they bound the work ([topic 47](#47-performance-patterns)).
6. **Output in an order you did not expect** → draw the stack and the two queues, because microtasks always run before the next timer ([topic 33](#33-event-loop)).
7. **Data that must survive a reload** → `localStorage` for a little text, IndexedDB for a lot of structured data, a cookie when the server must see it, because these three differ in size, speed and who can read them. See [topic 43](#43-browser-storage).
8. **The server must push news to the page** → server-sent events (`EventSource`) for one-way updates, a `WebSocket` when both sides send, because asking again and again wastes requests and is always a little late. See [topic 43](#43-browser-storage).

#### Kind 3: React to the user and the page

1. **Clicks on a list of 1,000 rows, or on rows added later** → one listener on the parent and `event.target.closest(...)`, because events bubble up ([topic 14](#14-dom-and-events-basics)).
2. **"Is this element visible yet?"** → `IntersectionObserver`, because a `scroll` listener runs many times a second ([topic 42](#42-dom-and-fetch-in-depth)).
3. **A slow loop over DOM elements** → all reads first, then all writes, because a read after a write forces a layout.
4. **Untrusted input reaches the page** (a title from the server, a query from the URL) → `textContent`, never `innerHTML`, because text can never run as code. The same rule holds for `eval` and for building HTML by joining strings. See [topic 46](#46-security).
5. **Heavy calculation freezes the page** → a Web Worker, because the page has one thread for JavaScript and drawing. Hand big `ArrayBuffer`s over as transferables, so they are moved, not copied ([topic 38](#38-web-workers)).

#### Kind 4: Structure code

1. **A function must remember something between calls** → a closure, because the inner function keeps the variables around its place of birth ([topic 19](#19-scope-chain-and-closures)).
2. **Build a function from smaller functions** → `pipe` to run steps one after another, currying to fix the first arguments, because small pure steps are easy to test and reuse. See [topic 21](#21-functional-patterns).
3. **A method used as a callback loses `this`** → an arrow function or `bind`, because `this` comes from the call, not from the place of definition ([topic 20](#20-this-binding)).
4. **Every read or write of an object must be watched** → `Proxy` with `Reflect`, because it also catches property names you do not know in advance ([topic 26](#26-proxy-and-reflect)).
5. **A resource must be released in every case** → `try...finally`, or `using`, because clean-up after the happy path is skipped when an error is thrown ([topic 11](#11-errors-and-exceptions)).

#### Kind 5: Memory, speed and the runtime

1. **Memory grows with each repeat of an action** → two heap snapshots and their difference, because a leak is a reference somebody forgot ([topic 41](#41-memory-and-gc)).
2. **A hot function suddenly gets slow** → check that all objects it receives have the same properties in the same order, because the engine remembers where a property is for one object shape and loses that shortcut when many shapes arrive. See [topic 40](#40-engine-internals).
3. **A file larger than memory in Node.js** → streams and `pipeline()`, because only one chunk is in memory at a time ([topic 44](#44-nodejs-essentials)).
4. **One request blocks all other users in Node.js** → remove the `*Sync` call or move the calculation to `node:worker_threads`, because there is one JavaScript thread.
5. **Unused code stays in the bundle** → ES modules without side effects, because a bundler can remove only what it can prove unused ([topic 39](#39-modules-in-depth)).

#### How to approach a JavaScript problem

Use the same six steps every time. They keep you from optimising code that is not yet correct.

1. **Clarify the limits.** Write one input and its exact output. Ask how big the input gets, who calls the code, and what may fail. Add an empty input and one odd case.
2. **Decide: value, event or time?** Changing data needs array methods. Reacting to a user needs events. Waiting needs promises.
3. **Write the simple version first.** This is your **baseline**: correct, readable, maybe slow. Run it on your examples.
4. **Find the bottleneck.** Measure with a profiler or `console.time`. Do not guess. It is usually one loop, one request or one DOM update.
5. **Choose the tool for that spot** from the lists above: a `Map` for the lookup, a debounce for the events, a stream for the file.
6. **Check the edge cases again**, then measure again: empty list, `null`, a rejected promise, a double click, answers in the wrong order.

> **Diagram:** `value-event-or-time` — First ask: is this about a value, an event or time? Data changes → array methods (with `Map`, `Set` or array); a user acts → event listeners; you must wait → promises and `await`.

> **Diagram:** `approach-six-steps-loop` — Six steps, and a failed check sends you back to the bottleneck, not to the start. Clarify → value, event or time → simple version → find the bottleneck → choose the tool → check edge cases → still too slow or wrong: back to step 4.

#### How to pivot when the first idea hits a limit

1. **The list no longer fits a nested loop** (10,000 × 10,000) → trade memory for time: index one side in a `Map`.
2. **The data no longer fits in memory** → stop collecting it in an array. Process it piece by piece with a stream or a generator.
3. **The work no longer fits in one frame** (longer than 50 ms) → cut it into chunks, or move it to a worker.
4. **`Promise.all` overloads the server** → keep the code, add a limit on how many run at once.
5. **`await` in a loop is too slow** → if the steps do not depend on each other, start them all and await them together.
6. **Debounce makes the page feel dead** → show a spinner or a cached answer at once, and keep the debounce for the request.
7. **A cache fixes speed but memory grows** → give it a maximum size and drop the least recently used entry.
8. **You cannot explain a bug** → stop changing code. Make the smallest example that still shows it, then draw it ([topic 50](#50-mental-models)).

#### What to draw for each kind of problem

1. **References:** variables on the left, objects on the right, arrows between them. Two arrows to one object explain most surprise changes.
2. **Closures:** a box for each scope, with an arrow to the box around it.
3. **Async order:** three columns called *stack*, *microtasks* and *tasks*. Move each line of code through them.
4. **Prototype lookups:** a chain of boxes that ends in `null`.

#### Error messages, translated

An error message is a recognition signal too. These eight cover most days.

1. **`Cannot read properties of undefined (reading 'x')`**: the thing **before** `.x` is missing. Often the data has not loaded yet.
2. **`x is not a function`**: the name exists but holds something else. Common causes are a default import used as a named one, or a missing semicolon ([topic 17](#17-syntax-and-asi)).
3. **`x is not iterable`**: you used spread, `for...of` or destructuring on `undefined` or a plain object.
4. **`Assignment to constant variable`**: use `let`, or change the content instead of the variable.
5. **`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`**: the server sent an HTML page, usually an error page. Check `res.ok` and the URL.
6. **`Converting circular structure to JSON`**: the object contains itself. Pick the fields you need.
7. **`blocked by CORS policy`**: the **server** must allow your origin. You cannot fix it in the browser code ([topic 42](#42-dom-and-fetch-in-depth)).
8. **`Maximum call stack size exceeded`**: recursion without an end, or two setters calling each other ([topic 18](#18-execution-contexts-and-call-stack)).

<a id="50-mental-models"></a>

## 50. Mental Models & Visualisation Guide

### Theory

Most JavaScript surprises come from a wrong picture in your head. For each kind of problem, draw one small picture and keep one sentence true. That sentence is the **invariant**: it holds at every step. Where it stops being true, you have found the bug.

#### Picture 1: Names and Objects

Draw variables on the left, objects on the right, and an arrow from each name to its value ([topic 7](#7-objects-and-references)).

**Keep true:** assigning or passing an object copies the arrow, never the object.

> **Diagram:** `mm-two-names-one-object` — Two arrows to one object share every change. `a` and `b` point to one object, `c` is a spread copy → `b.qty = 2` → `a.qty` is 2, `c.qty` stays 1.

#### Picture 2: Boxes Inside Boxes

Draw one box for each scope, around the code that is written inside it. A function keeps the boxes around its place of birth, and that is a closure ([topic 19](#19-scope-chain-and-closures)).

**Keep true:** a name is searched from the inner box outwards, never inwards.

> **Diagram:** `mm-closure-boxes` — A name is looked up outwards, and the outer box stays alive. `tick()` needs `count` → not in its own box → found in the box of `makeCounter()`, which still holds `count = 2`.

#### Picture 3: The Dot Before the Call

For `this`, circle the call, not the function. In `cart.total()`, the thing before the dot is `this` ([topic 20](#20-this-binding)).

**Keep true:** an ordinary function gets `this` at the moment it is called. An arrow function takes it from the code around it.

```text
  cart.total()                 this = cart
  const f = cart.total; f()    no dot: undefined in strict code
  new Cart()                   this = the new object
  f.call(other)                this = other
```

#### Picture 4: The Chain of Links

Draw the object, then its prototype, then the next one, down to `null` ([topic 23](#23-prototypes-and-chain)).

**Keep true:** a read walks down the chain until it finds the name. A normal write stays on the object you write to, unless a setter or a read-only property further down takes over.

```text
  dog { name } --> Dog.prototype { bark } --> Animal.prototype { eat }
                                          --> Object.prototype --> null
```

#### Picture 5: Stack and Two Queues

Draw three columns: stack, microtasks, tasks. Put each callback in its column at the moment it is scheduled ([topic 33](#33-event-loop)).

**Keep true:** the stack runs until it is empty, then **all** microtasks run, then **one** task. Running code is never interrupted.

```text
  stack            microtasks        tasks
  log("A")         then -> "C"       timeout -> "D"
  log("B")
  output:  A  B  C  D
```

#### Picture 6: One Bar per Request

For async work, draw time from left to right and one bar per request. Mark where each `await` waits ([topic 37](#37-concurrency-and-cancellation)).

**Keep true:** the order you start in says nothing about the order you finish in.

```text
  "ja"    |=====================|   answers last, and overwrites
  "java"       |========|           answers first
```

#### Picture 7: The Conveyor Belt

For array work, draw the list before and after each step ([topic 8](#8-arrays-and-methods)).

**Keep true:** each step gets a list and hands on a new one. `filter` keeps or drops items, `map` keeps the count and changes each item, and `reduce` folds them into one value. The original list is not changed.

```text
  [5, 12, 8] --filter(n > 6)--> [12, 8] --map(n * 2)--> [24, 16] --reduce(+)--> 40
```

#### Picture 8: The Rope from a Root

For memory, start at the roots and follow the references ([topic 41](#41-memory-and-gc)).

**Keep true:** what a root can reach stays. To fix a leak, cut the rope: remove the listener, clear the timer or delete the cache entry.

```text
  root --> cache Map --> entry --> big array     kept
           entry deleted:          big array     can be freed
```

#### Picture 9: The Border Around Your Code

For input, draw a border. Outside are the user, the URL, the server and saved data. Inside is your code.

**Keep true:** what crosses the border is data. It is shown as text and checked before use. It never becomes HTML or code by itself.

```text
  outside                       border                 inside
  title "<img onerror=...>" --> textContent        --> shown as plain text
  title "<img onerror=...>" --> innerHTML          --> runs as markup: wrong
```

#### How a New Condition Changes the Picture

A picture fits one set of conditions. When a condition changes, change the picture before you change the code.

1. **The data comes from the network.** One value becomes a bar on a timeline, with a failed state next to it. New questions: how long, and what if it fails?
2. **The user can act twice.** One bar becomes two. Ask which answer wins. If the older one can win, abort it.
3. **The function is passed around.** The dot before the call is gone. Check `this` again at the new call site.
4. **The object is nested and you copy it.** Draw the inner arrows too. A spread copies only the first level, so the copy and the original still share the inner objects.
5. **The list grows to millions.** The conveyor belt still works but makes a full new list at each step. Switch to one loop or to lazy iterator helpers, and replace a search through a list with a `Map`.
6. **The same work runs in a worker.** Draw two separate sets of names and objects. Nothing is shared. Messages are copied across.
7. **The page reloads.** Every box and arrow is gone. Only what you wrote to storage or sent to the server is still there.
8. **A callback is kept by something long-lived** (`window`, a timer, a module-level `Map`). Its closure boxes hang on a rope from a root. Plan the removal.

> **Tip**
>
> Draw by hand, with real values. Then run the code and compare. The first difference is where your picture was wrong.

<a id="51-tips-and-pitfalls"></a>

## 51. Tips, Heuristics & Common Pitfalls

### Theory

These habits prevent the bugs that come back most often. The topic links lead to the full explanation.

#### Rules of Thumb with Numbers

1. **A task of 50 ms or more** counts as a long task in the browser. Split it or use a worker ([topic 38](#38-web-workers)).
2. **A smooth animation** has about 16.7 ms per frame at 60 frames a second. Script, style, layout and paint must all fit in it.
3. **Pause for search typing:** about 300 ms of debounce.
4. **Every `fetch`:** give it a time limit, for example `AbortSignal.timeout(5000)`.
5. **Many requests:** run about 5 to 10 at once, not all of them.
6. **Integers are exact** up to `Number.MAX_SAFE_INTEGER`, which is 9,007,199,254,740,991 (about 9 × 10^15). Above that, use `BigInt` ([topic 30](#30-numbers-bigint-typedarrays)).
7. **Money:** keep whole cents, not fractions.
8. **`localStorage`:** browsers store up to 5 MiB per origin, as text only. Each call blocks the page while it runs, so keep the data small.
9. **A nested loop over two lists of 10,000** is up to 100,000,000 steps. Index one list in a `Map`.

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
5. **The log shows a later state:** the browser console may read an object only when you open it. Log `structuredClone(obj)`.
6. **`[object Object]` in the output:** you joined an object to a string. Log it as a separate argument.
7. **Order looks wrong:** number your logs, then compare with the stack and queue picture.
8. **How long does it take?** `console.time("load")` before and `console.timeEnd("load")` after.
9. **Run again on every save:** `node --watch app.js`.
10. **The bug hides in a big file:** delete half of the code. If the bug stays, it is in the other half. Repeat.

#### Performance and Correctness Checks

Run through these before you call a piece of code finished.

1. **Does every request have a time limit, a `res.ok` check and a `catch`?**
2. **Can the user trigger it twice?** Disable the button, or abort the older request.
3. **Does every listener, interval and subscription have a matching removal?**
4. **Is there a search (`find`, `includes`, `indexOf`) inside a loop over a large list?**
5. **Does a loop read layout (`offsetWidth`) after writing a style?**
6. **Does any text from outside reach `innerHTML`, `eval` or a URL without a check?**
7. **Does any cache or array grow without a limit?**
8. **Did you measure before and after the change, with a realistic amount of data?**

#### Edge Cases to Test Every Time

1. An empty array, one item, and very many items.
2. `null`, `undefined`, `0`, `""`, `NaN` and `false`.
3. Text with spaces around it, `&`, quotes and emoji. `"👍".length` is 2.
4. Fractions: `0.1 + 0.2` is `0.30000000000000004`.
5. The end of a month: adding one month to 31 January 2026 with `setMonth` gives 3 March.
6. A double click, a slow answer, a failed answer and answers in the wrong order.
7. Duplicates, and a list that is already sorted or sorted backwards.
8. The same code after a reload, in a second tab, and with the network switched off.

> **Warning**
>
> `[].every(...)` is `true` for an empty list, and `Math.max()` with no numbers is `-Infinity`. Decide what an empty input means before you call them.

#### Common myths

1. **"`const` makes a value unchangeable."** It only stops you from assigning the variable again ([topic 3](#3-variables-and-scope)).
2. **"`async` makes code run in another thread."** It only lets other code run while you wait ([topic 36](#36-async-await-internals)).
3. **"`setTimeout(fn, 0)` runs at once."** It runs after the current code and all microtasks ([topic 33](#33-event-loop)).
4. **"Arrow functions are just shorter functions."** They have no own `this`, no `arguments`, and no `new` ([topic 9](#9-functions-and-arrows)).
5. **"`for` loops are always faster, so avoid `map`."** The difference rarely matters. Choose the clearer one and measure hot code.
6. **"Classes are a new object system."** They are built on prototypes ([topic 24](#24-classes-and-private-fields)).
7. **"One thread means no race conditions."** Two requests can still answer in the wrong order ([topic 48](#48-case-study)).
8. **"The garbage collector prevents memory leaks."** It frees only what nothing can reach. A forgotten listener keeps its data alive ([topic 41](#41-memory-and-gc)).
9. **"TypeScript checks my data at run time."** The types are removed before the code runs. Check data from the network yourself.

<a id="52-cheat-sheet"></a>

## 52. Cheat Sheet, Templates & Where to Go Next

### Theory

Scan the first list in two minutes. The sections after it hold templates to copy, a playbook for decisions, the usual mistakes with their fix, and the terms that people mix up.

#### Two-minute reference

1. **Declarations:** `const` by default, `let` when you assign again, never `var`. `const` and `let` live in their block and cannot be used before their line (the temporal dead zone).
2. **Types and checks:** 7 primitive types (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`), and everything else is an object. Check with `x === null`, `Array.isArray(x)`, `Number.isNaN(x)` and `Object.hasOwn(obj, key)`.
3. **Equality:** use `===`. The one useful `==` is `x == null`, which matches `null` and `undefined`. `Object.is(NaN, NaN)` is `true` and `Object.is(+0, -0)` is `false`.
4. **Falsy values:** `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else is truthy, also `[]`, `{}` and `"0"`.
5. **Safe operators:** `a ?? b` (falls back only on `null` and `undefined`), `obj?.a?.b` (stops at a missing part), `a ||= b` and `a ??= b` (assign only when needed).
6. **Array methods that return a new array:** `map`, `filter`, `flatMap`, `slice`, `toSorted((a, b) => a - b)`, `toReversed`, `toSpliced`, `with(i, v)`. One result: `reduce`, `find`, `some`, `every`, `includes`. Grouping: `Object.groupBy(list, fn)`.
7. **Array methods that change the array:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`.
8. **`this`, strongest rule first:** `new` → `call`, `apply`, `bind` → `obj.fn()` → plain call (`undefined` in strict code). An arrow function ignores all four and uses the `this` around it.
9. **Copying:** first level only with `{ ...obj }` and `[...list]`. All levels with `structuredClone(obj)`.
10. **Event loop order:** the running code → **all** microtasks (`then`, the code after `await`, `queueMicrotask`) → one task (`setTimeout`, I/O, a click) → the browser may draw.
11. **Promise helpers:** `Promise.all` (all must succeed, the first failure rejects), `Promise.allSettled` (waits for all and reports each), `Promise.race` (the first to finish, either way), `Promise.any` (the first success), `Promise.withResolvers()` (get `resolve` and `reject` outside).
12. **Cancel and stream:** `new AbortController()`, `AbortSignal.timeout(ms)`, `AbortSignal.any([a, b])`, `for await (const chunk of stream)`.
13. **Collections:** `Map` (any key, keeps insertion order), `Set` (unique values, with `union`, `intersection`, `difference`), `WeakMap` (data for an object, freed with it).
14. **Modules:** `import { a } from "./mod.js"` and `export function a() {}`. Load later with `await import("./heavy.js")`.
15. **Lazy iterators (ES2025):** `iterator.filter(fn).map(fn).take(n).toArray()` works on generators, `map.entries()` and `set.values()`.
16. **By edition:** ES2025 has `RegExp.escape(text)`, `Promise.try(fn)`, iterator helpers and the `Set` methods. ES2026 has `map.getOrInsert(key, value)`, `Error.isError(x)`, `Array.fromAsync` and `Iterator.concat`. `Temporal` and `using` are finished proposals, expected in ES2027. All of these run on Node.js 26.15.1.

#### Costs to know

```text
  one step        Map.get / Map.has / Set.has, array[i], push, pop
  whole list      find, includes, indexOf, filter, map, shift, unshift, splice
  n log n (V8)    sort, toSorted
  copies all      { ...obj }, [...list], structuredClone, toSorted, toSpliced
  n * n trap      find inside map, spread of the accumulator inside reduce
```

#### Commands and flags

```text
  node app.js                    run a file ("type": "module" in package.json for import)
  node app.ts                    run TypeScript: types are removed, not checked
  node --watch app.js            run again on every change
  node --test                    run all test files
  node --env-file=.env app.js    load environment variables from a file
  node --inspect-brk app.js      stop on the first line and wait for the debugger
  node --cpu-prof app.js         write a CPU profile for DevTools
  npm ci                         install exactly what the lockfile says
  npx tsc --noEmit               check the types without writing files
```

#### Copy-ready templates

Each template runs as it is on Node.js 26.15.1. The printed output is in the comments.

```javascript
// Template 1: GET JSON with a time limit and a status check
async function getJson(url, { fetchFn = fetch, ms = 5000 } = {}) {
  const res = await fetchFn(url, { signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);      // 404 and 500 do not reject on their own
  return res.json();
}

// A fake fetch, so the template runs without a server
const fakeFetch = async (url) => String(url).endsWith("/books/1")
  ? new Response('{"id":1,"title":"Dune","price":12}')
  : new Response("not found", { status: 404 });

console.log(await getJson("https://shop.example.com/books/1", { fetchFn: fakeFetch }));
// { id: 1, title: 'Dune', price: 12 }
console.log(await getJson("https://shop.example.com/books/9", { fetchFn: fakeFetch }).catch((e) => e.message));
// HTTP 404
```

```javascript
// Template 2: at most `limit` jobs at the same time, results in input order
async function mapLimit(items, limit, job) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;                       // take the next free index
      results[i] = await job(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

let running = 0, most = 0;
const loadLength = async (title) => {
  most = Math.max(most, ++running);
  await new Promise((r) => setTimeout(r, 10));
  running--;
  return title.length;
};
console.log(await mapLimit(["Dune", "Emma", "Ulysses", "Persuasion"], 2, loadLength), "most at once:", most);
// [ 4, 4, 7, 10 ] most at once: 2
```

```javascript
// Template 3: try again after a failure, and wait longer each time
async function retry(job, { tries = 3, wait = 100 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await job(attempt);
    } catch (err) {
      if (attempt === tries) throw err;                    // give up: pass the last error on
      await new Promise((r) => setTimeout(r, wait * 2 ** (attempt - 1)));   // 100, 200, 400 ...
    }
  }
}

const flaky = async (attempt) => {
  if (attempt < 3) throw new Error(`attempt ${attempt} failed`);
  return "stock: 3";
};
console.log(await retry(flaky, { wait: 5 }));                                    // stock: 3
console.log(await retry(flaky, { tries: 2, wait: 5 }).catch((e) => e.message));  // attempt 2 failed
```

```javascript
// Template 4: group, sum and index a list
const orders = [
  { id: 1, user: "Ada", total: 24 },
  { id: 2, user: "Lin", total: 12 },
  { id: 3, user: "Ada", total: 30 },
];

const byUser = Object.groupBy(orders, (o) => o.user);          // user -> list of orders
console.log(Object.keys(byUser), byUser.Ada.length);           // [ 'Ada', 'Lin' ] 2

const spent = new Map();                                       // user -> sum
for (const o of orders) spent.set(o.user, (spent.get(o.user) ?? 0) + o.total);
console.log(spent);                                            // Map(2) { 'Ada' => 54, 'Lin' => 12 }

const byId = new Map(orders.map((o) => [o.id, o]));            // id -> order, one step per lookup
console.log(byId.get(3).total);                                // 30
```

```javascript
// Template 5: debounce (wait for a pause) and throttle (at most once per interval)
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function throttle(fn, ms) {
  let last = -Infinity;
  return (...args) => {
    const now = performance.now();
    if (now - last < ms) return;              // too soon: drop this call
    last = now;
    fn(...args);
  };
}

const search = debounce((q) => console.log("search:", q), 20);
["d", "du", "dune"].forEach((q) => search(q));
const track = throttle((y) => console.log("scroll:", y), 1000);
[0, 40, 90].forEach((y) => track(y));
// scroll: 0
// search: dune
```

```javascript
// Template 6: build one function from small ones
const pipe = (...fns) => (value) => fns.reduce((acc, fn) => fn(acc), value);
const curry = (fn) => function curried(...args) {
  return args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more);
};

const inStock = (books) => books.filter((b) => b.stock > 0);
const cheaperThan = curry((max, books) => books.filter((b) => b.price < max));
const titles = (books) => books.map((b) => b.title);

const books = [
  { title: "Dune", price: 12, stock: 3 },
  { title: "Emma", price: 9, stock: 0 },
  { title: "Ulysses", price: 15, stock: 2 },
];
const cheapTitles = pipe(inStock, cheaperThan(14), titles);
console.log(cheapTitles(books));   // [ 'Dune' ]
```

```javascript
// Template 7 (browser code): one listener for a whole list, and safe output
const list = document.querySelector("#books");

list.addEventListener("click", (event) => {
  const row = event.target.closest("li[data-id]");   // also works for rows added later
  if (!row) return;
  console.log("clicked book", row.dataset.id);
});

function addBook(book) {
  const li = document.createElement("li");
  li.dataset.id = book.id;
  li.textContent = book.title;                       // text, never innerHTML
  list.append(li);
}
```

#### Decision playbook

Each line reads: **when you see this → use that, and watch out for this**.

1. **A value may be missing** → `??` and `?.`. Watch out: `?.` hides a bug when the value should always be there.
2. **Several independent requests** → `Promise.all`. Watch out: one failure rejects everything, and the other requests keep running.
3. **Some requests may fail** → `Promise.allSettled`. Watch out: it never rejects, so you must read each `status`.
4. **The first good answer from several servers** → `Promise.any`. Watch out: it rejects with an `AggregateError` only when all fail.
5. **A time limit** → `AbortSignal.timeout(ms)`. Watch out: the error name is `TimeoutError`, not `AbortError`.
6. **Search while typing** → debounce and abort. Watch out: abort before an early `return` from the cache.
7. **A cache** → `Map` with a size limit. Watch out: do not save failed answers.
8. **Data that belongs to an object** → `WeakMap`. Watch out: you cannot list its entries, and keys cannot be strings or numbers.
9. **A list in a new order** → `toSorted`. Watch out: without a compare function, numbers are sorted as text.
10. **A copy before a change** → spread for flat data, `structuredClone` for nested data. Watch out: `structuredClone` throws on functions.
11. **User text on the page** → `textContent`. Watch out: `innerHTML` does not run `<script>` tags but does run handlers such as `onerror`.
12. **Data kept in the browser** → `localStorage` for small settings, IndexedDB for large data. Watch out: any script on the page can read both, so never store a password there.
13. **Live updates from the server** → `EventSource` for one-way, `WebSocket` for two-way. Watch out: handle the reconnect, and re-send what was missed.
14. **A slow function** → profile, then fix the algorithm. Watch out: object shapes matter only in very hot code.
15. **A big file in Node.js** → `pipeline()` with streams. Watch out: a chunk can end in the middle of a line.

> **Diagram:** `cheat-promise-helper-choice` — Two questions choose the promise helper. Need every result? yes: may some fail? no → `Promise.all`, yes → `Promise.allSettled`. Need only the first? first success → `Promise.any`, first to finish either way → `Promise.race`.

#### Mistake-to-fix list

```text
  mistake                                 fix
  count || 10                             count ?? 10
  a == b                                  a === b
  x === NaN                               Number.isNaN(x)
  prices.sort()                           prices.toSorted((a, b) => a - b)
  ["1", "2"].map(parseInt)                ["1", "2"].map(Number)
  const copy = { ...order }  (nested)     const copy = structuredClone(order)
  items.forEach(async (i) => save(i))     for (const i of items) await save(i)
  const data = fetch(url)                 const data = await (await fetch(url)).json()
  fetch(url).then((r) => r.json())        check r.ok first
  el.innerHTML = title                    el.textContent = title
  setInterval(tick, 1000)                 const id = setInterval(tick, 1000); clearInterval(id) later
  button.onclick = cart.checkout          button.onclick = () => cart.checkout()
  catch (err) {}                          handle the known error, throw the rest
  typeof x === "object"  (null passes)    x !== null && typeof x === "object"
  users.find(...) inside orders.map(...)  build new Map(users.map((u) => [u.id, u])) first
```

#### Edge-case and debugging checklist

1. **Empty, one, many:** does it work for `[]`, one item and 100,000 items?
2. **Missing:** `null`, `undefined`, a missing key, an empty string.
3. **Numbers:** `0`, a negative number, a fraction, `NaN`, a number as text (`"12"`).
4. **Time:** a slow answer, no answer, two answers in the wrong order, a second click.
5. **Failure:** a 404, a 500, no network, broken JSON.
6. **When it breaks:** read the error name and the first line of the stack that is your own file. Then log the value just before that line.

The full lists are in [topic 51](#51-tips-and-pitfalls).

#### Easily Confused Terms

1. **`undefined` vs `null`:** `undefined` means nothing was set. `null` means you set "no value" on purpose.
2. **`==` vs `===`:** `==` converts the types first. `===` does not.
3. **`||` vs `??`:** `||` falls back on every falsy value. `??` falls back only on `null` and `undefined`.
4. **Parameter vs argument:** the parameter is the name in the function definition. The argument is the value you pass in the call.
5. **Assign again vs change:** `const` forbids `list = []`. It allows `list.push(1)`.
6. **Shallow copy vs deep copy:** a shallow copy shares the inner objects. A deep copy shares nothing.
7. **`slice` vs `splice`:** `slice` returns a part and leaves the array alone. `splice` removes or inserts in place.
8. **`for...in` vs `for...of`:** `in` walks over keys, also inherited ones. `of` walks over the values of an iterable.
9. **Iterable vs iterator:** an iterable can hand out an iterator (an array, a `Map`). The iterator is the object with `next()`.
10. **`call`, `apply`, `bind`:** `call` and `apply` run the function now with a chosen `this`. `apply` takes the arguments as an array. `bind` returns a new function for later.
11. **`prototype` vs `__proto__`:** `Dog.prototype` is the object that instances made by `new Dog()` link to. `dog.__proto__` is that link, seen from the instance.
12. **Microtask vs task:** a microtask (a promise callback) runs right after the current code. A task (a timer, a click) waits for its turn in the loop.
13. **Concurrent vs parallel:** concurrent means several jobs are in progress and take turns on one thread. Parallel means they run at the same moment on several threads (workers).
14. **Debounce vs throttle:** debounce runs once after the events stop. Throttle runs at a steady pace while they continue.
15. **`Promise.race` vs `Promise.any`:** `race` takes the first to finish, also a failure. `any` takes the first success.
16. **Default export vs named export:** a module has at most one default export, and the importer chooses its name. Named exports are imported by their exact name in braces.
17. **ESM vs CommonJS:** `import` and `export` against `require` and `module.exports`.
18. **Engine vs runtime:** the engine (V8) runs the language. The runtime (a browser, Node.js) adds timers, `fetch`, the DOM or files.
19. **`dependencies` vs `devDependencies`:** needed to run the app, or needed only to build and test it.
20. **`localStorage` vs `sessionStorage` vs cookie:** `localStorage` stays until it is deleted. `sessionStorage` ends with the tab. A cookie is also sent to the server with every request.
21. **Escaping vs sanitising:** escaping turns `<` into harmless text. Sanitising keeps HTML but removes the dangerous parts.
22. **Server-sent events vs WebSocket:** one-way from server to page, or two-way.

#### Practice tasks

Build each one in the bookshop. Write the simple version first, then handle the edge cases.

1. **Cart total.** Write `total(items)` for items with `price` and `qty`, in whole cents. Test it with an empty cart ([topic 8](#8-arrays-and-methods)).
2. **Group orders.** From a list of orders, build a `Map` from user to the sum of their totals ([topic 27](#27-map-set-weak-collections)).
3. **Counter with a closure.** Write `makeCounter()` whose `count` cannot be changed from outside ([topic 19](#19-scope-chain-and-closures)).
4. **Predict the order.** Mix `console.log`, `setTimeout`, `queueMicrotask` and `await` in ten lines. Write down the output before you run it ([topic 33](#33-event-loop)).
5. **Load three books at once.** Use `Promise.allSettled` and show a message for each one that failed ([topic 35](#35-promises-in-depth)).
6. **Limit of two.** Load 20 prices with at most two requests at the same time. Start from template 2.
7. **The live search.** Rebuild the case study from memory: debounce, abort, cache, time limit ([topic 48](#48-case-study)).
8. **LRU cache.** Give the search cache a maximum of 50 entries and test which entry is dropped.
9. **Count errors in a log.** Stream a file line by line in Node.js and count the lines with "ERROR" ([topic 44](#44-nodejs-essentials)).
10. **Test with a fake clock.** Write a `throttle` and test it with `mock.timers` ([topic 45](#45-tooling-testing-debugging)).
11. **Find the leak.** Add a `resize` listener each time a dialog opens, find it with two heap snapshots, then fix it with an `AbortController` ([topic 41](#41-memory-and-gc)).
12. **A price pipeline.** Build `pipe(inStock, cheaperThan(14), titles)` from template 6 and add a step that sorts by price.

#### Where to Go Next

1. [JavaScript Crash Course](javascript-crash-course.html): the fast 30-topic overview and single-page cheat sheet for quick revision.
2. [Programming Languages Catalog](../programming-languages.html): the other language courses on TechToday, such as Python.
3. [React Stack course](../../react-stack/react-stack-course.html): build user interfaces with the JavaScript you learned here.
4. [MERN Stack course](../../mern-stack/mern-stack-course.html): the same bookshop as a full application with Node.js, Express, MongoDB and React.
5. [Web Security course](../../web-security/web-security-course.html): attacks on web pages and how to stop them.
6. [ECMAScript Language Specification](https://tc39.es/ecma262/): the exact rules of the language. Best for settling what "really" happens in an edge case.
7. [TC39 finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md): which feature belongs to which edition, and what comes next.
8. [MDN JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference): every built-in object and method, with examples and browser support.
9. [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide): longer chapters that explain a subject from start to end.
10. [Node.js 26 API documentation](https://nodejs.org/docs/latest-v26.x/api/): every built-in module, its options, and the version that added each feature.
11. [Node.js release schedule](https://github.com/nodejs/Release#release-schedule): which lines are supported, and until when.
12. [WHATWG HTML Standard: event loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops): the exact order of tasks, microtasks and rendering in browsers.
13. [V8 blog](https://v8.dev/blog): how the engine of Chrome and Node.js works inside, and what is new in it.
14. [The Modern JavaScript Tutorial (javascript.info)](https://javascript.info/): a well-known tutorial with exercises, good for a second explanation of a topic.

