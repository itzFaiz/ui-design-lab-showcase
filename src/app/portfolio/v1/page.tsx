import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

import { DeveloperPortfolioExperience } from "./portfolio-experience";

export default function PortfolioV1() {
  const group = getPageGroup("portfolio");

  return (
    <>
      <DeveloperPortfolioExperience />
      {group ? (
        <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="v1" />
      ) : null}
    </>
  );
}
