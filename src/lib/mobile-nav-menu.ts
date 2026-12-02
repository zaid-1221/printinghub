export type MobileNavLink = { href: string; label: string };

export type MobileNavGroup = {
  label: string;
  hubHref: string;
  children: MobileNavLink[];
};

/** Subcollections for mobile accordion (aligned with theme menu drawer). */
export const MOBILE_NAV_GROUPS: MobileNavGroup[] = [
  {
    label: "Business Corporate",
    hubHref: "/collections/business-corporate",
    children: [
      { href: "/collections/pen", label: "Pen" },
      { href: "/collections/calendar", label: "Calendar" },
      { href: "/collections/notebook", label: "Notebook" },
      { href: "/collections/booklet", label: "Booklet" },
      { href: "/collections/wallet", label: "Wallet" },
      { href: "/collections/business-cards", label: "Business Cards" },
      { href: "/collections/usb", label: "USB" },
      { href: "/collections/keychain", label: "Keychain" },
      { href: "/collections/cap", label: "Cap" },
      { href: "/collections/bottle", label: "Bottle" },
      { href: "/collections/envelope", label: "Envelope" },
      { href: "/collections/paper-bag", label: "Paper Bag" },
    ],
  },
  {
    label: "Wedding",
    hubHref: "/collections/premium-wedding-cards",
    children: [
      { href: "/collections/nikahnama", label: "Nikahnama" },
      { href: "/collections/favor-bags", label: "Favor Bags" },
      { href: "/collections/wax-seals-and-stamps", label: "Wax Seals & Stamps" },
      { href: "/collections/acrylic-wedding-cards", label: "Acrylic Wedding Cards" },
      { href: "/collections/budget-friendly-cards", label: "Budget Friendly Cards" },
      { href: "/collections/premium-wedding-cards", label: "Premium Wedding Cards" },
      { href: "/collections/menu-cards", label: "Menu Cards" },
      { href: "/collections/bid-boxes", label: "Bid Boxes" },
      { href: "/collections/acrylic-boxes", label: "Acrylic Boxes" },
      { href: "/collections/e-cards", label: "E-cards" },
    ],
  },
  {
    label: "Packaging Solutions",
    hubHref: "/collections/corrugated-box",
    children: [
      { href: "/collections/corrugated-box", label: "Corrugated Box" },
      { href: "/collections/magnet-box", label: "Magnet Box" },
      { href: "/collections/shopping-bags", label: "Shopping Bags" },
      { href: "/collections/labels", label: "Labels" },
      { href: "/collections/flyers", label: "Flyers" },
    ],
  },
];

export const MOBILE_NAV_FLAT: MobileNavLink[] = [
  { href: "/about", label: "About Us" },
  { href: "/quote", label: "Book an Appointment" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact-us", label: "Contact Us" },
];