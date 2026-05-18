"""
BLACKJACK.AI — Hand Evaluation
Server-authoritative hand scoring with soft/hard logic.
"""

from dataclasses import dataclass, field
from typing import List, Optional

from app.core.game_engine.deck import Card


@dataclass
class HandResult:
    """Evaluated hand state."""
    cards: List[Card] = field(default_factory=list)
    bet: int = 0
    is_split: bool = False
    is_doubled: bool = False
    is_surrendered: bool = False
    is_standing: bool = False
    is_insurance: bool = False

    @property
    def score(self) -> int:
        """Calculate best hand score (soft ace handling)."""
        total = sum(card.value for card in self.cards)
        aces = sum(1 for card in self.cards if card.is_ace)

        while total > 21 and aces > 0:
            total -= 10
            aces -= 1

        return total

    @property
    def is_soft(self) -> bool:
        """Hand contains ace counted as 11."""
        total = sum(card.value for card in self.cards)
        aces = sum(1 for card in self.cards if card.is_ace)

        reduced = 0
        while total > 21 and aces > reduced:
            total -= 10
            reduced += 1

        return aces > reduced and total <= 21

    @property
    def is_busted(self) -> bool:
        return self.score > 21

    @property
    def is_blackjack(self) -> bool:
        return len(self.cards) == 2 and self.score == 21 and not self.is_split

    @property
    def is_pair(self) -> bool:
        return len(self.cards) == 2 and self.cards[0].value == self.cards[1].value

    @property
    def can_split(self) -> bool:
        return self.is_pair and not self.is_split

    @property
    def can_double(self) -> bool:
        return len(self.cards) == 2 and not self.is_doubled

    @property
    def is_complete(self) -> bool:
        return (
            self.is_busted
            or self.is_standing
            or self.is_surrendered
            or self.is_blackjack
            or self.score == 21
        )

    def add_card(self, card: Card) -> None:
        """Add card to hand."""
        self.cards.append(card)

    def to_dict(self, hide_cards: bool = False) -> dict:
        """Serialize hand state. hide_cards=True for opponent view."""
        if hide_cards:
            return {
                "card_count": len(self.cards),
                "bet": self.bet,
                "is_standing": self.is_standing,
                "is_busted": self.is_busted,
            }
        return {
            "cards": [c.to_dict() for c in self.cards],
            "score": self.score,
            "bet": self.bet,
            "is_soft": self.is_soft,
            "is_busted": self.is_busted,
            "is_blackjack": self.is_blackjack,
            "is_standing": self.is_standing,
            "is_doubled": self.is_doubled,
            "is_surrendered": self.is_surrendered,
            "can_split": self.can_split,
            "can_double": self.can_double,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "HandResult":
        """Restore hand from persisted state."""
        hand = cls(
            cards=[Card.from_dict(c) for c in data.get("cards", [])],
            bet=data.get("bet", 0),
            is_split=data.get("is_split", False),
            is_doubled=data.get("is_doubled", False),
            is_surrendered=data.get("is_surrendered", False),
            is_standing=data.get("is_standing", False),
        )
        return hand
