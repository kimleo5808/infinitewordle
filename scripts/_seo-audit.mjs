// Comprehensive SEO audit. Checks both live URLs and local dist
// for per-page meta/schemas/structure + sitemap + robots.
//
// Usage: node scripts/_seo-audit.mjs [base-url]
//   Default base: https://infinitewordle.net
//
// Exits 1 if any required check fails.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const BASE = (process.argv[2] || 'https://infinitewordle.net').replace(/\/$/, '');
const ROOT = process.cwd();

const PAGES = [
  { path: '/', name: 'home', kw: 'infinite wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo'], hasBreadcrumb: false },
  { path: '/unlimited/', name: 'unlimited', kw: 'wordle unlimited', expectSchemas: ['Organization', 'BreadcrumbList', 'FAQPage'], hasBreadcrumb: true },
  { path: '/unblocked/', name: 'unblocked', kw: 'wordle unblocked', expectSchemas: ['Organization', 'BreadcrumbList', 'FAQPage'], hasBreadcrumb: true },
  { path: '/3-letter-wordle/', name: '3-letter', kw: '3 letter wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/8-letter-wordle/', name: '8-letter', kw: '8 letter wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/9-letter-wordle/', name: '9-letter', kw: '9 letter wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/10-letter-wordle/', name: '10-letter', kw: '10 letter wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/11-letter-wordle/', name: '11-letter', kw: '11 letter wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/custom-wordle/', name: 'custom-wordle', kw: 'custom wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/timed-wordle/', name: 'timed-wordle', kw: 'timed wordle', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/word-search/', name: 'word-search', kw: 'word search', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/word-search/christmas/', name: 'christmas-word-search', kw: 'christmas word search', expectSchemas: ['Organization', 'WebApplication', 'FAQPage', 'HowTo', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/how-to-play/', name: 'how-to-play', kw: 'wordle', expectSchemas: ['Organization', 'BreadcrumbList', 'FAQPage'], hasBreadcrumb: true },
  { path: '/about/', name: 'about', kw: null, expectSchemas: ['Organization', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/privacy/', name: 'privacy', kw: null, expectSchemas: ['Organization', 'BreadcrumbList'], hasBreadcrumb: true },
  { path: '/terms/', name: 'terms', kw: null, expectSchemas: ['Organization', 'BreadcrumbList'], hasBreadcrumb: true },
];

let pass = 0;
let warn = 0;
let fail = 0;
const lines = [];

function ok(msg) { pass++; lines.push(`  ✓ ${msg}`); }
function warning(msg) { warn++; lines.push(`  ⚠ ${msg}`); }
function bad(msg) { fail++; lines.push(`  ✗ ${msg}`); }
function sec(title) { lines.push(`\n=== ${title} ===`); }

async function fetchText(url) {
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return await r.text();
}

function strip(s) {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'));
  return m ? m[1] : null;
}

function extractMeta(html, key, attrName = 'name') {
  const re = new RegExp(`<meta[^>]+${attrName}="${key}"[^>]+content="([^"]*)"`, 'i');
  const m = html.match(re);
  return m ? m[1] : null;
}

function extractOg(html, prop) {
  return extractMeta(html, prop, 'property');
}

function extractTitle(html) {
  const m = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return m ? m[1].trim() : null;
}

function extractH1s(html) {
  return [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)]
    .map((m) => strip(m[1]));
}

function extractH2s(html) {
  return [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map((m) => strip(m[1]));
}

function extractCanonical(html) {
  const m = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
  return m ? m[1] : null;
}

function extractLang(html) {
  const m = html.match(/<html[^>]+lang="([^"]+)"/i);
  return m ? m[1] : null;
}

function extractRobotsMeta(html) {
  return extractMeta(html, 'robots');
}

function extractSchemas(html) {
  const matches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  const types = [];
  for (const m of matches) {
    try {
      const parsed = JSON.parse(m[1]);
      const collectTypes = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        if (obj['@type']) types.push(obj['@type']);
        for (const v of Object.values(obj)) {
          if (Array.isArray(v)) v.forEach(collectTypes);
          else if (typeof v === 'object') collectTypes(v);
        }
      };
      collectTypes(parsed);
    } catch (e) {
      types.push('PARSE_ERROR');
    }
  }
  return types;
}

function extractImagesWithoutAlt(html) {
  const imgs = [...html.matchAll(/<img[^>]+>/gi)].map((m) => m[0]);
  return imgs.filter((img) => !/alt\s*=/.test(img));
}

function extractLinks(html, internal = true) {
  const links = [...html.matchAll(/<a[^>]+href="([^"]+)"/gi)].map((m) => m[1]);
  if (internal) {
    return links.filter((h) => h.startsWith('/') || h.startsWith(BASE) || h.startsWith('#'));
  }
  return links;
}

async function auditPage(page) {
  sec(`Page: ${page.path}`);
  let html;
  try {
    html = await fetchText(BASE + page.path);
  } catch (e) {
    bad(`Fetch failed: ${e.message}`);
    return;
  }

  // Title
  const title = extractTitle(html);
  if (!title) bad('Missing <title>');
  else if (title.length > 65) warning(`Title ${title.length} chars (>65) — "${title}"`);
  else if (title.length < 30) warning(`Title ${title.length} chars (<30) — "${title}"`);
  else ok(`Title ${title.length}c — "${title}"`);

  // Meta description
  const desc = extractMeta(html, 'description');
  if (!desc) bad('Missing meta description');
  else if (desc.length > 160) warning(`Description ${desc.length} chars (>160)`);
  else if (desc.length < 70) warning(`Description ${desc.length} chars (<70)`);
  else ok(`Description ${desc.length}c`);

  // Canonical
  const canon = extractCanonical(html);
  const expectedCanon = page.path === '/'
    ? `${BASE}/`
    : `${BASE}${page.path}`;
  if (!canon) bad('Missing canonical');
  else if (canon !== expectedCanon) warning(`Canonical mismatch: ${canon} (expected ${expectedCanon})`);
  else ok(`Canonical → ${canon}`);

  // Robots
  const robots = extractRobotsMeta(html);
  if (robots && /noindex/i.test(robots)) warning(`Robots: noindex (intentional for 404?)`);
  else ok('No noindex meta');

  // OG
  const ogTitle = extractOg(html, 'og:title');
  const ogDesc = extractOg(html, 'og:description');
  const ogImage = extractOg(html, 'og:image');
  if (!ogTitle) bad('Missing og:title');
  else ok('og:title present');
  if (!ogDesc) bad('Missing og:description');
  else ok('og:description present');
  if (!ogImage) bad('Missing og:image');
  else ok(`og:image → ${ogImage}`);

  // Twitter
  const twCard = extractMeta(html, 'twitter:card');
  if (!twCard) warning('Missing twitter:card');
  else ok(`twitter:card = ${twCard}`);

  // Lang
  const lang = extractLang(html);
  if (!lang) bad('<html> missing lang attr');
  else if (lang !== 'en') warning(`Lang = ${lang} (expected en)`);
  else ok(`<html lang="${lang}">`);

  // H1
  const h1s = extractH1s(html);
  if (h1s.length === 0) bad('No <h1>');
  else if (h1s.length > 1) bad(`Multiple H1s: ${h1s.length} found`);
  else {
    const h1 = h1s[0];
    if (page.kw && !h1.toLowerCase().includes(page.kw.split(' ')[0])) {
      warning(`H1 may not contain keyword: "${h1}" (kw: ${page.kw})`);
    } else {
      ok(`Single H1: "${h1}"`);
    }
  }

  // H2 count
  const h2s = extractH2s(html);
  if (h2s.length < 2 && !page.path.match(/about|privacy|terms|404/)) {
    warning(`Only ${h2s.length} H2(s) — content may be thin`);
  } else {
    ok(`H2 count: ${h2s.length}`);
  }

  // Schemas
  const schemas = extractSchemas(html);
  for (const expected of page.expectSchemas) {
    if (schemas.includes(expected)) ok(`Schema ${expected} ✓`);
    else bad(`Schema ${expected} MISSING (found: ${[...new Set(schemas)].join(', ') || 'none'})`);
  }

  // Word count + density
  const visible = strip(html);
  const words = visible.split(' ').filter((w) => /\w/.test(w));
  const wc = words.length;
  if (page.kw) {
    const re = new RegExp(`\\b${page.kw}\\b`, 'gi');
    const mc = (visible.match(re) || []).length;
    const density = ((mc / wc) * 100).toFixed(2);
    let densityNote = '';
    if (mc / wc * 100 > 3) densityNote = ' (>3% may trip keyword stuffing)';
    else if (mc / wc * 100 < 0.5) densityNote = ' (<0.5% may be too low)';
    ok(`Words ${wc} · "${page.kw}" ×${mc} = ${density}%${densityNote}`);
  } else {
    ok(`Words ${wc} (no kw target)`);
  }

  // Images without alt
  const noAlt = extractImagesWithoutAlt(html);
  if (noAlt.length > 0) bad(`${noAlt.length} <img> without alt`);
  else ok('All <img> have alt (or none present)');

  // Internal links presence (good for crawl depth)
  const internalLinks = extractLinks(html);
  if (internalLinks.length < 3 && !page.path.match(/404/)) {
    warning(`Only ${internalLinks.length} internal links`);
  } else {
    ok(`Internal links: ${internalLinks.length}`);
  }
}

async function auditSitemap() {
  sec('Sitemap');
  let idx;
  try {
    idx = await fetchText(`${BASE}/sitemap-index.xml`);
    ok('sitemap-index.xml fetched');
  } catch (e) {
    bad(`sitemap-index.xml fetch failed: ${e.message}`);
    return;
  }

  const subSitemaps = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const url of subSitemaps) {
    try {
      const sm = await fetchText(url);
      const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      ok(`${url} — ${urls.length} URLs`);
      for (const u of urls) lines.push(`      ${u}`);

      // Check that all expected pages are listed
      const expectedPaths = PAGES.map((p) => `${BASE}${p.path}`);
      const missing = expectedPaths.filter((p) => !urls.includes(p));
      if (missing.length > 0) bad(`Missing from sitemap: ${missing.join(', ')}`);
      const extras = urls.filter((u) => !expectedPaths.includes(u));
      if (extras.length > 0) warning(`Sitemap has unexpected URLs: ${extras.join(', ')}`);

      // 404 must NOT be in sitemap
      if (urls.some((u) => /\/404/.test(u))) bad('404 page found in sitemap!');
      else ok('404 correctly excluded from sitemap');
    } catch (e) {
      bad(`${url} fetch failed: ${e.message}`);
    }
  }
}

async function auditRobots() {
  sec('robots.txt');
  let txt;
  try {
    txt = await fetchText(`${BASE}/robots.txt`);
    ok('robots.txt fetched');
  } catch (e) {
    bad(`robots.txt fetch failed: ${e.message}`);
    return;
  }

  if (/Sitemap:\s*\S+sitemap[-_]index\.xml/i.test(txt)) ok('Sitemap reference present');
  else bad('Sitemap reference missing');

  const aiBots = ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot'];
  for (const bot of aiBots) {
    if (new RegExp(`User-agent:\\s*${bot}`, 'i').test(txt)) ok(`${bot} explicitly addressed`);
    else warning(`${bot} not explicitly listed (covered by * but explicit is best practice)`);
  }

  if (/User-agent:\s*\*[\s\S]*?Allow:\s*\//i.test(txt)) ok('Default Allow: / for all crawlers');
  else if (/User-agent:\s*\*[\s\S]*?Disallow:\s*\//i.test(txt)) bad('Default Disallow: / blocks everyone');
}

async function audit404() {
  sec('404 page');
  let html;
  try {
    html = await fetchText(`${BASE}/404.html`);
    ok('/404.html accessible');
  } catch (e) {
    warning(`/404.html fetch failed (may be served only on real 404): ${e.message}`);
    // Try a definitely-missing path
    try {
      const r = await fetch(`${BASE}/__nonexistent_path__/`);
      if (r.status === 404) ok(`Server returns 404 status for missing paths (${r.status})`);
      else warning(`Missing path returned ${r.status} instead of 404`);
    } catch (e2) {
      bad(`No 404 page accessible at all: ${e2.message}`);
    }
    return;
  }
  const robots = extractRobotsMeta(html);
  if (robots && /noindex/i.test(robots)) ok('404 has noindex meta');
  else bad('404 missing noindex meta');
}

async function main() {
  lines.push(`SEO Audit · base = ${BASE}`);
  lines.push(`Date: ${new Date().toISOString()}`);

  await auditRobots();
  await auditSitemap();
  for (const p of PAGES) await auditPage(p);
  await audit404();

  lines.push('');
  lines.push('========================================');
  lines.push(`Summary: ${pass} pass · ${warn} warn · ${fail} fail`);
  lines.push('========================================');

  console.log(lines.join('\n'));
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error('AUDIT CRASHED:', e);
  process.exit(2);
});
