import type { Metadata } from "next";
import { Suspense, cache } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { StorefrontProductPage } from "@/components/StorefrontProductPage";
import { metaWithBrand } from "@/lib/seo";
import {
  isThemeProductSlug,
  listThemeProductSlugs,
  readThemeProductMain,
  rewriteThemeLinks,
  type ThemeProductSlug,
} from "@/lib/theme-mirror";
import { ensureThemeProductMirror } from "@/lib/theme-product-import";

type ProductPageProps = {
  params: Promise<{ handle: string }>;
};

function productTitleFromMirror(slug: ThemeProductSlug): string {
  const html = rewriteThemeLinks(readThemeProductMain(slug));
  const match = html.match(/<h1[^>]*class="[^"]*product__title[^"]*"[^>]*>([^<]+)</);
  if (match?.[1]) {
    return match[1].trim();
  }
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function generateStaticParams() {
  return listThemeProductSlugs().map((handle) => ({ handle }));
}

const resolveProductHandle = cache(async (handle: string): Promise<boolean> => {
  if (isThemeProductSlug(handle)) {
    return true;
  }
  try {
    await ensureThemeProductMirror(handle);
  } catch {
    return false;
  }
  return isThemeProductSlug(handle);
});

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  if (!isThemeProductSlug(handle)) {
    return {};
  }
  const title = productTitleFromMirror(handle);
  return {
    title,
    description: metaWithBrand(
      `Custom ${title} — premium print quality, file review, and delivery across Pakistan.`,
    ),
  };
}

async function ProductMirrorContent({ params }: ProductPageProps) {
  const { handle } = await params;

  if (isThemeProductSlug(handle)) {
    return <StorefrontProductPage slug={handle} />;
  }

  await connection();
  if (!(await resolveProductHandle(handle)) || !isThemeProductSlug(handle)) {
    notFound();
  }
  return <StorefrontProductPage slug={handle} />;
}

export default function ProductMirrorPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductMirrorContent params={params} />
    </Suspense>
  );
}