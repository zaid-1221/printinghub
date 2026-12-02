import { WHATSAPP_PHONE_E164 } from "@/lib/site-content";

export function buildWhatsAppQuoteUrl(productName?: string): string {
  const label = productName?.trim() || "your order";
  const text = `Hi Printing Hub, I want a quote for ${label}.`;
  const params = new URLSearchParams({
    phone: WHATSAPP_PHONE_E164,
    text,
  });
  return `https://api.whatsapp.com/send/?${params.toString()}`;
}