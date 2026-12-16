---
name: twir-curation-workflow
description: Day-to-day This Week In React (TWIR) curation workflows - summarizing a single link, preformatting a section from a list of links, reviewing a draft pasted from Google Docs, and turning an approved draft into the published issue. Use whenever you are given links to summarize, triage or write up for TWIR, or a TWIR draft to review.
---

# TWIR curation workflow

The working agreements of `AGENTS.md` apply to every workflow below, chat first in particular. Read every link with the `twir-reading-links` skill, and apply `twir-editorial-line` and `twir-writing-style`.

## Summarize a single link

1. Read the full content (`twir-reading-links`). If you can't, say so explicitly.
2. Propose **3 distinct, concise summaries** of 150 characters max: one sentence (two at most), straight to the point, in TWIR style.
3. Then briefly assess it for the editor:
   - What is it about?
   - Is it a good article?
   - Is it relevant for mid/senior React / React Native devs, and why should they read it?
4. If useful, propose the full list item line, with its emoji and title format (see `twir-writing-style`).

## Preformat a section from a list of links

Input: raw links, often grouped by section, sometimes with notes from the editor.

To prepare raw links for the editors instead (draft items with 🤖 context sub-items to paste into the Doc), use `twir-link-context`. To process a feed (an Inoreader or RSS tag, the X feed, a batch of releases), first pre-filter and pre-qualify its links with `twir-curation-feed`. A human then does a review pass and drops the lines they don't want, and `twir-link-context` runs on the remaining links. `twir-link-context` takes raw links too.

1. Read every link in full.
2. Triage with `twir-editorial-line`. Don't silently drop or write up questionable items (out of scope, vendor-tied, minor, duplicates). List them as **suggested cuts**, each with a one-line reason.
3. Merge several releases of the same project into one `→` range link.
4. Write each item with `twir-writing-style`, and order the list as described in `twir-editorial-line`.
5. Reply in chat with the section Markdown ready to paste, then the suggested cuts, then the links you couldn't read. Skip the email size check: only the issue's main session runs it, on the whole issue (`twir-email-size`).

Expect heavy trimming: the editor cuts more than you'd think (Other on #302 went from 20 drafted items to about 10).

## Review a draft

The editor drafts in Google Docs, exports to Markdown, and pastes a section or the whole issue.

Ignore:

- The Google Docs escapes (`\-`, `\!`, `\#`, `\~`, `7\.`, `https\://`). Never mention them.
- Missing links or backticks in a pasted item: copying from Google Docs often drops them. Never mention it in the review. Review the item as if they were there, and put them back in the lines you propose. A section session that keeps a draft file fixes them there instead (see "Edits pasted back" in `twir-link-context`).
- Anything a formatter like Prettier or Oxfmt fixes on its own, like an extra space at the end of a sentence. Never mention it.
- The 💸 sponsor blocks and links, and the 🤭 Fun section.
- Short sentences in a row, in the intro or a comment. They're skimmable on purpose: never call them choppy (see "Wording rules" in `twir-writing-style`).
- A comment that explains what a little-known project is, instead of a feature. Never propose to swap it for a feature (see the release title rules in `twir-writing-style`).

Check:

- Every item against its source, read in full: accuracy, main point captured, numbers in context.
- Scope and editorial line: anything that should be cut or moved to another section.
- Wording rules ("plus"…), title formats, emoji choice and ordering.
- MDX pitfalls: bare `<Tag>` or `{`, `.js` autolinks (see `twir-issue-file`).
- The email size, only when you review the whole issue in its main session (`twir-email-size`). A section session skips it.

Reply with a concise list of concrete problems, grouped by section, each with a proposed replacement line. Keep the editor's voice: don't rewrite lines that are fine. Name the links you couldn't read. For the whole issue, end with the email size line and, if it reaches 95%, the links you propose to cut. Don't apply anything to the file unless asked.

## From an approved draft to publication

Only when asked:

1. Write the content into `website/newsletter/<n>/index.mdx` following `twir-issue-file`. Always drop `\#` in the frontmatter title, and feel free to drop the other Google Docs escapes. Check the 💸 links' placement, whatever the draft or a handoff says (see "Putting a section in the issue" in `twir-issue-file`).
2. Add and convert the images (`twir-issue-images`).
3. Run the build check and the email size check (`twir-email-size`).
4. Commit and push to the issue's pull request, with the issue number as the commit message (see "Commit and publish" in `twir-issue-file`).
5. The editor may ask for the announcement tweet: see `twir-announcement-tweet`.
6. At the very end, once they have reviewed everything, the maintainer publishes the issue by removing `unlisted: true` from the frontmatter. Don't do it yourself unless asked.
7. Once the issue is published, the editor may ask for the LinkedIn post: see `twir-linkedin-post`.
