import { getUserId } from "@/lib/auth/middleware";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { withTiming } from "@/lib/metrics";

export const GET = withTiming("/api/analytics/overview", handleGET);

async function handleGET(request: NextRequest) {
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

		// Build continuous 30-day date range array
		const timeSeriesMap = new Map<string, number>();
		const now = new Date();
		for (let i = 29; i >= 0; i--) {
			const d = new Date(now);
			d.setDate(d.getDate() - i);
			const dateStr = d.toISOString().split("T")[0];
			timeSeriesMap.set(dateStr, 0);
		}

		const thirtyDaysAgo = new Date(now);
		thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

		const recentClicks = await prisma.click.findMany({
			where: {
				link: { userId, deletedAt: null },
				timestamp: { gte: thirtyDaysAgo },
			},
			select: {
				timestamp: true,
			},
		});

		recentClicks.forEach((click) => {
			const dateStr = click.timestamp.toISOString().split("T")[0];
			if (timeSeriesMap.has(dateStr)) {
				timeSeriesMap.set(dateStr, (timeSeriesMap.get(dateStr) || 0) + 1);
			}
		});

		const timeline = Array.from(timeSeriesMap.entries()).map(([date, clicks]) => ({
			date,
			clicks,
		}));

		return NextResponse.json({
			data: {
				summary: {
					totalLinks,
					activeLinks,
					totalClicks,
					avgClicksPerLink: totalLinks > 0 ? (totalClicks / totalLinks).toFixed(1) : "0.0",
				},
				topLinks: topLinks.map((link) => ({
					...link,
					clickCount: Number(link.clickCount),
				})),
				timeline,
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
