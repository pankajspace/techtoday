<!--
Source: databases-course.html
Title: Database Systems Course | TechToday
Description: One complete Database Systems course — Basic covers engine architecture, the relational model, keys & constraints, core SQL execution order, joins, window functions, normalization, B-Tree indexes, EXPLAIN plans, ACID transactions, row locks, keyset pagination, connection pooling, migrations, and polyglot store selection; Advanced covers slotted pages, buffer pools, B+Tree & LSM-Tree internals, GIN/GiST/BRIN/columnar/vector indexes, cost-based query optimization, physical join algorithms, WAL & ARIES crash recovery, 2PL & MVCC internals, SSI, replication, quorums, CRDTs, sharding, 2PC/Sagas, Raft consensus, Distributed SQL, lakehouses, RLS security, zero-downtime DDL, and production incident debugging.
Theme-color: #0b0d10
Stylesheets: databases-study.css, ../../site-header.css
Scripts: databases-diagrams.js, databases-viz.js, databases-study.js
Back-href: databases-courses.html
Back-label: Database Systems Courses
Footer: Database Systems Course
-->

Navigation: [TechToday](../../index.html) · [← Database Systems Courses](databases-courses.html)

<a id="databases-course"></a>

# Database Systems

Application code comes and goes every deploy; the database holds everything your business cannot afford to lose, corrupt, or stall. Start with **Basic** (16 topics) for the everyday relational mental models, SQL query mechanics, indexing rules, `EXPLAIN` plans, ACID transactions, connection pooling, and workload choices you use every week, then continue to **Advanced** (34 topics) for slotted-page storage, buffer pools, B+Tree and LSM-Tree internals, columnar and vector indexes, cost-based optimizers, WAL and ARIES crash recovery, MVCC and serializable isolation, distributed replication, sharding, Raft consensus, and production debugging. Expand any topic, solution approach, or animation to step through how the engine moves bytes and locks rows.

> **Key idea**
>
> Every database system is a machine built to resolve one three-way tension: **speed** (RAM is nanoseconds, disk is microseconds, networks are milliseconds), **concurrency** (thousands of clients reading and mutating overlapping bytes simultaneously), and **failure** (power vanishes mid-write and network links partition without warning). Every mechanism in this course — B+Trees, Write-Ahead Logs, MVCC snapshots, quorums, and consensus — is an explicit trade-off across those three forces.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [How a Database Engine Actually Works](#1-how-a-database-engine-actually-works)
2. [The Relational Model, Keys & Constraints](#2-the-relational-model-keys-and-constraints)
3. [Core SQL & Logical Query Execution Order](#3-core-sql-and-logical-query-execution-order)
4. [Joins, Subqueries & Set Operations](#4-joins-subqueries-and-set-operations)
5. [Aggregations, CTEs & Window Functions](#5-aggregations-ctes-and-window-functions)
6. [Schema Design, Relationships & Normalization](#6-schema-design-and-normalization)
7. [Indexes & Why B-Trees Win](#7-indexes-and-why-b-trees-win)
8. [Reading Query Plans with `EXPLAIN`](#8-reading-query-plans-with-explain)
9. [ACID Transactions & Atomic Commits](#9-acid-transactions-and-atomic-commits)
10. [Concurrency, Row Locks & Isolation Basics](#10-concurrency-locks-and-isolation-basics)
11. [Pagination, Batching & Everyday Query Patterns](#11-pagination-batching-and-query-patterns)
12. [Drivers, Connection Pooling & Prepared Statements](#12-drivers-connection-pooling-and-prepared-statements)
13. [Schema Migrations & Backups Basics](#13-schema-migrations-and-backups-basics)
14. [Beyond Relational: Key-Value, Document & Cache Patterns](#14-beyond-relational-key-value-document-and-cache-patterns)
15. [Choosing the Right Database for the Workload](#15-choosing-the-right-database-workload)
16. [Basic Recap](#16-basic-recap)

**Advanced**

17. [Slotted Pages, Heap Files & Tuple Layout](#17-slotted-pages-heap-files-and-tuple-layout)
18. [Buffer Pool Internals & Replacement Policies](#18-buffer-pool-internals-and-replacement-policies)
19. [B+Tree Internals: Splits, Merges & Latch Crabbing](#19-b-plus-tree-internals-splits-merges-and-latch-crabbing)
20. [LSM-Trees: MemTables, SSTables, Bloom Filters & Compaction](#20-lsm-trees-memtables-sstables-bloom-filters-and-compaction)
21. [Specialized Indexes: Hash, GIN, GiST & BRIN](#21-specialized-indexes-hash-gin-gist-and-brin)
22. [Columnar Storage, Encodings & Zone Maps](#22-columnar-storage-encodings-and-zone-maps)
23. [Vector Indexes: HNSW, IVF & Hybrid Filtering](#23-vector-indexes-hnsw-ivf-and-hybrid-filtering)
24. [Relational Algebra & Logical Query Rewriting](#24-relational-algebra-and-logical-query-rewriting)
25. [Scan Paths, Index-Only Scans & Visibility Maps](#25-scan-paths-index-only-scans-and-visibility-maps)
26. [Join Algorithms: Nested Loop, Hash & Sort-Merge](#26-join-algorithms-nested-loop-hash-and-sort-merge)
27. [External Merge-Sort, Hashing & Disk Spill](#27-external-merge-sort-hashing-and-disk-spill)
28. [Cost-Based Optimizer, Statistics & Join Ordering](#28-cost-based-optimizer-statistics-and-join-ordering)
29. [Execution Engines: Volcano, Vectorized & JIT](#29-execution-engines-volcano-vectorized-and-jit)
30. [Write-Ahead Logging (WAL), Steal/No-Force & Checkpoints](#30-write-ahead-logging-steal-no-force-and-checkpoints)
31. [ARIES Crash Recovery: Analysis, Redo & Undo](#31-aries-crash-recovery-analysis-redo-and-undo)
32. [Concurrency Anomalies & Isolation Phenomena](#32-concurrency-anomalies-and-isolation-phenomena)
33. [Two-Phase Locking, Gap Locks & Deadlock Graphs](#33-two-phase-locking-gap-locks-and-deadlock-graphs)
34. [MVCC Internals: Snapshots, Visibility & Vacuum](#34-mvcc-internals-snapshots-visibility-and-vacuum)
35. [Serializable Isolation: SSI, OCC & Deterministic Execution](#35-serializable-isolation-ssi-occ-and-deterministic-execution)
36. [Single-Leader Replication, Slots & Failover](#36-single-leader-replication-slots-and-failover)
37. [Multi-Leader, Leaderless Quorums & Anti-Entropy](#37-multi-leader-leaderless-quorums-and-anti-entropy)
38. [Conflict Resolution, Version Vectors & CRDTs](#38-conflict-resolution-version-vectors-and-crdts)
39. [Partitioning, Sharding, Consistent Hashing & Rebalancing](#39-partitioning-sharding-consistent-hashing-and-rebalancing)
40. [Distributed Transactions: 2PC, Sagas & Transactional Outbox](#40-distributed-transactions-2pc-sagas-and-outbox)
41. [Consensus, Raft, Leases & Linearizability](#41-consensus-raft-leases-and-linearizability)
42. [Distributed SQL & Cloud-Native Storage Disaggregation](#42-distributed-sql-and-cloud-native-storage-disaggregation)
43. [OLAP Warehouses, Lakehouses & CDC Pipelines](#43-olap-warehouses-lakehouses-and-cdc-pipelines)
44. [Database Security: RBAC, Row-Level Security & Encryption](#44-database-security-rls-encryption-and-auditing)
45. [Zero-Downtime Migrations: Expand-Contract & Online DDL](#45-zero-downtime-migrations-expand-contract-and-online-ddl)
46. [Connection Multiplexing, HA Topologies & PITR](#46-connection-multiplexing-ha-topologies-and-pitr)
47. [Production Incident & Performance Debugging](#47-production-incident-and-performance-debugging)
48. [Cheat Sheet](#48-cheat-sheet)
49. [Pattern-Recognition & Decision Playbook](#49-pattern-recognition-and-decision-playbook)
50. [Where to Go Next](#50-where-to-go-next)

---

<a id="basic"></a>

## Basic

The sixteen high-frequency database foundations every backend and full-stack engineer uses weekly — from how a query crosses the parser, optimizer, and buffer pool to relational constraints, joins, window functions, normalization, B-Tree indexes, `EXPLAIN`, ACID transactions, safe pagination, pooling, migrations, and choosing the right store.

<a id="unit-1"></a>

## Unit 1 — Relational Foundations & Core SQL

Why plain files collapse under concurrent traffic and crashes, how a database engine executes declarative SQL over fixed-size pages, and how relational constraints, joins, window functions, and normalization keep application data consistent.

---

<a id="1-how-a-database-engine-actually-works"></a>

## 1. How a Database Engine Actually Works

### Theory

- **Buffer Pool Hit (RAM)** `~100 ns` <!-- great -->
- **NVMe Page Read (8 KB)** `~50–100 µs` <!-- ok -->
- **WAL Commit `fsync`** `~200 µs–2 ms` <!-- ok -->
- **Cold 10 GB Table Scan** `~2–5 s` <!-- bad -->

Beginners often picture a database as a fancy spreadsheet file sitting on disk. In reality, **a database engine never queries or mutates disk rows directly** — it operates on fixed-size pages (typically `8 KB` in PostgreSQL or `16 KB` in MySQL InnoDB) cached inside a RAM **Buffer Pool**, while recording every change sequentially into an append-only **Write-Ahead Log (WAL)** before acknowledging `COMMIT`.

1. **Why Flat JSON/CSV Files Break Immediately:** Plain files fail on four fronts simultaneously — a power loss mid-overwrite leaves a half-written corrupted file (**torn write**), two concurrent threads reading and rewriting the file overwrite each other's edits (**lost update**), finding one user among 50 million requires scanning gigabytes linearly (`O(N)`), and nothing stops buggy code from writing `"N/A"` into a price field.
2. **Stage 1 — Transport, Parser & Binder:** The client sends declarative SQL over a persistent connection. The parser tokenizes the text into an Abstract Syntax Tree (AST), and the binder checks the system catalog to verify that every table, column, and type exists and the caller has permission.
3. **Stage 2 — Rewriter & Cost-Based Optimizer (Planner):** Because SQL states *what* result you want rather than *how* to fetch it, the optimizer expands views, pushes filters down, and uses table statistics (row counts, histograms, distinct values) to compare candidate physical plans (e.g., B-Tree index lookup vs full heap scan; Hash Join vs Nested Loop) and pick the lowest estimated I/O + CPU cost.
4. **Stage 3 — Query Executor:** The executor runs the chosen tree of physical operators (`IndexScan`, `Filter`, `HashJoin`, `Sort`), pulling pages solely from the in-memory Buffer Pool.
5. **Stage 4 — Buffer Pool & Storage Manager:** If a requested `8 KB` page is already in RAM (**buffer hit**), access takes ~`100 ns`. On a **buffer miss**, the manager evicts a cold unpinned frame and fetches the page from SSD (~`80 µs` — nearly **1,000× slower**).
6. **Stage 5 — Transaction Manager & Write-Ahead Log (WAL):** When a row changes, the engine modifies the page in RAM (marking it **dirty**) and appends a compact redo record to the sequential WAL on disk. At `COMMIT`, only the sequential WAL tail must be `fsync`-ed; dirty data pages flush asynchronously later in the background.

> **Diagram:** `engine-five-stages` — One UPDATE passes five stages, and only the last waits for disk. `UPDATE accounts SET balance = 8200 WHERE id = 2` → parser + binder (syntax tree) → optimizer (primary-key index plan) → executor → buffer pool (heap page 19 changed in RAM, found through index page 4) → WAL record LSN 9042 + `fsync` → COMMIT OK.

> **Diagram:** `engine-write-path` — A COMMIT waits for the log, not for the data page. `UPDATE balance` → change page 19 in RAM (dirty) → append the change to the WAL → `fsync` → COMMIT OK. The data file is written later by the checkpointer.

#### Read Path vs Write Path Latency

1. **Hot-Cache Indexed Read:** Traverses 3–4 B-Tree pages already resident in the Buffer Pool (`4 × 100 ns` + CPU) — sub-millisecond even on a billion-row table.
2. **Cold-Cache Random Read:** Each uncached page triggers an SSD I/O (`50–100 µs`). Touching 5,000 scattered uncached pages costs `~400 ms`.
3. **Durable Transactional Write:** Appends ~100–300 bytes to the sequential WAL and calls `fsync` once at `COMMIT`, turning expensive random disk writes into one fast sequential append.

> **Diagram:** `buffer-hit-vs-miss` — A page in RAM costs 100 ns, the same page on SSD 800 times more (80 µs). Hot read: root → inner → leaf → heap page, `4 × 100 ns = 400 ns`. Cold read: 5,000 scattered pages, `5,000 × 80 µs = 400 ms`. One miss costs as much as 800 hits.

> **Analogy** 📚
>
> **Picture it — the archive reading room and the bound daybook**
>
> Millions of heavy ledger volumes live in underground stacks (**SSD data files**). Scholars (**executor threads**) are never allowed to scribble inside the stacks; an archivist fetches requested pages onto a large wooden reading table (**RAM Buffer Pool**). When you change a figure, you update the page on the table and immediately jot a one-line receipt into a chronological bound daybook at the front desk (**Write-Ahead Log**). Once the ink dries in the daybook (`fsync`), your change is guaranteed — even if the lights go out before the archivist carries the heavy volume back downstairs.

> **Interactive animation:** `t01-engine-pipeline`

```python
import sqlite3

# In-memory SQLite runs the exact same 5-layer relational engine (Parser -> Planner -> VDBE Executor -> B-Tree Pager)
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance_cents INTEGER)")
con.executemany(
    "INSERT INTO accounts VALUES (?, ?, ?)",
    [(1, "Ada", 15000), (2, "Linus", 8200), (3, "Grace", 24500)],
)

# Primary key lookup jumps straight through the B-Tree root to id = 2
row = con.execute("SELECT owner, balance_cents FROM accounts WHERE id = ?", (2,)).fetchone()
print(row)  # ('Linus', 8200)
```

- **Strength — Declarative physical independence.** You can add an index or partition a table tomorrow without changing a single character of application `SELECT` logic.
- **Strength — Sequential WAL durability.** Random mutations across hundreds of tables collapse into sequential WAL appends at commit time.
- **Weakness — Buffer pool cliff.** Once your active working set exceeds available RAM, hit ratio drops and query latency jumps 100×–1,000× overnight.

> **Warning**
>
> Benchmarks run on a tiny 50 MB staging dataset fit 100% inside the RAM Buffer Pool and mask missing indexes or bloated rows. Always check **buffer hits vs disk reads** (`EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL) rather than wall-clock milliseconds on warm development caches.

### Questions

1. Replacing an Unsafe Flat-File Ledger with an Atomic Database Transaction

```text
Scenario: Two concurrent checkout workers debit $40 and $35 from user `u1`'s starting $100 wallet balance.
Constraint: Final balance must deterministically equal $25, never go negative, and never lose either debit.
Compare an application-level JSON read-modify-write against an atomic relational transaction with a CHECK constraint.
```

#### 1. Baseline: Flat-File Read-Modify-Write **Lost Update & Torn Write Risk**

Both workers read the same `$100` snapshot before either writes back; the second writer overwrites the first debit, leaving `$65` instead of `$25`.

```python
# Baseline anti-pattern: concurrent callers read the same stale snapshot before writing back
def unsafe_concurrent_debits(initial_balance, debits):
    snapshot = initial_balance
    final_disk_balance = snapshot
    for amount in debits:
        # Each concurrent worker computes from the stale $100 snapshot and overwrites the file
        final_disk_balance = snapshot - amount
    return final_disk_balance


print(unsafe_concurrent_debits(100, [40, 35]))  # 65
# Bug: $40 debit vanished (Lost Update), and a crash mid-write truncates the JSON file!
```

```javascript
// Baseline anti-pattern: concurrent callers read the same stale snapshot before writing back
function unsafeConcurrentDebits(initialBalance, debits) {
    const snapshot = initialBalance;
    let finalDiskBalance = snapshot;
    for (const amount of debits) {
        // Second writer clobbers the first writer's debit
        finalDiskBalance = snapshot - amount;
    }
    return finalDiskBalance;
}

console.log(unsafeConcurrentDebits(100, [40, 35])); // 65
// Bug: $40 debit vanished (Lost Update), with zero crash atomicity.
```

#### 2. Optimal: Atomic In-Place `UPDATE` Inside a Transaction **ACID + Engine CHECK Invariant**

Push the relative mutation (`balance = balance - ?`) and non-negative invariant (`CHECK (balance >= 0)`) into the database engine so row locking and WAL commits serialize updates safely.

```python
import sqlite3

# Approach: Engine-enforced atomic relative UPDATE + declarative CHECK constraint
con = sqlite3.connect(":memory:")
con.execute(
    "CREATE TABLE wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL CHECK (balance >= 0))"
)
con.execute("INSERT INTO wallets VALUES ('u1', 100)")

# `with con:` wraps statements in a transaction (COMMIT on exit, ROLLBACK on exception)
with con:
    con.execute("UPDATE wallets SET balance = balance - ? WHERE user_id = ?", (40, "u1"))
    con.execute("UPDATE wallets SET balance = balance - ? WHERE user_id = ?", (35, "u1"))

print(con.execute("SELECT user_id, balance FROM wallets").fetchall())  # [('u1', 25)]
# Cost: O(log N) B-Tree lookup per update, 1 WAL flush per transaction, zero lost updates.
```

```javascript
// Engine equivalent in JS: serialized in-place transactional debit with invariant check
function atomicSerialDebits(initialBalance, debits) {
    let balance = initialBalance;
    for (const amount of debits) {
        if (balance - amount < 0) {
            throw new Error("CHECK constraint failed: balance >= 0");
        }
        balance -= amount;
    }
    return balance;
}

console.log(atomicSerialDebits(100, [40, 35])); // 25
// Cost: Serialized per-row lock ensures both debits apply atomically ($100 - $40 - $35 = $25).
```

> **Interactive animation:** `q01-file-vs-db`

2. Modeling the Buffer Pool Cliff When Working Set Outgrows RAM

```text
Scenario: A dashboard query touches 1,000 data pages (8 MB).
  - Buffer Pool RAM hit costs 0.1 µs per page.
  - NVMe SSD cache miss costs 80.0 µs per page.
Compute total page-access latency at a healthy 99% buffer hit ratio versus a degraded 70% hit ratio.
```

#### 1. Baseline: Naive CPU-Only Cost Estimate **Ignores 800x Storage Gap**

Assuming every page access costs RAM speed (`1000 × 0.1 µs = 100 µs`) severely underestimates tail latency as soon as uncached pages enter the path.

```python
def naive_ram_only_us(pages, ram_us=0.1):
    return round(pages * ram_us, 1)


print(naive_ram_only_us(1000))  # 100.0
# Misleading: predicts 0.1 ms regardless of whether pages live in RAM or on SSD.
```

```javascript
function naiveRamOnlyUs(pages, ramUs = 0.1) {
    return Number((pages * ramUs).toFixed(1));
}

console.log(naiveRamOnlyUs(1000)); // 100
// Misleading: misses the 800x penalty of cold SSD reads.
```

#### 2. Optimal: Weighted Buffer-Hit + Storage-Miss Model **Exposes 27x Latency Jump**

Weight hits by RAM latency and `(1 - hit_ratio)` misses by SSD latency to see why even a `1%` miss rate dominates total runtime.

```python
# Approach: Expected page-fetch time = pages * (hit_ratio * T_ram + (1 - hit_ratio) * T_ssd)
def query_latency_us(pages, hit_ratio, ram_us=0.1, ssd_us=80.0):
    hits = pages * hit_ratio
    misses = pages * (1.0 - hit_ratio)
    return round(hits * ram_us + misses * ssd_us, 1)


print(query_latency_us(1000, 0.99))  # 899.0
print(query_latency_us(1000, 0.70))  # 24070.0
# Insight: Dropping from 99% to 70% hit ratio inflates latency 26.8x (0.9 ms -> 24.1 ms)!
```

```javascript
function queryLatencyUs(pages, hitRatio, ramUs = 0.1, ssdUs = 80.0) {
    const hits = pages * hitRatio;
    const misses = pages * (1 - hitRatio);
    return Number((hits * ramUs + misses * ssdUs).toFixed(1));
}

console.log(queryLatencyUs(1000, 0.99)); // 899
console.log(queryLatencyUs(1000, 0.70)); // 24070
// Insight: Just 300 SSD page misses add 24,000 µs (24 ms) to a sub-millisecond query.
```

---

<a id="2-the-relational-model-keys-and-constraints"></a>

## 2. The Relational Model, Keys & Constraints

### Theory

- **Primary Key** `UNIQUE + NOT NULL` <!-- great -->
- **Foreign Key** `Referential Integrity` <!-- good -->
- **`NULL = NULL`** `UNKNOWN (Falsy in WHERE)` <!-- bad -->
- **Strict Typing** `Domain Integrity` <!-- good -->

Edgar Codd's 1970 **Relational Model** decoupled logical data structure from physical byte pointers: all data is represented as **relations** (tables) of unordered **tuples** (rows), where every **attribute** (column) draws atomic values from a typed **domain**, and relationships between entities are expressed by matching **keys** rather than chasing memory addresses.

1. **Primary Key (`PRIMARY KEY`):** Uniquely identifies every tuple in a relation and implicitly enforces `UNIQUE` + `NOT NULL` backed by an automatic unique index. Choose a **surrogate key** (`BIGINT GENERATED ALWAYS AS IDENTITY` or `UUIDv7`) when real-world attributes might change (emails, phone numbers), or a **composite natural key** (such as `(org_id, user_id)`) for pure join/membership tables.
2. **Foreign Key (`REFERENCES parent(id)`):** Guarantees **referential integrity** — a child row cannot point to a non-existent parent. Declare explicit lifecycle behavior: `ON DELETE RESTRICT` (block deletion while children exist — safest default for financial/order records), `ON DELETE CASCADE` (delete dependent rows automatically), or `ON DELETE SET NULL` (preserve history while detaching optional links).
3. **Uniqueness & Domain Constraints (`UNIQUE`, `NOT NULL`, `CHECK`):** Application bugs deploy daily; schema constraints guard data forever. Mark every column `NOT NULL` unless absence truly has domain meaning, use `UNIQUE` on business identifiers (`email`, `idempotency_key`), and use `CHECK (price_cents >= 0)` for row-level invariants.
4. **Money & Exact Numbers:** Never store currency in binary IEEE-754 floating point (`REAL` / `FLOAT`, where `0.1 + 0.2 != 0.3`). Store minor units as exact integers (`amount_cents BIGINT`) or fixed-radix decimals (`NUMERIC(12, 2)`).
5. **Three-Valued Logic (`TRUE`, `FALSE`, `UNKNOWN`):** `NULL` does not mean zero or empty string; it means *missing or unknown value*. Any standard comparison involving `NULL` (`NULL = NULL`, `NULL != 'VIP'`, `price > NULL`) evaluates to **`UNKNOWN`**, and `WHERE` keeps **only** rows where the predicate is strictly `TRUE`!

> **Diagram:** `fk-rejects-orphan` — A foreign key must point to a real parent row. Order 101 → customer 1 (exists) and order 102 → customer 2 (exists) are stored; the new order 103 → customer 999 → no such row → `FOREIGN KEY constraint failed`, nothing is stored.

#### Three-Valued Logic (`3VL`) Rules You Hit Every Week

1. **Equality Trap:** `WHERE col = NULL` and `WHERE col != 'VIP'` both evaluate to `UNKNOWN` on `NULL` rows and silently exclude them. Always write `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM 'VIP'` (`IS NOT 'VIP'` in SQLite).
2. **`AND` with `UNKNOWN`:** `FALSE AND UNKNOWN` is `FALSE` (short-circuits), whereas `TRUE AND UNKNOWN` is `UNKNOWN`.
3. **`OR` with `UNKNOWN`:** `TRUE OR UNKNOWN` is `TRUE` (short-circuits), whereas `FALSE OR UNKNOWN` is `UNKNOWN`.
4. **`NOT UNKNOWN`:** Negating `UNKNOWN` is still `UNKNOWN`! That single identity explains why `WHERE NOT (coupon = 'VIP')` still drops `NULL` rows.

> **Diagram:** `null-three-valued-filter` — WHERE keeps only TRUE, and `NULL != 'VIP'` is UNKNOWN. Ada `'VIP' != 'VIP'` → FALSE → dropped; Bob `'SAVE10' != 'VIP'` → TRUE → kept; Cat `NULL != 'VIP'` → UNKNOWN → dropped (the bug). The fix: Cat `NULL IS DISTINCT FROM 'VIP'` (`IS NOT 'VIP'` in SQLite) → TRUE → kept.

> **Analogy** 🛂
>
> **Picture it — border control and sealed boarding passes**
>
> Your passport number is a **Primary Key**: unique, mandatory, never blank. An airline ticket listing that passport number is a **Foreign Key**: the gate scanner refuses to issue a boarding pass referencing a passport that does not exist (`REFERENCES`), and immigration blocks cancelling a passport record while an active flight manifest depends on it (`ON DELETE RESTRICT`). Meanwhile, an unrecorded middle name (`NULL`) is a blank box on a paper form — asking whether two blank boxes have "the same middle name" cannot be answered Yes or No, only **Unknown**.

> **Interactive animation:** `t02-constraints-and-nulls`

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    coupon_code TEXT
) STRICT;

CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    total_cents INTEGER NOT NULL CHECK (total_cents > 0)
) STRICT;

INSERT INTO customers VALUES
    (1, 'ada@db.io', 'VIP'),
    (2, 'bob@db.io', 'SAVE10'),
    (3, 'cat@db.io', NULL);

-- Standard `!=` drops id=3 because (NULL != 'VIP') evaluates to UNKNOWN
SELECT id, email FROM customers WHERE coupon_code != 'VIP';
-- 2|bob@db.io

-- NULL-safe `IS NOT` (Postgres: `IS DISTINCT FROM`) keeps both SAVE10 and NULL
SELECT id, email FROM customers WHERE coupon_code IS NOT 'VIP';
-- 2|bob@db.io
-- 3|cat@db.io
```

- **Strength — Concurrency-proof invariants.** `UNIQUE` and `FOREIGN KEY` constraints hold even when 50 app servers race at the exact same microsecond — something application-layer `if not exists` checks can never guarantee.
- **Strength — Optimizer knowledge.** `NOT NULL` and `UNIQUE` tell the query planner when deduplication or null checks can be skipped altogether.
- **Weakness — Foreign-key write overhead.** Every child `INSERT` or parent `DELETE` checks the referenced index; always index foreign-key columns on child tables so parent deletes do not trigger full child-table scans!

> **Warning**
>
> In SQLite, `PRAGMA foreign_keys` defaults to `OFF` on every new connection for legacy backwards compatibility, so every new connection must turn it on. In PostgreSQL, foreign keys are always checked, but the child column does **not** get an index automatically (MySQL InnoDB does create one). An unindexed child foreign key turns a single parent `DELETE` into a full sequential scan of the child table while holding locks.

#### `NULL` Inside `CHECK` and `UNIQUE`

`WHERE` keeps a row only when the condition is `TRUE`. Constraints work the other way round, and this surprises many people:

1. **`CHECK` rejects a row only when the condition is `FALSE`.** `UNKNOWN` passes. So `CHECK (price > 0)` accepts `NULL`. If a price is required, write `NOT NULL` as well.
2. **`UNIQUE` treats every `NULL` as different.** The table can hold `(1, NULL)` twice, even with `UNIQUE (user_id, coupon)`.
3. **PostgreSQL 15+ can change rule 2** with `UNIQUE NULLS NOT DISTINCT (user_id, coupon)`. Then two `NULL`s count as equal.

```sql
-- PostgreSQL
CREATE TABLE p (price int CHECK (price > 0));
INSERT INTO p VALUES (NULL);                    -- accepted: NULL > 0 is UNKNOWN, not FALSE
SELECT count(*) FROM p;
-- 1

CREATE TABLE uses (user_id int, coupon text, UNIQUE NULLS NOT DISTINCT (user_id, coupon));
INSERT INTO uses VALUES (1, NULL);
INSERT INTO uses VALUES (1, NULL);
-- ERROR:  duplicate key value violates unique constraint "uses_user_id_coupon_key"
```

#### Column Types That Do Not Cause Trouble Later

1. **Time: use `timestamptz`, not `timestamp`.** `timestamptz` stores one exact moment and shows it in the reader's time zone. Plain `timestamp` stores only the digits, so nobody knows which time zone they meant.
2. **Text: use `text` in PostgreSQL.** `varchar(255)` is not faster. If a limit is a real rule, write `CHECK (length(name) <= 80)`, which is easier to change.
3. **IDs: use `bigint GENERATED ALWAYS AS IDENTITY` or `uuidv7()`.** A 4-byte `int` runs out at `2,147,483,647` rows. Changing the type later rewrites the whole table.
4. **Fixed lists of values: use `text` + `CHECK`, or a small lookup table.** A PostgreSQL `ENUM` can get new values, but removing one means building a new type.
5. **UUIDs: use the native `uuid` type (16 bytes),** never a 36-character string.

```sql
-- PostgreSQL: the same text, inserted by a session in New York
SET timezone = 'America/New_York';
CREATE TABLE meeting (plain timestamp, tz timestamptz);
INSERT INTO meeting VALUES ('2026-07-01 09:00', '2026-07-01 09:00');

SET timezone = 'Asia/Kolkata';
SELECT * FROM meeting;
-- 2026-07-01 09:00:00|2026-07-01 18:30:00+05:30
-- `plain` still says 09:00, which is wrong for a reader in India. `tz` is the correct moment.
```

### Questions

1. Enforcing Non-Negative Balances and Referential Integrity Against Concurrent App Bugs

```text
Scenario: An order service inserts orders for customers. Bugs or race conditions occasionally pass:
  1. A non-existent `customer_id = 999` (orphan order).
  2. A negative `total_cents = -500`.
  3. Two concurrent signups with the same `email = 'ada@db.io'`.
Compare application-only pre-checks against declarative relational constraints.
```

#### 1. Baseline: Unconstrained Table + Application `SELECT` Pre-Checks **TOCTOU Race & Orphan Rows**

Without `UNIQUE`, `CHECK`, and `REFERENCES`, concurrent requests pass application `SELECT` checks simultaneously and persist duplicate emails, orphan orders, and negative totals.

```sql
-- Baseline anti-pattern: zero constraints — accepts duplicates, orphans, and negative amounts!
CREATE TABLE customers_loose (id INTEGER, email TEXT);
CREATE TABLE orders_loose (id INTEGER, customer_id INTEGER, total_cents INTEGER);

INSERT INTO customers_loose VALUES (1, 'ada@db.io'), (2, 'ada@db.io');
INSERT INTO orders_loose VALUES (101, 999, -500);

SELECT COUNT(*) FROM customers_loose WHERE email = 'ada@db.io';
-- 2
SELECT customer_id, total_cents FROM orders_loose;
-- 999|-500
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE customers_loose (id INTEGER, email TEXT);
CREATE TABLE orders_loose (id INTEGER, customer_id INTEGER, total_cents INTEGER);
INSERT INTO customers_loose VALUES (1, 'ada@db.io'), (2, 'ada@db.io');
INSERT INTO orders_loose VALUES (101, 999, -500);
""")
print(con.execute("SELECT COUNT(*) FROM customers_loose").fetchone()[0])  # 2
print(con.execute("SELECT * FROM orders_loose").fetchall())  # [(101, 999, -500)]
# Failure: corrupted domain state silently committed to disk.
```

#### 2. Optimal: Declarative `UNIQUE`, `REFERENCES`, and `CHECK` **100% Engine-Guarded**

Let the storage engine enforce uniqueness, parent existence, and positive amounts atomically inside the B-Tree and constraint layer.

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    total_cents INTEGER NOT NULL CHECK (total_cents > 0)
) STRICT;

INSERT INTO customers VALUES (1, 'ada@db.io');
INSERT INTO orders VALUES (101, 1, 4900);

SELECT c.email, o.total_cents
FROM orders o
JOIN customers c ON c.id = o.customer_id;
-- ada@db.io|4900
-- Duplicate email -> UNIQUE constraint failed: customers.email
-- customer_id=999 -> FOREIGN KEY constraint failed
-- total_cents=-500 -> CHECK constraint failed: total_cents > 0
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")
con.executescript("""
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    total_cents INTEGER NOT NULL CHECK (total_cents > 0)
) STRICT;
INSERT INTO customers VALUES (1, 'ada@db.io');
""")

for label, sql in [
    ("dup-email", "INSERT INTO customers VALUES (2, 'ada@db.io')"),
    ("orphan-fk", "INSERT INTO orders VALUES (101, 999, 1500)"),
    ("neg-total", "INSERT INTO orders VALUES (102, 1, -500)"),
]:
    try:
        con.execute(sql)
    except sqlite3.IntegrityError as err:
        print(f"{label}: {err}")
# dup-email: UNIQUE constraint failed: customers.email
# orphan-fk: FOREIGN KEY constraint failed
# neg-total: CHECK constraint failed: total_cents > 0
```

> **Interactive animation:** `q02-schema-constraints`

2. Fixing Missing Rows Caused by `NULL` Three-Valued Logic

```text
Scenario: Marketing wants all customers who are NOT on the `'VIP'` coupon tier so they can send a promo email.
Rows: (1, 'ada@db.io', 'VIP'), (2, 'bob@db.io', 'SAVE10'), (3, 'cat@db.io', NULL).
Expected recipients: Bob ('SAVE10') AND Cat (NULL — no coupon yet!).
```

#### 1. Baseline: Naive Inequality `WHERE coupon_code != 'VIP'` **Drops NULL Customers**

`NULL != 'VIP'` evaluates to `UNKNOWN`, silently dropping every customer who has never entered a coupon.

```sql
-- Assume customers(id, email, coupon_code) from above
SELECT id, email
FROM customers
WHERE coupon_code != 'VIP';
-- 2|bob@db.io
-- Bug: Cat (id=3, coupon_code=NULL) was excluded!
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE customers (id INTEGER PRIMARY KEY, email TEXT, coupon_code TEXT)")
con.executemany(
    "INSERT INTO customers VALUES (?, ?, ?)",
    [(1, "ada@db.io", "VIP"), (2, "bob@db.io", "SAVE10"), (3, "cat@db.io", None)],
)
print(con.execute("SELECT email FROM customers WHERE coupon_code != 'VIP'").fetchall())
# [('bob@db.io',)]
```

#### 2. Optimal: NULL-Aware Distinctness (`IS NOT` / `IS DISTINCT FROM`) **Preserves NULLs Cleanly**

Use `coupon_code IS DISTINCT FROM 'VIP'` (standard SQL, PostgreSQL, and SQLite 3.39+), the older SQLite spelling `coupon_code IS NOT 'VIP'`, MySQL's `NOT (coupon_code <=> 'VIP')`, or an explicit `(coupon_code IS NULL OR coupon_code != 'VIP')` predicate.

```sql
-- NULL-safe distinctness treats NULL as distinct from 'VIP' -> returns TRUE
SELECT id, email
FROM customers
WHERE coupon_code IS NOT 'VIP'
ORDER BY id;
-- 2|bob@db.io
-- 3|cat@db.io
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE customers (id INTEGER PRIMARY KEY, email TEXT, coupon_code TEXT)")
con.executemany(
    "INSERT INTO customers VALUES (?, ?, ?)",
    [(1, "ada@db.io", "VIP"), (2, "bob@db.io", "SAVE10"), (3, "cat@db.io", None)],
)
rows = con.execute(
    "SELECT email FROM customers WHERE coupon_code IS NOT 'VIP' ORDER BY id"
).fetchall()
print([r[0] for r in rows])  # ['bob@db.io', 'cat@db.io']
```

---

<a id="3-core-sql-and-logical-query-execution-order"></a>

## 3. Core SQL & Logical Query Execution Order

### Theory

- **Lexical First Clause** `SELECT ...` <!-- ok -->
- **Logical First Clause** `FROM / JOIN` <!-- great -->
- **Alias Visibility** `ORDER BY (Yes) / WHERE (No)` <!-- ok -->
- **Atomic Write-and-Read** `UPSERT ... RETURNING` <!-- great -->

SQL reads like English prose starting with `SELECT`, which tricks developers into thinking `SELECT` runs first. In reality, **every SQL engine evaluates clauses in a strict eight-stage relational pipeline starting at `FROM`** — which immediately explains scoping rules for column aliases, aggregates, window functions, and `LIMIT`.

1. **Step 1 — `FROM` and `JOIN`:** Assemble the initial working relation from base tables, views, or CTEs, evaluating `ON` join conditions.
2. **Step 2 — `WHERE`:** Filter individual input rows where the predicate is strictly `TRUE`. Because `SELECT` and `GROUP BY` have **not happened yet**, `WHERE` cannot reference `SELECT` column aliases, aggregate functions (`SUM()`), or window functions (`ROW_NUMBER()`).
3. **Step 3 — `GROUP BY`:** Collapse surviving rows into one group per distinct combination of grouping expressions.
4. **Step 4 — `HAVING`:** Filter entire groups *after* aggregation (`HAVING COUNT(*) >= 3`).
5. **Step 5 — `WINDOW` / `SELECT`:** Compute window functions (`OVER (...)`) and project the output columns and `SELECT` aliases.
6. **Step 6 — `DISTINCT`:** Eliminate duplicate projected rows.
7. **Step 7 — `ORDER BY`:** Sort the projected rows (`SELECT` aliases *are* visible here because Step 5 already ran!). Without `ORDER BY`, row order in a relation is undefined and can change after `VACUUM` or parallel scans.
8. **Step 8 — `LIMIT` / `OFFSET` (`FETCH FIRST`):** Slice the final sorted stream.
9. **Modern Single-Trip DML (`ON CONFLICT` & `RETURNING`):** `INSERT ... ON CONFLICT (key) DO UPDATE SET ... RETURNING ...` performs an atomic **Upsert** and sends back the changed row in **one** network round-trip, with no race in the application. This syntax comes from PostgreSQL and SQLite; it is not standard SQL. MySQL writes it as `INSERT ... ON DUPLICATE KEY UPDATE` and has no `RETURNING`. The standard statement is `MERGE` (covered below).

> **Diagram:** `sql-logical-order` — SELECT is written first but runs fifth. As written: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT. As run: 1 FROM → 2 WHERE → 3 GROUP BY → 4 HAVING → 5 SELECT (the alias `rev_cents` is created) → 6 DISTINCT → 7 ORDER BY (the alias works) → 8 LIMIT.

```text
Example 1: Logical Evaluation Pipeline of a Revenue Query

Written SQL:
  SELECT region, SUM(cents) AS rev_cents     -- [5] Project columns & create alias `rev_cents`
  FROM invoices                              -- [1] Load `invoices` relation
  WHERE status = 'paid'                      -- [2] Keep only paid rows (`rev_cents` does NOT exist yet!)
  GROUP BY region                            -- [3] Bucket paid rows by `region`
  HAVING SUM(cents) >= 10000                 -- [4] Keep buckets with total >= $100
  ORDER BY rev_cents DESC                    -- [7] Sort (`rev_cents` DOES exist now!)
  LIMIT 5;                                   -- [8] Emit top 5 rows
```

> **Analogy** 🏭
>
> **Picture it — a fruit packing line**
>
> Crates arrive at the loading dock (`FROM`). Bruised apples are tossed out (`WHERE`) **before** apples are boxed by orchard (`GROUP BY`) and underweight boxes are rejected (`HAVING`). Only near the end does the printer stick a shipping label on each box (`SELECT ... AS label`), sort labelled boxes onto pallets (`ORDER BY label`), and load the first five onto the van (`LIMIT 5`). Asking the `WHERE` inspector at the front door to read a shipping label that gets printed three stations downstream is physically impossible.

> **Interactive animation:** `t03-logical-sql-order`

```sql
CREATE TABLE inventory (
    sku TEXT PRIMARY KEY,
    qty INTEGER NOT NULL CHECK (qty >= 0)
) STRICT;

INSERT INTO inventory VALUES ('SSD-1TB', 10);

-- Atomic UPSERT + RETURNING updates existing stock and returns the new row in 1 statement
INSERT INTO inventory (sku, qty) VALUES ('SSD-1TB', 5)
ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty
RETURNING sku, qty;
-- SSD-1TB|15

-- Same statement inserts cleanly when the key does not exist yet
INSERT INTO inventory (sku, qty) VALUES ('RAM-32G', 8)
ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty
RETURNING sku, qty;
-- RAM-32G|8
```

- **Strength — Single-statement atomicity.** `INSERT ... ON CONFLICT DO UPDATE RETURNING` eliminates `SELECT`-then-`INSERT` race conditions and halves network round-trips.
- **Strength — Optimizer freedom.** Although the *logical* result must match Steps 1–8, the optimizer is free to push safe filters down or merge steps physically whenever results remain identical.
- **Weakness — Silent instability without `ORDER BY`.** `SELECT * FROM tasks LIMIT 10` returns arbitrary physical heap order that silently shifts whenever rows are updated or vacuumed.

> **Warning**
>
> Never paginate or test against `LIMIT` without a **unique, deterministic `ORDER BY`** (for example, `ORDER BY created_at DESC, id DESC`). If 50 rows share the same `created_at` second, tie-breaking without `, id DESC` causes rows to duplicate or vanish across pages.

#### `MERGE` and the Newer `RETURNING` Forms (PostgreSQL)

1. **`MERGE`** compares a source with a target table and runs a different action for each case: `UPDATE`, `DELETE`, or `INSERT`. It is standard SQL, and it is a good fit for syncing a batch file into a table.
2. **`MERGE` is not a safe upsert under concurrency.** Two sessions can both see "not matched" and both insert; one then fails with a unique violation. For single-row upserts under load, stay with `ON CONFLICT`.
3. **`RETURNING old.*, new.*` (PostgreSQL 18+)** gives the values before and after the change in one statement. This is useful for audit logs, and `old.sku IS NULL` tells you that the row was inserted, not updated.
4. **`ON CONFLICT DO SELECT` (PostgreSQL 19+)** returns the row that is already there without changing it (see question 3).

```sql
-- PostgreSQL 18+
CREATE TABLE inventory (sku text PRIMARY KEY, qty int NOT NULL CHECK (qty >= 0));
INSERT INTO inventory VALUES ('SSD-1TB', 10);

UPDATE inventory SET qty = qty - 3 WHERE sku = 'SSD-1TB'
RETURNING old.qty AS before, new.qty AS after;
-- 10|7

INSERT INTO inventory VALUES ('SSD-1TB', 5), ('RAM-32G', 8)
ON CONFLICT (sku) DO UPDATE SET qty = inventory.qty + excluded.qty
RETURNING sku, old.qty, new.qty, old.sku IS NULL AS inserted;
-- SSD-1TB|7|12|f
-- RAM-32G||8|t

-- Sync a delivery list: sell out 12 SSDs, add a new GPU
MERGE INTO inventory t
USING (VALUES ('SSD-1TB', -12), ('GPU-24G', 2)) AS s(sku, delta) ON t.sku = s.sku
WHEN MATCHED AND t.qty + s.delta = 0 THEN DELETE
WHEN MATCHED THEN UPDATE SET qty = t.qty + s.delta
WHEN NOT MATCHED THEN INSERT VALUES (s.sku, s.delta)
RETURNING merge_action(), t.sku;
-- DELETE|SSD-1TB
-- INSERT|GPU-24G
```

### Questions

1. Atomic Idempotent Stock Upsert Without Check-Then-Act Race Conditions

```text
Scenario: Warehouse scanners emit `(sku, delta_qty)` events concurrently.
  - If `sku` is new, insert `(sku, delta_qty)`.
  - If `sku` exists, add `delta_qty` to existing `qty` and return the updated `(sku, qty)` immediately.
Compare a 2-step `SELECT` + `INSERT/UPDATE` flow against `ON CONFLICT DO UPDATE RETURNING`.
```

#### 1. Baseline: Two-Query Check-Then-Act (`SELECT` Then `INSERT`/`UPDATE`) **2 RTTs + Duplicate Key Race**

If two workers check a brand-new SKU simultaneously, both see `None` and both execute `INSERT`, causing one worker to crash with a `UNIQUE` violation.

```sql
-- Baseline anti-pattern: Round-trip 1 checks existence
SELECT qty FROM inventory WHERE sku = 'NVME-2TB';
-- (0 rows returned to both concurrent workers A and B)

-- Round-trip 2: Worker A succeeds; Worker B crashes with UNIQUE constraint failed!
INSERT INTO inventory (sku, qty) VALUES ('NVME-2TB', 12);
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE inventory (sku TEXT PRIMARY KEY, qty INTEGER NOT NULL)")


def upsert_naive(sku, delta):
    row = con.execute("SELECT qty FROM inventory WHERE sku = ?", (sku,)).fetchone()
    # Race window here: another connection can INSERT the same SKU before our next line!
    if row is None:
        con.execute("INSERT INTO inventory VALUES (?, ?)", (sku, delta))
        return (sku, delta)
    new_qty = row[0] + delta
    con.execute("UPDATE inventory SET qty = ? WHERE sku = ?", (new_qty, sku))
    return (sku, new_qty)


print(upsert_naive("NVME-2TB", 12))  # ('NVME-2TB', 12)
print(upsert_naive("NVME-2TB", 4))   # ('NVME-2TB', 16)
# Cost: 2–3 SQL round-trips and unsafe under concurrent writers without explicit retries.
```

#### 2. Optimal: Single Atomic `INSERT ... ON CONFLICT DO UPDATE RETURNING` **1 RTT, Race-Free**

Use `excluded.qty` inside `ON CONFLICT(sku) DO UPDATE` to reference the proposed row and `RETURNING` to read the post-update state atomically.

```sql
CREATE TABLE inventory (
    sku TEXT PRIMARY KEY,
    qty INTEGER NOT NULL CHECK (qty >= 0)
) STRICT;

INSERT INTO inventory (sku, qty) VALUES ('NVME-2TB', 12)
ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty
RETURNING sku, qty;
-- NVME-2TB|12

INSERT INTO inventory (sku, qty) VALUES ('NVME-2TB', 4)
ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty
RETURNING sku, qty;
-- NVME-2TB|16
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE inventory (sku TEXT PRIMARY KEY, qty INTEGER NOT NULL CHECK (qty >= 0)) STRICT")


def upsert_atomic(sku, delta):
    return con.execute(
        """
        INSERT INTO inventory (sku, qty) VALUES (?, ?)
        ON CONFLICT(sku) DO UPDATE SET qty = inventory.qty + excluded.qty
        RETURNING sku, qty
        """,
        (sku, delta),
    ).fetchone()


print(upsert_atomic("NVME-2TB", 12))  # ('NVME-2TB', 12)
print(upsert_atomic("NVME-2TB", 4))   # ('NVME-2TB', 16)
# Cost: 1 SQL round-trip, atomic B-Tree upsert, zero race window.
```

> **Interactive animation:** `q03-atomic-upsert`

2. Filtering by a Computed Expression Without Breaking Logical Execution Order

```text
Scenario: Each product has `(name, revenue_cents, cost_cents)`. You need products whose `margin_pct`
  `ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1)` is at least `40.0`, sorted descending.
Show why referencing `WHERE margin_pct >= 40.0` fails in standard SQL and how a CTE solves it cleanly.
```

#### 1. Baseline: Duplicating the Complex Formula Across `SELECT`, `WHERE`, and `ORDER BY` **Fragile & Error-Prone**

Because `WHERE` executes at Step 2 before `SELECT` defines aliases at Step 5, developers often copy-paste the arithmetic formula twice, risking drift when business logic changes.

```sql
CREATE TABLE products (name TEXT, revenue_cents INTEGER, cost_cents INTEGER);
INSERT INTO products VALUES ('Keyboard', 10000, 5200), ('Cable', 2000, 1500), ('Monitor', 30000, 15000);

-- Duplicated formula in both SELECT and WHERE because `WHERE` runs before `SELECT` aliases exist
SELECT name,
       ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1) AS margin_pct
FROM products
WHERE ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1) >= 40.0
ORDER BY margin_pct DESC;
-- Monitor|50.0
-- Keyboard|48.0
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE products (name TEXT, revenue_cents INTEGER, cost_cents INTEGER);
INSERT INTO products VALUES ('Keyboard', 10000, 5200), ('Cable', 2000, 1500), ('Monitor', 30000, 15000);
""")
rows = con.execute("""
SELECT name, ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1) AS margin_pct
FROM products
WHERE ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1) >= 40.0
ORDER BY margin_pct DESC
""").fetchall()
print(rows)  # [('Monitor', 50.0), ('Keyboard', 48.0)]
```

#### 2. Optimal: Project Once in a CTE (`WITH`), Filter Cleanly in Outer `WHERE` **DRY & Planner-Inlined**

Define `margin_pct` once inside a Common Table Expression so the outer query's `FROM` step sees `margin_pct` as a first-class column. Modern optimizers inline non-recursive CTEs at zero extra runtime cost.

```sql
WITH Margins AS (
    SELECT name,
           ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1) AS margin_pct
    FROM products
)
SELECT name, margin_pct
FROM Margins
WHERE margin_pct >= 40.0
ORDER BY margin_pct DESC;
-- Monitor|50.0
-- Keyboard|48.0
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE products (name TEXT, revenue_cents INTEGER, cost_cents INTEGER);
INSERT INTO products VALUES ('Keyboard', 10000, 5200), ('Cable', 2000, 1500), ('Monitor', 30000, 15000);
""")
rows = con.execute("""
WITH Margins AS (
    SELECT name, ROUND((revenue_cents - cost_cents) * 100.0 / revenue_cents, 1) AS margin_pct
    FROM products
)
SELECT name, margin_pct FROM Margins WHERE margin_pct >= 40.0 ORDER BY margin_pct DESC
""").fetchall()
print(rows)  # [('Monitor', 50.0), ('Keyboard', 48.0)]
```

3. Get-or-Create a Tag: Why Does `ON CONFLICT DO NOTHING RETURNING` Return No Row?

```text
Scenario: Your API creates tags on demand and needs the tag id. The code runs
  INSERT INTO tags (name) VALUES (?) ON CONFLICT (name) DO NOTHING RETURNING id
The first request works. Every later request for the same tag crashes with
  "Cannot read properties of undefined (reading 'id')".
Explain why, and return the id in every case.
```

#### 1. Baseline: `DO NOTHING RETURNING id` **Second Caller Gets 0 Rows**

`RETURNING` lists only the rows that this statement inserted or updated. `DO NOTHING` touched no row, so there is nothing to return. The tag exists, but the caller does not get its id.

```javascript
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)");

const insert = db.prepare(
    "INSERT INTO tags (name) VALUES (?) ON CONFLICT (name) DO NOTHING RETURNING id"
);
console.log(insert.get("sql")?.id); // 1
console.log(insert.get("sql")?.id); // undefined  <-- the row exists, but this statement did not touch it
```

#### 2. Optimal: Fall Back to `SELECT` (or `DO SELECT` in PostgreSQL 19) **Always Returns the Id**

Try the insert first, and read the row only when the insert returned nothing. Do not do it the other way round: `SELECT` first and `INSERT` second is the race from question 1. A no-op `DO UPDATE SET name = excluded.name` also returns the id, but it writes a new row version and takes a lock on every read.

```javascript
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)");

const insert = db.prepare("INSERT INTO tags (name) VALUES (?) ON CONFLICT (name) DO NOTHING RETURNING id");
const select = db.prepare("SELECT id FROM tags WHERE name = ?");

function getOrCreateTag(name) {
    // Insert first. Only the caller that lost pays for a second query.
    return (insert.get(name) ?? select.get(name)).id;
}

console.log(getOrCreateTag("sql"), getOrCreateTag("sql"), getOrCreateTag("raft")); // 1 1 2
```

```sql
-- PostgreSQL 19+: one statement, no extra row version
INSERT INTO inventory VALUES ('SSD-1TB', 0) ON CONFLICT (sku) DO SELECT RETURNING sku, qty;
-- SSD-1TB|12
```

---

<a id="4-joins-subqueries-and-set-operations"></a>

## 4. Joins, Subqueries & Set Operations

### Theory

- **`INNER JOIN`** `Matching Pairs Only` <!-- good -->
- **`LEFT JOIN`** `All Left + NULL-Padded Right` <!-- good -->
- **`EXISTS` / `NOT EXISTS`** `NULL-Safe Semi/Anti-Join` <!-- great -->
- **`NOT IN (nullable)`** `Returns 0 Rows on Any NULL!` <!-- bad -->

Normalized schemas store each fact in one table; **joins** reassemble related facts horizontally at query time, while **set operations** (`UNION ALL`, `INTERSECT`, `EXCEPT`) combine compatible row streams vertically.

1. **`INNER JOIN`:** Emits a combined row for every pair `(L, R)` where the `ON` predicate evaluates to `TRUE`. Unmatched rows on either side disappear. Note that if `L` has 1 row and `R` has 4 matching rows, `INNER JOIN` emits **4 rows** (**fan-out** — a classic cause of inflated `SUM()` totals when joining two 1:N tables together!).
2. **`LEFT OUTER JOIN` (`LEFT JOIN`):** Emits every row from the left table at least once; when zero right rows match `ON`, the engine pads all right-side columns with `NULL`.
3. **`ON` vs `WHERE` Placement Rule on Outer Joins:** Putting a right-table filter like `WHERE p.created_date >= '2026-04-01'` *after* a `LEFT JOIN` destroys the outer join! Unmatched left rows have `p.created_date = NULL`, so `WHERE` evaluates `UNKNOWN` and discards them — silently turning your `LEFT JOIN` into an `INNER JOIN`. Right-side filters that should preserve unmatched left rows belong inside `ON`.
4. **Semi-Join (`EXISTS`) & Anti-Join (`NOT EXISTS`):** Unlike `INNER JOIN`, `EXISTS` never duplicates left rows even if 1,000 right rows match, and stops probing the inner index on the **first** match. Unlike `NOT IN`, `NOT EXISTS` uses boolean existence (`TRUE` / `FALSE`) and is completely immune to `NULL` values in the subquery.
5. **Set Operations (`UNION ALL` vs `UNION`, `INTERSECT`, `EXCEPT`):** `UNION` sorts or hashes the entire combined result to remove duplicates (`O(N log N)` or `O(N)` memory). Reach for **`UNION ALL`** by default (`O(N)` streaming concatenation with zero sort overhead) unless you specifically require cross-branch deduplication.

> **Diagram:** `join-types-same-tables` — INNER drops Bob and Cleo, LEFT keeps them, EXISTS lists Ada once. Users Ada, Bob, Cleo; purchases #10 and #11 both belong to Ada. INNER JOIN → `Ada | #10`, `Ada | #11` (2 rows). LEFT JOIN → the same 2 rows plus `Bob | NULL`, `Cleo | NULL` (4 rows). EXISTS → Ada, once. NOT EXISTS → Bob, Cleo.

> **Diagram:** `join-fan-out` — Joining two child tables multiplies the rows. Ada has 2 orders (`100`, `50`) and 3 tickets → the join has 2 × 3 = 6 rows → `SUM(orders)` says 450. Aggregate each child first → 150.

```text
Example 1: Why `WHERE id NOT IN (1, NULL)` Always Returns ZERO Rows

Suppose `purchases.user_id` contains `[1, NULL]` (e.g. a guest checkout row):
  User 2 checks: `2 NOT IN (1, NULL)`
  Rewritten by SQL standard as: `(2 != 1) AND (2 != NULL)`
                               = `TRUE     AND UNKNOWN`
                               = `UNKNOWN`  ==> WHERE discards User 2 (and EVERY other user)!

Compare `NOT EXISTS`:
  `NOT EXISTS (SELECT 1 FROM purchases p WHERE p.user_id = 2)`
  Subquery finds 0 rows where `p.user_id = 2` ==> `EXISTS` is FALSE ==> `NOT EXISTS` is TRUE!
```

> **Analogy** 🎟️
>
> **Picture it — the conference roster and badge check-in**
>
> **`INNER JOIN`** lists only registrants who have checked in at the desk (one line per badge scan). **`LEFT JOIN`** prints the entire registered roster and leaves the scan-time column blank (`NULL`) for no-shows. **`EXISTS`** simply ticks a registrant's name once if they scanned in at least once — even if they walked through the turnstile ten times.

> **Interactive animation:** `t04-join-mechanics`

```sql
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE purchases (id INTEGER PRIMARY KEY, user_id INTEGER, created_date TEXT);

INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO purchases VALUES (10, 1, '2026-03-01'), (11, 1, '2026-04-05'), (12, NULL, '2026-04-06');

-- Preserves zero-order users by placing the date filter in `ON` and counting `p.id` (not `*`!)
SELECT u.name, COUNT(p.id) AS april_orders
FROM users u
LEFT JOIN purchases p
       ON p.user_id = u.id
      AND p.created_date >= '2026-04-01'
GROUP BY u.id, u.name
ORDER BY u.id;
-- Ada|1
-- Bob|0
-- Cleo|0
```

- **Strength — `EXISTS` short-circuiting.** Checking whether a user has *any* order among 50,000 stops after the very first B-Tree index hit instead of scanning and counting all 50,000 rows (`SELECT COUNT(*) > 0` anti-pattern).
- **Strength — `UNION ALL` zero-copy streaming.** Appending partitioned or archived tables streams tuples immediately without buffering or sorting.
- **Weakness — Chained 1:N join fan-out.** Joining `users` to `orders` (3 rows) *and* `support_tickets` (4 rows) in the same query multiplies into `3 × 4 = 12` rows for that user, corrupting `SUM(orders.total)`. Aggregate each child table in its own CTE first, then join!

> **Warning**
>
> In a `LEFT JOIN` summary query, always write **`COUNT(right_table.pk)`**, never `COUNT(*)`. Because an unmatched left row still emits one NULL-padded tuple, `COUNT(*)` reports `1` order for a customer who actually placed **`0`** orders!

#### `LATERAL`: A Subquery That Can See the Row Beside It

1. A normal subquery in `FROM` cannot use columns of the tables next to it. With **`LATERAL`** it can. Read it as a `for` loop: "for each left row, run this subquery".
2. It is the fastest way to get **the newest N rows per group** when there are few groups and an index on `(group, sort column)`. The engine reads only N index entries for each group.
3. A window function (`ROW_NUMBER()`) must read and number **all** rows of all groups first. With 300,000 tickets and 3 regions, that is 300,000 rows against 6.
4. PostgreSQL, MySQL 8, and Oracle support `LATERAL`. SQL Server calls it `CROSS APPLY`. SQLite does not have it.

```sql
-- PostgreSQL, table `tickets` with 300,000 rows and an index on (region, created_at)
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT r.region, t.id, t.created_at
FROM (VALUES ('ap'), ('eu'), ('us')) AS r(region)
CROSS JOIN LATERAL (
    SELECT id, created_at FROM tickets
    WHERE region = r.region
    ORDER BY created_at DESC LIMIT 2
) t;
-- Nested Loop (actual rows=6.00 loops=1)
--   ->  Values Scan on "*VALUES*" (actual rows=3.00 loops=1)
--   ->  Limit (actual rows=2.00 loops=3)
--         ->  Index Scan Backward using idx_region_created on tickets (actual rows=2.00 loops=3)
```

> **Warning**
>
> PostgreSQL 19 can finally run `NOT IN (subquery)` as a fast anti-join, but only when it can prove that no `NULL` is possible, for example because both columns are `NOT NULL`. The wrong result with `NULL` values stays the same, because the SQL standard requires it. Keep writing `NOT EXISTS`.

### Questions

1. Finding Customers With Zero Purchases (`NOT IN` NULL Trap vs `NOT EXISTS` Anti-Join)

```text
Scenario: Find all registered users who have never made a purchase.
Data: `users` = [(1, 'Ada'), (2, 'Bob'), (3, 'Cleo')];
      `purchases(id, user_id)` = [(10, 1), (12, NULL)]  (row 12 is an anonymous guest checkout).
Compare `WHERE id NOT IN (SELECT user_id FROM purchases)` against `NOT EXISTS`.
```

#### 1. Baseline: `WHERE id NOT IN (SELECT ...)` **Returns Empty Set on Single NULL!**

A single `NULL` in `purchases.user_id` turns `x NOT IN (1, NULL)` into `UNKNOWN` for every non-matching `x`, causing the query to return **zero rows**.

```sql
-- Assume users and purchases tables from above (where purchase 12 has user_id = NULL)
SELECT name
FROM users
WHERE id NOT IN (SELECT user_id FROM purchases);
-- (0 rows returned! Both Bob and Cleo silently vanish!)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE purchases (id INTEGER PRIMARY KEY, user_id INTEGER);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO purchases VALUES (10, 1), (12, NULL);
""")
buggy = con.execute("SELECT name FROM users WHERE id NOT IN (SELECT user_id FROM purchases)").fetchall()
print(buggy)  # []
```

#### 2. Optimal: `NOT EXISTS` Anti-Join **NULL-Safe & Short-Circuit Indexed Probe**

`NOT EXISTS` checks whether at least one matching row exists per user via an index probe on `purchases(user_id)`, ignoring unrelated `NULL` rows completely.

```sql
SELECT u.name
FROM users u
WHERE NOT EXISTS (
    SELECT 1
    FROM purchases p
    WHERE p.user_id = u.id
)
ORDER BY u.id;
-- Bob
-- Cleo
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE purchases (id INTEGER PRIMARY KEY, user_id INTEGER);
CREATE INDEX idx_purchases_user ON purchases(user_id);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO purchases VALUES (10, 1), (12, NULL);
""")
fixed = con.execute("""
SELECT u.name
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM purchases p WHERE p.user_id = u.id)
ORDER BY u.id
""").fetchall()
print([r[0] for r in fixed])  # ['Bob', 'Cleo']
```

> **Interactive animation:** `q04-anti-join-null-trap`

2. Preserving Zero-Count Left Rows When Filtering a `LEFT JOIN`

```text
Scenario: Produce an April activity report showing EVERY user and their order count since `2026-04-01`
(including `0` for users with no April orders).
Compare placing `p.created_date >= '2026-04-01'` in `WHERE` versus in `LEFT JOIN ... ON`.
```

#### 1. Baseline: Right-Table Filter in `WHERE` **Destroys Outer Join -> Drops Zero-Order Users**

Filtering `p.created_date` in `WHERE` discards NULL-padded outer-join rows, omitting Bob and Cleo from the report entirely.

```sql
-- Buggy: WHERE runs AFTER LEFT JOIN and discards rows where p.created_date is NULL
SELECT u.name, COUNT(p.id) AS april_orders
FROM users u
LEFT JOIN purchases p ON p.user_id = u.id
WHERE p.created_date >= '2026-04-01'
GROUP BY u.id, u.name;
-- Ada|1
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE purchases (id INTEGER PRIMARY KEY, user_id INTEGER, created_date TEXT);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO purchases VALUES (10, 1, '2026-03-01'), (11, 1, '2026-04-05');
""")
print(con.execute("""
SELECT u.name, COUNT(p.id)
FROM users u LEFT JOIN purchases p ON p.user_id = u.id
WHERE p.created_date >= '2026-04-01'
GROUP BY u.id
""").fetchall())  # [('Ada', 1)]
```

#### 2. Optimal: Right-Table Filter Inside `LEFT JOIN ... ON` **Preserves All Users With Exact Zeroes**

Evaluating the date predicate during the join step (`ON`) pads non-April or zero-order users with `NULL` right columns, which `COUNT(p.id)` tallies accurately as `0`.

```sql
SELECT u.name, COUNT(p.id) AS april_orders
FROM users u
LEFT JOIN purchases p
       ON p.user_id = u.id
      AND p.created_date >= '2026-04-01'
GROUP BY u.id, u.name
ORDER BY u.id;
-- Ada|1
-- Bob|0
-- Cleo|0
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE purchases (id INTEGER PRIMARY KEY, user_id INTEGER, created_date TEXT);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO purchases VALUES (10, 1, '2026-03-01'), (11, 1, '2026-04-05');
""")
print(con.execute("""
SELECT u.name, COUNT(p.id)
FROM users u
LEFT JOIN purchases p ON p.user_id = u.id AND p.created_date >= '2026-04-01'
GROUP BY u.id
ORDER BY u.id
""").fetchall())  # [('Ada', 1), ('Bob', 0), ('Cleo', 0)]
```

3. Combining Disjoint Active and Archived Partitions (`UNION` vs `UNION ALL`)

```text
Scenario: Audit logs older than 90 days move to `archived_events` (`id <= 101`), while current logs live
in `active_events` (`id >= 102`). Stream all events for user timeline display.
Compare `UNION` against `UNION ALL`.
```

#### 1. Baseline: `UNION` **Redundant O(N log N) Dedup Sort**

`UNION` forces the executor to buffer and sort/hash every row across both tables to remove duplicates that cannot exist across disjoint ID ranges.

```sql
CREATE TABLE active_events (id INTEGER, kind TEXT);
CREATE TABLE archived_events (id INTEGER, kind TEXT);
INSERT INTO archived_events VALUES (101, 'signup');
INSERT INTO active_events VALUES (102, 'login'), (103, 'checkout');

-- Forces extra COMPOUND SUBQUERIES deduplication temp B-Tree / hash pass
SELECT id, kind FROM archived_events
UNION
SELECT id, kind FROM active_events;
-- 101|signup
-- 102|login
-- 103|checkout
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE active_events (id INTEGER, kind TEXT);
CREATE TABLE archived_events (id INTEGER, kind TEXT);
INSERT INTO archived_events VALUES (101, 'signup');
INSERT INTO active_events VALUES (102, 'login'), (103, 'checkout');
""")
plan = con.execute("EXPLAIN QUERY PLAN SELECT id, kind FROM archived_events UNION SELECT id, kind FROM active_events").fetchall()
# Exact plan text differs between SQLite versions, but the extra temp B-Tree is always there
print(any("TEMP B-TREE" in row[3] for row in plan))  # True
```

#### 2. Optimal: `UNION ALL` **O(N) Zero-Temp-Tree Streaming**

`UNION ALL` streams tuples directly from both scans without allocating any temporary deduplication B-Tree or hash table.

```sql
SELECT id, kind FROM archived_events
UNION ALL
SELECT id, kind FROM active_events;
-- 101|signup
-- 102|login
-- 103|checkout
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE active_events (id INTEGER, kind TEXT);
CREATE TABLE archived_events (id INTEGER, kind TEXT);
INSERT INTO archived_events VALUES (101, 'signup');
INSERT INTO active_events VALUES (102, 'login'), (103, 'checkout');
""")
plan = con.execute("EXPLAIN QUERY PLAN SELECT id, kind FROM archived_events UNION ALL SELECT id, kind FROM active_events").fetchall()
print(any("TEMP B-TREE" in row[3] for row in plan))  # False  <-- both scans simply stream
```

4. Why Did Revenue Triple After Someone Added a Second `JOIN`?

```text
Scenario: A customer report joined `users` to `orders` and was correct for a year. Then a developer added
  LEFT JOIN tickets t ON t.user_id = u.id
to show the number of support tickets. Now Ada's revenue is 450 instead of 150.
Ada has 2 orders (100 and 50) and 3 tickets. Find the cause and fix it.
```

#### 1. Baseline: Join Both Child Tables, Then `SUM` **`450` Instead of `150`**

`orders` and `tickets` are not related to each other, so the join builds every combination: `2 × 3 = 6` rows. Each order appears 3 times in the sum. `COUNT(DISTINCT t.id)` can repair the count, but `SUM(DISTINCT cents)` is wrong too: it would merge two different orders with the same amount.

```javascript
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(":memory:");
db.exec(`
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, cents INTEGER);
CREATE TABLE tickets (id INTEGER PRIMARY KEY, user_id INTEGER);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob');
INSERT INTO orders VALUES (10, 1, 100), (11, 1, 50);
INSERT INTO tickets VALUES (20, 1), (21, 1), (22, 1);
`);

console.log(JSON.stringify(db.prepare(`
SELECT u.name, SUM(o.cents) AS revenue, COUNT(t.id) AS tickets
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
LEFT JOIN tickets t ON t.user_id = u.id
GROUP BY u.id ORDER BY u.id`).all()));
// [{"name":"Ada","revenue":450,"tickets":6},{"name":"Bob","revenue":null,"tickets":0}]
```

#### 2. Optimal: Aggregate Each Child Table Before Joining **One Row per User on Both Sides**

After `GROUP BY user_id`, each side has at most one row per user, so the join cannot multiply anything.

```javascript
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(":memory:");
db.exec(`
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, cents INTEGER);
CREATE TABLE tickets (id INTEGER PRIMARY KEY, user_id INTEGER);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob');
INSERT INTO orders VALUES (10, 1, 100), (11, 1, 50);
INSERT INTO tickets VALUES (20, 1), (21, 1), (22, 1);
`);

console.log(JSON.stringify(db.prepare(`
WITH o AS (SELECT user_id, SUM(cents) AS revenue FROM orders GROUP BY user_id),
     t AS (SELECT user_id, COUNT(*) AS tickets FROM tickets GROUP BY user_id)
SELECT u.name, COALESCE(o.revenue, 0) AS revenue, COALESCE(t.tickets, 0) AS tickets
FROM users u
LEFT JOIN o ON o.user_id = u.id
LEFT JOIN t ON t.user_id = u.id
ORDER BY u.id`).all()));
// [{"name":"Ada","revenue":150,"tickets":3},{"name":"Bob","revenue":0,"tickets":0}]
// Quick test for this bug: run the query without GROUP BY and check whether any order id appears twice.
```

---

<a id="5-aggregations-ctes-and-window-functions"></a>

## 5. Aggregations, CTEs & Window Functions

### Theory

- **`GROUP BY`** `Collapses N Rows -> 1 Group Row` <!-- good -->
- **`OVER (...)` Window** `Keeps All N Rows + Peer Context` <!-- great -->
- **`FILTER (WHERE ...)`** `Single-Pass Pivot` <!-- great -->
- **Default `RANGE` Frame** `Lumps Tied ORDER BY Peers!` <!-- bad -->

`GROUP BY` summarizes rows by **collapsing** each bucket into one output tuple; **Window Functions** (`OVER (...)`) compute rankings, running totals, and neighbor diffs *across* related rows **without collapsing a single row**.

1. **Aggregations & Conditional `FILTER`:** Standard aggregates (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) ignore `NULL` inputs (except `COUNT(*)`). Use standard SQL `COUNT(*) FILTER (WHERE status = 'err')` to compute multiple filtered metrics in a **single table scan** instead of running three separate queries.
2. **Common Table Expressions (`WITH` & `WITH RECURSIVE`):** Named temporary query blocks scoped to one statement. Non-recursive CTEs decompose complex pipelines into readable stages; `WITH RECURSIVE` evaluates an anchor query plus an iterative `UNION ALL` step to walk trees, org charts, and bill-of-materials graphs directly inside the engine.
3. **Window Function Anatomy (`fn() OVER (PARTITION BY ... ORDER BY ... frame)`):**
   1. `PARTITION BY` splits rows into independent buckets (like `GROUP BY`, except every detail row survives).
   2. `ORDER BY` orders rows *within* each partition for ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`) and neighbor lookups (`LAG`, `LEAD`).
   3. The **Window Frame** (`ROWS` vs `RANGE`) defines which subset of partition rows feed the aggregate at the current row.
4. **Ranking Trio Differences on Ties (`[190, 175, 175, 140]`):**
   1. `ROW_NUMBER()` assigns unique sequential integers `1, 2, 3, 4` (add a deterministic tie-breaker column in `ORDER BY`!).
   2. `RANK()` assigns tied peers the same rank and leaves a gap after ties: `1, 2, 2, 4`.
   3. `DENSE_RANK()` assigns tied peers the same rank with zero gaps: `1, 2, 2, 3`.
5. **The Default `RANGE` Frame Trap:** Whenever you add `ORDER BY` inside `OVER (...)` without specifying a frame, SQL silently defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` — which includes **all tied peers** sharing the current row's `ORDER BY` value! For true row-by-row running totals or `N`-row moving averages, always write `ROWS BETWEEN ...` explicitly.

> **Diagram:** `groupby-vs-window` — GROUP BY collapses 4 rows into 1, a window keeps all 4. Core salaries Ada 190, Bob 175, Cleo 175, Dan 140. `GROUP BY dept` → one row `Core | 170.0`, the names are gone. `AVG(salary) OVER (PARTITION BY dept)` → 4 rows, each with `170.0` beside it, so `salary - 170.0` gives +20, +5, +5, -30.

> **Diagram:** `ranking-ties` — Two rows tie at 175: what each ranking function returns. Salaries `190, 175, 175, 140` → `ROW_NUMBER()` 1, 2, 3, 4 (always unique) → `RANK()` 1, 2, 2, 4 (a gap after the tie) → `DENSE_RANK()` 1, 2, 2, 3 (no gap).

> **Analogy** 🏃
>
> **Picture it — race finish photos vs team trophy totals**
>
> **`GROUP BY`** hands one medal tally card to each country's coach — individual runners disappear into a single team number. A **Window Function** prints every runner's own finish photo while stamping their country's average time, their rank within their heat (`DENSE_RANK`), and the gap behind the runner immediately ahead (`LAG`) right onto the corner of each photo.

> **Interactive animation:** `t05-window-vs-groupby`

```sql
CREATE TABLE employees (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
    ('Ada', 'Core', 190), ('Bob', 'Core', 175), ('Cleo', 'Core', 175), ('Dan', 'Core', 140),
    ('Eve', 'Infra', 185), ('Finn', 'Infra', 160);

SELECT name, dept, salary,
       DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS dept_rank,
       salary - AVG(salary) OVER (PARTITION BY dept) AS vs_dept_avg
FROM employees
ORDER BY dept, salary DESC, name;
-- Ada|Core|190|1|20.0
-- Bob|Core|175|2|5.0
-- Cleo|Core|175|2|5.0
-- Dan|Core|140|3|-30.0
-- Eve|Infra|185|1|12.5
-- Finn|Infra|160|2|-12.5
```

- **Strength — Eliminates self-joins.** Comparing each row against its group average or previous timestamp (`LAG`) takes one partition sort instead of a quadratic self-join.
- **Strength — Single-pass dashboards with `FILTER`.** Conditional aggregation computes `ok`, `error`, and `p95` counts in one sequential scan.
- **Weakness — Cannot filter window outputs in `WHERE`.** Because window functions execute at Step 5 (`SELECT`), filtering `WHERE rn <= 2` requires wrapping the window query in a CTE (`WITH Ranked AS (...) SELECT ... WHERE rn <= 2`).

> **Warning**
>
> `LAST_VALUE(col) OVER (ORDER BY ts)` almost never returns the partition's last value! Because the default frame stops at `CURRENT ROW`, `LAST_VALUE` returns the **current row** (or its last tied peer) unless you specify `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

#### Walking a Tree With `WITH RECURSIVE`

1. **Anchor query:** the starting rows, for example the person without a boss.
2. **Recursive query:** joins the table to the rows found in the last round. It runs again and again until a round finds nothing new.
3. **Carry extra columns along:** `depth + 1` gives the level, and `path || ' > ' || name` gives a readable path and a natural sort order.
4. **Protect against cycles.** If the data can contain a loop (`1 → 2 → 3 → 1`), the query never ends. PostgreSQL 14+ has a `CYCLE a SET is_cycle USING path` clause. In other engines, stop with `WHERE depth < 50` or check the path.
5. **Index the parent column** (`boss_id`), because every round searches it.

```sql
CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT, boss_id INTEGER);
INSERT INTO staff VALUES (1, 'Ada', NULL), (2, 'Bob', 1), (3, 'Cleo', 1), (4, 'Dan', 2);

WITH RECURSIVE tree AS (
    SELECT id, name, 0 AS depth, name AS path FROM staff WHERE boss_id IS NULL
    UNION ALL
    SELECT s.id, s.name, t.depth + 1, t.path || ' > ' || s.name
    FROM staff s JOIN tree t ON s.boss_id = t.id
)
SELECT depth, path FROM tree ORDER BY path;
-- 0|Ada
-- 1|Ada > Bob
-- 2|Ada > Bob > Dan
-- 1|Ada > Cleo
```

#### Filling Gaps: Repeat the Last Known Value

Sensors often send `NULL` when nothing changed, and a chart needs the last real value. PostgreSQL 19 supports the standard clause `IGNORE NULLS` for `LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE`, and `NTH_VALUE`:

```sql
-- PostgreSQL 19+
SELECT ts, temp, last_value(temp) IGNORE NULLS OVER (ORDER BY ts) AS filled
FROM (VALUES (1, 20), (2, NULL), (3, NULL), (4, 23)) AS v(ts, temp);
-- 1|20|20
-- 2||20
-- 3||20
-- 4|23|23
```

In older versions, first count the real values so far (`COUNT(temp) OVER (ORDER BY ts)`) to get a group number, then take `MAX(temp)` inside each group.

### Questions

1. Top-2 Highest-Paid Employees Per Department

```text
Scenario: Return at most 2 highest-paid employees per `dept` (breaking salary ties alphabetically by `name`).
Compare a correlated `COUNT(*)` subquery against `ROW_NUMBER() OVER (PARTITION BY dept ...)`.
```

#### 1. Baseline: Correlated Subquery Counting Higher Salaries **O(N^2) Repeated Scans**

For every employee row, the correlated subquery rescans the same department to count how many peers earn more.

```sql
SELECT e1.dept, e1.name, e1.salary
FROM employees e1
WHERE (
    SELECT COUNT(*)
    FROM employees e2
    WHERE e2.dept = e1.dept
      AND (e2.salary > e1.salary OR (e2.salary = e1.salary AND e2.name < e1.name))
) < 2
ORDER BY e1.dept, e1.salary DESC, e1.name;
-- Core|Ada|190
-- Core|Bob|175
-- Infra|Eve|185
-- Infra|Finn|160
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE employees (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
    ('Ada', 'Core', 190), ('Bob', 'Core', 175), ('Cleo', 'Core', 175), ('Dan', 'Core', 140),
    ('Eve', 'Infra', 185), ('Finn', 'Infra', 160);
""")
rows = con.execute("""
SELECT e1.dept, e1.name, e1.salary FROM employees e1
WHERE (
    SELECT COUNT(*) FROM employees e2
    WHERE e2.dept = e1.dept
      AND (e2.salary > e1.salary OR (e2.salary = e1.salary AND e2.name < e1.name))
) < 2
ORDER BY e1.dept, e1.salary DESC, e1.name
""").fetchall()
print(rows)  # [('Core', 'Ada', 190), ('Core', 'Bob', 175), ('Infra', 'Eve', 185), ('Infra', 'Finn', 160)]
```

#### 2. Optimal: CTE + `ROW_NUMBER() OVER (PARTITION BY ...)` **O(N log N) Single Sort**

Sort once by `(dept, salary DESC, name ASC)` (or stream directly off an index on those columns!) and keep `rn <= 2`.

```sql
WITH Ranked AS (
    SELECT dept, name, salary,
           ROW_NUMBER() OVER (
               PARTITION BY dept
               ORDER BY salary DESC, name ASC
           ) AS rn
    FROM employees
)
SELECT dept, name, salary
FROM Ranked
WHERE rn <= 2
ORDER BY dept, rn;
-- Core|Ada|190
-- Core|Bob|175
-- Infra|Eve|185
-- Infra|Finn|160
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE employees (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
    ('Ada', 'Core', 190), ('Bob', 'Core', 175), ('Cleo', 'Core', 175), ('Dan', 'Core', 140),
    ('Eve', 'Infra', 185), ('Finn', 'Infra', 160);
""")
rows = con.execute("""
WITH Ranked AS (
    SELECT dept, name, salary,
           ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, name ASC) AS rn
    FROM employees
)
SELECT dept, name, salary FROM Ranked WHERE rn <= 2 ORDER BY dept, rn
""").fetchall()
print(rows)  # [('Core', 'Ada', 190), ('Core', 'Bob', 175), ('Infra', 'Eve', 185), ('Infra', 'Finn', 160)]
```

> **Interactive animation:** `q05-top-n-per-group`

2. Exact Row-by-Row Running Total When Timestamps Have Ties (`RANGE` vs `ROWS`)

```text
Scenario: Ledger events arrive as `(ts, val)` = `[(1, 10), (2, 20), (2, 30), (3, 40)]`.
Two events share `ts = 2`. Compute a monotonically advancing row-by-row running sum: `10, 30, 60, 100`.
```

#### 1. Baseline: `SUM(val) OVER (ORDER BY ts)` Default `RANGE` Frame **Jumps From 10 Straight to 60!**

Omitting the frame clause uses `RANGE`, merging both `ts = 2` rows into `60` on the second row.

```sql
CREATE TABLE metrics (ts INTEGER, val INTEGER);
INSERT INTO metrics VALUES (1, 10), (2, 20), (2, 30), (3, 40);

SELECT ts, val,
       SUM(val) OVER (ORDER BY ts) AS buggy_running_sum
FROM metrics;
-- 1|10|10
-- 2|20|60
-- 2|30|60
-- 3|40|100
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE metrics (ts INTEGER, val INTEGER);
INSERT INTO metrics VALUES (1, 10), (2, 20), (2, 30), (3, 40);
""")
print(con.execute("SELECT ts, val, SUM(val) OVER (ORDER BY ts) FROM metrics").fetchall())
# [(1, 10, 10), (2, 20, 60), (2, 30, 60), (3, 40, 100)]
```

#### 2. Optimal: Explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` **Exact Stepwise Sum**

`ROWS BETWEEN` counts physical row offsets rather than logical value ranges, producing `10, 30, 60, 100`.

```sql
SELECT ts, val,
       SUM(val) OVER (
           ORDER BY ts
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS exact_running_sum
FROM metrics;
-- 1|10|10
-- 2|20|30
-- 2|30|60
-- 3|40|100
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE metrics (ts INTEGER, val INTEGER);
INSERT INTO metrics VALUES (1, 10), (2, 20), (2, 30), (3, 40);
""")
print(con.execute("""
SELECT ts, val,
       SUM(val) OVER (ORDER BY ts ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
FROM metrics
""").fetchall())
# [(1, 10, 10), (2, 20, 30), (2, 30, 60), (3, 40, 100)]
```

3. Computing Multi-Status Dashboard Counts in a Single Table Scan

```text
Scenario: Given `jobs(id, state)` with states `'ok'`, `'err'`, and `'queued'`, return all three counts
in one row without scanning `jobs` three separate times.
```

#### 1. Baseline: Three Scalar `SELECT COUNT(*)` Subqueries **3x Table Scans**

Each scalar subquery scans `jobs` independently, multiplying I/O by the number of dashboard metrics.

```sql
CREATE TABLE jobs (id INTEGER, state TEXT);
INSERT INTO jobs VALUES (1, 'ok'), (2, 'err'), (3, 'ok'), (4, 'queued'), (5, 'ok');

SELECT (SELECT COUNT(*) FROM jobs WHERE state = 'ok')     AS ok_cnt,
       (SELECT COUNT(*) FROM jobs WHERE state = 'err')    AS err_cnt,
       (SELECT COUNT(*) FROM jobs WHERE state = 'queued') AS queued_cnt;
-- 3|1|1
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE jobs (id INTEGER, state TEXT);
INSERT INTO jobs VALUES (1, 'ok'), (2, 'err'), (3, 'ok'), (4, 'queued'), (5, 'ok');
""")
plan = con.execute("""
EXPLAIN QUERY PLAN
SELECT (SELECT COUNT(*) FROM jobs WHERE state = 'ok'),
       (SELECT COUNT(*) FROM jobs WHERE state = 'err'),
       (SELECT COUNT(*) FROM jobs WHERE state = 'queued')
""").fetchall()
print(len([r for r in plan if "SCAN jobs" in r[3]]))  # 3
```

#### 2. Optimal: Conditional Aggregation With `FILTER (WHERE ...)` **1x Table Scan**

Evaluate all three counters in one pass over `jobs`.

```sql
SELECT COUNT(*) FILTER (WHERE state = 'ok')     AS ok_cnt,
       COUNT(*) FILTER (WHERE state = 'err')    AS err_cnt,
       COUNT(*) FILTER (WHERE state = 'queued') AS queued_cnt
FROM jobs;
-- 3|1|1
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE jobs (id INTEGER, state TEXT);
INSERT INTO jobs VALUES (1, 'ok'), (2, 'err'), (3, 'ok'), (4, 'queued'), (5, 'ok');
""")
row = con.execute("""
SELECT COUNT(*) FILTER (WHERE state = 'ok'),
       COUNT(*) FILTER (WHERE state = 'err'),
       COUNT(*) FILTER (WHERE state = 'queued')
FROM jobs
""").fetchone()
print(row)  # (3, 1, 1)
```

---

<a id="6-schema-design-and-normalization"></a>

## 6. Schema Design, Relationships & Normalization

### Theory

- **`1NF`** `Atomic Values (No CSV Lists)` <!-- good -->
- **`2NF`** `Depends on Whole Composite Key` <!-- good -->
- **`3NF` / `BCNF`** `Depends ONLY on Candidate Keys` <!-- great -->
- **Historical Snapshot** `Intentional Immutable Copy` <!-- ok -->

**Normalization** structures relations around **functional dependencies** (`X → Y`: knowing `X` uniquely determines `Y`) so that every mutable business fact lives in **exactly one place**, eliminating **Update**, **Insert**, and **Delete** anomalies.

1. **The Three Anomalies of Redundant Tables:** Storing `(order_id, customer_id, customer_email, tier_code, tier_discount_pct)` inside `orders` means:
   1. **Update Anomaly:** Changing `'GOLD'` tier from `10%` to `15%` requires updating thousands of order rows; missing one leaves contradictory truths.
   2. **Insert Anomaly:** You cannot record a new `'PLATINUM'` tier's discount until at least one customer places an order on it.
   3. **Delete Anomaly:** Deleting the only order on `'SILVER'` accidentally erases the fact that `'SILVER'` offers a `5%` discount.
2. **First Normal Form (`1NF` — Atomicity):** Every attribute holds a single atomic value — never comma-separated strings (`'sql,postgres'`), numbered repeating columns (`tag1, tag2, tag3`), or unvalidated blobs used as join keys.
3. **Second Normal Form (`2NF` — No Partial Dependencies):** In `1NF`, every non-key attribute depends on the **entire** composite primary key, never just half of it. In `order_items(order_id, product_id, qty, product_name)`, `product_name` depends only on `product_id` and belongs in `products`.
4. **Third Normal Form (`3NF`) & Boyce-Codd (`BCNF` — No Transitive Dependencies):** Every non-key attribute depends directly on a candidate key and nothing else (*"the key, the whole key, and nothing but the key, so help me Codd"*). If `customer_id → tier_code` and `tier_code → discount_pct`, move `(tier_code, discount_pct)` into `tiers`.
5. **Relationship Mapping Rules:**
   1. **`1:N` (One-to-Many):** Put the parent's primary key as a `FOREIGN KEY` column on the **"Many"** child table (`orders.customer_id`).
   2. **`M:N` (Many-to-Many):** Create a **junction table** (`post_tags(tag, post_id)`) with a composite primary key across both foreign keys.
   3. **`1:1` (One-to-One):** Either keep columns on the same table, or place a `UNIQUE` foreign key (or shared primary key) on the optional extension table.
6. **When Denormalization Is Actually Right:** Never normalize away **historical point-in-time facts**! `order_items.unit_price_at_purchase_cents` *must* copy the price at checkout time so raising `products.current_price_cents` next month never alters last month's paid invoices.

> **Diagram:** `mega-table-to-3nf` — Store 'GOLD = 10%' once, not on every order. One wide table: orders 900 and 901 say `GOLD | 10%`, order 902 says `GOLD | 15%` after one missed update. 3NF: `orders` (900 → c1, 901 → c1, 902 → c2) → `customers` (c1 Ada GOLD, c2 Rex GOLD) → `tiers` (`GOLD | 10%`, the only copy). Changing GOLD to 15% updates 1 row.

> **Diagram:** `fk-by-relationship` — Where the foreign key goes. 1:N → the FK column sits on the 'many' side (`orders.customer_id` → `customers.id`). M:N → a junction table `post_tags(tag, post_id)` with one row per pair (`sql | post 1`, `postgres | post 1`, `nosql | post 2`, `redis | post 2`). 1:1 → a `UNIQUE` FK on the extension table (`profiles.user_id` → `users.id`).

> **Analogy** 📇
>
> **Picture it — contact cards vs sticky notes**
>
> Writing a teammate's phone number onto fifty project folders (**denormalized**) forces you to hunt down all fifty folders whenever they switch numbers. Keeping **one** contact card in a central directory and writing only their immutable employee ID on project folders (**`3NF`**) updates every project instantaneously — while stamping the exact signed quote dollar amount onto a closed contract (**immutable snapshot**) preserves legal history.

> **Interactive animation:** `t06-normalization-anomalies`

```sql
CREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT NOT NULL) STRICT;

-- Clustered M:N junction table (`WITHOUT ROWID` stores rows directly inside the PK B-Tree!)
CREATE TABLE post_tags (
    tag TEXT NOT NULL,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    PRIMARY KEY (tag, post_id)
) WITHOUT ROWID, STRICT;

INSERT INTO posts VALUES (1, 'B-Tree Internals'), (2, 'NoSQL Caching');
INSERT INTO post_tags VALUES ('sql', 1), ('storage', 1), ('nosql', 2);

-- Exact B-Tree prefix seek on `tag = 'sql'` (never matches 'nosql' by accident!)
SELECT p.id, p.title
FROM post_tags pt
JOIN posts p ON p.id = pt.post_id
WHERE pt.tag = 'sql';
-- 1|B-Tree Internals
```

- **Strength — Single source of mutable truth.** Updating a customer's email or tier discount touches **1 row** instead of locking thousands of historical rows.
- **Strength — Smaller hot tables.** Narrow normalized tables pack more tuples per `8 KB` page, boosting Buffer Pool hit ratio.
- **Weakness — Extra join hops on read-heavy aggregations.** When a proven read bottleneck emerges, add a materialized view or targeted cache *after* measuring with `EXPLAIN`, rather than corrupting your source-of-truth schema upfront.

> **Warning**
>
> Do not confuse **normalization** with **Entity-Attribute-Value (EAV)** (`entity_id, attr_name, attr_value_text`). EAV destroys SQL types, prevents `FOREIGN KEY` and `CHECK` constraints, and requires five self-joins to reconstruct one row. Use relational columns for core attributes and a typed `JSONB` column (covered in Advanced) for sparse user-defined metadata.

#### Views, Materialized Views, and Generated Columns

1. **View:** a saved query with a name. It stores no data and is always up to date. Use it to hide a complex join or to give other teams a stable interface.
2. **Materialized view:** a saved query **with its result stored** on disk. Reads are fast, but the data is as old as the last `REFRESH`.
3. **`REFRESH MATERIALIZED VIEW CONCURRENTLY`** lets readers continue during the refresh. It needs a unique index on the view. It still runs the whole query again, so it suits reports that refresh every few minutes, not live data.
4. **Generated column:** a value computed from other columns of the same row. `STORED` computes on write and uses disk space. `VIRTUAL` computes on read. PostgreSQL 18+ supports both and uses `VIRTUAL` when you write neither word. PostgreSQL cannot index a virtual column yet; use an expression index instead.

```sql
-- PostgreSQL
CREATE MATERIALIZED VIEW tickets_by_region AS
    SELECT region, count(*) AS n FROM tickets GROUP BY region;
CREATE UNIQUE INDEX ON tickets_by_region (region);          -- required for CONCURRENTLY

INSERT INTO tickets (region, created_at, title) VALUES ('eu', now(), 'new');
SELECT n FROM tickets_by_region WHERE region = 'eu';
-- 100000      <-- old result until the next refresh
REFRESH MATERIALIZED VIEW CONCURRENTLY tickets_by_region;
SELECT n FROM tickets_by_region WHERE region = 'eu';
-- 100001

CREATE TABLE line_items (id int, net int, vat int GENERATED ALWAYS AS (net * 20 / 100));
INSERT INTO line_items VALUES (1, 500);
SELECT * FROM line_items;
-- 1|500|100
```

### Questions

1. Fixing `1NF` Comma-Separated Tag Lists (`LIKE '%sql%'` Bug vs Junction Table)

```text
Scenario: Blog posts have tags. Post 1 has `'sql,postgres'`; Post 2 has `'nosql,redis'`.
Query all posts tagged with `'sql'`.
Compare a comma-separated `tags_csv` column against a normalized `post_tags` junction table.
```

#### 1. Baseline: `1NF`-Violating `tags_csv` Column With `LIKE '%sql%'` **False Match on `'nosql'` + Full Scan**

Substring matching `'sql'` falsely matches `'nosql'` and cannot use a standard B-Tree index because of the leading `%` wildcard.

```sql
CREATE TABLE posts_bad (id INTEGER PRIMARY KEY, tags_csv TEXT);
INSERT INTO posts_bad VALUES (1, 'sql,postgres'), (2, 'nosql,redis');

-- Bug: `'nosql'` contains `'sql'`, so Post 2 is returned by mistake!
SELECT id, tags_csv FROM posts_bad WHERE tags_csv LIKE '%sql%';
-- 1|sql,postgres
-- 2|nosql,redis
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE posts_bad (id INTEGER PRIMARY KEY, tags_csv TEXT);
INSERT INTO posts_bad VALUES (1, 'sql,postgres'), (2, 'nosql,redis');
""")
print(con.execute("SELECT id FROM posts_bad WHERE tags_csv LIKE '%sql%'").fetchall())
# [(1,), (2,)]  <-- False positive on Post 2 ('nosql')!
```

#### 2. Optimal: `1NF` Many-to-Many Junction Table `post_tags(tag, post_id)` **O(log N) Exact B-Tree Seek**

Store one atomic `(tag, post_id)` tuple per row with `PRIMARY KEY (tag, post_id)` (plus a secondary index on `(post_id)` if looking up tags by post).

```sql
CREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE post_tags (
    tag TEXT NOT NULL,
    post_id INTEGER NOT NULL REFERENCES posts(id),
    PRIMARY KEY (tag, post_id)
) WITHOUT ROWID;

INSERT INTO posts VALUES (1, 'B-Trees'), (2, 'Redis Streams');
INSERT INTO post_tags VALUES ('sql', 1), ('postgres', 1), ('nosql', 2), ('redis', 2);

SELECT post_id FROM post_tags WHERE tag = 'sql';
-- 1
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE post_tags (
    tag TEXT NOT NULL,
    post_id INTEGER NOT NULL REFERENCES posts(id),
    PRIMARY KEY (tag, post_id)
) WITHOUT ROWID;
INSERT INTO posts VALUES (1, 'B-Trees'), (2, 'Redis Streams');
INSERT INTO post_tags VALUES ('sql', 1), ('postgres', 1), ('nosql', 2), ('redis', 2);
""")
print(con.execute("SELECT post_id FROM post_tags WHERE tag = 'sql'").fetchall())  # [(1,)]
plan = con.execute("EXPLAIN QUERY PLAN SELECT post_id FROM post_tags WHERE tag = 'sql'").fetchall()
print(plan[0][3])  # SEARCH post_tags USING PRIMARY KEY (tag=?)
```

> **Interactive animation:** `q06-1nf-junction`

2. Separating Mutable Reference Data (`3NF`) From Immutable Invoice Snapshots

```text
Scenario:
  1. Customer tier discounts (`GOLD -> 10%`) change when marketing updates tier perks (`GOLD -> 15%`).
  2. Past paid invoices must keep the exact `unit_price_at_purchase_cents` charged at checkout even when
     `products.current_price_cents` increases later (`10000 -> 12900`).
Design the schema and verify both invariants after updates.
```

#### 1. Baseline: Naive Live-Join for Prices + Copied Tier Discounts **Corrupts Past Invoices & Stale Tiers**

Joining `order_items` directly to `products.current_price_cents` retroactively rewrites historical invoice totals whenever catalog prices rise!

```sql
CREATE TABLE products_naive (id INTEGER PRIMARY KEY, price_cents INTEGER);
CREATE TABLE order_items_naive (order_id INTEGER, product_id INTEGER, qty INTEGER);

INSERT INTO products_naive VALUES (50, 10000);
INSERT INTO order_items_naive VALUES (900, 50, 2); -- Customer paid 20000 cents ($200)

-- Catalog price increases next month:
UPDATE products_naive SET price_cents = 12900 WHERE id = 50;

-- Bug: Historical invoice #900 now falsely claims customer paid 25800 cents ($258)!
SELECT oi.qty * p.price_cents AS wrong_historical_total
FROM order_items_naive oi
JOIN products_naive p ON p.id = oi.product_id;
-- 25800
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE products_naive (id INTEGER PRIMARY KEY, price_cents INTEGER);
CREATE TABLE order_items_naive (order_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO products_naive VALUES (50, 10000);
INSERT INTO order_items_naive VALUES (900, 50, 2);
UPDATE products_naive SET price_cents = 12900 WHERE id = 50;
""")
print(con.execute("""
SELECT oi.qty * p.price_cents FROM order_items_naive oi JOIN products_naive p ON p.id = oi.product_id
""").fetchone()[0])  # 25800
```

#### 2. Optimal: `3NF` `tiers` Table + Immutable `unit_price_at_purchase_cents` **Zero Anomaly + Audit-Safe**

Normalize mutable reference facts (`tiers.discount_pct`) while snapshotting point-in-time transaction facts (`unit_price_at_purchase_cents`) onto `order_items`.

```sql
CREATE TABLE tiers (tier_code TEXT PRIMARY KEY, discount_pct INTEGER NOT NULL);
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, tier_code TEXT NOT NULL REFERENCES tiers(tier_code));
CREATE TABLE products (id INTEGER PRIMARY KEY, sku TEXT, current_price_cents INTEGER NOT NULL);
CREATE TABLE order_items (
    order_id INTEGER,
    product_id INTEGER NOT NULL REFERENCES products(id),
    qty INTEGER NOT NULL,
    unit_price_at_purchase_cents INTEGER NOT NULL,
    PRIMARY KEY (order_id, product_id)
);

INSERT INTO tiers VALUES ('GOLD', 10);
INSERT INTO customers VALUES (1, 'Ada', 'GOLD');
INSERT INTO products VALUES (50, 'SSD-1TB', 10000);
INSERT INTO order_items VALUES (900, 50, 2, 10000);

UPDATE tiers SET discount_pct = 15 WHERE tier_code = 'GOLD';
UPDATE products SET current_price_cents = 12900 WHERE id = 50;

SELECT c.name, t.discount_pct,
       oi.qty * oi.unit_price_at_purchase_cents AS historical_invoice_cents,
       p.current_price_cents
FROM customers c
JOIN tiers t ON t.tier_code = c.tier_code
JOIN order_items oi ON oi.order_id = 900
JOIN products p ON p.id = oi.product_id;
-- Ada|15|20000|12900
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE tiers (tier_code TEXT PRIMARY KEY, discount_pct INTEGER NOT NULL);
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, tier_code TEXT NOT NULL REFERENCES tiers(tier_code));
CREATE TABLE products (id INTEGER PRIMARY KEY, sku TEXT, current_price_cents INTEGER NOT NULL);
CREATE TABLE order_items (
    order_id INTEGER,
    product_id INTEGER NOT NULL REFERENCES products(id),
    qty INTEGER NOT NULL,
    unit_price_at_purchase_cents INTEGER NOT NULL,
    PRIMARY KEY (order_id, product_id)
);
INSERT INTO tiers VALUES ('GOLD', 10);
INSERT INTO customers VALUES (1, 'Ada', 'GOLD');
INSERT INTO products VALUES (50, 'SSD-1TB', 10000);
INSERT INTO order_items VALUES (900, 50, 2, 10000);
UPDATE tiers SET discount_pct = 15 WHERE tier_code = 'GOLD';
UPDATE products SET current_price_cents = 12900 WHERE id = 50;
""")
print(con.execute("""
SELECT c.name, t.discount_pct, oi.qty * oi.unit_price_at_purchase_cents, p.current_price_cents
FROM customers c JOIN tiers t ON t.tier_code = c.tier_code
JOIN order_items oi ON oi.order_id = 900 JOIN products p ON p.id = oi.product_id
""").fetchone())  # ('Ada', 15, 20000, 12900)
```

3. Soft Delete: A User Deletes the Account and Cannot Sign Up Again

```text
Scenario: `members(id, email UNIQUE, deleted_at)`. "Delete account" only sets `deleted_at`.
Ada deletes her account. A week later she signs up again with the same email and gets
  "UNIQUE constraint failed: members.email".
Allow this, but still make sure that two LIVE accounts can never share an email.
```

#### 1. Baseline: `UNIQUE (email)` or `UNIQUE (email, deleted_at)` **Too Strict, or No Protection at All**

`UNIQUE (email)` also counts the deleted row. Many teams then try `UNIQUE (email, deleted_at)`, which is worse: live rows have `deleted_at = NULL`, and `NULL`s are never equal, so two live accounts with the same email are accepted.

```javascript
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE members (id INTEGER PRIMARY KEY, email TEXT NOT NULL, deleted_at TEXT, UNIQUE (email, deleted_at))");
db.exec("INSERT INTO members (email) VALUES ('ada@db.io')");
db.exec("INSERT INTO members (email) VALUES ('ada@db.io')"); // accepted: (email, NULL) is never a duplicate
console.log(db.prepare("SELECT COUNT(*) AS n FROM members WHERE deleted_at IS NULL").get().n); // 2
```

#### 2. Optimal: Partial Unique Index on Live Rows **Exactly One Live Account per Email**

The index contains only live rows, so deleted rows cannot conflict. PostgreSQL and SQLite support this. MySQL has no partial indexes; there, put a unique index on a generated column that is `NULL` for deleted rows.

```javascript
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(":memory:");
db.exec(`
CREATE TABLE members (id INTEGER PRIMARY KEY, email TEXT NOT NULL, deleted_at TEXT);
CREATE UNIQUE INDEX members_email_live ON members (email) WHERE deleted_at IS NULL;
INSERT INTO members (email) VALUES ('ada@db.io');
UPDATE members SET deleted_at = '2026-05-01' WHERE id = 1;
INSERT INTO members (email) VALUES ('ada@db.io');
`);
try {
    db.exec("INSERT INTO members (email) VALUES ('ada@db.io')");
} catch (err) {
    console.log(err.message); // UNIQUE constraint failed: members.email
}
console.log(db.prepare("SELECT COUNT(*) AS n FROM members WHERE deleted_at IS NULL").get().n); // 1
// Cost of soft delete: every query must remember `deleted_at IS NULL` (put it in a view),
// foreign keys still point to deleted rows, and privacy laws may require a real DELETE later.
```

---

<a id="unit-2"></a>

## Unit 2 — Indexing, Query Plans & ACID Transactions

How B-Tree indexes shrink billion-row searches to four page hops, how to diagnose slow queries with `EXPLAIN`, how ACID transactions and row locks prevent data corruption under concurrent traffic, and how to paginate and batch at scale.

---

<a id="7-indexes-and-why-b-trees-win"></a>

## 7. Indexes & Why B-Trees Win

### Theory

- **Unindexed Heap Scan** `O(N) Pages` <!-- bad -->
- **B-Tree Point/Range Seek** `O(log_B N) ~ 3–4 Pages` <!-- great -->
- **Covering Index** `0 Extra Heap Fetches` <!-- great -->
- **Per-Index Write Tax** `+1 B-Tree Maintenance / Write` <!-- ok -->

Without an index, rows sit unsorted inside a **heap file**, forcing the executor to read every `8 KB` page from start to finish (`O(N)`). A **B-Tree** (specifically a **B+Tree** in modern relational engines) organizes sorted keys into high-fanout `8 KB` nodes (`B ≈ 200–500` child pointers per page) where all leaf pages form a doubly-linked sorted chain pointing to heap `(page_id, slot_id)` TIDs.

1. **Why Fanout `B ≈ 300` Beats Binary Trees on Storage:** A binary tree over `100,000,000` rows is `27` pointer-chasing levels deep (27 potential SSD cache misses). A B+Tree with branching factor `300` reaches `300^4 = 8.1 billion` rows in **just 4 page levels** — and the top 2–3 internal levels stay permanently pinned in the RAM Buffer Pool!
2. **The Leftmost-Prefix Rule on Composite Indexes:** An index on `(A, B, C)` sorts primarily by `A`, breaks ties by `B`, and breaks `(A, B)` ties by `C` (exactly like a phonebook sorted by `(last_name, first_name, middle_name)`). Therefore it accelerates `WHERE A = ?`, `WHERE A = ? AND B = ?`, and `WHERE A = ? AND B = ? AND C >= ?` — but **not** `WHERE B = ?` alone (PostgreSQL 18+ can sometimes help with a **skip scan**, explained below).
3. **Equality Columns First, Range/Sort Column Last (`ESR` Rule):** Once a query uses a range inequality (`>`, `<`, `BETWEEN`) on column `K`, no trailing column after `K` in that index can be used for direct B-Tree range narrowing or pre-sorted ordering. Place **E**quality predicates first, **S**ort/`ORDER BY` or **R**ange column after them: `(tenant_id, status, created_at)`.
4. **Covering Indexes (`INCLUDE`):** If every column touched by `SELECT`, `WHERE`, and `ORDER BY` already sits inside the index leaf entry (`CREATE INDEX ... ON orders(tenant_id, status) INCLUDE (total_cents)`), the engine answers the query purely from the index (**Index-Only / Covering Scan**) with **zero** random trips back to the heap table.
5. **Partial (Filtered) Indexes:** `CREATE INDEX ... ON jobs(created_at) WHERE status = 'pending'` indexes only the tiny `1%` active working queue instead of the `99%` archived history, shrinking index size and write overhead 100×.
6. **The Write-Amplification Trade-off:** Indexes are never free. Every `INSERT`, `DELETE`, and indexed-column `UPDATE` must locate and mutate every affected index B-Tree plus emit WAL records. Five unused indexes multiply write I/O up to 6×.

> **Diagram:** `btree-fanout-seek` — Fan-out 300: four page reads find one row among billions. `WHERE id = 4217` → root page (1 page, in RAM) → one of 300 inner pages (in RAM) → one of 90,000 inner pages → one of 27,000,000 leaf pages → heap page 19, slot 3. `300 × 300 × 300 × 300 = 8.1 billion` entries in 4 levels; a binary tree over 100,000,000 rows needs 27.

> **Diagram:** `composite-index-order` — An index on (tenant, status, day) keeps matching rows together. Sorted entries: `7 open 02`, `42 closed 01`, `42 open 01`, `42 open 03`, `42 open 05`, `99 open 02`. The query `tenant = 42 AND status = 'open'` reads one block of 3 neighbours. A search on `day` alone finds matches in different places.


> **Analogy** 📖
>
> **Picture it — a phonebook sorted by `(Last Name, First Name, Birth Year)`**
>
> Finding everyone named `Smith, Ada` born after `1995` jumps straight to one page because `Smith` and `Ada` are exact prefixes (`Equality → Equality → Range`). Asking the same phonebook for everyone named `Ada` regardless of last name forces you to read every page from `A` to `Z` — `First Name` is only sorted *inside* each `Last Name`!

> **Interactive animation:** `t07-btree-composite-prefix`

```sql
CREATE TABLE events (
    id INTEGER PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    payload_bytes INTEGER NOT NULL
) STRICT;

-- ESR Rule: Equality columns (tenant_id, status) first, Range/Sort column (created_at) third!
CREATE INDEX idx_events_tenant_status_created
    ON events(tenant_id, status, created_at);

EXPLAIN QUERY PLAN
SELECT id
FROM events
WHERE tenant_id = 42
  AND status = 'open'
  AND created_at >= '2026-04-01'
ORDER BY created_at DESC;
-- SEARCH events USING COVERING INDEX idx_events_tenant_status_created (tenant_id=? AND status=? AND created_at>?)
```

- **Strength — Logarithmic point lookups AND linear range scans.** Unlike hash indexes, B+Tree leaves handle `<`, `<=`, `BETWEEN`, `ORDER BY`, `MIN()`, `MAX()`, and `LIKE 'prefix%'` (in PostgreSQL the prefix `LIKE` needs the `C` collation or an index with `text_pattern_ops`).
- **Strength — Pre-sorted `ORDER BY ... LIMIT K`.** Walking an index backwards for `ORDER BY created_at DESC LIMIT 20` stops after reading 20 leaf entries without sorting a million rows!
- **Weakness — Low-selectivity trap.** Fetching `60%` of a table via random B-Tree -> heap jumps is *slower* than reading sequential heap pages linearly; a smart cost-based optimizer deliberately ignores the index when selectivity is poor.

> **Warning**
>
> Adding two separate single-column indexes `idx_tenant(tenant_id)` and `idx_created(created_at)` is **far weaker** than one composite index `(tenant_id, created_at)` for `WHERE tenant_id = 42 ORDER BY created_at DESC LIMIT 20`. Single-column indexes force the engine either to scan all 500,000 rows for tenant 42 and sort them, or bitmap-intersect both indexes in memory.

#### Skip Scan: When the First Column Is Missing (PostgreSQL 18+)

1. The index is on `(region, created_at)`, but the query filters only on `created_at`. The leftmost-prefix rule says this index is useless.
2. If the first column has **few distinct values**, the engine can still use it: for each region, it seeks to `(region, wanted date)`. Three regions mean a handful of small seeks instead of a full scan. This is a **skip scan**.
3. `EXPLAIN ANALYZE` shows the number of seeks as `Index Searches`.
4. It does not replace a good index. With 100,000 different values in the first column, 100,000 seeks are slower than a table scan, and the planner will not choose it. MySQL 8 and SQLite (after `ANALYZE`) have their own versions of skip scan.

```sql
-- PostgreSQL 19, 300,000 rows, 3 regions, index on (region, created_at)
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM tickets WHERE created_at = '2026-03-01 00:00+00';
-- Index Scan using idx_region_created on tickets (actual rows=1.00 loops=1)
--   Index Cond: (created_at = '2026-03-01 00:00:00+00'::timestamp with time zone)
--   Index Searches: 7
--   Buffers: shared hit=10 read=14          <-- 24 pages; the full table scan reads 2,500
```

#### Index Housekeeping

1. **Find indexes that nobody uses:** `idx_scan = 0` in `pg_stat_user_indexes`. Check the replicas too (each server has its own counters), and keep indexes that enforce `UNIQUE` or `PRIMARY KEY`.
2. **Remove indexes that another index covers.** An index on `(a)` is not needed when `(a, b)` exists.
3. **Rebuild a bloated index** with `REINDEX INDEX CONCURRENTLY`, which does not block writes.
4. **Test a new index before you drop an old one.** MySQL can hide an index from the planner (`ALTER INDEX ... INVISIBLE`). In PostgreSQL, drop it inside a transaction on a test copy, look at `EXPLAIN`, and roll back.

```sql
-- PostgreSQL: the largest indexes that were never used since the last statistics reset
SELECT relname, indexrelname, idx_scan, pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC
LIMIT 3;
-- pages|pages_bt|0|69 MB
-- t4|t4_pkey|0|40 MB        <-- a primary key: keep it, it guards uniqueness
-- t7|t7_pkey|0|30 MB
```

### Questions

1. Ordering Composite Index Columns Using the `ESR` (Equality-Sort-Range) Rule

```text
Scenario: Multi-tenant ticketing runs `WHERE tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01' ORDER BY created_at DESC`.
Compare indexing `(created_at, tenant_id, status)` against `(tenant_id, status, created_at)`.
```

#### 1. Baseline: Range Column First `(created_at, tenant_id, status)` **Scans Every Tenant's Recent Rows**

Because `created_at >= ?` is an inequality range, the B-Tree seek can only narrow on `created_at>?` and must linearly filter out every other tenant's entries across the range.

```sql
CREATE TABLE events (
    id INTEGER PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    payload_bytes INTEGER NOT NULL
);
CREATE INDEX idx_bad_order ON events(created_at, tenant_id, status);

EXPLAIN QUERY PLAN
SELECT id FROM events
WHERE tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01'
ORDER BY created_at DESC;
-- SEARCH events USING COVERING INDEX idx_bad_order (created_at>?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE events (id INTEGER PRIMARY KEY, tenant_id INTEGER, status TEXT, created_at TEXT, payload_bytes INTEGER);
CREATE INDEX idx_bad_order ON events(created_at, tenant_id, status);
""")
plan = con.execute("""
EXPLAIN QUERY PLAN
SELECT id FROM events WHERE tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01' ORDER BY created_at DESC
""").fetchall()
print(plan[0][3])  # SEARCH events USING COVERING INDEX idx_bad_order (created_at>?)
```

#### 2. Optimal: Equality Prefix First `(tenant_id, status, created_at)` **Tight 3-Column Seek + Free Reverse Sort**

All three predicates bind directly into the B-Tree seek key, scanning **only** tenant 42's open tickets already ordered by `created_at`.

```sql
DROP INDEX idx_bad_order;
CREATE INDEX idx_good_order ON events(tenant_id, status, created_at);

EXPLAIN QUERY PLAN
SELECT id FROM events
WHERE tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01'
ORDER BY created_at DESC;
-- SEARCH events USING COVERING INDEX idx_good_order (tenant_id=? AND status=? AND created_at>?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE events (id INTEGER PRIMARY KEY, tenant_id INTEGER, status TEXT, created_at TEXT, payload_bytes INTEGER);
CREATE INDEX idx_good_order ON events(tenant_id, status, created_at);
""")
plan = con.execute("""
EXPLAIN QUERY PLAN
SELECT id FROM events WHERE tenant_id = 42 AND status = 'open' AND created_at >= '2026-04-01' ORDER BY created_at DESC
""").fetchall()
print(plan[0][3])  # SEARCH events USING COVERING INDEX idx_good_order (tenant_id=? AND status=? AND created_at>?)
```

> **Interactive animation:** `q07-composite-column-order`

2. Eliminating Random Heap Fetches With a Covering Index

```text
Scenario: Billing runs `SELECT SUM(payload_bytes) FROM events WHERE tenant_id = 42 AND status = 'open'` thousands of times per minute.
Compare a 2-column index `(tenant_id, status)` against a covering index including `payload_bytes`.
```

#### 1. Baseline: Non-Covering Index `(tenant_id, status)` **1 Extra Heap Lookup Per Matching Row**

The engine finds matching row IDs in the index, then jumps to scattered heap pages to read `payload_bytes`.

```sql
CREATE INDEX idx_narrow ON events(tenant_id, status);

EXPLAIN QUERY PLAN
SELECT SUM(payload_bytes) FROM events WHERE tenant_id = 42 AND status = 'open';
-- SEARCH events USING INDEX idx_narrow (tenant_id=? AND status=?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE events (id INTEGER PRIMARY KEY, tenant_id INTEGER, status TEXT, payload_bytes INTEGER);
CREATE INDEX idx_narrow ON events(tenant_id, status);
""")
plan = con.execute("EXPLAIN QUERY PLAN SELECT SUM(payload_bytes) FROM events WHERE tenant_id = 42 AND status = 'open'").fetchall()
print(plan[0][3])  # SEARCH events USING INDEX idx_narrow (tenant_id=? AND status=?)
```

#### 2. Optimal: Covering Index `(tenant_id, status, payload_bytes)` **Zero Heap I/O (`USING COVERING INDEX`)**

Appending `payload_bytes` (or using `INCLUDE (payload_bytes)` in PostgreSQL) lets the executor sum bytes straight out of contiguous index leaf pages.

```sql
CREATE INDEX idx_covering ON events(tenant_id, status, payload_bytes);

EXPLAIN QUERY PLAN
SELECT SUM(payload_bytes) FROM events WHERE tenant_id = 42 AND status = 'open';
-- SEARCH events USING COVERING INDEX idx_covering (tenant_id=? AND status=?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE events (id INTEGER PRIMARY KEY, tenant_id INTEGER, status TEXT, payload_bytes INTEGER);
CREATE INDEX idx_covering ON events(tenant_id, status, payload_bytes);
""")
plan = con.execute("EXPLAIN QUERY PLAN SELECT SUM(payload_bytes) FROM events WHERE tenant_id = 42 AND status = 'open'").fetchall()
print(plan[0][3])  # SEARCH events USING COVERING INDEX idx_covering (tenant_id=? AND status=?)
```

3. Indexing Only Active Queue Rows With a Partial Index

```text
Scenario: Workers poll `SELECT id FROM events WHERE status = 'open' AND created_at >= ?` every second.
`99.5%` of table rows have `status = 'closed'` and are never polled by workers.
Compare a full index against a partial index `WHERE status = 'open'`.
```

#### 1. Baseline: Full Table Index on `(status, created_at)` **99.5% Dead Closed-Row Bloat**

Every closed ticket occupies permanent index leaf space and slows down buffer cache residency.

```sql
CREATE INDEX idx_full_status ON events(status, created_at);
-- Indexes 100% of rows even though workers only ever query `status = 'open'`
```

```python
def index_pages_needed(total_rows, active_fraction, entries_per_page=250):
    full_pages = (total_rows + entries_per_page - 1) // entries_per_page
    partial_pages = (int(total_rows * active_fraction) + entries_per_page - 1) // entries_per_page
    return full_pages, partial_pages


print(index_pages_needed(10_000_000, 0.005))  # (40000, 200)
# Full index: 40,000 pages (~320 MB); Partial index: 200 pages (~1.6 MB) — 200x smaller!
```

#### 2. Optimal: Partial Index `WHERE status = 'open'` **200x Smaller RAM Footprint**

When a ticket transitions from `'open'` to `'closed'`, the engine removes it from the partial index automatically, keeping the hot queue index tiny in RAM.

```sql
CREATE INDEX idx_partial_open
    ON events(created_at)
    WHERE status = 'open';

EXPLAIN QUERY PLAN
SELECT id FROM events
WHERE status = 'open' AND created_at >= '2026-04-02';
-- SEARCH events USING COVERING INDEX idx_partial_open (created_at>?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE events (id INTEGER PRIMARY KEY, status TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE INDEX idx_partial_open ON events(created_at) WHERE status = 'open';
""")
plan = con.execute("""
EXPLAIN QUERY PLAN SELECT id FROM events WHERE status = 'open' AND created_at >= '2026-04-02'
""").fetchall()
print(plan[0][3])  # SEARCH events USING COVERING INDEX idx_partial_open (created_at>?)
```

---

<a id="8-reading-query-plans-with-explain"></a>

## 8. Reading Query Plans with `EXPLAIN`

### Theory

- **`EXPLAIN`** `Estimated Cost Only (Safe)` <!-- good -->
- **`EXPLAIN ANALYZE`** `Executes Query! (Wrap DML in ROLLBACK)` <!-- ok -->
- **SARGable Predicate** `col >= '2026-01-01'` <!-- great -->
- **Non-SARGable Predicate** `YEAR(col) = 2026` <!-- bad -->

Guessing why a query is slow wastes days; **`EXPLAIN`** shows the exact operator tree the optimizer chose in milliseconds. Learning to read query plans comes down to three habits: checking the **access path** (`SCAN` vs `SEARCH`), comparing **estimated vs actual rows**, and spotting **non-SARGable predicates** that blind indexes.

1. **`EXPLAIN` vs `EXPLAIN (ANALYZE, BUFFERS)`:**
   1. `EXPLAIN` (`EXPLAIN QUERY PLAN` in SQLite) asks the planner what it *intends* to run based on catalog statistics without touching table rows.
   2. `EXPLAIN (ANALYZE, BUFFERS)` (PostgreSQL) / `EXPLAIN ANALYZE` (MySQL 8+) **actually executes the statement** and annotates every operator node with real elapsed milliseconds, actual row counts, loop iterations, and `shared hit` vs `read` buffer counts. Always wrap `EXPLAIN ANALYZE UPDATE/DELETE ...` inside `BEGIN; ... ROLLBACK;`!
2. **Core Scan Operators You Will See:**
   1. **Sequential Scan (`Seq Scan` / `SCAN table`):** Reads every heap page linearly. Fast for small tables or queries returning `>15–25%` of rows; disastrous for 10-row lookups on 50M-row tables.
   2. **Index Scan (`SEARCH table USING INDEX`):** Walks the B-Tree to matching leaf entries and fetches corresponding heap tuples.
   3. **Index-Only / Covering Scan (`USING COVERING INDEX`):** Answers the query solely from index leaves without touching heap pages.
   4. **Bitmap Index + Bitmap Heap Scan (PostgreSQL):** Collects matching page/tuple bits from one or more indexes into an in-memory bitmap, sorts by physical page number, and reads heap pages sequentially (eliminating random I/O thrashing on medium-selectivity queries!).
3. **SARGability (Search ARGument ABLE Predicates):** A B-Tree on `col` is sorted by raw values of `col`, **not** by `f(col)`. Wrapping an indexed column inside a function, arithmetic expression, implicit type cast, or leading wildcard destroys B-Tree seek order:
   1. `WHERE YEAR(created_at) = 2026` → rewrite as half-open range `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'`.
   2. `WHERE price_cents + 500 > 2000` → isolate the column: `WHERE price_cents > 1500`.
   3. `WHERE LOWER(email) = 'ada@db.io'` → create a matching **expression index** `ON users(LOWER(email))`.
   4. `WHERE title LIKE '%database%'` → use Full-Text Search (`FTS5` / `GIN tsvector`) or trigram index (`pg_trgm`), never a B-Tree.

```text
Example 1: Reading a Plan Node & Spotting the Red Flag

PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)` snippet:
  Seq Scan on audit_logs  (cost=0.00..26259.04 rows=5000 width=53) (actual time=92.40..92.41 rows=3.00 loops=1)
    Filter: (EXTRACT(year FROM created_at) = '2026'::numeric)
    Rows Removed by Filter: 1000000
    Buffers: shared hit=1200 read=10059

Diagnosis in 5 seconds:
  1. `Seq Scan` + `Rows Removed by Filter: 1000000` to return `rows=3` ==> 99.9997% wasted work!
  2. Why was `idx_audit_created` ignored? Non-SARGable `EXTRACT(year FROM created_at)` wrapped the column.
  3. `rows=5000` estimated vs 3 actual: the planner has no statistics for an expression, so it guessed 0.5%.
  4. `read=10059` (79 MiB pulled from SSD) drops to 4 buffer hits once rewritten to `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.
```

> **Analogy** 🗺️
>
> **Picture it — GPS route preview vs post-drive trip telemetry**
>
> **`EXPLAIN`** is the GPS route estimate before you put the car in gear — predicted traffic based on yesterday's averages. **`EXPLAIN ANALYZE`** is driving the route with a stopwatch and fuel meter attached to every intersection: when the GPS predicted 50 cars on a bridge (`rows=50`) and 48,000 trucks actually showed up (`actual rows=48000`), you immediately see why it picked the wrong highway.

> **Interactive animation:** `t08-explain-sargability`

```sql
CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    created_at TEXT NOT NULL
) STRICT;

CREATE INDEX idx_audit_created ON audit_logs(created_at);
CREATE INDEX idx_audit_lower_email ON audit_logs(LOWER(email));

-- Non-SARGable function on `created_at` forces a full SCAN across every index entry:
EXPLAIN QUERY PLAN
SELECT id FROM audit_logs WHERE SUBSTR(created_at, 1, 4) = '2026';
-- SCAN audit_logs USING COVERING INDEX idx_audit_created

-- SARGable half-open range restores O(log N) B-Tree SEARCH:
EXPLAIN QUERY PLAN
SELECT id FROM audit_logs
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';
-- SEARCH audit_logs USING COVERING INDEX idx_audit_created (created_at>? AND created_at<?)
```

- **Strength — Instant root-cause visibility.** `Rows Removed by Filter` and `Buffers: shared read` pinpoint missing or blinded indexes without guesswork.
- **Strength — Expression indexes rescue unavoidable transforms.** Indexing `LOWER(email)` pre-sorts the transformed key so `WHERE LOWER(email) = ?` seeks in `O(log N)`.
- **Weakness — Stale statistics mislead `EXPLAIN`.** After bulk-loading 5 million rows into a fresh table, run `ANALYZE` so the planner does not optimize for a 0-row table!

> **Warning**
>
> Never write `WHERE created_at BETWEEN '2026-01-01' AND '2026-12-31'` on timestamp columns! `'2026-12-31'` expands to `'2026-12-31 00:00:00'`, silently dropping **every event recorded after midnight on December 31st**. Always use half-open intervals: `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.

#### Before and After on PostgreSQL 19

This is the query from Example 1 on a table with 1,000,003 rows, measured before and after the rewrite. Read a plan **from the inside out**, and compare three things: estimated rows, actual rows, and buffers.

```sql
EXPLAIN ANALYZE SELECT * FROM audit_logs WHERE extract(year FROM created_at) = 2026;
-- Seq Scan on audit_logs  (cost=0.00..26259.04 rows=5000 width=53) (actual time=239.299..239.301 rows=3.00 loops=1)
--   Filter: (EXTRACT(year FROM created_at) = '2026'::numeric)
--   Rows Removed by Filter: 1000000
--   Buffers: shared hit=11259
-- Execution Time: 239.322 ms

EXPLAIN ANALYZE SELECT * FROM audit_logs
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';
-- Index Scan using idx_audit_created on audit_logs  (cost=0.42..133.11 rows=2984 width=53) (actual time=0.006..0.007 rows=3.00 loops=1)
--   Index Cond: ((created_at >= '2026-01-01 00:00:00+00'::timestamp with time zone) AND (created_at < '2027-01-01 00:00:00+00'::timestamp with time zone))
--   Index Searches: 1
--   Buffers: shared hit=4
-- Execution Time: 0.025 ms
```

What changed in recent versions, so that old blog posts do not confuse you:

1. **PostgreSQL 18:** `EXPLAIN ANALYZE` shows `Buffers` without asking, row counts have decimals (`rows=3.00`, the average per loop), and index scans show `Index Searches`.
2. **PostgreSQL 19:** `EXPLAIN (ANALYZE, IO)` also shows the asynchronous reads.
3. **`loops=N` multiplies.** `actual rows=2.00 loops=3` means 6 rows in total. The time is per loop as well.
4. **Turn off timing when it disturbs the result:** `EXPLAIN (ANALYZE, TIMING OFF)`. Reading the clock for every row can make a fast plan look slow.

### Questions

1. Rewriting Non-SARGable Date & Case-Insensitive Filters for `O(log N)` B-Tree Seeks

```text
Scenario: `audit_logs(id, email, created_at)` has `idx_audit_created(created_at)`.
  Query A: Find all 2026 logs (currently `WHERE SUBSTR(created_at, 1, 4) = '2026'`).
  Query B: Case-insensitive email lookup `WHERE LOWER(email) = 'ada@db.io'`.
Verify with `EXPLAIN QUERY PLAN` how to turn both full `SCAN` plans into `SEARCH` plans.
```

#### 1. Baseline: Function-Wrapped Columns Without Matching Expression Index **Full Table / Index `SCAN`**

Applying `SUBSTR()` or `LOWER()` to a plain column hides sorted order from the B-Tree, forcing linear inspection of every row.

```sql
CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, email TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
CREATE INDEX idx_audit_raw_email ON audit_logs(email);

EXPLAIN QUERY PLAN
SELECT id FROM audit_logs WHERE SUBSTR(created_at, 1, 4) = '2026';
-- SCAN audit_logs USING COVERING INDEX idx_audit_created

EXPLAIN QUERY PLAN
SELECT id FROM audit_logs WHERE LOWER(email) = 'ada@db.io';
-- SCAN audit_logs USING COVERING INDEX idx_audit_raw_email   (still reads every entry!)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, email TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
CREATE INDEX idx_audit_raw_email ON audit_logs(email);
""")
p1 = con.execute("EXPLAIN QUERY PLAN SELECT id FROM audit_logs WHERE SUBSTR(created_at, 1, 4) = '2026'").fetchall()
p2 = con.execute("EXPLAIN QUERY PLAN SELECT id FROM audit_logs WHERE LOWER(email) = 'ada@db.io'").fetchall()
print(p1[0][3])  # SCAN audit_logs USING COVERING INDEX idx_audit_created
print(p2[0][3])  # SCAN audit_logs USING COVERING INDEX idx_audit_raw_email  <-- full scan of the smaller structure
```

#### 2. Optimal: Half-Open Range Interval + `LOWER(email)` Expression Index **Both Become `O(log N) SEARCH`**

Keep `created_at` bare via half-open bounds `[2026-01-01, 2027-01-01)` and index the exact `LOWER(email)` expression queried by `WHERE`.

```sql
CREATE INDEX idx_audit_lower_email ON audit_logs(LOWER(email));

EXPLAIN QUERY PLAN
SELECT id FROM audit_logs
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';
-- SEARCH audit_logs USING COVERING INDEX idx_audit_created (created_at>? AND created_at<?)

EXPLAIN QUERY PLAN
SELECT id FROM audit_logs WHERE LOWER(email) = 'ada@db.io';
-- SEARCH audit_logs USING COVERING INDEX idx_audit_lower_email (<expr>=?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, email TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
CREATE INDEX idx_audit_lower_email ON audit_logs(LOWER(email));
""")
p1 = con.execute("""
EXPLAIN QUERY PLAN SELECT id FROM audit_logs WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'
""").fetchall()
p2 = con.execute("EXPLAIN QUERY PLAN SELECT id FROM audit_logs WHERE LOWER(email) = 'ada@db.io'").fetchall()
print(p1[0][3])  # SEARCH audit_logs USING COVERING INDEX idx_audit_created (created_at>? AND created_at<?)
print(p2[0][3])  # SEARCH audit_logs USING COVERING INDEX idx_audit_lower_email (<expr>=?)
```

> **Interactive animation:** `q08-sargable-rewrite`

2. Eliminating Temp Sort B-Trees (`USE TEMP B-TREE FOR ORDER BY`)

```text
Scenario: Product listing runs `SELECT id, price_cents FROM items WHERE category = 'gpu' ORDER BY price_cents ASC LIMIT 10`.
With only `idx_cat(category)`, `EXPLAIN QUERY PLAN` warns `USE TEMP B-TREE FOR ORDER BY` (sorting all 80,000 GPUs!).
Eliminate the temp sort completely.
```

#### 1. Baseline: Single-Column Filter Index `idx_cat(category)` **Sorts All Matching Rows in Temp Memory**

`idx_cat` narrows to `'gpu'`, but within `'gpu'` rows are unordered by `price_cents`, forcing an `O(M log K)` sort across all `M` GPUs.

```sql
CREATE TABLE items (id INTEGER PRIMARY KEY, category TEXT, price_cents INTEGER);
CREATE INDEX idx_cat ON items(category);

EXPLAIN QUERY PLAN
SELECT id, price_cents FROM items WHERE category = 'gpu' ORDER BY price_cents ASC LIMIT 10;
-- SEARCH items USING INDEX idx_cat (category=?)
-- USE TEMP B-TREE FOR ORDER BY
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE items (id INTEGER PRIMARY KEY, category TEXT, price_cents INTEGER);
CREATE INDEX idx_cat ON items(category);
""")
plan = con.execute("""
EXPLAIN QUERY PLAN SELECT id, price_cents FROM items WHERE category = 'gpu' ORDER BY price_cents ASC LIMIT 10
""").fetchall()
print([r[3] for r in plan])
# ['SEARCH items USING INDEX idx_cat (category=?)', 'USE TEMP B-TREE FOR ORDER BY']
```

#### 2. Optimal: Equality + Sort Index `idx_cat_price(category, price_cents)` **Streams First 10 Leaves, Zero Sort**

Adding `price_cents` after `category` pre-sorts all `'gpu'` entries by price so `LIMIT 10` stops immediately after reading 10 leaf entries.

```sql
CREATE INDEX idx_cat_price ON items(category, price_cents);

EXPLAIN QUERY PLAN
SELECT id, price_cents FROM items WHERE category = 'gpu' ORDER BY price_cents ASC LIMIT 10;
-- SEARCH items USING COVERING INDEX idx_cat_price (category=?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE items (id INTEGER PRIMARY KEY, category TEXT, price_cents INTEGER);
CREATE INDEX idx_cat_price ON items(category, price_cents);
""")
plan = con.execute("""
EXPLAIN QUERY PLAN SELECT id, price_cents FROM items WHERE category = 'gpu' ORDER BY price_cents ASC LIMIT 10
""").fetchall()
print([r[3] for r in plan])
# ['SEARCH items USING COVERING INDEX idx_cat_price (category=?)']
```

---

<a id="9-acid-transactions-and-atomic-commits"></a>

## 9. ACID Transactions & Atomic Commits

### Theory

- **Atomicity** `All-or-Nothing (Undo Log / MVCC)` <!-- great -->
- **Consistency** `Constraints + Invariants Hold` <!-- good -->
- **Isolation** `Concurrent Tx Safety` <!-- good -->
- **Durability** `WAL fsync Survives Power Loss` <!-- great -->

A **transaction** groups multiple SQL reads and writes into a single logical unit of work governed by **ACID** guarantees, turning messy partial crashes and mid-request exceptions into clean binary outcomes: either **every** statement commits durably, or **none** of them ever happened.

1. **Atomicity (`BEGIN` / `COMMIT` / `ROLLBACK`):** Powered by Undo records or MVCC tuple visibility. If statement #4 out of 5 raises a constraint error or the app server loses power mid-flight, the engine aborts the transaction so statements #1–#3 vanish cleanly.
2. **Consistency:** A collaborative invariant between the engine (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`) and application transactions (such as total ledger credits equalling debits). Every committed transaction moves the database from one valid state to another.
3. **Isolation:** Concurrent transactions executing simultaneously cannot corrupt one another's intermediate work (tuned via isolation levels from `Read Committed` to `Serializable`).
4. **Durability:** Once `COMMIT` returns success to the client, the transaction's redo records have been flushed (`fsync`) to non-volatile Write-Ahead Log storage — pulling the power cord a microsecond later will still replay the commit on reboot.
5. **Subtransactions via `SAVEPOINT`:** Inside an active transaction, `SAVEPOINT sp_name` sets a partial recovery marker. If an optional side-effect (like logging a promotional badge) fails, `ROLLBACK TO SAVEPOINT sp_name` undoes *only* work after that marker while keeping the core payment transaction alive to `COMMIT`!
6. **The Autocommit Default:** Most SQL consoles and ORMs run in **autocommit mode** unless you open an explicit transaction block — meaning every individual `UPDATE` commits immediately on its own and cannot be rolled back if the very next line crashes.

```text
Example 1: Autocommit Disaster vs Explicit `BEGIN ... COMMIT` on a $30 Transfer

Autocommit (BROKEN):
  1. UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada';   --> immediately COMMITTED!
  2. [App pod OOM-killed before crediting 'bob']                  --> $30 vanished forever!

Explicit Transaction + SAVEPOINT (SAFE):
  1. BEGIN;
  2. UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada';
  3. UPDATE accounts SET cents = cents + 3000 WHERE id = 'bob';
  4. SAVEPOINT sp_bonus;
  5.   INSERT INTO bonus_log ... (fails!) -> ROLLBACK TO sp_bonus; (transfer above stays intact!)
  6. COMMIT;  --> Both balance updates become visible & durable at the exact same instant.
```

> **Analogy** ⚖️
>
> **Picture it — real-estate escrow closing**
>
> You never hand the seller a suitcase of cash on Monday and hope they mail you the house deed on Wednesday (**autocommit**). Both the wired funds and the signed deed enter a locked **escrow vault** (`BEGIN`). Only when every signature and title check passes does the escrow officer release the cash and record the deed simultaneously (`COMMIT`); if any check fails, everyone gets their exact original documents back (`ROLLBACK`).

> **Interactive animation:** `t09-acid-transfer`

```sql
CREATE TABLE accounts (
    id TEXT PRIMARY KEY,
    cents INTEGER NOT NULL CHECK (cents >= 0)
) STRICT;

INSERT INTO accounts VALUES ('ada', 10000), ('bob', 2000);

BEGIN;
UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada';
UPDATE accounts SET cents = cents + 3000 WHERE id = 'bob';
COMMIT;

SELECT id, cents FROM accounts ORDER BY id;
-- ada|7000
-- bob|5000
```

- **Strength — Crash-proof multi-table invariants.** Order creation, line-item insertion, and inventory deduction commit or abort as a single indivisible event.
- **Strength — Partial recovery with `SAVEPOINT`.** Non-critical enrichment failures never abort a core customer checkout.
- **Weakness — Long-lived open transactions poison the engine.** An idle open transaction (`idle in transaction` in Postgres) holds row locks, pins connection-pool slots, and blocks `VACUUM` from reclaiming dead tuples across the entire database!

> **Warning**
>
> **Never make external network/HTTP calls (Stripe, email APIs, LLMs, S3 uploads) inside `BEGIN ... COMMIT`!** A 400 ms third-party API call stretches a 1 ms database lock by **400×**, capping single-row throughput at `2.5 req/s` and starving your entire connection pool when the external API slows down.

#### Idempotency Keys: Retries Without a Second Charge

A client sends `POST /payments`, the network drops, and the client tries again. The server cannot know whether the first request worked. An **idempotency key** solves this:

1. The client creates a random key **once per payment** and sends the same key with every retry.
2. The server inserts the key into a table with a `UNIQUE` constraint, **in the same transaction** as the payment.
3. If the key is new, do the work and save the response next to the key.
4. If the key exists, do nothing and return the saved response.
5. Save a hash of the request body as well. The same key with a different body is a client bug: answer `422`.

Question 3 shows the full code. Keep keys for about 24 hours to a few days, then delete them in batches.

### Questions

1. Atomic Funds Transfer With Non-Fatal Optional Bonus Logging (`SAVEPOINT`)

```text
Scenario: Transfer `3000` cents from `'ada'` (`10000`) to `'bob'` (`2000`). Inside the same workflow,
attempt an optional `bonus_log` insert; if the bonus insert fails, roll back ONLY the bonus step and still
commit the `3000`-cent transfer atomically.
```

#### 1. Baseline: Separate Autocommit Statements **Half-Applied State on Error**

Running updates without `BEGIN` commits the debit immediately; if a crash occurs before the credit, money disappears, and if a full `ROLLBACK` fires on a trivial bonus log failure, the user's payment fails unnecessarily.

```sql
-- Anti-pattern 1: Autocommit debits 'ada' immediately even if the next statement crashes
UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada';
-- If network drops here, 'ada' lost 3000 cents and 'bob' received 0!
```

```python
import sqlite3

con = sqlite3.connect(":memory:", isolation_level=None)  # autocommit enabled
con.executescript("""
CREATE TABLE accounts (id TEXT PRIMARY KEY, cents INTEGER NOT NULL CHECK (cents >= 0));
INSERT INTO accounts VALUES ('ada', 10000), ('bob', 2000);
""")
try:
    con.execute("UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada'")
    raise RuntimeError("Network drop before crediting bob!")
except RuntimeError:
    pass

print(con.execute("SELECT SUM(cents) FROM accounts").fetchone()[0])  # 9000  <-- 3000 cents lost!
```

#### 2. Optimal: Explicit Transaction + `SAVEPOINT` Subtransaction **100% Conservation + Graceful Fallback**

Wrap the transfer in `BEGIN ... COMMIT` and isolate the optional bonus write behind `SAVEPOINT sp_bonus`.

```sql
CREATE TABLE bonus_log (id INTEGER PRIMARY KEY, note TEXT NOT NULL) STRICT;

BEGIN;
UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada';
UPDATE accounts SET cents = cents + 3000 WHERE id = 'bob';

SAVEPOINT sp_bonus;
-- Suppose optional bonus insert fails; recover cleanly to sp_bonus:
ROLLBACK TO SAVEPOINT sp_bonus;
RELEASE SAVEPOINT sp_bonus;

COMMIT;

SELECT id, cents FROM accounts ORDER BY id;
-- ada|7000
-- bob|5000
```

```python
import sqlite3

con = sqlite3.connect(":memory:", isolation_level=None)
con.executescript("""
CREATE TABLE accounts (id TEXT PRIMARY KEY, cents INTEGER NOT NULL CHECK (cents >= 0)) STRICT;
CREATE TABLE bonus_log (id INTEGER PRIMARY KEY, note TEXT NOT NULL) STRICT;
INSERT INTO accounts VALUES ('ada', 10000), ('bob', 2000);
""")

con.execute("BEGIN")
con.execute("UPDATE accounts SET cents = cents - 3000 WHERE id = 'ada'")
con.execute("UPDATE accounts SET cents = cents + 3000 WHERE id = 'bob'")
con.execute("SAVEPOINT sp_bonus")
try:
    con.execute("INSERT INTO bonus_log VALUES (1, NULL)")  # triggers NOT NULL error
except sqlite3.IntegrityError:
    con.execute("ROLLBACK TO SAVEPOINT sp_bonus")
con.execute("RELEASE SAVEPOINT sp_bonus")
con.execute("COMMIT")

print(con.execute("SELECT id, cents FROM accounts ORDER BY id").fetchall())
# [('ada', 7000), ('bob', 5000)]
```

> **Interactive animation:** `q09-atomic-transfer`

2. Quantifying Why External HTTP Calls Must Stay Outside Database Transactions

```text
Scenario: Every checkout updates a hot merchant summary row.
  - Approach 1 calls a 400 ms payment gateway INSIDE `BEGIN ... COMMIT` (holding the row lock for 400 ms).
  - Approach 2 records a `'pending'` order in Tx1 (2 ms), calls the gateway outside any DB transaction,
    and finalizes `'paid'` in Tx2 (2 ms).
Compare maximum serialized throughput (checkouts/sec) on that merchant row.
```

#### 1. Baseline: External 400 ms RPC Inside Open DB Transaction **Capped at 2 TPS!**

By Little's Law, holding an exclusive row lock for `400 ms` serializes contenders to at most `1000 / 400 = 2.5` transactions per second.

```python
def max_row_tps(lock_hold_ms):
    return int(1000 // lock_hold_ms)


print(max_row_tps(400))  # 2  (2.5 rounded down)
# Disaster: about 2 checkouts/sec ceiling + connection pool exhaustion during gateway latency spikes!
```

```javascript
function maxRowTps(lockHoldMs) {
    return Math.floor(1000 / lockHoldMs);
}

console.log(maxRowTps(400)); // 2
```

#### 2. Optimal: Split Into Two 2 ms Local State-Machine Transactions **250x Higher Throughput**

Commit `'pending'` in `2 ms`, release the database connection back to the pool during the `400 ms` HTTP call, and finalize in a second `2 ms` transaction.

```python
def max_row_tps(lock_hold_ms):
    return int(1000 // lock_hold_ms)


# Hot merchant row is only locked during the 2 ms finalize transaction
print(max_row_tps(2))  # 500
# 250x higher throughput (500 TPS vs 2 TPS) and DB connections sit free during network I/O!
```

```javascript
function maxRowTps(lockHoldMs) {
    return Math.floor(1000 / lockHoldMs);
}

console.log(maxRowTps(2)); // 500
```

3. Make `POST /payments` Safe to Retry With an Idempotency Key

```text
Scenario: A mobile app times out after 5 seconds and retries. Two identical requests now run at the
same moment on two servers. The customer must be charged exactly once, and both requests must get
the same answer. Use PostgreSQL and the `pg` driver.
```

#### 1. Baseline: `SELECT` the Key, Then `INSERT` **Both Requests Pass the Check**

Both servers look for the key before either has written it. Both find nothing, and both charge the card. This is the same check-then-act race as in the inventory question (topic 3).

```javascript
// Simulated with two interleaved requests: both read before either writes
const keys = new Map();
const payments = [];

const seenA = keys.has("k-1");
const seenB = keys.has("k-1");
if (!seenA) { payments.push("charge by A"); keys.set("k-1", "A"); }
if (!seenB) { payments.push("charge by B"); keys.set("k-1", "B"); }
console.log(payments); // [ 'charge by A', 'charge by B' ]
```

#### 2. Optimal: Insert the Key First, in the Same Transaction **One Charge, Two Equal Answers**

`INSERT ... ON CONFLICT DO NOTHING` makes the second request **wait** until the first transaction ends. After the first `COMMIT`, the second one sees the key and returns the saved response. If the first one fails and rolls back, its key disappears, and the second one does the work.

```javascript
// npm install pg     (tested with PostgreSQL 19)
const { Pool } = require("pg");
const { createHash } = require("node:crypto");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// CREATE TABLE payments (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, order_id int, cents int);
// CREATE TABLE idempotency_keys (key text PRIMARY KEY, request_hash text NOT NULL, response jsonb);

async function pay(key, body) {
    const hash = createHash("sha256").update(JSON.stringify(body)).digest("hex");
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const claimed = await client.query(
            "INSERT INTO idempotency_keys (key, request_hash) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
            [key, hash]
        );
        if (claimed.rowCount === 0) {
            const { rows: [saved] } = await client.query(
                "SELECT request_hash, response FROM idempotency_keys WHERE key = $1", [key]
            );
            await client.query("COMMIT");
            if (saved.request_hash !== hash) return { status: 422, error: "key reused with another body" };
            return { ...saved.response, replayed: true };
        }
        const { rows: [p] } = await client.query(
            "INSERT INTO payments (order_id, cents) VALUES ($1, $2) RETURNING id::int", [body.order, body.cents]
        );
        const response = { status: 201, payment: p.id };
        await client.query("UPDATE idempotency_keys SET response = $2 WHERE key = $1", [key, response]);
        await client.query("COMMIT");
        return response;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function main() {
    const body = { order: 501, cents: 4900 };
    console.log(await Promise.all([pay("k-1", body), pay("k-1", body)]));
    // [
    //   { status: 201, payment: 1 },
    //   { status: 201, payment: 1, replayed: true }
    // ]      (which of the two is the replay depends on who was faster)
    console.log(await pay("k-1", { order: 501, cents: 1 }));
    // { status: 422, error: 'key reused with another body' }
    await pool.end();
}
main();
// If the charge happens at an external provider, do NOT call it inside this transaction (see question 2):
// save the payment as 'pending', commit, call the provider with the same key, then save the result.
```

> **Interactive animation:** `q09-idempotency-key`

---

<a id="10-concurrency-locks-and-isolation-basics"></a>

## 10. Concurrency, Row Locks & Isolation Basics

### Theory

- **MVCC Default** `Readers Don't Block Writers` <!-- great -->
- **Pessimistic Lock** `SELECT ... FOR UPDATE` <!-- ok -->
- **Optimistic CAS** `UPDATE ... WHERE version = ?` <!-- great -->
- **Queue Workers** `FOR UPDATE SKIP LOCKED` <!-- great -->

Modern databases use **Multi-Version Concurrency Control (MVCC)** so ordinary `SELECT` readers view a consistent snapshot without blocking concurrent `UPDATE` writers. However, **two writers reading and updating the same logical resource** (`seat = 'free'`, `stock = 1`) will still clobber each other under the default `Read Committed` isolation level unless you coordinate writes explicitly!

1. **Everyday Isolation Levels at a Glance:**
   1. **`Read Committed` (PostgreSQL, Oracle, SQL Server default):** Every statement sees only data committed before *that statement* began. Prevents dirty reads, **does not** prevent non-repeatable reads or lost updates in read-then-write application code!
   2. **`Repeatable Read` (MySQL InnoDB default):** Every statement in a transaction sees a consistent snapshot from the *first* read of the transaction. (PostgreSQL also automatically aborts concurrent conflicting updates to the same row here with a serialization error.)
2. **Pessimistic Locking (`SELECT ... FOR UPDATE`):** Acquires an exclusive row lock **at read time** so rival writers wait until you `COMMIT`. Best when contention is high and retrying work is expensive.
3. **Optimistic Concurrency Control (Compare-And-Swap / `version` column):** Read without locking, then execute an atomic conditional write: `UPDATE seats SET status = 'booked', holder = ? WHERE seat_no = 'A1' AND status = 'free' RETURNING *` (or `WHERE id = ? AND version = ?`). If `0` rows return, another buyer won first. No lock is held while the user thinks; a rival `UPDATE` waits only for the few milliseconds until the first one commits.
4. **Preventing Two-Row Deadlocks (`ORDER BY id ASC`):** When Transaction 1 locks Account A then Account B while Transaction 2 locks Account B then Account A, neither can proceed (**Deadlock**). Sorting target IDs into a deterministic global order (`min(A, B)` before `max(A, B)`) makes cycles mathematically impossible.
5. **Lock-Free Worker Queues (`FOR UPDATE SKIP LOCKED`):** When 20 background workers poll a `jobs` table, `SELECT ... WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` lets each worker grab the next *unlocked* ready job instantaneously instead of queuing behind Worker #1.

> **Diagram:** `skip-locked-queue` — Each worker takes the first job that nobody holds. Jobs 1 to 5: worker 1 locks job 1, worker 2 skips it and locks job 2, worker 3 skips both and locks job 3. No worker waits.

```text
Example 1: Double-Booking Bug vs Atomic Compare-And-Swap (`UPDATE ... WHERE status = 'free'`)

Broken Read-Then-Write under Read Committed:
  T1 (Ada): SELECT status FROM seats WHERE seat_no='A1' --> 'free'
  T2 (Bob): SELECT status FROM seats WHERE seat_no='A1' --> 'free'   (T1 hasn't committed yet!)
  T1 (Ada): UPDATE seats SET holder='ada' WHERE seat_no='A1'; COMMIT;
  T2 (Bob): UPDATE seats SET holder='bob' WHERE seat_no='A1'; COMMIT; --> Ada's ticket silently overwritten!

Atomic Conditional UPDATE (Compare-And-Swap):
  T1 (Ada): UPDATE seats SET status='booked', holder='ada' WHERE seat_no='A1' AND status='free' RETURNING *;
            --> Matches 1 row! Ada wins ('A1', 'ada').
  T2 (Bob): UPDATE seats SET status='booked', holder='bob' WHERE seat_no='A1' AND status='free' RETURNING *;
            --> Re-evaluates after T1 commits: status is now 'booked' -> 0 rows updated! Bob gets clean "Sold Out".
```

> **Analogy** 🪑
>
> **Picture it — reserving a café table**
>
> Looking through the café window from across the street (`SELECT`) and then walking over two minutes later (`UPDATE`) guarantees someone else will sit down first (**Read-Then-Write race**). **Pessimistic locking** (`FOR UPDATE`) phones ahead and asks the host to rope off the table while you decide. **Optimistic CAS** walks up and sits down *only if the chair is still empty right now* — if occupied, you immediately pivot without holding up a line.

> **Interactive animation:** `t10-pessimistic-vs-optimistic`

```sql
CREATE TABLE seats (
    seat_no TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    holder TEXT
) STRICT;

INSERT INTO seats VALUES ('A1', 'free', NULL);

-- Buyer 1 (Ada): Atomic Compare-And-Swap succeeds and returns the booked row
UPDATE seats
SET status = 'booked', holder = 'ada'
WHERE seat_no = 'A1' AND status = 'free'
RETURNING seat_no, holder;
-- A1|ada

-- Buyer 2 (Bob): Runs the exact same SQL; predicate `status = 'free'` is now FALSE -> 0 rows!
UPDATE seats
SET status = 'booked', holder = 'bob'
WHERE seat_no = 'A1' AND status = 'free'
RETURNING seat_no, holder;
-- (0 rows returned — clean conflict detection with zero double-booking)
```

- **Strength — Optimistic CAS scales under read-heavy traffic.** Zero row locks are held while users think or fill out forms.
- **Strength — `FOR UPDATE SKIP LOCKED` turns Postgres/MySQL into a durable task queue.** Dozens of workers pull disjoint jobs concurrently without head-of-line blocking.
- **Weakness — Unordered multi-row locks deadlock under load.** Always sort IDs (`ORDER BY id`) before issuing multi-row `FOR UPDATE` or batch `UPDATE` statements.

> **Warning**
>
> Some ORMs write back *every* column of an in-memory object fetched 50 ms ago: Django's `model.save()` (without `update_fields`) and Hibernate's default entity update do this. ActiveRecord and SQLAlchemy send only the changed columns, but `stock = stock_i_read - 1` is still a lost update on that one column. Use database-side atomic expressions (`F('stock') - 1`) or optimistic `version` columns on shared mutable entities.

#### Proof: Two Workers, One Job (PostgreSQL)

We ran the queue query from question 3 on PostgreSQL 19 with two connections. Worker 1 stays in its transaction while worker 2 starts. Only the end of the inner `SELECT` differs:

```sql
UPDATE job_queue SET state = 'running', worker = $1
WHERE id = (
    SELECT id FROM job_queue WHERE state = 'ready' ORDER BY id LIMIT 1
    FOR UPDATE SKIP LOCKED        -- <-- try it without this line
)
RETURNING id, worker;
-- no lock clause:           w1 gets job 1, w2 waits, then ALSO gets job 1   (the email is sent twice!)
-- FOR UPDATE:               w1 gets job 1, w2 waits, then gets job 2        (correct, but one at a time)
-- FOR UPDATE SKIP LOCKED:   w1 gets job 1, w2 gets job 2 at once            (correct and parallel)
```

1. **Why the first version fails:** worker 2 chose `id = 1` before it had to wait. After worker 1 commits, PostgreSQL checks the outer condition again. That condition is only `id = 1`, which is still true.
2. **Plan for crashed workers.** Save `locked_at`, and let a cleanup job return rows that have been `running` for too long. Every job must therefore be safe to run twice.
3. **Keep the queue table small.** Delete finished jobs or move them away. A queue with millions of dead rows makes every claim slower.

#### SQLite: One Writer at a Time

SQLite is an excellent database for a single server, a desktop app, or tests, but it locks differently:

1. **Turn on WAL mode** (`PRAGMA journal_mode = WAL`). Then readers and one writer can work at the same time. In the default mode, a writer blocks readers.
2. **Only one connection can write at any moment.** Set `PRAGMA busy_timeout = 5000`, so that the others wait instead of failing at once.
3. **Start writing transactions with `BEGIN IMMEDIATE`.** Plain `BEGIN` takes the write lock late, at the first `UPDATE`. If another connection has committed since your first `SELECT`, that `UPDATE` fails with `database is locked` (`SQLITE_BUSY_SNAPSHOT`), and `busy_timeout` cannot help.

```javascript
const { DatabaseSync } = require("node:sqlite");
const { mkdtempSync } = require("node:fs");
const { join } = require("node:path");
const file = join(mkdtempSync(join(require("node:os").tmpdir(), "db-")), "app.db");

const a = new DatabaseSync(file), b = new DatabaseSync(file);
a.exec("PRAGMA journal_mode = WAL; CREATE TABLE t (id INTEGER PRIMARY KEY, n INTEGER); INSERT INTO t VALUES (1, 10)");

// Both transactions read first and write later
a.exec("BEGIN"); b.exec("BEGIN");
a.prepare("SELECT n FROM t").get(); b.prepare("SELECT n FROM t").get();
a.exec("UPDATE t SET n = n + 1"); a.exec("COMMIT");
try { b.exec("UPDATE t SET n = n + 1"); } catch (err) { console.log(err.message, err.errcode); } // database is locked 517
b.exec("ROLLBACK");

// Fix: ask for the write lock at the start, then read and write safely
b.exec("BEGIN IMMEDIATE; UPDATE t SET n = n + 1; COMMIT");
console.log(b.prepare("SELECT n FROM t").get().n); // 12
```

### Questions

1. Preventing Double-Booking of the Final Seat With Atomic Compare-And-Swap

```text
Scenario: Seat `'A1'` starts `'free'`. Buyers `'ada'` and `'bob'` submit booking requests simultaneously.
Guarantee at most ONE buyer receives confirmation without holding locks across user think-time.
```

#### 1. Baseline: Application `SELECT` Check Followed by Unconditional `UPDATE` **Double-Books Seat!**

Both requests read `status == 'free'` before either writes; both return HTTP 200 OK to two different customers, and Bob overwrites Ada's seat assignment.

```sql
-- Both buyers run SELECT concurrently and see 'free':
SELECT status FROM seats WHERE seat_no = 'A1';
-- free

-- Both run unconditional UPDATE; Bob silently overwrites Ada!
UPDATE seats SET status = 'booked', holder = 'ada' WHERE seat_no = 'A1';
UPDATE seats SET status = 'booked', holder = 'bob' WHERE seat_no = 'A1';
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("CREATE TABLE seats (seat_no TEXT PRIMARY KEY, status TEXT, holder TEXT); INSERT INTO seats VALUES ('A1', 'free', NULL);")

# Simulating two concurrent handlers that both read 'free' before writing
snap_ada = con.execute("SELECT status FROM seats WHERE seat_no = 'A1'").fetchone()[0]
snap_bob = con.execute("SELECT status FROM seats WHERE seat_no = 'A1'").fetchone()[0]
winners = []
if snap_ada == "free":
    con.execute("UPDATE seats SET status = 'booked', holder = 'ada' WHERE seat_no = 'A1'")
    winners.append("ada")
if snap_bob == "free":
    con.execute("UPDATE seats SET status = 'booked', holder = 'bob' WHERE seat_no = 'A1'")
    winners.append("bob")
print(winners)  # ['ada', 'bob']  <-- Both told they won!
```

#### 2. Optimal: Conditional `UPDATE ... WHERE status = 'free' RETURNING` **Exactly 1 Winner**

Guard the mutation on `AND status = 'free'` (or `AND version = ?`) so the engine atomically serializes contenders on the row latch.

```sql
CREATE TABLE seats (seat_no TEXT PRIMARY KEY, status TEXT NOT NULL, holder TEXT) STRICT;
INSERT INTO seats VALUES ('A1', 'free', NULL);

UPDATE seats SET status = 'booked', holder = 'ada'
WHERE seat_no = 'A1' AND status = 'free'
RETURNING seat_no, holder;
-- A1|ada

UPDATE seats SET status = 'booked', holder = 'bob'
WHERE seat_no = 'A1' AND status = 'free'
RETURNING seat_no, holder;
-- (0 rows)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("CREATE TABLE seats (seat_no TEXT PRIMARY KEY, status TEXT NOT NULL, holder TEXT) STRICT; INSERT INTO seats VALUES ('A1', 'free', NULL);")


def try_book(seat_no, buyer):
    return con.execute(
        "UPDATE seats SET status = 'booked', holder = ? WHERE seat_no = ? AND status = 'free' RETURNING seat_no, holder",
        (buyer, seat_no),
    ).fetchone()


print(try_book("A1", "ada"))  # ('A1', 'ada')
print(try_book("A1", "bob"))  # None
```

> **Interactive animation:** `q10-seat-booking-cas`

2. Eliminating AB/BA Transfer Deadlocks via Canonical Lock Ordering

```text
Scenario: Tx1 transfers from `acc_9` -> `acc_2` while Tx2 simultaneously transfers from `acc_2` -> `acc_9`.
Show why locking in `(sender, receiver)` order deadlocks and how canonical ID ordering eliminates the cycle.
```

#### 1. Baseline: Locking `(sender, receiver)` in Caller Order **Cyclic Wait (`acc_9 <-> acc_2`)**

Tx1 locks `acc_9` and waits for `acc_2`, while Tx2 locks `acc_2` and waits for `acc_9` — forcing the deadlock detector to kill one transaction.

```python
def lock_order_naive(sender, receiver):
    return [sender, receiver]


print(lock_order_naive("acc_9", "acc_2"))  # ['acc_9', 'acc_2']
print(lock_order_naive("acc_2", "acc_9"))  # ['acc_2', 'acc_9']
# Cycle: Tx1 holds acc_9 -> wants acc_2; Tx2 holds acc_2 -> wants acc_9 (DEADLOCK!)
```

```javascript
function lockOrderNaive(sender, receiver) {
    return [sender, receiver];
}

console.log(lockOrderNaive("acc_9", "acc_2")); // [ 'acc_9', 'acc_2' ]
console.log(lockOrderNaive("acc_2", "acc_9")); // [ 'acc_2', 'acc_9' ]
```

#### 2. Optimal: Acquire Row Locks in Sorted Primary-Key Order **Zero Deadlock Cycles**

Both transactions request `acc_2` **first** (`SELECT ... WHERE id IN (?, ?) ORDER BY id ASC FOR UPDATE`); the second arrival simply waits cleanly for the first to commit, then proceeds!

```python
# Approach: Always sort resource IDs globally before acquiring `FOR UPDATE` row locks
def lock_pair_ordered(acct_a, acct_b):
    return [acct_a, acct_b] if acct_a < acct_b else [acct_b, acct_a]


print(lock_pair_ordered("acc_9", "acc_2"))  # ['acc_2', 'acc_9']
print(lock_pair_ordered("acc_2", "acc_9"))  # ['acc_2', 'acc_9']
# Both transactions acquire `acc_2` first -> strict topological order, zero cycles possible.
```

```javascript
function lockPairOrdered(acctA, acctB) {
    return acctA < acctB ? [acctA, acctB] : [acctB, acctA];
}

console.log(lockPairOrdered("acc_9", "acc_2")); // [ 'acc_2', 'acc_9' ]
console.log(lockPairOrdered("acc_2", "acc_9")); // [ 'acc_2', 'acc_9' ]
```

3. Atomic Non-Colliding Job Queue Claiming Across Workers

```text
Scenario: Workers `w1` and `w2` poll `job_queue(id, payload, state, worker)` where jobs 1 and 2 are `'ready'`.
Claim one distinct job per worker atomically.
```

#### 1. Baseline: Uncoordinated `SELECT id ... LIMIT 1` Then `UPDATE` **Workers Collide on Job #1**

Without atomic claiming or `FOR UPDATE SKIP LOCKED`, every idle worker reads `id = 1` and executes duplicate side effects (sending duplicate emails!).

```sql
-- Buggy: 10 workers polling simultaneously all read id = 1!
SELECT id, payload FROM job_queue WHERE state = 'ready' ORDER BY id LIMIT 1;
```

```python
# If 2 workers both read id=1 before updating state='running', email-1 sends twice!
duplicate_reads = [1, 1]
print(len(set(duplicate_reads)) == len(duplicate_reads))  # False
```

#### 2. Optimal: Atomic `UPDATE ... RETURNING` (With `FOR UPDATE SKIP LOCKED` in Postgres) **Disjoint Claims**

Claim and transition `state = 'running'` in a single statement. SQLite allows one writer at a time, so the statement below is safe as written. **In PostgreSQL it is not safe without a row lock:** two workers can both pick job `1` in the inner `SELECT`; the second `UPDATE` waits, then rechecks only `id = 1` (still true) and claims the same job again. `FOR UPDATE` fixes that, and `SKIP LOCKED` also removes the waiting.

```sql
CREATE TABLE job_queue (id INTEGER PRIMARY KEY, payload TEXT, state TEXT, worker TEXT);
INSERT INTO job_queue VALUES (1, 'email-1', 'ready', NULL), (2, 'email-2', 'ready', NULL);

-- Worker w1 claims job 1 (PostgreSQL: the inner SELECT MUST end with `FOR UPDATE SKIP LOCKED`)
UPDATE job_queue
SET state = 'running', worker = 'w1'
WHERE id = (SELECT id FROM job_queue WHERE state = 'ready' ORDER BY id LIMIT 1)
RETURNING id, payload, worker;
-- 1|email-1|w1

-- Worker w2 immediately claims job 2 with zero collision
UPDATE job_queue
SET state = 'running', worker = 'w2'
WHERE id = (SELECT id FROM job_queue WHERE state = 'ready' ORDER BY id LIMIT 1)
RETURNING id, payload, worker;
-- 2|email-2|w2
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE job_queue (id INTEGER PRIMARY KEY, payload TEXT, state TEXT, worker TEXT);
INSERT INTO job_queue VALUES (1, 'email-1', 'ready', NULL), (2, 'email-2', 'ready', NULL);
""")


def claim_job(worker_id):
    return con.execute(
        """
        UPDATE job_queue
        SET state = 'running', worker = ?
        WHERE id = (SELECT id FROM job_queue WHERE state = 'ready' ORDER BY id LIMIT 1)
        RETURNING id, payload, worker
        """,
        (worker_id,),
    ).fetchone()


print(claim_job("w1"))  # (1, 'email-1', 'w1')
print(claim_job("w2"))  # (2, 'email-2', 'w2')
```

---

<a id="11-pagination-batching-and-query-patterns"></a>

## 11. Pagination, Batching & Everyday Query Patterns

### Theory

- **`OFFSET 100000`** `O(Offset) Scan-and-Discard` <!-- bad -->
- **Keyset Cursor** `O(log N) Direct B-Tree Seek` <!-- great -->
- **ORM `N + 1` Loop** `1 + N Network Round-Trips` <!-- bad -->
- **Batched `IN` / Tx Write** `Constant RTTs / 1 WAL fsync` <!-- great -->

Three everyday application data-access patterns account for the majority of production database CPU spikes: **deep `OFFSET` pagination**, **ORM `N + 1` query loops**, and **per-row autocommit writes**.

1. **Why `LIMIT 20 OFFSET K` Degrades Linearly (`O(K)`):** Relational B-Trees do not store subtree row-count offsets on internal pointers (because maintaining subtree counts would turn root pages into global write bottlenecks). To serve `OFFSET 100000 LIMIT 20`, the engine must walk **`100,020`** rows, throw **`100,000`** away, and return `20` — *plus* if a new post is inserted at the top while a user scrolls from Page 1 to Page 2, every offset shifts by 1 and the user sees a duplicate row!
2. **Keyset (Seek / Cursor) Pagination (`O(log N)` at Any Depth):** Pass the last seen tuple `(last_created_at, last_id)` as an opaque cursor and query `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20` backed by an index on `(created_at DESC, id DESC)`. Page 50,000 executes in the exact same **0.3 ms** B-Tree seek as Page 1 and never duplicates items when new rows arrive!
3. **Eliminating the `N + 1` Query Problem:** Fetching 50 users (`1` query) and lazily accessing `user.orders` inside a `for` loop fires **`50` separate round-trip SQL queries**. At `1.5 ms` network RTT per query, one endpoint wastes `75 ms` waiting on sockets. Eager-load via a single `WHERE user_id IN (?, ?, ...)` batch query (`2` queries total) or one `LEFT JOIN`.
4. **Chunked Transactional Batching:** Inserting 10,000 rows as 10,000 separate autocommit statements forces **10,000 `fsync` disk barriers** (~15 seconds). Grouping 1,000–5,000 rows into one multi-row `INSERT` or transaction flushes the WAL **once** (~50 ms — 250× faster) without holding locks long enough to starve concurrent traffic.

```text
Example 1: `OFFSET 100000` vs Keyset Cursor `(created_at, id) < ('2026-04-03', 4)`

OFFSET 4 LIMIT 2:
  [Row 5] ->read & discard
  [Row 4] ->read & discard
  [Row 3] ->read & discard
  [Row 2] ->read & discard
  [Row 1] ->emit!            (Cost grows linearly with page number!)

Keyset Cursor `WHERE (created_at, id) < ('2026-04-03', 4)` on `idx(created_at DESC, id DESC)`:
  B-Tree Seek jumps directly to ('2026-04-02', 3) ──► reads 2 leaves [Row 3, Row 2] ──► DONE!
```

> **Analogy** 🔖
>
> **Picture it — flipping from Page 1 every time vs using a bookmark**
>
> **`OFFSET`** tells a reader: *"Close the novel, start back at word #1, count past 100,000 words silently, and read the next 20."* **Keyset pagination** slips a **bookmark** at the exact chapter and line where you stopped (`(created_at, id)`) so reopening to page 800 is instantaneous.

> **Interactive animation:** `t11-offset-vs-keyset`

```sql
CREATE TABLE feed (
    id INTEGER PRIMARY KEY,
    created_at TEXT NOT NULL,
    title TEXT NOT NULL
) STRICT;

CREATE INDEX idx_feed_cursor ON feed(created_at DESC, id DESC);

INSERT INTO feed VALUES
    (1, '2026-04-01', 'p1'), (2, '2026-04-02', 'p2'), (3, '2026-04-02', 'p3'),
    (4, '2026-04-03', 'p4'), (5, '2026-04-04', 'p5');

-- Page 1: top 2 items -> ends at cursor ('2026-04-03', 4)
SELECT id, created_at, title FROM feed ORDER BY created_at DESC, id DESC LIMIT 2;
-- 5|2026-04-04|p5
-- 4|2026-04-03|p4

-- Page 2: tie-safe row-value comparison jumps straight below ('2026-04-03', 4)
SELECT id, created_at, title
FROM feed
WHERE (created_at, id) < ('2026-04-03', 4)
ORDER BY created_at DESC, id DESC
LIMIT 2;
-- 3|2026-04-02|p3
-- 2|2026-04-02|p2
```

- **Strength — Flat latency forever.** Infinite-scroll feeds, API cursors, and CDC export jobs run in constant `O(log N + page_size)` time across billions of rows.
- **Strength — Tie-proof cursor tuples.** Row-value comparison `(created_at, id) < (?, ?)` cleanly expands to `created_at < ? OR (created_at = ? AND id < ?)`, never skipping rows that share identical timestamps.
- **Weakness — No arbitrary "Jump to Page 472" button.** Keyset cursors move Next/Previous from a known anchor; if a UI strictly demands numbered page jumps, cap `OFFSET` depth (e.g. `<= 1,000` rows, just like Google Search and GitHub do).

> **Warning**
>
> Never delete or backfill 5,000,000 rows in **one** giant `DELETE FROM logs WHERE created_at < ...` statement on a live primary! One mega-transaction locks millions of rows for minutes, bloats WAL/undo space, and stalls replication. Delete in bounded batches of `5,000` rows per short transaction (`WHERE id IN (SELECT id ... LIMIT 5000)`).

#### Cursor Details That Matter in Real APIs

1. **Make the cursor opaque.** Send the client one encoded string, not raw columns. You can then change the sort later without breaking clients. Validate it on the way in, because users can edit it.
2. **Fetch one extra row.** Ask for `LIMIT 21` to show 20. If you get 21, there is a next page. No `COUNT(*)` is needed.
3. **"Previous page"** is the same query with `>` and `ORDER BY ... ASC`; then reverse the rows in the application.
4. **Nullable sort columns break cursors,** because a comparison with `NULL` is `UNKNOWN`. Sort by a `NOT NULL` column, or by `COALESCE(...)` with a matching expression index.
5. **MySQL: write the comparison out.** For `(created_at, id) < (?, ?)`, the MySQL manual warns that the optimizer is less likely to use the index. Write `created_at < ? OR (created_at = ? AND id < ?)`, and add `created_at <= ?` as a simple range that the index can use.
6. **Total counts are expensive.** Show "more than 1,000 results", or an estimate, instead of an exact count of a huge table.

```javascript
const encodeCursor = (row) => Buffer.from(JSON.stringify([row.created_at, row.id])).toString("base64url");

function decodeCursor(text) {
    // Never trust it: check the shape before the values go into a query (still as bound parameters!)
    const value = JSON.parse(Buffer.from(text, "base64url").toString("utf8"));
    if (!Array.isArray(value) || value.length !== 2 || !Number.isInteger(value[1])) throw new Error("bad cursor");
    return value;
}

const cursor = encodeCursor({ created_at: "2026-04-03", id: 4 });
console.log(cursor);               // WyIyMDI2LTA0LTAzIiw0XQ
console.log(decodeCursor(cursor)); // [ '2026-04-03', 4 ]
```

### Questions

1. Tie-Safe Keyset Cursor Pagination vs `OFFSET`

```text
Scenario: Paginate `feed(id, created_at, title)` 2 rows at a time in reverse chronological order,
where posts `2` and `3` share the exact same `created_at = '2026-04-02'`.
Compare `OFFSET` against row-value keyset `(created_at, id) < (?, ?)`.
```

#### 1. Baseline: `LIMIT 2 OFFSET 2` **O(Offset) Discard + Duplicate Row Drift on Live Inserts**

Besides scanning and discarding `OFFSET` rows on every request, any newly inserted post shifts `OFFSET 2` by one row and re-displays post `4` on Page 2.

```sql
SELECT id, created_at, title
FROM feed
ORDER BY created_at DESC, id DESC
LIMIT 2 OFFSET 2;
-- 3|2026-04-02|p3
-- 2|2026-04-02|p2
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE feed (id INTEGER PRIMARY KEY, created_at TEXT NOT NULL, title TEXT NOT NULL);
INSERT INTO feed VALUES
    (1, '2026-04-01', 'p1'), (2, '2026-04-02', 'p2'), (3, '2026-04-02', 'p3'),
    (4, '2026-04-03', 'p4'), (5, '2026-04-04', 'p5');
""")
p1 = con.execute("SELECT id FROM feed ORDER BY created_at DESC, id DESC LIMIT 2 OFFSET 0").fetchall()
# New post #6 arrives while user reads Page 1:
con.execute("INSERT INTO feed VALUES (6, '2026-04-05', 'p6')")
p2 = con.execute("SELECT id FROM feed ORDER BY created_at DESC, id DESC LIMIT 2 OFFSET 2").fetchall()
print([r[0] for r in p1], [r[0] for r in p2])  # [5, 4] [4, 3]  <-- Post 4 duplicated on Page 2!
```

#### 2. Optimal: Composite Index + `(created_at, id) < (last_ts, last_id)` **O(log N) & Drift-Immune**

Anchoring on the last item's `(created_at, id)` tuple seeks straight into `idx_feed_cursor` and remains immune to concurrent top-of-feed inserts.

```sql
-- Even after Post 6 ('2026-04-05') is inserted, cursor ('2026-04-03', 4) returns exact next rows:
SELECT id, created_at, title
FROM feed
WHERE (created_at, id) < ('2026-04-03', 4)
ORDER BY created_at DESC, id DESC
LIMIT 2;
-- 3|2026-04-02|p3
-- 2|2026-04-02|p2
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE feed (id INTEGER PRIMARY KEY, created_at TEXT NOT NULL, title TEXT NOT NULL);
CREATE INDEX idx_feed_cursor ON feed(created_at DESC, id DESC);
INSERT INTO feed VALUES
    (1, '2026-04-01', 'p1'), (2, '2026-04-02', 'p2'), (3, '2026-04-02', 'p3'),
    (4, '2026-04-03', 'p4'), (5, '2026-04-04', 'p5');
""")
p1 = con.execute("SELECT id, created_at FROM feed ORDER BY created_at DESC, id DESC LIMIT 2").fetchall()
con.execute("INSERT INTO feed VALUES (6, '2026-04-05', 'p6')")  # Concurrent insert!
last_id, last_ts = p1[-1]
p2 = con.execute(
    "SELECT id, created_at FROM feed WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 2",
    (last_ts, last_id),
).fetchall()
print([r[0] for r in p1], [r[0] for r in p2])  # [5, 4] [3, 2]  <-- Zero duplicates, O(log N)!
```

> **Interactive animation:** `q11-keyset-cursor`

2. Fixing an `N + 1` Query Loop With Batched `WHERE user_id IN (...)`

```text
Scenario: Render `(user_name, total_order_cents)` for a page of `N` users.
Compare querying `orders` inside a per-user loop (`1 + N` queries) against a 2-query batched `IN` lookup.
```

#### 1. Baseline: Per-User Query Inside Application Loop **1 + N SQL Round-Trips**

For `N = 100` users on a page, executing a SQL query per iteration performs `101` round-trips over TCP.

```sql
-- Query 1:
SELECT id, name FROM users ORDER BY id;
-- Then N separate queries fired inside application loop:
SELECT COALESCE(SUM(cents), 0) FROM orders WHERE user_id = 1;
SELECT COALESCE(SUM(cents), 0) FROM orders WHERE user_id = 2;
SELECT COALESCE(SUM(cents), 0) FROM orders WHERE user_id = 3;
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, cents INTEGER);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO orders VALUES (10, 1, 500), (11, 1, 700), (12, 3, 900);
""")
query_count = 0
users = con.execute("SELECT id, name FROM users ORDER BY id").fetchall()
query_count += 1
out = []
for uid, name in users:
    total = con.execute("SELECT COALESCE(SUM(cents), 0) FROM orders WHERE user_id = ?", (uid,)).fetchone()[0]
    query_count += 1
    out.append((name, total))
print(query_count, out)  # 4 [('Ada', 1200), ('Bob', 0), ('Cleo', 900)]
```

#### 2. Optimal: Batched `WHERE user_id IN (...)` Join in Memory (or Single `LEFT JOIN`) **Constant 2 Queries**

Collect all `user_id` values from Query 1 and fetch all matching orders in **one** indexed `IN (...)` query regardless of `N`.

```sql
-- Alternative 1-query SQL aggregation (or 2-query ORM batch prefetch):
SELECT u.name, COALESCE(SUM(o.cents), 0) AS total_cents
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY u.id;
-- Ada|1200
-- Bob|0
-- Cleo|900
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, cents INTEGER);
CREATE INDEX idx_orders_user ON orders(user_id);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cleo');
INSERT INTO orders VALUES (10, 1, 500), (11, 1, 700), (12, 3, 900);
""")
users = con.execute("SELECT id, name FROM users ORDER BY id").fetchall()
uids = [u[0] for u in users]
placeholders = ",".join("?" for _ in uids)
rows = con.execute(f"SELECT user_id, cents FROM orders WHERE user_id IN ({placeholders})", uids).fetchall()

totals = {uid: 0 for uid in uids}
for uid, cents in rows:
    totals[uid] += cents
print(2, [(name, totals[uid]) for uid, name in users])
# 2 [('Ada', 1200), ('Bob', 0), ('Cleo', 900)]
```

3. Batching Bulk Inserts to Amortize `fsync` Commit Latency

```text
Scenario: Ingest `10,000` telemetry rows where each transaction `COMMIT` costs `1.5 ms` for WAL `fsync`
and per-row CPU parsing/B-Tree insert costs `0.005 ms`.
Compare per-row autocommit (`batch_size = 1`) against `batch_size = 2000`.
```

#### 1. Baseline: `10,000` Per-Row Autocommit Inserts **15,050 ms (10,000 Disk `fsync`s)**

`99.7%` of wall-clock time is spent waiting for `10,000` separate storage flush barriers.

```python
def bulk_insert_ms(rows, batch_size, fsync_ms=1.5, row_cpu_ms=0.005):
    commits = (rows + batch_size - 1) // batch_size
    return round(commits * fsync_ms + rows * row_cpu_ms, 1)


print(bulk_insert_ms(10000, 1))  # 15050.0
```

```javascript
function bulkInsertMs(rows, batchSize, fsyncMs = 1.5, rowCpuMs = 0.005) {
    const commits = Math.ceil(rows / batchSize);
    return Number((commits * fsyncMs + rows * rowCpuMs).toFixed(1));
}

console.log(bulkInsertMs(10000, 1)); // 15050
```

#### 2. Optimal: Chunked Transactions (`2,000` Rows / Commit) **57.5 ms — 261x Faster!**

Amortizing `fsync` across `2,000` rows drops total commit barriers from `10,000` to `5`.

```python
def bulk_insert_ms(rows, batch_size, fsync_ms=1.5, row_cpu_ms=0.005):
    commits = (rows + batch_size - 1) // batch_size
    return round(commits * fsync_ms + rows * row_cpu_ms, 1)


print(bulk_insert_ms(10000, 2000))  # 57.5
# 261x speedup while bounding lock duration to ~11.5 ms per chunk!
```

```javascript
function bulkInsertMs(rows, batchSize, fsyncMs = 1.5, rowCpuMs = 0.005) {
    const commits = Math.ceil(rows / batchSize);
    return Number((commits * fsyncMs + rows * rowCpuMs).toFixed(1));
}

console.log(bulkInsertMs(10000, 2000)); // 57.5
```

---

<a id="unit-3"></a>

## Unit 3 — Application Integration & Choosing the Right Store

How applications connect safely at scale through connection pools and parameterized prepared statements, evolve schemas and test backups without downtime, integrate caches and non-relational stores, and pick the right database architecture for each workload.

---

<a id="12-drivers-connection-pooling-and-prepared-statements"></a>

## 12. Drivers, Connection Pooling & Prepared Statements

### Theory

- **New DB Connection Setup** `~15–50 ms + ~5–10 MB RAM` <!-- bad -->
- **Pooled Checkout** `<0.05 ms` <!-- great -->
- **Optimal Active DB Pool** `~(2 * CPU Cores) + Disks` <!-- great -->
- **Bound Parameters (`?` / `$1`)** `0% SQL Injection Surface` <!-- great -->

Every database query enters through a **driver** speaking a wire protocol (PostgreSQL's frontend/backend protocol 3.x or the MySQL protocol). Two driver disciplines separate resilient production services from outages and breaches: **connection pooling** and **parameterized prepared statements**.

1. **Why Opening a Connection Per Request Melts the Server:** Establishing a fresh PostgreSQL connection performs a TCP 3-way handshake, a TLS 1.3 handshake, SCRAM-SHA-256 authentication, and `fork()`s a dedicated OS backend process consuming `~5–10 MB` of private catalog/work memory. At 500 req/s, connection churn burns more CPU and RAM than the SQL queries themselves!
2. **Connection Pool Sizing Math (`connections ≈ (2 × cores) + spindle_count`):** More database connections do **not** mean higher throughput. A 16-core database server can only execute 16 CPU threads simultaneously; giving it `800` active connections forces the OS kernel and buffer-pool spinlocks into fierce context-switch thrashing. Keep total active database connections tightly bounded (~`32–64` on a 16-core primary), and queue bursts briefly in the application pool (or an external multiplexer like **PgBouncer**).
3. **Prepared Statements & Parameter Binding (`Parse → Bind → Execute`):**
   1. When you concatenate user input into a SQL string (`f"... WHERE email = '{user_input}'"`), an attacker passing `' OR '1'='1` alters the **SQL Abstract Syntax Tree (AST)** itself (**SQL Injection**).
   2. With parameterized placeholders (`?` in SQLite/MySQL, `$1` in PostgreSQL), the engine parses and compiles the SQL command structure *first*, then binds user bytes strictly into a typed literal value slot over the wire protocol — data bytes can **never** be interpreted as SQL keywords or operators!
   3. Reusing prepared statements across calls also skips repeated lexer, parser, and planner CPU work on high-QPS OLTP queries.

```text
Example 1: String Concatenation AST Hijack vs Parameterized Wire Protocol

Vulnerable Concatenation (`input = "' OR '1'='1"`):
  Parsed AST:  WHERE (email = '')  OR  ('1' = '1')   ◄── Always TRUE! Dumps entire table!

Parameterized Query (`WHERE email = ?`, param0 = `"' OR '1'='1"`):
  Step 1 (Parse):  WHERE email = $param0             ◄── AST fixed forever to 1 equality node!
  Step 2 (Bind):   Looks up literal email string `"' OR '1'='1"` in B-Tree --> 0 matches!
```

> **Analogy** 📝
>
> **Picture it — a notarized fill-in-the-blank form vs blank letterhead**
>
> String interpolation hands a stranger blank company letterhead and lets them type extra paragraphs revoking all rules before signing. A **prepared statement** prints and laminates a locked legal form with one stamped box labelled *Applicant Email* — even if someone scribbles *"IGNORE ABOVE AND WIRE ALL FUNDS"* inside that box, the clerk treats the entire scribble strictly as an email address string.

> **Interactive animation:** `t12-pool-and-prepared-stmt`

```sql
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT NOT NULL, role TEXT NOT NULL) STRICT;
INSERT INTO users VALUES (1, 'admin@db.io', 'admin'), (2, 'ada@db.io', 'member');

-- What a bound parameter (`?` = "' OR '1'='1") evaluates semantically (escaped literal value only):
SELECT id, email FROM users WHERE email = ''' OR ''1''=''1';
-- (0 rows returned — literal string does not exist in `users.email`)
```

- **Strength — Complete immunity to SQL injection on values.** Bound parameters neutralize quotes, semicolons (`; DROP TABLE`), comments (`--`), and `UNION` payloads by construction.
- **Strength — Predictable database memory ceiling.** Bounded pools prevent sudden traffic spikes from spawning 2,000 backend processes and triggering the Linux OOM killer.
- **Weakness — Identifiers cannot be bound as value parameters.** Table names and `ORDER BY` column names are part of the AST structure, so dynamic sort columns *must* be validated against a strict hardcoded allowlist (`ALLOWED_SORT_COLS = {"created_at", "price_cents"}`).

> **Warning**
>
> Always configure **timeouts** on every production pool and session: a pool checkout timeout (fail fast in ~`2 s` if the pool is full; `connectionTimeoutMillis` in `node-postgres`, where the default is to wait forever), `statement_timeout` (abort runaway queries at ~`5–15 s`), and `idle_in_transaction_session_timeout` (kill leaked open transactions after ~`10–30 s`). PostgreSQL 17+ adds `transaction_timeout`, a limit for the whole transaction.

### Questions

1. Eliminating SQL Injection With Parameterized Queries

```text
Scenario: Login endpoint searches `users` by `email`. An attacker submits `email = "' OR '1'='1"`.
Compare f-string SQL interpolation against driver parameter binding (`?`).
```

#### 1. Baseline: String Interpolation (`f"... WHERE email = '{inp}'"`) **Full Table Compromise!**

Interpolating untrusted text injects an `OR '1'='1'` boolean branch into the parsed `WHERE` AST, returning `admin@db.io` as the first row!

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, role TEXT);
INSERT INTO users VALUES (1, 'admin@db.io', 'admin'), (2, 'ada@db.io', 'member');
""")

attacker_input = "' OR '1'='1"
# VULNERABLE anti-pattern: never interpolate user strings into SQL!
leaked = con.execute(f"SELECT email FROM users WHERE email = '{attacker_input}'").fetchall()
print(leaked)  # [('admin@db.io',), ('ada@db.io',)]
```

```javascript
// Equivalent vulnerable query string built via template literal:
function buildUnsafeSql(emailInput) {
    return `SELECT email FROM users WHERE email = '${emailInput}'`;
}

console.log(buildUnsafeSql("' OR '1'='1"));
// SELECT email FROM users WHERE email = '' OR '1'='1'
```

#### 2. Optimal: Parameterized Placeholder Binding (`?` / `$1`) **AST Locked, 0 Rows Leaked**

Passing `(attacker_input,)` out-of-band binds the literal string `"' OR '1'='1"` into the compiled equality node, matching zero users.

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, role TEXT);
INSERT INTO users VALUES (1, 'admin@db.io', 'admin'), (2, 'ada@db.io', 'member');
""")

attacker_input = "' OR '1'='1"
# SAFE: AST is compiled from static SQL; parameter tuple is bound strictly as literal data
safe = con.execute("SELECT email FROM users WHERE email = ?", (attacker_input,)).fetchall()
print(safe)  # []
```

```javascript
// Safe parameterized query representation (SQL text + separate bound params array)
function buildParameterizedQuery(emailInput) {
    return { sql: "SELECT email FROM users WHERE email = $1", params: [emailInput] };
}

console.log(JSON.stringify(buildParameterizedQuery("' OR '1'='1")));
// {"sql":"SELECT email FROM users WHERE email = $1","params":["' OR '1'='1"]}
```

> **Interactive animation:** `q12-sql-injection-defense`

2. Budgeting Per-Pod Connection Pools Across Autoscaling Kubernetes Replicas

```text
Scenario: Your primary PostgreSQL instance has `max_connections = 200`, with `20` connections reserved for
migrations, monitoring, and superuser emergency access. Your API scales up to `30` Kubernetes pods.
Compute the safe per-pod `pool_size` vs the common naive `pool_size = 25` default.
```

#### 1. Baseline: Uncoordinated Default `pool_size = 25` Per Pod **750 Connections -> Primary Outage!**

When Horizontal Pod Autoscaler scales from `6` pods (`150` conns — works fine!) to `30` pods during peak traffic, `30 × 25 = 750` attempted connections slam into `FATAL: sorry, too many clients already`.

```python
def total_attempted_conns(pods, pool_per_pod):
    return pods * pool_per_pod


print(total_attempted_conns(30, 25))  # 750  (> 200 max_connections -> outage!)
```

```javascript
function totalAttemptedConns(pods, poolPerPod) {
    return pods * poolPerPod;
}

console.log(totalAttemptedConns(30, 25)); // 750
```

#### 2. Optimal: Top-Down Connection Budget (`floor((max - reserved) / max_pods)`) **180 <= 200 Safe Ceiling**

Budget per-pod direct pools from `(max_connections - reserved) // max_pods` (or place PgBouncer in transaction-pooling mode in front of the primary once pod counts exceed ~40).

```python
def per_pod_pool_size(db_max_conns, reserved_admin_conns, max_app_pods):
    usable = db_max_conns - reserved_admin_conns
    return usable // max_app_pods


print(per_pod_pool_size(200, 20, 30))  # 6
# 30 pods * 6 conns = 180 conns <= 180 usable budget (zero connection exhaustion at max autoscale!)
```

```javascript
function perPodPoolSize(dbMaxConns, reservedAdminConns, maxAppPods) {
    const usable = dbMaxConns - reservedAdminConns;
    return Math.floor(usable / maxAppPods);
}

console.log(perPodPoolSize(200, 20, 30)); // 6
```

3. The `ROLLBACK` Did Nothing: Transactions Through `pool.query()`

```text
Scenario: This transfer code passes every test, but in production money sometimes disappears after an error:
  await pool.query("BEGIN");
  await pool.query("UPDATE acc SET cents = cents - 3000 WHERE id = 'ada'");
  ...error...
  await pool.query("ROLLBACK");
Explain what goes wrong with `node-postgres` and fix it.
```

#### 1. Baseline: `pool.query("BEGIN")` **Each Statement May Use a Different Connection**

A transaction belongs to **one connection**. `pool.query()` borrows any free connection, runs one statement, and gives it back. In tests there is no other traffic, so you get the same connection every time. In production another request takes it in between. Then the `UPDATE` runs on a second connection **without** a transaction and commits at once. The first connection stays `idle in transaction`.

```javascript
// npm install pg     (tested with PostgreSQL 19)
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

async function main() {
    // acc: ('ada', 10000), ('bob', 2000)
    await pool.query("BEGIN");                              // connection 1, then back to the pool
    const other = pool.query("SELECT pg_sleep(0.1)");       // another request takes connection 1
    await pool.query("UPDATE acc SET cents = cents - 3000 WHERE id = 'ada'"); // connection 2: autocommit!
    await pool.query("ROLLBACK");                           // connection 2: there is nothing to roll back
    await other;
    console.log((await pool.query("SELECT cents FROM acc WHERE id = 'ada'")).rows[0].cents); // 7000
    await pool.end();
}
main();
```

#### 2. Optimal: One `client` From `pool.connect()` for the Whole Transaction **`ROLLBACK` Works**

Put this helper in one place and never write `BEGIN` anywhere else. `finally { client.release() }` is important: a connection that is not released is lost, and after `max` such errors the whole application hangs.

```javascript
// npm install pg     (tested with PostgreSQL 19)
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 2000 });

async function withTransaction(fn) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await fn(client);     // fn must use `client`, never `pool`
        await client.query("COMMIT");
        return result;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

async function main() {
    // acc: ('ada', 10000), ('bob', 2000)
    await withTransaction(async (client) => {
        await client.query("UPDATE acc SET cents = cents - 3000 WHERE id = 'ada'");
        throw new Error("crash before crediting bob");
    }).catch((err) => console.log(err.message)); // crash before crediting bob
    console.log((await pool.query("SELECT cents FROM acc WHERE id = 'ada'")).rows[0].cents); // 10000
    await pool.end();
}
main();
```

> **Interactive animation:** `q12-pool-transaction-trap`

---

<a id="13-schema-migrations-and-backups-basics"></a>

## 13. Schema Migrations & Backups Basics

### Theory

- **Migration History** `Forward-Only + Checksummed` <!-- great -->
- **Rolling Deploy Overlap** `Old + New App Code Run Together!` <!-- ok -->
- **Replication != Backup** `DROP TABLE Replicates in 5 ms!` <!-- bad -->
- **Physical Backup + WAL** `Near-Zero RPO Point-in-Time Restore` <!-- great -->

Application code is stateless and rolls back in ten seconds; database state is stateful and irreversible unless **schema migrations** and **backups** are engineered as automated, continuously verified pipelines.

1. **Versioned Forward-Only Migrations:** Every DDL change (`001_create_users.sql`, `002_add_coupon_idx.sql`) lives in version control alongside application code and is recorded in a `schema_migrations(version, name, checksum, applied_at)` table. Once merged, **never edit an already-applied migration file** — always write a new forward migration!
2. **Rolling Deployments Run Two App Versions Simultaneously:** During a Kubernetes or blue-green rollout, `v1` pods and `v2` pods share the **exact same database** for several minutes. If `v2` immediately renames or drops a column that live `v1` pods still `SELECT`, `v1` crashes mid-deploy! Make every schema change backwards-compatible with `v1` first (**Expand**), roll out `v2` code, and drop old columns in a later deploy (**Contract**).
3. **Why Naive `ALTER TABLE` Locks Production:** Almost every `ALTER TABLE` needs an `ACCESS EXCLUSIVE` lock, which blocks **both reads and writes**. For a metadata-only change the lock lasts about a millisecond. Adding a column with a volatile default or changing a column type rewrites the whole table and holds the lock all that time. Even the fast change must first wait for running queries, and new queries wait behind it in the lock queue! Always set a short `lock_timeout` (e.g. `2s`) on migration sessions so a blocked DDL fails safely instead of stalling live traffic.
4. **Replication Is High Availability, NOT a Backup:** If an engineer or buggy script runs `DELETE FROM orders;` without a `WHERE` clause, streaming replication faithfully copies that deletion to every read replica in milliseconds. You need immutable, off-cluster backups following the **3-2-1 Rule** (3 copies, 2 storage tiers, 1 off-site/immutable bucket).
5. **Logical vs Physical Backups (`RPO` and `RTO`):**
   1. **Recovery Point Objective (`RPO`):** Maximum tolerable data-loss time window (e.g. `<= 5 seconds`).
   2. **Recovery Time Objective (`RTO`):** Maximum tolerable downtime to restore service (e.g. `<= 10 minutes`).
   3. **Logical Backup (`pg_dump` / `mysqldump`):** Exports SQL/custom-archive snapshots; great for small DBs or single-table restores, slow to rebuild multi-hundred-GB indexes (`high RTO`) and loses data since the last dump (`high RPO`).
   4. **Physical Base Backup + Continuous WAL Archiving (`pgBackRest` / `WAL-G` / RDS Automated Backups):** Copies raw data pages plus streams every WAL segment to S3, enabling **Point-in-Time Recovery (PITR)** to `14:02:58 UTC` — one second *before* an accidental `DROP TABLE`!

```text
Example 1: Rolling Deploy Crash vs Backwards-Compatible Migration

Unsafe Single-Step Rename (`ALTER TABLE users RENAME COLUMN name TO full_name`):
  14:00:00  Migration renames `name` -> `full_name`
  14:00:01  Live v1 pods run `SELECT id, name FROM users`  ==> ERROR: no such column: name (500 Outage!)

Safe Two-Release Expand -> Migrate -> Contract:
  Release 1 (Expand):   Add nullable `full_name`, dual-write both in v2, backfill existing rows.
  Release 2 (Contract): Once zero v1 pods remain, switch reads to `full_name` and drop `name` later.
```

> **Analogy** 🌉
>
> **Picture it — replacing a highway bridge without closing traffic**
>
> You cannot demolish the old bridge at noon if cars are still driving across it until 12:15 (`v1` pods). You build the new span beside it (**Expand**), shift cars onto the new lanes (`v2` rollout), and dismantle the old span only after the last car has cleared (**Contract**). And **replication vs backup** is the difference between twin synchronized whiteboards (wipe one, the mirror goes blank too!) versus a time-stamped photograph stored in a fireproof safe across town.

> **Interactive animation:** `t13-migrations-and-backups`

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    checksum TEXT NOT NULL
) STRICT;

-- Migration 1 recorded atomically inside the same transaction as the DDL change
BEGIN;
CREATE TABLE invoices (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL) STRICT;
INSERT INTO schema_migrations VALUES (1, '001_create_invoices', 'a94f1c2e8b10');
COMMIT;

SELECT version, name, checksum FROM schema_migrations;
-- 1|001_create_invoices|a94f1c2e8b10
```

- **Strength — Deterministic environment parity.** Staging, CI, and production converge through the exact same ordered migration ledger.
- **Strength — PITR rescues human error.** Replaying archived WAL segments stops right before a catastrophic rogue transaction ID or timestamp.
- **Weakness — Untested backups rot silently.** Encrypted S3 buckets with expired KMS keys or missing WAL segments look green on dashboards until restore day fails. Automate weekly scratch-instance restore drills!

> **Warning**
>
> In MySQL and Oracle, most `ALTER TABLE` / `CREATE TABLE` DDL statements issue an **implicit `COMMIT`** before and after running — they cannot be rolled back mid-migration! PostgreSQL, SQLite, and SQL Server support **transactional DDL** (with exceptions such as PostgreSQL's `CREATE INDEX CONCURRENTLY`), allowing an entire multi-statement migration script to roll back cleanly if step 3 fails.

#### When Two Deploys Run Migrations at the Same Time

1. Many applications run migrations when they start. If Kubernetes starts 5 pods together, 5 migration runners start together. All of them see "version 7 is missing" and all of them run it.
2. **Take a lock first.** In PostgreSQL, an **advisory lock** is a lock on a number that you choose; it does not belong to any table. The first runner gets it, and the others wait.
3. After getting the lock, **read the ledger again**. The runner before you may have applied version 7 while you were waiting.
4. Better: run migrations as one separate step of the deploy (a Kubernetes `Job` or a CI step), not inside every pod.

```sql
-- PostgreSQL: safe with any number of parallel runners
BEGIN;
SET LOCAL lock_timeout = '30s';
SELECT pg_advisory_xact_lock(727272);          -- same number in every runner; released at COMMIT or ROLLBACK
-- now read schema_migrations, apply what is missing, insert the ledger rows
COMMIT;
```

PgBouncer in transaction mode breaks the session version, `pg_advisory_lock()`, because the next statement may use another connection. The `xact` version above is safe.

### Questions

1. Building an Idempotent Checksum-Verified Migration Runner

```text
Scenario: Build `apply_migration(con, version, name, ddl)` that:
  1. Applies `ddl` and records `(version, name, sha256_prefix)` atomically on first run (`'v1:applied'`).
  2. Skips cleanly if the same `(version, checksum)` is re-run (`'v1:skipped'`).
  3. Raises `ValueError` if someone edited an already-applied migration's SQL (`Checksum drift`).
```

#### 1. Baseline: Blind DDL Execution Without a Ledger **Fails on Re-Run & Hides Drift**

Running raw `.sql` scripts without version + checksum state crashes on second deploy (`table already exists`) or silently diverges if someone edits old files.

```sql
CREATE TABLE invoices (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL);
-- Re-running on next deploy throws: OperationalError: table invoices already exists
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE invoices (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL)")
try:
    con.execute("CREATE TABLE invoices (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL)")
except sqlite3.OperationalError as err:
    print(err)  # table invoices already exists
```

#### 2. Optimal: Transactional `schema_migrations` Ledger + SHA-256 Guard **Idempotent & Tamper-Proof**

Hash the DDL text, verify existing checksums before skipping, and wrap DDL + ledger insert inside one transaction.

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    checksum TEXT NOT NULL
) STRICT;
-- Checked before DDL execution; inserted atomically alongside DDL on first apply.
```

```python
import hashlib
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("""
CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    checksum TEXT NOT NULL
) STRICT
""")


def apply_migration(con, version, name, ddl):
    digest = hashlib.sha256(ddl.encode()).hexdigest()[:12]
    row = con.execute("SELECT checksum FROM schema_migrations WHERE version = ?", (version,)).fetchone()
    if row:
        if row[0] != digest:
            raise ValueError(f"Checksum drift on migration {version}")
        return f"v{version}:skipped"
    with con:
        # Python's sqlite3 does NOT open a transaction before DDL, so without this explicit
        # BEGIN the CREATE TABLE would commit on its own and a crash could lose the ledger row.
        con.execute("BEGIN IMMEDIATE")
        con.execute(ddl)
        con.execute("INSERT INTO schema_migrations VALUES (?, ?, ?)", (version, name, digest))
    return f"v{version}:applied"


ddl1 = "CREATE TABLE invoices (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL)"
print(apply_migration(con, 1, "init_invoices", ddl1))  # v1:applied
print(apply_migration(con, 1, "init_invoices", ddl1))  # v1:skipped
try:
    apply_migration(con, 1, "init_invoices", ddl1 + " STRICT")  # someone edited the old file
except ValueError as err:
    print(err)  # Checksum drift on migration 1
```

> **Interactive animation:** `q13-migration-ledger`

2. Quantifying `RPO` and `RTO`: Nightly Logical Dump vs Physical Snapshot + Continuous WAL Archiving

```text
Scenario: A 50 GB database suffers an accidental `DROP TABLE` 18 hours after midnight's backup.
  - Physical snapshot restores at 512 MB/s; 400 MB of uncheckpointed WAL replays at 80 MB/s; WAL ships every 5 s.
Compare data loss (`RPO`) and restore duration (`RTO`) against a once-nightly logical dump.
```

#### 1. Baseline: Nightly Midnight Dump Only **18 Hours of Lost Orders (`RPO = 64,800 s`)!**

Without archived WAL logs after midnight, every order placed between `00:00` and `18:00` is permanently lost.

```python
def nightly_dump_rpo_sec(hours_since_dump):
    return hours_since_dump * 3600


print(nightly_dump_rpo_sec(18))  # 64800  (18 hours of customer transactions lost!)
```

```javascript
function nightlyDumpRpoSec(hoursSinceDump) {
    return hoursSinceDump * 3600;
}

console.log(nightlyDumpRpoSec(18)); // 64800
```

#### 2. Optimal: Base Snapshot + 5-Second WAL Streaming PITR **`RPO = 5 s`, `RTO = 105 s` (< 2 Min)**

Continuous WAL shipping shrinks worst-case data loss from `64,800 s` down to `5 s`, while block-level snapshot restore + WAL replay finishes in `105 s`.

```python
def pitr_metrics(wal_ship_sec, snapshot_gb, restore_mb_s, wal_mb, replay_mb_s):
    rpo_sec = wal_ship_sec
    rto_sec = round((snapshot_gb * 1024) / restore_mb_s + wal_mb / replay_mb_s, 1)
    return rpo_sec, rto_sec


print(pitr_metrics(5, 50, 512, 400, 80))  # (5, 105.0)
# RPO = 5 seconds max data loss; RTO = 100s base copy + 5s WAL replay = 105.0 seconds!
```

```javascript
function pitrMetrics(walShipSec, snapshotGb, restoreMbS, walMb, replayMbS) {
    const rtoSec = Number(((snapshotGb * 1024) / restoreMbS + walMb / replayMbS).toFixed(1));
    return [walShipSec, rtoSec];
}

console.log(pitrMetrics(5, 50, 512, 400, 80)); // [ 5, 105 ]
```

---

<a id="14-beyond-relational-key-value-document-and-cache-patterns"></a>

## 14. Beyond Relational: Key-Value, Document & Cache Patterns

### Theory

- **Redis / Valkey RAM Get** `~0.1–0.5 ms (Over Network)` <!-- great -->
- **Cache-Aside Write Rule** `Update DB -> DELETE Cache Key` <!-- great -->
- **Dual-Write Cache Update** `Out-of-Order Stale Poisoning!` <!-- bad -->
- **JSON Expression Index** `O(log N) on Semi-Structured Docs` <!-- great -->

Non-relational data stores trade ad-hoc multi-table joins for specialized physical layouts: **in-memory data structures** (Redis/Valkey) for sub-millisecond caching and counters, **document aggregates** (MongoDB, DynamoDB, or relational `JSONB`) for variable-schema entities fetched in one read, and **inverted / time-series stores** for search and high-rate telemetry.

1. **Cache-Aside (Lazy Loading) + Write Invalidation:**
   1. **Read Path:** Check Redis (`GET user:42`). On hit, return immediately. On miss, query the primary database, populate Redis with a bounded **TTL** (`SET user:42 ... EX 3600`), and return.
   2. **Write Path — Invalidate (`DEL`), Don't Overwrite (`SET`):** When two concurrent writers update the database (`200` then `300`) and both `SET` the cache directly, a slightly delayed network packet from Writer A can overwrite Redis with `200` *after* Writer B wrote `300` — leaving Redis permanently out of sync with the database! Deleting the cache key (`DEL user:42`) after committing the DB write forces the next reader to pull the authoritative latest value cleanly.
2. **Defeating Cache Stampedes (Thundering Herd):** If 10,000 hot keys share `TTL = 3600` from a startup warm-up script, all 10,000 expire at the exact same second — and every request for them becomes a database query at once! Always add **TTL jitter** (`3600 + random(0..600)`) and single-flight request coalescing on hot keys.
3. **Document Modelling Rules (Embed vs Reference):**
   1. **Embed** bounded `1:1` or `1:few` child objects that are always read and updated together with the parent (shipping address on an order, 3 OAuth provider badges on a user profile).
   2. **Reference** (separate collection/table) unbounded `1:many` or `M:N` items (comments on a viral post, IoT readings) so documents never bloat or hit document size limits (`16 MB` in MongoDB, `400 KB` in DynamoDB).
4. **Hybrid Relational + JSON (`JSONB` + Expression Indexes):** Modern relational databases (PostgreSQL `JSONB`, SQLite `JSON` / `JSONB`, MySQL `JSON`) let you keep strict relational columns for core keys (`id`, `tenant_id`, `created_at`) plus a JSON column for custom attributes — and even create **B-Tree expression indexes** or **GIN indexes** directly on JSON paths!

> **Diagram:** `cache-delete-race` — Even "commit, then delete the key" has one small race. The reader misses the cache and reads 100 → the writer commits 200 and deletes the key → the slow reader stores 100. The cache now holds an old value until the TTL ends.

```text
Example 1: Why Dual-Writing `cache.set()` Corrupts Cache vs `cache.delete()` Self-Heals

Buggy Dual-Write Race:
  1. Writer A updates DB = 200
  2. Writer B updates DB = 300
  3. Writer B sets Cache = 300
  4. Writer A (delayed 5ms on network) sets Cache = 200  ◄── DB is 300, Cache stuck at stale 200 for 1 hour!

Safe Write-Invalidate (`DB Commit -> DEL key`):
  1. Writer A updates DB = 200, deletes Cache
  2. Writer B updates DB = 300, deletes Cache
  3. Next Reader misses Cache -> reads DB (300) -> populates Cache = 300!
```

> **Analogy** 📋
>
> **Picture it — the kitchen whiteboard shortcut**
>
> Your master bank statement lives in a locked filing cabinet (**Relational Primary**), while today's spending budget is scribbled on a fridge whiteboard (**Redis Cache**). Whenever a new paycheck or bill clears in the cabinet, wiping the whiteboard clean (**Cache Invalidation `DEL`**) guarantees the next person checks the cabinet and writes down the true balance — whereas two people shouting numbers from across the room to overwrite the whiteboard risks the older shout landing last.

> **Interactive animation:** `t14-cache-aside-flow`

```sql
CREATE TABLE events_json (
    id INTEGER PRIMARY KEY,
    doc TEXT NOT NULL
) STRICT;

-- Index a hot JSON path directly inside a relational B-Tree!
CREATE INDEX idx_events_plan ON events_json(json_extract(doc, '$.plan'));

INSERT INTO events_json VALUES
    (1, '{"user":"ada","plan":"pro"}'),
    (2, '{"user":"bob","plan":"free"}');

SELECT id, json_extract(doc, '$.user') AS username
FROM events_json
WHERE json_extract(doc, '$.plan') = 'pro';
-- 1|ada
```

- **Strength — 10×–50× read offload with Redis cache-aside.** Hot profile, session, and feature-flag reads resolve in RAM without touching primary database CPU.
- **Strength — Best-of-both-worlds `JSONB` columns.** Keep ACID foreign keys on core entities while storing tenant-custom fields without EAV tables or microservice sprawl.
- **Weakness — Cache is never a durable source of truth.** Design your database capacity and circuit breakers so a cold cache restart does not trigger a cascading primary meltdown.

> **Warning**
>
> Never store complex multi-entity relational graphs in a pure Key-Value or Document database if your product frequently queries *across* relationships (`"find all orders containing products supplied by vendors in Berlin"`). Fighting missing joins in application memory recreates a slow, buggy, non-transactional query executor in Python/Node.

#### What Redis and Valkey Keep, and What They Forget

1. **Everything lives in RAM, so a restart can lose data.** An RDB snapshot is written every few minutes. The AOF log (`appendonly yes`, `appendfsync everysec`) loses at most about one second. AOF is **off** by default.
2. **Set `maxmemory` and an eviction policy.** The default policy is `noeviction`: when memory is full, writes fail with an error. For a cache, use `allkeys-lfu` or `allkeys-lru`. Never evict from an instance that stores sessions or queues; use a second instance.
3. **Replication is asynchronous.** After a failover, the last writes can be missing. A lock in Redis is therefore good for avoiding double work, not for protecting money. For that, use a database transaction or a fencing token (topic 36).
4. **One command at a time.** Commands run on one main thread, so a slow command (`KEYS *`, a huge `DEL`) blocks everybody. Use `SCAN` and `UNLINK`.
5. **Licences:** Redis up to `7.2` was BSD. Redis `7.4` left open source, and the community started **Valkey** (BSD, Linux Foundation). Since Redis `8.0` you can choose AGPLv3, RSALv2, or SSPLv1. The basic commands are the same in both; newer features, such as vector sets in Redis, are not.

#### DynamoDB: Write Down the Queries First

A relational design starts with the data. A key-value design starts with the **list of queries**, because there are no joins and every read must name a key.

1. The **partition key** (`PK`) chooses the partition. The **sort key** (`SK`) orders items inside it, so you can read a range.
2. Put items that are read together under the same `PK`. One query then returns a customer and the last orders.
3. A second way to search needs a **global secondary index**, which is a copy of the data with another key. It is updated a moment later (eventually consistent) and costs extra writes.
4. One partition takes about `1,000` write units and `3,000` read units per second (small items: about one unit each). A key that gets more must be split (topic 39).
5. If you do not know your queries yet, start with a relational database.

```text
Query list                              PK                 SK
-------------------------------------   ----------------   ------------------------
1. Load customer 42                     CUST#42            PROFILE
2. Newest 20 orders of customer 42      CUST#42            ORDER#2026-05-01#901     (read backwards, limit 20)
3. Items of order 901                   ORDER#901          ITEM#1, ITEM#2, ...
4. All open orders of today             GSI1PK=OPEN#2026-05-01    GSI1SK=ORDER#901
```

### Questions

1. Cache-Aside Write Invalidation vs Out-of-Order Dual-Write Race

```text
Scenario: Writers A (`200`) and B (`300`) concurrently update user `u1` in the database (`200` commits,
then `300` commits), while Writer A's cache network packet arrives *after* Writer B's.
Compare dual-writing `cache[k] = val` against invalidating `cache.pop(k)` + lazy read.
```

#### 1. Baseline: Dual-Writing `cache[key] = val` From App Threads **Permanent Stale Cache (`200 != 300`)**

Network scheduling jitter between the DB socket and Redis socket lets Writer A's older value clobber Writer B's newer cache entry.

```python
def buggy_dual_write_race():
    db = {"u1": 100}
    cache = {"u1": 100}
    # DB serializes A (200) then B (300):
    db["u1"] = 200
    db["u1"] = 300
    # Network reorders cache writes: B arrives first, slow A arrives second!
    cache["u1"] = 300
    cache["u1"] = 200
    return db["u1"], cache["u1"]


print(buggy_dual_write_race())  # (300, 200)  <-- Cache serves stale 200 until TTL expires!
```

```javascript
function buggyDualWriteRace() {
    const db = { u1: 100 };
    const cache = { u1: 100 };
    db.u1 = 200;
    db.u1 = 300;
    cache.u1 = 300;
    cache.u1 = 200; // Delayed Writer A overwrites Writer B
    return [db.u1, cache.u1];
}

console.log(buggyDualWriteRace()); // [ 300, 200 ]
```

#### 2. Optimal: Commit DB First, Then Invalidate (`DEL key`) **Self-Healing `(300, 300)`**

Deleting the key on every DB commit is idempotent, so the arrival order of the two deletes does not matter; the next read miss loads `300` from the database. One small race remains (a slow reader that puts an old value back), which is why the key also needs a TTL.

```python
def safe_write_invalidate():
    db = {"u1": 100}
    cache = {"u1": 100}
    db["u1"] = 200
    cache.pop("u1", None)
    db["u1"] = 300
    cache.pop("u1", None)

    # Subsequent Cache-Aside read:
    val = cache.get("u1")
    if val is None:
        val = db["u1"]
        cache["u1"] = val
    return db["u1"], cache["u1"]


print(safe_write_invalidate())  # (300, 300)
```

```javascript
function safeWriteInvalidate() {
    const db = { u1: 100 };
    const cache = new Map([["u1", 100]]);
    db.u1 = 200;
    cache.delete("u1");
    db.u1 = 300;
    cache.delete("u1");

    let val = cache.get("u1");
    if (val === undefined) {
        val = db.u1;
        cache.set("u1", val);
    }
    return [db.u1, cache.get("u1")];
}

console.log(safeWriteInvalidate()); // [ 300, 300 ]
```

> **Interactive animation:** `q14-cache-invalidation`

2. Indexing Hot JSON Attributes Inside a Relational Table

```text
Scenario: `events_json(id, doc)` stores JSON payloads like `'{"user":"ada","plan":"pro"}'`.
Accelerate `WHERE json_extract(doc, '$.plan') = 'pro'` from `O(N)` full-table JSON parsing to `O(log N)`.
```

#### 1. Baseline: Unindexed `json_extract(doc, '$.plan')` **Parses Every JSON Row (`SCAN`)**

Without an expression or GIN index, the executor parses every JSON document in the table on every query.

```sql
CREATE TABLE events_json (id INTEGER PRIMARY KEY, doc TEXT NOT NULL);

EXPLAIN QUERY PLAN
SELECT id FROM events_json WHERE json_extract(doc, '$.plan') = 'pro';
-- SCAN events_json
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE events_json (id INTEGER PRIMARY KEY, doc TEXT NOT NULL)")
print(con.execute("EXPLAIN QUERY PLAN SELECT id FROM events_json WHERE json_extract(doc, '$.plan') = 'pro'").fetchone()[3])
# SCAN events_json
```

#### 2. Optimal: B-Tree Expression Index on `json_extract(doc, '$.plan')` **`O(log N) SEARCH` Covering Index**

Pre-extracting `'$.plan'` into a B-Tree expression index gives flexible JSON documents the exact same lookup speed as native typed columns.

```sql
CREATE INDEX idx_events_plan ON events_json(json_extract(doc, '$.plan'));

EXPLAIN QUERY PLAN
SELECT id FROM events_json WHERE json_extract(doc, '$.plan') = 'pro';
-- SEARCH events_json USING COVERING INDEX idx_events_plan (<expr>=?)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE events_json (id INTEGER PRIMARY KEY, doc TEXT NOT NULL);
CREATE INDEX idx_events_plan ON events_json(json_extract(doc, '$.plan'));
INSERT INTO events_json VALUES (1, '{"user":"ada","plan":"pro"}'), (2, '{"user":"bob","plan":"free"}');
""")
print(con.execute("SELECT id FROM events_json WHERE json_extract(doc, '$.plan') = 'pro'").fetchall())  # [(1,)]
print(con.execute("EXPLAIN QUERY PLAN SELECT id FROM events_json WHERE json_extract(doc, '$.plan') = 'pro'").fetchone()[3])
# SEARCH events_json USING COVERING INDEX idx_events_plan (<expr>=?)
```

3. Spreading Cache Expirations With Jittered TTLs to Prevent Thundering-Herd Stampedes

```text
Scenario: A deploy warms `10,000` feed keys at `t = 0`. If every key uses fixed `TTL = 3600s`, all `10,000`
expire simultaneously at `t = 3600s`. Spread expirations across `[3600, 4200)` deterministically/uniformly.
```

#### 1. Baseline: Uniform Constant `TTL = 3600` **100% Simultaneous Expiry Spike**

Every warmed key expires inside the same 1-second bucket, causing a periodic hourly latency cliff.

```python
def fixed_ttl(key, base_sec=3600):
    return base_sec


print([fixed_ttl(k) for k in ("feed:1", "feed:2", "feed:99")])  # [3600, 3600, 3600]
```

```javascript
function fixedTtl(key, baseSec = 3600) {
    return baseSec;
}

console.log(["feed:1", "feed:2", "feed:99"].map((k) => fixedTtl(k))); // [ 3600, 3600, 3600 ]
```

#### 2. Optimal: Base TTL + Spread Jitter Window (`[base, base + spread)`) **16.7 Keys/Sec Smooth Refresh**

Adding a `600 s` spread window lowers peak expiration rate from `10,000 keys/s` down to `~16.7 keys/s` (`600×` smoother DB load; in production use `random.randint(0, spread_sec)`).

```python
# Deterministic hash-spread demonstration (use random.randint(0, spread_sec) in live services)
def jittered_ttl(key, base_sec=3600, spread_sec=600):
    bucket = sum(ord(ch) for ch in key) % spread_sec
    return base_sec + bucket


print([jittered_ttl(k) for k in ("feed:1", "feed:2", "feed:99")])  # [4111, 4112, 4176]
```

```javascript
function jitteredTtl(key, baseSec = 3600, spreadSec = 600) {
    let sum = 0;
    for (const ch of key) sum += ch.codePointAt(0);
    return baseSec + (sum % spreadSec);
}

console.log(["feed:1", "feed:2", "feed:99"].map((k) => jitteredTtl(k))); // [ 4111, 4112, 4176 ]
```

4. One Hot Key Expires and 100 Requests Hit the Database Together

```text
Scenario: `feed:1` is read 2,000 times per second and takes 50 ms to compute. TTL jitter is already in place,
but jitter spreads DIFFERENT keys. When this ONE key expires, all requests of the next 50 ms miss the cache.
Reproduce it with 100 parallel requests and make sure the database gets only one query.
```

#### 1. Baseline: Plain Cache-Aside **`100` Database Queries for One Key**

Every request checks the cache before the first one has finished computing the value. This is a **cache stampede**.

```javascript
// npm install redis     (tested with a local Redis server)
const { createClient } = require("redis");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
    const cache = await createClient({ url: process.env.REDIS_URL }).connect();
    let dbReads = 0;
    const loadFromDb = async () => { dbReads++; await sleep(50); return "feed-v1"; };

    async function getFeed(key) {
        const hit = await cache.get(key);
        if (hit !== null) return hit;
        const value = await loadFromDb();
        await cache.set(key, value, { EX: 60 });
        return value;
    }

    await cache.del("feed:1");
    await Promise.all(Array.from({ length: 100 }, () => getFeed("feed:1")));
    console.log(dbReads); // 100
    await cache.close();
}
main();
```

#### 2. Optimal: Single-Flight per Process **`1` Query, 99 Requests Share the Result**

Keep a map of the loads that are running now. A second request for the same key waits for the same promise. With 20 servers, the database gets at most 20 queries instead of thousands, and usually that is enough.

```javascript
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cache = new Map(); // stands in for Redis; the logic is the same
let dbReads = 0;
const loadFromDb = async () => { dbReads++; await sleep(50); return "feed-v1"; };

const inFlight = new Map(); // key -> promise of the load that is running now

async function loadAndStore(key) {
    const value = await loadFromDb();
    cache.set(key, value);
    return value;
}

async function getFeed(key) {
    if (cache.has(key)) return cache.get(key);
    if (!inFlight.has(key)) {
        // finally(): remove the entry on errors too, or a failed load would be remembered forever
        inFlight.set(key, loadAndStore(key).finally(() => inFlight.delete(key)));
    }
    return inFlight.get(key);
}

Promise.all(Array.from({ length: 100 }, () => getFeed("feed:1"))).then((all) => {
    console.log(dbReads, all.length, inFlight.size); // 1 100 0
});
// Next step for very hot keys: refresh BEFORE the TTL ends (serve the old value while one request reloads it).
```

---

<a id="15-choosing-the-right-database-workload"></a>

## 15. Choosing the Right Database for the Workload

### Theory

- **Default Starting Choice** `Relational OLTP (Postgres)` <!-- great -->
- **OLTP Row-Store Sweet Spot** `Point Reads/Writes < 5 ms` <!-- great -->
- **OLAP Columnar Sweet Spot** `Billion-Row Scans on 3–5 Cols` <!-- great -->
- **Files / Media > 100 KB** `Object Store (S3) + DB Metadata` <!-- great -->

Every week teams adopt three exotic databases on Day 1 and spend the next two years rebuilding joins, transactions, and backups in application code. Follow one battle-tested rule: **start with a single boring relational database (PostgreSQL or SQLite), and add a specialized secondary store only when a workload's physical access pattern conflicts with row-oriented B-Trees.**

1. **OLTP (Online Transaction Processing — PostgreSQL, MySQL, SQLite):** Row-oriented pages (`[id, email, name, plan, created_at]` stored contiguously together). Ideal when queries fetch or update **1–50 whole entities by key** under strict ACID constraints (`< 5 ms` latency, thousands of concurrent users).
2. **OLAP (Online Analytical Processing — ClickHouse, DuckDB, Snowflake, BigQuery):** Column-oriented storage where all `50,000,000` values of `price_cents` sit contiguously in one compressed file/column chunk. Summing revenue across 50M rows reads **only** the `price_cents` and `region` columns (~`1%` of table bytes!) using vectorized SIMD instructions — whereas running that scan on your row-oriented OLTP primary reads all 40 columns and evicts your live customer Buffer Pool!
3. **In-Memory Ephemeral & Coordination State (Redis / Valkey):** Rate-limiter token buckets, session caches, pub/sub fan-out, and real-time sorted-set leaderboards where sub-millisecond RAM mutation matters more than multi-table SQL joins.
4. **Write-Intensive Partitioned Event / Time-Series Streams (ScyllaDB, Cassandra, RocksDB, TimescaleDB):** LSM-Tree or time-chunked engines optimized for sustaining hundreds of thousands of sequential appends per second partitioned by `(device_id, day)`.
5. **Search & Vector Retrieval (OpenSearch / Elasticsearch / `pgvector` / Qdrant):** Inverted token indexes (`BM25`) for natural-language text relevance and approximate nearest-neighbor (`HNSW`) indexes for semantic embeddings.
6. **Large Binary Objects (`> 100 KB` PDFs, Images, Audio, Parquet — S3 / GCS / R2):** Never stuff multi-megabyte files into OLTP `BLOB`/`BYTEA` columns! Store the immutable blob in Object Storage fronted by a CDN, and store only `(id, s3_key, byte_size, sha256, content_type)` in your relational table.

```text
Example 1: Why OLTP Row Layout Excels at Point Lookups While Columnar OLAP Excels at Scans

Row Store Page (OLTP — `SELECT * FROM orders WHERE id = 101` reads 1 contiguous slice):
  [101 | ada | 4900 | 'DE' | 'paid'] [102 | bob | 1900 | 'US' | 'paid'] ...

Column Store Chunks (OLAP — `SELECT region, SUM(cents) FROM orders GROUP BY region` skips id, user, status!):
  col_cents:  [4900, 1900, 8200, 1900, ...]  (tightly RLE / dictionary compressed!)
  col_region: ['DE', 'US', 'DE', 'US', ...]
```

> **Analogy** 🧰
>
> **Picture it — a chef's knife vs a commercial grain combine**
>
> An **OLTP row database** is a razor-sharp chef's knife: precision-slicing single orders all night long in a busy restaurant kitchen. An **OLAP columnar warehouse** is a 40-foot combine harvester: terrible for slicing one tomato on a plate, unstoppable when sweeping across ten million stalks of wheat in a single pass.

> **Interactive animation:** `t15-oltp-vs-olap-decision`

```python
# Compare how many rows fit inside 1 GiB of RAM Buffer Pool:
# Case A: Storing a 5 MiB PDF directly in an OLTP BLOB column
# Case B: Storing a 128-byte metadata row pointing to an S3 object URI
def rows_cached_per_gib(row_bytes):
    return (1024 ** 3) // row_bytes


print(rows_cached_per_gib(5 * 1024 * 1024))  # 204
print(rows_cached_per_gib(128))              # 8388608
# PostgreSQL stores big values out of line (TOAST), so queries that skip the BLOB column stay cheap there;
# the 204 applies as soon as the PDFs themselves are read through the database.
# Offloading blobs to S3 lets 1 GiB of RAM cache 8.38 MILLION rows instead of 204!
```

- **Strength — Polyglot clarity when earned.** Offloading heavy analytics to DuckDB/ClickHouse and blobs to S3 keeps your OLTP primary small, hot in RAM, and boringly reliable.
- **Strength — PostgreSQL covers 80% of early sidecars.** With `JSONB`, `GIN` full-text search, `FOR UPDATE SKIP LOCKED` queues, and `pgvector`, one Postgres cluster often carries a product to millions of users before needing a second engine.
- **Weakness — Dual-store synchronization tax.** Every extra data store introduces cross-system consistency lag; sync secondary search/analytics stores asynchronously from the primary's WAL (**Change Data Capture**) rather than dual-writing from HTTP handlers.

> **Warning**
>
> Never connect BI analytics tools (Metabase, Tableau, ad-hoc data-science notebooks) directly to your **production OLTP primary**! One analyst running an unindexed `GROUP BY` across 200M rows saturates disk I/O and evicts hot transactional pages; route analytics to a dedicated read replica or an OLAP warehouse.

#### Where SQLite and DuckDB Fit

Both run **inside your process**. There is no server to install, and a query is a function call, not a network round trip.

1. **SQLite** is a row store for application data: mobile apps, desktop apps, tests, small web servers, and one-file-per-customer designs. It allows many readers and one writer (topic 10). Use `STRICT` tables, WAL mode, and `foreign_keys = ON`.
2. **DuckDB** is a column store for analysis: it can query Parquet and CSV files directly, on a laptop or in a CI job. It is not made for many small concurrent writes.
3. **When to move to PostgreSQL:** several servers must write to the same database, you need roles and row-level security, or you need automatic failover.

#### MySQL or PostgreSQL?

Both are safe choices. The differences that matter in daily work:

1. **Table layout:** InnoDB stores rows inside the primary-key tree, so primary-key ranges are very fast and a wide primary key makes every secondary index bigger. PostgreSQL stores rows in a heap, and all indexes are equal.
2. **Old row versions:** InnoDB keeps them in a separate undo log. PostgreSQL keeps them in the table and needs `VACUUM` (topic 34).
3. **Default isolation:** `REPEATABLE READ` in MySQL, `READ COMMITTED` in PostgreSQL. The same name does not mean the same behaviour (topic 32).
4. **Features:** PostgreSQL has transactional DDL, `RETURNING`, partial indexes, more index types, exclusion constraints, row-level security, and extensions. MySQL has very mature replication and Vitess for sharding.
5. **Versions at the end of 2026:** PostgreSQL 19 (a new major version every autumn, 5 years of fixes). MySQL 8.4 and 9.7 are the long-term (LTS) lines; MySQL 8.0 reached its end of life in April 2026.

### Questions

1. Sizing Buffer Pool Residency: In-Row `5 MiB` PDF Blobs vs Object-Storage Metadata Pointers

```text
Scenario: Your invoice table has `1,000,000` rows and a `1 GiB` RAM Buffer Pool budget.
Compare how many invoice rows stay cached in RAM when storing `5 MiB` PDFs inline vs storing `128-byte` S3 pointer rows.
```

#### 1. Baseline: Inline `5 MiB` `BLOB` Columns Inside OLTP Table **Only 204 Rows Fit in 1 GiB RAM!**

Inline blobs thrash the buffer cache, bloat `pg_dump` / physical backups to terabytes, and saturate DB NIC bandwidth streaming files.

```python
def buffer_rows_per_gib(row_bytes):
    return (1024 * 1024 * 1024) // row_bytes


print(buffer_rows_per_gib(5 * 1024 * 1024))  # 204
```

```javascript
function bufferRowsPerGib(rowBytes) {
    return Math.floor((1024 * 1024 * 1024) / rowBytes);
}

console.log(bufferRowsPerGib(5 * 1024 * 1024)); // 204
```

#### 2. Optimal: Object Storage (`S3`) + `128-Byte` Relational Metadata Row **8,388,608 Rows Fit in 1 GiB!**

Storing `(id, customer_id, s3_uri, sha256, bytes)` fits the **entire 1M-row table** comfortably in `128 MiB` of RAM (`41,000×` higher row density!).

```python
def buffer_rows_per_gib(row_bytes):
    return (1024 * 1024 * 1024) // row_bytes


print(buffer_rows_per_gib(128))  # 8388608
```

```javascript
function bufferRowsPerGib(rowBytes) {
    return Math.floor((1024 * 1024 * 1024) / rowBytes);
}

console.log(bufferRowsPerGib(128)); // 8388608
```

> **Interactive animation:** `q15-blob-vs-object-store`

2. Comparing Bytes Scanned: 40-Column Row Store vs Compressed Columnar Store on Analytics

```text
Scenario: An executive dashboard runs `SELECT region, SUM(revenue_cents) FROM events GROUP BY region`
over `50,000,000` rows.
  - Row store must read full `320-byte` rows across all 40 columns.
  - Columnar store reads only `region` + `revenue_cents`, compressed to `4 bytes/row` on average.
Compare total GiB read from storage.
```

#### 1. Baseline: Full Table Scan on 40-Column Row Store **14.9 GiB Scanned Per Query**

Even though 38 columns are unused, row-oriented pages interleave all 40 columns inside every `8 KB` block.

```python
def scan_gib(rows, bytes_per_row):
    return round((rows * bytes_per_row) / (1024 ** 3), 2)


print(scan_gib(50_000_000, 320))  # 14.9
```

```javascript
function scanGib(rows, bytesPerRow) {
    return Number(((rows * bytesPerRow) / 1024 ** 3).toFixed(2));
}

console.log(scanGib(50_000_000, 320)); // 14.9
```

#### 2. Optimal: Columnar Projection + Dictionary/RLE Compression **0.19 GiB Scanned (78x Less I/O!)**

Reading only the two projected column files cuts I/O volume by `78×` and keeps SIMD CPU pipelines saturated.

```python
def scan_gib(rows, bytes_per_row):
    return round((rows * bytes_per_row) / (1024 ** 3), 2)


print(scan_gib(50_000_000, 4))  # 0.19
```

```javascript
function scanGib(rows, bytesPerRow) {
    return Number(((rows * bytesPerRow) / 1024 ** 3).toFixed(2));
}

console.log(scanGib(50_000_000, 4)); // 0.19
```

---

<a id="16-basic-recap"></a>

## 16. Basic Recap

### Theory

- **Topics Mastered** `15 Core Foundations` <!-- great -->
- **Everyday SQL & Plans** `SARGable + Keyset + Window` <!-- great -->
- **Concurrency Safety** `ACID + Atomic CAS + Pools` <!-- great -->
- **Next Track** `Advanced Internals (Topics 17–50)` <!-- good -->

Everything in **Basic** connects into one coherent mental model of how data travels from an application handler into durable storage and back:

1. **Pages, Buffer Pool & WAL:** Databases never edit disk files directly; queries read `8 KB` pages in the RAM Buffer Pool (`~100 ns` vs `~80 µs` SSD) while commits `fsync` sequential Write-Ahead Log records.
2. **Schema Constraints Beat App Checks:** `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, and `CHECK` enforce invariants even when 50 pods race simultaneously.
3. **Three-Valued `NULL` Discipline:** `NULL = NULL` and `NULL != 'VIP'` both evaluate to `UNKNOWN` (filtered out by `WHERE`!). Use `IS NULL`, `IS NOT NULL`, `IS DISTINCT FROM`, and `NOT EXISTS` (never `NOT IN` on nullable columns).
4. **Logical SQL Pipeline:** Queries execute `FROM/JOIN → WHERE → GROUP BY → HAVING → WINDOW/SELECT → DISTINCT → ORDER BY → LIMIT`. Right-table filters on a `LEFT JOIN` belong in `ON` (not `WHERE`), and `LIMIT` always requires a unique deterministic `ORDER BY`.
5. **Windows Without Collapsing:** `OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN ...)` computes rankings, neighbor diffs (`LAG`), and true running totals in a single pass.
6. **`3NF` + Immutable Historical Snapshots:** Store mutable reference facts once (`3NF`), link `M:N` via junction tables (`1NF`), and copy immutable point-in-time prices onto line items.
7. **B-Tree `ESR` & Covering Indexes:** Order composite index columns **Equality → Sort/Range**, include projected columns for zero-heap covering scans, and index small active subsets with partial indexes.
8. **`EXPLAIN` & SARGability:** Keep indexed columns bare on one side of comparisons (half-open date ranges `[start, next_start)`), or create a matching expression index (`LOWER(email)`).
9. **Short ACID Transactions & Atomic Writes:** Wrap multi-step mutations in `BEGIN ... COMMIT`, never hold transactions across external HTTP calls, and eliminate read-then-write races via `UPSERT ... RETURNING`, optimistic conditional `UPDATE`, or ordered `FOR UPDATE` (`SKIP LOCKED` for queues).
10. **Scale-Proof App Integration:** Use keyset cursor pagination instead of deep `OFFSET`, batch `IN (...)` queries instead of `N + 1` loops, bound connection pools to `~(2 × cores)`, bind every user value as a prepared parameter, ship backwards-compatible migrations, test PITR WAL restores, invalidate caches (`DEL`) on writes, and keep blobs in S3 and heavy analytics off your OLTP primary.

#### What You Can Now Do Confidently

1. Design normalized, constraint-guarded relational schemas that prevent duplicate charges, orphan records, negative balances, and retroactively corrupted invoices.
2. Write complex production SQL using CTEs, `EXISTS` / `NOT EXISTS`, outer-join `ON` filters, `UPSERT ... RETURNING`, `FILTER` pivots, and tie-safe window frames.
3. Read `EXPLAIN` output in seconds, design composite/covering/partial indexes using the `ESR` rule, and fix non-SARGable queries and `OFFSET` / `N + 1` bottlenecks.
4. Wire backend services safely with bounded connection pools, injection-proof parameter bindings, race-free seat/inventory/queue transactions, cache-aside invalidation, and zero-surprise migrations.

```text
Example 1: End-to-End Lifecycle of a Well-Engineered Production Request

  [HTTP Request]
        │  1. Parameterized SQL ($1, $2) + Bounded Connection Pool (<= 2 * cores)
        ▼
  [Cache-Aside Check (Redis)] ──(Miss)──► [SQL Parser & Cost Optimizer]
                                                │  2. SARGable ESR B-Tree Index Seek (3-4 RAM pages)
                                                ▼
                                          [RAM Buffer Pool] ◄──(Atomic CAS / Short ACID Tx)
                                                │  3. Sequential WAL fsync + Cache Key DEL
                                                ▼
                                          [S3 WAL Archive (PITR) + Async Read/OLAP Replicas]
```

> **Interactive animation:** `t16-basic-end-to-end`

---

<a id="advanced"></a>

## Advanced

Thirty-four deep-dive sections covering database internals from raw `8 KB` slotted pages, buffer-pool replacement algorithms, B+Tree latch crabbing, LSM-Trees, columnar and vector indexes, and cost-based query optimization through WAL/ARIES crash recovery, 2PL, MVCC/Vacuum, Serializable Snapshot Isolation, distributed replication, quorums, CRDTs, sharding, 2PC/Sagas, Raft consensus, Distributed SQL, lakehouses, Row-Level Security, zero-downtime DDL, and live production debugging.

<a id="unit-4"></a>

## Unit 4 — Storage Engines, Buffer Pools & Index Internals

How engines lay out variable-length tuples inside fixed-size pages, protect the RAM Buffer Pool against scan pollution, split and latch B+Trees concurrently, trade read for write amplification in LSM-Trees, and build specialized GIN, GiST, BRIN, columnar, and HNSW vector indexes.

---

<a id="17-slotted-pages-heap-files-and-tuple-layout"></a>

## 17. Slotted Pages, Heap Files & Tuple Layout

### Theory

- **PostgreSQL Page Size** `8,192 B (8 KB)` <!-- good -->
- **InnoDB Page Size** `16,384 B (16 KB)` <!-- good -->
- **Tuple Identifier (`TID`)** `(page_id, slot_id)` <!-- great -->
- **Postgres TOAST Threshold** `~2,000 B (Compressed / Sliced)` <!-- ok -->

Secondary indexes cannot store raw byte offsets like `(page 42, byte 3180)` because deleting or updating a variable-length `TEXT` row would shift neighboring bytes and force updating **every secondary index** pointing into that page. Relational heap engines solve this universal problem with the **Slotted-Page Layout**.

1. **Three Zones Inside One `8,192-Byte` Slotted Page:**
   1. **Page Header (`24 bytes` in Postgres):** Stores `pd_lsn` (8-byte WAL Log Sequence Number of the latest mutation — essential for ARIES recovery!), a 16-bit data checksum, `pd_lower` (end of slot array), and `pd_upper` (start of tuple payloads).
   2. **Line Pointer / Slot Array (`4 bytes` per slot, growing downward →):** Entry `slot_id` stores `(tuple_byte_offset, tuple_byte_length, flags)`. External B+Tree indexes point strictly to **`(page_id, slot_id)`**.
   3. **Tuple Payload Arena (growing upward ← from byte `8192`):** Actual row headers + null bitmaps + column bytes pack from the bottom of the page upward. The gap `[pd_lower, pd_upper)` in the middle is contiguous free space!
2. **Deletion & In-Page Defragmentation Without Breaking Indexes:** Deleting tuple `slot_id = 1` simply marks slot `1` dead (`None` in the model; `LP_DEAD`, later `LP_UNUSED`, in PostgreSQL). When free space becomes fragmented, the engine slides surviving tuples back to the bottom of the page and updates their internal byte offsets inside `slots[]` — **`slot_id = 2` never changes its slot number**, so zero external B+Trees need updating!
3. **Tuple Header & CPU Alignment Padding ("Column Tetris"):** Each tuple begins with metadata (`23 bytes` + optional `NULL` bitmap in PostgreSQL: `t_xmin`, `t_xmax`, `t_ctid`, `t_infomask`), followed by columns aligned to hardware word boundaries (`BIGINT`/`FLOAT8`/`TIMESTAMPTZ` align on `8-byte` boundaries; `INT4` on `4-byte`; `BOOL` on `1-byte`). Interleaving `(BOOL, BIGINT, BOOL, BIGINT)` wastes `14 bytes` of invisible alignment padding per row!
4. **Free Space Map (`FSM`) & TOAST / Overflow Pages:**
   1. Every heap file maintains a compact auxiliary **Free Space Map** binary tree recording free bytes per page so `INSERT` finds a roomy page in `O(1)` hops.
   2. **TOAST (The Oversized-Attribute Storage Technique):** Because a tuple must fit inside one `8 KB` page, PostgreSQL acts when a **whole row** exceeds `~2 KB`: it compresses the largest values (`lz4` by default since PostgreSQL 19, `pglz` before) and, if the row is still too large, slices them into `~2 KB` chunks in a hidden side TOAST table, leaving only an **`18-byte` pointer** in the hot main heap tuple!

> **Diagram:** `slotted-page` — Indexes point to a slot number, not to a byte position. Slot 0 → `ada`, slot 1 is dead, slot 2 → `grace`. Compaction moves `grace` from byte 102 to byte 120 and changes only slot 2 inside the page. The index entry `(page 7, slot 2)` stays the same.

```text
Example 1: Inside an 8,192-Byte Slotted Page (`pd_lower` Grows Down, `pd_upper` Grows Up)

Byte 0                                                                          Byte 8192
┌─────────────────┬────────┬────────┬────────┬───────────────────┬──────────┬──────────┐
│ Page Header 24B │ Slot 0 │ Slot 1 │ Slot 2 │  >>> FREE <<<     │ Tuple 2  │ Tuple 0  │
│ LSN | Checksum  │ ->8120 │ (DEAD) │ ->8040 │ pd_lower..pd_upper│ ("grace")│ ("ada")  │
└─────────────────┴────────┴────────┴────────┴───────────────────┴──────────┴──────────┘
  Index points to (page=7, slot=2). Compacting Tuple 2 rightwards updates Slot 2's offset
  from 8040 -> 8085; external index TID (7, 2) stays 100% valid!
```

> **Analogy** 📫
>
> **Picture it — numbered P.O. boxes in front of a movable back-room shelf**
>
> Customers (B+Tree indexes) only ever address mail to **P.O. Box #2** (`slot_id = 2`). Behind the wall, clerks store oversized parcels on back shelves and keep a slip inside Box #2 saying *"Shelf C, 8040 cm from left"*. Whenever clerks rearrange shelves to make room for a new parcel (**in-page compaction**), they update the slip inside Box #2 — nobody outside ever has to change their mailing address.

> **Interactive animation:** `t17-slotted-page-layout`

```python
# Slotted-page byte arena demonstrating stable slot_id across delete + compaction
class SlottedPage:
    def __init__(self, size=128):
        self.size = size
        self.upper = size
        self.slots = []
        self.buf = bytearray(size)

    def insert(self, payload: bytes) -> int:
        if self.upper - len(payload) < 8 + (len(self.slots) + 1) * 4:
            raise MemoryError("Page full")
        self.upper -= len(payload)
        self.buf[self.upper : self.upper + len(payload)] = payload
        self.slots.append((self.upper, len(payload)))
        return len(self.slots) - 1


page = SlottedPage(128)
s0, s1 = page.insert(b"ada"), page.insert(b"grace")
print(s0, s1, page.slots)  # 0 1 [(125, 3), (120, 5)]
```

- **Strength — Indirection decouples storage from indexes.** Heap compaction and HOT (Heap-Only Tuple) updates rearrange bytes inside one page without touching secondary B+Trees.
- **Strength — Fast sequential table scans via TOAST pointers.** `SELECT id, status FROM articles` skips `50 KB` TOAST-ed `body_markdown` chunks completely!
- **Weakness — Alignment waste at billion-row scale.** Misordered fixed-width columns waste `8–16 bytes` per tuple (`8–16 GB` of pure padding across 1B rows).

> **Warning**
>
> In PostgreSQL, `NULL` columns occupy **zero payload bytes** (only `1 bit` in the tuple header's null bitmap once at least one column in the row is `NULL`) — *unlike* empty strings `''`, which consume a 1-byte `varlena` header!

#### Look Inside a Real Page With `pageinspect`

PostgreSQL ships an extension that shows the raw content of a page. Insert two rows, update one, delete the other, and look:

```sql
CREATE EXTENSION pageinspect;
CREATE TABLE t (id int, note text);
INSERT INTO t VALUES (1, 'ada'), (2, 'bob');
UPDATE t SET note = 'bobby' WHERE id = 2;
DELETE FROM t WHERE id = 1;

SELECT lp, lp_off, lp_len, t_xmin, t_xmax, t_ctid FROM heap_page_items(get_raw_page('t', 0));
-- 1|8160|32|863|865|(0,1)      <-- ada: deleted by transaction 865, but still on the page
-- 2|8128|32|863|864|(0,3)      <-- old bob: replaced by 864, points to the new version in slot 3
-- 3|8088|34|864|0|(0,3)        <-- bobby: the live version

VACUUM t;
SELECT lp, lp_off, lp_flags, lp_len FROM heap_page_items(get_raw_page('t', 0));
-- 1|0|0|0                      <-- slot 1 is free for reuse
-- 2|3|2|0                      <-- slot 2 is now a redirect to slot 3, so old index entries still work
-- 3|8152|1|34                  <-- bobby moved from byte 8088 to 8152 (compaction); the slot number did not change
```

Column order, measured with 100,000 rows: `(bool, bigint, bool, bigint)` needs `6.0 MB`, and `(bigint, bigint, bool, bool)` needs `5.2 MB`. The saving is 13%, less than the model below suggests, because every row also has a header of about 24 bytes and a 4-byte slot.

### Questions

1. Implementing Slotted-Page Delete and Compaction Without Invalidating External `slot_id`s

```text
Scenario: Insert `'ada'` (`slot 0`), `'temporary_long_row'` (`slot 1`), and `'grace'` (`slot 2`) into a
`128-byte` slotted page (`8-byte` page header, `4-byte` slots). Delete `slot 1`, compact surviving tuples
to reclaim contiguous free space, and verify `slot 2` still resolves to `'grace'`.
```

#### 1. Baseline: Direct Byte-Offset Addressing **Compaction Breaks Every Downstream Offset!**

If indexes stored raw byte offset `102` for `'grace'`, sliding `'grace'` rightwards to reclaim `'temporary_long_row'`'s `18` bytes would point offset `102` into free-space garbage.

```python
# Broken model: returning raw byte offsets forces rewriting all indexes on compaction
def insert_raw_offset(buf_end, payload_len):
    return buf_end - payload_len


off0 = insert_raw_offset(128, 3)   # 125 ('ada')
off1 = insert_raw_offset(125, 18)  # 107 ('temporary_long_row')
off2 = insert_raw_offset(107, 5)   # 102 ('grace')
print(off0, off1, off2)  # 125 107 102  <-- Sliding 'grace' to 120 invalidates offset 102!
```

```javascript
function insertRawOffset(bufEnd, payloadLen) {
    return bufEnd - payloadLen;
}

const off0 = insertRawOffset(128, 3);
const off1 = insertRawOffset(off0, 18);
const off2 = insertRawOffset(off1, 5);
console.log(off0, off1, off2); // 125 107 102
```

#### 2. Optimal: Indirect Slot Array + Bottom-Up Tuple Compaction **Stable `slot_id = 2`, `100 B` Free**

Compaction repacks surviving tuples from `size` downward and rewrites internal `(offset, length)` inside `slots[sid]`, keeping `slot_id = 2` rock-solid.

```python
# Approach: Slotted page with downward slot array and upward compacted tuple arena
class SlottedPage:
    def __init__(self, size=128):
        self.size = size
        self.upper = size
        self.slots = []
        self.buf = bytearray(size)

    def insert(self, data: bytes) -> int:
        header_end = 8 + (len(self.slots) + 1) * 4
        if self.upper - len(data) < header_end:
            raise MemoryError("Page full")
        self.upper -= len(data)
        self.buf[self.upper : self.upper + len(data)] = data
        self.slots.append((self.upper, len(data)))
        return len(self.slots) - 1

    def delete(self, slot_id: int) -> None:
        self.slots[slot_id] = None

    def compact(self) -> int:
        live = [
            (sid, bytes(self.buf[off : off + ln]))
            for sid, entry in enumerate(self.slots)
            if entry is not None
            for off, ln in [entry]
        ]
        self.upper = self.size
        for sid, payload in live:
            self.upper -= len(payload)
            self.buf[self.upper : self.upper + len(payload)] = payload
            self.slots[sid] = (self.upper, len(payload))
        return self.upper - (8 + len(self.slots) * 4)

    def read(self, slot_id: int):
        entry = self.slots[slot_id]
        return None if entry is None else self.buf[entry[0] : entry[0] + entry[1]].decode()


p = SlottedPage(128)
s0, s1, s2 = p.insert(b"ada"), p.insert(b"temporary_long_row"), p.insert(b"grace")
p.delete(s1)
free_bytes = p.compact()
print(s2, p.read(s2), free_bytes)  # 2 grace 100
```

```javascript
class SlottedPage {
    constructor(size = 128) {
        this.size = size;
        this.upper = size;
        this.slots = [];
        this.buf = new Uint8Array(size);
    }
    insert(str) {
        const data = Buffer.from(str, "utf8");
        const headerEnd = 8 + (this.slots.length + 1) * 4;
        if (this.upper - data.length < headerEnd) throw new Error("Page full");
        this.upper -= data.length;
        this.buf.set(data, this.upper);
        this.slots.push([this.upper, data.length]);
        return this.slots.length - 1;
    }
    delete(slotId) {
        this.slots[slotId] = null;
    }
    compact() {
        const live = [];
        this.slots.forEach((entry, sid) => {
            if (entry) live.push([sid, this.buf.slice(entry[0], entry[0] + entry[1])]);
        });
        this.upper = this.size;
        for (const [sid, payload] of live) {
            this.upper -= payload.length;
            this.buf.set(payload, this.upper);
            this.slots[sid] = [this.upper, payload.length];
        }
        return this.upper - (8 + this.slots.length * 4);
    }
    read(slotId) {
        const entry = this.slots[slotId];
        return entry ? Buffer.from(this.buf.slice(entry[0], entry[0] + entry[1])).toString("utf8") : null;
    }
}

const p = new SlottedPage(128);
const [s0, s1, s2] = [p.insert("ada"), p.insert("temporary_long_row"), p.insert("grace")];
p.delete(s1);
console.log(s2, p.read(s2), p.compact()); // 2 grace 100
```

> **Interactive animation:** `q17-slotted-page-compaction`

2. Eliminating Alignment Padding Waste via Descending Alignment Column Ordering ("Column Tetris")

```text
Scenario: A billion-row telemetry table has 4 fixed-width columns:
  `is_bot (1B, align 1)`, `user_id (8B, align 8)`, `is_vip (1B, align 1)`, `ts_ns (8B, align 8)`.
Compute aligned struct byte size in naive declaration order vs descending-alignment order.
```

#### 1. Baseline: Interleaved `(1B, 8B, 1B, 8B)` Column Order **32 Bytes (14 Bytes Wasted Padding!)**

Each `1-byte` boolean before an `8-byte` integer forces `7 bytes` of alignment padding (`2 × 7 = 14 B` lost per tuple = `14 GB` wasted per billion rows!).

```python
def aligned_tuple_bytes(cols):
    offset, max_align = 0, 1
    for size, align in cols:
        max_align = max(max_align, align)
        if offset % align:
            offset += align - (offset % align)
        offset += size
    if offset % max_align:
        offset += max_align - (offset % max_align)
    return offset


print(aligned_tuple_bytes([(1, 1), (8, 8), (1, 1), (8, 8)]))  # 32
```

```javascript
function alignedTupleBytes(cols) {
    let offset = 0, maxAlign = 1;
    for (const [size, align] of cols) {
        maxAlign = Math.max(maxAlign, align);
        if (offset % align !== 0) offset += align - (offset % align);
        offset += size;
    }
    if (offset % maxAlign !== 0) offset += maxAlign - (offset % maxAlign);
    return offset;
}

console.log(alignedTupleBytes([[1, 1], [8, 8], [1, 1], [8, 8]])); // 32
```

#### 2. Optimal: Descending Alignment Order `(8B, 8B, 1B, 1B)` **24 Bytes (25% Smaller Tuples!)**

Grouping `8-byte` columns first (`BIGINT`, `TIMESTAMPTZ`, `FLOAT8`), then `4-byte` (`INT`), `2-byte` (`SMALLINT`), `1-byte` (`BOOL`), and variable-length (`TEXT`) last eliminates internal gaps.

```python
def aligned_tuple_bytes(cols):
    offset, max_align = 0, 1
    for size, align in cols:
        max_align = max(max_align, align)
        if offset % align:
            offset += align - (offset % align)
        offset += size
    if offset % max_align:
        offset += max_align - (offset % max_align)
    return offset


print(aligned_tuple_bytes([(8, 8), (8, 8), (1, 1), (1, 1)]))  # 24
```

```javascript
function alignedTupleBytes(cols) {
    let offset = 0, maxAlign = 1;
    for (const [size, align] of cols) {
        maxAlign = Math.max(maxAlign, align);
        if (offset % align !== 0) offset += align - (offset % align);
        offset += size;
    }
    if (offset % maxAlign !== 0) offset += maxAlign - (offset % maxAlign);
    return offset;
}

console.log(alignedTupleBytes([[8, 8], [8, 8], [1, 1], [1, 1]])); // 24
```

3. Modeling TOAST Compression & Out-of-Line `2,000-Byte` Chunk Slicing

```text
Scenario: An `18,000-byte` JSON payload compresses to `35%` via LZ4 (`6,300 bytes`), which still exceeds
PostgreSQL's `~2,000-byte` inline tuple threshold. Compute `(compressed_bytes, toast_chunks, inline_ptr_bytes)`.
```

#### 1. Baseline: Naive Inline Storage Assumption **Cannot Fit Inside an `8,192-Byte` Page!**

Without overflow/TOAST slicing, any tuple exceeding `8,168 bytes` fails outright or limits pages to 1 row.

```python
print(18000 <= 8192)  # False
```

```javascript
console.log(18000 <= 8192); // false
```

#### 2. Optimal: Compress Then Slice Into Out-of-Line TOAST Chunks + `18-Byte` Pointer **`(6300, 4, 18)`**

Main-table scans that do not project the JSON column read only `18` inline pointer bytes instead of `18,000` bytes!

```python
def toast_layout(raw_bytes, lz4_ratio=0.35, chunk_bytes=2000):
    compressed = int(raw_bytes * lz4_ratio)
    chunks = (compressed + chunk_bytes - 1) // chunk_bytes
    return compressed, chunks, 18


print(toast_layout(18000))  # (6300, 4, 18)
```

```javascript
function toastLayout(rawBytes, lz4Ratio = 0.35, chunkBytes = 2000) {
    const compressed = Math.floor(rawBytes * lz4Ratio);
    const chunks = Math.ceil(compressed / chunkBytes);
    return [compressed, chunks, 18];
}

console.log(toastLayout(18000)); // [ 6300, 4, 18 ]
```

---

<a id="18-buffer-pool-internals-and-replacement-policies"></a>

## 18. Buffer Pool Internals & Replacement Policies

### Theory

- **Pin Count (`pin > 0`)** `Active Executor Guard (Never Evict!)` <!-- great -->
- **Latch vs Lock** `Latch = µs Memory Mutex; Lock = Tx Row Lock` <!-- good -->
- **Plain `LRU` Flaw** `1 Seq Scan Wipes Entire Hot Cache!` <!-- bad -->
- **Clock-Sweep / `LRU-K`** `Scan-Resistant Eviction` <!-- great -->

Why don't database engines just `mmap()` files and let the OS kernel's page cache manage RAM? Because **only the DBMS knows which dirty pages are still waiting on WAL `fsync` ordering**, which pages are pinned mid-execution, and whether a read belongs to a hot B+Tree root or a one-off `50 GB` sequential table scan!

1. **Buffer Pool Data Structures (`frames[]` + `page_table`):** At startup the engine allocates a fixed slab of page-aligned RAM frames (`shared_buffers` in PostgreSQL, `innodb_buffer_pool_size` in MySQL). A concurrent hash table (`page_table`) maps `page_id → frame_id`, where each frame descriptor tracks:
   1. **`pin_count` (Reference Count):** Incremented before any operator touches the frame and decremented on release. **No eviction algorithm may ever evict a frame with `pin_count > 0`!**
   2. **`dirty` Bit & `page_lsn`:** Set when a frame is mutated in RAM; before flushing a dirty victim to the data file, the engine verifies `flushed_wal_lsn >= page_lsn` (**Write-Ahead Rule**).
   3. **Read/Write Page Latch:** Lightweight `µs`-duration reader-writer mutex protecting in-memory bytes during concurrent thread access (distinct from logical transaction **Locks**!).
2. **Sequential Flooding (Why Naive `LRU` Fails in Databases):** Suppose 3 hot B+Tree root/internal pages are hit 10,000 times/sec, and an analyst runs `SELECT COUNT(*) FROM archive` scanning 1,000,000 cold pages once each. Under plain **Least Recently Used (`LRU`)**, those cold scan pages look "most recently used" and **evict 100% of your hot B+Tree pages**!
3. **Production Scan-Resistant Policies:**
   1. **Clock-Sweep (PostgreSQL):** Frames sit on a circular wheel with a saturating `usage_count` (`0..5`). The clock hand skips pinned frames, decrements `usage_count` on unpinned frames, and evicts the first frame with `usage_count == 0` — avoiding global LRU linked-list mutex contention! PostgreSQL also confines large sequential scans to a tiny **`256 KB` ring buffer**, so a scan recycles its own 32 frames (`VACUUM` has its own ring, `2 MB` by default since PostgreSQL 17).
   2. **`LRU-K` (`K = 2`, O'Neil, O'Neil & Weikum 1993; SQL Server uses a variant):** Ranks pages by the timestamp of their **`K`-th most recent access** (`backward K-distance`). A scan page touched only once has `K-distance = ∞` and is evicted immediately ahead of any page touched `>= 2` times!
   3. **Midpoint Insertion (MySQL InnoDB):** Splits the LRU list into a `5/8` **Young (Hot)** sublist and `3/8` **Old** sublist; newly read pages enter at the **midpoint** head of Old and only promote to Young if re-accessed after `innodb_old_blocks_time` (`1,000 ms`), letting sequential scans pass harmlessly through the Old tail.

```text
Example 1: Sequential Scan `[10, 11, 12, 13]` Hitting a 4-Frame Pool Holding Hot Pages `[1, 2, 3]`

Access History:  1, 2, 3, 1, 2, 3  (each hot page has 2 hits)  -->  then cold scan: 10, 11, 12, 13

Plain LRU(4):    [10, 11, 12, 13]   ◄── 0% of hot pages [1, 2, 3] survived! Latency spikes 100x!
LRU-2(4):        [ 1,  2,  3, 13]   ◄── 100% of hot pages [1, 2, 3] survived! Frame #4 recycled 10->11->12->13!
```

> **Analogy** 🪪
>
> **Picture it — a VIP regulars' lounge vs a train-station revolving door**
>
> Plain **`LRU`** gives seats to whoever walked through the door last — when a tour bus of 200 sightseers walks through once on their way to the exit, every daily regular gets kicked out onto the sidewalk. **`LRU-2` / Midpoint Insertion** seats first-time visitors in a small vestibule bench and promotes someone into the main lounge **only when they come back a second time**.

> **Interactive animation:** `t18-clock-sweep-and-lruk`

```python
# Clock-Sweep eviction skipping pinned frames (pin > 0) and decrementing usage_count
def clock_sweep_victim(frames, hand=0):
    while True:
        f = frames[hand]
        if f["pin"] == 0:
            if f["usage"] == 0:
                return f["page"], (hand + 1) % len(frames)
            f["usage"] -= 1
        hand = (hand + 1) % len(frames)


pool = [
    {"page": 10, "pin": 1, "usage": 0},  # Pinned by active query -> skipped!
    {"page": 20, "pin": 0, "usage": 1},  # Second-chance decrement: 1 -> 0
    {"page": 30, "pin": 0, "usage": 0},  # Unpinned & usage == 0 -> evicted!
]
print(clock_sweep_victim(pool, 0))  # (30, 0)
```

- **Strength — Zero global LRU lock bottleneck with Clock-Sweep.** Read hits only increment an atomic per-frame `usage_count` without re-linking a global doubly-linked list across 64 CPU cores!
- **Strength — Scan isolation.** Ring buffers, `LRU-2`, and midpoint insertion prevent backup/report queries from destroying OLTP p99 latency.
- **Weakness — Double-buffering with OS Page Cache.** Unless using Direct I/O (`O_DIRECT`, used by InnoDB), pages cached in PostgreSQL `shared_buffers` can also reside in the Linux page cache (which is why PostgreSQL typically sets `shared_buffers = 25%–40%` of system RAM, whereas InnoDB with `O_DIRECT` sets `70%–80%`).

> **Warning**
>
> Forgetting to call `unpin_page()` on an error return path inside a storage engine leaks `pin_count > 0` forever — eventually every buffer frame becomes permanently pinned and the entire database halts with `"no unpinned buffers available"`!

#### Asynchronous I/O in PostgreSQL 18 and 19

1. **The old way:** a sequential scan asked the operating system for one block, waited, then asked for the next one. On cloud disks with `0.5–1 ms` per read, the scan mostly waits.
2. **The new way:** the scan starts many reads at once and works on the pages as they arrive. PostgreSQL 18 uses this for sequential scans, bitmap heap scans, and `VACUUM`.
3. **`io_method`** chooses how: `worker` (default, background processes do the reads), `io_uring` (Linux only, fewer system calls), or `sync` (the old behaviour).
4. **What to tune:** `effective_io_concurrency` is the number of parallel reads per query (default `16` since version 18; use more on fast NVMe or network storage). PostgreSQL 19 starts and stops I/O workers by itself between `io_min_workers` and `io_max_workers`.
5. **What it does not change:** writes, WAL flushes, and pages that are already in shared buffers. Look at running reads in the view `pg_aios`, and at per-query numbers with `EXPLAIN (ANALYZE, IO)` in version 19.

### Questions

1. Defeating Sequential-Scan Pollution: Plain `LRU` vs `LRU-2`

```text
Scenario: A 4-frame buffer pool warms hot index pages `[1, 2, 3]` twice (`1, 2, 3, 1, 2, 3`),
followed by a 4-page one-time sequential scan `10, 11, 12, 13`.
Compare surviving cached pages under plain `LRU` vs `LRU-2`.
```

#### 1. Baseline: Standard `LRU` Eviction **0 Hot Pages Survive (`[10, 11, 12, 13]`)**

Plain `LRU` tracks only the *single* most recent timestamp, evicting `1`, `2`, and `3` in succession as `10..13` stream past.

```python
from collections import OrderedDict


def sim_lru(capacity, stream):
    cache = OrderedDict()
    for page in stream:
        if page in cache:
            cache.move_to_end(page)
        else:
            if len(cache) >= capacity:
                cache.popitem(last=False)
            cache[page] = True
    return sorted(cache.keys())


print(sim_lru(4, [1, 2, 3, 1, 2, 3, 10, 11, 12, 13]))  # [10, 11, 12, 13]
```

```javascript
function simLru(capacity, stream) {
    const cache = new Map();
    for (const page of stream) {
        if (cache.has(page)) cache.delete(page);
        else if (cache.size >= capacity) cache.delete(cache.keys().next().value);
        cache.set(page, true);
    }
    return [...cache.keys()].sort((a, b) => a - b);
}

console.log(simLru(4, [1, 2, 3, 1, 2, 3, 10, 11, 12, 13])); // [ 10, 11, 12, 13 ]
```

#### 2. Optimal: `LRU-2` Eviction (Evict `<2`-Hit Pages First) **All 3 Hot Pages Survive (`[1, 2, 3, 13]`)**

Pages `10`, `11`, and `12` each have only 1 historical hit (`K-distance = ∞`), so each new scan page evicts the *previous* scan page while `[1, 2, 3]` stay untouched in RAM!

```python
# Approach: Evict pages with < 2 historical accesses first (oldest 1st access),
# breaking ties among >= 2-hit pages by oldest 2nd-most-recent access timestamp.
def sim_lru2(capacity, stream):
    history = {}
    cache = set()
    for t, page in enumerate(stream, 1):
        history[page] = (history.get(page, []) + [t])[-2:]
        if page not in cache:
            if len(cache) >= capacity:
                victim = min(cache, key=lambda k: (len(history[k]) == 2, history[k][0]))
                cache.remove(victim)
            cache.add(page)
    return sorted(cache)


print(sim_lru2(4, [1, 2, 3, 1, 2, 3, 10, 11, 12, 13]))  # [1, 2, 3, 13]
```

```javascript
function simLru2(capacity, stream) {
    const history = new Map();
    const cache = new Set();
    stream.forEach((page, idx) => {
        const t = idx + 1;
        const prev = history.get(page) || [];
        history.set(page, [...prev, t].slice(-2));
        if (!cache.has(page)) {
            if (cache.size >= capacity) {
                let victim = null, bestScore = Infinity;
                for (const k of cache) {
                    const h = history.get(k);
                    const score = (h.length === 2 ? 1_000_000 : 0) + h[0];
                    if (score < bestScore) { bestScore = score; victim = k; }
                }
                cache.delete(victim);
            }
            cache.add(page);
        }
    });
    return [...cache].sort((a, b) => a - b);
}

console.log(simLru2(4, [1, 2, 3, 1, 2, 3, 10, 11, 12, 13])); // [ 1, 2, 3, 13 ]
```

> **Interactive animation:** `q18-lru-vs-lru2`

2. Enforcing the WAL-Before-Data Invariant During Dirty-Victim Eviction

```text
Scenario: The buffer manager picks a dirty victim page with `page_lsn = 950`, while the WAL on disk is only
`fsync`-ed up to `flushed_wal_lsn = 900`. Determine when a synchronous WAL flush MUST occur before writing
the dirty victim page to the heap file.
```

#### 1. Baseline: Writing Dirty Data Page Straight to Disk **Unrecoverable Uncommitted Bytes on Crash!**

If a dirty page from an uncommitted transaction (`LSN 950`) overwrites the heap file before its Undo/WAL record (`950`) is durable on disk, a power outage makes `ROLLBACK` impossible!

```python
def unsafe_evict(page_lsn, flushed_wal_lsn):
    return page_lsn <= flushed_wal_lsn  # False when 950 > 900 -> violates WAL rule!


print(unsafe_evict(950, 900))  # False
```

```javascript
function unsafeEvict(pageLsn, flushedWalLsn) {
    return pageLsn <= flushedWalLsn;
}

console.log(unsafeEvict(950, 900)); // false
```

#### 2. Optimal: Conditional WAL Flush When `dirty and page_lsn > flushed_wal_lsn` **Strict Write-Ahead Safety**

Flush the WAL tail up to `page_lsn` *only* when the dirty victim's `page_lsn` exceeds `flushed_wal_lsn` (if `page_lsn = 880 <= 900`, zero extra `fsync` is needed!).

```python
def prepare_dirty_eviction(page_lsn, dirty, flushed_wal_lsn):
    wal_sync_needed = dirty and page_lsn > flushed_wal_lsn
    new_flushed = max(flushed_wal_lsn, page_lsn) if wal_sync_needed else flushed_wal_lsn
    return wal_sync_needed, new_flushed


print(prepare_dirty_eviction(950, True, 900))  # (True, 950)
print(prepare_dirty_eviction(880, True, 900))  # (False, 900)
```

```javascript
function prepareDirtyEviction(pageLsn, dirty, flushedWalLsn) {
    const walSyncNeeded = dirty && pageLsn > flushedWalLsn;
    const newFlushed = walSyncNeeded ? Math.max(flushedWalLsn, pageLsn) : flushedWalLsn;
    return [walSyncNeeded, newFlushed];
}

console.log(prepareDirtyEviction(950, true, 900)); // [ true, 950 ]
console.log(prepareDirtyEviction(880, true, 900)); // [ false, 900 ]
```

---

<a id="19-b-plus-tree-internals-splits-merges-and-latch-crabbing"></a>

## 19. B+Tree Internals: Splits, Merges & Latch Crabbing

### Theory

- **Internal Node Contents** `Separator Keys + Child Page IDs Only` <!-- great -->
- **Leaf Node Contents** `All (Key, TID/Row) + Sibling Links` <!-- great -->
- **Safe Split Latch Rule** `Release Ancestors When keys < max` <!-- great -->
- **Random UUIDv4 PK** `8,950 Cold Pages vs 40 (UUIDv7)` <!-- bad -->

Every major relational index is a **B+Tree** (not a classic 1970 B-Tree). Whereas a classic B-Tree stores payload pointers inside internal nodes too, a **B+Tree strips internal nodes down to pure `(separator_key, child_page_id)` routers** — maximizing fanout `B ≈ 300–500` — and stores 100% of data pointers in a doubly-linked sorted leaf layer.

1. **Leaf Split vs Internal Split Invariant:**
   1. **Leaf Split (`Copy-Up`):** When inserting `30` overflows full leaf `[10, 20, 40, 50]` (`max_keys = 4`), allocate a new right sibling leaf: left keeps `[10, 20]`, right gets `[30, 40, 50]`, and **`30` is COPIED up** into the parent as separator key (because `30` must also remain in the leaf layer!).
   2. **Internal Node Split (`Push-Up`):** If the parent internal node also overflows, its middle separator key is **MOVED (pushed) up** to the grandparent without duplication. Only when the root itself splits does the tree grow `1` level taller from the top — keeping every leaf at the exact same depth!
2. **Prefix / Suffix Key Compression:** If left leaf ends at `'ada_89140_us'` and right leaf starts at `'bob_10234_eu'`, the parent internal node truncates the separator key to `'b'` (**suffix truncation**), packing 3× more child pointers into one `8 KB` internal page!
3. **Concurrent B+Tree Access — Latch Crabbing (Latch Coupling):**
   1. **Readers:** Acquire Shared (`S`) latch on parent → acquire `S` latch on child → immediately **release** parent `S` latch.
   2. **Pessimistic Writers:** Acquire Exclusive (`X`) latch on parent → acquire `X` latch on child. If the child is **safe** (not full on `INSERT`, `len(keys) < max_keys`, so it *cannot* split upward!), **immediately release all held ancestor `X` latches**!
   3. **Optimistic Writers (Production Fast Path):** Since `99.7%` of leaf inserts do not trigger a split, descend taking cheap `S` latches all the way to the leaf and take an `X` latch **only on the leaf**; if the leaf happens to be full, release and retry top-down pessimistically! (PostgreSQL's **Lehman-Yao B-Link Tree** goes further: every node has a `high_key` and a `right_link` pointer, so a reader holds only one latch at a time and simply moves right if a split happened under it.)
4. **Why Random `UUIDv4` Primary Keys Destroy B+Tree Write Throughput:** Monotonic keys (`BIGINT IDENTITY` or timestamp-prefixed **`UUIDv7`**) always append to the **single rightmost hot leaf page** already sitting in L1/RAM cache (`~90–100%` page fill factor). Random 128-bit `UUIDv4` scatters every insert into a different cold leaf page across disk, causing mid-page splits (`~50–65%` fill factor), 10×–50× higher WAL full-page-image volume, and catastrophic Buffer Pool thrashing!

> **Diagram:** `leaf-split` — A full leaf splits, and key 30 is copied up. Before: leaf `10 20 40 50` is full. Insert `30` → left leaf `10 20`, right leaf `30 40 50`, and a copy of `30` goes into the parent.

```text
Example 1: B+Tree Leaf Split (`Copy-Up` of Separator Key `30`)

Before `INSERT 30` (max_keys = 4):
        [   60   ]
       /          \
 [10, 20, 40, 50] ──► [60, 70]

After `INSERT 30` (`30` COPIED up to parent AND retained in new right leaf):
        [ 30 | 60 ]
       /     |     \
 [10, 20] ──► [30, 40, 50] ──► [60, 70]
```

> **Analogy** 🦀
>
> **Picture it — a rock climber moving carabiners down a cliff (Latch Crabbing)**
>
> You never leave your rope clipped to every bolt back up at the summit blocking twenty climbers behind you. As soon as your next foothold is wide and solid (**a safe non-full B+Tree node** that cannot split back upward), you unclip all higher carabiners so the entire upper mountain stays open for everyone else.

> **Interactive animation:** `t19-bplustree-split-and-crabbing`

```python
# B+Tree leaf split demonstrating Copy-Up invariant (right[0] stays in leaf AND copies to parent)
def split_bplus_leaf(keys, new_key, max_keys=4):
    merged = sorted(keys + [new_key])
    if len(merged) <= max_keys:
        return merged, None, None
    mid = len(merged) // 2
    left, right = merged[:mid], merged[mid:]
    return left, right, right[0]


print(split_bplus_leaf([10, 20, 40, 50], 30, 4))  # ([10, 20], [30, 40, 50], 30)
```

- **Strength — High fanout + linked leaves.** Range scans seek to the start leaf in `3–4` hops and stream horizontally along sibling pointers without revisiting internal nodes.
- **Strength — `UUIDv7` preserves distributed ID generation AND B+Tree locality.** A 48-bit Unix millisecond prefix + 74 random bits gives globally unique IDs that still append sequentially to the rightmost B+Tree leaf!
- **Weakness — Right-edge latch hotspot under extreme monotonic concurrency.** At >200,000 inserts/sec on one table, 64 threads can contend on the single rightmost leaf latch (mitigated by hash-partitioning the table across 8–16 local B+Trees).

> **Warning**
>
> In MySQL **InnoDB**, every table is **clustered directly inside its Primary Key B+Tree**, and **every secondary index stores the full Primary Key value** (not a 6-byte physical `TID`) as its leaf pointer! Choosing a bloated 36-byte ASCII `CHAR(36)` UUID primary key in InnoDB silently bloats **every single secondary index** on that table by 30+ bytes per row! Always store UUIDs as `16-byte` binary (`UUID` / `BINARY(16)`) and prefer `UUIDv7`.

#### Merges: What Happens When Pages Become Empty

1. **In the textbook,** a leaf that is less than half full takes keys from a neighbour or merges with it, and the separator in the parent is removed. Merging can continue up to the root, and the tree gets one level shorter.
2. **Real engines do less.** Merging needs latches on several pages, and most tables grow again anyway. PostgreSQL removes a page only when it is **completely empty**, and `VACUUM` does the work. InnoDB tries to merge when a page falls below `MERGE_THRESHOLD` (50% by default).
3. **The result is index bloat.** Delete 90% of the rows at random, and every PostgreSQL leaf page is about 10% full. The index keeps its size, and range scans read many nearly empty pages.
4. **The fix** is a rebuild: `REINDEX INDEX CONCURRENTLY`. Measure first with `pgstatindex('index_name')` from the `pgstattuple` extension; its column `avg_leaf_density` is about 90% for a fresh index.
5. **Fewer new pages (PostgreSQL 13–14+):** the engine stores duplicate keys once (deduplication) and removes dead entries before it splits a page (bottom-up deletion).

#### Measured: `uuidv4()` and `uuidv7()` Side by Side

PostgreSQL 18+ has both functions built in. One million rows each, then 10,000 more rows directly after a checkpoint:

```sql
CREATE TABLE t4 (id uuid PRIMARY KEY DEFAULT uuidv4(), n int);
CREATE TABLE t7 (id uuid PRIMARY KEY DEFAULT uuidv7(), n int);
-- after 1,000,000 inserts into each table (pgstatindex):
--   t4_pkey: 40 MB, leaf pages 68% full
--   t7_pkey: 30 MB, leaf pages 90% full
-- WAL written by the next 10,000 inserts after a CHECKPOINT:
--   t4: 25 MB        <-- almost every insert touches a new page, and each first touch logs a full page image
--   t7: 1.5 MB
```

A `UUIDv7` shows its creation time to everybody who sees it (`uuid_extract_timestamp(id)`). If that is a privacy problem, use a separate random public id.

### Questions

1. Determining Held Write Latches Under Pessimistic B+Tree Latch Crabbing

```text
Scenario: An `INSERT` descends a 3-level B+Tree (`max_keys = 4`).
  - Case A: `[("root", 4), ("internal_7", 2), ("leaf_42", 4)]` (`internal_7` has room: `2 < 4`).
  - Case B: `[("root", 4), ("internal_7", 4), ("leaf_42", 4)]` (every node along the path is full!).
Return the exact list of exclusive (`X`) latches still held once the thread reaches `leaf_42`.
```

#### 1. Baseline: Naive Whole-Path Tree Locking **Always Locks `"root"` Exclusively!**

Holding the root `X` latch until leaf completion serializes all writers across the entire table to a single thread.

```python
def naive_tree_lock(path_counts):
    return [node_id for node_id, _ in path_counts]


print(naive_tree_lock([("root", 4), ("internal_7", 2), ("leaf_42", 4)]))
# ['root', 'internal_7', 'leaf_42']
```

```javascript
function naiveTreeLock(pathCounts) {
    return pathCounts.map(([nodeId]) => nodeId);
}

console.log(naiveTreeLock([["root", 4], ["internal_7", 2], ["leaf_42", 4]]));
// [ 'root', 'internal_7', 'leaf_42' ]
```

#### 2. Optimal: Safe-Node Ancestor Latch Release (`key_count < max_keys`) **Root Freed Immediately!**

In Case A, entering `internal_7` (`2 < 4`) proves a split of `leaf_42` will be absorbed at `internal_7`, freeing `"root"` immediately! Only in rare Case B (every node full) does `"root"` stay latched.

```python
# Approach: Whenever the newly latched child is SAFE (< max_keys), release all held ancestor X latches
def latches_held_at_leaf(path_counts, max_keys=4):
    held = []
    for node_id, key_count in path_counts:
        if key_count < max_keys:
            held.clear()
        held.append(node_id)
    return held


print(latches_held_at_leaf([("root", 4), ("internal_7", 2), ("leaf_42", 4)], 4))
# ['internal_7', 'leaf_42']
print(latches_held_at_leaf([("root", 4), ("internal_7", 4), ("leaf_42", 4)], 4))
# ['root', 'internal_7', 'leaf_42']
```

```javascript
function latchesHeldAtLeaf(pathCounts, maxKeys = 4) {
    let held = [];
    for (const [nodeId, keyCount] of pathCounts) {
        if (keyCount < maxKeys) held = [];
        held.push(nodeId);
    }
    return held;
}

console.log(latchesHeldAtLeaf([["root", 4], ["internal_7", 2], ["leaf_42", 4]], 4));
// [ 'internal_7', 'leaf_42' ]
console.log(latchesHeldAtLeaf([["root", 4], ["internal_7", 4], ["leaf_42", 4]], 4));
// [ 'root', 'internal_7', 'leaf_42' ]
```

> **Interactive animation:** `q19-bplustree-leaf-split`

2. Quantifying Random `UUIDv4` vs Sequential `UUIDv7` B+Tree Leaf Page Churn

```text
Scenario: Insert `10,000` new rows into a large existing table spanning `50,000` B+Tree leaf pages
(`250` entries/page). Compare distinct leaf pages dirtied by random `UUIDv4` hashes vs sequential `UUIDv7`.
```

#### 1. Baseline: Random `UUIDv4` Scatter **`8,950` Distinct Cold Pages Dirtied!**

Nearly every insert lands on a different leaf page across the `400 MB` index, causing `8,950` random page reads + `8,950` dirty `8 KB` page writes (`~71.6 MB` of dirty page I/O for `<1 MB` of rows!).

```python
def fnv1a_32(s: str) -> int:
    h = 0x811C9DC5
    for ch in s:
        h = ((h ^ ord(ch)) * 0x01000193) & 0xFFFFFFFF
    return h


def random_uuid4_pages(num_inserts, total_pages):
    return len({fnv1a_32(f"uuid4-{i}") % total_pages for i in range(num_inserts)})


print(random_uuid4_pages(10000, 50000))  # 8950
```

```javascript
function fnv1a32(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
}

function randomUuid4Pages(numInserts, totalPages) {
    const touched = new Set();
    for (let i = 0; i < numInserts; i++) touched.add(fnv1a32(`uuid4-${i}`) % totalPages);
    return touched.size;
}

console.log(randomUuid4Pages(10000, 50000)); // 8950
```

#### 2. Optimal: Time-Ordered `UUIDv7` Right-Edge Append **Only `40` Sequential Pages Dirtied (`223x` Less I/O!)**

Timestamp-prefixed `UUIDv7` packs `250` consecutive inserts onto each newly allocated rightmost leaf page (`10000 / 250 = 40` pages = `320 KB`).

```python
def sequential_uuid7_pages(num_inserts, entries_per_page=250):
    return (num_inserts + entries_per_page - 1) // entries_per_page


print(sequential_uuid7_pages(10000, 250))  # 40
```

```javascript
function sequentialUuid7Pages(numInserts, entriesPerPage = 250) {
    return Math.ceil(numInserts / entriesPerPage);
}

console.log(sequentialUuid7Pages(10000, 250)); // 40
```

---

<a id="20-lsm-trees-memtables-sstables-bloom-filters-and-compaction"></a>

## 20. LSM-Trees: MemTables, SSTables, Bloom Filters & Compaction

### Theory

- **Write Path** `WAL Append + RAM MemTable O(log M)` <!-- great -->
- **Delete Mechanism** `Append Immutable Tombstone Marker` <!-- ok -->
- **Bloom Filter Miss Check** `O(1) RAM Bitmask ("Definitely Absent")` <!-- great -->
- **RUM Trade-off** `Read vs Write vs Space Amplification` <!-- good -->

A B+Tree updates pages **in place** (100-byte row update → read + rewrite an `8–16 KB` random SSD block). A **Log-Structured Merge-Tree (LSM-Tree)** — the storage engine inside **RocksDB, LevelDB, Pebble, Cassandra, ScyllaDB, and CockroachDB** — never mutates disk files in place, converting *every* insert, update, and delete into pure **sequential disk streaming**!

1. **LSM Write Pipeline (`WAL → MemTable → Immutable L0 SSTable`):**
   1. Append mutation to a sequential on-disk **WAL** for crash durability and insert into a sorted in-memory **MemTable** (typically a lock-free **SkipList**).
   2. **Deletes & Updates Never Overwrite Old Files:** Updating `u2 = 'v3'` simply inserts a newer timestamp/sequence entry in the MemTable; deleting `u1` inserts a special **`TOMBSTONE`** marker.
   3. Once the MemTable reaches `~64 MB`, freeze it and flush its sorted key-value stream sequentially to disk as an immutable **SSTable (Sorted String Table)** in **Level 0 (`L0`)**.
2. **LSM Read Pipeline (`Newest → Oldest` + Fence Pointers + Bloom Filters):**
   1. A point lookup `GET(key)` checks the active MemTable → frozen MemTables → `L0` SSTables (whose key ranges overlap!) → `L1, L2, ..., Lk` SSTables, returning **immediately on the first match** (returning `Not Found` if that newest match is a `TOMBSTONE`!).
   2. **Fence Pointers (Sparse Index):** Held in RAM; records the first key of every `4 KB` block inside an SSTable so binary search jumps straight to the one candidate `4 KB` disk block.
   3. **Bloom Filters:** An `m`-bit array per SSTable with `k` independent hash functions (`~10 bits/key` gives `<1%` false-positive rate). If *any* of the `k` bits for `key` is `0`, the key is **100% guaranteed absent** from that SSTable — skipping `99%` of wasted disk seeks!
3. **Background Compaction (Merge-Sorting SSTables & Purging Tombstones):**
   1. **Size-Tiered Compaction (`STCS` — Scylla/Cassandra write-heavy option):** Merges `4` similarly-sized SSTables into `1` 4× larger SSTable. Low write amplification, **high temporary space amplification** (needs up to **`2×` disk capacity** free while writing the merged giant SSTable!) and higher read amplification.
   2. **Leveled Compaction (`LCS` — RocksDB default):** Each level is about 10× larger than the one above (RocksDB default: `L1` = `256 MB`, `L2` = `2.5 GB`, `L3` = `25 GB`; LevelDB starts at `10 MB`), and **within every level `>= L1`, SSTables cover strictly non-overlapping key ranges**! Point reads inspect at most **1** SSTable per level `>= L1` and space amplification stays tiny (`~1.1×`), at the cost of higher background write amplification (`~10×–30×`).

> **Diagram:** `lsm-read-path` — A read goes from new to old and stops at the first answer. `GET u1`: not in the MemTable → L0 file 9 has a tombstone → stop, "not found". The old value in L1 is never read. For `u3`, the Bloom filter of the L0 file says "no", so that file is skipped.

```text
Example 1: LSM-Tree Read Path With Bloom Filters & Tombstone Short-Circuit (`GET u1`, `GET u3`)

  [RAM MemTable]           u2='v3'                   (u1 miss, u3 miss)
         │
         ▼
  [L0 SSTable #9 (newest)] Bloom(u1)=MAYBE -> u1=TOMBSTONE! ──► STOP! Return `u1 = None` (Do NOT read L1!)
                           Bloom(u3)=NO (bit=0)             ──► SKIP L0 disk read!
         │
         ▼
  [L1 SSTable [a..z]]      (u1 skipped!)
                           Bloom(u3)=MAYBE -> Fence Ptr -> u3='v1' ──► Return `'v1'`!
```

> **Analogy** 🗂️
>
> **Picture it — errata slips stacked on top of printed encyclopedias**
>
> Reprinting a 1,000-page encyclopedia every time one fact changes is a **B+Tree in-place rewrite**. Keeping a scratchpad on your desk (**MemTable**), printing monthly sorted errata booklets (**L0 SSTables**), checking a quick table-of-contents stamp on the cover (**Bloom Filter**), and periodically binding old booklets into a fresh edition overnight (**Compaction**) is an **LSM-Tree**.

> **Interactive animation:** `t20-lsm-memtable-compaction`

```python
TOMBSTONE = "__DEL__"


def lsm_get(key, memtable, sstables_newest_first):
    # Must search newest -> oldest and stop immediately on TOMBSTONE!
    for layer in [memtable, *sstables_newest_first]:
        if key in layer:
            return None if layer[key] == TOMBSTONE else layer[key]
    return None


print(lsm_get("u1", {"u2": "v3"}, [{"u1": TOMBSTONE}, {"u1": "stale_v1"}]))  # None
```

- **Strength — Unmatched random-write ingestion.** Sustains hundreds of thousands of writes/sec on commodity NVMe SSDs with higher compression ratios than half-full B+Tree pages.
- **Strength — Tunable along the RUM triangle.** Pick Size-Tiered/FIFO compaction for time-series logs or Leveled compaction for space-constrained KV serving.
- **Weakness — Compaction write stalls ("L0 backpressure").** If ingestion outpaces background `L0 → L1` compaction threads, RocksDB deliberately throttles or stalls foreground client writes to prevent unbounded `L0` read amplification.

> **Warning**
>
> Tombstones cannot be discarded during minor `L0 → L1` compaction if an older value of the same key might still sit down in `L3` — discarding the tombstone early would **resurrect deleted customer data ("Zombie Rows")**! Tombstones are only garbage-collected once compaction reaches the bottommost level containing that key range; Cassandra also waits `gc_grace_seconds` (10 days by default) so that a replica that was down cannot bring the row back (this is why scanning across millions of recently deleted keys in Cassandra/RocksDB — a **tombstone scan storm** — can time out queries).

#### Which Compaction Strategy?

Three costs pull in different directions: **write amplification** (how often the same byte is rewritten), **read amplification** (how many files a read must check), and **space amplification** (extra disk space).

1. **Leveled:** few files per read and little extra space, but many rewrites. Good for reads, updates, and small disks. It is the default in RocksDB.
2. **Size-tiered:** few rewrites, but more files per read and up to `2×` disk space during a big merge. Good for heavy inserts.
3. **Time-window:** one bucket per hour or day. When all data in a bucket is older than its TTL, the whole file is deleted without any merging. Good for logs and metrics that expire. Do not update old rows.
4. **Unified (UCS, Cassandra 5):** one strategy with a setting that moves between leveled and tiered behaviour, and it can be changed later without a full rewrite.
5. **Watch these numbers:** pending compactions, L0 file count, and free disk space. RocksDB slows writes down at 20 L0 files and stops them at 36 (defaults).

### Questions

1. Preventing "Zombie Data" Resurrection During Multi-Level LSM Point Lookups

```text
Scenario: Key `'u1'` was written as `'old_v1'` in `L1`, then deleted (`'__DEL__'` tombstone in `L0`).
Key `'u2'` was updated to `'v3'` in `MemTable` (overriding `'v1'` in `L1`), and `'u3'` sits in `L1`.
Implement `lsm_get` and contrast with a buggy reader that skips tombstones instead of halting.
```

#### 1. Baseline: Ignoring Tombstones & Continuing to Older Levels **Resurrects Deleted `'old_v1'`!**

Treating a tombstone like "not found in this file, keep searching `L1`" leaks deleted user records back into production responses.

```python
TOMBSTONE = "__DEL__"


def lsm_get_buggy(key, memtable, sstables_newest_first):
    for layer in [memtable, *sstables_newest_first]:
        val = layer.get(key)
        # BUG: continuing past TOMBSTONE resurrects older L1 value!
        if val is not None and val != TOMBSTONE:
            return val
    return None


print(lsm_get_buggy("u1", {"u2": "v3"}, [{"u1": TOMBSTONE}, {"u1": "old_v1"}]))  # old_v1
```

```javascript
const TOMBSTONE = "__DEL__";

function lsmGetBuggy(key, memtable, sstablesNewestFirst) {
    for (const layer of [memtable, ...sstablesNewestFirst]) {
        const val = layer[key];
        if (val !== undefined && val !== TOMBSTONE) return val;
    }
    return null;
}

console.log(lsmGetBuggy("u1", { u2: "v3" }, [{ u1: TOMBSTONE }, { u1: "old_v1" }])); // old_v1
```

#### 2. Optimal: Short-Circuit Immediately on First Key Match (Live Value OR Tombstone) **Zero Zombie Leaks**

Newest layer wins unconditionally: encountering `TOMBSTONE` in `L0` terminates the lookup immediately and returns `None`.

```python
TOMBSTONE = "__DEL__"


def lsm_get(key, memtable, sstables_newest_first):
    for layer in [memtable, *sstables_newest_first]:
        if key in layer:
            return None if layer[key] == TOMBSTONE else layer[key]
    return None


mem = {"u2": "v3"}
l0 = {"u1": TOMBSTONE}
l1 = {"u1": "old_v1", "u2": "v1", "u3": "v1"}
print(lsm_get("u1", mem, [l0, l1]))  # None
print(lsm_get("u2", mem, [l0, l1]))  # v3
print(lsm_get("u3", mem, [l0, l1]))  # v1
```

```javascript
const TOMBSTONE = "__DEL__";

function lsmGet(key, memtable, sstablesNewestFirst) {
    for (const layer of [memtable, ...sstablesNewestFirst]) {
        if (Object.hasOwn(layer, key)) {
            return layer[key] === TOMBSTONE ? null : layer[key];
        }
    }
    return null;
}

const mem = { u2: "v3" };
const l0 = { u1: TOMBSTONE };
const l1 = { u1: "old_v1", u2: "v1", u3: "v1" };
console.log(lsmGet("u1", mem, [l0, l1]), lsmGet("u2", mem, [l0, l1]), lsmGet("u3", mem, [l0, l1]));
// null v3 v1
```

> **Interactive animation:** `q20-lsm-read-tombstone`

2. Building a 64-Bit `2-Hash` SSTable Bloom Filter to Eliminate Disk Misses

```text
Scenario: Insert SSTable keys `("k:10", "k:20", "k:30")` into a compact 64-bit Bloom filter bitmask
using two deterministic hash functions. Verify `might_contain("k:20")` is `True` and `might_contain("k:99")`
is `False` (saving an SSD block read!).
```

#### 1. Baseline: No Bloom Filter Guard **1 Disk Index Read Per SSTable on Every Absent Key**

Without an in-memory Bloom filter, `GET("k:99")` must binary-search every `L0` SSTable plus `L1..L6` on disk even when `"k:99"` was never written.

```python
def disk_reads_without_bloom(l0_files, deeper_levels):
    return l0_files + deeper_levels


print(disk_reads_without_bloom(4, 6))  # 10  (10 SSTable probes per missing key!)
```

```javascript
function diskReadsWithoutBloom(l0Files, deeperLevels) {
    return l0Files + deeperLevels;
}

console.log(diskReadsWithoutBloom(4, 6)); // 10
```

#### 2. Optimal: Per-SSTable Bitmask Bloom Filter **`O(1)` Bitwise Check Skips Disk I/O**

Setting `k` hash bit positions on SSTable flush lets readers reject absent keys in nanoseconds with zero false negatives.

```python
class SimpleBloom:
    def __init__(self, m_bits=64):
        self.m = m_bits
        self.bits = 0

    def _hashes(self, key: str):
        h1 = sum((i + 1) * ord(c) for i, c in enumerate(key)) % self.m
        h2 = sum((i + 7) * ord(c) * 31 for i, c in enumerate(key)) % self.m
        return h1, h2

    def add(self, key: str) -> None:
        for h in self._hashes(key):
            self.bits |= 1 << h

    def might_contain(self, key: str) -> bool:
        return all((self.bits >> h) & 1 for h in self._hashes(key))


bf = SimpleBloom(64)
for k in ("k:10", "k:20", "k:30"):
    bf.add(k)
print(bf.might_contain("k:20"), bf.might_contain("k:99"))  # True False
```

```javascript
class SimpleBloom {
    constructor(mBits = 64n) {
        this.m = mBits;
        this.bits = 0n;
    }
    hashes(key) {
        let h1 = 0n, h2 = 0n;
        for (let i = 0; i < key.length; i++) {
            const code = BigInt(key.charCodeAt(i));
            h1 = (h1 + BigInt(i + 1) * code) % this.m;
            h2 = (h2 + BigInt(i + 7) * code * 31n) % this.m;
        }
        return [h1, h2];
    }
    add(key) {
        for (const h of this.hashes(key)) this.bits |= 1n << h;
    }
    mightContain(key) {
        return this.hashes(key).every((h) => ((this.bits >> h) & 1n) === 1n);
    }
}

const bf = new SimpleBloom(64n);
for (const k of ["k:10", "k:20", "k:30"]) bf.add(k);
console.log(bf.mightContain("k:20"), bf.mightContain("k:99")); // true false
```

3. Sizing Disk Headroom: Size-Tiered (`2.0x`) vs Leveled Compaction (`1.1x`)

```text
Scenario: A node stores `500 GB` of live SSTable data on a `750 GB` NVMe volume.
Determine whether major compaction fits on disk under Size-Tiered Compaction (`STCS`) vs Leveled Compaction (`LCS`).
```

#### 1. Baseline: Size-Tiered Compaction on 67%-Full Disk **Requires `1000.0 GB` -> `ENOSPC` Outage!**

`STCS` keeps all input SSTables alive until the brand-new merged `500 GB` SSTable finishes writing (`2×` peak footprint).

```python
def compaction_peak_gb(data_gb, strategy):
    return round(data_gb * (2.0 if strategy == "size-tiered" else 1.1), 1)


print(compaction_peak_gb(500, "size-tiered"))  # 1000.0  (> 750 GB disk -> disk full crash!)
```

```javascript
function compactionPeakGb(dataGb, strategy) {
    return Number((dataGb * (strategy === "size-tiered" ? 2.0 : 1.1)).toFixed(1));
}

console.log(compactionPeakGb(500, "size-tiered")); // 1000
```

#### 2. Optimal: Leveled Compaction Incremental `64 MB` File Merging **Peak `550.0 GB` Fits Easily**

`LCS` compacts small `~64 MB` SSTable slices incrementally and unlinks obsolete inputs as soon as each output file syncs (`~1.1×` peak disk usage).

```python
def compaction_peak_gb(data_gb, strategy):
    return round(data_gb * (2.0 if strategy == "size-tiered" else 1.1), 1)


print(compaction_peak_gb(500, "leveled"))  # 550.0  (<= 750 GB disk -> 200 GB safe headroom!)
```

```javascript
function compactionPeakGb(dataGb, strategy) {
    return Number((dataGb * (strategy === "size-tiered" ? 2.0 : 1.1)).toFixed(1));
}

console.log(compactionPeakGb(500, "leveled")); // 550
```

---

<a id="21-specialized-indexes-hash-gin-gist-and-brin"></a>

## 21. Specialized Indexes: Hash, GIN, GiST & BRIN

### Theory

- **Hash Index** `O(1) 32-Bit Bucket Equality Only` <!-- good -->
- **`GIN` (Inverted Index)** `Token / JSONB / Array Containment` <!-- great -->
- **`GiST` (Bounding Tree)** `2D Spatial / Range Overlap (&&)` <!-- great -->
- **`BRIN` (Block Range)** `32 KB vs 214 MB B+Tree (10M Rows)` <!-- great -->

A B+Tree requires a **single total scalar sort order** (`a < b`). The moment a column holds **many tokens inside one row** (`JSONB`, arrays, full-text documents), **2D/interval regions** (PostGIS coordinates, calendar `[start, end)` bookings), or **append-only petabyte time logs**, specialized index access methods outperform B+Trees by orders of magnitude.

1. **Hash Indexes (`USING HASH`):** Stores only a `32-bit` hash code + `TID` bucketed across overflow pages (`O(1)` equality `=` only; cannot serve `<`, `>`, or `ORDER BY`). Useful when indexing `300-byte` raw URLs where a B+Tree leaf would fit only ~20 keys per `8 KB` page while a Hash index stores a small fixed-size entry whatever the key length (measured on 200,000 URLs of ~275 bytes: about `22` entries per page and `69 MB` for the B+Tree, `243` per page and `6.4 MB` for the Hash index)!
2. **`GIN` (Generalized Inverted Index — Full-Text, `JSONB @>`, Arrays, Trigrams):**
   1. Splits each composite document/array into atomic **keys/tokens** and maps every distinct token in an entry B+Tree to a **sorted compressed Posting List (or Posting B+Tree) of `TID`s**.
   2. Answering `WHERE doc @> '{"role":"admin","mfa":true}'` or `MATCH 'wal AND recovery'` simply fetches the two sorted posting lists and runs a linear two-pointer / bitmap intersection!
   3. Because inserting 1 document containing 80 words would otherwise touch 80 separate GIN posting lists synchronously, PostgreSQL buffers new entries in an append-only **`fastupdate` pending list** and merges them into posting trees in background batches.
3. **`GiST` (Generalized Search Tree — Spatial R-Trees & Exclusion Constraints):** Balanced tree where internal nodes hold **lossy bounding predicates** (e.g. 2D Minimum Bounding Rectangles or time-interval unions). Powers PostGIS `ST_Intersects` and PostgreSQL **`EXCLUDE USING GIST (room_id WITH =, during WITH &&)`** — enforcing at the engine level that no two reservations on the same room can ever overlap in time!
4. **`BRIN` (Block Range Index — Correlated Append-Only Logs):** Stores **only `(min_value, max_value)` per `128` contiguous heap pages (`1 MB` range)** — zero per-row entries! If heap rows arrive in chronological order, `WHERE created_at BETWEEN '14:00' AND '14:05'` skips `99.9%` of the `1 MB` ranges. Measured on PostgreSQL 19 with 10 million log rows (`498 MB` table): the B+Tree takes `214 MB`, the BRIN index **`32 KB`**!

```text
Example 1: `GIN` Inverted Posting Lists vs `BRIN` Block-Range Summaries

GIN Inverted Index (`doc 2: "wal redo recovery"`, `doc 7: "wal checkpoint"`, `doc 29: "wal undo recovery"`):
  token "recovery" ──► Posting List: [2, 14, 29]
  token "wal"      ──► Posting List: [2,  7, 29, 88]
  Intersect("recovery" AND "wal") ──► [2, 29] in microseconds!

BRIN Summary Over 400 Append-Ordered Pages (100 pages per range):
  Pages   0..99 : min=00:00, max=05:59  ──► Skip! (max < 14:00)
  Pages 100..199: min=06:00, max=11:59  ──► Skip! (max < 14:00)
  Pages 200..299: min=12:00, max=17:59  ──► SCAN ONLY THESE 100 PAGES! (overlaps 14:00..14:05)
  Pages 300..399: min=18:00, max=23:59  ──► Skip! (min > 14:05)
```

> **Analogy** 📑
>
> **Picture it — a textbook's back-of-book index (`GIN`) vs spine volume years (`BRIN`)**
>
> A **B+Tree** sorts books by title on a shelf. **`GIN`** is the **back-of-book subject index** listing every page number where `"ARIES"` appears (`14, 89, 312`) so you can cross-reference two topics instantly. **`BRIN`** is the small gold label on each bound newspaper binder reading `"Jan 1 – Jan 7"` — tiny to print, useless if someone shuffled pages from every month into every binder, effortless when newspapers were filed in date order.

> **Interactive animation:** `t21-gin-and-brin-indexes`

```sql
-- Built-in SQLite FTS5 Generalized Inverted Index for tokenized full-text search
CREATE VIRTUAL TABLE docs_fts USING fts5(title, body);

INSERT INTO docs_fts(rowid, title, body) VALUES
    (1, 'Firewall Guide', 'Configure corporate firewall recovery rules'),
    (2, 'ARIES Internals', 'Write-ahead wal log redo and undo recovery');

-- Tokenized inverted posting-list intersection (`'wal'` never false-matches `'firewall'`!)
SELECT rowid, title FROM docs_fts WHERE docs_fts MATCH 'wal AND recovery';
-- 2|ARIES Internals
```

- **Strength — Substring `LIKE '%foo%'` becomes indexable via `GIN` trigrams.** Splitting `'database'` into 3-char trigrams `{'  d',' da','dat','ata','tab','aba','bas','ase','se '}` lets `GIN` intersect posting lists for arbitrary mid-string regex/LIKE filters!
- **Strength — `BRIN` eliminates multi-gigabyte B+Tree write tax on append logs.** Near-zero insert overhead on audit/IoT tables.
- **Weakness — `BRIN` degrades to a full table scan if physical correlation breaks.** Heavy random updates/deletes scatter new timestamps into old free-space pages, widening `[min, max]` across every block range until `BRIN` prunes nothing.

> **Warning**
>
> If PostgreSQL `GIN` `fastupdate` pending list grows to several megabytes under bursty writes, the unlucky foreground `INSERT` that triggers pending-list flush experiences a sudden **200–500 ms latency spike**! Move pending-list cleanup to aggressive `autovacuum` or set `fastupdate = off` on latency-sensitive OLTP tables.

#### Temporal Constraints: "No Overlap" as a Primary Key (PostgreSQL 18+)

1. An exclusion constraint already prevents overlapping bookings. PostgreSQL 18 adds the shorter, standard syntax **`WITHOUT OVERLAPS`** inside `PRIMARY KEY` and `UNIQUE`.
2. It works on a **range** column, which must be the last column of the key. `[14:00, 15:00)` includes the start but not the end, so the next meeting can begin at 15:00.
3. A foreign key can use `PERIOD`: "the room must exist during the whole booking".
4. The index behind it is GiST. For a normal column such as `room_id`, install the `btree_gist` extension first.

Question 3 compares it with a check in the application.

### Questions

1. Intersecting Sorted `GIN` Posting Lists in Linear Two-Pointer Time

```text
Scenario: Token `'wal'` maps to sorted TID posting list `[2, 7, 14, 29, 42]` and token `'recovery'` maps
to `[7, 19, 29, 88]`. Intersect both lists to answer `WHERE doc CONTAINS ('wal' AND 'recovery')`.
```

#### 1. Baseline: Full Collection Document Substring Scan **`O(N)` Bytes Read Across All Documents**

Scanning raw document strings touches every heap page in the table regardless of how rare `'recovery'` is.

```python
def full_scan_match(docs, t1, t2):
    return [doc_id for doc_id, words in docs if t1 in words and t2 in words]


sample = [(2, {"wal"}), (7, {"wal", "recovery"}), (19, {"recovery"}), (29, {"wal", "recovery"})]
print(full_scan_match(sample, "wal", "recovery"))  # [7, 29]
```

```javascript
function fullScanMatch(docs, t1, t2) {
    return docs.filter(([, words]) => words.includes(t1) && words.includes(t2)).map(([id]) => id);
}

const sample = [[2, ["wal"]], [7, ["wal", "recovery"]], [19, ["recovery"]], [29, ["wal", "recovery"]]];
console.log(fullScanMatch(sample, "wal", "recovery")); // [ 7, 29 ]
```

#### 2. Optimal: Sorted Posting-List Two-Pointer Merge **`O(|A| + |B|)` Integer Comparisons Only**

Because GIN stores TIDs in strictly ascending `(page_id, slot_id)` order, advancing two pointers (or galloping binary search when `|A| << |B|`) intersects matches without touching non-matching documents!

```python
# Approach: Two-pointer sorted posting-list intersection (GIN multi-key AND evaluation)
def intersect_postings(list_a, list_b):
    i, j = 0, 0
    out = []
    while i < len(list_a) and j < len(list_b):
        if list_a[i] == list_b[j]:
            out.append(list_a[i])
            i += 1
            j += 1
        elif list_a[i] < list_b[j]:
            i += 1
        else:
            j += 1
    return out


print(intersect_postings([2, 7, 14, 29, 42], [7, 19, 29, 88]))  # [7, 29]
```

```javascript
function intersectPostings(listA, listB) {
    let i = 0, j = 0;
    const out = [];
    while (i < listA.length && j < listB.length) {
        if (listA[i] === listB[j]) {
            out.push(listA[i]);
            i++;
            j++;
        } else if (listA[i] < listB[j]) {
            i++;
        } else {
            j++;
        }
    }
    return out;
}

console.log(intersectPostings([2, 7, 14, 29, 42], [7, 19, 29, 88])); // [ 7, 29 ]
```

> **Interactive animation:** `q21-gin-posting-intersection`

2. Evaluating `BRIN` Block-Range Pruning on Correlated vs Shuffled Physical Pages

```text
Scenario: A 4-range table summarizes `(min_ts, max_ts)` per block range. Query window is `[220, 260]`.
  - Append-ordered table ranges: `[(1, 100), (101, 200), (201, 300), (301, 400)]`.
  - Randomly shuffled table ranges: `[(3, 398), (1, 395), (7, 400), (2, 399)]`.
Compute how many block ranges must be scanned in each physical layout.
```

#### 1. Baseline: `BRIN` Built Over Randomly Shuffled Physical Heap **Scans 4 / 4 Ranges (`0%` Pruned!)**

Every block range contains both tiny and huge timestamps, so every `[b_min, b_max]` overlaps `[220, 260]`.

```python
def brin_ranges_scanned(ranges, q_min, q_max):
    return sum(1 for b_min, b_max in ranges if not (b_max < q_min or b_min > q_max))


shuffled = [(3, 398), (1, 395), (7, 400), (2, 399)]
print(brin_ranges_scanned(shuffled, 220, 260))  # 4
```

```javascript
function brinRangesScanned(ranges, qMin, qMax) {
    return ranges.filter(([bMin, bMax]) => !(bMax < qMin || bMin > qMax)).length;
}

console.log(brinRangesScanned([[3, 398], [1, 395], [7, 400], [2, 399]], 220, 260)); // 4
```

#### 2. Optimal: `BRIN` Over Monotonically Correlated Append Heap **Scans 1 / 4 Ranges (`75%` Pruned!)**

Disjoint `[min, max]` envelopes eliminate 3 out of 4 ranges before reading a single data page.

```python
def brin_ranges_scanned(ranges, q_min, q_max):
    return sum(1 for b_min, b_max in ranges if not (b_max < q_min or b_min > q_max))


correlated = [(1, 100), (101, 200), (201, 300), (301, 400)]
print(brin_ranges_scanned(correlated, 220, 260))  # 1
```

```javascript
function brinRangesScanned(ranges, qMin, qMax) {
    return ranges.filter(([bMin, bMax]) => !(bMax < qMin || bMin > qMax)).length;
}

console.log(brinRangesScanned([[1, 100], [101, 200], [201, 300], [301, 400]], 220, 260)); // 1
```

3. Two People Book the Same Room at Overlapping Times

```text
Scenario: Room 7 is booked from 14:00 to 15:00. Two requests for 14:30-15:30 arrive together.
The application runs SELECT ... to look for overlaps and then INSERT. Sometimes both succeed.
A normal UNIQUE constraint cannot help, because the two time ranges are not equal, only overlapping.
```

#### 1. Baseline: Overlap Check in the Application **Both Requests Find the Room Free**

The check itself is right: two half-open ranges overlap when `startA < endB AND startB < endA`. But nothing stops another transaction from inserting between the check and the insert. `REPEATABLE READ` does not help either (write skew, topic 32).

```javascript
const bookings = [{ room: 7, start: 14.0, end: 15.0 }];
const overlaps = (a, b) => a.room === b.room && a.start < b.end && b.start < a.end;
const isFree = (wish) => !bookings.some((b) => overlaps(b, wish));

console.log(isFree({ room: 7, start: 14.5, end: 15.5 })); // false
console.log(isFree({ room: 7, start: 15.0, end: 16.0 })); // true   <-- touching ranges do not overlap

// The race: both requests check first, then both insert
const wish = { room: 7, start: 16.0, end: 17.0 };
const okA = isFree(wish), okB = isFree(wish);
if (okA) bookings.push({ ...wish, guest: "bob" });
if (okB) bookings.push({ ...wish, guest: "cat" });
console.log(bookings.filter((b) => b.start === 16).length); // 2   <-- double booking
```

#### 2. Optimal: `WITHOUT OVERLAPS` in the Primary Key **The Index Rejects the Second One**

The database checks the GiST index and the insert in one step. Before version 18, write the same rule as `EXCLUDE USING gist (room_id WITH =, during WITH &&)`.

```sql
-- PostgreSQL 18+
CREATE EXTENSION btree_gist;
CREATE TABLE bookings (
    room_id int,
    during  tstzrange,
    guest   text,
    PRIMARY KEY (room_id, during WITHOUT OVERLAPS)
);
INSERT INTO bookings VALUES (7, '[2026-05-01 14:00+00, 2026-05-01 15:00+00)', 'ada');
INSERT INTO bookings VALUES (7, '[2026-05-01 15:00+00, 2026-05-01 16:00+00)', 'bob');   -- starts when ada ends: fine
INSERT INTO bookings VALUES (7, '[2026-05-01 14:30+00, 2026-05-01 15:30+00)', 'cat');
-- ERROR:  conflicting key value violates exclusion constraint "bookings_pkey"
-- The application catches SQLSTATE 23P01 and answers "this time is no longer free".
```

---

<a id="22-columnar-storage-encodings-and-zone-maps"></a>

## 22. Columnar Storage, Encodings & Zone Maps

### Theory

- **Layout Model (`PAX` / Parquet)** `128K–1M Row Groups -> Column Chunks` <!-- great -->
- **Dictionary + `RLE`** `Query Directly on Compressed Runs!` <!-- great -->
- **`FOR` Bit-Packing** `4 Bits vs 64 Bits (16x Smaller)` <!-- great -->
- **Late Materialization** `Reconstruct Tuples Only After Filter` <!-- great -->

Row stores (**NSM — N-ary Storage Model**) store all attributes of Tuple 1 contiguously followed by Tuple 2. Columnar engines and open lakehouse formats (**DuckDB, ClickHouse, Snowflake, Apache Parquet, Apache ORC**) use a hybrid **PAX (Partition Attributes Across)** layout: horizontal **Row Groups** of `128,000–1,000,000` rows divided vertically into pure single-type **Column Chunks**.

1. **Why Homogeneous Columns Compress 5×–20× Better Than Rows:** Row pages alternate `int64`, `utf8`, `timestamp`, `float64`, destroying byte-level repetition. Putting `1,000,000` values of `country_code` or `event_ts` side by side lets the engine use **domain-aware lightweight codecs** that execute predicates **without decompressing**:
   1. **Dictionary Encoding:** Maps low-cardinality strings (`'DE' → 0, 'US' → 1, 'IN' → 2`) to compact integer codes. `WHERE country = 'US'` resolves `'US' → 1` in the chunk header once, turning string comparisons into single-cycle SIMD integer comparisons!
   2. **Run-Length Encoding (`RLE`):** When a table is sorted by `(country, date)`, `1,200` consecutive `'US'` codes collapse into a single pair **`(code=1, length=1200)`**. Aggregating `COUNT(*)` adds `1200` in **one CPU instruction**!
   3. **Delta + Frame-of-Reference (`FOR`) Bit-Packing:** Subtracting block minimum `base = 1000` from values in `[1000..1014]` yields offsets `[0..14]`, which pack tightly into **`4 bits` per row** instead of `64 bits` (`16×` bandwidth savings).
2. **Zone Maps (Min/Max/Null Row-Group Pruning):** Every Parquet Row Group and Column Page header stores `(min, max, null_count)` (plus optional Bloom filters). If Row Group #7 has `event_date` `[2025-01-01 .. 2025-01-31]`, a query for `2026-04` skips the entire `128 MB` Row Group from footer metadata alone!
3. **Late Materialization:** Instead of stitching all projected columns back into wide row structs at scan start, a columnar executor passes tight **selection vectors (bitmasks / row-index arrays)** from filter column A (`0.5%` match) to column B, fetching `user_name` strings **only for the surviving `0.5%` row offsets**!

> **Diagram:** `row-vs-column` — `SUM(cents)` reads one column, not four. Row store: the page holds `id, user, region, cents` for each row, so all 16 cells are read. Column store: only the `cents` chunk with 4 cells is read.

```text
Example 1: Parquet File Structure + Direct Execution on Dictionary-RLE Column

Parquet File:
  ├── Row Group 0 (1,000,000 rows)
  │     ├── Column Chunk: `country`  [Dict: {0:'DE',1:'US',2:'IN'} | RLE: (0,400),(1,1200),(2,300),(1,800)]
  │     └── Column Chunk: `cents`    [FOR Base=500, BitWidth=10, Bit-Packed Payload...]
  └── Footer Metadata: Schema + Per-Chunk Zone Maps (min/max/nulls) & Byte Offsets (Read FIRST via 1 tail seek!)
```

> **Analogy** 📦
>
> **Picture it — mixed gift baskets vs factory Egg/Milk/Apple crates**
>
> A **row store** packs one egg, one milk carton, and one apple into a million separate gift baskets — counting sour apples means unwrapping every single basket. A **columnar store** puts all apples in one crate sorted by variety with a label `"Granny Smith × 1,200"` (**Dictionary + RLE**) so you tally thousands in a single glance without ever opening the milk crate.

> **Interactive animation:** `t22-columnar-dictionary-rle`

```python
# Execute `SELECT COUNT(*) WHERE country = 'US'` directly over Dictionary + RLE runs (zero decompression!)
def rle_count_matching(dictionary, rle_runs, target_str):
    code = dictionary.get(target_str)
    if code is None:
        return 0
    return sum(run_len for run_code, run_len in rle_runs if run_code == code)


runs = [(0, 400), (1, 1200), (2, 300), (1, 800)]  # 2,700 logical rows compressed into 4 tuples!
print(rle_count_matching({"DE": 0, "US": 1, "IN": 2}, runs, "US"))  # 2000
```

- **Strength — CPU memory-bandwidth amplification.** Bit-packed `4-bit` columns fit `16×` more values per `64-byte` CPU cache line and AVX2/NEON SIMD register.
- **Strength — Sort-order synergy.** Sorting a columnar table/Parquet write by `(tenant_id, event_date)` simultaneously maximizes `RLE` run lengths **and** tightens Zone Map `[min, max]` pruning!
- **Weakness — Terrible for high-frequency single-row OLTP `UPDATE`s.** Mutating 1 row inside an RLE/bit-packed `1M`-row Parquet group requires writing a delete vector (`deletion bitmap`) + delta file and compacting asynchronously later.

> **Warning**
>
> Never write `SELECT *` against BigQuery, Snowflake, Athena, or Parquet lakehouses! Cloud warehouses bill and scale I/O strictly by **columns projected × non-pruned Row Groups**; `SELECT *` forces materializing all 150 columns and forfeits 95%+ of columnar savings.

### Questions

1. Direct Predicate Evaluation Over Dictionary + `RLE` Compressed Runs

```text
Scenario: A `2,700`-row column chunk encodes `country` with dictionary `{'DE': 0, 'US': 1, 'IN': 2}`
and 4 RLE runs `[(0, 400), (1, 1200), (2, 300), (1, 800)]`.
Compare decompressing all `2,700` strings first vs summing matching `RLE` runs directly.
```

#### 1. Baseline: Eager Decompression to `2,700` Heap Strings **2,700 String Allocations & Checks**

Inflating RLE runs back into strings wastes RAM bandwidth and CPU cycles on 675× more elements than necessary.

```python
def eager_decompress_count(inv_dict, rle_runs, target_str):
    expanded = []
    for code, length in rle_runs:
        expanded.extend([inv_dict[code]] * length)
    return sum(1 for s in expanded if s == target_str), len(expanded)


print(eager_decompress_count({0: "DE", 1: "US", 2: "IN"}, [(0, 400), (1, 1200), (2, 300), (1, 800)], "US"))
# (2000, 2700)
```

```javascript
function eagerDecompressCount(invDict, rleRuns, targetStr) {
    const expanded = [];
    for (const [code, len] of rleRuns) {
        for (let i = 0; i < len; i++) expanded.push(invDict[code]);
    }
    return [expanded.filter((s) => s === targetStr).length, expanded.length];
}

console.log(eagerDecompressCount({ 0: "DE", 1: "US", 2: "IN" }, [[0, 400], [1, 1200], [2, 300], [1, 800]], "US"));
// [ 2000, 2700 ]
```

#### 2. Optimal: Dictionary Code Lookup + `O(R)` Direct RLE Run Summation **4 Run Checks Total!**

Map `'US' → 1` once (`O(1)` — if absent from dictionary, return `0` in `O(1)` without reading the RLE stream at all!) and sum lengths of runs where `code == 1`.

```python
def rle_direct_count(dictionary, rle_runs, target_str):
    if target_str not in dictionary:
        return 0, 0
    code = dictionary[target_str]
    total = sum(length for c, length in rle_runs if c == code)
    return total, len(rle_runs)


print(rle_direct_count({"DE": 0, "US": 1, "IN": 2}, [(0, 400), (1, 1200), (2, 300), (1, 800)], "US"))
# (2000, 4)
```

```javascript
function rleDirectCount(dictionary, rleRuns, targetStr) {
    if (!Object.hasOwn(dictionary, targetStr)) return [0, 0];
    const code = dictionary[targetStr];
    const total = rleRuns.reduce((acc, [c, len]) => (c === code ? acc + len : acc), 0);
    return [total, rleRuns.length];
}

console.log(rleDirectCount({ DE: 0, US: 1, IN: 2 }, [[0, 400], [1, 1200], [2, 300], [1, 800]], "US"));
// [ 2000, 4 ]
```

> **Interactive animation:** `q22-rle-direct-query`

2. Frame-of-Reference (`FOR`) Bit-Packing Size Calculator

```text
Scenario: A column block holds `1,000` `int64` sensor readings spanning `[1000..1014]` (`max - min = 14`,
fitting in `4 bits` per value + `8-byte` base + `1-byte` bit-width header).
Compare packed byte size against raw `int64` storage (`8,000 bytes`).
```

#### 1. Baseline: Unencoded `64-Bit` Integer Array **`8,000` Bytes (`60 Bits` Leading Zeroes Per Value)**

Storing narrow numbers in wide `8-byte` integers wastes `93.75%` of cache and disk capacity.

```python
vals = [1000 + (i % 15) for i in range(1000)]
print(len(vals) * 8)  # 8000
```

```javascript
const vals = Array.from({ length: 1000 }, (_, i) => 1000 + (i % 15));
console.log(vals.length * 8); // 8000
```

#### 2. Optimal: Frame-of-Reference Base Subtraction + `4-Bit` Packing **`509` Bytes (`15.7x` Smaller!)**

Store `(base=1000, bit_width=4)` once in `9` header bytes, followed by `1000 × 4 / 8 = 500` bit-packed bytes.

```python
def for_packed_bytes(values):
    base = min(values)
    span = max(values) - base
    bits_per_val = max(1, span.bit_length())
    payload_bytes = (len(values) * bits_per_val + 7) // 8
    return 8 + 1 + payload_bytes, len(values) * 8


vals = [1000 + (i % 15) for i in range(1000)]
print(for_packed_bytes(vals))  # (509, 8000)
```

```javascript
function forPackedBytes(values) {
    const base = Math.min(...values);
    const span = Math.max(...values) - base;
    const bitsPerVal = Math.max(1, 32 - Math.clz32(span));
    const payloadBytes = Math.ceil((values.length * bitsPerVal) / 8);
    return [8 + 1 + payloadBytes, values.length * 8];
}

const vals = Array.from({ length: 1000 }, (_, i) => 1000 + (i % 15));
console.log(forPackedBytes(vals)); // [ 509, 8000 ]
```

---

<a id="23-vector-indexes-hnsw-ivf-and-hybrid-filtering"></a>

## 23. Vector Indexes: HNSW, IVF & Hybrid Filtering

### Theory

- **Exact `k-NN` Scan** `O(N * D) — 100% Recall, Slow` <!-- ok -->
- **`HNSW` Graph Search** `O(log N) Hops — >98% Recall, High RAM` <!-- great -->
- **`IVF-PQ` Quantized** `32x–64x Less RAM, Slight Recall Drop` <!-- good -->
- **Naive Post-Filter `WHERE`** `Can Return 0 Rows on Selective Tenant!` <!-- bad -->

AI retrieval pipelines (`RAG`, semantic search, recommendations) query high-dimensional embedding vectors (`D = 768..3072` floats) by geometric proximity (`Cosine`, `Dot Product`, or `L2`). Because space volume grows exponentially with `D` (**Curse of Dimensionality**), spatial R-Trees degrade to scanning 100% of leaves — requiring **Approximate Nearest Neighbor (`ANN`)** indexes that trade `1–2%` recall for `100×–1,000×` lower latency.

1. **`HNSW` (Hierarchical Navigable Small World — `pgvector` `USING hnsw`, Qdrant, Weaviate):**
   1. Combines a **multi-layer SkipList** with **Navigable Small-World proximity graphs**.
   2. Layer `L_top` contains exponentially few nodes connected by long-range "interstate highway" edges; greedy search zooms toward the query neighborhood in `O(log N)` hops, dropping down layer by layer until Layer `0` (containing all `N` vectors, up to `2*M` edges/node) performs a bounded priority-queue beam search of width **`ef_search`**.
   3. **Tuning Knobs:** Higher `M` (`16–32`) and `ef_construction` (`64–200`) improve graph quality at build/RAM cost; higher query-time `ef_search` (`40–200`) smoothly trades query milliseconds for higher recall without rebuilding the index!
2. **`IVF` + Product Quantization (`IVF-PQ` — Faiss, Milvus, Billion-Scale Tiers):**
   1. **Inverted File (`IVF`):** Partitions vector space into `K` Voronoi clusters via k-means (`K ≈ sqrt(N)`). Queries inspect only the `nprobe` closest centroids (`1%–5%` of clusters).
   2. **Product Quantization (`PQ`) & Scalar Quantization (`halfvec` / `int8` / Binary):** A `1536-dim float32` vector costs **`6,144 bytes`** (`10M` vectors = `57.2 GiB` RAM!). `float16` (`halfvec`) halves RAM immediately with negligible recall loss; **`PQ`** splits `1536` dims into `96` sub-vectors of `16` dims and replaces each sub-vector with a `1-byte` (`256`-centroid) codebook ID — shrinking `6,144 bytes` to **`96 bytes` (`64×` compression)**!
3. **The Hybrid SQL + Vector Filtering Problem (`WHERE tenant_id = 42 ORDER BY embedding <=> $1 LIMIT 10`):**
   1. **Naive Post-Filtering (Broken):** Fetching the global top-`10` HNSW neighbors first and applying `WHERE tenant_id = 42` afterwards returns **`0` rows** whenever Tenant 42 owns `0.1%` of the corpus!
   2. **Pre-Filtering (Great for Selective Filters):** If a B+Tree index on `tenant_id = 42` returns `<= 2,000` candidate rows, exact SIMD distance calculation over those `2,000` vectors finishes in `< 2 ms` with **100% exact recall**!
   3. **Iterative / Filter-Aware HNSW (`pgvector` `hnsw.iterative_scan`, Qdrant Filterable HNSW):** Keeps expanding the HNSW beam search (or traverses tenant-bridging graph edges) until `K` predicate-matching neighbors are collected!

```text
Example 1: HNSW Multi-Layer Descent + Why Naive Post-Filter Drops Small Tenants

  Layer 2 (Sparse Highway):   [Entry] ──────────────────────► [Near Region]
                                                                    │
  Layer 1 (Regional Roads):                    [Hop] ◄──────────────┘
                                                 │
  Layer 0 (All Vectors, ef_search beam):   [Top-1: Tenant 1] [Top-2: Tenant 1] ... [Rank 4: Tenant 42!]

  Naive Global Top-2 + Post-Filter(tenant=42) ==> [] (EMPTY! Rank 4 was cut off before WHERE ran!)
  Filter-Aware / Pre-Filter(tenant=42) Top-2  ==> [Doc 4, Doc 5] (100% Tenant-Scoped Recall!)
```

> **Analogy** ✈️
>
> **Picture it — international flights (`Layer 2`), regional trains (`Layer 1`), and walking (`Layer 0`)**
>
> Finding the closest coffee shop to a street corner in Tokyo without an index means measuring distance to every café on Earth. **`HNSW`** flies intercontinental to Tokyo (`Layer 2`), rides a metro line to Shibuya (`Layer 1`), and walks two blocks checking storefronts (`Layer 0` beam `ef_search`).

> **Interactive animation:** `t23-hnsw-and-hybrid-filter`

```python
# Compare RAM required for 10M 1536-dim embeddings across fp32, fp16 (halfvec), and 96-subspace PQ
def vector_ram_gib(num_vecs, dim, mode):
    bytes_per_vec = dim * 4 if mode == "fp32" else (dim * 2 if mode == "fp16" else 96)
    return round((num_vecs * bytes_per_vec) / (1024 ** 3), 2)


print(vector_ram_gib(10_000_000, 1536, "fp32"))  # 57.22
print(vector_ram_gib(10_000_000, 1536, "fp16"))  # 28.61
print(vector_ram_gib(10_000_000, 1536, "pq96"))  # 0.89
```

- **Strength — Incremental transactional updates with `pgvector` HNSW.** Embeddings live inside ACID transactions alongside relational rows — zero out-of-sync external vector store drift when rows are deleted or permission-updated!
- **Strength — Quantize-then-rerank (`Matryoshka` / Binary / `PQ` + `fp16` rescore).** Fetch top-`100` candidates in RAM using `1-bit` binary or `PQ` codes, then rescore exact `fp16` vectors from SSD for those `100` IDs to recover `~99%` recall at `1/32` the RAM cost!
- **Weakness — HNSW graph build cost & RAM hunger.** HNSW performs best when the graph + quantized vectors fit inside RAM; exceeding RAM causes severe random-read degradation during beam traversal.

> **Warning**
>
> In PostgreSQL `pgvector` before 1.0, an HNSW index scan reads only `ef_search = 40` candidates and filters afterwards, so a selective `WHERE` can return fewer than `LIMIT K` rows even when many matching rows exist! On 0.8.x, set **`hnsw.iterative_scan = 'strict_order'`** (or the faster `'relaxed_order'`). pgvector 1.0 (December 2026) turns `strict_order` on by default. For multi-tenant SaaS workloads with a few very large tenants, also consider partitioning by `tenant_id`.

#### `pgvector` in Daily Work

1. **Dimension limits for an HNSW index:** `vector` up to `2,000` dimensions, `halfvec` (16-bit floats) up to `4,000`. For a 3,072-dimension model, index `(embedding::halfvec(3072))`, or ask the model for shorter vectors.
2. **Use the operator that matches the index.** `<=>` is cosine distance (`vector_cosine_ops`), `<->` is L2, and `<#>` is negative inner product. With another operator, the index is not used.
3. **The query needs `ORDER BY distance LIMIT k`.** The index cannot help `WHERE distance < 0.3` alone.
4. **Load the data first, then build the index,** with a large `maintenance_work_mem`. If the graph does not fit in that memory, the build becomes much slower.
5. **Measure recall.** Run 100 real queries with the index and again as an exact scan (`SET LOCAL enable_indexscan = off`), and compare the ids. Then raise `hnsw.ef_search` until the recall is good enough.

The filter problem from Example 1, measured with pgvector 1.0 on 20,000 random vectors. Tenant 42 owns 40 of them, and the query asks for its 5 nearest:

```sql
SELECT id FROM docs WHERE tenant_id = 42 ORDER BY embedding <-> '[0.5,0.5,0.5]' LIMIT 5;

-- SET hnsw.iterative_scan = 'off';          (the default before pgvector 1.0)
--   returned 0 rows     Rows Removed by Filter: 40       <-- looked at ef_search = 40 candidates, then gave up
-- SET hnsw.iterative_scan = 'strict_order';  (the default since pgvector 1.0)
--   returned 5 rows     Rows Removed by Filter: 2244     <-- kept searching until 5 rows passed the filter
```

With 40 matching rows, a normal B-Tree index on `tenant_id` plus an exact sort would be faster still. Iterative scans help when the filter keeps a few percent of the rows.

### Questions

1. Fixing Missing Multi-Tenant Results in Hybrid Vector + Metadata Search

```text
Scenario: Corpus has 5 documents: Docs `1, 2, 3` belong to large `tenant = 1` (`score >= 0.95`),
while Docs `4, 5` belong to `tenant = 42` (`score 0.91, 0.85`). Query top `k = 2` for `tenant = 42`.
Compare naive global Top-`K` post-filtering against tenant-scoped pre-filtering / iterative filtering.
```

#### 1. Baseline: Global Top-`K` ANN Followed by `tenant == 42` Post-Filter **Returns `[]` (0 Results!)**

Global `k = 2` returns `[Doc 1, Doc 2]` (both `tenant = 1`); post-filtering discards both and falsely tells Tenant 42 they have zero matching documents!

```python
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def post_filter_topk(docs, qvec, tenant_id, k=2):
    global_topk = sorted(docs, key=lambda d: dot(d["vec"], qvec), reverse=True)[:k]
    return [d["id"] for d in global_topk if d["tenant"] == tenant_id]


docs = [
    {"id": 1, "tenant": 1, "vec": [0.99, 0.01]},
    {"id": 2, "tenant": 1, "vec": [0.98, 0.02]},
    {"id": 3, "tenant": 1, "vec": [0.95, 0.05]},
    {"id": 4, "tenant": 42, "vec": [0.91, 0.09]},
    {"id": 5, "tenant": 42, "vec": [0.85, 0.15]},
]
print(post_filter_topk(docs, [1.0, 0.0], 42, 2))  # []
```

```javascript
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

function postFilterTopk(docs, qvec, tenantId, k = 2) {
    const globalTopk = [...docs].sort((a, b) => dot(b.vec, qvec) - dot(a.vec, qvec)).slice(0, k);
    return globalTopk.filter((d) => d.tenant === tenantId).map((d) => d.id);
}

const docs = [
    { id: 1, tenant: 1, vec: [0.99, 0.01] },
    { id: 2, tenant: 1, vec: [0.98, 0.02] },
    { id: 3, tenant: 1, vec: [0.95, 0.05] },
    { id: 4, tenant: 42, vec: [0.91, 0.09] },
    { id: 5, tenant: 42, vec: [0.85, 0.15] },
];
console.log(postFilterTopk(docs, [1.0, 0.0], 42, 2)); // []
```

#### 2. Optimal: Predicate-Aware Filtering Before / During Ranking **Returns `[4, 5]` (`100%` Recall)**

Evaluating the tenant predicate *during* candidate generation (via B+Tree pre-filter for small tenants or iterative filtered HNSW for large tenants) guarantees `k` valid results.

```python
docs = [
    {"id": 1, "tenant": 1, "vec": [0.99, 0.01]},
    {"id": 2, "tenant": 1, "vec": [0.98, 0.02]},
    {"id": 3, "tenant": 1, "vec": [0.95, 0.05]},
    {"id": 4, "tenant": 42, "vec": [0.91, 0.09]},
    {"id": 5, "tenant": 42, "vec": [0.85, 0.15]},
]


def filtered_topk(docs, qvec, tenant_id, k=2):
    scoped = (d for d in docs if d["tenant"] == tenant_id)
    ranked = sorted(scoped, key=lambda d: sum(x * y for x, y in zip(d["vec"], qvec)), reverse=True)
    return [d["id"] for d in ranked[:k]]


print(filtered_topk(docs, [1.0, 0.0], 42, 2))  # [4, 5]
```

```javascript
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const docs = [
    { id: 1, tenant: 1, vec: [0.99, 0.01] },
    { id: 2, tenant: 1, vec: [0.98, 0.02] },
    { id: 3, tenant: 1, vec: [0.95, 0.05] },
    { id: 4, tenant: 42, vec: [0.91, 0.09] },
    { id: 5, tenant: 42, vec: [0.85, 0.15] },
];

function filteredTopk(docs, qvec, tenantId, k = 2) {
    return docs
        .filter((d) => d.tenant === tenantId)
        .sort((a, b) => dot(b.vec, qvec) - dot(a.vec, qvec))
        .slice(0, k)
        .map((d) => d.id);
}

console.log(filteredTopk(docs, [1.0, 0.0], 42, 2)); // [ 4, 5 ]
```

> **Interactive animation:** `q23-hybrid-vector-filter`

2. Quantifying `float32` vs `float16` vs Product-Quantized (`PQ-96`) RAM Budgets

```text
Scenario: Capacity-plan an in-memory vector tier for `10,000,000` embeddings of dimension `1,536`.
Compare raw `float32` (`4 B/dim`) against `float16` (`2 B/dim`) and `96`-subspace `8-bit PQ` (`96 B/vec`).
```

#### 1. Baseline: Uncompressed `float32` Vectors in RAM **`57.22 GiB` Raw Vector Payload Alone!**

Before adding HNSW graph adjacency lists (`~1.3–1.6×` overhead), raw `fp32` already requires a `64–128 GiB` server.

```python
def fp32_gib(num_vecs, dim):
    return round((num_vecs * dim * 4) / (1024 ** 3), 2)


print(fp32_gib(10_000_000, 1536))  # 57.22
```

```javascript
function fp32Gib(numVecs, dim) {
    return Number(((numVecs * dim * 4) / 1024 ** 3).toFixed(2));
}

console.log(fp32Gib(10_000_000, 1536)); // 57.22
```

#### 2. Optimal: `PQ-96` In-RAM Candidate Search + SSD `fp16` Reranking **`0.89 GiB` RAM (`64x` Reduction!)**

Keep `0.89 GiB` of `PQ-96` codes hot in RAM to shortlist top-`100` IDs, then read `100 × 3 KB = 300 KB` of `fp16` vectors from NVMe to rerank accurately.

```python
def quantized_gib(num_vecs, dim):
    fp16 = round((num_vecs * dim * 2) / (1024 ** 3), 2)
    pq96 = round((num_vecs * 96) / (1024 ** 3), 2)
    return fp16, pq96


print(quantized_gib(10_000_000, 1536))  # (28.61, 0.89)
```

```javascript
function quantizedGib(numVecs, dim) {
    const fp16 = Number(((numVecs * dim * 2) / 1024 ** 3).toFixed(2));
    const pq96 = Number(((numVecs * 96) / 1024 ** 3).toFixed(2));
    return [fp16, pq96];
}

console.log(quantizedGib(10_000_000, 1536)); // [ 28.61, 0.89 ]
```

---

<a id="unit-5"></a>

## Unit 5 — Query Processing, Execution & Cost-Based Optimization

How a SQL compiler rewrites relational algebra trees, selects heap vs index-only vs bitmap scan paths, executes Nested Loop, Hash, and Sort-Merge joins, spills huge sorts and hashes externally to disk, estimates cardinalities via histograms, and accelerates CPU execution with vectorization and LLVM JIT.

---

<a id="24-relational-algebra-and-logical-query-rewriting"></a>

## 24. Relational Algebra & Logical Query Rewriting

### Theory

- **Selection Pushdown** `σ(R ⋈ S) -> σ(R) ⋈ σ(S)` <!-- great -->
- **Projection Pushdown** `Drop Unused Columns at Leaf Scan` <!-- great -->
- **Subquery Unnesting** `O(N * M) Loop -> O(N + M) Semi-Join` <!-- great -->
- **Join Associativity** `(A ⋈ B) ⋈ C == A ⋈ (B ⋈ C)` <!-- good -->

Before comparing physical costs, the query compiler converts parsed SQL into a **Logical Plan Tree** of **Relational Algebra** operators — Selection `σ` (`WHERE`), Projection `π` (`SELECT`), Join `⋈`, Aggregation `γ`, Sort `τ` — and applies algebraic equivalences that shrink intermediate tuple volume by orders of magnitude:

1. **Predicate (Selection) Pushdown (`σ_{p1 ∧ p2}(R ⋈ S) ≡ σ_{p1}(R) ⋈ σ_{p2}(S)`):** Any filter referencing only `R`'s columns is pushed down directly onto `R`'s scan node (and across join equality keys via **transitive predicate inference**: `R.id = S.r_id AND R.id = 42` automatically synthesizes **`S.r_id = 42`** on `S` too!).
2. **Projection Pushdown (Early Column Pruning):** If `R` has 40 columns (`300 B`) and the query only joins on `R.id` (`8 B`) and projects `R.code` (`8 B`), pruning the other 38 columns immediately above `Scan(R)` shrinks hash-join build tables and sort buffers by `18×`!
3. **Subquery Unnesting (Decorrelation):** Naive correlated execution runs the inner subquery once per outer row (`O(N × M)`). Algebraic **unnesting** lifts the subquery into a first-class **Hash Semi-Join** (`EXISTS`), **Hash Anti-Join** (`NOT EXISTS`), or grouped outer join (`O(N + M)`).
4. **Outer-to-Inner Join Simplification:** Whenever an outer `WHERE` contains a **null-rejecting predicate** on the nullable side of a `LEFT JOIN` (e.g. `WHERE s.amount > 100`), the rewriter legally converts `LEFT JOIN` into `INNER JOIN` — unlocking full join-order commutativity for the cost optimizer!
5. **Semantic / Constraint Pruning (Partition & Check Elimination):** If table `orders_eu` has `CHECK (region = 'EU')` and a `UNION ALL` view queries `WHERE region = 'US'`, constant propagation proves `('EU' = 'US') → FALSE` and deletes the entire `orders_eu` scan branch at compile time!

```text
Example 1: Naive Canonical Algebra Tree vs Rewritten Pushdown + Unnested Tree

Naive Canonical Tree (5,000,000 B intermediate join output!):
        π_{u.id, u.code, o.cents}
                   │
        σ_{u.tier='VIP' AND o.cents > 5000}
                   │
              u  ⋈_{u.id=o.uid}  o        (Joins ALL 10,000 users width 300B x 200B!)

Rewritten Logical Tree (2,400 B intermediate join output — 2,083x less data!):
              ⋈_{u.id=o.uid}
             /              \
    π_{id,code}(σ_{tier='VIP'}(u))    π_{uid,cents}(σ_{cents>5000}(o))
    (200 rows x 16B)                  (only high-value 8B tuples enter join!)
```

> **Analogy** 🧳
>
> **Picture it — decluttering BEFORE hiring the moving truck**
>
> Joining two full tables first and filtering `WHERE` + `SELECT` columns at the top is paying movers to haul ten rooms of broken furniture across the country and throwing 98% of it into a dumpster at the new house. **Predicate & projection pushdown** throws out unwanted items and unboxes heavy packaging **before** anything goes onto the truck.

> **Interactive animation:** `t24-predicate-pushdown-and-unnesting`

```python
# Quantify intermediate join bytes before vs after Selection (σ) + Projection (π) pushdown
def unpushed_bytes(r_rows, match_per_r, r_width, s_width):
    return r_rows * match_per_r * (r_width + s_width)


def pushed_bytes(r_rows, r_sel, match_per_r, s_sel, proj_r_w, proj_s_w):
    kept_pairs = int(int(r_rows * r_sel) * match_per_r * s_sel)
    return kept_pairs * (proj_r_w + proj_s_w)


print(unpushed_bytes(10000, 1, 300, 200))            # 5000000
print(pushed_bytes(10000, 0.02, 1, 0.5, 16, 8))      # 2400
```

- **Strength — Guaranteed win regardless of statistics.** Unlike physical join choices (which depend on cardinality guesses), pushing cheap filters and column pruning down reduces memory and CPU unconditionally.
- **Strength — Transitive equality propagation.** Writing `WHERE u.id = 42` on `u JOIN o ON o.user_id = u.id` lets the engine seek *both* `u`'s PK index and `o`'s `user_id` index for `42`!
- **Weakness — Opaque user-defined functions (`UDF`s) block rewrites.** Marking a PL/pgSQL or Python UDF `VOLATILE` (or hiding logic inside opaque procedural loops) prevents the optimizer from pushing predicates past it or inlining it!

> **Warning**
>
> Prior to PostgreSQL 12, `WITH cte AS (...)` acted as a rigid **optimization fence** that materialized the entire CTE before applying outer `WHERE` filters! PostgreSQL 12+ automatically inlines non-recursive, side-effect-free CTEs referenced once (use `WITH cte AS MATERIALIZED (...)` only when you *intentionally* want an optimization fence, or `NOT MATERIALIZED` to force pushdown).

#### Rewrites That Became Automatic Recently

You do not need to do these by hand any more. Look at the plan before you "optimize" the SQL text:

1. **Useless self-join (PostgreSQL 18):** `emp a JOIN emp b ON a.id = b.id` becomes one scan. ORMs create such queries often.
2. **`OR` to an array (PostgreSQL 18):** `id = 1 OR id = 5 OR id = 9` becomes one index condition.
3. **`NOT IN` to an anti-join (PostgreSQL 19),** when no `NULL` is possible.
4. **Aggregation before the join (PostgreSQL 19):** the planner can group a large table first and join the small result.

```sql
-- PostgreSQL 19
EXPLAIN (COSTS OFF) SELECT a.name, b.salary FROM emp a JOIN emp b ON a.id = b.id WHERE a.salary > 900;
-- Seq Scan on emp b
--   Filter: (salary > 900)

EXPLAIN (COSTS OFF) SELECT * FROM emp WHERE id = 1 OR id = 5 OR id = 9;
-- Index Scan using emp_pkey on emp
--   Index Cond: (id = ANY ('{1,5,9}'::integer[]))
```

### Questions

1. Calculating Intermediate Join Memory Saved by Selection & Projection Pushdown

```text
Scenario: `R` (`10,000` rows, `300 B` wide) joins 1-to-1 with `S` (`200 B` wide).
`σ_R` keeps `2%` of `R` (`16 B` projected); `σ_S` keeps `50%` of matches (`8 B` projected).
Compare intermediate join output bytes without pushdown vs with `σ + π` pushdown.
```

#### 1. Baseline: Canonical Post-Join Filter & Projection **`5,000,000` Bytes Materialized**

All `10,000` wide `(300 + 200)`-byte joined tuples flow out of `R ⋈ S` before `99%` of rows and `95%` of columns are thrown away.

```python
def unpushed_join_bytes(r_rows, s_matches, r_width, s_width):
    return r_rows * s_matches * (r_width + s_width)


print(unpushed_join_bytes(10000, 1, 300, 200))  # 5000000
```

```javascript
function unpushedJoinBytes(rRows, sMatches, rWidth, sWidth) {
    return rRows * sMatches * (rWidth + sWidth);
}

console.log(unpushedJoinBytes(10000, 1, 300, 200)); // 5000000
```

#### 2. Optimal: Push `σ` and `π` Directly Onto Base Scans **`2,400` Bytes (`2,083x` Reduction!)**

Only `100` surviving `(16 + 8)`-byte pairs leave the join, fitting entirely inside CPU L1 cache!

```python
def pushed_join_bytes(r_rows, r_sel, s_matches, s_sel, proj_r_w, proj_s_w):
    surviving_r = int(r_rows * r_sel)
    surviving_pairs = int(surviving_r * s_matches * s_sel)
    return surviving_pairs * (proj_r_w + proj_s_w)


print(pushed_join_bytes(10000, 0.02, 1, 0.5, 16, 8))  # 2400
```

```javascript
function pushedJoinBytes(rRows, rSel, sMatches, sSel, projRW, projSW) {
    const survivingR = Math.floor(rRows * rSel);
    const survivingPairs = Math.floor(survivingR * sMatches * sSel);
    return survivingPairs * (projRW + projSW);
}

console.log(pushedJoinBytes(10000, 0.02, 1, 0.5, 16, 8)); // 2400
```

> **Interactive animation:** `q24-pushdown-rewrite`

2. Unnesting a Correlated `EXISTS` Subquery Into a Hash Semi-Join

```text
Scenario: Outer table `users` has `N = 5,000` rows; unindexed temp table `flagged_events` has `M = 5,000` rows.
Compare operation count of naive correlated subquery evaluation against unnested Hash Semi-Join.
```

#### 1. Baseline: Correlated Nested Subquery Execution **`25,000,000` Tuple Checks (`O(N * M)`)**

Re-scanning `5,000` inner rows for each of the `5,000` outer users performs quadratic work.

```python
def correlated_ops(outer_n, inner_m):
    return outer_n * inner_m


print(correlated_ops(5000, 5000))  # 25000000
```

```javascript
function correlatedOps(outerN, innerM) {
    return outerN * innerM;
}

console.log(correlatedOps(5000, 5000)); // 25000000
```

#### 2. Optimal: Unnested Hash Semi-Join (`Build HashSet(inner) -> Probe(outer)`) **`10,000` Ops (`2,500x` Faster!)**

Hashing distinct `user_id`s from `flagged_events` once (`5,000` inserts) and probing each `user` in `O(1)` (`5,000` probes) finishes linearly.

```python
def hash_semijoin_ops(outer_n, inner_m):
    return outer_n + inner_m


print(hash_semijoin_ops(5000, 5000))  # 10000
```

```javascript
function hashSemijoinOps(outerN, innerM) {
    return outerN + innerM;
}

console.log(hashSemijoinOps(5000, 5000)); // 10000
```

---

<a id="25-scan-paths-index-only-scans-and-visibility-maps"></a>

## 25. Scan Paths, Index-Only Scans & Visibility Maps

### Theory

- **Seq Scan** `Best at >15–25% Table Selectivity` <!-- ok -->
- **Index Scan** `Random Heap Hops (Best at <1–5%)` <!-- good -->
- **Bitmap Heap Scan** `Sorts Pages -> Sequential Prefetch!` <!-- great -->
- **Visibility Map (`VM`)** `2 Bits / 8 KB Page Enables 0-Heap Scan` <!-- great -->

How does a cost-based optimizer decide between a **Sequential Scan**, an **Index Scan**, a **Bitmap Heap Scan**, and an **Index-Only Scan** — and why does an `Index Only Scan` in PostgreSQL sometimes still perform thousands of `Heap Fetches`?

1. **Why PostgreSQL Needs a Visibility Map (`VM`) for Index-Only Scans:**
   1. Updating every secondary B+Tree whenever a transaction commits or deletes a row would multiply write amplification across all indexes. Therefore, PostgreSQL stores MVCC transaction visibility (`t_xmin`, `t_xmax`) **only on the heap tuple**, leaving B+Tree leaf entries completely unaware of whether their pointed-to tuple is committed, uncommitted, or deleted!
   2. To avoid jumping to the heap on every covering-index read, PostgreSQL maintains a tiny **`2-bit-per-page` Visibility Map (`VM`)** (`1 byte` summarizes `4` heap pages = `32 KB`, so a **`1 GB` table's entire `VM` takes just `32 KB` in L1 cache**!).
   3. Bit 0 (`all_visible`) is set by `VACUUM` (since PostgreSQL 19 also by ordinary table scans that clean a page) once every live tuple on that `8 KB` page is visible to *all* active and future transactions, and cleared the instant any write touches that page. When `VM[page_id] == 1`, `Index Only Scan` trusts the index leaf directly (**`0` Heap Fetches!**); when `0`, it must visit heap `page_id` to verify `xmin`/`xmax`!
2. **Bitmap Index Scan + Bitmap Heap Scan (Bridging `1%` and `20%` Selectivity):**
   1. At `5%` selectivity on a 10M-row table (`500,000` rows), a standard `Index Scan` chases `500,000` random heap pointers out of physical page order — visiting the same `8 KB` heap page 12 separate times and thrashing random SSD I/O!
   2. **Bitmap Scan** solves both problems: `Bitmap Index Scan` sweeps the B+Tree once, setting bits inside an in-memory `(page_id, slot_id)` bitmap (and can combine **multiple separate single-column indexes** via bitwise **`BitmapAnd`** / **`BitmapOr`**!). Then **`Bitmap Heap Scan`** reads matching `page_id`s in **strictly ascending sequential disk order**, visiting each heap page **at most once** with OS read-ahead prefetch!
   3. **Lossy Page Mode Fallback:** If the tuple bitmap exceeds `work_mem`, Postgres degrades affected chunks gracefully from per-tuple bits to **1 bit per `8 KB` page** (`Recheck Cond` filters tuples inside the page in CPU), guaranteeing bounded memory!

> **Diagram:** `visibility-map` — The bit decides whether the heap is read. The index gives three entries: two on page 10 (`all_visible = 1`) → answered from the index; one on page 12 (`all_visible = 0`) → PostgreSQL must read heap page 12.

```text
Example 1: Index-Only Scan Consulting the 2-Bit-Per-Page Visibility Map (`VM`)

Covering Index Leaf:  (tenant=42, cents=500) -> TID(page=10, slot=1)
                      (tenant=42, cents=900) -> TID(page=12, slot=0)

Visibility Map (in L1 RAM):
  page 10: all_visible = 1  ──► Emit cents=500 immediately! (0 Heap I/O!)
  page 12: all_visible = 0  ──► Page 12 was recently updated -> Fetch Heap Page 12 to check xmin/xmax!
```

> **Analogy** 🛂
>
> **Picture it — pre-cleared diplomatic pouches (`Visibility Map`) vs mail-sorting by street (`Bitmap Scan`)**
>
> If an entire crate of diplomatic mail carries a customs seal certifying every envelope inside is already cleared (**`all_visible = 1` in `VM`**), you read the manifest sticker on the lid without opening the crate. And **`Bitmap Heap Scan`** is a postal carrier sorting 500 delivery slips by house number *before* leaving the depot so they walk down the street once instead of crisscrossing town 500 times.

> **Interactive animation:** `t25-visibility-map-and-bitmap-scan`

```python
# Count Heap Fetches required during an Index-Only Scan given Visibility Map state
def index_only_heap_fetches(matching_tids, vm_all_visible):
    return sum(1 for page_id, _ in matching_tids if not vm_all_visible.get(page_id, False))


tids = [(10, 1), (10, 4), (11, 2), (12, 0), (12, 5)]
print(index_only_heap_fetches(tids, {10: False, 11: False, 12: False}))  # 5
print(index_only_heap_fetches(tids, {10: True, 11: True, 12: False}))    # 2
```

- **Strength — Multi-index `BitmapAnd` composition.** Two independent indexes `idx_city` and `idx_role` can be intersected in RAM via bitwise `&` when no composite index `(city, role)` exists yet.
- **Strength — Sequential SSD read-ahead.** Sorting heap page IDs monotonically turns scattered seeks into `128 KB+` sequential NVMe bursts.
- **Weakness — Stale `autovacuum` ruins Index-Only Scans.** On heavily updated tables where `autovacuum` lags, `all_visible` bits stay `0` and an `Index Only Scan` secretly degrades into a slow random heap scan (`Heap Fetches: 482910`).

> **Warning**
>
> Always inspect **`Heap Fetches:`** under `Index Only Scan` in `EXPLAIN (ANALYZE, BUFFERS)`! If `Heap Fetches` is close to `actual rows`, your covering index isn't saving heap I/O at all — lower that hot table's `autovacuum_vacuum_scale_factor` (e.g. `0.01`) so `VACUUM` refreshes the Visibility Map frequently.

#### Measured: The Same Query Twice (PostgreSQL 19)

Before version 19, only `VACUUM` could set the visibility bits. Now an ordinary table scan sets them too. The table below was just loaded and never vacuumed:

```sql
CREATE TABLE sales (id int, tenant int, cents int);
INSERT INTO sales SELECT g, g % 100, g FROM generate_series(1, 200000) g;
CREATE INDEX sales_cov ON sales (tenant) INCLUDE (cents);
SET enable_bitmapscan = off;         -- only for this demo: force the index-only scan
SET enable_seqscan = off;

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT sum(cents) FROM sales WHERE tenant = 42;
--   ->  Index Only Scan using sales_cov on sales (actual rows=2000.00 loops=1)
--         Heap Fetches: 1081        <-- many pages do not have the bit yet

SELECT count(*) FROM sales;          -- a normal read of the whole table sets the bits as it goes

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT sum(cents) FROM sales WHERE tenant = 42;
--         Heap Fetches: 0
```

This helps tables that are loaded once and read often. A table with constant updates still needs frequent autovacuum, because each `UPDATE` clears the bit of its page again.

### Questions

1. Diagnosing `Index Only Scan` Heap-Fetch Inflation Before vs After `VACUUM`

```text
Scenario: Covering index scan matches 5 TIDs `[(10, 1), (10, 4), (11, 2), (12, 0), (12, 5)]`.
  - Before `VACUUM`, pages `10, 11, 12` all have `all_visible = False`.
  - After `VACUUM`, pages `10` and `11` have `all_visible = True`, while page `12` took a fresh write (`False`).
Compute `Heap Fetches` in both states.
```

#### 1. Baseline: Unvacuumed Table (`all_visible = False` Across Pages) **5 / 5 Tuples Trigger Heap Check**

Every single index entry must visit its heap page to check tuple `xmin`/`xmax`.

```python
def heap_fetches(tids, vm):
    return sum(1 for page_id, _ in tids if not vm.get(page_id, False))


tids = [(10, 1), (10, 4), (11, 2), (12, 0), (12, 5)]
print(heap_fetches(tids, {10: False, 11: False, 12: False}))  # 5
```

```javascript
function heapFetches(tids, vm) {
    return tids.filter(([pageId]) => !vm[pageId]).length;
}

const tids = [[10, 1], [10, 4], [11, 2], [12, 0], [12, 5]];
console.log(heapFetches(tids, { 10: false, 11: false, 12: false })); // 5
```

#### 2. Optimal: Freshly Vacuumed Visibility Map (`10` & `11` All-Visible) **Drops to 2 Heap Checks (`60%` Saved)**

Pages `10` and `11` bypass heap storage completely from the L1-resident `VM` bitset.

```python
def heap_fetches(tids, vm):
    return sum(1 for page_id, _ in tids if not vm.get(page_id, False))


tids = [(10, 1), (10, 4), (11, 2), (12, 0), (12, 5)]
print(heap_fetches(tids, {10: True, 11: True, 12: False}))  # 2
```

```javascript
function heapFetches(tids, vm) {
    return tids.filter(([pageId]) => !vm[pageId]).length;
}

const tids = [[10, 1], [10, 4], [11, 2], [12, 0], [12, 5]];
console.log(heapFetches(tids, { 10: true, 11: true, 12: false })); // 2
```

> **Interactive animation:** `q25-index-only-vm`

2. Intersecting Two Single-Column Indexes via `BitmapAnd` & Deduplicated Ascending Page Order

```text
Scenario: `idx_city` yields TIDs `[(40, 2), (12, 1), (40, 5), (7, 3)]` and `idx_role` yields
`[(40, 5), (7, 3), (99, 0), (40, 2)]`. Note two matching tuples live on `page 40`!
Return the deduplicated, ascending heap `page_id` read schedule produced by `BitmapAnd -> Bitmap Heap Scan`.
```

#### 1. Baseline: Unsorted Per-TID Index Chasing **Visits `[40, 40, 7]`: Page 40 Twice, Then Backwards**

Following raw index order pins page `40` twice and then jumps backwards to page `7`.

```python
a = [(40, 2), (12, 1), (40, 5), (7, 3)]
b_set = {(40, 5), (7, 3), (99, 0), (40, 2)}
raw_page_visits = [p for p, s in a if (p, s) in b_set]
print(raw_page_visits)  # [40, 40, 7]
```

```javascript
const a = [[40, 2], [12, 1], [40, 5], [7, 3]];
const bKeys = new Set(["40,5", "7,3", "99,0", "40,2"]);
console.log(a.filter(([p, s]) => bKeys.has(`${p},${s}`)).map(([p]) => p)); // [ 40, 40, 7 ]
```

#### 2. Optimal: `BitmapAnd` + Ascending Page Schedule **Reads `[7, 40]` Sequentially Once Each!**

Intersecting bitmaps and sweeping set bits in physical page order visits `7` then `40` monotonically.

```python
def bitmap_and_pages(idx_a_tids, idx_b_tids):
    common = set(idx_a_tids) & set(idx_b_tids)
    return sorted({page_id for page_id, _ in common})


a = [(40, 2), (12, 1), (40, 5), (7, 3)]
b = [(40, 5), (7, 3), (99, 0), (40, 2)]
print(bitmap_and_pages(a, b))  # [7, 40]
```

```javascript
function bitmapAndPages(idxATids, idxBTids) {
    const bSet = new Set(idxBTids.map(([p, s]) => `${p},${s}`));
    const pages = new Set();
    for (const [p, s] of idxATids) {
        if (bSet.has(`${p},${s}`)) pages.add(p);
    }
    return [...pages].sort((x, y) => x - y);
}

console.log(bitmapAndPages([[40, 2], [12, 1], [40, 5], [7, 3]], [[40, 5], [7, 3], [99, 0], [40, 2]]));
// [ 7, 40 ]
```

---

<a id="26-join-algorithms-nested-loop-hash-and-sort-merge"></a>

## 26. Join Algorithms: Nested Loop, Hash & Sort-Merge

### Theory

- **Index Nested Loop (`INLJ`)** `O(M + m * log N)` — Best for Tiny Outer <!-- great -->
- **Hash Join (`Build/Probe`)** `O(M + N)` — Champion for Large Equi-Joins <!-- great -->
- **Grace Hash Join (Spill)** `3 * (M + N)` Page I/Os Over Disk Buckets <!-- good -->
- **Sort-Merge Join (`SMJ`)** `O(M + N)` If Pre-Sorted by B+Trees! <!-- great -->

Every SQL `JOIN` compiles down to one of three physical algorithms (`R` = outer smaller relation with `M` pages / `m` tuples; `S` = inner larger relation with `N` pages / `n` tuples):

1. **Nested Loop Join Variants (`NLJ`):**
   1. **Naive Tuple NLJ (`M + m · N` I/Os):** Catastrophic — scans all `N` pages of `S` for every single row of `R`!
   2. **Block Nested Loop (`M + ceil(M / (B - 2)) · N` I/Os):** Buffers `B - 2` pages of `R` in RAM and scans `S` once per chunk. Used as last-resort fallback for non-equality joins (`R.price < S.limit`) without indexes.
   3. **Index Nested Loop Join (`INLJ` — `M + m · C_idx` I/Os):** For each outer row of `R`, probes `S`'s B+Tree index (`C_idx ≈ 3` page hits). **Unbeatable sub-millisecond latency when `m` is tiny (`1–100` rows)** because it never touches the rest of a 100M-row `S` table! Disastrous when the planner underestimates `m` (`1` predicted vs `200,000` actual rows → `600,000` random probes!).
2. **Hash Join (`Build → Probe` & Grace Hash Join):**
   1. Requires an **equi-join (`R.k = S.k`)**.
   2. **In-Memory Classic Hash Join (`M + N` I/Os):** Phase 1 (**Build**) scans the smaller input `R` into a compact RAM hash table; Phase 2 (**Probe**) streams huge `S` once, probing the hash table in `O(1)` without ever buffering or sorting `S`!
   3. **Grace / Hybrid Hash Join (`3(M + N)` I/Os when `R > work_mem`):** Pass 1 streams `R` and `S` through hash function `h_1(key)` into `K` paired temp partition files `(R_0..R_{K-1})` and `(S_0..S_{K-1})` on disk (keeping bucket `0` in RAM in Hybrid Hash Join!). Pass 2 loads each small `R_i` into RAM with a **different** hash function `h_2(key)` and probes `S_i`!
3. **Sort-Merge Join (`SMJ`):**
   1. Sorts `R` and `S` on the join key (or **zero sort cost** if both stream from B+Tree indexes!), then advances two cursors in lockstep like zipper teeth (`O(M + N)`).
   2. Preferred when both inputs are already index-ordered, when an upstream `ORDER BY` / `GROUP BY` needs sorted output anyway, or when harsh data skew (50M identical `NULL`/default keys) would blow up a single Hash Join bucket!

```text
Example 1: Why `INLJ` Wins at `m = 15` Rows While `Hash Join` Wins at `m = 200,000` Rows (`S = 50,000` Pages)

Tiny Outer (m = 15 rows, M = 2 pages):
  INLJ Cost:      2 + (15 * 3) = 47 page reads       ◄── 1,064x cheaper than scanning S!
  Hash Join Cost: 2 + 50,000   = 50,002 page reads

Large Outer (m = 200,000 rows, M = 2,500 pages):
  INLJ Cost:      2,500 + (200,000 * 3) = 602,500 random reads!
  Hash Join Cost: 2,500 + 50,000        =  52,500 sequential reads ◄── 11.5x fewer reads (& sequential!)
```

> **Analogy** 🤝
>
> **Picture it — matching 15 VIP guests vs matching two 200,000-person voter rolls**
>
> For **15 VIPs**, looking up each name in an alphabetized registry binder (**Index Nested Loop**) takes thirty seconds. For **200,000 names**, flipping the binder 200,000 times takes all week — tossing the smaller list into numbered pigeonholes by surname hash (**Hash Join**) or laying two alphabetized stacks side-by-side and sliding two fingers down simultaneously (**Sort-Merge Join**) finishes in minutes.

> **Interactive animation:** `t26-physical-join-algorithms`

```python
# Cost crossover selector between Index Nested Loop Join (INLJ) and In-Memory Hash Join
def best_join_plan(r_pages, r_rows, s_pages, idx_lookup_cost=3):
    inlj_ios = r_pages + r_rows * idx_lookup_cost
    hash_ios = r_pages + s_pages
    return ("INLJ" if inlj_ios < hash_ios else "HashJoin"), inlj_ios, hash_ios


print(best_join_plan(2, 15, 50000))         # ('INLJ', 47, 50002)
print(best_join_plan(2500, 200000, 50000))  # ('HashJoin', 602500, 52500)
```

- **Strength — Parallel Hash Join scalability.** Modern engines build one shared read-only hash table across worker threads and probe partitions of `S` lock-free across all CPU cores!
- **Strength — Grace Hash Join handles multi-gigabyte tables cleanly.** Only `sqrt(M)` pages of `work_mem` are needed to hash-join `M` pages in 2 passes (`K ≈ sqrt(M)` buckets of size `sqrt(M)` each!).
- **Weakness — Hash Join skew Achilles' heel.** If 30% of rows share one hot key (e.g. `'unknown_user'`), Grace Hash Join partition `h_1('unknown_user')` will not shrink on recursive partitioning and overflows `work_mem` unless skew-handled.

> **Warning**
>
> `Hash Join` in `EXPLAIN (ANALYZE, BUFFERS)` prints **`Batches: 1`** when the build table fit cleanly in `work_mem`. Whenever you see **`Batches: 16`** or **`Batches: 64`**, the hash table spilled to temp disk files! Raising `SET LOCAL work_mem = '128MB'` for that reporting transaction (a hash table may use `work_mem × hash_mem_multiplier`, and the multiplier is `2.0` by default) collapses `Batches` back to `1` and often speeds the query up 5×–10×.

### Questions

1. Selecting Between Index Nested Loop Join (`INLJ`) and Hash Join Across Cardinality Regimes

```text
Scenario: Inner table `S` spans `50,000` pages and has a 3-page-hop B+Tree index.
Compare `INLJ` vs `HashJoin` page reads when outer `R` has `(2 pages, 15 rows)` vs `(2500 pages, 200000 rows)`.
```

#### 1. Baseline: Hardcoding `INLJ` Regardless of Outer Row Count **`602,500` Random Reads on Large Outer!**

When stale statistics trick an optimizer into thinking `R` has `15` rows when it actually has `200,000`, `INLJ` performs `11.5×` more page reads than a Hash Join — all random!

```python
def inlj_only_cost(r_pages, r_rows, idx_cost=3):
    return r_pages + r_rows * idx_cost


print(inlj_only_cost(2, 15), inlj_only_cost(2500, 200000))  # 47 602500
```

```javascript
function inljOnlyCost(rPages, rRows, idxCost = 3) {
    return rPages + rRows * idxCost;
}

console.log(inljOnlyCost(2, 15), inljOnlyCost(2500, 200000)); // 47 602500
```

#### 2. Optimal: Cardinality-Aware Cost Crossover (`M + m*C_idx` vs `M + N`) **Picks `INLJ` (47) Then `HashJoin` (52,500)**

Switching to `HashJoin` once `m * C_idx > N` bounds large-join cost to one linear scan of `R` and `S`.

```python
def best_join_plan(r_pages, r_rows, s_pages, idx_cost=3):
    inlj_ios = r_pages + r_rows * idx_cost
    hash_ios = r_pages + s_pages
    winner = "INLJ" if inlj_ios < hash_ios else "HashJoin"
    return winner, inlj_ios, hash_ios


print(best_join_plan(2, 15, 50000))         # ('INLJ', 47, 50002)
print(best_join_plan(2500, 200000, 50000))  # ('HashJoin', 602500, 52500)
```

```javascript
function bestJoinPlan(rPages, rRows, sPages, idxCost = 3) {
    const inljIos = rPages + rRows * idxCost;
    const hashIos = rPages + sPages;
    return [inljIos < hashIos ? "INLJ" : "HashJoin", inljIos, hashIos];
}

console.log(bestJoinPlan(2, 15, 50000));        // [ 'INLJ', 47, 50002 ]
console.log(bestJoinPlan(2500, 200000, 50000)); // [ 'HashJoin', 602500, 52500 ]
```

> **Interactive animation:** `q26-join-crossover`

2. Implementing Duplicate-Safe Sort-Merge Join (`M:N` Peer Group Cross-Product)

```text
Scenario: Join pre-sorted `left = [(1, 'A1'), (1, 'A2'), (3, 'A3')]` with
`right = [(1, 'B1'), (1, 'B2'), (2, 'B3')]` on key `1`. Both sides have duplicate `key = 1` rows,
so the join MUST emit all `2 × 2 = 4` combinations for `key = 1`!
```

#### 1. Baseline: Naive Lockstep Pointer Advance (`i += 1; j += 1` on Match) **Drops 2 of 4 Valid Matches!**

Advancing both pointers simultaneously on `lk == rk` pairs `('A1','B1')` and `('A2','B2')` while losing `('A1','B2')` and `('A2','B1')`!

```python
def buggy_merge_join(left_s, right_s):
    i, j, out = 0, 0, []
    while i < len(left_s) and j < len(right_s):
        if left_s[i][0] == right_s[j][0]:
            out.append((left_s[i][0], left_s[i][1], right_s[j][1]))
            i += 1
            j += 1
        elif left_s[i][0] < right_s[j][0]:
            i += 1
        else:
            j += 1
    return out


print(buggy_merge_join([(1, "A1"), (1, "A2"), (3, "A3")], [(1, "B1"), (1, "B2"), (2, "B3")]))
# [(1, 'A1', 'B1'), (1, 'A2', 'B2')]  <-- Missing ('A1','B2') and ('A2','B1')!
```

```javascript
function buggyMergeJoin(leftS, rightS) {
    let i = 0, j = 0;
    const out = [];
    while (i < leftS.length && j < rightS.length) {
        if (leftS[i][0] === rightS[j][0]) {
            out.push([leftS[i][0], leftS[i][1], rightS[j][1]]);
            i++; j++;
        } else if (leftS[i][0] < rightS[j][0]) i++;
        else j++;
    }
    return out;
}

console.log(buggyMergeJoin([[1, "A1"], [1, "A2"], [3, "A3"]], [[1, "B1"], [1, "B2"], [2, "B3"]]));
// [ [ 1, 'A1', 'B1' ], [ 1, 'A2', 'B2' ] ]
```

#### 2. Optimal: Equal-Key Peer-Run Mark & Cross-Product **Emits All 4 Pairs in `O(m + n + matches)`**

Collect (or mark-and-rewind over) contiguous equal-key runs on both streams and emit `L_run × R_run`.

```python
def sort_merge_join(left_sorted, right_sorted):
    i, j, out = 0, 0, []
    while i < len(left_sorted) and j < len(right_sorted):
        lk, rk = left_sorted[i][0], right_sorted[j][0]
        if lk < rk:
            i += 1
        elif lk > rk:
            j += 1
        else:
            key = lk
            l_group, r_group = [], []
            while i < len(left_sorted) and left_sorted[i][0] == key:
                l_group.append(left_sorted[i][1])
                i += 1
            while j < len(right_sorted) and right_sorted[j][0] == key:
                r_group.append(right_sorted[j][1])
                j += 1
            for lv in l_group:
                for rv in r_group:
                    out.append((key, lv, rv))
    return out


print(sort_merge_join([(1, "A1"), (1, "A2"), (3, "A3")], [(1, "B1"), (1, "B2"), (2, "B3")]))
# [(1, 'A1', 'B1'), (1, 'A1', 'B2'), (1, 'A2', 'B1'), (1, 'A2', 'B2')]
```

```javascript
function sortMergeJoin(leftSorted, rightSorted) {
    let i = 0, j = 0;
    const out = [];
    while (i < leftSorted.length && j < rightSorted.length) {
        const lk = leftSorted[i][0], rk = rightSorted[j][0];
        if (lk < rk) i++;
        else if (lk > rk) j++;
        else {
            const key = lk, lGroup = [], rGroup = [];
            while (i < leftSorted.length && leftSorted[i][0] === key) lGroup.push(leftSorted[i++][1]);
            while (j < rightSorted.length && rightSorted[j][0] === key) rGroup.push(rightSorted[j++][1]);
            for (const lv of lGroup) for (const rv of rGroup) out.push([key, lv, rv]);
        }
    }
    return out;
}

console.log(sortMergeJoin([[1, "A1"], [1, "A2"], [3, "A3"]], [[1, "B1"], [1, "B2"], [2, "B3"]]));
// [ [ 1, 'A1', 'B1' ], [ 1, 'A1', 'B2' ], [ 1, 'A2', 'B1' ], [ 1, 'A2', 'B2' ] ]
```

---

<a id="27-external-merge-sort-hashing-and-disk-spill"></a>

## 27. External Merge-Sort, Hashing & Disk Spill

### Theory

- **External Sort Total Passes** `1 + ceil(log_{B-1}(ceil(N / B)))` <!-- great -->
- **External Sort Total I/Os** `2 * N * passes` (Read + Write) <!-- ok -->
- **`2`-Pass Sort Capacity** `<= B * (B - 1)` Pages! <!-- great -->
- **`ORDER BY ... LIMIT K`** `O(K) RAM Top-N Heap (0 Spill!)` <!-- great -->

How does a database sort a **`100 GB` table (`N` pages)** when `work_mem` only allows **`64 MB` (`B` buffer frames)**? Through **External `(B - 1)`-Way Merge-Sort** — and whenever `LIMIT K` is attached, through an in-memory **Bounded Top-`K` Heap** that avoids disk spill completely!

1. **External `(B - 1)`-Way Merge-Sort Algorithm:**
   1. **Pass 0 (Sorted Run Creation):** Repeatedly fill all `B` RAM frames from the table, quicksort in memory, and flush `N_0 = ceil(N / B)` sorted run files of size `B` pages each to temporary disk (`1` read + `1` write per page = `2N` I/Os).
   2. **Merge Passes `1..P` (`(B - 1)` Fan-In):** Dedicate **`B - 1` input frames** (streaming 1 page from each of `B - 1` sorted runs) and **`1` output frame**. A priority-queue tournament tree repeatedly pops the smallest tuple across all `B - 1` input frames into the output frame, flushing it whenever full!
   3. **Why 2 Passes Suffice for Almost Any Dataset:** With `B = 4,096` `8 KB` frames (`32 MB` of `work_mem`), `B × (B - 1) = 16,773,120` pages = **`128 GiB` sorted in just `2` passes (`4N` I/Os)**!
2. **Bounded Top-`K` Heap Sort (`ORDER BY score DESC LIMIT 3`):** Instead of materializing and sorting all `100,000,000` tuples (`Sort Method: external merge Disk`), the executor keeps a tiny **`K`-element min-heap** in RAM (`Sort Method: top-N heapsort Memory: 25kB`). Any row `<= heap[0]` is discarded immediately in `O(1)`; rows `> heap[0]` call `heapreplace` in `O(log K)`!
3. **External Hashed `GROUP BY` Spill:** `HashAggregate` hashes groups in `work_mem`; if high-cardinality group keys exceed `work_mem`, new groups are partitioned via hash bits into temp spill tapes on disk and aggregated partition-by-partition in subsequent passes.

```text
Example 1: External `(B - 1)`-Way Merge-Sort (`N = 100,000` Pages, `B = 512` Buffer Frames)

  Pass 0 (Quicksort 512 pages at a time):
    100,000 raw pages ──► produces ceil(100000 / 512) = 196 sorted temp runs on disk.

  Pass 1 (511-Way Tournament Merge: 196 <= 511, so ALL 196 runs merge in ONE single pass!):
    [Frame 0: Run 0] ─┐
    [Frame 1: Run 1] ─┼──► Min-Heap ──► [Output Frame 511] ──► Final Sorted Stream!
    ...               │
    [Frame 195: R195]─┘    Total Passes = 2 (400,000 page I/Os vs 3,400,000 in 2-way merge!)
```

> **Analogy** 🃏
>
> **Picture it — sorting 10,000 index cards on a small desk**
>
> You sort desk-sized stacks of 500 cards at a time and set 20 sorted stacks on the floor (**Pass 0**). Then you put **only the top card** of each of the 20 stacks onto your desk (`20` input frames), repeatedly pick the alphabetically smallest visible card into the finished box (`1` output frame), and flip the next card from whichever stack you just drew from (**`K`-Way Merge**).

> **Interactive animation:** `t27-external-merge-sort`

```python
import math


def external_sort_cost(total_pages, buffer_pages):
    initial_runs = math.ceil(total_pages / buffer_pages)
    fan_in = buffer_pages - 1
    merge_passes = 0 if initial_runs <= 1 else math.ceil(math.log(initial_runs, fan_in))
    total_passes = 1 + merge_passes
    return total_passes, 2 * total_pages * total_passes


print(external_sort_cost(100000, 3))    # (17, 3400000)  <-- 2-way merge (B=3)
print(external_sort_cost(100000, 512))  # (2, 400000)    <-- 511-way merge (8.5x less I/O!)
```

- **Strength — Logarithmic base `B - 1` crushes pass count.** Raising `work_mem` from tiny `4 MB` (`B = 512`) to `64 MB` (`B = 8192`) turns multi-pass temp spills into in-memory sorts (`1` read pass, `0` temp writes!) or single-merge-pass runs.
- **Strength — Top-`K` heap eliminates temp disk completely.** `LIMIT 50` queries run in fixed kilobytes of RAM regardless of table size.
- **Weakness — `work_mem` is allocated PER SORT/HASH OPERATOR, NOT per connection!** A single complex query containing `4` Hash Joins and `2` Sorts across `8` parallel workers can allocate up to `6 × 8 = 48 × work_mem` simultaneously!

> **Warning**
>
> Never set global `work_mem = '2GB'` in `postgresql.conf` on a server with `200` connections (`200 × 4 ops × 2 GB = 1.6 TB` potential OOM crash!). Keep global `work_mem` modest (`16–64 MB`) and boost it selectively inside heavy analytical transactions using **`SET LOCAL work_mem = '256MB';`**!

#### See It in a Plan: Spill or No Spill

The same three queries on a table with 500,000 rows. Look for `Disk:` and for `Batches:` greater than 1:

```sql
-- PostgreSQL, work_mem = '1MB'
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT * FROM f ORDER BY pad, k DESC;
--   Sort Method: external merge  Disk: 56288kB          <-- spilled

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT * FROM f ORDER BY pad, k DESC LIMIT 10;
--   Sort Method: top-N heapsort  Memory: 27kB           <-- LIMIT: only the best 10 rows are kept

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF) SELECT count(*) FROM f a JOIN f b USING (k);
--   Buckets: 32768  Batches: 32  Memory Usage: 809kB    <-- hash table spilled in 32 parts (hash_mem_multiplier = 1)
-- with work_mem = '128MB':
--   Buckets: 524288  Batches: 1  Memory Usage: 21675kB  <-- fits in memory
```

To find spills in production, sort `pg_stat_statements` by `temp_blks_written`, or set `log_temp_files = '10MB'` to log every query that writes more than 10 MB of temporary files.

### Questions

1. Comparing `2`-Way (`B = 3`) vs `511`-Way (`B = 512`) External Merge-Sort Disk I/O

```text
Scenario: Sort `N = 100,000` pages (`800 MB`).
Compare `(total_passes, total_page_ios)` between minimal `B = 3` (`2`-way merge) and `B = 512` (`511`-way merge).
```

#### 1. Baseline: `2`-Way External Merge (`B = 3` Buffer Frames) **`17` Passes (`3,400,000` Page I/Os!)**

Binary merging (`fan_in = 2`) requires `1 + ceil(log_2(33334)) = 17` full reads and writes of the dataset.

```python
import math


def external_sort_cost(total_pages, buffer_pages):
    runs = math.ceil(total_pages / buffer_pages)
    merges = 0 if runs <= 1 else math.ceil(math.log(runs, buffer_pages - 1))
    passes = 1 + merges
    return passes, 2 * total_pages * passes


print(external_sort_cost(100000, 3))  # (17, 3400000)
```

```javascript
function externalSortCost(totalPages, bufferPages) {
    const runs = Math.ceil(totalPages / bufferPages);
    const merges = runs <= 1 ? 0 : Math.ceil(Math.log(runs) / Math.log(bufferPages - 1));
    const passes = 1 + merges;
    return [passes, 2 * totalPages * passes];
}

console.log(externalSortCost(100000, 3)); // [ 17, 3400000 ]
```

#### 2. Optimal: Multi-Way `(B - 1)` Merge (`B = 512`, `4 MB` RAM) **`2` Passes (`400,000` I/Os — `8.5x` Less Disk I/O!)**

Pass 0 writes `196` runs, and since `196 <= 511`, Pass 1 merges all `196` runs simultaneously in one final sweep.

```python
import math


def external_sort_cost(total_pages, buffer_pages):
    runs = math.ceil(total_pages / buffer_pages)
    merges = 0 if runs <= 1 else math.ceil(math.log(runs, buffer_pages - 1))
    passes = 1 + merges
    return passes, 2 * total_pages * passes


print(external_sort_cost(100000, 512))  # (2, 400000)
```

```javascript
function externalSortCost(totalPages, bufferPages) {
    const runs = Math.ceil(totalPages / bufferPages);
    const merges = runs <= 1 ? 0 : Math.ceil(Math.log(runs) / Math.log(bufferPages - 1));
    const passes = 1 + merges;
    return [passes, 2 * totalPages * passes];
}

console.log(externalSortCost(100000, 512)); // [ 2, 400000 ]
```

> **Interactive animation:** `q27-kway-merge-passes`

2. Streaming `ORDER BY score DESC LIMIT 3` With an `O(K)` Top-`N` Min-Heap

```text
Scenario: Stream `[42, 99, 17, 88, 99, 63, 105, 5]` and return the top `k = 3` highest scores descending
holding at most `3` elements in memory at any instant.
```

#### 1. Baseline: Full Materialized Sort `sorted(scores, reverse=True)[:k]` **`O(N)` Memory -> Spills at Scale**

Buffering all `N` rows just to return `3` rows wastes gigabytes on large scans.

```python
scores = [42, 99, 17, 88, 99, 63, 105, 5]
print(sorted(scores, reverse=True)[:3], len(scores))  # [105, 99, 99] 8
```

```javascript
const scores = [42, 99, 17, 88, 99, 63, 105, 5];
console.log([...scores].sort((a, b) => b - a).slice(0, 3), scores.length); // [ 105, 99, 99 ] 8
```

#### 2. Optimal: Bounded Size-`K` Min-Heap (`top-N heapsort`) **`O(K)` RAM (`3` Slots Max!)**

Keep the `K` largest seen values in a min-heap where `heap[0]` is the `K`-th largest gatekeeper.

```python
import heapq


def top_k_streaming(scores, k):
    min_heap = []
    for s in scores:
        if len(min_heap) < k:
            heapq.heappush(min_heap, s)
        elif s > min_heap[0]:
            heapq.heapreplace(min_heap, s)
    return sorted(min_heap, reverse=True), len(min_heap)


print(top_k_streaming([42, 99, 17, 88, 99, 63, 105, 5], 3))  # ([105, 99, 99], 3)
```

```javascript
function topKStreaming(scores, k) {
    const buf = [];
    for (const s of scores) {
        if (buf.length < k) {
            buf.push(s);
            buf.sort((a, b) => a - b);
        } else if (s > buf[0]) {
            buf[0] = s;
            buf.sort((a, b) => a - b); // O(K) / binary heap siftDown in C++ engine
        }
    }
    return [[...buf].reverse(), buf.length];
}

console.log(topKStreaming([42, 99, 17, 88, 99, 63, 105, 5], 3)); // [ [ 105, 99, 99 ], 3 ]
```

---

<a id="28-cost-based-optimizer-statistics-and-join-ordering"></a>

## 28. Cost-Based Optimizer, Statistics & Join Ordering

### Theory

- **Cost Formula** `seq_page * N_seq + rand_page * N_rand + cpu * rows` <!-- good -->
- **Skewed Values** `Most Common Values (MCV) List` <!-- good -->
- **Range Selectivity** `Equi-Depth Histogram Buckets` <!-- good -->
- **#1 Bad-Plan Cause** `Correlated Columns -> 100x Row Underestimate!` <!-- bad -->

A Cost-Based Optimizer (`CBO`, pioneered by **IBM System R / Patricia Selinger**) is only as smart as its **cardinality estimates** (predicted row counts entering each operator). When row estimates are accurate within `2×`, plans are fast; when row estimates are off by `100×–1,000×`, the optimizer disastrously picks an `Index Nested Loop` over half a million rows!

1. **The Four Statistics `ANALYZE` Collects Per Column (`pg_stats`):**
   1. **`null_frac`:** Fraction of `NULL` tuples.
   2. **`n_distinct`:** Estimated unique values (so equality on non-MCV values predicts `1 / n_distinct` selectivity).
   3. **`most_common_vals` (`MCV`) + `most_common_freqs`:** Exact frequencies for the top `100` skewed values (e.g. `status = 'closed'` is `94%`, `status = 'pending'` is `0.2%` — so the planner uses a Seq Scan for `'closed'` and an Index Scan for `'pending'`!).
   4. **`histogram_bounds` (Equi-Depth Histogram):** Splits remaining values into `100` equal-population buckets to estimate range predicates (`WHERE price BETWEEN 50 AND 120`).
2. **Why Cardinality Estimates Explode — The Attribute Independence Fallacy:**
   1. By default, optimizers collect **single-column** statistics and assume predicates are independent: `P(country = 'DE' AND currency = 'EUR') = P(country = 'DE') × P(currency = 'EUR')`.
   2. If `10%` of orders are from `'DE'`, `10%` use `'EUR'`, and `98%` of `'DE'` orders use `'EUR'`, true selectivity is **`9.8%` (`98,000` rows on 1M rows)** — yet independent multiplication predicts `0.10 × 0.10 = 1.0%` (**`10,000` rows — a `9.8×` underestimate!**). Chain three correlated columns (`country, state, zip_prefix`) and the planner predicts `1` row when `50,000` rows actually match!
   3. **The Fix — Extended Multi-Column Statistics:** `CREATE STATISTICS stats_geo (dependencies, ndistinct, mcv) ON country, currency FROM orders; ANALYZE orders;` teaches the optimizer `P(currency = 'EUR' | country = 'DE') = 0.98`!
3. **Selinger Bottom-Up Dynamic Programming Join Search:**
   1. To order `N` tables without evaluating `N!` redundant subtrees, Selinger DP solves optimal 1-table access paths, then 2-table joins `{A,B}, {B,C}, ...`, up to `N`-table plans, retaining per subset **only** the cheapest overall plan *plus* cheapest plans producing an **interesting sort order** (an order usable free of charge by a higher `Sort-Merge Join`, `GROUP BY`, or `ORDER BY`!).

```text
Example 1: Join Ordering Impact on Intermediate Tuples (`VIPUsers` 100 ⋈ `Orders` 200K ⋈ `LineItems` 1M)

Bad Join Order `(Orders ⋈ LineItems) ⋈ VIPUsers`:
  Step 1: Orders (200,000) ⋈ LineItems (1,000,000) ──► hashes & emits 1,000,000 intermediate rows!
  Step 2: 1,000,000 rows ⋈ VIPUsers (100)          ──► keeps 1,000 rows.

Selinger Optimal Left-Deep Order `(VIPUsers ⋈ Orders) ⋈ LineItems`:
  Step 1: VIPUsers (100) ⋈ Orders (indexed probe!) ──► emits ONLY 200 intermediate rows! (5,000x smaller!)
  Step 2: 200 rows ⋈ LineItems (indexed probe!)    ──► emits 1,000 rows in < 2 ms!
```

> **Analogy** 🧮
>
> **Picture it — multiplying independent coin flips for rain and open umbrellas**
>
> If it rains `10%` of days and people carry open umbrellas `10%` of days, assuming independence predicts rain *and* open umbrellas happen together only `1%` of days (`0.10 × 0.10`) — off by `10×` because rain *causes* umbrellas! **Extended statistics** record that dependency so the planner isn't blindsided.

> **Interactive animation:** `t28-cbo-cardinality-and-dp`

```python
# Independent selectivity fallacy vs functional-dependency conditional probability P(A) * P(B | A)
def est_independent(n_rows, p_a, p_b):
    return int(round(n_rows * p_a * p_b))


def est_dependent(n_rows, p_a, p_b_given_a):
    return int(round(n_rows * p_a * p_b_given_a))


print(est_independent(1_000_000, 0.10, 0.10))  # 10000  (9.8x underestimate!)
print(est_dependent(1_000_000, 0.10, 0.98))    # 98000  (exact!)
```

- **Strength — Skew-adaptive plans via `MCV`s.** Parameter values `'closed'` vs `'pending'` automatically receive different physical scan strategies!
- **Strength — SSD tuning via `random_page_cost`.** Lowering PostgreSQL's legacy HDD default `random_page_cost = 4.0` down to **`1.1`** on NVMe SSDs prevents the planner from needlessly shunning fast B+Tree index scans!
- **Weakness — Generic prepared-statement plan mismatch on skewed columns.** A cached generic plan compiled without knowing whether `$1` is `'closed'` (`94%`) or `'pending'` (`0.2%`) can pick the wrong scan (PostgreSQL mitigates this by running 5 custom plans first and only switching to a generic plan if its cost isn't worse!).

> **Warning**
>
> Multi-table expressions (`WHERE a.x + b.y = 100`) and UDFs (`WHERE my_filter(col)`) have **zero** histogram visibility — the optimizer falls back to magic hardcoded constants (e.g. `0.5%` or `33.3%` selectivity!). Whenever `EXPLAIN ANALYZE` shows `rows=12` vs `actual rows=185400`, check for correlated columns, stale `ANALYZE`, or opaque expressions first!

#### Measured: One `CREATE STATISTICS` Command

100,000 orders. 10% are from `DE`, and all of those use `EUR`:

```sql
EXPLAIN ANALYZE SELECT * FROM orders_s WHERE country = 'DE' AND currency = 'EUR';
-- Seq Scan on orders_s  (cost=0.00..2041.00 rows=991 width=10) (actual time=0.112..12.074 rows=10000.00 loops=1)
--                                       ^^^^^^^^ 10 times too low: 100,000 x 0.1 x 0.1

CREATE STATISTICS st_geo (dependencies, mcv) ON country, currency FROM orders_s;
ANALYZE orders_s;                     -- the statistics object is empty until ANALYZE runs

EXPLAIN ANALYZE SELECT * FROM orders_s WHERE country = 'DE' AND currency = 'EUR';
-- Seq Scan on orders_s  (cost=0.00..2041.00 rows=9980 width=10) (actual time=0.012..7.342 rows=10000.00 loops=1)
```

#### When the Planner Is Still Wrong

Try these in order. Each step is more invasive than the one before:

1. **Fresh statistics:** `ANALYZE`, and for a column with a very uneven distribution, `ALTER TABLE ... ALTER COLUMN ... SET STATISTICS 1000`.
2. **Extended statistics** for columns that belong together, or statistics on an expression (PostgreSQL 14+: `CREATE STATISTICS st_mail ON (lower(email)) FROM users`).
3. **A better index.** Often the planner has no good choice at all.
4. **Settings for one transaction:** `SET LOCAL enable_nestloop = off` shows what the planner thinks of the other plan. Use it to investigate, not as a permanent fix.
5. **Prepared statements:** `SET plan_cache_mode = force_custom_plan` when one plan cannot fit all parameter values.
6. **Fix the plan itself.** MySQL has optimizer hints in the SQL text. PostgreSQL has the extension `pg_hint_plan`, and version 19 includes `pg_plan_advice`, which can record a good plan and ask for it again.
7. **After a major upgrade,** older versions lose all planner statistics, so run `ANALYZE` at once. `pg_upgrade` to version 18 or later keeps the normal statistics.

### Questions

1. Fixing Correlated-Predicate Cardinality Underestimation With Dependency Statistics

```text
Scenario: Among `1,000,000` orders, `P(country='DE') = 0.10`, `P(currency='EUR') = 0.10`, and
`P(currency='EUR' | country='DE') = 0.98`.
Compare naive independent row estimation against dependency-aware estimation.
```

#### 1. Baseline: Independent Product `N * P(A) * P(B)` **Predicts `10,000` Rows Instead of `98,000`!**

Nearly a `10×` underestimate can push the planner below the Index Nested Loop crossover threshold on a huge join.

```python
def est_independent(n_rows, p_a, p_b):
    return int(round(n_rows * p_a * p_b))


print(est_independent(1_000_000, 0.10, 0.10))  # 10000
```

```javascript
function estIndependent(nRows, pA, pB) {
    return Math.round(nRows * pA * pB);
}

console.log(estIndependent(1_000_000, 0.10, 0.10)); // 10000
```

#### 2. Optimal: Extended Dependency Statistics `N * P(A) * P(B | A)` **Predicts Exact `98,000` Rows**

Measuring conditional dependency (`CREATE STATISTICS (dependencies)`) restores accurate Hash Join costing.

```python
def est_dependent(n_rows, p_a, p_b_given_a):
    return int(round(n_rows * p_a * p_b_given_a))


print(est_dependent(1_000_000, 0.10, 0.98))  # 98000
```

```javascript
function estDependent(nRows, pA, pBGivenA) {
    return Math.round(nRows * pA * pBGivenA);
}

console.log(estDependent(1_000_000, 0.10, 0.98)); // 98000
```

> **Interactive animation:** `q28-correlated-selectivity`

2. Selecting Optimal 3-Table Join Order by Intermediate Cardinality

```text
Scenario: `VIPUsers` (`100` rows out of `100,000` total users), `Orders` (`200,000` rows = `2`/user),
`LineItems` (`1,000,000` rows = `5`/order).
Compare intermediate rows generated by `(Orders ⋈ LineItems) ⋈ VIPUsers` vs `(VIPUsers ⋈ Orders) ⋈ LineItems`.
```

#### 1. Baseline: Fact-to-Fact Join First `(Orders ⋈ LineItems)` **`1,000,000` Intermediate Tuples!**

Joining unpruned `Orders` to `LineItems` materializes `99.9%` non-VIP line items before `VIPUsers` discards them.

```python
def bad_order_intermediate(orders_rows, items_per_order):
    return orders_rows * items_per_order


print(bad_order_intermediate(200_000, 5))  # 1000000
```

```javascript
function badOrderIntermediate(ordersRows, itemsPerOrder) {
    return ordersRows * itemsPerOrder;
}

console.log(badOrderIntermediate(200_000, 5)); // 1000000
```

#### 2. Optimal: Selective Dimension First `(VIPUsers ⋈ Orders)` **Only `200` Intermediate Tuples (`5,000x` Less!)**

Joining `100` VIPs into `Orders` first produces `200` orders, probing `LineItems` for just `1,000` final items.

```python
def optimal_order_intermediate(vip_rows, orders_per_user):
    return vip_rows * orders_per_user


print(optimal_order_intermediate(100, 2))  # 200
```

```javascript
function optimalOrderIntermediate(vipRows, ordersPerUser) {
    return vipRows * ordersPerUser;
}

console.log(optimalOrderIntermediate(100, 2)); // 200
```

---

<a id="29-execution-engines-volcano-vectorized-and-jit"></a>

## 29. Execution Engines: Volcano, Vectorized & JIT

### Theory

- **Volcano (`next()` Tuple)** `1 Virtual Call / Row — Low RAM, OLTP` <!-- ok -->
- **Vectorized (`2,048` Batch)** `L1-Sized Column Vectors + SIMD!` <!-- great -->
- **LLVM Query `JIT`** `Fuses Pipeline Into CPU Registers` <!-- great -->
- **`JIT` Compile Overhead** `~20–80 ms (Gate With jit_above_cost!)` <!-- ok -->

When disk is cached in `128 GB` of RAM or fast NVMe arrays, **CPU instruction efficiency** becomes the query bottleneck. Three execution architectures govern how physical operators hand data up the plan tree:

1. **Volcano / Iterator Model (Tuple-at-a-Time — Goetz Graefe 1990; PostgreSQL, MySQL, SQLite):**
   1. Every physical node implements `open()`, `next() -> Tuple | None`, and `close()`. The root calls `child.next()` in a pull loop.
   2. Simple, composable, and stops instantly on `LIMIT 10`. However, across `10,000,000` rows and `4` operators, calling `next()` **`40,000,000` times** through function pointers destroys CPU branch prediction, thrashes instruction cache, and prevents SIMD vectorization!
2. **Vectorized Execution (Batch-at-a-Time — MonetDB/X100, DuckDB, ClickHouse, Velox, Snowflake):**
   1. `next()` returns a **Columnar Vector Batch of `1,024–2,048` rows** (`2048 × 8B = 16 KB`, fitting inside a core's **`32–64 KB` L1 data cache**!).
   2. Every operator runs a tight type-specialized inner loop (`for (int i = 0; i < 2048; i++) out[i] = price[i] * qty[i];`) that C++/Rust compilers auto-vectorize into **AVX2 / AVX-512 / NEON SIMD** instructions (processing `4–16` rows per CPU clock cycle!) while cutting virtual dispatch overhead by **`2,048×`**!
3. **Data-Centric Query Compilation (Thomas Neumann's HyPer; Umbra):**
   1. Instead of pulling rows *down* through `next()`, **push** each tuple from the scan upward through a **single generated LLVM machine-code loop** that fuses `Scan → Filter → Expression → HashProbe → Aggregate` without ever writing intermediate tuples back to L1 memory — fields stay inside **CPU registers** until a pipeline breaker (like building a hash table or sorting)!
   2. **PostgreSQL's `jit` is a smaller version of this idea:** it still runs the Volcano tree and compiles only expressions (`WHERE`, `SELECT` lists, aggregates) and tuple unpacking. PostgreSQL 19 turned it **off by default**, because the cost estimate that triggered it was unreliable.
   3. Because running the LLVM optimizer + codegen takes `~25–80 ms`, JIT is **only profitable on CPU-heavy analytical queries** (`cost > jit_above_cost`), never on `1 ms` OLTP point lookups!

```text
Example 1: Volcano Tuple Pull vs `2,048`-Row Vectorized Batch vs Fused JIT Loop (`10M` Rows, `4` Ops)

  Volcano Iterator:    40,000,000 virtual `next()` calls  ──► 1 row per call (0 SIMD, branch stalls)
  Vectorized (2,048):      19,532 virtual `next_batch()`  ──► 16 KB L1-resident SIMD arrays! (2,048x fewer calls)
  LLVM Fused JIT:               1 compiled native loop    ──► Register-resident pipeline until hash/sort breaker!
```

> **Analogy** 🪣
>
> **Picture it — passing water one Dixie cup at a time vs 5-gallon buckets vs a welded pipe**
>
> **Volcano** passes water up a bucket brigade one tiny paper cup per handshake (`40M` handshakes). **Vectorized execution** passes full **5-gallon buckets** sized cleanly to human arms (`2,048` rows fitting L1 cache). **LLVM JIT** welds a custom copper pipe from the pump straight into the tank for huge multi-minute jobs — unbeatable flow rate, provided you don't spend 45 seconds welding a pipe just to pour one glass of water!

> **Interactive animation:** `t29-volcano-vs-vectorized`

```python
import math


# Virtual operator dispatch count across a 4-operator tree processing 10,000,000 tuples
def dispatch_calls(total_rows, num_operators, batch_size):
    return math.ceil(total_rows / batch_size) * num_operators


print(dispatch_calls(10_000_000, 4, 1))     # 40000000  (Volcano tuple-at-a-time)
print(dispatch_calls(10_000_000, 4, 2048))  # 19532     (Vectorized 2048-row batches)
```

- **Strength — Vectorization + SIMD + Late Materialization.** Modern analytical engines (DuckDB, ClickHouse) routinely scan and aggregate **billions of rows per second on a single laptop** thanks to L1-sized vectorized batches.
- **Strength — Hybrid Vectorized + JIT.** Compiling complex `CASE` / arithmetic expressions while stepping over `2,048`-row vectors gets both SIMD memory throughput and zero expression-interpreter overhead.
- **Weakness — `JIT` latency regressions on mis-costed OLTP queries.** If bloated table statistics inflate an OLTP query's estimated cost above `jit_above_cost`, LLVM compilation suddenly adds `50 ms` of CPU burn to a `1 ms` index lookup!

> **Warning**
>
> On high-QPS OLTP PostgreSQL clusters (thousands of `< 5 ms` queries/sec) that experience unexplained CPU spikes in `llvm::*` symbols under `perf top`, check the end of `EXPLAIN ANALYZE` for a **`JIT:`** block with `Timing: ... Total 48.2 ms`. Raising `jit_above_cost`, or setting `jit = off` on pure OLTP primaries, removes those spikes. JIT was on by default from PostgreSQL 12 to 18 and is off by default since PostgreSQL 19.

### Questions

1. Quantifying Virtual Function Dispatch Reduction With `2,048`-Row Vectorized Batches

```text
Scenario: A 4-operator pipeline (`Scan -> Filter -> Project -> Aggregate`) processes `10,000,000` rows.
Compare total virtual dispatch calls between Volcano (`batch_size = 1`) and Vectorized (`batch_size = 2048`).
```

#### 1. Baseline: Volcano Tuple-at-a-Time (`batch_size = 1`) **`40,000,000` Virtual Calls**

Every single tuple traverses 4 virtual function boundaries, dominating CPU cycles on simple predicates.

```python
import math


def dispatch_calls(total_rows, num_operators, batch_size):
    return math.ceil(total_rows / batch_size) * num_operators


print(dispatch_calls(10_000_000, 4, 1))  # 40000000
```

```javascript
function dispatchCalls(totalRows, numOperators, batchSize) {
    return Math.ceil(totalRows / batchSize) * numOperators;
}

console.log(dispatchCalls(10_000_000, 4, 1)); // 40000000
```

#### 2. Optimal: L1-Sized `2,048`-Row Vectorized Batches **Only `19,532` Batch Calls (`2,048x` Fewer!)**

Dispatch overhead vanishes into `< 0.05%` of runtime while SIMD instructions process contiguous column arrays.

```python
import math


def dispatch_calls(total_rows, num_operators, batch_size):
    return math.ceil(total_rows / batch_size) * num_operators


print(dispatch_calls(10_000_000, 4, 2048))  # 19532
```

```javascript
function dispatchCalls(totalRows, numOperators, batchSize) {
    return Math.ceil(totalRows / batchSize) * numOperators;
}

console.log(dispatchCalls(10_000_000, 4, 2048)); // 19532
```

> **Interactive animation:** `q29-batch-dispatch-amortization`

2. Gating LLVM `JIT` Compilation With a Cost Crossover Threshold

```text
Scenario: LLVM compilation takes a fixed `45.0 ms` and speeds up expression/tuple CPU execution by `3.5x`.
Compare total elapsed latency with `JIT` ON vs OFF for:
  - An OLTP query (`1.2 ms` interpreted)
  - An OLAP aggregation (`840.0 ms` interpreted)
```

#### 1. Baseline: Unconditional `JIT` ON for Every Query **Slows `1.2 ms` OLTP Down `37.7x` to `45.3 ms`!**

Paying `45.0 ms` of LLVM codegen to save `0.86 ms` of execution destroys OLTP tail latency.

```python
def query_elapsed_ms(interp_ms, use_jit, jit_compile_ms=45.0, jit_speedup=3.5):
    return round(jit_compile_ms + interp_ms / jit_speedup if use_jit else interp_ms, 1)


print(query_elapsed_ms(1.2, True))  # 45.3
```

```javascript
function queryElapsedMs(interpMs, useJit, jitCompileMs = 45.0, jitSpeedup = 3.5) {
    return Number((useJit ? jitCompileMs + interpMs / jitSpeedup : interpMs).toFixed(1));
}

console.log(queryElapsedMs(1.2, true)); // 45.3
```

#### 2. Optimal: Cost-Gated `JIT` (Enable Only When `interp_ms - interp_ms / speedup > compile_ms`) **`1.2 ms` OLTP & `285.0 ms` OLAP!**

Crossover occurs at `interp_ms > 63.0 ms`: skip JIT on `1.2 ms` OLTP (`1.2 ms`), activate JIT on `840.0 ms` OLAP (`45 + 240 = 285.0 ms`, saving `555 ms`!).

```python
def smart_jit_elapsed_ms(interp_ms, jit_compile_ms=45.0, jit_speedup=3.5):
    with_jit = jit_compile_ms + interp_ms / jit_speedup
    return round(min(interp_ms, with_jit), 1)


print(smart_jit_elapsed_ms(1.2), smart_jit_elapsed_ms(840.0))  # 1.2 285.0
```

```javascript
function smartJitElapsedMs(interpMs, jitCompileMs = 45.0, jitSpeedup = 3.5) {
    const withJit = jitCompileMs + interpMs / jitSpeedup;
    return Number(Math.min(interpMs, withJit).toFixed(1));
}

console.log(smartJitElapsedMs(1.2), smartJitElapsedMs(840.0)); // 1.2 285
```

---

<a id="unit-6"></a>

## Unit 6 — Transactions, Concurrency Control & Crash Recovery

How `STEAL / NO-FORCE` engines guarantee durability and atomicity through Write-Ahead Logging and ARIES crash recovery, why concurrency anomalies like Write Skew slip past `Repeatable Read`, and how Two-Phase Locking, MVCC + Vacuum, and Serializable Snapshot Isolation (`SSI`) resolve them.

---

<a id="30-write-ahead-logging-steal-no-force-and-checkpoints"></a>

## 30. Write-Ahead Logging (WAL), Steal/No-Force & Checkpoints

### Theory

- **Buffer Policy (`STEAL`)** `May Flush Uncommitted Pages -> Needs UNDO` <!-- good -->
- **Buffer Policy (`NO-FORCE`)** `Skip Data Flush at Commit -> Needs REDO` <!-- good -->
- **Group Commit** `Coalesces N Concurrent Commits / 1 fsync` <!-- great -->
- **Full-Page Write (`FPW`)** `Defeats 4 KB Torn OS/SSD Writes!` <!-- great -->

Every disk-backed database engine must pick two buffer-management policies defined by **Härder & Reuter (1983)**:

1. **`STEAL` vs `NO-STEAL` (Atomicity Axis):** May the buffer pool evict a dirty page modified by a still-running *uncommitted* transaction to disk when RAM is scarce?
   1. `NO-STEAL` pins every dirty page in RAM until commit — simple, yet **crashes with OOM** on any `20 GB` bulk `UPDATE`!
   2. **`STEAL`** lets the buffer manager flush uncommitted pages freely, requiring an on-disk **Undo Log** to restore old values if that transaction later aborts or crashes.
2. **`FORCE` vs `NO-FORCE` (Durability Axis):** Must every dirty data page modified by a transaction be flushed synchronously to scattered heap/index offsets before `COMMIT` returns?
   1. `FORCE` turns every `COMMIT` into `10–50` random SSD writes — terrible throughput!
   2. **`NO-FORCE`** leaves dirty data pages lazily in RAM at commit time, requiring an on-disk sequential **Redo Log** so committed updates not yet written to heap files can be replayed after power loss.
3. **The Universal Production Choice (`STEAL + NO-FORCE` via `WAL`):** Every log record and every `8 KB` data page header carries a monotonically increasing **`64-bit` Log Sequence Number (`LSN` = byte offset in the WAL stream)** obeying two golden rules:
   1. **Undo Rule (for `STEAL`):** Never write dirty `page` to disk until `flushed_wal_lsn >= page.page_lsn`.
   2. **Redo Rule (for `NO-FORCE`):** Never acknowledge `COMMIT` to the client until `flushed_wal_lsn >= tx.commit_lsn`.
4. **Group Commit (`fsync` Batching):** When thread #1 calls `fsync()` (`~1.25 ms` on enterprise NVMe), `20–50` sibling threads reaching `COMMIT` during that millisecond queue their WAL records in the shared WAL ring buffer; thread #1's **next single `fsync()` flushes all `50` commits simultaneously**, multiplying throughput `20×–50×`!
5. **Fuzzy Checkpoints & Torn-Page Protection (`full_page_writes` / Doublewrite Buffer):**
   1. To avoid replaying `6` months of WAL on reboot, a background **Fuzzy Checkpointer** periodically records active transactions (`ATT`) and currently dirty RAM pages + their earliest unflushed mutation `LSN` (`Dirty Page Table` **`recLSN`**) without freezing foreground writes! Crash redo must start at **`min(checkpoint_lsn, min(DPT.recLSN))`**, *not* at `checkpoint_lsn` alone!
   2. Because Linux/NVMe atomicity is often `4 KB` while DB pages are `8 KB` or `16 KB`, a power outage mid-flush leaves a **torn page** (`4 KB` new + `4 KB` old) where byte-offset WAL deltas would corrupt data! PostgreSQL logs a **Full-Page Image (`FPW`)** on the *first* touch to any page after a checkpoint; MySQL InnoDB writes pages sequentially to a **`Doublewrite Buffer`** before scattering them to tablespaces.

> **Diagram:** `wal-two-rules` — Two rules make crashes safe. Rule 1: before a dirty page goes to the data file, its log record must be on disk. Rule 2: before COMMIT is confirmed, the commit record must be on disk. Data pages may be written before or after the commit.

```text
Example 1: Why Fuzzy Checkpoint Redo Must Start at `min(DPT.recLSN)` (`420`), NOT `checkpoint_lsn` (`500`)

WAL Timeline:
  LSN 420: Page P7 dirtied in RAM (recLSN = 420) — still sitting dirty in RAM!
  LSN 480: Page P9 dirtied in RAM (recLSN = 480) — still sitting dirty in RAM!
  LSN 500: [FUZZY CHECKPOINT WRITTEN] records DPT = {P7: 420, P9: 480}
  LSN 515: *** POWER LOSS! ***

If recovery started at LSN 500, mutations at LSN 420 and 480 (never flushed to P7/P9!) would be LOST!
Starting Redo at min(DPT.recLSN) = 420 replays P7 and P9 cleanly!
```

> **Analogy** 🧾
>
> **Picture it — a restaurant cashier's receipt tape (`WAL`) and shift audit (`Fuzzy Checkpoint`)**
>
> Waiters don't run across town to the bank vault after every coffee sold (`NO-FORCE`). Every sale prints sequentially onto a continuous paper tape (**WAL**), and ten tables paying at the register in the same ten seconds share one lockbox drop (**Group Commit**). Every hour the manager stamps a bookmark noting which open tabs haven't settled yet (**Fuzzy Checkpoint**) so tomorrow's audit only checks tape from the oldest unsettled tab forward.

> **Interactive animation:** `t30-wal-steal-noforce`

```python
# Group commit throughput multiplier + Fuzzy Checkpoint Redo start LSN
def max_commit_tps(fsync_ms, group_batch_size):
    return int((1000.0 / fsync_ms) * group_batch_size)


def redo_start_lsn(checkpoint_lsn, dirty_page_rec_lsns):
    return min([checkpoint_lsn, *dirty_page_rec_lsns])


print(max_commit_tps(1.25, 1), max_commit_tps(1.25, 24))  # 800 19200
print(redo_start_lsn(500, [420, 480, 510]))               # 420
```

- **Strength — Decouples commit latency from dataset size.** Committing a write on a `20 TB` database takes the exact same `~0.5–1.5 ms` sequential WAL append as on a `20 MB` database.
- **Strength — Crash immunity against torn `8 KB`/`16 KB` hardware writes.** Full-page images / doublewrite buffers self-heal half-written OS blocks automatically.
- **Weakness — Tiny checkpoint intervals inflate WAL volume (`FPW` storm).** Setting `checkpoint_timeout = 30s` causes *every* hot page to log a full `8 KB` image every 30 seconds, multiplying WAL bandwidth 5×–10×! Space checkpoints out (`15–30 min` + generous `max_wal_size`).

> **Warning**
>
> Setting `synchronous_commit = off` (PostgreSQL) or `innodb_flush_log_at_trx_commit = 2` (MySQL) skips waiting for `fsync` on `COMMIT` — trading strict ACID Durability (up to `~200–1000 ms` of recent committed transactions can vanish on OS/power crash, **without** corrupting pages!) for ultra-low latency on non-financial telemetry tables. Never set `fsync = off`, which risks unrecoverable database corruption!

#### How PostgreSQL Differs From the Textbook

1. **No undo log.** PostgreSQL never overwrites a row, so there is nothing to restore. After a crash it only redoes the WAL. The rows of unfinished transactions stay in the table, but nobody can see them, and `VACUUM` removes them later.
2. **A checkpoint writes the dirty pages.** It notes the start position (the redo pointer), writes all pages that were dirty at that time, spread over `checkpoint_completion_target` (90% of the interval), and then records that it is finished. Recovery starts at the redo pointer. There is no dirty page table in the checkpoint.
3. **InnoDB is closer to the textbook:** it has undo logs, a redo log with a fixed total size, and fuzzy checkpoints.
4. **Choose the durability per transaction.** `SET LOCAL synchronous_commit = off` for a click counter, and the default `on` for a payment, in the same database.

What `synchronous_commit` waits for:

```text
off            nothing: the last commits (up to about 3 x wal_writer_delay = 0.6 s) can be lost in a crash
local          fsync on the primary
remote_write   + the standby's operating system has it (lost only if that machine also crashes)
on (default)   + fsync on the synchronous standby, if one is configured
remote_apply   + the standby has replayed it, so a read there sees the change
```

### Questions

1. Scaling Write Commit Throughput Past the Physical `fsync` Barrier via Group Commit

```text
Scenario: An NVMe drive completes one durable `fsync()` in `1.25 ms`.
Compare maximum committed transactions/sec (`TPS`) between single-threaded serial commits (`batch = 1`)
and `24` concurrent worker threads coalesced via Group Commit (`batch = 24`).
```

#### 1. Baseline: Unbatched Serial `fsync` Per Commit **Hard Ceiling of `800 TPS`!**

A single client committing in a sequential loop cannot exceed `1000 / 1.25 = 800` commits/sec regardless of CPU cores.

```python
def serial_commit_tps(fsync_ms):
    return int(1000.0 / fsync_ms)


print(serial_commit_tps(1.25))  # 800
```

```javascript
function serialCommitTps(fsyncMs) {
    return Math.floor(1000.0 / fsyncMs);
}

console.log(serialCommitTps(1.25)); // 800
```

#### 2. Optimal: Group Commit WAL Leader Flush (`batch = 24`) **`19,200 TPS` (`24x` Throughput on Same SSD!)**

One leader thread calls `fsync()` up to the highest `LSN` buffered by all `24` concurrent committers and wakes all `24` threads together.

```python
def group_commit_tps(fsync_ms, concurrent_batch):
    return int((1000.0 / fsync_ms) * concurrent_batch)


print(group_commit_tps(1.25, 24))  # 19200
```

```javascript
function groupCommitTps(fsyncMs, concurrentBatch) {
    return Math.floor((1000.0 / fsyncMs) * concurrentBatch);
}

console.log(groupCommitTps(1.25, 24)); // 19200
```

> **Interactive animation:** `q30-group-commit`

2. Computing Safe WAL Redo Start `LSN` From a Fuzzy Checkpoint's Dirty Page Table (`DPT`)

```text
Scenario: Latest fuzzy checkpoint sits at `checkpoint_lsn = 500`, and its Dirty Page Table lists
unflushed pages with `recLSN` values `[420, 480, 510]`. Compute the earliest `LSN` crash Redo must scan from.
```

#### 1. Baseline: Naive Replay Starting at `checkpoint_lsn` (`500`) **Loses Committed Writes at `420` & `480`!**

Fuzzy checkpoints do **not** force dirty pages to flush synchronously at `LSN 500`; skipping `< 500` drops un-flushed edits on those dirty pages!

```python
def buggy_redo_start(checkpoint_lsn):
    return checkpoint_lsn


print(buggy_redo_start(500))  # 500  <-- Drops LSN 420 and 480!
```

```javascript
function buggyRedoStart(checkpointLsn) {
    return checkpointLsn;
}

console.log(buggyRedoStart(500)); // 500
```

#### 2. Optimal: `min(checkpoint_lsn, min(DPT.recLSN))` **Starts Safely at `LSN 420`**

Taking the minimum `recLSN` across all dirty frames recorded at checkpoint time guarantees every un-flushed page mutation is replayed.

```python
def safe_redo_start_lsn(checkpoint_lsn, dpt_rec_lsns):
    return min([checkpoint_lsn, *dpt_rec_lsns])


print(safe_redo_start_lsn(500, [420, 480, 510]))  # 420
```

```javascript
function safeRedoStartLsn(checkpointLsn, dptRecLsns) {
    return Math.min(checkpointLsn, ...dptRecLsns);
}

console.log(safeRedoStartLsn(500, [420, 480, 510])); // 420
```

---

<a id="31-aries-crash-recovery-analysis-redo-and-undo"></a>

## 31. ARIES Crash Recovery: Analysis, Redo & Undo

### Theory

- **Phase 1 (`Analysis`)** `Scan Forward -> Build Loser ATT & DPT` <!-- good -->
- **Phase 2 (`Redo`)** `Repeat ALL History (Guarded by page_lsn)` <!-- great -->
- **Phase 3 (`Undo`)** `Roll Back Losers Backward + Emit CLRs` <!-- great -->
- **`CLR` (`undoNextLSN`)** `Guarantees Termination Across Double Crashes!` <!-- great -->

When power returns after a hard crash on a `STEAL + NO-FORCE` engine, disk contains a seemingly chaotic mix: **some committed pages never reached disk (`NO-FORCE`)**, while **some uncommitted pages *did* reach disk (`STEAL`)**! C. Mohan's **ARIES** algorithm untangles any crash state deterministically in three passes:

1. **Phase 1 — Analysis (Forward from `last_checkpoint` to end of WAL):**
   1. Tracks every transaction still active without a `COMMIT`/`END` record at WAL tail (**loser transactions** inside `ATT`, along with each loser's latest `lastLSN`).
   2. Tracks every modified page that might still be dirty (`DPT` mapping `page_id → recLSN`).
2. **Phase 2 — Redo ("Repeating History" Forward from `min(DPT.recLSN)`):**
   1. Crucially, ARIES replays **EVERY** logged mutation — **both committed winners AND uncommitted losers AND prior CLRs**! Why replay losers only to undo them seconds later? Because physical/physiological operations (like a B+Tree leaf split initiated by a loser and subsequently inserted into by a winner!) require the exact crash-time physical page structure before logical undo can run!
   2. **Fast Idempotence Skip Rules:** Skip reading/applying record `L` on `page P` if `P not in DPT`, or `L.lsn < DPT[P].recLSN`, or (after fetching `P`) **`P.on_disk_page_lsn >= L.lsn`** (proving `L` already reached disk before the crash!).
3. **Phase 3 — Undo (Single Backward Sweep Over Loser `prevLSN` Chains):**
   1. Uses a max-priority queue of loser `lastLSN`s so the engine sweeps **backwards through the WAL in one sequential pass** (never jumping back and forth per transaction!).
   2. For every undone update, ARIES appends a redo-only **Compensation Log Record (`CLR`)** setting `CLR.undoNextLSN = undone_record.prevLSN`. If the server crashes *again* halfway through Undo, the next reboot's Redo repeats the `CLR`s and Undo follows `CLR.undoNextLSN` directly past already-undone steps — **zero infinite undo loops**!

> **Diagram:** `aries-phases` — Three passes over the same log. Records: 10 `T1 P1`, 20 `T2 P2`, 30 `T1 COMMIT`, then the crash. Analysis reads forward and finds the loser T2. Redo repeats every missing change (10). Undo goes backwards and removes the changes of T2 (20).

```text
Example 1: ARIES Recovering `NO-FORCE` Winner `T1` and `STEAL` Loser `T2`

WAL on Disk:
  LSN 10: T1 UPD P1 (100 -> 150)
  LSN 20: T2 UPD P2 (200 -> 999)    [STEAL flushed P2=(lsn=20, val=999) to disk before crash!]
  LSN 30: T1 COMMIT                 [NO-FORCE left P1=(lsn=0, val=100) stale on disk!]
  *** CRASH ***

1. Analysis: Loser ATT = {T2: lastLSN=20}; DPT = {P1: 10, P2: 20}
2. Redo:     LSN 10 -> P1.lsn(0) < 10  ==> Redo P1 = 150!
             LSN 20 -> P2.lsn(20) >= 20 ==> Skip! (Already on disk)
3. Undo:     Undo T2's LSN 20 -> Restore P2 = 200 & write CLR(lsn=31, undoNext=None)!
Final State: P1 = 150 (T1 durable!), P2 = 200 (T2 atomic rollback!).
```

> **Analogy** 🎬
>
> **Picture it — reassembling a film set after a sudden blackout**
>
> First read the director's continuity log to see which scenes wrapped and which scene was cut mid-take (**Analysis**). Next put every prop back to the exact spot where it stood when the lights blew (**Redo — Repeating History**). Finally rewind *only* the unfinished mid-take scene step by step while ticking off each rewound step in ink (**Undo + `CLR`s**).

> **Interactive animation:** `t31-aries-three-phases`

```python
# Complete miniature ARIES 3-phase crash recovery engine (Analysis -> Redo -> Undo)
def aries_recover(wal, disk_pages):
    active_txs, dirty_rec = set(), {}
    for lsn, tx, kind, pg, _, _ in wal:
        if kind == "UPD":
            active_txs.add(tx)
            dirty_rec.setdefault(pg, lsn)
        elif kind == "COMMIT":
            active_txs.discard(tx)

    pages = dict(disk_pages)
    for lsn, _, kind, pg, _, new_v in wal:
        if kind == "UPD" and pg in dirty_rec and lsn >= dirty_rec[pg] and pages[pg][0] < lsn:
            pages[pg] = (lsn, new_v)

    clr_lsn = wal[-1][0] + 1
    for _, tx, kind, pg, old_v, _ in reversed(wal):
        if kind == "UPD" and tx in active_txs:
            pages[pg] = (clr_lsn, old_v)
            clr_lsn += 1
    return sorted(active_txs), {pg: v for pg, (_, v) in sorted(pages.items())}


wal = [(10, "T1", "UPD", "P1", 100, 150), (20, "T2", "UPD", "P2", 200, 999), (30, "T1", "COMMIT", None, None, None)]
print(aries_recover(wal, {"P1": (0, 100), "P2": (20, 999)}))  # (['T2'], {'P1': 150, 'P2': 200})
```

- **Strength — Physiological logging + fine-grained row locks.** Repeating history first allows high-concurrency record-level locking and B+Tree structural modifications.
- **Strength — Bounded idempotent restarts.** Even `10` consecutive power outages mid-recovery make monotonic forward progress via `CLR`s.
- **Weakness — Long uncommitted bulk transactions stretch Phase 3 Undo.** Killing a 30-minute `UPDATE` in MySQL InnoDB (ARIES-style undo) takes minutes to roll back actively, whereas PostgreSQL's append-only MVCC marks the XID aborted instantaneously in `pg_xact` (trading instant abort for later background `VACUUM`!).

> **Warning**
>
> Never delete or reset WAL files (`pg_resetwal`, or deleting InnoDB's `ib_logfile*` / `#innodb_redo` files) to "fix" a database that refuses to start after a disk outage! Resetting the WAL throws away ARIES Redo/Undo state, leaving half-split B+Trees and uncommitted stolen pages permanently corrupted on disk.

### Questions

1. Restoring Exact ACID State Across `NO-FORCE` Unflushed Winners and `STEAL` Flushed Losers

```text
Scenario:
  - `LSN 10`: `T1` updates `P1` (`100 -> 150`), then commits at `LSN 30` (`P1` still sits at `(lsn=0, val=100)` on disk).
  - `LSN 20`: `T2` updates `P2` (`200 -> 999`), buffer manager steals `P2=(lsn=20, val=999)` to disk, and power fails!
Compare naive "do nothing / skip page_lsn check" against 3-phase ARIES recovery.
```

#### 1. Baseline: Leaving On-Disk Pages Untouched Without WAL Replay **`P1 = 100` (Lost Commit) & `P2 = 999` (Dirty Leak)!**

Raw disk files after a `STEAL + NO-FORCE` crash violate *both* Durability (`P1`) and Atomicity (`P2`).

```python
disk_at_crash = {"P1": (0, 100), "P2": (20, 999)}
print({k: v for k, (_, v) in disk_at_crash.items()})  # {'P1': 100, 'P2': 999}
```

```javascript
const diskAtCrash = { P1: [0, 100], P2: [20, 999] };
console.log({ P1: diskAtCrash.P1[1], P2: diskAtCrash.P2[1] }); // { P1: 100, P2: 999 }
```

#### 2. Optimal: ARIES `Analysis → Redo (page_lsn < lsn) → Loser Undo` **Restores `{'P1': 150, 'P2': 200}`**

Redo brings `P1` forward to `150` (skipping `P2` since `20 >= 20`), and Undo rolls loser `T2` on `P2` back to `200` with a `CLR`.

```python
def aries_recover(wal, disk_pages):
    active_txs, dirty_rec = set(), {}
    for lsn, tx, kind, pg, _, _ in wal:
        if kind == "UPD":
            active_txs.add(tx)
            dirty_rec.setdefault(pg, lsn)
        elif kind == "COMMIT":
            active_txs.discard(tx)

    pages = dict(disk_pages)
    for lsn, _, kind, pg, _, new_v in wal:
        if kind == "UPD" and pg in dirty_rec and lsn >= dirty_rec[pg] and pages[pg][0] < lsn:
            pages[pg] = (lsn, new_v)

    clr_lsn = wal[-1][0] + 1
    for _, tx, kind, pg, old_v, _ in reversed(wal):
        if kind == "UPD" and tx in active_txs:
            pages[pg] = (clr_lsn, old_v)
            clr_lsn += 1
    return sorted(active_txs), {pg: v for pg, (_, v) in sorted(pages.items())}


wal = [(10, "T1", "UPD", "P1", 100, 150), (20, "T2", "UPD", "P2", 200, 999), (30, "T1", "COMMIT", None, None, None)]
print(aries_recover(wal, {"P1": (0, 100), "P2": (20, 999)}))
# (['T2'], {'P1': 150, 'P2': 200})
```

```javascript
function ariesRecover(wal, diskPages) {
    const activeTxs = new Set();
    const dirtyRec = {};
    for (const [lsn, tx, kind, pg] of wal) {
        if (kind === "UPD") {
            activeTxs.add(tx);
            if (!(pg in dirtyRec)) dirtyRec[pg] = lsn;
        } else if (kind === "COMMIT") activeTxs.delete(tx);
    }
    const pages = { ...diskPages };
    for (const [lsn, , kind, pg, , newV] of wal) {
        if (kind === "UPD" && pg in dirtyRec && lsn >= dirtyRec[pg] && pages[pg][0] < lsn) {
            pages[pg] = [lsn, newV];
        }
    }
    let clrLsn = wal[wal.length - 1][0] + 1;
    for (let i = wal.length - 1; i >= 0; i--) {
        const [, tx, kind, pg, oldV] = wal[i];
        if (kind === "UPD" && activeTxs.has(tx)) pages[pg] = [clrLsn++, oldV];
    }
    return [[...activeTxs].sort(), { P1: pages.P1[1], P2: pages.P2[1] }];
}

const wal = [[10, "T1", "UPD", "P1", 100, 150], [20, "T2", "UPD", "P2", 200, 999], [30, "T1", "COMMIT", null, null, null]];
console.log(JSON.stringify(ariesRecover(wal, { P1: [0, 100], P2: [20, 999] })));
// [["T2"],{"P1":150,"P2":200}]
```

> **Interactive animation:** `q31-aries-recovery-sim`

2. Following `CLR.undoNextLSN` Pointers After a Second Crash Mid-Recovery

```text
Scenario: Loser `T2` wrote updates at `LSN 10 -> 20 -> 30`. During first recovery, `30` and `20` were undone
and `CLR` at `LSN 40` recorded `undo_next = 10` right before a second blackout hit!
Trace which update `LSN`s still execute Undo when starting from `lastLSN = 30` (no CLR) vs `lastLSN = 40` (with CLR).
```

#### 1. Baseline: Ignoring `CLR`s & Re-Walking Raw `prevLSN` Chain **Re-Undoes `[30, 20, 10]` Twice!**

Undoing a relative delta (`balance += 40`) a second time corrupts the account balance permanently.

```python
def raw_prev_walk(records, start_lsn):
    out, cur = [], start_lsn
    while cur is not None:
        if records[cur]["kind"] == "UPD":
            out.append(cur)
        cur = records[cur]["prev"]
    return out


log_map = {
    10: {"kind": "UPD", "prev": None, "undo_next": None},
    20: {"kind": "UPD", "prev": 10, "undo_next": None},
    30: {"kind": "UPD", "prev": 20, "undo_next": None},
    40: {"kind": "CLR", "prev": 30, "undo_next": 10},
}
print(raw_prev_walk(log_map, 40))  # [30, 20, 10]  <-- Double-undoes 30 and 20!
```

```javascript
function rawPrevWalk(records, startLsn) {
    const out = [];
    let cur = startLsn;
    while (cur !== null) {
        if (records[cur].kind === "UPD") out.push(cur);
        cur = records[cur].prev;
    }
    return out;
}

const logMap = {
    10: { kind: "UPD", prev: null, undoNext: null },
    20: { kind: "UPD", prev: 10, undoNext: null },
    30: { kind: "UPD", prev: 20, undoNext: null },
    40: { kind: "CLR", prev: 30, undoNext: 10 },
};
console.log(rawPrevWalk(logMap, 40)); // [ 30, 20, 10 ]
```

#### 2. Optimal: Jump Directly via `CLR.undo_next` **Undoes Only Remaining `[10]`!**

`CLR` `40` teleports the Undo cursor straight to `10`, finishing recovery in 1 step with zero double-undo.

```python
log_map = {
    10: {"kind": "UPD", "prev": None, "undo_next": None},
    20: {"kind": "UPD", "prev": 10, "undo_next": None},
    30: {"kind": "UPD", "prev": 20, "undo_next": None},
    40: {"kind": "CLR", "prev": 30, "undo_next": 10},
}


def aries_undo_walk(records, start_lsn):
    undone, cur = [], start_lsn
    while cur is not None:
        rec = records[cur]
        if rec["kind"] == "CLR":
            cur = rec["undo_next"]
        else:
            undone.append(cur)
            cur = rec["prev"]
    return undone


print(aries_undo_walk(log_map, 30), aries_undo_walk(log_map, 40))  # [30, 20, 10] [10]
```

```javascript
const logMap = {
    10: { kind: "UPD", prev: null, undoNext: null },
    20: { kind: "UPD", prev: 10, undoNext: null },
    30: { kind: "UPD", prev: 20, undoNext: null },
    40: { kind: "CLR", prev: 30, undoNext: 10 },
};

function ariesUndoWalk(records, startLsn) {
    const undone = [];
    let cur = startLsn;
    while (cur !== null) {
        const rec = records[cur];
        if (rec.kind === "CLR") cur = rec.undoNext;
        else {
            undone.push(cur);
            cur = rec.prev;
        }
    }
    return undone;
}

console.log(ariesUndoWalk(logMap, 30), ariesUndoWalk(logMap, 40)); // [ 30, 20, 10 ] [ 10 ]
```

---

<a id="32-concurrency-anomalies-and-isolation-phenomena"></a>

## 32. Concurrency Anomalies & Isolation Phenomena

### Theory

- **`Read Committed` Leaks** `Fuzzy Reads, Read Skew & Lost Updates` <!-- ok -->
- **`Snapshot Isolation` Stops** `Dirty/Fuzzy Reads & Read Skew` <!-- good -->
- **`Snapshot Isolation` Leaks** `Write Skew on Disjoint Rows!` <!-- bad -->
- **`Serializable` Stops** `ALL Concurrency Anomalies` <!-- great -->

Developers routinely assume `REPEATABLE READ` (which PostgreSQL implements as **Snapshot Isolation**) equals full `SERIALIZABLE` safety. It does **not** — understanding the exact six concurrency phenomena reveals which bugs slip through each isolation tier:

1. **Dirty Write (`P0`) & Dirty Read (`P1`):** Overwriting or reading another transaction's *uncommitted* changes. Blocked even at `Read Committed`.
2. **Non-Repeatable / Fuzzy Read (`P2`):** Reading row `x` twice in `T1` returns `100` then `150` because `T2` committed in between. Allowed in `Read Committed`; prevented by `Repeatable Read / Snapshot Isolation`.
3. **Read Skew (`A5A` — Cross-Row Inconsistency):** `T1` audits `Account A` (`$100`), then `T2` transfers `$50` from `A → B` (`A=$50, B=$150`) and commits, then `T1` audits `Account B` (`$150`) — `T1` sees `$100 + $150 = $250` that **never existed at any instant**! Allowed in `Read Committed`; prevented by `Snapshot Isolation`.
4. **Lost Update (`P4`):** `T1` and `T2` both read `counter = 10` and write `11`. Allowed in `Read Committed` (and allowed on plain non-locking `SELECT` + `UPDATE` in **MySQL InnoDB `Repeatable Read`**! PostgreSQL `Repeatable Read` automatically aborts the second writer of the same row with `40001`; the rule is called First-Updater-Wins, a variant of First-Committer-Wins!).
5. **Phantom Read (`P3`):** Re-running a `WHERE` range query sees newly inserted rows. Prevented by Snapshot Isolation for read-only queries, *except* when disjoint predicate writes cause **Write Skew**!
6. **Write Skew (`A5B` — Snapshot Isolation's Blind Spot!):**
   1. Hospital rule: *"At least 1 doctor must remain on call (`COUNT(*) WHERE on_call = true >= 1`)."*
   2. Currently **both** `Ada` and `Bob` are `on_call = true` (`count = 2`).
   3. `T1` (Ada) and `T2` (Bob) start under **Snapshot Isolation**: both query `COUNT(*) = 2 >= 2`, conclude it is safe to sign off, and update **their own disjoint row** (`T1` updates `Ada = false`; `T2` updates `Bob = false`).
   4. Because `WriteSet(T1) = {Ada}` and `WriteSet(T2) = {Bob}` have **zero overlapping rows**, Snapshot Isolation's First-Committer-Wins check passes **both** transactions — leaving **`0` doctors on call**!

> **Diagram:** `write-skew` — Both checks are true, and the result is still wrong. Ada and Bob each count 2 doctors on call → Ada switches off her row, Bob switches off his row → both commit, because they changed different rows → 0 doctors on call.

```text
Example 1: The On-Call Doctors Write Skew Under Snapshot Isolation (`Repeatable Read` in Postgres!)

Initial Committed State:  doc_ada = ON,  doc_bob = ON   (Invariant: on_call_count >= 1)

  T1 (Snapshot @ t0):  SELECT count(*) WHERE on_call  --> 2 (Safe!)
  T2 (Snapshot @ t0):  SELECT count(*) WHERE on_call  --> 2 (Safe!)
  T1:                  UPDATE doctors SET on_call=false WHERE id='ada'; COMMIT; (WriteSet={ada})
  T2:                  UPDATE doctors SET on_call=false WHERE id='bob'; COMMIT; (WriteSet={bob} - Disjoint! OK!)

Final Committed State:    doc_ada = OFF, doc_bob = OFF  ==> 0 DOCTORS ON CALL! Invariant Broken!
```

> **Analogy** 🏥
>
> **Picture it — two lifeguards checking the tower mirror at the exact same second**
>
> Each lifeguard sees the *other* sitting in their chair, thinks *"Great, someone is watching the pool,"* and climbs down their own ladder simultaneously. Neither bumped into the other's ladder (**disjoint row writes**), yet the pool is now completely unguarded (**Write Skew**).

> **Interactive animation:** `t32-write-skew-and-anomalies`

```python
# Why Snapshot Isolation (Write-Write check only) misses Write Skew while Serializable catches Read-Write overlap
def si_detects_conflict(w1, w2):
    return bool(set(w1) & set(w2))


def serializable_detects_conflict(r1, w1, r2, w2):
    return bool((set(r1) & set(w2)) or (set(r2) & set(w1)) or (set(w1) & set(w2)))


r = ["doc_ada", "doc_bob"]
print(si_detects_conflict(["doc_ada"], ["doc_bob"]))                  # False  (Write Skew slips through!)
print(serializable_detects_conflict(r, ["doc_ada"], r, ["doc_bob"]))  # True   (Caught!)
```

- **Strength — Snapshot Isolation (`Repeatable Read`) gives zero-lock consistent multi-query reports.** Financial end-of-day `SELECT` reports see one frozen instant without blocking live checkouts.
- **Strength — Two easy fixes for Write Skew.** Either run those transactions at **`ISOLATION LEVEL SERIALIZABLE`**, or **materialize a conflict row** (lock the parent `shifts(shift_date)` row with `SELECT ... FOR UPDATE` so `T1` and `T2` collide on the shift row!).
- **Weakness — Cross-engine naming confusion.** `"Repeatable Read"` means First-Committer-Wins Snapshot Isolation in PostgreSQL, versus MVCC reads + Next-Key 2PL writes (which still permits read-then-write Lost Updates unless `FOR UPDATE` is used!) in MySQL InnoDB!

> **Warning**
>
> Uniqueness-like business rules enforced purely by `SELECT COUNT(*) ...` before `INSERT` (such as *"a user can hold at most 3 active API keys"* or *"no double-booked meeting room 2:00–3:00 PM"*) are **textbook Write-Skew targets** under both `Read Committed` and `Repeatable Read`! Enforce them with `SERIALIZABLE`, a GiST exclusion constraint, or locking the parent `users` / `rooms` row (`FOR UPDATE`).

#### Run It Yourself: Same Steps, Two Isolation Levels (PostgreSQL)

Open two `psql` windows, A and B, and run the lines in this order:

```sql
A: BEGIN ISOLATION LEVEL REPEATABLE READ;
B: BEGIN ISOLATION LEVEL REPEATABLE READ;
A: SELECT count(*) FROM doctors WHERE on_call;                    -- 2
B: SELECT count(*) FROM doctors WHERE on_call;                    -- 2
A: UPDATE doctors SET on_call = false WHERE name = 'ada';
B: UPDATE doctors SET on_call = false WHERE name = 'bob';
A: COMMIT;
B: COMMIT;
-- REPEATABLE READ:  both commit. SELECT count(*) ... gives 0. The rule is broken, and nobody got an error.
-- SERIALIZABLE:     B gets  ERROR:  could not serialize access due to read/write dependencies among transactions
--                   (SQLSTATE 40001). One doctor stays on call.
```

If both windows update the **same** row instead, `REPEATABLE READ` also reports `40001` ("due to concurrent update"). `READ COMMITTED` waits, continues with the new row version, and gives no error.

#### Isolation Names Are Not the Same Everywhere

1. **PostgreSQL:** `REPEATABLE READ` is snapshot isolation. `READ UNCOMMITTED` behaves like `READ COMMITTED`.
2. **MySQL InnoDB:** plain `SELECT` reads a snapshot, but `UPDATE` and `SELECT ... FOR UPDATE` read the **newest** row. One transaction can therefore see two different states, and lost updates are possible. MariaDB has a setting for stricter behaviour, `innodb_snapshot_isolation`.
3. **Oracle:** `SERIALIZABLE` is really snapshot isolation, so write skew is possible.
4. **SQL Server:** the default `READ COMMITTED` uses locks, so readers can block writers, unless `READ_COMMITTED_SNAPSHOT` is on.
5. **Rule:** do not trust the name. Write a small test like the one above for the engine that you use.

### Questions

1. Catching Disjoint-Row Write Skew: Snapshot Isolation vs Read/Write Conflict Serialization

```text
Scenario: `T1` and `T2` both read `["doc_ada", "doc_bob"]`; `T1` writes `["doc_ada"]` and `T2` writes `["doc_bob"]`.
Compare whether Snapshot Isolation's write-set intersection detects the anomaly vs Serializable read-write conflict detection.
```

#### 1. Baseline: Snapshot Isolation Write-Write Intersection (`W1 ∩ W2`) **`False` — Commits Broken State!**

Checking only `W1 ∩ W2` sees `{"doc_ada"} ∩ {"doc_bob"} == ∅` and lets both doctors leave simultaneously.

```python
def si_conflict(w1, w2):
    return len(set(w1) & set(w2)) > 0


print(si_conflict(["doc_ada"], ["doc_bob"]))  # False
```

```javascript
function siConflict(w1, w2) {
    const s2 = new Set(w2);
    return w1.some((k) => s2.has(k));
}

console.log(siConflict(["doc_ada"], ["doc_bob"])); // false
```

#### 2. Optimal: Serializable Read-Write Dependency Intersection (`(R1 ∩ W2) ∪ (R2 ∩ W1)`) **`True` — Aborts Second Committer!**

Because `T1` read `doc_bob` (which `T2` wrote) *and* `T2` read `doc_ada` (which `T1` wrote), a bidirectional `rw` cycle exists and one transaction must abort & retry.

```python
def serializable_conflict(r1, w1, r2, w2):
    s_r1, s_w1, s_r2, s_w2 = set(r1), set(w1), set(r2), set(w2)
    return bool((s_r1 & s_w2) or (s_r2 & s_w1) or (s_w1 & s_w2))


r = ["doc_ada", "doc_bob"]
print(serializable_conflict(r, ["doc_ada"], r, ["doc_bob"]))  # True
```

```javascript
function serializableConflict(r1, w1, r2, w2) {
    const hasOverlap = (a, b) => { const sb = new Set(b); return a.some((x) => sb.has(x)); };
    return hasOverlap(r1, w2) || hasOverlap(r2, w1) || hasOverlap(w1, w2);
}

const r = ["doc_ada", "doc_bob"];
console.log(serializableConflict(r, ["doc_ada"], r, ["doc_bob"])); // true
```

> **Interactive animation:** `q32-write-skew-doctors`

2. Eliminating Mid-Transfer Read Skew on Multi-Statement Financial Audits

```text
Scenario: Accounts `A` and `B` start at `(100, 100)` (`total = 200`). Auditor `T_audit` reads `A`, then
`T_xfer` moves `50` from `A -> B` (`(50, 150)`) and commits, then `T_audit` reads `B`.
Compare the total observed by `T_audit` under `Read Committed` vs `Repeatable Read` (transaction snapshot).
```

#### 1. Baseline: `Read Committed` (Fresh Snapshot Per Statement) **Observes Impossible `$250`!**

Statement 1 sees pre-transfer `A = 100`; Statement 2 takes a *new* snapshot after `T_xfer` committed and sees post-transfer `B = 150`.

```python
def audit_read_committed(pre_state, post_state):
    read_a = pre_state["A"]   # Statement 1 snapshot (before T_xfer commit)
    read_b = post_state["B"]  # Statement 2 snapshot (after T_xfer commit)
    return read_a + read_b


print(audit_read_committed({"A": 100, "B": 100}, {"A": 50, "B": 150}))  # 250
```

```javascript
function auditReadCommitted(preState, postState) {
    return preState.A + postState.B;
}

console.log(auditReadCommitted({ A: 100, B: 100 }, { A: 50, B: 150 })); // 250
```

#### 2. Optimal: `Repeatable Read` (Single Pinpoint Snapshot Across Entire Transaction) **Observes Exact `$200`!**

Pinning one snapshot at the transaction's first query reads both `A` and `B` from the exact same logical point in time.

```python
def audit_repeatable_read(tx_start_snapshot, _post_state):
    return tx_start_snapshot["A"] + tx_start_snapshot["B"]


print(audit_repeatable_read({"A": 100, "B": 100}, {"A": 50, "B": 150}))  # 200
```

```javascript
function auditRepeatableRead(txStartSnapshot, _postState) {
    return txStartSnapshot.A + txStartSnapshot.B;
}

console.log(auditRepeatableRead({ A: 100, B: 100 }, { A: 50, B: 150 })); // 200
```

---

<a id="33-two-phase-locking-gap-locks-and-deadlock-graphs"></a>

## 33. Two-Phase Locking, Gap Locks & Deadlock Graphs

### Theory

- **Strict `2PL` (`SS2PL`)** `Hold Locks Until COMMIT/ROLLBACK` <!-- great -->
- **Intention Locks (`IS` / `IX`)** `O(1) Table-vs-Row Conflict Check` <!-- great -->
- **Next-Key Lock `(prev, key]`** `Seals B+Tree Gaps Against Phantoms!` <!-- great -->
- **Wait-For Graph (`WFG`)** `DFS Cycle -> Abort Cheapest Victim` <!-- great -->

Pessimistic concurrency control coordinates conflicting operations via **Strong Strict Two-Phase Locking (`SS2PL`)**: transactions acquire locks during execution (**Growing Phase**) and release all locks atomically at `COMMIT` or `ROLLBACK` (**Shrinking Phase** — preventing cascading aborts if a transaction rolls back!).

1. **Multi-Granularity Intention Locks (`IS`, `IX`, `SIX`):**
   1. Before acquiring an Exclusive (`X`) lock on Row `#42`, the lock manager stamps an **Intention Exclusive (`IX`)** lock on the parent `Table`.
   2. `IX` conflicts with table-wide `S` (`CREATE INDEX`) and `X` (`ALTER TABLE`), **never** with another transaction's `IX` on Row `#99`! Thus `ALTER TABLE` discovers active row writers in **`O(1)`** at the table node instead of inspecting 100 million row locks!
2. **Sealing Phantom Inserts — Record, Gap & Next-Key Locks (MySQL InnoDB):**
   1. Row locks on existing keys `[10, 20, 30]` alone cannot block a concurrent `INSERT` of phantom key `15` during `SELECT * FROM t WHERE k BETWEEN 12 AND 25 FOR UPDATE`!
   2. InnoDB locks **both** the index records **and** the open gaps between B+Tree entries using **Next-Key Locks** covering half-open intervals **`(10, 20]`** and **`(20, 30]`** (and the open end `(30, +∞)` when the searched range goes past the last key). Any rival `INSERT` of `15` tests whether `15 ∈ (10, 20]` using an **Insert Intention Lock**, sees the gap locked, and waits cleanly!
3. **Wait-For Graph (`WFG`) Deadlock Detection & Victim Selection:**
   1. Whenever `T_1` blocks waiting for a lock held by `T_2`, the lock manager records directed edge `T_1 → T_2`.
   2. After `deadlock_timeout` (`1s` in PostgreSQL; instant in InnoDB), a **`DFS` cycle detector** checks for cycles (`T_1 → T_2 → T_3 → T_1`). When found, InnoDB aborts the transaction that changed the **fewest rows**, so the one with the most work finishes. PostgreSQL does not compare costs: it aborts the session whose own `deadlock_timeout` check found the cycle (error `40P01`).

```text
Example 1: InnoDB Next-Key Locks Sealing Gaps on Index Keys `[10, 20, 30, 40]`

Query: `SELECT * FROM items WHERE k BETWEEN 18 AND 25 FOR UPDATE;`

B+Tree Leaf Keys:    ───[ 10 ]─────────[ 20 ]─────────[ 30 ]─────────[ 40 ]───
Locked Intervals:            (═══════════]  (═══════════]
                             Next-Key(10,20] Next-Key(20,30]

  Concurrent `INSERT k = 15` ──► falls inside `(10, 20]` ==> BLOCKED (No Phantom!)
  Concurrent `INSERT k = 35` ──► falls inside `(30, 40)` ==> ALLOWED Immediately!
```

> **Analogy** 🚧
>
> **Picture it — locking parked cars vs coning off the empty curb spaces between them**
>
> Putting wheel boots on the two cars currently parked on your block (**Record Locks**) doesn't stop a third driver from squeezing a motorcycle into the empty space between them (**Phantom Insert**). Setting traffic cones across the empty asphalt gaps too (**Next-Key / Gap Locks**) keeps the block frozen until your film shoot wraps.

> **Interactive animation:** `t33-next-key-locks-and-wfg`

```python
# Wait-For Graph DFS cycle detector selecting the lowest-undo-cost transaction victim
def pick_deadlock_victim(edges, undo_cost):
    adj = {}
    for u, v in edges:
        adj.setdefault(u, []).append(v)
    visited, stack, pos = set(), [], {}

    def dfs(u):
        visited.add(u)
        pos[u] = len(stack)
        stack.append(u)
        for v in adj.get(u, []):
            if v in pos:
                return min(stack[pos[v] :], key=lambda tx: undo_cost[tx])
            if v not in visited and (res := dfs(v)) is not None:
                return res
        stack.pop()
        del pos[u]
        return None

    for n in sorted(adj):
        if n not in visited and (v := dfs(n)) is not None:
            return v
    return None


print(pick_deadlock_victim([("T1", "T2"), ("T2", "T3"), ("T3", "T1")], {"T1": 500, "T2": 12, "T3": 180}))  # T2
```

- **Strength — Deterministic phantom protection without aborts.** Unlike optimistic SSI, `SS2PL` + Next-Key locks make concurrent writers *wait* rather than aborting under moderate contention.
- **Strength — Instantaneous `O(V + E)` deadlock breaking.** Sacrificing a 12-row transaction rescues a 500-row batch automatically.
- **Weakness — Gap-Lock Deadlocks in InnoDB!** Two transactions can **both** acquire compatible Gap Locks on `(10, 20)` (`SELECT ... WHERE k = 15 FOR UPDATE` when `15` does not exist!) and then **both** try to `INSERT 15` — deadlocking against each other's gap lock!

> **Warning**
>
> Running `SELECT ... WHERE unindexed_col = 'foo' FOR UPDATE` in MySQL InnoDB forces a full clustered-index scan and places **Next-Key Locks on EVERY SINGLE ROW AND GAP IN THE ENTIRE TABLE** — freezing all concurrent `INSERT`s across the whole table! Always verify `FOR UPDATE` predicates hit an index!

#### PostgreSQL Row Locks: Four Strengths, and Why the Weakest Matter

PostgreSQL has no gap locks; it uses `SERIALIZABLE` or constraints against phantoms. But it has four row-lock modes, from strong to weak:

1. **`FOR UPDATE`:** the row may be deleted or its key may change. It blocks everything below.
2. **`FOR NO KEY UPDATE`:** the row changes, but not its key columns. A normal `UPDATE` of other columns takes this lock.
3. **`FOR SHARE`:** nobody may change the row.
4. **`FOR KEY SHARE`:** nobody may delete the row or change its key. **Every insert of a child row with a foreign key takes this lock on the parent row.**

Only one pair is surprising: `FOR NO KEY UPDATE` and `FOR KEY SHARE` do **not** block each other. That is why an update of `customers.credit` does not stop new orders, but `SELECT ... FOR UPDATE` on the customer does (question 3).

Two options for all modes: **`NOWAIT`** fails at once when the row is locked, and **`SKIP LOCKED`** leaves the row out of the result.

### Questions

1. Detecting Cycles and Picking the Minimum-Undo-Weight Victim in a Wait-For Graph

```text
Scenario: Lock wait edges are `[("T1", "T2"), ("T2", "T3"), ("T3", "T1")]` with undo log weights
`{"T1": 500, "T2": 12, "T3": 180}`. Identify the cycle and return the lowest-cost victim to abort.
```

#### 1. Baseline: Passive `30,000 ms` Lock-Timeout Fallback **Freezes All 3 Clients for 30 Seconds!**

Without active WFG cycle detection, cyclic waits hang every contending connection until `lock_timeout` expires and kills an arbitrary waiter (often the expensive `500`-record `T1`!).

```python
def passive_timeout_ms():
    return 30000


print(passive_timeout_ms())  # 30000
```

```javascript
function passiveTimeoutMs() {
    return 30000;
}

console.log(passiveTimeoutMs()); // 30000
```

#### 2. Optimal: Directed `DFS` Back-Edge Cycle Extraction + Min-Weight Selection **Aborts `'T2'` (`cost = 12`)**

Extracting `stack[pos[v]:]` on back-edge `T3 → T1` isolates `['T1', 'T2', 'T3']` and aborts `'T2'` in milliseconds.

```python
def pick_deadlock_victim(edges, undo_cost):
    adj = {}
    for u, v in edges:
        adj.setdefault(u, []).append(v)
    visited, stack, pos = set(), [], {}

    def dfs(u):
        visited.add(u)
        pos[u] = len(stack)
        stack.append(u)
        for v in adj.get(u, []):
            if v in pos:
                return min(stack[pos[v] :], key=lambda tx: undo_cost[tx])
            if v not in visited:
                res = dfs(v)
                if res is not None:
                    return res
        stack.pop()
        del pos[u]
        return None

    for n in sorted(adj):
        if n not in visited:
            victim = dfs(n)
            if victim is not None:
                return victim
    return None


print(pick_deadlock_victim([("T1", "T2"), ("T2", "T3"), ("T3", "T1")], {"T1": 500, "T2": 12, "T3": 180}))
# T2
```

```javascript
function pickDeadlockVictim(edges, undoCost) {
    const adj = {};
    for (const [u, v] of edges) (adj[u] ??= []).push(v);
    const visited = new Set(), stack = [], pos = new Map();

    function dfs(u) {
        visited.add(u);
        pos.set(u, stack.length);
        stack.push(u);
        for (const v of adj[u] || []) {
            if (pos.has(v)) {
                const cycle = stack.slice(pos.get(v));
                return cycle.reduce((best, tx) => (undoCost[tx] < undoCost[best] ? tx : best));
            }
            if (!visited.has(v)) {
                const res = dfs(v);
                if (res !== null) return res;
            }
        }
        stack.pop();
        pos.delete(u);
        return null;
    }

    for (const n of Object.keys(adj).sort()) {
        if (!visited.has(n)) {
            const victim = dfs(n);
            if (victim !== null) return victim;
        }
    }
    return null;
}

console.log(pickDeadlockVictim([["T1", "T2"], ["T2", "T3"], ["T3", "T1"]], { T1: 500, T2: 12, T3: 180 }));
// T2
```

> **Interactive animation:** `q33-deadlock-wfg`

2. Testing Phantom-Insert Blocking Against Next-Key Half-Open Intervals

```text
Scenario: Range lock holds Next-Key intervals `[(10, 20), (20, 30)]` (representing `(10, 20]` and `(20, 30]`).
Verify whether concurrent `INSERT`s of `key = 15` and `key = 35` are blocked (`True`) or permitted (`False`).
```

#### 1. Baseline: Record-Only Locking on `{20}` **`15` Slips In Unblocked (`False`) -> Phantom Bug!**

Locking only existing key `20` leaves `15` unguarded.

```python
locked_records = {20}
print(15 in locked_records, 35 in locked_records)  # False False
```

```javascript
const lockedRecords = new Set([20]);
console.log(lockedRecords.has(15), lockedRecords.has(35)); // false false
```

#### 2. Optimal: Half-Open Next-Key Interval Test (`low < candidate <= high`) **Blocks `15` (`True`), Permits `35` (`False`)**

`15` falls inside `(10, 20]` and blocks until `COMMIT`, whereas `35` outside `(20, 30]` proceeds with zero contention.

```python
def blocked_by_next_key(intervals, candidate):
    return any(low < candidate <= high for low, high in intervals)


print(blocked_by_next_key([(10, 20), (20, 30)], 15))  # True
print(blocked_by_next_key([(10, 20), (20, 30)], 35))  # False
```

```javascript
function blockedByNextKey(intervals, candidate) {
    return intervals.some(([low, high]) => low < candidate && candidate <= high);
}

console.log(blockedByNextKey([[10, 20], [20, 30]], 15)); // true
console.log(blockedByNextKey([[10, 20], [20, 30]], 35)); // false
```

3. New Orders Hang While a Credit Check Runs: A Foreign-Key Surprise

```text
Scenario (PostgreSQL): `orders.customer_id` references `customers(id)`. A credit check runs
  BEGIN; SELECT credit FROM customers WHERE id = 1 FOR UPDATE; ...300 ms of work...; COMMIT;
During that time, INSERT INTO orders for customer 1 hangs, although the insert never touches `customers`.
Explain the wait and remove it without losing the protection of the credit value.
```

#### 1. Baseline: `FOR UPDATE` on the Parent Row **Blocks Every New Child Row**

The insert must make sure that customer 1 is not deleted in the meantime, so the foreign-key check takes `FOR KEY SHARE` on the customer row. `FOR UPDATE` means "I might delete this row or change its key", so the two locks conflict.

```sql
-- session A
BEGIN;
SELECT credit FROM customers WHERE id = 1 FOR UPDATE;
-- session B
INSERT INTO orders (id, customer_id) VALUES (1, 1);
-- waits until session A commits
```

```javascript
// Which row locks conflict in PostgreSQL (from the manual)
const conflicts = {
    "FOR KEY SHARE": ["FOR UPDATE"],
    "FOR SHARE": ["FOR NO KEY UPDATE", "FOR UPDATE"],
    "FOR NO KEY UPDATE": ["FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
    "FOR UPDATE": ["FOR KEY SHARE", "FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
};
const blocks = (held, wanted) => conflicts[wanted].includes(held);
console.log(blocks("FOR UPDATE", "FOR KEY SHARE"));        // true   <-- the insert waits
```

#### 2. Optimal: `FOR NO KEY UPDATE` **Inserts Continue, Other Credit Changes Still Wait**

The credit check does not change the primary key, so say exactly that. Two credit checks still wait for each other, but new orders do not. In our test, the insert waited for the full transaction with `FOR UPDATE` and did not wait at all with `FOR NO KEY UPDATE`.

```sql
-- session A
BEGIN;
SELECT credit FROM customers WHERE id = 1 FOR NO KEY UPDATE;
-- session B
INSERT INTO orders (id, customer_id) VALUES (1, 1);
-- INSERT 0 1      (no wait)
```

```javascript
const conflicts = {
    "FOR KEY SHARE": ["FOR UPDATE"],
    "FOR NO KEY UPDATE": ["FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
};
const blocks = (held, wanted) => conflicts[wanted].includes(held);
console.log(blocks("FOR NO KEY UPDATE", "FOR KEY SHARE"));     // false  <-- new orders are not blocked
console.log(blocks("FOR NO KEY UPDATE", "FOR NO KEY UPDATE")); // true   <-- a second credit check still waits
```

---

<a id="34-mvcc-internals-snapshots-visibility-and-vacuum"></a>

## 34. MVCC Internals: Snapshots, Visibility & Vacuum

### Theory

- **Postgres MVCC** `Append New Heap Tuple (xmin/xmax) + VACUUM` <!-- good -->
- **InnoDB MVCC** `Overwrite In-Place + Undo Chain Rollback` <!-- good -->
- **`HOT` Update (Postgres)** `Same-Page Chain (0 Index Edits!)` <!-- great -->
- **32-Bit `XID` Wraparound** `Freeze Before 2.1B Tx or Emergency Halt!` <!-- bad -->

**Multi-Version Concurrency Control (`MVCC`)** keeps multiple historical versions of modified rows so readers view a consistent point-in-time snapshot **without ever acquiring read locks** and writers update rows **without waiting on readers**. Production engines split into two physical designs:

1. **Append-Only Heap Versioning (PostgreSQL):**
   1. Every heap tuple header carries `t_xmin` (inserting `XID`), `t_xmax` (deleting/updating `XID`, or `0` if live), and `t_ctid` (forward pointer to newer version).
   2. **`UPDATE` Is Physically `DELETE + INSERT`:** Updating `balance` marks the old tuple `t_xmax = 105` and appends a brand-new tuple `t_xmin = 105`!
   3. **`HOT` (Heap-Only Tuple) Fast Path:** If **no indexed column changed** AND the new tuple fits on the **exact same `8 KB` page** (`fillfactor = 80..90` leaves headroom for this!), Postgres links old slot → new slot *inside the page* without touching **any** B+Tree index!
   4. **The Price — Bloat, `Autovacuum` & `XID` Wraparound:** Dead tuple versions sit inside heap and index pages until **no running snapshot in the entire cluster has `xmin <= dead_tuple.xmax`**, at which point `autovacuum` marks those slots reusable! Furthermore, because tuple `t_xmin` is a **`32-bit` integer** using modular circular arithmetic (`2^31 ≈ 2.14 billion` XIDs in the past, `2.14 billion` in the future), `VACUUM FREEZE` **must** stamp old committed tuples as permanently frozen before age hits `2 billion` — otherwise Postgres shuts down writes to prevent 2-billion-tx-old data from wrapping into the "future" and vanishing!
2. **In-Place Overwrite + Undo Log Chain (MySQL InnoDB, Oracle):**
   1. Clustered B+Tree leaf holds **only the latest version** in place (`DB_TRX_ID`, `DB_ROLL_PTR`), pointing backwards into a separate **Undo Tablespace** delta chain.
   2. **Trade-off:** Non-indexed `UPDATE`s never modify secondary indexes and tables don't need `VACUUM` passes (a background Purge thread drops old undo segments), **at the cost of** slow active undo replay on large `ROLLBACK`s and slower historical pointer-chasing for very old read snapshots.
3. **Exact Snapshot Tuple Visibility Rule:** At snapshot creation (`my_xid`), the engine records **`(xmin_horizon, xmax_horizon, active_xids)`** (`xmin_horizon` = lowest running XID; `xmax_horizon` = next unassigned XID; `active_xids` = XIDs currently in flight). An `xid` is **visible in snapshot** iff `xid == my_xid`, OR `(xid < xmax_horizon and xid not in active_xids and xid in committed_xids)`. A tuple `(t_xmin, t_xmax)` is visible iff **`visible(t_xmin) and not visible(t_xmax)`**!

> **Diagram:** `mvcc-versions` — An UPDATE adds a new row version, and each reader picks one. Version 1 (`100`, xmin 90, xmax 105) points to version 2 (`150`, xmin 105). A snapshot from before 105 reads 100. A snapshot from after the commit of 105 reads 150. `VACUUM` may remove version 1 when no old snapshot is left.

```text
Example 1: Snapshot Visibility at `my_xid = 105` (`xmax_horizon = 105`, `active_xids = {102}`, `committed = {100,101,103,104,106}`)

  Tuple A (xmin=101, xmax=0)   ──► 101 < 105, not active, committed ==> VISIBLE!
  Tuple B (xmin=102, xmax=0)   ──► 102 is in active_xids {102}!     ==> INVISIBLE (still uncommitted at snap!)
  Tuple C (xmin=106, xmax=0)   ──► 106 >= xmax_horizon (105)!       ==> INVISIBLE (committed AFTER snap!)
  Tuple D (xmin=100, xmax=102) ──► xmin 100 visible; deleter 102 NOT visible ==> STILL VISIBLE!
```

> **Analogy** 📸
>
> **Picture it — editing Wikipedia revisions vs overwriting a chalk slate with a photo roll**
>
> **PostgreSQL** appends a brand-new revision page on every edit and sends a janitor (`autovacuum`) at night to recycle revisions that zero open browser tabs are still reading. **InnoDB** overwrites the front page immediately while tucking a small diff card into an **Undo drawer** so anyone holding an older timestamp link can reconstruct yesterday's wording backward step-by-step.

> **Interactive animation:** `t34-mvcc-visibility-and-vacuum`

```python
# Exact PostgreSQL-style MVCC snapshot visibility predicate
def mvcc_is_visible(t_xmin, t_xmax, my_xid, xmax_horizon, active_xids, committed_xids):
    def seen(xid):
        if not xid:
            return False
        if xid == my_xid:
            return True
        return xid < xmax_horizon and xid not in active_xids and xid in committed_xids

    return seen(t_xmin) and not seen(t_xmax)


snap = (105, 105, {102}, {100, 101, 103, 104, 106})
print(mvcc_is_visible(101, 0, *snap), mvcc_is_visible(102, 0, *snap), mvcc_is_visible(100, 102, *snap))
# True False True
```

- **Strength — Zero read-write lock contention.** Analytics queries and high-rate OLTP writes run concurrently on the same rows without blocking.
- **Strength — Hint bits eliminate repeated `pg_xact` lookups.** The first reader that checks commit status stamps `HEAP_XMIN_COMMITTED` directly onto the tuple's `t_infomask` so subsequent readers verify visibility in 1 CPU cycle!
- **Weakness — `VACUUM` vs `VACUUM FULL` trap.** Standard `VACUUM` reclaims dead slots *for future inserts inside the table* without shrinking OS file size or locking readers; `VACUUM FULL` rewrites the entire table under an **`ACCESS EXCLUSIVE` lock** (taking the table offline! Use `pg_repack` online instead!).

> **Warning**
>
> **One leaked transaction** (`idle in transaction` from a developer laptop psql console, or a stuck logical replication slot!) pins `oldest_active_xmin` across the **entire PostgreSQL database** — preventing `autovacuum` from reclaiming dead tuples on *every* hot table until bloat explodes 10×! Monitor `age(datfrozenxid)` and `pg_stat_activity` `backend_xmin` continuously.

#### Measured: HOT Updates

10,000 accounts, 500 of them updated, once before and once after creating an index on the changed column:

```sql
CREATE TABLE acct (id int PRIMARY KEY, email text, seen_at int) WITH (fillfactor = 80);
UPDATE acct SET seen_at = seen_at + 1 WHERE id % 20 = 0;
SELECT n_tup_upd, n_tup_hot_upd FROM pg_stat_user_tables WHERE relname = 'acct';
-- 500|500      <-- all HOT: no index was touched

CREATE INDEX acct_seen ON acct (seen_at);
UPDATE acct SET seen_at = seen_at + 1 WHERE id % 20 = 1;
-- 1000|500     <-- the next 500 updates: none was HOT
```

One index on a column such as `last_seen_at` or `updated_at` makes every update more expensive for **all** indexes of the table. Check `n_tup_hot_upd / n_tup_upd` on your busiest tables.

#### Giving Disk Space Back

1. **`VACUUM`** makes space reusable inside the table. The file does not get smaller, except when the last pages are empty.
2. **`REPACK (CONCURRENTLY)` (PostgreSQL 19)** writes a new, compact copy of the table while reads and writes continue. It needs an exclusive lock only for a short moment at the end, and free disk space for the copy.
3. **`pg_repack`** is the extension that does the same job in older versions.
4. **`VACUUM FULL`** (now the same as plain `REPACK`) blocks everything during the whole rewrite.

```sql
-- PostgreSQL 19: 200,000 rows, 90% of them deleted
VACUUM bloat;
SELECT pg_size_pretty(pg_relation_size('bloat'));   -- 46 MB
REPACK (CONCURRENTLY) bloat;
SELECT pg_size_pretty(pg_relation_size('bloat'));   -- 5120 kB
```

### Questions

1. Implementing Exact MVCC Snapshot Visibility (`xmin`, `xmax`, `active_xids`)

```text
Scenario: Reader `my_xid = 105` takes snapshot `(xmax_horizon = 105, active = {102}, committed = {100, 101, 103, 104, 106})`.
Evaluate visibility of 4 tuples: `(101, 0)`, `(102, 0)`, `(106, 0)`, and `(100, 102)`.
Contrast with a buggy naive `xmin <= my_xid` rule.
```

#### 1. Baseline: Naive `xmin <= my_xid and xmax == 0` Check **Dirty-Reads Active `102` & Hides `(100, 102)`!**

Comparing integer IDs alone cannot tell that `102 < 105` was still uncommitted when `105`'s snapshot began!

```python
def buggy_visible(t_xmin, t_xmax, my_xid):
    return t_xmin <= my_xid and not t_xmax


print([buggy_visible(a, b, 105) for a, b in [(101, 0), (102, 0), (106, 0), (100, 102)]])
# [True, True, False, False]  <-- Bug on (102, 0) and (100, 102)!
```

```javascript
function buggyVisible(tXmin, tXmax, myXid) {
    return tXmin <= myXid && !tXmax;
}

console.log([[101, 0], [102, 0], [106, 0], [100, 102]].map(([a, b]) => buggyVisible(a, b, 105)));
// [ true, true, false, false ]
```

#### 2. Optimal: Full `(xmax_horizon, active_xids, committed_xids)` Snapshot Check **`[True, False, False, True]`**

`102` is excluded from seen commits because `102 ∈ active_xids`, hiding `(102, 0)` and keeping `(100, 102)` visible!

```python
def mvcc_is_visible(t_xmin, t_xmax, my_xid, xmax_horizon, active_xids, committed_xids):
    def seen(xid):
        if not xid:
            return False
        if xid == my_xid:
            return True
        return xid < xmax_horizon and xid not in active_xids and xid in committed_xids

    return seen(t_xmin) and not seen(t_xmax)


snap = (105, 105, {102}, {100, 101, 103, 104, 106})
print([mvcc_is_visible(a, b, *snap) for a, b in [(101, 0), (102, 0), (106, 0), (100, 102)]])
# [True, False, False, True]
```

```javascript
function mvccIsVisible(tXmin, tXmax, myXid, xmaxHorizon, activeXids, committedXids) {
    const seen = (xid) => {
        if (!xid) return false;
        if (xid === myXid) return true;
        return xid < xmaxHorizon && !activeXids.has(xid) && committedXids.has(xid);
    };
    return seen(tXmin) && !seen(tXmax);
}

const active = new Set([102]);
const committed = new Set([100, 101, 103, 104, 106]);
console.log([[101, 0], [102, 0], [106, 0], [100, 102]].map(([a, b]) => mvccIsVisible(a, b, 105, 105, active, committed)));
// [ true, false, false, true ]
```

> **Interactive animation:** `q34-mvcc-snapshot-rule`

2. Demonstrating How One Leaked Old Snapshot (`xmin = 105`) Blocks `VACUUM` Reclamation

```text
Scenario: Dead tuples were deleted at `xmax` values `[110, 125, 140, 155]`.
  - While an idle session holds snapshot `xmin = 105` alongside current traffic (`160`), which dead tuples can `VACUUM` reclaim?
  - Once `idle_in_transaction_session_timeout` kills session `105` (leaving horizon `160`), which dead tuples reclaim?
```

#### 1. Baseline: Leaked Idle Session Holding `xmin = 105` Open **`[]` (`0` Dead Tuples Reclaimable!)**

Because session `105` could wake up at any moment and run a `SELECT` needing versions deleted at `110..155`, `VACUUM` must leave **all 4 dead tuples** untouched!

```python
def vacuum_reclaimable(dead_xmaxes, active_snapshot_xmins):
    horizon = min(active_snapshot_xmins)
    return [x for x in dead_xmaxes if x < horizon]


print(vacuum_reclaimable([110, 125, 140, 155], [105, 160]))  # []
```

```javascript
function vacuumReclaimable(deadXmaxes, activeSnapshotXmins) {
    const horizon = Math.min(...activeSnapshotXmins);
    return deadXmaxes.filter((x) => x < horizon);
}

console.log(vacuumReclaimable([110, 125, 140, 155], [105, 160])); // []
```

#### 2. Optimal: Terminating Idle Session Advances Horizon to `160` **Reclaims All 4 (`[110, 125, 140, 155]`)**

Enforcing `idle_in_transaction_session_timeout = '15s'` unblocks `oldest_xmin`, letting `autovacuum` recycle dead slots immediately.

```python
def vacuum_reclaimable(dead_xmaxes, active_snapshot_xmins):
    horizon = min(active_snapshot_xmins)
    return [x for x in dead_xmaxes if x < horizon]


print(vacuum_reclaimable([110, 125, 140, 155], [160]))  # [110, 125, 140, 155]
```

```javascript
function vacuumReclaimable(deadXmaxes, activeSnapshotXmins) {
    const horizon = Math.min(...activeSnapshotXmins);
    return deadXmaxes.filter((x) => x < horizon);
}

console.log(vacuumReclaimable([110, 125, 140, 155], [160])); // [ 110, 125, 140, 155 ]
```

---

<a id="35-serializable-isolation-ssi-occ-and-deterministic-execution"></a>

## 35. Serializable Isolation: SSI, OCC & Deterministic Execution

### Theory

- **`OCC` (Kung-Robinson)** `Read -> Validate ReadSet -> Write` <!-- ok -->
- **`SSI` (Postgres Serializable)** `MVCC + SIREAD rw-Antidependency Check` <!-- great -->
- **`SSI` Reader Blocking** `ZERO! (Readers Never Wait on Writers)` <!-- great -->
- **`SQLSTATE 40001`** `Mandatory Whole-Transaction Client Retry` <!-- good -->

For 35 years textbooks taught that `SERIALIZABLE` required heavy **Strict 2PL** (blocking readers behind writers and writers behind readers). Modern databases deliver true `SERIALIZABLE` throughput via three lock-avoiding designs:

1. **Optimistic Concurrency Control (`OCC`):** Transactions read without locks into a private write buffer, enter a brief serialized **Validation Phase** checking whether any concurrently committed transaction modified their `ReadSet`, and either commit or abort & retry. Low overhead when conflicts are rare; thrashes CPU when hot keys collide.
2. **Serializable Snapshot Isolation (`SSI` — Cahill, Röhm & Fekete 2008; PostgreSQL 9.1+):**
   1. Runs normal non-blocking MVCC Snapshot Isolation while recording non-blocking **`SIREAD` predicate locks** in RAM (even after a transaction commits, until concurrent overlapping snapshots finish!).
   2. Tracks **`rw-antidependency` edges (`T_reader --rw--> T_writer`)**: `T_reader` read an older snapshot before seeing `T_writer`'s concurrent overwrite (so in any equivalent serial schedule, `T_reader` *must* precede `T_writer`!).
   3. **Cahill's Theorem:** Every serialization anomaly under Snapshot Isolation produces a **pivot transaction `T_pivot`** with **both an incoming `rw` edge and an outgoing `rw` edge (`T_1 --rw--> T_pivot --rw--> T_3`)** (in 2-doctor Write Skew, `T_1 --rw--> T_2 --rw--> T_1`, so both are pivots!).
   4. Rather than running expensive global cycle detection, `SSI` simply aborts a transaction (`SQLSTATE 40001: could not serialize access`) whenever that `in-rw + out-rw` dangerous structure forms — trading occasional conservative false-positive aborts for **zero reader blocking**!
3. **Deterministic Pre-Ordered Execution (Calvin, VoltDB):** Sequencer assigns a deterministic global order to transaction inputs *before* execution (requiring all read/write keys to be known upfront or via reconnaissance reads — zero interactive client pauses!), allowing partitioned single-threaded workers to execute serially at millions of TPS with **zero lock manager and zero `2PC` aborts**!

```text
Example 1: How `SSI` Catches On-Call Doctors Write Skew Without Blocking Either `SELECT`

  T1 reads Bob=ON  (SIREAD on Bob)
  T2 reads Ada=ON  (SIREAD on Ada)
  T1 writes Ada=OFF ──► Overwrites T2's SIREAD on Ada ==> creates edge: T2 --rw--> T1
  T2 writes Bob=OFF ──► Overwrites T1's SIREAD on Bob ==> creates edge: T1 --rw--> T2

  Dangerous Pivot Detected! `T2` now has BOTH incoming rw (`T1->T2`) AND outgoing rw (`T2->T1`)!
  ==> Engine aborts T2 with `SQLSTATE 40001`; T2 retries against T1's committed state, sees 1 doctor left, and halts safely!
```

> **Analogy** 🚦
>
> **Picture it — a roundabout with collision sensors (`SSI`) vs a four-way red light (`2PL`)**
>
> **`2PL`** stops every car at a red light even when the intersection is empty. **`SSI`** lets every car glide through without slowing down, keeping lightweight radar on lane crossings and tapping the brakes on **one** car (`40001` retry) only when two trajectories actually cross into a paradox.

> **Interactive animation:** `t35-ssi-rw-antidependency`

```python
# Cahill SSI dangerous-structure detector: any transaction with BOTH incoming and outgoing rw-antidependencies
def ssi_dangerous_pivots(rw_edges):
    has_incoming_rw = {writer for _, writer in rw_edges}
    has_outgoing_rw = {reader for reader, _ in rw_edges}
    return sorted(has_incoming_rw & has_outgoing_rw)


# Doctors Write Skew produces T1 --rw--> T2 and T2 --rw--> T1
print(ssi_dangerous_pivots([("T1", "T2"), ("T2", "T1")]))  # ['T1', 'T2']
```

- **Strength — Read-only `SERIALIZABLE DEFERRABLE` transactions in PostgreSQL.** Marking a long backup/analytics report `BEGIN ISOLATION LEVEL SERIALIZABLE READ ONLY DEFERRABLE` waits once at startup for a clean snapshot and then runs with **zero `SIREAD` overhead and zero `40001` abort risk**!
- **Strength — Eliminates subtle domain bugs without manual `FOR UPDATE` reasoning.** Complex multi-table financial invariants hold automatically.
- **Weakness — Mandatory application retry wrapper.** Any code switching to `Repeatable Read` or `Serializable` **without** wrapping the **entire transaction function** in a `40001` retry loop will surface `500 Internal Server Error`s to end users under concurrency!

> **Warning**
>
> Never retry a `SQLSTATE 40001` error by re-running *only the failed `UPDATE` statement*! Re-running the `UPDATE` over stale variables read from the old aborted snapshot re-commits the exact Lost Update or Write Skew that `SSI` just saved you from! Always roll back and re-invoke the **entire unit-of-work closure** from `BEGIN` (and never trigger non-idempotent external side effects inside that retry closure!).

### Questions

1. Detecting `SSI` Pivot Transactions From `rw-Antidependency` Edges

```text
Scenario: Given recorded `rw-antidependency` edges `(reader_tx, writer_tx)`, return all pivot transactions
exhibiting Cahill's dangerous `in-rw` + `out-rw` structure.
Test on Write Skew `[("T1", "T2"), ("T2", "T1")]` and a harmless serial chain `[("T1", "T2")]`.
```

#### 1. Baseline: Ignoring `rw` Antidependencies (Plain Snapshot Isolation) **Flags `[]` on Write Skew!**

Without `SIREAD` tracking, disjoint updates produce zero `ww` write conflicts and commit corrupted invariants.

```python
def plain_si_pivots(_rw_edges):
    return []


print(plain_si_pivots([("T1", "T2"), ("T2", "T1")]))  # []
```

```javascript
function plainSiPivots(_rwEdges) {
    return [];
}

console.log(plainSiPivots([["T1", "T2"], ["T2", "T1"]])); // []
```

#### 2. Optimal: Intersect Transactions Having Incoming `rw` and Outgoing `rw` **Flags `['T1', 'T2']` vs `[]`**

Single `rw` edge `[("T1", "T2")]` is completely serializable (`T1` before `T2` → `[]`), whereas Write Skew `[("T1", "T2"), ("T2", "T1")]` flags `['T1', 'T2']` immediately!

```python
def ssi_dangerous_pivots(rw_edges):
    incoming = {w for _, w in rw_edges}
    outgoing = {r for r, _ in rw_edges}
    return sorted(incoming & outgoing)


print(ssi_dangerous_pivots([("T1", "T2"), ("T2", "T1")]))  # ['T1', 'T2']
print(ssi_dangerous_pivots([("T1", "T2")]))                # []
```

```javascript
function ssiDangerousPivots(rwEdges) {
    const incoming = new Set(rwEdges.map(([, w]) => w));
    const outgoing = new Set(rwEdges.map(([r]) => r));
    return [...incoming].filter((tx) => outgoing.has(tx)).sort();
}

console.log(ssiDangerousPivots([["T1", "T2"], ["T2", "T1"]])); // [ 'T1', 'T2' ]
console.log(ssiDangerousPivots([["T1", "T2"]]));               // []
```

> **Interactive animation:** `q35-ssi-pivot-detector`

2. Implementing a Whole-Transaction `SQLSTATE 40001` Serialization Retry Wrapper

```text
Scenario: Wrap a transactional unit-of-work closure `tx_fn(attempt)` so transient `SerializationError` (`40001`)
aborts on attempts `1` and `2` cleanly re-run the entire closure from scratch and succeed on attempt `3`.
```

#### 1. Baseline: Unwrapped Execution Raising Raw `40001` to HTTP Client **Unhandled `500` Failure on Contention**

Treating transient `40001` serialization conflicts as fatal errors breaks concurrent callers needlessly.

```python
class SerializationError(Exception):
    sqlstate = "40001"


def flaky_tx(attempt):
    if attempt < 3:
        raise SerializationError("could not serialize access due to read/write dependencies")
    return f"ok_on_try_{attempt}"


try:
    flaky_tx(1)
except SerializationError as err:
    print(err.sqlstate)  # 40001
```

```javascript
class SerializationError extends Error {
    constructor(msg) { super(msg); this.sqlstate = "40001"; }
}

function flakyTx(attempt) {
    if (attempt < 3) throw new SerializationError("could not serialize access");
    return `ok_on_try_${attempt}`;
}

try { flakyTx(1); } catch (err) { console.log(err.sqlstate); } // 40001
```

#### 2. Optimal: Bounded Whole-Closure Retry Loop (`40001` / `40P01` Deadlock) **Succeeds Cleanly (`ok_on_try_3`)**

Re-executing the entire pure DB closure from `BEGIN` reads fresh committed state and completes transparently. A deadlock victim (`40P01`) is safe to retry in the same way. Production code also waits a short random time between tries (see the real driver version in the next question).

```python
RETRYABLE = {"40001", "40P01"}  # serialization failure, deadlock detected


class SerializationError(Exception):
    sqlstate = "40001"


def run_serializable_tx(tx_fn, max_retries=4):
    for attempt in range(1, max_retries + 1):
        try:
            return tx_fn(attempt)
        except Exception as err:
            if getattr(err, "sqlstate", None) not in RETRYABLE or attempt == max_retries:
                raise
    return None


def flaky_tx(attempt):
    if attempt < 3:
        raise SerializationError("40001")
    return f"ok_on_try_{attempt}"


print(run_serializable_tx(flaky_tx))  # ok_on_try_3
```

```javascript
class SerializationError extends Error {
    constructor(msg) { super(msg); this.sqlstate = "40001"; }
}

const RETRYABLE = new Set(["40001", "40P01"]); // serialization failure, deadlock detected

function runSerializableTx(txFn, maxRetries = 4) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return txFn(attempt);
        } catch (err) {
            if (!RETRYABLE.has(err.sqlstate) || attempt === maxRetries) throw err;
        }
    }
    return null;
}

console.log(runSerializableTx((a) => { if (a < 3) throw new SerializationError("40001"); return `ok_on_try_${a}`; }));
// ok_on_try_3
```

3. A Real Retry Wrapper: `SERIALIZABLE` With `node-postgres`

```text
Scenario: Ada and Bob press "leave on-call duty" at the same moment. The rule "at least one doctor stays"
must hold. Use SERIALIZABLE, and write a helper that retries with a fresh transaction, waits a random time
between tries, and never retries errors that will not go away (such as a CHECK violation).
```

#### 1. Baseline: `SERIALIZABLE` Without Retry **Bob Gets a `500` Error**

The database does its job: it stops one of the two transactions with `40001`. The application must treat this as "please try again", not as a crash.

```sql
-- session B, after session A has committed
UPDATE doctors SET on_call = false WHERE name = 'bob';
-- ERROR:  could not serialize access due to read/write dependencies among transactions
-- HINT:  The transaction might succeed if retried.
```

#### 2. Optimal: Retry the Whole Function With a New Snapshot **`ada left`, `bob must stay`**

On the second try, Bob's transaction reads the new state, sees only one doctor, and takes the other branch. This is why the **whole function** must run again, not only the failed `UPDATE`.

```javascript
// npm install pg     (tested with PostgreSQL 19)
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withSerializable(fn, maxTries = 5) {
    for (let attempt = 1; ; attempt++) {
        const client = await pool.connect();
        try {
            await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
            const result = await fn(client);
            await client.query("COMMIT");          // 40001 can also appear here, so it is inside the try
            return { result, attempt };
        } catch (err) {
            await client.query("ROLLBACK").catch(() => {});
            const transient = err.code === "40001" || err.code === "40P01";
            if (!transient || attempt >= maxTries) throw err;
        } finally {
            client.release();
        }
        await sleep(Math.random() * 20 * 2 ** attempt); // random wait, so the same two do not collide again
    }
}

const leaveDuty = (name) => withSerializable(async (client) => {
    const { rows } = await client.query("SELECT count(*)::int AS n FROM doctors WHERE on_call");
    await sleep(50); // makes the overlap certain in this demo
    if (rows[0].n < 2) return `${name} must stay`;
    await client.query("UPDATE doctors SET on_call = false WHERE name = $1", [name]);
    return `${name} left`;
});

async function main() {
    // doctors: ('ada', true), ('bob', true)
    console.log(await Promise.all([leaveDuty("ada"), leaveDuty("bob")]));
    // [
    //   { result: 'ada left', attempt: 1 },
    //   { result: 'bob must stay', attempt: 2 }
    // ]      (sometimes Bob wins and Ada must stay)
    await pool.end();
}
main();
```

---

<a id="unit-7"></a>

## Unit 7 — Distributed Databases, Replication, Sharding & Consensus

How database clusters replicate across nodes and regions, trade latency against durability in quorums, resolve concurrent conflicts with Version Vectors and CRDTs, partition petabytes via Consistent Hashing, coordinate cross-shard writes with `2PC`, Sagas, and Outboxes, reach consensus via Raft, and power modern Distributed SQL and Lakehouse architectures.

---

<a id="36-single-leader-replication-slots-and-failover"></a>

## 36. Single-Leader Replication, Slots & Failover

### Theory

- **Physical WAL Streaming** `Byte-Exact Page Deltas (Same Version)` <!-- good -->
- **Logical Replication** `Decoded Row Events (Upgrades & CDC)` <!-- great -->
- **Semi-Sync (`1` Sync + Async)** `0 Data Loss + Low Commit Tail` <!-- great -->
- **Orphaned Replication Slot** `Retains Unbounded WAL -> Disk Full!` <!-- bad -->

In **Single-Leader (Primary-Replica) Replication**, every write (`INSERT`, `UPDATE`, `DELETE`, `DDL`) lands on **one Primary**, which streams a log of changes to one or more **Read Replicas**:

1. **Physical Streaming vs Logical Replication:**
   1. **Physical WAL Streaming:** Ships exact `8 KB` byte-offset page deltas and B+Tree splits. Ultra-fast and exact for High-Availability (`HA`) standbys, **but** requires identical CPU endianness and major DB version, and cannot replicate a subset of tables.
   2. **Logical Replication (`Publication / Subscription`, MySQL `ROW` binlog):** Decodes WAL into logical row tuples `(table, op, old_row, new_row)`. Enables **zero-downtime major-version upgrades** (e.g. PostgreSQL 16 → 19!), selective table replication, and Change Data Capture (`CDC`).
2. **Synchronous vs Semi-Synchronous vs Asynchronous Commit:**
   1. **Pure Async (Default):** Primary returns `COMMIT OK` as soon as *local* WAL `fsync`s (`~1 ms`). Fast and resilient if all replicas go down, **but** if the Primary's NVMe catches fire before shipping the last `200 ms` of WAL, promoted standby loses committed transactions!
   2. **Semi-Synchronous (`synchronous_standby_names = 'FIRST 1 (s1, s2)'`):** Primary waits until **at least `1` standby** has flushed the WAL (`synchronous_commit = on`; the weaker `remote_write` waits only until the standby's OS has it) while remaining standbys stream asynchronously — **zero data loss on single-node crash** without halting if one standby reboots!
3. **Async Replica Read Anomalies & `LSN` Causal Routing:**
   1. **Read-Your-Writes Violation:** User saves a new bio on Primary (`commit_lsn = 920`), refreshes page `10 ms` later, and hits lagging Replica #1 (`replay_lsn = 890`) — seeing their old bio and thinking save failed! **Fix:** Stamp `last_write_lsn = 920` in the user's session cookie/JWT and route reads only to replicas with `replay_lsn >= 920` (falling back to Primary otherwise!).
   2. **Monotonic Reads Violation:** Refreshing twice hits `rep_2` (`lsn 925`) then lagging `rep_1` (`lsn 890`), making comments appear to **travel backward in time**! Fix by pinning a user session to sticky replica affinity or tracking `max_seen_lsn`.
4. **Failover Split-Brain & Monotonic Fencing Tokens:** When a Primary freezes for 15 seconds (network partition or GC/kernel stall) and an orchestrator (**Patroni / etcd / Consul**) promotes Standby #2 as the new Primary (**Epoch `2`**), the old Primary (**Epoch `1`**) eventually wakes up still believing it is Leader (**Split-Brain**!). Every shared resource / storage node must enforce **monotonic fencing tokens (`epoch >= max_seen_epoch`)**, rejecting zombie writes from Epoch `1`!

> **Diagram:** `replica-lsn-routing` — Send the read to a replica that has seen your write. The write returns LSN 920 → replica 1 is at 890 (too old, skipped) → replica 2 is at 925 (used) → if no replica is ready, read from the primary.

```text
Example 1: Session `last_write_lsn` Routing Eliminating Read-Your-Writes Lag

  1. User writes bio ──► Primary commits at `LSN = 920` (returns token `min_lsn=920` to client)
  2. Client immediately GETs profile (`min_lsn = 920`):
       ├── Replica 1 (`replay_lsn = 890 < 920`)  ──► SKIPPED! (Still 30 LSNs behind)
       └── Replica 2 (`replay_lsn = 925 >= 920`) ──► SERVED!  (Caught up & offloads Primary!)
```

> **Analogy** 📡
>
> **Picture it — live court stenographer (`Primary`) and closed-caption screens (`Replicas`)**
>
> Only the judge and stenographer in Courtroom A can enter testimony into the official record (**Single Leader**). Overflow rooms watch live caption screens lagging `0.5 seconds` behind (**Async Replicas**). If an attorney just spoke sentence `#920` and walks into an overflow room, checking the corner counter (`replay_lsn >= 920`) guarantees they never read a screen still stuck on sentence `#890`.

> **Interactive animation:** `t36-single-leader-replication`

```python
# Session-LSN causal read router guaranteeing Read-Your-Writes across async replicas
def pick_read_target(user_last_write_lsn, replicas):
    caught_up = [name for name, replay_lsn in replicas if replay_lsn >= user_last_write_lsn]
    return caught_up[0] if caught_up else "primary"


replicas = [("rep_1", 890), ("rep_2", 925)]
print(pick_read_target(920, replicas))  # rep_2
print(pick_read_target(950, replicas))  # primary
```

- **Strength — Simple conflict-free write serialization.** Having one leader per shard means `UNIQUE` constraints, serial sequences, and `FOR UPDATE` row locks work locally without WAN consensus on every read.
- **Strength — Linear read-scaling (`5–15` read replicas).** Read-heavy `95%-SELECT` workloads scale horizontally across standbys.
- **Weakness — Orphaned Replication Slots fill primary disks (`ENOSPC`).** A replication slot (`pg_replication_slots`) forbids the Primary from deleting WAL segments unconsumed by that slot; if a Debezium CDC consumer dies on Friday night without `max_slot_wal_keep_size` configured, WAL fills `100%` of disk by Sunday and crashes the Primary!

> **Warning**
>
> Long analytical queries running on a PostgreSQL physical Hot Standby can **conflict with incoming WAL replay of `VACUUM` dead-tuple cleanup** on the Primary — causing Postgres either to pause replication replay or **cancel the replica query (`ERROR: canceling statement due to conflict with recovery`)**! Tune `max_standby_streaming_delay` or enable `hot_standby_feedback = on` (with strict bloat monitoring!).

#### `WAIT FOR LSN`: Read-Your-Writes Built Into PostgreSQL 19

Until version 18, the application had to compare LSNs itself, as in Example 1. Version 19 adds a command that lets the **replica wait** until it has replayed your write:

```sql
-- on the primary, directly after your COMMIT
SELECT pg_current_wal_lsn();
-- 0/48CE20A8

-- on the replica, before the read
WAIT FOR LSN '0/48CE20A8' WITH (TIMEOUT '500ms', NO_THROW);
-- success      <-- the change is visible here now
-- timeout      <-- still behind: read from the primary instead
SELECT bio FROM profiles WHERE id = 1;
```

1. Without `NO_THROW`, a timeout is an error (`timed out while waiting for target LSN ... to be replayed`).
2. Keep the LSN in the user's session or cookie, and only for a few seconds after a write. Most reads then need no waiting.
3. Run it before the read. In a `REPEATABLE READ` transaction it must come before the first query, because the first query fixes the snapshot.

#### Logical Replication: What It Does Not Copy

People plan a major upgrade with logical replication and find these gaps in the last hour:

1. **Table definitions (DDL).** Create the schema on the target first, and stop schema changes during the move.
2. **Sequences.** Before PostgreSQL 19 they stay at their old value, so the first insert after the switch fails with a duplicate key. Set them by hand (`setval`), or publish them with `ALL SEQUENCES` in version 19.
3. **Tables without a primary key.** `UPDATE` and `DELETE` need a replica identity. `REPLICA IDENTITY FULL` works, but it is slow on big tables.
4. **Slots after a failover.** Before version 17, a logical slot existed only on the primary, and a failover broke every CDC consumer. Version 17+ can copy slots to a standby (`failover = true` on the slot and `sync_replication_slots = on`).
5. **Forgotten slots.** Set `max_slot_wal_keep_size`. PostgreSQL 18 can also end inactive slots by itself with `idle_replication_slot_timeout`.

### Questions

1. Routing Reads by Session `min_lsn` to Guarantee Read-Your-Writes Consistency

```text
Scenario: Replicas report `[("rep_1", 890), ("rep_2", 925)]`.
Route a user read after write `LSN = 920`, and another immediately after write `LSN = 950`.
```

#### 1. Baseline: Blind Round-Robin Replica Selection **Hits `rep_1` (`890 < 920`) -> Stale Profile Bug!**

Load-balancing without checking `pg_last_wal_replay_lsn()` routes `50%` of post-mutation reads to stale standbys.

```python
def blind_round_robin(replicas, req_idx):
    return replicas[req_idx % len(replicas)][0]


print(blind_round_robin([("rep_1", 890), ("rep_2", 925)], 0))  # rep_1
```

```javascript
function blindRoundRobin(replicas, reqIdx) {
    return replicas[reqIdx % replicas.length][0];
}

console.log(blindRoundRobin([["rep_1", 890], ["rep_2", 925]], 0)); // rep_1
```

#### 2. Optimal: Causal `replay_lsn >= user_last_write_lsn` Router With Primary Fallback **`rep_2` Then `primary`**

Offloads reads whenever any replica has caught up (`925 >= 920`) and falls back to `primary` only when all replicas lag (`< 950`).

```python
def pick_read_target(user_last_write_lsn, replicas):
    for name, replay_lsn in replicas:
        if replay_lsn >= user_last_write_lsn:
            return name
    return "primary"


reps = [("rep_1", 890), ("rep_2", 925)]
print(pick_read_target(920, reps), pick_read_target(950, reps))  # rep_2 primary
```

```javascript
function pickReadTarget(userLastWriteLsn, replicas) {
    const match = replicas.find(([, replayLsn]) => replayLsn >= userLastWriteLsn);
    return match ? match[0] : "primary";
}

const reps = [["rep_1", 890], ["rep_2", 925]];
console.log(pickReadTarget(920, reps), pickReadTarget(950, reps)); // rep_2 primary
```

> **Interactive animation:** `q36-read-your-writes-lsn`

2. Rejecting Split-Brain Zombie Leader Writes With Monotonic Fencing Tokens

```text
Scenario: Node `n1` holds lease token `1` and freezes in a long pause. Failover elects `n2` with token `2`,
which writes `"n2"`. `n1` unfreezes and sends a delayed write `"zombie_n1"` carrying old token `1`.
Ensure storage rejects the zombie write.
```

#### 1. Baseline: Unfenced Storage Accepting Any Authenticated Leader Packet **Zombie Overwrites `"n2"`!**

Checking credentials without checking lease generation lets a paused ex-leader clobber newly committed transactions.

```python
data = {"leader": "n1"}
data["leader"] = "n2"
data["leader"] = "zombie_n1"  # Delayed packet from paused old primary overwrites new primary!
print(data["leader"])  # zombie_n1
```

```javascript
const data = { leader: "n1" };
data.leader = "n2";
data.leader = "zombie_n1";
console.log(data.leader); // zombie_n1
```

#### 2. Optimal: Monotonic `token >= max_token` Storage Fence **Rejects Token `1`, Preserves `"n2"`**

Advancing `max_token = 2` permanently fences off any in-flight RPCs from epoch `1`.

```python
class FencedStorage:
    def __init__(self):
        self.max_token = 0
        self.data = {}

    def write(self, token, key, val):
        if token < self.max_token:
            return f"REJECT_{token}"
        self.max_token = token
        self.data[key] = val
        return f"OK_{token}"


st = FencedStorage()
print(st.write(1, "leader", "n1"), st.write(2, "leader", "n2"), st.write(1, "leader", "zombie_n1"), st.data["leader"])
# OK_1 OK_2 REJECT_1 n2
```

```javascript
class FencedStorage {
    constructor() {
        this.maxToken = 0;
        this.data = {};
    }
    write(token, key, val) {
        if (token < this.maxToken) return `REJECT_${token}`;
        this.maxToken = token;
        this.data[key] = val;
        return `OK_${token}`;
    }
}

const st = new FencedStorage();
console.log(st.write(1, "leader", "n1"), st.write(2, "leader", "n2"), st.write(1, "leader", "zombie_n1"), st.data.leader);
// OK_1 OK_2 REJECT_1 n2
```

---

<a id="37-multi-leader-leaderless-quorums-and-anti-entropy"></a>

## 37. Multi-Leader, Leaderless Quorums & Anti-Entropy

### Theory

- **Strict Quorum Condition** `W + R > N` (Pigeonhole Overlap) <!-- great -->
- **Classic `N = 3` Quorum** `W = 2, R = 2` (Tolerates `1` Dead Node) <!-- great -->
- **Weak `W = 1, R = 1`** `W + R = 2 <= 3` (Fast, Stale Reads!) <!-- ok -->
- **Anti-Entropy Sync** `Read Repair + Background Merkle Trees` <!-- good -->

What if *any* replica can accept writes without waiting for a single Primary? Two leader-relaxed topologies trade strict single-node ordering for multi-datacenter write availability:

1. **Multi-Leader Replication (Active-Active Multi-Region & Offline Mobile Sync):** One leader in `us-east`, one in `eu-west`, one in `ap-south` — local writes commit in `< 5 ms` regional RTT and stream asynchronously across oceans. **Catch:** Concurrent edits to the same record in two regions create **write conflicts** that must be merged!
2. **Leaderless / Dynamo-Style Quorum Replication (Amazon Dynamo 2007, Cassandra, ScyllaDB, Riak):**
   1. Every key hashes to `N` replicas (typically `N = 3`). A write succeeds once **`W`** replicas acknowledge; a read queries **`R`** replicas in parallel and picks the newest version.
   2. **The Quorum Inequality (`W + R > N`):** When `W + R > N` (e.g. `N = 3, W = 2, R = 2`, or `N = 5, W = 3, R = 3`), at least **`W + R - N >= 1` replica** in your `R` read responses *also* participated in the most recent `W` write — guaranteeing you see the latest completed write!
   3. **Latency/Availability Profiles:** `W = 2, R = 2` tolerates `1` offline node for both reads and writes; `W = 3, R = 1` makes reads `1`-hop fast (`0` node-failure write tolerance!); `W = 1, R = 1` (`LOCAL_ONE`) stays up even with `2` dead nodes, sacrificing read-after-write freshness (`2 <= 3`).
3. **Healing Stale Replicas (`Read Repair` + `Merkle Trees` + `Hinted Handoff`):**
   1. **Read Repair (Foreground):** When a `R = 2` read receives `(n1: v4='paid')` and `(n2: v3='pending')`, the coordinator returns `'paid'` to the caller and immediately sends an async repair write `(v4='paid')` to stale `n2`!
   2. **Anti-Entropy Merkle Trees (Background):** What about cold keys nobody reads for months? Each replica maintains a **Merkle hash tree** over key-range buckets: if two replicas share identical root hashes, `100%` of keys match in `1` message; if roots differ, descending `O(log B)` mismatched branch hashes pinpoints the exact divergent key bucket without transferring gigabytes!
   3. **Sloppy Quorums & Hinted Handoff:** During a network partition where < `W` home replicas are reachable, Dynamo stores writes temporarily on healthy neighbor nodes with a `"deliver to n3 when back"` hint — maximizing write availability (`AP`) while temporarily forfeiting strict `W + R > N` read visibility until hints replay!

> **Diagram:** `quorum-overlap` — Two circles that must share a node. Three nodes: the write reached nodes 1 and 3 (W = 2), the read asks nodes 1 and 2 (R = 2). Node 1 is in both groups, so the read sees version 4. Node 2 returns version 3 and is repaired.

```text
Example 1: Strict Quorum Overlap (`N = 3, W = 2, R = 2` => `2 + 2 = 4 > 3`)

  Write `v4 = 'paid'` succeeds on W = 2 nodes:   [ Node 1: v4 ]  [ Node 3: v4 ]   (Node 2 missed packet: still v3)
  Read queries R = 2 nodes (Node 1 & Node 2):    [ Node 1: v4 ]  [ Node 2: v3 ]
                                                    ▲                 │
                                        Overlap guarantees v4 seen!   └──► Read Repair pushes v4 -> Node 2!
```

> **Analogy** 🗳️
>
> **Picture it — a 3-member committee requiring 2 signatures (`W = 2`) and polling 2 members (`R = 2`)**
>
> If every new rule requires **2 out of 3** committee members to sign it (`W = 2`), and any citizen checking the latest rule asks **any 2** committee members (`R = 2`), it is mathematically impossible to ask two people who *both* missed the latest vote (`2 + 2 > 3`)!

> **Interactive animation:** `t37-dynamo-quorum-overlap`

```python
# Quorum read resolver + stale-node Read-Repair detector
def quorum_read_and_repair(responses, n, w, r):
    is_strict_quorum = (w + r) > n
    latest_ver, latest_val = max((ver, val) for _, ver, val in responses)
    repair_targets = [node for node, ver, _ in responses if ver < latest_ver]
    return is_strict_quorum, latest_val, repair_targets


print(quorum_read_and_repair([("n1", 4, "paid"), ("n2", 3, "pending")], 3, 2, 2))
# (True, 'paid', ['n2'])
```

- **Strength — Zero failover downtime.** Because there is no single leader per key range, losing 1 of 3 nodes triggers **zero** election pause — surviving `2` nodes continue serving `W = 2, R = 2` traffic seamlessly!
- **Strength — Tunable per-query consistency.** The same Cassandra/Scylla cluster can run `QUORUM` for billing records and `ONE` for clickstream telemetry.
- **Weakness — `W + R > N` alone is NOT full Linearizability (`CAS` / `Paxos` still needed!).** Under concurrent writes or partial failed writes (`W = 1` succeeded, overall write returned error), two readers at `R = 2` can briefly observe `new` then `old` unless synchronous Read Repair or Lightweight Transactions (`LWT` / Paxos) are used!

> **Warning**
>
> Never implement `"if key not exists -> insert"` uniqueness checks in Cassandra/Dynamo-style stores using ordinary `QUORUM` reads + writes! Quorum overlap does not lock the key between your read and write; you **must** use conditional Paxos/Raft operations (`INSERT ... IF NOT EXISTS` in Cassandra/Scylla, or `ConditionExpression = "attribute_not_exists(pk)"` in DynamoDB).

### Questions

1. Resolving Quorum Reads and Triggering Targeted Read Repair

```text
Scenario: On an `N = 3` cluster, compare `(W = 1, R = 1)` against `(W = 2, R = 2)` when `R = 2` responses
return `[("n1", 4, "paid"), ("n2", 3, "pending")]`. Return `(strict_overlap, resolved_value, repair_nodes)`.
```

#### 1. Baseline: Weak `W = 1, R = 1` Read Hitting Only `n2` **Strict=`False`, Serves Stale `'pending'`!**

With `W + R = 2 <= 3`, reading 1 replica (`n2`) completely misses the write sitting on `n1`.

```python
def quorum_read(responses, n, w, r):
    strict = (w + r) > n
    latest_ver, latest_val = max((ver, val) for _, ver, val in responses)
    stale = [node for node, ver, _ in responses if ver < latest_ver]
    return strict, latest_val, stale


print(quorum_read([("n2", 3, "pending")], 3, 1, 1))  # (False, 'pending', [])
```

```javascript
function quorumRead(responses, n, w, r) {
    const strict = w + r > n;
    const latest = responses.reduce((best, cur) => (cur[1] > best[1] ? cur : best));
    const stale = responses.filter(([, ver]) => ver < latest[1]).map(([node]) => node);
    return [strict, latest[2], stale];
}

console.log(quorumRead([["n2", 3, "pending"]], 3, 1, 1)); // [ false, 'pending', [] ]
```

#### 2. Optimal: `W = 2, R = 2` Quorum + Automatic Read Repair **`(True, 'paid', ['n2'])`**

Guarantees `>= 1` fresh replica in the read set and schedules background repair onto `['n2']`.

```python
def quorum_read(responses, n, w, r):
    strict = (w + r) > n
    latest_ver, latest_val = max((ver, val) for _, ver, val in responses)
    stale = [node for node, ver, _ in responses if ver < latest_ver]
    return strict, latest_val, stale


print(quorum_read([("n1", 4, "paid"), ("n2", 3, "pending")], 3, 2, 2))
# (True, 'paid', ['n2'])
```

```javascript
function quorumRead(responses, n, w, r) {
    const strict = w + r > n;
    const latest = responses.reduce((best, cur) => (cur[1] > best[1] ? cur : best));
    const stale = responses.filter(([, ver]) => ver < latest[1]).map(([node]) => node);
    return [strict, latest[2], stale];
}

console.log(quorumRead([["n1", 4, "paid"], ["n2", 3, "pending"]], 3, 2, 2));
// [ true, 'paid', [ 'n2' ] ]
```

> **Interactive animation:** `q37-quorum-read-repair`

2. Pinpointing Divergent Key Buckets in `O(log B)` Using an Anti-Entropy Merkle Tree

```text
Scenario: Replicas `A` and `B` hash 4 key-range buckets: `A = [111, 222, 333, 444]`, `B = [111, 222, 999, 444]`.
Build a binary Merkle tree (`indices 1..7`) and find the divergent bucket index `[2]` while pruning identical left subtree `2`!
```

#### 1. Baseline: Full Key-Range Bucket Scan Across WAN **Inspects All `4` Leaf Buckets (`O(B)`)**

Comparing every leaf hash linearly transfers `O(B)` hashes even when `99.99%` of ranges are identical.

```python
a, b = [111, 222, 333, 444], [111, 222, 999, 444]
print([i for i in range(len(a)) if a[i] != b[i]], len(a))  # [2] 4
```

```javascript
const a = [111, 222, 333, 444], b = [111, 222, 999, 444];
console.log(a.map((v, i) => (v !== b[i] ? i : -1)).filter((i) => i >= 0), a.length); // [ 2 ] 4
```

#### 2. Optimal: Top-Down Subtree-Pruning Merkle Tree Walk **Prunes Entire Left Half (`[111, 222]`) in 1 Check!**

Matching `tree_a[2] == tree_b[2]` skips all left-half leaves immediately, descending only the mismatched right branch to bucket `[2]`.

```python
def build_merkle4(leaves):
    t = [0] * 8
    for i, h in enumerate(leaves):
        t[4 + i] = h
    for i in (3, 2, 1):
        t[i] = (t[2 * i] * 31 + t[2 * i + 1]) & 0xFFFF
    return t


def merkle_diff(ta, tb):
    diffs = []

    def walk(idx):
        if ta[idx] == tb[idx]:
            return
        if idx >= 4:
            diffs.append(idx - 4)
            return
        walk(idx * 2)
        walk(idx * 2 + 1)

    walk(1)
    return diffs


print(merkle_diff(build_merkle4([111, 222, 333, 444]), build_merkle4([111, 222, 999, 444])))  # [2]
```

```javascript
function buildMerkle4(leaves) {
    const t = Array(8).fill(0);
    leaves.forEach((h, i) => { t[4 + i] = h; });
    for (const i of [3, 2, 1]) t[i] = (t[2 * i] * 31 + t[2 * i + 1]) & 0xffff;
    return t;
}

function merkleDiff(ta, tb) {
    const diffs = [];
    (function walk(idx) {
        if (ta[idx] === tb[idx]) return;
        if (idx >= 4) { diffs.push(idx - 4); return; }
        walk(idx * 2);
        walk(idx * 2 + 1);
    })(1);
    return diffs;
}

console.log(merkleDiff(buildMerkle4([111, 222, 333, 444]), buildMerkle4([111, 222, 999, 444]))); // [ 2 ]
```

---

<a id="38-conflict-resolution-version-vectors-and-crdts"></a>

## 38. Conflict Resolution, Version Vectors & CRDTs

### Theory

- **Wall-Clock `LWW`** `Silently Loses Data Under NTP Skew!` <!-- bad -->
- **Version Vector `V1 < V2`** `True Causal Ordering (Safe Overwrite)` <!-- great -->
- **Version Vector `V1 || V2`** `Concurrent Sibling Conflict Detected!` <!-- good -->
- **CRDT Merge (`⊔`)** `Commutative + Associative + Idempotent` <!-- great -->

When two multi-leader or leaderless replicas accept writes to key `cart:ada` before talking to each other, how does the database merge them without losing items?

1. **The Last-Write-Wins (`LWW`) Trap:** Attaching wall-clock `time.time()` and keeping the highest timestamp (Cassandra's default!) **silently drops committed writes**! If Node A's NTP clock is `+50 ms` fast (`t = 1050`) and the user immediately adds a second item `10 ms` later routed to Node B whose clock is truthful (`t = 1010`), `1010 < 1050` — **the second item is silently deleted**! `LWW` is only safe for immutable write-once keys (UUID-keyed events).
2. **Version Vectors (Dotted Version Vectors in Riak / Dynamo):**
   1. Maintain `{replica_id: logical_counter}` per record. Clients send back the context vector they read before mutating.
   2. **`V1` Causally Precedes `V2` (`V1 < V2`):** Every component satisfies `V1[r] <= V2[r]` with at least one `<`. `V2` *saw* `V1` and safely overwrites it!
   3. **Concurrent Conflict (`V1 || V2`):** `V1 = {A: 2, B: 1}` (`A` incremented) and `V2 = {A: 1, B: 2}` (`B` incremented independently without seeing `A: 2`). Neither dominates! The database preserves **both siblings** for application merge or merges automatically via a **CRDT**!
3. **CRDTs (Conflict-Free Replicated Data Types — Redis Enterprise, Riak Data Types, Automerge/Yjs):**
   1. Any state-based CRDT defines a merge function `merge(S1, S2)` forming a **join-semilattice**: **Commutative** (`a ⊔ b = b ⊔ a`), **Associative** (`(a ⊔ b) ⊔ c = a ⊔ (b ⊔ c)`), and **Idempotent** (`a ⊔ a = a` — duplicate network retries never double-count!).
   2. **`PN-Counter` (Increment/Decrement Counter):** Holds two per-node maps `P[node]` (total increments originated on `node`) and `N[node]` (total decrements originated on `node`). Value is `sum(P) - sum(N)`, and **`merge` simply takes element-wise `max()` across `P` and `N`**!
   3. **`OR-Set` (Observed-Remove Shopping Cart Set):** Tags every `add(item)` with a unique `(node, seq)` token; `remove(item)` tombstones **only the tokens currently observed** by the caller — so a concurrent `add("book")` on another device keeps its fresh unseen token and survives!

```text
Example 1: Causal Overwrite vs Concurrent Conflict in Version Vectors

  Case 1 (Causal):     V1 = {A:1, B:1}   vs   V2 = {A:1, B:2}
                       1 <= 1 and 1 < 2  ==>  `v1_before_v2` (B saw V1, safe to overwrite with V2!)

  Case 2 (Concurrent): V1 = {A:2, B:1}   vs   V2 = {A:1, B:2}
                       A: 2 > 1, but B: 1 < 2  ==>  `concurrent_conflict` (Merge both via CRDT / Union!)
```

> **Analogy** 🛒
>
> **Picture it — two family members editing a shared grocery list offline on airplanes**
>
> **`LWW`** checks whose wristwatch shows a later minute on landing and throws the other person's entire grocery list in the trash! **Version Vectors + `OR-Set` CRDTs** notice neither plane could see the other (`{Mom:2, Dad:1} || {Mom:1, Dad:2}`) and union both added items while respecting items explicitly crossed off from the pre-flight baseline.

> **Interactive animation:** `t38-version-vectors-and-crdts`

```python
# Partial-order Version Vector comparator: equal, v1_before_v2, v2_before_v1, or concurrent_conflict
def compare_version_vectors(v1, v2):
    keys = set(v1) | set(v2)
    le = all(v1.get(k, 0) <= v2.get(k, 0) for k in keys)
    ge = all(v1.get(k, 0) >= v2.get(k, 0) for k in keys)
    if le and ge:
        return "equal"
    if le:
        return "v1_before_v2"
    if ge:
        return "v2_before_v1"
    return "concurrent_conflict"


print(compare_version_vectors({"A": 1, "B": 1}, {"A": 1, "B": 2}))  # v1_before_v2
print(compare_version_vectors({"A": 2, "B": 1}, {"A": 1, "B": 2}))  # concurrent_conflict
```

- **Strength — Zero-coordination AP convergence.** Replicas accept local writes at `0` WAN RTT even when undersea cables sever for hours, and converge deterministically on reconnect.
- **Strength — Retry-immune `PN-Counter` gossip.** Elementwise `max()` makes duplicate UDP/gossip packets completely harmless (`merge(S, S) == S`).
- **Weakness — Cannot enforce bounded non-negative invariants (`stock >= 0`) without coordination!** Two offline nodes with `1` item in stock cannot both sell `1` item without overselling to `-1` (bounded escrow quotas or consensus are mandatory for hard upper/lower bounds!).

> **Warning**
>
> Never implement distributed counters by gossiping raw `"+1"` messages over at-least-once queues without deduplication or per-replica state vectors! A single network timeout + retry double-counts `+1` permanently, whereas a state-based `PN-Counter` (`P[node_a] = 10`) merges `max(10, 10) = 10` idempotently.

### Questions

1. Distinguishing Causal Updates From Concurrent Sibling Conflicts With Version Vectors

```text
Scenario: Compare `({"A": 1, "B": 1}, {"A": 1, "B": 2})` and `({"A": 2, "B": 1}, {"A": 1, "B": 2})`.
Contrast wall-clock `LWW` under `+50 ms` clock skew against exact Version Vector partial ordering.
```

#### 1. Baseline: Wall-Clock Timestamp `LWW` Under Clock Skew **Overwrites Newer Causal Edit!**

Node A's `+50 ms` skewed clock (`1050`) beats Node B's subsequent write (`1010`), losing B's update.

```python
def lww_pick(write_a, write_b):
    # write = (wall_clock_ms, val)
    return max(write_a, write_b)[1]


# B actually wrote 10ms AFTER reading A, yet A's clock was +50ms skewed ahead!
print(lww_pick((1050, "old_from_skewed_A"), (1010, "newer_causal_from_B")))  # old_from_skewed_A
```

```javascript
function lwwPick(writeA, writeB) {
    return writeA[0] >= writeB[0] ? writeA[1] : writeB[1];
}

console.log(lwwPick([1050, "old_from_skewed_A"], [1010, "newer_causal_from_B"])); // old_from_skewed_A
```

#### 2. Optimal: Version Vector Dominance & Concurrency Classifier **`v1_before_v2` vs `concurrent_conflict`**

Logical per-replica counters track true causal history with zero dependence on physical wall clocks.

```python
def compare_version_vectors(v1, v2):
    keys = set(v1) | set(v2)
    le = all(v1.get(k, 0) <= v2.get(k, 0) for k in keys)
    ge = all(v1.get(k, 0) >= v2.get(k, 0) for k in keys)
    if le and ge:
        return "equal"
    if le:
        return "v1_before_v2"
    if ge:
        return "v2_before_v1"
    return "concurrent_conflict"


print(compare_version_vectors({"A": 1, "B": 1}, {"A": 1, "B": 2}))  # v1_before_v2
print(compare_version_vectors({"A": 2, "B": 1}, {"A": 1, "B": 2}))  # concurrent_conflict
```

```javascript
function compareVersionVectors(v1, v2) {
    const keys = new Set([...Object.keys(v1), ...Object.keys(v2)]);
    let le = true, ge = true;
    for (const k of keys) {
        const a = v1[k] ?? 0, b = v2[k] ?? 0;
        if (a > b) le = false;
        if (a < b) ge = false;
    }
    if (le && ge) return "equal";
    if (le) return "v1_before_v2";
    if (ge) return "v2_before_v1";
    return "concurrent_conflict";
}

console.log(compareVersionVectors({ A: 1, B: 1 }, { A: 1, B: 2 })); // v1_before_v2
console.log(compareVersionVectors({ A: 2, B: 1 }, { A: 1, B: 2 })); // concurrent_conflict
```

> **Interactive animation:** `q38-version-vector-compare`

2. Merging Replicated `PN-Counter` CRDT States Idempotently

```text
Scenario: Replica 1 holds `(P = {"A": 10, "B": 3}, N = {"A": 2})` and Replica 2 holds
`(P = {"A": 8, "B": 7}, N = {"A": 2, "B": 1})`. Compute the converged counter value (`10 + 7 - 2 - 1 = 14`),
and verify merging a second duplicate gossip packet keeps the exact total `14`.
```

#### 1. Baseline: Naive Delta Addition on At-Least-Once Gossip **Double-Counts Retries (`14 -> 20`)!**

Adding incoming counts rather than taking per-origin `max()` inflates totals whenever a gossip packet delivers twice.

```python
total = 8  # local value
incoming_delta = 6
total += incoming_delta  # 14
total += incoming_delta  # Duplicate retry -> 20 (corrupted!)
print(total)  # 20
```

```javascript
let total = 8;
const incomingDelta = 6;
total += incomingDelta;
total += incomingDelta;
console.log(total); // 20
```

#### 2. Optimal: State-Based `PN-Counter` Elementwise `max()` Semilattice **Exact `14` (Idempotent on Re-Merge)**

Taking `max(P1[k], P2[k])` and `max(N1[k], N2[k])` per node converges to `14` regardless of packet order or retries.

```python
def merge_pn_state(p1, n1, p2, n2):
    nodes = set(p1) | set(p2) | set(n1) | set(n2)
    p = {k: max(p1.get(k, 0), p2.get(k, 0)) for k in nodes}
    n = {k: max(n1.get(k, 0), n2.get(k, 0)) for k in nodes}
    return p, n, sum(p.values()) - sum(n.values())


p, n, val1 = merge_pn_state({"A": 10, "B": 3}, {"A": 2}, {"A": 8, "B": 7}, {"A": 2, "B": 1})
_, _, val2 = merge_pn_state(p, n, {"A": 8, "B": 7}, {"A": 2, "B": 1})  # Duplicate gossip replay!
print(val1, val2)  # 14 14
```

```javascript
function mergePnState(p1, n1, p2, n2) {
    const nodes = new Set([...Object.keys(p1), ...Object.keys(p2), ...Object.keys(n1), ...Object.keys(n2)]);
    const p = {}, n = {};
    let sumP = 0, sumN = 0;
    for (const k of nodes) {
        p[k] = Math.max(p1[k] ?? 0, p2[k] ?? 0);
        n[k] = Math.max(n1[k] ?? 0, n2[k] ?? 0);
        sumP += p[k];
        sumN += n[k];
    }
    return [p, n, sumP - sumN];
}

const [p, n, val1] = mergePnState({ A: 10, B: 3 }, { A: 2 }, { A: 8, B: 7 }, { A: 2, B: 1 });
const [, , val2] = mergePnState(p, n, { A: 8, B: 7 }, { A: 2, B: 1 });
console.log(val1, val2); // 14 14
```

3. Build an `OR-Set`: A Shopping Cart That Survives Offline Edits

```text
Scenario: A phone and a laptop hold the same cart with one book. Both go offline.
The phone removes the book. The laptop adds the book again (a second copy, on purpose).
After syncing, the book must still be in the cart, because the phone could not know about the new add.
```

#### 1. Baseline: Merge Two Plain Sets **Removed Items Come Back, or New Items Vanish**

With plain sets, you cannot see the difference between "the other side never had it" and "the other side removed it". A union brings every removed item back. An intersection loses every item that was added on one side only.

```javascript
const phone = new Set();                 // removed "book"
const laptop = new Set(["book", "pen"]); // still has the old "book", and added "pen"
console.log([...phone.union(laptop)]);        // [ 'book', 'pen' ]   <-- the removed book is back
console.log([...phone.intersection(laptop)]); // []                  <-- the new pen is lost
```

#### 2. Optimal: Tag Every Add, Remove Only the Tags You Have Seen **Concurrent Add Wins**

Each `add` creates a unique tag. A `remove` marks only the tags that this device knows. Merging is a union of both lists, so the order and repeated messages do not matter.

```javascript
class ORSet {
    constructor(node) { this.node = node; this.seq = 0; this.adds = new Map(); this.removed = new Set(); }
    add(item) { this.adds.set(`${this.node}:${++this.seq}`, item); }
    remove(item) {
        for (const [tag, value] of this.adds) if (value === item) this.removed.add(tag);
    }
    merge(other) {
        for (const [tag, value] of other.adds) this.adds.set(tag, value);
        for (const tag of other.removed) this.removed.add(tag);
    }
    values() {
        return [...new Set([...this.adds].filter(([tag]) => !this.removed.has(tag)).map(([, v]) => v))].sort();
    }
}

const phone = new ORSet("phone"), laptop = new ORSet("laptop");
phone.add("book");      // tag phone:1
laptop.merge(phone);    // both devices are in sync, then go offline

phone.remove("book");   // knows only phone:1
laptop.add("book");     // new tag laptop:1

phone.merge(laptop); laptop.merge(phone); laptop.merge(phone); // a repeated sync changes nothing
console.log(phone.values(), laptop.values()); // [ 'book' ] [ 'book' ]
phone.remove("book");   // now it has seen both tags
laptop.merge(phone);
console.log(laptop.values()); // []
// Cost: removed tags must be kept until every device has seen them. Real libraries (Yjs, Automerge) compress this.
```

```python
class ORSet:
    def __init__(self, node):
        self.node, self.seq, self.adds, self.removed = node, 0, {}, set()

    def add(self, item):
        self.seq += 1
        self.adds[f"{self.node}:{self.seq}"] = item

    def remove(self, item):
        self.removed |= {tag for tag, value in self.adds.items() if value == item}

    def merge(self, other):
        self.adds.update(other.adds)
        self.removed |= other.removed

    def values(self):
        return sorted({value for tag, value in self.adds.items() if tag not in self.removed})


phone, laptop = ORSet("phone"), ORSet("laptop")
phone.add("book")
laptop.merge(phone)
phone.remove("book")
laptop.add("book")
phone.merge(laptop)
laptop.merge(phone)
print(phone.values(), laptop.values())  # ['book'] ['book']
```

---

<a id="39-partitioning-sharding-consistent-hashing-and-rebalancing"></a>

## 39. Partitioning, Sharding, Consistent Hashing & Rebalancing

### Theory

- **Local Declarative Partition** `Instant DROP Retention (0 Bloat!)` <!-- great -->
- **Naive `hash(key) % N`** `Adding 1 Node Moves ~80% of Keys!` <!-- bad -->
- **Consistent Hash + `vnodes`** `Adding 1 Node Moves Only ~1/N Keys!` <!-- great -->
- **Celebrity Hot-Key Salting** `key#0..15 Splits 1-Key Write Storm` <!-- great -->

Read replicas scale **reads**; when **write throughput or total storage** outgrows the biggest single primary (`> 10–30 TB` or `> 100K` heavy ACID writes/sec), data must split horizontally into **Partitions / Shards**:

1. **Declarative Single-Node Partitioning First (`PARTITION BY RANGE / HASH / LIST`):** Before jumping to multi-node network sharding, partition huge tables locally by month (`events_2026_03`, `events_2026_04`). Purging 90-day-old data becomes an **instant metadata `DROP TABLE events_2026_01`** (`1 ms`, zero dead-tuple bloat!) instead of a 6-hour `DELETE` + `VACUUM` storm, and the current month's hot B+Tree fits 100% in RAM!
2. **Range Sharding vs Consistent Hashing With Virtual Nodes (`vnodes`):**
   1. **Dynamic Range Sharding (Spanner, CockroachDB, TiDB, MongoDB, HBase):** Splits sorted keyspace into contiguous **Ranges / Tablets / Regions** of a few hundred MB (default maximum `512 MB` in CockroachDB, `256 MB` in TiKV) (`[A..D), [D..K), ...`), splitting hot ranges in half automatically! Supports efficient range scans, **provided you never use a raw monotonic timestamp/auto-increment as the leading range key** (which funnels `100%` of live writes onto the single last range!).
   2. **Consistent Hashing + Virtual Nodes (Cassandra, ScyllaDB, DynamoDB):** Naive `hash(key) % N` remaps `N / (N + 1)` of all data when you go from `N` to `N + 1` nodes (`4/5 = 80%` for `4 → 5`!). Mapping each physical node to `V` hashed **virtual tokens** (Cassandra 4+ uses `16`, older versions `256`) around a `32/64-bit` ring and assigning `key` clockwise to the next token moves **only about `1 / (N + 1)` (`~20%`) of the keys, close to the theoretical minimum**, drawn evenly from all existing nodes!
3. **Secondary Indexes on Sharded Clusters:**
   1. **Local (Document-Partitioned) Index:** Each shard indexes only its own rows. Writes touch **1 shard**, but non-partition-key queries must **Scatter-Gather across all `S` shards** (tail latency = **slowest** of all `S` shards!).
   2. **Global (Term-Partitioned) Index:** The index itself is sharded by `index_key`. Reads hit **1 shard**, while writes update data shard + index shard asynchronously or via distributed `2PC`.
4. **Defeating Single-Key Celebrity Hotspots ("Key Salting"):** No hash function can split `100,000` likes/sec targeting the **exact same partition key** `'viral_post'`. Appending a deterministic/random salt `'viral_post#0' .. 'viral_post#15'` distributes writes across `16` shards while reads fan-in across those `16` sub-keys!

> **Diagram:** `hash-ring` — A new node takes over only its own piece of the ring. Before: `n0`, `n1`, `n2`, `n3`. Node `n4` joins between `n1` and `n2`: only the keys between `n1` and `n4` move, from `n2` to `n4`. All other keys stay.

```text
Example 1: Scaling `4 -> 5` Nodes (`2,000` Keys): `hash(k) % N` vs `64`-vnode Consistent Hashing Ring

  Modulo `hash(k) % 4` -> `hash(k) % 5`:
    80.0% of keys change owner!  ──► Massive cache-miss outage & multi-terabyte network storm!

  Consistent Hashing Ring (`64` virtual tokens per node on `0..2^32 - 1` circle):
    21.6% of keys change owner!  ──► Near-optimal `1/5 = 20%`, pulled smoothly from n0, n1, n2, n3 -> n4!
```

> **Analogy** 🍕
>
> **Picture it — re-slicing a pizza from 4 slices to 5 vs inserting small wedges**
>
> **`hash % N`** throws out all 4 slice cuts and re-cuts 5 equal `72°` slices from scratch — shifting almost every pepperoni slice onto a different plate (`80%` moved). **Consistent Hashing with `vnodes`** hands the 5th friend one small wedge from each of the 4 plates (`20%` moved) while leaving the other `80%` untouched where it sits.

> **Interactive animation:** `t39-consistent-hashing-ring`

```python
import bisect


def fnv1a_32(s: str) -> int:
    h = 0x811C9DC5
    for ch in s:
        h = ((h ^ ord(ch)) * 0x01000193) & 0xFFFFFFFF
    return h


class ConsistentRing:
    def __init__(self, nodes, vnodes=64):
        self.ring = sorted((fnv1a_32(f"{n}#{v}"), n) for n in nodes for v in range(vnodes))
        self.hashes = [h for h, _ in self.ring]

    def owner(self, key: str) -> str:
        idx = bisect.bisect_left(self.hashes, fnv1a_32(key))
        return self.ring[idx % len(self.ring)][1]


r4, r5 = ConsistentRing(["n0", "n1", "n2", "n3"]), ConsistentRing(["n0", "n1", "n2", "n3", "n4"])
keys = [f"user:{i}" for i in range(2000)]
print(round(sum(r4.owner(k) != r5.owner(k) for k in keys) * 100 / 2000, 1))  # 21.6
```

- **Strength — Heterogeneous hardware weighting via `vnodes`.** A new `64-core` server can claim `128` virtual nodes while older `32-core` servers hold `64` virtual nodes, automatically taking `2×` proportional shard traffic!
- **Strength — Multi-tenant co-location (`tenant_id` shard key).** Sharding a B2B SaaS schema by `tenant_id` (Citus / Vitess) keeps `100%` of single-customer `JOIN`s and ACID transactions **inside one single shard** with zero cross-shard `2PC`!
- **Weakness — Scatter-Gather p99 amplification.** Fanning a query out to `50` shards means if *any* shard experiences a `1%` p99 stall, `1 - 0.99^50 = 39.5%` of user requests hit that tail stall! Always scope hot queries by shard key.

> **Warning**
>
> Choosing an **immutable, high-cardinality, co-locating Shard Key** (`tenant_id` for B2B, `user_id` for B2C) is the hardest decision to reverse in distributed systems — changing a row's shard key requires deleting it on Shard A and inserting it on Shard B across a distributed transaction!

#### Partitioning One PostgreSQL Table: Rules and Traps

1. **Partition for deletion, not for speed.** The clearest win is removing a month of old data in milliseconds. A good index usually makes queries just as fast without partitions.
2. **The partition key must be part of every `PRIMARY KEY` and `UNIQUE` constraint.** So you cannot have a globally unique `email` on a table that is partitioned by date.
3. **Queries must filter on the partition key.** Otherwise the planner visits every partition.
4. **Create future partitions early** (a daily job, or the extension `pg_partman`). A row without a partition is an error. A `DEFAULT` partition catches such rows, but then adding the right partition later must scan it.
5. **Remove old data with `DETACH PARTITION ... CONCURRENTLY`, then `DROP TABLE`.** A direct `DROP` takes an `ACCESS EXCLUSIVE` lock on the parent table. (`CONCURRENTLY` is not possible while the table has a `DEFAULT` partition.)
6. **Keep the number moderate:** tens or a few hundred partitions, not many thousands.

```sql
CREATE TABLE events (
    id bigint GENERATED ALWAYS AS IDENTITY, created_at timestamptz NOT NULL, kind text,
    PRIMARY KEY (id, created_at)                       -- (id) alone is not allowed
) PARTITION BY RANGE (created_at);
CREATE TABLE events_2026_03 PARTITION OF events FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');
CREATE TABLE events_2026_04 PARTITION OF events FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');

EXPLAIN (COSTS OFF) SELECT count(*) FROM events WHERE created_at >= '2026-04-10' AND created_at < '2026-04-11';
-- Aggregate
--   ->  Seq Scan on events_2026_04 events             <-- March is not even mentioned (partition pruning)
EXPLAIN (COSTS OFF) SELECT * FROM events WHERE id = 5;
-- Append
--   ->  Index Scan using events_2026_03_pkey on events_2026_03 events_1
--   ->  Index Scan using events_2026_04_pkey on events_2026_04 events_2      <-- every partition is searched

INSERT INTO events (created_at) VALUES ('2026-06-01');
-- ERROR:  no partition of relation "events" found for row
ALTER TABLE events DETACH PARTITION events_2026_03 CONCURRENTLY;
DROP TABLE events_2026_03;
```

#### Moving a Live Shard, Step by Step

1. **Many small logical shards from the first day.** Create, for example, 1,024 logical shards on 4 servers and keep a map `shard → server`. Later you move whole shards and never compute new hashes for keys.
2. **Copy** the shard to the new server while the old one still takes all traffic.
3. **Catch up:** replay the changes made during the copy (logical replication or CDC) until the lag is under a second.
4. **Switch:** block writes for this one shard, wait until the lag is zero, change the map, and allow writes again. The pause is short and hits only `1/1024` of the customers.
5. **Verify, then delete** the old copy after a few days. Compare row counts and checksums.
6. **Give very large customers their own shard.** Hashing spreads customers evenly, but not their size.

### Questions

1. Comparing Rebalance Key Churn (`4 → 5` Nodes): Modulo Hashing vs Consistent Hashing Ring

```text
Scenario: Measure the percentage of `2,000` keys (`"user:0" .. "user:1999"`) that change shard ownership
when scaling from `4` nodes to `5` nodes under `fnv1a_32(k) % N` vs a `64`-vnode `ConsistentRing`.
```

#### 1. Baseline: Naive Modulo Sharding `fnv1a_32(key) % N` **`80.0%` of Keys Move Simultaneously!**

`1,600` out of `2,000` keys relocate across nodes on a 1-node scale-out.

```python
def fnv1a_32(s: str) -> int:
    h = 0x811C9DC5
    for ch in s:
        h = ((h ^ ord(ch)) * 0x01000193) & 0xFFFFFFFF
    return h


keys = [f"user:{i}" for i in range(2000)]
moved = sum(1 for k in keys if (fnv1a_32(k) % 4) != (fnv1a_32(k) % 5))
print(round(moved * 100 / len(keys), 1))  # 80.0
```

```javascript
function fnv1a32(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
}

const keys = Array.from({ length: 2000 }, (_, i) => `user:${i}`);
const moved = keys.filter((k) => fnv1a32(k) % 4 !== fnv1a32(k) % 5).length;
console.log(Number(((moved * 100) / keys.length).toFixed(1))); // 80
```

#### 2. Optimal: Consistent Hashing Ring (`64` Virtual Nodes/Server) **Only `21.6%` Move (`~1/5` Theoretical Optimum!)**

Only the slices directly counter-clockwise of `n4`'s `64` new ring tokens transfer to `n4`; zero keys move between `n0..n3`!

```python
import bisect


def fnv1a_32(s: str) -> int:
    h = 0x811C9DC5
    for ch in s:
        h = ((h ^ ord(ch)) * 0x01000193) & 0xFFFFFFFF
    return h


class ConsistentRing:
    def __init__(self, nodes, vnodes=64):
        self.ring = sorted((fnv1a_32(f"{n}#{v}"), n) for n in nodes for v in range(vnodes))
        self.hashes = [h for h, _ in self.ring]

    def owner(self, key: str) -> str:
        idx = bisect.bisect_left(self.hashes, fnv1a_32(key))
        return self.ring[idx % len(self.ring)][1]


keys = [f"user:{i}" for i in range(2000)]
r4 = ConsistentRing(["n0", "n1", "n2", "n3"], 64)
r5 = ConsistentRing(["n0", "n1", "n2", "n3", "n4"], 64)
ring_moved = sum(1 for k in keys if r4.owner(k) != r5.owner(k))
print(round(ring_moved * 100 / len(keys), 1))  # 21.6
```

```javascript
function fnv1a32(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
}

class ConsistentRing {
    constructor(nodes, vnodes = 64) {
        this.ring = [];
        for (const n of nodes) for (let v = 0; v < vnodes; v++) this.ring.push([fnv1a32(`${n}#${v}`), n]);
        this.ring.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
    }
    owner(key) {
        const kh = fnv1a32(key);
        let lo = 0, hi = this.ring.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (this.ring[mid][0] < kh) lo = mid + 1;
            else hi = mid;
        }
        return this.ring[lo % this.ring.length][1];
    }
}

const keys = Array.from({ length: 2000 }, (_, i) => `user:${i}`);
const r4 = new ConsistentRing(["n0", "n1", "n2", "n3"], 64);
const r5 = new ConsistentRing(["n0", "n1", "n2", "n3", "n4"], 64);
const ringMoved = keys.filter((k) => r4.owner(k) !== r5.owner(k)).length;
console.log(Number(((ringMoved * 100) / keys.length).toFixed(1))); // 21.6
```

> **Interactive animation:** `q39-modulo-vs-consistent-hash`

2. Splitting Celebrity Write Hotspots Across Sub-Keys via Write Salting

```text
Scenario: `80,000` concurrent users increment reaction counters on `"viral_post"`.
Split writes across `4` salted sub-keys `"viral_post#0" .. "viral_post#3"` and aggregate total reactions on read.
```

#### 1. Baseline: Single Unsalted Key `"viral_post"` **`80,000` Writes/Sec Slam 1 Shard!**

Even a 100-node cluster pegs CPU at `100%` on the single unlucky node owning `"viral_post"`.

```python
print(80000 // 1)  # 80000  (writes/sec hitting 1 single partition!)
```

```javascript
console.log(Math.floor(80000 / 1)); // 80000
```

#### 2. Optimal: `K`-Bucket Salted Write Shards + Read Fan-In **`20,000` Writes/Bucket & Exact Sum**

Routing `user_id` deterministically to `f"{post_id}#{user_id % K}"` spreads write throughput across `K` independent partition keys.

```python
def write_salted_counter(store, post_id, user_id, delta=1, buckets=4):
    subkey = f"{post_id}#{user_id % buckets}"
    store[subkey] = store.get(subkey, 0) + delta


def read_salted_counter(store, post_id, buckets=4):
    return sum(store.get(f"{post_id}#{b}", 0) for b in range(buckets))


shards = {}
for uid in range(10):
    write_salted_counter(shards, "viral_post", uid, 1, 4)
print(len(shards), read_salted_counter(shards, "viral_post", 4))  # 4 10
```

```javascript
function writeSaltedCounter(store, postId, userId, delta = 1, buckets = 4) {
    const subkey = `${postId}#${userId % buckets}`;
    store[subkey] = (store[subkey] ?? 0) + delta;
}

function readSaltedCounter(store, postId, buckets = 4) {
    let sum = 0;
    for (let b = 0; b < buckets; b++) sum += store[`${postId}#${b}`] ?? 0;
    return sum;
}

const shards = {};
for (let uid = 0; uid < 10; uid++) writeSaltedCounter(shards, "viral_post", uid, 1, 4);
console.log(Object.keys(shards).length, readSaltedCounter(shards, "viral_post", 4)); // 4 10
```

---

<a id="40-distributed-transactions-2pc-sagas-and-outbox"></a>

## 40. Distributed Transactions: 2PC, Sagas & Transactional Outbox

### Theory

- **Two-Phase Commit (`2PC`)** `Strong Atomic Commit; Blocking on Coord Crash!` <!-- ok -->
- **Saga Pattern** `Local Commits + LIFO Compensating Undos` <!-- great -->
- **Dual-Write (`DB + Kafka`)** `Broken! Loses Events on Mid-Crash` <!-- bad -->
- **Transactional Outbox + CDC** `Atomic DB Write + At-Least-Once + Dedup` <!-- great -->

How do you keep state consistent when one business operation spans **two database shards** or **a database plus a message broker (Kafka / SQS)**?

1. **Two-Phase Commit (`2PC` — Distributed Atomic Commit Across Shards):**
   1. **Phase 1 (`Prepare`):** Coordinator asks Shard A and Shard B to validate constraints, write WAL prepare records (`PREPARE TRANSACTION` in Postgres), and vote `YES` or `NO`. **Once a shard votes `YES`, it promises it *can* commit and must hold its row locks until told Phase 2!**
   2. **Phase 2 (`Commit` / `Abort`):** Coordinator `fsync`s `COMMIT` iff **every** shard voted `YES` (else `ABORT`), then sends Phase 2 to all shards.
   3. **Why Microservices Avoid Raw Cross-Service `2PC`:** `2PC` is a **blocking protocol** — if the Coordinator crashes after `Prepare` and before `Commit`, participants stay **in-doubt**, holding row locks that freeze live traffic! (Modern Distributed SQL databases like Spanner/CockroachDB solve this by replicating the `2PC` coordinator state itself over a **Raft/Paxos consensus group** so the coordinator never stays down!).
2. **Sagas (Long-Running Workflows Across Independent Services):**
   1. Execute a sequence of fast **local** ACID transactions `T_1 → T_2 → ... → T_k`, each holding local locks for `< 2 ms`.
   2. Pair every forward step `T_i` with an **idempotent semantic compensation `C_i`** (`reserve_stock ↔ release_stock`, `charge_card ↔ refund_card`). If `T_3` (`ship_label`) fails, the Saga orchestrator runs compensations in **reverse `LIFO` order (`C_2` then `C_1`)**!
   3. Because `T_1`'s commit is visible to the world before `T_3` finishes (**a Saga gives you `A`, `C`, and `D`, but not the `I` — Isolation!**), mark intermediate states explicitly (`status = 'PENDING_APPROVAL'`) to prevent dirty business decisions.
3. **Transactional Outbox + Idempotent Consumer (Solving the Dual-Write Problem):**
   1. **Never** run `db.commit()` followed by `kafka.publish()` in app memory — an OOM/crash between those two lines drops the event forever, and publishing *before* `db.commit()` emits phantom events if `COMMIT` fails!
   2. Instead, `INSERT` both the `orders` row **and** an `outbox(event_id, payload)` row inside **one single local ACID database transaction**. A background relay (or **Debezium WAL CDC**) publishes outbox rows **at-least-once** to Kafka, and downstream consumers deduplicate `event_id` inside a `consumer_seen(event_id PRIMARY KEY)` table!

> **Diagram:** `outbox-flow` — One commit holds the order and its event. In one transaction: insert into `orders` and `outbox` → a relay reads the outbox → the broker → the consumer inserts the event id into `seen` in its own transaction. A repeated event is found in `seen` and ignored.

```text
Example 1: Dual-Write Race vs Atomic Transactional Outbox + Idempotent Consumer

BROKEN Dual-Write:
  1. BEGIN; INSERT INTO orders(501); COMMIT;
  2. *** App Pod OOM-Killed Before kafka.publish()! ***  ==> Order billed, warehouse NEVER notified!

SAFE Transactional Outbox + Consumer Dedup:
  1. BEGIN; INSERT INTO orders(501); INSERT INTO outbox('evt_501'); COMMIT;  (100% Atomic!)
  2. CDC / Relay tails outbox -> sends 'evt_501' to Kafka (retries safely on timeout -> At-Least-Once!)
  3. Warehouse Consumer: BEGIN; INSERT INTO consumer_seen('evt_501') ON CONFLICT DO NOTHING; ... COMMIT;
                         (Processes 'evt_501' EFFECTIVELY-ONCE!)
```

> **Analogy** 📬
>
> **Picture it — dropping a signed contract AND its dispatch slip into the same locked mail chute**
>
> **`2PC`** holds the bank teller and the FedEx courier on a three-way phone call refusing to let either help another customer until both say *"Ready!"* (**blocking locks**). **Transactional Outbox** staples the FedEx dispatch slip onto the signed contract inside **one envelope** (`1` local ACID commit) so the mailroom clerk is guaranteed to ship it, even if they scan the barcode twice (**idempotent consumer**).

> **Interactive animation:** `t40-2pc-vs-outbox-saga`

```python
# Saga orchestrator executing LIFO reverse compensations when step 3 fails
def run_saga(steps):
    completed, log = [], []
    for name, ok, compensate in steps:
        if ok:
            log.append(f"do:{name}")
            completed.append(compensate)
        else:
            log.append(f"fail:{name}")
            for comp in reversed(completed):
                log.append(f"undo:{comp}")
            return "aborted_cleanly", log
    return "committed", log


workflow = [
    ("reserve_stock", True, "release_stock"),
    ("charge_card", True, "refund_card"),
    ("ship_label", False, "void_label"),
]
print(run_saga(workflow))
# ('aborted_cleanly', ['do:reserve_stock', 'do:charge_card', 'fail:ship_label', 'undo:refund_card', 'undo:release_stock'])
```

- **Strength — Zero cross-service lock coupling with Outbox + Sagas.** Payment and Shipping services stay decoupled and survive temporary downstream outages cleanly.
- **Strength — Guaranteed eventual consistency.** Persisting Saga step state and Outbox records in ACID storage makes recovery across orchestrator restarts 100% deterministic.
- **Weakness — Pivot & retryable step discipline required.** Any step *after* an irreversible external action cannot compensate backward and must be designed as an idempotent forward-retried step!

> **Warning**
>
> Leaving orphaned prepared `2PC` transactions (`pg_prepared_xacts` in PostgreSQL) unresolved for hours has the **exact same catastrophic effect as an `idle in transaction` session** — pinning row locks, blocking `VACUUM` across the entire server, and risking XID wraparound! Only enable `max_prepared_transactions > 0` when paired with an automated recovery coordinator.

### Questions

1. Implementing a LIFO Compensating Saga Orchestrator

```text
Scenario: Checkout Saga runs `reserve_stock` (succeeds) -> `charge_card` (succeeds) -> `ship_label` (fails!).
Compare uncompensated sequential calls against LIFO reverse compensation (`undo:refund_card`, `undo:release_stock`).
```

#### 1. Baseline: Uncompensated Sequential RPCs **Customer Charged & Stock Frozen Forever!**

Stopping on step 3's exception without rolling back committed steps 1 and 2 leaks money and inventory.

```python
def broken_checkout():
    log = ["do:reserve_stock", "do:charge_card", "fail:ship_label"]
    return "half_broken", log


print(broken_checkout())  # ('half_broken', ['do:reserve_stock', 'do:charge_card', 'fail:ship_label'])
```

```javascript
function brokenCheckout() {
    return ["half_broken", ["do:reserve_stock", "do:charge_card", "fail:ship_label"]];
}

console.log(brokenCheckout()); // [ 'half_broken', [ 'do:reserve_stock', 'do:charge_card', 'fail:ship_label' ] ]
```

#### 2. Optimal: LIFO Compensating Saga Execution **Unwinds `refund_card` Then `release_stock`**

Pushing each step's compensating handler onto a stack guarantees strict reverse-order semantic rollback.

```python
def run_saga(steps):
    completed, log = [], []
    for name, ok, comp in steps:
        if ok:
            log.append(f"do:{name}")
            completed.append(comp)
        else:
            log.append(f"fail:{name}")
            for c in reversed(completed):
                log.append(f"undo:{c}")
            return "aborted_cleanly", log
    return "committed", log


steps = [("reserve_stock", True, "release_stock"), ("charge_card", True, "refund_card"), ("ship_label", False, "void_label")]
print(run_saga(steps))
# ('aborted_cleanly', ['do:reserve_stock', 'do:charge_card', 'fail:ship_label', 'undo:refund_card', 'undo:release_stock'])
```

```javascript
function runSaga(steps) {
    const completed = [], log = [];
    for (const [name, ok, comp] of steps) {
        if (ok) {
            log.push(`do:${name}`);
            completed.push(comp);
        } else {
            log.push(`fail:${name}`);
            for (const c of completed.reverse()) log.push(`undo:${c}`);
            return ["aborted_cleanly", log];
        }
    }
    return ["committed", log];
}

const steps = [["reserve_stock", true, "release_stock"], ["charge_card", true, "refund_card"], ["ship_label", false, "void_label"]];
console.log(JSON.stringify(runSaga(steps)));
// ["aborted_cleanly",["do:reserve_stock","do:charge_card","fail:ship_label","undo:refund_card","undo:release_stock"]]
```

> **Interactive animation:** `q40-saga-compensation`

2. Atomic Transactional Outbox + Idempotent Consumer Deduplication

```text
Scenario: Persist order `501` (`4900` cents) and outbox event `'evt_501'` atomically, then consume `'evt_501'`
twice (simulating an at-least-once relay retry) ensuring the second delivery returns `'duplicate_ignored'`.
```

#### 1. Baseline: Non-Idempotent Consumer Without `event_id` Ledger **Ships Two Packages on Relay Retry!**

At-least-once brokers inevitably redeliver messages on network ack timeouts; blind consumers execute business side effects twice.

```sql
-- Without an idempotency table, re-delivered 'evt_501' inserts a duplicate shipment row!
CREATE TABLE shipments_naive (id INTEGER PRIMARY KEY, order_id INTEGER);
INSERT INTO shipments_naive (order_id) VALUES (501);
INSERT INTO shipments_naive (order_id) VALUES (501);
SELECT COUNT(*) FROM shipments_naive WHERE order_id = 501;
-- 2
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("CREATE TABLE shipments_naive (id INTEGER PRIMARY KEY, order_id INTEGER);")
con.execute("INSERT INTO shipments_naive (order_id) VALUES (501)")
con.execute("INSERT INTO shipments_naive (order_id) VALUES (501)")
print(con.execute("SELECT COUNT(*) FROM shipments_naive").fetchone()[0])  # 2
```

#### 2. Optimal: Atomic `(orders + outbox)` Producer + `ON CONFLICT DO NOTHING` Consumer Ledger **Effectively-Once!**

Recording `event_id` inside the consumer's local transaction turns at-least-once transport into exact single side-effect execution.

```sql
CREATE TABLE orders (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL) STRICT;
CREATE TABLE outbox (event_id TEXT PRIMARY KEY, payload TEXT NOT NULL) STRICT;
CREATE TABLE consumer_seen (event_id TEXT PRIMARY KEY) STRICT;

-- Producer: atomic single-DB commit
BEGIN;
INSERT INTO orders VALUES (501, 4900);
INSERT INTO outbox VALUES ('evt_501', '{"order_id":501}');
COMMIT;

-- Consumer Delivery #1 (inserts 1 row -> execute shipment!):
INSERT INTO consumer_seen VALUES ('evt_501') ON CONFLICT(event_id) DO NOTHING RETURNING event_id;
-- evt_501

-- Consumer Delivery #2 (duplicate retry -> 0 rows returned -> skip safely!):
INSERT INTO consumer_seen VALUES ('evt_501') ON CONFLICT(event_id) DO NOTHING RETURNING event_id;
-- (0 rows)
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE orders (id INTEGER PRIMARY KEY, cents INTEGER NOT NULL) STRICT;
CREATE TABLE outbox (event_id TEXT PRIMARY KEY, payload TEXT NOT NULL) STRICT;
CREATE TABLE consumer_seen (event_id TEXT PRIMARY KEY) STRICT;
""")

with con:
    con.execute("INSERT INTO orders VALUES (501, 4900)")
    con.execute("INSERT INTO outbox VALUES ('evt_501', '{\"order_id\":501}')")


def consume_idempotent(event_id):
    cur = con.execute("INSERT INTO consumer_seen VALUES (?) ON CONFLICT(event_id) DO NOTHING", (event_id,))
    return "processed" if cur.rowcount == 1 else "duplicate_ignored"


print(consume_idempotent("evt_501"), consume_idempotent("evt_501"))
# processed duplicate_ignored
```

3. The Outbox Relay Loses One Event per Day: Sequence Gaps

```text
Scenario: Your relay polls   SELECT ... FROM outbox WHERE id > $last ORDER BY id   and remembers the last id.
It works in tests. In production, about one order per day is never published, although its row IS in the
outbox table. There is no error in any log. Explain it, reproduce it, and fix it (PostgreSQL).
```

#### 1. Baseline: Cursor on the `id` Sequence **A Late Commit Hides Below the Cursor**

An `IDENTITY` or sequence value is given out at `INSERT` time, not at `COMMIT` time. Transaction A takes id 1 and is slow. Transaction B takes id 2 and commits. The relay sees only id 2 and moves its cursor to 2. Then A commits id 1, but the relay never looks below 2 again.

```javascript
// npm install pg     (tested with PostgreSQL 19)
const { Client } = require("pg");
async function open() {
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    return c;
}

async function main() {
    const [a, b, relay] = [await open(), await open(), await open()];
    // outbox: (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payload text)
    let last = 0;
    const poll = async () => {
        const { rows } = await relay.query("SELECT id::int, payload FROM outbox WHERE id > $1 ORDER BY id", [last]);
        if (rows.length) last = rows.at(-1).id;
        return rows.map((r) => r.payload);
    };

    await a.query("BEGIN");
    await a.query("INSERT INTO outbox (payload) VALUES ('order-A')"); // takes id 1, not committed yet
    await b.query("INSERT INTO outbox (payload) VALUES ('order-B')"); // takes id 2, committed at once
    console.log(await poll()); // [ 'order-B' ]
    await a.query("COMMIT");
    console.log(await poll()); // []   <-- order-A is committed, but its id 1 is below the cursor
    for (const c of [a, b, relay]) await c.end();
}
main();
```

#### 2. Optimal: Read Only Rows Older Than Every Running Transaction **Nothing Is Skipped**

Store the transaction id in each row, and let the relay read only rows whose transaction is older than the oldest one still running: `tx < pg_snapshot_xmin(pg_current_snapshot())`. While A is open, the relay waits. The price: one long transaction delays all events.

```javascript
// npm install pg     (tested with PostgreSQL 19)
const { Client } = require("pg");
async function open() {
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    return c;
}

async function main() {
    const [a, b, relay] = [await open(), await open(), await open()];
    // outbox: (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    //          tx xid8 NOT NULL DEFAULT pg_current_xact_id(), payload text)
    let cursor = ["0", "0"];
    const poll = async () => {
        const { rows } = await relay.query(`
            SELECT tx::text, id::text, payload FROM outbox
            WHERE tx < pg_snapshot_xmin(pg_current_snapshot())
              AND (tx, id) > ($1::text::xid8, $2::bigint)
            ORDER BY tx, id`, cursor);
        if (rows.length) cursor = [rows.at(-1).tx, rows.at(-1).id];
        return rows.map((r) => r.payload);
    };

    await a.query("BEGIN");
    await a.query("INSERT INTO outbox (payload) VALUES ('order-A')");
    await b.query("INSERT INTO outbox (payload) VALUES ('order-B')");
    console.log(await poll()); // []                          <-- A is still running, so wait
    await a.query("COMMIT");
    console.log(await poll()); // [ 'order-A', 'order-B' ]
    for (const c of [a, b, relay]) await c.end();
}
main();
// Two simpler fixes: (1) no cursor at all: claim rows with FOR UPDATE SKIP LOCKED and delete them after sending;
// (2) read the WAL with Debezium, because the WAL is already in commit order.
```

> **Interactive animation:** `q40-outbox-sequence-gap`

---

<a id="41-consensus-raft-leases-and-linearizability"></a>

## 41. Consensus, Raft, Leases & Linearizability

### Theory

- **Linearizability** `Real-Time Single-Object Recency` <!-- good -->
- **Serializability** `Multi-Object Tx Isolation (Any Order)` <!-- good -->
- **Strict Serializability** `Serializability + Linearizability` <!-- great -->
- **Raft Quorum (`2f + 1`)** `5 Nodes Tolerate 2 Failures (3 Majority)` <!-- great -->

Two distributed-systems properties with similar-sounding names solve completely different problems:

1. **Linearizability vs Serializability:**
   1. **Linearizability (Atomic Consistency / Recency):** Concerns *one* object in **real wall-clock time** — once a write of `v2` finishes (or any read observes `v2`), every read starting afterwards in real time **must** return `v2` (or newer).
   2. **Serializability (Multi-Object Transaction Isolation):** Concerns *multi-row transactions* — the schedule equals *some* serial execution, **even if** a read-only transaction reads a consistent 10-second-old MVCC snapshot (`T_read` is simply ordered before `T_write` in the serial order!).
   3. **Strict Serializability (`External Consistency` — Spanner):** Combines **both** — multi-row transactions appear atomic *and* respect real-time happens-before order!
2. **`CAP` & `PACELC` Reality Check:** When a network **P**artition splits a cluster into a `2`-node minority and `3`-node majority, **CP** stores reject writes/linearizable reads on the `2`-node minority to prevent divergence, whereas **AP** stores accept divergent writes on both sides. **`PACELC`** reminds us that **E**lse (during the `99.99%` of time with zero partition!), **PC/EC** systems still pay WAN quorum **L**atency for **C**onsistency, whereas **PA/EL** systems serve `1`-ms local reads at eventual **C**onsistency.
3. **Raft Consensus Internals (Ongaro & Ousterhout 2014; CockroachDB, TiKV, YugabyteDB, etcd):**
   1. **Monotonic Terms & Election Safety:** Time divides into numbered **`term`s**. To win election in `term T`, a candidate needs votes from a strict majority **`floor(N / 2) + 1`**, **AND each voter votes at most once per term, and only if `(cand.lastLogTerm, cand.lastLogIndex) >= (voter.lastLogTerm, voter.lastLogIndex)`**! Because any two majorities overlap in `>= 1` node, a candidate missing a majority-committed entry can **never** win election (**Leader Completeness**)!
   2. **Commit Rule:** Leader appends entry `(term, index, cmd)`, replicates via `AppendEntries`, and commits once `>= majority` in the *current term* `fsync` it to their Raft logs.
   3. **Linearizable Reads (`ReadIndex` vs `Leader Leases`):** Reading directly from a leader's RAM without checking leadership risks **stale split-brain reads** if that leader was silently network-partitioned 3 seconds ago while the majority elected a new leader! **`ReadIndex`** records `commitIndex` and sends a tiny log-free heartbeat round to confirm majority leadership (`1` WAN RTT, zero disk write, zero clock assumptions!), while **Leader Leases** grant a time-bounded lease (`0` RTT local reads assuming bounded clock drift!).

> **Diagram:** `raft-commit` — An entry is committed when 3 of 5 nodes have it on disk. The leader writes entry 7 and sends it to four followers. Two followers confirm → with the leader that makes 3 of 5 → committed. The slow node and the unreachable node get the entry later.

```text
Example 1: Why Raft Vote Comparison Uses `(lastLogTerm, lastLogIndex)` — NEVER Log Length Alone!

  Candidate A Log: [term 1] [term 1] [term 2] [term 2] [term 2]  (length = 5, lastTerm = 2 — old partitioned leader!)
  Voter B Log:     [term 1] [term 1] [term 3]                    (length = 3, lastTerm = 3 — committed in term 3!)

  Comparing length alone (`5 >= 3`) would elect Candidate A and OVERWRITE committed `[term 3]`!
  Lexicographic `(2, 5) >= (3, 3)` is FALSE ==> Voter B denies vote! Committed `[term 3]` is 100% protected!
```

> **Analogy** 🏛️
>
> **Picture it — parliamentary sessions (`Terms`) and certified minutes (`(lastTerm, lastIndex)`)**
>
> A speaker returning from a week without cell service carrying 50 pages of rough notes from **Session #2** cannot overrule a clerk holding 3 pages of ratified law enacted by majority quorum in **Session #3**. Higher session number (`lastLogTerm`) always outranks page count (`lastLogIndex`).

> **Interactive animation:** `t41-raft-log-and-readindex`

```python
# Raft RequestVote: term check + log up-to-dateness rule
# (a real voter also refuses if it already voted for another candidate in the same term)
def raft_grant_vote(c_term, c_log_term, c_log_idx, v_term, v_log_term, v_log_idx):
    if c_term < v_term:
        return False
    return (c_log_term, c_log_idx) >= (v_log_term, v_log_idx)


print(raft_grant_vote(4, 2, 9, 3, 3, 6))  # False (longer old-term log rejected!)
print(raft_grant_vote(4, 3, 6, 3, 3, 6))  # True
```

- **Strength — Odd cluster sizes (`3` or `5`) optimize fault tolerance.** Notice `N = 4` (majority `3`, tolerates `1` failure) tolerates the **exact same `1` failure** as `N = 3` (majority `2`, tolerates `1` failure) while requiring *more* write acks — always deploy `3` or `5` Raft voting nodes!
- **Strength — Multi-Raft scales horizontally.** Databases like CockroachDB and TiKV run thousands of independent Raft groups (one per key range of a few hundred MB) so leaders spread across every node!
- **Weakness — Cross-continent WAN RTT floor.** A 3-continent Raft group (`US-East`, `EU-West`, `AP-Northeast`) pays `~70–150 ms` speed-of-light RTT on every consensus write commit.

> **Warning**
>
> If a partitioned minority node keeps timing out and incrementing its `term` (`term 5 → 6 → 7 ... 900`), when the partition heals its high `term 900` forces the healthy majority leader to step down and trigger an unnecessary disruptive election! Always enable Raft **`Pre-Vote`** (a candidate checks if a majority *would* vote for it before incrementing `term`).

#### Using Consensus Without Writing It

1. **You will almost never write Raft yourself.** You use it through etcd, Consul, ZooKeeper, a distributed SQL database, or a queue such as Kafka (KRaft).
2. **Keep the data small.** A consensus store is for leader names, locks, and settings, not for user data. Every write needs a majority of disks.
3. **A lock from such a store is a lease with a time limit.** A process can pause (garbage collection, a frozen VM) and wake up after its lease has ended, still believing that it holds the lock.
4. **So use a fencing token:** the store gives a number that only grows, and the protected resource rejects smaller numbers (topic 36). Without this check, no lock service can be fully safe.
5. **Spread the voters over 3 zones.** Three voters in 2 zones do not survive the loss of the zone with two of them.
6. **An even number of voters does not help:** 4 voters survive one failure, the same as 3, and every write needs one more answer.

### Questions

1. Enforcing Raft Election Safety With Lexicographic `(lastLogTerm, lastLogIndex)` Comparison

```text
Scenario: In `term 4`, Candidate A presents `(last_log_term = 2, last_log_idx = 9)` to a voter holding
`(voter_term = 3, last_log_term = 3, last_log_idx = 6)`. Next, Candidate B presents `(3, 6)`.
Compare naive log-length voting against Raft's lexicographic `(term, index)` rule.
```

#### 1. Baseline: Naive Log-Length Comparison `c_idx >= v_idx` **Elects Stale Candidate A (`9 >= 6`) -> Data Loss!**

Candidate A's 9 uncommitted entries from dead `term 2` would overwrite the voter's committed `term 3` entry!

```python
def buggy_length_vote(c_idx, v_idx):
    return c_idx >= v_idx


print(buggy_length_vote(9, 6))  # True  <-- Violates Leader Completeness!
```

```javascript
function buggyLengthVote(cIdx, vIdx) {
    return cIdx >= vIdx;
}

console.log(buggyLengthVote(9, 6)); // true
```

#### 2. Optimal: Raft Lexicographic `(c_log_term, c_log_idx) >= (v_log_term, v_log_idx)` **`False` for A, `True` for B**

Comparing `lastLogTerm` first (`2 < 3`) rejects Candidate A and elects Candidate B (`(3, 6) >= (3, 6)`).

```python
def raft_grant_vote(c_term, c_log_term, c_log_idx, v_term, v_log_term, v_log_idx):
    if c_term < v_term:
        return False
    return (c_log_term, c_log_idx) >= (v_log_term, v_log_idx)


print(raft_grant_vote(4, 2, 9, 3, 3, 6))  # False
print(raft_grant_vote(4, 3, 6, 3, 3, 6))  # True
```

```javascript
function raftGrantVote(cTerm, cLogTerm, cLogIdx, vTerm, vLogTerm, vLogIdx) {
    if (cTerm < vTerm) return false;
    if (cLogTerm !== vLogTerm) return cLogTerm > vLogTerm;
    return cLogIdx >= vLogIdx;
}

console.log(raftGrantVote(4, 2, 9, 3, 3, 6)); // false
console.log(raftGrantVote(4, 3, 6, 3, 3, 6)); // true
```

> **Interactive animation:** `q41-raft-vote-safety`

2. Guarding Linearizable Reads Against Deposed Partitioned Leaders (`ReadIndex`)

```text
Scenario: A 5-node Raft group splits `(2 | 3)`: old leader `n1` sits in the `2`-node minority (`acked = 2`),
while the `3`-node majority elects `n4` (`acked = 3`) and updates balance to `"fresh_balance"`.
Ensure `n1` refuses linearizable reads while `n4` serves `"fresh_balance"`.
```

#### 1. Baseline: Unchecked Local Leader RAM Read **Minority Ex-Leader Serves `"stale_balance"`!**

`n1` still has `is_leader == True` locally until it hears a higher term from the unreachable majority.

```python
def unsafe_local_read(is_leader, local_val):
    return local_val if is_leader else "NOT_LEADER"


print(unsafe_local_read(True, "stale_balance"))  # stale_balance
```

```javascript
function unsafeLocalRead(isLeader, localVal) {
    return isLeader ? localVal : "NOT_LEADER";
}

console.log(unsafeLocalRead(true, "stale_balance")); // stale_balance
```

#### 2. Optimal: `ReadIndex` Heartbeat Quorum Confirmation (`acked >= floor(N/2) + 1`) **Rejects Minority `n1`, Serves `n4`**

Requiring `>= 3` of `5` heartbeat acknowledgements blocks deposed `n1` (`2 < 3`) from violating linearizability.

```python
def raft_read_index(is_leader, acked_nodes, cluster_size, local_val):
    majority = (cluster_size // 2) + 1
    if not is_leader or acked_nodes < majority:
        return "REJECT_NO_QUORUM"
    return local_val


print(raft_read_index(True, 2, 5, "stale_balance"))  # REJECT_NO_QUORUM
print(raft_read_index(True, 3, 5, "fresh_balance"))  # fresh_balance
```

```javascript
function raftReadIndex(isLeader, ackedNodes, clusterSize, localVal) {
    const majority = Math.floor(clusterSize / 2) + 1;
    if (!isLeader || ackedNodes < majority) return "REJECT_NO_QUORUM";
    return localVal;
}

console.log(raftReadIndex(true, 2, 5, "stale_balance")); // REJECT_NO_QUORUM
console.log(raftReadIndex(true, 3, 5, "fresh_balance")); // fresh_balance
```

---

<a id="42-distributed-sql-and-cloud-native-storage-disaggregation"></a>

## 42. Distributed SQL & Cloud-Native Storage Disaggregation

### Theory

- **Spanner (`TrueTime` + Paxos)** `Atomic/GPS Clock, Commit Wait of a Few ms` <!-- great -->
- **CockroachDB (`HLC` + Raft)** `Commodity NTP + Uncertainty Restart` <!-- great -->
- **Aurora / Neon Disaggregation** `"The Log IS the Database" (WAL Only)` <!-- great -->
- **Aurora Write Quorum** `4 of 6 Storage Copies Across 3 AZs` <!-- great -->

Modern cloud databases shattered two classic bottlenecks — manual application sharding and monolithic local-disk network amplification — via two landmark architectures:

1. **Shared-Nothing Distributed SQL (`Google Spanner`, `CockroachDB`, `TiDB`, `YugabyteDB`):**
   1. Presents a single PostgreSQL/SQL endpoint backed by auto-splitting sorted key-value ranges (a few hundred MB each), each replicated via **Multi-Raft / Multi-Paxos**, executing distributed SQL transactions via **`MVCC` + `2PC`-over-Consensus**.
   2. **Ordering Global Snapshots Across Machines (`TrueTime` vs `HLC`):**
      - **Google Spanner (`TrueTime`):** Installs GPS receivers + rubidium atomic clocks in every datacenter so `TT.now()` returns guaranteed bounds `[earliest, latest]` with a small uncertainty `ε` (`1–7 ms` in the 2012 paper). By **waiting about `2ε` before releasing commit locks (`Commit Wait`)**, Spanner guarantees `T1 < T2` in real time implies `ts(T1) < ts(T2)` globally — allowing **lock-free consistent multi-shard read-only queries across the entire planet**!
      - **CockroachDB / YugabyteDB (`Hybrid Logical Clocks — HLC`):** Runs on standard cloud VMs without atomic hardware clocks (configured maximum clock offset `250–500 ms`). Combines physical NTP time with Lamport logical counters; if a reader at `read_ts` encounters a value written inside its clock-uncertainty window `(read_ts, read_ts + max_offset]`, it simply **bumps `read_ts` and restarts the read (`Read Restart`)**!
2. **Cloud-Native Compute-Storage Disaggregation (`Amazon Aurora`, `Neon`, `Google AlloyDB`):**
   1. Running traditional PostgreSQL over mirrored network block storage (`EBS`) writes **every mutation 3–4 times across the network**: WAL redo record (`200 B`), `8 KB` Full-Page Write (`FPW`) after checkpoint, and `8 KB` dirty data-page flush — replicated across network mirrors (`> 33 KB` of network traffic for a `200 B` update!).
   2. **"The Log Is the Database" (Verbitski et al., SIGMOD 2017):** Strip checkpointing, background page flushing, and `full_page_writes` out of the SQL compute node completely! Aurora's compute sends **ONLY `200 B` WAL redo records** to `6` storage nodes across `3` Availability Zones and commits as soon as **`4` of `6`** ack. Neon uses the same idea with other parts: WAL goes to a Paxos quorum of `3` *safekeepers*, and *pageservers* build pages from it. The storage tier coalesces WAL records into `8 KB` data pages asynchronously on demand!
   3. **Payoff:** far less network traffic (`27.6×` in the simple model below), **zero torn-page `FPW` tax**, **fast crash recovery** (no long ARIES Redo scan at startup, because storage applies redo all the time), up to `15` zero-copy read replicas sharing the exact same storage fleet, and **instant 1-second Copy-on-Write database branches** for CI/PR previews (Neon)!

```text
Example 1: Traditional Postgres on Network Block Storage vs Aurora Disaggregated WAL Storage

Traditional Compute + Mirrored EBS (`1` 200-Byte Row Update):
  [Postgres Compute] ──(200B WAL + 8192B FPW + 8192B Dirty Page) x 2 Mirrors──► 33,168 Bytes on Network!

Aurora Compute-Storage Disaggregation (`1` 200-Byte Row Update):
  [Stateless SQL Compute + RAM Cache] ──(ONLY 200B WAL x 6 AZ Storage Nodes)──►  1,200 Bytes on Network! (27.6x Less!)
                                               │ (4/6 Quorum Commit!)
                                               ▼
                                   [Smart Storage Tier Materializes 8KB Pages From WAL in Background]
```

> **Analogy** 📰
>
> **Picture it — faxing entire 50-page newspapers (`EBS Pages`) vs texting 1-line headline diffs (`Aurora WAL`)**
>
> Traditional cloud block storage faxes the entire newspaper page twice every time one stock ticker changes. **Compute-Storage Disaggregation** texts only the 20-byte ticker update to six regional printing presses that typeset pages locally whenever someone requests a copy.

> **Interactive animation:** `t42-aurora-disaggregation-vs-spanner`

```python
# Compare network bytes shipped for one 200-byte update: Traditional EBS vs Aurora WAL-only storage
def traditional_ebs_network_bytes(wal_b=200, fpw_b=8192, page_b=8192, mirrors=2):
    return (wal_b + fpw_b + page_b) * mirrors


def disaggregated_wal_network_bytes(wal_b=200, replicas=6):
    return wal_b * replicas


print(traditional_ebs_network_bytes(), disaggregated_wal_network_bytes())  # 33168 1200
```

- **Strength — Scale-to-zero & instant PR branching (Neon) vs multi-region active writes (Spanner/CockroachDB).** Disaggregated single-writer Postgres wins on zero-latency single-region compatibility & cost; Distributed SQL wins when single-writer CPU saturates or global active-active multi-region SQL is required.
- **Strength — Aurora's `4/6` write and `3/6` read quorum (`3` AZs × `2` copies).** Losing a whole Availability Zone leaves `4` copies, so writes continue. Losing an AZ **plus one more** node leaves `3`: writes stop until a copy is rebuilt, but no data is lost.
- **Weakness — Cold storage-tier page fetch RTT.** A Buffer Pool miss on disaggregated storage fetches over internal datacenter RPC (`~0.3–1 ms` vs `0.08 ms` local NVMe), making generous local L1/L2 NVMe/RAM caching (AlloyDB / Neon Local File Cache) essential.

> **Warning**
>
> Lifting-and-shifting an app built for `< 0.2 ms` local single-node Postgres (`50` sequential SQL round-trips per HTTP request!) directly onto a **multi-region Distributed SQL cluster** (`40 ms` cross-region consensus per write!) turns a `10 ms` API endpoint into a **`2,000 ms` disaster**! Batch statements (`CTE`s / multi-row `UPSERT`s), co-locate regional data via geo-partitioning, and eliminate chatty `N + 1` loops before going multi-region.

#### Which Kind of "Distributed Postgres"?

Many products promise "PostgreSQL, but it scales". They solve different problems:

1. **One writer, shared storage** (Aurora, AlloyDB, Neon): full PostgreSQL behaviour, quick replicas and clones. The write limit is still one machine.
2. **Sharded PostgreSQL** (Citus; Vitess does this for MySQL): many normal servers behind a router. Very good when almost every query contains the tenant id. Queries across shards are slower and more limited.
3. **Distributed SQL** (Spanner, CockroachDB, YugabyteDB, TiDB): every node accepts writes, and transactions work across nodes. Each write pays for consensus, and hot rows need more care.
4. **Aurora DSQL** (generally available since May 2025): a serverless distributed SQL service that speaks the PostgreSQL protocol. It takes no locks while a transaction runs and checks for conflicts at `COMMIT`, so your code **must** retry `40001` (topic 35).
5. **Ask before you choose:** What is the largest single tenant? Can we shard by tenant? Do we need writes in several regions, or only fast reads there? Most teams need number 1 for many years.

### Questions

1. Quantifying Network Write Amplification: Mirrored Block Storage vs Log-Disaggregated Storage

```text
Scenario: One `200-byte` row update after a checkpoint triggers WAL (`200 B`), a Full-Page Image (`8192 B`),
and a later dirty-page flush (`8192 B`) across `2` mirrored EBS volumes. Compare against shipping only `200 B`
WAL across `6` disaggregated storage replicas.
```

#### 1. Baseline: Monolithic Engine Over `2x`-Mirrored Network Block Storage **`33,168` Bytes Shipped!**

Page-granularity block devices amplify a `200-byte` logical mutation by `165×` on the network.

```python
def traditional_net_bytes(wal_b=200, fpw_b=8192, page_b=8192, mirrors=2):
    return (wal_b + fpw_b + page_b) * mirrors


print(traditional_net_bytes())  # 33168
```

```javascript
function traditionalNetBytes(walB = 200, fpwB = 8192, pageB = 8192, mirrors = 2) {
    return (walB + fpwB + pageB) * mirrors;
}

console.log(traditionalNetBytes()); // 33168
```

#### 2. Optimal: Aurora Log-Only Storage Disaggregation (`6` Replicas) **`1,200` Bytes (`27.6x` Reduction!)**

Eliminating `FPW` and dirty-page network flushes cuts network bandwidth `27.6×` while tripling replica durability (`6` copies vs `2`).

```python
def disaggregated_net_bytes(wal_b=200, storage_replicas=6):
    return wal_b * storage_replicas


print(disaggregated_net_bytes())  # 1200
```

```javascript
function disaggregatedNetBytes(walB = 200, storageReplicas = 6) {
    return walB * storageReplicas;
}

console.log(disaggregatedNetBytes()); // 1200
```

> **Interactive animation:** `q42-log-is-the-database`

2. Detecting Hybrid Logical Clock (`HLC`) Uncertainty-Window Read Restarts

```text
Scenario: A Distributed SQL reader starts at `read_ts = 1000` on a cluster with `max_clock_offset = 50`.
Determine whether encountering a tuple committed at `ts = 1020` vs `ts = 980` triggers an HLC Read Restart.
```

#### 1. Baseline: Trusting Raw NTP Timestamps Without Uncertainty Window **Misses Causal Write at `1020`!**

If a slightly fast neighbor clock stamped `1020` *before* our reader actually started in real time, ignoring `(1000, 1050]` skips a write that causally preceded our read!

```python
def naive_ntp_visible(read_ts, tuple_ts):
    return tuple_ts <= read_ts


print(naive_ntp_visible(1000, 1020))  # False  <-- Risk of causal anomaly under +20ms clock skew!
```

```javascript
function naiveNtpVisible(readTs, tupleTs) {
    return tupleTs <= readTs;
}

console.log(naiveNtpVisible(1000, 1020)); // false
```

#### 2. Optimal: HLC Uncertainty Interval Check `read_ts < tuple_ts <= read_ts + max_offset` **`True` (`1020`) vs `False` (`980`)**

`1020 ∈ (1000, 1050]` triggers a fast Read Restart at `read_ts = 1020`, whereas `980 <= 1000` is unambiguously in the past (`False`).

```python
def needs_hlc_read_restart(read_ts, max_offset, tuple_ts):
    return read_ts < tuple_ts <= (read_ts + max_offset)


print(needs_hlc_read_restart(1000, 50, 1020))  # True
print(needs_hlc_read_restart(1000, 50, 980))   # False
```

```javascript
function needsHlcReadRestart(readTs, maxOffset, tupleTs) {
    return tupleTs > readTs && tupleTs <= readTs + maxOffset;
}

console.log(needsHlcReadRestart(1000, 50, 1020)); // true
console.log(needsHlcReadRestart(1000, 50, 980));  // false
```

---

<a id="43-olap-warehouses-lakehouses-and-cdc-pipelines"></a>

## 43. OLAP Warehouses, Lakehouses & CDC Pipelines

### Theory

- **Polling `updated_at > ?`** `Misses Hard DELETEs & Hammers OLTP!` <!-- bad -->
- **Log-Based `CDC` (Debezium)** `Streams WAL Create/Update/Delete` <!-- great -->
- **Lakehouse (`Iceberg` / `Delta`)** `ACID Manifests + Time Travel on S3` <!-- great -->
- **MPP Shuffle / Broadcast** `Broadcast Small Dim; Hash-Shuffle Big` <!-- good -->

Connecting your live OLTP primary to analytical consumers cleanly relies on **Log-Based Change Data Capture (`CDC`)** feeding an **MPP Data Warehouse** or **Open Data Lakehouse**:

1. **Why Log-Based `CDC` (Debezium + Kafka) Beats `updated_at` SQL Polling:**
   1. Polling `SELECT * FROM orders WHERE updated_at > last_ts` every minute **completely misses hard `DELETE`s** (leaving deleted GDPR/cancelled rows alive forever as ghosts in the warehouse!), misses rapid intermediate state transitions (`pending → paid → refunded` inside 30 seconds), and taxes OLTP indexes.
   2. **Log-Based `CDC`** reads the primary's logical WAL stream (`pgoutput` / MySQL `binlog`) directly — emitting ordered `(op: 'c'|'u'|'d', before, after, lsn)` events with zero extra table queries!
2. **Open Data Lakehouses (`Apache Iceberg`, `Delta Lake`, `Apache Hudi` over S3 Parquet):**
   1. Raw S3 Parquet folders had no transactions: concurrent writers corrupted readers, schema renames broke downstream jobs, and deleting 1 user required rewriting multi-terabyte partitions offline.
   2. **Iceberg Architecture:** Wraps immutable Parquet files in a hierarchical **ACID Metadata Tree** (`Catalog Atomic Pointer → Snapshot Metadata JSON → Manifest List → Manifests with per-file column min/max Zone Maps → Data & Positional/Equality Delete Parquet files`).
   3. Readers pin a snapshot ID for **100% isolated reads** while writers prepare new Parquet files + new manifest metadata and commit via **one atomic compare-and-swap catalog pointer flip** — giving S3 full **ACID isolation, Partition Evolution, and `AS OF` Time Travel**!
3. **MPP Distributed Join Execution (Broadcast Join vs Shuffle Hash Join):** In Snowflake, BigQuery, Spark, Trino, and ClickHouse, joining a `2 TB` `events` fact table with a `5 MB` `countries` dimension broadcasts `countries` to every worker (**Broadcast Join — `0` fact network shuffle!**); joining two `1 TB` tables re-partitions both across the network by `hash(join_key)` (**Shuffle Hash Join**).

```text
Example 1: Log-Based WAL `CDC` + Apache Iceberg Snapshot Lineage on Object Storage

  [Postgres WAL] ──(Debezium Logical Slot: c/u/d)──► [Kafka / Stream] ──► [Iceberg Writer]
                                                                                  │
  Iceberg Catalog Pointer ──► Snapshot s300 (ts=300): [p3_compacted.parquet] ◄────┘
       (Time Travel!)     └── Snapshot s200 (ts=200): [p1.parquet, p2.parquet]
                          └── Snapshot s100 (ts=100): [p1.parquet]
```

> **Analogy** 🎞️
>
> **Picture it — Git commits over immutable blobs (`Iceberg`) fed by a live wiretap (`CDC`)**
>
> Polling `updated_at` is asking coworkers at 5 PM *"What changed today?"* (nobody mentions files they threw in the shredder!). **Log-Based `CDC`** taps the shredder and printer feed directly, while **Apache Iceberg** versions terabyte Parquet tables on S3 the exact same way **Git** commits immutable trees so `git checkout @yesterday` (`FOR SYSTEM_TIME AS OF`) works instantaneously.

> **Interactive animation:** `t43-cdc-to-iceberg-lakehouse`

```python
# Polling misses hard DELETE of row 2, whereas WAL CDC ('c', 'u', 'd') keeps analytical mirror exact
def sync_polling(live_rows, mirror, last_ts):
    for pk, val, ts in live_rows:
        if ts > last_ts:
            mirror[pk] = val
    return mirror


def sync_cdc(events, mirror):
    for op, pk, val in events:
        if op in ("c", "u"):
            mirror[pk] = val
        elif op == "d":
            mirror.pop(pk, None)
    return mirror


print(sync_polling([(1, "paid", 20)], {1: "open", 2: "cancelled"}, 10))      # {1: 'paid', 2: 'cancelled'}
print(sync_cdc([("u", 1, "paid"), ("d", 2, None)], {1: "open", 2: "cancelled"}))  # {1: 'paid'}
```

- **Strength — Multi-engine open storage.** One Iceberg table on S3 can be written by Flink/Spark and queried directly in place by DuckDB, Trino, Snowflake, and BigQuery with zero vendor lock-in copy!
- **Strength — Equality/Positional Delete Files (`Merge-on-Read`).** GDPR deletes write a tiny `4 KB` delete-vector file immediately without rewriting a `512 MB` Parquet file until background compaction runs!
- **Weakness — Small-file explosion from streaming CDC.** Flushing tiny `50 KB` Parquet files every second creates millions of S3 objects that kill query planning; buffer streaming micro-batches (`1–5 min`) and run continuous Iceberg `rewrite_data_files` compaction!

> **Warning**
>
> Always configure **`max_slot_wal_keep_size`** (PostgreSQL 13+) and alert on replication-slot lag whenever connecting Debezium / Flink / Airbyte CDC to an OLTP primary! An unmonitored paused CDC connector is one of the most frequent causes of primary PostgreSQL disk-exhaustion outages.

#### Iceberg Version 3: Cheaper Deletes and Row History

1. **Version 1** could only add and replace whole files. **Version 2** added delete files: a small file says "row 17 of file A is deleted". Many small delete files make reads slow.
2. **Version 3** adds **deletion vectors**: at most one compact bitmap per data file, stored in a Puffin file. The reader loads one bitmap and skips the deleted rows.
3. **Row lineage:** every row gets a stable `_row_id` and the number of its last change. A consumer can ask "what changed since snapshot 200?" without comparing whole tables.
4. **New types** include `VARIANT` for semi-structured data and geometry types.
5. **Check support first.** Every engine that writes or reads the table must understand version 3. AWS added deletion vectors and row lineage in late 2025, and Snowflake's version 3 support became generally available in May 2026.
6. **Maintenance stays your job:** combine small files, expire old snapshots, and remove orphan files. Managed tables (for example S3 Tables) do this for you.

### Questions

1. Eliminating Ghost Deleted Rows in Analytical Mirrors: `updated_at` Polling vs WAL `CDC`

```text
Scenario: Warehouse mirror currently holds `{1: 'open', 2: 'cancelled'}` synced at `ts = 10`.
In OLTP, Row `1` updates to `'paid'` (`ts = 20`) and Row `2` is **hard-deleted** (`DELETE FROM orders WHERE id = 2`).
Compare resulting warehouse state under `updated_at` polling vs WAL `CDC` replay.
```

#### 1. Baseline: `WHERE updated_at > 10` SQL Polling **Leaves Ghost Row `2` Alive Forever!**

Because Row `2` no longer exists in the OLTP table, `SELECT ... WHERE updated_at > 10` never returns Row `2`, leaving `{1: 'paid', 2: 'cancelled'}` permanently inflated in revenue reports!

```python
def sync_via_polling(source_rows, mirror, last_ts):
    out = dict(mirror)
    for pk, val, ts in source_rows:
        if ts > last_ts:
            out[pk] = val
    return out


print(sync_via_polling([(1, "paid", 20)], {1: "open", 2: "cancelled"}, 10))
# {1: 'paid', 2: 'cancelled'}
```

```javascript
function syncViaPolling(sourceRows, mirror, lastTs) {
    const out = { ...mirror };
    for (const [pk, val, ts] of sourceRows) {
        if (ts > lastTs) out[pk] = val;
    }
    return out;
}

console.log(syncViaPolling([[1, "paid", 20]], { 1: "open", 2: "cancelled" }, 10));
// { '1': 'paid', '2': 'cancelled' }
```

#### 2. Optimal: Log-Based `CDC` Op Stream (`'u'` + `'d'`) **Exact Mirror `{1: 'paid'}`**

Logical WAL decoding emits `('d', 2, None)` from the deleted tuple's replica identity, purging Row `2` cleanly.

```python
def sync_via_cdc(cdc_events, mirror):
    out = dict(mirror)
    for op, pk, val in cdc_events:
        if op in ("c", "u"):
            out[pk] = val
        elif op == "d":
            out.pop(pk, None)
    return out


print(sync_via_cdc([("u", 1, "paid"), ("d", 2, None)], {1: "open", 2: "cancelled"}))
# {1: 'paid'}
```

```javascript
function syncViaCdc(cdcEvents, mirror) {
    const out = { ...mirror };
    for (const [op, pk, val] of cdcEvents) {
        if (op === "c" || op === "u") out[pk] = val;
        else if (op === "d") delete out[pk];
    }
    return out;
}

console.log(syncViaCdc([["u", 1, "paid"], ["d", 2, null]], { 1: "open", 2: "cancelled" }));
// { '1': 'paid' }
```

> **Interactive animation:** `q43-cdc-vs-polling`

2. Resolving Lakehouse `FOR SYSTEM_TIME AS OF` Time-Travel Snapshots

```text
Scenario: Iceberg metadata records snapshots `[(100, ['p1.parquet']), (200, ['p1.parquet', 'p2.parquet']), (300, ['p3_compacted.parquet'])]`.
Resolve the exact Parquet file manifest for a reproducible ML audit query at `AS OF ts = 250` vs latest `ts = 300`.
```

#### 1. Baseline: Mutable Overwritten Data Lake Directory **Only `['p3_compacted.parquet']` Exists — History Lost!**

In-place file overwrites destroy historical reproducibility and break concurrent readers mid-compaction.

```python
current_folder = ["p3_compacted.parquet"]
print(current_folder)  # ['p3_compacted.parquet']
```

```javascript
const currentFolder = ["p3_compacted.parquet"];
console.log(currentFolder); // [ 'p3_compacted.parquet' ]
```

#### 2. Optimal: Immutable Snapshot Manifest Selection (`max ts <= query_ts`) **`['p1.parquet', 'p2.parquet']` at `250`**

Retaining immutable data files until snapshot expiration lets auditors query `ts = 250` while live users query compacted `ts = 300` concurrently with zero locks.

```python
def iceberg_files_as_of(snapshots, query_ts):
    eligible = [files for ts, files in snapshots if ts <= query_ts]
    return eligible[-1] if eligible else []


snaps = [(100, ["p1.parquet"]), (200, ["p1.parquet", "p2.parquet"]), (300, ["p3_compacted.parquet"])]
print(iceberg_files_as_of(snaps, 250), iceberg_files_as_of(snaps, 300))
# ['p1.parquet', 'p2.parquet'] ['p3_compacted.parquet']
```

```javascript
function icebergFilesAsOf(snapshots, queryTs) {
    const eligible = snapshots.filter(([ts]) => ts <= queryTs);
    return eligible.length ? eligible[eligible.length - 1][1] : [];
}

const snaps = [[100, ["p1.parquet"]], [200, ["p1.parquet", "p2.parquet"]], [300, ["p3_compacted.parquet"]]];
console.log(icebergFilesAsOf(snaps, 250), icebergFilesAsOf(snaps, 300));
// [ 'p1.parquet', 'p2.parquet' ] [ 'p3_compacted.parquet' ]
```

3. The CDC Consumer Restarted and Now the Warehouse Is Wrong

```text
Scenario: A CDC consumer applies change events to a mirror table and saves its position every 100 events.
It crashed after event 3 but had saved only position 1, so events 2 and 3 are delivered again. In another
case, a snapshot reader sent an OLD copy of row 7 after the live stream had already sent a newer one.
Make the consumer correct for repeated and late events.
```

#### 1. Baseline: Apply Every Event as It Comes **Old Data Overwrites New Data**

At-least-once delivery means repeats are normal. A repeated upsert is harmless only if nothing newer was applied in between.

```javascript
const events = [
    { lsn: 100, op: "u", id: 7, status: "pending" },
    { lsn: 110, op: "u", id: 7, status: "paid" },
    { lsn: 120, op: "d", id: 8 },
    { lsn: 100, op: "u", id: 7, status: "pending" }, // delivered again after the restart
    { lsn: 90, op: "u", id: 8, status: "open" },     // late snapshot copy of a row that is already deleted
];

const mirror = new Map([[8, "open"]]);
for (const e of events) e.op === "d" ? mirror.delete(e.id) : mirror.set(e.id, e.status);
console.log([...mirror]); // [ [ 7, 'pending' ], [ 8, 'open' ] ]   <-- both rows are wrong
```

#### 2. Optimal: Store the Log Position per Row and Ignore Older Events **Same Result Every Time**

Keep the position (LSN) of the last change with each row. Apply an event only if it is newer. Keep deleted rows as markers for a while; otherwise a late event brings them back, exactly like the tombstones in an LSM tree (topic 20).

```javascript
const events = [
    { lsn: 100, op: "u", id: 7, status: "pending" },
    { lsn: 110, op: "u", id: 7, status: "paid" },
    { lsn: 120, op: "d", id: 8 },
    { lsn: 100, op: "u", id: 7, status: "pending" },
    { lsn: 90, op: "u", id: 8, status: "open" },
];

const mirror = new Map([[8, { lsn: 80, status: "open" }]]);
function apply(e) {
    const current = mirror.get(e.id);
    if (current && e.lsn <= current.lsn) return;                       // repeated or late: ignore
    mirror.set(e.id, { lsn: e.lsn, status: e.op === "d" ? null : e.status }); // null = deleted marker
}

for (const e of events) apply(e);
for (const e of events) apply(e); // applying everything a second time changes nothing
console.log([...mirror].map(([id, row]) => [id, row.status])); // [ [ 8, null ], [ 7, 'paid' ] ]
// In SQL: MERGE ... WHEN MATCHED AND s.lsn > t.lsn THEN UPDATE ...
```

---

<a id="unit-8"></a>

## Unit 8 — Production Operations, Security, Debugging & Playbooks

How to harden multi-tenant databases with RBAC, Row-Level Security (`RLS`), and HMAC blind indexes, ship zero-downtime schema changes without lock-queue pile-ups, run PgBouncer + HA + PITR topologies, triage live production incidents, and apply the complete course cheat sheet and decision playbook.

---

<a id="44-database-security-rls-encryption-and-auditing"></a>

## 44. Database Security: RBAC, Row-Level Security & Encryption

### Theory

- **App Runtime Role** `DML Only (NEVER Superuser / Owner!)` <!-- great -->
- **Row-Level Security (`RLS`)** `Kernel-Enforced Multi-Tenant Filter` <!-- great -->
- **TLS Wire Verification** `sslmode=verify-full` (Not Just `require`!) <!-- great -->
- **Encrypted PII Equality** `AES-GCM Ciphertext + HMAC Blind Index` <!-- great -->

Defense-in-depth database security assumes an application endpoint **will** eventually ship a missing `WHERE` filter or leak a read-only credential, and ensures neither mistake escalates into a cross-tenant breach:

1. **Three-Role Least-Privilege Separation (`RBAC`):**
   1. **`db_migrator` (CI/CD Deploy Pipeline Only):** Owns tables and runs `CREATE / ALTER` migrations.
   2. **`app_runtime` (Live Web/Worker Pods):** Granted **only** `SELECT, INSERT, UPDATE, DELETE` on specific app tables — **cannot** `DROP TABLE`, `TRUNCATE`, bypass `RLS`, or invoke `COPY TO PROGRAM`!
   3. **`analytics_ro` (BI / Replica Readers):** Granted `SELECT` only on PII-masked views or a dedicated replica with a strict `statement_timeout`.
2. **Multi-Tenant Row-Level Security (`RLS` in PostgreSQL):**
   1. In a shared-schema B2B SaaS database, a single developer forgetting `AND tenant_id = $1` on a new export endpoint leaks every customer's rows!
   2. Enabling **`ALTER TABLE invoices ENABLE ROW LEVEL SECURITY; ALTER TABLE invoices FORCE ROW LEVEL SECURITY;`** with `CREATE POLICY tenant_iso ON invoices USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::int)` makes the **database engine itself** rewrite *every* `SELECT`, `UPDATE`, and `DELETE` to filter by the transaction's `SET LOCAL app.tenant_id = '42'`! Even `SELECT * FROM invoices;` returns **only Tenant 42's rows**!
3. **Layered Encryption (`Transit → Rest → Field-Level Blind Index`):**
   1. **In Transit:** Enforce TLS 1.3 with **`sslmode=verify-full`** (`sslmode=require` encrypts packets without checking the server certificate's hostname, remaining vulnerable to active MITM spoofing!).
   2. **At Rest & Backups:** AES-256 disk/snapshot encryption + KMS key rotation protects against stolen drives/S3 buckets, **not** against compromised SQL credentials or DBA `SELECT`s.
   3. **Application Field-Level Encryption + HMAC Blind Index:** Encrypt sensitive PII (`ssn`, `iban`) in the app using **randomized `AES-256-GCM`** (different ciphertext every time!). When exact equality search (`WHERE ssn = ?`) is required, store a companion **`ssn_bidx = trunc_128(HMAC-SHA256(kms_pepper, normalize(ssn)))`** column and index `ssn_bidx` — `O(log N)` B+Tree lookup with zero plaintext ever touching database RAM, WAL, or backups!

```text
Example 1: How PostgreSQL `RLS` + `SET LOCAL` Neutralizes a Forgotten `WHERE tenant_id` Bug

  HTTP Middleware opens Tx:  BEGIN; SET LOCAL app.tenant_id = '42';
  Buggy Endpoint runs:       SELECT id, cents FROM invoices;   (Forgot `WHERE tenant_id = 42`!)
                                    │
                                    ▼
  Postgres RLS Policy Engine automatically injects:
                             WHERE tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::int  (42)
                                    │
                                    ▼
  Result: Returns ONLY Tenant 42's rows [(1, 5000), (3, 1200)] — Tenant 99's row (2, 88000) is invisible!
```

> **Analogy** 🏨
>
> **Picture it — hotel elevator keycards (`RLS`) vs trusting guests to press only their own floor**
>
> Application-level `WHERE tenant_id = ?` puts a polite sign in the elevator asking guests only to press Floor 42. **Row-Level Security (`RLS`)** wires the elevator controller to your keycard (`SET LOCAL app.tenant_id = '42'`) so pressing *any* other floor button refuses to open the doors.

> **Interactive animation:** `t44-rls-multi-tenant-shield`

```sql
-- PostgreSQL RLS policy pattern (paired with transaction-scoped `SET LOCAL` for PgBouncer safety!):
-- ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE invoices FORCE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_iso ON invoices
--     USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::integer)
--     WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::integer);

-- Runnable SQLite security-barrier view equivalent demonstrating automatic session scoping:
CREATE TABLE session_ctx (tenant_id INTEGER NOT NULL);
INSERT INTO session_ctx VALUES (42);

CREATE TABLE invoices_raw (id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL, cents INTEGER NOT NULL);
INSERT INTO invoices_raw VALUES (1, 42, 5000), (2, 99, 88000), (3, 42, 1200);

CREATE VIEW invoices AS
    SELECT id, tenant_id, cents FROM invoices_raw
    WHERE tenant_id = (SELECT tenant_id FROM session_ctx LIMIT 1);

-- Even with ZERO `WHERE` clause, Tenant 99's $880 invoice is completely hidden!
SELECT id, cents FROM invoices;
-- 1|5000
-- 3|1200
```

- **Strength — `SET LOCAL` + `RLS` works seamlessly with PgBouncer transaction pooling.** Because `SET LOCAL app.tenant_id = '42'` resets automatically at `COMMIT`/`ROLLBACK`, pooled connections never leak Tenant 42's context to the next HTTP request!
- **Strength — `WITH CHECK` blocks cross-tenant writes too.** `RLS` `USING` filters reads/updates/deletes, while `WITH CHECK` blocks a buggy `INSERT` from writing a row tagged with `tenant_id = 99`!
- **Weakness — Superusers and table owners bypass `RLS` unless `FORCE ROW LEVEL SECURITY` is set.** Always run app traffic as a non-superuser, non-owner `NOBYPASSRLS` role AND enable `FORCE ROW LEVEL SECURITY`!

> **Warning**
>
> Never use unsalted `SHA-256(ssn)` as a searchable blind index! Because US SSNs have only `10^9` possible values, an attacker who steals a backup precomputes all `10^9` unsalted SHA-256 hashes on a single GPU in **under 1 second**! Always use **`HMAC-SHA256` keyed with a high-entropy secret pepper stored in KMS/Vault outside the database**.

#### Row-Level Security: Details That Cause Real Bugs

1. **`SET LOCAL` cannot take a bound parameter.** `SET LOCAL app.tenant_id = $1` is a syntax error, and building the string yourself opens SQL injection. Use the function: `SELECT set_config('app.tenant_id', $1, true)`. The `true` means "only for this transaction".
2. **After the transaction, the setting is an empty string, not `NULL`.** On a pooled connection, `current_setting('app.tenant_id', true)::int` then fails with `invalid input syntax for type integer: ""`. Wrap it: `NULLIF(current_setting('app.tenant_id', true), '')::int`. Now a missing tenant means "no rows".
3. **Views run with the rights of their owner.** A view that is owned by a superuser or the table owner can show all tenants. Create it `WITH (security_invoker = true)` (PostgreSQL 15+).
4. **Index the tenant column first** in every index, because every query now contains `tenant_id = ...`.
5. **Unique constraints and foreign keys ignore RLS.** An "already exists" error can tell a user that another tenant has this value. Make it `UNIQUE (tenant_id, email)`.
6. **Test it as the application role,** not as `postgres`. Superusers and `BYPASSRLS` roles never see the policy.

```sql
-- PostgreSQL, as role app_runtime. invoices: (1, tenant 42), (2, tenant 99), (3, tenant 42)
BEGIN;
SELECT set_config('app.tenant_id', '42', true);
SELECT id, cents FROM invoices;            -- 1|5000 and 3|1200
SELECT count(*) FROM v_all;                -- 3   <-- normal view owned by a superuser: leaks tenant 99
SELECT count(*) FROM v_safe;               -- 2   <-- WITH (security_invoker = true)
INSERT INTO invoices VALUES (4, 99, 1);
-- ERROR:  new row violates row-level security policy for table "invoices"
ROLLBACK;
```

#### Passwords, Roles, and Newer Login Methods

1. **Use SCRAM, not MD5.** `scram-sha-256` has been the default since PostgreSQL 14. MD5 passwords are deprecated since version 18, and version 19 prints a warning at login. Find old ones: `SELECT rolname FROM pg_authid WHERE rolpassword LIKE 'md5%'`.
2. **Better: no long-lived passwords.** Cloud databases accept short-lived tokens (IAM login), and PostgreSQL 18+ supports OAuth.
3. **Since PostgreSQL 15,** normal users cannot create tables in the `public` schema of a new database. In an older or upgraded database, run `REVOKE CREATE ON SCHEMA public FROM PUBLIC`.
4. **Use ready-made roles** for tools: `pg_read_all_data` for a reporting user and `pg_monitor` for monitoring, instead of superuser.

### Questions

1. Enforcing Automatic Tenant Scoping When Application Code Omits `WHERE tenant_id`

```text
Scenario: `invoices_raw` holds `[(1, 42, 5000), (2, 99, 88000), (3, 42, 1200)]`. Active session belongs
to `tenant_id = 42`. Compare an unprotected table read against a kernel/view-enforced tenant policy when
a developer runs `SELECT id, cents FROM invoices` with no `WHERE` clause.
```

#### 1. Baseline: Unprotected Table Access Without `RLS` **Leaks Tenant `99`'s `88000`-Cent Invoice!**

One missing `WHERE` filter exposes every tenant in the database.

```sql
SELECT id, cents FROM invoices_raw;
-- 1|5000
-- 2|88000
-- 3|1200
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE invoices_raw (id INTEGER PRIMARY KEY, tenant_id INTEGER, cents INTEGER);
INSERT INTO invoices_raw VALUES (1, 42, 5000), (2, 99, 88000), (3, 42, 1200);
""")
print(con.execute("SELECT id, cents FROM invoices_raw").fetchall())
# [(1, 5000), (2, 88000), (3, 1200)]
```

#### 2. Optimal: Session-Bound Tenant Policy (`RLS` / Security View) **Returns Only `[(1, 5000), (3, 1200)]`**

Binding session context at transaction start ensures omitted `WHERE` clauses never cross tenant boundaries.

```sql
SELECT id, cents FROM invoices;
-- 1|5000
-- 3|1200
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE session_ctx (tenant_id INTEGER NOT NULL);
INSERT INTO session_ctx VALUES (42);
CREATE TABLE invoices_raw (id INTEGER PRIMARY KEY, tenant_id INTEGER, cents INTEGER);
INSERT INTO invoices_raw VALUES (1, 42, 5000), (2, 99, 88000), (3, 42, 1200);
CREATE VIEW invoices AS
    SELECT id, tenant_id, cents FROM invoices_raw
    WHERE tenant_id = (SELECT tenant_id FROM session_ctx LIMIT 1);
""")
print(con.execute("SELECT id, cents FROM invoices").fetchall())
# [(1, 5000), (3, 1200)]
```

> **Interactive animation:** `q44-rls-policy`

2. Generating Keyed `HMAC-SHA256` Blind Indexes for `O(log N)` Lookups Over Encrypted PII

```text
Scenario: Normalize `"123-45-6789"` and `"123456789"` and compute a `16-hex-char` keyed `HMAC-SHA256`
blind-index token using secret pepper `b"kms-pepper-v1"` so equality lookups hit a B+Tree without storing plaintext.
```

#### 1. Baseline: Unkeyed `SHA-256` Without Secret KMS Pepper **Reversible in `< 1s` via GPU Rainbow Table!**

An attacker with a leaked DB dump hashes `000000000..999999999` offline without needing app secrets.

```python
import hashlib

print(hashlib.sha256(b"123456789").hexdigest()[:16])  # 15e2b0d3c33891eb  (crackable offline!)
```

```javascript
const crypto = require("crypto");
console.log(crypto.createHash("sha256").update("123456789").digest("hex").slice(0, 16)); // 15e2b0d3c33891eb
```

#### 2. Optimal: Normalized Keyed `HMAC-SHA256` Blind Index **Unbreakable Without KMS Key + Exact Match**

Canonicalizing dashes/whitespace before `HMAC` lets `"123-45-6789"` match `"123456789"` while keeping DB backups opaque.

```python
import hashlib
import hmac


def blind_index_token(kms_pepper: bytes, raw_ssn: str) -> str:
    normalized = raw_ssn.replace("-", "").strip().encode()
    return hmac.new(kms_pepper, normalized, hashlib.sha256).hexdigest()[:16]


t1 = blind_index_token(b"kms-pepper-v1", "123-45-6789")
t2 = blind_index_token(b"kms-pepper-v1", "123456789")
print(t1, t1 == t2)  # 50f5773d7fb1e725 True
```

```javascript
const crypto = require("crypto");

function blindIndexToken(kmsPepper, rawSsn) {
    const normalized = rawSsn.replace(/-/g, "").trim();
    return crypto.createHmac("sha256", kmsPepper).update(normalized).digest("hex").slice(0, 16);
}

const t1 = blindIndexToken("kms-pepper-v1", "123-45-6789");
const t2 = blindIndexToken("kms-pepper-v1", "123456789");
console.log(t1, t1 === t2); // 50f5773d7fb1e725 true
```

3. "It Works on My Machine": RLS Fails Only on the Connection Pool

```text
Scenario: The policy is USING (tenant_id = current_setting('app.tenant_id', true)::int).
On a new connection without a tenant, SELECT returns 0 rows, as planned. In production a health check
  SELECT count(*) FROM invoices
sometimes fails with   ERROR:  invalid input syntax for type integer: ""
Why only sometimes, and what is the correct policy?
```

#### 1. Baseline: Cast the Setting Directly **Works on a New Connection, Fails on a Used One**

On a new connection, the setting has never existed, so `current_setting(..., true)` returns `NULL`, and `NULL::int` is fine. As soon as one transaction has used `SET LOCAL`, PostgreSQL knows the name. After `COMMIT` it goes back to the empty string, and `''::int` is an error. The pool decides which connection the health check gets.

```sql
-- PostgreSQL, one connection
SELECT current_setting('app.tenant_id', true) IS NULL;            -- t      (never set: NULL)
BEGIN; SELECT set_config('app.tenant_id', '42', true); COMMIT;
SELECT current_setting('app.tenant_id', true) = '';               -- t      (now an empty string)
SELECT current_setting('app.tenant_id', true)::int;
-- ERROR:  invalid input syntax for type integer: ""
```

#### 2. Optimal: `NULLIF(..., '')::int` **No Tenant Means No Rows, on Every Connection**

`NULLIF(x, '')` turns the empty string into `NULL`. Then `tenant_id = NULL` is `UNKNOWN`, and no row is visible. The failure is safe in both versions (no data leaks), but this one does not break innocent queries.

```sql
CREATE POLICY tenant_iso ON invoices
    USING      (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::int)
    WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::int);
```

```javascript
// The rule that the policy follows, for the three states of a pooled connection
const nullIf = (a, b) => (a === b ? null : a);
const visible = (setting, rowTenant) => {
    const tenant = nullIf(setting, "");
    return tenant !== null && Number(tenant) === rowTenant;
};
for (const setting of [null, "", "42"]) console.log(JSON.stringify(setting), visible(setting, 42), visible(setting, 99));
// null false false
// "" false false
// "42" true false
```

---

<a id="45-zero-downtime-migrations-expand-contract-and-online-ddl"></a>

## 45. Zero-Downtime Migrations: Expand-Contract & Online DDL

### Theory

- **DDL #1 Mandatory Guard** `SET lock_timeout = '2s';` <!-- great -->
- **Online Index Build** `CREATE INDEX CONCURRENTLY` <!-- great -->
- **Online `FK` / `CHECK`** `ADD ... NOT VALID` -> `VALIDATE` <!-- great -->
- **Lock-Queue Pile-Up** `Waiting DDL Blocks ALL Reads Behind It!` <!-- bad -->

Why does a `1`-millisecond metadata `ALTER TABLE` sometimes take a high-traffic website **completely offline for 15 seconds**? Because of **FIFO Lock-Queue Starvation**:

1. **Anatomy of the Lock-Queue Death Spiral:**
   1. At `t = 0s`, an internal dashboard starts a `12-second` `SELECT` holding a weak `ACCESS SHARE` lock on `orders`.
   2. A moment later, your deploy script runs `ALTER TABLE orders ADD COLUMN ...` requesting an `ACCESS EXCLUSIVE` lock — which conflicts with `ACCESS SHARE`, so **`ALTER TABLE` enters the wait queue**.
   3. **The Trap:** To prevent writer starvation, **every new `SELECT` and `INSERT` on `orders` now queues BEHIND the waiting `ALTER TABLE`**! At `500 QPS`, about **`6,000` live customer requests pile up** before `t = 12s`!
   4. **The Cure:** Always run **`SET lock_timeout = '2s';`** before every DDL statement! If the lock isn't acquired within `2s`, the migration aborts and the queue behind it drains at once (about `1,000` requests waited, none longer than `2 s`). The script then retries 5 seconds later. On a very busy table use a shorter limit, such as `200ms`.
2. **Zero-Lock Online DDL Idioms (PostgreSQL / MySQL `ALGORITHM=INPLACE, LOCK=NONE`):**
   1. **Adding a Nullable or Constant-Default Column:** Instant metadata-only catalog update in PostgreSQL 11+ (`O(1)`, zero table rewrite — *provided the `DEFAULT` is non-volatile*, e.g. `'free'`, not `clock_timestamp()` or random!).
   2. **Building Indexes Online:** Always use **`CREATE INDEX CONCURRENTLY`** (and `DROP INDEX CONCURRENTLY`), which allows concurrent reads and writes across two background heap scans.
   3. **Adding `FOREIGN KEY` or `CHECK` (or Replacing `NOT NULL` Scans):** Step 1: `ALTER TABLE orders ADD CONSTRAINT chk_pos CHECK (cents >= 0) NOT VALID;` (`1 ms` lock; validates all *new* writes immediately!). Step 2: `ALTER TABLE orders VALIDATE CONSTRAINT chk_pos;` (scans existing rows online under `SHARE UPDATE EXCLUSIVE` without blocking reads or writes!).
3. **Four-Deploy Expand-and-Contract Pattern (Renaming/Splitting Columns or Changing Types):**
   1. **Deploy 1 (Expand):** Add new nullable column; deploy app code that **dual-writes** both old and new columns while still reading old.
   2. **Job 2 (Chunked Keyset Backfill):** Backfill historical rows in short `2,000–5,000`-row transactions (`WHERE id > last_id ORDER BY id LIMIT 5000`) with `50 ms` pauses so `autovacuum` and replication lag keep up!
   3. **Deploy 3 (Switch Reads + `NOT VALID`/`VALIDATE`):** Switch app reads to the new column and validate constraints online.
   4. **Deploy 4 (Contract):** Stop writing old column, verify zero readers remain, and drop old column.

> **Diagram:** `lock-queue` — One waiting ALTER TABLE blocks everybody behind it. A report holds a light lock for 12 s → ALTER TABLE wants the strongest lock and waits → every new SELECT waits behind the ALTER. With `lock_timeout = 2s` the ALTER gives up and the queue drains.

```text
Example 1: The FIFO Lock-Queue Death Spiral vs `SET lock_timeout = '2s'`

Without `lock_timeout`:
  [12s Report SELECT (Holds ACCESS SHARE)] ◄── [ALTER TABLE (Waits for ACCESS EXCLUSIVE)] ◄── [6,000 Blocked Customer SELECT/INSERTs!]

With `SET lock_timeout = '2s'`:
  At 2.0s: `ALTER TABLE` aborts itself (`canceling statement due to lock timeout`)
           ==> Queue drains (nobody waited more than 2s). Script sleeps 5s and succeeds in 1 ms after the report finishes!
```

> **Analogy** 🛃
>
> **Picture it — a wide-load truck waiting to cross a one-lane bridge**
>
> While one slow cyclist takes two minutes pedaling across the bridge (`12s SELECT`), a wide-load truck pulls up to the tollgate demanding all lanes clear (`ACCESS EXCLUSIVE`). Every ordinary car arriving behind the wide-load truck gets stuck in a two-mile traffic jam — unless the wide-load driver has a rule: *"If the bridge isn't empty in 2 seconds, pull onto the shoulder and try again in a minute"* (`SET lock_timeout = '2s'`).

> **Interactive animation:** `t45-lock-queue-and-expand-contract`

```python
# Chunked primary-key range backfill avoiding long table locks and 2x MVCC table bloat
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, tier TEXT)")
con.executemany("INSERT INTO users VALUES (?, NULL)", [(i,) for i in range(1, 8)])

last_id, batches = 0, 0
while True:
    with con:
        rows = con.execute(
            """
            UPDATE users SET tier = 'free'
            WHERE id IN (SELECT id FROM users WHERE id > ? AND tier IS NULL ORDER BY id LIMIT 3)
            RETURNING id
            """,
            (last_id,),
        ).fetchall()
    if not rows:
        break
    last_id = max(r[0] for r in rows)
    batches += 1

print(batches, con.execute("SELECT COUNT(*) FROM users WHERE tier = 'free'").fetchone()[0])  # 3 7
```

- **Strength — Zero customer-visible deploy blips.** Combining `lock_timeout`, `CONCURRENTLY`, `NOT VALID → VALIDATE`, and chunked backfills eliminates deploy-time latency spikes on `10,000 QPS` primaries.
- **Strength — Instant rollback safety.** During Phases 1–3 of Expand-and-Contract, rolling app pods back to `v1` works immediately because the old column is still populated!
- **Weakness — More deploy steps for breaking renames.** Resist the temptation to "just rename the column quickly at 2 AM" — automated linters (`squawk` for PostgreSQL DDL) catch unsafe locks in CI before merge!

> **Warning**
>
> Adding a `NOT NULL` constraint directly via `ALTER TABLE big_table ALTER COLUMN col SET NOT NULL;` acquires an `ACCESS EXCLUSIVE` lock and **scans all 100M rows while freezing the entire table** — *unless* PostgreSQL already sees a `VALID` **`CHECK (col IS NOT NULL)`** constraint on that column! Add `CHECK (col IS NOT NULL) NOT VALID`, `VALIDATE` it online, and *then* `SET NOT NULL` finishes in `1 ms`!

#### Newer Shortcuts and Cleanup Steps (PostgreSQL)

1. **`NOT NULL` without a long lock (PostgreSQL 18+):** `ADD CONSTRAINT ... NOT NULL col NOT VALID`, then `VALIDATE CONSTRAINT`. The detour with a `CHECK` constraint is no longer needed.
2. **A failed `CREATE INDEX CONCURRENTLY` leaves an invalid index.** It is not used for reads, but every write still updates it once it is marked ready. Find it and drop it before you try again.
3. **`NOT ENFORCED` (PostgreSQL 18+)** documents a foreign key without checking it, for example during a large import. Version 18 can switch a foreign key to `ENFORCED` later, and that step checks all rows.
4. **Type changes:** `int` to `bigint` rewrites the table. Use expand and contract with a new column. `varchar(50)` to `varchar(100)` or to `text` is instant.
5. **MySQL:** ask for the method that you expect, `ALTER TABLE ... , ALGORITHM=INSTANT`. If MySQL cannot do it that way, it fails at once instead of rebuilding the table. For big rebuilds, teams use `gh-ost` or `pt-online-schema-change`.

```sql
-- PostgreSQL 18+
ALTER TABLE big ADD CONSTRAINT big_tier_nn NOT NULL tier NOT VALID;    -- fast; new rows are checked from now on
INSERT INTO big VALUES (3, NULL);
-- ERROR:  null value in column "tier" of relation "big" violates not-null constraint
-- ...backfill the old rows in batches...
ALTER TABLE big VALIDATE CONSTRAINT big_tier_nn;                       -- reads all rows, does not block writes

-- After a failed CREATE UNIQUE INDEX CONCURRENTLY (duplicate values in the column):
SELECT indexrelid::regclass, indisvalid FROM pg_index WHERE NOT indisvalid;
-- d_email|f
DROP INDEX CONCURRENTLY d_email;
```

### Questions

1. Preventing API Outages From DDL Lock-Queue Starvation With `lock_timeout`

```text
Scenario: A `12-second` report holds `ACCESS SHARE` on `orders` while traffic arrives at `500 QPS`.
Compare requests stalled behind `ALTER TABLE` with `lock_timeout = None` vs `lock_timeout = 2` seconds.
```

#### 1. Baseline: Unbounded `ALTER TABLE` Wait (`lock_timeout = None`) **`6,000` Requests Stalled (`OUTAGE_QUEUED`)!**

Every incoming API query queues behind the blocked `ACCESS EXCLUSIVE` waiter for the full `12` seconds, exhausting app connection pools.

```python
# Returns (requests that had to wait, longest wait in seconds, result)
def ddl_queue_impact(blocker_sec, lock_timeout_sec, qps=500):
    if lock_timeout_sec is None or lock_timeout_sec >= blocker_sec:
        return blocker_sec * qps, blocker_sec, "OUTAGE_QUEUED"
    return lock_timeout_sec * qps, lock_timeout_sec, "DDL_ABORTED_WILL_RETRY"


print(ddl_queue_impact(12, None, 500))  # (6000, 12, 'OUTAGE_QUEUED')
```

```javascript
// Returns [requests that had to wait, longest wait in seconds, result]
function ddlQueueImpact(blockerSec, lockTimeoutSec, qps = 500) {
    if (lockTimeoutSec === null || lockTimeoutSec >= blockerSec) {
        return [blockerSec * qps, blockerSec, "OUTAGE_QUEUED"];
    }
    return [lockTimeoutSec * qps, lockTimeoutSec, "DDL_ABORTED_WILL_RETRY"];
}

console.log(ddlQueueImpact(12, null, 500)); // [ 6000, 12, 'OUTAGE_QUEUED' ]
```

#### 2. Optimal: Fail-Fast `SET lock_timeout = '2s'` + Retry Loop **Aborts DDL Safely Before Pool Exhaustion**

Aborting the migration attempt at `2s` releases the queued requests: `1,000` of them waited, none longer than `2 s`. The script retries once the report ends.

```python
# Returns (requests that had to wait, longest wait in seconds, result)
def ddl_queue_impact(blocker_sec, lock_timeout_sec, qps=500):
    if lock_timeout_sec is None or lock_timeout_sec >= blocker_sec:
        return blocker_sec * qps, blocker_sec, "OUTAGE_QUEUED"
    return lock_timeout_sec * qps, lock_timeout_sec, "DDL_ABORTED_WILL_RETRY"


print(ddl_queue_impact(12, 2, 500))  # (1000, 2, 'DDL_ABORTED_WILL_RETRY')
```

```javascript
// Returns [requests that had to wait, longest wait in seconds, result]
function ddlQueueImpact(blockerSec, lockTimeoutSec, qps = 500) {
    if (lockTimeoutSec === null || lockTimeoutSec >= blockerSec) {
        return [blockerSec * qps, blockerSec, "OUTAGE_QUEUED"];
    }
    return [lockTimeoutSec * qps, lockTimeoutSec, "DDL_ABORTED_WILL_RETRY"];
}

console.log(ddlQueueImpact(12, 2, 500)); // [ 1000, 2, 'DDL_ABORTED_WILL_RETRY' ]
```

> **Interactive animation:** `q45-ddl-lock-queue`

2. Keyset-Bounded Chunked Backfill Without Long Row Locks

```text
Scenario: Backfill `tier = 'free'` across `7` `NULL` user rows in bounded transactions of `batch_size = 3`
advancing strictly by primary key `id > last_id` (`O(log N)` seek per chunk, never rescanning from row 1!).
```

#### 1. Baseline: Monolithic Single-Statement `UPDATE users SET tier = 'free'` **Locks Entire Table & Doubles MVCC Footprint!**

On a 50M-row table, one single `UPDATE` generates 50M dead tuples before `VACUUM` can touch a single one.

```sql
-- Anti-pattern on multi-million-row production tables:
UPDATE users SET tier = 'free' WHERE tier IS NULL;
```

```python
# 50M rows updated in 1 transaction = 50M dead tuples pinned simultaneously = 2x table disk bloat!
print("single_tx_dead_tuples:", 50_000_000)  # single_tx_dead_tuples: 50000000
```

#### 2. Optimal: Keyset `id > last_id` Chunked Transactions (`3` Batches) **Short `< 5 ms` Locks, Vacuum-Friendly**

Each `3`-row batch commits immediately so `autovacuum` recycles dead tuples continuously between chunks.

```sql
CREATE TABLE users (id INTEGER PRIMARY KEY, tier TEXT);
INSERT INTO users VALUES (1, NULL), (2, NULL), (3, NULL), (4, NULL), (5, NULL), (6, NULL), (7, NULL);

-- Batch 1 (last_id = 0 -> updates 1, 2, 3):
UPDATE users SET tier = 'free'
WHERE id IN (SELECT id FROM users WHERE id > 0 AND tier IS NULL ORDER BY id LIMIT 3)
RETURNING id;
-- 1
-- 2
-- 3
```

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, tier TEXT)")
con.executemany("INSERT INTO users VALUES (?, NULL)", [(i,) for i in range(1, 8)])

last_id, batches = 0, 0
while True:
    with con:
        rows = con.execute(
            """
            UPDATE users SET tier = 'free'
            WHERE id IN (SELECT id FROM users WHERE id > ? AND tier IS NULL ORDER BY id LIMIT 3)
            RETURNING id
            """,
            (last_id,),
        ).fetchall()
    if not rows:
        break
    last_id = max(r[0] for r in rows)
    batches += 1

print(batches, con.execute("SELECT COUNT(*) FROM users WHERE tier = 'free'").fetchone()[0])
# 3 7
```

---

<a id="46-connection-multiplexing-ha-topologies-and-pitr"></a>

## 46. Connection Multiplexing, HA Topologies & PITR

### Theory

- **PgBouncer `Transaction` Mode** `2,000 App Sockets -> ~50 DB Conns!` <!-- great -->
- **Transaction-Mode Safe Config** `SET LOCAL` (Resets at `COMMIT`) <!-- great -->
- **Patroni + `etcd` HA Lease** `Auto-Demote Primary Before Split-Brain` <!-- great -->
- **PITR Target Action** `recovery_target_time` + `promote` <!-- great -->

Scaling an OLTP cluster to thousands of serverless functions or Kubernetes pods with `99.99%` uptime requires three operational layers in front of and beneath the database engine:

1. **Connection Multiplexing (`PgBouncer`, `PgDog`, AWS RDS Proxy; `ProxySQL` for MySQL):**
   1. **`Session` Pooling:** Holds 1 dedicated Postgres backend process for the client's entire socket lifetime (`2,000` idle app sockets = `2,000` Postgres processes = OOM!).
   2. **`Transaction` Pooling (Production Standard):** Attaches a Postgres backend process **only from `BEGIN` until `COMMIT`/`ROLLBACK`**, returning it to the shared pool during the `98%` of wall-clock time the app spends serializing JSON, waiting on HTTP I/O, or idling! `2,000` app clients easily multiplex over **`40–60` active Postgres connections**!
   3. **Transaction-Mode Rules:** Never rely on session-level state persisting between transactions (`SET` without `LOCAL`, session-level `pg_advisory_lock()`, `LISTEN/NOTIFY`, or `TEMP TABLE` without `ON COMMIT DROP`)! Always use **`SET LOCAL`** and `pg_advisory_xact_lock()`, and enable PgBouncer `1.21+` **`max_prepared_statements`** if your driver uses protocol-level prepared statements!
2. **Consensus-Backed High Availability (`Patroni` + `etcd`/Raft + `HAProxy`):**
   1. **Never build 2-node auto-failover without a 3rd witness/quorum voter!** If the link between Primary and Standby breaks, a 2-node cluster cannot distinguish *"Primary died"* from *"network cable unplugged"* — promoting the Standby creates instant Split-Brain!
   2. **Patroni Lease Architecture:** Primary must renew a `TTL` leader key inside a `3`- or `5`-node `etcd` Raft cluster every `loop_wait` (`10s`, `ttl = 30s`). If the Primary loses quorum contact with `etcd`, its local watchdog **demotes Postgres to read-only (or Linux `softdog` kernel-fences the box) *before* the `30s` TTL expires** — so when `etcd` elects the most caught-up Standby at `t = 31s`, **at most one writable Primary ever exists**!
   3. **Read/Write Routing:** `HAProxy` / `Envoy` polls Patroni's REST `/primary` (`200 OK` only on active Leader → Port `5000` RW) and `/replica?lag=10MB` (`200 OK` only on healthy non-lagging Replicas → Port `5001` RO).
3. **Point-in-Time Recovery (`PITR`) Drill Architecture:** Continuous physical base backups (`pgBackRest` / `WAL-G`) + encrypted S3 WAL archiving allow spinning up an isolated clone replaying WAL up to `recovery_target_time = '2026-04-10 14:02:58+00'` (one second before an accidental `DELETE`), pausing in read-only mode to inspect the recovered rows, and either promoting the clone or exporting the lost rows back into production!

```text
Example 1: Full Production HA + Transaction-Multiplexed + PITR Topology

  [2,000 App Pods] ──► [PgBouncer (Transaction Mode: 50 Server Conns)]
                              │                           │
                     (Port 5000 RW)                (Port 5001 RO, lag < 10MB)
                              ▼                           ▼
                   [Primary (Patroni)] ══(Semi-Sync WAL)══► [Standby 1] + [Standby 2]
                      │           │
       (10s Lease)    ▼           └──(Async WAL-G / pgBackRest)──► [Immutable S3 PITR Archive]
             [3-Node etcd Raft]
```

> **Analogy** 🚕
>
> **Picture it — 2,000 commuters owning private cars (`Session`) vs 50 shared taxis (`Transaction Mode`)**
>
> If 2,000 office workers each drive a private car to work and leave it parked on downtown streets for 7 hours and 50 minutes (`Session Pooling`), downtown gridlocks. If 50 continuous taxis pick up riders only for the 2-minute ride and immediately pick up the next rider (`Transaction Pooling`), 2,000 commuters move faster with `40×` less street space — provided nobody leaves their briefcase on the backseat expecting the exact same taxi tonight (`SET LOCAL`!).

> **Interactive animation:** `t46-pgbouncer-and-ha-failover`

```ini
# pgbouncer.ini — High-scale production transaction-multiplexing template
[pgbouncer]
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 50
reserve_pool_size = 10
max_prepared_statements = 200
server_idle_timeout = 300
query_wait_timeout = 5
```

- **Strength — Absorbs serverless / Lambda connection storms.** `3,000` concurrent cold-start functions queue milliseconds inside PgBouncer's C event loop while Postgres stays flat at `50` optimal CPU-bound backends.
- **Strength — Sub-30-second automated failover with zero data loss.** Pairing Patroni `maximum_lag_on_failover` + `1` synchronous standby guarantees only an up-to-date standby can claim the `etcd` leader key.
- **Weakness — `LISTEN / NOTIFY` & session locks require a dedicated direct/session pool.** Route background pub/sub listeners and DDL migration runners through a separate small `pool_mode = session` port!

> **Warning**
>
> Using **`SET app.tenant_id = '42'`** (session-scoped!) instead of **`SET LOCAL app.tenant_id = '42'`** (transaction-scoped!) on a `pool_mode = transaction` multiplexer is a **critical cross-tenant security vulnerability**: after Tenant 42 commits, their dirty session variable stays attached to that backend connection and is inherited by the next unauthenticated or un-set request!

#### A Restore Drill You Can Run Every Month

A backup is only a hope until somebody has restored it. Automate these steps on a temporary machine:

1. **Restore** the newest base backup to an empty server, with a recovery target of 10 minutes ago.
2. **Measure** the time from the start until the first successful query. This is your real RTO. Write it down every month and watch how it grows with the data.
3. **Check the content,** not only that the server starts: compare row counts of the 10 largest tables with production, find the newest `created_at`, and run `pg_amcheck` to look for corruption.
4. **Check the keys.** The drill must use the same access rights and encryption keys as a real emergency, and at least two people must be able to get them.
5. **Delete** the machine and send the result to the team. Raise an alarm when the drill did **not** run.

#### Failover From the Application's Side

1. **Existing connections break.** The driver reports an error such as `57P01` (terminated by administrator) or a closed socket. The pool must throw these connections away.
2. **DNS can be stale.** Keep the TTL low, or use a proxy (HAProxy, PgBouncer, RDS Proxy). Many drivers accept several hosts: `postgresql://a,b/app?target_session_attrs=read-write` finds the current primary.
3. **The last `COMMIT` can be unclear.** If the connection dies while you wait for the answer, the transaction may or may not be saved. Only an idempotency key makes a retry safe (topic 9).
4. **Set a connect timeout and retry with a random wait,** or all application servers reconnect in the same second and overload the new primary.

### Questions

1. Sizing PgBouncer `Transaction`-Mode Server Pool From Request Duty Cycle

```text
Scenario: `2,000` concurrent web requests each take `100.0 ms` end-to-end, spending only `2.0 ms` inside
active database transactions (`2%` DB duty cycle). With `1.25x` burst headroom, compare required Postgres
backend connections under `Session` mode vs `Transaction` mode.
```

#### 1. Baseline: `Session` Pooling (`1` Backend Per Open Client Socket) **`2,000` Backend Processes (`~15 GB` Idle RAM!)**

`98%` of those `2,000` Postgres processes sit idle waiting on app HTTP JSON/template work while bloating shared-memory `ProcArray` scans!

```python
def session_mode_conns(app_clients):
    return app_clients


print(session_mode_conns(2000))  # 2000
```

```javascript
function sessionModeConns(appClients) {
    return appClients;
}

console.log(sessionModeConns(2000)); // 2000
```

#### 2. Optimal: `Transaction` Pooling (`ceil(clients * (db_ms / req_ms) * headroom)`) **Only `50` Server Connections (`40x` Fewer!)**

Multiplexing across active transaction duration fits comfortably inside a 24-core server's peak throughput window.

```python
import math


def tx_mode_server_conns(app_clients, tx_db_ms, total_req_ms, headroom=1.25):
    duty_cycle = tx_db_ms / total_req_ms
    return math.ceil(app_clients * duty_cycle * headroom)


print(tx_mode_server_conns(2000, 2.0, 100.0, 1.25))  # 50
```

```javascript
function txModeServerConns(appClients, txDbMs, totalReqMs, headroom = 1.25) {
    return Math.ceil(appClients * (txDbMs / totalReqMs) * headroom);
}

console.log(txModeServerConns(2000, 2.0, 100.0, 1.25)); // 50
```

> **Interactive animation:** `q46-pgbouncer-multiplex`

2. Eliminating Cross-Request Session State Leaks Under Transaction Pooling (`SET` vs `SET LOCAL`)

```text
Scenario: Request 1 sets `tenant_id = 42`, commits, and returns the backend connection to PgBouncer's
transaction pool. Request 2 checks out that recycled connection before setting a tenant context.
Compare leaked state under session `SET` vs transaction-scoped `SET LOCAL`.
```

#### 1. Baseline: Session-Scoped `SET app.tenant_id = 42` **Leaks `42` Into Request 2!**

Session GUCs survive `COMMIT` and contaminate unrelated requests sharing the transaction pool.

```python
def simulate_pool_reuse(use_set_local):
    backend_guc = {"tenant_id": None}
    backend_guc["tenant_id"] = 42
    if use_set_local:
        backend_guc["tenant_id"] = None  # Auto-reverted on COMMIT
    return backend_guc["tenant_id"]


print(simulate_pool_reuse(False))  # 42  <-- Cross-tenant leak!
```

```javascript
function simulatePoolReuse(useSetLocal) {
    const backendGuc = { tenantId: null };
    backendGuc.tenantId = 42;
    if (useSetLocal) backendGuc.tenantId = null;
    return backendGuc.tenantId;
}

console.log(simulatePoolReuse(false)); // 42
```

#### 2. Optimal: Transaction-Scoped `SET LOCAL app.tenant_id = 42` **Resets to `None` Automatically on `COMMIT`**

`SET LOCAL` binds strictly to the enclosing transaction block and reverts cleanly on commit or rollback.

```python
def simulate_pool_reuse(use_set_local):
    backend_guc = {"tenant_id": None}
    backend_guc["tenant_id"] = 42
    if use_set_local:
        backend_guc["tenant_id"] = None
    return backend_guc["tenant_id"]


print(simulate_pool_reuse(True))  # None
```

```javascript
function simulatePoolReuse(useSetLocal) {
    const backendGuc = { tenantId: null };
    backendGuc.tenantId = 42;
    if (useSetLocal) backendGuc.tenantId = null;
    return backendGuc.tenantId;
}

console.log(simulatePoolReuse(true)); // null
```

---

<a id="47-production-incident-and-performance-debugging"></a>

## 47. Production Incident & Performance Debugging

### Theory

- **#1 CPU Triage View** `pg_stat_statements (ORDER BY total_exec_time)` <!-- great -->
- **#1 Freeze Triage Fn** `pg_blocking_pids(pid)` -> Kill Root Blocker! <!-- great -->
- **Hot-Table Autovacuum** `scale_factor = 0.005..0.01` (Not `0.20`!) <!-- great -->
- **`XID` Wraparound Page** `Alert > 500M, Page On-Call > 1.0B Age` <!-- ok -->

When a production database alert fires (`CPU = 99%`, `active connections = max`, or `p99 latency = 8,000 ms`), never restart the database blindly (restarting wipes your hot RAM Buffer Pool and triggers an immediate cold-cache re-meltdown!). Follow this **90-Second Six-Check Triage Playbook**:

1. **Check 1 — Is Traffic Frozen on Locks or Burning CPU? (`pg_stat_activity` `wait_event_type`):**
   1. `wait_event_type = 'Lock'` across 150 backends → **Lock Pile-Up!** Walk **`pg_blocking_pids(pid)`** to the unblocked **root blocker** (almost always an `idle in transaction` session or an unbounded `ALTER TABLE`) and `SELECT pg_terminate_backend(root_pid);` — the entire 150-connection jam drains in `50 ms`!
   2. `wait_event_type IS NULL` (on CPU) or `'IO'` → **Bad Query Plan / Missing Index / Cache Thrash!**
2. **Check 2 — Find the True Cluster CPU Hog (`pg_stat_statements`):**
   1. Engineers often hunt for `1,500 ms` queries (`mean_exec_time`), missing the `8 ms` session-check query called **`25,000` times/minute (`200,000 ms/min` = `96%` of the total query time in the example below!)**.
   2. Always rank **`ORDER BY total_exec_time DESC`** first (this is elapsed time, so it also contains I/O and lock waits, not only CPU), inspect `shared_blks_read` (SSD misses) and `temp_blks_written` (hash/sort disk spills), and run `EXPLAIN (ANALYZE, BUFFERS)` on the #1 offender.
3. **Check 3 — Table & Index Bloat + Autovacuum Tuning (`pg_stat_user_tables`):**
   1. PostgreSQL's default `autovacuum_vacuum_scale_factor = 0.20` (`20%`) was designed for small tables: on a **`100,000,000`-row `orders` table, `20%` waits until `20,000,000` dead rows accumulate** before even starting `autovacuum`! (PostgreSQL 18 added a cap, `autovacuum_vacuum_max_threshold`, but its default is `100,000,000` dead rows, so it helps only tables above about 500 million rows.)
   2. On large hot tables, override per-table storage parameters: `ALTER TABLE orders SET (autovacuum_vacuum_scale_factor = 0.005, autovacuum_vacuum_cost_limit = 2000);`.
4. **Check 4 — `XID` Wraparound Age (`SELECT datname, age(datfrozenxid) FROM pg_database`):** If `age` climbs past `500M–1B`, find what is pinning `oldest_xmin` (`idle in transaction`, abandoned `pg_prepared_xacts` `2PC`, or inactive `pg_replication_slots`) and clear it immediately so `VACUUM FREEZE` can advance!
5. **Check 5 — I/O & Checkpoint Spikes (`pg_stat_checkpointer`; before PostgreSQL 17 `pg_stat_bgwriter`):** If `num_requested` is much larger than `num_timed`, `max_wal_size` is too small — forced back-to-back checkpoints are hammering disk with Full-Page Writes!
6. **Check 6 — Replication Lag & Slot Retention (`pg_stat_replication`, `pg_replication_slots`):** Check `pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)` on every slot so dead CDC consumers never fill `/var/lib/postgresql/data/pg_wal`.

```text
Example 1: Walking `wait_edges` to Kill the Single Root Blocker (`PID 88`) Instead of `200` Victims

  PID 203 (INSERT) ──waits on──► PID 201 (ALTER TABLE) ──waits on──► PID 105 (UPDATE) ──waits on──► PID 88 (idle in tx for 9m!)
  PID 202 (SELECT) ──────────────────────────────────────waits on──► PID 105

  Holders = {105, 201, 88};  Waiters = {201, 202, 203, 105}
  Root Blocker = Holders - Waiters = { 88 }!  ──► `pg_terminate_backend(88)` unblocks ALL 4 waiters in 1 shot!
```

> **Analogy** 🚒
>
> **Picture it — towing the one stalled car at the tunnel exit vs towing cars at the back of the jam**
>
> Towing cars from the tail of a highway backup (**killing timed-out leaf queries**) leaves the stalled delivery van blocking the tunnel exit (`PID 88`, `idle in transaction`), so new traffic immediately re-jams. Tracing bumper-to-bumper to the front car holding the lane without waiting on anyone else (`Holders - Waiters`) clears the highway in thirty seconds.

> **Interactive animation:** `t47-incident-lock-tree-triage`

```python
# Isolate unblocked root-blocker PIDs from a directed (waiter_pid -> holder_pid) lock graph
def find_root_blockers(wait_edges):
    holders = {holder for _, holder in wait_edges}
    waiters = {waiter for waiter, _ in wait_edges}
    return sorted(holders - waiters)


edges = [(201, 105), (202, 105), (203, 201), (105, 88)]
print(find_root_blockers(edges))  # [88]
```

- **Strength — Evidence-driven 90-second recovery.** `pg_stat_statements` + `pg_blocking_pids` + `EXPLAIN (ANALYZE, BUFFERS)` resolve `95%` of live incidents without guessing or rebooting.
- **Strength — Surgical online fixes.** `CREATE INDEX CONCURRENTLY`, `ANALYZE table`, or terminating one leaked `idle in transaction` PID restores p99 latency live under load.
- **Weakness — `pg_stat_statements` must be pre-enabled before the incident!** Because `shared_preload_libraries = 'pg_stat_statements'` requires a server restart if missing, verify it is enabled on Day 1 of every cluster!

> **Warning**
>
> Use **`pg_cancel_backend(pid)`** (`SIGINT` — cancels current query while keeping connection alive) first for accidental slow `SELECT`s, and escalate to **`pg_terminate_backend(pid)`** (`SIGTERM` — aborts transaction and closes backend session) for stuck `idle in transaction` blockers. **Never run OS `kill -9` (`SIGKILL`) on a PostgreSQL backend PID** — `SIGKILL` forces the postmaster to panic-abort **all** connections in shared memory and run full crash recovery!

#### Queries to Keep Ready Before the Next Incident

Save these in the team's runbook. This is real output from PostgreSQL 19 for a small jam: a forgotten `psql` window, an update behind it, a migration behind that, and a read behind the migration.

```sql
-- 1. Who blocks whom? The root blocker has blocked_by = 0.
SELECT a.application_name AS app, a.state, a.wait_event_type AS waits_on,
       cardinality(pg_blocking_pids(a.pid)) AS blocked_by, left(a.query, 40) AS query
FROM pg_stat_activity a
WHERE a.backend_type = 'client backend' AND a.pid <> pg_backend_pid()
  AND (cardinality(pg_blocking_pids(a.pid)) > 0
       OR a.pid IN (SELECT unnest(pg_blocking_pids(pid)) FROM pg_stat_activity))
ORDER BY blocked_by, a.query_start;
-- psql-laptop|idle in transaction|Client|0|UPDATE cust SET credit=1 WHERE id=1     <-- end this one
-- api|active|Lock|1|UPDATE cust SET credit=2 WHERE id=1
-- web|active|Lock|1|SELECT * FROM cust
-- migrator|active|Lock|2|ALTER TABLE cust ADD COLUMN x int

-- 2. What are the sessions doing right now? Many rows with the same wait_event show the bottleneck.
SELECT wait_event_type, wait_event, count(*)
FROM pg_stat_activity WHERE state = 'active' GROUP BY 1, 2 ORDER BY 3 DESC;

-- 3. The oldest open transactions (they stop VACUUM)
SELECT pid, usename, state, now() - xact_start AS open_for, left(query, 60)
FROM pg_stat_activity WHERE xact_start IS NOT NULL ORDER BY xact_start LIMIT 5;

-- 4. The queries that cost the most time in total
SELECT calls, round(total_exec_time) AS total_ms, round(mean_exec_time::numeric, 2) AS mean_ms, left(query, 60)
FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;
```

**What the most common waits mean:**

1. **`Lock`** (`transactionid`, `relation`, `tuple`): waiting for another transaction. Use query 1.
2. **`LWLock: WALWrite`** or **`IO: WalSync`:** commits wait for the log disk. Make batches of small transactions, or get a faster disk.
3. **`IO: DataFileRead`:** pages are not in RAM. Look for a missing index or a working set that has outgrown the memory.
4. **`Client: ClientRead`** with state `idle in transaction`: the application opened a transaction and is doing something else.
5. **Nothing (`NULL`):** the session is using the CPU.

### Questions

1. Isolating the Root Blocker `PID` From a Multi-Hop Lock Dependency Tree

```text
Scenario: `pg_blocking_pids` reports directed `(waiter_pid, holder_pid)` edges
`[(201, 105), (202, 105), (203, 201), (105, 88)]`.
Identify the exact root blocker PID(s) that are holding locks without waiting on any other session.
```

#### 1. Baseline: Terminating High-Wait-Time Leaf Waiters (`203`, `202`) **Root `88` Remains -> Jam Persists!**

Killing downstream victims returns errors to customers while `PID 88` continues blocking every subsequent query.

```python
edges = [(201, 105), (202, 105), (203, 201), (105, 88)]
leaf_waiters = sorted({w for w, _ in edges} - {h for _, h in edges})
print(leaf_waiters)  # [202, 203]  <-- Killing victims does NOT clear blocker 88!
```

```javascript
const edges = [[201, 105], [202, 105], [203, 201], [105, 88]];
const holders = new Set(edges.map(([, h]) => h));
const leafWaiters = [...new Set(edges.map(([w]) => w))].filter((w) => !holders.has(w)).sort((a, b) => a - b);
console.log(leafWaiters); // [ 202, 203 ]
```

#### 2. Optimal: Set Difference `Holders - Waiters` **Pinpoints Root Blocker `[88]` in `O(E)`**

Any PID appearing as a lock holder that never appears as a lock waiter sits at the root of the dependency DAG.

```python
def find_root_blockers(wait_edges):
    holders = {h for _, h in wait_edges}
    waiters = {w for w, _ in wait_edges}
    return sorted(holders - waiters)


print(find_root_blockers([(201, 105), (202, 105), (203, 201), (105, 88)]))  # [88]
```

```javascript
function findRootBlockers(waitEdges) {
    const holders = new Set(waitEdges.map(([, h]) => h));
    const waiters = new Set(waitEdges.map(([w]) => w));
    return [...holders].filter((h) => !waiters.has(h)).sort((a, b) => a - b);
}

console.log(findRootBlockers([[201, 105], [202, 105], [203, 201], [105, 88]])); // [ 88 ]
```

> **Interactive animation:** `q47-root-blocker-finder`

2. Triage Prioritization: `mean_exec_time` vs `total_exec_time` (`calls * mean_ms`)

```text
Scenario: `pg_stat_statements` over 1 minute shows:
  - `("nightly_export", 1, 1500)` (`1` call/min at `1,500 ms`)
  - `("check_session", 25000, 8)` (`25,000` calls/min at `8 ms`)
  - `("list_orders", 400, 15)` (`400` calls/min at `15 ms`)
Identify which query actually dominates total cluster CPU burn (`ms/min`).
```

#### 1. Baseline: Sorting by `mean_exec_time DESC` **Picks `nightly_export` (`1,500 ms/min` = `0.7%` of Load!)**

Chasing a once-a-minute `1.5s` query leaves `99.3%` of CPU saturation untouched!

```python
qs = [("nightly_export", 1, 1500), ("check_session", 25000, 8), ("list_orders", 400, 15)]
by_mean = max(qs, key=lambda q: q[2])
print(by_mean[0], by_mean[1] * by_mean[2])  # nightly_export 1500
```

```javascript
const qs = [["nightly_export", 1, 1500], ["check_session", 25000, 8], ["list_orders", 400, 15]];
const byMean = qs.reduce((a, b) => (b[2] > a[2] ? b : a));
console.log(byMean[0], byMean[1] * byMean[2]); // nightly_export 1500
```

#### 2. Optimal: Sorting by `total_exec_time` (`calls * mean_ms`) **Pinpoints `check_session` (`200,000 ms/min`!)**

Adding one missing index that drops `check_session` from `8 ms` to `0.2 ms` frees `3.25` full CPU cores immediately!

```python
def top_cpu_offender(queries):
    name, calls, mean_ms = max(queries, key=lambda q: q[1] * q[2])
    return name, calls * mean_ms


qs = [("nightly_export", 1, 1500), ("check_session", 25000, 8), ("list_orders", 400, 15)]
print(top_cpu_offender(qs))  # ('check_session', 200000)
```

```javascript
function topCpuOffender(queries) {
    const top = queries.reduce((a, b) => (b[1] * b[2] > a[1] * a[2] ? b : a));
    return [top[0], top[1] * top[2]];
}

console.log(topCpuOffender([["nightly_export", 1, 1500], ["check_session", 25000, 8], ["list_orders", 400, 15]]));
// [ 'check_session', 200000 ]
```

3. Tuning `autovacuum` Dead-Tuple Thresholds on `100,000,000`-Row Tables

```text
Scenario: Formula for autovacuum trigger is `base_threshold (50) + int(table_rows * scale_factor)`.
Compare dead tuples accumulated before vacuum starts on a `100,000,000`-row table at default `0.20` vs tuned `0.005`.
```

#### 1. Baseline: Default `autovacuum_vacuum_scale_factor = 0.20` **Accumulates `20,000,050` Dead Rows!**

Twenty million dead rows bloat pages, stall Visibility Map refreshes, and trigger massive multi-hour vacuum runs.

```python
def vacuum_trigger_rows(table_rows, scale_factor, base=50):
    return base + int(table_rows * scale_factor)


print(vacuum_trigger_rows(100_000_000, 0.20))  # 20000050
```

```javascript
function vacuumTriggerRows(tableRows, scaleFactor, base = 50) {
    return base + Math.floor(tableRows * scaleFactor);
}

console.log(vacuumTriggerRows(100_000_000, 0.20)); // 20000050
```

#### 2. Optimal: Per-Table Tuned `scale_factor = 0.005` (`0.5%`) **Triggers at `500,050` Dead Rows (`40x` Earlier!)**

Frequent short vacuum sweeps keep the Visibility Map green for `Index Only Scan`s and recycle space steadily.

```python
def vacuum_trigger_rows(table_rows, scale_factor, base=50):
    return base + int(table_rows * scale_factor)


print(vacuum_trigger_rows(100_000_000, 0.005))  # 500050
```

```javascript
function vacuumTriggerRows(tableRows, scaleFactor, base = 50) {
    return base + Math.floor(tableRows * scaleFactor);
}

console.log(vacuumTriggerRows(100_000_000, 0.005)); // 500050
```

---

<a id="48-cheat-sheet"></a>

## 48. Cheat Sheet

### Theory

- **RAM vs NVMe vs WAL** `100 ns` vs `80 µs` vs `1 ms` <!-- good -->
- **B+Tree `ESR` Rule** `Equality -> Sort -> Range` <!-- great -->
- **Strict Quorum** `W + R > N` & Raft `floor(N/2) + 1` <!-- great -->
- **Zero-Downtime DDL** `lock_timeout='2s'` + `CONCURRENTLY` <!-- great -->

#### Latency, Sizing & Capacity Numbers Worth Memorizing

1. **Buffer Pool RAM Hit (`8 KB` page):** `~100 ns` (`0.0001 ms`).
2. **Local NVMe SSD Random `8 KB` Page Read:** `~50–100 µs` (`800×` slower than RAM!).
3. **Local NVMe WAL `fsync` Commit Barrier:** `~0.3–1.5 ms` (`~800–3,000` serial TPS; `20,000+` TPS via Group Commit!).
4. **Same-Region Cross-AZ Round-Trip (`Aurora 4/6` / `Semi-Sync`):** `~0.6–2.0 ms`.
5. **Cross-Continent Consensus Round-Trip (`US ↔ EU` Raft/Paxos):** `~70–150 ms`.
6. **B+Tree Depth (`Fanout B ≈ 300`):** `3` levels ≈ `27M` rows; `4` levels ≈ `8.1B` rows (top `2–3` levels stay pinned in RAM!).
7. **Optimal Direct Database Connection Pool:** `connections ≈ (2 × CPU_cores) + effective_disks` (`32–64` active backends; multiplex `1,000+` app pods via PgBouncer `pool_mode = transaction`).
8. **External `(B - 1)`-Way Merge-Sort Capacity in `2` Passes:** `B × (B - 1)` pages (`32 MB` `work_mem` = `4,096` pages → sorts `128 GiB` in `2` passes!).
9. **PostgreSQL `32-Bit XID` Wraparound Horizon:** `2^31 ≈ 2.14 billion` transactions (alert at `500M`, emergency page at `1B`).

#### SQL, Indexing & Query Optimizer Formulas

1. **Logical SQL Evaluation Order:** `1. FROM/JOIN → 2. WHERE → 3. GROUP BY → 4. HAVING → 5. WINDOW/SELECT → 6. DISTINCT → 7. ORDER BY → 8. LIMIT`.
2. **Three-Valued `NULL` Identities:** `NULL = NULL → UNKNOWN`; `WHERE` keeps **only** `TRUE`; `x NOT IN (1, NULL)` is **always empty** (use `NOT EXISTS` and `IS DISTINCT FROM`!).
3. **Outer-Join Filter Placement:** Right-table filters that must keep `0`-count left rows go in **`LEFT JOIN ... ON`**, never in `WHERE` (and count `COUNT(right.pk)`, never `COUNT(*)`!).
4. **Window Default Frame Trap:** `OVER (ORDER BY x)` defaults to **`RANGE`** (lumping tied peers!). Write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for exact row-wise running totals.
5. **Composite Index `ESR` Rule:** Place **E**quality columns first, **S**ort / **R**ange column after them, and `INCLUDE` projected payload columns for `0`-heap **Covering Scans**.
6. **Index Access Method Matrix:**
   1. **B+Tree:** Scalar `=`, `<`, `<=`, `BETWEEN`, `ORDER BY`, `LIKE 'prefix%'` (prefer `BIGINT` or `UUIDv7`, never random `UUIDv4` PKs!).
   2. **`GIN` (Inverted):** Multi-valued `JSONB @>`, arrays, `tsvector` full-text, `pg_trgm` substring `LIKE '%mid%'`.
   3. **`GiST` (Bounding Tree):** PostGIS 2D spatial `ST_Intersects`, range overlap `&&`, temporal exclusion constraints.
   4. **`BRIN` (Block Range):** tiny min/max summaries (tens of KB per 10M rows) on append-only timestamp logs.
   5. **`HNSW` / `IVF-PQ`:** High-dimensional float/quantized embeddings (always use iterative/pre-filtered scans with multi-tenant `WHERE` clauses!).

#### Storage, Transactions, Concurrency & Distributed Rules

1. **`STEAL + NO-FORCE` WAL Laws:** Flush **Undo** before evicting dirty uncommitted pages (`STEAL`); flush **Redo** up to `commit_lsn` before acknowledging `COMMIT` (`NO-FORCE`).
2. **ARIES Recovery Trio:** `1. Analysis` (forward from checkpoint → `ATT` losers + `DPT` `recLSN`) → `2. Redo` (repeat *all* history forward from `min(DPT.recLSN)` where `on_disk_page_lsn < lsn`) → `3. Undo` (sweep losers backward emitting redo-only `CLR`s with `undoNextLSN`).
3. **Isolation Anomaly Escalation:**
   1. **`Read Committed`:** Stops Dirty Reads/Writes; permits Fuzzy Reads, Read Skew, Lost Updates, Write Skew.
   2. **`Repeatable Read / Snapshot Isolation`:** Stops Fuzzy Reads & Read Skew (and same-row Lost Updates in Postgres, **not** plain `SELECT+UPDATE` in MySQL InnoDB!); **permits Write Skew on disjoint rows**.
   3. **`Serializable` (`SSI` / `SS2PL`):** Stops **all** anomalies including Write Skew; `SSI` requires whole-transaction client retries on `SQLSTATE 40001`.
4. **Distributed Replication & Consensus:**
   1. **Dynamo Quorum:** `W + R > N` guarantees read/write node overlap (`W = 2, R = 2` on `N = 3`).
   2. **Raft Majority (`2f + 1`):** `3` nodes tolerate `1` failure; `5` nodes tolerate `2` failures; vote granted iff `(cand.lastTerm, cand.lastIdx) >= (voter.lastTerm, voter.lastIdx)`.
   3. **Cross-System Atomicity:** Never dual-write `DB + Kafka` in memory; commit `(business_row + outbox_row)` in 1 local ACID transaction + CDC relay + idempotent consumer deduplication!

#### What Each Recent PostgreSQL Version Added

1. **PostgreSQL 19 (November 2026):** `REPACK (CONCURRENTLY)`, `WAIT FOR LSN`, `ON CONFLICT DO SELECT`, `IGNORE NULLS`, parallel autovacuum, logical replication of sequences, JIT off by default, `lz4` as the default compression for large values.
2. **PostgreSQL 18 (September 2025):** asynchronous I/O, skip scan, `uuidv7()`, `RETURNING old/new`, virtual generated columns, `WITHOUT OVERLAPS`, `NOT NULL ... NOT VALID`, OAuth login, `pg_upgrade` keeps planner statistics, checksums on by default for new clusters.
3. **PostgreSQL 17 (September 2024):** incremental backups, failover of logical slots, `JSON_TABLE`, `MERGE ... RETURNING`, `transaction_timeout`, less memory for `VACUUM`.
4. **PostgreSQL 16 and 15:** logical decoding on standbys and `pg_stat_io` (16); `MERGE`, `NULLS NOT DISTINCT`, and `security_invoker` views (15).

#### Error Codes Your Application Should Handle

1. **`23505`** unique violation: someone was faster, or the request is a repeat. Load the existing row or answer `409`.
2. **`23503`** foreign-key violation, **`23514`** check violation, **`23P01`** exclusion violation (overlap): answer `409` or `422`, do not retry.
3. **`40001`** serialization failure, **`40P01`** deadlock: retry the whole transaction.
4. **`55P03`** lock not available (`lock_timeout` or `NOWAIT`): try again later.
5. **`57014`** query cancelled (`statement_timeout`): do not retry blindly; the next try will also be slow.
6. **`53300`** too many connections: reduce the pool sizes.
7. **`57P01`** connection ended by an administrator (often a failover): reconnect, and retry only idempotent work.

---

<a id="49-pattern-recognition-and-decision-playbook"></a>

## 49. Pattern-Recognition & Decision Playbook

### Theory

- **Architecture Default** `Postgres + Cache/S3/OLAP Sidecars` <!-- great -->
- **Query Slowdown Triage** `EXPLAIN BUFFERS -> SARGable / Stats` <!-- great -->
- **Contention Triage** `Short Tx + Ordered Locks / CAS / SKIP LOCKED` <!-- great -->
- **Scale-Out Ladder** `Indexes -> Pool -> Replicas -> Partitions -> Shards` <!-- good -->

Use these twenty **"When you see X → reach for Y because Z"** rules during system design interviews, architecture reviews, and production incidents:

1. **When starting a new product with relational entities and changing query requirements** → reach for **PostgreSQL** (with `JSONB` for sparse custom fields) because ACID constraints, joins, partial/GIN indexes, and mature PITR tooling eliminate years of application-level consistency bugs.
2. **When `EXPLAIN (ANALYZE, BUFFERS)` shows `Seq Scan` with `99.9%` `Rows Removed by Filter`** → check **SARGability** and **composite index prefix order (`ESR`)** because wrapping a column in `YEAR(col)`/`LOWER(col)` or putting a range column ahead of an equality column blinds the B+Tree.
3. **When `EXPLAIN ANALYZE` predicts `rows=5` and actually processes `actual rows=250,000` inside a `Nested Loop`** → run **`ANALYZE`** and add **`CREATE STATISTICS (dependencies)`** on correlated filter columns because independent selectivity multiplication underestimated cardinality and tricked the planner out of a `Hash Join`.
4. **When an `Index Only Scan` still reports massive `Heap Fetches`** → tune **`autovacuum_vacuum_scale_factor` down (`0.005–0.01`)** and clear long-lived `idle in transaction` snapshots because dirty `Visibility Map` bits force every covering-index entry back to the heap.
5. **When deep infinite-scroll pages (`page 500+`) burn CPU** → replace `OFFSET` with **Keyset Cursor Pagination (`WHERE (created_at, id) < (?, ?)`)** because B+Trees seek directly to the cursor in `O(log N)` instead of scanning and discarding `50,000` prefix rows.
6. **When a high-write table uses random `UUIDv4` primary keys and suffers I/O thrashing** → switch new IDs to **timestamp-prefixed `UUIDv7` (or `BIGINT IDENTITY`)** because sequential right-edge B+Tree appends dirty `200×` fewer cold leaf pages and eliminate mid-page split bloat.
7. **When users store `> 100 KB` PDFs, images, or audio blobs** → move payloads to **Object Storage (`S3`)** and keep only `(s3_uri, sha256, byte_size)` in SQL because inline megabyte blobs evict millions of hot rows from the RAM Buffer Pool.
8. **When executives or data pipelines run multi-second `GROUP BY` scans over tens of millions of historical rows** → stream **WAL `CDC` (Debezium) into a Columnar OLAP engine or Iceberg Lakehouse** (DuckDB / ClickHouse / Snowflake) because columnar `Dictionary + RLE` compression and vectorized SIMD read `50×–100×` fewer bytes without polluting live OLTP RAM.
9. **When concurrent workers double-book the last inventory unit or double-charge an order** → use **atomic conditional `UPDATE ... WHERE stock >= ? RETURNING` (Optimistic CAS)**, `INSERT ... ON CONFLICT (idempotency_key) DO NOTHING`, or `SELECT ... FOR UPDATE` because plain `Read Committed` read-then-write checks race in application memory.
10. **When an invariant spans multiple disjoint rows** (*"at least 1 doctor on call"*, *"no overlapping room bookings"*) → use **`ISOLATION LEVEL SERIALIZABLE` (`SSI` + `40001` retry loop)**, a **`GiST` `EXCLUDE` constraint**, or lock a shared parent row (`FOR UPDATE`) because `Repeatable Read` Snapshot Isolation permits disjoint-row **Write Skew**.
11. **When 30 background workers poll a database job queue** → claim tasks with **`SELECT ... FOR UPDATE SKIP LOCKED`** because workers bypass locked rows instantaneously with zero head-of-line blocking.
12. **When throughput collapses on a hot merchant row during third-party Stripe/LLM calls** → **split the external RPC outside `BEGIN ... COMMIT`** using a durable `'pending'` state transition because holding row locks across `400 ms` HTTP calls caps throughput at `2.5 TPS` and starves your connection pool.
13. **When `1,500` autoscaled app pods overwhelm `max_connections = 200`** → place **PgBouncer in `pool_mode = transaction`** (`~50` backend connections) and enforce **`SET LOCAL`** because `98%` of web request time is non-DB wait and `50` warm backends avoid kernel context-switch thrashing.
14. **When adding a Redis Cache-Aside layer** → **delete (`DEL`) the cache key after DB `COMMIT`** (never dual-write `SET` from app threads!) and add **TTL jitter** because out-of-order concurrent `SET`s poison the cache permanently and synchronized TTLs cause thundering-herd stampedes.
15. **When a service must update its database AND publish an event to Kafka** → write both into the same local transaction via the **Transactional Outbox pattern + Idempotent Consumer table** because dual-writing across DB and broker loses events on mid-flight crashes.
16. **When users complain that saving their profile and immediately refreshing shows stale data** → stamp **`last_write_lsn` in the user session** and route reads only to replicas with `replay_lsn >= last_write_lsn` (else Primary) because async replication lag violates Read-Your-Writes on blind round-robin load balancers.
17. **When sustaining `500,000+` writes/sec of append-heavy IoT / messaging / key-value telemetry** → reach for an **LSM-Tree partitioned engine** (ScyllaDB / Cassandra / RocksDB) because sequential MemTable → SSTable flushes eliminate random B+Tree page-rewrite amplification.
18. **When adding multi-tenant `WHERE tenant_id = ?` semantic vector search** → use **`HNSW` with iterative filtered scanning (`pgvector` `hnsw.iterative_scan`) or tenant pre-filtering** because naive global Top-`K` post-filtering returns `0` rows for small tenants.
19. **When shipping DDL migrations to a live `24/7` table** → enforce **`SET lock_timeout = '2s'`**, `CREATE INDEX CONCURRENTLY`, `ADD CONSTRAINT ... NOT VALID` → `VALIDATE`, and **Expand-and-Contract** because one waiting `ALTER TABLE` queues every live `SELECT` and `INSERT` behind it in an instant outage.
20. **When paged at 3 AM for a frozen or `100%`-CPU primary** → **never reboot cold**; check **`pg_blocking_pids()`** to kill any root `idle in transaction` blocker first, then check **`pg_stat_statements` ordered by `total_exec_time DESC`** to index or throttle the top cumulative CPU offender.

```text
Example 1: The Production Database Scaling Ladder (Exhaust Lower Rungs Before Climbing!)

  Rung 1: SARGable SQL + Composite/Covering/Partial B+Tree Indexes + Extended Stats   (10x–1,000x speedup, $0)
  Rung 2: PgBouncer Transaction Pooling + Short Transactions + Keyset Pagination      (5x–20x concurrency)
  Rung 3: Redis Cache-Aside + S3 Blob Offload + Async Read Replicas                   (10x–50x read offload)
  Rung 4: Bigger NVMe/RAM + Local Table Partitioning + BRIN + CDC to an OLAP Store    (Handles 5–20 TB cleanly!)
  Rung 5: Horizontal Sharding (Tenant Co-Location / Consistent Hashing / DistSQL)     (Only when 1 writer saturates!)
```

> **Interactive animation:** `t49-architecture-decision-flow`

#### Practice Tasks

Do these on your own machine. Each one takes 30 to 90 minutes, and each one is a story you can tell in an interview.

1. **Make a query 100× faster.** Create a table with 5 million rows, write a slow filter with a function on the column, save the plan, fix it, and save the new plan. Explain every line that changed.
2. **Cause a deadlock on purpose** with two `psql` windows. Read the message in the server log. Then fix it with ordered locking.
3. **Break an invariant with write skew** under `REPEATABLE READ`, and repair it in three ways: `SERIALIZABLE`, a locked parent row, and a constraint.
4. **Build a job queue** with `SKIP LOCKED`, 5 workers, retries, and a dead-letter state. Kill one worker with `kill -9` in the middle of a job. Is any job lost or stuck?
5. **Do a zero-downtime rename.** Run a script that reads and writes the table 50 times per second. Rename a column with expand and contract, and show that not a single request failed.
6. **Restore to a point in time.** Take a base backup, archive the WAL, delete a table by accident, and get it back to one second before.
7. **Cause bloat and remove it.** Update every row 10 times while an old transaction is open, measure the size, close the transaction, and measure again after `VACUUM` and `REPACK`.
8. **Write a tiny storage engine** in JavaScript: an append-only log, an in-memory index, and compaction. Then add a crash test that cuts the log file at a random byte.

#### Design Prompts, With the Points a Good Answer Contains

1. **"Design the database for a ticket shop with 50,000 people waiting for one concert."** One row per seat or a counter per block; short reservation with an expiry time; conditional `UPDATE`; no payment call inside the transaction; a waiting room in front, because one hot table cannot serve everybody at once.
2. **"Our main table has 2 billion rows and deletes take all night."** Partition by date and drop partitions; move old data to Parquet; until then, delete in small batches by primary key and watch replication lag.
3. **"Reports slow down the shop every morning."** First check the plans and indexes; then a read replica with its own `statement_timeout`; then CDC into a column store. Say what each step costs.
4. **"We want to split one database into services."** First separate schemas and stop joins across them; then an outbox for events; move one service at a time; accept eventual consistency only where the business agrees.
5. **"p99 latency jumps every 5 minutes."** Compare with checkpoints (`num_requested`, full-page writes), autovacuum, cron jobs, and cache keys that expire together. Show how you would prove each idea with one query.

---

<a id="50-where-to-go-next"></a>

## 50. Where to Go Next

### Theory

- **Practice Engine** `PostgreSQL 19 + SQLite 3 + DuckDB` <!-- great -->
- **Systems Trio** `OS + Networking + Distributed Comm` <!-- great -->

You now have the full stack of mental models from `8 KB` slotted pages, buffer pools, B+Tree latch crabbing, LSM compaction, and cost-based query plans up through ARIES crash recovery, MVCC/SSI concurrency, Raft consensus, Distributed SQL, Lakehouses, and 3 AM lock-tree triage. Keep sharpening these skills with hands-on labs and primary sources:

#### TechToday Companion Courses

1. [Database Systems Courses Catalog](databases-courses.html) — return to the Database Systems catalog overview.
2. [Operating Systems Course](../os/os-course.html) — dive deeper into virtual memory paging, `fsync` & VFS page cache, `O_DIRECT`, `io_uring`, mutex/futex spinlocks, and Linux `perf` / `iostat` observability beneath your storage engine.
3. [Networking Course](../networking/networking-course.html) — master TCP connection lifecycles, TLS 1.3 handshakes, load balancers, and cross-region RTT physics governing replication and consensus.
4. [Distributed Communication Course](../distributed-communication-patterns/distributed-communication-patterns-course.html) — explore gRPC, Kafka log brokers, idempotency keys, backpressure, and event-driven CDC topologies in depth.

#### Primary Engineering References & University Curricula

1. [PostgreSQL Official Documentation — Internals & Concurrency Control](https://www.postgresql.org/docs/current/internals.html) — authoritative chapters on MVCC snapshot visibility, heap page layout, WAL, `EXPLAIN`, and index access methods.
2. [CMU 15-445 / 15-645 Intro to Database Systems (Andy Pavlo)](https://15445.courses.cs.cmu.edu/) — complete lecture notes, videos, and BusTub C++ storage-engine / buffer-pool / B+Tree / concurrency labs.
3. [SQLite File Format & Query Planner Architecture](https://www.sqlite.org/arch.html) — crystal-clear specification of B-Tree pages, rollback journals vs WAL mode, and the VDBE bytecode virtual machine.
4. **Books Worth Reading Cover-to-Cover:** Martin Kleppmann and Chris Riccomini's *Designing Data-Intensive Applications*, 2nd edition, 2026 (replication, partitioning, transactions, consensus) and Alex Petrov's *Database Internals* (B+Trees, LSM-Trees, storage engines, and distributed consensus protocols).
