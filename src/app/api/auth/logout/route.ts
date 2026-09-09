import { clearAuthCookies } from "@/lib/auth/cookies";
import { withTiming } from "@/lib/metrics";

export const POST = withTiming("/api/auth/logout", handlePOST);
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

async function handlePOST(request: NextRequest) {
	try {
		const refreshCookie = request.cookies.get("refresh")?.value;
		if (refreshCookie) {
			try {
				const payload = jwt.verify(
					refreshCookie,
					process.env.JWT_REFRESH_SECRET!
				) as { jti: string };

				if (payload.jti) {
					await prisma.refreshToken.updateMany({
						where: { tokenHash: payload.jti },
						data: { revoked: true },
					});
				}
			} catch {}
		}
	} catch {}

	await clearAuthCookies();
	return NextResponse.json({ data: { message: "Logged out successfully" } });
}
