/* 크랙 본부 — 첫 화면(작품 목록), 작품 상세, 도구함, 성과, 백업, 기준표 */
(function () {
'use strict';
const HQ = window.HQ, A = window.HQAdapt, B = window.HQBackup, { fmt, str, STAGES, KIND, KINDL, EXCL } = HQ;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('view'), dlg = $('dlg'), sheet = $('sheet');
let filter = 'all', perfDate = HQ.today(), perfAll = false, imp = null, verOpen = null, pasteOpen = false;

let toastT; function toast(t) { const b = $('toast'); b.textContent = t; b.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => b.hidden = true, 3200); }
async function copy(t, msg) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { } a.remove(); } toast(ok ? msg || '복사했습니다' : '복사하지 못했습니다. 글을 길게 눌러 직접 복사해 주세요'); }
function openSheet(html) { sheet.innerHTML = html; if (!dlg.open) dlg.showModal(); sheet.scrollTop = 0; }
const closeSheet = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('click', e => { if (e.target === dlg) closeSheet(); });
const ask = (title, body, yes, cls) => new Promise(res => { openSheet(`<h2>${esc(title)}</h2><div class="sm">${body}</div><div class="row nw"><button class="btn grow" data-x="no">그만두기</button><button class="btn ${cls || 'pri'} grow" data-x="yes">${esc(yes)}</button></div>`); const f = e => { const x = e.target.closest('[data-x]'); if (!x) return; sheet.removeEventListener('click', f); dlg.removeEventListener('close', g); closeSheet(); res(x.dataset.x === 'yes'); }, g = () => { sheet.removeEventListener('click', f); res(false); }; sheet.addEventListener('click', f); dlg.addEventListener('close', g, { once: true }); });
const toolUrl = (t, w) => 't.html?tool=' + t + (w ? '&w=' + w : '');
const day = s => s ? s.slice(5).replace('-', '/') : '';
const when = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/* ───── 조각 ───── */
const kindBadge = w => `<span class="badge ${w.kind}">${KIND[w.kind]}</span>`;
const exclBadge = w => w.excl === 'only' || w.excl === 'orig' ? `<span class="badge lock">🔒 ${EXCL[w.excl]}</span>` : w.excl === 'none' ? '<span class="badge open">독점 아님</span>' : '<span class="badge ask">독점 미정</span>';
const track = st => `<ol class="track" aria-label="진행 단계: 지금 ${st.name}">${STAGES.map((s, i) => `<li class="${i < st.idx ? 'done' : i === st.idx ? 'now' : ''}"${i === st.idx ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;
function nextBtn(w, st) {
  const n = st.next; if (!n) return `<a class="btn sm" href="#w/${w.id}/perf">성과 보기</a>`;
  if (n.perf) return `<a class="btn sm acc" href="#w/${w.id}/perf">적으러 가기</a>`;
  if (n.tool && !(n.edit && n.id === 'idea')) return `<a class="btn sm acc" href="${toolUrl(n.tool, w.id)}">${esc(HQ.tool(n.tool).short)} 열기</a>`;
  return `<a class="btn sm acc" href="#w/${w.id}/info/${n.edit}">적으러 가기</a>`;
}
function workCard(w) {
  const st = HQ.stage(w);
  return `<article class="card work" data-kind="${w.kind}">
    <div class="row">${kindBadge(w)}${exclBadge(w)}${w.versions.length ? `<span class="xs mut">버전 ${w.versions[0].no}</span>` : ''}</div>
    <h3><a href="#w/${w.id}">${esc(w.title) || '제목 없는 작품'}</a></h3>
    ${track(st)}
    <div class="next"><p><small>다음에 할 일</small>${esc(HQ.nextText(w, st))}</p>${nextBtn(w, st)}</div>
  </article>`;
}
function backupBanner() {
  const d = HQ.backupDue(); $('bkDot').hidden = !d; if (!d) return '';
  return `<div class="note"><b>${d.never ? `전체 백업을 아직 한 번도 안 했습니다 (${d.days}일째)` : `마지막 전체 백업에서 ${d.days}일 지났습니다`}</b><br>이 기기에만 저장되므로, 브라우저 기록을 지우면 사라집니다.<div class="row" style="margin-top:8px"><button class="btn sm pri" data-a="backup">지금 전체 백업</button></div></div>`;
}

/* ───── 1. 작품 목록 ───── */
function viewHome() {
  const all = HQ.works(), ws = all.filter(w => filter === 'all' || w.kind === filter);
  const base = (window.REPORT && window.REPORT.mine || []).filter(m => !all.some(w => w.links.lab === m.id));
  let h = backupBanner();
  if (!all.length) {
    return h + `<section class="card"><h2>작품을 한 번만 등록하세요</h2><p>여기에 등록한 작품 정보를 열한 가지 도구가 함께 씁니다. 도구를 열 때마다 제목과 프롬프트를 다시 넣지 않아도 됩니다.</p>
      <button class="btn pri wide" data-a="new">작품 등록</button>
      <a class="btn wide" href="${toolUrl('ideas')}">소재부터 찾기 (소재 실험실)</a>
      <a class="btn wide" href="#backup">쓰던 도구의 백업 파일 불러오기</a>
      ${base.length ? `<button class="btn wide" data-a="baseline">연구소에 있는 내 작품 ${base.length}편 가져오기</button>` : ''}</section>`;
  }
  h += `<div class="row nw"><div class="seg grow" role="group" aria-label="종류">${[['all', '전체'], ['c', '캐챗'], ['s', '스챗']].map(([v, t]) => `<button data-a="filter" data-v="${v}" aria-pressed="${filter === v}">${t} ${v === 'all' ? all.length : all.filter(w => w.kind === v).length}</button>`).join('')}</div><button class="btn pri" data-a="new">+ 작품</button></div>`;
  h += ws.map(workCard).join('') || '<p class="mut">이 종류의 작품이 아직 없습니다.</p>';
  if (base.length) h += `<button class="btn quiet sm" data-a="baseline">연구소에 있는 내 작품 ${base.length}편 가져오기</button>`;
  return h;
}

/* ───── 2. 작품 상세 ───── */
function limLine(w, f) {
  if (!f.lim) { const n = str(w[f.k]).length; return n ? `<span class="cnt">${fmt(n)}자</span>` : ''; }
  const L = HQ.limit(w.kind, f.lim), n = HQ.count(w, f.k), ov = HQ.over(w, f.k);
  return `<span class="cnt${ov ? ' over' : ''}" data-cnt="${f.k}">${fmt(n)}자 / ${HQ.capText(L)}${ov ? ` · ${fmt(ov)}자 넘음` : ''}</span>`;
}
function tabInfo(w) {
  const fs = HQ.FIELDS.filter(f => f.kinds.includes(w.kind));
  return `<section class="card" data-kind="${w.kind}">
    <label class="f"><span>제목</span><input data-f="title" value="${esc(w.title)}" maxlength="120"></label>
    <div class="f"><span>종류</span><div class="seg" role="group" aria-label="종류">${['c', 's'].map(k => `<button data-a="kind" data-v="${k}" aria-pressed="${w.kind === k}">${KINDL[k]}</button>`).join('')}</div><p class="xs mut">종류에 따라 글자 수 기준과 쓰는 도구가 달라집니다.</p></div>
    <label class="f"><span>독점 여부</span><select data-a="excl" id="f-excl">${Object.entries(EXCL).map(([v, t]) => `<option value="${v}" ${w.excl === v ? 'selected' : ''}>${t}</option>`).join('')}</select><p class="xs mut">${w.excl === 'none' ? '모든 플랫폼 출력이 열려 있습니다.' : w.excl ? '크랙이 아닌 플랫폼용 출력과 복사를 잠급니다.' : '정하기 전까지는 크랙이 아닌 플랫폼 출력을 잠가 둡니다.'}</p></label>
    ${fs.map(f => `<div class="f"><div class="row sp"><label for="f-${f.k}">${esc(HQ.fieldName(f, w.kind))}</label>${limLine(w, f)}</div>${f.rows ? `<textarea id="f-${f.k}" data-f="${f.k}" rows="${f.rows}" placeholder="${esc(f.ph || '')}">\n${esc(w[f.k])}</textarea>` : `<input id="f-${f.k}" data-f="${f.k}" value="${esc(w[f.k])}" placeholder="${esc(f.ph || '')}">`}${f.conv ? `<div class="row"><button class="btn sm" data-a="copyf" data-v="${f.k}">Ⓤ·Ⓒ로 바꿔 복사</button></div>` : ''}</div>`).join('')}
    <label class="f"><span>크랙 주소</span><input id="f-link" data-f="link" type="url" inputmode="url" value="${esc(w.link)}" placeholder="https://crack.wrtn.ai/..."></label>
    <div class="row nw"><label class="f grow"><span>공개일</span><input id="f-pub" data-f="pub" type="date" value="${esc(w.pub)}" max="${HQ.today()}"></label><label class="f grow"><span>플레이 목표(명)</span><input data-f="goal" inputmode="numeric" value="${esc(w.goal)}"></label></div>
    <p class="xs mut">적는 대로 저장됩니다. {user}는 Ⓤ, {char}와 캐릭터 이름은 Ⓒ로 바꾼 뒤의 글자 수로 셉니다(공백 포함).</p>
  </section>
  <section class="card"><h3>지금 상태를 버전으로 남기기</h3><div class="row nw"><input id="verLabel" placeholder="메모 (예: 말투 고침)" maxlength="60" aria-label="버전 메모"><button class="btn pri" data-a="snap" style="flex:none">남기기</button></div><p class="xs mut">도구에서 결과를 받아 올 때는 받기 전과 받은 뒤가 저절로 남습니다.</p></section>
  <button class="btn danger" data-a="del">이 작품 지우기</button>`;
}
function tabFlow(w) {
  const st = HQ.stage(w); let h = `<section class="card" data-kind="${w.kind}">${track(st)}<div class="next"><p><small>다음에 할 일</small>${esc(HQ.nextText(w, st))}</p>${nextBtn(w, st)}</div></section><section class="card" data-kind="${w.kind}">`, last = -1;
  for (const s of st.steps) {
    if (s.st !== last) { h += `<h3 class="stg">${STAGES[s.st]}</h3>`; last = s.st; }
    const go = s.perf !== undefined ? (s.wait ? '' : `<a class="btn sm" href="#w/${w.id}/perf">적기</a>`) : (s.edit ? `<a class="btn sm" href="#w/${w.id}/info/${s.edit}">적기</a>` : '') + (s.tool ? `<a class="btn sm" href="${toolUrl(s.tool, w.id)}">${esc(HQ.tool(s.tool).short)}</a>` : '');
    h += `<div class="step${s.done ? ' done' : ''}">${s.auto ? '<span class="auto" role="img" aria-label="끝냄">✓</span>' : `<input type="checkbox" data-a="check" data-v="${s.id}" ${s.done ? 'checked' : ''} aria-label="${esc(s.label)} 끝냄">`}<span class="lb">${esc(s.label)}${s.opt ? ' <span class="xs mut">선택</span>' : ''}</span>${go}</div>`;
  }
  h += `<p class="xs mut">자료로 알 수 있는 것은 저절로 체크됩니다. 나머지는 직접 체크하세요.</p></section>`;
  const ts = HQ.TOOLS.filter(t => t.kinds.includes(w.kind));
  h += `<section class="card"><h3>이 작품으로 도구 열기</h3><div class="grid2">${ts.map(t => `<a class="tool" href="${toolUrl(t.id, w.id)}" style="text-decoration:none"><b>${esc(t.short)}</b><span>${STAGES[t.st]}</span></a>`).join('')}</div></section>`;
  if (w.kb && w.kb.length) h += `<section class="card"><h3>키워드북 ${w.kb.filter(e => !e.main).length}항목</h3><p class="sm mut">키워드북 제작기에서 받아 온 내용입니다.</p><button class="btn sm" data-a="copykb">전체 복사</button></section>`;
  return h;
}
function tabVers(w) {
  if (!w.versions.length) return '<section class="card"><h3>버전 기록</h3><p class="mut">아직 남긴 버전이 없습니다. 정보 탭에서 "남기기"를 누르거나, 도구에서 결과를 받아 오면 생깁니다.</p></section>';
  return `<section class="card"><h3>버전 기록 ${w.versions.length}개</h3>${HQ.changedSinceVersion(w) ? '<p class="note calm sm">마지막 버전 뒤로 글이 바뀌었습니다. 정보 탭에서 남길 수 있습니다.</p>' : ''}
    ${w.versions.map(v => `<div class="ver"><div class="row sp"><b>${v.no}번 · ${when(v.at)}</b><span class="xs mut">${v.from && HQ.tool(v.from) ? esc(HQ.tool(v.from).short) : '본부'}</span></div><p class="sm">${esc(v.label) || '메모 없음'}</p><p class="xs mut">${HQ.SNAP.filter(k => v.snap[k]).map(k => `${esc(HQ.fieldName(HQ.FIELDS.find(f => f.k === k) || { n: '제목' }, w.kind))} ${fmt(v.snap[k].length)}자`).join(' · ')}</p>
      <div class="row"><button class="btn sm" data-a="verview" data-v="${v.id}">${verOpen === v.id ? '접기' : '내용 보기'}</button><button class="btn sm" data-a="verback" data-v="${v.id}">이 버전으로 되돌리기</button></div>
      ${verOpen === v.id ? HQ.SNAP.filter(k => v.snap[k]).map(k => `<p class="xs mut" style="margin-top:6px">${esc(HQ.fieldName(HQ.FIELDS.find(f => f.k === k) || { n: '제목' }, w.kind))}</p><pre class="txt">${esc(v.snap[k])}</pre>`).join('') : ''}</div>`).join('')}</section>`;
}
function perfInputs(pre, rec) { return `<div class="g5">${HQ.PERF.map(([k, n]) => `<label>${n}<input inputmode="numeric" data-p="${pre}|${k}" value="${rec && rec[k] != null ? rec[k] : ''}" aria-label="${n}"></label>`).join('')}</div>`; }
function tabPerf(w) {
  const p = HQ.perfLast(w, 'p'), pct = p ? Math.min(100, p.v / (w.goal || 100) * 100) : 0, ds = HQ.perfDates(w).reverse();
  const ms = HQ.steps(w).filter(s => s.perf !== undefined);
  return `<section class="card" data-kind="${w.kind}"><h3>플레이 목표 ${fmt(w.goal)}명</h3><div class="meter"><i style="width:${pct}%"></i></div><p class="sm">${p ? `${day(p.date)} 기준 ${fmt(p.v)}명 · ${Math.round(p.v / (w.goal || 100) * 100)}%` : '아직 플레이 수 기록이 없습니다.'}</p>
    ${w.pub ? `<div class="row">${ms.map(s => `<span class="badge ${s.done ? 'open' : s.wait ? '' : 'ask'}" style="${s.done || !s.wait ? '' : 'background:var(--soft);color:var(--mut)'}">${s.id.slice(1)}일째 ${day(s.perf)} ${s.done ? '적음' : s.wait ? '예정' : '적을 때'}</span>`).join('')}</div>` : `<p class="note calm sm">공개일을 적으면 1·3·7·30일째 기록할 날을 알려 드립니다. <a href="#w/${w.id}/info/pub">공개일 적기</a></p>`}</section>
  <section class="card"><h3>기록 적기</h3><label class="f"><span>날짜</span><input type="date" id="pDate" value="${perfDate}" max="${HQ.today()}"></label>${perfInputs(w.id, w.perf[perfDate])}<p class="xs mut">아는 칸만 적어도 됩니다. 1.5천, 2만처럼 적어도 됩니다. 대화 수는 그날까지의 전체 대화 수입니다.</p><button class="btn pri" data-a="psave">저장</button></section>
  <section class="card"><div class="row sp"><h3>날짜별 기록</h3><a class="btn sm" href="${toolUrl('studio', w.id)}#stats">그래프 보기 (작업실)</a></div>${ds.length ? `<div class="scroll"><table><thead><tr><th>날짜</th>${HQ.PERF.map(([, n]) => `<th class="n">${n}</th>`).join('')}<th></th></tr></thead><tbody>${ds.map(d => `<tr><td>${day(d)}</td>${HQ.PERF.map(([k]) => `<td class="n">${fmt(w.perf[d][k])}</td>`).join('')}<td><button class="btn sm quiet" data-a="pdel" data-v="${d}" aria-label="${d} 기록 지우기">지우기</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">아직 기록이 없습니다.</p>'}</section>`;
}
function viewWork(id, tab) {
  const w = HQ.get(id); if (!w) return `<p>작품을 찾지 못했습니다.</p><a class="btn" href="#">작품 목록으로</a>`;
  const T = [['', '진행'], ['info', '정보'], ['ver', '버전' + (w.versions.length ? ' ' + w.versions.length : '')], ['perf', '성과']];
  return `<div class="row nw"><a class="btn sm" href="#" aria-label="작품 목록으로">‹ 목록</a><div class="row grow">${kindBadge(w)}${exclBadge(w)}</div></div><h2>${esc(w.title) || '제목 없는 작품'}</h2>
  <div class="seg" role="tablist">${T.map(([k, t]) => `<button role="tab" data-a="tab" data-v="${k}" aria-pressed="${(tab || '') === k}">${t}</button>`).join('')}</div>
  ${tab === 'info' ? tabInfo(w) : tab === 'ver' ? tabVers(w) : tab === 'perf' ? tabPerf(w) : tabFlow(w)}`;
}

/* ───── 3. 도구함 ───── */
function viewTools() {
  let h = '<p class="sm mut">작품마다 자료가 따로 저장되는 도구는 작품을 고른 뒤 열립니다.</p>', last = -1;
  for (const t of HQ.TOOLS) {
    if (t.st !== last) { h += `<h2 style="margin-top:4px">${STAGES[t.st]}</h2>`; last = t.st; }
    h += `<button class="tool" data-a="tool" data-v="${t.id}"><span class="row"><b>${esc(t.name)}</b>${t.kinds === 'c' ? '<span class="badge c">캐챗</span>' : t.kinds === 's' ? '<span class="badge s">스챗</span>' : ''}</span><span>${esc(t.desc)}</span></button>`;
  }
  return h;
}

/* ───── 4. 성과 한꺼번에 적기 ───── */
function viewPerf() {
  const all = HQ.works(), pub = all.filter(w => w.pub || w.link || Object.keys(w.perf).length), ws = perfAll ? all : pub;
  const due = all.flatMap(w => HQ.steps(w).filter(s => s.perf && !s.done && !s.wait).map(s => `「${esc(w.title)}」 ${s.id.slice(1)}일째 (${day(s.perf)})`));
  return `<h2>성과 적기</h2>${due.length ? `<div class="note"><b>성과를 적을 때입니다</b><br>${due.join('<br>')}</div>` : ''}
  <label class="f"><span>날짜</span><input type="date" id="pDate" value="${perfDate}" max="${HQ.today()}"></label>
  ${ws.length ? ws.map(w => `<section class="card work" data-kind="${w.kind}"><div class="row sp"><b>${esc(w.title) || '제목 없는 작품'}</b>${kindBadge(w)}</div>${perfInputs(w.id, w.perf[perfDate])}</section>`).join('') + `<button class="btn pri" data-a="psave">모두 저장</button>` : '<p class="mut">공개한 작품이 아직 없습니다. 작품의 정보 탭에 공개일이나 크랙 주소를 적으면 여기에 나옵니다.</p>'}
  ${all.length > pub.length ? `<button class="btn quiet sm" data-a="perfall">${perfAll ? '공개한 작품만 보기' : '공개 전 작품도 보기'}</button>` : ''}
  <p class="xs mut">여기에 적은 숫자를 작업실의 그래프와 연구소의 1·3·7·30일째 성과가 함께 씁니다.</p>`;
}

/* ───── 5. 백업 ───── */
function viewBackup() {
  const s = HQ.data.settings, u = HQ.usage(), mb = n => (n / 1048576).toFixed(2), full = u.all / (5 * 1048576);
  let h = `<h2>백업</h2>${backupBanner()}<section class="card"><h3>전체 백업</h3><p>작품, 버전, 성과, 기준표, 열한 가지 도구의 자료를 파일 하나로 받습니다.</p>
    <button class="btn pri wide" data-a="backup">전체 백업 받기</button><button class="btn sm quiet" data-a="bkcopy">파일이 안 받아지면: 내용 복사</button>
    <p class="sm mut">${s.lastBackup ? `마지막 백업: ${new Date(s.lastBackup).toLocaleString('ko-KR', { dateStyle: 'long', timeStyle: 'short' })}` : '아직 백업한 적이 없습니다.'}</p>
    <div class="meter"><i style="width:${Math.min(100, full * 100)}%;background:${full > .8 ? 'var(--bad)' : 'var(--ink)'}"></i></div><p class="xs mut">이 기기 저장 공간 약 ${mb(u.all)}MB 사용 (브라우저 한도는 보통 5MB 안팎, 맛보기의 그림은 따로 셉니다)${full > .8 ? ' · 거의 찼습니다. 백업한 뒤 안 쓰는 작품을 지워 주세요.' : ''}</p></section>
  <section class="card"><h3>백업 불러오기</h3><p>크랙 본부의 전체 백업은 물론, 예전에 각 도구에서 받아 둔 백업 파일도 그대로 불러올 수 있습니다.</p>
    <button class="btn wide" data-a="pick">백업 파일 고르기</button><button class="btn sm quiet" data-a="paste">파일이 없으면: 내용 붙여 넣기</button>
    ${pasteOpen ? '<textarea id="pasteBox" rows="5" placeholder="백업 내용을 여기에 붙여 넣기"></textarea><button class="btn" data-a="pastego">붙여 넣은 내용 읽기</button>' : ''}
    <details><summary class="sm">불러올 수 있는 파일</summary><ul class="plain sm" style="margin-top:8px">${B.KINDS.map(k => `<li>${esc(k.name)}</li>`).join('')}<li>메모리 요약봇은 백업 파일이 없는 도구입니다.</li></ul></details></section>`;
  if (imp) h += impCard();
  return h;
}
function impCard() {
  if (imp.error) return `<section class="card"><p class="note bad">${esc(imp.error)}</p></section>`;
  const k = imp.kind; let h = `<section class="card" id="impCard"><h3>${esc(k.name)}${k.full ? '' : ' 백업'}입니다</h3><p class="sm">${esc(imp.info)}</p>`;
  if (imp.list) {
    h += '<p class="sm mut">백업에 든 작품마다 본부의 어느 작품에 붙일지 고르세요.</p>' + imp.list.map((x, i) => `<label class="f"><span>${esc(x.name)}</span><select data-a="impto" data-v="${i}"><option value="new" ${x.to === 'new' ? 'selected' : ''}>새 작품으로 등록</option>${HQ.works().map(w => `<option value="${w.id}" ${x.to === w.id ? 'selected' : ''}>「${esc(w.title) || '제목 없는 작품'}」에 붙이기</option>`).join('')}<option value="skip">넣지 않기</option></select></label>`).join('');
  }
  return h + `<div class="row nw"><button class="btn grow" data-a="impno">그만두기</button><button class="btn pri grow" data-a="impgo">${k.full ? '전체 되살리기' : '불러오기'}</button></div></section>`;
}

/* ───── 6. 기준표와 합친 기능 ───── */
function viewRules() {
  const tbl = k => `<section class="card" data-kind="${k}"><div class="row">${`<span class="badge ${k}">${KIND[k]}</span>`}<h3>${KINDL[k]} 글자 수 기준</h3></div>
    ${HQ.limitsFor(k).map((L, i) => `<div class="lim"><span class="sm">${esc(L.n)}${L.memo ? `<br><span class="xs mut">${esc(L.memo)}</span>` : ''}${!L.max ? '<br><span class="xs red">확인 필요: 크랙 화면에서 본 숫자를 적어 주세요</span>' : ''}</span><input inputmode="numeric" data-lim="${k}|${i}|max" value="${L.max || ''}" placeholder="확인 필요" aria-label="${esc(L.n)} 글자 수"><select data-lim="${k}|${i}|under" aria-label="${esc(L.n)} 이하 또는 미만"><option value="0" ${L.under ? '' : 'selected'}>자 이하</option><option value="1" ${L.under ? 'selected' : ''}>자 미만</option></select></div>`).join('')}</section>`;
  return `<h2>기준표</h2><p class="sm mut">캐챗과 스챗의 기준은 따로 있고, 서로 넘나들지 않습니다. 공백과 줄바꿈도 셉니다. 여기서 고치면 본부, 작업실, 붕괴 시험기, 키워드북 제작기, 분기 지도, 변환기의 크랙 칸이 같은 숫자를 씁니다.</p>
  ${tbl('c')}${tbl('s')}<button class="btn sm quiet" data-a="limreset">처음 값으로 되돌리기</button>
  <h2 style="margin-top:8px">하나로 합친 기능</h2>
  <section class="card"><ul class="plain">
    <li><b>작품 등록</b> — 작업실의 작품, 붕괴 시험기의 캐릭터, 변환기·유저 시험장·키워드북·분기 지도·맛보기의 작품, 연구소·소재 실험실의 "내 작품"을 본부의 작품 하나로 합쳤습니다. 본부에 한 번 등록하면 각 도구에 저절로 들어갑니다.</li>
    <li><b>글자 수 기준</b> — 도구마다 따로 박혀 있던 한도를 이 기준표 하나로 합쳤습니다.</li>
    <li><b>성과 기록</b> — 작업실의 날짜별 조회수·댓글·좋아요·플레이와 연구소의 날짜별 대화 수·댓글·좋아요를 성과 탭 하나에서 적습니다. 그래프는 작업실, 원리별 성적은 연구소에서 그대로 봅니다.</li>
    <li><b>독점 여부</b> — 변환기 안에서 정하던 것을 본부의 작품 정보로 옮겼습니다. 변환기는 본부의 값을 따라 잠깁니다.</li>
    <li><b>백업</b> — 도구마다 따로 받던 백업을 전체 백업 하나로 합쳤습니다. 도구 안의 백업 단추도 그대로 쓸 수 있습니다.</li>
    <li><b>다른 AI로 하기</b> — 이 사이트는 Claude를 바로 부르지 못하므로, 모든 도구가 "지시문 복사 → 답 붙여 넣기" 방식으로 통일됩니다. Claude 버튼만 있던 메모리 요약봇에도 같은 창을 달았습니다.</li>
    <li><b>버전 기록</b> — 붕괴 시험기의 차수, 유저 시험장의 원래 안·고친 안은 도구 안에 그대로 있고, 받아 온 글은 본부의 버전 기록에 차례로 남습니다.</li>
  </ul><p class="sm mut">줄인 기능은 없습니다. 각 도구의 화면과 기능은 원래대로입니다.</p></section>`;
}

/* ───── 화면 고르기 ───── */
function route() { const p = decodeURIComponent(location.hash.slice(1)).split('/'); return { name: p[0] || '', id: p[1], tab: p[2], focus: p[3] }; }
function render(keep) {
  const r = route(), y = scrollY;
  document.querySelectorAll('nav.tabs a').forEach(a => a.dataset.t === (r.name === 'w' ? '' : r.name) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  view.innerHTML = r.name === 'w' ? viewWork(r.id, r.tab) : r.name === 'tools' ? viewTools() : r.name === 'perf' ? viewPerf() : r.name === 'backup' ? viewBackup() : r.name === 'rules' ? viewRules() : viewHome();
  $('bkDot').hidden = !HQ.backupDue();
  $('saveStat').textContent = HQ.saveOK ? '이 기기에 저장됨' : '저장 공간이 가득 찼습니다';
  if (keep) scrollTo(0, y); else scrollTo(0, 0);
  if (r.name === 'w' && r.focus) { const el = $('f-' + r.focus); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); } }
}
addEventListener('hashchange', () => { imp = null; verOpen = null; render(); });
const curWork = () => { const r = route(); return r.name === 'w' ? HQ.get(r.id) : null; };

/* ───── 누르기 ───── */
async function doBackup() { const r = await B.backupNow(); toast(r.result === 'fail' ? '여기서는 파일을 받지 못했습니다. "내용 복사"를 써 주세요' : `전체 백업 파일을 만들었습니다 (${(r.size / 1024).toFixed(0)}KB)`); render(true); }
async function readImport(text) { imp = B.detect(text); render(true); const c = $('impCard'); if (c) c.scrollIntoView({ block: 'start' }); }
const ACT = {
  filter: v => { filter = v; render(true); },
  new: () => openSheet(`<h2>작품 등록</h2><label class="f"><span>제목 (가제도 됩니다)</span><input id="nTitle" maxlength="120"></label><div class="f"><span>종류</span><div class="seg" id="nKind" role="group">${['c', 's'].map((k, i) => `<button type="button" data-x="kind" data-v="${k}" aria-pressed="${i === 0}">${KINDL[k]}</button>`).join('')}</div></div><label class="f"><span>독점 여부</span><select id="nExcl">${Object.entries(EXCL).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label class="f"><span>소재 한 줄 (나중에 적어도 됩니다)</span><textarea id="nIdea" rows="2"></textarea></label><div class="row nw"><button class="btn grow" data-x="close">그만두기</button><button class="btn pri grow" data-x="add">등록</button></div>`),
  baseline: () => {
    const base = (window.REPORT.mine || []).filter(m => !HQ.works().some(w => w.links.lab === m.id)), items = HQ.room('lab').json('hitlab.v1', {}) || {};
    for (const m of base.slice().reverse()) {
      const w = HQ.fixWork(HQ.blankWork({ title: m.t, kind: m.k === 's' ? 's' : 'c', one: str(m.s), idea: str(m.s), memo: str(m.note), pub: m.pub || '' })); w.links.lab = m.id;
      if (m.pub && m.res) for (const d of [1, 3, 7, 30]) if (m.res['d' + d] != null) HQ.perfSet(w, HQ.addDays(m.pub, d), { t: m.res['d' + d] });
      if (m.now && m.now.d) HQ.perfSet(w, m.now.d, Object.assign({ t: m.now.v }, m.cm != null ? { c: m.cm } : {}));
      if (!items[m.id]) items[m.id] = Object.assign({}, m, { u: Date.now() });
      HQ.data.works.unshift(w);
    }
    HQ.room('lab').set('hitlab.v1', items); HQ.save(); toast(`작품 ${base.length}편을 등록했습니다`); render();
  },
  tab: v => { const r = route(); location.hash = 'w/' + r.id + (v ? '/' + v : ''); },
  kind: async v => { const w = curWork(); if (w.kind === v) return; if ((w.prompt || w.first) && !await ask('종류를 바꿀까요?', `<p>「${esc(w.title)}」을 ${KINDL[v]}으로 바꾸면 글자 수 기준과 다음 할 일이 ${KINDL[v]} 것으로 바뀝니다. 적어 둔 글은 그대로입니다.</p>`, '바꾸기')) return; HQ.update(w.id, { kind: v }); render(true); },
  excl: async (v, el) => {
    const w = curWork(), nv = el.value;
    if (['only', 'orig'].includes(w.excl) && !['only', 'orig'].includes(nv) && !await ask('독점 잠금을 풀까요?', `<p>「${esc(w.title)}」은 <b>${EXCL[w.excl]}</b> 작품으로 표시돼 있습니다. 풀면 다른 플랫폼 출력이 열릴 수 있습니다. 독점 계약이나 신청이 아직 살아 있는지 먼저 확인하세요.</p>`, '풀기', 'danger')) return render(true);
    HQ.update(w.id, { excl: nv }); render(true);
  },
  check: (v, el) => { const w = curWork(); w.checks[v] = el.checked; HQ.update(w.id, {}); render(true); },
  copyf: v => { const w = curWork(), r = HQ.convert(w[v], w); copy(r.s, `복사했습니다 (Ⓤ ${r.u}곳, Ⓒ ${r.c}곳 바꿈)`); },
  copykb: () => { const w = curWork(); copy(w.kb.map(e => `[${e.main ? '메인 프롬프트로' : '항목'}] ${e.title}\n키워드: ${(e.kws || []).join(', ')}\n${e.text}`).join('\n\n'), '키워드북을 복사했습니다'); },
  snap: () => { const w = curWork(), v = HQ.snap(w, $('verLabel').value.trim(), 'hq'); toast(v ? `${v.no}번 버전으로 남겼습니다` : '마지막 버전과 내용이 같습니다'); render(true); },
  verview: v => { verOpen = verOpen === v ? null : v; render(true); },
  verback: async v => { const w = curWork(), x = w.versions.find(y => y.id === v); if (await ask(`${x.no}번 버전으로 되돌릴까요?`, '<p>지금 글은 먼저 버전으로 남긴 뒤에 되돌립니다. 언제든 다시 돌아올 수 있습니다.</p>', '되돌리기')) { HQ.restoreVersion(w, v); toast('되돌렸습니다'); render(true); } },
  del: async () => { const w = curWork(); if (await ask('이 작품을 지울까요?', `<p>「${esc(w.title)}」과 이 작품으로 도구에 만든 자료(시험 기록, 키워드북, 분기 지도 등)가 모두 지워집니다. 되돌릴 수 없으니 먼저 전체 백업을 받아 두세요.</p>`, '지우기', 'danger')) { HQ.removeWork(w.id); location.hash = ''; toast('지웠습니다'); } },
  psave: () => {
    let n = 0, bad = false; const by = {};
    view.querySelectorAll('[data-p]').forEach(i => { const [id, k] = i.dataset.p.split('|'), v = HQ.num(i.value); if (Number.isNaN(v)) { bad = true; i.focus(); return; } (by[id] = by[id] || {})[k] = v; });
    if (bad) return toast('숫자로 적어 주세요. 1.5천, 2만처럼 적어도 됩니다');
    for (const id in by) { const w = HQ.get(id), before = JSON.stringify(w.perf[perfDate] || {}); HQ.perfSet(w, perfDate, by[id]); if (JSON.stringify(w.perf[perfDate] || {}) !== before) n++; }
    HQ.save(); toast(n ? `${day(perfDate)} 기록을 저장했습니다` : '바뀐 숫자가 없습니다'); render(true);
  },
  pdel: v => { const w = curWork(); delete w.perf[v]; HQ.update(w.id, {}); render(true); },
  perfall: () => { perfAll = !perfAll; render(true); },
  tool: v => {
    const t = HQ.tool(v); if (t.scope === 'global') return location.href = toolUrl(v);
    const ws = HQ.works().filter(w => t.kinds.includes(w.kind));
    openSheet(`<h2>${esc(t.name)}</h2><p class="sm mut">어느 작품으로 열까요?${t.kinds.length === 1 ? ` ${KINDL[t.kinds]} 전용 도구입니다.` : ''}</p>${ws.map(w => `<a class="btn wide" style="justify-content:flex-start" href="${toolUrl(v, w.id)}">${kindBadge(w)} ${esc(w.title) || '제목 없는 작품'}</a>`).join('') || `<p class="note calm">${t.kinds.length === 1 ? KINDL[t.kinds] + ' ' : ''}작품이 아직 없습니다. 작품을 먼저 등록해 주세요.</p>`}<button class="btn quiet" data-x="close">닫기</button>`);
  },
  backup: doBackup,
  bkcopy: async () => { A.pullAll(); copy(await B.exportAll(), '백업 내용을 복사했습니다. 메모장에 붙여 .json 파일로 저장하세요'); },
  pick: () => $('file').click(),
  paste: () => { pasteOpen = !pasteOpen; render(true); },
  pastego: () => { const t = $('pasteBox').value.trim(); if (!t) return toast('백업 내용을 먼저 붙여 넣어 주세요'); readImport(t); },
  impto: (v, el) => { imp.list[+v].to = el.value; },
  impno: () => { imp = null; render(true); },
  impgo: async () => {
    if (imp.kind.full && !await ask('전체를 되살릴까요?', '<p>지금 본부에 있는 작품과 도구 자료가 모두 백업의 내용으로 바뀝니다.</p>', '되살리기', 'danger')) return;
    try { const msg = await B.applyImport(imp); imp = null; pasteOpen = false; toast(msg); location.hash = ''; render(); } catch (e) { console.error(e); toast(e.message || '불러오지 못했습니다'); }
  },
  limreset: async () => { if (await ask('기준표를 처음 값으로 되돌릴까요?', '<p>고친 숫자가 모두 처음 값으로 돌아갑니다.</p>', '되돌리기')) { HQ.data.limits = HQ.clone(HQ.DEF_LIMITS); HQ.save(); render(true); } },
};
document.addEventListener('click', e => {
  const x = e.target.closest('[data-x]');
  if (x && sheet.contains(x)) {
    const d = x.dataset;
    if (d.x === 'close') closeSheet();
    if (d.x === 'kind') x.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === x));
    if (d.x === 'add') { const w = HQ.addWork({ title: $('nTitle').value.trim(), kind: sheet.querySelector('#nKind [aria-pressed=true]').dataset.v, excl: $('nExcl').value, idea: $('nIdea').value.trim() }); closeSheet(); location.hash = 'w/' + w.id; }
    return;
  }
  const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.type === 'checkbox') return;
  if (ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset.v, b);
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'file') { const f = t.files[0]; t.value = ''; if (f) f.text().then(readImport); return; }
  if (t.id === 'pDate') { perfDate = t.value || HQ.today(); render(true); return; }
  if (d.a && (t.tagName === 'SELECT' || t.type === 'checkbox')) return ACT[d.a](d.v, t);
  if (d.lim) { const [k, i, f] = d.lim.split('|'), L = HQ.limitsFor(k)[+i]; if (f === 'max') { const n = parseInt(String(t.value).replace(/[^\d]/g, ''), 10); L.max = n > 0 ? n : null; } else L.under = t.value === '1'; HQ.save(); render(true); toast('기준을 바꿨습니다'); }
});
let saveT;
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset.f, w = curWork(); if (!k || !w) return;
  w[k] = k === 'goal' ? Math.max(1, parseInt(t.value, 10) || 100) : t.value; w.up = Date.now();
  clearTimeout(saveT); saveT = setTimeout(() => HQ.save(true), 300);
  if (k === 'title') { const h2 = view.querySelector('h2'); if (h2) h2.textContent = t.value || '제목 없는 작품'; }
  const f = HQ.FIELDS.find(x => x.k === k);
  (k === 'chars' || k === 'keep' ? HQ.FIELDS.filter(x => x.lim) : f && f.lim ? [f] : []).forEach(x => { const c = view.querySelector(`[data-cnt="${x.k}"]`); if (c) c.outerHTML = limLine(w, x); });
});
addEventListener('pagehide', () => { clearTimeout(saveT); HQ.save(true); });
HQ.onChange(() => { if (!document.activeElement || !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) render(true); });

try { A.pullAll(); } catch (e) { console.error(e); }
render();
})();
