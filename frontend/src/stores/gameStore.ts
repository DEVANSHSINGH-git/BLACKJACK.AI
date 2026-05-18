/**
 * BLACKJACK.AI — Game Store
 * Realtime game state management with Zustand.
 */

import { create } from "zustand";

export interface Card {
  rank: string;
  suit: string;
}

export interface PlayerHand {
  cards: Card[];
  score: number;
  isSoft: boolean;
  isBusted: boolean;
  isBlackjack: boolean;
  isStanding: boolean;
  canSplit: boolean;
  canDouble: boolean;
  bet: number;
}

export interface PlayerState {
  userId: string;
  username: string;
  seatIndex: number;
  chips: number;
  hands: PlayerHand[];
  isActive: boolean;
  isConnected: boolean;
}

export interface TableState {
  tableId: string;
  phase: string;
  roundNumber: number;
  activePlayerId: string | null;
  dealerHand: {
    cards: Card[];
    score: number | string;
  };
  players: Record<string, PlayerState>;
  rules: {
    minBet: number;
    maxBet: number;
    maxPlayers: number;
    deckCount: number;
  };
  shoeRemaining: number;
}

export interface RoundResult {
  userId: string;
  username: string;
  results: Array<{
    handIndex: number;
    outcome: string;
    payout: number;
    score: number;
  }>;
  chipsAfter: number;
}

interface GameState {
  // Current table
  currentTable: TableState | null;
  isInGame: boolean;

  // Round results
  lastRoundResults: RoundResult[] | null;

  // UI State
  selectedBet: number;
  showProbabilities: boolean;

  // Actions
  setTable: (table: TableState) => void;
  updateTable: (updates: Partial<TableState>) => void;
  setRoundResults: (results: RoundResult[]) => void;
  leaveGame: () => void;
  setSelectedBet: (amount: number) => void;
  toggleProbabilities: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  currentTable: null,
  isInGame: false,
  lastRoundResults: null,
  selectedBet: 100,
  showProbabilities: false,

  setTable: (table) =>
    set({
      currentTable: table,
      isInGame: true,
    }),

  updateTable: (updates) =>
    set((state) => ({
      currentTable: state.currentTable
        ? { ...state.currentTable, ...updates }
        : null,
    })),

  setRoundResults: (results) => set({ lastRoundResults: results }),

  leaveGame: () =>
    set({
      currentTable: null,
      isInGame: false,
      lastRoundResults: null,
    }),

  setSelectedBet: (amount) => set({ selectedBet: amount }),

  toggleProbabilities: () =>
    set((state) => ({ showProbabilities: !state.showProbabilities })),
}));
