"""
BLACKJACK.AI — Game Schemas
Request/response models for game endpoints.
"""

from datetime import datetime
from typing import Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class CreateTableRequest(BaseModel):
    """Request to create a new game table."""
    match_type: str = "casual"
    max_players: int = Field(default=7, ge=1, le=7)
    min_bet: int = Field(default=10, ge=1)
    max_bet: int = Field(default=10000, ge=10)
    deck_count: int = Field(default=6, ge=1, le=8)


class JoinTableRequest(BaseModel):
    """Request to join an existing table."""
    table_id: str


class PlaceBetRequest(BaseModel):
    """Request to place a bet."""
    amount: int = Field(..., ge=1)


class PlayerActionRequest(BaseModel):
    """Request for a player action."""
    action: str = Field(..., pattern="^(hit|stand|double|split|surrender|insurance)$")


class CardResponse(BaseModel):
    """Card representation for client."""
    rank: str
    suit: str


class HandResponse(BaseModel):
    """Hand state for client."""
    cards: List[CardResponse]
    score: int
    is_soft: bool
    is_busted: bool
    is_blackjack: bool
    is_standing: bool
    can_split: bool
    can_double: bool
    bet: int


class PlayerStateResponse(BaseModel):
    """Player state at table."""
    user_id: str
    username: str
    seat_index: int
    chips: int
    hands: List[dict]
    is_active: bool
    is_connected: bool


class TableStateResponse(BaseModel):
    """Complete table state for client."""
    table_id: str
    phase: str
    round_number: int
    active_player_id: Optional[str]
    dealer_hand: dict
    players: Dict[str, dict]
    rules: dict
    shoe_remaining: int


class MatchHistoryResponse(BaseModel):
    """Match history entry."""
    id: str
    table_id: str
    match_type: str
    status: str
    max_players: int
    min_bet: int
    max_bet: int
    total_rounds: int
    created_at: Optional[datetime] = None
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None

    class Config:
        from_attributes = True
    id: UUID
    match_type: str
    status: str
    total_rounds: int
    started_at: Optional[datetime]
    ended_at: Optional[datetime]

    class Config:
        from_attributes = True
