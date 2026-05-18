"""
BLACKJACK.AI — Game API Endpoints
Table management, game actions via REST.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.models.match import Match, MatchStatus, MatchType
from app.schemas.game import (
    CreateTableRequest,
    PlaceBetRequest,
    PlayerActionRequest,
    TableStateResponse,
    MatchHistoryResponse,
)
from app.services.game_service import GameManager

router = APIRouter(prefix="/game", tags=["game"])


@router.post("/tables", response_model=TableStateResponse)
async def create_table(
    data: CreateTableRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new game table."""
    game_manager = await GameManager.get_instance()
    table_state = await game_manager.create_table(
        creator_id=str(user.id),
        creator_name=user.username,
        creator_chips=user.chips_balance,
        match_type=data.match_type,
        max_players=data.max_players,
        min_bet=data.min_bet,
        max_bet=data.max_bet,
        deck_count=data.deck_count,
    )
    return table_state


@router.post("/tables/{table_id}/join", response_model=TableStateResponse)
async def join_table(
    table_id: str,
    user: User = Depends(get_current_user),
):
    """Join an existing game table."""
    game_manager = await GameManager.get_instance()
    table_state = await game_manager.join_table(
        table_id=table_id,
        user_id=str(user.id),
        username=user.username,
        chips=user.chips_balance,
    )
    if table_state is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Table not found or full",
        )
    return table_state


@router.post("/tables/{table_id}/leave")
async def leave_table(
    table_id: str,
    user: User = Depends(get_current_user),
):
    """Leave a game table."""
    game_manager = await GameManager.get_instance()
    await game_manager.leave_table(table_id, str(user.id))
    return {"message": "Left table"}


@router.get("/tables/{table_id}", response_model=TableStateResponse)
async def get_table_state(
    table_id: str,
    user: User = Depends(get_current_user),
):
    """Get current table state."""
    game_manager = await GameManager.get_instance()
    state = await game_manager.get_table_state(table_id)
    if state is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Table not found",
        )
    return state


@router.get("/tables")
async def list_tables(user: User = Depends(get_current_user)):
    """List available tables."""
    game_manager = await GameManager.get_instance()
    tables = await game_manager.list_tables()
    return {"tables": tables}


@router.get("/history", response_model=List[MatchHistoryResponse])
async def get_match_history(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 20,
    offset: int = 0,
):
    """Get user's match history."""
    from app.models.match import MatchPlayer

    result = await db.execute(
        select(Match)
        .join(MatchPlayer)
        .where(MatchPlayer.user_id == user.id)
        .order_by(Match.created_at.desc())
        .limit(min(limit, 100))
        .offset(offset)
    )
    matches = result.scalars().all()
    return matches
