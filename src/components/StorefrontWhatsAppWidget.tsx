import { WHATSAPP_LOGO_PATH } from "@/lib/whatsapp-icon";
import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";

type StorefrontWhatsAppWidgetProps = {
  productName?: string;
};

export function StorefrontWhatsAppWidget({
  productName,
}: StorefrontWhatsAppWidgetProps) {
  const href = buildWhatsAppQuoteUrl(productName ?? "printing");

  return (
    <aside className="ip-whatsapp-fab" data-purpose="whatsapp-widget">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="ip-whatsapp-fab__button"
        aria-label="Chat with us on WhatsApp"
      >
        <span className="ip-whatsapp-fab__icon" aria-hidden>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            width="32"
            height="32"
          >
            <path d={WHATSAPP_LOGO_PATH} />
          </svg>
        </span>
        <span className="ip-whatsapp-fab__label">WhatsApp</span>
      </a>
    </aside>
  );
}