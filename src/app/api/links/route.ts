import { getUserId } from "@/lib/auth/middleware";
import { AppError, ValidationError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { rateLimiter } from "@/lib/rate-limiter";
import { generateShortCode, isValidShortCode } from "@/utils/shortcode";
import { validateAndNormalizeUrl } from "@/utils/url";
import { NextRequest, NextResponse } from "next/server";
import { withTiming } from "@/lib/metrics";

export const POST = withTiming("/api/links", handlePOST);
export const GET = withTiming("/api/links", handleGET);

async function handlePOST(request: NextRequest) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication Required" } },
				{ status: 401 },
			);
		}

		// Tiered Rate Limiting: API Key (60/m) vs User JWT (40/m) vs Link Creation (30 cap)
		const apiKeyHeader = request.headers.get("x-api-key");
		if (apiKeyHeader) {
			if (!rateLimiter.apiKey.consume(`apiKey:${apiKeyHeader}`)) {
				return NextResponse.json(
					{ error: { code: "RATE_LIMITED", message: "API key rate limit exceeded (60 req/min)" } },
					{ status: 429 }
				);
			}
		} else {
			if (!rateLimiter.authenticated.consume(`user:${userId}`)) {
				return NextResponse.json(
					{ error: { code: "RATE_LIMITED", message: "User session rate limit exceeded (40 req/min)" } },
					{ status: 429 }
				);
			}
		}

		if (!rateLimiter.linkCreation.consume(`creation:${userId}`)) {
			return NextResponse.json(
				{ error: { code: "RATE_LIMITED", message: "Too many links created recently" } },
				{ status: 429 },
			);
		}

		const { originalUrl, customAlias, expiresAt } = await request.json();

		if (!originalUrl) throw new ValidationError("originalUrl is required");
		const url = validateAndNormalizeUrl(originalUrl);

		let shortCode = customAlias;
		if (shortCode) {
			if (!isValidShortCode(shortCode)) {
				throw new ValidationError(
					"Custom alias must be 4-10 alphanumeric characters",
				);
			}
			const existing = await prisma.link.findUnique({ where: { shortCode } });

			if (existing) {
				return NextResponse.json(
					{
						error: { code: "CONFLICT", message: "Custom alias already taken" },
					},
					{ status: 409 },
				);
			}
		} else {
			do {
				shortCode = generateShortCode();
			} while (await prisma.link.findUnique({ where: { shortCode } }));
		}

		const link = await prisma.link.create({
			data: {
				userId,
				shortCode,
				originalUrl: url,
				expiresAt: expiresAt ? new Date(expiresAt) : null,
			},
		});

		const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

		return NextResponse.json(
			{
				data: {
					id: link.id,
					type: "link",
					attributes: {
						shortCode: link.shortCode,
						shortUrl: `${baseUrl}/${link.shortCode}`,
						originalUrl: link.originalUrl,
						clickCount: Number(link.clickCount),
						isActive: link.isActive,
						expiresAt: link.expiresAt,
						createdAt: link.createdAt,
					},
				},
			},
			{ status: 201 },
		);
	} catch (error) {
		if (error instanceof AppError) {
			return NextResponse.json(
				{ error: { code: error.code, message: error.message } },
				{ status: error.statusCode },
			);
		}
		throw error;
	}
}

async function handleGET(request: NextRequest) {
	try {
		const userId = await getUserId(request);
		if (!userId)
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 },
			);

		const { searchParams } = new URL(request.url);
		const limit = Math.min(Number(searchParams.get("limit")) || 20, 100);
		const cursor = searchParams.get("cursor");
		const search = searchParams.get("search");
		const where: any = { userId, deletedAt: null };
		if (search)
			where.OR = [
				{ shortCode: { contains: search, mode: "insensitive" } },
				{ originalUrl: { contains: search, mode: "insensitive" } },
			];

		const links = await prisma.link.findMany({
			where,
			orderBy: { createdAt: "desc" },
			take: limit + 1,
			...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
		});

		const hasMore = links.length > limit;
		const data = links.slice(0, limit);

		return NextResponse.json({
			data: data.map((link) => ({
				id: link.id,
				type: "link",
				attributes: {
					shortCode: link.shortCode,
					originalUrl: link.originalUrl,
					clickCount: Number(link.clickCount),
					isActive: link.isActive,
					createdAt: link.createdAt,
				},
			})),
			meta: {
				total: await prisma.link.count({ where }),
				nextCursor: hasMore ? data[data.length - 1].id : null,
				hasMore,
			},
		});
	} catch (error) {
		if (error instanceof AppError)
			return NextResponse.json(
				{ error: { code: error.code, message: error.message } },
				{ status: error.statusCode },
			);
		throw error;
	}
}
