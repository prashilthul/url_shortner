import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const spaceGrotesk = Space_Grotesk({
	subsets: ["latin"],
	variable: "--font-space-grotesk",
	display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-jetbrains-mono",
	display: "swap",
});

const newsreader = Newsreader({
	subsets: ["latin"],
	variable: "--font-newsreader",
	display: "swap",
	style: ["normal", "italic"],
});

export const metadata: Metadata = {
	title: "TINYPATH — Precision Link Engine",
	description: "Minimalist, high-performance URL shortener with real-time analytics, custom aliases, and enterprise API access.",
	metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
	openGraph: {
		title: "TINYPATH — Precision Link Engine",
		description: "Minimalist, high-performance URL shortener with real-time analytics, custom aliases, and enterprise API access.",
		url: "/",
		siteName: "TINYPATH",
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "TINYPATH — Precision Link Engine",
		description: "Minimalist, high-performance URL shortener with real-time analytics, custom aliases, and enterprise API access.",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="en"
			className={`h-full antialiased ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${newsreader.variable}`}
		>
			<body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] selection:bg-indigo-500 selection:text-white">
				<ToastProvider>{children}</ToastProvider>
			</body>
		</html>
	);
}
