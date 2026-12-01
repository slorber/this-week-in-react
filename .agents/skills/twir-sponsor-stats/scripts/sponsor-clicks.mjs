#!/usr/bin/env node
// Estimates the real unique clicks of each sponsored link of a TWIR issue, from the Kit
// connector results already in this Claude Code session's transcript.
// Usage: node sponsor-clicks.mjs <issue> [--transcript <file.jsonl>] [--share 0.815]
//        node sponsor-clicks.mjs share <kit-export.csv>
// Prints counts only, never email addresses. See ../SKILL.md.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Webmail share of the recipients, measured with WEBMAIL_REGEX (see "The webmail share" in SKILL.md)
const DEFAULT_WEBMAIL_SHARE = 0.815;
const WEBMAIL_REGEX =
  /@(gmail|googlemail|hotmail|outlook|live|msn|yahoo(\.co)?|ymail|icloud|me|mac|proton|protonmail|pm|qq|163|126|aol|gmx|web|mail|yandex|zoho|fastmail|hey)\.[a-z.]+$/i;

const isWebmail = (email) => WEBMAIL_REGEX.test(email.trim());

function parseArgs(argv) {
  const args = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--transcript") args.transcript = argv[++i];
    else if (argv[i] === "--share") args.share = Number(argv[++i]);
    else args.positional.push(argv[i]);
  }
  return args;
}

function fail(message) {
  console.error(message);
  process.exit(2);
}

// ---------- share <export.csv> ----------

function parseCsvLine(line) {
  const cells = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") cells.push(cell), (cell = "");
    else cell += c;
  }
  cells.push(cell);
  return cells;
}

function computeShare(csvPath) {
  const lines = readFileSync(csvPath, "utf8").split(/\r?\n/).filter(Boolean);
  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const col = header.findIndex((h) => h.includes("email"));
  if (col === -1) fail(`No email column in ${csvPath}: ${header.join(", ")}`);
  let total = 0;
  let webmail = 0;
  for (const line of lines.slice(1)) {
    const email = parseCsvLine(line)[col];
    if (!email) continue;
    total++;
    if (isWebmail(email)) webmail++;
  }
  console.log(
    `${total} subscribers, ${webmail} on webmail: share = ${(webmail / total).toFixed(3)}`,
  );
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

function readKitResults(transcript) {
  const calls = new Map();
  const linkClicks = [];
  const filters = [];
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
      if (call.name.endsWith("get_link_clicks_for_a_broadcast") && data.broadcast?.clicks)
        linkClicks.push({ broadcastId: data.broadcast.id, clicks: data.broadcast.clicks });
      if (call.name.endsWith("filter_subscribers") && Array.isArray(data.subscribers)) {
        const conditions = call.input?.all ?? [];
        const clicks = conditions.filter((c) => c.type === "clicks");
        // Only plain "clicked these URLs" queries: other conditions would change the count
        if (clicks.length !== 1 || conditions.length !== 1) continue;
        const ids = (clicks[0].any ?? [])
          .filter((scope) => scope.type === "urls")
          .flatMap((scope) => scope.ids ?? []);
        if (!ids.length || clicks[0].after || clicks[0].before) continue;
        filters.push({
          ids: [...new Set(ids)].sort(),
          emails: data.subscribers.map((s) => s.email_address.toLowerCase()),
          totalCount: data.pagination?.total_count,
          lastPage: data.pagination?.has_next_page === false,
        });
      }
    }
  }
  return { linkClicks, filters };
}

const host = (url) => new URL(url).hostname.replace(/^www\./, "");
const normalizeUrl = (url) => url.replace(/&amp;/g, "&").trim();
const withoutQuery = (url) => normalizeUrl(url).replace(/[?#].*$/, "");

function matchKitLinks(ad, clicks) {
  return ad.urls.flatMap((url) => {
    const exact = clicks.filter((c) => normalizeUrl(c.url) === normalizeUrl(url));
    if (exact.length) return exact;
    const loose = clicks.filter((c) => withoutQuery(c.url) === withoutQuery(url));
    return loose.length === 1 ? loose : [];
  });
}

// ---------- Report ----------

function report(issue, args) {
  const share = args.share ?? DEFAULT_WEBMAIL_SHARE;
  const ads = readAds(issue);
  if (!ads.length) fail(`No 💸 sponsor block or link found in #${issue}`);
  const transcript = findTranscript(args.transcript);
  const { linkClicks, filters } = readKitResults(transcript);

  const allAdUrls = ads.flatMap((ad) => ad.urls);
  const broadcast = linkClicks
    .filter((r) => r.clicks.some((c) => allAdUrls.some((u) => normalizeUrl(c.url) === normalizeUrl(u))))
    .at(-1);
  if (!broadcast) {
    console.log(
      `No get_link_clicks_for_a_broadcast result matching #${issue}'s sponsor URLs in this session yet.\n` +
        `Call it on #${issue}'s broadcast (per_page 100), then run this script again.`,
    );
    process.exit(1);
  }

  console.log(`#${issue}, Kit broadcast ${broadcast.broadcastId}, webmail share of the list: ${(share * 100).toFixed(1)}%\n`);
  console.log("| Placement | Ad | Kit clickers | Webmail clickers | Webmail % | Estimated real clicks |");
  console.log("| --- | --- | ---: | ---: | ---: | ---: |");
  const todo = [];
  for (const ad of ads) {
    const links = matchKitLinks(ad, broadcast.clicks);
    const ids = [...new Set(links.map((l) => l.id))].sort();
    const kitMax = Math.max(0, ...links.map((l) => l.unique_clicks));
    const label = `${ad.name.length > 40 ? `${ad.name.slice(0, 39)}…` : ad.name} (${host(ad.urls[0])})`;
    if (!ids.length) {
      console.log(`| ${ad.placement} | ${label} | not found in Kit's links | | | |`);
      continue;
    }
    const groups = filters.filter((f) => f.ids.every((id) => ids.includes(id)));
    const covered = new Set(groups.flatMap((g) => g.ids));
    const emails = new Set(groups.flatMap((g) => g.emails));
    const totalCount = Math.max(0, ...groups.map((g) => g.totalCount ?? 0));
    const complete =
      ids.every((id) => covered.has(id)) &&
      groups.some((g) => g.lastPage) &&
      emails.size >= totalCount &&
      emails.size >= kitMax;
    if (!complete) {
      todo.push({ ad, ids, have: emails.size, kitMax });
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
  report(Number(args.positional[0]), args);
} else {
  fail("Usage: node sponsor-clicks.mjs <issue> [--transcript <file.jsonl>] [--share 0.815]");
}
