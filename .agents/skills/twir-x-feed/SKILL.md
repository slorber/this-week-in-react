---
name: twir-x-feed
description: How to collect the posts of the This Week In React (TWIR) editor's X feed back to the previous issue - open the pre-filtered X search in the editor's logged-in browser, collect posts while scrolling, export their IDs, read each one with fxtwitter, resolve short links and gather meme images. Outputs a list of posts for twir-curation-feed. Use whenever you read, scroll or collect the X feed, the X list or slo.im/x/feed for an issue.
---

# Collecting the X feed

The editor follows the ecosystem on X through a list. This skill collects its posts for an issue. What to do with them is in `twir-curation-feed`: once collected, hand the list to it.

On #310 (Dec 9 to Dec 14), the feed had 218 posts, collected in about 110 scroll steps.

**Rule: this skill is self-healing.** X and fxtwitter change often. When a method below stops working (the selectors find no posts, the export is refused, fxtwitter fails for every post), find a new way to read the feed, within the same limits: the editor's logged-in browser, a human scroll pace. Finish the task with it. Then propose in chat to update this skill with the new method, and once approved, apply it in a side session (rule 8 of `AGENTS.md`).

## The feed

`https://slo.im/x/feed` redirects to an X search on the editor's list, on the Latest tab, already filtered: at least 10 retweets, links or media, and a few keyword exclusions. Read it back to the previous issue's date (see step 1 of `twir-curation-feed`).

x.com needs an account: open the feed in a real browser where the editor is logged in, in a new tab. In Claude Code, that's Claude in Chrome: load `javascript_tool` with its core tools in one `ToolSearch` call.

## Collect while scrolling

**Rule: scroll like a human, not too fast.** A bot-like pace could get the editor's main X account blocked. Scroll about 600 to 1000px at a time, wait a random 2 to 5 seconds between steps, and pause 8 to 15 seconds every 10 steps or so. X keeps about 5400px of posts rendered (with a 934px viewport), so these steps miss nothing.

**Collect once per issue.** Expect about 10 minutes for a week of the feed (about 200 posts). Don't scroll the feed again: the collected posts stay on `window`, and the fxtwitter reads don't touch the editor's account.

**Rule: the collector only needs the status links.** A status link (`/<handle>/status/<id>`) gives the post ID, and the ID gives the date. fxtwitter gives the rest afterwards: the text, the links, the quoted post and the media. So when X changes its markup again, any way to get the status links of the timeline is enough.

The timeline's markup, as seen on #310:

- Each post is an `<article>`, with no `<time>` element and no `data-testid` attribute.
- A quoted post is an `<article>` nested in the post's `<article>`. Both contain status links.
- The post's permalink is the first `<a>` whose `href` is a status link. Its text is a relative date ("2h", "Dec 13"): the DOM has no machine-readable date.

Keep the state on `window`, so it survives the tool's call timeouts:

```js
window.__twir = window.__twir || new Map();
window.__collect = () => {
  for (const a of document.querySelectorAll('article')) {
    // Quoted posts are nested articles
    if (a.parentElement.closest('article')) continue;
    const st = [...a.querySelectorAll('a')].find(l => /^\/[^/]+\/status\/\d+$/.test(l.getAttribute('href') || ''));
    if (!st) continue;
    const statusLink = st.getAttribute('href');
    if (window.__twir.has(statusLink)) continue;
    const id = statusLink.split('/')[3];
    // No <time> element: the date comes from the snowflake ID
    const t = new Date(Number((BigInt(id) >> 22n) + 1288834974657n)).toISOString();
    // "<name> reposted": the reposter, never the author
    const repostedBy = [...a.querySelectorAll('span')].map(s => s.innerText).find(x => / reposted$/.test(x)) || '';
    // Fallback text, for the posts that fxtwitter can't read
    window.__twir.set(statusLink, {t, status: statusLink, repostedBy, text: a.innerText.slice(0, 400)});
  }
};
window.__steps = window.__steps || 0;
window.__run = async (n) => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < n; i++) {
    window.__collect();
    // Human pace, so X doesn't flag the editor's account
    window.scrollBy(0, 600 + Math.random() * 400);
    await wait(2000 + Math.random() * 3000);
    if (++window.__steps % 10 === 0) await wait(8000 + Math.random() * 7000);
  }
  window.__collect();
  const ts = [...window.__twir.values()].map(v => v.t).sort();
  return {count: window.__twir.size, oldest: ts[0], newest: ts[ts.length-1]};
};
await window.__run(6);
```

Then call `await window.__run(6)` until `oldest` is older than the previous issue's date. A call times out after about 45 seconds: 6 steps stay under it, even with a long pause. The data stays on `window` anyway.

**A batch of 3 runs is the most that works.** In Claude in Chrome, one `browser_batch` can chain 3 `await window.__run(6)` calls (about 2 minutes). On #310, a batch of 4 lost the tool connection.

**Rule: a call that times out or loses the connection keeps running in the page.** Start a new run too early, and two runs scroll at once, twice as fast. Before a new run, check that `window.__steps` no longer changes over about 20 seconds (the longest pause is 15):

```js
const s = window.__steps;
await new Promise(r => setTimeout(r, 20000));
window.__steps === s
```

## Export the post IDs

Export only the IDs. The JavaScript tool cuts its output at about 1000 characters, and refuses results that look like cookies or query strings (a URL with `?`). Export them in chunks of about 45, newest first:

```js
window.__ids = [...window.__twir.values()].sort((a,b)=>a.t<b.t?1:-1).map(v=>v.status.split('/')[3]);
window.__ids.slice(0,45).join(' ')
```

## Read each post in full

Read each post with the fxtwitter API (see X in `twir-reading-links`), saved to a temporary folder outside the repo:

```bash
curl -s https://api.fxtwitter.com/i/status/<id> > fx/<id>.json
```

A sandboxed shell blocks `api.fxtwitter.com` by default, and `pbs.twimg.com` (the meme images): in Claude Code, pass both in the command's allowed domains.

The text is in `.tweet.raw_text.text`, the expanded URLs in `.tweet.raw_text.facets[] | select(.type=="url") | .replacement`, and the quoted post in `.tweet.quote`. A one-line digest per post makes triage fast:

```bash
for f in fx/*.json; do jq -r '.tweet // empty | "#### \(.created_at[4:16]) @\(.author.screen_name) (\(.author.name)) id:\(.id) ♥\(.likes) RT\(.retweets) media:\((.media.all // [])|length)\n\(.raw_text.text // .text)\(if .quote then "\n  >> QUOTE @\(.quote.author.screen_name): \(.quote.raw_text.text // .quote.text)" else "" end)\(if .raw_text.facets then "\n  URLs: " + ([.raw_text.facets[]? | select(.type=="url") | .replacement] | join(" ")) else "" end)"' "$f" 2>/dev/null; done
```

- **Run `jq` one file at a time**, as above: over `fx/*.json`, it stops at the first file that isn't JSON.
- **fxtwitter sometimes returns an HTML error page** instead of JSON: on #310, one post out of 218 failed twice. List these files with `for f in fx/*.json; do jq -e .tweet "$f" >/dev/null 2>&1 || echo "$f"; done`. Read such a post from the timeline text kept by the collector (`text`), and put it in the list of links not checked (see `twir-curation-feed`).
- **X articles** (a post with an `x.com/i/article/...` link): fxtwitter returns their full text in `.tweet.article` (see X in `twir-reading-links`).
- **Videos can't be watched from the shell**: fxtwitter only gives a thumbnail, in `.tweet.media.all[].thumbnail_url`. Put the posts whose only content is a video in the list of links not checked.
- **Resolve short links** (goo.gle and others) to their final URL: `curl -sIL -o /dev/null -w '%{url_effective}' <url>`.
- **Read the linked pages too**: the post is often only the announcement of a better link (see "Better links" in `twir-curation-feed`).

## Name the real author

**Rule: a repost doesn't make someone the author of a post.** The author is fxtwitter's `.tweet.author`: `screen_name` (the handle) and `name` (the display name). Never take it from the timeline's "<name> reposted" line (`repostedBy` in the collector), nor from a quoted post, a reply or a mention. On #308, a meme by Evan Bacon was first credited to Charlie Cheever, who had reposted it.

**Use the person's usual full name in titles**, or the project's name. The display name isn't always one ("Haz", "Marc", "Janic"): write Diego Haz, Marc Rousavy, Janic Duplessis. Never guess from the handle: on #308, "kzzzf" was first written for Krzysztof Magiera. When unsure, check the profile: `curl -s https://api.fxtwitter.com/<handle>` returns `.user.name`, `.user.description` and `.user.website`. It sometimes returns an error without `user`: retry once. If it's still unclear, use the handle.

## Memes for the Fun section

Download the images of the funny posts from `.tweet.media.all[].url`, and build a contact sheet with `magick montage` to look at them all at once. Converting a chosen meme for the issue is in `twir-issue-images`.

## Output

A list of posts, each with its date, author, text, quoted post, expanded links and media count, read in full. Hand it to `twir-curation-feed`, with the posts you couldn't read.
