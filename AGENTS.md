# AGENTS.md

Instructions for AI agents (and humans) working on [This Week In React](https://thisweekinreact.com) (TWIR), the weekly curation newsletter for mid/senior React and React Native developers.

This repo is the Docusaurus website, and its main content is the weekly newsletter issues. Most work here is editorial: reading links, drafting and reviewing issues, preparing images, building and publishing. This file is the entry point for every agent. `CLAUDE.md` only imports it.

## Who works here

- **Editor**: Sébastien Lorber (`slorber`). He owns the editorial line, the sponsors, the email version and the send.
- **Co-author**: Jan Jaworski (`janjaworski`) co-authors most issues, on the React Native section.
- The team prepares each **issue skeleton**, with the sponsors already in place, a few days before publication.

## The weekly cycle

1. A skeleton `website/newsletter/<n>/index.mdx` is created from `website/newsletter/_template/`, with `unlisted: true` and the sponsors filled in.
2. Curation starts on Monday, with one main session for the issue, one sub-session per section and one for the link submissions, plus extra sub-sessions when asked (`/twir-issue <n>` sets them up). Links are sourced from X, RSS feeds and organic sources, collected in a shared Google Doc, then filtered, formatted and commented.
3. Agents help in chat: reading and summarizing links, pre-filtering and pre-qualifying feeds (RSS tags, the X feed, batches of releases) before a human review pass, pre-contextualizing the remaining or raw links with 🤖 sub-items, preformatting sections, reviewing drafts.
4. Each approved section is exported from Google Docs to Markdown and handed to the main session, then its approved additions as the sources are checked again until the last minute. The main session converts them to MDX, puts them in the issue, adds the images, checks the build, and commits to the issue's pull request, which it handles (rule 6).
5. The issue is published on Wednesday (on Tuesday from 2027): the editor merges the issue's pull request and removes `unlisted: true`, Vercel deploys, the email goes out with Kit (about 17:00 UTC), and the announcement tweet is posted.

## Working agreements

These rules apply to every agent, in every session:

1. **Chat first.** Drafts, preformatted sections and reviews go in the chat. Edit an issue's `index.mdx` only when explicitly asked ("put it in the issue"). When the editor pastes his own version, give feedback on it and don't apply it.
2. **Read every link in full** before writing or judging an item, including items someone else already wrote. Never infer content from a URL or a title, never skim, and never "verify" with a keyword search. Name the links you couldn't read or only skimmed. The `twir-reading-links` skill explains how to read each kind of link.
3. **Follow the editorial line and the style** described in the skills below. When unsure whether an item fits, flag it with a reason instead of deciding silently.
4. **Leave the 💸 sponsor content and the 🤭 Fun section alone** unless asked: the editor handles them.
5. **The main session watches the email size without being asked.** Whenever the issue has content, the session that owns the whole issue (the main session, see `twir-issue`) runs the Gmail clipping check (`twir-email-size`) and reports it. From 95% of the limit, it proposes specific links to cut. Section sessions and other sub-sessions don't run it: estimated without the whole issue, the size means little.
6. **One pull request per issue.** Reviewing an issue and preparing its MDX always happen in one dedicated pull request for the whole issue, titled with the issue number (`306`). Reuse it when it's open, and never open a second one. Once it's merged and the issue is published, fixes go directly to `main`. Commit messages are just the issue number. Other than that, never commit or push unless asked. Once a pull request is open for the work, commit and push follow-up changes to it without asking. See "Commit and publish" in `twir-issue-file`.
7. **Keep the rules in this repo, not in your private memory.** When the editor states a new rule or corrects your work in a way that should apply next time, propose an edit to the matching skill (or to this file) in chat, and once approved, apply it in a separate session (rule 8). That way every contributor and every agent gets it. Write it as a general rule, without an issue number. Mention an issue only for a concrete example worth looking at, like "On #303, the editor cut…". Changes to the editorial line itself go to its public page (see below). Personal setup stays out of the repo: your own API keys and tokens, local paths, sandbox workarounds.
8. **Do setup work in a separate session.** Changes to the agent setup (this file, the skills under `.agents/skills/` and their scripts, agent config and tooling) always happen in a separate session, never in a session that works on an issue: it keeps that session clean and focused on the issue. The issue session only proposes the change in chat and, once approved, hands the edit over, for example to a side session started from it in Claude Code, which commits it and opens the pull request. A session that already works on the agent setup makes any further setup change itself, without starting another session. It commits and pushes it to its existing pull request, even on another topic, and opens a new pull request only when asked.
9. **Name each issue session `<n> - <topic>`.** As soon as a session starts working on issue `<n>`, before anything else, rename it (in Claude Code, `set_session_title` on `self`): the issue number, a spaced hyphen, then the section in full or a short task name. For example `307 - Main` (see `twir-issue`), `307 - React`, `307 - React Native`, `307 - Other`, `307 - Submissions`, `307 - Review and Publishing` or `307 - Headline image`. Never name it after the links or the pasted input: the editor runs several sessions per issue and finds them by these names. Take the number and the section from the request (`/twir-link-context 307 RN` gives `307 - React Native`). When the request has no number, use the issue it points to ("the last issue" is the latest published one), else the issue in progress, the newest `website/newsletter/<n>/` with `unlisted: true`. When your agent can't rename its session (no such tool, or the rename is refused), start your first reply with the name to give it, like "Session name: `307 - React`", so the editor can rename it.

## Skills

Detailed instructions live in [Agent Skills](https://agentskills.io) under `.agents/skills/`. Most agents discover that folder automatically, and `.claude/skills` is a symlink to it for Claude Code. **If your agent doesn't load skills on its own, read the matching `SKILL.md` before starting the task.**

| Skill | Use it when you… |
| --- | --- |
| [`twir-issue`](.agents/skills/twir-issue/SKILL.md) | start an issue (`/twir-issue <n>`): set up the main session and its sub-sessions, hand approved sections and additions to the main session, assemble and review the issue |
| [`twir-editorial-line`](.agents/skills/twir-editorial-line/SKILL.md) | select, triage, rank or trim links; decide whether an item belongs; check the link budget |
| [`twir-writing-style`](.agents/skills/twir-writing-style/SKILL.md) | draft, rewrite or review any TWIR text: item lines, comments, headlines, intro, issue title |
| [`twir-reading-links`](.agents/skills/twir-reading-links/SKILL.md) | need the content of any link: articles, client-side rendered pages, X and Bluesky posts, threads, replies, GitHub, videos |
| [`twir-curation-workflow`](.agents/skills/twir-curation-workflow/SKILL.md) | summarize a link, preformat a section, review a draft, go from an approved draft to publication |
| [`twir-curation-feed`](.agents/skills/twir-curation-feed/SKILL.md) | process, read or triage a feed for an issue, whatever its source (an Inoreader or RSS tag, the X feed, a batch of releases, a long list of links): pre-filter and pre-qualify it into one 🚧 line per item, for a human review pass |
| [`twir-inoreader`](.agents/skills/twir-inoreader/SKILL.md) | fetch or read an Inoreader tag stream (like 📦 Releases): JSON endpoint, item count, item fields |
| [`twir-x-feed`](.agents/skills/twir-x-feed/SKILL.md) | collect the posts of the editor's X feed for an issue: scroll it in a logged-in browser, export the post IDs, read each post |
| [`twir-link-context`](.agents/skills/twir-link-context/SKILL.md) | turn raw or messy links into grouped, deduplicated draft items with 🤖 context sub-items for the editors |
| [`twir-link-submissions`](.agents/skills/twir-link-submissions/SKILL.md) | review the links people send us: contextualize the link, check it against the rules of the submit page, give a greediness score, draft a reply |
| [`twir-email-size`](.agents/skills/twir-email-size/SKILL.md) | own the whole issue, as its main session (proactively), or get asked about Gmail clipping or the link budget |
| [`twir-issue-file`](.agents/skills/twir-issue-file/SKILL.md) | edit an issue's MDX, add authors, build, commit, publish, debug a deploy |
| [`twir-issue-images`](.agents/skills/twir-issue-images/SKILL.md) | add, convert, check or choose an image for an issue, or screenshot an X post for a meme |
| [`twir-announcement-tweet`](.agents/skills/twir-announcement-tweet/SKILL.md) | draft the weekly announcement tweet |
| [`twir-linkedin-post`](.agents/skills/twir-linkedin-post/SKILL.md) | draft the weekly LinkedIn announcement post |
| [`twir-sponsor-stats`](.agents/skills/twir-sponsor-stats/SKILL.md) | measure the real clicks of sponsored links and sponsor blocks in Kit, without the security-scanner clicks |

**The editorial line is public**: [`website/src/pages/editorial.mdx`](website/src/pages/editorial.mdx), served at [thisweekinreact.com/editorial](https://thisweekinreact.com/editorial). It's written for readers too. It's the single source of truth: the `twir-editorial-line` skill only adds internal examples and measured patterns on top of it.

**The page for link submitters** is [`website/src/pages/submit.mdx`](website/src/pages/submit.mdx), served at [thisweekinreact.com/submit](https://thisweekinreact.com/submit): how to submit a link, how to behave, and the most common reasons a submission is rejected. For the selection rules, it only links to the editorial line, so a new selection rule goes there, and a new rule about submitting goes to the submit page. The `twir-link-submissions` skill reviews submissions against both pages.

The formatting rules and the emoji palette come from the [curator guide](website/src/pages/curator.mdx). When you change them in a skill, check whether the guide needs the same change.

## Repository map

| Path | Content |
| --- | --- |
| `website/newsletter/<n>/index.mdx` | One folder per issue |
| `website/newsletter/_template/`, `_support.mdx`, `authors.yml` | New issue template, shared partial, authors |
| `website/static/emails/issues/<n>/` | Issue images (JPEG, sent in emails) |
| `website/articles/` | Long-form blog articles |
| `website/i18n/fr/` | French translations (stopped at #201, but the French build still runs) |
| `website/src/pages/` | Static pages: editorial line, sponsor, curator guide, pricing… |
| `website/src/theme/MDXComponents/` | MDX components available in issues (`<Todo />`, `<SubscribeFormEmbed />`…) |
| `website/docusaurus.config.ts` | Site config. Its remark plugins strip the nested `🤖 <type emoji>` context sub-items of drafts (and stop the build on ambiguous nested `🤖` items, or on unreviewed `🚧 <emoji>` agent work in a published issue), make email image URLs absolute, and stop the build on links that Google Docs creates by mistake: it autolinks names like `Next.js` to `http://next.js`, a domain that doesn't exist |
| `website/api/`, `website/middleware.ts`, `website/vercel.json` | Vercel functions (signup confirmation), edge middleware, redirects |

## Commands

The package manager is Yarn 1 (workspace `website`).

```bash
yarn                              # install
yarn start                        # dev server on http://localhost:3000
yarn build                        # build check
yarn workspace website typecheck  # TypeScript check for site code
```

Build before committing an issue, then grep `website/build/newsletter/<n>/index.html` for a few key items. See `twir-issue-file` for details.
