import { themes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";

const lightCodeTheme = themes.github;
const darkCodeTheme = themes.dracula;

const TwitterSvg =
  '<svg style="fill: #1DA1F2; vertical-align: middle; margin-left: 3px;" width="16" height="16" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M459.37 151.716c.325 4.548.325 9.097.325 13.645 0 138.72-105.583 298.558-298.558 298.558-59.452 0-114.68-17.219-161.137-47.106 8.447.974 16.568 1.299 25.34 1.299 49.055 0 94.213-16.568 130.274-44.832-46.132-.975-84.792-31.188-98.112-72.772 6.498.974 12.995 1.624 19.818 1.624 9.421 0 18.843-1.3 27.614-3.573-48.081-9.747-84.143-51.98-84.143-102.985v-1.299c13.969 7.797 30.214 12.67 47.431 13.319-28.264-18.843-46.781-51.005-46.781-87.391 0-19.492 5.197-37.36 14.294-52.954 51.655 63.675 129.3 105.258 216.365 109.807-1.624-7.797-2.599-15.918-2.599-24.04 0-57.828 46.782-104.934 104.934-104.934 30.213 0 57.502 12.67 76.67 33.137 23.715-4.548 46.456-13.32 66.599-25.34-7.798 24.366-24.366 44.833-46.132 57.827 21.117-2.273 41.584-8.122 60.426-16.243-14.292 20.791-32.161 39.308-52.628 54.253z"></path></svg>';

// Make email images easier to copy/paste into ConvertKit editor
function remarkPluginBadLinks() {
  const visit = require("unist-util-visit");

  function isJSDomain(url: string) {
    // Double check for perf, because the .js could be a legit pathname suffix
    // URL.hostname is reliable, but slower
    return (
      url.toLowerCase().endsWith(".js") &&
      new URL(url.toLowerCase()).hostname.endsWith(".js")
    );
  }

  return async (tree, file) => {
    visit(tree, "link", (node) => {
      if (node.url) {
        if (isJSDomain(node.url)) {
          throw new Error(
            `
            
This Week In React - Newsletter bug!            
            
Your newsletter Markdown content contains a bad link to '${node.url}'.

This happens because Google Docs automatically creates links for '${node.url}', leading to a broken newsletter link.
Please fix the link below in file ${file.path} at line ${node.position?.start?.line ?? "???"}:
${node.url}

`,
          );
        }
      }
    });
  };
}

function textOf(node) {
  return node.value ?? node.children?.map(textOf).join("") ?? "";
}

// Strip the "🤖 <type emoji>" context sub-items that agents add under links in drafts
// (see .agents/skills/twir-link-context). Top-level 🤖 items are AI tools: keep them
function remarkPluginStripAgentSubItems() {
  const visit = require("unist-util-visit");

  function isAgentItem(listItem, file) {
    const firstNode = listItem.children[0]?.children?.[0];
    if (firstNode?.type !== "text" || !firstNode.value.startsWith("🤖")) {
      return false;
    }
    if (/^🤖\s*\p{Extended_Pictographic}/u.test(firstNode.value)) {
      return true;
    }
    throw new Error(
      `

This Week In React - Newsletter bug!

A nested list item starts with 🤖 but no type emoji follows it.
It's ambiguous: an AI/agent link featured as a sub-item, or an agent context note missing its type emoji ("🤖 ✅ …").
Please review it manually in file ${file.path} at line ${listItem.position?.start?.line ?? "???"}:
${textOf(listItem.children[0])}

`,
    );
  }

  return async (tree, file) => {
    visit(tree, "listItem", (node) => {
      node.children = node.children.filter((child) => {
        if (child.type !== "list") {
          return true;
        }
        child.children = child.children.filter(
          (item) => !isAgentItem(item, file),
        );
        return child.children.length > 0;
      });
    });
  };
}

// Stop the build when a published issue still has "🚧 <emoji>" agent work that an
// editor hasn't reviewed. Old issues used "🚧 [link]" as an item emoji: allow it
function remarkPluginUnreviewedAgentWork() {
  const visit = require("unist-util-visit");

  return async (tree, file) => {
    if (file.data.frontMatter?.unlisted) {
      return;
    }
    visit(tree, "paragraph", (node) => {
      const firstNode = node.children[0];
      if (
        firstNode?.type === "text" &&
        /^🚧\s*\p{Extended_Pictographic}/u.test(firstNode.value)
      ) {
        throw new Error(
          `

This Week In React - Newsletter bug!

This published issue still contains agent work in progress (🚧) that an editor hasn't reviewed.
Review it, then remove the "🚧 " prefix, in file ${file.path} at line ${node.position?.start?.line ?? "???"}:
${textOf(node)}

`,
        );
      }
    });
  };
}

// Make email images easier to copy/paste into ConvertKit editor
function remarkPluginImage() {
  const visit = require("unist-util-visit");
  return async (tree) => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    visit(tree, "image", (node) => {
      if (node.url) {
        if (node.url.startsWith("/emails")) {
          node.url = `https://thisweekinreact.com${node.url}`;
        }
        if (node.url.startsWith("/fr/emails")) {
          node.url = `https://thisweekinreact.com/fr${node.url}`;
        }
      }
    });
  };
}

const config: Config = {
  future: {
    v4: {
      fasterByDefault: true,
      removeLegacyPostBuildHeadAttribute: true,
      siteStorageNamespacing: true,
      useCssCascadeLayers: true,
      mdx1CompatDisabledByDefault: false, // TODO enable this later
    },
  },

  title: "This Week In React",
  tagline: "Stay up-to-date now!",
  url: "https://thisweekinreact.com",
  baseUrl: "/",
  onBrokenLinks: "throw",

  customFields: {
    isVercelPreview: process.env.VERCEL_ENV === "preview",
  },

  // See https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs
  // favicon: "/favicon/favicon.ico",
  headTags: [
    {
      tagName: "link",
      attributes: {
        rel: "icon",
        href: "/favicon/favicon.ico",
        sizes: "any",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "icon",
        href: "/favicon/favicon.svg",
        type: "image/svg+xml",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "apple-touch-icon",
        href: "/favicon/apple-touch-icon.png",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "manifest",
        href: "/favicon/site.webmanifest",
      },
    },
  ],

  i18n: {
    defaultLocale: "en",
    locales: ["en", "fr"],
    localeConfigs: {
      en: {
        label: "🇬🇧 English",
      },
      fr: {
        label: "🇫🇷 Français",
      },
    },
  },

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
    mdx1Compat: {
      // TODO disable them
    },
    parseFrontMatter: async (params) => {
      // Reuse the default parser
      const result = await params.defaultParseFrontMatter(params);

      const isPartial =
        params.filePath.includes("/_") || params.filePath.includes("\\_");

      if (isPartial) {
        return result;
      }

      // TODO fix weird undefined case!
      const isDefaultLocale =
        process.env.DOCUSAURUS_CURRENT_LOCALE === "undefined" ||
        typeof process.env.DOCUSAURUS_CURRENT_LOCALE === "undefined" ||
        process.env.DOCUSAURUS_CURRENT_LOCALE === "en";
      const isI18n = params.filePath.includes("/i18n/");

      if (isDefaultLocale) {
        result.frontMatter.isTranslationMissing = false;
      } else {
        result.frontMatter.isTranslationMissing = !isI18n;
      }

      return result;
    },
  },

  clientModules: [
    require.resolve("./src/clientModules/posthog.ts"),
    require.resolve("./src/clientModules/restoreWorkflowQueryStringParams.ts"),
  ],

  themes: ["@docusaurus/theme-live-codeblock"],

  presets: [
    [
      "classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      {
        docs: false,
        blog: false,
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
        gtag: {
          trackingID: "G-WMDM3YHXPR",
          anonymizeIP: true,
        },
      },
    ],
  ],

  plugins: [
    "vercel-analytics",
    ["./plugins/gtm", { trackingID: "GTM-TRTJQ6M" }],
    [
      "content-blog",
      {
        id: "articles",
        path: "articles",
        showReadingTime: true,
        routeBasePath: "/articles",
        blogTitle: "Articles",
        blogDescription: "Articles published on the This Week In React blog",
        blogSidebarTitle: "Articles",
        blogSidebarCount: "ALL",
        onUntruncatedBlogPosts: "ignore",
        postsPerPage: 10,
        feedOptions: {
          title: "This Week In React - Articles",
          description: "Articles published on the This Week In React blog",
        },
      },
    ],
    [
      "content-blog",
      {
        id: "newsletter",
        path: "newsletter",
        routeBasePath: "/newsletter",
        showReadingTime: true,
        blogTitle: "Newsletter",
        blogDescription:
          "Weekly issues of the This Week In React curation newsletter",
        blogSidebarTitle: "Issues",
        blogSidebarCount: "ALL",
        onInlineAuthors: "ignore",
        postsPerPage: 10,
        beforeDefaultRemarkPlugins: [
          // First, so the other plugins don't check links that get stripped
          remarkPluginStripAgentSubItems,
          remarkPluginUnreviewedAgentWork,
          remarkPluginImage,
          remarkPluginBadLinks,
        ],
        feedOptions: {
          title: "This Week In React - Newsletter",
          description:
            "Weekly issues of the This Week In React curation newsletter",
          createFeedItems: async (options) => {
            // Help reduce RSS feed bandwidth consumption
            // See https://github.com/facebook/docusaurus/pull/8378#issuecomment-1651277331
            const feedMaxSize = 5;
            const blogPosts = options.blogPosts.filter(
              (_, index) => index < feedMaxSize,
            );
            return options.defaultCreateFeedItems({
              ...options,
              blogPosts,
            });
          },
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    {
      image: "/img/TWIR_POST.jpg",
      algolia: {
        appId: "HVX722ICC6",
        apiKey: "a24fdccebf5c0a3194349b5d4777b3b0",
        indexName: "thisweekinreact",
      },
      /*
      announcementBar: {
        id: "subscribe-now-v1",
        content: "NOOP - to swizzle",
        backgroundColor: "#fafbfc",
        textColor: "#091E42",
        isCloseable: true,
      },
       */
      navbar: {
        title: "This Week In React",
        logo: {
          alt: "This Week In React Logo",
          src: "/img/TWIR_LOGO_SIMPLE_NOBG.png",
          width: 32,
          height: 32,
        },
        items: [
          { to: "/articles", label: "Articles", position: "left" },
          { to: "/newsletter", label: "Newsletter", position: "left" },
          { to: "https://slo.im/thread", label: "Thread", position: "left" },
          /*{
            type: "custom-twitterThread",
            to: "https://slo.im/thread",
            label: "Thread",
            position: "left",
          },
           */
          { to: "/sponsor", label: "Sponsor", position: "left" },
          { type: "localeDropdown", position: "right" },
        ],
      },
      footer: {
        style: "dark",
        links: [
          {
            title: "This Week In React",
            items: [
              {
                label: "📜 Articles",
                to: "/articles",
              },
              {
                label: "📨 Newsletter",
                to: "/newsletter",
              },
              {
                label: "🐦 Thread", // TODO custom footer item for Twitter svg?
                to: "https://slo.im/thread",
              },
              {
                label: "💸 Sponsor",
                href: "/sponsor",
              },
              {
                label: "👥 Discord",
                href: "https://thisweekinreact.com/discord",
              },
            ],
          },
          {
            title: "Sébastien Lorber",
            items: [
              {
                label: "Twitter",
                href: "https://twitter.com/sebastienlorber",
              },
              {
                label: "Website",
                href: "https://sebastienlorber.com",
              },
              {
                label: "GitHub",
                href: "https://github.com/slorber",
              },
              {
                label: "Dev",
                href: "https://dev.to/sebastienlorber",
              },
              {
                label: "Hashnode",
                href: "https://hashnode.com/@sebastienlorber",
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Sébastien Lorber. Built with Docusaurus.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    },
};

export default config;
