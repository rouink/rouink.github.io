/* 크랙 본부 — 각 도구 안에서 가장 먼저 도는 연결 코드.
   도구가 쓰는 저장 칸을 "도구/작품"별 방으로 나눠서, 작품마다 자료가 섞이지 않게 한다. */
(function () {
  var sc = document.currentScript, tool = sc.getAttribute('data-tool');
  if (window.top === window) { location.replace('../../t.html?tool=' + tool); return; }
  var m = /^hq\|([a-z]+)\|([\w-]+)$/.exec(window.name || ''), ns = m && m[1] === tool ? m[2] : '_';
  var P = 'hq/' + tool + '/' + ns + '/', real = window.localStorage, SP = Storage.prototype;
  var g = SP.getItem, s = SP.setItem, r = SP.removeItem, k = SP.key, c = SP.clear;
  var lenD = Object.getOwnPropertyDescriptor(SP, 'length');
  function keys() { var o = []; for (var i = 0, n = lenD.get.call(real); i < n; i++) { var x = k.call(real, i); if (x && x.indexOf(P) === 0) o.push(x.slice(P.length)); } return o; }
  function tell(key) { try { var sh = window.parent && window.parent.HQShell; if (sh && sh.wrote) sh.wrote(tool, ns, key); } catch (e) { } }
  SP.getItem = function (x) { return this === real ? g.call(real, P + x) : g.call(this, x); };
  SP.setItem = function (x, v) { if (this !== real) return s.call(this, x, v); s.call(real, P + x, v); tell(x); };
  SP.removeItem = function (x) { if (this !== real) return r.call(this, x); r.call(real, P + x); tell(x); };
  SP.key = function (i) { if (this !== real) return k.call(this, i); var a = keys(); return i < a.length ? a[i] : null; };
  SP.clear = function () { if (this !== real) return c.call(this); keys().forEach(function (x) { r.call(real, P + x); }); };
  Object.defineProperty(SP, 'length', { configurable: true, get: function () { return this === real ? keys().length : lenD.get.call(this); } });

  var data = {}; try { data = JSON.parse(g.call(real, 'hq.data') || '{}') || {}; } catch (e) { }
  var work = (data.works || []).filter(function (w) { return w.id === ns; })[0] || null;
  var H = window.__HQ = { tool: tool, ns: ns, idb: 'hq-' + tool + '-' + ns, keys: keys, work: work, data: data };
  function lim(kind, key) { var L = ((data.limits || {})[kind] || []).filter(function (x) { return x.k === key; })[0]; return L && L.max ? L : null; }
  H.cap = function (kind, key, dflt) { var L = lim(kind, key); return L ? (L.under ? L.max - 1 : L.max) : dflt; };

  /* 분기 지도(스챗): 시작 상황·스탯 구간·키워드북 글자 수를 본부 기준표에서 받는다 */
  H.lim = { intro: H.cap('s', 'first', 1000), band: H.cap('s', 'band', 100), key: H.cap('s', 'key', 400) };
  /* 작업실: 작품이 캐챗이냐 스챗이냐에 따라 글자 검사 칸을 따로 낸다 */
  window.HQ_FIELDS = function (w) {
    var kind = w && w.hqk === 's' ? 's' : 'c', inf = Infinity;
    return kind === 's'
      ? [['prompt', '커스텀 프롬프트', H.cap('s', 'prompt', inf), 14], ['first', '시작 상황', H.cap('s', 'first', inf), 10]]
      : [['prompt', '프롬프트', H.cap('c', 'prompt', inf), 14], ['profile', '프로필', H.cap('c', 'profile', inf), 14], ['first', '첫 장면', H.cap('c', 'first', inf), 10]];
  };
  /* 원소스 변환기: 크랙 칸의 한도를 본부 기준표에 맞춘다 */
  H.fixPlats = function (ps) {
    var map = { 'crack-char': ['c', { prompt: 'prompt', profile: 'profile', first: 'first' }], 'crack-story': ['s', { prompt: 'prompt', starts: 'first', book: 'key' }] };
    ps.forEach(function (p) { var mm = map[p.id]; if (!mm) return; p.fields.forEach(function (f) { var L = lim(mm[0], mm[1][f.id]); if (L) { f.max = L.max; f.under = !!L.under; } }); });
    return ps;
  };

  /* 메모리 요약봇처럼 Claude 버튼만 있는 도구: 지시문을 복사해 다른 AI에 보내고 답을 붙여 넣는 창으로 잇는다 */
  if (sc.getAttribute('data-ai') === 'bridge') {
    var ask = function (prompt, opt) {
      return new Promise(function (res, rej) {
        var d = document.createElement('dialog');
        d.style.cssText = 'border:0;border-radius:16px;padding:18px;width:min(560px,92vw);font:16px/1.55 system-ui,sans-serif;color:#23202b;background:#fff;box-shadow:0 12px 40px #0005';
        d.innerHTML = '<h2 style="margin:0 0 6px;font-size:20px">다른 AI로 처리하기</h2><p style="margin:0 0 10px;font-size:14px;color:#6d6675">이 사이트에서는 Claude를 바로 부를 수 없어요. ① 지시문을 복사해 Claude·챗GPT 등에 보내고 ② 받은 답을 아래에 붙여 넣으세요.</p>' +
          '<button type="button" data-a="copy" style="min-height:46px;padding:8px 16px;border-radius:12px;border:0;background:#23202b;color:#fff;font:inherit;font-weight:700;width:100%">① 지시문 복사 (' + String(prompt).length.toLocaleString('ko-KR') + '자)</button>' +
          '<textarea rows="7" placeholder="② 받은 답을 여기에 붙여 넣기" style="margin-top:10px;width:100%;box-sizing:border-box;border:1px solid #d9d5e1;border-radius:12px;padding:10px;font:inherit"></textarea>' +
          '<p data-a="msg" role="status" style="margin:6px 0 0;font-size:14px;color:#b3261e;min-height:20px"></p>' +
          '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" data-a="no" style="flex:1;min-height:46px;border-radius:12px;border:1px solid #d9d5e1;background:#fff;font:inherit">그만두기</button><button type="button" data-a="ok" style="flex:2;min-height:46px;border-radius:12px;border:0;background:#d0305a;color:#fff;font:inherit;font-weight:700">답 적용하기</button></div>';
        document.body.appendChild(d); d.showModal();
        var ta = d.querySelector('textarea'), msg = d.querySelector('[data-a=msg]');
        var done = function (fn, v) { d.close(); d.remove(); fn(v); };
        if (opt && opt.signal) opt.signal.addEventListener('abort', function () { if (d.isConnected) done(rej, { code: 'cancelled', message: '멈췄어요' }); });
        d.addEventListener('cancel', function (e) { e.preventDefault(); done(rej, { code: 'cancelled', message: '그만뒀어요' }); });
        d.addEventListener('click', function (e) {
          var a = e.target.getAttribute && e.target.getAttribute('data-a');
          if (a === 'copy') { var t = document.createElement('textarea'); t.value = prompt; document.body.appendChild(t); (navigator.clipboard ? navigator.clipboard.writeText(prompt) : Promise.reject()).catch(function () { d.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) { } }).then(function () { t.remove(); e.target.textContent = '복사했어요. AI에 붙여 넣고 답을 받아 오세요'; }); }
          if (a === 'no') done(rej, { code: 'cancelled', message: '그만뒀어요' });
          if (a === 'ok') {
            var raw = ta.value.trim(); if (!raw) { msg.textContent = '받은 답을 먼저 붙여 넣어 주세요.'; return; }
            if (!opt || !opt.json) return done(res, raw);
            var t2 = raw.replace(/```(?:json)?/gi, ''), i = Math.min.apply(null, [t2.indexOf('{'), t2.indexOf('[')].filter(function (x) { return x >= 0; })), j = Math.max(t2.lastIndexOf('}'), t2.lastIndexOf(']'));
            try { done(res, JSON.parse(t2.slice(i, j + 1))); } catch (x) { msg.textContent = '답을 읽지 못했어요. 처음부터 끝까지 복사했는지 확인해 주세요.'; }
          }
        });
      });
    };
    var sample = function (p, o) { return ask(p, o); };
    sample.json = function (p, o) { return ask(p + '\n\n(답은 설명 없이 JSON만 써라.)', Object.assign({}, o, { json: true })); };
    sample.text = function (p, o) { return ask(p, o); };
    sample.limits = function () { return Promise.resolve({ images: false }); };
    H.sample = sample;
  }
  /* 파일 받기: 도구들이 Claude 안에서만 되던 "파일로 저장"을 이 사이트에서도 되게 한다. 그 밖의 Claude 기능(계정 저장, 자동 처리)은 없다고 알려 준다 */
  var downloads = { save: function (o) {
    return new Promise(function (res) {
      var name = String(o.filename || 'download'), data = o.data, b = data instanceof Blob ? data : new Blob([data], { type: /\.json$/i.test(name) ? 'application/json' : 'text/plain;charset=utf-8' });
      var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 15000); res({ ok: true });
    });
  } };
  if (sc.getAttribute('data-claude') !== 'off') window.claude = { use: function (n) { return Promise.resolve(n === 'downloads' ? downloads : n === 'sample' && H.sample ? H.sample : null); } };
})();
