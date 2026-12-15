#!/usr/bin/env python3
"""대학영어 교재(Unit 7-12) HTML 생성. 실행: python3 build.py -> textbook.html"""
import html

CSS = """
@page{size:A4;margin:16mm 14mm 16mm 14mm}
*{box-sizing:border-box}
body{font-family:'NanumGothic','Noto Sans CJK KR',sans-serif;font-size:10pt;line-height:1.5;color:#1d1d1f}
h1{font-size:26pt;margin:0 0 6px} h2{font-size:15pt;margin:0;color:#fff;background:#b3122f;padding:7px 12px;border-radius:4px}
h3{font-size:11.5pt;margin:14px 0 5px;color:#b3122f;border-bottom:1.5px solid #b3122f;padding-bottom:2px}
h4{font-size:10.5pt;margin:10px 0 3px}
.cover{height:250mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}
.cover .sub{font-size:13pt;color:#555}.cover ul{margin-top:24px;font-size:11pt}
.unit{page-break-before:always}
table{border-collapse:collapse;width:100%;margin:4px 0 8px;font-size:9.4pt}
th{background:#f6dfe3;text-align:left;padding:3px 6px;border:1px solid #d9b3ba}
td{padding:3px 6px;border:1px solid #ddd;vertical-align:top}
td.w{font-weight:bold;white-space:nowrap}
.box{border:1.5px solid #b3122f;border-radius:5px;padding:6px 10px;margin:6px 0;background:#fff7f8;break-inside:avoid}
.tip{border-left:4px solid #1f6feb;background:#eef4ff;padding:5px 10px;margin:6px 0;break-inside:avoid}
.warn{border-left:4px solid #e08a00;background:#fff6e5;padding:5px 10px;margin:6px 0;break-inside:avoid}
.en{font-family:'NanumGothic','Noto Sans CJK KR',sans-serif;font-weight:bold;color:#7a0c20}
.ko{color:#444}
.lesson{font-size:9pt;color:#b3122f;font-weight:bold;margin-top:12px}
ul{margin:3px 0 3px 18px;padding:0}li{margin:1px 0}
tr{break-inside:avoid}
"""

def esc(s): return s  # 내용은 신뢰된 정적 문자열

def table(head, rows, bold_first=True):
    h = "".join(f"<th>{c}</th>" for c in head)
    body = ""
    for r in rows:
        cells = "".join(f"<td class='{'w' if i==0 and bold_first else ''}'>{c}</td>" for i, c in enumerate(r))
        body += f"<tr>{cells}</tr>"
    return f"<table><tr>{h}</tr>{body}</table>"

def vocab(rows): return table(["단어/표현", "품사", "뜻", "예문 (교재 문맥)"], rows)
def box(t, c="box"): return f"<div class='{c}'>{t}</div>"
def lesson(t): return f"<div class='lesson'>{t}</div>"

U = []  # (제목, html)

# ───────────── UNIT 7 ─────────────
U.append(("Unit 7 · Changing Tastes (취향의 변화)", f"""
{lesson("7.1 The perfect playlist? — 음악 취향 / used to")}
<h3>① 어휘: 음악 장르</h3>
{table(["단어","뜻","설명"],[
 ["classical","클래식","오래된 정통 음악"],["country","컨트리","미국 남서부 스타일의 대중음악"],
 ["EDM","일렉트로닉 댄스 음악","Electronic dance music. 클럽·페스티벌에서 연주되는 강한 비트의 댄스 음악"],
 ["folk","포크, 민속 음악","전통적인 스타일로 쓰고 연주한 음악"],
 ["heavy metal","헤비메탈","거칠고 왜곡된 록, 전기 악기로 크게 연주"],
 ["hip-hop","힙합","강한 비트 + 말하듯 부르는 랩"],["jazz","재즈","악보 없이 즉흥 연주하는 경우가 많은 음악"],
 ["pop","팝","젊은이들이 즐겨 듣고 춤추는 현대 음악"],["reggae","레게","자메이카에서 시작된 강한 비트의 음악"],
 ["rock","록","전기 기타·드럼 중심의 강한 비트"]])}
<h3>② 문법: used to (과거의 습관·상태)</h3>
{box("<b>의미</b>: 과거에는 규칙적으로 했거나 사실이었지만 <b>지금은 아닌</b> 일.<br>"
"<b>형태</b>: 긍정 <span class='en'>used to + 동사원형</span> / 부정 <span class='en'>didn't use to + 동사원형</span> / 의문 <span class='en'>Did you use to + 동사원형 ~?</span> / 대답 <span class='en'>Yes, I did. / No, I didn't.</span>")}
{table(["구분","예문","해석"],[
 ["긍정","I <b>used to like</b> hip-hop.","나는 힙합을 좋아했었다."],
 ["부정","You <b>didn't use to like</b> it.","너는 그것을 좋아하지 않았었다."],
 ["의문","<b>Did</b> you <b>use to like</b> reggae?","너는 레게를 좋아했었니?"],
 ["wh-의문","What did you <b>use to listen to</b>?","너는 무엇을 듣곤 했니?"]])}
{box("<b>함정 ①</b> 의문문·부정문에서는 <b>did</b>가 과거를 나타내므로 used가 아니라 <b>use to</b>. (✗ Did you used to ~? / ✓ Did you use to ~?)<br>"
"<b>함정 ②</b> <b>usually</b>(현재 습관)와 <b>used to</b>(과거 습관)를 한 문장에 쓰지 않는다. ✗ I usually used to listen to hip-hop. → ✓ I usually listen to hip-hop. (현재) / ✓ I used to listen to heavy metal. (과거)","warn")}
<h3>③ 문맥으로 읽기 (Hugo & Logan 대화)</h3>
{table(["핵심 문장","해석 / 문맥 포인트"],[
 ["I <b>used to hear</b> a lot of that coming out of your room!","그 음악이 네 방에서 많이 흘러나오곤 했지! → 과거의 반복적 습관"],
 ["You <b>didn't use to like</b> it!","너는 그걸 좋아하지 않았잖아! → 과거와 현재의 대비"],
 ["I <b>used to listen to</b> a lot of heavy metal. I still listen to it sometimes.","헤비메탈을 많이 들었었고, 지금도 가끔 듣는다 → used to라도 ‘지금도 그렇다’는 말을 덧붙일 수 있음"],
 ["<b>Thanks to</b> downloading and streaming, we can make the playlist as long as we want.","다운로드와 스트리밍 <b>덕분에</b> → <i>thanks to + 명사</i> = ~ 때문에(긍정적 원인)"],
 ["Now I'm really <b>into</b> EDM.","요즘은 EDM에 푹 빠져 있다 → be into = 몹시 좋아하다 (I'm not into it anymore = 이제 안 좋아해)"]])}

{lesson("7.2 The best entertainment — TV·영화 / (not) as … as")}
<h3>① 어휘: TV 프로그램과 영화</h3>
{table(["단어","뜻","단어","뜻"],[
 ["animated movie","애니메이션 영화","comedy","코미디"],["documentary","다큐멘터리","drama","드라마"],
 ["fantasy","판타지","game show","게임 쇼"],["horror","공포","musical","뮤지컬"],["news","뉴스","reality show","리얼리티 쇼"],
 ["romantic comedy","로맨틱 코미디","science fiction","공상과학(SF)"],["soap opera","연속극","talk show","토크 쇼"],["thriller","스릴러",
 "special effects","특수 효과"]])}
<h3>② 문맥으로 뜻 추측하기 (Big screen or small screen?)</h3>
{table(["단어","문맥 단서","뜻"],[
 ["episode","“binge-watching <u>episodes</u> of a popular drama series”","방송 프로그램의 <b>한 회</b>"],
 ["series","“a popular drama <u>series</u> on a tablet”","같은 인물이 다른 상황으로 나오는 <b>연속 방송물</b>"],
 ["binge-watching","“<u>binge-watching</u> episodes”","짧은 시간에 여러 편을 <b>몰아서 보기</b>"],
 ["viewers","“Many <u>viewers</u> think personal devices are as good as TVs”","TV·영화를 보는 <b>시청자</b>"],
 ["genre","“Maybe it depends on the <u>genre</u>”","영화·TV의 <b>장르(종류)</b>"]])}
<p class='ko'>※ small screen = 휴대전화·태블릿 화면 / big screen = 극장·TV의 큰 화면. 글쓴이는 호러 영화는 큰 화면, 리얼리티 쇼는 친구들과 한 화면으로 보는 것이 더 좋다고 말한다.</p>
<h3>③ 문법: (not) as … as — 비교</h3>
{box("<b>as + 형용사/부사 + as</b> = ~만큼 …한 (동등) &nbsp;|&nbsp; <b>not as + 형용사/부사 + as</b> = ~만큼 …하지 않은 (열세, <b>less than</b>)<br>"
"명사: <span class='en'>as many + 복수명사 as / as much + 불가산명사 as</span>")}
{table(["유형","예문","해석"],[
 ["형용사","Personal devices are <b>as good as</b> TVs.","개인 기기는 TV만큼 좋다."],
 ["형용사(부정)","Watching a horror movie at home isn't <b>as frightening as</b> watching it in a dark theater.","집에서 보는 공포영화는 어두운 극장에서 보는 것만큼 무섭지 않다."],
 ["명사","Nothing is <b>as much fun as</b> watching reality shows with your friends.","친구들과 리얼리티 쇼를 보는 것만큼 재미있는 건 없다."],
 ["부사","I train <b>as hard as</b> my brother does.","나는 형만큼 열심히 훈련한다."],
 ["변환","The first season is better than the second.<br>= The second season <b>isn't as good as</b> the first.","1기가 2기보다 낫다. = 2기는 1기만큼 좋지 않다."]])}
{box("<b>※ 같은 뜻 바꿔 쓰기</b>: A is better than B = B is <b>not as good as</b> A. (비교 대상의 순서가 바뀐다.) / 과거 비교는 동사도 과거로: The phones in the 1990s <b>weren't as small as</b> the phones today.","tip")}

{lesson("7.3 A new band — 초대 거절하기와 거절에 응답하기")}
<h3>① 핵심 표현 (Functional language)</h3>
{table(["초대를 거절할 때","거절에 응답할 때"],[
 ["Maybe after that. / Maybe later.<br>(나중에 하죠)","Oh, that's too bad. (아, 아쉽네요)"],
 ["I'd love to, but … (그러고 싶지만 …)","I understand. (이해해요)"],
 ["But thanks for asking. (물어봐 줘서 고마워요)","Let me know if your plans change. (계획이 바뀌면 알려 줘요)"],
 ["I'm sorry. Unfortunately, … (미안해요. 안타깝게도 …)","Let me know if you change your mind. (마음이 바뀌면 알려 줘요)"]])}
<h3>② Real-world strategy: kind of / sort of (말을 부드럽게)</h3>
{box("<b>kind of / sort of + 형용사</b>를 써서 직설적인 표현을 완화한다. 상대가 불편하지 않게 하려는 장치.<br>"
"예) I'm sorry. Unfortunately, I'm going to be <b>kind of busy</b> all weekend. (이번 주말 좀 바빠서 …)<br>"
"예) Heavy metal concerts are <b>kind of loud</b>. (좀 시끄러운 편이에요)")}
<h3>③ 발음 포인트</h3>
<p>I'm의 <b>/m/</b> 소리를 분명히 낸다. 예) <i>I'm sorry. I can't go.</i> / <i>I'm kind of busy this week.</i></p>

{lesson("7.4 Not just for kids — 영화 리뷰 쓰기")}
<h3>① 어휘와 문맥</h3>
{vocab([
 ["anime","명사","일본의 애니메이션 스타일","Japanese <b>anime</b> has become popular around the world."],
 ["feature","명사","장편 영화","best animated <b>feature</b> (아카데미 장편 애니메이션상)"],
 ["dramatic","형용사","극적인 (행동·흥분이 가득한)","The movie is as <b>dramatic</b> as a movie with real actors."],
 ["for ages","표현","아주 오랫동안","Anime is sure to be around <b>for ages</b>."],
 ["theme","명사","주제","common <b>themes</b>: the environment, friendship, family"]])}
<h3>② 리뷰의 구성 (Alonso의 순서)</h3>
<ol><li>영화를 소개하고 <b>감정/의견</b> 말하기 (I became a fan.)</li><li>줄거리를 <b>간단히</b> 설명하기</li><li>좋은 점·나쁜 점 설명 (My only complaint is …)</li><li>마지막에 <b>의견/추천</b> (I think this is an excellent movie that people of all ages will enjoy!)</li></ol>
{box("<b>Register check</b>: 친구에게 보내는 문자는 구성에 신경 쓰지 않아도 되지만, 리뷰 같은 격식 있는 글은 위 순서를 지킨다.","tip")}
<h3>③ 문장 속 문법</h3>
<ul><li><b>I didn't use to like</b> animated movies. But after I saw …, I became a fan. → 과거 취향(used to) → 변화</li>
<li>Mahito <b>used to live</b> in Tokyo, but he and his father moved to the country. → 과거 상태</li>
<li><b>My only complaint is that</b> a few parts were confusing, but that just means I'll have to watch it again! → 불만 → 긍정으로 마무리</li></ul>

{lesson("7.5 Time to speak — Changing tastes")}
{table(["취향 프로필","의미"],[
 ["Rock","취향이 <b>절대 변하지 않는다</b>"],["Onion","옛 취향을 모두 유지하면서 새 취향도 얻는다"],
 ["Tree","옛 취향 일부는 유지하고 일부는 잃고, 새 취향도 얻는다"],["Chameleon","취향이 <b>완전히 계속 바뀐다</b>"]])}
{table(["상황","유용한 표현"],[
 ["토론","I used to like …, but now I don't like it so much. / I've always liked … / My favorite … is/was …"],
 ["예측·발표","I think everyone/most people/some people … / I don't think many people/anyone …"],
 ["동의","I think this is true. / I disagree. / I think this is partly true. / I agree that …, but I disagree that …"]])}
"""))

# ───────────── UNIT 8 ─────────────
U.append(("Unit 8 · What Have You Been Doing? (요즘 하는 일)", f"""
{lesson("8.1 Saying and doing — 요즘 하고 있는 일 / 현재완료진행")}
<h3>① 어휘: 경험 묘사</h3>
{vocab([
 ["achievement","명사","업적, 성취","It's not the only <b>achievement</b> in my life."],
 ["challenge","명사","도전, 어려운 일","It's going to be a <b>challenge</b> because I need to speak the language."],
 ["change","명사","변화","a nice <b>change</b> after sitting in front of a computer"],
 ["chore","명사","(집안) 허드렛일","I always have <b>chores</b>, like doing the dishes or the laundry."],
 ["job","명사","일, 과업","It's a difficult <b>job</b>, so I haven't been going out."],
 ["opportunity","명사","기회","I have an <b>opportunity</b> to work in Türkiye next year."],
 ["process","명사","과정","It's a long <b>process</b>, but I'm getting better at it."],
 ["project","명사","프로젝트","I've been planting a garden — that's a fun <b>project</b>."],
 ["success","명사","성공","It will be a big <b>success</b>."]])}
<h3>② 속담</h3>
{table(["속담","뜻"],[
 ["Work hard, play hard.","열심히 일하고 열심히 놀아라."],["No pain, no gain.","고생 없이는 얻는 것도 없다."],
 ["You only live once.","인생은 한 번뿐이다."],["Variety is the spice of life.","다양함이 삶의 양념이다. (변화가 삶을 즐겁게 한다)"],
 ["Actions speak louder than words.","행동이 말보다 강하다."],
 ["It's worth it. / It'll be worth it.","(노력이 들어도) 그만한 가치가 있다."]])}
<h3>③ 문법: 현재완료진행 (Present perfect continuous)</h3>
{box("<b>형태</b>: <span class='en'>have/has + been + 동사-ing</span><br><b>쓰임</b>: 과거에 시작해서 <b>지금까지 계속되는</b>(또는 방금 끝난) 활동. 보통 lately, recently, these days와 함께.")}
{table(["구분","예문","해석"],[
 ["의문","What <b>have</b> you <b>been doing</b>?","요즘 뭐 하고 지냈어?"],
 ["긍정","I've <b>been painting</b> pictures of nature.","나는 자연 그림을 그려 왔다."],
 ["부정","I <b>haven't been going out</b> at all.","나는 전혀 외출하지 않고 있다."],
 ["3인칭","What <b>has</b> she <b>been doing</b>? / She's <b>been making</b> sushi lately.","그녀는 요즘 스시를 만들고 있다."],
 ["짧은 대답","Have you been going out? — Yes, I <b>have</b>. / No, I <b>haven't</b>.","대답에는 been을 쓰지 않는다."]])}
{box("<b>함정</b>: have의 형태 (I'm having been studying ✗ → I've been studying ✓). 짧은 대답에 <i>Yes, I have been</i>처럼 been을 붙이지 않는다.","warn")}
<h3>④ 문맥으로 읽기 (Clarisa · Derek · Shi-ah)</h3>
{table(["문장","해석 / 핵심"],[
 ["I've <b>only been doing</b> one thing lately — studying Turkish.","요즘 한 가지만 하고 있다: 터키어 공부 → 진행형으로 ‘현재까지의 지속’ 강조"],
 ["I haven't been going out at all. But that's OK. It'll be worth it.","전혀 외출을 못 하지만 괜찮다, 가치가 있을 것이다"],
 ["It's a nice <b>change</b> after sitting in front of a computer all day.","하루 종일 컴퓨터 앞에 앉은 뒤라 기분 전환이 된다"],
 ["Now I just need to make time for family and friends!","이제는 가족·친구를 위한 시간을 내야 한다"]])}

{lesson("8.2 Started, but not finished — 진행 상황 말하기")}
<h3>① 어휘: Describing progress</h3>
{table(["표현","뜻","비슷한/반대 표현"],[
 ["make (good) progress","(순조롭게) 진척되다","↔ get nowhere (아무 진전이 없다)"],
 ["have problems / trouble with","~에 문제가 있다","≈ 서로 비슷한 뜻"],
 ["haven't had time / a chance to","~할 시간(기회)이 없었다","≈ 서로 비슷한 뜻"],
 ["do my best","최선을 다하다","↔ take it easy (여유 있게 하다, 편하게 하다)"],
 ["spend a lot of time doing","~하는 데 많은 시간을 쓰다","≈ concentrate on (~에 집중하다)"],
 ["waste time","시간을 낭비하다","↔ save time (시간을 절약하다)"]])}
<h3>② 문법: 현재완료 vs 현재완료진행</h3>
{table(["","현재완료 (have + p.p.)","현재완료진행 (have been + -ing)"],[
 ["초점","<b>끝난</b> 활동의 <b>결과</b>","<b>끝나지 않은</b> 활동 / 진행 중"],
 ["예문","I've posted a lot of photos online.<br>I haven't finished my website.","I've been making good progress.<br>I haven't been spending time with friends."],
 ["또 다른 예","I've cleaned the bathroom. (다 끝났다)<br>She's worked for the company for 24 years.","I've been cleaning the bathroom. (아직 하는 중, 또는 방금까지)<br>She's been working for the company for one month."]])}
{box("<b>판별 요령</b>: ① 결과·완료(몇 개, 얼마나 끝냈나)가 중요하면 <b>현재완료</b>. ② 지속·진행(얼마나 오래, 요즘 계속)이 중요하면 <b>현재완료진행</b>. ③ <i>know, have, like</i> 같은 상태 동사는 진행형을 쓰지 않는다.<br>예) Recently, I <b>have been trying</b> to find a larger apartment. I <b>have visited</b> two places so far. I <b>haven't decided</b> yet. → <i>so far(지금까지)</i>와 횟수 → 현재완료","tip")}

{lesson("8.3 How have you been? — 근황 묻고 답하기")}
{table(["상황","표현"],[
 ["얼마나 오래됐는지 말하기","It's been a long time. / I haven't seen you since last spring. / I haven't seen you for a long time."],
 ["근황 묻기","What have you been up to? / What have you been doing? / What's going on with him? / How have you been?"],
 ["대답하기","The same as usual. / Working, … / (I've been) really busy. / Not much."],
 ["제안에 반응하기","<b>That would be + 형용사</b> (That'd be great!) — 제안·가능성에 대한 반응"]])}
{box("<b>since vs for</b>: since + <u>시점</u> (since last spring), for + <u>기간</u> (for a long time). 둘 다 현재완료와 함께 쓴다.","tip")}
<p><b>발음</b>: /ɑ/ got, job, problem · /æ/ haven't, can, chance, concentrate</p>

{lesson("8.4 A time-saving tip — 시간 관리 글쓰기")}
<h3>문맥으로 뜻 추측하기 (팟캐스트)</h3>
{table(["단어","뜻","설명"],[
 ["wisely","현명하게","wise(현명한)의 부사형 = in a smart way"],["technique","기법, 요령","a way of doing something"],
 ["responded","응답했다","answered someone"],["tasks","(해야 할) 일","things you have to do"],
 ["as well as","~뿐만 아니라 …도","and (그리고)"]])}
<h3>시간 표현 (의미가 같은 것끼리)</h3>
{table(["표현","같은 뜻"],[
 ["immediately","right away (즉시)"],["so far","up to now (지금까지)"],["before","in the past (과거에)"],["in the future","from now on (앞으로)"]])}
{box("<b>Register</b>: 격식 있는 글은 시간 표현을 <b>문장 앞</b>에 (<i>From now on, I'm going to study a little every day.</i>), 비격식 글은 <b>문장 뒤</b>에 (…every day from now on).","tip")}
<p><b>발음</b>: 빠르게 말할 때 didn't의 끝소리 /t/ 가 약해진다.</p>
"""))

# ───────────── UNIT 9 ─────────────
U.append(("Unit 9 · Make It Work (전공과 직업)", f"""
{lesson("9.1 Building a future — 전공 / have to, need to, must")}
<h3>① 어휘: Fields of study</h3>
{table(["단어","뜻","단어","뜻"],[
 ["architecture","건축학","law","법학"],["biology","생물학","medicine","의학"],["business","경영학","physics","물리학"],
 ["chemistry","화학","computer science","컴퓨터공학"],["economics","경제학","education","교육학"],
 ["engineering","공학","environmental science","환경과학"]])}
{table(["용어","뜻"],[["degree","학위 (대학을 마치고 받는 자격)"],["major","전공 (대학에서 가장 중요한 공부 분야)"],["trade school","직업학교 (손으로 하는 기술을 배움)"]])}
<h3>② 문법: 필요를 나타내는 조동사</h3>
{box("<b>have to / need to / must + 동사원형</b> = ~해야 한다 (필요). <b>don't have to / don't need to</b> = ~할 필요가 <b>없다</b> (불필요).")}
{table(["구분","예문","해석"],[
 ["필요","I <b>have to</b> take classes at a trade school.","나는 직업학교 수업을 들어야 한다."],
 ["불필요","I <b>don't have to</b> choose a job yet.","나는 아직 직업을 고를 필요가 없다."],
 ["의문","Why do you <b>need to</b> do that? / Do you <b>have to</b> choose a major?","왜 그것을 해야 하니? / 전공을 정해야 하니?"],
 ["격식","Applicants <b>must</b> take 120 credits of any subject.","지원자는 …학점을 이수해야 한다."]])}
{box("<b>주의</b>: ① <b>must</b>는 주로 격식 있는 상황(규칙, 공지)에 쓴다. ② 3인칭 단수 부정은 <b>doesn't need to / doesn't have to</b> (She doesn't need to get a degree.). ③ 뒤에는 <b>동사원형</b>.","warn")}
<p><b>Insider English</b>: <i>see how it goes</i> = 어떻게 되는지 지켜보다 (잠시 상황이 진행되도록 두고 나중에 결정한다).</p>

{lesson("9.2 House rules — 재택근무 규칙 / 금지와 허락")}
<h3>① 어휘: Employment</h3>
{table(["명사","뜻","동사","뜻"],[
 ["career","직업 경력","apply","지원하다"],["contract","계약(서)","fire","해고하다"],["employer","고용주","hire","고용하다"],
 ["profession","(전문) 직업","manage","관리하다"],["retirement","은퇴","",""],["salary","월급·연봉","",""],["wage","시급·임금","",""],["working hours","근무 시간","",""]])}
<p class='ko'>salary: 정해진 월급 / wage: 시간당(또는 계약당) 받는 돈. 예문: <i>Rina works for a lot of different employers, and her wages are different for each contract.</i></p>
<h3>② 문법: 금지와 허락</h3>
{table(["의미","표현","예문","해석"],[
 ["금지","can't, must not","You <b>can't</b> waste time.<br>You <b>must not</b> miss your deadlines.","시간을 낭비하면 안 된다.<br>마감을 놓쳐서는 안 된다."],
 ["허락","can, may, could","You <b>can</b> take short breaks.<br><b>May</b> I email you?","짧게 쉬어도 된다.<br>이메일 드려도 될까요?"]])}
{box("<b>함정 ①</b> <b>must not</b> ≠ <b>don't have to</b>. must not = 금지(하면 안 됨) / don't have to = 불필요(안 해도 됨).<br>"
"<b>함정 ②</b> could는 <b>허락을 구할 때</b>만(Could I email you?). 허락을 <b>해 줄 때</b>는 can/may (Yes, you can. ✓ / Yes, you could. ✗).<br>"
"<b>함정 ③</b> <i>Can I please come to work late tomorrow?</i> 허락을 구할 때는 please를 자주 쓴다.","warn")}
<h3>③ 문맥으로 읽기 (Rina의 재택 조언)</h3>
{table(["문장","해석"],[
 ["You have to have a regular schedule.","규칙적인 일정이 있어야 한다"],
 ["You shouldn't do chores during working hours because you'll never get your work done.","근무 시간에 집안일을 하면 안 된다 — 일을 결코 끝내지 못할 테니"],
 ["Make time for yourself. You can't spend all of your time on work.","자기 시간도 가져라. 모든 시간을 일에 쓰면 안 된다"],
 ["My #1 rule for working at home: Get help when you can!","재택근무 제1 규칙: 도움받을 수 있을 때 받아라!"]])}

{lesson("9.3 A new challenge — 자신감 표현하기")}
{table(["자신감을 표현할 때","자신감이 없을 때"],[
 ["That won't be a problem. (문제없을 거예요)","I'm not sure I can handle that. (감당할 수 있을지 모르겠어요)"],
 ["That doesn't bother me. (신경 쓰이지 않아요)","I don't think I'm strong enough. (충분히 강하지 않은 것 같아요)"],
 ["I think I can handle that. (할 수 있을 것 같아요)","That concerns me a little. (조금 걱정돼요)"]])}
<div class='tip'><b>Real-world strategy: The thing is, …</b> — 하고 싶지 않거나 할 수 없는 <b>이유에 초점</b>을 맞출 때 쓴다.<br>
예) Me, doing jujitsu? I'm not sure I can handle that! <b>The thing is</b>, I'm not very strong.<br>
<i>Thanks for the offer, but I can't. The thing is, I'm taking my sister to breakfast for her birthday.</i></div>
<p><b>발음: 의미 단위로 끊어 읽기</b> (예: I don't think / I'm strong / enough.)</p>

{lesson("9.4 A job search — 이력서(résumé) 쓰기")}
<h3>① 구인 광고 어휘 (CareerQuest)</h3>
{table(["단어","뜻","문맥"],[
 ["applicant","지원자","a person who applies for a job"],["qualifications","자격 요건","skills or experiences that prepare you to do a job"],
 ["responsibilities","담당 업무","You will help us design our programs and increase our business."],["reliable","믿을 수 있는","We're looking for someone reliable and intelligent."],
 ["degree","학위","You need to have a two-year or four-year degree."]])}
<h3>② 이력서 4개 항목과 규칙</h3>
{table(["항목","내용"],[["Experience","경력 (최근 것부터, 날짜 포함)"],["Education","학력 (학위·자격증, 최근 것부터)"],["Skills","활용할 수 있는 기술 (배운 것, 개인적 능력)"],["Activities","활동과 관심사 (적극성·창의성·대인관계를 보여 줌)"]])}
{box("<b>규칙</b>: ① 현재 일은 <b>현재형</b>, 과거 일은 <b>과거형</b> ② 불릿(•)과 <b>주어 없는 불완전한 문장</b> ③ <b>병렬 구조</b>(같은 형태로 나열)<br>예) <i>Prepared hot and cold drinks… / Cleaned machines…</i> (과거형 동사로 통일) / <i>Help plan and teach… / Organize classroom projects…</i> (현재형 동사로 통일)","tip")}
{lesson("9.5 Time to speak — Design your perfect job")}
{table(["유용한 표현","해석"],[
 ["You have to be good at … / You need to know a lot about … / You have to be interested in …","~을 잘해야 한다 / ~에 대해 많이 알아야 한다 / ~에 관심이 있어야 한다"],
 ["You could make/help/sell/design … / You could be a … / work in a …","당신은 ~을 만들 수 / ~이 될 수 있다"],
 ["My partner's job is … It would be perfect for them because …","내 파트너의 직업은 … 그들에게 딱 맞다, 왜냐하면 …"]])}
"""))

# ───────────── UNIT 10 ─────────────
U.append(("Unit 10 · Why We Buy (소비와 생산)", f"""
{lesson("10.1 Green clothes — 재료 / 현재 수동태")}
<h3>① 어휘: 재료와 성질</h3>
{table(["재료","뜻","성질","뜻"],[
 ["cotton","면","artificial ↔ natural","인공의 ↔ 천연의"],["glass","유리","fragile ↔ strong","깨지기 쉬운 ↔ 튼튼한"],
 ["leather","가죽","hard ↔ soft","단단한 ↔ 부드러운"],["metal","금속","heavy ↔ light","무거운 ↔ 가벼운"],
 ["plastic","플라스틱","warm","따뜻한"],["polyester","폴리에스터","waterproof","방수의"],
 ["stone","돌","",""],["wood","나무","",""],["wool","양모","",""]])}
<p><b>Insider English</b>: <i>-friendly</i> = 해롭지 않은 / 특정 집단에 적합한 — eco-friendly, budget-friendly, family-friendly, customer-friendly, pet-friendly, earth-friendly. 글로서리: <b>green</b> (형) 환경 친화적인 / <b>eco-friendly</b> 환경에 좋은.</p>
<h3>② 문법: 현재 수동태</h3>
{box("<b>형태</b>: <span class='en'>am/is/are + 과거분사(p.p.)</span> &nbsp; 행위자를 밝힐 때 <span class='en'>by + 행위자</span><br>"
"<b>언제 쓰나</b>: <u>행위 자체</u>에 관심이 있거나, 누가 하는지 모르거나 중요하지 않을 때.")}
{table(["구분","예문","해석"],[
 ["긍정","Cotton <b>is taken</b> from plants.","면은 식물에서 얻는다."],
 ["부정","This shirt <b>isn't made</b> of cotton.","이 셔츠는 면으로 만든 것이 아니다."],
 ["복수","Large amounts of water <b>are needed</b>.","많은 양의 물이 필요하다."],
 ["의문","Where <b>are</b> the beds <b>sold</b>? / <b>Are</b> the beds <b>sold</b> in the US?","침대는 어디서 팔리나? / 미국에서 팔리나?"],
 ["by","A lot of chemicals <b>are used by</b> cotton farmers.","많은 화학물질이 면화 농부들에 의해 사용된다."]])}
<h3>③ 문맥으로 읽기 (Eco Stitch)</h3>
{table(["문장","해석 / 핵심"],[
 ["Cotton is taken from plants, and because it's <b>natural</b>, many people think it is more environmentally friendly than polyester, which is <b>artificial</b>.","면은 식물에서 얻어 자연 소재라 폴리에스터보다 친환경적이라 여겨진다 → natural ↔ artificial 대비"],
 ["Polyester is often made from recycled plastic bottles. It's also <b>warmer</b> and <b>lighter</b> than cotton, so less material is needed!","폴리에스터는 재활용 병으로 만들고 더 따뜻하고 가벼워 재료가 적게 든다"],
 ["Not only are our wool sweaters beautiful, but they're good for the environment.","우리 울 스웨터는 아름다울 뿐 아니라 환경에도 좋다 → <i>Not only + 도치</i>"]])}

{lesson("10.2 Global or local? — 어디서 왔을까 / 과거 수동태")}
<h3>① 어휘: Production and distribution</h3>
{table(["동사","뜻","동사","뜻"],[
 ["catch","(물고기를) 잡다","import","수입하다"],["deliver","배달하다","manufacture","(공장에서) 제조하다"],
 ["design","설계·디자인하다","pick","(과일·채소를) 따다"],["export","수출하다","produce","생산하다"],
 ["freeze","얼리다","ship","배로(또는 운송으로) 보내다"],["grow","재배하다","store","저장·보관하다"],["transport","운송하다",""," "]])}
{table(["분류","단어"],[["물건을 한 곳에서 다른 곳으로 옮기기","deliver, export, import, ship, transport"],["만들기","design, manufacture, produce"],["얻기 (물고기·과일)","catch (fish) / pick (fruit) / grow"],["오래 보관","freeze, store"]])}
<h3>② 문법: 과거 수동태</h3>
{box("<b>형태</b>: <span class='en'>was/were + 과거분사</span> &nbsp; 부정·의문은 <b>was/were</b>를 사용 (did / didn't는 쓰지 않는다).")}
{table(["구분","예문","해석"],[
 ["긍정","My laptop <b>was designed</b> in the US. The coffee beans <b>were imported</b>.","내 노트북은 미국에서 설계되었다. 커피콩은 수입되었다."],
 ["부정","My laptop <b>wasn't made</b> in the US. The beans <b>weren't grown</b> in Canada.","…미국에서 만들어지지 않았다. …캐나다에서 재배되지 않았다."],
 ["의문","<b>Was</b> the fruit <b>picked</b> and <b>frozen</b> right away? — Yes, it <b>was</b>.","과일은 바로 따서 얼렸나? 그렇다."],
 ["wh-의문","Where <b>were</b> the computers <b>shipped</b> from? / Who <b>were</b> the computers <b>shipped</b> by?","컴퓨터들은 어디에서 / 누구에 의해 배송됐나?"]])}
{box("<b>Accuracy check</b>: be동사 뒤에는 반드시 <b>과거분사</b>. ✗ The coffee was <u>export</u> from Brazil. → ✓ The coffee was <u>exported</u> from Brazil.","warn")}

{lesson("10.3 What to buy? — 선택에 의문 제기·승인하기")}
{table(["선택에 의문을 제기할 때","선택을 인정할 때"],[
 ["Why would you want to buy/get that?<br>(왜 그걸 사려고 해?)","Now that's a good idea. (그거 좋은 생각이네)"],
 ["Do you really need a sofa bed?<br>(정말 소파베드가 필요해?)","That's what I would do. (나라도 그렇게 하겠어)"],
 ["Are you sure you want to get that?<br>(정말 그걸 사고 싶은 거 맞아?)","I think you made the right choice. (잘 선택한 것 같아)"]])}
<div class='tip'><b>Changing your mind (마음 바꾸기)</b>: <i>Now that I think about it, …</i> / <i>On second thought, …</i> (다시 생각해 보니) / <i>OK, you convinced me.</i> (네가 나를 설득했어)</div>
<p><b>발음</b>: /uː/ too, true, Faruk · /ʊ/ could, good, would · /aʊ/ now, couch</p>

{lesson("10.4 Not just customers — fans — 회사 제품에 대한 의견 쓰기")}
{vocab([
 ["fan","명사","팬 (어떤 회사·제품을 매우 좋아하는 사람)","Banyu is a <b>fan</b> of Cocobar's chocolate."],
 ["feedback","명사","어떤 일에 대한 의견·평가","Read the <b>feedback</b> that fans posted."],
 ["otherwise","부사","그렇지 않으면, 그 밖에는","Otherwise, the P2 is really good."],
 ["order / deliver","동사","주문하다 / 배달하다","The chocolate bars were <b>delivered</b> this morning."]])}
<h3>대조 표현: but / though ↔ however / although</h3>
{table(["구분","비격식 (Informal)","격식 (Formal)"],[
 ["표현","<b>but</b>, <b>though</b>","<b>However</b>, <b>Although</b>"],
 ["예문","I used to have a SUPERSPORT P1, <b>but</b> I lost it.","I used to have a SUPERSPORT P1. <b>However</b>, I lost it.<br><b>Although</b> I usually buy Cocomax bars, I'll probably buy Cocosations from now on."]])}
{box("<b>발음: 대조 강세(contrastive stress)</b> — 서로 대비되는 단어에 강세를 준다. <i>I know your products are made from cacao beans that are <u>imported</u> from Peru, but they're <u>produced</u> locally.</i> (imported ↔ produced)","tip")}
{lesson("10.5 Time to speak — Shopping psychology")}
<p>구매 이유 7가지(교재): Pleasure(즐거움) · Fear(두려움) · Needs(필요) · Looks good(보기 좋아서) · Makes life easier(삶을 편하게) · Self-improvement(자기계발) · Saves money(돈 절약).<br>
표현: <i>…are bought for / because / in order to …</i> / <i>You see a (person/thing). They (do something). And then … At the end, …</i></p>
"""))

# ───────────── UNIT 11 ─────────────
U.append(("Unit 11 · Pushing Yourself (도전과 성공)", f"""
{lesson("11.1 Secrets of success — 성공하는 법 / 구동사(phrasal verbs)")}
<h3>① 어휘: Succeeding (구동사)</h3>
{table(["구동사","뜻","교재 문맥"],[
 ["set up","설립하다, 시작하다","Kevin Systrom <b>set up</b> a social media app that didn't work out."],
 ["work out","(일이) 잘 풀리다","If my plan doesn't <b>work out</b>, I hope failure is good for me."],
 ["get over","극복하다, 회복하다","He <b>got over</b> it — and eventually started Instagram."],
 ["work at","~에 노력을 기울이다","You have to <b>work at</b> success."],
 ["keep up","(좋은 상태를) 계속하다","Managers promote employees who <b>keep up</b> the hard work."],
 ["stand out","눈에 띄다, 두드러지다","That really makes someone <b>stand out</b> from the crowd."],
 ["figure out","알아내다, 이해하다","I <b>figured out</b> there are no shortcuts."],
 ["give up","포기하다","Don't <b>give up</b> during bad times."]])}
<p><b>Insider English</b>: <i>for good</i> = 영원히(다시는 하지 않도록). <i>Giving it up for good</i> = 다시는 하지 않는 것.</p>
<h3>② 문법: 구동사의 목적어 위치</h3>
{table(["유형","예문","규칙"],[
 ["목적어 없음","If my plan doesn't <b>work out</b>… / Don't <b>give up</b> when it gets tough.","동사+부사만 사용"],
 ["목적어 + 분리 가능","They <b>set up</b> a company. = They <b>set a company up</b>. = They <b>set it up</b>.","명사 목적어는 구동사 뒤/사이 모두 가능, <b>대명사(it)는 반드시 사이에</b>"],
 ["목적어 + 분리 불가","They <b>got over</b> the failure. = They <b>got over it</b>.","목적어는 항상 구동사 <b>뒤</b>"]])}
{box("<b>정리</b>: ① set up / figure out / keep up / give up(+목적어) = 분리 가능 → set <u>it</u> up (✗ set up it). ② get over / work at = 분리 불가 → get over it (✗ get it over). ③ <i>give up</i>은 목적어가 있어도 없어도 된다. (Don't give it up / Don't give up.)<br>"
"변환 예) <i>You should set up a new company.</i> → <i>You should set it up.</i> / <i>Don't give up your job.</i> → <i>Don't give it up.</i>","tip")}
<h3>③ 문맥으로 읽기 (Should we fail more?)</h3>
{table(["문장","해석"],[
 ["People in the industry actually see failure as <b>normal</b> and an important part of later success.","업계 사람들은 실패를 정상적이고 이후 성공의 중요한 부분으로 본다"],
 ["I was so embarrassed that I thought about giving up writing <b>for good</b>.","너무 창피해서 글쓰기를 아예 그만둘까 생각했다"],
 ["Instead, I figured out there are no shortcuts, and I became a better writer.","대신 지름길은 없다는 걸 깨닫고 더 나은 작가가 되었다"]])}

{lesson("11.2 Now that's interesting! — 상상 속 상황 / 현재·미래 비현실 조건문")}
<h3>① 어휘: Opportunities and risks</h3>
{table(["단어","품사","뜻"],[
 ["advantage","명사","장점, 이점 (something good that helps you)"],["disadvantage","명사","단점, 불리한 점 (something that makes a situation more difficult)"],
 ["consider","동사","신중히 생각하다 (to think about something carefully)"],["effect","명사","결과로 생기는 영향 (something that happens because something else has happened)"],
 ["goal","명사","(미래에 하고 싶은) 목표"],["option","명사","선택(지)"],["purpose","명사","목적 (why you do something)"],
 ["research","명사/동사","조사(하다), 연구(하다) (the study of a subject to get new information)"],["result","명사/동사","결과 / (~의 결과로) 생기다"],
 ["reward","명사/동사","보상 (something good you get because you have done something good)"],
 ["risk","명사/동사","위험 (the possibility of something bad happening) / (위험을 감수하며) 하다"],["situation","명사","상황 (the set of things happening at a particular time and place)"]])}
<h3>② 문법: 현재·미래 비현실 조건문 (If + 과거, would + 동사원형)</h3>
{box("<b>If절</b>: <span class='en'>if + 단순과거</span> (상상한 상황) &nbsp;→ &nbsp;<b>주절</b>: <span class='en'>would + 동사원형</span> (예상되는 결과)<br>"
"현재나 미래에 일어날 가능성이 낮거나 상상 속의 일을 이야기할 때 쓴다.")}
{table(["구분","예문","해석"],[
 ["평서","If I <b>had</b> my own business, I'<b>d design</b> homes.","내 사업이 있다면 집을 설계할 텐데."],
 ["부정","If I <b>didn't succeed</b>, I <b>wouldn't lose</b> much.","성공하지 못해도 많이 잃지 않을 거야."],
 ["의문","What <b>would</b> you <b>do</b> if you <b>were</b> famous?","유명하다면 무엇을 할 거야?"],
 ["대답","Would you hire me? — Yes, I <b>would</b>. / No, I <b>wouldn't</b>.","나를 고용할 거야? — 응/아니."],
 ["순서","You would be famous <b>if</b> you won the race. (If절이 뒤에 오면 쉼표 없음)","네가 경주에서 이기면 유명해질 거야."]])}
{box("<b>Accuracy check</b>: If절에는 <b>would를 쓰지 않는다</b>. ✗ If the risk <u>would be</u> high, I wouldn't do it. → ✓ If the risk <u>were</u> high, I wouldn't do it. (be동사는 I/he/she에도 <b>were</b>를 쓸 수 있다: If I were you, …)<br>"
"<b>구별</b>: <i>If you explain your feelings clearly, they will understand.</i> (실현 가능성이 있는 <b>미래 조건</b>, will) ≠ <i>If I had my own business, I would …</i> (상상 속 <b>비현실 조건</b>, would)","warn")}
<h3>③ 문맥으로 읽기 (Celia의 인터뷰)</h3>
{table(["문장","해석 / 문법"],[
 ["If I <b>were</b> at Level 2 in a particular game, I <b>would try</b> a few risky moves to learn what happens.","내가 어떤 게임 레벨 2라면 위험한 수를 몇 번 시도해 볼 텐데 → 비현실 조건"],
 ["You have to <b>weigh the risk with the reward</b>.","위험과 보상을 저울질해야 한다"],
 ["I probably <b>wouldn't take</b> as many risks because I wouldn't want to start over!","레벨 100이라면 위험을 덜 감수할 거예요, 처음부터 다시 시작하고 싶지 않으니까"]])}

{lesson("11.3 It's not worth it — 의견 말하고 동의 구하기")}
{table(["동의를 구할 때","동의할 때"],[
 ["Don't you think …? (…라고 생각하지 않아?)","I agree with you. (너에게 동의해)"],
 ["… , right? (…, 맞지?)","Yeah, I agree with you. / Good point. (좋은 지적이야)"],
 ["… , you know? (…, 알지?)","I see what you mean. (무슨 말인지 알겠어)"],
 ["Don't you agree? (동의하지 않아?)","That's true, but …"]])}
<div class='tip'><b>Softening an opinion</b>: <i>I guess / I feel like</i> + 의견 — 의견을 부드럽게. 예) <i>I guess it's hard to give up a good job. / I feel like it's hard to give up a good job.</i></div>
<p><b>발음</b>: /ʃ/ pushes, especially, fashion, should · /dʒ/ just, job, reject</p>
<p class='ko'>핵심 문장: <i>If I had his job, I'd leave. Don't you think?</i> — 비현실 조건문으로 의견을 말하고 동의를 구하는 전형적 문장.</p>

{lesson("11.4 Outside the comfort zone — 개인적인 이야기 쓰기")}
<h3>① 어휘와 문맥</h3>
{vocab([
 ["comfort zone","명사구","익숙하고 편안한 영역","You're in your “<b>comfort zone</b>.” On the one hand, you feel safe."],
 ["benefit","명사","이익, 도움이 되는 것 (something that helps you)","These are all small changes, but the <b>benefits</b> are huge."],
 ["challenge","명사/동사","도전하다/도전","you aren't <b>challenging</b> yourself; <b>Challenges</b> help you think in new ways"],
 ["conquer","동사","정복하다, 극복하다","<b>Conquering</b> a fear"]])}
<h3>② 관점(POV)과 Register</h3>
{table(["관점","특징"],[["1인칭 (I)","글쓴이가 자신의 경험 이야기 → 개인적 세부 내용과 감정이 많다 (Marty의 이야기)"],["2인칭 (you)","글쓴이가 독자에게 직접 이야기한다 (Leaving Your Comfort Zone 기사: <i>You might hate it … or you might discover your new favorite drink!</i>)"],["3인칭","다른 사람의 경험 → 사실·중립적 정보가 많다"]])}
<h3>③ 비교 표현: On the one hand, … On the other hand, …</h3>
{box("두 가지 <b>다른 사실</b>이나 <b>상반된 생각</b>을 비교할 때 쓴다.<br>예) <b>On the one hand</b>, I was afraid to ride escalators. <b>On the other hand</b>, I was tired of being afraid. (한편으로는 에스컬레이터가 무서웠다. 다른 한편으로는 두려워하는 것에 지쳤다.)")}
{lesson("11.5 Time to speak — Success stories")}
{table(["표현","해석"],[["I know that person! They're … / I would want … to … because …","저 사람 알아! 그들은 … / 나는 …에게 …해 주길 원해, 왜냐하면 …"],["I'd put … on the cover because … / … is a good choice because …","표지에 …를 싣겠어, 왜냐하면 … / …는 좋은 선택이야"],["We chose … because … / We admire … for their …","우리는 …를 골랐다, 왜냐하면 … / 우리는 …의 …를 존경한다"]])}
"""))

# ───────────── UNIT 12 ─────────────
U.append(("Unit 12 · Life's Little Lessons (인생의 작은 교훈)", f"""
{lesson("12.1 Accidents happen — 사고와 실수 / 부정대명사")}
<h3>① 어휘: Describing accidents and mistakes</h3>
{table(["표현","뜻","교재 문맥"],[
 ["be mad at","~에게 화가 나다","<b>being mad at</b> yourself"],["blame","탓하다","I can only <b>blame</b> myself!"],
 ["damage","손상시키다","It <b>damaged</b> the table and my rug!"],["destroy","완전히 파괴하다","(damage보다 훨씬 심함)"],
 ["fall off","~에서 떨어지다","All of my books <b>fell off</b> the bookshelf!"],["fall on","~ 위에 떨어지다","The burnt mess <b>fell on</b> my new rug."],
 ["fall over","넘어지다","My cake <b>fell over</b>."],["feel bad (about)","(~에 대해) 미안해하다·속상해하다","You shouldn't <b>feel bad</b> about that."],
 ["knock off","쳐서 떨어뜨리다","I <b>knocked</b> the orange <b>off</b> the table."],["leave out","빼먹다","I accidentally <b>left out</b> the sugar."],
 ["pick up","집어 들다","(I <b>picked up</b> my keys from the floor.)"],["put out","(불을) 끄다","When I <b>put out</b> the fire …"],
 ["shake","흔들다","Don't <b>shake</b> that box."],["slip","미끄러지다","They <b>slipped</b> because the shelf wasn't straight."],["spill","쏟다","The flour <b>spilled</b> everywhere."]])}
<p class='ko'>동작(actions): fall off, fall on, fall over, knock off, leave out, pick up, put out, shake, slip, spill, damage, destroy, blame / 감정(feelings): be mad at, feel bad (about)</p>
<h3>② 문법: 부정대명사 (Indefinite pronouns)</h3>
{table(["접두","사람","사물","장소","용법"],[
 ["every-","everyone / everybody","everything","everywhere","<b>전부</b> (모든 구성원)"],
 ["some-","someone / somebody","something","somewhere","<b>긍정문</b>·권유/요청 의문문"],
 ["any-","anyone / anybody","anything","anywhere","<b>의문문·부정문</b>"],
 ["no-","<b>no one</b> / nobody","nothing","nowhere","<b>‘하나도 없는’</b> (부정의 의미)"]])}
{box("<b>함정</b>: ① <b>no one</b>은 두 단어 (✗ Noone saw → ✓ No one saw). ② no-로 시작하는 말은 이미 부정이므로 not과 함께 쓰지 않는다 (✗ I didn't see nothing → ✓ I didn't see anything / I saw nothing). ③ every-/some-/any-/no- 대명사는 <b>단수 취급</b> (Everyone was mad at me.).<br>"
"예) <i>Everyone</i> was mad at me. / The books fell <i>everywhere</i>. / I ate <i>everything</i> on my plate. / Can <i>someone</i> please help me? / <i>Anyone</i> can make a mistake. / Is there really <i>nothing</i> in the fridge? / There's <i>nowhere</i> to eat in this area.","warn")}
<h3>③ 문맥으로 읽기 (Vanessa · Felipe · Trinh)</h3>
{table(["문장","해석 / 포인트"],[
 ["It goes <b>horribly wrong</b>.","끔찍하게 잘못된다 → 부정적 결과"],["<b>Luckily</b>, no one was hurt, but it damaged the table and my rug!","다행히 아무도 다치지 않았지만 …"],
 ["Accidents happen, and those projects <b>never look anything like</b> they do online.","사고는 일어난다, 그 프로젝트는 온라인에서 본 것과 전혀 같지 않다"],
 ["I followed the instructions, but it didn't look good.","설명서를 따랐지만 보기 좋지 않았다"]])}

{lesson("12.2 Learning underwater — 극한 경험 / 간접화법")}
<h3>① 어휘: Describing extremes (매우 ~한)</h3>
{table(["평범한 형용사","극단적인 형용사"],[
 ["very good / very beautiful","terrific / magnificent"],["very big","huge / enormous"],["very small","tiny"],["very cold","freezing"],["very hot","boiling"],
 ["very hungry","starving"],["very tired","exhausted"],["very sad","miserable"],["very scared","terrified"],["very happy","thrilled"]])}
{box("<b>주의</b>: 극단적 형용사 앞에는 <b>very를 쓰지 않는다</b> (✗ very freezing → ✓ freezing, absolutely freezing). 정도부사 대신 really, absolutely를 사용한다.","warn")}
<h3>② 문법: 간접화법 (Reported speech)</h3>
{box("<b>say / tell + (that) + 절</b> — 시제를 한 단계 <b>과거로</b> 이동(backshift). that은 생략할 수 있다. <b>tell은 목적어가 필요</b>: told <u>me/us</u> (that) … / said (that) …")}
{table(["직접화법 (시제)","→ 간접화법","예문"],[
 ["단순현재","단순과거","“It’s difficult.” → She said (that) it <b>was</b> difficult."],
 ["현재진행 (is / are -ing)","과거진행 (was / were -ing)","“They’re doing well.” → She said they <b>were doing</b> well."],
 ["단순과거 (did)","과거완료 (had + p.p.)","“They did well.” → She said they <b>had done</b> well."],
 ["현재완료 (have done)","과거완료 (had done)","“They’ve done well.” → She said they <b>had done</b> well."],
 ["can","could","“They can do it.” → She said they <b>could</b> do it."],
 ["will","would","“It will be difficult.” → She said it <b>would</b> be difficult."],
 ["be going to","was/were going to","“It’s going to be easy.” → She said it <b>was going to</b> be easy."]])}
{box("<b>연습 예</b>: “We can't have a break.” → She said that we <b>couldn't</b> have a break. / “You've worked hard.” → She told us we <b>had worked</b> hard. / “You took too many risks.” → She told me that I <b>had taken</b> too many risks.<br>"
"<b>주의</b>: 대명사와 시간·장소 표현도 말하는 시점에 맞게 바뀐다 (<i>I → she/he</i>, <i>you → I/we</i>).","tip")}
<h3>③ 문맥으로 읽기 (Bryce의 후기)</h3>
{table(["문장","해석 / 포인트"],[
 ["Last night, I said that I was feeling <b>miserable</b> after a difficult start.","어젯밤 나는 어려운 시작 뒤에 비참한 기분이라고 말했다"],
 ["Elena told me that I <b>had done</b> really well.","엘레나는 내가 정말 잘했다고 말했다 → 간접화법 (과거완료)"],
 ["She said we <b>would be</b> at a depth of 45 feet, so we <b>couldn't</b> swim to the surface quickly.","수심 45피트(15m)라 빨리 수면으로 올라갈 수 없다고 했다"],
 ["It was a <b>magnificent</b> sight. Suddenly, I realized I was enjoying myself.","장엄한 광경이었다. 갑자기 내가 즐기고 있음을 깨달았다"]])}

{lesson("12.3 A hotel nightmare — 감정 묘사하기 / 묻기")}
{table(["감정을 말할 때","상대의 감정을 묻거나 추측할 때"],[
 ["It was a horrible / fantastic experience.","How did that make you feel?"],
 ["Actually, I was shocked. (사실 충격받았어)","You must have been furious. (엄청 화났겠다)"],
 ["I couldn't stop smiling. (계속 웃음이 났어)","I bet that made you feel good/bad. (기분이 좋았/나빴겠다)"],
 ["What a nightmare! (악몽 같았어!)","Weren't you scared? (무섭지 않았어?)"]])}
{box("<b>must have been + 형용사</b> = ~였음에 틀림없다 (과거에 대한 강한 추측). <i>You must have been furious.</i> / <i>They must have been miserable!</i><br>"
"<b>What a/an + (형용사) + 명사!</b> = 감탄문: What a nightmare! / What an exhausting day! / What a great experience!","tip")}
<div class='tip'><b>Ending a story (이야기 끝맺기)</b>: <i>In the end, …</i> / <i>After all that, …</i> — 문제가 있었지만 결국 상황이 끝났음을 보여 준다. 예) After all that, it turned into a dream vacation!</div>
<p><b>-ed 발음</b>: /ɪd/ waited, decided (t/d 뒤) · /t/ shocked, checked, looked, passed, knocked (무성음 뒤) · /d/ happened, called, reserved (유성음 뒤)</p>

{lesson("12.4 Lessons learned? — 교훈에 관한 일화(anecdote) 쓰기")}
<h3>어휘 (Tasha의 강연)</h3>
{table(["단어","뜻","설명"],[
 ["constantly","계속해서","something happens <b>all the time</b>"],["temporarily","일시적으로","something happens for a <b>short time</b>"],
 ["creature of habit","습관의 동물","someone who <b>always does the same things</b>"],["intention","의도","something that you <b>plan or want to do</b>"],
 ["anecdote","일화","짧은 개인적 이야기"],["delay","미루다","어떤 일을 나중으로 늦추다"],["unlearn","(배운 것을) 버리다","배운 습관을 고치다"]])}
<h3>다른 표현으로 바꿔 쓰기 (Gavin의 글)</h3>
{table(["원래 표현","같은 뜻의 다른 표현 (Gavin의 글)"],[
 ["This taught me","I learned"],["delay","I did not start until … (일을 미룸)"],["terrific","magnificent / a magnificent job"],["a presentation","a talk"]])}
{box("<b>Register check</b>: 일화는 <b>접속사로 이어진 긴 문장</b>을 쓴다. 구어와 비슷하다. 예) At first, they were mad at me, <b>and</b> I felt really bad, <b>but</b> then they said they'd help me. / 같은 단어 반복을 피하려고 비슷한 뜻의 표현을 바꿔 쓴다.","tip")}
<p><b>발음</b>: 'll(will 축약)이 모음 뒤에 오면 앞 모음이 <b>짧아지는</b> 경향이 있다 (shortened). You will → You'll.</p>
{lesson("12.5 Time to speak — Skillful fun")}
{table(["표현","해석"],[["Once, I went/did/tried … It was terrific! At first, I was terrified, but then …","한 번은 …를 하러 갔다/했다/시도했다. 아주 좋았다! 처음에는 무서웠지만 곧 …"],["… told me that … / They said that … / … said they were terrified of …","~가 …라고 말했다"],["Nobody else wants to … / Most of us would like to …","우리 중 대부분은 …하고 싶어 한다"]])}
"""))

# ───────────── 복습 ─────────────
REVIEW = f"""
<h3>Unit 7–9 핵심 문법 한눈에</h3>
{table(["문법","형태","핵심"],[
 ["used to","used to + V / didn't use to + V / Did … use to + V?","과거 습관·상태 (지금은 아님)"],
 ["(not) as … as","as + adj/adv + as / not as … as","동등 / 열세"],
 ["현재완료진행","have/has been + V-ing","과거부터 지금까지 계속"],
 ["현재완료","have/has + p.p.","결과·완료·경험"],
 ["have to / need to / must","+ V","필요 (부정: 불필요)"],["can't / must not","+ V","금지"],["can / may / could","+ V","허락 (could는 구할 때만)"]])}
<h3>Unit 10–12 핵심 문법 한눈에</h3>
{table(["문법","형태","핵심"],[
 ["현재 수동태","am/is/are + p.p. (by ~)","행위 자체에 관심"],["과거 수동태","was/were + p.p.","부정·의문도 was/were"],
 ["구동사","set up / get over / work at …","대명사는 set <u>it</u> up (분리 가능), get over <u>it</u> (분리 불가)"],
 ["비현실 조건문","If + 과거, would + V","If절에 would 금지"],["부정대명사","every-/some-/any-/no-","no one(두 단어), 이중부정 금지"],
 ["간접화법","said (that) + 한 시제 과거로","are→were, did/have done→had done, can→could, will→would"]])}
<h3>자주 틀리는 포인트 10</h3>
<ol>
<li>Did you <b>use</b> to like ~ (✗ used)</li><li>I <b>usually listen</b> ~ (usually + used to 금지)</li><li>I've <b>been studying</b> (✗ having been)</li>
<li>Yes, I <b>have</b>. (✗ have been)</li><li><b>must not</b> ≠ <b>don't have to</b></li><li>Yes, you <b>can</b>. (✗ could)</li>
<li>The coffee was <b>exported</b> (과거분사)</li><li>If the risk <b>were</b> high (✗ would be)</li><li><b>No one</b> saw me. (✗ Noone)</li><li>She said it <b>was</b> difficult. (시제 후퇴)</li></ol>
"""

def main():
    body = ["<div class='cover'><h1>대학영어 교재</h1><div class='sub'>Units 7–12 · 어휘 · 문법 · 문맥 중심 정리</div><ul>"
            + "".join(f"<li>{t}</li>" for t, _ in U) + "<li>부록: 핵심 문법 한눈에 · 자주 틀리는 포인트</li></ul>"
            "<p class='ko' style='margin-top:30px'>※ 예문은 교재 본문에서 가져왔고, 우리말 풀이와 설명은 정리한 것입니다. 시험 전에는 교재 원문과 대조해 확인하세요.</p></div>"]
    for t, h in U:
        body.append(f"<section class='unit'><h2>{t}</h2>{h}</section>")
    body.append(f"<section class='unit'><h2>부록 · 한눈에 정리</h2>{REVIEW}</section>")
    out = f"<!doctype html><html lang='ko'><head><meta charset='utf-8'><title>대학영어 교재</title><style>{CSS}</style></head><body>{''.join(body)}</body></html>"
    open("textbook.html", "w", encoding="utf-8").write(out)
    print("ok", len(out))

if __name__ == "__main__":
    main()
