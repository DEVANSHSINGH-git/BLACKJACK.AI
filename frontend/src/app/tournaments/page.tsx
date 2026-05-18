"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

interface Tournament {
  id: string;
  name: string;
  type: string;
  status: string;
  participants: number;
  maxParticipants: number;
  prizePool: number;
  startTime: string;
  buyIn: number;
}

const MOCK_TOURNAMENTS: Tournament[] = [
  { id: "t1", name: "Friday Night Showdown", type: "knockout", status: "registration", participants: 42, maxParticipants: 64, prizePool: 500000, startTime: "2026-05-18T20:00:00Z", buyIn: 5000 },
  { id: "t2", name: "High Roller Championship", type: "highest_chips", status: "registration", participants: 12, maxParticipants: 16, prizePool: 2000000, startTime: "2026-05-19T18:00:00Z", buyIn: 50000 },
  { id: "t3", name: "Beginner's Luck Cup", type: "timed_survival", status: "scheduled", participants: 0, maxParticipants: 128, prizePool: 100000, startTime: "2026-05-20T15:00:00Z", buyIn: 1000 },
  { id: "t4", name: "AI Challenge: Beat the Bot", type: "ai_challenge", status: "in_progress", participants: 31, maxParticipants: 32, prizePool: 750000, startTime: "2026-05-17T10:00:00Z", buyIn: 10000 },
  { id: "t5", name: "Weekend Warrior Series", type: "knockout", status: "scheduled", participants: 0, maxParticipants: 256, prizePool: 1000000, startTime: "2026-05-24T12:00:00Z", buyIn: 2500 },
];

function formatPrize(amount: number): string {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}K`;
  return amount.toLocaleString();
}

function getStatusBadge(status: string) {
  switch (status) {
    case "registration": return { label: "OPEN", color: "text-green-400 bg-green-500/10 border-green-500/30" };
    case "in_progress": return { label: "LIVE", color: "text-red-400 bg-red-500/10 border-red-500/30" };
    case "scheduled": return { label: "UPCOMING", color: "text-blue-400 bg-blue-500/10 border-blue-500/30" };
    default: return { label: status.toUpperCase(), color: "text-ui-muted bg-white/5 border-white/10" };
  }
}

function getTypeIcon(type: string) {
  switch (type) {
    case "knockout": return "⚔️";
    case "highest_chips": return "💰";
    case "timed_survival": return "⏱️";
    case "ai_challenge": return "🤖";
    default: return "🏆";
  }
}

export default function TournamentsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [selectedType, setSelectedType] = useState("all");

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  const filtered = selectedType === "all" ? MOCK_TOURNAMENTS : MOCK_TOURNAMENTS.filter(t => t.type === selectedType);

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,215,0,0.04)_0%,transparent_50%)]" />

      <div className="relative z-10 p-6 md:p-10 max-w-6xl mx-auto">
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <Link href="/dashboard" className="text-ui-muted hover:text-brand-gold text-sm transition-colors mb-2 inline-block">&larr; Back to Dashboard</Link>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gradient-gold neon-text-gold">TOURNAMENTS</h1>
            <p className="text-sm text-ui-muted mt-1">Compete for massive prize pools</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-ui-muted">Active Tournaments</p>
            <p className="text-2xl font-display font-bold text-brand-gold">{MOCK_TOURNAMENTS.filter(t => t.status !== "scheduled").length}</p>
          </div>
        </motion.header>

        {/* Filter Tabs */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="flex gap-2 mb-6 flex-wrap">
          {[{ value: "all", label: "All" }, { value: "knockout", label: "⚔️ Knockout" }, { value: "highest_chips", label: "💰 Highest Chips" }, { value: "timed_survival", label: "⏱️ Survival" }, { value: "ai_challenge", label: "🤖 AI Challenge" }].map(tab => (
            <button
              key={tab.value}
              onClick={() => setSelectedType(tab.value)}
              className={`px-4 py-2 rounded-xl text-sm font-display transition-all ${selectedType === tab.value ? "bg-brand-gold/20 text-brand-gold border border-brand-gold/30" : "bg-white/5 text-ui-muted border border-casino-border hover:border-brand-gold/20"}`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Tournament Cards */}
        <div className="space-y-4">
          {filtered.map((t, i) => {
            const badge = getStatusBadge(t.status);
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="glass-panel p-6 hover:border-brand-gold/30 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-gold/20 to-amber-600/10 flex items-center justify-center text-2xl">
                      {getTypeIcon(t.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-display font-bold text-ui-warm-white group-hover:text-brand-gold transition-colors">{t.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-display font-bold border ${badge.color}`}>{badge.label}</span>
                      </div>
                      <p className="text-xs text-ui-muted">
                        {t.participants}/{t.maxParticipants} players &middot; Buy-in: {formatPrize(t.buyIn)} chips &middot; {new Date(t.startTime).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-ui-muted">Prize Pool</p>
                      <p className="text-xl font-display font-bold text-brand-gold">{formatPrize(t.prizePool)}</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={t.status !== "registration"}
                      className="btn-casino px-6 py-3 text-sm font-display disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {t.status === "registration" ? "REGISTER" : t.status === "in_progress" ? "SPECTATE" : "NOTIFY ME"}
                    </motion.button>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="mt-4 h-1.5 bg-casino-black/50 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-brand-gold to-amber-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(t.participants / t.maxParticipants) * 100}%` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.8 }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
