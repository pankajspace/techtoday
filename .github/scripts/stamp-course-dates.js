#!/usr/bin/env node
'use strict';

/*
 * Stamps "Updated on <date>" into course tiles on TechToday catalogue pages
 * (study/) and under the title of each course page those tiles open. Sibling
 * Markdown (.md) files get the same date when present.
 *
 * Usage, from anywhere inside the repository:
 *   node .github/scripts/stamp-course-dates.js          write the dates
 *   node .github/scripts/stamp-course-dates.js --check  change nothing, exit 1 if a date is out of date
 *
 * Each course's date is the date of its latest git commit, or today if the
 * file has uncommitted changes. Non-course tiles (nested catalogues and folder
 * index.html pages) are skipped. In a shallow clone, courses whose history is
 * outside the clone keep the date they already show.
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

REPO = git(['rev-parse', '--show-toplevel']).trim();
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
 * Map<path, isoDate | null> for files under study/.
 * Uncommitted changes count as today; shallow boundary commits yield null so
 * existing dates are preserved.
 */
function loadLastDates() {
    const dates = new Map();

    const shallowFile = path.resolve(REPO, git(['rev-parse', '--git-path', 'shallow']).trim());
    const edge = new Set(fs.existsSync(shallowFile) ? fs.readFileSync(shallowFile, 'utf8').split('\n').filter(Boolean) : []);

    const log = git(['log', '--no-renames', '--name-only', '--format=@%H %cs', '--', STUDY]);
    let commit = null;
    for (const line of log.split('\n')) {
        if (line.startsWith('@')) {
            const [hash, date] = line.slice(1).split(' ');
            commit = { date, edge: edge.has(hash) };
        } else if (line && !dates.has(line)) {
            dates.set(line, commit.edge ? null : commit.date);
        }
    }

    const dirty = git(['status', '--porcelain', '--no-renames', '-uall', '-z', '--', STUDY]);
    for (const entry of dirty.split('\0')) {
        if (entry.length > 3) dates.set(entry.slice(3), today());
    }

    return dates;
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

/* ---------------------------------------------------------------- stamps */

const CARD_STAMPS = /\n[ \t]*<(p|details) class="card-updated">[\s\S]*?<\/\1>/g;
const CARD_STAMP_DATE = /<(?:p|details) class="card-updated">[\s\S]*?datetime="(\d{4}-\d{2}-\d{2})"/;
const PAGE_STAMPS = /\n?[ \t]*<p class="page-updated">[\s\S]*?<\/p>/g;
const MD_CARD_STAMP = / · Updated on \d{1,2} [A-Z][a-z]{2} \d{4}(?:: .*)?$/;
const MD_PAGE_STAMP = /^Updated on \d{1,2} [A-Z][a-z]{2} \d{4}$/;

/** Stamps "Updated on <date>" right after the first <h1> outside <script> blocks. */
function stampPage(html, date) {
    const clean = html.replace(PAGE_STAMPS, '');
    if (/<body\b[^>]*\bdata-updated-stamp="off"/.test(clean)) return clean;
    const scripts = [...clean.matchAll(/<script\b[\s\S]*?<\/script>/g)].map((match) => [match.index, match.index + match[0].length]);
    const title = [...clean.matchAll(/<\/h1>/g)].find((match) => !scripts.some(([from, to]) => match.index > from && match.index < to));
    if (!title) return clean;
    const at = title.index + title[0].length;
    const lineStart = clean.lastIndexOf('\n', clean.lastIndexOf('<h1', title.index)) + 1;
    const indent = /^[ \t]*/.exec(clean.slice(lineStart))[0];
    const stamp = `\n${indent}<p class="page-updated">Updated on <time datetime="${date}">${prettyDate(date)}</time></p>`;
    return clean.slice(0, at) + stamp + clean.slice(at);
}

/** Stamps "Updated on <date>" on its own line under the first # heading. */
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

/* ------------------------------------------------------------------ main */

function main() {
    const lastDates = loadLastDates();
    const pages = listHtml(STUDY);
    const htmlOf = new Map(pages.map((file) => [file, read(file)]));

    // A catalogue page uses the site stylesheet and holds at least one tile.
    const catalogues = new Map();
    for (const [file, html] of htmlOf) {
        if (/<link\b[^>]*href="(?:\.\.\/)+style\.css"/.test(html) && html.includes('<div class="card">')) {
            catalogues.set(file, findCards(file, html));
        }
    }

    const isCourse = (target) => Boolean(target && !catalogues.has(target) && path.posix.basename(target) !== 'index.html');
    const summary = { tiles: 0, pages: 0, kept: 0, files: [], warnings: [] };
    const coursePages = new Set();

    for (const [file, cards] of catalogues) {
        const before = htmlOf.get(file);
        let html = before;
        const mdFile = file.replace(/\.html$/, '.md');
        const hasMd = fs.existsSync(abs(mdFile));
        const mdBefore = hasMd ? read(mdFile) : '';
        const mdLines = mdBefore.split('\n');

        // Work from the last tile to the first so earlier offsets stay valid.
        for (const card of [...cards].reverse()) {
            if (!isCourse(card.target)) continue;
            if (!fs.existsSync(abs(card.target))) {
                summary.warnings.push(`${file}: tile link "${card.link.href}" does not open a page of this site`);
                continue;
            }
            coursePages.add(card.target);

            const cardSlice = html.slice(card.start, card.end);
            const shownMatch = CARD_STAMP_DATE.exec(cardSlice);
            const committed = lastDates.get(card.target) || null;
            const date = committed || (shownMatch && shownMatch[1]);
            if (!date) {
                summary.warnings.push(`${file}: no date known for "${card.link.href}" (shallow clone?)`);
                continue;
            }
            if (!committed) summary.kept += 1;
            summary.tiles += 1;

            // Replace any existing stamp inside this card only.
            const linkRelEnd = card.link.end - card.start;
            const linkRelStart = card.link.start - card.start;
            const indent = /[ \t]*$/.exec(cardSlice.slice(0, linkRelStart))[0];
            const stamp = `\n${indent}<p class="card-updated">Updated on <time datetime="${date}">${prettyDate(date)}</time></p>`;
            const updatedCard = cardSlice.slice(0, linkRelEnd) + stamp + cardSlice.slice(linkRelEnd).replace(CARD_STAMPS, '');
            html = html.slice(0, card.start) + updatedCard + html.slice(card.end);

            if (hasMd) {
                const links = [card.link.href, card.link.href.replace(/\.html(?=$|[?#])/, '.md')].map((href) => `](${href})`);
                let last = -1;
                mdLines.forEach((mdLine, at) => {
                    if (mdLine.startsWith('Navigation:') || !links.some((link) => mdLine.includes(link))) return;
                    mdLines[at] = mdLine.replace(/\r$/, '').replace(MD_CARD_STAMP, '') + (mdLine.endsWith('\r') ? '\r' : '');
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

    // Stamp each course page and its Markdown twin.
    for (const page of [...coursePages].sort()) {
        const date = lastDates.get(page);
        if (!date) continue; // unknown in a shallow clone: keep what it shows
        summary.pages += 1;
        const mdFile = page.replace(/\.html$/, '.md');
        const html = htmlOf.get(page) || read(page);
        const md = fs.existsSync(abs(mdFile)) ? read(mdFile) : null;
        for (const [name, old, fresh] of [[page, html, stampPage(html, date)], [mdFile, md, md === null ? null : stampMarkdown(md, date)]]) {
            if (old === fresh) continue;
            summary.files.push(name);
            if (!CHECK_ONLY) fs.writeFileSync(abs(name), fresh);
        }
    }

    for (const warning of summary.warnings) console.warn(`warning: ${warning}`);
    console.log(`${catalogues.size} catalogue pages, ${summary.tiles} course tiles and ${summary.pages} course pages dated.`);
    if (summary.kept) console.log(`${summary.kept} tiles kept the date they had: their history is outside this shallow clone.`);
    console.log(`${summary.files.length} files ${CHECK_ONLY ? 'need an update' : 'updated'}${summary.files.length ? ':' : '.'}`);
    for (const name of summary.files) console.log(`  ${name}`);
    if (CHECK_ONLY && summary.files.length) process.exitCode = 1;
}

main();
