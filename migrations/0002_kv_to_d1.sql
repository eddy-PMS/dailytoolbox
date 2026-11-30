-- dtb-main: dailytoolbox 서버 기능을 모으는 D1. 표 이름 = <기능 앞머리>_<무엇>. 이 파일 = KV 옮기기·관리자 페이지
-- (Studio 스펙 2026-11-27-dtb-admin-d1). 사람별 IP·User-Agent 칸은 두지 않는다. 지우기는 worker.js scheduled()
-- 하루 쓰기 몫은 worker.js D1_DAY_* (스펙 '하루 쓰기 최악 표', A 몫 포함 합 5만 안)

-- 받은 글: 모의고사 의견(src mock) + 관리자에게 보내기(src report, 2a)
CREATE TABLE IF NOT EXISTS fb_inbox (
  id         TEXT PRIMARY KEY,
  kind       TEXT,              -- opinion | suggest | bug
  src        TEXT,              -- mock | report
  page       TEXT,              -- 보내기만(쿼리 없는 경로), 모의고사는 NULL
  tool       TEXT,              -- 모의고사 도구(FB_TOOLS 키·tf-<학교>)
  qid        INTEGER,
  took       TEXT,              -- yes | no | NULL
  text       TEXT,
  std        TEXT,              -- 출제기준 판
  ctx        TEXT,              -- 오류 신고 정보 JSON {vw,vh,br,os,lang} 또는 NULL
  thash      TEXT,              -- 같은 글 거르기(2a)
  status     TEXT NOT NULL DEFAULT 'new',   -- new | seen | fixed | noreply
  status_at  TEXT,
  created_at TEXT NOT NULL      -- ISO UTC
);
CREATE INDEX IF NOT EXISTS fb_inbox_status_created ON fb_inbox (status, created_at);
CREATE INDEX IF NOT EXISTS fb_inbox_created ON fb_inbox (created_at);

-- 공유 링크(30일). body = 옛 KV 값과 같은 JSON
CREATE TABLE IF NOT EXISTS bg_shares (
  id         TEXT PRIMARY KEY,
  body       TEXT,
  created_at INTEGER,           -- ms
  expires_at INTEGER            -- s
);
CREATE INDEX IF NOT EXISTS bg_shares_created ON bg_shares (created_at);
CREATE TABLE IF NOT EXISTS lu_shares (
  id         TEXT PRIMARY KEY,
  body       TEXT,
  created_at INTEGER,
  expires_at INTEGER
);
CREATE INDEX IF NOT EXISTS lu_shares_created ON lu_shares (created_at);

-- 랭킹: 제출 1건 1행 + 옛 KV 전체판(게임당 1행)
CREATE TABLE IF NOT EXISTS lb_scores (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  game  TEXT,
  week  TEXT,                   -- ISO 주 YYYY-Www
  name  TEXT,
  score INTEGER,
  meta  TEXT,
  day   TEXT                    -- YYYY-MM-DD (화면의 d)
);
CREATE INDEX IF NOT EXISTS lb_scores_game_score ON lb_scores (game, score);
CREATE INDEX IF NOT EXISTS lb_scores_game_week_score ON lb_scores (game, week, score);
CREATE TABLE IF NOT EXISTS lb_legacy (
  game TEXT PRIMARY KEY,
  body TEXT,                    -- 옛 KV lb:<game>:all JSON 그대로
  at   TEXT
) WITHOUT ROWID;

-- 월드컵 집계(내용·사진은 KV 그대로)
CREATE TABLE IF NOT EXISTS wc_plays (
  wc_id      TEXT PRIMARY KEY,
  total      INTEGER,
  created_at INTEGER            -- 월드컵 만든 시각 ms(KV createdAt)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS wc_stats (
  wc_id    TEXT,
  idx      INTEGER,
  played   INTEGER,
  champion INTEGER,
  PRIMARY KEY (wc_id, idx)
) WITHOUT ROWID;

-- 광고 설정 판 기록(3단계, 기준은 KV ads:config)
CREATE TABLE IF NOT EXISTS ads_config (
  ver        INTEGER PRIMARY KEY AUTOINCREMENT,
  body       TEXT,
  updated_at TEXT
);

-- 관리자 페이지 숫자·세기
CREATE TABLE IF NOT EXISTS adm_stats_daily (
  day TEXT, kind TEXT, key TEXT, value INTEGER,
  PRIMARY KEY (day, kind, key)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS adm_stats_top (
  kind TEXT, rank INTEGER, key TEXT, value INTEGER, asof TEXT,
  PRIMARY KEY (kind, rank)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS adm_usage_daily (
  day TEXT, metric TEXT, value INTEGER, at TEXT,
  PRIMARY KEY (day, metric)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS adm_meta (
  k TEXT PRIMARY KEY,
  v TEXT
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS adm_day (
  day TEXT,                     -- UTC YYYYMMDD
  k   TEXT,                     -- lb · wc · status · ingest
  n   INTEGER,
  PRIMARY KEY (day, k)
) WITHOUT ROWID;
