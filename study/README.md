# 자격증 학습기 (한능검·컴활·ADsP)

## 처음 한 번
1. 수퍼베이스 → SQL Editor에서 `setup.sql` 실행
2. Authentication → Sign In / Providers에서 "Allow new users to sign up" 끄기
3. Authentication → Users → Add user → 이메일 `아이디@study.example.com`, 비밀번호 입력, Auto Confirm 켜기
4. 이 `study` 폴더를 정적 호스팅(Cloudflare Pages, Netlify 등)에 올리고 산 도메인 연결
5. 친구에게 주소, 아이디, 비밀번호 전달

## 알아둘 것
- 로그인은 풀이 기록을 사람별로 나누는 장치입니다. `questions.js`의 문제는 주소를 아는 누구나 읽을 수 있습니다.
- 문제는 `questions.js`에 추가합니다. 검사: `node test.js`
- 기출문제가 아닌 연습 문제입니다.
