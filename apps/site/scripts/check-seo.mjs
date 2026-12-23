/**
 * Reads every page in the sitemap from a running production server and reports what search
 * engines, link previews and AI assistants would miss. Run it after `next build && next start`:
 *
 *   node scripts/check-seo.mjs [http://localhost:3100]
 */
const host = process.argv[2] ?? "http://localhost:3100";
const site = "https://drapeui.com";
const problems = [];
const report = (where, what) => problems.push(`${where}  ${what}`);

const text = (html, re) =>
  html
    .match(re)?.[1]
    ?.replace(/&amp;/g, "&")
    .replace(/&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"');
const local = (url) => url.replace(site, host);

const get = (path) => fetch(host + path, { redirect: "manual" });

// Files that have to exist.
for (const [path, type] of [
  ["/favicon.ico", "image/"],
  ["/brand/icon.svg", "image/svg"],
  ["/brand/apple-touch-icon.png", "image/png"],
  ["/brand/icon-192.png", "image/png"],
  ["/brand/icon-512.png", "image/png"],
  ["/brand/icon-maskable-512.png", "image/png"],
  ["/manifest.webmanifest", "application/manifest"],
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "application/xml"],
  ["/llms.txt", "text/plain"],
  ["/llms-full.txt", "text/plain"],
]) {
  const res = await get(path);
  if (res.status !== 200) report(path, `status ${res.status}`);
  else if (!res.headers.get("content-type")?.startsWith(type))
    report(path, `served as ${res.headers.get("content-type")}`);
}

const sitemap = await (await get("/sitemap.xml")).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const pictures = new Set(
  [...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]),
);
if (new Set(urls).size !== urls.length) report("/sitemap.xml", "lists a page twice");

const titles = new Map();
const descriptions = new Map();
const same = (map, key, path) => map.set(key, [...(map.get(key) ?? []), path]);

async function check(url) {
  const path = url.slice(site.length) || "/";
  const res = await get(path);
  if (res.status !== 200) return report(path, `status ${res.status}`);
  const html = await res.text();
  const head = html.slice(0, html.indexOf("</head>"));

  const title = text(head, /<title>([^<]*)<\/title>/);
  const description = text(head, /<meta name="description" content="([^"]*)"/);
  const canonical = text(head, /<link rel="canonical" href="([^"]*)"/);
  const og = (name) => text(head, new RegExp(`<meta property="og:${name}" content="([^"]*)"`));

  if (!title) report(path, "no title in the head");
  else {
    same(titles, title, path);
    if ((title.match(/drapeui/g) ?? []).length > 1) report(path, `site name twice: ${title}`);
    if (title.length > 70) report(path, `long title (${title.length}): ${title}`);
  }
  if (!description) report(path, "no description");
  else {
    same(descriptions, description, path);
    if (description.length < 25) report(path, `short description: ${description}`);
  }
  if ((canonical ?? "").replace(/\/$/, "") !== url.replace(/\/$/, ""))
    report(path, `canonical is ${canonical}`);
  if (/<meta name="robots"[^>]*noindex/.test(html)) report(path, "in the sitemap but noindex");
  for (const name of ["title", "description", "url", "image", "image:alt", "site_name", "type"])
    if (!og(name)) report(path, `no og:${name}`);
  if (og("url") && og("url").replace(/\/$/, "") !== url.replace(/\/$/, ""))
    report(path, `og:url is ${og("url")}`);
  if (og("image")) pictures.add(og("image"));
  if (!/<meta name="twitter:card" content="summary_large_image"/.test(head))
    report(path, "no large twitter card");
  if (!/<html[^>]* lang="en"/.test(html)) report(path, "no lang");
  if (!/<h1[\s>]/.test(html)) report(path, "no h1");

  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  if (!ld.length) report(path, "no structured data");
  for (const [, json] of ld) {
    try {
      const data = JSON.parse(json);
      if (data["@context"] !== "https://schema.org") report(path, "structured data has no context");
    } catch {
      report(path, "structured data is not valid JSON");
    }
  }
  const noAlt = (html.match(/<img(?![^>]*\balt=)[^>]*>/g) ?? []).length;
  if (noAlt) report(path, `${noAlt} images without alt`);
}

const each = async (list, fn, workers = 6) => {
  const queue = [...list];
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (queue.length) await fn(queue.shift());
    }),
  );
};

await each(urls, check);
await each(pictures, async (url) => {
  const res = await fetch(local(url), { method: "HEAD" });
  if (res.status !== 200) report(url, `picture status ${res.status}`);
});
for (const [title, paths] of titles)
  if (paths.length > 1) report(paths.join(", "), `same title: ${title}`);
for (const [description, paths] of descriptions)
  if (paths.length > 1) report(paths.join(", "), `same description: ${description}`);

const missing = await get("/this-page-does-not-exist");
if (missing.status !== 404) report("/this-page-does-not-exist", `status ${missing.status}`);
else if (!/noindex/.test(await missing.text())) report("404 page", "can be indexed");

// Every page llms.txt points to has to be a page we list. Files for agents only have to exist.
const known = new Set(urls.map((u) => u.replace(/\/$/, "")));
for (const file of ["/llms.txt", "/llms-full.txt"])
  for (const [, url] of (await (await get(file)).text()).matchAll(
    /\]\((https:\/\/drapeui\.com[^)#]*)/g,
  ))
    if (/\.com\/(\.well-known|mcp)\//.test(url)) {
      const { status } = await fetch(local(url));
      if (status !== 200) report(file, `links to ${url}, status ${status}`);
    } else if (!known.has(url.replace(/\/$/, "")) && !url.endsWith(".txt"))
      report(file, `links to ${url}`);

console.log(`${urls.length} pages, ${pictures.size} pictures, ${problems.length} problems`);
for (const p of problems) console.log(`  ${p}`);
process.exitCode = problems.length ? 1 : 0;
