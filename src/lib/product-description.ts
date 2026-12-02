/** Short bullets appended under the main product description paragraph. */
export function getProductDetailBullets(
  slug: string,
  productName: string,
): string[] {
  const shared = [
    "Free artwork check and a digital proof before we print.",
    "Lahore studio — delivery across Pakistan.",
  ];

  if (/nikahnama|nikah/i.test(slug)) {
    return [
      `Premium ${productName} with clear, elegant typography and rich colour print.`,
      "Add names, dates, and personal wording; Islamic motifs and borders on request.",
      "Choice of paper stock and finishes — tell us your preference on WhatsApp.",
      ...shared,
    ];
  }

  if (/wedding|wc\d|card/i.test(slug)) {
    return [
      `Custom ${productName} with your text, colours, and envelope options.`,
      "Foil, texture, and specialty stocks available for premium invites.",
      ...shared,
    ];
  }

  if (/notebook|journal|write|booklet/i.test(slug)) {
    return [
      `Branded ${productName} with logo on cover — hardcover or soft-touch finishes.`,
      "Lined or blank inside pages; ribbon bookmark and custom page count on request.",
      ...shared,
    ];
  }

  if (/box|packaging|corrugated|mailer/i.test(slug)) {
    return [
      `Custom ${productName} sized for your product — print inside and outside.`,
      "Rigid, corrugated, or kraft options; dieline support for new box shapes.",
      ...shared,
    ];
  }

  if (/sticker|label|tag/i.test(slug)) {
    return [
      `Sharp ${productName} on roll or sheet — weather-resistant options available.`,
      "Any shape, size, and finish; we help with bleed and safe zones.",
      ...shared,
    ];
  }

  return [
    `Custom ${productName} made to your size, quantity, and design.`,
    "Premium print quality with colour-matched production where needed.",
    ...shared,
  ];
}