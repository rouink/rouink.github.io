/* 크랙 본부 — 도구마다 작품 정보를 넣어 주고(seed), 결과를 받아 오는(take) 연결부.
   seed: 도구를 열기 직전에 본부의 작품 정보를 도구의 저장 칸에 써 준다.
   take: 도구가 저장해 둔 결과를 읽어 본부 작품에 반영할 것을 고른다.
   pull: 모든 작품이 한 방을 쓰는 도구(작업실·연구소)에서 바뀐 것을 본부로 가져온다. */
(function (G) {
'use strict';
const HQ = G.HQ, { room, J, uid, str, fmt } = HQ;
const firstName = w => str(w.chars).split(/[,，\n]/).map(x => x.trim()).filter(Boolean)[0] || '';
const nm = w => w.title || '제목 없는 작품';
const paras = t => str(t).split(/\n\s*\n|\n/).map(x => x.trim()).filter(Boolean);
const capOf = (kind, key, d) => { const c = HQ.cap(HQ.limit(kind, key)); return Number.isFinite(c) ? c : d; };
const item = (k, label, val, was, def) => ({ k, label, val, def: def !== false, note: `${fmt(str(was).length)}자 → ${fmt(str(val).length)}자` });
/* 도구에 넣어 준 글을 사용자가 도구 안에서 고치지 않았다면, 본부에서 글이 바뀌었을 때 따라 바꿔도 안전하다. 넣어 준 글의 지문을 적어 둔다 */
const hash = t => { let h = 5381; t = str(t); for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.length + ':' + h.toString(36); };
const mark = (w, tool, key, val) => { (w.sync[tool] = w.sync[tool] || {})[key] = hash(val); };
const untouched = (w, tool, key, cur) => (w.sync[tool] || {})[key] === hash(cur);
const diff = (w, k, label, val, def) => str(val).trim() && str(val) !== str(w[k]) ? [item(k, label, val, w[k], def)] : [];

/* ───── 크랙 작업실 (한 방) ───── */
const studio = {
  sid: w => w.links.studio || ('w-' + w.id),
  open() { const r = room('studio'), c = r.json('crack:local', {}) || {}; return { r, docs: c.docs || {}, pend: c.pend || {} }; },
  write(s) { s.r.set('crack:local', { docs: s.docs, pend: s.pend }); s.r.set('crack:last', 'local'); },
  recs(docs, sid) { const o = {}; for (const d of Object.values(docs)) if (d && d.k === 'r' && d.w === sid) for (const day in d.days || {}) if (d.days[day]) o[d.m + '-' + day] = d.days[day]; return o; },
  sig: r => r ? ['v', 'c', 'l', 'p'].map(k => Number.isFinite(r[k]) ? r[k] : '').join('|') : '|||',
  /* 본부와 작업실 가운데 어느 쪽이 나중에 바뀌었는지: 마지막으로 맞춘 값(지문)과 다른 쪽이 바뀐 쪽이다. 작업실이 그대로면 본부 값을 지킨다 */
  seed(cur) {
    this.pull(); const s = this.open();
    for (const w of HQ.works()) {
      const id = this.sid(w), d = s.docs[id] || { k: 'w', t: w.at };
      Object.assign(d, { k: 'w', name: nm(w), chars: w.chars, keep: w.keep, goal: w.goal || 100, prompt: w.prompt, profile: w.profile, first: w.first, hqk: w.kind }); delete d.x;
      s.docs[id] = d; w.links.studio = id;
      for (const [k, v] of Object.entries({ title: d.name, chars: d.chars, keep: d.keep, prompt: d.prompt, profile: d.profile, first: d.first, goal: d.goal })) mark(w, 'studio', k, v);
      w.sync.sp = {};
      for (const k in s.docs) if (s.docs[k] && s.docs[k].k === 'r' && s.docs[k].w === id) delete s.docs[k];
      for (const date of HQ.perfDates(w)) {
        const p = w.perf[date]; if (!['v', 'c', 'l', 'p'].some(k => p[k] != null)) continue;
        const m = date.slice(0, 7), rid = 'r-' + id + '-' + m, rd = s.docs[rid] || (s.docs[rid] = { k: 'r', w: id, m, days: {} });
        rd.days[date.slice(8)] = { v: p.v ?? null, c: p.c ?? null, l: p.l ?? null, p: p.p ?? null };
        w.sync.sp[date] = this.sig(rd.days[date.slice(8)]);
      }
    }
    this.write(s);
    if (cur) { const ui = s.r.json('crack:ui', {}) || {}; ui.work = this.sid(cur); s.r.set('crack:ui', ui); }
    HQ.save(true);
    return cur ? `「${nm(cur)}」${HQ.jo(nm(cur), '을', '를')} 열었습니다. 여기서 고친 글과 성과는 본부에 바로 반영됩니다.` : '본부의 작품이 모두 들어 있습니다.';
  },
  pull() {
    const s = this.open(); let ch = false;
    for (const [id, d] of Object.entries(s.docs)) {
      if (!d || d.k !== 'w' || d.x) continue;   // 작업실 휴지통에 있는 작품은 건드리지 않는다
      let w = HQ.works().find(x => x.links.studio === id);
      if (!w && str(d.name).trim()) { w = HQ.works().find(x => !x.links.studio && x.title === d.name); if (w) { w.links.studio = id; ch = true; } }
      if (!w) { if (!str(d.name).trim()) continue; w = HQ.fixWork(HQ.blankWork({ title: d.name, kind: d.hqk === 's' ? 's' : 'c' })); w.links.studio = id; HQ.data.works.unshift(w); ch = true; }
      const fresh = !w.sync.studio, map = { title: d.name, chars: d.chars, keep: d.keep, prompt: d.prompt, profile: d.profile, first: d.first };
      for (const k in map) if (map[k] != null && str(map[k]) !== str(w[k]) && (fresh ? !str(w[k]).trim() || k === 'title' : !untouched(w, 'studio', k, map[k]))) { w[k] = str(map[k]); mark(w, 'studio', k, map[k]); ch = true; }
      if (d.goal > 0 && d.goal !== w.goal && (fresh || !untouched(w, 'studio', 'goal', d.goal))) { w.goal = d.goal; mark(w, 'studio', 'goal', d.goal); ch = true; }
      if (fresh) for (const k in map) mark(w, 'studio', k, map[k] == null ? '' : map[k]);
      w.sync.sp = w.sync.sp || {};
      const rec = this.recs(s.docs, id), dates = new Set([...Object.keys(rec), ...Object.keys(w.sync.sp)]);
      for (const date of dates) {
        const sv = this.sig(rec[date]), last = w.sync.sp[date] ?? '|||'; if (sv === last) continue;   // 작업실 쪽이 그대로면 건드리지 않는다
        const a = rec[date] || {}, val = {}; for (const k of ['v', 'c', 'l', 'p']) val[k] = Number.isFinite(a[k]) ? a[k] : null;
        HQ.perfSet(w, date, val); if (sv === '|||') delete w.sync.sp[date]; else w.sync.sp[date] = sv; ch = true;
      }
      if (ch) w.up = Date.now();
    }
    if (ch) HQ.save();
    return ch;
  },
  current() { const s = this.open(), ui = s.r.json('crack:ui', {}) || {}; return HQ.works().find(w => w.links.studio === ui.work) || null; },
  forget(w) { const s = this.open(), id = this.sid(w); for (const k in s.docs) { const d = s.docs[k]; if (k === id || (d && (d.w === id))) delete s.docs[k]; } this.write(s); },
  take() { this.pull(); return { items: [], note: '작업실에서 고친 글과 성과는 이미 본부에 들어 있습니다.' }; },
};

/* ───── 캐릭터 붕괴 시험기 (작품마다 방) ───── */
const BK = ['tone', 'nature', 'canon', 'relation', 'puppet'];
const breaker = {
  docs(r) { const o = {}; r.keys().forEach(k => { if (!k.startsWith('cbt:')) return; const m = r.json(k), b = m && J(m.body, null); if (b) o[k.slice(4)] = b; }); return o; },
  put(r, id, body) { r.set('cbt:' + id, { at: Date.now(), body: JSON.stringify(body) }); },
  toDocs(c) {   // 도구 안의 저장 방식과 같은 모양
    const d = {}, { rounds, ...head } = c; d[c.id] = { kind: 'char', ...head, order: rounds.map(x => x.id) };
    for (const x of rounds) { d[`${c.id}~${x.id}`] = { kind: 'round', cid: c.id, rid: x.id, prompt: x.prompt, fixes: x.fixes || {}, ...(x.cut !== undefined ? { cut: x.cut } : {}) };
      for (let p = 0; p < 3; p++) { const a = {}; for (let i = p * 10 + 1; i <= p * 10 + 10; i++) if (x.ans && x.ans['t' + i]) a['t' + i] = x.ans['t' + i]; if (Object.keys(a).length) d[`${c.id}~${x.id}~${p}`] = { kind: 'ans', cid: c.id, rid: x.id, ans: a }; } }
    return d;
  },
  rounds(docs, cid) { const h = docs[cid]; return (h.order || []).map(rid => { const x = docs[`${cid}~${rid}`] || {}, ans = {}; for (let p = 0; p < 3; p++) Object.assign(ans, (docs[`${cid}~${rid}~${p}`] || {}).ans); return { id: rid, prompt: str(x.prompt), cut: x.cut, fixes: x.fixes || {}, ans }; }); },
  tally(x) { const by = {}; let O = 0, X = 0; BK.forEach(k => by[k] = { O: 0, X: 0 }); for (const a of Object.values(x.ans)) for (const k of BK) { const v = a && a.marks && a.marks[k] && a.marks[k].v; if (v === 'O' || v === 'X') { by[k][v]++; v === 'O' ? O++ : X++; } } return { by, O, X, pct: O + X ? Math.round(O / (O + X) * 100) : null }; },
  fixed(x) { const body = x.cut ?? x.prompt, t = this.tally(x), bad = BK.filter(k => t.by[k].X).sort((a, b) => t.by[b].X - t.by[a].X), add = bad.map(k => x.fixes[k]).filter(f => f && f.on !== false && str(f.text).trim()).map(f => f.text.trim()).filter(f => !(f.length >= 12 && body.includes(f))); return [body.trim(), ...add].filter(Boolean).join('\n'); },
  seed(w) {
    const r = room('breaker', w.id), docs = this.docs(r); let cid = w.links.breaker, msg;
    const limit = (HQ.limit('c', 'prompt') || {}).max ? (HQ.limit('c', 'prompt').under ? HQ.limit('c', 'prompt').max : HQ.limit('c', 'prompt').max + 1) : 2000;
    if (!cid || !docs[cid] || docs[cid].kind !== 'char') {
      cid = 'hq' + w.id; const rid = 'r1';
      this.put(r, cid, { kind: 'char', id: cid, name: firstName(w) || nm(w), limit, fields: {}, tests: [], ex: false, order: [rid] });
      this.put(r, cid + '~' + rid, { kind: 'round', cid, rid, prompt: w.prompt, fixes: {} });
      r.set('cbt-view', { cur: cid, round: rid, test: 't1' });
      w.links.breaker = cid; HQ.save(true);
      msg = w.prompt.trim() ? `본부의 프롬프트 ${fmt(w.prompt.length)}자를 넣었습니다.` : '아직 본부에 프롬프트가 없습니다. 작업실에서 먼저 쓰면 여기로 넘어옵니다.';
    } else {
      const h = docs[cid], rid = (h.order || []).at(-1), rd = docs[cid + '~' + rid] || {}, used = [0, 1, 2].some(p => docs[`${cid}~${rid}~${p}`]);
      if (h.limit !== limit) { h.limit = limit; this.put(r, cid, h); }   // 기준표가 바뀌면 한도도 따라간다
      if (w.prompt.trim() && str(rd.prompt) !== w.prompt) {
        if (!used) { this.put(r, cid + '~' + rid, Object.assign({ kind: 'round', cid, rid, fixes: {} }, rd, { prompt: w.prompt })); msg = `본부에서 바뀐 프롬프트 ${fmt(w.prompt.length)}자로 바꿔 넣었습니다.`; }
        else {
          const x = this.rounds(docs, cid).at(-1);
          if (x && this.fixed(x) === w.prompt.trim()) { /* 이 도구에서 받아 간 글 그대로 */ }
          else if (x && x.cut === w.prompt) { /* 이미 넣어 둠 */ }
          else if (x && (x.cut === undefined || untouched(w, 'breaker', 'cut', x.cut))) { this.put(r, cid + '~' + rid, Object.assign({}, rd, { cut: w.prompt })); mark(w, 'breaker', 'cut', w.prompt); HQ.save(true); msg = '본부에서 바뀐 프롬프트를 다음 차수에 쓸 글로 넣었습니다. 지난 시험 기록은 그대로입니다.'; }
          else msg = '시험 기록이 있는 차수라 프롬프트는 그대로 두었습니다. 새 글로 시험하려면 수정 화면에서 다음 차수를 시작하세요.';
        }
      }
      const v = r.json('cbt-view', {}) || {}; if (v.cur !== cid) r.set('cbt-view', { cur: cid, round: rid, test: 't1' });
    }
    return msg;
  },
  take(w, win) {
    try { const T = win && win.__t; if (T) { const c = T.char(), x = c && c.rounds.at(-1); if (x) T.broken(x).forEach(k => T.ensureFix(c, x, k)); T.flush(); } } catch (e) { }   // 수정 화면에서 켜 둔 수정 문장까지 저장시킨 뒤 읽는다
    const r = room('breaker', w.id), docs = this.docs(r), cid = w.links.breaker; if (!cid || !docs[cid]) return { items: [] };
    const rs = this.rounds(docs, cid); if (!rs.length) return { items: [] };
    const last = rs.at(-1), scored = [...rs].reverse().find(x => this.tally(x).pct != null), fixed = this.fixed(last), out = { items: diff(w, 'prompt', '프롬프트 (시험하며 고친 글)', fixed) };
    if (scored) { const t = this.tally(scored); out.tool = { pct: t.pct, x: t.X, round: rs.indexOf(scored) + 1, at: Date.now() }; out.note = `${rs.indexOf(scored) + 1}차 점수 ${t.pct}점, 무너진 곳 ${t.X}개`; }
    else out.note = '아직 채점한 답변이 없습니다.';
    return out;
  },
  importList: j => j.chars.map(c => ({ name: c.name || '이름 없는 캐릭터', raw: c })),
  importOne(w, c) { const r = room('breaker', w.id); if (!/^[a-z0-9]{1,40}$/.test(c.id || '')) c.id = uid(); (c.rounds || []).forEach((x, i) => { if (!/^[a-z0-9]{1,40}$/.test(x.id || '')) x.id = 'r' + (i + 1); }); if (!(c.rounds || []).length) c.rounds = [{ id: 'r1', prompt: '', fixes: {}, ans: {} }];
    const d = this.toDocs(c); for (const id in d) this.put(r, id, d[id]); r.set('cbt-view', { cur: c.id, round: c.rounds.at(-1).id, test: 't1' }); w.links.breaker = c.id; },
  newWork: c => ({ title: c.name || '', chars: c.name || '', kind: 'c', prompt: str(((c.rounds || []).at(-1) || {}).prompt) }),
};

/* ───── 가상 유저 시험장 (작품마다 방) ───── */
const UK = 'crack-vut-v1';
const users = {
  intro: w => [w.one, w.detail].map(x => str(x).trim()).filter(Boolean).join('\n'),
  split(w, text) { const ls = str(text).split('\n'), i = ls.findIndex(x => x.trim()); if (i < 0) return { one: '', detail: '' }; const rest = ls.slice(i + 1).join('\n').trim(); return rest || str(w.one).trim() ? { one: ls[i].trim(), detail: rest } : { one: w.one, detail: ls[i].trim() }; },
  seed(w) {
    const r = room('users', w.id), S = r.json(UK, null) || { v: 1, cur: null, ver: 'a', works: [] }; S.works = (S.works || []).filter(x => x && x.id);
    let x = S.works.find(y => y.id === w.links.users), msg; const a = { title: w.title, intro: this.intro(w), scene: w.first };
    if (!x) { x = { id: 'w' + w.id, at: Date.now(), a, b: { title: '', intro: '', scene: '' }, ra: null, rb: null }; S.works.push(x); w.links.users = x.id; HQ.save(true); msg = '본부의 제목·소개·첫 장면을 원래 안에 넣었습니다.'; }
    else if (!x.ra && (a.intro || a.scene) && JSON.stringify(x.a) !== JSON.stringify(a)) { x.a = a; x.at = Date.now(); msg = '본부에서 바뀐 글을 원래 안에 다시 넣었습니다.'; }
    S.cur = x.id; r.set(UK, S); return msg;
  },
  take(w) {
    const r = room('users', w.id), S = r.json(UK, null), x = S && (S.works || []).find(y => y.id === w.links.users); if (!x) return { items: [] };
    const taps = R => R && Array.isArray(R.users) ? R.users.filter(u => u.tap).length : null, ta = taps(x.ra), tb = taps(x.rb);
    const useB = x.rb && tb >= (ta ?? 0) && (x.b.title || x.b.intro || x.b.scene), v = useB ? x.b : x.a, sp = this.split(w, v.intro), items = [];
    if (v.intro.trim() || v.scene.trim() || v.title.trim()) items.push(...diff(w, 'title', '제목', v.title), ...diff(w, 'one', '한줄소개 (소개 글 첫 줄)', sp.one), ...diff(w, 'detail', '상세 설명 (소개 글 나머지)', sp.detail), ...diff(w, 'first', w.kind === 's' ? '시작 상황' : '첫 장면', v.scene));
    const out = { items }; const n = (x.ra ? x.ra.users.length : 0) || (x.rb ? x.rb.users.length : 0);
    if (n) { out.tool = { n, a: ta, b: tb, at: Date.now() }; out.note = `누르겠다는 유저: 원래 안 ${ta ?? '–'}명` + (tb != null ? `, 고친 안 ${tb}명` : '') + (items.length ? (useB ? ' · 고친 안의 글을 가져옵니다' : ' · 원래 안의 글을 가져옵니다') : ''); }
    else out.note = '아직 반응을 받지 않았습니다.';
    return out;
  },
  importList: j => j.works.map(x => ({ name: (x.a && x.a.title) || '제목 없는 작품', raw: x })),
  importOne(w, x) { const r = room('users', w.id), S = r.json(UK, null) || { v: 1, cur: null, ver: 'a', works: [] }; x = Object.assign({ at: Date.now(), ra: x.ra || null, rb: x.rb || null }, x); S.works = (S.works || []).filter(y => y.id !== x.id); S.works.push(x); S.cur = x.id; r.set(UK, S); w.links.users = x.id; },
  newWork: x => ({ title: (x.a && x.a.title) || '', detail: (x.a && x.a.intro) || '', first: (x.a && x.a.scene) || '' }),
};

/* ───── 원소스 변환기 (작품마다 방) ───── */
const EXMAP = { '': '', none: 'none', only: 'only', orig: 'original' }, EXBACK = { '': '', none: 'none', only: 'only', original: 'orig' };
const convert = {
  seed(w) {
    const r = room('convert', w.id); let id = w.links.convert, x = id && r.json('onesource.w.' + id, null), msg;
    const it = (cat, text, o) => Object.assign({ id: uid(), cat, title: '', text: str(text), pri: ['char', 'tone', 'rule', 'first'].includes(cat) ? 'must' : 'mid', keys: '', storyOnly: false }, o);
    if (!x) {
      id = w.id;
      const items = w.kind === 's'
        ? [it('world', w.prompt, { id: 'hqprompt', title: '커스텀 프롬프트' }), it('world', w.lore, { id: 'hqlore', title: '설정 원문' }), it('char', ''), it('tone', ''), it('rel', ''), it('rule', ''), it('first', w.first, { id: 'hqfirst' }), it('talk', '')]
        : [it('world', ''), it('char', w.prompt, { id: 'hqprompt', title: '프롬프트 원문' }), it('tone', ''), it('rel', ''), it('rule', ''), it('first', w.first, { id: 'hqfirst' }), it('talk', w.lines, { id: 'hqlines' })];
      items.forEach(i => { if (i.id.startsWith('hq')) mark(w, 'convert', i.id, i.text); });
      x = { id, name: nm(w), char: firstName(w), user: '', ex: EXMAP[w.excl], items, adj: {}, qs: [], at: Date.now() };
      w.links.convert = id; HQ.save(true); msg = '본부의 글을 원본 칸에 넣었습니다. 분류는 여기서 나눠 주세요.';
    } else {
      x.ex = EXMAP[w.excl]; x.name = nm(w); const up = [];
      for (const [iid, k, label] of [['hqprompt', 'prompt', '프롬프트'], ['hqfirst', 'first', w.kind === 's' ? '시작 상황' : '첫 장면'], ['hqlines', 'lines', '예시 대사'], ['hqlore', 'lore', '설정 원문']]) {
        const i = (x.items || []).find(y => y.id === iid); if (!i || i.text === w[k] || !untouched(w, 'convert', iid, i.text)) continue;
        i.text = w[k]; mark(w, 'convert', iid, i.text); up.push(label);
      }
      if (up.length) { x.at = Date.now(); HQ.save(true); msg = `본부에서 바뀐 ${up.join(', ')}${HQ.jo(up.at(-1), '을', '를')} 원본 칸에 다시 넣었습니다.`; }
    }
    r.set('onesource.w.' + id, x);
    const ui = r.json('onesource.ui', {}) || {}; if (ui.cur !== id || !ui.pid) { ui.cur = id; ui.pid = w.kind === 's' ? 'crack-story' : 'crack-char'; } r.set('onesource.ui', ui);
    if (HQ.isLocked(w)) msg = (msg ? msg + ' ' : '') + (w.excl ? `${HQ.EXCL[w.excl]} 작품이라 크랙이 아닌 플랫폼 출력은 잠겨 있습니다.` : '독점 여부를 아직 안 정해서 크랙이 아닌 플랫폼 출력은 잠겨 있습니다. 본부에서 정해 주세요.');
    return msg;
  },
  take(w) { const r = room('convert', w.id), x = r.json('onesource.w.' + w.links.convert, null); return x && x.items.some(i => str(i.text).trim()) ? { items: [], tool: { at: Date.now() } } : { items: [] }; },
  importList: j => j.works.map(x => ({ name: x.name || '이름 없는 작품', raw: x })),
  importOne(w, x) { const r = room('convert', w.id); if (!/^[\w-]{1,60}$/.test(x.id || '')) x.id = uid(); r.set('onesource.w.' + x.id, x); const ui = r.json('onesource.ui', {}) || {}; ui.cur = x.id; r.set('onesource.ui', ui); w.links.convert = x.id; if (!w.excl && EXBACK[x.ex]) w.excl = EXBACK[x.ex]; },
  newWork: x => ({ title: x.name || '', chars: x.char || '', excl: EXBACK[x.ex] || '', prompt: (x.items || []).filter(i => i.cat === 'char').map(i => i.text).filter(Boolean).join('\n'), first: (x.items || []).filter(i => i.cat === 'first').map(i => i.text).filter(Boolean).join('\n') }),
};

/* ───── 키워드북 제작기 (작품마다 방, 스챗) ───── */
const KK = 'kwbook.v1';
const keyword = {
  seed(w) {
    const r = room('keyword', w.id), S = r.json(KK, null) || { v: 1, projects: [], settings: {}, tomb: {}, cur: null }; S.projects = S.projects || [];
    let p = S.projects.find(x => x.id === w.links.keyword), msg;
    if (!p) { p = { id: 'hq' + w.id, name: nm(w), updated: Date.now(), synced: 0, sample: false, touched: true, src: w.lore, mainText: '', testText: '', entries: [] }; S.projects.push(p); w.links.keyword = p.id; HQ.save(true); msg = w.lore.trim() ? `본부의 설정 원문 ${fmt(w.lore.length)}자를 넣었습니다. "나누기"를 누르면 항목으로 갈라집니다.` : '본부에 설정 원문이 아직 없습니다. 여기에 붙여 넣으면 본부에도 반영할 수 있습니다.'; }
    else { p.name = nm(w); if (!(p.entries || []).length && w.lore.trim() && p.src !== w.lore) { p.src = w.lore; p.updated = Date.now(); msg = '본부에서 바뀐 설정 원문을 다시 넣었습니다.'; } }
    S.cur = p.id; S.settings = S.settings || {}; S.settings.limits = Object.assign({}, S.settings.limits, { maxChars: capOf('s', 'key', 400) });
    r.set(KK, S); return msg;
  },
  take(w) {
    const r = room('keyword', w.id), S = r.json(KK, null), p = S && (S.projects || []).find(x => x.id === w.links.keyword); if (!p) return { items: [] };
    const max = capOf('s', 'key', 400), book = (p.entries || []).filter(e => !e.main), tests = str(p.testText).split('\n').filter(x => x.trim()).length, o = { items: diff(w, 'lore', '설정 원문', p.src) };
    if (book.length) { const ov = book.filter(e => str(e.text).length > max).length; o.tool = { n: book.length, over: ov, tests, at: Date.now() }; o.patch = { kb: (p.entries || []).map(e => ({ title: e.title, kws: e.kws || [], text: e.text, main: !!e.main })) }; o.note = `키워드북 ${book.length}항목` + (ov ? `, ${ov}개가 ${fmt(max)}자를 넘음` : '') + (tests ? `, 시험 대사 ${tests}줄` : ', 시험 대사는 아직 없음'); }
    else o.note = '아직 나눈 항목이 없습니다.';
    return o;
  },
  importList: j => j.projects.map(p => ({ name: p.name || '이름 없는 작품', raw: p, extra: j.settings })),
  importOne(w, p, settings) { const r = room('keyword', w.id), S = r.json(KK, null) || { v: 1, projects: [], settings: settings || {}, tomb: {}, cur: null }; p.sample = false; p.touched = true; S.projects = (S.projects || []).filter(x => x.id !== p.id); S.projects.push(p); S.cur = p.id; r.set(KK, S); w.links.keyword = p.id; },
  newWork: p => ({ title: p.name || '', lore: p.src || '', kind: 's' }),
};

/* ───── 분기 지도 (작품마다 방, 스챗) ───── */
const branch = {
  seed(w) {
    const r = room('branch', w.id); let id = w.links.branch, p = id && r.json('bunki:p:' + id, null), msg;
    if (!p) {
      id = 'p' + w.id; const sid = 's' + uid();
      p = { v: 1, id, title: nm(w), char: firstName(w), user: '', intro: w.first, minScenes: 3, start: sid, swap: true, found: [], updated: Date.now(),
        stats: [{ id: 'love', name: '호감도', min: 0, max: 100, init: 0, bands: [{ name: '낯섦', from: 0, text: '' }, { name: '관심', from: 25, text: '' }, { name: '호감', from: 50, text: '' }, { name: '애정', from: 75, text: '' }] }],
        cards: [{ id: sid, type: 'scene', x: 0, y: 0, title: '시작 장면', text: '', keys: '', out: [] }] };
      r.set('bunki:p:' + id, p); w.links.branch = id; mark(w, 'branch', 'intro', p.intro); HQ.save(true); msg = w.first.trim() ? `본부의 시작 상황 ${fmt(w.first.length)}자를 소개 글에 넣었습니다.` : '새 지도를 만들었습니다.';
    } else { let ch = false; if (p.title !== nm(w)) { p.title = nm(w); ch = true; } if (w.first.trim() && p.intro !== w.first && (!str(p.intro).trim() || untouched(w, 'branch', 'intro', p.intro))) { p.intro = w.first; mark(w, 'branch', 'intro', p.intro); HQ.save(true); ch = true; msg = '본부에서 바뀐 시작 상황을 소개 글에 다시 넣었습니다.'; } if (ch) { p.updated = Date.now(); r.set('bunki:p:' + id, p); } }
    const ui = r.json('bunki:ui', {}) || {}; if (ui.cur !== id) { ui.cur = id; ui.sel = null; ui.view = null; r.set('bunki:ui', ui); }
    return msg;
  },
  take(w) {
    const r = room('branch', w.id), p = r.json('bunki:p:' + w.links.branch, null); if (!p) return { items: [] };
    const n = t => (p.cards || []).filter(c => c.type === t).length, o = { items: diff(w, 'first', '시작 상황 (분기 지도의 소개 글)', p.intro) };
    o.tool = { scenes: n('scene'), ends: n('end'), found: (p.found || []).length, at: Date.now() };
    o.note = `장면 ${n('scene')}개, 엔딩 ${n('end')}개` + ((p.found || []).length ? `, 직접 플레이로 본 엔딩 ${(p.found || []).length}개` : '');
    return o;
  },
  importList: j => j.works.map(p => ({ name: p.title || '제목 없는 작품', raw: p })),
  importOne(w, p) { const r = room('branch', w.id); if (!/^[\w-]{1,40}$/.test(p.id || '')) p.id = 'p' + uid(); r.set('bunki:p:' + p.id, p); const ui = r.json('bunki:ui', {}) || {}; ui.cur = p.id; ui.sel = null; ui.view = null; r.set('bunki:ui', ui); w.links.branch = p.id; },
  newWork: p => ({ title: p.title || '', chars: p.char || '', first: p.intro || '', kind: 's' }),
};

/* ───── 3분 맛보기 제작기 (작품마다 방, 그림이 커서 따로 저장) ───── */
const taste = {
  async seed(w) {
    const name = HQ.idbName('taste', w.id), d = await HQ.idbDump(name), st = d.state || {}; let p = d.projects.find(x => x.id === w.links.taste), msg;
    if (!p) {
      const ls = paras(w.first).slice(0, 8).map(t => { const q = /^["“「『](.*?)["”」』]$/.exec(t); return { id: 'l' + uid(), who: q ? 'c' : 'n', text: q ? q[1] : t, expr: '' }; });
      p = { id: 'p' + w.id, title: w.title, charName: firstName(w), tagline: w.one, crackUrl: w.link, updatedAt: Date.now(),
        scenes: [{ id: 's' + uid(), name: '', format: 'messenger', expr: '', bg: '', clock: '', lines: ls.length ? ls : [{ id: 'l' + uid(), who: 'c', text: '', expr: '' }], end: { type: 'next', next: '', choices: [] } }] };
      w.links.taste = p.id; HQ.save(true); msg = '본부의 제목·캐릭터 이름·크랙 주소' + (ls.length ? '와 첫 장면 ' + ls.length + '줄' : '') + '을 넣었습니다.';
    } else { if (!p.crackUrl && w.link) { p.crackUrl = w.link; msg = '본부의 크랙 주소를 넣었습니다.'; } if (!p.title && w.title) p.title = w.title; }
    const order = (st.order || d.projects.map(x => x.id)).filter(x => x !== p.id); order.unshift(p.id);
    await HQ.idbFill(name, { projects: [p], state: Object.assign({}, st, { order, current: p.id, tone: st.tone || 'light' }) });
    return msg;
  },
  async take(w) {
    const d = await HQ.idbDump(HQ.idbName('taste', w.id)), p = d.projects.find(x => x.id === w.links.taste); if (!p) return { items: [] };
    const n = (p.scenes || []).reduce((a, s) => a + (s.lines || []).filter(l => str(l.text).trim()).length, 0);
    return { items: !w.link && p.crackUrl ? [item('link', '크랙 주소', p.crackUrl, '')] : [], tool: n > 1 ? { scenes: (p.scenes || []).length, at: Date.now() } : null, note: `장면 ${(p.scenes || []).length}개, 대사 ${n}줄` };
  },
  importList: j => j.projects.map(p => ({ name: p.title || '제목 없는 작품', raw: p })),
  async importOne(w, p) { if (!p.id) p.id = 'p' + uid(); p.sample = false; const name = HQ.idbName('taste', w.id), d = await HQ.idbDump(name), st = d.state || {}; const order = (st.order || d.projects.map(x => x.id)).filter(x => x !== p.id); order.unshift(p.id); await HQ.idbFill(name, { projects: [p], state: Object.assign({}, st, { order, current: p.id, tone: st.tone || 'light' }) }); w.links.taste = p.id; },
  newWork: p => ({ title: p.title || '', chars: p.charName || '', link: p.crackUrl || '', one: p.tagline || '' }),
};

/* ───── 캐릭터 궁합 테스트 제작기 (한 방: 여러 작품의 캐릭터가 한 테스트에 모인다) ───── */
const MK = 'gunghap-maker-v1';
const match = {
  seed(w) {
    const r = room('match'); if (!w) return;
    const S = r.json(MK, null) || { v: 1, title: '', intro: '', maker: '', siteUrl: '', slug: 'match-test', chars: [], qs: [], qsTouched: false, needsPick: true }; S.chars = S.chars || [];
    const id = w.links.match || ('hq' + w.id); let c = S.chars.find(x => x.id === id), msg;
    if (!c) { if (!firstName(w)) return '본부에 캐릭터 이름이 없어서 넣지 않았습니다.'; if (S.chars.length >= 12) return '캐릭터가 12명이라 더 넣지 못했습니다.'; c = { id, name: firstName(w), tagline: str(w.one), reason: '', line: '', link: w.link, img: '' }; S.chars.push(c); w.links.match = id; HQ.save(true); msg = `「${nm(w)}」의 ${c.name}${HQ.jo(c.name, '을', '를')} 캐릭터 목록에 넣었습니다.`; }
    else if (!c.link && w.link) { c.link = w.link; msg = '본부의 크랙 주소를 넣었습니다.'; }
    r.set(MK, S); return msg;
  },
  take(w) { const S = room('match').json(MK, null); return w && S && (S.chars || []).some(c => c.id === w.links.match) ? { items: [], tool: { at: Date.now() }, note: `궁합 테스트에 캐릭터 ${(S.chars || []).length}명` } : { items: [] }; },
  forget(w) { const r = room('match'), S = r.json(MK, null); if (S && w.links.match) { S.chars = (S.chars || []).filter(c => c.id !== w.links.match); r.set(MK, S); } },
  importAll(j) { const r = room('match'), old = r.get(MK); if (old) r.set(MK + '.before-import', old); r.set(MK, j.state); return `캐릭터 ${(j.state.chars || []).length}명이 든 테스트를 불러왔습니다.`; },
};

/* ───── 신작 소재 실험실 (한 방) ───── */
const IK = 'crack-material-lab-v1';
const STARTER = [{ id: 'w1', title: '이혼 서류를 내민 날, 남편이 처음 붙잡았다', one: '', tags: ['정략결혼', '부부', '붙잡기'], seed: true }, { id: 'w2', title: '나 같은 아줌마가 뭐가 좋다고', one: '', tags: [], seed: true }, { id: 'w3', title: '조직 탈주자 (가제)', one: '', tags: ['조직', '탈주'], seed: true }, { id: 'w4', title: '경호원 (가제)', one: '', tags: ['경호원'], seed: true }, { id: 'w5', title: '톱스타 (가제)', one: '', tags: ['톱스타'], seed: true }];
const ideas = {
  seed() {
    const r = room('ideas'), S = r.json(IK, null) || { v: 1, works: HQ.clone(STARTER) }; S.works = Array.isArray(S.works) ? S.works : [];
    for (const w of HQ.works()) { if (!w.title.trim()) continue; const x = S.works.find(y => y.id === 'hq' + w.id) || S.works.find(y => y.title === w.title); if (x) { x.title = w.title; if (w.one) x.one = w.one; } else S.works.push({ id: 'hq' + w.id, title: w.title, one: w.one, tags: [] }); }
    r.set(IK, S); return '본부의 작품 목록을 "내 작품"에 넣어 두었습니다. 새 소재가 겹치는지 견줄 때 씁니다.';
  },
  pick(win) {   // 지금 보고 있는 소재 카드와 기획서
    const S = (win && win.__lab && win.__lab.state) || room('ideas').json(IK, null); if (!S) return null;
    const card = (S.shelf || []).find(c => c.id === (S.sel || {}).plan) || (S.shelf || []).find(c => c.id === (S.cur || {}).id) || S.cur; if (!card || !card.slots) return null;
    const C = win && win.Core; let text = '', plan = (S.plans || {})[card.id] || null;
    try { if (C) text = C.SLOTS.map(x => C.slotText(card, x.k)).filter(Boolean).join(' / '); } catch (e) { }
    if (!text) text = Object.values(card.slots).map(s => s && (s.text || s.label || '')).filter(Boolean).join(' / ');
    return { card, text, plan, kind: plan && plan.recType === '스토리챗' ? 's' : 'c' };
  },
  take(w, win) {
    const p = this.pick(win); if (!p || !p.text) return { items: [], note: '아직 고른 소재 카드가 없습니다.' };
    const pl = p.plan || {}, base = w || HQ.blankWork(), items = [...diff(base, 'idea', '소재 한 줄', p.text), ...diff(base, 'one', '한줄소개', pl.oneLiner), ...diff(base, 'detail', '상세 설명', pl.detail), ...diff(base, 'first', '첫 장면', pl.firstScene), ...diff(base, 'memo', '기획 메모', pl.memo)];
    return { items, kind: p.kind, note: p.plan ? `소재 카드와 기획서 (실험실 추천: ${pl.recType || '–'})` : '소재 카드만 있습니다. 기획서를 만들면 한줄소개·첫 장면도 함께 넘어옵니다.', canNew: true };
  },
  forget(w) { const r = room('ideas'), S = r.json(IK, null); if (S && S.works) { S.works = S.works.filter(x => x.id !== 'hq' + w.id); r.set(IK, S); } },
  importAll(j) {
    const r = room('ideas'), A = r.json(IK, null), B = j.state; if (!A) { r.set(IK, B); return '소재 실험실 자료를 불러왔습니다.'; }
    const ids = new Set((B.shelf || []).map(c => c.id)); B.shelf = [...(B.shelf || []), ...(A.shelf || []).filter(c => !ids.has(c.id))];
    B.plans = Object.assign({}, A.plans, B.plans); B.duels = Object.assign({}, A.duels, B.duels);
    const ts = new Set((B.works || []).map(x => x.title)); B.works = [...(B.works || []), ...(A.works || []).filter(x => !ts.has(x.title))];
    r.set(IK, B); return `보관함 ${B.shelf.length}개로 합쳤습니다.`;
  },
};

/* ───── 인기작 연구소 (한 방, 안에서 캐챗·스챗이 따로) ───── */
const LK = 'hitlab.v1';
const lab = {
  lid: w => w.links.lab || ('m:hq' + w.id),
  seed() {
    this.pull(); const r = room('lab'), items = r.json(LK, {}) || {}; let ch = false;
    for (const w of HQ.works()) {
      if (!w.title.trim()) continue;
      const id = this.lid(w), old = items[id] && !items[id].del ? items[id] : null, it = Object.assign({ id, checks: {}, pr: [], plan: 1 }, old, { id, k: w.kind, t: w.title, s: w.one || (old && old.s) || '' });
      if (w.pub) { it.pub = w.pub; const res = Object.assign({}, it.res); for (const d of [1, 3, 7, 30]) { const p = w.perf[HQ.addDays(w.pub, d)]; if (p && p.t != null) res['d' + d] = p.t; else delete res['d' + d]; } it.res = res; }
      it.log = HQ.perfDates(w).filter(d => ['t', 'c', 'l'].some(k => w.perf[d][k] != null)).map(d => { const p = w.perf[d], x = { d }; if (p.t != null) x.v = p.t; if (p.c != null) x.cm = p.c; if (p.l != null) x.lk = p.l; return x; }); if (!it.log.length) delete it.log;
      const a = JSON.stringify(Object.assign({}, old, { u: 0 })), b = JSON.stringify(Object.assign({}, it, { u: 0 }));
      if (a !== b) { it.u = Math.max(Date.now(), ((old && old.u) || 0) + 1); items[id] = it; ch = true; }
      if (w.links.lab !== id) { w.links.lab = id; }
      this.marks(w, it);
    }
    if (ch) r.set(LK, items); HQ.save(true);
    return '본부의 작품을 "내 작품"에 넣어 두었습니다. 여기서 "내 작품"에 새로 넣은 것은 본부에도 등록됩니다.';
  },
  vals: it => ({ t: str(it.t), s: str(it.s), k: it.k === 's' ? 's' : 'c', pub: str(it.pub), d1: (it.res || {}).d1 ?? '', d3: (it.res || {}).d3 ?? '', d7: (it.res || {}).d7 ?? '', d30: (it.res || {}).d30 ?? '' }),
  lsig: x => x ? ['v', 'cm', 'lk'].map(k => Number.isFinite(x[k]) ? x[k] : '').join('|') : '||',
  marks(w, it) { const v = this.vals(it); for (const k in v) mark(w, 'lab', k, v[k]); w.sync.ll = {}; (it.log || []).forEach(x => w.sync.ll[x.d] = this.lsig(x)); },
  pull() {
    const items = room('lab').json(LK, {}) || {}; let ch = false;
    for (const it of Object.values(items)) {
      if (!it || !it.id || it.id[0] !== 'm' || it.del) continue;
      let w = HQ.works().find(x => x.links.lab === it.id);
      if (!w && str(it.t).trim()) { w = HQ.works().find(x => !x.links.lab && x.title === it.t); if (w) { w.links.lab = it.id; ch = true; } }   // 같은 제목의 작품이 이미 있으면 새로 만들지 않고 잇는다
      if (!w) { if (!str(it.t).trim()) continue; w = HQ.fixWork(HQ.blankWork({ title: it.t, kind: it.k === 's' ? 's' : 'c', one: str(it.s), idea: str(it.s), memo: str(it.note) })); w.links.lab = it.id; HQ.data.works.unshift(w); ch = true; }
      const v = this.vals(it), fresh = !w.sync.lab, moved = k => fresh || !untouched(w, 'lab', k, v[k]);   // 연구소에서 바뀐 칸만 본부로 가져온다
      if (v.t.trim() && v.t !== w.title && moved('t')) { w.title = v.t; ch = true; }
      if (v.s.trim() && v.s !== w.one && moved('s')) { w.one = v.s; ch = true; }
      if (v.k !== w.kind && moved('k')) { w.kind = v.k; ch = true; }
      if (v.pub && v.pub !== w.pub && moved('pub')) { w.pub = v.pub; ch = true; }
      if (w.pub) for (const d of [1, 3, 7, 30]) { const x = v['d' + d], date = HQ.addDays(w.pub, d); if (x !== '' && ((w.perf[date] || {}).t ?? null) !== x && moved('d' + d)) { HQ.perfSet(w, date, { t: x }); ch = true; } }
      /* 연구소의 날짜별 기록(대화 수·댓글·좋아요): 연구소에서 바뀐 날짜만 가져온다 */
      const rows = {}, last = w.sync.ll || {}; (it.log || []).forEach(x => { if (x && x.d) rows[x.d] = x; });
      for (const d of new Set([...Object.keys(rows), ...Object.keys(last)])) {
        const sg = this.lsig(rows[d]); if (sg === (last[d] ?? '||')) continue; const x = rows[d] || {}, n = k => Number.isFinite(x[k]) ? x[k] : null;
        HQ.perfSet(w, d, { t: n('v'), c: n('cm'), l: n('lk') }); ch = true;
      }
      this.marks(w, it);
    }
    if (ch) HQ.save();
    return ch;
  },
  take() { this.pull(); return { items: [], note: '연구소의 "내 작품"과 성과 기록은 이미 본부에 들어 있습니다.' }; },
  forget(w) { const r = room('lab'), items = r.json(LK, {}) || {}, id = this.lid(w); if (items[id]) { items[id] = { id, del: 1, u: Date.now() }; r.set(LK, items); } },
  importAll(j) { const r = room('lab'), cur = r.json(LK, {}) || {}; let n = 0; for (const [id, it] of Object.entries(j.items)) if (it && (!cur[id] || (it.u || 0) >= (cur[id].u || 0))) { cur[id] = it; n++; } r.set(LK, cur); this.pull(); return `연구소 자료 ${fmt(n)}건을 넣었습니다.`; },
};

const memory = { seed() { }, take() { return { items: [] }; } };

const A = { studio, breaker, users, convert, keyword, branch, taste, match, ideas, lab, memory };
/* 한 방을 쓰는 도구에서 바뀐 것을 본부로 */
function pullAll() { let ch = false; try { ch = studio.pull() || ch; } catch (e) { console.error(e); } try { ch = lab.pull() || ch; } catch (e) { console.error(e); } return ch; }
/* 받아 온 결과를 작품에 반영하고 버전을 남긴다. picked: 반영할 칸 이름들 */
function apply(w, toolId, res, picked) {
  const names = [], patch = Object.assign({}, res.patch);
  (res.items || []).forEach(i => { if (!picked || picked.includes(i.k)) { patch[i.k] = i.val; names.push(i.label.replace(/ \(.*\)$/, '')); } });
  if (names.some(n => n) && HQ.SNAP.some(k => k in patch)) HQ.snap(w, HQ.tool(toolId).short + '에서 받기 전', toolId);
  Object.assign(w, patch); if (res.tool) w.tool[toolId] = res.tool; w.up = Date.now(); HQ.save();
  let v = null; if (HQ.SNAP.some(k => k in patch)) v = HQ.snap(w, HQ.tool(toolId).short + '에서 받음: ' + names.join(', '), toolId);
  return { names, version: v };
}
function forget(w) { for (const k of ['studio', 'lab', 'ideas', 'match']) try { A[k].forget(w); } catch (e) { console.error(e); } }

G.HQAdapt = Object.assign(A, { pullAll, apply, forget, firstName, EXBACK });
})(window);
