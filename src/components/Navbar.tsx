"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/Toast";

interface UserProfile {
	id: string;
	email: string;
	name?: string;
}

export default function Navbar() {
	const pathname = usePathname();
	const router = useRouter();
	const { showToast } = useToast();
	const [user, setUser] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	const checkAuthStatus = useCallback(async () => {
		try {
			const res = await fetch("/api/auth/me");
			if (res.ok) {
				const data = await res.json();
				setUser(data.user || null);
			} else {
				setUser(null);
			}
		} catch {
			setUser(null);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		checkAuthStatus();
		setMobileMenuOpen(false);
	}, [pathname, checkAuthStatus]);

	const handleLogout = async () => {
		try {
			await fetch("/api/auth/logout", { method: "POST" });
			setUser(null);
			showToast("Logged out successfully", "info");
			router.push("/login");
			router.refresh();
		} catch {
			showToast("Failed to log out", "error");
		}
	};

	return (
		<header className="sticky top-0 z-40 w-full border-b border-[#222738] bg-[#0b0d17]/95 backdrop-blur-md">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
				{/* 4x4 Pixel Grid Logo & Clean Brand Name */}
				<Link href="/" className="flex items-center gap-3 group">
					<svg className="w-5 h-5 group-hover:scale-105 transition-transform" viewBox="0 0 16 16" fill="none">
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
				</Link>

				{/* Desktop Navigation Links */}
				<nav className="hidden md:flex items-center gap-6 font-['Space_Grotesk'] text-xs font-medium tracking-wide">
					<Link
						href="/"
						className={`transition-colors hover:text-white ${
							pathname === "/" ? "text-white font-semibold" : "text-slate-400"
						}`}
					>
						Overview
					</Link>
					<Link
						href="/dashboard"
						className={`transition-colors hover:text-white ${
							pathname === "/dashboard" ? "text-white font-semibold" : "text-slate-400"
						}`}
					>
						Dashboard
					</Link>
					<Link
						href="/analytics"
						className={`transition-colors hover:text-white ${
							pathname === "/analytics" ? "text-white font-semibold" : "text-slate-400"
						}`}
					>
						Analytics
					</Link>
					<Link
						href="/api-keys"
						className={`transition-colors hover:text-white ${
							pathname === "/api-keys" ? "text-white font-semibold" : "text-slate-400"
						}`}
					>
						API Docs
					</Link>
				</nav>

				{/* Desktop Auth Status & Actions */}
				<div className="hidden md:flex items-center gap-3">
					{loading ? (
						<div className="w-16 h-6 bg-[#141724] rounded animate-pulse" />
					) : user ? (
						<div className="flex items-center gap-3">
							<Link
								href="/dashboard"
								className="font-['Space_Grotesk'] text-xs font-semibold px-3.5 py-1.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded transition-colors shadow-sm cursor-pointer active:scale-95"
							>
								Dashboard →
							</Link>

							<button
								onClick={handleLogout}
								className="font-['Space_Grotesk'] text-xs font-medium px-3 py-1.5 border border-[#222738] bg-[#0b0d17] hover:bg-[#1a1e2e] text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
							>
								Log Out
							</button>
						</div>
					) : (
						<>
							<Link
								href="/login"
								className="font-['Space_Grotesk'] text-xs font-medium px-3 py-1.5 text-slate-300 hover:text-white transition-colors"
							>
								Sign In
							</Link>
							<Link
								href="/register"
								className="font-['Space_Grotesk'] text-xs font-semibold px-3.5 py-1.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded border border-[#6366f1] transition-all shadow-sm cursor-pointer"
							>
								Get Started
							</Link>
						</>
					)}
				</div>

				{/* Mobile Hamburger Menu Toggle Button */}
				<button
					onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
					className="md:hidden text-slate-300 hover:text-white p-1 focus:outline-none"
					aria-label="Toggle Navigation"
				>
					<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						{mobileMenuOpen ? (
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
						) : (
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
						)}
					</svg>
				</button>
			</div>

			{/* Mobile Expandable Navigation Drawer */}
			{mobileMenuOpen && (
				<div className="md:hidden border-t border-[#222738] bg-[#0b0d17] px-4 py-4 flex flex-col gap-3 font-['Space_Grotesk'] text-xs animate-in slide-in-from-top duration-200">
					<Link href="/" className="text-slate-300 hover:text-white py-1">
						Overview
					</Link>
					<Link href="/dashboard" className="text-slate-300 hover:text-white py-1">
						Dashboard
					</Link>
					<Link href="/analytics" className="text-slate-300 hover:text-white py-1">
						Analytics
					</Link>
					<Link href="/api-keys" className="text-slate-300 hover:text-white py-1">
						API Docs
					</Link>

					<div className="border-t border-[#222738] pt-3 flex flex-col gap-2">
						{user ? (
							<>
								<Link
									href="/dashboard"
									className="w-full text-center font-semibold py-2 bg-[#6366f1] text-white rounded"
								>
									Dashboard →
								</Link>
								<button
									onClick={handleLogout}
									className="w-full text-center py-2 border border-[#222738] text-slate-300 rounded"
								>
									Log Out
								</button>
							</>
						) : (
							<>
								<Link
									href="/login"
									className="w-full text-center py-2 border border-[#222738] text-slate-300 rounded"
								>
									Sign In
								</Link>
								<Link
									href="/register"
									className="w-full text-center font-semibold py-2 bg-[#6366f1] text-white rounded"
								>
									Get Started
								</Link>
							</>
						)}
					</div>
				</div>
			)}
		</header>
	);
}
