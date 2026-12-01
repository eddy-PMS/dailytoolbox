# -*- coding: utf-8 -*-
"""관리자에게 온 새 글 숫자만 받아 _ceo.md 에 한 줄로 알린다 (Studio 스펙 2026-11-27-dtb-admin-d1 2a, 변경 이력 (2) 알림 길 (다)).

- Studio 작업 스케줄러 ServerUsageCollect(매일 09:10)가 이 폴더에서 `python tools/inbox_count.py` 로 돌린다.
- 토큰은 환경 변수 DTB_INGEST_TOKEN(없으면 Windows 사용자 환경 변수). 값은 출력하지 않는다.
- 토큰이 없으면 아무것도 안 쓰고 종료 0. 서버·네트워크 오류면 _ceo.md 그대로, 종료 1.
- 글 내용은 받지도 옮기지도 않는다(숫자 new·newBug·capHit 만).
- 줄: 새 글이 있으면 열린 줄 하나(있으면 그 줄의 숫자만 고침), 0건이면 열린 줄을 `- [x]` 로 닫음.
  종류·칸은 Studio tools/ceo-todo 형식(종류 7개, 기한 칸 없음)에 맞춘다. 제목은 날마다 같아 노션 한 줄로 이어진다.
  --dry 는 받은 숫자와 바꿀 줄만 보여 주고 파일은 안 고친다.
"""
import io
import json
import os
import re
import sys
import urllib.request

URL = os.environ.get('DTB_INBOX_COUNT_URL') or 'https://dailyfreetoolbox.com/api/ingest/inbox-count'   # 바꾸는 건 로컬 시험 때만
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CEO = os.path.join(ROOT, '_ceo.md')
TITLE = '관리자에게 온 새 글 보기'
LINE_RE = re.compile(r'^\s*-\s*\[( |x|X)\]\s*눌러 보기 \| dailytoolbox \| ' + re.escape(TITLE) + r'( \||$)')


def token():
    t = os.environ.get('DTB_INGEST_TOKEN')
    if not t and sys.platform == 'win32':
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as k:
                t = winreg.QueryValueEx(k, 'DTB_INGEST_TOKEN')[0]
        except OSError:
            t = None
    return (t or '').strip()


def fetch(tok):
    req = urllib.request.Request(URL, headers={'x-ingest-token': tok, 'accept': 'application/json', 'user-agent': 'dtb-inbox-count/1'})
    with urllib.request.urlopen(req, timeout=30) as r:
        d = json.load(r)
    if not d.get('ok'):
        raise RuntimeError(d.get('error') or 'not ok')
    return int(d.get('new') or 0), int(d.get('newBug') or 0), bool(d.get('capHit'))


def make_line(new, bug, cap):
    rec = f'새로 {new}건(오류 신고 {bug}건)' + (' (오늘 상한 닿음 — 스팸 의심)' if cap else '')
    return f'- [ ] 눌러 보기 | dailytoolbox | {TITLE} | {rec} · /admin#inbox 에서 보고 상태 바꾸기 | 근거 매일 아침 집계(tools/inbox_count.py)'


def apply(text, new, bug, cap):
    """→ 새 글. 열린 줄 숫자 고치기 / 닫힌 줄 다시 열기 / 없으면 끝에 더하기 / 0건이면 열린 줄 닫기"""
    lines = text.split('\n')
    idx = [i for i, l in enumerate(lines) if LINE_RE.match(l)]
    open_idx = [i for i in idx if re.match(r'^\s*-\s*\[ \]', lines[i])]
    if new > 0:
        line = make_line(new, bug, cap)
        target = open_idx[0] if open_idx else (idx[-1] if idx else None)
        if target is None:
            while lines and lines[-1] == '':
                lines.pop()
            lines += [line, '']
        else:
            lines[target] = line
            for i in open_idx[1:]:          # 같은 열린 줄이 여럿이면 하나만 남긴다
                lines[i] = None
    else:
        for i in open_idx:
            lines[i] = re.sub(r'^(\s*-\s*)\[ \]', r'\1[x]', lines[i], count=1)
    return '\n'.join(l for l in lines if l is not None)


def main():
    for f in (sys.stdout, sys.stderr):   # 작업 스케줄러·cp949 콘솔에서도 한글·— 로 멈추지 않게
        try:
            f.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
    dry = '--dry' in sys.argv
    tok = token()
    if not tok:
        print('DTB_INGEST_TOKEN 없음 — 건너뜀')
        return 0
    try:
        new, bug, cap = fetch(tok)
    except Exception as e:   # 토큰 값은 오류 글에 없다
        print('숫자 받기 실패:', type(e).__name__, str(e)[:120].replace(tok, '***'), file=sys.stderr)
        return 1
    print(f'새로 {new}건 · 오류 신고 {bug}건 · 상한 {"닿음" if cap else "아님"}')
    ceo = sys.argv[sys.argv.index('--ceo') + 1] if '--ceo' in sys.argv else CEO   # --ceo 는 시험용 다른 파일
    old = io.open(ceo, encoding='utf-8').read() if os.path.exists(ceo) else ''
    out = apply(old, new, bug, cap)
    if out == old:
        print('_ceo.md 그대로')
        return 0
    if dry:
        print('(--dry) 바꿀 줄:', make_line(new, bug, cap) if new else '열린 줄 닫기')
        return 0
    io.open(ceo, 'w', encoding='utf-8', newline='').write(out)
    print('_ceo.md 고침')
    return 0


if __name__ == '__main__':
    sys.exit(main())
