"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

const RANK_TIERS = [
  { tier: "GRANDMASTER", elo: "2100+", color: "from-red-500 to-rose-700", icon: "👑", border: "border-red-500/30", glow: "shadow-[0_0_20px_rgba(239,68,68,0.3)]" },
  { tier: "ELITE", elo: "1900-2099", color: "from-purple-500 to-violet-700", icon: "💎", border: "border-purple-500/30", glow: "" },
  { tier: "DIAMOND", elo: "1700-1899", color: "from-cyan-400 to-blue-600", icon: "💠", border: "border-cyan-500/30", glow: "" },
  { tier: "PLATINUM", elo: "1500-1699", color: "from-slate-300 to-slate-500", icon: "⚡", border: "border-slate-400/30", glow: "" },
  { tier: "GOLD", elo: "1300-1499", color: "from-yellow-400 to-amber-600", icon: "🏅", border: "border-yellow-500/30", glow: "" },
  { tier: "SILVER", elo: "1100-1299", color: "from-gray-300 to-gray-500", icon: "🥈", border: "border-gray-400/30", glow: "" },
  { tier: "BRONZE", elo: "0-1099", color: "from-orange-600 to-amber-800", icon: "🥉", border: "border-orange-600/30", glow: "" },
];

const MOCK_STATS = { currentElo: 1000, tier: "BRONZE", division: 1, rankedWins: 0, rankedLosses: 0, winStreak: 0, bestStreak: 0, peakElo: 1000 };

export default function RankedPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  if (!user) return null;

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,217,255,0.04)_0%,transparent_50%)]" />

      <div className="relative z-10 p-6 md:p-10 max-w-6xl mx-auto">
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/dashboard" className="text-ui-muted hover:text-brand-gold text-sm transition-colors mb-2 inline-block">&larr; Back to Dashboard</Link>
          <h1 className="text-3xl md:text-4xl font-display font-bold neon-text-gold">
            <span className="text-gradient-gold">RANKED</span> <span className="text-brand-secondary">MATCHES</span>
          </h1>
          <p className="text-sm text-ui-muted mt-1">Climb the ELO ladder and prove your skill</p>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Your Rank Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1">
            <div className="glass-panel-gold p-6 text-center relative overflow-hidden">
              <div className="absolute inset-0 shimmer-effect rounded-2xl pointer-events-none" />
              <div className="relative z-10">
                <p className="text-xs text-brand-gold/60 font-display tracking-[0.3em] mb-3">YOUR RANK</p>
                <div className="text-6xl mb-3">🥉</div>
                <h2 className="text-2xl font-display font-bold text-gradient-gold mb-1">{MOCK_STATS.tier}</h2>
                <p className="text-sm text-ui-muted mb-4">Division {MOCK_STATS.division}</p>

                <div className="bg-casino-black/40 rounded-xl p-4 mb-4">
                  <p className="text-xs text-ui-muted mb-1">ELO Rating</p>
                  <p className="text-3xl font-display font-bold text-brand-gold">{MOCK_STATS.currentElo}</p>
                  <p className="text-xs text-ui-muted mt-1">Peak: {MOCK_STATS.peakElo}</p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center mb-4">
                  <div><p className="text-lg font-bold text-brand-emerald">{MOCK_STATS.rankedWins}</p><p className="text-[10px] text-ui-muted">WINS</p></div>
                  <div><p className="text-lg font-bold text-brand-accent">{MOCK_STATS.rankedLosses}</p><p className="text-[10px] text-ui-muted">LOSSES</p></div>
                  <div><p className="text-lg font-bold text-brand-gold">{MOCK_STATS.winStreak}</p><p className="text-[10px] text-ui-muted">STREAK</p></div>
                </div>

                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-casino w-full py-4 text-lg font-display tracking-wider">
                  ⚔️ FIND MATCH
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Rank Tiers */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
            <h2 className="text-sm font-display text-brand-gold/60 tracking-[0.3em] mb-4">RANK TIERS</h2>
            <div className="space-y-3">
              {RANK_TIERS.map((rank, i) => (
                <motion.div
                  key={rank.tier}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  className={`glass-panel p-4 flex items-center justify-between ${rank.tier === MOCK_STATS.tier ? `${rank.border} border-2 ${rank.glow}` : ""}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${rank.color} flex items-center justify-center text-xl`}>
                      {rank.icon}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-ui-warm-white tracking-wider">{rank.tier}</h3>
                      <p className="text-xs text-ui-muted">ELO {rank.elo}</p>
                    </div>
                  </div>
                  {rank.tier === MOCK_STATS.tier && (
                    <span className="px-3 py-1 rounded-full bg-brand-gold/10 border border-brand-gold/20 text-xs font-display text-brand-gold">YOU ARE HERE</span>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
