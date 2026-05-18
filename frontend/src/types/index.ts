/**
 * BLACKJACK.AI — TypeScript Type Definitions
 * Shared types for frontend.
 */

// ─── Auth Types ───

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  display_name?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  role: "player" | "moderator" | "admin";
  is_active: boolean;
  is_verified: boolean;
  total_games: number;
  total_wins: number;
  total_losses: number;
  chips_balance: number;
  created_at: string;
  last_login: string | null;
}

// ─── Game Types ───

export interface Card {
  rank: string;
  suit: "hearts" | "diamonds" | "clubs" | "spades";
}

export interface Hand {
  cards: Card[];
  score: number;
  is_soft: boolean;
  is_busted: boolean;
  is_blackjack: boolean;
  is_standing: boolean;
  can_split: boolean;
  can_double: boolean;
  bet: number;
}

export interface TablePlayer {
  user_id: string;
  username: string;
  seat_index: number;
  chips: number;
  hands: Hand[];
  current_hand_index: number;
  is_active: boolean;
  is_connected: boolean;
}

export interface TableState {
  table_id: string;
  phase: "waiting" | "betting" | "dealing" | "player_turn" | "dealer_turn" | "payout" | "round_end";
  round_number: number;
  active_player_id: string | null;
  dealer_hand: {
    cards: Card[];
    score: number | string;
  };
  players: Record<string, TablePlayer>;
  rules: {
    deck_count: number;
    min_bet: number;
    max_bet: number;
    max_players: number;
  };
  shoe_remaining: number;
}

// ─── Ranking Types ───

export interface RankInfo {
  tier: "bronze" | "silver" | "gold" | "platinum" | "diamond" | "elite" | "grandmaster";
  division: number;
  elo_rating: number;
  peak_elo: number;
  ranked_wins: number;
  ranked_losses: number;
  win_streak: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  elo_rating: number;
  tier: string;
  wins: number;
  losses: number;
}

// ─── AI Types ───

export interface ProbabilityAnalysis {
  bust_probability: number;
  win_probability: number;
  push_probability: number;
  loss_probability: number;
  expected_value_hit: number;
  expected_value_stand: number;
  expected_value_double: number;
  optimal_action: string;
  confidence: number;
}

export interface CoachingTip {
  action_taken: string;
  optimal_action: string;
  is_mistake: boolean;
  ev_loss: number;
  explanation: string;
}
