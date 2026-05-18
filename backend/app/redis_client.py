"""
BLACKJACK.AI — Redis Connection Management
Connection pooling with health checks.
"""

from typing import Optional

import redis.asyncio as redis

from app.config import get_settings

settings = get_settings()

redis_client: Optional[redis.Redis] = None
_redis_available: Optional[bool] = None


async def get_redis() -> Optional[redis.Redis]:
    """Get Redis client instance. Returns None if Redis is unavailable."""
    global redis_client, _redis_available

    # If we already know Redis is down, skip connection attempts
    if _redis_available is False:
        return None

    if redis_client is None:
        redis_client = redis.from_url(
            settings.redis_url,
            encoding="utf-8",
            decode_responses=True,
            max_connections=50,
            retry_on_timeout=False,
            socket_timeout=1,
            socket_connect_timeout=1,
        )
        # Test connection once
        try:
            await redis_client.ping()
            _redis_available = True
        except Exception:
            _redis_available = False
            await redis_client.close()
            redis_client = None
            return None

    return redis_client


async def close_redis() -> None:
    """Graceful shutdown of Redis connection."""
    global redis_client, _redis_available
    if redis_client:
        await redis_client.close()
        redis_client = None
    _redis_available = None


async def redis_health_check() -> bool:
    """Check Redis connectivity."""
    try:
        client = await get_redis()
        if client is None:
            return False
        return await client.ping()
    except Exception:
        return False
