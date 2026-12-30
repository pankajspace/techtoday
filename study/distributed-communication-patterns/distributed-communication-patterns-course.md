<!--
Source: distributed-communication-patterns-course.html
Title: Distributed Communication Patterns Course | TechToday
Description: One complete course in distributed communication — Basic fundamentals (partial failure, sync vs async, REST/gRPC/GraphQL, discovery, timeouts, retries, idempotency, circuit breakers, queues, outbox, sagas, SSE, WebSockets, webhooks) through Advanced internals (TCP/HTTP/3, wire formats, service mesh, mTLS zero trust, Kafka logs, CDC, CQRS, durable execution, Raft consensus, clocks, tracing, and chaos testing).
-->

<a id="distributed-communication-patterns-course"></a>

# Distributed Communication Patterns

Updated on 29 Dec 2026

The moment your code makes a call that leaves the process, everything you knew about function calls stops being true. Start with **Basic** (Topics 1–15) for the everyday patterns every backend engineer reaches for weekly, then move to **Advanced** (Topics 16–46) for wire internals, production failure modes, zero-trust security, consensus, and operations. Press **Play** on any animation to watch the mechanism move step by step.

> **Key idea**
>
> Every pattern on this page answers one question: **how do you build something dependable out of components that can be slow, can be down, and can never tell you which?** Timeouts, retries, idempotency keys, circuit breakers, queues, outboxes, and sagas are not unrelated tools. They are answers to that single question, and each one buys reliability with a currency you must be willing to spend: latency, duplication, staleness, or complexity.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [The Third Outcome & Partial Failure](#1-the-third-outcome)
2. [Synchronous vs Asynchronous Communication](#2-sync-vs-async)
3. [REST, gRPC & GraphQL Essentials](#3-rest-grpc-graphql)
4. [Service Discovery & Load Balancing Basics](#4-discovery-and-load-balancing)
5. [Timeouts & Deadlines](#5-timeouts-and-deadlines)
6. [Retries, Exponential Backoff & Jitter](#6-retries-and-backoff)
7. [Idempotency Keys](#7-idempotency-keys)
8. [Circuit Breakers, Bulkheads & Rate Limiting](#8-circuit-breakers-and-bulkheads)
9. [Queues, Topics & Competing Consumers](#9-queues-and-topics)
10. [Delivery Guarantees, Ordering & Dead Letters](#10-delivery-and-ordering)
11. [The Dual Write Problem & Transactional Outbox](#11-dual-write-and-outbox)
12. [Sagas & Compensating Transactions](#12-sagas)
13. [Polling, Server-Sent Events (SSE) & WebSockets](#13-polling-sse-websockets)
14. [Webhooks & Async Request-Reply](#14-webhooks-and-async-request-reply)
15. [Basic Recap](#15-basic-recap)

**Advanced**

16. [The Coupling Spectrum & Remote Call Semantics](#16-coupling-spectrum)
17. [Transports Deep Dive: TCP, HTTP/1.1, HTTP/2 & HTTP/3](#17-transports-deep-dive)
18. [Serialization Formats: JSON, Protobuf, Avro & FlatBuffers](#18-serialization-formats)
19. [Schema Evolution & Compatibility](#19-schema-evolution)
20. [API Versioning & Deprecation Strategies](#20-api-versioning)
21. [REST, gRPC & GraphQL Under the Hood](#21-rest-grpc-graphql-internals)
22. [Service Discovery & Load Balancing Internals](#22-discovery-and-lb-internals)
23. [API Gateways, BFFs & Service Meshes](#23-gateways-bff-mesh)
24. [Service-to-Service Security & Zero Trust](#24-service-security-zero-trust)
25. [Deadline Propagation, Hedging & Tail Latency](#25-deadline-propagation-hedging)
26. [Retry Budgets, Adaptive Concurrency & Load Shedding](#26-retry-budgets-and-shedding)
27. [Distributed Idempotency & Deduplication Internals](#27-idempotency-internals)
28. [Circuit Breakers, Health Checks & Failure Detection](#28-breakers-and-health-checks)
29. [Log-Based Streaming Internals](#29-log-based-streaming)
30. [Delivery Semantics, Partition Ordering & Replay](#30-delivery-ordering-replay)
31. [Backpressure & End-to-End Flow Control](#31-backpressure-flow-control)
32. [Transactional Outbox, CDC & Debezium Internals](#32-outbox-and-cdc-internals)
33. [Event-Driven Architecture, CQRS & Read Models](#33-eda-and-cqrs)
34. [Sagas, Two-Phase Commit & Durable Execution](#34-sagas-2pc-durable-execution)
35. [Service Composition & Distributed Caching](#35-composition-and-caching)
36. [Polling, Long Polling & Cursor Design](#36-polling-and-long-polling)
37. [Server-Sent Events (SSE) Internals & Resumption](#37-sse-internals)
38. [WebSockets at Scale](#38-websockets-at-scale)
39. [Webhooks & Async Request-Reply in Production](#39-webhooks-and-async-reply-prod)
40. [Consensus, Quorums & Leader Election](#40-consensus-quorums-raft)
41. [Time, Clocks & Causality](#41-time-clocks-causality)
42. [Observability: Distributed Tracing, Context Propagation & RED](#42-observability-tracing)
43. [Testing Distributed Communication: Contracts, Chaos & Fault Injection](#43-testing-contracts-chaos)
44. [Case Study: Selling the Last Concert Seats](#44-case-study)
45. [How to Approach Different Kinds of Communication Problems](#45-how-to-approach)
46. [Mental Models & Visualisation Guide](#46-mental-models)
47. [Tips, Heuristics & Common Pitfalls](#47-tips-and-pitfalls)
48. [Cheat Sheet, Templates & Where to Go Next](#48-cheat-sheet)
---

<a id="basic"></a>

## Basic

The fundamental communication patterns every backend engineer uses weekly — mental models first, runnable code second, so you can build reliable services before diving into wire internals.

<a id="unit-1"></a>

## Unit 1 — Calling Another Service

The prerequisite mental model of partial failure, choosing whether to wait for an answer, picking an API style, and finding a healthy instance to call.

<a id="1-the-third-outcome"></a>

## 1. The Third Outcome & Partial Failure

### Theory

- **In-process call** `~1 ns` <!-- great -->
- **Same-DC RPC** `~0.5 ms` <!-- good -->
- **Cross-region RPC** `~70 ms` <!-- ok -->
- **Remote outcomes** `3 (not 2)` <!-- bad -->

Before any pattern makes sense you need one idea. A local function call has two outcomes: it returns, or it throws. A **remote** call has three: it returns, it fails, or **you never find out**. That third outcome does not exist inside a process, cannot be eliminated, and every pattern in this course is machinery for surviving it.

> **Analogy** 📮
>
> **Picture it — posting a cheque with no tracking**
>
> You post a cheque and hear nothing for a week. Did it get lost on the way there? Did it arrive and get lost in their office? Did they cash it and the receipt got lost on the way back? *You cannot tell.* And the decision you have to make — send another cheque or not — is exactly the decision your HTTP client makes on every timeout, dozens of times a second.

> **Interactive animation:** `partial-failure` — rendered by the page script in the HTML version.

Notice what went wrong there. Nobody wrote a bug. The server did its job, the network dropped one packet out of billions, and the client did the textbook thing. The double charge is an emergent property of a correct client talking to a correct server over an imperfect wire.

Beyond the third outcome, the network changes your arithmetic. Availability **multiplies** across a synchronous call chain, while latency **adds up**:

```python
# Availability multiplies across 4 serial services (each 99.9% available).
availabilities = [0.999, 0.999, 0.999, 0.999]
chain_avail = 1.0
for a in availabilities:
    chain_avail *= a

downtime_mins = (1 - chain_avail) * 30 * 24 * 60
print(f"chain availability: {chain_avail:.4%}")   # chain availability: 99.6006%
print(f"monthly downtime:   {downtime_mins:.1f} min")   # monthly downtime:   172.5 min
```

#### When to Use It & How to Approach Problems with It

1. **A remote call timed out?** Treat the result as unknown, not as failed. The server may have done the work and only the reply got lost.
2. **Drawing a new call between services?** Write down three outcomes: it works, it fails, you never find out. Decide what the code does in each.
3. **Before you retry a write:** ask whether running it twice does harm. If it does, give it a key first, see [topic 7](#7-idempotency-keys).
4. **A long chain of synchronous calls?** Availability multiplies and latency adds. Cut the dependencies the user does not need right now.

<a id="1-1-where-the-reply-gets-lost"></a>

#### Four places where the reply can get lost

"I got no answer" is one symptom with four causes. The client sees the same thing in all four, but in two of them the money has moved:

```text
What happened                          Client sees        Was the card charged?
1. request lost on the way             timeout            no
2. server crashed before the commit    reset or timeout   no
3. server crashed after the commit     reset or timeout   YES
4. reply lost on the way back          timeout            YES
```

> **Diagram:** `third-outcome` — Same Timeout, Two Different Truths. Left: the request is lost, the ledger is empty, the client times out. Right: the charge is committed, the reply is lost, the client times out. The client cannot tell which one happened.

Because you cannot tell, a remote write needs a third branch next to "success" and "failure":

1. **Ask** — If the server offers a lookup by *your* id (order id, idempotency key), read the state first.
2. **Repeat safely** — If the server accepts an idempotency key ([topic 7](#7-idempotency-keys)), send the same request with the same key again.
3. **Record "unknown"** — If neither is possible right now, save the operation as `UNKNOWN` and let a background job settle it. Never show "payment failed" for a payment whose result you do not know.

- **Strength — explicit failure boundaries** — Once you accept that every remote arrow can hang or vanish, you design timeouts, retries, and idempotency upfront instead of discovering them at 3 a.m.
- **Weakness — grey failure is harder than crashes** — A dead service returns connection-refused in 1 ms. A slow service answering in 30 seconds holds your threads, sockets, and memory hostage until your own service tips over.

> **Warning**
>
> **A timeout is not an error.** A `400` or `409` is an answer: the server looked at the request and refused it. A timeout is *no answer* — the request may never have arrived, may have failed, or may have completely succeeded. A `502` or `504` from a proxy is just as unclear, and even a `500` can arrive after part of the work was saved. Code that reads "no answer" as "it failed" is code that double-charges people.

### Questions

1. Explain why checkout availability fell below each service's SLA

A checkout service calls four downstream microservices synchronously, each with a 99.9% SLA. Product asks why checkout only hit 99.6% availability this month. Explain why and what you would change.

#### 1. Cut Non-Critical Dependencies **Availability multiplies**

When calls are chained synchronously, availability multiplies: `0.999^4 = 99.60%`, turning 43 minutes of monthly downtime per service into 172.5 minutes for the user. Latency gets worse too: a request is slow whenever *any* of the four calls is slow, so about 4% of requests (`1 - 0.99^4`) meet at least one p99. The fix is architectural, not tuning timeouts: remove non-critical dependencies (recommendations, analytics, email) from the synchronous request path by publishing an event or degrading gracefully with cached defaults.

2. A payment call timed out. Why is marking the order FAILED wrong?

A payment call timed out. A teammate wants to catch the exception, set the order to `FAILED` and show "Please try again". What goes wrong, and what should the code do?

#### 1. Treat Timeouts as Unknown **Risk of double charge**

The timeout may hide a charge that succeeded. If the order becomes `FAILED`, the customer pays again with a *new* order, and you now have two charges, one of them without an order. The code must separate "the bank said no" from "I do not know":

```python
class Timeout(Exception): pass

def settle(charge, lookup, attempts=3):
    """charge() and lookup() both use the same payment id, minted before the first call."""
    for _ in range(attempts):
        try:
            return charge()                 # "PAID" or "DECLINED" are both real answers
        except Timeout:
            try:
                state = lookup()            # ask: did the charge arrive?
                if state != "NOT_FOUND":
                    return state
            except Timeout:
                pass                        # still unknown: go round again with the SAME id
    return "UNKNOWN"                        # a background job settles it later; never "FAILED"

def fails(): raise Timeout()

print(settle(lambda: "DECLINED", fails))    # DECLINED
print(settle(fails, lambda: "PAID"))        # PAID
print(settle(fails, fails))                 # UNKNOWN
```

```javascript
class Timeout extends Error {}

// charge() and lookup() both use the same payment id, minted before the first call.
async function settle(charge, lookup, attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await charge();                  // "PAID" or "DECLINED" are both real answers
    } catch (error) {
      if (!(error instanceof Timeout)) throw error;
      try {
        const state = await lookup();         // ask: did the charge arrive?
        if (state !== "NOT_FOUND") return state;
      } catch (again) {
        if (!(again instanceof Timeout)) throw again;   // still unknown: go round with the SAME id
      }
    }
  }
  return "UNKNOWN";                           // a background job settles it later; never "FAILED"
}

const fails = async () => { throw new Timeout(); };

console.log(await settle(async () => "DECLINED", fails));   // DECLINED
console.log(await settle(fails, async () => "PAID"));       // PAID
console.log(await settle(fails, fails));                    // UNKNOWN
```

On the screen, `UNKNOWN` becomes "We are confirming your payment", not an error with a "Pay again" button. One trap remains: `NOT_FOUND` right after a timeout may only mean that the first request is still on its way, so a repeat must carry the same payment id.

> **Interactive animation:** `q-1-timeout-unknown`

<a id="2-sync-vs-async"></a>

## 2. Synchronous vs Asynchronous Communication

### Theory

- **Sync latency** `sum of chain` <!-- ok -->
- **Sync availability** `product of chain` <!-- bad -->
- **Async latency** `1 broker write` <!-- great -->
- **Async consistency** `eventual` <!-- ok -->

This is the first and biggest fork in the road, and it is not a technology choice — it is a choice about **who waits**. In a synchronous call the caller holds a connection open until the work is finished. In an asynchronous one the caller hands the work to a broker, gets an acknowledgement, and returns immediately.

> **Analogy** ☕
>
> **Picture it — a coffee shop**
>
> *Synchronous* is the barista taking your order, making the drink, and handing it over before serving the next customer. Simple, and the queue moves only as fast as the slowest drink. *Asynchronous* is the cashier writing your name on a cup and putting it on the rail: the till keeps moving, three baristas work in parallel, and you learn your drink is ready later. The second design serves far more people — and introduces a state the first never had: **paid for, not yet made**.

> **Interactive animation:** `sync-vs-async` — rendered by the page script in the HTML version.

```python
# Compare user-facing wait time when non-critical work moves off the request path.
def sync_checkout(steps_ms):
    return sum(steps_ms.values())

def async_checkout(sync_ms, queued_ms):
    return sum(sync_ms.values()), sum(queued_ms.values())

print("sync total ms:", sync_checkout({"charge": 120, "email": 400, "analytics": 250}))   # sync total ms: 770
print("async (user_wait, bg_work):", async_checkout({"charge": 120, "enqueue": 5}, {"email": 400, "analytics": 250}))   # async (user_wait, bg_work): (125, 650)
```

> **Diagram:** `sync-vs-async-wait` — A Queue Cuts the User's Wait from 770 ms to 125 ms. Synchronous: charge 120 ms → email 400 ms → analytics 250 ms, the user waits 770 ms. With a queue: charge 120 ms → enqueue 5 ms → `202 Accepted` at 125 ms; email and analytics (650 ms) run later in the workers and nobody waits for them.

#### When to Use It & How to Approach Problems with It

1. **Start with one question:** who has to wait? If the caller needs the answer now, call directly. If an acknowledgement is enough, hand the work to a broker.
2. **Seeing `await` in the code?** The thread is free, but the caller still waits. If the other service is down, your request still fails.
3. **One slow step inside a fast request?** Do the quick local write, answer with `202 Accepted`, and let a worker do the rest.
4. **Moving work behind a queue?** Plan for the new state, accepted but not done. Save a pending record first so a read does not return "not found".

<a id="2-1-await-is-not-async-messaging"></a>

#### `await` does not make communication asynchronous

The word "async" is used for two different things, and mixing them up is a common interview mistake:

1. **Asynchronous code** (`await fetch(...)`, `async def`) — The *thread* is free while it waits, so one process can hold thousands of open calls. The *caller* still waits for the answer. If the other service is down, your request fails.
2. **Asynchronous communication** (queue, topic, webhook) — The caller does not wait for the result at all. The other service can be down for an hour and your request still succeeds.

```text
await fetch("/charge")        thread free: yes    needs the other side up: yes    result now: yes
queue.send("charge", order)   thread free: yes    needs the other side up: no     result now: no
```

> **Diagram:** `await-vs-queue-outage` — Payments Is Down: await fetch Fails, queue.send Still Works. Left: order API → `await fetch("/charge")` → payments is down → the thread is free, but the request fails. Right: order API → `queue.send` → the queue keeps the message → payments reads it when it is back → the request succeeds.

Non-blocking code raises the number of requests one server can hold. Only asynchronous communication removes the other service from your availability product.

- **Strength — synchronous is simple when you need the answer** — Prices, auth checks, seat holds, and login cannot proceed without the result. A queue only adds machinery around a wait you still have to do.
- **Strength — asynchronous isolates latency and outages** — Sending emails, building thumbnails, indexing search, and emitting audit logs should never slow down or break the user's request.
- **Weakness — the sync trap** — "It is only one more call" is how a 200 ms endpoint becomes a 2 s endpoint over eighteen months, one reasonable pull request at a time.
- **Weakness — the async trap** — Eventual consistency is a *product* problem as much as an engineering one. Someone has to design what the screen shows while the order exists but is not yet confirmed.

> **Warning**
>
> **Do not put a queue in front of a synchronous UX.** If the user stares at a spinner waiting for a worker to finish, you have built a synchronous call with extra hops, worse debugging, and harder backpressure.

### Questions

1. Profile photo upload: what is synchronous and what is asynchronous?

A user uploads a profile photo. What happens synchronously, and what happens asynchronously?

#### 1. Synchronous Fast Path, Async Fan-Out **202 Accepted first**

Split by what the user must see before the request can return. They must see that the upload *succeeded* — so storing the original file in object storage, updating the user record to `processing`, and returning `202 Accepted` with the original URL is synchronous. Everything derived from it is asynchronous: generating five thumbnail sizes, running content moderation, stripping EXIF metadata, and notifying followers. The key product decision is the intermediate state: serve the original scaled in CSS or show a shimmer until the thumbnail event lands.

```python
def upload_photo(user_id, file_bytes, storage, outbox):
    key = f"users/{user_id}/original.jpg"
    storage[key] = len(file_bytes)
    outbox.append({"topic": "photo.uploaded", "user_id": user_id, "key": key})
    return {"status": 202, "state": "processing", "url": f"https://cdn.example/{key}"}

storage, outbox = {}, []
resp = upload_photo("u-42", b"jpeg-bytes", storage, outbox)
print(resp["status"], resp["state"])   # 202 processing
print("queued events:", len(outbox))   # queued events: 1
```

```javascript
function uploadPhoto(userId, fileBytes, storage, outbox) {
  const key = `users/${userId}/original.jpg`;
  storage[key] = fileBytes.length;
  outbox.push({ topic: "photo.uploaded", userId, key });
  return { status: 202, state: "processing", url: `https://cdn.example/${key}` };
}

const storage = {}, outbox = [];
const resp = uploadPhoto("u-42", "jpeg-bytes", storage, outbox);
console.log(resp.status, resp.state);   // 202 processing
console.log("queued events:", outbox.length);   // queued events: 1
```

2. Fix "Order not found" after moving order creation behind a queue

A team moved "create order" behind a queue. The API now answers in 20 ms, but users who are sent to `/orders/123` often see "Order not found". What happened, and how do you fix it without going back to the slow version?

#### 1. Write Pending, Queue Slow Work **One fast local insert**

The API returned before anything the user can look at existed. The row for order 123 is written by a worker, perhaps 300 ms later, and the browser is faster than the worker. The team made the *wrong half* asynchronous.

1. **Write the order synchronously** with status `PENDING`. This is one fast local insert, and the user's next page needs it.
2. **Queue only the slow work** (charge, reserve stock, send mail). Insert the event in the same transaction as the order row ([topic 11](#11-dual-write-and-outbox)), so neither can exist without the other.
3. **Show the state honestly** — the page says "We are processing your order" and updates by polling or SSE ([topic 13](#13-polling-sse-websockets)) when the status changes.
4. **Do not read from a lagging replica** straight after the write. Route the first reads of that user to the primary database, or return the full order in the `POST` response.

The rule: everything the *next screen* reads must be committed before you answer. Everything else can go to the queue.

> **Interactive animation:** `q-2-pending-order`

<a id="3-rest-grpc-graphql"></a>

## 3. REST, gRPC & GraphQL Essentials

### Theory

- **REST + JSON** `universal edge` <!-- great -->
- **gRPC + Protobuf** `~4x smaller` <!-- great -->
- **GraphQL** `client-shaped` <!-- good -->

Once you decide to make a synchronous call, you pick a style. All three run over HTTP; they differ in *who decides the shape of the response* and *how much the two ends must agree in advance*.

> **Analogy** 🍽️
>
> **Picture it — three ways to order dinner**
>
> *REST* is a printed menu of fixed dishes (`GET /orders/4471`). *gRPC* is a kitchen ticket in shorthand between waiters and chefs — compact, strict, and typed, not meant for guests to read directly. *GraphQL* is a build-your-own bowl where the guest lists the exact ingredients they want in one trip.

> **Diagram:** `api-style-shapes` — The Server, the .proto File or the Client Decides the Shape. REST: `GET /orders/A-4471` → the whole order as JSON with 5 fixed keys, decided by the server. gRPC: `GetOrder("A-4471")` → an `Order` message with 4 typed fields, decided by the shared `.proto` file. GraphQL: `{ order { status totalMinor } }` → only `status` and `totalMinor`, decided by the client.

> **Interactive animation:** `rpc-modes` — rendered by the page script in the HTML version.

The wire encoding is where most of the internal performance gap lives: JSON repeats field names on every message, while Protobuf sends compact numeric tags and binary values.

> **Diagram:** `json-name-vs-proto-tag` — JSON Sends the Name total_minor, Protobuf Sends the Number 3. JSON: `"total_minor"` (13 bytes) + `:` + `8210` (4 digits) = 18 bytes. Protobuf: `18` (field number 3) + `92 40` (the value 8210) = 3 bytes. The name stays in the `.proto` file on both sides.

> **Interactive animation:** `wire-formats` — rendered by the page script in the HTML version.

```python
import json, struct

# Same order serialized as JSON text vs a compact binary layout.
order_json = json.dumps({
    "order_id": "A-4471", "status": "paid", "total_minor": 8210, "currency": "GBP"
}).encode()
order_bin = struct.pack("!6sBq3s", b"A-4471", 2, 8210, b"GBP")

print("json bytes:", len(order_json))                   # json bytes: 80
print("binary bytes:", len(order_bin))                  # binary bytes: 18
print(f"ratio: {len(order_json) / len(order_bin):.1f}x")   # ratio: 4.4x
```

```javascript
// Same order serialized as JSON text vs a compact binary layout.
const orderJson = Buffer.from(JSON.stringify({
  order_id: "A-4471", status: "paid", total_minor: 8210, currency: "GBP",
}));

const orderBin = Buffer.alloc(18);
orderBin.write("A-4471", 0);           // bytes 0-5: order id
orderBin.writeUInt8(2, 6);             // byte 6: status number (2 = paid)
orderBin.writeBigInt64BE(8210n, 7);    // bytes 7-14: amount
orderBin.write("GBP", 15);             // bytes 15-17: currency

console.log("json bytes:", orderJson.length);     // json bytes: 73
console.log("binary bytes:", orderBin.length);    // binary bytes: 18
```

**The same contract, three ways**

```proto
syntax = "proto3";
package orders.v1;

service Orders {
  rpc GetOrder(GetOrderRequest) returns (Order);
  rpc WatchOrder(GetOrderRequest) returns (stream OrderEvent);
}

message GetOrderRequest {
  string order_id = 1;
}

message Order {
  string order_id    = 1;
  string status      = 2;   // never renumber a tag
  int64  total_minor = 3;
  string currency    = 4;
  reserved 5;               // 5 was 'legacy_total', do not reuse
}
```

```json
{
  "id": "A-4471",
  "status": "paid",
  "total_minor": 8210,
  "currency": "GBP",
  "_links": { "cancel": "/v1/orders/A-4471/cancellation" }
}
```

```graphql
# GraphQL: the CLIENT chooses the exact fields in one round trip
query {
  order(id: "A-4471") {
    status
    totalMinor
    customer { name tier }
    items { sku qty }
  }
}
```

#### When to Use It & How to Approach Problems with It

1. **Who calls you?** Outside clients fit REST, internal services fit gRPC, and screens that each need different fields fit GraphQL.
2. **The caller's code must react to a failure?** Put it in the style's own signal, such as an HTTP status or a gRPC code, not in a sentence.
3. **Tempted to send `200 OK` with an error in the body?** Don't. Monitors and callers read it as success.
4. **Using GraphQL?** Count entries in the `errors` array. A monitor that only watches 5xx sees nothing.

<a id="3-1-errors-are-part-of-the-contract"></a>

#### Errors are part of the contract

A caller has to decide by *program*, not by reading a sentence, whether to retry, fix the input, or give up. Each style has its own place for that signal:

1. **REST** — The HTTP status code carries the class (`4xx` your fault, `5xx` our fault). Details go in the body. The standard body format is **Problem Details** (RFC 9457), sent as `application/problem+json`.
2. **gRPC** — One of 17 fixed codes. `UNAVAILABLE` is the usual "try again", `INVALID_ARGUMENT` means "never retry this", `DEADLINE_EXCEEDED` means "unknown", as in [topic 1](#1-the-third-outcome).
3. **GraphQL** — Usually HTTP `200` with an `errors` array next to partial `data`. A monitor that only counts `5xx` sees nothing, so count GraphQL errors separately.

```json
{
  "type": "https://api.example.com/problems/insufficient-funds",
  "title": "Insufficient funds",
  "status": 409,
  "detail": "Balance is 30.00 GBP, the order costs 82.10 GBP.",
  "instance": "/orders/A-4471/payment",
  "balance_minor": 3000
}
```

`type`, `title`, `status`, `detail` and `instance` are the standard fields; `balance_minor` is an extension of your own. Clients branch on `type`, which never changes, and never on `title`, which may be translated.

- **Strength — REST wins at the public edge** — Cacheable by URL, debuggable with `curl`, understood by every proxy and developer, and works without shared code generation.
- **Strength — gRPC wins between your own services** — Strongly typed generated clients, HTTP/2 multiplexing and streaming, built-in deadlines/cancellation, and ~4× smaller payloads.
- **Strength — GraphQL wins for varied UI clients** — When iOS, Android, and web dashboards each need different slices of the same graph, one flexible query beats maintaining three bespoke endpoints.
- **Weakness — hidden costs of gRPC and GraphQL** — gRPC is awkward from browsers (requires grpc-web or a gateway) and uncacheable by HTTP caches. GraphQL shifts query cost to runtime, inviting N+1 storms unless you enforce DataLoader batching, depth limits, and cost budgets.

> **Warning**
>
> **Your real contract is the schema, and it will outlive your code.** During every rolling deploy, v1 and v2 are live at the same time. Add optional fields with defaults, never reuse or retype a protobuf field number, and test compatibility in CI.

> **Interactive animation:** `schema-evolution` — rendered by the page script in the HTML version.

### Questions

1. Choose an API style for each part of an e-commerce platform

You are building a new e-commerce platform with a web storefront, mobile apps, public partner webhooks/APIs, and 12 internal backend services. Which API style goes where?

#### 1. Match Style to Caller **REST outside, gRPC inside**

Use **REST + JSON** for the public partner API (universal tooling, HTTP caching, no SDK required). Use **gRPC + Protobuf** for internal east-west calls between the 12 backend services (strict contracts, low serialization CPU, built-in deadline propagation, streaming). Put a **GraphQL** (or BFF) aggregation layer at the edge for the web and mobile clients if their screen data shapes diverge rapidly, backed by DataLoader and query-depth limits.

2. Name four things that `200 OK` with errors in the body breaks

An API answers every request with `200 OK` and puts problems into the body: `{"success": false, "error": "insufficient funds"}`. Name four things this breaks.

#### 1. Honour HTTP Status Codes **Failures look like successes**

1. **Retries** — Generic clients, gateways and meshes look at the status code. They will never retry a temporary failure, because it looks like a success.
2. **Monitoring** — The error-rate graph stays at 0% during an outage. So do the circuit breaker and the load balancer's outlier detection ([topic 22](#22-discovery-and-lb-internals)), because both count `5xx`.
3. **Caching** — `200` responses to `GET` may be stored. A CDN can serve "insufficient funds" to everybody for the next minute.
4. **Client code** — `fetch` users check `response.ok`, generated clients deserialize the success type. Every caller must know about your private rule, and somebody will forget it.

The repair is a status code plus a machine-readable body: `400` invalid input, `401`/`403` identity and permission, `404` missing, `409` conflict with the current state, `422` understood but not acceptable, `429` slow down, `503` temporary. Add an RFC 9457 body with a stable `type`. Existing clients still parse `success: false`, so ship the change in a new version ([topic 20](#20-api-versioning)), or keep the old field for a while.

> **Interactive animation:** `q-3-hidden-errors`

<a id="4-discovery-and-load-balancing"></a>

## 4. Service Discovery & Load Balancing Basics

### Theory

- **Discovery** `a freshness problem` <!-- ok -->
- **Round robin** `counts turns` <!-- ok -->
- **Least connections** `counts work` <!-- great -->
- **Consistent hash** `keeps caches warm` <!-- good -->

"Call the orders service" hides two questions. *Where is it?* — containers are ephemeral and their IP addresses change every deploy. And *which instance?* — because there are eleven of them and they are rarely equally healthy.

> **Analogy** 🚕
>
> **Picture it — a taxi rank vs a live dispatch app**
>
> *Static config* is a phone number written on a sticky note — useless the day the driver changes numbers. *Service discovery* is the dispatch board showing which cars are on shift right now. *Round robin* hands fares to cars in strict order even if one driver is stuck in traffic; *least connections* hands the next fare to whoever has the fewest waiting passengers.

> **Interactive animation:** `service-discovery` — rendered by the page script in the HTML version.

> **Key idea**
>
> Discovery is not a lookup problem; it is a **freshness** problem. The window between "an instance died" and "callers stop sending it traffic" is `probe interval × failure threshold` plus DNS/cache TTL. During that window, callers send requests into a black hole.

> **Diagram:** `discovery-stale-window` — A Dead Instance Still Gets Traffic for 20 Seconds. Instance `10.0.2.9` crashes at 0 s → the registry's probes fail at 5 s, 10 s and 15 s → it is removed at 15 s → callers still use their cached list for 5 s more → only from 20 s on do all requests go to healthy instances.

Once you have a list of instances, you pick one. Round robin is the default everyone inherits, and it breaks whenever one instance is slower than its peers:

> **Diagram:** `rr-vs-least-conn` — Round Robin Counts Turns, Least Connections Counts Work. 30 requests in 3 seconds, server 2 needs 3 s per request, the others 40 ms. Round robin: 10 / 10 / 10, so 10 requests are stuck on server 2 and 1 of 3 users waits 3 seconds. Least connections: 15 / 1 / 14, because server 2 still holds its one request, so 1 of 30 users waits.

> **Interactive animation:** `load-balancing` — rendered by the page script in the HTML version.

```python
# Least-connections naturally steers traffic away from a slow instance.
def pick_least_conn(instances):
    return min(instances, key=lambda s: s["in_flight"])["name"]

pool = [
    {"name": "ord-1", "in_flight": 12},
    {"name": "ord-2", "in_flight": 2},
    {"name": "ord-3", "in_flight": 7},
]
print("least-conn pick:", pick_least_conn(pool))   # least-conn pick: ord-2
```

```javascript
// Least-connections naturally steers traffic away from a slow instance.
const pickLeastConn = (instances) =>
  instances.reduce((best, s) => (s.inFlight < best.inFlight ? s : best)).name;

const pool = [
  { name: "ord-1", inFlight: 12 },
  { name: "ord-2", inFlight: 2 },
  { name: "ord-3", inFlight: 7 },
];
console.log("least-conn pick:", pickLeastConn(pool));   // least-conn pick: ord-2
```

#### When to Use It & How to Approach Problems with It

1. **Errors for a few seconds after an instance dies?** Think freshness. Add up probe interval, failure threshold and DNS or cache TTL.
2. **p99 is high but health checks pass?** Look for one slow instance. Round robin keeps sending it work, so compare instances one by one.
3. **Every deploy causes 502 errors?** Make the old instance wait, then drain. It must keep serving until callers stop sending traffic.
4. **Choosing who picks the instance:** a balancer works with any client but adds a hop. Client-side picking needs a library that knows the list.

<a id="4-1-who-picks-the-instance"></a>

#### Who picks the instance?

1. **A load balancer in the middle** (nginx, an AWS ALB, Envoy) — The caller knows one address; the balancer knows the instances. Any client works without changes. The price is one more hop and one more thing that must be highly available.
2. **The client itself** — The client library gets the full list from discovery and picks. There is no extra hop, but every language needs a good library, and each client sees only its own traffic.
3. **DNS** — The name resolves to several addresses and the client takes one. Simple, but slow to change: old answers stay in caches, and DNS does not know which instance is busy.
4. **A Kubernetes Service** — You call `http://orders`. The name resolves to one virtual address, and rules on the node send each new *TCP connection* to a ready pod. This works well for short connections and badly for gRPC, which keeps one connection open for hours ([topic 17](#17-transports-deep-dive)).

> **Diagram:** `who-picks-the-instance` — A Balancer in the Middle Adds a Hop, a Client That Picks Needs a Library. Left: checkout → balancer (knows all 3 instances) → orders 1; any client works, but there is one more hop. Right: registry → list of 3 → checkout picks itself → orders 1; no extra hop, but every language needs a good library.

- **Strength — least-connections adapts to grey failure** — Because a slow server holds requests longer, its in-flight count rises and it automatically receives fewer new requests.
- **Weakness — round robin is blind to latency** — It sends identical traffic to a healthy 5 ms box and a struggling 500 ms box, pulling up fleet-wide p99.

> **Warning**
>
> **A shallow `/healthz` that only returns `200 OK` hides broken instances.** If an instance loses its database connection pool or hangs on GC pauses while `/healthz` still succeeds, the load balancer will happily keep feeding it live traffic.

### Questions

1. p99 tripled after a deploy but health checks pass. What do you suspect?

Your p50 latency is healthy after a deploy, but p99 tripled. Every instance passes its health check. What is your first hypothesis?

#### 1. Hunt the Grey Failure **One slow instance**

One instance (or a small subset) is *grey failing* — alive enough to pass a shallow `/healthz`, but slow due to noisy neighbours, CPU throttling, or a degraded connection pool. With round robin, that single instance receives `1/N` of all requests, leaving the median untouched while spiking p99. Check per-instance latency histograms, switch from round robin to least-connections (or EWMA), and add **outlier detection** to eject instances whose latency or error rate diverges from peers.

2. Every deploy causes a few seconds of 502 errors. Get to zero

Every time you deploy, users see a few seconds of `502` errors, although old pods stop only after new pods are ready. Why, and how do you get to zero errors?

#### 1. Wait, Then Drain **Sleep before shutdown**

Removing a pod is a race between two things that start at the same moment: the pod receives `SIGTERM`, and the news "do not send traffic to this pod" travels to every load balancer and node. If the process exits first, requests still arrive at a closed port.

```text
time    pod                               load balancers
0.0 s   SIGTERM arrives                   still have the pod in their list
0.1 s   process exits                     still sending  -> 502
2.0 s   -                                 list updated, errors stop

time    pod with a graceful stop          load balancers
0.0 s   preStop: wait 10 s, keep serving  still sending  -> 200
2.0 s   still serving                     list updated, no new requests
10 s    SIGTERM: finish open requests     -
11 s    exit                              -
```

1. **Wait before stopping.** A short `preStop` sleep keeps the pod serving until the news has arrived.
2. **Then drain.** On `SIGTERM`, stop accepting new connections, finish the open requests, close idle keep-alive connections, and only then exit.
3. **Give it enough time.** `terminationGracePeriodSeconds` must be longer than the sleep plus your slowest request, or Kubernetes sends `SIGKILL` in the middle.

```yaml
spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: orders
      lifecycle:
        preStop:
          sleep:
            seconds: 10
      readinessProbe:
        httpGet: { path: /ready, port: 8080 }
        periodSeconds: 5
```

> **Interactive animation:** `q-4-graceful-stop`

<a id="unit-2"></a>

## Unit 2 — Surviving Failure

Timeouts, retries, idempotency, circuit breakers, bulkheads, and rate limits — the everyday controls that turn the third outcome from an outage into a blip.

<a id="5-timeouts-and-deadlines"></a>

## 5. Timeouts & Deadlines

### Theory

- **No timeout** `wait forever` <!-- bad -->
- **Per-hop timeout** `wasted work` <!-- ok -->
- **Propagated deadline** `nothing wasted` <!-- great -->

A timeout is the only way to turn the third outcome ("I do not know") into a definite failure you can act on. Every remote call needs one — both a **connect timeout** and a **read timeout**. But setting independent per-hop timeouts across a chain of services creates a subtle bug: downstream services keep working long after the upstream caller has already given up.

> **Analogy** 🍽️
>
> **Picture it — a table that has already left**
>
> A table orders, waits twenty minutes, gives up, and walks out. Nobody tells the kitchen. The kitchen finishes cooking, plates the food, and the waiter carries it to an empty table — while eleven new tables wait for the same stove. **The wasted work is not the meal; it is the stove time.** A propagated deadline tells the kitchen when the table will walk out so it stops cooking the moment the clock runs dry.

> **Interactive animation:** `timeout-deadline` — rendered by the page script in the HTML version.

```python
# Propagate one absolute deadline across hops so late hops abort before wasting work.
def call_hop(name, work_ms, deadline_ms, now_ms):
    remaining = deadline_ms - now_ms
    if remaining < 50:
        return f"{name}: ABORTED (only {remaining}ms left)"
    if work_ms > remaining:
        return f"{name}: TIMED OUT after {remaining}ms"
    return f"{name}: OK ({work_ms}ms used, {remaining - work_ms}ms left)"

print(call_hop("pricing", 180, deadline_ms=500, now_ms=0))     # pricing: OK (180ms used, 320ms left)
print(call_hop("inventory", 290, deadline_ms=500, now_ms=180)) # inventory: OK (290ms used, 30ms left)
print(call_hop("shipping", 100, deadline_ms=500, now_ms=470))  # shipping: ABORTED (only 30ms left)
```

```javascript
// Propagate one absolute deadline across hops so late hops abort before wasting work.
function callHop(name, workMs, deadlineMs, nowMs) {
  const remaining = deadlineMs - nowMs;
  if (remaining < 50) return `${name}: ABORTED (only ${remaining}ms left)`;
  if (workMs > remaining) return `${name}: TIMED OUT after ${remaining}ms`;
  return `${name}: OK (${workMs}ms used, ${remaining - workMs}ms left)`;
}

console.log(callHop("pricing", 180, 500, 0));       // pricing: OK (180ms used, 320ms left)
console.log(callHop("inventory", 290, 500, 180));   // inventory: OK (290ms used, 30ms left)
console.log(callHop("shipping", 100, 500, 470));    // shipping: ABORTED (only 30ms left)
```

> **Diagram:** `deadline-budget` — One 500 ms Budget Shrinks at Every Hop. Pricing uses 180 ms, 320 ms are left. Inventory uses 290 ms, 30 ms are left. Shipping needs 100 ms, so it stops at once instead of starting.

#### When to Use It & How to Approach Problems with It

1. **Every remote call needs a limit.** Set a connect timeout and a read timeout. With `fetch`, pass `AbortSignal.timeout(ms)`.
2. **A downstream service is busy after the caller gave up?** Pass the remaining time down the chain, so each hop stops when the clock runs out.
3. **Choosing a number for a new dependency?** Look at its p99.9, add a margin, and check it fits inside what your own caller will wait.
4. **Sending a deadline to another machine?** Send the time that is left, not a timestamp, because the two clocks may disagree.

<a id="5-1-timeouts-in-node"></a>

#### Timeouts in real client code

`fetch` has no total timeout of its own, so you must give it a signal. `AbortSignal.timeout(ms)` covers the whole call, including reading the body. `AbortSignal.any` combines it with the signal of your own caller, so that a client that hangs up cancels the work below:

```javascript
import { createServer } from "node:http";

// A server that needs 300 ms, and a caller that allows 100 ms.
const server = createServer((req, res) => setTimeout(() => res.end("late"), 300));
await new Promise((ready) => server.listen(0, ready));
const url = `http://localhost:${server.address().port}/price`;

async function getPrice(budgetMs, callerSignal) {
  const signals = [AbortSignal.timeout(budgetMs)];
  if (callerSignal) signals.push(callerSignal);          // stop too when OUR caller goes away
  try {
    const res = await fetch(url, { signal: AbortSignal.any(signals) });
    return await res.text();
  } catch (error) {
    return error.name;                                   // tells you which of the two happened
  }
}

const caller = new AbortController();
setTimeout(() => caller.abort(), 30);

console.log(await getPrice(100));                   // TimeoutError
console.log(await getPrice(1000, caller.signal));   // AbortError
console.log(await getPrice(1000));                  // late
server.closeAllConnections();
server.close();
```

- **Strength — deadlines reclaim capacity during overload** — Shedding doomed requests before they hit the database is the cheapest speedup you will ever get.
- **Weakness — clock skew breaks raw wall-clock timestamps** — Between machines, send the time that is *left* (e.g. gRPC `grpc-timeout`), not an epoch timestamp, because server clocks drift. Each receiver turns it back into a deadline on its own monotonic clock.

> **Warning**
>
> **Three universal timeout bugs.** First: many HTTP clients (Python `requests`, older JDBC drivers) default to *infinite* timeouts. Second: connect timeout and read timeout are separate knobs; setting only one leaves the other unbounded. Third: an inner timeout larger than an outer timeout is always a bug — the inner call can never beat the outer caller's cutoff.

### Questions

1. Why does B's CPU hit 100% after A has already given up?

Service A has a 500 ms timeout calling Service B. Service B has a 2,000 ms timeout calling the database. During a DB slowdown, B's CPU spikes to 100% even though A is returning 504s in 500 ms. Why?

#### 1. Propagate the Remaining Budget **A waits only 500 ms**

Service B does not know A gave up at 500 ms. For the remaining 1,500 ms, B keeps holding DB connections, running queries, and serializing responses for a dead socket — while A's retries pile new requests on top. Fix it by propagating A's remaining budget (`grpc-timeout`, or a header of your own such as `X-Request-Timeout-Ms`), cancelling DB queries when the context cancels, and ensuring downstream timeouts are strictly shorter than upstream ones.

2. How do you choose the timeout for a new dependency?

You add a new dependency. How do you choose the number for its timeout, and why is "30 seconds, to be safe" the wrong answer?

#### 1. Bound From Both Sides **p99.9 plus a margin**

A long timeout is not safe: while you wait, you hold a connection, memory and a place in the pool. Choose the number from two sides:

1. **From below: the dependency's real latency.** Take its p99.9 and add a margin. A timeout at p99.9 kills about 1 in 1,000 healthy calls; a timeout at p99 kills 1 in 100, which is usually too many.
2. **From above: what is left of your own budget.** If the page must answer in 1,000 ms and other work needs 300 ms, all attempts together get 700 ms.
3. **Count the attempts.** Two attempts of 300 ms plus a short pause fit into 700 ms. Two attempts of 500 ms do not.
4. **Set the connect timeout separately**, and short (for example 100–300 ms inside one region). A host that does not accept a connection quickly will not get better by waiting.

```javascript
const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.ceil((p * sorted.length) / 100) - 1)];

function chooseTimeout(samplesMs, { budgetMs, attempts, pauseMs }) {
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const wanted = Math.ceil(percentile(sorted, 99.9) * 1.2);                        // measured need + 20%
  const allowed = Math.floor((budgetMs - pauseMs * (attempts - 1)) / attempts);    // what the budget permits
  return { wanted, allowed, timeout: Math.min(wanted, allowed), fits: wanted <= allowed };
}

// 1,000 measured calls: most take 40-89 ms, a few are slow
const samples = Array.from({ length: 1000 }, (_, i) => (i < 990 ? 40 + (i % 50) : 150 + (i % 10) * 10));
console.log(chooseTimeout(samples, { budgetMs: 700, attempts: 2, pauseMs: 50 }));
// { wanted: 276, allowed: 325, timeout: 276, fits: true }
console.log(chooseTimeout(samples, { budgetMs: 500, attempts: 2, pauseMs: 50 }));
// { wanted: 276, allowed: 225, timeout: 225, fits: false }
```

`fits: false` is a design message, not a tuning problem: use one attempt, make the dependency faster, or stop needing it on this page.

> **Interactive animation:** `q-5-choose-timeout`

<a id="6-retries-and-backoff"></a>

## 6. Retries, Exponential Backoff & Jitter

### Theory

- **Immediate retry** `load amplifier` <!-- bad -->
- **Exponential only** `synchronised waves` <!-- ok -->
- **Full jitter** `smooth recovery` <!-- great -->
- **Retry budget** `≤ 10% of traffic` <!-- good -->

Retrying is the obvious reaction to a transient error and the fastest way to turn a brief hiccup into a full outage. The difference between healing and self-DDoS is *which errors you retry*, *how you space them*, and *how many layers retry*.

> **Analogy** 🚪
>
> **Picture it — a jammed revolving door**
>
> If fifty people hit a stuck door and all push again at the exact same second (1 s, 2 s, 4 s), the door never unjams. If each person waits a random fraction of a widening interval (**full jitter**), they arrive one by one and the door clears.

> **Interactive animation:** `retry-backoff` — rendered by the page script in the HTML version.

```python
import random

# Full jitter samples uniformly from [0, min(cap, base * 2**attempt)].
rng = random.Random(42)
base, cap = 0.2, 5.0
for attempt in range(4):
    window = min(cap, base * (2 ** attempt))
    delay = rng.uniform(0, window)
    print(f"attempt {attempt}: window={window:.1f}s -> sleep={delay:.3f}s")
# attempt 0: window=0.2s -> sleep=0.128s
# attempt 1: window=0.4s -> sleep=0.010s
# attempt 2: window=0.8s -> sleep=0.220s
# attempt 3: window=1.6s -> sleep=0.357s
```

```javascript
// Full jitter picks a random wait from [0, min(cap, base * 2 ** attempt)].
// Math.random() is replaced by fixed numbers here, so that the output is repeatable.
const rolls = [0.64, 0.03, 0.27, 0.22];
const base = 0.2, cap = 5;
for (let attempt = 0; attempt < 4; attempt++) {
  const window = Math.min(cap, base * 2 ** attempt);
  const delay = rolls[attempt] * window;
  console.log(`attempt ${attempt}: window=${window.toFixed(1)}s -> sleep=${delay.toFixed(3)}s`);
}
// attempt 0: window=0.2s -> sleep=0.128s
// attempt 1: window=0.4s -> sleep=0.012s
// attempt 2: window=0.8s -> sleep=0.216s
// attempt 3: window=1.6s -> sleep=0.352s
```

> **Diagram:** `full-jitter-windows` — The Window Doubles, the Wait Is a Random Point Inside It. Attempt 0: window 0 to 0.2 s, sleep about 0.13 s. Attempt 1: window 0.4 s, sleep about 0.01 s. Attempt 2: window 0.8 s, sleep about 0.22 s. Attempt 3: window 1.6 s, sleep about 0.35 s.

Retries also **multiply across layers**. If your gateway, Service A and Service B each make up to 3 attempts, one failing request becomes `3 × 3 × 3 = 27` requests hitting the struggling leaf service. (Read the setting carefully: "3 retries" usually means 4 attempts, and then it is `4 × 4 × 4 = 64`.)

> **Diagram:** `retry-amplification-tree` — 3 Attempts at 3 Layers Become 27 Calls. 1 request from the user → the gateway tries 3 times (3 calls reach Service A) → Service A tries each one 3 times (9 calls reach Service B) → Service B tries each one 3 times (27 calls reach the leaf service).

> **Interactive animation:** `retry-storm` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Before you add a retry:** is it safe to repeat, can the result change, and is there time left? One "no" means do not retry.
2. **Got `400`, `403`, `404` or `422`?** It will fail the same way again. Retry timeouts, reset connections, `429` and `503`.
3. **Many clients fail at the same moment?** Add full jitter to the backoff so they do not all come back together.
4. **Retries in the gateway and in each service?** Attempts multiply. Keep retries in one layer and under one overall deadline, see [topic 5](#5-timeouts-and-deadlines).

<a id="6-1-should-this-error-be-retried"></a>

#### Should this error be retried?

Ask three questions, in this order:

1. **Is the operation safe to repeat?** A read is. A write is safe only if it is naturally idempotent or carries an idempotency key ([topic 7](#7-idempotency-keys)). If the answer is no, do not retry, whatever the error was.
2. **Can the result change?** `400`, `403`, `404` and `422` will fail the same way again. A timeout, a reset connection, `429` or `503` may work a moment later.
3. **Is there time and budget left?** Stop when the deadline is near ([topic 5](#5-timeouts-and-deadlines)) or when the retry budget is used up ([topic 26](#26-retry-budgets-and-shedding)).

> **Diagram:** `retry-decision` — Three Questions Before Every Retry. Safe to repeat? no: stop. Temporary error? no: stop. Time and budget left? no: stop. Yes: wait with jitter and try again.

- **Strength — masks transient blips** — Single-packet drops, rolling restarts, and brief leader elections disappear from user metrics.
- **Weakness — amplifies brownouts** — Retrying non-retryable `4xx` errors or retrying at multiple layers turns a 10% error rate into a 10× traffic spike.

> **Warning**
>
> **Never retry `400`, `401`, `403`, `404`, or `422`.** The request itself is invalid and will fail identically every time. Retry only network errors, `408`, `429` (honouring `Retry-After`), and `500/502/503/504` — and only if the operation is **idempotent**. Of these, `500` is the weakest candidate: it is often a bug that fails every time, so give it one or two attempts at most.

### Questions

1. Write a retry helper with backoff, full jitter and a status guard

Write a retry helper that implements exponential backoff with full jitter and refuses to retry non-retryable HTTP status codes.

#### 1. Full Jitter With Status Guard **Allow-list of status codes**

Check the status code against an explicit allow-list (`408, 429, 500, 502, 503, 504`), honour `Retry-After` if present, compute `window = min(cap, base * 2 ** attempt)`, and sleep `random(0, window)`. Pass the sleep and random functions in as parameters, so that a test can run without waiting and with a fixed result. In the runs below `rand` always returns 0.5.

```python
import random, time

RETRYABLE = {408, 429, 500, 502, 503, 504}

def with_retry(send, max_attempts=4, base=0.2, cap=5.0, sleep=time.sleep, rand=random.random):
    for attempt in range(max_attempts):
        status, retry_after = send()
        last = attempt == max_attempts - 1
        if status < 400 or status not in RETRYABLE or last:
            return status, attempt + 1
        window = min(cap, base * 2 ** attempt)
        sleep(retry_after if retry_after is not None else rand() * window)

def replies(*items):                      # a fake server that answers from a list
    it = iter(items)
    return lambda: next(it)

waits = []
fake = {"sleep": lambda s: waits.append(round(s, 2)), "rand": lambda: 0.5}

print(with_retry(replies((503, None), (429, 3), (200, None)), **fake), waits)   # (200, 3) [0.1, 3]
print(with_retry(replies((400, None), (200, None)), **fake))                    # (400, 1)
```

```javascript
const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);
const pause = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

async function withRetry(send, { maxAttempts = 4, base = 0.2, cap = 5, sleep = pause, rand = Math.random } = {}) {
  for (let attempt = 0; ; attempt++) {
    const { status, retryAfter } = await send();
    const last = attempt === maxAttempts - 1;
    if (status < 400 || !RETRYABLE.has(status) || last) return [status, attempt + 1];
    const window = Math.min(cap, base * 2 ** attempt);
    await sleep(retryAfter ?? rand() * window);
  }
}

const replies = (...items) => async () => items.shift();   // a fake server that answers from a list
const waits = [];
const fake = { sleep: async (s) => waits.push(s), rand: () => 0.5 };

console.log(await withRetry(replies({ status: 503 }, { status: 429, retryAfter: 3 }, { status: 200 }), fake), waits);
// [ 200, 3 ] [ 0.1, 3 ]
console.log(await withRetry(replies({ status: 400 }, { status: 200 }), fake));   // [ 400, 1 ]
```

> **Interactive animation:** `q-6-retry-helper`

2. Find the worst case of 4 attempts against a 3 s promise and fix it

A helper makes up to 4 attempts, each with a 2 s timeout, and full jitter with `base = 0.2 s`. The page has promised an answer within 3 s. What is the worst case, and how do you fix the design?

#### 1. One Overall Deadline **About 2.8 s total**

Add up everything the user may have to wait for:

```text
4 attempts x 2.0 s timeout            = 8.0 s
3 pauses, at most 0.2 + 0.4 + 0.8 s   = 1.4 s
worst case                            = 9.4 s   (the promise was 3 s)
```

The user gave up long ago, and three more attempts still hit the slow dependency.

1. **Make the deadline the boss.** Set one deadline of about 2.8 s for the whole operation. Each attempt gets `min(its own timeout, time left)`, and no attempt starts when less than its typical duration is left.
2. **Shorten the single attempt.** If the dependency's p99.9 is 400 ms, a 500 ms timeout leaves room for two or three real attempts instead of one long wait.
3. **Count the layers.** If a gateway above this helper also makes 3 attempts, the dependency sees up to 12 calls for one click. Retry in one layer only.
4. **Prepare the fallback now.** After 2.8 s, show the cached value or leave the box out. A late answer has no value here.

<a id="7-idempotency-keys"></a>

## 7. Idempotency Keys

### Theory

- **Naturally idempotent** `GET, PUT, DELETE` <!-- great -->
- **Not safe to retry** `POST charge/send` <!-- bad -->
- **Fix** `client-minted key` <!-- great -->

Retries and at-least-once message queues guarantee one thing: **your handler will be called more than once with the same input**. Idempotency means running an operation multiple times has the same effect as running it once — and it is the single highest-leverage design habit in distributed systems.

> **Analogy** 🛗
>
> **Picture it — an elevator button**
>
> Press the call button once or jab it eleven times: the elevator comes once. The button is idempotent, so nobody worries about retries. A vending machine's coin slot is *not* idempotent — drop two coins and you pay twice. Design your write APIs to behave like elevator buttons.

> **Interactive animation:** `idempotency-key` — rendered by the page script in the HTML version.

```python
import hashlib, json

# Enforce idempotency with a unique key + request payload hash check.
store = {}

def create_charge(key, payload):
    body_hash = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()[:8]
    if key in store:
        if store[key]["hash"] != body_hash:
            return (422, "key reused with different body")
        return (200, store[key]["response"])
    resp = {"charge_id": f"ch_{len(store) + 1}", "amount": payload["amount"]}
    store[key] = {"hash": body_hash, "response": resp}
    return (201, resp)

print(create_charge("k-101", {"amount": 500}))   # (201, {'charge_id': 'ch_1', 'amount': 500})
print(create_charge("k-101", {"amount": 500}))   # (200, {'charge_id': 'ch_1', 'amount': 500})
print(create_charge("k-101", {"amount": 900}))   # (422, 'key reused with different body')
```

```javascript
const { createHash } = require("node:crypto");

// Enforce idempotency with a unique key + request payload hash check.
const store = new Map();
const sha = (text) => createHash("sha256").update(text).digest("hex").slice(0, 8);

function createCharge(key, payload) {
  const bodyHash = sha(JSON.stringify(payload));
  const seen = store.get(key);
  if (seen) {
    if (seen.hash !== bodyHash) return [422, "key reused with different body"];
    return [200, seen.response];
  }
  const response = { chargeId: `ch_${store.size + 1}`, amount: payload.amount };
  store.set(key, { hash: bodyHash, response });
  return [201, response];
}

console.log(createCharge("k-101", { amount: 500 }));   // [ 201, { chargeId: 'ch_1', amount: 500 } ]
console.log(createCharge("k-101", { amount: 500 }));   // [ 200, { chargeId: 'ch_1', amount: 500 } ]
console.log(createCharge("k-101", { amount: 900 }));   // [ 422, 'key reused with different body' ]
```

> **Diagram:** `idempotency-retry` — The Second Request Finds the First One's Answer. Attempt 1 with key k-101 inserts the key, charges the card and loses its reply. Attempt 2 with the same key hits the UNIQUE constraint and gets the stored answer ch_1. One charge.

#### When to Use It & How to Approach Problems with It

1. **A write that charges, sends or subtracts?** Assume it will run twice and give it one key per user intent.
2. **Setting a value rather than changing it by an amount?** It may already be safe to repeat. Compare what the server holds after one call and after two.
3. **Where to start:** store the key in the same transaction as the change, and make `(account_id, key)` unique.
4. **The same key returns with a different body?** Answer `422`. If the first request is still running, answer `409`.

<a id="7-1-designing-the-key"></a>

#### Designing the key

1. **One key per intent.** Create it when the user opens the payment form, or build it from a business id: `order-88:capture`. A business key has a bonus: even a restarted browser produces the same one.
2. **Send it in the `Idempotency-Key` header.** Stripe and many others use this name. The IETF is writing a standard for it, but in December 2026 it is still a draft, so read your provider's own rules.
3. **Answer clearly.** `400` if the key is required and missing, `409` if the first request is still running, `422` if the key comes back with a different body, otherwise the stored response.
4. **Scope the key.** Make `(account_id, key)` unique, not `key` alone. Otherwise one customer could read another customer's stored response by guessing a key.
5. **Keep it longer than anybody retries.** A client may retry for a day, and a dead-letter queue may be replayed after a week.

- **Strength — makes retries and replays safe** — Clients can retry on every timeout without risking duplicate charges, orders, or emails.
- **Weakness — requires atomic storage and TTL management** — You must store the idempotency record in the **same database transaction** as the side effect, and decide how long to retain keys (often 24 hours).

> **Warning**
>
> **Three ways idempotency breaks in practice.** First: generating a new key per *retry attempt* instead of per *user intent* (the key must be minted before the first try). Second: checking with `SELECT` before `INSERT` — two concurrent retries both see nothing and both execute; use a database `UNIQUE` constraint. Third: not hashing the request body, which silently returns the old response if a buggy client reuses a key for a different amount.

### Questions

1. Why is a balance decrement dangerous under retries? Make it safe

Why is `UPDATE accounts SET balance = balance - 10` dangerous under retries, and how do you make it safe?

#### 1. Idempotency Key in Ledger **Same transaction**

A relative delta is non-idempotent: if the first call commits and the response drops, the retry subtracts another 10. Make it safe either by using an idempotency key inserted atomically into a `ledger_entries (idempotency_key UNIQUE)` table in the same transaction as the balance update, or by deriving balances from an immutable ledger keyed by unique transaction IDs.

2. Which of these cart calls can be repeated safely without a key?

Which of these calls can be repeated safely without a key: `PUT /cart/items/42 {"qty": 3}`, `POST /cart/items {"sku": 42}`, `PATCH /cart/items/42 {"add": 1}`, `DELETE /cart/items/42`? The `DELETE` returns `404` the second time. Is it still idempotent?

```text
Call                              After 1 call    After 2 calls    Safe to repeat?
PUT    qty = 3                    qty 3           qty 3            yes: sets a final value
POST   new item                   1 line          2 lines          no: creates again
PATCH  add 1                      qty + 1         qty + 2          no: relative change
DELETE item 42                    gone            gone             yes: same final state
```

#### 1. Compare Server State **Status code may differ**

`DELETE` is idempotent, even though the second answer is `404`. Idempotent means that repeating the request leaves the **server** in the same state. It does not promise the same status code. A client that retries a `DELETE` should therefore treat `404` as "already done".

Two more traps. `PUT` is safe against a *repeat*, but not against an *old* request that arrives late and overwrites a newer value; for that you need a version check (`If-Match`, [topic 21](#21-rest-grpc-graphql-internals)). And you can often change a relative call into an absolute one: `PATCH {"qty": 4}` needs no key, `{"add": 1}` does.

> **Interactive animation:** `q-7-repeat-safe`

<a id="8-circuit-breakers-and-bulkheads"></a>

## 8. Circuit Breakers, Bulkheads & Rate Limiting

### Theory

- **Circuit breaker** `fail fast` <!-- great -->
- **Bulkhead** `isolate pools` <!-- great -->
- **Rate limiter** `cap intake` <!-- good -->

Timeouts, retries, and idempotency protect a *single* call. Circuit breakers, bulkheads, and rate limiters protect the **whole service** from being dragged down by one broken dependency or one noisy caller.

> **Analogy** ⚡
>
> **Picture it — your home breaker box and ship watertight doors**
>
> A short circuit in the kitchen trips *one* breaker — the lights and router stay on. That is a **circuit breaker**: it stops calling a broken dependency and probes occasionally to see if it recovered. Watertight compartments on a ship (**bulkheads**) ensure a hole in one section cannot flood the whole hull. A bouncer at the door (**rate limiter**) caps how many guests enter per minute so the room never collapses.

> **Interactive animation:** `circuit-breaker` — rendered by the page script in the HTML version.

> **Diagram:** `bulkhead-pools` — A Stuck Dependency Fills the Shared Pool, but Only Its Own Compartment. One shared pool of 10: all 10 workers wait for recommendations, checkout has no worker left. One pool per dependency (3 + 4 + 3): the 3 recommendation workers are stuck, reviews and checkout keep their own workers.

> **Interactive animation:** `bulkhead` — rendered by the page script in the HTML version.

> **Interactive animation:** `rate-limit` — rendered by the page script in the HTML version.

```python
# Minimal circuit breaker: opens after N failures in a row, then lets ONE trial call through.
class CircuitBreaker:
    def __init__(self, threshold=2, cooldown=30):
        self.state, self.failures, self.opened_at = "CLOSED", 0, 0
        self.threshold, self.cooldown = threshold, cooldown

    def call(self, fn, now):
        if self.state == "OPEN":
            if now - self.opened_at < self.cooldown:
                return "REJECTED (no network call)"
            self.state = "HALF_OPEN"                  # cool-down over: this call is the trial
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "HALF_OPEN" or self.failures >= self.threshold:
                self.state, self.opened_at = "OPEN", now
            return f"failed -> {self.state}"
        self.state, self.failures = "CLOSED", 0
        return f"{result} -> CLOSED"

def down(): raise TimeoutError()
def up(): return "ok"

cb = CircuitBreaker(threshold=2, cooldown=30)
print(cb.call(down, now=0))     # failed -> CLOSED
print(cb.call(down, now=1))     # failed -> OPEN
print(cb.call(up, now=10))      # REJECTED (no network call)
print(cb.call(up, now=31))      # ok -> CLOSED
```

```javascript
// Minimal circuit breaker: opens after N failures in a row, then lets ONE trial call through.
class CircuitBreaker {
  state = "CLOSED"; failures = 0; openedAt = 0;
  constructor({ threshold = 2, cooldown = 30 } = {}) {
    Object.assign(this, { threshold, cooldown });
  }

  call(fn, now) {
    if (this.state === "OPEN") {
      if (now - this.openedAt < this.cooldown) return "REJECTED (no network call)";
      this.state = "HALF_OPEN";                      // cool-down over: this call is the trial
    }
    try {
      const result = fn();
      this.state = "CLOSED";
      this.failures = 0;
      return `${result} -> CLOSED`;
    } catch {
      this.failures += 1;
      if (this.state === "HALF_OPEN" || this.failures >= this.threshold) {
        this.state = "OPEN";
        this.openedAt = now;
      }
      return `failed -> ${this.state}`;
    }
  }
}

const down = () => { throw new Error("timeout"); };
const up = () => "ok";

const cb = new CircuitBreaker({ threshold: 2, cooldown: 30 });
console.log(cb.call(down, 0));    // failed -> CLOSED
console.log(cb.call(down, 1));    // failed -> OPEN
console.log(cb.call(up, 10));     // REJECTED (no network call)
console.log(cb.call(up, 31));     // ok -> CLOSED
```

> **Diagram:** `breaker-states` — A Breaker Has Three States and Four Moves. CLOSED → failure rate too high → OPEN → cool-down over → HALF-OPEN → trial works → CLOSED, or trial fails → OPEN.

#### When to Use It & How to Approach Problems with It

1. **One broken dependency slows everything?** Give it its own pool, a timeout and a breaker, so the failure stays in one place.
2. **Is the failing feature optional?** Return a fallback, such as a page without recommendations, instead of an error.
3. **Setting up a breaker?** Do not count 4xx client errors, or one caller's bad input can trip it for everybody.
4. **One limit for a customer across many instances?** Keep the counter in a shared place such as Redis. Per-instance limits grow with the instance count.

<a id="8-1-token-bucket"></a>

#### Rate limiting with a token bucket

A token bucket needs two numbers per caller: the **capacity** (how large a burst may be) and the **refill rate** (how many requests per second are allowed over time). You do not need a timer that adds tokens. Compute them from the time that has passed since the last request:

```javascript
class TokenBucket {
  constructor(capacity, refillPerSecond) {
    Object.assign(this, { capacity, refillPerSecond, tokens: capacity, last: 0 });
  }
  take(now) {
    const refill = (now - this.last) * this.refillPerSecond;
    this.tokens = Math.min(this.capacity, this.tokens + refill);
    this.last = now;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return "200";
    }
    const wait = Math.ceil((1 - this.tokens) / this.refillPerSecond);
    return `429 Retry-After: ${wait}`;
  }
}

const bucket = new TokenBucket(3, 1);          // burst of 3, then 1 per second
console.log([0, 0, 0, 0].map((t) => bucket.take(t)));   // [ '200', '200', '200', '429 Retry-After: 1' ]
console.log(bucket.take(2), bucket.tokens);             // 200 1
```

After the burst, two seconds bring two tokens, one is used, one is left. The client learns when to come back from `Retry-After`.

> **Diagram:** `token-bucket-steps` — A Bucket of 3 Allows a Burst of 3, Then 1 Request per Second. 0 s: full, 3 tokens → requests 1, 2, 3 get `200`, bucket empty → request 4 gets `429 Retry-After: 1` → 2 s: refill +2 tokens → request 5 gets `200`, 1 token left.

- **Strength — stops cascading failure** — Failing fast in 0.1 ms instead of waiting 5 seconds for a timeout frees threads immediately and gives the sick downstream service breathing room to recover.
- **Weakness — misconfigured breakers cause self-inflicted outages** — Tripping on `4xx` client errors, or setting the threshold too low on low-traffic endpoints, can falsely cut off a healthy service.

> **Warning**
>
> **Always scope breakers and bulkheads per dependency, and pair every breaker with a fallback.** One shared thread pool or one global breaker turns every minor dependency into a single point of failure.

### Questions

1. The recommendations service is down. Stop it breaking the product page

Your recommendations service is down, and now the entire product page is timing out. Walk through the four layers that should have prevented this.

#### 1. Four Layers of Defence **Fallback for non-critical parts**

First, a **short timeout** (e.g. 200 ms) so hanging calls release workers quickly. Second, a **bulkhead** capping recommendations at ~20% of the worker/connection pool so it can never starve checkout or product details. Third, a **circuit breaker** that opens once failure rates spike, stopping traffic to the sick service. Fourth, a **fallback** (cached popular items or hiding the carousel) — because recommendations is a *non-critical* dependency and should be structurally incapable of breaking a critical page.

2. What limit does a customer get with per-instance rate limiting?

Each of your 5 API instances limits every customer to 100 requests per second in local memory. What limit does a customer really get, what happens when you scale to 10 instances, and how do you fix it?

#### 1. Shared Counter in Redis **Limit grows with instances**

With an even load balancer, each instance sees one fifth of the traffic, so the customer really gets about **500 per second**. After scaling to 10 instances, it is 1,000 — the limit moved because of *your* deployment. With an uneven balancer, one customer may be blocked at 100 while others get 400.

1. **A shared counter** — Keep the bucket in Redis and update it in one atomic step (a small Lua script), because "read, compute, write" from two instances loses updates. Cost: one extra network call per request.
2. **Local limit = global limit / instances** — No extra call, but wrong whenever traffic is uneven, and each instance must know how many others exist.
3. **Batches** — Each instance takes 20 tokens at a time from Redis and spends them locally. Far fewer calls, and an error of at most 20 per instance. Large systems usually end here.

Then decide what happens when Redis is down. **Fail open** (allow everything, but keep a generous local limit) suits a limit that exists for fairness. **Fail closed** suits a limit that protects something expensive or dangerous, such as login attempts. Write the decision down, because the default is whatever your exception handler happens to do.

> **Interactive animation:** `q-8-rate-limit`

<a id="unit-3"></a>

## Unit 3 — Asynchronous Messaging & Consistency

Putting a broker between services, handling duplicates and poison pills, closing the dual-write gap with the transactional outbox, and coordinating multi-service workflows with sagas.

<a id="9-queues-and-topics"></a>

## 9. Queues, Topics & Competing Consumers

### Theory

- **Queue** `one consumer gets it` <!-- great -->
- **Topic** `every subscriber gets it` <!-- good -->
- **Log** `topic + replay` <!-- great -->

A message broker decouples services in **time** (the receiver can be offline), **identity** (the sender does not know who listens), and **load** (a traffic spike becomes a backlog instead of 503s). Your first design choice is the delivery shape: a **queue** splits work across competing workers; a **topic** fans a copy out to every interested service; a **log** (Kafka, Pulsar, Kinesis) keeps messages on disk so independent consumer groups can read and replay at their own pace.

> **Analogy** 📬
>
> **Picture it — a help-desk inbox vs a company newsletter**
>
> A *queue* is a shared support inbox: whichever agent grabs ticket #402 owns it, and no other agent works it. A *topic* is a newsletter: every subscriber gets their own copy. A *log* is an archive of every newsletter ever sent — a new hire joining next month can read from issue #1.

> **Interactive animation:** `queue-consumers` — rendered by the page script in the HTML version.

> **Interactive animation:** `pubsub-fanout` — rendered by the page script in the HTML version.

> **Interactive animation:** `log-stream` — rendered by the page script in the HTML version.

```python
# Queue splits messages across workers; topic copies every message to every subscriber.
events = ["ord-1", "ord-2", "ord-3", "ord-4"]

queue_workers = [[], []]
for i, ev in enumerate(events):
    queue_workers[i % len(queue_workers)].append(ev)

topic_subs = {"billing": list(events), "analytics": list(events)}

print("queue workers:", queue_workers)   # queue workers: [['ord-1', 'ord-3'], ['ord-2', 'ord-4']]
print("topic subs:", topic_subs)         # topic subs: {'billing': ['ord-1', 'ord-2', 'ord-3', 'ord-4'], 'analytics': ['ord-1', 'ord-2', 'ord-3', 'ord-4']}
```

```javascript
// Queue splits messages across workers; topic copies every message to every subscriber.
const events = ["ord-1", "ord-2", "ord-3", "ord-4"];

const queueWorkers = [[], []];
events.forEach((ev, i) => queueWorkers[i % queueWorkers.length].push(ev));

const topicSubs = { billing: [...events], analytics: [...events] };

console.log("queue workers:", queueWorkers);   // queue workers: [ [ 'ord-1', 'ord-3' ], [ 'ord-2', 'ord-4' ] ]
console.log("topic subs:", topicSubs);
// topic subs: {
//   billing: [ 'ord-1', 'ord-2', 'ord-3', 'ord-4' ],
//   analytics: [ 'ord-1', 'ord-2', 'ord-3', 'ord-4' ]
// }
```

> **Diagram:** `queue-topic-log` — One Event, Three Delivery Shapes. Queue: worker 1 gets ord-1, worker 2 gets ord-2. Topic: billing and analytics each get both. Log: both records stay, billing has read up to offset 2, analytics up to offset 1.

#### When to Use It & How to Approach Problems with It

1. **One worker should do each job?** Use a queue. **Every service needs its own copy?** Use a topic. **Must you replay later?** Use a log.
2. **Several services react to one event?** Give each its own queue behind the topic. A shared queue splits the messages between them.
3. **Jobs run more than once on SQS?** Compare the job time with the visibility timeout. The default is 30 s.
4. **Before you pick a broker:** note how long a receiver may be offline and how big a traffic spike the backlog must absorb.

<a id="9-1-what-real-brokers-give-you"></a>

#### What the common brokers give you

1. **RabbitMQ** — Classic work queues with flexible routing (exchanges and bindings). Use **quorum queues** for replicated data: since version 4.0 the older mirrored classic queues are gone, and a quorum queue drops or dead-letters a message after 20 redeliveries by default.
2. **Amazon SQS + SNS** — A managed queue and a managed topic. A message a worker has received stays hidden for the *visibility timeout* (30 s by default, 12 h at most) and returns if it is not deleted. Messages up to 1 MiB. FIFO queues keep order per message group.
3. **Kafka** — A replicated log with replay and order per partition. Version 4 runs without ZooKeeper (KRaft only). Since 4.2, **share groups** add queue behaviour on top of a topic: many consumers per partition and an acknowledgement for each record, but no order ([topic 29](#29-log-based-streaming)).
4. **NATS, Redis Streams, Google Pub/Sub, Azure Service Bus** — Same ideas with other names. Ask each of them four questions: Is a message kept after it was read? How long is it hidden while I work? What is the order guarantee? What happens after N failures?

- **Strength — queues absorb spikes and scale workers horizontally** — Add more consumer replicas to drain a backlog without touching the producer.
- **Strength — logs unlock replay and multiple independent readers** — Fix a consumer bug, rewind the offset, and reprocess yesterday's events.
- **Weakness — mixing up queue vs topic semantics causes silent data loss** — Putting two different services on the same queue means each service only sees half the events.

> **Warning**
>
> **Monitor both queue depth and oldest-message age.** A steady depth of 50 messages looks harmless whether each message takes 20 ms or 20 minutes to process. Oldest-message age tells you immediately when consumers are stalled.

### Questions

1. Choose a queue, three queues behind a topic, or a log

You have an `order.placed` event that must trigger billing, warehouse picking, and analytics. Should you use one queue, three queues behind a topic, or a log?

#### 1. Fan Out per Consumer **Never one shared queue**

Never use a single shared queue — the three services would steal messages from each other. Use either **pub/sub fan-out** (one topic fanning into three per-service queues, such as SNS → SQS) or a **log** (one Kafka topic with three distinct consumer groups). Each service then scales its own competing consumers independently without affecting the others.

2. Why is every 2-minute SQS video job processed about four times?

Your workers read from SQS with the default visibility timeout. A video job takes 2 minutes. The logs show that every job is processed about four times, even though nothing crashes. Why?

#### 1. Extend the Visibility Timeout **30 s default is too short**

The queue hides a received message for 30 seconds. The worker is still busy at second 30, so the queue assumes it died and gives the same message to the next worker:

```text
0 s     worker A receives job-7        hidden until 30 s
30 s    visible again                  worker B receives job-7, hidden until 60 s
60 s    visible again                  worker C receives job-7
90 s    visible again                  worker D receives job-7
120 s   worker A finishes and deletes  B, C and D still burn CPU on the same video
```

1. **Set the timeout to fit the work** — a bit longer than the slowest normal job. But a very long timeout means a very long wait after a real crash.
2. **Better: extend it while you work.** The worker sends a heartbeat (`ChangeMessageVisibility`) every 10–20 seconds. If it really dies, the heartbeats stop and the job comes back within seconds.
3. **Keep the handler idempotent anyway**, for example by writing the result to a path derived from the job id and checking whether it exists. The delivery guarantee is still *at least once*.
4. **Set a dead-letter queue with `maxReceiveCount`**, but notice the trap: with the wrong timeout, healthy long jobs land in the DLQ after a few "failures" that never happened.

> **Interactive animation:** `q-9-visibility`

<a id="10-delivery-and-ordering"></a>

## 10. Delivery Guarantees, Ordering & Dead Letters

### Theory

- **At most once** `may lose` <!-- bad -->
- **At least once** `may duplicate` <!-- great -->
- **Ordering** `per partition key` <!-- good -->
- **Poison pill** `route to DLQ` <!-- great -->

Every broker's delivery guarantee boils down to one line in the consumer: **do you acknowledge before or after doing the work?** Ack before work gives *at-most-once* (fast, loses messages on crash). Ack after work gives *at-least-once* (safe, delivers duplicates on crash). True *exactly-once delivery* over an unreliable network does not exist — you achieve **exactly-once effect** by pairing at-least-once delivery with idempotent consumers.

> **Analogy** 📦
>
> **Picture it — a parcel delivery signature and a jammed conveyor belt**
>
> Signing before the box is inside your house is *at-most-once*. Signing after is *at-least-once*. Keeping all boxes for House #42 in the same truck preserves per-house **ordering** without forcing the whole city to use one truck. And if one box is leaking and keeps jamming the belt (a **poison message**), you pull it off to the inspection bin (**Dead Letter Queue**) so the rest of the belt keeps moving.

> **Interactive animation:** `delivery-semantics` — rendered by the page script in the HTML version.

> **Interactive animation:** `ordering-keys` — rendered by the page script in the HTML version.

> **Interactive animation:** `dlq` — rendered by the page script in the HTML version.

> **Interactive animation:** `backpressure` — rendered by the page script in the HTML version.

```python
# 1. Deterministic partition routing keeps one entity's events in order.
def partition_for(key, num_partitions=4):
    return sum(key.encode()) % num_partitions

print("ord-42 partition:", partition_for("ord-42"), partition_for("ord-42"))   # ord-42 partition: 0 0

# 2. Monotonic version guard ignores stale or duplicate events safely.
order_state = {"version": 2, "status": "paid"}

def apply_event(ev):
    if ev["version"] <= order_state["version"]:
        return "ignored stale/duplicate"
    order_state.update(ev)
    return f"updated to {ev['status']} v{ev['version']}"

print(apply_event({"version": 1, "status": "created"}))   # ignored stale/duplicate
print(apply_event({"version": 3, "status": "shipped"}))   # updated to shipped v3
```

```javascript
// 1. Deterministic partition routing keeps one entity's events in order.
const partitionFor = (key, partitions = 4) => Buffer.from(key).reduce((sum, byte) => sum + byte, 0) % partitions;

console.log("ord-42 partition:", partitionFor("ord-42"), partitionFor("ord-42"));   // ord-42 partition: 0 0

// 2. Monotonic version guard ignores stale or duplicate events safely.
let order = { version: 2, status: "paid" };

function applyEvent(ev) {
  if (ev.version <= order.version) return "ignored stale/duplicate";
  order = { ...order, ...ev };
  return `updated to ${ev.status} v${ev.version}`;
}

console.log(applyEvent({ version: 1, status: "created" }));   // ignored stale/duplicate
console.log(applyEvent({ version: 3, status: "shipped" }));   // updated to shipped v3
```

```python
# Route poison messages to a Dead Letter Queue after max_retries so the stream unblocks.
dlq = []

def process_batch(messages, max_retries=2):
    for msg in messages:
        if msg["attempts"] >= max_retries:
            dlq.append(msg["id"])
        else:
            msg["attempts"] += 1

process_batch([{"id": "m1", "attempts": 2}, {"id": "m2", "attempts": 0}])
print("dlq:", dlq)   # dlq: ['m1']
```

> **Diagram:** `ack-order` — The Position of the Ack Decides What a Crash Costs. Ack first, then work: a crash in between loses the message. Work first, then ack: a crash in between repeats the message.

#### When to Use It & How to Approach Problems with It

1. **Can you afford to lose a message?** If not, acknowledge after the work and make the handler safe to run twice, see [topic 7](#7-idempotency-keys).
2. **Need ordering?** Ask which entity's events must stay in order and use its id as the partition key. Do not ask for global order.
3. **One message keeps failing?** Send it to a dead letter queue and move on. Add an alert and a way to send it back.
4. **Before you add partitions:** keys can move to another partition, so events for one order may be processed out of order.

- **Strength — partition keys give scalable ordering** — Keying by `order_id` orders all events for one order while scaling across dozens of partitions in parallel.
- **Weakness — unbounded queues and ignored DLQs fail silently** — An unbounded queue is just bounded by RAM (discovered via OOM), and a DLQ without alerts and a redrive tool is a silent data graveyard.

> **Warning**
>
> **Never ask for global ordering.** Global ordering forces a single partition and a single consumer, throwing away horizontal scale. Ask instead: *which entity's events must stay ordered?* Use that entity ID as the partition key.

### Questions

1. Stop one malformed Kafka message from stalling a whole partition

A Kafka consumer crashes every time it reads a malformed JSON message at offset 9,412, halting the entire partition. How do you prevent one bad message from stalling 100,000 good ones?

#### 1. Dead Letter and Commit **Partition keeps moving**

Classify errors into **transient** (network/DB blip → retry with bounded backoff) and **permanent** (deserialization/schema error → never retry in-place). After `N` attempts (or immediately on permanent errors), publish the raw bytes, headers, and stack trace to a **Dead Letter Topic** and commit the offset so the partition advances. Alert on DLQ depth > 0 and provide a redrive tool once the bug is fixed.

2. Orders ship before payment after adding partitions. What happened?

Events are keyed by `order_id`. After you raise the topic from 6 to 12 partitions, a few orders are shipped before they are paid. The code did not change. What happened?

#### 1. Plan Partition Count Early **About half the keys move**

The partition is `hash(key) % number_of_partitions`. Changing the divisor sends some keys to a new partition, while their older events still wait in the old one. Two consumers now work on the same order at the same time:

```javascript
const partitionFor = (key, n) => Buffer.from(key).reduce((sum, byte) => sum + byte, 0) % n;

for (const key of ["ord-42", "ord-43", "ord-44"]) {
  console.log(key, "6 partitions:", partitionFor(key, 6), " 12 partitions:", partitionFor(key, 12));
}
// ord-42 6 partitions: 4  12 partitions: 4
// ord-43 6 partitions: 5  12 partitions: 5
// ord-44 6 partitions: 0  12 partitions: 6
```

`ord-42` and `ord-43` were lucky, `ord-44` moved. When the number doubles, about half of all keys move.

1. **Avoid it** — Create topics with room to grow (for example 24 or 48 partitions), because the number can only go up.
2. **Do it cleanly** — Create a *new* topic with 12 partitions. Stop or pause the producers, let the consumers finish the old topic, then switch both sides over.
3. **Survive it** — Give each event a version per order and let the handler ignore or postpone events that arrive too early. This also protects you from redelivery, retry topics and the next person who changes the number.

> **Interactive animation:** `q-10-repartition`

<a id="11-dual-write-and-outbox"></a>

## 11. The Dual Write Problem & Transactional Outbox

### Theory

- **Dual write** `no correct version` <!-- bad -->
- **Outbox** `1 DB transaction` <!-- great -->
- **CDC** `zero app polling` <!-- good -->

The most common bug in event-driven backends looks completely innocent: save a row to the database, then publish an event to Kafka or RabbitMQ. That is a **dual write** — two separate systems with no shared transaction. If the process crashes between the two calls, the database has an order nobody was told about (or reversing the order publishes an event for an order that never committed).

> **Analogy** 📓
>
> **Picture it — a restaurant kitchen slip**
>
> Instead of updating the register and shouting across the room (and hoping you don't faint in between), the cashier writes the order and the kitchen ticket on the same carbon-copy pad in one stroke. A runner picks up the carbon copy and walks it to the kitchen. If the runner trips, the copy is still on the pad — nothing is ever lost.

> **Interactive animation:** `outbox` — rendered by the page script in the HTML version.

```python
import json, sqlite3

# Transactional Outbox: write domain row and outbox event in ONE atomic transaction.
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (id TEXT PRIMARY KEY, total INTEGER)")
db.execute("CREATE TABLE outbox (id INTEGER PRIMARY KEY, topic TEXT, payload TEXT, published INTEGER DEFAULT 0)")

def place_order(order_id, total, crash=False):
    with db:                                  # commits at the end, rolls back on any exception
        db.execute("INSERT INTO orders VALUES (?, ?)", (order_id, total))
        if crash:
            raise RuntimeError("process killed between the two writes")
        db.execute("INSERT INTO outbox (topic, payload) VALUES (?, ?)",
                   ("order.placed", json.dumps({"order_id": order_id, "total": total})))

def count(table):
    return db.execute(f"SELECT count(*) FROM {table}").fetchone()[0]

place_order("ord-7", 4900)
print("orders:", count("orders"), "outbox:", count("outbox"))   # orders: 1 outbox: 1
try:
    place_order("ord-8", 1200, crash=True)
except RuntimeError:
    pass
print("orders:", count("orders"), "outbox:", count("outbox"))   # orders: 1 outbox: 1
```

```javascript
import { DatabaseSync } from "node:sqlite";

// Transactional Outbox: write domain row and outbox event in ONE atomic transaction.
const db = new DatabaseSync(":memory:");
db.exec(`CREATE TABLE orders (id TEXT PRIMARY KEY, total INTEGER);
         CREATE TABLE outbox (id INTEGER PRIMARY KEY, topic TEXT, payload TEXT, published INTEGER DEFAULT 0)`);

function placeOrder(id, total, { crash = false } = {}) {
  db.exec("BEGIN");
  try {
    db.prepare("INSERT INTO orders VALUES (?, ?)").run(id, total);
    if (crash) throw new Error("process killed between the two writes");
    db.prepare("INSERT INTO outbox (topic, payload) VALUES (?, ?)").run("order.placed", JSON.stringify({ id, total }));
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
const count = (table) => db.prepare(`SELECT count(*) AS n FROM ${table}`).get().n;

placeOrder("ord-7", 4900);
console.log("orders:", count("orders"), "outbox:", count("outbox"));   // orders: 1 outbox: 1
try { placeOrder("ord-8", 1200, { crash: true }); } catch {}
console.log("orders:", count("orders"), "outbox:", count("outbox"));   // orders: 1 outbox: 1
```

> **Diagram:** `dual-write-outbox` — Two Commits Leave a Gap, One Commit Does Not. Dual write: COMMIT order → crash → publish never happens. Outbox: BEGIN, insert order, insert event, COMMIT → a relay publishes later, as often as needed.

A separate relay worker (or **Change Data Capture** reading the database write-ahead log) publishes unpublished outbox rows to the broker and marks them sent. If the relay crashes after publishing and before marking, it republishes on restart — which is safe because consumers are idempotent.

> **Interactive animation:** `cdc` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Code saves a row and then publishes an event?** That is a dual write. A crash between the two calls leaves them out of step.
2. **Do not fix it by swapping the order or adding a `try`.** Write the row and the event into an outbox table in one transaction.
3. **Writing the relay?** Publish first, then mark the row as sent. A duplicate can be handled; a lost event cannot.
4. **Before you ship:** check that consumers ignore repeats, see [topic 7](#7-idempotency-keys), because the relay will sometimes send twice.

<a id="11-1-what-the-relay-does"></a>

#### What the relay does

The relay is a small loop: read unpublished rows, publish them, mark them. The order of the last two steps matters. Publish first, then mark: a crash in between sends the event twice, which consumers can handle. Mark first, then publish, and a crash loses the event, which nobody can repair:

```javascript
const outbox = [{ id: 1, published: false }, { id: 2, published: false }];
const broker = [];

function relayOnce({ crashAfterPublishing } = {}) {
  for (const row of outbox.filter((r) => !r.published)) {
    broker.push(row.id);                                    // 1. publish and wait for the broker's ack
    if (row.id === crashAfterPublishing) throw new Error("relay killed");
    row.published = true;                                   // 2. only then mark it
  }
}

try { relayOnce({ crashAfterPublishing: 1 }); } catch {}
relayOnce();                                                // the restarted relay continues
console.log("broker received:", broker);                    // broker received: [ 1, 1, 2 ]

const seen = new Set();
const handled = broker.filter((id) => !seen.has(id) && seen.add(id));
console.log("consumer handled:", handled);                  // consumer handled: [ 1, 2 ]
```

- **Strength — eliminates silent drift between DB and broker** — Either both the state change and the event commit, or neither does.
- **Weakness — adds a table, a relay/CDC pipeline, and at-least-once duplicates** — You must prune published outbox rows and deduplicate in consumers.

> **Warning**
>
> **Retrying `broker.publish()` after `db.commit()` does NOT fix a dual write.** It narrows the window, but if the pod is killed mid-retry or the broker is down for five minutes, the event is lost forever.

### Questions

1. Why can't one try/except keep Postgres and Kafka consistent?

Why can't you wrap a Postgres `INSERT` and a Kafka `produce()` in a single `try/except` block to keep them consistent?

#### 1. Transactional Outbox **One local transaction**

Because `try/except` only catches exceptions inside a live process; it cannot survive a SIGKILL, OOM, or network timeout after the first system commits. If Postgres commits and the pod dies before Kafka acks, the event is lost. If Kafka acks first and Postgres rolls back, downstream services act on phantom data. The **Transactional Outbox** collapses both writes into one local Postgres transaction.

> **Interactive animation:** `q-11-dual-write`

2. Does publishing to Kafka first solve the dual write?

A colleague suggests: "Forget the outbox. We publish `OrderPlaced` to Kafka first, and our own service consumes that event and writes the order row." Does this solve the dual write? When would you accept it?

#### 1. Listen to Yourself **No read-your-writes**

Yes, it does. This is called **listen to yourself**. There is only one write in the request, the publish; the database row becomes a consequence of the event. If the consumer crashes, Kafka delivers the event again, so with an idempotent insert the row always appears.

But look at what you pay:

1. **No read-your-writes.** The API answers before the row exists, so the next page may show "not found" (the problem from [topic 2](#2-sync-vs-async)).
2. **No database rules at publish time.** A `UNIQUE` constraint or a stock check runs *after* the event is public. If the insert is refused, other services have already seen an order that never existed, and you need a compensating event.
3. **The broker is now in the critical path.** If Kafka is down, you cannot take orders. With an outbox you can: events simply wait in the table.

Accept it for facts that need no validation: page views, sensor readings, audit records. For orders and money, keep the outbox.

<a id="12-sagas"></a>

## 12. Sagas & Compensating Transactions

### Theory

- **Steps** `local transactions` <!-- great -->
- **DB rollback** `does not exist` <!-- bad -->
- **Undo** `compensations` <!-- good -->

When a single business workflow spans four services and four databases (reserve stock, charge card, book courier, send receipt), you cannot wrap it in a single ACID transaction. A **saga** replaces one distributed transaction with a sequence of local transactions — each paired with a **compensating transaction** that semantically undoes it if a later step fails.

> **Analogy** 🧾
>
> **Picture it — a refund is not an un-charge**
>
> A database rollback erases history: the row never existed. A compensation is a *new forward transaction* — the customer's bank statement shows both the charge and the refund, and the warehouse log shows both the reservation and the release. Compensation is bookkeeping, not time travel.

> **Interactive animation:** `saga` — rendered by the page script in the HTML version.

```python
# Orchestrated saga: run steps forward; on failure, run compensations in reverse order.
log = []

def run_saga(fail_at):
    done = []
    steps = [
        ("reserve_stock", "release_stock"),
        ("charge_card", "refund_card"),
        ("book_courier", "cancel_courier"),
    ]
    for step, comp in steps:
        if step == fail_at:
            log.append(f"FAIL:{step}")
            for c in reversed(done):
                log.append(f"COMP:{c}")
            return "COMPENSATED"
        log.append(f"DO:{step}")
        done.append(comp)
    return "COMPLETED"

print(run_saga("book_courier"), log)
# COMPENSATED ['DO:reserve_stock', 'DO:charge_card', 'FAIL:book_courier', 'COMP:refund_card', 'COMP:release_stock']
```

```javascript
// Orchestrated saga: run steps forward; on failure, run compensations in reverse order.
const log = [];
const steps = [
  ["reserve_stock", "release_stock"],
  ["charge_card", "refund_card"],
  ["book_courier", "cancel_courier"],
];

function runSaga(failAt) {
  const done = [];
  for (const [step, compensation] of steps) {
    if (step === failAt) {
      log.push(`FAIL:${step}`);
      for (const undo of done.reverse()) log.push(`COMP:${undo}`);
      return "COMPENSATED";
    }
    log.push(`DO:${step}`);
    done.push(compensation);
  }
  return "COMPLETED";
}

console.log(runSaga("book_courier"));   // COMPENSATED
console.log(log.join(" "));
// DO:reserve_stock DO:charge_card FAIL:book_courier COMP:refund_card COMP:release_stock
```

#### When to Use It & How to Approach Problems with It

1. **One business action spans several databases?** Split it into local transactions and write the undo step for each before you code.
2. **Ordering the steps:** put the ones you can undo first, then the pivot, then the ones you retry until they work, such as the receipt email.
3. **A compensation fails?** Save the saga state and keep retrying it with the same idempotency key.
4. **Others can see a half-finished saga.** Show a `PENDING` state and reserve stock instead of subtracting it.

<a id="12-1-three-kinds-of-steps"></a>

#### Three kinds of steps

1. **Compensatable steps** come first. They can be undone: reserve stock, hold a seat, authorize a card.
2. **The pivot** is the last step that may fail for a business reason. Before it, the saga can go back. After it, the saga only goes forward.
3. **Retriable steps** come after the pivot. They must succeed in the end, so they are retried until they do: send the receipt, update the search index, notify the warehouse.

> **Diagram:** `saga-pivot` — Before the Pivot Go Back, After It Go Forward. Reserve stock (undo: release) → charge card = pivot → book courier, send email (retry until done).

The missing letter in a saga is the **I** of ACID: other requests can see a half-finished saga. Protect yourself with a visible state (`PENDING`, not `CONFIRMED`), by reserving instead of subtracting, and by reading a value again before you act on it.

- **Strength — Orchestration makes complex flows visible** — One state machine owns the steps, timeouts, retries, and manual intervention hooks. Ideal for 4+ steps or critical money flows.
- **Strength — Choreography maximizes decoupling** — Services react to events and emit their own with no central coordinator. Good for 2–3 stable steps.
- **Weakness — lack of isolation (dirty reads)** — Between Step 1 and Step 3, other users can see intermediate states (e.g. stock reserved for an order that later cancels).

> **Warning**
>
> **Design the compensations first, and put non-compensatable steps last.** Sending an email or dispatching a physical truck cannot be undone. Put irreversible actions after the "pivot transaction" — the point of no return where the workflow must retry forward until it succeeds.

### Questions

1. In what order should the checkout saga steps run, and why?

In an e-commerce checkout saga (reserve inventory, authorize payment, send confirmation email), what order should the steps run in and why?

#### 1. Put the Pivot in the Middle **Email goes last**

Put **reserve inventory** first (cheap and easy to release), **charge payment** second, and **send confirmation email** last (it cannot be compensated: you can never un-send an email). Payment is the **pivot**: it is the last step that is allowed to fail for a business reason. If the card is declined, release the stock and stop. Once it succeeds, the saga only goes forward: the email is retried until it is sent, and a mail outage never leads to a refund. Every step and compensation must be idempotent so retries on timeout never double-charge or double-release.

2. The refund fails while the saga is compensating. What now?

Step 3 of the saga fails, so the orchestrator starts to compensate. The refund call then fails too. What now?

#### 1. Persist and Keep Retrying **Same idempotency key**

A compensation is not allowed to give up, because then the customer has paid for nothing. So it needs different rules from a normal step:

1. **Save the state first.** The orchestrator writes `COMPENSATING, refund pending` to its database *before* it calls the refund service. A restart continues from there.
2. **Retry with backoff, for hours if needed,** and with the same idempotency key every time (`saga-88:refund`). A timeout does not mean the refund failed ([topic 1](#1-the-third-outcome)).
3. **Continue with independent compensations.** Releasing the stock does not have to wait for the refund.
4. **Separate "not now" from "never".** If the provider says the card account is closed, no retry will help. Move the saga to `NEEDS_ATTENTION`, alert a person, and offer another way, for example a bank transfer.
5. **Do not compensate the compensation.** Charging the card again to "undo a failed undo" makes the ledger impossible to understand.

Count sagas per state and alert on the age of the oldest `COMPENSATING` one. That single graph finds most saga bugs.

> **Interactive animation:** `q-12-refund-retry`

<a id="unit-4"></a>

## Unit 4 — Reaching Clients & Basic Recap

Pushing live updates to browsers and mobile apps, handling long-running jobs cleanly, and a one-screen recap of everything in Basic.

<a id="13-polling-sse-websockets"></a>

## 13. Polling, Server-Sent Events (SSE) & WebSockets

### Theory

- **Polling** `simple, wasteful` <!-- ok -->
- **Long polling** `push over plain HTTP` <!-- ok -->
- **SSE** `server → client` <!-- great -->
- **WebSocket** `full-duplex` <!-- good -->

Servers can call servers, but browsers and mobile apps sit behind NATs and flaky cellular links — they cannot be called directly. Every real-time client pattern starts from the client and differs in how long the connection stays open: a fresh request every few seconds (**polling**), a request held until news arrives (**long polling**), a single streaming HTTP response (**Server-Sent Events**), or a connection that is upgraded to a two-way message channel (**WebSockets**).

> **Analogy** 📬
>
> **Picture it — waiting for a parcel**
>
> *Polling* is walking to the post office every hour to ask if anything arrived. *Long polling* is standing at the counter until a parcel arrives, then walking back to the end of the line. *SSE* is a courier who rings your bell for every parcel and checks your last receipt number (`Last-Event-ID`) to deliver anything you missed while away. *WebSockets* is an open phone call all day: both sides talk freely, but someone pays for the open line and nobody redials automatically if it drops.

> **Interactive animation:** `push-channels` — rendered by the page script in the HTML version.

Connections *will* drop — every deploy drops all of them at once. SSE shines because `EventSource` reconnects automatically after a dropped connection and sends `Last-Event-ID`, so the server can replay missed events ([topic 37](#37-sse-internals) shows the one case where it does not come back):

> **Interactive animation:** `sse-resume` — rendered by the page script in the HTML version.

```python
# Replay missed SSE events from a per-order backlog using Last-Event-ID.
backlog = [(1, "preparing"), (2, "picked_up"), (3, "nearby")]

def replay_sse(last_event_id):
    return [f"id: {seq}\ndata: {state}\n\n" for seq, state in backlog if seq > last_event_id]   # a blank line ends an event

print(replay_sse(1))   # ['id: 2\ndata: picked_up\n\n', 'id: 3\ndata: nearby\n\n']
```

```javascript
// Replay missed SSE events from a per-order backlog using Last-Event-ID.
const backlog = [[1, "preparing"], [2, "picked_up"], [3, "nearby"]];

const replaySse = (lastEventId) =>
  backlog.filter(([id]) => id > lastEventId).map(([id, state]) => `id: ${id}\ndata: ${state}\n\n`);

console.log(replaySse(1));   // [ 'id: 2\ndata: picked_up\n\n', 'id: 3\ndata: nearby\n\n' ]
```

> **Diagram:** `push-decision` — Two Questions Pick the Channel. Does the client also send often? yes: WebSocket. Otherwise: must updates arrive within a second or two? yes: SSE. no: polling with an ETag.

#### When to Use It & How to Approach Problems with It

1. **Which way does the data flow?** Server to browser only: start with SSE. Both ways and often: WebSockets.
2. **Updates are rare and a delay is fine?** Polling may be enough. Divide the number of clients by the interval to see the request rate.
3. **Plan for drops from the start.** Every deploy closes all connections, so decide how a client catches up, for example with `Last-Event-ID`.
4. **A browser or phone cannot be called directly.** The client opens the connection; for another company's server, use a [topic 14](#14-webhooks-and-async-request-reply) webhook.

<a id="13-1-what-polling-costs"></a>

#### What polling really costs

Two numbers decide whether polling is good enough. Both follow from the interval:

```text
2,000,000 clients, one request every 5 s     = 400,000 requests per second
average delay until the user sees a change   = 5 s / 2 = 2.5 s

  2,000 clients, one request every 30 s      = about 67 requests per second
average delay                                = 15 s
```

The first case needs a stream. The second is an internal dashboard, and polling is the *right* answer there: no open connections, no backplane, nothing special during a deploy.

- **Strength — SSE is plain HTTP** — Keeps your existing auth, CORS, HTTP/2 multiplexing, and auto-reconnect with `Last-Event-ID`. Default to SSE for dashboards, feeds, AI streaming, and order tracking.
- **Strength — WebSockets give low-latency two-way framing** — Essential for chat, multiplayer games, and collaborative editors where the client sends high-frequency frames too.
- **Weakness — long-lived connections turn stateless servers stateful** — Deploys trigger reconnect storms (use jittered reconnect), autoscaling depends on open sockets, and multi-node delivery requires a pub/sub backplane.

> **Warning**
>
> **Proxy buffering breaks SSE in production.** If updates work locally but arrive in sudden bursts in production, nginx or your CDN is buffering the stream. Send `Cache-Control: no-cache` and `X-Accel-Buffering: no`, and disable gzip compression on `text/event-stream`.

### Questions

1. Choose polling, SSE or WebSockets for live order status

A food-delivery app shows live order status ("preparing", "picked up", "2 minutes away") to 2 million concurrent users. Would you choose polling, SSE, or WebSockets?

#### 1. Server-Sent Events With Resume **One-way traffic only**

Choose **SSE**. Traffic is strictly server → client, so WebSockets add unnecessary protocol complexity (custom heartbeats, acks, reconnect logic), while 5-second polling would create 400,000 req/s of mostly empty responses. Assign each order event a monotonic `id`, keep a short backlog for `Last-Event-ID` resume when phones enter tunnels, fan out across nodes via a pub/sub backplane, send `: keepalive` comments every 15 s, and jitter the `retry:` delay so deploys do not cause a thundering herd.

> **Interactive animation:** `q-13-sse-order-status`

2. Pick a channel for five live features and defend each choice

Pick a channel for each feature and defend it in one sentence: (a) a shared text editor, (b) progress of a file import, (c) a stock ticker on a public page, (d) "new version available, please reload", (e) tokens from a language model.

#### 1. Follow the Traffic Direction **WebSocket only for two-way**

1. **(a) Shared editor → WebSocket.** Every key press travels up, and other people's changes travel down, many times per second in both directions.
2. **(b) Import progress → polling the job resource** every few seconds ([topic 14](#14-webhooks-and-async-request-reply)). It is short, one-way and nobody needs it within 100 ms. SSE is fine if you already have it.
3. **(c) Stock ticker → SSE.** Pure server → client, text, many viewers. Send the *latest* price at most a few times per second; nobody can read more, and a slow client should get the newest value, not a queue of old ones.
4. **(d) New version → polling** a small static file with an `ETag` every few minutes. A stream per open tab for one event per week is a waste.
5. **(e) Model tokens → a streamed HTTP response**, usually in SSE format and read with `fetch()`. The answer belongs to one `POST` request, so there is nothing to subscribe to. `EventSource` cannot send a `POST`.

The pattern behind the answers: who sends, how often, how late may it be, and does it have to survive a reconnect.

<a id="14-webhooks-and-async-request-reply"></a>

## 14. Webhooks & Async Request-Reply

### Theory

- **Webhook** `server → server` <!-- ok -->
- **Retry window** `hours, not ms` <!-- bad -->
- **Long job** `202 + status URL` <!-- great -->
- **Reply matching** `correlation id` <!-- good -->

Two patterns cover work whose answer cannot return on the original HTTP connection. A **webhook** pushes events to another company's HTTP endpoint — which you do not control and which may be offline for hours. **Asynchronous Request-Reply** handles jobs that outlast any sane load-balancer timeout (PDF exports, ML inference, bulk imports): return `202 Accepted` with a `Location` status URL immediately, and let the client poll, stream, or receive a webhook when finished.

> **Analogy** 🎫
>
> **Picture it — a dry cleaner's claim ticket**
>
> You do not stand at the counter while your suit is cleaned. You take a numbered ticket and leave. Later you check the status board (*polling the status URL*) or get a text when it is ready (*webhook*). The ticket number is the **correlation ID** linking the finished suit back to your request.

> **Interactive animation:** `webhook-retry` — rendered by the page script in the HTML version.

> **Interactive animation:** `async-request-reply` — rendered by the page script in the HTML version.

```python
# Async Request-Reply: POST returns 202 + job handle; idempotency key deduplicates double clicks.
jobs = {}

def start_job(idem_key):
    if idem_key in jobs:
        return (202, jobs[idem_key], "reused")
    job = {"job_id": f"job_{len(jobs) + 1}", "status": "queued"}
    jobs[idem_key] = job
    return (202, job, "created")

print(start_job("stmt-2026-u9"))   # (202, {'job_id': 'job_1', 'status': 'queued'}, 'created')
print(start_job("stmt-2026-u9"))   # (202, {'job_id': 'job_1', 'status': 'queued'}, 'reused')
```

```javascript
// Async Request-Reply: POST returns 202 + job handle; idempotency key deduplicates double clicks.
const jobs = new Map();

function startJob(idemKey) {
  if (jobs.has(idemKey)) return [202, jobs.get(idemKey), "reused"];
  const job = { jobId: `job_${jobs.size + 1}`, status: "queued" };
  jobs.set(idemKey, job);
  return [202, job, "created"];
}

console.log(startJob("stmt-2026-u9"));   // [ 202, { jobId: 'job_1', status: 'queued' }, 'created' ]
console.log(startJob("stmt-2026-u9"));   // [ 202, { jobId: 'job_1', status: 'queued' }, 'reused' ]
```

#### When to Use It & How to Approach Problems with It

1. **Work takes longer than a request should?** Return `202 Accepted` with a `Location` status URL and do the work in the background.
2. **The client may never see the `202`?** Accept an idempotency key, so a repeat returns the same job instead of starting a second one.
3. **Designing the status endpoint?** Answer `200` for a running or a failed job, with the state in the body. A `500` means the endpoint itself broke.
4. **Telling another company's server?** Send a webhook and keep retrying for hours, because their endpoint may be offline.

<a id="14-1-the-whole-conversation"></a>

#### The whole conversation on the wire

```text
-> POST /statements                 Idempotency-Key: stmt-2026-u9
<- 202 Accepted                     Location: /jobs/job_1     Retry-After: 5

-> GET /jobs/job_1
<- 200 OK                           {"status": "running", "progress": 40}     Retry-After: 10

-> GET /jobs/job_1
<- 303 See Other                    Location: /statements/2026.pdf

-> GET /statements/2026.pdf
<- 200 OK                           (the file)
```

1. **A running job is a `200`, not another `202`.** The question "what is the state of job 1?" was answered completely.
2. **A failed job is also a `200`**, with `"status": "failed"` and a reason. A `500` would mean that the *status endpoint* is broken, and clients would keep retrying.
3. **The server sets the pace.** During an incident, raise `Retry-After` to 60 and the polling load falls without a new client version.

> **Diagram:** `job-status-lifecycle` — The Job's State Is in the Body, Not the Error Code. `POST /statements` → 202 → queued → running (200, 40%) → done (303 to the file) or failed (200 with a reason) → later 410 Gone.

- **Strength — releases connections in milliseconds** — Load balancers never time out, workers scale independently, and deploys mid-job lose nothing because job state lives in a database.
- **Weakness — you now own a job lifecycle and untrusted URLs** — Jobs need persistence, progress reporting, and expiry (`410 Gone`); webhooks need HMAC signatures, long retry schedules, and SSRF validation.

> **Warning**
>
> **Never hold an HTTP request open for a 2-minute job.** The load balancer kills it at 60 s, the user clicks again, and now two expensive jobs run in parallel. Always return `202 Accepted` with an idempotency key and a `Retry-After` header on the status endpoint.

### Questions

1. Redesign a 3-minute PDF download that times out

A "Download Annual Statement" endpoint takes 3 minutes to generate a PDF, times out at the load balancer, and causes duplicate jobs when users click twice. Redesign it.

#### 1. Idempotent Job With Status Endpoint **202 instead of waiting**

Split submission from completion: `POST /statements` requires an `Idempotency-Key`, creates a durable job row + outbox event in one transaction, and immediately returns `202 Accepted` with `Location: /jobs/{id}` and `Retry-After: 5`. A background worker builds the PDF and uploads it to object storage. `GET /jobs/{id}` returns progress until done, then responds `303 See Other` pointing to a signed download URL.

```python
def handle_statement(jobs, idem_key):
    if idem_key not in jobs:
        jobs[idem_key] = {"id": f"job-{len(jobs)+1}", "status": "running", "file": None}
    return 202, {"Location": f"/jobs/{jobs[idem_key]['id']}", "Retry-After": "5"}

def check_status(job):
    if job["status"] == "succeeded":
        return 303, {"Location": job["file"]}
    return 200, {"status": job["status"], "Retry-After": "10"}

jobs = {}
print(handle_statement(jobs, "req-9"))           # (202, {'Location': '/jobs/job-1', 'Retry-After': '5'})
jobs["req-9"].update(status="succeeded", file="/files/stmt-1.pdf")
print(check_status(jobs["req-9"]))               # (303, {'Location': '/files/stmt-1.pdf'})
```

```javascript
function handleStatement(jobs, idemKey) {
  if (!jobs[idemKey]) {
    jobs[idemKey] = { id: `job-${Object.keys(jobs).length + 1}`, status: "running", file: null };
  }
  return [202, { Location: `/jobs/${jobs[idemKey].id}`, "Retry-After": "5" }];
}

function checkStatus(job) {
  if (job.status === "succeeded") return [303, { Location: job.file }];
  return [200, { status: job.status, "Retry-After": "10" }];
}

const jobs = {};
console.log(handleStatement(jobs, "req-9"));   // [ 202, { Location: '/jobs/job-1', 'Retry-After': '5' } ]
Object.assign(jobs["req-9"], { status: "succeeded", file: "/files/stmt-1.pdf" });
console.log(checkStatus(jobs["req-9"]));       // [ 303, { Location: '/files/stmt-1.pdf' } ]
```

> **Interactive animation:** `q-14-statement-job`

2. The 202 response is lost. How does the client find the job?

The client sends `POST /statements` and the `202` response gets lost. Now a job is running and the client has no `Location`. How does it find the job?

#### 1. Repeat With the Same Key **No second job**

It repeats the `POST` with the **same `Idempotency-Key`**. The server finds the key, does not start a second job, and returns the same `202` with the same `Location`. This is why the key must be stored on the client *before* the first request: in memory for a page, in the database for a backend job.

There is a second design that avoids the problem completely: let the **client choose the job id**. It creates a UUID and sends `PUT /jobs/6f1c...`. `PUT` is idempotent by definition, the client always knows the address of its job, and no extra header is needed.

What does not work is a search such as "give me my latest job". Two tabs or two retries make "latest" ambiguous, and the user downloads the wrong statement.

<a id="15-basic-recap"></a>

## 15. Basic Recap

### Theory

Everything in Basic compressed into two quick decision lists you can keep beside your editor.

<a id="basic-pick-a-style"></a>

#### Pick a communication style

1. **Caller needs the answer right now** — use synchronous RPC (**gRPC** internally, **REST** at the public edge, **GraphQL** for varied UI clients). You accept that latency adds and availability multiplies.
2. **Caller needs only an acknowledgement** — use a **queue** (competing consumers). You accept eventual consistency and duplicate handling.
3. **Announcing a fact to unknown listeners** — use a **topic** (pub/sub fan-out). You accept an implicit call graph and a public event schema.
4. **Need replay or multiple independent readers** — use a **log** (Kafka, Pulsar, Kinesis). You accept partition-capped parallelism and rebalance duplicates.
5. **Pushing live updates to a browser** — default to **SSE**; reach for **WebSockets** only when the client also sends frequently. You accept stateful connections and a pub/sub backplane.
6. **Notifying another company's server** — use a signed **webhook** retried over hours. You accept out-of-order delivery and endpoints you cannot inspect.
7. **Job outlasts any HTTP timeout** — use **Async Request-Reply** (`202 Accepted` + status URL + `Retry-After`). You accept storing a durable job resource.

<a id="basic-pick-a-guardrail"></a>

#### Pick a reliability guardrail

1. **Calls hang forever** — set explicit **connect + read timeouts** and propagate an absolute **deadline**.
2. **Transient blips reach users** — **retry with exponential backoff and full jitter** at one layer only, under a retry budget.
3. **Retries cause duplicate writes** — enforce a client-minted **idempotency key** via a database `UNIQUE` constraint.
4. **One sick dependency drags down your service** — isolate pools with a **bulkhead**, fail fast with a **circuit breaker**, and serve a **fallback**.
5. **One malformed message stalls a queue** — route poison pills to a **Dead Letter Queue** and bound queue depth with **backpressure**.
6. **Database and broker drift apart** — use the **Transactional Outbox** (or CDC); never `db.save()` followed by `broker.publish()`.
7. **Multi-service workflow fails halfway** — use a **Saga** with idempotent compensations, placing irreversible steps last.

<a id="basic-check-yourself"></a>

#### Check yourself

Answer each question in one or two sentences before you go on. The number shows where to look if you hesitate.

1. Your call timed out. Name the three things that may have happened on the server. ([topic 1](#1-the-third-outcome))
2. Why is `await fetch()` not asynchronous *communication*? ([topic 2](#2-sync-vs-async))
3. Why should the timeout of an inner call be shorter than the timeout of the outer one? ([topic 5](#5-timeouts-and-deadlines))
4. What does jitter add that exponential backoff does not have? ([topic 6](#6-retries-and-backoff))
5. Who creates the idempotency key, and when? ([topic 7](#7-idempotency-keys))
6. What does an open circuit breaker do with a request? ([topic 8](#8-circuit-breakers-and-bulkheads))
7. Two services read from one queue. Why does each of them miss messages? ([topic 9](#9-queues-and-topics))
8. Ack before the work or after the work: which one loses messages, which one repeats them? ([topic 10](#10-delivery-and-ordering))
9. Why can `try/catch` not repair a dual write? ([topic 11](#11-dual-write-and-outbox))
10. What is the difference between a rollback and a compensation? ([topic 12](#12-sagas))

> **Tip**
>
> **You can now…** design everyday service-to-service APIs, bound every remote call with deadlines and jittered retries, make writes safe with idempotency keys, decouple background work with queues and outboxes, and stream updates cleanly to browsers. Ready to go under the hood? Continue to **Advanced** (Topics 16–46) for wire protocols, meshes, zero-trust security, Kafka internals, consensus, and observability.

---

<a id="advanced"></a>

## Advanced

Wire internals, production failure modes, zero-trust service security, streaming logs, consensus, and observability — building directly on Basic without repeating it.

<a id="unit-5"></a>

## Unit 5 — Wire Foundations & Contracts

What actually travels over sockets: coupling dimensions, TCP/HTTP/2/HTTP/3 mechanics, binary wire encodings, schema compatibility rules, and zero-downtime API versioning.

<a id="16-coupling-spectrum"></a>

## 16. The Coupling Spectrum & Remote Call Semantics

### Theory

- **Temporal** `both up now` <!-- bad -->
- **Spatial** `knows address` <!-- ok -->
- **Schema** `shared wire contract` <!-- ok -->
- **Failure** `cascades upward` <!-- bad -->

In [topic 2](#2-sync-vs-async) you split calls into synchronous vs asynchronous ones. Under the hood, "coupling" is not a single toggle — it is four independent axes: **temporal** (must both services be alive simultaneously?), **spatial** (must the caller know the receiver's location?), **schema** (how tightly bound are the payload types?), and **failure** (does the receiver's outage break the caller?). Every communication pattern trades one axis for another.

> **Analogy** 🔌
>
> **Picture it — a phone call vs a PO box vs a newspaper classified**
>
> A phone call couples you in time and space (both must answer now, and you need the number). A PO box breaks temporal coupling (drop mail anytime) while keeping spatial coupling (you know the box). A newspaper classified breaks both — publishers and readers never meet, but they still share a **schema** (language and format).

> **Diagram:** `coupling-axes` — A Broker Loosens Three Couplings, but Schema Stays. Direct HTTP call: temporal, spatial, failure and schema coupling. Broker event: only the topic name, later backlog, and the shared schema remain.

```python
# Classify coupling dimensions for a direct RPC vs a brokered event.
def classify_call(waits_for_reply, knows_address, shares_payload):
    dims = []
    if waits_for_reply: dims += ["temporal", "failure"]
    if knows_address: dims.append("spatial")
    if shares_payload: dims.append("schema")
    return dims

print("direct HTTP:", classify_call(True, True, True))     # direct HTTP: ['temporal', 'failure', 'spatial', 'schema']
print("broker event:", classify_call(False, False, True))  # broker event: ['schema']
```

```javascript
// Classify coupling dimensions for a direct RPC vs a brokered event.
function classifyCall({ waitsForReply, knowsAddress, sharesPayload }) {
  const dims = [];
  if (waitsForReply) dims.push("temporal", "failure");
  if (knowsAddress) dims.push("spatial");
  if (sharesPayload) dims.push("schema");
  return dims.join(", ");
}

console.log("direct HTTP:", classifyCall({ waitsForReply: true, knowsAddress: true, sharesPayload: true }));
// direct HTTP: temporal, failure, spatial, schema
console.log("broker event:", classifyCall({ sharesPayload: true }));
// broker event: schema
```

#### When to Use It & How to Approach Problems with It

1. **Ask four questions about a call:** must both be up now, must the caller know the address, how tight is the schema, does an outage spread?
2. **Added a broker but the caller still waits for the answer?** You removed almost nothing. A direct call is simpler.
3. **Services that must be released together?** Find which coupling ties them and remove one at a time, often the schema first, see [topic 19](#19-schema-evolution).
4. **Using RPC that looks like a local call?** Still give it a deadline and handle its status codes.

<a id="16-1-rpc-illusion"></a>

#### The RPC transparency illusion

Early RPC frameworks (CORBA, Java RMI) tried to make remote calls look identical to local method calls. That abstraction leaks catastrophically: a local call never times out after mutating state, never suffers a 200 ms network partition, and never returns a partial byte stream. Modern RPC (gRPC, Connect) embraces explicit contexts, deadlines, and typed status codes so the caller can never forget the wire is there.

<a id="16-2-patterns-side-by-side"></a>

#### The patterns side by side

```text
Pattern                    temporal      spatial        schema   failure
Direct REST / gRPC         yes           yes            yes      immediate
RPC through a mesh         yes           name only      yes      immediate
Work queue                 no            queue name     yes      later, as a backlog
Topic / log                no            topic name     yes      later, as consumer lag
202 + status URL           short         yes            yes      only while submitting
Shared database table      no            yes            hidden   through locks and migrations
```

The last line deserves attention. Two services that share a table look decoupled, because nobody calls anybody. In fact they have the strongest schema coupling of all: every column is a public contract that nobody wrote down.

> **Interactive animation:** `coupling-broker` — rendered by the page script in the HTML version.

- **Strength — explicit coupling analysis prevents accidental monoliths** — Mapping the four axes reveals when a "microservices" architecture is actually a distributed monolith with synchronous failure chains.
- **Weakness — decoupling everything creates operational fog** — Eliminating temporal and spatial coupling everywhere makes tracing, debugging, and end-to-end latency budgets dramatically harder.

> **Interview**
>
> **What interviewers probe:** "You replaced a REST call with Kafka — are the two services now decoupled?" Answer: you removed *temporal* and *spatial* coupling, but **schema coupling** and **semantic coupling** (what `OrderPlaced` means) remain — and are often harder to evolve because you no longer see who reads the topic.

### Questions

1. What coupling did publishing to Kafka and polling Redis remove?

Service A publishes an event to Kafka and then blocks polling a Redis key until Service B processes it and writes a result. What coupling did this actually remove?

#### 1. Use a Direct Synchronous Call **Almost nothing removed**

Almost none. Spatial coupling is slightly looser, but temporal and failure coupling are still 100% present — if Service B is down or lagging, Service A still times out and fails. Worse, you added broker latency, Redis polling load, and harder tracing. If the caller genuinely cannot proceed without the answer, a direct synchronous RPC with a strict deadline is simpler and faster.

> **Interactive animation:** `q-16-kafka-redis-wait`

2. Three services must be released together. Untangle them

Three "independent" services must always be released together on Friday evening, in a fixed order. Which couplings cause this, and how do you remove them one at a time?

#### 1. Remove Couplings One by One **A distributed monolith**

This is a **distributed monolith**: the cost of a network without the benefit of independence. Look for these causes:

1. **Schema coupling without compatibility rules** — Service A sends a field that service B must understand at once. Fix: only additive changes, checked in CI ([topic 19](#19-schema-evolution)). Then the order of releases no longer matters.
2. **A shared database table or shared entity library** — One change recompiles everybody. Fix: one owner per table; others use its API or its events. Share small technical libraries, never domain classes.
3. **Long synchronous chains** — A calls B calls C, so one feature touches all three. Fix: ask whether the split is right. Two services that always change together are often one service.
4. **Meaning** — B relies on "status 3 comes only after the invoice exists". No schema check sees this. Fix: write such rules down as contract tests ([topic 43](#43-testing-contracts-chaos)).

Start with number 1, because it is cheap and removes most of the Friday problem within a sprint. Merging services back together is a valid result, not a defeat.

<a id="17-transports-deep-dive"></a>

## 17. Transports Deep Dive: TCP, HTTP/1.1, HTTP/2 & HTTP/3

### Theory

- **HTTP/1.1** `1 req/conn + HoL` <!-- bad -->
- **HTTP/2** `multiplexed streams` <!-- good -->
- **HTTP/3 (QUIC)** `UDP, no TCP HoL` <!-- great -->
- **Keep-alive** `reuse TLS handshakes` <!-- great -->

Every REST, gRPC, and GraphQL call rides on a transport layer whose quirks show up directly in your p99 latency. Opening a fresh TCP + TLS 1.3 connection costs 2 network round trips before the first request can leave (3 with TLS 1.2), and TCP slow start then keeps the first responses slow. Reusing connections via pooling is mandatory — but *how* connections are reused differs sharply across HTTP versions.

> **Analogy** 🛣️
>
> **Picture it — a one-lane bridge vs a multi-lane highway vs separate ferries**
>
> *HTTP/1.1* is a one-lane bridge: one slow truck blocks every car behind it, so browsers open 6 bridges in parallel. *HTTP/2* puts 100 lanes onto one TCP bridge — great until one pothole (a dropped TCP packet) halts all 100 lanes while TCP retransmits. *HTTP/3 (QUIC)* runs independent streams over UDP: a dropped packet only pauses the single stream that owned it.

#### When to Use It & How to Approach Problems with It

1. **High p99 on short calls?** Check whether each request opens a new connection. Reuse them with a pool and keep-alive.
2. **New pods stay idle with gRPC?** HTTP/2 holds long connections, so balance per request, not per connection, see [topic 4](#4-discovery-and-load-balancing).
3. **Rare 502 errors behind a load balancer?** Compare idle timeouts. The server must keep a connection open longer than the balancer does.
4. **Lossy network and many parallel streams?** Think of HTTP/3: a lost packet pauses only the stream that owned it.

<a id="17-1-hol-blocking"></a>

#### Head-of-line blocking at two layers

1. **HTTP/1.1 application HoL** — A connection must finish receiving Response 1 before sending Request 2. Under load, you maintain large connection pools (hundreds of sockets per peer), burning file descriptors and TLS memory.
2. **HTTP/2 TCP-level HoL** — HTTP/2 multiplexes many logical streams over *one* TCP connection, eliminating application HoL and compressing headers with HPACK. However, TCP delivers an ordered byte stream: a single lost packet stalls *all* multiplexed streams on that socket until retransmitted. Also, L4 load balancers see only one long-lived TCP connection and pin all HTTP/2 traffic to a single backend pod unless you use L7 load balancing!
3. **HTTP/3 over QUIC** — Moves streams, encryption (TLS 1.3), and congestion control into user-space over UDP. Streams are independent on loss, 0-RTT resumption speeds up reconnects, and **Connection IDs** survive Wi-Fi → 5G IP changes on mobile.

> **Diagram:** `hol-blocking` — One Lost Packet: HTTP/2 Stops Everything, HTTP/3 Stops One Stream. HTTP/2: streams A, B and C share one TCP connection, a packet of B is lost, all three wait. HTTP/3: only B waits, A and C are delivered.

> **Interactive animation:** `hol-packet-loss` — rendered by the page script in the HTML version.

The next snippet shows the application layer: the total time is the same, but with HTTP/2 the three small responses no longer wait behind the big one.

```python
# One connection, one big response (200 ms of link time) and three small ones (10 ms each).
# When does each response finish?
def http11_finish(sizes_ms):              # strictly one after the other
    out, clock = [], 0
    for ms in sizes_ms:
        clock += ms
        out.append(clock)
    return out

def http2_finish(sizes_ms):               # frames of all open streams take turns
    left, out, clock = list(sizes_ms), [0] * len(sizes_ms), 0
    while any(left):
        for i, ms in enumerate(left):
            if ms:
                clock += 1
                left[i] -= 1
                if left[i] == 0:
                    out[i] = clock
    return out

print("HTTP/1.1:", http11_finish([200, 10, 10, 10]))   # HTTP/1.1: [200, 210, 220, 230]
print("HTTP/2:  ", http2_finish([200, 10, 10, 10]))    # HTTP/2:   [230, 38, 39, 40]
```

```javascript
// One connection, one big response (200 ms of link time) and three small ones (10 ms each).
// When does each response finish?
function http11Finish(sizesMs) {            // strictly one after the other
  let clock = 0;
  return sizesMs.map((ms) => (clock += ms));
}

function http2Finish(sizesMs) {             // frames of all open streams take turns
  const left = [...sizesMs], out = [];
  let clock = 0;
  while (left.some(Boolean)) {
    left.forEach((ms, i) => {
      if (!ms) return;
      clock += 1;
      left[i] -= 1;
      if (left[i] === 0) out[i] = clock;
    });
  }
  return out;
}

console.log("HTTP/1.1:", http11Finish([200, 10, 10, 10]));   // HTTP/1.1: [ 200, 210, 220, 230 ]
console.log("HTTP/2:  ", http2Finish([200, 10, 10, 10]));    // HTTP/2:   [ 230, 38, 39, 40 ]
```

<a id="17-2-connection-setup-cost"></a>

#### What a new connection costs

Count round trips (RTT) until the first response byte. With 80 ms to the server:

```text
TCP + TLS 1.2     1 + 2 + 1 (request) = 4 RTT = 320 ms
TCP + TLS 1.3     1 + 1 + 1 (request) = 3 RTT = 240 ms
QUIC (HTTP/3)     1     + 1 (request) = 2 RTT = 160 ms
QUIC with 0-RTT   request travels in the first packet = 1 RTT = 80 ms
Reused connection                       1 RTT = 80 ms
```

1. **Reuse beats every protocol upgrade.** A connection pool gives you the last line today, with any HTTP version.
2. **0-RTT data can be replayed.** An attacker who records the first packet can send it again, so servers must accept only safe, idempotent requests there. A `POST /charge` does not belong in 0-RTT.
3. **HTTP/3 pays off on lossy, changing networks** such as phones. Between servers in one datacenter, packet loss is rare and HTTP/2 over TCP is usually enough.

- **Strength — HTTP/2 + L7 LB slashes connection count and tail latency in datacenters** — Packet loss inside a datacenter is near zero, so TCP HoL rarely bites while multiplexing shines.
- **Weakness — L4 load balancing breaks HTTP/2 scaling** — Adding 10 new backend pods does nothing if existing clients keep multiplexing all RPCs over old TCP connections to the original 2 pods.

> **Warning**
>
> **HTTP/2 + L4 load balancer = hot pods.** When you autoscale a gRPC service behind a Kubernetes ClusterIP (L4) or AWS NLB, new pods receive almost zero traffic because existing clients reuse their pinned HTTP/2 TCP sockets. Fix it with an L7 proxy (Envoy/service mesh), client-side gRPC load balancing, or `MAX_CONNECTION_AGE` on the server to force periodic graceful reconnects.

### Questions

1. New pods sit idle after moving to gRPC on Kubernetes. Why?

You migrated an internal service from REST/HTTP/1.1 to gRPC/HTTP/2 on Kubernetes. After autoscaling from 4 pods to 12 during peak traffic, the 8 new pods sit at 0% CPU while the original 4 melt down. Why?

#### 1. Balance per Request **Connections never move**

Kubernetes `ClusterIP` services are balanced by kube-proxy rules (`iptables` or `nftables`) at Layer 4, which choose a pod once per TCP connection. HTTP/1.1 opened new connections frequently enough to spread load; HTTP/2 opens one persistent TCP connection per client and multiplexes thousands of RPCs over it. The 8 new pods never get existing connections. Fix it by using a headless service with client-side gRPC round-robin, an L7 mesh/proxy (Envoy), or configuring gRPC `MaxConnectionAge` (e.g. 5 minutes) with jitter so clients smoothly rebalance.

2. Find why an API behind a load balancer returns rare 502 errors

A Node.js API runs behind an AWS Application Load Balancer. About one request in a thousand returns `502`, at any time of day, also at low traffic. The application log shows no error and not even the request. What is it?

#### 1. Align the Idle Timeouts **60 s versus 5 s**

A race between two idle timers. The load balancer keeps connections to your server open and reuses them. By default the ALB closes an idle connection after 60 seconds, but a Node.js HTTP server closes it after only **5 seconds**. Sometimes the load balancer sends a request at the very moment the server closes the socket. The request hits a closed connection, the load balancer answers `502`, and your code never saw anything.

```text
Load balancer                         Node.js server
idle for 4.99 s ...                   idle for 5.00 s: closes the socket
sends GET /orders        ------->     (closed)
gets a reset             <-------     RST
returns 502 to the user
```

The rule: **the side that receives requests must keep idle connections longer than the side that sends them.**

```javascript
import { createServer } from "node:http";

const server = createServer((req, res) => res.end("ok"));
console.log("default:", server.keepAliveTimeout, "ms");   // default: 5000 ms

server.keepAliveTimeout = 65_000;    // longer than the load balancer's 60 s
server.headersTimeout = 66_000;      // and a little longer than keepAliveTimeout
```

The same rule applies to every pair in the chain: CDN → load balancer → proxy → application. The symptom "a few 502s, no logs, worse at *low* traffic" is typical, because connections are idle more often when there is little traffic.

> **Interactive animation:** `q-17-idle-timeout-502`

<a id="18-serialization-formats"></a>

## 18. Serialization Formats: JSON, Protobuf, Avro & FlatBuffers

### Theory

- **JSON** `self-describing text` <!-- ok -->
- **Protobuf** `tag + varint binary` <!-- great -->
- **Avro** `schema-less payload` <!-- great -->
- **FlatBuffers** `zero-copy reads` <!-- good -->

In [topic 3](#3-rest-grpc-graphql) you saw that binary payloads are ~4× smaller than JSON. Here is *how* they achieve it, and why size is often secondary to **CPU parsing cost** and **schema evolution safety**.

> **Analogy** 🏷️
>
> **Picture it — labelled boxes vs numbered slots vs a blueprint**
>
> *JSON* writes `"order_id":` on every single box. *Protobuf* stamps a 1-byte field number (`1`) and a compact variable-length integer (**varint**). *Avro* omits even the field numbers — it relies on both reader and writer having the exact schema blueprint (on Kafka, each message starts with one marker byte and a 4-byte Schema Registry ID that says which schema to load). *FlatBuffers* lays bytes out in memory order so you can read a field at an offset without parsing the rest of the message at all.

> **Interactive animation:** `wire-formats` — rendered by the page script in the HTML version.

> **Diagram:** `varint-300` — The Number 300 Becomes Two Bytes: ac 02. 300 in binary is 1 0010 1100 → cut into 7-bit groups 10 and 0101100 → low group first with the continue bit 1 0101100 = ac, then 0 0000010 = 02.

#### When to Use It & How to Approach Problems with It

1. **Public API or easy debugging matters?** Stay with JSON. Move to a binary format when size or parsing CPU is a measured cost.
2. **Choosing a binary format:** Protobuf for service calls, Avro for streams with a schema registry, FlatBuffers to read fields without parsing.
3. **A field is often negative in Protobuf?** Declare it `sint32` or `sint64`. A plain `int64` sends `-1` as 10 bytes.
4. **Large 64-bit ids going to a browser?** Send them as strings. A JavaScript number holds only 53 bits exactly.

<a id="18-1-varints"></a>

#### How Protobuf varints save bytes

Small integers dominate real payloads (status enums, quantities, field tags). Instead of spending 8 bytes on every `int64`, Protobuf encodes 7 bits per byte and uses the top bit (`0x80`) as a continuation flag:

```python
# Protobuf base-128 varints: numbers below 128 fit in 1 byte.
def encode_varint(n):
    out = []
    while True:
        byte = n & 0x7F
        n >>= 7
        if n:
            out.append(byte | 0x80)
        else:
            out.append(byte)
            return bytes(out)

print("varint(1):", encode_varint(1).hex())          # varint(1): 01
print("varint(300):", encode_varint(300).hex())      # varint(300): ac02
print("varint(150000):", encode_varint(150000).hex())# varint(150000): f09309
```

```javascript
// Protobuf base-128 varints: numbers below 128 fit in 1 byte.
function encodeVarint(n) {
  const out = [];
  while (n > 127) {
    out.push((n % 128) | 0x80);      // low 7 bits, with the "more bytes follow" bit set
    n = Math.floor(n / 128);
  }
  out.push(n);
  return Buffer.from(out).toString("hex");
}

console.log("varint(1):", encodeVarint(1));             // varint(1): 01
console.log("varint(300):", encodeVarint(300));         // varint(300): ac02
console.log("varint(150000):", encodeVarint(150000));   // varint(150000): f09309
```

Negative numbers are the exception to "small numbers are small". A negative `int32` or `int64` is sent as a 64-bit two's complement value, so `-1` takes 10 bytes. If a field is often negative, declare it `sint32` or `sint64`: the **ZigZag** mapping (0, -1, 1, -2 → 0, 1, 2, 3) makes small negative numbers small again.

<a id="18-2-reading-bytes-by-hand"></a>

#### Reading a message by hand

Every field starts with one tag: `field number × 8 + wire type`. Wire type 0 is a varint, wire type 2 means "a length follows". That is all you need to read a message without the schema:

```text
Order { order_id = "A-4471"  total_minor = 8210 }     (fields 1 and 3)

0a 06 41 2d 34 34 37 31 18 92 40

0a                 = 1 x 8 + 2     field 1, length follows
06                                 6 bytes
41 2d 34 34 37 31                  "A-4471"
18                 = 3 x 8 + 0     field 3, varint
92 40              = 18 + 64 x 128 = 8210
```

Eleven bytes, and no field name in them. This also explains two rules from [topic 19](#19-schema-evolution): the *number* is the contract, not the name, and an old reader can skip a field it does not know, because the wire type says where the field ends.

- **Strength — Protobuf balances compactness, speed, and independent evolution** — Unknown fields are skipped cleanly, making rolling upgrades safe across polyglot teams.
- **Strength — Avro shines in high-volume Kafka streams and data lakes** — Zero per-record field tags means minimal storage overhead when writing millions of events per second.
- **Weakness — Proto3 default-value ambiguity** — In proto3, an unset `int32` and an explicit `0` are indistinguishable on the wire unless you declare the field `optional` (presence tracking). Never use a bare `int32` where `0` differs from "not provided". Newer files that start with `edition = "2023";` or later instead of `syntax = "proto3";` track presence by default.

> **Warning**
>
> **Never use `float` or `double` for money in any wire format.** Binary floating point cannot represent `0.10` exactly. Serialize money as integer minor units (`int64 total_minor` + `string currency`) or fixed-point decimals.

### Questions

1. When would you pick Avro or FlatBuffers over Protobuf?

When would you pick Avro over Protobuf, and when would you pick FlatBuffers over both?

#### 1. Match Format to Workload **Streams versus parsing speed**

Pick **Avro** for append-only analytical event streams (Kafka → Parquet/Iceberg) where you already run a Schema Registry and want dynamic schema resolution without generating code for every Hadoop/Spark consumer. Pick **FlatBuffers** (or Cap'n Proto) when parsing latency and GC allocations are the bottleneck — e.g. game servers, high-frequency trading, or reading one field out of a 5 MB cached object without deserializing the whole blob.

2. A large `int64` id changes in the browser. Which side has the bug?

A gRPC service returns `order_id` as `int64`. The backend logs show `9007199254740993`, but the web page shows `9007199254740992`, and "open order" returns `404`. Which side has the bug?

#### 1. Send 64-Bit Ids as Strings **53-bit precision limit**

The JSON step in the middle. A JavaScript number is a 64-bit float with 53 bits for the integer part, so not every integer above `2^53 - 1` exists:

```javascript
const wire = '{"order_id": 9007199254740993}';

console.log(Number.MAX_SAFE_INTEGER);              // 9007199254740991
console.log(JSON.parse(wire).order_id);            // 9007199254740992
console.log(JSON.parse('{"order_id": "9007199254740993"}').order_id);   // 9007199254740993
```

`JSON.parse` rounds silently. The JSON text is correct, and a Python client reads it without a problem, so the error shows up only in the browser and only for large ids.

1. **Send 64-bit ids as strings in JSON.** The official Protobuf-to-JSON mapping already does this for `int64`; the bug appears when somebody writes the JSON by hand.
2. **Better: treat ids as opaque strings everywhere.** Nobody adds two order ids. Then you can later move to UUIDs without breaking clients.
3. **Amounts have the same risk** when they are computed as floats. Use integer minor units, and check that the largest possible value stays below `2^53`.

> **Interactive animation:** `q-18-int64-rounding`

<a id="19-schema-evolution"></a>

## 19. Schema Evolution & Compatibility

### Theory

- **Backward** `new reads old` <!-- great -->
- **Forward** `old reads new` <!-- good -->
- **Full** `both directions` <!-- great -->

In a distributed system you can never deploy producers and consumers at the exact same millisecond. During every rollout — and whenever a consumer replays last month's Kafka topic — old and new schemas coexist on the wire. **Schema compatibility** is the set of rules that guarantees neither side crashes.

> **Interactive animation:** `schema-evolution` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Changing a message that others read?** First ask which side is deployed first. Consumers first needs backward, producers first needs forward.
2. **Renaming a field?** Expand and contract: add the new one, move every reader and writer, then remove the old one.
3. **Will you replay a topic from the start?** Check the new schema against all earlier versions, not only the latest.
4. **Adding an enum value?** The schema check may pass, so read each consumer's default branch before you send it.

<a id="19-1-compatibility-modes"></a>

#### The three compatibility guarantees

1. **Backward compatible (new code reads old data)** — Required for Kafka replay and for rolling upgrades where consumers upgrade *first*. Safe changes: add a field with a default (old data does not have it); delete a field (the new reader ignores it).
2. **Forward compatible (old code reads new data)** — Required when producers upgrade *first* (or mobile apps lag months behind). Safe changes: add a field (old readers skip unknown tags); delete a field only if old readers have a default for it.
3. **Full compatible (both directions)** — Only add optional fields with defaults and only remove optional fields that already had defaults. This is the safest default for shared Schema Registries.

```python
# Automated backward-compatibility check: new required fields must have defaults.
def check_backward(old_req, new_req, new_defaults):
    breaking = [f for f in new_req if f not in old_req and f not in new_defaults]
    return "COMPATIBLE" if not breaking else f"BREAKING: missing default for {breaking}"

print(check_backward({"id", "total"}, {"id", "total", "currency"}, {"currency": "USD"}))
# COMPATIBLE
print(check_backward({"id", "total"}, {"id", "total", "tax_id"}, {}))
# BREAKING: missing default for ['tax_id']
```

```javascript
// Automated backward-compatibility check: new required fields must have defaults.
function checkBackward(oldFields, newFields, defaults) {
  const breaking = newFields.filter((f) => !oldFields.includes(f) && !(f in defaults));
  return breaking.length ? `BREAKING: missing default for ${breaking}` : "COMPATIBLE";
}

console.log(checkBackward(["id", "total"], ["id", "total", "currency"], { currency: "USD" }));   // COMPATIBLE
console.log(checkBackward(["id", "total"], ["id", "total", "tax_id"], {}));
// BREAKING: missing default for tax_id
```

> **Diagram:** `compat-direction` — Who Upgrades First Decides Which Guarantee You Need. Backward: new consumer reads old messages, so consumers go first. Forward: old consumer reads new messages, so producers go first.

<a id="19-2-upgrade-order"></a>

#### Which side is deployed first?

1. **BACKWARD** (the usual default of a schema registry) → upgrade **consumers first**. The new reader understands old and new messages; only then may producers switch.
2. **FORWARD** → upgrade **producers first**. Old readers survive the new messages.
3. **FULL** → any order.
4. **One version back or all of them?** The plain modes compare a new schema only with the *latest* one. If you replay a topic from the beginning, your reader meets every version ever written, so choose the `..._TRANSITIVE` variant, which checks against all of them.

- **Strength — Expand-and-Contract makes breaking renames zero-downtime** — Step 1: add `new_field` alongside `old_field` (dual-write). Step 2: migrate all readers to `new_field`. Step 3: stop writing `old_field` and mark its protobuf tag `reserved`.
- **Weakness — silent semantic drift beats schema checkers** — Changing `amount` from dollars to cents keeps the exact same `int64` type, passes every CI schema check, and silently corrupts billing by 100×. Always mint a new field (`amount_minor`) when semantics change.

> **Warning**
>
> **Never reuse a deleted Protobuf field number.** An old message sitting in a dead-letter queue or Kafka partition still carries tag `5` as a `string`. If you reuse tag `5` as an `int64`, most parsers see the wrong wire type, treat the field as unknown and leave you with `0` — no error at all. If the old and new types share a wire type (`string` and `bytes`, or `int32` and `bool`), you get a wrong value instead. Always write `reserved 5;`.

### Questions

1. Rename a Kafka field used by 14 teams with zero downtime

You need to rename `user_name` (string) to `full_name` (string) on a high-traffic Kafka topic with 14 downstream consumer teams. How do you ship this with zero downtime?

#### 1. Expand and Contract Migration **Three deploys**

Run an **Expand-and-Contract** migration across three deploys: (1) Expand the schema by adding optional `full_name` and update producers to dual-write both `user_name` and `full_name`; (2) Migrate all 14 consumer teams to read `full_name` (falling back to `user_name` during replay); (3) Once metrics confirm zero readers depend on `user_name` and retention has aged out old records, stop writing `user_name` and reserve its tag. With Protobuf there is a shortcut worth naming: the binary format carries only the tag number, so renaming the field *in the .proto file* and keeping its tag changes nothing on the wire. It breaks generated code at compile time and every consumer that reads the JSON form, so the shortcut is safe only when all 14 teams read binary messages. In Avro, the reader schema can declare the old name as an `alias`.

> **Interactive animation:** `q-19-rename-field`

2. Why does a new enum value make an old consumer ship refunded orders?

You add a new value `REFUNDED` to the `OrderStatus` enum. The schema check is green. After the release, an old consumer starts shipping refunded orders. How is that possible?

#### 1. Check Consumer Default Branches **Green check, wrong behaviour**

The check looks at the *encoding*, and the encoding is fine: an enum travels as a number. The old consumer does not know number `4`. What happens next depends on its language and its code:

1. **Protobuf (proto3)** keeps the unknown number, but `switch (status)` in the old consumer has no case for it and falls into `default`. If somebody wrote `default: ship(order)`, refunded orders are shipped.
2. **Avro** fails to decode the record, unless the reader's enum has a `default` symbol.
3. **JSON** passes the string along, and the same missing-case problem appears.

How to prevent it:

1. **Reserve `0` for `STATUS_UNSPECIFIED`** and treat it, and every unknown value, as "do nothing and report", never as a normal case.
2. **Teach consumers first, produce later.** Release the readers with the new value, wait, then let the producer send it.
3. **Test it.** One contract test per consumer that sends an unknown status and expects "no side effect" finds this bug in seconds ([topic 43](#43-testing-contracts-chaos)).

<a id="20-api-versioning"></a>

## 20. API Versioning & Deprecation Strategies

### Theory

- **Additive evolution** `default choice` <!-- great -->
- **URI `/v2/`** `explicit, cacheable` <!-- good -->
- **Date header** `Stripe-style` <!-- good -->
- **Retirement headers** `RFC 9745 + RFC 8594` <!-- great -->

Versioning is what you reach for when additive schema evolution is no longer enough — you are changing resource boundaries, auth models, or error semantics. The best versioned API is the one you rarely need to bump because additive changes cover 95% of product growth.

#### When to Use It & How to Approach Problems with It

1. **Before you add `/v2`:** check whether an added field or a new endpoint does the job. Most growth needs no new version.
2. **Same shape, new meaning?** A changed default or error behaviour breaks clients too, and a schema diff can miss it.
3. **Retiring a version?** First find out who still calls it, send deprecation and `Sunset` headers, then run short announced brownouts.
4. **Keeping several versions alive?** Translate old requests to one internal model. Copied controllers drift apart as you fix bugs.

<a id="20-1-versioning-styles"></a>

#### Comparing the three versioning styles

1. **URI path (`/v1/orders` → `/v2/orders`)** — Dead simple to route, log, cache, and debug in `curl`. Downside: forces a big-bang version bump for the whole resource tree even when one field changes.
2. **Header / Media-Type (`Accept: application/vnd.orders.v2+json`)** — Keeps URLs clean and RESTful, but harder to test in a browser and easy to break CDN caching if `Vary: Accept` is forgotten.
3. **Date-pinned rolling versions (`API-Version: 2026-05-01`)** — Popularized by Stripe: every client is pinned to the date they integrated, and the server runs a small chain of request/response transformation layers (gates) from the latest internal model back to the client's pinned date.

> **Diagram:** `date-pinned-gates` — One Internal Model, Small Gates Translate for Old Clients. latest model → gate 2026-03-01 (object → number) → client pinned to 2025-01-10; a client pinned to 2026-05-01 needs no gate.

> **Interactive animation:** `version-gates` — rendered by the page script in the HTML version.

```python
from datetime import datetime, timezone
from email.utils import format_datetime

# Two standard headers with two different date formats:
# Deprecation (RFC 9745) is "@" + Unix seconds, Sunset (RFC 8594) is a classic HTTP date.
def retirement_headers(deprecated, sunset, successor):
    if sunset < deprecated:
        raise ValueError("sunset must not be earlier than deprecation")
    return {
        "Deprecation": f"@{int(deprecated.timestamp())}",
        "Sunset": format_datetime(sunset, usegmt=True),
        "Link": f'<{successor}>; rel="successor-version"',
    }

headers = retirement_headers(datetime(2027, 1, 1, tzinfo=timezone.utc), datetime(2027, 7, 1, tzinfo=timezone.utc), "/v2/orders")
for name, value in headers.items():
    print(f"{name}: {value}")
# Deprecation: @1798761600
# Sunset: Thu, 01 Jul 2027 00:00:00 GMT
# Link: </v2/orders>; rel="successor-version"
```

```javascript
// Two standard headers with two different date formats:
// Deprecation (RFC 9745) is "@" + Unix seconds, Sunset (RFC 8594) is a classic HTTP date.
function retirementHeaders(deprecated, sunset, successor) {
  if (sunset < deprecated) throw new RangeError("sunset must not be earlier than deprecation");
  return {
    Deprecation: `@${deprecated.getTime() / 1000}`,
    Sunset: sunset.toUTCString(),
    Link: `<${successor}>; rel="successor-version"`,
  };
}

const headers = retirementHeaders(new Date("2027-01-01T00:00:00Z"), new Date("2027-07-01T00:00:00Z"), "/v2/orders");
for (const [name, value] of Object.entries(headers)) console.log(`${name}: ${value}`);
// Deprecation: @1798761600
// Sunset: Thu, 01 Jul 2027 00:00:00 GMT
// Link: </v2/orders>; rel="successor-version"
```

- **Strength — machine-readable deprecation (`Sunset` header + telemetry) actually retires old versions** — Combine headers with per-client traffic dashboards and scheduled "brownout windows" (short intentional `410 Gone` windows announced ahead of final cutoff) so stragglers notice before hard shutdown.
- **Weakness — maintaining 5 parallel codebases** — Copy-pasting controllers for `v1`..`v5` guarantees bug fixes diverge. Keep *one* internal domain model and translate at the edge adapter.

> **Warning**
>
> **A deprecated version with no telemetry and no sunset date lives forever.** Never ship `v2` without instrumenting `v1` callers by client ID so you know exactly who to email before turning `v1` off.

### Questions

1. Sunset `/v1/orders` while 3% of traffic still calls it

How do you sunset `/v1/orders` when 3% of traffic still calls it and you don't know which partner integrations own those keys?

#### 1. Attribute, Warn, Then Scream Test **90/60/30 days of notice**

First, attribute every `v1` request to an API key / client ID in metrics and logs. Second, attach `Deprecation`, `Sunset`, and `Link` headers to every `v1` response and email the mapped account owners 90/60/30 days out. Third, run announced 15-minute **scream tests** (returning `410 Gone` during business hours with a migration link) so unmonitored scripts surface while engineers are awake, before permanently disabling `v1`.

> **Interactive animation:** `q-20-sunset-v1`

2. Which API changes need a new version?

Which of these changes need a new API version, and which can go into the current one: add an optional response field, add an optional request parameter, rename a field, make a field `null` that was never `null`, reject names longer than 50 characters that were accepted before, change the default page size from 100 to 20, return errors as RFC 9457 instead of a private format?

```text
Change                                   Breaking?   Why
add an optional response field           no*         clients must ignore unknown fields
add an optional request parameter        no          old requests keep their meaning
rename a field                           YES         old readers lose the value
null where there was never null          YES         "name.length" now crashes
stricter validation                      YES         requests that worked now fail
smaller default page size                YES         clients that never page miss 80 rows
new error format                         YES         error handling is part of the contract
```

#### 1. Judge Behaviour, Not Shape **Schema diffs can miss breaks**

The star matters: "additive changes are safe" is true only if clients ignore what they do not know. Say so in the documentation from day one, because strict parsers and generated clients with "fail on unknown field" exist.

The lines people miss are the last three. The *shape* did not change, only the behaviour did, and no schema diff will warn you. A good habit is to replay a day of recorded production requests against the new build and compare the status codes and page sizes.

<a id="unit-6"></a>

## Unit 6 — Routing, Edge & Mesh Internals

How REST, gRPC, and GraphQL actually execute under load, smart load-balancing algorithms, API gateways and service meshes, and zero-trust service-to-service security with mTLS.

<a id="21-rest-grpc-graphql-internals"></a>

## 21. REST, gRPC & GraphQL Under the Hood

### Theory

- **REST ETags** `304 zero-body` <!-- great -->
- **gRPC trailers** `status after stream` <!-- good -->
- **GraphQL DataLoader** `kills N+1` <!-- great -->

In [topic 3](#3-rest-grpc-graphql) you picked between REST, gRPC, and GraphQL. Here are the internal mechanics that make or break each one in production.

#### When to Use It & How to Approach Problems with It

1. **Two users edit the same resource?** Use `ETag` with `If-Match` and handle `412 Precondition Failed` by reloading.
2. **Paged list shows duplicates or gaps?** Rows were inserted or removed between pages. Page by a cursor instead of an offset.
3. **A gRPC call looks fine at HTTP level?** Read `grpc-status` in the trailers. The real result arrives after the body.
4. **A GraphQL query runs hundreds of database calls?** That is the N+1 trap. Batch the loads with DataLoader.

<a id="21-1-rest-caching"></a>

#### REST: conditional requests and optimistic concurrency

HTTP's secret weapon is conditional semantics: `ETag` + `If-None-Match` lets caches return `304 Not Modified` with zero body bytes, and `If-Match: "v7"` turns a `PUT`/`PATCH` into an atomic compare-and-swap (returning `412 Precondition Failed` if someone modified the resource in between), preventing lost updates without distributed locks.

```text
Ana    GET /orders/7                 <- 200   ETag: "v7"
Ben    GET /orders/7                 <- 200   ETag: "v7"
Ana    PUT /orders/7  If-Match: "v7" <- 200   ETag: "v8"
Ben    PUT /orders/7  If-Match: "v7" <- 412 Precondition Failed   (Ben reloads, sees Ana's change)
```

> **Interactive animation:** `etag-if-match` — rendered by the page script in the HTML version.

A search whose filter is too long for a URL has a proper method since June 2026: `QUERY` (RFC 10008) carries a body like `POST`, but is defined as safe and idempotent like `GET`, so it can be retried and cached. Check that your proxies and frameworks support it before you use it in public; until then, `POST /searches` is the common workaround.

<a id="21-2-grpc-trailers"></a>

#### gRPC: HTTP/2 frames, deadlines, and trailers

A gRPC call is an HTTP/2 `POST` with `Content-Type: application/grpc`, length-prefixed Protobuf frames (`1-byte compressed flag + 4-byte length + payload`), and a `grpc-timeout` header. Crucially, the real status (`grpc-status: 0` or `4 DEADLINE_EXCEEDED`) arrives in **HTTP/2 trailers** *after* the body — because a streaming RPC can fail halfway through after already sending `200 OK` headers.

> **Diagram:** `grpc-trailers` — gRPC Sends the Real Status After the Body. HEADERS `:status 200` → DATA → DATA → TRAILERS `grpc-status: 4` (DEADLINE_EXCEEDED).

<a id="21-3-graphql-n-plus-1"></a>

#### GraphQL: the N+1 trap and DataLoader batching

Because GraphQL resolves each field independently, fetching 50 orders and each order's `customer` naively fires 1 query for orders + 50 queries for customers. **DataLoader** collects every `customer_id` requested within a single event-loop tick and issues one batched `WHERE id IN (...)` query:

> **Diagram:** `graphql-dataloader` — DataLoader Turns 6 Queries into 2. Naive: 1 orders query + 5 customer queries. DataLoader: collect `load()` calls → unique ids 1, 2, 3 → 1 orders query + 1 `IN` query.

```python
# GraphQL N+1 vs DataLoader batching for 5 orders across 3 customers.
def fetch_without_loader(order_ids):
    return 1 + len(order_ids)

def fetch_with_dataloader(order_ids):
    unique_customers = len(set(o.split("-")[0] for o in order_ids))
    return 1 + (1 if unique_customers else 0)

orders = ["c1-1", "c2-2", "c1-3", "c3-4", "c2-5"]
print("N+1 queries:", fetch_without_loader(orders), "DataLoader queries:", fetch_with_dataloader(orders))
# N+1 queries: 6 DataLoader queries: 2
```

```javascript
// A minimal DataLoader: collect the keys of one tick, then run ONE query for all of them.
class Loader {
  #queue = [];
  #cache = new Map();                     // per request, so two users never share data
  constructor(batchFn) { this.batchFn = batchFn; }

  load(key) {
    if (!this.#cache.has(key)) {
      this.#cache.set(key, new Promise((resolve, reject) => {
        if (this.#queue.length === 0) process.nextTick(() => this.#flush());
        this.#queue.push({ key, resolve, reject });
      }));
    }
    return this.#cache.get(key);
  }

  async #flush() {
    const batch = this.#queue;
    this.#queue = [];
    try {
      const rows = await this.batchFn(batch.map((b) => b.key));     // same order as the keys!
      batch.forEach((b, i) => b.resolve(rows[i]));
    } catch (error) {
      batch.forEach((b) => b.reject(error));
    }
  }
}

const queries = ["SELECT * FROM orders LIMIT 5"];
const customers = new Loader(async (ids) => {
  queries.push(`SELECT * FROM customers WHERE id IN (${ids})`);
  return ids.map((id) => ({ id, name: `Customer ${id}` }));
});

const orders = [1, 2, 1, 3, 2].map((customerId, i) => ({ id: i + 1, customerId }));
const names = await Promise.all(orders.map(async (o) => (await customers.load(o.customerId)).name));
console.log(names.length, "names,", queries.length, "queries");   // 5 names, 2 queries
console.log(queries[1]);   // SELECT * FROM customers WHERE id IN (1,2,3)
```

- **Strength — trusted documents lock down GraphQL** — Register your own apps' queries at build time and accept only those hashes in production. That removes arbitrary deep queries and allows `GET` caching on a CDN. Do not confuse this with *automatic* persisted queries (APQ): APQ saves bandwidth, but a client can still register any query it likes.
- **Weakness — gRPC trailers get stripped by naive proxies** — Older HTTP/1.1 proxies and some WAFs drop HTTP/2 trailers, turning every gRPC error into an opaque `UNKNOWN` transport failure.

> **Warning**
>
> **Never expose an unbounded GraphQL schema to the public internet.** Without query-depth limits, complexity scoring, and DataLoader batching, a 10-line cyclic query (`user { friends { friends { friends { ... } } } }`) will bring down your database in a single HTTP request.

### Questions

1. Why does gRPC send its status code in HTTP/2 trailers?

Why does gRPC send its status code in HTTP/2 trailers instead of the HTTP status line?

#### 1. Status After the Stream **Headers already sent**

In server-streaming or bidirectional-streaming RPCs, the server sends HTTP `200 OK` headers as soon as the stream opens and begins emitting messages. If the database fails on message #400, it is too late to change the HTTP status header — so HTTP/2 **trailers** carry `grpc-status` and `grpc-message` at the very end of the stream.

2. Explain duplicate and missing orders in a paged list

An "all orders" list loads 50 rows at a time with `?page=2&size=50`, sorted by newest first. Users report that some orders appear twice while scrolling. Support says other orders never appear. Explain both.

#### 1. Use Cursor Pagination **Offsets shift with inserts**

`page=2` means "skip 50 rows, then give me 50" (`OFFSET 50`). The skip is counted from the *current* top of the list, and the list moves between two requests:

```javascript
let orders = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];              // newest first
const byOffset = (offset, size) => orders.slice(offset, offset + size);
const byCursor = (before, size) => orders.filter((id) => id < before).slice(0, size);

console.log("page 1:", byOffset(0, 3));                    // page 1: [ 10, 9, 8 ]
orders = [11, ...orders];                                  // a new order arrives
console.log("page 2 by offset:", byOffset(3, 3));          // page 2 by offset: [ 8, 7, 6 ]
console.log("page 2 by cursor:", byCursor(8, 3));          // page 2 by cursor: [ 7, 6, 5 ]
```

Order 8 is shown twice, because the new row pushed it down. When a row is *deleted*, everything moves up instead, and one order is skipped without any sign.

1. **Use a cursor**: "give me 50 orders older than the last one I have". In SQL: `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50`. The `id` breaks ties between orders of the same moment.
2. **Return the cursor as an opaque string** (`next_cursor`), so that you can change its content later.
3. **It is faster too.** `OFFSET 100000` reads and throws away 100,000 rows; the cursor jumps into the index.
4. **What you give up**: "go to page 37" and an exact page count. Most lists do not need them.

> **Interactive animation:** `q-21-offset-vs-cursor`

<a id="22-discovery-and-lb-internals"></a>

## 22. Service Discovery & Load Balancing Internals

### Theory

- **P2C** `O(1) smart pick` <!-- great -->
- **EWMA** `tracks latency` <!-- great -->
- **Consistent hash** `1/N remapping` <!-- good -->
- **Outlier ejection** `auto-quarantine` <!-- great -->

In [topic 4](#4-discovery-and-load-balancing) you saw round robin vs least connections. At scale — hundreds of pods, thousands of callers, and noisy cloud VMs — naive least-connections has its own flaw: **herd behavior**. If every caller sees that Pod 7 has the lowest in-flight count, all 100 callers send their next request to Pod 7 simultaneously, crushing it.

#### When to Use It & How to Approach Problems with It

1. **All callers pile onto the same instance?** Use Power of Two Choices: pick two at random and send to the less loaded one.
2. **Backends hold warm caches?** Use consistent hashing. With `hash(key) % N`, adding one node moves most keys.
3. **Hundreds of clients and hundreds of servers?** Give each client a subset, so you do not keep thousands of idle connections.
4. **One instance answers badly but passes its checks?** Use outlier ejection, which judges real traffic results and not only probes.

<a id="22-1-p2c-ewma"></a>

#### Power of Two Choices (P2C) + EWMA

Instead of scanning all `N` backends (expensive and herd-prone), **Power of Two Choices** picks *two* random healthy instances and routes to whichever has lower load (in-flight count × exponentially weighted moving average latency, **EWMA**). The gain over one random choice is large: when `N` requests are spread over `N` servers, the fullest server gets about `log N / log log N` requests with one random choice, but only about `log log N` with two. Each pick costs `O(1)` and needs no central coordination.

> **Interactive animation:** `p2c-ewma` — rendered by the page script in the HTML version.

<a id="22-2-consistent-hashing"></a>

#### Consistent hashing with virtual nodes

When backends hold warm in-memory caches or sticky state, hashing `hash(key) % N` invalidates almost every key whenever `N` changes. **Consistent hashing** places both nodes (as 100–200 virtual nodes each to prevent skew) and keys on a ring so adding or removing a node only moves `~1/N` of keys:

> **Diagram:** `hash-ring` — A New Node Takes Over One Arc, Not the Whole Ring. Keys k1 to k6 on a ring with nodes A, B, C. Node D joins between A and B: only k1, which now meets D first, moves from B to D. All others stay.

```python
import bisect, hashlib
from collections import Counter

# A hash ring. Each node owns `vnodes` points; a key belongs to the next point clockwise.
def h(text):
    return int(hashlib.md5(text.encode()).hexdigest(), 16)

def build_ring(nodes, vnodes):
    return sorted((h(f"{n}#{i}"), n) for n in nodes for i in range(vnodes))

def lookup(ring, key):
    return ring[bisect.bisect_right(ring, (h(key), "")) % len(ring)][1]

nodes = ["cache-a", "cache-b", "cache-c"]
for vnodes in (1, 150):
    ring = build_ring(nodes, vnodes)
    share = Counter(lookup(ring, f"user:{i}") for i in range(10_000))
    print(vnodes, "point(s) per node:", [share[n] for n in nodes])
# 1 point(s) per node: [3110, 2269, 4621]
# 150 point(s) per node: [3034, 3372, 3594]
```

<a id="22-3-subsets-zones-slow-start"></a>

#### Three details that matter in large fleets

1. **Subsetting** — 300 clients that each connect to 500 servers hold 150,000 connections, most of them idle. Give each client a fixed subset of, for example, 20 servers. Fewer connections, fewer health checks, almost the same balance.
2. **Zone-aware routing** — Prefer instances in the caller's own availability zone: lower latency, and no charge for traffic between zones. Send traffic across zones only when the local zone has too few healthy instances, or it will be overloaded by its own loyalty.
3. **Slow start** — A new instance has cold caches and a runtime that is not warmed up. With least-connections it is also the emptiest one, so it gets the most traffic at the worst moment. Raise its share step by step over 30–60 seconds.

- **Strength — passive outlier detection catches grey failures in seconds** — Envoy tracks consecutive `5xx` responses or local origin timeouts per upstream IP and temporarily ejects bad hosts. The share it may eject is capped by `max_ejection_percent` (10% by default), so a global outage never ejects the entire fleet.
- **Weakness — DNS alone reacts slowly** — A short TTL only helps a *new* lookup. Connection pools keep using sockets to the old addresses for as long as those sockets work, and some runtimes cache lookups themselves (a JVM keeps them 30 s by default, and forever under the old security manager). Give pooled connections a maximum age, or let a control plane push address changes (xDS).

> **Warning**
>
> **Never raise `max_ejection_percent` to 100%.** If a database hiccup makes *all* pods return 500s for 3 seconds, an uncapped outlier detector ejects the whole fleet and keeps it dark during recovery. Keep the default 10%, or go to 30–50% for small pools, where 10% is less than one pod.

### Questions

1. Why does Power of Two Choices often beat least-connections?

Explain why Power of Two Choices (P2C) often outperforms global least-connections in a distributed microservices fleet.

#### 1. Pick the Better of Two **No herd stampede**

Global least-connections requires either a central proxy that sees every request or stale metrics shared across clients; when 200 callers independently pick the "least loaded" pod, they all stampede onto the same newly-booted pod simultaneously. P2C picks two candidates at random per request and chooses the less loaded one, eliminating herd stampedes while still avoiding slow or overloaded pods in `O(1)` time.

2. Show why adding a fifth cache node with `hash(key) % N` hurts

A cache fleet chooses its node with `hash(key) % N`. You add a fifth node to the four existing ones at noon. The hit rate drops from 95% to about 20%, and the database nearly dies. Show with numbers why, and what consistent hashing would have done.

#### 1. Consistent Hashing Ring **80% of keys move**

When `N` changes from 4 to 5, a key stays only if both remainders are the same. That is true for about one key in five:

```javascript
const { createHash } = require("node:crypto");

// What share of the keys changes its node when a 5th node joins?
const hash = (text) => createHash("md5").update(text).digest().readUInt32BE(0);

function ringLookup(nodes, vnodes = 150) {
  const points = nodes.flatMap((n) => Array.from({ length: vnodes }, (_, i) => [hash(`${n}#${i}`), n]));
  points.sort((a, b) => a[0] - b[0]);
  return (key) => {
    const h = hash(key);
    return (points.find(([point]) => point > h) ?? points[0])[1];      // next point clockwise, or wrap around
  };
}
const moduloLookup = (nodes) => (key) => nodes[hash(key) % nodes.length];

const keys = Array.from({ length: 10_000 }, (_, i) => `user:${i}`);
const moved = (before, after) => keys.filter((k) => before(k) !== after(k)).length / keys.length;

const four = ["a", "b", "c", "d"], five = [...four, "e"];
console.log("hash % N:       ", moved(moduloLookup(four), moduloLookup(five)));   // hash % N:        0.7975
console.log("consistent hash:", moved(ringLookup(four), ringLookup(five)));       // consistent hash: 0.2182
```

With `hash % N`, 80% of the keys point to a node that has never seen them. With a ring, only the keys that now belong to the new node move, about `1/5`. That still means 20% more misses than usual, so add nodes at a quiet time, one by one, and protect the database with request coalescing ([topic 35](#35-composition-and-caching)).

> **Interactive animation:** `q-22-modulo-remap`

<a id="23-gateways-bff-mesh"></a>

## 23. API Gateways, BFFs & Service Meshes

### Theory

- **API Gateway** `north-south edge` <!-- great -->
- **BFF** `per-client shape` <!-- good -->
- **Service Mesh** `east-west sidecar` <!-- good -->

As your service count grows from 5 to 50, cross-cutting concerns (TLS termination, auth, rate limiting, retries, tracing, traffic splitting) cannot be re-implemented cleanly in six different programming languages. Three proxy patterns centralize them at different boundaries:

> **Diagram:** `edge-layers` — Three Proxies, Three Different Owners. Browser and mobile app → API gateway (platform team: TLS, auth, rate limits) → web BFF and mobile BFF (frontend teams: shape the data) → services connected by a mesh (platform team: mTLS, retries, metrics).

> **Interactive animation:** `api-gateway` — rendered by the page script in the HTML version.

> **Interactive animation:** `service-mesh` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Outside traffic coming in?** Use a gateway for TLS, auth and rate limits. Keep business rules in the service that owns the data.
2. **Web and mobile need different shapes?** Give each frontend team its own BFF that calls the services and trims the result.
3. **Thinking about a mesh with only a few services?** Try a shared client library first. A mesh is one more system to run.
4. **Adding retries in the mesh?** Check what the application already retries, or attempts multiply, see [topic 6](#6-retries-and-backoff).

<a id="23-1-gateway-vs-bff-vs-mesh"></a>

#### Where each layer belongs

1. **API Gateway (North–South edge)** — Terminates public TLS, validates external JWTs/API keys, enforces per-tenant rate limits, handles CORS, and routes `/orders/*` to internal services. Keep business logic *out* of the gateway so it does not become an untestable monolith.
2. **Backend for Frontend (BFF)** — A thin aggregation service owned by a frontend team (one for mobile, one for web) that fans out to internal gRPC services and trims payloads for that specific client:

```python
# BFF trims a heavy internal domain object down to the fields mobile actually renders.
full_product = {"id": "p-9", "title": "Router", "price": 8900, "specs": "x" * 200, "audit_log": [1, 2, 3]}
mobile_view = {k: full_product[k] for k in ("id", "title", "price")}

print("full keys:", len(full_product), "mobile keys:", len(mobile_view))   # full keys: 5 mobile keys: 3
```

3. **Service Mesh (East–West internal traffic)** — Puts a proxy in the path of every internal call: a sidecar next to each pod, or shared proxies outside the pods. A control plane configures all of them at runtime (Istio drives Envoy over the xDS API; Linkerd ships its own small Rust proxy). It provides automatic mTLS, L7 load balancing for gRPC, retries, timeouts, canary traffic splitting, and uniform RED metrics without touching application code.

<a id="23-2-sidecar-ambient-gateway-api"></a>

#### Sidecar, ambient mode and the Gateway API

1. **Sidecar mode** — One proxy per pod. Strong isolation and all L7 features everywhere, but 1,000 pods mean 1,000 proxies to run, and a proxy upgrade means restarting every pod.
2. **Ambient mode** (Istio, generally available since version 1.24) — The work is split. A small shared proxy per *node*, `ztunnel`, does mTLS and L4 rules for all pods. Only services that need L7 features (HTTP routing, retries, per-path rules) get a **waypoint** proxy, which runs as its own deployment. No sidecars, no pod restarts, far less memory.
3. **Gateway API** — The Kubernetes standard for describing routes, and the successor of `Ingress`. The same `HTTPRoute` object works for traffic from outside and, in a mesh, for traffic between services. The community project *Ingress NGINX* was retired in March 2026 and gets no more security fixes, so clusters that still use it should move.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: orders
spec:
  parentRefs:
    - name: public-gateway
  hostnames: ["api.example.com"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /orders }
      timeouts:
        request: 3s
      backendRefs:              # canary: 5% of the traffic goes to the new version
        - { name: orders-v1, port: 80, weight: 95 }
        - { name: orders-v2, port: 80, weight: 5 }
```

- **Strength — uniform resilience and mTLS across polyglot fleets** — A Python ML service, a Go API, and a Java billing worker all get identical mTLS, tracing headers, and outlier detection.
- **Weakness — operational weight and tail-latency tax** — Sidecars add 2 proxy hops per RPC (often 1–3 ms at the tail), consume significant RAM/CPU at high pod counts, and make debugging "why did Envoy return `503 UF`?" a mandatory team skill.

> **Warning**
>
> **Do not duplicate retries in both the application SDK and the service mesh.** If your HTTP client makes 3 attempts and the Envoy sidecar also makes 3 attempts, you silently re-create a 9× retry storm ([topic 6](#6-retries-and-backoff)). Pick *one* owner for retries.

### Questions

1. Should a 12-person startup with 6 services adopt Istio?

A 12-person startup with 6 Node.js services asks if they should adopt Istio for their service mesh. What do you advise?

#### 1. Shared Client Library First **No mesh for now**

Advise **no** for now. With 6 services in a single language, a shared 200-line internal HTTP/gRPC client library + one API gateway at the edge gives 90% of the benefits (timeouts, tracing, retries) with almost zero operational overhead. Adopt a service mesh when you have polyglot services, strict compliance mandates for automated east-west mTLS rotation, or enough teams that upgrading client libraries across the fleet becomes impossible.

2. Gateway, BFF, mesh or service: where does each rule belong?

Put each rule into the gateway, the BFF, the mesh or the service itself: (a) reject requests without a valid token, (b) "a customer may cancel only their own order", (c) combine order, invoice and delivery for the mobile home screen, (d) 600 requests per minute per API key, (e) only `checkout` may call `payments`, (f) retry a failed read once.

#### 1. Place Rules by Knowledge **Ownership stays in service**

1. **(a) Valid token → gateway.** Same rule for all routes, and bad requests never reach your network. The services still check that the token was made for them ([topic 24](#24-service-security-zero-trust)).
2. **(b) Own orders only → the service.** Only the order service knows who owns order 7. If this rule sits in the gateway, every internal caller and every new route can walk around it. This is the most common security mistake in the list.
3. **(c) Home screen data → BFF.** It changes with the screen, and the team that owns the screen should own it.
4. **(d) Rate limit per key → gateway.** It is about the outside caller and needs a shared counter ([topic 8](#8-circuit-breakers-and-bulkheads)).
5. **(e) Who may call payments → mesh policy**, based on the workload identity. A second check in the service is useful for money.
6. **(f) One retry → mesh or client library, but only one of them.** The service has to tell which reads are safe to repeat.

A test for hard cases: *who has to change it, and what do they need to know?* If the rule needs business data, it belongs in the service.

> **Interactive animation:** `q-23-place-rules`

<a id="24-service-security-zero-trust"></a>

## 24. Service-to-Service Security & Zero Trust

### Theory

- **Perimeter-only** `flat VPC risk` <!-- bad -->
- **mTLS + SPIFFE** `cryptographic ID` <!-- great -->
- **Webhook HMAC** `constant-time verify` <!-- great -->
- **SSRF guard** `block private IPs` <!-- great -->

Classic architectures relied on "castle-and-moat" security: authenticate at the API Gateway, then trust every packet inside the private VPC. In modern cloud environments, one compromised container, SSRF bug, or leaked API key grants full lateral movement across the flat internal network. **Zero Trust** assumes the internal network is hostile: every hop must be encrypted, mutually authenticated, and explicitly authorized.

> **Analogy** 🪪
>
> **Picture it — badge-gated rooms vs a single front-door guard**
>
> A perimeter firewall is one guard at the building lobby: once inside, anyone can walk into the vault. Zero Trust puts a badge reader on every room (**mTLS** verifies the badge is real; **RBAC** checks whether *this* badge is allowed in the vault) and automatically expires every badge every hour (**short-lived certificates**).

> **Interactive animation:** `mtls-zero-trust` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Trusting a call because it comes from inside the network?** Verify both ends with mTLS and check what this caller may do.
2. **Your server fetches a URL a user typed?** Block private addresses and isolate outgoing traffic. String checks on the URL are not enough.
3. **Valid webhooks rejected as "bad signature"?** Verify the HMAC over the raw bytes, before any JSON parsing, and compare in constant time.
4. **Passing a user's identity down many hops?** Exchange the token for a narrower one instead of forwarding the public one.

<a id="24-1-mtls-spiffe"></a>

#### mTLS, SPIFFE IDs, and Token Delegation

1. **Workload Identity (SPIFFE / SPIRE)** — Instead of static API keys in `.env` files, each workload receives a short-lived X.509 certificate (SVID, e.g. 1-hour TTL) whose Subject Alternative Name encodes `spiffe://prod.example/ns/payments/sa/checkout`. Both client and server verify certificates during the TLS handshake (mTLS) and enforce L7 authorization policies (`checkout` may call `POST /charge`, `analytics` may not).
2. **End-user identity propagation (Token Exchange vs Forwarding)** — Forwarding a user's raw public JWT five hops deep lets any compromised leaf service replay that token and act as the user everywhere. Prefer OAuth 2.0 **Token Exchange (RFC 8693)** to mint a short-lived, audience-scoped (`aud: payments-svc`), least-privilege token for the specific downstream hop.

> **Diagram:** `token-exchange` — Give Each Hop a Token That Works Only There. Forwarding: gateway → orders → payments with the same user JWT. Exchange: orders asks the auth server for a token with `aud: payments-svc`.

<a id="24-2-webhook-hmac-ssrf"></a>

#### Signing webhooks and stopping SSRF

Out-of-band server callbacks have two classic security holes: **spoofing** (an attacker posts fake `payment.succeeded` JSON to your webhook receiver) and **SSRF** (a user registers `http://169.254.169.254/latest/meta-data/` as their webhook URL to steal cloud IAM credentials). Fix spoofing with HMAC-SHA256 signatures over `timestamp + "." + raw_body` verified in **constant time** (plus rejecting timestamps older than 5 minutes to block replays). Fix SSRF by resolving DNS and blocking all non-global IPs (loopback, RFC 1918 private ranges, link-local metadata IPs) at the egress proxy:

> **Diagram:** `webhook-security-checks` — Two Attacks, Two Checks: Spoofing and SSRF. Receiving: timestamp within 300 s → HMAC matches → accept. Sending: resolve the URL → block `169.254.169.254`, allow `93.184.216.34`.

```python
import hashlib, hmac, ipaddress

# 1. Sign "timestamp.raw_body" and verify it in constant time.
secret = b"demo-signing-secret"

def sign(timestamp, raw_body):
    return hmac.new(secret, f"{timestamp}.".encode() + raw_body, hashlib.sha256).hexdigest()

def verify(timestamp, raw_body, signature, now, tolerance=300):
    if abs(now - timestamp) > tolerance:
        return "rejected: too old"
    return "ok" if hmac.compare_digest(sign(timestamp, raw_body), signature) else "rejected: bad signature"

body = b'{"event":"payment.succeeded","id":"ev_1"}'
sig = sign(1_800_000_000, body)
print(verify(1_800_000_000, body, sig, now=1_800_000_020))          # ok
print(verify(1_800_000_000, body + b" ", sig, now=1_800_000_020))   # rejected: bad signature
print(verify(1_800_000_000, body, sig, now=1_800_000_900))          # rejected: too old

# 2. SSRF guard: reject private, loopback, and cloud metadata IPs before connecting.
def is_safe_webhook_ip(ip_str):
    return ipaddress.ip_address(ip_str).is_global

print("169.254.169.254 safe?", is_safe_webhook_ip("169.254.169.254"))   # 169.254.169.254 safe? False
print("::ffff:10.0.0.5 safe?", is_safe_webhook_ip("::ffff:10.0.0.5"))   # ::ffff:10.0.0.5 safe? False
print("93.184.216.34 safe?", is_safe_webhook_ip("93.184.216.34"))       # 93.184.216.34 safe? True
```

```javascript
const { createHmac, timingSafeEqual } = require("node:crypto");
const { BlockList, isIPv4 } = require("node:net");

// 1. Sign "timestamp.raw_body" and verify it in constant time.
const secret = "demo-signing-secret";
const sign = (timestamp, rawBody) => createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest();

function verify(timestamp, rawBody, signatureHex, now, tolerance = 300) {
  if (Math.abs(now - timestamp) > tolerance) return "rejected: too old";
  const expected = sign(timestamp, rawBody);
  const given = Buffer.from(signatureHex, "hex");
  if (given.length !== expected.length) return "rejected: bad signature";   // timingSafeEqual throws on this
  return timingSafeEqual(given, expected) ? "ok" : "rejected: bad signature";
}

const body = '{"event":"payment.succeeded","id":"ev_1"}';
const sig = sign(1_800_000_000, body).toString("hex");
console.log(verify(1_800_000_000, body, sig, 1_800_000_020));         // ok
console.log(verify(1_800_000_000, body + " ", sig, 1_800_000_020));   // rejected: bad signature
console.log(verify(1_800_000_000, body, sig, 1_800_000_900));         // rejected: too old

// 2. SSRF guard: reject private, loopback, and cloud metadata IPs before connecting.
const blocked = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16]]) blocked.addSubnet(net, bits, "ipv4");
const isSafeWebhookIp = (ip) => isIPv4(ip) && !blocked.check(ip);       // IPv6 is refused here, to stay on the safe side

console.log("169.254.169.254 safe?", isSafeWebhookIp("169.254.169.254"));   // 169.254.169.254 safe? false
console.log("93.184.216.34 safe?", isSafeWebhookIp("93.184.216.34"));       // 93.184.216.34 safe? true
```

- **Strength — eliminates static secrets and lateral movement** — Short-lived mTLS certs rotate automatically without downtime, and strict egress proxies neutralize SSRF even against DNS rebinding attacks.
- **Weakness — certificate expiry outages** — If your mesh CA or cert-manager stops renewing SVIDs, *every* service-to-service call fails simultaneously when the 1-hour TTL expires. Monitor cert expiry ratios aggressively and keep a fallback renewal path.

> **Warning**
>
> **Beware DNS rebinding in SSRF checks.** If you validate `resolve(url)` first and then let `requests.get(url)` resolve DNS a second time, an attacker's DNS server can return a public IP on lookup #1 and `169.254.169.254` on lookup #2. Always pin the validated IP on the actual socket connection (or route all webhooks through a dedicated egress proxy with no access to internal VPC/metadata routes).

### Questions

1. A tester steals IAM credentials through your webhook URL check

Your webhook delivery service checks that the user-supplied URL starts with `https://` and does not contain `localhost` or `169.254.169.254`. A penetration tester still reads your AWS IAM role credentials. How did they bypass it, and how do you fix it?

#### 1. Isolate the Egress Network **String matching fails**

String-matching URLs is trivially bypassed via HTTP `302` redirects to `http://169.254.169.254`, IPv6/decimal IP encodings (`http://2852039166/`), or a custom domain (`evil.example`) whose DNS A-record points to `169.254.169.254`. Fix it at the network layer: run webhook workers in an isolated egress subnet/proxy with zero route to VPC/metadata IPs, disable automatic redirects (or re-validate every hop), enforce IMDSv2 on cloud instances, and validate the *resolved* IP right before opening the socket.

> **Interactive animation:** `q-24-ssrf-redirect`

2. Why are some valid webhooks rejected as "bad signature"?

Your receiver verifies webhook signatures. It works for most events, but events with an accented name or with an amount such as `10.0` are rejected as "bad signature". The secret is correct. What is wrong?

#### 1. Verify the Raw Body **Bytes differ, data same**

The signature covers the exact **bytes** the sender put on the wire. Your framework parsed the JSON, and your code built the text again before hashing. The data is the same, the bytes are not:

```javascript
const { createHmac } = require("node:crypto");
const mac = (text) => createHmac("sha256", "demo-signing-secret").update(text).digest("hex").slice(0, 12);

const received = '{"name": "Zo\\u00eb", "amount": 10.0}';     // the raw body
const rebuilt = JSON.stringify(JSON.parse(received));          // what many handlers hash by mistake

console.log(rebuilt);                          // {"name":"Zoë","amount":10}
console.log(mac(received) === mac(rebuilt));   // false
```

Spaces, `\u00eb` against `ë`, `10.0` against `10` and the order of keys all change the hash.

1. **Keep the raw body** and verify it *before* parsing. In Express, use `express.raw({ type: "application/json" })` for this route, or save the buffer in the `verify` option of `express.json()`.
2. **Verify first, parse second** also protects you: a parser never sees unauthenticated input.
3. **If you are the sender**, follow an existing scheme, for example *Standard Webhooks* (headers `webhook-id`, `webhook-timestamp`, `webhook-signature`), so that receivers can use a ready library.

<a id="unit-7"></a>

## Unit 7 — Resilience & Flow Control at Scale

Tail-latency amplification, hedged requests, metastable retry storms, adaptive concurrency limits, idempotency state machines, and production failure detection.

<a id="25-deadline-propagation-hedging"></a>

## 25. Deadline Propagation, Hedging & Tail Latency

### Theory

- **100-shard fan-out** `63.4% hit p99` <!-- bad -->
- **Hedged request** `2nd try at p95` <!-- great -->
- **Extra load** `only ~5%` <!-- good -->

In [topic 5](#5-timeouts-and-deadlines) you propagated a deadline down a serial chain. When a request fans out *in parallel* to `N` shards (search, feature stores, feed aggregation), you hit **tail latency amplification** (Google's *"The Tail at Scale"*): even if every individual shard is fast 99% of the time, the probability that *at least one* of 100 shards is slow is `1 - 0.99^100 = 63.4%` — your p99 becomes the caller's median!

```python
# Probability that at least one shard hits its p99 (1%) in a parallel fan-out.
def fanout_slow_prob(n_shards, single_p99=0.01):
    return 1 - (1 - single_p99) ** n_shards

print(f"10 shards slow prob:  {fanout_slow_prob(10):.1%}")    # 10 shards slow prob:  9.6%
print(f"100 shards slow prob: {fanout_slow_prob(100):.1%}")   # 100 shards slow prob: 63.4%
```

```javascript
// Probability that at least one shard hits its p99 (1%) in a parallel fan-out.
const fanoutSlowProb = (shards, singleP99 = 0.01) => 1 - (1 - singleP99) ** shards;

console.log(`10 shards slow prob:  ${(fanoutSlowProb(10) * 100).toFixed(1)}%`);    // 10 shards slow prob:  9.6%
console.log(`100 shards slow prob: ${(fanoutSlowProb(100) * 100).toFixed(1)}%`);   // 100 shards slow prob: 63.4%
```

#### When to Use It & How to Approach Problems with It

1. **One request fans out to many shards?** Expect the slowest one to set your latency. Look at the tail, not the average.
2. **Hedge only reads or calls that are safe to repeat.** Send the second copy after about p95 and cancel the loser.
3. **Before you turn hedging on:** cap it with a budget, or a slow backend gets even more traffic.
4. **Can the answer be incomplete?** Set an overall deadline and return what arrived, see [topic 35](#35-composition-and-caching).

<a id="25-1-hedged-requests"></a>

#### Hedged requests and tied requests

When a read call has not responded after the backend's **p95** latency (not after a full timeout), send a duplicate **hedged request** to a different replica and take whichever finishes first, cancelling the loser. Because only the slowest 5% of calls trigger a hedge, the extra load is about 5%, while the tail shrinks a lot. *The Tail at Scale* reports one Google benchmark in which hedging after 10 ms cut the p99.9 from 1,800 ms to 74 ms with 2% more requests.

A **tied request** goes one step further: the client sends both copies almost at once, and each copy knows about the other. The first server that *starts* the work tells the other one to drop its copy. This helps when most of the delay is waiting in a queue, because the client does not have to wait for the p95 mark first.

> **Diagram:** `hedged-request` — The Hedge Starts at p95 and Usually Wins. Time line: request 1 to replica A at 0 ms hits a slow moment (180 ms). At 40 ms request 2 goes to replica B and answers after 15 ms. The client has its answer at 55 ms and cancels request 1.

> **Interactive animation:** `hedged-read` — rendered by the page script in the HTML version.

```javascript
// Send a second copy after `hedgeAfter` ms, take the first answer, cancel the other call.
async function hedged(replicas, hedgeAfter) {
  const cancel = new AbortController();
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const first = replicas[0](cancel.signal);
  const second = wait(hedgeAfter).then(() => (cancel.signal.aborted ? never : replicas[1](cancel.signal)));
  const winner = await Promise.any([first, second]);
  cancel.abort();                          // the loser stops working for nobody
  return winner;
}
const never = new Promise(() => {});

const replica = (name, ms) => (signal) => new Promise((resolve, reject) => {
  const stop = () => { clearTimeout(timer); console.log(`${name} cancelled`); reject(signal.reason); };
  const timer = setTimeout(() => { signal.removeEventListener("abort", stop); resolve(name); }, ms);
  signal.addEventListener("abort", stop);
});

console.log("winner:", await hedged([replica("A", 180), replica("B", 15)], 40));
// A cancelled
// winner: B
console.log("winner:", await hedged([replica("A", 10), replica("B", 15)], 40));
// winner: A        (fast enough: the second copy was never sent)
```

You do not have to write this for gRPC: a `hedgingPolicy` in the service config does the same per method (`maxAttempts`, `hedgingDelay`), and `retryThrottling` limits it when the server is in trouble.

- **Strength — dramatic tail-latency drop with tiny overhead** — Especially effective against GC pauses and transient noisy-neighbour spikes on stateless read replicas.
- **Weakness — dangerous during systemic overload** — If the whole cluster is saturated, hedging adds 5–100% more traffic precisely when capacity is exhausted. Always gate hedging behind a **retry/hedge budget** and restrict it strictly to read-only, idempotent operations.

> **Warning**
>
> **Propagate remaining *duration*, not wall-clock timestamps, across hosts.** Server clocks drift by tens of milliseconds. gRPC's `grpc-timeout` header transmits a relative remaining budget (e.g. `420m` for 420 ms), which the receiver converts using its own local monotonic clock.

### Questions

1. Bring down the p99 of a search that queries 40 shards

Your search endpoint queries 40 shards in parallel. Every shard has p50 = 15 ms and p99 = 180 ms, yet the aggregate search p99 is 210 ms and p50 is 85 ms. How do you bring p99 down?

#### 1. Hedge and Return Partial Results **5% hedge budget**

Combine three techniques: (1) **Hedged requests** fired at shard p95 (~40 ms) to a secondary replica, gated by a 5% hedge budget; (2) **Partial results** — return the top documents from the 39 shards that answered within 100 ms rather than blocking on the 1 straggler; (3) **Canary/pre-warm** connections and use P2C/EWMA load balancing to avoid GC-paused replicas.

2. Why did hedging double shard traffic during an incident?

You turned on hedging with a fixed delay of 40 ms (the p95 on a normal day). During an incident every shard became slow, and the traffic to the shards doubled within a minute. Why, and what was missing?

#### 1. Cap With a Hedge Budget **Slowness caused more load**

"Only 5% of the calls are hedged" is true only while 95% of them are faster than 40 ms. In the incident the *median* rose to 300 ms, so nearly 100% of the calls passed the 40 ms mark, and each of them sent a second copy. The shards received twice the load because they were slow, which made them slower.

```text
Normal day     p95 = 40 ms     5% hedged      load x 1.05
Incident       p50 = 300 ms    100% hedged    load x 2.00
```

1. **A hedge budget.** Allow hedges for at most 5% of the requests of the last seconds, in the same way as a retry budget ([topic 26](#26-retry-budgets-and-shedding)). When the budget is used up, send no hedge at all.
2. **A moving threshold.** Recompute p95 from the last minute instead of using a constant from a dashboard.
3. **Switch off under load.** If the server returns "overloaded" (`503`, `RESOURCE_EXHAUSTED`), a hedge is the wrong answer. Hedging helps against *one* slow replica, never against a fleet that is slow as a whole.

> **Interactive animation:** `q-25-hedge-budget`

<a id="26-retry-budgets-and-shedding"></a>

## 26. Retry Budgets, Adaptive Concurrency & Load Shedding

### Theory

- **Retry budget** `cap at ~10%` <!-- great -->
- **Little's Law** `L = λ × W` <!-- good -->
- **AIMD** `+1 ok, ×0.5 slow` <!-- great -->
- **Priority shedding** `drop low-prio` <!-- great -->

In [topic 6](#6-retries-and-backoff) you added full jitter to retries. Under a sustained brownout, jitter alone is not enough — **metastable failure** occurs when a brief trigger (a 10-second GC pause) causes retries to double incoming load, keeping the service saturated *forever* even after the original trigger is gone.

#### When to Use It & How to Approach Problems with It

1. **The trigger is gone but the system stays saturated?** Suspect a retry loop. Shed load and cap retries so queues can drain.
2. **Sizing a pool?** Use `L = λ × W`: arrival rate times time per request gives the number in progress.
3. **A slow database fills the pool?** A bigger pool mostly moves the queue. Bound the waiting line and reject early with `503`.
4. **Not all requests matter equally?** Drop low-priority work first, so checkout survives when reports do not.

<a id="26-1-retry-budget-and-aimd"></a>

#### Stopping metastable collapse: retry budgets and adaptive concurrency

1. **Retry Budgets** — Instead of "3 retries per request", cap total retries across the client at a fixed ratio (e.g. 10% of normal traffic, plus a small minimum per second for low-QPS services). When an outage hits, total load stays bounded at `1.1×` normal instead of `4×` (1 call + 3 retries).
2. **Adaptive Concurrency (AIMD / Vegas / Gradient)** — Static concurrency limits rot as hardware and traffic change. Borrow TCP's **Additive Increase, Multiplicative Decrease (AIMD)**: track baseline minimum latency; when latency stays near baseline, nudge the concurrency limit up by `+1`; when queueing inflates latency, cut the limit in half and shed excess requests immediately with `503 Service Unavailable`.

> **Diagram:** `retry-budget-load` — A Retry Budget Caps Outage Load at 1.1×, Not 4×. Per 100 normal calls: 3 retries each → 400 calls (4×); a 10% retry budget → 110 calls (1.1×).

> **Interactive animation:** `retry-metastable` — rendered by the page script in the HTML version.

> **Diagram:** `aimd-limit` — AIMD: Climb by One, Drop by Half. Limit 20 → 21 → 22 → 23 → 24 → latency rises → 12 → 13 → 14 → 15 → 16.

```python
# 1. Retry budget: stop retrying once retries exceed 10% of requests.
class RetryBudget:
    def __init__(self, ratio=0.10):
        self.requests, self.retries, self.ratio = 0, 0, ratio

    def allow_retry(self):
        if self.requests > 0 and (self.retries + 1) / self.requests > self.ratio:
            return False
        self.retries += 1
        return True

b = RetryBudget(ratio=0.10)
b.requests = 20
print("retries allowed:", [b.allow_retry() for _ in range(3)])   # retries allowed: [True, True, False]

# 2. AIMD concurrency controller: grow slowly when fast, halve on queueing delay.
def aimd_limit(limit, latency_ms, target_ms=50):
    return limit + 1 if latency_ms <= target_ms else max(1, int(limit * 0.5))

print("healthy:", aimd_limit(10, 30), "congested:", aimd_limit(10, 140))   # healthy: 11 congested: 5
```

```javascript
// 1. Retry budget: stop retrying once retries exceed 10% of requests.
class RetryBudget {
  requests = 0; retries = 0;
  constructor(ratio = 0.1) { this.ratio = ratio; }
  allowRetry() {
    if (this.requests > 0 && (this.retries + 1) / this.requests > this.ratio) return false;
    this.retries += 1;
    return true;
  }
}

const budget = new RetryBudget(0.1);
budget.requests = 20;
console.log("retries allowed:", [1, 2, 3].map(() => budget.allowRetry()));   // retries allowed: [ true, true, false ]

// 2. AIMD concurrency controller: grow slowly when fast, halve on queueing delay.
const aimdLimit = (limit, latencyMs, targetMs = 50) =>
  latencyMs <= targetMs ? limit + 1 : Math.max(1, Math.floor(limit / 2));

console.log("healthy:", aimdLimit(10, 30), "congested:", aimdLimit(10, 140));   // healthy: 11 congested: 5
```

<a id="26-3-littles-law"></a>

#### Little's Law: how many requests are inside?

**`L = λ × W`**: the number of requests inside a system (`L`) equals the arrival rate (`λ`, "lambda") times the time each one stays (`W`). It holds for any stable system, whatever the distribution looks like, and it answers most sizing questions:

```text
400 requests/s x 0.05 s each   =  20 requests in progress    -> a pool of 30 is comfortable
400 requests/s x 0.50 s each   = 200 requests in progress    -> the same pool is far too small
pool of 30 / 0.50 s each       =  60 requests/s is all you can serve now
```

Read the last line again: a dependency that became ten times slower cut your capacity to one tenth, with no error anywhere. This is why latency, not CPU, usually ends a service first.

<a id="26-2-priority-shedding"></a>

#### Priority-based load shedding and CoDel

When you *must* shed load, do not shed randomly: tag requests by criticality (`CRITICAL`: checkout, `STANDARD`: search, `BATCH`: background sync) and drop `BATCH` first, then `STANDARD`, while preserving 100% of `CRITICAL`. Inside queues, use **CoDel (Controlled Delay)** — drop the *oldest* queued request (LIFO or head-drop) once wait time exceeds a threshold, because the oldest caller has likely already timed out while the newest caller can still succeed.

- **Strength — breaks metastable failure loops automatically** — Goodput stays flat at peak capacity instead of collapsing to zero under overload.
- **Weakness — shedding without caller visibility triggers retries** — Return `503` with `Retry-After` (or a gRPC `RESOURCE_EXHAUSTED` non-retryable signal) so upstream callers do not immediately hammer you again.

> **Warning**
>
> **FIFO queues make overload worse.** Under sustained saturation, every request sits in a FIFO queue until it is *just* past its timeout, gets processed anyway, and returns to a dead socket — achieving **0% goodput at 100% CPU**. Bounding queue time (CoDel) or switching to LIFO under overload rescues goodput immediately.

### Questions

1. The API stays saturated after the database recovers. Break the loop

A 15-second database lock stall caused your API service to saturate. The database recovered 20 minutes ago, yet your API is still stuck at 100% CPU and 95% timeouts. Explain this metastable failure and how to break it.

#### 1. Shed Load to Drain Queues **Metastable failure**

During the 15-second stall, clients timed out and retried, filling the API's queues and connection pools. Once the DB recovered, the API kept spending 100% of its CPU processing *already-timed-out* requests from the back of its FIFO queue while fresh retries refilled the queue — a self-sustaining metastable state. Short-term fix: shed 50% of traffic at the gateway for 30 seconds to drain queues. Permanent fix: propagate deadlines, enforce a 10% retry budget, and add adaptive concurrency + CoDel queue shedding.

2. A slow database fills the pool. Why does a bigger pool not help?

An API receives 800 requests per second. Each request needs a database connection for 50 ms. The pool has 100 connections. The database slows down to 500 ms per query. How many requests can you serve, what happens to the rest, and why does a bigger pool not help?

```text
Before:  needed = 800/s x 0.05 s =  40 connections     pool 100, fine
After:   needed = 800/s x 0.50 s = 400 connections     pool 100, too small
Served:  100 connections / 0.50 s = 200 requests/s
Left:    800 - 200 = 600 requests/s with no connection
```

#### 1. Bound the Waiting Queue **600 requests left waiting**

The 600 others wait in the pool's queue. After 10 seconds, 6,000 requests wait, and the newest one needs 30 seconds until it gets a connection. By then its caller is gone, so the database works on answers nobody reads.

A pool of 400 would only move the queue into the database. It was slow with 100 parallel queries; with 400 it has more lock waits and more context switches, and gets slower still.

1. **Bound the queue** to what can still succeed in time: with 200 requests per second and a 1 s deadline, at most 200 waiting requests make sense. Refuse the rest at once with `503` and `Retry-After`.
2. **Shed by priority**: keep checkout, drop recommendations and exports.
3. **Limit the pool wait** (for example 200 ms) separately from the query timeout. It is the first number that shows the problem.
4. **Then find out why** the query takes 500 ms.

> **Interactive animation:** `q-26-pool-queue`

<a id="27-idempotency-internals"></a>

## 27. Distributed Idempotency & Deduplication Internals

### Theory

- **State machine** `IN_PROGRESS → DONE` <!-- great -->
- **Concurrent dup** `409 Conflict` <!-- good -->
- **Crash recovery** `lease TTL` <!-- ok -->

In [topic 7](#7-idempotency-keys) you enforced idempotency inside a single database transaction. Real payment and order handlers often call an **external** API (Stripe, FedEx, an SMS provider) in the middle — and you must *never* hold a database transaction open across a slow external HTTP call, or you will exhaust your DB connection pool in seconds.

#### When to Use It & How to Approach Problems with It

1. **Your handler calls an external API in the middle?** Split it: claim the key, call with no transaction open, then save the result.
2. **Claiming a key?** Do it in one SQL statement. A `SELECT` followed by an `INSERT` lets two retries both win.
3. **Crashed after the provider charged?** Let the lease expire and retry with the same key, so the provider does not charge again.
4. **Choosing how long to keep keys?** Cover the longest possible repeat, including replays, then drop old partitions, see [topic 30](#30-delivery-ordering-replay).

<a id="27-1-three-phase-idempotency"></a>

#### The three-phase idempotency state machine

Split the handler into three short phases:
1. **Claim (TX 1)** — `INSERT INTO idempotency_keys (key, request_hash, state, lease_until) VALUES (...)` with a `UNIQUE(key)` constraint. If a row already exists:
   - `state == 'COMPLETED'` → return the cached response immediately.
   - `state == 'IN_PROGRESS'` and lease not expired → return `409 Conflict` with `Retry-After: 1` (a concurrent retry is already running).
   - `request_hash` differs → return `422 Unprocessable Entity`.
2. **Execute (no DB transaction held)** — Call the external API, passing *the same idempotency key* downstream so the external provider deduplicates too.
3. **Finalize (TX 2)** — Update `state = 'COMPLETED', response = ...` (or delete the key if the error is retryable so the next attempt can proceed).

```python
# Three-phase idempotency state machine: claim with a lease, execute, finalize.
rows = {}

def claim(key, body_hash, now, lease=30):
    row = rows.get(key)
    if row and row["hash"] != body_hash:
        return "422 same key, different body"
    if row and row["state"] == "COMPLETED":
        return f"replay {row['response']}"
    if row and now < row["lease_until"]:
        return "409 still running, retry later"
    rows[key] = {"state": "IN_PROGRESS", "hash": body_hash, "lease_until": now + lease}
    return "takeover after a crash" if row else "proceed"

def finalize(key, response):
    rows[key].update(state="COMPLETED", response=response)

print(claim("k1", "h1", now=0))    # proceed
print(claim("k1", "h1", now=5))    # 409 still running, retry later
print(claim("k1", "h1", now=31))   # takeover after a crash
finalize("k1", "ch_99")
print(claim("k1", "h1", now=40))   # replay ch_99
print(claim("k1", "h2", now=41))   # 422 same key, different body
```

```javascript
// Three-phase idempotency state machine: claim with a lease, execute, finalize.
const rows = new Map();

function claim(key, bodyHash, now, lease = 30) {
  const row = rows.get(key);
  if (row && row.hash !== bodyHash) return "422 same key, different body";
  if (row?.state === "COMPLETED") return `replay ${row.response}`;
  if (row && now < row.leaseUntil) return "409 still running, retry later";
  rows.set(key, { state: "IN_PROGRESS", hash: bodyHash, leaseUntil: now + lease });
  return row ? "takeover after a crash" : "proceed";
}
const finalize = (key, response) => Object.assign(rows.get(key), { state: "COMPLETED", response });

console.log(claim("k1", "h1", 0));    // proceed
console.log(claim("k1", "h1", 5));    // 409 still running, retry later
console.log(claim("k1", "h1", 31));   // takeover after a crash
finalize("k1", "ch_99");
console.log(claim("k1", "h1", 40));   // replay ch_99
console.log(claim("k1", "h2", 41));   // 422 same key, different body
```

> **Diagram:** `idempotency-lease` — A Lease Lets Somebody Finish a Crashed Request. No row → claim → IN_PROGRESS with lease 30 s → finalize → COMPLETED. While the lease runs, a repeat gets 409. After it ends, a repeat takes over.

> **Interactive animation:** `idempotency-takeover` — rendered by the page script in the HTML version.

<a id="27-2-atomic-claim-in-sql"></a>

#### The atomic claim in SQL

Claim and takeover must be **one** statement. If you `SELECT` first and `INSERT` or `UPDATE` afterwards, two retries can both see "no row" or both see "lease expired". In PostgreSQL:

```sql
INSERT INTO idempotency_keys (account_id, key, request_hash, state, lease_until)
VALUES ($1, $2, $3, 'IN_PROGRESS', now() + interval '30 seconds')
ON CONFLICT (account_id, key) DO UPDATE
    SET lease_until = now() + interval '30 seconds'
  WHERE idempotency_keys.state = 'IN_PROGRESS'
    AND idempotency_keys.lease_until < now()
    AND idempotency_keys.request_hash = excluded.request_hash
RETURNING key;
-- one row   -> you own the request: call the external API
-- no row    -> somebody else owns it, or it is finished: read the row and answer 409, 422 or the stored response
```

- **Strength — zero long-held DB locks while staying safe under concurrent retries** — Works cleanly with external payment gateways and multi-step orchestration.
- **Weakness — crash between Phase 2 and Phase 3 leaves a stuck `IN_PROGRESS` row** — Solve this with a lease expiry (`lease_until = now() + 30s`) plus forwarding the same key to the downstream provider so a takeover retry gets the provider's original result rather than double-charging.

> **Warning**
>
> **Never cache `5xx` transient failures as `COMPLETED` in the idempotency table.** If a downstream 503 gets cached as the permanent response for key `k1`, every future retry of `k1` will replay the 503 forever. Only cache terminal `2xx` (and deterministic `4xx`) outcomes; release the key on retryable `5xx`. Check what your provider does, because the rules differ: Stripe's v1 API saves the first result of a key even when it is a `500` and replays it until the key is removed (at least 24 hours later). There, an unclear `500` is resolved by looking the payment up, not by repeating the key.

### Questions

1. The handler crashes after Stripe charges. What does a retry do?

Your payment handler crashes right after Stripe charges the card, before saving `COMPLETED` to your local idempotency table. Walk through what happens when the client retries 5 seconds later.

#### 1. Lease and Replay the Key **No second charge**

With a 30-second lease, the retry at 5 seconds finds `IN_PROGRESS` and a lease that is still valid, so it gets `409` with `Retry-After`. The first retry *after* the lease ends takes the row over and calls Stripe again with the **exact same `Idempotency-Key`**. Stripe recognizes the key, returns the original `ch_...` charge object without charging a second time, and your handler saves `COMPLETED` and returns `200 OK` to the client.

> **Interactive animation:** `q-27-crash-retry`

2. How long must you keep dedup keys, and how do you delete them?

Your deduplication table gets 50 million keys per day and is now the biggest table in the database. How long must you keep the keys, and how do you delete them without hurting production?

#### 1. Partition by Day and Drop **Longest possible repeat window**

**How long** depends on the longest time after which a repeat can still arrive, not on disk space:

```text
Client retries                         minutes to 24 hours
Webhook sender's retry schedule        up to a few days
Dead-letter queue, redriven by hand    up to its retention, for example 14 days
Replay of a log topic                  the topic's retention, for example 7 days
```

Take the longest one that applies to this handler. If it is 7 days, with about 100 bytes per key: `50 M × 100 B × 7 = 35 GB` plus the index.

**How to delete:**

1. **Not with one big `DELETE`.** Removing 50 million rows creates as many dead rows, long locks and a lot of log traffic.
2. **Partition the table by day** and drop the oldest partition. That is a change of metadata and takes milliseconds. The unique constraint must then include the day, so look up a key in today's *and* the previous partitions, or put the creation day into the key itself.
3. **Or use a store with built-in expiry** (DynamoDB TTL, Redis with persistence). But then the key and the business change are no longer in one transaction. This is acceptable for the three-phase flow with an external provider, not for a balance update.
4. **Ask whether you need the table at all.** If the effect itself has a unique key, for example `UNIQUE (order_id, 'capture')` on the payments table, the business table is the deduplication table, and it never expires.

<a id="28-breakers-and-health-checks"></a>

## 28. Circuit Breakers, Health Checks & Failure Detection

### Theory

- **Sliding window** `ring buffer / buckets` <!-- great -->
- **Liveness** `restart container?` <!-- bad -->
- **Readiness** `remove from LB?` <!-- great -->
- **Phi accrual** `continuous suspicion` <!-- good -->

In [topic 8](#8-circuit-breakers-and-bulkheads) you saw a simple consecutive-failure circuit breaker. Production breakers use **sliding windows** (count-based or time-bucketed) with a **minimum request volume** (`min_calls = 20`) so 2 errors at 3 a.m. don't trip the breaker, and **half-open** probes that allow a bounded number of canary requests before closing again.

```python
from collections import deque

# Count-based sliding window: trip on the failure RATE, but only after enough calls.
def trips(results, window=20, min_calls=10, max_rate=0.5):
    recent = deque(results, maxlen=window)      # keeps only the newest `window` results
    rate = recent.count(False) / len(recent)
    return f"{len(recent)} calls, {rate:.0%} failed ->", "OPEN" if len(recent) >= min_calls and rate >= max_rate else "stay CLOSED"

print(*trips([False, False]))                     # 2 calls, 100% failed -> stay CLOSED
print(*trips([True] * 90 + [False] * 10))         # 20 calls, 50% failed -> OPEN
print(*trips([True, True, True, False] * 25))     # 20 calls, 25% failed -> stay CLOSED
```

```javascript
// Count-based sliding window: trip on the failure RATE, but only after enough calls.
function trips(results, { window = 20, minCalls = 10, maxRate = 0.5 } = {}) {
  const recent = results.slice(-window);          // keeps only the newest `window` results
  const rate = recent.filter((ok) => !ok).length / recent.length;
  const verdict = recent.length >= minCalls && rate >= maxRate ? "OPEN" : "stay CLOSED";
  return `${recent.length} calls, ${Math.round(rate * 100)}% failed -> ${verdict}`;
}

const ok = true, bad = false;
console.log(trips([bad, bad]));                                                  // 2 calls, 100% failed -> stay CLOSED
console.log(trips([...Array(90).fill(ok), ...Array(10).fill(bad)]));             // 20 calls, 50% failed -> OPEN
console.log(trips(Array(25).fill([ok, ok, ok, bad]).flat()));                    // 20 calls, 25% failed -> stay CLOSED
```

> **Interactive animation:** `breaker-window` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Writing a liveness probe?** Check only the process itself. A database check there can restart every pod at once.
2. **Should this instance get traffic now?** That is readiness. Be careful with shared dependencies, or all pods leave together.
3. **A breaker trips on two errors at night?** Require a minimum number of calls in the window before it may open.
4. **A breaker flaps after recovery?** Let traffic back in steps with a limited number of trial calls.

<a id="28-1-liveness-vs-readiness"></a>

#### Liveness vs Readiness vs Startup probes

1. **Liveness probe** — Answers *"is this process deadlocked and needs a `SIGKILL`?"* **Never** check downstream databases or external APIs in a liveness probe! If Postgres blinks for 5 seconds and your liveness probe checks Postgres, Kubernetes restarts *every* pod in your fleet simultaneously, turning a 5-second blip into a 10-minute cold-start outage.
2. **Readiness probe** — Answers *"should the load balancer send traffic here right now?"* Safe to check local warm-up, cache load, or critical local pools. Checking a *shared* dependency here is risky too: when it goes down, every pod leaves the load balancer at once and callers get no answer at all.
3. **Startup probe** — Answers *"has the process finished starting?"* Until it succeeds, Kubernetes does not run the other two probes. Use it for slow starters, instead of making the liveness probe patient for the whole life of the pod.
4. **Phi-accrual failure detector** — Used by Akka and Cassandra: instead of a binary "alive / dead" timeout, it models the distribution of recent heartbeat arrival intervals and outputs a continuous suspicion score φ. Higher φ triggers progressively stronger actions (warn → stop routing → mark dead).

```yaml
startupProbe:                    # may take 30 x 5 s = 150 s to start
  httpGet: { path: /live, port: 8080 }
  periodSeconds: 5
  failureThreshold: 30
livenessProbe:                   # only this process: "is my event loop alive?"
  httpGet: { path: /live, port: 8080 }
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:                  # "am I warmed up, and am I not shutting down?"
  httpGet: { path: /ready, port: 8080 }
  periodSeconds: 5
  failureThreshold: 2
```

> **Diagram:** `three-probes` — Three Probes, Three Different Actions. Startup fails: keep waiting. Liveness fails: restart the container. Readiness fails: take it out of the load balancer, do not restart.

- **Strength — separating liveness from readiness prevents restart storms** — Pods stay alive and recover instantly the moment the database returns.
- **Weakness — slow-call blind spots** — A breaker that only counts HTTP `5xx` misses a dependency that returns `200 OK` in 15 seconds. Configure a **slow-call duration threshold** (e.g. > 2 s counts as a failure).

> **Warning**
>
> **Never put downstream dependency checks inside Kubernetes `livenessProbe`.** A shared downstream outage will make every pod fail liveness at once and trigger a fleet-wide crash loop.

### Questions

1. A Redis failover sends all 40 pods into CrashLoopBackOff. Why?

During a 10-second Redis failover, all 40 pods of your stateless API entered `CrashLoopBackOff` and stayed down for 8 minutes after Redis recovered. What caused it?

#### 1. Keep Liveness Checks Local **Shared dependency killed all**

The API's `livenessProbe` pinged Redis. When Redis failed over, all 40 pods failed liveness and Kubernetes killed them simultaneously. When they restarted, 40 cold JVM/Python processes hit the database and Redis at once, exhausting CPU and failing startup probes repeatedly. Remove Redis from `livenessProbe` (keep liveness strictly local to the process event loop) and handle Redis unavailability via circuit breakers and fallbacks.

> **Interactive animation:** `q-28-liveness-redis`

2. Stop a circuit breaker from flapping after a dependency recovers

A dependency recovered, but your circuit breaker now flips between OPEN and CLOSED every 30 seconds, and each time it closes the dependency falls over again. What is happening, and how do you stop the flapping?

#### 1. Close Step by Step **5%, 20%, then 50%**

The half-open test is too weak and the closing is too sudden. After the cool-down, one trial call reaches an *idle* dependency and succeeds in 20 ms. The breaker closes and sends 100% of the traffic at once, plus everything that waited or was retried. The cold dependency breaks under that wave, and the breaker opens again.

1. **Close step by step.** After a successful trial let 5% of the calls through, then 20%, then 50%, and go on only while the failure rate stays low.
2. **Ask for more than one success** in the half-open state, for example 10 calls with fewer than 2 failures.
3. **Grow the cool-down** after each failed attempt (30 s, 60 s, 120 s) and **add jitter**. Your 40 instances otherwise all test at the same second.
4. **Count slow calls as failures.** A dependency that answers `200` after 8 seconds has not recovered.
5. **Check who retries.** If the callers of your service retry each rejected call, the wave after closing is several times the normal load. A retry budget ([topic 26](#26-retry-budgets-and-shedding)) removes it.

<a id="unit-8"></a>

## Unit 8 — Streaming, Events & Distributed Data

Inside append-only logs, Kafka partitions and rebalances, end-to-end backpressure, WAL-based CDC, CQRS projections, durable execution workflows, and distributed caching.

<a id="29-log-based-streaming"></a>

## 29. Log-Based Streaming Internals

### Theory

- **Storage** `append-only segments` <!-- great -->
- **Zero-copy** `sendfile() page cache` <!-- great -->
- **Max parallelism** `= partition count` <!-- ok -->
- **Compaction** `latest per key` <!-- good -->

In [topic 9](#9-queues-and-topics) you contrasted queues, topics, and logs. Log brokers (Kafka, Redpanda, Pulsar) reach millions of messages per second on ordinary disks because they avoid random I/O: records are appended to segment files in batches, and readers mostly read forward. Kafka adds two tricks: it leaves caching to the OS page cache, and it sends segments with `sendfile()` (zero-copy, straight from the kernel buffer to the network card). Turning on TLS for consumers disables the zero-copy path, because the broker must encrypt the bytes first, so plan for more broker CPU.

#### When to Use It & How to Approach Problems with It

1. **Lag grows and you added consumers?** Count partitions first. Consumers beyond that number sit idle.
2. **One partition lags while others are fine?** Look for a hot key. Pick a finer key if order is only needed per order.
3. **Frequent rebalances?** Check whether a batch takes longer than `max.poll.interval.ms`, then make batches smaller or faster.
4. **Only the latest value per key matters?** Use compaction. If you need the history, use time or size retention.

<a id="29-1-partitions-and-rebalances"></a>

#### Partitions, consumer groups, and rebalance storms

Within a consumer group, each partition is assigned to **at most one** consumer at a time. That gives you two hard rules:
1. Adding more consumers than partitions leaves extra consumers completely idle.
2. Whenever a consumer joins, crashes, or takes longer than `max.poll.interval.ms` to process a batch, the group triggers a **rebalance**. Classic eager rebalances pause the entire group ("stop the world"); **cooperative sticky rebalancing** moves only the partitions that must change, so unaffected consumers keep processing. Kafka 4.0 made a third way generally available: with `group.protocol=consumer` (KIP-848) the *broker* computes the assignment and moves partitions one consumer at a time, without a pause for the whole group. In Kafka 4.x you still have to switch it on; the older protocol stays the client default until 5.0.

> **Diagram:** `consumer-group` — A Fifth Consumer Has Nothing to Read. Four partitions P0 to P3, each owned by exactly one of c1 to c4. c5 is in the group and idle.

```python
# Partition assignment: a 5th consumer on a 4-partition topic sits completely idle.
def assign_partitions(n_parts, consumers):
    out = {c: [] for c in consumers}
    for p in range(n_parts):
        out[consumers[p % len(consumers)]].append(p)
    return out

print("2 consumers:", assign_partitions(4, ["c1", "c2"]))
# 2 consumers: {'c1': [0, 2], 'c2': [1, 3]}
print("5 consumers:", assign_partitions(4, ["c1", "c2", "c3", "c4", "c5"]))
# 5 consumers: {'c1': [0], 'c2': [1], 'c3': [2], 'c4': [3], 'c5': []}
```

```javascript
// Partition assignment: a 5th consumer on a 4-partition topic sits completely idle.
function assignPartitions(partitions, consumers) {
  const out = Object.fromEntries(consumers.map((c) => [c, []]));
  for (let p = 0; p < partitions; p++) out[consumers[p % consumers.length]].push(p);
  return out;
}

console.log("2 consumers:", assignPartitions(4, ["c1", "c2"]));
// 2 consumers: { c1: [ 0, 2 ], c2: [ 1, 3 ] }
console.log("5 consumers:", assignPartitions(4, ["c1", "c2", "c3", "c4", "c5"]));
// 5 consumers: { c1: [ 0 ], c2: [ 1 ], c3: [ 2 ], c4: [ 3 ], c5: [] }
```

<a id="29-2-log-compaction"></a>

#### Retention vs log compaction

Normal topics delete segments by age (e.g. 7 days) or size. **Compacted topics** retain at least the *latest* value for every distinct message key forever (and delete a key when a `null`-value **tombstone** record is published), turning a Kafka topic into a replayable key-value changelog for bootstrapping new service replicas.

<a id="29-3-durability"></a>

#### When is a record safe?

A partition is copied to several brokers. One copy is the leader, and the copies that keep up form the **in-sync replicas** (ISR). Three settings together decide whether an acknowledged record can be lost:

```text
replication.factor = 3        three copies of every partition
min.insync.replicas = 2       refuse writes if fewer than two copies are in sync
acks = all                    the producer waits until all in-sync replicas have the record
```

1. With these values you can lose **one** broker without losing acknowledged data and without stopping writes.
2. If two brokers are down, producers get `NOT_ENOUGH_REPLICAS`. That is the intended choice: an error is better than a promise the cluster cannot keep.
3. `acks=1` waits only for the leader. If the leader dies before the others copied the record, it is gone, although your producer was told "ok".
4. `acks=all` with `min.insync.replicas=1` is a trap: when only the leader is in sync, "all" means one copy.

> **Interactive animation:** `isr-acks` — rendered by the page script in the HTML version.

<a id="29-4-share-groups"></a>

#### Share groups: queue behaviour on a Kafka topic

A normal consumer group binds a partition to one consumer. A **share group** (production-ready since Kafka 4.2) removes that rule and hands out *records* instead of partitions:

1. **More consumers than partitions is fine.** Ten consumers can read one partition together.
2. **Each record is acknowledged on its own**: accept, release (try again) or reject. A record that is taken but not acknowledged returns after a lock time, 30 seconds by default, like the visibility timeout of a queue.
3. **There is a delivery limit** (5 by default) for poison messages. Kafka 4.4 can move such records to a dead-letter topic.
4. **You lose the order.** Use share groups for independent jobs, and normal consumer groups when events of one key must stay in order.

- **Strength — decouples slow readers from fast readers** — A real-time fraud detector reads from hot page cache while a nightly Spark job reads 12-hour-old segments without slowing the fraud detector down.
- **Weakness — hot partitions skew load** — If 40% of orders belong to one giant enterprise tenant and you key by `tenant_id`, one partition melts while 31 others sit at 2% CPU.

> **Warning**
>
> **A slow consumer handler triggers an infinite rebalance loop.** If `max.poll.records = 500` and each record takes 1 second to call an external API, the batch takes 500 s — exceeding `max.poll.interval.ms` (default 300 s). The consumer leaves the group, the partition goes to another consumer, which also times out, and the same 500 records loop forever. Lower `max.poll.records` and keep processing well under `max.poll.interval.ms`.

### Questions

1. Scaling consumers from 12 to 24 did nothing for lag. Why?

Your Kafka topic has 12 partitions, 12 consumers, and consumer lag is growing steadily. Scaling from 12 to 24 pods did nothing. Why, and what are your options?

#### 1. Raise Parallelism Past Partitions **12 pods stay idle**

Each partition can only be owned by one consumer in a consumer group, so pods 13–24 are idle. Your options: (1) Increase partition count (note: changing partition count breaks key-to-partition hashing for in-flight ordering, so do it carefully); (2) Parallelize *within* a consumer by partitioning work in-memory by key across worker goroutines/threads while committing offsets only after contiguous sequences finish (the Confluent Parallel Consumer pattern); (3) Optimize batching/I/O per record.

> **Interactive animation:** `q-29-idle-consumers`

2. One tenant makes 40% of events and its partition lags. What can you do?

Orders are keyed by `tenant_id`, so that each customer's events stay in order. One tenant produces 40% of all events. Its partition has a lag of two hours, the other 31 partitions are empty. What are your options?

#### 1. Change the Partition Key **Order per order suffices**

More consumers do not help, because one partition is read by one consumer, and more partitions do not help, because one key still goes to one partition. You must change the key or the work per record:

1. **Ask what really has to be in order.** Usually it is one *order*, not one *tenant*. Key by `order_id`, and the big tenant spreads over all partitions. This is the best fix and often the only one needed.
2. **Split only the big key.** Use `tenant_id + "-" + hash(order_id) % 8` for tenants on a "large" list. Order per tenant is lost, order per order is kept.

```javascript
const LARGE = new Set(["acme"]);
const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const keyFor = (tenant, orderId) => (LARGE.has(tenant) ? `${tenant}-${hash(orderId) % 8}` : tenant);

const keys = Array.from({ length: 1000 }, (_, i) => keyFor("acme", `ord-${i}`));
console.log(new Set(keys).size, "keys for the large tenant");             // 8 keys for the large tenant
console.log(keyFor("acme", "ord-7") === keyFor("acme", "ord-7"));         // true
console.log(keyFor("small-shop", "ord-7"));                               // small-shop
```

1. **Give the large tenant its own topic** and its own consumers. The others are then safe from it (a bulkhead, [topic 8](#8-circuit-breakers-and-bulkheads)).
2. **Work in parallel inside the consumer**, per `order_id`, and commit only up to the oldest unfinished record ([topic 30](#30-delivery-ordering-replay)).

For the lag that exists now: the old records keep their old key, so let a temporary consumer read them with parallel workers while new events already use the new key.

<a id="30-delivery-ordering-replay"></a>

## 30. Delivery Semantics, Partition Ordering & Replay

### Theory

- **Producer idempotence** `PID + seq` <!-- great -->
- **Kafka EOS** `inside Kafka only` <!-- ok -->
- **End-to-end EOS** `at-least-once + dedupe` <!-- great -->

In [topic 10](#10-delivery-and-ordering) you saw why ack-before vs ack-after defines delivery semantics. Under the hood, Kafka's "Exactly-Once Semantics (EOS)" combines two mechanisms: **idempotent producers** (each producer gets a `PID` and monotonic sequence number per partition so broker retries never write duplicate log entries) and **Kafka transactions** (atomically committing output records and consumer offsets together for read-process-write pipelines).

> **Diagram:** `producer-sequence-dedupe` — A Resent Batch Is Dropped by Its Sequence Number. send PID 7, seq 0 → appended → ack lost → retry seq 0 → leader has seen it, not added → ack.

> **Interactive animation:** `kafka-transaction` — rendered by the page script in the HTML version.

Crucially, Kafka EOS only covers **Kafka → Kafka** pipelines. The moment your consumer writes to Postgres, sends an email, or charges a card, you are back to **at-least-once delivery + idempotent deduplication**:

```python
# Exactly-once effect: check and record event_id in the same atomic transaction as the state change.
seen_events, balance = set(), 100

def consume_credit(event_id, amount):
    global balance
    if event_id in seen_events:
        return (balance, "deduped")
    seen_events.add(event_id)
    balance += amount
    return (balance, "applied")

print(consume_credit("ev-1", 50))   # (150, 'applied')
print(consume_credit("ev-1", 50))   # (150, 'deduped')
```

```javascript
import { DatabaseSync } from "node:sqlite";

// Exactly-once effect: record event_id in the same transaction as the state change.
const db = new DatabaseSync(":memory:");
db.exec(`CREATE TABLE seen (event_id TEXT PRIMARY KEY);
         CREATE TABLE account (balance INTEGER); INSERT INTO account VALUES (100)`);

function consumeCredit(eventId, amount) {
  db.exec("BEGIN");
  const { changes } = db.prepare("INSERT INTO seen VALUES (?) ON CONFLICT DO NOTHING").run(eventId);
  if (changes) db.prepare("UPDATE account SET balance = balance + ?").run(amount);
  db.exec("COMMIT");
  return [db.prepare("SELECT balance FROM account").get().balance, changes ? "applied" : "deduped"];
}

console.log(consumeCredit("ev-1", 50));   // [ 150, 'applied' ]
console.log(consumeCredit("ev-1", 50));   // [ 150, 'deduped' ]
```

#### When to Use It & How to Approach Problems with It

1. **Relying on Kafka exactly-once?** It covers Kafka to Kafka only. A card charge or database write still needs deduplication, see [topic 27](#27-idempotency-internals).
2. **Processing one partition with parallel workers?** Commit only up to the first unfinished offset.
3. **A temporary failure blocks the partition?** Move the record to a delayed retry topic, but only if later records may overtake it.
4. **Before you replay old events:** switch off or guard side effects such as emails, and rebuild only the state.

<a id="30-1-replay-traps"></a>

#### Safe replay and non-blocking retries

1. **Retry topics (delayed tiers)** — Instead of sleeping inside a Kafka consumer (which stalls the partition), publish transient failures to `orders.retry.1m` → `orders.retry.10m` → `orders.dlq`. Separate consumers drain each retry topic after its delay, keeping the main partition moving at full speed.
2. **Side-effect guards during replay** — Replaying last Tuesday's events to rebuild a search index is great — unless the same topic also triggers "Send welcome email". Separate state-building projections from external side-effect consumers, or gate side effects on event age/dedupe tables.

> **Diagram:** `retry-topic-tiers` — A Failing Event Steps Aside So the Partition Keeps Moving. orders → retry.1m → retry.10m → dlq; events #2 to #5 keep flowing on the main partition.

- **Strength — tiered retry topics eliminate head-of-line blocking on partitions** — Transient downstream outages no longer freeze healthy traffic.
- **Weakness — retry topics break strict per-key ordering** — While event #1 sits in `retry.1m`, event #2 for the same key may process on the main topic. Protect handlers with monotonic version checks (`WHERE version < $new_version`).

> **Warning**
>
> **Never rely on `enable.auto.commit = true` for critical data.** With auto-commit (every 5 s by default), calling `poll()` again tells the client that everything from the previous `poll()` is finished. That is true for a loop that processes each batch completely before it polls again. It is false as soon as you hand records to a thread pool or start promises you do not await: offsets are committed for work that is still running, and a crash loses it (*at-most-once*, silently). Disable auto-commit and commit offsets explicitly after the durable writes succeed.

### Questions

1. Why do customers get double-charged despite Kafka exactly-once?

A team enabled Kafka `isolation.level=read_committed` and `enable.idempotence=true`, believing their payment consumer now has end-to-end exactly-once processing with Stripe. Why are customers still getting double-charged occasionally?

#### 1. Pass an Idempotency Key **Stripe is outside Kafka**

Kafka's transactional EOS only spans writes *inside* Kafka. Stripe is an external system outside the Kafka transaction: if the consumer calls Stripe (succeeds) and crashes before committing its Kafka offset, the next consumer reads the same offset and calls Stripe again. Fix it by passing `event_id` (or `order_id`) as Stripe's `Idempotency-Key`.

2. With 8 parallel workers, which Kafka offset may you commit?

To go faster, your consumer handles the records of one partition with 8 parallel workers. Records 100 to 104 are in progress. 103 and 104 finish first. Which offset may you commit, and what happens if you commit "the newest finished one"?

#### 1. Commit Up to First Gap **At-least-once delivery**

Kafka stores **one number** per partition: "everything before this offset is done". If you commit 105 because 104 is finished, you also declare 100, 101 and 102 finished. A crash now loses them without any error. You may commit only up to the first gap:

```javascript
class CommitTracker {
  constructor(nextOffset) { this.next = nextOffset; this.finished = new Set(); }
  done(offset) {
    this.finished.add(offset);
    while (this.finished.delete(this.next)) this.next += 1;   // move over everything without a gap
    return this.next;                                         // the offset that is safe to commit
  }
}

const tracker = new CommitTracker(100);
console.log(tracker.done(103), tracker.done(104));   // 100 100
console.log(tracker.done(100));                      // 101
console.log(tracker.done(102));                      // 101
console.log(tracker.done(101));                      // 105
```

1. **After a crash, some finished records run again** (103 and 104 in the example). That is at-least-once, so handlers must be idempotent.
2. **One stuck record blocks the commit** while the distance grows. Limit the distance, and send a record to a retry topic after a few attempts.
3. **Order per key is your job now.** Route records with the same key to the same worker, or two events of one order overtake each other inside your own process.

> **Interactive animation:** `q-30-commit-offset`

<a id="31-backpressure-flow-control"></a>

## 31. Backpressure & End-to-End Flow Control

### Theory

- **TCP window** `kernel flow control` <!-- great -->
- **Reactive streams** `pull-based credits` <!-- great -->
- **Unbounded buffer** `OOM time bomb` <!-- bad -->

In [topic 10](#10-delivery-and-ordering) you bounded queues to avoid OOM. **Backpressure** is the protocol by which a slow downstream receiver tells an upstream sender *"slow down — I can only accept `N` more items right now."* Without end-to-end backpressure, fast producers simply shift overload from one layer to the next until the weakest buffer explodes.

#### When to Use It & How to Approach Problems with It

1. **Memory keeps growing in a consumer?** Look for calls started without waiting. Limit how many run at once and pause when full.
2. **Copying a big file to a slow client?** Use a pipeline that respects backpressure. Calling `write()` in a loop fills memory.
3. **Overload at the public edge?** You cannot make clients wait forever. Reject with `429` or `503` and `Retry-After`, or store the job and answer `202`.
4. **Check every buffer on the path:** each queue needs a limit and a rule for what happens when it is full.

<a id="31-1-flow-control-mechanisms"></a>

#### How flow control works across layers

1. **TCP Receive Window (`rwnd`)** — When a server stops calling `read()` on its socket, the kernel receive buffer fills and advertises `rwnd = 0`. The sender's kernel pauses transmission and blocks `write()`.
2. **HTTP/2 & gRPC per-stream windows** — Because many streams share one TCP socket, HTTP/2 runs a second credit window (`WINDOW_UPDATE` frames) per stream so one slow stream does not freeze sibling streams.
3. **Credit-based application streams (RSocket / Reactive Streams)** — The consumer explicitly requests `request(n)` items; the producer is forbidden from emitting more than `n` until more credits arrive:

> **Diagram:** `backpressure-signals` — A Slow Receiver Tells the Sender to Stop. TCP: server stops reading → buffer full → `rwnd = 0` → write blocks. Credits: `request(3)` → 3 items → wait → `request(2)` → 2 items.

> **Interactive animation:** `backpressure-chain` — rendered by the page script in the HTML version.

```python
# Credit-based flow control: producer pauses automatically when consumer credits hit zero.
class CreditStream:
    def __init__(self, credits):
        self.credits = credits

    def send(self, item):
        if self.credits == 0:
            return f"PAUSED({item})"
        self.credits -= 1
        return f"SENT({item}, rem={self.credits})"

s = CreditStream(credits=2)
print(s.send("a"), s.send("b"), s.send("c"))   # SENT(a, rem=1) SENT(b, rem=0) PAUSED(c)
```

```javascript
// Credit-based flow control: producer pauses automatically when consumer credits hit zero.
class CreditStream {
  constructor(credits) { this.credits = credits; }
  request(n) { this.credits += n; }              // called by the consumer when it has room again
  send(item) {
    if (this.credits === 0) return `PAUSED(${item})`;
    this.credits -= 1;
    return `SENT(${item}, rem=${this.credits})`;
  }
}

const s = new CreditStream(2);
console.log(s.send("a"), s.send("b"), s.send("c"));   // SENT(a, rem=1) SENT(b, rem=0) PAUSED(c)
s.request(1);
console.log(s.send("c"));                             // SENT(c, rem=0)
```

- **Strength — pull-based consumers naturally regulate their own intake** — Kafka consumers call `poll()` only when ready, giving built-in backpressure without complex push-throttling.
- **Weakness — backpressure cannot cross a public HTTP boundary forever** — You cannot hold 100,000 mobile HTTP requests open waiting for a slow warehouse DB. At the edge, convert backpressure into **load shedding** (`429`/`503` + `Retry-After`) or **durable buffering** (accept to disk/queue with `202`).

> **Warning**
>
> **Watch out for hidden unbounded buffers in async frameworks.** Starting an untracked `asyncio.create_task()`, an unawaited promise or a goroutine per message, or pushing onto an `asyncio.Queue()` without a `maxsize`, breaks backpressure immediately — the loop keeps pulling from the socket/broker while RAM climbs to OOM. Always bound concurrency, for example with `asyncio.Semaphore(max_in_flight)`. (A Go buffered channel is safe here: it has a fixed size, and a send blocks when it is full.)

### Questions

1. A consumer with unawaited calls keeps running out of memory. Why?

Your Node.js Kafka consumer uses `forEach` with unawaited async calls to process messages faster. Under a traffic spike, the pod OOM-kills every 4 minutes. Why?

#### 1. Bounded Concurrency With Pause **Pause when full**

Firing unawaited promises inside the message callback returns control to the Kafka consumer immediately, telling it the consumer is ready for more batches. Thousands of in-flight HTTP/DB promises pile up in V8 heap memory until OOM — and worse, offsets get committed before promises finish. Fix it by awaiting bounded concurrency (e.g. a worker pool of size 16) and pausing partition consumption (`consumer.pause()`) when the in-flight queue hits its high-water mark.

2. Why does copying a large export to a slow phone exhaust memory?

A Node.js service copies a 10 GB export from storage to a client with `source.on("data", (chunk) => client.write(chunk))`. On fast connections it is fine. With a slow phone, the process grows to 4 GB and dies. Why, and what is the one-line fix?

#### 1. Respect Backpressure With Pipeline **`write()` never blocks**

`write()` never blocks. It returns `false` to say "my buffer is full, please wait", and this code ignores the answer. The source reads at disk speed, the phone takes 1 MB per second, and the difference stays in memory. A small experiment shows the signal:

```javascript
import { Readable, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

const slowClient = () => new Writable({
  highWaterMark: 3,                          // "I am full" from 3 bytes on
  write(chunk, _enc, done) { setTimeout(done, 5); },
});

// 1. Ignoring the return value: everything ends up in memory.
const a = slowClient();
const answers = ["x", "x", "x", "x", "x", "x"].map((chunk) => a.write(chunk));
console.log(answers);                        // [ true, true, false, false, false, false ]
console.log("buffered:", a.writableLength);  // buffered: 6

// 2. pipeline() pauses the source while the client is full.
const b = slowClient();
let max = 0;
async function* source() {
  for (let i = 0; i < 50; i++) { max = Math.max(max, b.writableLength); yield "x"; }
}
await pipeline(Readable.from(source(), { objectMode: false, highWaterMark: 1 }), b);
console.log("never more than", max, "buffered");   // never more than 3 buffered
```

The fix is `await pipeline(source, client)`. It stops reading while the client is full, passes errors on, and closes both sides if one of them breaks. `source.pipe(client)` also handles the pausing, but leaves the source open when the client disconnects.

The same signal exists in other places: `ws.bufferedAmount` for WebSockets ([topic 38](#38-websockets-at-scale)), the return value of a gRPC stream's `write()`, and `consumer.pause()` for Kafka.

> **Interactive animation:** `q-31-write-backpressure`

<a id="32-outbox-and-cdc-internals"></a>

## 32. Transactional Outbox, CDC & Debezium Internals

### Theory

- **Polling relay** `SKIP LOCKED` <!-- good -->
- **WAL CDC** `Debezium tailing` <!-- great -->
- **Cleanup** `prune / partition` <!-- ok -->

In [topic 11](#11-dual-write-and-outbox) you solved the dual-write problem with the Transactional Outbox. In production, the two operational questions are: **how do you get rows out of the outbox table cleanly?** and **how do you stop the outbox table from bloating your database?**

#### When to Use It & How to Approach Problems with It

1. **Starting out?** A polling relay with `FOR UPDATE SKIP LOCKED` needs no new infrastructure. Move to CDC when polling load or delay hurts.
2. **Using a replication slot?** Watch how much WAL it holds and cap it. A broker outage can fill the database disk.
3. **More than one relay worker?** Order is not kept by itself. Split the work so one entity's events go through one worker.
4. **Polling by id?** A transaction with a lower id can commit later. Do not assume id order is commit order, see [topic 36](#36-polling-and-long-polling).

<a id="32-1-polling-vs-wal"></a>

#### Polling Publisher vs WAL-Based CDC (Debezium)

1. **Polling Publisher** — Simple to operate (no extra infra). Run multiple relay replicas safely using Postgres `FOR UPDATE SKIP LOCKED` so workers never fight over the same rows:

```sql
-- Safe multi-worker outbox claim without lock contention
SELECT id, topic, partition_key, payload
FROM outbox
WHERE published_at IS NULL
ORDER BY id
LIMIT 100
FOR UPDATE SKIP LOCKED;
```

```python
# Simulating SKIP LOCKED: worker skips rows locked by another relay and claims unlocked ones.
rows = [{"id": 1, "locked": True}, {"id": 2, "locked": False}, {"id": 3, "locked": False}]
claimed = [r["id"] for r in rows if not r["locked"]][:2]
print("claimed unlocked rows:", claimed)   # claimed unlocked rows: [2, 3]
```

> **Diagram:** `polling-vs-cdc` — Two Ways Out of the Outbox. Polling: the relay asks the table every second with SKIP LOCKED and marks rows. CDC: the database writes its log anyway, Debezium follows it and publishes, the table can stay empty.

2. **Log-Based CDC (Debezium + Postgres Logical Replication)** — Instead of polling with `SELECT` queries, Debezium attaches to Postgres's Write-Ahead Log (WAL) via a replication slot and streams every committed `INSERT` into `outbox` straight to Kafka in single-digit milliseconds, with near-zero query load on the primary DB. You can even `DELETE` the outbox row inside the same transaction right after inserting it (the WAL still records the `INSERT`), keeping the outbox table at 0 rows!

<a id="32-2-relay-and-order"></a>

#### Does the relay keep the order?

Not automatically. Two effects can change the order of events:

1. **Several relay workers.** With `SKIP LOCKED`, worker 1 takes rows 1–100 and worker 2 takes rows 101–200. If worker 2 is faster, event 150 is published before event 50, and both may belong to the same order.
2. **Ids are not in commit order.** Transaction A gets id 7 and stays open. Transaction B gets id 8 and commits first. A poller publishes 8 now and 7 later.

Ways to keep the order per entity:

1. **One active relay** — Several replicas for availability, but only the one that holds an advisory lock publishes. A single relay that works in batches is enough for most services.
2. **Split by key** — Worker `i` handles only rows with `hash(order_id) % workers = i`. Rows of one order always go through one worker.
3. **CDC** — The write-ahead log is already in commit order, and one connector reads it from front to back.
4. **A version in each event** — The consumer ignores anything older than what it has ([topic 10](#10-delivery-and-ordering)). Do this in any case; it repairs what the other three miss.

> **Interactive animation:** `outbox-relay-order` — rendered by the page script in the HTML version.

<a id="32-3-debezium-outbox-config"></a>

#### A Debezium outbox connector

Debezium reads the outbox table from the log, and its *outbox event router* turns each row into a clean event: the column `aggregatetype` chooses the topic, `aggregateid` becomes the message key (so the order per entity is kept), and `payload` becomes the body:

```json
{
  "name": "orders-outbox",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "database.hostname": "orders-db",
    "database.dbname": "orders",
    "topic.prefix": "orders",
    "slot.name": "orders_outbox",
    "table.include.list": "public.outbox",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "heartbeat.interval.ms": "10000"
  }
}
```

By default, a row with `aggregatetype = 'order'` goes to the topic `outbox.event.order`. The heartbeat is not decoration: if the outbox is quiet while other tables are busy, the slot does not move forward and the log on disk grows.

- **Strength — WAL CDC gives sub-10 ms publish latency and zero polling load** — Works cleanly even at tens of thousands of writes per second.
- **Weakness — inactive replication slots can fill the primary DB disk** — If Debezium crashes and nobody notices for 12 hours, Postgres refuses to recycle WAL segments needed by the dead slot until the database disk hits 100% and crashes.

> **Warning**
>
> **Never expose raw internal database tables directly via CDC as a public API.** If you stream every `UPDATE` on your `orders` table straight to 10 teams, you can never refactor a column or normalize a table without breaking everyone. Use CDC specifically on a dedicated **outbox table** whose payload is a clean, versioned domain event.

### Questions

1. Why did a Kafka outage fill the Postgres disk?

You adopted Debezium on Postgres for your outbox table. Over the weekend, Kafka had a 6-hour outage and your primary Postgres database crashed with "No space left on device" even though table sizes barely grew. What happened?

#### 1. Cap the Replication Slot **WAL kept for 6 hours**

Because Kafka was unreachable, Debezium stopped advancing its Postgres logical replication slot LSN. Postgres retained every WAL segment generated during those 6 hours so Debezium wouldn't miss data — filling the disk. Prevent this by setting `max_slot_wal_keep_size` in Postgres (above that size the slot is invalidated and the database survives), alerting on replication slot lag (bytes retained), and keeping a runbook to drop and re-snapshot a lost slot. PostgreSQL 18 adds a time limit too, `idle_replication_slot_timeout`, for slots nobody reads any more. Both settings trade a dead connector for a living database, so the alert must fire well before the limit.

> **Interactive animation:** `q-32-slot-wal`

2. Explain out-of-order parcel mails after scaling the outbox relay

You scale the outbox relay from one replica to four to get more throughput. A day later, a few customers get "Your parcel has been delivered" before "Your parcel is on its way". Nothing is lost and nothing is duplicated. Explain it and give two fixes.

#### 1. Split Work by Key **No ordering promise**

Four workers claim different batches with `FOR UPDATE SKIP LOCKED`. The event "shipped" was in worker 1's batch, "delivered" in worker 3's batch, and worker 3 was a second faster. The clause protects you from *double* work. It never promised an *order*.

1. **Order in the relay**: split by key, so that all rows of one order go to the same worker.

```sql
SELECT id, topic, partition_key, payload
FROM outbox
WHERE published_at IS NULL
  AND abs(hashtext(partition_key)::bigint) % 4 = 2    -- this is worker number 2 of 4
ORDER BY id
LIMIT 100
FOR UPDATE SKIP LOCKED;
```

1. **Order in the consumer**: each event carries the version of the order. The mail service keeps the last version it handled and ignores older ones. For the customer, a missing "on its way" mail is much better than a mail in the wrong order.

Changing the number of workers changes the split, so stop all workers before you start them with a new number, as with partitions in [topic 10](#10-delivery-and-ordering). If one machine cannot publish fast enough, that is a good moment to move to CDC.

<a id="33-eda-and-cqrs"></a>

## 33. Event-Driven Architecture, CQRS & Read Models

### Theory

- **Notification** `tiny, callback needed` <!-- ok -->
- **State transfer** `autonomous consumer` <!-- great -->
- **Event sourcing** `log IS the DB` <!-- ok -->
- **CQRS** `separate read/write` <!-- good -->

Teams often say "we're event-driven" while meaning very different things. Martin Fowler separates four patterns: **event notification** ("something happened, call me for details"), **event-carried state transfer** (the event contains the data), **event sourcing** (the events are the database) and **CQRS** (separate write and read models). Knowing which one you are building prevents painful surprises:

> **Interactive animation:** `event-flavours` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Say which pattern you mean:** notification, state transfer, event sourcing or CQRS. They solve different problems.
2. **Reads need search or dashboards the main database serves badly?** Build a read model from events and accept that it lags.
3. **Thinking of event sourcing for simple CRUD?** Skip it. Use it where the history itself is what the business needs.
4. **A read model is wrong?** Build a second one by replaying events while the old one keeps serving, then switch.

<a id="33-1-cqrs"></a>

#### CQRS & Read Models

**Command Query Responsibility Segregation (CQRS)** splits the write database (normalized Postgres optimized for transactional integrity) from one or more **read models** (Elasticsearch for full-text search, Redis for sub-millisecond lookups, ClickHouse for dashboards) updated asynchronously by projecting domain events:

> **Diagram:** `cqrs-read-lag` — CQRS: the read model can lag behind the write. `name = Anne` saved → `200 OK` → GET 100 ms later returns `Ann` (old) → `NameChanged` event → projector updates the read model.

> **Interactive animation:** `cqrs` — rendered by the page script in the HTML version.

```python
# CQRS projection: fold domain events into a denormalized read model.
read_model = {}
for ev in [("OrderPlaced", "o1", 40), ("ItemAdded", "o1", 15), ("OrderCancelled", "o1", 0)]:
    kind, oid, amt = ev
    if kind == "OrderPlaced":
        read_model[oid] = {"total": amt, "status": "open"}
    elif kind == "ItemAdded":
        read_model[oid]["total"] += amt
    elif kind == "OrderCancelled":
        read_model[oid]["status"] = "cancelled"

print("read model:", read_model)   # read model: {'o1': {'total': 55, 'status': 'cancelled'}}
```

```javascript
// CQRS projection: fold domain events into a denormalized read model.
const handlers = {
  OrderPlaced: (view, amount) => ({ total: amount, status: "open" }),
  ItemAdded: (view, amount) => ({ ...view, total: view.total + amount }),
  OrderCancelled: (view) => ({ ...view, status: "cancelled" }),
};

const readModel = new Map();
for (const [type, id, amount] of [["OrderPlaced", "o1", 40], ["ItemAdded", "o1", 15], ["OrderCancelled", "o1"]]) {
  readModel.set(id, handlers[type](readModel.get(id), amount));
}
console.log(readModel.get("o1"));   // { total: 55, status: 'cancelled' }
```

<a id="33-2-event-envelope"></a>

#### The envelope around every event

The payload changes from event to event, but every consumer needs the same few facts around it: which event is this, who sent it, when did it happen? **CloudEvents**, a CNCF standard, gives these fields fixed names, so gateways, brokers and libraries can read them without knowing your payload:

```json
{
  "specversion": "1.0",
  "id": "01JZX3W9P6",
  "source": "/services/orders",
  "type": "com.example.order.placed.v2",
  "subject": "ord-7",
  "time": "2026-12-28T09:30:00Z",
  "datacontenttype": "application/json",
  "data": { "orderId": "ord-7", "version": 1, "totalMinor": 4900, "currency": "GBP" }
}
```

1. **`source` + `id`** is unique, so it is the deduplication key.
2. **`type`** names a fact in the past tense and carries the major version. A breaking change is a new type, published next to the old one for a while.
3. **`time`** is when the fact happened, not when it was sent. A replayed event keeps its old time.
4. **`version` inside `data`** is the version of the *order*. It lets a consumer ignore events that arrive late.

<a id="33-3-event-sourcing-in-ten-lines"></a>

#### Event sourcing in a few lines

With event sourcing, the list of events *is* the database. You change an order by adding an event, and you read it by folding its events. The one rule that keeps it correct is the **expected version**: two writers that both read version 2 cannot both add event number 3:

> **Diagram:** `expected-version-append` — Expected version: only one writer can add event 3. writer A expects v2 → appends v3 (5) → writer B expects v2 → conflict, found v3; state is the fold `40 + 15 + 5 = 60`.

```javascript
const streams = new Map();                       // order id -> list of events

function append(id, expectedVersion, event) {
  const events = streams.get(id) ?? [];
  if (events.length !== expectedVersion) return `conflict: expected v${expectedVersion}, found v${events.length}`;
  streams.set(id, [...events, event]);
  return `v${events.length + 1}`;
}
const total = (id, untilVersion = Infinity) =>
  streams.get(id).slice(0, untilVersion).reduce((sum, e) => sum + e.amount, 0);

append("o1", 0, { type: "Placed", amount: 40 });
append("o1", 1, { type: "ItemAdded", amount: 15 });
console.log(append("o1", 2, { type: "ItemAdded", amount: 5 }));   // v3
console.log(append("o1", 2, { type: "ItemAdded", amount: 9 }));   // conflict: expected v2, found v3
console.log("now:", total("o1"), "at v2:", total("o1", 2));       // now: 60 at v2: 55
```

Long streams get a **snapshot** every few hundred events, so that a read starts there and folds only the rest. Snapshots are a cache: you can delete them at any time.

- **Strength — read and write workloads scale and evolve independently** — Heavy reporting queries never lock checkout tables, and you can rebuild a broken search index from the event log.
- **Weakness — projection lag breaks "read-your-own-writes"** — A user updates their profile, refreshes the page 100 ms later, and sees the old name because the read model hasn't caught up yet.

> **Warning**
>
> **Solve read-your-own-writes explicitly when using CQRS.** Return the new entity version/state directly in the `POST`/`PATCH` response (and update client UI state optimistically), or pass a monotonic `min_version` token so the read endpoint waits briefly or falls back to the primary if the projection lags behind.

### Questions

1. When should you NOT use Event Sourcing?

#### 1. Reserve It for History Domains **Overkill for simple CRUD**

Do not use Event Sourcing for standard CRUD apps where only current state matters, where schemas churn weekly, or where GDPR "right to erasure" requires deleting user PII cleanly (erasing fields inside an immutable append-only log requires crypto-shredding per-user encryption keys). Reserve Event Sourcing for domains where history *is* the product — financial ledgers, medical/compliance audit trails, and collaborative document state.

2. Repair a wrong search read model without taking search offline

Your search read model has a bug: it stored prices without tax for three weeks. The events are correct and still in the log. How do you repair the index without taking search offline?

#### 1. Rebuild Beside and Replay **Version 1 keeps serving**

Do not repair rows one by one. A read model can be thrown away, so build a **second one next to it**:

1. **Fix the projection code** and give it a new name, `orders-search-v2`, a new index, and a new consumer group that starts at the beginning of the log.
2. **Replay** while version 1 keeps answering all searches. Throttle the replay, because it reads old data from disk and writes at full speed into the same search cluster.
3. **Wait until it has caught up**: the lag of the new consumer group is near zero.
4. **Compare**: the number of documents, a sample of a few thousand orders, and the queries of the last day against both indexes.
5. **Switch the alias** from v1 to v2 in one step. Keep v1 for a few days as the way back, then delete it.

Two things to check before you start. Is the whole history really in the log? With 7 days of retention you must first load a snapshot from the write database and then follow the events from that point. And does the projection cause side effects? A replay that sends three weeks of mails again is worse than the bug ([topic 30](#30-delivery-ordering-replay)).

> **Interactive animation:** `q-33-rebuild-read-model`

<a id="34-sagas-2pc-durable-execution"></a>

## 34. Sagas, Two-Phase Commit & Durable Execution

### Theory

- **2PC** `blocks on crash` <!-- bad -->
- **Saga** `compensating steps` <!-- good -->
- **Durable Execution** `replay from log` <!-- great -->

In [topic 12](#12-sagas) you built a Saga with compensating transactions. Now compare it against the two bookends of distributed workflow coordination: **Two-Phase Commit (2PC)** on the strict-consistency end, and **Durable Execution** (Temporal, Restate, DBOS, Azure Durable Functions, AWS Lambda durable functions) on the modern production-ergonomics end.

#### When to Use It & How to Approach Problems with It

1. **Several services or outside APIs in one flow?** Use a saga, see [topic 12](#12-sagas). Two-phase commit holds locks while the coordinator is down.
2. **Writing your own state tables, timers and recovery loops?** A durable execution engine may do that work for you.
3. **Inside workflow code:** take time, random ids and network results from the engine or an activity, so a replay gives the same path.
4. **Changing a workflow with runs still waiting?** Guard the new step with a patch marker, or replay will not match the history.

<a id="34-1-two-phase-commit"></a>

#### Why Two-Phase Commit (2PC) rarely survives microservices

2PC splits a commit into **Phase 1 (Prepare)** — every participant acquires locks, writes to its WAL, and votes YES/NO — and **Phase 2 (Commit/Abort)**. It guarantees atomicity, *until the coordinator crashes right after participants vote YES*: every participant must hold row locks indefinitely waiting for the coordinator's decision (a blocking protocol). Across heterogeneous microservices and third-party APIs (Stripe does not support XA 2PC), 2PC is unworkable.

> **Diagram:** `two-phase-commit-blocked` — 2PC: a dead coordinator leaves rows locked. prepare → both vote YES → coordinator crashes before phase 2 → both databases keep their row locks and wait.

> **Interactive animation:** `two-phase-commit` — rendered by the page script in the HTML version.

<a id="34-2-durable-execution"></a>

#### Durable Execution: Sagas without hand-rolled state machines

Hand-rolling a Saga orchestrator requires building your own database state tables, retry timers, crash recovery loops, and dead-letter sweeps. **Durable Execution** engines (like Temporal or Restate) turn ordinary sequential code into a crash-proof distributed workflow: every side effect (**activity**) is recorded in an append-only history log. If the worker crashes mid-workflow, another worker replays the function from line 1, feeding cached results back for already-completed activities and resuming live execution at the exact next step!

> **Diagram:** `durable-replay-history` — Replay skips the steps already in the history. worker 1 runs `reserve` and `charge`, saves `res-9` and `chg-4`, crashes at `ship` → worker 2 reads both results from the history → runs only `ship`.

> **Interactive animation:** `durable-execution` — rendered by the page script in the HTML version.

```python
# Durable execution replay: completed activities return cached results; only unfinished steps run.
history = {"reserve": "res-9", "charge": "chg-4"}
executed = []

def run_activity(name):
    if name in history:
        return history[name]
    executed.append(name)
    history[name] = f"{name}-live"
    return history[name]

print("results:", run_activity("reserve"), run_activity("charge"), run_activity("ship"))
# results: res-9 chg-4 ship-live
print("actually executed on replay:", executed)
# actually executed on replay: ['ship']
```

```javascript
// Durable execution replay: completed activities return cached results; only unfinished steps run.
const history = new Map([["reserve", "res-9"], ["charge", "chg-4"]]);
const executed = [];

async function activity(name, run) {
  if (history.has(name)) return history.get(name);      // replay: no side effect
  executed.push(name);
  const result = await run();
  history.set(name, result);                            // saved before the workflow continues
  return result;
}

async function orderWorkflow() {
  const reservation = await activity("reserve", async () => "res-live");
  const charge = await activity("charge", async () => "chg-live");
  const shipment = await activity("ship", async () => "ship-live");
  return [reservation, charge, shipment];
}

console.log("results:", await orderWorkflow());   // results: [ 'res-9', 'chg-4', 'ship-live' ]
console.log("actually executed:", executed);      // actually executed: [ 'ship' ]
```

<a id="34-3-choosing-a-coordinator"></a>

#### Choosing between them

1. **One database is enough** → a normal transaction. Moving two tables back into one service is often the best distributed transaction.
2. **Two resources that both support prepare/commit, in one system you operate** (for example two databases, or a database and a JMS queue) → 2PC is possible. Accept the blocking.
3. **Two or three steps, clear undo** → a saga with an orchestrator table, or choreography.
4. **A reservation makes sense for the business** (seats, hotel rooms, card authorizations) → **Try-Confirm-Cancel (TCC)**: *try* reserves with an expiry date, *confirm* makes it final, *cancel* releases it. The expiry date is the safety net when the coordinator disappears.
5. **Many steps, long waits, human approval, timers** → durable execution. The engine stores the state for you. AWS Lambda durable functions (since December 2025) bring the same replay idea to serverless functions, with executions of up to one year.

- **Strength — turns multi-day sagas into readable, testable code** — Sleep for 30 days on one line, wait for an external signal such as a webhook, retry activities with backoff, and run compensations in an ordinary `try/except` block.
- **Weakness — determinism rules and versioning** — Workflow code outside activities must be strictly deterministic (no raw `datetime.now()`, `random()`, or direct HTTP calls) so replay follows the exact same control-flow path. Changing workflow logic while 10,000 workflows are mid-flight requires explicit patching/versioning.

> **Warning**
>
> **Activities in durable execution are still at-least-once.** If an activity finishes charging a card and the worker dies before reporting completion to the workflow engine, the engine will retry the activity — so every activity still needs an **idempotency key** (e.g. `workflow_id + activity_id`).

### Questions

1. Why must durable workflow code avoid `time.time()` and `uuid4()`?

Why must durable workflow code avoid calling `time.time()` or `uuid.uuid4()` directly outside of an activity?

#### 1. Keep Replay Deterministic **History must match**

Because recovery works by **replaying** the workflow function from the beginning against its recorded event history. If a branch depends on `time.time()` or generates a fresh `uuid4()` during replay, the replayed execution can take a different branch or issue a different command than what is in the history log, causing a non-determinism error. Durable engines provide deterministic replacements (in Temporal's Python SDK, `workflow.now()` and `workflow.uuid4()`) that return the same value on every replay.

2. Why do waiting workflows fail after you add a new activity?

10,000 order workflows are waiting for "delivery confirmed". You deploy a new version that calls a new activity `fraudCheck` between `reserve` and `charge`. Many of the waiting workflows now stop with a "non-determinism" error. Why, and how do you change workflow code safely?

#### 1. Guard Changes With Patch Markers **Replay meets old history**

When a waiting workflow continues, the engine replays its code from the first line and compares each step with the recorded history. The history says "step 2 was `charge`", the new code asks for `fraudCheck` as step 2:

```javascript
const recorded = ["reserve", "charge"];                  // what the old code did

function replay(steps) {
  for (const [i, step] of steps.entries()) {
    if (i < recorded.length && recorded[i] !== step) {
      return `non-determinism: history has "${recorded[i]}", code asks for "${step}"`;
    }
  }
  return "replay ok";
}

console.log(replay(["reserve", "charge", "ship"]));                 // replay ok
console.log(replay(["reserve", "fraudCheck", "charge", "ship"]));
// non-determinism: history has "charge", code asks for "fraudCheck"
```

1. **Patch markers** — The code asks the engine "did this workflow start before the change?" and takes the old path for old workflows (`patched("add-fraud-check")` in Temporal). Remove the old path when no old workflow is left.
2. **Worker versioning** — Keep the old workers running for old workflows and route only *new* workflows to the new workers. Cleaner, if workflows end within days.
3. **Free changes** — Everything *inside* an activity may change at any time, because activities are not replayed. So keep workflow code small and boring.
4. **Test it** — Save the histories of some real workflows and replay them against the new code in CI. That finds the error before the deploy.

> **Interactive animation:** `q-34-patch-marker`

<a id="35-composition-and-caching"></a>

## 35. Service Composition & Distributed Caching

### Theory

- **Scatter-Gather** `parallel fan-out` <!-- good -->
- **Claim Check** `pointer in queue` <!-- great -->
- **Singleflight** `coalesce misses` <!-- great -->
- **Jittered TTL** `no sync expiry` <!-- great -->

When one business action must assemble data from multiple services or move large payloads, three composition patterns and two caching guardrails keep latency and bandwidth under control.

> **Interactive animation:** `scatter-gather` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Data from several sources for one answer?** Call them in parallel under one deadline and decide what a partial answer looks like.
2. **Payload too big for the broker?** Store the file and send a claim check with its address and hash.
3. **A hot key expires and the database spikes?** Let one request refresh it and add random jitter to the TTL.
4. **Old values stay in the cache?** A slow read can write after the delete. Version the cache writes so older data loses.

<a id="35-1-composition-patterns"></a>

#### Scatter-Gather, Aggregator, and Claim Check

1. **Scatter-Gather / Aggregator** — Fan out parallel requests (e.g. querying 5 airline pricing services), set a strict overall deadline, and return partial results from whichever responders finish in time.
2. **Claim Check** — Brokers are built for small messages. Kafka refuses a record batch above about 1 MB by default, SQS stops at 1 MiB (it was 256 KiB until August 2025), and RabbitMQ 4 at 16 MiB by default. Raising a limit only moves the pain into replication, memory and slow consumers. Upload the large file to S3/GCS and put only the small **claim check** (`{ "s3_uri": "s3://bucket/inv-42.pdf", "sha256": "..." }`) onto the queue.

> **Diagram:** `claim-check-pointer` — Claim check: store the file, send a pointer. producer uploads `inv-42.pdf` (30 MB) to object storage → sends `{ s3_uri, sha256 }` to the queue → consumer reads the claim → downloads the file.

<a id="35-2-cache-stampede"></a>

#### Stopping cache stampedes (Thundering Herd)

When a hot cached key expires (or a service restarts with a cold cache), 500 concurrent requests miss the cache at the exact same millisecond and all 500 slam the database simultaneously:

> **Interactive animation:** `cache-stampede` — rendered by the page script in the HTML version.

Defeat stampedes with three layers:
1. **Request coalescing (Singleflight)** — If a fetch for key `K` is already in flight on this node, attach all concurrent callers for `K` to the same promise/future so only *one* DB query runs:

```python
import asyncio

# Singleflight: concurrent misses for one key share a single database fetch.
in_flight, db_hits = {}, 0

async def load_from_db(key):
    global db_hits
    db_hits += 1
    await asyncio.sleep(0.02)
    return f"val:{key}"

async def get(key):
    if key not in in_flight:
        task = asyncio.create_task(load_from_db(key))
        in_flight[key] = task
        task.add_done_callback(lambda _: in_flight.pop(key))   # forget it, or a failure sticks forever
    return await in_flight[key]

async def main():
    results = await asyncio.gather(*(get("hot-sku") for _ in range(500)))
    print(len(results), "callers,", db_hits, "query, still in flight:", len(in_flight))

asyncio.run(main())   # 500 callers, 1 query, still in flight: 0
```

```javascript
// Singleflight: concurrent misses for one key share a single database fetch.
const inFlight = new Map();
let dbHits = 0;

async function loadFromDb(key) {
  dbHits += 1;
  await new Promise((done) => setTimeout(done, 20));
  return `val:${key}`;
}

function get(key) {
  if (!inFlight.has(key)) {
    const promise = loadFromDb(key).finally(() => inFlight.delete(key));   // forget it, or a failure sticks forever
    inFlight.set(key, promise);
  }
  return inFlight.get(key);
}

const results = await Promise.all(Array.from({ length: 500 }, () => get("hot-sku")));
console.log(results.length, "callers,", dbHits, "query, still in flight:", inFlight.size);
// 500 callers, 1 query, still in flight: 0
```

2. **TTL jitter** — Set TTL to `300s + random(0, 60s)` so keys seeded at boot do not all expire at the exact same second.
3. **Stale-while-revalidate** — Serve the slightly expired value immediately while refreshing asynchronously in the background.

<a id="35-3-stale-set-race"></a>

#### The race that leaves old data in the cache

Cache-aside ("read the cache, on a miss read the database and fill the cache; on a write, update the database and delete the key") has one small hole:

```text
time   reader                               writer
1      cache miss
2      reads price 10 from the database
3                                           UPDATE price = 12, COMMIT
4                                           deletes the cache key
5      writes price 10 into the cache       <- old value, and nobody will delete it again
```

The window is tiny, but at 10,000 requests per second it will be hit. Defences, from cheap to strong:

1. **Always set a TTL**, even if you delete on every write. It limits how long the mistake can live.
2. **Store the row version with the value** and refuse to overwrite a newer version with an older one (a short Lua script in Redis).
3. **Invalidate from the log** — a CDC consumer deletes the key again shortly after the commit, so the late write is removed too.

- **Strength — singleflight + stale-while-revalidate turns cache misses from outages into zero-latency blips** — Protects databases during viral traffic spikes.
- **Weakness — caching negative results (`404`) carelessly** — Caching "not found" stops cache-penetration attacks, but keep negative TTLs short (15–30 s) so newly created records appear promptly.

> **Warning**
>
> **Never store large binary blobs inside Kafka or Redis Pub/Sub messages.** Use the Claim Check pattern (object storage + signed pointer) to keep broker latency low and replication fast.

### Questions

1. Your homepage cache expiry pegs Postgres at midnight. Give two fixes

Every day at 00:00 UTC your homepage cache expires and your Postgres CPU pegs at 100% for 90 seconds. Give two immediate fixes.

#### 1. Jitter and Request Coalescing **One refresh per key**

First, add **random TTL jitter** (e.g. `±15%`) so keys expire gradually instead of simultaneously. Second, add **singleflight coalescing** (or probabilistic early expiration / stale-while-revalidate) so only one worker refreshes an expired key while concurrent readers either share that single in-flight fetch or receive the stale value during the 20 ms refresh.

2. A product page shows an old price on busy days. Find the bug

A product page shows the old price for up to an hour after a price change, but only for a few products and only on busy days. The code deletes the cache key after every update. Find the bug.

#### 1. Version the Cache Writes **Read races the delete**

Deleting the key is not enough when a reader is in the middle of a miss. The reader loaded the old price *before* the update and stores it *after* the delete, as in the race above. "Only on busy days" fits: the more reads per second, the more often one of them is in that window. "Up to an hour" is the TTL.

How to prove it: log the row version on every cache write. You will find a write with version 17 after a delete for version 18.

1. **Now**: lower the TTL for prices to 60 seconds. The bug lives 60 times shorter.
2. **Properly**: write to the cache only if the version is newer than the cached one, and keep a small "deleted at version 18" marker for some seconds instead of deleting the key.
3. **Where it matters most**: do not trust the cache at checkout. Read the price from the database in the transaction that creates the order, and show the customer if it has changed.

> **Interactive animation:** `q-35-stale-price`

<a id="unit-9"></a>

## Unit 9 — Real-Time & Client Protocols at Scale

Production details of long polling cursors, SSE resumption without gaps, WebSocket pub/sub backplanes and graceful draining, and industrial-strength webhook delivery engines.

<a id="36-polling-and-long-polling"></a>

## 36. Polling, Long Polling & Cursor Design

### Theory

- **Conditional GET** `ETag → 304` <!-- great -->
- **Cursor** `monotonic ID` <!-- great -->
- **Long poll hold** `25–45 s (< LB)` <!-- good -->

In [topic 13](#13-polling-sse-websockets) you saw why polling is a bad default for high-frequency feeds, yet polling and long polling remain indispensable fallbacks for restrictive corporate proxies, low-frequency sync, and mobile background refresh. Production polling relies on **monotonic cursors** (never wall-clock timestamps, which miss events during clock skew or same-millisecond bursts) and **ETag / `If-None-Match`** so unchanged polls return `304 Not Modified` with zero JSON serialization cost.

> **Interactive animation:** `long-poll-cursor` — rendered by the page script in the HTML version.

```python
# Cursor-based polling with ETag short-circuiting to 304 Not Modified.
events = [{"id": 101, "msg": "created"}, {"id": 102, "msg": "paid"}, {"id": 103, "msg": "shipped"}]

def poll_since(cursor, etag, client_etag=None):
    items = [e for e in events if e["id"] > cursor]
    if not items and client_etag == etag:
        return (304, None, cursor)
    next_cursor = items[-1]["id"] if items else cursor
    return (200, items, next_cursor)

print(poll_since(101, "v103"))                      # (200, [{'id': 102, 'msg': 'paid'}, {'id': 103, 'msg': 'shipped'}], 103)
print(poll_since(103, "v103", client_etag="v103"))  # (304, None, 103)
```

```javascript
// Cursor-based polling with ETag short-circuiting to 304 Not Modified.
const events = [{ id: 101, msg: "created" }, { id: 102, msg: "paid" }, { id: 103, msg: "shipped" }];

function pollSince(cursor, etag, clientEtag) {
  const items = events.filter((e) => e.id > cursor);
  if (items.length === 0 && clientEtag === etag) return [304, null, cursor];
  return [200, items.map((e) => e.msg), items.at(-1)?.id ?? cursor];
}

console.log(pollSince(101, "v103"));           // [ 200, [ 'paid', 'shipped' ], 103 ]
console.log(pollSince(103, "v103", "v103"));   // [ 304, null, 103 ]
```

#### When to Use It & How to Approach Problems with It

1. **Proxies block streaming or updates are rare?** Poll with `ETag` and `If-None-Match`, so an unchanged answer is a cheap `304`.
2. **Fetching only what is new?** Use a cursor, not the client's clock or a `created_at` timestamp.
3. **Rows go missing now and then?** Suspect a late commit behind an id cursor. Read with an overlap and ignore ids you have seen.
4. **Using long polling?** Hold the request for less time than the load balancer allows, and let the server steer the pace.

<a id="36-1-ids-are-not-commit-order"></a>

#### Why an auto-increment id can also skip rows

A cursor on an auto-increment id looks perfect: unique, growing, no clock. But the database gives out the id when the row is *inserted*, and the row becomes visible when its transaction *commits*. The two orders can differ:

> **Diagram:** `sequence-gap` — The Cursor Jumps Over Row 7. Transaction A takes id 7 and stays open. Transaction B takes id 8 and commits. The poller reads 8 and stores cursor = 8. Then A commits row 7. "WHERE id > 8" never returns it.

> **Interactive animation:** `cursor-gap` — rendered by the page script in the HTML version.

Three ways to close the gap:

1. **Read from a log that is in commit order**: a Kafka topic fed by an outbox or CDC ([topic 32](#32-outbox-and-cdc-internals)). The best choice if you already have one.
2. **Read only what can no longer change.** PostgreSQL can tell you the oldest transaction that is still open. Store the transaction id with each row and stop before that point:

```sql
CREATE TABLE events (
  id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  xid     xid8   NOT NULL DEFAULT pg_current_xact_id(),
  payload jsonb  NOT NULL
);

SELECT id, xid, payload
FROM events
WHERE (xid, id) > ($1::xid8, $2)                         -- the cursor has two parts
  AND xid < pg_snapshot_xmin(pg_current_snapshot())      -- every older transaction has ended
ORDER BY xid, id
LIMIT 100;
```

3. **Read again with an overlap.** Ask for `id > cursor - 1000` each time and let the client ignore ids it has seen. Simple, and good enough when transactions are short and a daily full comparison catches the rest.

- **Strength — server-controlled pacing via `Retry-After` or `poll_after_ms`** — During a traffic spike, you can instantly cut polling load by 4× without shipping a client update.
- **Weakness — long polling still pays HTTP header overhead on every wakeup** — If events fire multiple times per second, long polling degrades into rapid HTTP request loops; switch to SSE or WebSockets.

> **Warning**
>
> **Set long-poll server hold time strictly shorter than the load balancer idle timeout.** If your ALB idle timeout is 60 seconds, hold long polls for at most 25–45 seconds and return an empty `200`/`204` with the current cursor so the client cleanly re-polls instead of hitting a `504 Gateway Timeout`.

### Questions

1. Why do timestamp cursors silently drop events?

Why do timestamp cursors (`?since=2026-05-01T12:00:00Z`) silently drop events in distributed systems?

#### 1. Commit-Ordered Cursor **Late commits get skipped**

Two events can commit within the same millisecond, or an older transaction with an earlier timestamp can commit *after* a newer transaction has already been read by the poller. Use a number that is assigned in *commit order* instead: a Kafka offset, or the log position of a CDC event. A plain `BIGSERIAL` id fixes the "same millisecond" problem but not the second one, because the id is handed out before the commit (see "Why an auto-increment id can also skip rows").

2. A partner's sync by id misses an order now and then. Why?

A partner syncs your orders with `GET /orders?after_id=<last id>`, once per second. About once a week one order is missing on their side. It is in your database, and it has a normal id. The partner's code is correct. Where do you look?

#### 1. Look for Late Commits **Id order is not commit order**

Look for a transaction that was open for longer than one second. Its order got id 5001, but another order, 5002, was committed first. The partner read 5002, stored the cursor 5002, and row 5001 appeared a moment later, *behind* the cursor.

Proof: compare `created_at` of the missing order with the partner's polling log. You will see a poll between the insert and the commit that returned a higher id.

1. **Fix the endpoint, not the partner.** Return only rows below the "nothing older is still open" line (the query above), and make the cursor an opaque string, so that it can contain two numbers.
2. **Find the slow transaction.** Often it calls another service while the transaction is open, which is a problem of its own.
3. **Repair the past**: offer `GET /orders?updated_since=...` for a daily comparison. Every sync that matters needs a second, slower path that finds what the fast path missed.

> **Interactive animation:** `q-36-late-commit`

<a id="37-sse-internals"></a>

## 37. Server-Sent Events (SSE) Internals & Resumption

### Theory

- **Subscribe first** `zero gap race` <!-- great -->
- **HTTP/1.1 limit** `6 conns / origin` <!-- bad -->
- **HTTP/2** `100+ streams` <!-- great -->
- **Reconnect** `jittered retry:` <!-- great -->

In [topic 13](#13-polling-sse-websockets) you saw `Last-Event-ID` resumption. The subtle production bug is the **replay-to-live race**: if you replay missed events from the backlog *first* and subscribe to the live pub/sub channel *second*, any event published during the 5 ms replay window vanishes into the gap! Always **subscribe first** (buffering incoming live events), replay the backlog, then flush buffered live events while deduplicating `ev.seq <= last_sent_seq`.

> **Diagram:** `replay-live-race` — Subscribe First, Then Replay. Wrong order: read the backlog up to 42, event 43 is published, subscribe → 43 is lost. Right order: subscribe and buffer, read the backlog, 43 arrives in the buffer, flush it → nothing lost.

```javascript
// One reconnecting client: event 43 is published while the server reads the backlog.
async function openStream(lastId, { subscribeFirst }) {
  const log = [41, 42], sent = [], buffer = [];
  let live = false;
  const publish = (id) => { log.push(id); if (live) buffer.push(id); };
  const readBacklog = async () => {
    const rows = log.filter((id) => id > lastId);
    publish(43);                                    // happens while the query result is on its way
    return rows;
  };

  if (subscribeFirst) live = true;
  sent.push(...(await readBacklog()));
  live = true;                                      // too late in the wrong variant
  for (const id of buffer) if (id > (sent.at(-1) ?? lastId)) sent.push(id);     // skip duplicates
  publish(44);
  sent.push(buffer.at(-1));
  return sent;
}

console.log("replay, then subscribe:", await openStream(40, { subscribeFirst: false }));   // replay, then subscribe: [ 41, 42, 44 ]
console.log("subscribe, then replay:", await openStream(40, { subscribeFirst: true }));    // subscribe, then replay: [ 41, 42, 43, 44 ]
```

> **Interactive animation:** `sse-replay-race` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Replaying missed events?** Subscribe to the live feed first, then replay, then drop duplicates by sequence number.
2. **Tabs freeze the app?** HTTP/1.1 allows 6 connections per origin. Serve SSE over HTTP/2 or share one stream.
3. **Clients never come back after a deploy?** A `502` or `503` can close `EventSource` for good, so create a new one yourself.
4. **Before production:** send heartbeats and a jittered `retry:` value, so proxies keep idle streams and reconnects spread out.

<a id="37-1-sse-production-gotchas"></a>

#### Four production SSE pitfalls

1. **HTTP/1.1 6-connection browser limit** — Browsers allow only 6 concurrent HTTP/1.1 connections per origin. Open 6 tabs with SSE and every normal `fetch()` in tab 7 freezes! Serving SSE over **HTTP/2** multiplexes 100+ streams over a single TCP connection and eliminates this limit.
2. **Deploy reconnect storms** — When you roll a deployment, 50,000 open SSE connections close simultaneously and browsers reconnect after the exact same `retry:` interval. Send a **jittered `retry:`** value per connection so reconnects spread across several seconds:

```python
import random

# Send a jittered SSE retry directive (e.g. "retry: 3663\n\n") to prevent deploy storms.
rng = random.Random(7)
retry_ms = 3000 + rng.randint(0, 2000)
print("jittered retry ms:", retry_ms)   # jittered retry ms: 3663
```

```javascript
// Send a jittered SSE retry directive (e.g. "retry: 3640\n\n") to prevent deploy storms.
// Use Math.random() in production; a fixed value keeps this output repeatable.
const retryDirective = (rand = Math.random) => `retry: ${3000 + Math.floor(rand() * 2000)}\n\n`;
console.log(JSON.stringify(retryDirective(() => 0.32)));   // "retry: 3640\n\n"
```

3. **Auth headers on native `EventSource`** — Browser `EventSource` cannot attach custom `Authorization: Bearer ...` headers. Either use `HttpOnly; SameSite=Lax` cookies, exchange the bearer token for a short-lived single-use stream ticket (`POST /stream-ticket`), or consume SSE via `fetch()` + `ReadableStream`.
4. **Heartbeats** — Emit `: keepalive\n\n` every 15–30 s so proxies don't reap idle connections and the server detects half-open TCP sockets promptly.

<a id="37-2-when-eventsource-gives-up"></a>

#### When `EventSource` stops for good

"EventSource reconnects automatically" is true only for a *broken connection*. If the server answers the reconnect with a status other than `200`, or with a wrong `Content-Type`, the HTML standard says: fail the connection, and do not try again.

1. During a deploy the load balancer answers `502` for two seconds. A browser that reconnects in this moment closes the stream **permanently**. The page looks alive and never updates again.
2. An expired session that redirects to a login page (`text/html`) has the same effect.
3. On purpose, this is useful: answer `204` to tell a client to stop reconnecting.

So watch for the closed state and open a new stream yourself:

```javascript
function openLiveUpdates(url, onMessage, attempt = 0) {
  const source = new EventSource(url);
  source.onopen = () => { attempt = 0; };
  source.onmessage = (event) => onMessage(JSON.parse(event.data), event.lastEventId);
  source.onerror = () => {
    if (source.readyState !== EventSource.CLOSED) return;      // CONNECTING: the browser retries by itself
    const wait = Math.random() * Math.min(30_000, 1000 * 2 ** attempt);
    setTimeout(() => openLiveUpdates(url, onMessage, attempt + 1), wait);
  };
  return source;
}
```

A new `EventSource` object does not know the old `Last-Event-ID`. Remember the last id yourself and send it as a query parameter, for example `?after=42`.

- **Strength — zero-gap resumption + automatic browser reconnect** — Far simpler to operate than WebSockets for unidirectional feeds and LLM token streaming.
- **Weakness — text-only UTF-8 framing** — Binary frames require Base64 (~33% overhead).

> **Warning**
>
> **Never put a long-lived JWT in the SSE query string (`?token=eyJ...`).** Query strings get logged in plaintext by load balancers, CDNs, browser history, and APM tools. Use cookies, `fetch()` streaming with headers, or a 30-second single-use ticket.

### Questions

1. Why do seven open dashboard tabs freeze the whole web app?

Users complain that opening 7 tabs of your live dashboard freezes the entire web app — even clicking logout hangs. What is happening?

#### 1. Share or Multiplex the Stream **6 connections per origin**

Your site is serving SSE over HTTP/1.1. Browsers enforce a hard cap of 6 concurrent HTTP/1.1 connections per origin; 6 open SSE tabs consume all 6 slots, starving every subsequent `fetch()` call. Fix it by enabling **HTTP/2** (multiplexing streams on one connection) and/or sharing a single SSE stream across tabs using a browser `BroadcastChannel` or `SharedWorker`.

> **Interactive animation:** `q-37-six-connections`

2. Why do some dashboards never reconnect after a deploy?

After every deploy, about 3% of the open dashboards stop updating until the user reloads the page. The server logs show no errors, and the other 97% reconnect as expected. What is different for the 3%?

#### 1. Recreate a Closed EventSource **502 or 503 is final**

They reconnected in the short moment when the load balancer had no healthy server and answered `502` or `503`. For `EventSource`, a response with a wrong status is final: `readyState` becomes `CLOSED` (2) and the browser never tries again. The 97% met either a closed connection (retry) or a healthy server.

1. **In the client**: on `error`, check `readyState`. If it is `CLOSED`, create a new `EventSource` after a random wait (the code above).
2. **In the deploy**: start new servers before the old ones stop, so that the balancer always has a healthy target ([topic 4](#4-discovery-and-load-balancing)).
3. **As a safety net**: the server sends a heartbeat *event* every 15–30 seconds, not only a comment, because comments are invisible to JavaScript. If the page has seen nothing for 60 seconds, it closes the stream and opens a new one. That also finds connections that died silently.

<a id="38-websockets-at-scale"></a>

## 38. WebSockets at Scale

### Theory

- **Handshake** `HTTP 101 Upgrade` <!-- ok -->
- **Backplane** `Redis / NATS pubsub` <!-- great -->
- **Liveness** `app ping / pong` <!-- great -->
- **Drain** `staggered close` <!-- good -->

Once a WebSocket completes its `101 Switching Protocols` handshake, HTTP disappears: you now own a two-way pipe that carries messages and nothing else. Scaling WebSockets beyond a single server introduces two hard problems: **routing messages across nodes** and **draining stateful connections during deploys**.

> **Diagram:** `websocket-room-fanout` — A backplane takes one room message to the right nodes. node-1 publishes → backplane copies to node-1 and node-2 → u1 and u3 receive `hello`; node-3 has no room member and gets nothing.

> **Interactive animation:** `websocket-backplane` — rendered by the page script in the HTML version.

```python
# Pub/sub backplane fans a room message out to whichever gateway nodes hold room members.
node_sockets = {"node-1": {"u1", "u2"}, "node-2": {"u3"}}

def broadcast_room(room_members, msg):
    delivered = []
    for node, socks in node_sockets.items():
        targets = sorted(socks & room_members)
        if targets:
            delivered.append((node, targets, msg))
    return delivered

print(broadcast_room({"u1", "u3"}, "hello"))
# [('node-1', ['u1'], 'hello'), ('node-2', ['u3'], 'hello')]
```

```javascript
// Pub/sub backplane fans a room message out to whichever gateway nodes hold room members.
const nodeSockets = { "node-1": ["u1", "u2"], "node-2": ["u3"], "node-3": ["u4"] };

function broadcastRoom(roomMembers, msg) {
  return Object.entries(nodeSockets)
    .map(([node, users]) => ({ node, targets: users.filter((u) => roomMembers.has(u)), msg }))
    .filter(({ targets }) => targets.length > 0);
}

console.log(broadcastRoom(new Set(["u1", "u3"]), "hello"));
// [
//   { node: 'node-1', targets: [ 'u1' ], msg: 'hello' },
//   { node: 'node-2', targets: [ 'u3' ], msg: 'hello' }
// ]
```

#### When to Use It & How to Approach Problems with It

1. **Users in one room sit on different pods?** Publish through a backplane, and let each pod subscribe only to rooms it serves.
2. **A pod's memory keeps climbing?** Limit each socket's send buffer and disconnect slow readers, who catch up after reconnecting.
3. **Do not rely on TCP to find dead sockets.** Send pings and close connections that miss pongs.
4. **Before you open the endpoint:** check the `Origin` header in the handshake and plan a staggered drain for deploys, see [topic 4](#4-discovery-and-load-balancing).

<a id="38-1-ws-production"></a>

#### Production WebSocket checklist

1. **Application-level heartbeats & dead-socket reaping** — TCP keep-alives take hours by default; mobile NATs drop idle sockets in 30–60 s without sending a FIN. Send `ping` frames every 20–30 s and terminate connections that miss 2 consecutive `pong`s.
2. **Per-socket send-buffer bounds** — A slow mobile client that stops reading will cause your server's outbound WebSocket buffer to grow until OOM. Cap each socket's write queue (e.g. 256 KB or 100 messages); if exceeded, disconnect the slow consumer and let it resync via REST/cursor on reconnect.
3. **Graceful rolling drains** — On `SIGTERM`, stop accepting new upgrades, send a `reconnect-soon` frame (or close with `1001 Going Away` or `1012 Service Restart`) to a random 10% of sockets per second over 10 seconds so clients smoothly migrate to new pods without a reconnect stampede.

<a id="38-2-origin-check-and-newer-transports"></a>

#### Origin checks and newer transports

1. **Check the `Origin` header during the handshake.** Browsers do not apply the same-origin policy to WebSockets: any website can open a socket to your server, and cookies that are not protected by `SameSite` go along. This attack is called *cross-site WebSocket hijacking*. Accept only your own origins, or authenticate with a token in the first message instead of a cookie.
2. **WebSocket over HTTP/2** (RFC 8441) carries the socket in one stream of a shared connection. Browsers support it, but many load balancers still need the classic HTTP/1.1 upgrade, so test the whole path. The HTTP/3 variant (RFC 9220) is specified, but hardly used so far.
3. **WebTransport** runs over HTTP/3 and offers several independent streams plus *datagrams* that may be lost. All major browsers support it since March 2026. It fits games, video and positions, where a late packet is worthless. For chat and notifications it adds work and no benefit, and you still need a fallback for networks that block UDP.

- **Strength — minimal framing overhead (2–14 bytes) for high-frequency bidirectional messaging** — Ideal for chat, live cursors, trading order books, and multiplayer state sync.
- **Weakness — every HTTP convenience is gone** — You must build your own message envelopes (`id`, `type`, `seq`), acknowledgements, replay cursors, and periodic re-authentication when a user's session is revoked.

> **Warning**
>
> **WebSockets do NOT automatically revoke access when a user logs out or gets banned.** Auth only ran once during the `101` HTTP upgrade. Push a `session.revoked` event over your backplane (or periodically re-verify tokens) so gateway nodes close revoked sockets immediately.

### Questions

1. Deliver one chat message to 200 users across 50 gateway pods

How do you handle 1 million concurrent WebSockets across 50 gateway pods when a user on Pod 4 sends a chat message to a 200-person channel spread across all 50 pods?

#### 1. Room Subscriptions on a Backplane **One subscription per room**

Keep gateway pods thin and stateless aside from the open sockets. Each pod maintains a local map `room_id → set[socket]` and subscribes on a pub/sub backplane (Redis Pub/Sub, NATS, or Kafka) *once per room* that has at least one local member (not once per socket). When Pod 4 receives a message for `room:99`, it persists the message to the database, publishes it to `room:99` on the backplane, and only pods subscribed to `room:99` fan it out locally to their attached sockets.

2. A gateway pod's memory jumps to 8 GB and it is killed. Why?

A gateway pod holds 20,000 sockets and normally uses 1 GB of memory. Once a day it jumps to 8 GB within a minute and is killed. It happens when a popular channel is very active. What do you suspect, and what does the fix look like?

#### 1. Limit Each Socket's Buffer **Slow consumers pile up**

**Slow consumers.** A phone on a bad network accepts 5 messages per second, the channel produces 200. `socket.send()` never fails, so the rest waits in the pod's memory. If 2% of the sockets are slow, 400 sockets collect 195 messages per second each, about 78,000 messages per second.

Give each socket a limit and decide what happens when it is reached:

```javascript
const LIMIT = 3;                                    // use a limit in bytes in production (ws.bufferedAmount)

class Outbox {
  waiting = []; closed = null;
  send(message) {
    if (this.closed) return "closed";
    if (message.type === "price") {                 // only the newest price matters: replace the old one
      this.waiting = this.waiting.filter((m) => !(m.type === "price" && m.symbol === message.symbol));
    }
    this.waiting.push(message);
    if (this.waiting.length > LIMIT) {              // a chat message must not be lost in silence
      this.waiting = [];
      this.closed = "1013 try again later";         // the client reconnects and resumes from its last seq
    }
    return this.closed ?? "queued";
  }
}

const slow = new Outbox();
for (let i = 1; i <= 100; i++) slow.send({ type: "price", symbol: "ACME", value: i });
console.log(slow.waiting.length, slow.waiting[0].value);                          // 1 100
console.log([1, 2, 3].map((seq) => slow.send({ type: "chat", seq })).join(" | ")); // queued | queued | 1013 try again later
```

1. **State** (prices, positions, "online" lists): keep only the newest value per key.
2. **Events** (chat, orders): never drop in silence. Close the socket; the client reconnects and loads what it missed from the database by sequence number.
3. **Measure** the number of closed slow sockets and the largest buffer per pod. A rising number means that messages are too large or too frequent for phones.

> **Interactive animation:** `q-38-slow-consumer`

<a id="39-webhooks-and-async-reply-prod"></a>

## 39. Webhooks & Async Request-Reply in Production

### Theory

- **Retry span** `hours (exp backoff)` <!-- great -->
- **Isolation** `per-tenant queues` <!-- great -->
- **Idempotency** `unique event_id` <!-- great -->
- **Job expiry** `410 Gone` <!-- good -->

In [topic 14](#14-webhooks-and-async-request-reply) you saw the basics of webhooks and `202 Accepted` async request-reply. Running a webhook delivery system for thousands of external customers exposes a classic multi-tenant hazard: **noisy neighbours**. If Customer A's webhook endpoint hangs for 30 seconds on every call, a shared worker pool fills up with Customer A's timeouts and delays Customer B's healthy deliveries by 20 minutes.

> **Diagram:** `webhook-endpoint-isolation` — One slow customer must not delay the others. shared pool: every worker waits on A, so B is late; a queue per endpoint: A is paused by its circuit breaker, B is delivered on time.

> **Interactive animation:** `webhook-noisy-neighbour` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Receiving a webhook?** Verify, store the raw event, answer `200` fast, and do the slow work afterwards.
2. **The same email goes out twice?** The sender retried. Remember each event id and skip the ones you have handled.
3. **Sending to many customers?** Give each endpoint its own limit, timeout and breaker, so one hanging partner cannot stall the rest.
4. **Choosing retry timing?** Spread attempts over hours, not seconds, and tell the owner before you disable an endpoint.

<a id="39-1-webhook-engine"></a>

#### Building an industrial-strength webhook dispatcher

1. **Per-endpoint circuit breakers & isolated queues** — Enforce strict 5–10 s timeouts per delivery, track per-endpoint health, and pause/backoff failing endpoints into delayed retry queues so one dead partner never starves healthy ones.
2. **Multi-hour retry schedules** — Partners deploy bugs and have maintenance windows; retrying for 3 seconds is useless. Spread retries over hours (e.g. 1 m, 5 m, 30 m, 2 h, 8 h) and auto-disable endpoints after 3–5 consecutive days of failure with an alert email:

```python
# Webhook retry schedule spanning ~10.6 hours: 1 first attempt + 5 retries.
schedule_min = [1, 5, 30, 120, 480]
print("total retry span (hours):", round(sum(schedule_min) / 60, 1))   # total retry span (hours): 10.6
```

```javascript
// Webhook retry schedule spanning ~10.6 hours: 1 first attempt + 5 retries.
const scheduleMin = [1, 5, 30, 120, 480];
const span = scheduleMin.reduce((sum, minutes) => sum + minutes, 0) / 60;
console.log("total retry span (hours):", span.toFixed(1));   // total retry span (hours): 10.6

// Add jitter, so that 10,000 events that failed together do not come back together.
const nextDelay = (attempt, rand = Math.random) => scheduleMin[attempt] * (0.8 + 0.4 * rand());
console.log("third retry after", nextDelay(2, () => 0.5), "min");   // third retry after 30 min
```

3. **Zero-downtime secret rotation** — Support *two* active HMAC signing secrets per endpoint (current + previous) during a 24-hour rotation window so receivers can verify against either secret without dropping events.
4. **Receiver best practices** — Verify the HMAC signature + timestamp, enqueue the raw event into your own internal queue, and return `200 OK` in under 200 ms. Never run slow business logic synchronously inside a webhook receiver, or the sender will time out and retry.

<a id="39-2-thin-and-fat-events"></a>

#### Thin or fat events?

1. **Fat event** — The payload contains the whole object. The receiver can work at once, but the data may be old by the time it arrives, and you send customer data to a URL you do not control.
2. **Thin event** — The payload contains only the type, the event id and the object id. The receiver calls your API for the current state. That solves the order problem (it always sees the newest state) and keeps private data behind your normal access rules. The price is one extra API call per event, so your API must survive the wave after a big batch.
3. **A useful middle way** — Send the ids plus the object's `version`. The receiver fetches only if the version is newer than what it has.

Whatever you choose, sign it in a standard way. The **Standard Webhooks** specification uses three headers, and libraries exist for most languages:

```text
webhook-id: msg_2Lh9
webhook-timestamp: 1800000000
webhook-signature: v1,<base64 HMAC of "id.timestamp.body">   (several signatures, separated by spaces, during a key rotation)
```

- **Strength — decoupled delivery queues + `202` job handles survive arbitrary partner outages** — Customers can also pull missed events via a `GET /events?since=<cursor>` reconciliation API.
- **Weakness — webhook ordering is never guaranteed** — Retries mean `order.shipped` can arrive before `order.paid`. Receivers must either fetch current state or guard transitions with monotonic versions.

> **Warning**
>
> **Never rely on webhooks as your sole source of truth for money.** Always pair webhooks with a periodic reconciliation poll (or allow receivers to query the latest resource state by ID) so missed or expired deliveries are caught automatically.

### Questions

1. Fix slow webhook handling that sends duplicate emails

Your webhook receiver processes Stripe `invoice.paid` events by generating a PDF and emailing the customer before returning `200 OK`. Sometimes the email takes 25 seconds, Stripe times out and retries, and customers get 3 duplicate emails. How do you fix it?

#### 1. Acknowledge First, Process Later **200 OK under 20 ms**

Decouple receipt from processing: (1) Verify Stripe's HMAC signature; (2) Insert `event.id` into a Postgres `processed_webhooks (event_id UNIQUE)` + outbox/job table in one fast transaction (< 20 ms) and immediately return `200 OK` (if `event.id` already exists, return `200 OK` right away); (3) Let a background worker generate the PDF and send the email asynchronously with its own idempotency guard.

2. How long until one hanging endpoint stalls all webhook delivery?

Your webhook sender has 50 workers in one shared pool and a timeout of 30 seconds. One large customer's endpoint starts to hang. You send this customer 10 events per second. How long until nobody receives webhooks any more?

#### 1. Limit Each Endpoint **All customers stall in seconds**

Use Little's Law ([topic 26](#26-retry-budgets-and-shedding)): workers needed = arrival rate × time per delivery.

```text
Healthy endpoint    10/s x 0.2 s =   2 workers
Hanging endpoint    10/s x 30 s  = 300 workers     but the pool has 50
Pool is full after  50 / 10 per second = about 5 seconds
```

Five seconds after one customer has a problem, all customers have it. Retries make it worse: the failed events come back on top of the new ones.

1. **Lower the timeout** to 5 seconds → 50 workers needed. Better, but still the whole pool.
2. **Limit each endpoint** to, for example, 5 deliveries at the same time. The large customer now fills 5 workers, 45 stay free. This is the change that solves the problem.
3. **Pause an endpoint that keeps failing** (circuit breaker) and move its events to a delayed queue. Test it with one event per minute.
4. **Show the customer** a delivery log with the reason and a "send again" button. Most of these incidents are solved on the other side, and people solve them faster when they can see them.

> **Interactive animation:** `q-39-pool-stall`

<a id="unit-10"></a>

## Unit 10 — Coordination, Operations & Reference

How distributed nodes agree without split-brain, why clocks lie, tracing requests across twenty hops, testing with contracts and chaos, plus the complete Cheat Sheet and Playbook.

<a id="40-consensus-quorums-raft"></a>

## 40. Consensus, Quorums & Leader Election

### Theory

- **Quorum** `R + W > N` <!-- great -->
- **Raft terms** `monotonic epochs` <!-- great -->
- **Split-brain** `2 leaders = corruption` <!-- bad -->
- **Fencing token** `blocks zombie writes` <!-- great -->

Every broker, service registry, and database you relied on in earlier units (etcd, ZooKeeper, Kafka KRaft, CockroachDB) must answer one foundational question: *how do `N` unreliable machines agree on a single leader or a single ordered log when the network splits in half?*

#### When to Use It & How to Approach Problems with It

1. **Need one leader or one agreed order?** Use a system built on consensus, such as etcd, rather than your own timeout logic.
2. **How many nodes?** Pick 3 or 5. An even number adds cost without surviving more failures.
3. **Holding a lock or lease for writes?** Send a fencing token and make the storage reject an older one, because a paused process may wake up.
4. **Setting quorum values?** Check `R + W > N` and `W > N/2`, and remember this is weaker than Raft.

<a id="40-1-raft-and-quorums"></a>

#### Raft leader election and quorum math

Raft divides time into monotonically increasing **terms**. A candidate must win votes from a strict majority (`> N/2`, e.g. 2 of 3 or 3 of 5) to become leader. Because any two majorities overlap by at least one node, two leaders can never be elected in the same term — and a minority partition can never commit writes. Similarly, Dynamo-style quorum reads/writes use `R + W > N` (so that every read set overlaps the replicas that took the last successful write) and `W > N/2` (so that two concurrent writes cannot both succeed on separate replicas). The overlap is weaker than what Raft gives you: a write that is still in progress, or that failed halfway, may show up in one read and be missing in the next.

> **Interactive animation:** `raft-election` — rendered by the page script in the HTML version.

> **Interactive animation:** `quorum` — rendered by the page script in the HTML version.

<a id="40-2-fencing-tokens"></a>

#### Fencing tokens: stopping zombie leaders

Suppose Leader A holds a lease, freezes for a 15-second GC pause, and wakes up unaware that Leader B was elected while it slept. If Leader A still sends a write to storage, it corrupts Leader B's data! The fix is a **fencing token** — a monotonically increasing number (like the Raft term or lock epoch) issued with every lease and checked by the *storage layer*:

> **Diagram:** `fencing-token` — The Storage Refuses the Zombie. Worker A gets lease 33 and pauses. The lease ends, worker B gets lease 34 and writes. A wakes up and writes with 33. The storage has already seen 34 and refuses.

> **Interactive animation:** `fencing-token` — rendered by the page script in the HTML version.

```python
# 1. Do the quorums overlap? R + W > N and W > N / 2.
def quorum_safe(n, r, w):
    return (r + w > n) and (w > n / 2)

print("N=3 R=2 W=2:", quorum_safe(3, 2, 2))   # N=3 R=2 W=2: True
print("N=3 R=1 W=2:", quorum_safe(3, 1, 2))   # N=3 R=1 W=2: False
print("N=3 R=1 W=1:", quorum_safe(3, 1, 1))   # N=3 R=1 W=1: False

# 2. Storage layer rejects writes carrying an older fencing token from a zombie leader.
last_token = 33

def write_with_fence(token, data):
    global last_token
    if token < last_token:
        return "REJECTED_STALE_LEADER"
    last_token = token
    return f"WRITTEN(token={token}, data={data})"

print(write_with_fence(34, "new"))      # WRITTEN(token=34, data=new)
print(write_with_fence(33, "zombie"))   # REJECTED_STALE_LEADER
```

```javascript
// 1. Do the quorums overlap? R + W > N and W > N / 2.
const quorumSafe = (n, r, w) => r + w > n && w > n / 2;

console.log("N=3 R=2 W=2:", quorumSafe(3, 2, 2));   // N=3 R=2 W=2: true
console.log("N=3 R=1 W=2:", quorumSafe(3, 1, 2));   // N=3 R=1 W=2: false
console.log("N=3 R=1 W=1:", quorumSafe(3, 1, 1));   // N=3 R=1 W=1: false

// 2. Storage layer rejects writes carrying an older fencing token from a zombie leader.
let lastToken = 33;

function writeWithFence(token, data) {
  if (token < lastToken) return "REJECTED_STALE_LEADER";
  lastToken = token;
  return `WRITTEN(token=${token}, data=${data})`;
}

console.log(writeWithFence(34, "new"));      // WRITTEN(token=34, data=new)
console.log(writeWithFence(33, "zombie"));   // REJECTED_STALE_LEADER
```

<a id="40-3-how-a-write-commits"></a>

#### How a write becomes safe in Raft

```text
client -> leader          SET stock = 7
leader                    appends entry #12 (term 4) to its own log
leader -> 4 followers     "please append #12"
2 followers answer        the entry is on 3 of 5 nodes = majority -> COMMITTED
leader -> client          OK
later                     the other 2 followers catch up
```

1. **One slow follower does not matter.** The leader waits for the fastest majority, not for all.
2. **A committed entry survives any single election**, because the winner needs votes from a majority, and nodes refuse to vote for a candidate whose log is behind theirs.
3. **Reads need care too.** An old leader that does not know it was replaced could answer with old data. So a strict read first confirms the leadership with a majority. etcd does this by default ("linearizable" reads) and offers faster "serializable" reads that may be old.

<a id="40-4-cap-and-pacelc"></a>

#### CAP and PACELC in plain words

1. **CAP** — When the network splits, a node that cannot reach the others has two choices: refuse to answer (**consistency**) or answer with what it has (**availability**). There is no third choice, and there is no "CA" system on a real network.
2. **PACELC** adds the normal day: **E**lse, without a partition, you still choose between **L**atency and **C**onsistency, because asking a majority in other regions takes time.
3. **It is a choice per operation.** The same shop can refuse to sell the last ticket twice (consistency) and show an old review count (availability).

- **Strength — odd cluster sizes (3 or 5) maximize fault tolerance per node** — A 3-node cluster tolerates 1 failure; a 4-node cluster *also* tolerates only 1 failure (quorum = 3) while adding more machines that can fail!
- **Weakness — consensus is slow across wide-area regions** — Every commit requires a majority round trip; cross-continent Raft commits pay 80–150 ms per write.

> **Warning**
>
> **A Redis `SET NX EX` lock without a fencing token is NOT safe for correctness.** If a worker pauses on GC after acquiring the lock, the TTL expires, Worker B acquires the lock, and both workers write to the database simultaneously. Use Redis locks only for *efficiency* (avoiding duplicate work), never for strict mutual exclusion without a storage-enforced fencing token.

### Questions

1. Why do etcd clusters run 3 or 5 nodes, never 2 or 4?

Why do production etcd and ZooKeeper clusters almost always run 3 or 5 nodes — never 2 or 4?

#### 1. Require a Strict Majority **Odd sizes win**

A cluster of `N` nodes needs a strict majority `⌊N/2⌋ + 1` to form a quorum. For `N = 2`, majority is 2 — losing *either* node halts the entire cluster (worse availability than 1 node!). For `N = 4`, majority is 3, which tolerates only 1 failure — identical to `N = 3`, except you pay for 4 machines and have a higher probability of a second node failing. Always deploy odd sizes (`3` for 1 failure, `5` for 2 failures).

2. A 5-node cluster splits across two datacenters. What happens?

A 5-node etcd cluster runs in two datacenters: 3 nodes in A, 2 nodes in B. The link between them breaks. What can clients in A and in B do? Then datacenter A loses power. What now, and how would you place the nodes instead?

```text
Link broken      A has 3 of 5 = majority    elects or keeps a leader, reads and writes work
                 B has 2 of 5 = minority    no leader, writes fail, strict reads fail
A without power  B has 2 of 5               still a minority: the cluster is down
```

#### 1. Follow the Majority Quorum **Minority refuses writes**

1. **B refuses on purpose.** It cannot know whether A is dead or only unreachable. If B accepted writes and A was alive, there would be two different truths (split brain).
2. **Clients in B can still read old values** if they ask for serializable reads. That is enough for service discovery: a list that is 5 minutes old is better than no list.
3. **Two datacenters can never survive the loss of either one** with majority voting, because one of them always holds the majority. Two nodes more in B would only turn the problem around.
4. **Use three places**: 2 + 2 + 1. The third place can be small, because it only has to vote and store the log. Now any one location can fail and 3 or more nodes remain.

> **Interactive animation:** `q-40-split-datacenters`

<a id="41-time-clocks-causality"></a>

## 41. Time, Clocks & Causality

### Theory

- **Wall clock (NTP)** `can jump backwards` <!-- bad -->
- **Monotonic clock** `safe for durations` <!-- great -->
- **Lamport clock** `causal order` <!-- good -->
- **HLC** `wall + logical` <!-- great -->

In a single process, `t2 > t1` tells you Event 2 happened after Event 1. Across two servers, **physical clocks lie**: quartz oscillators drift by 10–50 ppm, and NTP corrects that drift: usually by slowing the clock down a little, sometimes by stepping it *backwards*. Comparing `created_at` timestamps from two different services to decide "which write won" (Last-Write-Wins) silently drops real updates.

#### When to Use It & How to Approach Problems with It

1. **Measuring a timeout or latency?** Use a monotonic clock. The wall clock can jump backwards.
2. **Deciding which write is newer across servers?** Do not trust timestamps. Check a version number, see [topic 21](#21-rest-grpc-graphql-internals).
3. **Must you detect two edits made at the same time?** Use vector clocks. A Lamport clock orders events but cannot tell you they were concurrent.
4. **Want readable times that still respect cause and effect?** A hybrid logical clock gives both.

<a id="41-1-clock-types"></a>

#### Wall clocks vs Monotonic clocks vs Logical clocks

1. **Monotonic clocks (`time.monotonic()` / `process.hrtime.bigint()`)** — Guaranteed never to jump backwards. Always use monotonic clocks for measuring timeouts, latencies, and lease expirations — never `time.time()` or `Date.now()`.
2. **Lamport Clocks** — Each node keeps an integer counter `c`. On local event or send, increment `c += 1` and attach `c` to the message. On receive with `msg_c`, set `c = max(c, msg_c) + 1`. If `A` causally caused `B` (`A → B`), then `L(A) < L(B)` is guaranteed:

> **Diagram:** `lamport-lanes` — A Message Pulls the Slower Clock Forward. A sends at 1, B receives and becomes 2, B replies at 3, A receives and becomes 4. C, which got no message, stays at 1.

```python
# Lamport logical clock: captures causal ordering without synchronized physical clocks.
def lamport_send(local_clock):
    return local_clock + 1

def lamport_recv(local_clock, msg_clock):
    return max(local_clock, msg_clock) + 1

a, b = 0, 0
a = lamport_send(a)      # a sends (1)
b = lamport_recv(b, a)   # b receives (1) -> 2
b = lamport_send(b)      # b replies (3)
a = lamport_recv(a, b)   # a receives (3) -> 4
print("final clocks (a, b):", (a, b))   # final clocks (a, b): (4, 3)
```

```javascript
// Lamport logical clock: captures causal ordering without synchronized physical clocks.
const onSend = (clock) => clock + 1;
const onReceive = (clock, messageClock) => Math.max(clock, messageClock) + 1;

let a = 0, b = 0;
a = onSend(a);          // a sends (1)
b = onReceive(b, a);    // b receives (1) -> 2
b = onSend(b);          // b replies (3)
a = onReceive(a, b);    // a receives (3) -> 4
console.log("final clocks (a, b):", [a, b]);   // final clocks (a, b): [ 4, 3 ]
```

3. **Vector Clocks & Hybrid Logical Clocks (HLC)** — Vector clocks detect *concurrent* conflicting writes (described in Amazon's Dynamo paper, used by Riak) at the cost of one counter per node stored with every value. **Hybrid Logical Clocks** (used by CockroachDB and YugabyteDB) combine physical wall time with a small logical counter, giving human-readable timestamps that still respect cause and effect. Google Spanner takes the other road: TrueTime uses GPS and atomic clocks to know how wrong the clock can be, and waits that long before a commit becomes visible.

<a id="41-2-hybrid-logical-clock"></a>

#### A hybrid logical clock in a few lines

An HLC timestamp has two parts: the highest wall-clock time seen so far, and a counter that breaks ties. It stays close to real time, but it never goes backwards and never orders an effect before its cause:

```javascript
class HLC {
  wall = 0; count = 0;
  constructor(readClock) { this.readClock = readClock; }
  now() { return this.#advance(0, 0); }                      // local event or send
  receive(remote) { return this.#advance(remote.wall, remote.count); }

  #advance(remoteWall, remoteCount) {
    const wall = Math.max(this.wall, remoteWall, this.readClock());
    const counts = [];
    if (wall === this.wall) counts.push(this.count);
    if (wall === remoteWall) counts.push(remoteCount);
    this.count = counts.length ? Math.max(...counts) + 1 : 0;
    this.wall = wall;
    return { wall: this.wall, count: this.count };
  }
}

const fast = new HLC(() => 1050);        // this server's clock is 50 ms ahead
const slow = new HLC(() => 1000);
const order = fast.now();
const reply = slow.receive(order);       // caused by the order, although the wall clock here says 1000
console.log("order:", order);            // order: { wall: 1050, count: 0 }
console.log("reply:", reply);            // reply: { wall: 1050, count: 1 }
```

With plain wall clocks the reply would be stamped 1000, *before* the order it answers. The HLC gives it 1050 plus a counter.

> **Interactive animation:** `hlc-timestamps` — rendered by the page script in the HTML version.

- **Strength — monotonic clocks eliminate negative-latency and instant-expiry bugs** — Essential for every timeout and rate limiter.
- **Weakness — Lamport clocks cannot distinguish concurrent events** — `L(A) < L(B)` does *not* prove `A` caused `B`; only the converse (`A → B ⇒ L(A) < L(B)`) holds.

> **Warning**
>
> **Never use `Date.now()` or `time.time()` to compute a timeout or rate-limiter elapsed window.** If the clock is stepped backwards by 30 seconds, for example after a paused VM resumes or an operator fixes the time, a 5-second timeout silently turns into a 35-second hang.

### Questions

1. What can go wrong with Last-Write-Wins between two replicas?

Two users edit the same document on different regional replicas within 20 ms. Your system uses Last-Write-Wins (LWW) based on each server's `UTC` wall clock. What can go wrong, and what are two better approaches?

#### 1. Version Checks or CRDTs **Newer edits silently lost**

If Replica B's clock is 50 ms behind Replica A's clock, a genuinely *newer* edit on Replica B gets an earlier timestamp and is silently discarded by LWW. Better approaches: (1) Use **optimistic concurrency control** (monotonic entity version `WHERE version = $expected`, returning `409 Conflict` on mismatch); or (2) Use **CRDTs** / version vectors that preserve concurrent edits and merge them deterministically.

2. Which cart versions can be discarded and which conflict?

Three replicas store a shopping cart with a vector clock `[A, B, C]`. You read three versions: `x = [2, 1, 0]`, `y = [2, 2, 0]` and `z = [3, 1, 0]`. Which versions can be thrown away, and which ones are in conflict?

#### 1. Compare Vector Clocks **One discard, one conflict**

Compare the numbers position by position. If every number of one version is at least as large as in the other, it has seen the other and replaces it. If each version is ahead somewhere, nobody has seen the other: a conflict.

```javascript
function compare(p, q) {
  const ahead = p.some((n, i) => n > q[i]);
  const behind = p.some((n, i) => n < q[i]);
  if (ahead && behind) return "concurrent";
  return ahead ? "newer" : behind ? "older" : "equal";
}

const x = [2, 1, 0], y = [2, 2, 0], z = [3, 1, 0];
console.log("y vs x:", compare(y, x));   // y vs x: newer
console.log("z vs x:", compare(z, x));   // z vs x: newer
console.log("y vs z:", compare(y, z));   // y vs z: concurrent
```

`x` can go: both others contain it. `y` and `z` are **concurrent**: B changed `x` in one place, A changed `x` in another. The store keeps both and gives them to the application, which merges them. For a cart, take the union of the items; for a price, ask a person or use a business rule. The merged version gets the clock `[3, 2, 0]` plus one for the replica that writes it.

A Lamport clock could not answer this question. It would put `y` and `z` into *some* order, and one change would silently disappear.

> **Interactive animation:** `q-41-vector-clocks`

<a id="42-observability-tracing"></a>

## 42. Observability: Distributed Tracing, Context Propagation & RED

### Theory

- **W3C traceparent** `standard header` <!-- great -->
- **RED metrics** `Rate, Errors, Duration` <!-- great -->
- **Tail sampling** `keep slow + errors` <!-- great -->

When one user click fans out across 12 services and 3 Kafka topics, grepping logs on individual containers is hopeless. **Distributed tracing** stitches the entire call tree back together by propagating a single `trace-id` and per-hop `span-id` across every HTTP header, gRPC metadata entry, and Kafka message header.

> **Interactive animation:** `trace-propagation` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **A slow request crosses many services?** Follow one trace id. Pass `traceparent` through HTTP, gRPC and message headers.
2. **Reading a trace?** Look at the gaps between spans as well as the long ones. Unmeasured time hides there.
3. **Watching latency?** Do not average p99 values. Add up histograms first, then compute the percentile.
4. **Can't keep every trace?** Sample after the request ends, so errors and slow calls are kept.

<a id="42-1-w3c-traceparent"></a>

#### W3C `traceparent`, OpenTelemetry, and Tail Sampling

Every hop parses the standard W3C header `traceparent: 00-<32-hex-trace-id>-<16-hex-parent-span-id>-<flags>`, generates a fresh child `span-id` for its own work, logs `trace_id` on every structured JSON log line, and forwards the updated header to downstream calls and async queues:

```python
# Parse a W3C traceparent header and mint a child span preserving the same trace_id.
tp = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
ver, trace_id, parent_span, flags = tp.split("-")
child_tp = f"{ver}-{trace_id}-a1b2c3d4e5f60708-{flags}"

# flags is a bit field: bit 1 = sampled, bit 2 = random trace id. Test the bit, not the string "01".
print("same trace?", child_tp.split("-")[1] == trace_id, "sampled?", bool(int(flags, 16) & 1))
# same trace? True sampled? True
```

```javascript
// Parse a W3C traceparent header and mint a child span preserving the same trace_id.
const { randomBytes } = require("node:crypto");
const incoming = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";

function childOf(traceparent, spanId = randomBytes(8).toString("hex")) {
  const [version, traceId, parentId, flags] = traceparent.split("-");
  // flags is a bit field: bit 1 = sampled, bit 2 = random trace id. Test the bit, not the string "01".
  const sampled = (parseInt(flags, 16) & 1) === 1;
  return { traceId, parentId, sampled, header: [version, traceId, spanId, flags].join("-") };
}

const child = childOf(incoming, "a1b2c3d4e5f60708");
console.log(child.header);                    // 00-4bf92f3577b34da6a3ce929d0e0e4736-a1b2c3d4e5f60708-01
console.log(child.sampled, child.parentId);   // true 00f067aa0ba902b7
```

At high QPS, storing 100% of traces is unaffordable. **Head-based sampling** (randomly keeping 1% at the gateway) throws away 99% of your rare errors! **Tail-based sampling** (in an OpenTelemetry Collector) buffers spans for a few seconds and keeps **100% of error traces and slow p99 traces**, while sampling only 1% of healthy fast traces.

Two practical points about tail sampling. All spans of one trace must reach the *same* collector instance, so put a first collector layer in front that distributes by trace id. And the decision waits for the slow spans, so the buffer needs memory: traces per second × seconds to wait × size.

<a id="42-3-tracing-through-queues"></a>

#### Tracing through queues

1. **Copy the context into the message.** The producer writes `traceparent` into the message headers, the consumer reads it. With an outbox, store it in the outbox row, because the relay runs in another process with another trace.
2. **One message, one worker** → the consumer span can be a child of the producer span. The trace then shows the time in the queue as the gap between them.
3. **A batch of 200 messages** has 200 parents, and a span can have only one. Start a new trace for the batch and add a **span link** to each message's context.
4. **Name things as everyone does.** OpenTelemetry's conventions for HTTP attributes are stable (`http.request.method`, `http.response.status_code`). Those for messaging (`messaging.system`, `messaging.destination.name`) are still marked as in development, so expect some names to change.
5. **Baggage** (the `baggage` header) carries your own key-value pairs to all later services, for example a tenant id. It also travels to third parties if you call them, so never put personal data into it, and remove it at the edge.

> **Diagram:** `trace-through-queue` — One trace crosses the queue inside a message header. gateway → orders publishes with `traceparent` in the message header → about 100 ms in the queue → email consumer processes it under the same trace-id.

<a id="42-2-red-and-use"></a>

#### What to alert on: RED for services, USE for infrastructure

1. **RED (for every RPC endpoint & consumer)** — **R**ate (requests/sec), **E**rrors (5xx/DLQ ratio), **D**uration (p50, p95, p99 histograms — never averages!).
2. **USE (for queues, pools, CPUs, sockets)** — **U**tilization (% busy), **S**aturation (queue depth / waiting threads), **E**rrors (dropped packets / pool exhaustion).

- **Strength — structured logs + `trace_id` link metrics to root-cause spans in one click** — Cuts mean time to resolution (MTTR) from hours to minutes.
- **Weakness — high-cardinality metric labels blow up Prometheus** — Never put `user_id`, `order_id`, or `trace_id` as a Prometheus metric label (keep them in traces and logs, not time-series labels).

> **Warning**
>
> **Do not drop `traceparent` at the Kafka/SQS boundary.** If your producer omits `traceparent` from message headers, every trace snaps in half at the broker and you lose visibility into async consumers and outbox relays.

### Questions

1. Why are mean latency and averaged p99 values misleading?

Why are averages (mean latency) misleading for distributed APIs, and why can't you average p99 across 10 servers?

#### 1. Aggregate Histograms, Not Percentiles **Skew hides slow users**

Latency distributions are heavily right-skewed: 99 requests at 10 ms and 1 request at 10,000 ms have a deceptive mean of 110 ms while 1 in 100 users waits 10 seconds. Likewise, averaging per-server p99s is mathematically invalid (you cannot average percentiles); emit **histograms** (HDR/OpenTelemetry buckets) from each instance and aggregate the buckets at query time to compute true fleet-wide p99.

2. A trace blames a slow database query. Is that right?

A trace of a slow checkout looks like this. The database is blamed, because "the query is slow". Is it?

```text
0 ms                                                        900 ms
gateway    [==================================================]
orders       [===============================================]
  pricing      [====]
  inventory           [====]
  shipping                   [====]
  db query                                              [==]
                                   ^------ 400 ms ------^
```

#### 1. Inspect the Gaps Between Spans **400 ms unmeasured**

No. The query takes about 70 ms. The interesting part is the **empty space**: for 400 ms `orders` is running, but no child span exists. A gap means that time passes in something nobody measured.

1. **Suspects for the gap**: waiting for a free database connection (by far the most common), waiting for a lock, a garbage collection pause, CPU limits, or a call from a library without instrumentation.
2. **How to find out**: create a span around `pool.acquire()`, and look at the pool's "waiting" metric. If the gap appears only under load, it is a queue.
3. **The second finding**: `pricing`, `inventory` and `shipping` run one after the other, although none needs the result of the other. In parallel they would take as long as the slowest one and save about 200 ms.

Reading a trace is looking for three shapes: long bars, stairs that could be parallel, and holes.

> **Interactive animation:** `q-42-trace-gap`

<a id="43-testing-contracts-chaos"></a>

## 43. Testing Distributed Communication: Contracts, Chaos & Fault Injection

### Theory

- **Contract tests** `fast CI schema check` <!-- great -->
- **Fault injection** `latency, 503, drops` <!-- great -->
- **Deterministic sim** `reproducible bugs` <!-- great -->

Unit tests mock the network as a clean, instant function call — which hides every single failure mode in this course. Conversely, full end-to-end staging environments with 30 live microservices are slow, flaky, and impossible to isolate. Production teams close the gap with three targeted layers:

#### When to Use It & How to Approach Problems with It

1. **Worried a change breaks a consumer?** Add contract tests to the provider's CI, so you do not need a full staging setup.
2. **Start with the worst case:** do the work, drop the reply, retry, and assert it happened once, see [topic 1](#1-the-third-outcome).
3. **First chaos experiment?** State what should happen, limit it to a small share of traffic, and have an abort switch ready.
4. **Mocks that always answer at once hide failures.** Inject delay, `503`s, resets and duplicates.

<a id="43-1-testing-layers"></a>

#### Contract testing, fault injection, and deterministic simulation

1. **Consumer-Driven Contract Testing (Pact)** — Each consumer writes a small contract asserting the exact fields and types it depends on; the provider verifies all consumer contracts in its own CI pipeline in seconds without spinning up any consumer services. (`buf breaking` is a cheaper cousin: it compares a `.proto` file with its previous version, but it does not know which fields anyone uses.)

```python
# Minimal consumer-driven contract check run in the provider's CI pipeline.
def verify_contract(provider_response, expected_types):
    missing = [k for k in expected_types if k not in provider_response]
    wrong = [k for k, t in expected_types.items() if k in provider_response and not isinstance(provider_response[k], t)]
    return "PASS" if not missing and not wrong else f"FAIL missing={missing} wrong={wrong}"

print(verify_contract({"id": "ord-1", "total_minor": 4900}, {"id": str, "total_minor": int}))
# PASS
print(verify_contract({"id": "ord-1", "total_minor": "49.00"}, {"id": str, "total_minor": int}))
# FAIL missing=[] wrong=['total_minor']
```

```javascript
// Minimal consumer-driven contract check run in the provider's CI pipeline.
function verifyContract(response, expectedTypes) {
  const missing = Object.keys(expectedTypes).filter((k) => !(k in response));
  const wrong = Object.entries(expectedTypes).filter(([k, t]) => k in response && typeof response[k] !== t).map(([k]) => k);
  return missing.length || wrong.length ? `FAIL missing=[${missing}] wrong=[${wrong}]` : "PASS";
}

const contract = { id: "string", total_minor: "number" };
console.log(verifyContract({ id: "ord-1", total_minor: 4900 }, contract));      // PASS
console.log(verifyContract({ id: "ord-1", total_minor: "49.00" }, contract));   // FAIL missing=[] wrong=[total_minor]
```

> **Diagram:** `contract-test-gate` — A contract test stops a breaking change in CI. checkout writes `total_minor: number` → the provider CI checks it → `4900` passes, `"49.00"` fails the build.

2. **Fault Injection & Chaos Engineering (Toxiproxy / Envoy fault filter)** — Deliberately inject 500 ms latency, 5% HTTP `503`s, TCP resets mid-body, and duplicate webhook deliveries in CI and controlled production GameDays. Verify that timeouts fire, circuit breakers trip, fallbacks render, and idempotency prevents duplicate writes.
3. **Deterministic Simulation Testing (DST)** — Popularized by FoundationDB and TigerBeetle: replace the real network, clock, and RNG with a deterministic in-memory simulator seeded by a single integer. You can simulate years of partitions, packet reorderings, and crashes in seconds — and replay any discovered bug 100% deterministically from its seed.

> **Interactive animation:** `chaos-experiment` — rendered by the page script in the HTML version.

- **Strength — catches breaking API changes and missing timeouts before production** — Eliminates the "staging is broken again" bottleneck.
- **Weakness — chaos in production without a blast-radius limit is just an outage** — Always define a steady-state hypothesis, inject faults on a single canary/header-scoped slice first, and keep an instant kill switch.

> **Warning**
>
> **If you have never tested your fallback, circuit breaker, or DLQ redrive under injected faults, assume it does not work.** Untested fallback code frequently fails on the very first real outage because its schema or permissions drifted months ago.

### Questions

1. Design a safe first chaos experiment on checkout

Your team wants to run its first Chaos Engineering experiment on checkout. What is a safe, high-signal first experiment?

#### 1. Limit the Blast Radius **Abort switch ready**

Inject a **2-second delay and 100% `503`s** exclusively on requests carrying a synthetic test header (`X-Chaos-Test: recs-down`) or on 1% of traffic to a *non-critical* dependency like Recommendations, while monitoring checkout conversion, p99 latency, and thread-pool saturation. Verify that the bulkhead isolates pools, the circuit breaker opens, and the fallback carousel renders — with an immediate abort switch if checkout error rate moves by > 0.1%.

2. Write a test proving no double charge when the reply is lost

Write an automated test which proves that a customer is not charged twice when the reply gets lost. It must run in milliseconds, without a real network or a real payment provider.

#### 1. Drop the Reply in Tests **Milliseconds, no real network**

The failure to simulate is "the server did the work, but the client got no answer". So put a small fault layer between the client and a fake server, and let it drop the *reply*, not the request:

```javascript
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

// A fake provider that respects idempotency keys, like the real one.
function fakeProvider() {
  const byKey = new Map();
  const charges = [];
  return {
    charges,
    async charge({ key, amount }) {
      if (!byKey.has(key)) { charges.push(amount); byKey.set(key, `ch_${charges.length}`); }
      return byKey.get(key);
    },
  };
}
// The fault layer: the call goes through, the first `n` replies are lost.
const loseReplies = (fn, n) => async (args) => {
  const reply = await fn(args);
  if (n-- > 0) throw new Error("timeout");
  return reply;
};
// Two versions of the code under test.
async function pay(charge, amount, { keyPerAttempt }) {
  let key = randomUUID();
  for (let attempt = 1; ; attempt++) {
    try { return await charge({ key, amount }); }
    catch (error) { if (attempt === 3) throw error; }
    if (keyPerAttempt) key = randomUUID();          // the classic bug
  }
}

for (const keyPerAttempt of [false, true]) {
  const provider = fakeProvider();
  await pay(loseReplies(provider.charge, 2), 8210, { keyPerAttempt });
  let verdict = "PASS";
  try { assert.equal(provider.charges.length, 1); } catch { verdict = "FAIL"; }
  console.log(`new key per attempt: ${keyPerAttempt} -> ${provider.charges.length} charge(s), ${verdict}`);
}
// new key per attempt: false -> 1 charge(s), PASS
// new key per attempt: true -> 3 charge(s), FAIL
```

1. **Drop replies, not only requests.** Most test suites simulate "connection refused", which is the harmless case.
2. **Check the effect** (number of charges), not the return value. The buggy version also returns a valid charge id.
3. **Prove that the test can fail.** Running the buggy variant once shows that it really catches the bug.
4. The same fault layer can duplicate messages, change their order or delay them. With a random choice and a stored seed, it becomes a small version of deterministic simulation testing.

> **Interactive animation:** `q-43-lost-reply-test`

<a id="44-case-study"></a>

## 44. Case Study: Selling the Last Concert Seats

### Theory

- **Goal** `One seat, one charge` <!-- great -->
- **Heart** `Saga plus outbox` <!-- good -->
- **Timeout** `Means unknown` <!-- bad -->

A ticket shop sells numbered seats. Payment runs at another company. Buyers click twice, replies get lost and workers crash. The question at every step is: **what if the process stops exactly here?**

#### Requirements

1. One seat must never be sold to two buyers.
2. A double click or a resent request must not create a second order.
3. A buyer must not pay twice for one order.
4. A slow payment provider must not keep the buyer's request open.
5. A paid order must always get its ticket email, even after a crash.

> **Diagram:** `case-seat-saga` — A Timeout Leaves the Order PENDING, Never CANCELLED. PENDING → charge succeeds → CONFIRMED; PENDING → card declined → CANCELLED and seat freed; PENDING → timeout → stays PENDING and is checked again with the same key.

#### Step 1: Accept the Order

The buyer's app creates one idempotency key, a name for this one intent ([topic 7](#7-idempotency-keys)). One transaction holds the seat, saves the order as `PENDING` and writes an event into an outbox table ([topic 11](#11-dual-write-and-outbox)). The API answers `202 Accepted` with a status URL ([topic 14](#14-webhooks-and-async-request-reply)). This demo uses SQLite. A real service also scopes the key to the account and rejects a changed request body.

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("""
CREATE TABLE seats(id TEXT PRIMARY KEY, order_id TEXT);
CREATE TABLE orders(id TEXT PRIMARY KEY, key TEXT UNIQUE, state TEXT);
CREATE TABLE outbox(id INTEGER PRIMARY KEY, event TEXT, order_id TEXT);
INSERT INTO seats VALUES ('A12', NULL);
""")

def place_order(key, order_id, seat):
    db.execute("BEGIN IMMEDIATE")          # one transaction for all writes
    old = db.execute("SELECT id, state FROM orders WHERE key=?", (key,)).fetchone()
    if old:                                # same intent: same order
        db.execute("COMMIT")
        return 202, old
    held = db.execute("UPDATE seats SET order_id=? WHERE id=? AND order_id IS NULL",
                      (order_id, seat)).rowcount
    if not held:
        db.execute("ROLLBACK")
        return 409, "seat taken"
    db.execute("INSERT INTO orders VALUES (?,?, 'PENDING')", (order_id, key))
    db.execute("INSERT INTO outbox(event, order_id) VALUES ('OrderPlaced', ?)", (order_id,))
    db.execute("COMMIT")
    return 202, (order_id, "PENDING")

print(place_order("k-ann", "ord-1", "A12"))   # (202, ('ord-1', 'PENDING'))
print(place_order("k-ann", "ord-9", "A12"))   # (202, ('ord-1', 'PENDING'))
print(place_order("k-bob", "ord-2", "A12"))   # (409, 'seat taken')
print(db.execute("SELECT * FROM outbox").fetchall())  # [(1, 'OrderPlaced', 'ord-1')]
```

#### Step 2: Charge the Card

A relay publishes the outbox row. A payment worker picks it up. Its call has a timeout ([topic 5](#5-timeouts-and-deadlines)). It retries with a random wait that grows ([topic 6](#6-retries-and-backoff)). Every attempt sends the same key, so the provider can return the first charge. Here a plain dictionary plays the provider, and the sketch prints the wait instead of sleeping.

```python
import random

charges = {}                               # the provider: key -> charge id
replies_to_lose = 1

def provider_charge(key, cents):
    global replies_to_lose
    charges.setdefault(key, f"ch_{len(charges) + 1}")   # same key: same charge
    if replies_to_lose:
        replies_to_lose -= 1
        raise TimeoutError                 # charged, but the answer is lost
    return charges[key]

def charge(order_id, cents, attempts=3):
    for n in range(attempts):
        try:
            return provider_charge(f"charge:{order_id}", cents)
        except TimeoutError:
            wait = random.uniform(0, 0.2 * 2 ** n)      # full jitter
            print(f"attempt {n + 1}: unknown, wait up to {0.2 * 2 ** n} s")
    return None                            # still unknown: stay PENDING

print(charge("ord-1", 4500))   # attempt 1: unknown, wait up to 0.2 s
                               # ch_1
print(len(charges))            # 1
```

#### Step 3: Finish the Saga

This is a saga: a chain of local steps, each with a way to undo it ([topic 12](#12-sagas)). The charge is the pivot, the step that decides between going back and going forward.

1. **Declined:** free the seat and set the order to `CANCELLED`.
2. **Charged:** set the order to `CONFIRMED` and write `OrderConfirmed` to the outbox, in one transaction.
3. **After that:** retry the ticket email until it works. Do not undo the sale because email is down.

> **Interactive animation:** `case-seat-order`

#### When Something Fails Half-Way

1. **The `202` is lost:** the app sends the same key and gets the same order.
2. **The relay crashes after publishing:** it publishes again. Consumers ignore the repeat ([topic 10](#10-delivery-and-ordering)).
3. **The worker crashes after the charge:** the message was not acknowledged, so it returns. The same key finds the charge.
4. **The provider stays unreachable:** the order stays `PENDING`. A job asks the provider for the payment's status before it frees any seat.
5. **One message always fails:** it goes to a dead letter queue, and somebody gets an alert.

#### When to Use It & How to Approach Problems with It

1. **A flow touches money and another company?** Accept fast, then work from a queue.
2. **Write down the states first.** Each change must check the old state.
3. **For each arrow, ask what a lost reply means.** Give that call one stable key.
4. **Find the pivot.** Put steps you can undo before it.
5. **Everything in one database and no outside call?** Use one transaction and skip all of this.

> **Key idea**
>
> Save what you intend to do, then do it in steps that are safe to repeat. An unknown result stays unknown until you have asked.

### Questions

1. The payment call timed out

The worker charged `4500` cents for `ord-1` and got no reply. What may it do with the order and the seat?

#### 1. Cancel and Free the Seat **Money without a ticket**

A timeout looks like a failure, so this code treats it as one. The buyer pays and the seat goes back on sale.

```python
charges, seat = [], {"A12": "ord-1"}

def charge():
    charges.append("ord-1: 4500")          # the money moves
    raise TimeoutError                     # the answer does not arrive

try:
    charge()
except TimeoutError:
    seat["A12"] = None                     # "it failed", so free the seat
print(seat, charges)   # {'A12': None} ['ord-1: 4500']
```

#### 2. Stay PENDING and Ask Again **One charge**

Keep the seat. Run the same call later with the same key, or look the payment up. Check your provider's rules, because some replay a saved error for a key.

```python
charges, lose = {}, [True, True]           # two replies get lost

def charge(key):
    charges.setdefault(key, "ch_1")
    if lose:
        lose.pop()
        raise TimeoutError
    return charges[key]

state, runs = "PENDING", 0
while state == "PENDING":                  # a later delivery of the same job
    runs += 1
    try:
        charge("charge:ord-1")
        state = "CONFIRMED"
    except TimeoutError:
        print(f"run {runs}: still PENDING")
print(state, len(charges))
# run 1: still PENDING
# run 2: still PENDING
# CONFIRMED 1
```

2. The confirmation arrives twice

Each `OrderConfirmed` event gives the buyer 45 loyalty points. The broker delivers at least once. How do you add the points once?

#### 1. Just Add the Points **Counts twice**

Adding changes the value by an amount, so a repeat changes it again.

```python
points = {"ann": 0}

def on_confirmed(event):
    points[event["buyer"]] += 45           # no memory of what was done

event = {"id": "evt-7", "buyer": "ann"}
on_confirmed(event)
on_confirmed(event)                        # the relay sends it again
print(points)   # {'ann': 90}
```

#### 2. Inbox Table in the Same Transaction **Counts once**

Save the event id with a unique key, in the same transaction as the points ([topic 27](#27-idempotency-internals)). A repeat breaks the unique rule and changes nothing. An email sent by another company cannot join this transaction. Pass it the event id as a key if it supports one.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE inbox(event_id TEXT PRIMARY KEY);
CREATE TABLE points(buyer TEXT PRIMARY KEY, total INTEGER);
INSERT INTO points VALUES ('ann', 0);
""")

def on_confirmed(event_id, buyer):
    try:
        with db:                           # one transaction: both or neither
            db.execute("INSERT INTO inbox VALUES (?)", (event_id,))
            db.execute("UPDATE points SET total = total + 45 WHERE buyer=?", (buyer,))
        return "added"
    except sqlite3.IntegrityError:
        return "duplicate, ignored"

print(on_confirmed("evt-7", "ann"))   # added
print(on_confirmed("evt-7", "ann"))   # duplicate, ignored
print(db.execute("SELECT * FROM points").fetchall())   # [('ann', 45)]
```

<a id="45-how-to-approach"></a>

## 45. How to Approach Different Kinds of Communication Problems

### Theory

When you see a symptom in production or in a system-design interview, reach directly for the matching pattern:

1. **When you see** *"a slow downstream service is making our healthy endpoints time out"* → **Reach for** per-dependency **Bulkheads**, strict **Timeouts**, a **Circuit Breaker**, and a **Fallback**.
2. **When you see** *"autoscaling a gRPC service from 4 to 12 pods left the 8 new pods at 0% CPU"* → **Reach for** **L7 Load Balancing** (Envoy/mesh or client-side gRPC LB) plus `MAX_CONNECTION_AGE`.
3. **When you see** *"a brief DB hiccup ended 20 minutes ago, yet the API is still pegged at 100% CPU"* → **Reach for** **Deadline Propagation**, **Retry Budgets (≤ 10%)**, **Adaptive Concurrency (AIMD)**, and **CoDel** queue shedding to break metastable overload.
4. **When you see** *"customers are occasionally charged twice after network timeouts"* → **Reach for** **Client-Minted Idempotency Keys** enforced by a DB `UNIQUE` constraint and forwarded to the payment gateway.
5. **When you see** *"orders exist in Postgres with no matching Kafka event"* → **Reach for** the **Transactional Outbox** (polling with `SKIP LOCKED` or Debezium WAL CDC) to eliminate the dual write.
6. **When you see** *"one bad Kafka message froze an entire partition"* → **Reach for** error classification + **Dead Letter Topic** (and tiered retry topics for transient failures).
7. **When you see** *"p50 is 15 ms but p99 across a 50-shard fan-out is 250 ms"* → **Reach for** **Hedged Requests** (at p95, under a hedge budget) and **Partial Results**.
8. **When you see** *"cache expiry at midnight spikes Postgres CPU to 100%"* → **Reach for** **Singleflight Coalescing**, **TTL Jitter**, and **Stale-While-Revalidate**.
9. **When you see** *"browsers need live order/AI updates with automatic resume"* → **Reach for** **Server-Sent Events (SSE)** over HTTP/2 with `Last-Event-ID` and `X-Accel-Buffering: no`.
10. **When you see** *"a 3-minute export endpoint times out at the load balancer and runs twice"* → **Reach for** **Async Request-Reply** (`202 Accepted` + `Idempotency-Key` + `Location` status URL + `Retry-After`).
11. **When you see** *"a compromised pod in the VPC can call the payments API"* → **Reach for** **mTLS + SPIFFE Workload Identity** with strict L7 RBAC allow-lists.
12. **When you see** *"a Redis lock expired during a GC pause and two workers corrupted state"* → **Reach for** **Fencing Tokens** validated by the storage layer (or Raft/database-backed leases).

13. **When you see** *"one tenant's partition is hours behind, the others are empty"* → **Reach for** a **finer partition key** (`order_id` instead of `tenant_id`) or a separate topic for that tenant.
14. **When you see** *"about once a week a sync client misses one row"* → **Reach for** a cursor in **commit order** (log offset or `pg_snapshot_xmin`), not an auto-increment id.
15. **When you see** *"random 502s at low traffic and nothing in the application log"* → **Reach for** the **keep-alive timeouts**: the server must keep idle connections longer than the load balancer.
16. **When you see** *"after a deploy some browsers never update again"* → **Reach for** the closed `EventSource` state and **reconnect in your own code**.
17. **When you see** *"every long job is processed several times"* → **Reach for** the **visibility timeout** and a heartbeat, plus an idempotent handler.
18. **When you see** *"signature check fails for some webhooks only"* → **Reach for** the **raw request body**; somebody parses and rebuilds the JSON before hashing.
19. **When you see** *"requests lose their order after we added partitions or relay workers"* → **Reach for** **per-key routing** and a **version** in each event.
20. **When you see** *"old price in the cache although the key was deleted"* → **Reach for** **versioned cache writes** and a short TTL.

<a id="pb-how-to-answer"></a>

#### How to work through a design question

1. **Draw the arrows.** Boxes are easy; the arrows are where things fail. Write on each arrow who waits for whom.
2. **Ask "what does the user need to see before we answer?"** That part is synchronous, the rest can go to a queue ([topic 2](#2-sync-vs-async)).
3. **Go over each arrow with the third outcome.** What if this reply is lost? You need a timeout, a rule for retries, and a key ([topic 1](#1-the-third-outcome), [topic 5](#5-timeouts-and-deadlines), [topic 6](#6-retries-and-backoff), [topic 7](#7-idempotency-keys)).
4. **Mark every place with two writes.** Database plus broker, database plus cache, database plus provider. Each needs an outbox, an idempotency key or a reconciliation job ([topic 11](#11-dual-write-and-outbox), [topic 27](#27-idempotency-internals)).
5. **Name the order you need**, per entity, and choose the partition key from it ([topic 10](#10-delivery-and-ordering)).
6. **Put numbers on it.** Requests per second × time = work in progress ([topic 26](#26-retry-budgets-and-shedding)). Size pools, partitions and queues from that.
7. **Say what happens when each box is down**: fail, wait, or show something older. Then say how you will notice it ([topic 42](#42-observability-tracing)).

<a id="pb-common-mistakes"></a>

#### Common mistakes

1. **Treating a timeout as a failure** and starting again with a new key or a new order.
2. **Retrying in three layers**, each of which looks reasonable alone.
3. **A new idempotency key per attempt**, so that the key protects nothing.
4. **Checking a dependency in the liveness probe**, so that one database problem restarts the whole fleet.
5. **An unbounded queue** as an answer to overload. It turns a capacity problem into a memory problem.
6. **"We use Kafka, so we have exactly-once."** Only between Kafka topics, not for mails, cards or other databases.
7. **Publishing internal tables as events**, so that no column can ever be renamed.
8. **A fallback nobody has tested**, often with a call to the same broken service inside.
9. **Averages on dashboards.** The mean hides exactly the users who suffer.
10. **Comparing timestamps from two machines** to decide which change is newer.

<a id="pb-practice"></a>

#### Practice tasks

Each task is small enough for one evening. Do it in a language you know, and break it on purpose before you repair it.

1. **Lost reply** — Build a payment endpoint and a proxy that drops every fifth *response*. Show the double charge, then remove it with an idempotency key.
2. **Retry storm** — Chain three small services with 3 attempts each and stop the last one. Count the requests that arrive there. Then retry in one layer only and add a retry budget.
3. **Outbox** — Write an order and an event into one SQLite or PostgreSQL transaction, and a relay that prints events. Kill the relay with `kill -9` at random and show that no event is lost and the consumer handles duplicates.
4. **Hot pod** — Run two instances of a gRPC service behind an L4 balancer, add two more, and watch who gets the traffic. Fix it with client-side balancing or a maximum connection age.
5. **SSE across a restart** — Stream numbered events, restart the server while a client is connected, and prove that the client saw every number exactly once.
6. **Overload** — Send twice as many requests as a service can handle, with an unbounded queue. Draw the number of answers that arrive *in time*. Then bound the queue and draw it again.
7. **Trace a queue** — Send a trace context through a message header and look at the time between "published" and "processed" in Jaeger or another trace viewer.

---

<a id="46-mental-models"></a>

## 46. Mental Models & Visualisation Guide

### Theory

Draw before you choose a tool. Each picture below has one **invariant**: a sentence that must stay true. Where your design breaks it, you have found a bug.

#### Picture 1: The Call with Four Endings

Draw the request arrow and the reply arrow. Put a cross on the request, inside the server before the work, after the work, and on the reply. What stays true: silence never tells the caller whether the work happened ([topic 1](#1-the-third-outcome)).

#### Picture 2: The Shrinking Budget

Draw one bar for the caller's whole waiting time. Cut off a piece for each hop. What stays true: the time that is left only goes down, and no hop may wait longer than it.

```text
  |---------------- 500 ms ----------------|
  | pricing 180 | inventory 290 | 30 left  |
```

#### Picture 3: The Gap Between Two Commits

Draw each place that saves something as a box. Mark every commit. Then stop the process between two commits. What stays true: only writes in the same transaction happen together.

> **Diagram:** `mm-commit-gap` — Each Pair of Commits Has a Gap to Repair. Consumer: commit the work → crash → acknowledgement is missing → the message comes again → the saved id stops a second run.

#### Picture 4: Arrivals, Workers and the Pile

Draw a queue with the arrival rate on the left and the total worker rate on the right. What stays true: the pile grows by arrivals minus completed work. Replace the numbers with your own.

> **Diagram:** `mm-backlog-rates` — A Queue Grows by the Difference Between Two Rates. 100 messages per second arrive, 4 workers finish 80 per second, so 20 per second pile up: 1,200 after one minute. 6 workers finish 120 per second and clear it in one minute.

#### Picture 5: The Lanes of a Log

Draw one row per partition and put each event in the row of its key. What stays true: order holds inside one row only. A crowded row is a hot key.

```text
  P0:  [o7 paid] -> [o7 shipped]
  P1:  [o4 paid] -> [o9 paid] -> [o4 shipped]
```

#### Picture 6: The Saga Line with a Pivot

Draw the steps from left to right and mark the pivot. Under each earlier step, write its undo. What stays true: before the pivot you can go back, after it you go forward.

```text
  hold seat ---> CHARGE (pivot) ---> send ticket
  free seat                          retry until done
```

#### Picture 7: The Chain That Multiplies

Draw every service a request must wait for, and write its availability on it. What stays true: in a chain, latency adds and availability multiplies. Four services at 99.9% give about 99.6%.

#### How a New Condition Changes the Picture

1. **The caller does not need the answer now:** cut the arrow with a queue, and add a status the user can read.
2. **A second consumer needs the same event:** the queue becomes a topic with one queue per service, or a log.
3. **Events must stay in order:** draw partitions and choose the key.
4. **The other side belongs to another company:** add a timeout, a key, a signature check and a long retry line.
5. **Traffic is ten times higher:** write rates on every arrow and a limit on every box.

<a id="47-tips-and-pitfalls"></a>

## 47. Tips, Heuristics & Common Pitfalls

### Theory

These are short rules. The linked topics explain them. Treat every number as a starting point and measure your own system.

#### Rules of Thumb with Numbers

1. **3 attempts at 3 layers** make 27 calls. Retry in one layer only ([topic 6](#6-retries-and-backoff)).
2. **Retry budget:** about 10% of normal traffic ([topic 26](#26-retry-budgets-and-shedding)).
3. **Work in progress:** arrival rate times time. 200 requests per second at 50 ms is 10 at once.
4. **SQS visibility timeout:** 30 seconds by default. A longer job is handed out again.
5. **Hedged read:** send the second copy after the p95 latency, for about 5% extra load.
6. **WebSocket ping:** every 20 to 30 seconds.
7. **Large payload?** Store the file and send a pointer. Kafka refuses a batch above about 1 MB by default.

#### Classic Mistakes and Their Repair

1. **A call with no timeout:** set connect and read timeouts.
2. **A timeout stored as `FAILED`:** store it as unknown and check later.
3. **A new idempotency key per attempt:** create one key per user intent.
4. **`SELECT` then `INSERT` to claim a key:** use a unique constraint in one statement.
5. **Retrying `400` or `404`:** retry only errors that can change.
6. **Retries without jitter:** wait a random time inside a growing window.
7. **Save, then publish:** write an outbox row in the same transaction.
8. **Relay marks before it publishes:** publish first, then mark.
9. **Acknowledge before the work:** acknowledge after it, and ignore repeats.
10. **One shared queue for two services:** give each its own queue.
11. **A dead letter queue nobody reads:** add an alert and a way to replay.
12. **Liveness probe checks the database:** move that check to readiness.
13. **Timestamps decide which write won:** use a version number.
14. **User id as a metric label:** keep it in traces and logs.

#### Debugging Shortcuts

1. **Duplicate effect?** Compare the message id and the key of the two runs. Different keys point to the sender.
2. **Slow request?** Follow one trace id, and look at the gaps between spans ([topic 42](#42-observability-tracing)).
3. **Growing Kafka lag?** Run `kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group billing` and compare the partitions. One large lag suggests a hot key or a stuck record.
4. **Lost event?** Check the chain in order: business row, outbox row, broker, consumer log, dead letter queue.
5. **New gRPC pods stay idle?** Long-lived connections pin the calls. Balance per request.

#### Edge Cases to Test Every Time

1. The reply is lost after the work is done.
2. The same request arrives twice at the same moment.
3. The same key arrives with a different body.
4. The process stops between a commit and the acknowledgement.
5. An older event arrives after a newer one.
6. The other service is slow, not down.
7. A message can never be processed.
8. Old and new message formats run side by side during a deploy.

<a id="48-cheat-sheet"></a>

## 48. Cheat Sheet, Templates & Where to Go Next

### Theory

One-page reference of every core protocol, resilience knob, and failure guardrail across the course.

<a id="cs-protocols"></a>

#### Protocols & Wire Formats

1. **REST + JSON** — Public/edge APIs, URL caching, `ETag`/`If-Match` optimistic concurrency, `curl`-friendly.
2. **gRPC + Protobuf** — Internal east-west RPCs, HTTP/2 multiplexing, 4 streaming shapes, built-in `grpc-timeout`, ~4× smaller wire payloads; requires L7 load balancing (Envoy/client-side) so HTTP/2 doesn't pin to hot pods.
3. **GraphQL** — Multi-client UI aggregation; always pair with DataLoader (kills N+1), query depth/cost limits, and persisted queries.
4. **HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC)** — HTTP/1.1 has app HoL; HTTP/2 fixes app HoL but has TCP HoL; HTTP/3 moves streams to UDP with independent loss recovery and mobile connection migration.
5. **Schema evolution** — Add optional fields with defaults; never reuse deleted Protobuf field numbers (`reserved`); use Expand-and-Contract for renames.

<a id="cs-resilience"></a>

#### Resilience & Security Knobs

1. **Timeouts & Deadlines** — Set both connect and read timeouts; propagate remaining duration (`grpc-timeout`), never raw wall-clock timestamps; inner timeout < outer timeout.
2. **Retries** — Retry only transient errors (`408/429/500/502/503/504`, network), only idempotent operations, at **one layer only**, using exponential backoff + **full jitter** under a **≤ 10% retry budget**.
3. **Idempotency** — Client-minted key per *intent*; enforce via DB `UNIQUE` constraint + request payload hash; use 3-phase `IN_PROGRESS → COMPLETED` state machine around external API calls.
4. **Breakers, Bulkheads & Shedding** — Scope per dependency; pair with fallbacks; never check downstream DBs in Kubernetes `livenessProbe`; shed low-priority traffic and drop old queued items (CoDel) under overload.
5. **Zero-Trust Security** — mTLS + short-lived SPIFFE SVIDs for east-west auth; OAuth Token Exchange for scoped user delegation; constant-time HMAC + timestamp window for webhooks; dedicated egress proxy blocking private/metadata IPs for SSRF.

<a id="cs-async-and-coordination"></a>

#### Messaging, Real-Time & Coordination

1. **Queues vs Topics vs Logs** — Queue = competing consumers (work); Topic = fan-out (everyone gets a copy); Log = retained partitioned stream with replay (`parallelism ≤ partitions`).
2. **Delivery & Consistency** — At-least-once + idempotent consumer = effectively-once; order per partition key (never global); route poison pills to DLQ; fix dual writes with **Transactional Outbox** (`SKIP LOCKED` or Debezium WAL CDC).
3. **Workflows** — Prefer **Sagas** (or **Durable Execution** like Temporal) over blocking 2PC; put non-compensatable steps last.
4. **Client Push** — Default to **SSE** (`Last-Event-ID`, subscribe-before-replay, `X-Accel-Buffering: no`, HTTP/2, jittered `retry:`); use **WebSockets** only for bidirectional traffic (pub/sub backplane + ping/pong + staggered drain); use `202 Accepted` + status URL for long jobs.
5. **Consensus & Observability** — Odd cluster sizes (3/5), `R + W > N` for overlapping quorums, fencing tokens against zombie leaders, monotonic clocks for durations, W3C `traceparent` across sync + async hops, RED metrics + tail-based trace sampling.

<a id="cs-numbers"></a>

#### Numbers and defaults worth knowing

```text
Latency (rough)
same datacenter round trip     0.5 ms
same region, other zone        1-2 ms
Europe <-> US east             80-90 ms
TLS 1.3 on a new connection    2 round trips

Availability per month (30 days)
99 %                           7.2 hours down
99.9 %                         43 minutes
99.99 %                        4.3 minutes
4 x 99.9 % in a chain          99.6 %
fan-out to 100 shards          63 % of requests meet a p99
```

```text
Defaults that surprise people
Python requests                no timeout at all
Node.js keep-alive             5 s (AWS ALB idle: 60 s)
SQS visibility timeout         30 s
Kafka max.poll.interval.ms     5 minutes
Kafka auto-commit              every 5 s
Envoy max_ejection_percent     10 %
RabbitMQ 4 quorum queue        20 redeliveries

Largest message
SQS                            1 MiB
Kafka (default)                about 1 MB
RabbitMQ 4 (default)           16 MiB
```

<a id="cs-status-codes"></a>

#### Status codes and what a caller should do

```text
HTTP    closest gRPC code     Meaning                      Retry?
400     INVALID_ARGUMENT      the request is wrong         never
401     UNAUTHENTICATED       no valid identity            once, after a new token
403     PERMISSION_DENIED     you may not do this          never
404     NOT_FOUND             it does not exist            no (DELETE: treat as done)
409     ABORTED               conflict with other work     yes, after reading the state again
412     FAILED_PRECONDITION   your version is old          no: read again, then decide
429     RESOURCE_EXHAUSTED    too many requests            yes, after Retry-After
500     INTERNAL              a bug or unknown error       once, if idempotent
503     UNAVAILABLE           overloaded or restarting     yes, with backoff
504     DEADLINE_EXCEEDED     nobody knows the result      only with the same idempotency key
```

<a id="cs-client-template"></a>

#### Template: a client you can trust

One function with the five habits of this course: a deadline for everything, a timeout per attempt, a list of errors worth retrying, full jitter with `Retry-After`, and one idempotency key per intent:

```javascript
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function callService(url, { method = "GET", body, deadlineMs = 2000, attemptMs = 500, attempts = 3, key } = {}) {
  const end = performance.now() + deadlineMs;                      // monotonic clock, never Date.now()
  const headers = { "content-type": "application/json" };
  if (method === "POST") headers["idempotency-key"] = key ?? randomUUID();   // once per intent, before the loop
  let problem = "no attempt made";

  for (let attempt = 0; attempt < attempts; attempt++) {
    const left = end - performance.now();
    if (left < 50) break;                                          // too late to be useful
    let wait = Math.random() * Math.min(1000, 100 * 2 ** attempt);           // full jitter
    try {
      const signal = AbortSignal.timeout(Math.min(attemptMs, left));
      const res = await fetch(url, { method, headers, body: body && JSON.stringify(body), signal });
      if (res.ok) return { data: await res.json(), attempts: attempt + 1 };
      if (!RETRYABLE.has(res.status)) return { problem: `HTTP ${res.status}`, attempts: attempt + 1 };
      problem = `HTTP ${res.status}`;
      const retryAfter = Number(res.headers.get("retry-after"));             // seconds; a date gives NaN
      if (retryAfter > 0) wait = retryAfter * 1000;
      await res.body?.cancel();                                    // give the connection back
    } catch (error) {
      problem = error.name;                                        // TimeoutError or a network error
    }
    if (attempt === attempts - 1 || performance.now() + wait > end) break;
    await pause(wait);
  }
  return { problem: `unknown result: ${problem}` };                // the caller must not read this as "failed"
}

// Try it: the server is busy, then hangs, then works.
let calls = 0;
const keys = new Set();
const server = createServer((req, res) => {
  calls += 1;
  keys.add(req.headers["idempotency-key"]);
  if (calls === 1) return res.writeHead(503).end();
  if (calls === 2) return;                                         // never answers
  res.writeHead(201, { "content-type": "application/json" }).end('{"id":"ord-7"}');
});
await new Promise((ready) => server.listen(0, ready));

const url = `http://localhost:${server.address().port}/orders`;
console.log(await callService(url, { method: "POST", body: { sku: 42 }, attemptMs: 200 }));
// { data: { id: 'ord-7' }, attempts: 3 }
console.log("calls:", calls, "different keys:", keys.size);   // calls: 3 different keys: 1
server.closeAllConnections();
server.close();
```

What it leaves out on purpose: a circuit breaker and a retry budget ([topic 8](#8-circuit-breakers-and-bulkheads), [topic 26](#26-retry-budgets-and-shedding)), because both need shared state for all calls to one dependency, and tracing ([topic 42](#42-observability-tracing)), which a library should add.

---

#### Where to Go Next

1. **Course Catalog** — Return to [Distributed Communication Patterns Courses](distributed-communication-patterns-courses.html) or explore more system-design guides on [TechToday](../../index.html).
2. **Designing Data-Intensive Applications, 2nd edition (Martin Kleppmann & Chris Riccomini, 2026)** — The standard book on replication, consensus, clocks, stream processing, and distributed consistency.
3. **[Google SRE Book](https://sre.google/sre-book/table-of-contents/)** — Read *Handling Overload* and *Addressing Cascading Failures* first. Then the article *The Tail at Scale* (Jeffrey Dean & Luiz André Barroso) on tail latency and hedged requests.
4. **[Amazon Builders' Library](https://aws.amazon.com/builders-library/)** — Practical essays such as *Timeouts, retries, and backoff with jitter*, *Making retries safe with idempotent APIs*, and *Avoiding fallback in distributed systems*.
5. **[Apache Kafka documentation](https://kafka.apache.org/documentation/)** — The *Design* chapter explains the log, replication and delivery guarantees better than most books.
6. **[gRPC guides](https://grpc.io/docs/guides/)** — Short pages on deadlines, retries, hedging, keepalive and flow control.
7. **[microservices.io patterns](https://microservices.io/patterns/)** — A catalogue of saga, outbox, API composition and related patterns by Chris Richardson.
8. **[Raft](https://raft.github.io/)** — The paper and an interactive picture of leader election and log replication.

