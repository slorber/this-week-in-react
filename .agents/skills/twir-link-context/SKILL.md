---
name: twir-link-context
description: Pre-contextualize raw links for a This Week In React (TWIR) draft - group and deduplicate a messy list of links, then turn each group into a 🚧 draft item line followed by 🤖 context sub-items (verdict, section, score, AI slop score, comment ideas, past coverage, warnings, sources) that editors use to finalize each item fast, and delimited blocks into 🚧 headline drafts. Use when given raw links, a messy draft section or a Google Doc draft to pre-contextualize, group, deduplicate, annotate or prepare for the editors.
---

# Pre-contextualizing links

The editors collect raw links in the issue's Google Doc draft. Google Docs can't attach structured data to a link, and comments are awkward for it, so the context goes in **nested list items under each link**, all starting with `🤖`. Each item you prepare also starts with `🚧`, the mark of AI work in progress: editors read the sub-items, finalize the top line, and remove the `🚧`. The website strips the 🤖 sub-items, so they can stay in the draft until publication.

The working agreements of `AGENTS.md` apply. Read every link in full (`twir-reading-links`), and apply `twir-editorial-line` and `twir-writing-style`.

## Input

Expect a mess: bare URLs, blank lines, several URLs on one line or joined with `+` across lines, short hints before a link ("action sheet v11", "crnl"), `???` and editor notes ("framer motion 14.5 ?", "What is Charlie Cheever working on???", `# Did Jamie publish something better?` after a link), reader submissions (the message itself is reviewed with `twir-link-submissions`), `—` separators, TODOs ("Verify sponsor slot"), and items already written by an editor (leave those alone: see "The top line"). Links are often already grouped under section headings, but the input can also be a partial list with no heading (see step 6). A block at the top of a section closed by a delimiter is a headline candidate (see "Headline drafts").

The skill's arguments are usually the issue number and the section, like `307 React`. First name the session after them, `307 - React`, never after the links (rule 9 of `AGENTS.md`).

It comes pasted in chat, as Markdown or any other text (one URL per line, text copied from X or Slack…), or as a Google Doc. To read a Doc, call the Google Docs connector's `read_doc` with the ID from its URL (`docs.google.com/document/d/<id>/edit`). It works on native Docs and on `.md` files. Large drafts don't fit in the tool output and get saved to a file: convert that file to Markdown with the bundled script.

```bash
node .agents/skills/twir-link-context/scripts/doc-to-markdown.mjs <read_doc result file>
```

### Partially handled drafts

A draft often mixes four kinds of items:

| Item | How to recognize it | What to do |
| --- | --- | --- |
| Ready to publish | A written item without `🚧` | Leave it untouched |
| Waiting for review | `- 🚧 <emoji> [...]`, with 🤖 sub-items | Leave it as it is: an agent already prepared it. Redo it only when asked |
| Pre-qualified | `- 🚧 <emoji> [...]` on a single line, with no 🤖 sub-items, often ending with ` \- 🤖 …` context | Pre-contextualize it: the feed was already pre-filtered, and a human kept it (see below) |
| Raw | URLs, hints, notes | Pre-contextualize it |

**Pre-qualified items come from `twir-curation-feed`**, which pre-filters a feed (an Inoreader or RSS tag, the X feed, a batch of releases) into one 🚧 line per item, with basic qualification context. A human reviews that list and drops the lines they don't want. This skill then runs on the remaining links, to qualify each one in depth. Use the line's title as a starting point, move its inline ` \- 🤖 …` context into the sub-items (a ` \- 🤖 🤔` reason and its ✂️ cut marks go into the verdict, a ` ℹ️ 𝕏 [tweet](…)` or ` ℹ️ 🦋 [post](…)` source trail into ℹ️), and remove it from the top line.

Output only the items you prepared, grouped by section: the others stay in the Doc as they are. A raw link already covered by one of the other items isn't drafted again (see "Grouping and deduplication"). When it adds a source to a 🚧 item, suggest adding it to that item's ℹ️ line.

## Steps

1. **List every URL** in the input. Leave the 💸 sponsor content, the 🤭 Fun section, TODOs, and the items that are ready or waiting for review alone (see "Partially handled drafts").
2. **Read each link in full.** Name the ones you couldn't read. For a release whose notes are too thin to back the item, read its PRs too (see "Thin release notes" in `twir-reading-links`). For an article, also open the blog's index and the author's bio or GitHub profile: they help spot AI-generated content (see "Spotting AI-generated content" in `twir-editorial-line`). Then, when it can help, **do a quick web search** on its subject: the community often adds context the link doesn't have. The Node.js security release never says "node2shell", but many posts call its Brotli RCE that way, and that's what the editor's hint meant. A search can also turn up reactions, known problems or a better main link. It adds to reading the link, never replaces it: read in full each result you use, and list it in ℹ️. When a hint names something your sources don't, search before you disagree with it. Search with public terms only, like the project, the release or the hint. Never put a reader's name, an email's content or news that isn't public yet in a query.
3. **Group and deduplicate** (rules below).
4. **Check past coverage**: search `website/newsletter/*/index.mdx` for the URL, the repo and the project name. For a release, find the previous version's item: its link choice, its title, and whether this one repeats it. Past coverage also tells you whether freshness matters (see "Freshness" in `twir-editorial-line`). Never lower the score of a missed release, or suggest cutting it, only because of its age.
5. **Write each item**: the top line with its `🚧` marker, then its 🤖 sub-items (format below). Write headline candidates as headline drafts instead. For a browser release, first check which of its features become cross-browser, alone or with the other browser releases of the input (see "Browser releases" in `twir-editorial-line`).
6. **Keep the sections, and order** the items as `twir-editorial-line` says. Within an emoji group, higher scores first. Never move an item to another section on your own. When you think it belongs elsewhere, say so in its 🎯 sub-item and in chat. Links that come without a section heading get one from you: once you've read a link, pick ⚛️ React, 📱 React Native or 🔀 Other as the "Sections" part of the public editorial line defines them, give it in 🎯, and group the output by section. When your output or a handoff says where a 💸 link goes, follow that same ordering: a second 💸 link goes between the 📜 articles and the 📦 releases.
7. **Trim to the typical size.** When a section goes over its typical size (see "Section details" in `twir-editorial-line`), propose a trimmed list at that size in chat, lowest scores out first.
8. **Skip the email size check** (`twir-email-size`): only the issue's main session runs it, on the whole issue.

## Output

Reply in chat with a Markdown code block ready to paste into the Doc, grouped by section, headline drafts first. In a section session, also keep the whole latest list in a draft file, with the content only (no 💸 lines, MDX components or heading anchors), and repost it in chat only when the editor asks or a round changes several items (see "Section sessions: working with the editor" in `twir-issue`).

```md
## 📱 React Native

- 🚧 📦 [RN Windows 0.85 - Legacy architecture removed, Visual Studio 2026 and .NET 10, faster text rendering](https://devblogs.microsoft.com/react-native/react-native-windows-v0-85-is-here/)
  - 🤖 ✅ Keep: regular RNW release, we cover every one (0.84 in #288)
  - 🤖 🎯 React Native, among the 📦 releases
  - 🤖 💯 4/5: with a comment. The end of the legacy architecture matters to every RNW app
  - 🤖 ✍️ Apps still on the legacy architecture must migrate to Fabric before upgrading.
  - 🤖 🔁 0.84 in #288. 0.82 was already titled "New-Architecture only" in #274, so "Legacy architecture removed" is more precise for 0.85
  - 🤖 ℹ️ Sources, read in full: [blog post](https://devblogs.microsoft.com/react-native/react-native-windows-v0-85-is-here/) (main link), [GitHub release](https://github.com/microsoft/react-native-windows/releases/tag/react-native-windows_v0.85.0) (same content, with PR links)

- 🚧 📦 [Next item](https://example.com)
  - 🤖 ✅ …
```

After the Markdown block, give the notes on each headline draft, then your questions for the editors (unclear groupings, suggested section moves), then list what you didn't process (links you couldn't read, TODOs left as they were).

**Ask only questions whose answer changes the output**, and give the reason in the question. On #303, a question comparing two unrelated items only got "???" back. Don't repeat an open question every turn: keep it in the draft file's "Open questions" part, and ask it again only when its answer changes the output.

**Every input URL ends up in exactly one ℹ️ line or headline draft, or in the "not processed" list.** Nothing gets dropped silently. Across rounds, items get cut or moved: list them in a "Moved or cut" part at the end of the draft file (or of the list, when there's no draft file), each with where it went and who decided it (the editor, or a suggestion of yours he accepted). An item moved to another section keeps its full qualified block there, with 🎯 updated, so the editor can paste it in that section.

Writing straight into the Doc isn't supported yet. The Docs API rejects writes to `.md` files ("The document must not be an Office file", checked on 2026-10-28), and native Docs need more testing first.

### Edits pasted back

When the editor pastes his own version of items back, exported from Google Docs, check it for what the export breaks:

- lost backticks around code, or lost links,
- an empty nested `- ` item, or stray empty items,
- a nested sub-item that lost its `🤖`: it would be published (see "Cleanup before publication").

Fix them in the draft file, or in the list you share when there's none, without changing his wording. List the fixes in one line, so he can fix the Doc too.

### The top line

`- 🚧 <emoji> [<title>](<main link>)`: a complete item following `twir-writing-style` (emoji, title format for its type, main link), behind the review marker. Keep the comment out of it: comment ideas go in ✍️, and the editor adds one if he wants.

Put one space between emojis, and between the last emoji and the link or text: `- 🚧 📦 [link](url)`, `- 🤖 ✅ Keep…`, never `- 🚧📦[link](url)`.

**Separate items with a blank line, after their last 🤖 sub-item.** With the 🤖 sub-items, the list is long, and the blank lines make it easier to scan. Never leave a blank line between the top line and its sub-items, or between sub-items. The blank lines between items must go before publication (see "Cleanup before publication").

**`🚧` marks AI work in progress that an editor must review.** Put it on every item and headline you prepare. The editor removes it once the item is ready for publication, and may delete the 🤖 sub-items or leave them (the website strips them).

- Never remove a `🚧` yourself, and never put one back on an item an editor already reviewed. An editor's "validate" is the exception: see "Section sessions: working with the editor" in `twir-issue`.
- Never remove the 🤖 sub-items yourself either, even from an item the editor approved or trimmed: every version of the list you share keeps them. Only the editor removes them, or asks you to by validating the item.
- A top-level item without `🚧` counts as reviewed, including items an editor wrote by hand: don't annotate or rewrite it unless asked. Report the problems you notice in chat, as in the review workflow of `twir-curation-workflow`.

On an item, the marker is always followed by the item's emoji. Old issues (#116–#120, #166) used 🚧 as an item emoji, directly followed by a link: that's not the marker.

### The 🤖 sub-items

Every sub-item is `- 🤖 <type emoji> <text>`, nested under its item, on one line, in this order. The type emoji is required: without it, the build fails (see "Cleanup before publication").

| Type | When | Content |
| --- | --- | --- |
| ✅ / 🤔 / ❌ | Always | Keep / judgment call / suggest cut, with a one-line reason based on the editorial line. A 👀 PR that isn't concrete yet gets `🤔 Postpone to a later issue: <what would make it ready>`, a score lowered by 1 but never below 2/5, and a ⚠️ saying why it's too early (see "Pull requests" in `twir-editorial-line`) |
| 🎯 | Always | The group in its list (news, articles, releases, AI tools, media), and the section you'd suggest if it seems to belong elsewhere |
| 💯 | Always | The score, `n/5` (scale below), and the space tier it implies |
| 🗑️ | Every 📜 article | The slop score, `n/5`, and the signals seen (see "Spotting AI-generated content" in `twir-editorial-line`) |
| ✍️ | From 2/5, even if the item ends up title-only: it tells the editors what the item is about | A proposed comment |
| 📝 | When the input had a note or question from the editor | The note, quoted, then the answer |
| 🔁 | When the repo has past coverage | The issues that covered it, and what that means for this item |
| ⚠️ | When needed | Couldn't read or only partially read, a claim the sources don't support (a claim backed by a page one click from the main link is fine: flag it only when that info is hard to reach or inaccurate, see "The list item" in `twir-writing-style`), vendor-tied, paywalled, only on X, links grouped by the editor with no obvious connection, a 👀 PR that's too early (draft, experiment, hard to understand) |
| ℹ️ | Always, last | Every input URL merged into this item, then the links you found and used (search results, a better main link), each labeled by type, the main link marked, and what was read in full (for a release, name the PRs you read: a release page alone isn't "read in full" when its notes are thin) |

Score scale:

| Score | Meaning |
| --- | --- |
| 5/5 | Headline candidate: one of the biggest stories of the section |
| 4/5 | List item that deserves a comment |
| 3/5 | Title-only list item |
| 2/5 | Weak: first to cut when over the email budget or the section's typical size. In Other, articles and niche tools that don't stand out |
| 1/5 | Suggest cutting it (goes with ❌) |

Comments: one sentence by default (see `twir-writing-style`). For larger releases and blog posts, write a longer comment, and you can add a second ✍️ with a different angle: for example, one on the main change and one on who should care or the React angle. Write the comment straight after the emoji, never behind a label like `✍️ Other angle:`.

Write notes you'd be fine with the project's authors reading: the 🤖 sub-items stay in the issue's MDX, and this repo is public.

### Headline drafts

**A delimited block at the top of a section is a headline candidate.** In the drafts, it's a few links, often under a short label ("Redact", "Expo Desktop?"), closed by a delimiter line: `---`, `—`, `***` or a horizontal rule. Turn it into a headline draft in the classic style (see "Headlines" in `twir-writing-style`), with `🚧` in front of the title link:

```md
🚧 🖼️ Image idea: <what the banner could show (see twir-issue-images)>

🚧 [**<Title>**](<main link>)

<One paragraph: what it is, and why it's a big deal.>

Other key highlights include:

- **<Label>** - <short explanation>
- **<Label>** - <short explanation>

---
```

- **It's only a starting point**: the editors usually rewrite headlines heavily. Get the facts right and cover the main points, without polishing.
- **No 🤖 sub-items**: a headline has no list item to nest them under. Link its sources in the draft, and give the rest of its context (score, past coverage, warnings, unused links) in chat, after the Markdown block.
- **Headlines an editor already wrote** (a paragraph, highlights) are reviewed: leave them alone. When a raw block covers the same news as a written headline, don't draft it again: say so in chat. On #303, the raw "Expo Desktop?" block and the written "React Native on desktop" headline are about the same news.

## Grouping and deduplication

- **Usually one link per topic.** A blog post, a release and a social post about the same thing become one item. A third-party article on the same topic is usually dropped too: draft it as its own item only when both are worth featuring, and say why in chat. Pick the main link on two criteria that weigh the same: the canonical resource (the official blog post or announcement, then the release notes, the docs, a social post), and the most polished reading experience. A good GitHub release or social post beats a poor blog post (see "Link budget" in `twir-editorial-line`). List the dropped links in ℹ️, marked "dropped", so the editors can swap them. A single post can be the main link when it holds everything, like a video demo (see `twir-reading-links`). Check which link past items of the same project used.
- **Look for the canonical resource**: when an item only has a social post, release notes or a changelog, search for an official blog post or announcement of the same news (see "Link budget" in `twir-editorial-line`). When you find one, pick the main link on both criteria (above), and list the other links in ℹ️. When there's none, say so in ℹ️.
- **Several releases of one project, or its releases index** (`…/releases/tag/v11.23.0 + …/releases/tag/v11.24.0`, or `github.com/trpc/trpc/releases`), become one `→` range item that links to the index. List the recent releases on it (see GitHub in `twir-reading-links`), find the last one an issue featured (step 4), and aggregate every release after it (see "Link budget" in `twir-editorial-line`). When only one release is left to feature, link to that release, not the index: the index only saves links. For a single release link, check the index too, and suggest a missing release only when it looks important. That index stays the main link, even when one release post reads better: list the post in ℹ️ as an alternative. On #303, the editor kept `webkit.org/blog/` for Safari 27.1 → 27.2.
- **Reposts and cross-posts** (a company blog, Medium, dev.to, a newsletter republishing a post) are duplicates of their canonical version (see "Articles and blog posts" in `twir-reading-links`). Make the original the main link, and search past coverage (step 4) with its URL and title too. A repost of a post an issue already featured gets ❌, score 1/5, with the issue in 🔁.
- **The same URL twice** (tracking parameters, `twitter.com` vs `x.com`, a trailing slash) is merged silently, and listed once in ℹ️.
- **Links on the same line, or joined with `+`** (often with a short comment), are links the editor considered related: they stay one item. Don't split them on your own. When the connection isn't obvious, say so in a ⚠️ sub-item and in chat, and ask the editors.
- **Related but distinct news** stays separate, like two unrelated posts from the same project.
- **Links already covered** by a written item or headline of the draft (the same URL, or the same news) aren't drafted again: list them in chat.
- **Private links** (Gmail, Google Drive) can't be read. Never copy them into the output, which ends up in the public repo: write "reader submission (email)" in ℹ️ instead.

## Examples

Real inputs live in [`examples/`](examples/), one file per issue, each with the shapes it shows and the decisions expected. Read them when an input shape is unclear. After changing a rule in this skill, run the skill on them, check the expected decisions, and update the ones the change affects. Their content is a past week: never use it as current news. When you rerun one, ignore sources published after its issue, such as the published issue itself.

## Cleanup before publication

**No `🚧` marker may remain**: an item still marked has not been reviewed by an editor (see the publication checks in `twir-issue-file`). In a published issue (no `unlisted: true`), `remarkPluginUnreviewedAgentWork` stops the build on a `🚧` followed by an emoji. It doesn't catch a headline draft's `🚧 [**Title**]` line, since `🚧 [link]` was a regular item emoji in old issues: check those by hand.

Nothing to do for the 🤖 sub-items. The website's `remarkPluginStripAgentSubItems` (in `website/docusaurus.config.ts`) strips every **nested** list item that starts with `🤖` followed by an emoji, and the email size script ignores them too. Top-level `🤖` items are kept: 🤖 is also the palette emoji for AI tools.

**A nested item that starts with `🤖` but has no emoji after it stops the build.** It's ambiguous: an AI/agent link featured as a sub-item, or a note missing its type emoji. An editor must review it: add the type emoji, or move the link to a top-level item.

**Remove the blank lines between items** when converting the draft to MDX. A single blank line makes the whole list loose: every item gets wrapped in a paragraph, which adds spacing on the website and in the email. Published issues use tight lists.

**Sub-items without 🤖 are published.** A note an editor adds under a link must start with 🤖 too, or be deleted before publication.
