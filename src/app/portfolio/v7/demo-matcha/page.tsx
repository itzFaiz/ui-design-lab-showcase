import type { Metadata } from "next";
import MatchaSelector from "@/components/product-card/MatchaSelector";

export const metadata: Metadata = { title: "Matcha Studio | Live Case Study" };

export default function MatchaCaseStudyDemo() {
  return <MatchaSelector autoPlay={false} />;
}
