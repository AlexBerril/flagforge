from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.admin import setup_admin
from app.api.routes.auth import router as auth_router
from app.api.routes import projects, enviroments, parameters, tokens, sdk
from app.database import get_session

app = FastAPI(title="FlagForge API", description="сервер для feature flags и удалённых параметров.", version="0.1.0")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.add_middleware(SessionMiddleware, secret_key="CHANGE_ME_SECRET_KEY")

setup_admin(app)

app.include_router(auth_router)
app.include_router(projects.router)
app.include_router(enviroments.router)
app.include_router(parameters.router)
app.include_router(tokens.router)
app.include_router(sdk.router)

@app.get("/health")
async def health(db: AsyncSession = Depends(get_session)):
    await db.execute(text("SELECT 1"))
    return {"status": "ok"}