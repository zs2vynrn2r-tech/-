# 모두의 취업 항로

같은 화면이 두 곳에서 돈다. claude.ai에서는 방문자의 Claude 계정을 쓰고, 따로 올린 사이트에서는 이메일이나 구글로 로그인한다. 아래는 따로 올리는 방법이다.

비밀 키(`sb_secret_...`, `sk-ant-...`, 구글 클라이언트 보안 비밀, 앱 비밀번호)는 아래에 적힌 칸에만 넣는다. 채팅, 코드, GitHub에는 넣지 않는다.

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

## 4. 로그인

1. Supabase의 Authentication, URL Configuration에서 Site URL과 Redirect URLs에 사이트 주소를 넣는다.
2. **이메일:** Supabase 기본 메일은 한 시간에 2통이고 프로젝트 팀원에게만 간다. Authentication의 SMTP 설정에 메일 서비스를 연결한다. Gmail이면 서버 `smtp.gmail.com`, 포트 `465`, 내 주소와 구글 앱 비밀번호를 넣는다.
3. Email Templates의 **Confirm sign up**과 **Magic link** 두 곳 모두 본문을 `<p>로그인 코드: {{ .Token }}</p>`로 바꾼다. 바꾸지 않으면 숫자 코드가 오지 않는다.
4. **구글:** Google Cloud의 Google Auth Platform에서 앱 정보를 적고 Web application 클라이언트를 만든다. Authorized JavaScript origins에는 사이트 주소, Authorized redirect URIs에는 Supabase의 Google 설정에 나오는 Callback URL을 넣는다. 만들어진 ID와 보안 비밀을 Supabase의 Google 설정에 넣고 켠다. 모두가 쓰려면 앱을 테스트 상태에서 게시 상태로 바꾼다.

## 제한

- 로드맵은 한 사람이 하루 한 번(한국 시간). 실패하면 단계마다 세 번까지 시도한다. "다음 1주 계획"도 하루 한 번이다.
- 계정을 지우고 다시 가입해도 그날의 횟수는 되살아나지 않는다. 다른 이메일로 가입하는 것은 막지 못하고 `DAILY_TOTAL`이 전체 비용을 막는다.

## 시험

`npm install` 뒤에 `npm test`. Playwright와 Chromium이 필요하다.

## 사진

`img/`의 사진은 Wikimedia Commons에서 받아 줄인 것이다. 작가와 라이선스는 화면 아래 "사진 출처"에 있다. 다른 사진으로 바꾸려면 같은 파일 이름으로 덮어쓰고 `index.html`의 출처 줄을 고친다.

## 영상

`videos.js`에 전공과 자격증별 유튜브 영상이 있다. `points`가 있는 영상은 자막 전체를 읽고 요약한 것이고, 없는 영상은 화면에 "아직 요약하지 않은 영상"이라고 나온다.
