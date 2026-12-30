# 모두의 취업 항로

같은 화면이 두 곳에서 돈다. claude.ai에서는 방문자의 Claude 계정을 쓰고, 따로 올린 사이트에서는 운영자가 만들어 준 아이디와 비밀번호로 로그인한다. 이때 Claude 비용은 운영자의 API 키로 나간다. 아래는 따로 올리는 방법이다.

비밀 키(`sb_secret_...`, `sk-ant-...`)는 아래에 적힌 칸에만 넣는다. 채팅, 코드, GitHub에는 넣지 않는다.

## 1. Supabase

1. supabase.com에서 새 프로젝트를 만든다. 지역은 서울(Northeast Asia, Seoul)을 고른다.
2. SQL Editor에 `supabase/schema.sql` 내용을 모두 붙여 넣고 한 번 실행한다.
3. Settings, API Keys에서 Publishable key와 Secret key를, Settings, Data API에서 Project URL을 확인한다.

## 2. Claude API 키

1. platform.claude.com에서 결제 수단을 등록하고 API 키를 만든다.
2. 같은 곳에서 월 사용 한도를 정한다. 사이트의 하루 제한과 별개로 비용을 막는 마지막 장치다.

## 3. Vercel

1. vercel.com에서 이 저장소를 가져온다. 프로젝트 이름을 새로 적고, Root Directory는 `career-roadmap`, Framework Preset은 Other로 둔다.
2. Environment Variables에 넣는다.

| 이름 | 값 |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |
| `SUPABASE_SECRET_KEY` | `sb_secret_...` |
| `ANTHROPIC_API_KEY` | `sk-ant-...` |
| `OPERATOR_NAME` | 개인정보처리방침에 보일 운영자 이름 |
| `OPERATOR_EMAIL` | 개인정보처리방침에 보일 문의 이메일 |
| `DAILY_TOTAL` | 사이트 전체의 하루 만들기 횟수. 비우면 20 |
| `CLAUDE_MODEL` | 비우면 `claude-opus-5-6` |

3. 이 코드가 기본 브랜치에 없으면 Settings에서 Production Branch를 코드가 있는 브랜치로 바꾼다.
4. 배포한다. 변수를 바꾼 뒤에는 다시 배포해야 적용된다.

## 4. 아이디 만들기

1. Supabase의 Authentication, Sign In / Providers에서 **Allow new users to sign up**을 끈다. 끄지 않으면 모르는 사람이 스스로 가입해 비용을 쓸 수 있다.
2. Authentication, Users에서 Add user, Create new user를 누른다.
3. Email 칸에는 `아이디@user.example.com`을 적는다. 예를 들어 아이디가 `minsu01`이면 `minsu01@user.example.com`이다. 비밀번호를 적고 **Auto Confirm User**를 켠 채 만든다.
4. 그 사람에게는 `minsu01`과 비밀번호만 알려 준다. 사람마다 다른 비밀번호를 쓴다. 이용을 막으려면 같은 화면에서 지운다.

## 5. 도메인

산 도메인은 Vercel 프로젝트의 Settings, Domains에 추가하고, 화면에 나오는 DNS 값을 도메인을 산 곳에 넣는다. 도메인이 없어도 `이름.vercel.app` 주소로 쓸 수 있다.

## 제한

- 로드맵은 한 사람이 하루 한 번(한국 시간). 실패하면 단계마다 세 번까지 시도한다. "다음 1주 계획"도 하루 한 번이다.
- 영상 찾기도 하루 한 번이다. 같은 아이디를 지우고 다시 만들어도 그날의 횟수는 되살아나지 않는다. `DAILY_TOTAL`이 전체 비용을 막는다.

## 시험

`npm install` 뒤에 `npm test`. Playwright와 Chromium이 필요하다.

## 사진

`img/`의 사진은 Wikimedia Commons에서 받아 줄인 것이다. 작가와 라이선스는 화면 아래 "사진 출처"에 있다. 다른 사진으로 바꾸려면 같은 파일 이름으로 덮어쓰고 `index.html`의 출처 줄을 고친다.

## 영상

로드맵을 만들 때 마지막 단계로 Claude가 진로에 맞는 유튜브 영상을 웹에서 찾는다(`addVideos`). 검색 결과에 실제로 나온 주소만 바로 연결하고, 나머지는 유튜브 검색으로 연결한다. 자막은 읽지 않으므로 화면에 "영상 전체를 보고 요약한 것이 아니다"라고 쓴다.

`videos.js`에 전공과 자격증별 유튜브 영상이 있다. `points`가 있는 영상은 자막 전체를 읽고 요약한 것이고, 없는 영상은 화면에 "아직 요약하지 않은 영상"이라고 나온다.
