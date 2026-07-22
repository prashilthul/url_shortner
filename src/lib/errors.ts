export class AppError extends Error {
	constructor(
		public readonly code: string,
		public readonly statusCode: number,
		message: string,
		public readonly details?: unknown,
	) {
		super(message);
		this.name = "AppError";
	}
} //check

export class ValidationError extends AppError {
	constructor(message: string, details?: unknown) {
		super("VALIDATION_ERROR", 400, message, details);
	}
}

export class NotFoundError extends AppError {
	constructor(message = "Resource not found") {
		super("NOT_FOUND", 404, message);
	}
}

export class UnauthorizedError extends AppError {
	constructor(message = "unauthorized") {
		super("UNAUTHORIZED", 401, message);
	}
}

export class RateLimitError extends AppError {
	constructor(retryAfter = 30) {
		super("RATE_LIMITED", 429, "Too many requests", { retryAfter });
	}
}
