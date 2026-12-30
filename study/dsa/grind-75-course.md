<!--
Source: grind-75-course.html
Title: Grind 75 Course | TechToday
Description: The 75 questions of the Grind 75 study plan in the original order: 8 weeks with 8 hours per week, from easy basics to hard questions, with the official LeetCode samples and constraints and animated solutions in JavaScript and Python.
Theme-color: #0b0d10
Stylesheets: dsa-study.css, ../../site-header.css
Scripts: dsa-a2z-walk.js, dsa-my-diagrams.js, dsa-study.js
Body-class: is-all is-a2z is-patterns is-grind75
Back-href: dsa-courses.html
Back-label: DSA Courses
Footer: Grind 75 Course
-->

Navigation: [TechToday](../../index.html) · [← DSA Courses](dsa-courses.html)

<a id="grind-75-course"></a>

# Grind 75

Updated on 28 Dec 2026

The standard [Grind 75 plan](https://www.techinterviewhandbook.org/grind75/) by the author of Blind 75: 75 questions in 8 weeks, with about 8 hours per week. The order is the original one, so start at the top. Each question shows its LeetCode samples and constraints, the suggested time, and tested solutions in JavaScript and Python with an animation of the real run.

<a id="table-of-contents"></a>

## Table of Contents

1. [Week 1: Easy Basics](#1-week-1-easy-basics)
2. [Week 2: Searching, Counting and Trees](#2-week-2-searching-counting-and-trees)
3. [Week 3: Windows, Intervals and BFS](#3-week-3-windows-intervals-and-bfs)
4. [Week 4: Graphs, Tries and First DP](#4-week-4-graphs-tries-and-first-dp)
5. [Week 5: Backtracking and Groups](#5-week-5-backtracking-and-groups)
6. [Week 6: Subsets, Palindromes and Matrices](#6-week-6-subsets-palindromes-and-matrices)
7. [Week 7: Combining Patterns](#7-week-7-combining-patterns)
8. [Week 8: Hard Questions](#8-week-8-hard-questions)
9. [Pattern Guide and Checklists](#9-pattern-guide-and-checklists)

---

<a id="1-week-1-easy-basics"></a>

## 1. Week 1: Easy Basics

### Theory

The first week goes through all basic structures once: array, stack, linked list, tree and grid. All questions are easy, so use the time to find a steady way of working.

1. **Remember in a map**: Two Sum. **Count letters**: Valid Anagram.
2. **Stack**: Valid Parentheses, and a queue made of two stacks.
3. **Two pointers**: Valid Palindrome. **Fast and slow**: Linked List Cycle.
4. **Recursion on trees**: Invert Binary Tree, Balanced Binary Tree, and the common ancestor in a search tree.
5. **Binary search** in its basic form, and the first walk through a **grid**: Flood Fill.

<a id="1-week-1-easy-basics-the-idea-of-the-week-remember-instead-of-searching-again"></a>

#### The idea of the week: remember instead of searching again

Many simple solutions search for the same thing in every step. A map or a set remembers it, and the inner loop disappears.

> **Diagram:** `dm81-hashset-lookup`

```javascript
function firstRepeated(items) {
    const seen = new Set();
    for (const x of items) {
        if (seen.has(x)) return x;
        seen.add(x);
    }
    return null;
}

console.log(firstRepeated(["a", "c", "b", "c", "a"]));  // c
```

```python
def first_repeated(items):
    seen = set()
    for x in items:
        if x in seen:
            return x
        seen.add(x)
    return None

print(first_repeated(["a", "c", "b", "c", "a"]))  # c
```

<a id="1-week-1-easy-basics-recursion-on-trees"></a>

#### Recursion on trees

A tree consists of a node and two smaller trees. Write the answer for the empty tree, trust the two calls, and combine their results.

> **Diagram:** `th-tree-anatomy`

> **Analogy** 🥁
>
> **Picture it — the first week of music lessons**
>
> You do not play songs yet. You learn how to hold the instrument. A steady routine now makes the hard weeks easier.

> **Tip**
>
> Give yourself about 20 minutes per question. If you have no idea by then, open the first solution, read only its text, close it, and write the code yourself.

### Questions

<a id="1-week-1-easy-basics-q1"></a>

#### Q1. Two Sum `Easy`

You get an array `nums` and a number `target`. Return the **indexes** of the two numbers that add up to `target`. Exactly one pair works, and the same item cannot be used twice. Any order of the two indexes is fine.

[LeetCode 1: Two Sum](https://leetcode.com/problems/two-sum/) · about 15 minutes · Array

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

<a id="1-week-1-easy-basics-q1-try-every-pair"></a>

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

<a id="1-week-1-easy-basics-q1-remember-what-you-have-seen"></a>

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

<a id="1-week-1-easy-basics-q2"></a>

#### Q2. Valid Parentheses `Easy`

The string contains only the brackets `()[]{}`. Return `true` if every bracket is closed by the same kind and in the right order.

[LeetCode 20: Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) · about 20 minutes · Stack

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

<a id="1-week-1-easy-basics-q2-stack-of-open-brackets"></a>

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

<a id="1-week-1-easy-basics-q3"></a>

#### Q3. Merge Two Sorted Lists `Easy`

Merge two sorted linked lists into one sorted list by relinking the existing nodes. Return its head.

[LeetCode 21: Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) · about 20 minutes · Linked list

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

<a id="1-week-1-easy-basics-q3-dummy-node-and-tail"></a>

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

<a id="1-week-1-easy-basics-q4"></a>

#### Q4. Best Time to Buy and Sell Stock `Easy`

`prices[i]` is the price of a stock on day `i`. Buy on one day and sell on a **later** day. Return the largest possible profit, or `0` if no trade makes money.

[LeetCode 121: Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) · about 20 minutes · Array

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

<a id="1-week-1-easy-basics-q4-try-every-pair-of-days"></a>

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

<a id="1-week-1-easy-basics-q4-cheapest-price-so-far"></a>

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

<a id="1-week-1-easy-basics-q5"></a>

#### Q5. Valid Palindrome `Easy`

Look only at letters and digits, and ignore upper and lower case. Return `true` if the text reads the same from both sides.

[LeetCode 125: Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) · about 15 minutes · String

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

<a id="1-week-1-easy-basics-q5-clean-and-reverse"></a>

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

<a id="1-week-1-easy-basics-q5-two-pointers"></a>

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

<a id="1-week-1-easy-basics-q6"></a>

#### Q6. Invert Binary Tree `Easy`

Mirror a binary tree: at every node, the left and the right child change places. Return the root.

[LeetCode 226: Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/) · about 15 minutes · Binary tree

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

<a id="1-week-1-easy-basics-q6-recursion"></a>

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

<a id="1-week-1-easy-basics-q6-with-your-own-stack"></a>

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

<a id="1-week-1-easy-basics-q7"></a>

#### Q7. Valid Anagram `Easy`

Return `true` if `t` is an **anagram** of `s`: it uses exactly the same letters, each the same number of times.

[LeetCode 242: Valid Anagram](https://leetcode.com/problems/valid-anagram/) · about 15 minutes · String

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

<a id="1-week-1-easy-basics-q7-sort-both-strings"></a>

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

<a id="1-week-1-easy-basics-q7-count-up-and-down"></a>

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

<a id="1-week-1-easy-basics-q8"></a>

#### Q8. Binary Search `Easy`

`nums` is sorted in rising order and all values are different. Return the index of `target`, or `-1` if it is missing. The time must be `O(log N)`.

[LeetCode 704: Binary Search](https://leetcode.com/problems/binary-search/) · about 15 minutes · Binary search

**Examples**

```text
Example 1
Input:  nums = [-1,0,3,5,9,12], target = 9
Output: 4

Example 2
Input:  nums = [-1,0,3,5,9,12], target = 2
Output: -1
```

**Constraints**

- `1 <= nums.length <= 10^4`
- `-10^4 < nums[i], target < 10^4`
- All the integers in `nums` are unique.
- `nums` is sorted in ascending order.

**How to think about it**

1. Compare with the middle, and one half of the range is impossible.
2. Keep one meaning for the borders. Here both `low` and `high` can still be the answer, so the loop runs while `low <= high`.

> **Diagram:** `dm86-binary-search-halving`

<a id="1-week-1-easy-basics-q8-iterative"></a>

##### 1. Iterative **T(log N), S(1)**

Compare with the middle. If the target is larger, everything up to the middle is too small. If it is smaller, everything from the middle on is too large.

```javascript
// Approach: Iterative
function search(nums, target) {
    let low = 0, high = nums.length - 1;
    while (low <= high) {
        const mid = low + Math.floor((high - low) / 2);
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

console.log(search([-1, 0, 3, 5, 9, 12], 9));  // 4
console.log(search([-1, 0, 3, 5, 9, 12], 2));  // -1

// Time Complexity: O(log N) - the space halves in every step
// Space Complexity: O(1) - two borders
```

```python
# Approach: Iterative
def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(search([-1, 0, 3, 5, 9, 12], 9))  # 4
print(search([-1, 0, 3, 5, 9, 12], 2))  # -1

# Time Complexity: O(log N) - the space halves in every step
# Space Complexity: O(1) - two borders
```

<a id="1-week-1-easy-basics-q8-recursive"></a>

##### 2. Recursive **T(log N), S(log N)**

The borders become parameters. An empty space is the base case.

```javascript
// Approach: Recursive
function search(nums, target, low = 0, high = nums.length - 1) {
    if (low > high) return -1;
    const mid = low + Math.floor((high - low) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) return search(nums, target, mid + 1, high);
    return search(nums, target, low, mid - 1);
}

console.log(search([-1, 0, 3, 5, 9, 12], 9));  // 4
console.log(search([-1, 0, 3, 5, 9, 12], 2));  // -1

// Time Complexity: O(log N) - the space halves in every call
// Space Complexity: O(log N) - one waiting call per step
```

```python
# Approach: Recursive
def search(nums, target, low=0, high=None):
    if high is None:
        high = len(nums) - 1
    if low > high:
        return -1
    mid = low + (high - low) // 2
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        return search(nums, target, mid + 1, high)
    return search(nums, target, low, mid - 1)

print(search([-1, 0, 3, 5, 9, 12], 9))  # 4
print(search([-1, 0, 3, 5, 9, 12], 2))  # -1

# Time Complexity: O(log N) - the space halves in every call
# Space Complexity: O(log N) - one waiting call per step
```

> **Interactive animation:** `code 704-q`

<a id="1-week-1-easy-basics-q9"></a>

#### Q9. Flood Fill `Easy`

`image` is a grid of colours. Start at the pixel `(sr, sc)` and give it the new `color`. Do the same for all pixels that are connected to it (up, down, left, right) and have the **same original** colour. Return the image.

[LeetCode 733: Flood Fill](https://leetcode.com/problems/flood-fill/) · about 20 minutes · Graph

**Examples**

```text
Example 1
Input:  image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2
Output: [[2,2,2],[2,2,0],[2,0,1]]

Example 2
Input:  image = [[0,0,0],[0,0,0]], sr = 0, sc = 0, color = 0
Output: [[0,0,0],[0,0,0]]
```

**Constraints**

- `m == image.length`
- `n == image[i].length`
- `1 <= m, n <= 50`
- `0 <= image[i][j], color < 2^16`
- `0 <= sr < m`
- `0 <= sc < n`

**How to think about it**

1. That is the paint bucket of a drawing program, and a simple walk through a grid.
2. The new colour also marks the visited pixels, except when it equals the old one.

> **Diagram:** `th-grid-flood`

<a id="1-week-1-easy-basics-q9-repaint-and-spread"></a>

##### 1. Repaint and spread **T(N * M), S(N * M)**

Remember the old colour, repaint the cell, and spread to neighbours that still have the old colour. If the new colour equals the old one, stop at once, or the walk never ends.

```javascript
// Approach: Repaint and spread
function floodFill(image, sr, sc, color) {
    const old = image[sr][sc];
    if (old === color) return image;
    const paint = (r, c) => {
        if (image[r]?.[c] !== old) return;
        image[r][c] = color;
        paint(r + 1, c);
        paint(r - 1, c);
        paint(r, c + 1);
        paint(r, c - 1);
    };
    paint(sr, sc);
    return image;
}

console.log(JSON.stringify(floodFill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2)));  // [[2,2,2],[2,2,0],[2,0,1]]
console.log(JSON.stringify(floodFill([[0, 0, 0], [0, 0, 0]], 0, 0, 0)));  // [[0,0,0],[0,0,0]]

// Time Complexity: O(N * M) - every cell is painted at most once
// Space Complexity: O(N * M) - the call stack in the worst case
```

```python
# Approach: Repaint and spread
def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image

    def paint(r, c):
        if not (0 <= r < len(image) and 0 <= c < len(image[0])) or image[r][c] != old:
            return
        image[r][c] = color
        paint(r + 1, c)
        paint(r - 1, c)
        paint(r, c + 1)
        paint(r, c - 1)

    paint(sr, sc)
    return image

print(flood_fill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2))  # [[2, 2, 2], [2, 2, 0], [2, 0, 1]]
print(flood_fill([[0, 0, 0], [0, 0, 0]], 0, 0, 0))  # [[0, 0, 0], [0, 0, 0]]

# Time Complexity: O(N * M) - every cell is painted at most once
# Space Complexity: O(N * M) - the call stack in the worst case
```

> **Interactive animation:** `code 733-q`

<a id="1-week-1-easy-basics-q10"></a>

#### Q10. Lowest Common Ancestor of a Binary Search Tree `Medium`

Return the lowest common ancestor of `p` and `q` in a binary search tree: the deepest node that has both below it. A node counts as below itself. LeetCode passes the two nodes and expects a node; here their values are enough, because all values are different.

[LeetCode 235: Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/) · about 20 minutes · Binary search tree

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

> **Diagram:** `th-bst-search`

<a id="1-week-1-easy-basics-q10-first-node-where-they-separate"></a>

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

<a id="1-week-1-easy-basics-q11"></a>

#### Q11. Balanced Binary Tree `Easy`

Return `true` if the tree is balanced: at **every** node the heights of the two subtrees differ by at most `1`.

[LeetCode 110: Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/) · about 15 minutes · Binary tree

**Examples**

```text
Example 1
Input:  root = [3,9,20,null,null,15,7]
Output: true

Example 2
Input:  root = [1,2,2,3,3,null,null,4,4]
Output: false

Example 3
Input:  root = []
Output: true
```

**Constraints**

- The number of nodes in the tree is in the range `[0, 5000]`.
- `-10^4 <= Node.val <= 10^4`

**How to think about it**

1. If you calculate the height again at each node, the same nodes are visited many times.
2. One walk from the bottom up can return the height and the bad news together.

> **Diagram:** `dm20-bst-balanced-vs-skewed`

<a id="1-week-1-easy-basics-q11-height-with-an-alarm-value"></a>

##### 1. Height with an alarm value **T(N), S(H)**

Return the height, but use `-1` as an alarm: "something below me is not balanced". An alarm goes straight up to the root. So the height and the check need only one traversal.

```javascript
// Approach: Height with an alarm value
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

function isBalanced(root) {
    const height = (node) => {
        if (!node) return 0;
        const left = height(node.left);
        if (left === -1) return -1;
        const right = height(node.right);
        if (right === -1 || Math.abs(left - right) > 1) return -1;
        return 1 + Math.max(left, right);
    };
    return height(root) !== -1;
}

console.log(isBalanced(toTree([3, 9, 20, null, null, 15, 7])));  // true
console.log(isBalanced(toTree([1, 2, 2, 3, 3, null, null, 4, 4])));  // false
console.log(isBalanced(toTree([])));  // true

// Time Complexity: O(N) - every node is visited once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: Height with an alarm value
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

def is_balanced(root):
    def height(node):
        if not node:
            return 0
        left = height(node.left)
        if left == -1:
            return -1
        right = height(node.right)
        if right == -1 or abs(left - right) > 1:
            return -1
        return 1 + max(left, right)

    return height(root) != -1

print(is_balanced(to_tree([3, 9, 20, None, None, 15, 7])))  # True
print(is_balanced(to_tree([1, 2, 2, 3, 3, None, None, 4, 4])))  # False
print(is_balanced(to_tree([])))  # True

# Time Complexity: O(N) - every node is visited once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 110-q`

<a id="1-week-1-easy-basics-q12"></a>

#### Q12. Linked List Cycle `Easy`

Return `true` if the list contains a **loop**, so that you could follow `next` forever. In the samples, `pos` is the index of the node that the last node points to, and `-1` means no loop. Your function does not get `pos`.

[LeetCode 141: Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) · about 20 minutes · Linked list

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

<a id="1-week-1-easy-basics-q12-remember-the-visited-nodes"></a>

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

<a id="1-week-1-easy-basics-q12-fast-and-slow-pointers"></a>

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

<a id="1-week-1-easy-basics-q13"></a>

#### Q13. Implement Queue using Stacks `Easy`

Build a queue (first in, first out) that uses only two stacks inside. It needs `push(x)`, `pop()`, `peek()` and `empty()`.

[LeetCode 232: Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/) · about 20 minutes · Stack

**Examples**

```text
Example 1
Input:
["MyQueue", "push", "push", "peek", "pop", "empty"]
[[], [1], [2], [], [], []]
Output:
[null, null, null, 1, 1, false]
```

**Constraints**

- `1 <= x <= 9`
- At most `100` calls will be made to `push`, `pop`, `peek`, and `empty`.
- All the calls to `pop` and `peek` are valid.

**How to think about it**

1. One stack turns the order around. A second stack turns it back.
2. Do not move the items for each operation. Move them only when the output stack is empty.

<a id="1-week-1-easy-basics-q13-pour-only-when-needed"></a>

##### 1. Pour only when needed **T(1), S(N)**

New items go to the stack `input`. To remove, take from the stack `output`. If `output` is empty, pour everything from `input` into it: pouring turns the order around, so the oldest item is on top.

```javascript
// Approach: Pour only when needed
class MyQueue {
    constructor() { this.input = []; this.output = []; }
    push(x) { this.input.push(x); }
    pour() {
        if (this.output.length > 0) return;
        while (this.input.length > 0) this.output.push(this.input.pop());
    }
    pop() {
        this.pour();
        return this.output.pop();
    }
    peek() {
        this.pour();
        return this.output[this.output.length - 1];
    }
    empty() { return this.input.length + this.output.length === 0; }
}

const queue = new MyQueue();
queue.push(1);
queue.push(2);
console.log(queue.peek());  // 1
console.log(queue.pop());  // 1
console.log(queue.empty());  // false

// Time Complexity: O(1) - on average, each item is moved once
// Space Complexity: O(N) - all items
```

```python
# Approach: Pour only when needed
class MyQueue:
    def __init__(self):
        self.input = []
        self.output = []

    def push(self, x):
        self.input.append(x)

    def pour(self):
        if self.output:
            return
        while self.input:
            self.output.append(self.input.pop())

    def pop(self):
        self.pour()
        return self.output.pop()

    def peek(self):
        self.pour()
        return self.output[-1]

    def empty(self):
        return not self.input and not self.output

queue = MyQueue()
queue.push(1)
queue.push(2)
print(queue.peek())  # 1
print(queue.pop())  # 1
print(queue.empty())  # False

# Time Complexity: O(1) - on average, each item is moved once
# Space Complexity: O(N) - all items
```

> **Interactive animation:** `code 232-q`

---

<a id="2-week-2-searching-counting-and-trees"></a>

## 2. Week 2: Searching, Counting and Trees

### Theory

Again easy questions, but now with one small twist each. Most of them are a pattern from week 1 in a new form.

1. **First true**: First Bad Version is the most useful form of binary search.
2. **Counting**: Ransom Note, Longest Palindrome, Majority Element, Contains Duplicate.
3. **First dynamic programming**: Climbing Stairs, and Maximum Subarray as the first medium question.
4. **Lists**: turn the links around, and find the middle.
5. **Trees**: depth and diameter come from below.

<a id="2-week-2-searching-counting-and-trees-the-idea-of-the-week-the-first-true"></a>

#### The idea of the week: the first true

If the answers look like `no no no yes yes`, binary search finds the first `yes`. When the middle says yes, keep it. When it says no, go behind it.

> **Diagram:** `th-first-true`

```javascript
function firstTrue(low, high, test) {
    while (low < high) {
        const mid = low + Math.floor((high - low) / 2);
        if (test(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}

console.log(firstTrue(1, 100, (x) => x * x >= 50));  // 8
```

```python
def first_true(low, high, test):
    while low < high:
        mid = (low + high) // 2
        if test(mid):
            high = mid
        else:
            low = mid + 1
    return low

print(first_true(1, 100, lambda x: x * x >= 50))  # 8
```

<a id="2-week-2-searching-counting-and-trees-turning-a-list-around"></a>

#### Turning a list around

> **Diagram:** `th-reverse-list`

> **Analogy** 📖
>
> **Picture it — a dictionary**
>
> You do not read it from the first page. You open it in the middle and throw away the half that cannot contain the word.

> **Warning**
>
> Do not mix two styles of binary search. With `high = mid` the loop runs while `low < high`. With `high = mid - 1` it runs while `low <= high`.

### Questions

<a id="2-week-2-searching-counting-and-trees-q1"></a>

#### Q1. First Bad Version `Easy`

Versions `1` to `n` were released one after the other. From some version on, all of them are bad. The function `isBadVersion(version)` tells you whether one version is bad. Find the **first** bad version with as few calls as possible.

[LeetCode 278: First Bad Version](https://leetcode.com/problems/first-bad-version/) · about 20 minutes · Binary search

**Examples**

```text
Example 1
Input:  n = 5, bad = 4
Output: 4

Example 2
Input:  n = 1, bad = 1
Output: 1
```

**Constraints**

- `1 <= bad <= n <= 2^31 - 1`

**How to think about it**

1. The answers look like `good good good bad bad`. You search the first `bad`.
2. This "first true" pattern is the most useful form of binary search.

<a id="2-week-2-searching-counting-and-trees-q1-first-true"></a>

##### 1. First true **T(log N), S(1)**

If the middle version is bad, it could be the first one, so keep it: `high = mid`. If it is good, the answer lies behind it: `low = mid + 1`. The borders meet at the first bad version.

```javascript
// Approach: First true
const makeApi = (bad) => (version) => version >= bad;

function firstBadVersion(n, isBadVersion) {
    let low = 1, high = n;
    while (low < high) {
        const mid = low + Math.floor((high - low) / 2);
        if (isBadVersion(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}

console.log(firstBadVersion(5, makeApi(4)));  // 4
console.log(firstBadVersion(1, makeApi(1)));  // 1

// Time Complexity: O(log N) - half of the range each time
// Space Complexity: O(1) - two numbers
```

```python
# Approach: First true
def make_api(bad):
    return lambda version: version >= bad

def first_bad_version(n, is_bad_version):
    low, high = 1, n
    while low < high:
        mid = (low + high) // 2
        if is_bad_version(mid):
            high = mid
        else:
            low = mid + 1
    return low

print(first_bad_version(5, make_api(4)))  # 4
print(first_bad_version(1, make_api(1)))  # 1

# Time Complexity: O(log N) - half of the range each time
# Space Complexity: O(1) - two numbers
```

> **Warning**
>
> With `high = mid`, the loop must run while `low < high`. With `low <= high` it would never end.

> **Interactive animation:** `code 278-q`

<a id="2-week-2-searching-counting-and-trees-q2"></a>

#### Q2. Ransom Note `Easy`

Return `true` if `ransomNote` can be written with the letters of `magazine`. Each letter of the magazine can be used only once.

[LeetCode 383: Ransom Note](https://leetcode.com/problems/ransom-note/) · about 15 minutes · Hash table

**Examples**

```text
Example 1
Input:  ransomNote = "a", magazine = "b"
Output: false

Example 2
Input:  ransomNote = "aa", magazine = "ab"
Output: false

Example 3
Input:  ransomNote = "aa", magazine = "aab"
Output: true
```

**Constraints**

- `1 <= ransomNote.length, magazine.length <= 10^5`
- `ransomNote` and `magazine` consist of lowercase English letters.

**How to think about it**

1. The order does not matter, only how many of each letter there are.
2. So this is Valid Anagram, but letters may be left over.

> **Diagram:** `dm82-hashmap-frequency`

<a id="2-week-2-searching-counting-and-trees-q2-count-the-letters"></a>

##### 1. Count the letters **T(N + M), S(1)**

Count the letters of the magazine. Then use one up for each letter of the note. If a counter is already `0`, the note is impossible.

```javascript
// Approach: Count the letters
function canConstruct(ransomNote, magazine) {
    const count = new Map();
    for (const ch of magazine) count.set(ch, (count.get(ch) ?? 0) + 1);
    for (const ch of ransomNote) {
        const left = count.get(ch) ?? 0;
        if (left === 0) return false;
        count.set(ch, left - 1);
    }
    return true;
}

console.log(canConstruct("a", "b"));  // false
console.log(canConstruct("aa", "ab"));  // false
console.log(canConstruct("aa", "aab"));  // true

// Time Complexity: O(N + M) - each letter once
// Space Complexity: O(1) - at most 26 counters
```

```python
# Approach: Count the letters
def can_construct(ransom_note, magazine):
    count = {}
    for ch in magazine:
        count[ch] = count.get(ch, 0) + 1
    for ch in ransom_note:
        left = count.get(ch, 0)
        if left == 0:
            return False
        count[ch] = left - 1
    return True

print(can_construct("a", "b"))  # False
print(can_construct("aa", "ab"))  # False
print(can_construct("aa", "aab"))  # True

# Time Complexity: O(N + M) - each letter once
# Space Complexity: O(1) - at most 26 counters
```

> **Interactive animation:** `code 383-q`

<a id="2-week-2-searching-counting-and-trees-q3"></a>

#### Q3. Climbing Stairs `Easy`

You climb a staircase with `n` steps and take 1 or 2 steps at a time. Return the number of different ways to reach the top.

[LeetCode 70: Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) · about 20 minutes · Dynamic programming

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

<a id="2-week-2-searching-counting-and-trees-q3-recursion-with-memory"></a>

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

<a id="2-week-2-searching-counting-and-trees-q3-two-variables"></a>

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

<a id="2-week-2-searching-counting-and-trees-q4"></a>

#### Q4. Longest Palindrome `Easy`

Return the length of the longest palindrome that can be **built** from the letters of `s`. You may put them in any order. Upper and lower case letters are different.

[LeetCode 409: Longest Palindrome](https://leetcode.com/problems/longest-palindrome/) · about 20 minutes · String

**Examples**

```text
Example 1
Input:  s = "abccccdd"
Output: 7

Example 2
Input:  s = "a"
Output: 1
```

**Constraints**

- `1 <= s.length <= 2000`
- `s` consists of lowercase and/or uppercase English letters only.

**How to think about it**

1. A palindrome is symmetric, so every letter needs a partner on the other side.
2. Only one letter may stand alone, exactly in the middle.

<a id="2-week-2-searching-counting-and-trees-q4-collect-pairs"></a>

##### 1. Collect pairs **T(N), S(1)**

Keep the letters without a partner in a set. When a letter is already there, you have a pair: count `2` and take it out. If any letter is left at the end, one of them can be the middle.

```javascript
// Approach: Collect pairs
function longestPalindrome(s) {
    const single = new Set();
    let length = 0;
    for (const ch of s) {
        if (single.has(ch)) {
            single.delete(ch);
            length += 2;
        } else {
            single.add(ch);
        }
    }
    return single.size > 0 ? length + 1 : length;
}

console.log(longestPalindrome("abccccdd"));  // 7
console.log(longestPalindrome("a"));  // 1

// Time Complexity: O(N) - each letter once
// Space Complexity: O(1) - at most 52 letters in the set
```

```python
# Approach: Collect pairs
def longest_palindrome(s):
    single = set()
    length = 0
    for ch in s:
        if ch in single:
            single.remove(ch)
            length += 2
        else:
            single.add(ch)
    return length + 1 if single else length

print(longest_palindrome("abccccdd"))  # 7
print(longest_palindrome("a"))  # 1

# Time Complexity: O(N) - each letter once
# Space Complexity: O(1) - at most 52 letters in the set
```

> **Interactive animation:** `code 409-q`

<a id="2-week-2-searching-counting-and-trees-q5"></a>

#### Q5. Reverse Linked List `Easy`

Reverse a singly linked list and return its new head.

[LeetCode 206: Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) · about 20 minutes · Linked list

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

<a id="2-week-2-searching-counting-and-trees-q5-turn-the-links-one-by-one"></a>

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

<a id="2-week-2-searching-counting-and-trees-q5-recursive"></a>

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

<a id="2-week-2-searching-counting-and-trees-q6"></a>

#### Q6. Majority Element `Easy`

Return the value that appears **more than** `n / 2` times. It always exists.

[LeetCode 169: Majority Element](https://leetcode.com/problems/majority-element/) · about 20 minutes · Array

**Examples**

```text
Example 1
Input:  nums = [3,2,3]
Output: 3

Example 2
Input:  nums = [2,2,1,1,1,2,2]
Output: 2
```

**Constraints**

- `n == nums.length`
- `1 <= n <= 5 * 10^4`
- `-10^9 <= nums[i] <= 10^9`
- The input is generated such that a majority element will exist in the array.

**How to think about it**

1. Counting in a map is the direct way.
2. The follow-up asks for constant memory. Then use the fact that the majority cannot be cancelled by all the others together.

> **Diagram:** `th-voting`

<a id="2-week-2-searching-counting-and-trees-q6-count-in-a-map"></a>

##### 1. Count in a map **T(N), S(N)**

Count, and return as soon as one counter passes half of the length.

```javascript
// Approach: Count in a map
function majorityElement(nums) {
    const count = new Map();
    for (const x of nums) {
        const c = (count.get(x) ?? 0) + 1;
        if (c > nums.length / 2) return x;
        count.set(x, c);
    }
    return -1;
}

console.log(majorityElement([3, 2, 3]));  // 3
console.log(majorityElement([2, 2, 1, 1, 1, 2, 2]));  // 2

// Time Complexity: O(N) - one pass
// Space Complexity: O(N) - one entry per different value
```

```python
# Approach: Count in a map
def majority_element(nums):
    count = {}
    for x in nums:
        c = count.get(x, 0) + 1
        if c > len(nums) / 2:
            return x
        count[x] = c
    return -1

print(majority_element([3, 2, 3]))  # 3
print(majority_element([2, 2, 1, 1, 1, 2, 2]))  # 2

# Time Complexity: O(N) - one pass
# Space Complexity: O(N) - one entry per different value
```

<a id="2-week-2-searching-counting-and-trees-q6-moore-s-voting"></a>

##### 2. Moore's voting **T(N), S(1)**

Let two different items cancel each other. The majority has more items than all others together, so it cannot be cancelled completely. Keep a candidate and its lead; when the lead is `0`, the next item becomes the candidate.

```javascript
// Approach: Moore's voting
function majorityElement(nums) {
    let candidate = null, lead = 0;
    for (const x of nums) {
        if (lead === 0) candidate = x;
        lead += x === candidate ? 1 : -1;
    }
    return candidate;
}

console.log(majorityElement([3, 2, 3]));  // 3
console.log(majorityElement([2, 2, 1, 1, 1, 2, 2]));  // 2

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - one candidate and one counter
```

```python
# Approach: Moore's voting
def majority_element(nums):
    candidate, lead = None, 0
    for x in nums:
        if lead == 0:
            candidate = x
        lead += 1 if x == candidate else -1
    return candidate

print(majority_element([3, 2, 3]))  # 3
print(majority_element([2, 2, 1, 1, 1, 2, 2]))  # 2

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - one candidate and one counter
```

> **Warning**
>
> If a majority is **not** guaranteed, count the candidate in a second pass. The voting always ends with some candidate, even if there is no majority.

> **Interactive animation:** `code 169-q`

<a id="2-week-2-searching-counting-and-trees-q7"></a>

#### Q7. Add Binary `Medium`

`a` and `b` are binary numbers, written as strings. Return their sum as a binary string.

[LeetCode 67: Add Binary](https://leetcode.com/problems/add-binary/) · about 15 minutes · Binary

**Examples**

```text
Example 1
Input:  a = "11", b = "1"
Output: "100"

Example 2
Input:  a = "1010", b = "1011"
Output: "10101"
```

**Constraints**

- `1 <= a.length, b.length <= 10^4`
- `a` and `b` consist only of `&#39;0&#39;` or `&#39;1&#39;` characters.
- Each string does not contain leading zeros except for the zero itself.

**How to think about it**

1. Add like on paper: from the right end to the left, with a carry.
2. Do not convert the whole text into a number, because it may be up to 10,000 digits long.

> **Diagram:** `dm07-binary-base2`

<a id="2-week-2-searching-counting-and-trees-q7-add-from-the-right"></a>

##### 1. Add from the right **T(N + M), S(N + M)**

In each step add the carry and one digit of each text, if there is one. The last bit of the sum goes to the answer, the rest is the new carry.

```javascript
// Approach: Add from the right
function addBinary(a, b) {
    const out = [];
    let i = a.length - 1, j = b.length - 1, carry = 0;
    while (i >= 0 || j >= 0 || carry > 0) {
        let sum = carry;
        if (i >= 0) sum += Number(a[i--]);
        if (j >= 0) sum += Number(b[j--]);
        out.push(sum % 2);
        carry = sum >> 1;
    }
    return out.reverse().join("");
}

console.log(addBinary("11", "1"));  // 100
console.log(addBinary("1010", "1011"));  // 10101

// Time Complexity: O(N + M) - each digit once
// Space Complexity: O(N + M) - the answer
```

```python
# Approach: Add from the right
def add_binary(a, b):
    out = []
    i, j, carry = len(a) - 1, len(b) - 1, 0
    while i >= 0 or j >= 0 or carry > 0:
        total = carry
        if i >= 0:
            total += int(a[i])
            i -= 1
        if j >= 0:
            total += int(b[j])
            j -= 1
        out.append(str(total % 2))
        carry = total // 2
    return "".join(reversed(out))

print(add_binary("11", "1"))  # 100
print(add_binary("1010", "1011"))  # 10101

# Time Complexity: O(N + M) - each digit once
# Space Complexity: O(N + M) - the answer
```

> **Interactive animation:** `code 67-q`

<a id="2-week-2-searching-counting-and-trees-q8"></a>

#### Q8. Diameter of Binary Tree `Easy`

Return the number of **edges** on the longest path between any two nodes of the tree. The path does not have to pass through the root.

[LeetCode 543: Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/) · about 30 minutes · Binary tree

**Examples**

```text
Example 1
Input:  root = [1,2,3,4,5]
Output: 3

Example 2
Input:  root = [1,2]
Output: 1
```

**Constraints**

- The number of nodes in the tree is in the range `[1, 10^4]`.
- `-100 <= Node.val <= 100`

**How to think about it**

1. Every path has one highest node. There it joins the deepest way on the left and the deepest way on the right.
2. So calculate the heights, and check this sum at every node.

> **Diagram:** `th-tree-answers-up`

<a id="2-week-2-searching-counting-and-trees-q8-height-on-the-way-up"></a>

##### 1. Height on the way up **T(N), S(H)**

Every path has a highest node. The longest path with this top is the left height plus the right height. So calculate the heights in postorder and compare this sum with the best at every node.

```javascript
// Approach: Height on the way up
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

function diameterOfBinaryTree(root) {
    let best = 0;
    const height = (node) => {
        if (!node) return 0;
        const left = height(node.left);
        const right = height(node.right);
        best = Math.max(best, left + right);
        return 1 + Math.max(left, right);
    };
    height(root);
    return best;
}

console.log(diameterOfBinaryTree(toTree([1, 2, 3, 4, 5])));  // 3
console.log(diameterOfBinaryTree(toTree([1, 2])));  // 1

// Time Complexity: O(N) - every node is visited once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: Height on the way up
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

def diameter_of_binary_tree(root):
    best = 0

    def height(node):
        nonlocal best
        if not node:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)

    height(root)
    return best

print(diameter_of_binary_tree(to_tree([1, 2, 3, 4, 5])))  # 3
print(diameter_of_binary_tree(to_tree([1, 2])))  # 1

# Time Complexity: O(N) - every node is visited once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 543-q`

<a id="2-week-2-searching-counting-and-trees-q9"></a>

#### Q9. Middle of the Linked List `Easy`

Return the middle node of a linked list. If there are two middle nodes, return the **second** one. The samples show the list from this node on.

[LeetCode 876: Middle of the Linked List](https://leetcode.com/problems/middle-of-the-linked-list/) · about 20 minutes · Linked list

**Examples**

```text
Example 1
Input:  head = [1,2,3,4,5]
Output: [3,4,5]

Example 2
Input:  head = [1,2,3,4,5,6]
Output: [4,5,6]
```

**Constraints**

- The number of nodes in the list is in the range `[1, 100]`.
- `1 <= Node.val <= 100`

**How to think about it**

1. You do not know the length before the end.
2. Two pointers find the middle in one pass: one of them walks twice as fast.

> **Diagram:** `dm89-fast-slow-middle`

<a id="2-week-2-searching-counting-and-trees-q9-fast-and-slow"></a>

##### 1. Fast and slow **T(N), S(1)**

`fast` moves twice as far in the same time. When it cannot move any more, `slow` is in the middle.

```javascript
// Approach: Fast and slow
class ListNode {
    constructor(val, next = null) { this.val = val; this.next = next; }
}
const toList = (values) => values.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

function middleNode(head) {
    let slow = head, fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

console.log(JSON.stringify(toArray(middleNode(toList([1, 2, 3, 4, 5])))));  // [3,4,5]
console.log(JSON.stringify(toArray(middleNode(toList([1, 2, 3, 4, 5, 6])))));  // [4,5,6]

// Time Complexity: O(N) - half a walk for slow
// Space Complexity: O(1) - two references
```

```python
# Approach: Fast and slow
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

def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow

print(to_array(middle_node(to_list([1, 2, 3, 4, 5]))))  # [3, 4, 5]
print(to_array(middle_node(to_list([1, 2, 3, 4, 5, 6]))))  # [4, 5, 6]

# Time Complexity: O(N) - half a walk for slow
# Space Complexity: O(1) - two references
```

> **Interactive animation:** `code 876-q`

<a id="2-week-2-searching-counting-and-trees-q10"></a>

#### Q10. Maximum Depth of Binary Tree `Easy`

Return the number of nodes on the longest way from the root down to a leaf.

[LeetCode 104: Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/) · about 15 minutes · Binary tree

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

<a id="2-week-2-searching-counting-and-trees-q10-one-more-than-the-deeper-child"></a>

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

<a id="2-week-2-searching-counting-and-trees-q11"></a>

#### Q11. Contains Duplicate `Easy`

Return `true` if any value appears **at least twice** in the array, and `false` if all values are different.

[LeetCode 217: Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) · about 15 minutes · Array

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

<a id="2-week-2-searching-counting-and-trees-q11-sort-and-compare-neighbours"></a>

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

<a id="2-week-2-searching-counting-and-trees-q11-remember-the-values-in-a-set"></a>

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

<a id="2-week-2-searching-counting-and-trees-q12"></a>

#### Q12. Maximum Subarray `Medium`

Return the largest sum of a **contiguous** part of the array. The part must contain at least one number.

[LeetCode 53: Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) · about 20 minutes · Dynamic programming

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

> **Diagram:** `dm11-kadane-step`

<a id="2-week-2-searching-counting-and-trees-q12-all-subarrays"></a>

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

<a id="2-week-2-searching-counting-and-trees-q12-drop-a-negative-sum"></a>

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

---

<a id="3-week-3-windows-intervals-and-bfs"></a>

## 3. Week 3: Windows, Intervals and BFS

### Theory

From this week on, most questions are medium. New are the sliding window, intervals, and BFS on trees and grids.

1. **Sliding window**: Longest Substring Without Repeating Characters.
2. **Intervals**: Insert Interval works with "before, overlapping, after".
3. **BFS**: Binary Tree Level Order Traversal, and 01 Matrix with many starts at once.
4. **Heap**: K Closest Points to Origin.
5. **Sort and two pointers**: 3Sum.
6. **Graph with a map**: Clone Graph. **Stack**: Evaluate Reverse Polish Notation.

<a id="3-week-3-windows-intervals-and-bfs-the-idea-of-the-week-the-window"></a>

#### The idea of the week: the window

> **Diagram:** `th-variable-window`

1. Take in the character on the right.
2. While the window breaks the rule, remove characters on the left.
3. Compare the valid window with the best one.

<a id="3-week-3-windows-intervals-and-bfs-many-starts-at-once"></a>

#### Many starts at once

If you search the distance to the **nearest** of many cells, put all of them into the queue at the beginning. The wave then arrives everywhere first from the nearest one.

> **Diagram:** `dm70-multisource-bfs`

```javascript
function distances(length, starts) {
    const dist = Array(length).fill(-1), queue = [...starts];
    for (const s of starts) dist[s] = 0;
    for (const at of queue) {
        for (const next of [at - 1, at + 1]) {
            if (dist[next] === -1) {
                dist[next] = dist[at] + 1;
                queue.push(next);
            }
        }
    }
    return dist;
}

console.log(JSON.stringify(distances(8, [1, 6])));  // [1,0,1,2,2,1,0,1]
```

```python
def distances(length, starts):
    dist, queue = [-1] * length, list(starts)
    for s in starts:
        dist[s] = 0
    for at in queue:
        for near in (at - 1, at + 1):
            if 0 <= near < length and dist[near] == -1:
                dist[near] = dist[at] + 1
                queue.append(near)
    return dist

print(distances(8, [1, 6]))  # [1, 0, 1, 2, 2, 1, 0, 1]
```

> **Analogy** 🌊
>
> **Picture it — stones in a lake**
>
> Throw several stones at the same moment. Each point of the lake is reached first by the ring of its nearest stone.

> **Tip**
>
> Medium questions often join two easy ones. 3Sum is sorting plus two pointers. Clone Graph is DFS plus a map. Look for the parts that you know.

### Questions

<a id="3-week-3-windows-intervals-and-bfs-q1"></a>

#### Q1. Insert Interval `Medium`

The intervals are sorted by start and do not overlap. Insert `newInterval` and merge where necessary, so that the list stays sorted and without overlaps.

[LeetCode 57: Insert Interval](https://leetcode.com/problems/insert-interval/) · about 25 minutes · Array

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

> **Diagram:** `th-merge-intervals`

<a id="3-week-3-windows-intervals-and-bfs-q1-before-overlapping-after"></a>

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

<a id="3-week-3-windows-intervals-and-bfs-q2"></a>

#### Q2. 01 Matrix `Medium`

For each cell of a grid with zeros and ones, return the distance to the nearest `0`. The distance is the number of steps up, down, left or right.

[LeetCode 542: 01 Matrix](https://leetcode.com/problems/01-matrix/) · about 30 minutes · Graph

**Examples**

```text
Example 1
Input:  mat = [[0,0,0],[0,1,0],[0,0,0]]
Output: [[0,0,0],[0,1,0],[0,0,0]]

Example 2
Input:  mat = [[0,0,0],[0,1,0],[1,1,1]]
Output: [[0,0,0],[0,1,0],[1,2,1]]
```

**Constraints**

- `m == mat.length`
- `n == mat[i].length`
- `1 <= m, n <= 10^4`
- `1 <= m * n <= 10^4`
- `mat[i][j]` is either `0` or `1`.
- There is at least one `0` in `mat`.

**How to think about it**

1. One search from every `1` would be far too slow.
2. Turn it around: start from **all zeros together**. The wave reaches each cell first from its nearest zero.

<a id="3-week-3-windows-intervals-and-bfs-q2-bfs-from-all-zeros"></a>

##### 1. BFS from all zeros **T(N * M), S(N * M)**

Put all zeros into the queue with the distance `0`. Every new cell gets the distance of its neighbour plus `1`. A cell with a distance is finished, because the first wave to arrive is the shortest one.

```javascript
// Approach: BFS from all zeros
function updateMatrix(mat) {
    const dist = mat.map((row) => row.map(() => -1));
    const queue = [];
    for (let r = 0; r < mat.length; r++) {
        for (let c = 0; c < mat[0].length; c++) {
            if (mat[r][c] === 0) { dist[r][c] = 0; queue.push([r, c]); }
        }
    }
    for (const [r, c] of queue) {
        for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
            if (dist[nr]?.[nc] === -1) {
                dist[nr][nc] = dist[r][c] + 1;
                queue.push([nr, nc]);
            }
        }
    }
    return dist;
}

console.log(JSON.stringify(updateMatrix([[0, 0, 0], [0, 1, 0], [0, 0, 0]])));  // [[0,0,0],[0,1,0],[0,0,0]]
console.log(JSON.stringify(updateMatrix([[0, 0, 0], [0, 1, 0], [1, 1, 1]])));  // [[0,0,0],[0,1,0],[1,2,1]]

// Time Complexity: O(N * M) - each cell enters the queue once
// Space Complexity: O(N * M) - queue and distances
```

```python
# Approach: BFS from all zeros
def update_matrix(mat):
    n, m = len(mat), len(mat[0])
    dist = [[-1] * m for _ in range(n)]
    queue = []
    for r in range(n):
        for c in range(m):
            if mat[r][c] == 0:
                dist[r][c] = 0
                queue.append((r, c))
    for r, c in queue:
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < m and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                queue.append((nr, nc))
    return dist

print(update_matrix([[0, 0, 0], [0, 1, 0], [0, 0, 0]]))  # [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
print(update_matrix([[0, 0, 0], [0, 1, 0], [1, 1, 1]]))  # [[0, 0, 0], [0, 1, 0], [1, 2, 1]]

# Time Complexity: O(N * M) - each cell enters the queue once
# Space Complexity: O(N * M) - queue and distances
```

> **Interactive animation:** `code 542-q`

<a id="3-week-3-windows-intervals-and-bfs-q3"></a>

#### Q3. K Closest Points to Origin `Medium`

`points[i] = [x, y]` is a point on a plane. Return the `k` points that are closest to the origin `(0, 0)`, in any order.

[LeetCode 973: K Closest Points to Origin](https://leetcode.com/problems/k-closest-points-to-origin/) · about 30 minutes · Heap

**Examples**

```text
Example 1
Input:  points = [[1,3],[-2,2]], k = 1
Output: [[-2,2]]

Example 2
Input:  points = [[3,3],[5,-1],[-2,4]], k = 2
Output: [[3,3],[-2,4]]
```

**Constraints**

- `1 <= k <= points.length <= 10^4`
- `-10^4 <= xi, yi <= 10^4`

**How to think about it**

1. The distance is `sqrt(x * x + y * y)`. To compare distances you can leave out the root.
2. "The k smallest" is a typical heap question: keep only `k` candidates, with the **worst** one on top.

> **Diagram:** `th-topk-heap`

<a id="3-week-3-windows-intervals-and-bfs-q3-sort-by-distance"></a>

##### 1. Sort by distance **T(N log N), S(N)**

Sort all points by their distance and take the first `k`. Short, and often good enough.

```javascript
// Approach: Sort by distance
function kClosest(points, k) {
    const dist = ([x, y]) => x * x + y * y;
    points.sort((a, b) => dist(a) - dist(b));
    return points.slice(0, k);
}

console.log(JSON.stringify(kClosest([[1, 3], [-2, 2]], 1)));  // [[-2,2]]
console.log(JSON.stringify(kClosest([[3, 3], [5, -1], [-2, 4]], 2)));  // [[3,3],[-2,4]]

// Time Complexity: O(N log N) - the sorting
// Space Complexity: O(N) - a sorted copy
```

```python
# Approach: Sort by distance
def k_closest(points, k):
    points.sort(key=lambda p: p[0] ** 2 + p[1] ** 2)
    return points[:k]

print(k_closest([[1, 3], [-2, 2]], 1))  # [[-2, 2]]
print(k_closest([[3, 3], [5, -1], [-2, 4]], 2))  # [[3, 3], [-2, 4]]

# Time Complexity: O(N log N) - the sorting
# Space Complexity: O(N) - a sorted copy
```

<a id="3-week-3-windows-intervals-and-bfs-q3-max-heap-of-size-k"></a>

##### 2. Max heap of size k **T(N log K), S(K)**

Add every point. If the heap holds more than `k` points, throw away the farthest one. At the end the heap holds the answer.

```javascript
// Approach: Max heap of size k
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

function kClosest(points, k) {
    const heap = new Heap((a, b) => a[0] > b[0]);
    for (const [x, y] of points) {
        heap.push([x * x + y * y, x, y]);
        if (heap.size > k) heap.pop();
    }
    const out = [];
    while (heap.size) out.push(heap.pop().slice(1));
    return out;
}

console.log(JSON.stringify(kClosest([[1, 3], [-2, 2]], 1)));  // [[-2,2]]
console.log(JSON.stringify(kClosest([[3, 3], [5, -1], [-2, 4]], 2)));  // [[-2,4],[3,3]]

// Time Complexity: O(N log K) - one heap step per point
// Space Complexity: O(K) - the heap
```

```python
# Approach: Max heap of size k
import heapq

def k_closest(points, k):
    heap = []                        # negative distance: the farthest is on top
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [[x, y] for _, x, y in heap]

print(k_closest([[1, 3], [-2, 2]], 1))  # [[-2, 2]]
print(k_closest([[3, 3], [5, -1], [-2, 4]], 2))  # [[-2, 4], [3, 3]]

# Time Complexity: O(N log K) - one heap step per point
# Space Complexity: O(K) - the heap
```

> **Interactive animation:** `code 973-q`

<a id="3-week-3-windows-intervals-and-bfs-q4"></a>

#### Q4. Longest Substring Without Repeating Characters `Medium`

Return the length of the longest **substring** in which no character appears twice. A substring is a contiguous part of the string.

[LeetCode 3: Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) · about 30 minutes · String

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

<a id="3-week-3-windows-intervals-and-bfs-q4-jump-behind-the-last-position"></a>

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

<a id="3-week-3-windows-intervals-and-bfs-q5"></a>

#### Q5. 3Sum `Medium`

Return all triplets of numbers at three different positions that add up to `0`. The answer must not contain the same triplet twice.

[LeetCode 15: 3Sum](https://leetcode.com/problems/3sum/) · about 30 minutes · Array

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

> **Diagram:** `th-two-pointers`

<a id="3-week-3-windows-intervals-and-bfs-q5-fix-one-search-a-pair-with-a-set"></a>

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

<a id="3-week-3-windows-intervals-and-bfs-q5-fix-one-two-pointers"></a>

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

<a id="3-week-3-windows-intervals-and-bfs-q6"></a>

#### Q6. Binary Tree Level Order Traversal `Medium`

Return the values of the tree row by row, from left to right, each row as its own list.

[LeetCode 102: Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) · about 20 minutes · Binary tree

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

<a id="3-week-3-windows-intervals-and-bfs-q6-queue-one-row-at-a-time"></a>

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

<a id="3-week-3-windows-intervals-and-bfs-q7"></a>

#### Q7. Clone Graph `Medium`

You get one node of a connected, undirected graph. Each node has a value and a list of neighbours. Return a **deep copy** of the whole graph. In the samples, item `i` of `adjList` is the list of neighbours of node `i + 1`.

[LeetCode 133: Clone Graph](https://leetcode.com/problems/clone-graph/) · about 25 minutes · Graph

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

<a id="3-week-3-windows-intervals-and-bfs-q7-dfs-with-a-map-from-old-to-new"></a>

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

<a id="3-week-3-windows-intervals-and-bfs-q8"></a>

#### Q8. Evaluate Reverse Polish Notation `Medium`

The list is a calculation in reverse Polish notation: an operator stands **behind** its two numbers. Return the result. A division cuts off everything after the decimal point.

[LeetCode 150: Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/) · about 30 minutes · Stack

**Examples**

```text
Example 1
Input:  tokens = ["2","1","+","3","*"]
Output: 9

Example 2
Input:  tokens = ["4","13","5","/","+"]
Output: 6

Example 3
Input:  tokens = ["10","6","9","3","+","-11","*","/","*","17","+","5","+"]
Output: 22
```

**Constraints**

- `1 <= tokens.length <= 10^4`
- `tokens[i]` is either an operator: `"+"`, `"-"`, `"*"`, or `"/"`, or an integer in the range `[-200, 200]`.

**How to think about it**

1. An operator always works on the last two values. "The last ones first" is a stack.
2. Watch the order: the first value you take from the stack is the **right** one.

> **Diagram:** `dm17-infix-postfix-prefix`

<a id="3-week-3-windows-intervals-and-bfs-q8-stack-of-values"></a>

##### 1. Stack of values **T(N), S(N)**

Push every number. At an operator, take two values, calculate, and push the result. At the end one value is left.

```javascript
// Approach: Stack of values
function evalRPN(tokens) {
    const stack = [];
    const apply = {
        "+": (a, b) => a + b,
        "-": (a, b) => a - b,
        "*": (a, b) => a * b,
        "/": (a, b) => Math.trunc(a / b),
    };
    for (const token of tokens) {
        if (token in apply) {
            const b = stack.pop(), a = stack.pop();
            stack.push(apply[token](a, b));
        } else {
            stack.push(Number(token));
        }
    }
    return stack[0];
}

console.log(evalRPN(["2", "1", "+", "3", "*"]));  // 9
console.log(evalRPN(["4", "13", "5", "/", "+"]));  // 6
console.log(evalRPN(["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]));  // 22

// Time Complexity: O(N) - each token once
// Space Complexity: O(N) - the stack
```

```python
# Approach: Stack of values
def eval_rpn(tokens):
    stack = []
    apply = {
        "+": lambda a, b: a + b,
        "-": lambda a, b: a - b,
        "*": lambda a, b: a * b,
        "/": lambda a, b: int(a / b),
    }
    for token in tokens:
        if token in apply:
            b, a = stack.pop(), stack.pop()
            stack.append(apply[token](a, b))
        else:
            stack.append(int(token))
    return stack[0]

print(eval_rpn(["2", "1", "+", "3", "*"]))  # 9
print(eval_rpn(["4", "13", "5", "/", "+"]))  # 6
print(eval_rpn(["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]))  # 22

# Time Complexity: O(N) - each token once
# Space Complexity: O(N) - the stack
```

> **Warning**
>
> In Python, `-7 // 2` gives `-4`, because it rounds down. The task cuts towards zero, so use `int(a / b)`.

> **Interactive animation:** `code 150-q`

---

<a id="4-week-4-graphs-tries-and-first-dp"></a>

## 4. Week 4: Graphs, Tries and First DP

### Theory

This week brings the topics that decide many interviews: order in a graph, walks through a grid, and dynamic programming.

1. **Topological sort**: Course Schedule. **Grid**: Number of Islands and Rotting Oranges.
2. **Trie**: Implement Trie.
3. **Dynamic programming**: Coin Change.
4. **Pass from both sides**: Product of Array Except Self.
5. **Store more with each item**: Min Stack. **Pass a range down**: Validate Binary Search Tree.

<a id="4-week-4-graphs-tries-and-first-dp-the-idea-of-the-week-take-what-waits-for-nothing"></a>

#### The idea of the week: take what waits for nothing

Some tasks must be done before others. Take a task that waits for nothing, remove it, and look which ones are free now. If you get stuck, there is a cycle.

> **Diagram:** `dm76-topo-dag-5`

```javascript
function order(n, pairs) {                 // [a, b]: b comes before a
    const after = Array.from({ length: n }, () => []), waits = Array(n).fill(0);
    for (const [a, b] of pairs) { after[b].push(a); waits[a]++; }
    const done = [];
    for (let v = 0; v < n; v++) if (waits[v] === 0) done.push(v);
    for (const v of done) for (const w of after[v]) if (--waits[w] === 0) done.push(w);
    return done;
}

console.log(JSON.stringify(order(4, [[1, 0], [2, 0], [3, 1], [3, 2]])));  // [0,1,2,3]
```

```python
def order(n, pairs):                       # [a, b]: b comes before a
    after, waits = [[] for _ in range(n)], [0] * n
    for a, b in pairs:
        after[b].append(a)
        waits[a] += 1
    done = [v for v in range(n) if waits[v] == 0]
    for v in done:
        for w in after[v]:
            waits[w] -= 1
            if waits[w] == 0:
                done.append(w)
    return done

print(order(4, [[1, 0], [2, 0], [3, 1], [3, 2]]))  # [0, 1, 2, 3]
```

<a id="4-week-4-graphs-tries-and-first-dp-the-first-real-dp"></a>

#### The first real DP

Say what `dp[i]` means, look at the **last** step, and combine the smaller answers.

> **Diagram:** `th-dp-steps`

> **Analogy** 👕
>
> **Picture it — getting dressed**
>
> Socks come before shoes, the shirt before the jacket. You always put on something that waits for nothing. If the shoes had to come before the socks as well, you would never leave the house.

> **Warning**
>
> Mark a cell or node as visited when you **add** it to the queue. If you wait until you take it out, it can be added many times.

### Questions

<a id="4-week-4-graphs-tries-and-first-dp-q1"></a>

#### Q1. Course Schedule `Medium`

There are `numCourses` courses, numbered from `0`. The pair `[a, b]` means that you must finish course `b` before course `a`. Return `true` if you can finish all courses.

[LeetCode 207: Course Schedule](https://leetcode.com/problems/course-schedule/) · about 30 minutes · Graph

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

<a id="4-week-4-graphs-tries-and-first-dp-q1-kahn-and-count"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q2"></a>

#### Q2. Implement Trie (Prefix Tree) `Medium`

Build a **trie** (prefix tree) with three operations. `insert(word)` adds a word, `search(word)` tells whether exactly this word was added, and `startsWith(prefix)` tells whether any added word begins with the prefix.

[LeetCode 208: Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/) · about 35 minutes · Trie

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

> **Diagram:** `th-trie`

<a id="4-week-4-graphs-tries-and-first-dp-q2-children-in-a-map"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q3"></a>

#### Q3. Coin Change `Medium`

You have coins of the given values, as many of each as you like. Return the **fewest** coins that add up to `amount`, or `-1` if it is impossible.

[LeetCode 322: Coin Change](https://leetcode.com/problems/coin-change/) · about 25 minutes · Dynamic programming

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

<a id="4-week-4-graphs-tries-and-first-dp-q3-fewest-coins-for-every-amount"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q4"></a>

#### Q4. Product of Array Except Self `Medium`

Return an array in which place `i` holds the product of **all other** items. You may not use division, and the time must be `O(N)`.

[LeetCode 238: Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) · about 30 minutes · Array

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

<a id="4-week-4-graphs-tries-and-first-dp-q4-left-products-and-right-products"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q4-write-into-the-answer-directly"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q5"></a>

#### Q5. Min Stack `Medium`

Build a stack with `push`, `pop`, `top` and `getMin`, where `getMin` returns the smallest item. **Every** operation must take constant time.

[LeetCode 155: Min Stack](https://leetcode.com/problems/min-stack/) · about 20 minutes · Stack

**Examples**

```text
Example 1
Input:
["MinStack","push","push","push","getMin","pop","top","getMin"]
[[],[-2],[0],[-3],[],[],[],[]]
Output:
[null,null,null,null,-3,null,0,-2]
```

**Constraints**

- `-2^31 <= val <= 2^31 - 1`
- Methods `pop`, `top` and `getMin` operations will always be called on non-empty stacks.
- At most `3 * 10^4` calls will be made to `push`, `pop`, `top`, and `getMin`.

**How to think about it**

1. One variable for the minimum is not enough: after a pop you would have to search the next smallest item.
2. As long as an item lies on the stack, nothing below it changes. So the minimum can be stored together with it.

> **Diagram:** `th-stack-lifo`

<a id="4-week-4-graphs-tries-and-first-dp-q5-store-the-minimum-with-every-item"></a>

##### 1. Store the minimum with every item **T(1), S(N)**

Below an item, the stack does not change as long as the item is there. So the minimum "from here down" can be stored together with the item. After a pop, the old minimum is simply on top again.

```javascript
// Approach: Store the minimum with every item
class MinStack {
    constructor() { this.stack = []; }
    push(x) {
        const low = this.stack.length ? Math.min(x, this.getMin()) : x;
        this.stack.push([x, low]);
    }
    pop() { this.stack.pop(); }
    top() { return this.stack[this.stack.length - 1][0]; }
    getMin() { return this.stack[this.stack.length - 1][1]; }
}

const stack = new MinStack();
stack.push(-2);
stack.push(0);
stack.push(-3);
console.log(stack.getMin());  // -3
stack.pop();
console.log(stack.top());  // 0
console.log(stack.getMin());  // -2

// Time Complexity: O(1) - per operation
// Space Complexity: O(N) - two numbers per item
```

```python
# Approach: Store the minimum with every item
class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, x):
        low = min(x, self.get_min()) if self.stack else x
        self.stack.append([x, low])

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]

stack = MinStack()
stack.push(-2)
stack.push(0)
stack.push(-3)
print(stack.get_min())  # -3
stack.pop()
print(stack.top())  # 0
print(stack.get_min())  # -2

# Time Complexity: O(1) - per operation
# Space Complexity: O(N) - two numbers per item
```

> **Interactive animation:** `code 155-q`

<a id="4-week-4-graphs-tries-and-first-dp-q6"></a>

#### Q6. Validate Binary Search Tree `Medium`

Return `true` if the tree is a valid binary search tree: everything in the left subtree is smaller than the node, everything in the right subtree is larger, and this holds at every node.

[LeetCode 98: Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/) · about 20 minutes · Binary search tree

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

<a id="4-week-4-graphs-tries-and-first-dp-q6-pass-the-allowed-range-down"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q7"></a>

#### Q7. Number of Islands `Medium`

The grid contains land (`"1"`) and water (`"0"`). An island is a group of land cells that touch horizontally or vertically. Return the number of islands.

[LeetCode 200: Number of Islands](https://leetcode.com/problems/number-of-islands/) · about 25 minutes · Graph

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

> **Diagram:** `th-grid-flood`

<a id="4-week-4-graphs-tries-and-first-dp-q7-sink-every-island-you-find"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q7-bfs-with-a-queue"></a>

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

<a id="4-week-4-graphs-tries-and-first-dp-q8"></a>

#### Q8. Rotting Oranges `Medium`

In the grid, `0` is an empty cell, `1` a fresh orange and `2` a rotten one. Every minute, fresh oranges next to a rotten one (up, down, left, right) become rotten too. Return the minutes until no fresh orange is left, or `-1` if that never happens.

[LeetCode 994: Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) · about 30 minutes · Graph

**Examples**

```text
Example 1
Input:  grid = [[2,1,1],[1,1,0],[0,1,1]]
Output: 4

Example 2
Input:  grid = [[2,1,1],[0,1,1],[1,0,1]]
Output: -1

Example 3
Input:  grid = [[0,2]]
Output: 0
```

**Constraints**

- `m == grid.length`
- `n == grid[i].length`
- `1 <= m, n <= 10`
- `grid[i][j]` is `0`, `1`, or `2`.

**How to think about it**

1. All rotten oranges spread **at the same time**. So all of them start in the queue.
2. One round of the BFS is one minute. A counter of the fresh oranges tells you whether you are done.

> **Diagram:** `dm70-multisource-bfs`

<a id="4-week-4-graphs-tries-and-first-dp-q8-bfs-from-all-rotten-oranges"></a>

##### 1. BFS from all rotten oranges **T(N * M), S(N * M)**

All rotten oranges spread at the same time, so all of them start in the queue. Each round of the BFS is one minute. Count the fresh oranges: if some are left at the end, they can never be reached.

```javascript
// Approach: BFS from all rotten oranges
function orangesRotting(grid) {
    let queue = [], fresh = 0, minutes = 0;
    grid.forEach((row, r) => row.forEach((x, c) => {
        if (x === 2) queue.push([r, c]);
        if (x === 1) fresh++;
    }));
    while (queue.length && fresh > 0) {
        const next = [];
        for (const [r, c] of queue) {
            for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
                if (grid[nr]?.[nc] === 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    next.push([nr, nc]);
                }
            }
        }
        queue = next;
        minutes++;
    }
    return fresh === 0 ? minutes : -1;
}

console.log(orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]));  // 4
console.log(orangesRotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]));  // -1
console.log(orangesRotting([[0, 2]]));  // 0

// Time Complexity: O(N * M) - every cell enters the queue at most once
// Space Complexity: O(N * M) - the queue
```

```python
# Approach: BFS from all rotten oranges
def oranges_rotting(grid):
    queue, fresh, minutes = [], 0, 0
    for r, row in enumerate(grid):
        for c, x in enumerate(row):
            if x == 2:
                queue.append((r, c))
            if x == 1:
                fresh += 1
    while queue and fresh > 0:
        following = []
        for r, c in queue:
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    following.append((nr, nc))
        queue = following
        minutes += 1
    return minutes if fresh == 0 else -1

print(oranges_rotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]))  # 4
print(oranges_rotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]))  # -1
print(oranges_rotting([[0, 2]]))  # 0

# Time Complexity: O(N * M) - every cell enters the queue at most once
# Space Complexity: O(N * M) - the queue
```

> **Interactive animation:** `code 994-q`

---

<a id="5-week-5-backtracking-and-groups"></a>

## 5. Week 5: Backtracking and Groups

### Theory

"Return all ..." is the signal for backtracking. The second topic is union-find, which joins things that belong together.

1. **Backtracking**: Combination Sum and Permutations.
2. **Union-find**: Accounts Merge.
3. **Binary search again**: Search in Rotated Sorted Array, and Time Based Key-Value Store.
4. **Sorting helps**: Merge Intervals. **Three areas**: Sort Colors.
5. **Reports from below**: Lowest Common Ancestor of a Binary Tree.

<a id="5-week-5-backtracking-and-groups-the-idea-of-the-week-choose-explore-undo"></a>

#### The idea of the week: choose, explore, undo

> **Diagram:** `th-choose-explore`

1. **Choose**: add one option to the path.
2. **Explore**: call yourself for the next decision.
3. **Undo**: remove the option, so that the next one starts from the same state.

```javascript
function pairs(items) {
    const out = [], path = [];
    const go = (start) => {
        if (path.length === 2) { out.push(path.join("")); return; }
        for (let i = start; i < items.length; i++) {
            path.push(items[i]);   // choose
            go(i + 1);             // explore
            path.pop();            // undo
        }
    };
    go(0);
    return out;
}

console.log(JSON.stringify(pairs(["a", "b", "c", "d"])));  // ["ab","ac","ad","bc","bd","cd"]
```

```python
def pairs(items):
    out, path = [], []
    def go(start):
        if len(path) == 2:
            out.append("".join(path))
            return
        for i in range(start, len(items)):
            path.append(items[i])   # choose
            go(i + 1)               # explore
            path.pop()              # undo
    go(0)
    return out

print(pairs(["a", "b", "c", "d"]))  # ['ab', 'ac', 'ad', 'bc', 'bd', 'cd']
```

<a id="5-week-5-backtracking-and-groups-joining-groups"></a>

#### Joining groups

> **Diagram:** `th-dsu`

> **Analogy** 🗝️
>
> **Picture it — a maze with chalk**
>
> You mark your way with chalk. At a dead end you go back to the last crossing and wipe off the marks, so that the next try starts clean.

> **Warning**
>
> Store a **copy** of the path in the answer. If you store the path itself, all answers show the same list, and at the end it is empty.

### Questions

<a id="5-week-5-backtracking-and-groups-q1"></a>

#### Q1. Search in Rotated Sorted Array `Medium`

A sorted array with different values may have been rotated. Return the index of `target`, or `-1` if it is missing. The time must be `O(log N)`.

[LeetCode 33: Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) · about 30 minutes · Binary search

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

> **Diagram:** `th-rotated`

<a id="5-week-5-backtracking-and-groups-q1-find-the-sorted-half"></a>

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

<a id="5-week-5-backtracking-and-groups-q2"></a>

#### Q2. Combination Sum `Medium`

`candidates` holds different positive numbers. Return all different combinations that add up to `target`. Each number may be used as often as you like. Two combinations are the same if they use the same numbers equally often.

[LeetCode 39: Combination Sum](https://leetcode.com/problems/combination-sum/) · about 30 minutes · Array

**Examples**

```text
Example 1
Input:  candidates = [2,3,6,7], target = 7
Output: [[2,2,3],[7]]

Example 2
Input:  candidates = [2,3,5], target = 8
Output: [[2,2,2,2],[2,3,3],[3,5]]

Example 3
Input:  candidates = [2], target = 1
Output: []
```

**Constraints**

- `1 <= candidates.length <= 30`
- `2 <= candidates[i] <= 40`
- All elements of `candidates` are distinct.
- `1 <= target <= 40`

**How to think about it**

1. "Return **all** combinations" means backtracking.
2. To avoid the same combination in another order, never go back to an earlier number.

<a id="5-week-5-backtracking-and-groups-q2-take-again-or-move-on"></a>

##### 1. Take again or move on **T(2^T), S(T)**

At index `i` there are two choices: use the candidate and stay at `i`, or leave it for good and go to `i + 1`. Because you never go back to an earlier index, the same combination cannot appear in another order.

```javascript
// Approach: Take again or move on
function combinationSum(candidates, target) {
    const out = [], path = [];
    const go = (i, rest) => {
        if (rest === 0) { out.push([...path]); return; }
        if (i === candidates.length || rest < 0) return;
        path.push(candidates[i]);
        go(i, rest - candidates[i]);
        path.pop();
        go(i + 1, rest);
    };
    go(0, target);
    return out;
}

console.log(JSON.stringify(combinationSum([2, 3, 6, 7], 7)));  // [[2,2,3],[7]]
console.log(JSON.stringify(combinationSum([2, 3, 5], 8)));  // [[2,2,2,2],[2,3,3],[3,5]]
console.log(JSON.stringify(combinationSum([2], 1)));  // []

// Time Complexity: O(2^T) - roughly; t is the target divided by the smallest candidate
// Space Complexity: O(T) - the call depth
```

```python
# Approach: Take again or move on
def combination_sum(candidates, target):
    out, path = [], []

    def go(i, rest):
        if rest == 0:
            out.append(path[:])
            return
        if i == len(candidates) or rest < 0:
            return
        path.append(candidates[i])
        go(i, rest - candidates[i])
        path.pop()
        go(i + 1, rest)

    go(0, target)
    return out

print(combination_sum([2, 3, 6, 7], 7))  # [[2, 2, 3], [7]]
print(combination_sum([2, 3, 5], 8))  # [[2, 2, 2, 2], [2, 3, 3], [3, 5]]
print(combination_sum([2], 1))  # []

# Time Complexity: O(2^T) - roughly; t is the target divided by the smallest candidate
# Space Complexity: O(T) - the call depth
```

> **Interactive animation:** `code 39-q`

<a id="5-week-5-backtracking-and-groups-q3"></a>

#### Q3. Permutations `Medium`

Return all possible orders of the numbers. All numbers are different.

[LeetCode 46: Permutations](https://leetcode.com/problems/permutations/) · about 30 minutes · Recursion

**Examples**

```text
Example 1
Input:  nums = [1,2,3]
Output: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]

Example 2
Input:  nums = [0,1]
Output: [[0,1],[1,0]]

Example 3
Input:  nums = [1]
Output: [[1]]
```

**Constraints**

- `1 <= nums.length <= 6`
- `-10 <= nums[i] <= 10`
- All the integers of `nums` are unique.

**How to think about it**

1. Fill the places one after the other. For each place, try every number that is not used yet.
2. After each try, undo the choice, so that the next number can take the place.

> **Diagram:** `dm91-permutation-combination`

<a id="5-week-5-backtracking-and-groups-q3-backtracking-with-a-used-list"></a>

##### 1. Backtracking with a used list **T(N * N!), S(N)**

`path` holds the numbers chosen so far, and `used` marks them. When the path is complete, store a **copy** of it.

```javascript
// Approach: Backtracking with a used list
function permute(nums) {
    const out = [], path = [];
    const used = Array(nums.length).fill(false);
    const go = () => {
        if (path.length === nums.length) { out.push([...path]); return; }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.push(nums[i]);
            go();
            path.pop();
            used[i] = false;
        }
    };
    go();
    return out;
}

console.log(JSON.stringify(permute([1, 2, 3])));  // [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
console.log(JSON.stringify(permute([0, 1])));  // [[0,1],[1,0]]
console.log(JSON.stringify(permute([1])));  // [[1]]

// Time Complexity: O(N * N!) - N! orders of length N
// Space Complexity: O(N) - path and call stack
```

```python
# Approach: Backtracking with a used list
def permute(nums):
    out, path = [], []
    used = [False] * len(nums)
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            go()
            path.pop()
            used[i] = False
    go()
    return out

print(permute([1, 2, 3]))  # [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
print(permute([0, 1]))  # [[0, 1], [1, 0]]
print(permute([1]))  # [[1]]

# Time Complexity: O(N * N!) - N! orders of length N
# Space Complexity: O(N) - path and call stack
```

<a id="5-week-5-backtracking-and-groups-q3-swap-in-place"></a>

##### 2. Swap in place **T(N * N!), S(N)**

Everything before `at` is fixed. Swap each later number to this place, go on with the next place, and swap back.

```javascript
// Approach: Swap in place
function permute(nums) {
    const out = [];
    const go = (at) => {
        if (at === nums.length) { out.push([...nums]); return; }
        for (let i = at; i < nums.length; i++) {
            [nums[at], nums[i]] = [nums[i], nums[at]];
            go(at + 1);
            [nums[at], nums[i]] = [nums[i], nums[at]];
        }
    };
    go(0);
    return out;
}

console.log(JSON.stringify(permute([1, 2, 3])));  // [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,2,1],[3,1,2]]
console.log(JSON.stringify(permute([0, 1])));  // [[0,1],[1,0]]
console.log(JSON.stringify(permute([1])));  // [[1]]

// Time Complexity: O(N * N!) - N! orders of length N
// Space Complexity: O(N) - call stack
```

```python
# Approach: Swap in place
def permute(nums):
    out = []
    def go(at):
        if at == len(nums):
            out.append(nums[:])
            return
        for i in range(at, len(nums)):
            nums[at], nums[i] = nums[i], nums[at]
            go(at + 1)
            nums[at], nums[i] = nums[i], nums[at]
    go(0)
    return out

print(permute([1, 2, 3]))  # [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 2, 1], [3, 1, 2]]
print(permute([0, 1]))  # [[0, 1], [1, 0]]
print(permute([1]))  # [[1]]

# Time Complexity: O(N * N!) - N! orders of length N
# Space Complexity: O(N) - call stack
```

> **Interactive animation:** `code 46-q`

<a id="5-week-5-backtracking-and-groups-q4"></a>

#### Q4. Merge Intervals `Medium`

Merge all intervals that overlap. Return intervals that cover the same ranges without any overlap. Intervals that only touch, such as `[1,4]` and `[4,5]`, are merged too.

[LeetCode 56: Merge Intervals](https://leetcode.com/problems/merge-intervals/) · about 30 minutes · Array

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

> **Diagram:** `th-merge-intervals`

<a id="5-week-5-backtracking-and-groups-q4-sort-by-start-compare-with-the-last"></a>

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

<a id="5-week-5-backtracking-and-groups-q5"></a>

#### Q5. Lowest Common Ancestor of a Binary Tree `Medium`

Return the lowest common ancestor of `p` and `q`: the deepest node that has both of them below it. A node counts as below itself. The tree has **no** special order. LeetCode passes the two nodes; here their values are enough, because all values are different.

[LeetCode 236: Lowest Common Ancestor of a Binary Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/) · about 25 minutes · Binary tree

**Examples**

```text
Example 1
Input:  root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1
Output: 3

Example 2
Input:  root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 4
Output: 5

Example 3
Input:  root = [1,2], p = 1, q = 2
Output: 1
```

**Constraints**

- The number of nodes in the tree is in the range `[2, 10^5]`.
- `-10^9 <= Node.val <= 10^9`
- All `Node.val` are unique.
- `p != q`
- `p` and `q` will exist in the tree.

**How to think about it**

1. Without an order you must search on both sides.
2. Let every call report what it found. The node that hears something from both sides is the answer.

> **Diagram:** `th-tree-answers-up`

<a id="5-week-5-backtracking-and-groups-q5-report-what-you-found"></a>

##### 1. Report what you found **T(N), S(H)**

Each call reports `p`, `q`, their meeting point, or nothing. If a node gets something from **both** sides, it is the meeting point. If only one side reports something, pass it on. When you find `p` or `q`, you can stop going down there: if the other one is below, this node is the answer anyway.

```javascript
// Approach: Report what you found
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
    if (!root || root.val === p || root.val === q) return root;
    const left = lowestCommonAncestor(root.left, p, q);
    const right = lowestCommonAncestor(root.right, p, q);
    if (left && right) return root;
    return left ?? right;
}

console.log(lowestCommonAncestor(toTree([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]), 5, 1).val);  // 3
console.log(lowestCommonAncestor(toTree([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]), 5, 4).val);  // 5
console.log(lowestCommonAncestor(toTree([1, 2]), 1, 2).val);  // 1

// Time Complexity: O(N) - every node is visited at most once
// Space Complexity: O(H) - the call depth
```

```python
# Approach: Report what you found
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
    if not root or root.val == p or root.val == q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left and right:
        return root
    return left or right

print(lowest_common_ancestor(to_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]), 5, 1).val)  # 3
print(lowest_common_ancestor(to_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]), 5, 4).val)  # 5
print(lowest_common_ancestor(to_tree([1, 2]), 1, 2).val)  # 1

# Time Complexity: O(N) - every node is visited at most once
# Space Complexity: O(H) - the call depth
```

> **Interactive animation:** `code 236-q`

<a id="5-week-5-backtracking-and-groups-q6"></a>

#### Q6. Time Based Key-Value Store `Medium`

Build a store that keeps **several** values for one key. `set(key, value, timestamp)` saves a value with its time. `get(key, timestamp)` returns the value with the latest time that is not later than `timestamp`, or `""` if there is none. The timestamps of `set` always rise.

[LeetCode 981: Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) · about 35 minutes · Binary search

**Examples**

```text
Example 1
Input:
["TimeMap", "set", "get", "get", "set", "get", "get"]
[[], ["foo", "bar", 1], ["foo", 1], ["foo", 3], ["foo", "bar2", 4], ["foo", 4], ["foo", 5]]
Output:
[null, null, "bar", "bar", null, "bar2", "bar2"]
```

**Constraints**

- `1 <= key.length, value.length <= 100`
- `key` and `value` consist of lowercase English letters and digits.
- `1 <= timestamp <= 10^7`
- All the timestamps `timestamp` of `set` are strictly increasing.
- At most `2 * 10^5` calls will be made to `set` and `get`.

**How to think about it**

1. A map leads from the key to the list of its values.
2. The times rise, so each list is already sorted. Then "the last one that is not too late" is a binary search.

> **Diagram:** `th-first-true`

<a id="5-week-5-backtracking-and-groups-q6-map-of-lists-binary-search"></a>

##### 1. Map of lists, binary search **T(log N), S(N)**

In `get`, search for the first entry that is **too late**. The entry before it is the answer.

```javascript
// Approach: Map of lists, binary search
class TimeMap {
    constructor() { this.store = new Map(); }
    set(key, value, timestamp) {
        if (!this.store.has(key)) this.store.set(key, []);
        this.store.get(key).push([timestamp, value]);
    }
    get(key, timestamp) {
        const list = this.store.get(key) ?? [];
        let low = 0, high = list.length;
        while (low < high) {
            const mid = (low + high) >> 1;
            if (list[mid][0] > timestamp) high = mid;
            else low = mid + 1;
        }
        return low === 0 ? "" : list[low - 1][1];
    }
}

const store = new TimeMap();
store.set("foo", "bar", 1);
console.log(store.get("foo", 1));  // bar
console.log(store.get("foo", 3));  // bar
store.set("foo", "bar2", 4);
console.log(store.get("foo", 4));  // bar2
console.log(store.get("foo", 5));  // bar2

// Time Complexity: O(log N) - for get; set takes O(1)
// Space Complexity: O(N) - all values
```

```python
# Approach: Map of lists, binary search
class TimeMap:
    def __init__(self):
        self.store = {}

    def set(self, key, value, timestamp):
        if key not in self.store:
            self.store[key] = []
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        low, high = 0, len(entries)
        while low < high:
            mid = (low + high) // 2
            if entries[mid][0] > timestamp:
                high = mid
            else:
                low = mid + 1
        return "" if low == 0 else entries[low - 1][1]

store = TimeMap()
store.set("foo", "bar", 1)
print(store.get("foo", 1))  # bar
print(store.get("foo", 3))  # bar
store.set("foo", "bar2", 4)
print(store.get("foo", 4))  # bar2
print(store.get("foo", 5))  # bar2

# Time Complexity: O(log N) - for get; set takes O(1)
# Space Complexity: O(N) - all values
```

> **Interactive animation:** `code 981-q`

<a id="5-week-5-backtracking-and-groups-q7"></a>

#### Q7. Accounts Merge `Medium`

Each account is a list: a name, then the emails of this account. Two accounts belong to the same person if they share **an email**. The same name alone proves nothing. Merge the accounts and return each person as a name followed by the sorted emails.

[LeetCode 721: Accounts Merge](https://leetcode.com/problems/accounts-merge/) · about 30 minutes · Graph

**Examples**

```text
Example 1
Input:  accounts = [["John","johnsmith@mail.com","john_newyork@mail.com"],["John","johnsmith@mail.com","john00@mail.com"],["Mary","mary@mail.com"],["John","johnnybravo@mail.com"]]
Output: [["John","john00@mail.com","john_newyork@mail.com","johnsmith@mail.com"],["Mary","mary@mail.com"],["John","johnnybravo@mail.com"]]

Example 2
Input:  accounts = [["Gabe","Gabe0@m.co","Gabe3@m.co","Gabe1@m.co"],["Kevin","Kevin3@m.co","Kevin5@m.co","Kevin0@m.co"],["Ethan","Ethan5@m.co","Ethan4@m.co","Ethan0@m.co"],["Hanzo","Hanzo3@m.co","Hanzo1@m.co","Hanzo0@m.co"],["Fern","Fern5@m.co","Fern1@m.co","Fern0@m.co"]]
Output: [["Ethan","Ethan0@m.co","Ethan4@m.co","Ethan5@m.co"],["Gabe","Gabe0@m.co","Gabe1@m.co","Gabe3@m.co"],["Hanzo","Hanzo0@m.co","Hanzo1@m.co","Hanzo3@m.co"],["Kevin","Kevin0@m.co","Kevin3@m.co","Kevin5@m.co"],["Fern","Fern0@m.co","Fern1@m.co","Fern5@m.co"]]
```

**Constraints**

- `1 <= accounts.length <= 1000`
- `2 <= accounts[i].length <= 10`
- `1 <= accounts[i][j].length <= 30`
- `accounts[i][0]` consists of English letters.
- `accounts[i][j] (for j > 0)` is a valid email.

**How to think about it**

1. "Belongs together" can pass on: A shares with B, and B shares with C. So you look for groups.
2. Groups that grow together are the job of union-find. The email is the link between accounts.

<a id="5-week-5-backtracking-and-groups-q7-join-accounts-over-shared-emails"></a>

##### 1. Join accounts over shared emails **T(L log L), S(L)**

Give each account an index. Remember which account had an email first. If the email appears again, join the two accounts. At the end put every email into the list of its leader. The name alone says nothing, because different people can have the same name.

```javascript
// Approach: Join accounts over shared emails
class DisjointSet {
    constructor(n) { this.parent = Array.from({ length: n }, (_, i) => i); this.size = Array(n).fill(1); }
    find(x) { return this.parent[x] === x ? x : (this.parent[x] = this.find(this.parent[x])); }
    union(a, b) {
        a = this.find(a); b = this.find(b);
        if (a === b) return false;
        if (this.size[a] < this.size[b]) [a, b] = [b, a];
        this.parent[b] = a; this.size[a] += this.size[b];
        return true;
    }
}

function accountsMerge(accounts) {
    const ds = new DisjointSet(accounts.length);
    const owner = new Map();
    accounts.forEach(([, ...emails], i) => {
        for (const email of emails) {
            if (owner.has(email)) ds.union(i, owner.get(email));
            else owner.set(email, i);
        }
    });
    const merged = new Map();
    for (const [email, i] of owner) {
        const leader = ds.find(i);
        if (!merged.has(leader)) merged.set(leader, []);
        merged.get(leader).push(email);
    }
    return [...merged].map(([i, emails]) => [accounts[i][0], ...emails.sort()]);
}

console.log(JSON.stringify(accountsMerge([["John", "johnsmith@mail.com", "john_newyork@mail.com"], ["John", "johnsmith@mail.com", "john00@mail.com"], ["Mary", "mary@mail.com"], ["John", "johnnybravo@mail.com"]])));  // [["John","john00@mail.com","john_newyork@mail.com","johnsmith@mail.com"],["Mary","mary@mail.com"],["John","johnnybravo@mail.com"]]
console.log(JSON.stringify(accountsMerge([["Gabe", "Gabe0@m.co", "Gabe3@m.co", "Gabe1@m.co"], ["Kevin", "Kevin3@m.co", "Kevin5@m.co", "Kevin0@m.co"], ["Ethan", "Ethan5@m.co", "Ethan4@m.co", "Ethan0@m.co"], ["Hanzo", "Hanzo3@m.co", "Hanzo1@m.co", "Hanzo0@m.co"], ["Fern", "Fern5@m.co", "Fern1@m.co", "Fern0@m.co"]])));  // [["Gabe","Gabe0@m.co","Gabe1@m.co","Gabe3@m.co"],["Kevin","Kevin0@m.co","Kevin3@m.co","Kevin5@m.co"],["Ethan","Ethan0@m.co","Ethan4@m.co","Ethan5@m.co"],["Hanzo","Hanzo0@m.co","Hanzo1@m.co","Hanzo3@m.co"],["Fern","Fern0@m.co","Fern1@m.co","Fern5@m.co"]]

// Time Complexity: O(L log L) - sorting the emails; l is the total number of emails
// Space Complexity: O(L) - the owner of each email
```

```python
# Approach: Join accounts over shared emails
class DisjointSet:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True

def accounts_merge(accounts):
    ds = DisjointSet(len(accounts))
    owner = {}
    for i, account in enumerate(accounts):
        for email in account[1:]:
            if email in owner:
                ds.union(i, owner[email])
            else:
                owner[email] = i
    merged = {}
    for email, i in owner.items():
        leader = ds.find(i)
        merged.setdefault(leader, []).append(email)
    return [[accounts[i][0]] + sorted(emails) for i, emails in merged.items()]

print(accounts_merge([["John", "johnsmith@mail.com", "john_newyork@mail.com"], ["John", "johnsmith@mail.com", "john00@mail.com"], ["Mary", "mary@mail.com"], ["John", "johnnybravo@mail.com"]]))  # [['John', 'john00@mail.com', 'john_newyork@mail.com', 'johnsmith@mail.com'], ['Mary', 'mary@mail.com'], ['John', 'johnnybravo@mail.com']]
print(accounts_merge([["Gabe", "Gabe0@m.co", "Gabe3@m.co", "Gabe1@m.co"], ["Kevin", "Kevin3@m.co", "Kevin5@m.co", "Kevin0@m.co"], ["Ethan", "Ethan5@m.co", "Ethan4@m.co", "Ethan0@m.co"], ["Hanzo", "Hanzo3@m.co", "Hanzo1@m.co", "Hanzo0@m.co"], ["Fern", "Fern5@m.co", "Fern1@m.co", "Fern0@m.co"]]))  # [['Gabe', 'Gabe0@m.co', 'Gabe1@m.co', 'Gabe3@m.co'], ['Kevin', 'Kevin0@m.co', 'Kevin3@m.co', 'Kevin5@m.co'], ['Ethan', 'Ethan0@m.co', 'Ethan4@m.co', 'Ethan5@m.co'], ['Hanzo', 'Hanzo0@m.co', 'Hanzo1@m.co', 'Hanzo3@m.co'], ['Fern', 'Fern0@m.co', 'Fern1@m.co', 'Fern5@m.co']]

# Time Complexity: O(L log L) - sorting the emails; l is the total number of emails
# Space Complexity: O(L) - the owner of each email
```

> **Interactive animation:** `code 721-q`

<a id="5-week-5-backtracking-and-groups-q8"></a>

#### Q8. Sort Colors `Medium`

The array contains only `0` (red), `1` (white) and `2` (blue). Sort it in place, without the sort function of the language.

[LeetCode 75: Sort Colors](https://leetcode.com/problems/sort-colors/) · about 25 minutes · Array

**Examples**

```text
Example 1
Input:  nums = [2,0,2,1,1,0]
Output: [0,0,1,1,2,2]

Example 2
Input:  nums = [2,0,1]
Output: [0,1,2]
```

**Constraints**

- `n == nums.length`
- `1 <= n <= 300`
- `nums[i]` is either 0, 1, or 2.

**How to think about it**

1. With only three values you can simply count them.
2. For a single pass, keep three areas: zeros at the front, twos at the back, ones in between.

> **Diagram:** `th-dutch-flag`

<a id="5-week-5-backtracking-and-groups-q8-count-and-rewrite"></a>

##### 1. Count and rewrite **T(N), S(1)**

Count how often each value appears, then write the array again. Simple, but it needs two passes.

```javascript
// Approach: Count and rewrite
function sortColors(nums) {
    const count = [0, 0, 0];
    for (const x of nums) count[x]++;
    let i = 0;
    for (let value = 0; value < 3; value++) {
        for (let k = 0; k < count[value]; k++) nums[i++] = value;
    }
    return nums;
}

console.log(JSON.stringify(sortColors([2, 0, 2, 1, 1, 0])));  // [0,0,1,1,2,2]
console.log(JSON.stringify(sortColors([2, 0, 1])));  // [0,1,2]

// Time Complexity: O(N) - two passes
// Space Complexity: O(1) - three counters
```

```python
# Approach: Count and rewrite
def sort_colors(nums):
    count = [0, 0, 0]
    for x in nums:
        count[x] += 1
    i = 0
    for value in range(3):
        for _ in range(count[value]):
            nums[i] = value
            i += 1
    return nums

print(sort_colors([2, 0, 2, 1, 1, 0]))  # [0, 0, 1, 1, 2, 2]
print(sort_colors([2, 0, 1]))  # [0, 1, 2]

# Time Complexity: O(N) - two passes
# Space Complexity: O(1) - three counters
```

<a id="5-week-5-backtracking-and-groups-q8-dutch-national-flag"></a>

##### 2. Dutch national flag **T(N), S(1)**

Keep three areas: zeros before `low`, ones between `low` and `mid`, twos after `high`. The unknown items are from `mid` to `high`. A `0` is swapped to the front, a `2` to the back, a `1` stays. After swapping with `high`, do not move `mid`: the item that arrived is still unknown.

```javascript
// Approach: Dutch national flag
function sortColors(nums) {
    let low = 0, mid = 0, high = nums.length - 1;
    while (mid <= high) {
        if (nums[mid] === 0) {
            [nums[low], nums[mid]] = [nums[mid], nums[low]];
            low++;
            mid++;
        } else if (nums[mid] === 1) {
            mid++;
        } else {
            [nums[mid], nums[high]] = [nums[high], nums[mid]];
            high--;
        }
    }
    return nums;
}

console.log(JSON.stringify(sortColors([2, 0, 2, 1, 1, 0])));  // [0,0,1,1,2,2]
console.log(JSON.stringify(sortColors([2, 0, 1])));  // [0,1,2]

// Time Complexity: O(N) - every step finishes one item
// Space Complexity: O(1) - three positions
```

```python
# Approach: Dutch national flag
def sort_colors(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
    return nums

print(sort_colors([2, 0, 2, 1, 1, 0]))  # [0, 0, 1, 1, 2, 2]
print(sort_colors([2, 0, 1]))  # [0, 1, 2]

# Time Complexity: O(N) - every step finishes one item
# Space Complexity: O(1) - three positions
```

> **Interactive animation:** `code 75-q`

---

<a id="6-week-6-subsets-palindromes-and-matrices"></a>

## 6. Week 6: Subsets, Palindromes and Matrices

### Theory

Nine medium questions that use known patterns with more care for detail. Watch the borders and the order of the rules.

1. **Dynamic programming**: Word Break, Partition Equal Subset Sum, Unique Paths.
2. **Take or skip**: Subsets.
3. **Grow from the centre**: Longest Palindromic Substring.
4. **Careful indexes**: Spiral Matrix, String to Integer (atoi).
5. **Trees**: the right side view, and a tree built from two lists.

<a id="6-week-6-subsets-palindromes-and-matrices-the-idea-of-the-week-take-or-skip"></a>

#### The idea of the week: take or skip

For each item there are two choices. If you need **all** results, walk through the whole tree of choices. If you need only **one** number or a yes or no, many branches meet at the same sum, and a table is enough.

> **Diagram:** `th-subset-sum`

```javascript
function possibleSums(nums) {
    let sums = new Set([0]);
    for (const x of nums) sums = new Set([...sums, ...[...sums].map((s) => s + x)]);
    return [...sums].sort((a, b) => a - b);
}

console.log(JSON.stringify(possibleSums([1, 5, 11, 5])));  // [0,1,5,6,10,11,12,16,17,21,22]
```

```python
def possible_sums(nums):
    sums = {0}
    for x in nums:
        sums = sums | {s + x for s in sums}
    return sorted(sums)

print(possible_sums([1, 5, 11, 5]))  # [0, 1, 5, 6, 10, 11, 12, 16, 17, 21, 22]
```

<a id="6-week-6-subsets-palindromes-and-matrices-growing-from-a-centre"></a>

#### Growing from a centre

> **Diagram:** `th-expand-center`

> **Analogy** 🧳
>
> **Picture it — packing a suitcase**
>
> You pick up each thing once: into the suitcase or back on the shelf. You do not have to remember how you packed, only how full the suitcase can be.

> **Tip**
>
> In questions with many rules, such as atoi, write the rules as a numbered list first. Then each rule becomes one small block of code.

### Questions

<a id="6-week-6-subsets-palindromes-and-matrices-q1"></a>

#### Q1. Word Break `Medium`

Return `true` if the string `s` can be cut into words of the dictionary. A word may be used several times.

[LeetCode 139: Word Break](https://leetcode.com/problems/word-break/) · about 30 minutes · Trie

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

<a id="6-week-6-subsets-palindromes-and-matrices-q1-which-prefixes-are-possible"></a>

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

<a id="6-week-6-subsets-palindromes-and-matrices-q2"></a>

#### Q2. Partition Equal Subset Sum `Medium`

Return `true` if the numbers can be divided into two groups with the **same sum**.

[LeetCode 416: Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/) · about 30 minutes · Dynamic programming

**Examples**

```text
Example 1
Input:  nums = [1,5,11,5]
Output: true

Example 2
Input:  nums = [1,2,3,5]
Output: false
```

**Constraints**

- `1 <= nums.length <= 200`
- `1 <= nums[i] <= 100`

**How to think about it**

1. If the total is odd, it is impossible.
2. Otherwise one group must have exactly half of the total. The rest then has the other half.

<a id="6-week-6-subsets-palindromes-and-matrices-q2-subset-with-half-the-sum"></a>

##### 1. Subset with half the sum **T(N * S), S(S)**

If one part has half of the total, the rest has the other half. So an odd total is impossible, and otherwise this is the subset problem with the target `total / 2`.

```javascript
// Approach: Subset with half the sum
function canPartition(nums) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % 2 === 1) return false;
    const half = total / 2;
    const can = Array(half + 1).fill(false);
    can[0] = true;
    for (const x of nums) {
        for (let s = half; s >= x; s--) can[s] = can[s] || can[s - x];
    }
    return can[half];
}

console.log(canPartition([1, 5, 11, 5]));  // true
console.log(canPartition([1, 2, 3, 5]));  // false

// Time Complexity: O(N * S) - s is half of the total
// Space Complexity: O(S) - one row
```

```python
# Approach: Subset with half the sum
def can_partition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    half = total // 2
    can = [False] * (half + 1)
    can[0] = True
    for x in nums:
        for s in range(half, x - 1, -1):
            can[s] = can[s] or can[s - x]
    return can[half]

print(can_partition([1, 5, 11, 5]))  # True
print(can_partition([1, 2, 3, 5]))  # False

# Time Complexity: O(N * S) - s is half of the total
# Space Complexity: O(S) - one row
```

> **Interactive animation:** `code 416-q`

<a id="6-week-6-subsets-palindromes-and-matrices-q3"></a>

#### Q3. String to Integer (atoi) `Medium`

Read a whole number from the start of a text. Skip spaces at the front, read one optional sign, then read digits until something else appears. Limit the result to the 32-bit range from `-2^31` to `2^31 - 1`. If there is no digit, return `0`.

[LeetCode 8: String to Integer (atoi)](https://leetcode.com/problems/string-to-integer-atoi/) · about 25 minutes · String

**Examples**

```text
Example 1
Input:  s = "42"
Output: 42

Example 2
Input:  s = " -042"
Output: -42

Example 3
Input:  s = "1337c0d3"
Output: 1337

Example 4
Input:  s = "0-1"
Output: 0

Example 5
Input:  s = "words and 987"
Output: 0
```

**Constraints**

- `0 <= s.length <= 200`
- `s` consists of English letters (lower-case and upper-case), digits (`0 - 9`), `&#39; &#39;`, `&#39;+&#39;`, `&#39;-&#39;`, and `&#39;.&#39;`.

**How to think about it**

1. The idea is easy; the work is in the order of the rules.
2. Use one index that only moves forward. Each rule reads its part and hands the index to the next one.

> **Diagram:** `th-text-to-number`

<a id="6-week-6-subsets-palindromes-and-matrices-q3-follow-the-rules-in-order"></a>

##### 1. Follow the rules in order **T(N), S(1)**

Use one index that only moves forward. Every rule reads its part and hands the index to the next one. Check the limit inside the loop, so that very long inputs stop early.

```javascript
// Approach: Follow the rules in order
function myAtoi(s) {
    const MAX = 2 ** 31 - 1, MIN = -(2 ** 31);
    let i = 0;
    while (s[i] === " ") i++;
    let sign = 1;
    if (s[i] === "+" || s[i] === "-") {
        if (s[i] === "-") sign = -1;
        i++;
    }
    let value = 0;
    while (i < s.length && s[i] >= "0" && s[i] <= "9") {
        value = value * 10 + Number(s[i]);
        if (sign * value > MAX) return MAX;
        if (sign * value < MIN) return MIN;
        i++;
    }
    return value === 0 ? 0 : sign * value;
}

console.log(myAtoi("42"));  // 42
console.log(myAtoi(" -042"));  // -42
console.log(myAtoi("1337c0d3"));  // 1337
console.log(myAtoi("0-1"));  // 0
console.log(myAtoi("words and 987"));  // 0

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - a few numbers
```

```python
# Approach: Follow the rules in order
def my_atoi(s):
    MAX, MIN = 2 ** 31 - 1, -2 ** 31
    i, n = 0, len(s)
    while i < n and s[i] == " ":
        i += 1
    sign = 1
    if i < n and s[i] in "+-":
        if s[i] == "-":
            sign = -1
        i += 1
    value = 0
    while i < n and "0" <= s[i] <= "9":
        value = value * 10 + int(s[i])
        if sign * value > MAX:
            return MAX
        if sign * value < MIN:
            return MIN
        i += 1
    return sign * value

print(my_atoi("42"))  # 42
print(my_atoi(" -042"))  # -42
print(my_atoi("1337c0d3"))  # 1337
print(my_atoi("0-1"))  # 0
print(my_atoi("words and 987"))  # 0

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - a few numbers
```

> **Warning**
>
> In Python, `isdigit()` also accepts characters such as `²`. Comparing with `"0"` and `"9"` is safer here.

> **Interactive animation:** `code 8-q`

<a id="6-week-6-subsets-palindromes-and-matrices-q4"></a>

#### Q4. Spiral Matrix `Medium`

Return all items of the matrix in spiral order: along the top, down the right side, back along the bottom, up the left side, then further inwards.

[LeetCode 54: Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) · about 25 minutes · Matrix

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

<a id="6-week-6-subsets-palindromes-and-matrices-q4-four-shrinking-borders"></a>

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

<a id="6-week-6-subsets-palindromes-and-matrices-q5"></a>

#### Q5. Subsets `Medium`

Return all subsets of the numbers, including the empty one. All numbers are different, and no subset may appear twice.

[LeetCode 78: Subsets](https://leetcode.com/problems/subsets/) · about 30 minutes · Recursion

**Examples**

```text
Example 1
Input:  nums = [1,2,3]
Output: [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]

Example 2
Input:  nums = [0]
Output: [[],[0]]
```

**Constraints**

- `1 <= nums.length <= 10`
- `-10 <= nums[i] <= 10`
- All the numbers of `nums` are unique.

**How to think about it**

1. For every number there are exactly two choices: in or out. That gives `2^N` subsets.
2. The choices form a tree, and each leaf is one subset.

> **Diagram:** `dm21-subsets-example`

<a id="6-week-6-subsets-palindromes-and-matrices-q5-skip-or-take"></a>

##### 1. Skip or take **T(N * 2^N), S(N)**

For every item there are exactly two choices: not in the subset, or in it. The call tree has one level per item, and each leaf is one subset. Copy the path at the leaf, because the same array is used again.

```javascript
// Approach: Skip or take
function subsets(nums) {
    const out = [], path = [];
    const go = (i) => {
        if (i === nums.length) { out.push([...path]); return; }
        go(i + 1);
        path.push(nums[i]);
        go(i + 1);
        path.pop();
    };
    go(0);
    return out;
}

console.log(JSON.stringify(subsets([1, 2, 3])));  // [[],[3],[2],[2,3],[1],[1,3],[1,2],[1,2,3]]
console.log(JSON.stringify(subsets([0])));  // [[],[0]]

// Time Complexity: O(N * 2^N) - 2^n subsets, each copied in O(n)
// Space Complexity: O(N) - the call depth
```

```python
# Approach: Skip or take
def subsets(nums):
    out, path = [], []

    def go(i):
        if i == len(nums):
            out.append(path[:])
            return
        go(i + 1)
        path.append(nums[i])
        go(i + 1)
        path.pop()

    go(0)
    return out

print(subsets([1, 2, 3]))  # [[], [3], [2], [2, 3], [1], [1, 3], [1, 2], [1, 2, 3]]
print(subsets([0]))  # [[], [0]]

# Time Complexity: O(N * 2^N) - 2^n subsets, each copied in O(n)
# Space Complexity: O(N) - the call depth
```

> **Interactive animation:** `code 78-q`

<a id="6-week-6-subsets-palindromes-and-matrices-q6"></a>

#### Q6. Binary Tree Right Side View `Medium`

Imagine you stand on the right side of the tree. Return the values you can see, from top to bottom: the **last** node of every row.

[LeetCode 199: Binary Tree Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/) · about 20 minutes · Binary tree

**Examples**

```text
Example 1
Input:  root = [1,2,3,null,5,null,4]
Output: [1,3,4]

Example 2
Input:  root = [1,2,3,4,null,null,null,5]
Output: [1,3,4,5]

Example 3
Input:  root = [1,null,3]
Output: [1,3]

Example 4
Input:  root = []
Output: []
```

**Constraints**

- The number of nodes in the tree is in the range `[0, 100]`.
- `-100 <= Node.val <= 100`

**How to think about it**

1. Do not just follow the right children. A deeper node on the left side can be visible too.
2. So work row by row.

> **Diagram:** `th-tree-views`

<a id="6-week-6-subsets-palindromes-and-matrices-q6-bfs-last-node-of-each-row"></a>

##### 1. BFS, last node of each row **T(N), S(N)**

Go through the tree row by row, and store the last value of each row.

```javascript
// Approach: BFS, last node of each row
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

function rightSideView(root) {
    const out = [];
    let row = root ? [root] : [];
    while (row.length) {
        out.push(row[row.length - 1].val);
        const next = [];
        for (const node of row) {
            if (node.left) next.push(node.left);
            if (node.right) next.push(node.right);
        }
        row = next;
    }
    return out;
}

console.log(JSON.stringify(rightSideView(toTree([1, 2, 3, null, 5, null, 4]))));  // [1,3,4]
console.log(JSON.stringify(rightSideView(toTree([1, 2, 3, 4, null, null, null, 5]))));  // [1,3,4,5]
console.log(JSON.stringify(rightSideView(toTree([1, null, 3]))));  // [1,3]
console.log(JSON.stringify(rightSideView(toTree([]))));  // []

// Time Complexity: O(N) - each node once
// Space Complexity: O(N) - the largest row
```

```python
# Approach: BFS, last node of each row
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

def right_side_view(root):
    out = []
    row = [root] if root else []
    while row:
        out.append(row[-1].val)
        below = []
        for node in row:
            if node.left:
                below.append(node.left)
            if node.right:
                below.append(node.right)
        row = below
    return out

print(right_side_view(to_tree([1, 2, 3, None, 5, None, 4])))  # [1, 3, 4]
print(right_side_view(to_tree([1, 2, 3, 4, None, None, None, 5])))  # [1, 3, 4, 5]
print(right_side_view(to_tree([1, None, 3])))  # [1, 3]
print(right_side_view(to_tree([])))  # []

# Time Complexity: O(N) - each node once
# Space Complexity: O(N) - the largest row
```

<a id="6-week-6-subsets-palindromes-and-matrices-q6-dfs-right-side-first"></a>

##### 2. DFS, right side first **T(N), S(H)**

Visit the right child before the left one. The first node that reaches a new depth is the visible one. The length of the answer tells you which depths are already done.

```javascript
// Approach: DFS, right side first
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

function rightSideView(root) {
    const out = [];
    const visit = (node, depth) => {
        if (!node) return;
        if (depth === out.length) out.push(node.val);
        visit(node.right, depth + 1);
        visit(node.left, depth + 1);
    };
    visit(root, 0);
    return out;
}

console.log(JSON.stringify(rightSideView(toTree([1, 2, 3, null, 5, null, 4]))));  // [1,3,4]
console.log(JSON.stringify(rightSideView(toTree([1, 2, 3, 4, null, null, null, 5]))));  // [1,3,4,5]
console.log(JSON.stringify(rightSideView(toTree([1, null, 3]))));  // [1,3]
console.log(JSON.stringify(rightSideView(toTree([]))));  // []

// Time Complexity: O(N) - each node once
// Space Complexity: O(H) - call stack
```

```python
# Approach: DFS, right side first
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

def right_side_view(root):
    out = []
    def visit(node, depth):
        if not node:
            return
        if depth == len(out):
            out.append(node.val)
        visit(node.right, depth + 1)
        visit(node.left, depth + 1)
    visit(root, 0)
    return out

print(right_side_view(to_tree([1, 2, 3, None, 5, None, 4])))  # [1, 3, 4]
print(right_side_view(to_tree([1, 2, 3, 4, None, None, None, 5])))  # [1, 3, 4, 5]
print(right_side_view(to_tree([1, None, 3])))  # [1, 3]
print(right_side_view(to_tree([])))  # []

# Time Complexity: O(N) - each node once
# Space Complexity: O(H) - call stack
```

> **Interactive animation:** `code 199-q`

<a id="6-week-6-subsets-palindromes-and-matrices-q7"></a>

#### Q7. Longest Palindromic Substring `Medium`

Return the longest contiguous part of `s` that reads the same from both sides. If several have this length, any of them is correct.

[LeetCode 5: Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) · about 25 minutes · String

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

<a id="6-week-6-subsets-palindromes-and-matrices-q7-grow-from-every-centre"></a>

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

<a id="6-week-6-subsets-palindromes-and-matrices-q8"></a>

#### Q8. Unique Paths `Medium`

A robot stands in the top left corner of an `m` by `n` grid and moves only **right** or **down**. Return the number of different paths to the bottom right corner.

[LeetCode 62: Unique Paths](https://leetcode.com/problems/unique-paths/) · about 20 minutes · Dynamic programming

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

<a id="6-week-6-subsets-palindromes-and-matrices-q8-one-row-of-the-table"></a>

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

<a id="6-week-6-subsets-palindromes-and-matrices-q8-combinations"></a>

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

<a id="6-week-6-subsets-palindromes-and-matrices-q9"></a>

#### Q9. Construct Binary Tree from Preorder and Inorder Traversal `Medium`

You get the preorder and the inorder list of a tree with different values. Build the tree and return its root.

[LeetCode 105: Construct Binary Tree from Preorder and Inorder Traversal](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/) · about 25 minutes · Binary tree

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

<a id="6-week-6-subsets-palindromes-and-matrices-q9-take-roots-from-the-front"></a>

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

---

<a id="7-week-7-combining-patterns"></a>

## 7. Week 7: Combining Patterns

### Theory

The last medium questions. Each needs a good reason **why** a step is allowed, not only the code.

1. **Two pointers with a proof**: Container With Most Water.
2. **Backtracking**: Letter Combinations of a Phone Number, Word Search.
3. **Window of fixed size**: Find All Anagrams in a String.
4. **Peel from outside**: Minimum Height Trees.
5. **Count the gaps**: Task Scheduler. **Two structures together**: LRU Cache.

<a id="7-week-7-combining-patterns-the-idea-of-the-week-a-window-of-fixed-size"></a>

#### The idea of the week: a window of fixed size

When the window moves by one, only two items change: one comes in, one goes out. Everything between them stays the same.

> **Diagram:** `th-fixed-window`

```javascript
function windowSums(nums, k) {
    const out = [];
    let sum = 0;
    for (let i = 0; i < nums.length; i++) {
        sum += nums[i];                    // comes in
        if (i >= k) sum -= nums[i - k];    // goes out
        if (i >= k - 1) out.push(sum);
    }
    return out;
}

console.log(windowSums([2, 1, 5, 1, 3], 3));  // [ 8, 7, 9 ]
```

```python
def window_sums(nums, k):
    out, total = [], 0
    for i, x in enumerate(nums):
        total += x                         # comes in
        if i >= k:
            total -= nums[i - k]           # goes out
        if i >= k - 1:
            out.append(total)
    return out

print(window_sums([2, 1, 5, 1, 3], 3))  # [8, 7, 9]
```

<a id="7-week-7-combining-patterns-two-structures-one-job"></a>

#### Two structures, one job

A map finds things quickly but knows no order. A linked list keeps an order but cannot search. Together they make a cache in which everything takes constant time.

> **Diagram:** `th-lru-cache`

> **Analogy** 🚆
>
> **Picture it — looking out of a train**
>
> At each moment a new tree appears at the front of the window and one disappears at the back. You do not count all trees again.

> **Interview**
>
> "Why may you move this pointer?" is the typical question this week. Prepare one sentence for each solution, for example: the lower line limits the water, so keeping it can never give a better result.

### Questions

<a id="7-week-7-combining-patterns-q1"></a>

#### Q1. Container With Most Water `Medium`

`height[i]` is the height of a vertical line at position `i`. Choose two lines. Together with the ground they hold water. Return the largest amount of water. The container may not be tilted.

[LeetCode 11: Container With Most Water](https://leetcode.com/problems/container-with-most-water/) · about 35 minutes · Array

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

<a id="7-week-7-combining-patterns-q1-try-every-pair"></a>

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

<a id="7-week-7-combining-patterns-q1-two-pointers-from-the-ends"></a>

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

<a id="7-week-7-combining-patterns-q2"></a>

#### Q2. Letter Combinations of a Phone Number `Medium`

On an old phone, each digit from `2` to `9` stands for three or four letters (`2` is a, b, c). Return all words that a string of digits can mean, in any order.

[LeetCode 17: Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) · about 30 minutes · Recursion

**Examples**

```text
Example 1
Input:  digits = "23"
Output: ["ad","ae","af","bd","be","bf","cd","ce","cf"]

Example 2
Input:  digits = "2"
Output: ["a","b","c"]
```

**Constraints**

- `1 <= digits.length <= 4`
- `digits[i]` is a digit in the range `[&#39;2&#39;, &#39;9&#39;]`.

**How to think about it**

1. Each digit is one decision with three or four choices. So this is a tree with one level per digit.
2. The number of answers grows with every digit, so there is no way around building them all.

> **Diagram:** `th-letter-tree`

<a id="7-week-7-combining-patterns-q2-one-level-per-digit"></a>

##### 1. One level per digit **T(4^N * N), S(N)**

Take the letters of the current digit, add each one, and continue with the next digit. Strings are not changed in place, so there is nothing to undo.

```javascript
// Approach: One level per digit
function letterCombinations(digits) {
    if (digits === "") return [];
    const keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
    const out = [];
    const go = (i, word) => {
        if (i === digits.length) { out.push(word); return; }
        for (const letter of keys[digits[i]]) go(i + 1, word + letter);
    };
    go(0, "");
    return out;
}

console.log(JSON.stringify(letterCombinations("23")));  // ["ad","ae","af","bd","be","bf","cd","ce","cf"]
console.log(JSON.stringify(letterCombinations("2")));  // ["a","b","c"]

// Time Complexity: O(4^N * N) - at most four letters per digit
// Space Complexity: O(N) - the call depth
```

```python
# Approach: One level per digit
def letter_combinations(digits):
    if digits == "":
        return []
    keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"]
    out = []

    def go(i, word):
        if i == len(digits):
            out.append(word)
            return
        for letter in keys[int(digits[i])]:
            go(i + 1, word + letter)

    go(0, "")
    return out

print(letter_combinations("23"))  # ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf']
print(letter_combinations("2"))  # ['a', 'b', 'c']

# Time Complexity: O(4^N * N) - at most four letters per digit
# Space Complexity: O(N) - the call depth
```

> **Interactive animation:** `code 17-q`

<a id="7-week-7-combining-patterns-q3"></a>

#### Q3. Word Search `Medium`

Return `true` if `word` can be built from letters of the board. Neighbouring letters of the word must be neighbours on the board (up, down, left, right). Each cell may be used only once.

[LeetCode 79: Word Search](https://leetcode.com/problems/word-search/) · about 30 minutes · Graph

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

<a id="7-week-7-combining-patterns-q3-walk-with-marks"></a>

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

<a id="7-week-7-combining-patterns-q4"></a>

#### Q4. Find All Anagrams in a String `Medium`

Return all start indexes in `s` where an anagram of `p` begins. An anagram uses the same letters in any order.

[LeetCode 438: Find All Anagrams in a String](https://leetcode.com/problems/find-all-anagrams-in-a-string/) · about 30 minutes · String

**Examples**

```text
Example 1
Input:  s = "cbaebabacd", p = "abc"
Output: [0,6]

Example 2
Input:  s = "abab", p = "ab"
Output: [0,1,2]
```

**Constraints**

- `1 <= s.length, p.length <= 3 * 10^4`
- `s` and `p` consist of lowercase English letters.

**How to think about it**

1. All anagrams of `p` have the same length. So the window has a **fixed** size.
2. When the window moves by one, one letter comes in and one goes out. Do not count everything again.

<a id="7-week-7-combining-patterns-q4-window-of-fixed-size"></a>

##### 1. Window of fixed size **T(N), S(1)**

`need` stores how many of each letter are missing in the window, and `missing` counts all missing letters together. A letter that comes in reduces both, a letter that goes out gives them back. If nothing is missing, the window is an anagram.

```javascript
// Approach: Window of fixed size
function findAnagrams(s, p) {
    const need = new Map();
    for (const ch of p) need.set(ch, (need.get(ch) ?? 0) + 1);
    const out = [];
    let missing = p.length;
    for (let right = 0; right < s.length; right++) {
        const added = need.get(s[right]) ?? 0;
        if (added > 0) missing--;
        need.set(s[right], added - 1);
        const left = right - p.length;      // the letter that goes out
        if (left >= 0) {
            const removed = need.get(s[left]);
            if (removed >= 0) missing++;
            need.set(s[left], removed + 1);
        }
        if (missing === 0) out.push(left + 1);
    }
    return out;
}

console.log(JSON.stringify(findAnagrams("cbaebabacd", "abc")));  // [0,6]
console.log(JSON.stringify(findAnagrams("abab", "ab")));  // [0,1,2]

// Time Complexity: O(N) - each letter enters and leaves once
// Space Complexity: O(1) - at most 26 counters
```

```python
# Approach: Window of fixed size
def find_anagrams(s, p):
    need = {}
    for ch in p:
        need[ch] = need.get(ch, 0) + 1
    out = []
    missing = len(p)
    for right in range(len(s)):
        added = need.get(s[right], 0)
        if added > 0:
            missing -= 1
        need[s[right]] = added - 1
        left = right - len(p)               # the letter that goes out
        if left >= 0:
            removed = need[s[left]]
            if removed >= 0:
                missing += 1
            need[s[left]] = removed + 1
        if missing == 0:
            out.append(left + 1)
    return out

print(find_anagrams("cbaebabacd", "abc"))  # [0, 6]
print(find_anagrams("abab", "ab"))  # [0, 1, 2]

# Time Complexity: O(N) - each letter enters and leaves once
# Space Complexity: O(1) - at most 26 counters
```

> **Interactive animation:** `code 438-q`

<a id="7-week-7-combining-patterns-q5"></a>

#### Q5. Minimum Height Trees `Medium`

You get a tree with `n` nodes as a list of undirected edges. Any node can be chosen as the root. Return all roots that give the **smallest height**.

[LeetCode 310: Minimum Height Trees](https://leetcode.com/problems/minimum-height-trees/) · about 30 minutes · Graph

**Examples**

```text
Example 1
Input:  n = 4, edges = [[1,0],[1,2],[1,3]]
Output: [1]

Example 2
Input:  n = 6, edges = [[3,0],[3,1],[3,2],[3,4],[5,4]]
Output: [3,4]
```

**Constraints**

- `1 <= n <= 2 * 10^4`
- `edges.length == n - 1`
- `0 <= ai, bi < n`
- `ai != bi`
- All the pairs `(ai, bi)` are distinct.
- The given input is guaranteed to be a tree and there will be no repeated edges.

**How to think about it**

1. The best roots are in the middle of the tree, as far as possible from all leaves.
2. Remove all leaves, then the new leaves, and so on, like peeling an onion. The last one or two nodes are the middle.

<a id="7-week-7-combining-patterns-q5-peel-off-the-leaves"></a>

##### 1. Peel off the leaves **T(N), S(N)**

A leaf has only one neighbour. Remove one layer of leaves per round and reduce the degree of their neighbours. A tree can have only one or two middle nodes, so stop when at most two are left.

```javascript
// Approach: Peel off the leaves
function findMinHeightTrees(n, edges) {
    if (n === 1) return [0];
    const graph = Array.from({ length: n }, () => new Set());
    for (const [a, b] of edges) {
        graph[a].add(b);
        graph[b].add(a);
    }
    let leaves = [];
    for (let v = 0; v < n; v++) if (graph[v].size === 1) leaves.push(v);
    let left = n;
    while (left > 2) {
        left -= leaves.length;
        const next = [];
        for (const leaf of leaves) {
            const [parent] = graph[leaf];
            graph[parent].delete(leaf);
            if (graph[parent].size === 1) next.push(parent);
        }
        leaves = next;
    }
    return leaves;
}

console.log(JSON.stringify(findMinHeightTrees(4, [[1, 0], [1, 2], [1, 3]])));  // [1]
console.log(JSON.stringify(findMinHeightTrees(6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]])));  // [3,4]

// Time Complexity: O(N) - each node is removed once
// Space Complexity: O(N) - the graph
```

```python
# Approach: Peel off the leaves
def find_min_height_trees(n, edges):
    if n == 1:
        return [0]
    graph = [set() for _ in range(n)]
    for a, b in edges:
        graph[a].add(b)
        graph[b].add(a)
    leaves = [v for v in range(n) if len(graph[v]) == 1]
    left = n
    while left > 2:
        left -= len(leaves)
        inner = []
        for leaf in leaves:
            parent = graph[leaf].pop()
            graph[parent].remove(leaf)
            if len(graph[parent]) == 1:
                inner.append(parent)
        leaves = inner
    return leaves

print(find_min_height_trees(4, [[1, 0], [1, 2], [1, 3]]))  # [1]
print(find_min_height_trees(6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]]))  # [3, 4]

# Time Complexity: O(N) - each node is removed once
# Space Complexity: O(N) - the graph
```

> **Interactive animation:** `code 310-q`

<a id="7-week-7-combining-patterns-q6"></a>

#### Q6. Task Scheduler `Medium`

Each letter is a task that takes one unit of time. Between two tasks with the same letter there must be **at least** `n` units. Return the shortest total time, including units in which nothing runs.

[LeetCode 621: Task Scheduler](https://leetcode.com/problems/task-scheduler/) · about 35 minutes · Heap

**Examples**

```text
Example 1
Input:  tasks = ["A","A","A","B","B","B"], n = 2
Output: 8

Example 2
Input:  tasks = ["A","C","A","B","D","B"], n = 1
Output: 6

Example 3
Input:  tasks = ["A","A","A", "B","B","B"], n = 3
Output: 10
```

**Constraints**

- `1 <= tasks.length <= 10^4`
- `tasks[i]` is an uppercase English letter.
- `0 <= n <= 100`

**How to think about it**

1. The task that appears most often causes the waiting time.
2. Either simulate it with a heap, or count the gaps that this task creates.

<a id="7-week-7-combining-patterns-q6-most-frequent-task-first"></a>

##### 1. Most frequent task first **T(T), S(1)**

Work in rounds of `n + 1` units. In each round run different tasks, those with the most repetitions first, because they cause the waiting. Put the reduced counts back afterwards. The last round may be shorter.

```javascript
// Approach: Most frequent task first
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

function leastInterval(tasks, n) {
    const count = new Map();
    for (const t of tasks) count.set(t, (count.get(t) ?? 0) + 1);
    const heap = new Heap((a, b) => a > b);
    for (const c of count.values()) heap.push(c);
    let time = 0;
    while (heap.size) {
        const again = [];
        let used = 0;
        for (let i = 0; i <= n && heap.size; i++) {
            const c = heap.pop();
            used++;
            if (c > 1) again.push(c - 1);
        }
        for (const c of again) heap.push(c);
        time += heap.size ? n + 1 : used;
    }
    return time;
}

console.log(leastInterval(["A", "A", "A", "B", "B", "B"], 2));  // 8
console.log(leastInterval(["A", "C", "A", "B", "D", "B"], 1));  // 6
console.log(leastInterval(["A", "A", "A", "B", "B", "B"], 3));  // 10

// Time Complexity: O(T) - t is the total time; the heap has at most 26 entries
// Space Complexity: O(1) - 26 counters
```

```python
# Approach: Most frequent task first
import heapq

def least_interval(tasks, n):
    count = {}
    for t in tasks:
        count[t] = count.get(t, 0) + 1
    heap = [-c for c in count.values()]
    heapq.heapify(heap)
    time = 0
    while heap:
        again, used = [], 0
        for _ in range(n + 1):
            if not heap:
                break
            c = -heapq.heappop(heap)
            used += 1
            if c > 1:
                again.append(c - 1)
        for c in again:
            heapq.heappush(heap, -c)
        time += n + 1 if heap else used
    return time

print(least_interval(["A", "A", "A", "B", "B", "B"], 2))  # 8
print(least_interval(["A", "C", "A", "B", "D", "B"], 1))  # 6
print(least_interval(["A", "A", "A", "B", "B", "B"], 3))  # 10

# Time Complexity: O(T) - t is the total time; the heap has at most 26 entries
# Space Complexity: O(1) - 26 counters
```

<a id="7-week-7-combining-patterns-q6-count-the-gaps"></a>

##### 2. Count the gaps **T(N), S(1)**

The most frequent task with `m` repetitions creates `m - 1` blocks of `n + 1` units. Behind the last block stand all tasks that also have `m` repetitions. If there are more tasks than this frame has places, no idle time is needed at all.

```javascript
// Approach: Count the gaps
function leastInterval(tasks, n) {
    const count = new Map();
    for (const t of tasks) count.set(t, (count.get(t) ?? 0) + 1);
    const highest = Math.max(...count.values());
    let last = 0;
    for (const c of count.values()) if (c === highest) last++;
    const frame = (highest - 1) * (n + 1) + last;
    return Math.max(frame, tasks.length);
}

console.log(leastInterval(["A", "A", "A", "B", "B", "B"], 2));  // 8
console.log(leastInterval(["A", "C", "A", "B", "D", "B"], 1));  // 6
console.log(leastInterval(["A", "A", "A", "B", "B", "B"], 3));  // 10

// Time Complexity: O(N) - one pass to count
// Space Complexity: O(1) - 26 counters
```

```python
# Approach: Count the gaps
def least_interval(tasks, n):
    count = {}
    for t in tasks:
        count[t] = count.get(t, 0) + 1
    highest = max(count.values())
    last = 0
    for c in count.values():
        if c == highest:
            last += 1
    frame = (highest - 1) * (n + 1) + last
    return max(frame, len(tasks))

print(least_interval(["A", "A", "A", "B", "B", "B"], 2))  # 8
print(least_interval(["A", "C", "A", "B", "D", "B"], 1))  # 6
print(least_interval(["A", "A", "A", "B", "B", "B"], 3))  # 10

# Time Complexity: O(N) - one pass to count
# Space Complexity: O(1) - 26 counters
```

> **Interactive animation:** `code 621-q`

<a id="7-week-7-combining-patterns-q7"></a>

#### Q7. LRU Cache `Medium`

Build a cache with a fixed capacity. `get(key)` returns the value or `-1`. `put(key, value)` stores or changes a value. If the cache is too full, remove the key that was **not used for the longest time**. Both operations must take constant time on average.

[LeetCode 146: LRU Cache](https://leetcode.com/problems/lru-cache/) · about 30 minutes · Linked list

**Examples**

```text
Example 1
Input:
["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]
[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]
Output:
[null, null, null, 1, null, -1, null, -1, 3, 4]
```

**Constraints**

- `1 <= capacity <= 3000`
- `0 <= key <= 10^4`
- `0 <= value <= 10^5`
- At most `2 * 10^5` calls will be made to `get` and `put`.

**How to think about it**

1. A map finds a key quickly, but it knows nothing about the order of use.
2. A doubly linked list keeps the order, and can move a node to the front in constant time. Combine the two.

<a id="7-week-7-combining-patterns-q7-map-plus-doubly-linked-list"></a>

##### 1. Map plus doubly linked list **T(1), S(N)**

The map finds the node of a key in one step. The list keeps the order: next to `head` the newest, next to `tail` the oldest. A doubly linked list can remove a node from the middle in one step. Every use moves the node to the front.

```javascript
// Approach: Map plus doubly linked list
class CacheNode {
    constructor(key, val) { this.key = key; this.value = val; this.prev = null; this.next = null; }
}

class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.nodes = new Map();
        this.head = new CacheNode(null, null);
        this.tail = new CacheNode(null, null);
        this.head.next = this.tail;
        this.tail.prev = this.head;
    }
    remove(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }
    addFront(node) {
        node.next = this.head.next;
        node.prev = this.head;
        node.next.prev = node;
        this.head.next = node;
    }
    get(key) {
        const node = this.nodes.get(key);
        if (!node) return -1;
        this.remove(node);
        this.addFront(node);
        return node.value;
    }
    put(key, val) {
        if (this.nodes.has(key)) this.remove(this.nodes.get(key));
        const node = new CacheNode(key, val);
        this.nodes.set(key, node);
        this.addFront(node);
        if (this.nodes.size > this.capacity) {
            const oldest = this.tail.prev;
            this.remove(oldest);
            this.nodes.delete(oldest.key);
        }
    }
}

const cache = new LRUCache(2);
cache.put(1, 1);
cache.put(2, 2);
console.log(cache.get(1));  // 1
cache.put(3, 3);
console.log(cache.get(2));  // -1
cache.put(4, 4);
console.log(cache.get(1));  // -1
console.log(cache.get(3));  // 3
console.log(cache.get(4));  // 4

// Time Complexity: O(1) - per operation
// Space Complexity: O(N) - one node per key
```

```python
# Approach: Map plus doubly linked list
class CacheNode:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.nodes = {}
        self.head = CacheNode(None, None)
        self.tail = CacheNode(None, None)
        self.head.next = self.tail
        self.tail.prev = self.head

    def remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def add_front(self, node):
        node.next = self.head.next
        node.prev = self.head
        node.next.prev = node
        self.head.next = node

    def get(self, key):
        node = self.nodes.get(key)
        if not node:
            return -1
        self.remove(node)
        self.add_front(node)
        return node.value

    def put(self, key, value):
        if key in self.nodes:
            self.remove(self.nodes[key])
        node = CacheNode(key, value)
        self.nodes[key] = node
        self.add_front(node)
        if len(self.nodes) > self.capacity:
            oldest = self.tail.prev
            self.remove(oldest)
            del self.nodes[oldest.key]

cache = LRUCache(2)
cache.put(1, 1)
cache.put(2, 2)
print(cache.get(1))  # 1
cache.put(3, 3)
print(cache.get(2))  # -1
cache.put(4, 4)
print(cache.get(1))  # -1
print(cache.get(3))  # 3
print(cache.get(4))  # 4

# Time Complexity: O(1) - per operation
# Space Complexity: O(N) - one node per key
```

> **Tip**
>
> A JavaScript `Map` remembers the order of insertion. Deleting and setting a key again moves it to the end, so a short version needs no list. In an interview, be ready to build the list yourself.

> **Interactive animation:** `code 146-q`

---

<a id="8-week-8-hard-questions"></a>

## 8. Week 8: Hard Questions

### Theory

Nine of the ten questions are hard, but none of them needs a new idea. They use patterns from the weeks before, with more things to keep in mind at once.

1. **Two heaps**: Find Median from Data Stream. **Heap over lists**: Merge k Sorted Lists.
2. **Window**: Minimum Window Substring.
3. **Stack**: Basic Calculator, Largest Rectangle in Histogram.
4. **BFS**: Word Ladder. **Walls from both sides**: Trapping Rain Water.
5. **Dynamic programming with binary search**: Maximum Profit in Job Scheduling.
6. **Trees**: Serialize and Deserialize Binary Tree, Kth Smallest Element in a BST.

<a id="8-week-8-hard-questions-the-idea-of-the-week-the-monotonic-stack"></a>

#### The idea of the week: the monotonic stack

The stack holds bars that still wait for a lower bar on their right side. When a lower one arrives, it answers all higher bars on the stack at once. Each bar goes in once and out once, so the time is `O(N)`. The picture shows the same idea for the next **greater** value. For the next smaller one, only the comparison is turned around.

> **Diagram:** `th-monotonic-stack`

```javascript
function nextSmaller(nums) {
    const out = Array(nums.length).fill(-1), waiting = [];
    nums.forEach((x, i) => {
        while (waiting.length && nums[waiting[waiting.length - 1]] > x) out[waiting.pop()] = x;
        waiting.push(i);
    });
    return out;
}

console.log(JSON.stringify(nextSmaller([2, 1, 5, 6, 2, 3])));  // [1,-1,2,2,-1,-1]
```

```python
def next_smaller(nums):
    out, waiting = [-1] * len(nums), []
    for i, x in enumerate(nums):
        while waiting and nums[waiting[-1]] > x:
            out[waiting.pop()] = x
        waiting.append(i)
    return out

print(next_smaller([2, 1, 5, 6, 2, 3]))  # [1, -1, 2, 2, -1, -1]
```

<a id="8-week-8-hard-questions-the-middle-of-a-stream"></a>

#### The middle of a stream

> **Diagram:** `dm42-two-heaps-median`

> **Analogy** 🏔️
>
> **Picture it — the last part of the climb**
>
> The way is steeper, but you use the same steps as before. Whoever stops often and looks at the map arrives.

> **Tip**
>
> With a hard question, solve a smaller one first. Trapping Rain Water becomes easy when you ask only for the water above **one** place.

### Questions

<a id="8-week-8-hard-questions-q1"></a>

#### Q1. Kth Smallest Element in a BST `Medium`

Return the `k`-th smallest value of a binary search tree. Counting starts at `1`.

[LeetCode 230: Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/) · about 25 minutes · Binary search tree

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

<a id="8-week-8-hard-questions-q1-collect-all-values"></a>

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

<a id="8-week-8-hard-questions-q1-stack-and-stop-early"></a>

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

<a id="8-week-8-hard-questions-q2"></a>

#### Q2. Minimum Window Substring `Hard`

Return the shortest substring of `s` that contains all characters of `t`, including repeated ones. Return `""` if there is none.

[LeetCode 76: Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) · about 30 minutes · String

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

> **Diagram:** `th-variable-window`

<a id="8-week-8-hard-questions-q2-count-the-missing-letters"></a>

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

<a id="8-week-8-hard-questions-q3"></a>

#### Q3. Serialize and Deserialize Binary Tree `Hard`

Write one function that turns a binary tree into a string, and one that builds the same tree from this string again. You may choose the format.

[LeetCode 297: Serialize and Deserialize Binary Tree](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/) · about 40 minutes · Binary tree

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

> **Diagram:** `th-tree-orders`

<a id="8-week-8-hard-questions-q3-preorder-with-marks"></a>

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

<a id="8-week-8-hard-questions-q4"></a>

#### Q4. Trapping Rain Water `Hard`

The numbers are the heights of walls that stand side by side, each with the width `1`. Return how much water stays between them after the rain.

[LeetCode 42: Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) · about 35 minutes · Stack

**Examples**

```text
Example 1
Input:  height = [0,1,0,2,1,0,1,3,2,1,2,1]
Output: 6

Example 2
Input:  height = [4,2,0,3,2,5]
Output: 9
```

**Constraints**

- `n == height.length`
- `1 <= n <= 2 * 10^4`
- `0 <= height[i] <= 10^5`

**How to think about it**

1. Do not look for whole lakes. Ask for a **single** place: how high can the water stand here?
2. It is the lower one of the highest wall on the left and the highest wall on the right.

> **Diagram:** `dm09-rainwater-bars`

<a id="8-week-8-hard-questions-q4-highest-wall-on-both-sides"></a>

##### 1. Highest wall on both sides **T(N), S(N)**

The water above place `i` reaches up to the **lower** of the two highest walls, left and right. Calculate both highest walls for every place in advance, and add `min(left, right) - height`.

```javascript
// Approach: Highest wall on both sides
function trap(height) {
    const n = height.length;
    const left = [...height], right = [...height];
    for (let i = 1; i < n; i++) left[i] = Math.max(left[i - 1], height[i]);
    for (let i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], height[i]);
    let water = 0;
    for (let i = 0; i < n; i++) water += Math.min(left[i], right[i]) - height[i];
    return water;
}

console.log(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]));  // 6
console.log(trap([4, 2, 0, 3, 2, 5]));  // 9

// Time Complexity: O(N) - three passes
// Space Complexity: O(N) - two arrays
```

```python
# Approach: Highest wall on both sides
def trap(height):
    n = len(height)
    left, right = height[:], height[:]
    for i in range(1, n):
        left[i] = max(left[i - 1], height[i])
    for i in range(n - 2, -1, -1):
        right[i] = max(right[i + 1], height[i])
    water = 0
    for i in range(n):
        water += min(left[i], right[i]) - height[i]
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))  # 6
print(trap([4, 2, 0, 3, 2, 5]))  # 9

# Time Complexity: O(N) - three passes
# Space Complexity: O(N) - two arrays
```

<a id="8-week-8-hard-questions-q4-two-pointers"></a>

##### 2. Two pointers **T(N), S(1)**

Always work on the side with the lower wall. If the left wall is lower, then on the right there is something at least as high, so the left maximum alone decides the water here.

```javascript
// Approach: Two pointers
function trap(height) {
    let left = 0, right = height.length - 1;
    let maxLeft = 0, maxRight = 0, water = 0;
    while (left < right) {
        if (height[left] <= height[right]) {
            maxLeft = Math.max(maxLeft, height[left]);
            water += maxLeft - height[left];
            left++;
        } else {
            maxRight = Math.max(maxRight, height[right]);
            water += maxRight - height[right];
            right--;
        }
    }
    return water;
}

console.log(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]));  // 6
console.log(trap([4, 2, 0, 3, 2, 5]));  // 9

// Time Complexity: O(N) - one pass
// Space Complexity: O(1) - two positions and two heights
```

```python
# Approach: Two pointers
def trap(height):
    left, right = 0, len(height) - 1
    max_left = max_right = water = 0
    while left < right:
        if height[left] <= height[right]:
            max_left = max(max_left, height[left])
            water += max_left - height[left]
            left += 1
        else:
            max_right = max(max_right, height[right])
            water += max_right - height[right]
            right -= 1
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))  # 6
print(trap([4, 2, 0, 3, 2, 5]))  # 9

# Time Complexity: O(N) - one pass
# Space Complexity: O(1) - two positions and two heights
```

> **Interactive animation:** `code 42-q`

<a id="8-week-8-hard-questions-q5"></a>

#### Q5. Find Median from Data Stream `Hard`

Numbers arrive one by one. `addNum(num)` adds a number, and `findMedian()` returns the median of all numbers so far. The median is the middle value of the sorted numbers, or the average of the two middle values.

[LeetCode 295: Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) · about 30 minutes · Heap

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

<a id="8-week-8-hard-questions-q5-two-heaps"></a>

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

<a id="8-week-8-hard-questions-q6"></a>

#### Q6. Word Ladder `Hard`

Change `beginWord` into `endWord`, one letter at a time. Every word on the way, including the last one, must be in `wordList`. Return the number of words in the **shortest** chain, including both ends, or `0` if there is none.

[LeetCode 127: Word Ladder](https://leetcode.com/problems/word-ladder/) · about 45 minutes · Graph

**Examples**

```text
Example 1
Input:  beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]
Output: 5

Example 2
Input:  beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]
Output: 0
```

**Constraints**

- `1 <= beginWord.length <= 10`
- `endWord.length == beginWord.length`
- `1 <= wordList.length <= 5000`
- `wordList[i].length == beginWord.length`
- `beginWord`, `endWord`, and `wordList[i]` consist of lowercase English letters.
- `beginWord != endWord`
- All the words in `wordList` are unique.

**How to think about it**

1. Words are nodes. Two words are neighbours if they differ in exactly one letter.
2. "Shortest" in a graph without weights means BFS.

> **Diagram:** `th-word-graph`

<a id="8-week-8-hard-questions-q6-bfs-over-words"></a>

##### 1. BFS over words **T(N * L * 26), S(N * L)**

Words are nodes, one changed letter is an edge. BFS finds the shortest chain. To find the neighbours, change each letter to all others and look in the set. Remove a word from the set when you use it: that is the visited mark.

```javascript
// Approach: BFS over words
function ladderLength(begin, end, words) {
    const left = new Set(words);
    const queue = [[begin, 1]];
    for (const [word, steps] of queue) {
        if (word === end) return steps;
        for (let i = 0; i < word.length; i++) {
            for (const ch of "abcdefghijklmnopqrstuvwxyz") {
                const next = word.slice(0, i) + ch + word.slice(i + 1);
                if (left.has(next)) {
                    left.delete(next);
                    queue.push([next, steps + 1]);
                }
            }
        }
    }
    return 0;
}

console.log(ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]));  // 5
console.log(ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log"]));  // 0

// Time Complexity: O(N * L * 26) - n words of length l, 26 changes for each letter
// Space Complexity: O(N * L) - the set and the queue
```

```python
# Approach: BFS over words
def ladder_length(begin, end, words):
    left = set(words)
    left.discard(begin)
    queue = [(begin, 1)]
    for word, steps in queue:
        if word == end:
            return steps
        for i in range(len(word)):
            for ch in "abcdefghijklmnopqrstuvwxyz":
                changed = word[:i] + ch + word[i + 1:]
                if changed in left:
                    left.remove(changed)
                    queue.append((changed, steps + 1))
    return 0

print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]))  # 5
print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log"]))  # 0

# Time Complexity: O(N * L * 26) - n words of length l, 26 changes for each letter
# Space Complexity: O(N * L) - the set and the queue
```

<a id="8-week-8-hard-questions-q6-bfs-with-patterns"></a>

##### 2. BFS with patterns **T(N * L^2), S(N * L^2)**

Trying all 26 letters at each place wastes time. Instead, group the words by pattern: `hot` belongs to `*ot`, `h*t` and `ho*`. Words with the same pattern are neighbours.

```javascript
// Approach: BFS with patterns
function ladderLength(beginWord, endWord, wordList) {
    const groups = new Map();
    const patterns = (word) => [...word].map((_, i) => word.slice(0, i) + "*" + word.slice(i + 1));
    for (const word of wordList) {
        for (const p of patterns(word)) {
            if (!groups.has(p)) groups.set(p, []);
            groups.get(p).push(word);
        }
    }
    const seen = new Set([beginWord]);
    const queue = [[beginWord, 1]];
    for (const [word, steps] of queue) {
        if (word === endWord) return steps;
        for (const p of patterns(word)) {
            for (const next of groups.get(p) ?? []) {
                if (seen.has(next)) continue;
                seen.add(next);
                queue.push([next, steps + 1]);
            }
        }
    }
    return 0;
}

console.log(ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]));  // 5
console.log(ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log"]));  // 0

// Time Complexity: O(N * L^2) - L patterns of length L per word
// Space Complexity: O(N * L^2) - the patterns
```

```python
# Approach: BFS with patterns
def ladder_length(begin_word, end_word, word_list):
    groups = {}
    def patterns(word):
        return [word[:i] + "*" + word[i + 1:] for i in range(len(word))]
    for word in word_list:
        for p in patterns(word):
            if p not in groups:
                groups[p] = []
            groups[p].append(word)
    seen = {begin_word}
    queue = [(begin_word, 1)]
    for word, steps in queue:
        if word == end_word:
            return steps
        for p in patterns(word):
            for near in groups.get(p, []):
                if near in seen:
                    continue
                seen.add(near)
                queue.append((near, steps + 1))
    return 0

print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]))  # 5
print(ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log"]))  # 0

# Time Complexity: O(N * L^2) - L patterns of length L per word
# Space Complexity: O(N * L^2) - the patterns
```

> **Interactive animation:** `code 127-q`

<a id="8-week-8-hard-questions-q7"></a>

#### Q7. Basic Calculator `Hard`

Calculate the value of a text with numbers, `+`, `-`, brackets and spaces. A minus may also stand directly in front of a number or a bracket. You may not use a function such as `eval`.

[LeetCode 224: Basic Calculator](https://leetcode.com/problems/basic-calculator/) · about 40 minutes · Stack

**Examples**

```text
Example 1
Input:  s = "1 + 1"
Output: 2

Example 2
Input:  s = " 2-1 + 2 "
Output: 3

Example 3
Input:  s = "(1+(4+5+2)-3)+(6+8)"
Output: 23
```

**Constraints**

- `1 <= s.length <= 3 * 10^5`
- `s` consists of digits, `&#39;+&#39;`, `&#39;-&#39;`, `&#39;(&#39;`, `&#39;)&#39;`, and `&#39; &#39;`.
- `s` represents a valid expression.
- `&#39;+&#39;` is not used as a unary operation (i.e., `"+1"` and `"+(2 + 3)"` is invalid).
- `&#39;-&#39;` could be used as a unary operation (i.e., `"-1"` and `"-(2 + 3)"` is valid).
- There will be no two consecutive operators in the input.
- Every number and running calculation will fit in a signed 32-bit integer.

**How to think about it**

1. Without brackets, you add every number with the sign in front of it.
2. At an opening bracket you start a small calculation of your own. The one outside has to wait: that is a stack.

> **Diagram:** `th-bracket-depth`

<a id="8-week-8-hard-questions-q7-stack-for-the-outer-sums"></a>

##### 1. Stack for the outer sums **T(N), S(N)**

Keep the sum so far and the current sign. At `(`, put both on the stack and start again from `0`. At `)`, the inner sum is finished: multiply it by the sign before the bracket and add it to the outer sum.

```javascript
// Approach: Stack for the outer sums
function calculate(s) {
    const stack = [];
    let sum = 0, sign = 1, number = 0;
    for (const ch of s) {
        if (ch >= "0" && ch <= "9") {
            number = number * 10 + Number(ch);
        } else if (ch === "+" || ch === "-") {
            sum += sign * number;
            number = 0;
            sign = ch === "+" ? 1 : -1;
        } else if (ch === "(") {
            stack.push([sum, sign]);
            sum = 0;
            sign = 1;
        } else if (ch === ")") {
            sum += sign * number;
            number = 0;
            const [outer, before] = stack.pop();
            sum = outer + before * sum;
            sign = 1;
        }
    }
    return sum + sign * number;
}

console.log(calculate("1 + 1"));  // 2
console.log(calculate(" 2-1 + 2 "));  // 3
console.log(calculate("(1+(4+5+2)-3)+(6+8)"));  // 23

// Time Complexity: O(N) - each character once
// Space Complexity: O(N) - open brackets
```

```python
# Approach: Stack for the outer sums
def calculate(s):
    stack = []
    total, sign, number = 0, 1, 0
    for ch in s:
        if ch.isdigit():
            number = number * 10 + int(ch)
        elif ch in "+-":
            total += sign * number
            number = 0
            sign = 1 if ch == "+" else -1
        elif ch == "(":
            stack.append((total, sign))
            total, sign = 0, 1
        elif ch == ")":
            total += sign * number
            number = 0
            outer, before = stack.pop()
            total = outer + before * total
            sign = 1
    return total + sign * number

print(calculate("1 + 1"))  # 2
print(calculate(" 2-1 + 2 "))  # 3
print(calculate("(1+(4+5+2)-3)+(6+8)"))  # 23

# Time Complexity: O(N) - each character once
# Space Complexity: O(N) - open brackets
```

> **Interactive animation:** `code 224-q`

<a id="8-week-8-hard-questions-q8"></a>

#### Q8. Maximum Profit in Job Scheduling `Hard`

Job `i` runs from `startTime[i]` to `endTime[i]` and brings `profit[i]`. Choose jobs that do not overlap, so that the total profit is as large as possible. A job may start exactly when another one ends.

[LeetCode 1235: Maximum Profit in Job Scheduling](https://leetcode.com/problems/maximum-profit-in-job-scheduling/) · about 45 minutes · Binary search

**Examples**

```text
Example 1
Input:  startTime = [1,2,3,3], endTime = [3,4,5,6], profit = [50,10,40,70]
Output: 120

Example 2
Input:  startTime = [1,2,3,4,6], endTime = [3,5,10,6,9], profit = [20,20,100,70,60]
Output: 150

Example 3
Input:  startTime = [1,1,1], endTime = [2,3,4], profit = [5,6,4]
Output: 6
```

**Constraints**

- `1 <= startTime.length == endTime.length == profit.length <= 5 * 10^4`
- `1 <= startTime[i] < endTime[i] <= 10^9`
- `1 <= profit[i] <= 10^4`

**How to think about it**

1. Greedy fails here: one long job can bring more than several short ones.
2. For each job there are only two choices: take it or skip it. If you take a job, continue with the first job that starts after its end.
3. The jobs are sorted, so a binary search finds that job.

> **Diagram:** `th-take-skip`

<a id="8-week-8-hard-questions-q8-take-or-skip-from-the-back"></a>

##### 1. Take or skip, from the back **T(N log N), S(N)**

Sort by start. `best[i]` is the largest profit from job `i` on. Skip the job: `best[i + 1]`. Take it: its profit plus the best from the first job that starts at or after its end.

```javascript
// Approach: Take or skip, from the back
function jobScheduling(startTime, endTime, profit) {
    const jobs = startTime.map((s, i) => [s, endTime[i], profit[i]]).sort((a, b) => a[0] - b[0]);
    const best = Array(jobs.length + 1).fill(0);
    for (let i = jobs.length - 1; i >= 0; i--) {
        const [, end, gain] = jobs[i];
        let low = i + 1, high = jobs.length;
        while (low < high) {
            const mid = (low + high) >> 1;
            if (jobs[mid][0] >= end) high = mid;
            else low = mid + 1;
        }
        best[i] = Math.max(best[i + 1], gain + best[low]);
    }
    return best[0];
}

console.log(jobScheduling([1, 2, 3, 3], [3, 4, 5, 6], [50, 10, 40, 70]));  // 120
console.log(jobScheduling([1, 2, 3, 4, 6], [3, 5, 10, 6, 9], [20, 20, 100, 70, 60]));  // 150
console.log(jobScheduling([1, 1, 1], [2, 3, 4], [5, 6, 4]));  // 6

// Time Complexity: O(N log N) - sorting, and one search per job
// Space Complexity: O(N) - the table
```

```python
# Approach: Take or skip, from the back
from bisect import bisect_left

def job_scheduling(start_time, end_time, profit):
    jobs = sorted(zip(start_time, end_time, profit))
    starts = [job[0] for job in jobs]
    best = [0] * (len(jobs) + 1)
    for i in range(len(jobs) - 1, -1, -1):
        start, end, gain = jobs[i]
        following = bisect_left(starts, end)
        best[i] = max(best[i + 1], gain + best[following])
    return best[0]

print(job_scheduling([1, 2, 3, 3], [3, 4, 5, 6], [50, 10, 40, 70]))  # 120
print(job_scheduling([1, 2, 3, 4, 6], [3, 5, 10, 6, 9], [20, 20, 100, 70, 60]))  # 150
print(job_scheduling([1, 1, 1], [2, 3, 4], [5, 6, 4]))  # 6

# Time Complexity: O(N log N) - sorting, and one search per job
# Space Complexity: O(N) - the table
```

> **Interactive animation:** `code 1235-q`

<a id="8-week-8-hard-questions-q9"></a>

#### Q9. Merge k Sorted Lists `Hard`

You get an array of `k` sorted linked lists. Merge all of them into one sorted list.

[LeetCode 23: Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/) · about 30 minutes · Heap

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

<a id="8-week-8-hard-questions-q9-heap-with-the-front-of-each-list"></a>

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

<a id="8-week-8-hard-questions-q9-merge-in-pairs"></a>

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

<a id="8-week-8-hard-questions-q10"></a>

#### Q10. Largest Rectangle in Histogram `Hard`

The numbers are the heights of bars that stand side by side, each with the width `1`. Return the area of the largest rectangle that fits inside the histogram.

[LeetCode 84: Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/) · about 35 minutes · Stack

**Examples**

```text
Example 1
Input:  heights = [2,1,5,6,2,3]
Output: 10

Example 2
Input:  heights = [2,4]
Output: 4
```

**Constraints**

- `1 <= heights.length <= 10^5`
- `0 <= heights[i] <= 10^4`

**How to think about it**

1. The largest rectangle has the full height of some bar. So ask for each bar how far it can extend.
2. It ends at the first **lower** bar on each side. "The nearest smaller value" is the job of a monotonic stack.

<a id="8-week-8-hard-questions-q10-rising-stack"></a>

##### 1. Rising stack **T(N), S(N)**

The largest rectangle has the full height of some bar. That bar can extend until a lower bar on each side. Keep a rising stack. When a lower bar arrives, it is the right limit for the bars that it removes, and the bar below in the stack is the left limit. A last bar of height `0` empties the stack.

```javascript
// Approach: Rising stack
function largestRectangleArea(heights) {
    const stack = [];
    let best = 0;
    for (let i = 0; i <= heights.length; i++) {
        const now = i === heights.length ? 0 : heights[i];
        while (stack.length && heights[stack[stack.length - 1]] >= now) {
            const height = heights[stack.pop()];
            const before = stack.length ? stack[stack.length - 1] : -1;
            best = Math.max(best, height * (i - before - 1));
        }
        stack.push(i);
    }
    return best;
}

console.log(largestRectangleArea([2, 1, 5, 6, 2, 3]));  // 10
console.log(largestRectangleArea([2, 4]));  // 4

// Time Complexity: O(N) - every bar is pushed and popped once
// Space Complexity: O(N) - the stack
```

```python
# Approach: Rising stack
def largest_rectangle_area(heights):
    stack, best = [], 0
    for i in range(len(heights) + 1):
        now = 0 if i == len(heights) else heights[i]
        while stack and heights[stack[-1]] >= now:
            height = heights[stack.pop()]
            before = stack[-1] if stack else -1
            best = max(best, height * (i - before - 1))
        stack.append(i)
    return best

print(largest_rectangle_area([2, 1, 5, 6, 2, 3]))  # 10
print(largest_rectangle_area([2, 4]))  # 4

# Time Complexity: O(N) - every bar is pushed and popped once
# Space Complexity: O(N) - the stack
```

> **Interactive animation:** `code 84-q`

---

<a id="9-pattern-guide-and-checklists"></a>

## 9. Pattern Guide and Checklists

### Guide

Use this page for the last revision. It leads from the words in a question to the idea that solves it.

<a id="9-pattern-guide-and-checklists-from-the-constraints-to-the-time-you-need"></a>

#### From the constraints to the time you need

1. `n` up to about 20: trying all subsets is fine, `O(2^N)`.
2. `n` up to about 1,000: two loops are fine, `O(N^2)`.
3. `n` up to about 100,000: you need `O(N log N)` or `O(N)`.
4. Values up to about a billion with a yes or no question: binary search, `O(log N)`.

> **Diagram:** `dm78-complexity-growth`

<a id="9-pattern-guide-and-checklists-from-the-words-to-the-pattern"></a>

#### From the words to the pattern

1. Two sorted ends, pairs, water between walls: **Two pointers**. [3Sum](#3-week-3-windows-intervals-and-bfs-q5), [Container With Most Water](#7-week-7-combining-patterns-q1), [Valid Palindrome](#1-week-1-easy-basics-q5), [Trapping Rain Water](#8-week-8-hard-questions-q4), [Sort Colors](#5-week-5-backtracking-and-groups-q8)
2. Have I seen this before? How often?: **Hash map or set**. [Two Sum](#1-week-1-easy-basics-q1), [Contains Duplicate](#2-week-2-searching-counting-and-trees-q11), [Valid Anagram](#1-week-1-easy-basics-q7), [Ransom Note](#2-week-2-searching-counting-and-trees-q2), [Longest Palindrome](#2-week-2-searching-counting-and-trees-q4)
3. Longest or shortest contiguous part: **Sliding window**. [Longest Substring Without Repeating Characters](#3-week-3-windows-intervals-and-bfs-q4), [Minimum Window Substring](#8-week-8-hard-questions-q2), [Find All Anagrams in a String](#7-week-7-combining-patterns-q4)
4. Best value up to here: **One pass with a running value**. [Best Time to Buy and Sell Stock](#1-week-1-easy-basics-q4), [Maximum Subarray](#2-week-2-searching-counting-and-trees-q12), [Product of Array Except Self](#4-week-4-graphs-tries-and-first-dp-q4), [Majority Element](#2-week-2-searching-counting-and-trees-q6)
5. Sorted, rotated, or 'no no yes yes': **Binary search**. [Binary Search](#1-week-1-easy-basics-q8), [First Bad Version](#2-week-2-searching-counting-and-trees-q1), [Search in Rotated Sorted Array](#5-week-5-backtracking-and-groups-q1), [Time Based Key-Value Store](#5-week-5-backtracking-and-groups-q6)
6. Middle, cycle, or n-th from the end of a list: **Fast and slow pointers**. [Linked List Cycle](#1-week-1-easy-basics-q12), [Middle of the Linked List](#2-week-2-searching-counting-and-trees-q9)
7. The last one opened is closed first; nearest smaller value: **Stack**. [Valid Parentheses](#1-week-1-easy-basics-q2), [Min Stack](#4-week-4-graphs-tries-and-first-dp-q5), [Evaluate Reverse Polish Notation](#3-week-3-windows-intervals-and-bfs-q8), [Basic Calculator](#8-week-8-hard-questions-q7), [Largest Rectangle in Histogram](#8-week-8-hard-questions-q10), [Implement Queue using Stacks](#1-week-1-easy-basics-q13)
8. Ranges of time or numbers: **Sort the intervals**. [Insert Interval](#3-week-3-windows-intervals-and-bfs-q1), [Merge Intervals](#5-week-5-backtracking-and-groups-q4)
9. Depth, balance or path in a tree: **DFS, answers from below**. [Maximum Depth of Binary Tree](#2-week-2-searching-counting-and-trees-q10), [Balanced Binary Tree](#1-week-1-easy-basics-q11), [Diameter of Binary Tree](#2-week-2-searching-counting-and-trees-q8), [Lowest Common Ancestor of a Binary Tree](#5-week-5-backtracking-and-groups-q5)
10. Row by row, fewest steps, spreading: **BFS**. [Binary Tree Level Order Traversal](#3-week-3-windows-intervals-and-bfs-q6), [Binary Tree Right Side View](#6-week-6-subsets-palindromes-and-matrices-q6), [Rotting Oranges](#4-week-4-graphs-tries-and-first-dp-q8), [01 Matrix](#3-week-3-windows-intervals-and-bfs-q2), [Word Ladder](#8-week-8-hard-questions-q6)
11. Areas that belong together in a grid: **Walk through the grid**. [Number of Islands](#4-week-4-graphs-tries-and-first-dp-q7), [Flood Fill](#1-week-1-easy-basics-q9)
12. This before that: **Topological sort**. [Course Schedule](#4-week-4-graphs-tries-and-first-dp-q1), [Minimum Height Trees](#7-week-7-combining-patterns-q5)
13. Joining groups: **Union-find**. [Accounts Merge](#5-week-5-backtracking-and-groups-q7)
14. Return all ...: **Backtracking**. [Combination Sum](#5-week-5-backtracking-and-groups-q2), [Permutations](#5-week-5-backtracking-and-groups-q3), [Subsets](#6-week-6-subsets-palindromes-and-matrices-q5), [Letter Combinations of a Phone Number](#7-week-7-combining-patterns-q2), [Word Search](#7-week-7-combining-patterns-q3)
15. Number of ways, fewest, largest, is it possible: **Dynamic programming**. [Climbing Stairs](#2-week-2-searching-counting-and-trees-q3), [Coin Change](#4-week-4-graphs-tries-and-first-dp-q3), [Word Break](#6-week-6-subsets-palindromes-and-matrices-q1), [Partition Equal Subset Sum](#6-week-6-subsets-palindromes-and-matrices-q2), [Unique Paths](#6-week-6-subsets-palindromes-and-matrices-q8)
16. K largest, k closest, median, merge k lists: **Heap**. [K Closest Points to Origin](#3-week-3-windows-intervals-and-bfs-q3), [Merge k Sorted Lists](#8-week-8-hard-questions-q9), [Find Median from Data Stream](#8-week-8-hard-questions-q5), [Task Scheduler](#7-week-7-combining-patterns-q6)
17. Many words with common beginnings: **Trie**. [Implement Trie (Prefix Tree)](#4-week-4-graphs-tries-and-first-dp-q2)
18. Single bits, no plus sign: **Bit operators**. [Add Binary](#2-week-2-searching-counting-and-trees-q7)

> **Diagram:** `th-pattern-chooser`

<a id="9-pattern-guide-and-checklists-a-plan-for-each-question"></a>

#### A plan for each question

1. Repeat the question in your own words. Ask about empty input, equal values and negative numbers.
2. Solve one sample by hand, and watch what you do.
3. Say the simple solution and its time.
4. Name the repeated work, and choose the pattern that removes it.
5. Write the code, and say what each part is for.
6. Follow your code line by line with a small sample. Then say time and memory.

> **Diagram:** `th-solve-steps`

<a id="9-pattern-guide-and-checklists-check-before-you-say-done"></a>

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
