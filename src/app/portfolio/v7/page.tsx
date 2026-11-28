import type { Metadata } from "next";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { DeveloperDesk } from "@/components/portfolio/developer-desk/DeveloperDesk";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = {
  title: "Faizan's Developer Desk | UI Design Lab",
  description: "An interactive developer portfolio with a reactive robot, project explorer, terminal, and build playground.",
};

export default function PortfolioV7Page() {
  const group = getPageGroup("portfolio");
  return <><DeveloperDesk />{group ? <PreviewToolbar pageTitle="Portfolio" siblings={group.variants} activeSlug="v7" /> : null}</>;
}
