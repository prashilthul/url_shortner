import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { withTiming } from "@/lib/metrics";

export const GET = withTiming("/api/health", handleGET);

async function handleGET() {
	const start = Date.now();
	try {
		await prisma.$queryRaw`SELECT 1`;
		const latencyMs = Date.now() - start;

		return NextResponse.json({
			status: "ok",
			timestamp: new Date().toISOString(),
			uptime: process.uptime(),
			checks: {
				database: {
					status: "ok",
					latencyMs,
				},
			},
		});
	} catch (error) {
		return NextResponse.json(
			{
				status: "error",
				timestamp: new Date().toISOString(),
				checks: {
					database: {
						status: "error",
					},
				},
			},
			{ status: 503 }
		);
	}
}
