import { cookies } from "next/headers";

const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

export async function setAuthCookies(
	accessToken: string,
	refreshToken: string,
) {
	const cookieStore = await cookies();
	cookieStore.set("token", accessToken, {
		httpOnly: true,
		secure: true,
		sameSite: "lax",
		path: "/",
		maxAge: ACCESS_MAX_AGE,
	});
}

export async function clearAuthCookies() {
	const cookieStore = await cookies();
	cookieStore.set("token", "", {
		httpOnly: true, // browser cant read ts no xss
		secure: true, // will only be sent oven https no one can sniff ts
		sameSite: "lax", // Cookie is not sent when a user clicks a link from another site ,no csrf
		path: "/",//will be sent to all thje routes in the webstie on every request
		maxAge: 0,
	});
	cookieStore.set("refresh", "", {
		httpOnly: true,
		secure: true,
		sameSite: "lax",
		path: "/api/auth",
		maxAge: 0,
	});
}
