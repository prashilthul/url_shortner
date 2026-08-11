"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useToast } from "@/components/Toast";

export default function RegisterPage() {
	const router = useRouter();
	const { showToast } = useToast();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		// Redirect to dashboard if already logged in
		fetch("/api/auth/me")
			.then((res) => res.json())
			.then((data) => {
				if (data.user) {
					router.replace("/dashboard");
				}
			})
			.catch(() => {});
	}, [router]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email.trim())) {
			showToast("Please enter a valid email address (e.g. name@example.com)", "error");
			return;
		}

		if (password.length < 8) {
			showToast("Password must be at least 8 characters long", "error");
			return;
		}

		setLoading(true);

		try {
			const res = await fetch("/api/auth/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name, email: email.trim(), password }),
			});

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error?.message || "Registration failed");
			}

			showToast("Account created successfully!", "success");
			router.push("/dashboard");
			router.refresh();
		} catch (err: any) {
			showToast(err.message || "Could not register account", "error");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="flex flex-col min-h-screen bg-[#0b0d17] text-[#f1f5f9]">
			<Navbar />

			<main className="flex-1 flex items-center justify-center px-4 py-16">
				<div className="w-full max-w-sm border border-[#222738] bg-[#141724] p-6 sm:p-8 rounded-lg shadow-2xl">
					{/* Header */}
					<div className="border-b border-[#222738] pb-4 mb-6">
						<span className="font-['JetBrains_Mono'] text-xs font-semibold text-[#06b6d4] uppercase">
							Registration
						</span>
						<h1 className="font-['Newsreader'] text-3xl font-bold text-white mt-1">
							Create Account
						</h1>
					</div>

					<form onSubmit={handleSubmit} className="flex flex-col gap-4 font-['Space_Grotesk']">
						<div className="flex flex-col gap-1.5">
							<label className="text-xs font-semibold uppercase text-slate-300">
								Full Name
							</label>
							<input
								type="text"
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="Ada Lovelace"
								className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2.5 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
							/>
						</div>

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
								Password (min 8 chars) *
							</label>
							<input
								type="password"
								required
								minLength={8}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder="••••••••"
								className="w-full font-['JetBrains_Mono'] text-xs px-3.5 py-2.5 bg-[#0b0d17] border border-[#222738] rounded text-white focus:outline-none focus:border-[#6366f1]"
							/>
						</div>

						<button
							type="submit"
							disabled={loading}
							className="mt-2 font-['Space_Grotesk'] text-xs font-semibold px-5 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded border border-[#6366f1] transition-all shadow-sm disabled:opacity-50"
						>
							{loading ? "Creating Account..." : "Register Now →"}
						</button>
					</form>

					<div className="mt-6 border-t border-[#222738] pt-4 text-center font-['Space_Grotesk'] text-xs text-slate-400">
						Already registered?{" "}
						<Link href="/login" className="text-[#818cf8] font-semibold hover:underline">
							Sign In
						</Link>
					</div>
				</div>
			</main>

			<Footer />
		</div>
	);
}
