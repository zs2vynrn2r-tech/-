// JSON → book.html (template look of 「통계학 중간고사 대비」)
const fs = require('fs');
const path = require('path');
const katex = require('katex');

const [, , inPath, outPath] = process.argv;
const data = JSON.parse(fs.readFileSync(inPath, 'utf8'));
const katexCss = fs.readFileSync(path.join(__dirname, 'node_modules/katex/dist/katex.min.css'), 'utf8')
  .replace(/url\(fonts\//g, 'url(file://' + path.join(__dirname, 'node_modules/katex/dist/fonts/'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function md(s) {
  if (s == null) return '';
  s = String(s).replace(/\*\*([\s\S]+?)\*\*/g, '\u0001$1\u0002');
  const parts = [];
  let i = 0, out = '';
  // split math
  const re = /\$([^$]+)\$/g; let m, last = 0;
  while ((m = re.exec(s))) {
    out += inline(s.slice(last, m.index));
    try { out += katex.renderToString(m[1], { throwOnError: false, output: 'html' }); }
    catch (e) { out += esc(m[0]); }
    last = re.lastIndex;
  }
  out += inline(s.slice(last));
  return out.replace(/\u0001/g, '<b>').replace(/\u0002/g, '</b>');
}
function inline(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
}
const dots = lv => { lv = Math.max(1, Math.min(3, +lv || 1)); return '<span class="dots">' + '●'.repeat(lv) + '<i>' + '●'.repeat(3 - lv) + '</i></span>'; };
const pad = n => String(n).padStart(2, '0');

let html = '';
const meta = data.meta || {};
// cover
html += `<section class="cover page-cover">
  <div class="kicker">Final</div>
  <h1>통계학<br><span>${esc(meta.title2 || '기말고사 대비')}</span></h1>
  <div class="sub">2026-2학기 · 김동진 교수님</div>
  <div class="coverinfo">
    <div><b>범위</b><span>${md(meta.range || '7~10장 (기말 범위 7~13장 중 1차분 · 12장 제외)')}</span></div>
    <div><b>형식</b><span>${md(meta.format || '용어 적기 · OX · 계산 · 표값은 문제에 제시')}</span></div>
    <div><b>시험</b><span>${md(meta.exam || '16주차 화요일 저녁 예정 · 다음 주 화요일 재공지')}</span></div>
    <div><b>근거</b><span>${md(meta.basis || '판서 노트 10/27~11/19 · 11/24 수업분은 녹음 업로드 후 보강')}</span></div>
  </div>
</section>`;

// contents
html += `<section class="contents"><div class="kicker">Contents</div>`;
for (const u of data.units) {
  html += `<div class="tocu"><div class="tocn">${u.no}</div><div class="tocb"><div class="toct"><b>${esc(u.title)}</b></div>`;
  for (const b of u.blocks) html += `<div class="tocrow"><span class="bid">${esc(b.id)}</span>${esc(b.title)}</div>`;
  html += `</div></div>`;
}
html += `</section>`;

for (const u of data.units) {
  const pg = 'u' + u.no;
  let nT = 0, nO = 0, nC = 0;
  u.blocks.forEach(b => { nT += (b.terms || []).length; nO += (b.ox || []).length; nC += (b.calc || []).length; });
  html += `<section class="unit" style="page:${pg}">
    <div class="kicker">Unit</div><div class="bignum">${u.no}</div><h2>${esc(u.title)}</h2>
    <div class="src">${md(u.source || '')}</div>
    <div class="ublocks">${u.blocks.map(b => `<div class="ub"><div class="ubid">${esc(b.id)}</div><div class="ubt"><b>${esc(b.title)}</b></div><div class="ubk">${md(b.keywords || '')}</div></div>`).join('')}</div>
    <div class="ucount">용어 ${nT} · OX ${nO} · 계산 ${nC} · 모두 ${nT + nO + nC}문제</div>
  </section>`;
  for (const b of u.blocks) {
    let n = 0;
    const T = (b.terms || []).map(x => ({ ...x, n: ++n }));
    const O = (b.ox || []).map(x => ({ ...x, n: ++n }));
    const C = (b.calc || []).map(x => ({ ...x, n: ++n }));
    html += `<section class="block" style="page:${pg}">
      <h3><span class="bn">${esc(b.id)}</span> ${esc(b.title)}</h3>
      <div class="cap">Frame · 왜 필요한가</div>
      <table class="frame">${(b.frame || []).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${md(v)}</td></tr>`).join('')}</table>
      <div class="cap">List · 정의와 식</div>
      <table class="list">${(b.list || []).map(([l, k, v]) => `<tr><th>${esc(l)} ${esc(k)}</th><td>${md(v)}</td></tr>`).join('')}</table>
    </section>`;
    html += `<section class="probs" style="page:${pg}">
      <div class="cap">Term Check · 설명에 맞는 용어 적기</div>
      <table class="grid"><thead><tr><th class="c-no">No.</th><th class="c-lv">난이도</th><th>설명</th><th class="c-l">L</th><th class="c-ans">용어</th></tr></thead><tbody>
      ${T.map(x => `<tr><td class="c-no">${pad(x.n)}</td><td>${dots(x.lv)}</td><td>${md(x.q)}</td><td class="c-l">${esc(x.L || '')}</td><td class="c-ans"></td></tr>`).join('')}</tbody></table>
      <div class="cap">Problems · OX</div>
      <table class="grid"><thead><tr><th class="c-no">No.</th><th class="c-lv">난이도</th><th>문장</th><th class="c-l">L</th><th class="c-ox">O / X</th></tr></thead><tbody>
      ${O.map(x => `<tr><td class="c-no">${pad(x.n)}</td><td>${dots(x.lv)}</td><td>${md(x.q)}</td><td class="c-l">${esc(x.L || '')}</td><td class="c-ox">O&nbsp;&nbsp;X</td></tr>`).join('')}</tbody></table>
    </section>`;
    html += `<section class="calc" style="page:${pg}"><div class="cap">계산 · 소수 넷째 자리</div>
      ${C.map(x => `<div class="cq"><div class="cqh"><b>${pad(x.n)}</b> ${dots(x.lv)} <span class="lref">[${esc(x.L || '')}]</span></div><div class="cqt">${md(x.q)}</div><div class="space"></div></div>`).join('')}
    </section>`;
    html += `<section class="ans" style="page:${pg}"><h4>정답 · 해설</h4><div class="cap">Block ${esc(b.id)} · ${esc(b.title)}</div>
      <table class="grid ansg"><thead><tr><th class="c-no">No.</th><th class="c-a">답</th><th>왜</th><th class="c-l">L</th></tr></thead><tbody>
      ${T.map(x => `<tr><td class="c-no">${pad(x.n)}</td><td class="c-a"><b>${md(x.a)}</b></td><td></td><td class="c-l">${esc(x.L || '')}</td></tr>`).join('')}
      ${O.map(x => `<tr><td class="c-no">${pad(x.n)}</td><td class="c-a"><b>${md(x.a)}</b></td><td>${md(x.why)}</td><td class="c-l">${esc(x.L || '')}</td></tr>`).join('')}
      ${C.map(x => `<tr><td class="c-no">${pad(x.n)}</td><td class="c-a"><b>${md(x.a)}</b></td><td>${md(x.why)}</td><td class="c-l">${esc(x.L || '')}</td></tr>`).join('')}
      </tbody></table></section>`;
  }
}

if (data.ztable) {
  const erf = x => { const t = 1/(1+0.3275911*x); const y = 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return y; };
  const A = z => 0.5*erf(z/Math.SQRT2);
  let rows = '';
  for (let r = 0; r <= 30; r++) { const z0 = r/10; rows += '<tr><th>'+z0.toFixed(1)+'</th>'; for (let c = 0; c < 10; c++) rows += '<td>'+A(z0+c/100).toFixed(4).slice(1)+'</td>'; rows += '</tr>'; }
  rows += '<tr><th>4.0</th><td>.49997</td>'+'<td></td>'.repeat(9)+'</tr>';
  html += `<section class="zt"><h3><span class="bn">부록</span> 표준정규분포표</h3><div class="cap">${md("$P(0\\le Z\\le z)$ · 교재 235쪽 표 7-1 (부표 D, 판서 P.600) 과 같은 형식 · 행 = 소수 첫째 자리, 열 = 둘째 자리")}</div>` +
   `<table class="ztab"><thead><tr><th>z</th>${[...Array(10)].map((_,c)=>'<th>.0'+c+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table>
   <div class="cap">자주 쓰는 값 — 0.45 → 1.645 (0.4495 와 0.4505 의 가운데) · 0.475 → 1.96 · 0.49 → 2.33 · 0.495 → 2.575 (보통 2.58) · 0.40 → 1.28 (0.3997)</div></section>`;
}

const unitPages = data.units.map(u => `@page u${u.no} { @bottom-right { content: "${u.no}장 · ${u.title}"; } }`).join('\n');

const css = `
${katexCss}
@page { size: A4; margin: 16mm 17mm 18mm 17mm;
  @bottom-left { content: counter(page); font: 300 8pt 'Noto Sans KR'; color:#aaa; }
  @bottom-right { font: 400 9pt 'Noto Sans KR'; color:#666; } }
${unitPages}
:root { --g:#1d6b4c; --g2:#2f8a63; --ink:#111; --mut:#646464; --line:#d6d6d6; --head:#ebebeb; }
* { box-sizing: border-box; }
body { margin:0; font-family:'Noto Sans KR',sans-serif; color:var(--ink); font-size:9.3pt; line-height:1.72; background:#fff; }
.katex { font-size:1.02em; }
section { break-before: page; }
section.cover { break-before: auto; height: 250mm; display:flex; flex-direction:column; overflow:hidden; }
.kicker { font-size:8pt; color:var(--mut); letter-spacing:.02em; margin-bottom:6mm; }
.cover .kicker { margin-top:40mm; }
.cover h1 { font-size:34pt; line-height:1.18; margin:0; font-weight:700; }
.cover h1 span { color:var(--g); font-weight:400; }
.cover .sub { font-size:8.5pt; color:var(--mut); margin-top:6mm; }
.coverinfo { margin-top:auto; font-size:8.5pt; }
.coverinfo div { margin:2mm 0; display:flex; gap:8mm; } .coverinfo b { color:var(--g); width:10mm; }
.contents .kicker { font-size:15pt; color:var(--ink); margin:4mm 0 10mm; }
.tocu { display:flex; gap:6mm; margin-bottom:7mm; } .tocn { font-size:20pt; font-weight:300; color:var(--g); width:10mm; line-height:1; }
.toct { font-size:10.5pt; margin-bottom:1.5mm; } .tocrow { font-size:8.5pt; color:#333; } .bid { color:var(--g); display:inline-block; width:12mm; font-weight:700; }
.unit .kicker { margin-top:28mm; }
.bignum { font-size:96pt; font-weight:300; color:var(--g); line-height:1; }
.unit h2 { font-size:21pt; margin:4mm 0 1mm; } .unit .src { font-size:8pt; color:var(--mut); margin-bottom:12mm; }
.ub { display:grid; grid-template-columns:14mm 52mm 1fr; border-top:1px solid var(--line); padding:4mm 0; font-size:8.5pt; }
.ubid { color:var(--g); font-weight:700; } .ubk { color:#444; }
.ucount { border-top:1px solid var(--line); padding-top:3mm; font-size:8pt; color:var(--mut); }
h3 { font-size:15pt; font-weight:700; margin:0 0 6mm; padding-bottom:3mm; border-bottom:1.3px solid #222; }
h3 .bn { color:var(--g); font-weight:300; font-size:18pt; margin-right:2mm; }
.cap { font-size:7.5pt; color:var(--mut); margin:6mm 0 2mm; }
table { border-collapse:collapse; width:100%; }
.frame th { color:var(--g); text-align:left; width:20mm; font-size:8.3pt; vertical-align:top; padding:1.6mm 0; }
.frame td { padding:1.6mm 0; }
.list th { color:var(--g); text-align:left; width:22mm; font-size:8.3pt; vertical-align:top; padding:2mm 0; white-space:nowrap; }
.list td { border-left:1px solid var(--line); padding:2mm 0 2mm 5mm; }
.list tr { break-inside: avoid; }
.grid thead th { background:var(--head); font-weight:400; font-size:7.8pt; color:#444; text-align:left; padding:2.2mm 2mm; border-top:1.3px solid #222; }
.grid td { border-bottom:1px solid var(--line); padding:2.6mm 2mm; vertical-align:middle; font-size:8.8pt; }
.grid tr { break-inside: avoid; } .grid tbody tr:last-child td { border-bottom:1.3px solid #222; }
.c-no { width:11mm; font-weight:700; } .c-lv { width:14mm; } .c-l { width:16mm; color:var(--g); font-size:7.8pt; text-align:center; }
.c-ans { width:36mm; border-left:1px solid var(--line); } .c-ox { width:16mm; text-align:center; color:#555; } .c-a { width:34mm; }
td.c-no { font-weight:700; }
.dots { color:var(--g); letter-spacing:1px; font-size:8pt; } .dots i { color:#cfcfcf; font-style:normal; }
.cq { break-inside: avoid; margin-bottom:5mm; } .cqh { font-size:9pt; margin-bottom:1mm; } .cqh b { font-size:10.5pt; margin-right:2mm; }
.lref { color:var(--g); font-size:7.8pt; } .cqt { margin-bottom:2mm; }
.space { height:38mm; border:1px solid var(--line); border-radius:1mm; background:#fcfcfc; }
.ztab { font-size:7.8pt; line-height:1.35; } .ztab th, .ztab td { border-bottom:1px solid var(--line); padding:0.7mm 1mm; text-align:center; } .ztab thead th { background:var(--head); border-top:1.3px solid #222; font-weight:400; } .ztab tbody th { color:var(--g); }
.ans h4 { font-size:14pt; margin:0 0 1mm; }
.ansg td { font-size:8.4pt; line-height:1.65; }
`;

const doc = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>통계학 기말고사 대비</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;700&display=block">
<style>${css}</style></head><body>${html}</body></html>`;
fs.writeFileSync(outPath, doc);
console.log('wrote', outPath, doc.length);
