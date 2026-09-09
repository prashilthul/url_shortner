import { getUserId } from "@/lib/auth/middleware";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { withTiming } from "@/lib/metrics";

export const DELETE = withTiming("/api/keys/:id", handleDELETE);

async function handleDELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const { id } = await params;

		const existing = await prisma.apiKey.findUnique({
			where: { id },
		});

		if (!existing || existing.userId !== userId) {
			return NextResponse.json(
				{ error: { code: "NOT_FOUND", message: "API key not found" } },
				{ status: 404 }
			);
		}

		await prisma.apiKey.delete({
			where: { id },
		});

		return NextResponse.json({ data: { message: "API key deleted successfully" } });
	} catch (error) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{ error: { code: error.code, message: error.message } },
				{ status: error.statusCode }
			);
		}
		throw error;
	}
}
