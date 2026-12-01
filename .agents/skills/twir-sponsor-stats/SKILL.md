---
name: twir-sponsor-stats
description: Measure the real clicks of This Week In React (TWIR) sponsored links and sponsor blocks with the Kit connector - list who clicked each 💸 link, keep only webmail clickers to drop security-scanner clicks, and estimate the real unique clicks with the bundled script. Use when asked for sponsor stats, sponsored link clicks, ad performance, a sponsor report, or how well a placement did.
---

# TWIR sponsor stats (real clicks from Kit)

## Why raw clicks lie

Kit's click counts include **security scanners**: company mail gateways open every link of an email before the reader sees it, so each company inbox can count as a click on every link. On #306, only 13% of The Fastest App's 216 clickers used a webmail address, against 81.5% of the list.

Webmail inboxes (Gmail, Outlook.com, iCloud, Proton…) don't run such scanners. So the skill counts **webmail clickers only**, then scales them back up to the whole list:

```
estimated real unique clicks = webmail clickers ÷ webmail share of the recipients
```

This assumes webmail and company readers click at the same rate. Over the 109 ads of #287–#306, it came out 11% above another scanner filter, counting only clickers who clicked fewer than 10 links of the email: both roughly agree.

## Privacy

Subscriber addresses are personal data. They pass through the agent's context when listing clickers. **Never repeat them in chat, write them to a file, commit them or publish them.** The script prints counts only. Report counts, never names or addresses.

## How to run it

Claude Code only: the script reads the Kit results from this session's transcript (found with `CLAUDE_CODE_SESSION_ID`), so no address is retyped or saved. Run every Kit call in the main session, not in a subagent.

1. **Find the broadcast**: `list_broadcasts` with `status: completed`. The subject starts with `⚛️ This Week In React #<n>`.
2. **Get the links**: `get_link_clicks_for_a_broadcast` with the broadcast id and `per_page: 100`. Follow `end_cursor` while `has_next_page` is true.
3. **Run the script** to match the issue's 💸 placements to Kit's link ids:

   ```bash
   node .agents/skills/twir-sponsor-stats/scripts/sponsor-clicks.mjs 306
   ```

   It prints the `all` filter to use for each ad that has no clicker list yet.
4. **List the clickers of each ad**: `filter_subscribers` with exactly the `all` the script printed, `per_page: 100`, `sort_field: id`, `sort_order: asc`, and `include_total_count: true` on the first page. Follow `end_cursor` until `has_next_page` is false. Add no other condition: a reader who unsubscribed since still clicked, and the script ignores queries with extra conditions.
5. **Run the script again.** It exits with 0 once every ad is complete and prints the table:

   ```
   #306, Kit broadcast 27015199, webmail share of the list: 81.5%

   | Placement | Ad | Kit clickers | Webmail clickers | Webmail % | Estimated real clicks |
   | --- | --- | ---: | ---: | ---: | ---: |
   | Sponsor 1 | Build your own automated debugging work… (sentry.io) | 67 | 35 | 52% | 43 |
   | React link 1 | Nexity (github.com) | 274 | 83 | 30% | 102 |
   | Sponsor 2 | The Fastest App: Benchmark your Android… (thefastest.app) | 216 | 27 | 13% | 33 |
   | React-Native link 1 | build mode (go.posthog.com) | 78 | 54 | 69% | 66 |
   | React-Native link 2 | Bitrise (bitrise.io) | 51 | 24 | 47% | 29 |
   ```

The script reads the placements from `website/newsletter/<n>/index.mdx`. A sponsor block (`## 💸 Sponsor {#sponsorN}`) is one ad with all its links, counted as unique clickers across them. Each `- 💸` list item is one ad, numbered in its section ("React link 1"). An ad "not found in Kit's links" usually means its URL differs between the MDX and the email: find its id in the `get_link_clicks_for_a_broadcast` result and query it by hand.

A typical issue has 5 or 6 ads and 500–800 clickers, so 8–12 `filter_subscribers` calls.

## Reading the results

- **Lead with the estimated real clicks.** Kit's count is what Kit shows, and it's inflated.
- **A low webmail % means scanners inflated the raw count**, typically for ads at the top of the email or with several links. Below 30%, say so.
- **Clicks keep coming for about a week.** For an issue less than 7 days old, give the date and say the numbers will still grow.
- **Compare with the placement benchmarks** below, by placement: the 2nd sponsor block or link of a section gets far fewer clicks than the 1st.

### Placement benchmarks

Median estimated real clicks per placement, over the 109 ads of #287–#306, measured the same way with an 81.2% webmail share:

| Placement | Median | Ads |
| --- | ---: | ---: |
| React link 1 | 218 | 17 |
| Sponsor 1 | 108 | 20 |
| React-Native link 1 | 94 | 20 |
| React link 2 | 78 | 11 |
| Sponsor 2 | 61 | 20 |
| React-Native link 2 | 53 | 20 |

Lingui on #301 was left out: scanners inflated it too much. Update this table when you measure a batch of new issues.

## The webmail share

The script uses a fixed webmail share (`DEFAULT_WEBMAIL_SHARE`), because measuring it takes the whole list, about 400 connector calls. It barely moves:

| Date | Measured on | Subscribers | Webmail share |
| --- | --- | ---: | ---: |
| 2026-04 | Active subscribers (CSV export) | 40,639 | 81.2% |
| 2026-12-01 | #306 recipients | 39,655 | **81.5%** (used) |
| 2026-12-01 | Active subscribers | 39,547 | 81.4% |
| 2026-12-01 | #306 openers | 19,980 | 80.4% |

Measure it again about once a year: export the active subscribers from Kit as CSV, then run the script on it (pass `--share` to try a value without changing the default):

```bash
node .agents/skills/twir-sponsor-stats/scripts/sponsor-clicks.mjs share ~/Downloads/kit-export.csv
```

Keep the export outside the repo and delete it once done: it holds every subscriber's address. Record the new value in the table and in the script.

The webmail domains are in `WEBMAIL_REGEX` in the script. The share and the clicker counts must use the same list, so measure the share again whenever you change it.
