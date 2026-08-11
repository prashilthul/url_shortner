"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { useToast } from "@/components/Toast";

function LoginForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const redirectTarget = searchParams.get("redirect") || "/dashboard";
	const { showToast } = useToast();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		// Redirect if already logged in
		fetch("/api/auth/me")
			.then((res) => res.json())
			.then((data) => {
				if (data.user) {
					router.replace(redirectTarget);
				}
			})
			.catch(() => {});
	}, [router, redirectTarget]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email.trim())) {
			showToast("Please enter a valid email address (e.g. name@example.com)", "error");
			return;
		}

		setLoading(true);

		try {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email: email.trim(), password }),
			});

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error?.message || "Login failed");
			}

			showToast("Signed in successfully!", "success");
			router.push(redirectTarget);
		} catch (err: any) {
			showToast(err.message || "Invalid credentials", "error");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full max-w-sm border border-[#222738] bg-[#141724] p-6 sm:p-8 rounded-lg shadow-2xl">
			{/* Header */}
			<div className="border-b border-[#222738] pb-4 mb-6">
				<span className="font-['JetBrains_Mono'] text-xs font-semibold text-[#06b6d4] uppercase">
					Authentication
				</span>
				<h1 className="font-['Newsreader'] text-3xl font-bold text-white mt-1">
					Sign In to TINYPATH
				</h1>
			</div>

			<form onSubmit={handleSubmit} className="flex flex-col gap-4 font-['Space_Grotesk']">
				<div className="flex flex-col gap-1.5">
					<label className="text-xs font-semibold uppercase text-slate-300">
						Email Address *
					</label>
					<input
						type="email"
						required
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						placeholder="developer@example.com"
						className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2.5 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
					/>
				</div>

				<div className="flex flex-col gap-1.5">
					<label className="text-xs font-semibold uppercase text-slate-300">
						Password *
					</label>
					<input
						type="password"
						required
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						placeholder="••••••••"
						className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2.5 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
					/>
				</div>

				<button
					type="submit"
					disabled={loading}
					className="mt-2 font-['Space_Grotesk'] text-xs font-semibold px-5 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded border border-[#6366f1] transition-all shadow-sm disabled:opacity-50 cursor-pointer active:scale-95"
				>
					{loading ? "Authenticating..." : "Sign In →"}
				</button>
			</form>

			<div className="mt-6 border-t border-[#222738] pt-4 text-center font-['Space_Grotesk'] text-xs text-slate-400">
				Don't have an account?{" "}
				<Link href="/register" className="text-[#818cf8] font-semibold hover:underline">
					Register Now
				</Link>
			</div>
		</div>
	);
}

export default function LoginPage() {
	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 flex items-center justify-center px-4 py-16">
				<Suspense fallback={<div className="text-slate-500 text-xs font-mono">Loading form...</div>}>
					<LoginForm />
				</Suspense>
			</main>

			<Footer />
		</div>
	);
}
