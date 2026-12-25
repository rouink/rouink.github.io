/* 인기작 연구소 — 화면과 저장 */
(() => {
'use strict';
const C = window.Core, RP = window.REPORT, $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pc = p => Math.round(p * 100) + '%', clone = v => JSON.parse(JSON.stringify(v)), md = d => String(d || '').slice(5), nf = n => Math.round(n).toLocaleString('ko-KR');
const LS = 'hitlab.v1', LU = 'hitlab.ui', LP = 'hitlab.paste';
let SEED = [], items = {}, ui = { kind: 'c', tab: 'works', sub: 'sum', axis: 'type', aud: '', gap: '', cmp: 'type', q: '', tier: '', snap: '', sort: 'rank', n: 40 };
let db = null, uid = null, sample = null, imgMax = 0, dl = null, ready = false, slow = false, saveNote = '';

/* ───── 저장: 휴대폰에 바로, 계정에는 잠시 뒤. 두 기기에서 고친 것은 칸별로 합침 ───── */
const load = txt => { const o = {}; let j = null; try { j = JSON.parse(txt || '{}'); } catch (e) {} for (const id in j || {}) { const c = C.cleanItem(id, j[id]); if (c) o[id] = c; } return o; };
let lastLS = null; try { lastLS = localStorage.getItem(LS); items = load(lastLS); } catch (e) {}
try { Object.assign(ui, JSON.parse(localStorage.getItem(LU) || '{}')); } catch (e) {}
Object.assign(ui, { q: '', n: 40, snap: 'auto' });
const bucketOf = id => { const p = id[0], n = { w: 32, p: 16, m: 4, i: 4, s: 1 }[p] || 1; let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'b-' + p + (h % n); };
const dirty = new Set(); let writing = false, wt = null, localOK = true, lt = null, clock = 0;
const now = () => clock = Math.max(Date.now(), clock + 1);
const defOf = id => id[0] === 'm' ? RP.mine.find(x => x.id === id) : null;
/* it = 고친 뒤 모습, base = 고치기 전 모습(없으면 지금 저장된 것). 바뀐 칸만 저장됨 */
function put(it, base) { const cur = items[it.id]; items[it.id] = C.applyEdit(cur, base || cur || defOf(it.id) || { id: it.id }, it, now()); cache = null; saveLocal(); dirty.add(bucketOf(it.id)); syncSoon(); return items[it.id]; }
const drop = id => put(Object.assign(clone(items[id] || defOf(id)), { del: 1 }));
const undrop = id => { const c = clone(items[id]); delete c.del; put(c); };
function takeIn(id, raw) { const it = C.cleanItem(id, raw); if (!it) return false; const m = C.mergeItem(items[id], it), ch = !items[id] || C.canon(m) !== C.canon(items[id]); if (ch) { items[id] = m; cache = null; } return ch; }
function saveLocal() { clearTimeout(lt); lt = setTimeout(flushLocal, 150); }
function flushLocal() {
  clearTimeout(lt);
  try { const cur = localStorage.getItem(LS); if (cur !== lastLS && cur) for (const [id, it] of Object.entries(load(cur))) takeIn(id, it); const s = JSON.stringify(items); if (s !== cur) localStorage.setItem(LS, s); lastLS = s; localOK = true; } catch (e) { localOK = false; }
  status();
}
addEventListener('pagehide', flushLocal); document.addEventListener('visibilitychange', () => { if (document.hidden) { flushLocal(); sync(); } });
addEventListener('storage', e => { if (e.key !== LS || !e.newValue) return; let ch = false; for (const [id, it] of Object.entries(load(e.newValue))) ch = takeIn(id, it) || ch; if (ch) refresh(); });
function saveUI() { try { localStorage.setItem(LU, JSON.stringify(ui)); } catch (e) {} }
function syncSoon() { clearTimeout(wt); wt = setTimeout(sync, 900); status(); }
async function sync() {
  if (!db || !uid || !ready || writing || !dirty.size) return;
  writing = true; status(); let failed = null;
  for (const b of [...dirty]) {
    dirty.delete(b); const o = {}; for (const it of Object.values(items)) if (bucketOf(it.id) === b) o[it.id] = it;
    try { await db.collection('data/users/' + uid).doc(b).set({ items: clone(o) }); } catch (e) { dirty.add(b); failed = e; break; }
  }
  writing = false; saveNote = failed ? (failed.code === 'quota_exceeded' ? '계정 공간이 가득 참' : '계정 저장이 밀림') : '';
  status(); if (failed) { if (!/quota_exceeded|invalid_argument/.test(failed.code)) wt = setTimeout(sync, 15000); } else if (dirty.size) syncSoon();
}
function status() {
  const acc = db && uid, bad = !localOK && (!acc || !ready || saveNote);
  $('save').textContent = bad ? '저장 안 됨 · 백업하세요' : acc && !ready ? (slow ? '계정 연결이 느림' : '계정 자료 불러오는 중') : saveNote || (acc ? (dirty.size || writing ? '저장 중' : '저장됨') : '이 기기에 저장됨');
  $('save').className = 'st' + (bad ? ' bad' : '');
}
async function connect() {
  if (!window.claude || !claude.use) { status(); return; }
  claude.use('sample').then(async s => { sample = s; if (s) { const l = await s.limits().catch(() => null); imgMax = l && l.images ? l.images.maxCount || 1 : 0; } refresh(); }).catch(() => {});
  claude.use('downloads').then(d => { dl = d; }).catch(() => {});
  try { const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]); if (!d || !u) return status(); uid = await u.id(); if (!uid) return status(); db = d; } catch (e) { return status(); }
  status(); setTimeout(() => { if (!ready) { slow = true; status(); } }, 10000);
  db.collection('data/users/' + uid).onSnapshot(snap => {
    let ch = false; const seen = {};
    for (const d of snap.docs) { const v = (d.data() || {}).items || {}; for (const id in v) { seen[id] = v[id]; ch = takeIn(id, v[id]) || ch; } }
    if (!snap.metadata.fromCache) { ready = true; for (const it of Object.values(items)) if (!seen[it.id] || C.canon(seen[it.id]) !== C.canon(it)) dirty.add(bucketOf(it.id)); if (dirty.size) syncSoon(); }
    if (ch) { saveLocal(); refresh(); } status();
  }, () => { db = null; saveNote = '계정 연결 끊김'; status(); });
}
/* 밖에서 자료가 들어왔을 때: 적고 있는 중이면 건드리지 않음 */
function refresh() {
  const a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if (!stack.length) { if (!typing) render(); return; }
  const st = S(); if (st.m) { const cur = items[st.m.id]; if (!cur) return; st.m = clone(cur); st.base = clone(cur); if (typing && $('sheet').contains(a)) { for (const e of $('sheet').querySelectorAll('[data-m]')) if (e !== a && e.tagName !== 'SELECT') e.value = st.m[e.dataset.m] || ''; return; } }
  if (!typing) drawSheet();
}

/* ───── 자료 모으기 ───── */
let cache = null;
const alive = id => items[id] && !items[id].del ? items[id] : null;
const cfg = () => { const c = alive('s:main') || {}; return Object.assign({}, c, { hit: c.hit || 30, min: c.min || 10 }); };
function works() {
  if (cache) return cache.works;
  const out = SEED.map(w => { const p = alive('p:' + w.id); if (!p) return w; let obs = w.obs; for (const o of p.obs || []) obs = C.addObs(obs, o); return Object.assign({}, w, { obs, cls: p.cls, hide: p.hide, tier: p.tier || w.tier, tg: p.tg, pub: p.pub, full: p.full, s2: p.s2, own: p.own }); });
  for (const it of Object.values(items)) if (it.id[0] === 'w' && !it.del) out.push(it);
  cache = { works: out, prep: {}, snaps: {}, st: new Map(), by: new Map(out.map(w => [w.id, w])) }; return out;
}
const workOf = id => { works(); return cache.by.get(id); };
function prep(kind, aud) { works(); aud = kind === 'c' ? aud || '' : ''; const k = kind + '|' + aud; return cache.prep[k] = cache.prep[k] || C.prep(cache.works.filter(w => w.k === kind), { hitRank: cfg().hit, aud }); }
function snaps(kind) { works(); return cache.snaps[kind] = cache.snaps[kind] || C.snapshots(cache.works.filter(w => w.k === kind)); }
const eff = m => Object.assign({}, m, { res: C.fromLog(m) });
function mine(kind) { const m = {}; for (const x of RP.mine) m[x.id] = x; for (const it of Object.values(items)) if (it.id[0] === 'm') m[it.id] = it; return Object.values(m).filter(x => !x.del && (!kind || x.k === kind)).map(eff); }
/* 랭킹에 오른 내 작품: 제목이 같고 소개가 어긋나지 않으면 이음 */
const mineOf = w => { works(); if (!cache.mt) { cache.mt = new Map(); for (const m of mine()) if ((m.t || '').trim()) cache.mt.set(m.k + C.tkey(m.t), m); } if (w.own) return getMine(w.own) || null; const m = sameName(w), a = w.s2 || w.s || w.intro || ''; return m && m.s && a && (C.sim(a, m.s) >= 0.3 || C.norm(a) === C.norm(m.s)) ? m : null; };
const sameName = w => { works(); if (!cache.mt) mineOf({ k: '', t: '' }); return cache.mt.get((w.k || w.kind) + C.tkey(w.t || w.title)); };
const ranksOf = m => works().filter(w => w.k === m.k && (w.own === m.id || !w.own && (m.t || '').trim() && C.tkey(w.t) === C.tkey(m.t) && (mineOf(w) || {}).id === m.id));
const lastTalk = m => { const l = (m.log || []).filter(x => x.v != null); return l.length ? l[l.length - 1] : m.now || null; };
const ideas = kind => Object.values(items).filter(x => x.id[0] === 'i' && !x.del && x.k === kind).sort((a, b) => (b.c || 0) - (a.c || 0));
const principles = k => RP.principles[k].map(p => ({ id: p[0], name: p[1] })).concat((cfg()['pr_' + k] || []).map(n => ({ id: 'x-' + n, name: n })));
const badge = k => `<span class="pill ${k}">${C.KIND_SHORT[k]}</span>`;
const early = () => ui.kind === 's' && prep('s').length < C.MIN_SCHAT;
const direct = w => Object.entries(w.cls || {}).filter(([k, v]) => v && v.length && !/^(title|cover|ctext)$/.test(k)).length;
const toClass = (kind, axis) => works().filter(w => w.k === kind && !w.base && !w.hide && (axis ? !C.classify(w)[axis] && !(w.cls && w.cls[axis] === '?') : !w.triedCls && direct(w) < 2));
const earlyBox = () => { const n = prep('s').length; return `<div class="card"><div class="row sp"><h2>아직 판단하기 이름</h2><span class="pill warn">${n}/${C.MIN_SCHAT}편</span></div><div class="meter"><i style="width:${Math.min(100, n / C.MIN_SCHAT * 100)}%"></i></div><p class="sm">스챗 자료가 30편 모이기 전에는 결론을 내지 않습니다.</p><div><button class="btn pri" data-a="capture">캡처를 표로 바꿔 넣기</button></div></div>`; };

/* ───── 작은 조각 ───── */
let tt, tact = null; function toast(s, act, ms) { const t = $('toast'), home = stack.length ? $('sheet') : document.body; if (t.parentNode !== home) home.append(t); t.className = stack.length ? 'insheet' : ''; tact = act || null; t.innerHTML = `<span>${esc(s)}</span>${act ? `<button data-a="tact">${esc(act.l)}</button>` : ''}`; try { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); } catch (e) {} clearTimeout(tt); tt = setTimeout(hideToast, ms || (act ? 6000 : 3000)); }
function hideToast() { clearTimeout(tt); $('toast').textContent = ''; try { $('toast').hidePopover(); } catch (e) {} }
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || '복사했습니다'); return; } catch (e) {}
  const t = document.createElement('textarea'); t.value = text; (stack.length ? $('sheet') : document.body).append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove();
  if (ok) toast(msg || '복사했습니다'); else openSheet('직접 복사하기', () => `<p class="sm">자동 복사가 막혔습니다. 아래 글을 길게 눌러 복사하세요.</p><textarea id="manual" style="min-height:240px">${esc(text)}</textarea>`);
}
const utabs = (list, cur) => `<div class="ut" role="group" aria-label="분석 화면">${list.map(([v, l]) => `<button data-a="sub" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
const pick = (id, label, list, cur) => `<label class="f" for="${id}">${label}<select id="${id}" data-i="${id}">${list.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const sel = (id, opts, cur, blank, attr) => `<select id="${id}" ${attr || ''}><option value="">${esc(blank || '고르지 않음')}</option>${opts.map(o => `<option ${o === cur ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
const chk = (id, label, on, attr) => `<label class="ck" for="${id}"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} ${attr || ''}><span>${label}</span></label>`;
const fileBtn = (id, label, attr, pri) => `<label class="btn filebtn ${pri ? 'pri' : ''}" for="${id}">${label}<input type="file" id="${id}" ${attr}></label>`;
const ERR = { not_granted: 'Claude 사용이 허용되지 않았습니다. 지시문 복사로 하세요.', sampling_disabled: '이 계정에서는 Claude를 부를 수 없습니다. 지시문 복사로 하세요.', rate_limited: '지금은 Claude를 더 부를 수 없습니다. 잠시 뒤 다시 하거나 지시문 복사로 하세요.', refused: 'Claude가 답하지 않은 내용입니다. 글을 바꿔 다시 하세요.', empty_completion: '빈 답이 왔습니다. 다시 해 주세요.', image_rejected: '읽을 수 없는 그림입니다. 다른 캡처를 고르세요.', images_unavailable: '여기서는 캡처를 보낼 수 없습니다. 대화에 올려 주세요.', session_expired: '다시 로그인한 뒤 해 주세요.' };
/* Claude로 바로 하기 / 지시문 복사 / 답 붙여넣기를 한 묶음으로. apply 는 {ok, msg} 를 돌려줌 */
const ASK = {}; let askCtl = null, askFor = '';
function askBox(id, o) {
  ASK[id] = o;
  return `<div class="card" id="ask-${id}"><h3>${esc(o.title)}</h3>${o.desc ? `<p class="sm mut">${esc(o.desc)}</p>` : ''}
  <div class="row">${sample ? `<button class="btn pri" id="askgo-${id}" data-a="ask" data-v="${id}">Claude로 바로</button>` : ''}<button class="btn ${sample ? '' : 'pri'}" data-a="askcopy" data-v="${id}">지시문 복사</button></div>
  <p class="sm" id="askmsg-${id}" role="status"></p>
  <details><summary>받은 답 붙여넣기</summary><textarea id="askin-${id}" aria-label="받은 답" placeholder="다른 대화에서 받은 답을 그대로 붙여넣으세요"></textarea><button class="btn" data-a="askapply" data-v="${id}">답 넣기</button></details></div>`;
}
async function runAsk(id, images) {
  const o = ASK[id]; if (!o || !sample) return; if (askCtl) { askCtl.abort(); return; }
  const say = t => { if ($('askmsg-' + id)) $('askmsg-' + id).textContent = t; }, btn = t => { if ($('askgo-' + id)) $('askgo-' + id).textContent = t; }, label = $('askgo-' + id) ? $('askgo-' + id).textContent : '', ctl = askCtl = new AbortController(); askFor = id;
  btn('멈추기'); say('Claude가 읽는 중입니다. 1분쯤 걸릴 수 있습니다.');
  try { const r = await sample(o.prompt(), Object.assign({ signal: ctl.signal, cache: false }, images ? { images } : {})); if (ctl.signal.aborted) return; say(''); const a = o.apply(r.text || ''); if (!a.ok) say(a.msg); else toast(a.msg + (r.truncated ? '. 답이 길어 뒤가 잘렸습니다' : '')); }
  catch (e) { say(e && e.code === 'cancelled' ? '멈췄습니다.' : ERR[e && e.code] || 'Claude 연결이 끊겼습니다. 다시 하거나 지시문 복사로 하세요.'); }
  finally { if (askCtl === ctl) askCtl = null; btn(label); }
}
/* 지우기는 두 번 눌러야 하고, 되돌릴 수 있음 */
function sure(b, label) { if (b.dataset.arm) return Date.now() - b.dataset.arm > 500; b.dataset.arm = Date.now(); const old = b.textContent; b.textContent = label || '정말 지우기'; b.classList.add('danger'); setTimeout(() => { if (b.isConnected) { b.textContent = old; b.classList.remove('danger'); delete b.dataset.arm; } }, 4000); return false; }

/* ───── 시트(아래에서 올라오는 창). 창 위에 창을 열면 뒤로 돌아올 수 있음 ───── */
let stack = [], opener = null;
const top_ = () => stack[stack.length - 1], S = () => top_().st;
const sigOf = e => !e || e === document.body ? '' : e.id ? '#' + CSS.escape(e.id) : e.dataset && e.dataset.a ? `[data-a="${e.dataset.a}"]` + (e.dataset.v != null ? `[data-v="${CSS.escape(e.dataset.v)}"]` : '') + (e.dataset.c ? `[data-c="${e.dataset.c}"]` : '') : '';
function openSheet(title, fn, st, replace) {
  if (askCtl) askCtl.abort(); if (!stack.length) opener = sigOf(document.activeElement); else if (!replace) { top_().y = $('sheet').scrollTop; top_().sig = sigOf(document.activeElement); }
  if (replace) stack.pop(); stack.push({ title, fn, st: st || {} }); drawSheet(false); if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; $('stitle').focus({ preventScroll: true });
}
/* 다시 그려도 아직 저장하지 않은 칸은 지워지지 않게 옮김 */
const UNSAVED = /^(l-|o-|n-|newpr|askin-|resttext|pd-|pv-b)/;
function drawSheet(same) {
  const t = top_(), d = $('sheet'), box = $('sbox'); if (!t) return; const y = d.scrollTop, keep = same !== false ? [...box.querySelectorAll('input[id],textarea[id]')].filter(e => UNSAVED.test(e.id) && e.type !== 'file').map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value]) : [], sig = d.contains(document.activeElement) ? sigOf(document.activeElement) : '', open = [...d.querySelectorAll('details[id][open]')].map(x => x.id);
  box.innerHTML = `<div class="shead">${stack.length > 1 ? '<button class="gear" data-a="back1" aria-label="앞 창으로">‹ 뒤로</button>' : ''}<h2 id="stitle" tabindex="-1">${esc(t.title)}</h2><button class="gear" data-a="close">닫기</button></div><div class="sbody">${t.fn(t.st)}</div>`;
  for (const [i, v] of keep) { const e = $(i); if (e && box.contains(e)) e.type === 'checkbox' ? e.checked = v : e.value = v; }
  open.forEach(i => { if ($(i)) $(i).open = true; }); d.scrollTop = y; if (sig) { const e = d.querySelector(sig); if (e) e.focus({ preventScroll: true }); }
}
function popSheet() { if (askCtl) askCtl.abort(); if (stack.length < 2) { $('sheet').close(); return; } stack.pop(); const t = top_(); drawSheet(false); $('sheet').scrollTop = t.y || 0; if (t.sig) { const e = $('sheet').querySelector(t.sig); if (e) e.focus({ preventScroll: true }); } }
$('sheet').addEventListener('close', () => { if (askCtl) askCtl.abort(); const ud = $('sheet').dataset.undo && undoAdd; delete $('sheet').dataset.undo; stack = []; $('sbox').innerHTML = ''; document.body.append($('toast')); if ($('toast').textContent) { $('toast').className = ''; try { $('toast').showPopover(); } catch (e) {} } const y = scrollY; render(); scrollTo(0, y); if (opener) { const e = document.querySelector('main ' + opener + ',header ' + opener); if (e) e.focus({ preventScroll: true }); } if (ud) toast('등록했습니다', { l: '되돌리기', f: () => { if (undoAdd) undoAdd(); } }, 20000); });
$('sheet').addEventListener('cancel', e => { if (stack.length > 1) { e.preventDefault(); popSheet(); } });
const closeAll = () => $('sheet').close();

/* ───── 1. 작품 ───── */
const stand = w => { works(); return cache.st.get(w) || (cache.st.set(w, C.standing(w, snaps(w.k))), cache.st.get(w)); };
const dropText = w => { const g = stand(w).gone; return g ? `${md(g.d)} ${g.b}에서 빠짐` : ''; };
const mvBadge = n => n > 0 ? `<span class="up">▲${n}</span>` : n < 0 ? `<span class="dn">▼${-n}</span>` : '<span class="mut">그대로</span>';
function moveText(w) { return C.moves(w).slice(0, 2).map(x => `${mvBadge(x.delta)} <span class="mut">${esc(x.b)} ${x.from}위에서 ${x.to}위</span>`).join('<br>'); }
function workRow(x, o) {
  o = o || {}; const w = x.w || x, l = C.latest(w) || {}, t = C.tier(w, cfg().hit), now_ = stand(w), r = o.r != null ? o.r : now_.r, gone = o.r != null ? '' : dropText(w);
  const st = [l.talks != null && '대화 ' + C.fmt(l.talks), l.cm != null && '댓글 ' + l.cm, l.img != null && '그림 ' + l.img + (l.img === 50 ? '장 이상' : '장'), l.rev != null && '수정 ' + l.rev + '번'].filter(Boolean).join(' · ');
  const mv = o.mv != null ? o.mv : moveText(w);
  return `<button class="work" data-a="work" data-v="${esc(w.id)}"><span class="rk">${r != null ? r : '–'}<small>${o.rl != null ? o.rl : esc(o.b || now_.b || C.TIER[t])}</small></span><span><b>${esc(w.t)}</b>${w.ex ? ' <span class="pill warn">참고 제외</span>' : ''}${w.hide ? ' <span class="pill">분석에서 뺌</span>' : ''}<br><span class="sm">${esc(w.s2 || w.s)}</span>${st ? `<br><span class="xs mut">${st}</span>` : ''}${mv ? `<br><span class="sm">${mv}</span>` : ''}${gone ? `<br><span class="sm dn">${esc(gone)}</span>` : ''}</span></button>`;
}
const snapName = s => `${s.b} ${md(s.d)}`;
const prevSnap = s => C.prevSnap(snaps(ui.kind), s), cnt = a => a ? a.length : '?', holeText = s => !s.full && !s.holes.length && s.n >= 10 ? '같은 순위에 두 작품이 있어 빠진 작품은 말할 수 없습니다.' : !s.full && s.holes.length ? `${s.holes.slice(0, 3).map(h => h[0] === h[1] ? h[0] : h[0] + '~' + h[1]).join(', ')}위${s.holes.length > 3 ? ' 등' : ''}가 없어 빠진 작품은 말할 수 없습니다.` : '';
function snapCard(s, here) {
  const p = prevSnap(s), d = p && C.snapDiff(s, p);
  return `<div class="card"><div class="row sp"><h3>${esc(snapName(s))} <span class="mut sm">${s.n}편</span></h3>${here === true ? '' : `<button class="btn lnk" data-a="snap" data-v="${esc(s.b + '|' + s.d)}">순위 보기</button>`}</div>${d ? `<p class="sm">${C.josa(md(p.d), '과', '와')} 견줘 새로 <b>${cnt(d.fresh)}</b> · 빠짐 <b>${cnt(d.gone)}</b> · 오름 <b>${d.up.length}</b> · 내림 <b>${d.down.length}</b></p>${d.up[0] ? `<p class="xs mut hs">가장 많이 오른 작품: ${esc(d.up[0].w.t)} ▲${d.up[0].delta}</p>` : ''}${!d.gone && holeText(s) ? `<p class="xs mut">${holeText(s)}</p>` : ''}` : '<p class="sm mut">같은 랭킹을 다른 날 다시 넣으면 순위 변화가 나옵니다.</p>'}</div>`;
}
function snapSheet(st) {
  const s = snaps(ui.kind).find(x => x.b + '|' + x.d === st.id); if (!s) return '<p>자료가 없습니다.</p>'; const p = prevSnap(s), d = p && C.snapDiff(s, p), P = p && new Map(p.rows.map(x => [x.w.id, x.r]));
  return `${d ? `<p class="sm">${C.josa(md(p.d), '과', '와')} 견줌: 새로 ${cnt(d.fresh)} · 빠짐 ${cnt(d.gone)} · 오름 ${d.up.length} · 내림 ${d.down.length}</p>` : ''}<div class="panel">${s.rows.map(x => workRow(x.w, { r: x.r, b: s.b, mv: P ? P.has(x.w.id) ? mvBadge(P.get(x.w.id) - x.r) : p.ok >= Math.min(s.depth, p.depth) && x.r <= p.depth ? '<span class="pill good">새로 들어옴</span>' : '' : '' })).join('')}</div>${(!d || !d.gone) && holeText(s) ? `<p class="xs mut">${holeText(s)}</p>` : ''}${d && d.gone && d.gone.length ? `<h3>빠진 작품</h3><div class="panel">${d.gone.map(x => workRow(x.w, { r: x.r, b: md(p.d) + ' 순위', mv: '' })).join('')}</div>` : ''}`;
}
function todo(noCls) {
  const out = [], k = ui.kind, un = noCls ? 0 : toClass(k).length;
  for (const m of mine(k)) for (const d of C.due(m).slice(0, 1)) out.push(`<button class="todo" data-a="due" data-v="${esc(m.id)}" data-d="${d}"><span>‘${esc(m.t)}’ 공개 ${d}일째, 성과 적기</span><b>적기</b></button>`);
  if (un >= 5) out.push(`<button class="todo" data-a="classify"><span>분류 전인 작품 ${un}편</span><b>분류하기</b></button>`);
  return out.length > 1 ? `<section class="card tight"><h3>할 일</h3>${out.join('')}</section>` : out.length ? out[0].replace('class="todo"', 'class="todo card"') : '';
}
function steps(all) {
  if (ui.tip || all.some(w => !w.base)) return '';
  const l = [['capture', '랭킹 캡처를 표로 바꿔 넣기'], ['go-analysis', '무엇이 잘되는지 보기'], ['go-ideas', '빈자리로 신작 소재 만들기'], ['go-mine', '내 작품 고칠 점과 성과 적기']];
  return `<section class="card tight"><div class="row sp"><h3>이렇게 씁니다</h3><button class="btn lnk sm" data-a="tip">그만 보기</button></div>${l.map((x, i) => `<button class="todo" data-a="${x[0]}"><span><b class="no">${i + 1}</b>${x[1]}</span><b>›</b></button>`).join('')}</section>`;
}
function viewWorks() {
  const all = works().filter(w => w.k === ui.kind), own = all.filter(w => !w.base).length, sn = snaps(ui.kind).filter(s => s.n >= 5), few = ui.kind === 's' && all.length < C.MIN_SCHAT;
  let list = all.filter(w => !w.hide || ui.tier === 'hide'), rows = null; if (ui.snap === 'auto') { ui.snap = sn[0] && !ui.aud ? sn[0].b + '|' + sn[0].d : ''; ui.snapAuto = 1; } const cur = ui.snap && !ui.q && !/^(hide|out|na)$/.test(ui.tier) && sn.find(s => s.b + '|' + s.d === ui.snap);
  if (ui.q) { const q = C.norm(ui.q); list = list.filter(w => C.norm([w.t, w.full, w.s, w.s2, (w.tg || []).join(''), (w.ty || []).join('')].join('')).includes(q)); }
  if (ui.tier === 'new') list = list.filter(w => !w.base); else if (ui.tier === 'move') list = list.filter(w => C.moves(w).length); else if (ui.tier === 'hide') list = list.filter(w => w.hide); else if (ui.tier) list = list.filter(w => !w.ex && C.tier(w, cfg().hit) === ui.tier);
  if (cur) { const m = new Map(cur.rows.map(x => [x.w.id, x.r])); list = (ui.tier ? list : all).filter(w => m.has(w.id)).sort((a, b) => m.get(a.id) - m.get(b.id)); const pv = prevSnap(cur), P = pv && new Map(pv.rows.map(x => [x.w.id, x.r])); rows = w => workRow(w, { r: m.get(w.id), rl: P ? P.has(w.id) ? mvBadge(P.get(w.id) - m.get(w.id)) : pv.ok >= Math.min(cur.depth, pv.depth) && m.get(w.id) <= pv.depth ? '<span class="up">새로</span>' : '' : '', mv: '' }); }
  else {
    if (ui.kind === 'c' && ui.aud) list = list.filter(w => (w.obs || []).some(o => (o.b || '').startsWith(ui.aud)));
    const L = new Map(list.map(w => { const s = stand(w); return [w.id, Object.assign({}, C.latest(w), { r: s.r == null ? null : s.gone ? s.r + 1e6 : s.r })]; })), g = (w, k, d) => L.get(w.id)[k] ?? d;
    list.sort(ui.sort === 'talks' ? (a, b) => g(b, 'talks', -1) - g(a, 'talks', -1) : ui.sort === 'cm' ? (a, b) => g(b, 'cm', -1) - g(a, 'cm', -1) : ui.sort === 'new' ? (a, b) => g(b, 'd', '').localeCompare(g(a, 'd', '')) || g(a, 'r', 1e9) - g(b, 'r', 1e9) : (a, b) => g(a, 'r', 1e9) - g(b, 'r', 1e9));
  }
  const boards = [['', ui.kind === 'c' ? '모든 랭킹' : '모두'], ...(ui.kind === 'c' ? [['여성', '여성 전체'], ['남성', '남성 전체']] : []), ...[...new Set(sn.map(s => s.b))].map(b => ['@' + b, b + ' (내가 넣은 것)'])], days = cur ? sn.filter(s => s.b === cur.b) : [];
  return `${steps(all)}${todo()}
  ${few ? `<div class="card"><h2>${all.length ? '스챗 자료를 모으는 중' : '스챗 자료가 아직 없습니다'}</h2><p class="sm">스토리챗 랭킹을 캡처해 표로 바꿔 넣으세요. 30편을 넣고 분류하면 분석이 열립니다.</p><div class="meter"><i style="width:${all.length / 30 * 100}%"></i></div><p class="sm b">${all.length}/30편</p></div>` : ''}
  <div class="g3"><button class="btn ${own ? '' : 'pri'}" data-a="capture">캡처를 표로</button><button class="btn ${own ? 'pri' : ''}" data-a="paste">표 붙여넣기</button><button class="btn" data-a="one">한 편 적기</button></div>
  ${sn.length ? snapCard(cur || sn[0], !!cur) : ''}
  ${all.length ? `<details class="card" id="d-find" ${ui.q || ui.tier || ui.find ? 'open' : ''}><summary>찾기·거르기</summary><label class="f" for="q">작품 찾기<input type="search" id="q" data-i="q" value="${esc(ui.q)}" placeholder="제목, 상황, 태그"></label>
  <div class="g2">${pick('board', '랭킹', boards, cur ? '@' + cur.b : ui.aud)}${days.length > 1 ? pick('day', '날짜', days.map(s => [s.d, `${md(s.d)} (${s.n}편)`]), cur.d) : ''}${pick('tier', '구분', [['', '모두'], ['hit', `상위권 (${cfg().hit}위까지)`], ['mid', '중간'], ['low', '하위권 (71위 아래)'], ['out', '안 뜬 작품'], ['na', '순위 모름'], ['move', '순위가 바뀐 작품'], ['new', '직접 등록'], ['hide', '분석에서 뺀 작품']], ui.tier)}</div></details>
  ${cur && list.length === cur.n ? '' : `<div class="row sp"><p class="sm mut">${cur && list.length === cur.n ? '' : list.length + '편'}${ui.kind === 'c' && !own && !ui.q && !ui.tier && !ui.aud ? ' · 12-23 보고서 자료' : ''}</p>${cur ? '' : `<label class="row sm" for="sort">차례 <select id="sort" data-i="sort" class="mini">${[['rank', '순위'], ['talks', '대화 수'], ['cm', '댓글 수'], ['new', '최근에 본 것']].map(o => `<option value="${o[0]}" ${ui.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`}</div>`}
  ${list.length ? `<div class="panel" id="wl">${list.slice(0, ui.n).map(rows || (w => workRow(w))).join('')}</div>` : '<p class="mut" id="wl">맞는 작품이 없습니다. 찾는 말이나 거르기를 바꿔 보세요.</p>'}
  ${list.length > ui.n ? `<button class="btn" data-a="more">더 보기 (${list.length - ui.n}편 남음)</button>` : ''}` : ''}`;
}
function lineChart(name, a, inv) { // a = [{d, y, l}]
  const W = 320, H = 104, ys = a.map(o => o.y), mx = Math.max(...ys), mn = inv ? 1 : Math.min(0, ...ys), t0 = +new Date(a[0].d), t1 = +new Date(a[a.length - 1].d), n = a.length;
  const P = a.map(o => [24 + (W - 48) * (t1 > t0 ? (new Date(o.d) - t0) / (t1 - t0) : 0), inv ? 24 + (H - 46) * (o.y - mn) / Math.max(1, Math.max(10, mx) - mn) : 24 + (H - 46) * (1 - (o.y - mn) / Math.max(1, mx - mn)), o]);
  return `<div><p class="sm b">${esc(name)}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}: ${a.map(o => md(o.d) + ' ' + o.l).join(', ')}"><line x1="24" x2="${W - 24}" y1="${H - 18}" y2="${H - 18}" stroke="var(--line)"/><polyline points="${P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="2"/>${P.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="var(--ac)" stroke="#fff" stroke-width="2"><title>${esc(p[2].d)} ${esc(p[2].l)}</title></circle>${i === 0 || i === n - 1 ? `<text x="${p[0].toFixed(1)}" y="${(p[1] - 9).toFixed(1)}" font-size="12.5" text-anchor="${i ? 'end' : 'start'}" fill="var(--ink)">${esc(p[2].l)}</text><text x="${p[0].toFixed(1)}" y="${H - 3}" font-size="12" text-anchor="${i ? 'end' : 'start'}" fill="var(--mut)">${esc(md(p[2].d))}</text>` : ''}`).join('')}</svg></div>`;
}
function rankCharts(w) { const m = {}; for (const o of C.sortedObs(w)) if (o.b && o.r != null) (m[o.b] = m[o.b] || []).push({ d: o.d, y: o.r, l: o.r + '위' }); return Object.entries(m).filter(e => e[1].length > 1).map(([b, a]) => lineChart(b + ' 순위 변화', a, true)).join(''); }
function classForm(k, cl, pre) {
  return C.axesFor(k).map(ax => { const e = cl[ax.id], v = e && e.v, from = e ? ` · ${e.src}` : '';
    if (ax.multi) { const a = Array.isArray(v) ? v : []; return `<div class="f"><span class="sm mut">${ax.name}${from} (여러 개)</span><div class="chips wrap">${ax.opts.map(o => `<button class="chip" data-a="multi" data-ax="${ax.id}" data-p="${pre}" data-v="${esc(o)}" aria-pressed="${a.includes(o)}">${esc(o)}</button>`).join('')}</div></div>`; }
    return `<label class="f" for="${pre}-${ax.id}">${ax.name}${from}${sel(pre + '-' + ax.id, ax.opts, v, '모름', `data-cls="${ax.id}" data-p="${pre}"`)}</label>`; }).join('');
}
function workSheet(st) {
  const w = workOf(st.id); if (!w) return '<p>없는 작품입니다.</p>'; const cl = C.classify(w), l = C.latest(w), gone = dropText(w);
  return `<div class="row">${badge(w.k)}<span class="pill">${C.TIER[C.tier(w, cfg().hit)]}</span><span class="pill">${w.base ? '보고서' : esc(w.src || '직접 등록')}</span>${gone ? `<span class="pill warn">${esc(gone)}</span>` : ''}${(w.br || []).map(b => `<span class="tag">${esc(b)}</span>`).join('')}</div>
  <p>${esc(w.s2 || w.s) || '<span class="mut">한 줄 소개 없음</span>'}</p>${w.full ? `<p class="sm mut">붙여넣은 제목: ${esc(w.full)}</p>` : ''}${(w.tg || []).length ? `<div class="row">${w.tg.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>` : ''}
  ${w.pub ? `<p class="sm">공개일 ${esc(w.pub)}</p>` : ''}${rankCharts(w)}
  <div class="sc"><table><thead><tr><th>본 날</th><th>랭킹</th><th class="n">순위</th><th class="n">대화</th><th class="n">댓글</th><th></th></tr></thead><tbody>${C.sortedObs(w).reverse().map(o => `<tr><td>${esc(md(o.d))}</td><td>${esc(o.b || '')}</td><td class="n">${o.r ?? ''}</td><td class="n">${esc(C.fmt(o.talks))}</td><td class="n">${o.cm ?? ''}</td><td class="n">${o.p ? '' : `<button class="btn lnk sm" data-a="delobs" data-v="${esc(o.d + '|' + (o.b || ''))}" aria-label="${esc(md(o.d) + ' ' + (o.b || ''))} 기록 지우기">지우기</button>`}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h3>기록 더하기</h3><div class="g2"><label class="f" for="o-d">본 날짜<input type="date" id="o-d" max="${C.today()}" value="${C.today()}"></label><label class="f" for="o-b">랭킹<input type="text" id="o-b" value="${esc(l && l.b || '')}" placeholder="여성 주간"></label><label class="f" for="o-r">순위<input type="text" id="o-r" inputmode="numeric"></label><label class="f" for="o-t">대화 수<input type="text" id="o-t" placeholder="13.6K"></label></div><div><button class="btn pri" data-a="addobs">기록 더하기</button></div></div>
  <details id="d-cls" class="card" ${!w.base && direct(w) < 2 ? 'open' : ''}><summary>분류 고치기</summary>${classForm(w.k, cl, 'wc')}</details>
  <div class="g2">${`<label class="f" for="w-tier">성과 구분<select id="w-tier" data-tier="1"><option value="">순위로 자동</option>${Object.entries(C.TIER).filter(e => e[0] !== 'na').map(([k, v]) => `<option value="${k}" ${w.tier === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`}${w.base ? '' : `<label class="f" for="w-k">종류<select id="w-k" data-wk="1"><option value="c" ${w.k === 'c' ? 'selected' : ''}>캐릭터챗</option><option value="s" ${w.k === 's' ? 'selected' : ''}>스토리챗</option></select></label>`}</div>
  <div class="row"><button class="btn" data-a="hide">${w.hide ? '분석에 다시 넣기' : '분석에서 빼기'}</button>${w.base ? '' : '<button class="btn" data-a="delwork">작품 지우기</button>'}</div>
  ${mineOf(w) ? `<div><button class="btn" data-a="mine" data-v="${esc(mineOf(w).id)}">내 작품 기록 열기</button></div>` : '<p class="xs mut">남의 작품입니다. 제목, 문장, 설정은 옮기지 말고 원리만 보세요.</p>'}`;
}
function patchWork(id, fn) { const w = workOf(id); if (!w) return; const cur = w.base ? alive('p:' + id) || { id: 'p:' + id } : items[id], c = clone(cur); fn(c, w); put(c, w.base && !alive('p:' + id) ? { id: 'p:' + id } : undefined); }

/* 붙여넣기 등록 */
const draft = v => { try { if (v === undefined) return localStorage.getItem(LP) || ''; v ? localStorage.setItem(LP, v) : localStorage.removeItem(LP); } catch (e) {} return ''; };
function pasteSheet(st) {
  if (st.rows) return previewSheet(st);
  return `<div class="row"><span class="sm">지금 넣는 곳</span>${badge(ui.kind)}</div>
  <label class="f" for="pt">받은 표를 그대로 붙여넣으세요<textarea id="pt" data-i="paste" style="min-height:200px" placeholder="| 제목 | 한줄소개 | 순위 | …">${esc(st.text || '')}</textarea></label>${st.text == null && draft().trim() ? '<div class="note" id="dr">지난번에 등록하지 않은 표가 있습니다.<div class="row"><button class="btn" data-a="usedraft">이어서 보기</button><button class="btn lnk" data-a="nodraft">지우기</button></div></div>' : ''}<p class="err" id="pt-err" role="alert"></p>
  ${chk('pd-out', '이 묶음은 <b>안 뜬 작품</b>입니다', st.out)}<p class="xs mut">랭킹에 없고 대화 수가 적은 신작을 말합니다. 10편이 모이면 상위권과 견주는 상대가 됩니다.</p>
  <div class="row"><button class="btn pri" data-a="read">읽어 보기</button><button class="btn" data-a="form">표 칸 이름 복사</button></div>
  <details id="d-fill"><summary>표에 랭킹 이름이나 날짜가 없다면</summary><div class="g2"><label class="f" for="pd-b">랭킹<input type="text" id="pd-b" placeholder="여성 주간" value="${esc(st.b || '')}"></label><label class="f" for="pd-d">본 날짜<input type="date" id="pd-d" max="${C.today()}" value="${st.d || C.today()}"></label></div></details>`;
}
function readPaste(st, text) {
  const r = C.parsePaste(text, ui.kind, C.today(), { board: st.b, seen: st.d, tier: st.out ? 'out' : null, src: st.src }); st.text = text; if (st.out) r.rows.forEach(x => { x.rank = null; });
  if (!r.rows.length) { if ($('pt-err')) $('pt-err').textContent = text.trim() ? '표를 찾지 못했습니다. 첫 줄에 제목, 순위 같은 칸 이름이 있어야 합니다.' : '붙여넣은 글이 없습니다.'; return false; }
  const ws = works(), first = {};
  st.header = r.header; st.skipped = r.skipped; st.unknown = r.unknown; st.missed = r.missed;
  st.rows = r.rows.map((x, i) => {
    const m = x.err ? { hit: null, maybe: [], ask: false } : C.matchWork(x, ws); Object.assign(x, { to: m.hit ? m.hit.id : '', ask: m.ask, maybe: m.maybe.map(w => w.id), on: !x.err && !x.bad });
    if (!x.err && !m.hit) { const tw = m.maybe.filter(w => C.tkey(w.t) === C.tkey(x.title)), taken = new Set(r.rows.slice(0, i).map(a => a.to)); if (tw.length > 1 && x.rank != null) { const near = tw.filter(w => !taken.has(w.id)).map(w => [w, C.sortedObs(w).filter(o => o.b === x.board && o.r != null).pop()]).filter(z => z[1]).sort((a, b) => Math.abs(a[1].r - x.rank) - Math.abs(b[1].r - x.rank))[0]; if (near && (!x.intro || C.sim(x.intro, near[0].s2 || near[0].s || '') >= 0.15)) { x.to = near[0].id; return x; } } }
    if (!x.err && !m.hit) { const k = x.kind + C.tkey(x.title), p = first[k]; if (p == null) first[k] = i; else { const a = r.rows[p]; if (x.board === a.board && x.seen === a.seen && x.rank != null && a.rank != null && x.rank !== a.rank && (!x.intro || !a.intro || C.norm(x.intro) === C.norm(a.intro))) { x.warn.push(`이 표에 같은 제목이 또 있고 순위가 다릅니다(${a.rank}위, ${x.rank}위). 다른 작품이면 켜 주세요`); x.on = false; } else if (!x.intro || !a.intro || C.norm(x.intro) === C.norm(a.intro) || C.sim(x.intro, a.intro) >= 0.5) x.same = p; else x.warn.push('이 표에 같은 제목이 또 있습니다. 소개가 달라 다른 작품으로 넣습니다'); } }
    if (x.to && x.rank != null) { const p = r.rows.slice(0, i).find(a => a.to === x.to && a.seen === x.seen && a.board === x.board && a.rank != null && a.rank !== x.rank); if (p) { x.warn.push(`이 표에 같은 제목이 또 있고 순위가 다릅니다(${p.rank}위, ${x.rank}위). 다른 작품이면 켜 주세요`); x.to = ''; x.on = false; } }
    return x;
  }); return true;
}
function rowCard(st, r, i) {
  const ws = r.maybe.map(workOf).filter(Boolean);
  return `<div class="item">${chk('pr-' + i, `<b>${esc(r.title) || '(제목 없음)'}</b> ${r.kind !== ui.kind ? badge(r.kind) : ''}${!r.err && mineOf(r) ? ' <span class="pill good">내 작품</span>' : ''}`, r.on, `data-on="${i}" ${r.err ? 'disabled' : ''}`)}
    ${!r.err && !mineOf(r) && sameName(r) && !(r.to && mineOf(workOf(r.to))) ? chk('po-' + i, '제목이 같은 <b>내 작품</b>입니다', false, `data-own="${i}"`) : r.own ? chk('po-' + i, '제목이 같은 <b>내 작품</b>입니다', true, `data-own="${i}"`) : ''}
    ${r.intro ? `<p class="sm">${esc(r.intro)}</p>` : ''}<p class="xs mut">${[r.board, r.rank != null && r.rank + '위', r.talks != null && '대화 ' + C.fmt(r.talks), r.cm != null && '댓글 ' + r.cm, '본 날 ' + md(r.seen), r.pub && '공개 ' + md(r.pub), r.tier && C.TIER[r.tier]].filter(Boolean).map(esc).join(' · ')}</p>
    ${r.err ? `<p class="err">${esc(r.err)}</p>` : ''}${r.warn.map(w => `<p class="err">${esc(w)}</p>`).join('')}
    ${ws.length && !r.err ? `<label class="f" for="pm-${i}">${r.ask ? '제목이 비슷한 작품이 있습니다. 같은 작품인가요?' : '이미 있는 작품'}<select id="pm-${i}" data-to="${i}"><option value="">다른 작품입니다 (새로 넣기)</option>${ws.map(w => { const l = C.latest(w) || {}; return `<option value="${esc(w.id)}" ${r.to === w.id ? 'selected' : ''}>같은 작품: ${esc(w.t)} (${esc(l.b || '')} ${l.r || ''}위) ${esc((w.s2 || w.s || '').slice(0, 20))}</option>`; }).join('')}</select></label>${r.ask ? `<p class="xs mut">${ws.map(w => `‘${esc(w.t)}’ ${esc(w.s2 || w.s)}`).join('<br>')}</p>` : ''}` : ''}</div>`;
}
const sameDay = st => st.rows.filter(r => { const w = r.on && r.to && r.rank != null && workOf(r.to); return w && (w.obs || []).some(o => o.b === r.board && o.d === r.seen && o.r != null && o.r !== r.rank); });
function previewSheet(st) {
  const R = st.rows.map((r, i) => [r, i]), on = st.rows.filter(r => r.on), up = on.filter(r => r.to).length, same = on.filter(r => !r.to && r.same != null && st.rows[r.same].on && !st.rows[r.same].to).length, nob = on.filter(r => r.rank != null && (!r.board || r.fb)).length;
  const bad = R.filter(([r]) => r.err || r.warn.length || r.ask || r.own || !mineOf(r) && sameName(r)), rest = R.filter(x => !bad.includes(x)), fresh = rest.filter(([r]) => !r.to), known = rest.filter(([r]) => r.to), put_ = (a) => a.map(([r, i]) => rowCard(st, r, i)).join('');
  const k2 = [...new Set(on.map(r => r.kind))], same_ = sameDay(st).length;
  return `<p>새 작품 <b>${on.length - up - same}편</b>, 기록 추가 <b>${up + same}편</b>${k2.length ? ` · ${k2.map(badge).join(' ')}` : ''}</p>
  ${st.header ? '' : '<p class="note">칸 이름이 없어 제목, 한줄소개, 태그, 종류, 랭킹, 순위, 대화 수, 공개일, 본 날짜, 출처 차례로 읽었습니다.</p>'}${st.missed && st.missed.length ? `<div class="note"><b>못 읽은 작품이 있습니다</b><br>${st.missed.slice(0, 5).map(esc).join('<br>')}<br>등록한 뒤 한 편 적기로 더해 주세요.</div>` : st.skipped ? `<p class="xs mut">표가 아닌 글 ${st.skipped}줄은 건너뛰었습니다.</p>` : ''}${st.unknown && st.unknown.length ? `<p class="xs mut">알아보지 못한 칸은 넣지 않습니다: ${st.unknown.map(esc).join(', ')}</p>` : ''}
  ${nob ? `<div class="note"><label class="f" for="pv-b">순위는 있는데 랭킹 이름이 없는 작품 ${nob}편. 어느 랭킹인가요?<input type="text" id="pv-b" data-fillb="1" value="${esc(st.fillb || '')}" placeholder="여성 주간"></label></div>` : ''}
  ${st.one ? '' : `<div class="card">${st.rows.some(r => r.noDate) ? `<label class="f" for="pv-d">본 날짜 (표에 없어 ${st.d && st.d !== C.today() ? '고른 날' : '오늘'}로 넣습니다)<input type="date" id="pv-d" max="${C.today()}" value="${st.d || C.today()}"></label>` : ''}${same_ ? `<p class="sm">이미 적은 같은 날 기록 <b>${same_}편</b>의 순위가 새 값으로 바뀝니다.</p>` : ''}${chk('pv-out', '이 묶음은 <b>안 뜬 작품</b>입니다', st.out)}</div>`}
  ${clash(st).map(c => `<div class="card"><h3>${esc(snapName(c.s))} 순위가 이미 있습니다</h3><p class="sm">같은 순위에 다른 작품이 ${c.hit}편 있습니다.</p>${[['', `새 순위로 바꾸기 (앞엣것 ${c.old.length}편의 순위는 뺍니다)`], ['1', '앞엣것도 두고 이어 넣기']].map(([v, l]) => `<label class="ck"><input type="radio" name="cl-${esc(c.k)}" data-keep="${esc(c.k)}" value="${v}" ${((st.keep || {})[c.k] || '') === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`).join('')}
  ${bad.length ? `<section class="card"><h3>확인할 것 ${bad.length}편</h3>${put_(bad)}</section>` : ''}
  ${fresh.length ? `<section class="card"><h3>새 작품 ${fresh.length}편</h3>${put_(fresh)}</section>` : ''}
  ${known.length ? `<details class="card" id="d-known"><summary>이미 있는 작품에 기록 추가 ${known.length}편</summary>${put_(known)}</details>` : ''}
  <div class="row foot"><button class="btn pri" data-a="commit" ${on.length ? '' : 'disabled'}>${on.length}편 등록</button><button class="btn" data-a="back">표 고치기</button></div>`;
}
/* 같은 랭킹·같은 날을 다시 넣었는데 같은 순위에 다른 작품이 있으면 앞엣것을 바꿀지 물음 */
function clash(st) {
  const g = {}; for (const r of st.rows) if (r.on && !r.err && r.board && r.rank != null) (g[r.kind + '|' + r.board + '|' + r.seen] = g[r.kind + '|' + r.board + '|' + r.seen] || []).push(r);
  return Object.entries(g).map(([k, rs]) => { const s = snaps(k[0]).find(x => k === k[0] + '|' + x.b + '|' + x.d); if (!s) return null; const at = new Map(rs.map(r => [r.rank, r.to])), mv = new Map(rs.filter(r => r.to).map(r => [r.to, r.rank])), top = Math.max(...rs.map(r => r.rank)), low = Math.min(...rs.map(r => r.rank)), hit = s.rows.filter(x => at.has(x.r) && at.get(x.r) !== x.w.id).length, old = s.rows.filter(x => !mv.has(x.w.id) && x.r >= low && x.r <= top); return hit && old.length ? { k, s, hit, old } : null; }).filter(Boolean);
}
function commit(st) {
  const fb = $('pv-b') ? C.boardName(val('pv-b')) : ''; if (fb) st.rows.forEach(r => { if (r.rank != null && !r.board) r.board = fb; });
  let a = 0, b = 0, own = 0; const ids = {}, key = [], swap = clash(st).filter(c => !(st.keep || {})[c.k]), nOld = swap.reduce((n, c) => n + c.old.length, 0), was = new Map(), hold = id => { if (!was.has(id)) was.set(id, items[id] ? clone(items[id]) : null); }; for (const c of swap) for (const x of c.old) hold((x.w.base ? 'p:' : '') + x.w.id); for (const r of st.rows) if (r.on && !r.err && r.to) hold((workOf(r.to).base ? 'p:' : '') + r.to);
  for (const c of swap) for (const x of c.old) patchWork(x.w.id, p => { p.obs = (p.obs || []).map(o => { if (o.b !== c.s.b || o.d !== c.s.d) return o; const q = Object.assign({}, o); delete q.r; return q; }).filter(o => ['r', 'talks', 'cm'].some(z => o[z] != null)); });
  for (const r of st.rows) { const m = r.on && !r.err && r.talks != null && r.seen && (mineOf(r) || r.to && mineOf(workOf(r.to))), l = m && getMine(m.id); if (!l || (l.log || []).some(x => x.d === r.seen && x.v != null) || l.pub && r.seen < l.pub) continue; const o = Object.assign({}, (l.log || []).find(x => x.d === r.seen), { d: r.seen, v: r.talks }); if (r.cm != null && o.cm == null) o.cm = r.cm; l.log = (l.log || []).filter(x => x.d !== r.seen).concat(o).sort((p, q) => p.d < q.d ? -1 : 1); delete l.plan; hold(m.id); put(l, getMine(m.id)); own++; }
  st.rows.forEach((r, i) => {
    if (!r.on || r.err) return; const o = { d: r.seen, b: r.board, r: r.rank, talks: r.talks, cm: r.cm, img: r.img, rev: r.rev }, to = r.to || (r.same != null ? ids[r.same] : '');
    if (to) { patchWork(to, (p, w) => { p.obs = C.addObs(p.obs || [], o); if (r.tags.length) p.tg = [...new Set([...(p.tg || []), ...r.tags])]; if (r.pub) p.pub = r.pub; if (r.own) p.own = r.own; if (Object.keys(r.cls).length) p.cls = Object.assign({}, r.cls, Object.fromEntries(Object.entries(p.cls || {}).filter(e => e[1] !== '?'))); if (r.tier) p.tier = r.tier; else if (r.rank != null && p.tier === 'out') delete p.tier; if (w.base) { if (r.title !== w.t) p.full = r.title; if (r.intro) p.s2 = r.intro; } else if (r.intro) p.s = r.intro; }); ids[i] = to; b++; }
    else { const w = { id: 'w:' + C.uid() + a, k: r.kind, t: r.title, s: r.intro, tg: r.tags, obs: C.addObs([], o), src: r.src, note: r.note, cls: r.cls }; was.set(w.id, null); if (r.pub) w.pub = r.pub; if (r.own) w.own = r.own; if (r.tier) w.tier = r.tier; put(w); ids[i] = w.id; a++; }
    if (r.board) key.push(r.board + '|' + r.seen);
  });
  if (!st.one) draft('');
  const ks = [...new Set(st.rows.filter(r => r.on).map(r => r.kind))]; if (ks.length === 1) setKind(ks[0]);
  const s = snaps(ui.kind).filter(x => key.includes(x.b + '|' + x.d) && x.n >= 5), un = toClass(ui.kind).length, aft = new Map([...was.keys()].map(id => [id, clone(items[id])])), back = () => { undoAdd = null; was.forEach((w, id) => { const z = aft.get(id); if (w) put(w, z); else if (id[0] === 'p') put({ id }, z); else if (id[0] === 'm') put(clone(defOf(id)), z); else if (items[id]) drop(id); }); closeAll(); render(); toast('등록하기 전으로 되돌렸습니다'); }, undo = { l: '되돌리기', f: back }; undoAdd = back; ui.tab = 'works'; ui.snap = 'auto'; ui.aud = ''; render();
  if (st.one || !s.length && !un) { closeAll(); toast(`새 작품 ${a}편, 기록 추가 ${b}편을 저장했습니다`, undo); return; }
  setTimeout(() => { undoAdd = back; }); stack = []; $('sheet').dataset.undo = '1'; openSheet('등록했습니다', () => { const l = toClass(ui.kind); return `<p>새 작품 <b>${a}편</b>, 기록 추가 <b>${b}편</b>을 저장했습니다.${own ? ' 내 작품의 대화 수도 성과에 적었습니다.' : ''}${nOld ? ` 앞서 넣은 ${nOld}편의 순위는 뺐습니다.` : ''}</p>${s.map(x => snapCard(x)).join('')}${l.length >= 5 ? `<div class="card"><h3>다음: 분류하기</h3><p class="sm">관계, 첫 사건 같은 칸이 비어 있는 작품이 ${l.length}편입니다. 분류해야 분석에 들어갑니다.</p><div><button class="btn pri" data-a="classify">한꺼번에 분류</button></div></div>` : l.length ? `<div class="card"><h3>분류 전인 작품 ${l.length}편</h3><p class="sm mut">몇 편뿐이라 모아서 나중에 해도 됩니다.</p>${l.map(w => `<button class="todo" data-a="work" data-v="${esc(w.id)}"><span>${esc(w.t)}</span><b>고르기</b></button>`).join('')}</div>` : ''}<div><button class="btn" data-a="undoadd">등록 되돌리기</button></div>`; });
}
let undoAdd = null, capFiles = [];
function captureSheet() {
  ASK.cap = { prompt: () => C.prompts.capture(ui.kind, C.today()), apply: x => { const st = { text: x, src: '캡처' }; if (!readPaste(st, x)) return { ok: false, msg: '표를 받지 못했습니다. 캡처가 랭킹 화면인지 확인하고 다시 해 주세요.' }; capFiles = []; openSheet('표 붙여넣기', pasteSheet, st); return { ok: true, msg: st.rows.length + '편을 읽었습니다. 확인하고 등록하세요' }; } };
  return `<p class="sm">${badge(ui.kind)} 랭킹 화면을 캡처한 뒤 아래에서 하나를 고르세요.</p>
  ${sample && imgMax ? `<div class="card"><h3>여기서 바로 읽기</h3><p class="sm">캡처를 고르면 Claude가 표로 바꿉니다. 한 번에 ${imgMax}장까지 됩니다.</p><div class="row">${fileBtn('cap', capFiles.length ? '다시 고르기' : '캡처 고르기', 'accept="image/*" multiple', !capFiles.length)}<span class="sm" id="capn">${capFiles.length ? capFiles.length + '장 골랐습니다' : ''}</span></div>${capFiles.length ? '<div><button class="btn pri" id="askgo-cap" data-a="askcap">표로 바꾸기</button></div>' : ''}<p class="sm" id="askmsg-cap" role="status"></p></div>` : ''}
  <div class="card"><h3>Claude 대화에 올리기</h3><div class="step"><b class="no">1</b><div><p class="sm">지시문을 복사합니다.</p><button class="btn ${sample && imgMax ? '' : 'pri'}" data-a="capcopy">지시문 복사</button></div></div><div class="step"><b class="no">2</b><div><p class="sm">Claude 대화에 캡처와 지시문을 함께 보냅니다.</p></div></div><div class="step"><b class="no">3</b><div><p class="sm">돌아온 표를 붙여넣습니다.</p><button class="btn" data-a="paste">받은 표 붙여넣기</button></div></div></div>
  <p class="xs mut">이 앱은 크랙에 접속하지 않습니다. 직접 찍은 캡처만 씁니다.</p>`;
}
function classSheet(st) {
  const l = st.list = toClass(ui.kind, st.axis).slice(0, 60), left = toClass(ui.kind, st.axis).length; if (!l.length) return '<p>분류할 작품이 없습니다.</p>';
  return `<p class="sm">${st.axis ? `${C.josa(C.axis(st.axis).name, '을', '를')} 모르는 작품 ` : ''}${left}편${left > 60 ? ' 가운데 60편씩 나눠 합니다' : '입니다'}. 직접 고른 값은 바꾸지 않습니다.</p>${askBox('cls', { title: 'Claude에게 분류 맡기기', prompt: () => C.prompts.classify(ui.kind, st.list), apply: t => {
    const all = works().filter(w => w.k === ui.kind && !w.base), r = C.readClassify(t, ui.kind, st.list), seen = new Set(r.map(x => x.id)), more = C.readClassify(t, ui.kind, all.filter(w => !st.list.includes(w))).filter(x => !seen.has(x.id)), got = r.concat(more);
    if (!got.length) return { ok: false, msg: '제목이 맞는 분류 표를 찾지 못했습니다. 지시문을 다시 복사해 답을 받아 주세요.' };
    for (const x of got) patchWork(x.id, p => { p.cls = Object.assign({}, x.cls, Object.fromEntries(Object.entries(p.cls || {}).filter(e => e[1] !== '?'))); p.triedCls = 1; }); const rest = toClass(ui.kind, st.axis).length; if (rest && r.length) drawSheet(); else popSheet(); return { ok: true, msg: `${got.length}편을 분류했습니다${rest ? `. ${rest}편 남았습니다` : ''}` }; } })}<div class="card">${l.map((w, i) => `<button class="todo" data-a="work" data-v="${esc(w.id)}"><span class="sm">${i + 1}. ${esc(w.t)}</span><b class="sm">직접</b></button>`).join('')}</div>`;
}

/* ───── 2. 분석 ───── */
const AUDS = [['', '여성·남성 모두'], ['여성', '여성 랭킹'], ['남성', '남성 랭킹']], curAud = () => ui.kind === 'c' && AUDS.some(a => a[0] === ui.aud) ? ui.aud : '';
const axOpts = () => C.axesFor(ui.kind).map(a => [a.id, a.name]), curAx = () => C.axis(ui.axis) && C.axis(ui.axis).kinds.includes(ui.kind) ? ui.axis : 'type';
const evd = (n, t) => n < cfg().min ? `<span class="pill warn">근거 부족 ${n}편</span>` : `<span class="xs mut">${t || '근거'} ${n}편</span>`;
let LISTS = {}; const listBtn = (key, arr, l, txt) => { LISTS[key] = arr.map(x => x.w.id); return `<button class="btn lnk sm" data-a="list" data-v="${esc(key)}" data-l="${esc(l)}">${txt || `작품 ${arr.length}편 보기`}</button>`; };
const filt = (a, b) => `<div class="${b ? 'g2' : ''}">${a}${b || ''}</div>`, audPick = () => ui.kind === 'c' ? pick('aud', '랭킹', AUDS, curAud()) : '';
const unNote = ax => { const n = toClass(ui.kind, ax).length; return n ? `<button class="todo card" data-a="classify" data-v="${ax || ''}"><span>${ax ? `내가 넣은 작품 중 ${n}편은 ${C.josa(C.axis(ax).name, '을', '를')} 모름` : `분류 전인 작품 ${n}편`}</span><b>분류하기</b></button>` : ''; };
function viewAnalysis() {
  LISTS = {}; const subs = [['sum', '한눈에'], ['feat', '특징'], ['trend', '흐름'], ['gap', '빈자리']]; if (ui.kind === 'c') subs.push(['report', '보고서']);
  const s = subs.some(x => x[0] === ui.sub) ? ui.sub : 'sum';
  return utabs(subs, s) + ({ sum: vSum, feat: vFeat, trend: vTrend, gap: vGap, report: vReport }[s])();
}
const reWord = (t, r) => t.metric === 'pct' ? '순위' : !r.nTk ? '댓글 반응' : !r.nCm ? '대화 반응' : '반응', hitTxt = r => `상위권 ${r.nHit}편${r.exp >= 2 && r.nHit < r.exp * 0.8 ? `(보통은 ${Math.round(r.exp)}편쯤)` : ''}`;
const gapWhy = (r, t) => `${reWord(t, r)} ${demTxt(r, t.metric)} · 작품 ${r.n}편 · ${hitTxt(r)}`;
/* 이미 카드로 만든 자리 */
const seatKey = (p, src) => canonPick(Object.fromEntries((src || Object.keys(p)).map(a => [a, p[a]]))), seatOf = (kind, p) => prep(kind).filter(x => Object.keys(p).every(a => C.valuesOf(x.cl, a).includes(p[a]))).map(x => x.w.id), cardOf = (kind, p) => { const k = seatKey(p), l = ideas(kind).filter(i => (i.src || []).length && i.src.every(a => (i.pick || {})[a])), same = l.find(i => seatKey(i.pick, i.src) === k); if (same || !l.length) return same; const me = seatOf(kind, p); return me.length ? l.find(i => twin(seatOf(kind, Object.fromEntries(i.src.map(a => [a, i.pick[a]]))), me)) : null; };
const gapBtn = (kind, p, why, pri) => { const c = cardOf(kind, p); return c ? `<button class="btn" data-a="idea" data-v="${esc(c.id)}">만든 카드 열기</button>` : `<button class="btn ${pri ? 'pri' : ''}" data-a="gapidea" data-ax="${esc(Object.keys(p).join('|'))}" data-v="${esc(Object.values(p).join('|'))}" data-w="${esc(why)}">소재 카드 만들기</button>`; };
const twin = (a, b) => { const B = new Set(b), n = a.filter(x => B.has(x)).length; return n / (a.length + b.length - n) >= 0.8; };
function topGaps(kind, aud, n) { // 같은 값이 겹치지 않게 고름
  const seen = new Set(), out = []; for (const x of allGaps(kind, aud).sort((a, b) => (cardOf(kind, a.pick) ? 1 : 0) - (cardOf(kind, b.pick) ? 1 : 0) || (b.sure ? 1 : 0) - (a.sure ? 1 : 0) || Object.keys(b.pick).length - Object.keys(a.pick).length || b.d - a.d)) { const v = Object.values(x.pick); if (v.some(q => seen.has(q)) || out.some(o => twin(o.items, x.items))) continue; v.forEach(q => seen.add(q)); out.push(x); if (out.length >= n) break; } return out;
}
const downNote = (kind, aud, p) => Object.entries(p).filter(([a, v]) => { const t = C.trend(prep(kind, aud), a, { minN: cfg().min }), r = t.rows.find(x => x.v === v); return r && r.dir === 'down' && r.sure; }).map(e => e[1]);
const lowNote = (its, p) => Object.entries(p).map(([a, v]) => { const r = C.axisTable(its, a, { minN: cfg().min }).rows.find(x => x.v === v); return r && r.verdict === 'cmp' ? v : ''; }).filter(Boolean);
const moreBtn = '<div><button class="btn" data-a="capture">캡처 더 넣기</button></div>';
function vSum() {
  if (early()) return earlyBox(); const aud = curAud(), its = prep(ui.kind, aud), g = topGaps(ui.kind, aud, 3), hit = [], cmp = [], weak = []; let mode = null, mixed = false;
  for (const a of C.axesFor(ui.kind)) { if (a.id === 'title') continue; const t = C.axisTable(its, a.id, { minN: cfg().min }); if (mode && mode !== t.name && t.classified) mixed = true; mode = mode || t.name; for (const r of t.rows) if (r.v !== '학교') (r.verdict === 'hit' ? hit : r.verdict === 'cmp' ? cmp : r.verdict === 'weak' ? weak : []).push({ a, r, d: Math.abs(r.pHit - r.pCmp), t }); }
  const li = (l, up) => l.sort((x, y) => y.d - x.d).slice(0, 5).map(x => `<button class="todo" data-a="axisgo" data-v="${x.a.id}"><span><b>${esc(x.r.v)}</b> <span class="mut sm">${x.a.name}</span></span><span class="sm nb">${x.t.name.a} ${pc(x.r.pHit)} · ${x.t.name.s} ${pc(x.r.pCmp)}</span></button>`).join('');
  return `${ui.kind === 'c' ? filt(audPick()) : ''}
  <section class="card"><h2>지금 만들어 볼 자리</h2>${g.length && /배/.test(g[0].say) ? '<p class="xs mut">1배는 같은 랭킹의 보통 작품입니다. 댓글 수나 대화 수로 견줍니다.</p>' : ''}${g.map((x, i) => `<div class="item"><div class="row sp"><b>${esc(Object.values(x.pick).join(' × '))}</b>${x.sure ? '' : '<span class="xs mut">우연일 수 있음</span>'}</div><p class="sm">${esc(x.say)}</p>${downNote(ui.kind, aud, x.pick).map(v => `<p class="xs mut">${C.josa('“' + esc(v) + '”', '은', '는')} 요즘 줄어들고 있습니다.</p>`).join('')}${lowNote(its, x.pick).length ? `<p class="xs mut">${lowNote(its, x.pick).map(v => `“${esc(v)}”`).join(', ')}만 보면 하위권에 더 많습니다. 이 묶음일 때 반응이 높습니다.</p>` : ''}<div>${gapBtn(ui.kind, x.pick, x.why, !i)}</div></div>`).join('') || `<p class="sm">아직 근거가 찬 빈자리가 없습니다. ${nearGap(ui.kind, aud)}</p>`}</section>
  ${hit.length ? `<section class="card tight"><h2>${mixed ? '순위가 높은 쪽' : mode.a}에 더 많은 것</h2>${li(hit)}</section>` : ''}${cmp.length ? `<section class="card tight"><h2>${mixed ? '순위가 낮은 쪽' : mode.b}에 더 많은 것</h2>${li(cmp)}</section>` : ''}
  ${!hit.length && !cmp.length ? `<section class="card"><p class="sm">순위를 가르는 특징이라고 말할 만한 차이는 아직 없습니다.</p>${moreBtn}</section>` : ''}${weak.length ? `<details class="card" id="d-weak"><summary>우연일 수 있는 차이 ${weak.length}개</summary>${li(weak)}</details>` : ''}${unNote()}${hit.length || cmp.length ? '<p class="xs mut">함께 나타난 모습이고, 그래서 떴다는 뜻은 아닙니다.</p>' : ''}`;
}
function nearGap(kind, aud, g0) { const un = toClass(kind).length; if (un) return `분류 전인 작품 ${un}편을 먼저 분류하세요.`; let best = null; for (const [g] of g0 ? [[g0]] : GAPS[kind]) { const t = gapsOf(g, kind, aud); for (const r of t.rows) if (r.zone === 'few' && r.nVal && (!best || r.nVal > best.n)) best = { v: r.v, n: r.nVal }; } return best ? `분류는 끝났습니다. 가장 가까운 자리는 ${esc(best.v)}이고, ${cfg().min - best.n}편이 더 필요합니다.` : '작품을 더 넣어 주세요.'; }
const bars = (la, lb, pa, pb, na, nb, mx) => `<div class="bar"><span>${la}</span><i style="width:${pa / mx * 100}%"></i><span><b>${pc(pa)}</b> ${na}편</span></div><div class="bar cmp"><span>${lb}</span><i style="width:${pb / mx * 100}%"></i><span><b>${pc(pb)}</b> ${nb}편</span></div>`;
function vFeat() {
  const ax = curAx(), its = prep(ui.kind, curAud()), t = C.axisTable(its, ax, { minN: cfg().min }), e = early(), A = C.axis(ax), N = t.name, mx = Math.max(.01, ...t.rows.map(r => Math.max(r.pHit, r.pCmp)));
  const row = r => `<div class="item"><div class="row sp"><b>${esc(r.v)}</b>${evd(r.nHit + r.nCmp, '견준 작품')}</div>${bars(N.a, N.s, r.pHit, r.pCmp, r.nHit, r.nCmp, mx)}${listBtn('f' + r.v, r.items, A.name + ': ' + r.v, r.items.length > r.nHit + r.nCmp ? `작품 ${r.items.length}편 모두 보기` : '')}</div>`;
  const groups = [['hit', N.a + '에 더 많은 특징'], ['cmp', N.b + '에 더 많은 특징'], ['weak', '우연일 수 있는 차이'], ['both', '순위를 가르지 않는 특징'], ['few', '근거 부족']], topN = Math.max(0, ...t.rows.map(r => r.nHit + r.nCmp)), clear = t.rows.some(r => r.verdict === 'hit' || r.verdict === 'cmp'), firstG = (groups.find(([k]) => t.rows.some(r => r.verdict === k)) || [])[0]; let body;
  if (!t.classified) body = `<div class="card"><h3>${C.josa(A.name, '을', '를')} 알 수 있는 작품이 없습니다</h3><p class="sm">${ax === 'cover' || ax === 'ctext' ? '표지는 캡처로 넣은 작품부터 쌓입니다.' : '작품을 넣고 분류하면 여기에 쌓입니다.'}</p>${ui.kind === 'c' && (ax === 'cover' || ax === 'ctext') ? `<p class="sm b">보고서가 랭킹 표지를 묶어서 센 값</p><table><tbody>${RP.cover.map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td></tr>`).join('')}</tbody></table>` : ''}</div>`;
  else if (e) body = `<div class="card"><h3>지금까지 모인 수</h3>${t.rows.map(r => `<div class="item"><div class="row sp"><b>${esc(r.v)}</b><span>${r.n}편</span></div></div>`).join('')}</div>`;
  else body = groups.map(([k, l]) => { const rs = t.rows.filter(r => r.verdict === k).sort((a, b) => Math.abs(b.pHit - b.pCmp) - Math.abs(a.pHit - a.pCmp)); return !rs.length ? '' : k === 'hit' || k === 'cmp' ? `<section class="card"><h2>${l}</h2>${rs.map(row).join('')}</section>` : `<details class="card" id="d-g${k}" ${!clear && k === firstG ? 'open' : ''}><summary>${l} ${rs.length}개</summary>${k === 'weak' ? '<p class="sm mut">더 모아야 가려집니다.</p>' : ''}${rs.map(k === 'few' ? r => `<div class="row sp item"><span>${esc(r.v)}</span><span class="pill warn">${r.nHit + r.nCmp}편</span></div>` : row).join('')}</details>`; }).join('');
  if (t.classified && !e && !clear) body = `<section class="card"><h2>${C.josa(A.name, '으로', '로')}는 아직 순위를 가를 수 없습니다</h2><p class="sm">${topN < cfg().min ? `견줄 작품이 ${cfg().min}편 이상인 항목이 없습니다. 가장 많은 것이 ${topN}편입니다.` : '우연으로 보기 어려울 만큼 뚜렷한 차이가 없습니다.'}</p>${moreBtn}</section>` + body;
  const with_ = t.mode === 'out' ? `안 뜬 작품 ${t.nCmpC}편과 견줍니다.` : t.mode === 'low' ? `하위권(71위 아래) ${t.nCmpC}편과 견줍니다.` : `순위를 위아래 절반으로 나눠 견줍니다.`;
  return `${e ? earlyBox() : ''}${filt(pick('axis', '분류', axOpts(), ax), audPick())}
  ${!e && t.classified ? `<details class="note" id="d-how"><summary>${with_}</summary><p>${C.josa(A.name, '을', '를')} 알 수 있는 ${t.classified}편 가운데 ${N.a} ${t.nHitC}편, ${N.b} ${t.nCmpC}편으로 셌습니다.${t.nSkip ? ` 71위 아래까지 넣지 않은 랭킹의 작품 ${t.nSkip}편은 모두 상위권이 되므로 뺐습니다.` : ''} ${t.mode === 'out' ? '' : `안 뜬 작품은 ${t.nOutC ? `${t.nOutC}편 있고, ${cfg().min}편부터 견줍니다.` : '아직 없습니다.'} 하위권도 랭킹에 오른 작품이라 차이를 작게 믿으세요.`} 함께 나타난 모습이고 원인이라는 뜻은 아닙니다.</p></details>` : ''}${body}${e ? '' : unNote(ax)}`;
}
function vTrend() {
  if (early()) return earlyBox(); const ax = curAx(), t = C.trend(prep(ui.kind, curAud()), ax, { minN: cfg().min }), S1 = t.mode === 'series', P = t.prog, mx = Math.max(.01, ...t.rows.map(r => Math.max(r.pa, r.pb)));
  const cutH = h => h.n.length <= 6 ? h.n.map((n, i) => [h.days[i], n]) : [[h.days[0], h.n[0]], null, ...h.n.slice(-4).map((n, i) => [h.days[h.n.length - 4 + i], n])];
  const row = r => `<div class="item"><div class="row sp"><b>${esc(r.v)}</b>${r.weak ? evd(r.n) : `<span class="xs mut">${r.brd && t.pairs.length > 1 ? esc(r.brd) + ' ' : '근거 '}${r.n}편</span>`}</div>${r.hist.map(h => `<p class="sm">${cutH(h).map(z => z ? `<span class="nb"><span class="mut xs">${md(z[0])}</span> <b>${z[1]}</b></span>` : '…').join(' → ')}편</p>`).join('')}${(r.more || []).filter(x => r.dir !== 'flat' || x.weak).map(x => x.weak ? `<p class="xs mut">${esc(x.brd)}에서는 ${x.a}편 → ${x.b}편, 근거 부족</p>` : `<p class="xs mut">${esc(x.brd)}에서는 ${{ up: '늘어남', down: '줄어듦', flat: '비슷함' }[x.dir]} (${pc(x.pa)} → ${pc(x.pb)})</p>`).join('')}${r.dir === 'up' && low.has(r.v) ? '<p class="xs mut">늘고 있지만 하위권에 더 많은 쪽입니다.</p>' : ''}${bars(S1 ? '지금' : '일간', S1 ? '처음' : '월간', r.pb, r.pa, r.b, r.a, mx)}</div>`;
  const low = new Set(C.axisTable(prep(ui.kind, curAud()), ax, { minN: cfg().min }).rows.filter(r => r.verdict === 'cmp').map(r => r.v)), G = f => t.rows.filter(r => !r.weak && f(r)), fewT = t.rows.filter(r => r.weak), up = G(r => r.dir === 'up'), dn = G(r => r.dir === 'down').reverse(), sure = up.concat(dn).some(r => r.sure);
  const sec = (id, l, rs, open, m) => !rs.length ? '' : open ? `<section class="card"><h2>${m || ''}${l}</h2>${rs.map(row).join('')}</section>` : `<details class="card" id="d-t${id}"><summary>${l} ${rs.length}개</summary>${rs.map(row).join('')}</details>`;
  const thinT = P.thin.slice(-3).map(x => `${esc(x.b)} ${md(x.d)} ${x.n}편${x.c < x.n ? `(분류 ${x.c}편)` : ''}`).join(', '), need = P.seen && !S1 ? `날짜로 견주려면 한 날에 분류된 작품이 ${P.need}편 이상 있어야 합니다. 모자란 날: ${thinT}.` : '같은 랭킹을 다른 날 다시 넣으면 날짜로 견줍니다.';
  return filt(pick('axis', '분류', axOpts(), ax), audPick()) + (t.mode === 'none' ? `<div class="card"><h3>흐름을 볼 자료가 부족합니다</h3><p class="sm">${need}</p></div>` :
    `<details class="note" id="d-how"><summary>${S1 ? `${t.pairs.map(p => `${esc(p.b)} ${md(p.d0)} → ${md(p.d1)}`).join(', ')}` : P.seen ? '임시 단서입니다. 날짜로 견주기에는 분류된 작품이 모자랍니다.' : '임시 단서입니다. 하루 본 자료라 진짜 흐름은 아직 모릅니다.'}</summary><p>${S1 ? `최근 35일 안에 넣은 날들의 앞쪽과 뒤쪽을 묶어 랭킹마다 따로 견줍니다. ${t.pairs.map(p => `${esc(p.b)} ${p.days.length}일치, ${p.depth}위까지`).join(' / ')}.${thinT ? ` 몇 편만 넣은 날은 뺐습니다: ${thinT}.` : ''}` : `${RP.day}에 일간에 오른 작품과 월간에만 남은 작품의 비율 차이입니다. ${need}`}</p></details>` +
    (sure ? '' : `<section class="card"><h2>${up.length + dn.length ? '늘거나 준 것은 있지만 아직 우연일 수 있습니다' : '뚜렷하게 뜨거나 식는 것은 아직 없습니다'}</h2><p class="sm">같은 랭킹을 날을 두고 더 넣으면 가려집니다.</p>${moreBtn}</section>`) + sec('u', S1 ? '뜨는 쪽' : '월간보다 일간에 많은 쪽', up.filter(r => r.sure), 1, '<span class="up">▲</span> ') + sec('d', S1 ? '식는 쪽' : '월간보다 일간에 적은 쪽', dn.filter(r => r.sure), 1, '<span class="dn">▼</span> ') + sec('uw', S1 ? '늘었지만 우연일 수 있음' : '일간에 많지만 우연일 수 있음', up.filter(r => !r.sure), !sure) + sec('dw', S1 ? '줄었지만 우연일 수 있음' : '일간에 적지만 우연일 수 있음', dn.filter(r => !r.sure), !sure) + sec('f', '비슷함', G(r => r.dir === 'flat')) + (fewT.length ? `<details class="card" id="d-tfew"><summary>근거 부족 ${fewT.length}개</summary>${fewT.sort((a, b) => b.n - a.n).slice(0, 10).map(r => `<div class="row sp item"><span>${esc(r.v)}</span><span class="pill warn">${r.n}편</span></div>`).join('')}</details>` : '')) + unNote(ax);
}
const GAPS = { c: [['type|event', '소재와 첫 사건'], ['type', '소재'], ['event|feel', '첫 사건과 감정'], ['rel|event', '관계와 첫 사건'], ['seat|att', '유저의 자리와 상대의 태도']], s: [['genre|goal', '장르와 목표'], ['type', '소재'], ['world|role', '세계관과 유저의 역할'], ['genre|event', '장르와 첫 사건'], ['ending|replay', '엔딩 수와 다시 할 이유']] };
const curGap = () => GAPS[ui.kind].some(g => g[0] === ui.gap) ? ui.gap : GAPS[ui.kind][0][0];
const gapsOf = (g, kind, aud) => { const [a, b] = g.split('|'); return C.gaps(prep(kind, aud), a, { axis2: b, minN: cfg().min, skip: ['학교'] }); };
const demTxt = (r, m) => m === 'pct' ? C.where(r.demand) : (Math.round(r.demand * 10) / 10) + '배';
function vGap() {
  if (early()) return earlyBox(); const g = curGap(), ax = g.split('|'), t = gapsOf(g, ui.kind, curAud()), D = { gap: '반응은 높은데 작품이 적습니다.', proven: '반응도 높고 작품도 많습니다. 차별점이 있어야 합니다.', talky: '반응은 높지만 상위권 작품이 거의 없습니다.', crowded: '작품은 많은데 반응이 낮습니다.', mid: t.thin ? '견줄 자리가 셋이 안 돼 많고 적음을 말할 수 없습니다.' : '', quiet: '작품도 반응도 적습니다.' };
  const row = r => `<div class="item"><div class="row sp"><b>${esc(r.v)}</b>${r.nVal < cfg().min ? evd(r.nVal) : r.zone === 'proven' && !r.sure ? '<span class="xs mut">우연일 수 있음</span>' : ''}</div><p class="sm">${reWord(t, r)} <b>${demTxt(r, t.metric)}</b> · 작품 ${r.n}편 · ${hitTxt(r)}</p>${r.zone === 'gap' || r.zone === 'proven' ? `<p class="xs mut">${r.nVal}편 가운데 ${r.nUp}편이 보통보다 반응이 높습니다.</p>` : ''}<div class="row">${r.zone === 'gap' || r.zone === 'proven' ? gapBtn(ui.kind, Object.fromEntries(ax.map((a, i) => [a, r.v.split(' × ')[i]])), whyOf(r, t)) : ''}${listBtn('g' + r.v, r.items, r.v)}</div></div>`;
  const few = t.rows.filter(r => r.zone === 'few').sort((a, b) => b.n - a.n), un = [...new Set(ax)].map(a => [a, toClass(ui.kind, a).length]).sort((a, b) => b[1] - a[1])[0];
  return filt(pick('gap', '무엇으로 나눌까요', GAPS[ui.kind], g), audPick()) + `<details class="note" id="d-how"><summary>${t.metric === 'pct' ? '반응은 랭킹 안에서의 위치로 봅니다.' : '반응 1배는 같은 랭킹의 보통 작품입니다.'}</summary><p>${t.metric === 'pct' ? '댓글 수나 대화 수가 적힌 작품이 적어서 순위로 봅니다.' : `${[t.cm && `댓글 수(${t.cm}편)`, t.talks && `대화 수(${t.talks}편)`].filter(Boolean).join('나 ').replace(')나', ')이나').replace(')이나', ')나')}를 같은 랭킹, 같은 날의 가운데값과 견줍니다. 100위까지 넣지 않은 랭킹은 그만큼 높은 순위끼리 모인 것이라 올려서 맞춥니다.`} 반응을 아는 작품이 ${cfg().min}편이 안 되면 근거 부족입니다. 학교 배경은 권하지 않아 뺐습니다.</p></details>` +
    ['gap', 'gap?', 'proven', 'talky', 'mid', 'crowded', 'quiet'].map(k => { const rs = t.rows.filter(r => k === 'gap?' ? r.zone === 'gap' && !r.sure : r.zone === k && (k !== 'gap' || r.sure)); if (!rs.length) return k === 'gap?' && !t.rows.some(r => r.zone === 'gap') ? '<div class="card"><h2>빈자리</h2><p class="sm">이 기준에서는 근거가 찬 빈자리가 없습니다. ' + nearGap(ui.kind, curAud(), g) + '</p></div>' : ''; if (k === 'gap?') return `<section class="card"><h2>살펴볼 자리</h2><p class="sm mut">반응은 높고 작품은 적지만, 작품 수가 적어 우연일 수 있습니다.</p>${rs.map(row).join('')}</section>`; const inn = rs.map(row).join(''); return k === 'gap' || k === 'proven' ? `<section class="card"><h2>${C.ZONE[k]}</h2><p class="sm mut">${D[k]}</p>${inn}</section>` : `<details class="card" id="d-z${k}"><summary>${C.ZONE[k]} ${rs.length}개</summary><p class="sm mut">${D[k]}</p>${inn}</details>`; }).join('') +
    (few.length ? `<details class="card" id="d-few"><summary>근거 부족 ${few.length}개</summary><p class="sm mut">비었는지 안 되는 자리인지 아직 알 수 없습니다.${few.length > 10 ? ' 많은 순으로 10개만 보입니다.' : ''}</p>${few.slice(0, 10).map(r => `<div class="row sp item"><span>${esc(r.v)}</span><span class="pill warn">${r.nVal}편</span></div>`).join('')}</details>` : '') + (un[1] ? unNote(un[0]) : '');
}
const vReport = () => `<p class="sm">${RP.day}까지 읽은 562편 조사 보고서의 값입니다. 캐챗에만 씁니다.</p>${RP.facts.map(f => `<section class="card"><h3>${f.t}</h3><table><tbody>${f.rows.map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td></tr>`).join('')}</tbody></table></section>`).join('')}<section class="card"><h3>이 자료의 빈 곳</h3>${RP.limits.map(l => `<p class="sm item">${l}</p>`).join('')}<p class="sm item">참고 제외로 표시된 36편은 목록에만 있고 분석에서는 뺍니다. 그래서 분석은 508편으로 셉니다.</p></section>`;

/* ───── 3. 소재 ───── */
const PICK = { c: ['type', 'rel', 'event', 'feel', 'seat', 'att', 'line'], s: ['type', 'genre', 'world', 'role', 'event', 'goal', 'cast', 'stat', 'ending', 'replay'] };
const whyOf = (r, t) => `${C.ZONE[r.zone]}: ${r.v}, 작품 ${r.n}편, ${reWord(t, r)} ${demTxt(r, t.metric)}, ${hitTxt(r)}${r.sure ? '' : ', 우연일 수 있음'}`;
function oneLine(c) {
  const p = c.pick || {}, bits = [];
  if ((c.sit || '').trim()) { if (p.genre) bits.push(p.genre); if (p.type) bits.push(p.type + ' 소재'); if (p.event) bits.push(p.event + '에서 시작'); }
  if (c.k === 'c') { if (p.seat) bits.push({ '당한 쪽': '유저가 당한 쪽', '낮은 쪽': '유저가 낮은 처지', '쥔 쪽': '유저가 결정권을 쥔 쪽', '돌보는 쪽': '유저가 돌보는 쪽', '들킨 쪽': '유저가 잘못을 들킨 쪽' }[p.seat] || p.seat); if (p.att) bits.push('상대 태도는 ' + p.att); if (p.line) bits.push('마지막 대사는 ' + p.line); }
  else { if (p.role) bits.push('유저 역할은 ' + p.role); if (p.goal) bits.push('목표는 ' + p.goal); if (p.stat) bits.push('스탯은 ' + p.stat); if (p.ending) bits.push('엔딩은 ' + p.ending); if (p.replay) bits.push('다시 할 이유는 ' + p.replay); }
  const base = (c.sit || '').replace(/\s+/g, ' ').trim() || [p.genre, p.world, p.type && p.type + ' 소재', p.rel && (p.rel === '여럿' ? '여러 명과 얽힌 관계' : p.rel + ' 관계'), p.event && `${p.event}에서 시작`, p.feel && `첫 감정은 ${p.feel}`].filter(Boolean).join(', ') || '소재는 알아서';
  return `한 줄 제작: ${base} (${[C.KIND[c.k], ...bits].join(', ')})`;
}
const others = () => works().filter(w => !w.ex);
const ideaNear = c => c.sit ? C.similar(c.sit, others().concat(mine().filter(m => m.id !== c.made).map(m => ({ id: m.id, t: m.t, s: m.s, my: 1, k: m.k })))) : [];
function warnHTML(near, text) { return near.length ? `<div class="note"><b>비슷한 작품이 있습니다. 바꾸고 쓰세요.</b>${near.map(n => `<br>${n.w.my ? '내 작품' : C.KIND_SHORT[n.w.k]} ‘${esc(n.w.t)}’의 ${C.josa(n.field, '과', '와')} 겹침: ${esc(n.v)}${C.overlap(text, n.v).length ? `<br><span class="xs">겹친 말: ${C.overlap(text, n.v).map(esc).join(', ')}</span>` : ''}`).join('')}</div>` : ''; }
function ideaCard(c, i) {
  const p = c.pick || {}, main = (c.src || []).filter(a => p[a]), made = c.made && mine().find(m => m.id === c.made);
  return `<section class="card"><div class="row">${badge(c.k)}<b>${esc((main.length ? main : Object.keys(p).filter(a => p[a]).slice(0, 2)).map(a => p[a]).join(' × ')) || '빈 카드'}</b>${made ? '<span class="pill good">작품으로 만듦</span>' : ''}</div>
  ${c.sit ? `<p>${esc(c.sit)}</p>` : ''}${c.why ? `<p class="xs mut">${esc(c.why.replace(/^[^:]*: .*?, 작품 /, '작품 '))}</p>` : ''}${warnHTML(ideaNear(c), c.sit)}
  <div class="row">${c.sit ? `<button class="btn ${i ? '' : 'pri'}" data-a="ideacopy" data-v="${c.id}">한 줄 제작 문장 복사</button><button class="btn" data-a="idea" data-v="${c.id}">열기</button>` : `<button class="btn ${i ? '' : 'pri'}" data-a="idea" data-v="${c.id}">상황 문장 만들기</button><button class="btn" data-a="ideacopy" data-v="${c.id}">재료만 복사</button>`}</div></section>`;
}
function viewIdeas() {
  const all = ideas(ui.kind), e = early(), F = { '': () => 1, no: c => !c.sit && !c.made, yes: c => c.sit && !c.made, made: c => c.made }, n = k => all.filter(F[k]).length, cur = F[ui.idea] ? ui.idea : '', l = all.filter(F[cur || '']);
  return `<div class="row"><button class="btn ${all.length || toClass(ui.kind).length >= 5 ? '' : 'pri'}" data-a="gen" ${e ? 'disabled' : ''}>빈자리로 카드 3장 뽑기</button><button class="btn" data-a="newidea">빈 카드 만들기</button></div>
  ${e ? `<p class="note">스챗 자료가 ${prep('s').length}편이라 빈자리를 아직 판단하기 이릅니다. 빈 카드는 만들 수 있습니다.</p>` : toClass(ui.kind).length >= 5 ? unNote() : ''}
  ${all.length > 4 ? filt(pick('idea', '보기', [['', `모두 ${all.length}장`], ['no', `문장 없는 카드 ${n('no')}장`], ['yes', `문장 있는 카드 ${n('yes')}장`], ['made', `작품으로 만든 카드 ${n('made')}장`]], cur || '')) : ''}
  ${l.map(ideaCard).join('') || all.length && '<p class="mut">맞는 카드가 없습니다.</p>' || (e ? ' ' : '') || '<div class="card"><h2>소재 카드가 없습니다</h2><p class="sm">빈자리에서 뽑으면 근거 작품 수와 함께 카드가 생깁니다. 상황 문장을 만들어 한 줄 제작에 넣으면 됩니다.</p></div>'}`;
}
function allGaps(kind, aud) { const out = []; for (const [g] of GAPS[kind]) { const t = gapsOf(g, kind, aud); for (const r of t.rows) if (r.zone === 'gap') { const ax = g.split('|'), v = r.v.split(' × '), p = {}; ax.forEach((a, i) => p[a] = v[i]); out.push({ pick: p, why: whyOf(r, t), say: gapWhy(r, t), d: r.demand, sure: r.sure, items: r.items }); } } return out; }
/* 남은 칸: 같은 자리의 작품들에서 자주 함께 나온 값으로 채우되, 한 작품과 통째로 같아지지 않게 */
function fillPick(k, base) {
  const its = prep(k), near = its.filter(x => Object.keys(base).every(a => !base[a] || C.valuesOf(x.cl, a).includes(base[a]))), p0 = Object.assign({}, base); let best = null;
  for (let i = 0; i < 40; i++) {
    const p = Object.assign({}, p0); let pool = near;
    for (const a of PICK[k]) { if (p[a]) continue; const m = {}; for (const x of pool) for (const v of C.valuesOf(x.cl, a)) if (!/^(학교|없음|기타)$/.test(v)) m[v] = (m[v] || 0) + 1; const e = Object.entries(m).filter(z => z[1] >= 2); if (!e.length) continue; let r = Math.random() * e.reduce((s, z) => s + z[1], 0); for (const z of e) { r -= z[1]; if (r <= 0) { p[a] = z[0]; break; } } const q = pool.filter(x => C.valuesOf(x.cl, a).includes(p[a])); if (q.length >= 4) pool = q; }
    const ks = PICK[k].filter(a => p[a]), n = its.filter(x => ks.filter(a => C.valuesOf(x.cl, a).includes(p[a])).length >= Math.max(4, ks.length - 1)).length, sc = ks.length - n * 3; if (!best || sc > best.sc) best = { p, sc };
  }
  return best ? best.p : p0;
}
const newIdea = (k, p, why, src) => put({ id: 'i:' + C.uid(), k, pick: p, why: why || '', src: src || [], sit: '', c: Date.now() + Math.random() });
function ideaSheet(st) {
  const c = alive(st.id); if (!c) return '<p>없는 카드입니다.</p>'; const p = c.pick || {}, src = c.src || [], combo = C.sameCombo(p, prep(c.k));
  return `<div class="row">${badge(c.k)}<span class="sm mut">${esc(c.why || '직접 만든 카드')}</span></div>
  <label class="f" for="i-sit">상황 한 문장 (누가 나에게 무엇을 했다)<textarea id="i-sit" data-i="sit" style="min-height:84px">${esc(c.sit || '')}</textarea></label><div id="i-warn">${warnHTML(ideaNear(c), c.sit)}</div>
  ${(c.opts || []).length ? `<div class="card"><h3>받은 문장</h3>${c.opts.map((o, i) => `<div class="item"><p>${esc(o)}</p>${warnHTML(C.similar(o, others()), o)}<div><button class="btn" data-a="useopt" data-v="${i}">이 문장 쓰기</button></div></div>`).join('')}</div>` : ''}
  ${askBox('idea', { title: '상황 문장 3개 받기', desc: '아래 칸만 보내고 남의 작품은 보내지 않습니다.', prompt: () => C.prompts.idea(c.k, items[st.id]), apply: t => { const l = C.readIdeas(t); if (!l.length) return { ok: false, msg: '쓸 문장을 찾지 못했습니다. 다시 해 주세요.' }; put(Object.assign({}, items[st.id], { opts: l })); drawSheet(); return { ok: true, msg: l.length + '개를 받았습니다' }; } })}
  <div class="card"><h3>한 줄 제작에 넣을 문장</h3><pre id="i-line">${esc(oneLine(c))}</pre><div><button class="btn ${c.sit ? 'pri' : ''}" data-a="ideacopy" data-v="${c.id}">복사</button></div></div>
  <div class="card"><div class="row sp"><h3>고른 재료</h3><button class="btn" data-a="refill">다르게 채우기</button></div><p class="xs mut">${src.length ? `${C.josa(src.map(a => C.axis(a).name).join(', '), '은', '는')} 빈자리에서 왔습니다. 나머지는 같은 자리 작품에 자주 나온 값이니 바꿔도 됩니다.` : '고른 재료만 문장에 들어갑니다.'}</p>${PICK[c.k].map(a => `<label class="f" for="ip-${a}">${C.axis(a).name}${src.includes(a) ? ' · 빈자리' : ''}${sel('ip-' + a, C.axis(a).opts.filter(o => o !== '학교'), p[a], '정하지 않음', `data-pick="${a}"`)}</label>`).join('')}
  ${combo.length ? `<p class="sm">위에 고른 칸 가운데 셋 이상이 겹치는 작품이 <b>${combo.length}편</b> 있습니다. 장소, 직업, 사건에서 차이를 두세요.</p>` : ''}</div>
  <div class="row"><button class="btn" data-a="tomine">내 작품으로 옮기기</button><button class="btn" data-a="delidea">카드 지우기</button></div>
  <p class="xs mut">겹침 경고는 여기 등록된 작품하고만 견줍니다. 등록 전에 크랙에서 한 번 찾아보세요.</p>`;
}

/* ───── 4. 내 작품 ───── */
function viewMine() {
  const l = mine(ui.kind).sort((a, b) => (b.plan && !b.pub ? 1 : 0) - (a.plan && !a.pub ? 1 : 0) || (b.pub || '').localeCompare(a.pub || ''));
  return `${todo(true)}<div class="row"><button class="btn pri" data-a="newmine">내 작품 넣기</button><button class="btn" data-a="score">통한 원리 보기</button></div>
  ${l.length ? `<div class="panel">${l.map(m => { const p = C.perf(m), r = m.res || {}, t = lastTalk(m), pre = !m.pub && !t && !Object.keys(r).length; return `<button class="work one" data-a="mine" data-v="${esc(m.id)}"><span><span class="row">${badge(m.k)}<b>${esc(m.t) || '<span class="mut">제목 정하기 전</span>'}</b>${pre ? '<span class="pill">공개 전</span>' : ''}</span>${m.s ? `<span class="sm">${esc(m.s)}</span><br>` : ''}<span class="sm mut">${[m.pub && '공개 ' + md(m.pub), t && `대화 ${C.fmt(t.v)} (${md(t.d)})`, p.avg7 != null && `<span class="nb">하루 ${nf(p.avg7)}회${p.est7 ? '(어림)' : ''}</span>`].filter(Boolean).join(' · ')}</span>${Object.keys(r).length ? `<br><span class="sm">${[1, 3, 7, 30].map(d => `${d}일 ${r['d' + d] == null ? '–' : r.est && r.est['d' + d] ? '어림 ' + C.fmt(rnd(r['d' + d])) : `<b>${C.fmt(r['d' + d])}</b>`}`).join(' · ')}</span>` : ''}</span></button>`; }).join('')}</div>` : `<div class="card"><h2>${C.KIND_SHORT[ui.kind]} 작품이 없습니다</h2><p class="sm">제목과 한 줄 소개를 넣으면 인기작과 견줄 수 있습니다.</p></div>`}`;
}
const nAnsOf = m => C.CHECKS.filter(q => /^[yn?]$/.test((m.checks || {})[q.id] || '')).length;
const rnd = n => n < 1000 ? Math.round(n) : Math.round(n / 100) * 100;
const CORE4 = ['form', 'fault', 'who', 'reply'];
const gapAx = m => { const cl = C.classify(m); return C.axesFor(m.k).filter(a => /^(type|rel|event|feel|seat|att|genre|role|goal)$/.test(a.id) && !cl[a.id]).map(a => a.name); };
const diagOf = m => C.diagnose(m, prep(m.k), { minN: cfg().min });
function diagHTML(m) {
  const d = diagOf(m), ign = new Set([...(m.ign || []), m.id, ...ranksOf(m).map(w => w.id)]), ws = others(), near = [...C.similar(m.t, ws, { skip: ign }).map(n => [n, m.t]), ...C.similar(m.s, ws, { skip: ign }).map(n => [n, m.s])].filter((x, i, a) => a.findIndex(y => y[0].w.id === x[0].w.id) === i), ans = CORE4.filter(c => (m.checks || {})[c]).length;
  return `${near.length ? `<div class="note"><b>겹침 경고</b>${near.map(([n]) => { const l = C.latest(n.w) || {}; return `<br>‘${esc(n.w.t)}’${l.r ? ` (${esc(l.b)} ${l.r}위)` : ''}의 ${C.josa(n.field, '과', '와')} 비슷합니다: ${esc(n.v)}`; }).join('')}<br><button class="btn" data-a="ignore" data-v="${esc(near.map(n => n[0].w.id).join(','))}">내 작품이거나 확인했음</button></div>` : ''}
  <section class="card"><h2>고칠 순서${d.early || !d.top3.length ? '' : ` ${d.top3.length}가지`}</h2>${d.early ? `<p><span class="pill warn">아직 판단하기 이름</span></p><p class="sm">스챗 자료가 ${prep('s').length}편입니다. 30편이 모이면 상위권과 견줍니다.</p>` :
    `${m.k === 'c' && ans < 4 ? `<p class="sm">첫 화면 질문 ${4 - ans}개에 답하면 더 정확해집니다.</p>` : ''}${m.gap && (m.from || []).length ? `<p class="sm">${C.josa(m.from.map(a => C.axis(a) ? C.axis(a).name : '').filter(Boolean).join(' × '), '은', '는')} 빈자리에서 골랐습니다. <span class="mut">${esc(m.gap)}</span></p>` : ''}${d.top3.length ? `<ol class="fix">${d.top3.map((x, i) => `<li><b>${i + 1}</b><div><p class="b">${esc(x.title)}</p><p>${esc(x.fix)}</p><p class="xs mut">근거 (${esc(x.src)}): ${esc(x.basis)}</p></div></li>`).join('')}</ol>` : `${m.k !== 'c' ? '<p class="sm">분류를 고르면 견줄 수 있습니다.</p>' : ans < 4 ? '' : `<p class="sm">첫 화면에서는 고칠 것이 없습니다.</p>${nAnsOf(m) < C.CHECKS.length ? `<div><button class="btn" data-a="openq">남은 질문 ${C.CHECKS.length - nAnsOf(m)}개 답하기</button></div>` : ''}`}${m.k === 's' ? '<div><button class="btn" data-a="gocls">분류 고르기</button></div>' : ''}`}
    ${m.pub || m.now ? '<p class="sm mut">공개한 작품이니 다음 작품에 먼저 적용하세요.</p>' : ''}
    ${d.diffs.length > 3 || d.notes.length || gapAx(m).length ? `<details id="d-more"><summary>인기작과 다른 점 모두 보기</summary>${d.diffs.slice(3).map(x => `<p class="sm item"><b>${esc(x.title)}</b><br>${esc(x.fix)}<br><span class="mut">${esc(x.basis)}</span></p>`).join('')}${d.notes.map(n => `<p class="sm item">${esc(n)}</p>`).join('')}${gapAx(m).length ? `<div class="item"><p class="sm">${gapAx(m).join(', ')}도 고르면 견줄 수 있습니다.</p><div><button class="btn" data-a="gocls">분류 고르기</button></div></div>` : ''}</details>` : ''}`}</section>`;
}
function perfHTML(m0) {
  const m = eff(m0), p = C.perf(m); if (p.avg7 == null && p.x31 == null) return ''; let s = '';
  if (p.x31 != null) s += `<p class="sm">3일째 대화는 1일째의 <b>${p.x31.toFixed(1)}배</b>${m.k === 'c' ? ' (‘이혼 서류’ 1.6배, ‘이델’ 1.0배)' : ''}</p>`;
  if (p.avg7 != null) { const rows = [['이 작품', p.avg7, 1], ...(m.k === 'c' ? RP.bench.filter(b => !m.t || !b[0].includes('‘' + m.t + '’')) : [])], mx = Math.max(1, ...rows.map(r => r[1])); const ref = m.k === 'c' ? RP.bench.filter(b => p.avg7 < b[1])[0] : null; s += `<p>7일까지 하루 평균 <b>${nf(p.avg7)}회</b>${p.est7 ? '(어림)' : ''}${ref ? `<br><span class="sm mut">${esc(ref[0])} 약 ${nf(ref[1])}회의 ${Math.round(p.avg7 / ref[1] * 100)}%</span>` : ''}</p>${m.k === 'c' ? '<details id="d-bench"><summary>다른 작품과 견주기</summary>' : ''}${m.k !== 'c' ? '' : rows.map(r => `<div class="bar wide ${r[2] ? '' : 'cmp'}"><span>${esc(r[0])}</span><i style="width:${r[1] / mx * 100}%"></i><span><b>${nf(r[1])}</b></span></div>`).join('')}${m.k === 'c' ? '<p class="xs mut">인기 신작 값은 보고서가 12-23에 본 49편의 값입니다.</p></details>' : ''}`; }
  if (Object.keys(m.res.est || {}).length) s += '<p class="xs mut">흐린 숫자는 앞뒤 기록 사이를 이은 어림입니다.</p>'; if (p.avg30 != null) s += `<p class="sm">30일까지 하루 평균 <b>${nf(p.avg30)}회</b></p>`; return s;
}
const qRow = (m, q) => { const a = (m.checks || {})[q.id] || '', t = q.inv || q.q; return `<div class="item" role="group" aria-label="${esc(t)}"><p class="sm">${esc(t)}</p><div class="yn">${[[q.inv ? 'n' : 'y', '예'], [q.inv ? 'y' : 'n', '아니오'], ['?', '모름']].map(([v, l]) => `<button class="chip" data-a="check" data-c="${q.id}" data-v="${v}" aria-pressed="${a === v}">${l}</button>`).join('')}</div>${m.why && m.why[q.id] ? `<p class="xs mut">Claude: ${esc(m.why[q.id])}</p>` : ''}</div>`; };
const nextMine = (m, day) => mine(m.k).filter(x => x.id !== m.id && (x.pub ? x.pub <= day : (x.log || []).length) && !(x.log || []).some(l => l.d === day && l.v != null)).sort((a, b) => C.due(b, day).length - C.due(a, day).length || (b.pub || '').localeCompare(a.pub || ''));
function logCard(m) {
  const lg = (m.log || []).slice().reverse(), ch = (m.log || []).filter(x => x.v != null).map(x => ({ d: x.d, y: x.v, l: C.fmt(x.v) })), r = C.fromLog(m);
  const pub = `<label class="f" for="m-pub">공개일<input type="date" id="m-pub" data-m="pub" value="${esc(m.pub || '')}"></label>`, more = nextMine(m, top_() && top_().st.day || C.today());
  return `<section class="card" id="sec-log"><h2>성과 적기</h2>${m.pub ? `<details id="d-pub"><summary>공개 ${md(m.pub)} <span class="mut sm">고치기</span></summary>${pub}</details>` : `${pub}<p class="xs mut" id="pubhint">공개일을 넣으면 아래 1·3·7·30일 칸이 저절로 채워집니다.</p>`}
  <div class="g2"><label class="f" for="l-d">날짜<input type="date" id="l-d" max="${C.today()}" value="${top_() && top_().st.day || C.today()}"></label><label class="f" for="l-v">전체 대화 수<input type="text" id="l-v" placeholder="1.5K"></label><label class="f" for="l-c">댓글<input type="text" id="l-c" inputmode="numeric"></label><label class="f" for="l-l">좋아요<input type="text" id="l-l" inputmode="numeric"></label></div><p class="err" id="l-err" role="alert"></p><div class="row"><button class="btn pri" data-a="addlog">기록 저장</button>${more.length ? `<button class="btn" data-a="addlog" data-v="${esc(more[0].id)}">저장하고 ‘${esc(more[0].t.slice(0, 10))}’ 적기</button>` : ''}</div>
  ${ch.length > 1 ? lineChart('대화 수', ch) : ''}${lg.length ? `<details id="d-log" ${lg.length < 4 ? 'open' : ''}><summary>적은 기록 ${lg.length}개</summary><table><thead><tr><th>날짜</th><th class="n">대화</th><th class="n">댓글</th><th class="n">좋아요</th><th></th></tr></thead><tbody>${lg.map(x => `<tr><td>${md(x.d)}${m.pub && x.d >= m.pub ? ` <span class="xs mut">${C.dayDiff(m.pub, x.d)}일째</span>` : ''}</td><td class="n">${esc(C.fmt(x.v))}</td><td class="n">${x.cm ?? ''}</td><td class="n">${x.lk ?? ''}</td><td class="n"><button class="btn lnk sm" data-a="dellog" data-v="${x.d}" aria-label="${md(x.d)} 기록 지우기">지우기</button></td></tr>`).join('')}</tbody></table></details>` : ''}
  <p class="sm b">공개 뒤 1·3·7·30일째 전체 대화 수</p><div class="g4">${[1, 3, 7, 30].map(d => `<label class="f" for="r-${d}"><span>${d}일 <span class="xs" id="rl-${d}">${m.pub ? md(C.addDays(m.pub, d)) : ''}</span></span><input type="text" id="r-${d}" data-r="d${d}" value="${r.est['d' + d] ? '' : esc(C.fmt(r['d' + d]))}" placeholder="${r.est['d' + d] ? '약 ' + esc(C.fmt(rnd(r['d' + d]))) : ''}"></label>`).join('')}</div><p class="err" id="r-err" role="alert"></p><div id="perf" class="stackv">${perfHTML(m)}</div></section>`;
}
function mineSheet(st) {
  if (st.m.del) return `<div class="note"><b>‘${esc(st.m.t)}’은 다른 곳에서 지웠습니다.</b><br><button class="btn" data-a="revive">되살리기</button></div>`;
  const m = st.m, cl = C.classify(m), live = !!(m.pub || m.now || (m.log || []).length || Object.keys(m.res || {}).length), nAns = nAnsOf(m);
  const text = `<label class="f" for="m-t">제목<input type="text" id="m-t" data-m="t" value="${esc(m.t)}"></label><label class="f" for="m-s">한 줄 소개<textarea id="m-s" data-m="s" style="min-height:70px">${esc(m.s)}</textarea></label><label class="f" for="m-intro">첫 화면 글 (있으면)<textarea id="m-intro" data-m="introText">${esc(m.introText || '')}</textarea></label><label class="f" for="m-k">종류<select id="m-k" data-m="k"><option value="c" ${m.k === 'c' ? 'selected' : ''}>캐릭터챗</option><option value="s" ${m.k === 's' ? 'selected' : ''}>스토리챗</option></select></label>`;
  const P = {
    text: live ? `<details class="card" id="d-text"><summary>제목과 글 고치기</summary>${text}</details>` : text,
    log: logCard(m), diag: `<div id="diag" class="stackv">${diagHTML(m)}</div>`,
    q4: m.k !== 'c' ? '' : `<section class="card" id="sec-q"><h3>첫 화면 질문 4개</h3>${CORE4.map(i => qRow(m, C.CHECKS.find(q => q.id === i))).join('')}</section>${askBox('check', { title: '이 네 질문을 Claude에게 묻기', desc: '한 줄 소개와 첫 화면 글을 읽고 답합니다. 답은 고칠 수 있습니다.', prompt: () => C.prompts.check(st.m), apply: t => { const a = C.readCheck(t), n = Object.keys(a).length; if (!n) return { ok: false, msg: '답을 읽지 못했습니다. 다시 하거나 아래 단추를 직접 눌러 주세요.' }; st.m.checks = Object.assign({}, st.m.checks); st.m.why = Object.assign({}, st.m.why); for (const [k, v] of Object.entries(a)) { st.m.checks[k] = v.a; if (v.why) st.m.why[k] = v.why; else delete st.m.why[k]; } saveMine(st); drawSheet(); return { ok: true, msg: n + '개 답을 넣었습니다' }; } })}`,
    q: m.k !== 'c' ? '' : `<details class="card" id="d-q"><summary>표지와 운영 질문 7개 <span class="mut sm">모두 <span id="qn">${nAns}</span>/11 답함</span></summary>${C.CHECKS.filter(q => !CORE4.includes(q.id)).map(q => qRow(m, q)).join('')}</details>`,
    cls: `<details class="card" id="d-mcls"><summary>분류 고르기</summary>${classForm(m.k, cl, 'mc')}</details>`,
    pr: `<details class="card" id="d-pr"><summary><span>적용한 원리 <span class="mut sm" id="prn">${prNames(m)}</span></span></summary><p class="sm mut">새로 시험하는 것은 한두 가지로 줄여야 무엇이 통했는지 알 수 있습니다.</p>${principles(m.k).map(p => chk('pp-' + esc(p.id), esc(p.name), (m.pr || []).includes(p.id), `data-pp="${esc(p.id)}"`)).join('')}${chk('prdone', '아무 원리도 안 쓴 작품입니다', m.prDone && !(m.pr || []).length, 'data-prdone="1"')}<div class="row nw"><input type="text" id="newpr" placeholder="시험할 원리 직접 적기" aria-label="시험할 원리 직접 적기"><button class="btn" data-a="addpr">더하기</button></div></details>`,
    memo: `<div class="card"><label class="f" for="m-ok">통한 것<textarea id="m-ok" data-m="ok" style="min-height:70px">${esc(m.ok || '')}</textarea></label><label class="f" for="m-ng">안 통한 것<textarea id="m-ng" data-m="ng" style="min-height:70px">${esc(m.ng || '')}</textarea></label><label class="f" for="m-note">메모<textarea id="m-note" data-m="note" style="min-height:70px">${esc(m.note || '')}</textarea></label></div>`,
  };
  return `${live ? `<p class="sm">${badge(m.k)} ${esc(m.s)}</p>` : ''}${ranksOf(m).map(w => { const s = stand(w); return s.r == null ? '' : `<button class="todo card" data-a="work" data-v="${esc(w.id)}"><span>${s.gone ? esc(dropText(w)) : `${esc(s.b)} <b>${s.r}위</b> <span class="mut xs">${md(s.d)}</span>`}</span><b>순위 기록</b></button>`; }).join('')}${(live ? ['log', 'diag', 'q4', 'q', 'pr', 'memo', 'cls', 'text'] : ['text', 'q4', 'diag', 'q', 'cls', 'pr', 'log', 'memo']).map(k => P[k]).join('')}<div><button class="btn" data-a="delmine">내 작품에서 지우기</button></div>`;
}
const prNames = m => principles(m.k).filter(p => (m.pr || []).includes(p.id)).map(p => esc(p.name)).join(', ') || (m.prDone ? '안 씀' : '표시 안 함');
const openMine = (m, then) => { openSheet(m.t || '내 작품', mineSheet, { m: clone(m), base: clone(m) }); if (then) then(); };
const getMine = id => clone(alive(id) || defOf(id));
/* 창에서 바뀐 칸만 저장하고, 그사이 다른 기기에서 온 칸은 받아들임 */
function saveMine(st) { const r = put(st.m, st.base); st.m = clone(r); st.base = clone(r); }
function scoreSheet() {
  const l = mine(ui.kind), s = C.principleScore(l, principles(ui.kind)), done = l.filter(m => C.perf(m).avg7 != null), blank = done.filter(m => !(m.pr || []).length && !m.prDone), V = { worked: ['통한 쪽', 'good'], not: ['안 통한 쪽', 'warn'], same: ['차이 없음', ''], few: ['근거 부족', 'warn'], tangled: ['나눌 수 없음', 'warn'], ahead: ['앞서는 중', ''], behind: ['뒤처지는 중', ''] };
  const names = a => a.map(m => `${esc(m.t)} ${nf(C.perf(m).avg7)}${C.perf(m).est7 ? '(어림)' : ''}`).join(', ');
  return `<div class="row">${badge(ui.kind)}<span class="sm">7일째 성과가 있는 작품 ${done.length}편</span></div>${blank.length ? `<p class="note">원리를 표시하지 않은 작품 ${blank.length}편은 세지 않았습니다: ${blank.map(m => esc(m.t)).join(', ')}</p>` : ''}
  <div class="card">${s.some(x => x.tried) ? '' : '<p class="sm">아직 원리를 표시한 작품이 없습니다. 내 작품을 열어 적용한 원리를 골라 주세요.</p>'}${s.filter(x => x.tried).sort((a, b) => b.nOn - a.nOn || b.tried - a.tried).map(x => `<div class="item"><div class="row sp"><b>${esc(x.p.name)}</b>${x.nOn ? `<span class="pill ${V[x.verdict][1]}">${V[x.verdict][0]}</span>` : '<span class="xs mut">기다리는 중</span>'}</div>${`<p class="sm">쓴 작품 ${x.nOn}편${x.nOn ? `: ${names(x.on)}` : ''}</p>${x.nOff && x.nOn ? `<p class="sm mut">안 쓴 작품 ${x.nOff}편: ${names(x.off)}</p>` : ''}${x.a30 != null ? `<p class="sm mut">쓴 작품의 30일까지 하루 평균 ${nf(x.a30)}회</p>` : ''}${x.verdict === 'tangled' ? '<p class="xs mut">모두 다른 원리와 함께 써서 어느 쪽 덕인지 알 수 없습니다. 하나만 쓴 작품이 있어야 합니다.</p>' : x.mixed ? `<p class="xs mut">${x.mixed}편은 다른 원리도 함께 썼습니다. 무엇이 통했는지 나누기 어렵습니다.</p>` : ''}${x.tried > x.nOn ? `<p class="sm mut">7일째를 기다리는 작품 ${x.tried - x.nOn}편</p>` : ''}`}</div>`).join('')}</div>${s.some(x => !x.tried) ? `<details class="card" id="d-un"><summary>아직 안 써 본 원리 ${s.filter(x => !x.tried).length}개</summary>${s.filter(x => !x.tried).map(x => `<p class="sm item">${esc(x.p.name)}</p>`).join('')}</details>` : ''}<p class="xs mut">숫자는 7일까지 하루 평균 대화입니다. 쓴 작품과 안 쓴 작품이 3편씩 모이면 앞서는지 보여 주고, 그 원리만 쓴 작품이 3편 넘고 우연으로 보기 어려울 때만 통한 쪽이라고 합니다.</p>
  ${l.filter(m => m.ok || m.ng).map(m => `<div class="card"><b>${esc(m.t)}</b>${m.ok ? `<p class="sm">통한 것: ${esc(m.ok)}</p>` : ''}${m.ng ? `<p class="sm">안 통한 것: ${esc(m.ng)}</p>` : ''}</div>`).join('')}`;
}

/* ───── 5. 비교 ───── */
function viewCmp() {
  const axs = C.AXES.filter(a => a.kinds === 'cs'), ax = axs.some(a => a.id === ui.cmp) ? ui.cmp : 'type', t = C.compare(prep('c'), prep('s'), ax, { minN: cfg().min }), min = cfg().min;
  const V = { c: ['캐챗에서 더 통함', 'c'], s: ['스챗에서 더 통함', 's'], same: ['비슷함', ''], weak: ['우연일 수 있음', ''] };
  const side = (k, n, p) => `<span class="nb"><b>${k}</b> ${n ? `${C.where(p)} <span class="mut">(${n}편)</span>` : '<span class="mut">자료 없음</span>'}</span>`;
  const row = r => `<div class="item"><div class="row sp"><b>${esc(r.v)}</b>${V[r.verdict] ? `<span class="pill ${V[r.verdict][1]}">${V[r.verdict][0]}</span>` : ''}</div><div class="track">${r.pc != null && r.ps != null && !t.early ? `<u style="left:${Math.min(r.pc, r.ps) * 100}%;width:${Math.abs(r.pc - r.ps) * 100}%"></u>` : ''}${r.pc != null ? `<i class="c ${r.nC < min ? 'thin' : ''}" style="left:${r.pc * 100}%" title="캐챗 ${C.topPct(r.pc)}"></i>` : ''}${r.ps != null && !t.early ? `<i class="s ${r.nS < min ? 'thin' : ''}" style="left:${r.ps * 100}%" title="스챗 ${C.topPct(r.ps)}"></i>` : ''}</div><p class="sm row">${side('캐챗', r.nC, r.pc)}${t.early ? '' : side('스챗', r.nS, r.ps)}</p></div>`;
  const ok = t.rows.filter(r => t.early ? r.nC >= min : r.verdict !== 'few'), only = k => t.early ? [] : t.rows.filter(r => !ok.includes(r) && (k === 'c' ? !r.nS : !r.nC)).map(r => esc(r.v)).join(', '), few = t.rows.filter(r => !ok.includes(r) && (t.early || r.nC && r.nS)), nr = few.filter(r => r.nC && r.nS).sort((a, b) => Math.max(0, min - a.nC) + Math.max(0, min - a.nS) - Math.max(0, min - b.nC) - Math.max(0, min - b.nS))[0], scale = '<div class="scale"><span>낮은 순위</span><span>가운데</span><span>높은 순위</span></div>';
  return `<h2>같은 소재, 어디서 더 통하나</h2>${t.early ? `<div class="note"><b>아직 판단하기 이름</b><br>스챗 자료 ${t.nS}/30편. 지금은 캐챗 위치만 보입니다.</div>` : ''}${filt(pick('cmp', '무엇으로 견줄까요', axs.map(a => [a.id, a.name]), ax))}
  <p class="row sm"><span class="lg"><i class="c"></i>캐챗 ${t.nC}편</span><span class="lg"><i class="s"></i>스챗 ${t.nS}편</span>${t.early ? '' : `<span class="mut">두 쪽 모두 ${t.depth}위까지</span>`}</p>
  ${ok.length ? `<section class="card">${scale}${ok.map(row).join('')}</section>` : !t.early ? `<p class="card sm">양쪽에 ${min}편씩 있는 항목이 아직 없습니다. ${toClass('s', ax).length ? '스챗 작품을 분류하면 늘어납니다.' : nr ? `가장 가까운 것은 ${esc(nr.v)}이고, ${[nr.nC < min && `캐챗 ${min - nr.nC}편`, nr.nS < min && `스챗 ${min - nr.nS}편`].filter(Boolean).join(', ')}이 더 필요합니다.` : '두 쪽에 함께 있는 항목이 아직 없습니다.'}</p>` : ''}
  ${few.length ? `<details class="card" id="d-few" ${ok.length ? '' : 'open'}><summary>근거 부족 ${few.length}개</summary>${scale}${few.map(row).join('')}</details>` : ''}${['c', 's'].map(k => only(k) ? `<p class="sm mut">${C.KIND_SHORT[k]}에만 있음: ${only(k)}</p>` : '').join('')}${!t.rows.length ? '<p class="sm">이 항목을 알 수 있는 작품이 없습니다.</p>' : ''}
  <p class="xs mut">대화 수는 견주지 않습니다. 각 종류의 랭킹 안에서 어디쯤 있는지로만 봅니다.</p>`;
}

/* ───── 설정·백업 ───── */
function setSheet() {
  const c = cfg(), n = Object.values(items).filter(x => !x.del).length, acc = db && uid && ready, bad = !localOK && (!acc || saveNote);
  return `<div class="card"><h3>백업 파일</h3><div class="row"><button class="btn pri" data-a="backup">백업 파일 받기</button><button class="btn" data-a="backcopy">백업 글 복사</button>${fileBtn('rest', '백업 불러오기', 'accept=".json,.txt,application/json,text/plain"')}</div><details id="d-rest"><summary>백업 글 붙여넣어 불러오기</summary><textarea id="resttext" aria-label="백업 글"></textarea><button class="btn" data-a="restext">불러오기</button></details><p class="xs mut">불러오면 지금 자료와 합칩니다. 지금 있는 기록은 지우지 않습니다.</p></div>
  <div class="card"><h3>저장</h3><p class="${bad ? 'err' : 'sm'}">${bad ? '지금은 어디에도 저장되지 않습니다. 백업 글을 복사해 두세요.' : acc ? '적는 즉시 이 기기와 내 Claude 계정에 저장됩니다. 다른 기기에서 열어도 이어집니다.' : '적는 즉시 이 기기의 브라우저에 저장됩니다. 브라우저 기록을 지우면 사라지니 백업 파일을 받아 두세요.'}</p><p class="sm mut">내가 넣거나 고친 것 ${n}개</p></div>
  <div class="card"><h3>판단 기준</h3><div class="g2"><label class="f" for="c-hit">상위권은 몇 위까지<input type="number" id="c-hit" data-cfg="hit" min="5" max="70" value="${c.hit}"></label><label class="f" for="c-min">근거 부족 기준(편)<input type="number" id="c-min" data-cfg="min" min="3" max="50" value="${c.min}"></label></div><p class="err" id="c-err" role="alert"></p><p class="xs mut">처음 값은 30위, 10편입니다. 스챗 30편 기준은 바꿀 수 없습니다.</p></div>
  <details class="card" id="d-src"><summary>분류는 이렇게 했습니다</summary><p class="sm">보고서 작품의 소재는 보고서의 유형 묶음을 그대로 썼습니다. 관계, 첫 사건, 감정, 자리, 태도, 첫 대사는 보고서에 남은 상황 한 줄을 Claude가 읽고 매긴 해석이고, 글로 알 수 없는 칸은 비웠습니다.</p><p class="sm">직접 넣은 작품은 낱말로 소재만 짐작해 두고, 분류하기를 눌러 채웁니다. 작품을 열면 고칠 수 있습니다.</p></details>
  <p class="xs mut">이 앱은 크랙에 접속하지 않습니다.</p>`;
}
const nameOf = id => { const w = id[0] === 'p' ? workOf(id.slice(2)) : items[id]; return id === 's:main' ? '설정' : id[0] === 'i' ? '소재 카드: ' + ((w.sit || w.why || '').slice(0, 24) || '빈 카드') : (w && w.t) || '(제목 없음)'; };
const backupText = () => JSON.stringify({ app: 'hitlab', v: 2, at: new Date().toISOString(), items });
function restore(text) {
  let j; try { j = JSON.parse(text); } catch (e) { toast('백업 파일이 아닙니다'); return; }
  if (!j || j.app !== 'hitlab' || !j.items || typeof j.items !== 'object') { toast('인기작 연구소 백업 파일이 아닙니다'); return; }
  let n = 0, back = 0, bad = 0; const diff = [];
  for (const id in j.items) { const it = C.cleanItem(id, j.items[id]); if (!it) { bad++; continue; } if (it.del) continue; const gone = items[id] && items[id].del; if (takeIn(id, it)) { n++; dirty.add(bucketOf(id)); } if (gone && items[id].del) { undrop(id); back++; } const c = C.lost(items[id], it); if (c) diff.push([id, it, c]); }
  cache = null; saveLocal(); syncSoon(); if (diff.length) { openSheet('백업과 지금이 다릅니다', () => `<p>${n || back ? `${n + back}개를 불러왔습니다. ` : ''}백업을 만든 뒤에 고치거나 지운 곳이 <b>${diff.reduce((s, x) => s + x[2], 0)}군데</b> 있습니다.</p><div class="card">${diff.slice(0, 12).map(([id, bk]) => `<div class="item"><p class="sm b">${esc(nameOf(id))}</p>${Object.entries({ t: '제목', s: '소개', s2: '소개', introText: '첫 화면 글', ok: '통한 것', ng: '안 통한 것', note: '메모', sit: '상황 문장', pub: '공개일' }).filter(([k]) => typeof bk[k] === 'string' && bk[k] && bk[k] !== (items[id] || {})[k]).map(([k, l]) => `<p class="xs">${l} 지금: ${esc(String((items[id] || {})[k] || '(비어 있음)').slice(0, 60))}<br><span class="mut">백업: ${esc(bk[k].slice(0, 60))}</span></p>`).join('')}${rowsGone(items[id], bk)}</div>`).join('')}${diff.length > 12 ? `<p class="sm item">그 밖에 ${diff.length - 12}개</p>` : ''}</div><div class="row"><button class="btn pri" data-a="close">지금 것 그대로 두기</button><button class="btn" data-a="overlay">백업 것으로 되살리기</button></div>`, { diff }, true); return; } closeAll(); toast([n || back ? `${n + back}개를 불러왔습니다` : '이미 모두 들어 있습니다', back && `지웠던 ${back}개도 되살렸습니다`, bad && `모양이 틀린 ${bad}개는 뺐습니다`].filter(Boolean).join('. '));
}

/* ───── 그리기 ───── */
const TABS = [['works', '작품'], ['analysis', '분석'], ['ideas', '소재'], ['mine', '내 작품'], ['cmp', '비교']];
function setKind(k) { ui.kind = k; ui.tier = ''; ui.snap = 'auto'; ui.n = 40; ui.q = ''; }
function render() {
  if (!SEED.length) return; const root = document.documentElement; root.dataset.kind = ui.kind; if (!TABS.some(t => t[0] === ui.tab)) ui.tab = 'works';
  for (const k of 'cs') $('k-' + k).setAttribute('aria-pressed', ui.kind === k);
  $('tabs').innerHTML = TABS.map(([v, l]) => `<button id="t-${v}" data-a="tab" data-v="${v}" ${ui.tab === v ? 'aria-current="page"' : ''}>${l}</button>`).join('');
  const m = $('main'), sig = m.contains(document.activeElement) ? sigOf(document.activeElement) : '', open = [...m.querySelectorAll('details[id][open]')].map(x => x.id);
  if (!safe(() => { m.innerHTML = { works: viewWorks, analysis: viewAnalysis, ideas: viewIdeas, mine: viewMine, cmp: viewCmp }[ui.tab](); })) m.innerHTML = '<div class="note">이 화면을 그리지 못했습니다. 적어 둔 기록은 그대로 있습니다. 설정·백업에서 백업 파일을 받아 Claude에게 보여 주세요.</div>';
  open.forEach(i => { if (m.querySelector('#' + i)) $(i).open = true; }); if (sig) { const e = m.querySelector(sig); if (e) e.focus({ preventScroll: true }); } saveUI(); status();
}
const go = t => { ui.tab = t; ui.n = 40; render(); scrollTo(0, 0); };
const clsTarget = (p, fn) => { if (p === 'wc') patchWork(S().id, fn); else { fn(S().m); saveMine(S()); } };
let lastTop = ''; const redrawDiag = say => { if (!$('diag')) return; const a = diagOf(S().m).top3.map(x => x.title).join(); $('diag').innerHTML = diagHTML(S().m); if (say && a !== say) toast('고칠 순서가 바뀌었습니다', { l: '보기', f: () => $('diag').scrollIntoView({ block: 'center' }) }); };
const topKey = () => diagOf(S().m).top3.map(x => x.title).join();
const rowsGone = (cur, bk) => { const c = cur || {}, L = (c.log || []), O = (c.obs || []), l = (bk.log || []).filter(x => { const y = L.find(z => z.d === x.d); return !y || ['v', 'cm', 'lk'].some(k => x[k] != null && x[k] !== y[k]); }).map(x => md(x.d)), o = (bk.obs || []).filter(x => { const y = O.find(z => z.d === x.d && (z.b || '') === (x.b || '')); return !y || ['r', 'talks', 'cm'].some(k => x[k] != null && x[k] !== y[k]); }).map(x => `${x.b || ''} ${md(x.d)}${x.r != null ? ' ' + x.r + '위' : ''}`), p = (n, a) => a.length ? `<p class="xs">지금과 다른 ${n}: ${esc(a.slice(0, 4).join(', '))}${a.length > 4 ? ` 밖에 ${a.length - 4}개` : ''}</p>` : ''; return p('성과 기록', l) + p('순위 기록', o); };
const goneToast = (msg, f, ms) => toast(msg, { l: '되돌리기', f }, ms);
const val = i => $(i).value.trim();
let genAt = 0;
const A = {
  usedraft: () => { const st = S(); st.text = draft(); if (!readPaste(st, st.text)) st.rows = null; drawSheet(); }, nodraft: () => { draft(''); $('dr').remove(); $('pt').focus(); },
  undoadd: (v, b) => { if (undoAdd && sure(b, '정말 되돌리기')) { const f = undoAdd; undoAdd = null; f(); } },
  tact: () => { const a = tact; hideToast(); if (a) a.f(); }, tip: () => { ui.tip = 1; render(); }, 'go-analysis': () => { ui.sub = 'sum'; go('analysis'); }, 'go-ideas': () => go('ideas'), 'go-mine': () => go('mine'),
  kind: v => { setKind(v); render(); scrollTo(0, 0); }, tab: v => { ui.q = ''; go(v); }, sub: v => { ui.sub = v; render(); }, axisgo: v => { ui.axis = v; ui.sub = 'feat'; go('analysis'); }, more: () => { ui.n += 60; render(); },
  close: closeAll, back1: popSheet, settings: () => openSheet('설정·백업', setSheet), snap: v => openSheet(v.split('|')[0] + ' ' + md(v.split('|')[1]), snapSheet, { id: v }),
  work: v => { const w = workOf(v); if (w) openSheet(w.t, workSheet, { id: v }); },
  list: (v, b) => { const a = LISTS[v].map(workOf).filter(Boolean); openSheet(b.dataset.l, () => `<p class="sm mut">${a.length}편. 원리만 보고 제목과 문장은 옮기지 마세요.</p><div class="panel">${a.slice().sort((x, y) => ((C.latest(x) || {}).r ?? 999) - ((C.latest(y) || {}).r ?? 999)).map(w => workRow(workOf(w.id) || w)).join('')}</div>`); },
  paste: () => openSheet('표 붙여넣기', pasteSheet, {}), capture: () => { capFiles = []; openSheet('캡처를 표로', captureSheet); }, askcap: () => runAsk('cap', capFiles.slice(0, imgMax)),
  capcopy: () => copy(C.prompts.capture(ui.kind, C.today()), '복사했습니다. 캡처와 함께 보내세요'), form: () => copy('| ' + C.PASTE_COLS.join(' | ') + ' |', '칸 이름을 복사했습니다'),
  read: () => { const st = S(); st.b = val('pd-b'); st.d = $('pd-d').value; st.out = $('pd-out').checked; if (readPaste(st, $('pt').value)) { drawSheet(); $('sheet').scrollTop = 0; } }, back: () => { S().rows = null; drawSheet(); }, commit: () => commit(S()),
  one: () => openSheet('한 편 적기', () => `<label class="f" for="n-t">제목<input type="text" id="n-t"></label><p class="err" id="n-err" role="alert"></p><label class="f" for="n-s">한 줄 소개<textarea id="n-s" style="min-height:70px"></textarea></label><label class="f" for="n-g">태그<input type="text" id="n-g" placeholder="순애, 소꿉친구"></label><div class="g2"><label class="f" for="n-b">랭킹<input type="text" id="n-b" placeholder="여성 주간"></label><label class="f" for="n-r">순위<input type="text" inputmode="numeric" id="n-r"></label><label class="f" for="n-k">대화 수<input type="text" id="n-k" placeholder="13.6K"></label><label class="f" for="n-c">댓글 수<input type="text" id="n-c" inputmode="numeric"></label><label class="f" for="n-p">공개일<input type="date" id="n-p"></label><label class="f" for="n-d">본 날짜<input type="date" id="n-d" max="${C.today()}" value="${C.today()}"></label></div><label class="f" for="n-src">출처<input type="text" id="n-src" value="직접 봄"></label>${chk('n-out', '안 뜬 작품입니다')}<div><button class="btn pri" data-a="onego">확인하기</button></div>`),
  onego: () => { const g = i => val('n-' + i).replace(/\|/g, '\\|').replace(/\s+/g, ' '); if (!g('t')) { $('n-err').textContent = '제목을 적어 주세요.'; $('n-t').focus(); return; } const st = { out: $('n-out').checked, d: g('d'), one: 1 }; if (readPaste(st, `| 제목 | 한줄소개 | 태그 | 랭킹 | 순위 | 대화 수 | 댓글 수 | 공개일 | 본 날짜 | 출처 |\n| ${['t', 's', 'g', 'b', 'r', 'k', 'c', 'p', 'd', 'src'].map(g).join(' | ')} |`)) openSheet('확인', pasteSheet, st); },
  addobs: () => { const r = C.rankCell('', val('o-r')).rank, t = C.num(val('o-t')), d = $('o-d').value, b = C.boardName(val('o-b')); if (val('o-t') && t == null || val('o-r') && r == null) { toast('숫자로 읽지 못했습니다. 1500이나 1.5K처럼 적어 주세요'); return; } if (r == null && t == null) { toast('순위나 대화 수를 숫자로 적어 주세요'); return; } if (!d || d > C.today()) { toast('본 날짜를 다시 골라 주세요'); return; } if (r != null && !b) { toast('어느 랭킹인지 적어 주세요'); $('o-b').focus(); return; } patchWork(S().id, p => { p.obs = C.addObs(p.obs || [], { d, b, r, talks: t }); }); drawSheet(); toast('기록을 더했습니다'); },
  delobs: (v, b) => { if (!sure(b)) return; const id = S().id; let old = null; patchWork(id, p => { old = (p.obs || []).find(o => o.d + '|' + (o.b || '') === v); p.obs = (p.obs || []).filter(o => o !== old); }); drawSheet(); if (old) goneToast('기록을 지웠습니다', () => { patchWork(id, p => { p.obs = C.addObs(p.obs || [], old); }); if (stack.length) drawSheet(); else render(); }); },
  hide: () => { patchWork(S().id, (p, w) => { p.hide = w.hide ? 0 : 1; }); drawSheet(); }, delwork: (v, b) => { if (!sure(b)) return; const id = S().id; drop(id); popSheet(); goneToast('작품을 지웠습니다', () => { undrop(id); if (stack.length) drawSheet(); else render(); }); },
  multi: (v, b) => { const ax = b.dataset.ax, p = b.dataset.p, k = p === 'mc' && topKey(); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); const cur = [...b.parentNode.querySelectorAll('[aria-pressed=true]')].map(x => x.dataset.v); clsTarget(p, o => { o.cls = Object.assign({}, o.cls, { [ax]: cur.length ? cur : '?' }); }); if (p === 'mc') redrawDiag(k); },
  classify: v => openSheet('한꺼번에 분류', classSheet, { axis: v || '' }, stack.length > 0 && top_().title === '등록했습니다'),
  ask: v => runAsk(v), askcopy: v => copy(ASK[v].prompt(), '지시문을 복사했습니다'), askapply: v => { const t = $('askin-' + v).value, say = s => { $('askmsg-' + v).textContent = s; }; if (!t.trim()) { say('받은 답을 붙여넣어 주세요.'); return; } const r = ASK[v].apply(t); if (r.ok) toast(r.msg); else say(r.msg); },
  gen: () => { if (Date.now() - genAt < 900) return; genAt = Date.now(); const g = allGaps(ui.kind), k = x => canonPick(x.pick), used = new Set(ideas(ui.kind).map(i => seatKey(i.pick || {}, i.src || []))); const top = topGaps(ui.kind, '', 3), fresh = [...top, ...g.sort((a, b) => (b.sure ? 1 : 0) - (a.sure ? 1 : 0) || b.d - a.d)].filter((x, i, a) => !used.has(k(x)) && !cardOf(ui.kind, x.pick) && a.findIndex(y => k(y) === k(x)) === i).filter((x, i, a) => !a.slice(0, i).some(y => twin(y.items, x.items))), out = fresh.slice(0, 3); if (!out.length) { toast(g.length ? '새 빈자리가 없습니다. 이미 모두 카드로 만들었습니다' : '지금 자료에는 빈자리가 없습니다. ' + nearGap(ui.kind, '')); return; } ui.idea = ''; out.reverse().forEach(x => newIdea(ui.kind, fillPick(ui.kind, x.pick), x.why, Object.keys(x.pick))); render(); toast(`카드 ${out.length}장을 만들었습니다`); },
  newidea: () => { const c = newIdea(ui.kind, {}, ''); openSheet('소재 카드', ideaSheet, { id: c.id }); }, gapidea: (v, b) => { const p = {}, vs = v.split('|'), ax = b.dataset.ax.split('|'); ax.forEach((a, i) => p[a] = vs[i]); const c = newIdea(ui.kind, fillPick(ui.kind, p), b.dataset.w, ax); openSheet('소재 카드', ideaSheet, { id: c.id }); toast('소재 화면에 카드를 만들었습니다'); },
  idea: v => openSheet('소재 카드', ideaSheet, { id: v }), ideacopy: v => { const c = items[v]; copy(oneLine(c), ideaNear(c).length ? '복사했습니다. 비슷한 작품이 있으니 꼭 바꾸세요' : '복사했습니다. 한 줄 제작에 붙여넣으세요'); },
  useopt: v => { const c = items[S().id]; put(Object.assign({}, c, { sit: c.opts[+v] })); drawSheet(); $('i-line').parentNode.scrollIntoView({ block: 'center' }); toast('문장을 넣었습니다', { l: '복사', f: () => A.ideacopy(c.id) }); }, refill: () => { const c = items[S().id], keep = {}; for (const a of c.src || []) if ((c.pick || {})[a]) keep[a] = c.pick[a]; put(Object.assign({}, c, { pick: fillPick(c.k, keep) })); drawSheet(); },
  tomine: () => { const c = items[S().id], had = c.made && alive(c.made); if (had) { openMine(had); return; } const cls = {}; for (const [k, v] of Object.entries(c.pick || {})) if (v) cls[k] = k === 'type' ? [v] : v; const m = put({ id: 'm:' + C.uid(), k: c.k, t: '', s: c.sit || '', plan: 1, cls, checks: {}, pr: [], note: c.why || '', gap: c.why || '', from: c.src || [] }); put(Object.assign({}, c, { made: m.id })); ui.tab = 'mine'; openMine(m); toast('내 작품에 만들었습니다. 제목을 적어 주세요'); },
  delidea: (v, b) => { if (!sure(b)) return; const id = S().id; drop(id); popSheet(); goneToast('카드를 지웠습니다', () => { undrop(id); render(); }); },
  revive: () => { const st = S(); undrop(st.m.id); st.m = clone(items[st.m.id]); st.base = clone(st.m); drawSheet(); },
  mine: v => openMine(getMine(v)), due: (v, b) => openMine(getMine(v), () => { const e = $('l-v'); e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); }), newmine: () => openMine({ id: 'm:' + C.uid(), k: ui.kind, t: '', s: '', checks: {}, pr: [], plan: 1 }),
  gocls: () => { const d = $('d-mcls'); d.open = true; d.scrollIntoView({ block: 'start' }); $('sheet').scrollTop -= 70; },
  check: (v, b) => { const k = topKey(), m = S().m, q = b.dataset.c, same = (m.checks || {})[q] === v; m.checks = Object.assign({}, m.checks); if (same) delete m.checks[q]; else m.checks[q] = v; saveMine(S()); b.parentNode.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b && !same)); if ($('qn')) $('qn').textContent = nAnsOf(m); redrawDiag(k); }, openq: () => { const d = $('d-q'); d.open = true; d.scrollIntoView({ block: 'start' }); $('sheet').scrollTop -= 70; },
  ignore: v => { S().m.ign = [...new Set([...(S().m.ign || []), ...v.split(',')])]; saveMine(S()); redrawDiag(); }, addpr: () => { const v = val('newpr'); if (!v) return; const m = S().m, key = 'pr_' + m.k, c = Object.assign({ id: 's:main' }, alive('s:main')); c[key] = [...new Set([...(c[key] || []), v])]; put(c); m.pr = [...new Set([...(m.pr || []), 'x-' + v])]; saveMine(S()); drawSheet(); },
  addlog: (next, btn) => { if (!$('l-v')) return; const st = S(), m = st.m, d = $('l-d').value, v = C.num(val('l-v')), cm = C.num(val('l-c')), lk = C.num(val('l-l')), er = t => { $('l-err').textContent = t; }; if (!d || d > C.today()) return er('날짜를 다시 골라 주세요.'); if (['l-v', 'l-c', 'l-l'].some(i => val(i) && C.num(val(i)) == null)) return er('숫자로 읽지 못했습니다. 1500이나 1.5K처럼 적어 주세요.'); if (v == null && cm == null && lk == null) return er('대화 수, 댓글, 좋아요 가운데 하나는 적어 주세요.'); if (m.pub && d < m.pub) return er('공개일보다 앞선 날짜입니다.'); const lv = (m.log || []).filter(x => x.v != null), before = lv.filter(x => x.d < d).pop(), after = lv.find(x => x.d > d), odd = v != null && (before && v < before.v ? before : after && v > after.v ? after : null); if (odd && st.okv !== d + v) { st.okv = d + v; return er(`${md(odd.d)}에 적은 ${C.fmt(odd.v)}보다 ${odd === before ? '적습니다' : '많습니다'}. 맞으면 한 번 더 누르세요.`); } const o = Object.assign({}, (m.log || []).find(x => x.d === d), { d }); if (v != null) o.v = v; if (cm != null) o.cm = cm; if (lk != null) o.lk = lk; m.log = (m.log || []).filter(x => x.d !== d).concat(o).sort((a, b) => a.d < b.d ? -1 : 1); if (m.plan) delete m.plan; saveMine(st); for (const i of ['l-v', 'l-c', 'l-l']) $(i).value = ''; if (next) { const nx = nextMine(st.m, d)[0]; if (!nx) { drawSheet(); toast('이 날짜 기록을 모두 적었습니다'); return; } next = nx.id; openSheet(nx.t || '내 작품', mineSheet, { m: getMine(next), base: getMine(next), day: d }, true); $('l-v').focus({ preventScroll: true }); toast(`‘${m.t}’ 기록을 저장했습니다`); return; } drawSheet(); const n = m.pub ? C.dayDiff(m.pub, d) : -1; toast([1, 3, 7, 30].includes(n) ? `저장했습니다. ${n}일째 칸에도 들어갔습니다` : '저장했습니다'); },
  dellog: (v, b) => { if (!sure(b)) return; const st = S(), old = st.m.log.find(x => x.d === v); st.m.log = st.m.log.filter(x => x.d !== v); saveMine(st); drawSheet(); goneToast('기록을 지웠습니다', () => { const c = clone(alive(st.m.id)); c.log = (c.log || []).concat(old); const r = put(c); if (stack.length && S() === st) { st.m = clone(r); st.base = clone(r); drawSheet(); } }); },
  delmine: (v, b) => { if (!sure(b)) return; const id = S().m.id, saved = alive(id) || defOf(id); if (saved) drop(id); popSheet(); if (saved) goneToast('내 작품에서 지웠습니다', () => { undrop(id); render(); }); }, score: () => openSheet('통한 원리', scoreSheet),
  backup: async () => { const name = `인기작 연구소 백업 ${C.today()}.json`; if (dl) { try { await dl.save({ filename: name, data: backupText() }); toast('백업 파일을 저장했습니다'); } catch (e) { toast(e.code === 'declined' ? '저장을 취소했습니다' : '파일을 저장하지 못했습니다. 백업 글 복사를 쓰세요'); } return; } if (window.claude) { toast('여기서는 파일을 받을 수 없습니다. 백업 글 복사를 쓰세요'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backupText()], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('백업 파일을 저장했습니다'); },
  overlay: () => { const d = S().diff, was = d.map(([id]) => clone(items[id])); for (const [id, bk] of d) put(C.overlay(items[id], bk)); closeAll(); goneToast(`${d.length}개를 백업 것으로 되살렸습니다`, () => { was.forEach(w => put(w)); render(); }, 20000); },
  backcopy: () => copy(backupText(), '백업 글을 복사했습니다'), restext: () => restore($('resttext').value),
};
const canonPick = p => C.canon(p || {});
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); else if (e.target === $('sheet')) popSheet(); });
document.addEventListener('paste', e => { if (e.target.id === 'pt') setTimeout(() => { if (stack.length && $('pt') && C.parsePaste($('pt').value, ui.kind).header) A.read(); }, 30); });
let qt; document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.i === 'q') { clearTimeout(qt); qt = setTimeout(() => { ui.q = t.value; ui.n = 40; const p = t.selectionStart; render(); const q = $('q'); if (q) { q.focus({ preventScroll: true }); q.setSelectionRange(p, p); } }, 300); }
  else if (d.i === 'paste') { draft(t.value); S().text = t.value; if ($('dr')) $('dr').remove(); $('pt-err').textContent = ''; }
  else if (d.i === 'sit') { const c = put(Object.assign({}, items[S().id], { sit: t.value })); $('i-warn').innerHTML = warnHTML(ideaNear(c), c.sit); $('i-line').textContent = oneLine(c); }
  else if (d.m && t.type !== 'date' && t.tagName !== 'SELECT') { S().m[d.m] = t.value; saveMine(S()); }
  else if (d.r) { const m = S().m, v = C.num(t.value), bad = t.value.trim() && v == null; $('r-err').textContent = bad ? '숫자로 읽지 못해 저장하지 않았습니다. 1500이나 1.5K처럼 적어 주세요.' : ''; t.setAttribute('aria-invalid', !!bad); if (bad) return; m.res = Object.assign({}, m.res); if (v == null) delete m.res[d.r]; else m.res[d.r] = v; if (m.plan) delete m.plan; saveMine(S()); $('perf').innerHTML = perfHTML(S().m); }
});
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset, v = t.value;
  if (t.id === 'pv-d' || t.id === 'pv-out') { const st = S(), fb = st.fillb; if (t.id === 'pv-out') st.out = t.checked; else if (v && v <= C.today()) st.d = v; const on = st.rows.map(r => r.on), to = st.rows.map(r => r.to), own = st.rows.map(r => r.own); readPaste(st, st.text); st.rows.forEach((r, i) => { r.on = on[i]; if (own[i]) r.own = own[i]; if (r.maybe.includes(to[i]) || !to[i]) r.to = to[i]; }); if (fb) st.rows.forEach(r => { if (r.rank != null && !r.board) { r.board = fb; r.fb = 1; } }); drawSheet(); }
  else if (d.keep) { S().keep = Object.assign({}, S().keep, { [d.keep]: v }); }
  else if (d.i === 'day') { ui.snap = ui.snap.split('|')[0] + '|' + v; ui.n = 40; render(); }
  else if (d.i === 'board') { const s = v[0] === '@' && snaps(ui.kind).find(x => x.b === v.slice(1) && x.n >= 5); ui.snapAuto = 0; ui.snap = s ? s.b + '|' + s.d : ''; ui.aud = v[0] === '@' ? '' : v; ui.n = 40; render(); }
  else if (['aud', 'sort', 'tier', 'axis', 'gap', 'cmp', 'idea'].includes(d.i)) { ui[d.i] = v; if (d.i === 'tier' && v && ui.snapAuto) ui.snap = ''; ui.n = 40; render(); }
  else if (d.cls) { const k = d.p === 'mc' && topKey(); clsTarget(d.p, o => { o.cls = Object.assign({}, o.cls, { [d.cls]: v || '?' }); }); if (d.p === 'mc') redrawDiag(k); }
  else if (d.tier) { patchWork(S().id, p => { if (v) p.tier = v; else delete p.tier; }); drawSheet(); }
  else if (d.wk) { patchWork(S().id, p => { p.k = v; }); drawSheet(); toast(`${C.josa(C.KIND_SHORT[v], '으로', '로')} 옮겼습니다`); }
  else if (d.pick) { const c = items[S().id]; put(Object.assign({}, c, { pick: Object.assign({}, c.pick, { [d.pick]: v }) })); drawSheet(); }
  else if (d.on) { S().rows[+d.on].on = t.checked; drawSheet(); } else if (d.own) { const r = S().rows[+d.own]; if (t.checked) r.own = sameName(r).id; else delete r.own; drawSheet(); } else if (d.to) { const r = S().rows[+d.to]; r.to = v; drawSheet(); } else if (d.fillb) { const st = S(); st.fillb = C.boardName(v); st.rows.forEach(r => { if (r.rank != null && (!r.board || r.fb)) { r.board = st.fillb; r.fb = 1; } }); if (clash(st).length || sameDay(st).length) drawSheet(); }
  else if (d.m === 'k') { S().m.k = v; saveMine(S()); ui.kind = v; render(); drawSheet(); }
  else if (d.m === 'pub') { if (v && (v < '2020' || v > '2100')) return; if (v) { S().m.pub = v; delete S().m.plan; } else delete S().m.pub; saveMine(S()); const m = S().m, r = C.fromLog(m); for (const n of [1, 3, 7, 30]) { $('rl-' + n).textContent = m.pub ? md(C.addDays(m.pub, n)) : ''; const e = $('r-' + n), k = 'd' + n; e.value = r.est[k] ? '' : C.fmt(r[k]); e.placeholder = r.est[k] ? '약 ' + C.fmt(rnd(r[k])) : ''; } if ($('pubhint')) $('pubhint').hidden = !!m.pub; $('perf').innerHTML = perfHTML(m); }
  else if (d.pp) { const m = S().m, s = new Set(m.pr || []); t.checked ? s.add(d.pp) : s.delete(d.pp); m.pr = [...s]; if (t.checked) { delete m.prDone; $('prdone').checked = false; } saveMine(S()); $('prn').innerHTML = prNames(S().m); } else if (d.prdone) { const m = S().m; if (t.checked) { m.prDone = 1; m.pr = []; document.querySelectorAll('[data-pp]').forEach(e => { e.checked = false; }); } else delete m.prDone; saveMine(S()); $('prn').innerHTML = prNames(S().m); }
  else if (d.cfg) { const n = parseInt(v, 10), lim = { hit: [5, 70], min: [3, 50] }[d.cfg], ok = n >= lim[0] && n <= lim[1]; $('c-err').textContent = ok ? '' : `${lim[0]}에서 ${lim[1]} 사이로 적어 주세요. 바꾸지 않았습니다.`; if (ok) put(Object.assign({ id: 's:main' }, alive('s:main'), { [d.cfg]: n })); }
  else if (t.id === 'rest' && t.files[0]) restore(await t.files[0].text());
  else if (t.id === 'cap' && t.files.length) { capFiles = [...t.files]; const over = capFiles.length > imgMax; drawSheet(); if (over) $('askmsg-cap').textContent = `${imgMax}장까지만 읽습니다. 나머지는 나눠서 해 주세요.`; capFiles = capFiles.slice(0, imgMax); }
});

function safe(fn) { try { fn(); return true; } catch (e) { console.error(e); return false; } }
fetch('data.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { SEED = d; connect(); render(); }, e => { console.error(e); $('main').innerHTML = '<div class="note">보고서 자료를 불러오지 못했습니다. 화면을 새로 고쳐 주세요. 적어 둔 기록은 그대로 있습니다.</div>'; });
})();
