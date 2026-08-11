import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function NotFound() {
	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 flex items-center justify-center px-4 py-16">
				<div className="w-full max-w-md border border-[#222738] bg-[#141724] p-8 rounded-lg shadow-2xl text-center">
					<span className="font-['JetBrains_Mono'] text-xs font-semibold text-red-400 bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded uppercase tracking-wider">
						[HTTP 404] Page Not Found
					</span>
					<h1 className="font-['Newsreader'] text-4xl font-bold text-white mt-4 mb-2">
						Lost in the Grid
					</h1>
					<p className="font-['Space_Grotesk'] text-xs text-slate-400 leading-relaxed mb-6">
						The endpoint or resource you are trying to reach does not exist or has been moved.
					</p>
					<Link
						href="/"
						className="inline-block font-['Space_Grotesk'] text-xs font-semibold px-5 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-colors"
					>
						Return to Homepage →
					</Link>
				</div>
			</main>

			<Footer />
		</div>
	);
}
