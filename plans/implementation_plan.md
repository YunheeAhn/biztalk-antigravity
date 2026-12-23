# 업무 말투 변환기 구현 계획 및 진행 현황

> **프로젝트**: 업무 말투 변환기 (`biztalk_antigravity`)  
> **작성 기준**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md), [AGENTS.md](../AGENTS.md)

---

## 1. STEP 1. 환경 준비

### 1-1. 구현 계획 및 이유

| 작업 항목 | 계획 내용 | 진행 이유 |
| --- | --- | --- |
| **디렉토리 구조 생성** | `backend/` (`models/`, `prompts/`, `routers/`, `services/`) 및 `frontend/` (`css/`, `js/`) 생성 | 백엔드(API/비즈니스 로직/프롬프트/스키마)와 프론트엔드(정적 파일)의 책임을 명확히 분리하기 위함 |
| **`.gitignore` 보완** | `.env`, `__pycache__/`, `*.pyc`, `.venv/`, `.DS_Store`, `node_modules/` 등록 | `UPSTAGE_API_KEY` 등 민감 정보와 가상환경·캐시 파일이 Git 저장소에 올라가는 것을 방지하기 위함 |
| **`backend/requirements.txt` 작성** | PyPI 최신 버전 확인 후 고정 버전 명시 (`fastapi==0.168.4`, `uvicorn==0.58.0`, `langchain==1.7.1`, `langchain-upstage==0.7.7`, `python-dotenv==1.2.4`, `pydantic==2.14.4`) | 재현 가능한 개발·배포 환경을 유지하고 구버전 API로 인한 디버깅을 방지하기 위함 |
| **가상환경(`.venv`) 구축 및 설치** | 프로젝트 루트에 `.venv` 생성 후 `requirements.txt` 일괄 설치 | 전역 Python 환경 오염을 막고 프로젝트별 의존성을 격리하기 위함 |

### 1-2. 진행 상황 (완료 후)

- **상태**: ✅ **완료** (커밋: `b6e2281` — `chore: add AGENTS.md and complete step 1 environment setup`)
- **완료 결과**:
  - `origin` 원격 저장소(`https://github.com/YunheeAhn/biztalk-antigravity.git`) 연결 및 루트 `.env` 파일 존재 확인 (보안상 내용 미열람)
  - `backend/` 및 `frontend/` 하위 디렉토리 생성 완료
  - `.gitignore` 및 `backend/requirements.txt` 작성 완료
  - 시스템 `Python 3.12.10` 기반으로 `.venv` 생성 및 전체 패키지 설치 완료
  - `.venv` 내 핵심 패키지 import 검증 통과 (`fastapi 0.168.4`, `uvicorn 0.58.0`, `langchain 1.7.1`, `pydantic 2.14.4`)
  - `PRD_업무말투변환기.md`의 `STEP 1` 완료 체크(`[x]`) 반영

---

## 2. STEP 2. 백엔드 구현

### 2-1. 구현 계획 및 이유

| 파일 경로 | 계획 내용 | 진행 이유 |
| --- | --- | --- |
| `backend/models/schemas.py` | `ConvertRequest` (`text` 최소 1자·공백 제외 검증, `target_audience` 4종 `Literal`), `ConvertResponse` 정의 | 잘못된 입력(빈 문자열, 미지원 수신 대상)을 API 진입 단계에서 `422`로 차단하고 응답 포맷을 일관되게 유지하기 위함 |
| `backend/prompts/templates.py` | `boss`, `colleague`, `client`, `team` 4종 시스템 프롬프트(`PROMPTS`) 정의 | 수신 대상별 어조 요구사항을 코드 로직과 분리해 프롬프트 관리·수정을 용이하게 하기 위함 |
| `backend/services/tone_converter.py` | `.env` 로드 후 `ChatUpstage(model="solar-pro4")` + `SystemMessage`/`HumanMessage`로 `convert_tone()` 구현 | `context7` 및 Upstage 공식 문서에서 확인한 정확한 모델 ID(`solar-pro4`)와 최신 `langchain-upstage` 호출 방식을 적용하기 위함 |
| `backend/routers/convert.py` | `POST /api/convert` 라우터 구현 및 LLM 호출 예외 시 HTTP 500 반환 | API 엔드포인트 계층을 분리하고 외부 LLM 호출 실패 시 명확한 오류 응답을 제공하기 위함 |
| `backend/main.py` | FastAPI 앱 생성, `CORSMiddleware` 설정, `GET /health`, `/api` 라우터 등록, `/css`·`/js` 및 `frontend/index.html` 서빙 라우팅 | 프론트엔드 호출(CORS)과 정적 페이지 서빙, 서버 상태 점검(`/health`), Swagger UI(`/docs`)를 통합 제공하기 위함 |

### 2-2. 진행 상황 (완료 후)

- **상태**: ✅ **완료** (커밋: `55c05fc` — `feat: implement FastAPI backend with Upstage solar-pro4`)
- **완료 결과**:
  - 백엔드 5개 모듈(`schemas.py`, `templates.py`, `tone_converter.py`, `convert.py`, `main.py`) 구현 완료
  - 로컬 서버(`uvicorn main:app --port 8000`) 실행 및 API 검증 완료:
    - `GET /health` → `200 OK` (`{"status":"ok"}`)
    - `GET /docs` → `200 OK` (Swagger UI 정상 확인)
    - `POST /api/convert` (`target_audience: "boss"`) → `200 OK` (실제 `solar-pro4` 모델 변환 응답 확인)
    - `POST /api/convert` (빈 문자열 `""`) → `422 Unprocessable Entity` (입력 검증 확인)
  - `PRD_업무말투변환기.md`의 `2. 완료 체크리스트`(백엔드 항목 전체) 및 `8. 단계별 구현 순서`(`STEP 2`) 완료 체크(`[x]`) 반영

### 2-3. Swagger UI 검증

2026-12-23에 Swagger UI에서 `GET /health`와 `POST /api/convert` 모두 HTTP 200 응답을 확인했다. [테스트 결과와 스크린샷](../test_result/swagger_test/swagger_api_test_result.md)은 커밋 `188318e`에 기록했다.

---

## 3. STEP 3. 프론트엔드 구현

**구현 완료 · 2026-12-23**

| 파일 | 작업 내용 |
| --- | --- |
| `frontend/index.html` | 원문 입력, 수신 대상 4종 단일 선택, 변환 결과와 복사 버튼을 구성했다. 파일을 직접 열어도 CSS와 JS가 로드되도록 상대 경로를 적용했다. |
| `frontend/css/style.css` | 선택한 대상을 파란색으로 표시하고 키보드 포커스와 대기 상태를 구분했다. 화면 너비 600px 이하에서는 수신 대상 버튼을 2열로 배치했다. |
| `frontend/js/app.js` | 공백 입력을 차단하고 `POST /api/convert`를 호출한다. 처리 중에는 입력과 대상 변경, 중복 요청을 막고 이전 결과를 지운다. 성공하면 결과와 복사 버튼을 활성화하고 실패하면 안내 문구를 표시한다. |

기본 접속 주소는 `http://127.0.0.1:8000/`이다. 파일을 직접 열거나 로컬 Live Server에서 미리 볼 때도 8000번 포트의 백엔드를 사용한다. PRD 2장과 8장에 완료 상태를 반영하고 AGENTS.md에 실행 방법을 기록했다.

### 3-1. 검증 결과

- `node --check frontend/js/app.js` 구문 검사 통과
- Chrome 화면 너비 390px와 1264px에서 가로 넘침 없이 표시되는지 확인
- 모의 API와 클립보드로 수신 대상 4종의 요청 데이터, 공백 입력 차단, 로딩, 결과 출력, 복사 호출과 완료 표시, HTTP 500 오류 처리 검증 통과
- 실제 백엔드와 연결한 화면에서 AI 변환부터 시스템 클립보드 붙여넣기까지의 전체 흐름은 아직 검증하지 않았다.

---

## 4. STEP 4. 배포

**미착수** — GitHub에 최신 코드를 푸시하고 Vercel에 프론트엔드와 백엔드를 배포한 뒤 배포 주소에서 접속과 실제 변환을 확인할 예정이다.
