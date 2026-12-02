import { FAQ_ITEMS, type FaqItem } from "@/lib/site-content";

type SummaryWithHandler = HTMLElement & {
  __ipFaqClick?: (event: Event) => void;
};

/** Full FAQ list minus topics already covered by the four homepage theme items. */
export function faqItemsBeyondHomePreview(): FaqItem[] {
  const skip = [
    /how long does delivery/i,
    /payment method/i,
    /track my order/i,
    /deliver outside lahore|worldwide/i,
  ];
  return FAQ_ITEMS.filter(
    (item) => !skip.some((re) => re.test(item.question)),
  );
}

/** Match theme markup (classes, caret, summary layout). */
export function normalizeFaqAccordionMarkup(parent: Element): void {
  parent.querySelectorAll<HTMLElement>(".accordion-item").forEach((item) => {
    item.classList.add("accordion-card", "ip-faq-item");

    const details = item.querySelector<HTMLDetailsElement>("details.accordion-details");
    if (!details) return;

    details.classList.add("ip-faq-details");

    const summary = details.querySelector("summary");
    summary?.classList.add(
      "accordion-details__summary",
      "flex",
      "items-center",
      "justify-between",
      "focus-inset",
      "gap-2",
    );

    const svg = details.querySelector(".accordion-details__summary svg");
    svg?.classList.add(
      "icon",
      "icon-caret-down",
      "icon--medium",
      "icon--thick",
      "shrink-0",
      "ip-faq-caret",
    );

    details.querySelector(".accordion-details__content")?.classList.add("rte");
  });
}

export function createThemeFaqAccordionItem(
  question: string,
  answer: string,
  template: Element,
): HTMLElement {
  const clone = template.cloneNode(true) as HTMLElement;
  clone.classList.remove("ip-faq-item--extra");
  clone.removeAttribute("id");

  const details = clone.querySelector<HTMLDetailsElement>("details.accordion-details");
  if (details) {
    details.setAttribute("aria-expanded", "false");
    const summary = clone.querySelector("summary") as SummaryWithHandler | null;
    if (summary?.__ipFaqClick) {
      summary.removeEventListener("click", summary.__ipFaqClick, true);
      delete summary.__ipFaqClick;
    }
  }

  const heading = clone.querySelector(".inline-richtext, h2");
  if (heading) heading.textContent = question;

  const content = clone.querySelector(".accordion-details__content");
  if (content) {
    const para = content.querySelector("p");
    if (para) {
      para.textContent = answer;
    } else {
      content.innerHTML = `<p></p>`;
      content.querySelector("p")!.textContent = answer;
    }
  }

  return clone;
}

/**
 * FAQ accordions: keep <details open> so the UA does not snap-hide content;
 * expand/collapse is driven only by aria-expanded + CSS transitions.
 */
export function wireStorefrontFaqAccordions(parent: Element): () => void {
  normalizeFaqAccordionMarkup(parent);

  const items = parent.querySelectorAll<HTMLDetailsElement>(".accordion-details");
  if (!items.length) return () => {};

  const cleanups: Array<() => void> = [];

  items.forEach((details) => {
    details.setAttribute("open", "");
    if (details.getAttribute("aria-expanded") !== "true") {
      details.setAttribute("aria-expanded", "false");
    }

    const summary = details.querySelector("summary");
    if (!summary) return;

    const summaryEl = summary as SummaryWithHandler;
    if (summaryEl.__ipFaqClick) {
      summary.removeEventListener("click", summaryEl.__ipFaqClick, true);
    }

    const onClick = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const isOpen = details.getAttribute("aria-expanded") === "true";
      const allItems = parent.querySelectorAll<HTMLDetailsElement>(
        ".accordion-details",
      );

      if (isOpen) {
        details.setAttribute("aria-expanded", "false");
        return;
      }

      allItems.forEach((other) => {
        if (other !== details) other.setAttribute("aria-expanded", "false");
      });
      details.setAttribute("aria-expanded", "true");
    };

    summaryEl.__ipFaqClick = onClick;
    summary.addEventListener("click", onClick, true);
    cleanups.push(() => {
      summary.removeEventListener("click", onClick, true);
      delete summaryEl.__ipFaqClick;
    });
  });

  return () => cleanups.forEach((fn) => fn());
}