import { getUserId } from "@/lib/auth/middleware";
import { AppError, NotFoundError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { validateAndNormalizeUrl } from "@/utils/url";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { withTiming } from "@/lib/metrics";

export const GET = withTiming("/api/links/:id", handleGET);
export const PATCH = withTiming("/api/links/:id", handlePATCH);
export const DELETE = withTiming("/api/links/:id", handleDELETE);

async function handleGET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const link = await prisma.link.findFirst({ where: { id, userId, deletedAt: null } });
		if (!link) throw new NotFoundError("Link not found");

		const recentClicks = await prisma.click.findMany({
			where: { linkId: link.id },
			orderBy: { timestamp: "desc" },
			take: 10,
			select: { timestamp: true, country: true, userAgent: true, referer: true },
		});

		return NextResponse.json({
			data: {
				id: link.id,
				type: "link",
				attributes: {
					shortCode: link.shortCode,
					shortUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/${link.shortCode}`,
					originalUrl: link.originalUrl,
					clickCount: Number(link.clickCount),
					isActive: link.isActive,
					expiresAt: link.expiresAt,
					createdAt: link.createdAt,
					updatedAt: link.updatedAt,
					recentClicks,
				},
			},
		});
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

async function handlePATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const link = await prisma.link.findFirst({ where: { id, userId, deletedAt: null } });
		if (!link) throw new NotFoundError("Link not found");

		const body = await request.json();
		const updateData: { originalUrl?: string; isActive?: boolean; expiresAt?: Date | null } = {};

		if (body.originalUrl) {
			updateData.originalUrl = validateAndNormalizeUrl(body.originalUrl);
		}
		if (typeof body.isActive === "boolean") {
			updateData.isActive = body.isActive;
		}
		if (body.expiresAt !== undefined) {
			updateData.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
		}

		const updated = await prisma.link.update({
			where: { id: link.id },
			data: updateData,
		});

		return NextResponse.json({
			data: {
				id: updated.id,
				type: "link",
				attributes: {
					shortCode: updated.shortCode,
					originalUrl: updated.originalUrl,
					clickCount: Number(updated.clickCount),
					isActive: updated.isActive,
					expiresAt: updated.expiresAt,
					updatedAt: updated.updatedAt,
				},
			},
		});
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

async function handleDELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const { id } = await params;
		const link = await prisma.link.findFirst({ where: { id, userId, deletedAt: null } });
		if (!link) throw new NotFoundError("Link not found");

		await prisma.link.update({
			where: { id: link.id },
			data: { deletedAt: new Date() },
		});

		return new NextResponse(null, { status: 204 });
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