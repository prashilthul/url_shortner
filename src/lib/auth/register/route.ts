import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { AppError, ValidationError } from "@/lib/errors";
import { setAuthCookies } from "@/lib/auth/cookies";
import { error } from "next/dist/build/output/log";

export async function POST(request: Request) {
	try {
		const { email, password, name } = await request.json();
		if (!email || !password)
			throw new ValidationError("Email and Password  required");

		if (password.length < 8)
			throw new ValidationError("Password must be at least 8 charecters");

		const existing = await prisma.user.findUnique({ where: { email } });
		if (existing)
			throw new AppError("CONFLICT", 409, "Email Already Registered");

		const passwordHash = await hashPassword(password);
		const user = await prisma.user.create({
			data: {
				email,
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

		setAuthCookies(accessToken, refreshToken);

		return NextResponse.json(
			{
				data: {
					id: user.id,
					type: "user",
					attribute: { email: user.email, name: user.name },
				},
			},
			{ status: 201 },
		);
	} catch (error) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{
					error: { code: error.code, message: error.message },
				},
				{ status: error.statusCode },
			);
		}
		throw error;
	}
}
