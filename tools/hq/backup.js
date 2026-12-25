/* 크랙 본부 — 전체 백업, 되살리기, 각 도구의 옛 백업 파일 불러오기 */
(function (G) {
'use strict';
const HQ = G.HQ, A = G.HQAdapt, LS = localStorage;

/* ───── 전체 백업 ───── */
async function exportAll() {
  const store = {}; HQ.allKeys('hq/').forEach(k => store[k] = LS.getItem(k));
  const idb = {};
  for (const w of HQ.works()) { const name = HQ.idbName('taste', w.id); try { const d = await HQ.idbDump(name); if (d.projects.length) idb[name] = d; } catch (e) { } }
  return JSON.stringify({ app: 'crack-hq', v: 1, at: new Date().toISOString(), note: '크랙 본부 전체 백업. 작품, 기준표, 모든 도구의 자료가 들어 있습니다.', data: HQ.data, store, idb });
}
async function saveFile(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 15000); return 'saved';
  } catch (e) { }
  try { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return 'shared'; } } catch (e) { }
  return 'fail';
}
async function backupNow() {
  A.pullAll();
  const text = await exportAll(), name = `크랙본부_전체백업_${HQ.today()}.json`, r = await saveFile(name, text);
  if (r !== 'fail') {
    HQ.data.settings.lastBackup = Date.now(); HQ.save();
    try { const s = A.studio.open(); s.docs['s-backup'] = { k: 's', at: Date.now() }; A.studio.write(s); for (const w of HQ.works()) { const c = HQ.room('convert', w.id), u = c.json('onesource.ui'); if (u) { u.lastBackup = Date.now(); c.set('onesource.ui', u); } } } catch (e) { console.error(e); }
  }
  return { result: r, name, size: text.length, text };
}
async function restoreAll(j) {
  if (!j || j.app !== 'crack-hq' || !j.data || !Array.isArray(j.data.works)) throw new Error('크랙 본부 전체 백업 파일이 아닙니다.');
  const before = await exportAll();   // 되살리다 실패하면 원래대로 돌린다
  const olds = HQ.works().map(w => HQ.idbName('taste', w.id));
  const put = async b => { HQ.allKeys('hq/').forEach(k => LS.removeItem(k)); for (const k in b.store || {}) if (k.startsWith('hq/')) LS.setItem(k, b.store[k]); LS.setItem('hq.data', JSON.stringify(b.data)); for (const n of olds) if (!(b.idb || {})[n]) await HQ.idbDrop(n); for (const n in b.idb || {}) await HQ.idbFill(n, b.idb[n], true); };
  try { await put(j); } catch (e) { try { await put(JSON.parse(before)); } catch (x) { } HQ.load(); throw new Error('저장 공간이 모자라 되살리지 못했습니다. 원래 자료는 그대로입니다.'); }
  HQ.load(); HQ.data.settings.lastBackup = Math.max(Date.parse(j.at) || 0, HQ.data.settings.lastBackup || 0) || undefined; HQ.save();
  return `작품 ${j.data.works.length}편과 도구 자료를 되살렸습니다.`;
}

/* ───── 각 도구의 옛 백업 파일 알아보기 ───── */
const KINDS = [
  { app: 'crack-hq', name: '크랙 본부 전체 백업', test: j => j.app === 'crack-hq' && j.data, full: true },
  { app: 'crack-studio', name: '크랙 작업실', tool: 'studio', test: j => j.app === 'crack-studio' && j.docs && typeof j.docs === 'object', all: true,
    count: j => { const n = k => Object.values(j.docs).filter(d => d && d.k === k).length; return `작품 ${n('w')}편, 메모리 ${n('m')}개, 저장한 캐릭터 ${n('l')}개`; } },
  { app: 'character-break-test', name: '캐릭터 붕괴 시험기', tool: 'breaker', test: j => j.app === 'character-break-test' && Array.isArray(j.chars) },
  { app: 'onesource-backup', name: '원소스 변환기', tool: 'convert', test: j => j.kind === 'onesource-backup' && Array.isArray(j.works) },
  { app: 'crack-virtual-user-test', name: '가상 유저 시험장', tool: 'users', test: j => j.app === 'crack-virtual-user-test' && Array.isArray(j.works) },
  { app: 'crack-keywordbook', name: '키워드북 제작기', tool: 'keyword', test: j => j.app === 'crack-keywordbook' && Array.isArray(j.projects) },
  { app: 'bunki', name: '분기 지도', tool: 'branch', test: j => j.app === 'bunki' && Array.isArray(j.works) },
  { app: 'taste-maker', name: '3분 맛보기 제작기', tool: 'taste', test: j => j.app === 'taste-maker' && Array.isArray(j.projects) },
  { app: 'gunghap-maker', name: '궁합 테스트 제작기', tool: 'match', test: j => j.app === 'gunghap-maker' && j.state && Array.isArray(j.state.chars), all: true, count: j => `캐릭터 ${j.state.chars.length}명. 지금 본부에 있는 궁합 테스트는 이 내용으로 바뀝니다.` },
  { app: 'crack-material-lab', name: '신작 소재 실험실', tool: 'ideas', test: j => j.app === 'crack-material-lab' && j.state && typeof j.state === 'object', all: true, count: j => `보관함 소재 ${(j.state.shelf || []).length}개, 기획서 ${Object.keys(j.state.plans || {}).length}개` },
  { app: 'hitlab', name: '인기작 연구소', tool: 'lab', test: j => j.app === 'hitlab' && j.items && typeof j.items === 'object', all: true, count: j => `자료 ${Object.keys(j.items).length}건` },
];
/* 파일 내용을 읽고 무엇인지 알려 준다. 작품마다 방이 따로인 도구는 안에 든 작품 목록을 돌려준다 */
function detect(text) {
  let j; try { j = JSON.parse(String(text).replace(/^\ufeff/, '').trim()); } catch (e) { return { error: '파일을 읽지 못했습니다. 내용이 잘렸거나 백업 파일이 아닙니다.' }; }
  if (!j || typeof j !== 'object') return { error: '백업 파일이 아닙니다.' };
  const k = KINDS.find(x => { try { return x.test(j); } catch (e) { return false; } });
  if (!k) return { error: '어느 도구의 백업인지 알 수 없습니다. 크랙 본부나 크랙 도구에서 받은 .json 파일을 골라 주세요.' };
  const d = { kind: k, json: j };
  if (k.full) d.info = `작품 ${j.data.works.length}편` + (j.at ? ` · ${String(j.at).slice(0, 10)}에 저장` : '') + '. 지금 본부에 있는 자료는 모두 이 백업으로 바뀝니다.';
  else if (k.all) d.info = k.count(j);
  else {
    d.list = A[k.tool].importList(j).map(x => {
      const guess = HQ.works().find(w => w.title && (w.title === x.name || A.firstName(w) === x.name));
      return Object.assign(x, { to: guess ? guess.id : 'new' });
    });
    d.info = `작품 ${d.list.length}개`;
  }
  return d;
}
/* 옛 작업실 백업: 같은 제목의 작품이 본부에 있으면 그 작품에 붙이고, 없으면 새로 등록한다 */
function importStudio(j) {
  const s = A.studio.open(), map = {}; let nw = 0;
  for (const [id, d] of Object.entries(j.docs)) if (d && d.k === 'w') {
    const w = !d.x && HQ.works().find(x => x.title && x.title === d.name);
    if (w) { map[id] = A.studio.sid(w); const cur = s.docs[map[id]] || {}; s.docs[map[id]] = Object.assign({}, d, cur, { prompt: cur.prompt || d.prompt, profile: cur.profile || d.profile, chars: cur.chars || d.chars }); w.links.studio = map[id]; if (!w.prompt && d.prompt) w.prompt = d.prompt; if (!w.profile && d.profile) w.profile = d.profile; if (!w.chars && d.chars) w.chars = d.chars; }
    else { map[id] = id; s.docs[id] = d; if (!d.x) nw++; }
  }
  for (const [id, d] of Object.entries(j.docs)) {
    if (!d || d.k === 'w' || d.k === 's') continue;
    if (d.w) {   // 메모리·날짜별 기록·글자 칸·이전 글·지운 기록은 작품 번호를 새 작품에 맞춘다
      const to = map[d.w]; if (!to) continue; const nd = Object.assign({}, d, { w: to });
      const nid = d.k === 'r' ? 'r-' + to + '-' + d.m : d.k === 'h' ? 'h-' + to + '-' + (d.f || 'x') : id, old = s.docs[nid];
      s.docs[nid] = d.k === 'r' && old ? Object.assign({}, old, { days: Object.assign({}, nd.days, old.days) }) : d.k === 'h' && old ? Object.assign({}, old, { v: [...(nd.v || []), ...(old.v || [])].sort((a, b) => a.t - b.t).slice(-8) }) : nd;
    }
    else s.docs[id] = d;
  }
  A.studio.write(s); HQ.save(true); A.studio.pull(); HQ.save();
  return `작업실 자료를 넣었습니다. 새로 등록한 작품 ${nw}편.`;
}
/* 고른 대로 넣는다. targets: 목록 순서대로 작품 번호나 'new' */
async function applyImport(d) {
  const k = d.kind, j = d.json;
  if (k.full) return restoreAll(j);
  if (k.tool === 'studio') return importStudio(j);
  if (k.all) return A[k.tool].importAll(j);
  let made = 0;
  for (const x of d.list) {
    if (x.to === 'skip') continue;
    let w = x.to === 'new' ? null : HQ.get(x.to);
    if (!w) { const base = A[k.tool].newWork(x.raw); w = HQ.fixWork(HQ.blankWork(base)); if (!w.title) w.title = x.name; HQ.data.works.unshift(w); made++; }
    await A[k.tool].importOne(w, HQ.clone(x.raw), x.extra);
    w.up = Date.now();
  }
  HQ.save();
  return `${k.name} 작품 ${d.list.filter(x => x.to !== 'skip').length}개를 넣었습니다.` + (made ? ` 새로 등록한 작품 ${made}편.` : '');
}

G.HQBackup = { exportAll, backupNow, restoreAll, detect, applyImport, saveFile, KINDS };
})(window);
