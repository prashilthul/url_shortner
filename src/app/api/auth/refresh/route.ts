import { UnauthorizedError } from "@/lib/errors";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
	try {
		const refreshCookie = request.cookies.get("refresh")?.value;

        if(!refreshCookie) throw new UnauthorizedError("No refresh token")
	} catch (error) {}
}
