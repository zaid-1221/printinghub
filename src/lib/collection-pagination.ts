export const DEFAULT_COLLECTION_PER_PAGE = 20;

const PAGINATION_CARET_LEFT =
  '<svg class="icon icon-caret-left rtl-flip-x icon--extra-small icon--thick" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M12.5 3.75L6.25 10L12.5 16.25" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>';

const PAGINATION_CARET_RIGHT =
  '<svg class="icon icon-caret-right rtl-flip-x icon--extra-small icon--thick" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 3.75L13.75 10L7.5 16.25" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>';

export function collectionTotalPages(count: number, perPage: number): number {
  return Math.max(1, Math.ceil(count / perPage));
}

export function buildCollectionPaginationNav(
  current: number,
  pages: number,
  className = "ip-collection-pagination",
): HTMLElement {
  const nav = document.createElement("nav");
  nav.className = `pagination ${className}`;
  nav.setAttribute("aria-label", "Pagination");
  nav.setAttribute("role", "navigation");

  const ul = document.createElement("ul");
  ul.className =
    "pagination__list list-unstyled flex items-center flex-wrap justify-center";
  ul.setAttribute("role", "list");

  if (current > 1) {
    const prevLi = document.createElement("li");
    prevLi.innerHTML = `<a class="pagination__item pagination__item--previous pagination__item-arrow motion-reduce" href="#page-${current - 1}" data-collection-page="${current - 1}" aria-label="Previous page">${PAGINATION_CARET_LEFT}<span>Previous</span></a>`;
    ul.appendChild(prevLi);
  }

  const addPage = (page: number, label?: string) => {
    const li = document.createElement("li");
    if (page === current) {
      const span = document.createElement("span");
      span.className =
        "pagination__item pagination__item--current background-2";
      span.setAttribute("aria-current", "page");
      span.textContent = label ?? String(page);
      li.appendChild(span);
    } else {
      const a = document.createElement("a");
      a.className = "pagination__item";
      a.href = `#page-${page}`;
      a.dataset.collectionPage = String(page);
      a.setAttribute("aria-label", `Page ${page}`);
      a.textContent = label ?? String(page);
      li.appendChild(a);
    }
    ul.appendChild(li);
  };

  if (pages <= 7) {
    for (let p = 1; p <= pages; p += 1) addPage(p);
  } else {
    const pageNumbers = new Set<number>([1, 2, 3, pages]);
    if (current > 3 && current < pages) {
      pageNumbers.add(current);
      if (current > 4) pageNumbers.add(current - 1);
      if (current < pages - 1) pageNumbers.add(current + 1);
    }
    const sorted = [...pageNumbers].sort((a, b) => a - b);
    let previous = 0;
    for (const page of sorted) {
      if (previous > 0 && page - previous > 1) {
        const dots = document.createElement("li");
        dots.innerHTML = '<span class="pagination__item">…</span>';
        ul.appendChild(dots);
      }
      addPage(page);
      previous = page;
    }
  }

  if (current < pages) {
    const nextLi = document.createElement("li");
    nextLi.innerHTML = `<a class="pagination__item pagination__item--next pagination__item-arrow motion-reduce" href="#page-${current + 1}" data-collection-page="${current + 1}" aria-label="Next page"><span>Next</span>${PAGINATION_CARET_RIGHT}</a>`;
    ul.appendChild(nextLi);
  }

  nav.appendChild(ul);
  return nav;
}

export function bindCollectionPagination(
  navigation: HTMLElement,
  onPage: (page: number) => void,
): void {
  navigation.querySelectorAll<HTMLAnchorElement>("[data-collection-page]").forEach(
    (a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const next = Number(a.dataset.collectionPage);
        if (Number.isFinite(next)) onPage(next);
      });
    },
  );
}

export type ClientCollectionPaginationOptions = {
  list: HTMLElement;
  container: HTMLElement;
  perPage: number;
  products: HTMLElement[];
  promo?: HTMLElement | null;
  paginationClass?: string;
  onAfterPageChange?: (page: number) => void;
};

export function initClientCollectionPagination({
  list,
  container,
  perPage,
  products,
  promo = null,
  paginationClass = "ip-collection-pagination",
  onAfterPageChange,
}: ClientCollectionPaginationOptions): void {
  if (products.length === 0) return;

  const pages = collectionTotalPages(products.length, perPage);
  container.querySelectorAll("nav.pagination").forEach((el) => el.remove());

  let nav: HTMLElement | null = null;

  const syncUrl = (page: number) => {
    const url = new URL(window.location.href);
    if (page <= 1) {
      url.searchParams.delete("page");
    } else {
      url.searchParams.set("page", String(page));
    }
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  };

  const applyPage = (page: number) => {
    const p = Math.min(Math.max(1, page), pages);
    const start = (p - 1) * perPage;
    const end = start + perPage;

    if (promo) {
      promo.style.display = p === 1 ? "" : "none";
    }
    products.forEach((el, i) => {
      el.style.display = i >= start && i < end ? "" : "none";
    });

    const freshNav = buildCollectionPaginationNav(p, pages, paginationClass);
    if (nav) {
      nav.replaceWith(freshNav);
    } else {
      container.appendChild(freshNav);
    }
    nav = freshNav;
    bindCollectionPagination(freshNav, (next) => {
      applyPage(next);
      syncUrl(next);
      onAfterPageChange?.(next);
    });

    syncUrl(p);
  };

  const fromQuery = Number(
    new URLSearchParams(window.location.search).get("page") ?? "1",
  );
  applyPage(Number.isFinite(fromQuery) ? fromQuery : 1);
}