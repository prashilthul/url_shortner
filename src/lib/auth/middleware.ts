import { NextRequest } from "next/server";
import { verifyAccessToken } from "./jwt";
import { prisma } from "../prisma";
import crypto from "crypto";

export async function getUserId(request: NextRequest): Promise<string | null> {
	// 1. Check JWT Cookie
	const token = request.cookies.get("token")?.value;
	if (token) {
		try {
			const payload = verifyAccessToken(token);
			return payload.sub;
		} catch {}
	}

	// 2. Check X-API-Key Header or Authorization Bearer header
	let apiKey = request.headers.get("x-api-key");
	if (!apiKey) {
		const authHeader = request.headers.get("authorization");
		if (authHeader && authHeader.startsWith("Bearer ")) {
			const bearerToken = authHeader.substring(7).trim();
			if (bearerToken.startsWith("tp_")) {
				apiKey = bearerToken;
			}
		}
	}

	if (apiKey) {
		const hash = crypto.createHash("sha256").update(apiKey.trim()).digest("hex");
		const foundKey = await prisma.apiKey.findUnique({
			where: { keyHash: hash },
			select: { id: true, userId: true, isActive: true },
		});

		if (foundKey && foundKey.isActive) {
			// Update lastUsedAt timestamp asynchronously
			prisma.apiKey.update({
				where: { id: foundKey.id },
				data: { lastUsedAt: new Date() },
			}).catch(() => {});

			return foundKey.userId;
		}
	}

	return null;
}
