import json, os
D = os.path.dirname(os.path.abspath(__file__))
base = json.load(open(os.path.join(D, "summary.json")))
TB = lambda title, head, *rows: {"kind": "table", "title": title, "head": head, "rows": [list(r) for r in rows]}
NT = lambda title, *rows: {"kind": "note", "title": title, "rows": list(rows)}
HOT = lambda title, *rows: {"kind": "note", "hot": True, "title": title, "rows": list(rows)}

# ---------- 앞: 지도 ----------
front = {"no": "★", "title": "문제 보고 식 고르기 (먼저 5분)", "range": r"문제를 읽으면 ① 무엇을 묻는지 ② $\sigma$ 를 아는지 ③ $n$ 크기 ④ 표본이 몇 개인지 순서로 확인",
 "parts": [
  TB("60분 순서", ["시간", "볼 것", "목표"],
   ("0 ~ 5분", r"이 페이지 + 0장", r"식 고르는 표, Z 값, 첨자 규칙"),
   ("5 ~ 15분", r"7장 · 8장", r"표준화, 정규근사 조건, 지수·균등, 표본추출 용어, $\frac{\sigma}{\sqrt n}$"),
   ("15 ~ 30분", r"9장 · 10장", r"신뢰구간 4종, 표본크기(올림), 가설·오류·p값 용어"),
   ("30 ~ 42분", r"11장", r"독립 3종 vs 대응, 통합분산"),
   ("42 ~ 55분", r"13장", r"$b\to a$ 순서, $S_e$, $R^2$, 용어 정의"),
   ("55 ~ 60분", r"빨간 상자들만", r"실수 체크리스트 다시 읽기")),
  TB("상황 → 분포 → 식", ["묻는 것", "상황", "분포 · 자유도", "식 (표준오차)"],
   (r"$X$ 하나의 확률", r"정규분포 $X$", r"Z", r"$\frac{X-\mu}{\sigma}$"),
   (r"$\bar x$ 의 확률", r"정규 또는 $n\ge30$", r"Z", r"$\frac{\bar x-\mu}{\sigma/\sqrt n}$"),
   (r"$\hat p$ 의 확률", r"$np\ge5$, $n(1-p)\ge5$", r"Z", r"$\frac{\hat p-p}{\sqrt{p(1-p)/n}}$"),
   (r"모평균 (한 집단)", r"$\sigma$ 앎", r"Z", r"$\frac{\sigma}{\sqrt n}$"),
   ("", r"$\sigma$ 모름, $n\ge30$", r"Z", r"$\frac{S}{\sqrt n}$"),
   ("", r"$\sigma$ 모름, $n<30$, 정규", r"t, $n-1$", r"$\frac{S}{\sqrt n}$"),
   (r"모비율 (한 집단)", r"구간", r"Z", r"$\sqrt{\frac{\hat p(1-\hat p)}{n}}$"),
   ("", r"검정", r"Z", r"$\sqrt{\frac{p_0(1-p_0)}{n}}$"),
   (r"$\mu_1-\mu_2$ (독립)", r"$\sigma_1,\sigma_2$ 앎", r"Z", r"$\sqrt{\frac{\sigma_1^2}{n_1}+\frac{\sigma_2^2}{n_2}}$"),
   ("", r"모름, 둘 다 $\ge30$", r"Z", r"$\sqrt{\frac{S_1^2}{n_1}+\frac{S_2^2}{n_2}}$"),
   ("", r"모름, 소표본, 등분산", r"t, $n_1+n_2-2$", r"$S_p\sqrt{\frac1{n_1}+\frac1{n_2}}$"),
   (r"$\mu_D$ (대응)", r"전후·같은 대상", r"t, 짝수 $-1$", r"$\frac{S_D}{\sqrt n}$"),
   (r"몇 명 필요?", r"평균 / 비율", r"Z", r"$\left(\frac{Z\sigma}{e}\right)^2$ / $\frac{Z^2\hat p(1-\hat p)}{e^2}$ → 올림"),
   (r"관계 · 예측", r"두 변수 $X$, $Y$", r"—", r"$S_{XY}$, $r$, $b\to a$, $S_e$, $R^2$")),
  NT("계산기 (fx-570ES PLUS)",
   r"• 소수 전체 보기: **SHIFT → MODE(SETUP) → 8(Norm) → 2**",
   r"• 자료로 평균·표준편차: MODE → 3(STAT) → 1(1-VAR) 입력 → AC → SHIFT → 1(STAT) → 4(Var) → $\bar x$, **$sx$ = 표본(÷$n-1$)**, $\sigma x$ = 모집단(÷$N$)",
   r"• 회귀 확인용: MODE → 3(STAT) → 2(A+BX) 입력 → AC → SHIFT → 1 → 5(Reg) → A = $a$, B = $b$, r = $r$ (식 대입한 답과 맞는지 확인)"),
 ]}

# ---------- 장별 실수 체크 (빨간 상자) ----------
hot = {
 "0": HOT("실수 체크",
   r"• 표본 자료면 $n-1$, 모집단 전체면 $N$. 계산기 $sx$ 가 표본",
   r"• 95% 구간은 1.96, 5% 단측은 1.645. 99% 구간 2.575, 1% 단측 2.33"),
 "7": HOT("실수 체크",
   r"• 정규근사 전에 **$np\ge5$, $n(1-p)\ge5$** 확인, $\sigma=\sqrt{np(1-p)}$ (루트 빼먹지 않기)",
   r"• '이상'은 $-0.5$, '이하'는 $+0.5$, '초과 $k$' = '이상 $k+1$'",
   r"• 지수분포 $\lambda$ 는 시간 단위를 맞춰서 (1시간 6번 → 10분에 1번)",
   r"• 연속분포에서 $P(X=a)=0$ 이라 $\le$ 와 $<$ 가 같음"),
 "8": HOT("실수 체크",
   r"• 층화 = 층 **안** 동질 / 군집 = 군집 **안** 이질 (거꾸로 외우지 않기)",
   r"• $\bar x$ 확률은 $\sigma$ 가 아니라 $\frac{\sigma}{\sqrt n}$ 로 나눔",
   r"• 수정계수는 비복원 + $n>0.05N$ 일 때만",
   r"• 표본오차는 $n$ 을 늘리면 줄지만 비표본오차는 안 줄어듦"),
 "9": HOT("실수 체크",
   r"• 표본크기는 **무조건 올림** (96.04 → 97)",
   r"• $t$ 의 자유도는 $n-1$, 첨자는 $\alpha/2$ (95% → $t_{n-1,\,0.025}$)",
   r"• 신뢰수준 ↑ → 구간 넓어짐 / $n$ ↑ → 구간 좁아짐"),
 "10": HOT("실수 체크",
   r"• 등호($=$, $\ge$, $\le$)는 **항상 $H_0$**, 결론은 '$H_0$ 기각' 또는 '기각할 수 없다'",
   r"• 비율 검정 분모는 $p_0$, 비율 구간 분모는 $\hat p$",
   r"• 양측 p값은 **2배**. $p<\alpha$ 면 기각",
   r"• I종 = 참인데 기각($\alpha$), II종 = 거짓인데 못 기각($\beta$)"),
 "11": HOT("실수 체크",
   r"• $D$ 는 칸마다 같은 방향으로 빼기 (부호 실수 주의: $25-29=-4$)",
   r"• $S_D$ 는 $n-1$ 로 나눔 (짝 수 기준, 두 배 하지 않기)",
   r"• 통합분산 $S_p^2$ 는 **소표본 t** 에서만. 대표본·$\sigma$ 앎은 분산을 각각 $n$ 으로 나눠 더함"),
 "13": HOT("실수 체크",
   r"• **$b$ 먼저, $a=\bar Y-b\bar X$ 나중**. $r$ 의 부호 = $b$ 의 부호",
   r"• 공분산은 단위에 의존해서 크기로 강도 비교 불가 → $r$ 로 비교",
   r"• $S_e$ 분모는 $n-2$, 작을수록 좋음 / $R^2$ 는 클수록 좋음",
   r"• 상관분석은 인과관계 X, 회귀는 $X$ 로 $Y$ 를 예측"),
}

chapters = [front]
for c in base["chapters"]:
    c = dict(c)
    c["parts"] = list(c["parts"]) + [hot[c["no"]]]
    if c["no"] in ():
        c["nb"] = True
    chapters.append(c)

data = {"meta": {"compact": True, "title": "시험 직전 60분 요약", "info": [
   ("범위", r"7 ~ 13장 (12장 제외) · 9.2, 9.8~ / 10.4 / 11.4, 11.5 / 13.4, 13.7~13.9 제외"),
   ("구성", r"★ 식 고르기 지도 → 0 공통 → 장별 **용어 · 공식(언제 쓰나) · 실수 체크**(빨간 상자)"),
   ("포인트", r"식은 시험지에 제공 → **이 상황에 어떤 식인지**와 **용어 정의**를 외우기"),
  ]}, "chapters": chapters}
json.dump(data, open(os.path.join(D, "summary60.json"), "w"), ensure_ascii=False, indent=1)
print("ok", len(chapters))
