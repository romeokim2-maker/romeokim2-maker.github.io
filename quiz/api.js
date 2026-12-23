/* 기록 저장소(Google 시트) 연결. 학생 화면과 선생님 화면이 함께 씁니다. */
const QUIZ_API = "https://script.google.com/macros/s/AKfycbyc6NRmgfTXLK2dqkCrELUNm6FBx-gRR_-quJaLyApclrgqdjevt9n3XI22c1u4BNrq/exec";
/* 답이 오면 그대로 돌려주고, 연결이 안 되면 오류(net)를 냅니다. */
async function quizCall(data) {
  let r;
  try {
    const res = await fetch(QUIZ_API, { method: "POST", body: JSON.stringify(data), signal: AbortSignal.timeout(30000) });
    r = await res.json();
  } catch { throw Object.assign(new Error("인터넷 연결이 불안정해요. 잠시 뒤에 다시 해 보세요."), { net: true }); }
  if (!r.ok) throw Object.assign(new Error(r.error || "처리하지 못했어요."), { net: !!r.retry });
  return r;
}
