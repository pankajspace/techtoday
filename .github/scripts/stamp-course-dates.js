#!/usr/bin/env node
'use strict';

/*
 * Stamps "Updated on <date>" into every tile of the TechToday catalogue pages
 * (study/) and, in small print under the title, into every
 * page such a tile opens. The Markdown twins of those pages get the same date.
 *
 * Usage, from anywhere inside the repository:
 *   node .github/scripts/stamp-course-dates.js          write the dates
 *   node .github/scripts/stamp-course-dates.js --check  change nothing, exit 1 if a date is out of date
 *
 * The date is the day of the last update that changed what the course teaches.
 * Updates that only fixed layout, styles or page scripts are skipped: the
 * script walks back, one day of changes at a time, until it finds a day that
 * changed the content. To tell the two apart it compares each file as it was
 * before that day with what it was at the end of it:
 *   - on the page: the visible text from the first topic heading on, and the
 *     animations, diagrams, questions and code examples placed in it;
 *   - in the page's own scripts: the animations and diagrams the page shows.
 * A change to anything else (styles, markup, menus, the page header, the
 * "Updated on" line itself) is not a change to the content.
 *
 * Which files count for a tile:
 *   1. A tile that opens a page: the page and the scripts and stylesheets that
 *      only that page loads. Files shared by several pages are left out.
 *   2. A tile that opens a folder's index.html: the pages and the walkthrough
 *      data in that folder.
 *   3. A tile that opens another catalogue page: the newest date of its tiles.
 *   4. A file with changes that are not committed yet counts as changed today.
 *
 * The deploy workflow runs this on a full clone before every deploy, so the
 * live site is always right. In a shallow clone, history older than the clone
 * is not known, and tiles that depend on it keep the date they already show.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const CHECK_ONLY = process.argv.includes('--check');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

let REPO = __dirname;
const git = (args) =>
    execFileSync('git', ['-c', 'core.quotepath=off', ...args], {
        cwd: REPO,
        encoding: 'utf8',
        maxBuffer: 1024 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
    });

// Every later git call runs from the top of the repository, where paths start.
REPO = git(['rev-parse', '--show-toplevel']).trim();
const SITE = '.';
const STUDY = 'study';

const abs = (rel) => path.join(REPO, rel);
const read = (rel) => fs.readFileSync(abs(rel), 'utf8');

/** "2026-12-29" → "29 Dec 2026" */
function prettyDate(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return `${day} ${MONTHS[month - 1]} ${year}`;
}

function today() {
    const now = new Date();
    const two = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/* --------------------------------------------------------------- history */

/**
 * Map<path, [{ ts, date, hash, edge }]>, newest first. `hash` is null for
 * changes that are not committed yet; `edge` marks the oldest commits of a
 * shallow clone, which list every older file as new and so prove no date.
 */
function loadHistory() {
    const history = new Map();
    const add = (file, change) => {
        if (!history.has(file)) history.set(file, []);
        history.get(file).push(change);
    };

    const shallowFile = path.resolve(REPO, git(['rev-parse', '--git-path', 'shallow']).trim());
    const edge = new Set(fs.existsSync(shallowFile) ? fs.readFileSync(shallowFile, 'utf8').split('\n').filter(Boolean) : []);

    const log = git(['log', '--no-renames', '--name-only', '--format=@%H %ct %cs', '--', SITE]);
    let commit = null;
    for (const line of log.split('\n')) {
        if (line.startsWith('@')) {
            const [hash, ts, date] = line.slice(1).split(' ');
            commit = { hash, ts: Number(ts), date, edge: edge.has(hash) };
        } else if (line) {
            add(line, commit);
        }
    }

    const dirty = git(['status', '--porcelain', '--no-renames', '-uall', '-z', '--', SITE]);
    for (const entry of dirty.split('\0')) {
        if (entry.length > 3) add(entry.slice(3), { hash: null, ts: Date.now() / 1000, date: today(), edge: false });
    }
    for (const list of history.values()) list.sort((a, b) => b.ts - a.ts);
    return history;
}

const blobs = new Map();
/** A file as it was in a commit, or null when it was not there. */
function fileAt(hash, file) {
    const key = `${hash}:${file}`;
    if (!blobs.has(key)) {
        try {
            blobs.set(key, git(['show', key]));
        } catch {
            blobs.set(key, null);
        }
    }
    return blobs.get(key);
}

const renames = new Map();
/** The path a file had before the commit that renamed it to `file`, or null. */
function renamedFrom(hash, file) {
    if (!renames.has(hash)) {
        const moved = new Map();
        try {
            const out = git(['diff-tree', '-M', '-r', '--no-commit-id', '--name-status', '--diff-filter=R', hash]);
            for (const line of out.split('\n')) {
                const [, from, to] = line.split('\t');
                if (to) moved.set(to, from);
            }
        } catch {
            // A commit that cannot be read has no renames to offer.
        }
        renames.set(hash, moved);
    }
    return renames.get(hash).get(file) || null;
}

/* ------------------------------------------------------------ page shape */

function listHtml(dir) {
    const found = [];
    for (const entry of fs.readdirSync(abs(dir), { withFileTypes: true })) {
        const rel = `${dir}/${entry.name}`;
        if (entry.isDirectory()) found.push(...listHtml(rel));
        else if (entry.name.endsWith('.html')) found.push(rel);
    }
    return found.sort();
}

/** Resolves a link found in `fromFile` to a repo path, or null for outside links. */
function resolveLink(fromFile, href) {
    if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(href)) return null;
    const clean = href.split(/[?#]/)[0];
    if (!clean) return null;
    return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), clean));
}

/** Local scripts and stylesheets a page loads. */
function assetsOf(file, html) {
    const assets = new Set();
    const tag = /<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g;
    for (let match; (match = tag.exec(html)); ) {
        const target = resolveLink(file, match[1]);
        if (target && /\.(?:js|css)$/.test(target)) assets.add(target);
    }
    return assets;
}

/** The tiles of a catalogue page: where each one sits and what it opens. */
function findCards(file, html) {
    const cards = [];
    const opener = /<div class="card">/g;
    for (let open; (open = opener.exec(html)); ) {
        const div = /<div\b|<\/div>/g;
        div.lastIndex = open.index;
        let depth = 0;
        let end = -1;
        for (let step; (step = div.exec(html)); ) {
            depth += step[0] === '</div>' ? -1 : 1;
            if (depth === 0) {
                end = step.index;
                break;
            }
        }
        if (end < 0) continue;

        // The tile's own link is the last one; the small corner "info" link is not it.
        const anchor = /<a\b([^>]*)>/g;
        anchor.lastIndex = open.index;
        let link = null;
        for (let found; (found = anchor.exec(html)) && found.index < end; ) {
            const href = /\bhref="([^"]*)"/.exec(found[1]);
            if (!href || /\b(?:corner-link|info-link)\b/.test(found[1])) continue;
            const close = html.indexOf('</a>', found.index);
            if (close < 0 || close > end) continue;
            link = { href: href[1], start: found.index, end: close + '</a>'.length };
        }
        if (!link) continue;
        cards.push({ start: open.index, end, link, target: resolveLink(file, link.href) });
    }
    return cards;
}

/* ----------------------------------------------------------- page stamps */

const PAGE_STAMPS = /\n?[ \t]*<p class="page-updated">[\s\S]*?<\/p>/g;
const MD_PAGE_STAMP = /^Updated on \d{1,2} [A-Z][a-z]{2} \d{4}$/;

/** A page with "Updated on <date>" under its title, or with that date on its walkthrough app. */
function stampPage(html, date) {
    const clean = html.replace(PAGE_STAMPS, '');
    // A demo walkthrough has no title in its markup: its script draws the page and reads the date from here.
    if (/<div id="dw-app"/.test(clean)) return clean.replace(/<div id="dw-app"(?: data-updated="[^"]*")?>/, `<div id="dw-app" data-updated="${date}">`);
    // A page that redraws its own title in script would wipe the line out: it opts out on its <body>.
    if (/<body\b[^>]*\bdata-updated-stamp="off"/.test(clean)) return clean;
    // The title is the first <h1> in the page's own markup; one inside a script is only text to the browser.
    const scripts = [...clean.matchAll(/<script\b[\s\S]*?<\/script>/g)].map((match) => [match.index, match.index + match[0].length]);
    const title = [...clean.matchAll(/<\/h1>/g)].find((match) => !scripts.some(([from, to]) => match.index > from && match.index < to));
    if (!title) return clean;
    const at = title.index + title[0].length;
    const lineStart = clean.lastIndexOf('\n', clean.lastIndexOf('<h1', title.index)) + 1;
    const indent = /^[ \t]*/.exec(clean.slice(lineStart))[0];
    const stamp = `\n${indent}<p class="page-updated">Updated on <time datetime="${date}">${prettyDate(date)}</time></p>`;
    return clean.slice(0, at) + stamp + clean.slice(at);
}

/** The Markdown twin of a page with the same date on its own line under the first heading. */
function stampMarkdown(md, date) {
    const lines = md.split('\n');
    const title = lines.findIndex((line) => line.startsWith('# '));
    if (title < 0) return md;
    const line = `Updated on ${prettyDate(date)}`;
    let next = title + 1;
    while (next < lines.length && !lines[next].trim()) next += 1;
    if (next < lines.length && MD_PAGE_STAMP.test(lines[next].trim())) lines[next] = line;
    else lines.splice(title + 1, 0, '', line);
    return lines.join('\n');
}

/* --------------------------------------------------------------- content */

/**
 * What a page teaches, in a form two versions can be compared by: its visible
 * text from the first topic heading on (one entry for each paragraph, list
 * item or line of code, sorted), and what is placed in it. The page header,
 * the menus and everything in <head> are left out.
 */
function contentOf(html) {
    const body = html.replace(/<head\b[\s\S]*?<\/head>/, '').replace(PAGE_STAMPS, '');
    // Topics start at the first <h2>, or <h3> on pages without them; dividers between units are not topics.
    let start = 0;
    for (const level of [2, 3]) {
        const heads = [...body.matchAll(new RegExp(`<h${level}\\b([^>]*)>`, 'g'))].filter((match) => !/divider/.test(match[1]));
        if (heads.length >= 2) {
            start = heads[0].index;
            break;
        }
    }
    const main = body.slice(start);
    const text = main
        .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
        .replace(/<a\b[^>]*>\s*[#¶]\s*<\/a>/g, '') // heading anchors
        .replace(/<\/?(?:p|li|h[1-6]|pre|div|tr|td|th|section|article|br|ul|ol|table|summary|details|blockquote|figcaption)\b[^>]*>/g, '\n')
        .replace(/<[^>]+>/g, '');
    const blocks = text
        .split('\n')
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .sort();
    const named = (attribute) => [...main.matchAll(new RegExp(`${attribute}="([^"]+)"`, 'g'))].map((match) => match[1]);
    const count = (pattern) => (main.match(pattern) || []).length;
    const animations = named('data-viz');
    const diagrams = named('data-cs-diagram');
    // Drawings set straight into the page count too; small icons do not.
    const drawings = [...main.matchAll(/<svg\b[^>]*viewBox="[\d.\s-]*?([\d.]+) [\d.]+"/g)].filter((match) => Number(match[1]) >= 100).length;
    return {
        names: new Set([...animations, ...diagrams]),
        print: JSON.stringify([blocks, animations, diagrams, drawings, count(/class="worked[ "]|<details class="q"/g), count(/<pre\b/g)]),
    };
}

/** The animation or diagram entries of a script, by name: Map<name, source text>. */
function entriesOf(script, names) {
    const starts = [];
    const found = new Set();
    for (const match of script.matchAll(/["']([A-Za-z0-9][\w-]*)["']/g)) {
        if (names.has(match[1]) && !found.has(match[1])) {
            found.add(match[1]);
            starts.push({ name: match[1], at: match.index });
        }
    }
    const entries = new Map();
    starts.forEach((start, at) => entries.set(start.name, script.slice(start.at, at + 1 < starts.length ? starts[at + 1].at : script.length)));
    return entries;
}

/**
 * True when an update changed what a page teaches.
 * files: [{ file, before, after }] for the page and the scripts and stylesheets only it loads.
 */
function pageContentChanged(page, files) {
    const self = files.find((one) => one.file === page);
    if (self.after === null) return false;
    if (self.before === null) return true; // a new page
    const now = contentOf(self.after);
    if (contentOf(self.before).print !== now.print) return true;

    // The page reads the same: were its animations or diagrams redone in their script?
    for (const one of files) {
        if (one.file === page || one.before === one.after || one.after === null || !one.file.endsWith('.js')) continue;
        const old = entriesOf(one.before || '', now.names);
        for (const [name, source] of entriesOf(one.after, now.names)) {
            if (old.has(name) && old.get(name) !== source) return true;
        }
    }
    return false;
}

/** True when an update changed the pages or the walkthrough of a project folder. */
function folderContentChanged(files) {
    return files.some((one) => {
        if (one.after === null) return false;
        if (one.file.endsWith('.html')) return pageContentChanged(one.file, [one]);
        return /walkthrough-data\.js$/.test(one.file) && one.before !== one.after;
    });
}

/* ------------------------------------------------------------------ main */

const STAMPS = /\n[ \t]*<(p|details) class="card-updated">[\s\S]*?<\/\1>/g;
const STAMP_SHOWN = /<(p|details) class="card-updated">[\s\S]*?<\/\1>/;
const MD_STAMP = / · Updated on \d{1,2} [A-Z][a-z]{2} \d{4}(?:: .*)?$/;

function main() {
    const history = loadHistory();
    const pages = listHtml(STUDY);
    const htmlOf = new Map(pages.map((file) => [file, read(file)]));

    // A catalogue page uses the site stylesheet and holds at least one tile.
    const catalogues = new Map();
    const loadedBy = new Map();
    for (const [file, html] of htmlOf) {
        for (const asset of assetsOf(file, html)) {
            if (!loadedBy.has(asset)) loadedBy.set(asset, new Set());
            loadedBy.get(asset).add(file);
        }
        if (/<link\b[^>]*href="(?:\.\.\/)+style\.css"/.test(html) && html.includes('<div class="card">')) {
            catalogues.set(file, findCards(file, html));
        }
    }

    /** A file as one of its changes left it. */
    const contentAt = (change) => (change.hash ? fileAt(change.hash, change.file) : fs.existsSync(abs(change.file)) ? read(change.file) : null);

    /** Adds the history a file had under an older name, if it was renamed. True when it found some. */
    function extend(list) {
        const oldest = list[list.length - 1];
        if (!oldest || !oldest.hash || oldest.edge || oldest.followed) return false;
        oldest.followed = true;
        const oldName = renamedFrom(oldest.hash, oldest.file);
        const older = oldName ? (history.get(oldName) || []).filter((change) => change.ts < oldest.ts) : [];
        list.push(...older.map((change) => ({ ...change, file: oldName })));
        return older.length > 0;
    }

    /**
     * The last update of a set of files that changed their content: { ts, date }.
     * Goes back one day of changes at a time. `changedContent` gets each file
     * changed that day, as it was before the day and at the end of it; the
     * first day it says yes to is the answer. Null when the history needed
     * lies outside a shallow clone.
     */
    function lastContentUpdate(files, changedContent) {
        const lists = new Map(files.map((file) => [file, (history.get(file) || []).map((change) => ({ ...change, file }))]));
        const seen = new Set();
        for (;;) {
            let head = null;
            for (const list of lists.values()) for (const change of list) if (!seen.has(change.date) && (!head || change.ts > head.ts)) head = change;
            if (!head || head.edge) return null;
            seen.add(head.date);

            const changed = [];
            for (const [file, list] of lists) {
                const thatDay = list.filter((change) => change.date === head.date);
                if (!thatDay.length) continue;
                if (thatDay.some((change) => change.edge)) return null;
                const first = thatDay[thatDay.length - 1];
                const before = () => list.find((change) => change.ts < first.ts && change.date !== head.date);
                const earlier = before() || (extend(list) ? before() : null);
                changed.push({ file, before: earlier ? contentAt(earlier) : null, after: contentAt(thatDay[0]) });
            }
            const asOf = (file) => {
                const then = lists.get(file).find((change) => change.ts <= head.ts);
                return then ? contentAt(then) : null;
            };
            if (changedContent(changed, asOf)) return { ts: head.ts, date: head.date };
        }
    }

    const memo = new Map();
    /** The last content update of a tile's target: { ts, date } or null. */
    function lastUpdate(target, trail = new Set()) {
        if (memo.has(target)) return memo.get(target);
        if (trail.has(target)) return null;
        trail.add(target);

        let result = null;
        if (catalogues.has(target)) {
            // Another catalogue page: the newest of its own tiles.
            for (const card of catalogues.get(target)) {
                const update = card.target && lastUpdate(card.target, trail);
                if (update && (!result || update.ts > result.ts)) result = update;
            }
        } else if (path.posix.basename(target) === 'index.html') {
            const folder = `${path.posix.dirname(target)}/`;
            const files = [...history.keys()].filter((file) => file.startsWith(folder) && /\.html$|walkthrough-data\.js$/.test(file));
            result = lastContentUpdate(files, folderContentChanged);
        } else {
            const assets = htmlOf.has(target) ? [...assetsOf(target, htmlOf.get(target))].filter((asset) => loadedBy.get(asset).size === 1) : [];
            result = lastContentUpdate([target, ...assets], (changed, asOf) => {
                // The page itself may be untouched that day while its script changed: then it is compared with itself.
                if (!changed.some((one) => one.file === target)) changed.unshift({ file: target, before: asOf(target), after: asOf(target) });
                return pageContentChanged(target, changed);
            });
        }
        trail.delete(target);
        memo.set(target, result);
        return result;
    }

    const summary = { tiles: 0, pages: 0, kept: 0, files: [], warnings: [] };

    for (const file of catalogues.keys()) {
        // Take the old lines out first, remembering what each tile showed.
        const before = htmlOf.get(file);
        const shownLines = findCards(file, before).map((card) => {
            const shown = STAMP_SHOWN.exec(before.slice(card.start, card.end));
            const date = shown && /datetime="(\d{4}-\d{2}-\d{2})"/.exec(shown[0]);
            return date && date[1];
        });
        let html = before.replace(STAMPS, '');
        const cards = findCards(file, html).map((card, at) => ({ ...card, shown: shownLines[at] }));
        const mdFile = file.replace(/\.html$/, '.md');
        const hasMd = fs.existsSync(abs(mdFile));
        const mdBefore = hasMd ? read(mdFile) : '';
        const mdLines = mdBefore.split('\n');

        // Work from the last tile to the first so earlier positions stay valid.
        for (const card of [...cards].reverse()) {
            if (!card.target || !fs.existsSync(abs(card.target))) {
                summary.warnings.push(`${file}: tile link "${card.link.href}" does not open a page of this site`);
                continue;
            }
            // Not enough history in a shallow clone: the tile keeps the date it had.
            const update = lastUpdate(card.target);
            const date = update ? update.date : card.shown;
            if (!date) {
                summary.warnings.push(`${file}: no date known for "${card.link.href}" (shallow clone?)`);
                continue;
            }
            if (!update) summary.kept += 1;
            summary.tiles += 1;

            const indent = /[ \t]*$/.exec(html.slice(0, card.link.start))[0];
            const stamp = `\n${indent}<p class="card-updated">Updated on <time datetime="${date}">${prettyDate(date)}</time></p>`;
            html = html.slice(0, card.link.end) + stamp + html.slice(card.link.end);

            if (hasMd) {
                // The date goes on the last line that links to the tile's page.
                const links = [card.link.href, card.link.href.replace(/\.html(?=$|[?#])/, '.md')].map((href) => `](${href})`);
                let last = -1;
                mdLines.forEach((mdLine, at) => {
                    if (mdLine.startsWith('Navigation:') || !links.some((link) => mdLine.includes(link))) return;
                    mdLines[at] = mdLine.replace(/\r$/, '').replace(MD_STAMP, '') + (mdLine.endsWith('\r') ? '\r' : '');
                    last = at;
                });
                if (last < 0) summary.warnings.push(`${mdFile}: no line links to "${card.link.href}"`);
                else mdLines[last] = mdLines[last].replace(/(\r?)$/, (end) => ` · Updated on ${prettyDate(date)}${end}`);
            }
        }

        const md = mdLines.join('\n');
        for (const [name, old, fresh] of [[file, before, html], [mdFile, mdBefore, md]]) {
            if (old === fresh) continue;
            summary.files.push(name);
            if (!CHECK_ONLY) fs.writeFileSync(abs(name), fresh);
        }
    }

    // The pages the tiles open carry the same date under their title.
    const opened = new Set([...catalogues.values()].flatMap((cards) => cards.map((card) => card.target)));
    for (const page of [...opened].sort()) {
        if (!page || catalogues.has(page) || !fs.existsSync(abs(page))) continue;
        const update = lastUpdate(page);
        if (!update) continue; // unknown in a shallow clone: the page keeps what it shows
        summary.pages += 1;
        const mdFile = page.replace(/\.html$/, '.md');
        const html = htmlOf.get(page) || read(page);
        const md = fs.existsSync(abs(mdFile)) ? read(mdFile) : null;
        for (const [name, old, fresh] of [[page, html, stampPage(html, update.date)], [mdFile, md, md === null ? null : stampMarkdown(md, update.date)]]) {
            if (old === fresh) continue;
            summary.files.push(name);
            if (!CHECK_ONLY) fs.writeFileSync(abs(name), fresh);
        }
    }

    for (const warning of summary.warnings) console.warn(`warning: ${warning}`);
    console.log(`${catalogues.size} catalogue pages, ${summary.tiles} tiles and ${summary.pages} pages dated.`);
    if (summary.kept) console.log(`${summary.kept} tiles kept the date they had: their history is outside this shallow clone.`);
    console.log(`${summary.files.length} files ${CHECK_ONLY ? 'need an update' : 'updated'}${summary.files.length ? ':' : '.'}`);
    for (const name of summary.files) console.log(`  ${name}`);
    if (CHECK_ONLY && summary.files.length) process.exitCode = 1;
}

main();
