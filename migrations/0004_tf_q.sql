-- dtb-main: 편입영어·9급 공무원 영어 모의고사 문항 통계 (대표 12-03 데일리 채팅 「둘다 진행해」 — 시험 탭처럼 문항별 정답률)
-- 사람별 줄은 두지 않는다(IP·기기·시각 없음). 400일 지우기는 worker.js scheduled()
CREATE TABLE IF NOT EXISTS tf_q (
  school TEXT NOT NULL,     -- TF_RANK_SCHOOLS slug
  round  INTEGER NOT NULL,  -- 회차
  ver    TEXT NOT NULL,     -- 판 글자(TF_RANK_VERS 값)
  s      TEXT NOT NULL,     -- JSON {"문항 id": [맞음, 응시], …}
  d      TEXT NOT NULL,     -- 마지막 저장 UTC 날 YYYYMMDD
  PRIMARY KEY (school, round, ver)
) WITHOUT ROWID;
