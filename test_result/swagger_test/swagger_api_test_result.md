# Swagger UI API 테스트 실행 내역 및 결과

- **테스트 대상**: 업무 말투 변환기 API (`http://localhost:8000/docs`)
- **실행 서버**: `uvicorn main:app --reload --port 8000`
- **테스트 도구**: Playwright MCP (Swagger UI 브라우저 자동화 테스트)
- **테스트 일시**: 2026-12-23

---

## 테스트 결과 요약

| 순서 | Method | Endpoint | 상태 코드 | 결과 | 스크린샷 |
| --- | --- | --- | --- | --- | --- |
| 1 | `GET` | `/health` | `200` | 통과 | [get_health_test-2026-12-23T07-33-51-790Z.png](./get_health_test-2026-12-23T07-33-51-790Z.png) |
| 2 | `POST` | `/api/convert` | `200` | 통과 | [post_convert_test-2026-12-23T07-42-41-370Z.png](./post_convert_test-2026-12-23T07-42-41-370Z.png) |

---

## 1. `GET /health` 테스트

### 실행 내역
1. `http://localhost:8000/docs` 접속
2. `Health > GET /health` 섹션 열기 및 `Try it out` 클릭
3. `Execute` 클릭하여 요청 실행

### 요청 정보
- **Request URL**: `http://localhost:8000/health`
- **Curl**:
  ```bash
  curl -X 'GET' \
    'http://localhost:8000/health' \
    -H 'accept: */*'
  ```

### 응답 결과
- **Status Code**: `200`
- **Response Body**:
  ```json
  {
    "status": "ok"
  }
  ```
- **Response Headers**:
  - `content-length`: `15`
  - `content-type`: `application/json`
  - `date`: `Wed, 23 Dec 2026 07:33:28 GMT`
  - `server`: `uvicorn`
  - `vary`: `Origin`

---

## 2. `POST /api/convert` 테스트

### 실행 내역
1. `Convert > POST /api/convert` 섹션 열기 및 `Try it out` 클릭
2. Request body에 JSON 테스트 데이터 입력 후 `Execute` 클릭

### 요청 정보
- **Request URL**: `http://localhost:8000/api/convert`
- **Request Body**:
  ```json
  {
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }
  ```
- **Curl**:
  ```bash
  curl -X 'POST' \
    'http://localhost:8000/api/convert' \
    -H 'accept: */*' \
    -H 'Content-Type: application/json' \
    -d '{
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }'
  ```

### 응답 결과
- **Status Code**: `200`
- **Response Body**:
  ```json
  {
    "converted_text": "죄송합니다만, 부득이한 사정으로 인해 내일 보고서 제출이 어려울 것으로 예상됩니다. 최대한 신속하게 준비하여 제출드릴 수 있도록 최선을 다하겠습니다.",
    "target_audience": "boss",
    "original_text": "내일까지 보고서 제출 어려울 것 같음"
  }
  ```
- **Response Headers**:
  - `access-control-allow-origin`: `*`
  - `content-length`: `324`
  - `content-type`: `application/json`
  - `date`: `Wed, 23 Dec 2026 07:42:30 GMT`
  - `server`: `uvicorn`
  - `vary`: `Origin`
