"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function SignInPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await signIn("credentials", {
                email,
                password,
                callbackUrl: "/",
                redirect: false,
            });

            if (res?.error) {
                setError("Invalid credentials or access denied.");
            } else {
                window.location.href = "/";
            }
        } catch (err) {
            setError("Something went wrong");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decorative */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10" />

            <GlassCard className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold">Welcome Back</h1>
                    <p className="text-sm text-muted opacity-80">Sign in to your coach account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="p-3 bg-error/20 border border-error/50 rounded-lg text-sm text-error text-center">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 rounded-lg bg-white/50 border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="coach@example.com"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 rounded-lg bg-white/50 border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 bg-primary text-white rounded-lg font-semibold shadow-lg hover:opacity-90 transition-all active:scale-[0.98]"
                    >
                        Sign In
                    </button>
                </form>
            </GlassCard>
        </div>
    );
}
