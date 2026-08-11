"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";
import Link from "next/link";

export default function QuickShorten() {
	const { showToast } = useToast();
	const [url, setUrl] = useState("");
	const [alias, setAlias] = useState("");
	const [shortUrl, setShortUrl] = useState("");
	const [loading, setLoading] = useState(false);
	const [copied, setCopied] = useState(false);
	const [authPrompt, setAuthPrompt] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!url) return;

		setLoading(true);
		setCopied(false);
		setAuthPrompt(false);

		try {
			const res = await fetch("/api/links", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					originalUrl: url.trim(),
					customAlias: alias.trim() || undefined,
				}),
			});

			const data = await res.json();

			if (!res.ok) {
				if (res.status === 401) {
					setAuthPrompt(true);
					showToast("Please sign in or create an account to shorten links.", "info");
					return;
				}
				throw new Error(data.error?.message || "Failed to generate short link");
			}

			setShortUrl(data.data.attributes.shortUrl);
			showToast("Short link created successfully!", "success");
		} catch (err: any) {
			showToast(err.message || "An unexpected error occurred", "error");
		} finally {
			setLoading(false);
		}
	};

	const copyToClipboard = () => {
		if (!shortUrl) return;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(shortUrl);
		} else {
			// Fallback for older browsers / non-HTTPS
			const textArea = document.createElement("textarea");
			textArea.value = shortUrl;
			document.body.appendChild(textArea);
			textArea.select();
			document.execCommand("copy");
			document.body.removeChild(textArea);
		}
		setCopied(true);
		showToast("Link copied to clipboard!", "success");
		setTimeout(() => setCopied(false), 2500);
	};

	return (
		<div className="w-full max-w-2xl bg-[#141724] border border-[#222738] rounded-lg p-5 sm:p-6 shadow-xl">
			{/* Top Bar Status */}
			<div className="flex items-center justify-between border-b border-[#222738] pb-3 mb-5">
				<div className="flex items-center gap-2">
					<span className="w-2 h-2 rounded-full bg-[#06b6d4] animate-pulse" />
					<span className="font-['JetBrains_Mono'] text-[11px] font-semibold text-[#06b6d4] uppercase tracking-wider">
						Instant URL Engine
					</span>
				</div>
				<span className="font-['JetBrains_Mono'] text-[10px] text-slate-500 font-mono">
					HTTPS / REST API
				</span>
			</div>

			<form onSubmit={handleSubmit} className="flex flex-col gap-4">
				{/* Destination URL Input */}
				<div className="flex flex-col gap-1.5 text-left">
					<label className="font-['Space_Grotesk'] text-xs font-semibold uppercase tracking-wider text-slate-300">
						Destination URL
					</label>
					<input
						type="text"
						required
						placeholder="www.youtube.com or https://example.com/long-url"
						value={url}
						onChange={(e) => setUrl(e.target.value)}
						className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2.5 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1] transition-all"
					/>
				</div>

				{/* Custom Alias & Submit Button */}
				<div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
					<div className="flex-1 flex flex-col gap-1.5 text-left">
						<label className="font-['Space_Grotesk'] text-xs font-semibold uppercase tracking-wider text-slate-300">
							Custom Back-Half <span className="text-slate-500 font-normal">(Optional)</span>
						</label>
						<div className="flex items-center">
							<span className="font-['JetBrains_Mono'] text-xs px-3 py-2 bg-[#1b1f2e] text-[#06b6d4] border border-r-0 border-[#222738] rounded-l">
								tinypath.app/
							</span>
							<input
								type="text"
								placeholder="my-alias"
								value={alias}
								onChange={(e) => setAlias(e.target.value)}
								className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2 bg-[#0b0d17] border border-[#222738] rounded-r text-white focus:outline-none focus:border-[#6366f1] transition-all"
							/>
						</div>
					</div>

					<button
						type="submit"
						disabled={loading}
						className="font-['Space_Grotesk'] text-xs font-semibold px-6 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded border border-[#6366f1] transition-all shadow-sm cursor-pointer active:scale-95 disabled:opacity-50"
					>
						{loading ? "Generating..." : "Shorten URL →"}
					</button>
				</div>
			</form>

			{/* Auth Required Banner for Unauthenticated Users */}
			{authPrompt && (
				<div className="mt-5 p-4 border border-[#818cf8]/30 bg-[#0b0d17] rounded flex flex-col sm:flex-row items-center justify-between gap-3 text-left font-['Space_Grotesk'] text-xs animate-in fade-in duration-200">
					<div>
						<span className="font-bold text-white block">Sign in required to create links</span>
						<span className="text-slate-400 text-[11px]">Create an account to save URLs, track analytics, and use API keys.</span>
					</div>
					<div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
						<Link
							href="/login"
							className="flex-1 sm:flex-none text-center px-3 py-1.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white font-semibold rounded transition-colors"
						>
							Sign In
						</Link>
						<Link
							href="/register"
							className="flex-1 sm:flex-none text-center px-3 py-1.5 border border-[#222738] bg-[#141724] text-slate-300 hover:text-white font-semibold rounded transition-colors"
						>
							Register
						</Link>
					</div>
				</div>
			)}

			{/* Generated Short Link Result Box */}
			{shortUrl && (
				<div className="mt-5 p-3.5 border border-[#06b6d4]/40 bg-[#0b0d17] rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200">
					<div className="flex flex-col gap-0.5 text-left">
						<span className="font-['JetBrains_Mono'] text-[10px] text-[#06b6d4] uppercase font-bold tracking-wider">
							Shortened Link
						</span>
						<a
							href={shortUrl}
							target="_blank"
							rel="noreferrer"
							className="font-['JetBrains_Mono'] text-sm font-bold text-[#818cf8] hover:underline break-all"
						>
							{shortUrl}
						</a>
					</div>

					<button
						onClick={copyToClipboard}
						className="w-full sm:w-auto font-['Space_Grotesk'] text-xs font-semibold px-5 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-slate-950 rounded transition-all cursor-pointer shadow-sm active:scale-95"
					>
						{copied ? "✓ Copied!" : "Copy Link"}
					</button>
				</div>
			)}
		</div>
	);
}
