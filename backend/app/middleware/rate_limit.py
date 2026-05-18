"""
BLACKJACK.AI — Rate Limiting Middleware
Sliding window rate limiting via Redis.
"""

import time
from typing import Optional

from fastapi import HTTPException, Request, status

from app.redis_client import get_redis


class RateLimiter:
    """Sliding window rate limiter backed by Redis."""

    def __init__(self, requests_per_minute: int = 60, burst: int = 10):
        self.rpm = requests_per_minute
        self.burst = burst
        self.window = 60  # seconds

    async def check(self, request: Request, identifier: Optional[str] = None) -> None:
        """Check rate limit. Raises 429 if exceeded."""
        redis = await get_redis()
        if redis is None:
            return  # Skip if Redis unavailable (dev fallback)

        # Use IP + path as key (prevent per-endpoint abuse)
        client_ip = request.client.host if request.client else "unknown"
        key = f"ratelimit:{identifier or client_ip}:{request.url.path}"

        try:
            current = await redis.incr(key)
            if current == 1:
                await redis.expire(key, self.window)

            if current > self.rpm:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Rate limit exceeded. Please slow down.",
                    headers={"Retry-After": str(self.window)},
                )
        except HTTPException:
            raise
        except Exception:
            pass  # Fail open — don't block requests if Redis has issues


# Pre-configured limiters
default_limiter = RateLimiter(requests_per_minute=60)
auth_limiter = RateLimiter(requests_per_minute=10, burst=3)
game_limiter = RateLimiter(requests_per_minute=120)
