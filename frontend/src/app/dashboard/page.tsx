"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { formatChips, formatWinRate } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, _hasHydrated, router]);

  if (!_hasHydrated || !user) return null;

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,215,0,0.04)_0%,transparent_50%)]" />

      {/* Floating gold particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-brand-gold/30"
            style={{ left: `${8 + i * 8}%`, top: `${20 + (i * 4.7) % 60}%` }}
            animate={{ y: [0, -20, 0], opacity: [0, 0.8, 0] }}
            transition={{ duration: 3 + (i * 0.4) % 3, repeat: Infinity, delay: (i * 0.3) % 3 }}
          />
        ))}
      </div>

      <div className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
        {/* ═══════ HEADER ═══════ */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gradient-gold neon-text-gold">
              BLACKJACK.AI
            </h1>
            <p className="text-sm text-ui-muted mt-1">
              Welcome back, <span className="text-brand-gold font-semibold">{user.displayName || user.username}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Chip balance — premium display */}
            <motion.div
              className="glass-panel-gold px-5 py-3 flex items-center gap-3"
              whileHover={{ scale: 1.03 }}
            >
              <div className="relative w-7 h-8">
                <div className="absolute bottom-0 w-7 h-2.5 rounded-full bg-gradient-to-r from-brand-gold to-amber-600 shadow-chip" />
                <div className="absolute bottom-2 w-7 h-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-700 shadow-chip" />
                <div className="absolute bottom-4 w-7 h-2.5 rounded-full bg-gradient-to-r from-brand-gold to-amber-500 shadow-chip" />
              </div>
              <div>
                <p className="text-xs text-ui-muted">Balance</p>
                <p className="text-lg font-display font-bold text-gradient-gold">{formatChips(user.chipsBalance)}</p>
              </div>
            </motion.div>

            <motion.button
              onClick={() => useAuthStore.getState().logout()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-ui-muted hover:text-brand-accent text-sm transition-colors px-4 py-2 rounded-lg border border-casino-border hover:border-brand-accent/30"
            >
              Sign Out
            </motion.button>
          </div>
        </motion.header>

        {/* ═══════ STATS GRID ═══════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
        >
          <StatCard
            label="Total Games"
            value={user.totalGames.toString()}
            icon="🎴"
            gradient="from-brand-primary/20 to-indigo-600/10"
          />
          <StatCard
            label="Victories"
            value={user.totalWins.toString()}
            icon="🏆"
            gradient="from-brand-emerald/20 to-teal-600/10"
            valueColor="text-brand-emerald"
          />
          <StatCard
            label="Losses"
            value={user.totalLosses.toString()}
            icon="💔"
            gradient="from-brand-accent/20 to-red-600/10"
            valueColor="text-brand-accent"
          />
          <StatCard
            label="Win Rate"
            value={formatWinRate(user.totalWins, user.totalGames)}
            icon="📈"
            gradient="from-brand-gold/20 to-amber-600/10"
            valueColor="text-brand-gold"
          />
        </motion.div>

        {/* ═══════ GAME MODES ═══════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-sm font-display text-brand-gold/60 tracking-[0.3em] mb-4">SELECT GAME MODE</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GameModeCard
              href="/play"
              title="QUICK PLAY"
              description="Join a casual table and start playing immediately against the AI dealer."
              icon="🃏"
              accent="from-brand-primary via-purple-600 to-indigo-600"
              glowColor="rgba(108, 99, 255, 0.3)"
              badge="POPULAR"
            />
            <GameModeCard
              href="/ranked"
              title="RANKED MATCH"
              description="Compete in ranked games. Win to climb the ELO leaderboard."
              icon="⚔️"
              accent="from-brand-secondary via-blue-500 to-cyan-600"
              glowColor="rgba(0, 217, 255, 0.3)"
              badge="COMPETITIVE"
            />
            <GameModeCard
              href="/tournaments"
              title="TOURNAMENTS"
              description="Enter scheduled tournaments with massive chip prize pools."
              icon="🏆"
              accent="from-brand-gold via-amber-500 to-orange-600"
              glowColor="rgba(255, 215, 0, 0.3)"
              badge="PREMIUM"
            />
          </div>
        </motion.div>

        {/* ═══════ SECONDARY ACTIONS ═══════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <Link href="/analytics">
            <motion.div
              className="glass-panel p-6 hover:border-brand-primary/40 transition-all duration-300 group cursor-pointer"
              whileHover={{ y: -3, scale: 1.01 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">🧠</span>
                <h3 className="text-lg font-display font-semibold text-ui-warm-white group-hover:text-brand-primary transition-colors tracking-wider">
                  AI COACHING
                </h3>
              </div>
              <p className="text-sm text-ui-muted">
                Get AI-powered strategy recommendations and review your play history.
              </p>
            </motion.div>
          </Link>
          <Link href="/leaderboard">
            <motion.div
              className="glass-panel p-6 hover:border-brand-gold/40 transition-all duration-300 group cursor-pointer"
              whileHover={{ y: -3, scale: 1.01 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">🏅</span>
                <h3 className="text-lg font-display font-semibold text-ui-warm-white group-hover:text-brand-gold transition-colors tracking-wider">
                  LEADERBOARD
                </h3>
              </div>
              <p className="text-sm text-ui-muted">
                See top players, seasonal rankings, and your position.
              </p>
            </motion.div>
          </Link>
        </motion.div>

        {/* ═══════ FOOTER ═══════ */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <div className="h-px bg-gradient-to-r from-transparent via-brand-gold/20 to-transparent mb-4" />
          <p className="text-xs text-ui-muted/40 font-display tracking-[0.2em]">
            © 2026 BLACKJACK.AI — PREMIUM AI GAMING PLATFORM
          </p>
        </motion.footer>
      </div>
    </main>
  );
}

/* ═══════ Stat Card ═══════ */
function StatCard({
  label,
  value,
  icon,
  gradient,
  valueColor = "text-ui-warm-white",
}: {
  label: string;
  value: string;
  icon: string;
  gradient: string;
  valueColor?: string;
}) {
  return (
    <motion.div
      className="glass-panel p-5 relative overflow-hidden"
      whileHover={{ scale: 1.03, y: -2 }}
    >
      {/* Gradient background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-50`} />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">{icon}</span>
          <p className="text-xs text-ui-muted uppercase tracking-wider font-display">{label}</p>
        </div>
        <p className={`text-3xl font-bold font-display ${valueColor}`}>{value}</p>
      </div>
    </motion.div>
  );
}

/* ═══════ Game Mode Card ═══════ */
function GameModeCard({
  href,
  title,
  description,
  icon,
  accent,
  glowColor,
  badge,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
  accent: string;
  glowColor: string;
  badge?: string;
}) {
  return (
    <Link href={href}>
      <motion.div
        className="glass-panel p-6 h-full cursor-pointer group relative overflow-hidden"
        whileHover={{ y: -5, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Glow on hover */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ boxShadow: `inset 0 0 40px ${glowColor}, 0 0 30px ${glowColor}` }}
        />

        {/* Badge */}
        {badge && (
          <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-brand-gold/10 border border-brand-gold/20">
            <span className="text-[9px] font-display font-bold text-brand-gold tracking-wider">{badge}</span>
          </div>
        )}

        <div className="relative z-10">
          {/* Icon with gradient background */}
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center text-2xl mb-4 shadow-lg`}>
            {icon}
          </div>

          <h3 className="text-lg font-display font-bold text-ui-warm-white group-hover:text-brand-gold transition-colors tracking-wider mb-2">
            {title}
          </h3>
          <p className="text-sm text-ui-muted">{description}</p>

          {/* Arrow indicator */}
          <motion.div
            className="mt-4 text-brand-gold/50 group-hover:text-brand-gold transition-colors"
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-sm font-display tracking-wider">PLAY →</span>
          </motion.div>
        </div>
      </motion.div>
    </Link>
  );
}
