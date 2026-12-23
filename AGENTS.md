# AGENTS.md — 업무 말투 변환기 (`biztalk_antigravity`)

이 문서는 **업무 말투 변환기(`biztalk_antigravity`)** 프로젝트에서 Google Antigravity 에이전트가 참고해야 할 프로젝트 개요, 디렉토리 구조 및 개발 규칙을 정의합니다.
(전역 공통 지침은 `~/.gemini/AGENTS.md`를 따르며, 본 문서는 프로젝트 특화 규칙을 우선 정의합니다.)

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **목적**: 사용자가 전달하고 싶은 내용을 편하게 입력하고 수신 대상을 선택하면, AI가 상황에 맞는 적절한 비즈니스 말투로 자동 변환해 주는 웹 서비스 (One Day 실습 프로젝트).
- **핵심 사용자 흐름**:
  `사용자 화면(HTML/CSS/JS)` → `처리 서버(Python FastAPI)` → `AI 모델(Upstage Solar-Pro4)`

### 수신 대상 (`target_audience`)

| 코드 | 대상 | 변환 방향 |
| --- | --- | --- |
| `boss` | 상사 / 임원 | 격식 있는 경어체, 공손하고 간결하게 |
| `colleague` | 타팀 동료 | 정중하되 협조적인 업무 어조 |
| `client` | 고객 / 외부 | 친절하고 신뢰감을 주는 서비스 어조 |
| `team` | 팀 내 동료 | 간결하고 실무적인 어조 |

### 범위 제한 (One Day MVP)
- **구현 대상**: 텍스트 입력, 수신 대상 4종 선택, AI 말투 변환(`POST /api/convert`), 로딩 상태 표시, 결과 출력, 클립보드 복사, Health Check(`GET /health`), 정적 페이지(`index.html`) 서빙, Swagger UI(`/docs`), GitHub + Netlify 배포.
- **제외 대상 (임의 구현 금지)**: 로그인/회원 기능, DB 연동 및 변환 이력 저장, 과도한 디자인 고도화, 복잡한 재시도 로직.

---

## 2. 기술 스택

| 영역 | 기술 | 비고 |
| --- | --- | --- |
| 프론트엔드 | HTML5 / Tailwind CSS 4.3.5 / JavaScript (ES6+) | Vanilla JS |
| 백엔드 | Python 3.11+ / FastAPI / Uvicorn | |
| AI 연동 | 최신 `langchain` / `langchain-upstage` | `context7` 등으로 최신 사용법 확인 후 적용 |
| AI 모델 | Upstage `solar-Pro4` | |
| 환경 변수 | `python-dotenv` | `.env` 내 `UPSTAGE_API_KEY` |
| 배포 | GitHub / Netlify | 프론트엔드·백엔드 동시 배포 |

---

## 3. 프로젝트 구조

### 현재 루트 구성
- `frontend/` — HTML, CSS, JavaScript 구현 완료. 기본 접속 주소는 http://127.0.0.1:8000/ 이며 파일 직접 열기와 일반 Live Server 미리보기에서는 8000번 포트의 API를 사용합니다.
- `개요서_업무말투변환기.md`: 서비스 개요 및 실습 흐름
- `PRD_업무말투변환기.md`: 제품 요구사항 명세서, 완료 체크리스트, API 명세, 구현 순서
- `AGENTS.md`: 프로젝트 에이전트 지침 (본 문서)
- `.agents/`: 프로젝트 로컬 에이전트 스킬 및 MCP 설정 (`skills/frontend-design`, `skills/karpathy-guidelines`, `mcp_config.json`)
- `.env` / `.gitignore`: 환경 변수 및 Git 제외 설정
- `8.jpg`: 참고 이미지 리소스

### 목표 구현 구조 (`PRD_업무말투변환기.md` 기준)

```text
biztalk_antigravity/
├── .venv/                      # Python 가상환경
├── backend/
│   ├── main.py                 # FastAPI 앱, CORS, 정적 페이지(index.html) 라우팅
│   ├── routers/
│   │   └── convert.py          # /api/convert 라우터
│   ├── services/
│   │   └── tone_converter.py   # LangChain + Solar-Pro4 연동 로직
│   ├── prompts/
│   │   └── templates.py        # 대상별(boss/colleague/client/team) 프롬프트 템플릿
│   ├── models/
│   │   └── schemas.py          # Pydantic 요청/응답 스키마
│   └── requirements.txt        # 최신 패키지 버전 명시
├── frontend/
│   ├── index.html
│   ├── css/
│   │   ├── input.css              # Tailwind 원본
│   │   └── style.css              # 빌드 결과
│   └── js/
│       └── app.js
├── .env                        # UPSTAGE_API_KEY (Git 제외)
├── .gitignore
├── PRD_업무말투변환기.md
├── 개요서_업무말투변환기.md
└── AGENTS.md
```

---

## 4. API 및 실행 규칙

- **엔드포인트**:
  - `POST /api/convert`: 요청 `{ "text": string, "target_audience": "boss" | "colleague" | "client" | "team" }` → 응답 `{ "converted_text": string, "target_audience": string, "original_text": string }`
  - `GET /health`: `{ "status": "ok" }`
  - `GET /docs`: FastAPI 기본 Swagger UI 확인 가능
  - 정적 페이지 라우팅: FastAPI 서버에서 `frontend/index.html` 서빙 지원
- **로컬 실행**:
  ```bash
  # backend 디렉토리 기준
  uvicorn main:app --reload --port 8000
  ```

---

### Netlify 운영 환경

- 루트의 `netlify.toml`로 `frontend/`와 `netlify/functions/`를 함께 배포한다. 빌드된 CSS를 사용한다.
- `convert.mjs`는 서버 환경 변수 `UPSTAGE_API_KEY`로 Upstage Chat API를 호출하고 `health.mjs`는 상태를 반환한다.
- 로컬 FastAPI(8000)와 운영 함수의 입력 검증, 응답 필드와 대상별 어조를 함께 유지한다. Swagger UI는 로컬에서 제공한다. Netlify Dev(8888)는 같은 출처의 함수를 호출한다.

## 5. Antigravity 개발 규칙

### 5-1. 작업 원칙 (바이브 코딩 3원칙 + Karpathy Guidelines)
1. **완료 기준 우선**: `PRD_업무말투변환기.md`의 완료 체크리스트 범위만 구현하며, 요청받지 않은 기능이나 과도한 추상화를 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중**: 외부 라이브러리(`langchain-upstage`, `Solar-Pro4`, `FastAPI` 등) 연동 전 `context7` 또는 공식 문서를 통해 최신 API/버전을 먼저 확인한 뒤 구현합니다.
3. **원인 분석 우선**: 버그나 에러 발생 시 임의로 코드를 수정하지 않고, 원인을 먼저 분석·설명한 뒤 수정합니다.
4. **최소 범위 변경 (Surgical Changes)**: 요청과 직접 관련된 파일과 코드만 수정하고, 관련 없는 기존 코드·주석·포맷팅을 건드리지 않습니다.
5. **스킬 활용**:
   - 코드 작성·리뷰·리팩토링 시 `.agents/skills/karpathy-guidelines/SKILL.md` 준수
   - UI/화면 디자인 구현 시 `.agents/skills/frontend-design/SKILL.md` 참고

### 5-2. 환경 및 패키지 관리
- `backend/requirements.txt` 작성 시 `context7` 등으로 최신 버전을 확인하여 명시합니다.
- 패키지는 반드시 프로젝트 루트의 `.venv` 가상환경에 설치 및 실행합니다 (전역 `pip install` 지양).
- `.gitignore`에 `.env`, `__pycache__/`, `*.pyc`, `.venv/`, `.DS_Store`, `node_modules/` 등이 누락되지 않도록 유지합니다.

### Tailwind CSS 빌드

정적 페이지는 빌드된 `frontend/css/style.css`를 사용한다. HTML 클래스나 `frontend/css/input.css`를 변경하면 프로젝트 루트에서 다음 명령으로 다시 빌드하고 결과도 함께 반영한다.

```powershell
npm.cmd install --prefix .venv --no-save tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 @playwright/mcp
.venv/node_modules/.bin/tailwindcss.cmd -i frontend/css/input.css -o frontend/css/style.css --minify
```

### 5-3. 보안 및 금지 사항 (Security & Restrictions)
- **API 키 보호**: `.env` 파일의 내용을 읽거나 출력·수정·커밋하지 않으며, `UPSTAGE_API_KEY` 등이 코드에 노출되지 않도록 주의합니다.
- **Git 조작**: `~/.gemini/AGENTS.md`에 명시된 Git 관련 금지 작업(강제 푸시, 히스토리 파괴, 무단 커밋/푸시 등)을 절대 수행하지 않습니다.
- **응답 언어**: 모든 설명, 응답, 코드 주석은 **한국어**로 작성합니다.

### 5-4. 문서 최신화 규칙 (`PRD_업무말투변환기.md` & `AGENTS.md`)
- 기능, 요구사항, 화면 명세, 소스 코드 구조, 라이브러리 버전 등에 변경사항이 발생하면 관련된 마크다운 문서(`PRD_업무말투변환기.md`, `AGENTS.md`)를 반드시 함께 업데이트합니다.
- 구현이 완료된 항목은 `PRD_업무말투변환기.md`의 **`2. 완료 체크리스트`** 및 **`8. 단계별 구현 순서`** 에 즉시 체크 표시(`[x]`)를 반영합니다.
