import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ shortcode: string }> }
) {
	try {
		const { shortcode } = await params;

		if (!shortcode) {
			return NextResponse.json(
				{ error: { code: "BAD_REQUEST", message: "Shortcode required" } },
				{ status: 400 },
			);
		}

		const link = await prisma.link.findUnique({
			where: { shortCode: shortcode },
		});

		if (!link || !link.isActive || link.deletedAt) {
			return NextResponse.json(
				{ error: { code: "NOT_FOUND", message: "Link not found or inactive" } },
				{ status: 404 },
			);
		}

		if (link.expiresAt && link.expiresAt < new Date()) {
			return NextResponse.json(
				{ error: { code: "GONE", message: "Link has expired" } },
				{ status: 410 },
			);
		}

		const userAgent = request.headers.get("user-agent") || undefined;
		const referer = request.headers.get("referer") || undefined;

		// Record click and update count atomically
		await prisma.$transaction([
			prisma.click.create({
				data: {
					linkId: link.id,
					userAgent,
					referer,
				},
			}),
			prisma.link.update({
				where: { id: link.id },
				data: {
					clickCount: { increment: 1 },
				},
			}),
		]);

		return NextResponse.redirect(link.originalUrl, 302);
	} catch (error) {
		console.error("Redirect error:", error);
		return NextResponse.json(
			{ error: { code: "INTERNAL_ERROR", message: "Failed to redirect" } },
			{ status: 500 },
		);
	}
}
