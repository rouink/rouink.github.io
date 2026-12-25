/* 크랙 본부 — 공용 자료(작품·기준표·단계·버전·성과)와 도구 연결 */
(function (G) {
'use strict';
const LS = localStorage, KEY = 'hq.data';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const str = v => v == null ? '' : String(v);
const fmt = n => n == null ? '–' : Number(n).toLocaleString('ko-KR');
const J = (s, f) => { try { const v = JSON.parse(s); return v == null ? f : v; } catch (e) { return f; } };
/* 받침에 맞는 조사 */
const jo = (t, a, b) => { const c = str(t).charCodeAt(str(t).length - 1) - 0xAC00; return c < 0 || c > 11171 ? a + '(' + b + ')' : c % 28 ? a : b; };
const clone = o => JSON.parse(JSON.stringify(o));

const STAGES = ['소재', '기획', '제작', '점검', '공개', '성과'];
const KIND = { c: '캐챗', s: '스챗' }, KINDL = { c: '캐릭터챗', s: '스토리챗' };
const EXCL = { '': '아직 안 정함', none: '독점 아님', only: '크랙 온리', orig: '크랙 오리지널' };
const isLocked = w => w.excl !== 'none';   // 변환기와 같은 규칙: "독점 아님"으로 정한 작품만 다른 플랫폼 출력이 열린다

/* 기준표: 캐챗과 스챗을 따로 둔다. under=true면 "미만", 아니면 "이하". max가 없으면 "확인 필요" */
const DEF_LIMITS = {
  c: [
    { k: 'prompt', n: '프롬프트', max: 2000, under: true },
    { k: 'profile', n: '프로필', max: 500, under: true },
    { k: 'first', n: '첫 장면', max: null },
    { k: 'note', n: '유저노트', max: 2000 },
    { k: 'memB', n: '메모리 내용', max: 300 },
    { k: 'memT', n: '메모리 제목', max: 20 },
  ],
  s: [
    { k: 'prompt', n: '커스텀 프롬프트', max: 7000, memo: '원소스 변환기에 들어 있던 값이에요. 크랙 화면에서 한 번 확인해 주세요.' },
    { k: 'first', n: '시작 상황', max: 1000 },
    { k: 'band', n: '스탯 구간 설명 (스탯마다 최대 4구간)', max: 100 },
    { k: 'key', n: '키워드북 항목', max: 400 },
    { k: 'memB', n: '메모리 내용', max: 300 },
    { k: 'memT', n: '메모리 제목', max: 20 },
  ],
};

/* 작품에 적는 칸. kinds: 어느 종류에 보이는지 */
const FIELDS = [
  { k: 'idea', n: '소재 한 줄', kinds: 'cs', rows: 2, ph: '어떤 이야기인지 한 줄로' },
  { k: 'one', n: '한줄소개', kinds: 'cs', rows: 2 },
  { k: 'detail', n: '상세 설명', kinds: 'cs', rows: 6 },
  { k: 'chars', n: '캐릭터 이름', kinds: 'cs', rows: 0, ph: '한서령, 서령  (쉼표로 나눠서)' },
  { k: 'keep', n: 'Ⓒ로 바꾸지 않을 말', kinds: 'cs', rows: 0, ph: '이름과 겹치는 낱말 (비워 두어도 됩니다)' },
  { k: 'prompt', n: { c: '프롬프트', s: '커스텀 프롬프트' }, kinds: 'cs', rows: 12, lim: 'prompt', conv: 1 },
  { k: 'profile', n: '프로필', kinds: 'c', rows: 6, lim: 'profile', conv: 1 },
  { k: 'first', n: { c: '첫 장면', s: '시작 상황' }, kinds: 'cs', rows: 8, lim: 'first', conv: 1 },
  { k: 'lines', n: '예시 대사', kinds: 'c', rows: 5 },
  { k: 'lore', n: '설정 원문 (키워드북으로 나눌 글)', kinds: 's', rows: 10 },
  { k: 'memo', n: '기획 메모', kinds: 'cs', rows: 4 },
];
const SNAP = ['title', 'one', 'detail', 'prompt', 'profile', 'first', 'lines', 'lore'];   // 버전에 남기는 칸
const fieldName = (f, kind) => typeof f.n === 'string' ? f.n : f.n[kind];

/* 도구 목록. scope: work=작품마다 방이 따로, global=모든 작품이 한 방 */
const TOOLS = [
  { id: 'ideas', name: '신작 소재 실험실', short: '소재 실험실', scope: 'global', kinds: 'cs', st: 0, desc: '소재 카드를 뽑고, 한줄소개를 맞대결시키고, 기획서 초안을 만듭니다.' },
  { id: 'lab', name: '인기작 연구소', short: '연구소', scope: 'global', kinds: 'cs', st: 0, desc: '인기작을 모아 견주고, 빈자리 소재를 찾고, 내 작품을 진단합니다. 캐챗·스챗 자료가 따로입니다.' },
  { id: 'studio', name: '크랙 작업실', short: '작업실', scope: 'global', kinds: 'cs', st: 2, desc: '글자 수 검사, Ⓤ·Ⓒ 바꾸기, 메모리, 날짜별 성과 그래프, 이미지 프롬프트.' },
  { id: 'keyword', name: '키워드북 제작기', short: '키워드북', scope: 'work', kinds: 's', st: 2, desc: '설정 글을 400자 항목으로 나누고, 키워드를 고르고, 시험 대사로 켜지는지 봅니다.' },
  { id: 'branch', name: '분기 지도', short: '분기 지도', scope: 'work', kinds: 's', st: 2, desc: '장면·선택지·조건·엔딩을 선으로 잇고, 검사와 직접 플레이를 거쳐 문장으로 내보냅니다.' },
  { id: 'breaker', name: '캐릭터 붕괴 시험기', short: '붕괴 시험기', scope: 'work', kinds: 'c', st: 3, desc: '시험 대사 30개로 말투·성격·설정·관계·유저 사칭이 무너지는지 채점하고 고칩니다.' },
  { id: 'users', name: '가상 유저 시험장', short: '유저 시험장', scope: 'work', kinds: 'cs', st: 3, desc: '소개 글과 첫 장면에 성향이 다른 가상 유저 10명이 어떻게 반응할지 봅니다.' },
  { id: 'convert', name: '원소스 변환기', short: '변환기', scope: 'work', kinds: 'cs', st: 4, desc: '원본 설정 하나를 플랫폼별 글자 수에 맞춰 나눕니다. 독점작은 크랙 말고는 잠깁니다.' },
  { id: 'taste', name: '3분 맛보기 제작기', short: '맛보기', scope: 'work', kinds: 'cs', st: 4, desc: '3분짜리 체험 페이지를 만들어 GitHub Pages용 zip으로 내보냅니다.' },
  { id: 'match', name: '캐릭터 궁합 테스트 제작기', short: '궁합 테스트', scope: 'global', kinds: 'cs', st: 4, desc: '내 캐릭터들로 궁합 테스트 페이지를 만들어 홍보에 씁니다.' },
  { id: 'memory', name: '메모리 요약봇', short: '메모리', scope: 'work', kinds: 'cs', st: 5, desc: '길어진 대화의 요약 메모리를 적은 개수로 줄입니다.' },
];
const tool = id => TOOLS.find(t => t.id === id);

/* ───────── 자료 읽고 쓰기 ───────── */
let D = null;
const subs = new Set();
function blankWork(o) {
  const w = { id: uid(), title: '', kind: 'c', excl: '', idea: '', one: '', detail: '', chars: '', keep: '', prompt: '', profile: '', first: '', lines: '', lore: '', memo: '', link: '', pub: '', goal: 100, checks: {}, tool: {}, links: {}, sync: {}, versions: [], perf: {}, kb: [], at: Date.now(), up: Date.now() };
  return Object.assign(w, o || {});
}
function fixWork(w) {
  const b = blankWork({ id: w.id || uid() });
  for (const k in b) if (w[k] == null || (typeof b[k] === 'object' && typeof w[k] !== 'object')) w[k] = b[k];
  if (!KIND[w.kind]) w.kind = 'c'; if (!(w.excl in EXCL)) w.excl = '';
  return w;
}
function load() {
  D = J(LS.getItem(KEY), null);
  if (!D || typeof D !== 'object') D = { v: 1, works: [], settings: {}, limits: clone(DEF_LIMITS) };
  if (!Array.isArray(D.works)) D.works = []; D.works.forEach(fixWork);
  D.settings = D.settings || {}; if (!D.settings.firstAt) D.settings.firstAt = Date.now();
  D.limits = D.limits || {};
  for (const k of ['c', 's']) {   // 새 버전에서 기준 항목이 늘어도 사용자가 고친 값은 지킨다
    const cur = Array.isArray(D.limits[k]) ? D.limits[k] : [];
    D.limits[k] = DEF_LIMITS[k].map(d => Object.assign({}, d, cur.find(x => x.k === d.k) || {}, { n: d.n }));
  }
  return D;
}
let saveOK = true;
function save(quiet) {
  try { LS.setItem(KEY, JSON.stringify(D)); saveOK = true; } catch (e) { saveOK = false; }
  if (!quiet) subs.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  return saveOK;
}
const works = () => D.works;
const get = id => D.works.find(w => w.id === id) || null;
function addWork(o) { const w = fixWork(blankWork(o)); D.works.unshift(w); save(); return w; }
function update(id, patch, quiet) { const w = get(id); if (!w) return null; Object.assign(w, patch); w.up = Date.now(); save(quiet); return w; }
function limitsFor(kind) { return D.limits[kind] || []; }
function limit(kind, key) { return limitsFor(kind).find(x => x.k === key) || null; }
const cap = L => L && L.max ? (L.under ? L.max - 1 : L.max) : Infinity;
const capText = L => !L || !L.max ? '한도 확인 필요' : fmt(L.max) + '자 ' + (L.under ? '미만' : '이하');

/* {user}→Ⓤ, {char}·캐릭터 이름→Ⓒ. 크랙 작업실 2.0의 규칙을 그대로 쓴다. 글자 수는 바꾼 뒤의 글로 센다 */
const U_='(?:[uU][sS][eE][rR]|유저)',C_='(?:[cC][hH][aA][rR](?:[aA][cC][tT][eE][rR])?|캐릭터)';
const TOK=`(\\{\\{\\s*${U_}\\s*\\}\\}|\\{\\s*${U_}\\s*\\})|(\\{\\{\\s*${C_}\\s*\\}\\}|\\{\\s*${C_}\\s*\\})`;
const wordsOf=s=>[...new Set(String(s||'').split(/[,，\n]/).map(x=>x.trim()).filter(Boolean))].sort((a,b)=>b.length-a.length);
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),reCache=new Map();
function reFor(w){
  const key=(w?.chars||'')+'\u0001'+(w?.keep||'');let r=reCache.get(key);if(r)return r;
  const names=wordsOf(w?.chars).filter(x=>x.length>1),keep=wordsOf(w?.keep);
  r={names,re:new RegExp(TOK+'|('+(keep.length?keep.map(rx).join('|'):'\\b\\B')+')'+(names.length?'|('+names.map(rx).join('|')+')':''),'g')};
  if(reCache.size>50)reCache.clear();reCache.set(key,r);return r;
}
// 이름 뒤에 올 수 있는 말(조사 등). 그 밖의 한글이 붙으면 다른 낱말로 보고 바꾸지 않는다
const PART=/^(?:[은는이가을를의에와과도만로께야아여님씨랑들라네]|으로|한테|하고|하며|처럼|보다|까지|부터|조차|마저|뿐|같|답|였|입니|지만|예요|인데|인가|인지|일까|일지|밖에|보고|대로|마다|이나|든지|군|양|쌤|형|누나|언니|오빠|선배|선생|끼리|더러|쯤|다운|(?:다|인|임|죠)(?![가-힣]))/;
function convert2(text,w){
  const src=String(text||''),{re}=reFor(w),parts=[];let u=0,c=0,n=0,last=0,m;re.lastIndex=0;
  const lit=(a,b)=>{if(b>a){const p=parts.at(-1);if(p&&!p[0])p[1]+=src.slice(a,b);else parts.push(['',src.slice(a,b),,a])}};
  while((m=re.exec(src))){
    if(!m[0]){re.lastIndex++;continue}
    const i=m.index,j=i+m[0].length;let k='',nk='';
    if(m[1])k='u';else if(m[2])k='c';
    else if(m[4]){const pv=src[i-1]||'',nx=src.slice(j,j+3),lat=/[A-Za-z]$/.test(m[4]);
      if(!/[가-힣A-Za-z]/.test(pv)&&(lat?!/^[A-Za-z]/.test(nx):!/^[가-힣]/.test(nx)||PART.test(nx)))k='c';else{re.lastIndex=i+1;if(!/[가-힣A-Za-z]/.test(pv))nk='n'}}
    if(k){lit(last,i);parts.push([k,k==='u'?'Ⓤ':'Ⓒ',,i]);k==='u'?u++:c++;last=j;if(k==='c'&&m[4]){const af=/^[가-힣A-Za-z]*(?: +[가-힣A-Za-z]+)?/.exec(src.slice(j,j+40))[0],be=af.includes(' ')?'':/(?:^|\s)([가-힣A-Za-z]+ +)$/.exec(src.slice(Math.max(0,i-40),i))?.[1]||'';parts.at(-1)[2]=be+m[4]+(af.includes(' ')?af.replace(/( +[가-힣]{2,}?)(?:에게서|에서|에게|으로|은|는|가|을|를|의|에|도|로|와|과)$/,'$1'):af)}}
    else if(nk){lit(last,i);parts.push(['n',m[4],,i]);n++;last=j;re.lastIndex=j}
  }
  lit(last,src.length);
  return{parts,s:parts.map(p=>p[1]).join(''),u,c,n};
}
const convert = (text, w) => convert2(text, w);
const count = (w, k) => { const f = FIELDS.find(x => x.k === k); return (f && f.conv ? convert(w[k], w).s : str(w[k])).length; };
const over = (w, k) => { const f = FIELDS.find(x => x.k === k); if (!f || !f.lim) return 0; const n = count(w, k), m = cap(limit(w.kind, f.lim)); return n > m ? n - m : 0; };

/* ───────── 버전 ───────── */
const snapOf = w => { const o = {}; SNAP.forEach(k => o[k] = str(w[k])); return o; };
const sameSnap = (a, b) => SNAP.every(k => str(a[k]) === str(b[k]));
function snap(w, label, from) {   // 마지막 버전과 내용이 같으면 남기지 않는다
  const s = snapOf(w), last = w.versions[0];
  if (!SNAP.some(k => s[k].trim())) return null;
  if (last && sameSnap(last.snap, s)) return null;
  const v = { id: uid(), no: (last ? last.no : 0) + 1, at: Date.now(), label: label || '', from: from || '', snap: s };
  w.versions.unshift(v); if (w.versions.length > 40) w.versions.length = 40;
  w.up = Date.now(); save(); return v;
}
function restoreVersion(w, vid) { const v = w.versions.find(x => x.id === vid); if (!v) return; snap(w, '되돌리기 전 자동 저장', 'hq'); Object.assign(w, v.snap); w.up = Date.now(); save(); snap(w, v.no + '번 버전으로 되돌림', 'hq'); }
const changedSinceVersion = w => { const s = snapOf(w); if (!SNAP.some(k => s[k].trim())) return false; return !w.versions[0] || !sameSnap(w.versions[0].snap, s); };

/* ───────── 성과 ───────── */
const PERF = [['v', '조회수'], ['c', '댓글'], ['l', '좋아요'], ['p', '플레이'], ['t', '대화 수']];
function perfSet(w, date, val) {
  const cur = Object.assign({}, w.perf[date] || {}); for (const [k] of PERF) if (k in val) { if (val[k] == null || val[k] === '') delete cur[k]; else cur[k] = +val[k]; }
  if (Object.keys(cur).length) w.perf[date] = cur; else delete w.perf[date];
  w.up = Date.now();
}
const perfDates = w => Object.keys(w.perf).sort();
function perfLast(w, k) { const ds = perfDates(w); for (let i = ds.length - 1; i >= 0; i--) if (w.perf[ds[i]][k] != null) return { date: ds[i], v: w.perf[ds[i]][k] }; return null; }
const num = s => { s = String(s == null ? '' : s).replace(/[,\s]/g, ''); if (!s) return null; const m = /^(\d+(?:\.\d+)?)([천만kK]?)$/.exec(s); return m ? Math.round(+m[1] * ({ 천: 1e3, k: 1e3, K: 1e3, 만: 1e4 }[m[2]] || 1)) : NaN; };

/* ───────── 단계와 다음 할 일 ───────── */
function steps(w) {
  const has = k => !!str(w[k]).trim(), fit = k => has(k) && !over(w, k), T = w.tool || {}, c = w.kind === 'c';
  const lab = (k, name) => !has(k) ? name + ' 쓰기' : over(w, k) ? `${name} 줄이기 (${fmt(over(w, k))}자 넘음)` : name + ' 쓰기';
  const a = [
    { id: 'idea', st: 0, label: '소재 한 줄 정하기', tool: 'ideas', edit: 'idea', auto: has('idea') || has('prompt') || has('pub') },   // 이미 쓴 글이나 공개일이 있으면 소재는 정해진 것으로 본다
    { id: 'plan', st: 1, label: '제목·한줄소개·캐릭터 이름 채우기', edit: !has('title') ? 'title' : !has('one') ? 'one' : 'chars', auto: has('title') && has('one') && has('chars') },
    { id: 'excl', st: 1, label: '독점 여부 정하기', edit: 'excl', auto: w.excl !== '' },
  ];
  if (c) a.push(
    { id: 'prompt', st: 2, label: lab('prompt', '프롬프트'), tool: 'studio', auto: fit('prompt') },
    { id: 'profile', st: 2, label: lab('profile', '프로필'), tool: 'studio', auto: fit('profile') },
    { id: 'first', st: 2, label: '첫 장면 쓰기', tool: 'studio', auto: has('first') },
    { id: 'breaker', st: 3, label: '캐릭터 붕괴 시험하기', tool: 'breaker', auto: !!(T.breaker && T.breaker.pct != null) },
    { id: 'users', st: 3, label: '가상 유저 반응 보기', tool: 'users', auto: !!(T.users && T.users.n) });
  else a.push(
    { id: 'prompt', st: 2, label: lab('prompt', '커스텀 프롬프트'), tool: 'studio', auto: fit('prompt') },
    { id: 'first', st: 2, label: lab('first', '시작 상황'), tool: 'studio', auto: fit('first') },
    { id: 'keyword', st: 2, label: '키워드북 만들기', tool: 'keyword', auto: !!(T.keyword && T.keyword.n) },
    { id: 'branch', st: 2, label: '분기 지도 그리기', tool: 'branch', auto: !!(T.branch && T.branch.scenes > 1 && T.branch.ends) },
    { id: 'kwtest', st: 3, label: '키워드북을 시험 대사로 돌려 보기', tool: 'keyword', auto: !!(T.keyword && T.keyword.tests) },
    { id: 'play', st: 3, label: '분기 지도 검사하고 직접 플레이하기', tool: 'branch', auto: !!(T.branch && T.branch.found) },
    { id: 'users', st: 3, label: '가상 유저 반응 보기', tool: 'users', auto: !!(T.users && T.users.n) });
  a.push(
    { id: 'pub', st: 4, label: '크랙에 올리고 주소와 공개일 적기', edit: !has('link') ? 'link' : 'pub', auto: has('link') && has('pub') },
    { id: 'taste', st: 4, label: '3분 맛보기 페이지 만들기', tool: 'taste', opt: 1, auto: !!T.taste },
    { id: 'match', st: 4, label: '궁합 테스트에 캐릭터 넣기', tool: 'match', opt: 1, auto: !!T.match },
    { id: 'convert', st: 4, label: isLocked(w) ? (w.excl ? `다른 플랫폼 출력 — ${EXCL[w.excl]}라 잠김` : '다른 플랫폼 출력 — 독점 여부를 정하면 열림') : '다른 플랫폼용으로 바꾸기', tool: 'convert', opt: 1, locked: isLocked(w), auto: !!T.convert });
  for (const d of [1, 3, 7, 30]) {
    const date = w.pub ? addDays(w.pub, d) : '', rec = date && w.perf[date];
    a.push({ id: 'd' + d, st: 5, label: `${d}일째 성과 적기` + (date ? ` (${date.slice(5).replace('-', '/')})` : ''), perf: date, auto: !!(rec && Object.keys(rec).length), wait: !date || date > today() });
  }
  a.forEach(s => { s.done = !!(s.auto || w.checks[s.id]); });
  return a;
}
function stage(w) {
  const all = steps(w), need = all.filter(s => !s.opt);
  const next = need.find(s => !s.done && !s.wait);
  if (next) return { idx: next.st, name: STAGES[next.st], next, steps: all };
  const waiting = need.find(s => !s.done && s.wait);
  if (waiting) return { idx: 5, name: STAGES[5], next: null, steps: all, wait: waiting };
  return { idx: 5, name: STAGES[5], next: null, steps: all, finished: true };
}
function nextText(w, st) {
  st = st || stage(w);
  if (st.next) return st.next.label;
  const p = perfLast(w, 'p');
  if (st.wait) return `다음 기록은 ${st.wait.perf.slice(5).replace('-', '/')} (${st.wait.id.slice(1)}일째)`;
  return p ? `기록 끝 · 플레이 ${fmt(p.v)} / 목표 ${fmt(w.goal)}` : '4번의 기록을 모두 적었습니다';
}

/* ───────── 도구별 저장 방 ───────── */
function room(toolId, ns) {
  const P = 'hq/' + toolId + '/' + (ns || '_') + '/';
  return {
    P, get: k => LS.getItem(P + k), set: (k, v) => LS.setItem(P + k, typeof v === 'string' ? v : JSON.stringify(v)), del: k => LS.removeItem(P + k),
    json: (k, f) => J(LS.getItem(P + k), f === undefined ? null : f),
    keys: () => { const o = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k.startsWith(P)) o.push(k.slice(P.length)); } return o; },
  };
}
const allKeys = pre => { const o = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k.startsWith(pre)) o.push(k); } return o; };
const idbName = (toolId, ns) => 'hq-' + toolId + '-' + ns;
function idbOpen(name) {
  return new Promise((res, rej) => {
    let rq; try { rq = indexedDB.open(name, 1); } catch (e) { return rej(e); }
    rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains('projects')) d.createObjectStore('projects', { keyPath: 'id' }); if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta'); };
    rq.onsuccess = () => res(rq.result); rq.onerror = rq.onblocked = () => rej(rq.error || new Error('저장소를 열지 못했습니다'));
  });
}
const idbReq = rq => new Promise((res, rej) => { rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); });
async function idbDump(name) { const db = await idbOpen(name); try { const t = db.transaction(['projects', 'meta']); const projects = await idbReq(t.objectStore('projects').getAll()), state = await idbReq(t.objectStore('meta').get('state')); return { projects, state: state || null }; } finally { db.close(); } }
async function idbFill(name, dump, replace) {
  const db = await idbOpen(name);
  try { const t = db.transaction(['projects', 'meta'], 'readwrite'), ps = t.objectStore('projects'); if (replace) ps.clear(); (dump.projects || []).forEach(p => ps.put(p)); if (dump.state) t.objectStore('meta').put(dump.state, 'state'); await new Promise((res, rej) => { t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error); }); } finally { db.close(); }
}
const idbDrop = name => new Promise(res => { try { const r = indexedDB.deleteDatabase(name); r.onsuccess = r.onerror = r.onblocked = () => res(); } catch (e) { res(); } });

function removeWork(id) {
  const w = get(id); if (!w) return;
  TOOLS.forEach(t => { if (t.scope === 'work') allKeys('hq/' + t.id + '/' + id + '/').forEach(k => LS.removeItem(k)); });
  idbDrop(idbName('taste', id));
  D.works = D.works.filter(x => x.id !== id);
  try { G.HQAdapt && G.HQAdapt.forget(w); } catch (e) { console.error(e); }
  save();
}
function usage() { let n = 0, hq = 0; for (let i = 0; i < LS.length; i++) { const k = LS.key(i), v = LS.getItem(k) || ''; const b = (k.length + v.length) * 2; n += b; if (k === KEY || k.startsWith('hq/')) hq += b; } return { all: n, hq }; }

/* 백업 알림: 마지막 전체 백업에서 7일이 넘었는지 */
function backupDue() {
  const has = D.works.length > 0 || allKeys('hq/').length > 0; if (!has) return null;
  const from = D.settings.lastBackup || D.settings.firstAt, days = Math.floor((Date.now() - from) / 864e5);
  return days >= 7 ? { days, never: !D.settings.lastBackup } : null;
}

load();
addEventListener('storage', e => { if (e.key === KEY) { load(); subs.forEach(f => { try { f(); } catch (x) { } }); } });

G.HQ = { jo, uid, ymd, today, addDays, str, fmt, J, clone, num, STAGES, KIND, KINDL, EXCL, isLocked, DEF_LIMITS, FIELDS, SNAP, fieldName, TOOLS, tool, PERF,
  get data() { return D; }, load, save, works, get, addWork, update, removeWork, blankWork, fixWork, limitsFor, limit, cap, capText, convert, count, over,
  snap, snapOf, restoreVersion, changedSinceVersion, perfSet, perfDates, perfLast, steps, stage, nextText, room, allKeys, idbName, idbOpen, idbReq, idbDump, idbFill, idbDrop, usage, backupDue,
  onChange: f => { subs.add(f); return () => subs.delete(f); }, get saveOK() { return saveOK; } };
})(window);
