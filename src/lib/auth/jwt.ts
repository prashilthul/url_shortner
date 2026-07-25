import jwt from "jsonwebtoken";

export function signAccessToken(userId: string): string {
	return jwt.sign(
		{ sub: userId, role: "user" },
		process.env.JWT_ACCESS_SECRET!,
		{ expiresIn: "7d" },
	);
}

export function signRefreshToken(userId: string, jti: string): string {
	return jwt.sign({ sub: userId, jti }, process.env.JWT_REFRESH_SECRET!, {
		expiresIn: "7d",
	});
}

export function verifyAccessToken(token: string): {
	sub: string;
	role: string;
} {
	return jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as {
		sub: string;
		role: string;
	};
}
