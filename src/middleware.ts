import { type NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname !== "/cart") {
    return NextResponse.next();
  }

  const destination = new URL("/", request.url);

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.origin === request.nextUrl.origin) {
        destination.pathname = refererUrl.pathname;
        refererUrl.searchParams.forEach((value, key) => {
          if (key !== "cart") {
            destination.searchParams.set(key, value);
          }
        });
      }
    } catch {
      /* ignore malformed referer */
    }
  }

  destination.searchParams.set("cart", "open");
  return NextResponse.redirect(destination);
}

export const config = {
  matcher: ["/cart"],
};