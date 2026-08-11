import crypto from "crypto";

export function generateApiKey(): {
	raw: string;
	hash: string;
	prefix: string;
} {
	const randomBytes = crypto.randomBytes(16).toString("hex");
	const raw = `tp_${randomBytes}`;
	const prefix = raw.slice(0, 8);
	const hash = crypto.createHash("sha256").update(raw).digest("hex");
	return { raw, hash, prefix };
}
