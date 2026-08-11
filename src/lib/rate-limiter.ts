import { NextRequest } from "next/server";

class TokenBucket {
	private buckets = new Map<string, { tokens: number; lastRefill: number }>();

	private capacity: number;
	private refillRate: number;

	constructor(capacity: number, refillRate: number) {
		this.capacity = capacity;
		this.refillRate = refillRate;
	}

	consume(key: string, cost = 1): boolean {
		const now = Date.now() / 1000;
		let bucket = this.buckets.get(key);
		if (!bucket) {
			bucket = { tokens: this.capacity, lastRefill: now };
			this.buckets.set(key, bucket);
		}
		const elapsed = now - bucket.lastRefill;
		bucket.tokens = Math.min(
			this.capacity,
			bucket.tokens + elapsed * this.refillRate,
		);

		bucket.lastRefill = now;

		if (bucket.tokens >= cost) {
			bucket.tokens -= cost;
			return true;
		}
		return false;
	}

	cleanup(maxAgeMs = 3600000) {
		const now = Date.now();
		for (const [key, bucket] of this.buckets) {
			if (now - bucket.lastRefill * 1000 > maxAgeMs) {
				this.buckets.delete(key);
			}
		}
	}
}

export const rateLimiter = {
	auth: new TokenBucket(10, 5 / 60), // 10 attempts max, 5 per min refill
	anonymous: new TokenBucket(20, 10 / 60),
	authenticated: new TokenBucket(40, 20 / 60),
	apiKey: new TokenBucket(60, 30 / 60),
	linkCreation: new TokenBucket(30, 10 / 60),
};

export function getRateLimiterKey(
	request: NextRequest,
	userId?: string,
	apiKey?: string,
): string {
	if (apiKey) return `apiKey:${apiKey}`;
	if (userId) return `user:${userId}`;

	const ip =
		request.headers.get("x-forwarded-for")?.split(",")[0] ||
		request.headers.get("x-real-ip") ||
		"unknown";

	return `ip:${ip.trim()}`;
}
