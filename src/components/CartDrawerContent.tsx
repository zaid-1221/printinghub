import Link from "next/link";

type CartDrawerContentProps = {
  onClose: () => void;
};

function CloseIcon() {
  return (
    <svg
      aria-hidden
      className="ip-cart-empty__close-icon"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6 6L18 18M6 18L18 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
      />
    </svg>
  );
}

export function CartDrawerContent({ onClose }: CartDrawerContentProps) {
  return (
    <div className="ip-cart-empty">
      <header className="ip-cart-empty__header">
        <h2 className="ip-cart-empty__title" id="cart-drawer-title">
          Your cart
        </h2>
        <button
          aria-label="Close cart"
          className="ip-cart-empty__close"
          type="button"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </header>

      <div className="ip-cart-empty__body">
        <p className="ip-cart-empty__headline">Your cart is currently empty.</p>
        <p className="ip-cart-empty__hint">
          Not sure where to start? Try these collections:
        </p>
        <Link
          className="ip-cart-empty__cta"
          href="/collections/all"
          onClick={onClose}
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}