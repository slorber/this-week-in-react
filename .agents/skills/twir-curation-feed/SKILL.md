---
name: twir-curation-feed
description: Pre-filter a feed of news and links for a This Week In React (TWIR) issue - fetch an Inoreader tag stream (like 📦 Releases), another RSS tag or a pasted batch of links back to the previous issue, read every entry, merge releases into ranges, check past coverage, leave out only the clear cuts, and write one 🚧 line per item with optional 🤖 context, ready to paste into the Doc. Use when asked to process, read, triage or pre-filter a feed, an RSS or Inoreader tag, a batch of releases or a long list of links for an issue.
---

# Pre-filtering a feed

A feed brings dozens of entries a week: releases, posts, announcements. This skill turns it into a short list of draft items for the issue's Google Doc. **Your role is only to pre-filter**: a human filters again afterwards. Leave out only the clear cuts, keep everything else, and mark the doubtful items with 🤔. When unsure between a cut and a 🤔, pick 🤔.

Where it sits in the pipeline:

1. A feed: an Inoreader tag, another RSS tag, a pasted list of links.
2. `twir-curation-feed` (this skill): pre-filter, one line per item.
3. `twir-link-context`: deeper qualification of each kept link, with 🤖 sub-items.
4. The editors: final selection and wording.

The working agreements of `AGENTS.md` apply, chat first in particular. Read every link with `twir-reading-links`, and apply `twir-editorial-line` and `twir-writing-style`.

Calibration: on #308, the 📦 Releases feed gave 13 confident items and 30 🤔 items, and the editor approved that level of filtering.

## Input

- **The Inoreader "📦 Releases" tag**, the editor's feed of GitHub releases and changelogs: `https://www.inoreader.com/stream/user/1005257998/tag/%F0%9F%93%A6%20Releases/view/json?n=1000`
- **Another RSS tag**: use the stream URL the editor gives.
- **A pasted list of links**: skip the fetch (step 1), and apply the other steps.

### The Inoreader tag stream

A public tag stream returns a [JSON Feed](https://www.jsonfeed.org/version/1/). It needs no OAuth and no API key, and has no quota.

- **No pagination**: there is no `next_url`. `n` sets how many items come back, newest first. `n=1000` reached a week back on #308.
- **Check that it goes back far enough**: the oldest item must be older than the previous issue's date. If not, raise `n`.
- Each item has `url`, `title`, `date_published` (ISO 8601, UTC), `content_html` and `authors`.
- **The `title` is often only the tag** (`v16.5.0-canary.75`): take the project from the `url`.
- **`content_html` is not the release notes**: it can be empty or cut. Read the source (step 2).

```bash
curl -s '<stream URL>' | jq -r '.items[] | [.date_published, .url, .title] | @tsv'
```

## Steps

1. **Find the date range.** Open the previous issue's `website/newsletter/<n>/index.mdx`: its frontmatter `date` is `MM-DD-YYYY`. Fetch the entries back to that day, included: the issue goes out in the afternoon (UTC), so entries of that morning may be missing from it. Step 4 catches the ones it featured.
2. **Read every entry in full** (`twir-reading-links`). A release needs its full release notes: the GitHub release `body`, the changelog or the blog post, never the feed's `content_html`. Canaries and nightlies are cut by type (see "Clear cuts"), without reading each one. Name the entries you couldn't read, or only skimmed.
3. **Group and deduplicate.**
   - Several releases of one project become one `→` range that links to the releases index (see "Link budget" in `twir-editorial-line`). When only one release is left to feature, link to it directly.
   - Packages of one monorepo released together (`@scope/core@2.1`, `@scope/react@2.1`) are one item.
   - The same news in several entries (a release and its blog post) is one item: pick the main link as `twir-link-context` says in "Grouping and deduplication".
4. **Check past coverage**: search `website/newsletter/*/index.mdx` for the repo URL and the project name.
   - Leave out what the previous issue already featured.
   - For each project, note the last issue that featured it, and the version. A range starts after that version.
   - Past coverage also tells you if the project is tracked, featured rarely or never (see "Freshness" in `twir-editorial-line`).
5. **Pre-filter** against the editorial line: cut the clear cuts, mark the doubtful items with 🤔, keep the rest (see "Pre-filtering").
6. **Write each item's title** (see "Titles"), pick its section, and add the context when it's useful.
7. **Order** each section (see "Output format").
8. **Run the email size check** (`twir-email-size`) on the whole issue with the kept items. When the issue is still mostly empty, project it with the previous issue's content, and say so. Remove the inline ` \- 🤖 …` context first: it won't be published, and the script counts it.

## Pre-filtering

**Clear cuts** go to the "Still cut" list, never into a section:

- Releases the previous issue already featured.
- Items the editorial line clearly excludes: product news tied to one vendor or a paid plan, the launch of a styled UI library or a boilerplate (see "What we filter out" on the public page).
- Canaries, nightlies, snapshot and other automated prerelease builds.
- Template patches: automated release notes with no content, version bumps, dependency updates only.
- Patches with nothing to highlight: no user-facing change (CI, docs, tests, internal refactors).

**🤔 items** are kept, with a reason. A human will probably drop them, and pre-filtering isn't aggressive. The reason says why the item is doubtful, and why it might still be worth keeping:

- Patches with only fixes, unless there are many, or one fixes something important.
- Small updates of a minor release.
- Early alphas or betas with incremental changes.
- Projects featured very recently, with little new since.
- Projects rarely featured, or never: niche, or not tracked yet.
- Release notes you couldn't read in full, or that are only a list of commits.

**Everything else is kept with confidence**: minor and major releases with highlights, first betas and RCs of a major, a new API (even an unstable one, even in a patch), security fixes, regular releases of the projects we track. Never cut a release, or mark it 🤔, only because of its age (see "Freshness" in `twir-editorial-line`).

## Titles

Follow `twir-writing-style`:

- **Releases get keyword highlights**: `<Name> <version> - <highlights>`, or `<Name> <from> → <to> - <highlights>` for a range. Use the authors' own highlights first, then compress them into short keyword phrases.
- **Drop the "v" and the patch number**, unless the patch is the news: a security fix, a new API, the only release left to feature.
- **A project featured for the first time** gets an objective description instead of keywords: `<Name> - <what it is>`.
- **Section**: pick ⚛️ React, 📱 React Native or 🔀 Other as the public editorial line defines them.

## Output format

Reply in chat with one heading per section, ⚛️ React, then 📱 React Native, then 🔀 Other. Put each section's items in a Markdown code block, ready to paste into the shared Google Doc. Skip a section with no item.

- **One item per line.** No nested sub-items, and no blank lines between items.
- **Every line starts with 🚧**, which marks AI output that still needs review: `- 🚧 <type emoji> [<title>](<url>)`. One space between the emojis, and before the link.
- **Optional context**: add ` \- 🤖 <context>` at the end of the line. It's what the title can't say, or why the link may be relevant: past coverage, who made it, what it powers. Keep it short, one sentence or two, in TWIR style (see "Wording rules" in `twir-writing-style`). Lines without useful context stay title-only.
- **Probable drops**: add ` \- 🤖 🤔 <reason>` instead, for the 🤔 items. The reason says why it's doubtful, and why it might still be worth keeping.
- **Separators**: use ` \- `, like the Google Docs export, both in the title and before the 🤖.
- **Order**: in each section, the confident items first, by impact (see "Ranking by impact" in `twir-writing-style`), following the emoji order of `twir-editorial-line` when the feed has more than 📦 releases. Then the 🤔 items, in the same order.

Examples from #308:

```md
- 🚧 📦 [React Native CSS 4.0 RC \- Browser-like cascade for class, inline and `!important` styles, transforms combined in browser order, `inherits: false` custom properties, `prefers-reduced-motion`](https://github.com/nativewind/react-native-css/releases/tag/4.0.0-rc.1) \- 🤖 The CSS engine behind Nativewind 5. All its breaking changes bring it closer to how browsers apply CSS.
- 🚧 📦 [tRPC 11.32 → 11.35 \- `routerType<AppRouter>()` replaces the `createTRPCClient<AppRouter>()` generic, call options typed from links, per-call `retry`, `useLoadHandles()`](https://github.com/trpc/trpc/releases)
- 🚧 📦 [Re.Pack 5.4.5 \- Dev server devtools endpoints reject cross-origin browser requests](https://github.com/callstack/repack/releases/tag/%40callstack%2Frepack%405.4.5) \- 🤖 🤔 Security hardening of the dev server, no advisory published.
- 🚧 📦 [Vinext 1.4.7 \- App Router parity fixes for intercepting routes, parallel slots and `dynamicParams`, `next/font` and `next/image` fixes](https://github.com/cloudflare/vinext/releases/tag/vinext%401.4.7) \- 🤖 🤔 Fixes only, but many of them. 1.4 was in #303.
```

What they show:

- React Native CSS: a confident item with context. The context says what the title can't: what the project powers, and the theme of its breaking changes.
- tRPC: a range linked to the releases index, title-only since the keywords say it all.
- Re.Pack: a 🤔 item where the patch is the news, so the patch number stays.
- Vinext: a 🤔 item whose reason gives both sides (only fixes, but many) and the past coverage.

### After the sections

1. **Still cut**: the clear cuts, one line each with its reason. Group the series: `Next.js 16.5 canaries: canaries`.
2. **Not read in full**: the entries you couldn't read, or only skimmed, and why.
3. **The email size line** from `twir-email-size`, saying what the projection is based on. From 95%, propose cuts, the 🤔 items first.

**Every entry ends up in exactly one place**: a section line, the "Still cut" list, or the "Not read in full" list. Nothing gets dropped silently.

## What happens next

- The lines go into the Doc. The editors filter them again, and `twir-link-context` can qualify the kept items in depth: it moves the inline 🤖 context into 🤖 sub-items.
- **The 🚧 marker stops the build** of a published issue (no `unlisted: true`): `remarkPluginUnreviewedAgentWork` in `website/docusaurus.config.ts` catches a line that starts with `🚧` followed by an emoji. The editor removes the 🚧 once the item is reviewed.
- **The inline ` \- 🤖 …` context is published if nobody removes it.** The website only strips the nested `🤖 <emoji>` sub-items, and no check catches the inline text once the 🚧 is gone. Whoever removes the 🚧 also deletes the ` \- 🤖 …` part, or rewrites it as the item's comment.
