from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.api.routes import logs, threats, ws
from app.core.database import engine
from app.models.db_models import Base


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup
    Base.metadata.create_all(bind=engine)
    print(f"[AthenaCore] Database tables created. Connected to: {settings.POSTGRES_SERVER}")
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="AI-Powered Cyber Threat Intelligence & Response System",
    lifespan=lifespan,
)

# CORS Policy
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routes
app.include_router(logs.router, prefix=settings.API_V1_STR + "/logs", tags=["Logs"])
app.include_router(threats.router, prefix=settings.API_V1_STR + "/threats", tags=["Threats"])
app.include_router(ws.router, prefix=settings.API_V1_STR + "/ws", tags=["WebSockets"])


@app.get("/")
def read_root():
    return {"message": "Welcome to AthenaCore API"}


@app.get("/health")
def read_health():
    return {"status": "ok"}
