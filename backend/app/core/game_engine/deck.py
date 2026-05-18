"""
BLACKJACK.AI — Deck Management
Cryptographically secure deck generation and shuffling.
Server-authoritative: deck state NEVER sent to clients.
"""

import secrets
from dataclasses import dataclass, field
from typing import List, Optional


SUITS = ["hearts", "diamonds", "clubs", "spades"]
RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"]


@dataclass(frozen=True)
class Card:
    """Immutable card representation."""
    rank: str
    suit: str

    @property
    def value(self) -> int:
        """Base value (Ace = 11, face = 10)."""
        if self.rank == "A":
            return 11
        if self.rank in ("K", "Q", "J"):
            return 10
        return int(self.rank)

    @property
    def is_ace(self) -> bool:
        return self.rank == "A"

    def to_dict(self) -> dict:
        return {"rank": self.rank, "suit": self.suit}

    @classmethod
    def from_dict(cls, data: dict) -> "Card":
        return cls(rank=data["rank"], suit=data["suit"])

    def __str__(self) -> str:
        return f"{self.rank} of {self.suit}"


@dataclass
class Shoe:
    """Multi-deck shoe with cryptographic shuffle.
    Server-authoritative: manages all card distribution."""

    deck_count: int = 6
    penetration: float = 0.75  # Reshuffle at 75% dealt
    cards: List[Card] = field(default_factory=list)
    dealt_count: int = 0

    def __post_init__(self):
        if not self.cards:
            self.initialize()

    def initialize(self) -> None:
        """Create and shuffle fresh shoe."""
        self.cards = []
        for _ in range(self.deck_count):
            for suit in SUITS:
                for rank in RANKS:
                    self.cards.append(Card(rank=rank, suit=suit))
        self.shuffle()
        self.dealt_count = 0

    def shuffle(self) -> None:
        """Fisher-Yates shuffle using cryptographic randomness."""
        cards = self.cards
        n = len(cards)
        for i in range(n - 1, 0, -1):
            j = secrets.randbelow(i + 1)
            cards[i], cards[j] = cards[j], cards[i]

    def deal(self) -> Card:
        """Deal one card from shoe. Auto-reshuffle if penetration reached."""
        if self.needs_reshuffle():
            self.initialize()
        card = self.cards.pop()
        self.dealt_count += 1
        return card

    def needs_reshuffle(self) -> bool:
        """Check if shoe needs reshuffling based on penetration."""
        total = self.deck_count * 52
        return self.dealt_count >= int(total * self.penetration)

    @property
    def remaining(self) -> int:
        return len(self.cards)

    @property
    def total_cards(self) -> int:
        return self.deck_count * 52

    def to_state(self) -> dict:
        """Serialize shoe state for persistence (SERVER ONLY)."""
        return {
            "deck_count": self.deck_count,
            "penetration": self.penetration,
            "cards": [c.to_dict() for c in self.cards],
            "dealt_count": self.dealt_count,
        }

    @classmethod
    def from_state(cls, state: dict) -> "Shoe":
        """Restore shoe from persisted state."""
        shoe = cls(
            deck_count=state["deck_count"],
            penetration=state["penetration"],
        )
        shoe.cards = [Card.from_dict(c) for c in state["cards"]]
        shoe.dealt_count = state["dealt_count"]
        return shoe
