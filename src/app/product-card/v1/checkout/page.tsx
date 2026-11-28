import type { Metadata } from "next";
import { FootwearCheckout } from "@/components/product-card/footwear/FootwearCheckout";

export const metadata: Metadata = { title: "Demo Checkout | Stride" };

export default function CheckoutPage() { return <FootwearCheckout />; }
