#!/usr/bin/env python3
"""국사편찬위원회가 공개한 한능검(심화·기본) 정답·배점으로 answers.js를 다시 만든다. 새 회차가 나오면 실행."""
import json, subprocess, time

API = 'https://www.historyexam.go.kr/api/site/exam/answers'

def get(query=''):
    # 이 사이트는 연결을 가끔 끊어서 curl의 재시도를 쓴다.
    cmd = ['curl', '-fsS', '-m', '12', '--retry', '6', '--retry-all-errors', '--retry-delay', '5', API + query]
    return json.loads(subprocess.run(cmd, check=True, capture_output=True).stdout)

def save():
    with open('answers.js', 'w', encoding='utf-8') as f:
        f.write('// 출처: 국사편찬위원회 한국사능력검정시험(historyexam.go.kr) 공개 정답. 회차: [정답 50자리, 배점 50자리]\n')
        f.write('const ANSWERS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write("if (typeof module !== 'undefined') module.exports = ANSWERS;\n")

# 이미 받은 회차는 다시 받지 않는다. 중간에 끊기면 다시 실행하면 이어진다.
try:
    out = json.loads(open('answers.js', encoding='utf-8').read().split('const ANSWERS = ')[1].split(';\n')[0])
except FileNotFoundError:
    out = {'심화': {}, '기본': {}}
skipped, failed = [], []
for round_ in get()['rounds']:
    for kind in round_['kinds']:
        level = kind['examKndNm']
        if level not in out or round_['odrNo'] in out[level]:
            continue
        try:
            items = sorted(get(f"?odrId={round_['odrId']}&examKndCd={kind['examKndCd']}")['items'], key=lambda x: x['qitemNo'])
        except subprocess.CalledProcessError:
            failed.append((round_['odrNo'], level))
            continue
        answers, scores = [str(x['answer']) for x in items], [str(x['score']) for x in items]
        ok = ([x['qitemNo'] for x in items] == list(range(1, 51))
              and all(len(a) == 1 and a in '12345' for a in answers)
              and all(s in '123' for s in scores) and sum(map(int, scores)) == 100)
        if ok:
            out[level][round_['odrNo']] = [''.join(answers), ''.join(scores)]
            save()
        else:
            skipped.append((round_['odrNo'], level, sorted(set(answers)), sum(int(s) for s in scores if s.isdigit())))
        time.sleep(1)

save()
print({k: len(v) for k, v in out.items()}, 'skipped:', skipped, 'failed:', failed)
