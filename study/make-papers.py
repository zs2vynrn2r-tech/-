#!/usr/bin/env python3
"""공식 사이트의 공개 기출 문항 이미지를 회차별 PDF(papers/)로 만든다. 게시는 국사편찬위원회 허락 범위에서만.
PDF는 저장소에 넣지 않는다. 배포 전에 실행하면 없는 것만 만든다. 필요: Pillow, curl."""
import subprocess, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROUNDS = {1: '80 79 78 77 76 75 74 73 72 71 70 69 68 67 66',   # 심화
          3: '79 77 75 73 71 69 67 66 64 63 61 60 58 57 55'}   # 기본. logic.js의 PAPERS와 같아야 한다
MISSING = {(3, '71'): [24]}  # 공식 사이트에 이미지가 없는 문항
W, H, M = 1240, 1754, 40     # A4 150dpi, 두 단
HERE = Path(__file__).parent
OUT, CACHE = HERE / 'papers', HERE / 'papers' / '.img'

def fetch(code, r, n):
    path = CACHE / f'{code}-{r}-{n}.png'
    if not path.exists():
        part = path.with_suffix('.part')
        url = f'https://www.historyexam.go.kr/api/exams/{r}/levels/{code}/qitems/{n}/image'
        subprocess.run(['curl', '-fsS', '-m', '30', '--retry', '10', '--retry-all-errors', '--retry-delay', '3', '-o', str(part), url], check=True)
        with Image.open(part) as im:
            im.verify()
        part.replace(path)
        time.sleep(0.1)
    im = Image.open(path).convert('RGBA')
    return Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB')

def pages(images):
    col = (W - 3 * M) // 2
    out, page, x, y = [], Image.new('RGB', (W, H), 'white'), M, M
    for im in images:
        k = min(1, col / im.width, (H - 2 * M) / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        if y + im.height > H - M:
            if x == M:
                x, y = 2 * M + col, M
            else:
                out.append(page)
                page, x, y = Image.new('RGB', (W, H), 'white'), M, M
        page.paste(im, (x, y))
        y += im.height + M
    return out + [page]

if __name__ == '__main__':
    assert len(pages([Image.new('RGB', (500, 800))] * 5)) == 2
    CACHE.mkdir(parents=True, exist_ok=True)
    failed = []
    with ThreadPoolExecutor(3) as pool:
        for code, rounds in ROUNDS.items():
            for r in rounds.split():
                pdf = OUT / f'{code}-{r}.pdf'
                if pdf.exists():
                    continue
                try:
                    numbers = [n for n in range(1, 51) if n not in MISSING.get((code, r), [])]
                    first, *rest = pages(pool.map(lambda n: fetch(code, r, n), numbers))
                    first.save(pdf.with_suffix('.tmp'), 'PDF', resolution=150, save_all=True, append_images=rest)
                    pdf.with_suffix('.tmp').replace(pdf)
                    print('ok', pdf.name, len(rest) + 1, flush=True)
                except Exception as e:
                    failed.append(pdf.name)
                    print('fail', pdf.name, e, flush=True)
    print('DONE', failed)
