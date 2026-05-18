"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { authApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { data } = await authApi.login({ email, password });

      // Get user profile
      useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
      const { data: profile } = await authApi.getProfile();

      setAuth(
        {
          id: profile.id,
          username: profile.username,
          email: profile.email,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
          role: profile.role,
          isActive: profile.isActive,
          isVerified: profile.isVerified,
          totalGames: profile.totalGames,
          totalWins: profile.totalWins,
          totalLosses: profile.totalLosses,
          chipsBalance: profile.chipsBalance,
        },
        data.accessToken,
        data.refreshToken
      );

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.detail || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex items-center justify-center min-h-screen p-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.04)_0%,transparent_50%)]" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="glass-panel-gold p-8 w-full max-w-md relative z-10"
      >
        {/* Shimmer */}
        <div className="absolute inset-0 shimmer-effect rounded-2xl pointer-events-none" />

        {/* Casino chip decorative */}
        <motion.div
          className="flex justify-center mb-6"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-gold to-amber-600 flex items-center justify-center shadow-gold border-4 border-brand-gold/30">
            <span className="text-2xl font-display font-black text-black">21</span>
          </div>
        </motion.div>

        <h1 className="text-3xl font-display font-bold text-gradient-gold text-center mb-2 neon-text-gold">
          SIGN IN
        </h1>
        <p className="text-ui-muted text-center mb-8 text-sm">
          Welcome back to <span className="text-brand-gold">BLACKJACK.AI</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}

          <div>
            <label className="block text-xs text-brand-gold/60 mb-2 font-display tracking-wider">EMAIL</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full px-4 py-3 bg-casino-black/50 border border-casino-border-gold rounded-xl text-ui-warm-white focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/50 transition-all placeholder:text-ui-muted/40"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs text-brand-gold/60 mb-2 font-display tracking-wider">PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full px-4 py-3 bg-casino-black/50 border border-casino-border-gold rounded-xl text-ui-warm-white focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/50 transition-all placeholder:text-ui-muted/40"
              placeholder="••••••••"
            />
          </div>

          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-casino w-full py-4 text-lg font-display tracking-wider disabled:opacity-50"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>🃏</motion.span>
                AUTHENTICATING...
              </span>
            ) : "ENTER CASINO"}
          </motion.button>
        </form>

        <p className="text-center text-ui-muted text-sm mt-6 relative z-10">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-brand-gold hover:text-brand-gold-light transition-colors font-semibold">
            Create one
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
