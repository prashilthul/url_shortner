import { getUserId } from "@/lib/auth/middleware";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const totalLinks = await prisma.link.count({
			where: { userId, deletedAt: null },
		});

		const activeLinks = await prisma.link.count({
			where: { userId, isActive: true, deletedAt: null },
		});

		const aggregateClicks = await prisma.link.aggregate({
			_sum: { clickCount: true },
			where: { userId, deletedAt: null },
		});

		const totalClicks = Number(aggregateClicks._sum.clickCount || 0);

		const topLinks = await prisma.link.findMany({
			where: { userId, deletedAt: null },
			orderBy: { clickCount: "desc" },
			take: 5,
			select: {
				id: true,
				shortCode: true,
				originalUrl: true,
				clickCount: true,
				createdAt: true,
			},
		});

		const thirtyDaysAgo = new Date();
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

		const recentClicks = await prisma.click.findMany({
			where: {
				link: { userId, deletedAt: null },
				timestamp: { gte: thirtyDaysAgo },
			},
			select: {
				timestamp: true,
				country: true,
			},
			orderBy: { timestamp: "asc" },
		});

		const clicksByDate: Record<string, number> = {};
		recentClicks.forEach((click) => {
			const dateStr = click.timestamp.toISOString().split("T")[0];
			clicksByDate[dateStr] = (clicksByDate[dateStr] || 0) + 1;
		});

		const timeSeries = Object.entries(clicksByDate).map(([date, clicks]) => ({
			date,
			clicks,
		}));

		return NextResponse.json({
			data: {
				summary: {
					totalLinks,
					activeLinks,
					totalClicks,
				},
				topLinks: topLinks.map((link) => ({
					...link,
					clickCount: Number(link.clickCount),
				})),
				timeSeries,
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
