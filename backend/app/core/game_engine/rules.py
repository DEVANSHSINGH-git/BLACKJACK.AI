"""
BLACKJACK.AI — Game Rules Engine
Configurable house rules with server-authoritative validation.
"""

from dataclasses import dataclass
from enum import Enum
from typing import List

from app.core.game_engine.hand import HandResult


class DealerStandRule(str, Enum):
    STAND_17 = "stand_17"       # Dealer stands on all 17s
    HIT_SOFT_17 = "hit_soft_17"  # Dealer hits soft 17


class SurrenderRule(str, Enum):
    NONE = "none"
    EARLY = "early"   # Before dealer checks for blackjack
    LATE = "late"     # After dealer checks for blackjack


@dataclass
class TableRules:
    """Configurable table rules. All validated server-side."""

    deck_count: int = 6
    dealer_stand_rule: DealerStandRule = DealerStandRule.STAND_17
    blackjack_payout: float = 1.5  # 3:2
    insurance_payout: float = 2.0  # 2:1
    surrender_rule: SurrenderRule = SurrenderRule.LATE
    allow_double_after_split: bool = True
    allow_resplit: bool = True
    max_splits: int = 3
    allow_hit_split_aces: bool = False
    min_bet: int = 10
    max_bet: int = 10000
    max_players: int = 7
    penetration: float = 0.75

    def validate_bet(self, bet: int, player_chips: int) -> bool:
        """Validate bet is within rules and player can afford it."""
        return self.min_bet <= bet <= self.max_bet and bet <= player_chips

    def can_surrender(self, hand: HandResult, dealer_upcard_is_ace: bool) -> bool:
        """Check if surrender is allowed given current state."""
        if self.surrender_rule == SurrenderRule.NONE:
            return False
        if len(hand.cards) != 2:
            return False
        if hand.is_split:
            return False
        return True

    def can_insurance(self, hand: HandResult, dealer_upcard_is_ace: bool) -> bool:
        """Insurance only offered when dealer shows ace, first action."""
        return dealer_upcard_is_ace and len(hand.cards) == 2

    def can_split(self, hand: HandResult, split_count: int) -> bool:
        """Validate split action."""
        if not hand.is_pair:
            return False
        if split_count >= self.max_splits:
            return False
        return True

    def can_double(self, hand: HandResult) -> bool:
        """Validate double down action."""
        if len(hand.cards) != 2:
            return False
        if hand.is_split and not self.allow_double_after_split:
            return False
        return True

    def should_dealer_hit(self, dealer_hand: HandResult) -> bool:
        """Determine if dealer must hit based on rules."""
        score = dealer_hand.score
        if score < 17:
            return True
        if score == 17 and dealer_hand.is_soft:
            return self.dealer_stand_rule == DealerStandRule.HIT_SOFT_17
        return False

    def to_dict(self) -> dict:
        return {
            "deck_count": self.deck_count,
            "dealer_stand_rule": self.dealer_stand_rule.value,
            "blackjack_payout": self.blackjack_payout,
            "surrender_rule": self.surrender_rule.value,
            "allow_double_after_split": self.allow_double_after_split,
            "allow_resplit": self.allow_resplit,
            "max_splits": self.max_splits,
            "min_bet": self.min_bet,
            "max_bet": self.max_bet,
            "max_players": self.max_players,
        }
