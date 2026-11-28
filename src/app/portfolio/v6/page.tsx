import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

import { PortfolioV6Experience } from "./portfolio-v6-experience";

export default function PortfolioV6Page() {
  const group = getPageGroup("portfolio");

  return (
    <>
      <PortfolioV6Experience />
      {group ? (
        <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="v6" />
      ) : null}
    </>
  );
}
