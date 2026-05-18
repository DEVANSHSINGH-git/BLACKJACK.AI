"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

const MOCK_SESSION = {
  totalHands: 247,
  mistakes: 18,
  accuracy: 92.7,
  evLost: -3.42,
  skillRating: "Intermediate",
  handsByAction: { hit: 98, stand: 112, double: 24, split: 8, surrender: 5 },
  commonMistakes: [
    { pattern: "Standing on soft 17 vs dealer 7", count: 5, tip: "Always hit soft 17 — you can't bust and may improve." },
    { pattern: "Not doubling on 11 vs dealer 6", count: 4, tip: "Double down on 11 vs weak dealer cards for maximum EV." },
    { pattern: "Hitting hard 17+", count: 3, tip: "Never hit hard 17 or above — the bust risk is too high." },
    { pattern: "Not splitting 8s vs dealer 10", count: 3, tip: "Always split 8s — 16 is the worst hand in blackjack." },
    { pattern: "Taking insurance", count: 3, tip: "Insurance is a side bet with negative EV. Always decline." },
  ],
  streakData: [
    { label: "Best Win Streak", value: 7, icon: "🔥" },
    { label: "Current Streak", value: 2, icon: "⚡" },
    { label: "Biggest Win", value: "5,000", icon: "💰" },
    { label: "Sessions Played", value: 12, icon: "🎴" },
  ],
};

function getAccuracyColor(accuracy: number): string {
  if (accuracy >= 95) return "text-brand-emerald";
  if (accuracy >= 85) return "text-brand-gold";
  if (accuracy >= 70) return "text-orange-400";
  return "text-brand-accent";
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  if (!user) return null;

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(108,99,255,0.04)_0%,transparent_50%)]" />

      <div className="relative z-10 p-6 md:p-10 max-w-6xl mx-auto">
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/dashboard" className="text-ui-muted hover:text-brand-gold text-sm transition-colors mb-2 inline-block">&larr; Back to Dashboard</Link>
          <h1 className="text-3xl md:text-4xl font-display font-bold">
            <span className="text-gradient-gold">AI COACHING</span> <span className="text-brand-primary">&amp; ANALYTICS</span>
          </h1>
          <p className="text-sm text-ui-muted mt-1">AI-powered analysis of your gameplay patterns</p>
        </motion.header>

        {/* Top Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-panel p-5 text-center">
            <p className="text-xs text-ui-muted font-display tracking-wider mb-1">ACCURACY</p>
            <p className={`text-3xl font-display font-bold ${getAccuracyColor(MOCK_SESSION.accuracy)}`}>{MOCK_SESSION.accuracy}%</p>
          </div>
          <div className="glass-panel p-5 text-center">
            <p className="text-xs text-ui-muted font-display tracking-wider mb-1">HANDS ANALYZED</p>
            <p className="text-3xl font-display font-bold text-ui-warm-white">{MOCK_SESSION.totalHands}</p>
          </div>
          <div className="glass-panel p-5 text-center">
            <p className="text-xs text-ui-muted font-display tracking-wider mb-1">MISTAKES</p>
            <p className="text-3xl font-display font-bold text-brand-accent">{MOCK_SESSION.mistakes}</p>
          </div>
          <div className="glass-panel p-5 text-center">
            <p className="text-xs text-ui-muted font-display tracking-wider mb-1">SKILL LEVEL</p>
            <p className="text-xl font-display font-bold text-brand-primary">{MOCK_SESSION.skillRating}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Action Breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6">
            <h2 className="text-sm font-display text-brand-gold/60 tracking-[0.3em] mb-4">ACTION BREAKDOWN</h2>
            {Object.entries(MOCK_SESSION.handsByAction).map(([action, count]) => {
              const total = Object.values(MOCK_SESSION.handsByAction).reduce((a, b) => a + b, 0);
              const pct = (count / total) * 100;
              return (
                <div key={action} className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-ui-warm-white capitalize font-display">{action}</span>
                    <span className="text-ui-muted">{count} ({pct.toFixed(1)}%)</span>
                  </div>
                  <div className="h-2 bg-casino-black/50 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-brand-primary to-purple-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.4, duration: 0.8 }} />
                  </div>
                </div>
              );
            })}
          </motion.div>

          {/* Quick Stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-panel p-6">
            <h2 className="text-sm font-display text-brand-gold/60 tracking-[0.3em] mb-4">PERFORMANCE</h2>
            <div className="space-y-4">
              {MOCK_SESSION.streakData.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between p-3 bg-casino-black/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{stat.icon}</span>
                    <span className="text-sm text-ui-muted">{stat.label}</span>
                  </div>
                  <span className="text-lg font-display font-bold text-ui-warm-white">{stat.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* EV Analysis */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6">
            <h2 className="text-sm font-display text-brand-gold/60 tracking-[0.3em] mb-4">EV ANALYSIS</h2>
            <div className="text-center mb-4">
              <p className="text-xs text-ui-muted mb-1">Expected Value Lost</p>
              <p className="text-4xl font-display font-bold text-brand-accent">{MOCK_SESSION.evLost}</p>
              <p className="text-xs text-ui-muted mt-1">units from suboptimal play</p>
            </div>
            <div className="bg-casino-black/30 rounded-xl p-4">
              <p className="text-xs text-ui-muted mb-2">Accuracy Gauge</p>
              <div className="h-4 bg-casino-black/50 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-brand-accent via-brand-gold to-brand-emerald rounded-full" initial={{ width: 0 }} animate={{ width: `${MOCK_SESSION.accuracy}%` }} transition={{ delay: 0.5, duration: 1 }} />
              </div>
              <div className="flex justify-between text-[10px] text-ui-muted mt-1">
                <span>Beginner</span><span>Intermediate</span><span>Advanced</span><span>Expert</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Common Mistakes & Tips */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h2 className="text-sm font-display text-brand-gold/60 tracking-[0.3em] mb-4">🧠 AI COACHING TIPS</h2>
          <div className="space-y-3">
            {MOCK_SESSION.commonMistakes.map((mistake, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="glass-panel p-5 hover:border-brand-primary/30 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-brand-accent text-sm">⚠️</span>
                      <h3 className="font-display font-semibold text-ui-warm-white text-sm">{mistake.pattern}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-[10px] text-brand-accent font-display">{mistake.count}x</span>
                    </div>
                    <p className="text-sm text-brand-emerald/80 ml-6">💡 {mistake.tip}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
