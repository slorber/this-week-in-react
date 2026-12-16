import React, { Children } from "react";
import MDXComponents from "@theme-original/MDXComponents";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

import BrowserWindow from "@site/src/components/BrowserWindow";
import Anchor from "@site/src/components/Anchor";

import SponsoringTabs, {
  SponsoringTabsStats,
  SponsoringTabsTestimonials,
  SponsoringTabsFirstSponsor,
  SponsoringTabsSecondSponsor,
  SponsoringTabsQuickLinkSponsor,
} from "./SponsoringTabs";

import SubscribeFormEmbed from "./SubscribeFormEmbed";
import useBaseUrl from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";

// A Vercel preview shows its own email images: production doesn't have the ones a pull request adds.
// At render time, because the cache of compiled MDX is shared between environments.
// See https://github.com/slorber/this-week-in-react/pull/86
function useEmailImageUrl(url: string | undefined): string | undefined {
  const { siteConfig } = useDocusaurusContext();
  return siteConfig.customFields.isVercelPreview
    ? url?.replace(/^https:\/\/thisweekinreact\.com(?=\/(fr\/)?emails\/)/, "")
    : url;
}

export default {
  ...MDXComponents,
  SubscribeFormEmbed,
  Tabs,
  TabItem,
  BrowserWindow,
  Anchor,
  SponsoringTabs,
  SponsoringTabsStats,
  SponsoringTabsTestimonials,
  SponsoringTabsFirstSponsor,
  SponsoringTabsSecondSponsor,
  SponsoringTabsQuickLinkSponsor,
  Todo: () => (
    <img src={require("@site/static/img/todo.png").default} alt={"TODO"} />
  ),
  img: (props: React.ComponentProps<"img">) => (
    <MDXComponents.img {...props} src={useEmailImageUrl(props.src)} />
  ),
  hr: () => {
    let imgUrl = useBaseUrl("/emails/separators/christmas.png");

    // Make it easier to copy/paste emails into ConvertKit editor
    if (process.env.NODE_ENV === "production") {
      imgUrl = "https://thisweekinreact.com" + imgUrl;
    }
    imgUrl = useEmailImageUrl(imgUrl);
    return (
      <div role="separator" style={{ textAlign: "center", margin: "10px 0" }}>
        <img
          className="separator"
          src={imgUrl}
          width="600"
          height="64"
          style={{
            width: "100%",
            maxWidth: 600,
            margin: "0 auto",
            objectFit: "contain",
          }}
        />
      </div>
    );
  },
};
