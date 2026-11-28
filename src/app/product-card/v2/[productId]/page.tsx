import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/product-card/ProductDetail";
import { furnitureProducts } from "@/components/product-card/product-catalog";

export function generateStaticParams() { return furnitureProducts.map((product) => ({ productId: product.id })); }

export async function generateMetadata({ params }: { params: Promise<{ productId: string }> }): Promise<Metadata> {
  const { productId } = await params;
  const product = furnitureProducts.find((item) => item.id === productId);
  return { title: product ? `${product.title} | Furniture Product Card` : "Product not found" };
}

export default async function FurnitureDetailPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const product = furnitureProducts.find((item) => item.id === productId);
  if (!product) notFound();
  return <ProductDetail key={product.id} product={product} related={furnitureProducts.filter((item) => item.id !== product.id)} />;
}
