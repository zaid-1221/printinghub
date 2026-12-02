/**
 * Injected after theme link tags so these rules win over theme.css.
 * Collection product cards: crossfade main/second images on hover (all product-grid sections).
 */
export const THEME_COLLECTION_CSS_OVERRIDES = `
.storefront.collection-template .shopify-section.collection-section[id$="__product-grid"] .product-card__image-wrapper {
  position: relative;
}

.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image-wrapper
  > a {
  position: relative;
  display: block;
}

.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.product-card__image--main,
.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.product-card__image--second {
  transition:
    opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.8s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

/* Mirrored HTML often keeps .loading on the second slide; theme hides those imgs. */
.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.product-card__image--main
  img,
.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.product-card__image--second
  img,
.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.loading
  > img {
  opacity: 1 !important;
}

.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.product-card__image--main {
  opacity: 1 !important;
  visibility: visible !important;
  transform: scale3d(1, 1, 1) !important;
}

.storefront.collection-template
  .shopify-section.collection-section[id$="__product-grid"]
  .product-card__image.product-card__image--second {
  opacity: 0 !important;
  visibility: visible !important;
  transform: scale3d(1.04, 1.04, 1) !important;
}

/*
  Touch devices get sticky :hover after tap. Second image is md+ only, so fading the
  main slide on hover leaves an empty card on mobile when the user scrolls back up.
*/
@media (hover: hover) and (pointer: fine) {
  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .product-card__image-wrapper:hover:not(.product-card__image-wrapper--main-only)
    .product-card__image.product-card__image--main,
  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .product-card__wrapper:hover:not(:has(.product-card__image-wrapper--main-only))
    .product-card__image.product-card__image--main,
  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .f-column.product-column:hover:not(:has(.product-card__image-wrapper--main-only))
    .product-card__image.product-card__image--main {
    opacity: 0 !important;
  }

  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .product-card__image-wrapper:hover
    .product-card__image.product-card__image--second,
  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .product-card__wrapper:hover
    .product-card__image.product-card__image--second,
  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .f-column.product-column:hover
    .product-card__image.product-card__image--second {
    opacity: 1 !important;
    visibility: visible !important;
    transform: scale3d(1, 1, 1) !important;
  }
}

@media (min-width: 750px) {
  .storefront.collection-template
    .shopify-section.collection-section[id$="__product-grid"]
    .product-card__image.product-card__image--second.hidden {
    display: block !important;
  }
}
`;