"""
BLACKJACK.AI — Payout Calculator
Server-authoritative payout computation. Client NEVER calculates payouts.
"""

from typing import Tuple

from app.core.game_engine.hand import HandResult
from app.core.game_engine.rules import TableRules


class PayoutCalculator:
    """Determines payouts based on hand outcomes and table rules."""

    def __init__(self, rules: TableRules):
        self.rules = rules

    def calculate(
        self, player_hand: HandResult, dealer_hand: HandResult
    ) -> Tuple[int, str]:
        """
        Calculate payout for a player hand vs dealer hand.
        Returns (payout_amount, outcome_string).
        Payout is net gain/loss relative to bet.
        """
        bet = player_hand.bet

        # Surrendered
        if player_hand.is_surrendered:
            return -(bet // 2), "surrender"

        # Player busted
        if player_hand.is_busted:
            return -bet, "bust"

        # Player blackjack
        if player_hand.is_blackjack:
            if dealer_hand.is_blackjack:
                return 0, "push"  # Both blackjack = push
            payout = int(bet * self.rules.blackjack_payout)
            return payout, "blackjack"

        # Dealer blackjack (player doesn't have it)
        if dealer_hand.is_blackjack:
            return -bet, "loss"

        # Dealer busted
        if dealer_hand.is_busted:
            return bet, "win"

        # Compare scores
        player_score = player_hand.score
        dealer_score = dealer_hand.score

        if player_score > dealer_score:
            return bet, "win"
        elif player_score < dealer_score:
            return -bet, "loss"
        else:
            return 0, "push"

    def calculate_insurance(
        self, insurance_bet: int, dealer_has_blackjack: bool
    ) -> int:
        """Calculate insurance payout."""
        if dealer_has_blackjack:
            return int(insurance_bet * self.rules.insurance_payout)
        return -insurance_bet
