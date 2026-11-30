import type { JSX } from "react";

type StitchHtmlProps = {
  html: string;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
};

export function StitchHtml({
  html,
  className,
  as: Tag = "div",
}: StitchHtmlProps) {
  return (
    <Tag
      className={className}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}