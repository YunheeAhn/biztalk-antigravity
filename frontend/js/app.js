const { protocol, hostname, port } = window.location;
const localPreview = ["localhost", "127.0.0.1"].includes(hostname) && port && !["8000", "8888"].includes(port);
const API_BASE = protocol === "file:" || localPreview ? "http://127.0.0.1:8000" : "";

const targetButtons = document.querySelectorAll(".target-btn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const statusMessage = document.getElementById("statusMessage");

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function setLoading(isLoading) {
  inputText.readOnly = isLoading;
  targetButtons.forEach((button) => {
    button.disabled = isLoading;
  });
  convertBtn.disabled = isLoading;
  convertBtn.textContent = isLoading ? "변환 중..." : "변환하기";
  if (isLoading) {
    setStatus("말투를 변환하고 있습니다...");
  }
}

targetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    targetButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
  });
});

async function convertTone() {
  const text = inputText.value.trim();
  const activeTarget = document.querySelector(".target-btn.active")?.dataset.target;

  if (!text) {
    setStatus("변환할 내용을 입력해주세요.", true);
    inputText.focus();
    return;
  }

  if (!activeTarget) {
    setStatus("수신 대상을 선택해주세요.", true);
    return;
  }

  setLoading(true);
  outputText.value = "";
  copyBtn.textContent = "복사하기";
  copyBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_audience: activeTarget }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || typeof data?.converted_text !== "string" || !data.converted_text.trim()) {
      setStatus("변환에 실패했습니다. 잠시 후 다시 시도해주세요.", true);
      return;
    }

    outputText.value = data.converted_text;
    copyBtn.disabled = false;
    setStatus("변환이 완료되었습니다.");
  } catch {
    setStatus("서버에 연결할 수 없습니다. 연결 상태를 확인해주세요.", true);
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  const result = outputText.value.trim();
  if (!result) return;

  try {
    await navigator.clipboard.writeText(result);
    copyBtn.textContent = "복사 완료";
    setStatus("클립보드에 복사되었습니다.");
    setTimeout(() => {
      copyBtn.textContent = "복사하기";
    }, 1500);
  } catch {
    setStatus("클립보드 복사에 실패했습니다. 직접 선택해 복사해주세요.", true);
  }
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
