-- dtb-main: 자격증 필기 모의고사 6종 '응시자 중 내 위치'·문항 통계 (Studio 스펙 2026-12-02-cert-mock-score-record)
-- 사람별 줄은 두지 않는다(IP·기기·시각 없음). 400일 지우기는 worker.js scheduled()
CREATE TABLE IF NOT EXISTS cert_rank_dist (
  key TEXT NOT NULL,        -- CERT_EXAMS 키(acc1·acc2·cs1·ipe·ss2·wp)
  std TEXT NOT NULL,        -- 문제 판(window.CERT.std)
  b   TEXT NOT NULL,        -- 101칸 JSON 정수 배열, i번 칸 = 100점 기준 i점 인원
  n   INTEGER NOT NULL,     -- b 합
  d   TEXT NOT NULL,        -- 마지막 저장 UTC 날 YYYYMMDD
  w   INTEGER NOT NULL,     -- d 날 저장 수(시험별 하루 몫 판단)
  PRIMARY KEY (key, std)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS cert_rank_day (
  day TEXT NOT NULL,        -- UTC 날 YYYYMMDD
  key TEXT NOT NULL,
  std TEXT NOT NULL,
  n   INTEGER NOT NULL,
  PRIMARY KEY (day, key, std)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS cert_q (
  key TEXT NOT NULL,
  std TEXT NOT NULL,
  s   TEXT NOT NULL,        -- JSON {"qid": [맞음, 응시], …}
  d   TEXT NOT NULL,        -- 마지막 저장 UTC 날 YYYYMMDD
  PRIMARY KEY (key, std)
) WITHOUT ROWID;
