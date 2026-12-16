---
name: twir-writing-style
description: How This Week In React (TWIR) items are written - list item anatomy, title formats per item type (release, new project, article, PR, RFC, security, event...), comments, emoji palette, headlines, intro, issue title and wording rules. Use whenever you draft, preformat, rewrite or review TWIR text, from a single link line to a whole section or intro.
---

# TWIR writing style

Same sources as the `twir-editorial-line` skill: **rules** come from the editor, either in the curator guide ([`website/src/pages/curator.mdx`](../../../website/src/pages/curator.mdx)) or from issue work. **Observed patterns** were measured on issues #290–#302. All examples come from published issues.

## Wording rules

- **Simple language, concise, to the point, no fluff words** (curator guide).
- **Save readers' time over polishing prose.** Short sentences in a row, one per news item, are fine and easy to skim, in the intro too: "TanStack Query shared its v6 roadmap. Next.js is experimenting with a Go server." Never merge them with "and" or connectors just to make the text flow, and never flag them as choppy in a review.
- **Never use "plus" as a connector** ("SSR, plus Server Functions"). The editor says it reads like AI-generated content. Use "with", "and", or restructure the sentence.
- **Avoid the "It's not X" framing and metaphors.** Say what a thing is or does, in plain literal words. "It's not X, it's Y" contrasts and images like "a bridge" read as AI-generated. On #310, the editor rejected "It's not a bridge to external stores like `useSyncExternalStore`." He kept the idea as a direct comparison: "Unlike `useSyncExternalStore`, it would work with concurrent features like Transitions."
- **One short, plain sentence** that says why the item matters to React devs. The editor rejected dense, jargon-heavy lines several times.
- **Write like the editor: short, simple sentences, as a non-native English speaker would.** Prefer two short sentences over one with a relative clause. Name the thing instead of using a vague "it": "a flag to remove the static content from the Flight payload", not "a flag that leaves it out of the payload".
- **Prefer the active voice, with a real subject**: "They check each release with security audits…", not "Each release is checked with security audits…". The passive voice reads like AI prose and hides who does what. Keep it only when the actor is unknown or doesn't matter.
- **Never copy an announcement's sentences or verbosity.** Compress them into keywords (titles) or your own short sentence (comments).
- **The editor's notes are ideas, not copy.** When the editor gives rough notes for a text, don't paste his wording as is, but keep his voice: plain, direct and a bit casual, like his newsletter intros and the FAQ of the [sponsor page](../../../website/src/pages/sponsor.mdx). Fix the grammar and the structure, and never polish his notes into formal prose: it reads like AI-generated content. Keep his wording only when he says it's the final text.
- **Call out the React angle** of significant releases rather than generic features. For the R3F v10 alpha: works with React 19 `<Activity>`, StrictMode no longer rebuilds the Canvas.
- **Never quote a number out of context.** On #302, a "2.9% lower cost" figure was quoted from a post that said the whole-app numbers weren't attributable to the work being described.

## The list item

```md
- 📦 [Astro 7.4 \- Build timings, separate build/runtime image services, parallel prerendering (experimental)](https://astro.build/blog/astro-740/)
- 📜 [JPEG XL vs AVIF for web use-cases](https://jakearchibald.com/2026/jpeg-xl-vs-avif/) \- JPEG XL recently landed in all browsers. AVIF remains better for lossy compression, but JPEG XL wins for lossless compression and recompressing existing JPEGs.
```

Anatomy: `- <emoji> [<title>](<url>)`, optionally followed by ` - <comment>`.

Rule (curator guide): **what's inside the link is objective** (the release highlights, or a formal project description). **What's outside is your subjective comment**, if any.

Rule from the editor: **a title or comment may use info that isn't on the main link itself**, as long as it's accurate and easy for the reader to reach from it, like a release post the main article links to directly. Read that page in full and list it in the ℹ️ sources, as for any source (see `twir-reading-links`). On #308, the Awesome Reveal 1.0 item linked to the author's rewrite story and kept "less than 2 kB core" in its title: that figure is only in the 1.0 release post, which the story links to in its intro.

The ` \- ` separator comes from the Google Docs export and renders exactly like ` - `. Match the surrounding file, and don't churn existing lines just to change it.

### Titles by item type

| Type | Pattern | Examples |
| --- | --- | --- |
| 📦 Release | `<Name> <version> - <keyword highlights>` | `React Router 8.5 - Deprecated view transition APIs, unstable API-only mode` |
| 📦 Release range | `<Name> <from> → <to> - <highlights>` | `Vinext 1.2 → 1.3 - 69% fewer JS requests per page, 5x faster cold starts, cache key collision fixes` |
| 📦 New project | `<Name> - <objective description>` | `React Trees Playground - Paste React code, see its parent and owner trees` |
| 📦 Release of a little-known project | `<Name> <version> - <what it is> - <highlights>` | `Talata 0.4 - Drop-in faster replacement for remark - Now parses MDX` |
| 📜 Article | The article's title, cleaned up if needed | `Pure UI in the Agentic Era` |
| 👀 PR | `<Project> PR - <what>` | `` Next.js PR - `<Link prefetch="navigation">` ``, `React Native PR - ResizeObserver` |
| 👀 / 📖 Docs | `<Project> docs - <topic>` | `React docs - React DevTools for agents` |
| 💬 RFC | `<Project> RFC - <topic>` | `React RFC - React work counters` |
| 🔐 Security | `<Project> vulnerability - <what>` | `React vulnerability - Unauthenticated Remote Code Execution in React Server Components`, `Node.js security releases - “Node2Shell” remote code execution in Brotli decoder` |
| 📅 Event | `<Event> - <date>, <city>` | `React Foundation Meetup - Nov 11, London` |
| 🎥 / 🎙️ Media | `<Channel or show> - <episode title>` | `Syntax.fm - Why everyone is moving to Stylex?` |
| 🐦 / 🦋 Social post | The news, as a short headline | `Dan Abramov joined the Next.js team at Vercel, part-time` |

Releases (curator guide):

- **Drop the "v" and the patch number**: `3.1`, not `v3.1.9`. Spell out prereleases: `10.0 alpha 6`, `7.1 beta`, `0.88 RC`. Patch numbers only when the patch is the news (security fixes).
- **Put the major highlights as keywords inside the link**, after a dash. Short keyword phrases separated by commas, never sentences. Mark experimental features with "(experimental)". He approved this one on #302: `Astro 7.4 \- Build timings, separate build/runtime image services, parallel prerendering (experimental)`.
- **Use the highlights the authors chose.** When the release post, changelog, or announcement tweet names its highlights, pick the same ones and compress them into keywords. The authors know better than us what's worth highlighting, so don't try to be clever. Choose your own only when the authors don't name any. When other authoritative sources (the project's maintainers or employees, or respected industry experts) add a different angle, for example Expo founders quoting Expo's tweet, combine their highlights with the official ones. Ignore the angles of other sources.
- **Most important highlight first.** Usually that's the order the sources use: an authoritative source rarely puts its biggest highlight at the end, after many small details.
- **Name the API or config key** when it's short, instead of paraphrasing it: `` `globalPackagesConfig` ``, not "settings for global packages only".
- **A security fix that isn't the main news is just "security fixes"**, as the last keyword. Detail it in the comment if needed. When the fix is the news, write a 🔐 security item instead.
- Don't include a release with nothing interesting to highlight.

New projects, or projects featured for the first time (curator guide): replace the keywords with an **objective project description**, inspired by the GitHub repo description, the landing page or the SEO tags. Format it as a release even if there's an introduction blog post.

Rule from the editor: when readers likely don't know the project, but the release has highlights worth listing, **combine both parts** with two separators: `<Name> <version> \- <what it is> \- <highlights>`.

- **Keep the description very concise**, a few words: the link label must not end up much longer than a usual release title. Cut highlights rather than lengthen the description.
- **Keep the two parts apart with the second ` \- `.** Never merge the description into the highlights: it makes the label unreadable. The second dash isn't a mistake, so don't "fix" it in reviews.
- Examples: `Ink 8.0 \- React CLI renderer \- React 19.3+, scrollable Box views, any Node stream for stdio, many rendering fixes` (#300), `Talata 0.4 \- Drop-in faster replacement for remark \- Now parses MDX` (#307), `GTKX 2.0 \- React for native GTK and Adwaita apps on Linux \- Adwaita by default, smaller builds, native Storybook explorer, tabbed documents` (#308). On #309, the editor kept `React Chaos 2.0 \- Chaos engineering, makes components throw while they render \- Rebuilt, seeded, replayable` over an agent rewrite that merged the description into the highlights and treated the second dash as a mistake.
- **The same goes for the comment.** When readers likely don't know the project, the comment first explains what it is, even if the title already lists the features. Don't replace that with another feature: a feature only means something once readers know the project. On #309, the editor kept a CSS Hooks 4.0 comment that reminds readers what the library is ("This innovative library coming with React bindings pushes the state of the art of what we can do with pure inline styles"), over an agent suggestion that described the new flags feature instead.

The idea behind both, in the editor's words: a reader must understand what a project is about before seeing a list of features for a project they don't know.

Articles (curator guide): if a title is too long, click-bait or weirdly capitalized, rewrite it so that all titles are consistent. **Title case isn't weird capitalization**: keep the original title case of an article or announcement, like webpack's "CSS and HTML Are Built In", instead of lowercasing it to match the other items, and don't flag it in reviews. Rewrite only truly odd casing, like all caps or random capitals.

Security items:

- **Use the name the community gave the vulnerability**, in curly quotes, even when the advisory doesn't use it: “php2shell” (#302), “Node2Shell” (#303). A web search finds it.
- **Say who must upgrade**: "Upgrade your Node.js (or Bun) now if your app decodes Brotli data under someone else's control."
- **When another item of the issue fixes the same flaw, both items mention each other.** On #303, the Node.js item names Bun, and the Bun 1.4.4 item says "Also fixes the Node2Shell vulnerability."

Observed: titles have a median length of 70 characters, and 90% are under 110 (#294–#302).

### Comments

- **Optional** (curator guide): it's not needed to comment on everything, and it's better not to comment than to make a wrong or useless comment. About half the items have none (observed).
- **What the title doesn't say**: why it matters, the main change, who should care. Never repeat the title. For a project readers likely don't know, start with what it is (see the release title rules above).
- **Condense, so readers can skim.** This goes further than "Write like the editor" in "Wording rules". Cut every word that carries no information, and drop the subject when it's obvious: fragments are fine. Keep lists to about 3 concrete examples, the ones readers recognize, and avoid parentheses. As the bullet above says, don't repeat the title, and say what the project is when the title doesn't.
  - Before: "This framework-agnostic keyboard shortcut library (also available for other frameworks) handles the edge cases a `keydown` listener misses: IME composition, macOS Option keys, dropped `keyup` events, typing in inputs, and Escape reaching open dialogs first."
  - After: "Framework-agnostic keyboard shortcut library with first-class React bindings. Handles tricky cases like IME composition, macOS Option keys, and focused text fields."
- **Focus on the idea, not the author.** Don't name an article's author in its comment: "A standard `import … with { type: "assets" }` could work with any bundler", not "Jacob Ebey proposes a standard…". Name people only when who they are is part of the news, like React core team members or Dan Abramov.
- **Length** (observed): median 138 characters, rarely more than 270. One sentence by default, two or three for items that deserve it (see "How much space an item gets" in `twir-editorial-line`).
- **Who adopts it next**: for a new tool or a big rewrite, say so when the sources do, like "Coming in Rspack 2.3" for SWC Next.
- **Lead with the angle** for important items: "Exciting news for SPA / client-side routing frameworks!", "The real highlight is…", "Upgrade now!" for severe vulnerabilities.
- **Inline links sparingly**, since each one costs link budget: `Upgrade to [16.4.1 or 15.5.28](…)`, `The [backstory](…) is also interesting`.
- **Prefix links to X with 𝕏**, outside the link, so readers know where it goes, for every link to X inside a comment, a headline or the intro: `As its 𝕏 [launch video](https://x.com/…) shows`, never `[𝕏 launch video](…)`. Except the intro's co-author greeting (see "The intro"), which keeps its links as they are.
- **Link back to past issues** with a text fragment that jumps to the item: `We [recently mentioned](https://thisweekinreact.com/newsletter/300#react:~:text=React%20Foundation%20news) a React Foundation contributor summit`. The pattern is `https://thisweekinreact.com/newsletter/<n>#<section-id>:~:text=<url-encoded words>`.

### Code, names and abbreviations

- Wrap APIs, components, packages, file names and config keys in backticks: `<Activity>`, `"use cache"`, `gradle.properties`, `react-devtools-cdt-mcp`. **This is mandatory for anything that looks like a JSX tag**: MDX breaks on a bare `<Tag>`.
- Use the names projects use themselves: "React Native", "Expo SDK 58", "Next.js", "TypeScript".
- **In the 📱 React Native section, drop the "React Native" or "RN" prefix of library names**: `Skia 2.6`, `WebGPU 0.22`, `Reanimated 4.3`, `Screens 4.9`, `Gesture Handler 2.24`, not `RN Skia` or `React Native Reanimated`. The section already says it, so readers know `WebGPU` is React Native WebGPU, not the web standard. Keep it for React Native core itself (`React Native 0.89`, `React Native PR - …`), and when the short name alone reads as something else entirely, like an OS or a generic word (`RN Windows 0.85`, `RN AI 0.13`).
- **Technical terms keep the case of their official docs**, and are usually capitalized, especially in React. The React docs [capitalize React concepts](https://github.com/reactjs/react.dev/pull/6712): Hooks, Effects, Transitions, Actions, Server Components, Client Components, Server Functions, View Transitions, Activity, Suspense boundaries. We do too, in titles and comments: never "server functions". Plain words stay lowercase, as in the docs: component, ref, context. When a blog post mixes cases, follow the project's docs. For Solid 2.0, the editor kept "Server Functions in core" capitalized, as in parts of Solid's own post. In reviews, never flag these capitalized terms as mistakes: they aren't the "weirdly capitalized" titles that need a rewrite.
- Common abbreviations: RSC, RN, RNW (React Native Web), R3F (React Three Fiber), RNav (React Navigation). They're mostly for the issue title and the announcement tweet, less for item text.

## Emoji palette

The official palette, with the usage count in #290–#302. The curator guide has the same list: keep both in sync.

| Emoji | Meaning | Count |
| --- | --- | --- |
| 💸 | Sponsored links (never touch) | 45 |
| 🔐 | Security advisories | 10 |
| 📣 | Announcements: launches, acquisitions, deprecations | 12 |
| 👀 | Preview, PR, weak signals | 40 |
| 💬 | RFC, community discussion | 9 |
| 📊 | Survey, benchmark | 3 |
| 🗳️ | Polls, votes | 1 |
| 💡 | Interesting idea | 0 |
| 📖 | Docs | 8 |
| 🦋 | Bluesky links | 1 |
| 🐦 | X/Twitter links (avoid if possible) | 7 |
| 🎨 | Visual demos (posted outside X) | 3 |
| 📅 | Events, conference partnerships | 3 |
| 🗓️ | Conferences | 2 |
| 💰 | Contests and hackathons with prizes | 1 |
| 📜 | Articles | 151 |
| 📦 | Releases, npm packages, plugins, repositories | 373 |
| 🔗 | Resources | 0 |
| 🤖 | Tools for AI / agents (skills, CLIs, MCPs…) | 11 |
| 🎥 | Videos | 15 |
| 🎙️ | Podcasts | 15 |

When an item fits several, pick the one that tells readers what they'll find when they click: a blog post announcing a release or a new project is 📦, a PR is 👀 even if it's big news.

## Headlines

```md
![React Native 0.88](/emails/issues/302/react-native-088.jpg)

[**React Native 0.88**](https://reactnative.dev/blog/2026/10/19/react-native-0.88)

The new release is out with one of the largest runtime changes in years! Events are now dispatched through the W3C [`EventTarget`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget) API by default. […]

Other key highlights include:

- **SceneDelegate on iOS** \- support for the `UIScene` lifecycle required by the iOS 27 SDK, added additively.
- **Variable fonts** \- `fontVariationSettings` on `Text` and `TextInput`, on Android and iOS, in object or CSS string form.

---
```

- A top banner image, then the bold title link. Prefer an image showing something meaningful, like a code screenshot (curator guide). Image rules are in the `twir-issue-images` skill.
- Then one paragraph with the big picture (what it is, why it's a big deal), and usually 3–6 bullets with a **bold label** and a short explanation. It can end with a catch-all line: "And a few more: …". Choose the bullets the way you choose release highlights: the authors' highlights first (see "Releases").
- `---` separates headlines from each other, and the last headline from the list.
- The tone can be more enthusiastic here: "A React Native release is not enough!".

## The intro

Rules:

- When Jan co-authors (check `authors` in the frontmatter), it opens with: `Hi everyone, [Seb](https://x.com/sebastienlorber) and [Jan](https://x.com/jaworek3211) here 👋!`.
- It **always ends with `Let's dive in!`**. Include that line in every intro draft.
- In between, it covers the week's biggest stories: React first, then mobile, then Other. Most often that's one short paragraph per section, but it's not mandatory.
- It leaves the sponsors out, except a sponsor's major news: propose it and let the editor decide (see "Sponsors and Fun" in `twir-editorial-line`).
- It's **skimmable**: readers scan it, they don't read it as prose. Short sentences, one per story, are the norm, not a flaw (see "Wording rules"). On #307, the editor kept "TanStack Query shared its v6 roadmap. Next.js is experimenting with a Go server." as two sentences.

Observed:

- It sets the mood of the week: "This week is rather quiet on the web side", "It's a heavy security week".
- Some personality: "Wow, 300 issues already!", "Upgrade now!". Bold is used sparingly for the main news (**React 19.3 is finally out**).
- Community asks happen occasionally (a poll, "reply by email").

## The issue title

```yaml
title: "This Week In React #302: Next.js, React Router, DevTools, Security, shadcn, Hydrogen, Vinext, Mutative, R3F | RN 0.88, Expo 58, Navigation, FastImage, Screens, Device Hub, Edge to Edge | TypeScript, PHP, CrUX, Rsdoctor, Astro"
```

- Three keyword groups (React | React Native | Other), separated by ` | `, with keywords separated by `, `.
- 5–10 keywords per group, usually 6–8 (observed).
- Rule from the editor: **keep the whole title under about 230 characters**, including the `This Week In React #<n>: ` prefix. Titles of #290–#308 measure 194–250. Trim first by shortening names readers still recognize (`Hook Form`, `Orbit`), then by dropping the last keywords of the Other group, which can go down to 5. On #309, the editor cut a 251-character draft to 216 this way.
- Short names readers recognize at a glance: projects, libraries, topics ("Security", "Design Systems"). Versions rarely, mostly for RN and Expo (`RN 0.88`, `Expo 58`).
- **Most impactful first** within each group: see "Ranking by impact" below.
- Sponsors stay out of it, except a sponsor's major news, as for the intro.
- Never put a backslash escape in it (`\#`, `\-`): it's a double-quoted YAML string.

## Ranking by impact

Rule (editor): **keyword order matters**, in the issue title and in the announcement tweet. Put the most important news first, the news that impacts the most readers.

- **Core news ranks high**: React core, React Native core, Expo, Next.js and other major frameworks. In #302's React Native group, `RN 0.88` comes first, then `Expo 58`.
- **But weigh coreness and impact together.** A tiny React core change ranks below a major release of a popular third-party library, like TanStack Query or Base UI.
- **Popularity isn't impact.** Rank by how many readers the news can change something for, not by the project's install count. A styled UI library release (Material UI) ranks low, even when it's popular: the editorial line keeps those at the edge of scope. A tool that could replace part of a widely used pipeline ranks higher, even when it's small. On #307, the editor kept Talata (a faster drop-in replacement for remark, now parsing MDX) in the title over Material UI 9.6.

The same principle orders 📦 releases inside a section list.

## Typography

- The Google Docs Markdown export adds escapes: `\-`, `\!`, `\#`, `\~`, `7\.`, `https\://`. They're harmless in the body and **must never be flagged in reviews**. You don't need to add them when you write MDX yourself.
- Curly quotes and apostrophes also come from Google Docs. Both curly and straight are fine.
- Use `→` for version ranges.
