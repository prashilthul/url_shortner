export function validateAndNormalizeUrl(input: string): string {
	let urlString = input.trim();
	if (!/^https?:\/\//i.test(urlString)) urlString = `https://${urlString}`;

	let url: URL;
	try {
		url = new URL(urlString);
	} catch {
		throw new Error("Invalid URL");
	}

	if (!["http:", "https:"].includes(url.protocol))
		throw new Error("Only http/https allowed");

	if (isPrivateIp(url.hostname))
		throw new Error("URL points to a private address");
	if (["localhost", "127.0.0.1", "::1"].includes(url.hostname))
		throw new Error("URL points to localhost");
	return url.toString();
}

function isPrivateIp(hostname: string): boolean {
	return true;//fornow
}
