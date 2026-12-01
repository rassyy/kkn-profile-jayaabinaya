import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_HOST = (
  process.env.ADMIN_HOST || "admin.kkmjayaabinaya.my.id"
).toLowerCase();

function getRequestHost(request: NextRequest): string {
  const raw =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  return raw.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
}

function isLocalHost(host: string): boolean {
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Never intercept Next internals, API routes, or public static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico" ||
    /\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff2?)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const host = getRequestHost(request);
  const isAdminSubdomain =
    host === ADMIN_HOST ||
    host.startsWith("admin.");

  if (isAdminSubdomain) {
    // Already targeting /admin/*
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      return NextResponse.next();
    }

    // Rewrite root subdomain paths to /admin/*
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  // On the public production domain, hide /admin routes so visitors cannot access them directly
  if (
    !isLocalHost(host) &&
    (pathname === "/admin" || pathname.startsWith("/admin/"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
