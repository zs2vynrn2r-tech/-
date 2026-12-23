"use strict";
// Videos per field (keys as in CLIPS, app.js) and per certificate: [key, name, words that find it in a roadmap, videos].
// `points` come from reading the whole transcript: [seconds, sentence]. A video without them was picked by title only, and the page says so.
globalThis.VIDEOS = [
  ["port", "무역, 물류, 해운", null, [
    { id: "KYLj0Mbn0yc", len: "38:00", ch: "로황TV", title: "해운물류업계 직무 취업특강", who: "한국해양대를 나와 물류회사 해외영업으로 1년 반 일한 사람의 특강이다.", points: [
      [446, "규모 있는 회사는 본사가 대부분 서울에 있어서, 그런 곳이 목표면 서울로 가야 한다고 본다."],
      [496, "직무는 크게 영업, 운영, 기획 세 가지다."],
      [865, "현직자들이 꼽은 역량은 대인관계, 산업 이해도, 문제 해결 능력이다."],
      [984, "가장 중요한 준비는 영어라고 한다. 해외 거래처와 메일, 전화, 회의가 많다."],
      [1023, "자격증은 물류관리사 하나면 나머지를 대신할 수 있고, 많이 모으는 것보다 업계 이해가 중요하다고 한다."],
      [1716, "기본 자소서를 하나 써 두고 회사마다 고쳐서 지원 수를 늘리라고 한다."] ] },
    { id: "dhAUh_vxsQ0", len: "9:02", ch: "면접의고수", title: "대기업 현직자가 알려주는 물류업계 현실" } ]],
  ["office", "경영, 경제, 금융", null, [
    { id: "hDZjCl9gXdA", len: "12:03", ch: "EBSi", title: "경영・경제학 전공이 유리할까? 현직 컨설턴트가 말하는 경영 컨설턴트" },
    { id: "vrsDKu0mhbo", len: "8:17", ch: "신코치TV", title: "대학전공개론 - 경제학과를 취업관점에서 본다면" } ]],
  ["build", "건축, 토목, 도시", null, [
    { id: "rTmImpBie9I", len: "7:25", ch: "그냥 퇴사한 사람", title: "시공사 취업준비를 한다고...? 시공사에서 느꼈던 솔직 후기" },
    { id: "oyfGhOxvM_w", len: "10:51", ch: "IN THIS WORK · 인디스워크", title: "토목설계 현직자가 전달하는 토목 분야 취업과 커리어" } ]],
  ["code", "컴퓨터, 데이터", null, [
    { id: "Axlxk_PaSOg", len: "10:45", ch: "코딩알려주는누나", title: "2026 신입 개발자 취업 5가지 전략" },
    { id: "vppGmGq_xjs", len: "3:50", ch: "코드다이브", title: "요즘 백엔드 개발자 현실 / 신입 백엔드가 갖춰야할 최소한의 기준" } ]],
  ["chip", "전기, 전자, 반도체", null, [
    { id: "p8Vq3A3CIuY", len: "8:35", ch: "용짱 취업연구소", title: "25년 반도체 대기업 취업 가이드 (5가지 질문)" },
    { id: "jEYf7-NAzbs", len: "9:25", ch: "반도체 양산기술", title: "현직자가 분석한 2025년 대기업 합격 스펙" } ]],
  ["lab", "화학, 생명, 소재", null, [
    { id: "PoS_eEnycYs", len: "4:47", ch: "용짱 취업연구소", title: "화학공학과 대기업 취업 Q&A TOP5" },
    { id: "DP5jlA_5Rq4", len: "11:28", ch: "용짱 취업연구소", title: "생명(바이오)공학과 대기업 취업" } ]],
  ["robot", "기계, 자동차, 조선", null, [
    { id: "akqzg3D6cJ8", len: "7:19", ch: "용짱 취업연구소", title: "기계공학과 대기업 취업 전략" },
    { id: "pPEksINvaT0", len: "4:11", ch: "취업리스트", title: "기계공학과 취업, 자격증 하나만 고른다면?" } ]],
  ["care", "의료, 보건", null, [
    { id: "ZOxPLSo0Zws", len: "10:01", ch: "드림널스", title: "2025 간호사 면접 싹~ 정리! 실전 질문 & 꿀팁 대방출" },
    { id: "MCf_mGwa_ec", len: "8:16", ch: "다인이는 오리", title: "간호대생 인턴십 후기" } ]],
  ["design", "디자인, 예술, 미디어", null, [
    { id: "L5HaBxwSxYw", len: "8:49", ch: "박서윤의 윤빌리티", title: "요즘 신입 디자이너가 떨어지는 진짜 이유" },
    { id: "E9NLVHZNt6c", len: "12:08", ch: "No More Design", title: "합격할 수 있는 디자이너 포트폴리오 만들기" } ]],
  ["library", "인문, 사회, 교육", null, [
    { id: "Ypo2sm1rrbo", len: "8:44", ch: "하유의 취업뚝딱", title: "문과 취준생을 위한 현실적인 직무 선택 이야기" },
    { id: "PyxLrUiOBK4", len: "9:22", ch: "이미서니", title: "공백기 1년, 취뽀했습니다. 문과, 인문계 취업스펙 공유" } ]],
  ["adsp", "ADsP", /adsp|데이터 ?분석 ?준전문가/i, [
    { id: "ZOyraFN7GOM", len: "6:25", ch: "밍글 Mingle", title: "ADsP 1트 합격 공부법, 비전공자 독학 후기", who: "비전공자로 46회 시험에 74점으로 붙은 사람의 후기다.", points: [
      [116, "인턴과 함께 한 달을 잡았고, 비전공자라면 적어도 2~3주는 필요하다고 본다."],
      [130, "먼저 요약 강의를 두 번 보며 자주 나오는 개념을 잡는다. 이것만으로는 세부 내용이 부족하다."],
      [183, "그다음 책으로 세부 개념을 보고, 마지막 10일은 기출만 반복했다."],
      [209, "1, 2과목은 암기로 점수를 벌어 둔다. 3과목은 새 유형이 늘어서 요령보다 꼼꼼히 이해하며 봤다."],
      [259, "접수가 열리고 3일 뒤에 했더니 가까운 시험장이 이미 마감이었다."],
      [284, "신분증과 컴퓨터용 사인펜이나 볼펜을 챙긴다. 전자기기는 걷어 가니 볼 자료는 종이로 가져간다."] ] } ]],
  ["han", "한국사능력검정", /한국사|한능검/, [{ id: "tiiTODkWrIg", len: "6:27", ch: "히오하다 HEO", title: "77회 한능검 심화 1급 합격 공부 기록, 노베이스 한 달 공부" }]],
  ["com", "컴퓨터활용능력", /컴활|컴퓨터 ?활용/, [{ id: "gsLTTSSbRTg", len: "11:01", ch: "문과 성향 공대생", title: "컴활 1급 합격 후기, 필기 1트 실기 1트 한 나만의 공부법" }]],
  ["toeic", "토익", /토익|toeic/i, [{ id: "BTvw3GAXZWY", len: "11:13", ch: "나미", title: "토익 단기간에 독학으로 900점 넘은 나의 공부법" }]],
  ["sqld", "SQLD", /sqld|sql ?개발자/i, [{ id: "6tDNoprnXc0", len: "8:14", ch: "새라띠", title: "SQLD 자격증 비전공자 공부법" }]],
  ["info", "정보처리기사", /정보처리/, [{ id: "egcXbs4yVek", len: "5:31", ch: "한궈런 찐주셴", title: "정보처리기사 실기 공부법, 비전공자 동차합격" }]],
  ["cpl", "물류관리사", /물류관리사/, [{ id: "f5_UWZWckgY", len: "9:42", ch: "학정역 Hakjeong Station", title: "5개월동안 책으로만 공부한 물류관리사 합격후기" }]],
  ["trade", "무역영어", /무역영어/, [{ id: "5HGs0sHbKGQ", len: "6:53", ch: "오로지합격", title: "무역영어1급 독학 합격 후기" }]],
  ["tax", "전산세무, 전산회계", /전산세무|전산회계/, [{ id: "hJAqbcXO_KI", len: "7:41", ch: "유제로 Uzero", title: "전산세무2급 합격한 공부법" }]],
  ["elec", "전기기사", /전기기사/, [{ id: "MVduYiBemE4", len: "7:42", ch: "평화 [취준생 일기장]", title: "비전공자가 준비했던 전기기사 필기 실기 공부법" }]],
  ["mech", "일반기계기사", /일반기계/, [{ id: "AEgL3iYDVRA", len: "7:56", ch: "해커스자격증", title: "일반기계기사 준비가 처음이라면 꼭 봐야 할 영상" }]],
  ["safe", "산업안전기사", /산업안전/, [{ id: "ac87JsuvnYg", len: "8:30", ch: "모니 MONY", title: "2026 산업안전기사 필기 직장인 벼락치기 합격 비법" }]],
  ["ncs", "공기업 필기 NCS", /ncs|직업기초/i, [{ id: "G4YQ8XDvXFs", len: "8:45", ch: "페로니", title: "공기업 필기 합격자의 NCS 공부법 공개" }]],
];
