/* 관리자에게 보내기 창 — Studio 스펙 2026-11-27-dtb-admin-d1 2a
 * nav.js 푸터 단추를 처음 누를 때만 불러온다. 창 안 글은 모두 textContent 로 만든다.
 * 오류 신고에 붙는 정보는 vw·vh·br·os·lang 다섯 개뿐(서버·개인정보처리방침 2항과 같음). */
(function () {
  'use strict';
  if (window.DTBReport) return;
  var KINDS = [['opinion', '의견', '이 도구에 대해 하고 싶은 말'], ['suggest', '건의', '있었으면 하는 기능이나 도구'], ['bug', '오류 신고', '무엇을 했을 때 어떻게 잘못됐는지']];
  var ERR = { length: '10자 이상 적어 주세요.', links: '링크는 2개까지 넣을 수 있어요.', daily_full: '오늘은 보낸 글이 많아 내일 다시 보내 주세요.' };
  var css = ''
    + '#dtb-rp-bg[hidden]{display:none}'
    + '#dtb-rp-bg{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:10000;display:flex;align-items:flex-end;justify-content:center}'
    + '#dtb-rp{box-sizing:border-box;width:100%;max-width:480px;max-height:90%;overflow:auto;background:#ffffff;padding:20px;border-radius:12px 12px 0 0;color:#151a23;font-size:14px;line-height:1.5;text-align:left}'
    + '@media (min-width:600px){#dtb-rp-bg{align-items:center}#dtb-rp{border-radius:12px}}'
    + '#dtb-rp .hd{display:flex;align-items:center;justify-content:space-between;margin:-10px -10px 8px 0}'
    + '#dtb-rp h2{font-size:17px;font-weight:700;margin:0;color:#151a23}'
    + '#dtb-rp .x{width:44px;height:44px;border:0;background:none;font-size:20px;color:#5b6472;cursor:pointer}'
    + '#dtb-rp .chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}'
    + '#dtb-rp .chip{height:36px;padding:0 14px;border-radius:18px;font-size:14px;border:1px solid #e3e9f3;background:#ffffff;color:#151a23;cursor:pointer}'
    + '#dtb-rp .chip.on{background:#2b5fd9;border-color:#2b5fd9;color:#ffffff}'
    + '#dtb-rp textarea{box-sizing:border-box;width:100%;min-height:120px;padding:10px;border:1px solid #e3e9f3;border-radius:8px;font:inherit;font-size:14px;resize:vertical}'
    + '#dtb-rp .cnt{font-size:12px;color:#5b6472;text-align:right;margin:2px 0 8px}'
    + '#dtb-rp .ctx{font-size:14px;margin:0 0 8px}#dtb-rp .ctx label{display:flex;gap:6px;align-items:center;cursor:pointer}'
    + '#dtb-rp .ctx .v{font-size:12px;color:#5b6472;margin:2px 0 0 24px;word-break:break-all}'
    + '#dtb-rp .note{font-size:12px;color:#5b6472;margin:0 0 12px}'
    + '#dtb-rp .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'
    + '#dtb-rp .btns{display:flex;gap:8px}#dtb-rp .btns button{flex:1}'
    + '#dtb-rp .btns button{min-height:44px;border-radius:3px;font:inherit;font-size:15px;cursor:pointer}'
    + '#dtb-rp .btns .btn{background:#2b5fd9;color:#ffffff;border:0;font-weight:700}#dtb-rp .btns .btn:disabled{opacity:.5}'
    + '#dtb-rp .btns .btn-ghost{background:#ffffff;color:#5b6472;border:1px solid #e3e9f3}'
    + '#dtb-rp .st{font-size:13px;min-height:20px;margin:8px 0 0;color:#5b6472}#dtb-rp .st.err{color:#c0392b}';

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k]; else if (k === 'cls') e.className = attrs[k]; else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function info() {   // 보낼 값 그대로 = 창에 보이는 값
    var ua = navigator.userAgent, m, br = 'Other', os = '기타';
    if ((m = ua.match(/SamsungBrowser\/(\d+)/))) br = 'Samsung Internet ' + m[1];
    else if ((m = ua.match(/Whale\/(\d+)/))) br = 'Whale ' + m[1];
    else if ((m = ua.match(/Edg(?:A|iOS)?\/(\d+)/))) br = 'Edge ' + m[1];
    else if ((m = ua.match(/(?:Firefox|FxiOS)\/(\d+)/))) br = 'Firefox ' + m[1];
    else if ((m = ua.match(/(?:Chrome|CriOS)\/(\d+)/))) br = 'Chrome ' + m[1];
    else if ((m = ua.match(/Version\/(\d+).*Safari/))) br = 'Safari ' + m[1];
    if (/Android/.test(ua)) os = 'Android';
    else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) os = 'iPadOS';
    else if (/iPhone|iPod/.test(ua)) os = 'iOS';
    else if (/CrOS/.test(ua)) os = 'ChromeOS';
    else if (/Windows/.test(ua)) os = 'Windows';
    else if (/Mac OS X|Macintosh/.test(ua)) os = 'macOS';
    else if (/Linux/.test(ua)) os = 'Linux';
    var lang = String(navigator.language || '').match(/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?/);
    return { vw: Math.round(window.innerWidth), vh: Math.round(window.innerHeight), br: br, os: os, lang: lang ? lang[0] : 'ko' };
  }
  function pagePath() { return location.pathname.slice(0, 200) || '/'; }

  var bg = null, kind = 'opinion', draft = '', lastFocus = null;
  function build() {
    var st = el('style', { text: css }); document.head.appendChild(st);
    bg = el('div', { id: 'dtb-rp-bg' });
    var box = el('div', { id: 'dtb-rp', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dtb-rp-t' });
    var x = el('button', { type: 'button', cls: 'x', 'aria-label': '닫기', text: '✕' });
    box.appendChild(el('div', { cls: 'hd' }, [el('h2', { id: 'dtb-rp-t', text: '관리자에게 보내기' }), x]));
    var chips = el('div', { cls: 'chips', role: 'group', 'aria-label': '종류' });
    var ta = el('textarea', { maxlength: '1000', 'aria-label': '보낼 글' });
    var cnt = el('div', { cls: 'cnt', text: '0/1000' });
    var cb = el('input', { type: 'checkbox' }); cb.checked = true;
    var v = el('div', { cls: 'v' });
    var ctxBox = el('div', { cls: 'ctx' }, [el('label', null, [cb, el('span', { text: '아래 정보도 같이 보내기' })]), v]);
    var hp = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    var send = el('button', { type: 'button', cls: 'btn', text: '보내기' });
    var close = el('button', { type: 'button', cls: 'btn-ghost', text: '닫기' });
    var status = el('p', { cls: 'st', role: 'status' });
    KINDS.forEach(function (k) {
      var b = el('button', { type: 'button', cls: 'chip', 'data-k': k[0], text: k[1] });
      b.addEventListener('click', function () { kind = k[0]; paint(); });
      chips.appendChild(b);
    });
    function paint() {
      Array.prototype.forEach.call(chips.children, function (b) { var on = b.getAttribute('data-k') === kind; b.className = on ? 'chip on' : 'chip'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      KINDS.forEach(function (k) { if (k[0] === kind) ta.placeholder = k[2]; });
      ctxBox.hidden = kind !== 'bug';
      var i = info(); v.textContent = '쪽 ' + pagePath() + ' · 화면 ' + i.vw + '×' + i.vh + ' · ' + i.br + ' · ' + i.os + ' · ' + i.lang;
    }
    ta.addEventListener('input', function () { draft = ta.value; cnt.textContent = ta.value.length + '/1000'; });
    send.addEventListener('click', function () {
      var text = ta.value.replace(/\s+/g, ' ').trim();
      if (text.length < 10) { status.textContent = ERR.length; status.className = 'st err'; return; }
      if ((text.match(/https?:\/\/|www\./gi) || []).length >= 3) { status.textContent = ERR.links; status.className = 'st err'; return; }
      var body = { kind: kind, text: ta.value, page: pagePath(), website: hp.value };
      if (kind === 'bug' && cb.checked) { var i = info(); body.ctx = { vw: i.vw, vh: i.vh, br: i.br, os: i.os, lang: i.lang }; }
      send.disabled = true; status.textContent = '보내는 중이에요…'; status.className = 'st';
      fetch('/api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) {
          if (d && d.ok) {
            ta.disabled = true; status.textContent = '보내 주셔서 고마워요. 꼭 읽어 볼게요.';
            draft = ''; setTimeout(function () { hide(); ta.value = ''; ta.disabled = false; cnt.textContent = '0/1000'; send.disabled = false; status.textContent = ''; }, 2000);
          } else {
            send.disabled = false; status.className = 'st err';
            status.textContent = ERR[d && d.error] || '잠시 뒤 다시 보내 주세요.';
          }
        }, function () { send.disabled = false; status.className = 'st err'; status.textContent = '잠시 뒤 다시 보내 주세요.'; });
    });
    [x, close].forEach(function (b) { b.addEventListener('click', hide); });
    bg.addEventListener('click', function (e) { if (e.target === bg) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bg && !bg.hidden) hide(); });
    box.appendChild(chips); box.appendChild(ta); box.appendChild(cnt); box.appendChild(ctxBox);
    box.appendChild(el('p', { cls: 'note', text: '답장은 드리지 않아요. 이메일·전화번호·이름 같은 개인정보는 적지 마세요(이메일·전화번호·주민등록번호·계좌번호 꼴은 가려서 저장해요).' }));
    box.appendChild(el('div', { cls: 'hp' }, [hp]));
    box.appendChild(el('div', { cls: 'btns' }, [send, close]));
    box.appendChild(status);
    bg.appendChild(box); document.body.appendChild(bg);
    bg._paint = paint; bg._ta = ta;
  }
  function open() {
    if (!bg) build();
    lastFocus = document.activeElement;
    bg.hidden = false; bg._paint(); bg._ta.value = draft; bg._ta.dispatchEvent(new Event('input'));
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { bg._ta.focus(); }, 0);
  }
  function hide() {
    if (!bg) return;
    bg.hidden = true; document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.DTBReport = { open: open };
})();
