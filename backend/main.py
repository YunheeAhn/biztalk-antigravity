"""업무 말투 변환기 FastAPI 메인 애플리케이션."""

from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from routers import convert

app = FastAPI(
    title="업무 말투 변환기 API",
    description="수신 대상에 맞는 비즈니스 말투로 메시지를 변환하는 API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert.router, prefix="/api")

_FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
_INDEX_HTML = _FRONTEND_DIR / "index.html"

if (_FRONTEND_DIR / "css").exists():
    app.mount("/css", StaticFiles(directory=_FRONTEND_DIR / "css"), name="css")
if (_FRONTEND_DIR / "js").exists():
    app.mount("/js", StaticFiles(directory=_FRONTEND_DIR / "js"), name="js")


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """서버 상태 확인 엔드포인트."""
    return {"status": "ok"}


@app.get("/", include_in_schema=False)
def serve_index():
    """프론트엔드 메인 페이지(index.html)를 서빙합니다."""
    if _INDEX_HTML.exists():
        return FileResponse(_INDEX_HTML)
    return JSONResponse(
        status_code=200,
        content={"message": "Frontend index.html이 아직 생성되지 않았습니다. /docs에서 API를 확인하세요."},
    )
