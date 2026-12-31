<!--
Source: data-structures-course.html
Title: Data Structures Course | TechToday
Description: How every core data structure works inside and how to build it: arrays, strings, linked lists, skip lists, stacks, queues, hash maps, Bloom filters, AVL and red-black trees, B-trees, heaps, tries, graphs, union-find, Fenwick, segment and interval trees. 130 implementation questions in JavaScript and Python.
Theme-color: #0b0d10
Stylesheets: dsa-study.css, ../../site-header.css
Scripts: dsa-a2z-walk.js, dsa-my-viz.js, dsa-my-advanced-viz.js, dsa-my-diagrams.js, dsa-108-diagrams.js, dsa-study.js
Body-class: is-all is-a2z is-patterns is-structures
Back-href: dsa-courses.html
Back-label: DSA Courses
Footer: Data Structures Course
-->

Navigation: [TechToday](../../index.html) · [← DSA Courses](dsa-courses.html)

<a id="data-structures-course"></a>

# Data Structures

Updated on 28 Dec 2026

This course shows how data structures work inside and how to build them: how each one stores its values, what each operation costs, and how to implement, change and check it. It has 22 topics and 130 questions, all about the structures themselves. Problems that only *use* a structure are in the other courses, such as the [DSA My All Course](dsa-my-advanced-course.md) and the [DSA 108 Course](dsa-108-course.md).

<a id="table-of-contents"></a>

## Table of Contents

### Unit 1 — Linear Structures

1. [Arrays](#1-arrays)
2. [2D Arrays (Matrices)](#2-2d-arrays-matrices)
3. [Strings](#3-strings)
4. [Linked Lists](#4-linked-lists)
5. [Doubly and Circular Linked Lists](#5-doubly-and-circular-linked-lists)
6. [Skip Lists](#6-skip-lists)
7. [Stacks](#7-stacks)
8. [Queues and Deques](#8-queues-and-deques)

### Unit 2 — Hash-Based Structures

9. [Hash Maps and Sets](#9-hash-maps-and-sets)

### Unit 3 — Trees

10. [Binary Trees](#10-binary-trees)
11. [Binary Search Trees](#11-binary-search-trees)
12. [B-Trees](#12-b-trees)
13. [Heaps and Priority Queues](#13-heaps-and-priority-queues)
14. [Tries](#14-tries)

### Unit 4 — Graphs, Sets and Range Structures

15. [Graphs](#15-graphs)
16. [Union-Find (Disjoint Sets)](#16-union-find-disjoint-sets)
17. [Fenwick Tree (Binary Indexed Tree)](#17-fenwick-tree-binary-indexed-tree)
18. [Segment Tree](#18-segment-tree)
19. [Sparse Tables](#19-sparse-tables)
20. [Interval Trees](#20-interval-trees)

### Unit 5 — Quick Reference

21. [Mental Models and Pitfalls](#21-mental-models-and-pitfalls)
22. [Cheat Sheet](#22-cheat-sheet)

---

<a id="unit-1"></a>

## Unit 1 — Linear Structures

Values in a row: how arrays, strings, linked lists, skip lists, stacks and queues store them, and what each change costs.

---

<a id="1-arrays"></a>

## 1. Arrays

### Theory

<a id="1-arrays-array-definition-and-basics"></a>

#### Array Definition and Basics

- An array is an ordered, linear data structure consisting of elements stored in continuous memory locations.
- Access time for any element by index is `O(1)` due to contiguous memory allocation.
- In most statically-typed environments, array size is fixed upon creation.

> **Diagram:** `th-array-memory` — Array — The Address of A[i] Is Pure Arithmetic.

<a id="1-arrays-subarray-basics"></a>

#### Subarray Basics

- **Total number of subarrays in array of size N**: `(N × (N + 1)) / (2)`. For example, in an array of size 3, total subarrays `= (3 × 4) / (2) = 6`.
- **Total number of subarrays of fixed size K**: `N - K + 1`. For example, in array of size 5 with `K = 3`, total subarrays `= 5 - 3 + 1 = 3`.
- **Length of subarray**: `end - start + 1` (inclusive range `[a, b] = b - a + 1`).

> **Diagram:** `dm80-subarray-counting` — Counting Subarrays — All of Them vs Fixed Size K.

### Implementation

<a id="1-arrays-q1"></a>

#### Q1. Dynamic Array From Scratch

Build the structure behind a JavaScript array or a Python list. It sits on a block of fixed size and supports `get`, `append`, `insertAt` and `removeAt`.

**How it works**

1. The array keeps two numbers: `length`, how many values are stored, and `capacity`, how many fit into the block.
2. `append` writes at index `length`. If the block is full, it first creates a block of double size and copies everything.
3. Doubling makes copies rare. `N` appends copy fewer than `2N` values in total, so one append costs `O(1)` on average.
4. `insertAt` moves the values behind the place one step to the right, starting from the last one. `removeAt` moves them one step to the left.

<a id="1-arrays-q1-double-the-capacity-when-full"></a>

##### 1. Double the Capacity When Full **T(1) amortised append, S(N)**

```javascript
class DynamicArray {
    constructor() {
        this.capacity = 2;
        this.length = 0;
        this.block = new Array(this.capacity).fill(null);
    }
    get(index) {
        if (index < 0 || index >= this.length) throw new RangeError("Index out of range");
        return this.block[index];
    }
    resize(capacity) {
        const block = new Array(capacity).fill(null);
        for (let i = 0; i < this.length; i++) block[i] = this.block[i];
        this.block = block;
        this.capacity = capacity;
    }
    append(value) {
        this.insertAt(this.length, value);
    }
    insertAt(index, value) {
        if (index < 0 || index > this.length) throw new RangeError("Index out of range");
        if (this.length === this.capacity) this.resize(this.capacity * 2);
        // start at the end, or a value would be overwritten before it is moved
        for (let i = this.length; i > index; i--) this.block[i] = this.block[i - 1];
        this.block[index] = value;
        this.length++;
    }
    removeAt(index) {
        const value = this.get(index);
        for (let i = index; i < this.length - 1; i++) this.block[i] = this.block[i + 1];
        this.length--;
        this.block[this.length] = null;
        return value;
    }
    toString() {
        return this.block.slice(0, this.length).join(" ");
    }
}

const list = new DynamicArray();
[10, 20, 30].forEach((value) => list.append(value));
console.log(list.toString(), "capacity", list.capacity);  // 10 20 30 capacity 4
list.insertAt(1, 15);
console.log(list.toString());  // 10 15 20 30
console.log(list.removeAt(0), list.toString());  // 10 15 20 30
```

```python
class DynamicArray:
    def __init__(self):
        self.capacity = 2
        self.length = 0
        self.block = [None] * self.capacity

    def get(self, index):
        if index < 0 or index >= self.length:
            raise IndexError("Index out of range")
        return self.block[index]

    def resize(self, capacity):
        block = [None] * capacity
        for i in range(self.length):
            block[i] = self.block[i]
        self.block = block
        self.capacity = capacity

    def append(self, value):
        self.insert_at(self.length, value)

    def insert_at(self, index, value):
        if index < 0 or index > self.length:
            raise IndexError("Index out of range")
        if self.length == self.capacity:
            self.resize(self.capacity * 2)
        # start at the end, or a value would be overwritten before it is moved
        for i in range(self.length, index, -1):
            self.block[i] = self.block[i - 1]
        self.block[index] = value
        self.length += 1

    def remove_at(self, index):
        value = self.get(index)
        for i in range(index, self.length - 1):
            self.block[i] = self.block[i + 1]
        self.length -= 1
        self.block[self.length] = None
        return value

    def __str__(self):
        return " ".join(str(value) for value in self.block[:self.length])

numbers = DynamicArray()
for value in [10, 20, 30]:
    numbers.append(value)
print(numbers, "capacity", numbers.capacity)  # 10 20 30 capacity 4
numbers.insert_at(1, 15)
print(numbers)  # 10 15 20 30
print(numbers.remove_at(0), numbers)  # 10 15 20 30
```

> **Interactive animation:** `code n1-run`

<a id="1-arrays-q2"></a>

#### Q2. Bitset From Scratch

Store `N` yes-or-no flags in as little memory as possible. Support `add`, `remove`, `toggle`, `has` and `count`.

**How it works**

1. One 32-bit number holds 32 flags. So flag `i` lives in word `i / 32` (rounded down), at bit `i % 32`.
2. `i >> 5` is the same as dividing by 32, and `i & 31` is the same as the remainder.
3. The **mask** `1 << bit` has a single 1. OR switches the flag on, AND with the inverted mask switches it off, XOR changes it.
4. To count the flags, remove the lowest 1-bit with `word & (word - 1)` until the word is 0.
5. Two sets can be joined 32 flags at a time. This makes a bitset much faster than a normal set for small whole numbers.

<a id="1-arrays-q2-32-flags-in-every-number"></a>

##### 1. 32 Flags in Every Number **T(1) per flag, S(N / 32)**

```javascript
class Bitset {
    constructor(size) {
        this.words = new Uint32Array(Math.ceil(size / 32));
    }
    add(i) {
        this.words[i >> 5] |= 1 << (i & 31);
    }
    remove(i) {
        this.words[i >> 5] &= ~(1 << (i & 31));
    }
    toggle(i) {
        this.words[i >> 5] ^= 1 << (i & 31);
    }
    has(i) {
        return (this.words[i >> 5] & (1 << (i & 31))) !== 0;
    }
    count() {
        let total = 0;
        for (let word of this.words) {
            while (word !== 0) {
                word &= word - 1; // removes the lowest 1-bit
                total++;
            }
        }
        return total;
    }
    // adds all flags of another bitset of the same size
    union(other) {
        for (let w = 0; w < this.words.length; w++) this.words[w] |= other.words[w];
    }
}

const seats = new Bitset(100);
[3, 31, 32, 99].forEach((i) => seats.add(i));
console.log(seats.has(31), seats.has(33), seats.count());  // true false 4
seats.remove(3);
seats.toggle(33);
console.log(seats.has(3), seats.has(33), seats.count());  // false true 4
const more = new Bitset(100);
[32, 50].forEach((i) => more.add(i));
seats.union(more);
console.log(seats.count(), seats.words.length);  // 5 4
```

```python
class Bitset:
    def __init__(self, size):
        self.words = [0] * ((size + 31) // 32)

    def add(self, i):
        self.words[i >> 5] |= 1 << (i & 31)

    def remove(self, i):
        self.words[i >> 5] &= ~(1 << (i & 31))

    def toggle(self, i):
        self.words[i >> 5] ^= 1 << (i & 31)

    def has(self, i):
        return (self.words[i >> 5] & (1 << (i & 31))) != 0

    def count(self):
        total = 0
        for word in self.words:
            while word:
                word &= word - 1  # removes the lowest 1-bit
                total += 1
        return total

    # adds all flags of another bitset of the same size
    def union(self, other):
        for w in range(len(self.words)):
            self.words[w] |= other.words[w]

seats = Bitset(100)
for i in [3, 31, 32, 99]:
    seats.add(i)
print(seats.has(31), seats.has(33), seats.count())  # True False 4
seats.remove(3)
seats.toggle(33)
print(seats.has(3), seats.has(33), seats.count())  # False True 4
more = Bitset(100)
for i in [32, 50]:
    more.add(i)
seats.union(more)
print(seats.count(), len(seats.words))  # 5 4
```

> **Interactive animation:** `code n18-run`

### Operations and Transformations

<a id="1-arrays-op1"></a>

#### Q1. Count the Occurrences of an Element (Linear Search)

<a id="1-arrays-op1-scan-once-and-count"></a>

##### 1. Scan Once and Count **T(N), S(1)**

```javascript
// Input 1 : A = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], B = 1
// Output 1 : 2
// Explanation 1 : 1 occurs 2 times in the array.
//
// Input 2 : A = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], B = 11
// Output 2 : 0
// Explanation 2 : 11 does not occur in the array.

// Constraints
// 1 <= B, Ai <= 10^9
// 1 <= length(A) <= 10^5

// solution
function countOccrrences(A, B) {
  let count = 0;
  for (let i = 0; i < A.length; i++) {
    if (A[i] === B) {
      count++;
    }
  }
  return count;
}

// Test Case 1 : console.log(countOccrrences([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], 1)); // Expected: 2
// Test Case 2 : console.log(countOccrrences([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], 11)); // Expected: 0

// Time Complexity : O(N)
// Time Complexity Explanation : Performs a single linear scan over all N = A.length elements, comparing A[i] === B in O(1) time per step.
// Space Complexity : O(1)
// Space Complexity Explanation : Allocates only scalar counter count and loop index i.
```

```python
# Input 1 : A = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], B = 1
# Output 1 : 2
# Explanation 1 : 1 occurs 2 times in the array.
#
# Input 2 : A = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], B = 11
# Output 2 : 0
# Explanation 2 : 11 does not occur in the array.

# Constraints
# 1 <= B, Ai <= 10^9
# 1 <= length(A) <= 10^5

# solution

def countOccrrences(A, B):
    count = 0
    for i in range(len(A)):
        if A[i] == B:
            count += 1
    return count

# Test Case 1 : print(countOccrrences([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], 1)); // Expected: 2
# Test Case 2 : print(countOccrrences([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], 11)); // Expected: 0

# Time Complexity : O(N)
# Time Complexity Explanation : Traverses all N = len(A) indices in a single loop, checking A[i] == B and incrementing count in O(1) time per element.
# Space Complexity : O(1)
# Space Complexity Explanation : Uses only scalar counter count and loop variable i.
```

> **Interactive animation:** `adv-t03-q05`

<a id="1-arrays-op2"></a>

#### Q2. Reverse an Array

<a id="1-arrays-op2-in-place-two-pointer-swap"></a>

##### 1. In-Place Two-Pointer Swap **T(N), S(1)**

```javascript
// Input 1 : reverse([1, 2, 3, 4, 5], 0, 4)
// Output 1 : [ 5, 4, 3, 2, 1 ]

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Reverse the array elements from start to end
function reverse(Arr, start, end){
  let i = start;
  let j = end;
  while(i < j){
    let temp = Arr[i];
    Arr[i] = Arr[j];
    Arr[j] = temp;

    // Alternatively, you can use destructuring assignment
    // [Arr[i], Arr[j]] = [Arr[j], Arr[i]];

    i++;
    j--;
  }

  return Arr;
}

// Test Case 1 : console.log(reverse([1, 2, 3, 4, 5], 0, 4)); // Expected: [ 5, 4, 3, 2, 1 ]
// Test Case 2 : console.log(reverse([1, 2, 3, 4, 5], 1, 3)); // Expected: [ 1, 4, 3, 2, 5 ]

// Time Complexity : O(N)
// Time Complexity Explanation : Pointers i and j converge from start and end in (end - start + 1) / 2 iterations, taking O(end - start + 1) time and at most O(N) for N = Arr.length.
// Space Complexity : O(1)
// Space Complexity Explanation : Swaps elements of Arr in-place using only three scalar variables (i, j, and temp).
```

```python
# Input 1 : reverse([1, 2, 3, 4, 5], 0, 4)
# Output 1 : [ 5, 4, 3, 2, 1 ]

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

def reverse(Arr, start, end):
    i = start
    j = end
    while (i < j):
        temp = Arr[i]
        Arr[i] = Arr[j]
        Arr[j] = temp
        i += 1
        j -= 1
    return Arr

# Test Case 1 : print(reverse([1, 2, 3, 4, 5], 0, 4)); // Expected: [ 5, 4, 3, 2, 1 ]
# Test Case 2 : print(reverse([1, 2, 3, 4, 5], 1, 3)); // Expected: [ 1, 4, 3, 2, 5 ]

# Time Complexity : O(N)
# Time Complexity Explanation : Two pointers i = start and j = end move inward performing (end - start + 1) // 2 swaps, taking O(end - start + 1) time which is O(N) worst-case for N = len(Arr).
# Space Complexity : O(1)
# Space Complexity Explanation : Reverses the subarray of Arr in-place using only scalar pointers i, j and temporary variable temp.
```

> **Interactive animation:** `my-t03-q01`

<a id="1-arrays-op3"></a>

#### Q3. Reverse an Array in a Range

<a id="1-arrays-op3-two-pointer-swap-inside-the-range"></a>

##### 1. Two-Pointer Swap Inside the Range **T(N), S(1)**

```javascript
// Input 1 : A = [1, 2, 3, 4, 5], B = 2, C = 4
// Output 1 : [1, 2, 5, 4, 3]
// Explanation 1 : the array after reversing the elements in the range from B to C is [1, 2, 5, 4, 3].
//
// Input 2 : A = [1, 2, 3, 4, 5], B = 0, C = 2
// Output 2 : [3, 2, 1, 4, 5]
// Explanation 2 : the array after reversing the elements in the range from B to C is [3, 2, 1, 4, 5].

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9
// 0 <= B <= C <= N - 1

// solution
function reverse(A, B, C) {
  while (B < C) {
    let temp = A[B];
    A[B] = A[C];
    A[C] = temp;

    // Alternatively, you can use destructuring assignment
    // [A[B], A[C]] = [A[C], A[B]];

    B++;
    C--;
  }

  return A;
}

// Test Case 1 : console.log(reverse([1, 2, 3, 4, 5], 2, 4)); // Expected: [1, 2, 5, 4, 3]
// Test Case 2 : console.log(reverse([1, 2, 3, 4, 5], 0, 2)); // Expected: [3, 2, 1, 4, 5]

// Time Complexity : O(N)
// Time Complexity Explanation : Advances B and decrements C in (C - B + 1) / 2 swap steps, running in O(C - B + 1) time (at most O(N) for an array A of length N).
// Space Complexity : O(1)
// Space Complexity Explanation : Swaps elements in-place inside A using only scalar indices B, C and temporary variable temp.
```

```python
# Input 1 : A = [1, 2, 3, 4, 5], B = 2, C = 4
# Output 1 : [1, 2, 5, 4, 3]
# Explanation 1 : the array after reversing the elements in the range from B to C is [1, 2, 5, 4, 3].
#
# Input 2 : A = [1, 2, 3, 4, 5], B = 0, C = 2
# Output 2 : [3, 2, 1, 4, 5]
# Explanation 2 : the array after reversing the elements in the range from B to C is [3, 2, 1, 4, 5].

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9
# 0 <= B <= C <= N - 1

# solution

def reverse(A, B, C):
    while (B < C):
        temp = A[B]
        A[B] = A[C]
        A[C] = temp
        B += 1
        C -= 1
    return A

# Test Case 1 : print(reverse([1, 2, 3, 4, 5], 2, 4)); // Expected: [1, 2, 5, 4, 3]
# Test Case 2 : print(reverse([1, 2, 3, 4, 5], 0, 2)); // Expected: [3, 2, 1, 4, 5]

# Time Complexity : O(N)
# Time Complexity Explanation : Swaps A[B] and A[C] while B < C in (C - B + 1) // 2 iterations, taking O(C - B + 1) time which is O(N) worst-case when [B, C] spans all N = len(A) elements.
# Space Complexity : O(1)
# Space Complexity Explanation : Mutates A in-place using only index parameters B, C and a single scalar variable temp.
```

> **Interactive animation:** `adv-t03-q02`

<a id="1-arrays-op4"></a>

#### Q4. Rotate an Array

<a id="1-arrays-op4-three-step-array-reversal"></a>

##### 1. Three-Step Array Reversal **T(N), S(1)**

```javascript
// Input 1 : rotateArray([1, 2, 3, 4, 5], 2)
// Output 1 : [ 4, 5, 1, 2, 3 ]
//
// Input 2 : rotateArray([1, 2, 3, 4, 5], 8)
// Output 2 : [ 3, 4, 5, 1, 2 ]

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function rotateArray(A, B) {
    // Reverse the array elements from start to end
    function reverse(Arr, start, end) {
        let i = start;
        let j = end;
        while (i < j) {
            let temp = Arr[i];
            Arr[i] = Arr[j];
            Arr[j] = temp;
            i++;
            j--;
        }
    }

    // Calculate the effective rotation offset as B modulo the array length because rotating by the array's length results in the same array. Also, if B is larger than the array length, we only need to rotate by the remainder. This ensures we don't perform unnecessary rotations.
    let offset = B % A.length;

    reverse(A, 0, A.length - 1); // reverse all elements
    reverse(A, 0, offset - 1); // reverse first half. why we are using (offset - 1), because we are using 0 based index.
    reverse(A, offset, A.length - 1); // reverse second half

    return A;
}

// Test Case 1 : console.log(rotateArray([1, 2, 3, 4, 5], 2)); // Expected: [ 4, 5, 1, 2, 3 ]
// Test Case 2 : console.log(rotateArray([1, 2, 3, 4, 5], 8)); // Expected: [ 3, 4, 5, 1, 2 ]

// Time Complexity : O(N)
// Time Complexity Explanation : Performs three in-place reverse calls over the full array and its two split segments, totaling ~N swaps across N = A.length elements.
// Space Complexity : O(1)
// Space Complexity Explanation : Mutates A in-place using only scalar variables (offset, i, j, and temp).
```

```python
# Input 1 : rotateArray([1, 2, 3, 4, 5], 2)
# Output 1 : [ 4, 5, 1, 2, 3 ]
#
# Input 2 : rotateArray([1, 2, 3, 4, 5], 8)
# Output 2 : [ 3, 4, 5, 1, 2 ]

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

def rotateArray(A, B):
    def reverse(Arr, start, end):
        i = start
        j = end
        while (i < j):
            temp = Arr[i]
            Arr[i] = Arr[j]
            Arr[j] = temp
            i += 1
            j -= 1
    offset = (B % len(A))
    reverse(A, 0, (len(A) - 1))
    reverse(A, 0, (offset - 1))
    reverse(A, offset, (len(A) - 1))
    return A

# Test Case 1 : print(rotateArray([1, 2, 3, 4, 5], 2)); // Expected: [ 4, 5, 1, 2, 3 ]
# Test Case 2 : print(rotateArray([1, 2, 3, 4, 5], 8)); // Expected: [ 3, 4, 5, 1, 2 ]

# Time Complexity : O(N)
# Time Complexity Explanation : Executes three in-place reverse passes over [0..N-1], [0..offset-1], and [offset..N-1], performing ~N total swaps across N = len(A) elements.
# Space Complexity : O(1)
# Space Complexity Explanation : Rotates A in-place using only scalar variables (offset, i, j, and temp) without allocating an extra array.
```

> **Interactive animation:** `my-t03-q02`

---

<a id="2-2d-arrays-matrices"></a>

## 2. 2D Arrays (Matrices)

### Theory

<a id="2-2d-arrays-matrices-key-2d-array-traversal-complexities"></a>

#### Key 2D Array Traversal Complexities

1. **Staircase Search (`O(N + M)` time, `O(1)` auxiliary space)**: Starting from the top-right or bottom-left corner of a row-wise and column-wise sorted `N × M` matrix eliminates one row or one column per comparison in at most `N + M` steps.
2. **Boundary Traversal (`O(N + M)` time, `O(1)` auxiliary space)**: Walking the four outer edges visits `2(N + M - 2)` perimeter cells without scanning interior cells (plus `O(N + M)` output space if returning the boundary list).
3. **Spiral Traversal (`O(N × M)` time, `O(1)` auxiliary space)**: Peeling concentric rings visits each cell of an `N × M` (or `N × N`) matrix once (plus `O(N × M)` space if accumulating into an output list or string).
4. **2D Submatrix Contribution (`O(N × M)` time, `O(1)` auxiliary space)**: Computing `(i + 1)(j + 1)(N - i)(M - j) × matrix[i][j]` per cell sums all submatrices in a single pass.

> **Diagram:** `th-matrix-index` — 2D Array — Rows, Columns and Diagonals.

### Implementation

<a id="2-2d-arrays-matrices-q1"></a>

#### Q1. Create and Print a 2D Array

<a id="2-2d-arrays-matrices-q1-nested-loops-matrix-traversal"></a>

##### 1. Nested Loops Matrix Traversal **T(N × M), S(N × M)**

```javascript
// Input 1 : str
// Output 1 : 0 0 0

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
let rows = 3; // number of rows
let cols = 3; // number of columns
let arr = Array.from({ length: rows }, () => new Array(cols).fill(0));

// let str = "";
for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
        // str += arr[i][j] + " ";
        process.stdout.write(arr[i][j] + " ")
    }
    // str += "\n";
}
// 0 0 0
// 0 0 0
// 0 0 0

// Time Complexity : O(N * M)
// Time Complexity Explanation : Initializing the rows x cols 2D array via Array.from and .fill(0) and printing all cells with nested for loops over rows (N) and cols (M) takes O(N * M) time.
// Space Complexity : O(N * M)
// Space Complexity Explanation : Allocates the 2D array arr with N rows and M columns holding N * M elements in memory.
```

```python
# Input 1 : str
# Output 1 : 0 0 0

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
# build a table with rows x cols cells, then print it row by row
rows, cols = 3, 4
arr = [[0] * cols for _ in range(rows)]
value = 1
for row in range(rows):
    for col in range(cols):
        arr[row][col] = value
        value += 1

for row in arr:
    print(*row)
# 1 2 3 4
# 5 6 7 8
# 9 10 11 12

# Time Complexity : O(N * M)
# Space Complexity : O(N * M)
```

> **Interactive animation:** `my-t08-q01`

<a id="2-2d-arrays-matrices-q2"></a>

#### Q2. Row-Wise Sum

<a id="2-2d-arrays-matrices-q2-row-major-traversal"></a>

##### 1. Row-Major Traversal **T(N × M), S(1)**

```javascript
// Input 2 : rowWiseSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
// Output 2 : 6

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function rowWiseSum(arr) {
    let rows = arr.length;
    let cols = arr[0].length;
    // let str = "";
    for (let i = 0; i < rows; i++) {
        let sum = 0;
        for (let j = 0; j < cols; j++) {
            sum += arr[i][j];
        }
        // str += sum + "\n";
        process.stdout.write(sum + " ")
    }
}

rowWiseSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);

// Time Complexity : O(N * M)
// Time Complexity Explanation : Outer for loop runs N (rows) times and inner for loop runs M (cols) times, summing each cell arr[i][j] once.
// Space Complexity : O(1)
// Space Complexity Explanation : Reuses scalar variables (rows, cols, i, j, sum) per row and writes sums directly to stdout.
```

```python
# Input 2 : rowWiseSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
# Output 2 : 6

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def row_wise_sum(arr):
    return [sum(row) for row in arr]  # one total for each row

print(row_wise_sum([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))  # [6, 15, 24]

# Time Complexity : O(N * M)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t08-q02`

<a id="2-2d-arrays-matrices-q3"></a>

#### Q3. Column-Wise Sum

<a id="2-2d-arrays-matrices-q3-column-major-traversal"></a>

##### 1. Column-Major Traversal **T(N × M), S(1)**

```javascript
// Input 2 : colWiseSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
// Output 2 : 12 15 18

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function colWiseSum(arr) {
    let rows = arr.length;
    let cols = arr[0].length;
    for (let i = 0; i < rows; i++) {
        let sum = 0;
        for (let j = 0; j < cols; j++) {
            sum += arr[j][i];
        }
        // str += sum + "\n";
        process.stdout.write(sum + " ")
    }
}

colWiseSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);

// Time Complexity : O(N * M)
// Time Complexity Explanation : Two nested for loops execute rows * cols (N * M) iterations, summing arr[j][i] across each column.
// Space Complexity : O(1)
// Space Complexity Explanation : Reuses scalar variables (rows, cols, i, j, sum) and prints each column sum directly without extra arrays.
```

```python
# Input 2 : colWiseSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
# Output 2 : 12 15 18

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def col_wise_sum(arr):
    totals = []
    for col in range(len(arr[0])):  # the column stays fixed, the row moves
        totals.append(sum(arr[row][col] for row in range(len(arr))))
    return totals

print(col_wise_sum([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))  # [12, 15, 18]

# Time Complexity : O(N * M)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t08-q03`

<a id="2-2d-arrays-matrices-q4"></a>

#### Q4. Print the Main Diagonal of a Square Matrix

<a id="2-2d-arrays-matrices-q4-single-loop-diagonal-traversal"></a>

##### 1. Single-Loop Diagonal Traversal **T(N), S(1)**

```javascript
// Input 1 : printMainDiagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
// Output 1 : 1 5 9

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function printMainDiagonal(arr){
  let n = arr.length;
  let i = 0;
  let j = 0;
  while(i < n && j < n){
    process.stdout.write(arr[i][j] + " ")
    i++;
    j++;
  }
}

// Test Case 1 : console.log(printMainDiagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])); // Expected: 1 5 9

// Time Complexity : O(N)
// Time Complexity Explanation : Single while loop advances pointers i and j in lockstep from 0 to N - 1, visiting N diagonal cells arr[i][j] of the N x N matrix.
// Space Complexity : O(1)
// Space Complexity Explanation : Uses only three scalar variables (n, i, j) and writes diagonal elements directly to stdout.
```

```python
# Input 1 : printMainDiagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
# Output 1 : 1 5 9

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def print_main_diagonal(arr):
    # row and column are the same on the main diagonal
    print(*[arr[i][i] for i in range(len(arr))])

print_main_diagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])  # 1 5 9

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t08-q04`

<a id="2-2d-arrays-matrices-q5"></a>

#### Q5. Print the Anti-Diagonal of a Square Matrix

<a id="2-2d-arrays-matrices-q5-two-pointer-anti-diagonal-traversal"></a>

##### 1. Two-Pointer Anti-Diagonal Traversal **T(N), S(1)**

```javascript
// Input 2 : printAntiDiagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
// Output 2 : 3 5 7

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function printAntiDiagonal(arr) {
    let n = arr.length;
    // let str = "";
    let i = 0;
    let j = n - 1;
    while (i < n && j >= 0) {
        // str += arr[i][j] + " ";
        process.stdout.write(arr[i][j] + " ");
        i++;
        j--;
    }

    // Alternative approach:
    // for (int i = 0; i < n; i++) {
    // i + j = n-1, so j = n - 1 - i
    //     process.stdout.write(arr[i][n - i - 1] + " ");
    // }

}
const matrix = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
];

// Test Case 2 : console.log(printAntiDiagonal(matrix)); // Expected: 3 5 7

// Time Complexity : O(N)
// Time Complexity Explanation : Single while loop increments i from 0 to N - 1 while decrementing j from N - 1 to 0, visiting all N anti-diagonal elements once.
// Space Complexity : O(1)
// Space Complexity Explanation : Uses only scalar variables (n, i, j) inside printAntiDiagonal and outputs values directly.
```

```python
# Input 2 : printAntiDiagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
# Output 2 : 3 5 7

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def print_anti_diagonal(arr):
    row, col = 0, len(arr) - 1
    values = []
    # one step down and one step left each time
    while row < len(arr) and col >= 0:
        values.append(arr[row][col])
        row += 1
        col -= 1
    print(*values)

print_anti_diagonal([[1, 2, 3], [4, 5, 6], [7, 8, 9]])  # 3 5 7

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t08-q05`

<a id="2-2d-arrays-matrices-q6"></a>

#### Q6. Sparse Matrix

Store a very large matrix in which almost every value is 0. Support `get`, `set`, `transpose` and `multiply`.

**How it works**

1. A normal 2D array needs `rows × columns` cells, even if nearly all of them hold 0.
2. Keep one map per row, from the column to the value. A cell that is missing counts as 0.
3. Setting a cell to 0 must **delete** the entry. Otherwise the zeros fill the memory again.
4. To multiply, visit only the stored values. The value at `(r, k)` meets the stored values in row `k` of the second matrix, and all other products are 0.

<a id="2-2d-arrays-matrices-q6-store-only-the-values-that-are-not-zero"></a>

##### 1. Store Only the Values That Are Not Zero **T(1) per cell, S(K) for K non-zero values**

```javascript
class SparseMatrix {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.data = new Map(); // row -> Map(column -> value)
    }
    get(r, c) {
        return this.data.get(r)?.get(c) ?? 0;
    }
    set(r, c, value) {
        if (value !== 0) {
            if (!this.data.has(r)) this.data.set(r, new Map());
            this.data.get(r).set(c, value);
        } else if (this.data.has(r)) {
            this.data.get(r).delete(c); // a zero is never stored
            if (this.data.get(r).size === 0) this.data.delete(r);
        }
    }
    transpose() {
        const result = new SparseMatrix(this.cols, this.rows);
        for (const [r, row] of this.data) {
            for (const [c, value] of row) result.set(c, r, value);
        }
        return result;
    }
    multiply(other) {
        const result = new SparseMatrix(this.rows, other.cols);
        for (const [r, row] of this.data) {
            for (const [k, a] of row) {
                for (const [c, b] of other.data.get(k) ?? []) result.set(r, c, result.get(r, c) + a * b);
            }
        }
        return result;
    }
    stored() {
        let count = 0;
        for (const row of this.data.values()) count += row.size;
        return count;
    }
}

const a = new SparseMatrix(1000, 1000);
a.set(0, 2, 5);
a.set(999, 0, 3);
a.set(4, 4, 7);
a.set(4, 4, 0);
console.log(a.get(0, 2), a.get(4, 4), a.stored());  // 5 0 2
const t = a.transpose();
console.log(t.get(2, 0), t.get(0, 999));  // 5 3
const product = a.multiply(t);
console.log(product.get(0, 0), product.get(999, 999), product.stored());  // 25 9 2
```

```python
class SparseMatrix:
    def __init__(self, rows, cols):
        self.rows = rows
        self.cols = cols
        self.data = {}  # row -> {column: value}

    def get(self, r, c):
        return self.data.get(r, {}).get(c, 0)

    def set(self, r, c, value):
        if value != 0:
            self.data.setdefault(r, {})[c] = value
        elif r in self.data:
            self.data[r].pop(c, None)  # a zero is never stored
            if not self.data[r]:
                del self.data[r]

    def transpose(self):
        result = SparseMatrix(self.cols, self.rows)
        for r, row in self.data.items():
            for c, value in row.items():
                result.set(c, r, value)
        return result

    def multiply(self, other):
        result = SparseMatrix(self.rows, other.cols)
        for r, row in self.data.items():
            for k, a in row.items():
                for c, b in other.data.get(k, {}).items():
                    result.set(r, c, result.get(r, c) + a * b)
        return result

    def stored(self):
        return sum(len(row) for row in self.data.values())

a = SparseMatrix(1000, 1000)
a.set(0, 2, 5)
a.set(999, 0, 3)
a.set(4, 4, 7)
a.set(4, 4, 0)
print(a.get(0, 2), a.get(4, 4), a.stored())  # 5 0 2
t = a.transpose()
print(t.get(2, 0), t.get(0, 999))  # 5 3
product = a.multiply(t)
print(product.get(0, 0), product.get(999, 999), product.stored())  # 25 9 2
```

> **Interactive animation:** `code n19-run`

### Operations and Transformations

<a id="2-2d-arrays-matrices-op1"></a>

#### Q1. Transpose a Square Matrix

<a id="2-2d-arrays-matrices-op1-swap-across-the-main-diagonal"></a>

##### 1. Swap Across the Main Diagonal **T(N^2), S(1)**

```javascript
// Input 1 : transpose(matrix)
// Output 1 : [1, 4, 7]

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function transpose(matrix) {
    let size = matrix.length;

    // We only iterate over the UPPER triangle (col starts at row+1, not 0).
    // Reason: transposing swaps matrix[row][col] ↔ matrix[col][row].
    // If col started at 0, every pair would be swapped twice (once as (row,col)
    // and again as (col,row)), which would undo all the swaps and return the
    // original matrix. Starting col at row+1 ensures each pair is visited once.
    // The main diagonal (row == col) never needs to move, so we skip it too.
    for (let row = 0; row < size; row++) {
        for (let col = row + 1; col < size; col++) {
            // Swap matrix[row][col] and matrix[col][row] using a temp variable.
            // After the swap, the element originally at row, col
            // is now at col, row — that's the definition of a transpose.
            let swapTemp = matrix[row][col];
            matrix[row][col] = matrix[col][row];
            matrix[col][row] = swapTemp;

            // Alternate way using destructuring
            // [matrix[row][col], matrix[col][row]] = [matrix[col][row], matrix[row][col]];
        }
    }
    return matrix;
}

// Dry run on [[1,2,3],[4,5,6],[7,8,9]]:
// (row=0,col=1): swap matrix[0][1]=2 ↔ matrix[1][0]=4  → row0=[1,4,3], row1=[2,5,6]
// (row=0,col=2): swap matrix[0][2]=3 ↔ matrix[2][0]=7  → row0=[1,4,7], row2=[3,8,9]
// (row=1,col=2): swap matrix[1][2]=6 ↔ matrix[2][1]=8  → row1=[2,5,8], row2=[3,6,9]
// Result: [[1,4,7],[2,5,8],[3,6,9]]
const matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
];
// [1, 4, 7]
// [2, 5, 8]
// [3, 6, 9]

console.log(transpose(matrix));  // [ [ 1, 4, 7 ], [ 2, 5, 8 ], [ 3, 6, 9 ] ]

// Time Complexity : O(N^2)
// Time Complexity Explanation : Nested for loops traverse the upper triangle (col = row + 1 to N - 1) of the N x N matrix, executing N * (N - 1) / 2 constant-time swaps.
// Space Complexity : O(1)
// Space Complexity Explanation : Mutates matrix in-place using only scalar loop counters (size, row, col) and temporary scalar swapTemp.
```

```python
# Input 1 : transpose(matrix)
# Output 1 : [1, 4, 7]

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def transpose(matrix):
    n = len(matrix)
    for row in range(n):
        for col in range(row + 1, n):  # only above the diagonal, or every pair is swapped twice
            matrix[row][col], matrix[col][row] = matrix[col][row], matrix[row][col]
    return matrix

print(transpose([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))  # [[1, 4, 7], [2, 5, 8], [3, 6, 9]]

# Time Complexity : O(N^2)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t08-q01`

<a id="2-2d-arrays-matrices-op2"></a>

#### Q2. Rotate a Matrix by 90 Degrees Clockwise

<a id="2-2d-arrays-matrices-op2-transpose-then-reverse-each-row"></a>

##### 1. Transpose, Then Reverse Each Row **T(N^2), S(1)**

```javascript
// Input 1 : rotateMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
// Output 1 : [7, 4, 1]

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Key insight: a 90° clockwise rotation = Transpose + Reverse each row.
// Why this works:
//   Original col 0 (top→bottom) becomes row 0 (left→right) after clockwise rotation.
//   Transposing turns col 0 into row 0 but in the same order (top→bottom = left→right).
//   Reversing each row then flips them to match the clockwise direction.
// Example:
//   Original:        After Transpose:   After Reverse Rows:
//   1 2 3            1 4 7              7 4 1
//   4 5 6     →      2 5 8      →       8 5 2
//   7 8 9            3 6 9              9 6 3
function transpose(matrix) {
  for (let row = 0; row < matrix.length; row++) {
    for (let col = row + 1; col < matrix.length; col++) {
      [matrix[row][col], matrix[col][row]] = [matrix[col][row], matrix[row][col]];
    }
  }
  return matrix;
}

function rotateMatrix(arr){
  // Step 1: Transpose the matrix in-place (swap rows and columns)
  transpose(arr);

  let n = arr.length;

  // Step 2: Reverse each row in-place using two pointers.
  // This is equivalent to a horizontal flip of the transposed matrix.
  for(let row = 0; row < n; row++){
    let start = 0;
    let end = n - 1;
    while(start < end){
      let temp = arr[row][start];
      arr[row][start] = arr[row][end];
      arr[row][end] = temp;
      start++;
      end--;

      // Alternate way using destructuring
      // [arr[row][start], arr[row][end]] = [arr[row][end], arr[row][start]];
    }
  }
  return arr;
}
const matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
];
// After transpose:
// [1, 4, 7]
// [2, 5, 8]
// [3, 6, 9]
// After reversing each row:
// [7, 4, 1]
// [8, 5, 2]
// [9, 6, 3]

console.log(rotateMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));  // [ [ 7, 4, 1 ], [ 8, 5, 2 ], [ 9, 6, 3 ] ]

// Time Complexity : O(N^2)
// Time Complexity Explanation : Calling transpose(arr) takes O(N^2) time, followed by N two-pointer row reversals taking O(N) swaps per row for O(N^2) total time.
// Space Complexity : O(1)
// Space Complexity Explanation : Performs both transpose and row reversals in-place on arr using only scalar variables (n, row, start, end, temp).
```

```python
# Input 1 : rotateMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
# Output 1 : [7, 4, 1]

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def rotate_matrix(arr):
    n = len(arr)
    # step 1: transpose, rows become columns
    for row in range(n):
        for col in range(row + 1, n):
            arr[row][col], arr[col][row] = arr[col][row], arr[row][col]
    # step 2: reverse each row
    for row in arr:
        row.reverse()
    return arr

print(rotate_matrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))  # [[7, 4, 1], [8, 5, 2], [9, 6, 3]]

# Time Complexity : O(N^2)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t08-q02`

<a id="2-2d-arrays-matrices-op3"></a>

#### Q3. Add Two Matrices

<a id="2-2d-arrays-matrices-op3-add-cell-by-cell"></a>

##### 1. Add Cell by Cell **T(N × M), S(N × M)**

```javascript
// Input 1 : [[1, 2, 3], [4, 5, 6]], [[9, 8, 7], [6, 5, 4]]
// Output 1 : [[10, 10, 10], [10, 10, 10]]

// Constraints
// 1 <= A.length <= 1000
// 1 <= A[i].length <= 1000
// 1 <= A[i][j] <= 1000

// solution
function sumMatrices(A, B) {
  const n = A.length; // Number of rows
  const m = A[0].length; // Number of columns

  const result = Array(n)
    .fill(0)
    .map(() => Array(m).fill(0)); // Initialize the result matrix

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      result[i][j] = A[i][j] + B[i][j];
    }
  }

  return result;
}
console.log(sumMatrices(
    [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ],
    [
      [9, 8, 7],
      [6, 5, 4],
      [3, 2, 1],
    ]
  )
);

// Time Complexity : O(N * M)
// Time Complexity Explanation : Creates an N x M result array and uses nested for loops over N rows and M columns to add A[i][j] + B[i][j] for every cell.
// Space Complexity : O(N * M)
// Space Complexity Explanation : Allocates an N x M output 2D array result to return the matrix sum (O(1) auxiliary space excluding the returned matrix).
```

```python
# Input 1 : [[1, 2, 3], [4, 5, 6]], [[9, 8, 7], [6, 5, 4]]
# Output 1 : [[10, 10, 10], [10, 10, 10]]

# Constraints
# 1 <= A.length <= 1000
# 1 <= A[i].length <= 1000
# 1 <= A[i][j] <= 1000

# solution

def sumMatrices(A, B):
    n = len(A)
    m = len(A[0])
    result = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            result[i][j] = (A[i][j] + B[i][j])
    return result

print(sumMatrices([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[9, 8, 7], [6, 5, 4], [3, 2, 1]]))

# Time Complexity : O(N * M)
# Time Complexity Explanation : Initializes an N x M result matrix and iterates through all N rows and M columns once to compute A[i][j] + B[i][j].
# Space Complexity : O(N * M)
# Space Complexity Explanation : Allocates an N x M output matrix result holding the element-wise sums (O(1) auxiliary space beyond the returned matrix).
```

> **Interactive animation:** `adv-t08-q10`

---

<a id="3-strings"></a>

## 3. Strings

### Theory

<a id="3-strings-string-immutability"></a>

#### String Immutability

1. Strings in Python, JavaScript, and Java are immutable: once created, their characters cannot be mutated in-place in memory.
2. Every modification (concatenation, slicing, or case conversion) allocates a new string. Repeatedly concatenating or prepending inside a loop of `N` iterations copies growing strings (`1 + 2 + ... + N = O(N^2)` time under naive string copying); collecting pieces in a list/array and joining once (`"".join(arr)` / `arr.join('')`) runs in `O(N)` time and `O(N)` space.

> **Diagram:** `th-string-immutable` — Strings Are Immutable — Every += Builds a New String.

<a id="3-strings-useful-string-operations-complexities"></a>

#### Useful String Operations & Complexities

1. Length (`len(s)` / `str.length`): `O(1)` time, `O(1)` space.
2. Character Access (`s[i]` / `str.charAt(i)` or `str[i]`): `O(1)` time, `O(1)` space.
3. Substring / Slice (`s[start:end]` / `str.substring(start, end)`, exclusive of `end`): `O(K)` time and `O(K)` space to allocate a new string of length `K = end - start`.
4. Check Content (`sub in s` / `str.includes(sub)`): `O(N * M)` worst-case time (`O(1)` extra space) for text length `N` and pattern length `M`.
5. In-Place Mutation Simulation (`arr = list(s)` + `"".join(arr)` / `arr = str.split('')`, modify, `arr.join('')`): `O(N)` time and `O(N)` auxiliary space.

### Implementation

<a id="3-strings-q1"></a>

#### Q1. String Builder From Scratch

Build a text that can be changed: `append`, `setAt`, `deleteLast`, `reverse` and `toString`.

**How it works**

1. Strings in JavaScript, Python and Java cannot be changed. Every change makes a **new** string and copies the characters.
2. Adding `N` characters one by one to such a string can therefore cost `O(N^2)` in total.
3. A string builder keeps the characters in a dynamic array. Adding at the end costs `O(1)` on average.
4. Only `toString` creates the real string, once, in `O(N)`.
5. JavaScript engines and Python often speed up `text += part` behind the scenes, but the language does not promise it. In Java, use `StringBuilder`.

<a id="3-strings-q1-collect-characters-join-once"></a>

##### 1. Collect Characters, Join Once **T(1) amortised per character, S(N)**

```javascript
class StringBuilder {
    constructor(text = "") {
        this.chars = [];
        this.append(text);
    }
    append(text) {
        for (const char of text) this.chars.push(char);
        return this; // so that calls can be chained
    }
    setAt(index, char) {
        this.chars[index] = char;
        return this;
    }
    deleteLast(count = 1) {
        this.chars.length = Math.max(0, this.chars.length - count);
        return this;
    }
    reverse() {
        for (let i = 0, j = this.chars.length - 1; i < j; i++, j--) {
            [this.chars[i], this.chars[j]] = [this.chars[j], this.chars[i]];
        }
        return this;
    }
    toString() {
        return this.chars.join("");
    }
}

const builder = new StringBuilder("cat");
builder.append("alog").setAt(0, "C");
console.log(builder.toString());  // Catalog
builder.deleteLast(4).append("s");
console.log(builder.toString());  // Cats
console.log(builder.reverse().toString());  // staC
```

```python
class StringBuilder:
    def __init__(self, text=""):
        self.chars = []
        self.append(text)

    def append(self, text):
        self.chars.extend(text)
        return self  # so that calls can be chained

    def set_at(self, index, char):
        self.chars[index] = char
        return self

    def delete_last(self, count=1):
        del self.chars[max(0, len(self.chars) - count):]
        return self

    def reverse(self):
        i, j = 0, len(self.chars) - 1
        while i < j:
            self.chars[i], self.chars[j] = self.chars[j], self.chars[i]
            i += 1
            j -= 1
        return self

    def to_string(self):
        return "".join(self.chars)

builder = StringBuilder("cat")
builder.append("alog").set_at(0, "C")
print(builder.to_string())  # Catalog
builder.delete_last(4).append("s")
print(builder.to_string())  # Cats
print(builder.reverse().to_string())  # staC
```

> **Interactive animation:** `code n20-run`

<a id="3-strings-q2"></a>

#### Q2. Toggle the Case of Each Character

<a id="3-strings-q2-string-methods"></a>

##### 1. String Methods **T(N), S(N)**

```javascript
// Input 1 : toggleCaseString("Hello")
// Output 1 : hELLO
//
// Input 2 : toggleCaseString("Hello")
// Output 2 : hELLO

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function toggleCaseString(str) {
  let result = [];

  for(let ch of str) {
    if (ch >= 'a' && ch <= 'z') {
      result.push(String.fromCharCode(ch.charCodeAt(0) - 32));
      // result.push(ch.toUpperCase());
    } else if (ch >= 'A' && ch <= 'Z') {
      result.push(String.fromCharCode(ch.charCodeAt(0) + 32));
      // result.push(ch.toLowerCase());
    } else {
      result.push(ch);
    }

    // Alternative approach
    // XOR with 32 flips the 6th bit, which toggles case in ASCII
    // result.push(String.fromCharCode(ch.charCodeAt(0) ^ 32))

    // Alternative approach
    // const toggled = ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase();
    // result.push(toggled);
  }

  return result.join("");
}

// Test Case 1 : console.log(toggleCaseString("Hello")); // Expected: hELLO

// Time Complexity : O(N)
// Time Complexity Explanation : Single for...of loop processes all N characters of str with O(1) ASCII arithmetic per character, then result.join('') builds the output string in O(N) time.
// Space Complexity : O(N)
// Space Complexity Explanation : Allocates the auxiliary result array of N characters and returns a new string of length N.
```

```python
# Input 1 : toggleCaseString("Hello")
# Output 1 : hELLO
#
# Input 2 : toggleCaseString("Hello")
# Output 2 : hELLO

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

def toggleCaseString(str):
    result = []
    for ch in str:
        if ((ch >= "a") and (ch <= "z")):
            result.append(chr((ord(ch[0]) - 32)))
        elif ((ch >= "A") and (ch <= "Z")):
            result.append(chr((ord(ch[0]) + 32)))
        else:
            result.append(ch)
    return "".join(result)

# Test Case 1 : print(toggleCaseString("Hello")); // Expected: hELLO

# Time Complexity : O(N)
# Time Complexity Explanation : Single for loop inspects each of the N characters in str in O(1) time, followed by ''.join(result) which concatenates all N characters in O(N) time.
# Space Complexity : O(N)
# Space Complexity Explanation : Allocates the auxiliary result list of N characters plus the newly returned toggled string of length N.
```

<a id="3-strings-q2-bit-manipulation"></a>

##### 2. Bit Manipulation **T(N), S(N)**

```javascript
// Input 1 : toggleCaseString("Hello")
// Output 1 : hELLO

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function toggleCaseString(str) {
  let result = [];

  for(let ch of str) {
    if (ch >= 'a' && ch <= 'z') {
      result.push(String.fromCharCode(ch.charCodeAt(0) - 32));
      // result.push(ch.toUpperCase());
    } else if (ch >= 'A' && ch <= 'Z') {
      result.push(String.fromCharCode(ch.charCodeAt(0) + 32));
      // result.push(ch.toLowerCase());
    } else {
      result.push(ch);
    }

    // Alternative approach
    // XOR with 32 flips the 6th bit, which toggles case in ASCII
    // result.push(String.fromCharCode(ch.charCodeAt(0) ^ 32))

    // Alternative approach
    // const toggled = ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase();
    // result.push(toggled);
  }

  return result.join("");
}

// Test Case 1 : console.log(toggleCaseString("Hello")); // Expected: hELLO

// Time Complexity : O(N)
// Time Complexity Explanation : Single for...of loop visits each of the N characters in str once and joins the N-element result array via result.join('') in O(N) time.
// Space Complexity : O(N)
// Space Complexity Explanation : Stores N characters in the auxiliary result array and allocates a new output string of length N.
```

```python
# Input 1 : toggleCaseString("Hello")
# Output 1 : hELLO

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

def toggleCaseString(str):
    result = []
    for ch in str:
        if ((ch >= "a") and (ch <= "z")):
            result.append(chr((ord(ch[0]) - 32)))
        elif ((ch >= "A") and (ch <= "Z")):
            result.append(chr((ord(ch[0]) + 32)))
        else:
            result.append(ch)
    return "".join(result)

# Test Case 1 : print(toggleCaseString("Hello")); // Expected: hELLO

# Time Complexity : O(N)
# Time Complexity Explanation : Single for loop iterates through all N characters of str once in O(1) per character, and ''.join(result) assembles the output in O(N) time.
# Space Complexity : O(N)
# Space Complexity Explanation : Stores N toggled single-character strings in the auxiliary result list plus the returned string of length N.
```

> **Interactive animation:** `adv-t10-q01`

<a id="3-strings-q3"></a>

#### Q3. Reverse a String

<a id="3-strings-q3-string-methods"></a>

##### 1. String Methods **T(N), S(N)**

```javascript
// Input 1 : / Output
// Output 1 : olleH

// Constraints
// 1 <= N <= 10^5

// solution
function reverseString(str) {
  let arr = str.split("");
  let i = 0, j = arr.length - 1;
  while (i < j) {
    let temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
    i++;
    j--;
  }
  return arr.join("");

  // Alternate approach using array
  // return str.split("").reverse().join("");
}

// Test Case 1 : console.log(reverseString("Hello")); // Expected: olleH

// Time Complexity : O(N)
// Time Complexity Explanation : str.split('') takes O(N), the two-pointer while loop swaps Math.floor(N / 2) character pairs in O(N), and arr.join('') takes O(N).
// Space Complexity : O(N)
// Space Complexity Explanation : Allocates the N-element character array arr from str.split('') plus the returned reversed string of length N.
```

```python
# Input 1 : / Output
# Output 1 : olleH

# Constraints
# 1 <= N <= 10^5

# solution

def reverseString(str):
    arr = list(str)
    i = 0
    j = (len(arr) - 1)
    while (i < j):
        temp = arr[i]
        arr[i] = arr[j]
        arr[j] = temp
        i += 1
        j -= 1
    return "".join(arr)

# Test Case 1 : print(reverseString("Hello")); // Expected: olleH

# Time Complexity : O(N)
# Time Complexity Explanation : list(str) copies N characters in O(N), the two-pointer while loop performs N // 2 swaps in O(N), and ''.join(arr) rebuilds the string in O(N).
# Space Complexity : O(N)
# Space Complexity Explanation : Allocates the mutable N-character list arr plus the returned reversed string of length N.
```

> **Interactive animation:** `adv-t10-q03`

<a id="3-strings-q4"></a>

#### Q4. Reverse the Words of a Sentence

<a id="3-strings-q4-string-methods"></a>

##### 1. String Methods **T(N), S(N)**

```javascript
// Input 1 : / Output
// Output 1 : World Hello

// Constraints
// 1 <= N <= 3 * 10^5

// solution
function reverseSentence(str) {
  let arr = str.split(" ");
  let i = 0, j = arr.length - 1;
  while (i < j) {
    let temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
    i++;
    j--;
  }
  return arr.join(" ");

  // Alternate approach using array
  // return str.split(" ").reverse().join(" ");
}

// Test Case 1 : console.log(reverseSentence("Hello World")); // Expected: World Hello

// Time Complexity : O(N)
// Time Complexity Explanation : str.split(' ') scans N characters in O(N), the two-pointer while loop reverses W word slots (W <= N) in O(W), and arr.join(' ') takes O(N).
// Space Complexity : O(N)
// Space Complexity Explanation : Allocates the array arr of split words holding O(N) total characters plus the returned joined sentence of length N.
```

```python
# Input 1 : / Output
# Output 1 : World Hello

# Constraints
# 1 <= N <= 3 * 10^5

# solution

def reverseSentence(str):
    arr = str.split(" ")
    i = 0
    j = (len(arr) - 1)
    while (i < j):
        temp = arr[i]
        arr[i] = arr[j]
        arr[j] = temp
        i += 1
        j -= 1
    return " ".join(arr)

# Test Case 1 : print(reverseSentence("Hello World")); // Expected: World Hello

# Time Complexity : O(N)
# Time Complexity Explanation : str.split(' ') scans all N characters in O(N), the two-pointer while loop swaps W // 2 word references (W <= N), and ' '.join(arr) takes O(N).
# Space Complexity : O(N)
# Space Complexity Explanation : Stores the list arr of split word substrings totaling O(N) characters plus the newly joined output string of length N.
```

> **Interactive animation:** `adv-t10-q04`

<a id="3-strings-q5"></a>

#### Q5. Count the Occurrences of a Substring

<a id="3-strings-q5-string-methods"></a>

##### 1. String Methods **T(N × M), S(M)**

```javascript
// Input 1 : / Output
// Output 1 : 2

// Constraints
// 1 <= N <= 10^3

// solution
function countOccurrences(A, sub) {
    let count = 0;
    let start = 0;
    let end = sub.length - 1;
    while (end < A.length) {
        // Approach 1: Using substring
        if (A.substring(start, end + 1) === sub) {
            count++;
        }
        start++;
        end++;

        // Approach 2: Using loop
        // let match = true;
        // for (let i = 0; i < sub.length; i++) {
        //     if (A[start + i] !== sub[i]) {
        //         match = false;
        //         break;
        //     }
        // }
        // if (match) {
        //     count++;
        // }
        // start++;
        // end++;
    }

    return count;
}

// str = "bobob", sub = "bob"
// i = 0: str.substring(0, 3) is "bob". "bob" === "bob". count = 1.
// i = 1: str.substring(1, 4) is "obo". "obo" !== "bob".
// i = 2: str.substring(2, 5) is "bob". "bob" === "bob". count = 2.
// i = 3: str.substring(3, 6) is "ob". "ob" !== "bob".
// i = 4: str.substring(4, 7) is "b". "b" !== "bob".
// Loop finishes. Returns 2.

// Test Case 1 : console.log(countOccurrences("bobob", "bob")); // Expected: 2
// Test Case 2 : console.log(countOccurrences("aaaa", "aa")); // Expected: 3

// Time Complexity : O(N * M)
// Time Complexity Explanation : The while loop slides a window of size M = sub.length across A (length N) up to N - M + 1 times, extracting and comparing a length-M substring in O(M) per step.
// Space Complexity : O(M)
// Space Complexity Explanation : A.substring(start, end + 1) creates a temporary string of length M = sub.length on each window check.
```

```python
# Input 1 : / Output
# Output 1 : 2

# Constraints
# 1 <= N <= 10^3

# solution
def count_occurrences(text, sub):
    count = 0
    # compare the part of the text that starts at each position
    for i in range(len(text) - len(sub) + 1):
        if text[i:i + len(sub)] == sub:
            count += 1
    return count

print(count_occurrences("bobob", "bob"))  # 2
print(count_occurrences("aaaa", "aa"))  # 3

# Time Complexity : O(N * M)
# Space Complexity : O(M)
```

> **Interactive animation:** `my-t11-q02`

### Operations and Transformations

<a id="3-strings-op1"></a>

#### Q1. Is the Given Substring a Palindrome?

<a id="3-strings-op1-two-pointers"></a>

##### 1. Two Pointers **T(N), S(1)**

```javascript
// Input 1 : isPalindrome("abccbad", 0, 6)
// Output 1 : false
//
// Input 2 : isPalindrome("abccbad", 1, 4)
// Output 2 : true

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function isPalindrome(str, startIndex, endIndex) {
  while (startIndex < endIndex) {
    if (str[startIndex] !== str[endIndex]) {
      return false;
    }
    startIndex++;
    endIndex--;
  }

  return true;
}

// Test Case 1 : console.log(isPalindrome("abccbad", 0, 6)); // Expected: false
// Test Case 2 : console.log(isPalindrome("abccbad", 1, 4)); // Expected: true

// Time Complexity : O(N)
// Time Complexity Explanation : Two pointers startIndex and endIndex step toward the center at most (endIndex - startIndex + 1) / 2 times, taking O(N) time in the worst case.
// Space Complexity : O(1)
// Space Complexity Explanation : Uses only the two scalar pointer parameters startIndex and endIndex without slicing or copying the string.
```

```python
# Input 1 : isPalindrome("abccbad", 0, 6)
# Output 1 : false
#
# Input 2 : isPalindrome("abccbad", 1, 4)
# Output 2 : true

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

def isPalindrome(str, startIndex, endIndex):
    while (startIndex < endIndex):
        if str[startIndex] != str[endIndex]:
            return False
        startIndex += 1
        endIndex -= 1
    return True

# Test Case 1 : print(isPalindrome("abccbad", 0, 6)); // Expected: false
# Test Case 2 : print(isPalindrome("abccbad", 1, 4)); // Expected: true

# Time Complexity : O(N)
# Time Complexity Explanation : Two pointers startIndex and endIndex converge inward by at most (endIndex - startIndex + 1) // 2 steps, which is O(N) worst-case for string length N.
# Space Complexity : O(1)
# Space Complexity Explanation : Compares characters directly in str using only the two scalar index variables startIndex and endIndex.
```

> **Interactive animation:** `my-t12-q01`

---

<a id="4-linked-lists"></a>

## 4. Linked Lists

### Theory

- **Insert or remove at a known node** `O(1)` <!-- great -->
- **Reach the i-th node** `O(N)` <!-- bad -->
- **Extra space for pointer work** `O(1)` <!-- great -->
- **Key skill** `moving arrows in the right order` <!-- ok -->

A **linked list** is a chain of **nodes**. Each node stores two things: a value (`val`) and a link to the node that follows (`next`). The nodes may lie anywhere in memory. Only the references keep them in order.

1. **The head** is the first node. Usually it is the only thing you are given, and you reach all other nodes from it.
2. **The end** is the node whose `next` is `null` (`None` in Python). An empty list is simply a head that is `null`.
3. **Walking** is the only way to move: start at the head and follow `next`. There are no indexes, so the fifth node costs four steps.
4. **Changing the list means changing arrows.** You never shift values. You redirect one or two `next` references.
5. **The invariant to protect**: every node that you still need must be reachable from some variable. Overwrite the only arrow to a node and the rest of the list is lost.

> **Diagram:** `ll-memory` — An Array Is One Block, a List Is Held Together by Arrows. The array keeps 4, 7, 1, 9 in neighbouring cells. The list keeps them at scattered addresses, and each node stores the address of the next one.

<a id="4-linked-lists-linked-list-or-array"></a>

#### Linked list or array?

1. **Reading the i-th element**: `O(1)` in an array, because its address can be computed. `O(N)` in a list, because you must walk there. This is called random access, and lists do not have it.
2. **Inserting or removing at the front**: `O(N)` in an array, because all elements behind it must shift. `O(1)` in a list: change the head.
3. **Inserting or removing in the middle**: also `O(N)` in an array. In a list it is `O(1)` **once you hold the node before that place**. Finding the place still costs `O(N)`.
4. **Searching for a value**: `O(N)` in both, if the array is not sorted.
5. **Growing**: a list grows by one node at a time and needs no free space next to it. A classic array has a fixed size. Dynamic arrays (JavaScript arrays, Python lists) hide this: when the block is full, they copy everything into a larger one.
6. **Memory**: a list needs extra space for the references, and its nodes are spread out, so walking through it is slower in practice than walking through an array.

So choose a list when you insert and remove often at places you already hold, and an array when you jump to positions.

<a id="4-linked-lists-moving-arrows-insert-and-remove"></a>

#### Moving arrows: insert and remove

Think of every `next` as an arrow, and draw which arrows appear and which disappear.

1. **Insert `node` after `prev`**: first `node.next = prev.next`, then `prev.next = node`.
2. The order matters. With the second line first, the arrow from `prev` to the rest is gone before you saved it. `node.next = prev.next` would then point to `node` itself, and everything behind it is lost.
3. **Remove the node after `prev`**: `prev.next = prev.next.next`. The removed node still exists and still points into the list, but nobody points to it, so a walk never reaches it.
4. For both operations you need the node **before** the place. In a singly linked list you cannot look back, so stop your walk one node early.

> **Diagram:** `ll-insert` — Attach the New Node First, Then Cut the Old Arrow. Insert 5 between 2 and 8. Right order: 5 → 8 is drawn, then 2 → 5. Wrong order: 2 → 5 comes first, and 8 has no arrow left that leads to it.

```javascript
// Insert after a node, then remove after a node
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

function editList() {
    let head = new ListNode(2, new ListNode(8, new ListNode(9)));
    const node = new ListNode(5);
    // attach the new node first: it saves the way to 8
    node.next = head.next;
    head.next = node;

    // remove 8: its predecessor jumps over it
    node.next = node.next.next;

    const values = [];
    let curr = head;
    // follow the arrows until there is no next node
    while (curr) {
        values.push(curr.val);
        curr = curr.next;
    }
    return values;
}

console.log(editList());  // [ 2, 5, 9 ]
```

```python
# Insert after a node, then remove after a node
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def edit_list():
    head = ListNode(2, ListNode(8, ListNode(9)))
    node = ListNode(5)
    # attach the new node first: it saves the way to 8
    node.next = head.next
    head.next = node

    # remove 8: its predecessor jumps over it
    node.next = node.next.next

    values = []
    curr = head
    # follow the arrows until there is no next node
    while curr:
        values.append(curr.val)
        curr = curr.next
    return values

print(edit_list())  # [2, 5, 9]
```

> **Interactive animation:** `code 04-c1`

<a id="4-linked-lists-the-dummy-node"></a>

#### The dummy node

1. Inserting and removing need the node **before** the place. The head has no such node, so it would need special code.
2. Put an artificial node in front: `dummy.next = head`. Now every real node has a predecessor, and one rule covers all cases.
3. At the end return `dummy.next`, not `head`: the old head may have been removed.
4. A doubly linked list often gets two of them, one at each end. Then inserting and removing never have to check for `null` (Q1 of Doubly and Circular Linked Lists, Implementation does this).

> **Diagram:** `ll-dummy` — With a Dummy Node the Head Is a Normal Node. Remove the head 3 from 3 → 6 → 9. Without a dummy nobody points to 3, so you need an extra case. With a dummy, `dummy.next = dummy.next.next` works as for any other node.

> **Analogy** 🗺️
>
> **Picture it — a treasure hunt through a town**
>
> Each hiding place holds a small gift and a note with the address of the next place. You know only the first address. You cannot jump to the fifth gift; you must follow the notes. To add a stop, you write one new note and correct one old one. No gift has to move. But if you throw away a note before copying the address on it, the rest of the hunt is gone for good.
>
> On paper, draw circles for the nodes and arrows between them. Draw each variable (`curr`, `prev`, `dummy`) as a small label with its own arrow to a node. For each line of code, erase exactly one arrow and draw one. If a circle has no arrow and no label pointing to it any more, you have lost it.

<a id="4-linked-lists-object-oriented-concepts"></a>

#### Object-Oriented Concepts

1. **Class**: Blueprint / template defining state (properties) and behavior (methods).
2. **Object**: Instance of a class allocated in heap memory (`O(1)` time and space per fixed-field node instance such as `ListNode`).
3. **Shallow Copy**: Copies top-level fields or object references without duplicating nested objects (`O(1)` time and space for a direct reference assignment, or `O(K)` to copy `K` top-level properties while sharing nested references).
4. **Deep Copy**: Creates a completely independent duplicate of the object and all nested or linked objects (`O(N)` time and `O(N)` output space across `N` copied nodes/elements).

<a id="4-linked-lists-linked-list-node-structure"></a>

#### Linked List Node Structure

```javascript
class ListNode {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}

// Time Complexity : O(1)
// Time Complexity Explanation : Constructing a ListNode runs the constructor with two O(1) property assignments (this.val and this.next).
// Space Complexity : O(1)
// Space Complexity Explanation : Allocates a single ListNode object with two properties (val and next) per instantiation.
```

```python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None

# Time Complexity : O(1)
# Time Complexity Explanation : Instantiating a ListNode executes __init__ with two constant-time attribute assignments (self.val and self.next).
# Space Complexity : O(1)
# Space Complexity Explanation : Each ListNode instance occupies constant memory holding two object attributes (val and next).
```

> **Diagram:** `th-class-object` — Class and Objects — One Plan, Many Nodes.

<a id="4-linked-lists-linked-list-core-operations"></a>

#### Linked List Core Operations

1. **Traversal / Linear Search**: `O(N)` time to visit up to `N` nodes sequentially; `O(1)` auxiliary space iteratively (or `O(N)` call-stack space recursively).
2. **Access `k`-th Node**: `O(k)` time (bounded by `O(N)`) and `O(1)` auxiliary space, since linked lists lack `O(1)` random index access.
3. **Insertion at Head**: `O(1)` time and `O(1)` auxiliary space by rewiring `newNode.next = head`.
4. **Insertion at Tail**: `O(1)` time with a maintained `tail` pointer, or `O(N)` time without one by traversing from `head` (making `N` repeated tail appends `O(N2)`); `O(1)` auxiliary space per insertion.
5. **Deletion of Node**: `O(1)` time if a reference to the preceding node is already available, else `O(N)` time to locate it from `head`; `O(1)` auxiliary space.

> **Diagram:** `dm87-linked-list-ops` — Singly Linked List — Insert & Delete Only Relink Pointers.

> **Diagram:** `th-reverse-list` — Reverse a List — Turn One Link per Step.

<a id="4-linked-lists-mid-calculation-linked-list-sorting-complexities"></a>

#### Mid Calculation & Linked List Sorting Complexities

1. **Slow & Fast Pointer Midpoint (`O(N)` Time, `O(1)` Auxiliary Space)**: Advancing `slow` by 1 step and `fast` by 2 steps locates the midpoint in `⌊N / 2⌋` iterations; stopping at `fast.next != null && fast.next.next != null` selects the end of the first half on even-length lists (essential for balanced Merge Sort splitting and palindrome halving).
2. **In-Place Merge & Top-Down Merge Sort (`O(N log N)` Time, `O(log N)` Space)**: Two-pointer dummy-node merging splices two sorted lists of lengths `N` and `M` in `O(N + M)` time and `O(1)` auxiliary space; recursive linked-list Merge Sort does `O(N)` split + merge work across `⌈log2 N⌉` halving levels in `O(N log N)` time and `O(log N)` recursion call-stack space (no `O(N)` temporary merge array required).
3. **In-Place Reversal, Pair Swapping & All-Center Palindrome Scan**: Iterative pointer reversal, palindrome checking (split + reverse second half + compare), and pairwise node swapping all run in `O(N)` time and `O(1)` auxiliary space; reversing the traversed prefix on-the-fly while expanding around every odd/even center finds the longest palindromic sublist in `O(N2)` time and `O(1)` auxiliary space.

> **Diagram:** `dm89-fast-slow-middle` — Fast & Slow Pointers — When Fast Ends, Slow Is at the Middle.

> **Diagram:** `th-merge-lists` — Merge Two Sorted Lists — Always Take the Smaller Head.

<a id="4-linked-lists-memory-hierarchy-cache-locality"></a>

#### Memory Hierarchy & Cache Locality

- CPU Registers `to` L1/L2/L3 Cache `to` RAM `to` Disk Storage.
- Arrays exhibit high spatial locality (contiguous cache lines), whereas Linked Lists have poor spatial locality due to non-contiguous node pointers.

> **Diagram:** `th-cache-locality` — Memory Hierarchy — Why Arrays Beat Linked Lists in Practice.

<a id="4-linked-lists-cycle-detection-floyd-s-tortoise-and-hare"></a>

#### Cycle Detection (Floyd's Tortoise and Hare)

1. **Floyd's Cycle Detection, Entry Point & Removal (`O(N)` Time, `O(1)` Space)**: Advancing `slow` by 1 step and `fast` by 2 steps detects any cycle in at most `N` iterations without an `O(N)` hash set; resetting one pointer to `head` and stepping both 1 node at a time meets at the exact cycle start in `O(N)` time, and walking the cycle once severs the loop tail in `O(1)` space (matching the `O(N + M)` time, `O(1)` space two-pointer intersection, `O(N)` in-place list reorder, and `O(N)` two-dummy partition patterns).

> **Diagram:** `th-cycle-start` — Floyd — From the Meeting Point, L More Steps Reach the Start.

- **Strength — Cheap changes.** Inserting and removing at a node you hold is `O(1)`, wherever it stands.
- **Strength — Grows one node at a time.** No block of free memory is needed and nothing is copied.
- **Weakness — No random access.** The i-th node costs `i` steps, so binary search does not help.
- **Weakness — Easy to break.** One arrow overwritten too early loses the rest of the list; one wrong arrow creates a cycle and an endless loop.

> **Tip**
>
> Most list problems are built from four small tools: walk with a condition, reverse, find the middle, and the dummy node. Practise each until you can write it without thinking. Then a "hard" problem is only a combination of them.

> **Warning**
>
> Check a reference **before** you follow it. `curr.next.val` fails when `curr.next` is `null`. Before each `.next`, say why the thing in front of the dot cannot be `null`.

### Implementation

<a id="4-linked-lists-q1"></a>

#### Q1. Singly Linked List Implementation

<a id="4-linked-lists-q1-singly-linked-list-class"></a>

##### 1. Singly Linked List Class **T(N), S(N)**

```javascript
// Input 1 : JSON.stringify(list.head)
// Output 1 : { "data": 1, "next": { "data": 2, "next": { "data": 3, "next": null } } }

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Node {
    constructor(data) {
        this.data = data; // store the value carried by this node
        this.next = null; // pointer to the next node in the list
    }
}

class LinkedList {
    constructor() {
        this.head = null; // reference to the first node in the list
    }

    append(data) {
        const newNode = new Node(data); // create a new node with the given value
        if (this.head === null) { // if the list is empty
            this.head = newNode; // set new node as head
            return; // exit because append is complete
        }
        let current = this.head; // start traversal from the head
        while (current.next !== null) { // move until the last node
            current = current.next; // advance to the next node
        }
        current.next = newNode; // link the last node to the new node
    }

    display() {
        let current = this.head; // start from the head node
        const values = []; // collect node values for joined output
        while (current) { // traverse until no more nodes
            values.push(current.data); // record the current node's value
            current = current.next; // advance to the next node
        }
        process.stdout.write(values.join(' -> ')); // print values separated by arrows
    }
}

const list = new LinkedList(); // instantiate an empty linked list
list.append(1); // append first value: list = 1
list.append(2); // append second value: list = 1 -> 2
list.append(3); // append third value: list = 1 -> 2 -> 3
list.display(); // 1 -> 2 -> 3

// Test Case 1 : console.log(JSON.stringify(list.head)); // Expected: { "data": 1, "next": { "data": 2, "next": { "data": 3, "next": null } } }

// Time Complexity : O(N) per append and display (O(N^2) to build N nodes)
// Time Complexity Explanation : append(data) walks from head to tail in O(N) time per insertion (O(N^2) to insert N nodes sequentially), and display() scans all N nodes and runs values.join(' -> ') in O(N) time.
// Space Complexity : O(N)
// Space Complexity Explanation : display() allocates an N-element values array and an O(N) joined output string (while each append() uses O(1) auxiliary space and the list stores N Node instances).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None

    def append(self, data):
        new_node = Node(data)
        if self.head is None:
            self.head = new_node
            return
        current = self.head
        while current.next:  # walk to the last node
            current = current.next
        current.next = new_node

    def display(self):
        current, values = self.head, []
        while current:
            values.append(str(current.data))
            current = current.next
        print(" -> ".join(values))

numbers = LinkedList()
numbers.append(1)
numbers.append(2)
numbers.append(3)
numbers.display()  # 1 -> 2 -> 3

# Time Complexity : O(N) per append and display (O(N^2) to build N nodes)
# Space Complexity : O(N)
```

> **Interactive animation:** `my-t34-q01`

<a id="4-linked-lists-q2"></a>

#### Q2. Print a Linked List

<a id="4-linked-lists-q2-walk-the-list"></a>

##### 1. Walk the List **T(N), S(1)**

```javascript
// Input 1 : A = 1 -> 2 -> 3
// Output 1 : 1 2 3
//
// Input 2 : A = 1 -> 2 -> 3 -> 4
// Output 2 : 1 2 3 4

// Constraints
// 1 <= |A| <= 10^5
// 1 <= A[i] <= 10^9

// solution
class ListNode {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
  }

  append(data) {
    const newNode = new ListNode(data);
    if (!this.head) {
      this.head = newNode;
      return;
    }

    let current = this.head;
    while (current.next) {
      current = current.next;
    }
    current.next = newNode;
  }

  printList() {
    let current = this.head;
    while (current) {
      process.stdout.write(current.data + " ");
      current = current.next;
    }
  }
}
const list = new LinkedList();
list.append(1);
list.append(2);
list.append(3);
list.append(4);
// {data: 1, next: {data: 2, next: {data: 3, next: {data: 4, next: null}}}}
list.printList(); // 1 2 3 4

// Time Complexity : O(N) for printList and single append (O(N^2) to build N nodes)
// Time Complexity Explanation : printList() traverses all N nodes once in O(N) time; each append(data) scans from head to the end of the list in O(N) time due to no tail pointer (O(N^2) total for N appends).
// Space Complexity : O(1) auxiliary for printList (O(N) for N list nodes)
// Space Complexity Explanation : printList() maintains only a single pointer current (O(1) auxiliary space), whereas the LinkedList holds N allocated ListNode objects in O(N) space.
```

```python
# Input 1 : A = 1 -> 2 -> 3
# Output 1 : 1 2 3
#
# Input 2 : A = 1 -> 2 -> 3 -> 4
# Output 2 : 1 2 3 4

# Constraints
# 1 <= |A| <= 10^5
# 1 <= A[i] <= 10^9

# solution
class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None

    def append(self, val):
        new_node = ListNode(val)
        if self.head is None:
            self.head = new_node
            return
        current = self.head
        while current.next:
            current = current.next
        current.next = new_node

    def print_list(self):
        current = self.head
        while current:  # follow the links until there is no next node
            print(current.val, end=" ")
            current = current.next
        print()

numbers = LinkedList()
for value in [1, 2, 3]:
    numbers.append(value)
numbers.print_list()  # 1 2 3

# Time Complexity : O(N) for printList and single append (O(N^2) to build N nodes)
# Space Complexity : O(1) auxiliary for printList (O(N) for N list nodes)
```

> **Interactive animation:** `my-t33-q02`

<a id="4-linked-lists-q3"></a>

#### Q3. Get the K-th Element

<a id="4-linked-lists-q3-walk-k-steps"></a>

##### 1. Walk K Steps **T(K), S(1)**

```javascript
// Input 1 : getKthElement(head, 2)
// Output 1 : 3

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function getKthElement(head, k) {
  let current = head;

  for (let i = 0; i < k; i++) {
    current = current.next;
  }

  return current.data;
}
const head = { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: null } } } } };

// Test Case 1 : console.log(getKthElement(head, 2)); // Expected: 3

// Time Complexity : O(k)
// Time Complexity Explanation : Advances current = current.next in a for loop from i = 0 to k - 1, performing exactly k pointer hops (at most O(N) when k < N).
// Space Complexity : O(1)
// Space Complexity Explanation : getKthElement maintains only scalar pointer current and loop counter i without allocating extra memory.
```

```python
# Input 1 : getKthElement(head, 2)
# Output 1 : 3

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def get_kth_element(head, k):
    current = head
    # k steps lead to the element with index k
    for _ in range(k):
        if current is None:
            return None
        current = current.next
    return current.data if current else None

head = Node(1, Node(2, Node(3, Node(4))))
print(get_kth_element(head, 2))  # 3
print(get_kth_element(head, 9))  # None

# Time Complexity : O(k)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t33-q01`

<a id="4-linked-lists-q4"></a>

#### Q4. Search for a Value

<a id="4-linked-lists-q4-linear-traversal-search"></a>

##### 1. Linear Traversal Search **T(N), S(1)**

```javascript
// Input 1 : isValuePresent(head, 3)
// Output 1 : true
//
// Input 2 : isValuePresent(head, 4)
// Output 2 : false

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function isValuePresent(head, k) {
  let current = head;
  while (current !== null) {
    if (current.data === k) {
      return true; // Value found
    }
    current = current.next; // Move to the next node
  }
  return false; // Value not found
}

const head = { data: 1, next: { data: 5, next: { data: 3, next: null } } };

// Test Case 1 : console.log(isValuePresent(head, 3)); // Expected: true
// Test Case 2 : console.log(isValuePresent(head, 4)); // Expected: false

// Time Complexity : O(N)
// Time Complexity Explanation : Walks the linked list from head via current = current.next, testing current.data === k in O(1) time at each of up to N nodes.
// Space Complexity : O(1)
// Space Complexity Explanation : Maintains only one pointer variable current inside isValuePresent in constant auxiliary memory.
```

```python
# Input 1 : isValuePresent(head, 3)
# Output 1 : true
#
# Input 2 : isValuePresent(head, 4)
# Output 2 : false

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def is_value_present(head, k):
    current = head
    while current:
        if current.data == k:
            return True
        current = current.next
    return False

head = Node(1, Node(2, Node(3)))
print(is_value_present(head, 3))  # True
print(is_value_present(head, 4))  # False

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t34-q02`

<a id="4-linked-lists-q5"></a>

#### Q5. Size of a Linked List

<a id="4-linked-lists-q5-linear-traversal-counter"></a>

##### 1. Linear Traversal Counter **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function getSize(head) {
  let size = 0;
  let current = head;
  while (current !== null) {
    size++; // Increment size for each node
    current = current.next; // Move to the next node
  }
  return size; // Return the size of the list
}

const head = { data: 1, next: { data: 2, next: { data: 3, next: null } } }; // Create a linked list

console.log(getSize(head));  // 3

// Time Complexity : O(N)
// Time Complexity Explanation : Traverses every node once from head until current === null, incrementing size in O(1) time across all N nodes.
// Space Complexity : O(1)
// Space Complexity Explanation : Maintains only scalar counter size and traversal pointer current in O(1) auxiliary space.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def get_size(head):
    size = 0
    current = head
    while current:
        size += 1
        current = current.next
    return size

print(get_size(Node(1, Node(2, Node(3)))))  # 3
print(get_size(None))  # 0

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t34-q04`

<a id="4-linked-lists-q6"></a>

#### Q6. Insert a Node at Position P

<a id="4-linked-lists-q6-walk-to-the-previous-node-then-link"></a>

##### 1. Walk to the Previous Node, Then Link **T(min(P, N)), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function getNodeAtPosition(head, P) {
  let current = head;
  for (let i = 0; i < P && current !== null; i++) {
    current = current.next; // Move to the next node
  }
  return current; // Return the node at position P
}

function insertAtPosition(head, V, P) {
  const newNode = { data: V, next: null };

  if (P === 0) {
    newNode.next = head; // Insert at the head
    return newNode; // Return new head
  }

  const prevNode = getNodeAtPosition(head, P - 1); // Get the node at position P-1
  const nextNode = prevNode.next; // Get the node at position P
  prevNode.next = newNode; // Link the new node to the previous node
  newNode.next = nextNode; // Link the new node to the next node
  return head; // Return the head of the list
}

const head = { data: 1, next: { data: 2, next: { data: 3, next: { data: 5, next: null } } } }; // Create a linked list
const V = 4; // Value to insert
const P = 1; // Position to insert at
const newHead = insertAtPosition(head, V, P); // Insert the new node

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.data); return out; };
console.log(show(newHead));  // [ 1, 4, 2, 3, 5 ]

// Time Complexity : O(min(P, N))
// Time Complexity Explanation : Handles P === 0 in O(1) time; for P > 0, getNodeAtPosition advances current up to min(P - 1, N) steps (O(N) worst case) followed by O(1) link updates.
// Space Complexity : O(1)
// Space Complexity Explanation : Creates one newNode object and uses only scalar references (current, i, prevNode, nextNode) with no extra allocations.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def insert_at_position(head, value, position):
    if position == 0:
        return Node(value, head)  # the new node becomes the head
    prev = head
    for _ in range(position - 1):  # stop at the node before the place
        prev = prev.next
    prev.next = Node(value, prev.next)
    return head

head = Node(1, Node(2, Node(3, Node(5))))
print(to_array(insert_at_position(head, 4, 1)))  # [1, 4, 2, 3, 5]

# Time Complexity : O(min(P, N))
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t30-q01`

<a id="4-linked-lists-q7"></a>

#### Q7. Delete a Node

<a id="4-linked-lists-q7-bypass-the-node"></a>

##### 1. Bypass the Node **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function deleteNode(head, X) {
  if (head === null) return null; // If the list is empty, return null

  if (head.data === X) {
    return head.next; // If the head node is to be deleted, return the next node as the new head
  }

  let current = head;
  while (current.next !== null && current.next.data !== X) {
    current = current.next; // Traverse the list to find the node to delete
  }

  if (current.next !== null) {
    current.next = current.next.next; // Bypass the node to delete it
  }

  return head; // Return the head of the list
}

const head = { data: 1, next: { data: 2, next: { data: 3, next: null } } }; // Create a linked list
const X = 2; // Value to delete
const newHead = deleteNode(head, X); // Delete the node with value X

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.data); return out; };
console.log(show(newHead));  // [ 1, 3 ]

// Time Complexity : O(N)
// Time Complexity Explanation : Handles null head or head deletion in O(1), otherwise traverses up to N - 1 nodes looking for current.next.data === X before bypassing the node in O(1) time.
// Space Complexity : O(1)
// Space Complexity Explanation : Deletes the node in-place using only one scalar pointer variable current.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def delete_node(head, x):
    if head is None:
        return None
    if head.data == x:
        return head.next  # the second node becomes the head
    current = head
    while current.next:
        if current.next.data == x:
            current.next = current.next.next  # jump over the node
            break
        current = current.next
    return head

head = Node(1, Node(2, Node(3)))
print(to_array(delete_node(head, 2)))  # [1, 3]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t30-q02`

### Operations and Transformations

<a id="4-linked-lists-op1"></a>

#### Q1. Linked List Reversal

You get a singly linked list through its head. Reverse it and return the new head.

```text
3 → 8 → 5 → 6 → null     becomes     6 → 5 → 8 → 3 → null
```

**How to think about it**

1. You could read the values into an array and build a new list from the back. That gives the right values, but it is a **copy**: the original nodes are not reversed, and it costs `O(N)` memory.
2. Draw the list before and after. The nodes are the same and stay where they are. Only the **arrows** point the other way. So the task is: flip every `next`.
3. To flip the arrow of a node you need the node **before** it. A singly linked list cannot look back, so carry it with you in a variable `prev`. The first node has nothing before it, so `prev` starts as `null`. This also gives the new last node its correct end.
4. After `curr.next = prev`, the old arrow is gone, and with it the only way forward. So save the next node **before** the flip.
5. When `curr` becomes `null`, all arrows are flipped, and `prev` stands on the old last node, which is the new head.

> **Diagram:** `ll-reverse` — Save, Flip, Advance: One Step of the Reversal. With prev on 3 and curr on 8: save 5 in next, turn the arrow of 8 to 3, then move prev to 8 and curr to 5.

<a id="4-linked-lists-op1-copy-the-values-and-build-a-new-list"></a>

##### 1. Copy the values and build a new list **T(N), S(N)**

Collect the values, then create new nodes. Putting each new node **in front** of the list so far reverses the order by itself.

```javascript
// Approach: Copy the values and build a new list
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

// helper: reads a list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function reverseList(head) {
    const values = [];
    for (let curr = head; curr; curr = curr.next) values.push(curr.val);
    let newHead = null;
    // each value goes in front of the ones before it
    for (const val of values) newHead = new ListNode(val, newHead);
    return newHead;
}

console.log(toArray(reverseList(toList([3, 8, 5, 6]))));  // [ 6, 5, 8, 3 ]

// Time Complexity: O(N) - one walk and one loop over the values
// Space Complexity: O(N) - the array and N new nodes
```

```python
# Approach: Copy the values and build a new list
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

# helper: reads a list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def reverse_list(head):
    values = []
    curr = head
    while curr:
        values.append(curr.val)
        curr = curr.next
    new_head = None
    # each value goes in front of the ones before it
    for val in values:
        new_head = ListNode(val, new_head)
    return new_head

print(to_array(reverse_list(to_list([3, 8, 5, 6]))))  # [6, 5, 8, 3]

# Time Complexity: O(N) - one walk and one loop over the values
# Space Complexity: O(N) - the array and N new nodes
```

<a id="4-linked-lists-op1-flip-the-arrows-in-place"></a>

##### 2. Flip the arrows in place **T(N), S(1)**

Repeat three steps for each node until `curr` is `null`:

1. **Save**: `next = curr.next`.
2. **Flip**: `curr.next = prev`.
3. **Advance**: `prev = curr`, then `curr = next`. `next` itself needs no move, because step 1 sets it again.

The invariant: everything from `prev` backwards is already reversed, and everything from `curr` on is still in the original order. Together they contain all nodes, so nothing is lost.

An empty list never enters the loop and returns `null`. A single node gets `next = null` again and is returned.

```javascript
// Approach: Flip the arrows in place
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

// helper: reads a list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function reverseList(head) {
    let prev = null, curr = head;
    while (curr) {
        // save the way forward before it is overwritten
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    // curr fell off the end, so prev is the old last node
    return prev;
}

console.log(toArray(reverseList(toList([3, 8, 5, 6]))));  // [ 6, 5, 8, 3 ]
console.log(toArray(reverseList(toList([]))));  // []
console.log(toArray(reverseList(toList([1]))));  // [ 1 ]
console.log(toArray(reverseList(toList([1, 2]))));  // [ 2, 1 ]
console.log(toArray(reverseList(toList([7, 7, 2]))));  // [ 2, 7, 7 ]

// Time Complexity: O(N) - constant work at each node
// Space Complexity: O(1) - three references
```

```python
# Approach: Flip the arrows in place
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

# helper: reads a list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def reverse_list(head):
    prev, curr = None, head
    while curr:
        # save the way forward before it is overwritten
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    # curr fell off the end, so prev is the old last node
    return prev

print(to_array(reverse_list(to_list([3, 8, 5, 6]))))  # [6, 5, 8, 3]
print(to_array(reverse_list(to_list([]))))  # []
print(to_array(reverse_list(to_list([1]))))  # [1]
print(to_array(reverse_list(to_list([1, 2]))))  # [2, 1]
print(to_array(reverse_list(to_list([7, 7, 2]))))  # [2, 7, 7]

# Time Complexity: O(N) - constant work at each node
# Space Complexity: O(1) - three references
```

<a id="4-linked-lists-op1-recursion"></a>

##### 3. Recursion **T(N), S(N)**

Interviewers sometimes ask for a recursive version. Build it in three questions:

1. **What is the smallest case?** A list with no node or one node is its own reverse. Return the head.
2. **What does the smaller problem give me?** Call the function on `head.next`. While you write the code, **trust** that this call works: it reverses everything behind `head` and returns the new head of that part. You do not follow the call into its depth.
3. **What is left for this node?** The rest is reversed, but `head` still points to the first node of the old rest. That node is now the **last** node of the reversed part. So `head.next` is exactly the tail that you need:
   1. `head.next.next = head` hangs `head` behind that tail.
   2. `head.next = null` removes the old arrow. Without it, two nodes point to each other, and every later walk is endless.

The new head is the last node of the original list. It is found at the deepest call and handed back unchanged through all calls.

> **Diagram:** `ll-reverse-rec` — Trust the Recursive Call, Then Fix Two Arrows. After the call, 6 → 5 → 8 is reversed and 3 still points to 8. Set the arrow 8 → 3, then cut 3 → 8.

```javascript
// Approach: Recursion
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

// helper: reads a list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function reverseList(head) {
    // no node or one node: already its own reverse
    if (!head || !head.next) return head;
    // trust the call: everything behind head comes back reversed
    const newHead = reverseList(head.next);
    // head.next is now the last node of that part
    head.next.next = head;
    // cut the old arrow, otherwise there is a cycle
    head.next = null;
    return newHead;
}

console.log(toArray(reverseList(toList([3, 8, 5, 6]))));  // [ 6, 5, 8, 3 ]
console.log(toArray(reverseList(toList([]))));  // []
console.log(toArray(reverseList(toList([1]))));  // [ 1 ]
console.log(toArray(reverseList(toList([1, 2]))));  // [ 2, 1 ]

// Time Complexity: O(N) - one call for each node, constant work in each
// Space Complexity: O(N) - N calls wait on the stack at the deepest point
```

```python
# Approach: Recursion
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

# helper: reads a list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def reverse_list(head):
    # no node or one node: already its own reverse
    if not head or not head.next:
        return head
    # trust the call: everything behind head comes back reversed
    new_head = reverse_list(head.next)
    # head.next is now the last node of that part
    head.next.next = head
    # cut the old arrow, otherwise there is a cycle
    head.next = None
    return new_head

print(to_array(reverse_list(to_list([3, 8, 5, 6]))))  # [6, 5, 8, 3]
print(to_array(reverse_list(to_list([]))))  # []
print(to_array(reverse_list(to_list([1]))))  # [1]
print(to_array(reverse_list(to_list([1, 2]))))  # [2, 1]

# Time Complexity: O(N) - one call for each node, constant work in each
# Space Complexity: O(N) - N calls wait on the stack at the deepest point
```

> **Warning**
>
> The recursive version can fail on long lists. Python stops at about 1000 nested calls by default, and JavaScript also has a stack limit. In real code prefer the loop.

> **Interview**
>
> Draw the nodes and arrows before you write code. Mark which arrows change. The drawing shows the order of the changes, and it shows which nodes you must hold in a variable, because they lose the arrow that led to them. It also lets the interviewer follow you and correct you early.

> **Interactive animation:** `code 04-q1`

<a id="4-linked-lists-op2"></a>

#### Q2. Reverse a Part of a Linked List (Reverse List II)

<a id="4-linked-lists-op2-reverse-the-links-in-the-range"></a>

##### 1. Reverse the Links in the Range **T(N), S(1)**

```javascript
// Input 1 : A = 1 -> 2 -> 3 -> 4 -> 5, B = 2, C = 4
// Output 1 : 1 -> 4 -> 3 -> 2 -> 5
//
// Input 2 : A = 1 -> 2 -> 3 -> 4 -> 5, B = 1, C = 5
// Output 2 : 5 -> 4 -> 3 -> 2 -> 1

// Constraints
// 1 <= |A| <= 10^6
// 1 <= B <= C <= |A|

// solution
/**
 * Reverses a sublist within a linked list from position B to C.
 * @param {ListNode} head - The head of the linked list.
 * @param {number} B - The starting position (1-based).
 * @param {number} C - The ending position (1-based).
 */
function reverseBetween(head, B, C) {
  // Edge Case: If list is empty or start/end positions are the same, no changes needed.
  if (!head || B === C) return head;

  // 0) Create a dummy node.
  // This allows us to handle the edge case where the head itself (position 1) needs to be reversed.
  // The dummy points to the current head.
  const dummy = { next: head };

  // Initialize pointers.
  // 'prev' tracks the node immediately before 'current'. Starts at dummy.
  let prev = dummy;
  // 'current' tracks the node being processed. Starts at head.
  let current = head;
  // 'pos' tracks our current index (1-based).
  let pos = 1;

  // 1) Advance pointers to the starting position (B).
  // We stop when 'current' is at index B, and 'prev' is at index B-1.
  while (pos < B && current) {
    prev = current;         // Move prev forward
    current = current.next; // Move current forward
    pos++;                  // Increment position counter
  }
  // At this point:
  // prev points to the node at index (B-1)
  // current points to the node at index B

  // 2) Mark the connection points.
  // 'connection' is the node at (B-1). It will eventually link to the new head of the reversed section.
  const connection = prev;
  // 'tail' is the node at (B). After reversal, this will be the last node of the sublist.
  const tail = current;

  // 3) Reverse the sublist from B to C.
  let nextNode = null; // Temp variable to store the next node
  let count = 0;       // Loop counter

  // Calculate length to reverse: (C - B + 1). Example: 4 - 2 + 1 = 3 nodes.
  while (current && count < C - B + 1) {
    nextNode = current.next;  // Save the link to the next node so we don't lose the list
    current.next = prev;      // REVERSE: Point the current node backwards to 'prev'
    prev = current;           // Move 'prev' forward to the current node
    current = nextNode;       // Move 'current' forward to the next node
    count++;                  // Increment count
  }
  // After loop:
  // 'prev' is at index C (this is now the head of the reversed sublist).
  // 'current' is at index C+1 (the rest of the original list).

  // 4) Re-connect the reversed sublist to the main list.
  // Link the node at (B-1) to the node at C (the new start of the sublist).
  connection.next = prev;

  // Link the node at B (now the end of the sublist) to the node at C+1 (the rest of the list).
  tail.next = current;

  // 5) Return the list.
  // We return dummy.next because if B was 1, the real head has changed.
  return dummy.next;
}

const head = { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: null } } } } }; // Create a linked list
const B = 2; // Start position to reverse
const C = 4; // End position to reverse
const newHead = reverseBetween(head, B, C); // Reverse the section from B to C
// { data: 1, next: { data: 4, next: { data: 3, next: { data: 2, next: { data: 5, next: null } } } } }

const head2 = { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: null } } } } }; // Create another linked list
const B2 = 1; // Start position to reverse
const C2 = 5; // End position to reverse
const newHead2 = reverseBetween(head2, B2, C2); // Reverse the entire list

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.data); return out; };
console.log(show(newHead));  // [ 1, 4, 3, 2, 5 ]

// Time Complexity : O(N)
// Time Complexity Explanation : Walks B - 1 nodes to the sublist start and reverses the next C - B + 1 nodes in a single pass up to index C <= N, running in O(C) = O(N) worst-case time.
// Space Complexity : O(1)
// Space Complexity Explanation : Uses one dummy sentinel object and constant scalar variables (prev, current, pos, connection, tail, nextNode, count) for in-place reversal.
```

```python
# Input 1 : A = 1 -> 2 -> 3 -> 4 -> 5, B = 2, C = 4
# Output 1 : 1 -> 4 -> 3 -> 2 -> 5
#
# Input 2 : A = 1 -> 2 -> 3 -> 4 -> 5, B = 1, C = 5
# Output 2 : 5 -> 4 -> 3 -> 2 -> 1

# Constraints
# 1 <= |A| <= 10^6
# 1 <= B <= C <= |A|

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def reverse_between(head, left, right):
    dummy = Node(0, head)
    before = dummy
    for _ in range(left - 1):  # the node before the range
        before = before.next
    prev, curr = None, before.next
    for _ in range(right - left + 1):
        curr.next, prev, curr = prev, curr, curr.next
    before.next.next = curr  # the old first node now leads to the rest
    before.next = prev
    return dummy.next

head = Node(1, Node(2, Node(3, Node(4, Node(5)))))
print(to_array(reverse_between(head, 2, 4)))  # [1, 4, 3, 2, 5]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t30-q10`

<a id="4-linked-lists-op3"></a>

#### Q3. Reverse in Groups of K

<a id="4-linked-lists-op3-reverse-group-by-group"></a>

##### 1. Reverse Group by Group **T(N), S(1)**

```javascript
// Input 1 : A = 1 -> 2 -> 3 -> 4 -> 5 -> 6, B = 2
// Output 1 : 2 -> 1 -> 4 -> 3 -> 6 -> 5
//
// Input 2 : A = 1 -> 2 -> 3 -> 4 -> 5 -> 6, B = 3
// Output 2 : 3 -> 2 -> 1 -> 6 -> 5 -> 4

// Constraints
// 1 <= |A| <= 10^3

// solution
/**
 * Reverses the linked list in groups of size B.
 * @param {ListNode} head - The head of the linked list.
 * @param {number} B - The size of the group to reverse (k).
 */
function reverseKGroup(head, B) {
  // Edge Case: If list is empty or group size is 1 (no reversal needed), return immediately.
  if (!head || B <= 1) return head;

  // Create a dummy node pointing to the head.
  // This handles the case where the very first group (the head) gets reversed.
  const dummy = { next: head };

  // 'prevGroup' tracks the node immediately BEFORE the group we are currently reversing.
  // Initially, it points to the dummy.
  let prevGroup = dummy;

  while (true) {
    // 1) CHECK: Verify if there are at least B nodes left to reverse.
    // We start counting from 'prevGroup'.
    let kth = prevGroup;
    let count = 0;

    // Move 'kth' forward B times.
    while (count < B && kth) {
      kth = kth.next;
      count++;
    }

    // If 'kth' becomes null, it means we have fewer than B nodes remaining.
    // We leave them as is and exit the loop.
    if (!kth) break;

    // 2) MARK: Identify the boundaries of the group.

    // 'groupStart' is the first node of the current group (before reversal).
    // After reversal, this node will become the TAIL of this group.
    const groupStart = prevGroup.next;

    // 'nextGroup' is the first node of the FOLLOWING group (or null).
    // We need this reference so we don't lose the rest of the list.
    const nextGroup = kth.next;

    // 3) REVERSE: Reverse the nodes within the current group.

    // Optimization: Initialize 'prev' to 'nextGroup' instead of null.
    // Why? This automatically connects the new tail of the reversed group
    // to the start of the next group, saving us a connection step later.
    let prev = nextGroup;
    let curr = groupStart;

    // Standard reversal loop, but stops when we hit the next group.
    while (curr !== nextGroup) {
      const temp = curr.next; // Save the next node
      curr.next = prev;       // Point current node backwards
      prev = curr;            // Move prev forward
      curr = temp;            // Move curr forward
    }

    // 4) STITCH: Connect the reversed group back into the main list.

    // 'kth' was the last node of the original group.
    // After reversal, it is now the FIRST node (new head) of this group.
    // We point 'prevGroup' (the node before this group) to this new head.
    prevGroup.next = kth;

    // 5) ADVANCE: Prepare for the next iteration.
    // 'groupStart' was the first node, now it is the last node (tail).
    // It becomes the 'prevGroup' for the next set of nodes.
    prevGroup = groupStart;
  }

  // Return the new head of the list (which is next to dummy).
  return dummy.next;
}

const head = { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: { data: 6, next: null } } } } } }; // Create a linked list
const B = 2; // Size of the group to reverse
const newHead = reverseKGroup(head, B); // Reverse the linked list in groups of B
// { data: 2, next: { data: 1, next: { data: 4, next: { data: 3, next: { data: 6, next: { data: 5, next: null } } } } } } }

const head2 = { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: { data: 6, next: null } } } } } }; // Create another linked list
const B2 = 3; // Size of the group to reverse
const newHead2 = reverseKGroup(head2, B2); // Reverse the linked list in groups of B

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.data); return out; };
console.log(show(newHead), show(newHead2));  // [ 2, 1, 4, 3, 6, 5 ] [ 3, 2, 1, 6, 5, 4 ]

// Time Complexity : O(N)
// Time Complexity Explanation : Iterates over floor(N / B) full groups, advancing kth B times to locate each group boundary and reversing B nodes via curr, so every node in the N-node list is visited at most twice (<= 2N ops).
// Space Complexity : O(1)
// Space Complexity Explanation : Performs iterative in-place group reversal using one dummy sentinel object and constant scalar pointers (prevGroup, kth, count, groupStart, nextGroup, prev, curr, temp).
```

```python
# Input 1 : A = 1 -> 2 -> 3 -> 4 -> 5 -> 6, B = 2
# Output 1 : 2 -> 1 -> 4 -> 3 -> 6 -> 5
#
# Input 2 : A = 1 -> 2 -> 3 -> 4 -> 5 -> 6, B = 3
# Output 2 : 3 -> 2 -> 1 -> 6 -> 5 -> 4

# Constraints
# 1 <= |A| <= 10^3

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def build(values):
    head = None
    for value in reversed(values):
        head = Node(value, head)
    return head

def reverse_k_group(head, k):
    dummy = Node(0, head)
    prev_group = dummy
    while True:
        kth = prev_group
        for _ in range(k):
            kth = kth.next
            if kth is None:
                return dummy.next  # fewer than k nodes are left
        start, next_group = prev_group.next, kth.next
        prev, curr = next_group, start
        while curr is not next_group:
            curr.next, prev, curr = prev, curr, curr.next
        prev_group.next = kth
        prev_group = start

print(to_array(reverse_k_group(build([1, 2, 3, 4, 5, 6]), 2)))  # [2, 1, 4, 3, 6, 5]
print(to_array(reverse_k_group(build([1, 2, 3, 4, 5, 6]), 3)))  # [3, 2, 1, 6, 5, 4]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t30-q11`

<a id="4-linked-lists-op4"></a>

#### Q4. Swap List Nodes in Pairs

<a id="4-linked-lists-op4-in-place-pairwise-pointer-swapping-dummy-node"></a>

##### 1. In-Place Pairwise Pointer Swapping (Dummy Node) **T(N), S(1)**

```javascript
// Input 1 : A = 1 -> 2 -> 3 -> 4
// Output 1 : 2 -> 1 -> 4 -> 3
//
// Input 2 : A = 7 -> 2 -> 1
// Output 2 : 2 -> 7 -> 1

// Constraints
// 1 <= |A| <= 10^6
// 1 <= Node value <= 10^9

// solution
/**
 * swapPairs(head)
 *
 * Swaps every two adjacent nodes in a singly-linked list in-place,
 * using only O(1) extra space (no value modifications).
 *
 * @param {{ data: any, next: object|null }} head
 *   The head node of the input linked list.
 * @returns {{ data: any, next: object|null }}
 *   The head node of the modified list with each pair swapped.
 *
 * Example:
 *   Input:  1 → 2 → 3 → 4
 *   Output: 2 → 1 → 4 → 3
 */
function swapPairs(head) {
    // Dummy node simplifies handling of the new head
    const dummy = { data: 0, next: head };
    // `prev` always points to the node _before_ the current pair
    let prev = dummy;

    // As long as there are at least two more nodes to swap:
    while (prev.next && prev.next.next) {
        // Identify the two nodes to swap
        const first = prev.next;       // first node in the pair
        const second = first.next;      // second node in the pair

        // --- Perform the swap of `first` and `second` ---
        prev.next = second;       // link previous part to `second`
        first.next = second.next;  // link `first` to the node after the pair
        second.next = first;        // link `second` to `first`, completing the swap

        // Move `prev` forward to `first`, so next iteration handles the next pair
        prev = first;
    }

    // The real new head is `dummy.next`
    return dummy.next;
}

// --- Helper to build & print lists for testing ---
function buildList(arr) {
    let head = null, tail = null;
    for (const x of arr) {
        const node = { data: x, next: null };
        if (!head) head = tail = node;
        else {
            tail.next = node;
            tail = node;
        }
    }
    return head;
}

function toArray(head) {
    const out = [];
    while (head) {
        out.push(head.data);
        head = head.next;
    }
    return out;
}

const list1 = buildList([1, 2, 3, 4]);

const list2 = buildList([7, 2, 1]);

// Test Case 1 : console.log(toArray(swapPairs(list1))); // Expected: [2, 1, 4, 3]
// Test Case 2 : console.log(toArray(swapPairs(list2))); // Expected: [2, 7, 1]

// Time Complexity : O(n)
// Time Complexity Explanation : swapPairs visits each disjoint adjacent pair once in floor(n / 2) while-loop iterations, updating three next pointers in O(1) per pair.
// Space Complexity : O(1)
// Space Complexity Explanation : swapPairs allocates only one dummy node and three local pointers (prev, first, second) to swap pairs in-place (excluding O(n) test helpers buildList/toArray).
```

```python
# Input 1 : A = 1 -> 2 -> 3 -> 4
# Output 1 : 2 -> 1 -> 4 -> 3
#
# Input 2 : A = 7 -> 2 -> 1
# Output 2 : 2 -> 7 -> 1

# Constraints
# 1 <= |A| <= 10^6
# 1 <= Node value <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def build(values):
    head = None
    for value in reversed(values):
        head = Node(value, head)
    return head

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def swap_pairs(head):
    dummy = prev = Node(0, head)
    while prev.next and prev.next.next:
        first, second = prev.next, prev.next.next
        first.next = second.next
        second.next = first
        prev.next = second
        prev = first  # first is now the end of the finished part
    return dummy.next

print(to_array(swap_pairs(build([1, 2, 3, 4]))))  # [2, 1, 4, 3]
print(to_array(swap_pairs(build([7, 2, 1]))))  # [2, 7, 1]

# Time Complexity : O(n)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t43-q05`

<a id="4-linked-lists-op5"></a>

#### Q5. Remove the Kth Last Node From a Linked List

You get a singly linked list with at least one node, and a number `k` of at least 1. Remove the `k`-th node counted **from the end** and return the head. If the list has fewer than `k` nodes, leave it unchanged.

```text
6 → 2 → 9 → 4 → 8,  k = 3     becomes     6 → 2 → 4 → 8
        ^ 3rd from the end

6 → 2 → 9,          k = 3     becomes     2 → 9          the head itself is removed
```

**How to think about it**

1. Split the task: find the place, then remove the node.
2. Removing is easy when you hold the node **before** it: `prev.next = prev.next.next`. So you are really looking for the node before the `k`-th last one.
3. The direct way: walk once to count the `N` nodes. The `k`-th last node is number `N - k + 1` from the front, so its predecessor is number `N - k`. Walk there in a second pass.
4. Can one pass be enough? The difficulty is that during a walk you do not know how far the end is. You only notice the end when you are there: `next` is `null`.
5. Use that moment. If a second pointer follows **exactly `k` nodes behind** the first, then at the moment the first one stands on the last node, the second one stands `k` nodes before the last node. That is the predecessor you need.
6. One case breaks this: the node to remove may be the **head**, and nothing stands before it. A dummy node in front of the head removes the special case.

> **Diagram:** `ll-kth` — Keep a Distance of k, and the End Tells You the Place. With k = 3 leader moves from the dummy to 9. Then both move until leader is on 8. trailer is now on 2, and `2.next` jumps over 9 to 4.

<a id="4-linked-lists-op5-count-then-walk-again"></a>

##### 1. Count, then walk again **T(N), S(1)**

Start at the dummy. Then the predecessor is reached after exactly `N - k` steps, also when the head must go (`N - k = 0`, you stay on the dummy).

```javascript
// Approach: Count, then walk again
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

// helper: reads a list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function removeKthLast(head, k) {
    let length = 0;
    for (let node = head; node; node = node.next) length++;
    if (k > length) return head;

    const dummy = new ListNode(0, head);
    let prev = dummy;
    // N - k steps from the dummy lead to the node before the target
    for (let i = 0; i < length - k; i++) prev = prev.next;
    prev.next = prev.next.next;
    return dummy.next;
}

console.log(toArray(removeKthLast(toList([6, 2, 9, 4, 8]), 3)));  // [ 6, 2, 4, 8 ]
console.log(toArray(removeKthLast(toList([6, 2, 9]), 3)));  // [ 2, 9 ]

// Time Complexity: O(N) - two walks
// Space Complexity: O(1) - a counter, a dummy and a reference
```

```python
# Approach: Count, then walk again
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

# helper: reads a list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def remove_kth_last(head, k):
    length = 0
    node = head
    while node:
        length += 1
        node = node.next
    if k > length:
        return head

    dummy = ListNode(0, head)
    prev = dummy
    # N - k steps from the dummy lead to the node before the target
    for _ in range(length - k):
        prev = prev.next
    prev.next = prev.next.next
    return dummy.next

print(to_array(remove_kth_last(to_list([6, 2, 9, 4, 8]), 3)))  # [6, 2, 4, 8]
print(to_array(remove_kth_last(to_list([6, 2, 9]), 3)))  # [2, 9]

# Time Complexity: O(N) - two walks
# Space Complexity: O(1) - a counter, a dummy and a reference
```

<a id="4-linked-lists-op5-leader-and-trailer-k-nodes-apart"></a>

##### 2. Leader and trailer, k nodes apart **T(N), S(1)**

1. Put `leader` and `trailer` on the dummy.
2. Move `leader` alone for `k` steps. If it falls off the list, there are fewer than `k` nodes: return the head unchanged.
3. Move both together until `leader` stands **on** the last node (`leader.next` is `null`). The distance stays `k`: this is the invariant.
4. `trailer` is on the predecessor. Skip one node.
5. Return `dummy.next`, because the head may have changed.

The tests cover a middle node, the last node (`k = 1`), the head, a list with one node, and `k` larger than the list.

```javascript
// Approach: Leader and trailer, k nodes apart
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

// helper: reads a list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function removeKthLast(head, k) {
    // now the head has a node before it, too
    const dummy = new ListNode(0, head);
    let leader = dummy, trailer = dummy;
    for (let i = 0; i < k; i++) {
        leader = leader.next;
        // fewer than k nodes: nothing to remove
        if (!leader) return head;
    }
    // keep the distance until leader stands on the last node
    while (leader.next) {
        leader = leader.next;
        trailer = trailer.next;
    }
    // jump over the k-th last node
    trailer.next = trailer.next.next;
    return dummy.next;
}

console.log(toArray(removeKthLast(toList([6, 2, 9, 4, 8]), 3)));  // [ 6, 2, 4, 8 ]
console.log(toArray(removeKthLast(toList([6, 2, 9]), 3)));  // [ 2, 9 ]
console.log(toArray(removeKthLast(toList([6, 2, 9]), 1)));  // [ 6, 2 ]
console.log(toArray(removeKthLast(toList([5]), 1)));  // []
console.log(toArray(removeKthLast(toList([6, 2, 9]), 4)));  // [ 6, 2, 9 ]

// Time Complexity: O(N) - each pointer walks over the list at most once
// Space Complexity: O(1) - a dummy and two references
```

```python
# Approach: Leader and trailer, k nodes apart
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

# helper: reads a list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def remove_kth_last(head, k):
    # now the head has a node before it, too
    dummy = ListNode(0, head)
    leader = trailer = dummy
    for _ in range(k):
        leader = leader.next
        # fewer than k nodes: nothing to remove
        if not leader:
            return head
    # keep the distance until leader stands on the last node
    while leader.next:
        leader = leader.next
        trailer = trailer.next
    # jump over the k-th last node
    trailer.next = trailer.next.next
    return dummy.next

print(to_array(remove_kth_last(to_list([6, 2, 9, 4, 8]), 3)))  # [6, 2, 4, 8]
print(to_array(remove_kth_last(to_list([6, 2, 9]), 3)))  # [2, 9]
print(to_array(remove_kth_last(to_list([6, 2, 9]), 1)))  # [6, 2]
print(to_array(remove_kth_last(to_list([5]), 1)))  # []
print(to_array(remove_kth_last(to_list([6, 2, 9]), 4)))  # [6, 2, 9]

# Time Complexity: O(N) - each pointer walks over the list at most once
# Space Complexity: O(1) - a dummy and two references
```

> **Tip**
>
> Be honest about the gain: both versions are `O(N)`, and the two pointers together make about as many steps as two passes. The advantage is that you read the data once. That matters when the nodes arrive as a stream or come from a slow source.

> **Warning**
>
> Off-by-one errors are the main risk here. Check with the smallest case: one node, `k = 1`. `leader` moves from the dummy to this node, the second loop does not run, `trailer` is still the dummy, and `dummy.next` becomes `null`. Correct.

> **Interactive animation:** `code 04-q2`

<a id="4-linked-lists-op6"></a>

#### Q6. Remove Duplicates from Sorted List

<a id="4-linked-lists-op6-skip-equal-neighbours"></a>

##### 1. Skip Equal Neighbours **T(N), S(1)**

```javascript
// Input 1 : A = 1 -> 1 -> 2
// Output 1 : 1 -> 2
//
// Input 2 : A = 1 -> 1 -> 2 -> 3 -> 3
// Output 2 : 1 -> 2 -> 3

// Constraints
// 0 <= |A| <= 10^6

// solution
function removeDuplicates(head) {
  if (head === null) return null; // If the list is empty, return null

  let current = head; // Start with the head of the list
  while (current !== null && current.next !== null) {
    if (current.data === current.next.data) {
      current.next = current.next.next; // Skip the duplicate node
    } else {
      current = current.next; // Move to the next node
    }
  }

  return head; // Return the modified list
}
const head = { data: 1, next: { data: 1, next: { data: 2, next: null } } }; // Create a linked list
const newHead = removeDuplicates(head); // Remove duplicates from the list
// { data: 1, next: { data: 2, next: null } }

const head2 = { data: 1, next: { data: 1, next: { data: 2, next: { data: 3, next: { data: 3, next: null } } } } }; // Create another linked list
const newHead2 = removeDuplicates(head2); // Remove duplicates from the list

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.data); return out; };
console.log(show(newHead), show(newHead2));  // [ 1, 2 ] [ 1, 2, 3 ]

// Time Complexity : O(N)
// Time Complexity Explanation : Single pass over the N-node sorted list where each iteration either skips current.next or advances current, executing N - 1 comparisons in total.
// Space Complexity : O(1)
// Space Complexity Explanation : Unlinks duplicate nodes in-place using only one scalar pointer current.
```

```python
# Input 1 : A = 1 -> 1 -> 2
# Output 1 : 1 -> 2
#
# Input 2 : A = 1 -> 1 -> 2 -> 3 -> 3
# Output 2 : 1 -> 2 -> 3

# Constraints
# 0 <= |A| <= 10^6

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def remove_duplicates(head):
    current = head
    while current and current.next:
        if current.data == current.next.data:
            current.next = current.next.next  # jump over the copy
        else:
            current = current.next
    return head

print(to_array(remove_duplicates(Node(1, Node(1, Node(2))))))  # [1, 2]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `adv-t30-q08`

<a id="4-linked-lists-op7"></a>

#### Q7. Linked List Midpoint

Return the middle node of a singly linked list. If the length is even, two nodes share the middle: return the **second** of them. The list has at least one node, and all values are different.

```text
6 → 1 → 9 → 4 → 3   -> node 9     two nodes on each side
6 → 1 → 9 → 4       -> node 9     1 and 9 are both in the middle, 9 is the second
```

**How to think about it**

1. If you knew the length `n`, the answer would be the node at position `floor(n / 2)`, counted from 0. For 5 nodes that is position 2, and for 4 nodes also position 2, which is the second middle.
2. A list does not tell you its length. You can count the nodes first and walk again, which is correct but takes two passes.
3. In one pass you only learn the length when you stand on the last node, and then the middle is already behind you. So you want a second pointer that **is in the middle at the moment the first one arrives**.
4. A pointer with half the speed does exactly that: distance half, time equal. Move slow by one and fast by two.
5. What remains is when to stop. Test both kinds of length:
   1. **Odd**: fast ends on the last node. Stop when `fast.next` is `null`.
   2. **Even**: fast steps over the end. Stop when `fast` is `null`. Slow is then on the second middle node.
6. Both together give the loop condition `fast && fast.next`, the same as in Q13.

> **Diagram:** `fs-middle` — Two Ways for fast to End, One Middle for slow. Odd: 6, 1, 9, 4, 3, fast stops on 3 because fast.next is null. Even: 6, 1, 9, 4, fast becomes null. Slow stands on 9 in both.

<a id="4-linked-lists-op7-count-then-walk-half-way"></a>

##### 1. Count, then walk half way **T(N), S(1)**

The first pass finds `n`, the second pass takes `floor(n / 2)` steps from the head.

```javascript
// Approach: Count, then walk half way
// helper
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function buildList(values) {
    let head = null;
    for (const v of [...values].reverse()) head = new ListNode(v, head);
    return head;
}

function linkedListMidpoint(head) {
    let n = 0;
    let curr = head;
    while (curr) {
        n++;
        curr = curr.next;
    }
    curr = head;
    // position floor(n / 2) is the second middle when n is even
    for (let i = 0; i < Math.floor(n / 2); i++) curr = curr.next;
    return curr;
}

console.log(linkedListMidpoint(buildList([6, 1, 9, 4, 3])).val);  // 9
console.log(linkedListMidpoint(buildList([6, 1, 9, 4])).val);  // 9

// Time Complexity: O(N) - N steps to count and N / 2 steps to the middle
// Space Complexity: O(1) - a counter and one reference
```

```python
# Approach: Count, then walk half way
# helper
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def build_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def linked_list_midpoint(head):
    n = 0
    curr = head
    while curr:
        n += 1
        curr = curr.next
    curr = head
    # position n // 2 is the second middle when n is even
    for _ in range(n // 2):
        curr = curr.next
    return curr

print(linked_list_midpoint(build_list([6, 1, 9, 4, 3])).val)  # 9
print(linked_list_midpoint(build_list([6, 1, 9, 4])).val)  # 9

# Time Complexity: O(N) - N steps to count and N / 2 steps to the middle
# Space Complexity: O(1) - a counter and one reference
```

<a id="4-linked-lists-op7-fast-and-slow-in-one-pass"></a>

##### 2. Fast and slow in one pass **T(N), S(1)**

When the loop stops, fast has covered the whole list, so slow has covered half of it. Nothing is counted. The tests cover one node, two nodes, and odd and even lengths.

```javascript
// Approach: Fast and slow in one pass
// helper
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function buildList(values) {
    let head = null;
    for (const v of [...values].reverse()) head = new ListNode(v, head);
    return head;
}

function linkedListMidpoint(head) {
    let slow = head, fast = head;
    // odd length: fast.next is null first; even length: fast is null first
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

console.log(linkedListMidpoint(buildList([6, 1, 9, 4, 3])).val);  // 9
console.log(linkedListMidpoint(buildList([6, 1, 9, 4])).val);  // 9
console.log(linkedListMidpoint(buildList([1])).val);  // 1
console.log(linkedListMidpoint(buildList([1, 2])).val);  // 2
console.log(linkedListMidpoint(buildList([1, 2, 3])).val);  // 2
console.log(linkedListMidpoint(buildList([1, 2, 3, 4, 5, 6])).val);  // 4

// Time Complexity: O(N) - one pass, about N / 2 rounds
// Space Complexity: O(1) - two references
```

```python
# Approach: Fast and slow in one pass
# helper
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def build_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def linked_list_midpoint(head):
    slow = fast = head
    # odd length: fast.next is None first; even length: fast is None first
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

print(linked_list_midpoint(build_list([6, 1, 9, 4, 3])).val)  # 9
print(linked_list_midpoint(build_list([6, 1, 9, 4])).val)  # 9
print(linked_list_midpoint(build_list([1])).val)  # 1
print(linked_list_midpoint(build_list([1, 2])).val)  # 2
print(linked_list_midpoint(build_list([1, 2, 3])).val)  # 2
print(linked_list_midpoint(build_list([1, 2, 3, 4, 5, 6])).val)  # 4

# Time Complexity: O(N) - one pass, about N / 2 rounds
# Space Complexity: O(1) - two references
```

<a id="4-linked-lists-op7-follow-up-return-the-first-middle-node"></a>

##### 3. Follow-up: return the first middle node **T(N), S(1)**

What changes if an even list must give the **first** middle node instead?

1. Slow has to stop one round earlier, but only for even lengths.
2. In `6 → 1 → 9 → 4` slow is on 1 (the first middle) while fast is on 9. The next double step would leave the list, because `fast.next.next` is `null`. So look ahead: stop **before** a step that would go past the end.
3. The condition becomes `fast.next && fast.next.next`. Odd lists are not affected: fast ends on the last node, as before.
4. `fast` itself needs no check now, because the list has at least one node and fast never leaves it.

> **Diagram:** `fs-first-middle` — Stop One Round Earlier to Get the First Middle. In 6 → 1 → 9 → 4 with slow on 1 and fast on 9, `fast.next.next` is null. Stop: node 1. One more round: node 9.

This version is the right one when you want to cut a list into two halves, as in merge sort: from the first middle node you can cut the link to the second half.

```javascript
// Approach: Follow-up, return the first middle node
// helper
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function buildList(values) {
    let head = null;
    for (const v of [...values].reverse()) head = new ListNode(v, head);
    return head;
}

function firstMidpoint(head) {
    let slow = head, fast = head;
    // stop before a double step that would leave the list
    while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

console.log(firstMidpoint(buildList([6, 1, 9, 4])).val);  // 1
console.log(firstMidpoint(buildList([6, 1, 9, 4, 3])).val);  // 9
console.log(firstMidpoint(buildList([1])).val);  // 1
console.log(firstMidpoint(buildList([1, 2])).val);  // 1

// Time Complexity: O(N) - one pass, at most N / 2 rounds
// Space Complexity: O(1) - two references
```

```python
# Approach: Follow-up, return the first middle node
# helper
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def build_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def first_midpoint(head):
    slow = fast = head
    # stop before a double step that would leave the list
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    return slow

print(first_midpoint(build_list([6, 1, 9, 4])).val)  # 1
print(first_midpoint(build_list([6, 1, 9, 4, 3])).val)  # 9
print(first_midpoint(build_list([1])).val)  # 1
print(first_midpoint(build_list([1, 2])).val)  # 1

# Time Complexity: O(N) - one pass, at most N / 2 rounds
# Space Complexity: O(1) - two references
```

> **Interview**
>
> **Look for the hole in the question.** You may only be told "return the middle node". Nobody mentions that an even list has two. Notice it yourself, ask which one is wanted, and suggest a choice if the interviewer leaves it to you. Finding such gaps is part of what is being tested.

> **Interactive animation:** `code 05-q2`

<a id="4-linked-lists-op8"></a>

#### Q8. Merge Two Sorted Lists

<a id="4-linked-lists-op8-two-pointer-dummy-node-merge"></a>

##### 1. Two-Pointer Dummy-Node Merge **T(N + M), S(1)**

```javascript
// Input 1 : JSON.stringify(mergeTwoLists(l1, l2))
// Output 1 : { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: { data: 6, next: null } } } } } }

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * mergeTwoLists(l1, l2)
 *
 * Merges two sorted singly-linked lists into one sorted list.
 * Does it in-place (reuses existing nodes) and in a single pass.
 *
 * @param {{ data: any, next: object|null }} l1
 *   The head of the first sorted list (or null).
 * @param {{ data: any, next: object|null }} l2
 *   The head of the second sorted list (or null).
 * @returns {{ data: any, next: object|null }}
 *   The head of the merged sorted list.
 *
 * Time complexity: O(n + m), where n and m are the lengths of l1 and l2.
 * Space complexity: O(1) extra (nodes are reused).
 */
function mergeTwoLists(l1, l2) {
    // 1) If either list is empty, return the other immediately.
    if (!l1) return l2;
    if (!l2) return l1;

    // 2) Create a dummy starter node. `current` will build the new list.
    const dummy = { data: 0, next: null };
    let current = dummy;

    // 3) Use two pointers, i for l1 and j for l2.
    let i = l1;
    let j = l2;

    // 4) While both lists still have nodes:
    //    - Compare current values.
    //    - Append the smaller node to `current.next`.
    //    - Advance that list’s pointer.
    //    - Advance `current`.
    // while (i && j) {
    // OR
    while (i !== null && j !== null) {
        if (i.data < j.data) {
            current.next = i;
            i = i.next;
        } else {
            current.next = j;
            j = j.next;
        }
        current = current.next;
    }

    // 5) At most one of i or j is non-null now.
    //    Append the rest of its nodes in one go.
    if (i) {
        current.next = i;
    } else {
        current.next = j;
    }
    // OR
    // current.next = i || j;

    // 6) Skip the dummy node to return the real head.
    return dummy.next;
}

const l1 = { data: 1, next: { data: 3, next: { data: 4, next: null } } };
const l2 = { data: 2, next: { data: 5, next: { data: 6, next: null } } };

// Test Case 1 : console.log(JSON.stringify(mergeTwoLists(l1, l2))); // Expected: { data: 1, next: { data: 2, next: { data: 3, next: { data: 4, next: { data: 5, next: { data: 6, next: null } } } } } }

// Time Complexity : O(n + m)
// Time Complexity Explanation : Each while-loop iteration advances pointer i (in l1 of length n) or pointer j (in l2 of length m) by one node, performing at most n + m comparisons before linking any leftover suffix in O(1).
// Space Complexity : O(1)
// Space Complexity Explanation : Reuses existing list nodes in-place with only one dummy starter object and pointer variables (current, i, j).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

def to_array(head):
    values = []
    while head:
        values.append(head.data)
        head = head.next
    return values

def merge_two_lists(l1, l2):
    dummy = tail = Node(0)
    while l1 and l2:
        if l1.data <= l2.data:
            tail.next, l1 = l1, l1.next
        else:
            tail.next, l2 = l2, l2.next
        tail = tail.next
    tail.next = l1 or l2  # one list is empty, attach the other
    return dummy.next

l1 = Node(1, Node(3, Node(5)))
l2 = Node(2, Node(4, Node(6)))
print(to_array(merge_two_lists(l1, l2)))  # [1, 2, 3, 4, 5, 6]

# Time Complexity : O(n + m)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t41-q02`

<a id="4-linked-lists-op9"></a>

#### Q9. Sort Linked List

You get the first node (the head) of a singly linked list. Rearrange the list into ascending order and return the new head.

```text
7 -> 2 -> 9 -> 4 -> 1    becomes    1 -> 2 -> 4 -> 7 -> 9
```

**How to think about it**

1. First choose the algorithm, and let the **data structure** decide. In a linked list you cannot jump to an index: reaching node 500 means walking 500 steps.
2. Quicksort on an array depends on such jumps, for the random pivot and for swapping distant elements. Heapsort needs them even more, to reach children at `2i + 1`. Both lose their advantage here.
3. **Merge sort** only ever reads the next element of two sequences. That is exactly what a list offers, and it gives `O(N log N)`.
4. It gets even better: merging two **arrays** needs a second array. Merging two **lists** only changes `next` pointers, so no nodes are copied.
5. The plan is divide and conquer:

```text
sort(head):
    0 or 1 node?               it is sorted already, return it
    second = cut the list in the middle
    a = sort(head)             trust the recursion for both halves
    b = sort(second)
    return merge(a, b)         two sorted lists become one
```

> **Diagram:** `ss-merge-tree` — Split Down to Single Nodes, Then Merge Back Up. 7 2 9 4 1 → 7 2 9 and 4 1 → … → 2 7 9 and 1 4 → 1 2 4 7 9.

<a id="4-linked-lists-op9-copy-the-values-into-an-array"></a>

##### 1. Copy the values into an array **T(N log N), S(N)**

Read all values, sort them with the built-in sort, and write them back. It is quick to write and useful as a first statement. Its weak points are the extra array, and that it moves **values** instead of nodes, which is wrong if a node carries other data or if someone else holds a reference to a node.

```javascript
// Approach: Copy the values into an array
// helper: a list node
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function build(values) {
    let head = null;
    for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
    return head;
}

// helper: the values of a list as text
function show(head) {
    const out = [];
    for (let node = head; node; node = node.next) out.push(node.val);
    return out.join(" -> ") || "empty";
}

function sortLinkedList(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    values.sort((a, b) => a - b);
    // write the sorted values back into the same nodes
    let i = 0;
    for (let node = head; node; node = node.next) {
        node.val = values[i];
        i++;
    }
    return head;
}

console.log(show(sortLinkedList(build([7, 2, 9, 4, 1]))));  // 1 -> 2 -> 4 -> 7 -> 9

// Time Complexity: O(N log N) - two walks and one array sort
// Space Complexity: O(N) - the array of values
```

```python
# Approach: Copy the values into an array
# helper: a list node
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def build(values):
    head = None
    for value in reversed(values):
        head = ListNode(value, head)
    return head

# helper: the values of a list as text
def show(head):
    out = []
    while head:
        out.append(str(head.val))
        head = head.next
    return " -> ".join(out) or "empty"

def sort_linked_list(head):
    values = []
    node = head
    while node:
        values.append(node.val)
        node = node.next
    values.sort()
    # write the sorted values back into the same nodes
    node = head
    i = 0
    while node:
        node.val = values[i]
        i += 1
        node = node.next
    return head

print(show(sort_linked_list(build([7, 2, 9, 4, 1]))))  # 1 -> 2 -> 4 -> 7 -> 9

# Time Complexity: O(N log N) - two walks and one array sort
# Space Complexity: O(N) - the array of values
```

<a id="4-linked-lists-op9-merge-sort-on-the-nodes"></a>

##### 2. Merge sort on the nodes **T(N log N), S(log N)**

**Step one: cut the list in half.**

1. To cut the list you need the node **before** the second half. Use a fast and a slow pointer: fast makes two steps while slow makes one, so slow is in the middle when fast reaches the end.
2. The second half starts at `slow.next`. Remember it, then set `slow.next` to null. Without this cut the first half would still run into the second one, and the recursion would never get smaller.
3. With an even number of nodes there are **two** middle nodes, and slow must stop at the **first**. So stop when `fast.next` or `fast.next.next` is null.
4. Stopping at the second one breaks on two nodes: slow would be the last node, the second half would be empty, and the first half would still have two nodes forever.

> **Diagram:** `ss-split` — slow Must Stop at the First Middle Node. With 7 → 2 → 9 → 4, slow stops at 2 because fast.next.next is null; cutting after 2 gives 7 2 and 9 4.

**Step two: merge two sorted lists.**

1. Two single nodes are easy: the smaller goes first.
2. For longer lists put one pointer at the head of each. The smallest remaining value must be at one of these two heads, because both lists are sorted.
3. Attach the smaller one to the result and advance the pointer of that list. Repeat while both lists have nodes.
4. When one list is used up, attach the **whole rest** of the other in one step. It is sorted, and all its values are at least as large as everything already placed.
5. A **dummy node** in front of the result means that the first node needs no special case. The answer is `dummy.next`.

> **Diagram:** `ss-merge-lists` — Compare Two Heads, Attach the Smaller. Merging 2 → 7 → 9 with 1 → 4: take 1, take 2, take 4, then attach 7 → 9 in one step.

The tests cover a mixed list, an empty list, one node, two nodes, a sorted and a reversed list, duplicates, and negative values. The last one checks stability: the two nodes with value 2 must keep their order.

```javascript
// Approach: Merge sort on the nodes
// helper: a list node
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function build(values) {
    let head = null;
    for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
    return head;
}

// helper: the values of a list as text
function show(head) {
    const out = [];
    for (let node = head; node; node = node.next) out.push(node.val);
    return out.join(" -> ") || "empty";
}

function sortLinkedList(head) {
    // no node or a single node: nothing to sort
    if (!head || !head.next) return head;
    const second = splitList(head);
    const a = sortLinkedList(head);
    const b = sortLinkedList(second);
    return merge(a, b);
}

function splitList(head) {
    let slow = head, fast = head;
    // stop on the first of two middle nodes
    while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    const second = slow.next;
    slow.next = null; // cut, or the halves stay connected
    return second;
}

function merge(a, b) {
    const dummy = new ListNode(0);
    let tail = dummy;
    while (a && b) {
        // on a tie take the node from the first half: this keeps the sort stable
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    // at most one list has nodes left, and they are sorted
    tail.next = a || b;
    return dummy.next;
}

console.log(show(sortLinkedList(build([7, 2, 9, 4, 1]))));  // 1 -> 2 -> 4 -> 7 -> 9
console.log(show(sortLinkedList(null)));  // empty
console.log(show(sortLinkedList(build([1]))));  // 1
console.log(show(sortLinkedList(build([2, 1]))));  // 1 -> 2
console.log(show(sortLinkedList(build([1, 2, 3]))));  // 1 -> 2 -> 3
console.log(show(sortLinkedList(build([4, 3, 2, 1]))));  // 1 -> 2 -> 3 -> 4
console.log(show(sortLinkedList(build([3, -1, 3, 0, -1]))));  // -1 -> -1 -> 0 -> 3 -> 3
const late = new ListNode(2), one = new ListNode(1, late), early = new ListNode(2, one);
console.log(sortLinkedList(early) === one && one.next === early && early.next === late);  // true

// Time Complexity: O(N log N) - about log2(N) levels, and merging one level touches N nodes
// Space Complexity: O(log N) - only the recursion stack, no nodes are copied
```

```python
# Approach: Merge sort on the nodes
# helper: a list node
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def build(values):
    head = None
    for value in reversed(values):
        head = ListNode(value, head)
    return head

# helper: the values of a list as text
def show(head):
    out = []
    while head:
        out.append(str(head.val))
        head = head.next
    return " -> ".join(out) or "empty"

def sort_linked_list(head):
    # no node or a single node: nothing to sort
    if not head or not head.next:
        return head
    second = split_list(head)
    a = sort_linked_list(head)
    b = sort_linked_list(second)
    return merge(a, b)

def split_list(head):
    slow = fast = head
    # stop on the first of two middle nodes
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    second = slow.next
    slow.next = None  # cut, or the halves stay connected
    return second

def merge(a, b):
    dummy = ListNode(0)
    tail = dummy
    while a and b:
        # on a tie take the node from the first half: this keeps the sort stable
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    # at most one list has nodes left, and they are sorted
    tail.next = a or b
    return dummy.next

print(show(sort_linked_list(build([7, 2, 9, 4, 1]))))  # 1 -> 2 -> 4 -> 7 -> 9
print(show(sort_linked_list(None)))  # empty
print(show(sort_linked_list(build([1]))))  # 1
print(show(sort_linked_list(build([2, 1]))))  # 1 -> 2
print(show(sort_linked_list(build([1, 2, 3]))))  # 1 -> 2 -> 3
print(show(sort_linked_list(build([4, 3, 2, 1]))))  # 1 -> 2 -> 3 -> 4
print(show(sort_linked_list(build([3, -1, 3, 0, -1]))))  # -1 -> -1 -> 0 -> 3 -> 3
late = ListNode(2)
one = ListNode(1, late)
early = ListNode(2, one)
print(sort_linked_list(early) is one and one.next is early and early.next is late)  # True

# Time Complexity: O(N log N) - about log2(N) levels, and merging one level touches N nodes
# Space Complexity: O(log N) - only the recursion stack, no nodes are copied
```

**Where the cost comes from**

1. Each split halves the length, so single nodes are reached after about `log2(N)` levels.
2. All merges on one level together attach each of the `N` nodes once: `O(N)` per level.
3. Levels times work per level: `O(N log N)`. This holds for every input, because the split never depends on the values.
4. Only one path of the recursion is open at a time, so the stack is about `log2(N)` deep.

> **Key idea**
>
> Merge sort is **stable**, but only if a tie goes to the **first** half. With `a.val < b.val` in the code above, equal nodes would swap places. Imagine tasks with a priority and a creation time: after a stable sort by priority, tasks of equal priority still appear in the order they were created. Databases depend on this when they sort the same rows by one column after another and the result must stay consistent.

> **Interview**
>
> If you are asked for `O(1)` space, describe **bottom-up** merge sort: merge neighbouring runs of length 1, then 2, then 4, with loops instead of recursion. The time stays `O(N log N)` and the stack disappears.

> **Interactive animation:** `code 18-q1`

<a id="4-linked-lists-op10"></a>

#### Q10. Reorder a List

<a id="4-linked-lists-op10-split-reverse-weave"></a>

##### 1. Split, Reverse, Weave **T(N), S(1)**

```javascript
// Input 1 : A = [1, 2, 3, 4, 5]
// Output 1 : [1, 5, 2, 4, 3]
//
// Input 2 : A = [1, 2, 3, 4]
// Output 2 : [1, 4, 2, 3]

// Constraints
// 1 <= |A| <= 10^6

// solution
/*
 * ALGORITHM EXPLANATION:
 * The problem requires reordering a singly linked list in-place from the pattern
 * L0 -> L1 -> ... -> Ln-1 -> Ln to L0 -> Ln -> L1 -> Ln-1 -> ...
 *
 * This is achieved through a three-step process:
 *
 * 1. Find the Middle Node:
 * We use the "Slow and Fast Pointer" technique. The slow pointer moves one step at a time,
 * while the fast pointer moves two steps. When the fast pointer reaches the end, the slow
 * pointer will be at the middle of the list. This allows us to split the list into two halves.
 *
 * 2. Reverse the Second Half:
 * Once the middle is identified, we take the second half of the list (starting from slow.next)
 * and reverse it completely. For example, if the second half is 3 -> 4 -> 5, it becomes 5 -> 4 -> 3.
 * We also make sure to terminate the first half by setting slow.next to null.
 *
 * 3. Merge the Two Halves:
 * We now have two lists: the first half (in original order) and the second half (reversed).
 * We iterate through both lists simultaneously, picking one node from the first half and then
 * one node from the second half, effectively "zipping" them together to form the final reordered list.
 */

/**
 * Definition for singly-linked list.
 */
class ListNode {
    /**
     * @param {number} val
     */
    constructor(val) {
        this.val = val; // Assign value to the node
        this.next = null; // Initialize next pointer to null
    }
}

/**
 * Reorders the list in-place to: A0→An→A1→An-1→… and returns head.
 *
 * @param {ListNode|null} head
 * @return {ListNode|null}
 */
function reorderList(head) {
    // 0 or 1 node ⇒ nothing to do
    // If list is empty or has only one node, no reordering is needed.
    if (!head || !head.next) return head;

    // 1) Find middle using fast/slow
    // Initialize two pointers, slow and fast, both starting at the head.
    let slow = head, fast = head;

    // Iterate while fast pointer has a valid next node and a node after that.
    // This ensures fast moves 2 steps and slow moves 1 step.
    while (fast.next && fast.next.next) {
        slow = slow.next;       // Move slow pointer one step
        fast = fast.next.next;  // Move fast pointer two steps
    }
    // At this point, 'slow' is pointing to the middle node (or end of the first half).

    // 2) Reverse second half
    // Initialize 'prev' to null (new tail of reversed list) and 'curr' to the start of the second half.
    let prev = null, curr = slow.next;

    while (curr) {
        const nextTmp = curr.next; // Store the next node temporarily to avoid losing the reference
        curr.next = prev;          // Reverse the link: point current node to previous node
        prev = curr;               // Move 'prev' forward to current node
        curr = nextTmp;            // Move 'curr' forward to the next node stored earlier
    }

    // detach first half
    // The 'slow' node is the end of the first half; set its next to null to break the cycle.
    slow.next = null;

    // 3) Merge the two halves
    // 'first' points to the head of the original list.
    // 'second' points to 'prev', which is now the head of the reversed second half.
    let first = head, second = prev;

    // Loop until we run out of nodes in the second half.
    // (The second half is always equal to or shorter than the first half).
    while (second) {
        const t1 = first.next;  // Save next node of first half
        const t2 = second.next; // Save next node of second half

        first.next = second;    // Link node from first half to node from second half
        second.next = t1;       // Link node from second half to the next node of first half

        first = t1;             // Move 'first' pointer forward for next iteration
        second = t2;            // Move 'second' pointer forward for next iteration
    }

    return head; // Return the head of the reordered list
}

// helper to build a linked list from an array
function build(arr) {
    // Create a dummy node to simplify list construction
    let d = new ListNode(0), t = d;
    for (let v of arr) {
        t.next = new ListNode(v); // Create new node and link it
        t = t.next;               // Move temp pointer forward
    }
    return d.next; // Return actual head (skipping dummy)
}

// Helper to convert linked list to array for easy output
function toArr(h) {
    const out = [];
    // Traverse the list and push values to array
    while (h) { out.push(h.val); h = h.next; }
    return out;
}

// Test Case 1 : console.log(toArr(reorderList(build([1, 2, 3, 4, 5])))); // Expected: [1,5,2,4,3]
// Test Case 2 : console.log(toArr(reorderList(build([1, 2, 3, 4])))); // Expected: [1,4,2,3]

// Time Complexity : O(N)
// Time Complexity Explanation : reorderList executes three O(N) passes—finding the middle via fast/slow pointers, reversing the second half in-place, and zipping first and second halves node-by-node.
// Space Complexity : O(1)
// Space Complexity Explanation : Performs all list splitting, reversal, and merging in-place with a constant number of pointer variables (slow, fast, prev, curr, nextTmp, first, second, t1, t2).
```

```python
# Input 1 : A = [1, 2, 3, 4, 5]
# Output 1 : [1, 5, 2, 4, 3]
#
# Input 2 : A = [1, 2, 3, 4]
# Output 2 : [1, 4, 2, 3]

# Constraints
# 1 <= |A| <= 10^6

# solution

class ListNode:
    def __init__(self, val):
        self.val = val
        self.next = None

def reorderList(head):
    if (not head or not head.next):
                return head
    slow = head
    fast = head
    while (fast.next and fast.next.next):
        slow = slow.next
        fast = fast.next.next
    prev = None
    curr = slow.next
    while curr:
        nextTmp = curr.next
        curr.next = prev
        prev = curr
        curr = nextTmp
    slow.next = None
    first = head
    second = prev
    while second:
        t1 = first.next
        t2 = second.next
        first.next = second
        second.next = t1
        first = t1
        second = t2
    return head

def build(arr):
    d = ListNode(0)
    t = d
    for v in arr:
        t.next = ListNode(v)
        t = t.next
    return d.next

def toArr(h):
    out = []
    while h:
        out.append(h.val)
        h = h.next
    return out

# Test Case 1 : print(toArr(reorderList(build([1, 2, 3, 4, 5])))); // Expected: [1,5,2,4,3]
# Test Case 2 : print(toArr(reorderList(build([1, 2, 3, 4])))); // Expected: [1,4,2,3]

# Time Complexity : O(N)
# Time Complexity Explanation : reorderList finds the midpoint with slow/fast pointers in O(N / 2) steps, reverses the second half in-place in O(N / 2) steps, and interleaves both halves in O(N / 2) steps.
# Space Complexity : O(1)
# Space Complexity Explanation : reorderList rewires next pointers in-place using only fixed pointer variables (slow, fast, prev, curr, nextTmp, first, second, t1, t2).
```

> **Interactive animation:** `adv-t44-q04`

<a id="4-linked-lists-op11"></a>

#### Q11. Partition a List

<a id="4-linked-lists-op11-two-lists-then-join"></a>

##### 1. Two Lists, Then Join **T(N), S(1)**

```javascript
// Input 1 : A = [1, 4, 3, 2, 5, 2], B = 3
// Output 1 : [1, 2, 2, 4, 3, 5]
//
// Input 2 : A = [1, 2, 3, 1, 3], B = 2
// Output 2 : [1, 1, 2, 3, 3]

// Constraints
// 1 <= |A| <= 10^6
// 1 <= A[i], B <= 10^6

// solution
/*
 * ALGORITHM:
 * 1. Create two dummy nodes: 'lessDummy' for nodes < B, and 'greaterDummy' for nodes >= B.
 * 2. Initialize two pointers (tails) pointing to these dummy nodes.
 * 3. Traverse the original list node by node.
 * 4. For every node, disconnect it from the original list to avoid cycles.
 * 5. Compare the node's value with B:
 * - If node.data < B, append to the 'less' list and move the lessTail.
 * - Else, append to the 'greater' list and move the greaterTail.
 * 6. After traversing, connect the end of the 'less' list to the start of the 'greater' list.
 * 7. Return the start of the 'less' list (skipping the dummy node).
 */

class Node {
    constructor(data) {
        this.data = data; // Assign data to the node
        this.next = null; // Initialize next pointer to null
    }
}

/**
 * Partitions a singly linked list such that all nodes with data < B
 * come before nodes with data >= B. Preserves original order.
 *
 * @param {Node} head - Head of the original list
 * @param {number} B - Partition value
 * @returns {Node} - Head of the modified list
 */
function partitionList(head, B) {
    // Create dummy heads for the two separate lists we will build
    const lessDummy = new Node(0);     // dummy node for < B list
    const greaterDummy = new Node(0);  // dummy node for >= B list

    // Initialize pointers to track the tail of the new lists
    // Initially, they point to the dummy nodes
    let lessTail = lessDummy;
    let greaterTail = greaterDummy;

    // Pointer to traverse the original list
    let current = head;

    // Iterate through the entire linked list
    while (current) {
        const nextNode = current.next;  // store reference to the next node before breaking the link
        current.next = null;            // disconnect current node from the rest to prevent cycles

        // Check if current node's value is less than the partition value B
        if (current.data < B) {
            lessTail.next = current;      // Append to the 'less' list
            lessTail = current;           // Move the 'less' tail pointer forward
        } else {
            // If value is >= B
            greaterTail.next = current;   // Append to the 'greater' list
            greaterTail = current;        // Move the 'greater' tail pointer forward
        }

        // Move to the next node in the original list
        current = nextNode;
    }

    // Stitch the two lists together:
    // Connect the tail of the 'less' list to the first real node of the 'greater' list.
    // We access greaterDummy.next because greaterDummy is just a placeholder.
    lessTail.next = greaterDummy.next;

    // Return the head of the new list.
    // The actual list starts at lessDummy.next.
    return lessDummy.next;
}

/** Builds a linked list from an array */
function buildList(arr) {
    const dummy = new Node(0);
    let tail = dummy;
    for (let val of arr) {
        tail.next = new Node(val);
        tail = tail.next;
    }
    return dummy.next;
}

/** Converts a linked list to an array */
function toArray(head) {
    const res = [];
    while (head) {
        res.push(head.data);
        head = head.next;
    }
    return res;
}

// Test 1
// Input: 1 -> 4 -> 3 -> 2 -> 5 -> 2, Partition: 3
let head1 = buildList([1, 4, 3, 2, 5, 2]);
let result1 = partitionList(head1, 3);

// Test 2
// Input: 1 -> 2 -> 3 -> 1 -> 3, Partition: 2
let head2 = buildList([1, 2, 3, 1, 3]);
let result2 = partitionList(head2, 2);

// Test Case 1 : console.log(toArray(result1)); // Expected: [1, 2, 2, 4, 3, 5]
// Test Case 2 : console.log(toArray(result2)); // Expected: [1, 1, 2, 3, 3]

// Time Complexity : O(N)
// Time Complexity Explanation : partitionList visits each of the N nodes exactly once, performing O(1) pointer updates per node to append to the < B or >= B chain and O(1) concatenation at the end.
// Space Complexity : O(1)
// Space Complexity Explanation : Reuses existing list nodes in-place with only two dummy sentinel nodes (lessDummy, greaterDummy) and constant pointer variables (lessTail, greaterTail, current, nextNode).
```

```python
# Input 1 : A = [1, 4, 3, 2, 5, 2], B = 3
# Output 1 : [1, 2, 2, 4, 3, 5]
#
# Input 2 : A = [1, 2, 3, 1, 3], B = 2
# Output 2 : [1, 1, 2, 3, 3]

# Constraints
# 1 <= |A| <= 10^6
# 1 <= A[i], B <= 10^6

# solution

class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def partitionList(head, B):
    lessDummy = Node(0)
    greaterDummy = Node(0)
    lessTail = lessDummy
    greaterTail = greaterDummy
    current = head
    while current:
        nextNode = current.next
        current.next = None
        if (current.data < B):
            lessTail.next = current
            lessTail = current
        else:
            greaterTail.next = current
            greaterTail = current
        current = nextNode
    lessTail.next = greaterDummy.next
    return lessDummy.next

def buildList(arr):
    dummy = Node(0)
    tail = dummy
    for val in arr:
        tail.next = Node(val)
        tail = tail.next
    return dummy.next

def toArray(head):
    res = []
    while head:
        res.append(head.data)
        head = head.next
    return res

head1 = buildList([1, 4, 3, 2, 5, 2])

result1 = partitionList(head1, 3)

head2 = buildList([1, 2, 3, 1, 3])

result2 = partitionList(head2, 2)

# Test Case 1 : print(toArray(result1)); // Expected: [1, 2, 2, 4, 3, 5]
# Test Case 2 : print(toArray(result2)); // Expected: [1, 1, 2, 3, 3]

# Time Complexity : O(N)
# Time Complexity Explanation : partitionList traverses the N-node list once in while current, detaching and appending each node to either lessTail or greaterTail in O(1) before stitching the two lists in O(1).
# Space Complexity : O(1)
# Space Complexity Explanation : partitionList allocates only two sentinel nodes (lessDummy, greaterDummy) and four pointers (lessTail, greaterTail, current, nextNode), relinking existing nodes in-place.
```

> **Interactive animation:** `adv-t44-q05`

<a id="4-linked-lists-op12"></a>

#### Q12. Palindromic Linked List

You get a singly linked list. Return whether its values read the same from front to back and from back to front.

```text
4 → 9 → 2 → 9 → 4     -> true
5 → 8 → 5 → 8         -> false
```

**How to think about it**

1. In an array you would let two pointers walk inward from both ends. A singly linked list has no way back, so the right pointer cannot move left. That is the whole problem.
2. Copying the values into an array solves it with `O(N)` extra space. So does making a reversed copy of the list and comparing the two.
3. Can you **reverse the list itself**, without a copy? If you reverse all of it, the original order is gone and there is nothing left to compare with.
4. But you do not need the whole list twice. A palindrome only says that the **first half** equals the **reversed second half**. So reverse only the second half. The first half stays as it is, and now you can walk through both halves at the same time.
5. With an odd length the middle node may belong to both halves. It is compared with itself, which does no harm.
6. Two known tools do the work: find the middle node, and reverse from there (Q1).

> **Diagram:** `ll-palindrome` — Reverse the Second Half, Then Walk Inward From Both Ends. In 4 → 9 → 2 → 9 → 4 the middle is 2. After the reversal, ptr1 starts on the first 4 and ptr2 on the last 4. The pairs 4 = 4, 9 = 9 and 2 = 2 are equal.

<a id="4-linked-lists-op12-copy-the-values-into-an-array"></a>

##### 1. Copy the values into an array **T(N), S(N)**

Then use inward traversal with two indexes.

```javascript
// Approach: Copy the values into an array
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

function isPalindromeList(head) {
    const values = [];
    for (let curr = head; curr; curr = curr.next) values.push(curr.val);
    let left = 0, right = values.length - 1;
    while (left < right) {
        if (values[left] !== values[right]) return false;
        left++;
        right--;
    }
    return true;
}

console.log(isPalindromeList(toList([4, 9, 2, 9, 4])));  // true
console.log(isPalindromeList(toList([5, 8, 5, 8])));  // false

// Time Complexity: O(N) - one walk and N / 2 comparisons
// Space Complexity: O(N) - the array of values
```

```python
# Approach: Copy the values into an array
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

def is_palindrome_list(head):
    values = []
    curr = head
    while curr:
        values.append(curr.val)
        curr = curr.next
    left, right = 0, len(values) - 1
    while left < right:
        if values[left] != values[right]:
            return False
        left += 1
        right -= 1
    return True

print(is_palindrome_list(to_list([4, 9, 2, 9, 4])))  # True
print(is_palindrome_list(to_list([5, 8, 5, 8])))  # False

# Time Complexity: O(N) - one walk and N / 2 comparisons
# Space Complexity: O(N) - the array of values
```

<a id="4-linked-lists-op12-reverse-the-second-half"></a>

##### 2. Reverse the second half **T(N), S(1)**

1. **Find the middle.** `slow` moves one node at a time, `fast` moves two. When `fast` reaches the end, `slow` has gone half as far and stands on the middle. With an even length it stands on the **second** of the two middle nodes. Q7, Linked List Midpoint, explains this in detail.
2. **Reverse from the middle.** The old last node is now the head of that half.
3. **Compare** node by node until the second half is finished. A single different pair means `false`.

The loop runs on `ptr2`, not on `ptr1`. The node before the middle still points to the middle node, so the first half can be followed for at least as many steps as the second one, for odd and for even lengths.

The tests cover an odd and an even length, a wrong pair, an empty list, a single node, and two nodes.

```javascript
// Approach: Reverse the second half
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

function isPalindromeList(head) {
    const mid = findMiddle(head);
    let ptr1 = head, ptr2 = reverseList(mid);
    // the second half is never longer than the first
    while (ptr2) {
        if (ptr1.val !== ptr2.val) return false;
        ptr1 = ptr1.next;
        ptr2 = ptr2.next;
    }
    return true;
}

function findMiddle(head) {
    let slow = head, fast = head;
    // fast goes twice as far, so slow stops in the middle
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

function reverseList(head) {
    let prev = null, curr = head;
    while (curr) {
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

console.log(isPalindromeList(toList([4, 9, 2, 9, 4])));  // true
console.log(isPalindromeList(toList([5, 8, 5, 8])));  // false
console.log(isPalindromeList(toList([5, 8, 8, 5])));  // true
console.log(isPalindromeList(toList([])));  // true
console.log(isPalindromeList(toList([1])));  // true
console.log(isPalindromeList(toList([2, 2])));  // true
console.log(isPalindromeList(toList([1, 2])));  // false

// Time Complexity: O(N) - find the middle, reverse half, compare half
// Space Complexity: O(1) - a few references, the arrows are changed in place
```

```python
# Approach: Reverse the second half
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

def is_palindrome_list(head):
    mid = find_middle(head)
    ptr1, ptr2 = head, reverse_list(mid)
    # the second half is never longer than the first
    while ptr2:
        if ptr1.val != ptr2.val:
            return False
        ptr1 = ptr1.next
        ptr2 = ptr2.next
    return True

def find_middle(head):
    slow = fast = head
    # fast goes twice as far, so slow stops in the middle
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

print(is_palindrome_list(to_list([4, 9, 2, 9, 4])))  # True
print(is_palindrome_list(to_list([5, 8, 5, 8])))  # False
print(is_palindrome_list(to_list([5, 8, 8, 5])))  # True
print(is_palindrome_list(to_list([])))  # True
print(is_palindrome_list(to_list([1])))  # True
print(is_palindrome_list(to_list([2, 2])))  # True
print(is_palindrome_list(to_list([1, 2])))  # False

# Time Complexity: O(N) - find the middle, reverse half, compare half
# Space Complexity: O(1) - a few references, the arrows are changed in place
```

<a id="4-linked-lists-op12-the-same-and-repair-the-list"></a>

##### 3. The same, and repair the list **T(N), S(1)**

After approach 2 the caller's list is broken: from its head you only reach the middle. Reverse the second half **once more** before you return, and the list is as it was. The node before the middle was never changed, so the halves fit together again. Do not return early from the comparison, or the repair is skipped.

```javascript
// Approach: The same, and repair the list
// helper: a node of a singly linked list
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: builds a list from an array
function toList(values) {
    let head = null;
    for (const val of [...values].reverse()) head = new ListNode(val, head);
    return head;
}

// helper: reads a list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function isPalindromeList(head) {
    const second = reverseList(findMiddle(head));
    let ptr1 = head, ptr2 = second, same = true;
    while (ptr2 && same) {
        same = ptr1.val === ptr2.val;
        ptr1 = ptr1.next;
        ptr2 = ptr2.next;
    }
    // turn the second half back before returning
    reverseList(second);
    return same;
}

function findMiddle(head) {
    let slow = head, fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

function reverseList(head) {
    let prev = null, curr = head;
    while (curr) {
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

console.log(isPalindromeList(toList([4, 9, 2, 9, 4])));  // true
const list = toList([5, 8, 5, 8]);
console.log(isPalindromeList(list));  // false
console.log(toArray(list));  // [ 5, 8, 5, 8 ]
console.log(isPalindromeList(toList([])));  // true

// Time Complexity: O(N) - one more walk over half of the list
// Space Complexity: O(1) - a few references
```

```python
# Approach: The same, and repair the list
# helper: a node of a singly linked list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: builds a list from an array
def to_list(values):
    head = None
    for val in reversed(values):
        head = ListNode(val, head)
    return head

# helper: reads a list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def is_palindrome_list(head):
    second = reverse_list(find_middle(head))
    ptr1, ptr2, same = head, second, True
    while ptr2 and same:
        same = ptr1.val == ptr2.val
        ptr1 = ptr1.next
        ptr2 = ptr2.next
    # turn the second half back before returning
    reverse_list(second)
    return same

def find_middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

print(is_palindrome_list(to_list([4, 9, 2, 9, 4])))  # True
chain = to_list([5, 8, 5, 8])
print(is_palindrome_list(chain))  # False
print(to_array(chain))  # [5, 8, 5, 8]
print(is_palindrome_list(to_list([])))  # True

# Time Complexity: O(N) - one more walk over half of the list
# Space Complexity: O(1) - a few references
```

> **Interview**
>
> Ask before you change the input: "May I modify the list?". The question looks harmless, because the function only returns true or false. But the list may be shared, or another thread may read it at the same moment and see a broken list. Even the version that repairs the list has this problem while it runs. If changes are not allowed, use approach 1 and say why you pay for the memory.

> **Interactive animation:** `code 04-q5`

<a id="4-linked-lists-op13"></a>

#### Q13. Linked List Loop

You get the head of a singly linked list. Return whether the list contains a cycle, which means that the `next` of some node leads back to a node that came earlier, so that you can go around forever.

```text
5 → 3 → 8 → 6 → 9
        ↑_______|        -> true     9 points back to 8

5 → 3 → 8 → null         -> false    the list ends
```

**How to think about it**

1. A list without a cycle ends in `null`. A list with one never ends, so "walk until null" would run forever. You need another sign that you are going around.
2. The direct sign is "I have been on this node before". Store each node in a hash set and check it. That works in one pass, but the set holds all `N` nodes.
3. To save the memory, picture a round running track with two runners who start together. At equal speed they stay side by side, and that tells you nothing.
4. Now let one run twice as fast. On a round track it must catch up with the other from behind. On a straight road it just runs away and reaches the end.
5. How do you notice the overtaking? A list has no positions, so you cannot see that one pointer is now "in front of" the other. The event you **can** check is that both stand on the **same node**.
6. Does that always happen, or could fast hop over slow forever? Inside the cycle the gap shrinks by 1 per round, as shown in Theory, so it must become 0.
7. Try the possible shapes:
   1. **The whole list is a cycle.** Both are inside it from the start and meet after one full turn of slow.
   2. **The cycle begins later.** Fast enters first and circles while slow is still on its way. That does no harm: the chase starts when slow enters.
   3. **No cycle.** Fast reaches the end, and the answer is `false`.

```text
round   slow   fast          list 5 → 3 → 8 → 6 → 9 → back to 8
0       5      5
1       3      8             fast is in the cycle, slow is not
2       8      9             slow enters
3       6      6             same node: cycle found
```

> **Diagram:** `fs-loop` — Fast Enters First, Then Catches Slow From Behind. In 5 → 3 → 8 → 6 → 9 → 8, slow visits 5, 3, 8, 6 and fast visits 5, 8, 9, 6. They meet on 6 in round 3.

<a id="4-linked-lists-op13-remember-every-node-in-a-set"></a>

##### 1. Remember every node in a set **T(N), S(N)**

Walk through the list. If the current node is already in the set, you came back to it. The set stores the node objects themselves, not their values, because values may repeat.

```javascript
// Approach: Remember every node in a set
// helper
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: links the values; the last node points to position loopTo (-1: no cycle)
function buildList(values, loopTo = -1) {
    const nodes = values.map((v) => new ListNode(v));
    for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
    if (loopTo >= 0) nodes[nodes.length - 1].next = nodes[loopTo];
    return nodes[0] ?? null;
}

function linkedListLoop(head) {
    const visited = new Set();
    let curr = head;
    while (curr) {
        // we stood on this node before
        if (visited.has(curr)) return true;
        visited.add(curr);
        curr = curr.next;
    }
    return false;
}

console.log(linkedListLoop(buildList([5, 3, 8, 6, 9], 2)));  // true
console.log(linkedListLoop(buildList([5, 3, 8])));  // false

// Time Complexity: O(N) - each node is visited once, plus one repeated node
// Space Complexity: O(N) - the set can hold every node
```

```python
# Approach: Remember every node in a set
# helper
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: links the values; the last node points to position loop_to (-1: no cycle)
def build_list(values, loop_to=-1):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if loop_to >= 0:
        nodes[-1].next = nodes[loop_to]
    return nodes[0] if nodes else None

def linked_list_loop(head):
    visited = set()
    curr = head
    while curr:
        # we stood on this node before
        if curr in visited:
            return True
        visited.add(curr)
        curr = curr.next
    return False

print(linked_list_loop(build_list([5, 3, 8, 6, 9], 2)))  # True
print(linked_list_loop(build_list([5, 3, 8])))  # False

# Time Complexity: O(N) - each node is visited once, plus one repeated node
# Space Complexity: O(N) - the set can hold every node
```

<a id="4-linked-lists-op13-floyd-s-cycle-detection"></a>

##### 2. Floyd's cycle detection **T(N), S(1)**

This use of fast and slow pointers is known as **Floyd's cycle detection**.

1. Start both pointers at the head.
2. While `fast` and `fast.next` exist, move slow by one and fast by two.
3. If they are now the same node, return `true`.
4. If the loop ends, fast has found the end of the list: return `false`.

**Why both checks?** The step reads `fast.next.next`. With an even number of nodes `fast` itself becomes `null`; with an odd number `fast.next` is `null`. Slow needs no check, since it only walks over nodes that fast has already passed.

**Why is it linear?** Say `t` nodes lie before the cycle and `k` nodes are in it, so `N = t + k`. Slow needs `t` rounds to enter. After that the gap is at most `k - 1` and loses 1 per round. If the whole list is a cycle (`t = 0`), both start on the same node, and they meet again after exactly `k` rounds. So there are never more than `t + k = N` rounds. Without a cycle, fast is at the end after about `N / 2`.

The tests cover an empty list, one node with and without a link to itself, two nodes, a full cycle, a cycle in the last node only, and equal values without a cycle.

```javascript
// Approach: Floyd's cycle detection
// helper
class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}

// helper: links the values; the last node points to position loopTo (-1: no cycle)
function buildList(values, loopTo = -1) {
    const nodes = values.map((v) => new ListNode(v));
    for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
    if (loopTo >= 0) nodes[nodes.length - 1].next = nodes[loopTo];
    return nodes[0] ?? null;
}

function linkedListLoop(head) {
    let slow = head, fast = head;
    // the double step below needs fast and fast.next
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        // fast can only be here again if it went around
        if (slow === fast) return true;
    }
    return false;
}

console.log(linkedListLoop(buildList([5, 3, 8, 6, 9], 2)));  // true
console.log(linkedListLoop(buildList([5, 3, 8])));  // false
console.log(linkedListLoop(buildList([])));  // false
console.log(linkedListLoop(buildList([1])));  // false
console.log(linkedListLoop(buildList([1], 0)));  // true
console.log(linkedListLoop(buildList([1, 2])));  // false
console.log(linkedListLoop(buildList([1, 2], 0)));  // true
console.log(linkedListLoop(buildList([4, 7, 1, 6], 0)));  // true
console.log(linkedListLoop(buildList([4, 7, 1, 6], 3)));  // true
console.log(linkedListLoop(buildList([2, 2, 2, 2])));  // false

// Time Complexity: O(N) - at most N rounds until they meet, about N / 2 if there is an end
// Space Complexity: O(1) - two references
```

```python
# Approach: Floyd's cycle detection
# helper
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

# helper: links the values; the last node points to position loop_to (-1: no cycle)
def build_list(values, loop_to=-1):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if loop_to >= 0:
        nodes[-1].next = nodes[loop_to]
    return nodes[0] if nodes else None

def linked_list_loop(head):
    slow = fast = head
    # the double step below needs fast and fast.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        # fast can only be here again if it went around
        if slow is fast:
            return True
    return False

print(linked_list_loop(build_list([5, 3, 8, 6, 9], 2)))  # True
print(linked_list_loop(build_list([5, 3, 8])))  # False
print(linked_list_loop(build_list([])))  # False
print(linked_list_loop(build_list([1])))  # False
print(linked_list_loop(build_list([1], 0)))  # True
print(linked_list_loop(build_list([1, 2])))  # False
print(linked_list_loop(build_list([1, 2], 0)))  # True
print(linked_list_loop(build_list([4, 7, 1, 6], 0)))  # True
print(linked_list_loop(build_list([4, 7, 1, 6], 3)))  # True
print(linked_list_loop(build_list([2, 2, 2, 2])))  # False

# Time Complexity: O(N) - at most N rounds until they meet, about N / 2 if there is an end
# Space Complexity: O(1) - two references
```

> **Warning**
>
> Do not put the comparison at the top of the loop, before the first move. Both pointers start on the head, so every non-empty list would be reported as a cycle.

> **Interactive animation:** `code 05-q1`

<a id="4-linked-lists-op14"></a>

#### Q14. Find the Start of the Cycle

<a id="4-linked-lists-op14-floyd-s-cycle-detection-algorithm"></a>

##### 1. Floyd’s Cycle Detection Algorithm **T(N), S(1)**

```javascript
// Input 1 : findCycleStart(head)
// Output 1 : Node with value 2

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ALGORITHM EXPLANATION:
 * * This function uses Floyd's Cycle-Finding Algorithm (Tortoise and Hare).
 * * Phase 1: Detect Cycle
 * - Initialize two pointers, 'slow' and 'fast', pointing to the head.
 * - Move 'slow' by 1 step and 'fast' by 2 steps in each iteration.
 * - If 'fast' reaches null, there is no cycle.
 * - If 'fast' equals 'slow', a cycle is detected.
 * * Phase 2: Find Cycle Start
 * - Reset one pointer (headStart) to the head of the list.
 * - Keep the other pointer (cycleStart) at the meeting point.
 * - Move both pointers one step at a time.
 * - The node where they meet is the starting node of the cycle.
 */

function findCycleStart(head) {
    // Initialize slow and fast pointers to the head of the list
    let slow = head;
    let fast = head;

    // Flag to track if a collision occurred indicating a cycle
    let hasCycle = false;

    // Iterate as long as fast pointer and the next node exist (prevents null reference errors)
    while (fast && fast.next) {
        slow = slow.next; // Move slow pointer by 1 step
        fast = fast.next.next; // Move fast pointer by 2 steps

        // Check if the fast pointer caught up to the slow pointer
        if (slow === fast) {
            hasCycle = true; // Cycle detected
            break; // Exit the loop as cycle is confirmed
        }
    }

    // If no cycle was detected during the traversal, return null
    if (!hasCycle) return null; // No cycle found

    // --- Phase 2: Find the entry point of the cycle ---

    // Initialize a pointer at the head of the list
    let headStart = head;

    // Initialize a pointer at the point where slow and fast collided
    let cycleStart = slow;

    // Iterate until the two pointers meet at the cycle start node
    while (headStart !== cycleStart) {
        headStart = headStart.next; // Move head pointer by 1 step
        cycleStart = cycleStart.next; // Move cycle pointer by 1 step
    }

    // Return the node where the cycle begins
    return headStart;
}

// Creating the linked list: 1 -> 2 -> 3 -> null
const head = { value: 1, next: { value: 2, next: { value: 3, next: null } } };

// Setting up the linked list with a cycle
// Get reference to the last node (node with value 3)
const tail = head.next.next;

// Point the last node's next to the second node (value 2), creating a cycle: 1 -> 2 -> 3 -> 2...
tail.next = head.next; // Creating a cycle at node with value 2

console.log(findCycleStart(head).value);  // 2

// Time Complexity : O(n)
// Time Complexity Explanation : Floyd collision detection runs at most n iterations and the lockstep headStart/cycleStart walk traverses the non-cyclic prefix (<= n nodes) once, totaling O(n) time.
// Space Complexity : O(1)
// Space Complexity Explanation : Requires only constant pointer variables (slow, fast, headStart, cycleStart) and boolean hasCycle.
```

```python
# Input 1 : findCycleStart(head)
# Output 1 : Node with value 2

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

def find_cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            # from the head and from the meeting point it is equally far
            slow = head
            while slow is not fast:
                slow, fast = slow.next, fast.next
            return slow
    return None

nodes = [Node(value) for value in [1, 2, 3, 4]]
for a, b in zip(nodes, nodes[1:]):
    a.next = b
print(find_cycle_start(nodes[0]))  # None
nodes[3].next = nodes[1]  # 4 points back to 2
print(find_cycle_start(nodes[0]).value)  # 2

# Time Complexity : O(n)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t42-q06`

<a id="4-linked-lists-op15"></a>

#### Q15. Remove the Cycle

<a id="4-linked-lists-op15-floyd-s-cycle-detection-algorithm"></a>

##### 1. Floyd’s Cycle Detection Algorithm **T(N), S(1)**

```javascript
// Input 1 : modifiedHead
// Output 1 : Linked list without cycle

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION:
 * This function implements Floyd's Cycle-Finding Algorithm (also known as the "Tortoise and Hare" algorithm)
 * to detect and remove a cycle in a Linked List.
 *
 * The algorithm proceeds in three main phases:
 * * 1. Cycle Detection:
 * - Initialize two pointers, 'slow' and 'fast', both pointing to the head.
 * - Move 'slow' one step at a time and 'fast' two steps at a time.
 * - If there is a cycle, the 'fast' pointer will eventually enter the cycle and lap the 'slow' pointer,
 * causing them to meet (slow === fast).
 * - If 'fast' reaches the end (null), the list has no cycle.
 *
 * 2. finding the Cycle Start:
 * - Once a cycle is detected, reset one pointer (headStart) to the head of the list.
 * - Keep the other pointer (cycleStart) at the meeting point.
 * - Move both pointers one step at a time. The node where they meet is the start of the cycle.
 * - (Mathematical proof: The distance from head to cycle start is equal to the distance from the
 * meeting point to the cycle start, modulo the cycle length).
 *
 * 3. Cycle Removal:
 * - Once the start node of the cycle is identified, traverse the cycle starting from that node.
 * - Find the last node in the cycle (the node whose 'next' pointer points back to the cycle start).
 * - Set the 'next' pointer of this last node to null, effectively breaking the cycle.
 */

function removeCycle(head) {
    // Initialize two pointers, slow and fast, pointing to the head of the list.
    let slow = head;
    let fast = head;
    let hasCycle = false;

    // Traverse the list: slow moves 1 step, fast moves 2 steps.
    // If fast reaches null, there is no cycle.
    while (fast && fast.next) {
        slow = slow.next; // Move slow pointer by 1 step
        fast = fast.next.next; // Move fast pointer by 2 steps

        // If the pointers meet, a cycle exists.
        if (slow === fast) {
            hasCycle = true; // Cycle detected
            break; // Exit the detection loop
        }
    }

    // If no cycle was detected during traversal, return the original list unchanged.
    if (!hasCycle) return head; // No cycle found

    // --- Phase 2: Find the start of the cycle ---
    // Create a pointer at the head and use the existing slow pointer (at meeting point).
    let headStart = head;
    let cycleStart = slow;

    // Move both pointers one step at a time until they meet.
    // The meeting point is the exact start node of the cycle.
    while (headStart !== cycleStart) {
        headStart = headStart.next; // Move head pointer by 1 step
        cycleStart = cycleStart.next; // Move cycle pointer by 1 step
    }

    // Now 'cycleStart' is the start of the cycle

    // --- Phase 3: Break the cycle ---
    // We need to find the node that points *back* to 'cycleStart'.
    let lastNode = cycleStart;

    // Traverse the cycle loop until we find the node where .next refers back to the start.
    while (lastNode.next !== cycleStart) {
        lastNode = lastNode.next; // Move to the last node in the cycle
    }

    lastNode.next = null; // Break the cycle by setting last node's next to null
    return head; // Return the modified linked list
}

const head = { value: 1, next: { value: 2, next: { value: 3, next: null } } };
// Setting up the linked list with a cycle
const tail = head.next.next;
tail.next = head.next; // Creating a cycle at node with value 2
const modifiedHead = removeCycle(head);

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.value); return out; };
console.log(show(modifiedHead));  // [ 1, 2, 3 ]

// Time Complexity : O(n)
// Time Complexity Explanation : Executes three linear O(n) phases—Floyd collision detection, headStart/cycleStart entry-point walk, and a single loop around the cycle to null out lastNode.next.
// Space Complexity : O(1)
// Space Complexity Explanation : Uses only constant pointer variables (slow, fast, headStart, cycleStart, lastNode) and boolean hasCycle.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

def remove_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            break
    else:
        return head  # no cycle
    # find the start of the cycle
    slow = head
    while slow is not fast:
        slow, fast = slow.next, fast.next
    # find the last node of the cycle and cut its link
    last = slow
    while last.next is not slow:
        last = last.next
    last.next = None
    return head

nodes = [Node(value) for value in [1, 2, 3]]
nodes[0].next, nodes[1].next, nodes[2].next = nodes[1], nodes[2], nodes[1]
current, values = remove_cycle(nodes[0]), []
while current:
    values.append(current.value)
    current = current.next
print(values)  # [1, 2, 3]

# Time Complexity : O(n)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t42-q07`

<a id="4-linked-lists-op16"></a>

#### Q16. Copy List with Random Pointer

<a id="4-linked-lists-op16-interleave-the-copies"></a>

##### 1. Interleave the Copies **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Node {
  constructor(label) {
    this.label = label;   // integer label
    this.next = null;     // pointer to next node
    this.random = null;   // pointer to any node in the list (or null)
  }
}

class LinkedList {
  constructor() {
    this.head = null;
    this.length = 0;
  }

  append(label) {
    const newNode = new Node(label);
    if (!this.head) {
      this.head = newNode;
    } else {
      let tail = this.head;
      while (tail.next) tail = tail.next;
      tail.next = newNode;
    }
    this.length++;
  }

  getNodeAt(index) {
    if (index < 0 || index >= this.length) return null;
    let curr = this.head;
    for (let i = 0; i < index; i++) {
      curr = curr.next;
    }
    return curr;
  }

  setRandom(fromIndex, toIndex) {
    const fromNode = this.getNodeAt(fromIndex);
    if (!fromNode) throw new Error(`No node at index ${fromIndex}`);
    fromNode.random = this.getNodeAt(toIndex);
  }

  print(curr = this.head) {
    let out = '';
    while (curr) {
      const nextLbl = curr.next ? curr.next.label : 'null';
      const randomLbl = curr.random ? curr.random.label : 'null';
      out += `[ label: ${curr.label}, next: ${nextLbl}, random: ${randomLbl} ] → `;
      curr = curr.next;
    }
    console.log(out + 'null');
  }
}

class Solution {
  copyRandomList(head1) {
    if (!head1) return null;

    // Step 1: Create a copy of given list
    const head2 = this.copyList(head1);

    // Step 2: Connect the two lists in zigzag/alternate manner
    this.connectListsAlternate(head1, head2);

    // Step 3: Set the random pointers in the copied list
    this.setRandomPointers(head1);

    // Step 4: Separate the two lists
    this.separateLists(head1);

    return head2; // Return the head of the copied list
  }

  copyList(head1) {
    let current1 = head1; // Pointer for the original list head
    const dummy = new Node(-1);
    let current2 = dummy; // Create a new node with the dummy label and use it as a temporary head for the new list

    while (current1) {
      const copiedNode = new Node(current1.label); // Create a new node with the same label as the current node
      current2.next = copiedNode; // Link the new node to the end of the new list
      current2 = copiedNode; // Move the pointer in the new list to the newly created node
      current1 = current1.next; // Move the pointer in the original list
    }

    return dummy.next; // Return the head of the copied list, which is the next node of the dummy
  }

  connectListsAlternate(head1, head2) {
    let current1 = head1;
    let current2 = head2;

    while (current1) {
      const next1 = current1.next; // Store the next node in the original list
      const next2 = current2.next; // Store the next node in the copied list

      current1.next = current2; // Connect the original node to the copied node
      current2.next = next1; // Connect the copied node to the next original node

      current1 = next1; // Move to the next original node
      current2 = next2; // Move to the next copied node
    }
  }

  setRandomPointers(head1) {
    let current1 = head1;
    while (current1) {
      const original = current1; // Current node in the original list
      const copyOfOriginal = original.next; // The copied node is the next node of the original
      const randomOfOriginal = original.random; // Get the random pointer of the original node
      const copyOfRandomOfOriginal = randomOfOriginal ? randomOfOriginal.next : null; // Get the copied node's random pointer
      copyOfOriginal.random = copyOfRandomOfOriginal; // Set the random pointer of the copied node
      current1 = current1.next.next; // Move to the next original node
    }
  }

  separateLists(head1) {
    let current1 = head1; // Pointer for the original list
    let current2 = head1.next; // Pointer for the copied list
    let node1, node2; // Temporary pointers for the original and copied nodes

    while (current1) {
      current2 = current1.next; // Get the copied node
      node1 = current2.next; // Get the next original node
      node2 = node1 ? node1.next : null; // Get the next copied node

      current1.next = node1; // Link the original node to the next original node
      current2.next = node2; // Link the copied node to the next copied node

      current1 = current1.next; // Move to the next original node
    }
  }
}
// Create a linked list
const list1 = new LinkedList();
[1, 2, 3, 4].forEach(label => list1.append(label));
list1.setRandom(0, 2);
list1.setRandom(1, 42); // Out of bounds, random should be null
list1.setRandom(2, 0);
list1.setRandom(3, 1);
// Set random pointers: 0.random → 2, 1.random → null, 2.random → 0, 3.random → 1
list1.print(list1.head); // Print the original list

const solution = new Solution();
const head1 = solution.copyRandomList(list1.head); // Copy the linked list
list1.print(head1.head); // Print the connected list

// Time Complexity : O(N)
// Time Complexity Explanation : copyRandomList completes in four sequential O(N) passes (copyList, connectListsAlternate, setRandomPointers, separateLists), doing O(1) pointer manipulation per node.
// Space Complexity : O(1) auxiliary, O(N) total
// Space Complexity Explanation : Avoids an O(N) hash table by interleaving nodes in-place with O(1) auxiliary pointers (dummy, current1, current2, node1, node2), allocating O(N) output space for the N cloned Node objects.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, label):
        self.label = label
        self.next = None
        self.random = None

def copy_random_list(head):
    if head is None:
        return None
    # step 1: put a copy directly behind every node
    curr = head
    while curr:
        copy = Node(curr.label)
        copy.next, curr.next = curr.next, copy
        curr = copy.next
    # step 2: the copy of a random target stands right behind it
    curr = head
    while curr:
        if curr.random:
            curr.next.random = curr.random.next
        curr = curr.next.next
    # step 3: separate the two lists
    new_head, curr = head.next, head
    while curr:
        copy = curr.next
        curr.next = copy.next
        copy.next = copy.next.next if copy.next else None
        curr = curr.next
    return new_head

def describe(head):
    out = []
    while head:
        out.append((head.label, head.random.label if head.random else None))
        head = head.next
    return out

a, b, c = Node(1), Node(2), Node(3)
a.next, b.next = b, c
a.random, b.random = c, a
copied = copy_random_list(a)
print(describe(copied))  # [(1, 3), (2, 1), (3, None)]
print(describe(a), copied is a)  # [(1, 3), (2, 1), (3, None)] False

# Time Complexity : O(N)
# Space Complexity : O(1) auxiliary, O(N) total
```

> **Interactive animation:** `adv-t30-q05`

<a id="4-linked-lists-op17"></a>

#### Q17. Flatten a 2D Linked List

<a id="4-linked-lists-op17-recursive-right-to-left-merge-2d-linked-list"></a>

##### 1. Recursive Right-to-Left Merge (2D Linked List) **T(N × K), S(N)**

```javascript
// Input 1 : 3 -> 4 -> 20 -> 20 ->30
// Output 1 : 3 -> 4 -> 7 -> 7 -> 8 -> 11 -> 20 -> 20 -> 20 -> 22 -> 28 -> 30 -> 31 -> 39 -> 39
//
// Input 2 : 2 -> 4
// Output 2 : 2 -> 4 -> 7 -> 7 -> 11

// Constraints
// 1 <= Total nodes in the list <= 100000
// 1 <= Value of node <= 10^9

// solution
/*
 * ==========================================
 * ALGORITHM EXPLANATION
 * ==========================================
 * The goal is to flatten a linked list where every node has a 'right' pointer
 * (to the next head) and a 'down' pointer (to a sorted vertical list).
 * * Approach: Recursion with Merge
 * 1. The problem is essentially merging K sorted lists, where K is the number
 * of nodes in the horizontal direction.
 * 2. We use a recursive approach to process the lists from right to left.
 * - Base Case: If we reach the last node in the 'right' direction (or null),
 * we simply return it as it represents a single sorted list.
 * - Recursive Step: We recursively call flatten() on the 'right' node.
 * This ensures we start merging from the end of the main list back towards
 * the head.
 * 3. As the recursion unwinds (comes back from the rightmost node), we perform
 * a standard "Merge Two Sorted Lists" operation.
 * - We merge the current vertical list (starting at 'root') with the
 * already flattened list returned from the recursion (starting at 'root.right').
 * 4. The 'down' pointer is used as the 'next' pointer for the resulting flattened list.
 * 5. This process continues until the main 'head' is merged with the rest,
 * resulting in a single sorted vertical list.
 * ==========================================
 */

class Node {
    constructor(data) {
        this.data = data;  // Initialize data for the node
        this.down = null;  // vertical pointer to sorted sublist (acting as 'next' in flattened list)
        this.right = null; // next main list node (pointer to the next list head)
    }
}

// Helper to merge two sorted linked lists using down pointer
function merge(a, b) {
    // Base case: If the first list is empty, return the second list
    if (!a) return b;
    // Base case: If the second list is empty, return the first list
    if (!b) return a;

    let result;

    // Compare the data of the two current nodes to maintain sorted order
    if (a.data < b.data) {
        result = a; // Pick node 'a' as it is smaller
        // Recursively merge the rest of 'a' (a.down) with list 'b'
        // The result is attached to the 'down' pointer of the current node
        result.down = merge(a.down, b);
    } else {
        result = b; // Pick node 'b' as it is smaller or equal
        // Recursively merge list 'a' with the rest of 'b' (b.down)
        result.down = merge(a, b.down);
    }

    // Return the head of the merged list
    return result;
}

// Main function to flatten the 2D linked list
function flatten(root) {
    // Base Case: If root is null or there are no more lists to the right,
    // return the current root. It implies this vertical list is ready.
    if (!root || !root.right) return root;

    // Recursively flatten the right sublist first.
    // This travels to the very last node in the horizontal chain.
    root.right = flatten(root.right);

    // Merge current list (root) with the flattened result from the right (root.right).
    // This combines the current vertical column with the accumulated sorted list from the right.
    root = merge(root, root.right);

    // Return the new head of the combined sorted list
    return root;
}

function printList(head) {
    let res = []; // Array to store node values for printing
    // Traverse the list using the 'down' pointer
    while (head) {
        res.push(head.data); // Add current node data to array
        head = head.down;    // Move to the next node in the flattened list
    }
    // Print the array elements joined by an arrow
}

// Build nodes and their down lists
// 1. Create the head of the main list
let head = new Node(3);
// 2. Build the vertical list for the first node (3 -> 7 -> 7 -> 8)
head.down = new Node(7);
head.down.down = new Node(7);
head.down.down.down = new Node(8);

// 3. Create the second horizontal node (4) and its vertical list (4 -> 11)
head.right = new Node(4);
head.right.down = new Node(11);

// 4. Create the third horizontal node (20) and its vertical list (20 -> 22)
head.right.right = new Node(20);
head.right.right.down = new Node(22);

// 5. Create the fourth horizontal node (20) and its vertical list (20 -> 20 -> 28 -> 39)
head.right.right.right = new Node(20);
head.right.right.right.down = new Node(20);
head.right.right.right.down.down = new Node(28);
head.right.right.right.down.down.down = new Node(39);

// 6. Create the fifth horizontal node (30) and its vertical list (30 -> 31 -> 39)
head.right.right.right.right = new Node(30);
head.right.right.right.right.down = new Node(31);
head.right.right.right.right.down.down = new Node(39);

// Diagram of the constructed list:
//  3 -> 4 -> 20 -> 20 ->30
//  |    |    |     |    |
//  7    11   22    20   31
//  |               |    |
//  7               28   39
//  |               |
//  8               39
// Now we have constructed the 2D linked list as per the example

// Flatten and print
// Call the flatten function to merge all lists into one
let flatHead = flatten(head);
// Print the final result
printList(flatHead);
// Output: 3 -> 4 -> 7 -> 7 -> 8 -> 11 -> 20 -> 20 -> 20 -> 22 -> 28 -> 30 -> 31 -> 39 -> 39

/* * ==========================================
 * COMPLEXITY ANALYSIS
 * ==========================================
 * * Time Complexity: O(N * K)
 * - N is the total number of nodes in the entire structure.
 * - K is the number of vertical lists (horizontal length).
 * - Why: The 'flatten' function recursively goes right. As it returns, it calls 'merge'.
 * The merge operation combines two lists. In the worst case (e.g., merging the first list
 * with the result of all others), we might traverse a significant portion of all nodes repeatedly.
 * More strictly, the cost is the sum of sizes of merged lists.
 * This can approach O(N*N) in a naive analysis if K=N, but effectively it acts like
 * repeated two-way merging across K lists, taking O(N * K) worst-case time (where N is total nodes across all K vertical lists).
 * (Note: The comment in the original snippet claiming O(N log K) would only apply if we used
 * a Divide and Conquer approach to merge pairs of lists, rather than linear recursion).
 * * Space Complexity: O(N)
 * - The original snippet claims O(1), but that assumes an iterative merge.
 * - Current Implementation:
 * 1. 'flatten' recursion stack: O(K) depth.
 * 2. 'merge' recursion stack: The provided 'merge' function is recursive. In the worst case,
 * the stack depth equals the total number of nodes in the two lists being merged.
 * Therefore, the auxiliary space complexity is O(N) due to recursion stack space.
 * - Rewriting 'merge' iteratively reduces auxiliary stack space to O(K) (from 'flatten'); achieving O(1) auxiliary space requires making both 'flatten' and 'merge' iterative.
 */

const flat = [];
for (let n = flatHead; n; n = n.down) flat.push(n.data);
console.log(flat.join(" -> "));  // 3 -> 4 -> 7 -> 7 -> 8 -> 11 -> 20 -> 20 -> 20 -> 22 -> 28 -> 30 -> 31 -> 39 -> 39

// Time Complexity : O(N * K)
// Time Complexity Explanation : flatten walks K horizontal right pointers and performs K - 1 sequential two-way merges from right to left, repeatedly traversing already-merged nodes for O(N * K) worst-case time across N total nodes.
// Space Complexity : O(N)
// Space Complexity Explanation : Recursive merge(a, b) reaches O(N) call-stack depth across N total nodes while flatten uses O(K) recursion frames (with K <= N).
```

```python
# Input 1 : 3 -> 4 -> 20 -> 20 ->30
# Output 1 : 3 -> 4 -> 7 -> 7 -> 8 -> 11 -> 20 -> 20 -> 20 -> 22 -> 28 -> 30 -> 31 -> 39 -> 39
#
# Input 2 : 2 -> 4
# Output 2 : 2 -> 4 -> 7 -> 7 -> 11

# Constraints
# 1 <= Total nodes in the list <= 100000
# 1 <= Value of node <= 10^9

# solution
class Node:
    def __init__(self, data):
        self.data = data
        self.down = None
        self.right = None

def merge(a, b):
    if a is None:
        return b
    if b is None:
        return a
    if a.data < b.data:
        a.down = merge(a.down, b)
        return a
    b.down = merge(a, b.down)
    return b

def flatten(root):
    if root is None or root.right is None:
        return root
    root.right = flatten(root.right)  # flatten everything to the right first
    return merge(root, root.right)

def build(columns):
    heads = []
    for values in columns:
        nodes = [Node(value) for value in values]
        for a, b in zip(nodes, nodes[1:]):
            a.down = b
        heads.append(nodes[0])
    for a, b in zip(heads, heads[1:]):
        a.right = b
    return heads[0]

current, values = flatten(build([[3, 7, 7, 8], [4, 11], [20, 22], [20, 20, 28, 39], [30, 31, 39]])), []
while current:
    values.append(current.data)
    current = current.down
print(values)  # [3, 4, 7, 7, 8, 11, 20, 20, 20, 22, 28, 30, 31, 39, 39]

# Time Complexity : O(N * K)
# Space Complexity : O(N)
```

> **Interactive animation:** `adv-t44-q06`

<a id="4-linked-lists-op18"></a>

#### Q18. Flatten a Multi-Level Linked List

Here each node has two references: `next` leads to the next node of the same list, and `child` leads to the head of another list one level below, or is `null`. Child lists can have children of their own.

Turn all levels into one single list: first all nodes of level 1, then all nodes of level 2, and so on. Within a level the order from left to right stays the same. In the result every `child` is `null`.

```text
level 1    1 → 2 → 3
           |       |
level 2    4 → 5   6
               |   |
level 3        7 → 8   9        (7 is the child of 5, 9 is the child of 6)

result     1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9
```

**How to think about it**

1. The result has two rules: keep the order inside each level, and finish a level completely before the next one begins. That is **level order**.
2. The usual tool for level order is breadth-first search with a queue. It works, but the queue needs up to `O(N)` memory.
3. What does the queue do? It remembers which child lists still have to be visited. Now notice: while you walk along level `L`, you can reach **every** list of level `L + 1`, because each one hangs on a `child` reference of a node you pass.
4. So do not store a child list in a queue. **Append it to the end of the current list** at once. When the walk along level `L` is over, all of level `L + 1` is already attached behind it, in the right order.
5. Then simply keep walking. You are now on level `L + 1` and append the lists of level `L + 2`. The growing list is its own queue.

> **Diagram:** `ll-flatten` — Append Each Child List to the Tail; curr Finds It Later. At node 1 the list 4 → 5 is attached behind 3. At node 3 follows 6, at node 5 follows 7 → 8, at node 6 follows 9.

<a id="4-linked-lists-op18-breadth-first-with-a-queue"></a>

##### 1. Breadth-first with a queue **T(N), S(N)**

The queue holds the heads of the lists that are still to come. Take one, connect it to the end of the result, walk along it, and add its children to the queue.

```javascript
// Approach: Breadth-first with a queue
// helper: a node with a next and a child reference
class MultiNode {
    constructor(val) {
        this.val = val;
        this.next = null;
        this.child = null;
    }
}

// helper: builds a list; an entry [val, [...]] has a child list
function build(items) {
    let head = null;
    for (const item of [...items].reverse()) {
        const node = new MultiNode(Array.isArray(item) ? item[0] : item);
        node.next = head;
        if (Array.isArray(item)) node.child = build(item[1]);
        head = node;
    }
    return head;
}

// helper: reads the flat list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function flattenList(head) {
    if (!head) return null;
    const queue = [head];
    let tail = null;
    for (let i = 0; i < queue.length; i++) {
        let node = queue[i];
        // hang this list behind everything that is finished
        if (tail) tail.next = node;
        while (node) {
            if (node.child) {
                queue.push(node.child);
                node.child = null;
            }
            tail = node;
            node = node.next;
        }
    }
    return head;
}

console.log(toArray(flattenList(build([[1, [4, [5, [7, 8]]]], 2, [3, [[6, [9]]]]]))));
// [
//   1, 2, 3, 4, 5,
//   6, 7, 8, 9
// ]

// Time Complexity: O(N) - each node is visited once
// Space Complexity: O(N) - the queue, when many nodes have a child
```

```python
# Approach: Breadth-first with a queue
# helper: a node with a next and a child reference
class MultiNode:
    def __init__(self, val):
        self.val = val
        self.next = None
        self.child = None

# helper: builds a list; an entry [val, [...]] has a child list
def build(items):
    head = None
    for item in reversed(items):
        node = MultiNode(item[0] if isinstance(item, list) else item)
        node.next = head
        if isinstance(item, list):
            node.child = build(item[1])
        head = node
    return head

# helper: reads the flat list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def flatten_list(head):
    if not head:
        return None
    queue = [head]
    tail = None
    i = 0
    while i < len(queue):
        node = queue[i]
        # hang this list behind everything that is finished
        if tail:
            tail.next = node
        while node:
            if node.child:
                queue.append(node.child)
                node.child = None
            tail = node
            node = node.next
        i += 1
    return head

print(to_array(flatten_list(build([[1, [4, [5, [7, 8]]]], 2, [3, [[6, [9]]]]]))))  # [1, 2, 3, 4, 5, 6, 7, 8, 9]

# Time Complexity: O(N) - each node is visited once
# Space Complexity: O(N) - the queue, when many nodes have a child
```

<a id="4-linked-lists-op18-append-children-to-the-tail"></a>

##### 2. Append children to the tail **T(N), S(1)**

Two pointers with different jobs: `curr` looks for children, `tail` always stands on the last node of the list built so far.

1. Move `tail` to the last node of level 1.
2. Walk with `curr`. If `curr` has a child list, set `tail.next = curr.child`.
3. Set `curr.child = null`. The link is no longer needed, and the result must be a plain list.
4. Move `tail` to the end of the piece you just added, so that the next child list goes behind it.
5. Move `curr` to the next node. Stop when `curr` is `null`.

The invariant: the list from `head` to `tail` contains complete levels and the already attached part of the next one, in the right order. `curr` can never run past work that is still open, because each new list is attached before `curr` reaches the end.

```text
curr    child list     list after this step                    tail
start                  1 2 3                                   3
1       4 → 5          1 2 3 4 5                               5
3       6              1 2 3 4 5 6                             6
5       7 → 8          1 2 3 4 5 6 7 8                         8
6       9              1 2 3 4 5 6 7 8 9                       9
```

The tests cover an empty list, one node, a list without children, a chain of children only, and children on neighbouring nodes.

```javascript
// Approach: Append children to the tail
// helper: a node with a next and a child reference
class MultiNode {
    constructor(val) {
        this.val = val;
        this.next = null;
        this.child = null;
    }
}

// helper: builds a list; an entry [val, [...]] has a child list
function build(items) {
    let head = null;
    for (const item of [...items].reverse()) {
        const node = new MultiNode(Array.isArray(item) ? item[0] : item);
        node.next = head;
        if (Array.isArray(item)) node.child = build(item[1]);
        head = node;
    }
    return head;
}

// helper: reads the flat list into an array
function toArray(head) {
    const values = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values;
}

function flattenList(head) {
    if (!head) return null;
    let tail = head;
    while (tail.next) tail = tail.next;
    let curr = head;
    while (curr) {
        if (curr.child) {
            // the child list goes behind everything found so far
            tail.next = curr.child;
            curr.child = null;
            // stand on the last node again for the next child list
            while (tail.next) tail = tail.next;
        }
        curr = curr.next;
    }
    return head;
}

console.log(toArray(flattenList(build([[1, [4, [5, [7, 8]]]], 2, [3, [[6, [9]]]]]))));
// [
//   1, 2, 3, 4, 5,
//   6, 7, 8, 9
// ]
console.log(toArray(flattenList(build([]))));  // []
console.log(toArray(flattenList(build([1]))));  // [ 1 ]
console.log(toArray(flattenList(build([1, 2, 3]))));  // [ 1, 2, 3 ]
console.log(toArray(flattenList(build([[1, [[2, [[3, [4]]]]]]]))));  // [ 1, 2, 3, 4 ]
console.log(toArray(flattenList(build([[1, [3, 4]], [2, [5]]]))));  // [ 1, 2, 3, 4, 5 ]

// Time Complexity: O(N) - tail and curr each pass every node at most once
// Space Complexity: O(1) - two references
```

```python
# Approach: Append children to the tail
# helper: a node with a next and a child reference
class MultiNode:
    def __init__(self, val):
        self.val = val
        self.next = None
        self.child = None

# helper: builds a list; an entry [val, [...]] has a child list
def build(items):
    head = None
    for item in reversed(items):
        node = MultiNode(item[0] if isinstance(item, list) else item)
        node.next = head
        if isinstance(item, list):
            node.child = build(item[1])
        head = node
    return head

# helper: reads the flat list into an array
def to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
    return values

def flatten_list(head):
    if not head:
        return None
    tail = head
    while tail.next:
        tail = tail.next
    curr = head
    while curr:
        if curr.child:
            # the child list goes behind everything found so far
            tail.next = curr.child
            curr.child = None
            # stand on the last node again for the next child list
            while tail.next:
                tail = tail.next
        curr = curr.next
    return head

print(to_array(flatten_list(build([[1, [4, [5, [7, 8]]]], 2, [3, [[6, [9]]]]]))))  # [1, 2, 3, 4, 5, 6, 7, 8, 9]
print(to_array(flatten_list(build([]))))  # []
print(to_array(flatten_list(build([1]))))  # [1]
print(to_array(flatten_list(build([1, 2, 3]))))  # [1, 2, 3]
print(to_array(flatten_list(build([[1, [[2, [[3, [4]]]]]]]))))  # [1, 2, 3, 4]
print(to_array(flatten_list(build([[1, [3, 4]], [2, [5]]]))))  # [1, 2, 3, 4, 5]

# Time Complexity: O(N) - tail and curr each pass every node at most once
# Space Complexity: O(1) - two references
```

> **Warning**
>
> Read the required order carefully. In another popular version of this question, each child list is inserted **directly after** its parent (depth first), and the example would become 1, 4, 5, 7, 8, 2, 3, 6, 9. The arrows and the solution are then different. Ask for an example with three levels if the text is not clear.

> **Tip**
>
> The two pointers are the read and write pair from "Shift Zeros to the End": `curr` reads, `tail` writes. A loop inside a loop is still `O(N)` here, because `tail` only moves forward and never starts again.

> **Interactive animation:** `code 04-q6`

---

<a id="5-doubly-and-circular-linked-lists"></a>

## 5. Doubly and Circular Linked Lists

### Theory

<a id="5-doubly-and-circular-linked-lists-doubly-linked-lists"></a>

#### Doubly linked lists

1. In a **doubly linked list** each node has two references: `next` and `prev`. Most versions also keep both ends, `head` and `tail`.
2. You can walk in both directions, and you can start from either end.
3. **Removing a node is easier.** The node itself knows both neighbours: `node.prev.next = node.next` and `node.next.prev = node.prev`. You need no walk to find the predecessor.
4. This makes a real difference at the end of the list. Removing the last node of a **singly** linked list costs `O(N)` even if you hold a tail reference, because you must walk to the node before it. In a doubly linked list it is `O(1)`.
5. The price is one more reference for each node, and two more arrows to update in every change.

> **Diagram:** `ll-doubly` — A Node That Knows Both Neighbours Can Remove Itself. Remove 7 from 4 ⇄ 7 ⇄ 1: `4.next` becomes 1 and `1.prev` becomes 4. In a singly linked list you would first have to walk from the head to find 4.

<a id="5-doubly-and-circular-linked-lists-doubly-linked-list-complexities"></a>

#### Doubly Linked List Complexities

1. **Doubly Linked List Direct Updates**: Given a direct node or `tail` reference, inserting or deleting in a doubly linked list updates `prev`/`next` pointers in `O(1)` time and `O(1)` auxiliary space.

> **Diagram:** `th-doubly-list` — Doubly Linked List — Delete a Node in O(1).

<a id="5-doubly-and-circular-linked-lists-where-it-is-used-a-music-playlist"></a>

#### Where it is used: a music playlist

1. A playlist fits a doubly linked list: every song points to the next one and to the previous one, so the "next" and "back" buttons are one step each.
2. Adding, removing or moving a song changes a few references. The songs themselves, which are large, stay where they are in memory.
3. The same structure appears in the undo history of an editor, in the back and forward pages of a browser, and in the caches of operating systems.

> **Diagram:** `ll-playlist` — Moving a Song Changes Arrows, Not Songs. Playlist A ⇄ B ⇄ C ⇄ D. Move D behind A: D is taken out and linked between A and B. The result is A ⇄ D ⇄ B ⇄ C.

### Implementation

<a id="5-doubly-and-circular-linked-lists-q1"></a>

#### Q1. Doubly Linked List Class

Build a doubly linked list that adds and removes at both ends, removes any node it is given, and can be reversed.

**How it works**

1. Two **sentinel** nodes stand at the ends and hold no value. So every real node always has two neighbours, and no operation needs a check for `null`.
2. All insertions use one helper, `insertBetween`. It sets four references: two in the new node and one in each neighbour.
3. Removing a node connects its two neighbours. No walk is needed, because the node knows both.
4. To reverse the list, swap `next` and `prev` in every node, then swap the two ends.

<a id="5-doubly-and-circular-linked-lists-q1-two-sentinel-nodes"></a>

##### 1. Two Sentinel Nodes **T(1) per change, S(N)**

```javascript
class Node {
    constructor(value) {
        this.value = value;
        this.prev = null;
        this.next = null;
    }
}

class DoublyLinkedList {
    constructor() {
        this.head = new Node(null); // sentinel before the first node
        this.tail = new Node(null); // sentinel behind the last node
        this.head.next = this.tail;
        this.tail.prev = this.head;
        this.size = 0;
    }
    insertBetween(value, before, after) {
        const node = new Node(value);
        node.prev = before;
        node.next = after;
        before.next = node;
        after.prev = node;
        this.size++;
        return node;
    }
    addFirst(value) {
        return this.insertBetween(value, this.head, this.head.next);
    }
    addLast(value) {
        return this.insertBetween(value, this.tail.prev, this.tail);
    }
    remove(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
        node.prev = node.next = null;
        this.size--;
        return node.value;
    }
    removeFirst() {
        return this.size === 0 ? null : this.remove(this.head.next);
    }
    removeLast() {
        return this.size === 0 ? null : this.remove(this.tail.prev);
    }
    reverse() {
        for (let node = this.head; node; node = node.prev) {
            [node.next, node.prev] = [node.prev, node.next]; // prev now leads forward
        }
        [this.head, this.tail] = [this.tail, this.head];
    }
    toString() {
        const values = [];
        for (let node = this.head.next; node !== this.tail; node = node.next) values.push(node.value);
        return values.join(" <-> ");
    }
}

const list = new DoublyLinkedList();
list.addLast(2);
const three = list.addLast(3);
list.addLast(4);
list.addFirst(1);
console.log(list.toString());  // 1 <-> 2 <-> 3 <-> 4
list.remove(three);
console.log(list.toString());  // 1 <-> 2 <-> 4
list.reverse();
console.log(list.toString());  // 4 <-> 2 <-> 1
console.log(list.removeFirst(), list.removeLast(), list.size);  // 4 1 1
```

```python
class Node:
    def __init__(self, value):
        self.value = value
        self.prev = None
        self.next = None

class DoublyLinkedList:
    def __init__(self):
        self.head = Node(None)  # sentinel before the first node
        self.tail = Node(None)  # sentinel behind the last node
        self.head.next = self.tail
        self.tail.prev = self.head
        self.size = 0

    def insert_between(self, value, before, after):
        node = Node(value)
        node.prev, node.next = before, after
        before.next = node
        after.prev = node
        self.size += 1
        return node

    def add_first(self, value):
        return self.insert_between(value, self.head, self.head.next)

    def add_last(self, value):
        return self.insert_between(value, self.tail.prev, self.tail)

    def remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev
        node.prev = node.next = None
        self.size -= 1
        return node.value

    def remove_first(self):
        return None if self.size == 0 else self.remove(self.head.next)

    def remove_last(self):
        return None if self.size == 0 else self.remove(self.tail.prev)

    def reverse(self):
        node = self.head
        while node:
            node.next, node.prev = node.prev, node.next
            node = node.prev  # prev now leads forward
        self.head, self.tail = self.tail, self.head

    def __str__(self):
        values, node = [], self.head.next
        while node is not self.tail:
            values.append(str(node.value))
            node = node.next
        return " <-> ".join(values)

numbers = DoublyLinkedList()
numbers.add_last(2)
three = numbers.add_last(3)
numbers.add_last(4)
numbers.add_first(1)
print(numbers)  # 1 <-> 2 <-> 3 <-> 4
numbers.remove(three)
print(numbers)  # 1 <-> 2 <-> 4
numbers.reverse()
print(numbers)  # 4 <-> 2 <-> 1
print(numbers.remove_first(), numbers.remove_last(), numbers.size)  # 4 1 1
```

> **Interactive animation:** `code n2-run`

<a id="5-doubly-and-circular-linked-lists-q2"></a>

#### Q2. Circular Linked List Class

Build a singly linked list whose last node points back to the first one.

**How it works**

1. Store only the **tail**. The head is always `tail.next`, so both ends are one step away.
2. `addFirst` puts the new node between the tail and the head. `addLast` does the same and then moves the tail to the new node.
3. `rotate` moves the tail one node forward: the first element becomes the last one. No node is moved.
4. A walk must stop when it is back at the head. There is no `null`, so the usual loop condition would never end.

<a id="5-doubly-and-circular-linked-lists-q2-keep-only-the-tail"></a>

##### 1. Keep Only the Tail **T(1) at both ends, S(N)**

```javascript
class Node {
    constructor(value) {
        this.value = value;
        this.next = this; // one node alone points to itself
    }
}

class CircularLinkedList {
    constructor() {
        this.tail = null;
        this.size = 0;
    }
    addFirst(value) {
        const node = new Node(value);
        if (this.tail) {
            node.next = this.tail.next;
            this.tail.next = node;
        } else {
            this.tail = node;
        }
        this.size++;
    }
    addLast(value) {
        this.addFirst(value);
        this.tail = this.tail.next; // the new node becomes the last one
    }
    removeFirst() {
        if (!this.tail) return null;
        const head = this.tail.next;
        if (head === this.tail) this.tail = null;
        else this.tail.next = head.next;
        this.size--;
        return head.value;
    }
    rotate() {
        if (this.tail) this.tail = this.tail.next;
    }
    toArray() {
        const values = [];
        if (!this.tail) return values;
        let node = this.tail.next;
        do {
            values.push(node.value);
            node = node.next;
        } while (node !== this.tail.next); // back at the head
        return values;
    }
}

const ring = new CircularLinkedList();
ring.addLast("B");
ring.addLast("C");
ring.addFirst("A");
console.log(ring.toArray().join(" "));  // A B C
ring.rotate();
console.log(ring.toArray().join(" "));  // B C A
console.log(ring.removeFirst(), ring.toArray().join(" "));  // B C A
```

```python
class Node:
    def __init__(self, value):
        self.value = value
        self.next = self  # one node alone points to itself

class CircularLinkedList:
    def __init__(self):
        self.tail = None
        self.size = 0

    def add_first(self, value):
        node = Node(value)
        if self.tail:
            node.next = self.tail.next
            self.tail.next = node
        else:
            self.tail = node
        self.size += 1

    def add_last(self, value):
        self.add_first(value)
        self.tail = self.tail.next  # the new node becomes the last one

    def remove_first(self):
        if self.tail is None:
            return None
        head = self.tail.next
        if head is self.tail:
            self.tail = None
        else:
            self.tail.next = head.next
        self.size -= 1
        return head.value

    def rotate(self):
        if self.tail:
            self.tail = self.tail.next

    def to_list(self):
        values = []
        if self.tail is None:
            return values
        node = self.tail.next
        while True:
            values.append(node.value)
            node = node.next
            if node is self.tail.next:  # back at the head
                return values

ring = CircularLinkedList()
ring.add_last("B")
ring.add_last("C")
ring.add_first("A")
print(*ring.to_list())  # A B C
ring.rotate()
print(*ring.to_list())  # B C A
print(ring.remove_first(), *ring.to_list())  # B C A
```

> **Interactive animation:** `code n3-run`

### Operations and Transformations

<a id="5-doubly-and-circular-linked-lists-op1"></a>

#### Q1. Insert a Node Just Before the Tail

<a id="5-doubly-and-circular-linked-lists-op1-rewire-four-pointers"></a>

##### 1. Rewire Four Pointers **T(1), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/* * ALGORITHM EXPLANATION:
 * 1. Identify the 'current previous' node: Find the node that is currently immediately before the tail (tail.prev).
 * 2. Link New Node Forward: Set the 'next' pointer of the new node to point to the tail.
 * 3. Link New Node Backward: Set the 'prev' pointer of the new node to point to the 'current previous' node.
 * 4. Update Previous Node: Change the 'next' pointer of the 'current previous' node to point to the new node.
 * 5. Update Tail Node: Change the 'prev' pointer of the tail to point to the new node.
 * 6. Return Head: Return the head of the list (which remains unchanged unless the list was empty or head was tail, which isn't the case here).
 */

function insertNodeBeforeTail(head, tail, newNode) {
    // Identify the node currently situated just before the tail
    const prevNode = tail.prev;

    // Set the new node's next pointer to the tail
    newNode.next = tail;

    // Set the new node's previous pointer to the node we identified as prevNode
    newNode.prev = prevNode;

    // Update the prevNode's next pointer to point to our new node
    prevNode.next = newNode;

    // Update the tail's previous pointer to point to our new node
    tail.prev = newNode;

    // Return the head of the list to maintain reference
    return head;
}

// Initializing the head node
const head = { value: 1, next: { value: 3, next: null, prev: null }, prev: null };

// Setting up the linked list
const tail = head.next; // The node with value 3 is the tail
tail.prev = head;       // Ensure the tail points back to the head

// Create the new node to insert
const newNode = { value: 2, next: null, prev: null };

// Execute insertion
const updatedHead = insertNodeBeforeTail(head, tail, newNode);

/*
 * TEST OUTPUTS (Structure Visualization):
 * Original: [1] <==> [3]
 * Inserted [2] before [3]
 * Updated:  [1] <==> [2] <==> [3]
 */

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.value); return out; };
console.log(show(updatedHead));  // [ 1, 2, 3 ]

// Time Complexity : O(1)
// Time Complexity Explanation : Performs four direct pointer assignments using tail.prev (newNode.next, newNode.prev, prevNode.next, tail.prev) in constant time independent of list length.
// Space Complexity : O(1)
// Space Complexity Explanation : Requires only one local variable (prevNode) and allocates no extra nodes or data structures.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None
        self.prev = None

def insert_before_tail(head, tail, new_node):
    prev_node = tail.prev
    new_node.next, new_node.prev = tail, prev_node
    prev_node.next = new_node
    tail.prev = new_node
    return head

head, tail = Node(1), Node(3)
head.next, tail.prev = tail, head
insert_before_tail(head, tail, Node(2))
print(head.value, head.next.value, head.next.next.value)  # 1 2 3
print(tail.value, tail.prev.value, tail.prev.prev.value)  # 3 2 1

# Time Complexity : O(1)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t42-q02`

<a id="5-doubly-and-circular-linked-lists-op2"></a>

#### Q2. Delete a Node From a Doubly Linked List

<a id="5-doubly-and-circular-linked-lists-op2-rewire-both-neighbours"></a>

##### 1. Rewire Both Neighbours **T(1), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION:
 * ----------------------
 * This code demonstrates how to delete a specific node from a Doubly Linked List.
 *
 * A Doubly Linked List node contains pointers to both the next node and the previous node.
 * To delete a node ('nodeToDelete'), we need to "bridge the gap" between its neighbors:
 *
 * 1. Identify the 'prevNode' (the node immediately before the one to be deleted).
 * 2. Identify the 'nextNode' (the node immediately after the one to be deleted).
 * 3. Update 'prevNode.next' to point directly to 'nextNode', skipping 'nodeToDelete'.
 * 4. Update 'nextNode.prev' to point directly to 'prevNode', skipping 'nodeToDelete'.
 *
 * Note: This specific implementation assumes 'nodeToDelete' is not the head (prev is null)
 * or the tail (next is null), as it accesses properties on prev/next without null checks.
 */

// Function to delete a node from a doubly linked list
function deleteNode(nodeToDelete) {
    // Store a reference to the node preceding the target node
    const prevNode = nodeToDelete.prev;

    // Store a reference to the node following the target node
    const nextNode = nodeToDelete.next;

    // Update the previous node's 'next' pointer to skip the node we are deleting
    prevNode.next = nextNode;

    // Update the next node's 'prev' pointer to skip the node we are deleting
    nextNode.prev = prevNode;
}

// Manually constructing the head node with value 1
// It points to a second node (value 2), which points to a third node (value 3)
const head = { value: 1, next: { value: 2, next: { value: 3, next: null, prev: null }, prev: null }, prev: null };

// Setting up the linked list
// Create a reference to the third node (tail) to easily set backward pointers
const tail = head.next.next;

// Link the tail (Node 3) back to Node 2
tail.prev = head.next;

// Link Node 2 back to the Head (Node 1)
head.next.prev = head;

// Link Node 3 back to Node 2 (Ensuring the manual structure in 'head' definition is fully connected)
head.next.next.prev = head.next;

// Log the initial state of the list before deletion

const nodeToDelete = head.next; // Node with value 2

// Execute the deletion function on the middle node
deleteNode(nodeToDelete);

const show = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.value); return out; };
console.log(show(head));  // [ 1, 3 ]

// Time Complexity : O(1)
// Time Complexity Explanation : Unlinks nodeToDelete directly via its neighbors (prevNode.next = nextNode and nextNode.prev = prevNode) in constant time without traversing the list.
// Space Complexity : O(1)
// Space Complexity Explanation : Maintains only two local pointer variables (prevNode and nextNode) in O(1) auxiliary memory.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None
        self.prev = None

def delete_node(node):
    # both neighbours skip the node
    if node.prev:
        node.prev.next = node.next
    if node.next:
        node.next.prev = node.prev
    node.next = node.prev = None

a, b, c = Node(1), Node(2), Node(3)
a.next, b.prev, b.next, c.prev = b, a, c, b
delete_node(b)
print(a.next.value, c.prev.value)  # 3 1

# Time Complexity : O(1)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t42-q03`

---

<a id="6-skip-lists"></a>

## 6. Skip Lists

### Theory

- **Search** `O(log N) average` <!-- great -->
- **Insert or delete** `O(log N) average` <!-- great -->
- **Read in sorted order** `O(N)` <!-- ok -->
- **Worst case, very unlikely** `O(N)` <!-- bad -->

A **skip list** is a sorted linked list with **express lanes**. A normal sorted list must be walked node by node. The lanes above it skip many nodes at once, so a search takes `O(log N)` steps on average, like in a balanced search tree.

1. **Level 0** holds all values in sorted order.
2. **Each higher level** holds about half of the values of the level below.
3. **A search** starts at the top left. It goes right while the next value is still smaller, then one level down.
4. **Chance keeps it balanced.** For every new value a coin decides how many levels it gets. No rotations are needed.
5. **The invariant**: a value on level `k` is also on all levels below `k`.

```text
level 2   head ----------------> 30 ----------------> end
level 1   head ------> 20 -----> 30 ------> 50 -----> end
level 0   head -> 10 -> 20 -> 30 -> 40 -> 50 -> 60 -> end

search 50
level 2   head -> 30, then the end: go down
level 1   next is 50, not smaller: go down
level 0   30 -> 40, next is 50: found
```

<a id="6-skip-lists-skip-list-or-balanced-tree"></a>

#### Skip list or balanced tree?

1. **Skip list**: much shorter code, and a range of values is read by walking along level 0. Redis uses it for its sorted sets.
2. **Balanced tree**: `O(log N)` is guaranteed, not only likely.
3. **Memory**: with a fair coin, a node has two references on average.

> **Warning**
>
> Before you insert or delete, remember the last node **on every level**. If you change only level 0, the upper lanes lead to the wrong nodes.

### Implementation

<a id="6-skip-lists-q1"></a>

#### Q1. Skip List: Insert, Search, Delete

Keep numbers sorted in linked lists so that searching, inserting and deleting take `O(log N)` on average.

**How it works**

1. Every node has an array `next`. `next[0]` leads to the next node on the ground level, `next[1]` to the next node one level higher, and so on.
2. `pathTo(value)` starts at the highest level. It walks right while the next value is smaller, then goes one level down. On each level it remembers the last node before the place of `value`.
3. **Insert**: throw a coin to choose the height of the new node. Then connect it on each of its levels, right behind the remembered nodes.
4. **Delete**: on each level, let the remembered node jump over the deleted one.
5. The ground level is a normal sorted list, so a range of values can be read by walking right.

<a id="6-skip-lists-q1-walk-right-then-down"></a>

##### 1. Walk Right, Then Down **T(log N) average, S(N)**

```javascript
class SkipNode {
    constructor(value, height) {
        this.value = value;
        this.next = new Array(height).fill(null); // one reference per level
    }
}

class SkipList {
    constructor(maxHeight = 16) {
        this.maxHeight = maxHeight;
        this.head = new SkipNode(-Infinity, maxHeight);
    }
    // the last node before value, for each level
    pathTo(value) {
        const path = new Array(this.maxHeight);
        let node = this.head;
        for (let level = this.maxHeight - 1; level >= 0; level--) {
            while (node.next[level] && node.next[level].value < value) node = node.next[level];
            path[level] = node;
        }
        return path;
    }
    has(value) {
        return this.pathTo(value)[0].next[0]?.value === value;
    }
    insert(value) {
        const path = this.pathTo(value);
        if (path[0].next[0]?.value === value) return false; // no duplicates
        let height = 1;
        while (height < this.maxHeight && Math.random() < 0.5) height++; // throw a coin
        const node = new SkipNode(value, height);
        for (let level = 0; level < height; level++) {
            node.next[level] = path[level].next[level];
            path[level].next[level] = node;
        }
        return true;
    }
    delete(value) {
        const path = this.pathTo(value);
        const node = path[0].next[0];
        if (!node || node.value !== value) return false;
        for (let level = 0; level < node.next.length; level++) path[level].next[level] = node.next[level];
        return true;
    }
    // all values from low to high, both included
    range(low, high) {
        const values = [];
        let node = this.pathTo(low)[0].next[0];
        while (node && node.value <= high) {
            values.push(node.value);
            node = node.next[0];
        }
        return values;
    }
}

const list = new SkipList();
[50, 10, 40, 20, 30].forEach((value) => list.insert(value));
console.log(list.range(0, 100).join(" "));  // 10 20 30 40 50
console.log(list.has(40), list.has(45), list.insert(20));  // true false false
console.log(list.delete(30), list.delete(30));  // true false
console.log(list.range(15, 45).join(" "));  // 20 40
```

```python
import random

class SkipNode:
    def __init__(self, value, height):
        self.value = value
        self.next = [None] * height  # one reference per level

class SkipList:
    def __init__(self, max_height=16):
        self.max_height = max_height
        self.head = SkipNode(float("-inf"), max_height)

    # the last node before value, for each level
    def path_to(self, value):
        path = [None] * self.max_height
        node = self.head
        for level in range(self.max_height - 1, -1, -1):
            while node.next[level] and node.next[level].value < value:
                node = node.next[level]
            path[level] = node
        return path

    def has(self, value):
        node = self.path_to(value)[0].next[0]
        return node is not None and node.value == value

    def insert(self, value):
        path = self.path_to(value)
        after = path[0].next[0]
        if after and after.value == value:
            return False  # no duplicates
        height = 1
        while height < self.max_height and random.random() < 0.5:  # throw a coin
            height += 1
        node = SkipNode(value, height)
        for level in range(height):
            node.next[level] = path[level].next[level]
            path[level].next[level] = node
        return True

    def delete(self, value):
        path = self.path_to(value)
        node = path[0].next[0]
        if node is None or node.value != value:
            return False
        for level in range(len(node.next)):
            path[level].next[level] = node.next[level]
        return True

    # all values from low to high, both included
    def range(self, low, high):
        values = []
        node = self.path_to(low)[0].next[0]
        while node and node.value <= high:
            values.append(node.value)
            node = node.next[0]
        return values

numbers = SkipList()
for value in [50, 10, 40, 20, 30]:
    numbers.insert(value)
print(*numbers.range(0, 100))  # 10 20 30 40 50
print(numbers.has(40), numbers.has(45), numbers.insert(20))  # True False False
print(numbers.delete(30), numbers.delete(30))  # True False
print(*numbers.range(15, 45))  # 20 40
```

> **Interactive animation:** `code n21-run`

---

<a id="7-stacks"></a>

## 7. Stacks

### Theory

- **Push, pop, peek** `O(1)` <!-- great -->
- **Order** `last in, first out` <!-- ok -->
- **Extra space** `O(N)` <!-- ok -->
- **Reach the bottom** `O(N)` <!-- bad -->

A **stack** is a list that you may touch at one end only, called the **top**. You add at the top, you remove from the top, and everything below has to wait. That sounds like a restriction, but it is the whole point: a stack always answers the question "**what is the most recent thing that is still open?**" in constant time.

1. **Push** puts a new element on the top.
2. **Pop** takes the top element away and returns it.
3. **The order** that follows is **LIFO**: last in, first out. The newest element leaves first, the oldest one leaves last.
4. **The invariant**: from bottom to top, the elements stand in the order in which they arrived. So the top is always the newest element that has not been removed yet.

<a id="7-stacks-the-four-operations-and-their-cost"></a>

#### The four operations and their cost

1. **push(x)**, `O(1)`: add `x` on the top.
2. **pop()**, `O(1)`: remove the top element and return it.
3. **peek()**, `O(1)`: return the top element and leave it in place.
4. **isEmpty()**, `O(1)`: tell whether there is anything left.

All four work at one end, so nothing has to be shifted, no matter how many elements lie below. In JavaScript and Python a plain array or list is already a stack: use `push` / `append`, `pop`, and read the last element for peek. (Now and then the array has to grow and copy itself, so a push is strictly speaking `O(1)` **on average over many pushes**. In interviews you say `O(1)`.)

```text
operation   returns   stack (top on the right)
push(3)               3
push(8)               3 8
push(5)               3 8 5
peek()      5         3 8 5
pop()       5         3 8
pop()       8         3
isEmpty()   false     3
```

> **Diagram:** `st-lifo` — The Last Value In Is the First Value Out. push 3, push 8, push 5, then pop returns 5 and pop returns 8; 3 was first in and is still at the bottom.

```javascript
// Push everything, then pop everything: the order is reversed
function reverseWithStack(items) {
    const stack = [];
    for (const item of items) {
        // the newest item is always on top
        stack.push(item);
    }
    const reversed = [];
    while (stack.length > 0) {
        // the item that came last leaves first
        reversed.push(stack.pop());
    }
    return reversed;
}

console.log(reverseWithStack([3, 8, 5]));  // [ 5, 8, 3 ]
```

```python
# Push everything, then pop everything: the order is reversed
def reverse_with_stack(items):
    stack = []
    for item in items:
        # the newest item is always on top
        stack.append(item)
    reversed_items = []
    while stack:
        # the item that came last leaves first
        reversed_items.append(stack.pop())
    return reversed_items

print(reverse_with_stack([3, 8, 5]))  # [5, 8, 3]
```

> **Interactive animation:** `code 08-c1`

<a id="7-stacks-what-lifo-is-good-for"></a>

#### What LIFO is good for

1. **Nested structures.** In `(a(b)c)` the group that opened last must close first. A stack hands you exactly that group, so you deal with the inside before the outside. This covers matching brackets and expressions with parentheses.
2. **Reversing.** Push a sequence, pop it again, and it comes out backward, as in the animation above.
3. **Replacing recursion.** Recursive calls are kept on a stack by the language. If you manage that stack yourself, you can write the same algorithm as a loop.
4. **Remembering the previous survivor.** When elements can cancel each other, the top is the nearest element that has not been cancelled.
5. **Monotonic stacks.** A stack that is kept sorted on purpose answers "next larger" and "previous smaller" questions in one pass.

<a id="7-stacks-the-call-stack-recursion-is-a-stack"></a>

#### The call stack: recursion is a stack

1. Each function call pushes a **frame**: the parameters, the local variables, and the address where the caller has to continue.
2. If that function calls another one, a new frame goes on top. Only the top frame is running; all others wait.
3. When a function returns, its frame is popped, and control goes back to the frame below, exactly where it stopped.
4. LIFO is what makes this correct: the function that was called last must finish before its caller can go on. This is how operating systems and language runtimes manage nested and recursive calls, and it is the most common stack in the real world.
5. The two versions below do the same work. The first uses the hidden call stack, the second uses a visible one. The second one also avoids a "stack overflow" for deep recursion, because your own stack can grow much larger than the call stack.

> **Diagram:** `st-call-stack` — Each Call Waits Until the Call Above It Returns. main calls order(), which calls price(), which calls tax(). tax returns first, then price, then order.

```javascript
// The same product, once with the call stack and once with our own stack
function factorialRecursive(n) {
    if (n <= 1) return 1;
    // this call waits on the call stack until the smaller one returns
    return n * factorialRecursive(n - 1);
}

function factorialIterative(n) {
    const stack = [];
    while (n > 1) {
        // going down: remember the waiting factor
        stack.push(n);
        n--;
    }
    let result = 1;
    // coming back: the call that waited last finishes first
    while (stack.length > 0) result *= stack.pop();
    return result;
}

console.log([factorialRecursive(4), factorialIterative(4)]);  // [ 24, 24 ]
```

```python
# The same product, once with the call stack and once with our own stack
def factorial_recursive(n):
    if n <= 1:
        return 1
    # this call waits on the call stack until the smaller one returns
    return n * factorial_recursive(n - 1)

def factorial_iterative(n):
    stack = []
    while n > 1:
        # going down: remember the waiting factor
        stack.append(n)
        n -= 1
    result = 1
    # coming back: the call that waited last finishes first
    while stack:
        result *= stack.pop()
    return result

print([factorial_recursive(4), factorial_iterative(4)])  # [24, 24]
```

> **Interactive animation:** `code 08-c2`

> **Analogy** 🍽️
>
> **Picture it — plates in a cupboard**
>
> You put clean plates on the top of the pile and you take the plate you need from the top. The plate at the bottom is out of reach until you have lifted all the others. Nobody numbers the plates, and yet the order is perfectly known: the one you put down last is the one you get first.
>
> On paper, draw a box that is open at the top, next to the input. Move a finger along the input, write each pushed value on top of the box, and cross it out when it is popped. When a solution is wrong, the box shows you where: at the first moment it holds something that no longer fits your one-sentence meaning.

- **Strength — Constant time.** Push, pop and peek never depend on how many elements are stored.
- **Strength — Matches nesting.** The innermost open item is always on top, so nested input needs no special search.
- **Strength — One pass.** Many `O(N^2)` "look back" or "look ahead" loops become `O(N)`, because each element is pushed and popped at most once.
- **Weakness — One door.** You cannot read or remove an element in the middle or at the bottom without popping what lies above it.
- **Weakness — Extra memory.** In the worst case everything waits on the stack, for example `"(((((("`, and that is `O(N)` space.

> **Tip**
>
> Decide early **what to store**. If you will need a position or a distance later, push the **index** instead of the value, because the index gives you the value but not the other way round.

> **Warning**
>
> `pop` on an empty stack returns `undefined` in JavaScript and raises an error in Python. Both hide the same bug: the check for an empty stack is missing. Test an input that starts with a closing item, such as `")("`.

### Implementation

<a id="7-stacks-q1"></a>

#### Q1. Stack on a Fixed-Size Array

<a id="7-stacks-q1-fixed-capacity-array-stack"></a>

##### 1. Fixed-Capacity Array Stack **T(1), S(1)**

```javascript
// Input 1 : stack.size()
// Output 1 : 6
//
// Input 2 : stack.pop()
// Output 2 : 60

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Stack {
  constructor() {
    this.array = new Array(8); // Array to hold stack elements
    this.length = 0; // Current length of the stack
    this.topIndex = -1; // Index of the top element
  }

  push(element) {
    if (this.topIndex === this.array.length - 1) {
      return;
    }

    this.topIndex++; // Increment topIndex
    this.array[this.topIndex] = element; // Add element to the top of the stack
    this.length++;
  }

  pop() {
    if (this.topIndex === -1) {
      return null;
    }

    const poppedElement = this.array[this.topIndex]; // Get the top element
    this.topIndex--; // Decrement topIndex
    this.length--; // Decrease the length of the stack
    return poppedElement; // Return the popped element
  }

  peek() {
    if (this.topIndex === -1) {
      return null;
    }

    return this.array[this.topIndex]; // Return the top element without removing it
  }

  size() {
    return this.length; // Return the current length of the stack
  }

  isEmpty() {
    return this.length === 0; // Check if the stack is empty
  }

  display() {
    if (this.isEmpty()) {
      return;
    }

    for (let i = 0; i <= this.topIndex; i++) {
      process.stdout.write(this.array[i] + " ");
    }
  }
}

const stack = new Stack();
stack.push(10);
stack.push(20);
stack.push(30);
stack.push(40);
stack.push(50);
stack.push(60);
stack.display(); // 10 20 30 40

// Test Case 1 : console.log(stack.size()); // Expected: 6
// Test Case 2 : console.log(stack.pop()); // Expected: 60

// Time Complexity : O(1) per stack operation; O(N) for display()
// Time Complexity Explanation : push, pop, peek, size, and isEmpty each read or update this.array[this.topIndex] and this.length in O(1) time; display() loops from i = 0 to this.topIndex in O(N) time for N stored items (at most 8).
// Space Complexity : O(1) (fixed capacity C = 8)
// Space Complexity Explanation : Allocates a fixed-capacity array this.array of length 8 plus scalar fields this.length and this.topIndex (O(1) fixed memory, or O(C) for capacity C, with O(1) auxiliary space per operation).
```

```python
# Input 1 : stack.size()
# Output 1 : 6
#
# Input 2 : stack.pop()
# Output 2 : 60

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Stack:
    def __init__(self, capacity=8):
        self.array = [None] * capacity  # the size never changes
        self.top = -1  # index of the newest element

    def push(self, value):
        if self.top == len(self.array) - 1:
            raise OverflowError("Stack is full")
        self.top += 1
        self.array[self.top] = value

    def pop(self):
        if self.is_empty():
            raise IndexError("Stack is empty")
        value = self.array[self.top]
        self.array[self.top] = None
        self.top -= 1
        return value

    def peek(self):
        return None if self.is_empty() else self.array[self.top]

    def is_empty(self):
        return self.top == -1

    def size(self):
        return self.top + 1

stack = Stack()
for value in [10, 20, 30, 40, 50, 60]:
    stack.push(value)
print(stack.size())  # 6
print(stack.pop())  # 60
print(stack.peek())  # 50

# Time Complexity : O(1) per stack operation; O(N) for display()
# Space Complexity : O(1) (fixed capacity C = 8)
```

> **Interactive animation:** `my-t35-q01`

<a id="7-stacks-q2"></a>

#### Q2. Stack on a Dynamic Array

<a id="7-stacks-q2-dynamic-array-stack"></a>

##### 1. Dynamic Array Stack **T(1), S(N)**

```javascript
// Input 2 : stack.size()
// Output 2 : 6

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Stack {
  constructor() {
    this.array = []; // Initialize an empty array to hold stack elements
    this.length = 0; // Current length of the stack
    this.topIndex = -1; // Index of the top element
  }

  push(element) {
    this.array.push(element); // Add element to the end of the array
    this.topIndex++; // Increment topIndex
    this.length++; // Increase the length of the stack
  }

  pop() {
    if (this.isEmpty()) {
      return null; // Return null if stack is empty
    }
    const poppedElement = this.array.pop(); // Remove the last element from the array
    this.topIndex--; // Decrement topIndex
    this.length--; // Decrease the length of the stack
    return poppedElement; // Return the popped element
  }

  peek() {
    if (this.isEmpty()) {
      return null; // Return null if stack is empty
    }
    return this.array[this.topIndex]; // Return the last element in the array
  }

  size() {
    return this.length; // Return the current length of the stack
  }

  isEmpty() {
    return this.length === 0; // Check if the stack is empty
  }

  display() {
    if (this.isEmpty()) {
      return;
    }
  }
}

const stack = new Stack();
stack.push(10);
stack.push(20);
stack.push(30);
stack.push(40);
stack.push(50);
stack.push(60);
stack.display(); // 10 20 30 40

// Test Case 2 : console.log(stack.size()); // Expected: 6

// Time Complexity : O(1) amortized for push; O(1) for pop, peek, size, and isEmpty
// Time Complexity Explanation : this.array.push() runs in amortized O(1) time across dynamic array growth, while pop(), peek(), size(), isEmpty(), and the no-op display() check each execute in O(1) worst-case time.
// Space Complexity : O(N)
// Space Complexity Explanation : The dynamic array this.array stores all N pushed elements in O(N) space, alongside O(1) scalar fields this.length and this.topIndex (O(1) extra memory per query operation).
```

```python
# Input 2 : stack.size()
# Output 2 : 6

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Stack:
    def __init__(self):
        self.array = []  # a Python list grows when it is full

    def push(self, value):
        self.array.append(value)

    def pop(self):
        if self.is_empty():
            raise IndexError("Stack is empty")
        return self.array.pop()

    def peek(self):
        return None if self.is_empty() else self.array[-1]

    def is_empty(self):
        return len(self.array) == 0

    def size(self):
        return len(self.array)

stack = Stack()
for value in [10, 20, 30, 40, 50, 60]:
    stack.push(value)
print(stack.size())  # 6
print(stack.pop())  # 60
print(stack.peek())  # 50

# Time Complexity : O(1) amortized for push; O(1) for pop, peek, size, and isEmpty
# Space Complexity : O(N)
```

> **Interactive animation:** `my-t35-q02`

<a id="7-stacks-q3"></a>

#### Q3. Stack on a Linked List

<a id="7-stacks-q3-push-and-pop-at-the-head"></a>

##### 1. Push and Pop at the Head **T(1), S(N)**

```javascript
// Input 1 : stack.peek()
// Output 1 : 20
//
// Input 2 : stack.pop()
// Output 2 : 20 (Stack: [10])

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * STACK DATA STRUCTURE (LINKED LIST IMPLEMENTATION)
 * * Algorithm:
 * 1. Push: Create a new node. Set its 'next' to the current head.
 * Update head to this new node. (Insertion at the beginning)
 * 2. Pop: Store the current head value. Update head to head.next.
 * Return the stored value. (Deletion from the beginning)
 * 3. Peek: Return the value of the head node without removing it.
 * 4. isEmpty: Check if the head is null.
 */

class Node {
    constructor(data) {
        this.data = data; // Store the actual value
        this.next = null; // Reference to the next node in the stack
    }
}

class Stack {
    constructor() {
        this.head = null; // The 'top' of the stack, initially empty
    }

    // Add an item to the top of the stack
    push(data) {
        const newNode = new Node(data); // Create a new container for the data
        newNode.next = this.head;       // Point the new node to the current top
        this.head = newNode;            // Make the new node the new top (head)
    }

    // Remove and return the top item from the stack
    pop() {
        if (this.isEmpty()) {           // Check if there is anything to remove
            return null;
        }
        const poppedNode = this.head;   // Reference the current top node
        this.head = this.head.next;     // Move the head to the next node down
        return poppedNode.data;         // Return the value of the removed node
    }

    // Look at the top item without removing it
    peek() {
        // Return head's data if it exists, otherwise return null
        return this.isEmpty() ? null : this.head.data;
    }

    // Utility to check if the stack is empty
    isEmpty() {
        return this.head === null;      // If head is null, the stack has no nodes
    }
}

const stack = new Stack();
stack.push(10);              // Stack: [10]
stack.push(20);              // Stack: [20 -> 10]

// Test Case 1 : console.log(stack.peek()); // Expected: 20
// Test Case 2 : console.log(stack.pop()); // Expected: 20 (Stack: [10])

// Time Complexity : O(1) per operation
// Time Complexity Explanation : push inserts a new Node at this.head, pop advances this.head to this.head.next, and peek/isEmpty inspect this.head—all in worst-case O(1) time without array reallocations.
// Space Complexity : O(N)
// Space Complexity Explanation : Maintains one linked-list Node per stored element for O(N) total memory across N items, while each individual push, pop, peek, or isEmpty call uses O(1) auxiliary space.
```

```python
# Input 1 : stack.peek()
# Output 1 : 20
#
# Input 2 : stack.pop()
# Output 2 : 20 (Stack: [10])

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, next=None):
        self.data = data
        self.next = next

class Stack:
    def __init__(self):
        self.head = None  # the head of the list is the top
        self.length = 0

    def push(self, data):
        self.head = Node(data, self.head)
        self.length += 1

    def pop(self):
        if self.head is None:
            raise IndexError("Stack is empty")
        data = self.head.data
        self.head = self.head.next
        self.length -= 1
        return data

    def peek(self):
        return self.head.data if self.head else None

    def size(self):
        return self.length

stack = Stack()
stack.push(10)
stack.push(20)
print(stack.peek())  # 20
print(stack.pop())  # 20
print(stack.size())  # 1

# Time Complexity : O(1) per operation
# Space Complexity : O(N)
```

> **Interactive animation:** `adv-t32-q01`

<a id="7-stacks-q4"></a>

#### Q4. Monotonic Stack

Build a stack whose values never grow from bottom to top. When a value is pushed, report the nearest **larger or equal** value before it.

**How it works**

1. Before a push, remove all smaller values from the top. They stand behind the new, larger value and can never be an answer again.
2. What is on top afterwards is the nearest value to the left that is not smaller. If the stack is empty, there is none.
3. One push can remove many values. But each value is pushed once and removed at most once, so `N` pushes cost `O(N)` together.
4. Turn the comparison round, and the stack finds the nearest smaller value.
5. It is the structure behind "next greater element", "daily temperatures" and "largest rectangle in a histogram".

<a id="7-stacks-q4-remove-smaller-values-before-each-push"></a>

##### 1. Remove Smaller Values Before Each Push **T(1) amortised, S(N)**

```javascript
class MonotonicStack {
    constructor() {
        this.items = [];
    }
    // returns the nearest value before it that is not smaller, or null
    push(value) {
        while (this.items.length > 0 && this.items.at(-1) < value) this.items.pop();
        const nearest = this.items.length > 0 ? this.items.at(-1) : null;
        this.items.push(value);
        return nearest;
    }
    pop() {
        return this.items.pop() ?? null;
    }
    peek() {
        return this.items.at(-1) ?? null;
    }
}

const stack = new MonotonicStack();
console.log([7, 3, 5, 4, 9, 6].map((value) => stack.push(value) ?? "none").join(" "));  // none 7 7 5 none 9
console.log(stack.items.join(" "));  // 9 6
console.log(stack.pop(), stack.peek());  // 6 9
```

```python
class MonotonicStack:
    def __init__(self):
        self.items = []

    # returns the nearest value before it that is not smaller, or None
    def push(self, value):
        while self.items and self.items[-1] < value:
            self.items.pop()
        nearest = self.items[-1] if self.items else None
        self.items.append(value)
        return nearest

    def pop(self):
        return self.items.pop() if self.items else None

    def peek(self):
        return self.items[-1] if self.items else None

stack = MonotonicStack()
nearest = [stack.push(value) for value in [7, 3, 5, 4, 9, 6]]
print(*["none" if value is None else value for value in nearest])  # none 7 7 5 none 9
print(*stack.items)  # 9 6
print(stack.pop(), stack.peek())  # 6 9
```

> **Interactive animation:** `code n34-run`

### Operations and Transformations

<a id="7-stacks-op1"></a>

#### Q1. Sort a Stack With Another Stack

<a id="7-stacks-op1-auxiliary-stack"></a>

##### 1. Auxiliary Stack **T(N^2), S(N)**

```javascript
// Input 1 : A = [5, 4, 3, 2, 1]
// Output 1 : [1, 2, 3, 4, 5]
//
// Input 2 : A = [5, 17, 100, 11]
// Output 2 : [5, 11, 17, 100]

// Constraints
// 1 <= A.length <= 5000
// 0 <= A[i] <= 10^9

// solution
/**
 * ALGORITHM: Monotonic Stack Sorting
 * ---------------------------------
 * 1. Initialize an empty auxiliary stack (aux).
 * 2. While the input stack is not empty:
 * a. Pop the top element (tmp) from input.
 * b. While aux is not empty AND the top of aux is greater than tmp:
 * - Pop the top of aux and push it back onto input.
 * c. Push tmp onto aux.
 * 3. Once input is empty, aux will contain all elements in ascending order.
 * * Time Complexity: O(n^2) - In the worst case (ascending bottom-to-top, largest on top),
 * every element is moved multiple times.
 * Space Complexity: O(n)  - To store the auxiliary stack.
 */

/**
 * Sorts the input stack (given as an array, top = end of array)
 * using only one auxiliary stack.
 *
 * @param {number[]} input
 * @returns {number[]} the sorted stack (ascending, bottom→top)
 */
function sortStack(input) {
    // Initialize the auxiliary stack to hold sorted values
    const aux = [];

    // Move every element into aux in sorted order
    // Continue until the original input stack is empty
    while (input.length > 0) {
        // Take the top of input (the current element to be placed)
        const tmp = input.pop();

        // Shift larger elements back to input so we can insert tmp
        // This maintains the 'ascending' property of the aux stack
        while (aux.length > 0 && aux[aux.length - 1] > tmp) {
            // Move elements that are out of order back to the source stack
            input.push(aux.pop());
        }

        // Place the current element into its correct sorted position in aux
        aux.push(tmp);
    }

    // aux now contains the elements sorted in ascending order
    // (bottom = aux[0], top = aux[aux.length-1])
    // Return the fully sorted auxiliary stack
    return aux;
}

// Test Case 1 : console.log(sortStack([5, 4, 3, 2, 1])); // Expected: [1, 2, 3, 4, 5]
// Test Case 2 : console.log(sortStack([5, 17, 100, 11])); // Expected: [5, 11, 17, 100]

// Time Complexity : O(N^2)
// Time Complexity Explanation : In the worst case (when larger values sit nearer the top/end of input, such as [1, 2, ..., N]), each smaller tmp forces all larger elements in aux back onto input and back again, taking O(N^2) time (O(N) best-case when smallest is on top).
// Space Complexity : O(N)
// Space Complexity Explanation : Allocates the aux array of size N to accumulate and return the sorted stack while draining input in-place, plus O(1) scalar variable tmp.
```

```python
# Input 1 : A = [5, 4, 3, 2, 1]
# Output 1 : [1, 2, 3, 4, 5]
#
# Input 2 : A = [5, 17, 100, 11]
# Output 2 : [5, 11, 17, 100]

# Constraints
# 1 <= A.length <= 5000
# 0 <= A[i] <= 10^9

# solution

def sortStack(input):
    aux = []
    while (len(input) > 0):
        tmp = input.pop()
        while ((len(aux) > 0) and (aux[(len(aux) - 1)] > tmp)):
            input.append(aux.pop())
        aux.append(tmp)
    return aux

# Test Case 1 : print(sortStack([5, 4, 3, 2, 1])); // Expected: [1, 2, 3, 4, 5]
# Test Case 2 : print(sortStack([5, 17, 100, 11])); // Expected: [5, 11, 17, 100]

# Time Complexity : O(N^2)
# Time Complexity Explanation : When input has larger elements above smaller ones (e.g., [1, 2, ..., N] with top at the end), inserting the k-th element shifts up to k - 1 elements from aux back to input and re-pops them, taking O(N^2) worst-case time (O(N) best-case).
# Space Complexity : O(N)
# Space Complexity Explanation : Allocates the aux stack list that ultimately holds and returns all N sorted elements (total elements across input and aux combined never exceeds N, with O(1) extra scalar tmp).
```

> **Interactive animation:** `adv-t32-q10`

---

<a id="8-queues-and-deques"></a>

## 8. Queues and Deques

### Theory

<a id="8-queues-and-deques-queue-definition"></a>

#### Queue Definition

- FIFO (First In, First Out) data structure.
- Operations: `enqueue(x)` (insert at rear) `O(1)`, `dequeue()` (remove from front) `O(1)`, `front()` `O(1)`, `isEmpty()` `O(1)`, `size()` `O(1)`.
- Space Complexity: `O(N)` to store `N` queued elements (`O(1)` auxiliary space per individual operation).
- Implementable via circular arrays, two-pointer arrays, or singly linked lists with `head` and `tail` pointers.

> **Diagram:** `dm88-queue-linked-list` — Queue (FIFO) — Leave From the Head, Join at the Tail.

<a id="8-queues-and-deques-two-relatives-queue-and-deque"></a>

#### Two relatives: queue and deque

1. A **queue** works like a line of people: you join at the back and are served at the front. The order is **FIFO**, first in, first out. The two operations are **enqueue** (add at the back) and **dequeue** (remove at the front).
2. A **deque** (double-ended queue, spoken "deck") lets you add and remove at **both** ends in `O(1)`. It can act as a stack, as a queue, or as both at once.
3. The three differ only in **where** you may add and remove. Choose by asking which element must be reachable: the newest (stack), the oldest (queue), or both (deque).
4. **Python** has `collections.deque`. **JavaScript** has none, and `array.shift()` moves all remaining elements, so it costs `O(N)`. For large inputs keep a `head` index instead of shifting; Q1 shows how.

> **Diagram:** `st-queue-deque` — Three Structures, Three Sets of Doors. Stack: in and out at the top. Queue: in at the back, out at the front. Deque: in and out at both ends.

<a id="8-queues-and-deques-queue-deque-complexity-patterns"></a>

#### Queue & Deque Complexity Patterns

1. **Circular Array / Two-Pointer Array / Linked List Queue (`head` & `tail`)**: All core operations (`enqueue`, `dequeue`, `front`, `isEmpty`, `size`) run in `O(1)` time and `O(1)` auxiliary space (`O(N)` storage for `N` items). By contrast, calling naive `Array.shift()` (JS) or `list.pop(0)` (Python) shifts all remaining items in `O(N)` time per dequeue.
2. **Queue using Stack (Pop-Efficient / Eager Reversal)**: `enqueue` pours all `N` elements into a temporary stack and back in `O(N)` time and `O(N)` auxiliary space so that `dequeue` and `front` run in `O(1)` worst-case time.
3. **Doubly Ended Queue (Deque via Doubly Linked List)**: Supports `O(1)` insertion and deletion at both front and rear (`enqueueFront`, `enqueueRear`, `dequeueFront`, `dequeueRear`, `front`, `rear`) using `O(N)` node storage.

> **Diagram:** `th-circular-queue` — Circular Queue — The End Wraps Around to the Start.

### Implementation

<a id="8-queues-and-deques-q1"></a>

#### Q1. Queue Implementation

<a id="8-queues-and-deques-q1-array-with-a-moving-front"></a>

##### 1. Array With a Moving Front **T(1), S(N)**

```javascript
// Input 1 : queue.size()
// Output 1 : 2
//
// Input 2 : queue.front()
// Output 2 : 1

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// To implement a Queue with O(1) time complexity for enqueue, dequeue, front, isEmpty, and size using JavaScript,
// we can use a two-pointer indexing strategy (head and tail indices).
// This avoids the O(n) cost of Array.prototype.shift().
class Queue {
  constructor() {
    this.items = []; // Array to hold queue elements
    this.head = 0; // index for front
    this.tail = 0; // index for end
  }

  // Enqueue: O(1)
  enqueue(element) {
    this.items[this.tail] = element;
    this.tail++;
  }

  // Dequeue: O(1) using head pointer increment instead of shifting elements
  dequeue() {
    if (this.isEmpty()) return undefined;

    const item = this.items[this.head];
    delete this.items[this.head];
    this.head++;
    return item;
  }

  // Front: O(1)
  front() {
    return this.isEmpty() ? undefined : this.items[this.head];
  }

  // IsEmpty: O(1)
  isEmpty() {
    return this.size() === 0;
  }

  // Size: O(1)
  size() {
    return this.tail - this.head;
  }
}

const queue = new Queue();
queue.enqueue(1);
queue.enqueue(2);

// Test Case 1 : console.log(queue.size()); // Expected: 2
// Test Case 2 : console.log(queue.front()); // Expected: 1

// Time Complexity : O(1) per operation
// Time Complexity Explanation : enqueue, dequeue, front, isEmpty, and size each access this.items[head/tail] and increment head or tail in O(1) time without calling Array.shift().
// Space Complexity : O(N)
// Space Complexity Explanation : Stores N active elements in this.items (deleting dequeued entries at this.head) and uses O(1) auxiliary memory per method call.
```

```python
# Input 1 : queue.size()
# Output 1 : 2
#
# Input 2 : queue.front()
# Output 2 : 1

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
from collections import deque

class Queue:
    def __init__(self):
        self.items = deque()  # list.pop(0) would shift all elements

    def enqueue(self, value):
        self.items.append(value)

    def dequeue(self):
        if self.is_empty():
            raise IndexError("Queue is empty")
        return self.items.popleft()

    def front(self):
        return self.items[0] if self.items else None

    def is_empty(self):
        return len(self.items) == 0

    def size(self):
        return len(self.items)

queue = Queue()
queue.enqueue(1)
queue.enqueue(2)
print(queue.size())  # 2
print(queue.front())  # 1
print(queue.dequeue(), queue.dequeue(), queue.is_empty())  # 1 2 True

# Time Complexity : O(1) per operation
# Space Complexity : O(N)
```

<a id="8-queues-and-deques-q1-singly-linked-list-with-a-tail-pointer"></a>

##### 2. Singly Linked List With a Tail Pointer **T(1), S(N)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class Queue {
    constructor() {
        this.head = null;  // Front of the queue
        this.tail = null;  // End of the queue
        this.length = 0;
    }

    // Add an element to the end of the queue - O(1)
    enqueue(data) {
        const newNode = new Node(data);

        if (this.tail === null) {
            // Queue is empty - new node is both head and tail
            // Update the head pointer
            this.head = newNode;
            // Update the tail pointer
            this.tail = newNode;
        } else {
            // Add to the end
            this.tail.next = newNode;
            // Update the tail pointer
            this.tail = newNode;
        }

        this.length++;
        return true;
    }

    // Remove and return element from the front of the queue - O(1)
    dequeue() {
        if (this.isEmpty()) {
            throw new Error("Dequeue from empty queue");
        }

        const data = this.head.data;
        this.head = this.head.next;

        // If queue becomes empty, update tail
        if (this.head === null) {
            this.tail = null;
        }

        this.length--;
        return data;
    }

    // Return the first element without removing it - O(1)
    front() {
        if (this.isEmpty()) {
            throw new Error("Front from empty queue");
        }
        return this.head.data;
    }

    // Check if the queue is empty - O(1)
    isEmpty() {
        return this.head === null;
    }

    // Return the number of elements in the queue - O(1)
    size() {
        return this.length;
    }

    // Display all elements in the queue (for debugging) - O(N)
    display() {
        if (this.isEmpty()) {
            return;
        }

        let current = this.head;
        const elements = [];
        while (current) {
            elements.push(current.data);
            current = current.next;
        }
        console.log("Front -> " + elements.join(" -> ") + " -> Rear");
    }
}

const q = new Queue();

q.enqueue(10);
q.enqueue(20);
q.enqueue(30);
q.enqueue(40);

q.display(); // Front -> 10 -> 20 -> 30 -> 40 -> Rear
q.dequeue(); // 10 leaves first
q.dequeue(); // then 20
q.display(); // Front -> 30 -> 40 -> Rear

q.enqueue(50);
q.display(); // Front -> 30 -> 40 -> 50 -> Rear

while (!q.isEmpty()) {
    q.dequeue();
}
console.log(q.size()); // 0

// Time Complexity : O(1) per queue operation, O(N) for display()
// Time Complexity Explanation : Maintaining this.head, this.tail, and this.length makes enqueue, dequeue, front, isEmpty, and size O(1); display() walks all N nodes in O(N) time.
// Space Complexity : O(N)
// Space Complexity Explanation : Stores N singly linked Node instances in the queue (O(1) auxiliary space per core operation; display() allocates an O(N) elements array).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class Queue:
    def __init__(self):
        self.head = self.tail = None
        self.length = 0

    def enqueue(self, data):
        new_node = Node(data)
        if self.tail is None:
            self.head = new_node
        else:
            self.tail.next = new_node
        self.tail = new_node
        self.length += 1

    def dequeue(self):
        if self.is_empty():
            raise IndexError("Queue is empty")
        data = self.head.data
        self.head = self.head.next
        if self.head is None:  # the last element has left
            self.tail = None
        self.length -= 1
        return data

    def front(self):
        return self.head.data if self.head else None

    def is_empty(self):
        return self.head is None

    def size(self):
        return self.length

q = Queue()
for value in [10, 20, 30, 40]:
    q.enqueue(value)
print(q.size(), q.front())  # 4 10
print(q.dequeue(), q.dequeue(), q.size())  # 10 20 2

# Time Complexity : O(1) per queue operation, O(N) for display()
# Space Complexity : O(N)
```

> **Interactive animation:** `my-t36-q01`

<a id="8-queues-and-deques-q2"></a>

#### Q2. Circular Queue (Ring Buffer)

Implement a queue with a fixed capacity `K` on one array. Places that became free at the front must be used again.

**How it works**

1. Keep the index of the `front` and the current `size`. The next free place is `(front + size) % capacity`.
2. The remainder makes the index jump from the last cell back to cell 0. So the array behaves like a ring.
3. `dequeue` moves `front` one step and lowers `size`. No value is shifted.
4. With `size` stored, full (`size === capacity`) and empty (`size === 0`) are easy to tell apart. With two indexes alone they look the same.

<a id="8-queues-and-deques-q2-front-index-and-size"></a>

##### 1. Front Index and Size **T(1) per operation, S(K)**

```javascript
class CircularQueue {
    constructor(capacity) {
        this.cells = new Array(capacity).fill(null);
        this.front = 0;
        this.size = 0;
    }
    isEmpty() {
        return this.size === 0;
    }
    isFull() {
        return this.size === this.cells.length;
    }
    enqueue(value) {
        if (this.isFull()) return false;
        this.cells[(this.front + this.size) % this.cells.length] = value;
        this.size++;
        return true;
    }
    dequeue() {
        if (this.isEmpty()) return null;
        const value = this.cells[this.front];
        this.cells[this.front] = null;
        this.front = (this.front + 1) % this.cells.length; // after the last cell comes cell 0
        this.size--;
        return value;
    }
    peek() {
        return this.isEmpty() ? null : this.cells[this.front];
    }
}

const queue = new CircularQueue(3);
console.log(queue.enqueue(1), queue.enqueue(2), queue.enqueue(3), queue.enqueue(4));  // true true true false
console.log(queue.dequeue(), queue.enqueue(4));  // 1 true
console.log(queue.cells.join(" "), "front", queue.front);  // 4 2 3 front 1
console.log(queue.dequeue(), queue.dequeue(), queue.dequeue(), queue.dequeue());  // 2 3 4 null
```

```python
class CircularQueue:
    def __init__(self, capacity):
        self.cells = [None] * capacity
        self.front = 0
        self.size = 0

    def is_empty(self):
        return self.size == 0

    def is_full(self):
        return self.size == len(self.cells)

    def enqueue(self, value):
        if self.is_full():
            return False
        self.cells[(self.front + self.size) % len(self.cells)] = value
        self.size += 1
        return True

    def dequeue(self):
        if self.is_empty():
            return None
        value = self.cells[self.front]
        self.cells[self.front] = None
        self.front = (self.front + 1) % len(self.cells)  # after the last cell comes cell 0
        self.size -= 1
        return value

    def peek(self):
        return None if self.is_empty() else self.cells[self.front]

queue = CircularQueue(3)
print(queue.enqueue(1), queue.enqueue(2), queue.enqueue(3), queue.enqueue(4))  # True True True False
print(queue.dequeue(), queue.enqueue(4))  # 1 True
print(*queue.cells, "front", queue.front)  # 4 2 3 front 1
print(queue.dequeue(), queue.dequeue(), queue.dequeue(), queue.dequeue())  # 2 3 4 None
```

> **Interactive animation:** `code n5-run`

<a id="8-queues-and-deques-q3"></a>

#### Q3. Double-Ended Queue (Deque) Implementation

<a id="8-queues-and-deques-q3-doubly-linked-list"></a>

##### 1. Doubly Linked List **T(1), S(N)**

```javascript
// Input 1 : dq.front()
// Output 1 : 5
//
// Input 2 : dq.rear()
// Output 2 : 15

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION:
 *
 * Data Structure: Doubly Linked List
 * - Maintains pointers to both the 'head' (first node) and 'tail' (last node).
 * - Allows O(1) time complexity for adding/removing from either end.
 *
 * Operations:
 * 1. enqueueFront(v): Creates a node 'v'. If empty, it becomes head/tail.
 * Otherwise, it becomes the new head, pointing 'next' to the old head.
 *
 * 2. enqueueRear(v): Creates a node 'v'. If empty, it becomes head/tail.
 * Otherwise, it becomes the new tail, pointing 'prev' to the old tail.
 *
 * 3. dequeueFront(): Removes head. The new head is head.next.
 * Clean up pointers (prev of new head becomes null). Handle empty list case.
 *
 * 4. dequeueRear(): Removes tail. The new tail is tail.prev.
 * Clean up pointers (next of new tail becomes null). Handle empty list case.
 */

// Class representing a single unit in the list
class Node {
  constructor(value) {
    this.value = value; // The data stored in the node
    this.next = null;   // Pointer to the next node in the list
    this.prev = null;   // Pointer to the previous node in the list
  }
}

// Class representing the Double Ended Queue
class Deque {
  constructor() {
    this.head = null; // Front: Points to the first element
    this.tail = null; // Rear: Points to the last element
    this.length = 0;  // Tracks the total number of elements
  }

  // Add element to the front: O(1)
  enqueueFront(value) {
    const newNode = new Node(value); // Create the new node to insert

    // If the list is currently empty, the new node is both head and tail
    if (this.isEmpty()) {
      this.head = this.tail = newNode;
    } else {
      // If not empty, link the new node before the current head
      newNode.next = this.head; // New node points forward to old head
      this.head.prev = newNode; // Old head points backward to new node
      this.head = newNode;      // Update head pointer to the new node
    }

    this.length++; // Increment size
  }

  // Add element to the rear: O(1)
  enqueueRear(value) {
    const newNode = new Node(value); // Create the new node to insert

    // If the list is currently empty, the new node is both head and tail
    if (this.isEmpty()) {
      this.head = this.tail = newNode;
    } else {
      // If not empty, link the new node after the current tail
      newNode.prev = this.tail; // New node points backward to old tail
      this.tail.next = newNode; // Old tail points forward to new node
      this.tail = newNode;      // Update tail pointer to the new node
    }

    this.length++; // Increment size
  }

  // Remove element from the front: O(1)
  dequeueFront() {
    // Guard clause: Cannot remove from an empty list
    if (this.isEmpty()) return undefined;

    const value = this.head.value; // Store value to return later
    this.head = this.head.next;    // Move head pointer forward

    // If list is not empty after removal
    if (this.head) {
      this.head.prev = null; // Remove reference to the old removed node
    } else {
      // If list is now empty, tail must also be null
      this.tail = null;
    }

    this.length--; // Decrement size
    return value;  // Return the removed value
  }

  // Remove element from the rear: O(1)
  dequeueRear() {
    // Guard clause: Cannot remove from an empty list
    if (this.isEmpty()) return undefined;

    const value = this.tail.value; // Store value to return later
    this.tail = this.tail.prev;    // Move tail pointer backward

    // If list is not empty after removal
    if (this.tail) {
      this.tail.next = null; // Remove reference to the old removed node
    } else {
      // If list is now empty, head must also be null
      this.head = null;
    }

    this.length--; // Decrement size
    return value;  // Return the removed value
  }

  // Get front element: O(1)
  front() {
    // Return value if exists, otherwise undefined
    return this.isEmpty() ? undefined : this.head.value;
  }

  // Get rear element: O(1)
  rear() {
    // Return value if exists, otherwise undefined
    return this.isEmpty() ? undefined : this.tail.value;
  }

  // Check if empty: O(1)
  isEmpty() {
    return this.length === 0; // Returns true if length is 0
  }

  // Get size: O(1)
  size() {
    return this.length; // Returns current count of nodes
  }
}

const dq = new Deque();
dq.enqueueRear(10); // List: 10
dq.enqueueFront(5); // List: 5 <-> 10
dq.enqueueRear(15); // List: 5 <-> 10 <-> 15

// Test Case 1 : console.log(dq.front()); // Expected: 5
// Test Case 2 : console.log(dq.rear()); // Expected: 15

// Time Complexity : O(1) per operation
// Time Complexity Explanation : All eight Deque operations (enqueueFront, enqueueRear, dequeueFront, dequeueRear, front, rear, isEmpty, size) update head/tail pointers in O(1) time with no traversal.
// Space Complexity : O(N)
// Space Complexity Explanation : Stores N doubly linked Node instances across head..tail with O(1) auxiliary space per individual operation.
```

```python
# Input 1 : dq.front()
# Output 1 : 5
#
# Input 2 : dq.rear()
# Output 2 : 15

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

class Node:
    def __init__(self, value):
        self.value = value
        self.next = None
        self.prev = None

class Deque:
    def __init__(self):
        self.head = None
        self.tail = None
        self.length = 0

    def enqueueFront(self, value):
        newNode = Node(value)
        if self.isEmpty():
            self.head = self.tail = newNode
        else:
            newNode.next = self.head
            self.head.prev = newNode
            self.head = newNode
        self.length += 1

    def enqueueRear(self, value):
        newNode = Node(value)
        if self.isEmpty():
            self.head = self.tail = newNode
        else:
            newNode.prev = self.tail
            self.tail.next = newNode
            self.tail = newNode
        self.length += 1

    def dequeueFront(self):
        if self.isEmpty():
                        return None
        value = self.head.value
        self.head = self.head.next
        if self.head:
            self.head.prev = None
        else:
            self.tail = None
        self.length -= 1
        return value

    def dequeueRear(self):
        if self.isEmpty():
                        return None
        value = self.tail.value
        self.tail = self.tail.prev
        if self.tail:
            self.tail.next = None
        else:
            self.head = None
        self.length -= 1
        return value

    def front(self):
        return (None if self.isEmpty() else self.head.value)

    def rear(self):
        return (None if self.isEmpty() else self.tail.value)

    def isEmpty(self):
        return self.length == 0

    def size(self):
        return self.length

dq = Deque()

dq.enqueueRear(10)

dq.enqueueFront(5)

dq.enqueueRear(15)

# Test Case 1 : print(dq.front()); // Expected: 5
# Test Case 2 : print(dq.rear()); // Expected: 15

# Time Complexity : O(1) per operation
# Time Complexity Explanation : enqueueFront, enqueueRear, dequeueFront, dequeueRear, front, rear, isEmpty, and size all relink self.head/self.tail pointers and update self.length in O(1) time.
# Space Complexity : O(N)
# Space Complexity Explanation : Allocates N doubly linked Node objects (with prev and next references) for N stored items, using O(1) auxiliary space per method call.
```

> **Interactive animation:** `my-t36-q05`

<a id="8-queues-and-deques-q4"></a>

#### Q4. Monotonic Queue

Build a queue that also returns its **largest** value in `O(1)`. It is the structure behind "maximum of every window of size `K`".

**How it works**

1. A value that is followed by a larger one can never be the maximum again: it leaves the queue earlier and is smaller.
2. So before you add a value, remove all smaller values at the back. What remains gets smaller from front to back, and the maximum is always at the front.
3. Removed values must still count as part of the queue. So give each value a running number, and count how many have left.
4. `dequeue` removes the front only if its number says that it is the oldest value.
5. Each value is added once and removed once at most. That gives `O(1)` on average.

<a id="8-queues-and-deques-q4-drop-smaller-values-at-the-back"></a>

##### 1. Drop Smaller Values at the Back **T(1) amortised, S(K)**

```javascript
class MonotonicQueue {
    constructor() {
        this.items = []; // pairs [value, number], values never grow
        this.front = 0; // index of the first valid pair
        this.added = 0;
        this.removed = 0;
    }
    enqueue(value) {
        while (this.items.length > this.front && this.items.at(-1)[0] < value) this.items.pop();
        this.items.push([value, this.added]);
        this.added++;
    }
    dequeue() {
        if (this.removed === this.added) return; // empty
        if (this.items[this.front][1] === this.removed) this.front++; // the maximum itself leaves
        this.removed++;
    }
    max() {
        return this.removed === this.added ? null : this.items[this.front][0];
    }
}

function windowMaximums(values, k) {
    const queue = new MonotonicQueue(), result = [];
    values.forEach((value, i) => {
        queue.enqueue(value);
        if (i >= k) queue.dequeue(); // the oldest value leaves the window
        if (i >= k - 1) result.push(queue.max());
    });
    return result;
}

const queue = new MonotonicQueue();
[4, 9, 2, 5].forEach((value) => queue.enqueue(value));
console.log(queue.max());  // 9
queue.dequeue(); // 4 leaves
queue.dequeue(); // 9 leaves
console.log(queue.max());  // 5
console.log(windowMaximums([1, 3, 2, 0, 5, 4], 3).join(" "));  // 3 3 5 5
```

```python
from collections import deque

class MonotonicQueue:
    def __init__(self):
        self.items = deque()  # pairs (value, number), values never grow
        self.added = 0
        self.removed = 0

    def enqueue(self, value):
        while self.items and self.items[-1][0] < value:
            self.items.pop()
        self.items.append((value, self.added))
        self.added += 1

    def dequeue(self):
        if self.removed == self.added:
            return  # empty
        if self.items[0][1] == self.removed:
            self.items.popleft()  # the maximum itself leaves
        self.removed += 1

    def max(self):
        return None if self.removed == self.added else self.items[0][0]

def window_maximums(values, k):
    queue, result = MonotonicQueue(), []
    for i, value in enumerate(values):
        queue.enqueue(value)
        if i >= k:
            queue.dequeue()  # the oldest value leaves the window
        if i >= k - 1:
            result.append(queue.max())
    return result

queue = MonotonicQueue()
for value in [4, 9, 2, 5]:
    queue.enqueue(value)
print(queue.max())  # 9
queue.dequeue()  # 4 leaves
queue.dequeue()  # 9 leaves
print(queue.max())  # 5
print(*window_maximums([1, 3, 2, 0, 5, 4], 3))  # 3 3 5 5
```

> **Interactive animation:** `code n22-run`

---

<a id="unit-2"></a>

## Unit 2 — Hash-Based Structures

Hash maps and hash sets: how a key becomes a place, and what happens when two keys want the same one.

---

<a id="9-hash-maps-and-sets"></a>

## 9. Hash Maps and Sets

### Theory

- **Insert, find, delete** `O(1) on average` <!-- great -->
- **Worst case** `O(N) when keys collide` <!-- bad -->
- **Extra space** `O(N)` <!-- ok -->
- **Replaces** `a linear search inside a loop` <!-- great -->

A **hash map** stores **key → value** pairs and finds the value of a key without searching. Other names for the same structure are hash table and dictionary. In JavaScript you use `Map`, in Python `dict`. A **hash set** is a hash map without the values: it stores only keys and answers one question, "is this in here?". In JavaScript that is `Set`, in Python `set`.

1. **Data is stored in pairs.** You give a key and a value; later you give the key and get the value back.
2. **Every key is unique.** Writing to a key that already exists replaces its value. The map never holds two entries for one key, so a key always points to one clear answer. Two different keys may have equal values.
3. **There is no sorted order.** The position of an entry depends on a computation on the key, not on its size. JavaScript and Python let you loop in the order of insertion, but that is not a sorted order, and other languages promise no order at all.
4. **The invariant**: an entry always lives in the place that its key computes to. That is why one computation is enough to find it again.

> **Diagram:** `hm-lookup` — A List Is Searched, a Map Is Asked. To find the price of "plum", the list compares fig, mango, cherry, kiwi, plum: 5 checks. The map goes from the key "plum" straight to 3.

<a id="9-hash-maps-and-sets-how-the-key-becomes-a-place"></a>

#### How the key becomes a place

1. Inside the map there is an array of **buckets**.
2. A **hash function** turns the key into a number. The same key always gives the same number.
3. The remainder of a division brings that number into the range of the array: `bucket = hash(key) % number of buckets`.
4. The map opens this one bucket and compares the stored keys with your key. All other buckets are ignored.
5. Two different keys can land in the same bucket. This is a **collision**. It is normal, and it is the reason why the map stores the key next to the value: it must check which entry is really yours.

> **Diagram:** `hm-collision` — One Computation Picks One Bucket. The toy hash counts letters: "plum" has 4 letters, `4 % 5 = 4`, so only bucket 4 is opened. "kiwi" is there too, because it also has 4 letters. The second comparison finds "plum".

```javascript
// A tiny hash map: a list of buckets, each bucket holds [key, value] pairs
class TinyMap {
    constructor(size) {
        this.buckets = Array.from({ length: size }, () => []);
    }

    // toy hash: the number of letters, brought into the range of the buckets
    place(key) {
        return key.length % this.buckets.length;
    }

    set(key, value) {
        const bucket = this.buckets[this.place(key)];
        for (const pair of bucket) {
            // the key exists already: replace its value, never store it twice
            if (pair[0] === key) {
                pair[1] = value;
                return;
            }
        }
        bucket.push([key, value]);
    }

    get(key) {
        const bucket = this.buckets[this.place(key)];
        for (const pair of bucket) {
            // compare the keys: the bucket may hold others too
            if (pair[0] === key) return pair[1];
        }
        return null;
    }
}

function shop() {
    const prices = new TinyMap(5);
    prices.set("fig", 6);
    prices.set("kiwi", 1);
    prices.set("plum", 3);
    prices.set("fig", 7);
    return [prices.get("plum"), prices.get("fig"), prices.get("pear")];
}

console.log(shop());  // [ 3, 7, null ]
```

```python
# A tiny hash map: a list of buckets, each bucket holds [key, value] pairs
class TinyMap:
    def __init__(self, size):
        self.buckets = [[] for _ in range(size)]

    # toy hash: the number of letters, brought into the range of the buckets
    def place(self, key):
        return len(key) % len(self.buckets)

    def set(self, key, value):
        bucket = self.buckets[self.place(key)]
        for pair in bucket:
            # the key exists already: replace its value, never store it twice
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        bucket = self.buckets[self.place(key)]
        for pair in bucket:
            # compare the keys: the bucket may hold others too
            if pair[0] == key:
                return pair[1]
        return None

def shop():
    prices = TinyMap(5)
    prices.set("fig", 6)
    prices.set("kiwi", 1)
    prices.set("plum", 3)
    prices.set("fig", 7)
    return [prices.get("plum"), prices.get("fig"), prices.get("pear")]

print(shop())  # [3, 7, None]
```

> **Interactive animation:** `code 02-c1`

<a id="9-hash-maps-and-sets-what-the-operations-cost"></a>

#### What the operations cost

`N` is the number of entries in the map.

1. **Insert** a pair: `O(1)` on average, `O(N)` in the worst case.
2. **Find** the value of a key, or check that the key exists: `O(1)` on average, `O(N)` in the worst case.
3. **Delete** a pair: `O(1)` on average, `O(N)` in the worst case.
4. **Why the average is constant.** A good hash function spreads the keys evenly, so each bucket holds only a few entries, however large the map is.
5. **Why the worst case is linear.** With a poor hash function many keys fall into the same bucket. In the extreme all `N` entries share one bucket, and finding a key means a linear search through all of them. The toy hash above is that bad: every four-letter word collides.
6. **What to say in an interview.** Count each operation as `O(1)` and add "on average, assuming a good hash function". That is the normal convention, and the extra words show that you know the limit.

<a id="9-hash-maps-and-sets-how-collisions-are-handled"></a>

#### How collisions are handled

There are two families of solutions:

1. **Chaining**: each bucket holds a small list. Colliding entries are added to that list, and a lookup walks along it. The code above does this.
2. **Open addressing**: each slot holds at most one entry. When the slot is taken, the map tries other slots by a fixed rule, for example the next one, until it finds a free slot. A lookup follows the same rule and stops at the key or at an empty slot.

> **Diagram:** `hm-chaining` — Two Ways to Store Two Keys With the Same Place. "kiwi" and "plum" both compute to slot 4. Chaining keeps both in a list at slot 4. Open addressing puts "plum" into the next free slot, which is 0 after wrapping around.

<a id="9-hash-maps-and-sets-load-factor-and-rehashing"></a>

#### Load factor and rehashing

1. The **load factor** is `entries / buckets`. It says how full the map is, which is also the average length of a chain.
2. When the load factor passes a limit (0.75 is a common one), collisions become too frequent. The map then creates a larger array, often twice the size.
3. The number of buckets is part of the place computation, so **every entry must be placed again**. This is **rehashing**.
4. One rehash costs `O(N)`, but it happens rarely. The size doubles each time, so the cost spread over all insertions stays `O(1)` per insertion.

> **Diagram:** `hm-rehash` — More Buckets, New Places. Keys 3, 7, 10 and 5 in 4 buckets give a load factor of 1, and 3 and 7 share bucket 3. With 8 buckets 7 moves to bucket 7, 5 moves to bucket 5, and nobody shares.

You rarely write these parts yourself, but hash functions, collision handling and load factors explain why the structure is fast, and interviewers like to ask about them.

<a id="9-hash-maps-and-sets-hash-map-or-hash-set"></a>

#### Hash map or hash set?

1. Use a **set** when you only need to know whether something is present: unique values, "seen before", used or visited, duplicates.
2. Use a **map** when you need something **about** each key: how often it occurs, at which index it stands, what it belongs to, a cached result.
3. Ask yourself, "after I find the key, what do I want to know?". Nothing more → set. Something → map, and that something is the value.

> **Diagram:** `hm-choose` — Map or Set? Ask What You Need to Know. Only "is it there?" → set: Sudoku board, zero striping, longest chain. "Where or how many?" → map: pair sum needs the index, geometric triplets need the count.

```javascript
// The two everyday uses: a set remembers, a map counts
function firstRepeatAndCounts(words) {
    const seen = new Set();
    const counts = new Map();
    let firstRepeat = null;
    for (const word of words) {
        if (firstRepeat === null && seen.has(word)) firstRepeat = word;
        seen.add(word);
        // a word that is not in the map yet counts as 0
        counts.set(word, (counts.get(word) ?? 0) + 1);
    }
    return [firstRepeat, seen.size, counts.get("tea")];
}

console.log(firstRepeatAndCounts(["tea", "milk", "tea", "jam", "tea"]));  // [ 'tea', 3, 3 ]
```

```python
# The two everyday uses: a set remembers, a map counts
def first_repeat_and_counts(words):
    seen = set()
    counts = {}
    first_repeat = None
    for word in words:
        if first_repeat is None and word in seen:
            first_repeat = word
        seen.add(word)
        # a word that is not in the map yet counts as 0
        counts[word] = counts.get(word, 0) + 1
    return [first_repeat, len(seen), counts["tea"]]

print(first_repeat_and_counts(["tea", "milk", "tea", "jam", "tea"]))  # ['tea', 3, 3]
```

> **Interactive animation:** `code 02-c2`

> **Analogy** 🧥
>
> **Picture it — the cloakroom of a theatre**
>
> You hand in a coat and get ticket 47. After the show nobody walks along the racks and looks for your coat. The ticket number says exactly which hook to go to, so 300 coats take no longer than 3. The ticket is the key, the hook is the bucket, the coat is the value. A hash set is only the list of tickets that were given out: enough to check that a ticket is real, but there is no coat behind it. If two coats hang on one hook, the attendant looks at the labels: a collision.
>
> On paper, draw a table with two columns, `key` and `value`, next to the array. Move a finger along the array, and before you write a row, read the question aloud: "is the key I need already in the table?".

<a id="9-hash-maps-and-sets-where-it-is-used-the-cache-of-a-web-browser"></a>

#### Where it is used: the cache of a web browser

1. When you open a page, the browser downloads images, stylesheets and HTML files. It saves each file in a cache.
2. The cache works like a hash map: the **address** of the file is the key, the saved file is the value.
3. On your next visit the browser asks the map first. A **hit** gives the file from the disk at once. A **miss** costs a trip over the network, and the result is stored for next time.
4. The same idea is behind database caches, sessions of logged-in users, and the memoised functions of dynamic programming.

> **Diagram:** `hm-cache` — The Browser Asks Its Map Before It Asks the Network. The address `/logo.png` is a hit: the saved copy is used. `/new.css` is a miss: it is downloaded and then stored under its address.

<a id="9-hash-maps-and-sets-hashmap-operations"></a>

#### HashMap Operations

1. `set(key, value)` - Associate key with value: Time Complexity: Average `O(1)`, Worst `O(N)`
2. `get(key)` - Retrieve value by key: Time Complexity: Average `O(1)`, Worst `O(N)`
3. `delete(key)` - Remove key-value pair: Time Complexity: Average `O(1)`, Worst `O(N)`
4. `has(key)` - Check key existence: Time Complexity: Average `O(1)`, Worst `O(N)`
5. `size` - Number of entries: Time Complexity: `O(1)`
6. Space Complexity: `O(N)` auxiliary space to store `N` key-value entries and hash table buckets (worst-case `O(N)` operation time occurs only under hash collisions or table resizing)

> **Diagram:** `dm82-hashmap-frequency` — HashMap — Each Key Stores a Value (Counting "banana").

<a id="9-hash-maps-and-sets-hashset-operations"></a>

#### HashSet Operations

1. `add(value)` - Insert unique value: Time Complexity: Average `O(1)`, Worst `O(N)`
2. `delete(value)` - Remove value: Time Complexity: Average `O(1)`, Worst `O(N)`
3. `has(value)` - Check presence: Time Complexity: Average `O(1)`, Worst `O(N)`
4. `size` - Number of unique values: Time Complexity: `O(1)`
5. Space Complexity: `O(N)` auxiliary space to store `N` unique values and hash table buckets

> **Diagram:** `dm81-hashset-lookup` — HashSet — has(7) Jumps Straight to One Bucket.

<a id="9-hash-maps-and-sets-direct-address-table-dat-hashing"></a>

#### Direct Address Table (DAT) & Hashing

- **DAT**: Uses keys directly as array indices. Fast `O(1)`, but space-inefficient for sparse or large ranges.
- **Hash Function**: Maps large key space into finite bucket indices.
- **Collision Resolution**:
- **Chaining**: Buckets store linked lists of entries sharing the same hash index.
- **Open Addressing**: Linear probing, quadratic probing, or double hashing within a fixed-size table.

> **Diagram:** `dm26-hashing-collisions` — Hash Table Collision Resolution Techniques.

<a id="9-hash-maps-and-sets-complexity-breakdown-dat-vs-separate-chaining-hash-map"></a>

#### Complexity Breakdown (DAT vs Separate-Chaining Hash Map)

1. **Direct Address Table (DAT)**: Allocating and zero-initializing a table up to maximum key `M` takes `O(M)` time and `O(M)` auxiliary space; marking `N` elements and answering `Q` existence queries takes `O(N + Q)` time (`O(1)` worst-case per lookup), giving `O(N + M + Q)` total time.
2. **Hash Map Core Operations (`put`, `get`, `containsKey`, `remove`)**: With a uniform hash function and load factor `α = n / B` bounded by a constant (e.g., `α ≤ 0.75`, where `n` is stored entries and `B` is bucket capacity), each operation runs in `O(1)` average/amortized time (for bounded key length) and degrades to `O(n)` worst-case time if all `n` keys collide into a single bucket chain.
3. **Rehashing (`resize`) & Full Traversal (`keySet`, iteration)**: Doubling bucket capacity and re-inserting all `n` entries takes `O(n + B) = O(n)` time per resize (amortized `O(1)` per insertion); scanning all buckets and chains for `keySet()` or iteration takes `O(n + B)` time.
4. **Hash Map Space Complexity**: Requires `O(n + B)` space for `B` bucket slots plus `n` linked-list entry nodes (`O(n)` when capacity `B` scales proportionally with `n`).

> **Diagram:** `dm27-hash-chaining` — Separate Chaining Hash Table — Buckets 0..9 (key % 10).

- **Strength — Fast in all three basic operations.** Insert, find and delete are all `O(1)` on average. A sorted array finds in `O(log N)` but inserts in `O(N)`.
- **Strength — Works on unsorted data.** Nothing has to be prepared, and the original indexes survive.
- **Strength — Flexible keys.** Numbers, text and combined keys such as `"row,column"` all work.
- **Weakness — Extra memory.** The map can grow to the size of the input, so the space is `O(N)`.
- **Weakness — No order.** "The next larger key" or "the smallest key" needs a full scan. For that use sorting, a heap or a search tree.

> **Tip**
>
> A set turns "search the array" into "ask the set". This one replacement removes a whole factor of `N` from many brute-force solutions. Try it first whenever you see `includes` in JavaScript or `in` on a Python **list** inside a loop.

> **Warning**
>
> Keys are compared differently in the two languages. A JavaScript `Map` or `Set` compares arrays and objects **by reference**, so `set.has([1, 2])` is `false` even after `set.add([1, 2])`. Use a text key such as `"1,2"`. In Python a list cannot be a key at all; use a tuple. Do not use a plain JavaScript object as a map for numbers either: it changes every key to text.

<a id="9-hash-maps-and-sets-further-reading"></a>

#### Further reading

1. [Hash function](https://en.wikipedia.org/wiki/Hash_function): how a key is turned into a number, and what makes a hash function good.
2. [Hash collision](https://en.wikipedia.org/wiki/Hash_collision): chaining and open addressing in more depth.
3. [Load factor and rehashing](https://www.scaler.com/topics/data-structures/load-factor-and-rehashing/): when and how a hash table grows.

### Implementation

<a id="9-hash-maps-and-sets-q1"></a>

#### Q1. Hash Map Implementation

<a id="9-hash-maps-and-sets-q1-array-of-linked-lists"></a>

##### 1. Array of Linked lists **T(1), S(N + B)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION: HASH MAP (SEPARATE CHAINING)
 * ---------------------------------------------------
 *
 * 1. Data Structure Overview:
 * - This implementation uses a "Separate Chaining" technique to handle collisions.
 * - The main storage is an array (buckets), where each index holds a Linked List.
 * - Each node in the linked list stores a key-value pair.
 *
 * 2. Hashing Mechanism:
 * - A hash function converts the key (stringified) into an integer hash code.
 * - The hash code is compressed to an index within the bucket array bounds using
 * the modulo operator: index = hash % capacity.
 *
 * 3. Operations:
 * - PUT (Insert/Update):
 * a. Compute the index using the hash function.
 * b. Traverse the linked list at that index.
 * c. If the key exists, update its value.
 * d. If the key is not found, prepend a new Node to the list (head insertion)
 * for O(1) insertion time relative to the specific bucket.
 * e. If the number of elements exceeds (capacity * loadFactor), resize the map.
 *
 * - GET (Retrieve):
 * a. Compute the index.
 * b. Traverse the linked list at that index.
 * c. Return the value if the key is found, otherwise return undefined.
 *
 * - REMOVE (Delete):
 * a. Compute the index.
 * b. Traverse the list keeping track of the 'prev' node.
 * c. If the key is found, update pointers to bypass the current node (prev.next = curr.next).
 *
 * 4. Resizing (Rehashing):
 * - When the 'count' exceeds the threshold (capacity * load factor), the array size doubles.
 * - A new, larger array is created.
 * - Every existing key-value pair is "re-put" into the new array. This is necessary
 * because the modulo index (hash % newCapacity) changes with the new capacity.
 *
 */

// Node class for linked list
class Node {
    constructor(key, value) {
        // The key associated with the data
        this.key = key;
        // The value stored
        this.value = value;
        // Pointer to the next node in the chain (for collisions)
        this.next = null;
    }
}

// HashMap implementation using array of linked lists
class HashMap {
    constructor(capacity = 16) {
        // Initialize buckets array with 'capacity' size, filled with null
        this.buckets = new Array(capacity).fill(null);
        // Current total capacity of the array
        this.capacity = capacity;
        // Number of key-value pairs currently stored
        this.count = 0;
        // Threshold ratio for resizing (0.75 is standard trade-off between time/space)
        this.loadFactor = 0.75;
    }

    // Hash function
    hash(key) {
        let hash = 0;
        // Ensure key is treated as a string for consistent hashing
        const str = String(key);
        // Iterate over each character of the string
        for (let i = 0; i < str.length; i++) {
            // Bitwise shift and subtraction (hash * 31 + char) variant
            hash = (hash << 5) - hash + str.charCodeAt(i);
            // Force result to be a 32-bit integer via bitwise AND
            hash = hash & hash; // Convert to 32-bit integer
        }
        // Return positive index within current capacity bounds
        return Math.abs(hash) % this.capacity;
    }

    // Resize when load factor exceeded
    resize() {
        // Store reference to the current buckets
        const oldBuckets = this.buckets;
        // Double the capacity
        this.capacity *= 2;
        // Create new, larger bucket array
        this.buckets = new Array(this.capacity).fill(null);
        // Reset count (it will be incremented inside 'put')
        this.count = 0;

        // Iterate through all chains in the old buckets
        for (const head of oldBuckets) {
            let curr = head;
            // Traverse the linked list at this bucket
            while (curr) {
                // Re-insert existing key-value into the new, larger bucket array
                // This recalculates the hash index based on the new capacity
                this.put(curr.key, curr.value);
                curr = curr.next;
            }
        }
    }

    // 1. put(key, value) - O(1) average
    put(key, value) {
        // Determine index for this key
        const idx = this.hash(key);

        // Check if key exists and update
        // Start at the head of the linked list for this index
        let curr = this.buckets[idx];
        while (curr) {
            // If key match found
            if (curr.key === key) {
                // Update the value
                curr.value = value;
                // Exit method, no need to insert new node
                return;
            }
            // Move to next node
            curr = curr.next;
        }

        // Insert new node at head (if key was not found)
        const newNode = new Node(key, value);
        // Point new node's next to the current head of the bucket
        newNode.next = this.buckets[idx];
        // Set bucket head to the new node
        this.buckets[idx] = newNode;
        // Increment total item count
        this.count++;

        // Resize if load factor exceeded
        // Check if current load exceeds 75%
        if (this.count / this.capacity > this.loadFactor) {
            this.resize();
        }
    }

    // 2. get(key) - O(1) average
    get(key) {
        // Determine index
        const idx = this.hash(key);
        // Access the head of the chain at this index
        let curr = this.buckets[idx];

        // Traverse the chain
        while (curr) {
            // If key matches
            if (curr.key === key) {
                // Return the value
                return curr.value;
            }
            // Move to next node
            curr = curr.next;
        }

        // Key not found in the map
        return undefined;
    }

    // 3. containsKey(key) - O(1) average
    containsKey(key) {
        // Determine index
        const idx = this.hash(key);
        // Start traversal
        let curr = this.buckets[idx];

        while (curr) {
            // If key is found
            if (curr.key === key) {
                return true;
            }
            curr = curr.next;
        }

        // Key was not found after checking chain
        return false;
    }

    // 4. remove(key) - O(1) average
    remove(key) {
        // Determine index
        const idx = this.hash(key);
        let curr = this.buckets[idx];
        // Keep track of previous node to perform deletion
        let prev = null;

        while (curr) {
            // If key matches
            if (curr.key === key) {
                // If it's not the head node (middle or end of chain)
                if (prev) {
                    // Skip the current node by linking prev to curr's next
                    prev.next = curr.next;
                } else {
                    // If it is the head node, move head pointer to next
                    this.buckets[idx] = curr.next;
                }
                // Decrement item count
                this.count--;
                // Return the removed value
                return curr.value;
            }
            // Advance pointers
            prev = curr;
            curr = curr.next;
        }

        // Key not found, nothing to remove
        return undefined;
    }

    // 5. keySet() - O(n + B) where B is bucket capacity
    keySet() {
        // Array to hold all keys
        const keys = [];
        // Iterate over every bucket in the array
        for (const head of this.buckets) {
            let curr = head;
            // Traverse the chain in the current bucket
            while (curr) {
                // Add key to collection
                keys.push(curr.key);
                curr = curr.next;
            }
        }
        return keys;
    }

    // 6. size() - O(1)
    size() {
        // Return tracked count
        return this.count;
    }

    // 7. isEmpty() - O(1)
    isEmpty() {
        // Check if count is zero
        return this.count === 0;
    }

    // 8. [Symbol.iterator]() - Make the Map iterable
    // This uses a Generator function (*) to yield values one by one
    *[Symbol.iterator]() {
        // Iterate through each bucket in the array
        for (const head of this.buckets) {
            let curr = head;

            // Traverse the linked list in the current bucket
            while (curr) {
                // 'yield' pauses execution and returns the current [key, value] pair
                // The loop resumes here when the iterator asks for the next item
                yield [curr.key, curr.value];

                curr = curr.next;
            }
        }
    }
}

// Example usage
const map = new HashMap();

map.put("name", "John");
map.put("age", 30);
map.put("city", "New York");

console.log("get('name'):", map.get("name")); // get('name'): John
console.log("get('age'):", map.get("age")); // get('age'): 30

map.put("name", "Jane"); // Update existing key

// Iterate using the iterator (bucket order, not insertion order)
for (const [key, val] of map) {
    console.log(`${key}: ${val}`);
}
// Output:
// city: New York
// name: Jane
// age: 30

// Time Complexity : O(1) average, O(n) worst-case per operation
// Time Complexity Explanation : For bounded key length, put (amortized across O(n + B) doubling resizes at loadFactor 0.75), get, containsKey, and remove take O(1) average time and O(n) worst-case on full bucket collision; size/isEmpty are O(1), while keySet and Symbol.iterator scan all B buckets and n nodes in O(n + B).
// Space Complexity : O(n + B)
// Space Complexity Explanation : Allocates B = this.capacity slots in this.buckets and n linked-list Node objects across collision chains (O(n) when B scales with n; keySet returns an O(n) array of keys when called).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
# ALGORITHM EXPLANATION: HASH MAP (SEPARATE CHAINING)
# ---------------------------------------------------
#
# 1. Data Structure Overview:
# - This implementation uses a "Separate Chaining" technique to handle collisions.
# - The main storage is a list (buckets), where each index holds a Linked List.
# - Each node in the linked list stores a key-value pair.
#
# 2. Hashing Mechanism:
# - A hash function converts the key (stringified) into an integer hash code.
# - The hash code is compressed to an index within the bucket list bounds using
#   the modulo operator: index = hash % capacity.
# 3. Operations:
# - PUT (Insert/Update):
#   a. Compute the index using the hash function.
#   b. Traverse the linked list at that index.
#   c. If the key exists, update its value.
#   d. If the key is not found, prepend a new Node to the list (head insertion)
#      for O(1) insertion time relative to the specific bucket.
#   e. If the number of elements exceeds (capacity * load_factor), resize the map.
# - GET (Retrieve):
#   a. Compute the index.
#   b. Traverse the linked list at that index.
#   c. Return the value if the key is found, otherwise return None.
# - REMOVE (Delete):
#   a. Compute the index.
#   b. Traverse the list keeping track of the 'prev' node.
#   c. If the key is found, update pointers to bypass the current node (prev.next = curr.next).
# 4. Resizing (Rehashing):
# - When the 'count' exceeds the threshold (capacity * load factor), the list size doubles.
# - A new, larger list is created.
# - Every existing key-value pair is "re-put" into the new list. This is necessary
#   because the modulo index (hash % new_capacity) changes with the new capacity.

# Node class for linked list
class Node:
    def __init__(self, key, value):
        # The key associated with the data
        self.key = key
        # The value stored
        self.value = value
        # Pointer to the next node in the chain (for collisions)
        self.next = None

# HashMap implementation using array of linked lists
class HashMap:
    def __init__(self, capacity=16):
        # Initialize buckets list with 'capacity' size, filled with None
        self.buckets = [None] * capacity
        # Current total capacity of the list
        self.capacity = capacity
        # Number of key-value pairs currently stored
        self.count = 0
        # Threshold ratio for resizing (0.75 is standard trade-off between time/space)
        self.load_factor = 0.75

    # Hash function
    def _hash(self, key):
        hash_code = 0
        # Ensure key is treated as a string for consistent hashing
        # Iterate over each character of the string
        for ch in str(key):
            # Bitwise shift and subtraction (hash * 31 + char) variant
            hash_code = (hash_code << 5) - hash_code + ord(ch)
            # Python integers never overflow, so keep only the lowest 32 bits
            hash_code &= 0xFFFFFFFF
        # Return index within current capacity bounds
        return hash_code % self.capacity

    # Resize when load factor exceeded
    def _resize(self):
        # Store reference to the current buckets
        old_buckets = self.buckets
        # Double the capacity
        self.capacity *= 2
        # Create new, larger bucket list
        self.buckets = [None] * self.capacity
        # Reset count (it will be incremented inside 'put')
        self.count = 0

        # Iterate through all chains in the old buckets
        for head in old_buckets:
            curr = head
            # Traverse the linked list at this bucket
            while curr:
                # Re-insert existing key-value into the new, larger bucket list
                # This recalculates the hash index based on the new capacity
                self.put(curr.key, curr.value)
                curr = curr.next

    # 1. put(key, value) - O(1) average
    def put(self, key, value):
        # Determine index for this key
        idx = self._hash(key)

        # Check if key exists and update
        # Start at the head of the linked list for this index
        curr = self.buckets[idx]
        while curr:
            # If key match found
            if curr.key == key:
                # Update the value
                curr.value = value
                # Exit method, no need to insert new node
                return
            # Move to next node
            curr = curr.next

        # Insert new node at head (if key was not found)
        new_node = Node(key, value)
        # Point new node's next to the current head of the bucket
        new_node.next = self.buckets[idx]
        # Set bucket head to the new node
        self.buckets[idx] = new_node
        # Increment total item count
        self.count += 1

        # Resize if load factor exceeded
        # Check if current load exceeds 75% (use /, not //, to keep the fraction)
        if self.count / self.capacity > self.load_factor:
            self._resize()

    # 2. get(key) - O(1) average
    def get(self, key):
        # Determine index
        idx = self._hash(key)
        # Access the head of the chain at this index
        curr = self.buckets[idx]

        # Traverse the chain
        while curr:
            # If key matches
            if curr.key == key:
                # Return the value
                return curr.value
            # Move to next node
            curr = curr.next

        # Key not found in the map
        return None

    # 3. containsKey(key) - O(1) average
    def containsKey(self, key):
        # Determine index
        idx = self._hash(key)
        # Start traversal
        curr = self.buckets[idx]

        while curr:
            # If key is found
            if curr.key == key:
                return True
            curr = curr.next

        # Key was not found after checking chain
        return False

    # 4. remove(key) - O(1) average
    def remove(self, key):
        # Determine index
        idx = self._hash(key)
        curr = self.buckets[idx]
        # Keep track of previous node to perform deletion
        prev = None

        while curr:
            # If key matches
            if curr.key == key:
                # If it's not the head node (middle or end of chain)
                if prev:
                    # Skip the current node by linking prev to curr's next
                    prev.next = curr.next
                else:
                    # If it is the head node, move head pointer to next
                    self.buckets[idx] = curr.next
                # Decrement item count
                self.count -= 1
                # Return the removed value
                return curr.value
            # Advance pointers
            prev = curr
            curr = curr.next

        # Key not found, nothing to remove
        return None

    # 5. keySet() - O(n + B) where B is bucket capacity
    def keySet(self):
        # List to hold all keys
        keys = []
        # Iterate over every bucket in the list
        for head in self.buckets:
            curr = head
            # Traverse the chain in the current bucket
            while curr:
                # Add key to collection
                keys.append(curr.key)
                curr = curr.next
        return keys

    # 6. size() - O(1)
    def size(self):
        # Return tracked count
        return self.count

    # 7. isEmpty() - O(1)
    def isEmpty(self):
        # Check if count is zero
        return self.count == 0

    # 8. __iter__() - Make the map iterable
    # This is a generator method that yields values one by one
    def __iter__(self):
        # Iterate through each bucket in the list
        for head in self.buckets:
            curr = head

            # Traverse the linked list in the current bucket
            while curr:
                # 'yield' pauses execution and returns the current (key, value) pair
                # The loop resumes here when the iterator asks for the next item
                yield curr.key, curr.value

                curr = curr.next

# Example usage
hash_map = HashMap()

hash_map.put("name", "John")
hash_map.put("age", 30)
hash_map.put("city", "New York")

print("get('name'):", hash_map.get("name"))  # get('name'): John
print("get('age'):", hash_map.get("age"))  # get('age'): 30

hash_map.put("name", "Jane")  # Update existing key

# Iterate using the iterator (bucket order, not insertion order)
for key, val in hash_map:
    print(f"{key}: {val}")
# Output:
# city: New York
# name: Jane
# age: 30

# Time Complexity : O(1) average, O(n) worst-case per operation
# Time Complexity Explanation : For bounded key length, put (amortized with doubling resize), get, containsKey, and remove run in O(1) average time and O(n) worst-case when all n entries collide (or during an O(n + B) resize); size/isEmpty are O(1), and keySet/iteration take O(n + B) over B = capacity buckets.
# Space Complexity : O(n + B)
# Space Complexity Explanation : Stores B = self.capacity bucket pointers in self.buckets plus n chained Node instances (O(n) auxiliary space when capacity B grows proportionally to n; keySet allocates an O(n) output list when called).
```

<a id="9-hash-maps-and-sets-q1-optimized-hash-map-rehashing-built-in-dict"></a>

##### 2. Optimized Hash Map (Rehashing / Built-in Dict) **T(1), S(N)**

```javascript
/*
 * ======================================================================================
 * ALGORITHM EXPLANATION: BUILT-IN JAVASCRIPT MAP AS AN OPTIMIZED HASH MAP
 * ======================================================================================
 *
 * 1. Overview:
 * - Unlike manual separate-chaining implementations, JavaScript's built-in `Map` is a
 *   highly optimized hash table implemented inside the engine. V8 (Chrome / Node.js)
 *   uses chaining internally, whereas Python's `dict` uses open addressing.
 * - It provides insertion, lookup, membership testing, and deletion in O(1) average
 *   time while preserving insertion order (guaranteed since ES2015 / ES6).
 *
 * 2. Key Operations & Idiomatic Equivalents to a Custom HashMap:
 * - Initialization:
 *   const myMap = new Map();         // Empty map (or new Map([[key, val], ...]))
 * - PUT (Insert / Update) — O(1) amortized:
 *   myMap.set(key, val);             // Inserts new key or updates existing key's value
 * - GET (Retrieve safely) — O(1) average:
 *   myMap.get(key);                  // Returns value if present, else undefined (never throws)
 *   myMap.get(key) ?? defaultVal;    // Falls back when the result is undefined or null
 * - CONTAINS (Membership check) — O(1) average:
 *   myMap.has(key);                  // Returns true if `key` exists, false otherwise
 * - REMOVE (Delete) — O(1) average:
 *   myMap.delete(key);               // Returns true if `key` was removed, false if missing
 * - KEY SET / SIZE / ITERATION:
 *   [...myMap.keys()];               // O(n) array of all keys
 *   myMap.size;                      // O(1) number of stored pairs (a property, not a method)
 *   myMap.size === 0;                // O(1) check whether the map is empty
 *   for (const [key, val] of myMap) { ... }  // O(n) iteration over [key, value] pairs
 *
 * 3. Dynamic Resizing (Rehashing) Under the Hood:
 * - The engine grows and rehashes the table automatically as entries are added, keeping
 *   chains short and operations O(1) amortized.
 * - The spec only requires average access time to be sublinear; engines meet this with
 *   hash tables, which is why O(1) average is the accepted complexity.
 *
 * 4. Key Equality (Common Pitfall):
 * - Any value can be a key. Primitives match by value, but 1 and "1" are different keys.
 * - Objects and arrays match by reference, so an equal-looking array is a different key.
 *   For grid coordinates, use a string key such as `${row},${col}`.
 *
 * 5. Map vs Plain Object `{}`:
 * - Prefer Map: a plain object converts number keys to strings, moves integer-like keys
 *   to the front instead of keeping insertion order, and has no `size` property.
 *
 * ======================================================================================
 */

// In JavaScript, the standard Map is already an optimized hash map:
const myMap = new Map();

myMap.set("name", "John");
myMap.set("age", 30);
myMap.set("city", "New York");

console.log(myMap.get("name")); // John
console.log(myMap.get("country")); // undefined
console.log(myMap.get("country") ?? "N/A"); // N/A
console.log(myMap.has("city")); // true
console.log(myMap.size); // 3

myMap.set("name", "Jane"); // Update existing key (keeps its original position)
console.log(myMap.delete("age")); // true
console.log([...myMap.keys()]); // [ 'name', 'city' ]

for (const [key, val] of myMap) {
    console.log(`${key} -> ${val}`); // name -> Jane, then city -> New York
}

// Arrays are compared by reference, so use a string key for coordinates
const grid = new Map();
grid.set([1, 2], "array key");
console.log(grid.get([1, 2])); // undefined
grid.set("1,2", "string key");
console.log(grid.get("1,2")); // string key

// Time Complexity: O(1) average/amortized set/get/has/delete, O(N) iteration/keys - the engine's hash table runs set, get, has, and delete in O(1) average/amortized time (O(N) worst-case collisions or resize) and size in O(1), while keys()/entries() iteration takes O(N).
// Space Complexity: O(N) - Map stores N key-value entries plus a bucket table proportional to N.
```

```python
# ======================================================================================
# ALGORITHM EXPLANATION: BUILT-IN PYTHON DICT AS AN OPTIMIZED HASH MAP
# ======================================================================================
#
# 1. Overview:
# - Unlike manual separate-chaining implementations, Python's built-in `dict` is a
#   highly optimized C-level hash table (using compact open addressing with pseudo-random
#   probing and automatic dynamic resizing).
# - It provides insertion, lookup, membership testing, and deletion in amortized O(1)
#   time while preserving insertion order (guaranteed since Python 3.7+).
# 2. Key Operations & Idiomatic Equivalents to a Custom HashMap:
# - Initialization:
#   my_map = {}                  # Empty dictionary (or dict())
# - PUT (Insert / Update) — O(1) amortized:
#   my_map[key] = val            # Inserts new key or updates existing key's value
# - GET (Retrieve safely) — O(1) average:
#   val = my_map.get(key, default)  # Returns value if present, else `default` (None if omitted)
#   # Note: `my_map[key]` raises KeyError if missing; `.get()` avoids exceptions.
# - CONTAINS (Membership check) — O(1) average:
#   key in my_map                # Returns True if `key` exists, False otherwise
# - REMOVE (Delete) — O(1) average:
#   del my_map[key]              # Removes `key` (raises KeyError if missing)
#   val = my_map.pop(key, None)  # Safely removes `key` and returns its value (or default)
# - KEY SET / SIZE / ITERATION:
#   list(my_map.keys())          # O(n) list of all keys (or iterate directly over `my_map`)
#   len(my_map)                  # O(1) number of stored key-value pairs
#   not my_map                   # O(1) check whether the map is empty
#   for key, val in my_map.items(): ...  # O(n) iteration over (key, value) pairs
# 3. Dynamic Resizing (Rehashing) Under the Hood:
# - CPython's `dict` tracks its load factor automatically and resizes when the table
#   reaches roughly 2/3 full, keeping probe sequences short and operations O(1) amortized.
# - Keys must be hashable (immutable types like `int`, `str`, `tuple` of hashables) so
#   their `hash(key)` remains constant while stored in the table.
# 4. Key Equality (Common Pitfall):
# - Keys match by value (`==` plus an equal hash), so 1 and "1" are different keys, but
#   1, 1.0 and True are all the same key.
# - Tuples match by value, so (row, col) works directly as a key for grid coordinates.
#   Lists are mutable and unhashable: using one as a key raises TypeError.
# 5. dict vs defaultdict / Counter (from `collections`):
# - Prefer a plain dict by default. Use defaultdict(list) or defaultdict(int) when each
#   missing key needs a starting value, and Counter(items) when counting frequencies.
# ======================================================================================

# In Python, the standard dict is already an optimized hash map:
my_map = {}

my_map["name"] = "John"
my_map["age"] = 30
my_map["city"] = "New York"

print(my_map.get("name"))  # John
print(my_map.get("country"))  # None
print(my_map.get("country", "N/A"))  # N/A
print("city" in my_map)  # True
print(len(my_map))  # 3

my_map["name"] = "Jane"  # Update existing key (keeps its original position)
print(my_map.pop("age", None))  # 30 (removes the key and returns its value)
print(list(my_map.keys()))  # ['name', 'city']

for key, val in my_map.items():
    print(f"{key} -> {val}")  # name -> Jane, then city -> New York

# Tuples are compared by value, so they work directly as coordinate keys
grid = {}
grid[(1, 2)] = "tuple key"
print(grid.get((1, 2)))  # tuple key
# grid[[1, 2]] = "list key"  # TypeError: unhashable type: 'list'

# Time Complexity: O(1) average/amortized lookup/insert/delete, O(N) iteration/keys - CPython dict open addressing runs insert/update, get, in, and del/pop in O(1) average/amortized time (O(N) worst-case collisions or resize) and len() in O(1), while keys()/items() iteration takes O(N).
# Space Complexity: O(N) - CPython's compact dictionary stores N key-value entries alongside a sparse hash-index table proportional to N.
```

> **Interactive animation:** `my-t44-q02`

<a id="9-hash-maps-and-sets-q2"></a>

#### Q2. Hash Map With Open Addressing

Build a hash map with number keys that stores all entries directly in one array, without lists in the cells.

**How it works**

1. When the wanted cell is taken by another key, try the next one, then the next, and go round at the end. This is **linear probing**.
2. A search follows the same path. It stops at the key, or at a cell that was **never** used.
3. A deleted cell must not become empty again. It would cut the path to keys that were placed behind it. So leave a **deleted mark**, which a search walks over.
4. The array must never be full, or a search for a missing key would not end. Here it doubles when half of the cells are used, marks included.

<a id="9-hash-maps-and-sets-q2-linear-probing-and-deleted-marks"></a>

##### 1. Linear Probing and Deleted Marks **T(1) average, S(N)**

```javascript
const DELETED = Symbol("deleted");

class OpenAddressingMap {
    constructor(capacity = 4) {
        this.cells = new Array(capacity).fill(null); // null means: never used
        this.used = 0; // entries and deleted marks
        this.size = 0;
    }
    // index of the key, or -1
    find(key) {
        let i = key % this.cells.length;
        while (this.cells[i] !== null) {
            if (this.cells[i] !== DELETED && this.cells[i][0] === key) return i;
            i = (i + 1) % this.cells.length;
        }
        return -1;
    }
    get(key) {
        const i = this.find(key);
        return i === -1 ? null : this.cells[i][1];
    }
    set(key, value) {
        const found = this.find(key);
        if (found !== -1) {
            this.cells[found][1] = value;
            return;
        }
        if ((this.used + 1) * 2 > this.cells.length) this.grow();
        let i = key % this.cells.length;
        while (this.cells[i] !== null) i = (i + 1) % this.cells.length;
        this.cells[i] = [key, value];
        this.used++;
        this.size++;
    }
    delete(key) {
        const i = this.find(key);
        if (i === -1) return false;
        this.cells[i] = DELETED;
        this.size--;
        return true;
    }
    grow() {
        const entries = this.cells.filter((cell) => cell !== null && cell !== DELETED);
        this.cells = new Array(this.cells.length * 2).fill(null);
        this.used = this.size = 0;
        for (const [key, value] of entries) this.set(key, value);
    }
}

const map = new OpenAddressingMap(8);
map.set(1, "one");
map.set(9, "nine"); // 9 % 8 is 1 as well, so it moves on to cell 2
console.log(map.find(1), map.find(9));  // 1 2
map.delete(1);
console.log(map.get(1), map.get(9));  // null nine
map.set(9, "NINE");
console.log(map.get(9), map.size);  // NINE 1
```

```python
DELETED = object()

class OpenAddressingMap:
    def __init__(self, capacity=4):
        self.cells = [None] * capacity  # None means: never used
        self.used = 0  # entries and deleted marks
        self.size = 0

    # index of the key, or -1
    def find(self, key):
        i = key % len(self.cells)
        while self.cells[i] is not None:
            if self.cells[i] is not DELETED and self.cells[i][0] == key:
                return i
            i = (i + 1) % len(self.cells)
        return -1

    def get(self, key):
        i = self.find(key)
        return None if i == -1 else self.cells[i][1]

    def set(self, key, value):
        found = self.find(key)
        if found != -1:
            self.cells[found][1] = value
            return
        if (self.used + 1) * 2 > len(self.cells):
            self.grow()
        i = key % len(self.cells)
        while self.cells[i] is not None:
            i = (i + 1) % len(self.cells)
        self.cells[i] = [key, value]
        self.used += 1
        self.size += 1

    def delete(self, key):
        i = self.find(key)
        if i == -1:
            return False
        self.cells[i] = DELETED
        self.size -= 1
        return True

    def grow(self):
        entries = [cell for cell in self.cells if cell is not None and cell is not DELETED]
        self.cells = [None] * (len(self.cells) * 2)
        self.used = self.size = 0
        for key, value in entries:
            self.set(key, value)

numbers = OpenAddressingMap(8)
numbers.set(1, "one")
numbers.set(9, "nine")  # 9 % 8 is 1 as well, so it moves on to cell 2
print(numbers.find(1), numbers.find(9))  # 1 2
numbers.delete(1)
print(numbers.get(1), numbers.get(9))  # None nine
numbers.set(9, "NINE")
print(numbers.get(9), numbers.size)  # NINE 1
```

> **Interactive animation:** `code n7-run`

<a id="9-hash-maps-and-sets-q3"></a>

#### Q3. Hash Set From Scratch

Build a set of strings with `add`, `has` and `delete`, without using a built-in set or map.

**How it works**

1. The **hash function** turns the text into a number. The remainder by the number of buckets gives the bucket.
2. Two texts can land in the same bucket. Each bucket is therefore a small list, and every operation searches only this list.
3. The **load factor** is `size / buckets`. When it passes 0.75, double the number of buckets.
4. After doubling, every key must be placed again, because the remainder changes with the number of buckets.

<a id="9-hash-maps-and-sets-q3-buckets-with-chaining-and-rehashing"></a>

##### 1. Buckets With Chaining and Rehashing **T(1) average, S(N)**

```javascript
class HashSet {
    constructor() {
        this.buckets = Array.from({ length: 4 }, () => []);
        this.size = 0;
    }
    bucketOf(key) {
        let hash = 0;
        for (const letter of key) hash = (hash * 31 + letter.codePointAt(0)) % 1000000007;
        return this.buckets[hash % this.buckets.length];
    }
    has(key) {
        return this.bucketOf(key).includes(key);
    }
    add(key) {
        if (this.has(key)) return false; // a set keeps each key once
        this.bucketOf(key).push(key);
        this.size++;
        if (this.size / this.buckets.length > 0.75) this.rehash();
        return true;
    }
    delete(key) {
        const bucket = this.bucketOf(key);
        const index = bucket.indexOf(key);
        if (index === -1) return false;
        bucket.splice(index, 1);
        this.size--;
        return true;
    }
    rehash() {
        const keys = this.buckets.flat();
        this.buckets = Array.from({ length: this.buckets.length * 2 }, () => []);
        for (const key of keys) this.bucketOf(key).push(key);
    }
}

const set = new HashSet();
console.log(set.add("ant"), set.add("bee"), set.add("cat"), set.add("ant"));  // true true true false
console.log(set.size, set.buckets.length);  // 3 4
set.add("dog");
console.log(set.size, set.buckets.length);  // 4 8
console.log(set.delete("bee"), set.has("bee"), set.has("cat"));  // true false true
```

```python
class HashSet:
    def __init__(self):
        self.buckets = [[] for _ in range(4)]
        self.size = 0

    def bucket_of(self, key):
        value = 0
        for letter in key:
            value = (value * 31 + ord(letter)) % 1000000007
        return self.buckets[value % len(self.buckets)]

    def has(self, key):
        return key in self.bucket_of(key)

    def add(self, key):
        if self.has(key):
            return False  # a set keeps each key once
        self.bucket_of(key).append(key)
        self.size += 1
        if self.size / len(self.buckets) > 0.75:
            self.rehash()
        return True

    def delete(self, key):
        bucket = self.bucket_of(key)
        if key not in bucket:
            return False
        bucket.remove(key)
        self.size -= 1
        return True

    def rehash(self):
        keys = [key for bucket in self.buckets for key in bucket]
        self.buckets = [[] for _ in range(len(self.buckets) * 2)]
        for key in keys:
            self.bucket_of(key).append(key)

names = HashSet()
print(names.add("ant"), names.add("bee"), names.add("cat"), names.add("ant"))  # True True True False
print(names.size, len(names.buckets))  # 3 4
names.add("dog")
print(names.size, len(names.buckets))  # 4 8
print(names.delete("bee"), names.has("bee"), names.has("cat"))  # True False True
```

> **Interactive animation:** `code n6-run`

<a id="9-hash-maps-and-sets-q4"></a>

#### Q4. Multiset (Counter)

Build a set that may hold the same value several times. Support `add`, `remove`, `count` and `intersection`. It is also called a **bag** or a **counter**.

**How it works**

1. A hash map stores how often each value is present. The value itself is stored only once.
2. When a count reaches 0, delete the entry. Then the number of entries is always the number of **different** values.
3. `size` counts all values with their repetitions.
4. The intersection keeps the **smaller** of the two counts.
5. Python has it built in as `collections.Counter`. JavaScript has none, so you build it with a `Map`.

<a id="9-hash-maps-and-sets-q4-hash-map-from-value-to-count"></a>

##### 1. Hash Map From Value to Count **T(1) average, S(D) for D different values**

```javascript
class Multiset {
    constructor(values = []) {
        this.counts = new Map();
        this.size = 0;
        for (const value of values) this.add(value);
    }
    add(value, times = 1) {
        this.counts.set(value, this.count(value) + times);
        this.size += times;
    }
    // removes one copy
    remove(value) {
        const count = this.count(value);
        if (count === 0) return false;
        if (count === 1) this.counts.delete(value);
        else this.counts.set(value, count - 1);
        this.size--;
        return true;
    }
    count(value) {
        return this.counts.get(value) ?? 0;
    }
    intersection(other) {
        const result = new Multiset();
        for (const [value, count] of this.counts) {
            const common = Math.min(count, other.count(value));
            if (common > 0) result.add(value, common);
        }
        return result;
    }
}

const letters = new Multiset("banana");
console.log(letters.count("a"), letters.count("x"), letters.size, letters.counts.size);  // 3 0 6 3
letters.remove("b");
console.log(letters.remove("b"), letters.size, letters.counts.size);  // false 5 2
const common = letters.intersection(new Multiset("cabana"));
console.log(common.count("a"), common.count("n"), common.size);  // 3 1 4
```

```python
class Multiset:
    def __init__(self, values=()):
        self.counts = {}
        self.size = 0
        for value in values:
            self.add(value)

    def add(self, value, times=1):
        self.counts[value] = self.count(value) + times
        self.size += times

    # removes one copy
    def remove(self, value):
        count = self.count(value)
        if count == 0:
            return False
        if count == 1:
            del self.counts[value]
        else:
            self.counts[value] = count - 1
        self.size -= 1
        return True

    def count(self, value):
        return self.counts.get(value, 0)

    def intersection(self, other):
        result = Multiset()
        for value, count in self.counts.items():
            common = min(count, other.count(value))
            if common > 0:
                result.add(value, common)
        return result

letters = Multiset("banana")
print(letters.count("a"), letters.count("x"), letters.size, len(letters.counts))  # 3 0 6 3
letters.remove("b")
print(letters.remove("b"), letters.size, len(letters.counts))  # False 5 2
common = letters.intersection(Multiset("cabana"))
print(common.count("a"), common.count("n"), common.size)  # 3 1 4
```

> **Interactive animation:** `code n23-run`

<a id="9-hash-maps-and-sets-q5"></a>

#### Q5. Bloom Filter

Answer "have I seen this value?" with very little memory. A rare wrong "yes" is allowed, a wrong "no" is not.

**How it works**

1. Start with `M` cells that are all 0. To add a value, compute `K` positions with hash functions and set these cells to 1.
2. To check a value, look at its `K` positions. If one of them is 0, the value was **certainly never added**. If all are 1, it was **probably** added.
3. A wrong "yes" happens when other values have set the same cells. More cells make it rarer. About 10 bits per value and 7 hashes give roughly 1 % wrong answers.
4. Two hash values are enough for all `K` positions: use `h1 + i * h2`.
5. You cannot delete a value, because its cells may also belong to others.
6. Databases use it to skip files that cannot contain a key. The code uses one byte per cell to stay short. A bitset needs only one bit.

<a id="9-hash-maps-and-sets-q5-several-hashes-one-row-of-bits"></a>

##### 1. Several Hashes, One Row of Bits **T(K) per operation, S(M) bits**

```javascript
class BloomFilter {
    constructor(cells, hashes) {
        this.cells = new Uint8Array(cells);
        this.hashes = hashes;
    }
    // FNV-1a: mixes each character into a 32-bit number
    hash(text, start) {
        let h = start;
        for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
        return h >>> 0; // as a number without a sign
    }
    positions(text) {
        const h1 = this.hash(text, 2166136261);
        const h2 = this.hash(text, 84696351) | 1; // odd, so never 0
        const result = [];
        for (let i = 0; i < this.hashes; i++) result.push((h1 + i * (h2 >>> 0)) % this.cells.length);
        return result;
    }
    add(text) {
        for (const p of this.positions(text)) this.cells[p] = 1;
    }
    mayContain(text) {
        return this.positions(text).every((p) => this.cells[p] === 1);
    }
}

const seen = new BloomFilter(1000, 7);
for (let i = 0; i < 100; i++) seen.add("user" + i);
console.log(seen.mayContain("user0"), seen.mayContain("user99"));  // true true
console.log(seen.mayContain("guest"));  // false
let wrong = 0;
for (let i = 0; i < 1000; i++) if (seen.mayContain("other" + i)) wrong++;
console.log(wrong + " wrong answers in 1000 questions");  // 7 wrong answers in 1000 questions
```

```python
class BloomFilter:
    def __init__(self, cells, hashes):
        self.cells = bytearray(cells)
        self.hashes = hashes

    # FNV-1a: mixes each character into a 32-bit number
    def hash(self, text, start):
        h = start
        for char in text:
            h = ((h ^ ord(char)) * 16777619) & 0xFFFFFFFF
        return h

    def positions(self, text):
        h1 = self.hash(text, 2166136261)
        h2 = self.hash(text, 84696351) | 1  # odd, so never 0
        return [(h1 + i * h2) % len(self.cells) for i in range(self.hashes)]

    def add(self, text):
        for p in self.positions(text):
            self.cells[p] = 1

    def may_contain(self, text):
        return all(self.cells[p] for p in self.positions(text))

seen = BloomFilter(1000, 7)
for i in range(100):
    seen.add("user" + str(i))
print(seen.may_contain("user0"), seen.may_contain("user99"))  # True True
print(seen.may_contain("guest"))  # False
wrong = sum(seen.may_contain("other" + str(i)) for i in range(1000))
print(str(wrong) + " wrong answers in 1000 questions")  # 7 wrong answers in 1000 questions
```

> **Interactive animation:** `code n24-run`

<a id="9-hash-maps-and-sets-q6"></a>

#### Q6. Does the Element Exist? Many Queries

<a id="9-hash-maps-and-sets-q6-dat-direct-address-table"></a>

##### 1. DAT (Direct Address Table) **T(N + M + Q), S(M)**

```javascript
// Input 1 : arr = [2, 4, 11, 15, 6, 8, 14, 9], queries = [4, 10, 17, 14]
// Output 1 : [true, false, false, true]
// Explanation 1 : 4 and 14 are in arr; 10 and 17 are not.
//
// Constraints
// 1 <= N, Q <= 10^5
// 0 <= arr[i] <= 10^6 (a DAT needs non-negative, reasonably small values)

// solution
/*
 * Checks membership for a batch of queries using a Direct Address Table (DAT).
 *
 * Algorithm Explanation:
 * 1. Find the range: get the maximum value in `arr` to size the table.
 * 2. Create the DAT: allocate an array of maxVal + 1 slots filled with 0.
 * 3. Mark: for every element x, set dat[x] = 1 (the value itself is the index).
 * 4. Query: q exists only if dat[q] === 1. An index outside the table reads as
 *    undefined, so negative or too-large queries correctly give false.
 *
 * Note: Works only for non-negative integers, and wastes space when maxVal is
 * much larger than the number of elements.
 */
function checkElementsDat(arr, queries) {
    // Step 1: Find the largest value (-1 if arr is empty, giving an empty table)
    let maxVal = -1;
    for (const x of arr) {
        if (x > maxVal) maxVal = x;
    }

    // Step 2: Create a table with indices 0..maxVal, all marked absent
    const dat = new Array(maxVal + 1).fill(0);

    // Step 3: Mark each element as present at its own index
    for (const x of arr) {
        dat[x] = 1;
    }

    // Step 4: Answer each query with a direct index lookup
    return queries.map((q) => dat[q] === 1);
}

// Test Case:
const arr = [2, 4, 11, 15, 6, 8, 14, 9];
const queries = [4, 10, 17, 14];
console.log(checkElementsDat(arr, queries)); // [ true, false, false, true ]

// Time Complexity: O(N + M + Q) - Finding maxVal and marking elements take O(N), allocating the table takes O(M), and Q lookups take O(1) each.
// Space Complexity: O(M) auxiliary - The table has M + 1 slots, where M = max(arr), plus O(Q) for the returned array.
```

```python
# Input 1 : arr = [2, 4, 11, 15, 6, 8, 14, 9], queries = [4, 10, 17, 14]
# Output 1 : [True, False, False, True]
# Explanation 1 : 4 and 14 are in arr; 10 and 17 are not.
#
# Constraints
# 1 <= N, Q <= 10^5
# 0 <= arr[i] <= 10^6 (a DAT needs non-negative, reasonably small values)

# solution
# Checks membership for a batch of queries using a Direct Address Table (DAT).
#
# Algorithm Explanation:
# 1. Find the range: get the maximum value in `arr` to size the table.
# 2. Create the DAT: allocate a list of `max_val + 1` slots filled with 0.
# 3. Mark: for every element x, set dat[x] = 1 (the value itself is the index).
# 4. Query: q exists only if it is inside the table range and dat[q] == 1.
#
# Note: Works only for non-negative integers, and wastes space when max_val is
# much larger than the number of elements.
def check_elements_dat(arr, queries):
    # Step 1: Find the largest value (-1 if arr is empty, giving an empty table)
    max_val = max(arr, default=-1)

    # Step 2: Create a table with indices 0..max_val, all marked absent
    dat = [0] * (max_val + 1)

    # Step 3: Mark each element as present at its own index
    for x in arr:
        dat[x] = 1

    # Step 4: Answer each query with a direct index lookup.
    # The range check avoids an IndexError for large q, and stops a negative q
    # from wrapping around to the end of the Python list.
    result = []
    for q in queries:
        result.append(0 <= q <= max_val and dat[q] == 1)
    return result

# Test Case:
arr = [2, 4, 11, 15, 6, 8, 14, 9]
queries = [4, 10, 17, 14]
print(check_elements_dat(arr, queries))  # [True, False, False, True]

# Time Complexity: O(N + M + Q) - Finding max_val and marking elements take O(N), allocating the table takes O(M), and Q lookups take O(1) each.
# Space Complexity: O(M) auxiliary - The table has M + 1 slots, where M = max(arr), plus O(Q) for the returned list.
```

<a id="9-hash-maps-and-sets-q6-hash-set"></a>

##### 2. Hash Set **T(N + Q), S(N)**

```javascript
// Input 1 : arr = [2, 4, 11, 15, 6, 8, 14, 9], queries = [4, 10, 17, 14]
// Output 1 : [true, false, false, true]
// Explanation 1 : 4 and 14 are in arr; 10 and 17 are not.
//
// Constraints
// 1 <= N, Q <= 10^5
// -10^9 <= arr[i] <= 10^9

// solution
/*
 * Checks membership for a batch of queries using a hash set.
 *
 * Algorithm Explanation:
 * 1. Pre-process: put every element of `arr` into a Set (backed by a hash table).
 * 2. Query: test elementsSet.has(q), which takes O(1) average time, instead of
 *    scanning `arr` in O(N) for every query.
 *
 * Note: Unlike a DAT, a Set also handles negative and very large values, and its
 * space depends on the number of distinct elements, not on the maximum value.
 */
function checkElementsSet(arr, queries) {
    // Step 1: Build a hash set from arr
    const elementsSet = new Set(arr);

    // Step 2: Look up each query in the set
    return queries.map((q) => elementsSet.has(q));
}

// Test Case:
const arr = [2, 4, 11, 15, 6, 8, 14, 9];
const queries = [4, 10, 17, 14];
console.log(checkElementsSet(arr, queries)); // [ true, false, false, true ]

// Time Complexity: O(N + Q) average - Building the Set takes O(N) and each of the Q lookups takes O(1) on average (O(N) each in the worst case if all keys collide).
// Space Complexity: O(N) auxiliary - The Set stores up to N distinct elements, plus O(Q) for the returned array.
```

```python
# Input 1 : arr = [2, 4, 11, 15, 6, 8, 14, 9], queries = [4, 10, 17, 14]
# Output 1 : [True, False, False, True]
# Explanation 1 : 4 and 14 are in arr; 10 and 17 are not.
#
# Constraints
# 1 <= N, Q <= 10^5
# -10^9 <= arr[i] <= 10^9

# solution
# Checks membership for a batch of queries using a hash set.
#
# Algorithm Explanation:
# 1. Pre-process: put every element of `arr` into a set (backed by a hash table).
# 2. Query: test `q in elements_set`, which takes O(1) average time, instead of
#    scanning `arr` in O(N) for every query.
# Note: Unlike a DAT, a set also handles negative and very large values, and its
# space depends on the number of distinct elements, not on the maximum value.
def check_elements_set(arr, queries):
    # Step 1: Build a hash set from arr
    elements_set = set(arr)

    # Step 2: Look up each query in the set
    return [q in elements_set for q in queries]

# Test Case:
arr = [2, 4, 11, 15, 6, 8, 14, 9]
queries = [4, 10, 17, 14]
print(check_elements_set(arr, queries))  # [True, False, False, True]

# Time Complexity: O(N + Q) average - Building the set takes O(N) and each of the Q lookups takes O(1) on average (O(N) each in the worst case if all keys collide).
# Space Complexity: O(N) auxiliary - The set stores up to N distinct elements, plus O(Q) for the returned list.
```

> **Interactive animation:** `my-t44-q01`

---

<a id="unit-3"></a>

## Unit 3 — Trees

Binary trees, search trees, B-trees, heaps and tries: every node leads to smaller trees below it.

---

<a id="10-binary-trees"></a>

## 10. Binary Trees

### Theory

- **DFS** `O(N) time, O(H) space` <!-- good -->
- **BFS** `O(N) time, O(W) space` <!-- good -->
- **Height, balanced** `about log2 N` <!-- great -->
- **Height, worst case** `N` <!-- bad -->

A **tree** stores data as a hierarchy. It is made of **nodes**. Each node holds a value (`val`) and references to the nodes directly below it, its **children**. The most common kind is the **binary tree**, where a node has at most two children, called the **left** and the **right** child.

In this topic `N` is the number of nodes, `H` is the height, and `W` is the number of nodes on the fullest level.

1. **One entrance.** The top node is the **root**. A program holds only a reference to the root and reaches everything else from there.
2. **One parent.** Every node except the root has exactly one parent. So there is exactly one route from the root to each node, and a walk downwards never meets the same node twice. That is why trees need no "visited" set.
3. **Edges point down.** A node knows its children, but normally not its parent. To get information back up, you **return** it from a function.
4. **The invariant that makes trees easy**: the left child and the right child are themselves roots of smaller trees. Whatever is true for the whole tree can be asked again for each part.

<a id="10-binary-trees-the-words-you-need"></a>

#### The words you need

1. **Root**: the topmost node, the only one without a parent.
2. **Parent** and **child**: the upper and the lower end of one connection.
3. **Edge**: the connection itself. It is normally directed, from parent to child.
4. **Leaf**: a node with no children.
5. **Intermediate node**: a node that has a parent and at least one child.
6. **Subtree**: a node together with all its descendants.
7. **Path**: one continuous sequence of nodes joined by edges.
8. **Depth** of a node: the number of **edges** between the root and that node. The root has depth 0.
9. **Height** of a tree: here the number of **nodes** on the longest way from the root down to a leaf. A single node has height 1 and an empty tree has height 0.

> **Diagram:** `tr-parts` — Every Node Is the Root of Its Own Smaller Tree. In the tree 7 → (3 → 1, 5), (9 → 8): root 7 at depth 0, leaves 1, 5, 8 at depth 2, height 3, and the left subtree 3 with 1 and 5.

> **Warning**
>
> Books disagree about height. Some count edges, so a single node has height 0. This topic counts nodes, because then "no tree" is 0 and the recursive rule stays short: `height = 1 + max(left height, right height)`. In an interview, say which definition you use.

<a id="10-binary-trees-depth-first-search-dfs"></a>

#### Depth-first search (DFS)

DFS goes down one branch as far as it can. Then it **backtracks** to the last node that still has an unvisited child and goes down there. Recursion fits perfectly: handle the node, call the function for the left child, call it for the right child, and stop at `null`.

Each node is passed three times: on the way in, between its two subtrees, and on the way out. The moment you choose to **process** the node gives the order its name:

1. **Preorder**: node, left, right. The node comes **before** its subtrees. This is the most common order. Use it when a parent must be handled first: copying, building, or handing information down.
2. **Inorder**: left, node, right. Nodes come from left to right. In a binary search tree this is **sorted order**.
3. **Postorder**: left, right, node. The node comes **after** its subtrees. It is used least as a printed order, but it is what you need when a node's answer depends on the answers of its children, such as a height or a sum.

> **Diagram:** `tr-dfs-orders` — One Walk, Three Moments to Process a Node. For the tree 7 → (3 → 1, 5), (9 → 8): preorder 7 3 1 5 9 8, inorder 1 3 5 7 8 9, postorder 1 5 3 8 9 7.

```javascript
// One DFS walk that records all three orders
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function threeOrders(root) {
    const pre = [], mid = [], post = [];
    const dfs = (node) => {
        if (!node) return;
        pre.push(node.val); // on the way in
        dfs(node.left);
        mid.push(node.val); // the left side is done
        dfs(node.right);
        post.push(node.val); // both sides are done
    };
    dfs(root);
    return [pre, mid, post].map((order) => order.join(" "));
}

console.log(threeOrders(build([7, 3, 9, 1, 5, 8])));  // [ '7 3 1 5 9 8', '1 3 5 7 8 9', '1 5 3 8 9 7' ]

// Time Complexity: O(N) - each node is entered once
// Space Complexity: O(H) for the open calls, plus the output
```

```python
# One DFS walk that records all three orders
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def three_orders(root):
    pre, mid, post = [], [], []

    def dfs(node):
        if not node:
            return
        pre.append(node.val)  # on the way in
        dfs(node.left)
        mid.append(node.val)  # the left side is done
        dfs(node.right)
        post.append(node.val)  # both sides are done

    dfs(root)
    return [" ".join(map(str, order)) for order in (pre, mid, post)]

print(three_orders(build([7, 3, 9, 1, 5, 8])))  # ['7 3 1 5 9 8', '1 3 5 7 8 9', '1 5 3 8 9 7']

# Time Complexity: O(N) - each node is entered once
# Space Complexity: O(H) for the open calls, plus the output
```

> **Interactive animation:** `code 12-c1`

<a id="10-binary-trees-why-recursion-works-on-a-tree"></a>

#### Why recursion works on a tree

1. Each call gets its own **stack frame**: its own `node`, its own local variables, and the line where it has to continue.
2. When a call starts another call, it is paused and the new frame goes on top of the **call stack**. When the upper call returns, its frame is removed and the paused call continues right after the call, with the returned value.
3. So the stack always holds exactly the nodes on the way from the root to the current node. That is why DFS needs `O(H)` memory.
4. Information can travel in two directions. **Down** through parameters (a limit, a depth, a column number), and **up** through return values (a height, a sum, a yes or no).
5. To write such a function you do not have to follow every call. Decide what the function promises to return for **any** subtree, assume that it already works for the two children, and write only the step that combines them. The base case is the empty tree.

> **Diagram:** `tr-bubble` — Each Call Returns One Answer About Its Own Subtree. Heights in the tree 7 → (3 → 1, 5), (9 → 8): leaves return 1, nodes 3 and 9 return 2, and 7 returns 1 + max(2, 2) = 3.

<a id="10-binary-trees-breadth-first-search-bfs"></a>

#### Breadth-first search (BFS)

BFS visits the tree **level by level**, from left to right. It cannot follow one branch, so it must remember which nodes still have to be visited, in the order in which they were found. First found, first visited: that is a **queue**.

1. Put the root into the queue.
2. Take the node at the front, process it, and add its children at the back.
3. Repeat until the queue is empty.

Why this gives levels: all nodes of depth `d` are in the queue before any node of depth `d + 1`, because each child is added behind everything that is already waiting. Therefore the first time BFS reaches a target, it has found one with the **smallest depth**, which is the shortest path from the root.

Often you must also know **where a level ends**. This variant is called **level-order traversal**. At the moment a level starts, the queue contains exactly the nodes of that level, so read its length first and then process that many nodes.

> **Diagram:** `tr-bfs-queue` — At the Start of a Level, the Queue Holds Exactly That Level. Queue [7], then [3, 9], then [1, 5, 8], then empty.

```javascript
// Level-order traversal: BFS that knows where each level ends
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function levels(root) {
    const result = [];
    const queue = root ? [root] : [];
    while (queue.length > 0) {
        const size = queue.length; // the queue now holds one full level
        const level = [];
        for (let i = 0; i < size; i++) {
            const node = queue.shift();
            level.push(node.val);
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
        result.push(level);
    }
    return result;
}

console.log(levels(build([7, 3, 9, 1, 5, 8])));  // [ [ 7 ], [ 3, 9 ], [ 1, 5, 8 ] ]

// Time Complexity: O(N) - each node enters and leaves the queue once
// Space Complexity: O(W) - the queue holds at most two neighbouring levels
```

```python
# Level-order traversal: BFS that knows where each level ends
from collections import deque

# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def levels(root):
    result = []
    queue = deque([root] if root else [])
    while queue:
        size = len(queue)  # the queue now holds one full level
        level = []
        for _ in range(size):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result

print(levels(build([7, 3, 9, 1, 5, 8])))  # [[7], [3, 9], [1, 5, 8]]

# Time Complexity: O(N) - each node enters and leaves the queue once
# Space Complexity: O(W) - the queue holds at most two neighbouring levels
```

> **Interactive animation:** `code 12-c2`

<a id="10-binary-trees-what-the-traversals-cost"></a>

#### What the traversals cost

1. **Time is `O(N)` for both.** Every node is processed once, with a fixed amount of work.
2. **DFS memory is `O(H)`**: one stack frame for each node on the current route.
   1. In a **balanced** tree each level doubles the number of nodes, so the height is only about `log2 N`. A million nodes need about 20 levels.
   2. In the **worst case** every node has one child. The tree is a chain, `H = N`, and DFS needs `O(N)` memory.
3. **BFS memory is `O(W)`**: the waiting nodes. In a full tree the last level holds about half of all nodes, `N / 2`, so the worst case is `O(N)`.
4. The shapes that hurt are opposite. A chain is bad for DFS and costs BFS only one slot. A full tree is bad for BFS and cheap for DFS.

> **Diagram:** `tr-costs` — The Shape Decides Which Traversal Needs Memory. 15 nodes in a full tree: DFS keeps 4, BFS keeps 8. 15 nodes in a chain: DFS keeps 15, BFS keeps 1.

> **Warning**
>
> In JavaScript `queue.shift()` may move all remaining elements one place forward. This is fine for interview-size inputs. For very large trees keep an index to the front instead (`const node = queue[head++]`), or collect the next level in a new array. In Python use `deque.popleft()`, never `list.pop(0)`.

> **Analogy** 🏢
>
> **Picture it — a question sent through a company**
>
> The director wants to know how many people work in the company. She asks her two managers for the size of their teams, and each manager asks the people below. Someone without a team answers "1" at once. Every manager adds the two answers, adds 1, and reports a single number. Nobody needs to see the whole company. That is DFS with return values.
>
> BFS is the fire drill: floor by floor from the top, and no one starts on the next floor before the current one is finished.
>
> On paper, draw the tree and write next to each node, in a second colour, the **value its call returns**. Fill in the leaves first and work upwards. For BFS draw the queue as a row under the tree and put a bar `|` where each level ends.

<a id="10-binary-trees-where-it-is-used-file-systems"></a>

#### Where it is used: file systems

1. Many operating systems organise storage as a tree. The root directory is the root, and each folder or file is a node.
2. A folder can contain files and more folders, so it has any number of children, not only two. A file is a leaf.
3. A file path such as `/home/ana/notes.txt` is the route from the root to a leaf. Opening it means one step down per name, so the cost depends on the depth and not on how many files the disk holds.
4. "How large is this folder?" is a **postorder** DFS: the size of a folder is known only after the sizes of everything inside it. Clicking through folders is simply walking along the edges.

<a id="10-binary-trees-types-of-binary-trees"></a>

#### Types of Binary Trees

1. **Full Binary Tree**: Every node has either 0 or 2 children.
2. **Complete Binary Tree**: All levels completely filled except possibly the last, which is filled left-to-right.
3. **Perfect Binary Tree**: All internal nodes have 2 children and all leaves are at the exact same depth.
4. **Degenerate Tree**: Each parent has only one child (behaves as a linked list).
5. **Balanced Binary Tree**: Heights of left and right subtrees of every node differ by at most 1.

> **Diagram:** `th-tree-types` — Types of Binary Trees.

<a id="10-binary-trees-binary-tree-traversal-complexities"></a>

#### Binary Tree Traversal Complexities

1. **Recursive DFS Traversals (Pre-order, In-order, Post-order)**: Visits every node once in `O(N)` time and uses `O(H)` auxiliary recursion call-stack space, where `H` is the tree height — `O(log N)` for a balanced binary tree and `O(N)` in the worst case for a degenerate (skewed) tree.
2. **Iterative DFS Traversals (Explicit Stack)**: Pushes and pops each node a constant number of times in `O(N)` time. Uses `O(H)` auxiliary stack space along the active root-to-descendant path (`O(log N)` balanced, `O(N)` skewed), plus `O(N)` output space when returning all `N` node values.
3. **Level-Order BFS Traversals & Tree Views (Queue)**: With a true `O(1)` FIFO queue (`collections.deque` or head-pointer queue), every node is enqueued and dequeued once in `O(N)` time (using a plain array with `shift()` / `pop(0)` shifts up to `O(W)` elements per dequeue and degrades to `O(N2)` worst-case on wide trees). Uses `O(W)` auxiliary queue space where `W` is the maximum level width — up to `⌈N / 2⌉ = O(N)` on the leaf level of a complete/perfect binary tree (`O(1)` on a skewed tree).
4. **Level-Order Serialization & Deserialization**: Processes `N` nodes and `N + 1` null child markers (`2N + 1 = O(N)` entries) in `O(N)` time with an `O(1)` queue (`O(N2)` worst-case with array `shift()` / `pop(0)`), using `O(W)` (up to `O(N)`) auxiliary queue space and `O(N)` output space for the serialized array or reconstructed tree.

> **Diagram:** `th-tree-orders` — Four Ways to Visit a Tree.

<a id="10-binary-trees-tree-recursion-strategy"></a>

#### Tree Recursion Strategy

- **Proactive Approach**: Check conditions before making recursive calls (e.g. `if (node.left != null)`).
- **Reactive Approach**: Allow recursive calls to handle null nodes as base cases (e.g. `if (node == null) return`). Often produces cleaner, less bug-prone code.

> **Diagram:** `th-tree-answers-up` — Answers From Below — Height and Diameter in One Pass.

<a id="10-binary-trees-morris-inorder-traversal"></a>

#### Morris Inorder Traversal

- An iterative tree traversal technique that achieves `O(1)` auxiliary space without using recursion or an explicit stack by temporarily threading leaf predecessors to their successor roots.

> **Diagram:** `dm24-morris-threaded-tree` — Morris In-Order Traversal — Temporary Predecessor Threads (O(1) Space).

```text
Morris Inorder Traversal — Threading Mechanism:
Original Binary Tree with temporary predecessor threads (dotted lines):

                (10) ◄──────────────────┐
               /    \                   │
             /        \                 │
          (20) ◄─────┐ (30)             │ thread from 80 to 10
         /    \      │    \             │
       (40)   (50)◄─┐│    (60)◄──┐      │
        │      / \  ││    /      │      │
      thread  (70)(80)─┘ (90)────┘      │
      to 20   │          thread to 60   │
              thread                    │
              to 50 ────────────────────┘

Algorithm Step-by-Step Rules:
1. If curr.left == null:
   - Visit curr (print / store curr.val)
   - Move curr = curr.right
2. Else:
   - Find inorder predecessor: pred = rightmost node of curr.left (while pred.right != null && pred.right != curr)
   - Case A: If pred.right == null (first visit to curr):
             Create thread: pred.right = curr
             Move curr = curr.left
   - Case B: If pred.right == curr (second visit, left subtree is done):
             Remove thread: pred.right = null
             Visit curr (print / store curr.val)
             Move curr = curr.right

Inorder Traversal Output:
[ 40, 20, 70, 50, 80, 10, 30, 90, 60 ]
Space Complexity: O(1) auxiliary (tree is restored to its exact original state upon completion)
```

- Algorithm:

1. If `curr.left == null`: Visit `curr`, move to `curr.right`.
2. Else find inorder predecessor (rightmost node of left subtree):

- If `pred.right == null`: Thread it (`pred.right = curr`), move `curr = curr.left`.

- **Strength — Natural for hierarchies.** Nested data keeps its structure, and code for one node covers the whole tree.
- **Strength — Short routes.** In a balanced tree any node is about `log2 N` steps from the root, and a balanced search tree finds, adds and removes values in `O(log N)`.
- **Weakness — The shape can go bad.** Without balancing, a tree can become a chain, and `O(log N)` turns into `O(N)`.
- **Weakness — No direct access and no way up.** You cannot jump to "node 7", and a node normally does not know its parent.

> **Tip**
>
> A tree is a special graph: connected, and without cycles. DFS and BFS return in the Graphs topic. The only new part there is a "visited" set, because a graph can lead you back to a node you already know.

### Implementation

<a id="10-binary-trees-q1"></a>

#### Q1. Binary Tree Class

Build a binary tree class with `insert`, `has`, `height`, `levels` and `delete`. The values have no order.

**How it works**

1. A node holds a value and two references, `left` and `right`. The tree itself only stores the root.
2. **Insert**: visit the nodes level by level and use the first free place. So the tree stays complete and as flat as possible.
3. **Delete**: copy the value of the **last** node over the deleted value, then remove the last node. No gap appears.
4. The height is found by recursion: 1 plus the height of the taller side.
5. A queue visits the levels from top to bottom. An index marks its front, because `shift()` would move all elements.

<a id="10-binary-trees-q1-fill-the-levels-with-a-queue"></a>

##### 1. Fill the Levels With a Queue **T(N) per operation, S(W) for the widest level**

```javascript
class TreeNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
    }
}

class BinaryTree {
    constructor(values = []) {
        this.root = null;
        for (const value of values) this.insert(value);
    }
    // all nodes, level by level
    nodes() {
        const queue = this.root ? [this.root] : [];
        for (let front = 0; front < queue.length; front++) {
            const node = queue[front];
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
        return queue;
    }
    insert(value) {
        const node = new TreeNode(value);
        if (!this.root) {
            this.root = node;
            return;
        }
        const parent = this.nodes().find((n) => !n.left || !n.right);
        if (!parent.left) parent.left = node;
        else parent.right = node;
    }
    has(value) {
        return this.nodes().some((node) => node.value === value);
    }
    height(node = this.root) {
        return node ? 1 + Math.max(this.height(node.left), this.height(node.right)) : 0;
    }
    levels() {
        const result = [];
        let level = this.root ? [this.root] : [];
        while (level.length) {
            result.push(level.map((node) => node.value));
            level = level.flatMap((node) => [node.left, node.right]).filter(Boolean);
        }
        return result;
    }
    delete(value) {
        const nodes = this.nodes();
        const target = nodes.find((node) => node.value === value);
        if (!target) return false;
        const last = nodes.at(-1);
        target.value = last.value;
        if (last === this.root) this.root = null;
        for (const node of nodes) {
            if (node.left === last) node.left = null;
            if (node.right === last) node.right = null;
        }
        return true;
    }
}

const tree = new BinaryTree([1, 2, 3, 4, 5, 6]);
console.log(tree.levels().map((level) => level.join(" ")).join(" | "));  // 1 | 2 3 | 4 5 6
console.log(tree.height(), tree.has(5), tree.has(9));  // 3 true false
tree.delete(2);
console.log(tree.levels().map((level) => level.join(" ")).join(" | "));  // 1 | 6 3 | 4 5
```

```python
class TreeNode:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

class BinaryTree:
    def __init__(self, values=()):
        self.root = None
        for value in values:
            self.insert(value)

    # all nodes, level by level
    def nodes(self):
        queue = [self.root] if self.root else []
        for node in queue:  # the list grows while we walk through it
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        return queue

    def insert(self, value):
        node = TreeNode(value)
        if self.root is None:
            self.root = node
            return
        parent = next(n for n in self.nodes() if not n.left or not n.right)
        if not parent.left:
            parent.left = node
        else:
            parent.right = node

    def has(self, value):
        return any(node.value == value for node in self.nodes())

    def height(self):
        def walk(node):
            return 1 + max(walk(node.left), walk(node.right)) if node else 0
        return walk(self.root)

    def levels(self):
        result = []
        level = [self.root] if self.root else []
        while level:
            result.append([node.value for node in level])
            level = [child for node in level for child in (node.left, node.right) if child]
        return result

    def delete(self, value):
        nodes = self.nodes()
        target = next((node for node in nodes if node.value == value), None)
        if target is None:
            return False
        last = nodes[-1]
        target.value = last.value
        if last is self.root:
            self.root = None
        for node in nodes:
            if node.left is last:
                node.left = None
            if node.right is last:
                node.right = None
        return True

tree = BinaryTree([1, 2, 3, 4, 5, 6])
print(" | ".join(" ".join(map(str, level)) for level in tree.levels()))  # 1 | 2 3 | 4 5 6
print(tree.height(), tree.has(5), tree.has(9))  # 3 True False
tree.delete(2)
print(" | ".join(" ".join(map(str, level)) for level in tree.levels()))  # 1 | 6 3 | 4 5
```

> **Interactive animation:** `code n25-run`

<a id="10-binary-trees-q2"></a>

#### Q2. Preorder Traversal

<a id="10-binary-trees-q2-recursive-dfs-root-left-right"></a>

##### 1. Recursive DFS (Root → Left → Right) **T(N), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function preOrderTraversal(node) {
    if (node === null) return;
    process.stdout.write(node.data + " "); // Visit the node
    preOrderTraversal(node.left); // Traverse left subtree
    preOrderTraversal(node.right); // Traverse right subtree
}

const leaf = (data) => ({ data, left: null, right: null });
preOrderTraversal({ data: 1, left: { data: 2, left: leaf(4), right: leaf(5) }, right: leaf(3) });  // 1 2 4 5 3

// Time Complexity : O(N)
// Time Complexity Explanation : preOrderTraversal makes two recursive calls per non-null node, visiting all N binary tree nodes once with O(1) work per frame.
// Space Complexity : O(H)
// Space Complexity Explanation : Uses O(H) auxiliary call-stack frames proportional to tree height H (O(log N) balanced, O(N) worst-case skewed).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def pre_order(node):
    if node is None:
        return
    print(node.data, end=" ")  # visit the node before its children
    pre_order(node.left)
    pre_order(node.right)

pre_order(Node(1, Node(2, Node(4), Node(5)), Node(3)))  # 1 2 4 5 3
print()

# Time Complexity : O(N)
# Space Complexity : O(H)
```

> **Interactive animation:** `my-t37-q01`

<a id="10-binary-trees-q3"></a>

#### Q3. Inorder Traversal

<a id="10-binary-trees-q3-recursive-dfs-left-root-right"></a>

##### 1. Recursive DFS (Left → Root → Right) **T(N), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function inOrderTraversal(node) {
    if (node === null) return;
    inOrderTraversal(node.left); // Traverse left subtree
    process.stdout.write(node.data + " "); // Visit the node
    inOrderTraversal(node.right); // Traverse right subtree
}

const root = {
    data: 1,
    left: {
        data: 2,
        left: { data: 4, left: null, right: null },
        right: { data: 5, left: null, right: null }
    },
    right: {
        data: 3,
        left: { data: 6, left: null, right: null },
        right: { data: 7, left: null, right: null }
    }
};

//     1
//    / \
//   2   3
//  / \  / \
// 4  5 6   7

inOrderTraversal(root); // 4 2 5 1 6 3 7

// Time Complexity : O(N)
// Time Complexity Explanation : inOrderTraversal visits all N nodes of the binary tree once across left and right recursive calls, performing O(1) work per node.
// Space Complexity : O(H)
// Space Complexity Explanation : Maximum recursion call-stack depth equals the binary tree height H (O(log N) balanced, O(N) worst-case skewed).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def in_order(node):
    if node is None:
        return
    in_order(node.left)
    print(node.data, end=" ")  # visit the node between its children
    in_order(node.right)

in_order(Node(1, Node(2, Node(4), Node(5)), Node(3)))  # 4 2 5 1 3
print()

# Time Complexity : O(N)
# Space Complexity : O(H)
```

> **Interactive animation:** `my-t37-q02`

<a id="10-binary-trees-q4"></a>

#### Q4. Postorder Traversal

<a id="10-binary-trees-q4-recursive-dfs-left-right-root"></a>

##### 1. Recursive DFS (Left → Right → Root) **T(N), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
function postOrderTraversal(node) {
    if (node === null) return;
    postOrderTraversal(node.left); // Traverse left subtree
    postOrderTraversal(node.right); // Traverse right subtree
    process.stdout.write(node.data + " "); // Visit the node
}

const root = {
    data: 1,
    left: {
        data: 2,
        left: { data: 4, left: null, right: null },
        right: { data: 5, left: null, right: null }
    },
    right: {
        data: 3,
        left: { data: 6, left: null, right: null },
        right: { data: 7, left: null, right: null }
    }
};

//     1
//    / \
//   2   3
//  / \  / \
// 4  5 6   7

postOrderTraversal(root); // 4 5 2 6 7 3 1

// Time Complexity : O(N)
// Time Complexity Explanation : postOrderTraversal visits each of the N binary tree nodes once (and N + 1 null base cases) with O(1) operations per recursive frame.
// Space Complexity : O(H)
// Space Complexity Explanation : Recursion call-stack depth reaches tree height H (O(log N) for a balanced binary tree, O(N) worst-case for a skewed tree).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def post_order(node):
    if node is None:
        return
    post_order(node.left)
    post_order(node.right)
    print(node.data, end=" ")  # visit the node after its children

post_order(Node(1, Node(2, Node(4), Node(5)), Node(3)))  # 4 5 2 3 1
print()

# Time Complexity : O(N)
# Space Complexity : O(H)
```

> **Interactive animation:** `my-t37-q03`

<a id="10-binary-trees-q5"></a>

#### Q5. Iterative Inorder Traversal

<a id="10-binary-trees-q5-stack"></a>

##### 1. Stack **T(N), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Node {
  constructor(data) {
    this.data = data;    // The value of the node
    this.left = null;    // Pointer to the left child
    this.right = null;   // Pointer to the right child
  }
}

class Pair {
  constructor(node, state) {
    this.node = node;    // The current node
    this.state = state;  // 0 = “go to left”, 1 = “visit”, 2 = “go to right/finish”
  }
}

function iterativeInOrderTraversal(root) {
  if (root === null) return;

  const stack = [];
  // Start by pushing the root with state = 0 (i.e. we haven’t visited its left subtree yet)
  stack.push(new Pair(root, 0));

  while (stack.length > 0) {
    const top = stack[stack.length - 1];

    if (top.state === 0) {
      // state 0: “go down to left subtree if it exists”
      if (top.node.left !== null) {
        // push the left child with state = 0
        stack.push(new Pair(top.node.left, 0));
      }
      // mark this node as “next, we should visit it” (state = 1)
      top.state = 1;

    } else if (top.state === 1) {
      // state 1: “we are now visiting the node itself”
      process.stdout.write(top.node.data + " "); // Print the node's data

      // after printing, if there’s a right child, push it to the stack (to traverse its subtree)
      if (top.node.right !== null) {
        stack.push(new Pair(top.node.right, 0));
      }
      // mark this node as “completely done” (state = 2)
      top.state = 2;

    } else {
      // state 2: “we have visited left, printed this node, and visited right”
      // so we can pop it off and go back up
      stack.pop();
    }
  }

  // The traversal is complete, and all nodes have been printed in in-order
}

const root = new Node(1);
root.left = new Node(2);
root.right = new Node(3);
root.left.left = new Node(4);
root.left.right = new Node(5);
root.right.left = new Node(6);
root.right.right = new Node(7);

//     1
//    / \
//   2   3
//  / \  / \
// 4  5 6   7

iterativeInOrderTraversal(root); // 4 2 5 1 6 3 7

// Time Complexity : O(N)
// Time Complexity Explanation : Every node enters stack once and transitions through state 0, state 1 (printing data), and state 2 (pop), executing exactly 3N O(1) loop steps for N nodes.
// Space Complexity : O(H)
// Space Complexity Explanation : stack stores at most H + 1 Pair(node, state) entries along a single root-to-leaf path (O(log N) balanced, O(N) worst-case skewed).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def iterative_in_order(root):
    result = []
    stack = [(root, 0)] if root else []
    while stack:
        node, state = stack.pop()
        if state == 0:  # first the left side, then come back
            stack.append((node, 1))
            if node.left:
                stack.append((node.left, 0))
        else:  # the left side is done: visit, then go right
            result.append(node.data)
            if node.right:
                stack.append((node.right, 0))
    return result

root = Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6), Node(7)))
print(iterative_in_order(root))  # [4, 2, 5, 1, 6, 3, 7]

# Time Complexity : O(N)
# Space Complexity : O(H)
```

> **Interactive animation:** `my-t37-q04`

<a id="10-binary-trees-q6"></a>

#### Q6. Iterative Level-Order Traversal

<a id="10-binary-trees-q6-queue"></a>

##### 1. Queue **T(N^2), S(W)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
class Node {
    constructor(data) {
        this.data = data;    // The value of the node
        this.left = null;    // Pointer to the left child
        this.right = null;   // Pointer to the right child
    }
}

function levelOrderTraversal(root) {
    if (root === null) return;

    const queue = [];
    queue.push(root);

    while (queue.length > 0) {
        const levelSize = queue.length; // Get the number of nodes at the current level
        for (let i = 0; i < levelSize; i++) {
            // Step 1: dequeue the next node
            const node = queue.shift(); // Dequeue the front node

            // Step 2: process the node
            process.stdout.write(node.data + " "); // Print the node's data

            // Step 3: enqueue children for the next level
            // Enqueue the left child if it exists
            if (node.left) queue.push(node.left);
            // Enqueue the right child if it exists
            if (node.right) queue.push(node.right);
        }
    }

}

// The traversal is complete, and all nodes have been printed level by level

const root = new Node(1);
root.left = new Node(2);
root.right = new Node(3);
root.left.left = new Node(4);
root.left.right = new Node(5);
root.right.left = new Node(6);
root.right.right = new Node(7);

//     1
//    / \
//   2   3
//  / \  / \
// 4  5 6   7

levelOrderTraversal(root); // 1 2 3 4 5 6 7

// Time Complexity : O(N^2) worst-case (O(N) with O(1) queue)
// Time Complexity Explanation : BFS visits all N nodes once, but queue.shift() on a plain JS Array shifts up to O(W) (~N/2) remaining nodes per dequeue on wide/complete binary trees.
// Space Complexity : O(W) (up to O(N))
// Space Complexity Explanation : queue stores at most W nodes from the widest tree level simultaneously (up to ceil(N / 2) = O(N) in a complete binary tree) with no output array.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
from collections import deque

class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def level_order(root):
    if root is None:
        return []
    result, queue = [], deque([root])
    while queue:
        node = queue.popleft()
        result.append(node.data)
        if node.left:
            queue.append(node.left)
        if node.right:
            queue.append(node.right)
    return result

root = Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6), Node(7)))
print(level_order(root))  # [1, 2, 3, 4, 5, 6, 7]

# Time Complexity : O(N^2) worst-case (O(N) with O(1) queue)
# Space Complexity : O(W) (up to O(N))
```

> **Interactive animation:** `my-t37-q05`

<a id="10-binary-trees-q7"></a>

#### Q7. Morris Inorder Traversal

```text
Morris Inorder Traversal — Threading Mechanism:
Original Binary Tree with temporary predecessor threads (dotted lines):

                (10) ◄──────────────────┐
               /    \                   │
             /        \                 │
          (20) ◄─────┐ (30)             │ thread from 80 to 10
         /    \      │    \             │
       (40)   (50)◄─┐│    (60)◄──┐      │
        │      / \  ││    /      │      │
      thread  (70)(80)─┘ (90)────┘      │
      to 20   │          thread to 60   │
              thread                    │
              to 50 ────────────────────┘

Algorithm Step-by-Step Rules:
1. If curr.left == null:
   - Visit curr (print / store curr.val)
   - Move curr = curr.right
2. Else:
   - Find inorder predecessor: pred = rightmost node of curr.left (while pred.right != null && pred.right != curr)
   - Case A: If pred.right == null (first visit to curr):
             Create thread: pred.right = curr
             Move curr = curr.left
   - Case B: If pred.right == curr (second visit, left subtree is done):
             Remove thread: pred.right = null
             Visit curr (print / store curr.val)
             Move curr = curr.right

Inorder Traversal Output:
[ 40, 20, 70, 50, 80, 10, 30, 90, 60 ]
Space Complexity: O(1) auxiliary (tree is restored to its exact original state upon completion)
```

<a id="10-binary-trees-q7-iterative-inorder-traversal-without-stack"></a>

##### 1. Iterative Inorder Traversal without Stack **T(N), S(1)**

```javascript
// Input 1 : morrisInorderTraversal(root)
// Output 1 : [10, 30, 40, 45, 50, 60, 65, 80, 90]

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION:
 * ----------------------
 * Morris Traversal is an iterative method to perform an Inorder Tree Traversal (Left -> Root -> Right)
 * with O(1) auxiliary space, avoiding the usage of recursion (system stack) or an explicit stack.
 *
 * It achieves this by modifying the tree structure temporarily during traversal:
 *
 * 1. Initialize `current` as the root.
 * 2. Loop while `current` is not NULL:
 * a. If `current` has no left child:
 * - It means we have processed the left side (or it doesn't exist).
 * - Visit (print/store) `current`.
 * - Move to the right child (`current = current.right`).
 * b. If `current` has a left child:
 * - Find the "Inorder Predecessor" of `current`. This is the rightmost node
 * in the left subtree.
 * - CHECK THE PREDECESSOR'S RIGHT CHILD:
 * i. If the predecessor's right child is NULL:
 * - This is the first time we are visiting this left subtree.
 * - Create a "thread" (temporary link) by setting predecessor.right = current.
 * - Move `current` to the left child to continue traversal.
 * ii. If the predecessor's right child is `current`:
 * - This means the thread already exists, so we have finished visiting the left subtree
 * and utilized the thread to return to the root.
 * - Remove the thread (restore the tree structure) by setting predecessor.right = NULL.
 * - Visit (print/store) `current`.
 * - Move to the right child (`current = current.right`).
 */

// Condition to add node values to result array
// 1. If left node of current is null
//   - add current node value to result
//   - move to right child
// 2. If right most node of curent's left subtree has right child as null
//   - add current node value to result
//   - break the link by setting right most node's right to null
//   - move towards right

/**
 * Performs Morris Inorder Traversal on a binary tree without using extra memory
 * (no stack or recursion). It temporarily threads the tree to remember where
 * to return after finishing each left subtree.
 *
 * @param {TreeNode|null} root – the root of the binary tree
 * @returns {Array<number>} – values of nodes in inorder sequence
 */
function morrisInorderTraversal(root) {
    const result = [];       // Will hold the inorder sequence
    let current = root;      // Start traversal at the root

    // Continue until we've processed every node
    while (current) {
        // Case 1: No left child → we can visit this node and go right
        // Explanation: If there is no left subtree, this node is the next in Inorder sequence.
        if (current.left == null) { // OR !current.left
            result.push(current.val);   // "Visit" the node (Step 2.a in algorithm)
            current = current.right;    // Move to right subtree
        }
        // Case 2: There is a left subtree → we need to process it first,
        // but we also need a way to come back to 'current' afterward.
        // So here we find the inorder predecessor to create a temporary thread.
        else {
            // Find the inorder predecessor of current i.e. rightmost
            // The rightmost node in current.left subtree
            let rightMost = getRightmost(current.left, current);

            // If rightMost.right is null, we haven't threaded it yet:
            // This indicates we are starting the traversal of the left subtree.
            if (rightMost.right == null) {
                // Create a temporary thread back to current (Step 2.b.i)
                rightMost.right = current;
                // Move down into the left subtree to process it
                current = current.left;
            }
            // Otherwise, the thread already exists, which means:
            //  - we've finished visiting the left subtree,
            //  - and we've returned to current via that thread.
            else {
                // Undo the thread to restore the original tree (Step 2.b.ii)
                rightMost.right = null;
                // "Visit" current now that left subtree is done
                result.push(current.val);
                // Move to right subtree to continue traversal, this completes current's processing
                // Here we have two scenarios:
                // 1. We might move right after finishing left and visiting current
                // 2. We might go back to the original node using the thread we created earlier. Then we move right.
                // Also here we have restored the tree structure by removing the thread.
                current = current.right;
            }
        }
    }

    return result;
}

function getRightmost(node, current) {
    // Loop to find the rightmost node of the left child.
    // We stop if we reach null OR if we find a node pointing back to current (existing thread).
    while (node.right && node.right !== current) {
        node = node.right;
    }
    return node;
}

//       50
//      /  \
//    30    80
//   /  \   /  \
//  10  45 60  90
//      /   \
//     40   65

const root = {
    val: 50,
    left: {
        val: 30,
        left: { val: 10, left: null, right: null },
        right: {
            val: 45,
            left: { val: 40, left: null, right: null },
            right: null
        }
    },
    right: {
        val: 80,
        left: {
            val: 60,
            left: null,
            right: { val: 65, left: null, right: null }
        },
        right: { val: 90, left: null, right: null }
    }
};

// Test Case 1 : console.log(morrisInorderTraversal(root)); // Expected: [10, 30, 40, 45, 50, 60, 65, 80, 90]

// Time Complexity : O(N)
// Time Complexity Explanation : Although getRightmost runs inside while (current), every tree edge is traversed at most 3 times across predecessor lookup, thread creation, and thread removal, yielding O(N) amortized time.
// Space Complexity : O(1) auxiliary, O(N) total
// Space Complexity Explanation : Maintains only O(1) pointer variables (current, rightMost) by temporarily threading existing leaf/predecessor right pointers without recursion or a stack, plus O(N) output space for result.
```

```python
# Input 1 : morrisInorderTraversal(root)
# Output 1 : [10, 30, 40, 45, 50, 60, 65, 80, 90]

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def morris_inorder(root):
    result, current = [], root
    while current:
        if current.left is None:
            result.append(current.data)
            current = current.right
            continue
        # the predecessor is the rightmost node of the left subtree
        pred = current.left
        while pred.right and pred.right is not current:
            pred = pred.right
        if pred.right is None:
            pred.right = current  # thread: the way back
            current = current.left
        else:
            pred.right = None  # left side is done, remove the thread
            result.append(current.data)
            current = current.right
    return result

root = Node(50, Node(30, Node(10), Node(45, Node(40))),
            Node(80, Node(60, None, Node(65)), Node(90)))
print(morris_inorder(root))  # [10, 30, 40, 45, 50, 60, 65, 80, 90]

# Time Complexity : O(N)
# Space Complexity : O(1) auxiliary, O(N) total
```

> **Interactive animation:** `my-t43-q02`

<a id="10-binary-trees-q8"></a>

#### Q8. N-ary Tree

Build a tree in which a node can have any number of children, such as folders on a disk or replies to a comment.

**How it works**

1. Instead of `left` and `right`, each node holds a **list** of children.
2. The walks stay the same as in a binary tree. Only "left, then right" becomes a loop over all children.
3. **Add** needs the parent. Find it first, then append the new node to its list.
4. **Remove** takes a node out of the list of its parent. Its whole subtree disappears with it.
5. There is no inorder walk, because there is no middle between many children.

<a id="10-binary-trees-q8-a-list-of-children-in-every-node"></a>

##### 1. A List of Children in Every Node **T(N) per search, S(N)**

```javascript
class TreeNode {
    constructor(value) {
        this.value = value;
        this.children = [];
    }
}

class NaryTree {
    constructor(rootValue) {
        this.root = new TreeNode(rootValue);
    }
    find(value, node = this.root) {
        if (node.value === value) return node;
        for (const child of node.children) {
            const found = this.find(value, child);
            if (found) return found;
        }
        return null;
    }
    add(parentValue, value) {
        const parent = this.find(parentValue);
        if (!parent) return false;
        parent.children.push(new TreeNode(value));
        return true;
    }
    // removes the first match below the root, with everything under it
    remove(value, node = this.root) {
        const index = node.children.findIndex((child) => child.value === value);
        if (index >= 0) {
            node.children.splice(index, 1);
            return true;
        }
        return node.children.some((child) => this.remove(value, child));
    }
    preorder(node = this.root) {
        return [node.value, ...node.children.flatMap((child) => this.preorder(child))];
    }
    height(node = this.root) {
        return 1 + Math.max(0, ...node.children.map((child) => this.height(child)));
    }
}

const disk = new NaryTree("home");
disk.add("home", "photos");
disk.add("home", "music");
disk.add("photos", "2025");
disk.add("photos", "2026");
disk.add("2026", "summer");
console.log(disk.preorder().join(" "));  // home photos 2025 2026 summer music
console.log(disk.height(), disk.add("videos", "new"));  // 4 false
console.log(disk.remove("2026"), disk.preorder().join(" "));  // true home photos 2025 music
```

```python
class TreeNode:
    def __init__(self, value):
        self.value = value
        self.children = []

class NaryTree:
    def __init__(self, root_value):
        self.root = TreeNode(root_value)

    def find(self, value, node=None):
        node = node or self.root
        if node.value == value:
            return node
        for child in node.children:
            found = self.find(value, child)
            if found:
                return found
        return None

    def add(self, parent_value, value):
        parent = self.find(parent_value)
        if parent is None:
            return False
        parent.children.append(TreeNode(value))
        return True

    # removes the first match below the root, with everything under it
    def remove(self, value, node=None):
        node = node or self.root
        for index, child in enumerate(node.children):
            if child.value == value:
                node.children.pop(index)
                return True
        return any(self.remove(value, child) for child in node.children)

    def preorder(self, node=None):
        node = node or self.root
        return [node.value] + [v for child in node.children for v in self.preorder(child)]

    def height(self, node=None):
        node = node or self.root
        return 1 + max((self.height(child) for child in node.children), default=0)

disk = NaryTree("home")
disk.add("home", "photos")
disk.add("home", "music")
disk.add("photos", "2025")
disk.add("photos", "2026")
disk.add("2026", "summer")
print(*disk.preorder())  # home photos 2025 2026 summer music
print(disk.height(), disk.add("videos", "new"))  # 4 False
print(disk.remove("2026"), *disk.preorder())  # True home photos 2025 music
```

> **Interactive animation:** `code n26-run`

### Operations and Transformations

<a id="10-binary-trees-op1"></a>

#### Q1. Height of a Binary Tree, Counted in Edges

<a id="10-binary-trees-op1-recursion"></a>

##### 1. Recursion **T(N), S(N)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
const heightOfBinaryTreeInEdges = (() => {
  // cache maps each node → its height in edges
  const cache = new WeakMap();

  return function height(root) {
    if (!root) return -1;           // empty tree has height –1 in edges ***
    if (cache.has(root))            // if we’ve seen this node before…
      return cache.get(root);       // …short-circuit to the cached value

    // otherwise compute recursively
    const lh = height(root.left);
    const rh = height(root.right);
    const h  = 1 + Math.max(lh, rh);

    cache.set(root, h);             // store for next time
    return h;
  };
})();

const root = {
    value: 1,
    left: {
        value: 2,
        left: { value: 4, left: null, right: null },
        right: { value: 5, left: null, right: null }
    },
    right: {
        value: 3,
        left: { value: 6, left: null, right: null },
        right: { value: 7, left: null, right: null }
    }
};

//        1
//       / \
//      2   3
//     /\   /\
//    4  5 6  7

const height = heightOfBinaryTreeInEdges(root);

console.log(height);  // 2

// Time Complexity : O(N)
// Time Complexity Explanation : Memoized recursive height visits each of the N nodes once on the initial call (and O(1) on cached repeat calls via cache.has(root)), doing O(1) WeakMap and Math.max work per node.
// Space Complexity : O(N)
// Space Complexity Explanation : The closure WeakMap cache stores a computed height entry for every visited node (N entries across the tree) alongside O(H) recursion call-stack frames.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right

def height_in_edges(root):
    if root is None:
        return -1  # so that a leaf has height 0
    return 1 + max(height_in_edges(root.left), height_in_edges(root.right))

root = Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6), Node(7)))
print(height_in_edges(root))  # 2

# Time Complexity : O(N)
# Space Complexity : O(N)
```

> **Interactive animation:** `my-t43-q09`

<a id="10-binary-trees-op2"></a>

#### Q2. Height of a Binary Tree, Counted in Nodes

<a id="10-binary-trees-op2-recursion"></a>

##### 1. Recursion **T(N), S(N)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
const heightOfBinaryTreeInNodes = (() => {
    // cache maps each node → its height in nodes
    const cache = new WeakMap();
    return function height(root) {
        if (!root) return 0;            // empty tree has height 0 in nodes ***
        if (cache.has(root))            // if we’ve seen this node before…
        return cache.get(root);         // …short-circuit to the cached value

        // otherwise compute recursively
        const lh = height(root.left);
        const rh = height(root.right);
        const h  = 1 + Math.max(lh, rh);

        cache.set(root, h);             // store for next time
        return h;
    };
})();

const root = {
    value: 1,
    left: {
        value: 2,
        left: { value: 4, left: null, right: null },
        right: { value: 5, left: null, right: null }
    },
    right: {
        value: 3,
        left: { value: 6, left: null, right: null },
        right: { value: 7, left: null, right: null }
    }
};

//        1
//       / \
//      2   3
//     /\   /\
//    4  5 6  7

const height = heightOfBinaryTreeInNodes(root);

console.log(height);  // 3

// Time Complexity : O(N)
// Time Complexity Explanation : Memoized recursive height visits each of the N nodes once (with O(1) WeakMap short-circuiting on repeated nodes), performing O(1) work per node.
// Space Complexity : O(N)
// Space Complexity Explanation : The closure WeakMap cache retains a height mapping for all N visited tree nodes in addition to O(H) recursion call-stack depth.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right

def height_in_nodes(root):
    if root is None:
        return 0  # so that a leaf has height 1
    return 1 + max(height_in_nodes(root.left), height_in_nodes(root.right))

root = Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6), Node(7)))
print(height_in_nodes(root))  # 3

# Time Complexity : O(N)
# Space Complexity : O(N)
```

> **Interactive animation:** `my-t43-q10`

<a id="10-binary-trees-op3"></a>

#### Q3. Diameter of a Binary Tree

<a id="10-binary-trees-op3-top-down-height-recomputation-brute-force"></a>

##### 1. Top-Down Height Recomputation (Brute Force) **T(N^2), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ==========================================
 * ALGORITHM EXPLANATION
 * ==========================================
 * Problem: Find the length of the longest path between any two nodes in a tree.
 * This path may or may not pass through the root.
 *
 * Approach: Explicit Top-Down Calculation (Brute Force equivalent on Tree)
 *
 * 1. Definition: The diameter of a tree is the maximum value of the path passing
 * through a specific node, which is calculated as:
 * (Height of Left Subtree) + (Height of Right Subtree) + (Edges connecting to root).
 *
 * 2. Strategy:
 * - Initialize a variable `dia` to 0 to track the maximum path found so far.
 * - Define a helper function `height(node)` to find the depth of a specific node.
 * - Define a traversal function `solveForDia(node)` that visits every node in the tree.
 *
 * 3. Execution for each node:
 * - Calculate the height of the left child (`lh`).
 * - Calculate the height of the right child (`rh`).
 * - The longest path passing strictly through the current node is `lh + rh + 2`.
 * (Note: The +2 accounts for the edges connecting the left child to current and right child to current).
 * - Update `dia` if this path is larger than the previous maximum.
 * - Recursively apply this logic to left and right children to ensure we check
 * every possible "turning point" in the tree.
 *
 * 4. Return the final `dia`.
 *
 * Visual Concept:
 *
 * ==========================================
 */

/**
 * Definition for a binary tree node.
 */
function TreeNode(val, left, right) {
    // Initialize value, default to 0 if undefined
    this.val = (val === undefined ? 0 : val);
    // Initialize left pointer, default to null
    this.left = (left === undefined ? null : left);
    // Initialize right pointer, default to null
    this.right = (right === undefined ? null : right);
}

/**
 * @param {TreeNode} root
 * @return {number}
 */
var diameterOfBinaryTree = function (root) {
    // Initialize diameter to 0. This variable is accessible via closure
    // by the helper functions below.
    let dia = 0;

    // Helper function to calculate height of a node
    // Returns -1 for null to align with the logic (edges count)
    const height = (node) => {
        // Base case: If node is empty, return -1.
        // This ensures that a leaf node returns 0 ( -1 + 1 = 0 ).
        if (node === null) return -1;

        // Recursively calculate height of left subtree
        const lh = height(node.left);
        // Recursively calculate height of right subtree
        const rh = height(node.right);

        // Current height is max of children + 1 (current level)
        return Math.max(lh, rh) + 1;
    };

    // Helper function to traverse and calculate diameter
    const solveForDia = (node) => {
        // Base case: Stop recursion if node is null
        if (node === null) return;

        // Calculate height of left and right subtrees
        // Note: calling height() here makes this O(N^2)
        // We are re-calculating height for every node visited.
        const lh = height(node.left);
        const rh = height(node.right);

        // Update diameter: path through current node = lh + rh + 2
        // If lh/rh are -1 (null), the math becomes: -1 + -1 + 2 = 0 (correct for single node)
        dia = Math.max(dia, lh + rh + 2);

        // Recurse on children to check if a longer path exists
        // rooted at the left child or the right child.
        solveForDia(node.left);
        solveForDia(node.right);
    };

    // Start the process from the root
    solveForDia(root);

    // Return the maximum diameter found
    return dia;
};

// --- Helper to run and print tests ---
function runTest(testName, root, expected) {
    const result = diameterOfBinaryTree(root);
  console.log(`${testName}: expected ${expected}, got ${result}`);
}

// --- Test Case 1: Standard Example ---
//       1
//      / \
//     2   3
//    / \
//   4   5
// Diameter path: [4,2,1,3] or [5,2,1,3], length = 3
const tree1 = new TreeNode(1);
tree1.left = new TreeNode(2);
tree1.right = new TreeNode(3);
tree1.left.left = new TreeNode(4);
tree1.left.right = new TreeNode(5);
runTest("Standard Tree", tree1, 3);

// --- Test Case 2: Skewed Tree (Line) ---
//   1
//    \
//     2
//      \
//       3
// Diameter path: [1,2,3], length = 2 (edges)
const tree2 = new TreeNode(1);
tree2.right = new TreeNode(2);
tree2.right.right = new TreeNode(3);
runTest("Skewed Tree", tree2, 2);

// --- Test Case 3: Single Node ---
//   1
// Diameter: 0 (no edges)
const tree3 = new TreeNode(1);
runTest("Single Node", tree3, 0);

// --- Test Case 4: Larger Diameter not through Root ---
//         1
//        /
//       2
//      / \
//     3   4
//    /     \
//   5       6
// Path: [5,3,2,4,6], length = 4
const tree4 = new TreeNode(1);
tree4.left = new TreeNode(2);
tree4.left.left = new TreeNode(3);
tree4.left.right = new TreeNode(4);
tree4.left.left.left = new TreeNode(5);
tree4.left.right.right = new TreeNode(6);

runTest("Diameter not passing through root", tree4, 4);

// Test Case 2 : console.log(`Expected: ${expected} | Got: ${result}`);

// Time Complexity : O(N^2)
// Time Complexity Explanation : solveForDia visits all N nodes and calls height(node.left) and height(node.right) at each node, summing subtree sizes across levels for O(N log N) balanced and O(N^2) worst-case skewed time.
// Space Complexity : O(H)
// Space Complexity Explanation : At any point, the combined recursion call stack of solveForDia and height has depth at most H, where H is tree height (O(log N) balanced, O(N) skewed).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def height(root):
    if root is None:
        return -1
    return 1 + max(height(root.left), height(root.right))

def diameter(root):
    if root is None:
        return 0
    # the longest path through this node, counted in edges
    through = height(root.left) + height(root.right) + 2
    return max(through, diameter(root.left), diameter(root.right))

root = TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(5)), TreeNode(3))
print(diameter(root))  # 3
print(diameter(TreeNode(1, TreeNode(2, TreeNode(3)))))  # 2
print(diameter(TreeNode(1)))  # 0

# Time Complexity : O(N^2)
# Space Complexity : O(H)
```

> **Interactive animation:** `my-t43-q11`

<a id="10-binary-trees-op3-single-pass-post-order-dfs"></a>

##### 2. Single-Pass Post-Order DFS **T(N), S(H)**

```javascript
// Input 1 : 1
// Output 1 : 3
//
// Input 2 : 1
// Output 2 : 4

// Constraints
// 0 <= N <= 10^5

// solution
/**
 * Definition for a binary tree node.
 * @param {any} data
 */
function TreeNode(data) {
  this.data  = data;
  this.left  = null;
  this.right = null;
}

/**
 * Computes the diameter of a binary tree in terms of number of edges.
 * The diameter is the length of the longest path between any two nodes.
 *
 * We do a single post‐order traversal. At each node:
 *   1. Recurse to get the height (in nodes) of left and right subtrees.
 *   2. The longest path “through” this node uses leftHeight + rightHeight edges.
 *   3. Update a running maximum diameter.
 *   4. Return this node’s height = 1 + max(leftHeight, rightHeight).
 *
 * @param {TreeNode|null} root
 * @returns {number} the diameter (max number of edges on any path)
 */
function diameterOfBinaryTree(root) {
  let maxDiameter = 0;

  /**
   * Helper to compute subtree height (in nodes) and update maxDiameter.
   * @param {TreeNode|null} node
   * @returns {number} height of this subtree (in nodes)
   */
  function height(node) {
    if (node === null) {
      // empty subtree has height 0 nodes
      return 0;
    }

    // recursively compute heights of left and right
    const leftH  = height(node.left);
    const rightH = height(node.right);

    // path through current node spans leftH + rightH edges
    maxDiameter = Math.max(maxDiameter, leftH + rightH);

    // height in nodes = 1 (this node) + max of children
    return 1 + Math.max(leftH, rightH);
  }

  // kick off the recursion
  height(root);
  return maxDiameter;
}

// Helper to build a tree node quickly
function build(val, left = null, right = null) {
  const n = new TreeNode(val);
  n.left  = left;
  n.right = right;
  return n;
}

// 1) Empty tree
// → 0  (no edges)

// 2) Single node
const single = new TreeNode(1);
// → 0  (no edges between distinct nodes)

// 3) Two‐node tree:
//   1
//    \
//     2
const twoNode = build(1, null, build(2));
// → 1  (one edge between 1 and 2)

// 4) Perfect binary tree of height 2 (7 nodes):
//         1
//       /   \
//      2     3
//     / \   / \
//    4   5 6   7
const perfect = build(
  1,
  build(2, build(4), build(5)),
  build(3, build(6), build(7))
);
// → 4  (path 4–2–1–3–7 has 4 edges)

// 5) Skewed chain of 4 nodes:
// 1 - 2 - 3 - 4
const chain = build(1, build(2, build(3, build(4))));
// → 3  (path from 1 to 4 has 3 edges)

// 6) Unbalanced example:
//       1
//      /
//     2
//      \
//       3
//      / \
//     4   5
const unbalanced = build(
  1,
  build(2, null, build(3, build(4), build(5)))
);

// Test Case 1 : console.log("Test 1 – Empty:", diameterOfBinaryTree(null)); // Expected: 0  (no edges)
// Test Case 2 : console.log("Test 2 – Single:", diameterOfBinaryTree(single)); // Expected: 0  (no edges between distinct nodes)

// Time Complexity : O(N)
// Time Complexity Explanation : Post-order helper height(node) visits every node once, computing subtree height and updating maxDiameter with leftH + rightH in O(1) work per node.
// Space Complexity : O(H)
// Space Complexity Explanation : Recursive height calls consume O(H) call-stack frames up to the binary tree height H (O(log N) balanced, O(N) skewed), plus O(1) closure variable maxDiameter.
```

```python
# Input 1 : 1
# Output 1 : 3
#
# Input 2 : 1
# Output 2 : 4

# Constraints
# 0 <= N <= 10^5

# solution
class TreeNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def diameter_of_binary_tree(root):
    best = 0

    def depth(node):
        nonlocal best
        if node is None:
            return 0
        left, right = depth(node.left), depth(node.right)
        best = max(best, left + right)  # edges of the path through node
        return 1 + max(left, right)

    depth(root)
    return best

root = TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(5)), TreeNode(3))
print(diameter_of_binary_tree(root))  # 3
print(diameter_of_binary_tree(TreeNode(1)))  # 0
print(diameter_of_binary_tree(None))  # 0

# Time Complexity : O(N)
# Space Complexity : O(H)
```

> **Interactive animation:** `adv-t46-q01`

<a id="10-binary-trees-op4"></a>

#### Q4. Balanced Binary Tree Validation

A binary tree is **height-balanced** when at **every** node the heights of the left and the right subtree differ by at most 1. Return whether the given tree is balanced.

```text
          6
        /   \
       4     9
      /     / \
     2     8   10
    /
   1

-> false     at node 4 the left height is 2 and the right height is 0
```

**How to think about it**

1. The rule speaks about every node, not only the root. In the example the root sees heights 3 and 2, which is fine, but node 4 breaks the rule.
2. So at each node you need the heights of both subtrees. A height has a simple recursive form: a tree is one node taller than its taller subtree, `1 + max(left, right)`. An empty tree has height 0.
3. Heights come **from below**, so this is postorder work: first both children, then the node.
4. If every call returns only its height, a problem gets lost. Node 4 notices the difference of 2, returns its height 3, and node 6 compares 3 with 2 and is satisfied. But one unbalanced subtree makes the whole tree unbalanced, so the parents have to be told.
5. A height is never negative. Use that: return **-1** as a signal for "unbalanced". Each parent that receives -1 passes it on, and it reaches the root.

> **Diagram:** `tr-balanced` — One Unbalanced Node Is Enough, Even When the Root Looks Fine. In 6 → (4 → 2 → 1), (9 → 8, 10): node 4 has heights 2 and 0 and returns -1; node 6 would accept 3 and 2, but it receives -1.

<a id="10-binary-trees-op4-measure-the-heights-again-at-every-node"></a>

##### 1. Measure the heights again at every node **T(N × H), S(H)**

Follow the definition literally: compute both heights at this node, compare them, then check the two children in the same way. The weakness is repeated work. The height of a deep node is computed once for each of its ancestors.

```javascript
// Approach: Measure the heights again at every node
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function height(node) {
    if (!node) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}

function isBalanced(root) {
    if (!root) return true;
    const left = height(root.left), right = height(root.right);
    if (Math.abs(left - right) > 1) return false;
    // these calls walk through the same nodes again
    return isBalanced(root.left) && isBalanced(root.right);
}

console.log(isBalanced(build([6, 4, 9, 2, null, 8, 10, 1])));  // false
console.log(isBalanced(build([6, 4, 9, 2, 5, 8, 10, 1])));  // true

// Time Complexity: O(N * H) - a node is measured once for each of its ancestors
// Space Complexity: O(H) - the call stack
```

```python
# Approach: Measure the heights again at every node
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def height(node):
    if not node:
        return 0
    return 1 + max(height(node.left), height(node.right))

def is_balanced(root):
    if not root:
        return True
    left, right = height(root.left), height(root.right)
    if abs(left - right) > 1:
        return False
    # these calls walk through the same nodes again
    return is_balanced(root.left) and is_balanced(root.right)

print(is_balanced(build([6, 4, 9, 2, None, 8, 10, 1])))  # False
print(is_balanced(build([6, 4, 9, 2, 5, 8, 10, 1])))  # True

# Time Complexity: O(N * H) - a node is measured once for each of its ancestors
# Space Complexity: O(H) - the call stack
```

<a id="10-binary-trees-op4-one-pass-return-the-height-or-1"></a>

##### 2. One pass: return the height or -1 **T(N), S(H)**

Each call returns one number with two meanings: the height of its subtree if that is balanced, or -1 if it is not.

1. Empty tree → return 0.
2. Ask both children. If one of them returns -1, return -1.
3. If the two heights differ by more than 1, return -1.
4. Otherwise return `1 + max(left, right)`.

The whole tree is balanced exactly when the root does not return -1. The tests cover an empty tree, one node, a chain, and two deep sides whose heights are equal at the root although both sides are unbalanced inside.

```javascript
// Approach: One pass: return the height or -1
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function isBalanced(root) {
    return heightOrSignal(root) !== -1;
}

function heightOrSignal(node) {
    if (!node) return 0;
    const left = heightOrSignal(node.left);
    const right = heightOrSignal(node.right);
    // a -1 from either side goes on to the parent
    if (left === -1 || right === -1) return -1;
    // a difference above 1 breaks the rule at this node
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}

console.log(isBalanced(build([6, 4, 9, 2, null, 8, 10, 1])));  // false
console.log(isBalanced(build([6, 4, 9, 2, 5, 8, 10, 1])));  // true
console.log(isBalanced(build([])));  // true
console.log(isBalanced(build([1])));  // true
console.log(isBalanced(build([1, 2])));  // true
console.log(isBalanced(build([1, 2, null, 3])));  // false
console.log(isBalanced(build([1, 2, 2, 3, null, null, 3, 4, null, null, 4])));  // false

// Time Complexity: O(N) - each node is visited once, with constant work
// Space Complexity: O(H) - the call stack; O(N) if the tree is a chain
```

```python
# Approach: One pass: return the height or -1
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def is_balanced(root):
    return height_or_signal(root) != -1

def height_or_signal(node):
    if not node:
        return 0
    left = height_or_signal(node.left)
    right = height_or_signal(node.right)
    # a -1 from either side goes on to the parent
    if left == -1 or right == -1:
        return -1
    # a difference above 1 breaks the rule at this node
    if abs(left - right) > 1:
        return -1
    return 1 + max(left, right)

print(is_balanced(build([6, 4, 9, 2, None, 8, 10, 1])))  # False
print(is_balanced(build([6, 4, 9, 2, 5, 8, 10, 1])))  # True
print(is_balanced(build([])))  # True
print(is_balanced(build([1])))  # True
print(is_balanced(build([1, 2])))  # True
print(is_balanced(build([1, 2, None, 3])))  # False
print(is_balanced(build([1, 2, 2, 3, None, None, 3, 4, None, None, 4])))  # False

# Time Complexity: O(N) - each node is visited once, with constant work
# Space Complexity: O(H) - the call stack; O(N) if the tree is a chain
```

> **Tip**
>
> You can also check the left result **before** you start the right call and return -1 at once. The worst case stays `O(N)`, but an unbalanced left side then saves the whole walk through the right side. Another version returns a pair `(balanced, height)`: more to write, but no number with a double meaning.

> **Interactive animation:** `code 12-q2`

<a id="10-binary-trees-op5"></a>

#### Q5. Identical Binary Trees

<a id="10-binary-trees-op5-walk-both-trees-together"></a>

##### 1. Walk Both Trees Together **T(min(N, M)), S(min(H1, H2))**

```javascript
// Input 1 : 1 1
// Output 1 : true
//
// Input 2 : 1 1
// Output 2 : false

// Constraints
// 1 <= Number of nodes in binary tree <= 10^5

// solution
/**
 * Definition for a binary tree node.
 * @param {number} data
 */
function TreeNode(data) {
  this.data  = data;
  this.left  = null;
  this.right = null;
}

/**
 * Checks whether two binary trees are identical.
 * Returns 1 if they are identical, 0 otherwise.
 *
 * Two binary trees are identical if:
 *  1) Both are empty (null), or
 *  2) Both are non-empty, their root values are equal, and
 *     their left subtrees are identical, and
 *     their right subtrees are identical.
 *
 * @param {TreeNode|null} A
 * @param {TreeNode|null} B
 * @returns {number} 1 if identical, 0 if not
 *
 * Time Complexity:  O(min(N, M)) – visits each corresponding node pair at most once
 * Space Complexity: O(min(H1, H2)) – recursion stack up to the smaller tree height
 */
function areIdentical(A, B) {
  // both empty → identical
  if (A === null && B === null) {
    return 1;
  }
  // one empty, one not → not identical
  if (A === null || B === null) {
    return 0;
  }
  // root values differ → not identical
  if (A.data !== B.data) {
    return 0;
  }
  // both non-empty and same root: check subtrees
  return (areIdentical(A.left, B.left) && areIdentical(A.right, B.right)) ? 1 : 0;
}

/** === Test Cases === **/

// Helper to build a node
function build(val, left = null, right = null) {
  const node = new TreeNode(val);
  node.left  = left;
  node.right = right;
  return node;
}

// 1) Identical simple trees:
//    1       1
//   / \     / \
//  2   3   2   3
const t1a = build(1, build(2), build(3));
const t1b = build(1, build(2), build(3));
// → 1

// 2) Different root value:
//    1       2
//   / \     / \
//  2   3   2   3
const t2a = build(1, build(2), build(3));
const t2b = build(2, build(2), build(3));
// → 0

// 3) Different structure:
//    1       1
//   /         \
//  2           2
const t3a = build(1, build(2), null);
const t3b = build(1, null, build(2));
// → 0

// 4) One tree empty, one non-empty
// → 0

// 5) Both empty
// → 1

// 6) Larger identical trees:
const leftSub = build(2, build(4), build(5));
const rightSub = build(3, build(6), build(7));
const largeA = build(1, leftSub, rightSub);
const largeB = build(1, build(2, build(4), build(5)), build(3, build(6), build(7)));

// Test Case 1 : console.log('Test 1 (identical):', areIdentical(t1a, t1b)); // Expected: 1
// Test Case 2 : console.log('Test 2 (root mismatch):', areIdentical(t2a, t2b)); // Expected: 0

// Time Complexity : O(min(N, M))
// Time Complexity Explanation : areIdentical compares corresponding nodes of A (N nodes) and B (M nodes) and short-circuits on the first null or data mismatch, visiting at most min(N, M) node pairs.
// Space Complexity : O(min(H1, H2))
// Space Complexity Explanation : Lockstep recursion terminates whenever either subtree becomes null, using at most O(min(H1, H2)) call-stack frames where H1 and H2 are the two tree heights.
```

```python
# Input 1 : 1 1
# Output 1 : true
#
# Input 2 : 1 1
# Output 2 : false

# Constraints
# 1 <= Number of nodes in binary tree <= 10^5

# solution
class TreeNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def are_identical(a, b):
    if a is None and b is None:
        return 1
    if a is None or b is None or a.data != b.data:
        return 0
    return 1 if are_identical(a.left, b.left) and are_identical(a.right, b.right) else 0

print(are_identical(TreeNode(1, TreeNode(2), TreeNode(3)), TreeNode(1, TreeNode(2), TreeNode(3))))  # 1
print(are_identical(TreeNode(1, TreeNode(2)), TreeNode(1, None, TreeNode(2))))  # 0

# Time Complexity : O(min(N, M))
# Space Complexity : O(min(H1, H2))
```

> **Interactive animation:** `adv-t46-q02`

<a id="10-binary-trees-op6"></a>

#### Q6. Invert Binary Tree

Turn a binary tree into its mirror image and return its root.

```text
      4                    4
     / \                  / \
    9   2       ->       2   9
     \ / \              / \ /
     6 7  3            3  7 6

levels: [4, 9, 2, null, 6, 7, 3]   ->   [4, 2, 9, 3, 7, 6]
```

**How to think about it**

1. Hold a mirror next to the tree: everything on the left appears on the right. Look at one pair of siblings, 7 and 3 under node 2. In the mirror they have changed places under the **same parent**.
2. That is true for every pair of siblings, so the whole inversion is one small action, repeated at **every node**: swap the left and the right child.
3. When 9 moves to the right, its child 6 goes with it. You swap whole **subtrees**, not two values. Swapping only the values would fail as soon as the two sides have different shapes, as they do here.
4. A swap changes only the two references of one node and does not disturb the work at other nodes. So the **order of the visits does not matter**: any traversal works, as long as it reaches every node once.

> **Diagram:** `tr-invert` — Swap Whole Subtrees, Then Repeat Inside Each One. Tree 4 → (9 → right 6), (2 → 7, 3): swapping at 4 moves 9 together with its 6; the swaps at 2 and 9 finish the mirror.

<a id="10-binary-trees-op6-recursive-dfs"></a>

##### 1. Recursive DFS **T(N), S(H)**

Swap the two children, then ask the same function to invert each of them. An empty tree has nothing to invert, so return `null`. The tests cover an empty tree, one node, a node with a single child, and a chain.

```javascript
// Approach: Recursive DFS
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function invertTree(root) {
    // an empty tree has nothing to invert
    if (!root) return null;
    // exchange the whole subtrees
    [root.left, root.right] = [root.right, root.left];
    invertTree(root.left);
    invertTree(root.right);
    return root;
}

console.log(show(invertTree(build([4, 9, 2, null, 6, 7, 3]))));  // [4,2,9,3,7,6]
console.log(show(invertTree(build([]))));  // []
console.log(show(invertTree(build([1]))));  // [1]
console.log(show(invertTree(build([1, 2]))));  // [1,null,2]
console.log(show(invertTree(build([1, 2, null, 3]))));  // [1,null,2,null,3]

// Time Complexity: O(N) - every node is visited once and swapped once
// Space Complexity: O(H) - the call stack; O(N) if the tree is a chain
```

```python
# Approach: Recursive DFS
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def invert_tree(root):
    # an empty tree has nothing to invert
    if not root:
        return None
    # exchange the whole subtrees
    root.left, root.right = root.right, root.left
    invert_tree(root.left)
    invert_tree(root.right)
    return root

print(show(invert_tree(build([4, 9, 2, None, 6, 7, 3]))))  # [4, 2, 9, 3, 7, 6]
print(show(invert_tree(build([]))))  # []
print(show(invert_tree(build([1]))))  # [1]
print(show(invert_tree(build([1, 2]))))  # [1, None, 2]
print(show(invert_tree(build([1, 2, None, 3]))))  # [1, None, 2, None, 3]

# Time Complexity: O(N) - every node is visited once and swapped once
# Space Complexity: O(H) - the call stack; O(N) if the tree is a chain
```

<a id="10-binary-trees-op6-iterative-dfs-with-your-own-stack"></a>

##### 2. Iterative DFS with your own stack **T(N), S(H)**

Recursion works because the language keeps a **call stack** of nodes that still have work to do. You can keep such a stack yourself.

1. Put the root on the stack.
2. Pop the top node and swap its children.
3. Push the children that exist, so that their subtrees are inverted later.
4. When the stack is empty, every node has been processed.

On the example the stack changes like this:

```text
stack (top on the right)   popped   after the swap at this node
[4]                        4        left = 2, right = 9
[2, 9]                     9        left = 6, right = null
[2, 6]                     6        a leaf
[2]                        2        left = 3, right = 7
[3, 7]                     7        a leaf
[3]                        3        a leaf
[]                         done
```

```javascript
// Approach: Iterative DFS with your own stack
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function invertTree(root) {
    if (!root) return null;
    const stack = [root]; // nodes whose children still have to be swapped
    while (stack.length > 0) {
        const node = stack.pop();
        // exchange the whole subtrees
        [node.left, node.right] = [node.right, node.left];
        if (node.left) stack.push(node.left);
        if (node.right) stack.push(node.right);
    }
    return root;
}

console.log(show(invertTree(build([4, 9, 2, null, 6, 7, 3]))));  // [4,2,9,3,7,6]
console.log(show(invertTree(build([]))));  // []
console.log(show(invertTree(build([1]))));  // [1]
console.log(show(invertTree(build([1, 2]))));  // [1,null,2]
console.log(show(invertTree(build([1, 2, null, 3]))));  // [1,null,2,null,3]

// Time Complexity: O(N) - every node is pushed and popped once
// Space Complexity: O(H) - one waiting sibling per level at most; O(N) at worst
```

```python
# Approach: Iterative DFS with your own stack
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def invert_tree(root):
    if not root:
        return None
    stack = [root]  # nodes whose children still have to be swapped
    while stack:
        node = stack.pop()
        # exchange the whole subtrees
        node.left, node.right = node.right, node.left
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return root

print(show(invert_tree(build([4, 9, 2, None, 6, 7, 3]))))  # [4, 2, 9, 3, 7, 6]
print(show(invert_tree(build([]))))  # []
print(show(invert_tree(build([1]))))  # [1]
print(show(invert_tree(build([1, 2]))))  # [1, None, 2]
print(show(invert_tree(build([1, 2, None, 3]))))  # [1, None, 2, None, 3]

# Time Complexity: O(N) - every node is pushed and popped once
# Space Complexity: O(H) - one waiting sibling per level at most; O(N) at worst
```

> **Interview**
>
> "Can you do it **without recursion**?" is a very common follow-up. The answer is nearly always "with my own stack". Know the reason too: a very tall tree can overflow the call stack. Python stops at about 1000 nested calls by default, and JavaScript engines at some thousands. Your own stack lives in normal memory and has no such limit.

> **Tip**
>
> Replace the stack by a queue and you have a BFS solution. It is just as correct, because the order of the swaps does not matter.

> **Interactive animation:** `code 12-q1`

<a id="10-binary-trees-op7"></a>

#### Q7. Binary Tree Symmetry

Return whether a binary tree is symmetric around a vertical line through its root: the left half must be the mirror image of the right half, in shape and in values.

```text
          6
        /   \
       3     3
      / \   / \
     1   8 8   1
        /   \
       5     5

-> true
```

**How to think about it**

1. The root lies on the mirror line. It has no partner, so its value does not matter. The question is really about **two** trees: is the left subtree the mirror of the right one?
2. In Q6 you learned what mirroring does: at every node, left and right change places. So the **left** child on one side must match the **right** child on the other side, and the other way round.
3. Therefore walk through both halves **at the same time**, with two nodes `a` and `b` that always stand on mirrored places.
4. At each pair ask:
   1. Are both missing? Then this place matches.
   2. Is only one missing? Then the shapes differ: not symmetric.
   3. Do the values differ? Then it is not symmetric.
   4. Otherwise compare two new pairs: the outer pair `a.left` with `b.right`, and the inner pair `a.right` with `b.left`.

> **Diagram:** `tr-symmetry` — Mirror Partners: Outer with Outer, Inner with Inner. In 6 → 3 → (1, 8) and 6 → 3 → (8, 1): the left 1 is compared with the right 1, and the left 8 with the right 8.

<a id="10-binary-trees-op7-invert-one-half-and-compare"></a>

##### 1. Invert one half and compare **T(N), S(H)**

This uses Q6 directly: invert the left subtree. If the tree was symmetric, the two halves are now **identical**, and comparing two trees for equality is a simple walk with the same direction on both sides. The weakness: it changes the input, so you would have to invert the half again afterwards.

```javascript
// Approach: Invert one half and compare
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function invert(node) {
    if (!node) return;
    [node.left, node.right] = [node.right, node.left];
    invert(node.left);
    invert(node.right);
}

function same(a, b) {
    if (!a || !b) return a === b;
    return a.val === b.val && same(a.left, b.left) && same(a.right, b.right);
}

function isSymmetric(root) {
    if (!root) return true;
    // a mirrored half turns into an equal half
    invert(root.left);
    return same(root.left, root.right);
}

console.log(isSymmetric(build([6, 3, 3, 1, 8, 8, 1, null, null, 5, null, null, 5])));  // true
console.log(isSymmetric(build([1, 2, 2, null, 3, null, 3])));  // false

// Time Complexity: O(N) - one walk to invert, one walk to compare
// Space Complexity: O(H) - the call stack
```

```python
# Approach: Invert one half and compare
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def invert(node):
    if not node:
        return
    node.left, node.right = node.right, node.left
    invert(node.left)
    invert(node.right)

def same(a, b):
    if not a or not b:
        return a is b
    return a.val == b.val and same(a.left, b.left) and same(a.right, b.right)

def is_symmetric(root):
    if not root:
        return True
    # a mirrored half turns into an equal half
    invert(root.left)
    return same(root.left, root.right)

print(is_symmetric(build([6, 3, 3, 1, 8, 8, 1, None, None, 5, None, None, 5])))  # True
print(is_symmetric(build([1, 2, 2, None, 3, None, 3])))  # False

# Time Complexity: O(N) - one walk to invert, one walk to compare
# Space Complexity: O(H) - the call stack
```

<a id="10-binary-trees-op7-walk-both-halves-as-mirror-images"></a>

##### 2. Walk both halves as mirror images **T(N), S(H)**

Compare without changing anything. If the outer pair fails, the function returns `false` without looking at the inner pair. The tests cover an empty tree, one node, a missing partner, different values, and halves that are **equal** but not mirrored.

```javascript
// Approach: Walk both halves as mirror images
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function isSymmetric(root) {
    if (!root) return true;
    return isMirror(root.left, root.right);
}

function isMirror(a, b) {
    if (!a && !b) return true;
    // a node on only one side breaks the symmetry
    if (!a || !b) return false;
    if (a.val !== b.val) return false;
    // compare the outer pair
    if (!isMirror(a.left, b.right)) return false;
    // compare the inner pair
    return isMirror(a.right, b.left);
}

console.log(isSymmetric(build([6, 3, 3, 1, 8, 8, 1, null, null, 5, null, null, 5])));  // true
console.log(isSymmetric(build([])));  // true
console.log(isSymmetric(build([1])));  // true
console.log(isSymmetric(build([1, 2])));  // false
console.log(isSymmetric(build([1, 2, 3])));  // false
console.log(isSymmetric(build([1, 2, 2, null, 3, null, 3])));  // false
console.log(isSymmetric(build([1, 2, 2, 3, 4, 3, 4])));  // false

// Time Complexity: O(N) - each node is looked at once, as part of one pair
// Space Complexity: O(H) - the call stack; O(N) for two long chains
```

```python
# Approach: Walk both halves as mirror images
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def is_symmetric(root):
    if not root:
        return True
    return is_mirror(root.left, root.right)

def is_mirror(a, b):
    if not a and not b:
        return True
    # a node on only one side breaks the symmetry
    if not a or not b:
        return False
    if a.val != b.val:
        return False
    # compare the outer pair
    if not is_mirror(a.left, b.right):
        return False
    # compare the inner pair
    return is_mirror(a.right, b.left)

print(is_symmetric(build([6, 3, 3, 1, 8, 8, 1, None, None, 5, None, None, 5])))  # True
print(is_symmetric(build([])))  # True
print(is_symmetric(build([1])))  # True
print(is_symmetric(build([1, 2])))  # False
print(is_symmetric(build([1, 2, 3])))  # False
print(is_symmetric(build([1, 2, 2, None, 3, None, 3])))  # False
print(is_symmetric(build([1, 2, 2, 3, 4, 3, 4])))  # False

# Time Complexity: O(N) - each node is looked at once, as part of one pair
# Space Complexity: O(H) - the call stack; O(N) for two long chains
```

> **Interview**
>
> **Handle missing nodes first.** Before you read `node.left` or `node.val`, make sure that the node exists. Here it happens in two places: the main function reads `root.left`, so it needs its own check for an empty tree, and the helper may get `null` on either side.

> **Tip**
>
> For an iterative version, put **pairs** on a stack or into a queue. Take out `(a, b)`, make the same checks, and add the pairs `(a.left, b.right)` and `(a.right, b.left)`.

> **Interactive animation:** `code 12-q9`

<a id="10-binary-trees-op8"></a>

#### Q8. Connect Each Node to Its Right Neighbour (Next Pointer)

<a id="10-binary-trees-op8-iterative-level-order-threading-o-1-auxiliary-space"></a>

##### 1. Iterative Level-Order Threading (O(1) Auxiliary Space) **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ======================================================================================
 * ALGORITHM EXPLANATION
 * ======================================================================================
 * Problem: Connect nodes at the same level in a Perfect Binary Tree using 'next' pointers.
 * Constraint: Use O(1) space complexity (no queue/recursion stack).
 *
 * Approach: Level-Level Traversal using established 'next' pointers.
 *
 * 1. Introduction:
 * Since the tree is a Perfect Binary Tree, every node (except leaves) has two children.
 * We can leverage the connections established in the current level (N) to establish
 * connections in the next level (N+1).
 *
 * 2. Two Types of Connections:
 * a. Connection 1 (Same Parent):
 * The left child's 'next' should point to the right child.
 * Equation: node.left.next = node.right;
 *
 * b. Connection 2 (Different Parents/Bridging Subtrees):
 * The right child's 'next' should point to the left child of the parent's neighbor.
 * Since the parent's level is already connected (via the 'next' pointer), we can access
 * the neighbor via 'node.next'.
 * Equation: if (node.next) node.right.next = node.next.left;
 *
 * 3. Traversal Logic:
 * - We maintain two pointers:
 * 'leftmost': Tracks the start of the current level.
 * 'head': Traverses laterally across the current level (like a linked list).
 * - We iterate until 'leftmost' reaches the leaf level (where no children exist).
 *
 * 4. Complexity:
 * - By using the tree structure itself as the queue, we avoid auxiliary data structures,
 * achieving O(1) space complexity.
 * ======================================================================================
 */

/**
 * // Definition for a Node.
 * function Node(val, left, right, next) {
 * this.val = val === undefined ? null : val;
 * this.left = left === undefined ? null : left;
 * this.right = right === undefined ? null : right;
 * this.next = next === undefined ? null : next;
 * };
 */

/**
 * @param {Node} root
 * @return {Node}
 */
var connect = function(root) {
    // Edge case: If the tree is empty, simply return null.
    if (!root) {
        return null;
    }

    // 'leftmost' tracks the first node of the current level we are processing.
    // We start at the root.
    let leftmost = root;

    // Iterate as long as we have a left child.
    // Since it is a perfect binary tree, if left child exists, right child also exists.
    // We stop when we reach the leaf level (leftmost.left is null).
    while (leftmost.left) {

        // 'head' is the iterator that moves across the current level using 'next' pointers.
        let head = leftmost;

        // Iterate across the "current" level to set up pointers for the "next" level.
        while (head) {

            // CONNECTION TYPE 1: Connecting children of the same parent.
            // The left child's next points to the right child.
            head.left.next = head.right;

            // CONNECTION TYPE 2: Connecting children across different parents.
            // If 'head' has a neighbor (head.next is not null), connect
            // the right child of 'head' to the left child of 'head.next'.
            if (head.next) {
                head.right.next = head.next.left;
            }

            // Move the iterator to the next node in the current level.
            head = head.next;
        }

        // Move down to the start of the next level.
        leftmost = leftmost.left;
    }

    // Return the root of the modified tree.
    return root;
};

// ======================================================================================
// TEST HELPER FUNCTIONS (Not part of the core solution, used for verification)
// ======================================================================================

function Node(val, left, right, next) {
    this.val = val === undefined ? null : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
    this.next = next === undefined ? null : next;
}

// Helper function to print the tree levels using 'next' pointers to verify correctness
function printLevels(root) {
    let levelStart = root;
    while (levelStart) {
        let curr = levelStart;
        let output = "Level output: ";
        while (curr) {
            output += curr.val + " -> ";
            curr = curr.next;
        }
        output += "NULL";
    console.log(output);
        levelStart = levelStart.left;
    }
}

// ======================================================================================
// DRIVER CODE
// ======================================================================================

// Manually constructing a perfect binary tree:
//      1
//    /   \
//   2     3
//  / \   / \
// 4   5 6   7

let root = new Node(1);
root.left = new Node(2);
root.right = new Node(3);
root.left.left = new Node(4);
root.left.right = new Node(5);
root.right.left = new Node(6);
root.right.right = new Node(7);

connect(root);

// Verify the connections
printLevels(root);

/*
 * ======================================================================================
 * TEST OUTPUTS
 * ======================================================================================
 * Input Tree:
 * 1
 * /   \
 * 2     3
 * / \   / \
 * 4   5 6   7
 *
 * Execution Trace:
 * 1. Start at Node(1). Connect Node(2) -> Node(3).
 * 2. Move to Node(2). Connect Node(4) -> Node(5).
 * 3. Bridge Node(2) and Node(3). Connect Node(5) -> Node(6).
 * 4. Move to Node(3). Connect Node(6) -> Node(7).
 *
 * Console Output:
 * Connecting nodes...
 * Level output: 1 -> NULL
 * Level output: 2 -> 3 -> NULL
 * Level output: 4 -> 5 -> 6 -> 7 -> NULL
 */

console.log(root.next, root.left.next.val, root.left.right.next.val);  // null 3 6

// Time Complexity : O(N)
// Time Complexity Explanation : Outer while (leftmost.left) steps down levels while inner while (head) traverses each level laterally via head.next, visiting every non-leaf node once to wire child next pointers in O(1) per node.
// Space Complexity : O(1)
// Space Complexity Explanation : connect mutates next pointers in-place using only two pointer variables (leftmost and head) with no queue or recursion call stack.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Node:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
        self.next = None

def connect(root):
    current = root
    while current:
        dummy = tail = Node(0)  # collects the level below
        while current:  # walk along the finished links of this level
            for child in (current.left, current.right):
                if child:
                    tail.next = child
                    tail = child
            current = current.next
        current = dummy.next
    return root

def levels(root):
    result = []
    while root:
        row, node, root = [], root, None
        while node:
            row.append(node.val)
            root = root or node.left or node.right
            node = node.next
        result.append(row)
    return result

root = Node(1, Node(2, Node(4), Node(5)), Node(3, Node(6), Node(7)))
print(levels(connect(root)))  # [[1], [2, 3], [4, 5, 6, 7]]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

<a id="10-binary-trees-op8-level-order-with-a-queue"></a>

##### 2. Level Order With a Queue **T(N^2), S(W)**

```javascript
// Input 1 : 1
// Output 1 : 1 -> NULL
// Explanation 1 : / \ 2 -> 3 -> NULL
//
// Input 2 : 1
// Output 2 : 1 -> NULL
// Explanation 2 : / \ 2 -> 5 -> NULL / \ / \ 3 -> 4 -> 6 -> 7 -> NULL

// Constraints
// 1 <= Number of nodes in binary tree <= 10^5
// 0 <= node values <= 10^9

// solution
// Definition for a binary tree node with a `next` pointer.
function TreeNode(data) {
  this.data  = data;
  this.left  = null;
  this.right = null;
  this.next  = null; // will point to the node on its right in the same level
}

/**
 * Populates each node’s `next` pointer to its immediate right neighbor
 * in the same level (or `null` if it is the rightmost node).
 *
 * We do a standard level‐order (BFS) traversal. For each level:
 *   1. Record how many nodes are in the level (size).
 *   2. Dequeue them one by one.
 *   3. If it’s not the last node in this level, link its `next`
 *      to the queue’s front (the next node in the same level).
 *   4. Enqueue its children for the next level.
 *
 * @param {TreeNode|null} root
 * @returns {TreeNode|null} the same root, with `next` pointers populated
 */
function connect(root) {
  if (root === null) return null;

  const queue = [root];
  while (queue.length > 0) {
    const size = queue.length;

    for (let i = 0; i < size; i++) {
      const node = queue.shift();

      // link to next node in this level (if any)
      if (i < size - 1) {
        node.next = queue[0];
      } else {
        node.next = null;
      }

      // enqueue children for the next level
      if (node.left)  queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }

  return root;
}

/**
 * Prints each level’s nodes along with their `next` pointers.
 * Format: "val->nextVal" (or "val->null").
 *
 * @param {TreeNode|null} root
 */
function printNextPointers(root) {
  if (!root) {
    return;
  }
  const queue = [root];
  while (queue.length > 0) {
    const size = queue.length;
    const line = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      line.push(`${node.data}->${node.next ? node.next.data : 'null'}`);
      if (node.left)  queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    console.log(line.join("  "));
  }
}

// 1) Empty tree
connect(null);
printNextPointers(null);
// Expected:
// (empty tree)

// 2) Single node
const single = new TreeNode(1);
connect(single);
printNextPointers(single);
// Expected:
// 1->null

// 3) Perfect binary tree height=2:
//         1
//       /   \
//      2     3
//     / \   / \
//    4   5 6   7
const perfect = new TreeNode(1);
perfect.left  = new TreeNode(2);
perfect.right = new TreeNode(3);
perfect.left.left  = new TreeNode(4);
perfect.left.right = new TreeNode(5);
perfect.right.left  = new TreeNode(6);
perfect.right.right = new TreeNode(7);

connect(perfect);
printNextPointers(perfect);
// Expected:
// 1->null
// 2->3  3->null
// 4->5  5->6  6->7  7->null

// 4) Skewed‐left tree:
//   1
//  /
// 2
///
//3
const skewed = new TreeNode(1);
skewed.left = new TreeNode(2);
skewed.left.left = new TreeNode(3);

connect(skewed);
printNextPointers(skewed);
// Expected:
// 1->null
// 2->null
// 3->null

// 5) Imperfect tree:
//      10
//     /  \
//    5    20
//     \     \
//      8     25
const imp = new TreeNode(10);
imp.left  = new TreeNode(5);
imp.right = new TreeNode(20);
imp.left.right  = new TreeNode(8);
imp.right.right = new TreeNode(25);

connect(imp);
printNextPointers(imp);

console.log(perfect.next, perfect.left.next.data, perfect.left.right.next.data);  // null 3 6

// Time Complexity : O(N^2) worst-case (O(N) with O(1) queue)
// Time Complexity Explanation : connect processes all N nodes across levels, but queue.shift() on a JS Array shifts up to O(W) (~N/2) remaining nodes on each dequeue, causing O(N^2) worst-case time on wide/balanced trees.
// Space Complexity : O(W) (up to O(N))
// Space Complexity Explanation : connect updates node.next in-place while queue holds at most W nodes from the widest level simultaneously (up to ceil(N / 2) = O(N) on a complete tree, O(1) on a skewed chain).
```

```python
# Input 1 : 1
# Output 1 : 1 -> NULL
# Explanation 1 : / \ 2 -> 3 -> NULL
#
# Input 2 : 1
# Output 2 : 1 -> NULL
# Explanation 2 : / \ 2 -> 5 -> NULL / \ / \ 3 -> 4 -> 6 -> 7 -> NULL

# Constraints
# 1 <= Number of nodes in binary tree <= 10^5
# 0 <= node values <= 10^9

# solution
from collections import deque

class TreeNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right
        self.next = None

def connect(root):
    queue = deque([root]) if root else deque()
    while queue:
        size = len(queue)
        for i in range(size):
            node = queue.popleft()
            # the next node in the queue is the right neighbour
            node.next = queue[0] if i < size - 1 else None
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
    return root

root = connect(TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(5)), TreeNode(3, TreeNode(6), TreeNode(7))))
print(root.next, root.left.next.data, root.left.right.next.data)  # None 3 6

# Time Complexity : O(N^2) worst-case (O(N) with O(1) queue)
# Space Complexity : O(W) (up to O(N))
```

> **Interactive animation:** `my-t43-q13`

<a id="10-binary-trees-op9"></a>

#### Q9. Flatten a Binary Tree to a Linked List

<a id="10-binary-trees-op9-hang-the-left-subtree-into-the-right-spine"></a>

##### 1. Hang the Left Subtree Into the Right Spine **T(N), S(1)**

```javascript
// Input 1 : 1
// Output 1 : 1
// Explanation 1 : \ 2 \ 3
//
// Input 2 : 1
// Output 2 : 1
// Explanation 2 : \ 2 \ 3 \ 4 \ 5 \ 6

// Constraints
// 1 <= size of tree <= 10^5

// solution
// Definition for a binary tree node (kept simple per your previous tasks)
function TreeNode(data, left = null, right = null) {
    this.data = data;
    this.left = left;
    this.right = right;
}

/**
 * Flattens a binary tree to a linked list (right-skewed) in preorder.
 * In-place, O(1) extra space, O(n) time.
 *
 * Idea (Morris-style):
 *  - Walk down the tree from the root.
 *  - For each node that has a left child, find the rightmost node in its left subtree.
 *  - Splice: rightmost.leftSubtreeNode.right = current.right
 *            current.right = current.left
 *            current.left = null
 *  - Move current = current.right and continue.
 *
 * @param {TreeNode|null} root
 * @return {TreeNode|null} The same root, now flattened.
 */
function flattenToLinkedList(root) {
    let current = root;

    while (current) {
        if (current.left) {
            // Find the rightmost node of left subtree (predecessor in preorder stitching)
            let predecessor = current.left;
            while (predecessor.right) {
                predecessor = predecessor.right;
            }

            // Splice the original right subtree to the right of predecessor
            predecessor.right = current.right;

            // Move left subtree to the right and nullify left
            current.right = current.left;
            current.left = null;
        }
        // Advance along the newly formed right spine
        current = current.right;
    }

    return root;
}

/* --------- Helpers for quick verification (optional) --------- */

// Collects the values along the right-skewed spine (linked list)
function collectRightSpineValues(head) {
    const out = [];
    let cur = head;
    while (cur) {
        out.push(cur.data);
        cur = cur.right;
    }
    return out;
}

/* ----------------- Quick sanity tests ----------------- */

// Example 1:
//      1
//     / \
//    2   3
const ex1 = new TreeNode(
    1,
    new TreeNode(2),
    new TreeNode(3)
);
flattenToLinkedList(ex1);

// Example 2:
//          1
//        /   \
//       2     5
//      / \     \
//     3   4     6
const ex2 = new TreeNode(
    1,
    new TreeNode(2, new TreeNode(3), new TreeNode(4)),
    new TreeNode(5, null, new TreeNode(6))
);
flattenToLinkedList(ex2);

// Test Case 1 : console.log(collectRightSpineValues(ex1)); // Expected: [1, 2, 3]
// Test Case 2 : console.log(collectRightSpineValues(ex2)); // Expected: [1, 2, 3, 4, 5, 6]

// Time Complexity : O(N)
// Time Complexity Explanation : Morris-style flattenToLinkedList visits each node along the right spine and traverses each left subtree's right edge at most once across N nodes, while collectRightSpineValues walks the N-node spine in O(N).
// Space Complexity : O(1) auxiliary (O(N) for collectRightSpineValues output)
// Space Complexity Explanation : flattenToLinkedList mutates left/right child pointers in-place with only current and predecessor variables (O(1) extra space), while helper collectRightSpineValues allocates an O(N) output array out.
```

```python
# Input 1 : 1
# Output 1 : 1
# Explanation 1 : \ 2 \ 3
#
# Input 2 : 1
# Output 2 : 1
# Explanation 2 : \ 2 \ 3 \ 4 \ 5 \ 6

# Constraints
# 1 <= size of tree <= 10^5

# solution
class TreeNode:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def flatten_to_linked_list(root):
    current = root
    while current:
        if current.left:
            # the last node of the left subtree in preorder
            last = current.left
            while last.right:
                last = last.right
            last.right = current.right
            current.right, current.left = current.left, None
        current = current.right

def right_spine(head):
    values = []
    while head:
        values.append(head.data)
        head = head.right
    return values

ex1 = TreeNode(1, TreeNode(2), TreeNode(3))
flatten_to_linked_list(ex1)
print(right_spine(ex1))  # [1, 2, 3]
ex2 = TreeNode(1, TreeNode(2, TreeNode(3), TreeNode(4)), TreeNode(5, None, TreeNode(6)))
flatten_to_linked_list(ex2)
print(right_spine(ex2))  # [1, 2, 3, 4, 5, 6]

# Time Complexity : O(N)
# Space Complexity : O(1) auxiliary (O(N) for collectRightSpineValues output)
```

> **Interactive animation:** `adv-t48-q02`

<a id="10-binary-trees-op10"></a>

#### Q10. Build Binary Tree From Preorder and Inorder Traversals

You get two arrays: the values of a binary tree in **preorder** and the values of the same tree in **inorder**. Rebuild the tree and return its root. All values are different.

```text
preorder = [4, 7, 1, 2, 6, 3]                 4
inorder  = [7, 1, 4, 6, 2, 3]      ->       /   \
                                           7     2
                                            \   / \
                                             1 6   3
```

**How to think about it**

1. Why two arrays? One order alone fits many different trees. The inorder `[1, 2, 3]` can come from a chain or from a tree with 2 at the top, and the preorder `[4, 7]` does not say whether 7 is a left or a right child.
2. Compare what each order tells you:
   1. **preorder** = node, left part, right part. The **first** value is the root.
   2. **inorder** = left part, node, right part. The root stands **between** its two subtrees.
3. So take 4 from the front of preorder. Find 4 in inorder: `[7, 1]` on its left is the whole left subtree, `[6, 2, 3]` on its right is the whole right subtree.
4. Both parts are the same problem again, with fewer values. If a part is **empty**, that child is `null`.
5. Which value comes next? If you build in the order node, left, right, you create the nodes exactly in **preorder**. So one pointer that walks through `preorder` always stands on the next node to create.

> **Diagram:** `tr-build-why` — One Order Alone Fits Several Trees. Inorder 1 2 3 fits all three trees on the left; preorder 4 7 fits a left and a right child. Only the two orders together leave one tree.

> **Diagram:** `tr-build-split` — Preorder Names the Root, Inorder Splits the Rest. Root 4: inorder [7, 1 | 4 | 6, 2, 3], so 7 and 1 go left, and 6, 2, 3 go right.

<a id="10-binary-trees-op10-search-and-cut-the-arrays"></a>

##### 1. Search and cut the arrays **T(N^2), S(N^2)**

Take the first preorder value, find it in `inorder` with a linear search, and cut both arrays into a left and a right part. If the left part has `at` values, then the `at` values after the root in `preorder` belong to it as well.

It is easy to write, but two steps are wasteful: each search costs up to `O(N)`, and each cut copies up to `O(N)` values. In a chain this happens `N` times.

```javascript
// Approach: Search and cut the arrays
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function buildTree(preorder, inorder) {
    // no values would mean no subtree
    if (preorder.length === 0) return null;
    const root = new TreeNode(preorder[0]);
    // also the number of values in the left subtree
    const at = inorder.indexOf(root.val);
    root.left = buildTree(preorder.slice(1, at + 1), inorder.slice(0, at));
    root.right = buildTree(preorder.slice(at + 1), inorder.slice(at + 1));
    return root;
}

console.log(show(buildTree([4, 7, 1, 2, 6, 3], [7, 1, 4, 6, 2, 3])));  // [4,7,2,null,1,6,3]
console.log(show(buildTree([], [])));  // []

// Time Complexity: O(N^2) - a search and copies of up to N values for each node
// Space Complexity: O(N^2) - in a chain all the copies are alive at the same time
```

```python
# Approach: Search and cut the arrays
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def build_tree(preorder, inorder):
    # no values would mean no subtree
    if not preorder:
        return None
    root = TreeNode(preorder[0])
    # also the number of values in the left subtree
    at = inorder.index(root.val)
    root.left = build_tree(preorder[1:at + 1], inorder[:at])
    root.right = build_tree(preorder[at + 1:], inorder[at + 1:])
    return root

print(show(build_tree([4, 7, 1, 2, 6, 3], [7, 1, 4, 6, 2, 3])))  # [4, 7, 2, None, 1, 6, 3]
print(show(build_tree([], [])))  # []

# Time Complexity: O(N^2) - a search and copies of up to N values for each node
# Space Complexity: O(N^2) - in a chain all the copies are alive at the same time
```

<a id="10-binary-trees-op10-ranges-and-a-hash-map"></a>

##### 2. Ranges and a hash map **T(N), S(N)**

Remove both wastes:

1. **No copies.** Describe a part of `inorder` by two indexes, `left` and `right`. The left subtree of a root at position `at` is the range `[left, at - 1]`, the right subtree is `[at + 1, right]`. The range is empty when `left > right`.
2. **No search.** Store the position of each inorder value in a hash map once. Then every lookup takes `O(1)`.
3. **One shared pointer** `next` walks through `preorder`. Create the node, move `next` forward, and only then build the subtrees.

The invariant: when a call for a range starts, `preorder[next]` is the root of that range. It holds because all nodes that come earlier in preorder have already been created. For the same reason you must build the **left** subtree first.

```javascript
// Approach: Ranges and a hash map
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function buildTree(preorder, inorder) {
    const position = new Map();
    for (let i = 0; i < inorder.length; i++) position.set(inorder[i], i);
    let next = 0; // the next value of preorder to become a node

    const subtree = (left, right) => {
        // an empty range is a missing child
        if (left > right) return null;
        const node = new TreeNode(preorder[next]);
        next++;
        const at = position.get(node.val);
        // left first: its nodes come next in preorder
        node.left = subtree(left, at - 1);
        node.right = subtree(at + 1, right);
        return node;
    };
    return subtree(0, inorder.length - 1);
}

console.log(show(buildTree([4, 7, 1, 2, 6, 3], [7, 1, 4, 6, 2, 3])));  // [4,7,2,null,1,6,3]
console.log(show(buildTree([], [])));  // []
console.log(show(buildTree([1], [1])));  // [1]
console.log(show(buildTree([1, 2, 3], [3, 2, 1])));  // [1,2,null,3]
console.log(show(buildTree([1, 2, 3], [1, 2, 3])));  // [1,null,2,null,3]
console.log(show(buildTree([2, 1, 3], [1, 2, 3])));  // [2,1,3]

// Time Complexity: O(N) - one call per node and per empty range, each with O(1) work
// Space Complexity: O(N) - the hash map, plus O(H) for the call stack
```

```python
# Approach: Ranges and a hash map
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def build_tree(preorder, inorder):
    position = {}
    for i in range(len(inorder)):
        position[inorder[i]] = i
    next_root = 0  # the next value of preorder to become a node

    def subtree(left, right):
        nonlocal next_root
        # an empty range is a missing child
        if left > right:
            return None
        node = TreeNode(preorder[next_root])
        next_root += 1
        at = position[node.val]
        # left first: its nodes come next in preorder
        node.left = subtree(left, at - 1)
        node.right = subtree(at + 1, right)
        return node

    return subtree(0, len(inorder) - 1)

print(show(build_tree([4, 7, 1, 2, 6, 3], [7, 1, 4, 6, 2, 3])))  # [4, 7, 2, None, 1, 6, 3]
print(show(build_tree([], [])))  # []
print(show(build_tree([1], [1])))  # [1]
print(show(build_tree([1, 2, 3], [3, 2, 1])))  # [1, 2, None, 3]
print(show(build_tree([1, 2, 3], [1, 2, 3])))  # [1, None, 2, None, 3]
print(show(build_tree([2, 1, 3], [1, 2, 3])))  # [2, 1, 3]

# Time Complexity: O(N) - one call per node and per empty range, each with O(1) work
# Space Complexity: O(N) - the hash map, plus O(H) for the call stack
```

> **Warning**
>
> Keep `next` and the hash map **inside** the main function. If they are module-level variables, the first call works, but the second one starts with the old position and with old map entries.

> **Tip**
>
> **Postorder** and inorder work in the same way: the root is the **last** value, so walk backwards and build the right subtree first. Preorder and postorder together are not enough: with `[4, 7]` and `[7, 4]`, node 7 can still be on either side.

> **Interactive animation:** `code 12-q7`

<a id="10-binary-trees-op11"></a>

#### Q11. Build a Binary Tree From Inorder and Postorder

<a id="10-binary-trees-op11-root-is-the-last-postorder-value"></a>

##### 1. Root Is the Last Postorder Value **T(N^2), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
ALGORITHM EXPLANATION:
This code constructs a binary tree from its inorder and postorder traversal arrays.

Key insights:

1. In postorder traversal, the last element is always the root of the tree

2. In inorder traversal, elements to the left of root belong to left subtree, elements to the right belong to right subtree

3. We can use these properties recursively to build the entire tree

Algorithm steps:

1. Take the last element from postorder array as the root

2. Find this root element's position in the inorder array

3. Split inorder array into left and right subtrees based on root position

4. Calculate corresponding boundaries in postorder array for left and right subtrees

5. Recursively build left and right subtrees using the same logic

6. Return the constructed root node

Example with given arrays:
Inorder: [4, 2, 7, 5, 1, 3, 6]
Postorder: [4, 7, 5, 2, 6, 3, 1]
- Root is 1 (last in postorder)
- In inorder, 1 is at index 4, so left subtree has elements [4,2,7,5] and right subtree has [3,6]
- Continue recursively for each subtree
*/

// TreeNode class definition to represent each node in the binary tree
class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;      // Value stored in the node
        this.left = left;    // Pointer to left child node
        this.right = right;  // Pointer to right child node
    }
}

// Helper function to find the index of a target element in an array
function findIndex(arr, target) {
    // Linear search through the array
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target) return i;  // Return index when target is found
    }
    return -1; // If not found
}

// Main recursive function to build the binary tree
function buildTree(inorder, inStart, inEnd, postorder, postStart, postEnd) {
    if (inStart > inEnd || postStart > postEnd) return null; // Base case: no elements to construct

    const rootVal = postorder[postEnd]; // Last element in postorder is the root
    const root = new TreeNode(rootVal);  // Create new tree node with root value

    // Find the index of the root in inorder traversal
    const rootIndex = findIndex(inorder, rootVal);

    const leftTreeSize = rootIndex - inStart; // Size of the left subtree
    const rightTreeSize = inEnd - rootIndex; // Size of the right subtree

    // Recursively build the left and right subtrees
    // Left subtree: inorder from inStart to rootIndex-1, postorder from postStart to postStart+leftTreeSize-1
    root.left = buildTree(inorder, inStart, rootIndex - 1, postorder, postStart, postStart + leftTreeSize - 1);
    // Right subtree: inorder from rootIndex+1 to inEnd, postorder from postStart+leftTreeSize to postEnd-1
    root.right = buildTree(inorder, rootIndex + 1, inEnd, postorder, postStart + leftTreeSize, postEnd - 1);
    return root;  // Return the constructed root node
}

// Main function to construct binary tree from inorder and postorder arrays
function constructBinaryTree(inorder, postorder) {
    if (inorder.length !== postorder.length) return null; // If lengths don't match, return null
    // Call the recursive helper function with full array bounds
    return buildTree(inorder, 0, inorder.length - 1, postorder, 0, postorder.length - 1);
}

// Test data: inorder and postorder traversal arrays
const inorder = [4, 2, 7, 5, 1, 3, 6];
const postorder = [4, 7, 5, 2, 6, 3, 1];
// Construct the binary tree from the given traversal arrays
const root = constructBinaryTree(inorder, postorder);

/*
TIME COMPLEXITY ANALYSIS:
- The buildTree function is called once for each node in the tree, so n calls total
- Each call performs a findIndex operation which takes O(n) time in worst case
- Therefore, overall time complexity is O(n^2)
- This could be optimized to O(n) by using a hashmap to store inorder indices

SPACE COMPLEXITY ANALYSIS:
- Recursion stack depth is O(h) where h is the height of the tree
- In worst case (skewed tree), h = n, so recursion stack is O(n)
- The constructed tree itself takes O(n) space to store n nodes
- Overall space complexity is O(n)
*/

const preorder = (n) => (n ? [n.val, ...preorder(n.left), ...preorder(n.right)] : []);
console.log(preorder(root));  // [ 1, 2, 4, 5, 7, 3, 6 ]

// Time Complexity : O(N^2)
// Time Complexity Explanation : buildTree executes N times (once per node) and invokes findIndex(inorder, rootVal) scanning inorder linearly from index 0 each call, totaling O(N^2) comparisons.
// Space Complexity : O(H) auxiliary, O(N) total
// Space Complexity Explanation : Index-bounded buildTree recursion uses O(H) call-stack auxiliary space (O(log N) balanced, O(N) skewed), while the returned tree allocates N TreeNode objects (O(N) output space).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def construct_binary_tree(inorder, postorder):
    def build(in_start, in_end, post_start, post_end):
        if in_start > in_end:
            return None
        value = postorder[post_end]  # the last value is the root
        index = inorder.index(value, in_start, in_end + 1)
        left_size = index - in_start
        return TreeNode(value,
                        build(in_start, index - 1, post_start, post_start + left_size - 1),
                        build(index + 1, in_end, post_start + left_size, post_end - 1))

    return build(0, len(inorder) - 1, 0, len(postorder) - 1)

def preorder(node):
    return [node.val] + preorder(node.left) + preorder(node.right) if node else []

root = construct_binary_tree([4, 2, 7, 5, 1, 3, 6], [4, 7, 5, 2, 6, 3, 1])
print(preorder(root))  # [1, 2, 4, 5, 7, 3, 6]

# Time Complexity : O(N^2)
# Space Complexity : O(H) auxiliary, O(N) total
```

> **Interactive animation:** `adv-t36-q04`

<a id="10-binary-trees-op12"></a>

#### Q12. Serialize and Deserialize a Binary Tree

You need two functions. `serialize` turns a binary tree into a string. `deserialize` turns that string back into exactly the same tree: the same values in the same shape. You are free to choose the format.

```text
        6
      /   \
     2     9        <->      "6,2,#,4,#,#,9,7,#,#,#"
      \   /
       4 7
```

**How to think about it**

1. The hard part is the format: the string **alone** must contain everything that is needed to rebuild the tree. The choice of the traversal decides how easy the way back is, because you rebuild with the **same traversal** that wrote the string.
2. To rebuild a tree you must create the root first, so it helps when the root comes first in the text. **Preorder** does that, and for each subtree as well.
3. Write only the values, separated by commas, and you get `6,2,4,9,7`. That is not enough. After 6 comes 2: is it the left or the right child? Several trees give the same text.
4. What is missing are the **empty places**. Write a mark such as `#` for each missing child. Now the text says for every node exactly what stands on its left and on its right, so only one tree fits.
5. The cost is small. A tree with `N` nodes has `2N` child places, and `N - 1` of them are filled. So there are always `N + 1` empty places, and the text has `2N + 1` entries.

> **Diagram:** `tr-serialize` — Without the Empty Places, One Text Fits Many Trees. "6,2" does not say on which side 2 stands. With marks, 6,2,#,4,#,#,9,7,#,#,# fits only one tree.

<a id="10-binary-trees-op12-preorder-with-marks-for-empty-places"></a>

##### 1. Preorder with marks for empty places **T(N), S(N)**

**Serialize**: a missing node adds `#`; otherwise add the value and continue with the left and the right side. Collect the parts in a list and join them once at the end.

**Deserialize**: split the text at the commas and read the entries from left to right.

1. `#` → return `null`. This is the base case.
2. A value → create the node, build its left subtree from the next entries, then its right subtree.

Why does the right subtree start at the right place? The call for the left subtree consumes exactly the entries that belong to the left subtree, because the `#` marks tell it where every branch ends. The next unread entry is then the root of the right subtree. All calls share **one** read position.

```javascript
// Approach: Preorder with marks for empty places
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function serialize(root) {
    const parts = [];
    const write = (node) => {
        if (!node) {
            parts.push("#");
            return;
        }
        // the node first, then both subtrees
        parts.push(String(node.val));
        write(node.left);
        write(node.right);
    };
    write(root);
    return parts.join(",");
}

function deserialize(data) {
    const parts = data.split(",");
    let i = 0; // the next unread part, shared by all calls
    const read = () => {
        const part = parts[i];
        i++;
        if (part === "#") return null;
        const node = new TreeNode(Number(part));
        // the same order as in serialize
        node.left = read();
        node.right = read();
        return node;
    };
    return read();
}

console.log(serialize(build([6, 2, 9, null, 4, 7])));  // 6,2,#,4,#,#,9,7,#,#,#
console.log(show(deserialize("6,2,#,4,#,#,9,7,#,#,#")));  // [6,2,9,null,4,7]
console.log(serialize(build([])));  // #
console.log(show(deserialize("#")));  // []
console.log(show(deserialize(serialize(build([1])))));  // [1]
console.log(show(deserialize(serialize(build([-10, null, 25, 25])))));  // [-10,null,25,25]
console.log(show(deserialize(serialize(build([1, 2, null, 3])))));  // [1,2,null,3]

// Time Complexity: O(N) - each node and each empty place is written and read once
// Space Complexity: O(N) - the list of parts, plus O(H) for the call stack
```

```python
# Approach: Preorder with marks for empty places
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def serialize(root):
    parts = []

    def write(node):
        if not node:
            parts.append("#")
            return
        # the node first, then both subtrees
        parts.append(str(node.val))
        write(node.left)
        write(node.right)

    write(root)
    return ",".join(parts)

def deserialize(data):
    parts = data.split(",")
    i = 0  # the next unread part, shared by all calls

    def read():
        nonlocal i
        part = parts[i]
        i += 1
        if part == "#":
            return None
        node = TreeNode(int(part))
        # the same order as in serialize
        node.left = read()
        node.right = read()
        return node

    return read()

print(serialize(build([6, 2, 9, None, 4, 7])))  # 6,2,#,4,#,#,9,7,#,#,#
print(show(deserialize("6,2,#,4,#,#,9,7,#,#,#")))  # [6, 2, 9, None, 4, 7]
print(serialize(build([])))  # #
print(show(deserialize("#")))  # []
print(show(deserialize(serialize(build([1])))))  # [1]
print(show(deserialize(serialize(build([-10, None, 25, 25])))))  # [-10, None, 25, 25]
print(show(deserialize(serialize(build([1, 2, None, 3])))))  # [1, 2, None, 3]

# Time Complexity: O(N) - each node and each empty place is written and read once
# Space Complexity: O(N) - the list of parts, plus O(H) for the call stack
```

**Follow-up: "Can you do it with another traversal?"** Ask one question: **where is the root in the text?**

1. **Postorder** (left, right, node): the root is the **last** entry. Read the text from right to left. In that direction the order is node, right, left, so build the **right** subtree before the left one. See version 2.
2. **BFS** (level by level): the root is the first entry, as in preorder. Rebuild with a queue: each node takes the next two entries as its children. See version 3.
3. **Inorder** (left, node, right): the root is somewhere in the middle, and so is the root of every subtree. Even `#` marks do not help: a root 1 with right child 2 and a root 2 with left child 1 both give `#,1,#,2,#`. It is not impossible, but you must write **more** into the text, for example the depth of each node or which value is the root of each part.

<a id="10-binary-trees-op12-postorder-read-backwards"></a>

##### 2. Postorder, read backwards **T(N), S(N)**

Only two things change compared with version 1: `write` adds the value after both subtrees, and `read` starts at the end and builds the right side first.

```javascript
// Approach: Postorder, read backwards
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function serialize(root) {
    const parts = [];
    const write = (node) => {
        if (!node) {
            parts.push("#");
            return;
        }
        write(node.left);
        write(node.right);
        // the root becomes the last part
        parts.push(String(node.val));
    };
    write(root);
    return parts.join(",");
}

function deserialize(data) {
    const parts = data.split(",");
    const read = () => {
        // from the end: node, right, left
        const part = parts.pop();
        if (part === "#") return null;
        const node = new TreeNode(Number(part));
        node.right = read();
        node.left = read();
        return node;
    };
    return read();
}

console.log(serialize(build([6, 2, 9, null, 4, 7])));  // #,#,#,4,2,#,#,7,#,9,6
console.log(show(deserialize("#,#,#,4,2,#,#,7,#,9,6")));  // [6,2,9,null,4,7]
console.log(show(deserialize(serialize(build([])))));  // []
console.log(show(deserialize(serialize(build([1, 2, null, 3])))));  // [1,2,null,3]

// Time Complexity: O(N) - each node and each empty place is written and read once
// Space Complexity: O(N) - the list of parts, plus O(H) for the call stack
```

```python
# Approach: Postorder, read backwards
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def serialize(root):
    parts = []

    def write(node):
        if not node:
            parts.append("#")
            return
        write(node.left)
        write(node.right)
        # the root becomes the last part
        parts.append(str(node.val))

    write(root)
    return ",".join(parts)

def deserialize(data):
    parts = data.split(",")

    def read():
        # from the end: node, right, left
        part = parts.pop()
        if part == "#":
            return None
        node = TreeNode(int(part))
        node.right = read()
        node.left = read()
        return node

    return read()

print(serialize(build([6, 2, 9, None, 4, 7])))  # #,#,#,4,2,#,#,7,#,9,6
print(show(deserialize("#,#,#,4,2,#,#,7,#,9,6")))  # [6, 2, 9, None, 4, 7]
print(show(deserialize(serialize(build([])))))  # []
print(show(deserialize(serialize(build([1, 2, None, 3])))))  # [1, 2, None, 3]

# Time Complexity: O(N) - each node and each empty place is written and read once
# Space Complexity: O(N) - the list of parts, plus O(H) for the call stack
```

<a id="10-binary-trees-op12-bfs-level-by-level"></a>

##### 3. BFS, level by level **T(N), S(N)**

When writing, missing children go into the queue as well, so that they get their `#`. When reading, the queue holds the nodes that still wait for their children. Each node takes the next two entries. There is no recursion, so a very tall tree cannot overflow the call stack.

```javascript
// Approach: BFS, level by level
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

// helper: writes a tree level by level, null = no node
function show(root) {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
}

function serialize(root) {
    const parts = [];
    const queue = [root];
    while (queue.length > 0) {
        const node = queue.shift();
        if (!node) {
            parts.push("#");
            continue;
        }
        parts.push(String(node.val));
        // missing children are queued too, to get their mark
        queue.push(node.left);
        queue.push(node.right);
    }
    return parts.join(",");
}

function deserialize(data) {
    const parts = data.split(",");
    const make = (part) => (part === "#" ? null : new TreeNode(Number(part)));
    const root = make(parts[0]);
    const queue = root ? [root] : []; // nodes that wait for their children
    let i = 1;
    while (queue.length > 0) {
        const node = queue.shift();
        node.left = make(parts[i]);
        node.right = make(parts[i + 1]);
        i += 2;
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
    }
    return root;
}

console.log(serialize(build([6, 2, 9, null, 4, 7])));  // 6,2,9,#,4,7,#,#,#,#,#
console.log(show(deserialize("6,2,9,#,4,7,#,#,#,#,#")));  // [6,2,9,null,4,7]
console.log(show(deserialize(serialize(build([])))));  // []
console.log(show(deserialize(serialize(build([1, 2, null, 3])))));  // [1,2,null,3]

// Time Complexity: O(N) - each node and each empty place is written and read once
// Space Complexity: O(N) - the queue and the list of parts
```

```python
# Approach: BFS, level by level
from collections import deque

# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

# helper: writes a tree level by level, None = no node
def show(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def serialize(root):
    parts = []
    queue = deque([root])
    while queue:
        node = queue.popleft()
        if not node:
            parts.append("#")
            continue
        parts.append(str(node.val))
        # missing children are queued too, to get their mark
        queue.append(node.left)
        queue.append(node.right)
    return ",".join(parts)

def deserialize(data):
    parts = data.split(",")

    def make(part):
        return None if part == "#" else TreeNode(int(part))

    root = make(parts[0])
    queue = deque([root] if root else [])  # nodes that wait for their children
    i = 1
    while queue:
        node = queue.popleft()
        node.left = make(parts[i])
        node.right = make(parts[i + 1])
        i += 2
        if node.left:
            queue.append(node.left)
        if node.right:
            queue.append(node.right)
    return root

print(serialize(build([6, 2, 9, None, 4, 7])))  # 6,2,9,#,4,7,#,#,#,#,#
print(show(deserialize("6,2,9,#,4,7,#,#,#,#,#")))  # [6, 2, 9, None, 4, 7]
print(show(deserialize(serialize(build([])))))  # []
print(show(deserialize(serialize(build([1, 2, None, 3])))))  # [1, 2, None, 3]

# Time Complexity: O(N) - each node and each empty place is written and read once
# Space Complexity: O(N) - the queue and the list of parts
```

> **Warning**
>
> Always write a **separator**. Without it, `12` could be one node or two, and `-` could belong to either neighbour. If the values themselves may contain a comma or `#`, for example in texts, you must escape them or write the length of each value in front of it.

> **Tip**
>
> Writing preorder **and** inorder and rebuilding as in Q10 also works, but only if all values are different. The version with marks has no such condition: the tests above contain the value 25 twice.

> **Interactive animation:** `code 12-q12`

---

<a id="11-binary-search-trees"></a>

## 11. Binary Search Trees

### Theory

<a id="11-binary-search-trees-binary-search-tree-bst"></a>

#### Binary Search Tree (BST)

- A binary tree where for every node:
- All keys in the left subtree are strictly less than the node's key.
- All keys in the right subtree are strictly greater than the node's key.
- **Inorder Traversal Property**: The inorder traversal of a BST yields keys in strictly ascending sorted order.

> **Diagram:** `dm18-bst-valid-vs-invalid` — Valid BST vs Invalid BST (Ancestor-Bound Trap!).

<a id="11-binary-search-trees-bst-operation-complexities"></a>

#### BST Operation Complexities

1. **Search, Insert, Delete, Find Min/Max**: `O(H)` time where `H` is tree height (`O(log N)` for a balanced BST, `O(N)` worst-case for a skewed BST). Iterative implementations use `O(1)` auxiliary space, while recursive implementations use `O(H)` call-stack auxiliary space.
2. **Traversal & BST Validation**: `O(N)` time to visit all `N` nodes and `O(H)` recursion call-stack auxiliary space (`O(log N)` balanced, `O(N)` skewed).
3. **Construct Balanced BST from Sorted Array**: `O(N)` time and `O(log N)` recursion call-stack auxiliary space (`O(N)` total space including the `N` constructed tree nodes).

> **Diagram:** `th-bst-search` — BST Search — One Comparison Drops a Whole Subtree.

<a id="11-binary-search-trees-bst-inorder-property"></a>

#### BST Inorder Property

- Inorder traversal of a Binary Search Tree produces elements in strictly ascending sorted order.

> **Diagram:** `dm90-bst-inorder-sorted` — BST Property — Inorder (Left → Node → Right) Reads Out Sorted.

### Implementation

<a id="11-binary-search-trees-q1"></a>

#### Q1. Insert a Value

<a id="11-binary-search-trees-q1-iterative-approach"></a>

##### 1. Iterative Approach **T(H), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Iterative approach to insert into BST

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function insertIntoBSTIterative(root, k) {
    const newNode = new TreeNode(k);

    // Edge case: If the tree is empty, the new node becomes the root
    if (root === null) {
        return newNode;
    }

    let current = root;
    while (true) {
        if (k <= current.val) {
            // Go Left
            if (current.left === null) {
                current.left = newNode; // Found the spot
                break; // Exit the loop
            }
            current = current.left; // Keep going down
        } else {
            // Go Right
            if (current.right === null) {
                current.right = newNode; // Found the spot
                break; // Exit the loop
            }
            current = current.right; // Keep going down
        }
    }

    return root;
}

const rootInsert = new TreeNode(4, new TreeNode(2, new TreeNode(1), new TreeNode(3)), new TreeNode(7));
//      4
//     / \
//    2   7
//   / \
//  1   3

insertIntoBSTIterative(rootInsert, 5);

const inOrder = (n) => (n ? [...inOrder(n.left), n.val, ...inOrder(n.right)] : []);
console.log(inOrder(rootInsert));  // [ 1, 2, 3, 4, 5, 7 ]

// Time Complexity : O(H)
// Time Complexity Explanation : The while loop in insertIntoBSTIterative walks current down at most one node per tree level to find the insertion slot, taking O(H) time (O(log N) balanced, O(N) skewed).
// Space Complexity : O(1)
// Space Complexity Explanation : Iterative pointer traversal uses only current and the single newly created TreeNode(k), requiring O(1) auxiliary space.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def insert_into_bst(root, k):
    new_node = TreeNode(k)
    if root is None:
        return new_node
    current = root
    while True:
        if k < current.val:
            if current.left is None:
                current.left = new_node
                return root
            current = current.left
        else:
            if current.right is None:
                current.right = new_node
                return root
            current = current.right

def in_order(node):
    return in_order(node.left) + [node.val] + in_order(node.right) if node else []

root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(7))
insert_into_bst(root, 5)
print(in_order(root), root.right.left.val)  # [1, 2, 3, 4, 5, 7] 5

# Time Complexity : O(H)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t38-q02`

<a id="11-binary-search-trees-q2"></a>

#### Q2. Search in a Binary Search Tree

<a id="11-binary-search-trees-q2-recursive-approach"></a>

##### 1. Recursive Approach **T(H), S(H)**

```javascript
// Input 1 : searchInBSTRecursive(rootRecursive, 2)
// Output 1 : true
//
// Input 2 : searchInBSTRecursive(rootRecursive, 5)
// Output 2 : false

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Recursive approach to search in BST
class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function searchInBSTRecursive(root, k) {
  if (root === null) {
    return false; // Base case: value not found
  }

  if (root.val === k) {
    return true; // Value found
  } else if (k < root.val) {
    return searchInBSTRecursive(root.left, k); // Search in left subtree
  } else {
    return searchInBSTRecursive(root.right, k); // Search in right subtree
  }
}

const rootRecursive = new TreeNode(4, new TreeNode(2, new TreeNode(1), new TreeNode(3)), new TreeNode(7));

// Test Case 1 : console.log(searchInBSTRecursive(rootRecursive, 2)); // Expected: true
// Test Case 2 : console.log(searchInBSTRecursive(rootRecursive, 5)); // Expected: false

// Time Complexity : O(H)
// Time Complexity Explanation : searchInBSTRecursive compares k with root.val and recurses into only one child at each level, taking O(H) time where H is tree height (O(log N) balanced, O(N) skewed).
// Space Complexity : O(H)
// Space Complexity Explanation : Recursive searchInBSTRecursive calls consume up to O(H) call-stack auxiliary space along the root-to-leaf path (O(log N) balanced, O(N) skewed).
```

```python
# Input 1 : searchInBSTRecursive(rootRecursive, 2)
# Output 1 : true
#
# Input 2 : searchInBSTRecursive(rootRecursive, 5)
# Output 2 : false

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def searchInBSTRecursive(root, k):
    if root == None:
        return False
    if root.val == k:
        return True
    elif (k < root.val):
        return searchInBSTRecursive(root.left, k)
    else:
        return searchInBSTRecursive(root.right, k)

rootRecursive = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(7))

# Test Case 1 : print(searchInBSTRecursive(rootRecursive, 2)); // Expected: true
# Test Case 2 : print(searchInBSTRecursive(rootRecursive, 5)); // Expected: false

# Time Complexity : O(H)
# Time Complexity Explanation : searchInBSTRecursive descends at most one branch per level from root toward a leaf, visiting at most O(H) nodes where H is tree height (O(log N) balanced, O(N) skewed).
# Space Complexity : O(H)
# Space Complexity Explanation : Recursive calls to searchInBSTRecursive allocate up to O(H) call-stack frames along the root-to-leaf search path (O(log N) balanced, O(N) skewed).
```

> **Interactive animation:** `my-t38-q01`

<a id="11-binary-search-trees-q3"></a>

#### Q3. Smallest Value

<a id="11-binary-search-trees-q3-recursive-approach"></a>

##### 1. Recursive Approach **T(H), S(H)**

```javascript
// Input 1 : findSmallestInBSTRecursive(rootSmallest)
// Output 1 : 1
//
// Input 2 : findSmallestInBSTRecursive(rootSmallest2)
// Output 2 : 4

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Recursive approach to find the smallest value in BST

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function findSmallestInBSTRecursive(root) {
    // Base Case 1: Empty tree
    if (root === null) {
        return null;
    }

    // Base Case 2: If there is no left child, we have found the smallest value (current node)
    if (root.left === null) {
        return root.val;
    }

    // Recursive Step: The smallest value must be in the left subtree
    return findSmallestInBSTRecursive(root.left);
}

const rootSmallest = new TreeNode(4, new TreeNode(2, new TreeNode(1), new TreeNode(3)), new TreeNode(7));
//      4
//     / \
//    2   7
//   / \
//  1   3

const rootSmallest2 = new TreeNode(4, null, new TreeNode(7));

// Test Case 1 : console.log(findSmallestInBSTRecursive(rootSmallest)); // Expected: 1
// Test Case 2 : console.log(findSmallestInBSTRecursive(rootSmallest2)); // Expected: 4

// Time Complexity : O(H)
// Time Complexity Explanation : findSmallestInBSTRecursive follows root.left down the leftmost branch until root.left is null, visiting at most O(H) nodes (O(log N) balanced, O(N) left-skewed).
// Space Complexity : O(H)
// Space Complexity Explanation : Recursive calls down root.left consume up to O(H) call-stack frames, where H is tree height (O(log N) balanced, O(N) left-skewed).
```

```python
# Input 1 : findSmallestInBSTRecursive(rootSmallest)
# Output 1 : 1
#
# Input 2 : findSmallestInBSTRecursive(rootSmallest2)
# Output 2 : 4

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def findSmallestInBSTRecursive(root):
    if root == None:
        return None
    if root.left == None:
        return root.val
    return findSmallestInBSTRecursive(root.left)

rootSmallest = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(7))

rootSmallest2 = TreeNode(4, None, TreeNode(7))

# Test Case 1 : print(findSmallestInBSTRecursive(rootSmallest)); // Expected: 1
# Test Case 2 : print(findSmallestInBSTRecursive(rootSmallest2)); // Expected: 4

# Time Complexity : O(H)
# Time Complexity Explanation : findSmallestInBSTRecursive follows root.left pointers down the leftmost spine until root.left is None, visiting at most O(H) nodes (O(log N) balanced, O(N) left-skewed).
# Space Complexity : O(H)
# Space Complexity Explanation : Recursion along root.left builds up to O(H) stack frames on the call stack, where H is tree height (O(log N) balanced, O(N) left-skewed).
```

> **Interactive animation:** `my-t38-q03`

<a id="11-binary-search-trees-q4"></a>

#### Q4. Largest Value

<a id="11-binary-search-trees-q4-recursive-approach"></a>

##### 1. Recursive Approach **T(H), S(H)**

```javascript
// Input 1 : findLargestInBSTRecursive(rootLargest)
// Output 1 : 7

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Recursive approach to find the largest value in BST

class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function findLargestInBSTRecursive(root) {
  // Base Case 1: Empty tree
  if (root === null) {
    return null;
  }

  // Base Case 2: If there is no right child, we found the largest value
  if (root.right === null) {
    return root.val;
  }

  // Recursive Step: The largest value must be in the right subtree
  return findLargestInBSTRecursive(root.right);
}

const rootLargest = new TreeNode(4, new TreeNode(2, new TreeNode(1), new TreeNode(3)), new TreeNode(7));

// Test Case 1 : console.log(findLargestInBSTRecursive(rootLargest)); // Expected: 7

// Time Complexity : O(H)
// Time Complexity Explanation : findLargestInBSTRecursive follows root.right down the rightmost branch until root.right is null, visiting at most O(H) nodes (O(log N) balanced, O(N) right-skewed).
// Space Complexity : O(H)
// Space Complexity Explanation : Recursive calls down root.right allocate up to O(H) call-stack frames, where H is tree height (O(log N) balanced, O(N) right-skewed).
```

```python
# Input 1 : findLargestInBSTRecursive(rootLargest)
# Output 1 : 7

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def findLargestInBSTRecursive(root):
    if root == None:
        return None
    if root.right == None:
        return root.val
    return findLargestInBSTRecursive(root.right)

rootLargest = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(7))

# Test Case 1 : print(findLargestInBSTRecursive(rootLargest)); // Expected: 7

# Time Complexity : O(H)
# Time Complexity Explanation : findLargestInBSTRecursive follows root.right pointers down the rightmost spine until root.right is None, visiting at most O(H) nodes (O(log N) balanced, O(N) right-skewed).
# Space Complexity : O(H)
# Space Complexity Explanation : Recursion along root.right consumes up to O(H) call-stack frames, where H is tree height (O(log N) balanced, O(N) right-skewed).
```

> **Interactive animation:** `my-t38-q04`

<a id="11-binary-search-trees-q5"></a>

#### Q5. Delete a Value

<a id="11-binary-search-trees-q5-recursive-approach"></a>

##### 1. Recursive Approach **T(H), S(H)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/* * ALGORITHM EXPLANATION:
 * * 1. Search Phase:
 * - Start at the root.
 * - If the target value 'k' is less than the current node's value, recurse into the left subtree.
 * - If 'k' is greater, recurse into the right subtree.
 * - If 'k' matches the current node's value, we proceed to the deletion phase.
 * * 2. Deletion Phase (3 Scenarios):
 * - Case A (Leaf Node): If the node has no children, simply remove it (return null).
 * - Case B (One Child): If the node has only one child, bypass the current node and return that single child to link it to the parent.
 * - Case C (Two Children): This specific implementation uses the "Max in Left Subtree" (Inorder Predecessor) approach.
 * a. Find the maximum value node in the left subtree (go left once, then keep going right).
 * b. Replace the value of the node to be deleted with this maximum value.
 * c. Recursively delete the duplicate maximum value node from the left subtree.
 */

// Approach 1: (with max value in left subtree)

class TreeNode {
    // Constructor to initialize a tree node with value and children pointers
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function deleteNode(root, k) {
    // Check if the current node is null (end of branch or empty tree)
    if (root === null) {
        return null; // Base case: node not found
    }

    // Traverse left if the target key is smaller than the current node value
    if (k < root.val) {
        root.left = deleteNode(root.left, k); // Search in left subtree
    }
    // Traverse right if the target key is larger than the current node value
    else if (k > root.val) {
        root.right = deleteNode(root.right, k); // Search in right subtree
    }
    else {
        // Node to be deleted found

        // Case 1: Leaf node (0 children)
        // If both children are null, simply remove the node by returning null
        if (root.left === null && root.right === null) {
            return null;
        }

        // Case 2: Node with one child
        // If left is null, the right child replaces the current node
        if (root.left === null) {
            return root.right; // Replace with right child
        }
        // If right is null, the left child replaces the current node
        if (root.right === null) {
            return root.left; // Replace with left child
        }

        // Case 3: Node with two children (Approach 1 Specific Logic)
        // We need to find a replacement value to maintain BST property.
        // This approach selects the largest value from the smaller side (Left Subtree).

        // 1. Find the MAX value in the LEFT subtree
        let maxNode = root.left;
        while (maxNode.right !== null) {
            maxNode = maxNode.right; // Traverse to the rightmost node of the left child
        }

        // 2. Replace the current node's value with that max value
        // We overwrite the value rather than moving the actual node object
        root.val = maxNode.val;

        // 3. Delete the duplicate max value node from the LEFT subtree
        // Since we moved the value up, the original node holding that value must be removed
        root.left = deleteNode(root.left, maxNode.val);
    }

    return root; // Return the modified root
}

// Creating a sample tree for testing
// Structure:
//      4
//     / \
//    2   7
//   / \
//  1   3
const rootDelete = new TreeNode(4, new TreeNode(2, new TreeNode(1), new TreeNode(3)), new TreeNode(7));

//      4
//     / \
//    2   7
//   / \
//  1   3

// Logic:
// 1. Node 4 found. Has 2 children.
// 2. Left subtree is (2, 1, 3).
// 3. Max in left subtree is 3.
// 4. Replace 4 with 3.
// 5. Delete 3 from left subtree.

// Resulting Tree:
//      3
//     / \
//    2   7
//   /
//  1

/*
 * COMPLEXITY ANALYSIS:
 * * Time Complexity: O(h)
 * - Where 'h' is the height of the tree.
 * - In the worst case (skewed tree), we might traverse from root to leaf, making it O(n).
 * - In a balanced tree, the height is log(n), making it O(log n).
 * * Space Complexity: O(h)
 * - This is due to the recursion stack used by the system.
 * - In the worst case (skewed tree), the stack depth is O(n).
 * - In a balanced tree, the stack depth is O(log n).
 */

const inOrder = (n) => (n ? [...inOrder(n.left), n.val, ...inOrder(n.right)] : []);
console.log(inOrder(deleteNode(rootDelete, 4)));  // [ 1, 2, 3, 7 ]

// Time Complexity : O(H)
// Time Complexity Explanation : Locating target k, walking maxNode.right to find the inorder predecessor in root.left, and recursively deleting maxNode.val visit at most O(H) nodes (O(log N) balanced, O(N) skewed).
// Space Complexity : O(H)
// Space Complexity Explanation : Recursive deleteNode calls along the root-to-predecessor path consume O(H) call-stack auxiliary space (O(log N) balanced, O(N) skewed).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def delete_node(root, k):
    if root is None:
        return None
    if k < root.val:
        root.left = delete_node(root.left, k)
    elif k > root.val:
        root.right = delete_node(root.right, k)
    else:
        # no child or one child: the other side takes the place
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        # two children: use the largest value of the left subtree
        largest = root.left
        while largest.right:
            largest = largest.right
        root.val = largest.val
        root.left = delete_node(root.left, largest.val)
    return root

def in_order(node):
    return in_order(node.left) + [node.val] + in_order(node.right) if node else []

root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(7))
root = delete_node(root, 4)
print(in_order(root), root.val)  # [1, 2, 3, 7] 3

# Time Complexity : O(H)
# Space Complexity : O(H)
```

> **Interactive animation:** `my-t38-q05`

<a id="11-binary-search-trees-q6"></a>

#### Q6. Build a Balanced Search Tree From a Sorted Array

<a id="11-binary-search-trees-q6-divide-conquer-midpoint-root"></a>

##### 1. Divide & Conquer (Midpoint Root) **T(N), S(log N)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION:
 * ----------------------
 * To construct a Balanced Binary Search Tree (BST) from a sorted array, we must ensure
 * that the height difference between the left and right subtrees of any node is at most 1.
 *
 * 1. **Identify the Root**: Since the array is sorted, the middle element is the
 * median. Making the middle element the root ensures that roughly half the
 * elements are on the left and half are on the right, maintaining balance.
 *
 * 2. **Recursive Approach**:
 * - Calculate the middle index of the current subarray (defined by `low` and `high`).
 * - Create a new tree node using the value at this middle index.
 * - Recursively repeat the process for the left subarray (from `low` to `mid - 1`)
 * to construct the left child.
 * - Recursively repeat the process for the right subarray (from `mid + 1` to `high`)
 * to construct the right child.
 *
 * 3. **Base Case**:
 * - If `low > high`, it means the subarray is empty. Return `null` to indicate
 * the end of that branch.
 */

// Definition for a binary tree node.
class TreeNode {
    // Constructor initializes the node value and its children pointers
    constructor(val = 0, left = null, right = null) {
        this.val = val;     // The value of the node
        this.left = left;   // Pointer to the left child
        this.right = right; // Pointer to the right child
    }
}

// Main function to initiate the BST construction
function constructBST(arr) {
    // Call the recursive helper function with the full range of the array
    // low index = 0, high index = last element (arr.length - 1)
    return construct(arr, 0, arr.length - 1);
}

// Helper function to construct the tree recursively
function construct(arr, low, high) {
    // Base Case: If the start index exceeds the end index, the range is invalid/empty.
    if (low > high) {
        return null; // Return null to signify no node exists here
    }

    // Calculate the middle index to determine the root of this subtree.
    // Note: Added Math.floor to ensure an integer index (crucial for JS).
    const mid = Math.floor(low + (high - low) / 2);

    // Create a new TreeNode using the value at the middle index
    const node = new TreeNode(arr[mid]);

    // Recursively build the left subtree using elements before the mid index
    // Range becomes [low, mid - 1]
    node.left = construct(arr, low, mid - 1);

    // Recursively build the right subtree using elements after the mid index
    // Range becomes [mid + 1, high]
    node.right = construct(arr, mid + 1, high);

    // Return the constructed node (root of this subtree) back to the caller
    return node;
}

const sortedArray = [1, 2, 3, 4, 5, 6, 7];
const balancedBST = constructBST(sortedArray);
//      4
//    /   \
//   2     6
//  / \   / \
// 1   3 5   7

/*
 * COMPLEXITY ANALYSIS:
 * --------------------
 * Time Complexity: O(N)
 * - Every element in the sorted array is visited once to create a corresponding TreeNode.
 *
 * Space Complexity: O(log N) auxiliary, O(N) total
 * - The balanced divide-and-conquer recursion stack uses O(log N) auxiliary space.
 * - Storing the constructed BST requires O(N) output space for N TreeNode objects.
 */

const preorder = (n) => (n ? [n.val, ...preorder(n.left), ...preorder(n.right)] : []);
console.log(preorder(balancedBST));  // [ 4, 2, 1, 3, 6, 5, 7 ]

// Time Complexity : O(N)
// Time Complexity Explanation : construct(arr, low, high) computes mid in O(1) time without array slicing and visits each of the N sorted elements once to instantiate one TreeNode.
// Space Complexity : O(log N) auxiliary, O(N) total
// Space Complexity Explanation : Balanced midpoint recursion uses O(log N) call-stack auxiliary space, while storing the constructed BST requires O(N) output space for N TreeNode instances.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def construct_bst(arr):
    def build(low, high):
        if low > high:
            return None
        mid = (low + high) // 2  # the middle value is the root
        return TreeNode(arr[mid], build(low, mid - 1), build(mid + 1, high))

    return build(0, len(arr) - 1)

def preorder(node):
    return [node.val] + preorder(node.left) + preorder(node.right) if node else []

print(preorder(construct_bst([1, 2, 3, 4, 5, 6, 7])))  # [4, 2, 1, 3, 6, 5, 7]

# Time Complexity : O(N)
# Space Complexity : O(log N) auxiliary, O(N) total
```

> **Interactive animation:** `my-t38-q06`

<a id="11-binary-search-trees-q7"></a>

#### Q7. AVL Tree: A Search Tree That Balances Itself

Insert values into a binary search tree so that it never becomes a long chain, whatever the order of the values.

**How it works**

1. Every node stores its height. The **balance** of a node is the height of its left side minus the height of its right side.
2. In an AVL tree the balance is always -1, 0 or 1. An insertion can change it to 2 or -2, and only on the path back to the root.
3. A **rotation** repairs it. The heavier child moves up, the node moves down, and one subtree changes its parent. The sorted order stays the same.
4. If the heavy child leans to the other side, rotate the child first. So there are four cases: left-left, right-right, left-right and right-left.

<a id="11-binary-search-trees-q7-rotate-on-the-way-back-up"></a>

##### 1. Rotate on the Way Back Up **T(log N) per insert, S(log N)**

```javascript
class Node {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.height = 1;
    }
}

const height = (node) => (node ? node.height : 0);
const balance = (node) => height(node.left) - height(node.right);
const update = (node) => {
    node.height = 1 + Math.max(height(node.left), height(node.right));
};

function rotateRight(node) {
    const top = node.left;
    node.left = top.right; // these values lie between top and node
    top.right = node;
    update(node); // the lower node first
    update(top);
    return top;
}

function rotateLeft(node) {
    const top = node.right;
    node.right = top.left;
    top.left = node;
    update(node);
    update(top);
    return top;
}

function insert(node, value) {
    if (!node) return new Node(value);
    if (value < node.value) node.left = insert(node.left, value);
    else if (value > node.value) node.right = insert(node.right, value);
    else return node; // no duplicates
    update(node);
    if (balance(node) > 1) {
        if (balance(node.left) < 0) node.left = rotateLeft(node.left); // left-right
        return rotateRight(node);
    }
    if (balance(node) < -1) {
        if (balance(node.right) > 0) node.right = rotateRight(node.right); // right-left
        return rotateLeft(node);
    }
    return node;
}

const inorder = (node) => (node ? [...inorder(node.left), node.value, ...inorder(node.right)] : []);

let root = null;
for (const value of [1, 2, 3, 4, 5, 6, 7]) root = insert(root, value); // a plain tree would be a chain
console.log(root.value, root.height);  // 4 3
console.log(inorder(root).join(" "));  // 1 2 3 4 5 6 7
root = null;
for (const value of [30, 10, 20]) root = insert(root, value); // left-right case
console.log(root.value, root.left.value, root.right.value);  // 20 10 30
```

```python
class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None
        self.height = 1

def height(node):
    return node.height if node else 0

def balance(node):
    return height(node.left) - height(node.right)

def update(node):
    node.height = 1 + max(height(node.left), height(node.right))

def rotate_right(node):
    top = node.left
    node.left = top.right  # these values lie between top and node
    top.right = node
    update(node)  # the lower node first
    update(top)
    return top

def rotate_left(node):
    top = node.right
    node.right = top.left
    top.left = node
    update(node)
    update(top)
    return top

def insert(node, value):
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = insert(node.left, value)
    elif value > node.value:
        node.right = insert(node.right, value)
    else:
        return node  # no duplicates
    update(node)
    if balance(node) > 1:
        if balance(node.left) < 0:
            node.left = rotate_left(node.left)  # left-right
        return rotate_right(node)
    if balance(node) < -1:
        if balance(node.right) > 0:
            node.right = rotate_right(node.right)  # right-left
        return rotate_left(node)
    return node

def inorder(node):
    return inorder(node.left) + [node.value] + inorder(node.right) if node else []

root = None
for value in [1, 2, 3, 4, 5, 6, 7]:  # a plain tree would be a chain
    root = insert(root, value)
print(root.value, root.height)  # 4 3
print(*inorder(root))  # 1 2 3 4 5 6 7
root = None
for value in [30, 10, 20]:  # left-right case
    root = insert(root, value)
print(root.value, root.left.value, root.right.value)  # 20 10 30
```

> **Interactive animation:** `code n8-run`

<a id="11-binary-search-trees-q8"></a>

#### Q8. Red-Black Tree

Insert values into a binary search tree and keep it balanced with colours. `TreeMap` in Java is built this way, and usually `std::map` in C++ too.

**How it works**

1. Every node is red or black. **Rule 1**: the root is black. **Rule 2**: a red node never has a red child. **Rule 3**: every path from the root down to an empty place passes the same number of black nodes.
2. So the longest path is at most twice as long as the shortest one, and a search stays `O(log N)`.
3. A new node is **red**. That never breaks rule 3, but its parent may be red too.
4. **The uncle is red**: make the parent and the uncle black and the grandparent red. Then check again from the grandparent.
5. **The uncle is black or missing**: rotate. If the node, its parent and its grandparent form a bend, rotate the parent first. Then rotate the grandparent and swap the two colours.
6. Compared with an AVL tree it is a little less flat, but it needs fewer rotations. AVL is slightly better for many searches, red-black for many changes.

<a id="11-binary-search-trees-q8-recolour-or-rotate-after-each-insertion"></a>

##### 1. Recolour or Rotate After Each Insertion **T(log N) per insert, S(N)**

```javascript
class Node {
    constructor(value, parent) {
        this.value = value;
        this.parent = parent;
        this.child = [null, null]; // 0 = left, 1 = right
        this.red = true;
    }
}

class RedBlackTree {
    constructor() {
        this.root = null;
    }
    has(value) {
        let node = this.root;
        while (node && node.value !== value) node = node.child[value < node.value ? 0 : 1];
        return node !== null;
    }
    insert(value) {
        let parent = null, node = this.root, side = 0;
        while (node) {
            if (value === node.value) return false; // no duplicates
            parent = node;
            side = value < node.value ? 0 : 1;
            node = node.child[side];
        }
        const added = new Node(value, parent);
        if (parent) parent.child[side] = added;
        else this.root = added;
        this.repair(added);
        return true;
    }
    repair(node) {
        while (node.parent?.red) {
            let parent = node.parent;
            const grand = parent.parent; // exists, because a red node is never the root
            const side = parent === grand.child[0] ? 0 : 1;
            const uncle = grand.child[1 - side];
            if (uncle?.red) {
                parent.red = uncle.red = false;
                grand.red = true;
                node = grand; // the problem may have moved up
                continue;
            }
            if (node === parent.child[1 - side]) { // a bend: make it straight
                this.rotate(parent, side);
                parent = node;
            }
            parent.red = false;
            grand.red = true;
            this.rotate(grand, 1 - side);
            break;
        }
        this.root.red = false;
    }
    // node moves down to the given side, its other child takes its place
    rotate(node, side) {
        const top = node.child[1 - side];
        node.child[1 - side] = top.child[side];
        if (top.child[side]) top.child[side].parent = node;
        top.parent = node.parent;
        if (!node.parent) this.root = top;
        else node.parent.child[node === node.parent.child[0] ? 0 : 1] = top;
        top.child[side] = node;
        node.parent = top;
    }
    // black nodes on every path, or -1 if a rule is broken
    blackHeight(node = this.root) {
        if (!node) return 0;
        const left = this.blackHeight(node.child[0]), right = this.blackHeight(node.child[1]);
        const redPair = node.red && (node.child[0]?.red || node.child[1]?.red);
        return left < 0 || left !== right || redPair ? -1 : left + (node.red ? 0 : 1);
    }
    height(node = this.root) {
        return node ? 1 + Math.max(this.height(node.child[0]), this.height(node.child[1])) : 0;
    }
}

const tree = new RedBlackTree();
for (let value = 1; value <= 15; value++) tree.insert(value); // a plain tree would be a chain of 15
console.log(tree.root.value, tree.height(), tree.blackHeight());  // 4 6 3
console.log(tree.has(9), tree.has(16), tree.insert(9));  // true false false
const bend = new RedBlackTree();
[30, 10, 20].forEach((value) => bend.insert(value));
console.log(bend.root.value, bend.root.red, bend.root.child[0].red);  // 20 false true
```

```python
class Node:
    def __init__(self, value, parent):
        self.value = value
        self.parent = parent
        self.child = [None, None]  # 0 = left, 1 = right
        self.red = True

def is_red(node):
    return node is not None and node.red

class RedBlackTree:
    def __init__(self):
        self.root = None

    def has(self, value):
        node = self.root
        while node and node.value != value:
            node = node.child[0 if value < node.value else 1]
        return node is not None

    def insert(self, value):
        parent, node, side = None, self.root, 0
        while node:
            if value == node.value:
                return False  # no duplicates
            parent = node
            side = 0 if value < node.value else 1
            node = node.child[side]
        added = Node(value, parent)
        if parent:
            parent.child[side] = added
        else:
            self.root = added
        self.repair(added)
        return True

    def repair(self, node):
        while is_red(node.parent):
            parent = node.parent
            grand = parent.parent  # exists, because a red node is never the root
            side = 0 if parent is grand.child[0] else 1
            uncle = grand.child[1 - side]
            if is_red(uncle):
                parent.red = uncle.red = False
                grand.red = True
                node = grand  # the problem may have moved up
                continue
            if node is parent.child[1 - side]:  # a bend: make it straight
                self.rotate(parent, side)
                parent = node
            parent.red = False
            grand.red = True
            self.rotate(grand, 1 - side)
            break
        self.root.red = False

    # node moves down to the given side, its other child takes its place
    def rotate(self, node, side):
        top = node.child[1 - side]
        node.child[1 - side] = top.child[side]
        if top.child[side]:
            top.child[side].parent = node
        top.parent = node.parent
        if node.parent is None:
            self.root = top
        else:
            node.parent.child[0 if node is node.parent.child[0] else 1] = top
        top.child[side] = node
        node.parent = top

    # black nodes on every path, or -1 if a rule is broken
    def black_height(self):
        def walk(node):
            if node is None:
                return 0
            left, right = walk(node.child[0]), walk(node.child[1])
            red_pair = node.red and (is_red(node.child[0]) or is_red(node.child[1]))
            if left < 0 or left != right or red_pair:
                return -1
            return left + (0 if node.red else 1)
        return walk(self.root)

    def height(self):
        def walk(node):
            return 1 + max(walk(node.child[0]), walk(node.child[1])) if node else 0
        return walk(self.root)

tree = RedBlackTree()
for value in range(1, 16):  # a plain tree would be a chain of 15
    tree.insert(value)
print(tree.root.value, tree.height(), tree.black_height())  # 4 6 3
print(tree.has(9), tree.has(16), tree.insert(9))  # True False False
bend = RedBlackTree()
for value in [30, 10, 20]:
    bend.insert(value)
print(bend.root.value, bend.root.red, bend.root.child[0].red)  # 20 False True
```

> **Interactive animation:** `code n27-run`

### Operations and Transformations

<a id="11-binary-search-trees-op1"></a>

#### Q1. Binary Search Tree Validation

Check that a binary tree obeys the rules of a **binary search tree** (BST), and return `true` or `false`. In a BST, for **every** node:

1. all values in its left subtree are **smaller** than its own value,
2. all values in its right subtree are **greater** than its own value.

Equal values are not allowed on either side.

```text
        8
      /   \
     4     12
    / \   /  \
   2   5 6    15

-> false     6 is a left child of 12, which is fine there,
             but it also lies in the right subtree of 8, and 6 < 8
```

**How to think about it**

1. The tempting solution compares each node only with its two children. Here 4 < 8 < 12, 2 < 4 < 5 and 6 < 12 < 15 all hold, and yet the tree is not a BST. The rule speaks about **whole subtrees**, not about children.
2. Turn the view around: which values may stand at a given place? Every ancestor sets a limit. Go **left** from 8, and everything below must be less than 8. Go **right** from 8, and everything below must be greater than 8.
3. So each place has an open range `(low, high)`. The root may hold anything: `(-∞, +∞)`.
4. A step to the left keeps `low` and replaces `high` by the node's value. A step to the right keeps `high` and replaces `low`. The older limits stay valid, because the new one is always tighter.
5. Now each node can be checked with two comparisons, using information passed down **from above**: preorder DFS with parameters.

> **Diagram:** `tr-bst-bounds` — Every Step Down Narrows the Allowed Range. 8 allows (-∞, +∞); 4 allows (-∞, 8); 12 allows (8, +∞); the place of 6 allows (8, 12), so 6 fails.

<a id="11-binary-search-trees-op1-pass-the-allowed-range-down"></a>

##### 1. Pass the allowed range down **T(N), S(H)**

1. An empty tree breaks no rule → `true`.
2. If the value is not strictly between `low` and `high` → `false`.
3. Check the left child with the range `(low, value)`. If that fails, return `false` at once: the right side cannot repair it, so the second call is not needed.
4. Otherwise the answer is the result of the right child with the range `(value, high)`.

The tests cover an empty tree, one node, a valid tree, an equal value on the left and on the right, and a violation that is hidden two levels down.

```javascript
// Approach: Pass the allowed range down
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function isValidBST(root) {
    // the root may hold any value
    return inRange(root, -Infinity, Infinity);
}

function inRange(node, low, high) {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    // smaller values only: the node becomes the upper limit
    if (!inRange(node.left, low, node.val)) return false;
    // greater values only: the node becomes the lower limit
    return inRange(node.right, node.val, high);
}

console.log(isValidBST(build([8, 4, 12, 2, 5, 6, 15])));  // false
console.log(isValidBST(build([8, 4, 12, 2, 5, 9, 15])));  // true
console.log(isValidBST(build([])));  // true
console.log(isValidBST(build([1])));  // true
console.log(isValidBST(build([2, 2])));  // false
console.log(isValidBST(build([2, null, 2])));  // false
console.log(isValidBST(build([8, 4, null, 2, 9])));  // false

// Time Complexity: O(N) - each node is checked at most once
// Space Complexity: O(H) - the call stack; O(N) if the tree is a chain
```

```python
# Approach: Pass the allowed range down
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def is_valid_bst(root):
    # the root may hold any value
    return in_range(root, float("-inf"), float("inf"))

def in_range(node, low, high):
    if not node:
        return True
    if node.val <= low or node.val >= high:
        return False
    # smaller values only: the node becomes the upper limit
    if not in_range(node.left, low, node.val):
        return False
    # greater values only: the node becomes the lower limit
    return in_range(node.right, node.val, high)

print(is_valid_bst(build([8, 4, 12, 2, 5, 6, 15])))  # False
print(is_valid_bst(build([8, 4, 12, 2, 5, 9, 15])))  # True
print(is_valid_bst(build([])))  # True
print(is_valid_bst(build([1])))  # True
print(is_valid_bst(build([2, 2])))  # False
print(is_valid_bst(build([2, None, 2])))  # False
print(is_valid_bst(build([8, 4, None, 2, 9])))  # False

# Time Complexity: O(N) - each node is checked at most once
# Space Complexity: O(H) - the call stack; O(N) if the tree is a chain
```

**The recursion in slow motion.** How can the program continue in the middle of a function after it has jumped into another call? Each unfinished call waits on the call stack with its own `node`, `low` and `high`, and with the line where it stopped. The call on top is the one that runs. When it returns, it is removed, and the call below continues with the result.

```text
what happens                          call stack, the running call on the right
check 8 in (-∞, +∞): fine             8
  go left:  4 in (-∞, 8): fine        8 > 4
    go left:  2 in (-∞, 4): fine      8 > 4 > 2
    2 has no children: true           8 > 4          4 continues after its left call
    go right: 5 in (4, 8): fine       8 > 4 > 5
    5 has no children: true           8 > 4
  both sides of 4 are true: true      8              8 continues after its left call
  go right: 12 in (8, +∞): fine       8 > 12
    go left:  6 in (8, 12): fails     8 > 12 > 6     6 returns false
  12 gets false: returns false        8 > 12         15 is never looked at
8 gets false: returns false           (empty)
```

Two things are worth noticing. The calls start at the root, but the **results** begin at the bottom and bubble up. And 12 and 8 return `false` although their own values are inside their ranges: a node answers for its **whole subtree**.

<a id="11-binary-search-trees-op1-inorder-must-be-strictly-increasing"></a>

##### 2. Inorder must be strictly increasing **T(N), S(H)**

Inorder traversal visits the left subtree, then the node, then the right subtree. In a BST that is exactly the order from small to large. So walk in inorder, remember only the **previous** value, and return `false` as soon as a value is not greater than it. For the example the order is 2, 4, 5, 8, 6, and the step from 8 to 6 gives the violation away.

```javascript
// Approach: Inorder must be strictly increasing
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function isValidBST(root) {
    let previous = -Infinity;
    const inorder = (node) => {
        if (!node) return true;
        if (!inorder(node.left)) return false;
        // in a BST the values come out from small to large
        if (node.val <= previous) return false;
        previous = node.val;
        return inorder(node.right);
    };
    return inorder(root);
}

console.log(isValidBST(build([8, 4, 12, 2, 5, 6, 15])));  // false
console.log(isValidBST(build([8, 4, 12, 2, 5, 9, 15])));  // true
console.log(isValidBST(build([])));  // true
console.log(isValidBST(build([2, 2])));  // false
console.log(isValidBST(build([2, null, 2])));  // false

// Time Complexity: O(N) - each node is visited at most once
// Space Complexity: O(H) - the call stack; only one value is remembered
```

```python
# Approach: Inorder must be strictly increasing
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def is_valid_bst(root):
    previous = float("-inf")

    def inorder(node):
        nonlocal previous
        if not node:
            return True
        if not inorder(node.left):
            return False
        # in a BST the values come out from small to large
        if node.val <= previous:
            return False
        previous = node.val
        return inorder(node.right)

    return inorder(root)

print(is_valid_bst(build([8, 4, 12, 2, 5, 6, 15])))  # False
print(is_valid_bst(build([8, 4, 12, 2, 5, 9, 15])))  # True
print(is_valid_bst(build([])))  # True
print(is_valid_bst(build([2, 2])))  # False
print(is_valid_bst(build([2, None, 2])))  # False

# Time Complexity: O(N) - each node is visited at most once
# Space Complexity: O(H) - the call stack; only one value is remembered
```

> **Warning**
>
> In languages with fixed integers do not use the smallest and largest `int` as the starting limits: a node may hold exactly that value and would then be rejected. Use a wider type, or `null` for "no limit yet".

> **Interview**
>
> Ask whether **equal values** are allowed, and on which side. Definitions differ. Here both comparisons are strict; if equal values may go right, only the check against `low` changes.

> **Interactive animation:** `code 12-q5`

<a id="11-binary-search-trees-op2"></a>

#### Q2. Does Every Node Have Only One Child?

<a id="11-binary-search-trees-op2-narrow-the-allowed-range"></a>

##### 1. Narrow the Allowed Range **T(N), S(1)**

```javascript
// Input 1 : A = [4, 10, 5, 8]
// Output 1 : YES
//
// Input 2 : A = [1, 5, 6, 4]
// Output 2 : NO

// Constraints
// 1 <= Number of nodes in the tree <= 10^5

// solution
/*
 * ALGORITHM EXPLANATION:
 * ----------------------
 * The problem asks us to determine if a preorder traversal array represents a Binary Search Tree (BST)
 * where every internal node has exactly one child. This structural constraint simplifies the tree
 * into a single path (a "skewed" tree).
 *
 * 1. Relationship Logic:
 * In a preorder traversal (Root -> Left -> Right), the element A[i] is the direct child of A[i-1]
 * if every internal node has only one child.
 *
 * 2. Range Validation:
 * We maintain a valid range (lower, upper) that the current node must fall into.
 * - Initially, the range is (-Infinity, Infinity).
 * - As we move down the tree (iterate through the array), each node constrains the valid range
 * for its descendants based on the BST property:
 * a) If the current node (curr) is smaller than the previous node (prev), it is a LEFT child.
 * This means all subsequent nodes must also be smaller than 'prev'. We update 'upper' bound.
 * b) If 'curr' is larger than 'prev', it is a RIGHT child.
 * This means all subsequent nodes must be larger than 'prev'. We update 'lower' bound.
 *
 * 3. Termination:
 * If we encounter any node that violates the current (lower, upper) bounds, the structure is invalid
 * for a BST with the one-child property. If we traverse the whole array without violation, return "YES".
 */

/**
 * @param {number[]} A   preorder traversal array
 * @return {"YES"|"NO"}  whether it can be a BST where every internal node has exactly one child
 */
function checkOneChildPreorder(A) {
    const n = A.length;
    // If there are fewer than 2 nodes, it's trivially a valid BST path.
    if (n < 2) return "YES";

    // initial bounds: anything goes
    // 'lower' and 'upper' define the open interval (lower, upper) for valid values.
    let lower = -Infinity, upper = Infinity;

    // Start with the root node.
    let prev = A[0];

    // Iterate through the rest of the preorder array.
    for (let i = 1; i < n; i++) {
        const curr = A[i];

        // must lie within the current valid window
        // If the current node violates the constraints set by ancestors, return "NO".
        if (curr <= lower || curr >= upper) {
            return "NO";
        }

        // Determine the relationship between prev (parent) and curr (child).
        if (curr < prev) {
            // curr is a left child of prev ⇒
            // In a BST, if we go left, all future descendants must be smaller than the parent (prev).
            // Therefore, we tighten the upper bound to 'prev'.
            // everything in this subtree must be < prev
            upper = Math.min(upper, prev);
        } else {
            // curr > prev ⇒ right child ⇒ everything must be > prev
            // In a BST, if we go right, all future descendants must be greater than the parent (prev).
            // Therefore, we tighten the lower bound to 'prev'.
            lower = Math.max(lower, prev);
        }

        // Move to the next node; 'curr' becomes the parent for the next iteration.
        prev = curr;
    }

    // If the loop completes without returning "NO", the sequence is valid.
    return "YES";
}

/*
 * COMPLEXITY ANALYSIS:
 * --------------------
 * Time Complexity: O(N)
 * - Iterates through array A once from index 1 to N - 1 with O(1) comparisons and bound updates.
 *
 * Space Complexity: O(1)
 * - Uses only scalar state variables (lower, upper, prev, curr) with no recursion stack.
 */

// Test Case 1 : console.log(checkOneChildPreorder([4, 10, 5, 8])); // Expected: "YES"
// Test Case 2 : console.log(checkOneChildPreorder([1, 5, 6, 4])); // Expected: "NO"

// Time Complexity : O(N)
// Time Complexity Explanation : A single for-loop from index 1 to N - 1 checks curr against (lower, upper) and tightens bounds in O(1) time per element of preorder array A.
// Space Complexity : O(1)
// Space Complexity Explanation : Maintains only scalar tracking variables (n, lower, upper, prev, i, curr) iteratively without any stack or extra array, using O(1) auxiliary space.
```

```python
# Input 1 : A = [4, 10, 5, 8]
# Output 1 : YES
#
# Input 2 : A = [1, 5, 6, 4]
# Output 2 : NO

# Constraints
# 1 <= Number of nodes in the tree <= 10^5

# solution

def checkOneChildPreorder(A):
    n = len(A)
    if (n < 2):
                return "YES"
    lower = -float('inf')
    upper = float('inf')
    prev = A[0]
    for i in range(1, n):
        curr = A[i]
        if ((curr <= lower) or (curr >= upper)):
            return "NO"
        if (curr < prev):
            upper = min(upper, prev)
        else:
            lower = max(lower, prev)
        prev = curr
    return "YES"

# Test Case 1 : print(checkOneChildPreorder([4, 10, 5, 8])); // Expected: "YES"
# Test Case 2 : print(checkOneChildPreorder([1, 5, 6, 4])); // Expected: "NO"

# Time Complexity : O(N)
# Time Complexity Explanation : A single for-loop from index 1 to N - 1 validates curr against (lower, upper) and updates one bound in O(1) time per element of preorder list A.
# Space Complexity : O(1)
# Space Complexity Explanation : Tracks only scalar variables (n, lower, upper, prev, i, curr) with no recursion or auxiliary collections, using O(1) auxiliary space.
```

> **Interactive animation:** `adv-t35-q06`

<a id="11-binary-search-trees-op3"></a>

#### Q3. Kth Smallest Number in a Binary Search Tree

You get a binary search tree with at least one node, and a number `k` between 1 and the number of nodes. Return the `k`-th smallest value.

```text
            9
          /   \
         4     11
        / \    / \
       2   7  10  15
          /
         5

k = 4   -> 7     sorted: 2, 4, 5, 7, 9, 10, 11, 15
```

**How to think about it**

1. A solution that ignores the word "search": visit all nodes in any order, sort the values, take the one at index `k - 1`. It works for every binary tree, so it does not use what you were given.
2. A BST is already ordered: left subtree < node < right subtree, at every node. Some traversal must deliver the values in sorted order without sorting.
3. Which one? The smallest value is the leftmost node, so the traversal must **start** there, and it must end at the rightmost node. Orders that process the root first, such as preorder and BFS, are out: the root need not be the smallest.
4. **Inorder** fits: everything smaller (left subtree), then the node, then everything larger (right subtree).
5. You need only the first `k` values. So the best solution stops after `k` nodes instead of listing all of them.

> **Diagram:** `tr-kth` — Inorder Is a Sorted List You Can Stop Reading. For k = 4 the walk visits 2, 4, 5, 7 and stops; 9, 10, 11 and 15 are never processed.

<a id="11-binary-search-trees-op3-collect-everything-and-sort"></a>

##### 1. Collect everything and sort **T(N log N), S(N)**

The baseline. Useful to name in an interview, together with the reason why it can be better: it pays for sorting data that is already ordered.

```javascript
// Approach: Collect everything and sort
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function kthSmallest(root, k) {
    const values = [];
    const visit = (node) => {
        if (!node) return;
        values.push(node.val);
        visit(node.left);
        visit(node.right);
    };
    visit(root);
    values.sort((a, b) => a - b);
    return values[k - 1];
}

console.log(kthSmallest(build([9, 4, 11, 2, 7, 10, 15, null, null, 5]), 4));  // 7

// Time Complexity: O(N log N) - sorting all values
// Space Complexity: O(N) - the list of values
```

```python
# Approach: Collect everything and sort
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def kth_smallest(root, k):
    values = []

    def visit(node):
        if not node:
            return
        values.append(node.val)
        visit(node.left)
        visit(node.right)

    visit(root)
    values.sort()
    return values[k - 1]

print(kth_smallest(build([9, 4, 11, 2, 7, 10, 15, None, None, 5]), 4))  # 7

# Time Complexity: O(N log N) - sorting all values
# Space Complexity: O(N) - the list of values
```

<a id="11-binary-search-trees-op3-recursive-inorder-traversal"></a>

##### 2. Recursive inorder traversal **T(N), S(N)**

Move one line: process the node **between** its two subtrees. For any node the call then adds all smaller values of its subtree, the node itself, and all larger values. So the finished list is sorted, and the answer is at index `k - 1`.

```javascript
// Approach: Recursive inorder traversal
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function kthSmallest(root, k) {
    const sorted = [];
    const inorder = (node) => {
        if (!node) return;
        inorder(node.left);
        // everything smaller is already in the list
        sorted.push(node.val);
        inorder(node.right);
    };
    inorder(root);
    return sorted[k - 1];
}

console.log(kthSmallest(build([9, 4, 11, 2, 7, 10, 15, null, null, 5]), 4));  // 7
console.log(kthSmallest(build([1]), 1));  // 1
console.log(kthSmallest(build([3, 2, null, 1]), 3));  // 3

// Time Complexity: O(N) - every node is visited once
// Space Complexity: O(N) - the list, plus O(H) for the call stack
```

```python
# Approach: Recursive inorder traversal
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def kth_smallest(root, k):
    in_order = []

    def inorder(node):
        if not node:
            return
        inorder(node.left)
        # everything smaller is already in the list
        in_order.append(node.val)
        inorder(node.right)

    inorder(root)
    return in_order[k - 1]

print(kth_smallest(build([9, 4, 11, 2, 7, 10, 15, None, None, 5]), 4))  # 7
print(kth_smallest(build([1]), 1))  # 1
print(kth_smallest(build([3, 2, None, 1]), 3))  # 3

# Time Complexity: O(N) - every node is visited once
# Space Complexity: O(N) - the list, plus O(H) for the call stack
```

> **Warning**
>
> A popular short form returns a new list from every call: `inorder(left) + [val] + inorder(right)`. It is correct, but each `+` copies all values of the subtree, so a value is copied once for each of its ancestors. The total is `O(N × H)`: about `N log N` in a balanced tree and `O(N^2)` in a chain. One shared list avoids this.

<a id="11-binary-search-trees-op3-iterative-inorder-stop-at-k"></a>

##### 3. Iterative inorder, stop at k **T(H + K), S(H)**

To stop in the middle of a recursion you must pass the "found" signal through every open call. With your own stack you simply return. Copy what the recursion does:

1. **Go left as far as possible** and push each node on the way. The recursion does the same: before it processes a node it calls itself for the left child. The pushed nodes are waiting to be processed later.
2. **Pop** the top node. Its left side is finished, so it is the next smallest value. The first popped node is the smallest of all.
3. **Decrease `k`.** If it is 0 now, this node is the answer.
4. Otherwise **step to its right child** and start again at 1. If there is no right child, the next pop delivers the nearest ancestor that is still waiting.

The invariant: everything already popped is smaller than everything still to come, and the stack holds the nodes whose left side is being worked on, the smallest on top.

```text
k = 4   push 9, 4, 2        stack [9, 4, 2]
        pop 2,  k = 3       no right child
        pop 4,  k = 2       go right to 7: push 7, 5      stack [9, 7, 5]
        pop 5,  k = 1       no right child
        pop 7,  k = 0       return 7
```

```javascript
// Approach: Iterative inorder, stop at k
// helper: one node of a binary tree
class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

// helper: builds a tree from its levels, null = no node
function build(values) {
    const nodes = values.map((v) => (v === null ? null : new TreeNode(v)));
    const kids = nodes.slice(1);
    for (const node of nodes) {
        if (!node) continue;
        node.left = kids.shift() ?? null;
        node.right = kids.shift() ?? null;
    }
    return nodes[0] ?? null;
}

function kthSmallest(root, k) {
    const stack = [];
    let node = root;
    while (node || stack.length > 0) {
        // smaller values are on the left: save the way back
        while (node) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop(); // the next value in sorted order
        k--;
        if (k === 0) return node.val;
        node = node.right;
    }
}

console.log(kthSmallest(build([9, 4, 11, 2, 7, 10, 15, null, null, 5]), 4));  // 7
console.log(kthSmallest(build([9, 4, 11, 2, 7, 10, 15, null, null, 5]), 1));  // 2
console.log(kthSmallest(build([9, 4, 11, 2, 7, 10, 15, null, null, 5]), 8));  // 15
console.log(kthSmallest(build([1]), 1));  // 1
console.log(kthSmallest(build([3, 2, null, 1]), 3));  // 3
console.log(kthSmallest(build([1, null, 2, null, 3]), 2));  // 2

// Time Complexity: O(H + K) - down to the leftmost node, then K pops; O(N) at worst
// Space Complexity: O(H) - the stack holds nodes of one route; O(N) for a chain
```

```python
# Approach: Iterative inorder, stop at k
# helper: one node of a binary tree
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

# helper: builds a tree from its levels, None = no node
def build(values):
    nodes = [None if v is None else TreeNode(v) for v in values]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0] if nodes else None

def kth_smallest(root, k):
    stack = []
    node = root
    while node or stack:
        # smaller values are on the left: save the way back
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()  # the next value in sorted order
        k -= 1
        if k == 0:
            return node.val
        node = node.right

print(kth_smallest(build([9, 4, 11, 2, 7, 10, 15, None, None, 5]), 4))  # 7
print(kth_smallest(build([9, 4, 11, 2, 7, 10, 15, None, None, 5]), 1))  # 2
print(kth_smallest(build([9, 4, 11, 2, 7, 10, 15, None, None, 5]), 8))  # 15
print(kth_smallest(build([1]), 1))  # 1
print(kth_smallest(build([3, 2, None, 1]), 3))  # 3
print(kth_smallest(build([1, None, 2, None, 3]), 2))  # 2

# Time Complexity: O(H + K) - down to the leftmost node, then K pops; O(N) at worst
# Space Complexity: O(H) - the stack holds nodes of one route; O(N) for a chain
```

**Why `O(H + K)` and not just `O(K)`?** Every node that is pushed is either popped, which happens `K` times, or still waiting on the stack at the end, and the stack never holds more than `H` nodes. For `K = 1` you must still walk down to the leftmost node, so `H` can be larger than `K` and has to be counted. If the tree is a chain, `H = N` and the worst case is `O(N)`.

> **Interview**
>
> Follow-up: "What if the tree changes often and this question is asked again and again?" Store in each node the **number of nodes in its left subtree**. Then one comparison per level tells you whether the answer is on the left, here, or on the right, and a query takes `O(H)`.

> **Interactive animation:** `code 12-q11`

<a id="11-binary-search-trees-op4"></a>

#### Q4. Recover a Search Tree With Two Swapped Nodes

<a id="11-binary-search-trees-op4-morris-traversal"></a>

##### 1. Morris Traversal **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ==========================================
 * ALGORITHM EXPLANATION: Morris Traversal Recovery
 * ==========================================
 *
 * 1. THE PROBLEM:
 * In a valid BST, an Inorder traversal results in a strictly increasing sequence.
 * If two nodes are swapped, this property is broken. There will be one or two
 * positions where `prev.val > current.val`.
 *
 * 2. THE APPROACH (Morris Traversal):
 * To solve this with O(1) space (no recursion stack or explicit stack), we use
 * Morris Traversal. This technique creates temporary "threads" (links) from a
 * node's inorder predecessor back to the node itself.
 *
 * 3. THE LOGIC:
 * - We traverse the tree. Whenever we find a node with a left child, we find
 * its "predecessor" (the rightmost node of the left subtree).
 * - If the predecessor has no right child, we link it to the current node
 * (thread creation) and move left.
 * - If the predecessor already points to the current node, we know we have
 * visited the left subtree. We remove the link (thread removal) and visit
 * the current node.
 *
 * 4. DETECTING SWAPPED NODES:
 * During the "visit" phase, we compare the current node's value with the
 * `prev` node's value.
 * - If `prev.val > current.val`:
 * a) First occurrence: The `prev` node is definitely one of the swapped nodes
 * (`first`). The `current` node might be the second (`middle`).
 * b) Second occurrence: The `current` node is the second swapped node (`last`).
 *
 * 5. THE FIX:
 * After the traversal finishes (and the tree structure is restored), we swap
 * the values of the identified nodes to restore the BST property.
 * ===========================================================================
 */

// Definition for a binary tree node.
function TreeNode(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
}

/**
 * Recovers a BST where exactly two nodes have been swapped by mistake.
 * It finds the two misplaced nodes during a Morris inorder walk,
 * then swaps their values back, all in O(N) time and O(1) extra space.
 *
 * @param {TreeNode|null} root
 * @return {void}  Modifies the tree in place.
 */
function recoverTree(root) {
    // Pointers to track the specific nodes involved in the violation.
    let first = null;  // Will point to the first node out of order
    let middle = null;  // If the two swapped nodes are adjacent, this is the 2nd
    let last = null;  // If they are non‐adjacent, this is the 2nd
    let prev = null;  // The previously visited node in inorder

    let current = root;

    // Start Morris Traversal Loop
    while (current !== null) {

        // Case 1: If there is no left child, we can visit this node immediately.
        // There is no left subtree to process first.
        if (current.left === null) {
            // “Visit” current: Check for BST violations
            detectViolation(prev, current);

            // Update prev to current before moving to the right
            prev = current;
            // Move to the right child (or follow a thread back up)
            current = current.right;
        } else {
            // Case 2: Left child exists. We must process the left subtree first.
            // Find inorder predecessor of current (rightmost node in left subtree).
            let predecessor = current.left;

            // Keep going right until we hit null (end of subtree) or we hit 'current' (thread exists)
            while (predecessor.right !== null && predecessor.right !== current) {
                predecessor = predecessor.right;
            }

            // Sub-case 2a: No thread exists yet. Create one.
            if (predecessor.right === null) {
                // Thread it: link predecessor → current so we can return here later
                predecessor.right = current;
                // Now that the link is set, move left to continue traversal
                current = current.left;
            } else {
                // Sub-case 2b: Thread exists. This means we finished the left subtree.
                // Thread exists: undo it (restore tree structure)
                predecessor.right = null;

                // Visit current: Check for BST violations now that left side is done
                detectViolation(prev, current);

                // Update prev pointer
                prev = current;
                // Move to the right subtree
                current = current.right;
            }
        }
    }

    // After traversal, swap the two nodes’ values
    // We check which scenario occurred (adjacent vs non-adjacent swaps)
    if (first !== null && last !== null) {
        // Non‐adjacent swap case: The nodes were far apart (two violations found)
        [first.val, last.val] = [last.val, first.val];
    } else if (first !== null && middle !== null) {
        // Adjacent swap case: The nodes were next to each other (only one violation found)
        // 'middle' holds the value that was smaller than 'first'
        [first.val, middle.val] = [middle.val, first.val];
    }

    /**
     * Helper to detect a violation in the inorder sequence:
     * whenever prev.val > curr.val, it’s an inverted pair.
     *
     * @param {TreeNode|null} prev
     * @param {TreeNode} curr
     */
    function detectViolation(prev, curr) {
        // If previous value is greater than current, the sort order is broken
        if (prev !== null && prev.val > curr.val) {
            if (first === null) {
                // First time we see an inversion: mark both nodes
                // 'prev' is the larger node that should be later (candidate 1)
                first = prev;
                // 'curr' might be the smaller node (candidate 2 - adjacent case)
                middle = curr;
            } else {
                // Second inversion: This confirms non-adjacent nodes.
                // 'curr' is the smaller node that should be earlier (candidate 2)
                last = curr;
            }
        }
    }
}

/**
 * (Optional) Helper to do a quick inorder check of the tree’s values.
 * Returns an array of node.val in inorder.
 */
function inorderList(root, arr = []) {
    if (!root) return arr;
    inorderList(root.left, arr);
    arr.push(root.val);
    inorderList(root.right, arr);
    return arr;
}

//                   3
//                  / \
//                 1   4
//                    /
//                   2

// Then swap 2 and 3 to fix the tree
//                   2
//                  / \
//                 1   4
//                    /
//                   3

// The correct inorder should be [1,2,3,4], but currently it is [1,3,2,4]

const root = new TreeNode(3,
    new TreeNode(1),
    new TreeNode(4, new TreeNode(2), null)
);

recoverTree(root);

console.log(inorderList(root));  // [ 1, 2, 3, 4 ]

// Time Complexity : O(N)
// Time Complexity Explanation : recoverTree walks all N nodes via Morris inorder traversal, traversing each edge at most 3 times across predecessor search, thread creation, and thread removal before an O(1) value swap.
// Space Complexity : O(1)
// Space Complexity Explanation : recoverTree uses O(1) auxiliary space via six pointers (first, middle, last, prev, current, predecessor) and temporary right-pointer threads (optional verification helper inorderList uses O(H) stack and O(N) array space).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def recover_tree(root):
    first = second = prev = None
    current = root

    def visit(node):
        nonlocal first, second, prev
        if prev and prev.val > node.val:  # the order goes down here
            first = first or prev
            second = node
        prev = node

    while current:  # Morris traversal: no stack
        if current.left is None:
            visit(current)
            current = current.right
            continue
        pred = current.left
        while pred.right and pred.right is not current:
            pred = pred.right
        if pred.right is None:
            pred.right = current
            current = current.left
        else:
            pred.right = None
            visit(current)
            current = current.right
    if first:
        first.val, second.val = second.val, first.val

def in_order(node):
    return in_order(node.left) + [node.val] + in_order(node.right) if node else []

root = TreeNode(3, TreeNode(1), TreeNode(4, TreeNode(2)))
print(in_order(root))  # [1, 3, 2, 4]
recover_tree(root)
print(in_order(root))  # [1, 2, 3, 4]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t43-q06`

<a id="11-binary-search-trees-op5"></a>

#### Q5. Delete From an AVL Tree

Remove a value from an AVL tree so that the two sides of every node still differ by at most 1 in height.

**How it works**

1. Delete as in every binary search tree: a node with at most one child is replaced by that child. A node with two children takes the next larger value, which is then deleted on the right.
2. On the way back to the root, correct the height of each node and rotate if needed. This is the same `rebalance` as after an insertion.
3. **The difference**: after an insertion, one repair is enough. After a deletion, a subtree can get lower, so the nodes above may need a repair too.
4. If the higher child is itself balanced (balance 0), one single rotation is right. This case never happens after an insertion.

<a id="11-binary-search-trees-op5-delete-as-usual-then-rebalance-on-the-way-up"></a>

##### 1. Delete as Usual, Then Rebalance on the Way Up **T(log N) per delete, S(log N)**

```javascript
class Node {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.height = 1;
    }
}

const height = (node) => (node ? node.height : 0);
const balance = (node) => height(node.left) - height(node.right);
const update = (node) => {
    node.height = 1 + Math.max(height(node.left), height(node.right));
};

function rotateRight(node) {
    const top = node.left;
    node.left = top.right; // these values lie between top and node
    top.right = node;
    update(node); // the lower node first
    update(top);
    return top;
}

function rotateLeft(node) {
    const top = node.right;
    node.right = top.left;
    top.left = node;
    update(node);
    update(top);
    return top;
}

// corrects the height and rotates if one side is too high
function rebalance(node) {
    update(node);
    if (balance(node) > 1) {
        if (balance(node.left) < 0) node.left = rotateLeft(node.left); // left-right
        return rotateRight(node);
    }
    if (balance(node) < -1) {
        if (balance(node.right) > 0) node.right = rotateRight(node.right); // right-left
        return rotateLeft(node);
    }
    return node;
}

function insert(node, value) {
    if (!node) return new Node(value);
    if (value < node.value) node.left = insert(node.left, value);
    else if (value > node.value) node.right = insert(node.right, value);
    else return node; // no duplicates
    return rebalance(node);
}

function remove(node, value) {
    if (!node) return null;
    if (value < node.value) node.left = remove(node.left, value);
    else if (value > node.value) node.right = remove(node.right, value);
    else if (!node.left || !node.right) return node.left ?? node.right; // at most one child
    else {
        let next = node.right; // the next larger value
        while (next.left) next = next.left;
        node.value = next.value;
        node.right = remove(node.right, next.value);
    }
    return rebalance(node);
}

const inorder = (node) => (node ? [...inorder(node.left), node.value, ...inorder(node.right)] : []);

let root = null;
for (const value of [50, 30, 70, 20, 40, 60, 80, 10]) root = insert(root, value);
root = remove(root, 60); // a leaf
root = remove(root, 80); // now the left side is too high
console.log(root.value, root.height, inorder(root).join(" "));  // 30 3 10 20 30 40 50 70
root = remove(root, 30); // the root has two children
console.log(root.value, root.height, inorder(root).join(" "));  // 40 3 10 20 40 50 70
```

```python
class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None
        self.height = 1

def height(node):
    return node.height if node else 0

def balance(node):
    return height(node.left) - height(node.right)

def update(node):
    node.height = 1 + max(height(node.left), height(node.right))

def rotate_right(node):
    top = node.left
    node.left = top.right  # these values lie between top and node
    top.right = node
    update(node)  # the lower node first
    update(top)
    return top

def rotate_left(node):
    top = node.right
    node.right = top.left
    top.left = node
    update(node)
    update(top)
    return top

# corrects the height and rotates if one side is too high
def rebalance(node):
    update(node)
    if balance(node) > 1:
        if balance(node.left) < 0:
            node.left = rotate_left(node.left)  # left-right
        return rotate_right(node)
    if balance(node) < -1:
        if balance(node.right) > 0:
            node.right = rotate_right(node.right)  # right-left
        return rotate_left(node)
    return node

def insert(node, value):
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = insert(node.left, value)
    elif value > node.value:
        node.right = insert(node.right, value)
    else:
        return node  # no duplicates
    return rebalance(node)

def remove(node, value):
    if node is None:
        return None
    if value < node.value:
        node.left = remove(node.left, value)
    elif value > node.value:
        node.right = remove(node.right, value)
    elif node.left is None or node.right is None:
        return node.left or node.right  # at most one child
    else:
        following = node.right  # the next larger value
        while following.left:
            following = following.left
        node.value = following.value
        node.right = remove(node.right, following.value)
    return rebalance(node)

def inorder(node):
    return inorder(node.left) + [node.value] + inorder(node.right) if node else []

root = None
for value in [50, 30, 70, 20, 40, 60, 80, 10]:
    root = insert(root, value)
root = remove(root, 60)  # a leaf
root = remove(root, 80)  # now the left side is too high
print(root.value, root.height, *inorder(root))  # 30 3 10 20 30 40 50 70
root = remove(root, 30)  # the root has two children
print(root.value, root.height, *inorder(root))  # 40 3 10 20 40 50 70
```

> **Interactive animation:** `code n37-run`

<a id="11-binary-search-trees-op6"></a>

#### Q6. Delete From a Red-Black Tree

Remove a value from a red-black tree so that all colour rules stay true.

**How it works**

1. **Two children**: copy the next larger value into the node, then delete that one instead. It has at most one child.
2. **One child**: the child is always red and has no children. Copy its value and drop it. No rule is broken.
3. **A red leaf**: just remove it. **A black leaf** is the hard case, because its path loses a black node.
4. **Case 1, the sibling is red**: rotate, so that the sibling becomes black. Then go on with one of the other cases.
5. **Case 2, the sibling has no red child**: make the sibling red. Now both sides miss one black node. A red parent turns black and repairs it, otherwise the problem moves up.
6. **Case 3, only the inner child of the sibling is red**: rotate it to the outside.
7. **Case 4, the outer child is red**: rotate the parent and hand over the colours. Done.

<a id="11-binary-search-trees-op6-four-cases-around-the-sibling"></a>

##### 1. Four Cases Around the Sibling **T(log N) per delete, S(N)**

```javascript
class Node {
    constructor(value, parent) {
        this.value = value;
        this.parent = parent;
        this.child = [null, null]; // 0 = left, 1 = right
        this.red = true;
    }
}

class RedBlackTree {
    constructor() {
        this.root = null;
    }
    has(value) {
        let node = this.root;
        while (node && node.value !== value) node = node.child[value < node.value ? 0 : 1];
        return node !== null;
    }
    insert(value) {
        let parent = null, node = this.root, side = 0;
        while (node) {
            if (value === node.value) return false; // no duplicates
            parent = node;
            side = value < node.value ? 0 : 1;
            node = node.child[side];
        }
        const added = new Node(value, parent);
        if (parent) parent.child[side] = added;
        else this.root = added;
        this.repair(added);
        return true;
    }
    repair(node) {
        while (node.parent?.red) {
            let parent = node.parent;
            const grand = parent.parent; // exists, because a red node is never the root
            const side = parent === grand.child[0] ? 0 : 1;
            const uncle = grand.child[1 - side];
            if (uncle?.red) {
                parent.red = uncle.red = false;
                grand.red = true;
                node = grand; // the problem may have moved up
                continue;
            }
            if (node === parent.child[1 - side]) { // a bend: make it straight
                this.rotate(parent, side);
                parent = node;
            }
            parent.red = false;
            grand.red = true;
            this.rotate(grand, 1 - side);
            break;
        }
        this.root.red = false;
    }
    delete(value) {
        let node = this.root;
        while (node && node.value !== value) node = node.child[value < node.value ? 0 : 1];
        if (!node) return false;
        if (node.child[0] && node.child[1]) { // two children: take the next larger value
            let next = node.child[1];
            while (next.child[0]) next = next.child[0];
            node.value = next.value;
            node = next; // this node has at most one child
        }
        const child = node.child[0] ?? node.child[1];
        if (child) { // it is always red and has no children
            node.value = child.value;
            node.child = [null, null];
            return true;
        }
        if (!node.red) this.replaceBlack(node); // its paths would lose a black node
        if (!node.parent) this.root = null;
        else node.parent.child[node === node.parent.child[0] ? 0 : 1] = null;
        return true;
    }
    // the paths through node need one more black node
    replaceBlack(node) {
        while (node !== this.root) {
            const parent = node.parent;
            const side = node === parent.child[0] ? 0 : 1;
            let sibling = parent.child[1 - side];
            if (sibling.red) { // case 1: get a black sibling
                sibling.red = false;
                parent.red = true;
                this.rotate(parent, side);
                sibling = parent.child[1 - side];
            }
            const near = sibling.child[side], far = sibling.child[1 - side];
            if (!near?.red && !far?.red) { // case 2: the sibling gives up its black
                sibling.red = true;
                if (parent.red) {
                    parent.red = false;
                    return;
                }
                node = parent; // the problem moves up
                continue;
            }
            if (!far?.red) { // case 3: move the red child to the outside
                near.red = false;
                sibling.red = true;
                this.rotate(sibling, 1 - side);
                sibling = near;
            }
            sibling.red = parent.red; // case 4: one rotation solves it
            parent.red = false;
            sibling.child[1 - side].red = false;
            this.rotate(parent, side);
            return;
        }
    }
    // node moves down to the given side, its other child takes its place
    rotate(node, side) {
        const top = node.child[1 - side];
        node.child[1 - side] = top.child[side];
        if (top.child[side]) top.child[side].parent = node;
        top.parent = node.parent;
        if (!node.parent) this.root = top;
        else node.parent.child[node === node.parent.child[0] ? 0 : 1] = top;
        top.child[side] = node;
        node.parent = top;
    }
    // black nodes on every path, or -1 if a rule is broken
    blackHeight(node = this.root) {
        if (!node) return 0;
        const left = this.blackHeight(node.child[0]), right = this.blackHeight(node.child[1]);
        const redPair = node.red && (node.child[0]?.red || node.child[1]?.red);
        return left < 0 || left !== right || redPair ? -1 : left + (node.red ? 0 : 1);
    }
    values(node = this.root) {
        return node ? [...this.values(node.child[0]), node.value, ...this.values(node.child[1])] : [];
    }
}

const tree = new RedBlackTree();
[40, 20, 60, 10, 30, 50, 70, 80].forEach((value) => tree.insert(value));
console.log(tree.delete(10), tree.delete(99), tree.blackHeight());  // true false 2
console.log(tree.delete(40), tree.root.value);  // true 50
[20, 30, 50].forEach((value) => tree.delete(value));
console.log(tree.values().join(" "), tree.blackHeight());  // 60 70 80 2
```

```python
class Node:
    def __init__(self, value, parent):
        self.value = value
        self.parent = parent
        self.child = [None, None]  # 0 = left, 1 = right
        self.red = True

def is_red(node):
    return node is not None and node.red

class RedBlackTree:
    def __init__(self):
        self.root = None

    def has(self, value):
        node = self.root
        while node and node.value != value:
            node = node.child[0 if value < node.value else 1]
        return node is not None

    def insert(self, value):
        parent, node, side = None, self.root, 0
        while node:
            if value == node.value:
                return False  # no duplicates
            parent = node
            side = 0 if value < node.value else 1
            node = node.child[side]
        added = Node(value, parent)
        if parent:
            parent.child[side] = added
        else:
            self.root = added
        self.repair(added)
        return True

    def repair(self, node):
        while is_red(node.parent):
            parent = node.parent
            grand = parent.parent  # exists, because a red node is never the root
            side = 0 if parent is grand.child[0] else 1
            uncle = grand.child[1 - side]
            if is_red(uncle):
                parent.red = uncle.red = False
                grand.red = True
                node = grand  # the problem may have moved up
                continue
            if node is parent.child[1 - side]:  # a bend: make it straight
                self.rotate(parent, side)
                parent = node
            parent.red = False
            grand.red = True
            self.rotate(grand, 1 - side)
            break
        self.root.red = False

    def delete(self, value):
        node = self.root
        while node and node.value != value:
            node = node.child[0 if value < node.value else 1]
        if node is None:
            return False
        if node.child[0] and node.child[1]:  # two children: take the next larger value
            following = node.child[1]
            while following.child[0]:
                following = following.child[0]
            node.value = following.value
            node = following  # this node has at most one child
        child = node.child[0] or node.child[1]
        if child:  # it is always red and has no children
            node.value = child.value
            node.child = [None, None]
            return True
        if not node.red:
            self.replace_black(node)  # its paths would lose a black node
        if node.parent is None:
            self.root = None
        else:
            node.parent.child[0 if node is node.parent.child[0] else 1] = None
        return True

    # the paths through node need one more black node
    def replace_black(self, node):
        while node is not self.root:
            parent = node.parent
            side = 0 if node is parent.child[0] else 1
            sibling = parent.child[1 - side]
            if sibling.red:  # case 1: get a black sibling
                sibling.red = False
                parent.red = True
                self.rotate(parent, side)
                sibling = parent.child[1 - side]
            near, far = sibling.child[side], sibling.child[1 - side]
            if not is_red(near) and not is_red(far):  # case 2: the sibling gives up its black
                sibling.red = True
                if parent.red:
                    parent.red = False
                    return
                node = parent  # the problem moves up
                continue
            if not is_red(far):  # case 3: move the red child to the outside
                near.red = False
                sibling.red = True
                self.rotate(sibling, 1 - side)
                sibling = near
            sibling.red = parent.red  # case 4: one rotation solves it
            parent.red = False
            sibling.child[1 - side].red = False
            self.rotate(parent, side)
            return

    # node moves down to the given side, its other child takes its place
    def rotate(self, node, side):
        top = node.child[1 - side]
        node.child[1 - side] = top.child[side]
        if top.child[side]:
            top.child[side].parent = node
        top.parent = node.parent
        if node.parent is None:
            self.root = top
        else:
            node.parent.child[0 if node is node.parent.child[0] else 1] = top
        top.child[side] = node
        node.parent = top

    # black nodes on every path, or -1 if a rule is broken
    def black_height(self):
        def walk(node):
            if node is None:
                return 0
            left, right = walk(node.child[0]), walk(node.child[1])
            red_pair = node.red and (is_red(node.child[0]) or is_red(node.child[1]))
            if left < 0 or left != right or red_pair:
                return -1
            return left + (0 if node.red else 1)
        return walk(self.root)

    def values(self):
        def walk(node):
            return walk(node.child[0]) + [node.value] + walk(node.child[1]) if node else []
        return walk(self.root)

tree = RedBlackTree()
for value in [40, 20, 60, 10, 30, 50, 70, 80]:
    tree.insert(value)
print(tree.delete(10), tree.delete(99), tree.black_height())  # True False 2
print(tree.delete(40), tree.root.value)  # True 50
for value in [20, 30, 50]:
    tree.delete(value)
print(*tree.values(), tree.black_height())  # 60 70 80 2
```

> **Interactive animation:** `code n35-run`

---

<a id="12-b-trees"></a>

## 12. B-Trees

### Theory

- **Search** `O(log N)` <!-- great -->
- **Insert or delete** `O(log N)` <!-- great -->
- **Blocks read from disk** `very few` <!-- great -->
- **Code** `long` <!-- bad -->

A **B-tree** is a balanced search tree whose nodes hold **many** keys. It is made for data on a disk. Reading from a disk is slow, and it always delivers a whole block. So one node fills one block, and the tree stays very flat.

1. **The keys in a node are sorted.** A node with `k` keys has `k + 1` children, one for each gap between the keys and one at each end.
2. **Nodes are never too empty.** With minimum degree `t`, every node except the root holds `t - 1` to `2t - 1` keys.
3. **All leaves are on the same level.** The tree grows at the root, not at the leaves.
4. **Example**: with 1000 children per node, three levels already lead to a billion places.

```text
                 [ 20 | 60 ]
              /       |       \
      [ 5 | 12 ]  [ 30 | 45 ]  [ 70 | 90 ]
       below 20    20 to 60     above 60
```

<a id="12-b-trees-b-tree-or-b-tree"></a>

#### B-tree or B+ tree?

1. **B-tree**: a value can be stored in every node.
2. **B+ tree**: all values are in the leaves, and the leaves are linked like a list. The inner nodes only show the way.
3. So a B+ tree reads a **range** by walking along the leaves. Most database indexes work this way.

<a id="12-b-trees-deleting-a-key"></a>

#### Deleting a key

1. **In a leaf with enough keys**: just remove it.
2. **In an inner node**: replace it with the next smaller key, which is in a leaf, and delete that one there.
3. **A node becomes too empty**: borrow a key from a neighbour through the parent. If the neighbour has none to spare, merge the two nodes.

> **Tip**
>
> In a small tree in memory, a red-black tree is the usual choice. A B-tree wins when reading a node is much slower than searching inside it.

### Implementation

<a id="12-b-trees-q1"></a>

#### Q1. B-Tree: Search and Insert

Build a B-tree with minimum degree `t`: a node holds up to `2t - 1` sorted keys, and every node except the root holds at least `t - 1`.

**How it works**

1. **Search**: in each node, find the first key that is not smaller. Either it is the wanted key, or it shows which child to visit.
2. **Insert** always happens in a leaf. Walk down and split every full node **before** you enter it. So the parent always has room for one more key.
3. **Split**: the middle key moves up into the parent. The keys on its right move to a new node.
4. If the root is full, create a new root above it first. This is the only way in which the tree gets higher, so all leaves stay on the same level.

<a id="12-b-trees-q1-split-full-nodes-on-the-way-down"></a>

##### 1. Split Full Nodes on the Way Down **T(log N) per operation, S(N)**

```javascript
class BTreeNode {
    constructor() {
        this.keys = [];
        this.children = []; // empty in a leaf
    }
}

class BTree {
    constructor(t) {
        this.t = t; // minimum degree, at least 2
        this.root = new BTreeNode();
    }
    // index of the first key that is not smaller
    place(node, key) {
        let i = 0;
        while (i < node.keys.length && node.keys[i] < key) i++;
        return i;
    }
    has(key) {
        let node = this.root;
        while (true) {
            const i = this.place(node, key);
            if (node.keys[i] === key) return true;
            if (node.children.length === 0) return false;
            node = node.children[i];
        }
    }
    isFull(node) {
        return node.keys.length === 2 * this.t - 1;
    }
    splitChild(parent, i) {
        const left = parent.children[i], right = new BTreeNode();
        right.keys = left.keys.splice(this.t); // the last t - 1 keys
        right.children = left.children.splice(this.t);
        parent.keys.splice(i, 0, left.keys.pop()); // the middle key moves up
        parent.children.splice(i + 1, 0, right);
    }
    insert(key) {
        if (this.has(key)) return false;
        if (this.isFull(this.root)) {
            const newRoot = new BTreeNode();
            newRoot.children.push(this.root);
            this.root = newRoot;
            this.splitChild(newRoot, 0);
        }
        let node = this.root;
        while (node.children.length > 0) {
            let i = this.place(node, key);
            if (this.isFull(node.children[i])) {
                this.splitChild(node, i);
                if (key > node.keys[i]) i++; // which half?
            }
            node = node.children[i];
        }
        node.keys.splice(this.place(node, key), 0, key);
        return true;
    }
    // one text per level, nodes in brackets
    levels() {
        const lines = [];
        let level = [this.root];
        while (level.length > 0) {
            lines.push(level.map((node) => "[" + node.keys.join(" ") + "]").join(" "));
            level = level.flatMap((node) => node.children);
        }
        return lines;
    }
}

const tree = new BTree(2); // 1 to 3 keys per node
[10, 20, 30, 40, 50, 60, 70, 80].forEach((key) => tree.insert(key));
console.log(tree.levels().join("  /  "));  // [20 40 60]  /  [10] [30] [50] [70 80]
tree.insert(25);
tree.insert(90);
tree.insert(100);
console.log(tree.levels().join("  /  "));  // [40]  /  [20] [60 80]  /  [10] [25 30] [50] [70] [90 100]
console.log(tree.has(70), tree.has(75), tree.insert(70));  // true false false
```

```python
class BTreeNode:
    def __init__(self):
        self.keys = []
        self.children = []  # empty in a leaf

class BTree:
    def __init__(self, t):
        self.t = t  # minimum degree, at least 2
        self.root = BTreeNode()

    # index of the first key that is not smaller
    def place(self, node, key):
        i = 0
        while i < len(node.keys) and node.keys[i] < key:
            i += 1
        return i

    def has(self, key):
        node = self.root
        while True:
            i = self.place(node, key)
            if i < len(node.keys) and node.keys[i] == key:
                return True
            if not node.children:
                return False
            node = node.children[i]

    def is_full(self, node):
        return len(node.keys) == 2 * self.t - 1

    def split_child(self, parent, i):
        t = self.t
        left, right = parent.children[i], BTreeNode()
        middle = left.keys[t - 1]
        left.keys, right.keys = left.keys[:t - 1], left.keys[t:]
        left.children, right.children = left.children[:t], left.children[t:]
        parent.keys.insert(i, middle)  # the middle key moves up
        parent.children.insert(i + 1, right)

    def insert(self, key):
        if self.has(key):
            return False
        if self.is_full(self.root):
            new_root = BTreeNode()
            new_root.children.append(self.root)
            self.root = new_root
            self.split_child(new_root, 0)
        node = self.root
        while node.children:
            i = self.place(node, key)
            if self.is_full(node.children[i]):
                self.split_child(node, i)
                if key > node.keys[i]:  # which half?
                    i += 1
            node = node.children[i]
        node.keys.insert(self.place(node, key), key)
        return True

    # one text per level, nodes in brackets
    def levels(self):
        lines = []
        level = [self.root]
        while level:
            lines.append(" ".join("[" + " ".join(map(str, node.keys)) + "]" for node in level))
            level = [child for node in level for child in node.children]
        return lines

tree = BTree(2)  # 1 to 3 keys per node
for key in [10, 20, 30, 40, 50, 60, 70, 80]:
    tree.insert(key)
print("  /  ".join(tree.levels()))  # [20 40 60]  /  [10] [30] [50] [70 80]
tree.insert(25)
tree.insert(90)
tree.insert(100)
print("  /  ".join(tree.levels()))  # [40]  /  [20] [60 80]  /  [10] [25 30] [50] [70] [90 100]
print(tree.has(70), tree.has(75), tree.insert(70))  # True False False
```

> **Interactive animation:** `code n28-run`

### Operations and Transformations

<a id="12-b-trees-op1"></a>

#### Q1. Delete From a B-Tree

Remove a key from a B-tree so that no node becomes too empty and all leaves stay on one level.

**How it works**

1. Walk down from the root. Before you enter a child, make sure that it has at least `t` keys. Then it can lose one without a problem.
2. **Borrow**: if a direct neighbour has a key to spare, it goes up into the parent, and the key of the parent comes down into the child.
3. **Merge**: if no neighbour has one to spare, join the child, the key between them and the neighbour into one node.
4. **The key is in a leaf**: remove it.
5. **The key is in an inner node**: replace it with the largest key on its left or the smallest key on its right, and delete that one in the leaf. If both sides have only `t - 1` keys, merge them first.
6. When the root has no keys left, its only child becomes the root. This is the only way in which the tree gets lower.

<a id="12-b-trees-op1-give-every-child-enough-keys-before-you-enter-it"></a>

##### 1. Give Every Child Enough Keys Before You Enter It **T(log N) per delete, S(N)**

```javascript
class BTreeNode {
    constructor() {
        this.keys = [];
        this.children = []; // empty in a leaf
    }
}

class BTree {
    constructor(t) {
        this.t = t; // minimum degree, at least 2
        this.root = new BTreeNode();
    }
    // index of the first key that is not smaller
    place(node, key) {
        let i = 0;
        while (i < node.keys.length && node.keys[i] < key) i++;
        return i;
    }
    has(key) {
        let node = this.root;
        while (true) {
            const i = this.place(node, key);
            if (node.keys[i] === key) return true;
            if (node.children.length === 0) return false;
            node = node.children[i];
        }
    }
    isFull(node) {
        return node.keys.length === 2 * this.t - 1;
    }
    splitChild(parent, i) {
        const left = parent.children[i], right = new BTreeNode();
        right.keys = left.keys.splice(this.t); // the last t - 1 keys
        right.children = left.children.splice(this.t);
        parent.keys.splice(i, 0, left.keys.pop()); // the middle key moves up
        parent.children.splice(i + 1, 0, right);
    }
    insert(key) {
        if (this.has(key)) return false;
        if (this.isFull(this.root)) {
            const newRoot = new BTreeNode();
            newRoot.children.push(this.root);
            this.root = newRoot;
            this.splitChild(newRoot, 0);
        }
        let node = this.root;
        while (node.children.length > 0) {
            let i = this.place(node, key);
            if (this.isFull(node.children[i])) {
                this.splitChild(node, i);
                if (key > node.keys[i]) i++; // which half?
            }
            node = node.children[i];
        }
        node.keys.splice(this.place(node, key), 0, key);
        return true;
    }
    delete(key) {
        if (!this.has(key)) return false;
        this.deleteFrom(this.root, key);
        if (this.root.keys.length === 0 && this.root.children.length > 0) this.root = this.root.children[0]; // one level less
        return true;
    }
    // node has at least t keys, or it is the root
    deleteFrom(node, key) {
        const i = this.place(node, key);
        if (node.children.length === 0) {
            node.keys.splice(i, 1);
        } else if (node.keys[i] === key) {
            const left = node.children[i], right = node.children[i + 1];
            if (left.keys.length >= this.t) {
                node.keys[i] = this.largest(left);
                this.deleteFrom(left, node.keys[i]);
            } else if (right.keys.length >= this.t) {
                node.keys[i] = this.smallest(right);
                this.deleteFrom(right, node.keys[i]);
            } else {
                this.merge(node, i); // key moves down into left
                this.deleteFrom(left, key);
            }
        } else {
            this.deleteFrom(this.fill(node, i), key);
        }
    }
    largest(node) {
        while (node.children.length > 0) node = node.children.at(-1);
        return node.keys.at(-1);
    }
    smallest(node) {
        while (node.children.length > 0) node = node.children[0];
        return node.keys[0];
    }
    // gives child i at least t keys and returns the child to enter
    fill(node, i) {
        const child = node.children[i], left = node.children[i - 1], right = node.children[i + 1];
        if (child.keys.length >= this.t) return child;
        if (left && left.keys.length >= this.t) { // borrow from the left through the parent
            child.keys.unshift(node.keys[i - 1]);
            node.keys[i - 1] = left.keys.pop();
            if (left.children.length > 0) child.children.unshift(left.children.pop());
            return child;
        }
        if (right && right.keys.length >= this.t) { // borrow from the right
            child.keys.push(node.keys[i]);
            node.keys[i] = right.keys.shift();
            if (right.children.length > 0) child.children.push(right.children.shift());
            return child;
        }
        this.merge(node, right ? i : i - 1);
        return right ? child : left;
    }
    // joins child i, key i and child i + 1
    merge(node, i) {
        const left = node.children[i], right = node.children[i + 1];
        left.keys.push(node.keys[i], ...right.keys);
        left.children.push(...right.children);
        node.keys.splice(i, 1);
        node.children.splice(i + 1, 1);
    }
    // one text per level, nodes in brackets
    levels() {
        const lines = [];
        let level = [this.root];
        while (level.length > 0) {
            lines.push(level.map((node) => "[" + node.keys.join(" ") + "]").join(" "));
            level = level.flatMap((node) => node.children);
        }
        return lines;
    }
}

const tree = new BTree(2); // 1 to 3 keys per node
[10, 20, 30, 40, 50, 60, 70, 80].forEach((key) => tree.insert(key));
console.log(tree.levels().join("  /  "));  // [20 40 60]  /  [10] [30] [50] [70 80]
tree.delete(50); // the leaf borrows through the parent
console.log(tree.levels().join("  /  "));  // [20 40 70]  /  [10] [30] [60] [80]
tree.delete(20); // merge
console.log(tree.levels().join("  /  "));  // [40 70]  /  [10 30] [60] [80]
console.log(tree.delete(20), tree.has(30));  // false true
```

```python
class BTreeNode:
    def __init__(self):
        self.keys = []
        self.children = []  # empty in a leaf

class BTree:
    def __init__(self, t):
        self.t = t  # minimum degree, at least 2
        self.root = BTreeNode()

    # index of the first key that is not smaller
    def place(self, node, key):
        i = 0
        while i < len(node.keys) and node.keys[i] < key:
            i += 1
        return i

    def has(self, key):
        node = self.root
        while True:
            i = self.place(node, key)
            if i < len(node.keys) and node.keys[i] == key:
                return True
            if not node.children:
                return False
            node = node.children[i]

    def is_full(self, node):
        return len(node.keys) == 2 * self.t - 1

    def split_child(self, parent, i):
        t = self.t
        left, right = parent.children[i], BTreeNode()
        middle = left.keys[t - 1]
        left.keys, right.keys = left.keys[:t - 1], left.keys[t:]
        left.children, right.children = left.children[:t], left.children[t:]
        parent.keys.insert(i, middle)  # the middle key moves up
        parent.children.insert(i + 1, right)

    def insert(self, key):
        if self.has(key):
            return False
        if self.is_full(self.root):
            new_root = BTreeNode()
            new_root.children.append(self.root)
            self.root = new_root
            self.split_child(new_root, 0)
        node = self.root
        while node.children:
            i = self.place(node, key)
            if self.is_full(node.children[i]):
                self.split_child(node, i)
                if key > node.keys[i]:  # which half?
                    i += 1
            node = node.children[i]
        node.keys.insert(self.place(node, key), key)
        return True

    def delete(self, key):
        if not self.has(key):
            return False
        self.delete_from(self.root, key)
        if not self.root.keys and self.root.children:
            self.root = self.root.children[0]  # one level less
        return True

    # node has at least t keys, or it is the root
    def delete_from(self, node, key):
        i = self.place(node, key)
        if not node.children:
            node.keys.pop(i)
        elif i < len(node.keys) and node.keys[i] == key:
            left, right = node.children[i], node.children[i + 1]
            if len(left.keys) >= self.t:
                node.keys[i] = self.largest(left)
                self.delete_from(left, node.keys[i])
            elif len(right.keys) >= self.t:
                node.keys[i] = self.smallest(right)
                self.delete_from(right, node.keys[i])
            else:
                self.merge(node, i)  # key moves down into left
                self.delete_from(left, key)
        else:
            self.delete_from(self.fill(node, i), key)

    def largest(self, node):
        while node.children:
            node = node.children[-1]
        return node.keys[-1]

    def smallest(self, node):
        while node.children:
            node = node.children[0]
        return node.keys[0]

    # gives child i at least t keys and returns the child to enter
    def fill(self, node, i):
        child = node.children[i]
        left = node.children[i - 1] if i > 0 else None
        right = node.children[i + 1] if i + 1 < len(node.children) else None
        if len(child.keys) >= self.t:
            return child
        if left and len(left.keys) >= self.t:  # borrow from the left through the parent
            child.keys.insert(0, node.keys[i - 1])
            node.keys[i - 1] = left.keys.pop()
            if left.children:
                child.children.insert(0, left.children.pop())
            return child
        if right and len(right.keys) >= self.t:  # borrow from the right
            child.keys.append(node.keys[i])
            node.keys[i] = right.keys.pop(0)
            if right.children:
                child.children.append(right.children.pop(0))
            return child
        self.merge(node, i if right else i - 1)
        return child if right else left

    # joins child i, key i and child i + 1
    def merge(self, node, i):
        left, right = node.children[i], node.children[i + 1]
        left.keys += [node.keys[i]] + right.keys
        left.children += right.children
        node.keys.pop(i)
        node.children.pop(i + 1)

    # one text per level, nodes in brackets
    def levels(self):
        lines = []
        level = [self.root]
        while level:
            lines.append(" ".join("[" + " ".join(map(str, node.keys)) + "]" for node in level))
            level = [child for node in level for child in node.children]
        return lines

tree = BTree(2)  # 1 to 3 keys per node
for key in [10, 20, 30, 40, 50, 60, 70, 80]:
    tree.insert(key)
print("  /  ".join(tree.levels()))  # [20 40 60]  /  [10] [30] [50] [70 80]
tree.delete(50)  # the leaf borrows through the parent
print("  /  ".join(tree.levels()))  # [20 40 70]  /  [10] [30] [60] [80]
tree.delete(20)  # merge
print("  /  ".join(tree.levels()))  # [40 70]  /  [10 30] [60] [80]
print(tree.delete(20), tree.has(30))  # False True
```

> **Interactive animation:** `code n36-run`

---

<a id="13-heaps-and-priority-queues"></a>

## 13. Heaps and Priority Queues

### Theory

- **Peek** `O(1)` <!-- great -->
- **Push, pop** `O(log N)` <!-- good -->
- **Build from a list** `O(N)` <!-- good -->
- **Search any value** `O(N)` <!-- bad -->

A **heap** keeps a changing collection of elements and always has the **most important one** ready at the top. It does not sort everything. It does just enough work to know who comes next, and that is why it is cheaper than keeping a sorted list.

1. A **min-heap** has the **smallest** element at the top.
2. A **max-heap** has the **largest** element at the top.
3. **The invariant** (min-heap): every element is smaller than or equal to its two children. For a max-heap: larger than or equal to them.
4. Why is the top then the smallest of all? From any element, walk up from parent to parent. The values can only get smaller or stay equal, and the walk ends at the top.
5. The invariant says **nothing about siblings**. Of two children, either one may be the smaller. So a heap is not a sorted structure: only the top has a known rank.

> **Diagram:** `hp-min-max` — Same Values, Two Priorities. For 3, 6, 4, 9, 8, 10: the min-heap has 3 at the root and every parent is at most its children; the max-heap has 10 at the root and every parent is at least its children.

<a id="13-heaps-and-priority-queues-a-tree-that-lives-in-an-array"></a>

#### A tree that lives in an array

1. A heap is a **binary tree** that is filled level by level, from left to right, without gaps. Such a tree is called **complete**.
2. Without gaps, no pointers are needed. Write the levels one after the other into an array, and the positions follow from arithmetic. For the element at index `i`:
   1. its parent is at `(i - 1) / 2`, rounded down;
   2. its children are at `2i + 1` and `2i + 2`.
3. A complete tree is as low as possible. With `N` elements it has about `log2 N` levels: 1,000 elements need 10 levels, a million need 20. Every path from top to bottom is that short.

> **Diagram:** `hp-array` — The Tree Is Only a Way to Read the Array. Array `[3, 6, 4, 9, 8, 10]`: index 1 holds 6, its parent is at index 0, its children are at index 3 and 4 (9 and 8).

<a id="13-heaps-and-priority-queues-how-push-and-pop-repair-the-heap"></a>

#### How push and pop repair the heap

Both operations first make the easy change, which breaks the invariant in **one** place, and then repair along **one** path.

1. **Push**: put the new element at the end of the array, the next free place in the tree. While it is smaller than its parent, swap the two. This is called **sift up**.
2. **Pop**: the top is the result. Move the **last** element of the array to the top, so that no gap appears. While it is larger than a child, swap it with the **smaller** child. This is called **sift down**.
3. Why the smaller child? It becomes the parent of the other one. If you moved the larger child up, the invariant would break again at once.
4. Each swap moves one level up or down, so both operations need at most about `log N` swaps.

> **Diagram:** `hp-push-pop` — One Broken Place, One Path to Repair. Push 4 into `[3, 6, 10, 9, 8]`: it climbs over 10 and stops below 3. Pop from `[3, 6, 4, 9, 8, 10]`: 10 moves to the root and sinks below 4.

```javascript
// A min-heap written by hand
class MinHeap {
    constructor(items) {
        this.items = [...items];
        // heapify: repair every parent, from the last one up to the root
        for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) this.siftDown(i);
    }

    push(x) {
        // the next free place in the tree
        this.items.push(x);
        this.siftUp(this.items.length - 1);
    }

    pop() {
        const top = this.items[0];
        const last = this.items.pop();
        if (this.items.length > 0) {
            // the last element fills the hole at the root
            this.items[0] = last;
            this.siftDown(0);
        }
        return top;
    }

    siftUp(i) {
        while (i > 0) {
            const parent = Math.floor((i - 1) / 2);
            // the order is right again
            if (this.items[parent] <= this.items[i]) break;
            [this.items[parent], this.items[i]] = [this.items[i], this.items[parent]];
            i = parent;
        }
    }

    siftDown(i) {
        while (2 * i + 1 < this.items.length) {
            let child = 2 * i + 1;
            // choose the smaller of the two children
            if (child + 1 < this.items.length && this.items[child + 1] < this.items[child]) child++;
            if (this.items[i] <= this.items[child]) break;
            [this.items[i], this.items[child]] = [this.items[child], this.items[i]];
            i = child;
        }
    }
}

const heap = new MinHeap([9, 3, 10, 6, 8]);
console.log(heap.items);  // [ 3, 6, 10, 9, 8 ]
heap.push(4);
console.log(heap.items);  // [ 3, 6, 4, 9, 8, 10 ]
console.log(heap.pop(), heap.items);  // 3 [ 4, 6, 10, 9, 8 ]
```

```python
# A min-heap written by hand
class MinHeap:
    def __init__(self, items):
        self.items = list(items)
        # heapify: repair every parent, from the last one up to the root
        for i in range(len(items) // 2 - 1, -1, -1):
            self.sift_down(i)

    def push(self, x):
        # the next free place in the tree
        self.items.append(x)
        self.sift_up(len(self.items) - 1)

    def pop(self):
        top = self.items[0]
        last = self.items.pop()
        if self.items:
            # the last element fills the hole at the root
            self.items[0] = last
            self.sift_down(0)
        return top

    def sift_up(self, i):
        while i > 0:
            parent = (i - 1) // 2
            # the order is right again
            if self.items[parent] <= self.items[i]:
                break
            self.items[parent], self.items[i] = self.items[i], self.items[parent]
            i = parent

    def sift_down(self, i):
        while 2 * i + 1 < len(self.items):
            child = 2 * i + 1
            # choose the smaller of the two children
            if child + 1 < len(self.items) and self.items[child + 1] < self.items[child]:
                child += 1
            if self.items[i] <= self.items[child]:
                break
            self.items[i], self.items[child] = self.items[child], self.items[i]
            i = child

heap = MinHeap([9, 3, 10, 6, 8])
print(heap.items)  # [3, 6, 10, 9, 8]
heap.push(4)
print(heap.items)  # [3, 6, 4, 9, 8, 10]
print(heap.pop(), heap.items)  # 3 [4, 6, 10, 9, 8]
```

> **Interactive animation:** `code 09-c1`

<a id="13-heaps-and-priority-queues-what-each-operation-costs"></a>

#### What each operation costs

1. **Push**, `O(log N)`: one climb from the bottom toward the top.
2. **Pop** (delete the top), `O(log N)`: one walk from the top toward the bottom.
3. **Peek**, `O(1)`: read the first cell of the array. Nothing is removed.
4. **Heapify**, `O(N)`: turn an unsorted list into a heap by sifting down every parent, from the last parent to the root.
5. **Search** or delete an arbitrary value, `O(N)`: the invariant does not tell you where to look.

Why is heapify `O(N)` and not `O(N log N)`? Because most elements are close to the bottom and have almost no way to sink. Half of the elements are leaves and do nothing. A quarter can sink one level, an eighth two levels, and so on. The total is about `N/4 × 1 + N/8 × 2 + N/16 × 3 + …`, which stays below `N`. Pushing the elements one by one is worse, because there it is the large bottom level that may have to climb all the way up.

> **Diagram:** `hp-heapify` — Most Elements Are Near the Bottom and Barely Move. With 15 elements: 8 leaves sink 0 levels, 4 sink at most 1, 2 at most 2, 1 at most 3. In total at most 11 swaps.

<a id="13-heaps-and-priority-queues-priority-queues-and-your-own-order"></a>

#### Priority queues and your own order

1. A **priority queue** is the promise: "add elements in any order, and always get the most important one next". A heap is the usual way to keep that promise. In daily speech the two words are often mixed.
2. "Most important" does not have to mean smallest or largest. You can rank by any rule: strings with more vowels first, tasks with the higher level first, points closer to a centre first.
3. The rule is given as a **comparator**: a function that takes two elements and says which one leaves first. Nothing else in the heap changes.
4. A good rule also decides what happens on a **tie**, for example "same level, then the one that waited longer".

What the languages offer:

1. **Python** has `heapq`: functions that treat a normal list as a **min-heap** (`heappush`, `heappop`, `heapify`, and `heap[0]` to peek).
   1. For a **max-heap** of numbers, store the negatives: the largest number becomes the smallest one. Multiply by `-1` again when you read it.
   2. For a ranking by several keys, store **tuples**. They are compared field by field, from left to right.
   3. For any other order, write a small class with the method `__lt__` ("less than"). `heapq` uses only this comparison.
2. **JavaScript** has no heap. In an interview, say that you would use a library class, and write the 30 lines above if you are asked to. The solutions below contain a compact `Heap` class that takes the comparator as its first argument.

```javascript
// helper: a binary heap, less(a, b) tells which one leaves first
class Heap {
    constructor(less, items = []) {
        this.less = less;
        this.items = items;
        for (let i = items.length >> 1; i >= 0; i--) this.down(i);
    }
    get size() { return this.items.length; }
    peek() { return this.items[0]; }
    push(x) {
        const a = this.items;
        let i = a.push(x) - 1;
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (!this.less(a[i], a[parent])) break;
            [a[i], a[parent]] = [a[parent], a[i]];
            i = parent;
        }
    }
    pop() {
        const a = this.items, top = a[0], last = a.pop();
        if (a.length > 0) {
            a[0] = last;
            this.down(0);
        }
        return top;
    }
    down(i) {
        const a = this.items;
        while (2 * i + 1 < a.length) {
            let c = 2 * i + 1;
            if (c + 1 < a.length && this.less(a[c + 1], a[c])) c++;
            if (!this.less(a[c], a[i])) break;
            [a[i], a[c]] = [a[c], a[i]];
            i = c;
        }
    }
}

// A priority queue for tasks: higher level first, then the one that came first
function runOrder(tasks) {
    const before = (a, b) => (a.level !== b.level ? a.level > b.level : a.arrival < b.arrival);
    const waiting = new Heap(before, [...tasks]);
    const order = [];
    while (waiting.size > 0) order.push(waiting.pop().name);
    return order;
}

const tasks = [
    { name: "backup", level: 1, arrival: 0 },
    { name: "keyboard", level: 9, arrival: 1 },
    { name: "music", level: 5, arrival: 2 },
    { name: "mouse", level: 9, arrival: 3 },
];
console.log(runOrder(tasks));  // [ 'keyboard', 'mouse', 'music', 'backup' ]
```

```python
# A priority queue for tasks: higher level first, then the one that came first
import heapq

class Task:
    def __init__(self, name, level, arrival):
        self.name, self.level, self.arrival = name, level, arrival

    def __lt__(self, other):
        # "less than" means: leaves the heap earlier
        if self.level != other.level:
            return self.level > other.level
        return self.arrival < other.arrival

def run_order(tasks):
    waiting = list(tasks)
    heapq.heapify(waiting)
    order = []
    while waiting:
        order.append(heapq.heappop(waiting).name)
    return order

tasks = [
    Task("backup", 1, 0),
    Task("keyboard", 9, 1),
    Task("music", 5, 2),
    Task("mouse", 9, 3),
]
print(run_order(tasks))  # ['keyboard', 'mouse', 'music', 'backup']
```

<a id="13-heaps-and-priority-queues-where-it-is-used-task-scheduling"></a>

#### Where it is used: task scheduling

1. An operating system has many processes that are ready to run, but only a few processor cores. Each process has a priority level.
2. The scheduler must always start the most important one: reacting to the keyboard is more urgent than a nightly backup.
3. The set changes all the time. New processes arrive, others finish, priorities are adjusted. A sorted list would have to move many entries at each change.
4. A heap fits exactly: look at the top in `O(1)`, take it out or add a new process in `O(log N)`. The code above is a very small version of this.

> **Analogy** 🏥
>
> **Picture it — the waiting room of an emergency clinic**
>
> Patients are not treated in the order in which they arrive, but by how urgent they are. The nurse does not keep a complete ranking of everybody in the room. She only makes sure that the most urgent patient is known at every moment. When a new patient arrives, she compares him with a few others, not with all of them.
>
> On paper, draw the heap as a tree, not as an array. For a push, write the value in the next free place of the last level and let it climb. For a pop, cross out the root, move the last value up, and let it sink toward the smaller child. If you draw two heaps, turn the max-heap upside down, so that the two tops face each other.

<a id="13-heaps-and-priority-queues-heap-data-structure"></a>

#### Heap Data Structure

- A Complete Binary Tree satisfying the Heap Property:
- **Min-Heap**: Key at any node `≤` keys of its children. Root holds minimum.
- **Max-Heap**: Key at any node `≥` keys of its children. Root holds maximum.

> **Diagram:** `dm28-heap-properties` — Binary Heap Properties — Complete Binary Tree + Min-Heap vs Max-Heap Order.

<a id="13-heaps-and-priority-queues-array-representation-index-formulas"></a>

#### Array Representation & Index Formulas

For 0-indexed array representation:

- Parent of node `i`: `⌊(i - 1) / 2⌋`
- Left child of node `i`: `2i + 1`
- Right child of node `i`: `2i + 2`

> **Diagram:** `dm31-minheap-tree` — Min-Heap Tree (After Heapify) — Root = 1.

<a id="13-heaps-and-priority-queues-heap-operations-complexities"></a>

#### Heap Operations & Complexities

1. **Insert (`up-heapify`)**: Append at the end of the array and bubble up along parent ancestors in `O(log N)` time and `O(1)` iterative auxiliary space.
2. **Extract Min/Max (`down-heapify`)**: Swap the root with the last element, pop the end, and sift down along smaller/larger children in `O(log N)` time and `O(1)` iterative auxiliary space.
3. **Peek**: Inspect the root element at index `0` in `O(1)` time and `O(1)` auxiliary space.
4. **Build Heap (Floyd's Bottom-Up `heapify`)**: Sift down from the last non-leaf node `⌊N / 2⌋ - 1` to `0` in `O(N)` time and `O(1)` in-place auxiliary space (faster than `N` repeated insertions in `O(N log N)` time).
5. **Storage Space**: Storing `N` elements in the backing array takes `O(N)` space; iterative heapify operations use `O(1)` auxiliary space (whereas recursive heapify uses `O(log N)` call-stack space).

<a id="13-heaps-and-priority-queues-heap-sort"></a>

#### Heap Sort

- In-place sorting algorithm using Max-Heap:

> **Diagram:** `th-heap-sort` — Heap Sort — Move the Largest to the End, Repair, Repeat.

1. Build Max-Heap from array in `O(N)` time via bottom-up sift-down.
2. Repeatedly swap root with last unsorted element and down-heapify in `O(log N)` time across `N - 1` extractions.
3. Time Complexity: `O(N log N)` (best, average, and worst cases); Auxiliary Space Complexity: `O(1)` with iterative sift-down (`O(log N)` call-stack space if sift-down is recursive). Unstable.

- **Strength — The best element is always ready.** Peek is `O(1)`, and an update costs only `O(log N)`.
- **Strength — Works on streams.** You never need all the data first.
- **Strength — Small memory for top-k.** `K` elements in the heap are enough, however long the input is.
- **Weakness — Only the top is known.** You cannot search, or read the second smallest, without removing elements.
- **Weakness — Not faster for full sorting.** Popping everything costs `O(N log N)`, the same as a normal sort. A heap wins only if it stays small or if you stop early.

> **Tip**
>
> If you need to remove an element that is not on top, mark it as deleted (for example in a set) and skip it when it reaches the top. This **lazy deletion** avoids searching inside the heap.

> **Warning**
>
> In Python, tuples with equal first fields are compared by the next field. If that field is an object without an order, such as a list node, you get a `TypeError`. Put a unique number between them: `(value, index, node)`.

<a id="13-heaps-and-priority-queues-further-reading"></a>

#### Further reading

1. [Why building a heap is O(N)](https://stackoverflow.com/questions/9755721/how-can-building-a-heap-be-on-time-complexity): the full argument for heapify.
2. [Binary heap](https://en.wikipedia.org/wiki/Binary_heap): all operations and how they work inside.

### Implementation

<a id="13-heaps-and-priority-queues-q1"></a>

#### Q1. Min-Heap Class

<a id="13-heaps-and-priority-queues-q1-array-backed-min-heap-class"></a>

##### 1. Array-Backed Min-Heap Class **T(log N), S(N)**

```javascript
// Input 1 : minHeap.peek()
// Output 1 : 1 (smallest element)
//
// Input 2 : minHeap.extractMin()
// Output 2 : 1

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ALGORITHM: MIN-HEAP
 * -------------------
 * A Min-Heap is a complete binary tree where the parent node is always
 * smaller than or equal to its children.
 * * Logic:
 * 1. Store elements in an array where for index 'i':
 * - Left Child: 2i + 1
 * - Right Child: 2i + 2
 * - Parent: floor((i-1) / 2)
 * 2. Maintain order during insertion by bubbling up.
 * 3. Maintain order during deletion by bubbling down.
 */

class MinHeap {
    constructor() {
        // Initialize an empty array to store heap elements
        this.heap = [];
    }

    // Get index of parent/children
    // Calculates parent index using the formula (i-1)/2
    getParentIndex(i) { return Math.floor((i - 1) / 2); }
    // Calculates left child index using 2i + 1
    getLeftChildIndex(i) { return 2 * i + 1; }
    // Calculates right child index using 2i + 2
    getRightChildIndex(i) { return 2 * i + 2; }

    // Swap helper
    // Uses ES6 destructuring to swap values at two indices in the array
    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }

    // Insert a new value
    insert(value) {
        // Add value to the end of the array (maintains complete tree property)
        this.heap.push(value);
        // Move the value up to its correct position to maintain heap property
        this.heapifyUp();
    }

    // Heapify up (fix after insertion)
    heapifyUp() {
        // Start at the last element added
        let index = this.heap.length - 1;
        // While we aren't at the root and the parent is larger than current element
        while (
            index > 0 &&
            this.heap[this.getParentIndex(index)] > this.heap[index]
        ) {
            // Swap the element with its parent
            this.swap(this.getParentIndex(index), index);
            // Move the index pointer to the parent's position
            index = this.getParentIndex(index);
        }
    }

    // Extract minimum (root)
    extractMin() {
        // If heap is empty, return null
        if (this.heap.length === 0) return null;
        // If only one element, just pop and return it
        if (this.heap.length === 1) return this.heap.pop();

        // Store the root value to return later
        const root = this.heap[0];
        // Remove the last element and place it at the root
        this.heap[0] = this.heap.pop(); // Move last to root
        // Sink the new root down to its correct position
        this.heapifyDown();
        return root;
    }

    // Heapify down (fix after removal)
    heapifyDown() {
        let index = 0;

        // Continue as long as the current node has at least a left child
        while (this.getLeftChildIndex(index) < this.heap.length) {
            // Assume the current node is the smallest
            let smallerChildIndex = index;

            // If left child exists and is smaller than current smaller, update smallerChildIndex
            if (
                this.getLeftChildIndex(index) < this.heap.length &&
                this.heap[this.getLeftChildIndex(index)] < this.heap[smallerChildIndex]
            ) {
                smallerChildIndex = this.getLeftChildIndex(index);
            }

            // If right child exists and is smaller than the current smaller, update smallerChildIndex
            if (
                this.getRightChildIndex(index) < this.heap.length &&
                this.heap[this.getRightChildIndex(index)] < this.heap[smallerChildIndex]
            ) {
                smallerChildIndex = this.getRightChildIndex(index);
            }

            // If the current node is already smaller than its smallest child, we are done
            if (this.heap[index] <= this.heap[smallerChildIndex]) {
                break;
            } else {
                // Otherwise, swap and continue descending the tree
                this.swap(index, smallerChildIndex);
            }

            // Move index pointer to the smaller child's position
            index = smallerChildIndex;
        }
    }

    // Peek min element
    // Returns the root of the heap (the minimum) without removing it
    peek() {
        return this.heap.length > 0 ? this.heap[0] : null;
    }

    // Size of heap
    // Returns the total number of elements currently in the heap
    size() {
        return this.heap.length;
    }
}

const minHeap = new MinHeap();
minHeap.insert(10);
minHeap.insert(5);
minHeap.insert(20);
minHeap.insert(1);
minHeap.insert(15);

//    10
//   /  \
//  15  20

/**
 * COMPLEXITY ANALYSIS:
 * * Time Complexity:
 * - insert(): O(log n) -> In worst case, we traverse from leaf to root (height of tree).
 * - extractMin(): O(log n) -> In worst case, we traverse from root to leaf.
 * - peek(): O(1) -> Accessing the first element of an array is constant time.
 * - heapifyUp / heapifyDown: O(log n) -> Proportional to the height of the tree.
 * * Space Complexity:
 * - O(n) -> We store 'n' elements in an array.
 */

// Test Case 1 : console.log(minHeap.peek()); // Expected: 1 (smallest element)
// Test Case 2 : console.log(minHeap.extractMin()); // Expected: 1

// Time Complexity : O(log N)
// Time Complexity Explanation : insert (heapifyUp) and extractMin (heapifyDown) traverse at most the O(log N) height of the complete binary tree, while peek and size run in O(1) time.
// Space Complexity : O(N)
// Space Complexity Explanation : Backing array this.heap stores N elements in O(N) space, while iterative heapifyUp and heapifyDown use O(1) auxiliary variables.
```

```python
# Input 1 : minHeap.peek()
# Output 1 : 1 (smallest element)
#
# Input 2 : minHeap.extractMin()
# Output 2 : 1

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

import heapq

class MinHeap:
    """Min-Heap implementation using Python's built-in heapq module."""
    def __init__(self, items=None):
        self.heap = list(items) if items else []
        heapq.heapify(self.heap)

    def insert(self, value):
        heapq.heappush(self.heap, value)

    def peek(self):
        return self.heap[0] if self.heap else None

    def extractMin(self):
        return heapq.heappop(self.heap) if self.heap else None

    def size(self):
        return len(self.heap)

    def isEmpty(self):
        return len(self.heap) == 0

minHeap = MinHeap()
minHeap.insert(3)
minHeap.insert(1)
minHeap.insert(4)

# Test Case 1 : print(minHeap.peek()); // Expected: 1 (smallest element)
# Test Case 2 : print(minHeap.extractMin()); // Expected: 1

# Time Complexity : O(log N)
# Time Complexity Explanation : insert (heappush) and extractMin (heappop) run in O(log N) time on an N-element heap, peek/size/isEmpty run in O(1), and __init__ runs heapq.heapify in O(N) when initialized from items.
# Space Complexity : O(N)
# Space Complexity Explanation : Stores N elements in self.heap list (O(N) data-structure space) while each heap operation uses O(1) auxiliary space.
```

> **Interactive animation:** `my-t47-q03`

<a id="13-heaps-and-priority-queues-q2"></a>

#### Q2. Max-Heap Class

<a id="13-heaps-and-priority-queues-q2-negated-min-heap-max-heap-class"></a>

##### 1. Negated Min-Heap / Max-Heap Class **T(log N), S(N)**

```javascript
// Input 1 : maxHeap.peek()
// Output 1 : 20 (largest element)
//
// Input 2 : maxHeap.extractMax()
// Output 2 : 20

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ALGORITHM EXPLANATION: MaxHeap
 * * A MaxHeap is a specialized binary tree-based data structure that satisfies the "Heap Property":
 * The value of each node must be less than or equal to the value of its parent.
 * Consequently, the largest element is always at the root (index 0).
 * * 1. STORAGE: The heap is implemented using a dynamic array (this.heap).
 * - For any element at index i:
 * - Left Child: 2i + 1
 * - Right Child: 2i + 2
 * - Parent: floor((i - 1) / 2)
 * * 2. INSERTION (heapifyUp):
 * - Add the new value to the end of the array.
 * - Compare the value with its parent. If the value is greater, swap them.
 * - Repeat until the root is reached or the MaxHeap property is restored.
 * * 3. EXTRACTION (extractMax):
 * - Remove the root (the maximum element).
 * - Replace the root with the last element in the array.
 * - Compare the new root with its children. Swap with the larger child if necessary.
 * - Repeat down the tree (heapifyDown) until the property is restored.
 */

class MaxHeap {
  constructor() {
    // Initialize an empty array to store heap elements
    this.heap = [];
  }

  // Get index of parent/children
  // Formula: (index - 1) / 2 (rounded down)
  getParentIndex(i) { return Math.floor((i - 1) / 2); }

  // Formula: 2 * index + 1
  getLeftChildIndex(i) { return 2 * i + 1; }

  // Formula: 2 * index + 2
  getRightChildIndex(i) { return 2 * i + 2; }

  // Swap helper
  // Uses ES6 destructuring to swap values at two indices in the array
  swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  // Insert a new value
  insert(value) {
    // Add value to the very end of the heap array
    this.heap.push(value);
    // Bubble the value up to its correct position
    this.heapifyUp();
  }

  // Heapify up (fix after insertion)
  heapifyUp() {
    // Start at the last index
    let index = this.heap.length - 1;
    // While not at root and parent is smaller than current element
    while (
      index > 0 &&
      this.heap[this.getParentIndex(index)] < this.heap[index] // flipped sign
    ) {
      // Swap with parent
      this.swap(this.getParentIndex(index), index);
      // Move index up to the parent's position for the next iteration
      index = this.getParentIndex(index);
    }
  }

  // Extract maximum (root)
  extractMax() {
    // Return null if heap is empty
    if (this.heap.length === 0) return null;
    // If only one element, just pop and return it
    if (this.heap.length === 1) return this.heap.pop();

    // Store the max value to return later
    const root = this.heap[0];
    // Take the last element and move it to the root position
    this.heap[0] = this.heap.pop(); // Move last to root
    // Sink the new root down to maintain heap property
    this.heapifyDown();
    return root;
  }

  // Heapify down (fix after removal)
  heapifyDown() {
    let index = 0;
    // Continue while the current node has at least a left child
    while (this.getLeftChildIndex(index) < this.heap.length) {
      // Assume the current node is the largest
      let largerChildIndex = index;

      // If left child exists and is greater than current larger, update largerChildIndex
      if (
        this.getLeftChildIndex(index) < this.heap.length &&
        this.heap[this.getLeftChildIndex(index)] > this.heap[largerChildIndex]
      ) {
        largerChildIndex = this.getLeftChildIndex(index);
      }

      // If right child exists and is greater than left child, update largerChildIndex
      if (
        this.getRightChildIndex(index) < this.heap.length &&
        this.heap[this.getRightChildIndex(index)] > this.heap[largerChildIndex]
      ) {
        largerChildIndex = this.getRightChildIndex(index);
      }

      // If current node is already larger than its largest child, we are done
      if (this.heap[index] >= this.heap[largerChildIndex]) {
        break;
      } else {
        // Otherwise, swap and move down the tree
        this.swap(index, largerChildIndex);
      }

      // Move index pointer to the larger child's position
      index = largerChildIndex;
    }
  }

  // Peek max element
  // Returns the root (index 0) without removing it
  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  // Size of heap
  // Returns the number of elements currently in the heap
  size() {
    return this.heap.length;
  }
}

const maxHeap = new MaxHeap();
maxHeap.insert(10);
maxHeap.insert(5);
maxHeap.insert(20);
maxHeap.insert(1);
maxHeap.insert(15);

//     5
//   /  \
//  1   10

/**
 * COMPLEXITY ANALYSIS:
 * * TIME COMPLEXITY:
 * - insert(): O(log n) -> In the worst case, we traverse the height of the tree.
 * - extractMax(): O(log n) -> Requires heapifyDown, traversing tree height.
 * - peek(): O(1) -> Simple array access at index 0.
 * - getParent/ChildrenIndex: O(1) -> Basic arithmetic operations.
 * * SPACE COMPLEXITY:
 * - O(n) -> Where n is the number of elements stored in the heap array.
 */

// Test Case 1 : console.log(maxHeap.peek()); // Expected: 20 (largest element)
// Test Case 2 : console.log(maxHeap.extractMax()); // Expected: 20

// Time Complexity : O(log N)
// Time Complexity Explanation : insert (heapifyUp) and extractMax (heapifyDown) traverse up or down at most O(log N) levels in the N-element heap, while peek and size run in O(1) time.
// Space Complexity : O(N)
// Space Complexity Explanation : Backing array this.heap uses O(N) space to store N elements, while iterative heapifyUp and heapifyDown use O(1) auxiliary space.
```

```python
# Input 1 : maxHeap.peek()
# Output 1 : 20 (largest element)
#
# Input 2 : maxHeap.extractMax()
# Output 2 : 20

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

import heapq

class MaxHeap:
    """Max-Heap implementation using Python's built-in heapq module with negated values."""
    def __init__(self, items=None):
        self.heap = [-x for x in items] if items else []
        heapq.heapify(self.heap)

    def insert(self, value):
        heapq.heappush(self.heap, -value)

    def peek(self):
        return -self.heap[0] if self.heap else None

    def extractMax(self):
        return -heapq.heappop(self.heap) if self.heap else None

    def size(self):
        return len(self.heap)

    def isEmpty(self):
        return len(self.heap) == 0

maxHeap = MaxHeap()
maxHeap.insert(10)
maxHeap.insert(20)
maxHeap.insert(5)

# Test Case 1 : print(maxHeap.peek()); // Expected: 20 (largest element)
# Test Case 2 : print(maxHeap.extractMax()); // Expected: 20

# Time Complexity : O(log N)
# Time Complexity Explanation : insert and extractMax perform negated heapq.heappush and heapq.heappop in O(log N) time, peek/size/isEmpty take O(1), and __init__ heapifies an optional items iterable in O(N).
# Space Complexity : O(N)
# Space Complexity Explanation : Stores N negated values in self.heap (O(N) container space) with O(1) auxiliary space per insert, peek, and extractMax call.
```

> **Interactive animation:** `my-t47-q04`

<a id="13-heaps-and-priority-queues-q3"></a>

#### Q3. Insert Into a Min-Heap

<a id="13-heaps-and-priority-queues-q3-up-heapify-min"></a>

##### 1. Up-Heapify-Min **T(log N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Insertion in Min-Heap
/*
 * Algorithm Explanation:
 * * This code implements the insertion operation for a Min-Heap data structure.
 * * A Min-Heap is a complete binary tree where the value of each node is smaller than or equal to the values of its children.
 * * The heap is represented as an array where for any node at index 'i':
 * - The left child is at index: 2*i + 1
 * - The right child is at index: 2*i + 2
 * - The parent is at index: floor((i - 1) / 2)
 *
 * The insertion algorithm follows these steps:
 * 1. Insertion: The new element is initially added to the end of the array (the bottom-rightmost available spot in the tree).
 * 2. Up-Heapify (Bubble Up): To restore the Min-Heap property:
 * - Compare the newly added element with its parent.
 * - If the new element is smaller than the parent, swap them.
 * - Repeat this process, moving up the tree, until the element is either larger than its parent or reaches the root.
 */

// Heap array
const heap = [];

// Insert element into min-heap
function insert(ele) {
    // Add element to end (O(1) amortized)
    // Push the new element to the last index of the array.
    heap.push(ele);
    // Restore heap property (O(log n))
    // Call the helper function to fix the order if the new element is smaller than its parent.
    upheapify();
}

// Restore heap order by moving last element up
function upheapify() {
    let i = heap.length - 1; // start from last index
    // Initialize the pointer 'i' to the index of the newly inserted element.

    // Continue the loop as long as the current node is not the root (index 0).
    while (i > 0) {
        // Calculate the parent's index using the formula (current_index - 1) / 2.
        const parent = Math.floor((i - 1) / 2); // parent index

        // Check if the parent's value is greater than the current child's value for min-heap property.
        if (heap[parent] > heap[i]) {
            // If true, the Min-Heap property is violated.
            // Swap the current node with its parent to restore order.
            [heap[i], heap[parent]] = [heap[parent], heap[i]];

            // Move the pointer 'i' up to the parent's index to continue checking up the tree.
            i = parent; // move up
        } else {
            // If the parent is smaller or equal, the heap property is satisfied.
            // We break out of the loop.
            break;
        }
    }
}

insert(5);
insert(12);
insert(20);
insert(25);
insert(13);
insert(24);
insert(22);
insert(35);
insert(94);
insert(10); // Causes swaps to bubble up from the bottom to index 1.

// Expected: [5, 10, 20, 25, 12, 24, 22, 35, 94, 13]

/*
 * Time Complexity: O(log N) per insert
 * - The height of a complete binary tree with N nodes is floor(log2 N).
 * - In the worst case (inserting a new minimum), upheapify traverses from leaf to root in O(log N) swaps.
 * Space Complexity: O(1) auxiliary per insert (O(N) to store N elements in the heap array).
 */

console.log(heap);  // [ 5, 10, 20, 25, 12, 24, 22, 35, 94, 13 ]

// Time Complexity : O(log N)
// Time Complexity Explanation : Per insert(ele), heap.push(ele) is O(1) amortized and upheapify() swaps upward along parent = Math.floor((i - 1) / 2) at most O(log N) levels for a heap of N elements.
// Space Complexity : O(1) auxiliary (O(N) heap storage)
// Space Complexity Explanation : Iterative upheapify() uses only scalar variables i and parent (O(1) auxiliary space per insertion), while the heap array holds N elements in O(N) space.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
heap = []

def insert(value):
    heap.append(value)  # next free place of the last level
    up_heapify()

def up_heapify():
    child = len(heap) - 1
    while child > 0:
        parent = (child - 1) // 2
        if heap[parent] <= heap[child]:
            break
        heap[parent], heap[child] = heap[child], heap[parent]
        child = parent

for value in [5, 12, 20, 25, 13, 24, 22, 35, 94, 10]:
    insert(value)
print(heap)  # [5, 10, 20, 25, 12, 24, 22, 35, 94, 13]

# Time Complexity : O(log N)
# Space Complexity : O(1) auxiliary (O(N) heap storage)
```

> **Interactive animation:** `my-t47-q01`

<a id="13-heaps-and-priority-queues-q4"></a>

#### Q4. Extract the Minimum

<a id="13-heaps-and-priority-queues-q4-down-heapify-min"></a>

##### 1. Down-Heapify-Min **T(log N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
// Removal in Min-Heap
/*
 * ==========================================
 * ALGORITHM EXPLANATION: MIN-HEAP REMOVAL
 * ==========================================
 * The goal is to remove the root element (the minimum value) while maintaining
 * the Min-Heap property (parent <= children).
 * * 1. Check Empty: If the heap is empty, return undefined.
 * 2. Save Root: Store the value at index 0 (the minimum) to return later.
 * 3. Swap & Pop:
 * - Swap the root (index 0) with the last element in the array.
 * - Remove the last element (which is now the old root) from the array.
 * - This effectively deletes the root but leaves the new root (formerly the last leaf)
 * in the wrong position.
 * 4. Downheapify (Bubble Down):
 * - Start at the new root (index 0).
 * - Compare the current node with its left and right children.
 * - Find the smallest index among the Current, Left Child, and Right Child.
 * - If the Current node is NOT the smallest, swap it with the smallest child.
 * - Update the current index to the child's index and repeat.
 * - Stop when the current node is smaller than both children or no children exist.
 * 5. Return: Return the saved root value.
 * ==========================================
 */

// Heap Removal in Min-Heap

// Heap array
// We are initializing the heap with some unordered data for the sake of the variable declaration,
// but in the test case below, we will push sorted/valid heap data to simulate a real scenario.
const heap = [];

// Remove and return the min element (root)
function remove() {
    // Edge Case: If the heap is empty, there is nothing to remove.
    if (heap.length === 0) return undefined;

    // The minimum element in a Min-Heap is always at index 0.
    const min = heap[0];

    // Swap root with last element
    // We move the last leaf to the root position to preserve the Complete Binary Tree structure before re-balancing.
    const lastIndex = heap.length - 1;
    [heap[0], heap[lastIndex]] = [heap[lastIndex], heap[0]];

    // Remove last element
    // Now that the minimum element is at the end, we simply pop it off.
    heap.pop();

    // Restore heap property
    // The element currently at index 0 is likely too large to be the root,
    // so we sink it down to its correct position.
    downheapify();

    // Return the original minimum value we saved earlier.
    return min;
}

// Downheapify from root
// This function iteratively moves the node at index 0 down until the heap property is restored.
function downheapify() {
    let i = 0; // Start at the root index
    const n = heap.length; // Cache the length of the heap

    // Loop as long as the current node 'i' has at least a left child.
    // In a complete binary tree, if a node has no left child, it is a leaf.
    const leftIndex = 2 * i + 1;
    while (leftIndex < n) { // while left child exists

        // Assume the current node 'i' is the smallest to start with.
        let minIndex = i;

        // Calculate child indices
        const left = 2 * i + 1;
        const right = 2 * i + 2;

        // Compare with Left Child:
        // Check if left child exists AND is smaller than the current smallest (parent).
        if (left < n && heap[left] < heap[minIndex]) {
            minIndex = left; // Update minIndex to left child
        }

        // Compare with Right Child:
        // Check if right child exists AND is smaller than the current smallest
        // (which could be the parent or the left child at this point).
        if (right < n && heap[right] < heap[minIndex]) {
            minIndex = right; // Update minIndex to right child
        }

        // If the smallest value is NOT the current parent 'i', we need to swap.
        if (minIndex !== i) {
            // Swap the current node with the smaller child to push the larger value down.
            [heap[i], heap[minIndex]] = [heap[minIndex], heap[i]];

            // Move our pointer 'i' to the child's index to continue checking down the tree.
            i = minIndex;
        } else {
            // If minIndex is still 'i', the parent is smaller than both children.
            // The heap property is satisfied. Break the loop.
            break;
        }
    }
}

// Adding elements to simulate a valid Min-Heap state before removal.
// Heap representation: [2, 4, 5, 11, 6, 7, 8, 20]
// Tree view:
//        2
//      /   \
//     4     5
//    / \   / \
//   11  6 7   8
//  /
// 20
heap.push(2, 4, 5, 11, 6, 7, 8, 20);

// Expected output after removing 2 and rebalancing:
// 1. Swap 2 and 20 -> [20, 4, 5, 11, 6, 7, 8, 2]
// 2. Pop 2 -> [20, 4, 5, 11, 6, 7, 8]
// 3. Downheapify 20:
//    - 20 > 4 (swap with left) -> [4, 20, 5, 11, 6, 7, 8]
//    - 20 > 6 (swap with right child of index 1) -> [4, 6, 5, 11, 20, 7, 8]
//    - Heap Property restored.

/*
 * ==========================================
 * COMPLEXITY ANALYSIS
 * ==========================================
 * * Time Complexity: O(log N)
 * - The remove() operation involves swapping elements and running downheapify().
 * - downheapify() traverses the height of the binary tree.
 * - Since a binary heap is a complete binary tree, the height is log N.
 * - Therefore, the time taken is proportional to the height: O(log N).
 * * Space Complexity: O(1)
 * - The downheapify() function is implemented iteratively using a while loop.
 * - It only uses a constant amount of extra space variables (i, n, minIndex, left, right).
 * - No recursion stack or auxiliary data structures are used.
 * ==========================================
 */

console.log(remove(), heap);  // 2 [ 4, 6, 5, 11, 20, 7, 8 ]

// Time Complexity : O(log N)
// Time Complexity Explanation : remove() swaps index 0 with lastIndex and pops in O(1), then iterative downheapify() compares left/right children and sinks at most O(log N) tree levels.
// Space Complexity : O(1)
// Space Complexity Explanation : Iterative downheapify() operates in-place on heap using only scalar variables (min, lastIndex, i, n, leftIndex, minIndex, left, right).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
heap = [2, 4, 5, 11, 6, 7, 8, 20]

def remove():
    if not heap:
        return None
    smallest = heap[0]
    last = heap.pop()
    if heap:
        heap[0] = last  # the last value moves to the root and sinks
        down_heapify()
    return smallest

def down_heapify():
    parent = 0
    while True:
        smallest = parent
        for child in (2 * parent + 1, 2 * parent + 2):
            if child < len(heap) and heap[child] < heap[smallest]:
                smallest = child
        if smallest == parent:
            return
        heap[parent], heap[smallest] = heap[smallest], heap[parent]
        parent = smallest

print(remove())  # 2
print(heap)  # [4, 6, 5, 11, 20, 7, 8]

# Time Complexity : O(log N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t47-q02`

<a id="13-heaps-and-priority-queues-q5"></a>

#### Q5. Build a Min-Heap From an Array

<a id="13-heaps-and-priority-queues-q5-down-heapify-min"></a>

##### 1. Down-Heapify-Min **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ==========================================
 * ALGORITHM EXPLANATION: BUILD MIN-HEAP
 * ==========================================
 * * 1. CONCEPT:
 * A Min-Heap is a complete binary tree where the value of every node is less than
 * or equal to the values of its children. In an array representation:
 * - For a node at index i:
 * - Left Child is at index: 2*i + 1
 * - Right Child is at index: 2*i + 2
 * - Parent is at index: floor((i-1) / 2)
 * * 2. BUILDING THE HEAP (Floyd's Algorithm):
 * Rather than inserting elements one by one (which takes O(n log n)), we optimize
 * by treating the existing array as a heap that needs fixing.
 * * - We iterate backwards from the last non-leaf node up to the root (index 0).
 * - Leaf nodes (the bottom half of the array) already satisfy the heap property
 * trivially because they have no children.
 * - For every internal node, we perform a "sift-down" (or down-heapify) operation.
 * * 3. DOWN-HEAPIFY (SIFT-DOWN):
 * This process pushes a node down the tree until it sits in a valid position
 * relative to its descendants.
 * - Compare the current node with its left and right children.
 * - Find the smallest value among the three (parent, left, right).
 * - If the parent is not the smallest, swap it with the smallest child.
 * - Repeat the process at the new child position until the heap property is restored
 * or the node becomes a leaf.
 * * 4. RESULT:
 * The array is transformed in-place into a valid Min-Heap.
 * The smallest element is guaranteed to be at index 0.
 */

/**
 * Index helpers for array-heap representation
 */
// Calculate the parent index of a given child index i
// Note: This helper is provided for completeness but not strictly used in the build/down-heap process
const parent = (i) => Math.floor((i - 1) / 2);

// Calculate the left child index of a given parent index i
// Formula: 2*i + 1 maps the 0-indexed array to binary tree structure
const left = (i) => 2 * i + 1;

// Calculate the right child index of a given parent index i
// Formula: 2*i + 2 maps the 0-indexed array to binary tree structure
const right = (i) => 2 * i + 2;

/**
 * In-place build of a MIN-HEAP from array `arr`
 * Time:  O(n)  |  Space: O(1)
 */
function buildMinHeap(arr) {
    const n = arr.length; // Get the total number of elements

    // Start from the last non-leaf node and push violations down
    // Nodes from index n/2 to n-1 are leaves and are already trivial heaps.
    // We calculate the start index using floor((n - 2) / 2) effectively finding the parent of the last element.
    const lastNonLeaf = Math.floor((n - 2) / 2);
    for (let i = lastNonLeaf; i >= 0; i--) {

        // Fix the min-heap property for subtree rooted at i.
        // As we move backwards (i--), we ensure that every subtree we visit becomes a valid heap.
        downHeapifyMin(arr, i, n);
    }

    return arr; // convenient chaining, though array is modified by reference
}

/**
 * Sift-down for MIN-HEAP in range [0, heapSize)
 */
function downHeapifyMin(arr, i, heapSize) {
    // We use a while loop for an iterative approach to save stack space (vs recursion)
    while (true) {
        let smallest = i; // Assume current node (root of this subtree) is the smallest
        const leftChildIndex = left(i), rightChildIndex = right(i); // Calculate children indices using helpers

        // Check if left child exists (leftChildIndex < heapSize) AND if it is smaller than the current smallest
        // If true, the left child is the new candidate for smallest
        if (leftChildIndex < heapSize && arr[leftChildIndex] < arr[smallest]) smallest = leftChildIndex;

        // Check if right child exists (rightChildIndex < heapSize) AND if it is smaller than the current smallest
        // If true, the right child is the new candidate for smallest
        if (rightChildIndex < heapSize && arr[rightChildIndex] < arr[smallest]) smallest = rightChildIndex;

        // If the smallest is still the current node, the heap property is satisfied for this node
        // No further updates are needed for this path
        if (smallest === i) break;

        // Swap the current node with the smallest child to fix violation.
        // This pushes the larger value down and brings the smaller value up.
        [arr[i], arr[smallest]] = [arr[smallest], arr[i]];

        // Move current index to the child's position (where we just swapped)
        // to continue sifting down the element we just pushed down.
        i = smallest;
    }
}

// Initial unsorted array
const input = [8, 10, 1, 6, 12, 19, 15, 3, 7];

// Build MIN-HEAP
const minHeapArr = [...input]; // Create a shallow copy to preserve input for comparison
buildMinHeap(minHeapArr); // Transform array into min-heap in-place

// Output the result
// Expected Output: [ 1, 3, 8, 6, 12, 19, 15, 10, 7 ] (or similar valid heap structure)

/**
 * ==========================================
 * COMPLEXITY ANALYSIS
 * ==========================================
 * * 1. TIME COMPLEXITY: O(n)
 * - The `downHeapifyMin` function takes O(h) time, where h is the height of the node.
 * - In `buildMinHeap`, we run this for n/2 nodes.
 * - However, most nodes are near the bottom (height 0 or 1). Only the root is at max height.
 * - The sum of heights in a complete binary tree converges to O(n) (specifically bounded by 2n).
 * - Therefore, building a heap is a linear time operation, strictly more efficient than O(n log n).
 * * 2. SPACE COMPLEXITY: O(1)
 * - The algorithm heapifies the array in-place.
 * - We use an iterative `while` loop in `downHeapifyMin` instead of recursion,
 * so there is no additional call stack memory overhead.
 * - Only a few auxiliary variables (smallest, leftChildIndex, rightChildIndex) are used.
 */

// Test Case 1 : console.log("MIN-HEAP (array):", minHeapArr); // Expected: [ 1, 3, 8, 6, 12, 19, 15, 10, 7 ] (or similar valid heap structure)

// Time Complexity : O(N)
// Time Complexity Explanation : Bottom-up buildMinHeap invokes downHeapifyMin from Math.floor((n - 2) / 2) down to 0; the sum of node heights in a complete binary tree is bounded by O(N).
// Space Complexity : O(1)
// Space Complexity Explanation : Mutates arr in-place using an iterative while (true) loop in downHeapifyMin and scalar index variables (smallest, leftChildIndex, rightChildIndex).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def build_min_heap(arr):
    # start at the last node that has a child
    for i in range(len(arr) // 2 - 1, -1, -1):
        down_heapify_min(arr, i, len(arr))

def down_heapify_min(arr, i, size):
    while True:
        smallest = i
        for child in (2 * i + 1, 2 * i + 2):
            if child < size and arr[child] < arr[smallest]:
                smallest = child
        if smallest == i:
            return
        arr[i], arr[smallest] = arr[smallest], arr[i]
        i = smallest

values = [8, 10, 1, 6, 12, 19, 15, 3, 7]
build_min_heap(values)
print(values)  # [1, 3, 8, 6, 12, 19, 15, 10, 7]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t48-q01`

<a id="13-heaps-and-priority-queues-q6"></a>

#### Q6. Build a Max-Heap From an Array

<a id="13-heaps-and-priority-queues-q6-down-heapify-max"></a>

##### 1. Down-Heapify-Max **T(N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/*
 * ALGORITHM EXPLANATION:
 * 1. Build Heap (Bottom-Up Approach):
 * - We treat the input array as a Complete Binary Tree.
 * - Leaf nodes (the bottom layer) already satisfy the heap property trivially because they have no children.
 * - We start fixing the heap property from the *last non-leaf node* up to the root (index 0).
 * - The index of the last non-leaf node is calculated as floor((n - 2) / 2).
 *
 * 2. Down-Heapify (Sift-Down):
 * - This function ensures the subtree rooted at a specific index 'i' satisfies the Max-Heap property.
 * - It compares the node at 'i' with its left and right children.
 * - If the node is smaller than the largest of its children, it is swapped with that child.
 * - The process continues iteratively at the new position of the node until it is larger than its children or becomes a leaf.
 *
 * This method is generally preferred over inserting elements one by one because it runs in O(n) time.
 */

/**
 * Index helpers for array-heap representation
 */
// Calculate the parent index of a given child index i
const parent = (i) => Math.floor((i - 1) / 2);
// Calculate the left child index of a given parent index i
const left = (i) => 2 * i + 1;
// Calculate the right child index of a given parent index i
const right = (i) => 2 * i + 2;

/**
 * In-place build of a MAX-HEAP from array `arr`
 * Time:  O(n)  |  Space: O(1)
 */
function buildMaxHeap(arr) {
    const n = arr.length; // Get the total number of elements

    // Iterate from the last non-leaf node up to the root.
    // We start at floor((n - 2) / 2) because indices greater than this are leaf nodes
    // and do not need to be heapified downwards.
    const lastNonLeaf = Math.floor((n - 2) / 2);
    for (let i = lastNonLeaf; i >= 0; i--) {
        // Apply the sift-down logic to the current node 'i' to ensure the subtree
        // rooted at 'i' follows max-heap rules.
        downHeapifyMax(arr, i, n); // Fix the max-heap property for subtree at i
    }

    return arr; // Return the mutated array which is now a valid max-heap
}

/**
 * Sift-down for MAX-HEAP in range [0, heapSize)
 */
function downHeapifyMax(arr, i, heapSize) {
    // Loop indefinitely; we will break out manually when the heap property is satisfied
    // or we hit the bottom of the tree.
    while (true) {
        let largest = i; // Assume current node is the largest
        const leftChildIndex = left(i), rightChildIndex = right(i); // Calculate children indices using helper functions

        // Check if the left child exists (leftChildIndex < heapSize) AND if it is greater than the current largest node.
        // If true, update 'largest' to point to the left child index.
        if (leftChildIndex < heapSize && arr[leftChildIndex] > arr[largest]) largest = leftChildIndex;

        // Check if the right child exists (rightChildIndex < heapSize) AND if it is greater than the current largest node.
        // If true, update 'largest' to point to the right child index.
        if (rightChildIndex < heapSize && arr[rightChildIndex] > arr[largest]) largest = rightChildIndex;

        // If the largest index is still the original 'i', it means the parent is larger
        // than both children (or it has no children). The heap property is satisfied.
        if (largest === i) break;

        // Swap the current node (arr[i]) with the largest child (arr[largest]).
        // This moves the smaller value down the tree.
        [arr[i], arr[largest]] = [arr[largest], arr[i]];

        // Update 'i' to the 'largest' index.
        // We must now continue sifting down from this new position to ensure
        // the node fits in its new subtree.
        i = largest;
    }
}

// Initial unsorted array
const input = [8, 10, 1, 6, 12, 19, 15, 3, 7];

// Build MAX-HEAP
const maxHeapArr = [...input]; // Create a shallow copy using spread syntax to avoid mutating original 'input'
buildMaxHeap(maxHeapArr); // Transform array into max-heap in-place
// Expected Output: [ 19, 12, 15, 7, 10, 1, 8, 3, 6 ] (Structure may vary slightly depending on swaps, but root must be 19)

/*
 * COMPLEXITY ANALYSIS:
 * * Time Complexity: O(n)
 * - Although heapify is O(log n), buildMaxHeap performs fewer operations for nodes
 * closer to the bottom. The mathematical summation converges to O(n) (linear time).
 * * Space Complexity: O(1)
 * - The algorithm builds the max-heap in-place.
 * - The iterative implementation of downHeapifyMax avoids the stack space overhead
 * of recursion.
 */

// Test Case 1 : console.log("MAX-HEAP (array):", maxHeapArr); // Expected: [ 19, 12, 15, 7, 10, 1, 8, 3, 6 ] (Structure may vary slightly depending on swaps, but root must be 19)

// Time Complexity : O(N)
// Time Complexity Explanation : buildMaxHeap iterates from Math.floor((n - 2) / 2) down to 0 calling downHeapifyMax; summing O(h) sift-down steps over all internal nodes takes O(N) linear time.
// Space Complexity : O(1)
// Space Complexity Explanation : Builds the max-heap in-place with an iterative while (true) sift-down loop and constant scalar variables (largest, leftChildIndex, rightChildIndex).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def build_max_heap(arr):
    # start at the last node that has a child
    for i in range(len(arr) // 2 - 1, -1, -1):
        down_heapify_max(arr, i, len(arr))

def down_heapify_max(arr, i, size):
    while True:
        largest = i
        for child in (2 * i + 1, 2 * i + 2):
            if child < size and arr[child] > arr[largest]:
                largest = child
        if largest == i:
            return
        arr[i], arr[largest] = arr[largest], arr[i]
        i = largest

values = [8, 10, 1, 6, 12, 19, 15, 3, 7]
build_max_heap(values)
print(values)  # [19, 12, 15, 7, 10, 1, 8, 3, 6]

# Time Complexity : O(N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t48-q02`

<a id="13-heaps-and-priority-queues-q7"></a>

#### Q7. Priority Queue

<a id="13-heaps-and-priority-queues-q7-min-heap"></a>

##### 1. Min-Heap **T(log N), S(N)**

```javascript
// Input 1 : pq.peek()
// Output 1 : 3
//
// Input 2 : pq.poll()
// Output 2 : 3

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ALGORITHM EXPLANATION: MIN-HEAP BASED PRIORITY QUEUE
 * ---------------------------------------------------
 * This implementation wraps a MinHeap data structure to provide a Priority Queue interface.
 * * 1. Structure: It uses a complete binary tree (the heap) where every parent node is
 * less than or equal to its children. This ensures the smallest element is always
 * at the root.
 * * 2. Addition (Push): When a value is added, it is placed at the end of the heap and
 * "bubbles up" (compared with parents) to restore the heap property.
 * * 3. Removal (Poll): The root (minimum value) is removed. To maintain tree structure,
 * the last element is moved to the root and "bubbles down" (compared with children)
 * to its correct position.
 * * 4. Priority: In this numeric implementation, lower numbers are treated as higher priority.
 */

// The min-heap class of the question before this one
class MinHeap {
    constructor() {
        // Initialize an empty array to store heap elements
        this.heap = [];
    }
    // Get index of parent/children
    // Calculates parent index using the formula (i-1)/2
    getParentIndex(i) { return Math.floor((i - 1) / 2); }
    // Calculates left child index using 2i + 1
    getLeftChildIndex(i) { return 2 * i + 1; }
    // Calculates right child index using 2i + 2
    getRightChildIndex(i) { return 2 * i + 2; }
    // Swap helper
    // Uses ES6 destructuring to swap values at two indices in the array
    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }
    // Insert a new value
    insert(value) {
        // Add value to the end of the array (maintains complete tree property)
        this.heap.push(value);
        // Move the value up to its correct position to maintain heap property
        this.heapifyUp();
    }
    // Heapify up (fix after insertion)
    heapifyUp() {
        // Start at the last element added
        let index = this.heap.length - 1;
        // While we aren't at the root and the parent is larger than current element
        while (
            index > 0 &&
            this.heap[this.getParentIndex(index)] > this.heap[index]
        ) {
            // Swap the element with its parent
            this.swap(this.getParentIndex(index), index);
            // Move the index pointer to the parent's position
            index = this.getParentIndex(index);
        }
    }
    // Extract minimum (root)
    extractMin() {
        // If heap is empty, return null
        if (this.heap.length === 0) return null;
        // If only one element, just pop and return it
        if (this.heap.length === 1) return this.heap.pop();
        // Store the root value to return later
        const root = this.heap[0];
        // Remove the last element and place it at the root
        this.heap[0] = this.heap.pop(); // Move last to root
        // Sink the new root down to its correct position
        this.heapifyDown();
        return root;
    }
    // Heapify down (fix after removal)
    heapifyDown() {
        let index = 0;
        // Continue as long as the current node has at least a left child
        while (this.getLeftChildIndex(index) < this.heap.length) {
            // Assume the current node is the smallest
            let smallerChildIndex = index;
            // If left child exists and is smaller than current smaller, update smallerChildIndex
            if (
                this.getLeftChildIndex(index) < this.heap.length &&
                this.heap[this.getLeftChildIndex(index)] < this.heap[smallerChildIndex]
            ) {
                smallerChildIndex = this.getLeftChildIndex(index);
            }
            // If right child exists and is smaller than the current smaller, update smallerChildIndex
            if (
                this.getRightChildIndex(index) < this.heap.length &&
                this.heap[this.getRightChildIndex(index)] < this.heap[smallerChildIndex]
            ) {
                smallerChildIndex = this.getRightChildIndex(index);
            }
            // If the current node is already smaller than its smallest child, we are done
            if (this.heap[index] <= this.heap[smallerChildIndex]) {
                break;
            } else {
                // Otherwise, swap and continue descending the tree
                this.swap(index, smallerChildIndex);
            }
            // Move index pointer to the smaller child's position
            index = smallerChildIndex;
        }
    }
    // Peek min element
    // Returns the root of the heap (the minimum) without removing it
    peek() {
        return this.heap.length > 0 ? this.heap[0] : null;
    }
    // Size of heap
    // Returns the total number of elements currently in the heap
    size() {
        return this.heap.length;
    }
}

class PriorityQueue {
  constructor() {
    // Initialize the internal heap storage using the MinHeap class
    this.heap = new MinHeap();
  }

  // Add an item (priority is the numeric value itself)
  add(value) {
    // Delegates the insertion to the heap's insert method (O(log n))
    this.heap.insert(value);
  }

  // Remove and return the smallest (highest-priority) item
  poll() {
    // Extracts and returns the root element while maintaining heap integrity
    return this.heap.extractMin();
  }

  // Look at the smallest item without removing it
  peek() {
    // Accesses the root element of the heap without modifying the structure
    return this.heap.peek();
  }

  // Number of items
  size() {
    // Returns the current count of elements stored in the heap
    return this.heap.size();
  }

  // Optional helper
  isEmpty() {
    // Returns true if the size is zero, otherwise false
    return this.size() === 0;
  }
}

// Instantiate a new priority queue
const pq = new PriorityQueue();

// Insert values; 3 should become the root as it is the minimum
pq.add(10);
pq.add(3);
pq.add(7);

// Output: 3 (The smallest value currently in the queue)

// Output: 3 (Removes 3, heap re-adjusts so 7 becomes the new root)

// Output: 7 (Removes 7, next smallest value)

// Output: 1 (Only the value 10 remains)

/**
 * COMPLEXITY ANALYSIS
 * -------------------
 * TIME COMPLEXITY:
 * - add(): O(log N) -> Bubbles the inserted element up the height of the heap.
 * - poll(): O(log N) -> Bubbles the replacement root down the height of the heap.
 * - peek() / size() / isEmpty(): O(1) -> Direct root or array-length lookup.
 * SPACE COMPLEXITY:
 * - O(N) to store N elements in the underlying MinHeap array (O(1) auxiliary space per operation).
 */

// Test Case 1 : console.log(pq.peek()); // Expected: 3
// Test Case 2 : console.log(pq.poll()); // Expected: 3

// Time Complexity : O(log N)
// Time Complexity Explanation : add and poll delegate to MinHeap.insert and MinHeap.extractMin in O(log N) time over N queued items, while peek, size, and isEmpty execute in O(1) time.
// Space Complexity : O(N)
// Space Complexity Explanation : Underlying MinHeap instance this.heap stores N elements in O(N) space, with O(1) auxiliary space per operation.
```

```python
# Input 1 : pq.peek()
# Output 1 : 3
#
# Input 2 : pq.poll()
# Output 2 : 3

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution

import heapq

class PriorityQueue:
    """Priority Queue implementation using Python's built-in heapq module."""
    def __init__(self):
        self.heap = []

    def add(self, element, priority=None):
        if priority is None:
            priority = element
        heapq.heappush(self.heap, (priority, element))

    def peek(self):
        return self.heap[0][1] if self.heap else None

    def poll(self):
        return heapq.heappop(self.heap)[1] if self.heap else None

    def size(self):
        return len(self.heap)

    def isEmpty(self):
        return len(self.heap) == 0

pq = PriorityQueue()
pq.add(10, 10)
pq.add(3, 3)
pq.add(5, 5)

# Test Case 1 : print(pq.peek()); // Expected: 3
# Test Case 2 : print(pq.poll()); // Expected: 3

# Time Complexity : O(log N)
# Time Complexity Explanation : add and poll delegate to heapq.heappush and heapq.heappop on (priority, element) tuples in O(log N) time, while peek, size, and isEmpty run in O(1) time.
# Space Complexity : O(N)
# Space Complexity Explanation : Stores N (priority, element) tuples in self.heap list (O(N) storage) with O(1) auxiliary space per queue operation.
```

> **Interactive animation:** `adv-t49-q01`

### Operations and Transformations

<a id="13-heaps-and-priority-queues-op1"></a>

#### Q1. Is This Array a Min-Heap?

Check whether an array is a valid min-heap.

**How it works**

1. The shape is always correct: an array read level by level is a complete tree. Only the order has to be checked.
2. Every value except the root has a parent at `(i - 1) / 2`, rounded down. No value may be smaller than its parent.
3. If this holds for every pair, it holds along every path, so the root is the smallest value of all.

<a id="13-heaps-and-priority-queues-op1-compare-every-child-with-its-parent"></a>

##### 1. Compare Every Child With Its Parent **T(N), S(1)**

```javascript
function isMinHeap(values) {
    for (let i = 1; i < values.length; i++) {
        const parent = Math.floor((i - 1) / 2);
        if (values[i] < values[parent]) return false;
    }
    return true;
}

console.log(isMinHeap([2, 4, 5, 11, 6, 7]));  // true
console.log(isMinHeap([2, 4, 5, 3, 6, 7]));  // false
console.log(isMinHeap([]));  // true
```

```python
def is_min_heap(values):
    for i in range(1, len(values)):
        if values[i] < values[(i - 1) // 2]:
            return False
    return True

print(is_min_heap([2, 4, 5, 11, 6, 7]))  # True
print(is_min_heap([2, 4, 5, 3, 6, 7]))  # False
print(is_min_heap([]))  # True
```

> **Interactive animation:** `code n9-run`

<a id="13-heaps-and-priority-queues-op2"></a>

#### Q2. Heap Queries

<a id="13-heaps-and-priority-queues-op2-min-heap"></a>

##### 1. Min-Heap **T(N log N), S(N)**

```javascript
// Input 1 : A = [[1, -1], [2, 2], [2, 1], [1, -1]]
// Output 1 : [-1, 1]
// Explanation 1 : For the first extract operation the heap is empty so it gives -1. For the second extract operation the heap contains the elements 2 and 1. Extract min returns the element 1.
//
// Input 2 : A = [[2, 5], [2, 3], [2, 1], [1, -1], [1, -1]]
// Output 2 : [1, 3]

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i][0] <= 2
// 1 <= A[i][1] <= 10^9 or A[i][1] = -1

// solution
/**
 * ALGORITHM EXPLANATION:
 * This code implements a Min-Heap data structure and a query processing system.
 * * 1. Min-Heap Logic:
 * - The heap is stored as an array where for any index i, the children are at
 * 2i+1 and 2i+2.
 * - Sift-Up: When adding an element, it is placed at the end and "bubbles up"
 * by swapping with its parent until the heap property (parent <= child) is restored.
 * - Sift-Down: When removing the root, the last element is moved to the root
 * and "bubbles down" by swapping with its smallest child to restore the property.
 * * 2. Query Logic (heapQueries):
 * - Type 1 Query [1, -1]: Performs a 'pop' operation. If the heap is empty,
 * it returns -1; otherwise, it returns the minimum value.
 * - Type 2 Query [2, Q]: Performs a 'push' operation, adding value Q to the heap.
 */

/**
 * Min-heap for numbers (array-backed).
 * push: O(log n), pop: O(log n), peek: O(1)
 */
class MinHeap {
  constructor() {
    // Internal array to store heap elements
    this.h = [];
  }

  // Returns the number of elements in the heap
  size() { return this.h.length; }

  // Returns the smallest element without removing it
  peek() { return this.h[0]; }

  push(x) {
    // Add the new element to the end of the array
    this.h.push(x);
    // Restore heap property by moving the element up to its correct position
    this.siftUp(this.h.length - 1);
  }

  pop() {
    const n = this.h.length;
    // Return undefined if the heap is empty
    if (n === 0) return undefined;
    // If only one element exists, just remove and return it
    if (n === 1) return this.h.pop();

    // Store the root (minimum) value to return later
    const min = this.h[0];
    // Move the last element to the root position
    this.h[0] = this.h.pop();
    // Restore heap property by moving the new root down to its correct position
    this.siftDown(0);
    return min;
  }

  siftUp(i) {
    // Continue moving up until the root is reached
    while (i > 0) {
      // Calculate the parent index using the formula (i-1)/2
      const parent = Math.floor((i - 1) / 2);
      // If the parent is already smaller or equal, the heap property is satisfied
      if (this.h[parent] <= this.h[i]) break;
      // Swap the current element with its parent
      [this.h[parent], this.h[i]] = [this.h[i], this.h[parent]];
      // Update the current index to the parent's index
      i = parent;
    }
  }

  siftDown(i) {
    const n = this.h.length;
    while (true) {
      // Calculate indices for left and right children
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;

      // Check if left child exists and is smaller than the current element
      if (left < n && this.h[left] < this.h[smallest]) smallest = left;
      // Check if right child exists and is smaller than the current smallest
      if (right < n && this.h[right] < this.h[smallest]) smallest = right;

      // If the smallest is still the current index, the heap property is satisfied
      if (smallest === i) break;
      // Swap the current element with the smallest of its children
      [this.h[i], this.h[smallest]] = [this.h[smallest], this.h[i]];
      // Update the current index to the child's index to continue sifting
      i = smallest;
    }
  }
}

/**
 * Process heap queries.
 *
 * @param {number[][]} A - queries as [P, Q]
 * @returns {number[]} results of all extract-min operations (or -1 if empty)
 */
function heapQueries(A) {
  // Initialize a new MinHeap instance
  const heap = new MinHeap();
  // Array to collect results from pop operations
  const result = [];

  // Iterate through each query in the input array
  for (const [P, Q] of A) {
    // If P is 1 and Q is -1, it's an extract-min (pop) operation
    if (P === 1 && Q === -1) {
      const minValue = heap.pop();
      // Push -1 to results if heap was empty, otherwise push the min value
      result.push(minValue === undefined ? -1 : minValue);
    }
    // If P is 2 and Q is positive, it's an insert (push) operation
    else if (P === 2 && Q >= 1) {
      heap.push(Q);
    }
  }
  // Return the accumulated results of all extract-min operations
  return result;
}

/**
 * COMPLEXITY ANALYSIS:
 * * Time Complexity: O(N log N)
 * - N = A.length is the number of queries, and the heap holds at most N elements.
 * - Each push/pop operation on the MinHeap takes O(log N) time.
 * * Space Complexity: O(N)
 * - O(N) auxiliary space for the MinHeap array plus up to O(N) output space for the 'result' array.
 */

// Test Case 1 : console.log(heapQueries([[1, -1], [2, 2], [2, 1], [1, -1]])); // Expected: [-1, 1]
// Test Case 2 : console.log(heapQueries([[2, 5], [2, 3], [2, 1], [1, -1], [1, -1]])); // Expected: [1, 3]

// Time Complexity : O(N log N)
// Time Complexity Explanation : Iterates through N = A.length queries, performing at most one MinHeap.push or MinHeap.pop in O(log N) time per query on a heap of size <= N.
// Space Complexity : O(N)
// Space Complexity Explanation : MinHeap instance stores up to N elements (O(N) auxiliary space) and result array stores up to N extracted values.
```

```python
# Input 1 : A = [[1, -1], [2, 2], [2, 1], [1, -1]]
# Output 1 : [-1, 1]
# Explanation 1 : For the first extract operation the heap is empty so it gives -1. For the second extract operation the heap contains the elements 2 and 1. Extract min returns the element 1.
#
# Input 2 : A = [[2, 5], [2, 3], [2, 1], [1, -1], [1, -1]]
# Output 2 : [1, 3]

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i][0] <= 2
# 1 <= A[i][1] <= 10^9 or A[i][1] = -1

# solution

import heapq

def heapQueries(A):
    """
    Process queries using Python's heapq:
    [1, -1] -> extract min (or -1 if empty)
    [2, x]  -> insert x into heap
    """
    heap = []
    ans = []
    for q in A:
        t = q[0]
        if t == 1:
            ans.append(heapq.heappop(heap) if heap else -1)
        elif t == 2:
            heapq.heappush(heap, q[1])
    return ans

# Test Case 1 : print(heapQueries([[1, -1], [2, 2], [2, 1], [1, -1]])); // Expected: [-1, 1]
# Test Case 2 : print(heapQueries([[2, 5], [2, 3], [2, 1], [1, -1], [1, -1]])); // Expected: [1, 3]

# Time Complexity : O(N log N)
# Time Complexity Explanation : Processes N = len(A) queries where each type-1 heappop or type-2 heappush operates on a heap containing at most N elements in O(log N) time.
# Space Complexity : O(N)
# Space Complexity Explanation : Min-heap list heap stores up to N inserted values (O(N) auxiliary space) and output list ans collects up to N extracted minimums.
```

> **Interactive animation:** `my-t47-q08`

<a id="13-heaps-and-priority-queues-op3"></a>

#### Q3. Heap Sort

<a id="13-heaps-and-priority-queues-op3-heap-sort"></a>

##### 1. Heap Sort **T(N log N), S(1)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * ==========================================
 * ALGORITHM EXPLANATION: HEAPSORT
 * ==========================================
 * Heapsort is a comparison-based sorting technique based on a Binary Heap data structure.
 * It is similar to selection sort where we first find the maximum element and place
 * the maximum element at the end. We repeat the same process for the remaining elements.
 *
 * The algorithm divides into two main phases:
 *
 * 1. Build Max Heap:
 * - Treat the array as a Complete Binary Tree.
 * - Iterate from the last non-leaf node up to the root (index 0).
 * - Apply 'downHeapify' (or sift-down) on each node to ensure the Max-Heap
 * property holds (parent node >= children nodes).
 * - After this phase, the largest element is at the root (index 0).
 *
 * 2. Extraction and Sorting:
 * - Swap the root (largest value) with the last element of the heap.
 * - Decrease the heap size by 1 (effectively "locking" the largest element in its sorted position).
 * - Call 'downHeapify' on the new root to restore the Max-Heap property.
 * - Repeat until the heap size is 1.
 * ==========================================
 */

/**
 * Heapsort Algorithm in JavaScript
 *
 * Time Complexity:  O(n log n)
 * Space Complexity: O(1) (in-place)
 * Not a stable sort (equal elements may change relative order).
 */

function heapSort(arr) {
    // Capture the total number of elements to determine heap bounds
    const n = arr.length;

    // Step 1: Build a Max Heap
    // Start from the last non-leaf node (index = (n-2)/2) down to root
    // Ensures that the array satisfies the heap property

    // We start from Math.floor((n - 2) / 2) because indices greater than this are leaf nodes
    // and inherently satisfy the heap property (as they have no children).
    const lastNonLeaf = Math.floor((n - 2) / 2);
    for (let i = lastNonLeaf; i >= 0; i--) {
        // 'Sink' the current node 'i' down to its correct position to form a valid sub-heap
        downHeapify(arr, i, n);
    }

    // Step 2: Extract elements one by one from the heap
    // Move the current max (root) to the end of the array
    // Reduce heap size by 1, then restore max-heap property

    for (let end = n - 1; end > 0; end--) {
        // The element at arr[0] is guaranteed to be the maximum of the current heap.
        // Swap it with the element at the current 'end' index.

        swap(arr, 0, end);         // Place max at the correct position

        // After swapping, the value at arr[0] is likely smaller than its children, breaking the heap property.
        // We call downHeapify on the root (index 0) considering the new heap size (which is 'end').
        downHeapify(arr, 0, end);  // Restore max-heap property for reduced heap
    }
}

/**
 * Restores the heap property by moving an element downwards
 * (used after building heap or swapping root with last element).
 *
 * @param {number[]} a - The array representing the heap
 * @param {number} i - Index to start heapifying from
 * @param {number} heapSize - The current effective size of heap
 */
function downHeapify(a, i, heapSize) {
    // Loop until the node reaches a position where it is larger than its children or becomes a leaf
    while (true) {
        let largest = i;                   // Assume current node is largest
        const leftChildIndex = 2 * i + 1;            // Calculate Left child index (standard binary heap formula)
        const rightChildIndex = 2 * i + 2;           // Calculate Right child index

        // Compare with left child:
        // 1. Check if left child exists (index < heapSize)
        // 2. Check if left child is greater than the current 'largest' node
        if (leftChildIndex < heapSize && a[leftChildIndex] > a[largest]) {
            largest = leftChildIndex; // Update largest to left child
        }

        // Compare with right child:
        // 1. Check if right child exists (index < heapSize)
        // 2. Check if right child is greater than the current 'largest' node (which could be parent or left child)
        if (rightChildIndex < heapSize && a[rightChildIndex] > a[largest]) {
            largest = rightChildIndex; // Update largest to right child
        }

        // If parent is larger than both children, the heap property is satisfied.
        // We can stop the process.
        if (largest === i) break;

        // Else, swap parent with the larger child to push the smaller value down
        swap(a, i, largest);

        // Update 'i' to the child's index where we just swapped the value.
        // We continue the loop to check if this value needs to sink further down.
        i = largest; // Move downwards
    }
}

/**
 * Utility function to swap two elements in an array
 */
function swap(a, i, j) {
    // Use ES6 Destructuring assignment to swap values at indices i and j
    [a[i], a[j]] = [a[j], a[i]];
}

// Initialize an unsorted array for testing
let arr = [13, 7, 6, 10, 5, 2, 1, 9, 14];

// Execute the Heapsort function
heapSort(arr);

// Output the sorted result

console.log(arr);  // [ 1, 2, 5, 6, 7, 9, 10, 13, 14 ]

// Time Complexity : O(N log N)
// Time Complexity Explanation : Phase 1 builds a max-heap in O(N) time, and Phase 2 runs N - 1 extractions swapping the root with end and calling iterative downHeapify(arr, 0, end) in O(log N) time.
// Space Complexity : O(1)
// Space Complexity Explanation : Sorts arr in-place using an iterative while (true) loop in downHeapify and constant scalar variables (n, lastNonLeaf, largest, leftChildIndex, rightChildIndex).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):  # build a max-heap
        sift_down(arr, i, n)
    for end in range(n - 1, 0, -1):
        arr[0], arr[end] = arr[end], arr[0]  # the largest value goes to the end
        sift_down(arr, 0, end)
    return arr

def sift_down(arr, i, size):
    while True:
        largest = i
        for child in (2 * i + 1, 2 * i + 2):
            if child < size and arr[child] > arr[largest]:
                largest = child
        if largest == i:
            return
        arr[i], arr[largest] = arr[largest], arr[i]
        i = largest

print(heap_sort([5, 3, 8, 1, 9, 2]))  # [1, 2, 3, 5, 8, 9]

# Time Complexity : O(N log N)
# Space Complexity : O(1)
```

> **Interactive animation:** `my-t48-q03`

---

<a id="14-tries"></a>

## 14. Tries

### Theory

- **Insert, search, prefix, delete** `O(K)` <!-- great -->
- **Depends on the number of words** `no` <!-- great -->
- **Memory** `up to one node per letter` <!-- ok -->
- **Beats a hash set at** `prefixes` <!-- good -->

A **trie** (say "try"), also called a **prefix tree**, is a tree that stores many strings and lets words with the same beginning **share** the nodes for that beginning. In this topic `K` stands for the number of letters in the word you insert or look up.

Store the word `cart` as a chain of nodes: `c → a → r → t`. Now add `cat`. Its first two letters are already there, so walk along `c → a` and add only one new node, `t`, as a second branch below `a`. The more words begin alike, the more is shared.

1. **One node per prefix.** The way from the root to a node spells a prefix. The root stands for the empty prefix, so it holds no letter itself.
2. **One child per letter.** From a node there is at most one step for each letter. So every string has exactly one possible path, and you never have to choose or search.
3. **Ends are marked.** A node in the middle of a path can be the end of a shorter word (`car` inside `cart`). The shape alone does not show this, so each node needs an **end marker**.
4. **The invariant**: a node exists only if at least one stored word begins with its prefix, and **all** words with that prefix are in the subtree below it. That is why prefix questions are cheap.

> **Diagram:** `tri-share` — Words That Begin Alike Share Their Nodes. car, cart, cat, do and dog have 15 letters in total, but the trie needs only 8 nodes below the root. The nodes of r, both t, o and g mark the end of a word.

<a id="14-tries-what-a-trie-node-stores"></a>

#### What a trie node stores

1. **Children**: the references to the next nodes. There are two common ways.
   1. A **hash map** from letter to node. It holds only the letters that really occur and works for every alphabet. This is the usual choice.
   2. An **array** with one slot per possible letter, for example 26 slots for `a` to `z`. The slot number is computed from the letter code. A lookup is a plain array access, but every node pays for 26 slots, even a node without children. Use it only when the alphabet is small and known in advance.
2. **End marker**: again two ways.
   1. A **boolean** (`end`, often called `isWord`): "a word stops here".
   2. The **word itself** (or `null`). Use this when you arrive at a node by a search and must know **which** word you have found, without collecting the letters on the way.

> **Diagram:** `tri-node` — A Node Knows Its Next Letters and Whether a Word Ends Here. The node for "ca" with a map holds r and t; with an array it holds 26 slots, of which slots 17 and 19 are used.

The array version differs only in how the child is found:

```javascript
// A trie node with 26 fixed slots instead of a hash map
class TrieNode {
    constructor() {
        this.children = Array(26).fill(null); // slot 0 is "a", slot 25 is "z"
        this.end = false;
    }
}

function insert(root, word) {
    let node = root;
    for (const letter of word) {
        const slot = letter.charCodeAt(0) - 97; // the code of "a" is 97
        if (!node.children[slot]) node.children[slot] = new TrieNode();
        node = node.children[slot];
    }
    node.end = true;
}

const root = new TrieNode();
insert(root, "cab");
console.log(root.children.findIndex((child) => child !== null));  // 2
```

```python
# A trie node with 26 fixed slots instead of a hash map
class TrieNode:
    def __init__(self):
        self.children = [None] * 26  # slot 0 is "a", slot 25 is "z"
        self.end = False

def insert(root, word):
    node = root
    for letter in word:
        slot = ord(letter) - 97  # the code of "a" is 97
        if not node.children[slot]:
            node.children[slot] = TrieNode()
        node = node.children[slot]
    node.end = True

root = TrieNode()
insert(root, "cab")
print([i for i in range(26) if root.children[i]][0])  # 2
```

<a id="14-tries-the-operations-and-their-cost"></a>

#### The operations and their cost

All operations start at the root and take one step per letter. The number of stored words does not appear in the cost.

1. **Insert, `O(K)`**: follow the letters, create the nodes that are missing, and mark the last one.
2. **Search a word, `O(K)`**: follow the letters. A missing child means "not stored". At the end the **end marker** decides.
3. **Search a prefix, `O(K)`**: the same walk, but no look at the marker. If the path exists, some word uses it.
4. **Delete, `O(K)`**: remove the marker, then remove the nodes that no other word needs. This is shown below.

With a hash map each step takes `O(1)` time on average, with an array always.

<a id="14-tries-collecting-all-words-with-a-prefix"></a>

#### Collecting all words with a prefix

This is what a trie is made for, and what **autocomplete** does. First walk to the node of the prefix. By the invariant, everything below it is a completion. Collect it with DFS and remember the letters on the way.

> **Diagram:** `tri-autocomplete` — Walk to the Prefix, Then Everything Below Is an Answer. Prefix "ca": two steps, then the subtree gives car, cart and cat; the branch of dog is never touched.

```javascript
// All stored words that start with a prefix
// helper: one node of a trie
class TrieNode {
    constructor() {
        this.children = new Map(); // letter -> next node
        this.end = false; // does a word stop here?
    }
}

// helper: builds a trie from a list of words
function build(words) {
    const root = new TrieNode();
    for (const word of words) {
        let node = root;
        for (const letter of word) {
            if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
            node = node.children.get(letter);
        }
        node.end = true;
    }
    return root;
}

function suggest(root, prefix) {
    let node = root;
    for (const letter of prefix) {
        // a missing child means that no word starts like this
        if (!node.children.has(letter)) return [];
        node = node.children.get(letter);
    }
    const found = [];
    const collect = (node, text) => {
        if (node.end) found.push(text);
        for (const [letter, child] of node.children) collect(child, text + letter);
    };
    collect(node, prefix);
    return found;
}

const words = build(["car", "cart", "cat", "do", "dog"]);
console.log(suggest(words, "ca"));  // [ 'car', 'cart', 'cat' ]
console.log(suggest(words, "do"));  // [ 'do', 'dog' ]
console.log(suggest(words, "x"));  // []

// Time Complexity: O(K + M) - K steps to the prefix, then the M nodes below it
// Space Complexity: O(D) - the call stack, as deep as the longest completion
```

```python
# All stored words that start with a prefix
# helper: one node of a trie
class TrieNode:
    def __init__(self):
        self.children = {}  # letter -> next node
        self.end = False  # does a word stop here?

# helper: builds a trie from a list of words
def build(words):
    root = TrieNode()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.children:
                node.children[letter] = TrieNode()
            node = node.children[letter]
        node.end = True
    return root

def suggest(root, prefix):
    node = root
    for letter in prefix:
        # a missing child means that no word starts like this
        if letter not in node.children:
            return []
        node = node.children[letter]
    found = []

    def collect(node, text):
        if node.end:
            found.append(text)
        for letter, child in node.children.items():
            collect(child, text + letter)

    collect(node, prefix)
    return found

words = build(["car", "cart", "cat", "do", "dog"])
print(suggest(words, "ca"))  # ['car', 'cart', 'cat']
print(suggest(words, "do"))  # ['do', 'dog']
print(suggest(words, "x"))  # []

# Time Complexity: O(K + M) - K steps to the prefix, then the M nodes below it
# Space Complexity: O(D) - the call stack, as deep as the longest completion
```

> **Interactive animation:** `code 13-c1`

<a id="14-tries-deleting-a-word"></a>

#### Deleting a word

Removing the marker is enough to make a search fail, but dead nodes would stay and a prefix search would wrongly say "yes". So clean up on the way back:

1. Walk down to the last node. If a letter is missing or the node is not marked, the word is not stored: change nothing.
2. Remove the end marker.
3. Go back up. Remove a node if it has **no children** and is **not the end** of another word. Stop at the first node that is still needed; everything above it is needed too.

> **Diagram:** `tri-delete` — Remove a Node Only If No Other Word Needs It. Deleting "cart" removes only its t, because r ends "car". Deleting "car" removes only the marker, because t is still below it.

```javascript
// Delete a word and the nodes that only it used
// helper: one node of a trie
class TrieNode {
    constructor() {
        this.children = new Map(); // letter -> next node
        this.end = false; // does a word stop here?
    }
}

// helper: builds a trie from a list of words
function build(words) {
    const root = new TrieNode();
    for (const word of words) {
        let node = root;
        for (const letter of word) {
            if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
            node = node.children.get(letter);
        }
        node.end = true;
    }
    return root;
}

function remove(node, word, i = 0) {
    if (i === word.length) {
        node.end = false;
    } else {
        const child = node.children.get(word[i]);
        // a missing child means that the word is not stored
        if (!child) return false;
        // cut the child off if the call reports it as dead
        if (remove(child, word, i + 1)) node.children.delete(word[i]);
    }
    return node.children.size === 0 && !node.end;
}

const root = build(["car", "cart"]);
remove(root, "cart");
const r = root.children.get("c").children.get("a").children.get("r");
console.log(r.end, r.children.size);  // true 0

// Time Complexity: O(K) - one step per letter down, one back
// Space Complexity: O(K) - the call stack
```

```python
# Delete a word and the nodes that only it used
# helper: one node of a trie
class TrieNode:
    def __init__(self):
        self.children = {}  # letter -> next node
        self.end = False  # does a word stop here?

# helper: builds a trie from a list of words
def build(words):
    root = TrieNode()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.children:
                node.children[letter] = TrieNode()
            node = node.children[letter]
        node.end = True
    return root

def remove(node, word, i=0):
    if i == len(word):
        node.end = False
    else:
        child = node.children.get(word[i])
        # a missing child means that the word is not stored
        if not child:
            return False
        # cut the child off if the call reports it as dead
        if remove(child, word, i + 1):
            del node.children[word[i]]
    return len(node.children) == 0 and not node.end

root = build(["car", "cart"])
remove(root, "cart")
r = root.children["c"].children["a"].children["r"]
print(r.end, len(r.children))  # True 0

# Time Complexity: O(K) - one step per letter down, one back
# Space Complexity: O(K) - the call stack
```

> **Interactive animation:** `code 13-c2`

> **Analogy** 🚏
>
> **Picture it — signposts in a forest**
>
> At every crossing there is one signpost per letter. To reach "car" you follow the sign C, then A, then R. The first part of the way to "cat" is the same path, so nobody built it twice. If a sign is missing, the place does not exist, and you can turn around at once. A red flag at a crossing says "a word ends here": without the flag you only stand somewhere on the way to a longer word.
>
> On paper, draw the root as an empty circle, write one letter in each node, and draw a **double circle** where a word ends. For a search, put your finger on the root and move it one letter at a time.

<a id="14-tries-where-it-is-used-autocomplete"></a>

#### Where it is used: autocomplete

1. A search box or a phone keyboard stores its vocabulary in a trie. Each node stands for one typed letter.
2. When you type a letter, the program does not start again. It moves **one step** down from the node where it already stands.
3. Everything below that node is a possible completion. The program collects these words, or it reads the few most popular ones, if each node stores them in advance.
4. When no child fits the letter, there is nothing to suggest, and this is known at once.

- **Strength — Cost follows the word, not the collection.** With ten words or ten million, a lookup takes at most `K` steps.
- **Strength — Answers prefix questions.** A hash set would have to look at every stored word.
- **Strength — Shares common beginnings.** Repeated prefixes are stored once.
- **Weakness — Many small objects.** Each node has its own map or array. When words share little, a trie needs more memory than the plain strings.
- **Weakness — Only from the front.** Searching for an ending or for the middle of a word needs another structure, for example a second trie with the words reversed.

> **Tip**
>
> A trie also works for things that are not words: the digits of phone numbers, the parts of a file path, or the bits of a number, with only two children, 0 and 1.

### Implementation

<a id="14-tries-q1"></a>

#### Q1. Design a Trie

Build a data structure for words with three operations:

1. `insert(word)` stores a word.
2. `search(word)` returns `true` if exactly this word was stored.
3. `hasPrefix(prefix)` returns `true` if some stored word starts with `prefix`.

Words and prefixes consist of lowercase letters `a` to `z` and have at least one letter.

```text
insert("cart")       stored: cart
insert("dog")        stored: cart, dog
hasPrefix("car")     true      "cart" starts with it
search("car")        false     the path exists, but no word ends there
insert("car")        stored: cart, dog, car
search("car")        true
```

**How to think about it**

1. `insert` and `search` alone would be a job for a hash set. The third operation is the reason for a trie: a set of whole words knows nothing about beginnings.
2. The structure starts with only the **root**. All words branch out from it.
3. **Insert** must reuse what is there, because sharing is the point of a trie. Put `cats` into a trie that holds `cart`:
   1. `c`: the root has this child → step to it.
   2. `a`: exists below `c` → step to it.
   3. `t`: missing below `a` → create it, then step to it.
   4. `s`: missing below `t` → create it, then step to it.
   5. The word is finished → mark this node as an end.
4. **Search** is the same walk without creating anything. It has two ways to fail: a child is missing, or the walk arrives at a node without an end marker.
5. **Prefix search** is the same walk again, but arriving is enough. A node exists only because some word passes through it.

> **Diagram:** `tri-insert` — Reuse the Path, Then Grow a Branch. Insert "cats" next to "cart": c and a are reused, t and s are new, and s gets the end marker.

> **Diagram:** `tri-search-vs-prefix` — Same Walk, Different Last Check. With cart and dog stored, both walks for "car" reach r; search looks at the marker and says no, hasPrefix says yes.

<a id="14-tries-q1-a-hash-set-of-words"></a>

##### 1. A hash set of words **T(N × K), S(N × K)**

A set answers `search` directly. For `hasPrefix` it must look at all `N` stored words and compare up to `K` letters with each of them. This is the cost that the trie removes.

```javascript
// Approach: A hash set of words
class Trie {
    constructor() {
        this.words = new Set();
    }

    insert(word) {
        this.words.add(word);
    }

    search(word) {
        return this.words.has(word);
    }

    hasPrefix(prefix) {
        for (const word of this.words) {
            if (word.startsWith(prefix)) return true;
        }
        // every stored word had to be checked
        return false;
    }
}

const trie = new Trie();
trie.insert("cart");
trie.insert("dog");
console.log(trie.hasPrefix("car"), trie.search("car"));  // true false
trie.insert("car");
console.log(trie.search("car"));  // true

// Time Complexity: O(K) for insert and search, O(N * K) for hasPrefix - all N words are compared
// Space Complexity: O(N * K) - every word is stored completely
```

```python
# Approach: A hash set of words
class Trie:
    def __init__(self):
        self.words = set()

    def insert(self, word):
        self.words.add(word)

    def search(self, word):
        return word in self.words

    def has_prefix(self, prefix):
        for word in self.words:
            if word.startswith(prefix):
                return True
        # every stored word had to be checked
        return False

trie = Trie()
trie.insert("cart")
trie.insert("dog")
print(trie.has_prefix("car"), trie.search("car"))  # True False
trie.insert("car")
print(trie.search("car"))  # True

# Time Complexity: O(K) for insert and search, O(N * K) for has_prefix - all N words are compared
# Space Complexity: O(N * K) - every word is stored completely
```

<a id="14-tries-q1-a-trie-with-hash-maps"></a>

##### 2. A trie with hash maps **T(K), S(K)**

Each operation is one loop over the letters. The three methods differ in only two places: what happens when a child is missing, and what is checked at the end. The tests cover an empty trie, a stored word that is a prefix of another one, a word longer than any stored word, a prefix equal to a whole word, and the same word inserted twice.

```javascript
// Approach: A trie with hash maps
// helper: one node of a trie
class TrieNode {
    constructor() {
        this.children = new Map(); // letter -> next node
        this.end = false; // does a word stop here?
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    insert(word) {
        let node = this.root;
        for (const letter of word) {
            // reuse the node if it exists, otherwise create it
            if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
            node = node.children.get(letter);
        }
        node.end = true;
    }

    search(word) {
        let node = this.root;
        for (const letter of word) {
            if (!node.children.has(letter)) return false;
            node = node.children.get(letter);
        }
        // the path exists, but does a word stop here?
        return node.end;
    }

    hasPrefix(prefix) {
        let node = this.root;
        for (const letter of prefix) {
            if (!node.children.has(letter)) return false;
            node = node.children.get(letter);
        }
        // the path exists only because a word uses it
        return true;
    }
}

const trie = new Trie();
trie.insert("cart");
trie.insert("dog");
console.log(trie.hasPrefix("car"), trie.search("car"));  // true false
trie.insert("car");
trie.insert("car");
console.log(trie.search("car"), trie.search("cart"));  // true true
console.log(trie.search("carts"), trie.hasPrefix("carts"));  // false false
console.log(trie.hasPrefix("dog"), trie.hasPrefix("og"));  // true false
console.log(new Trie().search("a"), new Trie().hasPrefix("a"));  // false false

// Time Complexity: O(K) per operation - one step for each letter
// Space Complexity: O(K) for insert if no letter is shared, O(1) for search and hasPrefix
```

```python
# Approach: A trie with hash maps
# helper: one node of a trie
class TrieNode:
    def __init__(self):
        self.children = {}  # letter -> next node
        self.end = False  # does a word stop here?

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for letter in word:
            # reuse the node if it exists, otherwise create it
            if letter not in node.children:
                node.children[letter] = TrieNode()
            node = node.children[letter]
        node.end = True

    def search(self, word):
        node = self.root
        for letter in word:
            if letter not in node.children:
                return False
            node = node.children[letter]
        # the path exists, but does a word stop here?
        return node.end

    def has_prefix(self, prefix):
        node = self.root
        for letter in prefix:
            if letter not in node.children:
                return False
            node = node.children[letter]
        # the path exists only because a word uses it
        return True

trie = Trie()
trie.insert("cart")
trie.insert("dog")
print(trie.has_prefix("car"), trie.search("car"))  # True False
trie.insert("car")
trie.insert("car")
print(trie.search("car"), trie.search("cart"))  # True True
print(trie.search("carts"), trie.has_prefix("carts"))  # False False
print(trie.has_prefix("dog"), trie.has_prefix("og"))  # True False
print(Trie().search("a"), Trie().has_prefix("a"))  # False False

# Time Complexity: O(K) per operation - one step for each letter
# Space Complexity: O(K) for insert if no letter is shared, O(1) for search and has_prefix
```

> **Tip**
>
> `search` and `hasPrefix` repeat the same loop. In real code, move it into a helper `walk(text)` that returns the last node or `null`. Then `search` is "node found **and** `node.end`", and `hasPrefix` is "node found".

> **Warning**
>
> The end marker belongs to the **last** node only, so set it after the loop. If you set it inside the loop, every prefix becomes a word, and `search("ca")` returns `true`.

> **Interactive animation:** `code 13-q1`

<a id="14-tries-q2"></a>

#### Q2. Compressed Trie (Radix Tree)

Build a trie that needs far fewer nodes. Support `insert`, `has` and `startsWith`.

**How it works**

1. In a normal trie, a long word makes a chain of nodes with one child each. A compressed trie puts the whole chain on **one edge**.
2. Two edges of the same node never start with the same character. So the first character is enough to choose the edge.
3. **Insert**: compare the rest of the word with the text on the edge. If only a part matches, **split** the edge there with a new node in the middle.
4. A split adds one node, and the rest of the word adds one more. So `W` words need at most `2W` nodes and the root, however long the words are.
5. Routers and some databases use radix trees to find the longest matching prefix.

<a id="14-tries-q2-whole-pieces-of-text-on-the-edges"></a>

##### 1. Whole Pieces of Text on the Edges **T(L) per word, S(W) nodes for W words**

```javascript
class RadixNode {
    constructor(isWord = false) {
        this.isWord = isWord;
        this.edges = new Map(); // first character -> { text, node }
    }
}

const commonLength = (a, b) => {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
};

class RadixTree {
    constructor() {
        this.root = new RadixNode();
    }
    insert(word) {
        let node = this.root, rest = word;
        while (rest !== "") {
            const edge = node.edges.get(rest[0]);
            if (!edge) {
                node.edges.set(rest[0], { text: rest, node: new RadixNode(true) });
                return;
            }
            const length = commonLength(rest, edge.text);
            if (length < edge.text.length) { // split the edge
                const middle = new RadixNode();
                middle.edges.set(edge.text[length], { text: edge.text.slice(length), node: edge.node });
                edge.text = edge.text.slice(0, length);
                edge.node = middle;
            }
            node = edge.node;
            rest = rest.slice(length);
        }
        node.isWord = true;
    }
    has(word) {
        let node = this.root, rest = word;
        while (rest !== "") {
            const edge = node.edges.get(rest[0]);
            if (!edge || !rest.startsWith(edge.text)) return false;
            node = edge.node;
            rest = rest.slice(edge.text.length);
        }
        return node.isWord;
    }
    startsWith(prefix) {
        let node = this.root, rest = prefix;
        while (rest !== "") {
            const edge = node.edges.get(rest[0]);
            if (!edge) return false;
            if (edge.text.startsWith(rest)) return true; // the prefix ends on this edge
            if (!rest.startsWith(edge.text)) return false;
            node = edge.node;
            rest = rest.slice(edge.text.length);
        }
        return true;
    }
    countNodes(node = this.root) {
        let count = 1;
        for (const edge of node.edges.values()) count += this.countNodes(edge.node);
        return count;
    }
}

const tree = new RadixTree();
["romane", "romanus", "romulus", "rom"].forEach((word) => tree.insert(word));
console.log([...tree.root.edges.values()].map((edge) => edge.text).join(" "), tree.countNodes());  // rom 6
console.log(tree.has("romanus"), tree.has("roman"), tree.has("rom"));  // true false true
console.log(tree.startsWith("roma"), tree.startsWith("romx"));  // true false
```

```python
class RadixNode:
    def __init__(self, is_word=False):
        self.is_word = is_word
        self.edges = {}  # first character -> [text, node]

def common_length(a, b):
    i = 0
    while i < len(a) and i < len(b) and a[i] == b[i]:
        i += 1
    return i

class RadixTree:
    def __init__(self):
        self.root = RadixNode()

    def insert(self, word):
        node, rest = self.root, word
        while rest:
            edge = node.edges.get(rest[0])
            if edge is None:
                node.edges[rest[0]] = [rest, RadixNode(True)]
                return
            text, below = edge
            length = common_length(rest, text)
            if length < len(text):  # split the edge
                middle = RadixNode()
                middle.edges[text[length]] = [text[length:], below]
                edge[0], edge[1] = text[:length], middle
            node = edge[1]
            rest = rest[length:]
        node.is_word = True

    def has(self, word):
        node, rest = self.root, word
        while rest:
            edge = node.edges.get(rest[0])
            if edge is None or not rest.startswith(edge[0]):
                return False
            node = edge[1]
            rest = rest[len(edge[0]):]
        return node.is_word

    def starts_with(self, prefix):
        node, rest = self.root, prefix
        while rest:
            edge = node.edges.get(rest[0])
            if edge is None:
                return False
            if edge[0].startswith(rest):
                return True  # the prefix ends on this edge
            if not rest.startswith(edge[0]):
                return False
            node = edge[1]
            rest = rest[len(edge[0]):]
        return True

    def count_nodes(self):
        def walk(node):
            return 1 + sum(walk(below) for text, below in node.edges.values())
        return walk(self.root)

tree = RadixTree()
for word in ["romane", "romanus", "romulus", "rom"]:
    tree.insert(word)
print(*[text for text, node in tree.root.edges.values()], tree.count_nodes())  # rom 6
print(tree.has("romanus"), tree.has("roman"), tree.has("rom"))  # True False True
print(tree.starts_with("roma"), tree.starts_with("romx"))  # True False
```

> **Interactive animation:** `code n29-run`

<a id="14-tries-q3"></a>

#### Q3. Binary Trie

Store numbers bit by bit in a trie. Support `insert`, `remove` and `maxXor(x)`, the largest XOR of `x` with a stored number.

**How it works**

1. Every number is a "word" of `B` bits, from the highest bit to the lowest. All numbers get the same length, so shorter ones start with zeros.
2. Each node counts how many numbers pass through it. Removing a number only lowers these counts.
3. XOR gives 1 where two bits are **different**. So at every level, `maxXor` prefers the child with the opposite bit, if a number is stored there.
4. Starting with the highest bit is right, because one higher bit is worth more than all lower bits together.

<a id="14-tries-q3-two-children-bit-0-and-bit-1"></a>

##### 1. Two Children: Bit 0 and Bit 1 **T(B) per number with B bits, S(N × B)**

```javascript
class BinaryTrie {
    constructor(bits = 30) {
        this.bits = bits; // up to 30 keeps the JavaScript bit operators safe
        this.root = { child: [null, null], count: 0 };
    }
    insert(number) {
        let node = this.root;
        node.count++;
        for (let b = this.bits - 1; b >= 0; b--) {
            const bit = (number >> b) & 1;
            node.child[bit] ??= { child: [null, null], count: 0 };
            node = node.child[bit];
            node.count++;
        }
    }
    // the number must be stored
    remove(number) {
        let node = this.root;
        node.count--;
        for (let b = this.bits - 1; b >= 0; b--) {
            node = node.child[(number >> b) & 1];
            node.count--;
        }
    }
    maxXor(number) {
        if (this.root.count === 0) return null;
        let node = this.root, result = 0;
        for (let b = this.bits - 1; b >= 0; b--) {
            const bit = (number >> b) & 1;
            if (node.child[1 - bit]?.count > 0) { // a different bit gives a 1
                result |= 1 << b;
                node = node.child[1 - bit];
            } else {
                node = node.child[bit];
            }
        }
        return result;
    }
}

const trie = new BinaryTrie(5);
[3, 10, 5, 25, 2, 8].forEach((number) => trie.insert(number));
console.log(trie.maxXor(5));  // 28
trie.remove(25);
console.log(trie.maxXor(5));  // 15
```

```python
class TrieNode:
    def __init__(self):
        self.child = [None, None]
        self.count = 0

class BinaryTrie:
    def __init__(self, bits=30):
        self.bits = bits
        self.root = TrieNode()

    def insert(self, number):
        node = self.root
        node.count += 1
        for b in range(self.bits - 1, -1, -1):
            bit = (number >> b) & 1
            if node.child[bit] is None:
                node.child[bit] = TrieNode()
            node = node.child[bit]
            node.count += 1

    # the number must be stored
    def remove(self, number):
        node = self.root
        node.count -= 1
        for b in range(self.bits - 1, -1, -1):
            node = node.child[(number >> b) & 1]
            node.count -= 1

    def max_xor(self, number):
        if self.root.count == 0:
            return None
        node, result = self.root, 0
        for b in range(self.bits - 1, -1, -1):
            bit = (number >> b) & 1
            other = node.child[1 - bit]
            if other and other.count > 0:  # a different bit gives a 1
                result |= 1 << b
                node = other
            else:
                node = node.child[bit]
        return result

trie = BinaryTrie(5)
for number in [3, 10, 5, 25, 2, 8]:
    trie.insert(number)
print(trie.max_xor(5))  # 28
trie.remove(25)
print(trie.max_xor(5))  # 15
```

> **Interactive animation:** `code n30-run`

### Operations and Transformations

<a id="14-tries-op1"></a>

#### Q1. Insert and Search Words with Wildcards

Build a data structure with two operations:

1. `insert(word)` stores a word of lowercase letters.
2. `search(word)` returns `true` if a stored word matches. The search word may contain the wildcard `.`, which stands for **exactly one** letter, whichever it is.

```text
insert("bat")
insert("cold")
search("ba.")     true      "bat"
search("c.l")     false     "col" is only the beginning of "cold"
insert("cot")
search(".ot")     true      "cot"
```

**How to think about it**

1. Insert and search by letters: that is the trie of Q1 of Implementation, and `insert` can stay exactly as it is. Only `search` changes.
2. What does `.` mean while you stand on a node? Any letter fits, so **every child** is a possible next step.
3. With a normal letter there is one way to go. With `.` the search splits: try each child with the **rest** of the word. If one of them succeeds, the answer is `true`. If all fail, it is `false`.
4. "Try each possibility with the rest" is recursion. Which information does a call need? The **node** where it continues, otherwise it would start again at the root, and the **position** in the word. Do not pass the remaining text itself: cutting a string copies it, which costs `O(K)` for each call.
5. The end check stays: `c.l` finds the path `c → o → l`, but no word ends there.

> **Diagram:** `tri-wildcard` — A Dot Tries Every Child, a Letter Tries One. Search ".ot" with bat, cold and cot stored: the branch b has no o and stops; the branch c finds o, then t with an end marker.

<a id="14-tries-op1-compare-with-every-stored-word"></a>

##### 1. Compare with every stored word **T(N × K), S(N × K)**

Keep a list. A stored word matches if it has the same length and every letter is equal or matched by a dot. Simple, and quite acceptable for a few words, but each search looks at all of them.

```javascript
// Approach: Compare with every stored word
class WordSearch {
    constructor() {
        this.words = [];
    }

    insert(word) {
        this.words.push(word);
    }

    search(pattern) {
        for (const word of this.words) {
            if (this.matches(word, pattern)) return true;
        }
        return false;
    }

    matches(word, pattern) {
        if (word.length !== pattern.length) return false;
        for (let i = 0; i < word.length; i++) {
            // a dot fits every letter
            if (pattern[i] !== "." && pattern[i] !== word[i]) return false;
        }
        return true;
    }
}

const store = new WordSearch();
store.insert("bat");
store.insert("cold");
console.log(store.search("ba."), store.search("c.l"));  // true false
store.insert("cot");
console.log(store.search(".ot"));  // true

// Time Complexity: O(N * K) per search - every word may be compared
// Space Complexity: O(N * K) - all words are stored completely
```

```python
# Approach: Compare with every stored word
class WordSearch:
    def __init__(self):
        self.words = []

    def insert(self, word):
        self.words.append(word)

    def search(self, pattern):
        for word in self.words:
            if self.matches(word, pattern):
                return True
        return False

    def matches(self, word, pattern):
        if len(word) != len(pattern):
            return False
        for i in range(len(word)):
            # a dot fits every letter
            if pattern[i] != "." and pattern[i] != word[i]:
                return False
        return True

store = WordSearch()
store.insert("bat")
store.insert("cold")
print(store.search("ba."), store.search("c.l"))  # True False
store.insert("cot")
print(store.search(".ot"))  # True

# Time Complexity: O(N * K) per search - every word may be compared
# Space Complexity: O(N * K) - all words are stored completely
```

<a id="14-tries-op1-a-trie-with-a-branching-search"></a>

##### 2. A trie with a branching search **T(K) or T(26^K), S(K)**

`matches(node, i)` answers: does a stored word continue from `node` with `word[i]` and everything after it?

1. Loop over the letters as long as they are normal: step to the child, or return `false` if it is missing.
2. At a dot, call `matches(child, i + 1)` for each child. Return `true` at the first success, `false` if there was none. The loop does not continue after a dot, because the recursive calls handle the rest.
3. After the last letter return the end marker.

```text
search(".ot")     stored: bat, cold, cot
matches(root, 0)  "." → try each child
  child b:  matches(b, 1)   o: missing → false
  child c:  matches(c, 1)   o: found    t: found    end marker: yes → true
one success is enough, so the whole search returns true
```

```javascript
// Approach: A trie with a branching search
// helper: one node of a trie
class TrieNode {
    constructor() {
        this.children = new Map(); // letter -> next node
        this.end = false; // does a word stop here?
    }
}

class WordSearch {
    constructor() {
        this.root = new TrieNode();
    }

    insert(word) {
        let node = this.root;
        for (const letter of word) {
            if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
            node = node.children.get(letter);
        }
        node.end = true;
    }

    search(word) {
        return this.matches(this.root, word, 0);
    }

    matches(node, word, start) {
        for (let i = start; i < word.length; i++) {
            if (word[i] === ".") {
                // any letter fits: try the rest of the word below each child
                for (const child of node.children.values()) {
                    if (this.matches(child, word, i + 1)) return true;
                }
                return false;
            }
            if (!node.children.has(word[i])) return false;
            node = node.children.get(word[i]);
        }
        return node.end;
    }
}

const store = new WordSearch();
console.log(store.search("."));  // false
store.insert("bat");
store.insert("cold");
console.log(store.search("ba."), store.search("c.l"));  // true false
store.insert("cot");
console.log(store.search(".ot"), store.search("cot"));  // true true
console.log(store.search("..."), store.search("....."));  // true false
console.log(store.search("..x"), store.search("b..."));  // false false

// Time Complexity: insert O(K); search O(K) without dots, O(26^K) at worst - up to 26 branches per dot
// Space Complexity: insert O(K); search O(1) without dots, O(K) with dots for the call stack
```

```python
# Approach: A trie with a branching search
# helper: one node of a trie
class TrieNode:
    def __init__(self):
        self.children = {}  # letter -> next node
        self.end = False  # does a word stop here?

class WordSearch:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for letter in word:
            if letter not in node.children:
                node.children[letter] = TrieNode()
            node = node.children[letter]
        node.end = True

    def search(self, word):
        return self.matches(self.root, word, 0)

    def matches(self, node, word, start):
        for i in range(start, len(word)):
            if word[i] == ".":
                # any letter fits: try the rest of the word below each child
                for child in node.children.values():
                    if self.matches(child, word, i + 1):
                        return True
                return False
            if word[i] not in node.children:
                return False
            node = node.children[word[i]]
        return node.end

store = WordSearch()
print(store.search("."))  # False
store.insert("bat")
store.insert("cold")
print(store.search("ba."), store.search("c.l"))  # True False
store.insert("cot")
print(store.search(".ot"), store.search("cot"))  # True True
print(store.search("..."), store.search("....."))  # True False
print(store.search("..x"), store.search("b..."))  # False False

# Time Complexity: insert O(K); search O(K) without dots, O(26^K) at worst - up to 26 branches per dot
# Space Complexity: insert O(K); search O(1) without dots, O(K) with dots for the call stack
```

**Where does `26^K` come from?** The first dot can open 26 branches, each of them 26 more at the second dot, and so on. The branches **multiply**: `26 × 26 × …`, so the cost is `26^K` and not `26 × K`. In practice there is a second limit: a search never visits a node twice, so it can never cost more than the number of nodes in the trie. The worst case needs a trie that is almost full and a word made of dots that fails only at the end.

> **Interview**
>
> Ask what the wildcard means before you start. Here `.` is exactly one letter. In other tasks `*` means "any number of letters, also none", and then each `*` has two options: stop here, or swallow one more letter.

> **Tip**
>
> Without recursion: keep a **set of current nodes**, at first only the root. For a letter, replace each node by its child for that letter; for a dot, replace each node by all of its children. At the end check whether one of the nodes has an end marker.

> **Interactive animation:** `code 13-q2`

---

<a id="unit-4"></a>

## Unit 4 — Graphs, Sets and Range Structures

Graphs with their traversals, union-find for groups that merge, and four structures that answer questions about ranges.

---

<a id="15-graphs"></a>

## 15. Graphs

### Theory

- **Visit everything** `O(N + E)` <!-- great -->
- **Extra space** `O(N)` <!-- good -->
- **Union-Find step** `almost O(1)` <!-- great -->

A **graph** is a set of **nodes** (also called vertices) joined by **edges**. The nodes are things, the edges are the relationships between them: people and friendships, cities and roads, words and one-letter changes. In this topic `N` counts the nodes and `E` counts the edges.

Four words come back in every problem:

1. **Neighbour (adjacent node)**: two nodes are neighbours when one edge joins them directly.
2. **Degree**: how many edges touch a node. In a directed graph you count two numbers: the **in-degree** (arrows coming in) and the **out-degree** (arrows going out).
3. **Path**: a walk from node to node along the edges.
4. **Connected component**: a group of nodes that can all reach each other. A graph may consist of several separate components.

And these rules hold for every algorithm that walks through a graph:

1. **There is no root and no natural end.** A tree always stops at its leaves. A graph can lead you back to where you started, so you must **remember where you have been**.
2. **Mark a node the moment you reach it**, before you look at its neighbours. Then no node is ever handled twice.
3. **One start reaches one component.** If the graph may have several, start again from every node that is still unmarked.
4. **The invariant**: every marked node is reachable from the start, and every edge that leaves the finished area leads to a node that is still waiting. When nothing is waiting, everything reachable has been found.

<a id="15-graphs-three-properties-to-check-first"></a>

#### Three properties to check first

1. **Directed or undirected.** In an undirected graph an edge works both ways: friendship. In a directed graph it has an arrow: "course 0 comes before course 1" does not allow the reverse.
2. **Weighted or unweighted.** A weight is a number on an edge, such as a distance, a time or a price. Without weights, every step costs the same.
3. **Cyclic or acyclic.** A cycle is a path that leaves a node and returns to it. A directed graph without cycles is called a **DAG** (directed acyclic graph). It has a clear "before and after", so its nodes can be put in order.

> **Diagram:** `gr-kinds` — Three Questions Before You Choose an Algorithm. The same four nodes drawn three times: with arrows (0→1, 0→2, 1→3, 2→3), with weights (4, 1, 2, 7), and with the cycle 0-1-2 marked.

<a id="15-graphs-three-ways-to-store-a-graph"></a>

#### Three ways to store a graph

Sometimes the graph is given as linked node objects, sometimes as a plain list of edges. In the second case, build your own representation first.

1. **Adjacency list**: for each node, the list of its neighbours. Use an array of lists when the nodes are `0` to `N - 1`, and a hash map when they are words or other keys. It needs `O(N + E)` space and gives you all neighbours of a node at once. This is the normal choice, above all for **sparse** graphs (few edges).
2. **Adjacency matrix**: a table where `matrix[i][j]` tells whether an edge runs from `i` to `j`. It always needs `O(N^2)` space, and listing the neighbours of one node costs `O(N)`. In return, "is there an edge between `i` and `j`?" takes `O(1)`. Choose it for **dense** graphs or when you ask that question all the time.
3. **Node objects**: each node holds its value and a list of references to its neighbours. You get this form when the input is "a reference to one node".

> **Diagram:** `gr-store` — One Graph, Two Ways to Store It. Edges 0-1, 0-2, 1-3, 2-3, 3-4. The list keeps 10 entries, two for each edge; the matrix keeps 25 cells, and 15 of them are 0.

```javascript
// The same five edges as a list, as a matrix and as node objects
class GraphNode {
    constructor(val) {
        this.val = val;
        this.neighbors = [];
    }
}

function store(n, edges) {
    const list = Array.from({ length: n }, () => []);
    const matrix = Array.from({ length: n }, () => Array(n).fill(0));
    const nodes = Array.from({ length: n }, (_, i) => new GraphNode(i));
    for (const [a, b] of edges) {
        // undirected: write each edge down in both directions
        list[a].push(b);
        list[b].push(a);
        matrix[a][b] = 1;
        matrix[b][a] = 1;
        nodes[a].neighbors.push(nodes[b]);
        nodes[b].neighbors.push(nodes[a]);
    }
    return [list, matrix, nodes];
}

const [list, matrix, nodes] = store(5, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]);
console.log(list);  // [ [ 1, 2 ], [ 0, 3 ], [ 0, 3 ], [ 1, 2, 4 ], [ 3 ] ]
console.log(matrix[3]);  // [ 0, 1, 1, 0, 1 ]
console.log(nodes[3].neighbors.map((node) => node.val));  // [ 1, 2, 4 ]
```

```python
# The same five edges as a list, as a matrix and as node objects
class GraphNode:
    def __init__(self, val):
        self.val = val
        self.neighbors = []

def store(n, edges):
    adjacency = [[] for _ in range(n)]
    matrix = [[0] * n for _ in range(n)]
    nodes = [GraphNode(i) for i in range(n)]
    for a, b in edges:
        # undirected: write each edge down in both directions
        adjacency[a].append(b)
        adjacency[b].append(a)
        matrix[a][b] = 1
        matrix[b][a] = 1
        nodes[a].neighbors.append(nodes[b])
        nodes[b].neighbors.append(nodes[a])
    return adjacency, matrix, nodes

adjacency, matrix, nodes = store(5, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]])
print(adjacency)  # [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
print(matrix[3])  # [0, 1, 1, 0, 1]
print([node.val for node in nodes[3].neighbors])  # [1, 2, 4]
```

<a id="15-graphs-depth-first-search-follow-one-path-to-its-end"></a>

#### Depth-first search: follow one path to its end

**DFS** goes from a node to its first unvisited neighbour, then on from there, and only comes back when there is nowhere new to go. The recursion remembers the way back. Use it when you need **every** node of a component, or when the answer of a node is built from the answers of its neighbours.

```javascript
// Depth-first search on an adjacency list
function dfs(node, graph, visited) {
    // mark first, so that a cycle cannot bring us back here
    visited.add(node);
    for (const neighbour of graph[node]) {
        if (!visited.has(neighbour)) dfs(neighbour, graph, visited);
    }
    return [...visited];
}

console.log(dfs(0, [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]], new Set()));  // [ 0, 1, 3, 2, 4 ]
```

```python
# Depth-first search on an adjacency list
def dfs(node, graph, visited):
    # mark first, so that a cycle cannot bring us back here
    visited[node] = True
    for neighbour in graph[node]:
        if neighbour not in visited:
            dfs(neighbour, graph, visited)
    return list(visited)

# a dict is used as a set that remembers the order of insertion
print(dfs(0, [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]], {}))  # [0, 1, 3, 2, 4]
```

> **Interactive animation:** `code 14-c1`

<a id="15-graphs-breadth-first-search-spread-out-in-rings"></a>

#### Breadth-first search: spread out in rings

**BFS** handles the start, then everything one step away, then everything two steps away. A **queue** (first in, first out) produces this order. When you process the queue one full ring at a time, it is called **level-order traversal**, just as on trees, and the number of the ring is the distance from the start.

```javascript
// Breadth-first search with a queue
function bfs(start, graph) {
    const visited = new Set([start]);
    const queue = [start];
    const order = [];
    while (queue.length > 0) {
        const node = queue.shift();
        order.push(node);
        for (const neighbour of graph[node]) {
            if (!visited.has(neighbour)) {
                // mark when it enters the queue, not when it leaves
                visited.add(neighbour);
                queue.push(neighbour);
            }
        }
    }
    return order;
}

console.log(bfs(0, [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]));  // [ 0, 1, 2, 3, 4 ]
```

```python
# Breadth-first search with a queue
from collections import deque

def bfs(start, graph):
    visited = {start}
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbour in graph[node]:
            if neighbour not in visited:
                # mark when it enters the queue, not when it leaves
                visited.add(neighbour)
                queue.append(neighbour)
    return order

print(bfs(0, [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]))  # [0, 1, 2, 3, 4]
```

> **Interactive animation:** `code 14-c2`

> **Diagram:** `gr-dfs-bfs` — DFS Goes Deep, BFS Goes Wide. On the same graph DFS visits 0, 1, 3, 2, 4 and BFS visits 0, 1, 2, 3, 4 in rings at distance 0, 1, 2 and 3.

**What both cost, and why:**

1. **Time `O(N + E)`.** Each node is entered once. Each edge is looked at once from each end, so at most `2E` looks. The two parts are added, not multiplied, because all neighbour lists **together** have length `2E`.
2. **Space `O(N)`.** DFS can be `N` calls deep when the graph is one long chain. BFS keeps the waiting nodes in its queue. Both also store up to `N` marks.

> **Warning**
>
> Some versions of BFS mark a node only when it **leaves** the queue. The result is still right, but the same node can be queued once for each of its edges, so the queue grows to `O(E)`. Mark on entry and each node is queued at most once.

> **Tip**
>
> Deep recursion has limits: Python stops at about 1,000 nested calls by default, and JavaScript at roughly 10,000. For large inputs use BFS, or DFS with your own stack. Also note that `queue.shift()` in JavaScript can cost `O(N)` on a long array. The solutions below collect the next ring in a new array instead, which avoids it.

<a id="15-graphs-a-matrix-is-a-graph-in-disguise"></a>

#### A matrix is a graph in disguise

1. Each **cell is a node**. Two cells that share a side are joined by an edge. Nobody gives you an adjacency list, and you do not need one, because the neighbours can be computed.
2. Write the four moves once, as **direction vectors**: up `(-1, 0)`, down `(1, 0)`, left `(0, -1)`, right `(0, 1)`. The neighbour of `(r, c)` in direction `(dr, dc)` is `(r + dr, c + dc)`.
3. Check the **bounds** before you read the neighbour: `0 <= r < rows` and `0 <= c < cols`.
4. An `M × N` matrix has `M × N` nodes and fewer than `2 × M × N` edges, so a full traversal costs `O(M × N)`.

> **Diagram:** `gr-matrix` — Four Direction Vectors Replace the Adjacency List. From cell (1, 1): up gives (0, 1), down (2, 1), left (1, 0), right (1, 2). From the corner (0, 0) only down and right stay inside.

> **Analogy** 🗺️
>
> **Picture it — exploring a cave system with chalk**
>
> The caves are nodes and the tunnels are edges. You draw a cross on the wall of each cave as you enter it. A DFS explorer takes the first tunnel without a cross behind it and walks on until every tunnel leads to a cross, then goes back one cave and tries the next tunnel. A BFS team sends people into all tunnels at the same time, so the caves are reached in order of distance. Without chalk, both would walk in circles forever.
>
> On paper, draw the circles and lines first, even for a grid or a list of words. Put a cross on each visited node, and keep the waiting nodes in a row beside the drawing: take them from the right end for DFS, from the left end for BFS.

<a id="15-graphs-where-it-is-used-social-networks"></a>

#### Where it is used: social networks

1. A professional network stores each **member as a node** and each **connection as an undirected edge**. "Follows" on other platforms is a directed edge.
2. **Suggesting contacts** is a BFS that stops at ring 2: people who are not connected to you but share a contact with you. The more shared contacts, the better the suggestion.
3. "You are three steps away from this person" is the BFS level at which that person is found.
4. **Groups and communities** are parts of the graph with many edges inside and few to the outside. In the simplest form they are the connected components.

> **Diagram:** `gr-social` — Contact Suggestions Are the Second BFS Ring. Ada knows Ben and Cleo; both know Dev, only Cleo knows Eli. Dev is suggested first with 2 shared contacts, Eli has 1.

<a id="15-graphs-graph-fundamentals"></a>

#### Graph Fundamentals

- A collection of vertices (nodes, `V`) and edges (connections, `E`).
- Types: Directed vs Undirected, Weighted vs Unweighted, Cyclic vs Acyclic.

> **Diagram:** `dm52-graph-intro` — Graph Structure — Vertices (Nodes) & Edges (Connections).

<a id="15-graphs-graph-representations"></a>

#### Graph Representations

1. **Adjacency Matrix**: 2D array of size `V × V`. Build time: `O(V2 + E)` (`O(V2)` for simple graphs due to zero-initialization), Space: `O(V2)`, Edge lookup: `O(1)`, Neighbor iteration for one vertex: `O(V)`.
2. **Adjacency List**: Array of `V` lists storing neighbors of each vertex. Build time: `O(V + E)`, Space: `O(V + E)` (`2E` entries for undirected, `E` for directed), Edge lookup: `O(deg(u))`, optimal for sparse graphs.

> **Diagram:** `dm65-graph-repr-1` — Sample 6-Vertex Undirected Graph (For Adjacency Representation).

<a id="15-graphs-dfs-directed-cycle-detection"></a>

#### DFS & Directed Cycle Detection

1. **Depth-First Search (DFS)**: Visits every reachable vertex and edge once in `O(V + E)` time using `O(V)` auxiliary space for the `visited` array and up to `O(V)` recursion call-stack depth (`O(V + E)` total space if building the adjacency list).
2. **Cycle Detection in Directed Graphs**: Solvable in `O(V + E)` time and `O(V)` auxiliary space (beyond the adjacency list) either via DFS with `visited` + path `recursionStack` arrays or via Kahn's Algorithm (in-degree tracking with an `O(1)` FIFO queue).

> **Diagram:** `th-cycle-states` — Directed Cycle — Three States of a Node.

- **Strength — One model for many problems.** Grids, words, courses and friendships all become the same traversal once you name the nodes and the edges.
- **Strength — Linear cost.** DFS, BFS and topological sort touch each node and each edge a constant number of times.
- **Weakness — Easy to loop forever.** One forgotten mark turns a cycle into endless work.
- **Weakness — The graph can be large.** `N` nodes can have about `N^2 / 2` edges, so `O(N + E)` may really mean `O(N^2)`.

> **Warning**
>
> BFS finds the path with the **fewest edges**. That is the shortest path only when all edges cost the same. As soon as the edges have different weights, you need Dijkstra.

### Implementation

<a id="15-graphs-q1"></a>

#### Q1. Store a Graph

<a id="15-graphs-q1-adjacency-matrix"></a>

##### 1. Adjacency Matrix **T(V^2 + E), S(V^2)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * Creates a graph representation using an adjacency matrix.
 * @param {number[][]} edges - A list of edges, where each edge is [u, v].
 * @param {number} numVertices - The total number of vertices in the graph (1-based).
 * @returns {number[][]} - The adjacency matrix.
 * Time: O(V^2 + E) to initialize the (V + 1) x (V + 1) matrix and insert E edges. Querying for an edge is O(1).
 * Space: O(V*V) where V is the number of vertices.
 */
function createGraphAdjacencyMatrix(edges, numVertices) {
  // Initialize an (n+1)x(n+1) matrix with zeros for 1-based indexing.
  const graph = Array(numVertices + 1).fill(0).map(() => Array(numVertices + 1).fill(0));

  // Iterate through each edge provided.
  for (let i = 0; i < edges.length; i++) {
    // Get the two vertices of the current edge.
    const u = edges[i][0];
    const v = edges[i][1];

    // For an un-directed graph, mark the connection in both directions.
    graph[u][v] = 1; // Edge from u to v
    graph[v][u] = 1; // Edge from v to u
  }

  return graph;
}

// Example usage:
const edges = [[1, 3], [1, 2], [3, 4], [3, 5], [2, 5], [4, 5], [4, 6]];
const n = 6;

console.log(createGraphAdjacencyMatrix(edges, n)[3]);  // [ 0, 1, 0, 0, 1, 1, 0 ]

// Time Complexity : O(V^2 + E)
// Time Complexity Explanation : Allocating and zero-filling the (numVertices + 1) x (numVertices + 1) 2D array via Array.fill().map() takes O(V^2) time, followed by an O(E) loop over edges.
// Space Complexity : O(V^2)
// Space Complexity Explanation : Stores and returns the (numVertices + 1) x (numVertices + 1) adjacency matrix graph (O(V^2) output space, O(1) extra auxiliary space).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def create_adjacency_matrix(edges, size):
    # nodes are 1 to size, so row 0 and column 0 stay empty
    graph = [[0] * (size + 1) for _ in range(size + 1)]
    for u, v in edges:
        graph[u][v] = 1
        graph[v][u] = 1  # undirected: mark both directions
    return graph

graph = create_adjacency_matrix([[1, 3], [1, 2], [3, 4], [3, 5], [2, 5], [4, 5], [4, 6]], 6)
print(graph[3])  # [0, 1, 0, 0, 1, 1, 0]
print(graph[1][3], graph[1][6])  # 1 0

# Time Complexity : O(V^2 + E)
# Space Complexity : O(V^2)
```

<a id="15-graphs-q1-adjacency-list"></a>

##### 2. Adjacency List **T(V + E), S(V + E)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * Represents a pair for weighted graphs.
 * @param {number} neighbor - The adjacent vertex.
 * @param {number} weight - The weight of the edge.
 */
class Pair {
  constructor(neighbor, weight) {
    this.neighbor = neighbor;
    this.weight = weight;
  }
}

/**
 * Creates a graph representation using an adjacency list.
 * @param {number[][]} edges - A list of edges, where each edge is [u, v, weight].
 * @param {number} numVertices - The total number of vertices in the graph (1-based).
 * @returns {Array<Array<Pair>>} - The adjacency list.
 * Time: O(V + E)
 * Space: O(V + E)
 */
function createGraphAdjacencyList(edges, numVertices) {
  // Initialize an array of empty lists. Size is n+1 for 1-based indexing.
  const graph = Array(numVertices + 1).fill(null).map(() => []);

  // Iterate through all edges to build the list.
  for (let i = 0; i < edges.length; i++) {
    // Extract vertices and weight from the edge info.
    const u = edges[i][0];
    const v = edges[i][1];
    const weight = edges[i][2];

    // For an un-directed graph, add an edge from u to v and from v to u.
    graph[u].push(new Pair(v, weight));
    graph[v].push(new Pair(u, weight));
  }
  return graph;
}

// Example usage:
const weightedEdges = [[1, 2, 5], [1, 3, 7], [3, 4, 9]];
const numNodes = 4;
const adjList = createGraphAdjacencyList(weightedEdges, numNodes);

console.log(adjList[1].map((p) => [p.neighbor, p.weight]));  // [ [ 2, 5 ], [ 3, 7 ] ]

// Time Complexity : O(V + E)
// Time Complexity Explanation : Creates numVertices + 1 empty neighbor arrays in O(V) time and loops through edges once to push two Pair objects per undirected edge in O(E) time.
// Space Complexity : O(V + E)
// Space Complexity Explanation : Returns graph with numVertices + 1 adjacency buckets and 2E Pair instances across all undirected edges (O(V + E) output space, O(1) extra auxiliary space).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def create_adjacency_list(edges, size):
    graph = [[] for _ in range(size + 1)]
    for u, v, weight in edges:
        graph[u].append((v, weight))
        graph[v].append((u, weight))  # undirected: store both directions
    return graph

graph = create_adjacency_list([[1, 2, 5], [1, 3, 7], [3, 4, 9]], 4)
print(graph[1])  # [(2, 5), (3, 7)]
print(graph[3])  # [(1, 7), (4, 9)]

# Time Complexity : O(V + E)
# Space Complexity : O(V + E)
```

> **Interactive animation:** `my-t52-q01`

<a id="15-graphs-q2"></a>

#### Q2. Graph Class

Build an undirected graph that can change: add and remove nodes and edges, and ask whether two nodes are neighbours.

**How it works**

1. Store a map from each node to the **set** of its neighbours. With a set, adding, removing and checking one edge costs `O(1)`.
2. An undirected edge is stored twice, once at each end. Every change must touch both ends, or the graph contradicts itself.
3. To remove a node, first remove it from the sets of its neighbours, then delete its own entry. This costs `O(degree)`.

<a id="15-graphs-q2-map-of-neighbour-sets"></a>

##### 1. Map of Neighbour Sets **T(1) per edge, S(N + E)**

```javascript
class Graph {
    constructor() {
        this.neighbours = new Map();
    }
    addNode(node) {
        if (!this.neighbours.has(node)) this.neighbours.set(node, new Set());
    }
    addEdge(a, b) {
        this.addNode(a);
        this.addNode(b);
        this.neighbours.get(a).add(b);
        this.neighbours.get(b).add(a); // for a directed graph, leave this line out
    }
    hasEdge(a, b) {
        return this.neighbours.has(a) && this.neighbours.get(a).has(b);
    }
    removeEdge(a, b) {
        if (!this.hasEdge(a, b)) return false;
        this.neighbours.get(a).delete(b);
        this.neighbours.get(b).delete(a);
        return true;
    }
    removeNode(node) {
        if (!this.neighbours.has(node)) return false;
        for (const other of this.neighbours.get(node)) this.neighbours.get(other).delete(node);
        return this.neighbours.delete(node);
    }
    toString() {
        return [...this.neighbours].map(([node, set]) => `${node}: ${[...set].join(" ")}`).join(" | ");
    }
}

const graph = new Graph();
graph.addEdge("A", "B");
graph.addEdge("A", "C");
graph.addEdge("B", "C");
console.log(graph.toString());  // A: B C | B: A C | C: A B
console.log(graph.removeEdge("A", "B"), graph.hasEdge("B", "A"), graph.hasEdge("A", "C"));  // true false true
graph.removeNode("C");
console.log(graph.neighbours.size, graph.hasEdge("A", "C"));  // 2 false
```

```python
class Graph:
    def __init__(self):
        self.neighbours = {}

    def add_node(self, node):
        # a dict keeps the order of insertion, so it serves as an ordered set
        self.neighbours.setdefault(node, {})

    def add_edge(self, a, b):
        self.add_node(a)
        self.add_node(b)
        self.neighbours[a][b] = True
        self.neighbours[b][a] = True  # for a directed graph, leave this line out

    def has_edge(self, a, b):
        return b in self.neighbours.get(a, {})

    def remove_edge(self, a, b):
        if not self.has_edge(a, b):
            return False
        del self.neighbours[a][b]
        del self.neighbours[b][a]
        return True

    def remove_node(self, node):
        if node not in self.neighbours:
            return False
        for other in self.neighbours[node]:
            del self.neighbours[other][node]
        del self.neighbours[node]
        return True

    def __str__(self):
        return " | ".join(f"{node}: {' '.join(others)}" for node, others in self.neighbours.items())

graph = Graph()
graph.add_edge("A", "B")
graph.add_edge("A", "C")
graph.add_edge("B", "C")
print(graph)  # A: B C | B: A C | C: A B
print(graph.remove_edge("A", "B"), graph.has_edge("B", "A"), graph.has_edge("A", "C"))  # True False True
graph.remove_node("C")
print(len(graph.neighbours), graph.has_edge("A", "C"))  # 2 False
```

> **Interactive animation:** `code n10-run`

<a id="15-graphs-q3"></a>

#### Q3. Depth-First Traversal of an Undirected Graph

<a id="15-graphs-q3-depth-first-search-recursive"></a>

##### 1. Depth First Search (Recursive) **T(V + E), S(V)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * Helper function for DFS traversal
 * @param {number} source - The current vertex to visit.
 * @param {Array<Array<{neighbor: number, weight: number}>>} graph - The adjacency list.
 * @param {boolean[]} visited - An array to keep track of visited nodes.
 */
function DFS(source, graph, visited) {
    // Mark the current source node as visited.
    visited[source] = true;
    process.stdout.write(source + " ");

    // Get all neighbors of the current source node.
    const neighbors = graph[source];

    // Iterate through all neighbors.
    for (const pair of neighbors) {
        const neighborNode = pair.neighbor;
        // If the neighbor has not been visited yet, recursively call DFS on it.
        if (!visited[neighborNode]) {
            DFS(neighborNode, graph, visited);
        }
    }
}

/**
 * Main function to start the graph traversal.
 * @param {Array<Array<{neighbor: number, weight: number}>>} graph - The adjacency list.
 * @param {number} numVertices - The total number of vertices.
 */
function traverseGraph(graph, numVertices) {
    // Create a boolean array to track visited vertices, initialized to false.
    const visitedDisconnected = new Array(numVertices).fill(false);
    const visitedConnected = new Array(numVertices).fill(false);

    // OPTION 1: Logic for Disconnected Graphs (loops through all nodes)
    for (let i = 0; i < numVertices; i++) {
        if (!visitedDisconnected[i]) {
            DFS(i, graph, visitedDisconnected);
        }
    }

    // OPTION 2: Logic for Connected Graphs (starts strictly from node 0)
    // We pass '0' as the starting source index.
    DFS(0, graph, visitedConnected);
}

// Example usage:
const dfsEdges = [
    [0, 1, 0], [0, 3, 0], [1, 2, 0], [1, 4, 0],
    [2, 4, 0], [3, 4, 0], [4, 5, 0], [4, 6, 0]
];
const dfsNumVertices = 7;

// Create adjacency list
const dfsGraph = Array(dfsNumVertices).fill(null).map(() => []);
for (const edge of dfsEdges) {
    dfsGraph[edge[0]].push({ neighbor: edge[1], weight: edge[2] });
    dfsGraph[edge[1]].push({ neighbor: edge[0], weight: edge[2] });
}

traverseGraph(dfsGraph, dfsNumVertices);

// Time Complexity : O(V + E)
// Time Complexity Explanation : Each traversal pass in traverseGraph visits every vertex at most once and iterates over at most 2E neighbor entries in the undirected adjacency list graph.
// Space Complexity : O(V)
// Space Complexity Explanation : traverseGraph allocates visitedDisconnected and visitedConnected arrays of size V, while recursive DFS uses up to O(V) call-stack frames (excluding the O(V + E) input graph).
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
class Graph:
    def __init__(self, size, edges):
        self.neighbours = [[] for _ in range(size)]
        for a, b in edges:  # undirected: store the edge at both ends
            self.neighbours[a].append(b)
            self.neighbours[b].append(a)

    def dfs(self, source, visited, order):
        visited[source] = True
        order.append(source)
        for node in self.neighbours[source]:
            if not visited[node]:
                self.dfs(node, visited, order)

    def traverse(self):
        visited, order = [False] * len(self.neighbours), []
        for node in range(len(self.neighbours)):  # one start per component
            if not visited[node]:
                self.dfs(node, visited, order)
        return order

edges = [[0, 1], [0, 3], [1, 2], [1, 4], [2, 4], [3, 4], [4, 5], [4, 6]]
print(Graph(7, edges).traverse())  # [0, 1, 2, 4, 3, 5, 6]

# Time Complexity : O(V + E)
# Space Complexity : O(V)
```

> **Interactive animation:** `my-t52-q03`

<a id="15-graphs-q4"></a>

#### Q4. Breadth-First Traversal

<a id="15-graphs-q4-queue-and-visited-array"></a>

##### 1. Queue and Visited Array **T(V^2 + E), S(V)**

```javascript
// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * Represents a pair of vertex and its distance from the source.
 */
class BfsPair {
  /**
   * @param {number} vertex - The vertex number.
   * @param {number} distance - The distance from the source.
   */
  constructor(vertex, distance) {
    this.vertex = vertex; // The node/vertex identifier
    this.distance = distance; // Distance from the source node
  }
}

/**
 * Performs Breadth-First Search on a graph.
 * @param {number[][]} graph - The adjacency list representation of the graph.
 * @param {number} source - The starting vertex for the traversal.
 * Time:  O(V^2 + E) due to queue.shift() on an array (O(V + E) with an O(1) deque or head pointer).
 * Space: O(V) for the visited array and the queue.
 */
function breadthFirstSearch(graph, source) {
  // Get the total number of vertices in the graph.
  const numVertices = graph.length;
  // visited array to keep track of visited nodes. Initialized to false.
  const visited = new Array(numVertices).fill(false);
  // Queue for BFS, storing BfsPair objects.
  const queue = [];

  // Start BFS from the source node.
  // Add the source to the queue with a distance of 0.
  queue.push(new BfsPair(source, 0));
  // Mark the source node as visited.
  visited[source] = true;

  // Loop until the queue is empty.
  while (queue.length > 0) {
    // 1. Remove the first element from the queue.
    const currentPair = queue.shift();
    const currentVertex = currentPair.vertex;
    const currentDistance = currentPair.distance;
        console.log(`Vertex: ${currentVertex}, Distance from source: ${currentDistance}`);

    // 2. Work: Print the vertex and its distance from the source.

    // 3. Add unvisited neighbors to the queue.
    // Get all neighbors of the current vertex.
    const neighbors = graph[currentVertex];
    for (const neighbor of neighbors) {
      // If the neighbor has not been visited yet.
      if (!visited[neighbor]) {
        // Mark the neighbor as visited.
        visited[neighbor] = true;
        // Add the neighbor to the queue with an incremented distance.
        queue.push(new BfsPair(neighbor, currentDistance + 1));
      }
    }
  }
}

// Example Usage:
// Adjacency list for the graph in the diagram.
const adjList = [
  [1, 4],    // 0
  [0, 2, 3], // 1
  [1, 3],    // 2
  [1, 2, 4, 5], // 3
  [0, 3],    // 4
  [3, 6, 7], // 5
  [5],       // 6
  [5]        // 7
];

breadthFirstSearch(adjList, 3);

// Time Complexity : O(V^2 + E)
// Time Complexity Explanation : Scanning neighbors across visited vertices takes O(E), while up to V calls to queue.shift() shift up to O(V) elements per dequeue (O(V + E) with an O(1) head pointer or deque).
// Space Complexity : O(V)
// Space Complexity Explanation : Auxiliary space for the visited array of length V and queue holding at most V BfsPair objects.
```

```python
# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
from collections import deque

def breadth_first_search(graph, source):
    visited = [False] * len(graph)
    visited[source] = True  # mark a node when it enters the queue
    queue = deque([(source, 0)])
    order = []
    while queue:
        vertex, distance = queue.popleft()
        order.append((vertex, distance))
        for neighbour in graph[vertex]:
            if not visited[neighbour]:
                visited[neighbour] = True
                queue.append((neighbour, distance + 1))
    return order

graph = [[1, 4], [0, 2, 3], [1, 3], [1, 2, 4, 5], [0, 3], [3, 6, 7], [5], [5]]
print(breadth_first_search(graph, 3))  # [(3, 0), (1, 1), (2, 1), (4, 1), (5, 1), (0, 2), (6, 2), (7, 2)]

# Time Complexity : O(V^2 + E)
# Space Complexity : O(V)
```

> **Interactive animation:** `my-t53-q01`

### Operations and Transformations

<a id="15-graphs-op1"></a>

#### Q1. Is There a Path in a Directed Graph?

<a id="15-graphs-op1-bfs-dfs"></a>

##### 1. BFS | DFS **T(A + M), S(A + M)**

```javascript
// Input 1 : A = 5
// Output 1 : 0
// Explanation 1 : The given doens't contain any path from node 1 to node 5 so we will return 0.
//
// Input 2 : A = 5
// Output 2 : 1

// Constraints
// 2 <= A <= 10^5
// 1 <= M <= min(200000,A*(A-1))
// 1 <= B[i][0], B[i][1] <= A

// solution
/**
 * Checks for a path from node 1 to node A using DFS.
 * @param {number} A The total number of nodes (and the destination node).
 * @param {number[][]} B The matrix of directed edges.
 * @returns {number} 1 if a path exists, 0 otherwise.
 * Time:  O(A + M)
 * Space: O(A + M)
 */
function findPathDFS(A, B) {
  // Build the adjacency list representation of the graph.
  const adj = Array.from({ length: A + 1 }, () => []);
  for (const edge of B) {
    const source = edge[0];
    const destination = edge[1];
    adj[source].push(destination);
  }

  // Create a 'visited' array to avoid infinite loops in case of cycles.
  const visited = new Array(A + 1).fill(false);

  // Recursive DFS function to find the path.
  function canReach(currentNode) {
    // If we have reached the destination node, a path exists.
    if (currentNode === A) {
      return true;
    }

    // Mark the current node as visited.
    visited[currentNode] = true;

    // Explore all neighbors of the current node.
    for (const neighbor of adj[currentNode]) {
      // If the neighbor has not been visited, perform DFS from there.
      if (!visited[neighbor]) {
        // If the recursive call finds the path, propagate the result.
        if (canReach(neighbor)) {
          return true;
        }
      }
    }

    // If no path was found from this node's neighbors, return false.
    return false;
  }

  // Start the DFS from the source node (1).
  return canReach(1) ? 1 : 0;
}

// Test Case 1 : console.log(findPathDFS(5, [ [1, 2], [4, 1], [2, 4], [3, 4], [5, 2], [1, 3] ])); // Expected: 0
// Test Case 2 : console.log(findPathDFS(5, [ [1, 2], [2, 3], [3, 4], [4, 5] ])); // Expected: 1

// Time Complexity : O(A + M)
// Time Complexity Explanation : Constructs adj from M directed edges in O(A + M) time, and recursive canReach marks each visited vertex once while scanning at most M outgoing edges.
// Space Complexity : O(A + M)
// Space Complexity Explanation : Auxiliary space for adj (A + 1 arrays holding M edges), visited boolean array of size A + 1, and up to O(A) call-stack frames for canReach.
```

```python
# Input 1 : A = 5
# Output 1 : 0
# Explanation 1 : The given doens't contain any path from node 1 to node 5 so we will return 0.
#
# Input 2 : A = 5
# Output 2 : 1

# Constraints
# 2 <= A <= 10^5
# 1 <= M <= min(200000,A*(A-1))
# 1 <= B[i][0], B[i][1] <= A

# solution
def has_path(a, edges):
    neighbours = [[] for _ in range(a + 1)]
    for source, destination in edges:
        neighbours[source].append(destination)
    visited = [False] * (a + 1)

    def can_reach(node):
        if node == a:
            return True
        visited[node] = True
        return any(can_reach(n) for n in neighbours[node] if not visited[n])

    return 1 if can_reach(1) else 0

print(has_path(5, [[1, 2], [4, 1], [2, 4], [3, 4], [5, 2], [1, 3]]))  # 0
print(has_path(5, [[1, 2], [2, 3], [3, 4], [4, 5]]))  # 1

# Time Complexity : O(A + M)
# Space Complexity : O(A + M)
```

> **Interactive animation:** `my-t52-q06`

<a id="15-graphs-op2"></a>

#### Q2. Detect a Cycle in a Directed Graph

<a id="15-graphs-op2-dfs-with-visited-recursion-stack"></a>

##### 1. DFS with Visited & Recursion Stack **T(V + E), S(V + E)**

```javascript
// Input 1 : Graph 1:
// Output 1 : true
// Explanation 1 : Graph 2: Edges: 0->1, 0->2, 1->3, 1->4, 2->3 Output: false

// Constraints
// 1 <= N <= 10^5
// 1 <= A[i] <= 10^9

// solution
/**
 * Efficiently checks for a cycle using a global visited array and a path-specific recursion stack array.
 * @param {number} src - The current source node.
 * @param {boolean[]} visited - Tracks all nodes visited so far across all DFS calls.
 * @param {boolean[]} recursionStack - Tracks nodes currently in the recursion stack for the current DFS.
 * @param {Array<Array<{neighbor: number}>>} graph - The adjacency list.
 * @returns {boolean} - True if a cycle is detected.
 */
function detectCycleUtil(src, visited, recursionStack, graph) {
  // Mark the current node as visited and add it to the current recursion stack.
  visited[src] = true;
  recursionStack[src] = true;

  // Iterate over all neighbors of the current node.
  for (const neighborInfo of graph[src]) {
    const neighbor = neighborInfo.neighbor;

    // If the neighbor hasn't been visited yet, recurse on it.
    if (!visited[neighbor]) {
      // If the recursive call finds a cycle, propagate the result up.
      if (detectCycleUtil(neighbor, visited, recursionStack, graph)) {
        return true;
      }
    }
    // If the neighbor is already in the current recursion stack, a cycle is found.
    else if (recursionStack[neighbor]) {
      return true;
    }
  }

  // Backtrack: Remove the current node from the recursion stack as we are done exploring from it.
  recursionStack[src] = false;

  // No cycle was found starting from this node.
  return false;
}

/**
 * Main function to check for cycles in a directed graph.
 * @param {number} numVertices - Total number of vertices.
 * @param {number[][]} edges - List of directed edges [u, v].
 * @returns {boolean}
 */
function hasCycle(numVertices, edges) {
  // Build the adjacency list for the graph.
  const graph = Array(numVertices).fill(null).map(() => []);
  for (const edge of edges) {
    graph[edge[0]].push({ neighbor: edge[1] });
  }

  // `visited` array tracks nodes that have ever been visited.
  const visited = new Array(numVertices).fill(false);
  // `recursionStack` tracks nodes in the current DFS path.
  const recursionStack = new Array(numVertices).fill(false);

  // We need to check from every vertex in case the graph is disconnected.
  for (let i = 0; i < numVertices; i++) {
    // If the node has not been visited yet, start a new DFS from it.
    if (!visited[i]) {
      if (detectCycleUtil(i, visited, recursionStack, graph)) {
        return true; // Cycle found
      }
    }
  }

  // If we get through all nodes and find no cycles, the graph is acyclic.
  return false;
}

// Example usage
const cyclicEdges = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 1]];

const acyclicEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3]];

// Test Case 1 : console.log("Graph 1 has cycle:", hasCycle(5, cyclicEdges)); // Expected: true
// Test Case 2 : console.log("Graph 2 has cycle:", hasCycle(5, acyclicEdges)); // Expected: false

// Time Complexity : O(V + E)
// Time Complexity Explanation : Building graph takes O(V + E) time, and detectCycleUtil marks each vertex in visited once and traverses each directed edge in graph[src] at most once.
// Space Complexity : O(V + E)
// Space Complexity Explanation : hasCycle constructs the O(V + E) adjacency list graph, allocates visited and recursionStack arrays of size V, and uses up to O(V) DFS recursion call-stack depth.
```

```python
# Input 1 : Graph 1:
# Output 1 : true
# Explanation 1 : Graph 2: Edges: 0->1, 0->2, 1->3, 1->4, 2->3 Output: false

# Constraints
# 1 <= N <= 10^5
# 1 <= A[i] <= 10^9

# solution
def has_cycle(size, edges):
    neighbours = [[] for _ in range(size)]
    for a, b in edges:
        neighbours[a].append(b)
    visited = [False] * size
    on_path = [False] * size  # nodes of the current recursion path

    def dfs(node):
        visited[node] = on_path[node] = True
        for nxt in neighbours[node]:
            if on_path[nxt] or (not visited[nxt] and dfs(nxt)):
                return True
        on_path[node] = False  # leave the path, but stay visited
        return False

    return any(dfs(node) for node in range(size) if not visited[node])

print(has_cycle(5, [[0, 1], [0, 2], [1, 2], [2, 3], [3, 1]]))  # True
print(has_cycle(5, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3]]))  # False

# Time Complexity : O(V + E)
# Space Complexity : O(V + E)
```

> **Interactive animation:** `my-t52-q04`

<a id="15-graphs-op3"></a>

#### Q3. Bipartite Graph Validation

A graph is **bipartite** when you can colour every node with one of **two** colours so that no edge joins two nodes of the same colour. Given an undirected graph as an adjacency list (`graph[i]` holds the neighbours of node `i`), return whether it is bipartite. The graph may have several components.

```text
graph = [[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]   -> true
  colour A: 0, 2, 4      colour B: 1, 3

graph = [[1, 2], [0, 2], [0, 1]]                   -> false     a triangle
```

**How to think about it**

1. First read the definition in another way: split the nodes into **two groups** so that every edge runs **between** the groups and none runs inside one. "Two colours" and "two groups" are the same thing.
2. Try it by hand. Colour node 0 blue. Then all its neighbours **must** be orange. Their neighbours must be blue again. After the first node there is no choice left anywhere.
3. So walk through the graph and give each new node the opposite colour of the node you came from. Any traversal can do this.
4. At some point you meet a neighbour that already has a colour. If it is the opposite colour, all is well. If it is the **same** colour, the answer is `false`.
5. Why may you give up at once? Could another colouring still work? No: every colour was forced. Starting with orange instead of blue only swaps the two colours, and the same edge fails again.
6. The conflict has a shape. The two ends of the bad edge were reached with colours that alternate, so the edge closes a cycle with an **odd** number of nodes. A graph is bipartite exactly when it has no odd cycle.
7. One traversal colours only one component. Repeat it from every node that has no colour yet. Each component must pass.

> **Diagram:** `gr-bipartite` — An Even Cycle Works, an Odd Cycle Breaks. Going round 4 nodes the colours fit when you return to the start. Going round 5 nodes, node 4 needs the colour that its neighbour 0 already has.

<a id="15-graphs-op3-dfs-that-alternates-two-colours"></a>

##### 1. DFS that alternates two colours **T(N + E), S(N)**

Use the numbers `1` and `-1` as colours, because the opposite colour is then simply `-colour`. The value `0` means "not coloured yet", so one array stores both the colours and the visited marks.

The tests cover no nodes, a node without edges, one edge, an odd cycle, and separate components of which the last one fails.

```javascript
// Approach: DFS that alternates two colours
function bipartiteGraphValidation(graph) {
    const colour = Array(graph.length).fill(0);
    for (let start = 0; start < graph.length; start++) {
        // no colour yet: a new component, its first colour is free
        if (colour[start] === 0 && !paint(start, 1, graph, colour)) return false;
    }
    return true;
}

function paint(node, shade, graph, colour) {
    colour[node] = shade;
    for (const neighbour of graph[node]) {
        // an edge with the same colour at both ends
        if (colour[neighbour] === shade) return false;
        // a new node must get the opposite colour
        if (colour[neighbour] === 0 && !paint(neighbour, -shade, graph, colour)) return false;
    }
    return true;
}

console.log(bipartiteGraphValidation([[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]));  // true
console.log(bipartiteGraphValidation([[1, 2], [0, 2], [0, 1]]));  // false
console.log(bipartiteGraphValidation([]));  // true
console.log(bipartiteGraphValidation([[]]));  // true
console.log(bipartiteGraphValidation([[1], [0]]));  // true
console.log(bipartiteGraphValidation([[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]]));  // false
console.log(bipartiteGraphValidation([[1], [0], [3], [2]]));  // true
console.log(bipartiteGraphValidation([[1], [0], [3, 4], [2, 4], [2, 3]]));  // false

// Time Complexity: O(N + E) - each node is coloured once, each edge is checked from both ends
// Space Complexity: O(N) - the colours, and up to N nested calls
```

```python
# Approach: DFS that alternates two colours
def bipartite_graph_validation(graph):
    colour = [0] * len(graph)
    for start in range(len(graph)):
        # no colour yet: a new component, its first colour is free
        if colour[start] == 0 and not paint(start, 1, graph, colour):
            return False
    return True

def paint(node, shade, graph, colour):
    colour[node] = shade
    for neighbour in graph[node]:
        # an edge with the same colour at both ends
        if colour[neighbour] == shade:
            return False
        # a new node must get the opposite colour
        if colour[neighbour] == 0 and not paint(neighbour, -shade, graph, colour):
            return False
    return True

print(bipartite_graph_validation([[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]))  # True
print(bipartite_graph_validation([[1, 2], [0, 2], [0, 1]]))  # False
print(bipartite_graph_validation([]))  # True
print(bipartite_graph_validation([[]]))  # True
print(bipartite_graph_validation([[1], [0]]))  # True
print(bipartite_graph_validation([[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]]))  # False
print(bipartite_graph_validation([[1], [0], [3], [2]]))  # True
print(bipartite_graph_validation([[1], [0], [3, 4], [2, 4], [2, 3]]))  # False

# Time Complexity: O(N + E) - each node is coloured once, each edge is checked from both ends
# Space Complexity: O(N) - the colours, and up to N nested calls
```

<a id="15-graphs-op3-bfs-that-alternates-two-colours"></a>

##### 2. BFS that alternates two colours **T(N + E), S(N)**

The picture is even clearer with BFS: nodes at an even distance from the start get one colour, nodes at an odd distance the other. A conflict means that an edge joins two nodes of the same ring. The queue replaces the recursion.

```javascript
// Approach: BFS that alternates two colours
function bipartiteGraphValidation(graph) {
    const colour = Array(graph.length).fill(0);
    for (let start = 0; start < graph.length; start++) {
        if (colour[start] !== 0) continue;
        colour[start] = 1;
        const queue = [start];
        while (queue.length > 0) {
            const node = queue.shift();
            for (const neighbour of graph[node]) {
                if (colour[neighbour] === colour[node]) return false;
                if (colour[neighbour] === 0) {
                    // the next ring gets the other colour
                    colour[neighbour] = -colour[node];
                    queue.push(neighbour);
                }
            }
        }
    }
    return true;
}

console.log(bipartiteGraphValidation([[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]));  // true
console.log(bipartiteGraphValidation([[1, 2], [0, 2], [0, 1]]));  // false
console.log(bipartiteGraphValidation([[1], [0], [3, 4], [2, 4], [2, 3]]));  // false

// Time Complexity: O(N + E) - each node is queued once, each edge is checked from both ends
// Space Complexity: O(N) - the colours and the queue
```

```python
# Approach: BFS that alternates two colours
from collections import deque

def bipartite_graph_validation(graph):
    colour = [0] * len(graph)
    for start in range(len(graph)):
        if colour[start] != 0:
            continue
        colour[start] = 1
        queue = deque([start])
        while queue:
            node = queue.popleft()
            for neighbour in graph[node]:
                if colour[neighbour] == colour[node]:
                    return False
                if colour[neighbour] == 0:
                    # the next ring gets the other colour
                    colour[neighbour] = -colour[node]
                    queue.append(neighbour)
    return True

print(bipartite_graph_validation([[1, 3], [0, 2], [1, 3], [0, 2, 4], [3]]))  # True
print(bipartite_graph_validation([[1, 2], [0, 2], [0, 1]]))  # False
print(bipartite_graph_validation([[1], [0], [3, 4], [2, 4], [2, 3]]))  # False

# Time Complexity: O(N + E) - each node is queued once, each edge is checked from both ends
# Space Complexity: O(N) - the colours and the queue
```

> **Tip**
>
> Many questions hide this one: "split people into two teams so that no two rivals are together", "can the wires be drawn on two layers?". The nodes are the people, the edges are the conflicts, and the question is whether the graph is bipartite.

> **Interactive animation:** `code 14-q4`

<a id="15-graphs-op4"></a>

#### Q4. Graph Deep Copy

You receive one node of an undirected graph. Build a **deep copy** of the whole graph and return the copy of that node. The copy must share nothing with the original: every node in it is a new object, and its neighbours are new objects too. All values are different, and every node can be reached from the given one.

```text
original:  1 - 2          1: [2, 3]    2: [1, 4]
           |   |          3: [1, 4]    4: [2, 3]
           3 - 4

copy:      the same picture, made of four new nodes
```

**How to think about it**

1. You cannot jump to the nodes, you only hold one of them. So you must **traverse** to find the others, and you can clone each node at the moment you reach it. Any traversal works.
2. Define precisely what the function promises: `copy(node)` returns **the finished clone of `node`, linked to the clones of its neighbours**.
3. That gives three steps: create the new node; call `copy` on each original neighbour; add what comes back to the new node's list. Each call does the same for its own neighbours.
4. Now the problem: node 1 asks for the copy of 2, and 2 asks for the copy of 1, because the edge works both ways. Without a memory this never ends. And even without endless calls, node 4 would be cloned twice, once from 2 and once from 3.
5. So keep a **map from original node to clone**. If the node is already in the map, return that clone. Otherwise create it and store it.
6. **When** you store it matters. Put the clone in the map **before** you visit the neighbours, although its own list is still empty. The neighbours only need a reference to it; the list is filled in later.

> **Diagram:** `gr-clone-map` — The Map Turns "Clone It" into "Clone It Once". While node 4 is copied, 2 is already in the map and its clone is reused; 3 is not, so it is created and stored.

<a id="15-graphs-op4-dfs-with-a-map-of-clones"></a>

##### 1. DFS with a map of clones **T(N + E), S(N)**

The map does two jobs: it is the set of visited nodes, and it tells you **which** clone belongs to an original. Use the node object as the key, not its value: then the method also works when values repeat.

```javascript
// Approach: DFS with a map of clones
// helper: node class
class GraphNode {
    constructor(val) {
        this.val = val;
        this.neighbors = [];
    }
}

// helper: builds nodes 1..n from an edge list and returns node 1
function build(n, edges) {
    const nodes = Array.from({ length: n }, (_, i) => new GraphNode(i + 1));
    for (const [a, b] of edges) {
        nodes[a - 1].neighbors.push(nodes[b - 1]);
        nodes[b - 1].neighbors.push(nodes[a - 1]);
    }
    return nodes[0] ?? null;
}

// helper: writes the graph as text, one entry per node
function show(node, seen = new Map()) {
    if (node === null) return "empty";
    seen.set(node, `${node.val}:${node.neighbors.map((x) => x.val).join(",")}`);
    for (const next of node.neighbors) if (!seen.has(next)) show(next, seen);
    return [...seen.values()].sort().join(" ");
}

function graphDeepCopy(node) {
    if (node === null) return null;
    // a new map for each copy
    return copy(node, new Map());
}

function copy(node, clones) {
    // copied before: hand out the same clone again
    if (clones.has(node)) return clones.get(node);
    const clone = new GraphNode(node.val);
    // store it first, because the neighbours will ask for it
    clones.set(node, clone);
    for (const neighbor of node.neighbors) {
        clone.neighbors.push(copy(neighbor, clones));
    }
    return clone;
}

const square = build(4, [[1, 2], [1, 3], [2, 4], [3, 4]]);
const twin = graphDeepCopy(square);
console.log(show(twin));  // 1:2,3 2:1,4 3:1,4 4:2,3
console.log(twin === square, twin.neighbors[0] === square.neighbors[0]);  // false false
console.log(graphDeepCopy(square) === twin);  // false
console.log(show(graphDeepCopy(null)));  // empty
console.log(show(graphDeepCopy(build(1, []))));  // 1:
console.log(show(graphDeepCopy(build(2, [[1, 2]]))));  // 1:2 2:1
console.log(show(graphDeepCopy(build(3, [[1, 2], [2, 3], [1, 3]]))));  // 1:2,3 2:1,3 3:2,1

// Time Complexity: O(N + E) - each node is cloned once, each edge is followed from both ends
// Space Complexity: O(N) - the map and up to N nested calls (the copy itself is O(N + E))
```

```python
# Approach: DFS with a map of clones
# helper: node class
class GraphNode:
    def __init__(self, val):
        self.val = val
        self.neighbors = []

# helper: builds nodes 1..n from an edge list and returns node 1
def build(n, edges):
    nodes = [GraphNode(i + 1) for i in range(n)]
    for a, b in edges:
        nodes[a - 1].neighbors.append(nodes[b - 1])
        nodes[b - 1].neighbors.append(nodes[a - 1])
    return nodes[0] if nodes else None

# helper: writes the graph as text, one entry per node
def show(node, seen=None):
    if node is None:
        return "empty"
    seen = {} if seen is None else seen
    seen[node] = f"{node.val}:{','.join(str(x.val) for x in node.neighbors)}"
    for nxt in node.neighbors:
        if nxt not in seen:
            show(nxt, seen)
    return " ".join(sorted(seen.values()))

def graph_deep_copy(node):
    if node is None:
        return None
    # a new map for each copy
    return copy(node, {})

def copy(node, clones):
    # copied before: hand out the same clone again
    if node in clones:
        return clones[node]
    clone = GraphNode(node.val)
    # store it first, because the neighbours will ask for it
    clones[node] = clone
    for neighbor in node.neighbors:
        clone.neighbors.append(copy(neighbor, clones))
    return clone

square = build(4, [[1, 2], [1, 3], [2, 4], [3, 4]])
twin = graph_deep_copy(square)
print(show(twin))  # 1:2,3 2:1,4 3:1,4 4:2,3
print(twin is square, twin.neighbors[0] is square.neighbors[0])  # False False
print(graph_deep_copy(square) is twin)  # False
print(show(graph_deep_copy(None)))  # empty
print(show(graph_deep_copy(build(1, []))))  # 1:
print(show(graph_deep_copy(build(2, [[1, 2]]))))  # 1:2 2:1
print(show(graph_deep_copy(build(3, [[1, 2], [2, 3], [1, 3]]))))  # 1:2,3 2:1,3 3:2,1

# Time Complexity: O(N + E) - each node is cloned once, each edge is followed from both ends
# Space Complexity: O(N) - the map and up to N nested calls (the copy itself is O(N + E))
```

<a id="15-graphs-op4-bfs-with-a-map-of-clones"></a>

##### 2. BFS with a map of clones **T(N + E), S(N)**

The same map with a queue instead of recursion, so a long chain of nodes cannot overflow the call stack.

1. Clone the start and put the original in the queue.
2. Take an original node. For each neighbour, create the clone if it does not exist yet, and queue that neighbour.
3. In both cases link the two clones.

A node enters the queue exactly when its clone is created, so each node is processed once.

```javascript
// Approach: BFS with a map of clones
// helper: node class
class GraphNode {
    constructor(val) {
        this.val = val;
        this.neighbors = [];
    }
}

// helper: builds nodes 1..n from an edge list and returns node 1
function build(n, edges) {
    const nodes = Array.from({ length: n }, (_, i) => new GraphNode(i + 1));
    for (const [a, b] of edges) {
        nodes[a - 1].neighbors.push(nodes[b - 1]);
        nodes[b - 1].neighbors.push(nodes[a - 1]);
    }
    return nodes[0] ?? null;
}

// helper: writes the graph as text, one entry per node
function show(node, seen = new Map()) {
    if (node === null) return "empty";
    seen.set(node, `${node.val}:${node.neighbors.map((x) => x.val).join(",")}`);
    for (const next of node.neighbors) if (!seen.has(next)) show(next, seen);
    return [...seen.values()].sort().join(" ");
}

function graphDeepCopy(start) {
    if (start === null) return null;
    const clones = new Map([[start, new GraphNode(start.val)]]);
    const queue = [start];
    while (queue.length > 0) {
        const node = queue.shift();
        for (const neighbor of node.neighbors) {
            if (!clones.has(neighbor)) {
                // first time here: create the clone and visit it later
                clones.set(neighbor, new GraphNode(neighbor.val));
                queue.push(neighbor);
            }
            // link clone to clone, never clone to original
            clones.get(node).neighbors.push(clones.get(neighbor));
        }
    }
    return clones.get(start);
}

console.log(show(graphDeepCopy(build(4, [[1, 2], [1, 3], [2, 4], [3, 4]]))));  // 1:2,3 2:1,4 3:1,4 4:2,3
console.log(show(graphDeepCopy(null)));  // empty
console.log(show(graphDeepCopy(build(1, []))));  // 1:

// Time Complexity: O(N + E) - each node is queued once, each edge is seen from both ends
// Space Complexity: O(N) - the map and the queue
```

```python
# Approach: BFS with a map of clones
from collections import deque

# helper: node class
class GraphNode:
    def __init__(self, val):
        self.val = val
        self.neighbors = []

# helper: builds nodes 1..n from an edge list and returns node 1
def build(n, edges):
    nodes = [GraphNode(i + 1) for i in range(n)]
    for a, b in edges:
        nodes[a - 1].neighbors.append(nodes[b - 1])
        nodes[b - 1].neighbors.append(nodes[a - 1])
    return nodes[0] if nodes else None

# helper: writes the graph as text, one entry per node
def show(node, seen=None):
    if node is None:
        return "empty"
    seen = {} if seen is None else seen
    seen[node] = f"{node.val}:{','.join(str(x.val) for x in node.neighbors)}"
    for nxt in node.neighbors:
        if nxt not in seen:
            show(nxt, seen)
    return " ".join(sorted(seen.values()))

def graph_deep_copy(start):
    if start is None:
        return None
    clones = {start: GraphNode(start.val)}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for neighbor in node.neighbors:
            if neighbor not in clones:
                # first time here: create the clone and visit it later
                clones[neighbor] = GraphNode(neighbor.val)
                queue.append(neighbor)
            # link clone to clone, never clone to original
            clones[node].neighbors.append(clones[neighbor])
    return clones[start]

print(show(graph_deep_copy(build(4, [[1, 2], [1, 3], [2, 4], [3, 4]]))))  # 1:2,3 2:1,4 3:1,4 4:2,3
print(show(graph_deep_copy(None)))  # empty
print(show(graph_deep_copy(build(1, []))))  # 1:

# Time Complexity: O(N + E) - each node is queued once, each edge is seen from both ends
# Space Complexity: O(N) - the map and the queue
```

> **Warning**
>
> In Python, do not write `def copy(node, clones={})`. A default value is created **once** and shared by all calls. The second time you copy the same graph, the old map is still full, and you get the first copy back instead of a new one.

> **Interactive animation:** `code 14-q1`

---

<a id="16-union-find-disjoint-sets"></a>

## 16. Union-Find (Disjoint Sets)

### Theory

- **Find the group of an element** `almost O(1)` <!-- great -->
- **Merge two groups** `almost O(1)` <!-- great -->
- **Extra space** `O(N)` <!-- ok -->
- **Cannot do** `split a group again` <!-- bad -->

**Union-Find**, also called **Disjoint Set Union** (DSU), keeps `N` elements in groups that do not overlap. It answers one question very quickly: are these two elements in the same group?

1. **Every group is a tree.** Each element stores only its **parent**. The root of the tree is the **representative**, the name of the group.
2. **`find(x)`** follows the parents from `x` up to the root.
3. **`union(a, b)`** finds both roots and points one of them to the other. One arrow changes and two groups are one.
4. **The invariant**: two elements are in the same group exactly when `find` returns the same root for both.

<a id="16-union-find-disjoint-sets-two-changes-that-keep-the-trees-flat"></a>

#### Two changes that keep the trees flat

1. **Union by size**: attach the smaller tree below the larger one. No path can then be longer than `log2 N`.
2. **Path compression**: when `find` has reached the root, it points every element on the way directly to it. The next search takes one step.
3. With both, an operation costs `O(α(N))` on average. `α` grows so slowly that people call it constant.

<a id="16-union-find-disjoint-sets-the-code-to-remember"></a>

#### The code to remember

```javascript
// Union-find with path compression and union by size
class Groups {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.size = Array(n).fill(1);
    }
    find(x) {
        if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
        return this.parent[x];
    }
    union(a, b) {
        let x = this.find(a), y = this.find(b);
        if (x === y) return false; // already together
        if (this.size[x] < this.size[y]) [x, y] = [y, x];
        this.parent[y] = x;
        this.size[x] += this.size[y];
        return true;
    }
}

const g = new Groups(4);
console.log(g.union(0, 1), g.union(1, 0), g.find(2) === g.find(3));  // true false false
```

```python
# Union-find with path compression and union by size
class Groups:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        x, y = self.find(a), self.find(b)
        if x == y:
            return False  # already together
        if self.size[x] < self.size[y]:
            x, y = y, x
        self.parent[y] = x
        self.size[x] += self.size[y]
        return True

g = Groups(4)
print(g.union(0, 1), g.union(1, 0), g.find(2) == g.find(3))  # True False False
```

<a id="16-union-find-disjoint-sets-when-to-use-it"></a>

#### When to use it

1. Groups **merge step by step**, and you must answer questions in between.
2. You need the **number or the size** of the connected parts of a graph.
3. You must know whether a new edge would **close a cycle**: it does when both ends already have the same root.
4. If all edges are known from the start and you ask only once, a DFS is just as good.

> **Warning**
>
> Always connect the two **roots**, never the two elements themselves.

<a id="16-union-find-disjoint-sets-further-reading"></a>

#### Further reading

1. [Union by rank](https://en.wikipedia.org/wiki/Disjoint-set_data_structure#Union_by_rank): the alternative to union by size in Q1.

### Implementation

<a id="16-union-find-disjoint-sets-q1"></a>

#### Q1. Merging Communities

A group has `n` people with the numbers `0` to `n - 1`. At first everybody is a community of one. Build a structure with two operations:

1. `connect(x, y)`: persons `x` and `y` meet, and their two communities become one.
2. `getCommunitySize(x)`: returns how many people are in the community of `x`.

```text
n = 6
connect(0, 1)   connect(2, 3)
getCommunitySize(1)   -> 2          {0, 1} {2, 3} {4} {5}
connect(1, 3)
getCommunitySize(0)   -> 4          {0, 1, 2, 3} {4} {5}
connect(0, 2)                       already together: nothing changes
getCommunitySize(2)   -> 4
getCommunitySize(5)   -> 1
```

**How to think about it**

1. You could store the friendships and run a DFS for each size question. That costs `O(N + E)` per question, although you only need to know **who belongs together**, not who met whom.
2. So give each community a name. The simplest name is one of its members, the **representative**. Two people are in the same community exactly when they have the same representative.
3. This is the job of **Union-Find**, also called **Disjoint Set Union** (DSU). It has two operations: `find(x)` returns the representative of `x`, and `union(x, y)` merges the two groups.
4. **First idea:** everyone stores the representative directly. Then `find` is one lookup, but a merge must rewrite a whole community. Too slow for large groups.
5. **Better idea:** let each person store only a **parent**, and let the representative be its own parent. To merge, change **one** arrow: the representative of one group now points to the other representative. Everyone below it moves along without noticing.
6. Keep the two words apart. The **parent** is the person you point to. The **representative** is the end of the chain, the root. In the chain `0 → 1 → 2` the parent of 0 is 1, but its representative is 2.
7. The price: `find` must walk up a chain, and chains can become long. Two small changes keep them short:
   1. **Union by size.** Attach the smaller group below the larger one. All members of the attached group get one step further away from their root, so let that happen to as few people as possible.
   2. **Path compression.** When `find` has walked up a chain, it knows the root for **every** person on the way. Let all of them point directly to the root before you return.

> **Diagram:** `gr-union-size` — Attach the Small Group and Few People Move Down. Group A has 4 members, group B has 2. Attach B under A: 2 people get one step further. Attach A under B: 4 people do.

<a id="16-union-find-disjoint-sets-q1-one-label-for-each-person"></a>

##### 1. One label for each person **T(N), S(N)**

`label[i]` is the representative of person `i`. A merge walks over all people and changes the label of everyone in the second community. The size lookup is `O(1)`, but each merge costs `O(N)`.

```javascript
// Approach: One label for each person
class MergingCommunities {
    constructor(n) {
        this.label = Array.from({ length: n }, (_, i) => i);
        this.size = Array(n).fill(1);
    }

    connect(x, y) {
        const to = this.label[x], from = this.label[y];
        if (to === from) return;
        // everybody with the old label gets the new one
        for (let i = 0; i < this.label.length; i++) {
            if (this.label[i] === from) this.label[i] = to;
        }
        this.size[to] += this.size[from];
    }

    getCommunitySize(x) {
        return this.size[this.label[x]];
    }
}

const people = new MergingCommunities(6);
people.connect(0, 1);
people.connect(2, 3);
console.log(people.getCommunitySize(1));  // 2
people.connect(1, 3);
console.log(people.getCommunitySize(0));  // 4
people.connect(0, 2);
console.log(people.getCommunitySize(2), people.getCommunitySize(5));  // 4 1

// Time Complexity: O(N) for connect - all labels are checked; O(1) for getCommunitySize
// Space Complexity: O(N) - two arrays
```

```python
# Approach: One label for each person
class MergingCommunities:
    def __init__(self, n):
        self.label = list(range(n))
        self.size = [1] * n

    def connect(self, x, y):
        to, old = self.label[x], self.label[y]
        if to == old:
            return
        # everybody with the old label gets the new one
        for i in range(len(self.label)):
            if self.label[i] == old:
                self.label[i] = to
        self.size[to] += self.size[old]

    def get_community_size(self, x):
        return self.size[self.label[x]]

people = MergingCommunities(6)
people.connect(0, 1)
people.connect(2, 3)
print(people.get_community_size(1))  # 2
people.connect(1, 3)
print(people.get_community_size(0))  # 4
people.connect(0, 2)
print(people.get_community_size(2), people.get_community_size(5))  # 4 1

# Time Complexity: O(N) for connect - all labels are checked; O(1) for get_community_size
# Space Complexity: O(N) - two arrays
```

<a id="16-union-find-disjoint-sets-q1-parent-pointers-no-optimisation"></a>

##### 2. Parent pointers, no optimisation **T(N), S(N)**

A merge now writes one parent and one size. `find` follows the parents until it reaches a person who is their own parent. It is short, but with bad luck the merges build one long chain, and then `find` needs up to `N` steps.

```javascript
// Approach: Parent pointers, no optimisation
class MergingCommunities {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.size = Array(n).fill(1);
    }

    find(x) {
        // the representative is its own parent
        if (this.parent[x] === x) return x;
        return this.find(this.parent[x]);
    }

    connect(x, y) {
        const a = this.find(x), b = this.find(y);
        if (a === b) return;
        // one new arrow moves the whole community of y
        this.parent[b] = a;
        this.size[a] += this.size[b];
    }

    getCommunitySize(x) {
        return this.size[this.find(x)];
    }
}

const people = new MergingCommunities(6);
people.connect(0, 1);
people.connect(2, 3);
console.log(people.getCommunitySize(1));  // 2
people.connect(1, 3);
console.log(people.getCommunitySize(0));  // 4
people.connect(0, 2);
console.log(people.getCommunitySize(2), people.getCommunitySize(5));  // 4 1

// Time Complexity: O(N) for each operation - a chain can contain everybody
// Space Complexity: O(N) - two arrays, and up to N nested calls of find
```

```python
# Approach: Parent pointers, no optimisation
class MergingCommunities:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        # the representative is its own parent
        if self.parent[x] == x:
            return x
        return self.find(self.parent[x])

    def connect(self, x, y):
        a, b = self.find(x), self.find(y)
        if a == b:
            return
        # one new arrow moves the whole community of y
        self.parent[b] = a
        self.size[a] += self.size[b]

    def get_community_size(self, x):
        return self.size[self.find(x)]

people = MergingCommunities(6)
people.connect(0, 1)
people.connect(2, 3)
print(people.get_community_size(1))  # 2
people.connect(1, 3)
print(people.get_community_size(0))  # 4
people.connect(0, 2)
print(people.get_community_size(2), people.get_community_size(5))  # 4 1

# Time Complexity: O(N) for each operation - a chain can contain everybody
# Space Complexity: O(N) - two arrays, and up to N nested calls of find
```

<a id="16-union-find-disjoint-sets-q1-union-by-size-and-path-compression"></a>

##### 3. Union by size and path compression **T(1) amortised, S(N)**

1. **Union by size**: compare the sizes of the two representatives. The larger one stays the root. On a tie, either choice is fine. `size[i]` is only up to date for representatives; nobody reads the others.
2. **What it guarantees.** Each time a person gets one step further from the root, their community at least **doubles**, because they were in the smaller half. That can happen only `log2 N` times, so no chain is longer than that, even without path compression.
3. **Path compression**: `find` stores the result in `parent[x]` on the way back from the recursion. The first call on a long chain does the walking. Later calls for the same people take one step.
4. **Together** they bring the average cost per operation down to `O(α(N))`. Here `α` is the inverse Ackermann function. It grows so slowly that it stays below 5 for any input you could ever store, so people call it "amortised `O(1)`": constant on average over many operations, though a single call can cost more.

> **Diagram:** `gr-path-compression` — One find(3) Flattens the Whole Chain. Before: 3 → 2 → 1 → 0. While the calls return, 3, 2 and 1 each learn that the root is 0. After: all three point directly to 0.

```javascript
// Approach: Union by size and path compression
class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.size = Array(n).fill(1);
    }

    find(x) {
        if (this.parent[x] === x) return x;
        // path compression: point straight to the representative
        this.parent[x] = this.find(this.parent[x]);
        return this.parent[x];
    }

    union(x, y) {
        const a = this.find(x), b = this.find(y);
        // same representative: already one community
        if (a === b) return;
        // the smaller community goes below the larger one
        if (this.size[a] > this.size[b]) {
            this.parent[b] = a;
            this.size[a] += this.size[b];
        } else {
            this.parent[a] = b;
            this.size[b] += this.size[a];
        }
    }

    getSize(x) {
        // only the representative knows the current size
        return this.size[this.find(x)];
    }
}

class MergingCommunities {
    constructor(n) {
        this.groups = new UnionFind(n);
    }

    connect(x, y) {
        this.groups.union(x, y);
    }

    getCommunitySize(x) {
        return this.groups.getSize(x);
    }
}

const people = new MergingCommunities(6);
people.connect(0, 1);
people.connect(2, 3);
console.log(people.getCommunitySize(1));  // 2
people.connect(1, 3);
console.log(people.getCommunitySize(0));  // 4
people.connect(0, 2);
console.log(people.getCommunitySize(2), people.getCommunitySize(5));  // 4 1

const one = new MergingCommunities(1);
one.connect(0, 0);
console.log(one.getCommunitySize(0));  // 1

const row = new MergingCommunities(1000);
for (let i = 1; i < 1000; i++) row.connect(i - 1, i);
console.log(row.getCommunitySize(500));  // 1000

// Time Complexity: O(1) amortised for connect and getCommunitySize (exactly: O(α(N))); O(N) to build
// Space Complexity: O(N) - parent and size; find is at most O(log N) calls deep
```

```python
# Approach: Union by size and path compression
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        if self.parent[x] == x:
            return x
        # path compression: point straight to the representative
        self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, x, y):
        a, b = self.find(x), self.find(y)
        # same representative: already one community
        if a == b:
            return
        # the smaller community goes below the larger one
        if self.size[a] > self.size[b]:
            self.parent[b] = a
            self.size[a] += self.size[b]
        else:
            self.parent[a] = b
            self.size[b] += self.size[a]

    def get_size(self, x):
        # only the representative knows the current size
        return self.size[self.find(x)]

class MergingCommunities:
    def __init__(self, n):
        self.groups = UnionFind(n)

    def connect(self, x, y):
        self.groups.union(x, y)

    def get_community_size(self, x):
        return self.groups.get_size(x)

people = MergingCommunities(6)
people.connect(0, 1)
people.connect(2, 3)
print(people.get_community_size(1))  # 2
people.connect(1, 3)
print(people.get_community_size(0))  # 4
people.connect(0, 2)
print(people.get_community_size(2), people.get_community_size(5))  # 4 1

one = MergingCommunities(1)
one.connect(0, 0)
print(one.get_community_size(0))  # 1

row = MergingCommunities(1000)
for i in range(1, 1000):
    row.connect(i - 1, i)
print(row.get_community_size(500))  # 1000

# Time Complexity: O(1) amortised for connect and get_community_size (exactly: O(α(N))); O(N) to build
# Space Complexity: O(N) - parent and size; find is at most O(log N) calls deep
```

> **Tip**
>
> **Union by rank** is the sister of union by size. Each root stores a rank, an upper limit for the height of its tree. The root with the lower rank goes below the other; only when both ranks are equal does the rank of the new root grow by 1. The cost is the same. Use union by size when you need the sizes anyway, as here.

> **Warning**
>
> Always connect the **representatives**, never `x` and `y` themselves. Writing `parent[y] = x` pulls only `y` and those below it out of their community and leaves the rest behind.

> **Interactive animation:** `code 14-q7`

---

<a id="17-fenwick-tree-binary-indexed-tree"></a>

## 17. Fenwick Tree (Binary Indexed Tree)

### Theory

- **Change one value** `O(log N)` <!-- great -->
- **Sum of the first i values** `O(log N)` <!-- great -->
- **Extra space** `O(N)` <!-- ok -->
- **Replaces** `prefix sums that must be rebuilt` <!-- great -->

A **Fenwick tree**, also called a **Binary Indexed Tree** (BIT), keeps running totals of an array whose values change. A prefix sum array answers a range in `O(1)`, but one changed value costs `O(N)` to repair. A Fenwick tree does both in `O(log N)`.

1. **One array, used as a tree.** `tree[i]` stores the sum of a block that ends at position `i`. Positions start at 1.
2. **The length of the block** is the lowest 1-bit of `i`, which is `i & -i`. So `tree[6]` covers positions 5 and 6, and `tree[8]` covers 1 to 8.
3. **Query**: add `tree[i]`, then subtract the lowest 1-bit from `i`, until it is 0.
4. **Update**: change `tree[i]`, then add the lowest 1-bit to `i`, until it is past the end.
5. **Sum of positions `l` to `r`**: `query(r) - query(l - 1)`.

```text
position     1   2   3   4   5   6   7   8
tree[1]     [ ]
tree[2]     [     ]
tree[3]             [ ]
tree[4]     [             ]
tree[5]                     [ ]
tree[6]                     [     ]
tree[7]                             [ ]
tree[8]     [                             ]

query(7) = tree[7] + tree[6] + tree[4]
```

<a id="17-fenwick-tree-binary-indexed-tree-the-code-to-remember"></a>

#### The code to remember

```javascript
// Fenwick tree: positions are 1 to size
class FenwickTree {
    constructor(size) {
        this.tree = new Array(size + 1).fill(0);
    }
    // add delta at one position
    update(index, delta) {
        while (index < this.tree.length) {
            this.tree[index] += delta;
            index += index & -index; // next block that contains this position
        }
    }
    // sum of the positions 1 to index
    query(index) {
        let sum = 0;
        while (index > 0) {
            sum += this.tree[index];
            index -= index & -index; // jump over the block just added
        }
        return sum;
    }
}

const tree = new FenwickTree(5);
[3, 2, 5, 1, 4].forEach((value, i) => tree.update(i + 1, value));
console.log(tree.query(3));  // 10
tree.update(2, 6); // position 2 grows from 2 to 8
console.log(tree.query(3));  // 16
console.log(tree.query(4) - tree.query(1));  // 14
```

```python
# Fenwick tree: positions are 1 to size
class FenwickTree:
    def __init__(self, size):
        self.tree = [0] * (size + 1)

    # add delta at one position
    def update(self, index, delta):
        while index < len(self.tree):
            self.tree[index] += delta
            index += index & -index  # next block that contains this position

    # sum of the positions 1 to index
    def query(self, index):
        total = 0
        while index > 0:
            total += self.tree[index]
            index -= index & -index  # jump over the block just added
        return total

tree = FenwickTree(5)
for i, value in enumerate([3, 2, 5, 1, 4]):
    tree.update(i + 1, value)
print(tree.query(3))  # 10
tree.update(2, 6)  # position 2 grows from 2 to 8
print(tree.query(3))  # 16
print(tree.query(4) - tree.query(1))  # 14
```

<a id="17-fenwick-tree-binary-indexed-tree-when-to-use-it"></a>

#### When to use it

1. Sums of ranges and changes of single values come **mixed**. Without changes, plain prefix sums are simpler.
2. **Counting smaller or larger values** seen so far: use the value as the position and add 1 for each number.
3. Values are large or negative? Replace each value by its **rank** first (coordinate compression). Counting inversions works this way.

### Implementation

<a id="17-fenwick-tree-binary-indexed-tree-q1"></a>

#### Q1. Fenwick Tree With Set and Range Sum

Extend the Fenwick tree from the theory: build it from an array in `O(N)`, set a value, and sum any range. Positions are 0-based for the caller.

**How it works**

1. Building with `N` updates costs `O(N log N)`. It is faster to let every block pass its sum on to the next larger block that contains it, at `i + (i & -i)`.
2. The tree can only **add**. To set a value, keep a copy of the array and add the difference between the new and the old value.
3. A range from `l` to `r` is the prefix up to `r` minus the prefix before `l`.

<a id="17-fenwick-tree-binary-indexed-tree-q1-build-in-one-pass"></a>

##### 1. Build in One Pass **T(N) build, T(log N) per operation, S(N)**

```javascript
class FenwickTree {
    constructor(values) {
        this.values = [...values];
        this.tree = [0, ...values];
        for (let i = 1; i < this.tree.length; i++) {
            const next = i + (i & -i); // the next larger block around this one
            if (next < this.tree.length) this.tree[next] += this.tree[i];
        }
    }
    set(index, value) {
        const delta = value - this.values[index];
        this.values[index] = value;
        for (let i = index + 1; i < this.tree.length; i += i & -i) this.tree[i] += delta;
    }
    // sum of the first count values
    prefix(count) {
        let sum = 0;
        for (let i = count; i > 0; i -= i & -i) sum += this.tree[i];
        return sum;
    }
    range(left, right) {
        return this.prefix(right + 1) - this.prefix(left);
    }
}

const sums = new FenwickTree([3, 2, 5, 1, 4]);
console.log(sums.tree.join(" "));  // 0 3 5 5 11 4
console.log(sums.range(1, 3), sums.range(0, 4));  // 8 15
sums.set(2, 10);
console.log(sums.range(1, 3), sums.range(0, 4));  // 13 20
```

```python
class FenwickTree:
    def __init__(self, values):
        self.values = values[:]
        self.tree = [0] + values
        for i in range(1, len(self.tree)):
            nxt = i + (i & -i)  # the next larger block around this one
            if nxt < len(self.tree):
                self.tree[nxt] += self.tree[i]

    def set(self, index, value):
        delta = value - self.values[index]
        self.values[index] = value
        i = index + 1
        while i < len(self.tree):
            self.tree[i] += delta
            i += i & -i

    # sum of the first count values
    def prefix(self, count):
        total, i = 0, count
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def range(self, left, right):
        return self.prefix(right + 1) - self.prefix(left)

sums = FenwickTree([3, 2, 5, 1, 4])
print(*sums.tree)  # 0 3 5 5 11 4
print(sums.range(1, 3), sums.range(0, 4))  # 8 15
sums.set(2, 10)
print(sums.range(1, 3), sums.range(0, 4))  # 13 20
```

> **Interactive animation:** `code n11-run`

---

<a id="18-segment-tree"></a>

## 18. Segment Tree

### Theory

- **Change one value** `O(log N)` <!-- great -->
- **Query a range** `O(log N)` <!-- great -->
- **Build** `O(N)` <!-- great -->
- **Extra space** `O(N)` <!-- ok -->

A **segment tree** answers questions about any range of an array, such as its sum, minimum or maximum, while single values may change. A Fenwick tree does this for sums. A segment tree works for every operation that joins two neighbouring parts into one answer.

1. **Each leaf** holds one value of the array.
2. **Each inner node** holds the answer for its whole range, computed from its two children.
3. **A query** needs only `O(log N)` nodes, because every range can be put together from a few complete blocks.
4. **An update** changes one leaf and the nodes above it, one per level.
5. **The invariant**: every inner node equals `combine(left child, right child)`.

```text
minimum of [5, 2, 8, 1]

              [1]  1               range 0 to 3
            /      \
       [2]  2      [3]  1          ranges 0 to 1 and 2 to 3
       /   \        /   \
   [4] 5  [5] 2  [6] 8  [7] 1      leaves: index + 4
```

<a id="18-segment-tree-segment-tree-or-fenwick-tree"></a>

#### Segment tree or Fenwick tree?

1. **Fenwick tree**: shorter code and half the memory. Good for sums, because a sum can be subtracted again.
2. **Segment tree**: also for minimum, maximum and greatest common divisor, where nothing can be subtracted.
3. **Lazy propagation** extends a segment tree so that a whole range can be changed in `O(log N)`. A node keeps a note of the change and passes it to its children only when somebody visits them. See [Q2](#18-segment-tree-q2).

### Implementation

<a id="18-segment-tree-q1"></a>

#### Q1. Segment Tree: Build, Update, Query

Build a tree over an array that returns the minimum of any range and allows single values to change.

**How it works**

1. With `N` values, the leaves stand at the indexes `N` to `2N - 1`. Node `i` combines its children `2i` and `2i + 1`.
2. Build from index `N - 1` down to 1, so that both children are ready before their parent.
3. An update changes one leaf and then every parent on the way up: `i = i / 2`, rounded down.
4. A query starts with both ends of the range on the leaf level and moves up. It takes a node when the parent would cover too much: a left end that is a right child, or a right end that is a left child.
5. Change `combine` and `neutral`, and the same tree returns sums or maximums.

<a id="18-segment-tree-q1-one-array-from-the-leaves-up"></a>

##### 1. One Array, From the Leaves Up **T(N) build, T(log N) per operation, S(N)**

```javascript
class SegmentTree {
    constructor(values, combine = Math.min, neutral = Infinity) {
        this.n = values.length;
        this.combine = combine;
        this.neutral = neutral;
        this.tree = [...new Array(this.n).fill(neutral), ...values];
        for (let i = this.n - 1; i > 0; i--) this.tree[i] = combine(this.tree[2 * i], this.tree[2 * i + 1]);
    }
    update(index, value) {
        let i = index + this.n;
        this.tree[i] = value;
        for (i >>= 1; i > 0; i >>= 1) this.tree[i] = this.combine(this.tree[2 * i], this.tree[2 * i + 1]);
    }
    // left and right are both included
    query(left, right) {
        let result = this.neutral;
        let l = left + this.n, r = right + this.n + 1;
        while (l < r) {
            if (l & 1) result = this.combine(result, this.tree[l++]);
            if (r & 1) result = this.combine(result, this.tree[--r]);
            l >>= 1;
            r >>= 1;
        }
        return result;
    }
}

const minimum = new SegmentTree([5, 2, 8, 1, 9, 3]);
console.log(minimum.query(0, 2), minimum.query(2, 5));  // 2 1
minimum.update(3, 7);
console.log(minimum.query(2, 5));  // 3
const sum = new SegmentTree([5, 2, 8, 1], (a, b) => a + b, 0);
console.log(sum.query(1, 3));  // 11
```

```python
class SegmentTree:
    def __init__(self, values, combine=min, neutral=float("inf")):
        self.n = len(values)
        self.combine = combine
        self.neutral = neutral
        self.tree = [neutral] * self.n + values
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = combine(self.tree[2 * i], self.tree[2 * i + 1])

    def update(self, index, value):
        i = index + self.n
        self.tree[i] = value
        i //= 2
        while i > 0:
            self.tree[i] = self.combine(self.tree[2 * i], self.tree[2 * i + 1])
            i //= 2

    # left and right are both included
    def query(self, left, right):
        result = self.neutral
        l, r = left + self.n, right + self.n + 1
        while l < r:
            if l % 2 == 1:
                result = self.combine(result, self.tree[l])
                l += 1
            if r % 2 == 1:
                r -= 1
                result = self.combine(result, self.tree[r])
            l //= 2
            r //= 2
        return result

minimum = SegmentTree([5, 2, 8, 1, 9, 3])
print(minimum.query(0, 2), minimum.query(2, 5))  # 2 1
minimum.update(3, 7)
print(minimum.query(2, 5))  # 3
total = SegmentTree([5, 2, 8, 1], lambda a, b: a + b, 0)
print(total.query(1, 3))  # 11
```

> **Interactive animation:** `code n12-run`

<a id="18-segment-tree-q2"></a>

#### Q2. Segment Tree With Lazy Propagation

Extend the segment tree so that a whole **range** can be changed at once: `add(left, right, delta)` and `sum(left, right)`.

**How it works**

1. Changing every leaf in a range would cost `O(N)`. Instead, stop at nodes whose range lies completely inside.
2. At such a node, correct its sum at once: `delta` times the number of values. Then leave a **note** for its children.
3. Before an operation goes below a node, it passes the note on to both children and clears it. This is called **push down**.
4. The invariant: the sum in a node is always correct for its range, except for the notes in the nodes above it.

<a id="18-segment-tree-q2-leave-a-note-and-pass-it-on-later"></a>

##### 1. Leave a Note and Pass It On Later **T(log N) per operation, S(N)**

```javascript
class LazySegmentTree {
    constructor(values) {
        this.n = values.length;
        this.sums = new Array(4 * this.n).fill(0);
        this.notes = new Array(4 * this.n).fill(0);
        this.build(values, 1, 0, this.n - 1);
    }
    build(values, node, from, to) {
        if (from === to) {
            this.sums[node] = values[from];
            return;
        }
        const mid = (from + to) >> 1;
        this.build(values, 2 * node, from, mid);
        this.build(values, 2 * node + 1, mid + 1, to);
        this.sums[node] = this.sums[2 * node] + this.sums[2 * node + 1];
    }
    // the whole range of this node grows by delta
    apply(node, from, to, delta) {
        this.sums[node] += delta * (to - from + 1);
        this.notes[node] += delta;
    }
    pushDown(node, from, to) {
        const mid = (from + to) >> 1;
        this.apply(2 * node, from, mid, this.notes[node]);
        this.apply(2 * node + 1, mid + 1, to, this.notes[node]);
        this.notes[node] = 0;
    }
    // left and right are both included
    add(left, right, delta, node = 1, from = 0, to = this.n - 1) {
        if (right < from || to < left) return; // outside
        if (left <= from && to <= right) { // completely inside
            this.apply(node, from, to, delta);
            return;
        }
        this.pushDown(node, from, to);
        const mid = (from + to) >> 1;
        this.add(left, right, delta, 2 * node, from, mid);
        this.add(left, right, delta, 2 * node + 1, mid + 1, to);
        this.sums[node] = this.sums[2 * node] + this.sums[2 * node + 1];
    }
    sum(left, right, node = 1, from = 0, to = this.n - 1) {
        if (right < from || to < left) return 0;
        if (left <= from && to <= right) return this.sums[node];
        this.pushDown(node, from, to);
        const mid = (from + to) >> 1;
        return this.sum(left, right, 2 * node, from, mid) + this.sum(left, right, 2 * node + 1, mid + 1, to);
    }
}

const tree = new LazySegmentTree([1, 2, 3, 4, 5, 6]);
console.log(tree.sum(0, 5), tree.sum(1, 3));  // 21 9
tree.add(1, 4, 10);
console.log(tree.sum(0, 5), tree.sum(1, 3), tree.sum(4, 4));  // 61 39 15
tree.add(0, 5, -1);
console.log(tree.sum(0, 5), tree.sum(0, 0));  // 55 0
```

```python
class LazySegmentTree:
    def __init__(self, values):
        self.n = len(values)
        self.sums = [0] * (4 * self.n)
        self.notes = [0] * (4 * self.n)
        self.build(values, 1, 0, self.n - 1)

    def build(self, values, node, start, end):
        if start == end:
            self.sums[node] = values[start]
            return
        mid = (start + end) // 2
        self.build(values, 2 * node, start, mid)
        self.build(values, 2 * node + 1, mid + 1, end)
        self.sums[node] = self.sums[2 * node] + self.sums[2 * node + 1]

    # the whole range of this node grows by delta
    def apply(self, node, start, end, delta):
        self.sums[node] += delta * (end - start + 1)
        self.notes[node] += delta

    def push_down(self, node, start, end):
        mid = (start + end) // 2
        self.apply(2 * node, start, mid, self.notes[node])
        self.apply(2 * node + 1, mid + 1, end, self.notes[node])
        self.notes[node] = 0

    # left and right are both included
    def add(self, left, right, delta, node=1, start=0, end=None):
        if end is None:
            end = self.n - 1
        if right < start or end < left:
            return  # outside
        if left <= start and end <= right:  # completely inside
            self.apply(node, start, end, delta)
            return
        self.push_down(node, start, end)
        mid = (start + end) // 2
        self.add(left, right, delta, 2 * node, start, mid)
        self.add(left, right, delta, 2 * node + 1, mid + 1, end)
        self.sums[node] = self.sums[2 * node] + self.sums[2 * node + 1]

    def sum(self, left, right, node=1, start=0, end=None):
        if end is None:
            end = self.n - 1
        if right < start or end < left:
            return 0
        if left <= start and end <= right:
            return self.sums[node]
        self.push_down(node, start, end)
        mid = (start + end) // 2
        return self.sum(left, right, 2 * node, start, mid) + self.sum(left, right, 2 * node + 1, mid + 1, end)

tree = LazySegmentTree([1, 2, 3, 4, 5, 6])
print(tree.sum(0, 5), tree.sum(1, 3))  # 21 9
tree.add(1, 4, 10)
print(tree.sum(0, 5), tree.sum(1, 3), tree.sum(4, 4))  # 61 39 15
tree.add(0, 5, -1)
print(tree.sum(0, 5), tree.sum(0, 0))  # 55 0
```

> **Interactive animation:** `code n32-run`

---

<a id="19-sparse-tables"></a>

## 19. Sparse Tables

### Theory

- **Query** `O(1)` <!-- great -->
- **Build** `O(N log N)` <!-- ok -->
- **Extra space** `O(N log N)` <!-- ok -->
- **Change a value** `build again` <!-- bad -->

A **sparse table** answers "what is the minimum of this range?" in `O(1)`. It works for arrays that **never change**. All blocks whose length is a power of two are computed in advance.

1. **Row `k`** holds the answer for every block of length `2^k`.
2. **Build**: one block of length 8 is two blocks of length 4, and so on.
3. **Query**: two blocks cover every range, one from the left end and one up to the right end. They may overlap.
4. **The condition**: seeing a value twice must not change the answer. That is true for minimum, maximum and greatest common divisor, but not for sums.

```text
index        0  1  2  3  4  5  6  7
value        5  2  4  7  6  3  1  9

minimum of 1 to 6 (length 6, largest block 4)
block 1 to 4   [2  4  7  6]             minimum 2
block 3 to 6         [7  6  3  1]       minimum 1
answer                                  minimum 1
```

<a id="19-sparse-tables-which-range-structure"></a>

#### Which range structure?

1. **Only sums, no changes**: a prefix sum array is enough.
2. **Minimum or maximum, no changes**: sparse table.
3. **Sums, single values change**: Fenwick tree.
4. **Everything else, or whole ranges change**: segment tree.

### Implementation

<a id="19-sparse-tables-q1"></a>

#### Q1. Sparse Table for Range Minimum

Prepare an array that never changes, so that the minimum of any range is found in `O(1)`.

**How it works**

1. Level `k` stores the minimum of every block with the length `2^k`. Level 0 is the array itself.
2. A block of level `k` consists of two neighbouring blocks of level `k - 1`. So each level is computed from the one before.
3. **Query**: take the largest power of two that fits into the range. One block starts at the left end, one block ends at the right end. Together they cover the whole range.
4. The two blocks may overlap. For a minimum this does not matter, because a value that is seen twice changes nothing.

<a id="19-sparse-tables-q1-blocks-with-a-length-of-1-2-4-8"></a>

##### 1. Blocks With a Length of 1, 2, 4, 8, ... **T(N log N) build, T(1) query, S(N log N)**

```javascript
class SparseTable {
    constructor(values) {
        this.levels = [values.slice()];
        for (let half = 1; 2 * half <= values.length; half *= 2) {
            const before = this.levels.at(-1), level = [];
            for (let i = 0; i + 2 * half <= values.length; i++) {
                level.push(Math.min(before[i], before[i + half]));
            }
            this.levels.push(level);
        }
    }
    // left and right are both included
    min(left, right) {
        const k = 31 - Math.clz32(right - left + 1); // largest k with 2^k <= length
        return Math.min(this.levels[k][left], this.levels[k][right - (1 << k) + 1]);
    }
}

const table = new SparseTable([5, 2, 4, 7, 6, 3, 1, 9]);
console.log(table.levels.length, table.levels[1].join(" "));  // 4 2 2 4 6 3 1 1
console.log(table.min(0, 2), table.min(2, 5), table.min(3, 3), table.min(0, 7));  // 2 3 7 1
```

```python
class SparseTable:
    def __init__(self, values):
        self.levels = [values[:]]
        half = 1
        while 2 * half <= len(values):
            before = self.levels[-1]
            self.levels.append([min(before[i], before[i + half]) for i in range(len(values) - 2 * half + 1)])
            half *= 2

    # left and right are both included
    def min(self, left, right):
        k = (right - left + 1).bit_length() - 1  # largest k with 2^k <= length
        level = self.levels[k]
        return min(level[left], level[right - (1 << k) + 1])

table = SparseTable([5, 2, 4, 7, 6, 3, 1, 9])
print(len(table.levels), *table.levels[1])  # 4 2 2 4 6 3 1 1
print(table.min(0, 2), table.min(2, 5), table.min(3, 3), table.min(0, 7))  # 2 3 7 1
```

> **Interactive animation:** `code n31-run`

---

<a id="20-interval-trees"></a>

## 20. Interval Trees

### Theory

- **Insert** `O(log N) if balanced` <!-- great -->
- **Find one overlap** `O(log N) if balanced` <!-- great -->
- **Without balancing** `O(N) worst case` <!-- bad -->
- **Extra space** `O(N)` <!-- ok -->

An **interval tree** stores pairs of start and end, for example meetings. It quickly finds the stored intervals that **overlap** a given one, without comparing it with all of them.

1. **The order**: it is a binary search tree, sorted by the start of the intervals.
2. **The extra value**: each node knows the latest end in its subtree, called `maxEnd`.
3. **What it is good for**: if `maxEnd` is not after the start of the question, the whole subtree is over before and can be skipped.
4. **Two intervals overlap** when `a.start < b.end` and `b.start < a.end`.

```text
                 [10, 12)  maxEnd 18
                /                  \
      [8, 9)  maxEnd 9        [14, 18)  maxEnd 18
                              /               \
                  [11, 13)  maxEnd 13    [16, 17)  maxEnd 17
```

<a id="20-interval-trees-when-to-use-it"></a>

#### When to use it

1. Intervals are **added while you ask**: calendars, bookings, reserved memory.
2. All intervals are known from the start and you ask only once? Then **sort them** by start instead.
3. Intervals that never overlap each other can live in a normal **search tree**. Only the two neighbours of the new one must be checked.

> **Warning**
>
> Decide first whether the end belongs to the interval. If it does, use `<=` in the comparison, because then `[1, 3]` and `[3, 5]` overlap.

### Implementation

<a id="20-interval-trees-q1"></a>

#### Q1. Interval Tree: Insert and Find Overlaps

Store intervals `[start, end)` and find all that overlap a given one. The end does not belong to the interval, so `[1, 3)` and `[3, 5)` do not overlap.

**How it works**

1. Use a binary search tree, ordered by `start`.
2. Every node also stores `maxEnd`, the **latest end** in its whole subtree. Correct it on the way down of each insertion.
3. Two intervals overlap when each one starts before the other one ends.
4. **Skip a subtree** if its `maxEnd` is not after the start of the question: everything in it is over before.
5. **Skip the right side** if the node itself starts at or after the end of the question: everything there starts even later.
6. This tree is not balanced. In practice, add `maxEnd` to an AVL or red-black tree, so that the height `H` stays `O(log N)`.

<a id="20-interval-trees-q1-search-tree-that-knows-the-latest-end"></a>

##### 1. Search Tree That Knows the Latest End **T(H + K) for K matches at best, S(N)**

```javascript
class IntervalNode {
    constructor(start, end) {
        this.start = start;
        this.end = end;
        this.maxEnd = end; // latest end in this subtree
        this.left = null;
        this.right = null;
    }
}

class IntervalTree {
    constructor() {
        this.root = null;
    }
    insert(start, end) {
        const added = new IntervalNode(start, end);
        if (!this.root) {
            this.root = added;
            return;
        }
        let node = this.root;
        while (true) {
            node.maxEnd = Math.max(node.maxEnd, end);
            const side = start < node.start ? "left" : "right";
            if (!node[side]) {
                node[side] = added;
                return;
            }
            node = node[side];
        }
    }
    // all stored intervals that overlap [start, end), sorted by start
    overlaps(start, end, node = this.root, result = []) {
        if (!node || node.maxEnd <= start) return result; // everything here is over before
        this.overlaps(start, end, node.left, result);
        if (node.start < end) {
            if (start < node.end) result.push([node.start, node.end]);
            this.overlaps(start, end, node.right, result);
        }
        return result;
    }
}

const calendar = new IntervalTree();
[[10, 12], [8, 9], [14, 18], [11, 13], [16, 17]].forEach(([start, end]) => calendar.insert(start, end));
const show = (intervals) => intervals.map(([start, end]) => start + "-" + end).join(" ") || "free";
console.log(show(calendar.overlaps(11, 15)));  // 10-12 11-13 14-18
console.log(show(calendar.overlaps(9, 10)));  // free
console.log(show(calendar.overlaps(17, 20)), calendar.root.maxEnd);  // 14-18 18
```

```python
class IntervalNode:
    def __init__(self, start, end):
        self.start = start
        self.end = end
        self.max_end = end  # latest end in this subtree
        self.left = None
        self.right = None

class IntervalTree:
    def __init__(self):
        self.root = None

    def insert(self, start, end):
        added = IntervalNode(start, end)
        if self.root is None:
            self.root = added
            return
        node = self.root
        while True:
            node.max_end = max(node.max_end, end)
            side = "left" if start < node.start else "right"
            if getattr(node, side) is None:
                setattr(node, side, added)
                return
            node = getattr(node, side)

    # all stored intervals that overlap [start, end), sorted by start
    def overlaps(self, start, end):
        result = []

        def walk(node):
            if node is None or node.max_end <= start:
                return  # everything here is over before
            walk(node.left)
            if node.start < end:
                if start < node.end:
                    result.append((node.start, node.end))
                walk(node.right)

        walk(self.root)
        return result

calendar = IntervalTree()
for start, end in [(10, 12), (8, 9), (14, 18), (11, 13), (16, 17)]:
    calendar.insert(start, end)

def show(intervals):
    return " ".join(str(start) + "-" + str(end) for start, end in intervals) or "free"

print(show(calendar.overlaps(11, 15)))  # 10-12 11-13 14-18
print(show(calendar.overlaps(9, 10)))  # free
print(show(calendar.overlaps(17, 20)), calendar.root.max_end)  # 14-18 18
```

> **Interactive animation:** `code n33-run`

---

<a id="unit-5"></a>

## Unit 5 — Quick Reference

Pictures, common mistakes and costs to look up.

---

<a id="21-mental-models-and-pitfalls"></a>

## 21. Mental Models and Pitfalls

### Theory

Most mistakes happen because the picture in your head is vague. For each structure there is a drawing that shows its state completely. Draw it, mark what is **settled**, and write down the one sentence that stays true.

<a id="21-mental-models-and-pitfalls-pictures-for-stacks-queues-heaps-and-hash-maps"></a>

#### Pictures for stacks, queues, heaps and hash maps

1. **Stack**: a pile. Only the top is reachable. *Invariant: what lies deeper came earlier.*
2. **Circular queue**: a clock with a hand at the front. After the last cell comes cell 0.
3. **Heap**: a tree in which only the top is known. *Invariant: no child beats its parent.* Brothers have no order.
4. **Hash map**: a row of drawers. The hash names the drawer, and inside it you still compare the keys.

<a id="21-mental-models-and-pitfalls-pictures-for-linked-data"></a>

#### Pictures for linked data

1. **Linked list**: boxes and arrows. For each line of code, cross out one arrow and draw one. If a box has no incoming arrow and no variable points to it, you have lost it.
2. **Fast and slow**: two runners on a track. On a straight track the fast one reaches the end while the slow one is in the middle. On a round track the fast one catches up by one step per move, so they must meet.
3. **Recursion**: a box for each call, drawn downwards, with the parameters inside. Write the return values beside the boxes on the way back up. *Invariant: every call returns what its promise says.*
4. **Tree recursion**: stand on one node and ask, "what do I need from my left and right child, and what do I report to my parent?" Do not follow the calls. *Invariant: the function returns the correct report for the subtree of its node.*
5. **Trie**: one path per word, shared at the start. A mark shows where a word ends.

> **Diagram:** `mm-report` — One Tree Node Asks Two Questions and Gives One Report. Balanced-tree check: left reports height 2, right reports height 1, the node reports 3.

<a id="21-mental-models-and-pitfalls-pictures-for-exploring-a-graph"></a>

#### Pictures for exploring a graph

1. **BFS**: a wave. Everything at distance `d` is finished before distance `d + 1` starts. *Invariant: the queue holds at most two neighbouring distances.*
2. **DFS**: one finger on a map and a trail behind it. The call stack **is** the trail.

> **Diagram:** `mm-wave` — BFS Is a Wave, DFS Is a Finger. The same grid: BFS numbers cells by distance, DFS numbers them along one long path.

> **Analogy** 🗺️
>
> **Picture it — a map, not the landscape**
>
> A map leaves out nearly everything and is useful because of that. Your drawing should also show only what the next decision needs: not the whole array, but the window, its sum and the best so far.
>
> Practise with three colours: **settled** (never touched again), **active** (being compared now), **unknown**. In every good algorithm the settled area grows with each step. If it does not, you have an endless loop.

> **Tip**
>
> Draw the picture **before** and **after** one step of the loop, then write the code that turns the first into the second. That is easier than writing the loop from its first line.

> **Warning**
>
> Draw an example that is large enough to show the problem: five to eight elements, one duplicate, and one value that breaks the pattern. With three elements, nearly every wrong idea works.

<a id="21-mental-models-and-pitfalls-edge-cases-to-run-every-time"></a>

#### Edge cases to run every time

1. **Size**: empty input, one element, two elements.
2. **Values**: all equal, already sorted, sorted the other way, zeros, negative numbers, the largest allowed number.
3. **Strings**: empty string, one letter, upper and lower case, spaces and punctuation.
4. **Linked lists**: no node, one node, the head or the tail is the node that changes, a loop.
5. **Trees**: no node, one node, only left children (depth `N`), equal values.
6. **Graphs**: no edges, two separate parts, a cycle, an edge from a node to itself, the start equals the goal.
7. **Matrices**: one row, one column, one cell, not square.

<a id="21-mental-models-and-pitfalls-javascript-traps"></a>

#### JavaScript traps

1. `nums.sort()` sorts as **text**: `[10, 9, 1]` becomes `[1, 10, 9]`. Always pass `(a, b) => a - b` for numbers.
2. `array.shift()` moves all other elements, so a BFS queue built on it can become `O(N^2)`. Read with an index: `for (let i = 0; i < queue.length; i++)`.
3. `Array(3).fill([])` puts the **same** array into each slot. Use `Array.from({ length: 3 }, () => [])`.
4. Arrays and objects are compared by reference. As a key in a `Map` or `Set`, use text or a number, such as `` `${r},${c}` `` or `r * cols + c`.

<a id="21-mental-models-and-pitfalls-python-traps"></a>

#### Python traps

1. `[[0] * 3] * 2` repeats **one** row. Use `[[0] * 3 for _ in range(2)]`.
2. `list.pop(0)` costs `O(N)`. Use `collections.deque` and `popleft()`.
3. `heapq` is a **min**-heap only. Push `-value` for a max-heap, and remember to turn the sign back.
4. The recursion limit is about 1,000 calls. A tree with 10,000 left children needs an explicit stack.
5. A default argument such as `seen=set()` is created once and shared by all calls. Use `None` and create it inside.

<a id="21-mental-models-and-pitfalls-common-mistakes-and-their-repair"></a>

#### Common mistakes and their repair

1. **Overwriting `next` before saving it** (linked lists) → save the next node on the first line of the loop.
2. **Marking a node as visited when it leaves the queue** (BFS) → mark it when it **enters**, or it is added many times.
3. **Comparing only parent and child** (search tree check) → pass a lower and an upper limit down.

---

<a id="22-cheat-sheet"></a>

## 22. Cheat Sheet

### Theory

One page to scan before an interview: costs, how to choose a structure, and an index of all questions in this course.

<a id="22-cheat-sheet-costs-of-the-data-structures"></a>

#### Costs of the data structures

1. **Array**: read by index `O(1)`; insert or delete at the end `O(1)`, elsewhere `O(N)`; search `O(N)`, sorted `O(log N)`.
2. **Hash map, hash set**: insert, find, delete `O(1)` on average, `O(N)` worst case.
3. **Linked list**: insert or delete at a known node `O(1)`; reach position `k` in `O(k)`.
4. **Stack, queue, deque**: add and remove at the ends `O(1)`.
5. **Heap**: read the top `O(1)`; push and pop `O(log N)`; build `O(N)`.
6. **Balanced search tree**: insert, find, delete `O(log N)`; an unbalanced one can fall to `O(N)`.
7. **Trie**: insert and find `O(L)` for a word of length `L`, whatever the number of words.
8. **Union-find** (with path compression and union by size): practically `O(1)` per operation.
9. **Graph** with `N` nodes and `E` edges: adjacency list `O(N + E)` space, matrix `O(N^2)` space; DFS and BFS `O(N + E)` on a list.
10. **Fenwick tree**: change one value `O(log N)`; sum of a prefix `O(log N)`. **Segment tree**: the same for sums, minimums and maximums of any range. With lazy propagation, a whole range also changes in `O(log N)`.
11. **Skip list**: search, insert and delete `O(log N)` on average. **Red-black tree, AVL tree, B-tree**: `O(log N)` guaranteed.
12. **Sparse table**: build `O(N log N)`; minimum of a range `O(1)`; no changes.
13. **Bloom filter** with `K` hashes: add and check `O(K)`. A "no" is certain, a "yes" is only probable.

<a id="22-cheat-sheet-which-structure-fits"></a>

#### Which structure fits?

1. "Pair, duplicate, count, group" in **unsorted** data → [hash map or set](#9-hash-maps-and-sets).
2. "Top `K`", "k-th largest", "merge `K` sorted", "median of a stream" → [heap](#13-heaps-and-priority-queues).
3. "Prefix of a word, dictionary, autocomplete, wildcard" → [trie](#14-tries).
4. "Insert and remove at a place I already hold" → [doubly linked list](#5-doubly-and-circular-linked-lists). "Read position i" → [array](#1-arrays).
5. "Who is connected to whom?" → [graph](#15-graphs). "Are these two in the same group?", while groups merge → [union-find](#16-union-find-disjoint-sets).
6. "Newest first" → [stack](#7-stacks). "Oldest first" → [queue](#8-queues-and-deques). "Both ends" → deque.
7. "Smallest or largest key", "range of keys", "in sorted order" while the data changes → [binary search tree](#11-binary-search-trees).
8. "Sum of a range" while single values change → [Fenwick tree](#17-fenwick-tree-binary-indexed-tree). Minimum or maximum of a range → [segment tree](#18-segment-tree), or [sparse table](#19-sparse-tables) if nothing changes.
9. "Which intervals overlap this one?" → [interval tree](#20-interval-trees).
10. "Next larger value" → monotonic stack ([Q4 of Stacks, Implementation](#7-stacks-q4)). "Maximum of each window" → monotonic queue ([Q4 of Queues and Deques](#8-queues-and-deques-q4)).
11. "Have I probably seen this?" with little memory → Bloom filter ([Q5 of Hash Maps and Sets](#9-hash-maps-and-sets-q5)).
12. "Sorted keys on a disk" → [B-tree](#12-b-trees).

<a id="22-cheat-sheet-words-that-are-easy-to-confuse"></a>

#### Words that are easy to confuse

1. **Subarray / substring**: neighbours, in order. **Subsequence**: in order, gaps allowed. **Subset**: order does not matter.
2. **Depth** of a node: steps from the root. **Height** of a node: steps to its deepest leaf.
3. **Complete tree**: filled level by level from the left (heaps). **Balanced tree**: heights of the two sides differ by at most 1 at each node.
4. **Amortised** `O(1)`: a single step may be expensive, but the total over `N` steps is `O(N)`.
5. **Directed acyclic graph (DAG)**: arrows and no cycles. Only such a graph has a topological order.

<a id="22-cheat-sheet-index-of-all-questions"></a>

#### Index of all questions

The cost is that of the last approach shown in each question. Open the link to see all approaches.

- **[Arrays](#1-arrays)**
  - Implementation
    1. [Dynamic Array From Scratch](#1-arrays-q1) `T(1) amortised append, S(N)`
    2. [Bitset From Scratch](#1-arrays-q2) `T(1) per flag, S(N / 32)`
  - Operations and Transformations
    1. [Count the Occurrences of an Element (Linear Search)](#1-arrays-op1) `T(N), S(1)`
    2. [Reverse an Array](#1-arrays-op2) `T(N), S(1)`
    3. [Reverse an Array in a Range](#1-arrays-op3) `T(N), S(1)`
    4. [Rotate an Array](#1-arrays-op4) `T(N), S(1)`
- **[2D Arrays (Matrices)](#2-2d-arrays-matrices)**
  - Implementation
    1. [Create and Print a 2D Array](#2-2d-arrays-matrices-q1) `T(N × M), S(N × M)`
    2. [Row-Wise Sum](#2-2d-arrays-matrices-q2) `T(N × M), S(1)`
    3. [Column-Wise Sum](#2-2d-arrays-matrices-q3) `T(N × M), S(1)`
    4. [Print the Main Diagonal of a Square Matrix](#2-2d-arrays-matrices-q4) `T(N), S(1)`
    5. [Print the Anti-Diagonal of a Square Matrix](#2-2d-arrays-matrices-q5) `T(N), S(1)`
    6. [Sparse Matrix](#2-2d-arrays-matrices-q6) `T(1) per cell, S(K) for K non-zero values`
  - Operations and Transformations
    1. [Transpose a Square Matrix](#2-2d-arrays-matrices-op1) `T(N^2), S(1)`
    2. [Rotate a Matrix by 90 Degrees Clockwise](#2-2d-arrays-matrices-op2) `T(N^2), S(1)`
    3. [Add Two Matrices](#2-2d-arrays-matrices-op3) `T(N × M), S(N × M)`
- **[Strings](#3-strings)**
  - Implementation
    1. [String Builder From Scratch](#3-strings-q1) `T(1) amortised per character, S(N)`
    2. [Toggle the Case of Each Character](#3-strings-q2) `T(N), S(N)`
    3. [Reverse a String](#3-strings-q3) `T(N), S(N)`
    4. [Reverse the Words of a Sentence](#3-strings-q4) `T(N), S(N)`
    5. [Count the Occurrences of a Substring](#3-strings-q5) `T(N × M), S(M)`
  - Operations and Transformations
    1. [Is the Given Substring a Palindrome?](#3-strings-op1) `T(N), S(1)`
- **[Linked Lists](#4-linked-lists)**
  - Implementation
    1. [Singly Linked List Implementation](#4-linked-lists-q1) `T(N), S(N)`
    2. [Print a Linked List](#4-linked-lists-q2) `T(N), S(1)`
    3. [Get the K-th Element](#4-linked-lists-q3) `T(K), S(1)`
    4. [Search for a Value](#4-linked-lists-q4) `T(N), S(1)`
    5. [Size of a Linked List](#4-linked-lists-q5) `T(N), S(1)`
    6. [Insert a Node at Position P](#4-linked-lists-q6) `T(min(P, N)), S(1)`
    7. [Delete a Node](#4-linked-lists-q7) `T(N), S(1)`
  - Operations and Transformations
    1. [Linked List Reversal](#4-linked-lists-op1) `T(N), S(N)`
    2. [Reverse a Part of a Linked List (Reverse List II)](#4-linked-lists-op2) `T(N), S(1)`
    3. [Reverse in Groups of K](#4-linked-lists-op3) `T(N), S(1)`
    4. [Swap List Nodes in Pairs](#4-linked-lists-op4) `T(N), S(1)`
    5. [Remove the Kth Last Node From a Linked List](#4-linked-lists-op5) `T(N), S(1)`
    6. [Remove Duplicates from Sorted List](#4-linked-lists-op6) `T(N), S(1)`
    7. [Linked List Midpoint](#4-linked-lists-op7) `T(N), S(1)`
    8. [Merge Two Sorted Lists](#4-linked-lists-op8) `T(N + M), S(1)`
    9. [Sort Linked List](#4-linked-lists-op9) `T(N log N), S(log N)`
    10. [Reorder a List](#4-linked-lists-op10) `T(N), S(1)`
    11. [Partition a List](#4-linked-lists-op11) `T(N), S(1)`
    12. [Palindromic Linked List](#4-linked-lists-op12) `T(N), S(1)`
    13. [Linked List Loop](#4-linked-lists-op13) `T(N), S(1)`
    14. [Find the Start of the Cycle](#4-linked-lists-op14) `T(N), S(1)`
    15. [Remove the Cycle](#4-linked-lists-op15) `T(N), S(1)`
    16. [Copy List with Random Pointer](#4-linked-lists-op16) `T(N), S(1)`
    17. [Flatten a 2D Linked List](#4-linked-lists-op17) `T(N × K), S(N)`
    18. [Flatten a Multi-Level Linked List](#4-linked-lists-op18) `T(N), S(1)`
- **[Doubly and Circular Linked Lists](#5-doubly-and-circular-linked-lists)**
  - Implementation
    1. [Doubly Linked List Class](#5-doubly-and-circular-linked-lists-q1) `T(1) per change, S(N)`
    2. [Circular Linked List Class](#5-doubly-and-circular-linked-lists-q2) `T(1) at both ends, S(N)`
  - Operations and Transformations
    1. [Insert a Node Just Before the Tail](#5-doubly-and-circular-linked-lists-op1) `T(1), S(1)`
    2. [Delete a Node From a Doubly Linked List](#5-doubly-and-circular-linked-lists-op2) `T(1), S(1)`
- **[Skip Lists](#6-skip-lists)**
  - Implementation
    1. [Skip List: Insert, Search, Delete](#6-skip-lists-q1) `T(log N) average, S(N)`
- **[Stacks](#7-stacks)**
  - Implementation
    1. [Stack on a Fixed-Size Array](#7-stacks-q1) `T(1), S(1)`
    2. [Stack on a Dynamic Array](#7-stacks-q2) `T(1), S(N)`
    3. [Stack on a Linked List](#7-stacks-q3) `T(1), S(N)`
    4. [Monotonic Stack](#7-stacks-q4) `T(1) amortised, S(N)`
  - Operations and Transformations
    1. [Sort a Stack With Another Stack](#7-stacks-op1) `T(N^2), S(N)`
- **[Queues and Deques](#8-queues-and-deques)**
  - Implementation
    1. [Queue Implementation](#8-queues-and-deques-q1) `T(1), S(N)`
    2. [Circular Queue (Ring Buffer)](#8-queues-and-deques-q2) `T(1) per operation, S(K)`
    3. [Double-Ended Queue (Deque) Implementation](#8-queues-and-deques-q3) `T(1), S(N)`
    4. [Monotonic Queue](#8-queues-and-deques-q4) `T(1) amortised, S(K)`
- **[Hash Maps and Sets](#9-hash-maps-and-sets)**
  - Implementation
    1. [Hash Map Implementation](#9-hash-maps-and-sets-q1) `T(1), S(N)`
    2. [Hash Map With Open Addressing](#9-hash-maps-and-sets-q2) `T(1) average, S(N)`
    3. [Hash Set From Scratch](#9-hash-maps-and-sets-q3) `T(1) average, S(N)`
    4. [Multiset (Counter)](#9-hash-maps-and-sets-q4) `T(1) average, S(D) for D different values`
    5. [Bloom Filter](#9-hash-maps-and-sets-q5) `T(K) per operation, S(M) bits`
    6. [Does the Element Exist? Many Queries](#9-hash-maps-and-sets-q6) `T(N + Q), S(N)`
- **[Binary Trees](#10-binary-trees)**
  - Implementation
    1. [Binary Tree Class](#10-binary-trees-q1) `T(N) per operation, S(W) for the widest level`
    2. [Preorder Traversal](#10-binary-trees-q2) `T(N), S(H)`
    3. [Inorder Traversal](#10-binary-trees-q3) `T(N), S(H)`
    4. [Postorder Traversal](#10-binary-trees-q4) `T(N), S(H)`
    5. [Iterative Inorder Traversal](#10-binary-trees-q5) `T(N), S(H)`
    6. [Iterative Level-Order Traversal](#10-binary-trees-q6) `T(N^2), S(W)`
    7. [Morris Inorder Traversal](#10-binary-trees-q7) `T(N), S(1)`
    8. [N-ary Tree](#10-binary-trees-q8) `T(N) per search, S(N)`
  - Operations and Transformations
    1. [Height of a Binary Tree, Counted in Edges](#10-binary-trees-op1) `T(N), S(N)`
    2. [Height of a Binary Tree, Counted in Nodes](#10-binary-trees-op2) `T(N), S(N)`
    3. [Diameter of a Binary Tree](#10-binary-trees-op3) `T(N), S(H)`
    4. [Balanced Binary Tree Validation](#10-binary-trees-op4) `T(N), S(H)`
    5. [Identical Binary Trees](#10-binary-trees-op5) `T(min(N, M)), S(min(H1, H2))`
    6. [Invert Binary Tree](#10-binary-trees-op6) `T(N), S(H)`
    7. [Binary Tree Symmetry](#10-binary-trees-op7) `T(N), S(H)`
    8. [Connect Each Node to Its Right Neighbour (Next Pointer)](#10-binary-trees-op8) `T(N^2), S(W)`
    9. [Flatten a Binary Tree to a Linked List](#10-binary-trees-op9) `T(N), S(1)`
    10. [Build Binary Tree From Preorder and Inorder Traversals](#10-binary-trees-op10) `T(N), S(N)`
    11. [Build a Binary Tree From Inorder and Postorder](#10-binary-trees-op11) `T(N^2), S(H)`
    12. [Serialize and Deserialize a Binary Tree](#10-binary-trees-op12) `T(N), S(N)`
- **[Binary Search Trees](#11-binary-search-trees)**
  - Implementation
    1. [Insert a Value](#11-binary-search-trees-q1) `T(H), S(1)`
    2. [Search in a Binary Search Tree](#11-binary-search-trees-q2) `T(H), S(H)`
    3. [Smallest Value](#11-binary-search-trees-q3) `T(H), S(H)`
    4. [Largest Value](#11-binary-search-trees-q4) `T(H), S(H)`
    5. [Delete a Value](#11-binary-search-trees-q5) `T(H), S(H)`
    6. [Build a Balanced Search Tree From a Sorted Array](#11-binary-search-trees-q6) `T(N), S(log N)`
    7. [AVL Tree: A Search Tree That Balances Itself](#11-binary-search-trees-q7) `T(log N) per insert, S(log N)`
    8. [Red-Black Tree](#11-binary-search-trees-q8) `T(log N) per insert, S(N)`
  - Operations and Transformations
    1. [Binary Search Tree Validation](#11-binary-search-trees-op1) `T(N), S(H)`
    2. [Does Every Node Have Only One Child?](#11-binary-search-trees-op2) `T(N), S(1)`
    3. [Kth Smallest Number in a Binary Search Tree](#11-binary-search-trees-op3) `T(H + K), S(H)`
    4. [Recover a Search Tree With Two Swapped Nodes](#11-binary-search-trees-op4) `T(N), S(1)`
    5. [Delete From an AVL Tree](#11-binary-search-trees-op5) `T(log N) per delete, S(log N)`
    6. [Delete From a Red-Black Tree](#11-binary-search-trees-op6) `T(log N) per delete, S(N)`
- **[B-Trees](#12-b-trees)**
  - Implementation
    1. [B-Tree: Search and Insert](#12-b-trees-q1) `T(log N) per operation, S(N)`
  - Operations and Transformations
    1. [Delete From a B-Tree](#12-b-trees-op1) `T(log N) per delete, S(N)`
- **[Heaps and Priority Queues](#13-heaps-and-priority-queues)**
  - Implementation
    1. [Min-Heap Class](#13-heaps-and-priority-queues-q1) `T(log N), S(N)`
    2. [Max-Heap Class](#13-heaps-and-priority-queues-q2) `T(log N), S(N)`
    3. [Insert Into a Min-Heap](#13-heaps-and-priority-queues-q3) `T(log N), S(1)`
    4. [Extract the Minimum](#13-heaps-and-priority-queues-q4) `T(log N), S(1)`
    5. [Build a Min-Heap From an Array](#13-heaps-and-priority-queues-q5) `T(N), S(1)`
    6. [Build a Max-Heap From an Array](#13-heaps-and-priority-queues-q6) `T(N), S(1)`
    7. [Priority Queue](#13-heaps-and-priority-queues-q7) `T(log N), S(N)`
  - Operations and Transformations
    1. [Is This Array a Min-Heap?](#13-heaps-and-priority-queues-op1) `T(N), S(1)`
    2. [Heap Queries](#13-heaps-and-priority-queues-op2) `T(N log N), S(N)`
    3. [Heap Sort](#13-heaps-and-priority-queues-op3) `T(N log N), S(1)`
- **[Tries](#14-tries)**
  - Implementation
    1. [Design a Trie](#14-tries-q1) `T(K), S(K)`
    2. [Compressed Trie (Radix Tree)](#14-tries-q2) `T(L) per word, S(W) nodes for W words`
    3. [Binary Trie](#14-tries-q3) `T(B) per number with B bits, S(N × B)`
  - Operations and Transformations
    1. [Insert and Search Words with Wildcards](#14-tries-op1) `T(K) or T(26^K), S(K)`
- **[Graphs](#15-graphs)**
  - Implementation
    1. [Store a Graph](#15-graphs-q1) `T(V + E), S(V + E)`
    2. [Graph Class](#15-graphs-q2) `T(1) per edge, S(N + E)`
    3. [Depth-First Traversal of an Undirected Graph](#15-graphs-q3) `T(V + E), S(V)`
    4. [Breadth-First Traversal](#15-graphs-q4) `T(V^2 + E), S(V)`
  - Operations and Transformations
    1. [Is There a Path in a Directed Graph?](#15-graphs-op1) `T(A + M), S(A + M)`
    2. [Detect a Cycle in a Directed Graph](#15-graphs-op2) `T(V + E), S(V + E)`
    3. [Bipartite Graph Validation](#15-graphs-op3) `T(N + E), S(N)`
    4. [Graph Deep Copy](#15-graphs-op4) `T(N + E), S(N)`
- **[Union-Find (Disjoint Sets)](#16-union-find-disjoint-sets)**
  - Implementation
    1. [Merging Communities](#16-union-find-disjoint-sets-q1) `T(1) amortised, S(N)`
- **[Fenwick Tree (Binary Indexed Tree)](#17-fenwick-tree-binary-indexed-tree)**
  - Implementation
    1. [Fenwick Tree With Set and Range Sum](#17-fenwick-tree-binary-indexed-tree-q1) `T(N) build, T(log N) per operation, S(N)`
- **[Segment Tree](#18-segment-tree)**
  - Implementation
    1. [Segment Tree: Build, Update, Query](#18-segment-tree-q1) `T(N) build, T(log N) per operation, S(N)`
    2. [Segment Tree With Lazy Propagation](#18-segment-tree-q2) `T(log N) per operation, S(N)`
- **[Sparse Tables](#19-sparse-tables)**
  - Implementation
    1. [Sparse Table for Range Minimum](#19-sparse-tables-q1) `T(N log N) build, T(1) query, S(N log N)`
- **[Interval Trees](#20-interval-trees)**
  - Implementation
    1. [Interval Tree: Insert and Find Overlaps](#20-interval-trees-q1) `T(H + K) for K matches at best, S(N)`
