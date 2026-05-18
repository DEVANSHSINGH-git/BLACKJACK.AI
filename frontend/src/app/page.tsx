"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen relative overflow-hidden">
      {/* ═══════ Background Layers ═══════ */}
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-[#0D0D14] to-casino-black" />

      {/* Radial gold glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.06)_0%,transparent_50%)]" />

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${1 + (i % 3)}px`,
              height: `${1 + ((i * 7) % 3)}px`,
              left: `${(i * 3.3) % 100}%`,
              top: `${(i * 11.7) % 100}%`,
              background: i % 3 === 0 ? "#FFD700" : i % 3 === 1 ? "#6C63FF" : "#00D9FF",
              opacity: 0,
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0, 0.6, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 3 + (i % 5),
              repeat: Infinity,
              delay: (i * 0.7) % 5,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Ambient glow spots */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-brand-gold/[0.03] blur-[100px] animate-float" />
      <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[400px] rounded-full bg-brand-primary/[0.04] blur-[100px] animate-float" style={{ animationDelay: "3s" }} />

      {/* ═══════ HERO CONTENT ═══════ */}
      <div className="relative z-10 text-center max-w-5xl px-6">
        {/* Decorative top line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="w-24 h-px bg-gradient-to-r from-transparent via-brand-gold to-transparent mx-auto mb-8"
        />

        {/* Subtitle - above logo */}
        <motion.p
          className="text-xs font-display tracking-[0.5em] text-brand-gold/60 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          PREMIUM AI GAMING
        </motion.p>

        {/* Logo */}
        <motion.h1
          className="text-6xl md:text-8xl lg:text-9xl font-display font-black text-gradient-premium mb-6"
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
        >
          BLACKJACK
          <span className="text-gradient-gold">.AI</span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="text-xl md:text-2xl text-ui-warm-white/80 mb-3 font-light"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Where Artificial Intelligence Meets the Casino Floor
        </motion.p>

        <motion.p
          className="text-sm text-ui-muted/60 mb-12 font-display tracking-[0.2em]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          REALTIME MULTIPLAYER • AI PROBABILITY ENGINE • RANKED COMPETITION
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Link href="/login">
            <motion.div
              className="btn-casino text-lg font-display tracking-wider px-10 py-4"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ✨ ENTER CASINO
            </motion.div>
          </Link>
          <Link href="/register">
            <motion.div
              className="px-10 py-4 bg-transparent border-2 border-brand-gold/30 hover:border-brand-gold/60 text-brand-gold font-display font-semibold rounded-xl transition-all duration-300 tracking-wider text-lg hover:shadow-gold"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              CREATE ACCOUNT
            </motion.div>
          </Link>
        </motion.div>

        {/* Decorative cards fan */}
        <motion.div
          className="flex justify-center gap-[-10px] mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
        >
          {["♠", "♥", "♣", "♦", "♠"].map((suit, i) => (
            <motion.div
              key={i}
              className="w-12 h-18 rounded-lg bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center text-xl shadow-lg backdrop-blur-sm"
              style={{
                transform: `rotate(${(i - 2) * 10}deg)`,
                marginLeft: i > 0 ? "-8px" : "0",
                zIndex: i,
              }}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
            >
              <span className={suit === "♥" || suit === "♦" ? "text-red-500" : "text-white/70"}>
                {suit}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ═══════ FEATURE CARDS ═══════ */}
      <motion.div
        className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
      >
        <FeatureCard
          title="AI INTELLIGENCE"
          description="Real-time probability analysis, optimal play recommendations, and AI coaching powered by neural networks."
          icon="🧠"
          gradient="from-purple-500/20 to-indigo-600/10"
          accentColor="text-brand-primary"
        />
        <FeatureCard
          title="LIVE MULTIPLAYER"
          description="Real-time WebSocket tables, competitive ranked play, tournaments, and spectator mode."
          icon="⚡"
          gradient="from-cyan-500/20 to-blue-600/10"
          accentColor="text-brand-secondary"
        />
        <FeatureCard
          title="RANKED SYSTEM"
          description="ELO-based matchmaking, seasonal leagues, leaderboards, and championship tournaments."
          icon="🏆"
          gradient="from-amber-500/20 to-orange-600/10"
          accentColor="text-brand-gold"
        />
      </motion.div>

      {/* ═══════ FOOTER ═══════ */}
      <motion.footer
        className="relative z-10 mt-20 mb-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <div className="w-32 h-px bg-gradient-to-r from-transparent via-brand-gold/20 to-transparent mx-auto mb-4" />
        <p className="text-xs text-ui-muted/30 font-display tracking-[0.3em]">
          © 2026 BLACKJACK.AI
        </p>
      </motion.footer>
    </main>
  );
}

function FeatureCard({
  title,
  description,
  icon,
  gradient,
  accentColor,
}: {
  title: string;
  description: string;
  icon: string;
  gradient: string;
  accentColor: string;
}) {
  return (
    <motion.div
      className="glass-panel p-6 relative overflow-hidden group"
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

      <div className="relative z-10">
        <motion.div
          className="text-4xl mb-4"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          {icon}
        </motion.div>
        <h3 className={`text-sm font-display font-bold ${accentColor} tracking-wider mb-3`}>
          {title}
        </h3>
        <p className="text-sm text-ui-muted leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}
