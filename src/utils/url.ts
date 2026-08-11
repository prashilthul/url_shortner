import { ValidationError } from "@/lib/errors";

export function validateAndNormalizeUrl(input: string): string {
	let urlString = input.trim();
	if (!urlString) {
		throw new ValidationError("Destination URL is required");
	}

	// Auto-prefix with https:// if no scheme is provided (e.g. www.youtube.com -> https://www.youtube.com)
	if (!/^https?:\/\//i.test(urlString)) {
		urlString = `https://${urlString}`;
	}

	let url: URL;
	try {
		url = new URL(urlString);
	} catch {
		throw new ValidationError("Please enter a valid web URL (e.g. www.youtube.com or https://example.com)");
	}

	if (!["http:", "https:"].includes(url.protocol)) {
		throw new ValidationError("Only http:// and https:// protocols are supported");
	}

	if (isPrivateIp(url.hostname)) {
		throw new ValidationError("URL cannot point to a private network address");
	}

	if (["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
		throw new ValidationError("URL cannot point to localhost");
	}

	return url.toString();
}

function isPrivateIp(hostname: string): boolean {
	const parts = hostname.split(".");
	if (parts.length !== 4) return false;
	const first = parseInt(parts[0]);
	if (first === 10) return true;
	if (first === 172 && parseInt(parts[1]) >= 16 && parseInt(parts[1]) <= 31)
		return true;
	if (first === 192 && parts[1] === "168") return true;
	if (first === 169 && parts[1] === "254") return true;
	return false;
}
