"""
BLACKJACK.AI — ELO/MMR Ranking System
Competitive rating calculation with rank tiers and seasons.
"""

from dataclasses import dataclass
from typing import Tuple

from app.models.ranking import RankTier


@dataclass
class EloResult:
    """Result of an ELO calculation."""
    new_rating: int
    rating_change: int
    new_tier: RankTier
    new_division: int


class EloSystem:
    """
    ELO-based ranking system with dynamic K-factor.
    Designed for 1v1 outcomes (player vs house/other players).
    """

    # Tier thresholds
    TIER_THRESHOLDS = {
        RankTier.BRONZE: (0, 1099),
        RankTier.SILVER: (1100, 1299),
        RankTier.GOLD: (1300, 1499),
        RankTier.PLATINUM: (1500, 1699),
        RankTier.DIAMOND: (1700, 1899),
        RankTier.ELITE: (1900, 2099),
        RankTier.GRANDMASTER: (2100, 9999),
    }

    # Division boundaries within each tier (4 divisions, 4->1)
    DIVISIONS_PER_TIER = 4

    def __init__(self, base_k: int = 32):
        self.base_k = base_k

    def calculate_new_rating(
        self,
        player_rating: int,
        opponent_rating: int,
        won: bool,
        games_played: int = 0,
    ) -> EloResult:
        """
        Calculate new ELO rating after a match.
        K-factor adjusts based on games played (higher for new players).
        """
        k_factor = self._dynamic_k_factor(player_rating, games_played)

        # Expected score
        expected = self._expected_score(player_rating, opponent_rating)

        # Actual score
        actual = 1.0 if won else 0.0

        # New rating
        change = round(k_factor * (actual - expected))
        new_rating = max(0, player_rating + change)

        # Determine tier and division
        tier = self._get_tier(new_rating)
        division = self._get_division(new_rating, tier)

        return EloResult(
            new_rating=new_rating,
            rating_change=change,
            new_tier=tier,
            new_division=division,
        )

    def calculate_table_ratings(
        self,
        player_rating: int,
        table_avg_rating: int,
        net_chips: int,
        rounds_played: int,
        games_played: int = 0,
    ) -> EloResult:
        """
        Calculate ELO change for a table session.
        Uses net chip performance relative to expected.
        """
        k_factor = self._dynamic_k_factor(player_rating, games_played)

        # Performance score (0.0 to 1.0) based on chip delta
        # Normalize: big win = 1.0, break even = 0.5, big loss = 0.0
        max_swing = rounds_played * 100  # Expected max chip swing
        if max_swing == 0:
            max_swing = 1
        performance = 0.5 + (net_chips / max_swing) * 0.5
        performance = max(0.0, min(1.0, performance))

        expected = self._expected_score(player_rating, table_avg_rating)
        change = round(k_factor * (performance - expected))
        new_rating = max(0, player_rating + change)

        tier = self._get_tier(new_rating)
        division = self._get_division(new_rating, tier)

        return EloResult(
            new_rating=new_rating,
            rating_change=change,
            new_tier=tier,
            new_division=division,
        )

    def _expected_score(self, player_rating: int, opponent_rating: int) -> float:
        """Calculate expected score using ELO formula."""
        exponent = (opponent_rating - player_rating) / 400.0
        return 1.0 / (1.0 + 10 ** exponent)

    def _dynamic_k_factor(self, rating: int, games_played: int) -> int:
        """
        Dynamic K-factor:
        - New players (< 30 games): K=40 (volatile)
        - Established players: K=32 (standard)
        - High rated (> 2000): K=24 (stable)
        """
        if games_played < 30:
            return 40
        if rating > 2000:
            return 24
        return self.base_k

    def _get_tier(self, rating: int) -> RankTier:
        """Determine rank tier from rating."""
        for tier, (min_r, max_r) in self.TIER_THRESHOLDS.items():
            if min_r <= rating <= max_r:
                return tier
        return RankTier.GRANDMASTER

    def _get_division(self, rating: int, tier: RankTier) -> int:
        """Determine division within tier (4=lowest, 1=highest)."""
        min_r, max_r = self.TIER_THRESHOLDS[tier]
        tier_range = max_r - min_r + 1
        division_size = tier_range / self.DIVISIONS_PER_TIER
        position = rating - min_r
        division = self.DIVISIONS_PER_TIER - int(position / division_size)
        return max(1, min(4, division))


# Singleton
elo_system = EloSystem()
