import { cookies } from "next/headers";

const ACCESS_MAX_AGE = 15 * 60; // 15 minutes
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60; // 7 days

export async function setAuthCookies(
	accessToken: string,
	refreshToken: string,
) {
	const cookieStore = await cookies();
	const isProd = process.env.NODE_ENV === "production";

	cookieStore.set("token", accessToken, {
		httpOnly: true,
		secure: isProd,
		sameSite: "lax",
		path: "/",
		maxAge: ACCESS_MAX_AGE,
	});

	cookieStore.set("refresh", refreshToken, {
		httpOnly: true,
		secure: isProd,
		sameSite: "lax",
		path: "/",
		maxAge: REFRESH_MAX_AGE,
	});
}

export async function clearAuthCookies() {
	const cookieStore = await cookies();
	const isProd = process.env.NODE_ENV === "production";

	cookieStore.set("token", "", {
		httpOnly: true,
		secure: isProd,
		sameSite: "lax",
		path: "/",
		maxAge: 0,
	});

	cookieStore.set("refresh", "", {
		httpOnly: true,
		secure: isProd,
		sameSite: "lax",
		path: "/",
		maxAge: 0,
	});
}
