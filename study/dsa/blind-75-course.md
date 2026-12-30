<!--
Source: blind-75-course.html
Title: Blind 75 Course | TechToday
Description: All 75 questions of the Blind 75 list in the original order: array, binary, dynamic programming, graph, interval, linked list, matrix, string, tree and heap, with the official LeetCode samples and constraints and animated solutions in JavaScript and Python.
Theme-color: #0b0d10
Stylesheets: dsa-study.css, ../../site-header.css
Scripts: dsa-a2z-walk.js, dsa-my-diagrams.js, dsa-study.js
Body-class: is-all is-a2z is-patterns is-blind75
Back-href: dsa-courses.html
Back-label: DSA Courses
Footer: Blind 75 Course
-->

Navigation: [TechToday](../../index.html) · [← DSA Courses](dsa-courses.html)

<a id="blind-75-course"></a>

# Blind 75

Updated on 28 Dec 2026

All questions of the original [Blind 75 list](https://www.teamblind.com/post/new-year-gift-curated-list-of-top-75-leetcode-questions-to-save-your-time-oam1oreu), in the same order and with the same sections. Each question shows its LeetCode samples and constraints, explains how to find the idea, and has tested solutions in JavaScript and Python. Every animation replays a real run of the code line by line.

<a id="table-of-contents"></a>

## Table of Contents

1. [Array](#1-array)
2. [Binary](#2-binary)
3. [Dynamic Programming](#3-dynamic-programming)
4. [Graph](#4-graph)
5. [Interval](#5-interval)
6. [Linked List](#6-linked-list)
7. [Matrix](#7-matrix)
8. [String](#8-string)
9. [Tree](#9-tree)
10. [Heap](#10-heap)
11. [Pattern Guide and Checklists](#11-pattern-guide-and-checklists)

---

<a id="1-array"></a>

## 1. Array

### Theory

Most array questions have a simple solution with two loops. Each idea below removes the inner loop, because it remembers something from the items already seen.

1. **Remember in a map or set**: "Have I seen the partner of this number?" takes one step (Two Sum, Contains Duplicate).
2. **Carry one value along**: the cheapest price so far, the best sum that ends here, the product of everything on the left.
3. **Two pointers**: start at both ends and drop the side that can never win (3Sum, Container With Most Water).
4. **Binary search**: if at least one half is still in order, you can throw away half of the array in each step.

> **Diagram:** `dm11-kadane-step`

<a id="1-array-how-to-choose"></a>

#### How to choose

1. "Pair with a sum": hash map if the array is unsorted, two pointers if it is sorted.
2. "Contiguous part": think of a running value, and of the moment to restart it.
3. "Sorted" or "rotated", and `O(log N)`: binary search.
4. "Without the current item": one pass from the left and one from the right.

<a id="1-array-two-pointers-in-a-sorted-array"></a>

#### Two pointers in a sorted array

If the sum is too small, only a larger left value can help. If it is too large, only a smaller right value can help. So each comparison removes one item for good.

> **Diagram:** `th-two-pointers`

```javascript
function pairWithSum(sorted, target) {
    let left = 0, right = sorted.length - 1;
    while (left < right) {
        const sum = sorted[left] + sorted[right];
        if (sum === target) return [sorted[left], sorted[right]];
        if (sum < target) left++;
        else right--;
    }
    return null;
}

console.log(pairWithSum([1, 3, 4, 6, 9], 10));  // [ 1, 9 ]
```

```python
def pair_with_sum(sorted_nums, target):
    left, right = 0, len(sorted_nums) - 1
    while left < right:
        total = sorted_nums[left] + sorted_nums[right]
        if total == target:
            return [sorted_nums[left], sorted_nums[right]]
        if total < target:
            left += 1
        else:
            right -= 1
    return None

print(pair_with_sum([1, 3, 4, 6, 9], 10))  # [1, 9]
```

> **Analogy** 🎒
>
> **Picture it — a hiker with a small notebook**
>
> You walk past every house only once. You cannot go back, but you may write one line into your notebook. The whole art is to decide **what** to write: the lowest price, the best sum, or the numbers you have met.

> **Tip**
>
> Say the simple solution and its time first. Then name the work that is repeated. The better solution always removes exactly this work.

> **Warning**
>
> Test with one item, with equal items, and with only negative numbers. These three cases break most first versions.

### Questions

<a id="1-array-q1"></a>

#### Q1. Two Sum `Easy`

You get an array `nums` and a number `target`. Return the **indexes** of the two numbers that add up to `target`. Exactly one pair works, and the same item cannot be used twice. Any order of the two indexes is fine.

[LeetCode 1: Two Sum](https://leetcode.com/problems/two-sum/)

**Examples**

```text
Example 1
Input:  nums = [2,7,11,15], target = 9
Output: [0,1]

Example 2
Input:  nums = [3,2,4], target = 6
Output: [1,2]

Example 3
Input:  nums = [3,3], target = 6
Output: [0,1]
```

**Constraints**

- `2 <= nums.length <= 10^4`
- `-10^9 <= nums[i] <= 10^9`
- `-10^9 <= target <= 10^9`
- Only one valid answer exists.

**How to think about it**

1. For the number `x` you need exactly one partner: `target - x`.
2. The question then becomes "have I already seen this partner, and where?". A map answers that in one step.

> **Diagram:** `dm81-hashset-lookup`

<a id="1-array-q1-try-every-pair"></a>

##### 1. Try every pair **T(N^2), S(1)**

Two loops over all pairs `i < j`. For each `i`, the inner loop searches for one specific number, `target - nums[i]`.

```javascript
// Approach: Try every pair
function twoSum(nums, target) {
    for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] === target) return [i, j];
        }
    }
    return [-1, -1];
}

console.log(JSON.stringify(twoSum([2, 7, 11, 15], 9)));  // [0,1]
console.log(JSON.stringify(twoSum([3, 2, 4], 6)));  // [1,2]
console.log(JSON.stringify(twoSum([3, 3], 6)));  // [0,1]

// Time Complexity: O(N^2) - all pairs
// Space Complexity: O(1) - two indexes
```

```python
# Approach: Try every pair
def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return [-1, -1]

print(two_sum([2, 7, 11, 15], 9))  # [0, 1]
print(two_sum([3, 2, 4], 6))  # [1, 2]
print(two_sum([3, 3], 6))  # [0, 1]

# Time Complexity: O(N^2) - all pairs
# Space Complexity: O(1) - two indexes
```

<a id="1-array-q1-remember-what-you-have-seen"></a>

##### 2. Remember what you have seen **T(N), S(N)**

Replace the inner search by a map lookup. For each item ask: have I already seen its partner? Look first and store afterwards, so an item is never paired with itself.

```javascript
// Approach: Remember what you have seen
function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need), i];
        seen.set(nums[i], i);
    }
    return [-1, -1];
}

console.log(JSON.stringify(twoSum([2, 7, 11, 15], 9)));  // [0,1]
console.log(JSON.stringify(twoSum([3, 2, 4], 6)));  // [1,2]
console.log(JSON.stringify(twoSum([3, 3], 6)));  // [0,1]

// Time Complexity: O(N) - one pass
// Space Complexity: O(N) - one entry per item
```

```python
# Approach: Remember what you have seen
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return [-1, -1]

print(two_sum([2, 7, 11, 15], 9))  # [0, 1]
print(two_sum([3, 2, 4], 6))  # [1, 2]
print(two_sum([3, 3], 6))  # [0, 1]

# Time Complexity: O(N) - one pass
# Space Complexity: O(N) - one entry per item
```

> **Interactive animation:** `code 1-q`

<a id="1-array-q2"></a>

#### Q2. Best Time to Buy and Sell Stock `Easy`

`prices[i]` is the price of a stock on day `i`. Buy on one day and sell on a **later** day. Return the largest possible profit, or `0` if no trade makes money.

[LeetCode 121: Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)

**Examples**

```text
Example 1
Input:  prices = [7,1,5,3,6,4]
Output: 5

Example 2
Input:  prices = [7,6,4,3,1]
Output: 0
```

**Constraints**

- `1 <= prices.length <= 10^5`
- `0 <= prices[i] <= 10^4`

**How to think about it**

1. The best day to sell depends only on the cheapest day **before** it.
2. So one pass is enough if you carry the cheapest price along.

<a id="1-array-q2-try-every-pair-of-days"></a>

##### 1. Try every pair of days **T(N^2), S(1)**

Fix the day you buy and try every later day to sell. Correct, but far too slow for 100,000 days.

```javascript
// Approach: Try every pair of days
function maxProfit(prices) {
    let best = 0;
    for (let buy = 0; buy < prices.length; buy++) {
        for (let sell = buy + 1; sell < prices.length; sell++) {
            best = Math.max(best, prices[sell] - prices[buy]);
        }
    }
    return best;
}

console.log(maxProfit([7, 1, 5, 3, 6, 4]));  // 5
console.log(maxProfit([7, 6, 4, 3, 1]));  // 0

// Time Complexity: O(N^2) - every buying day with every later day
// Space Complexity: O(1) - one number
```

```python
# Approach: Try every pair of days
def max_profit(prices):
    best = 0
    for buy in range(len(prices)):
        for sell in range(buy + 1, len(prices)):
            best = max(best, prices[sell] - prices[buy])
    return best

print(max_profit([7, 1, 5, 3, 6, 4]))  # 5
print(max_profit([7, 6, 4, 3, 1]))  # 0

# Time Complexity: O(N^2) - every buying day with every later day
# Space Complexity: O(1) - one number
```

<a id="1-array-q2-cheapest-price-so-far"></a>

##### 2. Cheapest price so far **T(N), S(1)**

If you sell today, the best day to buy was the cheapest day before. Keep this price and compare the profit of every day.

```javascript
// Approach: Cheapest price so far
function maxProfit(prices) {
    let cheapest = Infinity, best = 0;
    for (const p of prices) {
        cheapest = Math.min(cheapest, p);
        best = Math.max(best, p - cheapest);
    }
    return best;
}

console.log(maxProfit([7, 1, 5, 3, 6, 4]));  // 5
console.log(maxProfit([7, 6, 4, 3, 1]));  // 0

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - two numbers
```

```python
# Approach: Cheapest price so far
def max_profit(prices):
    cheapest, best = float("inf"), 0
    for p in prices:
        cheapest = min(cheapest, p)
        best = max(best, p - cheapest)
    return best

print(max_profit([7, 1, 5, 3, 6, 4]))  # 5
print(max_profit([7, 6, 4, 3, 1]))  # 0

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - two numbers
```

> **Interactive animation:** `code 121-q`

<a id="1-array-q3"></a>

#### Q3. Contains Duplicate `Easy`

Return `true` if any value appears **at least twice** in the array, and `false` if all values are different.

[LeetCode 217: Contains Duplicate](https://leetcode.com/problems/contains-duplicate/)

**Examples**

```text
Example 1
Input:  nums = [1,2,3,1]
Output: true

Example 2
Input:  nums = [1,2,3,4]
Output: false

Example 3
Input:  nums = [1,1,1,3,3,4,3,2,4,2]
Output: true
```

**Constraints**

- `1 <= nums.length <= 10^5`
- `-10^9 <= nums[i] <= 10^9`

**How to think about it**

1. "Have I seen this before?" is the typical question for a set.
2. Without extra memory, sorting helps: equal values become neighbours.

<a id="1-array-q3-sort-and-compare-neighbours"></a>

##### 1. Sort and compare neighbours **T(N log N), S(1)**

After sorting, two equal values stand next to each other. One pass over the neighbours finds them.

```javascript
// Approach: Sort and compare neighbours
function containsDuplicate(nums) {
    nums.sort((a, b) => a - b);
    for (let i = 1; i < nums.length; i++) {
        if (nums[i] === nums[i - 1]) return true;
    }
    return false;
}

console.log(containsDuplicate([1, 2, 3, 1]));  // true
console.log(containsDuplicate([1, 2, 3, 4]));  // false
console.log(containsDuplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]));  // true

// Time Complexity: O(N log N) - the sorting
// Space Complexity: O(1) - sorts in place
```

```python
# Approach: Sort and compare neighbours
def contains_duplicate(nums):
    nums.sort()
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            return True
    return False

print(contains_duplicate([1, 2, 3, 1]))  # True
print(contains_duplicate([1, 2, 3, 4]))  # False
print(contains_duplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]))  # True

# Time Complexity: O(N log N) - the sorting
# Space Complexity: O(1) - sorts in place
```

<a id="1-array-q3-remember-the-values-in-a-set"></a>

##### 2. Remember the values in a set **T(N), S(N)**

Before you store a value, look whether it is already there. You can stop at the first repeated value.

```javascript
// Approach: Remember the values in a set
function containsDuplicate(nums) {
    const seen = new Set();
    for (const x of nums) {
        if (seen.has(x)) return true;
        seen.add(x);
    }
    return false;
}

console.log(containsDuplicate([1, 2, 3, 1]));  // true
console.log(containsDuplicate([1, 2, 3, 4]));  // false
console.log(containsDuplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]));  // true

// Time Complexity: O(N) - one lookup per item
// Space Complexity: O(N) - the set
```

```python
# Approach: Remember the values in a set
def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False

print(contains_duplicate([1, 2, 3, 1]))  # True
print(contains_duplicate([1, 2, 3, 4]))  # False
print(contains_duplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]))  # True

# Time Complexity: O(N) - one lookup per item
# Space Complexity: O(N) - the set
```

> **Interactive animation:** `code 217-q`

<a id="1-array-q4"></a>

#### Q4. Product of Array Except Self `Medium`

Return an array in which place `i` holds the product of **all other** items. You may not use division, and the time must be `O(N)`.

[LeetCode 238: Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/)

**Examples**

```text
Example 1
Input:  nums = [1,2,3,4]
Output: [24,12,8,6]

Example 2
Input:  nums = [-1,1,0,-3,3]
Output: [0,0,9,0,0]
```

**Constraints**

- `2 <= nums.length <= 10^5`
- `-30 <= nums[i] <= 30`
- The input is generated such that `answer[i]` is guaranteed to fit in a 32-bit integer.

**How to think about it**

1. Everything except `nums[i]` is the part on its left times the part on its right.
2. Both parts can be built with one running product per direction.
3. Division would also fail as soon as the array contains a `0`.

<a id="1-array-q4-left-products-and-right-products"></a>

##### 1. Left products and right products **T(N), S(N)**

Store the product of everything before `i` and the product of everything behind `i`. Multiply the two.

```javascript
// Approach: Left products and right products
function productExceptSelf(nums) {
    const n = nums.length;
    const left = Array(n).fill(1), right = Array(n).fill(1);
    for (let i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
    for (let i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
    return left.map((x, i) => x * right[i]);
}

console.log(JSON.stringify(productExceptSelf([1, 2, 3, 4])));  // [24,12,8,6]
console.log(JSON.stringify(productExceptSelf([-1, 1, 0, -3, 3])));  // [0,0,9,0,0]

// Time Complexity: O(N) - three passes
// Space Complexity: O(N) - two extra arrays
```

```python
# Approach: Left products and right products
def product_except_self(nums):
    n = len(nums)
    left, right = [1] * n, [1] * n
    for i in range(1, n):
        left[i] = left[i - 1] * nums[i - 1]
    for i in range(n - 2, -1, -1):
        right[i] = right[i + 1] * nums[i + 1]
    return [left[i] * right[i] for i in range(n)]

print(product_except_self([1, 2, 3, 4]))  # [24, 12, 8, 6]
print(product_except_self([-1, 1, 0, -3, 3]))  # [0, 0, 9, 0, 0]

# Time Complexity: O(N) - three passes
# Space Complexity: O(N) - two extra arrays
```

<a id="1-array-q4-write-into-the-answer-directly"></a>

##### 2. Write into the answer directly **T(N), S(1)**

The answer array first takes the left products. In the second pass, one variable carries the right product and is multiplied in.

```javascript
// Approach: Write into the answer directly
function productExceptSelf(nums) {
    const out = [];
    let before = 1;
    for (let i = 0; i < nums.length; i++) {
        out.push(before);
        before *= nums[i];
    }
    let after = 1;
    for (let i = nums.length - 1; i >= 0; i--) {
        out[i] = out[i] * after + 0;   // + 0 turns -0 into 0
        after *= nums[i];
    }
    return out;
}

console.log(JSON.stringify(productExceptSelf([1, 2, 3, 4])));  // [24,12,8,6]
console.log(JSON.stringify(productExceptSelf([-1, 1, 0, -3, 3])));  // [0,0,9,0,0]

// Time Complexity: O(N) - two passes
// Space Complexity: O(1) - besides the answer
```

```python
# Approach: Write into the answer directly
def product_except_self(nums):
    out = []
    before = 1
    for x in nums:
        out.append(before)
        before *= x
    after = 1
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= after
        after *= nums[i]
    return out

print(product_except_self([1, 2, 3, 4]))  # [24, 12, 8, 6]
print(product_except_self([-1, 1, 0, -3, 3]))  # [0, 0, 9, 0, 0]

# Time Complexity: O(N) - two passes
# Space Complexity: O(1) - besides the answer
```

> **Interactive animation:** `code 238-q`

<a id="1-array-q5"></a>

#### Q5. Maximum Subarray `Medium`

Return the largest sum of a **contiguous** part of the array. The part must contain at least one number.

[LeetCode 53: Maximum Subarray](https://leetcode.com/problems/maximum-subarray/)

**Examples**

```text
Example 1
Input:  nums = [-2,1,-3,4,-1,2,1,-5,4]
Output: 6

Example 2
Input:  nums = [1]
Output: 1

Example 3
Input:  nums = [5,4,-1,7,8]
Output: 23
```

**Constraints**

- `1 <= nums.length <= 10^5`
- `-10^4 <= nums[i] <= 10^4`

**How to think about it**

1. Ask at every item: does the part before it help me or hurt me?
2. A negative running sum can only hurt, so drop it and start again.

<a id="1-array-q5-all-subarrays"></a>

##### 1. All subarrays **T(N^2), S(1)**

Fix the start and extend the end. The sum grows by one item at a time, so no third loop is needed.

```javascript
// Approach: All subarrays
function maxSubArray(nums) {
    let best = -Infinity;
    for (let i = 0; i < nums.length; i++) {
        let sum = 0;
        for (let j = i; j < nums.length; j++) {
            sum += nums[j];
            best = Math.max(best, sum);
        }
    }
    return best;
}

console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));  // 6
console.log(maxSubArray([1]));  // 1
console.log(maxSubArray([5, 4, -1, 7, 8]));  // 23

// Time Complexity: O(N^2) - every start with every end
// Space Complexity: O(1) - two sums
```

```python
# Approach: All subarrays
def max_sub_array(nums):
    best = float("-inf")
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            best = max(best, total)
    return best

print(max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]))  # 6
print(max_sub_array([1]))  # 1
print(max_sub_array([5, 4, -1, 7, 8]))  # 23

# Time Complexity: O(N^2) - every start with every end
# Space Complexity: O(1) - two sums
```

<a id="1-array-q5-drop-a-negative-sum"></a>

##### 2. Drop a negative sum **T(N), S(1)**

A subarray that starts with a negative sum is always improved by cutting that part off. So add the item, compare with the best, and set the sum to `0` when it falls below zero. Compare **before** the reset: then an array with only negative numbers also works.

```javascript
// Approach: Drop a negative sum
function maxSubArray(nums) {
    let best = -Infinity, sum = 0;
    for (const x of nums) {
        sum += x;
        best = Math.max(best, sum);
        if (sum < 0) sum = 0;
    }
    return best;
}

console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));  // 6
console.log(maxSubArray([1]));  // 1
console.log(maxSubArray([5, 4, -1, 7, 8]));  // 23

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - two sums
```

```python
# Approach: Drop a negative sum
def max_sub_array(nums):
    best, total = float("-inf"), 0
    for x in nums:
        total += x
        best = max(best, total)
        if total < 0:
            total = 0
    return best

print(max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]))  # 6
print(max_sub_array([1]))  # 1
print(max_sub_array([5, 4, -1, 7, 8]))  # 23

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - two sums
```

> **Interview**
>
> Often asked next: return the subarray itself. Remember the start whenever the sum restarts, and store start and end when the best improves.

> **Interactive animation:** `code 53-q`

<a id="1-array-q6"></a>

#### Q6. Maximum Product Subarray `Medium`

Return the largest **product** of a contiguous, non-empty part of the array.

[LeetCode 152: Maximum Product Subarray](https://leetcode.com/problems/maximum-product-subarray/)

**Examples**

```text
Example 1
Input:  nums = [-2,0,-1]
Output: 0
```

**Constraints**

- `1 <= nums.length <= 2 * 10^4`
- `-10 <= nums[i] <= 10`
- The product of any subarray of `nums` is guaranteed to fit in a 32-bit integer.

**How to think about it**

1. It looks like Maximum Subarray, but a second negative number can turn the worst product into the best one.
2. So the smallest product so far is just as interesting as the largest.
3. A `0` cuts the array into independent pieces.

<a id="1-array-q6-keep-the-largest-and-the-smallest"></a>

##### 1. Keep the largest and the smallest **T(N), S(1)**

A sum can only be hurt by a negative number, but a product can be saved by a second one. So keep the largest **and** the smallest product that end here. A negative item swaps their roles. As in Kadane, each item may also start a new subarray.

```javascript
// Approach: Keep the largest and the smallest
function maxProduct(nums) {
    let best = nums[0], high = nums[0], low = nums[0];
    for (let i = 1; i < nums.length; i++) {
        const x = nums[i];
        if (x < 0) [high, low] = [low, high];
        high = Math.max(x, high * x);
        low = Math.min(x, low * x);
        best = Math.max(best, high);
    }
    return best;
}

console.log(maxProduct([-2, 0, -1]));  // 0

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - two products
```

```python
# Approach: Keep the largest and the smallest
def max_product(nums):
    best = high = low = nums[0]
    for i in range(1, len(nums)):
        x = nums[i]
        if x < 0:
            high, low = low, high
        high = max(x, high * x)
        low = min(x, low * x)
        best = max(best, high)
    return best

print(max_product([-2, 0, -1]))  # 0

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - two products
```

<a id="1-array-q6-products-from-both-sides"></a>

##### 2. Products from both sides **T(N), S(1)**

If the number of negative items is odd, one of them must be left out: the best part is then a prefix or a suffix. So multiply from the left and from the right, and restart behind a zero.

```javascript
// Approach: Products from both sides
function maxProduct(nums) {
    const n = nums.length;
    let best = -Infinity, prefix = 1, suffix = 1;
    for (let i = 0; i < n; i++) {
        if (prefix === 0) prefix = 1;
        if (suffix === 0) suffix = 1;
        prefix *= nums[i];
        suffix *= nums[n - 1 - i];
        best = Math.max(best, prefix, suffix);
    }
    return best;
}

console.log(maxProduct([-2, 0, -1]));  // -0

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - two products
```

```python
# Approach: Products from both sides
def max_product(nums):
    n = len(nums)
    best, prefix, suffix = float("-inf"), 1, 1
    for i in range(n):
        if prefix == 0:
            prefix = 1
        if suffix == 0:
            suffix = 1
        prefix *= nums[i]
        suffix *= nums[n - 1 - i]
        best = max(best, prefix, suffix)
    return best

print(max_product([-2, 0, -1]))  # 0

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - two products
```

> **Interactive animation:** `code 152-q`

<a id="1-array-q7"></a>

#### Q7. Find Minimum in Rotated Sorted Array `Medium`

A sorted array with different values was rotated: a part of its front was moved to the back. Return the smallest item in `O(log N)` time.

[LeetCode 153: Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/)

**Examples**

```text
Example 1
Input:  nums = [3,4,5,1,2]
Output: 1

Example 2
Input:  nums = [4,5,6,7,0,1,2]
Output: 0

Example 3
Input:  nums = [11,13,15,17]
Output: 11
```

**Constraints**

- `n == nums.length`
- `1 <= n <= 5000`
- `-5000 <= nums[i] <= 5000`
- All the integers of `nums` are unique.
- `nums` is sorted and rotated between `1` and `n` times.

**How to think about it**

1. `O(log N)` on something that was sorted means binary search.
2. Whatever the middle is, at least **one half** is still sorted.

> **Diagram:** `th-rotated`

<a id="1-array-q7-compare-with-the-right-end"></a>

##### 1. Compare with the right end **T(log N), S(1)**

If the middle is larger than the last item, the break lies on the right, so the minimum is behind the middle. Otherwise the minimum is the middle itself or lies before it. The two borders meet at the answer.

```javascript
// Approach: Compare with the right end
function findMin(nums) {
    let low = 0, high = nums.length - 1;
    while (low < high) {
        const mid = low + Math.floor((high - low) / 2);
        if (nums[mid] > nums[high]) low = mid + 1;
        else high = mid;
    }
    return nums[low];
}

console.log(findMin([3, 4, 5, 1, 2]));  // 1
console.log(findMin([4, 5, 6, 7, 0, 1, 2]));  // 0
console.log(findMin([11, 13, 15, 17]));  // 11

// Time Complexity: O(log N) - half of the range each time
// Space Complexity: O(1) - two indexes
```

```python
# Approach: Compare with the right end
def find_min(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[high]:
            low = mid + 1
        else:
            high = mid
    return nums[low]

print(find_min([3, 4, 5, 1, 2]))  # 1
print(find_min([4, 5, 6, 7, 0, 1, 2]))  # 0
print(find_min([11, 13, 15, 17]))  # 11

# Time Complexity: O(log N) - half of the range each time
# Space Complexity: O(1) - two indexes
```

> **Interactive animation:** `code 153-q`

<a id="1-array-q8"></a>

#### Q8. Search in Rotated Sorted Array `Medium`

A sorted array with different values may have been rotated. Return the index of `target`, or `-1` if it is missing. The time must be `O(log N)`.

[LeetCode 33: Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/)

**Examples**

```text
Example 1
Input:  nums = [4,5,6,7,0,1,2], target = 0
Output: 4

Example 2
Input:  nums = [4,5,6,7,0,1,2], target = 3
Output: -1

Example 3
Input:  nums = [1], target = 0
Output: -1
```

**Constraints**

- `1 <= nums.length <= 5000`
- `-10^4 <= nums[i] <= 10^4`
- All values of `nums` are unique.
- `nums` is an ascending array that is possibly rotated.
- `-10^4 <= target <= 10^4`

**How to think about it**

1. A normal binary search fails, because the whole array is no longer sorted.
2. But one of the two halves always is, and in a sorted half you can check at once whether the target is inside.

<a id="1-array-q8-find-the-sorted-half"></a>

##### 1. Find the sorted half **T(log N), S(1)**

Compare `nums[low]` with `nums[mid]` to see which half is sorted. In a sorted half you can check with two comparisons whether the target is inside. If yes, go there; if no, go to the other half.

```javascript
// Approach: Find the sorted half
function search(nums, target) {
    let low = 0, high = nums.length - 1;
    while (low <= high) {
        const mid = low + Math.floor((high - low) / 2);
        if (nums[mid] === target) return mid;
        if (nums[low] <= nums[mid]) {
            // left half is sorted
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            // right half is sorted
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}

console.log(search([4, 5, 6, 7, 0, 1, 2], 0));  // 4
console.log(search([4, 5, 6, 7, 0, 1, 2], 3));  // -1
console.log(search([1], 0));  // -1

// Time Complexity: O(log N) - the space halves in every step
// Space Complexity: O(1) - two borders
```

```python
# Approach: Find the sorted half
def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:
            # left half is sorted
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            # right half is sorted
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1

print(search([4, 5, 6, 7, 0, 1, 2], 0))  # 4
print(search([4, 5, 6, 7, 0, 1, 2], 3))  # -1
print(search([1], 0))  # -1

# Time Complexity: O(log N) - the space halves in every step
# Space Complexity: O(1) - two borders
```

> **Interactive animation:** `code 33-q`

<a id="1-array-q9"></a>

#### Q9. 3Sum `Medium`

Return all triplets of numbers at three different positions that add up to `0`. The answer must not contain the same triplet twice.

[LeetCode 15: 3Sum](https://leetcode.com/problems/3sum/)

**Examples**

```text
Example 1
Input:  nums = [-1,0,1,2,-1,-4]
Output: [[-1,-1,2],[-1,0,1]]

Example 2
Input:  nums = [0,1,1]
Output: []

Example 3
Input:  nums = [0,0,0]
Output: [[0,0,0]]
```

**Constraints**

- `3 <= nums.length <= 3000`
- `-10^5 <= nums[i] <= 10^5`

**How to think about it**

1. Fix one number. The rest is Two Sum with the target `-nums[i]`.
2. Sort first. Then two pointers find the pairs, and equal values stand together and are easy to skip.

<a id="1-array-q9-fix-one-search-a-pair-with-a-set"></a>

##### 1. Fix one, search a pair with a set **T(N^2), S(N)**

For each item `i`, the rest is Two Sum with the target `-nums[i]`. Sort first, so that every triplet has one fixed form and duplicates are easy to detect.

```javascript
// Approach: Fix one, search a pair with a set
function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const found = new Map();
    for (let i = 0; i < nums.length; i++) {
        const seen = new Set();
        for (let j = i + 1; j < nums.length; j++) {
            const need = -nums[i] - nums[j];
            if (seen.has(need)) found.set([nums[i], need, nums[j]].join(), [nums[i], need, nums[j]]);
            seen.add(nums[j]);
        }
    }
    return [...found.values()];
}

console.log(JSON.stringify(threeSum([-1, 0, 1, 2, -1, -4])));  // [[-1,0,1],[-1,-1,2]]
console.log(JSON.stringify(threeSum([0, 1, 1])));  // []
console.log(JSON.stringify(threeSum([0, 0, 0])));  // [[0,0,0]]

// Time Complexity: O(N^2) - a pair search for each item; storing keys adds a little
// Space Complexity: O(N) - the set of seen items and of found triplets
```

```python
# Approach: Fix one, search a pair with a set
def three_sum(nums):
    nums.sort()
    found = {}
    for i in range(len(nums)):
        seen = set()
        for j in range(i + 1, len(nums)):
            need = -nums[i] - nums[j]
            if need in seen:
                found[(nums[i], need, nums[j])] = [nums[i], need, nums[j]]
            seen.add(nums[j])
    return list(found.values())

print(three_sum([-1, 0, 1, 2, -1, -4]))  # [[-1, 0, 1], [-1, -1, 2]]
print(three_sum([0, 1, 1]))  # []
print(three_sum([0, 0, 0]))  # [[0, 0, 0]]

# Time Complexity: O(N^2) - a pair search for each item; storing keys adds a little
# Space Complexity: O(N) - the set of seen items and of found triplets
```

<a id="1-array-q9-fix-one-two-pointers"></a>

##### 2. Fix one, two pointers **T(N^2), S(1)**

In a sorted array, put one pointer behind `i` and one at the end. If the sum is too small, only moving the left pointer can help; if it is too large, only the right one. After a hit, skip equal values on the left. Also skip an equal `i`.

```javascript
// Approach: Fix one, two pointers
function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] === nums[i - 1]) continue;
        let left = i + 1, right = nums.length - 1;
        while (left < right) {
            const sum = nums[i] + nums[left] + nums[right];
            if (sum < 0) left++;
            else if (sum > 0) right--;
            else {
                out.push([nums[i], nums[left], nums[right]]);
                left++;
                right--;
                while (left < right && nums[left] === nums[left - 1]) left++;
            }
        }
    }
    return out;
}

console.log(JSON.stringify(threeSum([-1, 0, 1, 2, -1, -4])));  // [[-1,-1,2],[-1,0,1]]
console.log(JSON.stringify(threeSum([0, 1, 1])));  // []
console.log(JSON.stringify(threeSum([0, 0, 0])));  // [[0,0,0]]

// Time Complexity: O(N^2) - a linear scan for each item
// Space Complexity: O(1) - sorting in place
```

```python
# Approach: Fix one, two pointers
def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        left, right = i + 1, len(nums) - 1
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            if total < 0:
                left += 1
            elif total > 0:
                right -= 1
            else:
                out.append([nums[i], nums[left], nums[right]])
                left += 1
                right -= 1
                while left < right and nums[left] == nums[left - 1]:
                    left += 1
    return out

print(three_sum([-1, 0, 1, 2, -1, -4]))  # [[-1, -1, 2], [-1, 0, 1]]
print(three_sum([0, 1, 1]))  # []
print(three_sum([0, 0, 0]))  # [[0, 0, 0]]

# Time Complexity: O(N^2) - a linear scan for each item
# Space Complexity: O(1) - sorting in place
```

> **Interactive animation:** `code 15-q`

<a id="1-array-q10"></a>

#### Q10. Container With Most Water `Medium`

`height[i]` is the height of a vertical line at position `i`. Choose two lines. Together with the ground they hold water. Return the largest amount of water. The container may not be tilted.

[LeetCode 11: Container With Most Water](https://leetcode.com/problems/container-with-most-water/)

**Examples**

```text
Example 1
Input:  height = [1,8,6,2,5,4,8,3,7]
Output: 49

Example 2
Input:  height = [1,1]
Output: 1
```

**Constraints**

- `n == height.length`
- `2 <= n <= 10^5`
- `0 <= height[i] <= 10^4`

**How to think about it**

1. The water is `min(left, right) * width`. The **lower** line is the limit.
2. Start with the widest pair. Every later pair is narrower, so it can only win with a higher limit.

<a id="1-array-q10-try-every-pair"></a>

##### 1. Try every pair **T(N^2), S(1)**

Compute the water for every pair of lines. Good as a first answer, too slow for 100,000 lines.

```javascript
// Approach: Try every pair
function maxArea(height) {
    let best = 0;
    for (let i = 0; i < height.length; i++) {
        for (let j = i + 1; j < height.length; j++) {
            best = Math.max(best, Math.min(height[i], height[j]) * (j - i));
        }
    }
    return best;
}

console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));  // 49
console.log(maxArea([1, 1]));  // 1

// Time Complexity: O(N^2) - all pairs of lines
// Space Complexity: O(1) - one number
```

```python
# Approach: Try every pair
def max_area(height):
    best = 0
    for i in range(len(height)):
        for j in range(i + 1, len(height)):
            best = max(best, min(height[i], height[j]) * (j - i))
    return best

print(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))  # 49
print(max_area([1, 1]))  # 1

# Time Complexity: O(N^2) - all pairs of lines
# Space Complexity: O(1) - one number
```

<a id="1-array-q10-two-pointers-from-the-ends"></a>

##### 2. Two pointers from the ends **T(N), S(1)**

Move the pointer at the **lower** line inwards. If you moved the higher one, the width would shrink while the lower line still limits the height, so the result could never improve.

```javascript
// Approach: Two pointers from the ends
function maxArea(height) {
    let left = 0, right = height.length - 1, best = 0;
    while (left < right) {
        const water = Math.min(height[left], height[right]) * (right - left);
        best = Math.max(best, water);
        if (height[left] < height[right]) left++;
        else right--;
    }
    return best;
}

console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));  // 49
console.log(maxArea([1, 1]));  // 1

// Time Complexity: O(N) - each step drops one line
// Space Complexity: O(1) - two indexes
```

```python
# Approach: Two pointers from the ends
def max_area(height):
    left, right, best = 0, len(height) - 1, 0
    while left < right:
        water = min(height[left], height[right]) * (right - left)
        best = max(best, water)
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return best

print(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))  # 49
print(max_area([1, 1]))  # 1

# Time Complexity: O(N) - each step drops one line
# Space Complexity: O(1) - two indexes
```

> **Interactive animation:** `code 11-q`

---

<a id="2-binary"></a>

## 2. Binary

### Theory

A number is a row of bits. With a few operators you can read, set or remove single bits, without loops over digits.

1. `n & 1` reads the last bit: `1` for odd numbers.
2. `n >> 1` drops the last bit, which is a division by two.
3. `n & (n - 1)` removes the lowest bit that is `1`.
4. `a ^ b` is `1` where the bits differ. Equal numbers cancel: `x ^ x = 0`.

> **Diagram:** `th-bit-tricks`

<a id="2-binary-how-to-choose"></a>

#### How to choose

1. "Count the bits": remove the lowest set bit until nothing is left.
2. "One number is missing or alone": XOR everything, and the pairs cancel.
3. "Without `+`": XOR adds, AND finds the carries.
4. "For all numbers up to n": use the answer of the half, `i >> 1`.

<a id="2-binary-why-xor-finds-the-missing-number"></a>

#### Why XOR finds the missing number

> **Diagram:** `th-xor-cancel`

```javascript
const show = (n) => n.toString(2).padStart(4, "0");

console.log(show(12), show(12 & 11), show(12 ^ 5), show(12 >> 1));  // 1100 1000 1001 0110
```

```python
def show(n):
    return format(n, "04b")

print(show(12), show(12 & 11), show(12 ^ 5), show(12 >> 1))  # 1100 1000 1001 0110
```

> **Analogy** 💡
>
> **Picture it — a row of light switches**
>
> XOR presses every switch that is on in the second number. Press the same switches twice and the lights are as before. That is why pairs disappear.

> **Warning**
>
> JavaScript uses signed 32-bit numbers for bit operators, so the first bit is the sign. Use `>>>` to shift without the sign, and `x >>> 0` to read a result as a positive number. Python numbers have no fixed size, so you need a mask instead.

### Questions

<a id="2-binary-q1"></a>

#### Q1. Sum of Two Integers `Medium`

Return `a + b` without using the operators `+` and `-`.

[LeetCode 371: Sum of Two Integers](https://leetcode.com/problems/sum-of-two-integers/)

**Examples**

```text
Example 1
Input:  a = 1, b = 2
Output: 3

Example 2
Input:  a = 2, b = 3
Output: 5
```

**Constraints**

- `-1000 <= a, b <= 1000`

**How to think about it**

1. Add two bits by hand: `1 + 1` is `0` with a carry of `1`.
2. XOR gives the sum without the carries. AND finds the places where a carry starts.

> **Diagram:** `dm08-bitwise-truth-table`

<a id="2-binary-q1-xor-for-the-sum-and-for-the-carry"></a>

##### 1. XOR for the sum, AND for the carry **T(1), S(1)**

`a ^ b` adds without carries. `(a & b) << 1` holds the carries, moved one place to the left. Add the two again in the same way until no carry is left.

```javascript
// Approach: XOR for the sum, AND for the carry
function getSum(a, b) {
    while (b !== 0) {
        const carry = (a & b) << 1;
        a = a ^ b;
        b = carry;
    }
    return a;
}

console.log(getSum(1, 2));  // 3
console.log(getSum(2, 3));  // 5

// Time Complexity: O(1) - at most 32 rounds
// Space Complexity: O(1) - two numbers
```

```python
# Approach: XOR for the sum, AND for the carry
def get_sum(a, b):
    mask = 0xFFFFFFFF                # keep 32 bits: Python numbers never overflow
    while b != 0:
        carry = ((a & b) << 1) & mask
        a = (a ^ b) & mask
        b = carry
    return a if a < 2 ** 31 else ~(a ^ mask)

print(get_sum(1, 2))  # 3
print(get_sum(2, 3))  # 5

# Time Complexity: O(1) - at most 32 rounds
# Space Complexity: O(1) - two numbers
```

> **Warning**
>
> Python integers have no fixed size, so a negative number would create carries forever. The mask keeps 32 bits, and the last line turns the pattern back into a negative number.

> **Interactive animation:** `code 371-q`

<a id="2-binary-q2"></a>

#### Q2. Number of 1 Bits `Easy`

Return how many bits of the positive number `n` are `1`.

[LeetCode 191: Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/)

**Examples**

```text
Example 1
Input:  n = 11
Output: 3

Example 2
Input:  n = 128
Output: 1

Example 3
Input:  n = 2147483645
Output: 30
```

**Constraints**

- `1 <= n <= 2^31 - 1`

**How to think about it**

1. `n & 1` reads the last bit, and a shift moves the next one into its place.
2. `n & (n - 1)` is even better: it removes exactly one set bit.

<a id="2-binary-q2-look-at-every-bit"></a>

##### 1. Look at every bit **T(log N), S(1)**

Add the last bit and shift the number to the right until nothing is left.

```javascript
// Approach: Look at every bit
function hammingWeight(n) {
    let count = 0;
    while (n > 0) {
        count += n & 1;
        n >>= 1;
    }
    return count;
}

console.log(hammingWeight(11));  // 3
console.log(hammingWeight(128));  // 1
console.log(hammingWeight(2147483645));  // 30

// Time Complexity: O(log N) - one step per bit
// Space Complexity: O(1) - one counter
```

```python
# Approach: Look at every bit
def hamming_weight(n):
    count = 0
    while n > 0:
        count += n & 1
        n >>= 1
    return count

print(hamming_weight(11))  # 3
print(hamming_weight(128))  # 1
print(hamming_weight(2147483645))  # 30

# Time Complexity: O(log N) - one step per bit
# Space Complexity: O(1) - one counter
```

<a id="2-binary-q2-remove-one-set-bit-at-a-time"></a>

##### 2. Remove one set bit at a time **T(set bits), S(1)**

Kernighan's trick: `n & (n - 1)` removes the lowest set bit. So the loop runs once per **set** bit and jumps over all zeros.

```javascript
// Approach: Remove one set bit at a time
function hammingWeight(n) {
    let count = 0;
    while (n > 0) {
        n &= n - 1;
        count++;
    }
    return count;
}

console.log(hammingWeight(11));  // 3
console.log(hammingWeight(128));  // 1
console.log(hammingWeight(2147483645));  // 30

// Time Complexity: O(set bits) - one step per set bit
// Space Complexity: O(1) - one counter
```

```python
# Approach: Remove one set bit at a time
def hamming_weight(n):
    count = 0
    while n > 0:
        n &= n - 1
        count += 1
    return count

print(hamming_weight(11))  # 3
print(hamming_weight(128))  # 1
print(hamming_weight(2147483645))  # 30

# Time Complexity: O(set bits) - one step per set bit
# Space Complexity: O(1) - one counter
```

> **Interactive animation:** `code 191-q`

<a id="2-binary-q3"></a>

#### Q3. Counting Bits `Easy`

For every number `i` from `0` to `n`, count the bits that are `1`. Return the counts as an array.

[LeetCode 338: Counting Bits](https://leetcode.com/problems/counting-bits/)

**Examples**

```text
Example 1
Input:  n = 2
Output: [0,1,1]

Example 2
Input:  n = 5
Output: [0,1,1,2,1,2]
```

**Constraints**

- `0 <= n <= 10^5`

**How to think about it**

1. Counting each number alone costs `O(N log N)`. The numbers are related, so use earlier answers.
2. `i >> 1` is `i` without its last bit, and it is smaller, so its answer is already known.

> **Diagram:** `dm07-binary-base2`

<a id="2-binary-q3-count-each-number-alone"></a>

##### 1. Count each number alone **T(N log N), S(1)**

Remove the lowest set bit until nothing is left, and count the rounds.

```javascript
// Approach: Count each number alone
function countBits(n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
        let x = i, count = 0;
        while (x > 0) {
            x &= x - 1;
            count++;
        }
        out.push(count);
    }
    return out;
}

console.log(JSON.stringify(countBits(2)));  // [0,1,1]
console.log(JSON.stringify(countBits(5)));  // [0,1,1,2,1,2]

// Time Complexity: O(N log N) - up to log N bits per number
// Space Complexity: O(1) - besides the answer
```

```python
# Approach: Count each number alone
def count_bits(n):
    out = []
    for i in range(n + 1):
        x, count = i, 0
        while x > 0:
            x &= x - 1
            count += 1
        out.append(count)
    return out

print(count_bits(2))  # [0, 1, 1]
print(count_bits(5))  # [0, 1, 1, 2, 1, 2]

# Time Complexity: O(N log N) - up to log N bits per number
# Space Complexity: O(1) - besides the answer
```

<a id="2-binary-q3-use-the-half"></a>

##### 2. Use the half **T(N), S(1)**

`bits[i] = bits[i >> 1] + (i & 1)`: the bits of the half plus the last bit.

```javascript
// Approach: Use the half
function countBits(n) {
    const bits = [0];
    for (let i = 1; i <= n; i++) {
        bits.push(bits[i >> 1] + (i & 1));
    }
    return bits;
}

console.log(JSON.stringify(countBits(2)));  // [0,1,1]
console.log(JSON.stringify(countBits(5)));  // [0,1,1,2,1,2]

// Time Complexity: O(N) - one step per number
// Space Complexity: O(1) - besides the answer
```

```python
# Approach: Use the half
def count_bits(n):
    bits = [0]
    for i in range(1, n + 1):
        bits.append(bits[i >> 1] + (i & 1))
    return bits

print(count_bits(2))  # [0, 1, 1]
print(count_bits(5))  # [0, 1, 1, 2, 1, 2]

# Time Complexity: O(N) - one step per number
# Space Complexity: O(1) - besides the answer
```

> **Interactive animation:** `code 338-q`

<a id="2-binary-q4"></a>

#### Q4. Missing Number `Easy`

`nums` holds `n` different numbers from the range `0` to `n`. Exactly one number of the range is missing. Return it.

[LeetCode 268: Missing Number](https://leetcode.com/problems/missing-number/)

**Examples**

```text
Example 1
Input:  nums = [3,0,1]
Output: 2

Example 2
Input:  nums = [0,1]
Output: 2

Example 3
Input:  nums = [9,6,4,2,3,5,7,0,1]
Output: 8
```

**Constraints**

- `n == nums.length`
- `1 <= n <= 10^4`
- `0 <= nums[i] <= n`
- All the numbers of `nums` are unique.

**How to think about it**

1. You know what the complete range looks like, so compare it with what you have.
2. A sum or an XOR over both leaves only the missing number.

<a id="2-binary-q4-compare-the-sums"></a>

##### 1. Compare the sums **T(N), S(1)**

The full range has the sum `n(n + 1) / 2`. Subtract what you have, and the missing number remains.

```javascript
// Approach: Compare the sums
function missingNumber(nums) {
    const n = nums.length;
    let missing = (n * (n + 1)) / 2;
    for (const x of nums) missing -= x;
    return missing;
}

console.log(missingNumber([3, 0, 1]));  // 2
console.log(missingNumber([0, 1]));  // 2
console.log(missingNumber([9, 6, 4, 2, 3, 5, 7, 0, 1]));  // 8

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - one sum
```

```python
# Approach: Compare the sums
def missing_number(nums):
    n = len(nums)
    missing = n * (n + 1) // 2
    for x in nums:
        missing -= x
    return missing

print(missing_number([3, 0, 1]))  # 2
print(missing_number([0, 1]))  # 2
print(missing_number([9, 6, 4, 2, 3, 5, 7, 0, 1]))  # 8

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - one sum
```

<a id="2-binary-q4-cancel-with-xor"></a>

##### 2. Cancel with XOR **T(N), S(1)**

`x ^ x = 0`, so equal numbers cancel in any order. XOR all indexes, `n`, and all values: every number appears twice, except the missing one. There is no large sum, so nothing can overflow.

```javascript
// Approach: Cancel with XOR
function missingNumber(nums) {
    let xor = nums.length;
    for (let i = 0; i < nums.length; i++) xor ^= i ^ nums[i];
    return xor;
}

console.log(missingNumber([3, 0, 1]));  // 2
console.log(missingNumber([0, 1]));  // 2
console.log(missingNumber([9, 6, 4, 2, 3, 5, 7, 0, 1]));  // 8

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - one number
```

```python
# Approach: Cancel with XOR
def missing_number(nums):
    xor = len(nums)
    for i in range(len(nums)):
        xor ^= i ^ nums[i]
    return xor

print(missing_number([3, 0, 1]))  # 2
print(missing_number([0, 1]))  # 2
print(missing_number([9, 6, 4, 2, 3, 5, 7, 0, 1]))  # 8

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - one number
```

> **Interactive animation:** `code 268-q`

<a id="2-binary-q5"></a>

#### Q5. Reverse Bits `Easy`

Reverse the 32 bits of a number: the first bit becomes the last one, and so on. Return the new number.

[LeetCode 190: Reverse Bits](https://leetcode.com/problems/reverse-bits/)

**Examples**

```text
Example 1
Input:  n = 43261596
Output: 964176192

Example 2
Input:  n = 2147483644
Output: 1073741822
```

**Constraints**

- `0 <= n <= 2^31 - 2`
- `n` is even.

**How to think about it**

1. Read bits from the right end of `n` and append them on the right end of the result.
2. Do it exactly 32 times, so that zeros at the front are moved too.

<a id="2-binary-q5-move-bit-by-bit"></a>

##### 1. Move bit by bit **T(1), S(1)**

Shift the result to the left to make room, add the last bit of `n`, and shift `n` to the right.

```javascript
// Approach: Move bit by bit
function reverseBits(n) {
    let out = 0;
    for (let i = 0; i < 32; i++) {
        out = (out << 1) | (n & 1);
        n >>>= 1;
    }
    return out >>> 0;   // read the pattern as a positive number
}

console.log(reverseBits(43261596));  // 964176192
console.log(reverseBits(2147483644));  // 1073741822

// Time Complexity: O(1) - always 32 rounds
// Space Complexity: O(1) - two numbers
```

```python
# Approach: Move bit by bit
def reverse_bits(n):
    out = 0
    for _ in range(32):
        out = (out << 1) | (n & 1)
        n >>= 1
    return out

print(reverse_bits(43261596))  # 964176192
print(reverse_bits(2147483644))  # 1073741822

# Time Complexity: O(1) - always 32 rounds
# Space Complexity: O(1) - two numbers
```

> **Interview**
>
> If the function is called very often, reverse each byte once, keep the 256 results in a table, and join four lookups.

> **Interactive animation:** `code 190-q`

---

<a id="3-dynamic-programming"></a>

## 3. Dynamic Programming

### Theory

Dynamic programming is recursion that never solves the same small problem twice. If you can describe the answer with the answers of smaller problems, the rest is routine.

1. **State**: what does `dp[i]` mean? Say it in one full sentence.
2. **Choice**: what can the **last** step be? Each possible last step gives one smaller problem.
3. **Combine**: add the ways, or take the smallest or the largest.
4. **Start**: the smallest problems, which you know without calculating.
5. **Order**: solve small problems before the large ones that need them.

> **Diagram:** `th-dp-steps`

<a id="3-dynamic-programming-from-recursion-to-a-table"></a>

#### From recursion to a table

Write the recursion first. Then store its results. Then turn it into a loop, and at the end keep only the values you still need.

> **Diagram:** `dm92-topdown-vs-bottomup`

```javascript
function ways(n) {
    const dp = [1, 1];                       // dp[i] = ways to reach step i
    for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp;
}

console.log(JSON.stringify(ways(6)));  // [1,1,2,3,5,8,13]
```

```python
def ways(n):
    dp = [1, 1]                              # dp[i] = ways to reach step i
    for i in range(2, n + 1):
        dp.append(dp[i - 1] + dp[i - 2])
    return dp

print(ways(6))  # [1, 1, 2, 3, 5, 8, 13]
```

<a id="3-dynamic-programming-how-to-choose"></a>

#### How to choose

1. "How many ways": add the ways of all possible last steps (Climbing Stairs, Decode Ways, Unique Paths).
2. "Fewest" or "largest": take the best of all possible last steps (Coin Change, House Robber).
3. "Is it possible": one possible last step is enough (Word Break).
4. Two strings: a table with one row per letter of the first and one column per letter of the second.
5. Before you build a table, check whether a greedy rule is enough (Jump Game).

> **Analogy** 🧱
>
> **Picture it — a wall of bricks**
>
> Each brick rests on the bricks below it. If you build row by row, everything a new brick needs is already there. Recursion starts at the top and looks for the bricks below.

> **Tip**
>
> Do not look for the answer to the whole question. Ask only: "If I knew all smaller answers, how would I get this one?"

> **Warning**
>
> Most mistakes are in the start values. Check `n = 0` and `n = 1` by hand before you run anything else.

### Questions

<a id="3-dynamic-programming-q1"></a>

#### Q1. Climbing Stairs `Easy`

You climb a staircase with `n` steps and take 1 or 2 steps at a time. Return the number of different ways to reach the top.

[LeetCode 70: Climbing Stairs](https://leetcode.com/problems/climbing-stairs/)

**Examples**

```text
Example 1
Input:  n = 2
Output: 2

Example 2
Input:  n = 3
Output: 3
```

**Constraints**

- `1 <= n <= 45`

**How to think about it**

1. Look at the **last** move: you came from step `n - 1` or from step `n - 2`.
2. So the number of ways follows the same rule as the Fibonacci numbers.

> **Diagram:** `dm48-climb-stairs-tree`

<a id="3-dynamic-programming-q1-recursion-with-memory"></a>

##### 1. Recursion with memory **T(N), S(N)**

You arrive at step `n` either from `n - 1` or from `n - 2`. So the ways add up. Without memory the same steps are calculated again and again.

```javascript
// Approach: Recursion with memory
function climbStairs(n) {
    const memo = new Map();
    const ways = (i) => {
        if (i <= 1) return 1;
        if (!memo.has(i)) memo.set(i, ways(i - 1) + ways(i - 2));
        return memo.get(i);
    };
    return ways(n);
}

console.log(climbStairs(2));  // 2
console.log(climbStairs(3));  // 3

// Time Complexity: O(N) - one calculation per step
// Space Complexity: O(N) - the memory and the call stack
```

```python
# Approach: Recursion with memory
def climb_stairs(n):
    memo = {}

    def ways(i):
        if i <= 1:
            return 1
        if i not in memo:
            memo[i] = ways(i - 1) + ways(i - 2)
        return memo[i]

    return ways(n)

print(climb_stairs(2))  # 2
print(climb_stairs(3))  # 3

# Time Complexity: O(N) - one calculation per step
# Space Complexity: O(N) - the memory and the call stack
```

<a id="3-dynamic-programming-q1-two-variables"></a>

##### 2. Two variables **T(N), S(1)**

Each value needs only the two before it. Move this pair forward.

```javascript
// Approach: Two variables
function climbStairs(n) {
    let before = 1, now = 1;
    for (let i = 2; i <= n; i++) {
        [before, now] = [now, before + now];
    }
    return now;
}

console.log(climbStairs(2));  // 2
console.log(climbStairs(3));  // 3

// Time Complexity: O(N) - one addition per step
// Space Complexity: O(1) - two numbers
```

```python
# Approach: Two variables
def climb_stairs(n):
    before = now = 1
    for _ in range(2, n + 1):
        before, now = now, before + now
    return now

print(climb_stairs(2))  # 2
print(climb_stairs(3))  # 3

# Time Complexity: O(N) - one addition per step
# Space Complexity: O(1) - two numbers
```

> **Interactive animation:** `code 70-q`

<a id="3-dynamic-programming-q2"></a>

#### Q2. Coin Change `Medium`

You have coins of the given values, as many of each as you like. Return the **fewest** coins that add up to `amount`, or `-1` if it is impossible.

[LeetCode 322: Coin Change](https://leetcode.com/problems/coin-change/)

**Examples**

```text
Example 1
Input:  coins = [1,2,5], amount = 11
Output: 3

Example 2
Input:  coins = [2], amount = 3
Output: -1

Example 3
Input:  coins = [1], amount = 0
Output: 0
```

**Constraints**

- `1 <= coins.length <= 12`
- `1 <= coins[i] <= 2^31 - 1`
- `0 <= amount <= 10^4`

**How to think about it**

1. Taking the largest coin first is not always best, so greedy fails.
2. Look at the last coin: before it you had made `amount - coin` with as few coins as possible.

<a id="3-dynamic-programming-q2-fewest-coins-for-every-amount"></a>

##### 1. Fewest coins for every amount **T(N * A), S(A)**

To make `a`, the last coin is one of the given ones. So `need[a] = 1 + min(need[a - coin])`. Going forwards allows using a coin again. Always taking the largest coin is wrong: with `[1, 3, 4]` and 6 it gives 3 coins instead of 2.

```javascript
// Approach: Fewest coins for every amount
function coinChange(coins, amount) {
    const need = Array(amount + 1).fill(Infinity);
    need[0] = 0;
    for (const coin of coins) {
        for (let a = coin; a <= amount; a++) {
            need[a] = Math.min(need[a], need[a - coin] + 1);
        }
    }
    return need[amount] === Infinity ? -1 : need[amount];
}

console.log(coinChange([1, 2, 5], 11));  // 3
console.log(coinChange([2], 3));  // -1
console.log(coinChange([1], 0));  // 0

// Time Complexity: O(N * A) - every coin for every amount
// Space Complexity: O(A) - one row
```

```python
# Approach: Fewest coins for every amount
def coin_change(coins, amount):
    need = [float("inf")] * (amount + 1)
    need[0] = 0
    for coin in coins:
        for a in range(coin, amount + 1):
            need[a] = min(need[a], need[a - coin] + 1)
    return -1 if need[amount] == float("inf") else need[amount]

print(coin_change([1, 2, 5], 11))  # 3
print(coin_change([2], 3))  # -1
print(coin_change([1], 0))  # 0

# Time Complexity: O(N * A) - every coin for every amount
# Space Complexity: O(A) - one row
```

> **Interactive animation:** `code 322-q`

<a id="3-dynamic-programming-q3"></a>

#### Q3. Longest Increasing Subsequence `Medium`

Return the length of the longest **strictly increasing** subsequence. A subsequence keeps the order, but may leave out items.

[LeetCode 300: Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/)

**Examples**

```text
Example 1
Input:  nums = [10,9,2,5,3,7,101,18]
Output: 4

Example 2
Input:  nums = [0,1,0,3,2,3]
Output: 4

Example 3
Input:  nums = [7,7,7,7,7,7,7]
Output: 1
```

**Constraints**

- `1 <= nums.length <= 2500`
- `-10^4 <= nums[i] <= 10^4`

**How to think about it**

1. Ask for each item: how long is the best chain that ends exactly here?
2. The follow-up asks for `O(N log N)`. The key idea is that a chain with a small last value is better.

> **Diagram:** `th-lis`

<a id="3-dynamic-programming-q3-compare-with-all-earlier-items"></a>

##### 1. Compare with all earlier items **T(N^2), S(N)**

For each item look at all smaller items before it. The longest of their chains grows by one.

```javascript
// Approach: Compare with all earlier items
function lengthOfLIS(nums) {
    const dp = Array(nums.length).fill(1);
    for (let i = 0; i < nums.length; i++) {
        for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
        }
    }
    return Math.max(...dp);
}

console.log(lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]));  // 4
console.log(lengthOfLIS([0, 1, 0, 3, 2, 3]));  // 4
console.log(lengthOfLIS([7, 7, 7, 7, 7, 7, 7]));  // 1

// Time Complexity: O(N^2) - every pair of items
// Space Complexity: O(N) - the table
```

```python
# Approach: Compare with all earlier items
def length_of_lis(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)

print(length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]))  # 4
print(length_of_lis([0, 1, 0, 3, 2, 3]))  # 4
print(length_of_lis([7, 7, 7, 7, 7, 7, 7]))  # 1

# Time Complexity: O(N^2) - every pair of items
# Space Complexity: O(N) - the table
```

<a id="3-dynamic-programming-q3-smallest-last-value-and-binary-search"></a>

##### 2. Smallest last value and binary search **T(N log N), S(N)**

`tails[k]` is the smallest possible last value of a chain with `k + 1` items. A small last value is good, because more numbers can follow. A new item replaces the first value that is not smaller. If there is none, the longest chain grows.

```javascript
// Approach: Smallest last value and binary search
function lengthOfLIS(nums) {
    const tails = [];
    for (const x of nums) {
        let low = 0, high = tails.length;
        while (low < high) {
            const mid = (low + high) >> 1;
            if (tails[mid] < x) low = mid + 1;
            else high = mid;
        }
        tails[low] = x;
    }
    return tails.length;
}

console.log(lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]));  // 4
console.log(lengthOfLIS([0, 1, 0, 3, 2, 3]));  // 4
console.log(lengthOfLIS([7, 7, 7, 7, 7, 7, 7]));  // 1

// Time Complexity: O(N log N) - one binary search per item
// Space Complexity: O(N) - the array of last values
```

```python
# Approach: Smallest last value and binary search
def length_of_lis(nums):
    tails = []
    for x in nums:
        low, high = 0, len(tails)
        while low < high:
            mid = (low + high) >> 1
            if tails[mid] < x:
                low = mid + 1
            else:
                high = mid
        if low == len(tails):
            tails.append(x)
        else:
            tails[low] = x
    return len(tails)

print(length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]))  # 4
print(length_of_lis([0, 1, 0, 3, 2, 3]))  # 4
print(length_of_lis([7, 7, 7, 7, 7, 7, 7]))  # 1

# Time Complexity: O(N log N) - one binary search per item
# Space Complexity: O(N) - the array of last values
```

> **Interactive animation:** `code 300-q`

<a id="3-dynamic-programming-q4"></a>

#### Q4. Longest Common Subsequence `Medium`

Return the length of the longest sequence of letters that appears in both strings **in the same order**. The letters do not have to be neighbours. Return `0` if there is none.

[LeetCode 1143: Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/)

**Examples**

```text
Example 1
Input:  text1 = "abcde", text2 = "ace"
Output: 3

Example 2
Input:  text1 = "abc", text2 = "abc"
Output: 3

Example 3
Input:  text1 = "abc", text2 = "def"
Output: 0
```

**Constraints**

- `1 <= text1.length, text2.length <= 1000`
- `text1` and `text2` consist of only lowercase English characters.

**How to think about it**

1. Compare the last letters of both strings. Equal letters can always be used.
2. If they differ, one of the two letters is useless. Try both ways.

> **Diagram:** `th-lcs`

<a id="3-dynamic-programming-q4-recursion-with-memory"></a>

##### 1. Recursion with memory **T(N * M), S(N * M)**

Compare the last letters. If they are equal, they belong to the answer, and both strings get shorter. If not, drop one letter from either string and take the better result.

```javascript
// Approach: Recursion with memory
function longestCommonSubsequence(a, b) {
    const memo = new Map();
    const f = (i, j) => {
        if (i < 0 || j < 0) return 0;
        const key = `${i},${j}`;
        if (memo.has(key)) return memo.get(key);
        let best;
        if (a[i] === b[j]) best = 1 + f(i - 1, j - 1);
        else best = Math.max(f(i - 1, j), f(i, j - 1));
        memo.set(key, best);
        return best;
    };
    return f(a.length - 1, b.length - 1);
}

console.log(longestCommonSubsequence("abcde", "ace"));  // 3
console.log(longestCommonSubsequence("abc", "abc"));  // 3
console.log(longestCommonSubsequence("abc", "def"));  // 0

// Time Complexity: O(N * M) - one calculation per pair of positions
// Space Complexity: O(N * M) - the memory and the call stack
```

```python
# Approach: Recursion with memory
def longest_common_subsequence(a, b):
    memo = {}

    def f(i, j):
        if i < 0 or j < 0:
            return 0
        key = (i, j)
        if key in memo:
            return memo[key]
        if a[i] == b[j]:
            best = 1 + f(i - 1, j - 1)
        else:
            best = max(f(i - 1, j), f(i, j - 1))
        memo[key] = best
        return best

    return f(len(a) - 1, len(b) - 1)

print(longest_common_subsequence("abcde", "ace"))  # 3
print(longest_common_subsequence("abc", "abc"))  # 3
print(longest_common_subsequence("abc", "def"))  # 0

# Time Complexity: O(N * M) - one calculation per pair of positions
# Space Complexity: O(N * M) - the memory and the call stack
```

<a id="3-dynamic-programming-q4-table-with-two-rows"></a>

##### 2. Table with two rows **T(N * M), S(M)**

A row needs only the row above. Keep these two.

```javascript
// Approach: Table with two rows
function longestCommonSubsequence(a, b) {
    let above = Array(b.length + 1).fill(0);
    for (let i = 1; i <= a.length; i++) {
        const row = [0];
        for (let j = 1; j <= b.length; j++) {
            if (a[i - 1] === b[j - 1]) row.push(above[j - 1] + 1);
            else row.push(Math.max(above[j], row[j - 1]));
        }
        above = row;
    }
    return above[b.length];
}

console.log(longestCommonSubsequence("abcde", "ace"));  // 3
console.log(longestCommonSubsequence("abc", "abc"));  // 3
console.log(longestCommonSubsequence("abc", "def"));  // 0

// Time Complexity: O(N * M) - one step per cell
// Space Complexity: O(M) - two rows
```

```python
# Approach: Table with two rows
def longest_common_subsequence(a, b):
    above = [0] * (len(b) + 1)
    for i in range(1, len(a) + 1):
        row = [0]
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                row.append(above[j - 1] + 1)
            else:
                row.append(max(above[j], row[j - 1]))
        above = row
    return above[-1]

print(longest_common_subsequence("abcde", "ace"))  # 3
print(longest_common_subsequence("abc", "abc"))  # 3
print(longest_common_subsequence("abc", "def"))  # 0

# Time Complexity: O(N * M) - one step per cell
# Space Complexity: O(M) - two rows
```

> **Interactive animation:** `code 1143-q`

<a id="3-dynamic-programming-q5"></a>

#### Q5. Word Break `Medium`

Return `true` if the string `s` can be cut into words of the dictionary. A word may be used several times.

[LeetCode 139: Word Break](https://leetcode.com/problems/word-break/). The list calls this question "Word Break Problem".

**Examples**

```text
Example 1
Input:  s = "leetcode", wordDict = ["leet","code"]
Output: true

Example 2
Input:  s = "applepenapple", wordDict = ["apple","pen"]
Output: true

Example 3
Input:  s = "catsandog", wordDict = ["cats","dog","sand","and","cat"]
Output: false
```

**Constraints**

- `1 <= s.length <= 300`
- `1 <= wordDict.length <= 1000`
- `1 <= wordDict[i].length <= 20`
- `s` and `wordDict[i]` consist of only lowercase English letters.
- All the strings of `wordDict` are unique.

**How to think about it**

1. Look at the last word: `s` can be cut if some word ends here and the part before it can be cut.
2. Many ways lead to the same position, so store an answer for each prefix.

<a id="3-dynamic-programming-q5-which-prefixes-are-possible"></a>

##### 1. Which prefixes are possible? **T(N * W * L), S(N)**

`can[i]` says whether the first `i` letters can be cut into words. A position is possible if some word ends there and the position before this word is possible too.

```javascript
// Approach: Which prefixes are possible?
function wordBreak(s, words) {
    const can = [true];
    for (let i = 1; i <= s.length; i++) {
        can.push(false);
        for (const word of words) {
            const start = i - word.length;
            if (start >= 0 && can[start] && s.slice(start, i) === word) {
                can[i] = true;
                break;
            }
        }
    }
    return can[s.length];
}

console.log(wordBreak("leetcode", ["leet", "code"]));  // true
console.log(wordBreak("applepenapple", ["apple", "pen"]));  // true
console.log(wordBreak("catsandog", ["cats", "dog", "sand", "and", "cat"]));  // false

// Time Complexity: O(N * W * L) - n positions, w words of length l
// Space Complexity: O(N) - one flag per position
```

```python
# Approach: Which prefixes are possible?
def word_break(s, words):
    can = [True]
    for i in range(1, len(s) + 1):
        can.append(False)
        for word in words:
            start = i - len(word)
            if start >= 0 and can[start] and s[start:i] == word:
                can[i] = True
                break
    return can[-1]

print(word_break("leetcode", ["leet", "code"]))  # True
print(word_break("applepenapple", ["apple", "pen"]))  # True
print(word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))  # False

# Time Complexity: O(N * W * L) - n positions, w words of length l
# Space Complexity: O(N) - one flag per position
```

> **Interactive animation:** `code 139-q`

<a id="3-dynamic-programming-q6"></a>

#### Q6. Combination Sum IV `Medium`

`nums` holds different positive numbers. Each may be used as often as you like. Return how many **ordered** lists add up to `target`. Lists in a different order count as different.

[LeetCode 377: Combination Sum IV](https://leetcode.com/problems/combination-sum-iv/). The list calls this question "Combination Sum".

**Examples**

```text
Example 1
Input:  nums = [1,2,3], target = 4
Output: 7

Example 2
Input:  nums = [9], target = 3
Output: 0
```

**Constraints**

- `1 <= nums.length <= 200`
- `1 <= nums[i] <= 1000`
- All the elements of `nums` are unique.
- `1 <= target <= 1000`

**How to think about it**

1. Because the order matters, this is Climbing Stairs with other step sizes.
2. Look at the last number `x`: before it, the sum was `target - x`.

<a id="3-dynamic-programming-q6-recursion-with-memory"></a>

##### 1. Recursion with memory **T(T * N), S(T)**

Count the ways for the rest after each possible number. The same rest comes back again and again, so remember it.

```javascript
// Approach: Recursion with memory
function combinationSum4(nums, target) {
    const memo = new Map();
    const ways = (rest) => {
        if (rest === 0) return 1;
        if (memo.has(rest)) return memo.get(rest);
        let total = 0;
        for (const x of nums) {
            if (x <= rest) total += ways(rest - x);
        }
        memo.set(rest, total);
        return total;
    };
    return ways(target);
}

console.log(combinationSum4([1, 2, 3], 4));  // 7
console.log(combinationSum4([9], 3));  // 0

// Time Complexity: O(T * N) - each rest once, with all numbers
// Space Complexity: O(T) - memory and call stack
```

```python
# Approach: Recursion with memory
def combination_sum4(nums, target):
    memo = {}
    def ways(rest):
        if rest == 0:
            return 1
        if rest in memo:
            return memo[rest]
        total = 0
        for x in nums:
            if x <= rest:
                total += ways(rest - x)
        memo[rest] = total
        return total
    return ways(target)

print(combination_sum4([1, 2, 3], 4))  # 7
print(combination_sum4([9], 3))  # 0

# Time Complexity: O(T * N) - each rest once, with all numbers
# Space Complexity: O(T) - memory and call stack
```

<a id="3-dynamic-programming-q6-table-from-small-sums-to-large"></a>

##### 2. Table from small sums to large **T(T * N), S(T)**

The **sum** is the outer loop and the numbers are the inner loop. So every number can be the last one for every sum, and `1 + 2` and `2 + 1` are both counted.

```javascript
// Approach: Table from small sums to large
function combinationSum4(nums, target) {
    const ways = Array(target + 1).fill(0);
    ways[0] = 1;
    for (let sum = 1; sum <= target; sum++) {
        for (const x of nums) {
            if (x <= sum) ways[sum] += ways[sum - x];
        }
    }
    return ways[target];
}

console.log(combinationSum4([1, 2, 3], 4));  // 7
console.log(combinationSum4([9], 3));  // 0

// Time Complexity: O(T * N) - all numbers for each sum
// Space Complexity: O(T) - the table
```

```python
# Approach: Table from small sums to large
def combination_sum4(nums, target):
    ways = [1] + [0] * target
    for total in range(1, target + 1):
        for x in nums:
            if x <= total:
                ways[total] += ways[total - x]
    return ways[target]

print(combination_sum4([1, 2, 3], 4))  # 7
print(combination_sum4([9], 3))  # 0

# Time Complexity: O(T * N) - all numbers for each sum
# Space Complexity: O(T) - the table
```

> **Warning**
>
> If you swap the two loops, you count each group of numbers only once, no matter in which order. That is the answer to Coin Change II, not to this question.

> **Interactive animation:** `code 377-q`

<a id="3-dynamic-programming-q7"></a>

#### Q7. House Robber `Medium`

`nums[i]` is the money in house `i` of a street. Two neighbouring houses may not be robbed in the same night. Return the largest amount you can take.

[LeetCode 198: House Robber](https://leetcode.com/problems/house-robber/)

**Examples**

```text
Example 1
Input:  nums = [1,2,3,1]
Output: 4

Example 2
Input:  nums = [2,7,9,3,1]
Output: 12
```

**Constraints**

- `1 <= nums.length <= 100`
- `0 <= nums[i] <= 400`

**How to think about it**

1. At each house there are only two choices: take it or skip it.
2. If you take it, the house before it is forbidden.

> **Diagram:** `th-take-skip`

<a id="3-dynamic-programming-q7-take-or-skip-with-memory"></a>

##### 1. Take or skip with memory **T(N), S(N)**

For item `i` there are two choices. Take it: then `i - 1` is forbidden, so add the best for `i - 2`. Skip it: keep the best for `i - 1`.

```javascript
// Approach: Take or skip with memory
function rob(nums) {
    const memo = new Map();
    const best = (i) => {
        if (i < 0) return 0;
        if (memo.has(i)) return memo.get(i);
        const take = nums[i] + best(i - 2);
        const skip = best(i - 1);
        memo.set(i, Math.max(take, skip));
        return memo.get(i);
    };
    return best(nums.length - 1);
}

console.log(rob([1, 2, 3, 1]));  // 4
console.log(rob([2, 7, 9, 3, 1]));  // 12

// Time Complexity: O(N) - one calculation per index
// Space Complexity: O(N) - the memory and the call stack
```

```python
# Approach: Take or skip with memory
def rob(nums):
    memo = {}

    def best(i):
        if i < 0:
            return 0
        if i in memo:
            return memo[i]
        take = nums[i] + best(i - 2)
        skip = best(i - 1)
        memo[i] = max(take, skip)
        return memo[i]

    return best(len(nums) - 1)

print(rob([1, 2, 3, 1]))  # 4
print(rob([2, 7, 9, 3, 1]))  # 12

# Time Complexity: O(N) - one calculation per index
# Space Complexity: O(N) - the memory and the call stack
```

<a id="3-dynamic-programming-q7-two-variables"></a>

##### 2. Two variables **T(N), S(1)**

`two` is the best up to the item before the last, `one` the best up to the last item.

```javascript
// Approach: Two variables
function rob(nums) {
    let two = 0, one = 0;
    for (const x of nums) {
        [two, one] = [one, Math.max(one, two + x)];
    }
    return one;
}

console.log(rob([1, 2, 3, 1]));  // 4
console.log(rob([2, 7, 9, 3, 1]));  // 12

// Time Complexity: O(N) - one step per item
// Space Complexity: O(1) - two numbers
```

```python
# Approach: Two variables
def rob(nums):
    two = one = 0
    for x in nums:
        two, one = one, max(one, two + x)
    return one

print(rob([1, 2, 3, 1]))  # 4
print(rob([2, 7, 9, 3, 1]))  # 12

# Time Complexity: O(N) - one step per item
# Space Complexity: O(1) - two numbers
```

> **Interactive animation:** `code 198-q`

<a id="3-dynamic-programming-q8"></a>

#### Q8. House Robber II `Medium`

The same as House Robber, but the houses stand in a **circle**: the first and the last house are neighbours.

[LeetCode 213: House Robber II](https://leetcode.com/problems/house-robber-ii/)

**Examples**

```text
Example 1
Input:  nums = [2,3,2]
Output: 3

Example 2
Input:  nums = [1,2,3,1]
Output: 4

Example 3
Input:  nums = [1,2,3]
Output: 3
```

**Constraints**

- `1 <= nums.length <= 100`
- `0 <= nums[i] <= 1000`

**How to think about it**

1. The first and the last house can never be robbed together.
2. So solve the straight street twice: once without the first house, once without the last one.

<a id="3-dynamic-programming-q8-two-straight-streets"></a>

##### 1. Two straight streets **T(N), S(1)**

The first and the last house cannot both be robbed. So the best plan leaves out at least one of them. Solve the straight problem twice: once without the last house, once without the first, and take the larger result. A single house is a special case.

```javascript
// Approach: Two straight streets
function rob(money) {
    if (money.length === 1) return money[0];
    const robLine = (from, to) => {
        let two = 0, one = 0;
        for (let i = from; i <= to; i++) {
            [two, one] = [one, Math.max(one, two + money[i])];
        }
        return one;
    };
    return Math.max(robLine(0, money.length - 2), robLine(1, money.length - 1));
}

console.log(rob([2, 3, 2]));  // 3
console.log(rob([1, 2, 3, 1]));  // 4
console.log(rob([1, 2, 3]));  // 3

// Time Complexity: O(N) - two passes
// Space Complexity: O(1) - two numbers
```

```python
# Approach: Two straight streets
def rob(money):
    if len(money) == 1:
        return money[0]

    def rob_line(start, end):
        two = one = 0
        for i in range(start, end + 1):
            two, one = one, max(one, two + money[i])
        return one

    return max(rob_line(0, len(money) - 2), rob_line(1, len(money) - 1))

print(rob([2, 3, 2]))  # 3
print(rob([1, 2, 3, 1]))  # 4
print(rob([1, 2, 3]))  # 3

# Time Complexity: O(N) - two passes
# Space Complexity: O(1) - two numbers
```

> **Interactive animation:** `code 213-q`

<a id="3-dynamic-programming-q9"></a>

#### Q9. Decode Ways `Medium`

Letters are coded as numbers: `A` is `1`, `B` is `2`, up to `Z` which is `26`. Return in how many ways a string of digits can be decoded. A code never starts with `0`. Return `0` if there is no valid way.

[LeetCode 91: Decode Ways](https://leetcode.com/problems/decode-ways/)

**Examples**

```text
Example 1
Input:  s = "12"
Output: 2

Example 2
Input:  s = "226"
Output: 3

Example 3
Input:  s = "06"
Output: 0
```

**Constraints**

- `1 <= s.length <= 100`
- `s` contains only digits and may contain leading zero(s).

**How to think about it**

1. The last letter used either one digit or two digits. That is Climbing Stairs with conditions.
2. One digit works if it is not `0`. Two digits work if they are between `10` and `26`.

<a id="3-dynamic-programming-q9-recursion-with-memory"></a>

##### 1. Recursion with memory **T(N), S(N)**

`ways(i)` counts the decodings of the text from position `i` on. Take one digit, or two if they are at most `26`. A `0` at the front makes the way impossible.

```javascript
// Approach: Recursion with memory
function numDecodings(s) {
    const memo = new Map();
    const ways = (i) => {
        if (i === s.length) return 1;
        if (s[i] === "0") return 0;
        if (memo.has(i)) return memo.get(i);
        let total = ways(i + 1);
        if (i + 1 < s.length && Number(s.slice(i, i + 2)) <= 26) total += ways(i + 2);
        memo.set(i, total);
        return total;
    };
    return ways(0);
}

console.log(numDecodings("12"));  // 2
console.log(numDecodings("226"));  // 3
console.log(numDecodings("06"));  // 0

// Time Complexity: O(N) - each position once
// Space Complexity: O(N) - memory and call stack
```

```python
# Approach: Recursion with memory
def num_decodings(s):
    memo = {}
    def ways(i):
        if i == len(s):
            return 1
        if s[i] == "0":
            return 0
        if i in memo:
            return memo[i]
        total = ways(i + 1)
        if i + 1 < len(s) and int(s[i:i + 2]) <= 26:
            total += ways(i + 2)
        memo[i] = total
        return total
    return ways(0)

print(num_decodings("12"))  # 2
print(num_decodings("226"))  # 3
print(num_decodings("06"))  # 0

# Time Complexity: O(N) - each position once
# Space Complexity: O(N) - memory and call stack
```

<a id="3-dynamic-programming-q9-two-variables"></a>

##### 2. Two variables **T(N), S(1)**

`one` is the number of ways up to the digit before, `two` up to the digit before that. Add `one` if the digit can stand alone, and `two` if the last two digits form a letter.

```javascript
// Approach: Two variables
function numDecodings(s) {
    let two = 0, one = 1;
    for (let i = 0; i < s.length; i++) {
        let now = 0;
        if (s[i] !== "0") now += one;
        const pair = Number(s.slice(i - 1, i + 1));
        if (i > 0 && pair >= 10 && pair <= 26) now += two;
        [two, one] = [one, now];
    }
    return one;
}

console.log(numDecodings("12"));  // 2
console.log(numDecodings("226"));  // 3
console.log(numDecodings("06"));  // 0

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - two numbers
```

```python
# Approach: Two variables
def num_decodings(s):
    two, one = 0, 1
    for i in range(len(s)):
        now = 0
        if s[i] != "0":
            now += one
        if i > 0 and 10 <= int(s[i - 1:i + 1]) <= 26:
            now += two
        two, one = one, now
    return one

print(num_decodings("12"))  # 2
print(num_decodings("226"))  # 3
print(num_decodings("06"))  # 0

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - two numbers
```

> **Interactive animation:** `code 91-q`

<a id="3-dynamic-programming-q10"></a>

#### Q10. Unique Paths `Medium`

A robot stands in the top left corner of an `m` by `n` grid and moves only **right** or **down**. Return the number of different paths to the bottom right corner.

[LeetCode 62: Unique Paths](https://leetcode.com/problems/unique-paths/)

**Examples**

```text
Example 1
Input:  m = 3, n = 7
Output: 28

Example 2
Input:  m = 3, n = 2
Output: 3
```

**Constraints**

- `1 <= m, n <= 100`

**How to think about it**

1. The last move into a cell came from above or from the left. So add the two numbers.
2. The first row and the first column can be reached in only one way.

> **Diagram:** `dm50-unique-paths-3x3`

<a id="3-dynamic-programming-q10-one-row-of-the-table"></a>

##### 1. One row of the table **T(M * N), S(N)**

Each cell gets the ways from above plus the ways from the left. In the first row and column there is only one way.

```javascript
// Approach: One row of the table
function uniquePaths(m, n) {
    const row = Array(n).fill(1);
    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) row[c] += row[c - 1];
    }
    return row[n - 1];
}

console.log(uniquePaths(3, 7));  // 28
console.log(uniquePaths(3, 2));  // 3

// Time Complexity: O(M * N) - one addition per cell
// Space Complexity: O(N) - one row
```

```python
# Approach: One row of the table
def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]

print(unique_paths(3, 7))  # 28
print(unique_paths(3, 2))  # 3

# Time Complexity: O(M * N) - one addition per cell
# Space Complexity: O(N) - one row
```

<a id="3-dynamic-programming-q10-combinations"></a>

##### 2. Combinations **T(min(M, N)), S(1)**

Every path has `m + n - 2` moves, and `m - 1` of them go down. So the answer is the number of ways to choose these moves.

```javascript
// Approach: Combinations
function uniquePaths(m, n) {
    const total = m + n - 2;
    const pick = Math.min(m, n) - 1;
    let ways = 1;
    for (let i = 1; i <= pick; i++) {
        ways = (ways * (total - pick + i)) / i;
    }
    return ways;
}

console.log(uniquePaths(3, 7));  // 28
console.log(uniquePaths(3, 2));  // 3

// Time Complexity: O(min(M, N)) - one multiplication per step
// Space Complexity: O(1) - one number
```

```python
# Approach: Combinations
def unique_paths(m, n):
    total = m + n - 2
    pick = min(m, n) - 1
    ways = 1
    for i in range(1, pick + 1):
        ways = ways * (total - pick + i) // i
    return ways

print(unique_paths(3, 7))  # 28
print(unique_paths(3, 2))  # 3

# Time Complexity: O(min(M, N)) - one multiplication per step
# Space Complexity: O(1) - one number
```

> **Interactive animation:** `code 62-q`

<a id="3-dynamic-programming-q11"></a>

#### Q11. Jump Game `Medium`

You start at index `0`. `nums[i]` is the longest jump you may make from index `i`. Return `true` if you can reach the last index.

[LeetCode 55: Jump Game](https://leetcode.com/problems/jump-game/)

**Examples**

```text
Example 1
Input:  nums = [2,3,1,1,4]
Output: true

Example 2
Input:  nums = [3,2,1,0,4]
Output: false
```

**Constraints**

- `1 <= nums.length <= 10^4`
- `0 <= nums[i] <= 10^5`

**How to think about it**

1. You do not need the path, only the farthest index that is reachable so far.
2. If you arrive at an index behind this limit, there is a gap that nobody can cross.

> **Diagram:** `th-jump-reach`

<a id="3-dynamic-programming-q11-track-the-farthest-index"></a>

##### 1. Track the farthest index **T(N), S(1)**

You do not need the exact jumps. Keep the farthest index that is reachable so far. If the loop arrives at an index beyond it, there is a gap that nobody can cross.

```javascript
// Approach: Track the farthest index
function canJump(nums) {
    let farthest = 0;
    for (let i = 0; i < nums.length; i++) {
        if (i > farthest) return false;
        farthest = Math.max(farthest, i + nums[i]);
    }
    return true;
}

console.log(canJump([2, 3, 1, 1, 4]));  // true
console.log(canJump([3, 2, 1, 0, 4]));  // false

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - one number
```

```python
# Approach: Track the farthest index
def can_jump(nums):
    farthest = 0
    for i in range(len(nums)):
        if i > farthest:
            return False
        farthest = max(farthest, i + nums[i])
    return True

print(can_jump([2, 3, 1, 1, 4]))  # True
print(can_jump([3, 2, 1, 0, 4]))  # False

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - one number
```

> **Interactive animation:** `code 55-q`

---

<a id="4-graph"></a>

## 4. Graph

### Theory

A graph is a set of nodes with edges between them. The hard part is often to **see** the graph: cells of a grid, courses, words or letters can all be nodes.

1. **DFS** follows one way to its end, then goes back. It is short to write and good for "what can I reach?".
2. **BFS** visits everything in rings around the start. It finds the shortest way when all edges cost the same.
3. **Topological sort** puts nodes in an order in which every arrow points forwards. It works only without a cycle.
4. **Union-find** joins groups and answers "are these two connected?" almost in constant time.

> **Diagram:** `th-bfs-dfs`

<a id="4-graph-the-three-questions-before-you-write"></a>

#### The three questions before you write

1. What is a node, and what is an edge?
2. Are the edges directed or not?
3. How do I mark a node as visited, and **when**? Mark it as soon as you find it, not when you process it.

<a id="4-graph-a-grid-is-a-graph"></a>

#### A grid is a graph

> **Diagram:** `th-grid-flood`

```javascript
function reachable(graph, start) {
    const seen = new Set([start]), stack = [start];
    while (stack.length) {
        const node = stack.pop();
        for (const next of graph[node]) {
            if (!seen.has(next)) {
                seen.add(next);
                stack.push(next);
            }
        }
    }
    return [...seen].sort((a, b) => a - b);
}

console.log(reachable([[1], [0, 2], [1], [4], [3]], 0));  // [ 0, 1, 2 ]
```

```python
def reachable(graph, start):
    seen, stack = {start}, [start]
    while stack:
        node = stack.pop()
        for near in graph[node]:
            if near not in seen:
                seen.add(near)
                stack.append(near)
    return sorted(seen)

print(reachable([[1], [0, 2], [1], [4], [3]], 0))  # [0, 1, 2]
```

<a id="4-graph-order-and-cycles"></a>

#### Order and cycles

> **Diagram:** `dm76-topo-dag-5`

1. Take a node that waits for nothing. Remove it. Some other nodes may now wait for nothing.
2. If you can take all nodes, there is no cycle, and the order in which you took them is a valid one.

> **Analogy** 🏙️
>
> **Picture it — a city map**
>
> DFS is a walker who always takes the next unknown street and turns back at dead ends. BFS is water that spreads over all streets at the same speed.

> **Warning**
>
> Without a visited mark, a cycle keeps the program running forever. This is the first thing to check when a graph solution hangs.

### Questions

<a id="4-graph-q1"></a>

#### Q1. Clone Graph `Medium`

You get one node of a connected, undirected graph. Each node has a value and a list of neighbours. Return a **deep copy** of the whole graph. In the samples, item `i` of `adjList` is the list of neighbours of node `i + 1`.

[LeetCode 133: Clone Graph](https://leetcode.com/problems/clone-graph/)

**Examples**

```text
Example 1
Input:  adjList = [[2,4],[1,3],[2,4],[1,3]]
Output: [[2,4],[1,3],[2,4],[1,3]]

Example 2
Input:  adjList = [[]]
Output: [[]]

Example 3
Input:  adjList = []
Output: []
```

**Constraints**

- The number of nodes in the graph is in the range `[0, 100]`.
- `1 <= Node.val <= 100`
- `Node.val` is unique for each node.
- There are no repeated edges and no self-loops in the graph.
- The Graph is connected and all nodes can be visited starting from the given node.

**How to think about it**

1. The graph has cycles, so a simple recursion would never end.
2. A map from the old node to its copy solves both problems: it shows what was visited, and it finds the copy when you need to link it.

<a id="4-graph-q1-dfs-with-a-map-from-old-to-new"></a>

##### 1. DFS with a map from old to new **T(V + E), S(V)**

Put the copy into the map **before** you visit the neighbours. If a cycle leads back to the node, the copy is found there and the recursion stops.

```javascript
// Approach: DFS with a map from old to new
class Node {
    constructor(val) { this.val = val; this.neighbors = []; }
}
const toGraph = (lists) => {
    const nodes = lists.map((_, i) => new Node(i + 1));
    lists.forEach((list, i) => list.forEach((v) => nodes[i].neighbors.push(nodes[v - 1])));
    return nodes[0] ?? null;
};
const fromGraph = (node) => {
    const seen = new Map();
    const visit = (n) => { if (n && !seen.has(n.val)) { seen.set(n.val, n.neighbors.map((x) => x.val)); n.neighbors.forEach(visit); } };
    visit(node);
    return [...seen.keys()].sort((a, b) => a - b).map((v) => seen.get(v));
};

function cloneGraph(start) {
    const copies = new Map();
    const copy = (node) => {
        if (copies.has(node)) return copies.get(node);
        const twin = new Node(node.val);
        copies.set(node, twin);
        for (const next of node.neighbors) twin.neighbors.push(copy(next));
        return twin;
    };
    return start ? copy(start) : null;
}

console.log(JSON.stringify(fromGraph(cloneGraph(toGraph([[2, 4], [1, 3], [2, 4], [1, 3]])))));  // [[2,4],[1,3],[2,4],[1,3]]
console.log(JSON.stringify(fromGraph(cloneGraph(toGraph([[]])))));  // [[]]
console.log(JSON.stringify(fromGraph(cloneGraph(toGraph([])))));  // []

// Time Complexity: O(V + E) - each node and edge once
// Space Complexity: O(V) - map and call stack
```

```python
# Approach: DFS with a map from old to new
class Node:
    def __init__(self, val):
        self.val = val
        self.neighbors = []

def to_graph(lists):
    nodes = [Node(i + 1) for i in range(len(lists))]
    for node, around in zip(nodes, lists):
        node.neighbors = [nodes[v - 1] for v in around]
    return nodes[0] if nodes else None

def from_graph(node):
    seen, todo = {}, [node] if node else []
    while todo:
        n = todo.pop()
        if n.val not in seen:
            seen[n.val] = [x.val for x in n.neighbors]
            todo.extend(n.neighbors)
    return [seen[v] for v in sorted(seen)]

def clone_graph(start):
    copies = {}
    def copy(node):
        if node in copies:
            return copies[node]
        twin = Node(node.val)
        copies[node] = twin
        for near in node.neighbors:
            twin.neighbors.append(copy(near))
        return twin
    return copy(start) if start else None

print(from_graph(clone_graph(to_graph([[2, 4], [1, 3], [2, 4], [1, 3]]))))  # [[2, 4], [1, 3], [2, 4], [1, 3]]
print(from_graph(clone_graph(to_graph([[]]))))  # [[]]
print(from_graph(clone_graph(to_graph([]))))  # []

# Time Complexity: O(V + E) - each node and edge once
# Space Complexity: O(V) - map and call stack
```

> **Interactive animation:** `code 133-q`

<a id="4-graph-q2"></a>

#### Q2. Course Schedule `Medium`

There are `numCourses` courses, numbered from `0`. The pair `[a, b]` means that you must finish course `b` before course `a`. Return `true` if you can finish all courses.

[LeetCode 207: Course Schedule](https://leetcode.com/problems/course-schedule/)

**Examples**

```text
Example 1
Input:  numCourses = 2, prerequisites = [[1,0]]
Output: true

Example 2
Input:  numCourses = 2, prerequisites = [[1,0],[0,1]]
Output: false
```

**Constraints**

- `1 <= numCourses <= 2000`
- `0 <= prerequisites.length <= 5000`
- `prerequisites[i].length == 2`
- `0 <= ai, bi < numCourses`
- All the pairs prerequisites[i] are unique.

**How to think about it**

1. Courses are nodes, and "must come before" is a directed edge.
2. You can finish everything exactly when the graph has **no cycle**.

> **Diagram:** `dm75-topo-cycle`

<a id="4-graph-q2-kahn-and-count"></a>

##### 1. Kahn, and count **T(V + E), S(V + E)**

The edge is `b -> a`. Take courses without open requirements. If you can take all of them, there is no cycle.

```javascript
// Approach: Kahn, and count
function canFinish(n, pairs) {
    const graph = Array.from({ length: n }, () => []);
    const degree = Array(n).fill(0);
    for (const [a, b] of pairs) { graph[b].push(a); degree[a]++; }
    const queue = [];
    for (let v = 0; v < n; v++) if (degree[v] === 0) queue.push(v);
    for (const course of queue) {
        for (const v of graph[course]) {
            if (--degree[v] === 0) queue.push(v);
        }
    }
    return queue.length === n;
}

console.log(canFinish(2, [[1, 0]]));  // true
console.log(canFinish(2, [[1, 0], [0, 1]]));  // false

// Time Complexity: O(V + E) - every course and pair once
// Space Complexity: O(V + E) - the graph and the queue
```

```python
# Approach: Kahn, and count
def can_finish(n, pairs):
    graph = [[] for _ in range(n)]
    degree = [0] * n
    for a, b in pairs:
        graph[b].append(a)
        degree[a] += 1
    queue = [v for v in range(n) if degree[v] == 0]
    for course in queue:
        for v in graph[course]:
            degree[v] -= 1
            if degree[v] == 0:
                queue.append(v)
    return len(queue) == n

print(can_finish(2, [[1, 0]]))  # True
print(can_finish(2, [[1, 0], [0, 1]]))  # False

# Time Complexity: O(V + E) - every course and pair once
# Space Complexity: O(V + E) - the graph and the queue
```

> **Interactive animation:** `code 207-q`

<a id="4-graph-q3"></a>

#### Q3. Pacific Atlantic Water Flow `Medium`

The matrix gives the height of each cell of an island. The Pacific touches the top and the left side, the Atlantic the bottom and the right side. Rain flows to neighbours (up, down, left, right) that are **not higher**. Return all cells `[row, col]` from which water can reach both oceans.

[LeetCode 417: Pacific Atlantic Water Flow](https://leetcode.com/problems/pacific-atlantic-water-flow/)

**Examples**

```text
Example 1
Input:  heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]
Output: [[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]

Example 2
Input:  heights = [[1]]
Output: [[0,0]]
```

**Constraints**

- `m == heights.length`
- `n == heights[r].length`
- `1 <= m, n <= 200`
- `0 <= heights[r][c] <= 10^5`

**How to think about it**

1. Starting a search at every cell repeats the same work again and again.
2. Turn it around: start at the ocean and climb **up**. Every cell you reach can send water down to that ocean.

> **Diagram:** `dm70-multisource-bfs`

<a id="4-graph-q3-climb-up-from-both-oceans"></a>

##### 1. Climb up from both oceans **T(N * M), S(N * M)**

Run one search from all Pacific cells and one from all Atlantic cells. A step is allowed if the next cell is at least as high. The answer is every cell that is in both sets.

```javascript
// Approach: Climb up from both oceans
function pacificAtlantic(heights) {
    const n = heights.length, m = heights[0].length;
    const climb = (r, c, from, seen) => {
        if (r < 0 || c < 0 || r === n || c === m) return;
        if (heights[r][c] < from || seen.has(r * m + c)) return;
        seen.add(r * m + c);
        climb(r + 1, c, heights[r][c], seen);
        climb(r - 1, c, heights[r][c], seen);
        climb(r, c + 1, heights[r][c], seen);
        climb(r, c - 1, heights[r][c], seen);
    };
    const pacific = new Set(), atlantic = new Set();
    for (let r = 0; r < n; r++) {
        climb(r, 0, 0, pacific);
        climb(r, m - 1, 0, atlantic);
    }
    for (let c = 0; c < m; c++) {
        climb(0, c, 0, pacific);
        climb(n - 1, c, 0, atlantic);
    }
    const both = [];
    for (let cell = 0; cell < n * m; cell++) {
        if (pacific.has(cell) && atlantic.has(cell)) both.push([Math.floor(cell / m), cell % m]);
    }
    return both;
}

console.log(JSON.stringify(pacificAtlantic([[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]])));  // [[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]
console.log(JSON.stringify(pacificAtlantic([[1]])));  // [[0,0]]

// Time Complexity: O(N * M) - each cell at most twice
// Space Complexity: O(N * M) - two sets and the call stack
```

```python
# Approach: Climb up from both oceans
def pacific_atlantic(heights):
    n, m = len(heights), len(heights[0])
    def climb(r, c, before, seen):
        if r < 0 or c < 0 or r == n or c == m:
            return
        if heights[r][c] < before or (r, c) in seen:
            return
        seen.add((r, c))
        climb(r + 1, c, heights[r][c], seen)
        climb(r - 1, c, heights[r][c], seen)
        climb(r, c + 1, heights[r][c], seen)
        climb(r, c - 1, heights[r][c], seen)
    pacific, atlantic = set(), set()
    for r in range(n):
        climb(r, 0, 0, pacific)
        climb(r, m - 1, 0, atlantic)
    for c in range(m):
        climb(0, c, 0, pacific)
        climb(n - 1, c, 0, atlantic)
    return [[r, c] for r in range(n) for c in range(m) if (r, c) in pacific and (r, c) in atlantic]

print(pacific_atlantic([[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]))  # [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]
print(pacific_atlantic([[1]]))  # [[0, 0]]

# Time Complexity: O(N * M) - each cell at most twice
# Space Complexity: O(N * M) - two sets and the call stack
```

> **Interactive animation:** `code 417-q`

<a id="4-graph-q4"></a>

#### Q4. Number of Islands `Medium`

The grid contains land (`"1"`) and water (`"0"`). An island is a group of land cells that touch horizontally or vertically. Return the number of islands.

[LeetCode 200: Number of Islands](https://leetcode.com/problems/number-of-islands/)

**Examples**

```text
Example 1
Input:  grid = [
 ["1","1","1","1","0"],
 ["1","1","0","1","0"],
 ["1","1","0","0","0"],
 ["0","0","0","0","0"]
]
Output: 1

Example 2
Input:  grid = [
 ["1","1","0","0","0"],
 ["1","1","0","0","0"],
 ["0","0","1","0","0"],
 ["0","0","0","1","1"]
]
Output: 3
```

**Constraints**

- `m == grid.length`
- `n == grid[i].length`
- `1 <= m, n <= 300`
- `grid[i][j]` is `&#39;0&#39;` or `&#39;1&#39;`.

**How to think about it**

1. The grid is a graph: each land cell is a node, and its edges lead to land next to it.
2. So count how often you have to start a new search.

<a id="4-graph-q4-sink-every-island-you-find"></a>

##### 1. Sink every island you find **T(N * M), S(N * M)**

Go over all cells. When you find land, count one island and turn the whole island into water, so that it is never counted again.

```javascript
// Approach: Sink every island you find
function numIslands(grid) {
    const sink = (r, c) => {
        if (grid[r]?.[c] !== "1") return;
        grid[r][c] = "0";
        sink(r + 1, c);
        sink(r - 1, c);
        sink(r, c + 1);
        sink(r, c - 1);
    };
    let count = 0;
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
            if (grid[r][c] === "1") {
                count++;
                sink(r, c);
            }
        }
    }
    return count;
}

console.log(numIslands([["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]));  // 1
console.log(numIslands([["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]));  // 3

// Time Complexity: O(N * M) - every cell is visited a constant number of times
// Space Complexity: O(N * M) - the call stack in the worst case
```

```python
# Approach: Sink every island you find
def num_islands(grid):
    def sink(r, c):
        if not (0 <= r < len(grid) and 0 <= c < len(grid[0])) or grid[r][c] != "1":
            return
        grid[r][c] = "0"
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)

    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count

print(num_islands([["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]))  # 1
print(num_islands([["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]))  # 3

# Time Complexity: O(N * M) - every cell is visited a constant number of times
# Space Complexity: O(N * M) - the call stack in the worst case
```

<a id="4-graph-q4-bfs-with-a-queue"></a>

##### 2. BFS with a queue **T(N * M), S(min(N, M))**

The same idea without recursion, so a huge island cannot overflow the call stack. Turn a cell into water when you **add** it to the queue, otherwise it may be added twice.

```javascript
// Approach: BFS with a queue
function numIslands(grid) {
    let count = 0;
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
            if (grid[r][c] !== "1") continue;
            count++;
            grid[r][c] = "0";
            const queue = [[r, c]];
            for (const [y, x] of queue) {
                for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {
                    if (grid[ny]?.[nx] === "1") {
                        grid[ny][nx] = "0";
                        queue.push([ny, nx]);
                    }
                }
            }
        }
    }
    return count;
}

console.log(numIslands([["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]));  // 1
console.log(numIslands([["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]));  // 3

// Time Complexity: O(N * M) - each cell once
// Space Complexity: O(min(N, M)) - the edge of the wave
```

```python
# Approach: BFS with a queue
def num_islands(grid):
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] != "1":
                continue
            count += 1
            grid[r][c] = "0"
            queue = [(r, c)]
            for y, x in queue:
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < len(grid) and 0 <= nx < len(grid[0]) and grid[ny][nx] == "1":
                        grid[ny][nx] = "0"
                        queue.append((ny, nx))
    return count

print(num_islands([["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]))  # 1
print(num_islands([["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]))  # 3

# Time Complexity: O(N * M) - each cell once
# Space Complexity: O(min(N, M)) - the edge of the wave
```

> **Interactive animation:** `code 200-q`

<a id="4-graph-q5"></a>

#### Q5. Longest Consecutive Sequence `Medium`

Return the length of the longest run of consecutive numbers, such as 4, 5, 6. The numbers may stand anywhere in the array. The time must be `O(N)`.

[LeetCode 128: Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/)

**Examples**

```text
Example 1
Input:  nums = [100,4,200,1,3,2]
Output: 4

Example 2
Input:  nums = [0,3,7,2,5,8,4,6,0,1]
Output: 9

Example 3
Input:  nums = [1,0,1,2]
Output: 3
```

**Constraints**

- `0 <= nums.length <= 10^5`
- `-10^9 <= nums[i] <= 10^9`

**How to think about it**

1. Sorting would make it easy, but costs `O(N log N)`.
2. With a set, "is `x + 1` there?" costs one step. Count only from the **start** of a run, so no number is counted twice.

> **Diagram:** `th-consecutive`

<a id="4-graph-q5-sort-first"></a>

##### 1. Sort first **T(N log N), S(1)**

After sorting, consecutive numbers stand together. Skip equal numbers, extend the run on `+1`, and restart otherwise.

```javascript
// Approach: Sort first
function longestConsecutive(nums) {
    nums.sort((a, b) => a - b);
    let best = 0, run = 0, last = null;
    for (const x of nums) {
        if (x === last) continue;
        run = last !== null && x === last + 1 ? run + 1 : 1;
        last = x;
        best = Math.max(best, run);
    }
    return best;
}

console.log(longestConsecutive([100, 4, 200, 1, 3, 2]));  // 4
console.log(longestConsecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]));  // 9
console.log(longestConsecutive([1, 0, 1, 2]));  // 3

// Time Complexity: O(N log N) - sorting dominates
// Space Complexity: O(1) - sorting in place
```

```python
# Approach: Sort first
def longest_consecutive(nums):
    nums.sort()
    best, run, last = 0, 0, None
    for x in nums:
        if x == last:
            continue
        run = run + 1 if last is not None and x == last + 1 else 1
        last = x
        best = max(best, run)
    return best

print(longest_consecutive([100, 4, 200, 1, 3, 2]))  # 4
print(longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]))  # 9
print(longest_consecutive([1, 0, 1, 2]))  # 3

# Time Complexity: O(N log N) - sorting dominates
# Space Complexity: O(1) - sorting in place
```

<a id="4-graph-q5-start-only-at-the-beginning-of-a-run"></a>

##### 2. Start only at the beginning of a run **T(N), S(N)**

Put all numbers in a set. A number `x` starts a run only if `x - 1` is missing. Count upwards from these starts only. The loop inside a loop looks quadratic, but each number belongs to one run and is counted once.

```javascript
// Approach: Start only at the beginning of a run
function longestConsecutive(nums) {
    const all = new Set(nums);
    let best = 0;
    for (const x of all) {
        if (all.has(x - 1)) continue;
        let end = x;
        while (all.has(end + 1)) end++;
        best = Math.max(best, end - x + 1);
    }
    return best;
}

console.log(longestConsecutive([100, 4, 200, 1, 3, 2]));  // 4
console.log(longestConsecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]));  // 9
console.log(longestConsecutive([1, 0, 1, 2]));  // 3

// Time Complexity: O(N) - every number is visited at most twice
// Space Complexity: O(N) - the set
```

```python
# Approach: Start only at the beginning of a run
def longest_consecutive(nums):
    everything = set(nums)
    best = 0
    for x in everything:
        if x - 1 in everything:
            continue
        end = x
        while end + 1 in everything:
            end += 1
        best = max(best, end - x + 1)
    return best

print(longest_consecutive([100, 4, 200, 1, 3, 2]))  # 4
print(longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]))  # 9
print(longest_consecutive([1, 0, 1, 2]))  # 3

# Time Complexity: O(N) - every number is visited at most twice
# Space Complexity: O(N) - the set
```

> **Interactive animation:** `code 128-q`

<a id="4-graph-q6"></a>

#### Q6. Alien Dictionary `Hard`

The words are sorted by the rules of an unknown alphabet that uses our small letters. Return all letters that occur, in an order that fits the list. Return `""` if the list contradicts itself. If several orders fit, any of them is correct.

[LeetCode 269: Alien Dictionary](https://leetcode.com/problems/alien-dictionary/) · LeetCode Premium. The list calls this question "Alien Dictionary (Leetcode Premium)".

> **Tip**
>
> This question is only open to LeetCode Premium members. The statement and the examples here are therefore our own, and the official constraints are not shown.

**Examples**

```text
Example 1
Input:  words = ["baa","abcd","abca","cab","cad"]
Output: "bdac"

Example 2
Input:  words = ["z","x"]
Output: "zx"

Example 3
Input:  words = ["z","x","z"]
Output: ""
```

**How to think about it**

1. Two neighbouring words give one fact: the **first** letters that differ show which letter comes first.
2. Facts of the form "a before b" are edges, and the order is a topological sort.

<a id="4-graph-q6-compare-neighbours-then-sort-topologically"></a>

##### 1. Compare neighbours, then sort topologically **T(L), S(K)**

Two neighbouring words tell you one thing: at the **first** place where they differ, the letter of the first word comes before the other one. That is an edge. Then sort the letters topologically. If a longer word stands before its own prefix, the input is impossible.

```javascript
// Approach: Compare neighbours, then sort topologically
function alienOrder(words) {
    const graph = new Map(), degree = new Map();
    for (const w of words) for (const ch of w) { graph.set(ch, new Set()); degree.set(ch, 0); }
    for (let i = 1; i < words.length; i++) {
        const a = words[i - 1], b = words[i];
        let k = 0;
        while (k < a.length && k < b.length && a[k] === b[k]) k++;
        if (k === b.length && a.length > b.length) return "";
        if (k < a.length && k < b.length && !graph.get(a[k]).has(b[k])) {
            graph.get(a[k]).add(b[k]);
            degree.set(b[k], degree.get(b[k]) + 1);
        }
    }
    const order = [...degree.keys()].filter((ch) => degree.get(ch) === 0);
    for (const ch of order) {
        for (const v of graph.get(ch)) {
            degree.set(v, degree.get(v) - 1);
            if (degree.get(v) === 0) order.push(v);
        }
    }
    return order.length === degree.size ? order.join("") : "";
}

console.log(alienOrder(["baa", "abcd", "abca", "cab", "cad"]));  // bdac
console.log(alienOrder(["z", "x"]));  // zx
console.log(alienOrder(["z", "x", "z"]));  // (an empty string)

// Time Complexity: O(L) - l is the total length of all words
// Space Complexity: O(K) - k letters, at most 26
```

```python
# Approach: Compare neighbours, then sort topologically
def alien_order(words):
    graph, degree = {}, {}
    for w in words:
        for ch in w:
            graph[ch] = []
            degree[ch] = 0
    for i in range(1, len(words)):
        a, b = words[i - 1], words[i]
        k = 0
        while k < len(a) and k < len(b) and a[k] == b[k]:
            k += 1
        if k == len(b) and len(a) > len(b):
            return ""
        if k < len(a) and k < len(b) and b[k] not in graph[a[k]]:
            graph[a[k]].append(b[k])
            degree[b[k]] += 1
    order = [ch for ch in degree if degree[ch] == 0]
    for ch in order:
        for v in graph[ch]:
            degree[v] -= 1
            if degree[v] == 0:
                order.append(v)
    return "".join(order) if len(order) == len(degree) else ""

print(alien_order(["baa", "abcd", "abca", "cab", "cad"]))  # bdac
print(alien_order(["z", "x"]))  # zx
print(alien_order(["z", "x", "z"]))  # (an empty string)

# Time Complexity: O(L) - l is the total length of all words
# Space Complexity: O(K) - k letters, at most 26
```

> **Interactive animation:** `code 269-q`

<a id="4-graph-q7"></a>

#### Q7. Graph Valid Tree `Medium`

There are `n` nodes, numbered from `0`, and a list of undirected edges. Return `true` if they form a **tree**: all nodes are connected and there is no cycle.

[LeetCode 261: Graph Valid Tree](https://leetcode.com/problems/graph-valid-tree/) · LeetCode Premium. The list calls this question "Graph Valid Tree (Leetcode Premium)".

> **Tip**
>
> This question is only open to LeetCode Premium members. The statement and the examples here are therefore our own, and the official constraints are not shown.

**Examples**

```text
Example 1
Input:  n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]
Output: true

Example 2
Input:  n = 5, edges = [[0,1],[1,2],[2,3],[1,3],[1,4]]
Output: false

Example 3
Input:  n = 4, edges = [[0,1],[2,3]]
Output: false
```

**How to think about it**

1. A tree with `n` nodes has exactly `n - 1` edges. This first check costs one step.
2. With exactly `n - 1` edges, "no cycle" and "connected" mean the same thing. So only one of them must be checked.

> **Diagram:** `dm59-acyclic-tree`

<a id="4-graph-q7-count-the-edges-then-walk"></a>

##### 1. Count the edges, then walk **T(N), S(N)**

If the number of edges is right, start at node `0` and visit everything you can reach. It is a tree if you reached all `n` nodes.

```javascript
// Approach: Count the edges, then walk
function validTree(n, edges) {
    if (edges.length !== n - 1) return false;
    const graph = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) {
        graph[a].push(b);
        graph[b].push(a);
    }
    const seen = new Set([0]), stack = [0];
    while (stack.length) {
        const node = stack.pop();
        for (const next of graph[node]) {
            if (!seen.has(next)) {
                seen.add(next);
                stack.push(next);
            }
        }
    }
    return seen.size === n;
}

console.log(validTree(5, [[0, 1], [0, 2], [0, 3], [1, 4]]));  // true
console.log(validTree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]));  // false
console.log(validTree(4, [[0, 1], [2, 3]]));  // false

// Time Complexity: O(N) - after the check there are only n - 1 edges
// Space Complexity: O(N) - graph, set and stack
```

```python
# Approach: Count the edges, then walk
def valid_tree(n, edges):
    if len(edges) != n - 1:
        return False
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    seen, stack = {0}, [0]
    while stack:
        node = stack.pop()
        for near in graph[node]:
            if near not in seen:
                seen.add(near)
                stack.append(near)
    return len(seen) == n

print(valid_tree(5, [[0, 1], [0, 2], [0, 3], [1, 4]]))  # True
print(valid_tree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]))  # False
print(valid_tree(4, [[0, 1], [2, 3]]))  # False

# Time Complexity: O(N) - after the check there are only n - 1 edges
# Space Complexity: O(N) - graph, set and stack
```

<a id="4-graph-q7-union-find"></a>

##### 2. Union-find **T(E * α(N)), S(N)**

Join the two ends of each edge. If both already have the same leader, this edge closes a cycle.

```javascript
// Approach: Union-find
function validTree(n, edges) {
    if (edges.length !== n - 1) return false;
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x) => {
        while (parent[x] !== x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };
    for (const [a, b] of edges) {
        const from = find(a), to = find(b);
        if (from === to) return false;
        parent[from] = to;
    }
    return true;
}

console.log(validTree(5, [[0, 1], [0, 2], [0, 3], [1, 4]]));  // true
console.log(validTree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]));  // false
console.log(validTree(4, [[0, 1], [2, 3]]));  // false

// Time Complexity: O(E * α(N)) - almost constant per edge
// Space Complexity: O(N) - one parent per node
```

```python
# Approach: Union-find
def valid_tree(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        start, end = find(a), find(b)
        if start == end:
            return False
        parent[start] = end
    return True

print(valid_tree(5, [[0, 1], [0, 2], [0, 3], [1, 4]]))  # True
print(valid_tree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]))  # False
print(valid_tree(4, [[0, 1], [2, 3]]))  # False

# Time Complexity: O(E * α(N)) - almost constant per edge
# Space Complexity: O(N) - one parent per node
```

> **Interactive animation:** `code 261-q`

<a id="4-graph-q8"></a>

#### Q8. Number of Connected Components in an Undirected Graph `Medium`

There are `n` nodes, numbered from `0`, and a list of undirected edges. Return the number of separate groups. A node without edges is a group of its own.

[LeetCode 323: Number of Connected Components in an Undirected Graph](https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/) · LeetCode Premium. The list calls this question "Number of Connected Components in an Undirected Graph (Leetcode Premium)".

> **Tip**
>
> This question is only open to LeetCode Premium members. The statement and the examples here are therefore our own, and the official constraints are not shown.

**Examples**

```text
Example 1
Input:  n = 5, edges = [[0,1],[1,2],[3,4]]
Output: 2

Example 2
Input:  n = 5, edges = [[0,1],[1,2],[2,3],[3,4]]
Output: 1
```

**How to think about it**

1. Start with `n` groups. Each edge that joins two **different** groups makes one group less.
2. Or count how many searches you need until every node is visited.

> **Diagram:** `th-dsu`

<a id="4-graph-q8-one-search-per-group"></a>

##### 1. One search per group **T(V + E), S(V + E)**

Go over all nodes. A node that is not visited yet belongs to a new group: count it, and mark the whole group.

```javascript
// Approach: One search per group
function countComponents(n, edges) {
    const graph = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) {
        graph[a].push(b);
        graph[b].push(a);
    }
    const seen = new Set();
    const visit = (node) => {
        seen.add(node);
        for (const next of graph[node]) if (!seen.has(next)) visit(next);
    };
    let groups = 0;
    for (let node = 0; node < n; node++) {
        if (seen.has(node)) continue;
        groups++;
        visit(node);
    }
    return groups;
}

console.log(countComponents(5, [[0, 1], [1, 2], [3, 4]]));  // 2
console.log(countComponents(5, [[0, 1], [1, 2], [2, 3], [3, 4]]));  // 1

// Time Complexity: O(V + E) - each node and edge once
// Space Complexity: O(V + E) - graph and set
```

```python
# Approach: One search per group
def count_components(n, edges):
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    seen = set()
    def visit(node):
        seen.add(node)
        for near in graph[node]:
            if near not in seen:
                visit(near)
    groups = 0
    for node in range(n):
        if node in seen:
            continue
        groups += 1
        visit(node)
    return groups

print(count_components(5, [[0, 1], [1, 2], [3, 4]]))  # 2
print(count_components(5, [[0, 1], [1, 2], [2, 3], [3, 4]]))  # 1

# Time Complexity: O(V + E) - each node and edge once
# Space Complexity: O(V + E) - graph and set
```

<a id="4-graph-q8-union-find"></a>

##### 2. Union-find **T(E * α(N)), S(N)**

Every node starts as its own leader. An edge between two leaders joins the groups and reduces the counter.

```javascript
// Approach: Union-find
function countComponents(n, edges) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x) => {
        while (parent[x] !== x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };
    let groups = n;
    for (const [a, b] of edges) {
        const from = find(a), to = find(b);
        if (from !== to) {
            parent[from] = to;
            groups--;
        }
    }
    return groups;
}

console.log(countComponents(5, [[0, 1], [1, 2], [3, 4]]));  // 2
console.log(countComponents(5, [[0, 1], [1, 2], [2, 3], [3, 4]]));  // 1

// Time Complexity: O(E * α(N)) - almost constant per edge
// Space Complexity: O(N) - one parent per node
```

```python
# Approach: Union-find
def count_components(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    groups = n
    for a, b in edges:
        start, end = find(a), find(b)
        if start != end:
            parent[start] = end
            groups -= 1
    return groups

print(count_components(5, [[0, 1], [1, 2], [3, 4]]))  # 2
print(count_components(5, [[0, 1], [1, 2], [2, 3], [3, 4]]))  # 1

# Time Complexity: O(E * α(N)) - almost constant per edge
# Space Complexity: O(N) - one parent per node
```

> **Interactive animation:** `code 323-q`

---

<a id="5-interval"></a>

## 5. Interval

### Theory

An interval is a start and an end. Almost every interval question becomes easy as soon as the intervals are **sorted**.

1. Two intervals overlap if each one starts before the other one ends: `a.start < b.end` and `b.start < a.end`.
2. After sorting by start, you only compare an interval with the one before it.
3. After sorting by end, the first interval leaves the most room for the rest.

> **Diagram:** `th-merge-intervals`

<a id="5-interval-how-to-choose"></a>

#### How to choose

1. "Merge" or "insert": sort by **start** and compare with the last interval of the answer.
2. "Keep as many as possible" or "remove as few as possible": sort by **end** and take greedily.
3. "How many at the same time": treat starts and ends as separate events on a time line.

```javascript
const overlap = (a, b) => a[0] < b[1] && b[0] < a[1];

console.log(overlap([1, 3], [2, 6]), overlap([1, 3], [3, 6]));  // true false
```

```python
def overlap(a, b):
    return a[0] < b[1] and b[0] < a[1]

print(overlap([1, 3], [2, 6]), overlap([1, 3], [3, 6]))  # True False
```

> **Analogy** 📅
>
> **Picture it — a calendar**
>
> Draw each meeting as a bar in your calendar. Merging means painting over the bars with one colour. The number of rooms is the largest number of bars that lie above each other.

> **Warning**
>
> Always ask whether `[1,3]` and `[3,5]` overlap. In Merge Intervals they do, in Non-overlapping Intervals they do not. One character in the code (`<` or `<=`) decides.

### Questions

<a id="5-interval-q1"></a>

#### Q1. Insert Interval `Medium`

The intervals are sorted by start and do not overlap. Insert `newInterval` and merge where necessary, so that the list stays sorted and without overlaps.

[LeetCode 57: Insert Interval](https://leetcode.com/problems/insert-interval/)

**Examples**

```text
Example 1
Input:  intervals = [[1,3],[6,9]], newInterval = [2,5]
Output: [[1,5],[6,9]]

Example 2
Input:  intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]
Output: [[1,2],[3,10],[12,16]]
```

**Constraints**

- `0 <= intervals.length <= 10^4`
- `intervals[i].length == 2`
- `0 <= starti <= endi <= 10^5`
- `intervals` is sorted by `starti` in ascending order.
- `newInterval.length == 2`
- `0 <= start <= end <= 10^5`

**How to think about it**

1. Each old interval lies completely before the new one, completely behind it, or overlaps it.
2. The list is already sorted, so one pass is enough.

<a id="5-interval-q1-before-overlapping-after"></a>

##### 1. Before, overlapping, after **T(N), S(1)**

Three phases. Copy all intervals that end before the new one starts. Merge all that overlap by growing the new interval. Then add it and copy the rest.

```javascript
// Approach: Before, overlapping, after
function insert(intervals, added) {
    const out = [];
    let i = 0, [start, end] = added;
    while (i < intervals.length && intervals[i][1] < start) out.push(intervals[i++]);
    while (i < intervals.length && intervals[i][0] <= end) {
        start = Math.min(start, intervals[i][0]);
        end = Math.max(end, intervals[i][1]);
        i++;
    }
    out.push([start, end]);
    while (i < intervals.length) out.push(intervals[i++]);
    return out;
}

console.log(JSON.stringify(insert([[1, 3], [6, 9]], [2, 5])));  // [[1,5],[6,9]]
console.log(JSON.stringify(insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8])));  // [[1,2],[3,10],[12,16]]

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - only the answer is stored
```

```python
# Approach: Before, overlapping, after
def insert(intervals, added):
    out = []
    i, (start, end) = 0, added
    while i < len(intervals) and intervals[i][1] < start:
        out.append(intervals[i])
        i += 1
    while i < len(intervals) and intervals[i][0] <= end:
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    out.append([start, end])
    while i < len(intervals):
        out.append(intervals[i])
        i += 1
    return out

print(insert([[1, 3], [6, 9]], [2, 5]))  # [[1, 5], [6, 9]]
print(insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]))  # [[1, 2], [3, 10], [12, 16]]

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - only the answer is stored
```

> **Interactive animation:** `code 57-q`

<a id="5-interval-q2"></a>

#### Q2. Merge Intervals `Medium`

Merge all intervals that overlap. Return intervals that cover the same ranges without any overlap. Intervals that only touch, such as `[1,4]` and `[4,5]`, are merged too.

[LeetCode 56: Merge Intervals](https://leetcode.com/problems/merge-intervals/)

**Examples**

```text
Example 1
Input:  intervals = [[1,3],[2,6],[8,10],[15,18]]
Output: [[1,6],[8,10],[15,18]]

Example 2
Input:  intervals = [[1,4],[4,5]]
Output: [[1,5]]

Example 3
Input:  intervals = [[4,7],[1,4]]
Output: [[1,7]]
```

**Constraints**

- `1 <= intervals.length <= 10^4`
- `intervals[i].length == 2`
- `0 <= starti <= endi <= 10^4`

**How to think about it**

1. Without an order you would compare every pair. Sort by start first.
2. Then an interval can only overlap with the **last** one of the answer.

<a id="5-interval-q2-sort-by-start-compare-with-the-last"></a>

##### 1. Sort by start, compare with the last **T(N log N), S(N)**

After sorting by start, an interval can only overlap with the **last** one of the answer. If it starts before that one ends, make the end larger if needed. Otherwise it begins a new group.

```javascript
// Approach: Sort by start, compare with the last
function merge(intervals) {
    intervals.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const [s, e] of intervals) {
        const last = out[out.length - 1];
        if (last && s <= last[1]) last[1] = Math.max(last[1], e);
        else out.push([s, e]);
    }
    return out;
}

console.log(JSON.stringify(merge([[1, 3], [2, 6], [8, 10], [15, 18]])));  // [[1,6],[8,10],[15,18]]
console.log(JSON.stringify(merge([[1, 4], [4, 5]])));  // [[1,5]]
console.log(JSON.stringify(merge([[4, 7], [1, 4]])));  // [[1,7]]

// Time Complexity: O(N log N) - sorting dominates
// Space Complexity: O(N) - the answer
```

```python
# Approach: Sort by start, compare with the last
def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    out = []
    for s, e in intervals:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]))  # [[1, 6], [8, 10], [15, 18]]
print(merge([[1, 4], [4, 5]]))  # [[1, 5]]
print(merge([[4, 7], [1, 4]]))  # [[1, 7]]

# Time Complexity: O(N log N) - sorting dominates
# Space Complexity: O(N) - the answer
```

> **Interactive animation:** `code 56-q`

<a id="5-interval-q3"></a>

#### Q3. Non-overlapping Intervals `Medium`

Return the smallest number of intervals to **remove** so that the rest do not overlap. Intervals that only touch at one point do not overlap.

[LeetCode 435: Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/)

**Examples**

```text
Example 1
Input:  intervals = [[1,2],[2,3],[3,4],[1,3]]
Output: 1

Example 2
Input:  intervals = [[1,2],[1,2],[1,2]]
Output: 2

Example 3
Input:  intervals = [[1,2],[2,3]]
Output: 0
```

**Constraints**

- `1 <= intervals.length <= 10^5`
- `intervals[i].length == 2`
- `-5 * 10^4 <= starti < endi <= 5 * 10^4`

**How to think about it**

1. Removing as few as possible is the same as keeping as many as possible.
2. The interval that ends first leaves the most room for the others.

> **Diagram:** `dm43-activity-selection`

<a id="5-interval-q3-keep-as-many-as-possible"></a>

##### 1. Keep as many as possible **T(N log N), S(1)**

Removing as few as possible means keeping as many as possible. So sort by end, and keep every interval that starts at or after the last end.

```javascript
// Approach: Keep as many as possible
function eraseOverlapIntervals(intervals) {
    intervals.sort((a, b) => a[1] - b[1]);
    let kept = 0, lastEnd = -Infinity;
    for (const [s, e] of intervals) {
        if (s >= lastEnd) {
            kept++;
            lastEnd = e;
        }
    }
    return intervals.length - kept;
}

console.log(eraseOverlapIntervals([[1, 2], [2, 3], [3, 4], [1, 3]]));  // 1
console.log(eraseOverlapIntervals([[1, 2], [1, 2], [1, 2]]));  // 2
console.log(eraseOverlapIntervals([[1, 2], [2, 3]]));  // 0

// Time Complexity: O(N log N) - sorting dominates
// Space Complexity: O(1) - sorting in place
```

```python
# Approach: Keep as many as possible
def erase_overlap_intervals(intervals):
    intervals.sort(key=lambda x: x[1])
    kept, last_end = 0, float("-inf")
    for s, e in intervals:
        if s >= last_end:
            kept += 1
            last_end = e
    return len(intervals) - kept

print(erase_overlap_intervals([[1, 2], [2, 3], [3, 4], [1, 3]]))  # 1
print(erase_overlap_intervals([[1, 2], [1, 2], [1, 2]]))  # 2
print(erase_overlap_intervals([[1, 2], [2, 3]]))  # 0

# Time Complexity: O(N log N) - sorting dominates
# Space Complexity: O(1) - sorting in place
```

> **Interactive animation:** `code 435-q`

<a id="5-interval-q4"></a>

#### Q4. Meeting Rooms `Easy`

Each meeting is an interval `[start, end]`. Return `true` if one person can attend all of them. A meeting may start exactly when another one ends.

[LeetCode 252: Meeting Rooms](https://leetcode.com/problems/meeting-rooms/) · LeetCode Premium. The list calls this question "Meeting Rooms (Leetcode Premium)".

> **Tip**
>
> This question is only open to LeetCode Premium members. The statement and the examples here are therefore our own, and the official constraints are not shown.

**Examples**

```text
Example 1
Input:  intervals = [[0,30],[5,10],[15,20]]
Output: false

Example 2
Input:  intervals = [[7,10],[2,4]]
Output: true
```

**How to think about it**

1. Only one thing can go wrong: two meetings overlap.
2. After sorting by start, it is enough to compare neighbours.

<a id="5-interval-q4-sort-and-compare-neighbours"></a>

##### 1. Sort and compare neighbours **T(N log N), S(1)**

If a meeting starts before the one in front of it has ended, the two overlap.

```javascript
// Approach: Sort and compare neighbours
function canAttendMeetings(intervals) {
    intervals.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < intervals.length; i++) {
        if (intervals[i][0] < intervals[i - 1][1]) return false;
    }
    return true;
}

console.log(canAttendMeetings([[0, 30], [5, 10], [15, 20]]));  // false
console.log(canAttendMeetings([[7, 10], [2, 4]]));  // true

// Time Complexity: O(N log N) - the sorting
// Space Complexity: O(1) - sorts in place
```

```python
# Approach: Sort and compare neighbours
def can_attend_meetings(intervals):
    intervals.sort()
    for i in range(1, len(intervals)):
        if intervals[i][0] < intervals[i - 1][1]:
            return False
    return True

print(can_attend_meetings([[0, 30], [5, 10], [15, 20]]))  # False
print(can_attend_meetings([[7, 10], [2, 4]]))  # True

# Time Complexity: O(N log N) - the sorting
# Space Complexity: O(1) - sorts in place
```

> **Interactive animation:** `code 252-q`

<a id="5-interval-q5"></a>

#### Q5. Meeting Rooms II `Medium`

Each meeting is an interval `[start, end]`. Return the smallest number of rooms, so that all meetings can take place. A room is free again exactly when its meeting ends.

[LeetCode 253: Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/) · LeetCode Premium. The list calls this question "Meeting Rooms II (Leetcode Premium)".

> **Tip**
>
> This question is only open to LeetCode Premium members. The statement and the examples here are therefore our own, and the official constraints are not shown.

**Examples**

```text
Example 1
Input:  intervals = [[0,30],[5,10],[15,20]]
Output: 2

Example 2
Input:  intervals = [[7,10],[2,4]]
Output: 1
```

**How to think about it**

1. The answer is the largest number of meetings that run at the same time.
2. It does not matter **which** meeting ends, only that a room becomes free.

> **Diagram:** `th-sweep-line`

<a id="5-interval-q5-heap-of-end-times"></a>

##### 1. Heap of end times **T(N log N), S(N)**

Sort by start. The heap holds the end times of the used rooms, the earliest on top. If that room is free in time, take it. Otherwise open a new room.

```javascript
// Approach: Heap of end times
class Heap {
    constructor(less) { this.less = less; this.a = []; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a;
        let i = a.push(x) - 1;
        for (let p = (i - 1) >> 1; i > 0 && this.less(a[i], a[p]); i = p, p = (i - 1) >> 1) [a[i], a[p]] = [a[p], a[i]];
    }
    pop() {
        const a = this.a, top = a[0], last = a.pop();
        if (a.length) {
            a[0] = last;
            for (let i = 0; ; ) {
                let c = 2 * i + 1;
                if (c + 1 < a.length && this.less(a[c + 1], a[c])) c++;
                if (c >= a.length || !this.less(a[c], a[i])) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}

function minMeetingRooms(intervals) {
    intervals.sort((a, b) => a[0] - b[0]);
    const ends = new Heap((a, b) => a < b);
    for (const [start, end] of intervals) {
        if (ends.size && ends.peek() <= start) ends.pop();
        ends.push(end);
    }
    return ends.size;
}

console.log(minMeetingRooms([[0, 30], [5, 10], [15, 20]]));  // 2
console.log(minMeetingRooms([[7, 10], [2, 4]]));  // 1

// Time Complexity: O(N log N) - sorting and one heap step per meeting
// Space Complexity: O(N) - the heap
```

```python
# Approach: Heap of end times
import heapq

def min_meeting_rooms(intervals):
    intervals.sort()
    ends = []
    for start, end in intervals:
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)

print(min_meeting_rooms([[0, 30], [5, 10], [15, 20]]))  # 2
print(min_meeting_rooms([[7, 10], [2, 4]]))  # 1

# Time Complexity: O(N log N) - sorting and one heap step per meeting
# Space Complexity: O(N) - the heap
```

<a id="5-interval-q5-two-sorted-lists"></a>

##### 2. Two sorted lists **T(N log N), S(N)**

Sort all starts and all ends separately. Go over the starts. If the earliest end is not later than this start, a room is free again: move on to the next end. Otherwise you need one more room.

```javascript
// Approach: Two sorted lists
function minMeetingRooms(intervals) {
    const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
    const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
    let rooms = 0, e = 0;
    for (const start of starts) {
        if (start < ends[e]) rooms++;
        else e++;
    }
    return rooms;
}

console.log(minMeetingRooms([[0, 30], [5, 10], [15, 20]]));  // 2
console.log(minMeetingRooms([[7, 10], [2, 4]]));  // 1

// Time Complexity: O(N log N) - two sorts
// Space Complexity: O(N) - the two lists
```

```python
# Approach: Two sorted lists
def min_meeting_rooms(intervals):
    starts = sorted(x[0] for x in intervals)
    ends = sorted(x[1] for x in intervals)
    rooms = e = 0
    for start in starts:
        if start < ends[e]:
            rooms += 1
        else:
            e += 1
    return rooms

print(min_meeting_rooms([[0, 30], [5, 10], [15, 20]]))  # 2
print(min_meeting_rooms([[7, 10], [2, 4]]))  # 1

# Time Complexity: O(N log N) - two sorts
# Space Complexity: O(N) - the two lists
```

> **Interactive animation:** `code 253-q`

---

<a id="6-linked-list"></a>

## 6. Linked List

### Theory

A linked list is a chain of nodes. Each node knows only the next one. You cannot jump to a position, but you can change the order by turning a few links.

1. **Save the next node** before you change a link. Otherwise the rest of the list is lost.
2. **Dummy node**: a node in front of the head. Then the head is a node like all others.
3. **Fast and slow pointers**: they find the middle and detect a loop.
4. **Pointers with a gap**: they find the n-th node from the end in one pass.

> **Diagram:** `th-reverse-list`

<a id="6-linked-list-how-to-choose"></a>

#### How to choose

1. "From the end": two pointers with a gap.
2. "Middle" or "cycle": two pointers with different speeds.
3. "The head may change": dummy node.
4. "Read it backwards without extra memory": reverse the second half.

<a id="6-linked-list-middle-of-a-list"></a>

#### Middle of a list

> **Diagram:** `dm89-fast-slow-middle`

```javascript
const build = (values) => values.reduceRight((next, val) => ({ val, next }), null);

function middle(head) {
    let slow = head, fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow.val;
}

console.log(middle(build([1, 2, 3, 4, 5])), middle(build([1, 2, 3, 4])));  // 3 3
```

```python
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def build(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow.val

print(middle(build([1, 2, 3, 4, 5])), middle(build([1, 2, 3, 4])))  # 3 3
```

> **Analogy** 🔗
>
> **Picture it — a treasure hunt**
>
> Every note tells you only where the next note is. If you throw a note away before you have read it, nobody finds the rest of the way.

> **Tip**
>
> Draw three boxes and the arrows between them. Do every line of your code on the drawing. This finds more mistakes than reading the code again.

### Questions

<a id="6-linked-list-q1"></a>

#### Q1. Reverse Linked List `Easy`

Reverse a singly linked list and return its new head.

[LeetCode 206: Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/). The list calls this question "Reverse a Linked List".

**Examples**

```text
Example 1
Input:  head = [1,2,3,4,5]
Output: [5,4,3,2,1]

Example 2
Input:  head = [1,2]
Output: [2,1]

Example 3
Input:  head = []
Output: []
```

**Constraints**

- The number of nodes in the list is the range `[0, 5000]`.
- `-5000 <= Node.val <= 5000`

**How to think about it**

1. You only turn arrows around. No node has to be moved.
2. Before you turn an arrow, save the next node. Otherwise the rest of the list is lost.

<a id="6-linked-list-q1-turn-the-links-one-by-one"></a>

##### 1. Turn the links one by one **T(N), S(1)**

The nodes before `cur` are already reversed, and `prev` is their head. Save the next node, turn the link of `cur` around, and move both references one step.

```javascript
// Approach: Turn the links one by one
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function reverseList(head) {
    let prev = null, cur = head;
    while (cur) {
        const next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}

console.log(JSON.stringify(toArray(reverseList(toList([1, 2, 3, 4, 5])))));  // [5,4,3,2,1]
console.log(JSON.stringify(toArray(reverseList(toList([1, 2])))));  // [2,1]
console.log(JSON.stringify(toArray(reverseList(toList([])))));  // []

// Time Complexity: O(N) - one walk
// Space Complexity: O(1) - three references
```

```python
# Approach: Turn the links one by one
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def reverse_list(head):
    prev, cur = None, head
    while cur:
        following = cur.next
        cur.next = prev
        prev = cur
        cur = following
    return prev

print(to_array(reverse_list(to_list([1, 2, 3, 4, 5]))))  # [5, 4, 3, 2, 1]
print(to_array(reverse_list(to_list([1, 2]))))  # [2, 1]
print(to_array(reverse_list(to_list([]))))  # []

# Time Complexity: O(N) - one walk
# Space Complexity: O(1) - three references
```

<a id="6-linked-list-q1-recursive"></a>

##### 2. Recursive **T(N), S(N)**

Let recursion reverse everything behind the head. Then `head.next` is the **last** node of the reversed part, so it must point back to the head. Cut the old link of the head.

```javascript
// Approach: Recursive
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function reverseList(head) {
    if (!head || !head.next) return head;
    const newHead = reverseList(head.next);
    head.next.next = head;
    head.next = null;
    return newHead;
}

console.log(JSON.stringify(toArray(reverseList(toList([1, 2, 3, 4, 5])))));  // [5,4,3,2,1]
console.log(JSON.stringify(toArray(reverseList(toList([1, 2])))));  // [2,1]
console.log(JSON.stringify(toArray(reverseList(toList([])))));  // []

// Time Complexity: O(N) - one call per node
// Space Complexity: O(N) - the call depth
```

```python
# Approach: Recursive
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def reverse_list(head):
    if not head or not head.next:
        return head
    new_head = reverse_list(head.next)
    head.next.next = head
    head.next = None
    return new_head

print(to_array(reverse_list(to_list([1, 2, 3, 4, 5]))))  # [5, 4, 3, 2, 1]
print(to_array(reverse_list(to_list([1, 2]))))  # [2, 1]
print(to_array(reverse_list(to_list([]))))  # []

# Time Complexity: O(N) - one call per node
# Space Complexity: O(N) - the call depth
```

> **Interactive animation:** `code 206-q`

<a id="6-linked-list-q2"></a>

#### Q2. Linked List Cycle `Easy`

Return `true` if the list contains a **loop**, so that you could follow `next` forever. In the samples, `pos` is the index of the node that the last node points to, and `-1` means no loop. Your function does not get `pos`.

[LeetCode 141: Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/). The list calls this question "Detect Cycle in a Linked List".

**Examples**

```text
Example 1
Input:  head = [3,2,0,-4], pos = 1
Output: true

Example 2
Input:  head = [1,2], pos = 0
Output: true

Example 3
Input:  head = [1], pos = -1
Output: false
```

**Constraints**

- The number of the nodes in the list is in the range `[0, 10^4]`.
- `-10^5 <= Node.val <= 10^5`
- `pos` is `-1` or a valid index in the linked-list.

**How to think about it**

1. Without a loop, you arrive at `null` at some point.
2. In a loop, a fast runner catches a slow one from behind.

> **Diagram:** `th-cycle-start`

<a id="6-linked-list-q2-remember-the-visited-nodes"></a>

##### 1. Remember the visited nodes **T(N), S(N)**

If you arrive at a node that you already know, there is a loop. Store the **nodes**, not the values, because values can repeat.

```javascript
// Approach: Remember the visited nodes
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toLoop = (values, pos) => {
    const nodes = values.map((v) => new ListNode(v));
    nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? nodes[pos] ?? null; });
    return nodes[0] ?? null;
};

function hasCycle(head) {
    const seen = new Set();
    for (let node = head; node; node = node.next) {
        if (seen.has(node)) return true;
        seen.add(node);
    }
    return false;
}

console.log(hasCycle(toLoop([3, 2, 0, -4], 1)));  // true
console.log(hasCycle(toLoop([1, 2], 0)));  // true
console.log(hasCycle(toLoop([1], -1)));  // false

// Time Complexity: O(N) - each node once
// Space Complexity: O(N) - the set
```

```python
# Approach: Remember the visited nodes
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_loop(values, pos):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if nodes and pos >= 0:
        nodes[-1].next = nodes[pos]
    return nodes[0] if nodes else None

def has_cycle(head):
    seen = set()
    node = head
    while node:
        if node in seen:
            return True
        seen.add(node)
        node = node.next
    return False

print(has_cycle(to_loop([3, 2, 0, -4], 1)))  # True
print(has_cycle(to_loop([1, 2], 0)))  # True
print(has_cycle(to_loop([1], -1)))  # False

# Time Complexity: O(N) - each node once
# Space Complexity: O(N) - the set
```

<a id="6-linked-list-q2-fast-and-slow-pointers"></a>

##### 2. Fast and slow pointers **T(N), S(1)**

Inside a loop the distance between the two shrinks by one node per step. So they cannot jump over each other, and they meet. Without a loop, `fast` reaches the end.

```javascript
// Approach: Fast and slow pointers
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toLoop = (values, pos) => {
    const nodes = values.map((v) => new ListNode(v));
    nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? nodes[pos] ?? null; });
    return nodes[0] ?? null;
};

function hasCycle(head) {
    let slow = head, fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) return true;
    }
    return false;
}

console.log(hasCycle(toLoop([3, 2, 0, -4], 1)));  // true
console.log(hasCycle(toLoop([1, 2], 0)));  // true
console.log(hasCycle(toLoop([1], -1)));  // false

// Time Complexity: O(N) - the fast one needs at most one more round
// Space Complexity: O(1) - two pointers
```

```python
# Approach: Fast and slow pointers
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_loop(values, pos):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if nodes and pos >= 0:
        nodes[-1].next = nodes[pos]
    return nodes[0] if nodes else None

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

print(has_cycle(to_loop([3, 2, 0, -4], 1)))  # True
print(has_cycle(to_loop([1, 2], 0)))  # True
print(has_cycle(to_loop([1], -1)))  # False

# Time Complexity: O(N) - the fast one needs at most one more round
# Space Complexity: O(1) - two pointers
```

> **Interactive animation:** `code 141-q`

<a id="6-linked-list-q3"></a>

#### Q3. Merge Two Sorted Lists `Easy`

Merge two sorted linked lists into one sorted list by relinking the existing nodes. Return its head.

[LeetCode 21: Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/)

**Examples**

```text
Example 1
Input:  list1 = [1,2,4], list2 = [1,3,4]
Output: [1,1,2,3,4,4]

Example 2
Input:  list1 = [], list2 = []
Output: []

Example 3
Input:  list1 = [], list2 = [0]
Output: [0]
```

**Constraints**

- The number of nodes in both lists is in the range `[0, 50]`.
- `-100 <= Node.val <= 100`
- Both `list1` and `list2` are sorted in non-decreasing order.

**How to think about it**

1. The next node of the answer is always one of the two front nodes.
2. A dummy node in front of the answer saves the special case for the first node.

> **Diagram:** `th-merge-lists`

<a id="6-linked-list-q3-dummy-node-and-tail"></a>

##### 1. Dummy node and tail **T(N + M), S(1)**

Always add the smaller front node behind the tail. When one list is empty, connect the whole rest of the other one with a single link.

```javascript
// Approach: Dummy node and tail
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function mergeTwoLists(a, b) {
    const dummy = new ListNode(0);
    let tail = dummy;
    while (a && b) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = a ?? b;
    return dummy.next;
}

console.log(JSON.stringify(toArray(mergeTwoLists(toList([1, 2, 4]), toList([1, 3, 4])))));  // [1,1,2,3,4,4]
console.log(JSON.stringify(toArray(mergeTwoLists(toList([]), toList([])))));  // []
console.log(JSON.stringify(toArray(mergeTwoLists(toList([]), toList([0])))));  // [0]

// Time Complexity: O(N + M) - every node is added once
// Space Complexity: O(1) - one dummy node
```

```python
# Approach: Dummy node and tail
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def merge_two_lists(a, b):
    dummy = ListNode(0)
    tail = dummy
    while a and b:
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next

print(to_array(merge_two_lists(to_list([1, 2, 4]), to_list([1, 3, 4]))))  # [1, 1, 2, 3, 4, 4]
print(to_array(merge_two_lists(to_list([]), to_list([]))))  # []
print(to_array(merge_two_lists(to_list([]), to_list([0]))))  # [0]

# Time Complexity: O(N + M) - every node is added once
# Space Complexity: O(1) - one dummy node
```

> **Interactive animation:** `code 21-q`

<a id="6-linked-list-q4"></a>

#### Q4. Merge k Sorted Lists `Hard`

You get an array of `k` sorted linked lists. Merge all of them into one sorted list.

[LeetCode 23: Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/)

**Examples**

```text
Example 1
Input:  lists = [[1,4,5],[1,3,4],[2,6]]
Output: [1,1,2,3,4,4,5,6]

Example 2
Input:  lists = []
Output: []

Example 3
Input:  lists = [[]]
Output: []
```

**Constraints**

- `k == lists.length`
- `0 <= k <= 10^4`
- `0 <= lists[i].length <= 500`
- `-10^4 <= lists[i][j] <= 10^4`
- `lists[i]` is sorted in ascending order.
- The sum of `lists[i].length` will not exceed `10^4`.

**How to think about it**

1. The next node of the answer is the smallest of the `k` front nodes.
2. Searching all `k` fronts for each node is slow. A heap finds the smallest quickly.
3. The second way is the idea of merge sort: merge the lists in pairs.

<a id="6-linked-list-q4-heap-with-the-front-of-each-list"></a>

##### 1. Heap with the front of each list **T(N log K), S(K)**

The next node of the answer is the smallest of the `k` front nodes. A heap finds it in `log k` steps. After taking a node, push the next one from the same list.

```javascript
// Approach: Heap with the front of each list
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };
class Heap {
    constructor(less) { this.less = less; this.a = []; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a;
        let i = a.push(x) - 1;
        for (let p = (i - 1) >> 1; i > 0 && this.less(a[i], a[p]); i = p, p = (i - 1) >> 1) [a[i], a[p]] = [a[p], a[i]];
    }
    pop() {
        const a = this.a, top = a[0], last = a.pop();
        if (a.length) {
            a[0] = last;
            for (let i = 0; ; ) {
                let c = 2 * i + 1;
                if (c + 1 < a.length && this.less(a[c + 1], a[c])) c++;
                if (c >= a.length || !this.less(a[c], a[i])) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}

function mergeKLists(lists) {
    const heap = new Heap((a, b) => a.val < b.val);
    for (const head of lists) if (head) heap.push(head);
    const dummy = new ListNode(0);
    let tail = dummy;
    while (heap.size) {
        const node = heap.pop();
        tail.next = node;
        tail = node;
        if (node.next) heap.push(node.next);
    }
    return dummy.next;
}

console.log(JSON.stringify(toArray(mergeKLists([[1, 4, 5], [1, 3, 4], [2, 6]].map(toList)))));  // [1,1,2,3,4,4,5,6]
console.log(JSON.stringify(toArray(mergeKLists([].map(toList)))));  // []
console.log(JSON.stringify(toArray(mergeKLists([[]].map(toList)))));  // []

// Time Complexity: O(N log K) - every node enters the heap once; n is the total number of nodes
// Space Complexity: O(K) - one node per list
```

```python
# Approach: Heap with the front of each list
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

import heapq

def merge_k_lists(lists):
    heap = []
    for i, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, i, head))
    dummy = ListNode(0)
    tail = dummy
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next

print(to_array(merge_k_lists([to_list(x) for x in [[1, 4, 5], [1, 3, 4], [2, 6]]])))  # [1, 1, 2, 3, 4, 4, 5, 6]
print(to_array(merge_k_lists([to_list(x) for x in []])))  # []
print(to_array(merge_k_lists([to_list(x) for x in [[]]])))  # []

# Time Complexity: O(N log K) - every node enters the heap once; n is the total number of nodes
# Space Complexity: O(K) - one node per list
```

<a id="6-linked-list-q4-merge-in-pairs"></a>

##### 2. Merge in pairs **T(N log K), S(1)**

Merge the first list with the second, the third with the fourth, and so on. Each round halves the number of lists, and each node is touched once per round.

```javascript
// Approach: Merge in pairs
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function mergeTwo(a, b) {
    const dummy = new ListNode(0);
    let tail = dummy;
    while (a && b) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = a ?? b;
    return dummy.next;
}

function mergeKLists(lists) {
    while (lists.length > 1) {
        const merged = [];
        for (let i = 0; i < lists.length; i += 2) {
            merged.push(mergeTwo(lists[i], lists[i + 1] ?? null));
        }
        lists = merged;
    }
    return lists[0] ?? null;
}

console.log(JSON.stringify(toArray(mergeKLists([[1, 4, 5], [1, 3, 4], [2, 6]].map(toList)))));  // [1,1,2,3,4,4,5,6]
console.log(JSON.stringify(toArray(mergeKLists([].map(toList)))));  // []
console.log(JSON.stringify(toArray(mergeKLists([[]].map(toList)))));  // []

// Time Complexity: O(N log K) - log K rounds over all nodes
// Space Complexity: O(1) - besides the array of lists
```

```python
# Approach: Merge in pairs
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def merge_two(a, b):
    dummy = tail = ListNode(0)
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next

def merge_k_lists(lists):
    while len(lists) > 1:
        merged = []
        for i in range(0, len(lists), 2):
            merged.append(merge_two(lists[i], lists[i + 1] if i + 1 < len(lists) else None))
        lists = merged
    return lists[0] if lists else None

print(to_array(merge_k_lists([to_list(x) for x in [[1, 4, 5], [1, 3, 4], [2, 6]]])))  # [1, 1, 2, 3, 4, 4, 5, 6]
print(to_array(merge_k_lists([to_list(x) for x in []])))  # []
print(to_array(merge_k_lists([to_list(x) for x in [[]]])))  # []

# Time Complexity: O(N log K) - log K rounds over all nodes
# Space Complexity: O(1) - besides the array of lists
```

> **Interactive animation:** `code 23-q`

<a id="6-linked-list-q5"></a>

#### Q5. Remove Nth Node From End of List `Medium`

Remove the `n`-th node counted **from the end** and return the head of the list.

[LeetCode 19: Remove Nth Node From End of List](https://leetcode.com/problems/remove-nth-node-from-end-of-list/)

**Examples**

```text
Example 1
Input:  head = [1,2,3,4,5], n = 2
Output: [1,2,3,5]

Example 2
Input:  head = [1], n = 1
Output: []

Example 3
Input:  head = [1,2], n = 1
Output: [1]
```

**Constraints**

- The number of nodes in the list is `sz`.
- `1 <= sz <= 30`
- `0 <= Node.val <= 100`
- `1 <= n <= sz`

**How to think about it**

1. You cannot walk backwards. Either count first, or let two pointers walk with a gap of `n`.
2. A dummy node before the head covers the case that the head itself is removed.

> **Diagram:** `th-gap-pointers`

<a id="6-linked-list-q5-count-first"></a>

##### 1. Count first **T(N), S(1)**

Count the nodes. The node to delete is number `length - n` from the start, so stop one before it.

```javascript
// Approach: Count first
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function removeNthFromEnd(head, n) {
    let length = 0;
    for (let node = head; node; node = node.next) length++;
    const dummy = new ListNode(0, head);
    let prev = dummy;
    for (let i = 0; i < length - n; i++) prev = prev.next;
    prev.next = prev.next.next;
    return dummy.next;
}

console.log(JSON.stringify(toArray(removeNthFromEnd(toList([1, 2, 3, 4, 5]), 2))));  // [1,2,3,5]
console.log(JSON.stringify(toArray(removeNthFromEnd(toList([1]), 1))));  // []
console.log(JSON.stringify(toArray(removeNthFromEnd(toList([1, 2]), 1))));  // [1]

// Time Complexity: O(N) - two walks
// Space Complexity: O(1) - one counter
```

```python
# Approach: Count first
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def remove_nth_from_end(head, n):
    length = 0
    node = head
    while node:
        length += 1
        node = node.next
    dummy = ListNode(0, head)
    prev = dummy
    for _ in range(length - n):
        prev = prev.next
    prev.next = prev.next.next
    return dummy.next

print(to_array(remove_nth_from_end(to_list([1, 2, 3, 4, 5]), 2)))  # [1, 2, 3, 5]
print(to_array(remove_nth_from_end(to_list([1]), 1)))  # []
print(to_array(remove_nth_from_end(to_list([1, 2]), 1)))  # [1]

# Time Complexity: O(N) - two walks
# Space Complexity: O(1) - one counter
```

<a id="6-linked-list-q5-two-pointers-with-a-gap"></a>

##### 2. Two pointers with a gap **T(N), S(1)**

Send `fast` `n` steps ahead, then move both. When `fast` stands on the last node, `slow` stands directly before the node to delete. Starting at the dummy covers the case that the head is deleted.

```javascript
// Approach: Two pointers with a gap
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function removeNthFromEnd(head, n) {
    const dummy = new ListNode(0, head);
    let fast = dummy, slow = dummy;
    for (let i = 0; i < n; i++) fast = fast.next;
    while (fast.next) {
        fast = fast.next;
        slow = slow.next;
    }
    slow.next = slow.next.next;
    return dummy.next;
}

console.log(JSON.stringify(toArray(removeNthFromEnd(toList([1, 2, 3, 4, 5]), 2))));  // [1,2,3,5]
console.log(JSON.stringify(toArray(removeNthFromEnd(toList([1]), 1))));  // []
console.log(JSON.stringify(toArray(removeNthFromEnd(toList([1, 2]), 1))));  // [1]

// Time Complexity: O(N) - one walk
// Space Complexity: O(1) - two references
```

```python
# Approach: Two pointers with a gap
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next

print(to_array(remove_nth_from_end(to_list([1, 2, 3, 4, 5]), 2)))  # [1, 2, 3, 5]
print(to_array(remove_nth_from_end(to_list([1]), 1)))  # []
print(to_array(remove_nth_from_end(to_list([1, 2]), 1)))  # [1]

# Time Complexity: O(N) - one walk
# Space Complexity: O(1) - two references
```

> **Interactive animation:** `code 19-q`

<a id="6-linked-list-q6"></a>

#### Q6. Reorder List `Medium`

Reorder the list `L0, L1, ..., Ln` to `L0, Ln, L1, Ln-1, L2, ...`: first, last, second, second last, and so on. Relink the nodes, do not change their values. LeetCode changes the list in place; here the head is also returned, so that it can be printed.

[LeetCode 143: Reorder List](https://leetcode.com/problems/reorder-list/)

**Examples**

```text
Example 1
Input:  head = [1,2,3,4]
Output: [1,4,2,3]

Example 2
Input:  head = [1,2,3,4,5]
Output: [1,5,2,4,3]
```

**Constraints**

- The number of nodes in the list is in the range `[1, 5 * 10^4]`.
- `1 <= Node.val <= 1000`

**How to think about it**

1. The second half is needed from back to front, but the list only goes forwards.
2. Three small tasks that you already know: find the middle, reverse the second half, merge the two halves.

<a id="6-linked-list-q6-store-the-nodes-in-an-array"></a>

##### 1. Store the nodes in an array **T(N), S(N)**

An array lets you take nodes from both ends with two indexes.

```javascript
// Approach: Store the nodes in an array
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function reorderList(head) {
    const nodes = [];
    for (let node = head; node; node = node.next) nodes.push(node);
    let left = 0, right = nodes.length - 1;
    while (left < right) {
        nodes[left].next = nodes[right];
        left++;
        nodes[right].next = nodes[left];
        right--;
    }
    nodes[left].next = null;
    return head;
}

console.log(JSON.stringify(toArray(reorderList(toList([1, 2, 3, 4])))));  // [1,4,2,3]
console.log(JSON.stringify(toArray(reorderList(toList([1, 2, 3, 4, 5])))));  // [1,5,2,4,3]

// Time Complexity: O(N) - two passes
// Space Complexity: O(N) - the array
```

```python
# Approach: Store the nodes in an array
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def reorder_list(head):
    nodes = []
    node = head
    while node:
        nodes.append(node)
        node = node.next
    left, right = 0, len(nodes) - 1
    while left < right:
        nodes[left].next = nodes[right]
        left += 1
        nodes[right].next = nodes[left]
        right -= 1
    nodes[left].next = None
    return head

print(to_array(reorder_list(to_list([1, 2, 3, 4]))))  # [1, 4, 2, 3]
print(to_array(reorder_list(to_list([1, 2, 3, 4, 5]))))  # [1, 5, 2, 4, 3]

# Time Complexity: O(N) - two passes
# Space Complexity: O(N) - the array
```

<a id="6-linked-list-q6-middle-reverse-merge"></a>

##### 2. Middle, reverse, merge **T(N), S(1)**

Fast and slow pointers find the middle. Cut the list there and reverse the second half. Then put one node of the second half behind each node of the first half.

```javascript
// Approach: Middle, reverse, merge
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function reorderList(head) {
    // 1. find the middle
    let slow = head, fast = head;
    while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    // 2. cut there and reverse the second half
    let cur = slow.next, back = null;
    slow.next = null;
    while (cur) {
        const next = cur.next;
        cur.next = back;
        back = cur;
        cur = next;
    }
    // 3. put the second half between the nodes of the first
    let front = head;
    while (back) {
        const afterFront = front.next, afterBack = back.next;
        front.next = back;
        back.next = afterFront;
        front = afterFront;
        back = afterBack;
    }
    return head;
}

console.log(JSON.stringify(toArray(reorderList(toList([1, 2, 3, 4])))));  // [1,4,2,3]
console.log(JSON.stringify(toArray(reorderList(toList([1, 2, 3, 4, 5])))));  // [1,5,2,4,3]

// Time Complexity: O(N) - three passes over parts of the list
// Space Complexity: O(1) - a few pointers
```

```python
# Approach: Middle, reverse, merge
class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def to_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_array(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def reorder_list(head):
    # 1. find the middle
    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next
    # 2. cut there and reverse the second half
    cur, back = slow.next, None
    slow.next = None
    while cur:
        after = cur.next
        cur.next = back
        back = cur
        cur = after
    # 3. put the second half between the nodes of the first
    front = head
    while back:
        after_front, after_back = front.next, back.next
        front.next = back
        back.next = after_front
        front, back = after_front, after_back
    return head

print(to_array(reorder_list(to_list([1, 2, 3, 4]))))  # [1, 4, 2, 3]
print(to_array(reorder_list(to_list([1, 2, 3, 4, 5]))))  # [1, 5, 2, 4, 3]

# Time Complexity: O(N) - three passes over parts of the list
# Space Complexity: O(1) - a few pointers
```

> **Interactive animation:** `code 143-q`

---

<a id="7-matrix"></a>

## 7. Matrix

### Theory

A matrix question is mostly about careful indexes. The first index is the row (down), the second one the column (to the right).

1. **Neighbours**: up, down, left, right. Check the borders before you read a cell.
2. **Borders that shrink**: keep four borders and walk along them (Spiral Matrix).
3. **Use the matrix itself as memory**: its first row and column can hold notes (Set Matrix Zeroes).
4. **Split a hard move**: a rotation is a mirror along the diagonal, followed by reversing the rows.

> **Diagram:** `th-matrix-index`

<a id="7-matrix-how-to-choose"></a>

#### How to choose

1. "In place": look for swaps, or for cells that can hold a mark.
2. "Path through the cells": DFS with a mark, and remove the mark on the way back.
3. "Order of reading": write down which index changes and which one stays the same on each side.

```javascript
const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const around = (rows, cols, r, c) =>
    steps.map(([dr, dc]) => [r + dr, c + dc]).filter(([y, x]) => y >= 0 && x >= 0 && y < rows && x < cols);

console.log(JSON.stringify(around(3, 3, 0, 1)));  // [[1,1],[0,2],[0,0]]
```

```python
def around(rows, cols, r, c):
    steps = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    cells = [(r + dr, c + dc) for dr, dc in steps]
    return [(y, x) for y, x in cells if 0 <= y < rows and 0 <= x < cols]

print(around(3, 3, 0, 1))  # [(1, 1), (0, 2), (0, 0)]
```

> **Analogy** 🧭
>
> **Picture it — seats in a cinema**
>
> The row comes first, then the seat. If you mix them up, you land in a different place, or outside the hall.

> **Warning**
>
> Test with a matrix that is **not** square, for example 2 by 4. Swapped indexes stay hidden in a 3 by 3 example.

### Questions

<a id="7-matrix-q1"></a>

#### Q1. Set Matrix Zeroes `Medium`

If a cell of the matrix is `0`, set its whole row and column to `0`. Only the zeros of the **original** matrix count. Change the matrix in place.

[LeetCode 73: Set Matrix Zeroes](https://leetcode.com/problems/set-matrix-zeroes/)

**Examples**

```text
Example 1
Input:  matrix = [[1,1,1],[1,0,1],[1,1,1]]
Output: [[1,0,1],[0,0,0],[1,0,1]]

Example 2
Input:  matrix = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]
Output: [[0,0,0,0],[0,4,5,0],[0,3,1,0]]
```

**Constraints**

- `m == matrix.length`
- `n == matrix[0].length`
- `1 <= m, n <= 200`
- `-2^31 <= matrix[i][j] <= 2^31 - 1`

**How to think about it**

1. If you write zeros immediately, they look like original zeros and spread over everything.
2. So first note which rows and columns are affected, then write.

<a id="7-matrix-q1-mark-rows-and-columns"></a>

##### 1. Mark rows and columns **T(N * M), S(N + M)**

Changing cells immediately creates new zeros that spread everywhere. So use two passes: first note the rows and columns that have a zero, then write.

```javascript
// Approach: Mark rows and columns
function setZeroes(matrix) {
    const rows = new Set(), cols = new Set();
    matrix.forEach((row, r) => row.forEach((x, c) => {
        if (x === 0) { rows.add(r); cols.add(c); }
    }));
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[0].length; c++) {
            if (rows.has(r) || cols.has(c)) matrix[r][c] = 0;
        }
    }
    return matrix;
}

console.log(JSON.stringify(setZeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]])));  // [[1,0,1],[0,0,0],[1,0,1]]
console.log(JSON.stringify(setZeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]])));  // [[0,0,0,0],[0,4,5,0],[0,3,1,0]]

// Time Complexity: O(N * M) - two passes
// Space Complexity: O(N + M) - one set for rows, one for columns
```

```python
# Approach: Mark rows and columns
def set_zeroes(matrix):
    rows, cols = set(), set()
    for r, row in enumerate(matrix):
        for c, x in enumerate(row):
            if x == 0:
                rows.add(r)
                cols.add(c)
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if r in rows or c in cols:
                matrix[r][c] = 0
    return matrix

print(set_zeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]))  # [[1, 0, 1], [0, 0, 0], [1, 0, 1]]
print(set_zeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]))  # [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]

# Time Complexity: O(N * M) - two passes
# Space Complexity: O(N + M) - one set for rows, one for columns
```

<a id="7-matrix-q1-use-the-first-row-and-column-as-notes"></a>

##### 2. Use the first row and column as notes **T(N * M), S(1)**

The first cell of each row and column can hold the mark. The cell `(0, 0)` belongs to both, so keep one extra flag for the first column. In the second pass go from the bottom right to the top left, so the notes are overwritten last.

```javascript
// Approach: Use the first row and column as notes
function setZeroes(matrix) {
    const n = matrix.length, m = matrix[0].length;
    let firstCol = 1;
    for (let r = 0; r < n; r++) {
        if (matrix[r][0] === 0) firstCol = 0;
        for (let c = 1; c < m; c++) {
            if (matrix[r][c] === 0) matrix[r][0] = matrix[0][c] = 0;
        }
    }
    for (let r = n - 1; r >= 0; r--) {
        for (let c = m - 1; c >= 1; c--) {
            if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
        }
        if (firstCol === 0) matrix[r][0] = 0;
    }
    return matrix;
}

console.log(JSON.stringify(setZeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]])));  // [[1,0,1],[0,0,0],[1,0,1]]
console.log(JSON.stringify(setZeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]])));  // [[0,0,0,0],[0,4,5,0],[0,3,1,0]]

// Time Complexity: O(N * M) - two passes
// Space Complexity: O(1) - the notes live inside the matrix
```

```python
# Approach: Use the first row and column as notes
def set_zeroes(matrix):
    n, m = len(matrix), len(matrix[0])
    first_col = 1
    for r in range(n):
        if matrix[r][0] == 0:
            first_col = 0
        for c in range(1, m):
            if matrix[r][c] == 0:
                matrix[r][0] = matrix[0][c] = 0
    for r in range(n - 1, -1, -1):
        for c in range(m - 1, 0, -1):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
        if first_col == 0:
            matrix[r][0] = 0
    return matrix

print(set_zeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]))  # [[1, 0, 1], [0, 0, 0], [1, 0, 1]]
print(set_zeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]))  # [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]

# Time Complexity: O(N * M) - two passes
# Space Complexity: O(1) - the notes live inside the matrix
```

> **Interactive animation:** `code 73-q`

<a id="7-matrix-q2"></a>

#### Q2. Spiral Matrix `Medium`

Return all items of the matrix in spiral order: along the top, down the right side, back along the bottom, up the left side, then further inwards.

[LeetCode 54: Spiral Matrix](https://leetcode.com/problems/spiral-matrix/)

**Examples**

```text
Example 1
Input:  matrix = [[1,2,3],[4,5,6],[7,8,9]]
Output: [1,2,3,6,9,8,7,4,5]

Example 2
Input:  matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]
Output: [1,2,3,4,8,12,11,10,9,5,6,7]
```

**Constraints**

- `m == matrix.length`
- `n == matrix[i].length`
- `1 <= m, n <= 10`
- `-100 <= matrix[i][j] <= 100`

**How to think about it**

1. Four borders describe the part that is not visited yet.
2. After each side, move its border inwards. The hard part is a last single row or column, which must not be read twice.

<a id="7-matrix-q2-four-shrinking-borders"></a>

##### 1. Four shrinking borders **T(N * M), S(1)**

Keep the borders of the part that is not visited yet. Walk along one side, then move that border inwards. Before the bottom row and the left column, check that such a row or column still exists.

```javascript
// Approach: Four shrinking borders
function spiralOrder(matrix) {
    const out = [];
    let top = 0, bottom = matrix.length - 1;
    let left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (let c = left; c <= right; c++) out.push(matrix[top][c]);
        top++;
        for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
        right--;
        if (top <= bottom) {
            for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
            left++;
        }
    }
    return out;
}

console.log(JSON.stringify(spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]])));  // [1,2,3,6,9,8,7,4,5]
console.log(JSON.stringify(spiralOrder([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])));  // [1,2,3,4,8,12,11,10,9,5,6,7]

// Time Complexity: O(N * M) - every cell is visited once
// Space Complexity: O(1) - four borders
```

```python
# Approach: Four shrinking borders
def spiral_order(matrix):
    out = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(matrix[r][left])
            left += 1
    return out

print(spiral_order([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))  # [1, 2, 3, 6, 9, 8, 7, 4, 5]
print(spiral_order([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]))  # [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]

# Time Complexity: O(N * M) - every cell is visited once
# Space Complexity: O(1) - four borders
```

> **Interactive animation:** `code 54-q`

<a id="7-matrix-q3"></a>

#### Q3. Rotate Image `Medium`

Rotate a square matrix by 90 degrees clockwise. Do it **in place**.

[LeetCode 48: Rotate Image](https://leetcode.com/problems/rotate-image/)

**Examples**

```text
Example 1
Input:  matrix = [[1,2,3],[4,5,6],[7,8,9]]
Output: [[7,4,1],[8,5,2],[9,6,3]]

Example 2
Input:  matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]
Output: [[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]
```

**Constraints**

- `n == matrix.length == matrix[i].length`
- `1 <= n <= 20`
- `-1000 <= matrix[i][j] <= 1000`

**How to think about it**

1. Follow one cell: `(r, c)` moves to `(c, n - 1 - r)`.
2. Two simple steps give the same result: mirror along the diagonal, then reverse every row.

<a id="7-matrix-q3-transpose-then-reverse-rows"></a>

##### 1. Transpose, then reverse rows **T(N^2), S(1)**

Split the move `(r, c) -> (c, n - 1 - r)` into two simple ones. The transpose swaps `r` and `c`, and reversing each row turns the column around. In the transpose, visit only the cells above the diagonal, otherwise every swap is undone.

```javascript
// Approach: Transpose, then reverse rows
function rotate(matrix) {
    const n = matrix.length;
    for (let r = 0; r < n; r++) {
        for (let c = r + 1; c < n; c++) {
            [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
        }
    }
    for (const row of matrix) row.reverse();
    return matrix;
}

console.log(JSON.stringify(rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]])));  // [[7,4,1],[8,5,2],[9,6,3]]
console.log(JSON.stringify(rotate([[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]])));  // [[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]

// Time Complexity: O(N^2) - every cell moves twice
// Space Complexity: O(1) - in place
```

```python
# Approach: Transpose, then reverse rows
def rotate(matrix):
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()
    return matrix

print(rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))  # [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
print(rotate([[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]))  # [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]]

# Time Complexity: O(N^2) - every cell moves twice
# Space Complexity: O(1) - in place
```

> **Tip**
>
> For a rotation to the left, reverse the rows first and transpose afterwards.

> **Interactive animation:** `code 48-q`

<a id="7-matrix-q4"></a>

#### Q4. Word Search `Medium`

Return `true` if `word` can be built from letters of the board. Neighbouring letters of the word must be neighbours on the board (up, down, left, right). Each cell may be used only once.

[LeetCode 79: Word Search](https://leetcode.com/problems/word-search/)

**Examples**

```text
Example 1
Input:  board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"
Output: true

Example 2
Input:  board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"
Output: true

Example 3
Input:  board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"
Output: false
```

**Constraints**

- `m == board.length`
- `n = board[i].length`
- `1 <= m, n <= 6`
- `1 <= word.length <= 15`
- `board` and `word` consists of only lowercase and uppercase English letters.

**How to think about it**

1. Try every cell as the start, and go to the neighbours for the next letter.
2. Mark the cell on the way in, and remove the mark on the way out. That is backtracking.

> **Diagram:** `th-choose-explore`

<a id="7-matrix-q4-walk-with-marks"></a>

##### 1. Walk with marks **T(N * M * 3^L), S(L)**

Start at every cell. If the cell fits the current letter, mark it with `#`, try the four neighbours for the next letter, and restore the letter afterwards. The mark prevents using a cell twice, without a second grid.

```javascript
// Approach: Walk with marks
function exist(board, word) {
    const go = (r, c, i) => {
        if (i === word.length) return true;
        if (board[r]?.[c] !== word[i]) return false;
        board[r][c] = "#";
        const found = go(r + 1, c, i + 1) || go(r - 1, c, i + 1)
            || go(r, c + 1, i + 1) || go(r, c - 1, i + 1);
        board[r][c] = word[i];
        return found;
    };
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) {
            if (go(r, c, 0)) return true;
        }
    }
    return false;
}

console.log(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"));  // true
console.log(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE"));  // true
console.log(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"));  // false

// Time Complexity: O(N * M * 3^L) - from each cell at most 3 new directions, l is the word length
// Space Complexity: O(L) - the call depth
```

```python
# Approach: Walk with marks
def exist(board, word):
    def go(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < len(board) and 0 <= c < len(board[0])) or board[r][c] != word[i]:
            return False
        board[r][c] = "#"
        found = (go(r + 1, c, i + 1) or go(r - 1, c, i + 1)
                 or go(r, c + 1, i + 1) or go(r, c - 1, i + 1))
        board[r][c] = word[i]
        return found

    for r in range(len(board)):
        for c in range(len(board[0])):
            if go(r, c, 0):
                return True
    return False

print(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"))  # True
print(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE"))  # True
print(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"))  # False

# Time Complexity: O(N * M * 3^L) - from each cell at most 3 new directions, l is the word length
# Space Complexity: O(L) - the call depth
```

> **Interactive animation:** `code 79-q`

---

<a id="8-string"></a>

## 8. String

### Theory

A string is an array of characters, so windows, pointers and maps work here too. Two new ideas come up again and again: counting letters, and growing from a centre.

1. **Letter counts** answer every question in which the order does not matter (anagrams).
2. **Sliding window**: grow it to the right, and shrink it from the left when it breaks the rule.
3. **Stack**: for brackets, because the last one opened is the first one closed.
4. **Palindromes**: compare from the ends inwards, or grow from the centre outwards.

> **Diagram:** `th-variable-window`

<a id="8-string-the-window-in-five-lines"></a>

#### The window in five lines

1. Take in the character on the right and update the counts.
2. While the window breaks the rule, remove the character on the left.
3. Now the window is valid: compare its length with the best one.

```javascript
function longestWithAtMostTwo(s) {
    const count = new Map();
    let left = 0, best = 0;
    for (let right = 0; right < s.length; right++) {
        count.set(s[right], (count.get(s[right]) ?? 0) + 1);
        while (count.size > 2) {                     // the rule is broken
            const out = s[left++];
            count.set(out, count.get(out) - 1);
            if (count.get(out) === 0) count.delete(out);
        }
        best = Math.max(best, right - left + 1);     // the window is valid
    }
    return best;
}

console.log(longestWithAtMostTwo("eceba"));  // 3
```

```python
def longest_with_at_most_two(s):
    count = {}
    left = best = 0
    for right, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        while len(count) > 2:                        # the rule is broken
            out = s[left]
            left += 1
            count[out] -= 1
            if count[out] == 0:
                del count[out]
        best = max(best, right - left + 1)           # the window is valid
    return best

print(longest_with_at_most_two("eceba"))  # 3
```

<a id="8-string-how-to-choose"></a>

#### How to choose

1. "Longest substring with ...": grow, and shrink only when the rule is broken.
2. "Shortest substring that contains ...": grow until it is valid, then shrink as long as it stays valid.
3. "Same letters in another order": compare counts, or use the sorted letters as a key.
4. "Palindrome": there are only `2N - 1` centres.

> **Analogy** 🐛
>
> **Picture it — a caterpillar**
>
> The head moves forward and eats a letter. If something does not agree with it, the tail follows until it feels well again. Head and tail only move forwards, so the walk is short.

> **Warning**
>
> A window works only if a longer window is never "less broken" than a shorter one. With negative numbers and sums this is not true. Use prefix sums there.

### Questions

<a id="8-string-q1"></a>

#### Q1. Longest Substring Without Repeating Characters `Medium`

Return the length of the longest **substring** in which no character appears twice. A substring is a contiguous part of the string.

[LeetCode 3: Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/)

**Examples**

```text
Example 1
Input:  s = "abcabcbb"
Output: 3

Example 2
Input:  s = "bbbbb"
Output: 1

Example 3
Input:  s = "pwwkew"
Output: 3
```

**Constraints**

- `0 <= s.length <= 10^5`
- `s` consists of English letters, digits, symbols and spaces.

**How to think about it**

1. Contiguous and "longest": think of a sliding window.
2. The window is valid while all its characters are different. When a character comes twice, move the left border.

<a id="8-string-q1-jump-behind-the-last-position"></a>

##### 1. Jump behind the last position **T(N), S(K)**

Remember where each letter was seen last. If the new letter is already in the window, move the left border directly behind its old position. Never move the border back: an old position outside the window does not matter.

```javascript
// Approach: Jump behind the last position
function lengthOfLongestSubstring(s) {
    const last = new Map();
    let left = 0, best = 0;
    for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        if (last.has(ch)) left = Math.max(left, last.get(ch) + 1);
        last.set(ch, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}

console.log(lengthOfLongestSubstring("abcabcbb"));  // 3
console.log(lengthOfLongestSubstring("bbbbb"));  // 1
console.log(lengthOfLongestSubstring("pwwkew"));  // 3

// Time Complexity: O(N) - one pass
// Space Complexity: O(K) - last position of each different letter
```

```python
# Approach: Jump behind the last position
def length_of_longest_substring(s):
    last = {}
    left = best = 0
    for right in range(len(s)):
        ch = s[right]
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = right
        best = max(best, right - left + 1)
    return best

print(length_of_longest_substring("abcabcbb"))  # 3
print(length_of_longest_substring("bbbbb"))  # 1
print(length_of_longest_substring("pwwkew"))  # 3

# Time Complexity: O(N) - one pass
# Space Complexity: O(K) - last position of each different letter
```

> **Interactive animation:** `code 3-q`

<a id="8-string-q2"></a>

#### Q2. Longest Repeating Character Replacement `Medium`

You may change at most `k` characters of the string into any other capital letter. Return the length of the longest substring that then consists of **one** repeated letter.

[LeetCode 424: Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/)

**Examples**

```text
Example 1
Input:  s = "ABAB", k = 2
Output: 4

Example 2
Input:  s = "AABABBA", k = 1
Output: 4
```

**Constraints**

- `1 <= s.length <= 10^5`
- `s` consists of only uppercase English letters.
- `0 <= k <= s.length`

**How to think about it**

1. In a window, keep the most frequent letter and change all others.
2. So a window is valid if `length - highest count` is at most `k`.

<a id="8-string-q2-keep-the-most-frequent-letter"></a>

##### 1. Keep the most frequent letter **T(N), S(1)**

In a window, keep the most frequent letter and replace all others. That costs `length - highest`. While it is more than `k`, move the left border. `highest` does not have to shrink again: only a window with a **higher** count can beat the best answer.

```javascript
// Approach: Keep the most frequent letter
function characterReplacement(s, k) {
    const count = new Map();
    let left = 0, highest = 0, best = 0;
    for (let right = 0; right < s.length; right++) {
        count.set(s[right], (count.get(s[right]) ?? 0) + 1);
        highest = Math.max(highest, count.get(s[right]));
        while (right - left + 1 - highest > k) {
            count.set(s[left], count.get(s[left]) - 1);
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}

console.log(characterReplacement("ABAB", 2));  // 4
console.log(characterReplacement("AABABBA", 1));  // 4

// Time Complexity: O(N) - both borders move at most n times
// Space Complexity: O(1) - at most 26 counters
```

```python
# Approach: Keep the most frequent letter
def character_replacement(s, k):
    count = {}
    left = highest = best = 0
    for right in range(len(s)):
        count[s[right]] = count.get(s[right], 0) + 1
        highest = max(highest, count[s[right]])
        while right - left + 1 - highest > k:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best

print(character_replacement("ABAB", 2))  # 4
print(character_replacement("AABABBA", 1))  # 4

# Time Complexity: O(N) - both borders move at most n times
# Space Complexity: O(1) - at most 26 counters
```

> **Interactive animation:** `code 424-q`

<a id="8-string-q3"></a>

#### Q3. Minimum Window Substring `Hard`

Return the shortest substring of `s` that contains all characters of `t`, including repeated ones. Return `""` if there is none.

[LeetCode 76: Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/)

**Examples**

```text
Example 1
Input:  s = "ADOBECODEBANC", t = "ABC"
Output: "BANC"

Example 2
Input:  s = "a", t = "a"
Output: "a"

Example 3
Input:  s = "a", t = "aa"
Output: ""
```

**Constraints**

- `m == s.length`
- `n == t.length`
- `1 <= m, n <= 10^5`
- `s` and `t` consist of uppercase and lowercase English letters.

**How to think about it**

1. Grow the window to the right until it contains everything. Then shrink it from the left as long as it still does.
2. Do not compare whole maps in every step. One counter for the missing letters is enough.

<a id="8-string-q3-count-the-missing-letters"></a>

##### 1. Count the missing letters **T(N + M), S(K)**

`need` stores how many of each letter are still needed. It may become negative when the window has more than enough. `missing` counts the letters that are really missing. When it is `0`, the window is valid: measure it, then shrink from the left until a needed letter is lost.

```javascript
// Approach: Count the missing letters
function minWindow(s, t) {
    const need = new Map();
    for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
    let missing = t.length, left = 0, start = 0, best = Infinity;
    for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        if (need.has(ch)) {
            if (need.get(ch) > 0) missing--;
            need.set(ch, need.get(ch) - 1);
        }
        while (missing === 0) {
            if (right - left + 1 < best) { best = right - left + 1; start = left; }
            const out = s[left++];
            if (need.has(out)) {
                need.set(out, need.get(out) + 1);
                if (need.get(out) > 0) missing++;
            }
        }
    }
    return best === Infinity ? "" : s.slice(start, start + best);
}

console.log(minWindow("ADOBECODEBANC", "ABC"));  // BANC
console.log(minWindow("a", "a"));  // a
console.log(minWindow("a", "aa"));  // (an empty string)

// Time Complexity: O(N + M) - both borders move at most n times
// Space Complexity: O(K) - one counter per different letter of t
```

```python
# Approach: Count the missing letters
def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing, left, start, best = len(t), 0, 0, float("inf")
    for right in range(len(s)):
        ch = s[right]
        if ch in need:
            if need[ch] > 0:
                missing -= 1
            need[ch] -= 1
        while missing == 0:
            if right - left + 1 < best:
                best = right - left + 1
                start = left
            out = s[left]
            left += 1
            if out in need:
                need[out] += 1
                if need[out] > 0:
                    missing += 1
    return "" if best == float("inf") else s[start:start + best]

print(min_window("ADOBECODEBANC", "ABC"))  # BANC
print(min_window("a", "a"))  # a
print(min_window("a", "aa"))  # (an empty string)

# Time Complexity: O(N + M) - both borders move at most n times
# Space Complexity: O(K) - one counter per different letter of t
```

> **Interactive animation:** `code 76-q`

<a id="8-string-q4"></a>

#### Q4. Valid Anagram `Easy`

Return `true` if `t` is an **anagram** of `s`: it uses exactly the same letters, each the same number of times.

[LeetCode 242: Valid Anagram](https://leetcode.com/problems/valid-anagram/)

**Examples**

```text
Example 1
Input:  s = "anagram", t = "nagaram"
Output: true

Example 2
Input:  s = "rat", t = "car"
Output: false
```

**Constraints**

- `1 <= s.length, t.length <= 5 * 10^4`
- `s` and `t` consist of lowercase English letters.

**How to think about it**

1. The order does not matter, only the counts.
2. If the lengths differ, the answer is `false` at once.

> **Diagram:** `dm82-hashmap-frequency`

<a id="8-string-q4-sort-both-strings"></a>

##### 1. Sort both strings **T(N log N), S(N)**

Sorting removes the order. Two anagrams become the same string.

```javascript
// Approach: Sort both strings
function isAnagram(s, t) {
    const normal = (w) => [...w].sort().join("");
    return normal(s) === normal(t);
}

console.log(isAnagram("anagram", "nagaram"));  // true
console.log(isAnagram("rat", "car"));  // false

// Time Complexity: O(N log N) - sorting dominates
// Space Complexity: O(N) - sorted copies
```

```python
# Approach: Sort both strings
def is_anagram(s, t):
    return sorted(s) == sorted(t)

print(is_anagram("anagram", "nagaram"))  # True
print(is_anagram("rat", "car"))  # False

# Time Complexity: O(N log N) - sorting dominates
# Space Complexity: O(N) - sorted copies
```

<a id="8-string-q4-count-up-and-down"></a>

##### 2. Count up and down **T(N), S(1)**

Add one for each letter of `s`, subtract one for each letter of `t`. If a counter would fall below zero, `t` has a letter too many. Since the lengths are equal, nothing can be left over at the end.

```javascript
// Approach: Count up and down
function isAnagram(s, t) {
    if (s.length !== t.length) return false;
    const count = new Map();
    for (const ch of s) count.set(ch, (count.get(ch) ?? 0) + 1);
    for (const ch of t) {
        const left = count.get(ch) ?? 0;
        if (left === 0) return false;
        count.set(ch, left - 1);
    }
    return true;
}

console.log(isAnagram("anagram", "nagaram"));  // true
console.log(isAnagram("rat", "car"));  // false

// Time Complexity: O(N) - one pass over each string
// Space Complexity: O(1) - at most 26 counters
```

```python
# Approach: Count up and down
def is_anagram(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    for ch in t:
        left = count.get(ch, 0)
        if left == 0:
            return False
        count[ch] = left - 1
    return True

print(is_anagram("anagram", "nagaram"))  # True
print(is_anagram("rat", "car"))  # False

# Time Complexity: O(N) - one pass over each string
# Space Complexity: O(1) - at most 26 counters
```

> **Interactive animation:** `code 242-q`

<a id="8-string-q5"></a>

#### Q5. Group Anagrams `Medium`

Put all words that are anagrams of each other into one group. Return the groups in any order.

[LeetCode 49: Group Anagrams](https://leetcode.com/problems/group-anagrams/)

**Examples**

```text
Example 1
Input:  strs = ["eat","tea","tan","ate","nat","bat"]
Output: [["bat"],["nat","tan"],["ate","eat","tea"]]

Example 2
Input:  strs = [""]
Output: [[""]]

Example 3
Input:  strs = ["a"]
Output: [["a"]]
```

**Constraints**

- `1 <= strs.length <= 10^4`
- `0 <= strs[i].length <= 100`
- `strs[i]` consists of lowercase English letters.

**How to think about it**

1. All words of a group need the same **key**, and words of different groups need different keys.
2. The sorted letters are such a key. The 26 letter counts are another one.

<a id="8-string-q5-sorted-letters-as-the-key"></a>

##### 1. Sorted letters as the key **T(N * K log K), S(N * K)**

"eat", "tea" and "ate" all become "aet". Use it as the key of a map, and add the word to the list behind it.

```javascript
// Approach: Sorted letters as the key
function groupAnagrams(strs) {
    const groups = new Map();
    for (const word of strs) {
        const key = [...word].sort().join("");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(word);
    }
    return [...groups.values()];
}

console.log(JSON.stringify(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])));  // [["eat","tea","ate"],["tan","nat"],["bat"]]
console.log(JSON.stringify(groupAnagrams([""])));  // [[""]]
console.log(JSON.stringify(groupAnagrams(["a"])));  // [["a"]]

// Time Complexity: O(N * K log K) - sort each word of length K
// Space Complexity: O(N * K) - all words in the map
```

```python
# Approach: Sorted letters as the key
def group_anagrams(strs):
    groups = {}
    for word in strs:
        key = "".join(sorted(word))
        if key not in groups:
            groups[key] = []
        groups[key].append(word)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))  # [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
print(group_anagrams([""]))  # [['']]
print(group_anagrams(["a"]))  # [['a']]

# Time Complexity: O(N * K log K) - sort each word of length K
# Space Complexity: O(N * K) - all words in the map
```

<a id="8-string-q5-letter-counts-as-the-key"></a>

##### 2. Letter counts as the key **T(N * K), S(N * K)**

Count the 26 letters and use the list of counts as the key. That saves the sorting and is better for long words.

```javascript
// Approach: Letter counts as the key
function groupAnagrams(strs) {
    const groups = new Map();
    for (const word of strs) {
        const count = Array(26).fill(0);
        for (const ch of word) count[ch.charCodeAt(0) - 97]++;
        const key = count.join(",");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(word);
    }
    return [...groups.values()];
}

console.log(JSON.stringify(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])));  // [["eat","tea","ate"],["tan","nat"],["bat"]]
console.log(JSON.stringify(groupAnagrams([""])));  // [[""]]
console.log(JSON.stringify(groupAnagrams(["a"])));  // [["a"]]

// Time Complexity: O(N * K) - each letter once
// Space Complexity: O(N * K) - all words in the map
```

```python
# Approach: Letter counts as the key
def group_anagrams(strs):
    groups = {}
    for word in strs:
        count = [0] * 26
        for ch in word:
            count[ord(ch) - 97] += 1
        key = tuple(count)
        if key not in groups:
            groups[key] = []
        groups[key].append(word)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))  # [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
print(group_anagrams([""]))  # [['']]
print(group_anagrams(["a"]))  # [['a']]

# Time Complexity: O(N * K) - each letter once
# Space Complexity: O(N * K) - all words in the map
```

> **Warning**
>
> In JavaScript, two arrays with the same content are two different map keys. So join the counts to a string, with a comma between them: without it, `1, 11` and `11, 1` would look the same.

> **Interactive animation:** `code 49-q`

<a id="8-string-q6"></a>

#### Q6. Valid Parentheses `Easy`

The string contains only the brackets `()[]{}`. Return `true` if every bracket is closed by the same kind and in the right order.

[LeetCode 20: Valid Parentheses](https://leetcode.com/problems/valid-parentheses/)

**Examples**

```text
Example 1
Input:  s = "()"
Output: true

Example 2
Input:  s = "()[]{}"
Output: true

Example 3
Input:  s = "(]"
Output: false

Example 4
Input:  s = "([])"
Output: true

Example 5
Input:  s = "([)]"
Output: false
```

**Constraints**

- `1 <= s.length <= 10^4`
- `s` consists of parentheses only `&#39;()[]{}&#39;`.

**How to think about it**

1. The bracket that was opened **last** must be closed **first**. That is a stack.
2. Two mistakes are easy to forget: a closing bracket without an open one, and open brackets that are left at the end.

> **Diagram:** `th-parentheses`

<a id="8-string-q6-stack-of-open-brackets"></a>

##### 1. Stack of open brackets **T(N), S(N)**

The bracket opened **last** must be closed **first**: that is a stack. Push every open bracket. A closing one must match the top. At the end nothing may be left.

```javascript
// Approach: Stack of open brackets
function isValid(s) {
    const partner = { ")": "(", "]": "[", "}": "{" };
    const stack = [];
    for (const ch of s) {
        if (!(ch in partner)) stack.push(ch);
        else if (stack.pop() !== partner[ch]) return false;
    }
    return stack.length === 0;
}

console.log(isValid("()"));  // true
console.log(isValid("()[]{}"));  // true
console.log(isValid("(]"));  // false
console.log(isValid("([])"));  // true
console.log(isValid("([)]"));  // false

// Time Complexity: O(N) - one pass
// Space Complexity: O(N) - at most all brackets
```

```python
# Approach: Stack of open brackets
def is_valid(s):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch not in partner:
            stack.append(ch)
        elif not stack or stack.pop() != partner[ch]:
            return False
    return not stack

print(is_valid("()"))  # True
print(is_valid("()[]{}"))  # True
print(is_valid("(]"))  # False
print(is_valid("([])"))  # True
print(is_valid("([)]"))  # False

# Time Complexity: O(N) - one pass
# Space Complexity: O(N) - at most all brackets
```

> **Interactive animation:** `code 20-q`

<a id="8-string-q7"></a>

#### Q7. Valid Palindrome `Easy`

Look only at letters and digits, and ignore upper and lower case. Return `true` if the text reads the same from both sides.

[LeetCode 125: Valid Palindrome](https://leetcode.com/problems/valid-palindrome/)

**Examples**

```text
Example 1
Input:  s = "A man, a plan, a canal: Panama"
Output: true

Example 2
Input:  s = "race a car"
Output: false

Example 3
Input:  s = " "
Output: true
```

**Constraints**

- `1 <= s.length <= 2 * 10^5`
- `s` consists only of printable ASCII characters.

**How to think about it**

1. Compare the first character with the last one, the second with the second last, and so on.
2. Skip everything that is not a letter or a digit on both sides.

> **Diagram:** `th-palindrome`

<a id="8-string-q7-clean-and-reverse"></a>

##### 1. Clean and reverse **T(N), S(N)**

Remove everything that does not count, and compare the rest with its reversed copy. Short and clear.

```javascript
// Approach: Clean and reverse
function isPalindrome(s) {
    const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
    return clean === [...clean].reverse().join("");
}

console.log(isPalindrome("A man, a plan, a canal: Panama"));  // true
console.log(isPalindrome("race a car"));  // false
console.log(isPalindrome(" "));  // true

// Time Complexity: O(N) - clean, reverse, compare
// Space Complexity: O(N) - the cleaned copy
```

```python
# Approach: Clean and reverse
def is_palindrome(s):
    clean = "".join(ch for ch in s.lower() if ch.isalnum())
    return clean == clean[::-1]

print(is_palindrome("A man, a plan, a canal: Panama"))  # True
print(is_palindrome("race a car"))  # False
print(is_palindrome(" "))  # True

# Time Complexity: O(N) - clean, reverse, compare
# Space Complexity: O(N) - the cleaned copy
```

<a id="8-string-q7-two-pointers"></a>

##### 2. Two pointers **T(N), S(1)**

Move both pointers inwards. Each one first walks past the characters that do not count. One different pair is enough for `false`.

```javascript
// Approach: Two pointers
function isPalindrome(s) {
    const counts = (ch) => /[a-z0-9]/i.test(ch);
    let left = 0, right = s.length - 1;
    while (left < right) {
        if (!counts(s[left])) left++;
        else if (!counts(s[right])) right--;
        else {
            if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
            left++;
            right--;
        }
    }
    return true;
}

console.log(isPalindrome("A man, a plan, a canal: Panama"));  // true
console.log(isPalindrome("race a car"));  // false
console.log(isPalindrome(" "));  // true

// Time Complexity: O(N) - each character once
// Space Complexity: O(1) - two indexes
```

```python
# Approach: Two pointers
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if not s[left].isalnum():
            left += 1
        elif not s[right].isalnum():
            right -= 1
        else:
            if s[left].lower() != s[right].lower():
                return False
            left += 1
            right -= 1
    return True

print(is_palindrome("A man, a plan, a canal: Panama"))  # True
print(is_palindrome("race a car"))  # False
print(is_palindrome(" "))  # True

# Time Complexity: O(N) - each character once
# Space Complexity: O(1) - two indexes
```

> **Interactive animation:** `code 125-q`

<a id="8-string-q8"></a>

#### Q8. Longest Palindromic Substring `Medium`

Return the longest contiguous part of `s` that reads the same from both sides. If several have this length, any of them is correct.

[LeetCode 5: Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/)

**Examples**

```text
Example 1
Input:  s = "babad"
Output: "bab"

Example 2
Input:  s = "cbbd"
Output: "bb"
```

**Constraints**

- `1 <= s.length <= 1000`
- `s` consist of only digits and English letters.

**How to think about it**

1. Checking all substrings costs `O(N^3)`.
2. Every palindrome has a centre. There are only `2N - 1` centres: each letter and each gap between two letters.

> **Diagram:** `th-expand-center`

<a id="8-string-q8-grow-from-every-centre"></a>

##### 1. Grow from every centre **T(N^2), S(1)**

A palindrome mirrors around its centre. The centre is a letter (odd length) or a gap between two letters (even length). From each centre, grow outwards while both sides are equal.

```javascript
// Approach: Grow from every centre
function longestPalindrome(s) {
    let start = 0, length = 0;
    const grow = (left, right) => {
        while (left >= 0 && right < s.length && s[left] === s[right]) {
            left--;
            right++;
        }
        if (right - left - 1 > length) {
            length = right - left - 1;
            start = left + 1;
        }
    };
    for (let i = 0; i < s.length; i++) {
        grow(i, i);
        grow(i, i + 1);
    }
    return s.slice(start, start + length);
}

console.log(longestPalindrome("babad"));  // bab
console.log(longestPalindrome("cbbd"));  // bb

// Time Complexity: O(N^2) - 2n - 1 centres, each grows at most n steps
// Space Complexity: O(1) - only positions
```

```python
# Approach: Grow from every centre
def longest_palindrome(s):
    start = length = 0

    def grow(left, right):
        nonlocal start, length
        while left >= 0 and right < len(s) and s[left] == s[right]:
            left -= 1
            right += 1
        if right - left - 1 > length:
            length = right - left - 1
            start = left + 1

    for i in range(len(s)):
        grow(i, i)
        grow(i, i + 1)
    return s[start:start + length]

print(longest_palindrome("babad"))  # bab
print(longest_palindrome("cbbd"))  # bb

# Time Complexity: O(N^2) - 2n - 1 centres, each grows at most n steps
# Space Complexity: O(1) - only positions
```

> **Interview**
>
> Manacher's algorithm finds it in `O(N)`. Name it, but offer the centre method: it is what interviewers expect to see written.

> **Interactive animation:** `code 5-q`

<a id="8-string-q9"></a>

#### Q9. Palindromic Substrings `Medium`

Return how many substrings of `s` are palindromes. Substrings at different positions count separately, even if they look the same.

[LeetCode 647: Palindromic Substrings](https://leetcode.com/problems/palindromic-substrings/)

**Examples**

```text
Example 1
Input:  s = "abc"
Output: 3

Example 2
Input:  s = "aaa"
Output: 6
```

**Constraints**

- `1 <= s.length <= 1000`
- `s` consists of lowercase English letters.

**How to think about it**

1. The idea is the same as in Longest Palindromic Substring: grow from every centre.
2. Each successful step outwards is one more palindrome.

<a id="8-string-q9-grow-from-every-centre"></a>

##### 1. Grow from every centre **T(N^2), S(1)**

For each centre, count how many times you can grow while both ends are equal. The centre `(i, i)` gives odd lengths, `(i, i + 1)` even ones.

```javascript
// Approach: Grow from every centre
function countSubstrings(s) {
    let count = 0;
    const grow = (left, right) => {
        while (left >= 0 && right < s.length && s[left] === s[right]) {
            count++;
            left--;
            right++;
        }
    };
    for (let i = 0; i < s.length; i++) {
        grow(i, i);
        grow(i, i + 1);
    }
    return count;
}

console.log(countSubstrings("abc"));  // 3
console.log(countSubstrings("aaa"));  // 6

// Time Complexity: O(N^2) - up to N steps for each centre
// Space Complexity: O(1) - a few numbers
```

```python
# Approach: Grow from every centre
def count_substrings(s):
    count = 0
    def grow(left, right):
        nonlocal count
        while left >= 0 and right < len(s) and s[left] == s[right]:
            count += 1
            left -= 1
            right += 1
    for i in range(len(s)):
        grow(i, i)
        grow(i, i + 1)
    return count

print(count_substrings("abc"))  # 3
print(count_substrings("aaa"))  # 6

# Time Complexity: O(N^2) - up to N steps for each centre
# Space Complexity: O(1) - a few numbers
```

> **Interactive animation:** `code 647-q`

<a id="8-string-q10"></a>

#### Q10. Encode and Decode Strings `Medium`

Write two functions. `encode` turns a list of strings into **one** string, and `decode` turns it back into exactly the same list. The strings may contain any character, and they may be empty.

[LeetCode 271: Encode and Decode Strings](https://leetcode.com/problems/encode-and-decode-strings/) · LeetCode Premium. The list calls this question "Encode and Decode Strings (Leetcode Premium)".

> **Tip**
>
> This question is only open to LeetCode Premium members. The statement and the examples here are therefore our own, and the official constraints are not shown.

**Examples**

```text
Example 1
Input:  strs = ["neet","code"]
Output: ["neet","code"]

Example 2
Input:  strs = ["we","say",":","yes#"]
Output: ["we","say",":","yes#"]

Example 3
Input:  strs = [""]
Output: [""]
```

**How to think about it**

1. A separator alone is not safe, because the same character may appear inside a word.
2. If you write the **length** in front of each word, the reader knows how many characters belong to it, whatever they are.

<a id="8-string-q10-length-mark-word"></a>

##### 1. Length, mark, word **T(N), S(N)**

Write each word as `length#word`, for example `4#neet`. To decode, read digits until the first `#`, take exactly that many characters, and go on behind them. A `#` inside a word is no problem, because it is never searched there.

```javascript
// Approach: Length, mark, word
function encode(strs) {
    let text = "";
    for (const word of strs) text += word.length + "#" + word;
    return text;
}

function decode(text) {
    const out = [];
    let i = 0;
    while (i < text.length) {
        const mark = text.indexOf("#", i);
        const size = Number(text.slice(i, mark));
        out.push(text.slice(mark + 1, mark + 1 + size));
        i = mark + 1 + size;
    }
    return out;
}

console.log(JSON.stringify(decode(encode(["neet", "code"]))));  // ["neet","code"]
console.log(JSON.stringify(decode(encode(["we", "say", ":", "yes#"]))));  // ["we","say",":","yes#"]
console.log(JSON.stringify(decode(encode([""]))));  // [""]

// Time Complexity: O(N) - each character once per direction
// Space Complexity: O(N) - the encoded text
```

```python
# Approach: Length, mark, word
def encode(strs):
    text = ""
    for word in strs:
        text += str(len(word)) + "#" + word
    return text

def decode(text):
    out = []
    i = 0
    while i < len(text):
        mark = text.index("#", i)
        size = int(text[i:mark])
        out.append(text[mark + 1:mark + 1 + size])
        i = mark + 1 + size
    return out

print(decode(encode(["neet", "code"])))  # ['neet', 'code']
print(decode(encode(["we", "say", ":", "yes#"])))  # ['we', 'say', ':', 'yes#']
print(decode(encode([""])))  # ['']

# Time Complexity: O(N) - each character once per direction
# Space Complexity: O(N) - the encoded text
```

> **Interactive animation:** `code 271-q`

---

<a id="9-tree"></a>

## 9. Tree

### Theory

A tree is built from smaller trees. So most answers are recursive: solve the left part, solve the right part, and combine the two results at the node.

1. **Down**: give information to the children, for example the allowed range in a search tree.
2. **Up**: return information to the parent, for example the height.
3. **Row by row**: BFS with a queue.
4. **Inorder** visits a binary search tree from small to large.
5. **Trie**: a tree in which each edge is a letter. Words with the same beginning share their path.

> **Diagram:** `th-tree-orders`

<a id="9-tree-answers-that-come-from-below"></a>

#### Answers that come from below

In many questions the value you **return** is not the value you **search**. In the maximum path sum, a node returns one arm, but it compares the best with both arms together.

> **Diagram:** `th-tree-answers-up`

```javascript
const leaf = (val) => ({ val, left: null, right: null });
const tree = { val: 1, left: { val: 2, left: leaf(4), right: null }, right: leaf(3) };

const height = (node) => (node ? 1 + Math.max(height(node.left), height(node.right)) : 0);
const inorder = (node) => (node ? [...inorder(node.left), node.val, ...inorder(node.right)] : []);

console.log(height(tree), inorder(tree).join(" "));  // 3 4 2 1 3
```

```python
def leaf(val):
    return (val, None, None)

tree = (1, (2, leaf(4), None), leaf(3))

def height(node):
    return 1 + max(height(node[1]), height(node[2])) if node else 0

def inorder(node):
    return inorder(node[1]) + [node[0]] + inorder(node[2]) if node else []

print(height(tree), *inorder(tree))  # 3 4 2 1 3
```

<a id="9-tree-search-trees"></a>

#### Search trees

> **Diagram:** `th-bst-search`

<a id="9-tree-tries"></a>

#### Tries

> **Diagram:** `th-trie`

<a id="9-tree-how-to-choose"></a>

#### How to choose

1. "Depth, balance, path": postorder, because you need both children first.
2. "Level, row, view": BFS.
3. "Search tree": use the order. Inorder is sorted, and one comparison shows the right side.
4. "Many words, common beginnings": trie.

> **Analogy** 🏢
>
> **Picture it — a company**
>
> Each manager asks two team leaders for one number, combines them, and reports one number upwards. Nobody needs to know how the teams work inside.

> **Tip**
>
> Write the line for the empty tree first. After that, trust that the calls for the children are right, and write only the line that combines them.

### Questions

<a id="9-tree-q1"></a>

#### Q1. Maximum Depth of Binary Tree `Easy`

Return the number of nodes on the longest way from the root down to a leaf.

[LeetCode 104: Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/)

**Examples**

```text
Example 1
Input:  root = [3,9,20,null,null,15,7]
Output: 3

Example 2
Input:  root = [1,null,2]
Output: 2
```

**Constraints**

- The number of nodes in the tree is in the range `[0, 10^4]`.
- `-100 <= Node.val <= 100`

**How to think about it**

1. Trust the recursion: if you know the depth of both subtrees, the answer for this node is one line.
2. The empty tree has depth `0`. That is the base case.

<a id="9-tree-q1-one-more-than-the-deeper-child"></a>

##### 1. One more than the deeper child **T(N), S(H)**

The depth of a tree is 1 for the root plus the depth of the deeper subtree. The empty tree has depth 0.

```javascript
// Approach: One more than the deeper child
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function maxDepth(root) {
    if (!root) return 0;
    const left = maxDepth(root.left);
    const right = maxDepth(root.right);
    return 1 + Math.max(left, right);
}

console.log(maxDepth(toTree([3, 9, 20, null, null, 15, 7])));  // 3
console.log(maxDepth(toTree([1, null, 2])));  // 2

// Time Complexity: O(N) - every node is visited once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: One more than the deeper child
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def max_depth(root):
    if not root:
        return 0
    left = max_depth(root.left)
    right = max_depth(root.right)
    return 1 + max(left, right)

print(max_depth(to_tree([3, 9, 20, None, None, 15, 7])))  # 3
print(max_depth(to_tree([1, None, 2])))  # 2

# Time Complexity: O(N) - every node is visited once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 104-q`

<a id="9-tree-q2"></a>

#### Q2. Same Tree `Easy`

Return `true` if two binary trees have the same shape and the same values.

[LeetCode 100: Same Tree](https://leetcode.com/problems/same-tree/)

**Examples**

```text
Example 1
Input:  p = [1,2,3], q = [1,2,3]
Output: true

Example 2
Input:  p = [1,2], q = [1,null,2]
Output: false

Example 3
Input:  p = [1,2,1], q = [1,1,2]
Output: false
```

**Constraints**

- The number of nodes in both trees is in the range `[0, 100]`.
- `-10^4 <= Node.val <= 10^4`

**How to think about it**

1. Walk through both trees at the same time and compare node with node.
2. Check the missing nodes first: both missing is fine, only one missing is not.

<a id="9-tree-q2-walk-both-together"></a>

##### 1. Walk both together **T(N), S(H)**

Compare the two roots, then the two left subtrees, then the two right ones. If one node is missing, the other must be missing too.

```javascript
// Approach: Walk both together
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function isSameTree(a, b) {
    if (!a || !b) return a === b;
    if (a.val !== b.val) return false;
    return isSameTree(a.left, b.left) && isSameTree(a.right, b.right);
}

console.log(isSameTree(toTree([1, 2, 3]), toTree([1, 2, 3])));  // true
console.log(isSameTree(toTree([1, 2]), toTree([1, null, 2])));  // false
console.log(isSameTree(toTree([1, 2, 1]), toTree([1, 1, 2])));  // false

// Time Complexity: O(N) - every pair of nodes is compared once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: Walk both together
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def is_same_tree(a, b):
    if not a or not b:
        return a is b
    if a.val != b.val:
        return False
    return is_same_tree(a.left, b.left) and is_same_tree(a.right, b.right)

print(is_same_tree(to_tree([1, 2, 3]), to_tree([1, 2, 3])))  # True
print(is_same_tree(to_tree([1, 2]), to_tree([1, None, 2])))  # False
print(is_same_tree(to_tree([1, 2, 1]), to_tree([1, 1, 2])))  # False

# Time Complexity: O(N) - every pair of nodes is compared once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 100-q`

<a id="9-tree-q3"></a>

#### Q3. Invert Binary Tree `Easy`

Mirror a binary tree: at every node, the left and the right child change places. Return the root.

[LeetCode 226: Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/). The list calls this question "Invert/Flip Binary Tree".

**Examples**

```text
Example 1
Input:  root = [4,2,7,1,3,6,9]
Output: [4,7,2,9,6,3,1]

Example 2
Input:  root = [2,1,3]
Output: [2,3,1]

Example 3
Input:  root = []
Output: []
```

**Constraints**

- The number of nodes in the tree is in the range `[0, 100]`.
- `-100 <= Node.val <= 100`

**How to think about it**

1. The work at one node is a single swap. The recursion does it for all nodes.
2. Swap whole subtrees (the links), not only the values.

<a id="9-tree-q3-recursion"></a>

##### 1. Recursion **T(N), S(H)**

Invert both subtrees, then exchange them.

```javascript
// Approach: Recursion
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};
const toValues = (root) => {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
};

function invertTree(root) {
    if (!root) return null;
    const left = invertTree(root.left);
    const right = invertTree(root.right);
    root.left = right;
    root.right = left;
    return root;
}

console.log(JSON.stringify(toValues(invertTree(toTree([4, 2, 7, 1, 3, 6, 9])))));  // [4,7,2,9,6,3,1]
console.log(JSON.stringify(toValues(invertTree(toTree([2, 1, 3])))));  // [2,3,1]
console.log(JSON.stringify(toValues(invertTree(toTree([])))));  // []

// Time Complexity: O(N) - each node once
// Space Complexity: O(H) - call stack, H is the height
```

```python
# Approach: Recursion
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def to_values(root):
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
    left = invert_tree(root.left)
    right = invert_tree(root.right)
    root.left = right
    root.right = left
    return root

print(to_values(invert_tree(to_tree([4, 2, 7, 1, 3, 6, 9]))))  # [4, 7, 2, 9, 6, 3, 1]
print(to_values(invert_tree(to_tree([2, 1, 3]))))  # [2, 3, 1]
print(to_values(invert_tree(to_tree([]))))  # []

# Time Complexity: O(N) - each node once
# Space Complexity: O(H) - call stack, H is the height
```

<a id="9-tree-q3-with-your-own-stack"></a>

##### 2. With your own stack **T(N), S(N)**

Take a node, swap its children, and put both on the stack. The order of the visits does not matter here.

```javascript
// Approach: With your own stack
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};
const toValues = (root) => {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
};

function invertTree(root) {
    const stack = root ? [root] : [];
    while (stack.length) {
        const node = stack.pop();
        [node.left, node.right] = [node.right, node.left];
        if (node.left) stack.push(node.left);
        if (node.right) stack.push(node.right);
    }
    return root;
}

console.log(JSON.stringify(toValues(invertTree(toTree([4, 2, 7, 1, 3, 6, 9])))));  // [4,7,2,9,6,3,1]
console.log(JSON.stringify(toValues(invertTree(toTree([2, 1, 3])))));  // [2,3,1]
console.log(JSON.stringify(toValues(invertTree(toTree([])))));  // []

// Time Complexity: O(N) - each node once
// Space Complexity: O(N) - the stack
```

```python
# Approach: With your own stack
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def to_values(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def invert_tree(root):
    stack = [root] if root else []
    while stack:
        node = stack.pop()
        node.left, node.right = node.right, node.left
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return root

print(to_values(invert_tree(to_tree([4, 2, 7, 1, 3, 6, 9]))))  # [4, 7, 2, 9, 6, 3, 1]
print(to_values(invert_tree(to_tree([2, 1, 3]))))  # [2, 3, 1]
print(to_values(invert_tree(to_tree([]))))  # []

# Time Complexity: O(N) - each node once
# Space Complexity: O(N) - the stack
```

> **Interactive animation:** `code 226-q`

<a id="9-tree-q4"></a>

#### Q4. Binary Tree Maximum Path Sum `Hard`

A path goes from node to node along the edges and uses each node at most once. It does not have to pass through the root. Return the largest sum of the values on any non-empty path.

[LeetCode 124: Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum/)

**Examples**

```text
Example 1
Input:  root = [1,2,3]
Output: 6

Example 2
Input:  root = [-10,9,20,null,null,15,7]
Output: 42
```

**Constraints**

- The number of nodes in the tree is in the range `[1, 3 * 10^4]`.
- `-1000 <= Node.val <= 1000`

**How to think about it**

1. Every path has one highest node. From there it goes down on the left, on the right, or on both sides.
2. A node reports only **one** arm to its parent, because a path cannot split.

<a id="9-tree-q4-best-arm-on-the-way-up"></a>

##### 1. Best arm on the way up **T(N), S(H)**

Each node returns its best **arm**: its value plus the better of its two sides, because a path can go up only on one side. A side with a negative sum is worse than nothing, so use `0` instead.

```javascript
// Approach: Best arm on the way up
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function maxPathSum(root) {
    let best = -Infinity;
    const arm = (node) => {
        if (!node) return 0;
        const left = Math.max(0, arm(node.left));
        const right = Math.max(0, arm(node.right));
        best = Math.max(best, left + node.val + right);
        return node.val + Math.max(left, right);
    };
    arm(root);
    return best;
}

console.log(maxPathSum(toTree([1, 2, 3])));  // 6
console.log(maxPathSum(toTree([-10, 9, 20, null, null, 15, 7])));  // 42

// Time Complexity: O(N) - every node is visited once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: Best arm on the way up
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def max_path_sum(root):
    best = float("-inf")

    def arm(node):
        nonlocal best
        if not node:
            return 0
        left = max(0, arm(node.left))
        right = max(0, arm(node.right))
        best = max(best, left + node.val + right)
        return node.val + max(left, right)

    arm(root)
    return best

print(max_path_sum(to_tree([1, 2, 3])))  # 6
print(max_path_sum(to_tree([-10, 9, 20, None, None, 15, 7])))  # 42

# Time Complexity: O(N) - every node is visited once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 124-q`

<a id="9-tree-q5"></a>

#### Q5. Binary Tree Level Order Traversal `Medium`

Return the values of the tree row by row, from left to right, each row as its own list.

[LeetCode 102: Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/)

**Examples**

```text
Example 1
Input:  root = [3,9,20,null,null,15,7]
Output: [[3],[9,20],[15,7]]

Example 2
Input:  root = [1]
Output: [[1]]

Example 3
Input:  root = []
Output: []
```

**Constraints**

- The number of nodes in the tree is in the range `[0, 2000]`.
- `-1000 <= Node.val <= 1000`

**How to think about it**

1. "Row by row" means BFS with a queue.
2. At the start of each round the queue holds exactly one complete row.

> **Diagram:** `th-bfs-dfs`

<a id="9-tree-q5-queue-one-row-at-a-time"></a>

##### 1. Queue, one row at a time **T(N), S(N)**

A queue gives back the nodes in the order in which they were found. At the start of a round it holds exactly one row. So take all of them, and collect their children as the next row.

```javascript
// Approach: Queue, one row at a time
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function levelOrder(root) {
    const rows = [];
    let queue = root ? [root] : [];
    while (queue.length) {
        const row = [], next = [];
        for (const node of queue) {
            row.push(node.val);
            if (node.left) next.push(node.left);
            if (node.right) next.push(node.right);
        }
        rows.push(row);
        queue = next;
    }
    return rows;
}

console.log(JSON.stringify(levelOrder(toTree([3, 9, 20, null, null, 15, 7]))));  // [[3],[9,20],[15,7]]
console.log(JSON.stringify(levelOrder(toTree([1]))));  // [[1]]
console.log(JSON.stringify(levelOrder(toTree([]))));  // []

// Time Complexity: O(N) - every node enters and leaves the queue once
// Space Complexity: O(N) - the widest row
```

```python
# Approach: Queue, one row at a time
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def level_order(root):
    rows = []
    queue = [root] if root else []
    while queue:
        row, following = [], []
        for node in queue:
            row.append(node.val)
            if node.left:
                following.append(node.left)
            if node.right:
                following.append(node.right)
        rows.append(row)
        queue = following
    return rows

print(level_order(to_tree([3, 9, 20, None, None, 15, 7])))  # [[3], [9, 20], [15, 7]]
print(level_order(to_tree([1])))  # [[1]]
print(level_order(to_tree([])))  # []

# Time Complexity: O(N) - every node enters and leaves the queue once
# Space Complexity: O(N) - the widest row
```

> **Interactive animation:** `code 102-q`

<a id="9-tree-q6"></a>

#### Q6. Serialize and Deserialize Binary Tree `Hard`

Write one function that turns a binary tree into a string, and one that builds the same tree from this string again. You may choose the format.

[LeetCode 297: Serialize and Deserialize Binary Tree](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/)

**Examples**

```text
Example 1
Input:  root = [1,2,3,null,null,4,5]
Output: [1,2,3,null,null,4,5]

Example 2
Input:  root = []
Output: []
```

**Constraints**

- The number of nodes in the tree is in the range `[0, 10^4]`.
- `-1000 <= Node.val <= 1000`

**How to think about it**

1. The values alone are not enough, because different trees can have the same preorder.
2. If you also write a mark for every **missing** child, the text describes exactly one tree.

<a id="9-tree-q6-preorder-with-marks"></a>

##### 1. Preorder with marks **T(N), S(N)**

Write the node, then its left part, then its right part, with `#` for a missing node. To read it back, take the next word: a `#` is an empty tree, anything else is a node followed by its left and right part.

```javascript
// Approach: Preorder with marks
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};
const toValues = (root) => {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
};

function serialize(root) {
    const out = [];
    const write = (node) => {
        if (!node) { out.push("#"); return; }
        out.push(node.val);
        write(node.left);
        write(node.right);
    };
    write(root);
    return out.join(" ");
}

function deserialize(text) {
    const words = text.split(" ");
    let i = 0;
    const read = () => {
        const word = words[i++];
        if (word === "#") return null;
        const node = new TreeNode(Number(word));
        node.left = read();
        node.right = read();
        return node;
    };
    return read();
}

console.log(JSON.stringify(toValues(deserialize(serialize(toTree([1, 2, 3, null, null, 4, 5]))))));  // [1,2,3,null,null,4,5]
console.log(JSON.stringify(toValues(deserialize(serialize(toTree([]))))));  // []

// Time Complexity: O(N) - each node once per direction
// Space Complexity: O(N) - the text
```

```python
# Approach: Preorder with marks
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def to_values(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def serialize(root):
    out = []
    def write(node):
        if not node:
            out.append("#")
            return
        out.append(str(node.val))
        write(node.left)
        write(node.right)
    write(root)
    return " ".join(out)

def deserialize(text):
    words = iter(text.split(" "))
    def read():
        word = next(words)
        if word == "#":
            return None
        node = TreeNode(int(word))
        node.left = read()
        node.right = read()
        return node
    return read()

print(to_values(deserialize(serialize(to_tree([1, 2, 3, None, None, 4, 5])))))  # [1, 2, 3, None, None, 4, 5]
print(to_values(deserialize(serialize(to_tree([])))))  # []

# Time Complexity: O(N) - each node once per direction
# Space Complexity: O(N) - the text
```

> **Interactive animation:** `code 297-q`

<a id="9-tree-q7"></a>

#### Q7. Subtree of Another Tree `Easy`

Return `true` if `subRoot` appears somewhere in the tree `root`. A subtree is a node together with **everything** below it.

[LeetCode 572: Subtree of Another Tree](https://leetcode.com/problems/subtree-of-another-tree/)

**Examples**

```text
Example 1
Input:  root = [3,4,5,1,2], subRoot = [4,1,2]
Output: true

Example 2
Input:  root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2]
Output: false
```

**Constraints**

- The number of nodes in the `root` tree is in the range `[1, 2000]`.
- The number of nodes in the `subRoot` tree is in the range `[1, 1000]`.
- `-10^4 <= root.val <= 10^4`
- `-10^4 <= subRoot.val <= 10^4`

**How to think about it**

1. Same Tree already compares two trees. Use it as a helper.
2. Then ask the same question at every node of the large tree.

<a id="9-tree-q7-same-tree-at-every-node"></a>

##### 1. Same Tree at every node **T(N * M), S(H)**

If the trees are equal here, you are done. Otherwise search in the left part and in the right part.

```javascript
// Approach: Same Tree at every node
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function isSame(a, b) {
    if (!a || !b) return a === b;
    if (a.val !== b.val) return false;
    return isSame(a.left, b.left) && isSame(a.right, b.right);
}

function isSubtree(root, subRoot) {
    if (!root) return false;
    if (isSame(root, subRoot)) return true;
    return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}

console.log(isSubtree(toTree([3, 4, 5, 1, 2]), toTree([4, 1, 2])));  // true
console.log(isSubtree(toTree([3, 4, 5, 1, 2, null, null, null, null, 0]), toTree([4, 1, 2])));  // false

// Time Complexity: O(N * M) - compare at each node, in the worst case
// Space Complexity: O(H) - call stack
```

```python
# Approach: Same Tree at every node
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def is_same(a, b):
    if not a or not b:
        return a is b
    if a.val != b.val:
        return False
    return is_same(a.left, b.left) and is_same(a.right, b.right)

def is_subtree(root, sub_root):
    if not root:
        return False
    if is_same(root, sub_root):
        return True
    return is_subtree(root.left, sub_root) or is_subtree(root.right, sub_root)

print(is_subtree(to_tree([3, 4, 5, 1, 2]), to_tree([4, 1, 2])))  # True
print(is_subtree(to_tree([3, 4, 5, 1, 2, None, None, None, None, 0]), to_tree([4, 1, 2])))  # False

# Time Complexity: O(N * M) - compare at each node, in the worst case
# Space Complexity: O(H) - call stack
```

<a id="9-tree-q7-compare-as-text"></a>

##### 2. Compare as text **T(N + M), S(N + M)**

Write both trees in preorder, with a mark for missing children and a separator before each value. Then the question is only whether one text contains the other. The separator matters: without it, `2` would be found inside `12`.

```javascript
// Approach: Compare as text
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function isSubtree(root, subRoot) {
    const write = (node) => {
        if (!node) return ",#";
        return "," + node.val + write(node.left) + write(node.right);
    };
    return write(root).includes(write(subRoot));
}

console.log(isSubtree(toTree([3, 4, 5, 1, 2]), toTree([4, 1, 2])));  // true
console.log(isSubtree(toTree([3, 4, 5, 1, 2, null, null, null, null, 0]), toTree([4, 1, 2])));  // false

// Time Complexity: O(N + M) - on average, with the built-in search
// Space Complexity: O(N + M) - two texts
```

```python
# Approach: Compare as text
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def is_subtree(root, sub_root):
    def write(node):
        if not node:
            return ",#"
        return "," + str(node.val) + write(node.left) + write(node.right)
    return write(sub_root) in write(root)

print(is_subtree(to_tree([3, 4, 5, 1, 2]), to_tree([4, 1, 2])))  # True
print(is_subtree(to_tree([3, 4, 5, 1, 2, None, None, None, None, 0]), to_tree([4, 1, 2])))  # False

# Time Complexity: O(N + M) - on average, with the built-in search
# Space Complexity: O(N + M) - two texts
```

> **Interactive animation:** `code 572-q`

<a id="9-tree-q8"></a>

#### Q8. Construct Binary Tree from Preorder and Inorder Traversal `Medium`

You get the preorder and the inorder list of a tree with different values. Build the tree and return its root.

[LeetCode 105: Construct Binary Tree from Preorder and Inorder Traversal](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/)

**Examples**

```text
Example 1
Input:  preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]
Output: [3,9,20,null,null,15,7]

Example 2
Input:  preorder = [-1], inorder = [-1]
Output: [-1]
```

**Constraints**

- `1 <= preorder.length <= 3000`
- `inorder.length == preorder.length`
- `-3000 <= preorder[i], inorder[i] <= 3000`
- `preorder` and `inorder` consist of unique values.
- Each value of `inorder` also appears in `preorder`.
- `preorder` is guaranteed to be the preorder traversal of the tree.
- `inorder` is guaranteed to be the inorder traversal of the tree.

**How to think about it**

1. The first item of the preorder list is the root.
2. In the inorder list, everything to the left of the root belongs to the left subtree, and the rest to the right one.

> **Diagram:** `th-build-tree`

<a id="9-tree-q8-take-roots-from-the-front"></a>

##### 1. Take roots from the front **T(N), S(N)**

Read the preorder list from left to right: each value is the root of the next subtree. The borders in the inorder list say which values belong to it. An empty range means "no node here". Build left before right, because preorder lists the left subtree first.

```javascript
// Approach: Take roots from the front
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};
const toValues = (root) => {
    const out = [], queue = [root];
    for (const node of queue) {
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
};

function buildTree(preorder, inorder) {
    const at = new Map(inorder.map((v, i) => [v, i]));
    let next = 0;
    const build = (low, high) => {
        if (low > high) return null;
        const root = new TreeNode(preorder[next++]);
        const mid = at.get(root.val);
        root.left = build(low, mid - 1);
        root.right = build(mid + 1, high);
        return root;
    };
    return build(0, inorder.length - 1);
}

console.log(JSON.stringify(toValues(buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]))));  // [3,9,20,null,null,15,7]
console.log(JSON.stringify(toValues(buildTree([-1], [-1]))));  // [-1]

// Time Complexity: O(N) - one step per node
// Space Complexity: O(N) - the position map
```

```python
# Approach: Take roots from the front
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def to_values(root):
    out, queue = [], [root]
    for node in queue:
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def build_tree(preorder, inorder):
    at = {v: i for i, v in enumerate(inorder)}
    position = 0

    def build(low, high):
        nonlocal position
        if low > high:
            return None
        root = TreeNode(preorder[position])
        position += 1
        mid = at[root.val]
        root.left = build(low, mid - 1)
        root.right = build(mid + 1, high)
        return root

    return build(0, len(inorder) - 1)

print(to_values(build_tree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])))  # [3, 9, 20, None, None, 15, 7]
print(to_values(build_tree([-1], [-1])))  # [-1]

# Time Complexity: O(N) - one step per node
# Space Complexity: O(N) - the position map
```

> **Interactive animation:** `code 105-q`

<a id="9-tree-q9"></a>

#### Q9. Validate Binary Search Tree `Medium`

Return `true` if the tree is a valid binary search tree: everything in the left subtree is smaller than the node, everything in the right subtree is larger, and this holds at every node.

[LeetCode 98: Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/)

**Examples**

```text
Example 1
Input:  root = [2,1,3]
Output: true

Example 2
Input:  root = [5,1,4,null,null,3,6]
Output: false
```

**Constraints**

- The number of nodes in the tree is in the range `[1, 10^4]`.
- `-2^31 <= Node.val <= 2^31 - 1`

**How to think about it**

1. The typical mistake is to compare a node only with its two children. A value deep below can still break the rule.
2. Every node has an allowed range, which gets smaller on the way down.

> **Diagram:** `dm18-bst-valid-vs-invalid`

<a id="9-tree-q9-pass-the-allowed-range-down"></a>

##### 1. Pass the allowed range down **T(N), S(H)**

Every node has an allowed range. Going left, the node is the new upper limit; going right, the new lower limit. A value outside its range breaks the rule for some node above.

```javascript
// Approach: Pass the allowed range down
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function isValidBST(node, low = -Infinity, high = Infinity) {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    return isValidBST(node.left, low, node.val) && isValidBST(node.right, node.val, high);
}

console.log(isValidBST(toTree([2, 1, 3])));  // true
console.log(isValidBST(toTree([5, 1, 4, null, null, 3, 6])));  // false

// Time Complexity: O(N) - every node is visited at most once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: Pass the allowed range down
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def is_valid_bst(node, low=float("-inf"), high=float("inf")):
    if not node:
        return True
    if node.val <= low or node.val >= high:
        return False
    return is_valid_bst(node.left, low, node.val) and is_valid_bst(node.right, node.val, high)

print(is_valid_bst(to_tree([2, 1, 3])))  # True
print(is_valid_bst(to_tree([5, 1, 4, None, None, 3, 6])))  # False

# Time Complexity: O(N) - every node is visited at most once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 98-q`

<a id="9-tree-q10"></a>

#### Q10. Kth Smallest Element in a BST `Medium`

Return the `k`-th smallest value of a binary search tree. Counting starts at `1`.

[LeetCode 230: Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/)

**Examples**

```text
Example 1
Input:  root = [3,1,4,null,2], k = 1
Output: 1

Example 2
Input:  root = [5,3,6,2,4,null,null,1], k = 3
Output: 3
```

**Constraints**

- The number of nodes in the tree is `n`.
- `1 <= k <= n <= 10^4`
- `0 <= Node.val <= 10^4`

**How to think about it**

1. Inorder (left, node, right) visits a binary search tree from small to large.
2. So walk in this order and stop at the `k`-th node.

> **Diagram:** `dm90-bst-inorder-sorted`

<a id="9-tree-q10-collect-all-values"></a>

##### 1. Collect all values **T(N), S(N)**

Write all values in inorder and take the item at place `k - 1`. Simple, but it always visits the whole tree.

```javascript
// Approach: Collect all values
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function kthSmallest(root, k) {
    const values = [];
    const visit = (node) => {
        if (!node) return;
        visit(node.left);
        values.push(node.val);
        visit(node.right);
    };
    visit(root);
    return values[k - 1];
}

console.log(kthSmallest(toTree([3, 1, 4, null, 2]), 1));  // 1
console.log(kthSmallest(toTree([5, 3, 6, 2, 4, null, null, 1]), 3));  // 3

// Time Complexity: O(N) - the whole tree
// Space Complexity: O(N) - the list
```

```python
# Approach: Collect all values
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def kth_smallest(root, k):
    values = []
    def visit(node):
        if not node:
            return
        visit(node.left)
        values.append(node.val)
        visit(node.right)
    visit(root)
    return values[k - 1]

print(kth_smallest(to_tree([3, 1, 4, None, 2]), 1))  # 1
print(kth_smallest(to_tree([5, 3, 6, 2, 4, None, None, 1]), 3))  # 3

# Time Complexity: O(N) - the whole tree
# Space Complexity: O(N) - the list
```

<a id="9-tree-q10-stack-and-stop-early"></a>

##### 2. Stack, and stop early **T(H + K), S(H)**

Go left as far as possible and keep the way on a stack. Each node you take from the stack is the next larger value. The `k`-th one is the answer.

```javascript
// Approach: Stack, and stop early
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function kthSmallest(root, k) {
    const stack = [];
    let node = root;
    while (node || stack.length) {
        while (node) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop();
        k--;
        if (k === 0) return node.val;
        node = node.right;
    }
    return -1;
}

console.log(kthSmallest(toTree([3, 1, 4, null, 2]), 1));  // 1
console.log(kthSmallest(toTree([5, 3, 6, 2, 4, null, null, 1]), 3));  // 3

// Time Complexity: O(H + K) - down to the smallest, then k steps
// Space Complexity: O(H) - the stack
```

```python
# Approach: Stack, and stop early
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def kth_smallest(root, k):
    stack = []
    node = root
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
    return -1

print(kth_smallest(to_tree([3, 1, 4, None, 2]), 1))  # 1
print(kth_smallest(to_tree([5, 3, 6, 2, 4, None, None, 1]), 3))  # 3

# Time Complexity: O(H + K) - down to the smallest, then k steps
# Space Complexity: O(H) - the stack
```

> **Interview**
>
> Often asked next: the tree changes often, and you need the answer often. Store in each node how many nodes are in its left subtree. Then you can go straight to the answer in `O(H)`.

> **Interactive animation:** `code 230-q`

<a id="9-tree-q11"></a>

#### Q11. Lowest Common Ancestor of a Binary Search Tree `Medium`

Return the lowest common ancestor of `p` and `q` in a binary search tree: the deepest node that has both below it. A node counts as below itself. LeetCode passes the two nodes and expects a node; here their values are enough, because all values are different.

[LeetCode 235: Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/). The list calls this question "Lowest Common Ancestor of BST".

**Examples**

```text
Example 1
Input:  root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8
Output: 6

Example 2
Input:  root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4
Output: 2

Example 3
Input:  root = [2,1], p = 2, q = 1
Output: 2
```

**Constraints**

- The number of nodes in the tree is in the range `[2, 10^5]`.
- `-10^9 <= Node.val <= 10^9`
- All `Node.val` are unique.
- `p != q`
- `p` and `q` will exist in the BST.

**How to think about it**

1. You do not have to search both nodes. The order of the tree tells you where they are.
2. As long as both are on the same side, go to that side. The first node where they separate is the answer.

<a id="9-tree-q11-first-node-where-they-separate"></a>

##### 1. First node where they separate **T(H), S(1)**

If both values are smaller, the answer is on the left; if both are larger, on the right. At the first node where they go different ways, or where one of them is the node itself, you have found it.

```javascript
// Approach: First node where they separate
class TreeNode {
    constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
const toTree = (values) => {
    if (!values.length) return null;
    const root = new TreeNode(values[0]), queue = [root];
    for (let i = 1; i < values.length; i += 2) {
        const node = queue.shift(), left = values[i] ?? null, right = values[i + 1] ?? null;
        if (left !== null) queue.push(node.left = new TreeNode(left));
        if (right !== null) queue.push(node.right = new TreeNode(right));
    }
    return root;
};

function lowestCommonAncestor(root, p, q) {
    let node = root;
    while (node) {
        if (p < node.val && q < node.val) node = node.left;
        else if (p > node.val && q > node.val) node = node.right;
        else return node.val;
    }
    return -1;
}

console.log(lowestCommonAncestor(toTree([6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]), 2, 8));  // 6
console.log(lowestCommonAncestor(toTree([6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]), 2, 4));  // 2
console.log(lowestCommonAncestor(toTree([2, 1]), 2, 1));  // 2

// Time Complexity: O(H) - one path from the root
// Space Complexity: O(1) - one reference
```

```python
# Approach: First node where they separate
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = [root], 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root

def lowest_common_ancestor(root, p, q):
    node = root
    while node:
        if p < node.val and q < node.val:
            node = node.left
        elif p > node.val and q > node.val:
            node = node.right
        else:
            return node.val
    return -1

print(lowest_common_ancestor(to_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 2, 8))  # 6
print(lowest_common_ancestor(to_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 2, 4))  # 2
print(lowest_common_ancestor(to_tree([2, 1]), 2, 1))  # 2

# Time Complexity: O(H) - one path from the root
# Space Complexity: O(1) - one reference
```

> **Interactive animation:** `code 235-q`

<a id="9-tree-q12"></a>

#### Q12. Implement Trie (Prefix Tree) `Medium`

Build a **trie** (prefix tree) with three operations. `insert(word)` adds a word, `search(word)` tells whether exactly this word was added, and `startsWith(prefix)` tells whether any added word begins with the prefix.

[LeetCode 208: Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/)

**Examples**

```text
Example 1
Input:
["Trie", "insert", "search", "search", "startsWith", "insert", "search"]
[[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]]
Output:
[null, null, true, false, true, null, true]
```

**Constraints**

- `1 <= word.length, prefix.length <= 2000`
- `word` and `prefix` consist only of lowercase English letters.
- At most `3 * 10^4` calls in total will be made to `insert`, `search`, and `startsWith`.

**How to think about it**

1. Each node is one letter further on the way. Words with the same beginning share their first nodes.
2. `search` and `startsWith` differ in only one point: `search` also needs the mark "a word ends here".

<a id="9-tree-q12-children-in-a-map"></a>

##### 1. Children in a map **T(L), S(L)**

`insert` creates missing children on the way and marks the end. `search` and `startsWith` share a helper that walks down and returns the last node, or nothing.

```javascript
// Approach: Children in a map
class TrieNode {
    constructor() { this.children = new Map(); this.end = false; }
}

class Trie {
    constructor() { this.root = new TrieNode(); }
    insert(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
            node = node.children.get(ch);
        }
        node.end = true;
    }
    walk(text) {
        let node = this.root;
        for (const ch of text) {
            node = node.children.get(ch);
            if (!node) return null;
        }
        return node;
    }
    search(word) { return this.walk(word)?.end === true; }
    startsWith(prefix) { return this.walk(prefix) !== null; }
}

const trie = new Trie();
trie.insert("apple");
console.log(trie.search("apple"));  // true
console.log(trie.search("app"));  // false
console.log(trie.startsWith("app"));  // true
trie.insert("app");
console.log(trie.search("app"));  // true

// Time Complexity: O(L) - per operation, l is the word length
// Space Complexity: O(L) - per inserted word
```

```python
# Approach: Children in a map
class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.end = True

    def walk(self, text):
        node = self.root
        for ch in text:
            node = node.children.get(ch)
            if not node:
                return None
        return node

    def search(self, word):
        node = self.walk(word)
        return node is not None and node.end

    def starts_with(self, prefix):
        return self.walk(prefix) is not None

trie = Trie()
trie.insert("apple")
print(trie.search("apple"))  # True
print(trie.search("app"))  # False
print(trie.starts_with("app"))  # True
trie.insert("app")
print(trie.search("app"))  # True

# Time Complexity: O(L) - per operation, l is the word length
# Space Complexity: O(L) - per inserted word
```

> **Interactive animation:** `code 208-q`

<a id="9-tree-q13"></a>

#### Q13. Design Add and Search Words Data Structure `Medium`

Build a dictionary with two operations. `addWord(word)` stores a word. `search(word)` returns `true` if a stored word fits. In a search, a dot `.` stands for **any one** letter.

[LeetCode 211: Design Add and Search Words Data Structure](https://leetcode.com/problems/design-add-and-search-words-data-structure/). The list calls this question "Add and Search Word".

**Examples**

```text
Example 1
Input:
["WordDictionary","addWord","addWord","addWord","search","search","search","search"]
[[],["bad"],["dad"],["mad"],["pad"],["bad"],[".ad"],["b.."]]
Output:
[null,null,null,null,false,true,true,true]
```

**Constraints**

- `1 <= word.length <= 25`
- `word` in `addWord` consists of lowercase English letters.
- `word` in `search` consist of `&#39;.&#39;` or lowercase English letters.
- There will be at most `2` dots in `word` for `search` queries.
- At most `10^4` calls will be made to `addWord` and `search`.

**How to think about it**

1. Without the dot this is the trie from the question before.
2. At a dot you do not know which way is right. So try all children, that is a small DFS.

<a id="9-tree-q13-trie-with-dfs-at-the-dots"></a>

##### 1. Trie with DFS at the dots **T(L), S(total letters)**

A normal letter has only one possible way. At a dot, continue with every child and stop at the first success.

```javascript
// Approach: Trie with DFS at the dots
class TrieNode {
    constructor() { this.children = new Map(); this.end = false; }
}

class WordDictionary {
    constructor() { this.root = new TrieNode(); }
    addWord(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
            node = node.children.get(ch);
        }
        node.end = true;
    }
    search(word, i = 0, node = this.root) {
        if (i === word.length) return node.end;
        if (word[i] === ".") {
            for (const child of node.children.values()) {
                if (this.search(word, i + 1, child)) return true;
            }
            return false;
        }
        const child = node.children.get(word[i]);
        return child !== undefined && this.search(word, i + 1, child);
    }
}

const dict = new WordDictionary();
dict.addWord("bad");
dict.addWord("dad");
dict.addWord("mad");
console.log(dict.search("pad"));  // false
console.log(dict.search("bad"));  // true
console.log(dict.search(".ad"));  // true
console.log(dict.search("b.."));  // true

// Time Complexity: O(L) - without dots; up to 26^D with D dots
// Space Complexity: O(total letters) - the trie
```

```python
# Approach: Trie with DFS at the dots
class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class WordDictionary:
    def __init__(self):
        self.root = TrieNode()

    def add_word(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.end = True

    def search(self, word, i=0, node=None):
        node = node or self.root
        if i == len(word):
            return node.end
        if word[i] == ".":
            for child in node.children.values():
                if self.search(word, i + 1, child):
                    return True
            return False
        child = node.children.get(word[i])
        return child is not None and self.search(word, i + 1, child)

words = WordDictionary()
words.add_word("bad")
words.add_word("dad")
words.add_word("mad")
print(words.search("pad"))  # False
print(words.search("bad"))  # True
print(words.search(".ad"))  # True
print(words.search("b.."))  # True

# Time Complexity: O(L) - without dots; up to 26^D with D dots
# Space Complexity: O(total letters) - the trie
```

> **Interactive animation:** `code 211-q`

<a id="9-tree-q14"></a>

#### Q14. Word Search II `Hard`

You get a board of letters and a list of words. Return all words that can be built from neighbouring cells (up, down, left, right). In one word, each cell may be used only once.

[LeetCode 212: Word Search II](https://leetcode.com/problems/word-search-ii/)

**Examples**

```text
Example 1
Input:  board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]
Output: ["eat","oath"]

Example 2
Input:  board = [["a","b"],["c","d"]], words = ["abcb"]
Output: []
```

**Constraints**

- `m == board.length`
- `n == board[i].length`
- `1 <= m, n <= 12`
- `board[i][j]` is a lowercase English letter.
- `1 <= words.length <= 3 * 10^4`
- `1 <= words[i].length <= 10`
- `words[i]` consists of lowercase English letters.
- All the strings of `words` are unique.

**How to think about it**

1. Searching each word alone, as in Word Search, walks over the same cells again and again.
2. Put all words into **one trie** and walk over the board only once. A way that is no prefix of any word is cut off at once.

<a id="9-tree-q14-one-walk-with-a-trie"></a>

##### 1. One walk with a trie **T(N * M * 3^L), S(total letters)**

Walk over the board and down the trie at the same time. A trie node that ends a word stores this word. When you find it, add it and delete it from the node, so that it is not reported twice.

```javascript
// Approach: One walk with a trie
class TrieNode {
    constructor() { this.children = new Map(); this.word = null; }
}

function findWords(board, words) {
    const root = new TrieNode();
    for (const word of words) {
        let node = root;
        for (const ch of word) {
            if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
            node = node.children.get(ch);
        }
        node.word = word;
    }
    const out = [];
    const walk = (r, c, from) => {
        const ch = board[r]?.[c];
        const node = from.children.get(ch);
        if (!node) return;
        if (node.word !== null) {
            out.push(node.word);
            node.word = null;
        }
        board[r][c] = "#";
        walk(r + 1, c, node);
        walk(r - 1, c, node);
        walk(r, c + 1, node);
        walk(r, c - 1, node);
        board[r][c] = ch;
        // nothing left below: cut this branch
        if (node.children.size === 0) from.children.delete(ch);
    };
    for (let r = 0; r < board.length; r++) {
        for (let c = 0; c < board[0].length; c++) walk(r, c, root);
    }
    return out;
}

console.log(JSON.stringify(findWords([["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]], ["oath", "pea", "eat", "rain"])));  // ["oath","eat"]
console.log(JSON.stringify(findWords([["a", "b"], ["c", "d"]], ["abcb"])));  // []

// Time Complexity: O(N * M * 3^L) - L is the longest word
// Space Complexity: O(total letters) - the trie
```

```python
# Approach: One walk with a trie
class TrieNode:
    def __init__(self):
        self.children = {}
        self.word = None

def find_words(board, words):
    root = TrieNode()
    for word in words:
        node = root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.word = word
    out = []
    def walk(r, c, before):
        if not (0 <= r < len(board) and 0 <= c < len(board[0])):
            return
        ch = board[r][c]
        node = before.children.get(ch)
        if not node:
            return
        if node.word is not None:
            out.append(node.word)
            node.word = None
        board[r][c] = "#"
        walk(r + 1, c, node)
        walk(r - 1, c, node)
        walk(r, c + 1, node)
        walk(r, c - 1, node)
        board[r][c] = ch
        # nothing left below: cut this branch
        if not node.children:
            del before.children[ch]
    for r in range(len(board)):
        for c in range(len(board[0])):
            walk(r, c, root)
    return out

print(find_words([["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]], ["oath", "pea", "eat", "rain"]))  # ['oath', 'eat']
print(find_words([["a", "b"], ["c", "d"]], ["abcb"]))  # []

# Time Complexity: O(N * M * 3^L) - L is the longest word
# Space Complexity: O(total letters) - the trie
```

> **Interactive animation:** `code 212-q`

---

<a id="10-heap"></a>

## 10. Heap

### Theory

A heap gives you the smallest (or the largest) item at once. Adding and removing takes `O(log N)`. It does not sort everything, and that is why it is fast.

1. **Top K**: keep a heap with only `k` items. The worst of them is on top and leaves first.
2. **Merge K**: the heap holds the front item of each list.
3. **Two heaps**: one for the smaller half, one for the larger half. The median is at the tops.

> **Diagram:** `dm31-minheap-tree`

<a id="10-heap-why-k-largest-uses-a-min-heap"></a>

#### Why "k largest" uses a min heap

The heap holds the `k` best items so far. A new item only has to beat the **worst** of them, so the worst must be on top.

> **Diagram:** `th-topk-heap`

```javascript
// JavaScript has no built-in heap: for a small k, a sorted array shows the same idea
function largest(nums, k) {
    const best = [];
    for (const x of nums) {
        best.push(x);
        best.sort((a, b) => a - b);
        if (best.length > k) best.shift();   // the worst one leaves
    }
    return best;
}

console.log(largest([5, 1, 9, 3, 7], 2));  // [ 7, 9 ]
```

```python
import heapq

def largest(nums, k):
    best = []
    for x in nums:
        heapq.heappush(best, x)
        if len(best) > k:
            heapq.heappop(best)              # the worst one leaves
    return sorted(best)

print(largest([5, 1, 9, 3, 7], 2))  # [7, 9]
```

<a id="10-heap-how-to-choose"></a>

#### How to choose

1. "K largest", "k closest", "most frequent": heap of size `k`, or buckets if the counts are small.
2. "Always the next smallest of several lists": heap with one item per list.
3. "Median while numbers arrive": two heaps.
4. Everything is needed in order only once: just sort.

> **Analogy** 🏥
>
> **Picture it — a waiting room**
>
> The most urgent patient goes first, no matter who came first. Nobody has to put the whole waiting room in order for that.

> **Tip**
>
> In a JavaScript interview, say that the language has no heap, and ask whether you may assume one. Know how to write a short one, as in the solutions here.

### Questions

<a id="10-heap-q1"></a>

#### Q1. Merge k Sorted Lists `Hard`

You get an array of `k` sorted linked lists. Merge all of them into one sorted list.

The list names this question twice, because it belongs to both topics. You find the samples, the constraints and both solutions, including the one with a heap, in [the topic Linked List](#6-linked-list-q4).

<a id="10-heap-q2"></a>

#### Q2. Top K Frequent Elements `Medium`

Return the `k` values that appear most often, in any order. The answer is always unique. The time must be better than `O(N log N)`.

[LeetCode 347: Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/)

**Examples**

```text
Example 1
Input:  nums = [1,1,1,2,2,3], k = 2
Output: [1,2]

Example 2
Input:  nums = [1], k = 1
Output: [1]

Example 3
Input:  nums = [1,2,1,2,1,2,3,1,3,2], k = 2
Output: [1,2]
```

**Constraints**

- `1 <= nums.length <= 10^5`
- `-10^4 <= nums[i] <= 10^4`
- `k` is in the range `[1, the number of unique elements in the array]`.
- It is guaranteed that the answer is unique.

**How to think about it**

1. Counting is easy with a map. The question is how to find the `k` largest counts without sorting everything.
2. A small heap keeps only `k` candidates. Buckets avoid comparisons completely, because a count is never larger than `n`.

<a id="10-heap-q2-heap-of-size-k"></a>

##### 1. Heap of size k **T(N log K), S(N)**

Count first. Then keep the `k` items with the highest counts in a min heap that compares counts.

```javascript
// Approach: Heap of size k
class Heap {
    constructor(less) { this.less = less; this.a = []; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a;
        let i = a.push(x) - 1;
        for (let p = (i - 1) >> 1; i > 0 && this.less(a[i], a[p]); i = p, p = (i - 1) >> 1) [a[i], a[p]] = [a[p], a[i]];
    }
    pop() {
        const a = this.a, top = a[0], last = a.pop();
        if (a.length) {
            a[0] = last;
            for (let i = 0; ; ) {
                let c = 2 * i + 1;
                if (c + 1 < a.length && this.less(a[c + 1], a[c])) c++;
                if (c >= a.length || !this.less(a[c], a[i])) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}

function topKFrequent(nums, k) {
    const count = new Map();
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
    const heap = new Heap((a, b) => a[0] < b[0]);
    for (const [x, c] of count) {
        heap.push([c, x]);
        if (heap.size > k) heap.pop();
    }
    const out = [];
    while (heap.size) out.push(heap.pop()[1]);
    return out.reverse();
}

console.log(JSON.stringify(topKFrequent([1, 1, 1, 2, 2, 3], 2)));  // [1,2]
console.log(JSON.stringify(topKFrequent([1], 1)));  // [1]
console.log(JSON.stringify(topKFrequent([1, 2, 1, 2, 1, 2, 3, 1, 3, 2], 2)));  // [2,1]

// Time Complexity: O(N log K) - one pass, then at most n heap operations
// Space Complexity: O(N) - the counters
```

```python
# Approach: Heap of size k
import heapq

def top_k_frequent(nums, k):
    count = {}
    for x in nums:
        count[x] = count.get(x, 0) + 1
    heap = []
    for x, c in count.items():
        heapq.heappush(heap, (c, x))
        if len(heap) > k:
            heapq.heappop(heap)
    out = []
    while heap:
        out.append(heapq.heappop(heap)[1])
    return out[::-1]

print(top_k_frequent([1, 1, 1, 2, 2, 3], 2))  # [1, 2]
print(top_k_frequent([1], 1))  # [1]
print(top_k_frequent([1, 2, 1, 2, 1, 2, 3, 1, 3, 2], 2))  # [2, 1]

# Time Complexity: O(N log K) - one pass, then at most n heap operations
# Space Complexity: O(N) - the counters
```

<a id="10-heap-q2-buckets-by-frequency"></a>

##### 2. Buckets by frequency **T(N), S(N)**

A frequency is at most `n`. So use the frequency as an index: bucket `f` holds all items that appear `f` times. Read the buckets from the back until you have `k` items.

```javascript
// Approach: Buckets by frequency
function topKFrequent(nums, k) {
    const count = new Map();
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
    const buckets = Array.from({ length: nums.length + 1 }, () => []);
    for (const [x, c] of count) buckets[c].push(x);
    const out = [];
    for (let f = nums.length; f > 0; f--) {
        for (const x of buckets[f]) {
            if (out.length < k) out.push(x);
        }
    }
    return out;
}

console.log(JSON.stringify(topKFrequent([1, 1, 1, 2, 2, 3], 2)));  // [1,2]
console.log(JSON.stringify(topKFrequent([1], 1)));  // [1]
console.log(JSON.stringify(topKFrequent([1, 2, 1, 2, 1, 2, 3, 1, 3, 2], 2)));  // [1,2]

// Time Complexity: O(N) - counting and one pass over the buckets
// Space Complexity: O(N) - the counters and buckets
```

```python
# Approach: Buckets by frequency
def top_k_frequent(nums, k):
    count = {}
    for x in nums:
        count[x] = count.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in count.items():
        buckets[c].append(x)
    out = []
    for f in range(len(nums), 0, -1):
        for x in buckets[f]:
            if len(out) < k:
                out.append(x)
    return out

print(top_k_frequent([1, 1, 1, 2, 2, 3], 2))  # [1, 2]
print(top_k_frequent([1], 1))  # [1]
print(top_k_frequent([1, 2, 1, 2, 1, 2, 3, 1, 3, 2], 2))  # [1, 2]

# Time Complexity: O(N) - counting and one pass over the buckets
# Space Complexity: O(N) - the counters and buckets
```

> **Interactive animation:** `code 347-q`

<a id="10-heap-q3"></a>

#### Q3. Find Median from Data Stream `Hard`

Numbers arrive one by one. `addNum(num)` adds a number, and `findMedian()` returns the median of all numbers so far. The median is the middle value of the sorted numbers, or the average of the two middle values.

[LeetCode 295: Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/)

**Examples**

```text
Example 1
Input:
["MedianFinder", "addNum", "addNum", "findMedian", "addNum", "findMedian"]
[[], [1], [2], [], [3], []]
Output:
[null, null, null, 1.5, null, 2.0]
```

**Constraints**

- `-10^5 <= num <= 10^5`
- There will be at least one element in the data structure before calling `findMedian`.
- At most `5 * 10^4` calls will be made to `addNum` and `findMedian`.

**How to think about it**

1. You never need the whole order, only the one or two values in the middle.
2. Keep the smaller half in a max heap and the larger half in a min heap. The middle is then always on top.

> **Diagram:** `dm42-two-heaps-median`

<a id="10-heap-q3-two-heaps"></a>

##### 1. Two heaps **T(log N), S(N)**

Divide the numbers into a smaller half in a **max** heap and a larger half in a **min** heap. The median is at the two tops. Push every number through both heaps, so that it lands on the right side, and let the lower half be equal in size or one larger.

```javascript
// Approach: Two heaps
class Heap {
    constructor(less) { this.less = less; this.a = []; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a;
        let i = a.push(x) - 1;
        for (let p = (i - 1) >> 1; i > 0 && this.less(a[i], a[p]); i = p, p = (i - 1) >> 1) [a[i], a[p]] = [a[p], a[i]];
    }
    pop() {
        const a = this.a, top = a[0], last = a.pop();
        if (a.length) {
            a[0] = last;
            for (let i = 0; ; ) {
                let c = 2 * i + 1;
                if (c + 1 < a.length && this.less(a[c + 1], a[c])) c++;
                if (c >= a.length || !this.less(a[c], a[i])) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}

class MedianFinder {
    constructor() {
        this.low = new Heap((a, b) => a > b);
        this.high = new Heap((a, b) => a < b);
    }
    addNum(x) {
        this.low.push(x);
        this.high.push(this.low.pop());
        if (this.high.size > this.low.size) this.low.push(this.high.pop());
    }
    findMedian() {
        if (this.low.size > this.high.size) return this.low.peek();
        return (this.low.peek() + this.high.peek()) / 2;
    }
}

const finder = new MedianFinder();
finder.addNum(1);
finder.addNum(2);
console.log(finder.findMedian());  // 1.5
finder.addNum(3);
console.log(finder.findMedian());  // 2

// Time Complexity: O(log N) - per number; the median itself takes constant time
// Space Complexity: O(N) - both heaps
```

```python
# Approach: Two heaps
import heapq

class MedianFinder:
    def __init__(self):
        self.low = []    # max heap, stored as negative numbers
        self.high = []   # min heap

    def add_num(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2

finder = MedianFinder()
finder.add_num(1)
finder.add_num(2)
print(finder.find_median())  # 1.5
finder.add_num(3)
print(finder.find_median())  # 2

# Time Complexity: O(log N) - per number; the median itself takes constant time
# Space Complexity: O(N) - both heaps
```

> **Interactive animation:** `code 295-q`

---

<a id="11-pattern-guide-and-checklists"></a>

## 11. Pattern Guide and Checklists

### Guide

Use this page for the last revision. It leads from the words in a question to the idea that solves it.

<a id="11-pattern-guide-and-checklists-from-the-constraints-to-the-time-you-need"></a>

#### From the constraints to the time you need

1. `n` up to about 20: trying all subsets is fine, `O(2^N)`.
2. `n` up to about 1,000: two loops are fine, `O(N^2)`.
3. `n` up to about 100,000: you need `O(N log N)` or `O(N)`.
4. Values up to about a billion with a yes or no question: binary search, `O(log N)`.

> **Diagram:** `dm78-complexity-growth`

<a id="11-pattern-guide-and-checklists-from-the-words-to-the-pattern"></a>

#### From the words to the pattern

1. Two sorted ends, pairs, water between walls: **Two pointers**. [3Sum](#1-array-q9), [Container With Most Water](#1-array-q10), [Valid Palindrome](#8-string-q7)
2. Have I seen this before? How often?: **Hash map or set**. [Two Sum](#1-array-q1), [Contains Duplicate](#1-array-q3), [Valid Anagram](#8-string-q4), [Group Anagrams](#8-string-q5), [Longest Consecutive Sequence](#4-graph-q5)
3. Longest or shortest contiguous part: **Sliding window**. [Longest Substring Without Repeating Characters](#8-string-q1), [Longest Repeating Character Replacement](#8-string-q2), [Minimum Window Substring](#8-string-q3)
4. Best value up to here: **One pass with a running value**. [Best Time to Buy and Sell Stock](#1-array-q2), [Maximum Subarray](#1-array-q5), [Maximum Product Subarray](#1-array-q6), [Product of Array Except Self](#1-array-q4), [Jump Game](#3-dynamic-programming-q11)
5. Sorted, rotated, or 'no no yes yes': **Binary search**. [Find Minimum in Rotated Sorted Array](#1-array-q7), [Search in Rotated Sorted Array](#1-array-q8)
6. Middle, cycle, or n-th from the end of a list: **Fast and slow pointers**. [Linked List Cycle](#6-linked-list-q2), [Remove Nth Node From End of List](#6-linked-list-q5), [Reorder List](#6-linked-list-q6)
7. The last one opened is closed first; nearest smaller value: **Stack**. [Valid Parentheses](#8-string-q6)
8. Ranges of time or numbers: **Sort the intervals**. [Insert Interval](#5-interval-q1), [Merge Intervals](#5-interval-q2), [Non-overlapping Intervals](#5-interval-q3), [Meeting Rooms](#5-interval-q4), [Meeting Rooms II](#5-interval-q5)
9. Depth, balance or path in a tree: **DFS, answers from below**. [Maximum Depth of Binary Tree](#9-tree-q1), [Binary Tree Maximum Path Sum](#9-tree-q4)
10. Row by row, fewest steps, spreading: **BFS**. [Binary Tree Level Order Traversal](#9-tree-q5)
11. Areas that belong together in a grid: **Walk through the grid**. [Number of Islands](#4-graph-q4), [Pacific Atlantic Water Flow](#4-graph-q3)
12. This before that: **Topological sort**. [Course Schedule](#4-graph-q2), [Alien Dictionary](#4-graph-q6)
13. Joining groups: **Union-find**. [Graph Valid Tree](#4-graph-q7), [Number of Connected Components in an Undirected Graph](#4-graph-q8)
14. Return all ...: **Backtracking**. [Word Search](#7-matrix-q4)
15. Number of ways, fewest, largest, is it possible: **Dynamic programming**. [Climbing Stairs](#3-dynamic-programming-q1), [Coin Change](#3-dynamic-programming-q2), [House Robber](#3-dynamic-programming-q7), [Word Break](#3-dynamic-programming-q5), [Longest Increasing Subsequence](#3-dynamic-programming-q3), [Longest Common Subsequence](#3-dynamic-programming-q4), [Unique Paths](#3-dynamic-programming-q10), [Decode Ways](#3-dynamic-programming-q9)
16. K largest, k closest, median, merge k lists: **Heap**. [Top K Frequent Elements](#10-heap-q2), [Merge k Sorted Lists](#6-linked-list-q4), [Find Median from Data Stream](#10-heap-q3)
17. Many words with common beginnings: **Trie**. [Implement Trie (Prefix Tree)](#9-tree-q12), [Design Add and Search Words Data Structure](#9-tree-q13), [Word Search II](#9-tree-q14)
18. Single bits, no plus sign: **Bit operators**. [Number of 1 Bits](#2-binary-q2), [Counting Bits](#2-binary-q3), [Missing Number](#2-binary-q4), [Reverse Bits](#2-binary-q5), [Sum of Two Integers](#2-binary-q1)

> **Diagram:** `th-pattern-chooser`

<a id="11-pattern-guide-and-checklists-a-plan-for-each-question"></a>

#### A plan for each question

1. Repeat the question in your own words. Ask about empty input, equal values and negative numbers.
2. Solve one sample by hand, and watch what you do.
3. Say the simple solution and its time.
4. Name the repeated work, and choose the pattern that removes it.
5. Write the code, and say what each part is for.
6. Follow your code line by line with a small sample. Then say time and memory.

> **Diagram:** `th-solve-steps`

<a id="11-pattern-guide-and-checklists-check-before-you-say-done"></a>

#### Check before you say "done"

1. Empty input, one item, two items.
2. All values equal, and values that are already sorted or sorted backwards.
3. The first and the last index: is every item visited, and none twice?
4. Does every loop end? Does every recursion have a base case?
5. Did you change the input, and is that allowed?

> **Tip**
>
> Repeat a question after one day, after one week and after one month. Write it again from an empty page. If you can explain **why** it works in two sentences, you know it.

> **Interview**
>
> Interviewers judge how you think, not only the final code. Speak while you work, react to hints, and say it openly when you change your plan.

---

© 2026 TechToday.
