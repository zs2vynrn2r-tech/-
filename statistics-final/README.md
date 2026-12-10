# 통계학 기말고사 대비 (2026-2학기)

시험 범위: 7~13장 (12장 제외) — 판서 11/19 기준. 14·15장은 범위 밖.

## 진행 상황
- [x] 교재·판서 필기 마크다운 변환 (`source-md/`)
- [x] 7장 정리본 + 모의고사 (`output/`)
- [x] 8장 정리본 + 모의고사 (`output/`)
- [ ] 9장 — 초안 작업 중 (`data/ch9/`, 다음에 검수 후 렌더링)
- [ ] 10장, 11장, 13장

## 다시 만드는 법
```
cd tools && npm install katex playwright
python3 ../data/ch8/guide8.py      # → guide8.json (스크립트 안 경로는 작업 당시 경로라 필요시 수정)
node render.js guide8.json guide8.html && node pdf.js /abs/path/guide8.html out.pdf
node mock.js mock8.json mock8.html && node pdf.js /abs/path/mock8.html out.pdf
```
- `render.js`: 정리본 양식 (Frame / List / 용어 · OX · 계산 / 정답·해설, 부록 Z표)
- `mock.js`: 모의고사 양식 (30문제 + 정답표), JSON의 `chapter` 키로 표지 장 번호 지정
- 초안은 Sonnet 에이전트, 검수·최종은 Opus

## 문제 작성 규칙 (사용자 요청)
- 문제는 **통계학 내용**만 낸다. "교재 7장은 ~를 다룬다", "판서에서 ~라고 적었다", "교재 N쪽 설명이 옳다" 같은 교재·필기 자체에 관한 문제는 넣지 않는다.
- 교재 예제·연습문제를 그대로 내지 않는다. 같은 개념을 쓰되 상황·숫자·묻는 방향을 바꾼 **변형 문제**로 낸다 (정리본·모의고사 모두). 출처는 "(예제 9-1 변형)"처럼 표시.
- 8장 8.5 · 8.6 · 8.8 (정리본 8-4 · 8-5 · 8-7)은 "공식만 활용"하라는 수업 안내에 따라 공식 대입형 계산 문제로만 낸다 (작은 모집단 표본분포 표 만들기 X).
