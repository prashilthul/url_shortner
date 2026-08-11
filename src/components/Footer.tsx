import Link from "next/link";

export default function Footer() {
	return (
		<footer className="w-full border-t border-[#222738] bg-[#0b0d17] mt-auto py-10 px-4 sm:px-6 lg:px-8">
			<div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
				{/* Col 1: Brand */}
				<div className="flex flex-col gap-2.5">
					<div className="flex items-center gap-2.5">
						<svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
							<rect x="0" y="0" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="4.2" y="0" width="3.2" height="3.2" rx="0.5" fill="#334155" />
							<rect x="8.4" y="0" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="12.6" y="0" width="3.2" height="3.2" rx="0.5" fill="#1e293b" />
							<rect x="0" y="4.2" width="3.2" height="3.2" rx="0.5" fill="#1e293b" />
							<rect x="4.2" y="4.2" width="3.2" height="3.2" rx="0.5" fill="#6366f1" />
							<rect x="8.4" y="4.2" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="12.6" y="4.2" width="3.2" height="3.2" rx="0.5" fill="#334155" />
							<rect x="0" y="8.4" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="4.2" y="8.4" width="3.2" height="3.2" rx="0.5" fill="#06b6d4" />
							<rect x="8.4" y="8.4" width="3.2" height="3.2" rx="0.5" fill="#334155" />
							<rect x="12.6" y="8.4" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="0" y="12.6" width="3.2" height="3.2" rx="0.5" fill="#334155" />
							<rect x="4.2" y="12.6" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="8.4" y="12.6" width="3.2" height="3.2" rx="0.5" fill="#3b82f6" />
							<rect x="12.6" y="12.6" width="3.2" height="3.2" rx="0.5" fill="#1e293b" />
						</svg>
						<span className="font-['Space_Grotesk'] text-lg font-bold tracking-tight text-white">
							TINYPATH
						</span>
					</div>
					<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed max-w-xs">
						High-speed open-source URL routing engine with real-time analytics telemetry.
					</p>
				</div>

				{/* Col 2: Navigation */}
				<div className="flex flex-col gap-2 font-['Space_Grotesk'] text-xs">
					<span className="font-semibold text-white uppercase tracking-wider mb-1">
						Index
					</span>
					<Link href="/" className="text-slate-400 hover:text-white transition-colors">
						Overview
					</Link>
					<Link href="/dashboard" className="text-slate-400 hover:text-white transition-colors">
						Dashboard
					</Link>
					<Link href="/analytics" className="text-slate-400 hover:text-white transition-colors">
						Analytics
					</Link>
					<Link href="/api-keys" className="text-slate-400 hover:text-white transition-colors">
						API Keys
					</Link>
				</div>

				{/* Col 3: API Specification */}
				<div className="flex flex-col gap-2 font-['Space_Grotesk'] text-xs">
					<span className="font-semibold text-white uppercase tracking-wider mb-1">
						Protocol
					</span>
					<span className="text-slate-400 font-['JetBrains_Mono']">
						Base: /api
					</span>
					<span className="text-slate-400 font-['JetBrains_Mono']">
						Header: Accept-Version: 1
					</span>
					<span className="text-slate-400 font-['JetBrains_Mono']">
						Auth: X-API-Key
					</span>
				</div>

				{/* Col 4: Stack */}
				<div className="flex flex-col gap-2 font-['Space_Grotesk'] text-xs">
					<span className="font-semibold text-white uppercase tracking-wider mb-1">
						Stack
					</span>
					<p className="text-slate-400 text-[11px] leading-relaxed">
						Next.js 16, Prisma 7, PostgreSQL & Tailwind v4.
					</p>
					<div className="mt-1 text-[10px] text-slate-500 font-['JetBrains_Mono']">
						© {new Date().getFullYear()} TINYPATH ENGINE
					</div>
				</div>
			</div>
		</footer>
	);
}
