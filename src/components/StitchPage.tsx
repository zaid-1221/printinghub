import { StitchHtml } from "@/components/StitchHtml";
import { SiteLayout } from "@/components/layout/SiteLayout";
import {
  readStitchPageContent,
  type StitchPageSlug,
} from "@/lib/content";

type StitchPageProps = {
  slug: StitchPageSlug;
  mainClassName?: string;
};

export function StitchPage({ slug, mainClassName = "" }: StitchPageProps) {
  const html = readStitchPageContent(slug);

  return (
    <SiteLayout>
      <StitchHtml html={html} as="main" className={mainClassName} />
    </SiteLayout>
  );
}