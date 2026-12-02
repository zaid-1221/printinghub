import type { Metadata } from "next";
import { ContentMarketingPage } from "@/components/ContentMarketingPage";
import { seoLandingMetadata } from "@/lib/seo";
import { SEO_LANDING_PAGES } from "@/lib/site-content";

const config = SEO_LANDING_PAGES["printing-services-lahore"];

export const metadata: Metadata = seoLandingMetadata(config);

export default function PrintingServicesLahorePage() {
  return <ContentMarketingPage config={config} />;
}