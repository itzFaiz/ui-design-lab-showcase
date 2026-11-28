import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

import { PortfolioV4Experience } from "./portfolio-v4-experience";

export default function PortfolioV4Page() {
  const group = getPageGroup("portfolio");

  return (
    <>
      <PortfolioV4Experience />
      {group ? (
        <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="v4" />
      ) : null}
    </>
  );
}
