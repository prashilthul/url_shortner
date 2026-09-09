import { getUserId } from "@/lib/auth/middleware";
import { AppError, ValidationError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { withTiming } from "@/lib/metrics";

export const GET = withTiming("/api/keys", handleGET);
export const POST = withTiming("/api/keys", handlePOST);

async function handleGET(request: NextRequest) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const keys = await prisma.apiKey.findMany({
			where: { userId, isActive: true },
			orderBy: { createdAt: "desc" },
			select: {
				id: true,
				name: true,
				keyPrefix: true,
				createdAt: true,
				lastUsedAt: true,
			},
		});

		return NextResponse.json({ data: keys });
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

async function handlePOST(request: NextRequest) {
	try {
		const userId = await getUserId(request);
		if (!userId) {
			return NextResponse.json(
				{ error: { code: "UNAUTHORIZED", message: "Authentication required" } },
				{ status: 401 }
			);
		}

		const { name } = await request.json();
		const keyName = name?.trim() || "Production API Key";

		if (keyName.length > 100) {
			throw new ValidationError("Key name must be 100 characters or less");
		}

		const randomBytes = crypto.randomBytes(16).toString("hex");
		const rawKey = `tp_${randomBytes}`;
		// Ensure keyPrefix strictly fits within VarChar(8) database limit
		const keyPrefix = rawKey.slice(0, 8);
		const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

		const apiKey = await prisma.apiKey.create({
			data: {
				userId,
				name: keyName,
				keyPrefix,
				keyHash,
			},
		});

		return NextResponse.json(
			{
				data: {
					id: apiKey.id,
					name: apiKey.name,
					keyPrefix: apiKey.keyPrefix,
					rawKey,
					createdAt: apiKey.createdAt,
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
