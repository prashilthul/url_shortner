import { customAlphabet } from "nanoid";

const ALPHABET =
	"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const DEFAULT_LENGTH = 7;

export function isValidShortCode(code: string): boolean {
	return /^[0-9a-zA-Z_-]{4,10}$/.test(code);
}

export function generateShortCode(length = DEFAULT_LENGTH): string {
	const nanoid = customAlphabet(ALPHABET, length);
	return nanoid();
}
