import { getUserId } from "@/lib/auth/middleware";
import { withTiming } from "@/lib/metrics";

export const GET = withTiming("/api/auth/me", handleGET);
import { setAuthCookies, clearAuthCookies } from "@/lib/auth/cookies";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

async function handleGET(request: NextRequest) {
	try {
		let userId = await getUserId(request);

		// Silent Token Refresh if Access Token expired but Refresh Token is valid
		if (!userId) {
			const refreshCookie = request.cookies.get("refresh")?.value;
			if (refreshCookie) {
				try {
					const payload = jwt.verify(
						refreshCookie,
						process.env.JWT_REFRESH_SECRET!
					) as { sub: string; jti: string };

					const stored = await prisma.refreshToken.findUnique({
						where: { tokenHash: payload.jti },
					});

					if (stored && !stored.revoked && stored.expiresAt > new Date()) {
						// Revoke used refresh token and issue rotated new pair
						await prisma.refreshToken.update({
							where: { id: stored.id },
							data: { revoked: true },
						});

						const newAccess = signAccessToken(payload.sub);
						const newJti = crypto.randomUUID();
						const newRefresh = signRefreshToken(payload.sub, newJti);

						const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
						await prisma.refreshToken.create({
							data: {
								userId: payload.sub,
								tokenHash: newJti,
								expiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
							},
						});

						await setAuthCookies(newAccess, newRefresh);
						userId = payload.sub;
					} else {
						await clearAuthCookies();
					}
				} catch {
					await clearAuthCookies();
				}
			}
		}

		if (!userId) {
			return NextResponse.json({ user: null });
		}

		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: { id: true, email: true, name: true },
		});

		return NextResponse.json({ user });
	} catch {
		return NextResponse.json({ user: null });
	}
}
