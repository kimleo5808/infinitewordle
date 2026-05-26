// Check HTTP→HTTPS, www→apex, trailing-slash redirects.
// Uses manual redirect:'manual' so we observe the actual status codes
// and Location headers rather than following them silently.

const tests = [
  // HTTP → HTTPS
  { url: 'http://infinitewordle.net/', expect: 'https://infinitewordle.net/' },
  { url: 'http://infinitewordle.net/unlimited/', expect: 'https://infinitewordle.net/unlimited/' },

  // www → apex (or whichever way the site canonicalises)
  { url: 'https://www.infinitewordle.net/', expectKind: 'redirect-or-200' },
  { url: 'http://www.infinitewordle.net/', expectKind: 'redirect-or-200' },

  // Missing trailing slash → with slash (we configured trailingSlash:'always')
  { url: 'https://infinitewordle.net/unlimited', expect: 'https://infinitewordle.net/unlimited/' },
  { url: 'https://infinitewordle.net/unblocked', expect: 'https://infinitewordle.net/unblocked/' },
  { url: 'https://infinitewordle.net/how-to-play', expect: 'https://infinitewordle.net/how-to-play/' },
  { url: 'https://infinitewordle.net/about', expect: 'https://infinitewordle.net/about/' },

  // Canonical URL — should 200 directly
  { url: 'https://infinitewordle.net/', expectStatus: 200 },
  { url: 'https://infinitewordle.net/unlimited/', expectStatus: 200 },
];

let pass = 0;
let fail = 0;
const lines = [];

async function check(t) {
  try {
    const r = await fetch(t.url, { redirect: 'manual' });
    const status = r.status;
    const loc = r.headers.get('location');

    if (t.expectStatus) {
      if (status === t.expectStatus) {
        pass++;
        lines.push(`  ✓ ${t.url} → ${status}`);
      } else {
        fail++;
        lines.push(`  ✗ ${t.url} → ${status} (expected ${t.expectStatus})`);
      }
      return;
    }

    if (t.expect) {
      if ((status === 301 || status === 308) && loc === t.expect) {
        pass++;
        lines.push(`  ✓ ${t.url} → ${status} ${loc}`);
      } else if (status === 200 && t.url === t.expect) {
        pass++;
        lines.push(`  ✓ ${t.url} → 200 (already canonical)`);
      } else {
        fail++;
        lines.push(`  ✗ ${t.url} → ${status} ${loc || '(no Location)'} (expected 301 → ${t.expect})`);
      }
      return;
    }

    if (t.expectKind === 'redirect-or-200') {
      if ((status === 301 || status === 308) && loc) {
        pass++;
        lines.push(`  ✓ ${t.url} → ${status} ${loc}`);
      } else if (status === 200) {
        pass++;
        lines.push(`  ⚠ ${t.url} → 200 (serves but doesn't canonicalise to apex)`);
      } else {
        fail++;
        lines.push(`  ✗ ${t.url} → ${status} ${loc || ''}`);
      }
    }
  } catch (e) {
    fail++;
    lines.push(`  ✗ ${t.url} threw: ${e.message}`);
  }
}

console.log(`Redirect / canonicalisation check\n`);
console.log(`Cloudflare auto-handles HTTP→HTTPS and www behaviour based on`);
console.log(`SSL/TLS + Page Rules settings. trailingSlash:'always' in`);
console.log(`astro.config.mjs governs the slash behaviour.\n`);

for (const t of tests) await check(t);

console.log(lines.join('\n'));
console.log(`\nSummary: ${pass} pass · ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
