import fs from "fs";
import path from "path";

import { rewriteLocalCatalogImages } from "@/lib/local-catalog-images";

export type StitchPageSlug =
  | "home"
  | "business-corporate"
  | "luxury-business-cards"
  | "cart"
  | "quote"
  | "about"
  | "pen"
  | "notebook";

const CONTENT_DIR = path.join(process.cwd(), "src/content");
const REFERENCE_DIR = path.join(process.cwd(), "reference");

export function readStitchPageContent(slug: StitchPageSlug): string {
  const filePath = path.join(CONTENT_DIR, `${slug}.html`);
  return rewriteLocalCatalogImages(fs.readFileSync(filePath, "utf8"));
}

export function readStitchPartial(
  partial: "header" | "footer",
): string {
  const filePath = path.join(REFERENCE_DIR, "partials", `${partial}.html`);
  return fs.readFileSync(filePath, "utf8");
}