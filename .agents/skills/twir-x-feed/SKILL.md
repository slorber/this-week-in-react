---
name: twir-x-feed
description: How to collect the posts of the This Week In React (TWIR) editor's X feed back to the previous issue - open the pre-filtered X search in the editor's logged-in browser, collect posts while scrolling, export their IDs, read each one with fxtwitter, resolve short links and gather meme images. Outputs a list of posts for twir-curation-feed. Use whenever you read, scroll or collect the X feed, the X list or slo.im/x/feed for an issue.
---

# Collecting the X feed

The editor follows the ecosystem on X through a list. This skill collects its posts for an issue. What to do with them is in `twir-curation-feed`: once collected, hand the list to it.

On #308 (Nov 24 to Nov 30), the feed had 196 posts.

## The feed

`https://slo.im/x/feed` redirects to an X search on the editor's list, on the Latest tab, already filtered: at least 10 retweets, links or media, and a few keyword exclusions. Read it back to the previous issue's date (see step 1 of `twir-curation-feed`).

x.com needs an account: open the feed in a real browser where the editor is logged in, in a new tab. In Claude Code, that's Claude in Chrome: load `javascript_tool` with its core tools in one `ToolSearch` call.

## Collect while scrolling

X only keeps about 5400px of posts rendered (with a 934px viewport), so scrolling 1500px at a time misses nothing. Keep the state on `window`, so it survives the tool's call timeouts:

```js
window.__twir = window.__twir || new Map();
window.__collect = () => {
  for (const a of document.querySelectorAll('article')) {
    const timeEl = a.querySelector('time');
    if (!timeEl) continue;
    const statusLink = timeEl.closest('a')?.getAttribute('href') || '';
    if (window.__twir.has(statusLink)) continue;
    const texts = [...a.querySelectorAll('[data-testid="tweetText"]')].map(e => e.innerText);
    const user = a.querySelector('[data-testid="User-Name"]')?.innerText.replace(/\n/g,' ') || '';
    const social = a.querySelector('[data-testid="socialContext"]')?.innerText || '';
    const links = [...a.querySelectorAll('a[href^="https://t.co"]')].map(l => (l.innerText||'').trim()).filter(Boolean);
    const card = a.querySelector('[data-testid="card.wrapper"]')?.innerText.replace(/\n/g,' | ') || '';
    const media = a.querySelectorAll('[data-testid="tweetPhoto"], video').length;
    const stats = a.querySelector('[role="group"]')?.getAttribute('aria-label') || '';
    window.__twir.set(statusLink, {t: timeEl.getAttribute('datetime'), status: statusLink, user, social, text: texts.join('\n>> QUOTE: '), links, card, media, stats});
  }
};
window.__run = async (n) => {
  for (let i = 0; i < n; i++) {
    window.__collect();
    window.scrollBy(0, 1500);
    await new Promise(r => setTimeout(r, 1200));
  }
  window.__collect();
  const ts = [...window.__twir.values()].map(v => v.t).sort();
  return {count: window.__twir.size, oldest: ts[0], newest: ts[ts.length-1]};
};
await window.__run(15);
```

Then call `await window.__run(25)` until `oldest` is older than the previous issue's date. A call times out after about 45 seconds: 40 steps failed, 25 worked. The data stays on `window` anyway.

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

The text is in `.tweet.raw_text.text`, the expanded URLs in `.tweet.raw_text.facets[] | select(.type=="url") | .replacement`, and the quoted post in `.tweet.quote`. A one-line digest per post makes triage fast:

```bash
jq -r '.tweet // empty | "#### \(.created_at[4:16]) @\(.author.screen_name) id:\(.id) ♥\(.likes) RT\(.retweets) media:\((.media.all // [])|length)\n\(.raw_text.text // .text)\(if .quote then "\n  >> QUOTE @\(.quote.author.screen_name): \(.quote.raw_text.text // .quote.text)" else "" end)\(if .raw_text.facets then "\n  URLs: " + ([.raw_text.facets[]? | select(.type=="url") | .replacement] | join(" ")) else "" end)"' fx/*.json
```

- **fxtwitter sometimes returns an HTML error page** instead of JSON: on #308, one post out of 196 failed twice. Put it in the list of links not checked (see `twir-curation-feed`).
- **Resolve short links** (goo.gle and others) to their final URL: `curl -sIL -o /dev/null -w '%{url_effective}' <url>`.
- **Read the linked pages too**: the post is often only the announcement of a better link (see "Better links" in `twir-curation-feed`).

## Memes for the Fun section

Download the images of the funny posts from `.tweet.media.all[].url`, and build a contact sheet with `magick montage` to look at them all at once. Converting a chosen meme for the issue is in `twir-issue-images`.

## Output

A list of posts, each with its date, author, text, quoted post, expanded links and media count, read in full. Hand it to `twir-curation-feed`, with the posts you couldn't read.
