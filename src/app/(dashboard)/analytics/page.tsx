"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";

interface TimelineItem {
	date: string;
	clicks: number;
}

interface OverviewData {
	summary: {
		totalLinks: number;
		activeLinks: number;
		totalClicks: number;
		avgClicksPerLink: string;
	};
	timeline: TimelineItem[];
	topLinks: {
		shortCode: string;
		originalUrl: string;
		clickCount: number;
	}[];
}

export default function AnalyticsPage() {
	const [data, setData] = useState<OverviewData | null>(null);
	const [loading, setLoading] = useState(true);
	const [hoveredDay, setHoveredDay] = useState<TimelineItem | null>(null);
	const [sessionExpired, setSessionExpired] = useState(false);

	useEffect(() => {
		fetch("/api/analytics/overview")
			.then((res) => {
				if (res.status === 401) {
					setSessionExpired(true);
					return null;
				}
				return res.json();
			})
			.then((resData) => {
				if (resData) {
					setData(resData.data || null);
					setSessionExpired(false);
				}
			})
			.catch((err) => console.error(err))
			.finally(() => setLoading(false));
	}, []);

	const timeline = data?.timeline || [];
	const summary = data?.summary || { totalLinks: 0, activeLinks: 0, totalClicks: 0, avgClicksPerLink: "0.0" };
	const maxClicks = Math.max(...timeline.map((t) => t.clicks), 1);

	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
				{/* PAGE HEADER */}
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#222738] pb-5 mb-8">
					<div>
						<h1 className="font-['Newsreader'] text-3xl sm:text-4xl font-bold text-white tracking-tight">
							Traffic Analytics
						</h1>
						<p className="font-['Space_Grotesk'] text-xs text-slate-400 mt-1">
							30-day click performance telemetry and top performing link rankings.
						</p>
					</div>
				</div>

				{sessionExpired && (
					<div className="mb-6 p-4 border border-amber-500/30 bg-amber-500/10 rounded flex items-center justify-between font-['Space_Grotesk'] text-xs">
						<span className="text-amber-300">Your session has expired. Please sign in again to view traffic analytics.</span>
						<a href="/login" className="px-3 py-1.5 bg-amber-500 text-slate-950 font-semibold rounded hover:bg-amber-400">
							Sign In Again →
						</a>
					</div>
				)}

				{/* 4 KPI SUMMARY CARDS */}
				<div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 font-['Space_Grotesk']">
					<div className="border border-[#222738] bg-[#141724] p-5 rounded shadow-lg">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							Total Links
						</span>
						<span className="text-3xl font-bold text-white">
							{loading ? "..." : summary.totalLinks}
						</span>
					</div>

					<div className="border border-[#222738] bg-[#141724] p-5 rounded shadow-lg">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							Active Routers
						</span>
						<span className="text-3xl font-bold text-[#06b6d4]">
							{loading ? "..." : summary.activeLinks}
						</span>
					</div>

					<div className="border border-[#222738] bg-[#141724] p-5 rounded shadow-lg">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							Total Clicks
						</span>
						<span className="text-3xl font-bold text-[#818cf8]">
							{loading ? "..." : summary.totalClicks}
						</span>
					</div>

					<div className="border border-[#222738] bg-[#141724] p-5 rounded shadow-lg">
						<span className="font-['JetBrains_Mono'] text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
							Avg / Link
						</span>
						<span className="text-3xl font-bold text-white">
							{loading ? "..." : summary.avgClicksPerLink}
						</span>
					</div>
				</div>

				{/* 30-DAY CLICK TIME-SERIES BAR CHART */}
				<div className="border border-[#222738] bg-[#141724] p-6 rounded shadow-xl mb-8">
					<div className="flex items-center justify-between border-b border-[#222738] pb-4 mb-6 font-['Space_Grotesk']">
						<div>
							<h2 className="text-lg font-bold text-white">
								30-Day Click History
							</h2>
							<p className="text-xs text-slate-400">
								Daily click totals across all shortened URLs.
							</p>
						</div>

						{/* Hover Status Indicator */}
						{hoveredDay ? (
							<div className="px-3 py-1 bg-[#0b0d17] border border-[#06b6d4]/40 rounded font-['JetBrains_Mono'] text-xs">
								<span className="text-slate-400">{hoveredDay.date}: </span>
								<span className="font-bold text-[#06b6d4]">{hoveredDay.clicks} Clicks</span>
							</div>
						) : (
							<div className="px-3 py-1 bg-[#0b0d17] border border-[#222738] rounded font-['JetBrains_Mono'] text-xs text-slate-500">
								Hover over any bar for details
							</div>
						)}
					</div>

					{/* Time Series Bar Container */}
					{loading ? (
						<div className="h-48 flex items-center justify-center font-['JetBrains_Mono'] text-xs text-slate-500">
							Loading analytics telemetry...
						</div>
					) : (
						<div className="flex flex-col">
							<div className="h-44 flex items-end gap-1.5 pt-4 pb-2 border-b border-[#222738]">
								{timeline.map((item) => {
									const heightPercent = maxClicks > 0 ? (item.clicks / maxClicks) * 100 : 0;
									const isZero = item.clicks === 0;

									return (
										<div
											key={item.date}
											onMouseEnter={() => setHoveredDay(item)}
											onMouseLeave={() => setHoveredDay(null)}
											className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
										>
											<div
												style={{ height: isZero ? "2px" : `${Math.max(heightPercent, 4)}%` }}
												className={`w-full rounded-t transition-all duration-200 ${
													isZero
														? "bg-[#222738] group-hover:bg-slate-600"
														: "bg-gradient-to-t from-[#6366f1] to-[#06b6d4] group-hover:brightness-125 group-hover:shadow-[0_0_12px_rgba(6,182,212,0.6)]"
												}`}
											/>
										</div>
									);
								})}
							</div>

							{/* Timeline X-Axis Dates */}
							<div className="flex items-center justify-between mt-3 font-['JetBrains_Mono'] text-[10px] text-slate-500">
								<span>{timeline[0]?.date || "30 Days Ago"}</span>
								<span>{timeline[Math.floor(timeline.length / 2)]?.date || "15 Days Ago"}</span>
								<span>{timeline[timeline.length - 1]?.date || "Today"}</span>
							</div>
						</div>
					)}
				</div>

				{/* TOP PERFORMING LINKS TABLE */}
				<div className="border border-[#222738] bg-[#141724] p-6 rounded shadow-xl">
					<div className="border-b border-[#222738] pb-3 mb-4">
						<h3 className="font-['Space_Grotesk'] text-base font-bold text-white">
							Top Performing Links
						</h3>
					</div>

					{loading ? (
						<div className="py-6 text-center font-['JetBrains_Mono'] text-xs text-slate-500">
							Loading top links...
						</div>
					) : !data?.topLinks || data.topLinks.length === 0 ? (
						<div className="py-6 text-center font-['JetBrains_Mono'] text-xs text-slate-500">
							No click traffic recorded yet.
						</div>
					) : (
						<div className="flex flex-col gap-3 font-['JetBrains_Mono'] text-xs">
							{data.topLinks.map((link, idx) => (
								<div
									key={link.shortCode}
									className="border border-[#222738] p-3.5 bg-[#0b0d17] rounded flex items-center justify-between gap-4"
								>
									<div className="flex items-center gap-3 min-w-0">
										<span className="font-bold text-slate-500 w-4">
											0{idx + 1}
										</span>
										<div className="min-w-0">
											<span className="font-bold text-[#818cf8] block">
												/{link.shortCode}
											</span>
											<span className="text-slate-400 text-[11px] truncate block max-w-sm">
												{link.originalUrl}
											</span>
										</div>
									</div>

									<div className="flex items-center gap-3 shrink-0">
										<div className="w-24 bg-[#141724] h-2 rounded overflow-hidden hidden sm:block">
											<div
												className="bg-[#06b6d4] h-full"
												style={{
													width: `${Math.min(
														100,
														(link.clickCount / (summary.totalClicks || 1)) * 100
													)}%`,
												}}
											/>
										</div>
										<span className="font-bold text-white min-w-[50px] text-right">
											{link.clickCount} clicks
										</span>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</main>

			<Footer />
		</div>
	);
}
