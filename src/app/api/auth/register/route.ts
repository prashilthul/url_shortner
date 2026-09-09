import { NextResponse, NextRequest } from "next/server";
import { withTiming } from "@/lib/metrics";

export const POST = withTiming("/api/auth/register", handlePOST);
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { AppError, ValidationError } from "@/lib/errors";
import { setAuthCookies } from "@/lib/auth/cookies";
import { rateLimiter } from "@/lib/rate-limiter";

async function handlePOST(request: NextRequest) {
	try {
		const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "anonymous";
		if (!rateLimiter.auth.consume(ip)) {
			return NextResponse.json(
				{ error: { code: "RATE_LIMITED", message: "Too many registration attempts. Please try again later." } },
				{ status: 429 }
			);
		}

		const { email, password, name } = await request.json();

		if (!email || !password) {
			throw new ValidationError("Email and Password are required");
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email.trim())) {
			throw new ValidationError("Please enter a valid email address (e.g. name@example.com)");
		}

		if (password.length < 8) {
			throw new ValidationError("Password must be at least 8 characters long");
		}

		const existing = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
		if (existing) {
			throw new AppError("CONFLICT", 409, "This email address is already registered");
		}

		const passwordHash = await hashPassword(password);
		const user = await prisma.user.create({
			data: {
				email: email.trim().toLowerCase(),
				passwordHash,
				name,
			},
		});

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

		return NextResponse.json(
			{
				data: {
					id: user.id,
					type: "user",
					attributes: { email: user.email, name: user.name },
				},
			},
			{ status: 201 }
		);
	} catch (error: any) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{
					error: { code: error.code, message: error.message },
				},
				{ status: error.statusCode }
			);
		}

		console.error("Register Error:", error);
		const message = error.code === "ECONNREFUSED"
			? "Database connection refused. Ensure PostgreSQL is running."
			: error.message || "An unexpected error occurred";

		return NextResponse.json(
			{
				error: { code: "INTERNAL_ERROR", message },
			},
			{ status: 500 }
		);
	}
}
