"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useGameStore } from "@/stores/gameStore";
import {
  connectSocket,
  disconnectSocket,
  emitJoinTable,
  emitStartRound,
  emitPlaceBet,
  emitDealCards,
  emitGameAction,
} from "@/lib/socket";
import { gameApi } from "@/lib/api";
import {
  HandDisplay,
  GameControls,
  ChipDisplay,
  DealerAvatar,
  PlayerAvatar,
  CasinoChip,
  BetArea,
  AmbientParticles,
} from "@/components/game/Table";
import { formatChips } from "@/lib/utils";

export default function PlayPage() {
  const router = useRouter();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();
  const { currentTable, isInGame } = useGameStore();
  const [isCreating, setIsCreating] = useState(false);
  const [betInput, setBetInput] = useState(100);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    connectSocket();
    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, _hasHydrated, router]);

  const handleCreateTable = async () => {
    setIsCreating(true);
    try {
      const { data } = await gameApi.createTable({ match_type: "casual" });
      // Set game state directly from REST response (don't rely solely on WebSocket)
      useGameStore.getState().setTable(data);
      // Also join via WebSocket for realtime updates
      emitJoinTable(data.tableId);
    } catch (err) {
      console.error("Failed to create table:", err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleStartRound = () => {
    emitStartRound();
  };

  const handlePlaceBet = () => {
    emitPlaceBet(betInput);
    emitDealCards();
  };

  const handleAction = (action: string) => {
    emitGameAction(action);
  };

  if (!_hasHydrated || !user) return null;

  /* ═══════════════════════════════════════
     LOBBY — Before joining a table
     ═══════════════════════════════════════ */
  if (!isInGame || !currentTable) {
    return (
      <main className="min-h-screen relative overflow-hidden">
        <AmbientParticles />

        {/* Background casino ambiance */}
        <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-casino-dark to-casino-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.03)_0%,transparent_70%)]" />

        <div className="relative z-10 min-h-screen flex flex-col">
          {/* Top bar */}
          <header className="flex items-center justify-between p-6">
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
            >
              <h1 className="text-xl font-display font-bold text-gradient-gold neon-text-gold">
                BLACKJACK.AI
              </h1>
              <p className="text-xs text-ui-muted font-display tracking-[0.2em] mt-0.5">QUICK PLAY</p>
            </motion.div>
            <div className="flex items-center gap-4">
              <ChipDisplay amount={user.chipsBalance} />
              <motion.button
                onClick={() => router.push("/dashboard")}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="text-ui-muted hover:text-brand-gold text-sm transition-colors font-display tracking-wider"
              >
                ← LOBBY
              </motion.button>
            </div>
          </header>

          {/* Center content */}
          <div className="flex-1 flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="max-w-lg w-full"
            >
              {/* Casino table preview */}
              <div className="glass-panel-gold p-10 text-center relative overflow-hidden">
                {/* Shimmer overlay */}
                <div className="absolute inset-0 shimmer-effect pointer-events-none" />

                {/* Dealer avatar */}
                <motion.div
                  className="mb-6"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-casino-charcoal to-casino-dark flex items-center justify-center border-2 border-brand-gold/30 shadow-gold">
                    <span className="text-3xl">🎰</span>
                  </div>
                </motion.div>

                <h2 className="text-2xl font-display font-bold text-gradient-gold mb-2">
                  TAKE A SEAT
                </h2>
                <p className="text-ui-muted text-sm mb-8 max-w-xs mx-auto">
                  Create a new table and challenge the AI dealer. Cards are waiting.
                </p>

                {/* Decorative chips */}
                <div className="flex justify-center gap-2 mb-8">
                  {[25, 50, 100, 250, 500].map((v, i) => (
                    <motion.div
                      key={v}
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                    >
                      <CasinoChip value={v} size="sm" />
                    </motion.div>
                  ))}
                </div>

                <motion.button
                  onClick={handleCreateTable}
                  disabled={isCreating}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-casino text-lg font-display tracking-wider w-full max-w-xs disabled:opacity-50"
                >
                  {isCreating ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        🃏
                      </motion.span>
                      DEALING...
                    </span>
                  ) : (
                    "🃏 CREATE TABLE"
                  )}
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    );
  }

  /* ═══════════════════════════════════════
     IN-GAME — Full casino table experience
     ═══════════════════════════════════════ */
  const myPlayer = currentTable.players[user.id];
  const isMyTurn = currentTable.activePlayerId === user.id;
  const myHand = myPlayer?.hands?.[0];
  const isDealerTurn = currentTable.phase === "dealer_turn";
  const isRoundEnd = currentTable.phase === "round_end";

  return (
    <main className="min-h-screen flex flex-col relative overflow-hidden">
      <AmbientParticles />

      {/* Casino background */}
      <div className="absolute inset-0 bg-gradient-to-b from-casino-black via-[#0A120A] to-casino-black" />

      {/* ═══════ TOP BAR ═══════ */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-20 flex items-center justify-between px-6 py-3 bg-casino-black/80 backdrop-blur-md border-b border-casino-border-gold"
      >
        <div className="flex items-center gap-4">
          <h1 className="text-sm font-display font-bold text-gradient-gold tracking-wider">
            BLACKJACK.AI
          </h1>
          <div className="h-4 w-px bg-casino-border" />
          <div className="flex items-center gap-2">
            <motion.div
              className="w-2 h-2 rounded-full"
              animate={{
                backgroundColor: currentTable.phase === "player_turn" ? "#00FF88" : "#FFD700",
                boxShadow: currentTable.phase === "player_turn"
                  ? "0 0 10px #00FF88"
                  : "0 0 10px #FFD700",
              }}
            />
            <span className="text-xs font-display text-ui-muted tracking-[0.15em]">
              ROUND {currentTable.roundNumber} • {currentTable.phase.replace("_", " ").toUpperCase()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs text-ui-muted font-mono">
            🂠 {currentTable.shoeRemaining} cards
          </div>
          {myPlayer && <ChipDisplay amount={myPlayer.chips} />}
        </div>
      </motion.header>

      {/* ═══════ GAME TABLE ═══════ */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center p-4">

        {/* Table felt surface */}
        <div className="relative w-full max-w-4xl mx-auto">
          {/* Casino table shape */}
          <div className="felt-surface table-shape py-12 px-8 md:px-16 min-h-[500px] flex flex-col items-center justify-between">

            {/* ─── DEALER ZONE ─── */}
            <div className="flex flex-col items-center gap-4 mb-4">
              <DealerAvatar
                phase={currentTable.phase}
                isThinking={isDealerTurn}
              />
              <HandDisplay
                cards={currentTable.dealerHand.cards || []}
                score={currentTable.dealerHand.score ?? 0}
                label=""
                isActive={isDealerTurn}
              />
            </div>

            {/* ─── CENTER TABLE INFO ─── */}
            <div className="my-4">
              {/* Betting circle indicator */}
              <motion.div
                className="w-24 h-24 rounded-full border-2 border-dashed border-brand-gold/20 flex items-center justify-center mx-auto"
                animate={{ borderColor: currentTable.phase === "betting" ? "rgba(255,215,0,0.5)" : "rgba(255,215,0,0.15)" }}
              >
                {myHand && <BetArea currentBet={myHand.bet} />}
                {!myHand && currentTable.phase === "waiting" && (
                  <span className="text-xs text-brand-gold/40 font-display">BET HERE</span>
                )}
              </motion.div>
            </div>

            {/* ─── PLAYER ZONE ─── */}
            <div className="flex flex-col items-center gap-4">
              {/* Player cards */}
              {myHand && (
                <HandDisplay
                  cards={myHand.cards || []}
                  score={myHand.score ?? 0}
                  label="YOUR HAND"
                  isActive={isMyTurn}
                  isBusted={myHand.isBusted}
                  isBlackjack={myHand.isBlackjack}
                />
              )}

              {/* Player avatar */}
              {myPlayer && (
                <PlayerAvatar
                  username={myPlayer.username}
                  seatIndex={myPlayer.seatIndex}
                  chips={myPlayer.chips}
                  isActive={isMyTurn}
                  isConnected={myPlayer.isConnected}
                  isCurrentUser={true}
                />
              )}
            </div>

            {/* ─── Other players on sides ─── */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-4">
              {Object.values(currentTable.players)
                .filter((p: any) => p.userId !== user.id)
                .slice(0, 3)
                .map((p: any, _i: number) => (
                  <PlayerAvatar
                    key={p.userId}
                    username={p.username}
                    seatIndex={p.seatIndex}
                    chips={p.chips}
                    isActive={currentTable.activePlayerId === p.userId}
                    isConnected={p.isConnected}
                    isCurrentUser={false}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════ BOTTOM CONTROLS ═══════ */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-20 bg-casino-black/90 backdrop-blur-md border-t border-casino-border-gold px-6 py-4"
      >
        {/* Waiting phase */}
        {currentTable.phase === "waiting" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <motion.button
              onClick={handleStartRound}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-casino text-lg font-display tracking-wider px-12"
            >
              ✨ START ROUND
            </motion.button>
          </motion.div>
        )}

        {/* Betting phase */}
        {currentTable.phase === "betting" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <p className="text-xs font-display text-brand-gold tracking-[0.3em]">PLACE YOUR BET</p>
            <div className="flex items-center gap-3">
              {[25, 50, 100, 250, 500, 1000].map((amount) => (
                <CasinoChip
                  key={amount}
                  value={amount}
                  selected={betInput === amount}
                  onClick={() => setBetInput(amount)}
                  size="md"
                />
              ))}
            </div>
            <motion.button
              onClick={handlePlaceBet}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-casino font-display tracking-wider px-10"
            >
              DEAL — {formatChips(betInput)}
            </motion.button>
          </motion.div>
        )}

        {/* Player turn */}
        {currentTable.phase === "player_turn" && myHand && (
          <GameControls
            isMyTurn={isMyTurn}
            canHit={!myHand.isStanding && !myHand.isBusted}
            canStand={!myHand.isStanding && !myHand.isBusted}
            canDouble={myHand.canDouble ?? false}
            canSplit={myHand.canSplit ?? false}
            canSurrender={myHand.cards?.length === 2}
            onAction={handleAction}
          />
        )}

        {/* Dealer turn */}
        {isDealerTurn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-4"
          >
            <div className="flex items-center justify-center gap-3">
              <motion.div
                className="w-2 h-2 rounded-full bg-brand-gold"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
              <span className="text-sm font-display text-brand-gold tracking-wider">DEALER IS PLAYING</span>
              <motion.div
                className="w-2 h-2 rounded-full bg-brand-gold"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
              />
            </div>
          </motion.div>
        )}

        {/* Round end */}
        {isRoundEnd && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="text-center space-y-4"
          >
            <motion.p
              className="text-xl font-display font-bold text-gradient-gold neon-text-gold"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ROUND COMPLETE
            </motion.p>
            <motion.button
              onClick={handleStartRound}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-casino font-display tracking-wider px-10"
            >
              🃏 NEXT ROUND
            </motion.button>
          </motion.div>
        )}
      </motion.div>
    </main>
  );
}
