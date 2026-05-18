"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { authApi } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    try {
      const { data } = await authApi.register({
        username,
        email,
        password,
        display_name: username,
      });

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
      setError(err.detail || "Registration failed");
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

        {/* Welcome chips icon */}
        <motion.div
          className="flex justify-center mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        >
          <div className="flex -space-x-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-700 shadow-chip flex items-center justify-center border-2 border-red-300/30">
              <span className="text-xs font-bold text-white">10</span>
            </div>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-gold to-amber-600 shadow-gold flex items-center justify-center border-2 border-brand-gold/30 z-10">
              <span className="text-sm font-bold text-black">K</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 shadow-chip flex items-center justify-center border-2 border-blue-300/30">
              <span className="text-xs font-bold text-white">10</span>
            </div>
          </div>
        </motion.div>

        <h1 className="text-3xl font-display font-bold text-gradient-gold text-center mb-2 neon-text-gold">
          JOIN THE TABLE
        </h1>
        <p className="text-ui-muted text-center mb-6 text-sm">
          Start with <span className="text-brand-gold font-bold">10,000 chips</span> — on the house
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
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
            <label className="block text-xs text-brand-gold/60 mb-2 font-display tracking-wider">USERNAME</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={50}
              autoComplete="username"
              className="w-full px-4 py-3 bg-casino-black/50 border border-casino-border-gold rounded-xl text-ui-warm-white focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/50 transition-all placeholder:text-ui-muted/40"
              placeholder="YourUsername"
            />
          </div>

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
              minLength={8}
              autoComplete="new-password"
              className="w-full px-4 py-3 bg-casino-black/50 border border-casino-border-gold rounded-xl text-ui-warm-white focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/50 transition-all placeholder:text-ui-muted/40"
              placeholder="Min 8 chars, upper + lower + digit"
            />
          </div>

          <div>
            <label className="block text-xs text-brand-gold/60 mb-2 font-display tracking-wider">CONFIRM PASSWORD</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="w-full px-4 py-3 bg-casino-black/50 border border-casino-border-gold rounded-xl text-ui-warm-white focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/50 transition-all placeholder:text-ui-muted/40"
              placeholder="••••••••"
            />
          </div>

          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-casino w-full py-4 text-lg font-display tracking-wider disabled:opacity-50 mt-2"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>🎰</motion.span>
                CREATING ACCOUNT...
              </span>
            ) : "🎲 CLAIM YOUR SEAT"}
          </motion.button>
        </form>

        <p className="text-center text-ui-muted text-sm mt-6 relative z-10">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-gold hover:text-brand-gold-light transition-colors font-semibold">
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
