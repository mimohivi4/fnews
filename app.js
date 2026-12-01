// FNews – Site Resource Generator
// Client-side app for GitHub Pages (static hosting)

// Base path for GitHub Pages (update if your repo/subpath changes)
const BASE_PATH = '/fnews/';

// ---- State ----
let links = JSON.parse(localStorage.getItem('fnews_links') || '[]');

// Generate a short alphanumeric code (like the example: vvSgrW, 3q8n7W)
function genCode(len = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < len; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Normalize & deduplicate pasted links
function parseLinks(raw) {
    return raw
        .split(/[\n\r]+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0)
        .filter((l, i, arr) => arr.indexOf(l) === i); // dedupe, keep first
}

function ensureLinksHaveCodes() {
    links = links.map((l) => (l.code ? l : { url: l, code: genCode() }));
    saveLinks();
}

function saveLinks() {
    localStorage.setItem('fnews_links', JSON.stringify(links));
}

function addLinks(urls) {
    const parsed = parseLinks(urls);
    const existingUrls = new Set(links.map((l) => l.url));
    const newLinks = parsed
        .filter((u) => !existingUrls.has(u))
        .map((u) => ({ url: u, code: genCode() }));
    links = [...links, ...newLinks];
    saveLinks();
    return newLinks;
}

function clearLinks() {
    links = [];
    saveLinks();
}

function removeLink(index) {
    links.splice(index, 1);
    saveLinks();
    router();
}

// ---- Router ----
const appEl = document.getElementById('app');
const navLinks = document.querySelectorAll('[data-nav]');

function setActiveNav(hash) {
    navLinks.forEach((a) => {
        const href = a.getAttribute('href');
        const active = hash === href || (hash.startsWith('#/page/') && href === '#/sitemap');
        a.classList.toggle('active', active);
    });
}

function render() {
    const hash = window.location.hash || '#/';
    setActiveNav(hash);

    if (hash === '#/generate' || hash === '#/') {
        window.location.hash = '#/';
        renderGenerator();
        return;
    }

    if (hash === '#/sitemap') {
        renderSitemap();
        return;
    }

    const pageMatch = hash.match(/^#\/page\/(\d+)$/);
    if (pageMatch) {
        const idx = parseInt(pageMatch[1], 10);
        if (idx >= 0 && idx < links.length) {
            renderPage(idx);
            return;
        }
    }

    // Unknown route -> generator
    window.location.hash = '#/';
    renderGenerator();
}

window.addEventListener('hashchange', render);
window.addEventListener('load', render);

// ---- Views ----

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function domainOf(url) {
    try {
        return new URL(url).hostname;
    } catch (e) {
        return url;
    }
}

function renderGenerator() {
    ensureLinksHaveCodes();
    const count = links.length;

    appEl.innerHTML = `
        <div class="view">
            <h1>Link Generator</h1>
            <p>Paste your list of links (one per line) to generate pages and build the Site Resource Map.</p>

            <div class="card">
                <h3>📋 Paste Links</h3>
                <textarea id="linkInput" placeholder="https://example.com/page1
https://example.com/page2
vvSgrW
3q8n7W"></textarea>
                <div class="hint">One link per line. You can paste full URLs or short codes. Duplicate links are removed automatically.</div>
                <div class="btn-group">
                    <button class="btn" id="btnAdd">Add Links</button>
                    <button class="btn secondary" id="btnClear">Clear All</button>
                </div>
            </div>

            <div class="card">
                <h3>📦 Current Links (${count})</h3>
                <div id="linkList" class="link-preview">
                    ${count === 0 ? '<div class="empty-state"><p>No links added yet.</p></div>' : renderLinkList()}
                </div>
                <div class="btn-group" style="${count === 0 ? 'display:none' : ''}" id="btnGroupGen">
                    <button class="btn success" id="btnGenSitemap">Generate Site Resource Map</button>
                    <button class="btn btn-outline" id="btnDownload">Download Map HTML</button>
                </div>
            </div>

            ${count > 0 ? `
            <div class="card">
                <h3>🔗 Individual Pages</h3>
                <p>Each link gets its own page. Navigate to them from the Site Resource Map, or use URLs like:</p>
                <code style="font-size:0.9rem; background:#f3f3f3; padding:0.2rem 0.4rem; border-radius:4px; display:block; margin-bottom:0.5rem; word-break:break-all;">${location.origin}${BASE_PATH}#/page/0</code>
                <p>Replace <code>0</code> with the link index (0, 1, 2, …).</p>
            </div>
            ` : ''}
        </div>
    `;

    document.getElementById('btnAdd').addEventListener('click', () => {
        const ta = document.getElementById('linkInput');
        const added = addLinks(ta.value);
        ta.value = '';
        renderGenerator();
    });

    document.getElementById('btnClear').addEventListener('click', () => {
        if (confirm('Clear all links? This cannot be undone.')) {
            clearLinks();
            renderGenerator();
        }
    });

    document.getElementById('btnGenSitemap').addEventListener('click', () => {
        window.location.hash = '#/sitemap';
    });

    document.getElementById('btnDownload').addEventListener('click', downloadSitemapHtml);

    // Remove buttons
    links.forEach((_, i) => {
        const btn = document.getElementById(`remove-${i}`);
        if (btn) btn.addEventListener('click', () => removeLink(i));
    });
}

function renderLinkList() {
    return links.map((l, i) => `
        <div class="link-item">
            <span>
                <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener" class="link-url">${escapeHtml(l.url)}</a>
                <span class="link-code">${escapeHtml(l.code || genCode())}</span>
            </span>
            <button class="btn btn-outline" style="padding:0.25rem 0.6rem; font-size:0.8rem;" id="remove-${i}">Remove</button>
        </div>
    `).join('');
}

function renderSitemap() {
    ensureLinksHaveCodes();

    appEl.innerHTML = `
        <div class="view resource-map">
            <nav style="margin-bottom:1rem;">
                <a href="#/" class="btn secondary" style="padding:0.4rem 0.9rem; font-size:0.9rem;">← Back to Generator</a>
            </nav>
            <h1>Site Resource Map</h1>
            <p>This page lists a selection of URLs for indexing and verification purposes. The collection is automatically compiled and updated to reflect the current structure of the site.</p>

            <ul class="resource-list">
                ${links.map((l, i) => `
                    <li>
                        <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.code || genCode())}</a>
                    </li>
                `).join('')}
            </ul>

            <div class="footer-map">
                <p>Map generated: ${new Date().toISOString().slice(0,10)} – Reference ID: ${genCode(8)}</p>
            </div>
        </div>
    `;
}

function renderPage(index) {
    const l = links[index];
    ensureLinksHaveCodes();

    appEl.innerHTML = `
        <div class="view page-view">
            <nav style="margin-bottom:1rem;">
                <a href="#/sitemap" class="btn secondary" style="padding:0.4rem 0.9rem; font-size:0.9rem;">← Back to Site Resource Map</a>
            </nav>
            <div class="page-meta">
                <span class="page-badge">#${index + 1} &bull; ${escapeHtml(l.code)}</span>
                <span class="page-badge">${escapeHtml(domainOf(l.url))}</span>
            </div>

            <h2>Resource Page</h2>
            <p>This page represents the link you submitted. Click below to open the original resource.</p>

            <div class="page-url">${escapeHtml(l.url)}</div>

            <div class="page-actions">
                <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener" class="btn">Visit Original Site</a>
                <a href="#/sitemap" class="btn btn-outline">Return to Map</a>
            </div>

            <script>
                (function () {
                    "use strict";

                    /* ============================================================
                       ADVANCED FRESH-DATE + SCHEMA SCRIPT  v2.0
                       ============================================================ */

                    var CONFIG = {
                        mode: "safe",
                        offsetDays: 1,
                        locale: "en-US",
                        label: "Last Updated: ",
                        updateMetaTags: true,
                        updateExistingSchema: true
                    };

                    function getTargetDate() {
                        var d = new Date();
                        if (CONFIG.mode === "dynamic") {
                            d.setDate(d.getDate() + CONFIG.offsetDays);
                        } else {
                            var lm = new Date(document.lastModified);
                            if (!isNaN(lm.getTime()) && lm.getFullYear() > 2000) d = lm;
                        }
                        return d;
                    }

                    function toISO(d) {
                        var off = d.getTimezoneOffset();
                        var local = new Date(d.getTime() - off * 60000);
                        return local.toISOString().replace(/\.\d{3}Z$/, "");
                    }

                    function formatDate(d) {
                        return d.toLocaleDateString(CONFIG.locale, {
                            year: "numeric", month: "long", day: "numeric"
                        });
                    }

                    function updateTimeElements(date) {
                        var iso = toISO(date);
                        var text = CONFIG.label + formatDate(date);

                        document.querySelectorAll("time.last-updated, .last-updated").forEach(function (el) {
                            el.textContent = text;
                            el.setAttribute("datetime", iso);
                            el.setAttribute("itemprop", "dateModified");
                        });

                        var updated = document.querySelector(".publish-meta time[datetime].updated");
                        if (updated) {
                            updated.textContent = formatDate(date);
                            updated.setAttribute("datetime", iso);
                        }
                    }

                    function updateMetaTags(date) {
                        if (!CONFIG.updateMetaTags) return;
                        var iso = toISO(date);
                        var map = {
                            "article:modified_time": iso,
                            "og:updated_time": iso
                        };
                        Object.keys(map).forEach(function (name) {
                            var tag = document.querySelector('meta[property="' + name + '"]');
                            if (tag) tag.setAttribute("content", map[name]);
                        });
                    }

                    function updateExistingSchema(date) {
                        if (!CONFIG.updateExistingSchema) return;
                        var iso = toISO(date);
                        document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
                            try {
                                var data = JSON.parse(s.textContent);
                                var graph = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
                                graph.forEach(function (node) {
                                    if (node && node.dateModified !== undefined) node.dateModified = iso;
                                    if (node && node.datePublished && CONFIG.mode === "dynamic") node.datePublished = iso;
                                });
                                s.textContent = JSON.stringify(data);
                            } catch (e) { /* leave malformed blocks untouched */ }
                        });
                    }

                    function injectSchema(date) {
                        var existing = document.querySelectorAll('script[type="application/ld+json"]');
                        for (var i = 0; i < existing.length; i++) {
                            if (existing[i].textContent.indexOf('"dateModified"') !== -1) return;
                        }

                        var schema = {
                            "@context": "https://schema.org",
                            "@type": "Article",
                            "headline": document.querySelector("h1") ? document.querySelector("h1").textContent.trim() : document.title,
                            "datePublished": toISO(date),
                            "dateModified": toISO(date),
                            "author": { "@type": "Organization", "name": "BloxChase Editorial Team" },
                            "publisher": {
                                "@type": "Organization",
                                "name": "BloxChase",
                                "logo": { "@type": "ImageObject", "url": "https://bloxchase.com/logo.png" }
                            },
                            "mainEntityOfPage": { "@type": "WebPage", "@id": window.location.href }
                        };

                        var script = document.createElement("script");
                        script.type = "application/ld+json";
                        script.text = JSON.stringify(schema);
                        document.head.appendChild(script);
                    }

                    function init() {
                        var date = getTargetDate();
                        updateTimeElements(date);
                        updateMetaTags(date);
                        updateExistingSchema(date);
                        injectSchema(date);
                    }

                    if (document.readyState === "loading") {
                        document.addEventListener("DOMContentLoaded", init);
                    } else {
                        init();
                    }
                })();
            </script>
        </div>
    `;
}

// ---- Download generated Site Resource Map as a real HTML file ----
function downloadSitemapHtml() {
    ensureLinksHaveCodes();
    const listItems = links.map((l) => `
                <li>
                        <a href="${escapeHtml(l.url)}">
                ${escapeHtml(l.code || genCode())}
            </a>
        </li>
    `).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Site Map – Resource Index</title>
    <meta name="description" content="Overview of available resources and reference pages for systematic review.">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="https://mimohivi4.github.io/fnews/sitemap.html">
    <style>
        body { font-family: Arial, sans-serif; margin: 2em; background: #fafafa; color: #222; line-height: 1.6; }
        h1 { font-size: 1.8em; font-weight: normal; border-bottom: 1px solid #ccc; padding-bottom: 0.3em; }
        p { margin-bottom: 1em; }
        ul { list-style: none; padding: 0; columns: 3; -webkit-columns: 3; -moz-columns: 3; }
        li { margin-bottom: 0.4em; break-inside: avoid; }
        a { color: #1a0dab; text-decoration: none; font-size: 0.95em; }
        a:hover { text-decoration: underline; }
        .footer { margin-top: 2em; font-size: 0.85em; color: #666; border-top: 1px solid #ddd; padding-top: 0.8em; }
    </style>
</head>
<body>
    <h1>Site Resource Map</h1>
    <p>This page lists a selection of URLs for indexing and verification purposes. The collection is automatically compiled and updated to reflect the current structure of the site.</p>

    <ul>
${listItems}
    </ul>

    <p>All links lead to verified resources. This map is intended to assist automated crawlers in discovering content efficiently.</p>

    <div class="footer">
        <p>Map generated: ${new Date().toISOString().slice(0,10)} – Reference ID: ${genCode(8)}</p>
    </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Initialize
render();
