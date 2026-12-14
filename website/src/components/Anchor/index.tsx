import React from "react";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import { useAnchorTargetClassName } from "@docusaurus/theme-common";

// Link target for content that has no heading, like a list item
export default function Anchor({ id }: { id: string }) {
  // Without this, the build reports links to this id as broken anchors
  useBrokenLinks().collectAnchor(id);
  return <span id={id} className={useAnchorTargetClassName(id)} />;
}
