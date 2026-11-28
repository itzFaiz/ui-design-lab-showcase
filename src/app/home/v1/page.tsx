import { Sparkles, Zap, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const features = [
  {
    icon: Sparkles,
    title: "Thoughtful defaults",
    description: "Sensible starting points you can override per project.",
  },
  {
    icon: Zap,
    title: "Fast to iterate",
    description: "Swap layouts and components without touching data logic.",
  },
  {
    icon: ShieldCheck,
    title: "Accessible by default",
    description: "Built on Radix primitives for solid a11y behavior.",
  },
];

export default function HomeV1() {
  const group = getPageGroup("home");

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <Badge variant="secondary" className="mb-4">
        Design variant 1
      </Badge>
      <h1 className="max-w-2xl text-balance text-center text-4xl font-semibold tracking-tight sm:text-5xl">
        A clean starting point for your next idea
      </h1>
      <p className="mt-4 max-w-xl text-balance text-center text-muted-foreground">
        Replace this copy and layout with your own design. Everything here is
        plain shadcn/ui components you can restyle freely.
      </p>
      <div className="mt-8 flex gap-3">
        <Button size="lg">Get started</Button>
        <Button size="lg" variant="outline">
          Learn more
        </Button>
      </div>

      <div className="mt-20 grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <feature.icon className="size-5 text-primary" />
              <CardTitle className="text-base">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {feature.description}
            </CardContent>
          </Card>
        ))}
      </div>

      {group ? (
        <PreviewToolbar
          pageTitle="Home"
          siblings={group.variants}
          activeSlug="v1"
        />
      ) : null}
    </div>
  );
}
