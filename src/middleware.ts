import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl;

	// Protected Dashboard & Admin pages
	const protectedPaths = ["/dashboard", "/analytics", "/api-keys"];
	const isProtected = protectedPaths.some((p) => pathname.startsWith(p));

	if (isProtected) {
		const token = request.cookies.get("token")?.value;
		const refresh = request.cookies.get("refresh")?.value;

		if (!token && !refresh) {
			const loginUrl = new URL("/login", request.url);
			loginUrl.searchParams.set("redirect", pathname);
			return NextResponse.redirect(loginUrl);
		}
	}

	return NextResponse.next();
}

export const config = {
	matcher: ["/dashboard/:path*", "/analytics/:path*", "/api-keys/:path*"],
};
