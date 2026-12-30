# 자격증 학습기 (한능검)

## 상태
- 수퍼베이스 표(`study_progress`)와 계정 `jaden`, `student01`~`student05`는 만들어 두었습니다. 비밀번호는 저장소에 적지 않습니다.
- 계정 추가: Authentication → Users → Add user (`아이디@study.example.com`, Auto Confirm) 뒤에 SQL Editor에서
  `update auth.users set raw_app_meta_data = raw_app_meta_data || '{"study":true}' where email = '아이디@study.example.com';`

## 남은 일
이 `study` 폴더를 정적 호스팅(Cloudflare Pages, Netlify 등)에 올리고 산 도메인 연결.

## 기출
기출 원문은 이 저장소에 옮기지 않고 공식 사이트로 연결합니다. 화면 규칙은 `../UI-RULES.md`.

## 알아둘 것
- 로그인은 풀이 기록을 사람별로 나누는 장치입니다. `questions.js`의 문제는 주소를 아는 누구나 읽을 수 있습니다.
- '기출 채점'은 답과 정답표만 저장합니다. 문제 원문은 담지 않습니다.
- 한능검 정답·배점은 `answers.js`(국사편찬위원회 공개 정답)입니다. 새 회차는 `python3 update-answers.py`로 받습니다.
- 회차 PDF는 `python3 make-papers.py`로 `papers/`에 만들어 Supabase의 비공개 저장소 `papers`에 올립니다(저장소·Netlify에는 넣지 않음). 로그인한 사람만 받습니다. 게시는 국사편찬위원회 허락 범위에서만.
- 개념 공부 화면의 설명·암기 요령은 `notes.js`(용어마다 하나)에 있습니다.
- 챕터의 개념·문제는 `questions.js`에 추가합니다. 검사: `node test.js`
- 기출문제가 아닌 연습 문제입니다.
