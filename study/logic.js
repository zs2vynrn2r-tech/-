// 기록 형식: { 문제글: [맞음 1|0, 시각] }
// 두 기기 기록을 합칠 때 문제마다 더 최근 것을 남긴다.
function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b || {})) if (!out[k] || v[1] > out[k][1]) out[k] = v;
  return out;
}
// 오답 복습: 마지막에 틀린 것만. 문제 풀기: 안 푼 것 먼저, 그다음 오래 전에 푼 것.
function queue(questions, progress, wrongOnly) {
  return wrongOnly
    ? questions.filter(q => progress[q[0]]?.[0] === 0)
    : [...questions].sort((x, y) => (progress[x[0]]?.[1] || 0) - (progress[y[0]]?.[1] || 0));
}
if (typeof module !== 'undefined') module.exports = { merge, queue };
