"""
BLACKJACK.AI — Ranking & Tournament Models
Competitive systems with ELO/MMR and seasonal rankings.
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Float, Enum, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum

from app.database import Base


class RankTier(str, enum.Enum):
    BRONZE = "bronze"
    SILVER = "silver"
    GOLD = "gold"
    PLATINUM = "platinum"
    DIAMOND = "diamond"
    ELITE = "elite"
    GRANDMASTER = "grandmaster"


class TournamentStatus(str, enum.Enum):
    SCHEDULED = "scheduled"
    REGISTRATION = "registration"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class TournamentType(str, enum.Enum):
    KNOCKOUT = "knockout"
    TIMED_SURVIVAL = "timed_survival"
    HIGHEST_CHIPS = "highest_chips"
    AI_CHALLENGE = "ai_challenge"


class Ranking(Base):
    __tablename__ = "rankings"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    season: Mapped[int] = mapped_column(Integer, default=1, index=True)

    # ELO/MMR
    elo_rating: Mapped[int] = mapped_column(Integer, default=1000)
    peak_elo: Mapped[int] = mapped_column(Integer, default=1000)
    rank_tier: Mapped[RankTier] = mapped_column(
        Enum(RankTier), default=RankTier.BRONZE
    )
    rank_division: Mapped[int] = mapped_column(Integer, default=4)  # 4 -> 1

    # Stats
    ranked_wins: Mapped[int] = mapped_column(Integer, default=0)
    ranked_losses: Mapped[int] = mapped_column(Integer, default=0)
    win_streak: Mapped[int] = mapped_column(Integer, default=0)
    best_streak: Mapped[int] = mapped_column(Integer, default=0)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    user = relationship("User", back_populates="rankings")


class Tournament(Base):
    __tablename__ = "tournaments"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(String(1000), nullable=True)
    tournament_type: Mapped[TournamentType] = mapped_column(
        Enum(TournamentType), default=TournamentType.KNOCKOUT
    )
    status: Mapped[TournamentStatus] = mapped_column(
        Enum(TournamentStatus), default=TournamentStatus.SCHEDULED
    )

    # Configuration
    max_participants: Mapped[int] = mapped_column(Integer, default=64)
    min_participants: Mapped[int] = mapped_column(Integer, default=8)
    entry_fee: Mapped[int] = mapped_column(Integer, default=0)
    prize_pool: Mapped[int] = mapped_column(Integer, default=0)
    min_elo: Mapped[int] = mapped_column(Integer, default=0)

    # Bracket data
    bracket_data: Mapped[dict] = mapped_column(JSONB, nullable=True)
    results: Mapped[dict] = mapped_column(JSONB, nullable=True)

    # Scheduling
    registration_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    registration_end: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    start_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    end_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class TournamentParticipant(Base):
    __tablename__ = "tournament_participants"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    tournament_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("tournaments.id"), nullable=False, index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    seed: Mapped[int] = mapped_column(Integer, nullable=True)
    placement: Mapped[int] = mapped_column(Integer, nullable=True)
    chips_won: Mapped[int] = mapped_column(Integer, default=0)
    eliminated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    registered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
