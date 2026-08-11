"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ErrorPage({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 flex items-center justify-center px-4 py-16">
				<div className="w-full max-w-md border border-red-500/30 bg-[#141724] p-8 rounded-lg shadow-2xl text-center">
					<span className="font-['JetBrains_Mono'] text-xs font-semibold text-red-400 bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded uppercase tracking-wider">
						[SYSTEM ERROR] Application Exception
					</span>
					<h1 className="font-['Newsreader'] text-3xl font-bold text-white mt-4 mb-2">
						Something Went Wrong
					</h1>
					<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed mb-6">
						{error?.message || "An unexpected system error occurred while processing your request."}
					</p>
					<button
						onClick={() => reset()}
						className="font-['Space_Grotesk'] text-xs font-semibold px-5 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-colors cursor-pointer"
					>
						Try Again ↻
					</button>
				</div>
			</main>

			<Footer />
		</div>
	);
}
