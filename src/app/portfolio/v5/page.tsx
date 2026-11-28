import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

import { PortfolioV5Experience } from "./portfolio-v5-experience";

export default function PortfolioV5Page() {
  const group = getPageGroup("portfolio");

  return (
    <>
      <PortfolioV5Experience />
      {group ? (
        <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="v5" />
      ) : null}
    </>
  );
}
