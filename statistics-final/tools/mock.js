// mock JSON → html (template look of 「통계학 모의고사」)
const fs = require('fs');
const path = require('path');
const katex = require('katex');
const [, , inPath, outPath] = process.argv;
const data = JSON.parse(fs.readFileSync(inPath, 'utf8'));
const katexCss = fs.readFileSync(path.join(__dirname, 'node_modules/katex/dist/katex.min.css'), 'utf8')
  .replace(/url\(fonts\//g, 'url(file://' + path.join(__dirname, 'node_modules/katex/dist/fonts/'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
function md(s) { s = String(s ?? ''); let out = '', last = 0, m; const re = /\$([^$]+)\$/g;
  while ((m = re.exec(s))) { out += inline(s.slice(last, m.index)); out += katex.renderToString(m[1], { throwOnError: false }); last = re.lastIndex; }
  return out + inline(s.slice(last)); }
const pad = n => String(n).padStart(2, '0');
const meta = data.meta || {};
let html = `<section class="cover"><div class="kicker">Mock Test</div><h1>통계학<br><span>모의고사 · ${data.chapter||"7장"}</span></h1>
<div class="sub">2026-2학기 · 김동진 교수님</div>
<div class="coverinfo"><div><b>범위</b><span>${md(meta.range)}</span></div><div><b>형식</b><span>${md(meta.format)}</span></div><div><b>시험</b><span>${md(meta.exam)}</span></div></div></section>`;
for (const r of data.rounds) {
  const pg = 'm' + r.no;
  html += `<section class="qs" style="page:${pg}"><h3><span class="bn">M-${r.no}</span> 모의고사 ${r.no}회 · ${r.qs.length}문제</h3>`;
  r.qs.forEach((q, i) => {
    html += `<div class="q q-${q.kind}"><div class="qh"><b>${pad(i + 1)}</b> <span class="tag">${esc(q.tag)}</span></div><div class="qt">${md(q.q)}</div>`;
    if (q.kind === 'term') html += `<div class="fill">용어 : <span></span></div>`;
    else if (q.kind === 'ox') html += `<div class="oxm">O&nbsp;&nbsp;&nbsp;X</div>`;
    else html += `<div class="space"></div>`;
    html += `</div>`;
  });
  html += `</section><section class="ans" style="page:${pg}"><h3>모의고사 ${r.no}회 정답 · 해설</h3><div class="cap">M-${r.no}</div>
  <table class="grid"><thead><tr><th class="c-no">No.</th><th class="c-a">답</th><th>왜</th><th class="c-t">절</th></tr></thead><tbody>
  ${r.qs.map((q, i) => `<tr><td class="c-no">${pad(i + 1)}</td><td class="c-a">${md(q.a)}</td><td>${md(q.why)}</td><td class="c-t">${esc(q.tag)}</td></tr>`).join('')}
  </tbody></table></section>`;
}
const pages = data.rounds.map(r => `@page m${r.no} { @bottom-right { content: "M-${r.no}"; } }`).join('\n');
const css = `${katexCss}
@page { size:A4; margin:16mm 17mm 18mm 17mm; @bottom-left { content: counter(page); font:300 8pt 'Noto Sans KR'; color:#aaa; } @bottom-right { font:400 9pt 'Noto Sans KR'; color:#666; } }
${pages}
:root { --g:#1d6b4c; --mut:#646464; --line:#d6d6d6; --head:#ebebeb; }
body { margin:0; font-family:'Noto Sans KR',sans-serif; color:#111; font-size:9.3pt; line-height:1.72; background:#fff; }
section { break-before:page; } section.cover { break-before:auto; height:250mm; display:flex; flex-direction:column; }
.kicker { font-size:8pt; color:var(--mut); margin:40mm 0 6mm; }
.cover h1 { font-size:34pt; line-height:1.18; margin:0; } .cover h1 span { color:var(--g); font-weight:400; }
.sub { font-size:8.5pt; color:var(--mut); margin-top:6mm; }
.coverinfo { margin-top:auto; font-size:8.5pt; } .coverinfo div { display:flex; gap:8mm; margin:2mm 0; } .coverinfo b { color:var(--g); width:10mm; }
h3 { font-size:15pt; margin:0 0 6mm; padding-bottom:3mm; border-bottom:1.3px solid #222; } .bn { color:var(--g); font-weight:300; font-size:18pt; margin-right:2mm; }
.q { break-inside:avoid; margin-bottom:6mm; } .qh b { font-size:10.5pt; } .tag { color:var(--g); font-size:7.8pt; margin-left:1mm; }
.fill { color:var(--mut); font-size:8.5pt; margin:1mm 0 0 3mm; } .fill span { display:inline-block; width:60mm; border-bottom:1px solid #999; }
.oxm { color:#555; margin:1mm 0 0 3mm; } .space { height:36mm; border:1px solid var(--line); border-radius:1mm; background:#fcfcfc; margin-top:2mm; }
.cap { font-size:7.5pt; color:var(--mut); margin:0 0 2mm; }
table { border-collapse:collapse; width:100%; } .grid thead th { background:var(--head); font-weight:400; font-size:7.8pt; color:#444; text-align:left; padding:2mm; border-top:1.3px solid #222; }
.grid td { border-bottom:1px solid var(--line); padding:2.4mm 2mm; font-size:8.5pt; vertical-align:middle; } .grid tr { break-inside:avoid; }
.c-no { width:10mm; font-weight:700; } .c-a { width:40mm; color:var(--g); font-weight:700; text-align:center; } .c-t { width:12mm; color:var(--g); font-size:7.8pt; text-align:center; }
`;
fs.writeFileSync(outPath, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>통계학 모의고사</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;700&display=block"><style>${css}</style></head><body>${html}</body></html>`);
console.log('wrote', outPath);
