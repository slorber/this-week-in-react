---
name: twir-email-size
description: Estimate whether a This Week In React (TWIR) issue will be clipped by Gmail (102KB HTML limit) with the bundled calibrated script, and proactively suggest which links to cut. Use in the issue's main session whenever the issue has content (after putting a section in, when reviewing the whole issue, before the final review), never in a section session, and whenever email size, Gmail clipping or truncation, or the link budget comes up.
---

# TWIR email size check (Gmail clipping)

## Why it matters

Gmail clips emails above **102KB of HTML**. The end of the issue (Other, Fun, the footer) then hides behind a "View entire message" link that most readers never click.

The editor copy-pastes the website page into Kit (ConvertKit) to send it. Kit's template, inline styles and tracked links make the email HTML much heavier than the MDX. Each link is rewritten into a long tracked URL that embeds the original URL in base64. **Links are the main driver: one link with its list item markup costs about 650–700 bytes, as much as about 65 words of text.**

## When to run it

The editor wants an advance warning, so he can remove links before sending. **The session that owns the whole issue (the main session, see `twir-issue`) runs the check without being asked:**

- after putting a section or an addition in the issue,
- when reviewing the whole issue,
- before the final review.

**Section sessions and other sub-sessions don't run it**, even when asked to preformat or review their section: estimated without the whole issue, the size means little. They trim to the section's typical size instead (see `twir-editorial-line`).

Always report the result line. When the estimate reaches 95%, propose links to cut (see below).

## How to run it

```bash
# An issue in the repo
node .agents/skills/twir-email-size/scripts/email-size.mjs 302

# Compare with recent issues
node .agents/skills/twir-email-size/scripts/email-size.mjs 302 301 300

# A draft pasted in chat: save it to a temporary file outside the repo first
node .agents/skills/twir-email-size/scripts/email-size.mjs /tmp/302-draft.md
```

Example output:

```
#294: 93 links, 2046 words -> ~103KB (101% of Gmail limit) CLIPPED: cut links | cut ~9 links to reach 95%
  links per section: Intro 6, 💸 Sponsor 3, ⚛️ React 37, 💸 Sponsor 4, 📱 React-Native 33, 🔀 Other 8, 🤭 Fun 2
```

The exit code is 1 when an estimate reaches 95%. A file path works with or without frontmatter, so a raw Google Docs export is fine.

**Estimate the whole issue.** A draft with only some sections underestimates the email. Combine it with the rest of the issue file in the temporary copy, or say that the estimate is partial.

**When the issue is still mostly empty, project it.** Fill each missing section with the previous issue's, and say so: "projected with #302's React and React Native sections". On #303, the skeleton alone gave a meaningless 53%, while the projections gave 95%, 90% and 87% as the draft grew, and the published issue was at 86%.

## Thresholds

| Estimate | Verdict | What to do |
| --- | --- | --- |
| Under 95% | OK | Report the line. |
| 95–100% | At risk | Propose cutting the weakest links: the script says how many to reach 95%. |
| 100% or more | Will be clipped | Links must go: propose the cuts. |

## Picking the links to cut

Propose a concrete list with the section, the item and a one-line reason, weakest first, adding up to at least the number of links the script asks for. The editor decides: never remove anything from the file yourself.

Cheapest wins first:

1. **Merge release series**: several releases of one project become one `→` range link (see "Link budget" in `twir-editorial-line`). This saves one link per extra release, without losing content.
2. **Inline links in comments** that aren't essential. Each one costs a full link.
3. **Items carrying several links**, and recaps.
4. **Minor releases** with little to highlight: patches with only fixes, small libraries. A patch with a new API, even an unstable one, has something to highlight. Age is never a reason to cut a release: if a newer one shipped since, merge them into a range (1.).
5. **Weak items in the longest lists.** React Native is usually the longest list, and Other is trimmed hard anyway.
6. **Items the editorial line filters out**: niche or opinion articles, experiments, conference replays (see "What to filter out" in `twir-editorial-line`).

Never propose cutting the 💸 sponsor blocks or links, the support links of the intro, or the Fun memes. Don't propose cutting headlines: that's the editor's call. Shortening text helps much less (about 65 words per link). Suggest it only for very long comments.

To check a proposal, apply it to a temporary copy of the issue and run the script again.

## The model

```
estimate = K × (T + X × text bytes + links × per-link + blocks × B + images × I)
per-link = 83 + ⌈4/3 × average URL length⌉ + A + 4
```

| Constant | Value | Meaning |
| --- | --- | --- |
| `T` | 18,000 | Kit template |
| `A` | 100 | Anchor attributes and inline styles |
| `B` | 175 | Markup per block (list item or paragraph) |
| `I` | 300 | Markup per image |
| `X` | 1.10 | Text expansion (entities, inline styles) |
| `K` | 1.29 | Calibration scale, fit on #294 |

What gets counted: the body after the frontmatter, with `_support.mdx` inlined, and without `<SubscribeFormEmbed />`, `<!-- truncate -->`, heading ids and the nested 🤖 context sub-items (see `twir-link-context`). Image URLs are not counted as links.

## Calibration data

The model was fit on 2026-10-21, during issue #302, on its only clipped data point: **#294 (93 links including the support links, about 2,050 words) was clipped by Gmail right at the footer.** The editor later confirmed that #271, #257 and #295 were not clipped.

The known outcomes agree with the model: #271 went through at 99.6% and #294 was clipped at 100.7%, so the real limit sits between those two values in the model.

| Issue | Links | Words | Estimate | Known outcome |
| --- | --- | --- | --- | --- |
| #294 | 93 | 2,046 | 100.7% | Clipped at the footer |
| #271 | 82 | 2,073 | 99.6% | Not clipped |
| #257 | 86 | 1,817 | 97.4% | Not clipped |
| #295 | 85 | 2,054 | 96.7% | Not clipped |
| #286 | 88 | 1,645 | 95% | – |
| #297 | 82 | 1,867 | 93% | – |
| #302 | 71 | 1,895 | 89% | – |
| #301 | 78 | 1,482 | 86% | – |
| #300 | 65 | 1,517 | 84% | – |
| #298 | 73 | 1,458 | 83% | – |
| #299 | 70 | 1,485 | 81% | – |

Over the last 100 issues (#203–#302), the median issue has 70 links and 1,350 words. With a 5% margin, the maximum is about **88 links at 1,400 words** and about **80 links at 2,000 words**.

## Improving the calibration

The model is only fit on estimates, not on real email sizes. To make it exact:

1. Get `.eml` files of sent issues (the editor has #294 and #301), copied to a folder the agent can read.
2. Measure the size of their HTML part, once decoded, and record it in the table above.
3. Fit `K`, `T` and `B` to the measured sizes, then update the constants in `scripts/email-size.mjs` and the estimates in the table.

**Never commit the `.eml` files themselves**: this repo is public, and a received email contains the recipient's address and their personal tracking and unsubscribe links. Commit the measured sizes only.

When the editor says whether an issue was clipped, add it to the table: each known outcome makes the model more reliable. As with any rule (see `AGENTS.md`), propose the edit in chat first.
