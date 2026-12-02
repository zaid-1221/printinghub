import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Your cart",
};

export default function CartPage() {
  redirect("/?cart=open");
}