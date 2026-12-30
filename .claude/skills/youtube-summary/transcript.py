"""유튜브 자막을 <영상ID>.txt 로 저장한다. 사용법: python transcript.py "영상주소" """
import re
import sys
from pathlib import Path


def video_id(url):
    m = re.search(r"(?:^|[?&]v=|youtu\.be/|/shorts/|/live/|/embed/)([\w-]{11})(?![\w-])", url.strip())
    if not m:
        sys.exit("유튜브 영상 주소가 아닙니다: " + url)
    return m.group(1)


def stamp(seconds):
    s = int(seconds)
    return f"{s // 3600}:{s % 3600 // 60:02}:{s % 60:02}"


def main(url):
    from youtube_transcript_api import YouTubeTranscriptApi

    vid = video_id(url)
    tracks = YouTubeTranscriptApi().list(vid)
    try:
        track = tracks.find_transcript(["ko", "en"])
    except Exception:
        track = next(iter(tracks))  # 한국어·영어가 없으면 첫 번째 자막
    lines = [f"[{stamp(x.start)}] {x.text}" for x in track.fetch()]
    out = Path(f"{vid}.txt")
    out.write_text("\n".join(lines), encoding="utf-8-sig")
    print(f"저장: {out.resolve()} ({track.language_code}, {len(lines)}줄)")


if __name__ == "__main__":
    if sys.argv[1:] == ["--test"]:
        for u in ("dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?si=x", "https://www.youtube.com/watch?t=1&v=dQw4w9WgXcQ",
                  "https://youtube.com/shorts/dQw4w9WgXcQ"):
            assert video_id(u) == "dQw4w9WgXcQ", u
        assert stamp(3725.9) == "1:02:05"
        print("OK")
    elif len(sys.argv) == 2:
        main(sys.argv[1])
    else:
        sys.exit(__doc__)
