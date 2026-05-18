"""
BLACKJACK.AI — Realtime WebSocket Server
Socket.IO server with JWT auth, room management, and game synchronization.
"""

import socketio
from typing import Optional

from app.services.auth_service import decode_token
from app.services.game_service import GameManager

# Create Socket.IO server (async mode)
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",
    ping_timeout=30,
    ping_interval=10,
    max_http_buffer_size=1_000_000,  # 1MB max message
    logger=False,
    engineio_logger=False,
)


# ─── Connection Lifecycle ───

@sio.event
async def connect(sid: str, environ: dict, auth: dict = None):
    """
    Handle new WebSocket connection.
    Validates JWT token before allowing connection.
    """
    if not auth or "token" not in auth:
        raise socketio.exceptions.ConnectionRefusedError("Authentication required")

    token = auth["token"]
    payload = decode_token(token)

    if payload is None:
        raise socketio.exceptions.ConnectionRefusedError("Invalid token")

    if payload.type != "access":
        raise socketio.exceptions.ConnectionRefusedError("Invalid token type")

    # Store user info in session
    async with sio.session(sid) as session:
        session["user_id"] = payload.sub
        session["role"] = payload.role

    await sio.emit("connected", {"message": "Connected to BLACKJACK.AI"}, to=sid)


@sio.event
async def disconnect(sid: str):
    """Handle client disconnect. Mark player as disconnected (not removed)."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")
        table_id = session.get("table_id")

    if user_id and table_id:
        game_manager = await GameManager.get_instance()
        table = game_manager.tables.get(table_id)
        if table and user_id in table.players:
            table.players[user_id].is_connected = False
            # Notify other players
            await sio.emit(
                "player_disconnected",
                {"user_id": user_id},
                room=table_id,
                skip_sid=sid,
            )


# ─── Table Management ───

@sio.event
async def join_table(sid: str, data: dict):
    """Join a game table room."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")

    if not user_id:
        await sio.emit("error", {"message": "Not authenticated"}, to=sid)
        return

    table_id = data.get("table_id")
    if not table_id:
        await sio.emit("error", {"message": "table_id required"}, to=sid)
        return

    game_manager = await GameManager.get_instance()
    table = game_manager.tables.get(table_id)

    if not table:
        await sio.emit("error", {"message": "Table not found"}, to=sid)
        return

    # Join Socket.IO room
    await sio.enter_room(sid, table_id)

    # Store table reference in session
    async with sio.session(sid) as session:
        session["table_id"] = table_id

    # Mark reconnected if was disconnected
    if user_id in table.players:
        table.players[user_id].is_connected = True

    # Broadcast updated state
    state = table._state_snapshot()
    await sio.emit("table_state", state, room=table_id)


@sio.event
async def leave_table(sid: str, data: dict):
    """Leave a game table room."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")
        table_id = session.get("table_id")

    if table_id:
        await sio.leave_room(sid, table_id)
        game_manager = await GameManager.get_instance()
        await game_manager.leave_table(table_id, user_id)

        async with sio.session(sid) as session:
            session["table_id"] = None

        # Notify remaining players
        table = game_manager.tables.get(table_id)
        if table:
            await sio.emit(
                "player_left",
                {"user_id": user_id},
                room=table_id,
            )


# ─── Game Actions ───

@sio.event
async def start_round(sid: str, data: dict):
    """Start a new round (host/first player only)."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")
        table_id = session.get("table_id")

    if not table_id:
        await sio.emit("error", {"message": "Not at a table"}, to=sid)
        return

    game_manager = await GameManager.get_instance()
    try:
        state = await game_manager.start_round(table_id)
        if state:
            await sio.emit("round_started", state, room=table_id)
    except ValueError as e:
        await sio.emit("error", {"message": str(e)}, to=sid)


@sio.event
async def place_bet(sid: str, data: dict):
    """Place a bet."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")
        table_id = session.get("table_id")

    if not table_id or not user_id:
        await sio.emit("error", {"message": "Not at a table"}, to=sid)
        return

    amount = data.get("amount", 0)
    if not isinstance(amount, int) or amount <= 0:
        await sio.emit("error", {"message": "Invalid bet amount"}, to=sid)
        return

    game_manager = await GameManager.get_instance()
    success = await game_manager.place_bet(table_id, user_id, amount)

    if success:
        await sio.emit(
            "bet_placed",
            {"user_id": user_id, "amount": amount},
            room=table_id,
        )
    else:
        await sio.emit("error", {"message": "Bet rejected"}, to=sid)


@sio.event
async def deal_cards(sid: str, data: dict):
    """Deal initial cards (after all bets placed)."""
    async with sio.session(sid) as session:
        table_id = session.get("table_id")

    if not table_id:
        await sio.emit("error", {"message": "Not at a table"}, to=sid)
        return

    game_manager = await GameManager.get_instance()
    state = await game_manager.deal(table_id)

    if state:
        await sio.emit("cards_dealt", state, room=table_id)


@sio.event
async def game_action(sid: str, data: dict):
    """
    Process player game action (hit, stand, double, split, surrender).
    Server validates everything — client cannot cheat.
    """
    async with sio.session(sid) as session:
        user_id = session.get("user_id")
        table_id = session.get("table_id")

    if not table_id or not user_id:
        await sio.emit("error", {"message": "Not at a table"}, to=sid)
        return

    action = data.get("action", "").strip().lower()
    valid_actions = {"hit", "stand", "double", "split", "surrender", "insurance"}

    if action not in valid_actions:
        await sio.emit("error", {"message": f"Invalid action: {action}"}, to=sid)
        return

    game_manager = await GameManager.get_instance()
    try:
        state = await game_manager.player_action(table_id, user_id, action)
        if state:
            await sio.emit("game_state_update", state, room=table_id)

            # Check if round ended
            table = game_manager.tables.get(table_id)
            if table and table.phase.value == "round_end":
                await sio.emit(
                    "round_complete",
                    {
                        "state": state,
                        "history": table.round_history[-1] if table.round_history else None,
                    },
                    room=table_id,
                )
    except ValueError as e:
        await sio.emit("error", {"message": str(e)}, to=sid)


# ─── Spectator Events ───

@sio.event
async def spectate_table(sid: str, data: dict):
    """Join table as spectator."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")

    table_id = data.get("table_id")
    if not table_id:
        await sio.emit("error", {"message": "table_id required"}, to=sid)
        return

    game_manager = await GameManager.get_instance()
    table = game_manager.tables.get(table_id)

    if not table:
        await sio.emit("error", {"message": "Table not found"}, to=sid)
        return

    table.add_spectator(user_id)
    await sio.enter_room(sid, f"spectator:{table_id}")

    # Send current state
    state = table.get_spectator_view()
    await sio.emit("spectator_state", state, to=sid)


# ─── Chat ───

@sio.event
async def table_chat(sid: str, data: dict):
    """Send chat message to table."""
    async with sio.session(sid) as session:
        user_id = session.get("user_id")
        table_id = session.get("table_id")

    if not table_id or not user_id:
        return

    message = data.get("message", "").strip()
    if not message or len(message) > 500:
        return

    await sio.emit(
        "chat_message",
        {"user_id": user_id, "message": message},
        room=table_id,
        skip_sid=sid,
    )
