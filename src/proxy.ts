import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/dashboard", "/knowledge", "/pricing"];

export function proxy(request: NextRequest) {
  const isProtected = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route));
  if (!isProtected) {
    return NextResponse.next();
  }

  const hasAccessToken = request.cookies.has("access_token");
  if (hasAccessToken) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/sign-in", request.url);
  signInUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/knowledge/:path*", "/pricing/:path*"]
};
