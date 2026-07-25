import { NextRequest } from "next/server";
import { verifyAccessToken } from "./jwt";
import crypto from "crypto";

export function getUserId(request: NextRequest): string | null {
	const token = request.cookies.get("token")?.value;
	if (token) {
		try {
			const payload = verifyAccessToken(token);
			return payload.sub;
		} catch {}
	}

	const apiKey = request.headers.get("x-api-key");
	if (apiKey) {
		const hash = crypto.createHash("sha256").update(apiKey).digest("hex");
	}

	return null;
}
