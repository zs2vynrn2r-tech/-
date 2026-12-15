// summary JSON -> one-file HTML (terms + formulas cheat sheet)
const fs = require('fs');
const path = require('path');
const katex = require('katex');
const [, , inPath, outPath] = process.argv;
const data = JSON.parse(fs.readFileSync(inPath, 'utf8'));
const katexCss = fs.readFileSync(path.join(__dirname, 'node_modules/katex/dist/katex.min.css'), 'utf8')
  .replace(/url\(fonts\//g, 'url(file://' + path.join(__dirname, 'node_modules/katex/dist/fonts/'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(t) { return esc(t).replace(/\n/g, '<br>'); }
let errors = 0;
function md(s, display) {
  if (s == null) return '';
  s = String(s);
  let out = '', last = 0, m;
  const re = /\$\$([^$]+)\$\$|\$([^$]+)\$/g;
  while ((m = re.exec(s))) {
    out += inline(s.slice(last, m.index));
    const tex = m[1] || m[2];
    try { out += katex.renderToString(tex, { throwOnError: true, displayMode: !!m[1], output: 'html' }); }
    catch (e) { errors++; console.error('KATEX', tex, e.message); out += esc(m[0]); }
    last = re.lastIndex;
  }
  out += inline(s.slice(last));
  return out.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');
}
const meta = data.meta;
let h = meta.compact ? `<section class="mini"><div class="kicker">Final · 시험 직전 60분</div><h1>통계학 <span>${esc(meta.title)}</span></h1>
<div class="info">${meta.info.map(([k, v]) => `<div><b>${esc(k)}</b><span>${md(v)}</span></div>`).join('')}</div></section>` : `<section class="cover"><div class="kicker">Final · Summary</div>
<h1>통계학<br><span>${esc(meta.title)}</span></h1>
<div class="sub">2026-2학기 · 김동진 교수님</div>
<div class="info">${meta.info.map(([k, v]) => `<div><b>${esc(k)}</b><span>${md(v)}</span></div>`).join('')}</div>
<div class="toc">${data.chapters.map(c => `<div><span class="n">${esc(c.no)}</span>${esc(c.title)}</div>`).join('')}</div>
</section>`;
for (const c of data.chapters) {
  h += `<section class="ch${c.nb ? ' nb' : ''}"><div class="chead"><span class="n">${esc(c.no)}</span><h2>${esc(c.title)}</h2></div>`;
  if (c.range) h += `<div class="range">${md(c.range)}</div>`;
  for (const part of c.parts) {
    if (part.kind === 'terms') {
      h += `<h3>${md(part.title || '용어')}</h3><table class="t"><thead><tr><th>용어</th><th>뜻</th></tr></thead><tbody>`;
      for (const [a, b] of part.rows) h += `<tr><td class="k">${md(a)}</td><td>${md(b)}</td></tr>`;
      h += `</tbody></table>`;
    } else if (part.kind === 'formulas') {
      h += `<h3>${md(part.title || '공식')}</h3><table class="f"><thead><tr><th>이름</th><th>공식</th><th>언제 쓰나</th></tr></thead><tbody>`;
      for (const [a, b, w] of part.rows) h += `<tr><td class="k">${md(a)}</td><td class="fx">${md(b)}</td><td class="w">${md(w)}</td></tr>`;
      h += `</tbody></table>`;
    } else if (part.kind === 'note') {
      h += `<div class="note${part.hot ? ' hot' : ''}"><b>${md(part.title)}</b>${part.rows.map(r => `<div>${md(r)}</div>`).join('')}</div>`;
    } else if (part.kind === 'table') {
      h += `<h3>${md(part.title)}</h3><table class="t"><thead><tr>${part.head.map(x => `<th>${md(x)}</th>`).join('')}</tr></thead><tbody>`;
      for (const r of part.rows) h += `<tr>${r.map((x, i) => `<td${i === 0 ? ' class="k"' : ''}>${md(x)}</td>`).join('')}</tr>`;
      h += `</tbody></table>`;
    }
  }
  h += `</section>`;
}
const css2 = meta.compact ? `
body { font-size:7.9pt; line-height:1.5; }
.mini h1 { font-size:20pt; margin:0 0 2mm; } .mini h1 span { color:var(--g); font-weight:400; font-size:15pt; }
.mini .info { margin-top:3mm; padding-top:2mm; font-size:7.9pt; } .mini .kicker { margin-bottom:2mm; }
.ch { page-break-before:auto; margin-top:7mm; } .ch.nb { page-break-before:always; }
.chead .n { font-size:18pt; } .chead h2 { font-size:12pt; }
h3 { font-size:8.8pt; margin:3mm 0 1mm; } td, thead th { padding:1mm 1.6mm; } thead th { font-size:7pt; }
td.k { width:25mm; } td.fx { width:70mm; } .note { padding:2mm 3.5mm; margin:3mm 0; font-size:7.9pt; }
.note.hot { border-left-color:#b4451f; background:#fbf3ef; } .note.hot b { color:#b4451f; }
h3 { break-after:avoid; } .note { break-inside:avoid; }
` : '';
const css = `
@page { size:A4; margin:15mm 14mm 16mm; @bottom-left { content: counter(page); font: 300 8pt 'Noto Sans KR'; color:#aaa; } }
:root { --g:#1d6b4c; --ink:#111; --mut:#646464; --line:#d6d6d6; --head:#ebebeb; }
body { margin:0; font-family:'Noto Sans KR',sans-serif; color:var(--ink); font-size:8.8pt; line-height:1.6; }
.kicker { font-size:8pt; color:var(--mut); margin-bottom:6mm; }
.cover { page-break-after:always; padding-top:40mm; }
.cover h1 { font-size:34pt; line-height:1.2; margin:0; font-weight:700; } .cover h1 span { color:var(--g); font-weight:400; font-size:24pt; }
.cover .sub { font-size:8.5pt; color:var(--mut); margin-top:6mm; }
.info { margin-top:18mm; border-top:1px solid var(--line); padding-top:5mm; font-size:8.6pt; }
.info div { display:flex; gap:6mm; margin:2mm 0; } .info b { color:var(--g); width:14mm; flex:none; }
.toc { margin-top:14mm; font-size:10pt; } .toc div { margin:1.5mm 0; } .toc .n { color:var(--g); font-weight:700; display:inline-block; width:14mm; }
.ch { page-break-before:always; } .ch:first-of-type { page-break-before:auto; }
.chead { display:flex; align-items:baseline; gap:4mm; border-bottom:1.5px solid #222; padding-bottom:2mm; }
.chead .n { font-size:26pt; font-weight:300; color:var(--g); line-height:1; } .chead h2 { font-size:15pt; margin:0; }
.range { font-size:7.8pt; color:var(--mut); margin:1.5mm 0 3mm; }
h3 { font-size:10pt; color:var(--g); margin:5mm 0 1.5mm; }
table { width:100%; border-collapse:collapse; page-break-inside:auto; } tr { page-break-inside:avoid; }
thead th { background:var(--head); font-weight:400; font-size:7.6pt; color:#444; text-align:left; padding:1.6mm 2mm; border-top:1.2px solid #222; }
td { border-bottom:1px solid var(--line); padding:1.6mm 2mm; vertical-align:top; }
td.k { font-weight:700; width:27mm; } table.f td.k { width:24mm; } td.fx { width:72mm; } td.w { color:#333; }
.note { border-left:3px solid var(--g); background:#f4f8f6; padding:2.5mm 4mm; margin:4mm 0; font-size:8.5pt; }
.note b { display:block; color:var(--g); margin-bottom:1mm; } .note div { margin:.6mm 0; }
.katex { font-size:1.02em; }
`;
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${esc(meta.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;700&display=block" rel="stylesheet">
<style>${katexCss}</style><style>${css}${css2}</style></head><body>${h}</body></html>`;
fs.writeFileSync(outPath, html);
console.log('wrote', outPath, html.length, 'katex errors', errors);
