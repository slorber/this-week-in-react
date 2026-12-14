---
name: twir-reading-links
description: How to read a link for This Week In React (TWIR) before writing or judging it - the read-in-full rule, how to get the full text instead of a summary, how to detect a failed fetch, and methods per source (articles, client-side rendered blogs, bot-protected pages, X/Twitter posts and threads, Bluesky posts, replies and quotes, GitHub, videos, podcasts). Use whenever you need the content of a link, to summarize, triage, draft or review an item.
---

# Reading links

## The rule: read everything, in full

Rules from the editor:

- **Read the whole content** before writing or judging an item. Not its headings, not its intro, not a keyword search. **Never skim.**
- **Never infer content from the URL, slug, title or link text.** Two posts with similar titles can say very different things.
- **This includes items someone already wrote**, the editor's own included: check that the description captures the main point, and say so when it doesn't.
- **Say what you couldn't read.** If a link failed, or you only read part of it, name it explicitly. Never present it as verified.

Why it matters: on #302, an agent "verified" a pre-written line about a Next.js blog post by searching it for metrics. It missed that the post is mainly about the `next-partial-prefetching-optimizer` skill, and it quoted a "2.9% lower cost" figure that the post said wasn't attributable to the work. The editor's reaction: "How can I trust you then?"

## Get the full text, not a summary

Some fetch tools pass the page through a smaller model, and return a summary or an answer to your question instead of the page. Details and numbers get lost or distorted. To judge an item, get the actual text:

- download the page (`curl -sL <url>`) and extract its main content,
- or use a raw source: the Markdown on GitHub, an API (see below), the site's RSS/Atom feed,
- or open it in a real browser (a browser automation tool) and extract the page text.

**A feed entry may only contain a summary or an excerpt.** Always check the entry's source URL (its `<link>`) too, and read the page itself when the feed's text is shorter.

If you could only use a summarizing tool, say so.

## Signs that a fetch didn't get the content

| Sign | Likely cause | What to do |
| --- | --- | --- |
| Almost no text, an empty `<div id="root">` or `<div id="__next">`, "Enable JavaScript" | Client-side rendering | See "Client-side rendered pages" |
| "Just a moment…", "Verify you are human", HTTP 403 or 503 | Bot challenge (Cloudflare…) | Real browser |
| A sign-in form, a paywall, a cookie wall | Restricted content | Real browser if the editor has access. Otherwise say so: the editorial line filters out paywalled content anyway |
| The text doesn't match the title | Redirect, moved page, wrong URL | Check the final URL, look for the right page |

## Articles and blog posts

**Static pages**: download the HTML and extract the main content (the `<article>` or `<main>` element).

**Client-side rendered pages**, in order of preference:

1. Data embedded in the HTML: a `<script id="__NEXT_DATA__">` JSON payload, or `<script type="application/ld+json">`.
2. The site's RSS or Atom feed (`/rss.xml`, `/feed.xml`, `/atom.xml`, or the `<link rel="alternate">` in the HTML). It sometimes contains the full post, but may only contain a summary: compare it with the page at the entry's source URL.
3. The source Markdown, when the blog is open source on GitHub.
4. A real browser: let the page render, then extract the text.

**Bot-protected pages** (mattrothenberg.com was behind a Cloudflare challenge on #302): use a real browser.

**Find the canonical version of every post.** Check the `<link rel="canonical">` tag, and the text itself, at the top or the bottom: "Originally published on…", "This post first appeared on…". The tag isn't enough: reposts often point it to themselves. On #307, the certificates.dev copy of Aurora Scharff's post only said "Originally published on aurorascharff.no" in its first line. When you find an original, read it too, and compare both.

## X / Twitter

x.com can't be read without logging in. The fxtwitter API is a public mirror that works without an account:

| What | Request | Main fields |
| --- | --- | --- |
| A single post | `curl -s https://api.fxtwitter.com/<user>/status/<id>` | `tweet.text`, `tweet.author`, `tweet.created_at`, `tweet.quote` (the quoted post), `tweet.media` |
| The author's thread | `curl -s https://api.fxtwitter.com/2/thread/<id>` | `thread` (list of posts), `status` with `replies`, `quotes`, `likes` counts and `community_note` |

**X articles** (`x.com/i/article/...` links): the request of the post that shares the article returns its full text in `tweet.article`, with the `title` and the paragraphs in `content.blocks[].text`. They often end with "Originally published at <url>": that URL is the canonical link (see "Find the canonical version of every post").

The thread endpoint was only checked on single posts so far (it then returns a list of one). Update this table once it's confirmed on a real multi-post thread.

fxtwitter limits: it doesn't return the content of replies or quote posts (only their counts), nor images, videos or protected accounts. It's a third-party service: when it's down, use a real browser.

Many posts announce something that has a blog post or release notes: read those too, and suggest linking them instead. X links require an account, so the editorial line prefers external links. A single post is fine when it contains all the information, a link or a video demo.

## Bluesky

The public API works without an account:

```bash
# The post and its replies
curl -s 'https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=at://<handle>/app.bsky.feed.post/<id>&depth=1'

# Its quote posts: use the DID-based URI from thread.post.uri, a handle-based URI returns nothing
curl -s 'https://public.api.bsky.app/xrpc/app.bsky.feed.getQuotes?uri=at://did:plc:<did>/app.bsky.feed.post/<id>'
```

The post text is in `thread.post.record.text`, the counts in `thread.post.replyCount` and `thread.post.quoteCount`, and the replies in `thread.replies`.

## Replies and quotes: extra context

For important or surprising items, also look at the replies and quote posts: a maintainer's clarification, a correction, a disputed benchmark, a link to the real source. Treat them as context, not as facts: verify what you use against the primary source. On Bluesky, use the API above. On X, use a real browser.

## GitHub

The unauthenticated API allows 60 requests per hour. When the GitHub CLI (`gh`) is installed and logged in, you can use it instead: its requests are authenticated (5,000 per hour) and it handles pagination. For example:

```bash
gh release view <tag> --repo <owner>/<repo>
gh pr view <n> --repo <owner>/<repo>              # description
gh pr view <n> --repo <owner>/<repo> --comments   # discussion only
gh api 'repos/<owner>/<repo>/releases?per_page=5'
```

Without `gh`:

| What | How |
| --- | --- |
| A release | `https://api.github.com/repos/<owner>/<repo>/releases/tags/<tag>`: the notes are in `body` (Markdown) |
| Recent releases | `https://api.github.com/repos/<owner>/<repo>/releases?per_page=5` |
| A PR | `https://api.github.com/repos/<owner>/<repo>/pulls/<n>` for the description, `.../issues/<n>/comments` when the discussion matters |
| An RFC | The full proposal file, not only the PR description: `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/<path>` |
| A README | `https://raw.githubusercontent.com/<owner>/<repo>/HEAD/README.md` |

### Thin release notes

Release notes are often too unclear, rough or short to back an item's title or comment: a one-line feature entry, a bare list of commit or changeset titles, a vague summary. Then the notes aren't enough:

- **Read the linked PRs in full** before you write or judge the item, and the commits or docs when the PRs aren't enough either.
- **Never extrapolate a claim from the notes' wording.** A one-liner says what changed, rarely what it means for users.
- **In the `ℹ️` sources, name the PRs you read.** Don't write "read in full" when you only read the release page.

On #308, a one-line TanStack Start release note ("run Start's Vite plugin in Vitest test runs") led to a comment claiming tests could import `createServerFn` code without mocking it. The PR behind it ([TanStack/router#8965](https://github.com/TanStack/router/pull/8965)) said that server functions still get mocked, and that the mocking helpers come in a later PR.

## Videos and podcasts

Use the description, the chapters, the transcript when there is one, and the show notes for podcasts. Say what the summary is based on.

## When nothing works

Say so, name the link, and ask the editor to paste the content or open it for you.
