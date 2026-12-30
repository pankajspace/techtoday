<!--
Source: git-course.html
Title: Git Course | TechToday
Description: A complete Git course from everyday fundamentals (three trees, commits, branches, staging, diffs, undo, merging, conflicts, rebase, stash, remotes, tags, reflog) to advanced internals, history surgery, hooks, bisect, worktrees, scaling, packfiles, and signing. With diagrams, animations, 125 worked questions, real error messages, and the changes planned for Git 3.0.
Theme-color: #0b0d10
Stylesheets: git-study.css, ../../site-header.css
Scripts: git-diagrams.js, git-viz.js, git-study.js
-->

Navigation: [TechToday](../../index.html) · [← Git Courses](git-courses.html)

<a id="git-course"></a>

# Git

Updated on 29 Dec 2026

Start with **Basic** to build a solid mental model of everyday Git — three trees, immutable snapshot commits, lightweight branch pointers, merging, rebasing, remotes, and safe recovery — then move to **Advanced** once those workflows feel natural to master the object database, plumbing, history surgery, team workflows, scaling, and security. Press **Play** on any animation to watch the commit graph and trees move step by step, and read the output comments on every snippet to see what Git prints. Commit hashes in your own repository will be different, because they contain your name and the time. The outputs were checked with Git 2.98 (December 2026); where an older version behaves differently, the text says so.

> **Key idea**
>
> Three ideas carry almost all of Git. **Everything is content-addressed** — an object's name is the hash of what is inside it, so nothing can be edited in place, only added. **A commit is a full snapshot plus pointers to its parents** — history is a graph of snapshots, and diffs are computed on demand, never stored. And **a branch is a 41-byte file holding one commit id** — so branching, merging, and moving work are all just writing a different id into a small file. Hold those three and every command stops being arbitrary.

<a id="table-of-contents"></a>

## Table of Contents

**Basic**

1. [The Three Trees — Working Tree, Index, HEAD](#1-three-trees)
2. [Commits Are Snapshots, and the Hash Is the Name](#2-commits-and-hashes)
3. [Branches Are Pointers — and So Is HEAD](#3-branches-and-head)
4. [Setup, Config Basics, and `.gitignore`](#4-setup-and-ignoring)
5. [Staging Deliberately (`add -p`) and Writing Good Commits](#5-staging-and-committing)
6. [Reading What Changed — `status`, `diff`, `log`](#6-reading-history-and-diffs)
7. [Undoing — `restore`, `reset`, and `revert`](#7-undoing-safely)
8. [Branching and Merging (Fast-Forward & Three-Way)](#8-branching-and-merging)
9. [Merge Conflicts — What They Are and How to Resolve Them](#9-merge-conflicts)
10. [Rebase vs Merge, and the Golden Rule](#10-rebase-vs-merge)
11. [Moving Work Around — `stash` and `cherry-pick`](#11-stash-and-cherry-pick)
12. [Remotes — `fetch`, `pull`, `push`, and Upstreams](#12-remotes-fetch-pull-push)
13. [Tags and Releases (Lightweight vs Annotated)](#13-tags-and-releases)
14. [Getting Out of Trouble with `reflog`](#14-reflog-and-rescue)
15. [Basic Recap](#15-basic-recap)

**Advanced**

16. [Inside `.git/` — The Repository on Disk](#16-repository-on-disk)
17. [Content-Addressable Storage — Blobs, SHA-1/SHA-256 & Compression](#17-blobs-and-content-addressing)
18. [Trees, Modes, and the Binary Index](#18-trees-and-index-format)
19. [Commits, Parents, and the DAG](#19-commits-parents-and-dag)
20. [Refs, `packed-refs`, Symrefs, and Detached HEAD](#20-refs-packed-refs-and-detached-head)
21. [Pathspecs, `.gitignore` Precedence, and `.gitattributes`](#21-pathspecs-and-ignore-precedence)
22. [Revision Ranges (`..`, `...`), Graph Filtering, and `log` Archaeology](#22-log-revision-ranges-and-filtering)
23. [The Four Diffs, Patience/Histogram Algorithms, and `range-diff`](#23-four-diffs-and-diff-algorithms)
24. [`show`, `blame -C`, and Pickaxe (`-S` / `-G`) Archaeology](#24-blame-pickaxe-and-show)
25. [`reset` Modes, Path-Level Reset, and `git clean`](#25-reset-and-clean-in-depth)
26. [Merge Strategies (`ort`, `ours`, `subtree`), Merge Base, and Options](#26-merge-strategies-and-ort)
27. [`diff3`/`zdiff3` Conflict Styles and `git rerere`](#27-rerere-and-conflict-styles)
28. [Interactive Rebase, `fixup!`, `--autosquash`, and `--exec`](#28-interactive-rebase-and-autosquash)
29. [`rebase --onto`, Stacked Branches (`--update-refs`), and History Surgery](#29-rebase-onto-and-update-refs)
30. [Patches, `format-patch`, `am`, and `apply`](#30-patches-format-patch-and-am)
31. [Reflog Expiration, `fsck --lost-found`, and Dangling Object Recovery](#31-reflog-internals-and-dangling-recovery)
32. [The Remote Model, Fetch/Push Refspecs, and Pruning](#32-remote-model-and-refspecs)
33. [Tracking Branches, `push.default`, `--force-with-lease`, and `--force-if-includes`](#33-tracking-branches-and-push-policies)
34. [Branching Strategies (Trunk-Based, GitHub Flow, Git Flow) and PR Hygiene](#34-branching-strategies-and-pr-workflows)
35. [Client & Server Hooks, `core.hooksPath`, and CI Automation](#35-hooks-and-automation)
36. [`git bisect` and Automated Bug Hunting (`bisect run`)](#36-bisect-and-automated-bug-hunting)
37. [Parallel Checkouts with `git worktree`](#37-worktrees)
38. [Submodules, Subtrees, Sparse Checkout, Partial Clone, and LFS](#38-submodules-subtrees-and-monorepos)
39. [Packfiles, Delta Compression, `gc`, Commit-Graph, and `git maintenance`](#39-packfiles-gc-and-maintenance)
40. [Commit Signing (GPG & SSH), Verification, and Scrubbing Secrets (`git-filter-repo`)](#40-security-signing-and-scrubbing)
41. [Case Study: The Friday Hotfix](#41-case-study)
42. [How to Approach Different Kinds of Git Problems](#42-how-to-approach)
43. [Mental Models & Visualisation Guide](#43-mental-models)
44. [Tips, Heuristics & Common Pitfalls](#44-tips-and-pitfalls)
45. [Cheat Sheet, Templates & Where to Go Next](#45-cheat-sheet)
---

<a id="basic"></a>

## Basic

The everyday Git mental model and commands you use every week — stop here and you can work cleanly and recover from mistakes on any team.

<a id="unit-1"></a>

## Unit 1 — How Git Thinks

The three structural ideas underneath every Git command: the three trees, snapshot commits, and branches as lightweight pointers.

<a id="1-three-trees"></a>

## 1. The Three Trees — Working Tree, Index, HEAD

### Theory

- **Working tree** `plain files on disk` <!-- ok -->
- **Index** `single binary file` <!-- good -->
- **HEAD** `immutable snapshot` <!-- great -->

At any moment a tracked file exists in three places at once, and all three can disagree. The **working tree** is the ordinary directory you edit — plain files on disk with no Git magic inside them. The **index** (also called the staging area or cache) is a single binary file, `.git/index`, holding the complete proposed next commit: every path, its file mode, and the hash of its content. **HEAD** resolves to your last commit, which is immutable and stored in `.git/objects`. Almost every Git command is simply a copy between these three trees.

> **Analogy** 📦
>
> **Picture it — packing a parcel**
>
> Your desk is the working tree: items are half-finished, scattered, and you rearrange them freely. The open cardboard box is the index: you place only the items that belong in *this* shipment inside, and you can pull items back out until you tape it shut. Taping the box and writing a tracking number on it is `git commit` — once sealed, the parcel is immutable, and changing your mind means sending a second parcel.

> **Interactive animation:** `three-trees` — rendered by the page script in the HTML version.

Translate every daily command into which tree it copies from and to:

1. `git add <file>` copies **working tree → index**.
2. `git commit` copies **index → new HEAD commit**.
3. `git restore <file>` copies **index → working tree** (discards unstaged edits).
4. `git restore --staged <file>` copies **HEAD → index** (unstages without touching disk).
5. `git reset` moves the current branch pointer. It then copies **HEAD → index** (`--mixed`, the default), or **HEAD → index and working tree** (`--hard`), or nothing more (`--soft`).

> **Diagram:** `three-trees-copies` — Every daily command copies from one tree to another. Forward: working tree → `git add` → index → `git commit` → HEAD. Backward: HEAD → `git restore --staged` → index → `git restore` → working tree (the edit on disk is gone).

```bash
# Inspect all three trees at once
git status --short
#  M README.md
# MM app.py
# A  new.py
# ?? scratch.txt

# Inspect what is inside the index and inside HEAD's root tree
git ls-files --stage
# 100644 0805455a24b6c68fbc38d0fa5d121f735984285d 0	README.md
# 100644 8cde7829c178ede96040e03f17c416d15bdacd01 0	app.py
# 100644 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d 0	new.py
# (app.py already has the staged version, and new.py is listed, but scratch.txt is not)

git cat-file -p 'HEAD^{tree}'
# 100644 blob 0805455a24b6c68fbc38d0fa5d121f735984285d	README.md
# 100644 blob 11b15b1a4584b08fa423a57964bdbf018b0da0d5	app.py
```

#### Reading the two letters of `git status --short`

Each line starts with two letters. They are two comparisons, side by side:

1. The **left** letter compares `HEAD` with the index: this is what the next commit will contain.
2. The **right** letter compares the index with the working tree: this is what is not staged yet.
3. A space means "no difference in this comparison".

```text
 M README.md     left empty, right M  → edited, not staged
M  app.js        left M, right empty  → edited and staged
MM app.js        both                 → staged, then edited again
A  new.js        left A               → new file, staged
?? scratch.txt   both ?               → Git does not track this file
UU config.txt    both U               → merge conflict (§9)
```

> **Diagram:** `status-letters` — The two status letters are two comparisons. HEAD → index gives the left letter, index → working tree gives the right letter. `MM` means that both comparisons found a difference.

#### When to Use It & How to Approach Problems with It

1. **Not sure what a command will change?** Ask which tree it copies from and which it copies to: working tree, index or `HEAD`.
2. **A messy folder and two ideas in it?** Stage only what belongs in the first commit, check `git diff --staged`, then commit.
3. **Before `git restore <file>`:** it copies from the index, not from `HEAD`, and discards your unstaged edits.
4. **Staged too much?** `git restore --staged <file>` takes it out of the index and leaves the file on disk alone. All the undo commands are in [topic 7](#7-undoing-safely).

- **Strength — the index enables clean, atomic commits** Because staging is separate from committing, you can have five unrelated edits on disk and ship them as five focused commits that reviewers can read and `git revert` or `git bisect` can isolate cleanly.
- **Weakness — the working tree has no safety net** Git only protects objects written to `.git/objects`. An uncommitted, unstaged edit exists in one place only, so `git restore <file>` destroys it permanently with no reflog entry.

> **Warning**
>
> **The `MM` trap.** If you stage `app.py`, edit it again, and run `git commit`, the commit contains the *earlier* staged version, not your latest disk edit. `git status --short` warns you with `MM` (first column: staged change; second column: further unstaged change). Run `git add app.py` again or inspect `git diff --staged` before committing.

### Questions

1. Turn a messy working tree into two clean commits

You edited six files on disk: two fix a bug, three are a refactor, and one holds a temporary debug `print`. How do you turn that messy working tree into two clean commits without shipping the debug line?

#### 1. Stage Through the Index **Debug line stays out**

Use the index as a staging filter. Stage only the two bug-fix files, inspect `git diff --staged` to verify the exact bytes about to be committed, and commit. Then stage the three refactor files (with `add -p` if any file mixes concerns), verify again, and commit. Finally, discard the temporary debug file with `git restore`.

```bash
git add src/parser.py src/parser_test.py
git diff --staged --stat
#  src/parser.py      | 4 ++--
#  src/parser_test.py | 6 ++++++
#  2 files changed, 8 insertions(+), 2 deletions(-)
git commit -m "fix: reject empty config keys"
# [main 3c1a9f2] fix: reject empty config keys
#  2 files changed, 8 insertions(+), 2 deletions(-)

git add src/client.py src/http.py src/retry.py
git commit -m "refactor: extract retry policy"
# [main 8b4d2e1] refactor: extract retry policy
#  3 files changed, 42 insertions(+), 19 deletions(-)

git restore src/debug_helper.py
git status --short
# (empty — working tree clean)
```

2. Which number is in the file after `git restore`?

You wrote `2` into `limit.txt` and ran `git add limit.txt`. Then you wrote `3` and ran `git restore limit.txt`. Which number is in the file now, and is the other one lost?

#### 1. Restore Copies From Index **File holds 2**

The file contains `2`. `git restore <file>` copies from the **index**, not from `HEAD`, and the index holds the version that you staged. The `3` is gone, because it was never copied into Git. If you also want to throw away the staged version, name both places: `git restore --staged --worktree limit.txt` copies from `HEAD` into the index and onto the disk.

```bash
echo 2 > limit.txt && git add limit.txt
echo 3 > limit.txt
git restore limit.txt
cat limit.txt
# 2

git restore --staged --worktree limit.txt
cat limit.txt
# 1        (the committed value)
```

> **Interactive animation:** `q-1-restore-source`

3. What do `commit`, `commit -a` and `commit b.js` include?

`a.js` is staged and `b.js` is edited but not staged. What exactly do `git commit -m "x"`, `git commit -am "x"` and `git commit -m "x" b.js` put into the commit?

#### 1. Compare What Gets Staged **Three different commits**

1. `git commit` takes the index as it is: only `a.js`.
2. `git commit -a` first stages every **tracked** file that changed: `a.js` and `b.js`. New files (`??`) are still left out.
3. `git commit b.js` takes the version of `b.js` from the disk and ignores what else is staged: only `b.js`. `a.js` stays staged for a later commit.

```bash
git commit -m "fix: only b" b.js
# [main c7a98c8] fix: only b
#  1 file changed, 1 insertion(+), 1 deletion(-)

git status --short
# M  a.js
```

<a id="2-commits-and-hashes"></a>

## 2. Commits Are Snapshots, and the Hash Is the Name

### Theory

- **Object types** `4 (blob, tree, commit, tag)` <!-- great -->
- **Object lookup** `by hash, not by path` <!-- great -->
- **Stored diffs** `none (computed on demand)` <!-- good -->

A commit does not store a diff against the previous commit. It stores the hash of a **complete directory snapshot** (a root `tree` object), plus the author, committer, message, and parent commit hashes. Every diff you see in Git is computed on the fly by comparing two snapshots. This stays fast and compact because every object is **content-addressed**: its ID is the cryptographic hash of its contents, so unchanged files share the exact same blob object across hundreds of commits.

> **Analogy** 🎞️
>
> **Picture it — a photo album with shared prints**
>
> Each commit is a photograph of your entire desk at a point in time, not a list of instructions like "move pen 3 cm left". If a book on your desk did not move between Tuesday and Wednesday, Wednesday's photo simply points to the exact same print of that book instead of storing a second copy.

> **Diagram:** `snapshot-sharing` — Two commits, two full snapshots, and the unchanged file is stored once. commit 1 → tree 1 → blob `11b15b1` (`app.py`) and blob `0805455` (`README.md`); commit 2 → tree 2 → the same blob `0805455` and one new blob `8cde782` (`app.py`).

> **Interactive animation:** `content-addressing` — rendered by the page script in the HTML version.

Because a commit's hash covers its tree, its parent hashes, the timestamps, and the message, changing *anything* in a commit — even a single typo in an old commit message — produces a brand-new hash and forces every descendant commit to get a new hash too. That is why rewriting history creates new commits rather than mutating old ones.

> **Diagram:** `hash-chain-rewrite` — Change one old commit and every later hash changes. Before: `e954914` ← `ee85ed2` ← `6ee98bc`. Reword the message of `ee85ed2` → it gets a new hash → `6ee98bc` has a new parent, so it gets a new hash too; `e954914` stays unchanged.

```bash
# Compute the exact Git blob hash of content without even touching the repo
printf 'print("hello")\n' | git hash-object --stdin
# 11b15b1a4584b08fa423a57964bdbf018b0da0d5

# Inspect a commit object directly
git cat-file -t HEAD
# commit

git cat-file -p HEAD
# tree 2319bc2a035e0ecbd07ff9501c486cb8a74b61c7
# author Ada Lovelace <ada@example.com> 1768039200 +0000
# committer Ada Lovelace <ada@example.com> 1768039200 +0000
#
# init: add app and readme
```

#### When to Use It & How to Approach Problems with It

1. **Worried that many commits copy every file?** Unchanged files share one blob, because an object's ID comes from its contents. The exact format is in [topic 17](#17-blobs-and-content-addressing).
2. **Changed only an old commit message?** Expect a new hash for that commit and for every commit after it.
3. **Need to see what a commit changed?** Git does not store that diff. It compares two snapshots when you ask.
4. **Two hashes differ for the "same" work?** Check the parent, the timestamps and the message. All of them go into the hash.

- **Strength — instant checkouts and tamper-evident history** Switching to any commit is just unpacking its tree; Git never has to replay a chain of 10,000 deltas. And because every commit hashes its parent's hash, nobody can silently alter past history without changing the tip hash.
- **Weakness — large binary files balloon the repo** Changing one byte in a 200 MB uncompressed binary creates a brand-new 200 MB blob. (In [topic 38](#38-submodules-subtrees-and-monorepos) you will see how Git LFS and partial clones solve this.)

> **Warning**
>
> **Amending a pushed commit creates a different commit.** `git commit --amend` does not edit the last commit in place — it creates a *new* commit with a new hash and moves your branch pointer to it. If you already pushed the old commit, the remote still has the old hash, so a normal `git push` will be rejected.

### Questions

1. Why don't 50,000 commits mean 50 million file copies?

If Git stores a full snapshot on every commit instead of diffs, why doesn't a repository with 50,000 commits and 1,000 files grow to 50 million copies of those files?

#### 1. Content-Addressed Deduplication **Same content, one blob**

Two reasons. First, deduplication via content-addressing: if 999 files are untouched in a new commit, the new tree points to the exact same 999 existing blob hashes — zero extra bytes are stored for them. Second, during garbage collection (`git gc`, covered in [topic 39](#39-packfiles-gc-and-maintenance)), Git compresses similar blobs into packfiles using delta compression on disk while keeping the logical model pure snapshots.

```bash
cp app.py app_copy.py
git add app_copy.py
git ls-files --stage
# 100644 0805455a24b6c68fbc38d0fa5d121f735984285d 0	README.md
# 100644 11b15b1a4584b08fa423a57964bdbf018b0da0d5 0	app.py
# 100644 11b15b1a4584b08fa423a57964bdbf018b0da0d5 0	app_copy.py
```

2. Can two people get the same commit hash?

Two people create a repository, add the same file, and commit it with the same message. Can they get the same commit hash?

#### 1. Hash Every Input **Only if bytes match**

Yes, but only when **every** input is the same: the tree, the parents, the author, the committer, both timestamps and the message. The hash is a pure function of these bytes; it contains no random number and no computer name. In real life the names and the seconds differ, so the hashes differ. This is also why `git commit --amend --no-edit` gives a new hash although you changed nothing: the committer time is new.

```bash
# Two different folders, with name, email and date fixed by GIT_AUTHOR_* / GIT_COMMITTER_*
git -C repo1 rev-parse HEAD
# 362692899d32bcf0f52279b52ca30138ef688e6d
git -C repo2 rev-parse HEAD
# 362692899d32bcf0f52279b52ca30138ef688e6d

GIT_COMMITTER_DATE="1768039201 +0000" git -C repo1 commit -q --amend --no-edit
git -C repo1 rev-parse HEAD
# (a different hash: only the committer second changed)
```

3. How much file content does a rename commit store?

You rename `cart.js` to `basket.js` and commit. How much file content does Git store for this commit?

#### 1. Reuse the Existing Blob **No new content**

None. The content did not change, so its blob hash did not change, and the new tree points to the blob that already exists. Git writes only a new tree and a new commit. Git also stores no "rename" record. Commands such as `git show` notice that one path disappeared and another path has the same blob, and they print it as a rename.

```bash
git mv cart.js basket.js && git commit -qm "refactor: rename cart to basket"
git show --stat --oneline
# a5d181d refactor: rename cart to basket
#  cart.js => basket.js | 0
#  1 file changed, 0 insertions(+), 0 deletions(-)

git rev-parse HEAD~1:cart.js HEAD:basket.js
# 45b983be36b73c0788dc9cbcb76cbb80fc7bb057
# 45b983be36b73c0788dc9cbcb76cbb80fc7bb057
```

> **Interactive animation:** `q-2-rename-storage`

<a id="3-branches-and-head"></a>

## 3. Branches Are Pointers — and So Is HEAD

### Theory

- **Branch size** `41 bytes` <!-- great -->
- **Create branch** `O(1)` <!-- great -->
- **HEAD** `pointer to current branch` <!-- good -->

A branch in Git is not a copy of your project folder and not a container of commits. It is a tiny 41-byte file inside `.git/refs/heads/` containing a single 40-character commit hash plus a newline. (That is the classic layout with SHA-1. A SHA-256 repository stores 64 characters, and the newer `reftable` format keeps all refs in one binary store, [topic 20](#20-refs-packed-refs-and-detached-head). The idea is the same: a name and one commit id.) **HEAD** is another tiny file, `.git/HEAD`, that normally holds a symbolic reference like `ref: refs/heads/main` — meaning "whichever commit `main` points to". When you make a new commit, Git simply writes the new commit's hash into the branch file that `HEAD` names.

> **Analogy** 🔖
>
> **Picture it — sticky-note bookmarks in a ledger**
>
> The commits are pages glued into a permanent book. A branch is a sticky note stuck onto the edge of a page. Creating a branch is sticking a second note on the same page; committing advances only the note you are currently holding (`HEAD`); deleting a branch is peeling off the sticky note — the pages themselves are still there.

> **Diagram:** `branch-is-a-file` — A branch is one small file that holds one commit ID. `.git/HEAD` (`ref: refs/heads/feat/login`) → `.git/refs/heads/feat/login` (`9aa7c2f…`, 41 bytes, written by `git switch -c feat/login`) → commit `9aa7c2f` ← `.git/refs/heads/main` (`9aa7c2f…`, unchanged). Two names, one commit; no file was copied.

> **Interactive animation:** `branch-pointers` — rendered by the page script in the HTML version.

When `HEAD` points directly to a commit hash instead of a branch name (for example after `git checkout 9aa7c2f` or checking out a tag), you are in **detached HEAD** state. You can inspect, run tests, and even commit, but if you switch back to `main` without creating a branch first, those new commits have no branch pointing to them. (In [topic 20](#20-refs-packed-refs-and-detached-head) you will see refs, `packed-refs`, and detached HEAD internals in full.)

> **Diagram:** `head-attached-vs-detached` — HEAD names a branch or, when detached, a commit. Attached: HEAD → `main` → commit `c`; a new commit `d` moves `main`, so `d` has a name. Detached: HEAD → commit `c` directly; a new commit `d` moves no branch, so `d` has no name after you switch away.

```bash
# See what HEAD and main actually contain on disk
cat .git/HEAD
# ref: refs/heads/main

cat .git/refs/heads/main
# 9aa7c2f4794ca47237e5cec7f2bc89cf14614782

# Create and switch to a new branch (modern syntax)
git switch -c feat/login
# Switched to a new branch 'feat/login'

cat .git/HEAD
# ref: refs/heads/feat/login

# Both branches point to the exact same commit hash right now
git rev-parse --short main feat/login
# 9aa7c2f
# 9aa7c2f
```

#### Everyday branch commands

1. `git switch -c feat/x` creates a branch **and** moves you onto it. `git branch feat/x` only creates it; you stay where you are.
2. `git switch -` jumps back to the branch you were on before.
3. `git branch -m old new` renames a branch on your computer. A copy on the server keeps the old name until you push the new one and delete the old one.
4. `git branch --sort=-committerdate` lists the branches you used last at the top.
5. `git branch --contains <hash>` answers "which branches already have this commit?".
6. `git branch -f feat/x <commit>` moves a branch that is not checked out to another commit.

#### When to Use It & How to Approach Problems with It

1. **Starting a new piece of work?** Make a branch. It is only a small pointer file, so it costs almost nothing.
2. **In detached `HEAD` with new commits?** Create a branch there before you switch away. Ref details are in [topic 20](#20-refs-packed-refs-and-detached-head).
3. **Committed on the wrong branch and not pushed?** Think in pointers: put a branch on the commits first, then move the other one back.
4. **Before you delete a branch:** the pointer goes, not the commits. Check that another branch can still reach the work you want.

- **Strength — instant, zero-cost branching** Creating, switching, and deleting branches takes milliseconds and costs 41 bytes, encouraging small feature branches for every task.
- **Weakness — deleting a branch looks scarier than it is, yet detached commits are easy to misplace** If you commit on a detached `HEAD` and switch away, Git warns you with the commit hash, and you must attach a branch (e.g., `git switch -c rescue <hash>`) before garbage collection eventually prunes it.

> **Warning**
>
> **Prefer `git switch` over `git checkout`.** `git checkout` is overloaded: it switches branches, detaches HEAD, *and* overwrites files in your working tree. Git 2.23 split those jobs into `git switch` (branches) and `git restore` (files) so a typo cannot silently wipe out your edits.

### Questions

1. Save two commits made on a detached HEAD

You checked out a release tag `v1.2.0` to reproduce a bug, fixed it, and made two commits before realising `git status` says `HEAD detached from v1.2.0`. How do you save those two commits without losing them?

#### 1. Create a Branch at HEAD **Nothing is lost**

Since `HEAD` already points to your second commit, creating a branch right now simply writes `HEAD`'s current hash into a new branch file and attaches `HEAD` to it. Nothing is lost and no commits need to be redone.

```bash
git switch -c fix/v1.2-hotfix
# Switched to a new branch 'fix/v1.2-hotfix'

git log --oneline -n 3
# e4a19b0 (HEAD -> fix/v1.2-hotfix) test: add regression case
# 7c201d4 fix: handle null token
# 9aa7c2f (tag: v1.2.0, main) init: add app and readme
```

2. Commits landed on `main`, not `fix/login`. Repair it

You ran `git branch fix/login` and made two commits. Now `git log` shows them on `main`, and `fix/login` still points to the old commit. What happened, and how do you repair it? Nothing is pushed.

#### 1. Move Two Pointers **No work lost**

`git branch <name>` creates a pointer but does not move `HEAD`. You stayed on `main`, so `main` moved with each commit. No work is lost: only the two sticky notes are on the wrong pages. Move `fix/login` to the newest commit, then move `main` back.

```bash
git log --oneline --decorate
# af77bff (HEAD -> main) fix: two
# 711ec30 fix: one
# 6d71cd9 (fix/login) init

git branch -f fix/login main       # fix/login now points to af77bff
git reset --hard HEAD~2            # main goes back two commits
# HEAD is now at 6d71cd9 init

git switch fix/login
# Switched to branch 'fix/login'
```

Check `git status` first: `reset --hard` also deletes uncommitted edits.

> **Interactive animation:** `q-3-move-pointers`

3. Does deleting a branch lose its commits?

A colleague says "never delete a branch, you lose the commits". Is that right?

#### 1. Delete Only the Pointer **No commit removed**

Deleting a branch removes one pointer and no commit. If the branch was merged with a normal merge or a fast-forward, all its commits are reachable from `main`, so nothing changes. If it was not merged, the commits become unreachable. You can still find them in the reflog for at least 30 days ([topic 14](#14-reflog-and-rescue)), and `git branch -d` warns you before that happens. After a **squash** merge the content is on `main`, but in a new commit, so `-d` warns although your work is safe.

```bash
git branch -d feat/health
# Deleted branch feat/health (was 9dc5fe9).      ← write this hash down and nothing is lost

git branch -d feat/port-a
# error: the branch 'feat/port-a' is not fully merged
# hint: If you are sure you want to delete it, run 'git branch -D feat/port-a'
```

<a id="unit-2"></a>

## Unit 2 — Everyday Work

Setting up a sensible baseline config, staging cleanly, reading diffs and logs, and undoing mistakes without panic.

<a id="4-setup-and-ignoring"></a>

## 4. Setup, Config Basics, and `.gitignore`

### Theory

- **Config scopes** `system < global < local` <!-- good -->
- **Debug config** `git config --show-origin` <!-- great -->
- **Ignore tracked file** `git rm --cached` <!-- ok -->

Git reads configuration from a cascade of files where more specific scopes win: **system** (`/etc/gitconfig`), **global** (`~/.gitconfig` or `~/.config/git/config`), and **local** (`.git/config`, per repository). Every repository also uses `.gitignore` to tell Git which untracked files — build outputs, `node_modules/`, `.env` secrets, virtual environments — should never be staged or clutter `git status`.

> **Analogy** 🎛️
>
> **Picture it — house rules vs room rules**
>
> Your global `~/.gitconfig` sets your default identity and editor for every repo on your laptop (house rules). A repo's `.git/config` overrides those for one project — such as using a work email inside a company repo (room rules). `.gitignore` is the "do not pack" list taped next to the door.

```text
Config precedence (lowest → highest):
  1. /etc/gitconfig             (--system)   machine-wide defaults
  2. ~/.gitconfig               (--global)   your user defaults
  3. .git/config                (--local)    this repository only
  4. CLI flag (-c key=value)                 this single command only
```

> **Diagram:** `config-precedence` — The most specific config file wins. Git reads `user.email` in four layers: system (not set) → global `ada@example.com` → local `ada@work.example` (replaces the global value) → `-c` flag (not used here). Result in this repository: `ada@work.example`.

A clean baseline configuration avoids the most common Git paper cuts: setting `init.defaultBranch = main`, `pull.ff = only` (no accidental merge commits on pull), `fetch.prune = true` (cleans stale remote branches automatically), and `push.autoSetupRemote = true` (no more `--set-upstream` errors on a new branch).

```ini
# ~/.gitconfig — sensible everyday defaults
[user]
    name = Ada Lovelace
    email = ada@example.com
[init]
    defaultBranch = main
[pull]
    ff = only
[fetch]
    prune = true
[push]
    autoSetupRemote = true
[diff]
    colorMoved = default
```

```bash
# Verify which file set a config key
git config --show-origin user.name
# file:/Users/ada/.gitconfig	Ada Lovelace

# Common .gitignore patterns
cat .gitignore
# __pycache__/
# *.pyc
# .env
# dist/*
# !dist/README.md

# Ask Git WHY a specific path is ignored
git check-ignore -v .env
# .gitignore:3:.env	.env
```

#### Two identities on one laptop with `includeIf`

A wrong email in a shared commit can only be changed by rewriting history. (A `.mailmap` file changes only how names are shown.) So let Git choose the identity from the folder:

```ini
# ~/.gitconfig
[user]
    name = Ada Lovelace
    email = ada@example.com
[includeIf "gitdir:~/work/"]
    path = ~/.gitconfig-work

# ~/.gitconfig-work
[user]
    email = ada@work.example
```

```bash
cd ~/work/shop
git config get user.email
# ada@work.example

# Show every value with its scope and the file it came from
git config list --show-scope --show-origin | grep user.email
# global	file:/Users/ada/.gitconfig	user.email=ada@example.com
# global	file:/Users/ada/.gitconfig-work	user.email=ada@work.example
```

1. The slash at the end of `~/work/` matters: it means "every repository below this folder".
2. The last value wins, so put the `includeIf` block **below** `[user]`.
3. `git config get`, `set`, `unset` and `list` are the new spellings since Git 2.46. The old form `git config user.email` still works.

#### Which files belong in which ignore file

1. **`.gitignore` in the repository** — things every developer produces: `node_modules/`, `dist/`, `coverage/`, `.env`.
2. **`~/.config/git/ignore`** — things *your* computer produces: `.DS_Store`, `.idea/`, `*.swp`. Do not fill the project's file with them.
3. **`.git/info/exclude`** — one repository, only for you ([topic 16](#16-repository-on-disk)).
4. A pattern with a slash at the end (`dist/`) matches a folder. After that, Git does not look inside, so `!dist/README.md` has no effect. Write `dist/*` when you need an exception ([topic 21](#21-pathspecs-and-ignore-precedence)).

> **Diagram:** `ignore-file-choice` — Three ignore files, chosen by who produces the file. Already tracked? yes → `git rm --cached .env` (ignore files skip tracked files). No → every developer → `.gitignore`; only my computer → `~/.config/git/ignore`; only me, this repo → `.git/info/exclude`.

> **Interactive animation:** `untrack-ignored-file` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **A setting is not what you expect?** Run `git config --show-origin` to see which file set it. The more specific scope wins.
2. **Ignored file still shows as modified?** It is already tracked. Run `git rm --cached <file>`, which keeps your local copy.
3. **Not sure why a path is ignored?** Ask `git check-ignore -v` for the rule that matches.
4. **Work and private email on one laptop?** Set it per folder with `includeIf` before you commit. A shared commit keeps the wrong email unless history is rewritten.

- **Strength — `git check-ignore -v` removes all guesswork** Instead of staring at three nested `.gitignore` files wondering why a file refuses to show up in `git status`, `check-ignore -v <path>` prints the exact file and line number that matched.
- **Weakness — `.gitignore` never ignores already-tracked files** If someone accidentally committed `.env` earlier, adding `.env` to `.gitignore` does nothing until you remove it from the index.

> **Warning**
>
> **Ignoring an already-tracked file.** Adding a tracked file to `.gitignore` leaves it tracked in the index. Remove it from Git without deleting it from your disk using `git rm --cached <file>`, then commit the removal alongside the `.gitignore` update.

### Questions

1. An ignored file still shows as modified. Fix it

You added `config/local.json` to `.gitignore`, yet `git status` still shows `modified: config/local.json` every time you edit it. Why, and how do you fix it without deleting your local file?

#### 1. Untrack With Cached Remove **Local file kept**

`.gitignore` only filters *untracked* files. Because `config/local.json` was previously committed, it already lives in the index, and Git continues tracking changes to it. Running `git rm --cached config/local.json` removes it from the index (so the next commit stops tracking it) while leaving your working-tree copy untouched.

```bash
git rm --cached config/local.json
# rm 'config/local.json'

git status --short
# D  config/local.json

git commit -m "chore: stop tracking local config"
# [main 5a9c112] chore: stop tracking local config
#  1 file changed, 12 deletions(-)
#  delete mode 100644 config/local.json
```

2. Fix the wrong email on your last two commits

Your last two commits on a private branch have your home email instead of your work email. How do you correct them before you open the pull request?

#### 1. Rebase and Reset Author **Hashes change**

First correct the setting, otherwise the next commit is wrong again. Then rewrite the two commits. `--reset-author` takes the name and email from the current settings. `git rebase --exec` runs a command after every replayed commit, so it can amend all of them. The hashes change, so do this only on a branch that nobody else uses.

```bash
git config set user.email ada@work.example

git rebase main --exec 'git commit --amend --no-edit --reset-author -q'
# Executing: git commit --amend --no-edit --reset-author -q
# Executing: git commit --amend --no-edit --reset-author -q
# Successfully rebased and updated refs/heads/feat/cart.

git log --format='%h %ae %s' main..
# b9cb5e4 ada@work.example feat: cart total
# ab6a054 ada@work.example feat: cart
```

`--reset-author` also sets the author date to now. If the dates matter, use `git commit --amend --no-edit --author="Ada Lovelace <ada@work.example>"` in the `--exec` command.

> **Interactive animation:** `q-4-reset-author`

3. A new developer is missing `.env`. What should the team do?

A new developer cloned the project and cannot start it, because `.env` is missing. The file is ignored on purpose. How should the team solve this?

#### 1. Commit an Example File **Real secrets stay out**

Never commit the real `.env`. Commit a `.env.example` with all variable names and harmless values, and explain in the README where the real values come from (a secret manager or a team vault). Make sure the ignore rule does not hide the example file.

```bash
cat .gitignore
# .env*
# !.env.example

git check-ignore -v .env .env.local
# .gitignore:1:.env*	.env
# .gitignore:1:.env*	.env.local

git add .env.example      # allowed by the second line
```

<a id="5-staging-and-committing"></a>

## 5. Staging Deliberately (`add -p`) and Writing Good Commits

### Theory

- **Patch staging** `git add -p` <!-- great -->
- **Verify commit** `git diff --staged` <!-- great -->
- **Fix last commit** `git commit --amend` <!-- good -->

`git add .` is fast, and it is also how debug prints, stray formatting changes, and unrelated fixes sneak into commits. Deliberate staging means using `git add -p` (patch mode) to review each changed hunk (a block of neighbouring changed lines) and choose `y` (stage), `n` (skip), `s` (split into smaller hunks), or `e` (edit the hunk by hand, when lines that touch each other cannot be split). Paired with a clear commit message — a 50-character imperative subject line explaining *what* changed, followed by a blank line and a body explaining *why* — your commit history becomes searchable documentation.

> **Analogy** ✂️
>
> **Picture it — a chef plating one dish at a time**
>
> `git add .` scrapes the entire cutting board into one bowl. `git add -p` picks up each ingredient deliberately so every plate (commit) makes sense on its own.

> **Diagram:** `add-p-hunks` — `git add -p` sends one hunk into the commit and leaves the other on disk. `app.py` has 2 hunks → hunk 1 `print("hello world")` → `y` → in the index; hunk 2 `print("DEBUG")` → `n` → not staged, stays on disk.

> **Interactive animation:** `add-p-staging` — rendered by the page script in the HTML version.

```text
Anatomy of a good commit message:

  fix(auth): reject expired refresh tokens          ← ≤50 chars, imperative mood
                                                    ← blank line (required!)
  Previously, tokens within the 5-minute clock-skew ← body: explain WHY, not
  window were accepted even after explicit logout.  ← what the diff already shows
  Check the revocation timestamp before issuing a
  new access token.

  Fixes #418                                        ← trailer / issue link
```

```bash
# Stage hunks interactively (y=yes, n=no, s=split, e=edit, q=quit)
git add -p app.py
# diff --git a/app.py b/app.py
# index 11b15b1..4e9a2c0 100644
# --- a/app.py
# +++ b/app.py
# @@ -1 +1,2 @@
# -print("hello")
# +print("hello world")
# +print("DEBUG")
# (1/1) Stage this hunk [y,n,q,a,d,e,p,P,?]? e
# (the hunk opens in your editor: delete the +print("DEBUG") line, save and close)

# Always inspect the exact snapshot you are about to commit
git diff --staged --stat
#  app.py | 2 +-
#  1 file changed, 1 insertion(+), 1 deletion(-)

# Forgot to include a file or typo in the last unpushed commit message?
git add tests/test_app.py
git commit --amend --no-edit
# [main d4e812a] feat: greet the world
#  Date: Sat Jan 10 10:00:00 2026 +0000
#  2 files changed, 8 insertions(+), 1 deletion(-)
#  create mode 100644 tests/test_app.py
```

#### The other `-p` commands

Patch mode is not only for `git add`. The same questions (`y`, `n`, `s`, `e`) work in both directions:

1. `git restore --staged -p` takes single hunks **out** of the index and keeps them on disk.
2. `git restore -p` throws away single hunks on disk, for example only the debug lines.
3. `git stash push -p` puts away single hunks for later.
4. `git commit -p` stages hunks and commits them in one step.

#### Conventional Commits in one minute

Many teams use the form `type(scope): summary`. It is a team rule, not a Git feature. Tools can read it to build a changelog and to choose the next version number:

1. `fix:` corrects a bug → patch version (`1.4.2` → `1.4.3`).
2. `feat:` adds something → minor version (`1.4.2` → `1.5.0`).
3. `feat!:` or a footer line `BREAKING CHANGE: ...` → major version (`1.4.2` → `2.0.0`).
4. `docs:`, `refactor:`, `test:`, `chore:` → no release.

> **Diagram:** `commit-type-version` — The commit type chooses the next version. From `1.4.2`: `fix:` → `1.4.3` (patch); `feat:` → `1.5.0` (minor); `feat!:` → `2.0.0` (major); `docs:`, `chore:`, `refactor:`, `test:` → no release.

If the team squash-merges, only the title of the pull request must follow the rule, because that title becomes the commit on `main`.

#### When to Use It & How to Approach Problems with It

1. **Two unrelated edits in one file?** Run `git add -p` and take one hunk at a time, instead of `git add .`.
2. **Changed lines touch each other and `s` cannot split them?** Press `e` and edit the hunk. The file on disk stays as it is.
3. **Before every commit:** read `git diff --staged` and look for debug prints and stray formatting.
4. **Writing the message?** Give a short subject that says what changed, a blank line, then a body that says why.

- **Strength — atomic commits make debugging and reviews effortless** Reviewers can approve a 40-line commit in two minutes, `git revert` can undo a single feature cleanly, and `git log --oneline` reads like a changelog.
- **Weakness — `git add -p` skips brand-new untracked files** Patch mode only walks files Git already knows about. For a new file, use `git add -N <file>` (intent-to-add) first, or `git add <file>` directly.

> **Warning**
>
> **Never `--amend` commits you have already pushed to a shared branch.** Amending changes the commit hash. Anyone who pulled the old commit now has a diverging history. Use `--amend` freely on local unpushed commits (or your own unreviewed PR branch with `--force-with-lease`), never on `main`.

### Questions

1. Split one file's two edits into two commits

You modified a single file `billing.py` in two places: line 12 fixes a rounding bug and line 180 adds a new invoice export function. How do you put those two edits into two separate commits?

#### 1. Stage Hunk by Hunk **Two focused commits**

Use `git add -p billing.py`. Git presents the line-12 hunk first — press `y` to stage it. Next it presents the line-180 hunk — press `n` to leave it in the working tree. Commit the rounding fix, then stage the remaining hunk and commit the export feature.

```bash
git add -p billing.py
# Stage hunk 1 (line 12): y
# Stage hunk 2 (line 180): n

git commit -m "fix(billing): round tax to nearest cent"
# [main 1f3a8b9] fix(billing): round tax to nearest cent
#  1 file changed, 1 insertion(+), 1 deletion(-)

git add billing.py
git commit -m "feat(billing): add CSV invoice export"
# [main 9c4e2d1] feat(billing): add CSV invoice export
#  1 file changed, 18 insertions(+)
```

2. Stage only the rate when `git add -p` cannot split

In `tax.js` you changed the rate and added a `console.log` directly above it. `git add -p` shows both changes in one hunk, and `s` answers "Sorry, cannot split this hunk". How do you stage only the rate?

#### 1. Edit the Hunk **Disk file unchanged**

`s` can split a hunk only where an unchanged line stands between the changes. Here the lines touch each other. Answer `e`: Git opens the hunk in your editor. Delete the `+` line that you do not want to stage, save and close. To keep an old line, change its `-` into a space instead of deleting it. Your file on disk is not changed.

```bash
git add -p tax.js
#  function tax(x) {
# -  return x * 0.1;
# +  console.log("DEBUG", x);      ← delete this line in the editor
# +  return x * 0.2;
#  }
# (1/1) Stage this hunk [y,n,q,a,d,e,p,P,?]? e

git diff --staged
# -  return x * 0.1;
# +  return x * 0.2;

git diff
# +  console.log("DEBUG", x);      (still on disk, not staged)
```

> **Interactive animation:** `q-5-edit-hunk`

3. Commit every changed file except `config.json`

You changed 12 files and want to commit all of them except `config.json`. What is the shortest safe way?

#### 1. Exclude Pathspec **One path left out**

Use an exclude pathspec. `:!config.json` means "everything that matched before, but not this path". Put it in single quotes, because `!` is special in some shells.

```bash
git add . ':!config.json'
git status --short
# M  tax.js
# M  cart.js
#  M config.json       (not staged)
```

If you already ran `git add .`, take the file out again with `git restore --staged config.json`.

<a id="6-reading-history-and-diffs"></a>

## 6. Reading What Changed — `status`, `diff`, `log`

### Theory

- **Unstaged diff** `git diff` <!-- great -->
- **Staged diff** `git diff --staged` <!-- great -->
- **Compact log** `git log --oneline --graph` <!-- good -->

Before you commit, merge, or rebase, you need to see where you stand. Three read-only commands answer every orientation question: `git status` compares the three trees at the file-name level, `git diff` compares them line by line, and `git log` walks the commit graph backward from `HEAD` (or any branch you name).

> **Analogy** 🔭
>
> **Picture it — a dashboard, a magnifying glass, and a flight recorder**
>
> `git status` is your car dashboard (which doors are open, which branch you are on). `git diff` is a magnifying glass showing the exact lines that changed between two trees. `git log` is the flight recorder showing how you got here.

> **Interactive animation:** `four-diffs` — rendered by the page script in the HTML version.

Remember which two trees each `git diff` invocation compares:

1. `git diff` compares **index → working tree** (unstaged edits).
2. `git diff --staged` compares **HEAD → index** (what your next commit will contain).
3. `git diff HEAD` compares **HEAD → working tree** (all uncommitted changes combined).
4. `git diff main..HEAD` compares **two commits** directly.

> **Diagram:** `diff-three-outputs` — One file, three versions, and what each `git diff` prints. HEAD `port = 8080`, index `port = 9090`, working tree `port = 7070`: `git diff --staged` → `-8080 +9090`; `git diff` → `-9090 +7070`; `git diff HEAD` → `-8080 +7070`.

```bash
# Compact, readable branch & file summary
git status -sb
# ## main...origin/main [ahead 1]
#  M config.txt

# Exact lines about to be committed
git diff --staged
# diff --git a/config.txt b/config.txt
# index 3b91a0e..8f4c12b 100644
# --- a/config.txt
# +++ b/config.txt
# @@ -1 +1 @@
# -port = 8080
# +port = 9090

# Compact graph of recent history
git log --oneline --decorate --graph -n 4
# * 6ee98bc (HEAD -> main) Revert "feat: switch port to 9090"
# * ee85ed2 feat: switch port to 9090
# * e954914 init: default port 8080
```

#### Log filters that answer real questions

```bash
git log --oneline -- src/tax.js          # who touched this file?
git log --oneline --author=ada -n 20     # what did Ada do lately?
git log --oneline --since="2 weeks ago"  # what is new?
git log --oneline --grep="#418"          # which commits mention issue 418?
git log -p -n 3 -- src/tax.js            # the last three changes of this file, with code
git log --oneline --first-parent main    # one line per merged pull request
git show 6ee98bc                         # one commit: message and diff
```

1. Everything after `--` is a path. Without the `--`, Git has to guess whether `tax` is a branch or a file.
2. The filters combine: `--author=ada --since="2 weeks ago" -- src/` means all three together.
3. `git log` starts at `HEAD`. Add `--all` to see every branch, tag and remote-tracking branch.

> **Diagram:** `log-walk-from-head` — `git log` starts at HEAD and follows the parents. HEAD → `main` → `6ee98bc` → `ee85ed2` → `e954914`. The commit `9dc5fe9` on `feat/health` is a child of `6ee98bc`, so it is not reachable from HEAD and is shown only with `--all`.

#### When to Use It & How to Approach Problems with It

1. **Lost your place?** Start with `git status`, then `git diff` for unstaged and `git diff --staged` for staged changes.
2. **Want only the commits of one branch?** Use a two-dot range such as `main..feat/auth`. More range tools are in [topic 22](#22-log-revision-ranges-and-filtering).
3. **A file is modified but no lines changed?** Check the diff header for a change of file mode.
4. **Filtering the log by path?** Put `--` before the path, so Git cannot read it as a branch name.

- **Strength — completely offline and instant** Because the full object database lives locally, `diff` and `log` never touch the network and run in milliseconds.
- **Weakness — bare `git diff` hides staged changes** Running `git diff` after `git add` prints nothing because the working tree now matches the index — a frequent source of confusion for newcomers.

> **Warning**
>
> **`git diff` prints nothing when everything is staged.** If `git status` shows green staged files and `git diff` is empty, you need `git diff --staged` (or `git diff HEAD`).

### Questions

1. List the commits on `feat/auth` that are not on `main`

You want to see every commit on your `feat/auth` branch that is not yet on `main`, along with the list of files each commit touched. What single command prints that?

#### 1. Two-Dot Range With Stats **One command**

Use `git log` with the two-dot range `main..feat/auth` (commits reachable from `feat/auth` excluding those reachable from `main`) and `--stat` to show per-commit file summaries. (In [topic 22](#22-log-revision-ranges-and-filtering) you will dive deep into two-dot vs three-dot revision ranges.)

```bash
git log --oneline --stat main..feat/auth
# 9dc5fe9 (feat/auth) feat: add health endpoint
#  health.txt | 1 +
#  1 file changed, 1 insertion(+)
```

2. `run.sh` is modified with 0 changed lines. What changed?

`git status` says `run.sh` is modified, but `git diff --stat` shows `0` changed lines. What changed?

#### 1. Check the File Mode **Mode, not content**

The **mode**, not the content. Git stores one permission: executable or not. Somebody ran `chmod +x`, or the file came from a system that does not keep this bit. `git diff` prints the old and new mode. If the change is right, commit it. If it appears on every file after copying the project to a Windows or network drive, tell this repository to ignore the bit.

```bash
git diff run.sh
# diff --git a/run.sh b/run.sh
# old mode 100644
# new mode 100755

git config set core.fileMode false     # only for drives that cannot store the bit
```

3. See what changed on `main` while you were away

You come back after a week of holiday. How do you see what changed on `main`, first as a list and then as code?

#### 1. Fetch, Then Compare Ranges **List first, then code**

Fetch first, because `git log` only knows what is already on your computer. Your local `main` still stands where you left it, so the range `main..origin/main` is exactly the week you missed.

```bash
git fetch
git log --oneline --first-parent main..origin/main
# 38f485c Merge pull request #42 from ada/feat-tax
# 71c498c Merge pull request #41 from bob/cart

git diff --stat main origin/main
#  src/cart.js | 40 ++++++++++++++++++++++++++++++++++++++++
#  src/tax.js  |  2 +-
#  2 files changed, 41 insertions(+), 1 deletion(-)
```

> **Interactive animation:** `q-6-after-holiday`

<a id="7-undoing-safely"></a>

## 7. Undoing — `restore`, `reset`, and `revert`

### Theory

- **Discard file edit** `git restore <file>` <!-- ok -->
- **Move local branch** `git reset` <!-- good -->
- **Undo shared commit** `git revert` <!-- great -->

"Undo" in Git means three completely different things depending on *where* the mistake lives. If the change is still only in your working tree or index, use **`git restore`**. If you committed locally and have not pushed to a shared branch, use **`git reset`** to move the branch pointer back. If the commit is already pushed and shared with teammates, use **`git revert`** to create a *new* commit that applies the exact inverse patch without rewriting history.

> **Analogy** 🧽
>
> **Picture it — pencil, torn page, and accounting correction**
>
> `git restore` is an eraser on a pencil draft before you hand it in. `git reset` is tearing off the last page of your private notebook. `git revert` is an accountant's credit note on a published ledger: you never erase the original entry; you add a new entry that cancels it out.

> **Interactive animation:** `reset-modes` — rendered by the page script in the HTML version.

`git reset` has three modes that control how many of the three trees get updated when the branch pointer moves back:

1. `git reset --soft HEAD~1` — moves **HEAD** only; your changes stay staged in the index and intact on disk.
2. `git reset --mixed HEAD~1` (default) — moves **HEAD** and resets the **index**; your changes remain unstaged on disk.
3. `git reset --hard HEAD~1` — moves **HEAD**, resets the **index**, and overwrites the **working tree** (destructive for uncommitted work).

> **Diagram:** `reset-reach` — Each mode of `git reset` reaches one tree further. `--soft`: branch moved back → index still staged → working tree untouched. `--mixed`: branch moved back → index reset → working tree untouched. `--hard`: branch moved back → index reset → working tree overwritten.

> **Interactive animation:** `revert-flow` — rendered by the page script in the HTML version.

```bash
# Unstage a file without losing your disk edits
git restore --staged config.txt

# Discard unstaged edits in a file (copies index -> working tree)
git restore config.txt

# Undo a shared commit safely by adding an inverse commit
git revert --no-edit HEAD
# [main 6ee98bc] Revert "feat: switch port to 9090"
#  Date: Sat Jan 10 10:00:00 2026 +0000
#  1 file changed, 1 insertion(+), 1 deletion(-)

git log --oneline -n 3
# 6ee98bc (HEAD -> main) Revert "feat: switch port to 9090"
# ee85ed2 feat: switch port to 9090
# e954914 init: default port 8080
```

#### Which undo do I need?

Ask two questions: *where is the mistake?* and *who else has it?*

1. **Only on disk** → `git restore <file>`.
2. **Staged** → `git restore --staged <file>` (the edit stays on disk).
3. **In the last commit, not pushed** → `git commit --amend`, or `git reset --soft HEAD~1` to take the commit apart.
4. **In an older commit, not pushed** → interactive rebase or `git commit --fixup` ([topic 28](#28-interactive-rebase-and-autosquash)).
5. **Pushed to a shared branch** → `git revert <hash>`.
6. **You already undid too much** → `git reflog` ([topic 14](#14-reflog-and-rescue)).

> **Diagram:** `undo-decision` — Choose the undo by the place of the mistake: disk → `git restore`; index → `git restore --staged`; own commit → `git reset` or `--amend`; shared commit → `git revert`.

#### Reverting several commits at once

`git revert` accepts a range. The start is not included, so `HEAD~3..HEAD` means the last three commits. With `--no-commit` the inverse changes are only staged, and you make one commit for all of them:

```bash
git revert --no-commit HEAD~3..HEAD
git commit -m "revert: checkout redesign"
# [main 4ca73c5] revert: checkout redesign
#  3 files changed, 3 deletions(-)
```

#### When to Use It & How to Approach Problems with It

1. **First question:** where is the mistake? On disk or staged, use `git restore`. In a commit, ask who else has it.
2. **Not pushed yet?** `git reset` moves your branch back. Choose `--soft`, `--mixed` or `--hard` by how much you want to keep.
3. **Already shared?** Use `git revert`. It adds a new commit and leaves history as it is.
4. **About to run `git reset --hard`?** Commit or stash first. Uncommitted edits are destroyed. For what you can still recover, see [topic 14](#14-reflog-and-rescue).

- **Strength — `git revert` is 100% safe on shared branches** Because it only adds a new commit, teammates can pull cleanly without force-pushes or broken histories.
- **Weakness — `git reset --hard` destroys uncommitted edits** Committed snapshots can be rescued via `reflog` ([topic 14](#14-reflog-and-rescue)). Edits that you staged with `git add` leave a blob that `git fsck --lost-found` can find ([topic 31](#31-reflog-internals-and-dangling-recovery)). Edits that were never staged are gone: Git never had a copy.

> **Warning**
>
> **Never `git reset` commits on `main` that others have already pulled.** Rewriting shared history forces every teammate to reconcile diverged branches. On shared branches, always reach for `git revert`.

### Questions

1. Move an unpushed commit off `main` to a new branch

You made a commit on your local feature branch, then realised you committed to the wrong branch (`main` instead of a new feature branch) before pushing. How do you move that commit onto a new branch and restore `main` cleanly?

#### 1. Branch First, Then Reset **Safe before push**

Stay on `main`. First create the new branch at the current commit, so that the commit keeps a name. Then move `main` back one commit with `git reset --hard HEAD~1` (safe because you have not pushed and your working tree is clean). Finally switch to the new branch.

```bash
git branch feat/oops-wrong-branch
git reset --hard HEAD~1
# HEAD is now at e954914 init: default port 8080

git switch feat/oops-wrong-branch
# Switched to branch 'feat/oops-wrong-branch'
```

2. Why can `git revert` cause a merge conflict?

You run `git revert` on a commit from last week and get a merge conflict. You only want to undo. Why can this conflict?

#### 1. Revert as Three-Way Merge **Later edits collide**

A revert is a three-way merge that applies the opposite of the old change to today's code. If a later commit changed the same lines, Git cannot know which text you want. In the example, `c1` set the timeout to 1, `c2` to 2 and `c3` to 3. Undoing `c2` would set it back to 1, but `c3` has already replaced the line. Decide what the file should say today, stage it and continue. Or stop with `--abort`.

```bash
git revert HEAD~1
# Auto-merging cfg
# CONFLICT (content): Merge conflict in cfg
# error: could not revert a26be92... c2

echo "timeout=3" > cfg && git add cfg     # keep the newer value
git revert --continue
# (or: git revert --abort)
```

> **Interactive animation:** `q-7-revert-conflict`

3. What can you still save after `git reset --hard`?

You ran `git reset --hard` with an hour of uncommitted work. What can you still save?

#### 1. Recover by What Was Saved **Unstaged edits are gone**

It depends on what you did before the reset:

1. **Staged files** (`git add`): saved. The content is a blob in `.git/objects`. Find it with `git fsck --lost-found` ([topic 31](#31-reflog-internals-and-dangling-recovery)).
2. **Work you stashed or committed at any time**: saved, through the stash or the reflog.
3. **Edits that were never staged**: Git has no copy. Look in your editor: VS Code keeps a *Timeline* and JetBrains IDEs keep a *Local History* for each file.

Next time use `git reset --keep <commit>`. It moves the branch like `--hard`, but it stops when a file with local edits would be overwritten ([topic 25](#25-reset-and-clean-in-depth)).

```bash
git fsck --lost-found
# dangling blob 8a1218a1024a212bb3db30becd860315f9f3ac52

git cat-file -p 8a1218a1 > recovered.js
```

<a id="unit-3"></a>

## Unit 3 — Branching, Merging & Rewriting

Working in parallel branches, merging cleanly, resolving conflicts without panic, rebasing private history, and moving work with stash and cherry-pick.

<a id="8-branching-and-merging"></a>

## 8. Branching and Merging (Fast-Forward & Three-Way)

### Theory

- **Fast-forward** `pointer slides forward` <!-- great -->
- **Three-way merge** `new 2-parent commit` <!-- good -->
- **Delete merged** `git branch -d` <!-- great -->

When a feature branch is ready, `git merge <branch>` integrates its commits into your current branch. Git automatically picks between two mechanisms based on the graph shape: if `main` has not moved since you branched off, Git performs a **fast-forward merge** by simply sliding the `main` pointer forward — no new commit is created. If both branches have new commits (they diverged), Git finds their common ancestor (the **merge base**) and creates a **three-way merge commit** with two parents.

> **Analogy** 🛤️
>
> **Picture it — a railway siding rejoining the main track**
>
> If no train moved on the main track while you built an extension on the siding, the main track simply extends forward (fast-forward). If both tracks moved ahead independently, you weld a Y-junction switch connecting both tracks back into one line (three-way merge commit).

> **Diagram:** `merge-ff-or-three-way` — `git merge` chooses by one question: did `main` move? `git merge feat/health` → has `main` moved since the branch started? no (the merge base is the tip of `main`) → fast-forward, `main` slides `6ee98bc` → `9dc5fe9`; yes (both moved) → three-way merge, one new commit with two parents. `--no-ff` makes a merge commit anyway; `--ff-only` stops and merges nothing.

> **Interactive animation:** `merge-types` — rendered by the page script in the HTML version.

```bash
# Create a feature branch, commit, and merge back (fast-forward)
git switch -c feat/health
# Switched to a new branch 'feat/health'

printf 'ok\n' > health.txt
git add health.txt && git commit -m "feat: add health endpoint"
# [feat/health 9dc5fe9] feat: add health endpoint
#  1 file changed, 1 insertion(+)
#  create mode 100644 health.txt

git switch main
# Switched to branch 'main'

git merge feat/health
# Updating 6ee98bc..9dc5fe9
# Fast-forward
#  health.txt | 1 +
#  1 file changed, 1 insertion(+)
#  create mode 100644 health.txt

# Clean up the merged branch pointer (safe: refuses if unmerged)
git branch -d feat/health
# Deleted branch feat/health (was 9dc5fe9).
```

#### Deciding between the two on purpose

1. `git merge --ff-only feat/x` — fast-forward or fail. You never get a surprise merge commit.
2. `git merge --no-ff feat/x` — always create a merge commit, so that the branch stays visible as one unit and can be undone with one `git revert -m 1`.
3. `git merge --squash feat/x` — put all changes into the index and make one normal commit yourself. The history does not record that `feat/x` was merged ([topic 26](#26-merge-strategies-and-ort)).

```bash
git merge --ff-only feat/x        # main has moved in the meantime
# fatal: Not possible to fast-forward, aborting.
```

> **Diagram:** `merge-shapes` — One starting point, three results: a fast-forward moves the pointer, a merge commit gets two parents, a squash creates one new commit without a link to the branch.

#### When to Use It & How to Approach Problems with It

1. **Has `main` moved since you branched?** If not, the merge is a fast-forward. If it has, Git makes a commit with two parents. For clashes, see [topic 9](#9-merge-conflicts).
2. **Want the feature to stay visible as one unit?** Merge with `--no-ff`. Want no surprise merge commit? Use `--ff-only`.
3. **Merged into the wrong branch and not pushed?** Reset to `ORIG_HEAD`.
4. **Cleaning up old branches?** Delete with `git branch -d`. A squash-merged branch does not show as merged, so check it by hand.

- **Strength — preserves exact history of parallel work** Three-way merges record both parent commits, so you can always see which commits belonged to a feature branch (and `git merge --no-ff` forces a merge commit even when fast-forward is possible).
- **Weakness — frequent merges on busy repos create noisy "railroad track" logs** When dozens of developers merge `main` into feature branches daily, `git log --graph` becomes hard to read unless teams use rebase or squash merges.

> **Warning**
>
> **`git branch -d` vs `-D`.** Lowercase `-d` refuses to delete a branch whose commits are not merged into its upstream branch (or into `HEAD` when it has no upstream). Uppercase `-D` force-deletes it regardless. Default to `-d` so Git protects you from dropping unmerged work.

### Questions

1. Why does a three-way merge need the common ancestor?

Why does Git perform a three-way merge using the common ancestor instead of just comparing the two branch tips directly?

#### 1. Read the Merge Base **Add or delete, resolved**

Comparing only the two tips cannot tell whether a line that exists on Branch A and is absent on Branch B was *added* by A or *deleted* by B. Checking the common ancestor (merge base) resolves the ambiguity immediately: if the line was absent in the base, A added it (keep it); if it was present in the base, B deleted it (remove it).

```bash
git merge-base main feat/port-a
# 9dc5fe94a21c8e7b1c5d4e2a6f9c3d8e1a2b4c5d

git merge --no-ff feat/port-a -m "Merge feat/port-a"
# Merge made by the 'ort' strategy.
```

> **Interactive animation:** `q-8-merge-base`

2. Undo a local merge into the wrong branch

You just merged `feat/cart` into `main` and notice that it was the wrong branch. Nothing is pushed. How do you undo the merge?

#### 1. Reset to ORIG_HEAD **Unpushed only**

Move `main` back to where it was before the merge. Git saved that place in `ORIG_HEAD`, and it is also `main@{1}` in the reflog. Do not use `HEAD~1` without thinking: after a **fast-forward** there is no merge commit, and `HEAD~1` removes only the last commit of the branch and keeps the others.

```bash
git merge feat/cart
# Merge made by the 'ort' strategy.

git reset --hard ORIG_HEAD
# HEAD is now at 7b9f041 docs: update readme
```

If the merge is already pushed, use `git revert -m 1 <merge>` instead ([topic 19](#19-commits-parents-and-dag)).

3. Find old branches that are safe to delete

Your repository has 60 old local branches. How do you find the ones you can delete, and why are some finished branches missing from the list?

#### 1. List Merged and Gone **Squash merges hide**

`git branch --merged main` lists branches whose last commit is reachable from `main`. Branches that were **squash-merged** or **rebase-merged** on the server are missing, because `main` contains copies with other hashes. For those, look at the upstream: after `git fetch --prune`, a branch whose copy on the server was deleted is marked `[gone]`.

```bash
git branch --merged main | grep -v '^[*+]'        # * = current, + = open in another worktree
#   feat/health

git fetch --prune
git for-each-ref --format='%(refname:short) %(upstream:track)' refs/heads | grep '\[gone\]'
# feat/search [gone]

git branch -D feat/search      # check once more: -D does not ask
```

<a id="9-merge-conflicts"></a>

## 9. Merge Conflicts — What They Are and How to Resolve Them

### Theory

- **Conflict status** `UU (both modified)` <!-- ok -->
- **Abort safely** `git merge --abort` <!-- great -->
- **Finish merge** `git add + git commit` <!-- good -->

A merge conflict is not an error or a broken repository. It is Git pausing mid-merge and asking a human to make a decision because both branches edited the *same or directly neighbouring lines* of a file differently (or one deleted a file the other modified). Git writes both versions into the file surrounded by conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`), marks the file `UU` (unmerged, both modified) in the index, and waits for you to choose the final text, `git add` the resolved file, and finish with `git commit` or `git merge --continue` (both do the same; `git status` suggests the second one since Git 2.98).

> **Analogy** 📝
>
> **Picture it — two editors marking up the same sentence**
>
> Editor A changed "port = 8080" to "port = 4000"; Editor B changed the same line to "port = 3000". The assistant cannot guess which number is right, so they paste both suggestions side by side on the page and wait for you to pick one and sign off.

> **Diagram:** `conflict-only-when-both` — A three-way merge stops only when both sides changed the line. Base `port = 8080`: only we changed it (`4000`) → takes ours; only they changed it (`3000`) → takes theirs; both changed it (`4000` and `3000`) → CONFLICT, you decide.

> **Interactive animation:** `merge-conflict` — rendered by the page script in the HTML version.

```bash
git merge feat/port-a
# Auto-merging config.txt
# CONFLICT (content): Merge conflict in config.txt
# Automatic merge failed; fix conflicts and then commit the result.

git status --short
# UU config.txt

cat config.txt
# <<<<<<< HEAD
# port = 4000
# =======
# port = 3000
# >>>>>>> feat/port-a

# Edit config.txt to keep the desired value, remove all markers, then stage & commit
printf 'port = 4000\n' > config.txt
git add config.txt
git commit --no-edit
# [main 8a2c4f1] Merge branch 'feat/port-a'
```

> **Diagram:** `conflict-lifecycle` — A conflict is a paused merge. clean on `main` → `git merge feat/port-a` → MERGING (`UU config.txt`) → edit the file, `git add config.txt` → resolved and staged → `git commit` → merge commit with two parents. From MERGING, `git merge --abort` goes back to the state before the merge.

#### The kinds of conflict

`git status --short` shows two letters for each conflicted path. "Us" is the branch you are on, "them" is the branch that comes in:

```text
UU  both modified        both sides changed the same lines
AA  both added           both sides created a file with this name
DU  deleted by us        we deleted it, they changed it
UD  deleted by them      we changed it, they deleted it
```

1. For `UU` and `AA`, edit the file, or take one whole side: `git checkout --ours <file>` or `git checkout --theirs <file>`.
2. For `DU` and `UD` there are no markers. Decide: `git rm <file>` keeps it deleted, `git add <file>` keeps it.
3. Before you commit, let Git search for forgotten markers with `git diff --check`.
4. Since Git 2.56, `git add --resolved` stages only the paths that were in conflict, leaves your other edits alone, and refuses when a marker is still there.
5. For a visual tool run `git mergetool`. VS Code, IntelliJ and others show the three versions side by side.

#### When to Use It & How to Approach Problems with It

1. **A merge stops?** Read `git status --short` first. The two letters say whether a file was changed, added or deleted on each side.
2. **Too many conflicts or the wrong moment?** `git merge --abort` takes you back to where you started.
3. **Resolving a file?** Write the final text, remove all the markers, `git add` it, then `git merge --continue`. To see the old text too, read [topic 27](#27-rerere-and-conflict-styles).
4. **Conflict in a lock file?** Fix `package.json` first, then let the package manager build the lock file again.

- **Strength — zero silent overwrites** Git never guesses when two edits collide on the same lines, and `git merge --abort` cleanly returns you to the pre-merge state at any moment.
- **Weakness — default 2-way markers hide what the original line looked like** Without seeing the common ancestor, it can be hard to tell what each side actually changed. (In [topic 27](#27-rerere-and-conflict-styles) you will enable `merge.conflictStyle = zdiff3` so Git shows the base version too.)

> **Warning**
>
> **Always run your test suite after resolving a conflict.** Even if you removed every `<<<<<<<` marker, semantic conflicts (e.g., one branch renamed a function while the other added a call to the old name) produce no marker at all and only fail at build time or at runtime.

### Questions

1. Cancel a merge with 15 conflicted files

You started a merge, ran into 15 conflicted files, and realise you merged the wrong branch. How do you cleanly cancel the merge without leaving half-merged files behind?

#### 1. Abort the Merge **Back to HEAD**

Run `git merge --abort`. Git resets the index and working tree back to `HEAD` and clears `.git/MERGE_HEAD`, leaving the repository as it was before you ran `git merge`. One caution: if you started the merge with uncommitted edits, Git tries to rebuild them but cannot always do so. Commit or stash before you merge.

```bash
git merge --abort
git status --short
# (empty — back to pre-merge state)
```

2. Resolve a modify/delete conflict with no markers

A merge reports `CONFLICT (modify/delete): old.js deleted in HEAD and modified in feat/x`. There are no `<<<<<<<` markers. What do you do?

#### 1. Look Before You Delete **Bug fix at risk**

You deleted the file on your branch and the other branch still improved it. Ask why it was deleted. If the code moved to another file, the improvement probably belongs there too, and simply deleting `old.js` silently loses a bug fix. Look at their change first, then decide.

```bash
git status --short
# DU old.js

git diff main...feat/x -- old.js     # what did they change since the branches split?
# -export const limit = 10;
# +export const limit = 25;

# Move the change by hand to the new place, then confirm the deletion
git rm old.js
git merge --continue
# [main e7c56aa] Merge branch 'feat/x'
```

3. Resolve conflicts in `package.json` and its lock file

`package.json` and `package-lock.json` both conflict. How do you resolve a lock file with 400 conflict markers?

#### 1. Regenerate the Lock File **Never hand-edit it**

Never edit a lock file by hand. It is generated, so let the tool generate it again. Resolve `package.json` first, because that is the human decision. Then take one side of the lock file as a starting point and let npm update it. Taking a side (and not deleting the file) keeps the versions of all other packages.

```bash
# 1. Edit package.json by hand and stage it
git add package.json

# 2. Take our lock file, then let npm add what is missing
git checkout --ours package-lock.json
# Updated 1 path from the index
npm install --package-lock-only

# 3. Stage, finish, test
git add package-lock.json
git merge --continue
npm ci && npm test
```

If `package.json` still has markers, npm stops with `Merge conflict detected in your package.json`.

> **Interactive animation:** `q-9-lock-file`

<a id="10-rebase-vs-merge"></a>

## 10. Rebase vs Merge, and the Golden Rule

### Theory

- **Merge** `preserves branch topology` <!-- good -->
- **Rebase** `replays commits linearly` <!-- great -->
- **Golden rule** `never rebase shared history` <!-- bad -->

`git rebase main` moves your feature branch onto the latest commit of `main` by **replaying** each of your feature commits one by one on top of `main`. The result is a clean, straight-line history with no merge commits. Because each replayed commit has a new parent, Git creates **brand-new commits with new hashes** — the old commits are left behind untouched.

> **Analogy** 🚂
>
> **Picture it — unhitching train cars and coupling them to the front**
>
> Merge builds a Y-junction to join two tracks. Rebase unhitches your three feature cars from an older milepost and couples fresh copies of them onto the very front of the latest `main` locomotive.

> **Diagram:** `merge-vs-rebase-result` — The same start, two results. Merge: `x` and `y` keep their hashes and one new commit `M` gets two parents (`y` and `c`). Rebase: `a` ← `b` ← `c` ← `x'` ← `y'` in a straight line; `x'` and `y'` are new commits and the old `x`, `y` are left behind.

> **Interactive animation:** `rebase-vs-merge` — rendered by the page script in the HTML version.

```bash
# Update your local feature branch onto the latest main
git switch feat/login
# Switched to branch 'feat/login'

git rebase main
# Successfully rebased and updated refs/heads/feat/login.

# If a conflict pauses the rebase:
# 1. Resolve the conflicted file(s)
# 2. git add <resolved-file>
# 3. git rebase --continue   (or git rebase --abort to cancel completely)
```

#### Who is "ours" during a rebase?

> **Diagram:** `ours-theirs-flip` — In a merge you stay on your branch, so `HEAD`/ours is your code. In a rebase Git first goes to `main` and replays your commits, so `HEAD`/ours is `main` and theirs is your own commit.

1. **Merge:** `--ours` = your branch, `--theirs` = the branch you merge in.
2. **Rebase:** `--ours` = the new base (`main`), `--theirs` = your own commit.
3. The label after `>>>>>>>` always shows which commit the lower part comes from. Read it instead of remembering the rule.

#### Keeping a branch up to date without pain

1. Rebase (or merge `main`) **often**. Two small conflicts are easier than one big one.
2. Turn on `rerere` ([topic 27](#27-rerere-and-conflict-styles)), so that a conflict you solved once is not asked again.
3. If a rebase asks about the same lines in five commits, stop with `--abort`. First squash your branch ([topic 28](#28-interactive-rebase-and-autosquash)), then rebase one commit.
4. Uncommitted edits stop a rebase. `git rebase --autostash main`, or `rebase.autoStash = true`, stashes them before and brings them back after.

#### When to Use It & How to Approach Problems with It

1. **Is the branch yours alone?** Rebase it for a straight history. Is it shared? Merge, and leave its commits alone.
2. **"Ours" looks wrong in a rebase?** There it means the new base. Read the label after `>>>>>>>` to see which commit a part comes from.
3. **The same conflict in commit after commit?** Stop with `--abort`, squash the branch, then rebase one commit. Squashing is shown in [topic 28](#28-interactive-rebase-and-autosquash).
4. **Uncommitted edits block the rebase?** Add `--autostash`.

- **Strength — linear history makes `git log` and `git bisect` easier to read** Every commit has one parent, so the log is a straight line with no merge diamonds. (The dates can still jump: a rebase keeps the original author dates.)
- **Weakness — rebasing rewrites commit hashes** If anyone else already based work on your old commits, their branch now diverges from your rewritten one and requires messy manual recovery.

> **Warning**
>
> **The Golden Rule of Rebasing:** Never rebase commits that have been pushed to a shared branch (`main`, `develop`, or a feature branch someone else is pulling from). Rebasing your *own* private feature branch before opening or updating a PR is fine — and when pushing it afterward, use `git push --force-with-lease` ([topic 33](#33-tracking-branches-and-push-policies)), never bare `--force`.

### Questions

1. Why are "ours" and "theirs" flipped during a rebase?

During a rebase of 4 commits onto `main`, you hit a conflict on commit #2 and notice `HEAD` in the conflict markers shows `main`'s code, while the incoming side shows your feature branch's code. Why are "ours" and "theirs" flipped compared to `git merge`?

#### 1. Replay Onto Upstream **HEAD is the upstream**

Because `git rebase main` first checks out `main` (so `HEAD` *is* `main`) and then cherry-picks your feature commits on top one by one. Therefore, during a rebase, `HEAD` ("ours") is the upstream branch you are rebasing onto, and the incoming patch ("theirs") is your own commit being replayed.

```bash
# Check rebase progress
git status
# interactive rebase in progress; onto ddbbad4
# Last commands done (2 commands done):
#    pick 7dbbe9f # feat: add login form
#    pick d9eab5b # feat: validate token
# Next commands to do (2 remaining commands):
#    pick 2ef9b07 # feat: add logout
#    pick 90c1a7e # test: cover logout
#   (use "git rebase --edit-todo" to view and edit)
# You are currently rebasing branch 'feat/login' on 'ddbbad4'.
# Unmerged paths:
# 	both modified:   auth.py

# After fixing conflict markers in auth.py:
git add auth.py
git rebase --continue
# [detached HEAD 0fb520c] feat: validate token
#  1 file changed, 1 insertion(+)
# Successfully rebased and updated refs/heads/feat/login.
```

2. Move your one commit onto a force-pushed branch

You and Ada share the branch `feat/pay`. She rebased it and force-pushed. You have one local commit on top of the **old** version. `git status` says "have diverged, 3 and 3". How do you get onto the new version without duplicating her commits?

#### 1. Transplant From Old Tip **No duplicate commits**

Only one of "your" three commits is really yours. The other two are old copies of her commits. Transplant the part after the old upstream tip onto the new one. Your remote-tracking branch has a reflog, so `origin/feat/pay@{1}` is the tip from before the fetch. `git pull --rebase` does the same calculation for you (it is called the *fork point*). Do not run a plain `git pull` with merge: you would get both versions of her commits.

```bash
git fetch
#  + 2bf7783...87d9ec3 feat/pay   -> origin/feat/pay  (forced update)

git rebase --onto origin/feat/pay 'origin/feat/pay@{1}' feat/pay
# Successfully rebased and updated refs/heads/feat/pay.

git log --oneline -n 4
# 8fbad16 fix: my commit
# 87d9ec3 feat: f2
# 8454b18 feat: f1
# cbf98a1 main moves

# Shorter, with the same result:
# git pull --rebase
```

> **Interactive animation:** `q-10-transplant`

3. "Always rebase" or "always merge": what do you recommend?

Your team argues about "always rebase" against "always merge". What do you recommend?

#### 1. Choose by Branch Ownership **Never rebase releases**

Both are tools, and the useful rule is about **where** you use them:

1. **On your own branch:** rebase. It keeps the pull request easy to read, and nobody else depends on the old hashes.
2. **Into a shared branch:** use one agreed way for the whole repository (squash, merge commit or rebase merge, [topic 34](#34-branching-strategies-and-pr-workflows)).
3. **On a branch that several people push to:** merge, or agree before each rebase.
4. **Never rebase what is already released or tagged.**

Then write the decision into the settings instead of a wiki page: allow only one merge button, protect `main` against force-pushes, and set `pull.rebase` or `pull.ff`.

```bash
git config set --global pull.ff only
git config set --global rebase.autoStash true
git config set --global rerere.enabled true
```

<a id="11-stash-and-cherry-pick"></a>

## 11. Moving Work Around — `stash` and `cherry-pick`

### Theory

- **Shelve edits** `git stash push -u -m "..."` <!-- great -->
- **Restore & drop** `git stash pop` <!-- good -->
- **Copy one commit** `git cherry-pick <hash>` <!-- great -->

Two everyday tools move work between branches without merging whole histories. **`git stash`** temporarily shelves your uncommitted working-tree and index edits onto a stack so you get a clean working tree (for instance, to switch branches for an urgent hotfix). **`git cherry-pick <hash>`** copies a single existing commit from another branch and applies its patch as a brand-new commit on your current branch.

> **Analogy** 🧺
>
> **Picture it — a coat check and a photocopier**
>
> `git stash` is a coat check: you hand over your half-finished work, get a numbered ticket (`stash@{0}`), walk into another room empty-handed, and pick your coat back up later. `git cherry-pick` is photocopying one specific page from another binder and inserting the copy into yours.

> **Diagram:** `stash-vs-cherry-pick` — stash parks your edits, cherry-pick copies one commit. Stash: your edits → `git stash push -u` → `stash@{0}` → `git stash pop` → your edits again. Cherry-pick on `main`: `7c201d4` on `feat/pay` → copied to `main` as the new commit `4f8e1a2`; the original stays.

> **Interactive animation:** `stash-flow` — rendered by the page script in the HTML version.

> **Interactive animation:** `cherry-pick` — rendered by the page script in the HTML version.

```bash
# Shelve tracked AND untracked (-u) edits with a descriptive label
git stash push -u -m "wip: retry backoff"
# Saved working directory and index state On main: wip: retry backoff

git stash list
# stash@{0}: On main: wip: retry backoff

# Re-apply and remove from the stash stack (use 'apply' to keep it on the stack)
git stash pop
# On branch main
# Changes not staged for commit:
# 	modified:   app.txt
# Untracked files:
# 	new.txt
# Dropped refs/stash@{0} (0d9c1a2c68addc1c055a9d9040fdd2364d461d6a)

# Copy a single bug-fix commit from another branch onto HEAD
git cherry-pick -x 7c201d4
# [main 4f8e1a2] fix: handle null token
#  Date: Sat Jan 10 10:00:00 2026 +0000
#  1 file changed, 3 insertions(+), 1 deletion(-)
```

#### Moving unfinished work to another computer

1. **The simple way:** make a commit called `wip` on a private branch, push it, and continue there. Clean it up later with `git reset --soft` or a squash.
2. **With stashes (Git 2.51+):** a stash is only a commit under `refs/stash`, so Git can pack the whole list into a normal ref that can be pushed.

```bash
# Laptop
git stash export --to-ref refs/stashes/ada
git push origin refs/stashes/ada
#  * [new reference]   refs/stashes/ada -> refs/stashes/ada

# Desktop
git fetch origin refs/stashes/ada:refs/stashes/ada
git stash import refs/stashes/ada
git stash list
# stash@{0}: On main: wip two
# stash@{1}: On main: wip one
```

Everybody with access to the repository can read a pushed stash. Do not send secrets this way.

#### Cherry-picking more than one commit

1. `git cherry-pick A B C` applies three commits in this order.
2. `git cherry-pick A..D` applies the commits **after** `A` up to `D`. To include `A`, write `A^..D`.
3. On a conflict: fix it, `git add`, then `git cherry-pick --continue`. To stop everything, use `--abort`.
4. `--no-commit` only stages the changes, so you can build one commit from several.

#### When to Use It & How to Approach Problems with It

1. **Urgent switch with half-done work?** Stash it with `git stash push -u -m "..."`, so the entry has a name you can recognise.
2. **`pop` ended in a conflict?** The stash is kept. Resolve the files, then drop the entry yourself.
3. **Old stash no longer applies cleanly?** Turn it into a branch and deal with `main` later.
4. **Need one fix, not the whole branch?** `git cherry-pick <hash>` copies it. A linked worktree is another way to switch tasks: [topic 37](#37-worktrees).

- **Strength — surgical precision** `stash` keeps half-done work out of commit history, and `cherry-pick -x` lets you backport a single hotfix to a release branch while appending `(cherry picked from commit …)` to the message for traceability.
- **Weakness — stashes are easy to forget and accumulate** Because stashes live outside branch history and a normal `git push` never sends them, treating `git stash` as long-term storage leads to a graveyard of mystery `stash@{7}` entries. Use a WIP branch if work will sit for more than a day.

> **Warning**
>
> **Plain `git stash` ignores untracked files.** If you created a brand-new file and run bare `git stash`, that new file stays sitting in your working tree. Pass `-u` (`--include-untracked`) whenever you have new files to shelve.

### Questions

1. Why is the stash still listed after a conflicted `pop`?

You ran `git stash pop`, hit a merge conflict while applying the stash, and resolved it. Why is the stash entry still showing up in `git stash list`?

#### 1. Drop the Stash Manually **Kept for safety**

When `git stash pop` encounters a conflict, Git intentionally refuses to drop the stash entry so you do not lose the original snapshot if your conflict resolution goes wrong. Once you resolve the conflict and stage the result, drop it manually with `git stash drop`.

```bash
git stash list
# stash@{0}: On main: wip: retry backoff

git stash drop stash@{0}
# Dropped stash@{0} (0d9c1a2c68addc1c055a9d9040fdd2364d461d6a)
```

2. Restore an old stash without fighting many conflicts

Three weeks ago you stashed some work on `main`. Now `git stash pop` gives many conflicts, because `main` moved on. How do you get the work back without fighting all of them at once?

#### 1. Turn Stash Into Branch **Applies cleanly first**

A stash remembers the commit it was made on. `git stash branch` creates a new branch at exactly **that** commit and applies the stash there, so it always fits. The stash entry is dropped when this works. Commit the work, then rebase the branch onto today's `main` and solve the conflicts with full history and with the possibility to abort.

```bash
git stash branch fix/retry
# Switched to a new branch 'fix/retry'
# Changes not staged for commit:
# 	modified:   retry.js
# Dropped refs/stash@{0} (25af10a16c19f2032aa73686d2f4f431444bdeb5)

git commit -am "wip: retry backoff"
git rebase main
```

> **Interactive animation:** `q-11-stash-branch`

3. Is a cherry-picked fix applied twice after the merge?

You cherry-picked a hotfix from `feat/pay` to `main`. Later `feat/pay` is merged as a whole. Is the fix applied twice?

#### 1. Compare Both Final States **Change appears once**

Normally not. A merge compares the final state of both sides with the merge base. Both sides changed the same lines in the same way, so the result contains the change once. The **history** shows two commits with the same message and different hashes. Problems start when one side changed those lines again after the cherry-pick: then you get a conflict. `git cherry` shows which commits of a branch already have a copy on `main`.

```bash
git cherry -v main feat/pay
# + 72bc13116a9fe9f882bf9c171e0886015510a846 feat: raise rate to 20%
# - 58c51994f368a52d38d762b812d838e83dddaa8a fix: handle null token
# (- = the same change is already on main, + = not yet)
```

<a id="unit-4"></a>

## Unit 4 — Collaboration & Recovery

Working with remotes cleanly, tagging releases, and using `reflog` as your undo safety net when history goes sideways.

<a id="12-remotes-fetch-pull-push"></a>

## 12. Remotes — `fetch`, `pull`, `push`, and Upstreams

### Theory

- **Safe sync** `git fetch` <!-- great -->
- **Fetch + integrate** `git pull` <!-- good -->
- **Publish branch** `git push -u origin <branch>` <!-- great -->

Git is distributed: your local repository is a complete copy, and a **remote** (conventionally named `origin`) is just a bookmark to another Git repository's URL. Git tracks the remote's branches using read-only **remote-tracking branches** like `origin/main`. **`git fetch`** downloads new commits from the remote and updates `origin/main` without touching your working tree or local `main`. **`git pull`** is `git fetch` followed by a second step that you choose: fast-forward only, merge, or rebase. **`git push`** uploads your local commits and asks the remote to fast-forward its branch pointer.

> **Analogy** 📬
>
> **Picture it — checking your mailbox vs opening the mail on your desk**
>
> `git fetch` walks to the mailbox and brings the envelopes inside without moving anything on your desk. `git pull` brings the envelopes in *and* immediately merges them into your open papers. `git push` drops your sealed outgoing letters into the mailbox.

> **Interactive animation:** `fetch-pull-push` — rendered by the page script in the HTML version.

```bash
# Publish a new local branch and link it to origin/main as its upstream (-u)
git push -u origin main
# To https://github.com/org/repo.git
#  * [new branch]      main -> main
# branch 'main' set up to track 'origin/main'.

# Safely download remote updates and prune deleted remote branches
git fetch --prune

# See local branches alongside their upstream tracking status
git branch -vv
# * main ba416d7 [origin/main] init: v1

# Pull cleanly without accidental merge commits
git pull --ff-only
# Already up to date.
```

#### Why `git pull` can stop with an error

If both you and the server have new commits, a fast-forward is impossible. Git does not guess:

```bash
git pull
# hint: You have divergent branches and need to specify how to reconcile them.
# fatal: Need to specify how to reconcile divergent branches.
```

1. `git pull --ff-only` — refuse, and let me look first. A good default (`pull.ff = only`).
2. `git pull --rebase` — put my unpushed commits on top of theirs. Good for a small private difference.
3. `git pull --no-rebase` — create a merge commit. Good when both sides are long or shared.

> **Diagram:** `diverged-pull` — You have commit `c3`, the server has `d4`, and both come from `b2`. Fast-forward only stops, rebase writes a new `c3'` after `d4`, merge creates `m5` with two parents.

#### Logging in: SSH keys and credential helpers

1. **SSH** (`git@github.com:org/repo.git`): you store your public key on the server. The private key stays on your computer, protected by a passphrase and an agent.
2. **HTTPS** (`https://github.com/org/repo.git`): you log in once with a browser or a token, and a **credential helper** keeps it in the keychain of your operating system (`git config get credential.helper`). GitHub does not accept your account password here.
3. Never put a token into the URL. `https://TOKEN@github.com/...` is stored as plain text in `.git/config` and appears in logs.
4. In CI use the short-lived token of the platform or a deploy key for one repository, never the personal token of a developer.

#### When to Use It & How to Approach Problems with It

1. **Want to see what is new without touching your files?** Run `git fetch`, then compare with `origin/main`.
2. **Push rejected with "fetch first"?** The remote moved ahead. Fetch, integrate with a rebase or a merge, then push. After your own rebase, see [topic 33](#33-tracking-branches-and-push-policies).
3. **`git pull` refuses to fast-forward?** Look at both sides first, then choose `--rebase` or `--no-rebase`.
4. **Error 403 although you have access?** Check which account your SSH key or credential helper is logging in with.

- **Strength — `git fetch` is always safe and non-destructive** You can run `git fetch` at any time — even with dirty uncommitted edits — to see what teammates pushed (`git log HEAD..origin/main`) before deciding whether to merge or rebase.
- **Weakness — bare `git pull` needs a policy when the branches diverged** Since Git 2.33 it stops with `fatal: Need to specify how to reconcile divergent branches` until you choose one. Older versions silently created a merge commit. Set `pull.ff = only` (or `pull.rebase = true`) in `~/.gitconfig` once and the question is answered.

> **Warning**
>
> **Never edit or commit directly onto `origin/main`.** Remote-tracking branches are read-only caches of the last time you talked to the server. If you run `git switch --detach origin/main`, you enter detached HEAD state. Always work on a local branch (`main`) and sync via `fetch`/`pull`/`push`.

### Questions

1. `git push` is rejected with "fetch first". Resolve it

You run `git push` and Git rejects it with `! [rejected] main -> main (fetch first)`. What happened, and how should you resolve it?

#### 1. Integrate, Then Push **Remote moved ahead**

Someone else pushed commits to `origin/main` since your last fetch, so the remote cannot fast-forward `main` to your commit without losing their work. Fetch the remote changes and integrate them locally — either `git pull --rebase` (replays your local unpushed commits on top of `origin/main`) or `git pull --no-rebase` (merges them) — then run `git push` again.

```bash
git pull --rebase origin main
# Successfully rebased and updated refs/heads/main.

git push
# To https://github.com/org/repo.git
#    ba416d7..7e2c91a  main -> main
```

> **Interactive animation:** `q-12-push-rejected`

2. A push gets error 403 although your work account has access

`git push` prints `remote: Permission to org/repo.git denied to ada-private` and error 403, but your work account has access. What is wrong?

#### 1. Check Which Account Logged In **Wrong user**

You are logged in as the wrong user. The message names the account that Git really used: `ada-private`. This often happens when one laptop has two accounts on the same Git host and the credential helper or the SSH agent offers the first one it knows. `user.email` has **nothing** to do with this: it is only text inside commits, not a login.

```bash
ssh -T git@github.com
# Hi ada-private! You've successfully authenticated, but GitHub does not provide shell access.

# ~/.gitconfig-work, loaded with includeIf (§4): use the work key below ~/work/
git config set --file ~/.gitconfig-work core.sshCommand "ssh -i ~/.ssh/id_work -o IdentitiesOnly=yes"
```

For HTTPS, delete the saved login in the keychain of your operating system and log in again with the right account.

3. What does a colleague miss by never using `git fetch`?

A colleague works all day with `git pull` and never uses `git fetch`. What does he miss?

#### 1. Look, Then Integrate **Fetch is always safe**

`pull` changes your branch at once. `fetch` lets you look first, and it is safe at any time, also with uncommitted edits and in the middle of a rebase. A fetch also updates **all** remote-tracking branches, so you can see and review the branches of others without touching your own.

```bash
git fetch
#    fb7ffe1..d55aebb  main       -> origin/main

git status -sb
# ## main...origin/main [ahead 1, behind 1]

git log --oneline HEAD..origin/main     # what do they have?
# d55aebb feat: bob
git log --oneline origin/main..HEAD     # what do I have?
# 71c498c feat: ada

git rebase origin/main                  # or: git merge origin/main
```

<a id="13-tags-and-releases"></a>

## 13. Tags and Releases (Lightweight vs Annotated)

### Theory

- **Release tag** `git tag -a v1.0.0 -m "..."` <!-- great -->
- **Lightweight tag** `git tag <name>` <!-- ok -->
- **Push tags** `git push origin v1.0.0` <!-- good -->

While a branch pointer moves forward with every new commit, a **tag** is a permanent bookmark pinned to a specific commit — typically a software release like `v1.0.0`. Git supports two kinds of tags: **lightweight tags** (just a 41-byte ref file pointing directly to a commit hash) and **annotated tags** (full objects stored in `.git/objects` containing the tagger name, email, date, release message, and optional cryptographic signature).

> **Analogy** 🏷️
>
> **Picture it — a brass plaque vs a pencil mark**
>
> A lightweight tag is a pencil mark in the margin for your own temporary use. An annotated tag is an engraved brass plaque bolted onto the milestone with the date, author, and release notes.

> **Diagram:** `lightweight-vs-annotated-tag` — Only an annotated tag is an object of its own. Lightweight: `refs/tags/tmp` → commit `ba416d7`. Annotated: `refs/tags/v1.0.0` → tag object (tagger, date, message) → the same commit `ba416d7`.

```bash
# Create an annotated release tag (recommended for all public releases)
git tag -a v1.0.0 -m "Release v1.0.0"

# List tags with their first annotation line
git tag -n
# v1.0.0          Release v1.0.0

# Inspect the tag object itself
git cat-file -p v1.0.0
# object ba416d7a6cf6e752c1e457c51057957b60da26b2
# type commit
# tag v1.0.0
# tagger Ada Lovelace <ada@example.com> 1768042800 +0000
#
# Release v1.0.0

# Tags are NOT pushed by bare 'git push' — push explicitly or enable push.followTags
git push origin v1.0.0
# To https://github.com/org/repo.git
#  * [new tag]         v1.0.0 -> v1.0.0
```

> **Interactive animation:** `tag-release` — rendered by the page script in the HTML version.

#### What the version number promises

Most projects follow *semantic versioning*, `MAJOR.MINOR.PATCH`:

1. **PATCH** (`1.4.2` → `1.4.3`): bug fixes only. Updating is safe.
2. **MINOR** (`1.4.3` → `1.5.0`): new features, and old code still works.
3. **MAJOR** (`1.5.0` → `2.0.0`): something breaks. Read the notes before you update.
4. A suffix marks a test version: `2.0.0-rc.1` comes before `2.0.0`.

Sort tags by version, not by letters: `git tag --sort=-version:refname | head` puts `v1.10.0` above `v1.9.0`.

#### What happens when somebody moves a tag

```bash
git push origin v1.0.0
#  ! [rejected]        v1.0.0 -> v1.0.0 (already exists)

# After a forced push, every other clone keeps the OLD tag and complains:
git fetch --tags
#  ! [rejected] v1.0.0     -> v1.0.0  (would clobber existing tag)
```

Protect tags on the server with a rule for `v*`. If a wrong tag was pushed a minute ago and nobody fetched it, you can delete it (`git push origin --delete v1.0.0`) and tag again. In all other cases publish a new version.

#### When to Use It & How to Approach Problems with It

1. **Marking a release?** Use an annotated tag with `git tag -a`. Keep lightweight tags for your own temporary marks.
2. **Which release got a fix first?** Run `git tag --contains <hash>` and take the smallest version.
3. **Tag missing on the server?** Push it by name, for example `git push origin v1.0.0`.
4. **Wrong tag already fetched by others?** Do not move it. Publish a new version.

- **Strength — `git describe` turns annotated tags into human-readable build versions** Running `git describe` prints `v1.0.0-4-g7e2c91a` (4 commits past `v1.0.0`, at commit `7e2c91a`), which CI pipelines use to stamp binaries automatically.
- **Weakness — `git push` does not push tags by default** Teams frequently forget to push a release tag until they configure `git config --global push.followTags true` (which pushes annotated tags reachable from pushed commits).

> **Warning**
>
> **Never move a published release tag.** Unlike branches, `git fetch` does not overwrite an existing local tag if the remote tag was force-moved. Teammates and CI caches end up building two different commits under the same `v1.0.0` label. If a release has a bug, ship `v1.0.1`.

### Questions

1. Why use annotated tags for production releases?

Why should you use `git tag -a` instead of `git tag` for production releases?

#### 1. Tag With a Real Object **Tagger, date and note**

Annotated tags create a real Git object with metadata (tagger, timestamp, release note, optional GPG/SSH signature), are recognised by `git describe` by default, and are automatically pushed by `push.followTags = true`. Lightweight tags are meant only for private, temporary bookmarks.

```bash
git describe --tags --dirty
# v1.0.0
```

2. Find which release first published a fix

Support asks: "In which release was the fix `51aecf3` published?" How do you answer from the command line?

#### 1. List Containing Tags **Smallest version wins**

A release contains a commit when the commit is an ancestor of the tag. Ask Git for all tags that contain it. The smallest version in the list is the first release with the fix. If the fix was cherry-picked to a release branch, that copy has another hash; search for the message or for the `(cherry picked from commit ...)` line.

```bash
git tag --contains 51aecf3 --sort=version:refname
# v1.4.3
# v1.5.0

git log --oneline --all --grep="cherry picked from commit 51aecf3"
# 0b1c9aa fix: round tax

# In a script: exit code 0 = yes, 1 = no
git merge-base --is-ancestor 51aecf3 v1.4.2; echo $?
# 1
```

3. `git describe` fails in CI but works locally. Why?

Your build stamps the version with `git describe`. It works on your laptop, but CI fails with `fatal: No names found, cannot describe anything`. Why?

#### 1. Fetch Tags and History **Shallow clone**

CI systems clone with `--depth 1` and without tags to save time. `git describe` needs the tags **and** the commits between the newest tag and `HEAD`. Fetch both. In GitHub Actions set `fetch-depth: 0` for `actions/checkout`.

```bash
git describe
# fatal: No names found, cannot describe anything.

git fetch --unshallow --tags
git describe
# v1.0.0-4-g0e9b1c5
```

> **Interactive animation:** `q-13-describe-shallow`

<a id="14-reflog-and-rescue"></a>

## 14. Getting Out of Trouble with `reflog`

### Theory

- **Safety net** `git reflog` <!-- great -->
- **Retention** `90 days, or 30 if unreachable` <!-- good -->
- **Scope** `local only (never pushed)` <!-- ok -->

Whenever `HEAD` or a branch tip moves — because of a `commit`, `reset --hard`, `rebase`, `checkout`, or `merge` — Git appends a timestamped line to a local journal called the **reflog** (`.git/logs/HEAD`). Even if you ran `git reset --hard HEAD~5` or botched a rebase and "lost" your commits, those commit objects are still sitting intact in `.git/objects`. The reflog tells you their exact hashes so you can jump right back.

> **Analogy** 🧭
>
> **Picture it — a GPS breadcrumb trail**
>
> Even if you tear up the road map (delete a branch or `reset --hard`), your GPS still recorded every coordinate your `HEAD` visited over the last 30–90 days. Reading `git reflog` lets you walk straight back to any coordinate.

> **Diagram:** `reflog-keeps-lost-commits` — After `reset --hard HEAD~2` the reflog still knows the hashes. `main` and `HEAD` are at `ba416d7`; no branch leads to `9c4e2d1` → `1f3a8b9`, but `HEAD@{1}` still names `9c4e2d1`, so `git reset --hard HEAD@{1}` brings both commits back.

> **Interactive animation:** `reflog-rescue` — rendered by the page script in the HTML version.

```bash
# View every recent position of HEAD
git reflog -n 5
# ba416d7 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~2
# 9c4e2d1 HEAD@{1}: commit: feat(billing): add CSV invoice export
# 1f3a8b9 HEAD@{2}: commit: fix(billing): round tax to nearest cent
# ba416d7 (HEAD -> main) HEAD@{3}: commit (initial): init: v1

# Jump back to right before the accidental reset
git reset --hard HEAD@{1}
# HEAD is now at 9c4e2d1 feat(billing): add CSV invoice export

# Or safely recover into a brand-new branch without moving main
git switch -c rescue 9c4e2d1
# Switched to a new branch 'rescue'
```

#### Ways to name an old position

1. `HEAD@{2}` — where `HEAD` was two moves ago. Commits, checkouts and resets all count as moves.
2. `feat/login@{1}` — the position of this **branch** before its last change. A whole rebase is one step here, so this is usually what you want.
3. `main@{yesterday}` or `'main@{2 hours ago}'` — a position by time.
4. `origin/main@{1}` — what the server had before your last fetch. This helps after a wrong force-push.
5. `git reflog --date=relative` shows a time next to every entry.
6. Put these names in quotes: `{` and `}` are special in some shells.

#### When to Use It & How to Approach Problems with It

1. **Commits look lost after a reset or rebase?** Run `git reflog` and find the hash from before the mistake.
2. **Undoing a whole rebase?** Read the reflog of the branch, such as `feat/login@{1}`, where the rebase is one step.
3. **Before you reset to an old entry:** make sure you have no uncommitted edits. The reflog cannot bring them back.
4. **Looking for something from another clone?** The reflog is local and never pushed. Ask on the machine where the work was done.

- **Strength — almost every committed mistake is reversible** Accidentally reset, deleted an unmerged branch (`branch -D`), or mangled a rebase? `git reflog` recovers the exact pre-disaster commit in seconds.
- **Weakness — reflog only records commits, never uncommitted working-tree edits** If you never ran `git commit` (or at least `git add`), `git reflog` cannot bring back files wiped by `git restore` or `git reset --hard`.

> **Warning**
>
> **The reflog is strictly local.** It is never pushed or cloned. If you delete the entire `.git` directory or lose your laptop, the remote has no copy of your reflog.

### Questions

1. Undo an entire rebase that broke three tests

You finished a messy `git rebase main` on your feature branch, realised the conflict resolutions broke three tests, and want to undo the entire rebase cleanly back to before you started. How do you do it?

#### 1. Reset to Branch Reflog **One step back**

Check `git reflog` for the entry right before `rebase (start)` and reset the branch to it. The branch has its own reflog too, and there a whole rebase is only one step, so `feat/login@{1}` is always the tip from before the rebase. `ORIG_HEAD` usually points there as well, but another `git reset` during the rebase overwrites it.

```bash
git reflog -n 5
# 7a1d2c3 (HEAD -> feat/login) HEAD@{0}: rebase (finish): returning to refs/heads/feat/login
# 7a1d2c3 HEAD@{1}: rebase (pick): feat: add logout
# 0fb520c HEAD@{2}: rebase (continue): feat: validate token
# 2b8c9d0 HEAD@{3}: rebase (start): checkout main
# 4e5f6a1 HEAD@{4}: commit: feat: add logout

git reset --hard HEAD@{4}      # same commit as feat/login@{1}
# HEAD is now at 4e5f6a1 feat: add logout
```

2. Get back a commit that `--amend` overwrote

You ran `git commit --amend` and noticed that you overwrote a good commit with a wrong one. How do you get the old commit back and keep the new changes?

#### 1. Return Through the Reflog **Old commit survives**

`--amend` created a second commit; the first one is still in the reflog. To get back completely, use `git reset --hard HEAD@{1}`. To keep the new changes as edits, use `--soft`: the branch goes back to the old commit and the difference is staged.

```bash
git reflog -n 2
# 49c1c5a HEAD@{0}: commit (amend): feat: cart
# 10ee4de HEAD@{1}: commit: feat: cart

git reset --soft 'HEAD@{1}'     # old commit is back, your later changes are staged
git status --short
# M  cart.js
git commit -m "feat: cart discount"
```

3. Repair a `main` that someone force-pushed to an old state

Somebody force-pushed an old state to `main`, and four merged commits are missing on the server. How do you repair it, and how do you prevent it?

#### 1. Push the Lost Commit Back **No force needed**

The commits still exist in every clone that had them. When you fetch, your `origin/main` moves too, but its reflog remembers the old position. Push that commit back. Because it is a descendant of the wrong state, this is a normal fast-forward and needs no force. Then protect the branch, so that nobody can do it again.

```bash
git fetch
#  + bbcaa74...bd54b9c main       -> origin/main  (forced update)

git reflog show origin/main
# bd54b9c refs/remotes/origin/main@{0}: fetch: forced-update
# bbcaa74 refs/remotes/origin/main@{1}: fetch: fast-forward

git push origin 'origin/main@{1}:refs/heads/main'
#    bd54b9c..bbcaa74  origin/main@{1} -> main
```

If somebody already pushed new commits on top of the wrong state, merge or cherry-pick them first.

> **Interactive animation:** `q-14-repair-forced-main`

<a id="15-basic-recap"></a>

## 15. Basic Recap

### Theory

- **Core model** `3 trees + DAG + 41B pointers` <!-- great -->
- **Daily loop** `status → add -p → diff --staged → commit` <!-- great -->
- **Safety net** `git reflog` <!-- good -->

If you stop here, you have everything needed to work cleanly and confidently on any engineering team. Here is the entire Basic level distilled into one screen:

1. **Three trees ([topic 1](#1-three-trees)):** Working tree (disk) → `git add` → Index (`.git/index`) → `git commit` → `HEAD` (immutable snapshot).
2. **Snapshots & hashes ([topic 2](#2-commits-and-hashes)):** Every commit points to a full root tree; identical files share one content-addressed blob hash.
3. **Branches & HEAD ([topic 3](#3-branches-and-head)):** A branch is a 41-byte file holding one commit hash; `HEAD` points to the current branch (or directly to a hash when detached).
4. **Config & `.gitignore` ([topic 4](#4-setup-and-ignoring)):** `system < global < local`; use `git check-ignore -v` to debug ignores and `git rm --cached` to untrack already-committed files.
5. **Deliberate staging ([topic 5](#5-staging-and-committing)):** Stage hunk by hunk with `git add -p`, inspect with `git diff --staged`, and write imperative subject lines plus *why* in the body.
6. **Reading state ([topic 6](#6-reading-history-and-diffs)):** `git status -sb` for overview, `git diff` (unstaged) vs `git diff --staged` (staged), `git log --oneline --graph` for history.
7. **Undoing ([topic 7](#7-undoing-safely)):** `git restore` for disk/index, `git reset` for local unpushed commits, `git revert` for shared pushed commits.
8. **Merging & conflicts (topics [8](#8-branching-and-merging)–[9](#9-merge-conflicts)):** Fast-forward slides a pointer; three-way merges join diverged histories via their merge base; conflicts pause for human resolution (`add` + `commit`, or `merge --abort`).
9. **Rebasing ([topic 10](#10-rebase-vs-merge)):** Replays commits linearly with new hashes — great for tidying private feature branches, never on shared branches.
10. **Moving work ([topic 11](#11-stash-and-cherry-pick)):** `git stash push -u` shelves uncommitted edits; `git cherry-pick -x` copies a single commit across branches.
11. **Remotes, tags & rescue (topics [12](#12-remotes-fetch-pull-push)–[14](#14-reflog-and-rescue)):** `fetch` safely downloads into `origin/*`, `pull --ff-only` integrates cleanly, `tag -a` marks releases, and `git reflog` rescues any committed mistake locally.

**You can now:**

1. Split messy working-tree edits into clean, atomic commits and review them before shipping.
2. Branch, merge, resolve conflicts, rebase private branches, and sync cleanly with `origin`.
3. Undo any local or shared mistake safely — and rescue "lost" commits via `reflog` without panicking.

Ready to see how Git actually pulls this off under the hood — and master the power tools senior engineers use on massive repos? Continue to **Advanced** below.

<a id="advanced"></a>

## Advanced

Everything under the hood and in the senior engineer's toolkit — the object database, plumbing, deep history surgery, team workflows, monorepo scaling, maintenance, and security.

<a id="unit-5"></a>

## Unit 5 — The Object Database & Plumbing Internals

In Basic you treated `.git/` as a black box holding snapshots and pointers. Here we open `.git/` and build every Git concept up from raw bytes, zlib-compressed blobs, binary index entries, and the commit DAG.

<a id="16-repository-on-disk"></a>

## 16. Inside `.git/` — The Repository on Disk

### Theory

- **Repo type** `normal vs --bare` <!-- good -->
- **Object store** `.git/objects/` <!-- great -->
- **State files** `MERGE_HEAD, REBASE_HEAD` <!-- ok -->

A Git repository is not a background daemon or a SQL database — it is a plain directory named `.git/` sitting inside your project root (or standing alone as a **bare repository** on a server, with no working tree). Every command you run reads and atomically writes small files inside `.git/` using temp-file-plus-rename so concurrent readers never see half-written state.

> **Analogy** 🗄️
>
> **Picture it — a filing cabinet with no receptionist**
>
> Rather than talking to a central server, every `git` command walks straight up to the `.git/` filing cabinet, reads the index card (`HEAD`, `index`), pulls the numbered folders (`objects/`), and slides a new folder in.

#### Directory layout of `.git/`

> **Diagram:** `git-directory-map` — Inside `.git/` there are four groups of plain files. Where you are: `HEAD`, `index`. History: `objects/`, `refs/`, `packed-refs`. This clone only: `config`, `info/exclude`, `hooks/`. Journal and pauses: `logs/` (reflog), `MERGE_HEAD` (only during a merge).

```bash
ls -1 .git
# COMMIT_EDITMSG
# HEAD
# config
# description
# hooks
# index
# info
# logs
# objects
# refs

# Locate the real .git directory (works from any subdirectory or worktree)
git rev-parse --git-dir
# .git
```

> **Interactive animation:** `git-dir-writes` — rendered by the page script in the HTML version.

#### Bare vs non-bare repositories

A **bare repository** (`git init --bare repo.git`) puts `HEAD`, `objects/`, `refs/`, and `config` directly at the top level with no working tree. Servers always host bare repositories so a `git push` never collides with someone's checked-out working files.

```bash
git init --bare /tmp/demo-origin.git
# Initialized empty Git repository in /tmp/demo-origin.git/

git --git-dir=/tmp/demo-origin.git config --get core.bare
# true
```

#### Ownership and other people's repositories

A repository can run code on your computer: hooks, and settings such as `core.fsmonitor` or `core.sshCommand` in `.git/config`. A normal `git clone` never copies hooks or config, so cloning is safe. A `.git` folder that you get in another way (a ZIP file, a shared drive) is different. Git has two protections:

1. **`safe.directory`** — Git refuses to work in a repository that belongs to another user. You often see this in containers, where the files belong to the host user:

```bash
git status
# fatal: detected dubious ownership in repository at '/workspace/shop'
# To add an exception for this directory, call:
# 	git config --global --add safe.directory /workspace/shop
```

2. **`safe.bareRepository`** — an attacker can hide a bare repository *inside* a normal project. With the value `explicit`, Git ignores such a repository unless you name it with `--git-dir`. This becomes the default in Git 3.0; you can switch it on today.

Allow single folders. `safe.directory = *` switches the protection off for everything.

#### What Git 3.0 will change

Git 2.98 (December 2026) prepares for 3.0. Version 3.0 is expected in spring 2027, after 2.99, but the date is not fixed. These new defaults are planned, and they affect only **new** repositories and machines. Your existing repositories keep working:

1. **Hash:** `git init` creates SHA-256 repositories ([topic 17](#17-blobs-and-content-addressing)). Today SHA-1 is still the default.
2. **Refs:** `git init` uses the `reftable` format ([topic 20](#20-refs-packed-refs-and-detached-head)).
3. **First branch:** `main` instead of `master`.
4. **`safe.bareRepository`** becomes `explicit`.
5. **Building Git** needs a Rust compiler. This matters only if you compile Git yourself.
6. **Removed:** `git whatchanged` (use `git log --raw`), `git pack-redundant`, grafts, and remotes stored in `.git/branches/`.

What to do now: set `init.defaultBranch = main`, stop reading files below `.git/refs/` in your scripts (use `git rev-parse` and `git for-each-ref`), and do not assume that a commit id has 40 characters.

#### When to Use It & How to Approach Problems with It

1. **Is a merge or rebase half done?** `git status` tells you, because it reads the state files in `.git/`.
2. **Ignore rule only for you?** Put it into `.git/info/exclude`, which is never pushed.
3. **`index.lock` exists?** Check that no Git process is running before you delete the file.
4. **Got a `.git` folder from a ZIP or a shared drive?** Treat it with care. Its hooks and config can run code on your computer.

- **Strength — transparent and inspectable** You can inspect almost any Git state with `cat`, `ls`, and plumbing commands, and a backup of `.git/` is a complete backup of every committed version.
- **Weakness — direct manual edits inside `.git/` bypass locks** Editing `.git/refs/heads/main` by hand while another process runs can race; always use plumbing (`git update-ref`, `git symbolic-ref`) in scripts.

> **Interview**
>
> Interviewers often ask: *"What happens if you push to a non-bare repository's currently checked-out branch?"* By default (`receive.denyCurrentBranch = refuse`), Git rejects the push because moving `HEAD` would leave the remote working tree out of sync with the new commit.

### Questions

1. How does Git know a merge or rebase is in progress?

How does Git know it is in the middle of a merge, a rebase, or a cherry-pick when you run `git status`?

#### 1. Check State Files **Markers inside `.git/`**

Git checks for transient sentinel files inside `.git/`: `MERGE_HEAD` for an in-progress merge, `CHERRY_PICK_HEAD` for a cherry-pick, `REVERT_HEAD` for a revert, and a `rebase-merge/` (or `rebase-apply/`) directory for a rebase. Removing or completing the operation deletes those sentinels.

```bash
# Non-zero exit if no merge is active; prints the incoming commit hash if one is
git rev-parse --verify MERGE_HEAD 2>&1
# fatal: Needed a single revision
```

2. Ignore files for one repository without editing `.gitignore`

Where can you put personal ignore patterns (like `.idea/` or `scratch.py`) for a single repository without editing the shared `.gitignore` file?

#### 1. Local Exclude File **Never pushed**

Put them in `.git/info/exclude`. It follows the exact same pattern syntax as `.gitignore`, applies only to your local clone, and is never committed or pushed.

```bash
echo "scratch.py" >> .git/info/exclude
git check-ignore -v scratch.py
# .git/info/exclude:7:scratch.py	scratch.py
```

3. Git says `index.lock` exists. Is it safe to delete?

Every Git command fails with `fatal: Unable to create '.git/index.lock': File exists`. What is this file, and is it safe to delete it?

#### 1. Check for Running Processes **Delete only when idle**

Git writes a new index to `index.lock` and then renames it to `index`. The file also works as a lock: while it exists, no other process may write. Normally it lives for milliseconds. If it stays, either another Git process is still running (an IDE, a watch script, an open commit editor), or a process was killed. First look for a running process. Delete the file only when there is none, otherwise two processes can write at the same time.

```bash
git add cart.js
# fatal: Unable to create '/work/shop/.git/index.lock': File exists.
# Another git process seems to be running in this repository, or the lock file may be stale

ps aux | grep '[g]it '        # is a Git process still running?
rm .git/index.lock            # only when nothing is running
git status
```

> **Interactive animation:** `q-16-index-lock`

<a id="17-blobs-and-content-addressing"></a>

## 17. Content-Addressable Storage — Blobs, SHA-1/SHA-256 & Compression

### Theory

- **Header format** `"blob <size>\0<bytes>"` <!-- great -->
- **On-disk compression** `zlib deflate` <!-- good -->
- **Fan-out path** `.git/objects/xx/yyyy...` <!-- great -->

In [topic 2](#2-commits-and-hashes) you saw that identical files share one hash. Here is the exact byte format Git hashes: before computing SHA-1 (or SHA-256 in modern `git init --object-format=sha256` repos), Git prepends a header consisting of the object type, a space, the decimal byte length of the payload, and a NUL byte (`\0`). It hashes those concatenated bytes to get the 40-hex-character object ID, then zlib-compresses the header+payload and stores it at `.git/objects/<first-2-hex>/<remaining-38-hex>`.

> **Analogy** 🧪
>
> **Picture it — a chemical fingerprint with a typed label**
>
> A blob stores *only* raw file contents — never the filename, never permissions, never timestamps. Putting `"blob 15\0"` in front prevents a file containing commit text from colliding with a real commit object.

#### Reproducing Git's exact hash from first principles

```bash
# Compute Git's exact blob hash using standard shasum
printf 'blob 15\0print("hello")\n' | shasum -a 1
# 11b15b1a4584b08fa423a57964bdbf018b0da0d5  -

# Compare with git hash-object
git hash-object src/app.py
# 11b15b1a4584b08fa423a57964bdbf018b0da0d5

# Write a loose blob directly into .git/objects with -w
printf 'hello plumbing\n' | git hash-object -w --stdin
# dc0b82b2d884c6932ae1639024d6241a57124bdf
```

#### Edge case — SHA-1 collisions and SHA-256 repos

Because theoretical SHA-1 collision attacks (SHAttered, 2017) exist, Git uses a hardened SHA-1 implementation (`sha1dc`) that detects the known collision attacks and refuses to hash such files. For new repos requiring cryptographic collision resistance, Git supports `--object-format=sha256` (64-character IDs).

```bash
git cat-file -p 11b15b1a4584b08fa423a57964bdbf018b0da0d5
# print("hello")

# fsck re-hashes every object. A healthy repository prints no error:
git fsck --full
# Checking object directories: 100% (256/256), done.

# After one damaged byte in one loose object:
git fsck --full
# error: 11b15b1a4584b08fa423a57964bdbf018b0da0d5: object corrupt or missing: .git/objects/11/b15b1a4584b08fa423a57964bdbf018b0da0d5
# missing blob 11b15b1a4584b08fa423a57964bdbf018b0da0d5
```

#### SHA-1 or SHA-256 for a new repository?

1. **How to create one:** `git init --object-format=sha256`. The choice is made when the repository is created. There is no in-place switch later.
2. **Support:** GitHub offers SHA-256 repositories as a public preview since December 2026. Check your other tools too: libraries such as libgit2, CI plugins and deployment scripts must accept ids with 64 characters.
3. **No mixing:** a SHA-256 repository cannot push to or fetch from a SHA-1 repository.
4. **Recommendation today:** stay with SHA-1 for a project that must work with every tool. Choose SHA-256 when a security rule asks for it and you have tested the whole tool chain. SHA-1 in Git is protected against the *known* attacks; the change prepares for future ones.

```bash
git init -q --object-format=sha256 vault && cd vault
git commit -q --allow-empty -m "init"
git rev-parse --show-object-format
# sha256
git rev-parse HEAD | tr -d '\n' | wc -c
# 64
```

> **Diagram:** `blob-hash` — `print("hello")` plus a newline is 15 bytes. Git puts `blob 15\0` in front, hashes the result to `11b15b1a…`, and stores the compressed bytes under `.git/objects/11/b15b1a…`.

> **Interactive animation:** `blob-hash-steps` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Your own hash does not match Git's?** Git hashes a header with the type and size before the content. Use `git hash-object` to compare.
2. **Looking for an object on disk?** The first two hex characters name the folder. If it is not there, it may be in a packfile: [topic 39](#39-packfiles-gc-and-maintenance).
3. **Choosing SHA-256 for a new repository?** Check first that your hosting and tools support it. You cannot switch later in place.
4. **Unsure what an ID is?** `git cat-file -p` prints the object and fails for a hash that does not exist.

- **Strength — automatic deduplication and end-to-end corruption detection** Renaming a file or copying it into 10 folders writes zero new blob bytes, and `git fsck` verifies every bit against its hash.
- **Weakness — 256-bucket loose fan-out creates many small files until packed** Thousands of loose objects waste filesystem inodes until `git gc` bundles them into a packfile ([topic 39](#39-packfiles-gc-and-maintenance)).

> **Interview**
>
> Interviewers love asking: *"Does a Git blob store the file's name?"* No! Only the file's raw bytes. Filenames and executable bits live in **tree** objects ([topic 18](#18-trees-and-index-format)), which is why two identically-named files with different contents have different blobs, and two differently-named files with identical contents share one blob.

### Questions

1. Why is `.git/objects/` split into two-character folders?

Why does Git split `.git/objects/` into 256 two-character subdirectories (`11/b15b1a...`) instead of placing all loose objects in one flat directory?

#### 1. Shard by Hash Prefix **256 buckets**

Filesystems slow down sharply when a single directory holds tens of thousands of entries. Sharding by the first byte (2 hex characters = 256 buckets) keeps each directory small and lookup times near `O(1)` across filesystems.

```bash
ls .git/objects/11
# b15b1a4584b08fa423a57964bdbf018b0da0d5
```

2. What happens when `git cat-file -p` gets a missing hash?

What happens if you run `git cat-file -p` on a hash that does not exist in `.git/objects`?

#### 1. Look Up Loose and Packed **Fatal error**

Git checks loose objects first, then packfile indexes (`.idx`), and exits non-zero with a fatal error.

```bash
git cat-file -p 0000000000000000000000000000000000000000 2>&1
# fatal: Not a valid object name 0000000000000000000000000000000000000000
```

3. Why does `sha1sum` differ from `git hash-object`?

Why can `sha1sum app.py` never give the same value as `git hash-object app.py`?

#### 1. Hash a Header First **Type and size included**

`sha1sum` hashes only the bytes of the file. Git hashes a header first: the type, a space, the size, and a NUL byte. The header makes a blob, a tree and a commit with the same bytes different objects. It also means that you can compute the Git id without Git, as long as you add the header.

```javascript
const { createHash } = require("node:crypto");

const blobId = (content) => {
  const bytes = Buffer.from(content);
  return createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
};

console.log(blobId('print("hello")\n'));
// 11b15b1a4584b08fa423a57964bdbf018b0da0d5
console.log(createHash("sha1").update('print("hello")\n').digest("hex"));
// 43d0290e3b7d152633351f1428fdcdea4a750ef1
```

> **Interactive animation:** `q-17-header-hash`

<a id="18-trees-and-index-format"></a>

## 18. Trees, Modes, and the Binary Index

### Theory

- **File modes** `100644, 100755, 120000, 160000` <!-- good -->
- **Tree entry** `mode + name + hash` <!-- great -->
- **Index purpose** `staging + stat cache` <!-- great -->

A **tree** object represents one directory level: a sorted list of entries, each mapping a filename and Git mode to either a **blob** hash (a file) or another **tree** hash (a subdirectory). Meanwhile, `.git/index` is a flat, sorted binary table of every tracked path in your repository, storing both the staged blob hash *and* filesystem `stat()` metadata (`mtime`, `ctime`, `inode`, `size`) so `git status` can skip re-hashing unchanged files.

> **Analogy** 🗂️
>
> **Picture it — nested folders vs a flat spreadsheet with timestamps**
>
> Trees are nested folders pointing to documents. The index is a flat spreadsheet listing every file path, its blob ID, and the exact millisecond it was last touched on disk — so Git only re-reads files whose timestamp or size changed.

> **Interactive animation:** `object-graph` — rendered by the page script in the HTML version.

#### The five Git file modes

Git deliberately ignores full Unix permissions (like `0600` or `0775`) and tracks only five modes:

1. `100644` — normal non-executable file.
2. `100755` — executable file (`chmod +x`).
3. `120000` — symbolic link (the blob stores the symlink target path).
4. `040000` — subdirectory (points to a `tree` object).
5. `160000` — gitlink (a submodule commit pointer, [topic 38](#38-submodules-subtrees-and-monorepos)).

```bash
# List the recursive tree of HEAD
git ls-tree -r HEAD
# 100755 blob 11b15b1a4584b08fa423a57964bdbf018b0da0d5	src/app.py

# Stage numbers in the index: 0 = normal, 1 = base, 2 = ours, 3 = theirs (during conflicts!)
git ls-files --stage
# 100755 11b15b1a4584b08fa423a57964bdbf018b0da0d5 0	src/app.py
```

#### Why Git cannot track empty directories

Because trees only exist to hold entries, and the index only stores file paths, an empty directory has no index entry and produces no tree object. The standard convention is placing an empty `.gitkeep` file inside the directory.

#### The index during a conflict

> **Diagram:** `conflict-stages` — A normal path has one entry with stage 0. During a conflict the same path has three entries: 1 = base, 2 = ours, 3 = theirs. `git add` replaces them with one new entry with stage 0.

#### `assume-unchanged` and `skip-worktree` are not ignore rules

Both flags tell the index "do not look at this file on disk". People use them to hide a local change in a tracked config file:

```bash
git update-index --skip-worktree config/local.json
git ls-files -v config/local.json
# S config/local.json

git update-index --no-skip-worktree config/local.json    # undo
```

1. `assume-unchanged` is a speed promise: "I will not change this file". Git may overwrite your change.
2. `skip-worktree` belongs to sparse checkout ([topic 38](#38-submodules-subtrees-and-monorepos)). Git tries to protect the file, but a pull that changes the same file stops with an error that is hard to understand.
3. The Git documentation advises against both for config files. Better: commit `config/default.json`, load an optional, ignored `config/local.json` after it, and nobody has to hide anything.

#### When to Use It & How to Approach Problems with It

1. **Script not executable after checkout?** Set mode `100755` in the index, then commit. This also works on Windows.
2. **Need one side of a conflict?** The index keeps the stages. Stage 2 is "ours".
3. **Want an empty folder in the repository?** Git cannot store it. Add a `.gitkeep` file inside.
4. **Tempted to use `assume-unchanged` to hide local edits?** It is not an ignore rule. Look for another way to keep local settings.

- **Strength — stat caching keeps `git status` fast** On a 50,000-file repo, `git status` calls `lstat()` on each file and skips reading and hashing every file whose `mtime` and `size` still match `.git/index`. That is tens of milliseconds instead of re-reading the whole project.
- **Weakness — "racy Git" and stale stat caches** If a script changes a file at the same timestamp at which the index was written, and the size stays the same, the timestamp cannot prove anything. Git treats such an entry as "racily clean" and re-hashes its content to be sure.

> **Interview**
>
> Interviewers ask: *"During a merge conflict, where does Git store the base, ours, and theirs versions of a conflicted file?"* Right inside `.git/index` under stage numbers `1` (common ancestor), `2` (`HEAD`/ours), and `3` (`MERGE_HEAD`/theirs)! Running `git add <file>` collapses stages 1–3 back to a single stage-`0` entry.

### Questions

1. Make a shell script executable in Git from Windows

How do you make a shell script executable in Git from Windows (where `chmod +x` does not update POSIX bits natively)?

#### 1. Set the Index Mode **Then commit**

Update the mode directly in the index with `git update-index --chmod=+x <file>`, then commit.

```bash
git update-index --chmod=+x scripts/deploy.sh
git ls-files --stage scripts/deploy.sh
# 100755 8a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b 0	scripts/deploy.sh
```

2. View the "ours" version of a conflicted file

How can you inspect the exact "ours" version of a conflicted file without digging through conflict markers?

#### 1. Read the Index Stages **Stage 2 is ours**

Read stage `2` directly from the index using `git show :2:<path>` (and `:1:<path>` for base, `:3:<path>` for theirs).

```bash
git show :1:config.txt   # common ancestor (base)
git show :2:config.txt   # HEAD (ours)
git show :3:config.txt   # incoming branch (theirs)
```

3. `git status` takes four seconds. How do you speed it up?

`git status` needs four seconds in a repository with 300,000 files. What does it do in this time, and how do you make it faster?

#### 1. Cache What Git Scans **300,000 files**

It does two jobs. It calls `lstat()` for every tracked file to compare it with the index, and it walks all folders to find untracked files. Both can be avoided:

1. **File system monitor:** a small daemon collects change events, so Git asks "what changed?" instead of checking every file. Built in for macOS and Windows, and for Linux since Git 2.55.
2. **Untracked cache:** Git remembers which folders had no new files.
3. **Sparse checkout** ([topic 38](#38-submodules-subtrees-and-monorepos)): fewer files on disk means less to check.
4. Check that big generated folders such as `node_modules/` are ignored. An ignored folder is skipped as a whole.

```bash
git config set core.fsmonitor true
git config set core.untrackedCache true
git status                        # the first run starts the daemon and fills the cache
time git status --short
```

> **Interactive animation:** `q-18-slow-status`

<a id="19-commits-parents-and-dag"></a>

## 19. Commits, Parents, and the DAG

### Theory

- **Graph type** `DAG (Directed Acyclic Graph)` <!-- great -->
- **Parent count** `0 (root), 1 (normal), 2+ (merge)` <!-- good -->
- **Timestamps** `author vs committer` <!-- ok -->

A commit object is a tiny plain-text record pointing to one root `tree`, zero or more `parent` commit hashes, an `author` (who wrote the patch and when), a `committer` (who created this commit object and when), and the commit message. Because every commit points backward to its parent(s) by cryptographic hash, commits form a **Directed Acyclic Graph (DAG)** — cycles are cryptographically impossible because a commit cannot hash its own future child.

> **Analogy** ⛓️
>
> **Picture it — a Merkle chain of sealed envelopes**
>
> Each commit envelope contains the photo ID of the repo (`tree`) and the tamper-proof seal numbers of the previous envelope(s) (`parent`). You can walk backward in time with 100% certainty, and altering any old envelope invalidates every seal after it.

#### Commit types by parent count

1. **Root commit (0 parents):** the first commit in a repo (or an orphan branch created via `git switch --orphan`).
2. **Ordinary commit (1 parent):** standard linear progression.
3. **Merge commit (2 parents):** first parent (`^1`) is the branch you were *on*; second parent (`^2`) is the branch you merged *in*.
4. **Octopus merge (3+ parents):** merges multiple non-conflicting topic branches at once (`git merge branchA branchB`).

#### Navigating ancestors: `~` vs `^`

This trips up even experienced engineers:

1. `HEAD~3` follows the **first parent** 3 steps back (`HEAD^1^1^1`).
2. `HEAD^2` selects the **second parent** of a merge commit (the side branch that was merged in).
3. `HEAD~1^2` goes back 1 first-parent step, then steps into that commit's second parent.

```bash
# Inspect commit object fields
git cat-file -p HEAD
# tree ff4d7d8b31abbaaddfb0ee0f4eb2d7c2737ad315
# author Ada Lovelace <ada@example.com> 1768039200 +0000
# committer Ada Lovelace <ada@example.com> 1768039200 +0000
#
# init: add executable app

# Resolve commit and its root tree hash
git rev-parse HEAD HEAD^{tree}
# 86b6e8e3c361513ad1d6f418036a42ef8eb59582
# ff4d7d8b31abbaaddfb0ee0f4eb2d7c2737ad315
```

> **Diagram:** `tilde-caret` — From merge `M`, `M~1` is the first parent and `M~2` its first parent. `M^2` is the second parent, the tip of the merged branch. `M^2~1` is one step further down on that branch.

#### Reverting a merge, and bringing the branch back later

`git revert -m 1` undoes the **content** of the merge. The commits of the branch stay in the history, so Git still thinks they are merged. When you continue on the branch and merge it again, only the new commits arrive. The fix is to revert the revert first:

```bash
git revert --no-edit -m 1 5cff888
# [main 479858e] Revert "Merge branch 'feat/payments'"

# ... two days later the bug on feat/payments is fixed ...
git revert --no-edit 479858e
# [main c96421f] Reapply "Merge branch 'feat/payments'"
git merge --no-edit feat/payments
# Merge made by the 'ort' strategy.
#  pay.js | 1 +
#  1 file changed, 1 insertion(+)
```

> **Interactive animation:** `revert-merge-return` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Picking an ancestor?** `~` walks back along first parents. `^2` takes the second parent of a merge. The range dots are in [topic 22](#22-log-revision-ranges-and-filtering).
2. **Reverting a merge commit?** Name the parent to keep with `-m`, usually `1`.
3. **Merging that branch again later?** Revert the revert first, or the old commits are skipped.
4. **Pull requests missing from `--first-parent`?** Look for a merge where `main` became the second parent.

- **Strength — `git log --first-parent` gives a clean high-level mainline view** Walking only parent #1 hides every noisy side-branch commit and shows only the merges into `main`.
- **Weakness — `author` date and `committer` date diverge after rebases and cherry-picks** Sorting or filtering by date can surprise you if you forget that `git log` displays author date by default while commit ordering in the graph uses committer timestamps.

> **Interview**
>
> Interviewers ask: *"What is the difference between `HEAD~2` and `HEAD^2`?"* `HEAD~2` walks two generations back along the first-parent line (grandparent). `HEAD^2` stays one generation back and picks the *second* parent of a merge commit (and errors on a non-merge commit!).

### Questions

1. Why does reverting a merge commit need `-m`?

You want to revert a merge commit `M` that merged a feature branch into `main`. Why does `git revert M` fail with `error: commit M is a merge but no -m option was given`, and what flag do you pass?

#### 1. Pick the Mainline Parent **Keep parent 1**

A merge commit has two parents, so Git does not know which parent represents the "mainline" you want to keep. Passing `-m 1` tells Git to keep parent #1 (`main`) and undo all changes introduced by parent #2 (the merged feature branch).

```bash
git revert -m 1 <merge-commit-hash>
# [main 9d4e2a1] Revert "Merge branch 'feat/payments'"
```

2. What happens when you re-merge a reverted branch?

What happens when you re-merge that same feature branch later after reverting its merge commit?

#### 1. Revert the Revert **Old commits are skipped**

Because the original feature commits are still ancestors of `main`, Git considers them "already merged" and will skip them unless you either revert the revert commit first or rebase the feature branch to create fresh commit hashes.

```bash
git log --oneline --first-parent -n 5
# 9d4e2a1 (HEAD -> main) Revert "Merge branch 'feat/payments'"
# 86b6e8e init: add executable app
```

3. Pull requests vanished from `--first-parent` history. Why?

Your deployment page lists `git log --first-parent main`. After Ada ran `git pull` on `main` and pushed, all pull requests of the last day disappeared from the list. What happened?

#### 1. Spot the Foxtrot Merge **Parents swapped**

Her local `main` had one commit of its own. `git pull` merged `origin/main` **into** her local branch. In this merge the first parent is *her* commit, and the second parent is the official `main` with all pull requests. The push was a fast-forward, so the server accepted it. The parents are now the wrong way round. This is called a *foxtrot merge*. Nothing is lost, but every tool that follows the first parent now walks over her side.

```bash
git log --oneline --graph -n 4
# *   3beee7f (HEAD -> main) Merge remote-tracking branch 'origin/main'
# |\
# | * 12523b2 bob work
# * | 9ed416e ada work
# |/
git log --oneline --first-parent -n 3
# 3beee7f (HEAD -> main) Merge remote-tracking branch 'origin/main'
# 9ed416e ada work
# bd54b9c init                     ← bob's work is missing here

git config set --global pull.ff only     # everyone: no accidental merges on main
```

The real protection is on the server: do not allow direct pushes to `main`, only pull requests.

> **Interactive animation:** `q-19-foxtrot-merge`

<a id="20-refs-packed-refs-and-detached-head"></a>

## 20. Refs, `packed-refs`, Symrefs, and Detached HEAD

### Theory

- **Loose refs** `one file per branch` <!-- good -->
- **Packed refs** `.git/packed-refs` <!-- great -->
- **Resolution order** `loose beats packed` <!-- great -->

In [topic 3](#3-branches-and-head) you learned that a branch is a 41-byte file in `.git/refs/heads/`. In a repository with 10,000 tags and branches, 10,000 tiny files waste disk blocks and slow down `git fetch`. So Git periodically packs cold refs into a single sorted text file, `.git/packed-refs`. When resolving any ref name, Git checks loose files first and falls back to `packed-refs` — updating a packed branch simply writes a new loose file that shadows the packed line.

> **Analogy** 📇
>
> **Picture it — a printed phone book with sticky notes on the cover**
>
> `.git/packed-refs` is the printed directory of all older branches and tags. When a branch moves, Git sticks a fresh loose file in `.git/refs/heads/` that overrides the printed entry until the next `git pack-refs` reprints the book.

> **Diagram:** `loose-ref-beats-packed` — Git reads the loose file first, then `packed-refs`. `main` → loose file `refs/heads/main` (`9f3c2a1`) is used and the old packed line `86b6e8e` is ignored. `v1.0.0` → no loose file → the line in `packed-refs` (`3a1f9c7`) is used.

> **Interactive animation:** `detached-head` — rendered by the page script in the HTML version.

#### Inspecting loose refs, packed refs, and symbolic refs

```bash
# List every ref (branches, tags, remotes) and its target hash
git show-ref
# 86b6e8e3c361513ad1d6f418036a42ef8eb59582 refs/heads/main

# Pack all loose refs into .git/packed-refs
git pack-refs --all
cat .git/packed-refs
# # pack-refs with: peeled fully-peeled sorted 
# 86b6e8e3c361513ad1d6f418036a42ef8eb59582 refs/heads/main

# Read and update symbolic refs safely via plumbing
git symbolic-ref HEAD
# refs/heads/main
```

#### The `reftable` backend (Git 2.45+)

Git has a second way to store refs. The binary `reftable` format keeps refs and reflogs in sorted, compressed tables inside `.git/reftable/`. It becomes the default for new repositories in Git 3.0, because it solves four problems of the file format:

1. `Feature` and `feature` can both exist on macOS and Windows, because a branch name is no longer a file name.
2. Updating many refs is one atomic step. Nobody can see a half-finished state.
3. Deleting a ref only adds a small marker. The old format has to rewrite the whole `packed-refs` file, which can be many megabytes.
4. The tables are merged automatically, so nobody has to run `git pack-refs`.

```bash
git init --ref-format=reftable new-repo           # Git 2.45+
git refs migrate --ref-format=reftable            # Git 2.46+, converts an existing repository

git rev-parse --show-ref-format
# reftable
cat .git/HEAD
# ref: refs/heads/.invalid        ← only a placeholder; the real value is in the tables
git symbolic-ref HEAD
# refs/heads/main
```

The change is local: people who clone from you do not notice it. But every program that reads *your* `.git` folder must know the format, so test your IDE and your scripts first. A repository with linked worktrees cannot be migrated yet.

#### When to Use It & How to Approach Problems with It

1. **Branch and tag share a name?** Write the full ref, `refs/heads/...` or `refs/tags/...`, so there is no guessing.
2. **A ref has no file in `.git/refs/`?** Look in `.git/packed-refs`. A loose file wins over the packed line.
3. **Script must know if `HEAD` is detached?** Run `git symbolic-ref HEAD` and check the exit code.
4. **Cannot create `fix/login` while `fix` exists?** With loose refs a name is a file or a folder, not both. Rename the branch that blocks it.

- **Strength — `git update-ref --stdin` supports atomic multi-branch transactions** Scripts can update or delete dozens of refs in one all-or-nothing transaction using `start` / `update` / `commit`.
- **Weakness — case-insensitive filesystems (macOS/Windows) collide on loose ref names** Creating two branches `Feature/login` and `feature/login` silently clobbers one loose ref file on APFS/NTFS (a major reason `reftable` was invented).

> **Interview**
>
> Interviewers ask: *"Why did `cat .git/refs/heads/main` say `No such file or directory` even though `main` exists?"* Because `git gc` ran `git pack-refs` and moved `refs/heads/main` into `.git/packed-refs`. Never read `.git/refs/` directly in scripts — always use `git rev-parse` or `git show-ref`.

### Questions

1. How does Git tell apart a branch and a tag named `v1.0`?

How does Git distinguish between a branch named `v1.0` and a tag named `v1.0` if both exist?

#### 1. Use the Full Ref Name **Separate namespaces**

They live in separate namespaces: `refs/heads/v1.0` vs `refs/tags/v1.0`. Passing bare `v1.0` prints `warning: refname 'v1.0' is ambiguous`, and you disambiguate by passing the full ref name (`refs/heads/v1.0` or `refs/tags/v1.0`).

```bash
git rev-parse refs/heads/main
# 86b6e8e3c361513ad1d6f418036a42ef8eb59582
```

2. You are in detached HEAD state and run `git symbolic-ref HEAD`. What happens?

#### 1. Test for Symbolic HEAD **Non-zero exit**

`git symbolic-ref` exits non-zero with `fatal: ref HEAD is not a symbolic ref` — which is actually the cleanest way for shell scripts to test whether `HEAD` is detached.

```bash
git symbolic-ref -q HEAD || echo "HEAD is detached"
# refs/heads/main
```

3. `fix/login` cannot be created because `fix` exists. Why?

`git switch -c fix/login` fails with `cannot lock ref 'refs/heads/fix/login': 'refs/heads/fix' exists`. Nobody has a branch called `fix/login`. What is the problem?

#### 1. Rename the Blocking Branch **File versus folder**

There is a branch with the plain name `fix`. In the file format a branch is a file, so `fix` is the file `.git/refs/heads/fix`. The new branch needs a **folder** with the name `fix`. A path cannot be a file and a folder at the same time. (The rule also holds with `reftable`, so that repositories stay compatible.) Rename or delete the short branch. If it exists only on the server, the push fails in the same way until somebody removes it there.

```bash
git switch -c fix/login
# fatal: cannot lock ref 'refs/heads/fix/login': 'refs/heads/fix' exists; cannot create 'refs/heads/fix/login'

git branch -m fix fix/old-cart
git switch -c fix/login
# Switched to a new branch 'fix/login'
```

If the conflict is only with an old remote-tracking branch, `git fetch --prune` removes it.

> **Interactive animation:** `q-20-ref-file-folder`

<a id="unit-6"></a>

## Unit 6 — Advanced Inspection, Staging & Undoing

Precision tools for filtering paths, querying the commit graph with range algebra, choosing better diff algorithms, doing code archaeology, and running surgical resets and cleans.

<a id="21-pathspecs-and-ignore-precedence"></a>

## 21. Pathspecs, `.gitignore` Precedence, and `.gitattributes`

### Theory

- **Exclude pathspec** `':(exclude)tests/'` <!-- great -->
- **Ignore cascade** `nearest .gitignore wins` <!-- good -->
- **Per-path rules** `.gitattributes` <!-- great -->

In [topic 4](#4-setup-and-ignoring) you used basic `.gitignore` rules. On real codebases, three deeper path mechanisms matter: **pathspec magic** lets you filter any Git command (`diff`, `log`, `add`, `grep`) with exclusions and root-relative paths; **ignore precedence** determines which rule wins when multiple `.gitignore` files disagree; and **`.gitattributes`** controls line endings, custom diff drivers, binary flags, and merge behavior per file pattern.

> **Analogy** 🎛️
>
> **Picture it — mail-sorting rules on top of a "no junk mail" sticker**
>
> `.gitignore` decides which envelopes never enter the building. `.gitattributes` stamps instructions onto envelopes that *do* enter: "keep LF line endings", "never auto-merge this lockfile", or "show Python function names in diff headers".

#### Pathspec magic (`:(exclude)`, `:(top)`, `:(icase)`)

Always separate revisions from pathspecs with `--` so Git never confuses a filename with a branch name.

```bash
# Diff everything EXCEPT lockfiles and tests
git diff main -- . ':(exclude)package-lock.json' ':(exclude)tests/'
# diff --git a/src/tax.py b/src/tax.py
# ...

# Run inside src/: ':(top)' starts the pattern at the repo root, not at your folder
git grep -n "tax" -- ':(top)*.py'
# tax.py:1:def tax(x):
# ../tests/test_tax.py:1:assert tax(10) == 1

# ':(icase)' ignores upper/lower case in the PATH (use grep -i for the searched text)
git grep -n "tax" -- ':(top,icase)*.PY'
# tax.py:1:def tax(x):
# ../tests/test_tax.py:1:assert tax(10) == 1
```

#### `.gitignore` precedence (highest to lowest)

1. Patterns given on the command line, for the few commands that accept them (e.g., `git ls-files --exclude='*.log'`, `git clean -e '*.log'`).
2. `.gitignore` in the same directory as the path, walking up to repo root (last matching line in a file wins; `!pattern` negates a previous rule *unless* a parent directory itself was ignored).
3. `.git/info/exclude` (repo-local, untracked).
4. Global excludes file (`core.excludesFile`, usually `~/.config/git/ignore`).

> **Diagram:** `ignored-folder-negation` — `!dist/README.md` works only if Git looks inside `dist/`. With `dist/` → the folder is not opened → the `!` line has no effect. With `dist/*` → the folder is opened → `README.md` is kept and `app.js` is ignored.

> **Interactive animation:** `ignore-lookup` — rendered by the page script in the HTML version.

#### `.gitattributes` for cross-platform teams

```ini
# .gitattributes — checked into the repo so every OS behaves identically
* text=auto eol=lf
*.bat text eol=crlf
*.png binary
*.py diff=python
package-lock.json linguist-generated=true -diff
```

#### Merge drivers: let Git join simple files

Some files conflict all the time although no human decision is needed. An attribute can choose another merge method for them:

```bash
cat .gitattributes
# CHANGES.md merge=union

# main added "- m" and the branch added "- f" in the same place:
git merge --no-edit feat/x
# Auto-merging CHANGES.md
# Merge made by the 'ort' strategy.
cat CHANGES.md
# v1
# - m
# - f
```

1. `merge=union` keeps the lines of both sides. Use it only for lists where order and duplicates do not matter, such as a changelog. It would silently break JSON or code.
2. `-merge` (or `binary`) never mixes the two versions: it keeps yours in the folder and reports a conflict.
3. `git check-attr -a <file>` shows which attributes are active for a path.

#### When to Use It & How to Approach Problems with It

1. **Want a log or diff without some files?** Add `--` and then `':(exclude)...'`, in quotes.
2. **A script fails on Linux with `^M`?** Force LF line endings in `.gitattributes`, then renormalize the files once.
3. **Ignore rule does nothing?** Check which file has the last matching line, and whether a parent folder is already ignored.
4. **Rule added after the file was committed?** List tracked files that match it, then untrack them as in [topic 4](#4-setup-and-ignoring).

- **Strength — `.gitattributes` eliminates CRLF/LF diff noise across Windows and macOS/Linux** Checking `* text=auto eol=lf` into the repo overrides individual developers' inconsistent `core.autocrlf` settings.
- **Weakness — negating a file inside an ignored directory silently fails** Writing `build/` followed by `!build/keep.txt` does *not* un-ignore `keep.txt` because Git never descends into an ignored directory. You must ignore `build/*` instead of `build/`.

> **Interview**
>
> Interviewers ask: *"Why did `!dist/README.md` fail when `dist/` was on the previous line?"* Because Git skips traversing ignored directories entirely for performance. Change `dist/` to `dist/*` so Git traverses `dist/` and applies the `!dist/README.md` negation.

### Questions

1. Show the log for `src/` without generated `*_pb2.py` files

You want to inspect `git log --stat` for `src/`, excluding all generated `*_pb2.py` files. What single command does this cleanly?

#### 1. Exclude With Pathspec Magic **One command**

Use `--` followed by the included path `src/` and an exclude pathspec `':(exclude)*_pb2.py'`.

```bash
git log --oneline --stat -- src/ ':(exclude)*_pb2.py'
# e82015d init: tax calc
#  src/tax.py | 2 ++
#  1 file changed, 2 insertions(+)
```

2. Normalize stored CRLF line endings in one commit

After adding `* text=auto eol=lf` to `.gitattributes`, existing files in the repo still have CRLF stored in Git's object database. How do you normalize them in one clean commit?

#### 1. Renormalize the Index **One clean commit**

Run `git add --renormalize .`, inspect `git status`, and commit the normalized line endings.

```bash
git add --renormalize .
git commit -m "chore: normalize line endings to LF"
```

3. A shell script fails on Linux with `^M`. Fix it for everyone

A shell script works on your Windows laptop. In the Linux container it fails with `cannot execute: required file not found` or `/bin/sh^M: bad interpreter`. What is wrong, and how do you fix it for the whole team?

#### 1. Force LF in Attributes **CRLF breaks shebang**

The file has Windows line endings. The first line is really `#!/bin/sh\r`, and Linux looks for a program with a carriage return in its name. Check which line endings are in the index (`i/`) and on disk (`w/`). Then add a rule to `.gitattributes`, so that shell scripts always get LF, whatever each developer has configured.

```bash
git ls-files --eol deploy.sh
# i/crlf  w/crlf  attr/                 	deploy.sh

echo '*.sh text eol=lf' >> .gitattributes
git add --renormalize .
git ls-files --eol deploy.sh
# i/lf    w/crlf  attr/text eol=lf      	deploy.sh

git commit -m "fix: store shell scripts with LF" .gitattributes deploy.sh
rm deploy.sh && git restore deploy.sh      # write the file again, now with LF
```

> **Interactive animation:** `q-21-crlf-script`

4. Which tracked files should be ignored per `.gitignore`?

Which tracked files in the repository should not be there according to `.gitignore`?

#### 1. List Tracked but Ignored **Index meets ignore rules**

`git ls-files` can combine the index with the ignore rules: `-c` lists tracked files, `-i` keeps only those that match an ignore pattern. This is a good check after a colleague used `git add -f` or after you added new rules.

```bash
git ls-files -i -c --exclude-standard
# dist/a.js

git rm --cached dist/a.js
git commit -m "chore: stop tracking build output"
```

<a id="22-log-revision-ranges-and-filtering"></a>

## 22. Revision Ranges (`..`, `...`), Graph Filtering, and `log` Archaeology

### Theory

- **Two-dot log** `A..B (in B, not A)` <!-- great -->
- **Three-dot log** `A...B (symmetric diff)` <!-- good -->
- **Ancestry path** `--ancestry-path` <!-- ok -->

In [topic 6](#6-reading-history-and-diffs) you ran `git log --oneline`. Under the hood, `git log` is a set-algebra engine over the commit DAG. Every revision range specifies which commits to *include* and which ancestors to *exclude* (`^A B` means "reachable from `B`, not reachable from `A`"). Mastering two-dot (`..`), three-dot (`...`), `--left-right`, and `--cherry-pick` lets you answer complex release and branch-comparison questions in one command.

> **Analogy** ⭕
>
> **Picture it — Venn diagrams over the commit graph**
>
> `A..B` is the right crescent of the Venn diagram (only in `B`). `A...B` is *both* crescents (in `A` or `B`, excluding their shared history). `--left-right` labels each commit `<` (from `A`) or `>` (from `B`).

#### Two-dot (`..`) vs Three-dot (`...`) in `git log`

```bash
# Commits on feat/rate that are NOT yet on main
git log --oneline main..feat/rate
# 58c5199 (feat/rate) test: cover tax
# 4160422 feat: raise rate to 20%

# Commits on EITHER main or feat/rate since they diverged, tagged < or >
git log --oneline --left-right main...feat/rate
# < ed1521c (HEAD -> main) test: cover tax          (a cherry-picked copy)
# > 58c5199 (feat/rate) test: cover tax
# < a5e5235 docs: add readme
# > 4160422 feat: raise rate to 20%

# Hide commits that introduce the exact same patch on both sides
git log --oneline --left-right --cherry-pick main...feat/rate
# < a5e5235 docs: add readme
# > 4160422 feat: raise rate to 20%
```

#### Critical warning: `..` and `...` mean DIFFERENT things in `git diff` vs `git log`!

1. In **`git log`**: `A..B` = commits reachable from `B` not `A`; `A...B` = commits reachable from either `A` or `B`, not both.
2. In **`git diff`**: `A..B` = identical to `git diff A B` (compare the two tip snapshots directly); `A...B` = compare **merge-base(A, B)** to `B` (exactly what a GitHub Pull Request diff shows!).

> **Diagram:** `range-dots` — `main..feat` is only the right part, `main...feat` is both outer parts without the shared history. In `git diff` the three dots mean something else: merge base against `feat`.

> **Interactive animation:** `range-walk` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **What is on B and not on A?** Use `A..B`. For what differs on both sides, use `A...B`.
2. **Switching from `log` to `diff`?** The dots mean something else there. `git diff A...B` starts at the merge base.
3. **Some commits were cherry-picked?** Add `--cherry-pick` so that equal patches are hidden.
4. **Who deleted a file?** Filter the log for deletions, then restore the file from the parent of that commit.

- **Strength — `--cherry-mark` and `--cherry-pick` match commits by patch-id, not hash** Even if a commit was rebased or cherry-picked onto `main` with a new hash, `git log --cherry-pick --right-only main...feat` tells you which feature commits are *truly* still unmerged.
- **Weakness — `git log <file>` uses history simplification by default** If a merge threw away a side branch's change to `<file>`, default `git log <file>` hides that side branch; pass `--full-history` when investigating mysterious disappearances.

> **Interview**
>
> Interviewers love asking: *"What is the difference between `git diff main..feature` and `git diff main...feature`?"* `main..feature` compares the two branch tips — so it includes (as reverse diffs!) any new commits merged into `main` since you branched. `main...feature` compares the *merge base* to `feature`, showing **only** the changes introduced by your feature branch — which is why GitHub PRs use three dots.

### Questions

1. Make a scoped changelog between two release tags

How do you find every commit between `v1.0.0` and `v2.0.0` that touched `src/auth/`, formatted as `<short-hash> <date> <author> <subject>`?

#### 1. Range, Format and Path **Only `src/auth/`**

Combine a two-dot range, `--pretty=format`, `--date=short`, and `-- src/auth/`.

```bash
git log v1.0.0..v2.0.0 --date=short --pretty=format:"%h %ad %an — %s" -- src/auth/
# 4160422 2026-01-10 Ada Lovelace — feat: raise rate to 20%
```

2. List commits on `feat/payments` not yet applied to `main`

You want to see every commit on `feat/payments` that has NOT yet been applied to `main`, even if some commits were cherry-picked onto `main` earlier.

#### 1. Filter by Patch ID **Cherry-picks hidden**

Use `git log --cherry-pick --right-only --no-merges main...feat/payments`. Git computes each commit's patch-id and suppresses matching patches automatically.

```bash
git log --oneline --cherry-pick --right-only --no-merges main...feat/payments
# 4160422 (feat/payments) feat: raise rate to 20%
```

3. Find who deleted `discount.js` and restore it

A file `discount.js` existed last year and is gone. You remember only its name, not its folder. How do you find the commit that deleted it, and how do you get the file back?

#### 1. Filter for Deletions **Restore from parent**

`--diff-filter=D` keeps only commits that deleted something, and a pathspec with `*` finds the name in every folder. The file still exists in the **parent** of the commit that deleted it, so restore it from `<commit>^`.

```bash
git log --oneline --diff-filter=D --summary -- '*discount.js'
# a034e48 chore: remove old promotions
#  delete mode 100644 src/promo/discount.js

git restore --source='a034e48^' -- src/promo/discount.js
git status --short
# ?? src/promo/
```

`git log -- discount.js` without the star finds nothing here, because a path without a wildcard is relative to your current folder.

> **Interactive animation:** `q-22-restore-deleted`

<a id="23-four-diffs-and-diff-algorithms"></a>

## 23. The Four Diffs, Patience/Histogram Algorithms, and `range-diff`

### Theory

- **Default algo** `myers` <!-- ok -->
- **Better algo** `histogram` <!-- great -->
- **Compare rebases** `git range-diff` <!-- great -->

In [topic 6](#6-reading-history-and-diffs) you learned the four basic `git diff` comparisons. Under the hood, Git's default diff algorithm (**Myers**) optimizes for the shortest edit script, which often matches stray closing braces `}` and blank lines across unrelated functions, creating unreadable diffs. Switching to **`histogram`** (an evolution of Patience diff) anchors on rare, meaningful lines first — which often gives cleaner diffs. (`myers` is still the default for `git diff` in Git 2.98.) And when you rebase a branch during code review, **`git range-diff`** diffs two *commit ranges* to show reviewers only what changed between v1 and v2 of your PR.

> **Analogy** 🧬
>
> **Picture it — aligning two paragraphs by headings instead of by commas**
>
> Myers diff matches the first common `}` or blank line it sees, scrambling function boundaries. Histogram diff aligns unique function signatures first and diffs the bodies cleanly between them.

#### Enabling `histogram` and moved-line highlighting globally

```ini
[diff]
    algorithm = histogram
    colorMoved = default
    renames = copies
```

#### Comparing two versions of a rebased branch with `git range-diff`

Suppose you rebased `feat/rate` onto a newer `main` and fixed a reviewer's comment. Before force-pushing, run `git range-diff` against the remote-tracking branch (`origin/feat/rate`) or `feat/rate@{1}`:

```bash
# Compare old branch range (main..origin/feat/rate) vs new range (main..feat/rate)
git range-diff origin/main..origin/feat/rate main..feat/rate
# 1:  4160422 ! 1:  9d8a1c3 feat: raise rate to 20%
#     @@ src/tax.py
#      @@
#       def tax(x):
#      -    return x * 0.1
#     -+    return x * 0.2
#     ++    return round(x * 0.2, 2)
```

Symbols in `range-diff` output: `=` identical commit, `!` commit modified (shows a diff-of-diffs!), `<` commit dropped, `>` commit added. Read the two sign columns from the left: the first column says "old version of the patch" (`-`) or "new version" (`+`); the second column is the sign inside the patch itself. So `-+` was an added line in v1 of the PR, and `++` is the added line that replaced it in v2.

> **Diagram:** `range-diff-pairs` — `range-diff` compares the old patch with the new patch. v1 `4160422` (`x * 0.2`) → paired with v2 `9d8a1c3` (`round(x * 0.2, 2)`) → marked `!` (changed). The other signs: `=` same, `<` dropped, `>` added.

> **Interactive animation:** `range-diff-pairing` — rendered by the page script in the HTML version.

#### Reviewing moved and reformatted code

1. `git diff --color-moved=dimmed-zebra` shows lines that only moved in a dim colour. What stays bright is a real change.
2. `git diff -w` ignores whitespace. Use it when code got a new indentation because somebody added an `if` around it.
3. `git diff --word-diff` marks changed words, which helps for text and long JSON lines.
4. As an author: move code in one commit and change it in the next. A reviewer can then skip the first one.

#### When to Use It & How to Approach Problems with It

1. **Diff mixes up two functions?** Try `--histogram`.
2. **Rename shows as delete plus add?** Lower the similarity threshold for rename detection.
3. **Reviewing a branch again after a rebase?** `git range-diff` shows only what changed between the old and new commits.
4. **Far more changed files than you expected?** You may be comparing the two tips. Compare from the merge base with three dots.

- **Strength — `histogram` makes diffs match the way people read code** The `ort` merge engine already uses `histogram` for merges by default. Setting `diff.algorithm = histogram` gives `git diff`, `git show` and `git log -p` the same alignment.
- **Weakness — `git diff` word-level changes in long prose/JSON lines are hard to read line-by-line** Use `git diff --word-diff` (or `--word-diff=color`) to highlight only the changed tokens inline.

> **Interview**
>
> Interviewers ask: *"When a teammate force-pushes a rebased PR, how can you review only the changes they made since your last review without re-reading the entire PR?"* Run `git range-diff <old-base>..<old-tip> <new-base>..<new-tip>` (or `git range-diff main origin/feat feat`).

### Questions

1. Diff one file with histogram and ignore whitespace

How do you diff a single file using the histogram algorithm and ignore whitespace-only indentation changes?

#### 1. Set Diff Algorithm Flags **Indentation ignored**

Pass `--diff-algorithm=histogram` and `-w` (`--ignore-all-space`).

```bash
git diff --diff-algorithm=histogram -w main -- src/tax.py
# diff --git a/src/tax.py b/src/tax.py
# index 2a1b3c4..5d6e7f8 100644
# --- a/src/tax.py
# +++ b/src/tax.py
# @@ -1,2 +1,2 @@
#  def tax(x):
# -    return x * 0.1
# +    return x * 0.2
```

2. A rename shows as delete plus add. How do you fix it?

You renamed `tax.py` to `vat.py` and rewrote 6 of its 10 lines in the same commit. Why does `git diff` show a full delete + add instead of a rename, and how do you tune rename detection?

#### 1. Lower the Similarity Threshold **Below 50% similar**

Git does not record renames. It guesses them at diff time: a deleted file and a new file count as a rename when they are at least 50% similar. Here only about 31% is left, so the guess fails. Pass `-M30%` to lower the threshold. The better fix is a habit: rename in one commit and edit in the next one, so that `git log --follow` and `git blame` keep working for everybody.

```bash
git diff --stat HEAD~1
#  tax.py | 10 ----------
#  vat.py | 10 ++++++++++
#  2 files changed, 10 insertions(+), 10 deletions(-)

git diff --stat -M30% HEAD~1
#  tax.py => vat.py | 12 ++++++------
#  1 file changed, 6 insertions(+), 6 deletions(-)

git diff --summary -M30% HEAD~1
#  rename tax.py => vat.py (31%)
```

3. A pull request shows 40 changed files, not three. Why?

A pull request shows 40 changed files, but the author swears that he changed only three. The branch is two weeks old. What do you check?

#### 1. Compare From Merge Base **Two dots mislead**

Check what is compared with what. A two-dot diff between the tips of `main` and the branch also shows everything that happened on `main` in the last two weeks, in reverse. The three-dot diff starts at the merge base and shows only the work of the branch. If the three-dot diff also shows 40 files, look for a formatter that ran on save, for changed line endings, or for a merge of the wrong branch.

```bash
git diff --stat main..feat/rate          # tip against tip
#  README.md  | 1 -
#  src/tax.py | 2 +-
#  2 files changed, 1 insertion(+), 2 deletions(-)

git diff --stat main...feat/rate         # merge base against the branch
#  src/tax.py | 2 +-
#  tests/t    | 1 +
#  2 files changed, 2 insertions(+), 1 deletion(-)

git diff --stat -w main...feat/rate      # and without whitespace changes
```

The first view claims that the branch deletes a line in `README.md`. In fact `main` added it later. It also hides `tests/t`, because `main` already contains a copy of that commit.

> **Interactive animation:** `q-23-forty-files`

<a id="24-blame-pickaxe-and-show"></a>

## 24. `show`, `blame -C`, and Pickaxe (`-S` / `-G`) Archaeology

### Theory

- **Line history** `git log -L` <!-- great -->
- **Code movement** `git blame -w -C -C -C` <!-- great -->
- **Pickaxe search** `git log -S / -G` <!-- great -->

Reading *current* code is easy; understanding *why* a mysterious workaround was added three years ago — or which commit deleted a function that used to exist — requires Git archaeology. Four tools solve every archaeology problem: **`git show`** inspects any object or commit, **`git blame -w -C -C -C`** traces lines past formatting commits and cross-file copy/moves, **`git log -L`** tracks the full evolution of a single function, and **pickaxe (`-S` and `-G`)** searches the entire history of diffs for when a string or regex was introduced or removed.

> **Analogy** 🦴
>
> **Picture it — X-raying layers of paint on a canvas**
>
> Ordinary `git blame` only shows who painted the top coat (often a linter or reformatting commit). `git blame -w -C -C -C` and `.git-blame-ignore-revs` look straight through the reformatting coat to the original author underneath.

#### Pickaxe: `-S` vs `-G`

1. `git log -S "string"` finds commits where the **count of occurrences** of `"string"` changed (added or deleted — ignores commits that merely moved the line inside the same file!).
2. `git log -G "regex"` finds commits where any **added or deleted diff line** matches `"regex"` (catches edits and moves too).

> **Diagram:** `pickaxe-s-vs-g` — Searching `0.2`: `-S` counts matches, `-G` reads changed lines. `e82015d` (adds `x * 0.1`) → neither lists it. `4160422` (`0.1` → `0.2`) → both list it. `b7d20e4` (`round(x * 0.2, 2)`, count stays 1) → only `-G` lists it.

```bash
# Find which commit introduced or removed the literal "0.2"
git log -S "0.2" --oneline feat/rate
# 4160422 (feat/rate) feat: raise rate to 20%

# Trace a specific line range with git blame
git blame -L 1,2 src/tax.py
# ^e82015d (Ada Lovelace 2026-01-10 10:00:00 +0000 1) def tax(x):
# ^e82015d (Ada Lovelace 2026-01-10 10:00:00 +0000 2)     return x * 0.1

# Follow the complete history of one function, newest change first
git log --oneline -L :tax:src/tax.py feat/rate
# 4160422 feat: raise rate to 20%
# @@ -1,2 +1,2 @@
#  def tax(x):
# -    return x * 0.1
# +    return x * 0.2
# e82015d init: tax calc
# @@ -0,0 +1,2 @@
# +def tax(x):
# +    return x * 0.1
```

#### Ignoring noisy reformatting commits permanently

Create a `.git-blame-ignore-revs` file in the repo root that lists the full hashes of bulk-format commits (Prettier, Black, gofmt), one per line, and commit it. Git 2.98 and later, and the blame view on GitHub, read a file with exactly this name automatically. Older Git versions need one setting:

```bash
# Inside one repository (Git before 2.98)
git config blame.ignoreRevsFile .git-blame-ignore-revs

# Set globally, that line breaks blame in every repo WITHOUT the file:
# fatal: could not open object name list: .git-blame-ignore-revs
# From Git 2.52 on, mark the path as optional instead:
git config --global blame.ignoreRevsFile ':(optional).git-blame-ignore-revs'
```

> **Interactive animation:** `blame-walk` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Why is this line here?** Start with `git blame -w -C -C -C`, then `git show` on the commit it names.
2. **Blame points at a formatting commit?** List that commit's full hash in `.git-blame-ignore-revs`.
3. **Code is gone, so there is nothing to blame?** Search history with `git log -S`. Use `-G` when a line was only edited or moved.
4. **Only need an old version of one file?** `git show <hash>:<path>` prints it without a checkout.

- **Strength — `git log -S` finds deleted code even if you forgot which file it lived in** Unlike `git grep`, pickaxe searches *historical diffs*, so deleted functions and removed feature flags show up instantly.
- **Weakness — `-G` scans every diff in history and can be slow on 100k-commit repos** Narrow it by path (`-- src/`) or date (`--since="1 year ago"`).

> **Interview**
>
> Interviewers ask: *"A function `calculate_discount` was deleted months ago and you don't know which file it lived in. How do you find the exact commit that deleted it?"* Run `git log -S "def calculate_discount" --oneline`. The newest hit is the commit that deleted it, the oldest hit is the one that added it. Add `-p` to read the code.

### Questions

1. See the original authors of a moved function

Someone moved a 50-line helper function from `utils.py` to `auth.py`, so plain `git blame auth.py` attributes every line to the mover. How do you see the original authors?

#### 1. Blame Across Moved Code **Mover no longer blamed**

Pass `-w -C -C -C` to `git blame`: `-w` ignores whitespace changes, and triple `-C` detects lines moved or copied from any other file in any earlier commit.

```bash
git blame -w -C -C -C src/auth.py
```

2. Read `src/tax.py` as it was at an old commit

How do you view the contents of `src/tax.py` as it existed at commit `e82015d` without checking out that commit or touching your working tree?

#### 1. Show Commit and Path **No checkout needed**

Use `git show <commit>:<path>`.

```bash
git show e82015d:src/tax.py
# def tax(x):
#     return x * 0.1
```

3. Find the pull request behind commit `510adec`

`git blame` shows that commit `510adec` wrote a strange line. The message only says "fix: round tax". How do you find the pull request, with its discussion?

#### 1. Trace the First Merge **Path to `main`**

The pull request is recorded in the merge commit that brought `510adec` into `main`. It is the **first** merge on the path from the commit to `main`. `--ancestry-path` keeps only commits between the two points, and `--reverse` puts the oldest first. With squash merges there is no merge commit, but the squash commit itself normally carries the number, for example `(#42)`.

```bash
git log --merges --oneline --reverse --ancestry-path 510adec..main | head -n 1
# 38f485c Merge pull request #42 from ada/feat-tax
```

On GitHub, opening the commit page also shows the pull request below the title.

> **Interactive animation:** `q-24-find-pr`

<a id="25-reset-and-clean-in-depth"></a>

## 25. `reset` Modes, Path-Level Reset, and `git clean`

### Theory

- **Branch reset** `moves HEAD + ref` <!-- good -->
- **Path reset** `does NOT move HEAD` <!-- ok -->
- **Dry-run clean** `git clean -nd` <!-- great -->

In [topic 7](#7-undoing-safely) you saw `git reset --soft`, `--mixed`, and `--hard`. Two deeper behaviors catch people off guard: first, passing a **path** (`git reset <commit> -- <file>`) completely changes what `reset` does — it skips moving `HEAD` and copies `<file>` directly from `<commit>` into the index (the modern equivalent is `git restore --source=<commit> --staged <file>`). Second, `git reset --hard` does not remove **untracked** files — cleaning untracked build artifacts requires `git clean`.

> **Analogy** 🧹
>
> **Picture it — resetting furniture vs sweeping the floor**
>
> `git reset --hard` puts every tracked piece of furniture back where it was in the snapshot, but leaves newly dropped boxes (untracked files) lying on the floor. `git clean` sweeps those untracked boxes into the trash — permanently.

> **Diagram:** `path-reset-and-clean` — Which Places Does Each Command Change? `git reset HEAD~1` moves the branch and rewrites the index. With `-- app.py` only that index entry changes. `--hard` also throws away edits in tracked files. Only `git clean -fd` deletes untracked files.

> **Interactive animation:** `reset-vs-clean` — rendered by the page script in the HTML version.

#### Safe `git clean` workflow (always dry-run first!)

```bash
# Preview untracked files and directories (-n = dry-run, -d = include dirs)
git clean -nd
# Would remove junk.tmp

# Interactive cleanup menu (clean / filter / select / ask each)
git clean -di

# Actually delete untracked files + dirs (add -x to ALSO delete .gitignore'd files like .env!)
git clean -fd
# Removing junk.tmp
```

#### Comparing undo commands by scope

1. **Discard unstaged edits to tracked file:** `git restore <file>` (copies index → working tree).
2. **Unstage file:** `git restore --staged <file>` (copies `HEAD` → index).
3. **Restore file from an older commit:** `git restore --source=HEAD~2 <file>`.
4. **Move branch pointer back (keep changes unstaged):** `git reset HEAD~1`.
5. **Delete untracked files:** `git clean -nd` then `git clean -fd`.

#### `reset --keep`: the careful `--hard`

`--hard` overwrites every tracked file, also those with local edits that have nothing to do with the reset. `--keep` moves the branch and updates the files too, but it protects your edits:

```bash
# b.js has local edits; the commit we remove did not touch b.js
git reset --keep HEAD~1
git status --short
#  M b.js                  ← your edit is still here

# a.js has local edits, and the commit we remove changed a.js
git reset --keep HEAD~1
# error: Entry 'a.js' not uptodate. Cannot merge.
# fatal: Could not reset index file to revision 'HEAD~1'.
```

Use `--hard` only when you want to throw away edits. In all other cases `--keep` does the same job with less risk.

#### When to Use It & How to Approach Problems with It

1. **Before `git clean`:** always do the dry run with `git clean -nd` and read the list.
2. **Last few unpushed commits belong together?** `git reset --soft` back over them, then commit once. If it goes wrong, use [topic 14](#14-reflog-and-rescue).
3. **Local edits you must keep while moving the branch?** Use `git reset --keep`, not `--hard`.
4. **Need one file from another branch?** Use `git restore --source=<branch> <file>` and stay where you are.

- **Strength — `git restore --source=<ref>` replaces the confusing dual-personality of `git reset <ref> -- <path>` and `git checkout <ref> -- <path>`** Every flag explicitly names which tree(s) get overwritten (`--worktree`, `--staged`, or both).
- **Weakness — `git clean -fdx` deletes `.env` and local secrets** Because `-x` ignores `.gitignore`, running `-fdx` wipes local credentials, virtualenvs, and IDE settings with zero recovery.

> **Interview**
>
> Interviewers ask: *"What is the difference between `git reset HEAD~1` and `git reset HEAD~1 -- app.py`?"* Without a path, `reset` moves the current branch pointer back one commit and resets the index to match. With a path, `reset` does **not** move the branch pointer or `HEAD` at all — it only copies `app.py` from `HEAD~1` into the index.

### Questions

1. Squash your last 3 unpushed commits without an editor

You want to squash your last 3 unpushed local commits into a single fresh commit without opening an interactive rebase editor. How can you do it in two commands?

#### 1. Soft Reset, Then Commit **2 commands**

Run `git reset --soft HEAD~3` (moves the branch pointer back 3 commits while keeping all combined changes staged in the index), then run `git commit -m "..."`.

```bash
git reset --soft HEAD~3
git commit -m "feat: implement complete tax calculator"
```

> **Interactive animation:** `q-25-soft-squash`

2. Why does `git clean` refuse to run when you invoke it with no flags?

#### 1. Require an Explicit Flag **Safety by default**

By default `clean.requireForce` is `true`, so bare `git clean` refuses to delete anything unless you explicitly pass `-f` (`--force`), `-n` (`--dry-run`), or `-i` (`--interactive`).

```bash
git clean 2>&1
# fatal: clean.requireForce is true and -f not given: refusing to clean
```

3. Take one file from another branch and stay on `main`

You need `src/tax.js` exactly as it is on the branch `release/1.8`, but you want to stay on `main`. What do you run, and what is different from `git checkout release/1.8 -- src/tax.js`?

#### 1. Restore From a Source **Disk only, not index**

`git restore --source=release/1.8 src/tax.js` writes the file only to the disk, so you can look at the difference before you stage it. `git checkout <branch> -- <path>` writes to the disk **and** into the index, without a question, also over uncommitted edits. To get the same effect with `restore`, name both places with `--staged --worktree`.

```bash
git restore --source=release/1.8 src/tax.js
git diff --stat
#  src/tax.js | 2 +-
git commit -m "fix: use the 1.8 tax rounding" src/tax.js
```

This copies the **state** of the file. To copy one **change**, use `git cherry-pick`.

<a id="unit-7"></a>

## Unit 7 — History Surgery & Merge Internals

Mastering the `ort` merge engine, `zdiff3` and `rerere` for painless conflict resolution, interactive rebase with `fixup!` and `--exec`, surgical `rebase --onto` and stacked branches, email patches, and recovering dangling objects even after the reflog expires.

<a id="26-merge-strategies-and-ort"></a>

## 26. Merge Strategies (`ort`, `ours`, `subtree`), Merge Base, and Options

### Theory

- **Default engine** `ort ("Ostensibly Recursive's Twin")` <!-- great -->
- **Conflict bias** `-X ours / -X theirs` <!-- ok -->
- **Squash merge** `git merge --squash` <!-- good -->

In [topic 8](#8-branching-and-merging) you used default `git merge`. Under the hood, Git 2.34+ uses the **`ort`** merge strategy. It replaced the older `recursive` engine, which was removed in Git 2.50 (`-s recursive` is now only another name for `ort`). `ort` is much faster on big repos with many renames, handles directory renames cleanly, and computes a virtual merge base automatically when two branches have *multiple* common ancestors (criss-cross merges). Beyond `ort`, Git provides specialized merge strategies and strategy options (`-X`) for tricky integrations.

> **Analogy** 🔀
>
> **Picture it — choosing the right stitch for the seam**
>
> `ort` is the everyday lockstitch. `-s ours` records that a branch was merged while keeping 100% of our files unchanged. `--squash` folds an entire feature branch's diff into your index without recording a second parent.

#### Strategy (`-s ours`) vs Strategy Option (`-X ours`) — do not confuse them!

1. **`git merge -s ours <branch>`** (strategy): ignores *every* change from `<branch>`, even in files `main` never touched! Useful only to retire a legacy branch while recording it as merged.
2. **`git merge -X ours <branch>`** (strategy option to `ort`): merges normally, taking non-conflicting changes from both sides, and only picks our version on *conflicting hunks*.
3. **`git merge -X ignore-space-change <branch>`**: treats lines that differ only in the amount of whitespace as unchanged, so a re-indented file does not conflict.
4. **`git merge -X subtree=vendor/lib <branch>`**: shifts the other tree under a folder before merging. This is how updates of a library that lives in a subfolder are merged ([topic 38](#38-submodules-subtrees-and-monorepos)).

> **Diagram:** `strategy-vs-option` — -s ours Drops Their Branch, -X ours Only Breaks Ties. main has `port = 4000`, `feat/a` has `port = 3000` and a new `api.js`. `-s ours` keeps only main's files. `-X ours` keeps `port = 4000` and also adds `api.js`.

> **Interactive animation:** `merge-options` — rendered by the page script in the HTML version.

```bash
# Compute the merge base(s) between two branches (add --all to spot criss-cross merges)
git merge-base --all main feat/a
# 9abb78641d2e5c7a8b9c0d1e2f3a4b5c6d7e8f9a

# Merge while auto-resolving only conflicting hunks in favor of incoming branch
git merge -X theirs feat/a

# Fold all feature commits into staged changes without creating a merge commit
git merge --squash feat/a
git commit -m "feat: configure port 3000"
```

#### When to Use It & How to Approach Problems with It

1. **Want your version only where lines clash?** That is `-X ours`. `-s ours` throws away everything from the other branch.
2. **Used `-X theirs` or `-X ours`?** Check the result afterwards, because one side is dropped without a warning.
3. **Need to know in CI if a branch merges cleanly?** Use `git merge-tree` and read the exit code. No checkout is needed.
4. **Unsure what was changed by hand in a merge?** Run `git show --remerge-diff <merge>`.

- **Strength — `ort` runs merges entirely in memory without touching the working tree until the final write** That also powers `git merge-tree --write-tree A B`, allowing servers and CI to test whether two branches conflict without checking anything out!
- **Weakness — `git merge --squash` breaks branch-ancestry tracking** Because the resulting commit has only one parent, Git does not know `feat/a` was merged — delete `feat/a` immediately after squash-merging so nobody keeps committing to it and hitting giant conflicts later.

> **Interview**
>
> Interviewers ask: *"What is the difference between `git merge -s ours` and `git merge -X ours`?"* `-s ours` throws away the entire incoming branch's tree (even non-conflicting files). `-X ours` merges non-conflicting changes from both branches and breaks ties in our favor only on conflicting hunks.

### Questions

1. Check in CI whether a branch merges cleanly

How can a CI script check whether `feat/a` merges cleanly into `main` without modifying the working tree or index?

#### 1. Merge in Memory **Exit code tells**

Use `git merge-tree --write-tree main feat/a` (Git 2.38+). Exit code `0` means a clean merge and prints the hash of the merged tree. Exit code `1` means conflicts and also prints the conflicting paths. Any other exit code means that something went wrong. With `--quiet` (Git 2.50+) you get only the exit code.

```bash
git merge-tree --write-tree --name-only main feat/a; echo "exit $?"
# d766f94bc59697cd4ce650fc82930d1125458db1
# cfg.txt
#
# Auto-merging cfg.txt
# CONFLICT (content): Merge conflict in cfg.txt
# exit 1
```

2. What is a criss-cross merge, and how does `ort` handle it?

#### 1. Merge the Bases First **Virtual merge base**

When two branches repeatedly merge subsets of each other, they end up with *two* equally recent common ancestors. `ort` recursively merges those two ancestors first into a temporary virtual merge base, then runs the three-way merge against that virtual base.

```bash
# A merged B's first commit, and B merged A's first commit: a criss-cross
git merge-base --all A B
# 4d73059b234ba70317070badacbb92229de44ca4
# 60f3ea8094319adeebf26949932d4d25bc0e85a5
# (two lines = two merge bases; a normal pair of branches prints one)
```

> **Interactive animation:** `q-26-criss-cross`

3. Report which open branches would conflict with `main`

Every morning the team wants to know which open branches would conflict with `main`. How do you write this check without touching any working tree?

#### 1. Loop Over Merge Tree **No checkout needed**

Loop over the branches and let `git merge-tree` do each merge in memory. It creates no commit and changes no file. Because it needs no checkout, the script also works in a bare repository on a server.

```bash
#!/usr/bin/env bash
for branch in $(git for-each-ref --format='%(refname:short)' refs/heads/pr/); do
  if git merge-tree --write-tree main "$branch" > /dev/null; then
    echo "clean     $branch"
  else
    echo "conflict  $branch"
  fi
done
# conflict  pr/one
# conflict  pr/three
# clean     pr/two
```

A clean merge is not proof that the code works. Only a build of the merged result shows semantic conflicts, which is what a merge queue does ([topic 34](#34-branching-strategies-and-pr-workflows)).

4. Two bug fixes vanished after `-X theirs`. Why?

Somebody "solved" a big merge with `git merge -X theirs`. The merge had no conflicts left, but two bug fixes from `main` are gone. Why, and how do you find such losses?

#### 1. Inspect With Remerge Diff **Silent overwrite**

`-X theirs` answers **every** conflicting block with the version of the other branch, without looking at the content. Where `main` had a bug fix in such a block, the fix is thrown away and no message tells you. Since Git 2.36 you can ask what a merge commit did beyond the automatic merge: `git show --remerge-diff` repeats the merge, and shows the difference between the result with conflict markers and what was really committed.

```bash
git show --remerge-diff --oneline HEAD
# 6f0c2c1 Merge branch 'feat/a'
# diff --git a/cfg.txt b/cfg.txt
# remerge CONFLICT (content): Merge conflict in cfg.txt
# @@ -1,5 +1 @@
# -<<<<<<< 1d0a4a7 (feat: port 4000)
# -port = 4000
# -=======
#  port = 3000
# ->>>>>>> 9f1e0c3 (feat: port 3000)
```

Lines with `-` that are not markers are text that the person threw away. Here it is `port = 4000`.

<a id="27-rerere-and-conflict-styles"></a>

## 27. `diff3`/`zdiff3` Conflict Styles and `git rerere`

### Theory

- **Conflict style** `merge.conflictStyle = zdiff3` <!-- great -->
- **Auto-replay** `rerere.enabled = true` <!-- great -->
- **Cache path** `.git/rr-cache/` <!-- good -->

Two config lines transform painful merge and rebase conflicts into something manageable. First, **`merge.conflictStyle = zdiff3`** adds a middle `|||||||` section showing the **common ancestor (base)** alongside `HEAD` and the incoming branch, while trimming identical prefix/suffix lines so you immediately see *what each side actually changed*. Second, **`git rerere`** (*Reuse Recorded Resolution*) remembers how you resolved a conflict hunk and automatically replays that exact resolution whenever the same conflict appears again during a long rebase or repeated test merge.

> **Analogy** 🧠
>
> **Picture it — muscle memory for conflict resolution**
>
> Without `rerere`, rebasing a 10-commit branch or aborting and retrying a merge forces you to solve the exact same conflict repeatedly. With `rerere`, Git fingerprints the conflict ("preimage") and your fix ("postimage") inside `.git/rr-cache/` and applies your fix automatically next time.

> **Diagram:** `rerere-record-replay` — rerere — Solve a Conflict Once, Get the Same Fix Again. conflict → preimage saved → you fix and commit → postimage saved → same conflict later → rerere writes your fix into the file → you check it and stage it.

> **Interactive animation:** `rerere-flow` — rendered by the page script in the HTML version.

#### Turn both on globally right now

```ini
[merge]
    conflictStyle = zdiff3
[rerere]
    enabled = true
    autoUpdate = true
```

```bash
git merge feat/a
# Auto-merging cfg.txt
# CONFLICT (content): Merge conflict in cfg.txt
# Recorded preimage for 'cfg.txt'
# Automatic merge failed; fix conflicts and then commit the result.

cat cfg.txt
# <<<<<<< HEAD
# port = 4000
# ||||||| 9abb786
# port = 8080
# =======
# port = 3000
# >>>>>>> feat/a

# Resolve, stage, and commit — rerere records the postimage automatically
printf 'port = 4000\n' > cfg.txt
git add cfg.txt
git commit --no-edit
# Recorded resolution for 'cfg.txt'.
# [main 1feaece] Merge branch 'feat/a'
```

#### Managing recorded resolutions

If you recorded a *wrong* resolution and want `rerere` to forget it for a file:

```bash
# Forget the recorded resolution for cfg.txt (while the conflict is active)
git rerere forget cfg.txt
# Updated preimage for 'cfg.txt'
# Forgot resolution for 'cfg.txt'

# Inspect what rerere would auto-resolve right now
git rerere diff
```

#### The three styles side by side

The base is `a b c d`. We wrote `a X Z d`, they wrote `a X Y d`:

```text
merge (default)       diff3                 zdiff3

a                     a                     a
X                     <<<<<<< HEAD          X
<<<<<<< HEAD          X                     <<<<<<< HEAD
Z                     Z                     Z
=======               ||||||| 4c06b63       ||||||| 4c06b63
Y                     b                     b
>>>>>>> feat/a        c                     c
d                     =======               =======
                      X                     Y
                      Y                     >>>>>>> feat/a
                      >>>>>>> feat/a        d
                      d
```

1. `merge` is short but hides that the original text was `b` and `c`.
2. `diff3` shows the base but repeats the line `X`, on which both sides agree.
3. `zdiff3` (Git 2.35+) shows the base **and** moves the common line `X` out of the block.

#### When to Use It & How to Approach Problems with It

1. **Cannot tell what each side changed?** Use `zdiff3` to see the common ancestor between the two versions.
2. **Solving the same conflict again and again?** Turn on `rerere` before the long rebase.
3. **`rerere` filled in the file?** Read it, `git add` it and continue. It does not stage by default.
4. **It replays a wrong answer?** Make it forget that file with `git rerere forget <path>`, then resolve again.

- **Strength — `zdiff3` eliminates guesswork on 3-way edits** Seeing `port = 8080` in the middle tells you instantly that `HEAD` changed 8080→4000 while `feat/a` changed 8080→3000, rather than wondering which side added or deleted a line.
- **Weakness — `rerere.autoUpdate = true` stages auto-resolved files immediately** If you prefer to review `rerere`'s replayed fix before staging it, leave `autoUpdate = false` and inspect `git diff` first.

> **Interview**
>
> Interviewers ask: *"Why is `zdiff3` better than default 2-way conflict markers?"* Default `merge` markers hide the original base text, making it impossible to distinguish whether side A added a line or side B deleted it. `zdiff3` shows the base (`|||||||`) and shrinks the conflict block by factoring out common surrounding lines.

### Questions

1. `rerere` keeps replaying a bad resolution. Clear it

You enabled `rerere`, resolved a conflict incorrectly during a rebase, aborted the rebase, and now every time you retry the rebase Git auto-applies your bad resolution. How do you clear it?

#### 1. Forget the Cached Resolution **Then resolve again**

When paused on the conflict, run `git rerere forget <path>` to erase the cached resolution for that conflict fingerprint, then re-resolve it cleanly.

```bash
git rerere forget cfg.txt
# Updated preimage for 'cfg.txt'
# Forgot resolution for 'cfg.txt'

git checkout --conflict=zdiff3 cfg.txt    # bring the markers back and solve it again
# Recreated 1 merge conflict
```

> **Interactive animation:** `q-27-rerere-forget`

2. View `zdiff3` markers for one conflicted file

Can you temporarily view `zdiff3` markers on a single conflicted file even if you haven't set `merge.conflictStyle = zdiff3` globally?

#### 1. Rewrite Conflict Markers **No global setting**

Yes — run `git checkout --conflict=zdiff3 <file>` (or `git restore --conflict=zdiff3 --merge <file>`) to rewrite the file's conflict markers from the index stages `:1:`, `:2:`, and `:3:`.

```bash
git checkout --conflict=zdiff3 cfg.txt
# Recreated 1 merge conflict

cat cfg.txt
# <<<<<<< HEAD
# port = 4000
# ||||||| 9abb786
# port = 8080
# =======
# port = 3000
# >>>>>>> feat/a
```

3. `rerere` resolved the file but the merge still stops. Why?

With `rerere` enabled, a merge prints `Resolved 'cfg.txt' using previous resolution`, but the merge still stops. Why, and what do you have to do?

#### 1. Review, Stage and Continue **Not staged by default**

`rerere` writes the old solution into the file on disk. It does not stage it, because the situation may be different now, and it leaves the decision to you. So the path is still marked `UU`. Read the file, stage it and continue. With `rerere.autoUpdate = true` the path is staged for you, but you still finish the merge yourself. Entries that you solved stay in the cache for 60 days, unsolved ones for 15.

```bash
git merge feat/a
# CONFLICT (content): Merge conflict in cfg.txt
# Resolved 'cfg.txt' using previous resolution.
# Automatic merge failed; fix conflicts and then commit the result.

git status --short
# UU cfg.txt
git diff                     # is the old answer still right?
git add cfg.txt && git merge --continue
```

<a id="28-interactive-rebase-and-autosquash"></a>

## 28. Interactive Rebase, `fixup!`, `--autosquash`, and `--exec`

### Theory

- **Tidy history** `git rebase -i <base>` <!-- great -->
- **Auto-fold fixes** `git commit --fixup=<hash>` <!-- great -->
- **Verify every commit** `git rebase --exec "pytest"` <!-- great -->

Interactive rebase (`git rebase -i`) turns your private feature branch's messy "wip", "fix typo", and "forgot file" commits into a clean, reviewable story before you open a PR. Combined with **`--fixup` + `--autosquash`** (which automatically reorders and folds review fixes into the exact commit they belong to) and **`--exec`** (which runs your test suite after *every* single replayed commit), you can guarantee that every commit in your PR compiles and passes tests.

> **Analogy** 🎬
>
> **Picture it — a film editor's cut list**
>
> Interactive rebase opens a script listing every scene (commit) in your branch. You reorder scenes, merge two short takes into one (`squash`/`fixup`), rewrite a title card (`reword`), pause to split a scene in two (`edit`), or cut a blooper (`drop`).

> **Interactive animation:** `interactive-rebase` — rendered by the page script in the HTML version.

#### The todo-list verbs

1. `pick` (`p`) — keep commit as-is.
2. `reword` (`r`) — keep changes, edit commit message.
3. `edit` (`e`) — pause after applying so you can amend or split the commit.
4. `squash` (`s`) — fold into previous commit and combine messages.
5. `fixup` (`f`) — fold into previous commit and discard this commit's message.
6. `drop` (`d`) — delete the commit completely.
7. `exec` (`x`) — run a shell command; pause rebase if it exits non-zero.

#### The `--fixup` + `--autosquash` workflow

```bash
# While addressing PR feedback on an earlier commit (e.g., 4160422):
git commit --fixup=4160422
# [feat/rate 8c1d9e0] fixup! feat: raise rate to 20%
#  1 file changed, 1 insertion(+)

# Move every fixup! commit beneath its target and fold it in.
# Since Git 2.44 this works without -i, so no editor opens:
git rebase --autosquash main
# Successfully rebased and updated refs/heads/feat/rate.

# Run a check on EVERY commit in the branch automatically
git rebase main --exec "pytest -q"
# Executing: pytest -q
# 1 passed in 0.04s
# Successfully rebased and updated refs/heads/feat/rate.

# When the check fails, the rebase stops ON the broken commit:
# warning: execution failed: pytest -q
# You can fix the problem, and then run
#   git rebase --continue
```

> **Diagram:** `fixup-flow` — The commit `fixup! feat: tax` stands at the end of the branch. Autosquash moves it directly below its target and folds it in. The later commit is replayed and gets a new hash.

#### `git history`: small rewrites without a todo list (Git 2.54+, experimental)

For a single small change, an interactive rebase is a lot of ceremony. The new command does one job per call:

1. `git history reword <commit>` — open the editor and change the message.
2. `git history fixup <commit>` — fold the **staged** changes into that commit (Git 2.55+).
3. `git history split <commit>` — choose hunks and make two commits out of one.
4. `git history drop <commit>` — remove one commit (Git 2.56+).
5. `git history squash <base>..<tip>` — fold a range into one commit (Git 2.98+).

```bash
git log --oneline
# abccf9c ui
# 97b8125 docs
# 4f15edc add api endpont        ← typo in the message

git history reword 4f15edc       # the editor opens with this one message
git log --oneline
# 94c88c5 ui
# af80a56 docs
# bb6040a add api endpoint
```

Three things are different from `rebase -i`:

1. It moves **all local branches** that contain the commit, so stacked branches stay together. Use `--update-refs=head` for only the current branch.
2. It never stops in the middle. If a later commit would conflict, it changes nothing and reports an error. Then use `rebase -i`.
3. It does not replay merge commits, and it does not run hooks.

The command is marked as experimental: use it by hand, but not in scripts.

#### When to Use It & How to Approach Problems with It

1. **Branch full of "wip" and "fix typo"?** Clean it with `git rebase -i` before you open the pull request, while the commits are still only yours.
2. **Fixing an older commit?** Commit with `--fixup=<hash>` and let `--autosquash` move it into place.
3. **Every commit must pass?** Add `--exec` with your test command.
4. **Only meant to tidy?** Compare the old and new tips. An empty diff proves the code is the same.

- **Strength — `rebase.autoSquash = true` + `--exec` turns messy WIP branches into bisectable, review-ready commit series** Reviewers love small, self-contained commits where every step passes CI.
- **Weakness — splitting a commit (`edit`) mid-rebase requires remembering `git reset HEAD~1`** When paused on `edit`, you uncommit the paused commit into the working tree (`git reset HEAD~1`), make two smaller commits, and run `git rebase --continue`.

> **Interview**
>
> Interviewers ask: *"How do you ensure that every single commit in a 6-commit PR builds and passes tests — not just the final tip commit?"* Run `git rebase main --exec "npm test"` (or `pytest`). Git replays each commit one by one and stops immediately on any commit whose test command returns a non-zero exit code.

### Questions

1. Split one commit in an unpushed branch into two

How do you split commit #2 of a 4-commit unpushed branch into two separate commits?

#### 1. Pause Rebase With Edit **Unpushed branch**

Run `git rebase -i HEAD~4`, change commit #2's verb from `pick` to `edit`, save and close. When Git pauses at commit #2, run `git reset HEAD~1` (keeps its edits in the working tree), stage and commit the first half, stage and commit the second half, and run `git rebase --continue`.

```bash
git rebase -i HEAD~4          # mark target commit as 'edit'
git reset HEAD~1              # unpack it into working tree
git add file_a.py && git commit -m "feat: part one"
git add file_b.py && git commit -m "feat: part two"
git rebase --continue
```

> **Interactive animation:** `q-28-split-commit`

2. What does `--fixup=amend:` do differently from `--fixup`?

What does `git commit --fixup=amend:<hash>` (Git 2.32+) do differently from `git commit --fixup=<hash>`?

#### 1. Replace the Message Too **Git 2.32+**

Plain `--fixup` discards the fixup commit's message during `--autosquash`. `--fixup=amend:<hash>` (or `reword:<hash>`) replaces the target commit's message too when `--autosquash` runs.

```bash
git config --global rebase.autoSquash true   # used by `git rebase -i`; pass --autosquash without -i
```

3. Prove a rebased clean-up left the code unchanged

You cleaned up a branch of nine commits with an interactive rebase: squashed, reordered, reworded. How do you prove to the reviewer that the code is still the same?

#### 1. Diff Old and New Tips **Empty diff**

Compare the state before and after. A clean-up that only regroups commits must produce the **same final tree**, so the diff between the old and the new tip is empty. The old tip is `ORIG_HEAD` or, more safely, `<branch>@{1}`. If you also moved the branch to a newer `main`, the trees differ; then compare the patches with `git range-diff` ([topic 23](#23-four-diffs-and-diff-algorithms)). To protect yourself from a deleted line in the todo list, let Git refuse it.

```bash
git diff 'feat/cart@{1}' feat/cart
# (no output: same content, better history)

git config set --global rebase.missingCommitsCheck error
# If you delete a line in the todo list by mistake, Git now stops:
# Dropped commits (newer to older):
#  - 01b28ae # feat: cart total
# To avoid this message, use "drop" to explicitly remove a commit.
```

<a id="29-rebase-onto-and-update-refs"></a>

## 29. `rebase --onto`, Stacked Branches (`--update-refs`), and History Surgery

### Theory

- **Transplant range** `git rebase --onto <new> <old> <tip>` <!-- great -->
- **Stacked branches** `git rebase --update-refs` <!-- great -->
- **Range meaning** `excludes <old>, includes <tip>` <!-- ok -->

Sometimes you branched `feat/ui` off `feat/api` (because `ui` needed the API endpoints), and then `feat/api` got squash-merged into `main`. A plain `git rebase main` on `feat/ui` will try to replay all of `feat/api`'s old commits again and hit massive conflicts. **`git rebase --onto main feat/api feat/ui`** solves this cleanly: it tells Git *"take only the commits strictly after `feat/api` up to `feat/ui`, and transplant them onto `main`."* And when you maintain a stack of dependent PR branches (`part1` → `part2` → `part3`), **`git rebase --update-refs`** (Git 2.38+) moves all intermediate branch pointers automatically in one rebase!

> **Analogy** 🌿
>
> **Picture it — grafting a branch onto a new trunk**
>
> Plain `git rebase` moves the whole bough from where it forked. `git rebase --onto` makes a precise pruning cut at `<old-base>` and grafts only the upper twig onto `<new-base>`.

> **Interactive animation:** `rebase-onto` — rendered by the page script in the HTML version.

#### Reading the three-argument `--onto` syntax

Read `git rebase --onto <new-base> <old-base> <branch>` as:
**"Take the commits in `<old-base>..<branch>` and replay them onto `<new-base>`."**

```bash
# feat/api was squash-merged into main; transplant ONLY feat/ui's commits onto main
git rebase --onto main feat/api feat/ui
# Successfully rebased and updated refs/heads/feat/ui.

# Remove a single bad commit (C2) from the middle of the current branch, no editor
git rebase --onto C2~1 C2
# Successfully rebased and updated refs/heads/main.

# Do not add HEAD as the third argument. The rebase then runs on a detached HEAD
# and your branch still contains C2:
# git rebase --onto C2~1 C2 HEAD
# Successfully rebased and updated detached HEAD.
```

#### Stacked branches with `--update-refs`

Suppose `main` → `feat/db` → `feat/api` → `feat/ui`. If you rebase `feat/ui` onto an updated `main` without `--update-refs`, `feat/db` and `feat/api` stay stranded on the old commits. With `--update-refs` (or `rebase.updateRefs = true`), Git updates all three branch pointers in lockstep!

```bash
# Enable stacked-branch pointer updates globally
git config --global rebase.updateRefs true

# Rebase the top of the stack onto main — intermediate branches move automatically!
git switch feat/ui
git rebase main
# Successfully rebased and updated refs/heads/feat/ui.
# Updated the following refs with --update-refs:
# 	refs/heads/feat/api
# 	refs/heads/feat/db

# Each branch still has to be pushed; name them all in one push
git push --force-with-lease origin feat/db feat/api feat/ui
```

#### When the bottom of the stack is squash-merged

The stack is `main` → `feat/db` → `feat/api` → `feat/ui`. The pull request for `feat/db` was squash-merged. One command cuts off the merged part and moves the two others:

```bash
git switch main && git pull --ff-only
git rebase --update-refs --onto main feat/db feat/ui
# Successfully rebased and updated refs/heads/feat/ui.
# Updated the following refs with --update-refs:
# 	refs/heads/feat/api

git log --oneline --graph --decorate -n 4
# * d2c3a5c (HEAD -> feat/ui) feat: ui
# * 358801f (feat/api) feat: api
# * 0b147bc (main) feat: db (#12)
# * bd54b9c init
```

> **Diagram:** `stack-after-squash` — `main` contains `feat/db` as one squash commit. `rebase --onto main feat/db feat/ui` leaves the two old db commits behind and puts `api` and `ui` on top of the squash commit.

Do this **before** you delete the local branch `feat/db`: you need it as the cutting point. If it is already gone, take the hash from the reflog.

#### When to Use It & How to Approach Problems with It

1. **Base branch was squash-merged?** Use `git rebase --onto main <old-base> <branch>`, so its old commits are not replayed.
2. **Before you run it:** list `<old-base>..<branch>` with `git log`. Those are the commits that will move.
3. **Working with stacked branches?** Rebase the top one with `--update-refs`, so the branches below move too. For team workflows, see [topic 34](#34-branching-strategies-and-pr-workflows).
4. **Merge commits must survive?** Add `--rebase-merges`.

- **Strength — `--update-refs` makes stacked PR workflows native in Git** No more manually rebasing and re-pointing 4 dependent branches one by one.
- **Weakness — getting `<old-base>` off by one commit in `--onto` drops or duplicates a commit** Always inspect `git log --oneline <old-base>..<branch>` *before* running `--onto` to verify the exact list of commits that will be transplanted.

> **Interview**
>
> Interviewers ask: *"Branch B was created from Branch A. Branch A was squash-merged into `main`. What happens if you run `git rebase main` on Branch B, and how should you do it instead?"* Plain `git rebase main` replays Branch A's original commits on top of the squash commit, causing duplicate conflicts. Run `git rebase --onto main branchA branchB` to transplant only Branch B's commits.

### Questions

1. Preview the commits `git rebase --onto` will move

Before running `git rebase --onto main feat/api feat/ui`, how do you preview the exact commits that will be moved?

#### 1. Log the Two-Dot Range **Check before rewriting**

Run `git log --oneline feat/api..feat/ui`. That two-dot range is the exact set of commits `--onto` will replay.

```bash
git log --oneline feat/api..feat/ui
# 7b3e1a9 (feat/ui) feat(ui): render payment form
# 2c9f4d0 feat(ui): wire API client
```

2. Keep merge commits while rebasing onto a new base

How do you preserve merge commits inside a branch when rebasing it onto a new base?

#### 1. Rebase With Merge Topology **No flattening**

Pass `--rebase-merges` (`git rebase --rebase-merges main`). Without it, `rebase` linearizes and flattens merge commits.

```bash
git rebase --rebase-merges main
```

3. What rules keep three stacked pull requests tidy?

You work with three stacked pull requests. What are the rules that keep this from becoming a mess?

#### 1. Fix at the Right Level **Review bottom up**

1. **Review from the bottom.** Each pull request has the one below as its base branch, so the reviewer sees only the difference of one step.
2. **Fix at the right level.** A correction for `feat/db` belongs in a `feat/db` commit. Use `git commit --fixup=<hash>` on the top branch, then one `git rebase --autosquash --update-refs main`.
3. **Push all branches together** with `--force-with-lease`, so that the server never shows a half-moved stack.
4. **Merge from the bottom**, and after each squash merge cut the merged part off with `--onto`.
5. **Keep it short.** Three levels are fine. With six, a small change at the bottom costs six reviews.

```bash
git switch feat/ui                        # stay on the top of the stack
git add db/schema.sql
git commit --fixup=cf39fba                # a commit that belongs to feat/db
git rebase --autosquash --update-refs main
git push --force-with-lease origin feat/db feat/api feat/ui
```

> **Interactive animation:** `q-29-stacked-prs`

<a id="30-patches-format-patch-and-am"></a>

## 30. Patches, `format-patch`, `am`, and `apply`

### Theory

- **Export commits** `git format-patch` <!-- great -->
- **Import commits** `git am` <!-- great -->
- **Apply raw diff** `git apply` <!-- ok -->

Before GitHub existed, Git was built to exchange commits over email (and projects like the Linux kernel and Git itself still work this way). Even on modern teams, patches are indispensable when moving commits across air-gapped networks, forks without push access, or two unrelated repositories. **`git format-patch`** exports each commit as an `.patch` mailbox file preserving author, date, and full commit message; **`git am`** (*apply mailbox*) imports those files back as real commits. By contrast, **`git apply`** applies a plain diff directly to your working tree without creating a commit.

> **Analogy** ✉️
>
> **Picture it — exporting sealed letters vs photocopied loose pages**
>
> `git format-patch` + `git am` mails complete sealed commit envelopes (author, timestamp, message, and diff). `git diff` + `git apply` hands over a loose diff sheet with no commit metadata attached.

```bash
# Export the last 1 commit on feat/a as a patch file
git format-patch -1 feat/a --stdout | head -n 12
# From 65dd78ff1a9e1b829e1abd0b8fba4cf741ffc490 Mon Sep 17 00:00:00 2001
# From: Ada Lovelace <ada@example.com>
# Date: Sat, 10 Jan 2026 11:00:00 +0000
# Subject: [PATCH] feat: port 3000
#
# ---
#  cfg.txt | 2 +-
#  1 file changed, 1 insertion(+), 1 deletion(-)

# Apply a series of patch files with three-way fallback (-3) if context drifted
git am -3 0001-feat-port-3000.patch
# Applying: feat: port 3000

# Dry-run a plain diff before touching the working tree
git apply --check changes.diff
```

> **Interactive animation:** `patch-am-flow` — rendered by the page script in the HTML version.

#### `git bundle`: a repository in one file

Patches carry only the changes. A **bundle** carries real Git objects, so hashes, merges, tags and signatures stay the same. You can clone and fetch from it like from a server. It is the best tool for a network without internet access, and for a quick backup:

> **Diagram:** `patch-diff-bundle` — Three Ways to Carry a Change to Another Repository. `format-patch` → `.patch` → `git am` → new commit with a new hash. `diff` → `changes.diff` → `git apply` → edited files, no commit. `bundle create` → `shop.bundle` → `git fetch` → the same commit with the same hash.

```bash
# First transfer: everything
git bundle create shop.bundle --all
git clone -b main shop.bundle shop          # on the other side

# Remember what was sent, and next time send only the new commits
git tag -f sent main
# ... a week later ...
git bundle create week2.bundle sent..main

# On the other side
git bundle verify week2.bundle
# week2.bundle is okay
# The bundle contains this ref:
# f7dc28606ea22c13ad32b53d0eca5ab398fe4ac7 refs/heads/main
# The bundle requires this ref:
# 3307f4d41392436a3e84dcb30e48bf7918d22366
git fetch ../week2.bundle main:refs/remotes/usb/main
git merge --ff-only usb/main
```

#### When to Use It & How to Approach Problems with It

1. **No push access or no shared server?** Export with `git format-patch` and import with `git am`, which keeps author and message.
2. **Only want the changes in your files, with no commit?** Use `git apply`.
3. **`git am` stopped?** Fix the files, stage them and run `git am --continue`, or give up with `git am --abort`.
4. **Must hashes, merges and signatures stay the same?** Send a `git bundle` instead of patches.

- **Strength — `git am -3` falls back to a three-way merge when patch context lines have drifted** If the patch's blob hashes exist in your repo, `-3` resolves minor line-offset mismatches cleanly instead of rejecting the hunk.
- **Weakness — `git apply` is all-or-nothing and produces no commit** If even one hunk fails to apply, `git apply` aborts cleanly (unless you pass `--reject`, which writes `.rej` files).

> **Interview**
>
> Interviewers ask: *"When would you use `git format-patch` + `git am` instead of `git diff` + `git apply`?"* Whenever you want to preserve commit boundaries, author attribution, timestamps, and commit messages across a series of commits (for example, moving 5 commits across an air-gapped environment).

### Questions

1. Export branch commits as numbered patch files

You want to send a teammate all commits on your `feat/fix` branch that are not on `main` as numbered `.patch` files inside a `patches/` directory. What command creates them?

#### 1. Format a Commit Range **Saved in `patches/`**

Run `git format-patch main..feat/fix -o patches/`.

```bash
git format-patch main..feat/fix -o patches/
# patches/0001-feat-port-3000.patch
```

2. `git am` stops on patch 2. How do you finish or abort?

You ran `git am` on a 3-patch series and patch #2 failed with a conflict. How do you finish or abort?

#### 1. Continue or Abort Am **Stage before continuing**

Either resolve the conflict, `git add` the file, and run `git am --continue`, or cancel the entire series with `git am --abort`.

```bash
git am --abort   # restores repo to pre-am state
```

> **Interactive animation:** `q-30-am-conflict`

3. Patches or a bundle for an offline network?

You must bring 20 commits, one merge and a signed tag into a network without internet access. Would you use patches or a bundle?

#### 1. Ship a Bundle **Hashes and signatures kept**

A bundle. `git format-patch` leaves out merge commits, and `git am` creates **new** commits: other hashes, no signatures, and the tag does not fit any more. A bundle contains the original objects, so the hash, and therefore the signature, can be checked on the other side. Patches are the right choice when a person should read, change or select single changes, or when the two repositories have no common history.

```bash
git bundle create v2.bundle v1.9.0..v2.0.0       # from the last delivered tag to the new one

# inside the closed network
git bundle verify v2.bundle && git fetch ../v2.bundle tag v2.0.0
git verify-tag v2.0.0
```

<a id="31-reflog-internals-and-dangling-recovery"></a>

## 31. Reflog Expiration, `fsck --lost-found`, and Dangling Object Recovery

### Theory

- **Reflog logs** `.git/logs/HEAD` <!-- good -->
- **Find orphans** `git fsck --lost-found` <!-- great -->
- **GC grace** `gc.pruneExpire (2 weeks)` <!-- ok -->

In [topic 14](#14-reflog-and-rescue) you used `git reflog` to jump back after a bad reset or rebase. What if the reflog itself was expired, or you staged a file with `git add`, never committed it, and then accidentally ran `git reset --hard`? Because `git add` already wrote a **blob** into `.git/objects/`, that file is *still on disk* as a **dangling blob** until `git gc` prunes unreachable objects (default grace period: 2 weeks). **`git fsck --lost-found`** scans the object database for **dangling** objects and writes them into `.git/lost-found/` so you can inspect and recover them. *Unreachable* means that no ref leads to the object. *Dangling* means unreachable and also not used by another object, so it is the tip of a lost chain and the best place to start.

> **Analogy** 🤿
>
> **Picture it — diving into the vault after the index cards were shredded**
>
> Deleting a branch or expiring the reflog removes the pointer, not the objects in `.git/objects/`. Until garbage collection empties the vault, `git fsck --lost-found` fishes every unreferenced commit and staged file back to the surface.

#### Recovering a staged-but-never-committed file

```bash
# Find the tips of everything that is lost, and copy them to .git/lost-found/
git fsck --lost-found
# dangling blob 8a1218a1024a212bb3db30becd860315f9f3ac52
# dangling commit b0e27b2d88102c2f73877162c05feb65a21f3bb3

# Read the lost commits, newest first
git log --oneline --no-walk $(git fsck --lost-found 2>/dev/null | awk '/dangling commit/{print $3}')
# b0e27b2 wip: payment retry logic

# Search recovered dangling blobs in .git/lost-found/other/ for a known snippet
grep -rn "retry_backoff" .git/lost-found/other/
```

#### Reflog expiration defaults

1. `gc.reflogExpire` = **90 days** (entries reachable from the ref's current tip).
2. `gc.reflogExpireUnreachable` = **30 days** (entries from resets, amended commits, and rebases).
3. `gc.pruneExpire` = **2 weeks** (how long an unreachable object is kept after that, before `git gc` deletes it). Since Git 2.41, `gc` collects these objects in a **cruft pack** (a normal pack plus an `.mtimes` file with the age of each object) instead of leaving thousands of loose files. `git fsck` finds them there too.
4. So a commit that you lose with `reset --hard` is normally safe for at least 30 days: the reflog entry protects it first, and the two weeks only start to count for objects that no reflog mentions.

> **Diagram:** `object-lifetime` — A commit is safe as long as a branch or tag leads to it. After a reset, the reflog entry protects it for 30 more days. Then `git gc` keeps it for another two weeks in a cruft pack, and only then deletes it.

> **Interactive animation:** `dangling-recovery` — rendered by the page script in the HTML version.

#### When to Use It & How to Approach Problems with It

1. **Lost a commit or branch?** Try the reflog first, as in [topic 14](#14-reflog-and-rescue). Use `git fsck --lost-found` when no log helps.
2. **Staged a file, never committed, then reset?** Its blob may still exist. Look in `.git/lost-found/`.
3. **Act soon.** Unreachable objects are deleted by garbage collection after a grace period.
4. **Cleared your stashes?** Search the unreachable commits, then apply the one you want.

- **Strength — even an accidental `git add` followed by `git reset --hard` is recoverable** Once bytes enter `.git/objects/`, they survive until pruned by `git gc`.
- **Weakness — `git gc --prune=now` deletes unreachable objects immediately** Never run `--prune=now` while you are still trying to recover lost work.

> **Interview**
>
> Interviewers ask: *"You wrote 200 lines in a new file, ran `git add new.py`, then accidentally ran `git reset --hard` before committing. Is the file lost forever?"* No! `git add` hashed and wrote the file as a loose blob in `.git/objects/`. Running `git fsck --lost-found` writes every dangling blob to `.git/lost-found/other/`, where you can grep for a known line and copy the file right back.

### Questions

1. Recover a branch deleted with `git branch -D`

How do you recover a branch you accidentally force-deleted with `git branch -D feat/x`?

#### 1. Recreate From the Reflog **Commits still exist**

Look up its last commit hash in `git reflog` (or `git fsck --lost-found` if the reflog expired) and recreate the branch pointer with `git switch -c feat/x <hash>`.

```bash
git reflog | grep "feat/x" | head -n 3
# 4160422 HEAD@{4}: checkout: moving from feat/x to main

git switch -c feat/x 4160422
# Switched to a new branch 'feat/x'
```

2. Where does Git store the reflog for a branch?

Where on disk does Git store the reflog for a specific branch like `main`?

#### 1. Read the Logs Folder **Plain files in `.git/`**

In `.git/logs/refs/heads/main` (and `HEAD`'s global trail in `.git/logs/HEAD`), which you can read with `git reflog show main`.

```bash
git reflog show main -n 3
# 1feaece (HEAD -> main) main@{0}: merge feat/a: Merge made by the 'ort' strategy.
# 7c8a9b0 main@{1}: commit: feat: port 4000
# 9abb786 main@{2}: commit (initial): init: port 8080
```

3. Recover a stash deleted by `git stash clear`

You ran `git stash clear` and deleted the wrong stash. It is not in `git reflog`. Can you still get it back?

#### 1. Search Unreachable Commits **Act before clean-up**

Yes, if you act before the next clean-up. A stash is a normal commit with a message such as `On main: wip` or `WIP on main: ...`. The list of stashes *is* the reflog of `refs/stash`, and `clear` deletes it. The commits stay in the object database. List all unreachable commits, look for the stash message, and put the right one back into the stash list. If `git stash drop` printed a hash in your terminal, you can use it directly.

```bash
git fsck --no-reflogs --unreachable 2>/dev/null \
  | awk '/unreachable commit/ {print $3}' \
  | xargs git log --no-walk --format='%h %ad %s' --date=short
# 25af10a 2026-01-10 On main: wip: retry backoff       ← this one
# aff897b 2026-01-10 index on main: 6d71cd9 init       (helper commit of the same stash)

git stash store -m "recovered: retry backoff" 25af10a
git stash list
# stash@{0}: recovered: retry backoff
```

> **Interactive animation:** `q-31-stash-recover`

<a id="unit-8"></a>

## Unit 8 — Remotes, Collaboration & Team Workflows

How remotes actually map references via refspecs, safer force-pushing, choosing a branching strategy that fits your team's release cadence, and automating quality gates with Git hooks.

<a id="32-remote-model-and-refspecs"></a>

## 32. The Remote Model, Fetch/Push Refspecs, and Pruning

### Theory

- **Refspec syntax** `[+]<src>:<dst>` <!-- great -->
- **Leading `+`** `allow non-fast-forward` <!-- ok -->
- **Delete remote ref** `git push origin :<branch>` <!-- good -->

In [topic 12](#12-remotes-fetch-pull-push) you used `git fetch` and `git push`. Under the hood, every remote is just two lines in `.git/config`: a `url` and a **refspec** (`+refs/heads/*:refs/remotes/origin/*`) that tells Git how to map branch names on the remote to namespaces in your local `.git/refs/`. The leading `+` means "update even if it is not a fast-forward" — which is why `git fetch` can safely overwrite `origin/main` when someone force-pushes, while `git push` omits `+` by default so you cannot accidentally clobber teammates' commits.

> **Analogy** 🗺️
>
> **Picture it — a customs translation table**
>
> A refspec is the mapping rule between two airports: "every branch under the server's `refs/heads/*` lands in my local `refs/remotes/origin/*` namespace." You can write custom refspecs to fetch GitHub pull requests (`refs/pull/*/head`) directly into your local repo!

> **Diagram:** `refspec-mapping` — The Fetch Refspec Decides What Lands Where. server `refs/heads/*` → rule `+refs/heads/*:refs/remotes/origin/*` → your `refs/remotes/origin/*`. `refs/pull/42/head` does not match, so it is not fetched unless you ask for it by name.

> **Interactive animation:** `remote-model` — rendered by the page script in the HTML version.

#### Inspecting and customizing refspecs

```bash
# View how origin is configured in .git/config
git config --get-regexp '^remote\.origin\.'
# remote.origin.url https://github.com/org/repo.git
# remote.origin.fetch +refs/heads/*:refs/remotes/origin/*

# Fetch a single GitHub PR (#42) locally without adding a fork remote
git fetch origin pull/42/head:pr-42
# From https://github.com/org/repo.git
#  * [new ref]         refs/pull/42/head -> pr-42

# Push a local branch to a differently named remote branch
git push origin local-name:remote-name

# Delete a remote branch (empty <src> means "push nothing to <dst>")
git push origin :old-feature
# (equivalent to: git push origin --delete old-feature)
```

#### Pruning stale remote-tracking branches

When a teammate deletes `feat/login` on GitHub, your local `origin/feat/login` stays around forever unless you prune it.

```bash
git fetch --prune          # or set: git config --global fetch.prune true
```

#### When to Use It & How to Approach Problems with It

1. **A remote branch does not appear after fetch?** Read the refspec in `.git/config`. A single-branch clone fetches only one branch.
2. **Old `origin/` branches pile up?** Prune them. Your local branches stay until you delete them.
3. **Only need the names of remote branches and tags?** `git ls-remote` lists them without downloading objects.
4. **Working on a fork?** Fetch from `upstream`, fast-forward your `main`, then push it to `origin`.

- **Strength — refspecs let you fetch PRs, notes, or specific release branches without cloning everything** Adding `fetch = +refs/pull/*/head:refs/remotes/origin/pr/*` lets you check out any PR with `git switch --detach origin/pr/42`.
- **Weakness — `fetch.prune` does NOT delete your local branches** It only removes stale `origin/*` tracking refs; you still delete merged local branches yourself (`git branch -d`).

> **Interview**
>
> Interviewers ask: *"What does the `+` in `+refs/heads/*:refs/remotes/origin/*` mean?"* It authorizes non-fast-forward updates during `git fetch`, ensuring your local `origin/*` mirrors stay accurate even if a remote branch was rebased or force-pushed.

### Questions

1. Sync your fork's `main` with `upstream`

You work on an open-source fork where `origin` is your fork and `upstream` is the original repository. How do you sync your local `main` with `upstream/main` cleanly?

#### 1. Fast-Forward From Upstream **Push to origin**

Add `upstream`, fetch it, fast-forward your local `main` to `upstream/main`, and push to `origin`.

```bash
git remote add upstream https://github.com/original/repo.git
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
```

2. List remote branches and tags without downloading

How do you inspect all branches and tags currently on a remote server without downloading any commit objects?

#### 1. List Remote Refs **No objects fetched**

Run `git ls-remote origin`.

```bash
git ls-remote --branches origin      # before Git 2.46 the option was called --heads
# 888531b1873db660c3b87db6cfb695e075e66dd3	refs/heads/main
```

3. A branch on GitHub is missing after `git fetch`. Why?

`git switch feat/cart` says `fatal: invalid reference: feat/cart`, but the branch exists on GitHub and `git fetch` prints nothing. What do you check?

#### 1. Widen the Fetch Refspec **Single-branch clone**

Look at the refspec. If the repository was cloned with `--single-branch` or `--depth 1` (common in CI images and "fast clone" instructions), the fetch rule names only one branch, so Git never asks for the others. Widen the rule and fetch again.

```bash
git config get remote.origin.fetch
# +refs/heads/main:refs/remotes/origin/main          ← only main

git remote set-branches origin '*'
git config get remote.origin.fetch
# +refs/heads/*:refs/remotes/origin/*

git fetch
#  * [new branch]      feat/cart  -> origin/feat/cart
git switch feat/cart
# branch 'feat/cart' set up to track 'origin/feat/cart'.
# Switched to a new branch 'feat/cart'
```

Other reasons: the branch is on another remote (a fork), or the name has different upper and lower case letters.

> **Interactive animation:** `q-32-widen-refspec`

<a id="33-tracking-branches-and-push-policies"></a>

## 33. Tracking Branches, `push.default`, `--force-with-lease`, and `--force-if-includes`

### Theory

- **Safe force push** `--force-with-lease` <!-- great -->
- **Extra safety** `--force-if-includes` <!-- great -->
- **Auto-upstream** `push.autoSetupRemote = true` <!-- good -->

When you rebase your own PR branch ([topic 10](#10-rebase-vs-merge), [topic 28](#28-interactive-rebase-and-autosquash)), a normal `git push` is rejected because the commit hashes changed. Reaching for `git push --force` (`-f`) is dangerous: if a teammate (or a CI bot) pushed a commit to your PR branch five seconds earlier, `--force` silently overwrites their commit. **`--force-with-lease`** tells the server *"only accept my force-push if the remote branch is still at the exact hash my local `origin/<branch>` thinks it is."* Pairing it with **`--force-if-includes`** (Git 2.30+) adds a second check: that remote tip must actually appear in your local reflog — blocking the race where a background IDE `git fetch` silently updated `origin/<branch>` without you seeing it!

> **Analogy** 🔒
>
> **Picture it — optimistic concurrency (compare-and-swap) for Git**
>
> `--force` is blindly overwriting a database row. `--force-with-lease` is `UPDATE ... WHERE version = 42`: if someone else updated it to version 43 behind your back, your write is rejected instead of clobbering their work.

> **Diagram:** `force-push-checks` — A background fetch fools --force-with-lease, not --force-if-includes. Bob pushed `216d1f7` and a background fetch moved `origin/feat/rate`. `--force` and `--force-with-lease` are accepted and lose his commit. Adding `--force-if-includes` rejects the push, because `216d1f7` is not in your reflog.

#### Safe force-pushing after a rebase

```bash
# Always prefer --force-with-lease --force-if-includes over bare --force
git push --force-with-lease --force-if-includes
# To https://github.com/org/repo.git
#  + 4160422...9d8a1c3 feat/rate -> feat/rate (forced update)

# If someone else pushed while you were rebasing, Git protects their commit:
#  ! [rejected]        feat/rate -> feat/rate (stale info)

# If a background fetch already moved origin/feat/rate, only the second check stops you:
#  ! [rejected]        feat/rate -> feat/rate (remote ref updated since checkout)
```

#### Understanding `push.default` and upstream config

1. `simple` (default since Git 2.0): pushes the current branch to a branch of the same name. When you push to the remote you also pull from, the branch must have an upstream with that same name, otherwise Git stops and explains.
2. `current`: pushes the current branch to a remote branch of the same name (handy with `push.autoSetupRemote = true`).
3. `git branch -u origin/main`: explicitly sets or changes the upstream tracking branch of `HEAD`.

```bash
# Inspect tracking relationship in .git/config
git config --get-regexp '^branch\.main\.'
# branch.main.remote origin
# branch.main.merge refs/heads/main
```

#### The background fetch that defeats the lease

> **Interactive animation:** `lease-race` — rendered by the page script in the HTML version.

The lease compares the server with **your `origin/feat`**, not with what you have seen. Anything that runs `git fetch` moves `origin/feat`: an IDE, a shell prompt plugin, or you yourself an hour ago. After that the lease is satisfied although you never looked at the new commit. `--force-if-includes` closes the gap. Set it once:

```bash
git config set --global push.useForceIfIncludes true
git push --force-with-lease          # now always with the second check
```

You can also name the commit you expect: `git push --force-with-lease=feat/rate:4160422`. This is the exact form for scripts.

#### When to Use It & How to Approach Problems with It

1. **Push rejected after your own rebase?** Use `git push --force-with-lease --force-if-includes`, not `--force`.
2. **Rejected as stale?** Someone else pushed. Fetch, look at their commits, put them into your branch, then push again.
3. **Tired of typing `-u`?** Set `push.autoSetupRemote = true` once.
4. **Need ahead and behind counts in a script?** Use `git rev-list --left-right --count` instead of reading `git status` text.

- **Strength — `--force-with-lease --force-if-includes` makes rebasing PR branches safe even in IDEs that auto-fetch** You can alias it (`git config --global alias.pushf "push --force-with-lease --force-if-includes"`).
- **Weakness — `--force-with-lease` alone can be fooled by background `git fetch`** If VS Code or a cron job ran `git fetch` in the background, your local `origin/feat` moved forward without you noticing — which is exactly why `--force-if-includes` was added.

> **Interview**
>
> Interviewers ask: *"Why is `git push --force-with-lease` still vulnerable to a subtle race condition, and how does `--force-if-includes` close it?"* If an IDE runs `git fetch` in the background, `origin/feat` silently advances to the teammate's new commit, so `--force-with-lease` sees a match and overwrites it anyway. `--force-if-includes` verifies that the remote's tip commit was actually integrated into your local branch's reflog before allowing the force-push.

### Questions

1. Push new branches without typing `-u` every time

You created a local branch `feat/search` and want to push it to `origin` without typing `-u origin feat/search` every time. What single Git 2.37+ config setting automates this?

#### 1. Auto Set Up Upstream **One config setting**

Set `git config --global push.autoSetupRemote true`.

```bash
git config --global push.autoSetupRemote true
git push
#  * [new branch]      feat/search -> feat/search
# branch 'feat/search' set up to track 'origin/feat/search'.
```

2. Count commits ahead and behind upstream for a script

How do you check how many commits your local branch is ahead of and behind its upstream in a machine-readable way?

#### 1. Count Left and Right **Machine-readable**

Use `git rev-list --left-right --count HEAD...@{upstream}`.

```bash
git rev-list --left-right --count HEAD...@{upstream}
# 1	2
# (1 commit only you have, 2 commits only the upstream has)
```

3. Set up pull from `upstream` and push to your fork

You contribute from a fork: you want to pull from `upstream` and push to `origin`. How do you set this up so that plain `git pull` and `git push` do the right thing?

#### 1. Triangular Workflow **Pull and push differ**

This is called a *triangular workflow*. Let branches track `upstream` for pulling, and set one default remote for pushing. `@{upstream}` then means "where I pull from" and `@{push}` "where I push to".

```bash
git remote add upstream https://github.com/original/repo.git
git config set remote.pushDefault origin

git fetch upstream
git switch -c feat/search --track upstream/main
git config set push.default current      # push to a branch with the same name on origin

git push
# To https://github.com/ada/repo.git
#  * [new branch]      feat/search -> feat/search
git pull --rebase                        # brings the newest upstream/main
```

4. Your force-push is rejected as stale. What now?

Your force-push is rejected with `(stale info)`. A colleague suggests `--force`. What do you do instead?

#### 1. Fetch, Then Lease Again **Avoid `--force`**

`stale info` means that the server has a commit that your `origin/feat` does not know. Somebody (a person, a bot, or the "Update branch" button) pushed. `--force` would delete that commit. Fetch, look at what is new, and take it into your version. Then push again with the lease.

```bash
git push --force-with-lease
#  ! [rejected]        feat/rate -> feat/rate (stale info)

git fetch
git log --oneline 'origin/feat/rate@{1}..origin/feat/rate'
# 216d1f7 fix: bob                          ← this would have been lost

git cherry-pick 216d1f7
git push --force-with-lease
```

> **Interactive animation:** `q-33-stale-lease`

<a id="34-branching-strategies-and-pr-workflows"></a>

## 34. Branching Strategies (Trunk-Based, GitHub Flow, Git Flow) and PR Hygiene

### Theory

- **Web / SaaS default** `Trunk-Based / GitHub Flow` <!-- great -->
- **Versioned releases** `Release Branches` <!-- good -->
- **Legacy / heavy** `Git Flow` <!-- ok -->

Git imposes no workflow on your team — a branch is just a pointer. The three classic team models differ mainly in **how long branches live** and **how releases are cut**. Modern high-performing teams overwhelmingly favor **Trunk-Based Development** (short-lived feature branches lasting hours to 2 days, merged continuously into `main` behind feature flags) over **Git Flow** (long-lived `develop`, `release/*`, and `hotfix/*` branches that accumulate merge pain).

> **Analogy** 🚦
>
> **Picture it — continuous conveyor belt vs monthly cargo ship**
>
> Trunk-Based Development ships tiny, low-risk packages onto `main` continuously (using feature flags to hide unfinished UI). Git Flow stacks weeks of changes onto a separate `develop` dock and tries to load the whole ship at once on release day.

> **Interactive animation:** `branching-strategies` — rendered by the page script in the HTML version.

#### Comparing the three main workflows

1. **Trunk-Based Development (TBD):** Every engineer branches from `main` for ≤1–2 days, merges via small PRs, keeps `main` always deployable, and hides incomplete features behind runtime feature flags. Best for SaaS, microservices, and CI/CD.
2. **GitHub Flow:** Essentially TBD with mandatory PR review + CI checks before merging into `main`, and deploying from `main` (or tags on `main`).
3. **Release-Branch Flow (e.g., Kubernetes, Linux, mobile apps):** Develop on `main`; when cutting `v2.4`, create a `release/2.4` branch; fix bugs on `main` first and `git cherry-pick -x` them to `release/2.4` ("upstream-first").
4. **Git Flow:** Permanent `main` + `develop` + `feature/*` + `release/*` + `hotfix/*`. High ceremony; usually overkill unless you strictly maintain multiple scheduled long-term versions without CI/CD.

#### Choosing a PR merge button: Merge vs Squash vs Rebase

1. **Squash and merge:** Turns a noisy PR into one clean commit on `main`. Great default for teams with varied Git skill; keep PRs small so one squashed commit stays cohesive.
2. **Rebase and merge:** Keeps individual atomic commits linearly on `main` without merge commits. Best when engineers curate clean commits ([topic 28](#28-interactive-rebase-and-autosquash)).
3. **Create a merge commit (`--no-ff`):** Preserves full branch topology and allows reverting an entire multi-commit PR with one `git revert -m 1`.

#### Pull requests that get reviewed quickly

1. **Small:** one topic, ideally below 300–400 changed lines without generated files. Split a refactoring and a new feature into two pull requests.
2. **Explained:** what changes, *why*, how you tested it, and where the reviewer should start.
3. **Read by you first:** open your own diff before you ask others. You will find debug lines and wrong files.
4. **Updated honestly:** during the review add new commits, or `fixup!` commits, so that reviewers see what is new. Clean up directly before the merge.
5. **Green:** do not ask for a review while the checks fail.

#### Protecting `main` on the server

1. No direct pushes, no force-pushes, no deletion.
2. Required checks: build, tests, linter, secret scan.
3. At least one approval, and a `CODEOWNERS` file that adds the right team for sensitive folders.
4. One allowed merge button, so that the history has one style.
5. The same kind of rule for release branches and for tags such as `v*`.

#### Merge queues

Two pull requests can both be green and still break `main` together. Pull request A renames a function, and B adds a new call with the old name. There is no text conflict, and each check ran without the other change. A **merge queue** (GitHub) or **merge train** (GitLab) tests each pull request on top of `main` *plus everything that is before it in the queue*, and merges only when this combination is green.

> **Diagram:** `merge-queue` — Pull requests A and B are green alone. The queue tests `main + A`, then `main + A + B`. The second test fails, so B leaves the queue and `main` stays green.

#### When to Use It & How to Approach Problems with It

1. **Web service that deploys often?** Prefer short-lived branches merged into `main`, with unfinished work behind feature flags.
2. **Old versions still in use?** Cut release branches. Fix on `main` first, then `git cherry-pick -x` to the release.
3. **Green pull requests still break `main`?** Each was tested alone. A merge queue tests them together.
4. **Squash-merged a branch?** Delete it. More work on it brings the old commits back into the next pull request.

- **Strength — short-lived branches + feature flags shrink merge conflicts to near zero** Integrating daily means branches never drift weeks apart.
- **Weakness — long-lived `develop` or feature branches cause "merge hell"** Two branches diverging for three weeks routinely collide on shared configs, migrations, and refactors.

> **Interview**
>
> Interviewers ask: *"Why do most modern SaaS teams prefer Trunk-Based Development over Git Flow?"* Long-lived branches delay integration, causing large merge conflicts, slow feedback loops, and risky "big bang" releases. Trunk-Based Development integrates small changes daily into an always-deployable `main`, decoupling deployment from feature release via feature flags.

### Questions

1. Fix a security bug in `release/1.8` or `main` first?

Your team ships an on-premise enterprise product where customers run `v1.8` and `v1.9` simultaneously. A security bug is found in `v1.8`. Should you fix it on `release/1.8` first or on `main` first?

#### 1. Upstream First Backport **`main` first**

Fix it on `main` first ("upstream-first"), then `git cherry-pick -x` the fix into `release/1.9` and `release/1.8`. Fixing on `release/1.8` first risks forgetting to port it to `main`, causing the vulnerability to reappear in `v2.0`!

```bash
# After fixing and merging commit 9a1b2c3 on main:
git switch release/1.8
git cherry-pick -x 9a1b2c3
```

2. Why delete a feature branch right after a squash merge?

Why should you delete a feature branch immediately after squash-merging it into `main`?

#### 1. Retire Squashed Branches **No parent link**

Because squash-merging creates a single new commit on `main` with no parent link to the feature branch. If someone keeps committing on the old feature branch and merges it again later, Git replays all previously squashed changes and triggers severe conflicts.

```bash
git branch -d feat/completed   # or -D after a squash merge
```

3. Green pull requests still break `main`. What do you change?

Your team of 25 people merges about 40 pull requests per day. Twice a week `main` is broken although every pull request was green. What do you change, and what does it cost?

#### 1. Add a Merge Queue **Extra CI runs**

The checks test each branch against an **old** `main`. You have three options:

1. **"Branch must be up to date before merging":** correct, but with 40 merges per day everybody updates and waits again and again.
2. **Merge queue:** the server builds the combination, in order, and removes the pull request that breaks it. It costs extra CI runs, and each merge waits for one more test run. The queue can test several pull requests as a group to save time.
3. **Repair quickly:** test `main` after each merge and revert automatically. This is cheap, but others can pull a broken `main` for some minutes.

For this size I would take the merge queue, with a fast set of required tests (below 10 minutes), and run the slow tests after the merge.

```bash
git fetch origin pull/101/head:pr-101 pull/102/head:pr-102
git switch --detach origin/main
git merge --no-edit pr-101 && git merge --no-edit pr-102    # no text conflict ...
npm test                                                    # ... but the tests fail
git switch -
```

> **Interactive animation:** `q-34-merge-queue`

<a id="35-hooks-and-automation"></a>

## 35. Client & Server Hooks, `core.hooksPath`, and CI Automation

### Theory

- **Local hooks** `pre-commit, commit-msg, pre-push` <!-- good -->
- **Shared hooks** `git config core.hooksPath .githooks` <!-- great -->
- **Enforcement** `server hooks / CI only` <!-- bad -->

Git hooks are executable scripts triggered automatically around lifecycle events like committing, pushing, or receiving commits on a server. By default they live in `.git/hooks/` (which is **not** version-controlled or cloned). To share hooks across a team, commit them into a `.githooks/` directory and point **`core.hooksPath`** at it — or use a framework like `pre-commit`. Crucially, client-side hooks are a **convenience**, never a security boundary, because any user can bypass them with `git commit --no-verify`.

> **Analogy** 🚧
>
> **Picture it — a spell-checker on your laptop vs airport security**
>
> Client-side hooks (`pre-commit`, `pre-push`) are a spell-checker that catches typos before you push. Server-side hooks (`pre-receive`, `update`) and CI branch protection are airport security — nobody can bypass them with `--no-verify`.

> **Diagram:** `hook-points` — On your computer `pre-commit`, `commit-msg` and `pre-push` run, and `--no-verify` skips them. On the server `pre-receive` runs for every push and cannot be skipped.

> **Interactive animation:** `hook-pipeline` — rendered by the page script in the HTML version.

#### The most useful client & server hooks

1. **`pre-commit`** (client): runs before the commit message editor opens; lints/formats staged files (exit non-zero aborts commit).
2. **`commit-msg`** (client): validates the commit message (e.g., Conventional Commits format or ticket ID).
3. **`pre-push`** (client): runs fast unit tests before uploading commits to the remote.
4. **`pre-receive`** (server): receives all `<old-sha> <new-sha> <ref>` lines on stdin; rejects the entire push if any policy fails (e.g., leaked secret, unsigned commit, force-push to `main`).

```bash
# Share version-controlled hooks across a team using core.hooksPath
git config core.hooksPath .githooks

# Example .githooks/pre-commit (must be chmod +x)
cat .githooks/pre-commit
# #!/usr/bin/env bash
# set -euo pipefail
# # Copy the STAGED versions into a temp folder and check those, not the files on disk
# tmp=$(mktemp -d)
# trap 'rm -rf "$tmp"' EXIT
# git diff --cached --name-only --diff-filter=ACMR -z -- '*.js' |
#   git checkout-index -z --stdin --prefix="$tmp/"
# status=0
# while IFS= read -r -d '' file; do
#   node --check "$file" || status=1
# done < <(find "$tmp" -name '*.js' -print0)
# exit "$status"

git commit -m "feat: add cart"
# .../cart.js:1
# const a = ;
#           ^
# SyntaxError: Unexpected token ';'      (exit code 1: no commit was created)
```

The `-z` options separate file names with a NUL byte, so names with spaces work. A shorter version that runs the linter on `$(git diff --cached --name-only)` is popular, but it reads the files on **disk**. It then accepts a broken staged version when you already fixed the file without staging it again.

#### A `commit-msg` hook in Node.js

A hook can be written in any language. It needs a shebang line and the executable bit. The first argument is the path of a file that contains the message:

```javascript
#!/usr/bin/env node
// .githooks/commit-msg
const { readFileSync } = require("node:fs");

const subject = readFileSync(process.argv[2], "utf8").split("\n")[0];
const allowed = /^(feat|fix|docs|refactor|test|chore)(\([a-z0-9-]+\))?!?: \S/;
const generated = /^(Merge|Revert|Reapply|fixup!|squash!|amend!)/;

if (generated.test(subject) || allowed.test(subject)) process.exit(0);
console.error(`commit-msg: expected "type(scope): summary", got "${subject}"`);
process.exit(1);
```

```bash
git commit -m "update stuff"
# commit-msg: expected "type(scope): summary", got "update stuff"

git commit -m "fix(api): reject empty keys"
# [main f267480] fix(api): reject empty keys
```

#### Hooks in the config file (Git 2.54+)

Before, a repository had exactly one script per event, and `core.hooksPath` replaced all of them. Now hooks can also be defined in the Git config. Several hooks can listen to the same event, and with `--global` a hook works in all your repositories:

```bash
git config set --global hook.secrets.event pre-commit
git config set --global hook.secrets.command "gitleaks git --staged"

git hook list pre-commit
# secrets
git hook run pre-commit                              # try it without a commit
git config set hook.secrets.enabled false            # switch it off in this repository
```

These settings live on your computer. They are not cloned, so they cannot replace checks on the server.

#### A server hook that protects `main`

On your own Git server, `pre-receive` gets one line per changed ref: old id, new id, name. If it exits with an error, the server rejects the whole push:

```bash
#!/usr/bin/env bash
# hooks/pre-receive in the bare repository
zero='^0+$'                                   # an id of only zeros means "does not exist"
while read -r old new ref; do
  [ "$ref" = refs/heads/main ] || continue
  if [[ $new =~ $zero ]]; then echo "deleting main is not allowed" >&2; exit 1; fi
  [[ $old =~ $zero ]] && continue             # the first push creates main
  if ! git merge-base --is-ancestor "$old" "$new"; then
    echo "force-push to main is not allowed" >&2; exit 1
  fi
done
```

```bash
git push --force origin main
# remote: force-push to main is not allowed
#  ! [remote rejected] main -> main (pre-receive hook declined)
```

GitHub.com and GitLab.com do not run your own server hooks. There you use branch protection rules, which do the same.

#### When to Use It & How to Approach Problems with It

1. **Want quick feedback before a commit or push?** Use client hooks such as `pre-commit`, and keep them fast.
2. **A rule that must never be broken?** Enforce it on the server or in CI. `--no-verify` skips client hooks. For secrets, see [topic 40](#40-security-signing-and-scrubbing).
3. **Sharing hooks with the team?** Commit them in `.githooks/`, set `core.hooksPath`, and commit them as executable.
4. **Hook works in the terminal but not in the IDE?** Check the `PATH` that the hook gets.

- **Strength — fast local hooks catch lint errors and secrets in <1 second instead of waiting 10 minutes for CI** Developers fix issues while context is fresh.
- **Weakness — slow `pre-commit` hooks train developers to reflexively type `--no-verify`** Keep `pre-commit` under 2–3 seconds by running only on staged files (`git diff --cached --name-only`); move slow tests to `pre-push` or CI.

> **Interview**
>
> Interviewers ask: *"Why is running a linter on the working tree inside a `pre-commit` hook buggy when a developer uses `git add -p`?"* Because the working tree may contain unstaged edits that are *not* part of the commit! A proper `pre-commit` hook inspects the staged content, as the script above does with `git checkout-index`. Tools such as the `pre-commit` framework and `lint-staged` hide unstaged edits for you while the hooks run.

### Questions

1. Can client-side hooks keep secrets out of `main`?

Can client-side Git hooks guarantee that no secrets or unformatted code ever reach `main`?

#### 1. Enforce on the Server **Hooks are skippable**

No. Client hooks are not automatically installed on `git clone` and can be skipped anytime with `git commit --no-verify` or `git push --no-verify`. Real enforcement must happen server-side (GitHub/GitLab branch protection + required CI checks, or `pre-receive` server hooks).

```bash
git commit --no-verify -m "wip: checkpoint before travel"
```

2. Make a hook executable for everyone who clones

How do you make a hook script executable in Git so teammates who clone the repo don't have to run `chmod +x` manually?

#### 1. Commit the Executable Mode **Mode 100755**

Commit it with mode `100755` (`chmod +x .githooks/pre-commit && git add .githooks/pre-commit`), which Git preserves across clones.

```bash
git ls-files --stage .githooks/pre-commit
# 100755 9c8b7a6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b 0	.githooks/pre-commit
```

3. A hook finds `node` in the terminal but not the IDE. Why?

The `pre-commit` hook works in the terminal, but commits from the IDE fail with `node: command not found`. Why?

#### 1. Fix the Hook Environment **IDE has short PATH**

A hook inherits the environment of the program that started Git. Your terminal loads `~/.zshrc` or `~/.bashrc`, where a version manager such as nvm adds Node.js to the `PATH`. An IDE that you start from the dock never reads this file, so its `PATH` is short. Fix it in the hook, with an understandable message, or start the IDE from a terminal.

```bash
#!/usr/bin/env bash
# .githooks/pre-commit
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"

if ! command -v node > /dev/null; then
  echo "pre-commit: Node.js not found in PATH: $PATH" >&2
  exit 1
fi
npx --no-install lint-staged
```

> **Interactive animation:** `q-35-ide-path`

<a id="unit-9"></a>

## Unit 9 — Power Tools, Scaling, Maintenance & Security

Binary-searching regressions automatically with `bisect`, parallel checkouts with `worktree`, scaling giant monorepos, packfile and commit-graph internals, cryptographic commit signing and secret scrubbing, plus the complete Cheat Sheet and Decision Playbook.

<a id="36-bisect-and-automated-bug-hunting"></a>

## 36. `git bisect` and Automated Bug Hunting (`bisect run`)

### Theory

- **Complexity** `O(log N) steps` <!-- great -->
- **1,000 commits** `~10 checks` <!-- great -->
- **Untestable commit** `exit 125 (skip)` <!-- ok -->

When a bug appeared somewhere in the last 1,000 commits, reading diffs by hand takes hours. **`git bisect`** performs a **binary search over the commit DAG**: you tell Git one known `bad` commit (usually `HEAD`) and one known `good` older commit (like last week's release tag), and Git checks out the midpoint repeatedly until it pinpoints the exact commit that introduced the regression. Every test halves the range, so `N` commits need about `log2(N)` tests. Better still, **`git bisect run <script>`** automates the entire search while you grab coffee!

> **Analogy** 🔎
>
> **Picture it — finding a torn page in a 1,000-page dictionary**
>
> Open straight to page 500. If it is intact, the tear is in 501–1,000; open to 750. After just 10 flips you are staring at the exact guilty page.

> **Diagram:** `bisect-halving` — Each bisect Test Cuts the Suspects in Half. 1000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1 suspect commits, about 10 tests.

> **Interactive animation:** `bisect` — rendered by the page script in the HTML version.

#### Interactive & automated `git bisect`

```bash
# Start bisecting between HEAD (bad) and v1.0.0 (good)
git bisect start HEAD v1.0.0
# Bisecting: 499 revisions left to test after this (roughly 9 steps)
# [3d6a91e5d0c15937a557044a65f1cea5374c5b69] feat: optimize parser cache

# Option A — manual testing:
# git bisect good   (if test passes)
# git bisect bad    (if test fails)
# git bisect skip   (if commit fails to compile)

# Option B — fully automated with a test command!
git bisect run pytest tests/test_tax.py -q
# running 'pytest' 'tests/test_tax.py' '-q'
# Bisecting: 249 revisions left to test after this (roughly 8 steps)
# ...
# 41604226b1b0c5a53a4c1d7d1b1b6f2f0f3a9e10 is the first 'bad' commit
# commit 41604226b1b0c5a53a4c1d7d1b1b6f2f0f3a9e10
# Author: Ada Lovelace <ada@example.com>
# Date:   Sat Jan 10 10:00:00 2026 +0000
#
#     feat: raise rate to 20%
#
#  src/tax.py | 2 +-
#  1 file changed, 1 insertion(+), 1 deletion(-)
# bisect found first 'bad' commit

# ALWAYS reset back to your original branch when done
git bisect reset
# Previous HEAD position was 4160422 feat: raise rate to 20%
# Switched to branch 'main'
```

#### Exit-code contract for `git bisect run`

1. **`0`** → commit is **good**.
2. **`1`–`127` (except `125`)** → commit is **bad**.
3. **`125`** → commit **cannot be tested** (e.g., build error unrelated to the bug) → Git automatically skips it and tries a neighbor.
4. **`>127`** → stop `bisect run` immediately. A script that is killed by a signal ends here, so a crash of the test runner is not counted as "bad".

#### A test script that is safe for old commits

Two things go wrong again and again. First, the test file does not exist in old commits, so every old commit looks "bad". Keep the script **outside** the repository. Second, some commits do not build at all. Return `125` for them:

```javascript
// ../check.mjs   (outside the repository, so checkouts do not change it)
let mod;
try {
  mod = await import(`${process.cwd()}/tax.mjs`);
} catch {
  process.exit(125);                         // does not load: skip this commit
}
process.exit(mod.tax(100) === 10 ? 0 : 1);   // 0 = good, 1 = bad
```

```bash
git bisect start HEAD v1.0.0
git bisect run node ../check.mjs
# running 'node' '../check.mjs'
# ...
# 5e94444d6f6ba4bb632d9c8deac138c13178472e is the first 'bad' commit
git bisect reset
```

1. Run the script once by hand on the good and on the bad commit before you start. A script that always fails sends you to a random commit.
2. If the project needs `npm ci` for each commit, put it into the script, before the test.
3. `git bisect start --first-parent HEAD v1.0.0` tests only the merges on `main`. You find the guilty *pull request*, and broken work-in-progress commits inside branches do not disturb.
4. `git bisect log > steps.txt` saves the answers. After a wrong answer, delete the line and run `git bisect replay steps.txt`.
5. Since Git 2.56, `git bisect start --reset-when-found ...` goes back to your branch automatically at the end.

#### When to Use It & How to Approach Problems with It

1. **Know a good commit and a bad one?** Bisect between them instead of reading diffs one by one.
2. **Have a command that fails on the bug?** Give it to `git bisect run`. Exit `0` is good and `125` skips a commit that cannot be tested.
3. **Before you trust the result:** run the script once on the good and the bad commit, and keep the script outside the repository.
4. **Looking for the commit that fixed something?** Start with your own terms, such as broken and fixed. Finish with `git bisect reset`.

- **Strength — finds the exact culprit commit out of 10,000 commits in ~14 steps** Works for bugs, performance regressions, or even finding which commit *fixed* a bug (`git bisect start --term-old=broken --term-new=fixed`).
- **Weakness — non-building intermediate commits slow down bisecting** That is why keeping every commit buildable (`git rebase --exec`, [topic 28](#28-interactive-rebase-and-autosquash)) pays huge dividends months later.

> **Interview**
>
> Interviewers ask: *"How do you tell `git bisect run` to skip a commit that fails to compile without falsely marking it as 'bad'?"* Make your test script return exit code **`125`** on compile failure (e.g., `make || exit 125; ./run_test`).

### Questions

1. Use `git bisect` to find the commit that fixed a bug

You want to find which commit in the last 6 months *fixed* a memory leak (so the old commits are broken and `HEAD` is fixed). How do you use `git bisect` when "bad" is older than "good"?

#### 1. Bisect With Custom Terms **Broken versus fixed**

Use custom terms (`--term-old=broken --term-new=fixed`) so you don't have to mentally invert `good`/`bad`.

```bash
git bisect start --term-old=broken --term-new=fixed
# status: waiting for both 'broken' and 'fixed' commits
git bisect fixed HEAD
# status: waiting for 'broken' commit(s), 'fixed' commit known
git bisect broken v1.0.0
# Bisecting: 499 revisions left to test after this (roughly 9 steps)
```

2. Make `git bisect` test far fewer commits

You already know the regression only affects files under `src/billing/`. How do you make `git bisect` test far fewer commits?

#### 1. Path-Scoped Bisect **Irrelevant commits skipped**

Pass pathspecs to `git bisect start`: `git bisect start HEAD v1.0.0 -- src/billing/`. Git skips commits that never touched `src/billing/`.

```bash
git bisect start HEAD v1.0.0 -- src/billing/
```

3. `git bisect run` blames a README-only commit. Why?

`git bisect run` names a commit that only changes a README as the first bad commit. What went wrong?

#### 1. Make the Test Reliable **One wrong answer misleads**

Bisect assumes one thing: before one commit everything is good, and from this commit on everything is bad. If a test sometimes fails by chance, or the bug depends on something outside the repository (a database, the date, a package version), one wrong answer sends the search into the wrong half. It never comes back. Check the log of the run, repeat the test several times on suspicious commits, and make the environment fixed (lock file, fixed clock, clean database).

```bash
#!/usr/bin/env bash
# ../stable-check.sh: the bug appears only sometimes, so test ten times
npm ci --silent > /dev/null 2>&1 || exit 125
for attempt in {1..10}; do
  node ../check.mjs || exit 1        # one failure is enough: bad
done
exit 0
```

If the bug appears in 30% of the runs, ten clean runs happen by luck in only about 3% of the cases (0.7 to the power of 10).

> **Interactive animation:** `q-36-flaky-bisect`

<a id="37-worktrees"></a>

## 37. Parallel Checkouts with `git worktree`

### Theory

- **Shared storage** `one .git/objects for all` <!-- great -->
- **Branch rule** `one branch per worktree` <!-- ok -->
- **Clean up** `git worktree remove` <!-- good -->

Ever been halfway through a large refactor when a production incident hits, forcing you to `git stash`, switch branches, rebuild dependencies, fix the bug, switch back, and `git stash pop`? **`git worktree`** eliminates that context-switch completely: it attaches **multiple independent working directories** to the *same* `.git/` object database, each checked out to a different branch simultaneously. No stashing, no duplicate clones, and commits made in one worktree are instantly visible in all others.

> **Analogy** 🖥️
>
> **Picture it — two desks sharing one filing cabinet**
>
> Instead of clearing your main desk into a cardboard box (`stash`) every time an urgent file arrives, `git worktree` sets up a second desk in the next room pointing to the exact same `.git/` filing cabinet.

> **Interactive animation:** `worktrees-flow` — rendered by the page script in the HTML version.

#### Creating, listing, and removing worktrees

```bash
# Check out a new hotfix branch in a sibling directory without touching your current work
git worktree add -b hotfix/1 ../wt-hotfix main
# Preparing worktree (new branch 'hotfix/1')
# HEAD is now at 888531b init: ok

# List all active worktrees and their checked-out branches
git worktree list
# /work/local     888531b [main]
# /work/wt-hotfix 888531b [hotfix/1]

# When the hotfix is pushed, remove the temporary worktree cleanly
git worktree remove ../wt-hotfix
```

#### How a linked worktree connects back to `.git/`

Inside `../wt-hotfix`, `.git` is not a directory — it is a tiny **file** containing `gitdir: /work/local/.git/worktrees/wt-hotfix`. Each worktree gets its own `HEAD`, `index` and in-progress state (a rebase or merge in one worktree does not touch the other), while sharing `objects/`, branches, tags, stashes, hooks, `config` and `info/exclude`.

> **Diagram:** `worktree-share` — Both folders use one object store, the same branches, stashes and config. Each folder has its own files, its own index and its own `HEAD`. `node_modules` and `.env` are not shared.

#### What a new worktree does not have

1. **Ignored files:** `node_modules/`, `.env`, build output. Install and copy them, or automate it in a small script.
2. **Free ports and databases:** two dev servers cannot both use port 3000. Give each worktree its own port.
3. **Submodule contents:** run `git submodule update --init` in the new folder. Git's support for submodules in several worktrees is still incomplete.

#### Moving and repairing

```bash
# You moved the folder with mv; the two sides no longer find each other
git worktree repair ../moved
# repair: gitdir incorrect: /work/local/.git/worktrees/wt-bench/gitdir

# The worktree is on a USB disk that is not always there: protect it from prune
git worktree lock ../moved --reason usb

# Store relative links, so that both folders can move together.
# Needs Git 2.48+; older versions can then no longer open this repository.
git config set worktree.useRelativePaths true
```

`git worktree move <old> <new>` moves a worktree and updates the links in one step, so you do not need `repair`.

#### When to Use It & How to Approach Problems with It

1. **Urgent fix in the middle of a big change?** Add a worktree instead of stashing and switching.
2. **Branch already checked out elsewhere?** One branch fits in one worktree. Use another branch or a detached worktree.
3. **The new folder does not run?** Ignored files such as `.env` and `node_modules/` are not there. Install or copy them.
4. **Finished?** Remove it with `git worktree remove`. If you already deleted the folder, run `git worktree prune`.

- **Strength — cheap parallel builds, code reviews, and agent sandboxes** Run long tests or review a colleague's PR in `../wt-review` while keeping your IDE and uncommitted edits untouched in your primary directory.
- **Weakness — Git refuses to check out the *same* branch in two worktrees at once** That prevents two working trees from silently diverging on one branch pointer; use `--detach` if you just want a read-only checkout of `main`.

> **Interview**
>
> Interviewers ask: *"Why is `git worktree` better than `git clone` for working on two branches simultaneously?"* A worktree shares `.git/objects` and `.git/refs`, taking milliseconds and minimal disk space, and commits or fetches in one worktree are immediately available to the other without pushing/pulling between local clones.

### Questions

1. Git still thinks a deleted worktree is in use. Fix it

You deleted a worktree directory manually with `rm -rf ../wt-hotfix`, and now Git refuses to let you check out `hotfix/1` because it thinks it is still checked out there. How do you fix it?

#### 1. Prune Stale Metadata **One command**

Run `git worktree prune` to clean up stale administrative metadata in `.git/worktrees/`.

```bash
git worktree prune -v
# Removing worktrees/wt-hotfix: gitdir file points to non-existent location
```

2. Add a worktree at `main` without a new branch

How do you open a second worktree at `main` just to run benchmarks without creating a throwaway branch?

#### 1. Detached Worktree **No throwaway branch**

Pass `--detach` (`git worktree add --detach ../wt-bench main`).

```bash
git worktree add --detach ../wt-bench main
```

3. Why use worktrees for parallel agents or test runs?

You want to give three coding agents, or three long test runs, the same repository at the same time. Why worktrees, and which rules avoid trouble?

#### 1. One Worktree Per Task **No second download**

One working tree has one index and one `HEAD`. Two processes that switch branches or stage files there destroy each other's state. A worktree gives each process its own files, index and branch, but costs no second download, and you can see every commit at once in the main folder. Rules:

1. One worktree and one branch per task; Git refuses to check out the same branch twice.
2. Do not run `git stash` in parallel: the stash list is shared by all worktrees.
3. Do not run `git gc --prune=now` or rewrite shared branches while others work.
4. Remove the worktree at the end. `git worktree remove` refuses if there are uncommitted files, which is a useful last check.

```bash
for task in cart search login; do
  git worktree add -q -b "task/$task" "../wt-$task" main
  (cd "../wt-$task" && npm ci --silent)
done

git worktree remove ../wt-cart
# fatal: '../wt-cart' contains modified or untracked files, use --force to delete it
```

> **Interactive animation:** `q-37-parallel-worktrees`

<a id="38-submodules-subtrees-and-monorepos"></a>

## 38. Submodules, Subtrees, Sparse Checkout, Partial Clone, and LFS

### Theory

- **Nested repo** `git submodule (gitlink 160000)` <!-- ok -->
- **Large binaries** `Git LFS (pointer files)` <!-- good -->
- **Giant monorepos** `partial clone + sparse-checkout` <!-- great -->

Standard Git clones every file of every commit in history — which breaks down in two real-world scenarios: **multi-repo composition** (embedding one repo inside another) and **giant repositories** (gigabytes of binaries or 100,000+ monorepo files). Git provides four specialized tools for these regimes: **submodules** (pin another repo at an exact commit via mode `160000` gitlinks), **subtrees** (copy another repo's files directly into a subdirectory), **Git LFS** (replace large binaries with 130-byte pointer files fetched on demand), and **partial clone + sparse checkout** (download blobs only for the directories you actually work in!).

> **Analogy** 📦
>
> **Picture it — hyperlinking a book vs stapling a chapter vs on-demand library shelves**
>
> A **submodule** puts a bookmark ("see Library Repo @ commit `a1b2c3`") in your repo. A **subtree** photocopies that chapter straight into your binder. **Partial clone + sparse checkout** fetches only the one shelf of a massive library that your team owns.

#### Submodules: the essentials

```bash
# Clone a repo AND initialize all its submodules recursively
git clone --recurse-submodules https://github.com/org/app.git

# Update submodules to the exact commit pinned by the parent repo after pulling
git submodule update --init --recursive
```

#### Scaling massive monorepos: Partial Clone + Sparse Checkout

On a 50 GB monorepo, a full clone can take 30 minutes. Combining **`--filter=blob:none`** (partial clone: downloads all commits and trees, zero blobs until needed) with **`--sparse`** (cone-mode sparse checkout: populates only root files + the folders you ask for) cuts clone time to seconds!

```bash
# Blobless partial clone with sparse checkout enabled
git clone --filter=blob:none --sparse https://github.com/org/monorepo.git
cd monorepo

# Materialize ONLY the two directories your team works on
git sparse-checkout set services/payments libs/shared-auth
git sparse-checkout list
# libs/shared-auth
# services/payments
```

#### Git LFS for large binary assets

```bash
git lfs install
git lfs track "*.psd" "*.onnx"
# Tracking "*.psd"
# Tracking "*.onnx"

cat .gitattributes
# *.psd filter=lfs diff=lfs merge=lfs -text
# *.onnx filter=lfs diff=lfs merge=lfs -text

# Commit .gitattributes BEFORE or together with the first binary file.
# From now on Git stores small pointer files; the real files go to LFS storage on push.
```

#### Four ways to clone less

> **Diagram:** `clone-types` — A full clone has all commits, trees and blobs. A blobless clone leaves old file contents on the server, a treeless clone also leaves old folder lists there, and a shallow clone cuts off the history.

1. **Full clone:** everything. Every command works offline.
2. **Blobless** (`--filter=blob:none`): all commits and folder lists, file contents on demand. The best choice for developers in a big repository.
3. **Treeless** (`--filter=tree:0`): only commits, the rest on demand. Good for a CI job that needs the history but not `git log -- path`, which becomes very slow here.
4. **Shallow** (`--depth=1`): one commit. The fastest choice for a CI job that builds once and throws the clone away. Bad for daily work.

> **Interactive animation:** `partial-clone` — rendered by the page script in the HTML version.

In a blobless clone, `git blame` or `git log -p` may download hundreds of old versions **one by one**. Since Git 2.49 you can fetch them in large packages first:

```bash
git backfill                         # all missing file contents
git backfill --sparse                # only for the folders of your sparse checkout
```

`scalar clone <url>`, which comes with Git, combines these settings: partial clone, sparse checkout, file system monitor and background maintenance.

#### Changing a submodule: the order matters

The parent repository stores only one commit id for each submodule. The commit itself must be on the server of the *submodule*, otherwise nobody else can fetch it:

```bash
cd vendor/lib && git switch main && git pull --ff-only     # or make your own commit here
git push                                                   # 1. push the submodule
cd ../..
git add vendor/lib && git commit -m "chore: update lib"    # 2. record the new commit id
git config set push.recurseSubmodules check                # let Git check step 1 from now on
git push                                                   # 3. push the parent
```

#### When to Use It & How to Approach Problems with It

1. **Need another repository inside yours?** A submodule pins an exact commit. A subtree copies the files, so a plain clone is enough.
2. **Changed a submodule?** Push inside the submodule first, then commit and push the new pointer.
3. **Clone too slow?** Combine `--filter=blob:none` with sparse checkout to fetch only what you work on.
4. **Large binary files?** Set up Git LFS before you commit them. Deleting one later does not take it out of history. History rewriting is in [topic 40](#40-security-signing-and-scrubbing).

- **Strength — `--filter=blob:none --sparse` lets standard Git scale to multi-million-file monorepos** You still have full `git log` history offline, while disk and network costs stay proportional to your team's directories.
- **Weakness — submodules leave contributors in detached HEAD inside the submodule** Forgetting to push the submodule commit before pushing the parent repo breaks CI for everyone else.

> **Interview**
>
> Interviewers ask: *"What is the difference between a shallow clone (`--depth=1`) and a blobless partial clone (`--filter=blob:none`)?"* A shallow clone cuts off the *commit history* (so `git log`, `git blame`, and `git bisect` stop at the cut). A blobless partial clone downloads *all* commits and trees (so `git log` and `git log -- path` work locally) and fetches file contents only when you check them out, diff them, or blame them.

### Questions

1. When should you choose `git subtree` over `git submodule`?

#### 1. Match Tool to Workflow **Simple clone or pinning**

Choose `git subtree` when downstream contributors should be able to `git clone` and build with zero extra submodule commands and you rarely push changes back upstream. Choose `git submodule` when strict version pinning and independent repo lifecycles matter.

```bash
git subtree add --prefix=vendor/lib https://github.com/org/lib.git main --squash
```

2. How does a Git LFS pointer file look inside `.git/objects`?

#### 1. Read the Pointer File **3 lines of text**

It is a tiny 3-line text file holding the LFS spec version, the SHA-256 of the real binary, and its byte size — so Git commits stay fast even for 2 GB model weights.

```text
version https://git-lfs.github.com/spec/v1
oid sha256:4d7a214614ab2935c943f9e0ff69d22eadbb8f32b1258daaa5e2ca24d17e2393
size 123450000
```

3. CI cannot fetch a submodule commit. What happened?

CI fails while cloning: `fatal: remote error: upload-pack: not our ref 2ff68b93...` and `Fetched in submodule path 'lib', but it did not contain 2ff68b93...`. It works on Ada's laptop. What happened?

#### 1. Push the Submodule First **Commit never pushed**

Ada committed inside the submodule and then committed the new id in the parent repository. She pushed the parent and forgot to push the submodule. On her laptop the commit exists, on the server it does not. The same error appears later when somebody force-pushes or deletes the branch in the submodule repository. Ada must push the submodule. `push.recurseSubmodules = check` makes Git refuse the wrong order.

```bash
git config set push.recurseSubmodules check
git push origin main
# The following submodule paths contain changes that can
# not be found on any remote:
#   lib
# Please try
# 	git push --recurse-submodules=on-demand
# fatal: Aborting.

git push --recurse-submodules=on-demand      # pushes lib first, then the parent
```

> **Interactive animation:** `q-38-submodule-unpushed`

4. A push still fails after you delete a 300 MB video. Why?

Somebody committed a 300 MB video. GitHub rejects the push because files above 100 MB are blocked. You delete the file and commit, but the push still fails. Why, and what now?

#### 1. Rewrite Unpushed History **Old commit holds it**

The push sends **all** new commits, and the video is still in the older one. You have to remove it from the unpushed history. If the file should stay in the project, move it to Git LFS; `git lfs migrate import` rewrites the commits so that they contain the small pointer file from the beginning.

```bash
# The file is not needed: drop it from the commits that are not on the server
git rebase -i origin/main                 # mark the commit as 'edit'
git rm --cached demo.mp4 && git commit --amend --no-edit
git rebase --continue

# The file is needed: move it to LFS in all commits that are not on the server
git lfs migrate import --include='*.mp4' --include-ref=main --exclude-ref=origin/main
git push
```

<a id="39-packfiles-gc-and-maintenance"></a>

## 39. Packfiles, Delta Compression, `gc`, Commit-Graph, and `git maintenance`

### Theory

- **On-disk storage** `loose → .pack + .idx` <!-- great -->
- **Fast `log`/merge** `commit-graph file` <!-- great -->
- **Auto-upkeep** `git maintenance start` <!-- great -->

In [topic 2](#2-commits-and-hashes) and [topic 17](#17-blobs-and-content-addressing) you learned that Git's *logical* model stores full snapshots, never diffs. So how can a project with tens of thousands of commits fit in a few hundred megabytes? Periodically (during `git gc` or network transfers), Git bundles loose objects into a single **packfile** (`.git/objects/pack/*.pack`) plus a binary lookup index (`.idx`). Inside a packfile, Git groups objects with similar names, sorts them by size, and stores most of them as **compressed binary deltas** against a similar, usually larger object. Because files tend to grow, the full copy is usually the newest version — so you get the speed of snapshots for `HEAD` and the tiny disk footprint of deltas for old history.

> **Analogy** 🗜️
>
> **Picture it — vacuum-sealing winter coats while keeping today's jacket on the hook**
>
> Loose objects are individual garments hanging in the closet. `git gc` vacuum-seals older versions into a compact `.pack` bag, storing one version whole and the others as tiny diffs against it. The whole one is the largest, which is usually the newest, so checking out `HEAD` stays fast.

> **Interactive animation:** `packfile` — rendered by the page script in the HTML version.

#### Watching loose objects pack into a `.pack` file

Five commits, and each one stores a new version of a 14 KB file:

```bash
# Before gc: 15 loose objects (5 commits + 5 trees + 5 blobs), 80 KiB on disk
git count-objects -v
# count: 15
# size: 80
# in-pack: 0
# packs: 0

git gc --quiet

# After gc: no loose objects, everything in one 8 KiB packfile
git count-objects -v
# count: 0
# size: 0
# in-pack: 15
# packs: 1
# size-pack: 8

# Look inside. Columns: hash, type, size, size in pack, offset, delta depth, base object
git verify-pack -v .git/objects/pack/*.idx | grep blob
# 1127304b44c93b81365608aa80e44d54815adb52 blob   13893 6473 703
# ad5dee760f6c475c8900416a3bb7e5c8874c4dda blob   8 19 7176 1 1127304b44c93b81365608aa80e44d54815adb52
# 8f08ddda5e4cc93c3fa4750a3b1aa2e786b0e654 blob   8 19 7286 1 1127304b44c93b81365608aa80e44d54815adb52
# a9fc4b8af85104626e7653f641262a7b153ce918 blob   8 19 7350 1 1127304b44c93b81365608aa80e44d54815adb52
# 54a4fc5b0c0d1346a7cf6f63df3cc47288001e08 blob   8 19 7414 1 1127304b44c93b81365608aa80e44d54815adb52
```

One version is stored in full (6,473 bytes) and the other four are 19-byte deltas against it. In this small test the file got shorter with each commit, so the full copy is the *oldest* version: Git prefers the largest one, not the newest one.

#### Commit-graph and background `git maintenance`

On large repos, `git log --graph` and `git merge-base` used to decompress thousands of commit objects. Modern Git writes a binary **commit-graph** (`.git/objects/info/commit-graph`) with the parents, dates and precomputed generation numbers of every commit, so graph walks no longer have to unpack each commit. Running **`git maintenance start`** schedules small background tasks: every hour it prefetches new objects from the remotes (without moving `origin/*`) and refreshes the commit-graph, and every day it packs loose objects. You then rarely wait for a foreground `Auto packing the repository` pause.

```bash
# Enable background maintenance (macOS launchd / Linux systemd / Windows Task Scheduler)
git maintenance start

# Manually build or verify the commit-graph
git commit-graph write --reachable --changed-paths
```

> **Diagram:** `pack-delta` — Five versions of a 14 KB file take 5 × 6.4 KB as loose objects. In the packfile one version is complete (6,473 bytes), and four versions are deltas of 19 bytes each.

#### Which clean-up runs, and when

1. **After some commands** (commit, merge, fetch, rebase), Git checks quickly whether a clean-up is worth it. Since Git 2.54 it uses the **geometric** strategy: it joins small packs into bigger ones step by step and rarely repacks everything. Before, `git gc --auto` rebuilt one big pack when there were about 6,700 loose objects.
2. **In the background**, after `git maintenance start`: small jobs every hour, day and week. The command adds an entry to the scheduler of your operating system. `git maintenance stop` removes it.
3. **By hand**, `git gc`: rarely needed.

```bash
git maintenance is-needed && echo "there is work to do"    # Git 2.53+
git repo structure                                         # Git 2.52+: what is in here?
# | Repository structure      | Value     |
# | ------------------------- | --------- |
# | * Reachable objects       |           |
# |   * Count                 |    15     |
# |     * Commits             |     5     |
# |     * Trees               |     5     |
# |     * Blobs               |     5     |
# (shortened)
```

#### When to Use It & How to Approach Problems with It

1. **`.git` is large?** Find the biggest objects in history before you run any clean-up.
2. **Deleted big files but the size stays?** Old commits still reach them, so `git gc` keeps them. History must be rewritten: [topic 40](#40-security-signing-and-scrubbing).
3. **Suspect a damaged repository?** Run `git fsck`.
4. **Large repository feels slow?** Turn on `git maintenance start` and let it do the upkeep in the background.

- **Strength — recent versions are usually stored whole, older ones as deltas** Checking out `HEAD` stays fast however long the history is, because Git does not have to replay every change since the first commit. Delta chains are also limited in length (50 steps by default).
- **Weakness — `git gc --aggressive` can take hours and explode RAM on giant repos** Prefer standard `git gc` or `git maintenance` unless you explicitly need to rebuild a corrupted/poorly packed repo.

> **Interview**
>
> Interviewers ask: *"If Git stores snapshots logically, why does a 10,000-commit repo not take 10,000× the size of the codebase on disk?"* Two layers of savings: identical files share one blob via content-addressing, and `git gc` delta-compresses similar versions of a file inside packfiles (`.pack`), keeping one version whole (the largest, which is usually the newest) and the others as small deltas.

### Questions

1. Find the 5 largest blobs ever committed

How do you find the 5 largest blobs ever committed to your repository (for example, to diagnose why `.git/` grew to 2 GB)?

#### 1. Sort Objects by Size **Whole history scanned**

Walk `git rev-list --objects --all` piped into `git cat-file --batch-check` sorted by size.

```bash
git rev-list --objects --all \
  | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' \
  | awk '/^blob/ {print $3, $2, $4}' | sort -n | tail -n 5
```

2. What does `git fsck` check, and when should you run it?

#### 1. Verify Object Integrity **Corrupt and dangling objects**

`git fsck` verifies the cryptographic hash and structural integrity of every object in `.git/objects` and every packfile, and reports corrupted objects or dangling unreachable objects. Run it after a disk crash or when rescuing lost work.

```bash
git fsck --full
# Checking object directories: 100% (256/256), done.
```

3. `git gc` does not shrink `.git` after deleting videos. Why?

Somebody deleted a folder with 2 GB of videos last month and merged it. `git gc --prune=now` runs, but `.git` still has the same size. Why?

#### 1. Check What Is Reachable **History keeps blobs**

`gc` deletes only **unreachable** objects. The videos are part of old commits, these commits are ancestors of `main`, so every blob is reachable. Deleting a file changes only the newest snapshot. To make the repository smaller you must rewrite the history ([topic 40](#40-security-signing-and-scrubbing)), with all the costs: new hashes, new clones for everybody. If you only want faster clones, a partial clone ([topic 38](#38-submodules-subtrees-and-monorepos)) helps immediately and changes nothing for others.

```bash
git log --oneline --all -- '*.mp4' | tail -n 1
# 3c9e1b7 docs: add product videos

git rev-list --objects --all \
  | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize:disk) %(rest)' \
  | awk '$1 == "blob" {sum += $3} END {printf "%.1f MB in reachable blobs\n", sum / 1e6}'
# 2049.3 MB in reachable blobs
```

> **Interactive animation:** `q-39-gc-reachable`

<a id="40-security-signing-and-scrubbing"></a>

## 40. Commit Signing (GPG & SSH), Verification, and Scrubbing Secrets (`git-filter-repo`)

### Theory

- **SSH signing** `gpg.format = ssh` <!-- great -->
- **Verify log** `git log --show-signature` <!-- good -->
- **Scrub secrets** `git filter-repo` <!-- great -->

Because `user.name` and `user.email` in a Git commit are unverified plain text, anyone can commit as `Linus Torvalds <torvalds@linux-foundation.org>`. **Cryptographic signing** proves who actually created a commit or release tag — and Git 2.34+ lets you sign directly with the **SSH key you already use** (`gpg.format = ssh`), without a separate GPG key. On the defensive side, when someone accidentally commits an API key or `.env` file, simply deleting the file in a new commit leaves the secret readable forever in history — you must **rotate the secret immediately** and scrub history with **`git filter-repo`**.

> **Analogy** 🔏
>
> **Picture it — wax seal vs shredding a leaked ledger page**
>
> Commit signing stamps a verifiable cryptographic wax seal onto every commit. Scrubbing a leaked secret with `git filter-repo` rewrites the entire ledger from scratch omitting that secret — and because someone may have already copied the old page, **rotating the credential always comes first**.

#### Signing commits with SSH keys (modern, simplest setup)

```ini
# ~/.gitconfig — sign every commit and tag automatically with your SSH key
[gpg]
    format = ssh
[user]
    signingkey = ~/.ssh/id_ed25519.pub
[commit]
    gpgsign = true
[tag]
    gpgsign = true
[gpg "ssh"]
    allowedSignersFile = ~/.ssh/allowed_signers
```

Signing and **verifying** are two different things. To verify an SSH signature, Git needs a list of "this email may sign with this key". Without that file every check fails, also for your own commits:

```bash
git log --show-signature -n 1
# error: gpg.ssh.allowedSignersFile needs to be configured and exist for ssh signature verification
# commit cf8a3130bf6cf6dfcf87d3f417c15c08876582bf
# No signature

# One line per person: email, allowed use, public key
echo "ada@example.com namespaces=\"git\" $(cat ~/.ssh/id_ed25519.pub)" >> ~/.ssh/allowed_signers

git log --show-signature -n 1
# commit cf8a3130bf6cf6dfcf87d3f417c15c08876582bf
# Good "git" signature for ada@example.com with ED25519 key SHA256:dW0sAtyn...

# One letter per commit: G = good, N = no signature, B = bad, E = cannot be checked
git log --format='%h %G? %GS %s'
# c717fd7 N  chore: unsigned commit
# cf8a313 G ada@example.com feat: signed commit
```

For the "Verified" badge on GitHub, add the same public key in your account a second time with the type **Signing Key**. A key that is only registered for login is not used to check signatures.

#### Scrubbing a leaked secret from history (`git-filter-repo`)

Do you need to rewrite history at all? Once a key is revoked, the text in the history is harmless, and GitHub itself advises to leave a revoked secret where it is. Rewrite for data that you **cannot** revoke: personal data, customer records, licensed files. Never use the slow, error-prone `git filter-branch`. Install **`git-filter-repo`** (2.47 or newer) and run it in a fresh mirror clone:

```bash
# 1. FIRST: revoke/rotate the leaked key immediately!
# 2. Clone a fresh mirror and purge the file from EVERY commit in history
git clone --mirror https://github.com/org/repo.git
cd repo.git
git filter-repo --sensitive-data-removal --path .env --invert-paths
# NOTE: First Changed Commit(s) is/are:
#   ada47a473f5fe88cf9cb5270632c4f7ecc48eb52
# (keep this hash: the support team of your Git host will ask for it)

# Or replace specific secret strings across all files in history:
# git filter-repo --sensitive-data-removal --replace-text expressions.txt

# 3. Check that nothing is left, then force-push every branch and tag
git log --oneline --all -- .env
# (no output)
git push --force --mirror origin
#  + ded6281...bf2a1ec main -> main (forced update)
#  + ded6281...bf2a1ec v1 -> v1 (forced update)
```

1. Without `--sensitive-data-removal`, filter-repo removes the `origin` remote on purpose. You then have to add it again before you can push.
2. On GitHub the refs under `refs/pull/` are read-only, so those lines are rejected. That is expected: GitHub support has to remove them, and the cached commit pages too.
3. All teammates must delete their old clones and clone again. One person who runs `git pull` and `git push` in an old clone brings the secret back.
4. Signatures on rewritten commits and tags are lost, and every link to an old commit hash breaks.

> **Interactive animation:** `secret-scrub` — rendered by the page script in the HTML version.

#### What a signature proves, and what it does not

> **Diagram:** `sign-verify` — Signing uses the private key and puts the signature into the commit. Verifying needs the public key and a list that says which email belongs to which key. Without this list Git cannot say "good".

1. It proves that somebody with this **private key** created exactly this commit: files, parents and message.
2. It does not prove that the code is good, that the author name is true, or that the key was not stolen.
3. A signed tag covers the whole history below it, because every commit contains the hash of its parent. For many projects signed release tags are enough.
4. When the server squashes or rebases a pull request, it creates new commits. Your signature is not on them; the server signs with its own key.

#### When to Use It & How to Approach Problems with It

1. **Leaked a secret?** Rotate it first. Then rewrite history with `git filter-repo`.
2. **Is `git rm` enough?** No. Older commits still hold the file.
3. **Need proof of who made a commit?** Sign with `-S`. `-s` only adds a sign-off line of text.
4. **"Unverified" on GitHub?** Check that the key is added as a Signing Key and that the commit email belongs to your account.

- **Strength — SSH commit signing takes a few config lines and works with the GitHub/GitLab "Verified" badges** No GPG agent or expiring subkeys to manage.
- **Weakness — rewriting history to scrub a secret does NOT delete cached forks, CI logs, or pull-request refs on GitHub** Rotation is mandatory; `git filter-repo` is secondary hygiene.

> **Interview**
>
> Interviewers ask: *"A developer accidentally pushed an AWS secret key to a public repo 2 minutes ago. What is your exact step-by-step response?"* Step 1: **Immediately revoke and rotate the AWS key** (automated bots scrape public GitHub commits within seconds). Step 2: Audit CloudTrail for unauthorized usage. Step 3: Remove the key from the current code and load it from a secret store. Rewriting history is optional once the key is dead, and it is disruptive for the whole team; do it when the leaked data cannot be revoked. Step 4: Add secret scanning (`gitleaks` / GitHub Push Protection) to prevent recurrence.

### Questions

1. Why doesn't `git rm` remove a leaked secret?

Why does `git rm .env && git commit` fail to remove a leaked secret from a repository?

#### 1. Read the Old Snapshot **Still in history**

Because commits are immutable snapshots ([topic 2](#2-commits-and-hashes)). The new commit removes `.env` from `HEAD`, but the earlier commit containing `.env` is still intact in `.git/objects` and readable via `git log -p` or `git show <old-hash>:.env`.

```bash
git log --oneline --all --full-history -- .env
# ded6281 chore: remove env file
# ada47a4 feat: add env file

git show ada47a4:.env
# API_KEY=...            (the old content, readable by everyone with a clone)
```

2. What is the difference between `commit -s` and `commit -S`?

What is the difference between `git commit -s` (`--signoff`) and `git commit -S` (`--gpg-sign`)?

#### 1. Sign-Off Versus Signature **Text versus cryptography**

Lowercase `-s` merely appends a plain-text `Signed-off-by: Name <email>` trailer (Developer Certificate of Origin — no cryptography). Uppercase `-S` attaches a real cryptographic GPG or SSH signature to the commit object.

```bash
git commit -S -m "release: v2.0.0"
```

3. GitHub shows "Unverified" for a good SSH signature. Why?

You sign with SSH, and `git log --show-signature` says "Good". GitHub still shows "Unverified" on your commits. What do you check?

#### 1. Check Key and Email **Two server checks**

Two things are different on the server. First, GitHub needs your public key a second time, added as a **signing** key; the login key does not count. Second, the **committer email** in the commit must be a verified email of your account. A private email that is not in the account, or a typing mistake in `user.email`, gives "Unverified" although the signature itself is correct.

```bash
git log -1 --format='%cn <%ce>  %G?  %GF'
# Ada Lovelace <ada@example.com>  G  SHA256:dW0sAtynWVH0EYt0RoYP4JXcDeFz2OilM5t0DfUryqM

ssh-keygen -lf ~/.ssh/id_ed25519.pub       # must be the same SHA256 value as the key on GitHub
```

> **Interactive animation:** `q-40-unverified-signature`

4. Which protections keep secrets out of Git?

Your company wants to be sure that no secret ever lands in Git. Which protections do you combine, and why is one not enough?

#### 1. Layer the Defenses **No single layer suffices**

1. **Before the commit:** a local hook with a scanner such as `gitleaks`. It is the cheapest place, but everybody can skip it.
2. **At the push:** the server rejects a push that contains a known key format (*push protection*). Nobody can forget it, but it knows only formats that are easy to recognize.
3. **In the repository:** a regular scan of the **whole** history, because new rules find old secrets.
4. **By design:** no secrets in files at all. Use a secret manager, and short-lived tokens (OIDC) in CI. Then there is nothing to leak.
5. **For the day it happens anyway:** a written plan with the owner of each key and the steps to replace it.

```bash
gitleaks git --staged          # in the pre-commit hook
gitleaks git                   # the complete history, for example every night in CI
```

<a id="41-case-study"></a>

## 41. Case Study: The Friday Hotfix

### Theory

- **Goal** `Ship only the fix` <!-- great -->
- **Find the bug** `2 bisect tests` <!-- great -->
- **Feature work** `Never touched` <!-- good -->
- **Release tags** `Never moved` <!-- ok -->

It is Friday afternoon. Version `v1.4.0` of a shop charges the wrong tax: for 999 cents it takes 199 instead of 200. `main` already holds an unreleased commit. You are on `feat/cart` with half-done, uncommitted edits. All commands below ran in a small practice repository, so your commit ids will differ.

#### Requirements

1. Find the commit that broke the tax.
2. Release a fix built from `v1.4.0`, without unreleased work.
3. Leave the half-done edits on `feat/cart` alone.
4. Put the fix on `main` too, so that the next release does not bring the bug back.
5. Never move a published tag.

> **Diagram:** `case-hotfix-graph` — The fix starts at the release tag, then a copy goes to main. v1.3.0 → B → bad commit 4e39ecc → D → v1.4.0 → revert 0c0f7f7 (v1.4.1); main: v1.4.0 → W → copy 8264e8e.

> **Interactive animation:** `case-hotfix-run`

#### Step 1: Open a Second Desk and Find the Commit

A **worktree** is a second folder with its own files that shares the same repository ([topic 37](#37-worktrees)). **Bisect** then halves the commits between a good and a bad release ([topic 36](#36-bisect-and-automated-bug-hunting)). The test script lies outside the repository. It exits with 0 when `tax(999)` is 200, and with 1 when it is not.

```bash
git worktree add --detach ../wt-hotfix main
cd ../wt-hotfix
git bisect start v1.4.0 v1.3.0        # bad first, then good
git bisect run node ../check.mjs
# ...
# 4e39eccbb5764f6adb98a52d3858cfc0cea50952 is the first bad commit
# ...
git bisect reset
```

#### Step 2: Fix on Top of the Release

Branch from the tag, not from `main`. `git revert` adds a new commit that undoes the bad one ([topic 7](#7-undoing-safely)). If the bad commit also holds changes you need, write a small fix commit instead. Then create an annotated tag ([topic 13](#13-tags-and-releases)) and push branch and tag together.

```bash
git switch -c hotfix/1.4.1 v1.4.0
git revert --no-edit 4e39ecc
node ../check.mjs; echo $?
# 0
git tag -a v1.4.1 -m "Release v1.4.1"
git log --oneline v1.4.0..v1.4.1
# 0c0f7f7 Revert "refactor: simplify tax"
git push --atomic origin hotfix/1.4.1 v1.4.1
#  * [new branch]      hotfix/1.4.1 -> hotfix/1.4.1
#  * [new tag]         v1.4.1 -> v1.4.1
```

#### Step 3: Bring the Fix Home and Clean Up

**Cherry-pick** copies one commit to another branch ([topic 11](#11-stash-and-cherry-pick)). The option `-x` writes the original id into the message.

```bash
git switch main
git cherry-pick -x hotfix/1.4.1
git push origin main
#    7f8638d..8264e8e  main -> main
cd ../shop
git worktree remove ../wt-hotfix
git status --short --branch
# ## feat/cart
#  M cart.txt
```

#### When Something Fails Half-Way

1. **Bisect is interrupted:** `git bisect reset` in the hotfix folder returns to where you started.
2. **Cherry-pick conflicts:** `git cherry-pick --abort` restores the state before it.
3. **The tag name is already taken on the server:** with `--atomic`, the branch is refused too. Nothing is half published.
4. **The released fix is wrong:** do not move `v1.4.1`. Publish `v1.4.2`.
5. **A commit seems lost:** look it up in `git reflog`.

The reflog is Git's private diary of where `HEAD` has been ([topic 14](#14-reflog-and-rescue)).

#### When to Use It & How to Approach Problems with It

1. **Which version is broken?** Start from its tag, not from `main`.
2. **Busy with other work?** Open a worktree. Your files stay where they are.
3. **Unknown cause, but a clear test?** Let `git bisect run` find the commit.
4. **Fix done?** Ask which other branches need it, and check each one.

> **Key idea**
>
> Fix where the problem was released, then carry the fix forward. A tag, once published, stays where it is.

### Questions

1. The push of the fix to `main` is rejected

You cherry-picked the fix onto `main`. Meanwhile a colleague pushed a commit. `git push origin main` answers `! [rejected] main -> main (fetch first)`. What do you do?

#### 1. Force the Push **Deletes a colleague's work**

`git push --force` makes the server take your `main` as it is. The colleague's commit is then no longer on the branch. Never force a shared branch.

#### 2. Rebase, Then Push **Safe**

Fetch the new commit and replay your one commit on top of it. Run the test again if the new commit touches the same code. Then push normally.

```bash
git pull --rebase
# ...
# Successfully rebased and updated refs/heads/main.
git push origin main
#    6c49c85..6f0cff9  main -> main
git log --oneline -2
# 6f0cff9 Revert "refactor: simplify tax"
# 6c49c85 docs: add FAQ
```

2. The cherry-pick to `main` stops with a conflict

On `main`, a colleague renamed `cents` to `amount` on the same line that your fix changes. How do you finish the cherry-pick?

#### 1. Combine Both Changes **Keep the rename and the fix**

A conflict means both sides changed the same lines. The `zdiff3` style also shows the old line in the middle. So you see that one side renamed and the other side rounded. Write the line that does both, test it, then continue.

```bash
git -c merge.conflictStyle=zdiff3 cherry-pick -x hotfix/1.4.1
# ...
# CONFLICT (content): Merge conflict in tax.mjs
# ...
cat tax.mjs
# <<<<<<< HEAD
# export const tax = (amount) => Math.floor(amount * 0.2);
# ||||||| parent of 0c0f7f7 (Revert "refactor: simplify tax")
# export const tax = (cents) => Math.floor(cents * 0.2);
# =======
# export const tax = (cents) => Math.round(cents * 0.2);
# >>>>>>> 0c0f7f7 (Revert "refactor: simplify tax")

echo 'export const tax = (amount) => Math.round(amount * 0.2);' > tax.mjs
node ../check.mjs; echo $?
# 0
git add tax.mjs
git cherry-pick --continue
```

3. Prove that the fix reached `main`

Your manager asks: "Is the fix from `v1.4.1` in `main`, too?" You solved a conflict during the cherry-pick. How do you answer?

#### 1. Compare the Patches **Misleading after a conflict**

`git cherry` compares changes. It prints `-` when `main` has the same change and `+` when it does not. After a conflict your change looks different, so you get `+` although the fix is there.

```bash
git cherry -v main v1.4.1
# + 0c0f7f7bb19aa4c568111765051aecadcb425b68 Revert "refactor: simplify tax"
```

#### 2. Search for the Recorded Id **Reliable trace**

`-x` stored the original id in the message. Search `main` for it. Then run the test on `main`, because only the test proves the behaviour.

```bash
git log --oneline main --grep="cherry picked from commit 0c0f7f7"
# da0f23d Revert "refactor: simplify tax"
```

<a id="42-how-to-approach"></a>

## 42. How to Approach Different Kinds of Git Problems

### Theory

- **Mindset** `symptom → exact Git move` <!-- great -->

When you hit a real-world Git situation, match the symptom to the right tool immediately:

1. **You committed to `main` instead of a new feature branch (not pushed yet):**
   `git branch feat/x && git reset --hard HEAD~1 && git switch feat/x`.
2. **You need to undo a commit already pushed to `main`:**
   `git revert <hash>` (never `reset` or force-push `main`).
3. **You staged a file, edited it again, and `git status -s` shows `MM`:**
   Run `git add <file>` again if you want the latest edit in the commit, or `git diff --staged` to verify what is actually staged.
4. **A file is in `.gitignore` yet still shows as modified:**
   It is already tracked. Run `git rm --cached <file>` and commit.
5. **You committed while in detached HEAD and want to save your work:**
   `git switch -c <new-branch>` right where you are.
6. **You ran `git reset --hard` or botched a rebase and "lost" commits:**
   Run `git reflog`, find the pre-disaster hash, and `git reset --hard <hash>` (or `git switch -c rescue <hash>`).
7. **You branched `feat/ui` off `feat/api`, and `feat/api` was squash-merged into `main`:**
   Run `git rebase --onto main feat/api feat/ui` (not plain `git rebase main`).
8. **You rebased your own PR branch and need to push it safely:**
   Run `git push --force-with-lease --force-if-includes`.
9. **You need to switch branches for a hotfix without stashing or breaking your IDE state:**
   Run `git worktree add -b hotfix/x ../wt-hotfix main`.
10. **A bug appeared somewhere in the last 500 commits and you have a failing test:**
    Run `git bisect start HEAD <last-good> && git bisect run <test-cmd>`.
11. **You accidentally pushed a secret/API key:**
    **Rotate/revoke the key first.** Rewrite history with `git filter-repo --sensitive-data-removal` only when the data cannot be revoked.
12. **A 20 GB monorepo takes very long to clone:**
    Use `git clone --filter=blob:none --sparse <url>` and `git sparse-checkout set <dirs>`.

#### Error messages and what they mean

1. **`fatal: Need to specify how to reconcile divergent branches`:**
   Both sides have new commits. Choose `git pull --rebase` or `git pull --no-rebase`, and set a default ([topic 12](#12-remotes-fetch-pull-push)).
2. **`! [rejected] ... (fetch first)` or `(non-fast-forward)`:**
   The server has commits that you do not have. Fetch, integrate, push again. Never answer with `--force` on a shared branch ([topic 12](#12-remotes-fetch-pull-push)).
3. **`! [rejected] ... (stale info)`:**
   The lease protected a commit that you have not seen. Fetch and look ([topic 33](#33-tracking-branches-and-push-policies)).
4. **`fatal: detected dubious ownership in repository`:**
   The folder belongs to another user, which is typical in containers. Add exactly this folder to `safe.directory` ([topic 16](#16-repository-on-disk)).
5. **`Unable to create '.git/index.lock': File exists`:**
   Another Git process is running, or one was killed. Check, then delete the lock file ([topic 16](#16-repository-on-disk)).
6. **`cannot lock ref ... 'refs/heads/fix' exists`:**
   A branch `fix` blocks `fix/login`. Rename the short one ([topic 20](#20-refs-packed-refs-and-detached-head)).
7. **`fatal: 'main' is already used by worktree at ...`:**
   The branch is open in another worktree. Use that folder, or `--detach` ([topic 37](#37-worktrees)).
8. **`fatal: No names found, cannot describe anything`:**
   A shallow clone without tags. Fetch the history and the tags ([topic 13](#13-tags-and-releases)).
9. **`upload-pack: not our ref`:**
   A submodule points to a commit that was never pushed ([topic 38](#38-submodules-subtrees-and-monorepos)).
10. **`error: Your local changes to the following files would be overwritten by checkout`:**
    Commit or stash, then switch. Or use `git switch -m <branch>`, which carries the edits over; since Git 2.55 a stash keeps a copy if they conflict.

#### Common mistakes in teams

1. **Long-lived branches.** Every extra day makes the merge harder. Merge small steps behind a feature flag ([topic 34](#34-branching-strategies-and-pr-workflows)).
2. **`git add .` without looking.** Read `git diff --staged` before each commit ([topic 5](#5-staging-and-committing)).
3. **Force-push without a lease.** Use an alias, so that the safe form is also the shortest ([topic 33](#33-tracking-branches-and-push-policies)).
4. **Solving conflicts with `-X theirs` or "accept all".** You throw away work of others and nobody sees it ([topic 26](#26-merge-strategies-and-ort)).
5. **Trusting local hooks as a security rule.** They can be skipped; the server decides ([topic 35](#35-hooks-and-automation)).
6. **Rewriting history to hide a leaked key.** The key is already copied. Revoke it ([topic 40](#40-security-signing-and-scrubbing)).
7. **Building from a branch name in production.** Deploy a tag or a commit id, so that you can say exactly what is running ([topic 13](#13-tags-and-releases)).

<a id="43-mental-models"></a>

## 43. Mental Models & Visualisation Guide

### Theory

Most Git confusion goes away with a quick drawing. For each kind of problem there is one picture and one thing that stays true in it. Draw it before you type a command that you cannot easily undo.

#### Picture 1: Three Boxes

Draw the working tree, the index and `HEAD` side by side. Use it for `add`, `commit`, `restore` and `reset`. What stays true: every command copies between boxes or moves the branch. Name the source and the target before you run it.

#### Picture 2: A Chain With Sticky Notes

Draw commits as circles, with an arrow from each to its parent. Stick branch names on circles. Use it for `switch`, `branch` and `reset`. What stays true: a commit never changes. Only the notes move.

```text
  A <- B <- C <- D
            ^    ^
           fix  main <- HEAD
```

#### Picture 3: The Path You Walked

Under the graph, write a numbered list of the places where `HEAD` has been. Use it when a commit seems lost. What stays true: the reflog remembers local moves for a while, even when no branch points there.

```text
  HEAD@{0}  reset: moving to HEAD~2
  HEAD@{1}  commit: feat: add coupons   <- still there
```

#### Picture 4: Three Inputs

For a merge, a cherry-pick or a revert, write three boxes: base, ours, theirs. The **base** is the version both changes are measured from. What stays true: Git applies the change from base to theirs on top of ours. A conflict means both sides touched the same place.

> **Diagram:** `mm-three-inputs` — Three operations, one method, three bases. merge: common ancestor; cherry-pick C: parent of C; revert C: C itself, with the parent of C as theirs.

#### Picture 5: The Photocopy

For rebase and cherry-pick, draw new circles next to the old ones and mark them `D'` and `E'`. What stays true: a copy has a new id, because the id covers the parent. Anyone who has the old commits still has them.

```text
  A - B - C          main
       \   \
        \   D' - E'  feature (now)
         D - E       old commits, still in the reflog
```

#### Picture 6: Two Buildings

Draw your laptop and the server apart. On the laptop, draw both `main` and `origin/main`. What stays true: `origin/main` only shows the server as you last saw it.

> **Diagram:** `mm-two-repos` — origin/main is your memory of the server. server main → fetch → origin/main → merge or rebase → your main → push → server main.

#### Picture 7: Two Circles of Commits

For ranges, circle what each branch can reach. What stays true: in `git log`, `A..B` is what `B` reaches and `A` does not. `A...B` is what only one of the two reaches. `git diff` reads three dots differently.

```text
  git log main..feat     only in feat
  git log main...feat    in feat or in main, not in both
  git diff main...feat   change on feat since the common ancestor
```

#### Picture 8: The Halving Line

For a bug of unknown age, draw a line from the good commit to the bad one and cross out half after each test. What stays true: the first bad commit is inside the part that is left, if the test gives the same answer every time.

```text
  good |----------------|----------------| bad
                  test here: bad -> keep the left half
```

#### How a New Condition Changes the Picture

1. **The commit is already pushed:** do not move sticky notes backwards. Add a new circle with `revert`.
2. **Other people use your branch:** no photocopies. Merge instead of rebase.
3. **You have uncommitted edits:** the three boxes come first. Commit or stash before you move a branch.
4. **A second task arrives:** draw a second working tree and index beside the same chain (a worktree).
5. **The secret is already on the server:** the picture now has copies you cannot reach. Revoke the secret first.

<a id="44-tips-and-pitfalls"></a>

## 44. Tips, Heuristics & Common Pitfalls

### Theory

These habits prevent most accidents. Each one is short on purpose. The topics of the course give the reasons.

#### Rules of Thumb with Numbers

1. **Subject line:** about 50 characters, as an order: "fix: reject expired token".
2. **Lost commit:** the reflog keeps entries 90 days by default, and 30 days for commits no longer reachable from the branch tip.
3. **Unreachable loose objects:** `git gc` may remove them after about 2 weeks, once no reflog entry holds them.
4. **1,000 suspect commits:** bisect needs about 10 tests.
5. **Work that waits more than a day:** use a WIP branch, not a stash.

#### Before a Risky Command

1. Run `git status`. Know what is uncommitted.
2. Keep a name on the old position: `git branch backup`.
3. Preview when a command can: `git clean -n`, `git push --dry-run`.
4. Ask whether somebody else already has these commits.

#### Classic Mistakes and Their Repair

1. **Committed to `main` instead of a branch (not pushed):** `git branch feat/x`, then `git reset --keep HEAD~1`.
2. **Typo in the last commit message (not pushed):** `git commit --amend`.
3. **Forgot a file in the last commit (not pushed):** `git add` it, then `git commit --amend --no-edit`.
4. **Staged too much:** `git restore --staged <file>` keeps your edits.
5. **A tracked file ignores `.gitignore`:** `git rm --cached <file>`, then commit.
6. **Pushed a bad commit to a shared branch:** `git revert <commit>`, not `reset`.
7. **Lost commits after `reset --hard`:** find them in `git reflog` and create a branch there.
8. **Committed on a detached `HEAD`:** `git switch -c <name>` before you leave.
9. **A merge went wrong (not finished):** `git merge --abort`.
10. **A merge went wrong (finished, not pushed):** `git reset --keep ORIG_HEAD`, before another command changes `ORIG_HEAD`.
11. **New files left behind by `git stash`:** use `git stash push -u`.
12. **Force-push after a rebase:** `git push --force-with-lease --force-if-includes`.
13. **Tag missing on the server:** `git push origin <tag>`.
14. **Pushed a password:** revoke it first. Rewrite history only afterwards, if you must.
15. **Line endings differ between laptops:** commit a `.gitattributes` with `* text=auto`.

#### Debugging Shortcuts

1. **"Why is this file ignored?"** `git check-ignore -v <path>`.
2. **"Where does this setting come from?"** `git config --show-origin <name>`.
3. **"What is really staged?"** `git diff --staged`.
4. **"Who removed this line?"** `git log -S "text" -- <path>`.
5. **"What moved this branch?"** `git reflog show <branch>`.
6. **"Which release has this fix?"** `git tag --contains <commit>`.
7. **"What does this command run inside?"** Start it with `GIT_TRACE=1`.
8. **"Back to the last branch":** `git switch -`.

#### Edge Cases to Test Every Time

Test these before you trust a script or an alias that runs Git.

1. A detached `HEAD`, as CI systems often leave it.
2. A shallow clone, where old commits and tags are missing.
3. A file name with spaces.
4. Uncommitted and untracked files in the working tree.
5. A merge commit: `revert` and `cherry-pick` need `-m` to name the main parent.
6. A change that is already there: a cherry-pick stops as empty, and `--skip` moves on.
7. A branch that is open in another worktree.
8. Names that differ only in upper and lower case, on macOS and Windows.

> **Tip**
>
> Make a throwaway clone and try the dangerous command there first. It costs a few seconds.

<a id="45-cheat-sheet"></a>

## 45. Cheat Sheet, Templates & Where to Go Next

### Theory

- **Daily loop** `status → add -p → diff --staged → commit` <!-- great -->
- **Sync safely** `fetch --prune`, `pull --ff-only`, `push --force-with-lease` <!-- great -->
- **Emergency** `git reflog`, `git merge --abort`, `git bisect reset` <!-- good -->

#### A copy-ready `~/.gitconfig`

Every line is explained in the topic named beside it. Delete what you do not need:

```ini
[user]
    name = Ada Lovelace
    email = ada@example.com
[init]
    defaultBranch = main              # §4
[pull]
    ff = only                         # §12: stop when the branches diverged
[fetch]
    prune = true                      # §32: forget deleted remote branches
[push]
    autoSetupRemote = true            # §33: the first push sets the upstream
    useForceIfIncludes = true         # §33: a safer --force-with-lease
[diff]
    algorithm = histogram             # §23
    colorMoved = default              # §23
[merge]
    conflictStyle = zdiff3            # §27
[rerere]
    enabled = true                    # §27: remember solved conflicts
[rebase]
    autoStash = true                  # §10
    autoSquash = true                 # §28
    updateRefs = true                 # §29: move stacked branches together
    missingCommitsCheck = error       # §28
[alias]
    st = status -sb
    lg = log --oneline --graph --decorate -n 20
    pushf = push --force-with-lease
[includeIf "gitdir:~/work/"]
    path = ~/.gitconfig-work          # §4: work identity
```

#### Commands by task

1. **Inspect & orient:**
   - `git status -sb` — short branch + file status
   - `git diff` / `git diff --staged` / `git diff main...HEAD` — unstaged / staged / PR diff
   - `git log --oneline --graph --decorate -n 15` — visual history
   - `git show <hash>:<path>` — read file at any historical commit
   - `git log -S "<string>" -p` — pickaxe search for when a string was added/deleted
   - `git blame -w -C -C -C <file>` — trace original author across moves/formatting
   - `git tag --contains <hash>` — which releases contain this commit?
   - `git show --remerge-diff <merge>` — how were the conflicts resolved?
2. **Stage & commit:**
   - `git add -p` — stage hunk by hunk
   - `git commit --amend --no-edit` — add staged edits to last local commit
   - `git commit --fixup=<hash>` — mark fix for later `rebase -i --autosquash`
   - `git rm --cached <file>` — untrack committed file without deleting from disk
   - `git add . ':!<file>'` — stage everything except one file
   - `git restore --staged -p` — take single hunks out of the index
3. **Undo & recover:**
   - `git restore <file>` — discard unstaged edits (destructive)
   - `git restore --staged <file>` — unstage without touching disk
   - `git reset --soft HEAD~1` / `--mixed` / `--hard` — move local branch pointer
   - `git revert <hash>` / `git revert -m 1 <merge>` — safe inverse commit on shared branch
   - `git clean -nd` → `git clean -fd` — preview then delete untracked files
   - `git reflog` → `git switch -c rescue <hash>` — recover lost commits
   - `git fsck --lost-found` — recover dangling staged blobs or expired commits
   - `git reset --keep <commit>` — move the branch, but protect local edits
   - `git push origin 'origin/main@{1}:refs/heads/main'` — repair a wrong force-push
4. **Branch, merge & rewrite:**
   - `git switch -c <branch>` / `git switch -` — create branch / toggle previous branch
   - `git merge --ff-only <branch>` / `git merge --abort` — fast-forward only / cancel conflict
   - `git rebase --autosquash main` — fold `fixup!` commits (add `-i` to see and edit the list)
   - `git rebase main --exec "pytest"` — test every commit in branch
   - `git rebase --onto <new> <old> <tip>` — transplant commit range
   - `git cherry-pick -x <hash>` — copy one commit with provenance trailer
   - `git stash push -u -m "msg"` / `git stash pop` — shelve & restore WIP
   - `git rebase --update-refs --onto main <merged> <top>` — cut the merged part off a stack
   - `git merge-tree --write-tree main <branch>` — test a merge without touching files
5. **Remotes, tags & power tools:**
   - `git fetch --prune` — update `origin/*` and drop deleted remote branches
   - `git push --force-with-lease --force-if-includes` — safe force-push after rebase
   - `git tag -a v1.0.0 -m "Release v1.0.0"` — annotated release tag
   - `git bisect start HEAD <good>` → `git bisect run <cmd>` → `git bisect reset` — auto bug hunt
   - `git worktree add -b <branch> ../<dir> main` — parallel checkout
   - `git range-diff <old-base>..<old-tip> <new-base>..<new-tip>` — diff two rebased PR versions

#### Where to Go Next

- **Next steps** `catalog + official references` <!-- great -->

#### Practice: break it, then repair it

Reading about recovery is not enough. Create a throwaway repository and do each exercise until you no longer need the notes:

```bash
mkdir /tmp/git-lab && cd /tmp/git-lab && git init -q -b main
for i in 1 2 3 4 5; do echo "line $i" >> notes.txt; git add .; git commit -qm "note $i"; done
git log --oneline
```

1. **Lost commits:** run `git reset --hard HEAD~3`. Bring all commits back without scrolling up in the terminal ([topic 14](#14-reflog-and-rescue)).
2. **Lost file:** stage a new file, run `git reset --hard`, and get the content back ([topic 31](#31-reflog-internals-and-dangling-recovery)).
3. **Wrong branch:** make two commits on `main` that belong on `fix/login`. Move them ([topic 3](#3-branches-and-head)).
4. **Conflict:** change the same line on two branches and merge. Solve it once with default markers and once with `zdiff3` ([topic 27](#27-rerere-and-conflict-styles)).
5. **Mixed commit:** put two unrelated changes into one commit, then split it ([topic 28](#28-interactive-rebase-and-autosquash)).
6. **Fix-up:** correct a mistake in the third-newest commit with `--fixup` and `--autosquash` ([topic 28](#28-interactive-rebase-and-autosquash)).
7. **Stack:** build `a` → `b` → `c`, squash-merge `a` into `main`, and move `b` and `c` with one command ([topic 29](#29-rebase-onto-and-update-refs)).
8. **Forced main:** clone the repository twice through a bare repository, force-push an old state from one clone, and repair `main` from the other ([topic 14](#14-reflog-and-rescue)).
9. **Bisect:** write a loop that creates 200 commits, break something in commit 137, and find it with `git bisect run` ([topic 36](#36-bisect-and-automated-bug-hunting)).
10. **Lost stash:** stash, run `git stash clear`, and restore the stash ([topic 31](#31-reflog-internals-and-dangling-recovery)).

You are done when you can explain each command **before** you press Enter: which pointer moves, and which of the three trees changes.

#### Read next

1. [Git Courses Catalog](git-courses.html) — return to the TechToday Git catalog page.
2. [Pro Git Book (2nd Edition)](https://git-scm.com/book/en/v2) — the free, official deep-dive book by Scott Chacon and Ben Straub (especially Chapter 10: *Git Internals*).
3. [Official Git Reference Manual (`git-scm.com/docs`)](https://git-scm.com/docs) — authoritative documentation for every porcelain and plumbing command, config key, and revision syntax.
4. [Learn Git Branching](https://learngitbranching.js.org/) — interactive visual sandbox for drilling branching, merging, rebasing, and `--onto` muscle memory.

