"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

const LEADERBOARD = [
  { rank: 1, username: "AceKing_Pro", elo: 2340, tier: "GRANDMASTER", wins: 1847, winRate: 72.3, streak: 14, avatar: "👑" },
  { rank: 2, username: "CardShark99", elo: 2280, tier: "GRANDMASTER", wins: 1623, winRate: 70.1, streak: 8, avatar: "🦈" },
  { rank: 3, username: "BlackjackQueen", elo: 2195, tier: "GRANDMASTER", wins: 1502, winRate: 69.8, streak: 11, avatar: "👸" },
  { rank: 4, username: "HighRoller_X", elo: 2050, tier: "ELITE", wins: 1389, winRate: 67.5, streak: 5, avatar: "🎯" },
  { rank: 5, username: "ProbabilityKing", elo: 1980, tier: "ELITE", wins: 1245, winRate: 66.2, streak: 7, avatar: "🧠" },
  { rank: 6, username: "SplitAces21", elo: 1920, tier: "ELITE", wins: 1180, winRate: 64.8, streak: 3, avatar: "🃏" },
  { rank: 7, username: "DoubleDown_Dan", elo: 1850, tier: "DIAMOND", wins: 1090, winRate: 63.1, streak: 6, avatar: "💎" },
  { rank: 8, username: "CountingCards", elo: 1790, tier: "DIAMOND", wins: 987, winRate: 62.4, streak: 4, avatar: "🔢" },
  { rank: 9, username: "LuckyDraw777", elo: 1720, tier: "DIAMOND", wins: 876, winRate: 60.9, streak: 2, avatar: "🍀" },
  { rank: 10, username: "NeonDealer", elo: 1680, tier: "PLATINUM", wins: 745, winRate: 59.3, streak: 1, avatar: "💡" },
];

function getTierColor(tier: string): string {
  switch (tier) {
    case "GRANDMASTER": return "text-red-400";
    case "ELITE": return "text-purple-400";
    case "DIAMOND": return "text-cyan-400";
    case "PLATINUM": return "text-slate-300";
    case "GOLD": return "text-yellow-400";
    default: return "text-ui-muted";
  }
}

function getRankMedal(rank: number): string {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
}

export default function LeaderboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,215,0,0.04)_0%,transparent_50%)]" />

      <div className="relative z-10 p-6 md:p-10 max-w-5xl mx-auto">
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/dashboard" className="text-ui-muted hover:text-brand-gold text-sm transition-colors mb-2 inline-block">&larr; Back to Dashboard</Link>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-gradient-gold neon-text-gold">LEADERBOARD</h1>
          <p className="text-sm text-ui-muted mt-1">Season 1 — Top players by ELO rating</p>
        </motion.header>

        {/* Top 3 Podium */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-3 gap-4 mb-8">
          {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map((player, i) => {
            const podiumOrder = [2, 1, 3];
            const heights = ["h-28", "h-36", "h-24"];
            return (
              <motion.div key={player.rank} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }} className="flex flex-col items-center">
                <div className="text-4xl mb-2">{player.avatar}</div>
                <p className="font-display font-bold text-ui-warm-white text-sm">{player.username}</p>
                <p className={`text-xs ${getTierColor(player.tier)}`}>{player.tier}</p>
                <p className="text-lg font-display font-bold text-brand-gold">{player.elo}</p>
                <div className={`${heights[i]} w-full mt-2 rounded-t-xl bg-gradient-to-t ${i === 1 ? "from-brand-gold/20 to-brand-gold/5" : "from-white/5 to-transparent"} border-t ${i === 1 ? "border-brand-gold/30" : "border-white/10"} flex items-start justify-center pt-3`}>
                  <span className="text-2xl">{getRankMedal(podiumOrder[i])}</span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Full Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel overflow-hidden">
          <div className="grid grid-cols-[60px_1fr_100px_80px_80px_80px] gap-2 p-4 text-xs text-ui-muted font-display tracking-wider border-b border-casino-border">
            <span>RANK</span><span>PLAYER</span><span>TIER</span><span className="text-right">ELO</span><span className="text-right">WINS</span><span className="text-right">WIN %</span>
          </div>
          {LEADERBOARD.map((player, i) => (
            <motion.div
              key={player.rank}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.03 }}
              className="grid grid-cols-[60px_1fr_100px_80px_80px_80px] gap-2 p-4 items-center hover:bg-white/[0.02] transition-colors border-b border-casino-border/30"
            >
              <span className="text-lg text-center">{getRankMedal(player.rank)}</span>
              <div className="flex items-center gap-3">
                <span className="text-xl">{player.avatar}</span>
                <span className="font-display font-semibold text-ui-warm-white">{player.username}</span>
              </div>
              <span className={`text-xs font-display ${getTierColor(player.tier)}`}>{player.tier}</span>
              <span className="text-right font-display font-bold text-brand-gold">{player.elo}</span>
              <span className="text-right text-ui-muted">{player.wins}</span>
              <span className="text-right text-brand-emerald">{player.winRate}%</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
