"""
BLACKJACK.AI — Main Application Entry Point
FastAPI + Socket.IO combined ASGI application.
"""

import logging
from contextlib import asynccontextmanager

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.config import get_settings
from app.database import close_db, init_db
from app.redis_client import close_redis
from app.api.v1.auth import router as auth_router
from app.api.v1.game import router as game_router
from app.realtime.server import sio

settings = get_settings()

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("blackjack.ai")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle management."""
    logger.info("Starting BLACKJACK.AI server...")
    await init_db()
    logger.info("Database initialized")
    yield
    logger.info("Shutting down BLACKJACK.AI server...")
    await close_db()
    await close_redis()
    logger.info("Shutdown complete")


# Create FastAPI app
app = FastAPI(
    title="BLACKJACK.AI",
    description="AI-Powered Real-Time Multiplayer Competitive Blackjack Platform",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs" if settings.is_development else None,
    redoc_url="/api/redoc" if settings.is_development else None,
)

# ─── Security Middleware ───

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID"],
)

# Trusted Host (prevent host header attacks)
if settings.is_production:
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=["*.blackjack.ai", "blackjack.ai"],
    )

# ─── API Routes ───

app.include_router(auth_router, prefix="/api/v1")
app.include_router(game_router, prefix="/api/v1")


# ─── Health Check ───

@app.get("/health")
async def health_check():
    """Health check endpoint for load balancers."""
    return {
        "status": "healthy",
        "service": "blackjack-ai",
        "version": "1.0.0",
    }


@app.get("/api/v1/health")
async def api_health():
    """API health check with dependency status."""
    from app.redis_client import redis_health_check

    redis_ok = await redis_health_check()

    return {
        "status": "healthy",
        "redis": "connected" if redis_ok else "unavailable",
        "environment": settings.environment,
    }


# ─── Mount Socket.IO ───

# Create ASGI app combining FastAPI + Socket.IO
socket_app = socketio.ASGIApp(
    sio,
    other_asgi_app=app,
    socketio_path="/ws/socket.io",
)

# The combined app to run with uvicorn
application = socket_app
