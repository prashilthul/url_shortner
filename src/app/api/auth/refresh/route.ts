import { clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { withTiming } from "@/lib/metrics";

export const POST = withTiming("/api/auth/refresh", handlePOST);
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { AppError, UnauthorizedError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

async function handlePOST(request: NextRequest) {
	try {
		const refreshCookie = request.cookies.get("refresh")?.value;

		if (!refreshCookie) throw new UnauthorizedError("No refresh token");

		let payload: { sub: string; jti: string };
		try {
			payload = jwt.verify(refreshCookie, process.env.JWT_REFRESH_SECRET!) as {
				sub: string;
				jti: string;
			};
		} catch {
			await clearAuthCookies();
			throw new UnauthorizedError("Invalid Refresh token");
		}

		const stored = await prisma.refreshToken.findUnique({
			where: { tokenHash: payload.jti },
		});

		if (!stored || stored.revoked || stored.expiresAt < new Date()) {
			await clearAuthCookies();
			throw new UnauthorizedError("Refresh Token Expired or Revoked");
		}

		await prisma.refreshToken.update({
			where: { id: stored.id },
			data: { revoked: true },
		});

		const accessToken = signAccessToken(payload.sub);
		const jti = crypto.randomUUID();
		const refreshToken = signRefreshToken(payload.sub, jti);

		const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
		await prisma.refreshToken.create({
			data: {
				userId: payload.sub,
				tokenHash: jti,
				expiresAt: new Date(Date.now() + SEVEN_DAYS_MS),
			},
		});

		await setAuthCookies(accessToken, refreshToken);
		return NextResponse.json({ data: { message: "token refreshed" } });
	} catch (error) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{ error: { code: error.code, message: error.message } },
				{ status: error.statusCode }
			);
		}
		throw error;
	}
}
