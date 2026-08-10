import { setAuthCookies } from "@/lib/auth/cookies";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";
import { AppError, RateLimitError, UnauthorizedError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { getRateLimiterKey, rateLimiter } from "@/lib/rate-limiter";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
	try {
		const key = getRateLimiterKey(request);
		if (!rateLimiter.anonymous.consume(key)) {
			throw new RateLimitError();
		}

		const { email, password } = await request.json();
		const user = await prisma.user.findUnique({ where: { email } });

		if (!user || !(await verifyPassword(password, user.passwordHash))) {
			throw new UnauthorizedError("Invalid Credentials");
		}

		const accessToken = signAccessToken(user.id);
		const jti = crypto.randomUUID();
		const refreshToken = signRefreshToken(user.id, jti);

		await prisma.refreshToken.create({
			data: {
				userId: user.id,
				tokenHash: jti,
				expiresAt: new Date(Date.now() + 7 * 86400000),
			},
		});

		setAuthCookies(accessToken, refreshToken);

		return NextResponse.json({
			data: {
				id: user.id,
				type: "user",
				attributes: { email: user.email, name: user.name },
			},
		});
	} catch (error) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{ error: { code: error.code, message: error.message } },
				{ status: error.statusCode },
			);
		}
		throw error;
	}
}
