export const config = { path: "/api/convert" };

const tones = {
  boss: "상사 또는 임원에게 보내는 격식 있고 공손하며 간결한 경어체 업무 메시지",
  colleague: "타팀 동료에게 보내는 정중하면서도 협조적인 업무 어조의 메시지",
  client: "고객 또는 외부 파트너에게 보내는 친절하고 신뢰감을 주는 서비스 어조의 메시지",
  team: "팀 내 동료에게 보내는 간결하고 실무적인 어조의 메시지",
};

export default async function convert(request) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const target = body?.target_audience;
  if (!text || typeof target !== "string" || !Object.hasOwn(tones, target)) {
    return Response.json({ detail: "원문과 수신 대상을 확인해주세요." }, { status: 422 });
  }

  const key = process.env.UPSTAGE_API_KEY;
  if (!key) {
    return Response.json({ detail: "서버 설정을 확인해주세요." }, { status: 500 });
  }

  try {
    const response = await fetch("https://api.upstage.ai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "solar-pro4",
        messages: [
          {
            role: "system",
            content: `당신은 비즈니스 문서 작성 전문가입니다. 사용자가 입력한 내용을 ${tones[target]}로 변환해주세요. 변환된 메시지 본문만 출력하고 불필요한 설명은 덧붙이지 마세요.`,
          },
          { role: "user", content: text },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) throw new Error("변환 요청 실패");
    const data = await response.json();
    const result = data.choices?.[0]?.message?.content?.trim();
    if (!result) throw new Error("변환 결과 없음");

    return Response.json(
      { converted_text: result, target_audience: target, original_text: text },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ detail: "LLM API 호출 중 오류가 발생했습니다." }, { status: 500 });
  }
}
