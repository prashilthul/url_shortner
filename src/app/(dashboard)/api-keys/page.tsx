"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { useToast } from "@/components/Toast";

interface ApiKeyItem {
	id: string;
	name: string;
	keyPrefix: string;
	createdAt: string;
	lastUsedAt?: string;
}

export default function ApiKeysPage() {
	const { showToast } = useToast();
	const [keys, setKeys] = useState<ApiKeyItem[]>([]);
	const [loading, setLoading] = useState(true);

	const [keyName, setKeyName] = useState("");
	const [createLoading, setCreateLoading] = useState(false);
	const [newRawKey, setNewRawKey] = useState("");

	const [deleteTarget, setDeleteTarget] = useState<ApiKeyItem | null>(null);
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [copiedCurl, setCopiedCurl] = useState(false);
	const [sessionExpired, setSessionExpired] = useState(false);

	const fetchKeys = async () => {
		setLoading(true);
		try {
			const res = await fetch("/api/keys");
			if (res.ok) {
				const json = await res.json();
				setKeys(json.data || []);
				setSessionExpired(false);
			} else if (res.status === 401) {
				setSessionExpired(true);
			}
		} catch (err) {
			console.error("Failed to fetch API keys:", err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchKeys();
	}, []);

	const handleGenerateKey = async (e: React.FormEvent) => {
		e.preventDefault();

		if (keyName.trim().length > 100) {
			showToast("Key name must be 100 characters or less", "error");
			return;
		}

		setCreateLoading(true);

		try {
			const res = await fetch("/api/keys", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name: keyName.trim() || "Production Key" }),
			});

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error?.message || "Failed to generate key");
			}

			setNewRawKey(data.data.rawKey);
			setKeyName("");
			showToast("Secret API key generated! Full key prefilled in cURL below.", "success");
			fetchKeys();
		} catch (err: any) {
			showToast(err.message || "Failed to generate key", "error");
		} finally {
			setCreateLoading(false);
		}
	};

	const handleDeleteKey = async () => {
		if (!deleteTarget) return;

		setDeleteLoading(true);

		try {
			const res = await fetch(`/api/keys/${deleteTarget.id}`, { method: "DELETE" });
			if (res.ok) {
				setKeys((prev) => prev.filter((k) => k.id !== deleteTarget.id));
				showToast(`API key "${deleteTarget.name}" deleted`, "info");
				setDeleteTarget(null);
			} else {
				throw new Error("Failed to delete key");
			}
		} catch (err) {
			showToast("Failed to delete key", "error");
		} finally {
			setDeleteLoading(false);
		}
	};

	const baseUrl = typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
	const activeKeyForCurl = newRawKey || "YOUR_SECRET_KEY";
	const curlCommand = `curl -X POST ${baseUrl}/api/links \\
  -H "X-API-Key: ${activeKeyForCurl}" \\
  -H "Content-Type: application/json" \\
  -d '{"originalUrl": "https://example.com/long-page-url"}'`;

	const copyCurlCommand = () => {
		navigator.clipboard.writeText(curlCommand);
		setCopiedCurl(true);
		showToast("cURL command copied to clipboard!", "success");
		setTimeout(() => setCopiedCurl(false), 2500);
	};

	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
				{/* PAGE HEADER */}
				<div className="border-b border-[#222738] pb-5 mb-8">
					<h1 className="font-['Newsreader'] text-3xl sm:text-4xl font-bold text-white tracking-tight">
						API Keys & Access
					</h1>
					<p className="font-['Space_Grotesk'] text-xs text-slate-400 mt-1">
						Generate, prefill, and revoke secret API keys for programmatic link creation.
					</p>
				</div>

				{sessionExpired && (
					<div className="mb-6 p-4 border border-amber-500/30 bg-amber-500/10 rounded flex items-center justify-between font-['Space_Grotesk'] text-xs">
						<span className="text-amber-300">Your session has expired. Please sign in again to manage API keys.</span>
						<a href="/login" className="px-3 py-1.5 bg-amber-500 text-slate-950 font-semibold rounded hover:bg-amber-400">
							Sign In Again →
						</a>
					</div>
				)}

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* LEFT COL: GENERATE KEY */}
					<div className="lg:col-span-1 border border-[#222738] bg-[#141724] p-6 rounded shadow-xl flex flex-col justify-between">
						<form onSubmit={handleGenerateKey}>
							<h2 className="font-['Space_Grotesk'] text-lg font-bold mb-2 text-white">
								Generate Secret Key
							</h2>
							<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed mb-5">
								API keys allow server scripts to create short links without interactive browser login.
							</p>

							<div className="flex flex-col gap-1.5 mb-4 font-['Space_Grotesk']">
								<label className="font-['JetBrains_Mono'] text-[11px] uppercase font-semibold text-slate-300">
									Key Name / Description
								</label>
								<input
									type="text"
									maxLength={100}
									placeholder="Production Backend Server"
									value={keyName}
									onChange={(e) => setKeyName(e.target.value)}
									className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
								/>
							</div>

							<button
								type="submit"
								disabled={createLoading}
								className="w-full font-['Space_Grotesk'] text-xs font-semibold px-5 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-all cursor-pointer shadow-sm active:scale-95 disabled:opacity-50"
							>
								{createLoading ? "Generating..." : "Generate Secret Key →"}
							</button>
						</form>

						<div className="mt-6 p-3 border border-[#222738] bg-[#0b0d17] rounded font-['Space_Grotesk'] text-[11px] text-slate-400">
							Keys are hashed with SHA-256 in PostgreSQL. For security, full secret keys are revealed only once upon creation.
						</div>
					</div>

					{/* RIGHT COL: PREFILLED cURL & ACTIVE KEYS LIST */}
					<div className="lg:col-span-2 flex flex-col gap-6">
						{/* PREFILLED cURL CODE SNIPPET */}
						<div className="border border-[#222738] bg-[#141724] text-slate-100 p-6 rounded font-['JetBrains_Mono'] shadow-xl">
							<div className="flex items-center justify-between border-b border-[#222738] pb-3 mb-4">
								<div className="flex items-center gap-2">
									<span className="w-2 h-2 rounded-full bg-[#06b6d4]" />
									<span className="text-xs font-bold text-white">
										PREFILLED cURL REQUEST SNIPPET
									</span>
								</div>

								<button
									onClick={copyCurlCommand}
									className="font-['Space_Grotesk'] text-xs font-semibold px-3 py-1.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-all cursor-pointer shadow-sm active:scale-95"
								>
									{copiedCurl ? "✓ Copied cURL!" : "Copy cURL Command"}
								</button>
							</div>

							<p className="text-xs text-slate-400 mb-4 leading-relaxed font-['Space_Grotesk']">
								{newRawKey ? (
									<span className="text-[#06b6d4] font-semibold">
										✓ Newly generated secret key prefilled below! Copy and run this command:
									</span>
								) : (
									<span>
										Include your secret key in the <code className="text-[#818cf8] font-['JetBrains_Mono']">X-API-Key</code> header. Generate a key on the left to prefill this snippet with a fresh working secret.
									</span>
								)}
							</p>

							<pre className="text-xs leading-relaxed text-slate-300 bg-[#0b0d17] p-4 border border-[#222738] rounded overflow-x-auto">
								<code>{curlCommand}</code>
							</pre>
						</div>

						{/* ACTIVE API KEYS LIST */}
						<div className="border border-[#222738] bg-[#141724] p-6 rounded shadow-xl">
							<div className="flex items-center justify-between border-b border-[#222738] pb-3 mb-4">
								<span className="font-['Space_Grotesk'] text-xs font-bold uppercase text-slate-300">
									Active API Keys ({keys.length})
								</span>
							</div>

							{loading ? (
								<div className="py-8 text-center font-['JetBrains_Mono'] text-xs text-slate-500">
									Loading API keys...
								</div>
							) : keys.length === 0 ? (
								<div className="py-8 text-center font-['JetBrains_Mono'] text-xs text-slate-500">
									No active API keys. Generate one using the form on the left.
								</div>
							) : (
								<div className="flex flex-col gap-3 font-['JetBrains_Mono'] text-xs">
									{keys.map((key) => (
										<div
											key={key.id}
											className="border border-[#222738] p-4 bg-[#0b0d17] rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#33394f] transition-colors"
										>
											<div>
												<div className="flex items-center gap-2">
													<span className="font-bold text-white text-sm">
														{key.name}
													</span>
													<span className="px-2 py-0.5 border border-[#06b6d4]/30 text-[#06b6d4] bg-[#06b6d4]/10 text-[10px] uppercase font-bold rounded">
														Active
													</span>
												</div>
												<span className="text-slate-500 text-[11px] block mt-1">
													Prefix: <code className="text-[#818cf8] font-bold">{key.keyPrefix}...</code> | Created: {new Date(key.createdAt).toLocaleDateString()}
												</span>
											</div>

											<div className="flex items-center gap-2 w-full sm:w-auto justify-end">
												<button
													onClick={() => setDeleteTarget(key)}
													className="font-['Space_Grotesk'] text-xs px-3 py-1.5 border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all cursor-pointer rounded active:scale-95"
												>
													Delete Key
												</button>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					</div>
				</div>
			</main>

			{/* CUSTOM DELETE API KEY MODAL */}
			{deleteTarget && (
				<div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
					<div className="w-full max-w-md border border-red-500/30 bg-[#141724] rounded-lg p-6 shadow-2xl font-['Space_Grotesk']">
						<div className="flex items-center gap-3 border-b border-[#222738] pb-3 mb-4">
							<span className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center font-bold text-sm">
								⚠️
							</span>
							<div>
								<h3 className="font-['Newsreader'] text-xl font-bold text-white">
									Delete API Key
								</h3>
								<span className="font-['JetBrains_Mono'] text-xs text-red-400 font-semibold">
									{deleteTarget.name} ({deleteTarget.keyPrefix}...)
								</span>
							</div>
						</div>

						<p className="text-xs text-slate-300 leading-relaxed mb-6">
							Are you sure you want to revoke and delete the API key <code className="text-[#818cf8]">{deleteTarget.name}</code>? Any automated server scripts using this key will immediately lose access.
						</p>

						<div className="flex items-center justify-end gap-3">
							<button
								onClick={() => setDeleteTarget(null)}
								disabled={deleteLoading}
								className="text-xs font-semibold px-4 py-2 bg-[#0b0d17] border border-[#222738] text-slate-300 hover:text-white rounded transition-colors cursor-pointer"
							>
								Cancel
							</button>
							<button
								onClick={handleDeleteKey}
								disabled={deleteLoading}
								className="text-xs font-semibold px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded transition-all cursor-pointer active:scale-95 shadow-sm disabled:opacity-50"
							>
								{deleteLoading ? "Revoking..." : "Revoke & Delete Key"}
							</button>
						</div>
					</div>
				</div>
			)}

			<Footer />
		</div>
	);
}
