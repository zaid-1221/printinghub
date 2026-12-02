import Script from "next/script";
import {
  STOREFRONT_INDEX_BODY_CLASS,
  StorefrontBodyClass,
} from "@/app/(live)/storefront-body";
import { StorefrontHomeEnhancements } from "@/components/StorefrontHomeEnhancements";
import { StorefrontMenuDrawer } from "@/components/StorefrontMenuDrawer";
import { StorefrontMenuDrawerAccordion } from "@/components/StorefrontMenuDrawerAccordion";
import { StorefrontNavDropdowns } from "@/components/StorefrontNavDropdowns";
import { StorefrontPriorityScripts } from "@/components/StorefrontPriorityScripts";
import { StorefrontShippingPromo } from "@/components/StorefrontShippingPromo";
import { CartDrawer } from "@/components/CartDrawer";
import { StorefrontWhatsAppWidget } from "@/components/StorefrontWhatsAppWidget";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { StitchHtml } from "@/components/StitchHtml";
import { THEME_COLLECTION_CSS_OVERRIDES } from "@/lib/theme-collection-overrides";
import { StorefrontHeaderOffset } from "@/components/StorefrontHeaderOffset";
import { StorefrontStitchMobileMenu } from "@/components/StorefrontStitchMobileMenu";
import { readStitchSiteHeader } from "@/lib/stitch-header";
import {
  filterThemeScriptUrls,
  filterThemeStyleLinks,
  readThemeMirrorPart,
  normalizeShopifyCdnHosts,
  rewriteThemeHeader,
  themeScriptUrls,
} from "@/lib/theme-mirror";

type StorefrontShellProps = {
  children: React.ReactNode;
  /** Home-only client enhancements (motion, FAQ wiring, etc.). */
  homeEnhancements?: boolean;
  /** Stitch partial header (inner content pages); theme header keeps mega-menu on home/collections. */
  headerVariant?: "theme" | "stitch";
  whatsappProductName?: string;
  bodyClass?: string;
  liveClassName?: string;
  foxThemeTemplate?: "index" | "collection" | "page" | "product";
};

const PRIORITY_SCRIPT_NAMES = [
  "vendor.js",
  "theme.js",
  "favorite-products.js",
  "header.js",
  "search.js",
] as const;

export function StorefrontShell({
  children,
  homeEnhancements = false,
  headerVariant = "theme",
  whatsappProductName,
  bodyClass = STOREFRONT_INDEX_BODY_CLASS,
  liveClassName = `storefront ${STOREFRONT_INDEX_BODY_CLASS}`,
  foxThemeTemplate,
}: StorefrontShellProps) {
  const themeTemplate =
    foxThemeTemplate ?? (homeEnhancements ? "index" : "page");
  const styleLinks = filterThemeStyleLinks(
    normalizeShopifyCdnHosts(readThemeMirrorPart("styles")),
    themeTemplate,
  );
  const colorSchemes = normalizeShopifyCdnHosts(
    readThemeMirrorPart("color-schemes"),
  );
  const useStitchHeader = headerVariant === "stitch";
  const header = useStitchHeader
    ? readStitchSiteHeader()
    : rewriteThemeHeader(readThemeMirrorPart("header"));
  const shellClassName = [
    liveClassName,
    useStitchHeader ? "storefront--stitch-header" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const scripts = filterThemeScriptUrls(themeScriptUrls(), themeTemplate);
  const templatePriorityNames = [
    ...PRIORITY_SCRIPT_NAMES,
    ...(foxThemeTemplate === "product" || foxThemeTemplate === "collection"
      ? (["collection-list.js"] as const)
      : []),
  ];
  const priorityScripts = templatePriorityNames
    .map((name) => scripts.find((src) => src.includes(`/${name}`)))
    .filter((src): src is string => Boolean(src));
  const prioritySet = new Set(priorityScripts);
  const deferredScripts = scripts.filter((src) => !prioritySet.has(src));

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
      />
      <StorefrontBodyClass className={bodyClass} />
      <Script id="foxtheme-settings" strategy="beforeInteractive">
        {`
          window.Shopify = window.Shopify || { designMode: false };
          window.FoxTheme = window.FoxTheme || {};
          FoxTheme.settings = {
            cartType: "drawer",
            template: "${themeTemplate}",
            moneyFormat: "Rs.{{amount}}",
            themeName: "Hyper",
            themeVersion: "1.5.0",
            enableAnimations: true,
          };
          FoxTheme.compare = {
            alertMessage: "You can only add a maximum of 5 products to compare.",
            maxProductsInCompare: 5,
          };
          FoxTheme.variantStrings = {
            addToCart: "Add to cart",
            addToCartShort: "Add",
            soldOut: "Sold out",
            unavailable: "Unavailable",
            unavailable_with_option: "[value] - Unavailable",
          };
        `}
      </Script>
      <style
        dangerouslySetInnerHTML={{
          __html: colorSchemes,
        }}
      />
      <StitchHtml html={styleLinks} />
      {foxThemeTemplate === "collection" ? (
        <style
          dangerouslySetInnerHTML={{
            __html: THEME_COLLECTION_CSS_OVERRIDES,
          }}
        />
      ) : null}
      <div className={shellClassName}>
        <StitchHtml html={header} />
        <StorefrontShippingPromo />
        <StorefrontHeaderOffset />
        {useStitchHeader ? <StorefrontStitchMobileMenu /> : null}
        <StorefrontMenuDrawer />
        {!useStitchHeader ? <StorefrontMenuDrawerAccordion /> : null}
        <CartDrawer />
        <StorefrontNavDropdowns />
        {homeEnhancements ? <StorefrontHomeEnhancements /> : null}
        <main
          id="MainContent"
          className={`content-for-layout focus-none${useStitchHeader ? " content-for-layout--under-fixed-header" : ""}`}
          role="main"
        >
          {children}
        </main>
        <SiteFooter />
        <StorefrontWhatsAppWidget productName={whatsappProductName} />
      </div>
      <StorefrontPriorityScripts urls={priorityScripts} />
      {deferredScripts.map((src) => (
        <Script key={src} src={src} strategy="lazyOnload" />
      ))}
    </>
  );
}