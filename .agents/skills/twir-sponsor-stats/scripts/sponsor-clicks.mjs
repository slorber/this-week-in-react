#!/usr/bin/env node
// Estimates the real unique clicks of each sponsored link of a TWIR issue, from the Kit
// connector results already in this Claude Code session's transcript, or from the Kit API
// with --api and a KIT_API_KEY environment variable.
// Usage: node sponsor-clicks.mjs <issue> [--api] [--broadcast <id>] [--transcript <file.jsonl>] [--share 0.814]
//        node sponsor-clicks.mjs share <kit-export.csv>
// Prints counts only, never email addresses. See ../SKILL.md.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Webmail share of the recipients, measured with WEBMAIL_REGEX (see "The webmail share" in SKILL.md)
const DEFAULT_WEBMAIL_SHARE = 0.814;
// Brand names with any country domain (gmail.com, yahoo.co.uk), and the generic-word ones
// as exact domains, so company subdomains like mail.acme.com or mail.co.de don't match
const WEBMAIL_REGEX =
  /@((gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|proton|protonmail|qq|aol|gmx|yandex|zoho|fastmail)\.([a-z]{2,3}|co\.[a-z]{2}|com\.[a-z]{2})|me\.com|mac\.com|pm\.me|web\.de|mail\.com|mail\.ru|hey\.com|163\.com|126\.com)$/i;

const isWebmail = (email) => WEBMAIL_REGEX.test(email.trim());

function fail(message) {
  console.error(message);
  process.exit(2);
}

function parseArgs(argv) {
  const args = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--transcript") args.transcript = argv[++i];
    else if (argv[i] === "--share") args.share = Number(argv[++i]);
    else if (argv[i] === "--broadcast") args.broadcast = Number(argv[++i]);
    else if (argv[i] === "--api") args.api = true;
    else args.positional.push(argv[i]);
  }
  if (args.share !== undefined && !(Number.isFinite(args.share) && args.share > 0 && args.share <= 1))
    fail("--share must be a number greater than 0 and at most 1, like 0.814");
  if (args.broadcast !== undefined && !Number.isInteger(args.broadcast))
    fail("--broadcast must be a Kit broadcast id");
  return args;
}

// ---------- share <export.csv> ----------

// RFC 4180: a quoted field can hold commas, quotes and line breaks
function parseCsv(text) {
  const records = [];
  let record = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") record.push(cell), (cell = "");
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      record.push(cell), records.push(record), (record = []), (cell = "");
    } else cell += c;
  }
  if (cell || record.length) record.push(cell), records.push(record);
  return records.filter((r) => r.some(Boolean));
}

function computeShare(csvPath) {
  const [header, ...rows] = parseCsv(readFileSync(csvPath, "utf8"));
  const col = header.findIndex((h) => h.toLowerCase().includes("email"));
  if (col === -1) fail(`No email column in ${csvPath}: ${header.join(", ")}`);
  let total = 0;
  let webmail = 0;
  for (const row of rows) {
    const email = row[col];
    if (!email) continue;
    total++;
    if (isWebmail(email)) webmail++;
  }
  console.log(`${total} subscribers, ${webmail} on webmail: share = ${(webmail / total).toFixed(3)}`);
}

// ---------- Issue MDX: the sponsored placements ----------

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

function linkUrls(markdown) {
  const withoutImages = markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, "");
  return [...withoutImages.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
}

function readAds(issue) {
  const file = join(repoRoot, "website/newsletter", String(issue), "index.mdx");
  if (!existsSync(file)) fail(`No issue file: ${file}`);
  const body = readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  const ads = [];
  let section = "Intro";
  let sectionLines = [];
  const flush = () => {
    const text = sectionLines.join("\n");
    const sponsorBlock = section.match(/💸 Sponsor \{#sponsor(\d+)\}/);
    if (sponsorBlock) {
      const urls = [...new Set(linkUrls(text))];
      const bold = text.match(/\*\*\[([^\]]+)\]\(/) ?? text.match(/\[([^\]!][^\]]*)\]\(/);
      if (urls.length)
        ads.push({ placement: `Sponsor ${sponsorBlock[1]}`, name: bold?.[1] ?? "?", urls });
      return;
    }
    const name = section.replace(/\{#[^}]*\}/, "").replace(/^[^\p{L}]+/u, "").trim();
    let n = 0;
    for (const line of sectionLines) {
      if (!/^- 💸 /.test(line)) continue;
      const urls = [...new Set(linkUrls(line))];
      const title = line.match(/\[([^\]]+)\]\(/)?.[1] ?? "?";
      ads.push({
        placement: `${name} link ${++n}`,
        name: title.split(" - ")[0].trim(),
        urls,
      });
    }
  };
  for (const line of body.split("\n")) {
    if (line.startsWith("## ")) {
      flush();
      section = line.slice(3);
      sectionLines = [];
    } else sectionLines.push(line);
  }
  flush();
  return ads;
}

// ---------- Transcript: the Kit results of this session ----------

function findTranscript(explicit) {
  if (explicit) return explicit;
  const id = process.env.CLAUDE_CODE_SESSION_ID;
  if (!id) fail("CLAUDE_CODE_SESSION_ID is not set: pass --transcript <file.jsonl>");
  const projects = join(homedir(), ".claude/projects");
  const matches = readdirSync(projects)
    .map((dir) => join(projects, dir, `${id}.jsonl`))
    .filter(existsSync)
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  if (!matches.length) fail(`No transcript for session ${id} in ${projects}`);
  return matches[0];
}

function resultText(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((part) => part?.text ?? "").join("");
  return "";
}

const onlyKeys = (object, keys) => Object.keys(object ?? {}).every((key) => keys.includes(key));

// The URL ids of a plain "clicked one of these URLs" query, or null for any other query,
// since extra conditions or scopes would change who is listed
function plainClickQueryIds(input) {
  const conditions = input?.all ?? [];
  if (conditions.length !== 1) return null;
  const [clicks] = conditions;
  if (clicks.type !== "clicks" || !onlyKeys(clicks, ["type", "any"])) return null;
  const scopes = clicks.any ?? [];
  const plain = scopes.every(
    (scope) => scope.type === "urls" && onlyKeys(scope, ["type", "ids"]) && scope.ids?.length,
  );
  if (!scopes.length || !plain) return null;
  return [...new Set(scopes.flatMap((scope) => scope.ids))].sort();
}

function readKitResults(transcript) {
  const calls = new Map();
  const subjects = new Map();
  const broadcasts = new Map();
  const queries = new Map();
  for (const line of readFileSync(transcript, "utf8").split("\n")) {
    if (!line) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const content = entry?.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (block.type === "tool_use") calls.set(block.id, block);
      if (block.type !== "tool_result") continue;
      const call = calls.get(block.tool_use_id);
      if (!call) continue;
      let data;
      try {
        data = JSON.parse(resultText(block.content));
      } catch {
        continue;
      }
      for (const b of [...(data.broadcasts ?? []), data.broadcast])
        if (b?.id && typeof b.subject === "string") subjects.set(b.id, b.subject);
      if (call.name.endsWith("get_link_clicks_for_a_broadcast") && data.broadcast?.clicks) {
        // Pages of one broadcast are merged, later results replacing earlier counts
        const broadcast = broadcasts.get(data.broadcast.id) ?? { links: new Map(), lastPage: false };
        for (const link of data.broadcast.clicks) broadcast.links.set(link.id, link);
        if (data.pagination?.has_next_page === false) broadcast.lastPage = true;
        broadcasts.set(data.broadcast.id, broadcast);
      }
      if (call.name.endsWith("filter_subscribers") && Array.isArray(data.subscribers)) {
        const ids = plainClickQueryIds(call.input);
        if (!ids) continue;
        const key = ids.join(",");
        const query = queries.get(key) ?? { ids, emails: new Set(), totalCount: 0, lastPage: false };
        for (const s of data.subscribers) query.emails.add(s.email_address.trim().toLowerCase());
        query.totalCount = Math.max(query.totalCount, data.pagination?.total_count ?? 0);
        if (data.pagination?.has_next_page === false) query.lastPage = true;
        queries.set(key, query);
      }
    }
  }
  return { subjects, broadcasts, queries: [...queries.values()] };
}

const issueSubject = (issue) => new RegExp(`This Week In React #${issue}(?!\\d)`);

const host = (url) => new URL(url).hostname.replace(/^www\./, "");
const normalizeUrl = (url) => url.replace(/&amp;/g, "&").trim();
const withoutQuery = (url) => normalizeUrl(url).replace(/[?#].*$/, "");

function matchKitLinks(ad, links) {
  return ad.urls.flatMap((url) => {
    const exact = links.filter((l) => normalizeUrl(l.url) === normalizeUrl(url));
    if (exact.length) return exact;
    const loose = links.filter((l) => withoutQuery(l.url) === withoutQuery(url));
    return loose.length === 1 ? loose : [];
  });
}

// The issue's broadcast, found by its subject in the list_broadcasts results: a sponsor URL can
// run in several issues, so matching links alone could pick another issue's email
function pickBroadcast(issue, subjects, broadcasts, explicitId) {
  let id = explicitId;
  if (id === undefined) {
    const matches = [...subjects].filter(([, subject]) => issueSubject(issue).test(subject));
    if (!matches.length)
      fail(`No broadcast with "This Week In React #${issue}" in its subject in this session: run list_broadcasts (step 1) or pass --broadcast <id>.`);
    if (matches.length > 1)
      fail(`Several broadcasts are for #${issue} (${matches.map(([b]) => b).join(", ")}): pass --broadcast <id>.`);
    [[id]] = matches;
  }
  if (!broadcasts.has(id)) {
    console.log(`No get_link_clicks_for_a_broadcast result for #${issue}'s broadcast ${id} yet: call it (per_page 100), then run this script again.`);
    process.exit(1);
  }
  return [id, broadcasts.get(id)];
}

// ---------- Kit API (--api) ----------

async function kitApi(path, body) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.kit.com/v4${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        "X-Kit-Api-Key": process.env.KIT_API_KEY,
        Accept: "application/json",
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
    }).catch((error) => ({ ok: false, status: error.cause?.code ?? error.message }));
    if (res.ok) return res.json();
    // Rate limits and network hiccups: retry with a growing delay
    if (attempt >= 5 || res.status === 401 || res.status === 404)
      fail(`Kit API ${path}: ${res.status}${res.status === 401 ? " (check KIT_API_KEY)" : ""}`);
    await new Promise((done) => setTimeout(done, 3000 * attempt));
  }
}

async function apiBroadcastId(issue, explicitId) {
  if (explicitId !== undefined) return explicitId;
  let after;
  do {
    const data = await kitApi(`/broadcasts?status=completed&per_page=20${after ? `&after=${after}` : ""}`);
    const match = data.broadcasts.find((b) => issueSubject(issue).test(b.subject));
    if (match) return match.id;
    after = data.pagination.has_next_page ? data.pagination.end_cursor : null;
  } while (after);
  fail(`No sent Kit broadcast with "This Week In React #${issue}" in its subject: pass --broadcast <id>.`);
}

async function apiLinks(broadcastId) {
  const links = [];
  let after;
  do {
    const data = await kitApi(`/broadcasts/${broadcastId}/clicks?per_page=100${after ? `&after=${after}` : ""}`);
    links.push(...data.broadcast.clicks);
    after = data.pagination.has_next_page ? data.pagination.end_cursor : null;
  } while (after);
  return links;
}

async function apiClickQuery(ids) {
  const emails = new Set();
  let after;
  do {
    const data = await kitApi("/subscribers/filter", {
      all: [{ type: "clicks", any: [{ type: "urls", ids }] }],
      per_page: 1000,
      sort_field: "id",
      sort_order: "asc",
      ...(after && { after }),
    });
    for (const s of data.subscribers) emails.add(s.email_address.trim().toLowerCase());
    after = data.pagination.has_next_page ? data.pagination.end_cursor : null;
  } while (after);
  return { ids, emails, totalCount: emails.size, lastPage: true };
}

async function fromApi(issue, ads, explicitId) {
  if (!process.env.KIT_API_KEY) fail("--api needs a KIT_API_KEY environment variable (a Kit v4 API key).");
  const broadcastId = await apiBroadcastId(issue, explicitId);
  const links = await apiLinks(broadcastId);
  const queries = [];
  for (const ad of ads) {
    const ids = [...new Set(matchKitLinks(ad, links).map((l) => l.id))].sort();
    if (ids.length) queries.push(await apiClickQuery(ids));
  }
  return { broadcastId, links, queries };
}

function fromTranscript(issue, ads, args) {
  const { subjects, broadcasts, queries } = readKitResults(findTranscript(args.transcript));
  const [broadcastId, broadcast] = pickBroadcast(issue, subjects, broadcasts, args.broadcast);
  if (!broadcast.lastPage) {
    console.log(`Broadcast ${broadcastId} has more link pages: follow end_cursor in get_link_clicks_for_a_broadcast, then run this script again.`);
    process.exit(1);
  }
  return { broadcastId, links: [...broadcast.links.values()], queries };
}

// ---------- Report ----------

async function report(issue, args) {
  const share = args.share ?? DEFAULT_WEBMAIL_SHARE;
  const ads = readAds(issue);
  if (!ads.length) fail(`No 💸 sponsor block or link found in #${issue}`);
  const { broadcastId, links, queries } = args.api
    ? await fromApi(issue, ads, args.broadcast)
    : fromTranscript(issue, ads, args);

  console.log(`#${issue}, Kit broadcast ${broadcastId}, webmail share of the list: ${(share * 100).toFixed(1)}%\n`);
  console.log("| Placement | Ad | Kit clickers | Webmail clickers | Webmail % | Estimated real clicks |");
  console.log("| --- | --- | ---: | ---: | ---: | ---: |");
  const todo = [];
  for (const ad of ads) {
    const adLinks = matchKitLinks(ad, links);
    const ids = [...new Set(adLinks.map((l) => l.id))].sort();
    const kitMax = Math.max(0, ...adLinks.map((l) => l.unique_clicks));
    const label = `${ad.name.length > 40 ? `${ad.name.slice(0, 39)}…` : ad.name} (${host(ad.urls[0])})`;
    if (!ids.length) {
      console.log(`| ${ad.placement} | ${label} | not found in Kit's links | | | |`);
      continue;
    }
    const used = queries.filter((q) => q.ids.every((id) => ids.includes(id)));
    const covered = new Set(used.flatMap((q) => q.ids));
    const emails = new Set(used.flatMap((q) => [...q.emails]));
    const complete =
      used.length > 0 &&
      ids.every((id) => covered.has(id)) &&
      used.every((q) => q.lastPage && q.emails.size >= q.totalCount) &&
      emails.size >= kitMax;
    if (!complete) {
      todo.push({ ad, ids });
      console.log(`| ${ad.placement} | ${label} | ${kitMax} | incomplete (${emails.size} listed) | | |`);
      continue;
    }
    const webmail = [...emails].filter(isWebmail).length;
    const pct = Math.round((100 * webmail) / emails.size);
    console.log(
      `| ${ad.placement} | ${label} | ${emails.size} | ${webmail} | ${pct}% | ${Math.round(webmail / share)} |`,
    );
  }
  if (todo.length) {
    console.log("\nStill to list with filter_subscribers (per_page 100, sort_field id, follow end_cursor to the last page):");
    for (const { ad, ids } of todo)
      console.log(`- ${ad.placement} (${ad.name}): all = ${JSON.stringify([{ type: "clicks", any: [{ type: "urls", ids }] }])}`);
    process.exit(1);
  }
}

const args = parseArgs(process.argv.slice(2));
if (args.positional[0] === "share") {
  if (!args.positional[1]) fail("Usage: node sponsor-clicks.mjs share <kit-export.csv>");
  computeShare(args.positional[1]);
} else if (/^\d+$/.test(args.positional[0] ?? "")) {
  await report(Number(args.positional[0]), args);
} else {
  fail("Usage: node sponsor-clicks.mjs <issue> [--api] [--broadcast <id>] [--transcript <file.jsonl>] [--share 0.814]");
}
