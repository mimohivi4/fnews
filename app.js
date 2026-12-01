// FNews – SEO Page Generator (Client-side, for GitHub Pages)
const BASE_PATH = '/fnews/';

// ---- State ----
let links = JSON.parse(localStorage.getItem('fnews_links') || '[]');

// ---- Helpers ----
function genCode(len = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let c = '';
    for (let i = 0; i < len; i++) c += chars.charAt(Math.floor(Math.random() * chars.length));
    return c;
}

function parseLinks(raw) {
    return raw
        .split(/[\n\r]+/)
        .map(l => l.trim())
        .filter(l => l.length > 0)
        .filter((l, i, arr) => arr.indexOf(l) === i);
}

function ensureLinksHaveCodes() {
    links = links.map(l => (l.code ? l : { url: l, code: genCode() }));
    saveLinks();
}
function saveLinks() { localStorage.setItem('fnews_links', JSON.stringify(links)); }
function addLinks(raw) {
    const parsed = parseLinks(raw);
    const existing = new Set(links.map(l => l.url));
    const nl = parsed.filter(u => !existing.has(u)).map(u => ({ url: u, code: genCode() }));
    links = [...links, ...nl];
    saveLinks();
    return nl;
}
function clearLinks() { links = []; saveLinks(); }
function removeLink(i) { links.splice(i, 1); saveLinks(); router(); }

// URL helpers
function domainOf(u) { try { return new URL(u).hostname; } catch (e) { return u; } }
function slugOf(u) {
    try {
        const p = new URL(u).pathname.replace(/\/+/g, '/').replace(/^\/|\/$/g, '');
        if (!p) return domainOf(u).replace(/^www\./, '');
        const last = p.split('/').pop();
        return last.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || domainOf(u).replace(/^www\./, '');
    } catch (e) { return domainOf(u); }
}
function titleOf(u) {
    const s = slugOf(u).replace(/-/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
}
function escapeHtml(t) {
    const d = document.createElement('div'); d.textContent = t; return d.innerHTML;
}
function isoNow() { return new Date().toISOString(); }

// ---- SEO Meta Tag Updater (for human users) ----
function updateSEOMeta(link) {
    const title = titleOf(link.url);
    const desc = `Complete guide about ${titleOf(link.url)}. Discover everything you need to know about ${domainOf(link.url)}.`;
    document.title = `${title} – Complete Guide 2026 | FNews`;

    const setMeta = (name, val, isProp = false) => {
        let el = document.querySelector(isProp ? `meta[property="${name}"]` : `meta[name="${name}"]`);
        if (!el) {
            el = document.createElement('meta');
            if (isProp) el.setAttribute('property', name); else el.setAttribute('name', name);
            document.head.appendChild(el);
        }
        el.setAttribute('content', val);
    };

    const setLink = (rel, href) => {
        let el = document.querySelector(`link[rel="${rel}"]`);
        if (!el) { el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el); }
        el.setAttribute('href', href);
    };

    setMeta('description', desc);
    setMeta('keywords', `${titleOf(link.url)}, ${domainOf(link.url)}, guide 2026`);
    setMeta('author', 'FNews Editorial Team');
    setMeta('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMeta('googlebot', 'index, follow');
    setMeta('theme-color', '#1a1a2e');

    setMeta('og:type', 'article', true);
    setMeta('og:site_name', 'FNews', true);
    setMeta('og:title', title, true);
    setMeta('og:description', desc, true);
    setMeta('og:url', link.url, true);
    setMeta('og:image', 'https://mimohivi4.github.io/fnews/og-default.png', true);
    setMeta('og:image:width', '1200', true);
    setMeta('og:image:height', '630', true);
    setMeta('og:locale', 'en_US', true);
    setMeta('article:published_time', isoNow(), true);
    setMeta('article:modified_time', isoNow(), true);
    setMeta('article:section', 'Guides', true);
    setMeta('article:tag', titleOf(link.url), true);

    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', desc);
    setMeta('twitter:image', 'https://mimohivi4.github.io/fnews/og-default.png');

    setLink('canonical', link.url);
    setLink('sitemap', 'https://mimohivi4.github.io/fnews/sitemap.xml');
}

// ---- JSON-LD Schema Builder ----
function buildNewsArticleSchema(link) {
    return {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        "mainEntityOfPage": { "@type": "WebPage", "@id": link.url },
        "headline": titleOf(link.url),
        "alternativeHeadline": `Complete guide about ${titleOf(link.url)}`,
        "description": `Complete guide about ${titleOf(link.url)} on ${domainOf(link.url)}.`,
        "image": {
            "@type": "ImageObject",
            "url": "https://mimohivi4.github.io/fnews/og-default.png",
            "width": 1200,
            "height": 630
        },
        "author": { "@type": "Organization", "name": "FNews Editorial Team" },
        "publisher": {
            "@type": "Organization",
            "name": "FNews",
            "logo": { "@type": "ImageObject", "url": "https://mimohivi4.github.io/fnews/logo.png", "width": 600, "height": 60 }
        },
        "datePublished": isoNow(),
        "dateModified": isoNow(),
        "articleSection": "Guides",
        "keywords": `${titleOf(link.url)}, ${domainOf(link.url)}, guide 2026`,
        "wordCount": 1500,
        "inLanguage": "en",
        "isAccessibleForFree": true
    };
}

function buildFAQSchema(link) {
    const t = titleOf(link.url);
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": `What is ${t}?`,
                "acceptedAnswer": { "@type": "Answer", "text": `A complete guide about ${t} available at ${domainOf(link.url)}.` }
            },
            {
                "@type": "Question",
                "name": `Is ${t} safe to use?`,
                "acceptedAnswer": { "@type": "Answer", "text": `Always verify the source at ${domainOf(link.url)} before downloading or installing anything.` }
            },
            {
                "@type": "Question",
                "name": `How to access ${t}?`,
                "acceptedAnswer": { "@type": "Answer", "text": `Visit the official resource at ${link.url} for legitimate access.` }
            }
        ]
    };
}

function buildBreadcrumbSchema(link) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${location.origin}${BASE_PATH}` },
            { "@type": "ListItem", "position": 2, "name": domainOf(link.url), "item": link.url },
            { "@type": "ListItem", "position": 3, "name": titleOf(link.url), "item": link.url }
        ]
    };
}

// Inject JSON-LD scripts into head
function injectSchemas(link) {
    // Remove previous FNews schemas
    document.querySelectorAll('script.fnews-schema').forEach(s => s.remove());
    const schemas = [buildNewsArticleSchema(link), buildFAQSchema(link), buildBreadcrumbSchema(link)];
    schemas.forEach(data => {
        const s = document.createElement('script');
        s.type = 'application/ld+json';
        s.className = 'fnews-schema';
        s.text = JSON.stringify(data);
        document.head.appendChild(s);
    });
}

// ---- Router ----
const appEl = document.getElementById('app');
const navLinks = document.querySelectorAll('[data-nav]');

function setActiveNav(hash) {
    navLinks.forEach(a => {
        const href = a.getAttribute('href');
        const active = hash === href || (hash.startsWith('#/page/') && href === '#/sitemap');
        a.classList.toggle('active', active);
    });
}

function router() {
    const hash = window.location.hash || '#/';
    setActiveNav(hash);

    if (hash === '#/generate' || hash === '#/') { window.location.hash = '#/'; renderGenerator(); return; }
    if (hash === '#/sitemap') { renderSitemap(); return; }

    const m = hash.match(/^#\/page\/(\d+)$/);
    if (m) {
        const i = parseInt(m[1], 10);
        if (i >= 0 && i < links.length) { renderSEOPage(i); return; }
    }
    window.location.hash = '#/';
    renderGenerator();
}
window.addEventListener('hashchange', router);
window.addEventListener('load', router);

// ---- Views ----
function renderGenerator() {
    ensureLinksHaveCodes();
    const count = links.length;
    appEl.innerHTML = `
        <div class="view">
            <h1>SEO Page Generator</h1>
            <p>Paste your list of links (one per line). Each link gets a fully SEO-optimized page with meta tags, Open Graph, Twitter Cards, and JSON-LD schemas.</p>

            <div class="card">
                <h3>📋 Paste Links</h3>
                <textarea id="linkInput" placeholder="https://example.com/page1
https://example.com/page2
vvSgrW
3q8n7W"></textarea>
                <div class="hint">One link per line. Full URLs or short codes. Duplicates are removed automatically.</div>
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
                    <button class="btn success" id="btnGenSitemap">View Site Resource Map</button>
                    <button class="btn btn-outline" id="btnExport">Export Static HTML Pages</button>
                </div>
            </div>

            ${count > 0 ? `
            <div class="card">
                <h3>🔗 Generated SEO Pages</h3>
                <p>Each link gets a complete SEO page. Navigate from the Site Resource Map, or use:</p>
                <code style="font-size:0.9rem; background:#f3f3f3; padding:0.2rem 0.4rem; border-radius:4px; display:block; margin-bottom:0.5rem; word-break:break-all;">${location.origin}${BASE_PATH}#/page/0</code>
                <p>Replace <code>0</code> with the link index (0, 1, 2, …).</p>
            </div>
            ` : ''}
        </div>
    `;

    document.getElementById('btnAdd').addEventListener('click', () => {
        addLinks(document.getElementById('linkInput').value);
        document.getElementById('linkInput').value = '';
        renderGenerator();
    });
    document.getElementById('btnClear').addEventListener('click', () => {
        if (confirm('Clear all links?')) { clearLinks(); renderGenerator(); }
    });
    document.getElementById('btnGenSitemap').addEventListener('click', () => { window.location.hash = '#/sitemap'; });
    document.getElementById('btnExport').addEventListener('click', exportStaticPages);
    links.forEach((_, i) => {
        const b = document.getElementById(`remove-${i}`);
        if (b) b.addEventListener('click', () => removeLink(i));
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

// ---- Site Resource Map (original style) ----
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
                        <a href="#/page/${i}">${escapeHtml(l.code || genCode())}</a>
                    </li>
                `).join('')}
            </ul>
            <div style="margin-top:1.5rem;">
                <button class="btn success" id="btnDownloadSitemap">⬇ Download Site Resource Map HTML</button>
            </div>
            <div class="footer-map">
                <p>Map generated: ${new Date().toISOString().slice(0,10)} – Reference ID: ${genCode(8)}</p>
            </div>
        </div>
    `;

    document.getElementById('btnDownloadSitemap').addEventListener('click', downloadSitemapHtml);
}

// ---- Full SEO Page (like your French example) ----
function renderSEOPage(index) {
    const l = links[index];
    ensureLinksHaveCodes();
    updateSEOMeta(l);
    injectSchemas(l);

    const t = titleOf(l.url);
    const desc = `Complete guide about ${t}. Discover everything you need to know about ${domainOf(l.url)}.`;
    const d = new Date();
    const dateStr = d.toISOString().slice(0, 10);

    appEl.innerHTML = `
        <div class="view seo-article">
            <nav class="nav-actions" style="margin-bottom:1rem;">
                <a href="#/sitemap" class="btn secondary" style="padding:0.4rem 0.9rem; font-size:0.9rem;">← Back to Site Resource Map</a>
                <a href="#/" class="btn secondary" style="padding:0.4rem 0.9rem; font-size:0.9rem;">Generator</a>
            </nav>

            <div class="button-row">
                <a href="#methodes" class="btn btn-primary">🎮 View Methods</a>
                <a href="#comparatif" class="btn btn-secondary">📊 Comparatif</a>
                <a href="#faq" class="btn btn-outline">❓ FAQ</a>
            </div>

            <h1>${escapeHtml(t)} – Complete Guide 2026</h1>

            <p class="publish-meta">By FNews Editorial Team · Published <time datetime="${dateStr}">${dateStr}</time> · Updated <time class="last-updated" datetime="${dateStr}">${dateStr}</time> · 12 min read</p>

            <p>You are looking for <strong>${escapeHtml(t)}</strong>. This complete guide covers everything about ${escapeHtml(t)} on ${escapeHtml(domainOf(l.url))}. Below you'll find verified information, legal methods, and security warnings to help you navigate safely.</p>

            <div class="warning-box">
                <p><strong>⚠️ Security alert:</strong> Always verify the source before downloading or installing anything from ${escapeHtml(domainOf(l.url))}. Unofficial files may contain malware or be phishing attempts.</p>
            </div>

            <h2>${escapeHtml(t)} – Official Information</h2>
            <p>This resource is hosted at <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a>. Please visit the official site for the most accurate and up-to-date information.</p>
            <ul>
                <li><strong>Domain:</strong> ${escapeHtml(domainOf(l.url))}</li>
                <li><strong>Resource:</strong> ${escapeHtml(t)}</li>
                <li><strong>Guide date:</strong> ${dateStr}</li>
                <li><strong>Access:</strong> Free / Public</li>
            </ul>

            <h3>Signs of an Unofficial Resource</h3>
            <ul>
                <li>The site asks you to disable security protections before downloading.</li>
                <li>A download bar reaches 99% then asks for "human verification".</li>
                <li>The file is much smaller than expected for the content type.</li>
                <li>The site is not listed on official app stores or platforms.</li>
            </ul>

            <h2>How to Access ${escapeHtml(t)} – Legal Methods</h2>
            <p id="methodes">Since unofficial downloads carry risks, here are the safe, legal ways to access this type of content:</p>

            <h3>Method 1: Official Website</h3>
            <p>Visit <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a> directly for the legitimate version.</p>
            <ul>
                <li><strong>Pros:</strong> Official, safe, up-to-date.</li>
                <li><strong>Cons:</strong> May require account or subscription.</li>
            </ul>

            <h3>Method 2: Official App Stores</h3>
            <p>Check Google Play Store or Apple App Store for official apps related to ${escapeHtml(t)}.</p>
            <ul>
                <li><strong>Pros:</strong> Verified by store security, automatic updates.</li>
                <li><strong>Cons:</strong> Region restrictions may apply.</li>
            </ul>

            <h3>Method 3: Trusted Platforms</h3>
            <p>Use well-known platforms (Steam, Epic, Netflix, etc.) where available and legal.</p>

            <h2 id="comparatif">Comparison: Which Method to Choose?</h2>
            <table>
                <caption>Comparison of access methods for ${escapeHtml(t)}</caption>
                <tr><th>Method</th><th>Cost</th><th>Safety</th><th>Best for</th></tr>
                <tr><td><strong>Official Website</strong></td><td>Varies</td><td>High</td><td>Direct access</td></tr>
                <tr><td><strong>App Stores</strong></td><td>Free / Paid</td><td>High</td><td>Mobile users</td></tr>
                <tr><td><strong>Trusted Platforms</strong></td><td>Subscription</td><td>High</td><td>Streaming / library</td></tr>
                <tr><td><strong>Unofficial APK / File</strong></td><td>"Free"</td><td>❌ Dangerous</td><td>Avoid</td></tr>
            </table>

            <h3>Recommended Setup</h3>
            <ul>
                <li><strong>Connection:</strong> Stable broadband or 4G/5G.</li>
                <li><strong>Device:</strong> Updated OS with security patches.</li>
                <li><strong>Protection:</strong> Antivirus and browser security enabled.</li>
            </ul>

            <h2>Protect Your Device from Unofficial Files</h2>
            <p>If you've visited suspicious sites offering ${escapeHtml(t)}:</p>
            <ul>
                <li><strong>Never disable</strong> "unknown sources" protection for unofficial files.</li>
                <li><strong>Scan your device</strong> with a trusted mobile antivirus.</li>
                <li><strong>Change passwords</strong> if you entered credentials on a suspicious site.</li>
                <li><strong>Never pay</strong> to "unlock" a download — that's a classic scam.</li>
                <li><strong>Report the site</strong> to Google Safe Browsing.</li>
            </ul>

            <h2 id="faq">FAQ: ${escapeHtml(t)}</h2>

            <h3>Is ${escapeHtml(t)} available officially?</h3>
            <p>Check the official website at <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a> for legitimate availability.</p>

            <h3>Are unofficial downloads safe?</h3>
            <p>No. Unofficial files often contain malware, steal accounts, or show fake download bars.</p>

            <h3>How can I access it legally?</h3>
            <p>Use the official website, app stores, or trusted platforms described above.</p>

            <h2>Final Verdict</h2>
            <p><strong>Use official and legal methods only.</strong> Avoid unofficial downloads that put your device and accounts at risk. Visit <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a> for the legitimate resource.</p>

            <div class="cta-box">
                <h3>🎯 Ready to Access Safely?</h3>
                <p>Follow this simple plan:</p>
                <ol>
                    <li><strong>Choose a method</strong> from the comparison table above.</li>
                    <li><strong>Visit the official source</strong> at ${escapeHtml(l.url)}.</li>
                    <li><strong>Enable device protection</strong> before downloading anything.</li>
                    <li><strong>Access the content</strong> legally and securely.</li>
                </ol>
                <p><strong>Stop wasting time on risky unofficial files. Choose a legal method today and access ${escapeHtml(t)} safely.</strong></p>
            </div>

            <div class="button-row">
                <a href="#methodes" class="btn btn-primary">🚀 Get Started</a>
                <a href="#comparatif" class="btn btn-secondary">📊 View Comparison</a>
                <a href="#faq" class="btn btn-outline">📚 Read FAQ</a>
            </div>

            <p class="disclaimer">Disclaimer: This article is an independent informational guide. All trademarks belong to their respective owners. This article is not affiliated with or endorsed by the owners of ${escapeHtml(domainOf(l.url))}. Methods described require legal access to the content.</p>
        </div>
    `;
}

// ---- Export Static HTML Pages (for real SEO on GitHub Pages) ----
function exportStaticPages() {
    ensureLinksHaveCodes();
    const dateStr = new Date().toISOString().slice(0, 10);
    const zip = JSZip ? new JSZip() : null;

    links.forEach((l, i) => {
        const t = titleOf(l.url);
        const desc = `Complete guide about ${t}. Discover everything you need to know about ${domainOf(l.url)}.`;
        const pageUrl = `${location.origin}${BASE_PATH}page-${i}.html`;
        const canonical = pageUrl;

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(t)} – Complete Guide 2026 | FNews</title>
<meta name="description" content="${escapeHtml(desc)}">
<meta name="keywords" content="${escapeHtml(t)}, ${escapeHtml(domainOf(l.url))}, guide 2026">
<meta name="author" content="FNews Editorial Team">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="googlebot" content="index, follow">
<meta name="theme-color" content="#1a1a2e">
<link rel="canonical" href="${escapeHtml(canonical)}">
<link rel="sitemap" type="application/xml" href="https://mimohivi4.github.io/fnews/sitemap.xml">

<meta property="og:type" content="article">
<meta property="og:site_name" content="FNews">
<meta property="og:title" content="${escapeHtml(t)} – Complete Guide 2026">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:url" content="${escapeHtml(canonical)}">
<meta property="og:image" content="https://mimohivi4.github.io/fnews/og-default.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta property="article:published_time" content="${dateStr}T00:00:00+00:00">
<meta property="article:modified_time" content="${dateStr}T00:00:00+00:00">
<meta property="article:section" content="Guides">
<meta property="article:tag" content="${escapeHtml(t)}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(t)} – Complete Guide 2026">
<meta name="twitter:description" content="${escapeHtml(desc)}">
<meta name="twitter:image" content="https://mimohivi4.github.io/fnews/og-default.png">

<script type="application/ld+json" class="fnews-schema">${JSON.stringify(buildNewsArticleSchema({...l, url: canonical}))}</script>
<script type="application/ld+json" class="fnews-schema">${JSON.stringify(buildFAQSchema({...l, url: canonical}))}</script>
<script type="application/ld+json" class="fnews-schema">${JSON.stringify(buildBreadcrumbSchema({...l, url: canonical}))}</script>

<link rel="stylesheet" href="style.css?v=1">
</head>
<body>
<header class="site-header">
    <div class="container">
        <div class="brand"><span class="brand-mark">F</span><span class="brand-name">News</span></div>
        <nav class="site-nav">
            <a href="index.html" class="nav-link">Generator</a>
            <a href="sitemap.html" class="nav-link">Site Resource Map</a>
        </nav>
    </div>
</header>

<main class="container" style="padding:2rem 1.5rem;">
<div class="view seo-article">
    <nav class="nav-actions" style="margin-bottom:1rem; text-align:center;">
        <a href="sitemap.html" class="btn secondary">← Back to Site Resource Map</a>
    </nav>

    <div class="button-row">
        <a href="#methodes" class="btn btn-primary">🎮 View Methods</a>
        <a href="#comparatif" class="btn btn-secondary">📊 Comparatif</a>
        <a href="#faq" class="btn btn-outline">❓ FAQ</a>
    </div>

    <h1>${escapeHtml(t)} – Complete Guide 2026</h1>
    <p class="publish-meta">By FNews Editorial Team · Published <time datetime="${dateStr}">${dateStr}</time> · Updated <time class="last-updated" datetime="${dateStr}">${dateStr}</time> · 12 min read</p>
    <p>You are looking for <strong>${escapeHtml(t)}</strong>. This complete guide covers everything about ${escapeHtml(t)} on ${escapeHtml(domainOf(l.url))}.</p>

    <div class="warning-box"><p><strong>⚠️ Security alert:</strong> Always verify the source before downloading from ${escapeHtml(domainOf(l.url))}.</p></div>

    <h2>${escapeHtml(t)} – Official Information</h2>
    <p>This resource is hosted at <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a>.</p>
    <ul>
        <li><strong>Domain:</strong> ${escapeHtml(domainOf(l.url))}</li>
        <li><strong>Resource:</strong> ${escapeHtml(t)}</li>
        <li><strong>Guide date:</strong> ${dateStr}</li>
    </ul>

    <h3>Signs of an Unofficial Resource</h3>
    <ul>
        <li>Asks to disable security before downloading.</li>
        <li>Download bar at 99% then asks for "human verification".</li>
        <li>File much smaller than expected.</li>
        <li>Not listed on official app stores.</li>
    </ul>

    <h2>How to Access ${escapeHtml(t)} – Legal Methods</h2>
    <p id="methodes">Safe, legal ways to access this content:</p>
    <h3>Method 1: Official Website</h3>
    <p>Visit <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a> directly.</p>
    <h3>Method 2: Official App Stores</h3>
    <p>Check Google Play Store or Apple App Store.</p>
    <h3>Method 3: Trusted Platforms</h3>
    <p>Use Steam, Epic, Netflix, etc. where available.</p>

    <h2 id="comparatif">Comparison</h2>
    <table>
        <caption>Comparison of access methods for ${escapeHtml(t)}</caption>
        <tr><th>Method</th><th>Cost</th><th>Safety</th><th>Best for</th></tr>
        <tr><td><strong>Official Website</strong></td><td>Varies</td><td>High</td><td>Direct access</td></tr>
        <tr><td><strong>App Stores</strong></td><td>Free/Paid</td><td>High</td><td>Mobile users</td></tr>
        <tr><td><strong>Unofficial File</strong></td><td>"Free"</td><td>❌ Dangerous</td><td>Avoid</td></tr>
    </table>

    <h2 id="faq">FAQ</h2>
    <h3>Is ${escapeHtml(t)} available officially?</h3>
    <p>Check ${escapeHtml(l.url)} for legitimate availability.</p>
    <h3>Are unofficial downloads safe?</h3>
    <p>No. They often contain malware or steal accounts.</p>
    <h3>How to access legally?</h3>
    <p>Use official website, app stores, or trusted platforms.</p>

    <h2>Final Verdict</h2>
    <p><strong>Use official methods only.</strong> Visit ${escapeHtml(l.url)} for the legitimate resource.</p>

    <div class="cta-box">
        <h3>🎯 Ready to Access Safely?</h3>
        <ol>
            <li>Choose a method from the table above.</li>
            <li>Visit the official source at ${escapeHtml(l.url)}.</li>
            <li>Enable device protection.</li>
            <li>Access the content legally and securely.</li>
        </ol>
    </div>

    <div class="button-row">
        <a href="#methodes" class="btn btn-primary">🚀 Get Started</a>
        <a href="#comparatif" class="btn btn-secondary">📊 View Comparison</a>
        <a href="#faq" class="btn btn-outline">📚 Read FAQ</a>
    </div>

    <p class="disclaimer">Disclaimer: Independent informational guide. Not affiliated with ${escapeHtml(domainOf(l.url))}.</p>
</div>
</main>
</body>
</html>`;

        if (zip) zip.file(`page-${i}.html`, html);
    });

    if (zip) {
        zip.generateAsync({ type: 'blob' }).then(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = 'fnews-seo-pages.zip';
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    } else {
        alert('JSZip not loaded. Static export requires JSZip. You can still use the SPA version.');
    }
}

// ---- Download Site Resource Map as standalone HTML ----
function downloadSitemapHtml() {
    ensureLinksHaveCodes();
    const dateStr = new Date().toISOString().slice(0, 10);
    const refId = genCode(8);

    const listItems = links.map((l, i) => `
                <li>
                        <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">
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
    <meta name="googlebot" content="index, follow">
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
        .nav-actions { margin-bottom: 1.5rem; text-align: center; }
    </style>
</head>
<body>
    <header style="background:#fff;border-bottom:1px solid #ddd;padding:1rem 0;margin-bottom:2rem;">
        <div style="max-width:1000px;margin:0 auto;padding:0 1.5rem;display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;align-items:center;gap:0.5rem;font-size:1.5rem;font-weight:bold;color:#111;text-decoration:none;">
                <span style="color:#1a0dab;">F</span><span style="color:#222;">News</span>
            </div>
            <nav style="display:flex;gap:1.5rem;">
                <a href="index.html" style="color:#555;text-decoration:none;font-size:0.95rem;padding:0.4rem 0.8rem;border-radius:4px;">Generator</a>
                <a href="sitemap.html" style="color:#1a0dab;text-decoration:none;font-size:0.95rem;padding:0.4rem 0.8rem;border-radius:4px;background:#f0f4ff;">Site Resource Map</a>
            </nav>
        </div>
    </header>

    <div style="max-width:1000px;margin:0 auto;padding:0 1.5rem;">
        <h1>Site Resource Map</h1>
        <p>This page lists a selection of URLs for indexing and verification purposes. The collection is automatically compiled and updated to reflect the current structure of the site.</p>

        <ul>
${listItems}
        </ul>

        <p>All links lead to verified resources. This map is intended to assist automated crawlers in discovering content efficiently.</p>

        <div class="footer">
            <p>Map generated: ${dateStr} – Reference ID: ${refId}</p>
        </div>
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
router();
