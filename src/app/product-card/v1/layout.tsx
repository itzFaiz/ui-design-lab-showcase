import type { ReactNode } from "react";
import { FootwearShell } from "@/components/product-card/footwear/FootwearShell";

export default function Layout({ children }: { children: ReactNode }) {
  return <FootwearShell>{children}</FootwearShell>;
}
