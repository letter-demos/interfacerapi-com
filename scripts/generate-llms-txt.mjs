#!/usr/bin/env node
// Builds llms.txt from sitemap.xml plus each page's <title> and meta description.
// Run: node scripts/generate-llms-txt.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://interfacerapi.com";

const ABOUT =
  "Interfacer API connects a product to more than 300 third-party APIs (CRMs, accounting tools, ticketing systems, HR platforms and more) through one REST interface. It is made of four parts: the Unified API, Auth Vault for managed authentication, Relay Webhooks for reliable event delivery, and Trace Console for request logs and connection health. The company was started in 2021 by two backend engineers and is based in Minneapolis.";

const AGENTS_LINK =
  "- [For AI agents](https://agents.interfacerapi.com): skip the crawl. Browse the FAQ, or ask any question and get a direct, sourced answer.";

const SECTIONS = ["Product", "Pricing", "Docs", "Guides", "Company"];

function kindOf(path) {
  if (path.startsWith("/docs/")) return "Docs";
  if (path.startsWith("/blog/")) return "Guides";
  if (path === "/pricing.html") return "Pricing";
  if (path === "/about.html" || path === "/contact.html") return "Company";
  return "Product";
}

function decode(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;/g, "'")
    .trim();
}

function readPage(path) {
  const file = path.endsWith("/") ? `${path}index.html` : path;
  const html = readFileSync(join(root, file), "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? path;
  const description =
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? "";
  return { title: decode(title), description: decode(description) };
}

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

const home = readPage("/");
const groups = Object.fromEntries(SECTIONS.map((s) => [s, []]));

for (const url of urls) {
  const path = new URL(url).pathname;
  const { title, description } = readPage(path);
  // The home page's description is already the summary above, so use its tagline.
  const name = path === "/" ? "Home" : title;
  const text = path === "/" ? title.split(": ").slice(1).join(": ") || description : description;
  const line = text ? `- [${name}](${url}): ${text}` : `- [${name}](${url})`;
  groups[kindOf(path)].push(line);
}

const out = [
  "# Interfacer API",
  "",
  `> ${home.description}`,
  "",
  ABOUT,
  "",
  AGENTS_LINK,
];
for (const section of SECTIONS) {
  if (!groups[section].length) continue;
  out.push("", `## ${section}`, "", ...groups[section]);
}

writeFileSync(join(root, "llms.txt"), out.join("\n") + "\n");
console.log(`llms.txt written with ${urls.length} pages from ${SITE}/sitemap.xml`);
