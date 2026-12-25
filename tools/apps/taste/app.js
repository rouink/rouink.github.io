/* 3분 맛보기 제작기 — 편집 화면
   작품 자료는 이 브라우저(IndexedDB)에 자동 저장하고, 백업 파일(.json)과 GitHub Pages용 zip을 만들어 냅니다.
   체험 페이지를 움직이는 코드는 player.js 에 있고, 여기서는 그 코드를 미리보기와 내보내기에 그대로 씁니다. */
(function () {
  'use strict';

  /* ================= 작은 도구 ================= */
  var $ = function (id) { return document.getElementById(id); };
  var uid = function (p) { return (p || '') + Math.random().toString(36).slice(2, 9); };
  var PROPS = { value: 1, checked: 1, disabled: 1, selected: 1, hidden: 1, multiple: 1 };

  function h(tag, props) {
    var e = document.createElement(tag), late = {};
    for (var k in (props || {})) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;          /* 코드에 적어 둔 아이콘만 넣습니다 */
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (PROPS[k]) late[k] = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    for (var p in late) e[p] = late[p];
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clock(d) { d = d || new Date(); return d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  function mmss(sec) { sec = Math.round(sec); return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + sec % 60; }
  function korTime(sec) { sec = Math.round(sec / 5) * 5; var m = Math.floor(sec / 60), s = sec % 60; return (m ? m + '분' : '') + (s || !m ? (m ? ' ' : '') + s + '초' : ''); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var ICON = {
    up: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 10 8 5.5 12.5 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    swap: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6.5h9l-2.5-3M13.5 9.5h-9l2.5 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 3.5v-1h-8v8h1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    star: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.2l1.8 3.7 4 .6-2.9 2.8.7 4L8 11.4l-3.6 1.9.7-4L2.2 6.5l4-.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  };
  var FORMATS = [
    { key: 'messenger', label: '메신저', desc: '말풍선이 하나씩 올라와요. 답장을 고르는 재미가 가장 커요.',
      icon: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M8.5 12.5h.01M13 12.5h.01M17.5 12.5h.01"/></svg>' },
    { key: 'call', label: '전화', desc: '전화가 걸려 오고, 받으면 대사가 자막처럼 흘러요. 그림이 화면 가득 보여요.',
      icon: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4h3l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 5.500 6a2 2 0 0 1 2-2z"/></svg>' },
    { key: 'letter', label: '편지', desc: '손글씨 편지가 한 줄씩 쓰여요. 캐릭터 대사가 편지 본문이 돼요.',
      icon: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="20" height="14" rx="2"/><path d="M3.500 7.500 13 14l9.500-6.500"/></svg>' },
    { key: 'novel', label: '소설', desc: '위에는 삽화, 아래에는 글. 해설은 지문, 대사는 따옴표로 보여요.',
      icon: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 7c-2-1.600-5-2-9-2v15c4 0 7 .400 9 2 2-1.600 5-2 9-2V5c-4 0-7 .400-9 2z"/><path d="M13 7v15"/></svg>' },
    { key: 'vn', label: '대화창', desc: '그림 위에 대화창이 떠요. 화면을 눌러 넘기고, 표정 변화가 가장 잘 보여요.',
      icon: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="20" height="18" rx="2.500"/><rect x="6" y="14" width="14" height="5" rx="1.500"/><circle cx="13" cy="9" r="2"/></svg>' },
    { key: 'lock', label: '잠금화면', desc: '잠긴 화면에 알림이 하나씩 떨어져요. 첫 장면으로 쓰기 좋아요.',
      icon: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.500" width="12" height="21" rx="2.500"/><path d="M10 12h6M10 15.500h6M11.500 6h3"/></svg>' }
  ];
  var FMT = {}; FORMATS.forEach(function (f) { FMT[f.key] = f; });
  var WHO = { c: '캐릭터', u: '나', n: '해설' };
  var ACCENTS = ['#E8457C', '#3D6FD9', '#7A52C7', '#E4572E', '#12A98A', '#D49A00', '#2E2C3F'];
  var EXT = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/svg+xml': 'svg', 'image/gif': 'gif' };

  /* ================= 상태 ================= */
  var projects = [];          /* 화면에 보이는 순서 그대로 */
  var cur = null;             /* 지금 고치는 작품 */
  var ui = { tab: 'work', open: null };
  var pv = { api: null, dirty: true, from: '' };
  var saveTimer = null, saveBad = false;

  /* ================= 자료 모양 ================= */
  function newLine(who) { return { id: uid('l'), who: who || 'c', text: '', expr: '' }; }
  function newChoice() { return { id: uid('c'), text: '', say: true, lines: [newLine('c')], next: '' }; }
  function newScene(prev) {
    return { id: uid('s'), name: '', format: prev ? prev.format : 'messenger', expr: '', bg: prev ? prev.bg : '', clock: '',
      lines: [newLine('c')], end: { type: 'next', next: '', choices: [] } };
  }
  function newProject() {
    return normalize({ title: '', charName: '', scenes: [newScene()] });
  }
  /* 예시·백업·옛 자료 어느 것이 들어와도 빠진 칸을 채워 같은 모양으로 맞춥니다 */
  function normalize(p) {
    p = p || {};
    var img = function (x, pre) {
      x = x || {};
      return { id: x.id || uid(pre), name: String(x.name || ''), data: /^data:image\//.test(x.data || '') ? x.data : '', alpha: !!x.alpha };
    };
    var line = function (l) {
      l = l || {};
      return { id: l.id || uid('l'), who: WHO[l.who] ? l.who : 'c', text: String(l.text == null ? '' : l.text), expr: String(l.expr || '') };
    };
    var out = {
      id: p.id || uid('p'), sample: !!p.sample, updatedAt: p.updatedAt || Date.now(),
      title: String(p.title || ''), charName: String(p.charName || ''), tagline: String(p.tagline || ''),
      crackUrl: String(p.crackUrl || ''), startLabel: String(p.startLabel || ''), siteUrl: String(p.siteUrl || ''), folder: String(p.folder || ''),
      cta: { hook: String((p.cta || {}).hook || ''), label: String((p.cta || {}).label || ''), sub: String((p.cta || {}).sub || ''), cliff: (p.cta || {}).cliff === 'cut' ? 'cut' : 'typing' },
      theme: { tone: (p.theme || {}).tone === 'dark' ? 'dark' : 'light', accent: /^#[0-9a-f]{6}$/i.test((p.theme || {}).accent || '') ? p.theme.accent : ACCENTS[0] },
      askName: !!p.askName, userName: String(p.userName || ''),
      exprs: (p.exprs || []).map(function (x) { return img(x, 'e'); }).filter(function (x) { return x.data; }),
      bgs: (p.bgs || []).map(function (x) { return img(x, 'b'); }).filter(function (x) { return x.data; }),
      cover: String(p.cover || ''),
      scenes: (p.scenes || []).map(function (s) {
        s = s || {}; var e = s.end || {};
        return {
          id: s.id || uid('s'), name: String(s.name || ''), format: FMT[s.format] ? s.format : 'messenger',
          expr: String(s.expr || ''), bg: String(s.bg || ''), clock: String(s.clock || ''),
          lines: (s.lines || []).map(line),
          end: { type: e.type === 'choice' || e.type === 'cta' ? e.type : 'next', next: String(e.next || ''),
            choices: (e.choices || []).map(function (c) {
              c = c || {};
              return { id: c.id || uid('c'), text: String(c.text || ''), say: c.say !== false, lines: (c.lines || []).map(line), next: String(c.next || '') };
            }) }
        };
      })
    };
    return out;
  }
  function sceneMap(p) { var m = {}; p.scenes.forEach(function (s) { m[s.id] = s; }); return m; }
  function eachLine(p, fn) {
    p.scenes.forEach(function (s) {
      s.lines.forEach(fn);
      s.end.choices.forEach(function (c) { c.lines.forEach(fn); });
    });
  }

  /* ================= 저장소 ================= */
  var Store = (function () {
    var db = null, mode = 'memory';
    function open() {
      return new Promise(function (res) {
        var done = false, fin = function (v) { if (!done) { done = true; res(v); } };
        try {
          var rq = indexedDB.open((window.__HQ&&window.__HQ.idb)||'taste-maker', 1);
          setTimeout(function () { fin(null); }, 2500);
          rq.onupgradeneeded = function () { var d = rq.result; d.createObjectStore('projects', { keyPath: 'id' }); d.createObjectStore('meta'); };
          rq.onsuccess = function () { fin(rq.result); };
          rq.onerror = rq.onblocked = function () { fin(null); };
        } catch (e) { fin(null); }
      });
    }
    function tx(store, rw, fn) {
      return new Promise(function (res, rej) {
        try {
          var t = db.transaction(store, rw), rq = fn(t.objectStore(store));
          t.oncomplete = function () { res(rq && rq.result); };
          t.onerror = t.onabort = function () { rej(t.error || new Error('저장 실패')); };
        } catch (e) { rej(e); }
      });
    }
    function meta() { return { order: projects.map(function (p) { return p.id; }), current: cur && cur.id, tone: document.documentElement.dataset.tone }; }
    function saveLocal() {
      if (mode !== 'local') return;
      localStorage.setItem('taste-maker-v1', JSON.stringify({ list: projects, meta: meta() }));
    }
    return {
      init: async function () {
        db = await open();
        if (db) mode = 'idb';
        else { try { localStorage.setItem('taste-maker-probe', '1'); localStorage.removeItem('taste-maker-probe'); mode = 'local'; } catch (e) { mode = 'memory'; } }
        return mode;
      },
      mode: function () { return mode; },
      load: async function () {
        try {
          if (mode === 'idb') {
            var list = await tx('projects', 'readonly', function (s) { return s.getAll(); });
            var m = await tx('meta', 'readonly', function (s) { return s.get('state'); });
            return { list: list || [], meta: m || {} };
          }
          if (mode === 'local') { var j = JSON.parse(localStorage.getItem('taste-maker-v1') || 'null'); if (j) return j; }
        } catch (e) { }
        return { list: [], meta: {} };
      },
      saveProject: async function (p) {
        if (mode === 'idb') { await tx('projects', 'readwrite', function (s) { return s.put(p); }); await tx('meta', 'readwrite', function (s) { return s.put(meta(), 'state'); }); }
        else saveLocal();
      },
      remove: async function (id) {
        if (mode === 'idb') { await tx('projects', 'readwrite', function (s) { return s.delete(id); }); await tx('meta', 'readwrite', function (s) { return s.put(meta(), 'state'); }); }
        else saveLocal();
      },
      saveMeta: async function () {
        if (mode === 'idb') await tx('meta', 'readwrite', function (s) { return s.put(meta(), 'state'); });
        else saveLocal();
      }
    };
  })();

  function setSaveStat(text, bad) {
    var e = $('saveStat'); e.textContent = text; e.classList.toggle('bad', !!bad);
  }
  /* 고친 직후마다 부릅니다: 다이얼·미리보기 표시를 바꾸고 잠시 뒤 저장합니다 */
  function touch(light) {
    if (!cur) return;
    cur.updatedAt = Date.now();
    if (cur.sample && !light) { cur.sample = false; $('projName').textContent = cur.title.trim() || '제목 없는 작품'; }
    pv.dirty = true; $('pvDirty').hidden = false;
    updateDial();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 450);
  }
  async function flush() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!cur) return;
    if (Store.mode() === 'memory') { setSaveStat('이 화면에서는 자동 저장이 안 돼요. 백업 파일을 받아 두세요', true); return; }
    try {
      await Store.saveProject(cur);
      saveBad = false;
      setSaveStat('자동 저장됨 ' + clock());
    } catch (e) {
      saveBad = true;
      setSaveStat('저장하지 못했어요. 백업 파일을 받아 두세요', true);
    }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveTimer) flush(); });
  window.addEventListener('pagehide', function () { if (saveTimer) flush(); });

  /* ================= 계산: 시간·길·점검 ================= */
  function lineSec(text) { var n = Array.from(String(text || '').trim()).length; return n ? .9 + n * .06 : 0; }   /* 예시 3개를 읽는 속도로 끝까지 돌려 잰 값에 맞췄습니다 */
  function seqNext(p, id) {
    var i = p.scenes.findIndex(function (s) { return s.id === id; });
    return i >= 0 && i + 1 < p.scenes.length ? p.scenes[i + 1].id : '@cta';
  }
  /* 장면이 끝난 뒤 갈 수 있는 곳들: [{t: 걸리는 초, next}] */
  function exits(p, map, sc) {
    var fix = function (n) { return n === '@cta' ? n : (n && map[n] ? n : seqNext(p, sc.id)); };
    var ch = sc.end.type === 'choice' ? sc.end.choices.filter(function (c) { return c.text.trim(); }) : [];
    if (ch.length) return ch.map(function (c) {
      return { t: 2.5 + (c.say ? lineSec(c.text) : 0) + c.lines.reduce(function (a, l) { return a + lineSec(l.text); }, 0), next: fix(c.next) };
    });
    if (sc.end.type === 'cta') return [{ t: 0, next: '@cta' }];
    return [{ t: 0, next: fix(sc.end.next) }];
  }
  function estimate(p) {
    var map = sceneMap(p), budget = 20000;
    function walk(id, seen) {
      if (id === '@cta' || !map[id] || seen[id] || budget-- < 0) return { min: 0, max: 0 };
      var sc = map[id], s2 = Object.assign({}, seen); s2[id] = 1;
      var base = sc.lines.reduce(function (a, l) { return a + lineSec(l.text); }, 0) + (sc.format === 'call' ? 2.5 : 0);
      var mn = Infinity, mx = 0;
      exits(p, map, sc).forEach(function (e) { var w = walk(e.next, s2); mn = Math.min(mn, e.t + w.min); mx = Math.max(mx, e.t + w.max); });
      return { min: base + mn, max: base + mx };
    }
    if (!p.scenes.length) return { min: 0, max: 0 };
    var r = walk(p.scenes[0].id, {});
    return { min: r.min + 5, max: r.max + 5 };
  }
  function reach(p) {
    var map = sceneMap(p), seen = {}, cta = false, q = p.scenes.length ? [p.scenes[0].id] : [];
    while (q.length) {
      var id = q.shift();
      if (id === '@cta') { cta = true; continue; }
      if (seen[id] || !map[id]) continue;
      seen[id] = 1;
      exits(p, map, map[id]).forEach(function (e) { q.push(e.next); });
    }
    return { seen: seen, cta: cta };
  }
  function validate(p) {
    var out = [];
    var put = function (level, msg, go) { out.push({ level: level, msg: msg, go: go }); };
    if (!p.title.trim()) put('error', '작품 제목이 비어 있어요', { tab: 'work', id: 'f-title' });
    if (!p.charName.trim()) put('error', '캐릭터 이름이 비어 있어요', { tab: 'work', id: 'f-char' });
    var url = p.crackUrl.trim();
    if (!url) put('error', '크랙 링크가 없어요. 이어서 하기 버튼이 갈 곳이 없어요', { tab: 'work', id: 'f-url' });
    else if (!/^https?:\/\/\S+$/i.test(url)) put('error', '크랙 링크는 https:// 로 시작하는 주소여야 해요', { tab: 'work', id: 'f-url' });
    else if (!/(^|[/.])crack\.wrtn\.ai(\/|$)/i.test(url)) put('warn', '링크가 크랙 주소(crack.wrtn.ai)가 아니에요. 맞는 주소인지 확인해 주세요', { tab: 'work', id: 'f-url' });
    if (!p.exprs.length) put('warn', '캐릭터 그림이 없어요. 그림 자리에 이름 첫 글자가 대신 보여요', { tab: 'work' });
    if (!p.scenes.length) put('error', '장면이 하나도 없어요', { tab: 'scenes' });
    p.scenes.forEach(function (sc, i) {
      var n = '장면 ' + (i + 1), go = { tab: 'scenes', scene: sc.id };
      var ch = sc.end.type === 'choice' ? sc.end.choices : [];
      if (!sc.lines.some(function (l) { return l.text.trim(); }) && !ch.length) put('warn', n + '에 대사가 없어요', go);
      if (sc.end.type === 'choice') {
        if (!ch.length) put('error', n + ': 선택지로 끝나는데 선택지가 없어요', go);
        ch.forEach(function (c, j) { if (!c.text.trim()) put('error', n + ': ' + (j + 1) + '번 선택지 문구가 비어 있어요', go); });
        if (ch.length === 1) put('warn', n + ': 선택지가 하나뿐이에요. 고를 것이 없어요', go);
      }
    });
    var r = reach(p);
    p.scenes.forEach(function (sc, i) { if (!r.seen[sc.id]) put('warn', '장면 ' + (i + 1) + '로 이어지는 길이 없어요. 아무도 못 보는 장면이에요', { tab: 'scenes', scene: sc.id }); });
    if (p.scenes.length && !r.cta) put('error', '이야기가 끝나지 않고 돌기만 해요. 이어서 하기로 가는 길을 하나 만들어 주세요', { tab: 'scenes' });
    if (p.scenes.length && !p.scenes.some(function (sc) { return sc.end.type === 'choice' && sc.end.choices.length; })) put('warn', '선택지가 하나도 없어요. 고르는 순간이 없으면 읽기만 하는 글이 돼요', { tab: 'scenes' });
    if (!p.cta.hook.trim()) put('warn', '끝 화면의 궁금증 문구가 비어 있어요. 기본 문구가 대신 나와요', { tab: 'work', id: 'f-hook' });
    var est = estimate(p);
    if (est.max > 195) put('warn', '가장 긴 길이 약 ' + korTime(est.max) + '예요. 3분 안쪽이면 끝까지 보기 쉬워요', { tab: 'scenes' });
    else if (p.scenes.length && est.max < 40) put('warn', '약 ' + korTime(est.max) + '면 끝나요. 궁금해지기 전에 끝날 수 있어요', { tab: 'scenes' });
    return out;
  }
  function updateDial() {
    var est = cur ? estimate(cur) : { max: 0 };
    $('dialNum').textContent = mmss(est.max);
    $('dialFill').setAttribute('stroke-dasharray', Math.min(100, est.max / 180 * 100).toFixed(1) + ' 100');
    $('dial').classList.toggle('over', est.max > 195);
    $('dial').setAttribute('aria-label', '예상 체험 시간 ' + korTime(est.max) + ', 목표 3분');
    $('dial').title = '예상 체험 시간 ' + korTime(est.max) + ' (목표 3분)';
  }

  /* ================= 그림 ================= */
  function readFile(file, as) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(fr.error); };
      as === 'text' ? fr.readAsText(file) : fr.readAsDataURL(file);
    });
  }
  /* 올린 그림은 긴 변 1280px로 줄여 담습니다. 내보낸 페이지가 휴대폰에서 빨리 뜨게 하려는 것입니다. */
  async function fileToData(file) {
    if (file.type === 'image/svg+xml') return { data: await readFile(file), alpha: true };
    var url = URL.createObjectURL(file);
    try {
      var img = await new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = url; });
      var w = img.naturalWidth, hh = img.naturalHeight;
      if (!w || !hh) throw new Error('empty');
      var k = Math.min(1, 1280 / Math.max(w, hh));
      w = Math.round(w * k); hh = Math.round(hh * k);
      var c = document.createElement('canvas'); c.width = w; c.height = hh;
      var g = c.getContext('2d'); g.drawImage(img, 0, 0, w, hh);
      /* 배경이 투명한 그림인지 살핍니다. 대화창에서 배경 위에 세워 놓을지 정할 때 씁니다. */
      var alpha = false;
      try { var d = g.getImageData(0, 0, w, hh).data; for (var i = 3; i < d.length; i += 4 * 53) if (d[i] < 250) { alpha = true; break; } } catch (e) { }
      var out = c.toDataURL('image/webp', .86);
      if (out.indexOf('data:image/webp') !== 0) out = alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88);
      return { data: out, alpha: alpha };
    } finally { URL.revokeObjectURL(url); }
  }
  function dataUrlToBytes(u) {
    var i = u.indexOf(','), head = u.slice(0, i), body = u.slice(i + 1);
    var mime = (/^data:([^;,]+)/.exec(head) || [])[1] || 'application/octet-stream';
    var bytes;
    if (/;base64/i.test(head)) { var bin = atob(body); bytes = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k); }
    else bytes = new TextEncoder().encode(decodeURIComponent(body));
    return { mime: mime, bytes: bytes };
  }
  async function addImages(files, list, pre) {
    var ok = 0, fail = 0;
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!/^image\//.test(f.type)) { fail++; continue; }
      try {
        var got = await fileToData(f);
        list.push({ id: uid(pre), name: f.name.replace(/\.[^.]+$/, '').slice(0, 20), data: got.data, alpha: got.alpha });
        ok++;
      } catch (e) { fail++; }
    }
    if (fail) toast('그림 ' + fail + '개는 열지 못했어요. JPG·PNG·WebP 파일인지 확인해 주세요');
    return ok;
  }

  /* ================= 내보내기 ================= */
  function playerData(p, mode) {
    var files = [];
    var src = function (item, pre, i) {
      if (mode === 'preview') return item.data;
      var b = dataUrlToBytes(item.data), name = 'assets/' + pre + (i + 1) + '.' + (EXT[b.mime] || 'png');
      files.push({ name: name, bytes: b.bytes });
      return name;
    };
    var ln = function (l) { return { who: l.who, text: l.text, expr: l.expr }; };
    var data = {
      v: 1, title: p.title.trim(), charName: p.charName.trim(), tagline: p.tagline.trim(), startLabel: p.startLabel.trim(),
      crackUrl: p.crackUrl.trim(), cta: clone(p.cta), theme: clone(p.theme), askName: p.askName, userName: p.userName.trim() || '당신',
      cover: p.cover, estSec: Math.round(estimate(p).max),
      exprs: p.exprs.map(function (e, i) { return { id: e.id, name: e.name, alpha: !!e.alpha, src: src(e, 'face', i) }; }),
      bgs: p.bgs.map(function (e, i) { return { id: e.id, name: e.name, src: src(e, 'bg', i) }; }),
      scenes: p.scenes.map(function (s) {
        return { id: s.id, name: s.name, format: s.format, expr: s.expr, bg: s.bg, clock: s.clock, lines: s.lines.map(ln),
          end: { type: s.end.type, next: s.end.next, choices: s.end.choices.map(function (c) { return { text: c.text, say: c.say, next: c.next, lines: c.lines.map(ln) }; }) } };
      })
    };
    return { data: data, files: files };
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function exportHtml(p, data) {
    var site = p.siteUrl.trim().replace(/\/+$/, '');
    if (!/^https:\/\//i.test(site)) site = '';
    var coverX = data.exprs.filter(function (e) { return e.id === data.cover; })[0] || data.exprs[0];
    var desc = (data.tagline || data.charName + '와(과) 나누는 3분 맛보기').replace(/\s+/g, ' ');
    var json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    var bg = data.theme.tone === 'dark' ? '#16151D' : '#F6F5FA';
    return [
      '<!DOCTYPE html>',
      '<html lang="ko">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
      '<title>' + esc(data.title) + ' · 3분 맛보기</title>',
      '<meta name="description" content="' + esc(desc) + '">',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="' + esc(data.title) + ' · 3분 맛보기">',
      '<meta property="og:description" content="' + esc(desc) + '">',
      site ? '<meta property="og:url" content="' + esc(site) + '/">' : '',
      site && coverX && !/\.svg$/.test(coverX.src) ? '<meta property="og:image" content="' + esc(site + '/' + coverX.src) + '">' : '',
      '<meta name="theme-color" content="' + bg + '">',
      coverX ? '<link rel="icon" href="' + esc(coverX.src) + '">' : '<link rel="icon" href="data:,">',
      '<link rel="preconnect" href="https://fonts.googleapis.com">',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
      '<style>',
      'html,body{height:100%;margin:0;background:' + bg + '}',
      '#app{height:100vh;height:100dvh;max-width:480px;margin:0 auto}',
      '@media(min-width:520px){body{display:grid;place-items:center}#app{width:420px;height:min(100dvh - 32px,860px);border-radius:28px;overflow:hidden;box-shadow:0 20px 60px rgba(30,20,60,.18)}}',
      'noscript{display:block;padding:40px 24px;font-family:sans-serif;text-align:center}',
      '</style>',
      '</head>',
      '<body>',
      '<div id="app"></div>',
      '<noscript>이 체험 페이지는 자바스크립트를 켜야 볼 수 있어요.</noscript>',
      '<script>window.TASTE_DATA=' + json + ';<\/script>',
      '<script>',
      '/* 3분 맛보기 재생기. 정해 둔 대사와 선택지만으로 움직이며 외부 AI를 부르지 않습니다. */',
      'window.TastePlayer=(' + window.tastePlayerFactory.toString() + ')();',
      'window.TastePlayer.mount(document.getElementById("app"),window.TASTE_DATA);',
      '<\/script>',
      '</body>',
      '</html>'
    ].filter(Boolean).join('\n');
  }
  function readme(p, folder) {
    return [
      p.title + ' · 3분 맛보기',
      '',
      '이 폴더는 3분 맛보기 제작기로 만든 체험 페이지입니다.',
      '서버나 AI 없이 index.html 하나와 assets 폴더의 그림만으로 돌아갑니다.',
      '',
      'GitHub Pages에 올리는 법',
      '1. GitHub 저장소를 열고 Add file > Upload files 를 누릅니다.',
      folder ? '2. 압축을 푼 뒤 "' + folder + '" 폴더를 통째로 끌어다 놓습니다.' : '2. 압축을 푼 뒤 안에 든 파일과 assets 폴더를 모두 끌어다 놓습니다.',
      '3. Commit changes 를 누릅니다.',
      '4. 1~2분 뒤 https://아이디.github.io/' + (folder ? folder + '/' : '(저장소 이름)/') + ' 에서 열립니다.',
      '',
      '고치고 싶을 때는 제작기에서 고친 뒤 다시 내보내 같은 자리에 덮어 올리면 됩니다.',
      '',
      '글꼴: Noto Sans KR, Gowun Batang, Nanum Pen Script (모두 SIL Open Font License, Google Fonts에서 불러옵니다)',
      ''
    ].join('\r\n');
  }
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  /* 압축하지 않고 묶기만 하는 zip. 그림은 이미 압축돼 있어 크기 차이가 거의 없습니다. */
  function makeZip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0, d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = f.bytes, crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (a, c) { return a + c.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }
  function buildZip(p) {
    var pd = playerData(p, 'export'), enc = new TextEncoder();
    var folder = p.folder.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    var pre = folder ? folder + '/' : '';
    var files = [{ name: pre + 'index.html', bytes: enc.encode(exportHtml(p, pd.data)) }];
    pd.files.forEach(function (f) { files.push({ name: pre + f.name, bytes: f.bytes }); });
    files.push({ name: pre + '읽어보기.txt', bytes: enc.encode('\uFEFF' + readme(p, folder)) });
    if (!folder) files.push({ name: '.nojekyll', bytes: new Uint8Array(0) });
    var size = files.reduce(function (a, f) { return a + f.bytes.length; }, 0);
    return { blob: makeZip(files), count: files.length, size: size, folder: folder };
  }
  function fileSafe(s) { return (String(s).replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim() || '작품').slice(0, 40); }

  /* 파일 저장: claude.ai 안에서는 그쪽 저장 창을 쓰고, 그 밖(내 컴퓨터, GitHub Pages)에서는 브라우저 내려받기를 씁니다 */
  var inClaude = !!(window.claude && typeof window.claude.use === 'function');
  var dlReady = inClaude ? window.claude.use('downloads').catch(function () { return null; }) : null;
  async function saveFile(filename, blob) {
    if (inClaude) {
      var cap = await Promise.race([dlReady, wait(12000).then(function () { return undefined; })]);
      if (!cap) throw { code: cap === undefined ? 'slow' : 'unavailable' };
      await cap.save({ filename: filename, data: blob });
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }
  function saveError(e) {
    var c = e && e.code;
    if (c === 'declined') return '저장을 취소했어요';
    if (c === 'rate_limited') return '저장 창이 이미 열려 있어요. 잠시 뒤에 다시 눌러 주세요';
    if (c === 'slow') return '저장 준비가 아직 안 끝났어요. 조금 뒤에 다시 눌러 주세요';
    if (c === 'host_unavailable') return '이 앱에서는 파일을 저장할 수 없어요. 컴퓨터나 브라우저에서 열어 주세요';
    if (c === 'too_large') return '파일이 너무 커요. 그림 수를 줄여 보세요';
    if (c) return '여기서는 파일 저장이 막혀 있어요. 컴퓨터 브라우저에서 다시 해 보세요';
    return '파일을 만들지 못했어요. 그림이 깨졌는지 확인해 주세요';
  }

  /* ================= 알림·창 ================= */
  function toast(text) {
    var t = h('div', { class: 'toast', text: text });
    $('toasts').appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }
  function sheet(title, body, buttons) {
    return new Promise(function (res) {
      var back = h('div', { class: 'sheet-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
      var prev = document.activeElement;
      var close = function (v) { back.remove(); document.removeEventListener('keydown', onKey); try { prev && prev.focus(); } catch (e) { } res(v); };
      var onKey = function (e) { if (e.key === 'Escape') close(null); };
      var foot = h('div', { class: 'sheet-foot' }, (buttons || []).map(function (b) {
        return h('button', { type: 'button', class: 'btn ' + (b.cls || ''), text: b.label, onclick: function () { close(b.value); } });
      }));
      var box = h('div', { class: 'sheet' },
        h('div', { class: 'sheet-head' }, h('h2', { text: title }),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': '닫기', html: ICON.x, onclick: function () { close(null); } })),
        h('div', { class: 'sheet-body' }, typeof body === 'function' ? body(close) : body),
        buttons && buttons.length ? foot : null);
      back.appendChild(box);
      back.addEventListener('click', function (e) { if (e.target === back) close(null); });
      document.addEventListener('keydown', onKey);
      $('layer').appendChild(back);
      var f = box.querySelector('textarea,input,.sheet-foot .btn-main,button');
      if (f) try { f.focus({ preventScroll: true }); } catch (e) { }
    });
  }
  function confirmBox(title, text, okLabel, danger) {
    return sheet(title, h('p', { class: 'hint', style: 'font-size:15px;color:var(--ink)', text: text }), [
      { label: '그만두기', value: false },
      { label: okLabel, value: true, cls: danger ? 'btn-danger' : 'btn-main' }
    ]).then(function (v) { return v === true; });
  }

  /* ================= 화면 그리기 ================= */
  function isWide() { return window.matchMedia('(min-width:980px)').matches; }
  function setTab(t, keepScroll) {
    if (t === 'preview' && isWide()) t = 'scenes';
    ui.tab = t;
    document.body.dataset.tab = t;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      if (b.dataset.tab === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (t === 'preview') { if (pv.dirty || !pv.api) mountPreview(); }
    else renderEdit(keepScroll);
  }
  function renderEdit(keepScroll, focusId) {
    var pane = $('paneEdit'), top = pane.scrollTop;
    pane.textContent = '';
    if (!cur) return;
    add(pane, ui.tab === 'work' ? viewWork() : ui.tab === 'export' ? viewExport() : viewScenes());
    pane.scrollTop = keepScroll ? top : 0;
    growAll(pane);
    if (focusId) { var f = $(focusId); if (f) { try { f.focus({ preventScroll: !!keepScroll }); } catch (e) { } if (!keepScroll) f.scrollIntoView({ block: 'center' }); } }
  }
  function renderHead() {
    $('projName').textContent = cur ? (cur.title.trim() || '제목 없는 작품') + (cur.sample ? ' (예시)' : '') : '작품 고르기';
    updateDial();
  }
  /* field-sizing 을 모르는 브라우저에서 글 상자 높이를 내용에 맞춥니다 */
  function grow(t) { if (window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
  function growAll(root) { Array.prototype.forEach.call(root.querySelectorAll('textarea'), grow); }

  function field(label, control, hint) {
    var id = control.id || (control.id = uid('f'));
    return h('div', { class: 'field' }, h('label', { for: id, text: label }), control, hint ? h('div', { class: 'hint', text: hint }) : null);
  }
  function textIn(id, obj, key, opt) {
    opt = opt || {};
    return h(opt.area ? 'textarea' : 'input', {
      id: id, type: opt.area ? null : (opt.type || 'text'), rows: opt.area ? (opt.rows || 2) : null, value: obj[key],
      placeholder: opt.ph || null, maxlength: opt.max || null, autocomplete: 'off', inputmode: opt.type === 'url' ? 'url' : null,
      spellcheck: opt.type === 'url' ? 'false' : null,
      oninput: function (e) { obj[key] = e.target.value; if (opt.area) grow(e.target); touch(); if (opt.after) opt.after(e.target.value); }
    });
  }
  function seg(options, value, onpick, label) {
    return h('div', { class: 'seg', role: 'group', 'aria-label': label || null }, options.map(function (o) {
      return h('button', { type: 'button', 'aria-pressed': String(o[0] === value), text: o[1], onclick: function () { if (o[0] !== value) onpick(o[0]); } });
    }));
  }
  function exprSelect(id, value, onpick, first) {
    return h('select', { id: id, 'aria-label': '표정', onchange: function (e) { onpick(e.target.value); } },
      h('option', { value: '', text: first || '표정 유지' }),
      cur.exprs.map(function (x, i) { return h('option', { value: x.id, text: x.name || '그림 ' + (i + 1), selected: x.id === value }); }));
  }
  function gotoSelect(id, value, selfId, onpick) {
    return h('select', { id: id, onchange: function (e) { onpick(e.target.value); } },
      h('option', { value: '', text: '바로 아래 장면으로' }),
      cur.scenes.map(function (s, i) {
        return s.id === selfId ? null : h('option', { value: s.id, text: '장면 ' + (i + 1) + (s.name.trim() ? ' · ' + s.name.trim() : '') + '(으)로', selected: s.id === value });
      }),
      h('option', { value: '@cta', text: '이어서 하기 버튼으로 끝내기', selected: value === '@cta' }));
  }

  /* ---------- 1. 작품 ---------- */
  function imageGrid(list, kind) {
    var isExpr = kind === 'expr';
    var redraw = function () { renderEdit(true); };
    var cards = list.map(function (x, i) {
      var isCover = isExpr && (cur.cover === x.id || (!cur.exprs.some(function (e) { return e.id === cur.cover; }) && i === 0));
      var replace = h('input', { type: 'file', accept: 'image/*', hidden: true, id: 'rp-' + x.id, onchange: async function (e) {
        var f = e.target.files[0]; if (!f) return;
        try { var got = await fileToData(f); x.data = got.data; x.alpha = got.alpha; touch(); redraw(); } catch (err) { toast('그림을 열지 못했어요'); }
      } });
      return h('div', { class: 'img-card' },
        h('div', { class: 'img-thumb' + (isExpr ? '' : ' wide') }, h('img', { src: x.data, alt: x.name || '그림' }), isCover ? h('span', { class: 'tag', text: '시작 화면' }) : null),
        h('input', { type: 'text', id: 'im-' + x.id, value: x.name, placeholder: isExpr ? '표정 이름' : '배경 이름', 'aria-label': isExpr ? '표정 이름' : '배경 이름', maxlength: 20,
          oninput: function (e) { x.name = e.target.value; touch(); } }),
        h('div', { class: 'img-acts' },
          isExpr ? h('button', { type: 'button', class: 'icon-btn', title: '시작 화면 그림으로', 'aria-label': '시작 화면 그림으로 쓰기', html: ICON.star, onclick: function () { cur.cover = x.id; touch(); redraw(); } }) : null,
          h('button', { type: 'button', class: 'icon-btn', title: '앞으로', 'aria-label': '앞으로 옮기기', html: ICON.up, disabled: i === 0, onclick: function () { list.splice(i - 1, 0, list.splice(i, 1)[0]); touch(); redraw(); } }),
          h('button', { type: 'button', class: 'icon-btn', title: '다른 그림으로 바꾸기', 'aria-label': '다른 그림으로 바꾸기', html: ICON.swap, onclick: function () { replace.click(); } }),
          h('button', { type: 'button', class: 'icon-btn', title: '지우기', 'aria-label': '그림 지우기', html: ICON.x, onclick: async function () {
            if (!await confirmBox('그림 지우기', '"' + (x.name || '이 그림') + '"을(를) 지울까요? 이 그림을 쓰던 대사는 표정 그대로로 바뀌어요.', '지우기', true)) return;
            list.splice(i, 1);
            if (isExpr) { if (cur.cover === x.id) cur.cover = ''; cur.scenes.forEach(function (s) { if (s.expr === x.id) s.expr = ''; }); eachLine(cur, function (l) { if (l.expr === x.id) l.expr = ''; }); }
            else cur.scenes.forEach(function (s) { if (s.bg === x.id) s.bg = ''; });
            touch(); redraw();
          } }),
          replace));
    });
    var adder = h('label', { class: 'img-add' + (isExpr ? '' : ' wide') },
      h('span', null, h('b', { text: '+' }), isExpr ? '표정 그림 넣기' : '배경 넣기'),
      h('input', { type: 'file', accept: 'image/*', multiple: true, id: isExpr ? 'f-add-expr' : 'f-add-bg', onchange: async function (e) {
        var n = await addImages(e.target.files, list, isExpr ? 'e' : 'b');
        e.target.value = '';
        if (n) { touch(); redraw(); toast('그림 ' + n + '개를 넣었어요'); }
      } }));
    return h('div', { class: 'imgs' }, cards, adder);
  }
  function viewWork() {
    var p = cur;
    var custom = ACCENTS.indexOf(p.theme.accent.toUpperCase()) < 0;
    return [
      h('div', { class: 'intro' }, h('h2', { text: '어떤 작품의 맛보기인가요' }),
        h('p', { text: '여기 적은 내용이 체험 페이지의 시작 화면과 끝 화면이 돼요. 대사는 다음 탭에서 써요.' })),
      h('div', { class: 'card' }, h('h3', { text: '기본 정보' }),
        field('작품 제목', textIn('f-title', p, 'title', { ph: '크랙에 올린 제목', max: 60, after: renderHead })),
        field('캐릭터 이름', textIn('f-char', p, 'charName', { ph: '대화창과 말풍선에 보이는 이름', max: 20 })),
        field('한줄 소개', textIn('f-tag', p, 'tagline', { area: true, ph: '시작 화면에서 제목 아래에 보여요', max: 160 })),
        field('크랙 링크', textIn('f-url', p, 'crackUrl', { type: 'url', ph: 'https://share.crack.wrtn.ai/…' }), '크랙 작품 화면의 공유 주소를 붙여 넣어요. 이어서 하기 버튼이 이 주소로 가요.')),
      h('div', { class: 'card' }, h('h3', null, '캐릭터 그림', h('small', { text: '표정마다 한 장씩' })),
        imageGrid(p.exprs, 'expr'),
        h('p', { class: 'hint', text: '맨 앞 그림이 기본 표정이에요. 이름(웃음, 놀람 등)을 붙여 두면 대사마다 표정을 고를 수 있어요. 별 단추를 누른 그림이 시작 화면에 나와요.' })),
      h('div', { class: 'card' }, h('h3', null, '배경 그림', h('small', { text: '없어도 돼요' })),
        imageGrid(p.bgs, 'bg'),
        h('p', { class: 'hint', text: '대화창과 잠금화면 장면에서 쓸 수 있어요. 대화창에서는 캐릭터 그림의 배경이 투명할 때만 이 배경 위에 캐릭터가 서 있는 모습으로 보이고, 배경까지 그려진 그림은 화면 가득 보여요.' })),
      h('div', { class: 'card' }, h('h3', { text: '체험 페이지 꾸미기' }),
        h('div', { class: 'field' }, h('span', { class: 'lbl', text: '화면 톤' }),
          seg([['light', '밝게'], ['dark', '어둡게']], p.theme.tone, function (v) { p.theme.tone = v; touch(); renderEdit(true); }, '화면 톤')),
        h('div', { class: 'field' }, h('span', { class: 'lbl', text: '포인트 색' }),
          h('div', { class: 'swatches' },
            ACCENTS.map(function (c) {
              return h('button', { type: 'button', class: 'swatch', style: 'background:' + c, 'aria-label': '포인트 색 ' + c, 'aria-pressed': String(!custom && c === p.theme.accent.toUpperCase()),
                onclick: function () { p.theme.accent = c; touch(); renderEdit(true); } });
            }),
            h('label', { class: 'swatch-custom', title: '다른 색 고르기', style: custom ? 'background:' + p.theme.accent + ';border-style:solid;box-shadow:0 0 0 2.5px var(--ink)' : null },
              custom ? '' : '+', h('input', { type: 'color', id: 'f-accent', value: p.theme.accent, 'aria-label': '다른 색 고르기',
                onchange: function (e) { p.theme.accent = e.target.value; touch(); renderEdit(true); } })))),
        field('시작 단추 문구', textIn('f-start', p, 'startLabel', { ph: '맛보기 시작', max: 16 })),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'f-ask', checked: p.askName, onchange: function (e) { p.askName = e.target.checked; touch(); } }),
          h('span', null, '시작 화면에서 이름 묻기', h('div', { class: 'hint', text: '대사에 {{user}}라고 쓴 자리에 그 이름이 들어가요.' }))),
        field('이름을 안 적었을 때 부르는 말', textIn('f-user', p, 'userName', { ph: '당신', max: 12 }))),
      h('div', { class: 'card' }, h('h3', null, '끝 화면', h('small', { text: '이어서 하기' })),
        h('p', { class: 'hint', text: '대답을 듣기 직전, 비밀이 밝혀지기 직전처럼 가장 궁금한 대사 바로 뒤에서 끊으세요. 그 자리에 이 화면이 올라와요.' }),
        field('궁금증 문구', textIn('f-hook', p.cta, 'hook', { area: true, ph: '그가 숨긴 마지막 한 줄은?', max: 80 })),
        field('단추 문구', textIn('f-cta', p.cta, 'label', { ph: '이어서 하기', max: 16 })),
        field('단추 아래 한 줄', textIn('f-sub', p.cta, 'sub', { ph: '크랙에서 직접 대화해 보세요', max: 60 })),
        h('div', { class: 'field' }, h('span', { class: 'lbl', text: '끊는 방식' }),
          seg([['typing', '말하려는 순간에 끊기'], ['cut', '바로 끊기']], p.cta.cliff, function (v) { p.cta.cliff = v; touch(); renderEdit(true); }, '끊는 방식'),
          h('div', { class: 'hint', text: '말하려는 순간에 끊기를 고르면 메신저는 입력 중 표시, 전화와 대화창은 말줄임표가 뜬 다음 끝 화면이 올라와요.' }))),
      h('div', { class: 'btns' }, h('button', { type: 'button', class: 'btn btn-main btn-big', style: 'flex:1', text: '다음: 장면 쓰기', onclick: function () { setTab('scenes'); } }))
    ];
  }

  /* ---------- 2. 장면 ---------- */
  function parseBulk(text) {
    var names = {}; cur.exprs.forEach(function (x) { if (x.name.trim()) names[x.name.trim()] = x.id; });
    var out = [];
    text.split(/\r?\n/).forEach(function (raw) {
      var t = raw.trim(); if (!t) return;
      var l = newLine('c');
      var m = /\[([^\]]+)\]\s*$/.exec(t);
      if (m && names[m[1].trim()]) { l.expr = names[m[1].trim()]; t = t.slice(0, m.index).trim(); }
      var u = /^(나|me|user)\s*[:：]\s*/i.exec(t);
      var cn = cur.charName.trim();
      if (u) { l.who = 'u'; t = t.slice(u[0].length); }
      else if (/^[(（].*[)）]$/.test(t)) { l.who = 'n'; t = t.slice(1, -1).trim(); }
      else if (/^(해설|지문)\s*[:：]\s*/.test(t)) { l.who = 'n'; t = t.replace(/^(해설|지문)\s*[:：]\s*/, ''); }
      else if (cn && t.indexOf(cn) === 0 && /^\s*[:：]/.test(t.slice(cn.length))) t = t.slice(cn.length).replace(/^\s*[:：]\s*/, '');
      if (!t) return;
      l.text = t; out.push(l);
    });
    return out;
  }
  function lineList(lines, opt) {
    opt = opt || {};
    var box = h('div', { class: 'lines' });
    function draw(focusId) {
      box.textContent = '';
      lines.forEach(function (l, i) {
        var row = h('div', { class: 'line', 'data-who': l.who },
          h('div', { class: 'line-top' },
            h('button', { type: 'button', class: 'who', text: WHO[l.who], title: '눌러서 바꾸기: 캐릭터 → 나 → 해설', 'aria-label': '말하는 쪽: ' + WHO[l.who] + '. 눌러서 바꾸기',
              onclick: function () { l.who = l.who === 'c' ? 'u' : l.who === 'u' ? 'n' : 'c'; touch(); draw('ln-' + l.id); } }),
            cur.exprs.length ? exprSelect('le-' + l.id, l.expr, function (v) { l.expr = v; touch(); }) : null,
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': '위로', html: ICON.up, disabled: i === 0, onclick: function () { lines.splice(i - 1, 0, lines.splice(i, 1)[0]); touch(); draw(); } }),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': '아래로', html: ICON.down, disabled: i === lines.length - 1, onclick: function () { lines.splice(i + 1, 0, lines.splice(i, 1)[0]); touch(); draw(); } }),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': '대사 지우기', html: ICON.x, onclick: function () { lines.splice(i, 1); touch(); draw(); } })),
          h('textarea', { id: 'ln-' + l.id, rows: 1, value: l.text, 'aria-label': WHO[l.who] + ' 대사',
            placeholder: l.who === 'n' ? '상황 설명 (예: 한참 답이 없다)' : l.who === 'u' ? '내가 하는 말' : '캐릭터가 하는 말',
            oninput: function (e) { l.text = e.target.value; grow(e.target); touch(); } }));
        box.appendChild(row);
      });
      var addBtn = function (who, label) {
        return h('button', { type: 'button', class: 'btn btn-sm btn-add', text: label, onclick: function () { var l = newLine(who); lines.push(l); touch(); draw('ln-' + l.id); } });
      };
      box.appendChild(h('div', { class: 'lines-acts' }, addBtn('c', '+ 캐릭터 대사'), addBtn('u', '+ 내 대사'), addBtn('n', '+ 해설'),
        opt.bulk ? h('button', { type: 'button', class: 'btn btn-sm btn-ghost', text: '여러 줄 붙여 넣기', onclick: async function () {
          var ta = h('textarea', { id: 'bulk-text', rows: 8, style: 'min-height:180px;overflow:auto;field-sizing:fixed', placeholder: '왔어?\n나: 응, 방금\n(문이 닫힌다)\n기다렸잖아 [웃음]' });
          var ok = await sheet('여러 줄 붙여 넣기', [
            h('p', { class: 'hint', text: '한 줄이 대사 하나예요. 앞에 "나:"를 붙이면 내 대사, 괄호로 감싸면 해설이 돼요. 줄 끝에 [표정 이름]을 붙이면 그 대사에서 표정이 바뀌어요.' }), ta
          ], [{ label: '그만두기', value: false }, { label: '대사로 넣기', value: true, cls: 'btn-main' }]);
          if (!ok) return;
          var got = parseBulk(ta.value);
          if (!got.length) { toast('넣을 대사가 없었어요'); return; }
          if (lines.length === 1 && !lines[0].text.trim()) lines.splice(0, 1);
          got.forEach(function (l) { lines.push(l); });
          touch(); draw(); toast('대사 ' + got.length + '줄을 넣었어요');
        } }) : null));
      growAll(box);
      if (focusId) { var f = $(focusId); if (f) try { f.focus(); } catch (e) { } }
    }
    draw();
    return box;
  }
  function endSummary(sc, i) {
    if (sc.end.type === 'choice') return '선택지 ' + sc.end.choices.length + '개';
    if (sc.end.type === 'cta' || (i === cur.scenes.length - 1 && !sc.end.next)) return '끝: 이어서 하기';
    var j = cur.scenes.findIndex(function (s) { return s.id === sc.end.next; });
    return j >= 0 ? '장면 ' + (j + 1) + '(으)로' : '다음 장면으로';
  }
  function sceneCard(sc, i) {
    var open = ui.open === sc.id, p = cur;
    var redraw = function (focusId) { renderEdit(true, focusId); };
    var nLines = sc.lines.filter(function (l) { return l.text.trim(); }).length;
    var ttl = h('b', { text: sc.name.trim() || '이름 없는 장면' });
    var head = h('div', { class: 'scene-head' },
      h('button', { type: 'button', class: 'scene-toggle', 'aria-expanded': String(open), onclick: function () { ui.open = open ? null : sc.id; redraw(); } },
        h('span', { class: 'scene-no', text: String(i + 1) }),
        h('span', { class: 'scene-ttl' }, ttl, h('span', { text: FMT[sc.format].label + ' · 대사 ' + nLines + '줄 · ' + endSummary(sc, i) }))),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': '장면을 위로', html: ICON.up, disabled: i === 0, onclick: function () { p.scenes.splice(i - 1, 0, p.scenes.splice(i, 1)[0]); touch(); redraw(); } }),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': '장면을 아래로', html: ICON.down, disabled: i === p.scenes.length - 1, onclick: function () { p.scenes.splice(i + 1, 0, p.scenes.splice(i, 1)[0]); touch(); redraw(); } }));
    if (!open) return h('div', { class: 'scene', id: 'sc-' + sc.id }, head);

    var usesBg = sc.format === 'vn' || sc.format === 'lock';
    var body = h('div', { class: 'scene-body' },
      field('장면 이름', h('input', { type: 'text', id: 'sn-' + sc.id, value: sc.name, placeholder: '나만 보는 메모 (예: 첫 문자)', maxlength: 30,
        oninput: function (e) { sc.name = e.target.value; ttl.textContent = sc.name.trim() || '이름 없는 장면'; touch(); } })),
      h('div', { class: 'field' }, h('span', { class: 'lbl', text: '연출' }),
        h('div', { class: 'fmts', role: 'group', 'aria-label': '연출' }, FORMATS.map(function (f) {
          return h('button', { type: 'button', class: 'fmt', 'aria-pressed': String(f.key === sc.format), html: f.icon, onclick: function () { sc.format = f.key; touch(); redraw(); } }, h('span', { text: f.label }));
        })),
        h('div', { class: 'fmt-desc', text: FMT[sc.format].desc })),
      h('div', { class: 'row' },
        p.exprs.length ? field('시작할 때 표정', exprSelect('se-' + sc.id, sc.expr, function (v) { sc.expr = v; touch(); }, '앞 장면 표정 그대로')) : null,
        usesBg && p.bgs.length ? field('배경', h('select', { id: 'sb-' + sc.id, onchange: function (e) { sc.bg = e.target.value; touch(); } },
          h('option', { value: '', text: sc.format === 'lock' ? '캐릭터 그림을 흐리게' : '배경 없이 그림 가득' }),
          p.bgs.map(function (b, k) { return h('option', { value: b.id, text: b.name || '배경 ' + (k + 1), selected: b.id === sc.bg }); }))) : null,
        sc.format === 'lock' ? field('화면에 보일 시각', h('input', { type: 'text', id: 'sk-' + sc.id, value: sc.clock, placeholder: '비우면 지금 시각', maxlength: 5, inputmode: 'numeric',
          oninput: function (e) { sc.clock = e.target.value; touch(); } })) : null),
      h('div', { class: 'field' }, h('span', { class: 'lbl', text: '대사' }), lineList(sc.lines, { bulk: true })),
      h('div', { class: 'field' }, h('span', { class: 'lbl', text: '이 장면이 끝나면' }),
        seg([['choice', '선택지를 보여 주기'], ['next', '다음 장면으로'], ['cta', '이어서 하기로 끝']], sc.end.type, function (v) {
          sc.end.type = v;
          if (v === 'choice' && !sc.end.choices.length) { sc.end.choices.push(newChoice(), newChoice()); }
          touch(); redraw();
        }, '이 장면이 끝나면')),
      sc.end.type === 'choice' ? [
        sc.end.choices.map(function (c, j) {
          return h('div', { class: 'choice' },
            h('div', { class: 'choice-top' }, h('span', { class: 'choice-no', text: String(j + 1) }),
              h('input', { type: 'text', id: 'ct-' + c.id, value: c.text, placeholder: '고를 문구', 'aria-label': (j + 1) + '번 선택지 문구', maxlength: 60,
                oninput: function (e) { c.text = e.target.value; touch(); } }),
              h('button', { type: 'button', class: 'icon-btn', 'aria-label': '선택지 지우기', html: ICON.x, onclick: function () { sc.end.choices.splice(j, 1); touch(); redraw(); } })),
            h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'cs-' + c.id, checked: c.say, onchange: function (e) { c.say = e.target.checked; touch(); } }),
              h('span', { text: '고른 문구를 내 대사로 보여 주기' })),
            h('span', { class: 'sub-lbl', text: '이걸 고르면 나오는 반응' }),
            lineList(c.lines),
            field('반응이 끝나면', gotoSelect('cg-' + c.id, c.next, sc.id, function (v) { c.next = v; touch(); })));
        }),
        sc.end.choices.length < 4 ? h('button', { type: 'button', class: 'btn btn-add', text: '+ 선택지 더하기', onclick: function () { var c = newChoice(); sc.end.choices.push(c); touch(); redraw('ct-' + c.id); } }) : null
      ] : null,
      sc.end.type === 'next' ? field('갈 곳', gotoSelect('sg-' + sc.id, sc.end.next, sc.id, function (v) { sc.end.next = v; touch(); }),
        i === p.scenes.length - 1 && !sc.end.next ? '마지막 장면이라 아래 장면이 없어요. 이 장면 뒤에 끝 화면이 올라와요.' : null) : null,
      sc.end.type === 'cta' ? h('p', { class: 'hint', text: '마지막 대사 바로 뒤에 끝 화면이 올라와요. 문구는 작품 탭의 끝 화면에서 고쳐요.' }) : null,
      h('div', { class: 'btns' },
        h('button', { type: 'button', class: 'btn btn-sm', text: '이 장면부터 미리보기', onclick: function () { previewFrom(sc.id); } }),
        h('button', { type: 'button', class: 'btn btn-sm btn-ghost', text: '복제', onclick: function () {
          var c = normalize({ scenes: [JSON.parse(JSON.stringify(sc, function (k, v) { return k === 'id' ? undefined : v; }))] }).scenes[0];
          c.name = (sc.name.trim() || '장면') + ' 복사';
          p.scenes.splice(i + 1, 0, c); ui.open = c.id; touch(); redraw();
        } }),
        h('button', { type: 'button', class: 'btn btn-sm btn-ghost btn-danger', text: '장면 지우기', onclick: async function () {
          if (!await confirmBox('장면 지우기', '장면 ' + (i + 1) + '을(를) 대사까지 모두 지울까요? 이 장면으로 오던 길은 바로 아래 장면으로 바뀌어요.', '지우기', true)) return;
          p.scenes.splice(i, 1);
          p.scenes.forEach(function (s) { if (s.end.next === sc.id) s.end.next = ''; s.end.choices.forEach(function (c) { if (c.next === sc.id) c.next = ''; }); });
          ui.open = null; touch(); redraw();
        } })));
    return h('div', { class: 'scene open', id: 'sc-' + sc.id }, head, body);
  }
  function viewScenes() {
    var p = cur, est = estimate(p);
    var out = [
      h('div', { class: 'intro' }, h('h2', { text: '장면을 순서대로 쌓아요' }),
        h('p', { text: '위에서 아래로 이어져요. 장면마다 연출을 고르고, 선택지로 대사와 표정을 갈라 보세요. 지금 길이는 약 ' + korTime(est.max) + '예요.' }))
    ];
    p.scenes.forEach(function (sc, i) {
      out.push(sceneCard(sc, i));
    });
    out.push(h('button', { type: 'button', class: 'btn btn-add btn-big', text: '+ 장면 더하기', onclick: function () {
      var s = newScene(p.scenes[p.scenes.length - 1]); p.scenes.push(s); ui.open = s.id; touch(); renderEdit(true, 'sn-' + s.id);
      var el = $('sc-' + s.id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } }));
    out.push(h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn btn-big', style: 'flex:1', text: '처음부터 미리보기', onclick: function () { previewFrom(''); } }),
      h('button', { type: 'button', class: 'btn btn-main btn-big', style: 'flex:1', text: '다음: 내보내기', onclick: function () { setTab('export'); } })));
    return out;
  }

  /* ---------- 3. 미리보기 ---------- */
  function fillFrom() {
    var sel = $('pvFrom'); sel.textContent = '';
    add(sel, h('option', { value: '', text: '시작 화면부터' }));
    if (cur) cur.scenes.forEach(function (s, i) { add(sel, h('option', { value: s.id, text: '장면 ' + (i + 1) + (s.name.trim() ? ' · ' + s.name.trim() : '') + '부터', selected: s.id === pv.from })); });
    if (!cur || !cur.scenes.some(function (s) { return s.id === pv.from; })) pv.from = '';
  }
  function mountPreview() {
    fillFrom();
    if (pv.api) { try { pv.api.destroy(); } catch (e) { } pv.api = null; }
    if (!cur) return;
    pv.api = window.TastePlayer.mount($('pvHost'), playerData(cur, 'preview').data, { startScene: pv.from || null, skipCover: !!pv.from });
    pv.dirty = false; $('pvDirty').hidden = true;
  }
  function previewFrom(id) {
    pv.from = id || ''; pv.dirty = true;
    if (isWide()) mountPreview(); else setTab('preview');
  }

  /* ---------- 4. 내보내기 ---------- */
  function goTo(go) {
    if (!go) return;
    if (go.scene) ui.open = go.scene;
    ui.tab = go.tab;
    setTab(go.tab, false);
    var target = go.id ? $(go.id) : go.scene ? $('sc-' + go.scene) : null;
    if (target) { target.scrollIntoView({ block: 'center' }); if (go.id) try { target.focus({ preventScroll: true }); } catch (e) { } }
  }
  function viewExport() {
    var p = cur, issues = validate(p), est = estimate(p);
    var errors = issues.filter(function (x) { return x.level === 'error'; }).length;
    var imgs = p.exprs.concat(p.bgs), bytes = imgs.reduce(function (a, x) { return a + Math.round(x.data.length * (/;base64/.test(x.data.slice(0, 40)) ? .75 : 1)); }, 0);
    var folderIn = textIn('f-folder', p, 'folder', { ph: '예: umbrella', max: 30 });
    var busy = false;
    var exportBtn = h('button', { type: 'button', class: 'btn btn-main btn-big', disabled: errors > 0, text: errors ? '빨간 항목을 먼저 고쳐 주세요' : 'GitHub Pages용 zip 내보내기', onclick: async function () {
      if (busy) return; busy = true;
      try {
        await flush();
        var z = buildZip(p);
        await saveFile('맛보기 ' + fileSafe(p.title) + '.zip', z.blob);
        toast('zip을 내보냈어요. 파일 ' + z.count + '개, ' + (z.size / 1024 / 1024).toFixed(1) + 'MB');
      } catch (e) { toast(saveError(e)); }
      busy = false;
    } });
    var restore = h('input', { type: 'file', accept: '.json,application/json', hidden: true, id: 'f-restore', onchange: async function (e) {
      var f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f);
    } });
    return [
      h('div', { class: 'intro' }, h('h2', { text: '점검하고 내보내요' }),
        h('p', { text: '내보낸 페이지는 넣어 둔 대사만으로 움직여요. AI도 서버도 쓰지 않아서 GitHub Pages에 올리기만 하면 돼요.' })),
      h('div', { class: 'card' }, h('h3', null, '점검', h('small', { text: errors ? '고칠 곳 ' + errors + '개' : issues.length ? '내보낼 수 있어요' : '모두 좋아요' })),
        h('ul', { class: 'checks' },
          issues.length ? issues.map(function (x) {
            return h('li', null, h('button', { type: 'button', class: 'chk ' + x.level, onclick: function () { goTo(x.go); } }, h('span', { text: x.msg })));
          }) : h('li', null, h('div', { class: 'chk' }, h('span', { text: '고칠 곳이 없어요. 미리보기로 끝까지 한 번 눌러 본 뒤 내보내세요.' })))),
        h('div', { class: 'kv' }, h('span', { text: '예상 체험 시간' }), h('b', { text: est.min && Math.abs(est.max - est.min) > 8 ? korTime(est.min) + ' ~ ' + korTime(est.max) : '약 ' + korTime(est.max) })),
        h('div', { class: 'kv' }, h('span', { text: '장면 · 그림' }), h('b', { text: p.scenes.length + '개 · ' + imgs.length + '장 (' + (bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + 'KB' : (bytes / 1048576).toFixed(1) + 'MB') + ')' }))),
      h('div', { class: 'card' }, h('h3', { text: '내보내기' }),
        field('폴더 이름', folderIn, '영문 소문자로 적어요. 비워도 돼요. 적어 두면 zip 안에 이 이름의 폴더가 생겨서, 저장소에 그대로 끌어다 놓으면 주소가 아이디.github.io/폴더이름/ 이 돼요.'),
        field('올릴 주소', textIn('f-site', p, 'siteUrl', { type: 'url', ph: 'https://아이디.github.io/폴더이름/' }), '비워도 돼요. 적어 두면 링크를 공유했을 때 시작 화면 그림이 미리보기로 떠요.'),
        exportBtn,
        h('ol', { class: 'steps' },
          h('li', { text: '받은 zip의 압축을 풀어요. index.html과 assets 폴더가 들어 있어요.' }),
          h('li', null, 'GitHub 저장소를 열고 ', h('code', { text: 'Add file' }), ' → ', h('code', { text: 'Upload files' }), '를 눌러요.'),
          h('li', null, '폴더를 통째로 끌어다 놓고 ', h('code', { text: 'Commit changes' }), '를 눌러요.'),
          h('li', { text: '1~2분 뒤 주소로 들어가 휴대폰에서 끝까지 눌러 보세요.' }))),
      h('div', { class: 'card' }, h('h3', { text: '백업' }),
        h('p', { class: 'hint', text: Store.mode() === 'memory'
          ? '이 화면에서는 자동 저장이 되지 않아요. 창을 닫기 전에 꼭 백업 파일을 받아 두세요.'
          : '고칠 때마다 이 기기의 브라우저에 자동 저장돼요. 다른 기기로 옮기거나 브라우저 기록을 지울 일이 있으면 백업 파일을 받아 두세요. 그림까지 한 파일에 담겨요.' }),
        h('div', { class: 'btns' },
          h('button', { type: 'button', class: 'btn', text: '이 작품 백업 저장', onclick: function () { saveBackup([p], '맛보기 백업 ' + fileSafe(p.title)); } }),
          h('button', { type: 'button', class: 'btn', text: '모든 작품 백업 저장', onclick: function () { saveBackup(projects, '맛보기 백업 전체'); } }),
          h('button', { type: 'button', class: 'btn', text: '백업 파일 불러오기', onclick: function () { restore.click(); } }), restore)),
      h('div', { class: 'card' }, h('h3', { text: '제작기 화면' }),
        seg([['light', '밝게'], ['dark', '어둡게']], document.documentElement.dataset.tone, function (v) { setTone(v); Store.saveMeta().catch(function () { }); renderEdit(true); }, '제작기 화면 톤'))
    ];
  }
  async function saveBackup(list, name) {
    try {
      await flush();
      var d = new Date(), stamp = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var json = JSON.stringify({ app: 'taste-maker', v: 1, savedAt: d.toISOString(), projects: list });
      await saveFile(name + ' ' + stamp + '.json', new Blob([json], { type: 'application/json' }));
      toast('백업 파일을 저장했어요');
    } catch (e) { toast(saveError(e)); }
  }
  async function importBackup(file) {
    var list;
    try {
      var j = JSON.parse(await readFile(file, 'text'));
      if (!j || j.app !== 'taste-maker' || !Array.isArray(j.projects)) throw new Error('모양');
      list = j.projects.map(normalize);
    } catch (e) { toast('이 제작기의 백업 파일이 아니에요'); return; }
    if (!list.length) { toast('백업 파일에 작품이 없어요'); return; }
    var clash = list.filter(function (p) { return projects.some(function (q) { return q.id === p.id; }); });
    var mode = 'add';
    if (clash.length) {
      mode = await sheet('같은 작품이 이미 있어요', h('p', { class: 'hint', style: 'font-size:15px;color:var(--ink)', text: '"' + (clash[0].title || '제목 없는 작품') + '"' + (clash.length > 1 ? ' 외 ' + (clash.length - 1) + '개' : '') + '가 이미 있어요. 백업 내용으로 덮어쓸까요, 따로 하나 더 만들까요?' }),
        [{ label: '그만두기', value: null }, { label: '따로 더하기', value: 'add' }, { label: '덮어쓰기', value: 'replace', cls: 'btn-main' }]);
      if (!mode) return;
    }
    for (var i = 0; i < list.length; i++) {
      var p = list[i], at = projects.findIndex(function (q) { return q.id === p.id; });
      if (at >= 0 && mode === 'replace') projects[at] = p;
      else { if (at >= 0) p.id = uid('p'); projects.unshift(p); }
      try { await Store.saveProject(p); } catch (e) { saveBad = true; }
    }
    openProject(list[0].id);
    toast('작품 ' + list.length + '개를 불러왔어요');
  }

  /* ---------- 작품 목록 ---------- */
  function setTone(v) { document.documentElement.dataset.tone = v === 'dark' ? 'dark' : 'light'; }
  function openProject(id) {
    cur = projects.filter(function (p) { return p.id === id; })[0] || projects[0] || null;
    ui.open = cur && cur.scenes[0] ? cur.scenes[0].id : null;
    pv.from = ''; pv.dirty = true;
    renderHead();
    Store.saveMeta().catch(function () { });
    setTab(ui.tab === 'preview' ? 'preview' : ui.tab);
    if (isWide()) mountPreview();
  }
  async function addProject(p, tab) {
    projects.unshift(p);
    try { await Store.saveProject(p); } catch (e) { }
    if (tab) ui.tab = tab;
    openProject(p.id);
  }
  function projectSheet() {
    sheet('내 작품', function (close) {
      var rows = projects.map(function (p) {
        return h('div', { class: 'proj' + (p === cur ? ' cur' : '') },
          h('button', { type: 'button', class: 'proj-open', onclick: function () { close(); openProject(p.id); } },
            h('b', null, p.sample ? h('span', { class: 'pill', text: '예시' }) : null, p.title.trim() || '제목 없는 작품'),
            h('span', { text: '장면 ' + p.scenes.length + '개 · 약 ' + korTime(estimate(p).max) })),
          h('button', { type: 'button', class: 'icon-btn', title: '복제', 'aria-label': '작품 복제', html: ICON.copy, onclick: function () {
            var c = normalize(clone(p)); c.id = uid('p'); c.sample = false; c.title = (p.title.trim() || '제목 없는 작품') + ' 복사'; c.updatedAt = Date.now();
            close(); addProject(c); toast('복제했어요');
          } }),
          h('button', { type: 'button', class: 'icon-btn', title: '지우기', 'aria-label': '작품 지우기', html: ICON.x, onclick: async function () {
            close();
            if (!await confirmBox('작품 지우기', '"' + (p.title.trim() || '제목 없는 작품') + '"을(를) 이 기기에서 지울까요? 백업 파일이 없으면 되돌릴 수 없어요.', '지우기', true)) return;
            projects.splice(projects.indexOf(p), 1);
            try { await Store.remove(p.id); } catch (e) { }
            if (!projects.length) projects.push(newProject());
            openProject(p === cur ? projects[0].id : cur.id);
            toast('지웠어요');
          } }));
      });
      return [
        rows,
        h('button', { type: 'button', class: 'btn btn-main', text: '+ 새 작품 만들기', onclick: function () { close(); addProject(newProject(), 'work'); } }),
        h('p', { class: 'hint', text: '예시 작품은 이 도구를 시험하려고 지어낸 이야기와 임시 그림이에요. 구조를 참고하거나 복제해서 고쳐 쓰세요.' }),
        h('div', { class: 'btns' }, window.TASTE_SAMPLES.map(function (make, i) {
          var s = make();
          return h('button', { type: 'button', class: 'btn btn-sm', text: '예시 ' + (i + 1) + ' 다시 꺼내기', title: s.title, onclick: function () { close(); addProject(normalize(s)); toast('예시 "' + s.title + '"을(를) 꺼냈어요'); } });
        }))
      ];
    });
  }

  /* ================= 시작 ================= */
  async function start(hot) {
    hot = hot || {};
    await Store.init();
    var saved = await Store.load();
    var list = (saved.list || []).map(normalize);
    var order = (saved.meta && saved.meta.order) || [];
    list.sort(function (a, b) {
      var ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib) || b.updatedAt - a.updatedAt;
    });
    projects = list;
    setTone((saved.meta && saved.meta.tone) || 'light');
    if (!projects.length) {
      projects = window.TASTE_SAMPLES.map(function (make) { return normalize(make()); });
      for (var i = 0; i < projects.length; i++) { try { await Store.saveProject(projects[i]); } catch (e) { } }
    }
    if (hot.tab && /^(work|scenes|preview|export)$/.test(hot.tab)) ui.tab = hot.tab;
    openProject(hot.pid || (saved.meta && saved.meta.current) || projects[0].id);
    if (hot.open && cur.scenes.some(function (s) { return s.id === hot.open; })) { ui.open = hot.open; if (ui.tab === 'scenes') renderEdit(); }
    setSaveStat(Store.mode() === 'memory' ? '이 화면에서는 자동 저장이 안 돼요' : '자동 저장 켜짐', Store.mode() === 'memory');
  }

  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
    b.addEventListener('click', function () { setTab(b.dataset.tab); });
  });
  $('projBtn').addEventListener('click', projectSheet);
  $('pvRestart').addEventListener('click', function () { mountPreview(); });
  $('pvFrom').addEventListener('change', function (e) { pv.from = e.target.value; mountPreview(); });
  var wasWide = isWide();
  window.addEventListener('resize', function () {
    var w = isWide(); if (w === wasWide) return; wasWide = w;
    if (w) { if (ui.tab === 'preview') setTab('scenes'); mountPreview(); }
  });

  /* claude.ai 가 새 판으로 화면을 다시 띄울 때: 작품 내용은 자동 저장에서 되살리고, 보던 자리만 넘겨받습니다 */
  var hotApi = window.claude && window.claude.hot;
  if (hotApi && hotApi.snapshot) try { hotApi.snapshot(function () { return { pid: cur && cur.id, tab: ui.tab, open: ui.open }; }); } catch (e) { }
  if (hotApi && hotApi.ready) hotApi.ready(function (d) { start(d || {}); });
  else start((hotApi && hotApi.data) || {});

  /* 시험과 점검에 쓰는 손잡이 */
  window.TasteMaker = { validate: validate, estimate: estimate, buildZip: buildZip, current: function () { return cur; }, projects: function () { return projects; }, open: openProject, flush: flush };
})();
