"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

type ToastType = "success" | "error" | "info";

interface ToastMessage {
	id: string;
	message: string;
	type: ToastType;
}

interface ToastContextType {
	showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
	const [toasts, setToasts] = useState<ToastMessage[]>([]);

	const showToast = useCallback((message: string, type: ToastType = "info") => {
		const id = Math.random().toString(36).substring(2, 9);
		setToasts((prev) => [...prev, { id, message, type }]);

		setTimeout(() => {
			setToasts((prev) => prev.filter((t) => t.id !== id));
		}, 3500);
	}, []);

	const removeToast = (id: string) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	};

	return (
		<ToastContext.Provider value={{ showToast }}>
			{children}
			{/* Toast Container */}
			<div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
				{toasts.map((toast) => {
					const borderColor =
						toast.type === "error"
							? "border-red-500"
							: toast.type === "success"
							? "border-emerald-400"
							: "border-indigo-500";

					const accentBg =
						toast.type === "error"
							? "bg-red-500/10 text-red-400"
							: toast.type === "success"
							? "bg-emerald-500/10 text-emerald-400"
							: "bg-indigo-500/10 text-indigo-400";

					const icon =
						toast.type === "error" ? "✕" : toast.type === "success" ? "✓" : "ℹ";

					return (
						<div
							key={toast.id}
							className={`pointer-events-auto flex items-center justify-between gap-3 p-4 bg-[#161926] border-2 ${borderColor} shadow-[4px_4px_0px_0px_rgba(99,102,241,0.4)] animate-in fade-in slide-in-from-bottom-5 duration-200`}
						>
							<div className="flex items-center gap-3">
								<span
									className={`w-6 h-6 rounded-full border flex items-center justify-center font-['JetBrains_Mono'] text-xs font-bold ${accentBg} ${borderColor}`}
								>
									{icon}
								</span>
								<span className="font-['JetBrains_Mono'] text-xs font-medium text-slate-100">
									{toast.message}
								</span>
							</div>

							<button
								onClick={() => removeToast(toast.id)}
								className="font-['JetBrains_Mono'] text-xs text-slate-400 hover:text-white transition-colors"
							>
								✕
							</button>
						</div>
					);
				})}
			</div>
		</ToastContext.Provider>
	);
}

export function useToast() {
	const context = useContext(ToastContext);
	if (!context) {
		throw new Error("useToast must be used within a ToastProvider");
	}
	return context;
}
