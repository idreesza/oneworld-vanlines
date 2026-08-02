#!/usr/bin/env node
// Submit URLs to IndexNow (Bing, Yandex, Seznam, etc. — Google does not use it).
//
// Usage (run AFTER a Republish so the submitted pages are actually live):
//   node scripts/indexnow-submit.mjs           # submit URLs with sitemap lastmod within 2 days
//   node scripts/indexnow-submit.mjs --all     # submit every sitemap URL
//   node scripts/indexnow-submit.mjs --days=7  # custom recency window
//
// The key file public/<key>.txt is served at https://oneworldvanlines.net/<key>.txt
// which is how IndexNow verifies ownership.

const HOST = "oneworldvanlines.net";
const KEY = "90b020d444cebdcea8e39d782ff5a3b4";
const SITEMAP = `https://${HOST}/sitemap.xml`;

const args = process.argv.slice(2);
const all = args.includes("--all");
const daysArg = args.find((a) => a.startsWith("--days="));
const days = daysArg ? Number(daysArg.split("=")[1]) : 2;

const res = await fetch(SITEMAP);
if (!res.ok) {
  console.error(`indexnow: failed to fetch ${SITEMAP}: ${res.status} — is the site published?`);
  process.exit(1);
}
const xml = await res.text();
const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)]
  .map((m) => ({ loc: m[1], lastmod: m[2] }));

const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
const urls = entries
  .filter((e) => all || (e.lastmod && new Date(e.lastmod).getTime() >= cutoff))
  .map((e) => e.loc);

if (urls.length === 0) {
  console.log(`indexnow: no URLs with lastmod in the last ${days} day(s); use --all to submit everything.`);
  process.exit(0);
}

const resp = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`indexnow: submitted ${urls.length} URL(s) — HTTP ${resp.status} ${resp.statusText}`);
if (!resp.ok) {
  console.error(await resp.text());
  process.exit(1);
}
