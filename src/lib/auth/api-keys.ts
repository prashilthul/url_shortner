import crypto from "crypto";

export function generateApiKey(): {
	raw: string;
	hash: string;
	prefix: string;
} {
	const raw = crypto
		.randomBytes(16)
		.toString("base64url")
		.replace(/[^a-zA-Z0-9]/g, "")
		.slice(0, 22);
	const key = `shortn_${raw}`;
	const hash = crypto.createHash("sha256").update(key).digest("hex");
	const prefix = key.slice(0, 12);
	return { raw: key, hash, prefix };
}
