"""LangChain 및 Upstage Solar-Pro4 기반 말투 변환 서비스 모듈."""

from pathlib import Path
from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_upstage import ChatUpstage

from prompts.templates import PROMPTS

# 프로젝트 루트의 .env 파일에서 UPSTAGE_API_KEY 로드
_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=_ENV_PATH)

_MODEL_NAME = "solar-pro4"


def convert_tone(text: str, target_audience: str) -> str:
    """원문 텍스트를 수신 대상에 맞는 비즈니스 말투로 변환합니다."""
    system_prompt = PROMPTS[target_audience]
    llm = ChatUpstage(model=_MODEL_NAME)

    response = llm.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=text),
        ]
    )

    content = response.content
    if isinstance(content, str):
        return content.strip()
    return str(content).strip()
