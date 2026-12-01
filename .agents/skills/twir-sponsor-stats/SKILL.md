---
name: twir-sponsor-stats
description: Measure the real clicks of This Week In React (TWIR) sponsored links and sponsor blocks with the Kit connector or an optional Kit API key - list who clicked each 💸 link, keep only webmail clickers to drop security-scanner clicks, and estimate the real unique clicks with the bundled script. Use when asked for sponsor stats, sponsored link clicks, ad performance, a sponsor report, or how well a placement did.
---

# TWIR sponsor stats (real clicks from Kit)

## Why raw clicks lie

Kit's click counts include **security scanners**: company mail gateways open every link of an email before the reader sees it, so each company inbox can count as a click on every link. For some ads, only a small share of the clickers use a webmail address, while most of the list does.

Webmail inboxes (Gmail, Outlook.com, iCloud, Proton…) don't run such scanners. So the skill counts **webmail clickers only**, then scales them back up to the whole list:

```
estimated real unique clicks = webmail clickers ÷ webmail share of the recipients
```

This assumes webmail and company readers click at the same rate. It roughly agrees with another scanner filter, counting only clickers who clicked fewer than 10 links of the email.

## Keep the numbers private

This repo is public. **Never commit sponsor stats**: no clicks, rates, rankings or benchmarks of any ad or placement, in this skill, an issue, a commit message or a pull request. Give them in chat only.

## Privacy

Subscriber addresses are personal data. With the connector, they pass through the agent's context when listing clickers. With an API key, they stay inside the script. **Never repeat them in chat, copy them to another file, commit them or publish them.** The script prints counts only. Report counts, never names or addresses.

Like every tool result, the Kit connector results are saved in the session transcript on the editor's machine (`~/.claude/projects/`), which is where the script reads them. Treat that file as sensitive: never share or upload it. Claude Code deletes old transcripts after a while (the `cleanupPeriodDays` setting). To remove them sooner, delete the session.

## Choosing the path

1. **Kit API key (preferred).** Check for it without printing it: `[ -n "$KIT_API_KEY" ]`. If it's set, use it (next section).
2. **No key, or the API refuses it:** don't fall back silently. Suggest adding a key, and say what the connector costs instead: about 10 calls per 1,000 clickers, with every clicker's address passing through the chat. Use the connector only once the editor confirms.
3. **No key and no Kit connector** (no Kit tools in the session, or the connector isn't signed in): stop, and suggest adding an API key or connecting the Kit connector.

To add a key: create a Kit v4 API key in Kit's developer settings, add `export KIT_API_KEY="…"` to the shell config, then start a new session. **The key is personal**: it lives in the editor's shell config, never in the repo or the chat.

## With a Kit API key

One command does everything: it finds the broadcast, lists the clickers of every ad through the API and prints the table. No address reaches the chat, and it works whatever the number of clickers.

```bash
node .agents/skills/twir-sponsor-stats/scripts/sponsor-clicks.mjs 306 --api
```

**Behind the Claude Code sandbox**, Node's `fetch` ignores the proxy: add `NODE_USE_ENV_PROXY=1` and allow `api.kit.com`.

## With the Kit connector (fallback)

Claude Code only: the script reads the Kit results from this session's transcript (found with `CLAUDE_CODE_SESSION_ID`), so no address is retyped or copied. Run every Kit call in the main session, not in a subagent.

1. **Find the broadcast**: `list_broadcasts` with `status: completed`. The subject starts with `⚛️ This Week In React #<n>`.
2. **Get the links**: `get_link_clicks_for_a_broadcast` with the broadcast id and `per_page: 100`. Follow `end_cursor` while `has_next_page` is true.
3. **Run the script** to match the issue's 💸 placements to Kit's link ids:

   ```bash
   node .agents/skills/twir-sponsor-stats/scripts/sponsor-clicks.mjs 306
   ```

   It prints the `all` filter to use for each ad that has no clicker list yet. It finds the issue's broadcast by its subject in the `list_broadcasts` result of step 1. If it can't, pass `--broadcast <id>`.
4. **List the clickers of each ad**: `filter_subscribers` with exactly the `all` the script printed, `per_page: 100`, `sort_field: id`, `sort_order: asc`, and `include_total_count: true` on the first page. Follow `end_cursor` until `has_next_page` is false. Add no other condition: a reader who unsubscribed since still clicked, and the script ignores queries with extra conditions.
5. **Run the script again.** It exits with 0 once every ad is complete and prints the table (made-up values):

   ```
   #400, Kit broadcast 12345678, webmail share of the list: 81.4%

   | Placement | Ad | Kit clickers | Webmail clickers | Webmail % | Estimated real clicks |
   | --- | --- | ---: | ---: | ---: | ---: |
   | Sponsor 1 | Ship faster with Acme (acme.dev) | 120 | 60 | 50% | 74 |
   | React link 1 | Widget - A React widget library (github.com) | 200 | 50 | 25% | 61 |
   ```

The script reads the placements from `website/newsletter/<n>/index.mdx`. A sponsor block (`## 💸 Sponsor {#sponsorN}`) is one ad with all its links, counted as unique clickers across them. Each `- 💸` list item is one ad, numbered in its section ("React link 1"). An ad "not found in Kit's links" usually means its URL differs between the MDX and the email: find its id in the `get_link_clicks_for_a_broadcast` result and query it by hand.

Each `filter_subscribers` call returns 100 clickers, so a whole issue usually takes about 10 calls.

## Reading the results

- **Lead with the estimated real clicks.** Kit's count is what Kit shows, and it's inflated.
- **A low webmail % means scanners inflated the raw count.** Below 30%, say so.
- **Clicks keep coming for about a week.** For an issue less than 7 days old, give the date and say the numbers will still grow.
- **Compare an ad with the same placement in other issues**, not with other placements.

## The webmail share

The script uses a fixed webmail share (`DEFAULT_WEBMAIL_SHARE`), because measuring it takes the whole list, about 400 connector calls. It barely moves:

| Date | Measured on | Webmail share |
| --- | --- | ---: |
| 2026-04 | Active subscribers (CSV export, older domain list) | 81.2% |
| 2026-12-01 | #306 recipients | 81.4% |
| 2026-12-01 | #307 recipients | 81.4% |
| 2026-12-01 | Active subscribers | **81.4%** (used) |

Measure it again about once a year: export the active subscribers from Kit as CSV, then run the script on it (pass `--share` to try a value without changing the default):

```bash
node .agents/skills/twir-sponsor-stats/scripts/sponsor-clicks.mjs share ~/Downloads/kit-export.csv
```

Keep the export outside the repo and delete it once done: it holds every subscriber's address. Record the new value in the table and in the script.

The webmail domains are in `WEBMAIL_REGEX` in the script. The share and the clicker counts must use the same list, so measure the share again whenever you change it.
