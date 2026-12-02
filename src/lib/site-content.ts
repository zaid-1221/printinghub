export const LAHORE_ADDRESS =
  "786 Plaza, 1st Floor, Machli Mandi, Urdu Bazar, Lahore, Pakistan";

export const LAHORE_ADDRESS_ALT = LAHORE_ADDRESS;

export const CONTACT_EMAIL = "Printinghub.pk@gmail.com";

export const WHATSAPP_PHONE_E164 = "923001011107";

export const WHATSAPP_PHONE_DISPLAY = "+92 300 1011107";

export const GOOGLE_MAPS_STUDIO_URL =
  "https://maps.google.com/?q=786+Plaza+Machli+Mandi+Urdu+Bazar+Lahore+Pakistan";

/** Embed URL for in-page map (no API key; same query as GOOGLE_MAPS_STUDIO_URL). */
export const GOOGLE_MAPS_STUDIO_EMBED_URL =
  "https://www.google.com/maps?q=786+Plaza+Machli+Mandi+Urdu+Bazar+Lahore+Pakistan&hl=en&z=17&output=embed";

export const SOCIAL_FACEBOOK_URL = "https://www.facebook.com/printinghub.pk";

export const SOCIAL_INSTAGRAM_URL = "https://www.instagram.com/printinghub.pk/";

export const SOCIAL_TIKTOK_URL = "https://www.tiktok.com/@printinghub.pk";

export const WORKING_HOURS = "24/7 · Seven days a week";

export const LAHORE_AREAS = [
  "DHA",
  "Gulberg",
  "Johar Town",
  "Model Town",
  "Bahria Town",
  "Cantt",
  "Others",
] as const;

export const DELIVERY_CITIES = [
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Sialkot",
  "Peshawar",
  "Others",
] as const;

export type FaqItem = {
  question: string;
  answer: string;
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How long does delivery take?",
    answer:
      "Lahore orders usually ship in 3–7 working days after approval. Nationwide delivery across Pakistan typically takes 5–12 working days depending on product and courier. Rush jobs may be available — ask on WhatsApp.",
  },
  {
    question:
      "What is GSM, and which paper should I choose — 300 GSM, 350 GSM, matte or gloss?",
    answer:
      "GSM is paper weight per square metre — higher GSM feels thicker and more premium. Use 300 GSM for everyday cards and invites; 350 GSM for luxury wedding or business cards. Matte suits elegant, readable designs; gloss adds shine and colour pop for marketing pieces.",
  },
  {
    question: "CMYK vs RGB — which file format should I send?",
    answer:
      "Send print-ready PDF or high-resolution PNG/JPEG in CMYK when possible. RGB screens look brighter than ink; we convert files carefully, but CMYK artwork gives the most accurate colour on press.",
  },
  {
    question: "What is bleed margin?",
    answer:
      "Bleed is extra artwork (usually 3 mm) beyond the trim edge so backgrounds and images print edge-to-edge without white gaps after cutting.",
  },
  {
    question: "Do you check my file before printing?",
    answer:
      "Yes. Our pre-press team reviews resolution, bleed, safe zones, and spelling. We contact you if anything needs fixing — at no extra charge for a standard check.",
  },
  {
    question: "Will I see a proof before print?",
    answer:
      "Yes. You receive a digital PDF proof (and a physical sample on request for large or wedding orders). Printing starts only after your written approval.",
  },
  {
    question: "Which file formats do you accept?",
    answer:
      "PDF (preferred), AI, EPS, PSD, and high-resolution JPG or PNG. Share fonts or outline text in Illustrator files.",
  },
  {
    question:
      "Do you deliver outside Lahore / across Pakistan / worldwide?",
    answer:
      "We deliver across Pakistan including Karachi, Islamabad, Rawalpindi, and major cities. International shipping can be arranged for selected products — message us for a quote.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "JazzCash, Easypaisa, bank transfer, and debit/credit cards. Cash on Delivery (COD) is available on eligible Lahore orders above minimum value — confirm with our team when you order.",
  },
  {
    question:
      "Can I order wedding cards / custom boxes / stickers in small quantities?",
    answer:
      "Yes. Wedding cards and stickers often start from low MOQs (from 25–50 pcs). Custom boxes usually need higher MOQs for die-cutting; small trial runs may be possible — WhatsApp us your quantity.",
  },
  {
    question: "Do you offer free design assistance?",
    answer:
      "Basic layout tweaks and print-ready setup help is included. Full custom design is available at friendly rates or free with larger wedding and corporate packages.",
  },
  {
    question: "How do I track my order?",
    answer:
      "After dispatch we share courier tracking by SMS or WhatsApp. For studio pickup in Lahore we notify you when your order is ready.",
  },
  {
    question: "What is your Lahore address and timing?",
    answer: `${LAHORE_ADDRESS}. Studio hours: ${WORKING_HOURS}. Call or WhatsApp ${WHATSAPP_PHONE_DISPLAY} before visiting.`,
  },
  {
    question: "Do you print in Urdu and English?",
    answer:
      "Yes. We print Urdu, English, and bilingual designs with correct RTL layout and Nastaliq-friendly fonts.",
  },
  {
    question: "Can I get a quote on WhatsApp?",
    answer:
      `Yes. Tap the WhatsApp button on our site or message ${WHATSAPP_PHONE_DISPLAY} with product, quantity, and size — we reply with pricing and lead time.`,
  },
];

export type SeoLandingConfig = {
  slug: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  paragraphs: string[];
  highlights?: string[];
  productLinks: { href: string; label: string }[];
};

export const SEO_LANDING_PAGES: Record<string, SeoLandingConfig> = {
  "printing-services-lahore": {
    slug: "printing-services-lahore",
    title: "Printing Services in Lahore",
    metaDescription:
      "Professional printing in Lahore — business cards, flyers, labels, wedding stationery, and packaging. Free file checks, digital proofs, nationwide delivery.",
    h1: "Printing Services in Lahore",
    intro:
      "From Gulberg to DHA, Printing Hub delivers offset and digital printing for brands, weddings, and SMEs across Lahore and Pakistan.",
    paragraphs: [
      "Order business cards, flyers, brochures, product labels, stickers, and custom packaging from one Lahore studio. Every job includes a pre-press review for resolution, bleed, and safe zones before we print.",
      "Share print-ready PDFs in CMYK or send your artwork for a quick layout check. You receive a digital proof for approval; production starts only after you sign off.",
      "Pick up from our Urdu Bazar studio seven days a week or choose courier delivery in Lahore and nationwide via trusted carriers.",
    ],
    highlights: [
      "Business cards, flyers, labels, and wedding stationery",
      "Digital proofs and pre-press file review included",
      "Lahore studio pickup and delivery across Pakistan",
      "WhatsApp quotes with clear lead times",
    ],
    productLinks: [
      { href: "/collections/business-cards", label: "Business Cards" },
      { href: "/collections/flyers", label: "Flyers & Brochures" },
      { href: "/collections/labels", label: "Labels" },
      { href: "/collections/all", label: "Browse All Products" },
    ],
  },
  "custom-boxes-pakistan": {
    slug: "custom-boxes-pakistan",
    title: "Custom Boxes in Pakistan",
    metaDescription:
      "Custom printed boxes in Pakistan — corrugated mailers, rigid gift sets, magnet closure boxes, and acrylic packaging with logo print and nationwide shipping.",
    h1: "Custom Boxes in Pakistan",
    intro:
      "Tailor-made packaging for retail, corporate gifting, and e-commerce — structurally sound boxes with sharp logo print, shipped across Pakistan.",
    paragraphs: [
      "Choose corrugated shipping cartons, luxury rigid presentation sets, magnet-closure gift boxes, or clear acrylic keepsake packaging. We support embossing, foiling, and full-colour wraps on sturdy board.",
      "Send your logo and dimensions; our team shares dielines, sampling options, and MOQ guidance so you can trial a small run or scale for retail.",
      "Boxes are packed securely for courier dispatch to Karachi, Islamabad, Rawalpindi, Faisalabad, and other major cities.",
    ],
    highlights: [
      "Corrugated, rigid, magnet, and acrylic box styles",
      "Logo print, foil, and embossing options",
      "Dielines and proofing support",
      "Nationwide courier delivery",
    ],
    productLinks: [
      { href: "/collections/corrugated-box", label: "Corrugated Boxes" },
      { href: "/collections/magnet-box", label: "Magnet Boxes" },
      { href: "/collections/bid-boxes", label: "Wedding Bid Boxes" },
      { href: "/collections/acrylic-boxes", label: "Acrylic Boxes" },
    ],
  },
  "wedding-cards-lahore": {
    slug: "wedding-cards-lahore",
    title: "Wedding Cards Lahore",
    metaDescription:
      "Wedding invitation cards in Lahore — premium, acrylic, and budget collections with luxury envelopes, bilingual text, wax seals, and fast delivery.",
    h1: "Wedding Cards in Lahore",
    intro:
      "Wedding invitations, nikahnama, menus, and matching stationery for Lahore couples — designed, proofed, and delivered with studio support.",
    paragraphs: [
      "Browse premium textured cards, modern acrylic sets, or budget-friendly collections. We set up English and Urdu copy with correct RTL layout and elegant typography.",
      "Add luxury envelopes, favor bags, bid boxes, wax seals, and coordinated inserts so your suite looks cohesive from invite to gift packaging.",
      "Book an in-studio appointment at Urdu Bazar or send your artwork for a digital proof — most proofs return within a few working days.",
    ],
    highlights: [
      "Premium, acrylic, and budget invitation lines",
      "English & Urdu bilingual printing",
      "Envelopes, wax seals, and wedding favor packaging",
      "Lahore delivery and nationwide courier",
    ],
    productLinks: [
      { href: "/collections/premium-wedding-cards", label: "Premium Wedding Cards" },
      { href: "/collections/budget-friendly-cards", label: "Budget Friendly Cards" },
      { href: "/collections/acrylic-wedding-cards", label: "Acrylic Wedding Cards" },
      { href: "/collections/luxury-envelopes", label: "Luxury Envelopes" },
    ],
  },
  "business-cards-lahore": {
    slug: "business-cards-lahore",
    title: "Business Cards Lahore",
    metaDescription:
      "Business card printing in Lahore — 300–350 GSM cardstock, matte or gloss, spot UV and luxury finishes, low MOQ, delivery across Pakistan.",
    h1: "Business Cards in Lahore",
    intro:
      "Professional business cards with crisp type, rich colour, and premium cardstock — printed in Lahore for teams that meet clients across Pakistan.",
    paragraphs: [
      "Select standard, rounded-corner, or luxury business cards on 300 GSM or 350 GSM stock. Matte finishes feel refined; gloss adds punch for marketing-led brands.",
      "Upload print-ready PDFs or ask for basic layout assistance. We check alignment, bleed, and resolution before press so your cards look sharp on the first run.",
      "Startups can order smaller quantities; corporate teams get consistent reprints and coordinated stationery such as pens and notebooks.",
    ],
    highlights: [
      "300 GSM & 350 GSM cardstock",
      "Matte, gloss, spot UV, and luxury options",
      "Low MOQ for startups",
      "Nationwide shipping from Lahore",
    ],
    productLinks: [
      { href: "/collections/business-cards", label: "Business Card Collection" },
      { href: "/products/luxury-business-cards", label: "Luxury Business Cards" },
      { href: "/collections/pen", label: "Branded Pens" },
      { href: "/collections/notebook", label: "Corporate Notebooks" },
    ],
  },
  "sticker-printing-pakistan": {
    slug: "sticker-printing-pakistan",
    title: "Sticker Printing Pakistan",
    metaDescription:
      "Custom sticker and label printing in Pakistan — product labels, logo stickers, die-cut shapes, waterproof options, and nationwide delivery.",
    h1: "Sticker Printing in Pakistan",
    intro:
      "Product labels, branding stickers, and promo die-cuts for Pakistani startups and retail brands — vivid colour, clean registration, reliable courier dispatch.",
    paragraphs: [
      "Order kiss-cut sheets, individual logo stickers, or product labels with matte or gloss lamination. We print sharp barcodes, ingredient panels, and brand marks for packaging lines.",
      "Send CMYK artwork with bleed; our team confirms size, material, and finish before production. Short runs are welcome for market tests.",
      "Stickers ship flat or on rolls depending on quantity, with tracking shared by SMS or WhatsApp after dispatch.",
    ],
    highlights: [
      "Product labels & brand stickers",
      "Die-cut shapes and lamination",
      "Small runs for startups",
      "Delivery across Pakistan",
    ],
    productLinks: [
      { href: "/collections/stickers", label: "Stickers" },
      { href: "/collections/labels", label: "Product Labels" },
      { href: "/collections/flyers", label: "Marketing Flyers" },
    ],
  },
};

export type ProductMoqInfo = {
  moq: string;
  cod: string;
};

const DEFAULT_MOQ: ProductMoqInfo = {
  moq: "Minimum order quantity varies by product — typically from 25–100 pcs. See product options or ask on WhatsApp.",
  cod: "Cash on Delivery (COD) is available on eligible Lahore orders; nationwide orders are usually prepaid via JazzCash, Easypaisa, or bank transfer.",
};

const PRODUCT_MOQ: Partial<Record<string, ProductMoqInfo>> = {
  "corporate-boxes": {
    moq: "MOQ from 50 units for custom printed corporate boxes.",
    cod: "COD available for Lahore delivery on orders meeting minimum value; prepaid shipping nationwide.",
  },
  envelope: {
    moq: "MOQ from 100 envelopes for custom print.",
    cod: "COD in Lahore on eligible orders; prepaid courier across Pakistan.",
  },
  notebook: {
    moq: "MOQ from 50 notebooks with logo print.",
    cod: "COD available in Lahore; prepaid dispatch to other cities.",
  },
  mug: {
    moq: "MOQ from 24 pcs for branded mugs.",
    cod: "COD in Lahore where available; otherwise advance payment before production.",
  },
  cap: {
    moq: "MOQ from 24 pcs for embroidered or printed caps.",
    cod: "COD in Lahore on eligible orders; prepaid for other regions.",
  },
  "shirt-1": {
    moq: "MOQ from 24 pcs per size/colour for custom shirts.",
    cod: "Prepaid for production; COD may apply for Lahore delivery — confirm on WhatsApp.",
  },
  "luxury-business-cards": {
    moq: "MOQ from 100 cards for luxury finishes (lower runs on request).",
    cod: "COD available for Lahore delivery on eligible orders.",
  },
};

const MOQ_BY_KEYWORD: { pattern: RegExp; key: keyof typeof PRODUCT_MOQ }[] = [
  { pattern: /notebook|journal|write|booklet/i, key: "notebook" },
  { pattern: /mug/i, key: "mug" },
  { pattern: /cap/i, key: "cap" },
  { pattern: /shirt/i, key: "shirt-1" },
  { pattern: /envelope/i, key: "envelope" },
  { pattern: /business-card/i, key: "luxury-business-cards" },
  { pattern: /box/i, key: "corporate-boxes" },
];

export function getProductMoqInfo(slug: string): ProductMoqInfo {
  if (PRODUCT_MOQ[slug]) {
    return PRODUCT_MOQ[slug]!;
  }
  for (const { pattern, key } of MOQ_BY_KEYWORD) {
    if (pattern.test(slug) && PRODUCT_MOQ[key]) {
      return PRODUCT_MOQ[key]!;
    }
  }
  return DEFAULT_MOQ;
}