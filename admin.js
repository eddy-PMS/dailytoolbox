/* /admin 관리자 페이지 — Studio 스펙 2026-11-27-dtb-admin-d1 1단계
 * 로그인은 Cloudflare Access(이메일 일회용 코드). 이 파일은 토큰을 다루지 않는다.
 * 그리기 규칙: 서버에서 온 글은 textContent / createTextNode 로만 넣는다(HTML 문자열로 넣는 API 를 쓰지 않음). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'cls') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function kst(iso) {   // "11-26 14:03"
    var t = new Date(new Date(iso).getTime() + 9 * 3600 * 1000);
    return pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()) + ' ' + pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes());
  }
  function md(day) { return day ? day.slice(4, 6) + '-' + day.slice(6, 8) : ''; }   // YYYYMMDD → MM-DD
  var LOAD_FAIL = '불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.';

  function api(path, opt) {
    opt = opt || {};
    opt.credentials = 'same-origin';
    opt.headers = Object.assign({ accept: 'application/json' }, opt.headers || {});
    return fetch(path, opt).then(function (r) {
      if (r.status === 403 || r.status === 401) { authMsg('이메일 인증이 필요해요. 새로 고침하면 인증 화면이 떠요.'); throw new Error('auth'); }
      if (r.status === 503) return r.json().then(function (d) {
        if (d && d.error === 'no_access_config') authMsg('워커에 Access 설정(ACCESS_TEAM·ACCESS_AUD·ADMIN_EMAIL)이 없어요.');
        throw new Error(d && d.error || 'db');
      });
      return r;
    }, function (e) { authMsg('인증이 끝났을 수 있어요. 새로 고침해 주세요.'); throw e; });
  }
  function authMsg(t) { var m = $('authMsg'); m.textContent = t; m.className = 'msg err'; }

  // ---------- 탭 ----------
  var TABS = ['traffic', 'tools', 'inbox', 'rank', 'cert', 'usage', 'ads'];
  var loaded = {};
  function show(tab) {
    if (TABS.indexOf(tab) < 0) tab = 'inbox';   // 2b 전에는 첫 탭이 받은 글
    TABS.forEach(function (t) {
      $('p-' + t).hidden = t !== tab;
      var b = document.querySelector('.tabs button[data-tab="' + t + '"]');
      b.className = t === tab ? 'on' : '';
      if (t === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (!loaded[tab]) { loaded[tab] = true; if (LOADERS[tab]) LOADERS[tab](); }
  }
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tab]'); if (!b) return;
    history.replaceState(null, '', '#' + b.getAttribute('data-tab'));
    show(b.getAttribute('data-tab'));
  });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });

  // ---------- 받은 글 ----------
  var KIND = { opinion: '의견', suggest: '건의', bug: '오류 신고' };
  var STATUS = [['new', '새로'], ['seen', '봄'], ['fixed', '고침'], ['noreply', '답 안 함']];
  var inbox = { items: [], next: null };
  function inboxQuery() {
    var q = new URLSearchParams();
    q.set('status', $('fStatus').value);
    if ($('fKind').value) q.set('kind', $('fKind').value);
    if ($('fPage').value) q.set('page', $('fPage').value);
    q.set('days', $('fDays').value);
    return q;
  }
  function setDot(n) { var d = $('newDot'); d.textContent = n > 99 ? '99+' : String(n); d.hidden = !n; }
  function inboxMsg(t, err) { var m = $('inboxMsg'); m.textContent = t || ''; m.className = err ? 'msg err' : 'msg'; }
  function loadInbox(more) {
    var q = inboxQuery();
    if (more && inbox.next) q.set('before', inbox.next);
    inboxMsg(more ? '' : '불러오는 중이에요…');
    return api('/api/admin/inbox?' + q.toString()).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      inboxMsg('');
      inbox.items = more ? inbox.items.concat(d.items) : d.items;
      inbox.next = d.next;
      setDot(d.counts.new);
      $('inboxSum').textContent = '새로 ' + d.counts.new + '건 · 오늘 ' + d.counts.today + '건 · 7일 ' + d.counts.week + '건';
      var al = $('alertLine');
      if (!d.alertAt) { al.textContent = '알림 아직 안 돎 — INGEST_TOKEN 을 넣은 다음 날 아침부터'; al.className = 'basis late'; }
      else {
        al.textContent = '알림 마지막으로 돈 날 ' + kst(d.alertAt).slice(0, 5);
        al.className = Date.now() - new Date(d.alertAt).getTime() > 3 * 86400000 ? 'basis late' : 'basis';
      }
      var sel = $('fPage'), cur = sel.value;
      while (sel.options.length > 1) sel.remove(1);
      d.pages.forEach(function (p) { sel.appendChild(el('option', { value: p, text: p })); });
      sel.value = d.pages.indexOf(cur) >= 0 ? cur : '';
      $('bulkNoreply').disabled = !sel.value;
      renderInbox();
    }).catch(function (e) { if (e.message !== 'auth') inboxMsg(LOAD_FAIL, true); });
  }
  function qText(it) {
    if (!it.qid) return '';
    var s = /^tf-/.test(it.tool || '') ? Math.floor(it.qid / 100) + '회 ' + (it.qid % 100) + '번' : it.qid + '번';
    if (it.took === 'yes') s += ' · 응시함'; else if (it.took === 'no') s += ' · 응시 안 함';
    return s;
  }
  function renderInbox() {
    var box = $('inboxList'); clear(box);
    if (!inbox.items.length) box.appendChild(el('p', { cls: 'empty', text: '이 조건의 글이 없어요.' }));
    inbox.items.forEach(function (it) { box.appendChild(card(it)); });
    $('moreBtn').hidden = !inbox.next;
  }
  function card(it) {
    var top = el('div', { cls: 'top' }, [
      el('span', { cls: 'tag ' + (KIND[it.kind] ? it.kind : 'opinion'), text: KIND[it.kind] || it.kind || '' }),
      el('span', { text: it.page || '' }),
      qText(it) ? el('span', { text: qText(it) }) : null,
      el('span', { text: kst(it.created_at) })
    ]);
    var kids = [top, el('p', { cls: 'txt', text: it.text || '' })];
    if (it.ctx) kids.push(el('p', { cls: 'ctx', text: '화면 ' + it.ctx.vw + '×' + it.ctx.vh + ' · ' + it.ctx.br + ' · ' + it.ctx.os + ' · ' + it.ctx.lang }));
    var sts = el('div', { cls: 'sts' });
    var fail = el('span', { cls: 'fail' });
    STATUS.forEach(function (s) {
      var b = el('button', { type: 'button', text: s[1] });
      if (it.status === s[0]) b.className = 'on';
      b.addEventListener('click', function () {
        if (it.status === s[0]) return;
        var old = it.status; it.status = s[0]; paint(); fail.textContent = '';
        setStatus([it.id], s[0]).catch(function (e) {
          it.status = old; paint();
          fail.textContent = e.message === 'day_full' ? '오늘은 상태를 많이 바꿔서 내일 다시 해 주세요.' : '바꾸지 못했어요';
        });
      });
      sts.appendChild(b);
    });
    function paint() { Array.prototype.forEach.call(sts.querySelectorAll('button'), function (b, i) { b.className = STATUS[i][0] === it.status ? 'on' : ''; }); }
    sts.appendChild(fail);
    kids.push(sts);
    return el('div', { cls: 'item' }, kids);
  }
  function setStatus(ids, status) {
    return api('/api/admin/inbox/status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ids: ids, status: status }) })
      .then(function (r) { return r.json().then(function (d) { if (!d.ok) throw new Error(d.error || 'fail'); return d; }); });
  }
  ['fStatus', 'fKind', 'fPage', 'fDays'].forEach(function (id) { $(id).addEventListener('change', function () { loadInbox(false); }); });
  $('moreBtn').addEventListener('click', function () { loadInbox(true); });
  $('bulkSeen').addEventListener('click', function () {
    var ids = inbox.items.filter(function (it) { return it.status !== 'seen'; }).map(function (it) { return it.id; });
    if (!ids.length) return;
    var chunks = []; for (var i = 0; i < ids.length; i += 50) chunks.push(ids.slice(i, i + 50));
    inboxMsg('바꾸는 중이에요…');
    chunks.reduce(function (p, c) { return p.then(function () { return setStatus(c, 'seen'); }); }, Promise.resolve())
      .then(function () { loadInbox(false); })
      .catch(function (e) { inboxMsg(e.message === 'day_full' ? '오늘은 상태를 많이 바꿔서 내일 다시 해 주세요.' : '바꾸지 못했어요', true); loadInbox(false); });
  });
  // 스팸 날 정리: 고른 쪽·오늘(UTC 날, 서버 하루 상한과 같은 기준)의 새로·봄 글만 '답 안 함'으로. 쪽이 '전체'면 잠김
  $('bulkNoreply').addEventListener('click', function () {
    var page = $('fPage').value; if (!page) return;
    inboxMsg('바꾸는 중이에요…');
    api('/api/admin/inbox/bulk-noreply', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page: page, day: new Date().toISOString().slice(0, 10) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) throw new Error(d.error || 'fail');
        loadInbox(false);
      })
      .catch(function (e) { if (e.message !== 'auth') { inboxMsg(e.message === 'day_full' ? '오늘은 상태를 많이 바꿔서 내일 다시 해 주세요.' : '바꾸지 못했어요', true); loadInbox(false); } });
  });
  $('csvBtn').addEventListener('click', function () {
    var q = inboxQuery(); q.set('format', 'csv');
    api('/api/admin/inbox?' + q.toString()).then(function (r) { if (!r.ok) throw new Error('csv'); return r.blob(); }).then(function (b) {
      var a = el('a', { href: URL.createObjectURL(b), download: 'inbox.csv' });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    }).catch(function (e) { if (e.message !== 'auth') inboxMsg(LOAD_FAIL, true); });
  });

  // ---------- 내 위치 ----------
  var SCHOOL = {"civil9":"9급 공무원 영어","ajou":"아주대","catholic":"가톨릭대","cau":"중앙대","dankook":"단국대","duksung":"덕성여대","ewha":"이화여대","dongguk":"동국대","gachon":"가천대","hanyang":"한양대","hongik":"홍익대","hufs":"한국외대","inha":"인하대","kau":"한국항공대","khu":"경희대","konkuk":"건국대","kw":"광운대","kyonggi":"경기대","mju":"명지대","police":"경찰대","sejong":"세종대","skku":"성균관대","sogang":"서강대","sookmyung":"숙명여대","ssu":"숭실대","swu":"서울여대","tukorea":"한국공학대","uos":"서울시립대"};   // 편입 모의고사 학교 코드 → 한글 이름(transfer-<코드>.html title 앞말)
  function loadRank() {
    var t = $('rankTable'); clear(t);
    api('/api/admin/rank').then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      t.appendChild(el('tr', null, ['학교', '판', '1회', '2회', '3회'].map(function (h, i) { return el('th', { cls: i > 1 ? 'num' : '', text: h }); })));
      var groups = {}, order = [];
      d.rows.forEach(function (r) { var k = r.school + '|' + r.ver; if (!groups[k]) { groups[k] = {}; order.push(k); } groups[k][r.round] = r; });
      if (!order.length) t.appendChild(el('tr', null, [el('td', { colspan: '5', cls: 'thin', text: '아직 응시 기록이 없어요.' })]));
      order.forEach(function (k) {
        var p = k.split('|'), tr = el('tr', null, [el('td', { text: SCHOOL[p[0]] || p[0] }), el('td', { text: p[1] })]);
        [1, 2, 3].forEach(function (rd) {
          var r = groups[k][rd], td = el('td', { cls: 'num' });
          if (!r) { td.textContent = '-'; td.className = 'num thin'; }
          else {
            td.appendChild(document.createTextNode(String(r.n)));
            if (r.n < d.minN) { td.className = 'num thin'; td.appendChild(el('span', { cls: 'sub', text: '(표본 부족)' })); }
            td.appendChild(el('span', { cls: 'sub', text: '오늘 ' + r.w }));
            if (r.w >= d.roundDay) { td.className += ' full'; td.appendChild(el('span', { cls: 'sub', text: '오늘 몫 참' })); }
          }
          tr.appendChild(td);
        });
        t.appendChild(tr);
      });
      var dt = $('rankDays'); clear(dt);
      dt.appendChild(el('tr', null, [el('th', { text: '날짜(UTC)' }), el('th', { cls: 'num', text: '응시 수' })]));
      if (!d.days.length) dt.appendChild(el('tr', null, [el('td', { colspan: '2', cls: 'thin', text: '최근 14일 기록이 없어요.' })]));
      d.days.forEach(function (x) { dt.appendChild(el('tr', null, [el('td', { text: md(x.day) }), el('td', { cls: 'num', text: String(x.n) })])); });
      $('rankOldest').textContent = d.oldest ? '가장 오래된 날 ' + d.oldest.slice(0, 4) + '-' + d.oldest.slice(4, 6) + '-' + d.oldest.slice(6, 8) : '';
    }).catch(function (e) { if (e.message !== 'auth') t.appendChild(el('tr', null, [el('td', { cls: 'thin', text: LOAD_FAIL })])); loaded.rank = false; });
  }

  // ---------- 시험(자격증 모의고사 6종, 스펙 2026-12-02-cert-mock-score-record) ----------
  var CERT = { acc1: ['전산회계 1급', '/accounting-1-bank.json'], acc2: ['전산회계 2급', '/accounting-2-bank.json'], cs1: ['컴활 1급', '/computer-skills-1-bank.json'],
    ipe: ['정보처리기사', '/info-engineer-bank.json'], ss2: ['사회조사분석사 2급', '/social-survey-2-bank.json'], wp: ['워드프로세서', '/word-processor-bank.json'] };
  var certData = null, banks = {};
  function loadCert() {
    var t = $('certTable'); clear(t);
    api('/api/admin/cert').then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      certData = d;
      t.appendChild(el('tr', null, ['시험', '판', '응시 수', '오늘', '평균', '60점 이상', '점수 분포'].map(function (h, i) { return el('th', { cls: i > 1 && i < 6 ? 'num' : '', text: h }); })));
      if (!d.rows.length) t.appendChild(el('tr', null, [el('td', { colspan: '7', cls: 'thin', text: '아직 응시 기록이 없어요.' })]));
      d.rows.forEach(function (r) {
        var sum = 0, hi = 0, bk = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        r.b.forEach(function (c, i) { sum += c * i; if (i >= 60) hi += c; bk[Math.min(9, Math.floor(i / 10))] += c; });
        var n = el('td', { cls: 'num', text: r.n.toLocaleString('ko-KR') });
        if (r.n < d.minN) { n.className = 'num thin'; n.appendChild(el('span', { cls: 'sub', text: '(표본 부족)' })); }
        var w = el('td', { cls: 'num', text: String(r.w) });
        if (r.w >= d.dayMax) { w.className += ' full'; w.appendChild(el('span', { cls: 'sub', text: '오늘 몫 참' })); }
        var mx = Math.max.apply(null, bk) || 1, sp = el('div', { cls: 'spark' });
        bk.forEach(function (c, i) { var b = el('i', { title: (i * 10) + '~' + (i === 9 ? 100 : i * 10 + 9) + '점 ' + c.toLocaleString('ko-KR') + '명' }); b.style.height = (c * 100 / mx).toFixed(0) + '%'; sp.appendChild(b); });
        t.appendChild(el('tr', null, [el('td', { text: (CERT[r.key] || [r.key])[0] }), el('td', { text: r.std }), n, w,
          el('td', { cls: 'num', text: r.n ? (sum / r.n).toFixed(1) : '-' }), el('td', { cls: 'num', text: r.n ? Math.round(hi * 100 / r.n) + '%' : '-' }), el('td', null, [sp])]));
      });
      var pick = $('certPick'); clear(pick);
      Object.keys(CERT).forEach(function (k) { pick.appendChild(el('option', { value: k, text: CERT[k][0] })); });
      pick.onchange = drawLow; drawLow();
      drawTfPick();
    }).catch(function (e) { if (e.message !== 'auth') t.appendChild(el('tr', null, [el('td', { cls: 'thin', text: LOAD_FAIL })])); loaded.cert = false; });
  }
  function drawLow() {
    var k = $('certPick').value, lt = $('certLow'); clear(lt);
    var list = [];
    Object.keys(certData.low).forEach(function (x) { if (x.split('|')[0] === k) list = list.concat(certData.low[x]); });
    lt.appendChild(el('tr', null, ['번호', '과목', '정답률', '응시', '문제'].map(function (h, i) { return el('th', { cls: i === 2 || i === 3 ? 'num' : '', text: h }); })));
    if (!list.length) { lt.appendChild(el('tr', null, [el('td', { colspan: '5', cls: 'thin', text: '응시 20회가 넘은 문항이 아직 없어요.' })])); return; }
    var draw = function (bank) {
      var byId = {}; ((bank && bank.q) || []).forEach(function (q) { byId[q[0]] = q; });
      list.forEach(function (x) {
        var q = byId[x.qid], txt = q ? String(q[3]).split('<table>')[0] : '';
        lt.appendChild(el('tr', null, [el('td', { text: String(x.qid) }), el('td', { text: q && bank.subjects ? String(bank.subjects[q[1]] || '—') : '—' }),
          el('td', { cls: 'num', text: Math.round(x.c * 100 / x.t) + '%' }), el('td', { cls: 'num', text: x.t.toLocaleString('ko-KR') }),
          el('td', { text: txt ? (txt.length > 40 ? txt.slice(0, 40) + '…' : txt) : '—' })]));
      });
    };
    if (banks[k]) return draw(banks[k]);
    fetch(CERT[k][1]).then(function (r) { return r.json(); }).then(function (b) { banks[k] = b; if ($('certPick').value === k) { clear(lt); drawLow(); } }, function () { banks[k] = {}; drawLow(); });
  }

  // 편입·공무원 영어(tf_q): 학교|회차|판 별 정답률 낮은 10개. 문제 글은 지금 판(tfCur)일 때만 은행에서 붙인다
  var tfBanks = {};
  function tfBankUrl(s) { return s === 'civil9' ? '/civil9-english-bank.json' : '/transfer-' + s + '-bank.json'; }
  function drawTfPick() {
    var pick = $('tfPick'); clear(pick);
    var keys = Object.keys(certData.tfLow || {}).sort(function (a, b) { var x = a.split('|'), y = b.split('|'); return (SCHOOL[x[0]] || x[0]).localeCompare(SCHOOL[y[0]] || y[0], 'ko') || x[1] - y[1] || (x[2] < y[2] ? 1 : -1); });
    keys.forEach(function (k) { var p = k.split('|'); pick.appendChild(el('option', { value: k, text: (SCHOOL[p[0]] || p[0]) + ' ' + p[1] + '회 · 판 ' + p[2] + ' (' + certData.tfLow[k].length + ')' })); });
    if (!keys.length) pick.appendChild(el('option', { value: '', text: '아직 기록 없음' }));
    pick.onchange = drawTfLow; drawTfLow();
  }
  function drawTfLow() {
    var k = $('tfPick').value, lt = $('tfLow'); clear(lt);
    lt.appendChild(el('tr', null, ['번호', '정답률', '응시', '문제'].map(function (h, i) { return el('th', { cls: i === 1 || i === 2 ? 'num' : '', text: h }); })));
    var list = (k && certData.tfLow[k]) || [];
    if (!list.length) { lt.appendChild(el('tr', null, [el('td', { colspan: '4', cls: 'thin', text: '응시 20회가 넘은 문항이 아직 없어요.' })])); return; }
    var p = k.split('|'), cur = certData.tfCur && certData.tfCur[p[0]] === p[2];
    var draw = function (bank) {
      var byId = {}; ((bank && bank.q) || []).forEach(function (q) { if (String(q[1]) === p[1]) byId[q[0]] = q; });
      list.forEach(function (x) {
        var q = cur ? byId[x.qid] : null, txt = q ? String(q[4]).replace(/<\/?u>/g, '').split('\n').slice(-1)[0] : '';
        lt.appendChild(el('tr', null, [el('td', { text: String(x.qid) }), el('td', { cls: 'num', text: Math.round(x.c * 100 / x.t) + '%' }),
          el('td', { cls: 'num', text: x.t.toLocaleString('ko-KR') }), el('td', { text: txt ? (txt.length > 40 ? txt.slice(0, 40) + '…' : txt) : (cur ? '—' : '옛 판') })]));
      });
    };
    if (!cur || tfBanks[p[0]]) return draw(tfBanks[p[0]]);
    fetch(tfBankUrl(p[0])).then(function (r) { return r.json(); }).then(function (b) { tfBanks[p[0]] = b; if ($('tfPick').value === k) drawTfLow(); }, function () { tfBanks[p[0]] = {}; drawTfLow(); });
  }

  // ---------- 서버 ----------
  var QLABEL = { fb: '받은 글 넣기', status: '상태 바꾸기', share: '공유', lb: '랭킹', wc: '투표 줄', ingest: '넣기', cert: '자격증' };
  function barRow(name, n, max) {
    var pct = max ? Math.min(100, n * 100 / max) : 0;
    var i = el('i'); i.style.width = pct.toFixed(1) + '%';
    if (pct >= 90) i.className = 'bad'; else if (pct >= 70) i.className = 'warn';
    var kids = [el('span', { text: name }), el('span', { cls: 'v', text: n.toLocaleString() + ' / ' + max.toLocaleString() + ' (' + Math.round(pct) + '%)' }), el('div', { cls: 'bar' }, [i])];
    if (n >= max) kids.push(el('span', { cls: 'note', text: '오늘 몫 참 — 내일 09:00(KST) 다시' }));
    return el('div', { cls: 'bar-row' }, kids);
  }
  function loadUsage() {
    var qr = $('quotaRows'); clear(qr);
    api('/api/admin/usage').then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      var line = $('cfLine'), rows = $('cfRows'); clear(rows);
      var cfDay = (d.cf || [])[0] && d.cf[0].day, cfv = {};
      (d.cf || []).forEach(function (r) { if (r.day === cfDay) cfv[r.kind] = r.value; });
      if (!cfDay) line.textContent = 'Cloudflare 숫자 아직 없음 — PC 의 tools/cf_usage_push.py 가 하루 1번 넣어요.';
      else {
        line.textContent = cfDay.slice(5) + ' 하루(UTC 기준, 한국 09시~다음 날 09시) 사용량';
        CF_LIMITS.forEach(function (c) { if (cfv[c[0]] != null) rows.appendChild(barRow(c[1], cfv[c[0]], c[2])); });
        if (cfv.cf_pv != null) rows.appendChild(el('p', { cls: 'line', text: '그중 쪽 열림 비콘 ' + cfv.cf_pv.toLocaleString() + '번' }));
      }
      d.quotas.forEach(function (q) { qr.appendChild(barRow(QLABEL[q.k] || q.k, q.n, q.max)); });
      var cl = $('cronLine');
      if (d.cron.at) {
        cl.textContent = '마지막 지우기 ' + kst(d.cron.at) + ' · 지운 줄 ' + (d.cron.deleted || 0);
        cl.className = Date.now() - new Date(d.cron.at).getTime() > 2 * 86400000 ? 'line late' : 'line';
      } else { cl.textContent = '마지막 지우기 아직 없음'; cl.className = 'line late'; }
      $('moveLine').textContent = '옛 자료 옮기기: 랭킹 ' + (d.move.lbDone ? '끝' : '전') + ' · 의견 ' + (d.move.fbDone ? '끝(' + d.move.fbMoved + '건)' : d.move.fbMoved + '건 옮김, 남은 것 다음 밤');
    }).catch(function (e) { if (e.message !== 'auth') qr.appendChild(el('p', { cls: 'msg err', text: LOAD_FAIL })); loaded.usage = false; });
  }

  // ---------- 유입 (2b) ----------
  // 숫자는 PC 스크립트가 넣는다: GA4·GSC = Growth dtb_admin_push.py, 사이트 집계·Cloudflare = tools/cf_usage_push.py
  var CF_LIMITS = [['cf_req', 'Workers 요청', 100000], ['cf_d1_read', 'D1 읽은 행', 5000000], ['cf_d1_write', 'D1 쓴 행', 100000], ['cf_kv_write', 'KV 쓰기', 1000]];
  function isoDay(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function fmt(n) { return n == null ? '—' : Math.round(n).toLocaleString(); }
  function tableOf(t, head, rows) {
    clear(t);
    t.appendChild(el('thead', null, [el('tr', null, head.map(function (h, i) { return el('th', { cls: i ? 'num' : '', text: h }); }))]));
    t.appendChild(el('tbody', null, rows));
  }
  function loadTraffic() {
    var basis = $('trBasis');
    basis.textContent = '불러오는 중이에요…';
    api('/api/admin/traffic?days=28').then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      var by = {}; d.daily.forEach(function (r) { by[r.day] = r; });
      var now = Date.now(), DAY = 86400000;
      function sum(k, from, to) {   // 오늘에서 from~to 일 전(어제 = 1)
        var s = 0, has = false;
        for (var i = from; i <= to; i++) { var r = by[isoDay(now - i * DAY)]; if (r && r[k] != null) { s += r[k]; has = true; } }
        return has ? s : null;
      }
      var last = d.daily.length ? d.daily[d.daily.length - 1].day : null;
      basis.textContent = last ? '최근 7일(어제까지) · 직전 7일 대비 · 마지막 숫자 ' + last.slice(5) : '아직 숫자가 없어요. PC 스크립트가 하루 1번 넣기 시작하면 다음 날부터 보여요.';
      var k = $('trKpis'); clear(k);
      function kpi(name, cur, prev, unit) {
        var c = el('div', { cls: 'c', text: '직전 7일 ' + (prev == null ? '없음' : fmt(prev) + (unit || '')) });
        if (cur != null && prev) { var p = (cur - prev) / prev * 100; c.textContent = (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p).toFixed(1) + '% (직전 ' + fmt(prev) + (unit || '') + ')'; c.className = 'c ' + (p >= 0 ? 'up' : 'down'); }
        k.appendChild(el('div', { cls: 'kpi' }, [el('div', { cls: 'n', text: name }), el('div', { cls: 'v', text: cur == null ? '—' : fmt(cur) + (unit || '') }), c]));
      }
      kpi('세션', sum('sessions', 1, 7), sum('sessions', 8, 14));
      kpi('활성 사용자(일별 합)', sum('users', 1, 7), sum('users', 8, 14));
      kpi('구글 검색 클릭', sum('gsc_clicks', 1, 7), sum('gsc_clicks', 8, 14));
      var ctr = function (a, b) { var v = sum('banner_view', a, b), c = sum('banner_click', a, b); return v ? Math.round(c / v * 1000) / 10 : null; };
      var bc = ctr(1, 7), bp = ctr(8, 14);
      k.appendChild(el('div', { cls: 'kpi' }, [el('div', { cls: 'n', text: '배너 클릭률' }), el('div', { cls: 'v', text: bc == null ? '—' : bc.toFixed(1) + '%' }), el('div', { cls: 'c', text: '직전 7일 ' + (bp == null ? '없음' : bp.toFixed(1) + '%') })]));
      // 하루 세션 막대 28개
      var bars = $('trBars'), dates = $('trDates'); clear(bars); clear(dates);
      var days = []; for (var i = 28; i >= 1; i--) days.push(isoDay(now - i * DAY));
      var mx = Math.max.apply(null, days.map(function (x) { return (by[x] && by[x].sessions) || 0; }).concat([1]));
      days.forEach(function (x) {
        var v = (by[x] && by[x].sessions) || 0, b = el('i', { title: x.slice(5) + ' ' + v });
        b.style.height = Math.max(1, v / mx * 100) + '%';
        b.addEventListener('click', function () { $('trBarVal').textContent = x.slice(5) + ' 세션 ' + v.toLocaleString(); });
        bars.appendChild(b);
      });
      [days[0], days[13], days[27]].forEach(function (x) { dates.appendChild(el('span', { text: x.slice(5) })); });
      // 쪽 열림: 사이트 집계 · GA4 · 차이 (최근 14일, 둘 중 하나라도 있는 날)
      var cmp = [];
      for (var j = 14; j >= 1; j--) {
        var x = isoDay(now - j * DAY), r = by[x] || {};
        if (r.cf_pv == null && r.ga_pv == null) continue;
        var diff = r.cf_pv != null && r.ga_pv ? (r.cf_pv - r.ga_pv) / r.ga_pv * 100 : null;
        var tr = el('tr', diff != null && Math.abs(diff) > 20 ? { cls: 'diff' } : null, [el('td', { text: x.slice(5) }), el('td', { cls: 'num', text: fmt(r.cf_pv) }), el('td', { cls: 'num', text: fmt(r.ga_pv) }), el('td', { cls: 'num', text: diff == null ? '—' : (diff >= 0 ? '+' : '') + diff.toFixed(1) + '%' })]);
        cmp.unshift(tr);
      }
      tableOf($('trCmp'), ['날짜', '사이트 집계', 'GA4', '차이'], cmp.length ? cmp : [el('tr', null, [el('td', { colspan: '4', cls: 'thin', text: '아직 없음' })])]);
      // 상위 10
      [['src_top', 'trSrc', '유입 경로'], ['landing_top', 'trLand', '첫 페이지']].forEach(function (c) {
        var rs = d.top.filter(function (t) { return t.kind === c[0]; }).map(function (t) { return el('tr', null, [el('td', { text: t.rank + '. ' + t.key }), el('td', { cls: 'num', text: fmt(t.value) })]); });
        tableOf($(c[1]), [c[2], '세션'], rs.length ? rs : [el('tr', null, [el('td', { colspan: '2', cls: 'thin', text: '아직 없음' })])]);
      });
      var ss = (d.srcSite || []).map(function (t, i) { return el('tr', null, [el('td', { text: (i + 1) + '. ' + t.key }), el('td', { cls: 'num', text: fmt(t.v) })]); });
      tableOf($('trSrcSite'), ['유입 경로', '쪽 열림'], ss.length ? ss : [el('tr', null, [el('td', { colspan: '2', cls: 'thin', text: '아직 없음' })])]);
      var gi = sum('gsc_impr', 1, 28), gc = sum('gsc_clicks', 1, 28);
      $('trGsc').textContent = '구글 검색 28일: 노출 ' + fmt(gi) + ' · 클릭 ' + fmt(gc) + ' · CTR ' + (gi ? (gc / gi * 100).toFixed(2) + '%' : '—') + ' (GSC 는 2~3일 늦어요)';
    }).catch(function (e) { if (e.message !== 'auth') basis.textContent = LOAD_FAIL; loaded.traffic = false; });
  }

  // ---------- 도구별 쓰임 (2b) ----------
  var tools = { rows: [], shown: 0 };
  function toolRow(r) {
    var srv = [];
    if (r.lb) srv.push('랭킹 ' + r.lb); if (r.share) srv.push('공유 ' + r.share); if (r.fb) srv.push('받은 글 ' + r.fb);
    return el('tr', null, [el('td', { text: r.path }), el('td', { cls: 'num', text: fmt(r.ga) }), el('td', { cls: 'num', text: fmt(r.site) }), el('td', { cls: 'num', text: srv.join(' · ') || '—' })]);
  }
  function drawTools(more) {
    var t = $('toolTable');
    if (!more) { tools.shown = 0; tableOf(t, ['쪽', '조회수', '사이트 집계', '서버 기록'], []); }
    var body = t.querySelector('tbody');
    tools.rows.slice(tools.shown, tools.shown + 50).forEach(function (r) { body.appendChild(toolRow(r)); });
    tools.shown = Math.min(tools.rows.length, tools.shown + 50);
    $('toolMore').hidden = tools.shown >= tools.rows.length;
  }
  function loadTools() {
    var b = $('toolBasis'); b.textContent = '불러오는 중이에요…';
    api('/api/admin/tools?days=' + $('toolDays').value).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      tools.rows = d.rows;
      b.textContent = d.since.slice(5) + ' 부터 ' + d.days + '일 · 쪽 ' + d.rows.length + '개' + (d.rows.length ? '' : ' — 아직 숫자가 없어요');
      drawTools(false);
    }).catch(function (e) { if (e.message !== 'auth') b.textContent = LOAD_FAIL; loaded.tools = false; });
  }
  $('toolDays').addEventListener('change', loadTools);
  $('toolMore').addEventListener('click', function () { drawTools(true); });

  // ---------- 광고 ----------
  function loadAds() {
    fetch('/api/ads').then(function (r) { return r.json(); }).then(function (d) {
      var at = d && d.config && d.config.updatedAt;
      $('adsAt').textContent = at ? '마지막 저장 ' + kst(at) : '저장된 설정이 아직 없어요.';
    }).catch(function () { $('adsAt').textContent = LOAD_FAIL; });
  }

  var LOADERS = { traffic: loadTraffic, tools: loadTools, inbox: function () { loadInbox(false); }, rank: loadRank, cert: loadCert, usage: loadUsage, ads: loadAds };
  var first = TABS.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : 'inbox';
  show(first);
  if (first !== 'inbox') { loaded.inbox = true; loadInbox(false); }   // 받은 글 새로 건수 동그라미
})();
