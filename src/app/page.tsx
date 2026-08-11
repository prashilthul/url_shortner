import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuickShorten from "@/components/QuickShorten";

export default function Home() {
	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 flex flex-col items-center">
				{/* HERO SECTION */}
				<section className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 flex flex-col items-center text-center">
					{/* Editorial Newsreader Headline */}
					<h1 className="font-['Newsreader'] text-5xl sm:text-7xl font-bold tracking-tight text-white max-w-4xl leading-[1.08] mb-6">
						Short links with <span className="italic font-normal text-[#818cf8]">precision control.</span>
					</h1>

					{/* Lead Paragraph */}
					<p className="font-['Space_Grotesk'] text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed mb-10">
						Create branded short URLs, track daily click telemetry in real time, and route traffic with enterprise reliability using TINYPATH.
					</p>

					{/* Interactive Quick Shortener Widget */}
					<QuickShorten />
				</section>

				{/* 1PX GRID STATS TICKER */}
				<section className="w-full border-y border-[#222738] bg-[#141724]/30 py-8 px-4">
					<div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
						<div className="flex flex-col gap-1 border-r border-[#222738] last:border-0 pr-4">
							<span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-white tracking-tight">
								99.99%
							</span>
							<span className="font-['JetBrains_Mono'] text-[11px] text-slate-500 uppercase tracking-wider">
								Uptime SLA
							</span>
						</div>
						<div className="flex flex-col gap-1 border-r border-[#222738] last:border-0 pr-4">
							<span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-[#818cf8] tracking-tight">
								&lt; 15ms
							</span>
							<span className="font-['JetBrains_Mono'] text-[11px] text-slate-500 uppercase tracking-wider">
								Avg Latency
							</span>
						</div>
						<div className="flex flex-col gap-1 border-r border-[#222738] last:border-0 pr-4">
							<span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-[#06b6d4] tracking-tight">
								10/min
							</span>
							<span className="font-['JetBrains_Mono'] text-[11px] text-slate-500 uppercase tracking-wider">
								Creation Limit
							</span>
						</div>
						<div className="flex flex-col gap-1">
							<span className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-white tracking-tight">
								100%
							</span>
							<span className="font-['JetBrains_Mono'] text-[11px] text-slate-500 uppercase tracking-wider">
								Data Ownership
							</span>
						</div>
					</div>
				</section>

				{/* 1PX GRID FEATURE CARDS */}
				<section className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
					<div className="border-b border-[#222738] pb-6 mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
						<div>
							<h2 className="font-['Newsreader'] text-3xl sm:text-4xl font-bold text-white">
								Built for performance and telemetry.
							</h2>
							<p className="font-['Space_Grotesk'] text-sm text-slate-400 mt-1">
								Everything required to manage short links programmatically at scale.
							</p>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{/* Grid Card 1 */}
						<div className="border border-[#222738] bg-[#141724] p-6 rounded flex flex-col justify-between hover:border-[#6366f1]/50 transition-colors">
							<div>
								<span className="font-['JetBrains_Mono'] text-[10px] font-bold text-[#818cf8] uppercase tracking-wider block mb-3">
									01 / CUSTOM ALIASES
								</span>
								<h3 className="font-['Space_Grotesk'] text-lg font-bold text-white mb-2">
									Branded Link Slugs
								</h3>
								<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed">
									Replace random text with branded custom back-halves for higher click-through rates.
								</p>
							</div>
							<div className="mt-6 font-['JetBrains_Mono'] text-[11px] text-[#06b6d4] bg-[#0b0d17] p-2 border border-[#222738] rounded">
								tinypath.app/custom-slug
							</div>
						</div>

						{/* Grid Card 2 */}
						<div className="border border-[#222738] bg-[#141724] p-6 rounded flex flex-col justify-between hover:border-[#06b6d4]/50 transition-colors">
							<div>
								<span className="font-['JetBrains_Mono'] text-[10px] font-bold text-[#06b6d4] uppercase tracking-wider block mb-3">
									02 / TELEMETRY
								</span>
								<h3 className="font-['Space_Grotesk'] text-lg font-bold text-white mb-2">
									Real-Time Analytics
								</h3>
								<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed">
									Track daily click volumes, top performing links, and referrer streams over 30 days.
								</p>
							</div>
							<div className="mt-6 font-['JetBrains_Mono'] text-[11px] text-[#818cf8] bg-[#0b0d17] p-2 border border-[#222738] rounded">
								30-Day Time-Series History
							</div>
						</div>

						{/* Grid Card 3 */}
						<div className="border border-[#222738] bg-[#141724] p-6 rounded flex flex-col justify-between hover:border-[#6366f1]/50 transition-colors">
							<div>
								<span className="font-['JetBrains_Mono'] text-[10px] font-bold text-[#818cf8] uppercase tracking-wider block mb-3">
									03 / PROGRAMMATIC API
								</span>
								<h3 className="font-['Space_Grotesk'] text-lg font-bold text-white mb-2">
									REST API & Secret Keys
								</h3>
								<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed">
									Generate secret API keys and shorten single or batch URLs via HTTP endpoints.
								</p>
							</div>
							<div className="mt-6 font-['JetBrains_Mono'] text-[11px] text-slate-400 bg-[#0b0d17] p-2 border border-[#222738] rounded">
								POST /api/links/batch
							</div>
						</div>
					</div>
				</section>

				{/* CODE API QUICKSTART */}
				<section className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
					<div className="border border-[#222738] bg-[#141724] rounded p-6 shadow-xl">
						<div className="flex items-center justify-between border-b border-[#222738] pb-3 mb-4">
							<span className="font-['JetBrains_Mono'] text-xs font-bold text-[#06b6d4]">
								REST API QUICKSTART (cURL)
							</span>
							<span className="font-['JetBrains_Mono'] text-[10px] text-slate-500">
								POST /api/links
							</span>
						</div>

						<pre className="font-['JetBrains_Mono'] text-xs leading-relaxed text-slate-300 overflow-x-auto bg-[#0b0d17] p-4 border border-[#222738] rounded">
							<code>{`curl -X POST https://tinypath.app/api/links \\
  -H "X-API-Key: tp_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{"originalUrl": "https://example.com/long-page-url"}'`}</code>
						</pre>
					</div>
				</section>
			</main>

			<Footer />
		</div>
	);
}
