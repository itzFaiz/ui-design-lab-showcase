import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FashionDetail from "@/components/product-card/fashion/FashionDetail";
import { fashionProducts } from "@/components/product-card/fashion/fashion-catalog";

export function generateStaticParams() { return fashionProducts.map(product => ({ productId: product.id })); }
export async function generateMetadata({ params }: { params: Promise<{ productId: string }> }): Promise<Metadata> {
  const { productId } = await params;
  const product = fashionProducts.find(item => item.id === productId);
  return { title: product ? `${product.name} | Forme` : "Product not found" };
}
export default async function FashionProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const product = fashionProducts.find(item => item.id === productId);
  if (!product) notFound();
  return <main><FashionDetail key={product.id} product={product} /></main>;
}
