"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn, getSuitSymbol, formatChips } from "@/lib/utils";
import type { Card as CardType } from "@/stores/gameStore";

/* ═══════════════════════════════════════════════════════
   PLAYING CARD — Realistic casino card with 3D flip
   ═══════════════════════════════════════════════════════ */

interface PlayingCardProps {
  card: CardType;
  index?: number;
  faceDown?: boolean;
  size?: "sm" | "md" | "lg";
  highlight?: boolean;
}

export function PlayingCard({
  card,
  index = 0,
  faceDown = false,
  size = "md",
  highlight = false,
}: PlayingCardProps) {
  const sizeClasses = {
    sm: "w-14 h-20",
    md: "w-[4.5rem] h-[6.5rem]",
    lg: "w-24 h-36",
  };

  const isHidden = faceDown || card.rank === "?";

  if (isHidden) {
    return (
      <motion.div
        initial={{ y: -200, x: 80, rotateZ: -15, opacity: 0, scale: 0.3 }}
        animate={{ y: 0, x: 0, rotateZ: 0, opacity: 1, scale: 1 }}
        transition={{
          delay: index * 0.18,
          duration: 0.6,
          type: "spring",
          stiffness: 120,
          damping: 14,
        }}
        className={cn(
          sizeClasses[size],
          "rounded-xl relative overflow-hidden cursor-default select-none shadow-card"
        )}
      >
        {/* Card back — ornate pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1A365D] via-[#1E4D7B] to-[#0F2847] rounded-xl" />
        <div className="absolute inset-0 card-back-pattern rounded-xl opacity-60" />
        <div className="absolute inset-[3px] rounded-lg border border-brand-gold/20" />
        {/* Center diamond */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rotate-45 border-2 border-brand-gold/30 flex items-center justify-center">
            <div className="w-4 h-4 rotate-0 bg-brand-gold/15 rounded-sm" />
          </div>
        </div>
        {/* Corner accent */}
        <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-brand-gold/20" />
        <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-brand-gold/20" />
      </motion.div>
    );
  }

  const isRed = card.suit === "hearts" || card.suit === "diamonds";
  const suitSymbol = getSuitSymbol(card.suit);
  const textColor = isRed ? "text-red-600" : "text-gray-900";

  return (
    <motion.div
      initial={{ y: -200, x: 80, rotateZ: -15, opacity: 0, scale: 0.3 }}
      animate={{
        y: 0,
        x: 0,
        rotateZ: 0,
        opacity: 1,
        scale: 1,
      }}
      transition={{
        delay: index * 0.18,
        duration: 0.6,
        type: "spring",
        stiffness: 120,
        damping: 14,
      }}
      whileHover={{ y: -8, scale: 1.05, zIndex: 50 }}
      className={cn(
        sizeClasses[size],
        "rounded-xl card-face relative overflow-hidden cursor-default select-none",
        highlight ? "shadow-card-active ring-2 ring-brand-gold/50" : "shadow-card"
      )}
    >
      {/* Subtle texture overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-xl pointer-events-none" />

      {/* Top-left rank+suit */}
      <div className={cn("absolute top-1.5 left-2 leading-none", textColor)}>
        <div className="text-sm font-bold">{card.rank}</div>
        <div className="text-xs -mt-0.5">{suitSymbol}</div>
      </div>

      {/* Center suit — large */}
      <div className={cn("absolute inset-0 flex items-center justify-center", textColor)}>
        <span className="text-3xl drop-shadow-sm">{suitSymbol}</span>
      </div>

      {/* Bottom-right rank+suit (rotated) */}
      <div className={cn("absolute bottom-1.5 right-2 leading-none rotate-180", textColor)}>
        <div className="text-sm font-bold">{card.rank}</div>
        <div className="text-xs -mt-0.5">{suitSymbol}</div>
      </div>
    </motion.div>
  );
}


/* ═══════════════════════════════════════════════════════
   HAND DISPLAY — Cards fanned on table
   ═══════════════════════════════════════════════════════ */

interface HandDisplayProps {
  cards: CardType[];
  score: number | string;
  label?: string;
  isActive?: boolean;
  isBusted?: boolean;
  isBlackjack?: boolean;
}

export function HandDisplay({
  cards,
  score,
  label,
  isActive = false,
  isBusted = false,
  isBlackjack = false,
}: HandDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      {label && (
        <span className={cn(
          "text-xs font-display uppercase tracking-[0.2em]",
          isActive ? "text-brand-gold neon-text-gold" : "text-ui-muted"
        )}>
          {label}
        </span>
      )}

      {/* Cards fanned */}
      <div className="flex -space-x-5 relative">
        <AnimatePresence>
          {cards.map((card, i) => (
            <div key={`${card.rank}-${card.suit}-${i}`} className="relative" style={{ zIndex: i }}>
              <PlayingCard card={card} index={i} highlight={isActive} />
            </div>
          ))}
        </AnimatePresence>
      </div>

      {/* Score badge */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${score}-${isBusted}-${isBlackjack}`}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-bold backdrop-blur-sm border",
            isBusted && "bg-red-500/20 text-red-400 border-red-500/30 animate-bust-shake",
            isBlackjack && "bg-brand-gold/20 text-brand-gold border-brand-gold/40 neon-glow-gold animate-win-celebrate",
            isActive && !isBusted && !isBlackjack && "bg-brand-primary/20 text-brand-primary border-brand-primary/30 animate-pulse-glow",
            !isActive && !isBusted && !isBlackjack && "bg-casino-surface/60 text-ui-warm-white border-casino-border"
          )}
        >
          {isBusted ? "💥 BUST" : isBlackjack ? "🔥 BLACKJACK!" : score}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════
   AI DEALER AVATAR — Animated dealer presence
   ═══════════════════════════════════════════════════════ */

interface DealerAvatarProps {
  phase: string;
  isThinking?: boolean;
}

export function DealerAvatar({ phase, isThinking = false }: DealerAvatarProps) {
  const getMessage = () => {
    switch (phase) {
      case "waiting": return "Place your bets...";
      case "betting": return "All bets on the table!";
      case "dealing": return "Coming right up...";
      case "player_turn": return "Your move, player.";
      case "dealer_turn": return "My turn now...";
      case "round_end": return "Let's see who won!";
      default: return "Welcome to the table.";
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center gap-3"
      animate={isThinking ? { y: [0, -3, 0] } : {}}
      transition={{ duration: 1.5, repeat: isThinking ? Infinity : 0 }}
    >
      {/* Avatar ring */}
      <div className={cn(
        "relative",
        isThinking ? "avatar-ring-active" : "avatar-ring"
      )}>
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-casino-charcoal to-casino-dark flex items-center justify-center overflow-hidden border-2 border-casino-dark">
          {/* AI Dealer face */}
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Face base */}
            <div className="absolute inset-0 bg-gradient-to-b from-amber-100 to-amber-200 rounded-full" />
            {/* Eyes */}
            <div className="relative z-10 flex gap-3 -mt-1">
              <motion.div
                className="w-2 h-2 bg-gray-800 rounded-full"
                animate={isThinking ? { scaleY: [1, 0.2, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              />
              <motion.div
                className="w-2 h-2 bg-gray-800 rounded-full"
                animate={isThinking ? { scaleY: [1, 0.2, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity, delay: 0.7 }}
              />
            </div>
            {/* Mouth */}
            <div className="absolute bottom-3 w-4 h-1.5 bg-gray-700/60 rounded-full" />
            {/* Dealer hat brim */}
            <div className="absolute -top-1 w-14 h-4 bg-gray-900 rounded-t-lg" />
            <div className="absolute -top-4 w-10 h-5 bg-gray-900 rounded-t-lg border-t-2 border-brand-gold/50" />
          </div>
        </div>

        {/* AI badge */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-brand-gold to-amber-500 flex items-center justify-center shadow-gold">
          <span className="text-[8px] font-bold text-black">AI</span>
        </div>

        {/* Thinking indicator */}
        {isThinking && (
          <motion.div
            className="absolute -top-2 -right-2"
            animate={{ opacity: [0.5, 1, 0.5], scale: [0.8, 1.1, 0.8] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <div className="w-5 h-5 rounded-full bg-casino-neon/20 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-casino-neon animate-pulse" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Dealer name */}
      <div className="text-center">
        <p className="text-xs font-display text-brand-gold tracking-wider">DEALER</p>
      </div>

      {/* Speech bubble */}
      <motion.div
        key={phase}
        initial={{ opacity: 0, y: 10, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative bg-casino-surface/80 backdrop-blur-sm border border-casino-border-gold px-4 py-2 rounded-xl max-w-[200px]"
      >
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-casino-surface/80 border-l border-t border-casino-border-gold rotate-45" />
        <p className="text-xs text-ui-warm-white/80 italic text-center">&ldquo;{getMessage()}&rdquo;</p>
      </motion.div>
    </motion.div>
  );
}


/* ═══════════════════════════════════════════════════════
   PLAYER AVATAR — Seat position with avatar
   ═══════════════════════════════════════════════════════ */

const PLAYER_AVATARS = ["🎭", "🦊", "🐺", "🦅", "🐉", "🦁", "🐯"];
const AVATAR_COLORS = [
  "from-purple-500 to-indigo-600",
  "from-orange-500 to-red-600",
  "from-blue-500 to-cyan-600",
  "from-emerald-500 to-teal-600",
  "from-pink-500 to-rose-600",
  "from-amber-500 to-yellow-600",
  "from-violet-500 to-purple-600",
];

interface PlayerAvatarProps {
  username: string;
  seatIndex: number;
  chips: number;
  isActive: boolean;
  isConnected: boolean;
  isCurrentUser: boolean;
}

export function PlayerAvatar({
  username,
  seatIndex,
  chips,
  isActive,
  isConnected,
  isCurrentUser,
}: PlayerAvatarProps) {
  const avatar = PLAYER_AVATARS[seatIndex % PLAYER_AVATARS.length];
  const colorGradient = AVATAR_COLORS[seatIndex % AVATAR_COLORS.length];

  return (
    <motion.div
      className={cn(
        "flex flex-col items-center gap-1.5",
        !isConnected && "opacity-40"
      )}
      animate={isActive ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 1.5, repeat: isActive ? Infinity : 0 }}
    >
      {/* Avatar */}
      <div className={cn(
        "relative",
        isActive && "avatar-ring-active",
        !isActive && isCurrentUser && "avatar-ring"
      )}>
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center text-lg bg-gradient-to-br",
          colorGradient,
          isActive && "ring-2 ring-brand-gold/50"
        )}>
          {avatar}
        </div>
        {isCurrentUser && (
          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-emerald border-2 border-casino-dark flex items-center justify-center">
            <span className="text-[6px] text-white font-bold">YOU</span>
          </div>
        )}
      </div>

      {/* Name */}
      <p className={cn(
        "text-[10px] font-bold truncate max-w-[80px]",
        isCurrentUser ? "text-brand-gold" : "text-ui-warm-white/80"
      )}>
        {username}
      </p>

      {/* Chips */}
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-full bg-gradient-to-br from-brand-gold to-amber-600 shadow-sm" />
        <span className="text-[10px] font-mono text-brand-gold/80">{formatChips(chips)}</span>
      </div>
    </motion.div>
  );
}


/* ═══════════════════════════════════════════════════════
   CASINO CHIP — Realistic betting chip
   ═══════════════════════════════════════════════════════ */

interface CasinoChipProps {
  value: number;
  onClick?: () => void;
  selected?: boolean;
  size?: "sm" | "md" | "lg";
}

const CHIP_COLORS: Record<number, { bg: string; border: string; text: string }> = {
  25: { bg: "from-green-500 to-green-700", border: "border-green-300", text: "text-white" },
  50: { bg: "from-blue-500 to-blue-700", border: "border-blue-300", text: "text-white" },
  100: { bg: "from-red-500 to-red-700", border: "border-red-300", text: "text-white" },
  250: { bg: "from-purple-500 to-purple-700", border: "border-purple-300", text: "text-white" },
  500: { bg: "from-amber-400 to-amber-600", border: "border-amber-200", text: "text-black" },
  1000: { bg: "from-gray-800 to-gray-950", border: "border-gray-400", text: "text-brand-gold" },
};

export function CasinoChip({ value, onClick, selected = false, size = "md" }: CasinoChipProps) {
  const colors = CHIP_COLORS[value] ?? CHIP_COLORS[100]!;
  const sizeClasses = { sm: "w-10 h-10 text-xs", md: "w-14 h-14 text-sm", lg: "w-18 h-18 text-base" };

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.15, y: -5 }}
      whileTap={{ scale: 0.95 }}
      animate={selected ? { y: -8, scale: 1.1 } : { y: 0, scale: 1 }}
      className={cn(
        "chip bg-gradient-to-br flex items-center justify-center font-bold transition-all",
        sizeClasses[size],
        colors.bg,
        colors.text,
        selected && "ring-2 ring-brand-gold ring-offset-2 ring-offset-casino-dark shadow-gold-intense",
      )}
    >
      <span className="relative z-10 drop-shadow-md">{formatChips(value)}</span>
    </motion.button>
  );
}


/* ═══════════════════════════════════════════════════════
   GAME CONTROLS — Premium action buttons
   ═══════════════════════════════════════════════════════ */

interface GameControlsProps {
  isMyTurn: boolean;
  canHit: boolean;
  canStand: boolean;
  canDouble: boolean;
  canSplit: boolean;
  canSurrender: boolean;
  onAction: (action: string) => void;
}

export function GameControls({
  isMyTurn,
  canHit,
  canStand,
  canDouble,
  canSplit,
  canSurrender,
  onAction,
}: GameControlsProps) {
  if (!isMyTurn) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-6"
      >
        <div className="flex items-center justify-center gap-2">
          <motion.div
            className="w-2 h-2 rounded-full bg-brand-gold"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.div
            className="w-2 h-2 rounded-full bg-brand-gold"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          />
          <motion.div
            className="w-2 h-2 rounded-full bg-brand-gold"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
          />
        </div>
        <p className="text-ui-muted text-xs mt-2 font-display tracking-wider">WAITING FOR OTHER PLAYERS</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap justify-center gap-3 py-4"
    >
      <ActionButton
        label="⬆ HIT"
        onClick={() => onAction("hit")}
        disabled={!canHit}
        className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]"
      />
      <ActionButton
        label="✋ STAND"
        onClick={() => onAction("stand")}
        disabled={!canStand}
        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black shadow-[0_0_20px_rgba(245,158,11,0.3)]"
      />
      <ActionButton
        label="⚡ DOUBLE"
        onClick={() => onAction("double")}
        disabled={!canDouble}
        className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]"
      />
      {canSplit && (
        <ActionButton
          label="✂️ SPLIT"
          onClick={() => onAction("split")}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]"
        />
      )}
      {canSurrender && (
        <ActionButton
          label="🏳️ SURRENDER"
          onClick={() => onAction("surrender")}
          className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-gray-200 shadow-[0_0_15px_rgba(100,100,100,0.2)]"
        />
      )}
    </motion.div>
  );
}

function ActionButton({
  label,
  onClick,
  disabled = false,
  className = "",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.08, y: -3 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      className={cn(
        "btn-action",
        className,
        "disabled:opacity-25 disabled:cursor-not-allowed disabled:transform-none"
      )}
    >
      {label}
    </motion.button>
  );
}


/* ═══════════════════════════════════════════════════════
   CHIP DISPLAY — Balance with animated chip icon
   ═══════════════════════════════════════════════════════ */

interface ChipDisplayProps {
  amount: number;
}

export function ChipDisplay({ amount }: ChipDisplayProps) {
  return (
    <motion.div
      className="flex items-center gap-2 glass-panel-gold px-4 py-2"
      whileHover={{ scale: 1.05 }}
    >
      {/* Stacked chips icon */}
      <div className="relative w-6 h-7">
        <div className="absolute bottom-0 w-6 h-2 rounded-full bg-gradient-to-r from-brand-gold to-amber-600 shadow-chip" />
        <div className="absolute bottom-1.5 w-6 h-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-700 shadow-chip" />
        <div className="absolute bottom-3 w-6 h-2 rounded-full bg-gradient-to-r from-brand-gold to-amber-500 shadow-chip" />
      </div>
      <span className="text-sm font-bold text-gradient-gold font-display tracking-wider">
        {formatChips(amount)}
      </span>
    </motion.div>
  );
}


/* ═══════════════════════════════════════════════════════
   BET AREA — Animated betting zone
   ═══════════════════════════════════════════════════════ */

interface BetAreaProps {
  currentBet: number;
}

export function BetArea({ currentBet }: BetAreaProps) {
  if (currentBet <= 0) return null;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center gap-2"
    >
      <div className="relative">
        {/* Chip stack visual */}
        {Array.from({ length: Math.min(Math.ceil(currentBet / 100), 5) }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
            className="w-10 h-3 rounded-full bg-gradient-to-r from-red-500 to-red-700 shadow-chip mx-auto"
            style={{ marginTop: i === 0 ? 0 : -6 }}
          />
        ))}
      </div>
      <motion.span
        className="text-xs font-display font-bold text-brand-gold"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 0.3 }}
      >
        BET: {formatChips(currentBet)}
      </motion.span>
    </motion.div>
  );
}


/* ═══════════════════════════════════════════════════════
   AMBIENT PARTICLES — Background atmosphere
   ═══════════════════════════════════════════════════════ */

export function AmbientParticles() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Floating gold particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-brand-gold/20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0, 0.6, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Ambient glow spots */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-brand-gold/3 blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-brand-primary/5 blur-3xl animate-float" style={{ animationDelay: "3s" }} />
    </div>
  );
}
