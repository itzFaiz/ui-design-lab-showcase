import { Badge } from "@/components/ui/badge";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export default function ContactV1() {
  const group = getPageGroup("contact");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
      <Badge variant="secondary">Contact · v1</Badge>
      <h1 className="text-3xl font-semibold tracking-tight">Contact page</h1>
      <p className="max-w-md text-muted-foreground">
        Placeholder route ready for a design pass.
      </p>

      {group ? (
        <PreviewToolbar
          pageTitle="Contact"
          siblings={group.variants}
          activeSlug="v1"
        />
      ) : null}
    </div>
  );
}
