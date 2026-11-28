import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { WorkstationSequence } from "@/components/portfolio/developer-3d/WorkstationSequence";
import { getPageGroup } from "@/lib/pages-registry";

export default function Developer3DPortfolioPage() {
  const group = getPageGroup("portfolio");

  return (
    <>
      <WorkstationSequence />
      {group ? (
        <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="3d-developer" />
      ) : null}
    </>
  );
}

