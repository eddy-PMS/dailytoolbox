/* dailyfreetoolbox Worker — 정적 파일은 그대로 서빙하고, /api/* 만 여기서 처리 */


const WC_ID_CHARS = '23456789abcdefghjkmnpqrstuvwxyz';
const SHARE_TTL_DAYS = 30;                       // 공유 데이터 보관 기간. 만든 시점 기준으로 고정, 열거나 플레이해도 연장되지 않음
const SHARE_TTL = 60 * 60 * 24 * SHARE_TTL_DAYS;
// 만료 시각(초 단위 unix time). 이후 모든 put 은 expirationTtl 대신 이 절대 시각을 써서 만료가 밀리지 않게 함
function expiresAtOf(createdAtMs) { return Math.floor(createdAtMs / 1000) + SHARE_TTL; }

// ===== 게임 점수 랭킹 =====
// 게임별 규칙: lower=작을수록 좋은 점수(시간), max=허용 최대, minMs=최소 플레이 시간, msPerPoint=점수당 최소 소요(ms, 조작 방지용 대략치)
//             timeIsScore=점수가 곧 소요 시간인 게임(신고한 점수와 실제 플레이 시간이 맞는지 대조)
const SCORE_GAMES = {
  order: { lower: true,  min: 4000,  max: 600000, minMs: 4000 },             // 숫자 순서 누르기: 1~30 완료 시간(ms)
  '2048': { lower: false, min: 100, max: 300000, minMs: 5000, msPerPoint: 2 }, // 2048: 점수
  reaction: { lower: true, min: 100, max: 1000, minMs: 7000 },               // 반응속도: 5회 평균(ms). 대기 1.5초×5회라 7초 미만은 불가
  'typing-ko': { lower: false, min: 60, max: 1300, minMs: 12000, units: [250, 500] }, // 타자(한글): 타/분. 주간 지정 3문장(약 300~450타), units=입력 타수를 소요시간과 대조
  'typing-en': { lower: false, min: 60, max: 1300, minMs: 12000, units: [230, 330] }, // 타자(영문): 타/분. 주간 지정 3문장(약 260~310타)
  'phone-ko': { lower: false, min: 30, max: 1000, minMs: 6000, units: [100, 190] },  // 핸드폰 타자(한글): 타/분. 문장 5개(약 115~172타), 자판 구분 없음
  'phone-en': { lower: false, min: 30, max: 1000, minMs: 6000, units: [120, 200] },  // 핸드폰 타자(영문): 타/분. 문장 5개(약 135~186타)
  color: { lower: false, min: 1, max: 80, minMs: 3000, msPerPoint: 450 },              // 틀린 색 찾기: 도달 단계 (60초 제한)
  math: { lower: false, min: 1, max: 100, minMs: 58000, maxMs: 75000 },                // 암산 스피드: 60초 정답 수
  'vocab-mid': { lower: false, min: 1, max: 60, minMs: 58000, maxMs: 75000 },          // 영단어 퀴즈(중등): 60초 정답 수
  'vocab-high': { lower: false, min: 1, max: 60, minMs: 58000, maxMs: 75000 },         // 영단어 퀴즈(고등)
  'vocab-toeic': { lower: false, min: 1, max: 60, minMs: 58000, maxMs: 75000 },        // 영단어 퀴즈(토익)
  digit: { lower: false, min: 3, max: 20, minMs: 3000, msPerPoint: 2200 },              // 숫자 외우기(순서): 최대 자릿수
  'digit-rev': { lower: false, min: 3, max: 20, minMs: 3000, msPerPoint: 2200 },        // 숫자 외우기(역순)
  periph: { lower: false, min: 1, max: 60, minMs: 2000, msPerPoint: 1200 },             // 주변시 숫자 읽기: 도달 단계
  mot: { lower: false, min: 1, max: 40, minMs: 6000, msPerPoint: 6000 },                // 점 추적: 도달 단계 (단계당 7초 이상)
  reverse: { lower: false, min: 1, max: 150, minMs: 58000, maxMs: 75000 },              // 반대로 누르기: 60초 정답 수
  gonogo: { lower: false, min: 1, max: 200, minMs: 3000, msPerPoint: 450 },             // 참기 게임: 초록 신호 성공 수
  nono: { lower: false, min: 1, max: 100, minMs: 5000, msPerPoint: 5000 },  // 100레벨 넘게 깨도 랭킹은 100까지              // 네모로직: 도달 레벨 (레벨당 5초 이상)
  water: { lower: false, min: 1, max: 60, minMs: 5000, msPerPoint: 6000 },               // 물 붓기: 도달 레벨 (레벨당 6초 이상)
  block: { lower: false, min: 10, max: 100000, minMs: 5000, msPerPoint: 25 },            // 블록 채우기: 점수
  'mine-easy': { lower: true, min: 1000,  max: 600000,  minMs: 1000,  timeIsScore: true }, // 지뢰찾기 초급(9×9·10): 완료 시간(ms)
  'mine-mid':  { lower: true, min: 8000,  max: 1200000, minMs: 8000,  timeIsScore: true }, // 지뢰찾기 중급(16×16·40)
  'mine-hard': { lower: true, min: 25000, max: 1800000, minMs: 25000, timeIsScore: true }, // 지뢰찾기 고급(16×30·99)
  cps: { lower: false, min: 10, max: 250, minMs: 9500, maxMs: 13000 },                    // CPS 테스트: 10초 동안 누른 횟수 (초당 25회가 상한)
  aim: { lower: true, min: 6000, max: 180000, minMs: 6000, timeIsScore: true }             // 에임 테스트: 과녁 30개를 맞히는 데 걸린 시간(ms). 과녁당 0.2초 미만은 불가
};
const LB_SIZE = 100;
// ===== 광고 배너 이미지 =====
const AD_IMG_MAX = 1024 * 1024;                  // 1MB. 배너 한 장으로는 충분하고 KV 값 한도(25MB)보다 훨씬 작다
const AD_IMG_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];   // SVG 는 스크립트를 담을 수 있어 받지 않는다
function adImageType(b) {
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return 'image/gif';
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}
const BAD_WORDS = ['시발','씨발','씨팔','ㅅㅂ','병신','ㅂㅅ','좆','존나','개새','새끼','니미','엿먹','fuck','shit','bitch','sex','섹스','자지','보지','창녀','걸레'];
const rateMap = new Map(); // ip → [timestamps] (인스턴스 단위, 간이 제한)
function rateOk(ip, limit, windowMs) {
  const now = Date.now(); const arr = (rateMap.get(ip) || []).filter(t => now - t < windowMs);
  if (arr.length >= limit) return false;
  arr.push(now); rateMap.set(ip, arr); if (rateMap.size > 5000) rateMap.clear();
  return true;
}
function weekKey(d = new Date()) { // ISO 주차: YYYY-Www
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil((((t - y0) / 86400000) + 1) / 7)).padStart(2, '0')}`;
}
function cleanName(v) {
  let n = String(v || '').replace(/[<>"'&\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, 8);
  if (n.length < 2) return null;
  const low = n.toLowerCase().replace(/\s/g, '');
  if (BAD_WORDS.some(w => low.includes(w))) return null;
  return n;
}
function better(g, a, b) { return g.lower ? a < b : a > b; }
// ===== 모의고사 의견 =====
const FB_TOOLS = { cs2: { maxQid: 200, std: '2027' }, ss2: { maxQid: 240, std: '2027' }, ipe: { maxQid: 300, std: '2027' }, wp: { maxQid: 180, std: '2027' }, acc2: { maxQid: 90, std: '2026' }, cs1: { maxQid: 180, std: '2027' }, acc1: { maxQid: 150, std: '2026' }, 'tf-skku': { maxQid: 399, std: '2026' } };   // 의견을 받는 도구: 문항 번호 범위, 출제기준 판
const FB_TTL = 60 * 60 * 24 * 400;                         // 400일 뒤 자동 삭제
// 글 안의 이메일·전화번호·주민등록번호·계좌번호 꼴은 저장 전에 가린다(의견·관리자에게 보내기 둘 다, 스펙 2a)
function maskContact(s) {
  return s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '***')
          .replace(/\d{2,}(?:-\d{2,}){2,}/g, m => m.replace(/-/g, '').length >= 10 ? '***' : m)   // 계좌: - 로 이은 숫자 묶음 3개 이상, 합 10자리 이상
          .replace(/(?<![\d-])\d{6}[-\s]?[1-4]\d{6}(?![\d-])/g, '***')                                   // 주민등록번호
          .replace(/\d{10,}/g, '***')                                                  // 계좌: 숫자 10자리 이상 붙음
          .replace(/(\+?82[-.\s]?)?0?1[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g, '***')
          .replace(/\b0\d{1,2}[-.\s)]\d{3,4}[-.\s]\d{4}\b/g, '***');
}
// ===== D1 dtb-main 하루 쓰기 몫 (UTC 날) =====
// Studio 스펙 2026-11-27-dtb-admin-d1 'dtb-main 하루 쓰기 최악 표'와 같은 숫자. A(tf_rank) 몫 32,400 을 더해 합 49,040 ≤ 5만(무료 10만의 50%).
// 변경 이력 (4): '옛 자료 옮기기(한때) 1,600'(12-01 끝남, 0) 을 빼고 자격증 cert_* 1,440(CERT_RANK_DAY 80 × 6시험 × 3줄)을 넣음.
// 다음 D1 기능은 그 표에 줄을 더하고 합 5만을 지킨다. 판단은 읽고 → 쓰기라 동시 요청이 몰리면 조금 넘을 수 있다(표 여유 800).
const D1_DAY_FB_TOOL = 300;      // 모의고사 의견: 도구 하나 하루
const D1_DAY_FB_MOCK = 300;      // 모의고사 의견: 모든 도구 합 하루
const D1_DAY_STATUS = 600;       // 받은 글 상태 바꾸기 행 수
const D1_DAY_SHARE = 1000;       // 밸런스·라인업 공유 만들기 합
const D1_DAY_LB = 500;           // 랭킹 100위 안 제출 저장
const D1_DAY_WC = 4000;          // 월드컵 투표 집계 줄 수
const D1_DAY_INGEST = 1000;      // 숫자 넣기(2b)
const D1_DAY_REPORT = 300;      // 관리자에게 보내기: 사이트 전체 하루(2a)
const D1_DAY_REPORT_PAGE = 30;  // 관리자에게 보내기: 쪽 하나 하루(2a)
const D1_CRON_DELETE = 2000;     // cron 한 번 지우는 줄 합
const D1_CRON_FB_MOVE = 0;       // 옛 KV 의견 옮기기 — 12-01 끝남(0). 0 이면 cron 이 옮기기를 돌지 않는다
const FB_PAGE = { cs2: '/computer-skills-2', ss2: '/social-survey-2', ipe: '/info-engineer', wp: '/word-processor', acc2: '/accounting-2', cs1: '/computer-skills-1', acc1: '/accounting-1', 'tf-civil9': '/civil9-english' };
function fbPageOf(r) { return r.page || FB_PAGE[r.tool] || (/^tf-[a-z]{2,12}$/.test(r.tool || '') ? '/transfer-' + r.tool.slice(3) : ''); }
function isoDayStart(t = new Date()) { return t.toISOString().slice(0, 10) + 'T00:00:00.000Z'; }
function utcDayStartMs(t = new Date()) { return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }
async function dayCount(env, k, day = utcDay()) {
  const r = await env.DB.prepare('SELECT n FROM adm_day WHERE day = ?1 AND k = ?2').bind(day, k).first();
  return r ? r.n : 0;
}
function dayAdd(env, k, n, day = utcDay()) {   // batch 에 끼우는 문장
  return env.DB.prepare('INSERT INTO adm_day (day, k, n) VALUES (?1, ?2, ?3) ON CONFLICT (day, k) DO UPDATE SET n = n + excluded.n').bind(day, k, n);
}
function metaSet(env, k, v) { return env.DB.prepare('INSERT INTO adm_meta (k, v) VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = excluded.v').bind(k, String(v)); }

// ===== 관리자 인증: Cloudflare Access(이메일 일회용 코드) =====
// 스펙 변경 이력 (1) 3 — /admin·/api/admin/* 는 Access 앱 하나로 막고, 워커는 Cf-Access-Jwt-Assertion 을 팀 공개 키로 검증해 허용 메일인지 본다.
// 대시보드 변수(값은 대표가 넣음, 코드·wrangler.jsonc 에 없음): ACCESS_TEAM(예 xxx.cloudflareaccess.com) · ACCESS_AUD(Access 앱 AUD 태그) · ADMIN_EMAIL(허용 메일, 쉼표로 여러 개)
// ACCESS_JWKS 는 로컬 시험용(운영에는 넣지 않음): 있으면 팀 주소 대신 이 공개 키 JSON 을 쓴다.
const ADMIN_HOST = 'dailyfreetoolbox.com';   // workers.dev 주소로는 Access 를 건너뛸 수 있어 관리자 API 는 이 호스트에서만
let accessKeys = null, accessKeysAt = 0;
function b64urlBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function accessJwks(env) {
  if (env.ACCESS_JWKS) return JSON.parse(env.ACCESS_JWKS).keys || [];
  if (accessKeys && Date.now() - accessKeysAt < 3600 * 1000) return accessKeys;
  const r = await fetch(`https://${env.ACCESS_TEAM}/cdn-cgi/access/certs`, { cf: { cacheTtl: 3600 } });
  if (!r.ok) throw new Error('certs ' + r.status);
  accessKeys = (await r.json()).keys || []; accessKeysAt = Date.now();
  return accessKeys;
}
// 통과하면 null, 아니면 오류 응답
async function adminOk(request, env, host) {
  if (!env.ACCESS_AUD || !env.ADMIN_EMAIL || (!env.ACCESS_TEAM && !env.ACCESS_JWKS)) return json({ ok: false, error: 'no_access_config' }, 503);
  if (host !== ADMIN_HOST && !env.ACCESS_JWKS) return json({ ok: false, error: 'forbidden' }, 403);
  const jwt = request.headers.get('cf-access-jwt-assertion') || '';
  const parts = jwt.split('.');
  if (parts.length !== 3) return json({ ok: false, error: 'forbidden' }, 403);
  try {
    const head = JSON.parse(new TextDecoder().decode(b64urlBytes(parts[0])));
    const body = JSON.parse(new TextDecoder().decode(b64urlBytes(parts[1])));
    if (head.alg !== 'RS256') throw new Error('alg');
    const jwk = (await accessJwks(env)).find(k => k.kid === head.kid);
    if (!jwk) throw new Error('kid');
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const good = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    if (!good) throw new Error('sig');
    const now = Math.floor(Date.now() / 1000);
    if (!body.exp || body.exp < now || (body.nbf && body.nbf > now + 60)) throw new Error('exp');
    const aud = Array.isArray(body.aud) ? body.aud : [body.aud];
    if (!aud.includes(env.ACCESS_AUD)) throw new Error('aud');
    if (env.ACCESS_TEAM && body.iss !== `https://${env.ACCESS_TEAM}`) throw new Error('iss');
    const allow = String(env.ADMIN_EMAIL).toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    if (!allow.includes(String(body.email || '').toLowerCase())) throw new Error('email');
  } catch (e) {
    console.error('adm_auth', e && e.message);   // 메일·토큰 값은 남기지 않는다
    return json({ ok: false, error: 'forbidden' }, 403);
  }
  return null;
}
// CSV 칸: 수식으로 읽히는 첫 글자 앞에 ' , 따옴표로 감쌈
function csvCell(v) {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
function kstStamp(iso) {
  const t = new Date(new Date(iso).getTime() + 9 * 3600 * 1000).toISOString();
  return t.slice(0, 10) + ' ' + t.slice(11, 16);
}

// ===== 공유(밸런스·라인업): D1 먼저, 없으면 옛 KV(4단계에 KV 읽기 뺌) =====
async function shareGet(env, kind, id) {   // kind 'bg' | 'lu' → 옛 KV 값과 같은 꼴, 없거나 만료면 null
  if (env.DB) {
    try {
      const row = await env.DB.prepare(`SELECT body, expires_at FROM ${kind === 'bg' ? 'bg_shares' : 'lu_shares'} WHERE id = ?1`).bind(id).first();
      if (row) return row.expires_at && row.expires_at < Date.now() / 1000 ? null : JSON.parse(row.body);
    } catch (e) { console.error('adm_share', e && e.message); }
  }
  return env.WORLDCUP_KV ? await env.WORLDCUP_KV.get(kind + ':' + id, 'json') : null;
}
async function shareCreate(env, request, kind, rec) {   // 성공하면 null, 아니면 오류 응답
  if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!rateOk(kind + 's:' + ip, 20, 60 * 60 * 1000)) return json({ ok: false, error: 'rate' }, 429);
  try {
    const since = utcDayStartMs();
    const c = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM bg_shares WHERE created_at >= ?1) + (SELECT COUNT(*) FROM lu_shares WHERE created_at >= ?1) AS n').bind(since).first();
    if (c && c.n >= D1_DAY_SHARE) return json({ ok: false, error: 'quota' }, 429);
    await env.DB.prepare(`INSERT INTO ${kind === 'bg' ? 'bg_shares' : 'lu_shares'} (id, body, created_at, expires_at) VALUES (?1, ?2, ?3, ?4)`)
      .bind(rec.id, JSON.stringify(rec.body), rec.body.createdAt, rec.body.expiresAt).run();
  } catch (e) {
    console.error('adm_share', e && e.message);
    return json({ ok: false, error: 'quota' }, 429);
  }
  return null;
}

// ===== 랭킹: 옛 전체판(lb_legacy, 옮기기 전엔 KV) · 이번 주 KV 판 + D1 lb_scores 를 합친 목록 =====
function lbMerge(g, lists) {
  const seen = new Set(), out = [];
  for (const e of lists.flat()) {
    if (!e || typeof e.s !== 'number') continue;
    const k = JSON.stringify([e.n, e.s, e.m || '', e.d || '']);
    if (seen.has(k)) continue; seen.add(k); out.push({ n: e.n, s: e.s, m: e.m || '', d: e.d || '' });
  }
  out.sort((a, b) => g.lower ? a.s - b.s : b.s - a.s);   // 안정 정렬: 같은 점수는 먼저 넣은 줄(옛 판 → D1 id 순)이 위
  if (out.length > LB_SIZE) out.length = LB_SIZE;
  return out;
}
async function lbBoards(env, game, g, wk) {
  const ord = g.lower ? 'score ASC, id ASC' : 'score DESC, id ASC';
  const [leg, allRows, weekRows, kvWeek] = await Promise.all([
    env.DB.prepare('SELECT body FROM lb_legacy WHERE game = ?1').bind(game).first(),
    env.DB.prepare(`SELECT name AS n, score AS s, meta AS m, day AS d FROM lb_scores WHERE game = ?1 ORDER BY ${ord} LIMIT ${LB_SIZE}`).bind(game).all(),
    env.DB.prepare(`SELECT name AS n, score AS s, meta AS m, day AS d FROM lb_scores WHERE game = ?1 AND week = ?2 ORDER BY ${ord} LIMIT ${LB_SIZE}`).bind(game, wk).all(),
    env.WORLDCUP_KV ? env.WORLDCUP_KV.get(`lb:${game}:${wk}`, 'json') : null
  ]);
  let old = null;
  if (leg) { try { old = JSON.parse(leg.body); } catch { old = []; } }
  else if (env.WORLDCUP_KV) old = await env.WORLDCUP_KV.get(`lb:${game}:all`, 'json');   // cron 이 옮기기 전
  return {
    all: lbMerge(g, [Array.isArray(old) ? old : [], allRows.results || []]),
    weekly: lbMerge(g, [Array.isArray(kvWeek) ? kvWeek : [], weekRows.results || []])
  };
}

// ===== 월드컵 집계: D1 에 행이 있으면 {total, stats}, 없으면 null(KV 값을 씀) =====
async function wcStatsOf(env, id) {
  const [p, rs] = await env.DB.batch([
    env.DB.prepare('SELECT total FROM wc_plays WHERE wc_id = ?1').bind(id),
    env.DB.prepare('SELECT idx, played, champion FROM wc_stats WHERE wc_id = ?1').bind(id)
  ]);
  const row = p.results && p.results[0];
  if (!row) return null;
  const stats = {};
  for (const r of rs.results || []) stats[r.idx] = { played: r.played, champion: r.champion };
  return { total: row.total, stats };
}

// ===== 편입영어 모의고사 '응시자 중 내 위치' =====
// 이 기능 저장은 D1 dtb-main(바인딩 DB, dailytoolbox 계정) tf_rank_dist·tf_rank_day. 저장 1건 = 한 batch 에 D1 쓰기 2줄, 회차당 하루 TF_RANK_ROUND_DAY(행 81개 합 최대 8,100건 = 16,200줄, 무료 하루 10만 가정), 요청 1건 = 읽기 1~2줄. KV 는 쓰지 않는다. Studio 스펙 2026-11-27-dtb-transfer-rank 변경 이력 (5)
// 저장은 학교·회차·판·점수 칸(100점 기준 1점 단위) 합계와 날짜별 응시 수뿐. IP·User-Agent·시각은 저장하지 않는다(rateOk 메모리 대조만).
// 환경 변수 TF_RANK_PAUSE === '1' 이면 저장만 멈춘다('0'·없음은 정상). 값은 대시보드에서 대표가 넣는다(코드·wrangler.jsonc 에 값 없음).
const TF_RANK_SCHOOLS = ['skku', 'sookmyung', 'sejong', 'cau', 'gachon', 'konkuk', 'kyonggi', 'khu', 'sogang', 'dankook', 'ajou', 'duksung', 'ssu', 'inha', 'hufs', 'kw', 'mju', 'tukorea', 'kau', 'swu', 'hongik', 'uos', 'police', 'catholic', 'hanyang', 'ewha', 'dongguk', 'civil9'];
// 학교별 문제 파일 checked → 판 글자. 오타·해설 손질로 checked 만 바뀌면 새 checked 를 같은 판 글자로 더한다(표본 유지).
// 문항 내용·정답이 바뀌면 새 checked 를 새 판 글자('2'…)로 더한다. 옛 checked 줄은 지우지 않는다(캐시된 옛 파일 사용자용).
const TF_RANK_VERS = {
  skku: { '2026-11-23': '1', '2026-11-27': '2' }, sookmyung: { '2026-11-23': '1' }, sejong: { '2026-11-23': '1', '2026-12-03': '2' }, cau: { '2026-11-23': '1', '2026-12-03': '2' },
  gachon: { '2026-11-23': '1', '2026-12-03': '2' }, konkuk: { '2026-11-23': '1' }, kyonggi: { '2026-11-23': '1' }, khu: { '2026-11-23': '1', '2026-12-03': '2' },
  sogang: { '2026-11-23': '1' }, dankook: { '2026-11-23': '1' }, ajou: { '2026-11-23': '1' }, duksung: { '2026-11-23': '1' },
  ssu: { '2026-11-23': '1' }, inha: { '2026-11-23': '1' }, hufs: { '2026-11-23': '1' }, kw: { '2026-11-23': '1' },
  mju: { '2026-11-23': '1' }, tukorea: { '2026-11-23': '1' }, kau: { '2026-11-23': '1' }, swu: { '2026-11-23': '1' },
  hongik: { '2026-11-23': '1' }, uos: { '2026-11-23': '1' }, police: { '2026-11-23': '1' }, catholic: { '2026-11-23': '1' },
  hanyang: { '2026-11-23': '1' }, ewha: { '2026-11-24': '1' }, dongguk: { '2026-12-04': '1' }, civil9: { '2026-12-03': '1' }
};
const TF_RANK_ROUNDS = 3;        // 허용 회차 1~3
const TF_RANK_ROUND_DAY = 100;   // 회차(행)당 하루(UTC) 저장 몫. 행의 d·w 로 같은 upsert 안에서 판단(판단에 쓰기 0)
const TF_RANK_KEEP_DAYS = 400;   // 마지막 저장일(dist)·그 날짜(day)로부터 400일 뒤 scheduled() 가 지운다
const TF_RANK_MIN_N = 20;        // 이 수보다 적으면 위치 대신 표본 부족
// 내 칸: 29/50*100 = 57.99999999999999 같은 부동소수 오차를 먼저 걷어 낸다
function tfRankBin(pct) { return Math.floor(Math.round(pct * 1000) / 1000); }
function utcDay(t = new Date()) { return t.toISOString().slice(0, 10).replace(/-/g, ''); }
// 학교·회차·ver 검사. 통과하면 행 키 {school, round, ver: 판 글자}, 아니면 오류 이름
function tfRankKeyOf(school, round, ver) {
  if (!TF_RANK_SCHOOLS.includes(school)) return { error: 'bad_request' };
  if (!Number.isInteger(round) || round < 1 || round > TF_RANK_ROUNDS) return { error: 'bad_request' };
  const vers = TF_RANK_VERS[school];
  if (typeof ver !== 'string' || !Object.prototype.hasOwnProperty.call(vers, ver)) return { error: 'bad_ver' };
  return { school, round, ver: vers[ver] };
}
// 저장된 b(101칸 JSON 글자) → 정수 배열
function tfRankParse(s) {
  let a; try { a = JSON.parse(s); } catch { a = null; }
  if (!Array.isArray(a) || a.length !== 101) return new Array(101).fill(0);
  return a.map(x => Number.isInteger(x) && x > 0 ? x : 0);
}
// 저장 1건 = 아래 두 문장을 env.DB.batch 한 번(한 트랜잭션). ?6 경로는 JS 에서 '$[58]' 꼴 글자로 묶는다
const TF_RANK_UPSERT = `INSERT INTO tf_rank_dist (school, round, ver, b, n, d, w) VALUES (?1, ?2, ?3, ?4, 1, ?5, 1)
ON CONFLICT (school, round, ver) DO UPDATE SET
  b = json_set(b, ?6, json_extract(b, ?6) + 1),
  n = n + 1,
  w = CASE WHEN d = ?5 THEN w + 1 ELSE 1 END,
  d = ?5
WHERE d <> ?5 OR w < ?7
RETURNING b, n, w`;
const TF_RANK_DAY_UPSERT = `INSERT INTO tf_rank_day (day, school, round, ver, n) SELECT ?1, ?2, ?3, ?4, 1 WHERE changes() = 1
ON CONFLICT (day, school, round, ver) DO UPDATE SET n = n + 1`;
// 문항 통계(tf_q): ①이 저장된 때(②의 changes() = 1)만, 그리고 그 회차 오늘 저장 수(w)가 TF_Q_DAY 이하일 때만 더한다(D1 하루 쓰기 몫 — 최악 27곳×3회차×TF_Q_DAY 줄).
// ?1 school ?2 round ?3 ver ?4 처음 s ?5 오늘 ?6 [[qid, 0|1], …] ?7 TF_Q_DAY
const TF_Q_DAY = 10;
const TF_Q_UPSERT = `INSERT INTO tf_q (school, round, ver, s, d) SELECT ?1, ?2, ?3, ?4, ?5
  WHERE changes() = 1 AND (SELECT w FROM tf_rank_dist WHERE school = ?1 AND round = ?2 AND ver = ?3) <= ?7
ON CONFLICT (school, round, ver) DO UPDATE SET d = ?5, s = (SELECT json_group_object(k, json_array(c, t)) FROM (
  SELECT k, SUM(c) AS c, SUM(t) AS t FROM (
    SELECT key AS k, json_extract(value, '$[0]') AS c, json_extract(value, '$[1]') AS t FROM json_each(tf_q.s)
    UNION ALL
    SELECT CAST(json_extract(value, '$[0]') AS TEXT), json_extract(value, '$[1]'), 1 FROM json_each(?6)
  ) GROUP BY k))`;
// 문항 통계 본문 검사: [[qid(1~399, 겹침 없음), 0|1], …] 길이 total. 틀리면 null(점수 저장은 그대로, 문항 통계만 건너뜀 — 옛 캐시 페이지는 qs 없음)
function tfQs(qs, total) {
  if (!Array.isArray(qs) || qs.length !== total) return null;
  const seen = new Set();
  for (const x of qs) {
    if (!Array.isArray(x) || x.length !== 2 || !Number.isInteger(x[0]) || x[0] < 1 || x[0] > 399 || seen.has(x[0]) || (x[1] !== 0 && x[1] !== 1)) return null;
    seen.add(x[0]);
  }
  return qs;
}
// 상위 % = (나보다 높은 칸 수 + 1) / n. 정수 곱을 먼저 해 부동소수 오차를 피한다
function tfRankTop(b, n, bin) {
  if (n < TF_RANK_MIN_N) return null;
  let higher = 0; for (let i = bin + 1; i < 101; i++) higher += b[i];
  return Math.max(1, Math.ceil((higher + 1) * 100 / n));
}
// ===== 자격증 필기 모의고사 6종 '응시자 중 내 위치'·문항 통계 (Studio 스펙 2026-12-02-cert-mock-score-record) =====
// 편입 tf_rank 꼴. 저장 1건 = 한 batch 에 D1 쓰기 최대 3줄(cert_rank_dist·cert_rank_day·cert_q). 시험별 하루 CERT_RANK_DAY 건.
// 저장은 시험·판·점수 칸 합계, 날짜별 응시 수, 문항별 [맞음, 응시] 합계뿐. IP·User-Agent·시각은 저장하지 않는다(rateOk 메모리 대조만).
// 환경 변수 CERT_RANK_PAUSE === '1' 이면 저장만 멈춘다('0'·없음은 정상). 값은 대시보드에서 대표가 넣는다.
// std = 페이지 window.CERT.std, total = 문제 파일 exam.per 합, maxQid = 문제 파일 qid 최댓값(2027-01-01 섞이는 sinceNext 문항 포함)
const CERT_EXAMS = {
  acc1: { std: '2026', total: 15, maxQid: 150 }, acc2: { std: '2026', total: 15, maxQid: 90 },
  cs1: { std: '2027', total: 60, maxQid: 180 }, ipe: { std: '2027', total: 80, maxQid: 300 },
  ss2: { std: '2027', total: 80, maxQid: 240 }, wp: { std: '2027', total: 60, maxQid: 180 }
};
const CERT_RANK_DAY = 80;   // 시험별 하루(UTC) 저장 몫. 행의 d·w 로 같은 upsert 안에서 판단(판단에 쓰기 0)
// ?1 key ?2 std ?3 처음 b ?4 오늘 ?5 '$[칸]' ?6 하루 몫 — 편입 TF_RANK_UPSERT 와 같은 식
const CERT_UPSERT = `INSERT INTO cert_rank_dist (key, std, b, n, d, w) VALUES (?1, ?2, ?3, 1, ?4, 1)
ON CONFLICT (key, std) DO UPDATE SET
  b = json_set(b, ?5, json_extract(b, ?5) + 1),
  n = n + 1,
  w = CASE WHEN d = ?4 THEN w + 1 ELSE 1 END,
  d = ?4
WHERE d <> ?4 OR w < ?6
RETURNING b, n, w`;
const CERT_DAY_UPSERT = `INSERT INTO cert_rank_day (day, key, std, n) SELECT ?1, ?2, ?3, 1 WHERE changes() = 1
ON CONFLICT (day, key, std) DO UPDATE SET n = n + 1`;
// ①이 저장된 때만(②의 changes() = 1) 문항별 [맞음, 응시] 에 이번 qs 를 더한다. ?5 = [[qid, 0|1], …]
const CERT_Q_UPSERT = `INSERT INTO cert_q (key, std, s, d) SELECT ?1, ?2, ?3, ?4 WHERE changes() = 1
ON CONFLICT (key, std) DO UPDATE SET d = ?4, s = (SELECT json_group_object(k, json_array(c, t)) FROM (
  SELECT k, SUM(c) AS c, SUM(t) AS t FROM (
    SELECT key AS k, json_extract(value, '$[0]') AS c, json_extract(value, '$[1]') AS t FROM json_each(cert_q.s)
    UNION ALL
    SELECT CAST(json_extract(value, '$[0]') AS TEXT), json_extract(value, '$[1]'), 1 FROM json_each(?5)
  ) GROUP BY k))`;
// 본문 검사. 통과하면 {key, std, ex, qs}, 아니면 {error}
function certCheck(b) {
  const key = String(b.key || ''), ex = Object.prototype.hasOwnProperty.call(CERT_EXAMS, key) ? CERT_EXAMS[key] : null;
  if (!ex) return { error: 'bad_request' };
  if (b.std !== ex.std) return { error: 'bad_ver' };
  const { pct, total, answered, dur, qs } = b;
  if (typeof pct !== 'number' || !Number.isFinite(pct) || pct < 0 || pct > 100) return { error: 'bad_request' };
  if (total !== ex.total) return { error: 'bad_request' };
  if (!Number.isInteger(answered) || answered < Math.ceil(total / 2) || answered > total) return { error: 'bad_request' };
  if (typeof dur !== 'number' || !Number.isFinite(dur) || dur < answered * 8000) return { error: 'bad_request' };
  if (!Array.isArray(qs) || qs.length !== total) return { error: 'bad_request' };
  const seen = new Set();
  for (const x of qs) {
    if (!Array.isArray(x) || x.length !== 2 || !Number.isInteger(x[0]) || x[0] < 1 || x[0] > ex.maxQid || seen.has(x[0]) || (x[1] !== 0 && x[1] !== 1)) return { error: 'bad_request' };
    seen.add(x[0]);
  }
  return { key, std: ex.std, ex, qs };
}
// 관리자 '시험' 탭: 시험별 분포 + 응시 20 이상 문항 중 정답률 낮은 10개 + 최근 14일
async function adminCert(env) {
  const since = utcDay(new Date(Date.now() - 13 * 86400000));
  const [d, q, days, tq] = await env.DB.batch([
    env.DB.prepare('SELECT key, std, b, n, d, w FROM cert_rank_dist ORDER BY key, std'),
    env.DB.prepare('SELECT key, std, s FROM cert_q'),
    env.DB.prepare('SELECT day, SUM(n) AS n FROM cert_rank_day WHERE day >= ?1 GROUP BY day ORDER BY day DESC').bind(since),
    env.DB.prepare('SELECT school, round, ver, s FROM tf_q')
  ]);
  const today = utcDay();
  const low = {};
  for (const r of q.results || []) {
    let s; try { s = JSON.parse(r.s); } catch { s = {}; }
    low[r.key + '|' + r.std] = Object.keys(s).map(k => ({ qid: Number(k), c: Number(s[k][0]) || 0, t: Number(s[k][1]) || 0 }))
      .filter(x => x.t >= TF_RANK_MIN_N).sort((a, b) => a.c / a.t - b.c / b.t || b.t - a.t || a.qid - b.qid).slice(0, 10);
  }
  // 편입·공무원 영어: 학교|회차|판 → 정답률 낮은 10개. tfCur = 학교별 지금 판 글자(문제 글은 지금 판만 맞음)
  const tfLow = {}, tfCur = {};
  for (const r of tq.results || []) {
    let s; try { s = JSON.parse(r.s); } catch { s = {}; }
    tfLow[r.school + '|' + r.round + '|' + r.ver] = Object.keys(s).map(k => ({ qid: Number(k), c: Number(s[k][0]) || 0, t: Number(s[k][1]) || 0 }))
      .filter(x => x.t >= TF_RANK_MIN_N).sort((a, b) => a.c / a.t - b.c / b.t || b.t - a.t || a.qid - b.qid).slice(0, 10);
  }
  for (const sc of TF_RANK_SCHOOLS) { const v = Object.values(TF_RANK_VERS[sc]); tfCur[sc] = v.sort()[v.length - 1]; }
  return json({ ok: true, today, dayMax: CERT_RANK_DAY, minN: TF_RANK_MIN_N,
    rows: (d.results || []).map(r => ({ key: r.key, std: r.std, n: r.n, w: r.d === today ? r.w : 0, b: tfRankParse(r.b) })),
    low, days: days.results || [], tfLow, tfCur });
}
const VOTE_SAMPLE_AFTER = 100; // 이 참여 수부터 표본 집계
const VOTE_SAMPLE_RATE = 5;    // 5회 중 1회만 KV 에 기록
function wcGenId() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let s = '';
  for (const b of bytes) s += WC_ID_CHARS[b % WC_ID_CHARS.length];
  return s;
}
function isSameOrigin(request, host) {
  // referer/origin 의 hostname 이 우리 호스트와 정확히 같아야 통과 (문자열 포함 검사는 우회 가능)
  for (const h of ['origin', 'referer']) {
    const v = request.headers.get(h);
    if (!v) continue;
    try { if (new URL(v).hostname === host) return true; } catch (e) {}
  }
  return false;
}

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6 = /^[0-9a-fA-F:]{2,39}$/;

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra }
  });
}

function isPrivate(ip) {
  return /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1$|fc|fd|fe80)/i.test(ip);
}

// ===== 관리자 API 본문 =====
const INBOX_STATUS = ['new', 'seen', 'fixed', 'noreply'];
const INBOX_KIND = ['opinion', 'suggest', 'bug'];
const KIND_KO = { opinion: '의견', suggest: '건의', bug: '오류 신고' };
const STATUS_KO = { new: '새로', seen: '봄', fixed: '고침', noreply: '답 안 함' };
function inboxWhere(url) {   // 고르기 → [조건들, 값들], 목록 밖 값이면 null
  const w = [], v = [];
  const st = url.searchParams.get('status') || 'new';
  if (st !== 'all') { if (!INBOX_STATUS.includes(st)) return null; w.push('status = ?'); v.push(st); }
  const kind = url.searchParams.get('kind') || '';
  if (kind) { if (!INBOX_KIND.includes(kind)) return null; w.push('kind = ?'); v.push(kind); }
  const page = url.searchParams.get('page') || '';
  if (page) {   // 보내기 글은 page 칸, 모의고사 의견은 tool → 쪽
    const tools = Object.keys(FB_PAGE).filter(k => FB_PAGE[k] === page);
    if (/^\/transfer-[a-z]{2,12}$/.test(page)) tools.push('tf-' + page.slice(10));
    w.push('(page = ? OR (page IS NULL AND tool IN (SELECT value FROM json_each(?))))'); v.push(page, JSON.stringify(tools));
  }
  const days = Number(url.searchParams.get('days') || 0);
  if (days === 7 || days === 28) { w.push('created_at >= ?'); v.push(new Date(Date.now() - days * 86400000).toISOString()); }
  return [w, v];
}
function inboxItem(r) {
  let ctx = null; if (r.ctx) { try { ctx = JSON.parse(r.ctx); } catch { ctx = null; } }
  return { id: r.id, kind: r.kind, src: r.src, page: fbPageOf(r), tool: r.tool, qid: r.qid, took: r.took, text: r.text, ctx, status: r.status, created_at: r.created_at };
}
async function adminInbox(env, url) {
  const f = inboxWhere(url);
  if (!f) return json({ ok: false, error: 'bad_request' }, 400);
  const [w, v] = f;
  const csv = url.searchParams.get('format') === 'csv';
  const before = url.searchParams.get('before') || '';
  if (!csv && before) { const [bt, bi] = before.split('|'); w.push('(created_at < ? OR (created_at = ? AND id < ?))'); v.push(bt, bt, bi || ''); }
  const limit = csv ? 5000 : Math.max(1, Math.min(50, Number(url.searchParams.get('limit')) || 50));
  const sql = `SELECT id, kind, src, page, tool, qid, took, text, ctx, status, created_at FROM fb_inbox ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY created_at DESC, id DESC LIMIT ${limit + 1}`;
  const rows = (await env.DB.prepare(sql).bind(...v).all()).results || [];
  const more = rows.length > limit; if (more) rows.length = limit;
  if (csv) {
    const head = ['시각(KST)', '종류', '상태', '쪽', '문항', '응시 여부', '글', '붙은 정보'];
    const lines = [head.map(csvCell).join(',')];
    for (const r of rows) {
      const it = inboxItem(r);
      const qn = it.qid ? (/^tf-/.test(it.tool || '') ? `${Math.floor(it.qid / 100)}회 ${it.qid % 100}번` : `${it.qid}번`) : '';
      const ctxs = it.ctx ? `화면 ${it.ctx.vw}×${it.ctx.vh} · ${it.ctx.br} · ${it.ctx.os} · ${it.ctx.lang}` : '';
      lines.push([kstStamp(it.created_at), KIND_KO[it.kind] || it.kind, STATUS_KO[it.status] || it.status, it.page, qn, it.took === 'yes' ? '응시함' : it.took === 'no' ? '응시 안 함' : '', it.text, ctxs].map(csvCell).join(','));
    }
    return new Response('﻿' + lines.join('\r\n') + '\r\n', { status: 200, headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store', 'content-disposition': `attachment; filename="inbox-${utcDay()}.csv"` } });
  }
  const [cnt, pg, al] = await env.DB.batch([
    env.DB.prepare("SELECT SUM(status = 'new') AS new_n, SUM(created_at >= ?1) AS today_n, SUM(created_at >= ?2) AS week_n FROM fb_inbox").bind(isoDayStart(), new Date(Date.now() - 7 * 86400000).toISOString()),
    env.DB.prepare('SELECT DISTINCT page, tool FROM fb_inbox'),
    env.DB.prepare("SELECT v FROM adm_meta WHERE k = 'alert_at'")
  ]);
  const c = (cnt.results && cnt.results[0]) || {};
  const pages = [...new Set((pg.results || []).map(fbPageOf).filter(Boolean))].sort();
  const last = rows[rows.length - 1];
  return json({ ok: true, items: rows.map(inboxItem), next: more && last ? last.created_at + '|' + last.id : null,
    counts: { new: c.new_n || 0, today: c.today_n || 0, week: c.week_n || 0 }, pages, alertAt: (al.results && al.results[0] && al.results[0].v) || null });
}
async function adminInboxStatus(env, request) {
  let b; try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  const status = b && b.status;
  if (!INBOX_STATUS.includes(status)) return json({ ok: false, error: 'bad_status' }, 400);
  const ids = Array.isArray(b.ids) ? b.ids.filter(x => typeof x === 'string' && /^[0-9a-z]{4,24}$/.test(x)) : [];
  if (!ids.length || ids.length > 50 || ids.length !== b.ids.length) return json({ ok: false, error: 'bad_request' }, 400);
  if (await dayCount(env, 'status') + ids.length > D1_DAY_STATUS) return json({ ok: false, error: 'day_full' }, 429);
  const [r] = await env.DB.batch([
    env.DB.prepare('UPDATE fb_inbox SET status = ?1, status_at = ?2 WHERE id IN (SELECT value FROM json_each(?3)) AND status <> ?1').bind(status, new Date().toISOString(), JSON.stringify(ids)),
    dayAdd(env, 'status', ids.length)
  ]);
  return json({ ok: true, changed: (r.meta && r.meta.changes) || 0 });
}
async function adminRank(env) {
  const since = utcDay(new Date(Date.now() - 13 * 86400000));
  const [d, days, mn] = await env.DB.batch([
    env.DB.prepare("SELECT school, round, ver, n, d, w FROM tf_rank_dist WHERE school <> '_check' ORDER BY school, ver, round"),
    env.DB.prepare("SELECT day, SUM(n) AS n FROM tf_rank_day WHERE school <> '_check' AND day >= ?1 GROUP BY day ORDER BY day DESC").bind(since),
    env.DB.prepare("SELECT MIN(day) AS d FROM tf_rank_day WHERE school <> '_check'")
  ]);
  const today = utcDay();
  return json({ ok: true, today, roundDay: TF_RANK_ROUND_DAY, minN: TF_RANK_MIN_N,
    rows: (d.results || []).map(r => ({ school: r.school, round: r.round, ver: r.ver, n: r.n, w: r.d === today ? r.w : 0 })),
    days: days.results || [], oldest: (mn.results && mn.results[0] && mn.results[0].d) || null });
}
async function adminUsage(env) {
  const today = utcDay(), since = utcDay(new Date(Date.now() - 86400000));
  const [u, dd, fb, sh, meta, cr, cf] = await env.DB.batch([
    env.DB.prepare('SELECT day, metric, value, at FROM adm_usage_daily WHERE day >= ?1 ORDER BY day DESC, metric').bind(since),
    env.DB.prepare('SELECT k, n FROM adm_day WHERE day = ?1').bind(today),
    env.DB.prepare("SELECT COUNT(*) AS n FROM fb_inbox WHERE src = 'mock' AND created_at >= ?1").bind(isoDayStart()),
    env.DB.prepare('SELECT (SELECT COUNT(*) FROM bg_shares WHERE created_at >= ?1) + (SELECT COUNT(*) FROM lu_shares WHERE created_at >= ?1) AS n').bind(utcDayStartMs()),
    env.DB.prepare("SELECT k, v FROM adm_meta WHERE k IN ('cron_at', 'cron_deleted', 'lb_legacy_done', 'fb_done', 'fb_moved')"),
    env.DB.prepare('SELECT SUM(n) AS n FROM cert_rank_day WHERE day = ?1').bind(today),
    env.DB.prepare("SELECT day, kind, value FROM adm_stats_daily WHERE kind IN ('cf_req', 'cf_d1_read', 'cf_d1_write', 'cf_kv_write', 'cf_pv') AND key = 'all' AND day >= ?1 ORDER BY day DESC").bind(new Date(Date.now() - 8 * 86400000).toISOString().slice(0, 10))
  ]);
  const day = {}; for (const r of dd.results || []) day[r.k] = r.n;
  const m = {}; for (const r of meta.results || []) m[r.k] = r.v;
  return json({ ok: true, today,
    quotas: [
      { k: 'fb', n: (fb.results[0] || {}).n || 0, max: D1_DAY_FB_MOCK },
      { k: 'status', n: day.status || 0, max: D1_DAY_STATUS },
      { k: 'share', n: (sh.results[0] || {}).n || 0, max: D1_DAY_SHARE },
      { k: 'lb', n: day.lb || 0, max: D1_DAY_LB },
      { k: 'wc', n: day.wc || 0, max: D1_DAY_WC },
      { k: 'ingest', n: day.ingest || 0, max: D1_DAY_INGEST },
      { k: 'cert', n: ((cr.results[0] || {}).n || 0) * 3, max: CERT_RANK_DAY * Object.keys(CERT_EXAMS).length * 3 }   // 자격증: 저장 1건 = 3줄
    ],
    usage: u.results || [],
    cf: cf.results || [],   // 2b: PC tools/cf_usage_push.py 가 넣는 Cloudflare 하루 숫자(UTC 날)
    cron: { at: m.cron_at || null, deleted: m.cron_deleted != null ? Number(m.cron_deleted) : null },
    move: { lbDone: m.lb_legacy_done === '1', fbDone: m.fb_done === '1', fbMoved: Number(m.fb_moved || 0) } });
}

// ===== 2b 유입·도구 (스펙 2026-11-27-dtb-admin-d1 변경 이력 (5)(6)) =====
// 숫자는 PC 스크립트가 POST /api/ingest/stats 로 넣는다: Growth dtb_admin_push.py(GA4·GSC) · tools/cf_usage_push.py(Cloudflare·쪽 열림 cf_*)
const STATS_KINDS = ['sessions', 'users', 'gsc_clicks', 'gsc_impr', 'banner_view', 'banner_click', 'page_views'];
const STATS_TOP_KINDS = ['src_top', 'landing_top'];
function statsKindOk(k, top) { return typeof k === 'string' && (top ? STATS_TOP_KINDS.includes(k) : (STATS_KINDS.includes(k) || /^cf_[a-z0-9_]{1,30}$/.test(k))); }
// 랭킹 game → 쪽 (leaderboard.js 를 부르는 html 에서 찾음)
const LB_PAGE = { order: '/order', '2048': '/game2048', reaction: '/reaction', 'typing-ko': '/typing', 'typing-en': '/typing', 'phone-ko': '/phone-typing', 'phone-en': '/phone-typing',
  color: '/color-find', math: '/math-speed', 'vocab-mid': '/vocab-quiz', 'vocab-high': '/vocab-quiz', 'vocab-toeic': '/vocab-quiz', digit: '/digit-span', 'digit-rev': '/digit-span',
  periph: '/periph', mot: '/mot', reverse: '/reverse', gonogo: '/gonogo', nono: '/nonogram', water: '/water-sort', block: '/block-fill',
  'mine-easy': '/minesweeper', 'mine-mid': '/minesweeper', 'mine-hard': '/minesweeper', cps: '/cps-test', aim: '/aim-test' };
// 쪽 열림 비콘의 경로: '/', '/a-b', '/guide/x' 꼴만. .html·끝 / 떼고 200자
function pvPath(p) {
  if (typeof p !== 'string' || p.length > 200 || !/^\/[A-Za-z0-9._~%\-\/]*$/.test(p)) return null;
  p = p.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  if (p === '/index') p = '/';
  return /^\/admin/.test(p) ? null : p;
}
function pvRef(r, host) {   // 직전 사이트 도메인 이름만(소문자). 우리 사이트·빈값·이상한 값은 ''
  if (typeof r !== 'string') return '';
  r = r.toLowerCase();
  return r.length <= 100 && /^[a-z0-9][a-z0-9.-]*$/.test(r) && r !== host ? r : '';
}
async function ingestStats(env, request) {
  const raw = await request.text();
  if (raw.length > 256 * 1024) return json({ ok: false, error: 'too_large' }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  if (!b || typeof b !== 'object') return json({ ok: false, error: 'bad_request' }, 400);
  const daily = Array.isArray(b.daily) ? b.daily : [], top = Array.isArray(b.top) ? b.top : [];
  const asof = typeof b.asof === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z?$/.test(b.asof) ? b.asof : new Date().toISOString();
  const keyOk = k => typeof k === 'string' && k.length >= 1 && k.length <= 200, valOk = v => Number.isSafeInteger(v) && v >= 0;
  for (const r of daily) if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.day) || !statsKindOk(r.kind, false) || !keyOk(r.key) || !valOk(r.value)) return json({ ok: false, error: 'bad_row' }, 400);
  for (const r of top) if (!r || !statsKindOk(r.kind, true) || !Number.isInteger(r.rank) || r.rank < 1 || r.rank > 50 || !keyOk(r.key) || !valOk(r.value)) return json({ ok: false, error: 'bad_row' }, 400);
  const rows = daily.length + top.length;
  if (rows && await dayCount(env, 'ingest') + rows > D1_DAY_INGEST) return json({ ok: false, error: 'day_full' }, 429);
  if (rows) {
    const st = daily.map(r => env.DB.prepare('INSERT INTO adm_stats_daily (day, kind, key, value) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (day, kind, key) DO UPDATE SET value = excluded.value').bind(r.day, r.kind, r.key, r.value));
    for (const k of new Set(top.map(r => r.kind))) st.push(env.DB.prepare('DELETE FROM adm_stats_top WHERE kind = ?1').bind(k));   // 같은 kind 는 통째 바꿈
    for (const r of top) st.push(env.DB.prepare('INSERT OR REPLACE INTO adm_stats_top (kind, rank, key, value, asof) VALUES (?1, ?2, ?3, ?4, ?5)').bind(r.kind, r.rank, r.key, r.value, asof));
    st.push(dayAdd(env, 'ingest', rows));
    await env.DB.batch(st);
  }
  return json({ ok: true, rows, inbox: await inboxCount(env) });
}
async function adminTraffic(env, url) {
  const days = Math.min(90, Math.max(14, parseInt(url.searchParams.get('days'), 10) || 28));
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const since7 = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const [d, pv, t, src] = await env.DB.batch([
    env.DB.prepare("SELECT day, kind, value FROM adm_stats_daily WHERE day >= ?1 AND key = 'all' ORDER BY day").bind(since),
    env.DB.prepare("SELECT day, SUM(value) AS v FROM adm_stats_daily WHERE day >= ?1 AND kind = 'page_views' GROUP BY day").bind(since),
    env.DB.prepare('SELECT kind, rank, key, value, asof FROM adm_stats_top ORDER BY kind, rank'),
    env.DB.prepare("SELECT key, SUM(value) AS v FROM adm_stats_daily WHERE kind = 'cf_src' AND day >= ?1 GROUP BY key ORDER BY v DESC LIMIT 10").bind(since7)
  ]);
  const by = {};
  for (const r of d.results || []) (by[r.day] = by[r.day] || {})[r.kind] = r.value;
  for (const r of pv.results || []) (by[r.day] = by[r.day] || {}).ga_pv = r.v;
  return json({ ok: true, days, since, daily: Object.keys(by).sort().map(k => ({ day: k, ...by[k] })), top: t.results || [], srcSite: src.results || [] });
}
async function adminTools(env, url) {
  const days = url.searchParams.get('days') === '28' ? 28 : 7;
  const sinceDay = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10), sinceIso = sinceDay + 'T00:00:00.000Z', sinceMs = Date.parse(sinceIso);
  const [ga, site, lb, fb, bg, lu] = await env.DB.batch([
    env.DB.prepare("SELECT key, SUM(value) AS v FROM adm_stats_daily WHERE kind = 'page_views' AND day >= ?1 GROUP BY key").bind(sinceDay),
    env.DB.prepare("SELECT key, SUM(value) AS v FROM adm_stats_daily WHERE kind = 'cf_pv_page' AND day >= ?1 GROUP BY key").bind(sinceDay),
    env.DB.prepare('SELECT game, COUNT(*) AS n FROM lb_scores WHERE day >= ?1 GROUP BY game').bind(sinceDay),
    env.DB.prepare('SELECT page, tool, COUNT(*) AS n FROM fb_inbox WHERE created_at >= ?1 GROUP BY page, tool').bind(sinceIso),
    env.DB.prepare('SELECT COUNT(*) AS n FROM bg_shares WHERE created_at >= ?1').bind(sinceMs),
    env.DB.prepare('SELECT COUNT(*) AS n FROM lu_shares WHERE created_at >= ?1').bind(sinceMs)
  ]);
  const m = {}, at = p => (m[p] = m[p] || { path: p, ga: 0, site: 0, lb: 0, fb: 0, share: 0 });
  for (const r of ga.results || []) at(pvPath(r.key) || r.key).ga += r.v;
  for (const r of site.results || []) at(r.key).site += r.v;
  for (const r of lb.results || []) if (LB_PAGE[r.game]) at(LB_PAGE[r.game]).lb += r.n;
  for (const r of fb.results || []) { const p = fbPageOf(r); if (p) at(p).fb += r.n; }
  const n0 = x => ((x.results || [])[0] || {}).n || 0;
  if (n0(bg)) at('/balance-game').share += n0(bg);
  if (n0(lu)) at('/lineup').share += n0(lu);
  const rows = Object.values(m).sort((a, b) => b.ga - a.ga || b.site - a.site || a.path.localeCompare(b.path));
  return json({ ok: true, days, since: sinceDay, rows });
}

// ===== 넣기 토큰(INGEST_TOKEN): PC 스크립트용. SHA-256 뒤 상수 시간 비교 =====
async function sha256(s) { return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); }
async function ingestOk(request, env) {   // 통과하면 null
  if (!env.INGEST_TOKEN) return json({ ok: false, error: 'no_ingest_token' }, 503);
  const got = request.headers.get('x-ingest-token') || '';
  const [a, b] = await Promise.all([sha256(got), sha256(String(env.INGEST_TOKEN))]);
  if (!got || !crypto.subtle.timingSafeEqual(a, b)) return json({ ok: false, error: 'unauthorized' }, 401);
  return null;
}
// 새 글 숫자만(글 내용 없음). capHit = 오늘 보내기 전체 300 또는 한 쪽 30 상한에 닿음
async function inboxCount(env) {
  const day0 = isoDayStart();
  const [c, cap] = await env.DB.batch([
    env.DB.prepare("SELECT SUM(status = 'new') AS n, SUM(status = 'new' AND kind = 'bug') AS b, SUM(created_at >= ?1) AS t FROM fb_inbox").bind(day0),
    env.DB.prepare("SELECT SUM(c) AS all_n, MAX(c) AS page_max FROM (SELECT COUNT(*) AS c FROM fb_inbox WHERE src = 'report' AND created_at >= ?1 GROUP BY page)").bind(day0)
  ]);
  const r = (c.results && c.results[0]) || {}, k = (cap.results && cap.results[0]) || {};
  return { new: r.n || 0, newBug: r.b || 0, today: r.t || 0, capHit: (k.all_n || 0) >= D1_DAY_REPORT || (k.page_max || 0) >= D1_DAY_REPORT_PAGE };
}
// 그 쪽·그 날(UTC YYYY-MM-DD) 새로·봄 글을 '답 안 함'으로. 상태 몫(D1_DAY_STATUS) 안에서 50개씩
async function adminBulkNoreply(env, request) {
  let b; try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  const page = String((b && b.page) || ''), day = String((b && b.day) || '');
  if (!/^\/[^\s?#]{0,199}$/.test(page) || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ ok: false, error: 'bad_request' }, 400);
  const tools = Object.keys(FB_PAGE).filter(k => FB_PAGE[k] === page);
  if (/^\/transfer-[a-z]{2,12}$/.test(page)) tools.push('tf-' + page.slice(10));
  const from = day + 'T00:00:00.000Z', to = new Date(Date.parse(from) + 86400000).toISOString();
  let changed = 0;
  for (let i = 0; i < 20; i++) {
    const ids = ((await env.DB.prepare("SELECT id FROM fb_inbox WHERE status IN ('new', 'seen') AND created_at >= ?1 AND created_at < ?2 AND (page = ?3 OR (page IS NULL AND tool IN (SELECT value FROM json_each(?4)))) LIMIT 50")
      .bind(from, to, page, JSON.stringify(tools)).all()).results || []).map(r => r.id);
    if (!ids.length) break;
    if (await dayCount(env, 'status') + ids.length > D1_DAY_STATUS) return json({ ok: false, error: 'day_full', changed }, 429);
    const [r] = await env.DB.batch([
      env.DB.prepare("UPDATE fb_inbox SET status = 'noreply', status_at = ?1 WHERE id IN (SELECT value FROM json_each(?2)) AND status IN ('new', 'seen')").bind(new Date().toISOString(), JSON.stringify(ids)),
      dayAdd(env, 'status', ids.length)
    ]);
    changed += (r.meta && r.meta.changes) || 0;
    if (ids.length < 50) break;
  }
  return json({ ok: true, changed });
}
// 관리자에게 보내기: 오류 신고에 붙는 정보는 이 다섯 키뿐(창 미리보기·방침 2항과 같음)
const REPORT_OS = ['Windows', 'macOS', 'iOS', 'iPadOS', 'Android', 'Linux', 'ChromeOS', '기타'];
function reportCtx(c) {
  if (!c || typeof c !== 'object') return null;
  const vw = Number(c.vw), vh = Number(c.vh), br = String(c.br || ''), os = String(c.os || ''), lang = String(c.lang || '');
  if (!Number.isInteger(vw) || !Number.isInteger(vh) || vw < 1 || vh < 1 || vw > 20000 || vh > 20000) return null;
  if (!/^[A-Za-z][A-Za-z ]{0,19}( \d{1,4})?$/.test(br) || !REPORT_OS.includes(os) || !/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(lang)) return null;
  return { vw, vh, br, os, lang };
}
async function reportPost(env, request, host) {
  if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);                  // ① 같은 출처
  let b; try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  if (!b || typeof b !== 'object' || b.website) return json({ ok: false, error: 'bad_request' }, 400);   // ② 숨은 칸
  const kind = INBOX_KIND.includes(b.kind) ? b.kind : null;
  const page = String(b.page || '').split(/[?#]/)[0].slice(0, 200);
  if (!kind || !/^\/[^\s]*$/.test(page)) return json({ ok: false, error: 'bad_request' }, 400);
  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!rateOk('rph:' + ip, 5, 60 * 60 * 1000) || !rateOk('rpd:' + ip, 20, 24 * 60 * 60 * 1000)) return json({ ok: false, error: 'rate' }, 429);   // ③
  let text = String(b.text || '').replace(/\r\n?/g, '\n').replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length < 10 || text.length > 1000) return json({ ok: false, error: 'length' }, 400);           // ④
  if ((text.match(/https?:\/\/|www\./gi) || []).length >= 3) return json({ ok: false, error: 'links' }, 400);
  text = maskContact(text);                                                                                 // ⑤
  const norm = text.toLowerCase().replace(/[\s\d\p{P}\p{S}]/gu, '');                                        // ⑥ 같은 글 거르기
  const thash = [...(await sha256(norm))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
  const ctx = kind === 'bug' ? reportCtx(b.ctx) : null;
  const now = new Date(), day0 = isoDayStart(now);
  try {
    const [dup, cnt] = await env.DB.batch([
      env.DB.prepare("SELECT 1 AS x FROM fb_inbox WHERE src = 'report' AND created_at >= ?1 AND page = ?2 AND thash = ?3 LIMIT 1").bind(day0, page, thash),
      env.DB.prepare("SELECT COUNT(*) AS all_n, SUM(page = ?2) AS page_n FROM fb_inbox WHERE src = 'report' AND created_at >= ?1").bind(day0, page)
    ]);
    if (dup.results && dup.results.length) return json({ ok: true });
    const c = (cnt.results && cnt.results[0]) || {};
    if ((c.all_n || 0) >= D1_DAY_REPORT || (c.page_n || 0) >= D1_DAY_REPORT_PAGE) return json({ ok: false, error: 'daily_full' }, 429);   // ⑦
    await env.DB.prepare("INSERT INTO fb_inbox (id, kind, src, page, text, ctx, thash, status, created_at) VALUES (?1, ?2, 'report', ?3, ?4, ?5, ?6, 'new', ?7)")
      .bind(wcGenId() + wcGenId().slice(0, 4), kind, page, text, ctx ? JSON.stringify(ctx) : null, thash, now.toISOString()).run();
  } catch (e) {
    console.error('adm_report', e && e.message);   // IP·User-Agent 는 남기지 않는다
    return json({ ok: false, error: 'db' }, 503);
  }
  return json({ ok: true });
}

// ===== 밤 cron: 이 스펙 몫(A 의 tf_rank 지우기 뒤). 단계마다 따로 try/catch =====
async function admCron(env, now) {
  const nowMs = now.getTime();
  let left = D1_CRON_DELETE, deleted = 0;
  const del = async (name, stmt) => {   // stmt(남은 몫) → 지운 줄 수를 몫에서 뺀다
    if (left <= 0) return;
    try { const r = await stmt(left).run(); const c = (r.meta && r.meta.changes) || 0; left -= c; deleted += c; }
    catch (e) { console.error('adm_cron', name, e && e.message); }
  };
  // ① 지우기
  const nowS = Math.floor(nowMs / 1000);
  await del('bg', n => env.DB.prepare('DELETE FROM bg_shares WHERE id IN (SELECT id FROM bg_shares WHERE expires_at < ?1 LIMIT ?2)').bind(nowS, n));
  await del('lu', n => env.DB.prepare('DELETE FROM lu_shares WHERE id IN (SELECT id FROM lu_shares WHERE expires_at < ?1 LIMIT ?2)').bind(nowS, n));
  await del('fb', n => env.DB.prepare('DELETE FROM fb_inbox WHERE id IN (SELECT id FROM fb_inbox WHERE created_at < ?1 LIMIT ?2)').bind(new Date(nowMs - FB_TTL * 1000).toISOString(), n));
  // 랭킹: D1 전체 100위 밖이면서 (주가 21일 지났거나 그 주 100위 밖). 옛 전체판과 합치면 순위는 더 밀릴 수만 있어, D1 순위 기준은 덜 지우는 쪽
  const lowerGames = JSON.stringify(Object.keys(SCORE_GAMES).filter(k => SCORE_GAMES[k].lower));
  await del('lb', n => env.DB.prepare(`DELETE FROM lb_scores WHERE id IN (SELECT id FROM (
      SELECT id, week,
        ROW_NUMBER() OVER (PARTITION BY game ORDER BY CASE WHEN game IN (SELECT value FROM json_each(?1)) THEN score ELSE -score END, id) AS ra,
        ROW_NUMBER() OVER (PARTITION BY game, week ORDER BY CASE WHEN game IN (SELECT value FROM json_each(?1)) THEN score ELSE -score END, id) AS rw
      FROM lb_scores) WHERE ra > ?2 AND (week < ?3 OR rw > ?2) LIMIT ?4)`).bind(lowerGames, LB_SIZE, weekKey(new Date(nowMs - 21 * 86400000)), n));
  const wcCut = nowMs - SHARE_TTL * 1000;   // 월드컵 내용(KV)이 만든 날 + 30일에 사라지므로 집계도 함께
  await del('wc_stats', n => env.DB.prepare('DELETE FROM wc_stats WHERE (wc_id, idx) IN (SELECT s.wc_id, s.idx FROM wc_stats s JOIN wc_plays p ON p.wc_id = s.wc_id WHERE p.created_at < ?1 LIMIT ?2)').bind(wcCut, n));
  await del('wc_plays', n => env.DB.prepare('DELETE FROM wc_plays WHERE wc_id IN (SELECT wc_id FROM wc_plays p WHERE created_at < ?1 AND NOT EXISTS (SELECT 1 FROM wc_stats s WHERE s.wc_id = p.wc_id) LIMIT ?2)').bind(wcCut, n));
  // 자격증 내 위치·문항 통계(스펙 2026-12-02-cert-mock-score-record): 마지막 저장일(d·day)로부터 400일
  const certCut = utcDay(new Date(nowMs - TF_RANK_KEEP_DAYS * 86400000));
  await del('cert_day', n => env.DB.prepare('DELETE FROM cert_rank_day WHERE (day, key, std) IN (SELECT day, key, std FROM cert_rank_day WHERE day < ?1 LIMIT ?2)').bind(certCut, n));
  await del('cert_dist', n => env.DB.prepare('DELETE FROM cert_rank_dist WHERE (key, std) IN (SELECT key, std FROM cert_rank_dist WHERE d < ?1 LIMIT ?2)').bind(certCut, n));
  await del('cert_q', n => env.DB.prepare('DELETE FROM cert_q WHERE (key, std) IN (SELECT key, std FROM cert_q WHERE d < ?1 LIMIT ?2)').bind(certCut, n));
  // ② 옛 KV 자료 옮기기(한때, 12-01 끝남). KV 키는 지우지 않는다
  let meta = {};
  try { for (const r of (await env.DB.prepare("SELECT k, v FROM adm_meta WHERE k IN ('lb_legacy_done', 'fb_done', 'fb_cursor', 'fb_moved')").all()).results || []) meta[r.k] = r.v; }
  catch (e) { console.error('adm_cron', 'meta', e && e.message); meta = null; }
  if (meta && env.WORLDCUP_KV && meta.lb_legacy_done !== '1') {
    try {
      const games = Object.keys(SCORE_GAMES);
      const vals = await Promise.all(games.map(g => env.WORLDCUP_KV.get(`lb:${g}:all`, 'json')));
      const rows = games.map((g, i) => [g, JSON.stringify(Array.isArray(vals[i]) ? vals[i] : [])]);
      await env.DB.batch([
        env.DB.prepare("INSERT OR REPLACE INTO lb_legacy (game, body, at) SELECT j.value->>'$[0]', j.value->>'$[1]', ?2 FROM json_each(?1) j").bind(JSON.stringify(rows), now.toISOString()),
        metaSet(env, 'lb_legacy_done', '1')
      ]);
    } catch (e) { console.error('adm_cron', 'lb_legacy', e && e.message); }
  }
  if (meta && env.WORLDCUP_KV && meta.fb_done !== '1' && D1_CRON_FB_MOVE > 0) {
    try {
      const opt = { prefix: 'fb:', limit: D1_CRON_FB_MOVE }; if (meta.fb_cursor) opt.cursor = meta.fb_cursor;
      const lst = await env.WORLDCUP_KV.list(opt);
      const vals = await Promise.all(lst.keys.map(k => env.WORLDCUP_KV.get(k.name, 'json')));
      const rows = [];
      lst.keys.forEach((k, i) => {
        const v = vals[i]; if (!v || !v.t) return;
        rows.push({ id: k.name.split(':').pop(), tool: v.tool || k.name.split(':')[1] || null, qid: Number.isInteger(v.qid) ? v.qid : null, took: v.took === 'yes' || v.took === 'no' ? v.took : null, text: String(v.text || ''), std: v.std || null, t: v.t });
      });
      const done = lst.list_complete || !lst.cursor;
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO fb_inbox (id, kind, src, page, tool, qid, took, text, std, status, created_at) SELECT j.value->>'$.id', 'opinion', 'mock', NULL, j.value->>'$.tool', j.value->>'$.qid', j.value->>'$.took', j.value->>'$.text', j.value->>'$.std', 'new', j.value->>'$.t' FROM json_each(?1) j").bind(JSON.stringify(rows)),
        // 옮긴 수 = 바로 앞 문장이 실제로 넣은 줄(이미 있던 id 는 세지 않음)
        env.DB.prepare("INSERT INTO adm_meta (k, v) VALUES ('fb_moved', CAST(changes() AS TEXT)) ON CONFLICT (k) DO UPDATE SET v = CAST(CAST(v AS INTEGER) + changes() AS TEXT)"),
        metaSet(env, 'fb_cursor', done ? '' : lst.cursor),
        metaSet(env, 'fb_done', done ? '1' : '0')
      ]);
    } catch (e) { console.error('adm_cron', 'fb_move', e && e.message); }
  }
  // ③ 남김
  try {
    await env.DB.batch([
      metaSet(env, 'cron_at', now.toISOString()),
      metaSet(env, 'cron_deleted', deleted),
      env.DB.prepare('INSERT INTO adm_usage_daily (day, metric, value, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (day, metric) DO UPDATE SET value = excluded.value, at = excluded.at').bind(utcDay(now), 'cron_deleted', deleted, now.toISOString())
    ]);
  } catch (e) { console.error('adm_cron', 'meta_save', e && e.message); }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const host = url.hostname;

    // ---- 내 IP ----
    if (url.pathname === '/api/myip') {
      const cf = request.cf || {};
      return json({
        ip: request.headers.get('cf-connecting-ip') || '',
        country: cf.country || '', region: cf.region || '', city: cf.city || '', postalCode: cf.postalCode || '',
        latitude: cf.latitude || '', longitude: cf.longitude || '', timezone: cf.timezone || '',
        asn: cf.asn || '', isp: cf.asOrganization || '', colo: cf.colo || '',
        userAgent: request.headers.get('user-agent') || ''
      });
    }

    // ---- 임의 IP 위치 조회 (ipwho.is 무료 API + 엣지 캐시) ----
    if (url.pathname === '/api/geo') {
      // 우리 사이트에서 온 요청만 허용 (외부에서 프록시로 남용 방지)
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);

      const ip = (url.searchParams.get('ip') || '').trim();
      if (!ip || !(IPV4.test(ip) || IPV6.test(ip))) return json({ ok: false, error: 'invalid_ip' }, 400);
      if (isPrivate(ip)) return json({ ok: false, error: 'private_ip' }, 400);

      const cache = caches.default;
      const cacheKey = new Request(`https://${host}/api/geo/cache/${ip}`);
      const hit = await cache.match(cacheKey);
      if (hit) return hit;

      // 여러 무료 제공처를 순서대로 시도 (한 곳이 막혀도 동작하도록)
      const providers = [
        { name: 'ipwho.is', url: `https://ipwho.is/${ip}`, parse: d => d.success ? ({ country: d.country, cc: d.country_code, flag: d.flag && d.flag.emoji, region: d.region, city: d.city, postal: d.postal, lat: d.latitude, lon: d.longitude, tz: d.timezone && d.timezone.id, utc: d.timezone && d.timezone.utc, asn: d.connection && d.connection.asn, isp: d.connection && d.connection.isp, org: d.connection && d.connection.org, type: d.type }) : (/(limit|quota|exceed)/i.test(d.message || '') ? 'quota' : null) },
        { name: 'freeipapi', url: `https://freeipapi.com/api/json/${ip}`, parse: d => d.countryName ? ({ country: d.countryName, cc: d.countryCode, flag: '', region: d.regionName, city: d.cityName, postal: d.zipCode, lat: d.latitude, lon: d.longitude, tz: (d.timeZones && d.timeZones[0]) || '', utc: '', asn: '', isp: d.asnOrganization || '', org: '', type: d.ipVersion === 6 ? 'IPv6' : 'IPv4' }) : null },
        { name: 'ipapi.co', url: `https://ipapi.co/${ip}/json/`, parse: d => d.error ? (/(quota|limit|throttl)/i.test(d.reason || '') ? 'quota' : null) : ({ country: d.country_name, cc: d.country_code, flag: '', region: d.region, city: d.city, postal: d.postal, lat: d.latitude, lon: d.longitude, tz: d.timezone, utc: d.utc_offset, asn: (d.asn || '').replace(/^AS/, ''), isp: d.org, org: d.org, type: d.version || '' }) }
      ];
      let info = null, quota = false, errors = [];
      for (const p of providers) {
        try {
          const r = await fetch(p.url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; dailyfreetoolbox/1.0; +https://dailyfreetoolbox.com)', 'accept': 'application/json' }, cf: { cacheTtl: 0 } });
          if (!r.ok) { errors.push(p.name + ':' + r.status); continue; }
          const d = await r.json();
          const parsed = p.parse(d);
          if (parsed === 'quota') { quota = true; errors.push(p.name + ':quota'); continue; }
          if (!parsed) { errors.push(p.name + ':nodata'); continue; }
          info = parsed; break;
        } catch (e) { errors.push(p.name + ':' + (e && e.message ? e.message.slice(0, 40) : 'err')); }
      }
      if (!info) {
        return json({ ok: false, error: quota ? 'quota' : 'upstream', detail: errors.join(' | ') }, quota ? 429 : 502);
      }
      const body = {
        ok: true, ip, type: info.type || '',
        country: info.country || '', countryCode: info.cc || '', flag: info.flag || '',
        region: info.region || '', city: info.city || '', postal: info.postal || '',
        latitude: info.lat ?? '', longitude: info.lon ?? '',
        timezone: info.tz || '', utcOffset: info.utc || '',
        asn: info.asn || '', isp: info.isp || '', org: info.org || ''
      };
      const res = json(body, 200, { 'cache-control': 'public, max-age=2592000' }); // 30일
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
      return res;
    }


    // ---- 편입영어 모의고사 '응시자 중 내 위치': 실전 모드를 끝내면 점수 칸 합계에 더하고 상위 % 를 돌려준다 ----
    if (url.pathname === '/api/tf-rank' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      const ip = request.headers.get('CF-Connecting-IP') || '';
      if (!rateOk('tfrx:' + ip, 60, 60 * 1000)) return json({ ok: false, error: 'rate' }, 429);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      let b;
      try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      if (!b || typeof b !== 'object') return json({ ok: false, error: 'bad_request' }, 400);
      const school = String(b.school || ''), round = b.round;
      const k = tfRankKeyOf(school, round, b.ver);
      if (k.error) return json({ ok: false, error: k.error }, 400);
      const { pct, total, answered, dur } = b;
      if (typeof pct !== 'number' || !Number.isFinite(pct) || pct < 0 || pct > 100) return json({ ok: false, error: 'bad_request' }, 400);
      if (!Number.isInteger(total) || total < 10 || total > 200) return json({ ok: false, error: 'bad_request' }, 400);
      if (!Number.isInteger(answered) || answered < Math.ceil(total / 2) || answered > total) return json({ ok: false, error: 'bad_request' }, 400);
      if (typeof dur !== 'number' || !Number.isFinite(dur) || dur < answered * 8000) return json({ ok: false, error: 'bad_request' }, 400);
      if (b.website) return json({ ok: false, error: 'bad_request' }, 400);         // 숨은 칸이 채워졌으면 봇
      const qs = tfQs(b.qs, total);
      // 집계 여부: 같은 IP 1시간 10건, 같은 IP·같은 회차 하루 3건까지. 넘쳐도 오류 없이 위치만 보여 준다
      const use = b.count === true && rateOk('tfrh:' + ip, 10, 60 * 60 * 1000) && rateOk('tfr1:' + ip + ':' + school + ':' + round, 3, 24 * 60 * 60 * 1000);
      const today = utcDay(), paused = env.TF_RANK_PAUSE === '1';
      const bin = tfRankBin(pct);
      if (!Number.isInteger(bin) || bin < 0 || bin > 100) return json({ ok: false, error: 'bad_request' }, 400);
      let saved = false, full = false, dist = null, n = 0;
      if (use && !paused) {
        const path = '$[' + bin + ']';                // 경로는 JS 에서 글자로(SQL 안에서 숫자를 이어 붙이면 '$[58.0]' 이 될 수 있음)
        const mine = new Array(101).fill(0); mine[bin] = 1;
        try {
          const r = await env.DB.batch([
            env.DB.prepare(TF_RANK_UPSERT).bind(k.school, k.round, k.ver, JSON.stringify(mine), today, path, TF_RANK_ROUND_DAY),
            env.DB.prepare(TF_RANK_DAY_UPSERT).bind(today, k.school, k.round, k.ver)
          ].concat(qs ? [env.DB.prepare(TF_Q_UPSERT).bind(k.school, k.round, k.ver, JSON.stringify(Object.fromEntries(qs.map(x => [String(x[0]), [x[1], 1]]))), today, JSON.stringify(qs), TF_Q_DAY)] : []));
          const row = r[0] && r[0].results && r[0].results[0];
          if (row) { saved = true; dist = tfRankParse(row.b); n = row.n; }
          else full = true;                           // 회차당 하루 몫 찼음: 쓰기 0
        } catch (e) { console.error('tf_rank_db', e && e.message); }   // IP·User-Agent 는 남기지 않는다
      }
      if (!saved) {
        try {
          const row = await env.DB.prepare('SELECT b, n FROM tf_rank_dist WHERE school = ?1 AND round = ?2 AND ver = ?3').bind(k.school, k.round, k.ver).first();
          dist = row ? tfRankParse(row.b) : new Array(101).fill(0); n = row ? row.n : 0;
        } catch (e) { console.error('tf_rank_db', e && e.message); return json({ ok: false, error: 'db' }, 503); }
        if (use) { dist[bin] += 1; n += 1; }         // 멈춤·몫 찼음·저장 실패도 저장됐을 때와 같은 식
      }
      // 집계에 넣지 않은 점수(count:false)는 분포에 내가 없어 상위 % 가 100 을 넘을 수 있다 → 나를 더한 분포로 위치만 계산(보이는 n 은 그대로). 스펙 변경 이력 (6)
      let top;
      if (use) top = tfRankTop(dist, n, bin);
      else { const d2 = dist.slice(); d2[bin] += 1; top = tfRankTop(d2, n + 1, bin); }
      const out = { ok: true, n, top, saved };
      if (use && paused) out.paused = true;
      if (use && full) out.full = true;
      return json(out);
    }
    // 측정용 조회: 저장된 n 과 오늘(UTC) 저장 수
    if (url.pathname === '/api/tf-rank' && request.method === 'GET') {
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      const school = url.searchParams.get('school') || '', round = Number(url.searchParams.get('round'));
      const k = tfRankKeyOf(school, round, url.searchParams.get('ver') || '');
      if (k.error) return json({ ok: false, error: k.error }, 400);
      let row;
      try { row = await env.DB.prepare('SELECT n, d, w FROM tf_rank_dist WHERE school = ?1 AND round = ?2 AND ver = ?3').bind(k.school, k.round, k.ver).first(); }
      catch (e) { console.error('tf_rank_db', e && e.message); return json({ ok: false, error: 'db' }, 503); }
      return json({ ok: true, n: row ? row.n : 0, today: row && row.d === utcDay() ? row.w : 0 }, 200, { 'cache-control': 'public, max-age=60' });
    }

    // ---- 자격증 필기 모의고사 '응시자 중 내 위치'·문항 통계: 실전 모드를 끝내면 점수 칸·문항 정답 합계에 더하고 상위 % 를 돌려준다 ----
    if (url.pathname === '/api/cert-rank' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      const ip = request.headers.get('CF-Connecting-IP') || '';
      if (!rateOk('crx:' + ip, 60, 60 * 1000)) return json({ ok: false, error: 'rate' }, 429);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      let b;
      try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      if (!b || typeof b !== 'object') return json({ ok: false, error: 'bad_request' }, 400);
      if (b.website) return json({ ok: false, error: 'bad_request' }, 400);         // 숨은 칸이 채워졌으면 봇
      const k = certCheck(b);
      if (k.error) return json({ ok: false, error: k.error }, 400);
      const bin = tfRankBin(b.pct);
      if (!Number.isInteger(bin) || bin < 0 || bin > 100) return json({ ok: false, error: 'bad_request' }, 400);
      // 집계 여부: 같은 IP 1시간 10건, 같은 IP·같은 시험 하루 5건까지. 넘쳐도 오류 없이 위치만 보여 준다
      const use = b.count === true && rateOk('crh:' + ip, 10, 60 * 60 * 1000) && rateOk('cr1:' + ip + ':' + k.key, 5, 24 * 60 * 60 * 1000);
      const today = utcDay(), paused = env.CERT_RANK_PAUSE === '1';
      let saved = false, full = false, dist = null, n = 0;
      if (use && !paused) {
        const mine = new Array(101).fill(0); mine[bin] = 1;
        const first = {}; for (const [qid, ok] of k.qs) first[qid] = [ok, 1];
        try {
          const r = await env.DB.batch([
            env.DB.prepare(CERT_UPSERT).bind(k.key, k.std, JSON.stringify(mine), today, '$[' + bin + ']', CERT_RANK_DAY),
            env.DB.prepare(CERT_DAY_UPSERT).bind(today, k.key, k.std),
            env.DB.prepare(CERT_Q_UPSERT).bind(k.key, k.std, JSON.stringify(first), today, JSON.stringify(k.qs))
          ]);
          const row = r[0] && r[0].results && r[0].results[0];
          if (row) { saved = true; dist = tfRankParse(row.b); n = row.n; }
          else full = true;                           // 시험별 하루 몫 찼음: 쓰기 0
        } catch (e) { console.error('cert_rank_db', e && e.message); }   // IP·User-Agent 는 남기지 않는다
      }
      if (!saved) {
        try {
          const row = await env.DB.prepare('SELECT b, n FROM cert_rank_dist WHERE key = ?1 AND std = ?2').bind(k.key, k.std).first();
          dist = row ? tfRankParse(row.b) : new Array(101).fill(0); n = row ? row.n : 0;
        } catch (e) { console.error('cert_rank_db', e && e.message); return json({ ok: false, error: 'db' }, 503); }
        if (use) { dist[bin] += 1; n += 1; }         // 멈춤·몫 찼음·저장 실패도 저장됐을 때와 같은 식
      }
      // 집계에 넣지 않은 점수(count:false)는 분포에 내가 없어 상위 % 가 100 을 넘을 수 있다 → 나를 더한 분포로 위치만 계산(보이는 n 은 그대로)
      let top;
      if (use) top = tfRankTop(dist, n, bin);
      else { const d2 = dist.slice(); d2[bin] += 1; top = tfRankTop(d2, n + 1, bin); }
      const out = { ok: true, n, top, saved };
      if (use && paused) out.paused = true;
      if (use && full) out.full = true;
      return json(out);
    }

    // ---- 모의고사 의견: 글·문항 번호·응시 여부만 D1 fb_inbox 에 400일 저장(scheduled 가 지움). IP·기기 정보는 저장하지 않는다 ----
    if (url.pathname === '/api/feedback' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const tool = FB_TOOLS[body.tool] || (/^tf-[a-z]{2,12}$/.test(String(body.tool)) ? { maxQid: 399, std: '2026' } : null);   // 편입영어 모의고사는 학교마다 tf-<학교>, qid = 회차×100+문항
      if (!tool) return json({ ok: false, error: 'bad_tool' }, 400);
      if (body.website) return json({ ok: false, error: 'bad_request' }, 400);         // 숨은 칸이 채워졌으면 봇
      const text = maskContact(String(body.text || '').replace(/\s+/g, ' ').trim());
      if (text.length < 10 || text.length > 500) return json({ ok: false, error: 'length' }, 400);
      const qid = Number.isInteger(body.qid) && body.qid >= 1 && body.qid <= tool.maxQid ? body.qid : null;
      const took = body.took === 'yes' || body.took === 'no' ? body.took : null;
      const ip = request.headers.get('CF-Connecting-IP') || '';
      if (!rateOk('fbh:' + ip, 5, 60 * 60 * 1000) || !rateOk('fbd:' + ip, 20, 24 * 60 * 60 * 1000)) return json({ ok: false, error: 'rate' }, 429);
      const now = new Date();
      try {   // 하루 상한(UTC 날): 그 도구 D1_DAY_FB_TOOL · 모의고사 전체 D1_DAY_FB_MOCK
        const c = await env.DB.prepare("SELECT COUNT(*) AS all_n, SUM(tool = ?1) AS tool_n FROM fb_inbox WHERE src = 'mock' AND created_at >= ?2").bind(String(body.tool), isoDayStart(now)).first();
        if ((c.tool_n || 0) >= D1_DAY_FB_TOOL || (c.all_n || 0) >= D1_DAY_FB_MOCK) return json({ ok: false, error: 'daily_full' }, 429);
        await env.DB.prepare("INSERT INTO fb_inbox (id, kind, src, page, tool, qid, took, text, std, status, created_at) VALUES (?1, 'opinion', 'mock', NULL, ?2, ?3, ?4, ?5, ?6, 'new', ?7)")
          .bind(wcGenId() + wcGenId().slice(0, 4), String(body.tool), qid, took, text, tool.std, now.toISOString()).run();
      } catch (e) {
        console.error('adm_fb', e && e.message);
        return json({ ok: false, error: 'quota' }, 429);
      }
      return json({ ok: true });
    }

    // ---- 밸런스 게임: 짧은 공유 링크 (제목 + A/B 질문 목록을 KV 에 30일 저장) ----
    if (url.pathname === '/api/balance' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const title = String(body.title || '밸런스 게임').slice(0, 60);
      const pairs = (Array.isArray(body.pairs) ? body.pairs.slice(0, 100) : [])
        .map(p => Array.isArray(p) ? [String(p[0] || '').slice(0, 80), String(p[1] || '').slice(0, 80)] : null)
        .filter(p => p && p[0] && p[1]);
      if (pairs.length < 1) return json({ ok: false, error: 'need_more_items' }, 400);
      const id = wcGenId();
      const createdAt = Date.now(), expiresAt = expiresAtOf(createdAt);
      const bad = await shareCreate(env, request, 'bg', { id, body: { title, pairs, createdAt, expiresAt } });
      if (bad) return bad;
      return json({ ok: true, id, expiresAt });
    }
    if (url.pathname === '/api/balance' && request.method === 'GET') {
      if (!env.DB && !env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
      const id = (url.searchParams.get('id') || '').trim();
      if (!/^[0-9a-z]{4,16}$/.test(id)) return json({ ok: false, error: 'invalid_id' }, 400);
      const data = await shareGet(env, 'bg', id);
      if (!data) return json({ ok: false, error: 'not_found' }, 404);
      return json({ ok: true, title: data.title, pairs: data.pairs, expiresAt: data.expiresAt || expiresAtOf(data.createdAt || Date.now()) }, 200, { 'cache-control': 'public, max-age=3600' });
    }

    // ---- 축구 라인업: 짧은 공유 링크 (경기 정보·명단·배치·메모를 KV 에 30일 저장) ----
    if (url.pathname === '/api/lineup' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      let b;
      try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const str = (v, n) => String(v || '').slice(0, n);
      const size = [5, 6, 7, 8, 9, 11].includes(+b.size) ? +b.size : 11;
      const players = (Array.isArray(b.players) ? b.players.slice(0, 40) : []).map(p => ({ name: str(p && p.name, 12), no: str(p && p.no, 2) })).filter(p => p.name);
      const slots = (Array.isArray(b.slots) ? b.slots.slice(0, 11) : []).map(s => ({
        x: Math.max(0, Math.min(100, +s.x || 0)), y: Math.max(0, Math.min(100, +s.y || 0)),
        role: str(s && s.role, 2), p: (Number.isInteger(s && s.p) && s.p >= 0 && s.p < players.length) ? s.p : null
      }));
      if (!slots.some(s => s.p != null)) return json({ ok: false, error: 'need_more_items' }, 400);
      const data = { team: str(b.team, 30), vs: str(b.vs, 30), when: str(b.when, 30), place: str(b.place, 30), size, formation: str(b.formation, 12), color: Math.max(0, Math.min(7, +b.color || 0)), players, slots, memo: str(b.memo, 1000) };
      const id = wcGenId();
      const createdAt = Date.now(), expiresAt = expiresAtOf(createdAt);
      const bad = await shareCreate(env, request, 'lu', { id, body: { data, createdAt, expiresAt } });
      if (bad) return bad;
      return json({ ok: true, id, expiresAt });
    }
    if (url.pathname === '/api/lineup' && request.method === 'GET') {
      if (!env.DB && !env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
      const id = (url.searchParams.get('id') || '').trim();
      if (!/^[0-9a-z]{4,16}$/.test(id)) return json({ ok: false, error: 'invalid_id' }, 400);
      const rec = await shareGet(env, 'lu', id);
      if (!rec) return json({ ok: false, error: 'not_found' }, 404);
      return json({ ok: true, data: rec.data, expiresAt: rec.expiresAt }, 200, { 'cache-control': 'public, max-age=3600' });
    }

    // ---- 광고 설정: 조회(공개, 5분 캐시) / 저장(관리자 토큰) ----
    if (url.pathname === '/api/ads' && request.method === 'GET') {
      if (!env.WORLDCUP_KV) return json({ ok: true, config: null }, 200, { 'cache-control': 'no-store' });
      const wantAdmin = url.searchParams.get('admin') === '1';
      if (wantAdmin) { // 관리 페이지 불러오기: 토큰을 여기서부터 검증 (시크릿 부재·불일치를 바로 알림)
        if (!env.ADMIN_TOKEN) return json({ ok: false, error: 'no_admin_token' }, 500);
        if (request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return json({ ok: false, error: 'unauthorized' }, 401);
      }
      const isAdmin = wantAdmin;
      const cache = caches.default; const ck = new Request(`https://${host}/api/ads`);
      if (!isAdmin) { const hit = await cache.match(ck); if (hit) return hit; }
      const cfg = await env.WORLDCUP_KV.get('ads:config', 'json');
      const res = json({ ok: true, config: cfg || null }, 200, { 'cache-control': isAdmin ? 'no-store' : 'public, max-age=300' });
      if (!isAdmin) ctx.waitUntil(cache.put(ck, res.clone()));
      return res;
    }
    if (url.pathname === '/api/ads' && request.method === 'POST') {
      if (!env.ADMIN_TOKEN) return json({ ok: false, error: 'no_admin_token' }, 500);
      if (request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return json({ ok: false, error: 'unauthorized' }, 401);
      if (!env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
      let body; try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const text = JSON.stringify(body); if (text.length > 60000) return json({ ok: false, error: 'too_large' }, 413);
      body.updatedAt = new Date().toISOString();
      try {
        await env.WORLDCUP_KV.put('ads:config', JSON.stringify(body));
      } catch (e) {
        // KV 하루 쓰기 한도(무료 1,000회) 초과 등
        return json({ ok: false, error: 'kv_write_failed', detail: String(e && e.message || e).slice(0, 200) }, 500);
      }
      try { await caches.default.delete(new Request(`https://${host}/api/ads`)); } catch (e) { }
      return json({ ok: true, updatedAt: body.updatedAt });
    }

    // ---- 광고 배너 이미지: 올리기(관리자 토큰) / 내려받기(공개, 장기 캐시) / 지우기(관리자 토큰) ----
    // 관리 페이지에서 올린 이미지 파일을 KV 에 보관한다. 주소는 /api/ads/image/<id> — id 가 매번 새로 생겨 내용이 바뀌지 않으므로 오래 캐시해도 된다.
    if (url.pathname === '/api/ads/image' && request.method === 'POST') {
      if (!env.ADMIN_TOKEN) return json({ ok: false, error: 'no_admin_token' }, 500);
      if (request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return json({ ok: false, error: 'unauthorized' }, 401);
      if (!env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
      const buf = await request.arrayBuffer();
      if (!buf.byteLength) return json({ ok: false, error: 'bad_request' }, 400);
      if (buf.byteLength > AD_IMG_MAX) return json({ ok: false, error: 'too_large' }, 413);
      const type = adImageType(new Uint8Array(buf));   // 보낸 쪽이 적은 종류는 믿지 않고 파일 앞머리로 판별
      if (!type) return json({ ok: false, error: 'bad_type' }, 415);
      let id = ''; const rnd = crypto.getRandomValues(new Uint8Array(12));
      for (const b of rnd) id += WC_ID_CHARS[b % WC_ID_CHARS.length];
      try {
        await env.WORLDCUP_KV.put('adimg:' + id, buf, { metadata: { type, size: buf.byteLength, at: new Date().toISOString() } });
      } catch (e) {
        return json({ ok: false, error: 'kv_write_failed', detail: String(e && e.message || e).slice(0, 200) }, 500);
      }
      return json({ ok: true, id, url: '/api/ads/image/' + id, type, size: buf.byteLength });
    }
    if (url.pathname.startsWith('/api/ads/image/')) {
      const id = url.pathname.slice('/api/ads/image/'.length);
      if (!/^[0-9a-z]{8,16}$/.test(id)) return json({ ok: false, error: 'not_found' }, 404);
      const ck = new Request(`https://${host}/api/ads/image/${id}`);
      if (request.method === 'DELETE') {
        if (!env.ADMIN_TOKEN) return json({ ok: false, error: 'no_admin_token' }, 500);
        if (request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return json({ ok: false, error: 'unauthorized' }, 401);
        if (!env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
        await env.WORLDCUP_KV.delete('adimg:' + id);
        try { await caches.default.delete(ck); } catch (e) { }
        return json({ ok: true });
      }
      if (request.method === 'GET') {
        if (!env.WORLDCUP_KV) return json({ ok: false, error: 'not_found' }, 404);
        const hit = await caches.default.match(ck); if (hit) return hit;
        const rec = await env.WORLDCUP_KV.getWithMetadata('adimg:' + id, 'arrayBuffer');
        if (!rec || !rec.value) return json({ ok: false, error: 'not_found' }, 404);
        const res = new Response(rec.value, { status: 200, headers: {
          'content-type': (rec.metadata && AD_IMG_TYPES.includes(rec.metadata.type)) ? rec.metadata.type : 'application/octet-stream',
          'cache-control': 'public, max-age=31536000, immutable',
          'x-content-type-options': 'nosniff'
        } });
        ctx.waitUntil(caches.default.put(ck, res.clone()));
        return res;
      }
    }

    // ---- 게임 랭킹: 조회 (옛 전체판·이번 주 KV 판 + D1 합친 목록, 엣지 30초) ----
    if (url.pathname === '/api/score' && request.method === 'GET') {
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      const game = url.searchParams.get('game') || '';
      const g = SCORE_GAMES[game];
      if (!g) return json({ ok: false, error: 'unknown_game' }, 400);
      const wk = weekKey();
      const ck = new Request(`https://${host}/api/score/cache/${encodeURIComponent(game)}/${wk}`);
      const hit = await caches.default.match(ck); if (hit) return hit;
      let bd;
      try { bd = await lbBoards(env, game, g, wk); }
      catch (e) { console.error('adm_lb', e && e.message); return json({ ok: false, error: 'db' }, 503); }
      const res = json({ ok: true, week: wk, all: bd.all, weekly: bd.weekly }, 200, { 'cache-control': 'public, max-age=30' });
      ctx.waitUntil(caches.default.put(ck, res.clone()));
      return res;
    }
    // ---- 게임 랭킹: 등록 (합친 목록 100위 안이고 하루 몫 안이면 D1 lb_scores 1행) ----
    if (url.pathname === '/api/score' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      const ip = request.headers.get('cf-connecting-ip') || '0';
      if (!rateOk(ip, 5, 60000)) return json({ ok: false, error: 'rate' }, 429);
      let b; try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const game = String(b.game || ''); const g = SCORE_GAMES[game];
      if (!g) return json({ ok: false, error: 'unknown_game' }, 400);
      const name = cleanName(b.name); if (!name) return json({ ok: false, error: 'bad_name' }, 400);
      const score = Math.round(+b.score), dur = Math.round(+b.duration || 0);
      if (!Number.isFinite(score) || score < g.min || score > g.max) return json({ ok: false, error: 'bad_score' }, 400);
      if (dur < g.minMs || (g.maxMs && dur > g.maxMs) || (g.msPerPoint && dur < score * g.msPerPoint)) return json({ ok: false, error: 'suspicious' }, 400);
      if (g.units) { // 타수/분 = units / (dur/60000) 이 신고 점수와 맞는지 (±10%)
        const units = Math.round(+b.units || 0);
        if (units < g.units[0] || units > g.units[1]) return json({ ok: false, error: 'suspicious' }, 400);
        const calc = units / (dur / 60000);
        if (Math.abs(calc - score) > Math.max(20, score * 0.1)) return json({ ok: false, error: 'suspicious' }, 400);
      }
      if (g.timeIsScore && Math.abs(dur - score) > Math.max(1500, score * 0.1)) return json({ ok: false, error: 'suspicious' }, 400);
      const meta = String(b.meta || '').slice(0, 20);
      const entry = { n: name, s: score, m: meta, d: new Date().toISOString().slice(0, 10) };
      const wk = weekKey();
      let lists;
      try { const bd = await lbBoards(env, game, g, wk); lists = [bd.all, bd.weekly]; }
      catch (e) { console.error('adm_lb', e && e.message); return json({ ok: true, saved: false, rankAll: null, rankWeek: null, week: wk, all: [], weekly: [] }); }
      const ranks = lists.map(list => {
        let pos = list.findIndex(e => better(g, score, e.s)); if (pos < 0) pos = list.length;
        if (pos >= LB_SIZE) return null;
        list.splice(pos, 0, entry); if (list.length > LB_SIZE) list.length = LB_SIZE;
        return pos + 1;
      });
      let saved = true;
      if (ranks[0] || ranks[1]) {
        try {
          if (await dayCount(env, 'lb') >= D1_DAY_LB) saved = false;
          else {
            await env.DB.batch([
              env.DB.prepare('INSERT INTO lb_scores (game, week, name, score, meta, day) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(game, wk, name, score, meta, entry.d),
              dayAdd(env, 'lb', 1)
            ]);
            try { await caches.default.delete(new Request(`https://${host}/api/score/cache/${encodeURIComponent(game)}/${wk}`)); } catch (e) { }
          }
        } catch (e) { console.error('adm_lb', e && e.message); saved = false; }
      }
      return json({ ok: true, saved, rankAll: ranks[0], rankWeek: ranks[1], week: wk, all: lists[0], weekly: lists[1] });
    }

    // ---- 이상형 월드컵: 만들기 ----
    if (url.pathname === '/api/worldcup' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      if (!env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const title = String(body.title || '이상형 월드컵').slice(0, 60);
      const items = Array.isArray(body.items) ? body.items.slice(0, 64) : [];
      if (items.length < 2) return json({ ok: false, error: 'need_more_items' }, 400);
      const cleanItems = items.map(it => ({
        name: String((it && it.name) || '').slice(0, 40),
        img: typeof (it && it.img) === 'string' ? it.img.slice(0, 6_000_000) : ''
      })).filter(it => it.name);
      if (cleanItems.length < 2) return json({ ok: false, error: 'need_more_items' }, 400);
      const createdAt = Date.now(), expiresAt = expiresAtOf(createdAt);
      const payload = JSON.stringify({ title, items: cleanItems, stats: {}, totalPlays: 0, createdAt, expiresAt });
      if (payload.length > 24_000_000) return json({ ok: false, error: 'too_large' }, 413);
      const id = wcGenId();
      try {
        await env.WORLDCUP_KV.put('wc:' + id, payload, { expiration: expiresAt });
      } catch (e) {
        return json({ ok: false, error: 'quota' }, 429);
      }
      return json({ ok: true, id, expiresAt });
    }

    // ---- 이상형 월드컵: 불러오기 ----
    if (url.pathname === '/api/worldcup' && request.method === 'GET') {
      if (!env.WORLDCUP_KV) return json({ ok: false, error: 'not_configured' }, 500);
      const id = (url.searchParams.get('id') || '').trim();
      if (!/^[0-9a-z]{4,16}$/.test(id)) return json({ ok: false, error: 'invalid_id' }, 400);
      const data = await env.WORLDCUP_KV.get('wc:' + id, 'json');
      if (!data) return json({ ok: false, error: 'not_found' }, 404);
      let st = null;   // 집계는 D1 에 행이 있으면 D1, 없으면(또는 D1 오류) KV
      try { if (env.DB) st = await wcStatsOf(env, id); } catch (e) { console.error('adm_wc', e && e.message); }
      return json({ ok: true, title: data.title, items: data.items, stats: st ? st.stats : (data.stats || {}), totalPlays: st ? st.total : (data.totalPlays || 0), expiresAt: data.expiresAt || expiresAtOf(data.createdAt || Date.now()) });
    }

    // ---- 이상형 월드컵: 결과 반영(승률 집계) — 집계는 D1 wc_plays·wc_stats, KV 쓰기 0 ----
    if (url.pathname === '/api/worldcup/vote' && request.method === 'POST') {
      if (!isSameOrigin(request, host)) return json({ ok: false, error: 'forbidden' }, 403);
      if (!env.WORLDCUP_KV || !env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      const ip = request.headers.get('CF-Connecting-IP') || '';
      if (!rateOk('wcv:' + ip, 10, 60 * 1000)) return json({ ok: false, error: 'rate' }, 429);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
      const id = String(body.id || '').trim();
      const championIdx = Number.isInteger(body.championIdx) ? body.championIdx : null;
      if (!/^[0-9a-z]{4,16}$/.test(id) || championIdx === null) return json({ ok: false, error: 'bad_request' }, 400);
      const data = await env.WORLDCUP_KV.get('wc:' + id, 'json');
      if (!data) return json({ ok: false, error: 'not_found' }, 404);
      const nItems = Array.isArray(data.items) ? data.items.length : 0;
      const played = new Set((Array.isArray(body.playedIdx) ? body.playedIdx : []).filter(n => Number.isInteger(n) && n >= 0 && n < nItems));   // 같은 번호는 한 번만
      const champOk = championIdx >= 0 && championIdx < nItems;
      if (champOk) played.add(championIdx);
      let st;
      try { st = await wcStatsOf(env, id); }
      catch (e) { console.error('adm_wc', e && e.message); return json({ ok: true, stats: data.stats || {}, totalPlays: data.totalPlays || 0, sampled: true, saved: false }); }
      const first = !st;
      const curStats = st ? st.stats : (data.stats || {}), curTotal = st ? st.total : (data.totalPlays || 0);
      // 표본 집계(옛 규칙 그대로): 참여 100회까지는 전부, 그 뒤로는 5회 중 1회만 5배 가중치로
      const weight = curTotal >= VOTE_SAMPLE_AFTER ? VOTE_SAMPLE_RATE : 1;
      if (weight > 1 && Math.random() * weight >= 1) return json({ ok: true, stats: curStats, totalPlays: curTotal, sampled: true });
      const rows = [...played].map(i => ({ i, p: weight, c: champOk && i === championIdx ? weight : 0 }));
      const kvStats = data.stats && typeof data.stats === 'object' ? data.stats : {};
      const c = rows.length + (first ? Object.keys(kvStats).length + 1 : 0);
      try {
        if (await dayCount(env, 'wc') + c > D1_DAY_WC) return json({ ok: true, stats: curStats, totalPlays: curTotal, sampled: true, saved: false });
        const stmts = [];
        if (first) {   // 첫 투표 두 건이 동시에 와도 KV 값은 한 번만 들어간다(INSERT OR IGNORE)
          stmts.push(env.DB.prepare('INSERT OR IGNORE INTO wc_plays (wc_id, total, created_at) VALUES (?1, ?2, ?3)').bind(id, data.totalPlays || 0, data.createdAt || Date.now()));
          stmts.push(env.DB.prepare("INSERT OR IGNORE INTO wc_stats (wc_id, idx, played, champion) SELECT ?1, CAST(j.key AS INTEGER), COALESCE(j.value->>'$.played', 0), COALESCE(j.value->>'$.champion', 0) FROM json_each(?2) j").bind(id, JSON.stringify(kvStats)));
        }
        stmts.push(env.DB.prepare("INSERT INTO wc_stats (wc_id, idx, played, champion) SELECT ?1, j.value->>'$.i', j.value->>'$.p', j.value->>'$.c' FROM json_each(?2) j WHERE true ON CONFLICT (wc_id, idx) DO UPDATE SET played = played + excluded.played, champion = champion + excluded.champion").bind(id, JSON.stringify(rows)));
        stmts.push(env.DB.prepare('UPDATE wc_plays SET total = total + ?1 WHERE wc_id = ?2').bind(weight, id));
        stmts.push(dayAdd(env, 'wc', c));
        await env.DB.batch(stmts);
        const after = await wcStatsOf(env, id);
        return json({ ok: true, stats: after ? after.stats : curStats, totalPlays: after ? after.total : curTotal });
      } catch (e) {
        console.error('adm_wc', e && e.message);
        // 쓰기 실패 시에도 플레이는 정상 종료되도록 현재 통계를 그대로 돌려준다
        return json({ ok: true, stats: curStats, totalPlays: curTotal, sampled: true, saved: false });
      }
    }

    // ---- 관리자에게 보내기(모든 도구 쪽 푸터 단추 → report.js). fb_inbox 에 src 'report' 로 400일 ----
    if (url.pathname === '/api/report' && request.method === 'POST') {
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      return reportPost(env, request, host);
    }
    // ---- 쪽 열림 비콘(common.js, 2b 자체 집계): Analytics Engine 에만 한 점(D1 쓰기 0). 쪽 경로 + 직전 사이트 도메인 이름만, IP·User-Agent 는 넣지 않는다 ----
    if (url.pathname === '/api/pv' && request.method === 'POST') {
      if (env.PV && isSameOrigin(request, host)) {
        try { const b = JSON.parse((await request.text()).slice(0, 1000)); const p = pvPath(b && b.p); if (p) env.PV.writeDataPoint({ blobs: [p, pvRef(b.r, host)], indexes: [p.slice(0, 96)] }); } catch (e) {}
      }
      return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
    }
    // ---- PC 스크립트(Growth dtb_admin_push.py · tools/cf_usage_push.py)가 숫자 넣기. Access 밖 경로라 INGEST_TOKEN 으로만 연다 ----
    if (url.pathname === '/api/ingest/stats' && request.method === 'POST') {
      const deny = await ingestOk(request, env);
      if (deny) return deny;
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      try { return await ingestStats(env, request); }
      catch (e) { console.error('adm_api', url.pathname, e && e.message); return json({ ok: false, error: 'db' }, 503); }
    }
    // ---- PC 스크립트(tools/inbox_count.py)용 새 글 숫자. Access 밖 경로라 INGEST_TOKEN 으로만 연다. 부를 때 alert_at 남김 ----
    if (url.pathname === '/api/ingest/inbox-count' && request.method === 'GET') {
      const deny = await ingestOk(request, env);
      if (deny) return deny;
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      try {
        const c = await inboxCount(env);
        await metaSet(env, 'alert_at', new Date().toISOString()).run();
        return json({ ok: true, ...c });
      } catch (e) { console.error('adm_api', url.pathname, e && e.message); return json({ ok: false, error: 'db' }, 503); }
    }

    // ---- 관리자 API (/admin 화면용). 모두 Cloudflare Access 검증(adminOk), 응답 no-store, D1 오류는 그 API 만 503 db ----
    if (url.pathname.startsWith('/api/admin/')) {
      const deny = await adminOk(request, env, host);
      if (deny) return deny;
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 500);
      try {
        if (url.pathname === '/api/admin/inbox' && request.method === 'GET') return await adminInbox(env, url);
        if (url.pathname === '/api/admin/inbox/status' && request.method === 'POST') return await adminInboxStatus(env, request);
        if (url.pathname === '/api/admin/rank' && request.method === 'GET') return await adminRank(env);
        if (url.pathname === '/api/admin/cert' && request.method === 'GET') return await adminCert(env);
        if (url.pathname === '/api/admin/usage' && request.method === 'GET') return await adminUsage(env);
        if (url.pathname === '/api/admin/traffic' && request.method === 'GET') return await adminTraffic(env, url);
        if (url.pathname === '/api/admin/tools' && request.method === 'GET') return await adminTools(env, url);
        if (url.pathname === '/api/admin/inbox/bulk-noreply' && request.method === 'POST') return await adminBulkNoreply(env, request);
        if (url.pathname === '/api/admin/inbox-count' && request.method === 'GET') return json({ ok: true, ...(await inboxCount(env)) });
      } catch (e) {
        console.error('adm_api', url.pathname, e && e.message);
        return json({ ok: false, error: 'db' }, 503);
      }
      return json({ ok: false, error: 'not_found' }, 404);
    }

    // ---- 이상형 월드컵 페이지: 공유된 월드컵이면 카카오톡 등 미리보기용 제목/설명/이미지를 실제 내용으로 바꿔치기 ----
    if ((url.pathname === '/worldcup.html' || url.pathname === '/worldcup') && url.searchParams.has('id') && env.WORLDCUP_KV) {
      const id = url.searchParams.get('id');
      if (/^[0-9a-z]{4,16}$/.test(id)) {
        const data = await env.WORLDCUP_KV.get('wc:' + id, 'json');
        if (data && Array.isArray(data.items) && data.items.length >= 2) {
          const assetRes = await env.ASSETS.fetch(request);
          const wcTitle = data.title || '이상형 월드컵';
          const wcDesc = `${data.items[0].name} vs ${data.items[1].name} 등 ${data.items.length}개 항목 중 최고를 골라보세요!`;
          const rewriter = new HTMLRewriter()
            .on('title', { element(el) { el.setInnerContent(`${wcTitle} - 이상형 월드컵`); } })
            .on('meta[name="description"]', { element(el) { el.setAttribute('content', wcDesc); } })
            .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', wcTitle); } })
            .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', wcDesc); } })
            // 카카오 스크랩은 og:url 이 공유 주소와 다르면 og:url 쪽 메타를 읽을 수 있어, 공유 링크 자체를 og:url 로 지정
            .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', `https://${url.hostname}/worldcup?id=${id}`); } });
          // 공유 썸네일은 항목 사진 대신 월드컵 전용 이미지를 고정 사용 (사용자 사진은 비율이 제각각이라 잘려 보임)
          return rewriter.transform(assetRes);
        }
      }
    }

    // ---- 밸런스 게임 공유 페이지: 제목·설명을 게임 내용으로 치환 ----
    if ((url.pathname === '/balance-game.html' || url.pathname === '/balance-game') && url.searchParams.has('id') && (env.DB || env.WORLDCUP_KV)) {
      const id = url.searchParams.get('id');
      if (/^[0-9a-z]{4,16}$/.test(id)) {
        const data = await shareGet(env, 'bg', id);
        if (data && Array.isArray(data.pairs) && data.pairs.length >= 1) {
          const assetRes = await env.ASSETS.fetch(request);
          const bgTitle = data.title || '밸런스 게임';
          const bgDesc = `${data.pairs[0][0]} vs ${data.pairs[0][1]}${data.pairs.length > 1 ? ` 외 ${data.pairs.length - 1}문제` : ''} — 당신의 선택은?`;
          return new HTMLRewriter()
            .on('title', { element(el) { el.setInnerContent(`${bgTitle} - 밸런스 게임`); } })
            .on('meta[name="description"]', { element(el) { el.setAttribute('content', bgDesc); } })
            .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', bgTitle); } })
            .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', bgDesc); } })
            .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', `https://${url.hostname}/balance-game?id=${id}`); } })
            .transform(assetRes);
        }
      }
    }

    // ---- 라인업 공유 페이지: 제목·설명을 경기 정보로 치환 ----
    if ((url.pathname === '/lineup.html' || url.pathname === '/lineup') && url.searchParams.has('id') && (env.DB || env.WORLDCUP_KV)) {
      const id = url.searchParams.get('id');
      if (/^[0-9a-z]{4,16}$/.test(id)) {
        const rec = await shareGet(env, 'lu', id);
        if (rec && rec.data) {
          const d = rec.data;
          const assetRes = await env.ASSETS.fetch(request);
          const luTitle = `${d.team || '우리 팀'} 라인업${d.when ? ' · ' + d.when : ''}`;
          const starters = d.slots.filter(s => s.p != null).length;
          const luDesc = `${d.size}인제 ${d.formation} · 선발 ${starters}명${d.vs ? ' · vs ' + d.vs : ''}${d.place ? ' · ' + d.place : ''}`;
          return new HTMLRewriter()
            .on('title', { element(el) { el.setInnerContent(`${luTitle} - 축구 라인업`); } })
            .on('meta[name="description"]', { element(el) { el.setAttribute('content', luDesc); } })
            .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', luTitle); } })
            .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', luDesc); } })
            .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', `https://${url.hostname}/lineup?id=${id}`); } })
            .transform(assetRes);
        }
      }
    }

    return env.ASSETS.fetch(request);
  },

  // 하루 1번(wrangler.jsonc crons 41 15 * * * = KST 00:41): D1 dtb-main 의 400일 넘은 줄을 지운다(privacy 약속 — 다음 D1 작업에서도 지우지 않는다)
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    const cut = utcDay(new Date((event && event.scheduledTime ? event.scheduledTime : Date.now()) - TF_RANK_KEEP_DAYS * 24 * 3600 * 1000));
    try {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM tf_rank_day WHERE day < ?1').bind(cut),
        env.DB.prepare('DELETE FROM tf_rank_dist WHERE d < ?1').bind(cut),
        env.DB.prepare('DELETE FROM tf_q WHERE d < ?1').bind(cut)
      ]);
    } catch (e) { console.error('tf_rank_db', e && e.message); }
    // 이 뒤는 스펙 2026-11-27-dtb-admin-d1 몫(공유·받은 글·랭킹·월드컵 집계 지우기, 옛 KV 옮기기). 위 A 지우기와 따로 돈다
    try { await admCron(env, new Date(event && event.scheduledTime ? event.scheduledTime : Date.now())); } catch (e) { console.error('adm_cron', 'all', e && e.message); }
  }
};
