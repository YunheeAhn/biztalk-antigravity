"""말투 변환 API 라우터 모듈."""

from fastapi import APIRouter, HTTPException

from models.schemas import ConvertRequest, ConvertResponse
from services.tone_converter import convert_tone

router = APIRouter(tags=["Convert"])


@router.post("/convert", response_model=ConvertResponse)
def convert_message(request: ConvertRequest) -> ConvertResponse:
    """입력 텍스트를 수신 대상에 맞는 업무 말투로 변환합니다."""
    try:
        converted = convert_tone(
            text=request.text,
            target_audience=request.target_audience,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="LLM API 호출 중 오류가 발생했습니다.",
        ) from exc

    return ConvertResponse(
        converted_text=converted,
        target_audience=request.target_audience,
        original_text=request.text,
    )
