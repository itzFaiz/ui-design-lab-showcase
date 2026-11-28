import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

import { PortfolioV3Experience } from "./portfolio-v3-experience";

export default function PortfolioV3Page() {
  const group = getPageGroup("portfolio");

  return (
    <>
      <PortfolioV3Experience />
      {group ? (
        <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="v3" />
      ) : null}
    </>
  );
}
