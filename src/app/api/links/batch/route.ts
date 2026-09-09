import { getUserId } from "@/lib/auth/middleware";
import { AppError, ValidationError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { rateLimiter } from "@/lib/rate-limiter";
import { generateShortCode } from "@/utils/shortcode";
import { validateAndNormalizeUrl } from "@/utils/url";
import { NextRequest, NextResponse } from "next/server";
import { withTiming } from "@/lib/metrics";

export const POST = withTiming("/api/links/batch", handlePOST);

async function handlePOST(request: NextRequest) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		if (!rateLimiter.linkCreation.consume(userId)) {
			return NextResponse.json(
				{ error: { code: "RATE_LIMITED", message: "Too many links created" } },
				{ status: 429 }
			);
		}

		const { links } = await request.json();
		if (!Array.isArray(links) || links.length === 0) {
			throw new ValidationError("links array is required and must not be empty");
		}

		if (links.length > 50) {
			throw new ValidationError("Cannot process more than 50 links per batch request");
		}

		const results = [];
		let failed = 0;
		const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

		for (const item of links) {
			try {
				if (!item.originalUrl) {
					throw new ValidationError("originalUrl is required");
				}

				const url = validateAndNormalizeUrl(item.originalUrl);
				let shortCode = generateShortCode();

				while (await prisma.link.findUnique({ where: { shortCode } })) {
					shortCode = generateShortCode();
				}

				const link = await prisma.link.create({
					data: {
						userId,
						shortCode,
						originalUrl: url,
					},
				});

				results.push({
					id: link.id,
					shortCode: link.shortCode,
					shortUrl: `${baseUrl}/${link.shortCode}`,
					originalUrl: link.originalUrl,
					status: "created",
				});
			} catch (err: any) {
				results.push({
					originalUrl: item.originalUrl || null,
					status: "failed",
					error: err.message || "Failed to create link",
				});
				failed++;
			}
		}

		return NextResponse.json(
			{
				data: results,
				meta: {
					total: links.length,
					successful: links.length - failed,
					failed,
				},
			},
			{ status: 201 }
		);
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
