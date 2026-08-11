"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { useToast } from "@/components/Toast";

interface LinkItem {
	id: string;
	type: string;
	attributes: {
		shortCode: string;
		originalUrl: string;
		clickCount: number;
		isActive: boolean;
		createdAt: string;
		expiresAt?: string | null;
	};
}

export default function DashboardPage() {
	const { showToast } = useToast();
	const [links, setLinks] = useState<LinkItem[]>([]);
	const [totalLinks, setTotalLinks] = useState(0);
	const [totalClicks, setTotalClicks] = useState(0);
	const [nextCursor, setNextCursor] = useState<string | null>(null);
	const [hasMore, setHasMore] = useState(false);
	const [loading, setLoading] = useState(true);
	const [loadMoreLoading, setLoadMoreLoading] = useState(false);
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [sessionExpired, setSessionExpired] = useState(false);

	// Create Link Modal State
	const [showCreateModal, setShowCreateModal] = useState(false);
	const [newUrl, setNewUrl] = useState("");
	const [newAlias, setNewAlias] = useState("");
	const [createLoading, setCreateLoading] = useState(false);

	// Edit Link Modal State
	const [editTarget, setEditTarget] = useState<LinkItem | null>(null);
	const [editUrl, setEditUrl] = useState("");
	const [editIsActive, setEditIsActive] = useState(true);
	const [editLoading, setEditLoading] = useState(false);

	// Custom Delete Confirmation Modal State
	const [deleteTarget, setDeleteTarget] = useState<LinkItem | null>(null);
	const [deleteLoading, setDeleteLoading] = useState(false);

	// Debounce search input
	useEffect(() => {
		const timer = setTimeout(() => setDebouncedSearch(search), 250);
		return () => clearTimeout(timer);
	}, [search]);

	const fetchLinks = async () => {
		setLoading(true);
		try {
			const res = await fetch(`/api/links${debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : ""}`);
			if (res.ok) {
				const json = await res.json();
				setLinks(json.data || []);
				setTotalLinks(json.meta?.total || (json.data || []).length);
				setNextCursor(json.meta?.nextCursor || null);
				setHasMore(json.meta?.hasMore || false);
				setSessionExpired(false);
			} else if (res.status === 401) {
				setSessionExpired(true);
			}
		} catch (err) {
			console.error("Failed to fetch links:", err);
		} finally {
			setLoading(false);
		}
	};

	const handleLoadMore = async () => {
		if (!nextCursor || loadMoreLoading) return;
		setLoadMoreLoading(true);

		try {
			const query = `?cursor=${nextCursor}${debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : ""}`;
			const res = await fetch(`/api/links${query}`);
			if (res.ok) {
				const json = await res.json();
				setLinks((prev) => [...prev, ...(json.data || [])]);
				setNextCursor(json.meta?.nextCursor || null);
				setHasMore(json.meta?.hasMore || false);
			}
		} catch (err) {
			console.error("Failed to load more links:", err);
		} finally {
			setLoadMoreLoading(false);
		}
	};

	const fetchAnalyticsSummary = async () => {
		try {
			const res = await fetch("/api/analytics/overview");
			if (res.ok) {
				const json = await res.json();
				if (json.data?.summary) {
					setTotalClicks(json.data.summary.totalClicks || 0);
				}
			}
		} catch {}
	};

	useEffect(() => {
		fetchLinks();
		fetchAnalyticsSummary();
	}, [debouncedSearch]);

	const handleCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!newUrl) return;

		setCreateLoading(true);

		try {
			const res = await fetch("/api/links", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					originalUrl: newUrl.trim(),
					customAlias: newAlias.trim() || undefined,
				}),
			});

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error?.message || "Failed to create link");
			}

			setNewUrl("");
			setNewAlias("");
			setShowCreateModal(false);
			showToast("Short link created successfully!", "success");
			fetchLinks();
			fetchAnalyticsSummary();
		} catch (err: any) {
			showToast(err.message || "Failed to create link", "error");
		} finally {
			setCreateLoading(false);
		}
	};

	const handleEditSave = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!editTarget) return;

		setEditLoading(true);

		try {
			const res = await fetch(`/api/links/${editTarget.id}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					originalUrl: editUrl.trim(),
					isActive: editIsActive,
				}),
			});

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error?.message || "Failed to update link");
			}

			showToast("Link updated successfully!", "success");
			setEditTarget(null);
			fetchLinks();
		} catch (err: any) {
			showToast(err.message || "Failed to update link", "error");
		} finally {
			setEditLoading(false);
		}
	};

	const confirmDelete = async () => {
		if (!deleteTarget) return;

		setDeleteLoading(true);

		try {
			const res = await fetch(`/api/links/${deleteTarget.id}`, { method: "DELETE" });
			if (res.ok) {
				setLinks((prev) => prev.filter((item) => item.id !== deleteTarget.id));
				showToast(`Link /${deleteTarget.attributes.shortCode} deleted`, "info");
				setDeleteTarget(null);
				fetchLinks();
				fetchAnalyticsSummary();
			} else {
				throw new Error("Failed to delete link");
			}
		} catch (err) {
			showToast("Failed to delete link", "error");
		} finally {
			setDeleteLoading(false);
		}
	};

	const handleCopy = (shortCode: string) => {
		const origin = typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
		const fullUrl = `${origin}/${shortCode}`;

		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(fullUrl);
		} else {
			const textArea = document.createElement("textarea");
			textArea.value = fullUrl;
			document.body.appendChild(textArea);
			textArea.select();
			document.execCommand("copy");
			document.body.removeChild(textArea);
		}
		showToast(`Copied ${fullUrl} to clipboard!`, "success");
	};

	const avgClicks = totalLinks > 0 ? (totalClicks / totalLinks).toFixed(1) : "0.0";

	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
				{/* DASHBOARD HEADER */}
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222738] pb-5 mb-8">
					<div>
						<h1 className="font-['Newsreader'] text-3xl sm:text-4xl font-bold text-white tracking-tight">
							Link Directory
						</h1>
						<p className="font-['Space_Grotesk'] text-xs text-slate-400 mt-1">
							Manage active short URLs, search records, edit destinations, and track analytics.
						</p>
					</div>

					<button
						onClick={() => setShowCreateModal(true)}
						className="font-['Space_Grotesk'] text-xs font-semibold px-4 py-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded border border-[#6366f1] transition-all shadow-sm cursor-pointer hover:shadow-indigo-500/20 active:scale-95"
					>
						+ Create Short Link
					</button>
				</div>

				{sessionExpired && (
					<div className="mb-6 p-4 border border-amber-500/30 bg-amber-500/10 rounded flex items-center justify-between font-['Space_Grotesk'] text-xs">
						<span className="text-amber-300">Your session has expired. Please sign in again to view your links.</span>
						<a href="/login" className="px-3 py-1.5 bg-amber-500 text-slate-950 font-semibold rounded hover:bg-amber-400">
							Sign In Again →
						</a>
					</div>
				)}

				{/* 1PX GRID STATS WIDGETS */}
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
					<div className="border border-[#222738] bg-[#141724] p-5 rounded">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							TOTAL LINKS
						</span>
						<span className="font-['Space_Grotesk'] text-3xl font-bold text-white">
							{totalLinks}
						</span>
					</div>

					<div className="border border-[#222738] bg-[#141724] p-5 rounded">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							TOTAL CLICKS
						</span>
						<span className="font-['Space_Grotesk'] text-3xl font-bold text-[#818cf8]">
							{totalClicks}
						</span>
					</div>

					<div className="border border-[#222738] bg-[#141724] p-5 rounded">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							AVG CLICKS / LINK
						</span>
						<span className="font-['Space_Grotesk'] text-3xl font-bold text-[#06b6d4]">
							{avgClicks}
						</span>
					</div>
				</div>

				{/* SEARCH BAR */}
				<div className="mb-6">
					<input
						type="text"
						placeholder="Filter by shortcode or original URL..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						className="w-full font-['JetBrains_Mono'] text-xs px-4 py-2.5 bg-[#141724] border border-[#222738] rounded text-white placeholder-slate-500 focus:outline-none focus:border-[#6366f1]"
					/>
				</div>

				{/* LINKS TABLE */}
				<div className="border border-[#222738] bg-[#141724] rounded overflow-x-auto shadow-xl">
					<table className="w-full text-left font-['Space_Grotesk'] text-xs">
						<thead className="border-b border-[#222738] bg-[#0b0d17] font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider text-slate-400">
							<tr>
								<th className="py-3 px-4">Short Code</th>
								<th className="py-3 px-4">Original Destination</th>
								<th className="py-3 px-4 text-center">Clicks</th>
								<th className="py-3 px-4 text-center">Status</th>
								<th className="py-3 px-4 text-right">Actions</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-[#222738] font-['JetBrains_Mono']">
							{loading ? (
								<tr>
									<td colSpan={5} className="py-10 text-center text-slate-500">
										Loading links...
									</td>
								</tr>
							) : links.length === 0 ? (
								<tr>
									<td colSpan={5} className="py-10 text-center text-slate-500">
										No short links found. Create your first link above.
									</td>
								</tr>
							) : (
								links.map((link) => (
									<tr key={link.id} className="hover:bg-[#1a1e2e] transition-colors">
										<td className="py-3.5 px-4 font-bold text-[#818cf8]">
											/{link.attributes.shortCode}
										</td>
										<td className="py-3.5 px-4 max-w-xs truncate text-slate-300">
											<a href={link.attributes.originalUrl} target="_blank" rel="noreferrer" className="hover:underline">
												{link.attributes.originalUrl}
											</a>
										</td>
										<td className="py-3.5 px-4 text-center font-bold text-white">
											{link.attributes.clickCount}
										</td>
										<td className="py-3.5 px-4 text-center">
											<span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded border ${
												link.attributes.isActive
													? "border-[#06b6d4]/30 text-[#06b6d4] bg-[#06b6d4]/10"
													: "border-slate-500/30 text-slate-400 bg-slate-500/10"
											}`}>
												{link.attributes.isActive ? "Active" : "Inactive"}
											</span>
										</td>
										<td className="py-3.5 px-4 text-right">
											<div className="flex items-center justify-end gap-2">
												<button
													onClick={() => handleCopy(link.attributes.shortCode)}
													className="px-2.5 py-1 text-xs font-semibold border border-[#222738] bg-[#0b0d17] text-slate-300 hover:text-white hover:border-[#6366f1] hover:bg-[#6366f1]/10 transition-all cursor-pointer active:scale-95 rounded"
												>
													Copy
												</button>
												<button
													onClick={() => {
														setEditTarget(link);
														setEditUrl(link.attributes.originalUrl);
														setEditIsActive(link.attributes.isActive);
													}}
													className="px-2.5 py-1 text-xs font-semibold border border-[#222738] bg-[#0b0d17] text-slate-300 hover:text-white hover:border-[#06b6d4] hover:bg-[#06b6d4]/10 transition-all cursor-pointer active:scale-95 rounded"
												>
													Edit
												</button>
												<button
													onClick={() => setDeleteTarget(link)}
													className="px-2.5 py-1 text-xs font-semibold border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all cursor-pointer active:scale-95 rounded"
												>
													Delete
												</button>
											</div>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>

				{/* LOAD MORE PAGINATION BUTTON */}
				{hasMore && (
					<div className="mt-6 flex justify-center">
						<button
							onClick={handleLoadMore}
							disabled={loadMoreLoading}
							className="font-['Space_Grotesk'] text-xs font-semibold px-6 py-2.5 bg-[#141724] border border-[#222738] hover:border-[#6366f1] text-slate-300 hover:text-white rounded transition-all cursor-pointer active:scale-95 disabled:opacity-50"
						>
							{loadMoreLoading ? "Loading More Links..." : "Load More Links ↓"}
						</button>
					</div>
				)}
			</main>

			{/* CREATE LINK MODAL */}
			{showCreateModal && (
				<div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
					<div className="w-full max-w-md border border-[#222738] bg-[#141724] rounded p-6 shadow-2xl">
						<div className="flex items-center justify-between border-b border-[#222738] pb-3 mb-4">
							<h2 className="font-['Newsreader'] text-xl font-bold text-white">
								Create Short Link
							</h2>
							<button
								onClick={() => setShowCreateModal(false)}
								className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer"
							>
								✕
							</button>
						</div>

						<form onSubmit={handleCreate} className="flex flex-col gap-4 font-['Space_Grotesk']">
							<div className="flex flex-col gap-1">
								<label className="text-xs font-semibold text-slate-300 uppercase">
									Destination URL *
								</label>
								<input
									type="text"
									required
									placeholder="www.youtube.com or https://example.com"
									value={newUrl}
									onChange={(e) => setNewUrl(e.target.value)}
									className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
								/>
							</div>

							<div className="flex flex-col gap-1">
								<label className="text-xs font-semibold text-slate-300 uppercase">
									Custom Alias (Optional)
								</label>
								<input
									type="text"
									placeholder="my-alias"
									value={newAlias}
									onChange={(e) => setNewAlias(e.target.value)}
									className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
								/>
							</div>

							<button
								type="submit"
								disabled={createLoading}
								className="mt-2 font-['Space_Grotesk'] text-xs font-semibold px-5 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-all cursor-pointer active:scale-95 disabled:opacity-50"
							>
								{createLoading ? "Creating..." : "Generate Short Link →"}
							</button>
						</form>
					</div>
				</div>
			)}

			{/* EDIT LINK MODAL */}
			{editTarget && (
				<div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
					<div className="w-full max-w-md border border-[#222738] bg-[#141724] rounded p-6 shadow-2xl">
						<div className="flex items-center justify-between border-b border-[#222738] pb-3 mb-4">
							<div>
								<h2 className="font-['Newsreader'] text-xl font-bold text-white">
									Edit Short Link
								</h2>
								<span className="font-['JetBrains_Mono'] text-xs text-[#818cf8]">
									/{editTarget.attributes.shortCode}
								</span>
							</div>
							<button
								onClick={() => setEditTarget(null)}
								className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer"
							>
								✕
							</button>
						</div>

						<form onSubmit={handleEditSave} className="flex flex-col gap-4 font-['Space_Grotesk']">
							<div className="flex flex-col gap-1">
								<label className="text-xs font-semibold text-slate-300 uppercase">
									Destination URL *
								</label>
								<input
									type="text"
									required
									value={editUrl}
									onChange={(e) => setEditUrl(e.target.value)}
									className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
								/>
							</div>

							<div className="flex items-center justify-between border border-[#222738] bg-[#0b0d17] p-3 rounded">
								<span className="text-xs font-semibold text-slate-300">
									Link Active Status
								</span>
								<button
									type="button"
									onClick={() => setEditIsActive(!editIsActive)}
									className={`px-3 py-1 text-xs font-bold rounded transition-colors ${
										editIsActive
											? "bg-[#06b6d4]/20 text-[#06b6d4] border border-[#06b6d4]/40"
											: "bg-slate-700/30 text-slate-400 border border-slate-600/40"
									}`}
								>
									{editIsActive ? "ACTIVE" : "INACTIVE"}
								</button>
							</div>

							<div className="flex justify-end gap-3 mt-2">
								<button
									type="button"
									onClick={() => setEditTarget(null)}
									className="text-xs font-semibold px-4 py-2 bg-[#0b0d17] border border-[#222738] text-slate-300 hover:text-white rounded"
								>
									Cancel
								</button>
								<button
									type="submit"
									disabled={editLoading}
									className="text-xs font-semibold px-5 py-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-all cursor-pointer disabled:opacity-50"
								>
									{editLoading ? "Saving..." : "Save Changes"}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* CUSTOM DELETE CONFIRMATION MODAL */}
			{deleteTarget && (
				<div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
					<div className="w-full max-w-md border border-red-500/30 bg-[#141724] rounded-lg p-6 shadow-2xl font-['Space_Grotesk']">
						<div className="flex items-center gap-3 border-b border-[#222738] pb-3 mb-4">
							<span className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center font-bold text-sm">
								⚠️
							</span>
							<div>
								<h3 className="font-['Newsreader'] text-xl font-bold text-white">
									Delete Short Link
								</h3>
								<span className="font-['JetBrains_Mono'] text-xs text-red-400 font-semibold">
									/{deleteTarget.attributes.shortCode}
								</span>
							</div>
						</div>

						<p className="text-xs text-slate-300 leading-relaxed mb-6">
							Are you sure you want to delete this short link? Any traffic to <code className="text-[#818cf8]">/{deleteTarget.attributes.shortCode}</code> will show a 404 page. This action cannot be undone.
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
								onClick={confirmDelete}
								disabled={deleteLoading}
								className="text-xs font-semibold px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded transition-all cursor-pointer active:scale-95 shadow-sm disabled:opacity-50"
							>
								{deleteLoading ? "Deleting..." : "Confirm Delete"}
							</button>
						</div>
					</div>
				</div>
			)}

			<Footer />
		</div>
	);
}
