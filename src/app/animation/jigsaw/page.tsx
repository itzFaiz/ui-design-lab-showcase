import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

import JigsawExperience from "./jigsaw-game";

export default function AnimationJigsawPage() {
  const group = getPageGroup("animation");

  return (
    <>
      <JigsawExperience />
      {group ? (
        <PreviewToolbar pageTitle="Animation" siblings={group.variants} activeSlug="jigsaw" />
      ) : null}
    </>
  );
}