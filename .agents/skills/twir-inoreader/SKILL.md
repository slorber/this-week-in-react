---
name: twir-inoreader
description: How to read the This Week In React (TWIR) Inoreader feeds - the public JSON endpoint of a tag stream (like 📦 Releases), how many items to request to reach a date, the item fields and their pitfalls. Use whenever you fetch or read an Inoreader tag or stream, for example to pre-filter a feed with twir-curation-feed.
---

# Reading Inoreader feeds

The editor follows release feeds, blogs and other sources in Inoreader, and files them under tags. This skill explains how to fetch a tag's entries. What to do with them is in `twir-curation-feed`.

**Rule: this skill is self-healing.** When a method below stops working (the stream URL fails, the format changes, `n` no longer reaches the date you need), find a new way to read the feed, without adding API keys or tokens to the repo. Finish the task with it. Then propose in chat to update this skill with the new method, and once approved, apply it in a side session (rule 8 of `AGENTS.md`).

## Tag streams

| Tag | Stream URL |
| --- | --- |
| 📦 Releases: GitHub releases and changelogs | `https://www.inoreader.com/stream/user/1005257998/tag/%F0%9F%93%A6%20Releases/view/json?n=1000` |

For another tag, use the stream URL the editor gives.

## The JSON endpoint

A public tag stream ending in `/view/json` returns a [JSON Feed](https://www.jsonfeed.org/version/1/). It needs no OAuth and no API key, and has no quota.

- **No pagination**: there is no `next_url`. `n` sets how many items come back, newest first. `n=1000` reached a week back on #308.
- **Check that it goes back far enough**: the oldest item must be older than the date you need, usually the previous issue's. If not, raise `n`.

```bash
curl -s '<stream URL>' | jq -r '.items[] | [.date_published, .url, .title] | @tsv'
```

## Item fields

Each item has `url`, `title`, `date_published` (ISO 8601, UTC), `content_html` and `authors`.

- **The `title` is often only the tag** of a release (`v16.5.0-canary.75`): take the project from the `url`.
- **`content_html` is not the full content**: for a release, it can be empty or cut. Read the source at `url`, following `twir-reading-links`.
