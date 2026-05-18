"""
BLACKJACK.AI — Match & Hand Models
Server-authoritative game state persistence.
"""

import uuid
from datetime import datetime
from typing import List

from sqlalchemy import DateTime, ForeignKey, Integer, String, Float, JSON, Enum, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum

from app.database import Base


class MatchStatus(str, enum.Enum):
    WAITING = "waiting"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class MatchType(str, enum.Enum):
    CASUAL = "casual"
    RANKED = "ranked"
    TOURNAMENT = "tournament"
    AI_CHALLENGE = "ai_challenge"


class HandOutcome(str, enum.Enum):
    WIN = "win"
    LOSS = "loss"
    PUSH = "push"
    BLACKJACK = "blackjack"
    BUST = "bust"
    SURRENDER = "surrender"


class Match(Base):
    __tablename__ = "matches"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    table_id: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    match_type: Mapped[MatchType] = mapped_column(
        Enum(MatchType), default=MatchType.CASUAL
    )
    status: Mapped[MatchStatus] = mapped_column(
        Enum(MatchStatus), default=MatchStatus.WAITING
    )

    # Game configuration
    max_players: Mapped[int] = mapped_column(Integer, default=7)
    min_bet: Mapped[int] = mapped_column(Integer, default=10)
    max_bet: Mapped[int] = mapped_column(Integer, default=10000)
    deck_count: Mapped[int] = mapped_column(Integer, default=6)

    # Match metadata
    total_rounds: Mapped[int] = mapped_column(Integer, default=0)
    dealer_personality: Mapped[str] = mapped_column(String(50), default="standard")

    # Timestamps
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    ended_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Relationships
    players = relationship("MatchPlayer", back_populates="match", lazy="selectin")
    hands = relationship("Hand", back_populates="match", lazy="selectin")


class MatchPlayer(Base):
    __tablename__ = "match_players"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    match_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("matches.id"), nullable=False, index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    seat_position: Mapped[int] = mapped_column(Integer, nullable=False)
    chips_start: Mapped[int] = mapped_column(Integer, default=0)
    chips_end: Mapped[int] = mapped_column(Integer, default=0)
    hands_won: Mapped[int] = mapped_column(Integer, default=0)
    hands_lost: Mapped[int] = mapped_column(Integer, default=0)
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Relationships
    match = relationship("Match", back_populates="players")
    user = relationship("User", back_populates="matches")


class Hand(Base):
    __tablename__ = "hands"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    match_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("matches.id"), nullable=False, index=True
    )
    round_number: Mapped[int] = mapped_column(Integer, nullable=False)

    # Server-authoritative state (stored as JSONB for replay)
    deck_state: Mapped[dict] = mapped_column(JSONB, nullable=True)
    dealer_cards: Mapped[list] = mapped_column(JSONB, default=list)
    dealer_score: Mapped[int] = mapped_column(Integer, default=0)
    dealer_busted: Mapped[bool] = mapped_column(default=False)

    # Player hands (JSONB array of player hand objects)
    player_hands: Mapped[list] = mapped_column(JSONB, default=list)

    # Outcome
    outcome_summary: Mapped[dict] = mapped_column(JSONB, nullable=True)

    # Timestamps
    dealt_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    match = relationship("Match", back_populates="hands")
