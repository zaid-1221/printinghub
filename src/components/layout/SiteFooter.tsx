import Image from "next/image";
import Link from "next/link";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import {
  CONTACT_EMAIL,
  GOOGLE_MAPS_STUDIO_URL,
  LAHORE_ADDRESS,
  SOCIAL_FACEBOOK_URL,
  SOCIAL_INSTAGRAM_URL,
  SOCIAL_TIKTOK_URL,
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_PHONE_E164,
  WORKING_HOURS,
} from "@/lib/site-content";

type FooterNavItem = {
  href: string;
  label: string;
};

const QUICK_LINKS: FooterNavItem[] = [
  { href: "/collections/premium-wedding-cards", label: "Wedding Stationery" },
  { href: "/collections/corrugated-box", label: "Packaging Solutions" },
  { href: "/printing-services-lahore", label: "Printing Services Lahore" },
  { href: "/quote", label: "Book an Appointment" },
];

const POLICY_LINKS: FooterNavItem[] = [
  { href: "/policies/privacy-policy", label: "Privacy Policy" },
  { href: "/policies/terms-of-service", label: "Terms of Service" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About Us" },
  { href: "/contact-us", label: "Contact Us" },
];

const SEO_LINKS: FooterNavItem[] = [
  { href: "/custom-boxes-pakistan", label: "Custom Boxes Pakistan" },
  { href: "/wedding-cards-lahore", label: "Wedding Cards Lahore" },
  { href: "/business-cards-lahore", label: "Business Cards Lahore" },
  { href: "/sticker-printing-pakistan", label: "Sticker Printing Pakistan" },
];

const SOCIAL_LINKS = [
  {
    href: SOCIAL_FACEBOOK_URL,
    label: "Facebook",
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M9.1875 13.5223V21H13.2656V13.5223H16.3066L16.9395 10.084H13.2656V8.86758C13.2656 7.05 13.9793 6.35391 15.8215 6.35391C16.3945 6.35391 16.8551 6.36797 17.1223 6.39609V3.27773C16.6195 3.14062 15.3891 3 14.6789 3C10.9207 3 9.1875 4.77539 9.1875 8.60391V10.084H6.86719V13.5223H9.1875Z" />
      </svg>
    ),
  },
  {
    href: SOCIAL_INSTAGRAM_URL,
    label: "Instagram",
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M11.7255 3C9.35597 3 9.0586 3.01036 8.12796 3.05271C7.19914 3.09525 6.56515 3.2423 6.0104 3.45806C5.43656 3.68091 4.9498 3.97902 4.46485 4.46416C3.97953 4.94913 3.68144 5.43591 3.45787 6.00958C3.24157 6.56453 3.09434 7.19872 3.05253 8.12721C3.01091 9.05788 3 9.35544 3 11.725C3 14.0946 3.01054 14.391 3.05271 15.3217C3.09543 16.2506 3.24248 16.8846 3.45805 17.4393C3.68107 18.0132 3.97917 18.5 4.4643 18.9849C4.94907 19.4703 5.43584 19.7691 6.00931 19.9919C6.56442 20.2077 7.1986 20.3548 8.12724 20.3973C9.05787 20.4396 9.35506 20.45 11.7244 20.45C14.094 20.45 14.3905 20.4396 15.3211 20.3973C16.25 20.3548 16.8847 20.2077 17.4398 19.9919C18.0135 19.7691 18.4995 19.4703 18.9843 18.9849C19.4696 18.5 19.7677 18.0132 19.9912 17.4395C20.2057 16.8846 20.353 16.2504 20.3966 15.3219C20.4384 14.3912 20.4493 14.0946 20.4493 11.725C20.4493 9.35544 20.4384 9.05806 20.3966 8.12739C20.353 7.19854 20.2057 6.56453 19.9912 6.00976C19.7677 5.43591 19.4696 4.94913 18.9843 4.46416C18.4989 3.97884 18.0136 3.68073 17.4393 3.45806C16.8831 3.2423 16.2487 3.09525 15.3199 3.05271C14.3892 3.01036 14.093 3 11.7227 3H11.7255ZM10.9428 4.57232C11.1751 4.57195 11.4343 4.57232 11.7255 4.57232C14.055 4.57232 14.3311 4.58068 15.251 4.62249C16.1016 4.66139 16.5633 4.80353 16.8709 4.92295C17.278 5.08109 17.5683 5.27014 17.8735 5.57551C18.1789 5.88089 18.3679 6.17172 18.5264 6.57889C18.6458 6.88608 18.7881 7.34778 18.8269 8.19846C18.8687 9.11822 18.8777 9.39452 18.8777 11.723C18.8777 14.0515 18.8687 14.3278 18.8269 15.2475C18.788 16.0982 18.6458 16.5599 18.5264 16.8671C18.3683 17.2743 18.1789 17.5642 17.8735 17.8694C17.5681 18.1748 17.2782 18.3638 16.8709 18.522C16.5637 18.6419 16.1016 18.7837 15.251 18.8226C14.3313 18.8644 14.055 18.8735 11.7255 18.8735C9.39578 18.8735 9.11968 18.8644 8.19994 18.8226C7.34928 18.7833 6.8876 18.6412 6.57987 18.5218C6.17271 18.3636 5.88189 18.1746 5.57652 17.8692C5.27116 17.5638 5.08212 17.2737 4.92362 16.8664C4.8042 16.5592 4.66188 16.0975 4.62316 15.2468C4.58136 14.3271 4.573 14.0508 4.573 11.7208C4.573 9.39088 4.58136 9.11604 4.62316 8.19628C4.66206 7.3456 4.8042 6.8839 4.92362 6.57634C5.08176 6.16917 5.27116 5.87834 5.57652 5.57297C5.88189 5.26759 6.17271 5.07855 6.57987 4.92005C6.88741 4.80008 7.34928 4.6583 8.19994 4.61921C9.0048 4.58286 9.31671 4.57195 10.9428 4.57014V4.57232ZM16.3827 6.02103C15.8046 6.02103 15.3357 6.48945 15.3357 7.06767C15.3357 7.6457 15.8046 8.11467 16.3827 8.11467C16.9607 8.11467 17.4296 7.6457 17.4296 7.06767C17.4296 6.48964 16.9607 6.02067 16.3827 6.02067V6.02103ZM11.7255 7.24435C9.25109 7.24435 7.24495 9.25055 7.24495 11.725C7.24495 14.1994 9.25109 16.2047 11.7255 16.2047C14.1998 16.2047 16.2053 14.1994 16.2053 11.725C16.2053 9.25055 14.1997 7.24435 11.7253 7.24435H11.7255ZM11.7255 8.81667C13.3315 8.81667 14.6337 10.1187 14.6337 11.725C14.6337 13.3311 13.3315 14.6333 11.7255 14.6333C10.1192 14.6333 8.81722 13.3311 8.81722 11.725C8.81722 10.1187 10.1192 8.81667 11.7255 8.81667Z" />
      </svg>
    ),
  },
  {
    href: SOCIAL_TIKTOK_URL,
    label: "TikTok",
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0115.54 3h-3.09v12.4a2.592 2.592 0 01-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 004.3 1.38V7.3a4.41 4.41 0 01-1-.48z" />
      </svg>
    ),
  },
] as const;

const TRUST_ITEMS = [
  {
    title: "Customer Service",
    detail: WORKING_HOURS,
    href: "/contact-us",
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M8 12h.01M12 12h.01M16 12h.01M6 20l1.5-3H18a2 2 0 002-2V8a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h1.5z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Contact Us",
    detail: `WhatsApp: ${WHATSAPP_PHONE_DISPLAY}`,
    href: `https://api.whatsapp.com/send/?phone=${WHATSAPP_PHONE_E164}`,
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Get in Touch",
    detail: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 6h16v12H4z" strokeLinejoin="round" />
        <path d="M4 8l8 5 8-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Address",
    detail: LAHORE_ADDRESS,
    href: GOOGLE_MAPS_STUDIO_URL,
    external: true,
    icon: (
      <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 11a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
        <path d="M19 10c0 5.25-7 9-7 9s-7-3.75-7-9a7 7 0 1114 0z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
] as const;

type TrustItem = (typeof TRUST_ITEMS)[number];

function FooterNavLink({ item }: { item: FooterNavItem }) {
  return (
    <Link className="ip-footer__link" href={item.href}>
      <span className="ip-footer__link-dot" aria-hidden />
      <span className="ip-footer__link-label">{item.label}</span>
    </Link>
  );
}

function TrustCard({ item }: { item: TrustItem }) {
  const content = (
    <>
      <span className="ip-footer__trust-icon" aria-hidden>
        {item.icon}
      </span>
      <div className="ip-footer__trust-copy">
        <p className="ip-footer__trust-title">{item.title}</p>
        <p className="ip-footer__trust-detail">{item.detail}</p>
      </div>
    </>
  );

  const isInternal = item.href.startsWith("/");

  if (isInternal) {
    return (
      <Link className="ip-footer__trust-item" href={item.href}>
        {content}
      </Link>
    );
  }

  return (
    <a
      className="ip-footer__trust-item"
      href={item.href}
      {...("external" in item && item.external
        ? { rel: "noopener noreferrer", target: "_blank" }
        : {})}
    >
      {content}
    </a>
  );
}

export function SiteFooter() {
  return (
    <footer className="ip-footer" role="contentinfo">
      <div className="ip-footer__trust">
        <div className="ip-footer__inner">
          <ul className="ip-footer__trust-list">
            {TRUST_ITEMS.map((item) => (
              <li key={item.title}>
                <TrustCard item={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ip-footer__main">
        <div className="ip-footer__inner ip-footer__grid">
          <div className="ip-footer__col ip-footer__col--brand">
            <Link className="ip-footer__logo" href="/">
              <Image
                alt="Printing Hub"
                className="ip-footer__logo-img"
                height={240}
                src="/printing-hub-logo-footer.png"
                width={485}
              />
            </Link>
            <p className="ip-footer__tagline">Create. Innovate. Succeed.</p>
            <p className="ip-footer__blurb">
              Premium custom printing, bespoke packaging, and nationwide dispatch
              across Pakistan — one partner for your brand.
            </p>
            <ul className="ip-footer__social" aria-label="Social media">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.href}>
                  <a
                    aria-label={social.label}
                    className="ip-footer__social-link"
                    href={social.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ip-footer__col">
            <h2 className="ip-footer__heading">Quick Links</h2>
            <ul className="ip-footer__links">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterNavLink item={link} />
                </li>
              ))}
            </ul>
          </div>

          <div className="ip-footer__col">
            <h2 className="ip-footer__heading">Policies &amp; Help</h2>
            <ul className="ip-footer__links">
              {POLICY_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterNavLink item={link} />
                </li>
              ))}
            </ul>
          </div>

          <div className="ip-footer__col">
            <h2 className="ip-footer__heading">Services</h2>
            <ul className="ip-footer__links">
              {SEO_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterNavLink item={link} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="ip-footer__bar">
        <div className="ip-footer__inner ip-footer__bar-row">
          <p className="ip-footer__copyright">
            © <CopyrightYear /> Printing Hub Pakistan. All rights reserved.
          </p>
          <p className="ip-footer__badge">
            <svg aria-hidden fill="currentColor" height="16" viewBox="0 0 24 24" width="16">
              <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04M12 9c2.485 0 4.5 1.69 4.5 3.775S14.485 16.55 12 16.55 7.5 14.86 7.5 12.775 9.515 9 12 9z" />
            </svg>
            Proudly Pakistani precision printing
          </p>
        </div>
      </div>
    </footer>
  );
}