import { Registry, Histogram, Gauge } from "prom-client";

const globalForMetrics = globalThis as unknown as { __metricsRegistry?: Registry };

export const registry = globalForMetrics.__metricsRegistry ?? new Registry();
if (process.env.NODE_ENV !== "production") globalForMetrics.__metricsRegistry = registry;

const latencyBuckets = [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10];

export const httpRequestDuration = new Histogram({
	name: "http_request_duration_seconds",
	help: "Duration of HTTP requests in seconds",
	labelNames: ["method", "route", "status"],
	buckets: latencyBuckets,
	registers: [registry],
});

export const redirectDuration = new Histogram({
	name: "redirect_duration_seconds",
	help: "Duration of short-link redirect handling in seconds",
	labelNames: ["status"],
	buckets: latencyBuckets,
	registers: [registry],
});

export const inFlight = new Gauge({
	name: "http_requests_in_flight",
	help: "Number of in-flight HTTP requests",
	registers: [registry],
});

type Handler = (req: any, ctx?: any) => Promise<Response> | Response;

function observe(method: string, route: string, status: number, seconds: number) {
	httpRequestDuration.observe({ method, route, status }, seconds);
}

export function withTiming(route: string, handler: Handler): Handler {
	return async (req: any, ctx?: any) => {
		inFlight.inc();
		const start = performance.now();
		const method = req?.method ?? "GET";
		try {
			const res = await handler(req, ctx);
			observe(method, route, res.status, (performance.now() - start) / 1000);
			return res;
		} catch (err) {
			observe(method, route, 500, (performance.now() - start) / 1000);
			throw err;
		} finally {
			inFlight.dec();
		}
	};
}

export function withRedirectTiming(handler: Handler): Handler {
	return async (req: any, ctx?: any) => {
		inFlight.inc();
		const start = performance.now();
		const method = req?.method ?? "GET";
		try {
			const res = await handler(req, ctx);
			const seconds = (performance.now() - start) / 1000;
			observe(method, "/:shortcode", res.status, seconds);
			redirectDuration.observe({ status: res.status }, seconds);
			return res;
		} catch (err) {
			const seconds = (performance.now() - start) / 1000;
			observe(method, "/:shortcode", 500, seconds);
			redirectDuration.observe({ status: 500 }, seconds);
			throw err;
		} finally {
			inFlight.dec();
		}
	};
}
