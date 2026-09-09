import { setAuthCookies } from "@/lib/auth/cookies";
import { withTiming } from "@/lib/metrics";

export const POST = withTiming("/api/auth/login", handlePOST);
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";
import { AppError, RateLimitError, UnauthorizedError, ValidationError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { getRateLimiterKey, rateLimiter } from "@/lib/rate-limiter";
import { NextRequest, NextResponse } from "next/server";

async function handlePOST(request: NextRequest) {
	try {
		const key = getRateLimiterKey(request);
		if (!rateLimiter.anonymous.consume(key)) {
			throw new RateLimitError();
		}

		const { email, password } = await request.json();

		if (!email || !password) {
			throw new ValidationError("Email and Password are required");
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email.trim())) {
			throw new ValidationError("Please enter a valid email address (e.g. name@example.com)");
		}

		const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });

		if (!user || !(await verifyPassword(password, user.passwordHash))) {
			throw new UnauthorizedError("Invalid email or password");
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

		await setAuthCookies(accessToken, refreshToken);

		return NextResponse.json({
			data: {
				id: user.id,
				type: "user",
				attributes: { email: user.email, name: user.name },
			},
		});
	} catch (error: any) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{ error: { code: error.code, message: error.message } },
				{ status: error.statusCode }
			);
		}

		console.error("Login Error:", error);
		const message = error.code === "ECONNREFUSED"
			? "Database connection refused. Ensure PostgreSQL is running."
			: error.message || "An unexpected error occurred";

		return NextResponse.json(
			{ error: { code: "INTERNAL_ERROR", message } },
			{ status: 500 }
		);
	}
}
