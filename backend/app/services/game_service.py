"""
BLACKJACK.AI — Game Service (Table Manager)
Manages active game tables in memory + Redis state.
"""

from typing import Dict, List, Optional
import asyncio

from app.core.game_engine.table import Table, TablePhase
from app.core.game_engine.rules import TableRules
from app.redis_client import get_redis


class GameManager:
    """
    Singleton game table manager.
    Maintains active tables in memory with Redis backup for recovery.
    """

    _instance: Optional["GameManager"] = None
    _lock = asyncio.Lock()

    def __init__(self):
        self.tables: Dict[str, Table] = {}

    @classmethod
    async def get_instance(cls) -> "GameManager":
        """Get or create singleton instance."""
        if cls._instance is None:
            async with cls._lock:
                if cls._instance is None:
                    cls._instance = cls()
        return cls._instance

    async def create_table(
        self,
        creator_id: str,
        creator_name: str,
        creator_chips: int,
        match_type: str = "casual",
        max_players: int = 7,
        min_bet: int = 10,
        max_bet: int = 10000,
        deck_count: int = 6,
    ) -> dict:
        """Create a new game table and add creator as first player."""
        rules = TableRules(
            max_players=max_players,
            min_bet=min_bet,
            max_bet=max_bet,
            deck_count=deck_count,
        )
        table = Table(rules=rules)
        table.add_player(creator_id, creator_name, creator_chips)

        self.tables[table.table_id] = table

        # Persist to Redis for recovery
        await self._persist_table_meta(table, match_type)

        return table._state_snapshot()

    async def join_table(
        self, table_id: str, user_id: str, username: str, chips: int
    ) -> Optional[dict]:
        """Join an existing table."""
        table = self.tables.get(table_id)
        if table is None:
            return None

        seat = table.add_player(user_id, username, chips)
        if seat is None:
            return None

        return table._state_snapshot()

    async def leave_table(self, table_id: str, user_id: str) -> None:
        """Remove player from table."""
        table = self.tables.get(table_id)
        if table:
            table.remove_player(user_id)
            # Remove empty tables
            if len(table.players) == 0:
                del self.tables[table_id]
                await self._remove_table_meta(table_id)

    async def get_table_state(self, table_id: str) -> Optional[dict]:
        """Get current table state."""
        table = self.tables.get(table_id)
        if table is None:
            return None
        return table._state_snapshot()

    async def list_tables(self) -> List[dict]:
        """List all active tables with summary info."""
        return [
            {
                "table_id": t.table_id,
                "phase": t.phase.value,
                "player_count": len(t.players),
                "max_players": t.rules.max_players,
                "min_bet": t.rules.min_bet,
                "max_bet": t.rules.max_bet,
                "round_number": t.round_number,
            }
            for t in self.tables.values()
        ]

    async def start_round(self, table_id: str) -> Optional[dict]:
        """Start a new round (betting phase)."""
        table = self.tables.get(table_id)
        if table is None:
            return None
        return table.start_betting_phase()

    async def place_bet(self, table_id: str, user_id: str, amount: int) -> bool:
        """Place a bet for a player."""
        table = self.tables.get(table_id)
        if table is None:
            return False
        return table.place_bet(user_id, amount)

    async def deal(self, table_id: str) -> Optional[dict]:
        """Deal initial cards."""
        table = self.tables.get(table_id)
        if table is None:
            return None
        return table.deal_initial()

    async def player_action(
        self, table_id: str, user_id: str, action: str
    ) -> Optional[dict]:
        """Process a player action."""
        table = self.tables.get(table_id)
        if table is None:
            return None
        return table.player_action(user_id, action)

    # ─── Redis Persistence ───

    async def _persist_table_meta(self, table: Table, match_type: str) -> None:
        """Store table metadata in Redis for discovery and recovery."""
        try:
            redis = await get_redis()
            await redis.hset(
                f"table:{table.table_id}",
                mapping={
                    "table_id": table.table_id,
                    "match_type": match_type,
                    "phase": table.phase.value,
                    "player_count": str(len(table.players)),
                    "max_players": str(table.rules.max_players),
                },
            )
            await redis.expire(f"table:{table.table_id}", 3600)  # 1h TTL
            await redis.sadd("active_tables", table.table_id)
        except Exception:
            pass  # Redis unavailable, continue with in-memory only

    async def _remove_table_meta(self, table_id: str) -> None:
        """Remove table metadata from Redis."""
        try:
            redis = await get_redis()
            await redis.delete(f"table:{table_id}")
            await redis.srem("active_tables", table_id)
        except Exception:
            pass
