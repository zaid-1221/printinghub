import { readStitchPartial } from "@/lib/content";
import {
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_PHONE_E164,
} from "@/lib/site-content";

const PRINTING_HUB_LOGO = "/printing-hub-logo.png";

const PATH_ALIASES: Record<string, string> = {
  "business-corporate": "/collections/business-corporate",
  wedding: "/collections/wedding",
  "packaging-solutions": "/collections/packaging-solutions",
  "about-us": "/about",
  "book-an-appointment": "/quote",
};

/** Production Stitch header: routes, branding, layout hooks (SiteHeader CSS + mobile menu). */
export function rewriteStitchHeader(html: string): string {
  let out = html
    .replace(
      /^<header class="/,
      '<header id="site-header" class="site-header site-header--stitch ',
    )
    .replace(
      /placeholder="What are you looking for\?"/g,
      'placeholder="Search…"',
    )
    .replace(
      /<img alt="[^"]*" class="h-8 w-auto object-contain"[^>]*>/i,
      `<a href="/" class="site-header__brand flex items-center shrink-0"><img alt="Printing Hub" class="site-header__logo h-8 w-auto object-contain" width="160" height="40" src="${PRINTING_HUB_LOGO}" /></a>`,
    )
    .replace(
      /<span class="font-headline-sm[\s\S]*?Printing Hub<\/span>\s*/i,
      "",
    )
    .replace(
      /<a class="flex items-center gap-1 hover:text-tertiary-fixed transition-colors" href="[^"]*"[^>]*>[\s\S]*?WhatsApp: \+92 [\d ]+<\/a>/,
      `<a class="flex items-center gap-1 hover:text-tertiary-fixed transition-colors" href="https://api.whatsapp.com/send/?phone=${WHATSAPP_PHONE_E164}" target="_blank" rel="noopener noreferrer"><span class="material-symbols-outlined text-[15px]">chat</span>WhatsApp: ${WHATSAPP_PHONE_DISPLAY}</a>`,
    )
    .replace(
      /<a class="flex items-center gap-1\.5[^"]*" data-path="find-a-store"[\s\S]*?<\/a>\s*/g,
      "",
    )
    .replace(
      /<a class="flex items-center gap-1\.5[^"]*" data-path="sign-in"[\s\S]*?<\/a>\s*/g,
      "",
    )
    .replace(
      /<a class="[^"]*" data-path="download-catalogue"[\s\S]*?<\/a>\s*/g,
      "",
    )
    .replace(
      /<div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">[\s\S]*?<\/div>\s*/g,
      "",
    );

  for (const [path, href] of Object.entries(PATH_ALIASES)) {
    out = out.replace(
      new RegExp(`data-path="${path}" href="[^"]*"`, "g"),
      `data-path="${path}" href="${href}"`,
    );
  }

  out = out.replace(
    '<div class="h-20 bg-surface-card flex items-center">',
    '<div class="site-header__main bg-surface-card flex items-center">',
  );

  out = out.replace(
    '<div class="w-full max-w-[1320px] mx-auto px-margin flex items-center justify-between gap-gutter">',
    '<div class="site-header__toolbar w-full max-w-[1320px] mx-auto px-margin flex items-center justify-between gap-gutter">',
  );

  out = out.replace(
    /class="w-full h-11 pl-5 pr-12 rounded-full bg-surface-subtle/,
    'class="site-header__search w-full h-11 pl-5 pr-12 rounded-full bg-surface-subtle',
  );

  out = out.replace(
    /<div class="flex-1 max-w-2xl px-space-md"><div class="relative flex items-center w-full">/,
    `<div class="site-header__search-wrap flex-1 max-w-2xl px-space-md hidden sm:block w-full min-w-0"><form action="/search" method="get" role="search" class="relative flex items-center w-full"><input type="hidden" name="type" value="product" />`,
  );

  out = out.replace(
    /<\/button><\/div><\/div><div class="flex items-center gap-space-lg shrink-0">/,
    "</button></form></div><div class=\"flex items-center gap-space-lg shrink-0\">",
  );

  out = out.replace(
    /<div class="h-12 bg-surface-card flex items-center">/,
    '<div class="site-header__nav min-h-12 bg-surface-card flex items-center hidden lg:flex">',
  );

  out = out.replace(
    /<nav class="flex items-center gap-space-lg/,
    '<nav class="site-header__nav-row flex items-center gap-space-lg',
  );

  out = out.replace(
    /<div class="flex items-center gap-space-md shrink-0">/,
    `<button type="button" id="site-header-menu-button" class="site-header__menu-btn lg:hidden flex items-center justify-center w-10 h-10 rounded-full text-on-surface hover:bg-surface-subtle shrink-0" aria-expanded="false" aria-controls="site-header-mobile-menu" aria-label="Open menu"><span class="material-symbols-outlined text-[26px]">menu</span></button><div class="flex items-center gap-space-md shrink-0">`,
  );

  out = out.replace(
    '<div class="bg-crimson-deep text-on-primary">',
    '<div class="site-header__bar bg-crimson-deep text-on-primary">',
  );

  out = out.replace(/data-path="cart" href="[^"]*"/, 'data-path="cart" href="/cart"');

  return out;
}

export function readStitchSiteHeader(): string {
  return rewriteStitchHeader(readStitchPartial("header"));
}