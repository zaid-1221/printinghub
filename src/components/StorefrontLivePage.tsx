import { StorefrontShell } from "@/components/StorefrontShell";
import { StitchHtml } from "@/components/StitchHtml";
import {
  readThemeMirrorPart,
  rewriteThemeLinks,
} from "@/lib/theme-mirror";

export function StorefrontLivePage() {
  const main = rewriteThemeLinks(readThemeMirrorPart("main"));

  return (
    <StorefrontShell homeEnhancements>
      <StitchHtml html={main} />
    </StorefrontShell>
  );
}