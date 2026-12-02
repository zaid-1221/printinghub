import { buildWhatsAppQuoteUrl } from "@/lib/whatsapp";

type WhatsAppQuoteButtonProps = {
  productName?: string;
  className?: string;
  variant?: "primary" | "compact";
};

export function WhatsAppQuoteButton({
  productName,
  className = "",
  variant = "primary",
}: WhatsAppQuoteButtonProps) {
  const href = buildWhatsAppQuoteUrl(productName);
  const label =
    variant === "compact" ? "WhatsApp quote" : "Get a WhatsApp quote";

  return (
    <a
      className={`ip-wa-quote ip-wa-quote--${variant} ${className}`.trim()}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      <svg aria-hidden viewBox="0 0 32 32" width="22" height="22" fill="currentColor">
        <path d="M16 .396c-8.837 0-16 7.163-16 16 0 2.837.74 5.623 2.147 8.06l-2.26 8.208 8.418-2.207c2.356 1.285 5.025 1.939 7.695 1.939h.01c8.837 0 16-7.163 16-16 0-4.27-1.66-8.278-4.678-11.303-3.015-3.025-7.033-4.697-11.322-4.697zm7.29-9.78c-.396-.198-2.356-1.162-2.724-1.291-.365-.136-.635-.198-.905.198s-1.039 1.291-1.271 1.557c-.229.26-.469.292-.865.094-.396-.198-1.672-.615-3.183-1.963-1.176-1.05-1.976-2.347-2.204-2.744-.229-.396-.024-.61.174-.807.182-.18.396-.469.594-.703.198-.24.26-.406.396-.667.136-.26.068-.5-.034-.698-.094-.198-.865-2.084-1.188-2.853-.312-.75-.628-.646-.865-.646-.224 0-.482-.028-.74-.028s-.677.094-1.033.469c-.354.375-1.354 1.322-1.354 3.223s1.385 3.74 1.578 3.996c.198.26 2.729 4.163 6.614 5.834.925.396 1.646.635 2.207.812.927.293 1.771.25 2.438.152.745-.111 2.356-.963 2.688-1.89.333-.927.333-1.719.229-1.89-.099-.177-.365-.281-.76-.479z" />
      </svg>
      <span>{label}</span>
    </a>
  );
}