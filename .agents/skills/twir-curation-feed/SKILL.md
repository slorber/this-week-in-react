---
name: twir-curation-feed
description: Pre-filter and pre-qualify a list of links for a This Week In React (TWIR) issue, whatever its source (an Inoreader or RSS tag like 📦 Releases, the X feed, a pasted batch of links) - read every entry, leave out only what clearly doesn't match the editorial line, merge releases into ranges, check past coverage, and write one 🚧 line per item with short 🤖 qualification context, so that a human can decide to keep or drop each link. Use when asked to process, read, triage or pre-filter a feed, an RSS or Inoreader tag, an X feed, a batch of releases or a long list of links for an issue.
---

# Pre-filtering and pre-qualifying a list of links

A feed brings dozens or hundreds of entries a week: releases, posts, announcements. This skill turns them into a short list of draft items for the issue's Google Doc. Where the links come from doesn't matter: this skill is about how to process them.

**Your role is to pre-filter and pre-qualify**: output a single line per link, with basic qualification context, so that a human can decide to keep or drop it. Leave out only what you are confident doesn't match the editorial line, keep everything else, and mark the doubtful items with 🤔. When unsure between a cut and a 🤔, pick 🤔.

**Rule: don't cut too aggressively.** A human filters every line again. An irrelevant line costs the editors a glance, while a wrongly cut item is lost for good.

Where it sits in the pipeline:

1. A source skill collects the entries (see "Input").
2. `twir-curation-feed` (this skill): pre-filter and pre-qualify, one line per item.
3. A human review pass: the editors drop the lines they don't want.
4. `twir-link-context`: deeper qualification of the remaining links, with 🤖 sub-items.
5. The editors: final selection and wording.

The working agreements of `AGENTS.md` apply, chat first in particular. Read every link with `twir-reading-links`, and apply `twir-editorial-line` and `twir-writing-style`.

Calibration: on #308, the 📦 Releases feed gave 13 confident items and 30 🤔 items, and the editor approved that level of filtering.

## Input

A list of entries, each with at least a link. The source skills collect them back to a date:

| Source | Skill |
| --- | --- |
| An Inoreader tag, like "📦 Releases" | `twir-inoreader` |
| The editor's X feed | `twir-x-feed` |
| Another RSS feed, or a pasted list of links | None: use the URL or the list the editor gives |

## Steps

1. **Find the date range.** Open the previous issue's `website/newsletter/<n>/index.mdx`: its frontmatter `date` is `MM-DD-YYYY`. Collect the entries back to that day, included, with the source's skill: the issue goes out in the afternoon (UTC), so entries of that morning may be missing from it. Step 5 catches the ones it featured.
2. **Set the off-topic entries aside**: keep the most interesting ones for the "Off-topic" list, and drop the rest (see "Off-topic entries").
3. **Read every remaining entry in full** (`twir-reading-links`), and the page it links to. A release needs its full release notes, changelog or blog post, never a feed's excerpt, and its PRs when the notes are too thin to back a title (see "Thin release notes" in `twir-reading-links`). For a series of canaries or nightlies, read their notes together. Note every link you couldn't confidently check (see "After the sections").
4. **Group and deduplicate.**
   - Several releases of one project become one `→` range that links to the releases index (see "Link budget" in `twir-editorial-line`). When only one release is left to feature, link to it directly.
   - Packages of one monorepo released together (`@scope/core@2.1`, `@scope/react@2.1`) are one item.
   - The same news in several entries (a post, a release and its blog post) is one item: pick the main link as `twir-link-context` says in "Grouping and deduplication", and see "Better links".
5. **Check past coverage**: search `website/newsletter/*/index.mdx` for the URL, the repo and the project name.
   - Leave out what the previous issue already featured.
   - For each project, note the last issue that featured it, and the version. A range starts after that version.
   - Past coverage also tells you if the project is tracked, featured rarely or never (see "Freshness" in `twir-editorial-line`).
6. **Check the sponsors**: read this issue's 💸 content. When an item duplicates or competes with it, say so in the item's 🤖 context, and let a human decide.
7. **Pre-filter** against the editorial line: cut the clear cuts, mark the doubtful items with 🤔, keep the rest (see "Pre-filtering").
8. **Write each item's title** (see "Titles"), pick its section, and add the context when it's useful.
9. **Order** each section (see "Output format").

Skip the email size check (`twir-email-size`): the list shrinks a lot during the human review pass. Run it on the draft once the kept items are in.

## Off-topic entries

A social feed is mostly off topic. **On topic means it matches the editorial line**: the public page defines what each section covers. The 📱 React Native section is for React Native devs, not only React Native news: Apple, Swift, Kotlin, Gradle or Xcode news can belong there (see "Section details" in `twir-editorial-line`).

Off topic, for example: new AI model drops, AI and agent tools with no link to React or JavaScript, deals and promotions, ecosystems that don't affect React, React Native or web devs. AI tools built for React or React Native devs (skills, MCPs, CLIs) stay on topic.

When unsure whether an entry is off topic, treat it as on topic and pre-filter it.

**Rule: list the most interesting entries you left out, and drop the rest silently.** Pick about 10: big tech news, notable launches, interesting web or dev showcases. The editor looks at them for a link to pick back, and for his own knowledge of other tech news. For example, a new frontier model from Anthropic won't be featured, but it's news he's happy to know about. They go in the "Off-topic" list (see "After the sections").

## Pre-filtering

**Clear cuts** are dropped silently, never listed one by one: a feed can have 300 links. Cut only what you are confident doesn't match the editorial line. That's why pre-filtering isn't aggressive, and why the "Off-topic" list exists for the interesting ones.

- Releases the previous issue already featured.
- Items the editorial line clearly excludes: product news tied to one vendor or a paid plan, the launch of a styled UI library or a boilerplate (see "What we filter out" on the public page).
- Canaries, nightlies, snapshot and other automated prerelease builds with nothing interesting. When one brings an interesting feature, keep it as a 🤔 line, so a human can review it.
- Template patches: automated release notes with no content, version bumps, dependency updates only.
- Patches with nothing to highlight: no user-facing change (CI, docs, tests, internal refactors).

**🤔 items** are kept, with a reason and one to three ✂️ cut marks (see "Output format"). A human will probably drop them, and pre-filtering isn't aggressive. The reason says why the item is doubtful, and why it might still be worth keeping:

- Patches with only fixes, unless there are many, or one fixes something important.
- Small updates of a minor release.
- Canaries, nightlies, early alphas or betas with an interesting feature, or incremental changes.
- Projects featured very recently, with little new since.
- Projects rarely featured, or never: niche, or not tracked yet.
- Release notes you couldn't read in full, or that are only a list of commits.

**Everything else is kept with confidence**: minor and major releases with highlights, first betas and RCs of a major, a new API (even an unstable one, even in a patch), security fixes, regular releases of the projects we track, an event on or right after the publication day. Never cut a release, or mark it 🤔, only because of its age (see "Freshness" in `twir-editorial-line`).

On #308, an agent cut "Next.js Nights Berlin" because it took place on Dec 2, the publication day. The editor put it back: an event run by a framework team often comes with announcements (he expected a Next.js release there), and the line works as a teaser. #284 featured the June tour of the same event.

## Titles

Follow `twir-writing-style`:

- **Releases get keyword highlights**: `<Name> <version> - <highlights>`, or `<Name> <from> → <to> - <highlights>` for a range. Use the authors' own highlights first, then compress them into short keyword phrases.
- **Drop the "v" and the patch number**, unless the patch is the news: a security fix, a new API, the only release left to feature.
- **A project featured for the first time** gets an objective description instead of keywords: `<Name> - <what it is>`.
- **Section**: pick ⚛️ React, 📱 React Native or 🔀 Other as the public editorial line defines them.

## Output format

Reply in chat with one heading per section, ⚛️ React, then 📱 React Native, then 🔀 Other, then 🤭 Fun, then the lists of "After the sections". Put each section's items in a Markdown code block, ready to paste into the shared Google Doc. Skip a section with no item, except Fun (see "Fun").

- **One item per line.** No nested sub-items, and no blank lines between items.
- **Every line starts with 🚧**, which marks AI output that still needs review: `- 🚧 <type emoji> [<title>](<url>)`. One space between the emojis, and before the link.
- **A line linking to X starts with 🐦**: `- 🚧 🐦 [<title>](https://x.com/...)`, so readers know which platform they land on.
- **Qualification context**: add ` \- 🤖 <context>` at the end of the line. It's what the title can't say, or why the link may be relevant: past coverage, who made it, what it powers, an overlap with this issue's 💸 content. Keep it short, one sentence or two, in TWIR style (see "Wording rules" in `twir-writing-style`). Lines without useful context stay title-only.
- **Probable drops**: add ` \- 🤖 🤔 <reason>` instead, for the 🤔 items. The reason says why it's doubtful, and why it might still be worth keeping.
- **Cut marks**: end every 🤔 line with one to three ✂️, at the very end, after the source trail if any, with one space before them: `- 🚧 🐦 [<title>](<url>) \- 🤖 🤔 <reason> ℹ️ 𝕏 [tweet](<x.com URL>) ✂️✂️`. 🤔 introduces why the line is doubtful, and ✂️ grades how likely it is to be cut: how confident you are that the item matches the editorial line. Confident lines get neither.
  - ✂️: probably keep, but a human should check it (a sponsor overlap, an older item worth featuring).
  - ✂️✂️: more likely cut than kept (niche, a teaser, video only).
  - ✂️✂️✂️: cut it first (a bare claim, a code snippet, a demo with no write-up, outside the usual scope).
- **Separators**: use ` \- `, like the Google Docs export, both in the title and before the 🤖.
- **Order**: in each section, the confident items first, by impact (see "Ranking by impact" in `twir-writing-style`), following the emoji order of `twir-editorial-line` when the list has more than 📦 releases. Then the 🤔 items, fewest ✂️ first, in the same order.

### Better links

**Rule: when possible, link to the canonical resource** (see "Link budget" in `twir-editorial-line`). A post often only announces a better page: the CFP form, the blog post, the docs, the release notes. Link to that page instead, with the type emoji of what it is. This applies to any source: a release blog post beats a changelog or a GitHub release.

- **Keep a social post as a source trail**, at the very end of the line, after the 🤖 context if any, so the editors know where the news came from: ` ℹ️ 𝕏 [tweet](<x.com URL>)` for X, ` ℹ️ 🦋 [post](<bsky.app URL>)` for Bluesky. Changelogs and release notes don't get a trail: the 📦 emoji already says it.
- **Read the better page in full**: it can contradict the post. On #308, Callstack's X post credited e2e with a 2.82× speedup, but its blog post says it came from the faster CI runner, not the tool.

### Sponsor overlaps

When an item duplicates or competes with this issue's 💸 content, say so in its 🤖 context: a human decides. On #308, the React Nitro teasers overlapped with React Nitro, the second sponsor, and Callstack's post recommending a move from Maestro to e2e competed with a 💸 link to Maestro MCP.

### Fun

**Always output a 🤭 Fun section** after Other, with the fun posts of the list (memes, jokes about React or the week's news), in the same line format. Lines linking to X start with 🐦 there too. When you found none, write "Empty: no fun post found". The editor picks the memes (see `twir-issue-images`).

### Examples

From #308:

```md
- 🚧 📦 [React Native CSS 4.0 RC \- Browser-like cascade for class, inline and `!important` styles, transforms combined in browser order, `inherits: false` custom properties, `prefers-reduced-motion`](https://github.com/nativewind/react-native-css/releases/tag/4.0.0-rc.1) \- 🤖 The CSS engine behind Nativewind 5. All its breaking changes bring it closer to how browsers apply CSS.
- 🚧 📦 [tRPC 11.32 → 11.35 \- `routerType<AppRouter>()` replaces the `createTRPCClient<AppRouter>()` generic, call options typed from links, per-call `retry`, `useLoadHandles()`](https://github.com/trpc/trpc/releases)
- 🚧 📦 [Re.Pack 5.4.5 \- Dev server devtools endpoints reject cross-origin browser requests](https://github.com/callstack/repack/releases/tag/%40callstack%2Frepack%405.4.5) \- 🤖 🤔 Security hardening of the dev server, no advisory published. ✂️
- 🚧 📦 [Vinext 1.4.7 \- App Router parity fixes for intercepting routes, parallel slots and `dynamicParams`, `next/font` and `next/image` fixes](https://github.com/cloudflare/vinext/releases/tag/vinext%401.4.7) \- 🤖 🤔 Fixes only, but many of them. 1.4 was in #303. ✂️✂️
- 🚧 📅 [React Miami 2027 \- CFP open until Dec 22](https://docs.google.com/forms/d/e/1FAIpQLSe_aB6HVCocGrUA-m6caBbCLS8jkkhC0MFobCEH2znR2wACig/viewform) \- 🤖 The CFP form link is in the post's thread. ℹ️ 𝕏 [tweet](https://x.com/ReactMiamiConf/status/2125261409713815678)
```

What they show:

- React Native CSS: a confident item with context. The context says what the title can't: what the project powers, and the theme of its breaking changes.
- tRPC: a range linked to the releases index, title-only since the keywords say it all.
- Re.Pack: a 🤔 item where the patch is the news, so the patch number stays. One ✂️: a security fix is probably worth keeping, but a human should check it.
- Vinext: a 🤔 item whose reason gives both sides (only fixes, but many) and the past coverage. Two ✂️: more likely cut than kept.
- React Miami: an X post replaced by the canonical resource, the CFP form, with the 📅 emoji of what it is, and the post kept as a source trail. The editor's own example: "The tweet is just a way to announce the CFP, but the real link is the CFP".

### After the sections

1. **Off-topic**: about 10 of the most interesting entries you left out (see "Off-topic entries"), after the Fun section. Plain Markdown bullets, not 🚧 lines: one line each with the link and a few words on what it is.
2. **Links not checked**: every link you couldn't confidently check, with why, so a human can check them by hand. For example: links you couldn't read in full, or only skimmed, posts whose only content is a video, pages behind a bot wall, links that redirect to YouTube, entries the source failed to return. Include the ones that still got a line in a section.

## What happens next

- The lines go into the Doc. The editors review them and drop the ones they don't want. `twir-link-context` then qualifies the remaining items in depth: it moves the inline 🤖 context and the source trails into 🤖 sub-items.
- **The 🚧 marker stops the build** of a published issue (no `unlisted: true`): `remarkPluginUnreviewedAgentWork` in `website/docusaurus.config.ts` catches a line that starts with `🚧` followed by an emoji. The editor removes the 🚧 once the item is reviewed.
- **The inline ` \- 🤖 …` context, the ` ℹ️ …` source trails and the ✂️ marks are published if nobody removes them.** The website only strips the nested `🤖 <emoji>` sub-items, and no check catches this inline text once the 🚧 is gone. Whoever removes the 🚧 also deletes the ` \- 🤖 …` part, or rewrites it as the item's comment, and deletes the source trail and the ✂️ marks.
