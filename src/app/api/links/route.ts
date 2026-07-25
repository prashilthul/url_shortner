import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { AppError, ValidationError } from "@/lib/errors";
import { setAuthCookies } from "@/lib/auth/cookies";

export async function POST(request: Request) {
	try {
		const { email, password, name } = await request.json();
		if (!email || !password)
			throw new ValidationError("Email and Password  required");

		if (password.length < 8)
			throw new ValidationError("Password must be at least 8 charecters");

		const existing = await prisma.user.findUnique({ where: { email } });
	} catch {}
}
