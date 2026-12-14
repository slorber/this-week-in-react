import React, { type ReactNode } from "react";
import Homepage from "@site/src/pages/_homepage";
import { ProvideExperimentContext } from "@site/src/components/ExperimentContext";

export default function Home(): ReactNode {
  return (
    <ProvideExperimentContext experiment="no-layout">
      <Homepage />
    </ProvideExperimentContext>
  );
}
