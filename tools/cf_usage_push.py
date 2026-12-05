# dailytoolbox 관리자 페이지(2b)에 Cloudflare 숫자·쪽 열림 수 넣기 — 하루 1번
# 스펙: _specs/2026-11-27-dtb-admin-d1.md 변경 이력 (5) 4·5, (6)
# 사용: python tools/cf_usage_push.py [YYYY-MM-DD] [--dry]
#   기본 날짜 = 어제(UTC). --dry 는 보낼 JSON 만 출력하고 보내지 않는다.
# 읽는 것(읽기 전용, 돈 드는 조회 없음):
#   - Cloudflare GraphQL: Workers 요청·D1 읽은/쓴 행·KV 쓰기 → kind cf_req·cf_d1_read·cf_d1_write·cf_kv_write (key all)
#   - Analytics Engine SQL(데이터셋 dtb_pageviews, 워커 /api/pv 가 씀): 쪽 열림 합 → cf_pv(key all)·cf_pv_page(key 쪽 경로)
#     + 직전 사이트 도메인(blob2, 밖에서 들어온 것만) 상위 MAX_SRC → cf_src(key 도메인)
# 보내는 곳: POST https://dailyfreetoolbox.com/api/ingest/stats (x-ingest-token)
# 토큰: DTB_CF_TOKEN(읽기)·DTB_INGEST_TOKEN(넣기) — 환경 변수, 없으면 Windows 사용자 환경 변수. 값은 출력하지 않는다.
# Analytics Engine 이 401·403 이면 그 자리에서 멈춘다(토큰에 권한 하나 더 필요 — 리포트에 적을 일).
import json, os, sys, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

API = 'https://api.cloudflare.com/client/v4'
INGEST_URL = 'https://dailyfreetoolbox.com/api/ingest/stats'
DATASET = 'dtb_pageviews'
MAX_PAGES = 600   # 하루 넣기 1,000줄 안(Growth 넣기 몫과 함께)
MAX_SRC = 30


def env_token(name):
    t = os.environ.get(name)
    if not t and sys.platform == 'win32':
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as k:
                t = winreg.QueryValueEx(k, name)[0]
        except OSError:
            t = None
    return t


def call(tok, path, body=None, raw=None):
    data = raw.encode() if raw is not None else (json.dumps(body).encode() if body else None)
    req = urllib.request.Request(API + path, data=data, headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json' if raw is None else 'text/plain'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))


def gql(tok, acct, query, var):
    j = call(tok, '/graphql', {'query': query, 'variables': dict(var, t=acct)})
    if j.get('errors'):
        raise RuntimeError(str(j['errors'])[:200])
    return j['data']['viewer']['accounts'][0]


def usage(tok, acct, day):
    start = day + 'T00:00:00Z'
    end = (datetime.fromisoformat(day) + timedelta(days=1)).strftime('%Y-%m-%dT00:00:00Z')
    got, errs = {}, []
    try:
        a = gql(tok, acct, 'query($t:String!,$s:Time!,$e:Time!){viewer{accounts(filter:{accountTag:$t}){'
                'workersInvocationsAdaptive(limit:1000,filter:{datetime_geq:$s,datetime_lt:$e}){sum{requests}}}}}', {'s': start, 'e': end})
        got['cf_req'] = sum(r['sum']['requests'] for r in a['workersInvocationsAdaptive'])
    except Exception as e:
        errs.append('Workers: ' + str(e))
    try:
        a = gql(tok, acct, 'query($t:String!,$s:Date!,$e:Date!){viewer{accounts(filter:{accountTag:$t}){'
                'd1AnalyticsAdaptiveGroups(limit:1000,filter:{date_geq:$s,date_leq:$e}){sum{rowsRead rowsWritten}}}}}', {'s': day, 'e': day})
        rows = a['d1AnalyticsAdaptiveGroups']
        got['cf_d1_read'] = sum(r['sum']['rowsRead'] for r in rows)
        got['cf_d1_write'] = sum(r['sum']['rowsWritten'] for r in rows)
    except Exception as e:
        errs.append('D1: ' + str(e))
    try:
        a = gql(tok, acct, 'query($t:String!,$s:Date!,$e:Date!){viewer{accounts(filter:{accountTag:$t}){'
                'kvOperationsAdaptiveGroups(limit:1000,filter:{date_geq:$s,date_leq:$e}){sum{requests} dimensions{actionType}}}}}', {'s': day, 'e': day})
        got['cf_kv_write'] = sum(r['sum']['requests'] for r in a['kvOperationsAdaptiveGroups'] if r['dimensions']['actionType'] == 'write')
    except Exception as e:
        errs.append('KV: ' + str(e))
    return got, errs


def pageviews(tok, acct, day, col='blob1', limit=MAX_PAGES):
    nxt = (datetime.fromisoformat(day) + timedelta(days=1)).strftime('%Y-%m-%d')
    sql = (f"SELECT {col} AS path, SUM(_sample_interval) AS n FROM {DATASET} "
           f"WHERE timestamp >= toDateTime('{day} 00:00:00') AND timestamp < toDateTime('{nxt} 00:00:00') AND {col} != '' "
           f"GROUP BY path ORDER BY n DESC LIMIT {limit} FORMAT JSON")
    try:
        j = call(tok, f'/accounts/{acct}/analytics_engine/sql', raw=sql)
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            print(f'Analytics Engine 읽기 거부({e.code}) — DTB_CF_TOKEN 에 Account Analytics Read 권한이 필요해요. 멈춤.', file=sys.stderr)
            sys.exit(2)
        body = e.read().decode('utf-8', 'replace')[:200]
        if 'not found' in body.lower() or 'unknown table' in body.lower():
            return []   # 데이터셋이 아직 없음(첫 점이 쓰이기 전)
        raise RuntimeError(f'AE {e.code}: {body}')
    return [(r['path'], int(float(r['n']))) for r in j.get('data', []) if r.get('path')]


def main():
    sys.stdout.reconfigure(encoding='utf-8'); sys.stderr.reconfigure(encoding='utf-8')
    dry = '--dry' in sys.argv
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    day = args[0] if args else (datetime.now(timezone.utc) - timedelta(days=1)).strftime('%Y-%m-%d')
    tok = env_token('DTB_CF_TOKEN')
    if not tok:
        print('DTB_CF_TOKEN 없음', file=sys.stderr); sys.exit(1)
    accts = call(tok, '/accounts').get('result') or []
    if not accts:
        print('계정을 읽지 못함(토큰 권한 확인)', file=sys.stderr); sys.exit(1)
    acct = accts[0]['id']
    got, errs = usage(tok, acct, day)
    for e in errs:
        print('일부 못 읽음 — ' + e[:200], file=sys.stderr)
    pv = pageviews(tok, acct, day)
    src = pageviews(tok, acct, day, 'blob2', MAX_SRC)
    daily = [{'day': day, 'kind': k, 'key': 'all', 'value': int(v)} for k, v in got.items()]
    daily.append({'day': day, 'kind': 'cf_pv', 'key': 'all', 'value': sum(n for _, n in pv)})
    daily += [{'day': day, 'kind': 'cf_pv_page', 'key': p[:200], 'value': n} for p, n in pv]
    daily += [{'day': day, 'kind': 'cf_src', 'key': h[:100], 'value': n} for h, n in src]
    body = {'asof': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'source': 'dtb/tools/cf_usage_push.py', 'daily': daily, 'top': []}
    if dry:
        print(json.dumps(body, ensure_ascii=False, indent=1)); return
    itok = env_token('DTB_INGEST_TOKEN')
    if not itok:
        print('DTB_INGEST_TOKEN 없음 — 보내지 않음', file=sys.stderr); sys.exit(1)
    req = urllib.request.Request(INGEST_URL, data=json.dumps(body).encode(), headers={'x-ingest-token': itok, 'Content-Type': 'application/json', 'User-Agent': 'dtb-cf-usage-push'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            j = json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print(f'넣기 실패 {e.code}: ' + e.read().decode('utf-8', 'replace')[:200], file=sys.stderr); sys.exit(1)
    print(f"넣음 {day}: {j.get('rows')}줄 (쪽 열림 {daily[len(got)]['value']:,} · 쪽 {len(pv)}개 · 유입 도메인 {len(src)}개)")


if __name__ == '__main__':
    main()
