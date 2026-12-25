/* 인기작 연구소 — 계산과 분류 (화면과 무관한 부분)
   브라우저에서는 window.Core, 시험에서는 module.exports 로 씁니다. */
(function (root) {
  'use strict';
  const C = {};

  C.KIND = { c: '캐릭터챗', s: '스토리챗' };
  C.KIND_SHORT = { c: '캐챗', s: '스챗' };
  C.MIN_SCHAT = 30; // 스챗 자료가 이보다 적으면 판단을 미룸

  /* ───────── 분류 항목 ───────── */
  const R = (o, re) => [o, re];
  const TYPES = ['배신·권태·이별', '결혼·약혼·후궁', '소꿉친구', '혐관·원수·무시', '육아·돌봄', '인외·수인·사역마', '헌터·상태창',
    '빙의·회귀', '직장', '조직·감금', '여러 인물·단체방', '코믹', '공포·미스터리', '연예인·방송', '학교'];
  C.AXES = [
    { id: 'type', name: '소재', kinds: 'cs', multi: true, opts: TYPES,
      help: '보고서의 유형 묶음과 같은 이름을 씁니다. 한 작품이 여러 소재에 들어갈 수 있습니다.',
      rules: [
        R('배신·권태·이별', /배신|외도|불륜|바람[을이 ]?[피났]|권태|이별|헤어지|이혼|전남친|전여친|후회|복수|빼앗|뺏/),
        R('결혼·약혼·후궁', /결혼|약혼|후궁|남편|아내|부인|신부|신랑|첫날밤|맞선|혼인|황후|왕비|정략/),
        R('소꿉친구', /소꿉|남사친|여사친|\d+년 ?(지기|친구)/),
        R('혐관·원수·무시', /혐관|원수|앙숙|경멸|무시|라이벌|숙적/),
        R('육아·돌봄', /육아|아이를|아기|엄마라|아빠라|키우|돌보|입양/),
        R('인외·수인·사역마', /인외|수인|사역마|애완|마왕|악마|천사|엘프|드래곤|요괴|뱀파이어|외계|용족|인어|늑대인간/),
        R('헌터·상태창', /헌터|센티넬|가이드|S급|게이트|상태창|길드(?!원)|던전|수치판|등급/),
        R('빙의·회귀', /빙의|회귀|환생|전생/),
        R('직장', /직장|회사|상사|팀장|부장|비서|사내 ?(연애|커플|메신저|공지)|출근|입사|면접|야근/),
        R('조직·감금', /조직|보스|야쿠자|마피아|감금|납치|킬러|교도/),
        R('여러 인물·단체방', /단체방|단톡|남자들|여자들|하렘|역하렘|후보 ?여럿|\d+명 중/),
        R('코믹', /코믹|병맛|개그|웃긴|허당/),
        R('공포·미스터리', /공포|호러|괴담|미스터리|원혼|귀신|괴물|좀비|실종/),
        R('연예인·방송', /아이돌|배우|연예인|방송|스트리머|남캠|여캠|매니저/),
        R('학교', /학교|교실|일진|수학여행|전학|급식|고등|학생|동아리|캠퍼스|대학/),
      ] },
    { id: 'rel', name: '관계', kinds: 'cs', opts: ['부부·정략', '연인', '전 연인', '오래된 친구', '직장 사람', '주인과 종·사람 아닌 상대', '돌보는 사이',
      '조직·범죄', '능력자·동료', '팬과 연예인', '적·경쟁자', '여럿', '낯선 사람·이웃'],
      rules: [
        R('전 연인', /전남친|전여친|전 ?연인|전 ?애인|전처|전남편|구남친|헤어진|첫사랑 귀환/),
        R('부부·정략', /남편|아내|부인|신부|신랑|결혼|이혼|정략|약혼|후궁|황후|황제|첫날밤|맞선|혼인|데릴사위|왕비|술탄/),
        R('돌보는 사이', /아이를|아기|육아|엄마라|아빠라|키우|돌보|입양|알 ?육아|떠맡/),
        R('주인과 종·사람 아닌 상대', /주인|수인|사역마|애완|노예|소환|마왕|악마|천사|요괴|신령|엘프|뱀파이어|인외|외계|드래곤|여우신|강시|좀비|휴머노이드/),
        R('조직·범죄', /조직|보스|야쿠자|마피아|킬러|감금|납치|교도|출소|괴도/),
        R('능력자·동료', /헌터|센티넬|가이드|S급|등급|길드(?!원)|게이트|용사|성기사|기사단|호위기사/),
        R('팬과 연예인', /아이돌|배우|연예인|방송|스트리머|남캠|여캠|매니저|톱스타/),
        R('연인', /남친|여친|남자친구|여자친구|연인|애인|연애|사귀|커플|권태기/),
        R('오래된 친구', /소꿉|남사친|여사친|동창|\d+년 ?(지기|친구)|친구/),
        R('직장 사람', /상사|팀장|부장|대리|사장|대표|비서|회사|직장|출근|면접|신입|인턴|동료|교수/),
        R('적·경쟁자', /원수|앙숙|혐관|라이벌|숙적|적국|포로/),
        R('여럿', /단체방|단톡|남자들|여자들|하렘|후보|셋|넷/),
        R('낯선 사람·이웃', /이웃|옆집|처음 본|낯선|룸메|하숙|손님|헌팅/),
      ] },
    { id: 'event', name: '첫 사건', kinds: 'cs', opts: ['상대의 잘못을 봄', '통보·선언을 들음', '첫날', '오랜만의 재회', '내가 들킴·내가 사고 침', '떠맡음·주움',
      '기한·목표가 시작됨', '빙의·회귀로 눈뜸', '갇힘·끌려감', '고백·청혼을 받음', '평소의 한 장면'],
      help: '첫 화면에서 이미 벌어져 있는 일입니다.',
      rules: [
        R('빙의·회귀로 눈뜸', /빙의|회귀|환생|전생/),
        R('내가 들킴·내가 사고 침', /들킴|들켰|들키|쏟|내 실수|사고를? 쳤|잘못 보낸|잘못 초대|공략집|뒷담/),
        R('상대의 잘못을 봄', /목격|외도|불륜|바람|두 집|다른 여자|다른 남자|여사친에게|부인함|열애 부인|속임|속였|배신|낯선 구두/),
        R('기한·목표가 시작됨', /D-\d+|\d+일 ?전|\d+일 안|기한|시한|한 달 전|100일|유효기간|사흘 뒤/),
        R('통보·선언을 들음', /통보|헤어지자|헤어질까|이혼하|이혼 ?서류|결혼한다|결혼해|선언|파혼|해고|폐기|질척대지|기다리지 마|만나라/),
        R('오랜만의 재회', /재회|다시 만|돌아온|돌아왔|귀환|년 만|출소|마주침|년 뒤/),
        R('갇힘·끌려감', /갇|감금|납치|끌려|포로|탈출/),
        R('떠맡음·주움', /주움|주웠|떠맡|맡게|키우라|입양|데려갈|알 ?육아|담당/),
        R('고백·청혼을 받음', /고백|청혼|프러포즈|혼인하자|결혼하자|사귀자/),
        R('첫날', /첫날|첫 출근|첫 만남|첫 눈맞춤|첫 의뢰|첫 수업|입사|부임|이사 ?온|처음 만|첫 술자리/),
      ] },
    { id: 'feel', name: '감정', kinds: 'cs', opts: ['억울함·분노', '서운함', '긴장·두려움', '통쾌함·우위', '애틋함·보호', '설렘', '웃음', '궁금증'],
      help: '유저가 첫 화면에서 먼저 느끼는 감정입니다.',
      rules: [
        R('웃음', /코믹|병맛|개그|투정|허당|엉뚱|로코/),
        R('억울함·분노', /뻔뻔|배신|외도|불륜|바람|빼앗|뺏|누명|죄인|폐기|실패작|경멸|부인함|이름도 모|조연|이번만 이해|질척/),
        R('긴장·두려움', /감금|납치|집착|감시|위협|처형|살아남|괴물|원혼|좀비|폭군|폭주|공포|각오|죽겠|먹는다/),
        R('통쾌함·우위', /황제가 되어|고르|후보|매달|애원|무릎|후회|복수|갚/),
        R('서운함', /권태|각방|식어|무심|차가운|차갑|냉담|선 긋|당연하게|읽씹|무뚝뚝|무시/),
        R('애틋함·보호', /아이|아기|육아|돌보|키우|기대어|죽은 연인|기억 잃|간호|구원/),
        R('설렘', /짝사랑|고백|첫사랑|다정|애교|설레|꼬시|유혹|썸|칭찬/),
        R('궁금증', /비밀|정체|숨기|숨김|이유|미스터리|수상|의문|누구/),
      ] },
    { id: 'seat', name: '유저의 자리', kinds: 'c', opts: ['당한 쪽', '낮은 쪽', '쥔 쪽', '돌보는 쪽', '들킨 쪽'],
      help: '보고서의 세 칸 중 첫째 칸입니다.',
      rules: [
        R('들킨 쪽', /들킴|들켰|들키|쏟|내 실수|사고를? 쳤|잘못 보낸|공략집|뒷담/),
        R('돌보는 쪽', /아이를|아기|육아|키우|돌보|주움|주웠|입양|알 ?육아|떠맡/),
        R('쥔 쪽', /황제가 되어|고르|후보|내가 주인|매달|애원|무릎|빌며|부적으로 명령/),
        R('낮은 쪽', /후궁|낮은 등급|포로|사역마|실패작|최약체|폐기|노예|애완|신입|조연|[EF]급|하녀|시녀|이름도 모|품평/),
        R('당한 쪽', /배신|외도|불륜|바람|무시|경멸|빼앗|뺏|통보|부인함|각방|권태|버림|버려|속임|속였|이번만 이해|질척/),
      ] },
    { id: 'att', name: '상대의 태도', kinds: 'c', opts: ['뻔뻔함', '차가움·경멸', '집착·감시', '나에게만 다정', '뒤늦은 매달림', '귀찮게 굶', '속을 숨김'],
      help: '보고서의 세 칸 중 둘째 칸입니다.',
      rules: [
        R('뒤늦은 매달림', /매달|애원|후회|붙잡|돌아와|빌며|무릎/),
        R('뻔뻔함', /뻔뻔|당당|이번만 이해|다시 연애하자|부인함|질척대지|어차피|기다리지 마/),
        R('집착·감시', /집착|감시|감금|납치|독점|소유/),
        R('차가움·경멸', /차가운|차갑|경멸|무시|철벽|냉담|선 긋|각방|혐오|싫어하|폐기|품평/),
        R('나에게만 다정', /나에게만|내 전화엔|나한테만|집에선|집에서만|다정|애교|챙겨/),
        R('귀찮게 굶', /투정|귀찮|안 떨어|졸라|칭찬 기다|침대 취급/),
        R('속을 숨김', /숨기|숨김|비밀|속으론|속을|인 척|정체/),
      ] },
    { id: 'title', name: '제목 형태', kinds: 'cs', opts: ['인물 이름', '상황 문장', '상대의 대사', '관계·낱말', '이름 아님(줄여 적힘)'],
      help: '보고서 자료의 제목은 줄여 적은 것이라 이름인지 아닌지만 나눴습니다.' },
    { id: 'line', name: '첫 대사 유형', kinds: 'cs', opts: ['뻔뻔한 통보', '추궁하는 질문', '고르라는 말', '부탁', '들킨 순간', '수치판', '여운'],
      help: '첫 화면이 유저에게 던지는 마지막 대사입니다. 보고서의 끝내는 방식 일곱 가지와 같습니다.' },
    { id: 'cover', name: '표지 구도', kinds: 'cs', opts: ['한 사람(얼굴~가슴)', '한 사람(전신·멀리)', '두 사람', '여러 명(칸 나눔)', '화면·소품 중심'],
      help: '보고서에는 작품별 표지 기록이 없습니다. 캡처로 넣는 작품부터 쌓입니다.' },
    { id: 'ctext', name: '표지 글자', kinds: 'cs', opts: ['글자 없음', '사건 한 문장', '말풍선 여러 개', '이름·작은 글 여러 덩이'] },
    /* 스토리챗 전용 */
    { id: 'genre', name: '장르', kinds: 's', opts: ['로맨스', '로판', '일상/현대', 'SF/판타지', '무협', '시대', 'BL', 'GL', '공포·미스터리', '기타'],
      rules: [R('로판', /로판|로맨스 ?판타지/), R('BL', /\bBL\b|비엘/i), R('GL', /\bGL\b|백합/i), R('무협', /무협|강호|문파/), R('시대', /시대|사극|조선|궁중/),
        R('공포·미스터리', /공포|호러|괴담|미스터리|추리/), R('SF/판타지', /SF|판타지|헌터|마법|던전|우주|이세계/i), R('일상/현대', /일상|현대|오피스/), R('로맨스', /로맨스|순애|연애/)] },
    { id: 'world', name: '세계관', kinds: 's', opts: ['현대 일상', '현대 판타지(헌터·이능)', '서양풍 판타지·궁정', '동양풍·무협·사극', 'SF·미래', '아포칼립스·재난', '게임·가상 세계', '괴담·호러', '기타'],
      rules: [R('현대 판타지(헌터·이능)', /헌터|게이트|이능|센티넬|각성/), R('아포칼립스·재난', /아포칼립스|좀비|멸망|재난|생존/), R('게임·가상 세계', /게임 ?속|가상|로그인|NPC/i),
        R('동양풍·무협·사극', /무협|강호|조선|사극|황궁|동양풍/), R('서양풍 판타지·궁정', /제국|공작|황녀|마법|기사|성녀|마왕|로판/), R('SF·미래', /SF|우주|미래|안드로이드|사이버/i), R('괴담·호러', /괴담|호러|공포|귀신/)] },
    { id: 'role', name: '유저의 역할', kinds: 's', opts: ['정해진 주인공', '자유 설정', '빙의·환생자', '지도자·운영자', '탐정·조사자', '생존자', '조력자·관찰자', '악역'],
      rules: [R('빙의·환생자', /빙의|환생|회귀|전생/), R('지도자·운영자', /황제|왕이 되|영주|사장|운영|경영|지도자|길드장/), R('탐정·조사자', /탐정|수사|조사|추리|형사/), R('생존자', /생존|살아남|탈출/), R('악역', /악역|악녀|빌런|흑막/)] },
    { id: 'goal', name: '목표', kinds: 's', opts: ['연애 성사', '복수·되갚기', '생존·탈출', '성장·육성', '진실 찾기', '경영·운영', '구원·지키기', '자유(정해진 목표 없음)'],
      rules: [R('복수·되갚기', /복수|되갚|갚아|응징/), R('생존·탈출', /생존|살아남|탈출|도망/), R('진실 찾기', /진실|범인|비밀을|추리|수사/), R('경영·운영', /경영|운영|키워 ?내|영지|가게/), R('성장·육성', /성장|육성|레벨|수련|강해/), R('구원·지키기', /구원|구해|지켜/), R('연애 성사', /공략|꼬시|연애|사랑받/)] },
    { id: 'cast', name: '조연 수', kinds: 's', opts: ['없음', '1명', '2~3명', '4명 이상'] },
    { id: 'stat', name: '스탯과 상태창', kinds: 's', opts: ['없음', '호감도만', '스탯 여러 개', '상태창·수치판 중심'],
      rules: [R('상태창·수치판 중심', /상태창|수치판|현황판/), R('스탯 여러 개', /스탯|능력치|레벨/), R('호감도만', /호감도/)] },
    { id: 'ending', name: '엔딩 수', kinds: 's', opts: ['열린 결말', '1개', '2~3개', '4개 이상'] },
    { id: 'replay', name: '다시 할 이유', kinds: 's', opts: ['엔딩 갈래', '인물 갈아타기', '역할·설정 바꾸기', '숨은 사건·수집', '수치·기록 도전', '없음'],
      rules: [R('엔딩 갈래', /멀티 ?엔딩|엔딩 ?\d+|결말이 갈/), R('숨은 사건·수집', /히든|숨은|수집|도감/), R('인물 갈아타기', /공략 ?대상|루트/)] },
  ];
  C.axis = id => C.AXES.find(a => a.id === id);
  C.axesFor = k => C.AXES.filter(a => a.kinds.includes(k));
  C.axisByName = name => { const n = String(name || '').replace(/\s/g, ''); return C.AXES.find(a => a.name.replace(/\s/g, '') === n); };

  /* ───────── 작은 도구 ───────── */
  C.num = function (s) {
    if (s == null) return null;
    if (typeof s === 'number') return isFinite(s) ? s : null;
    s = String(s).replace(/[,\s]/g, '').replace(/^(약|총|누적)/, '').replace(/(이상|정도|\+)$/, '').replace(/(회|건|장|번|편|개|명|위)$/, '');
    if (!s) return null;
    const m = s.match(/^(\d+(?:\.\d+)?)(K|M|B|천|만|억)?$/i);
    if (!m) return null;
    const mul = { k: 1e3, m: 1e6, b: 1e9, '천': 1e3, '만': 1e4, '억': 1e8 }[(m[2] || '').toLowerCase()] || 1;
    return Math.round(parseFloat(m[1]) * mul);
  };
  C.fmt = function (n) {
    if (n == null || n === '') return '';
    if (n >= 1e6) return (Math.round(n / 1e5) / 10) + 'M';
    if (n >= 1000 && n % 100 === 0) return (n / 1000) + 'K';
    if (n >= 10000) return (Math.round(n / 100) / 10) + 'K';
    return Number(n).toLocaleString('ko-KR');
  };
  C.pad = n => String(n).padStart(2, '0');
  C.today = function (d) { d = d || new Date(); return d.getFullYear() + '-' + C.pad(d.getMonth() + 1) + '-' + C.pad(d.getDate()); };
  C.date = function (s, todayStr) {
    if (!s) return null;
    s = String(s).trim(); todayStr = todayStr || C.today();
    let m = s.match(/^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/) || s.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (m) return ok(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{2})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})\.?$/);
    if (m) return ok(2000 + +m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?\.?$/);
    if (m) { const y = +todayStr.slice(0, 4), r = ok(y, +m[1], +m[2]); return r && r > todayStr ? ok(y - 1, +m[1], +m[2]) : r; }
    return null;
    function ok(y, mo, d) { const t = new Date(y, mo - 1, d); if (y < 2020 || y > 2100 || t.getMonth() !== mo - 1 || t.getDate() !== d) return null; return y + '-' + C.pad(mo) + '-' + C.pad(d); }
  };
  C.addDays = function (s, n) { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return C.today(d); };
  C.dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
  C.norm = s => String(s || '').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');
  C.tkey = s => C.norm(s) || String(s || '').trim(); // 기호뿐인 제목은 원문 그대로 견줌
  C.median = function (a) { a = a.filter(x => x != null).slice().sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  C.uid = () => 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  C.kindOf = function (s) { s = String(s || '').replace(/\s/g, ''); if (/^(스|s$|story)/i.test(s)) return 's'; if (/^(캐|c$|char)/i.test(s)) return 'c'; return null; };
  C.tierOf = function (s) { s = String(s || '').replace(/\s/g, ''); if (/인기|히트|뜬작|상위/.test(s) && !/안/.test(s)) return 'hit'; if (/안뜬|안뜸|랭킹밖|비인기/.test(s)) return 'out'; if (/중간|보통/.test(s)) return 'mid'; if (/하위/.test(s)) return 'low'; return null; };

  /* 랭킹 이름과 순위 읽기: "여일7", "여성 일간 7위", "7" */
  C.boardName = function (b) {
    b = String(b || '').trim(); const k = b.replace(/\s/g, '').replace(/(신작)?(랭킹|순위)$/, '');
    const m = k.match(/^(여성?|남성?|전체?)(일간?|주간?|월간?)$/);
    return m ? ({ '여': '여성', '남': '남성', '전': '전체' })[m[1][0]] + ' ' + ({ '일': '일간', '주': '주간', '월': '월간' })[m[2][0]] : b.replace(/\s+/g, ' ');
  };
  C.rankCell = function (boardCell, rankCell) {
    let b = String(boardCell || '').trim(); const raw = String(rankCell || '').trim(), AR = '[▲▼△▽↑↓⬆⬇🔺🔻]\\uFE0F?', only = raw.match(new RegExp('^(\\d+)\\s*' + AR + '$', 'u')); if (only) return { board: C.boardName(b), rank: +only[1] };
    /* "5▲ 2": 5위가 2계단 오른 것인지 2계단 올라 5위인지 한 칸으로는 모름 → alt 로 넘겨 표 전체 차례로 정함 */
    const alt = raw.match(new RegExp('^(\\d+)' + AR + '\\s+\\(?(\\d+)\\)?$', 'u')); if (alt) return { board: C.boardName(b), rank: +alt[2], alt: [+alt[1], +alt[2]], two: true };
    const mv = raw.match(/^\d+\s*위?\s*(?:→|->|⇒)\s*(\d+)\s*위?$/); if (mv) return { board: C.boardName(b), rank: +mv[1], two: true };
    if ((raw.match(/위/g) || []).length > 1 || /계단|지난/.test(raw)) { const m = raw.match(/(?:계단|이번|현재).*?(\d+)\s*위/) || raw.match(/(?:에서|→|->|>)\s*(\d+)\s*위/) || raw.match(/(\d+)\s*위/); return { board: C.boardName(b), rank: m ? +m[1] : null, two: true }; }
    const r = raw.replace(/(\d+)\s*위.*$/, '$1위').replace(/[(\[]?(?:[▲▼△▽↑↓⬆⬇🔺🔻+\-−–]\uFE0F?|상승|하락|up|down)\d+\s*[)\]]?/giu, ' ').replace(/\d+[▲▼△▽↑↓⬆⬇🔺🔻]\uFE0F?/gu, ' ').replace(/[(\[]?\s*(?:[▲▼△▽↑↓⬆⬇🔺🔻+\-−–]\uFE0F?|상승|하락|up|down)\s+\d+\s*[)\]]?|\bnew\b/giu, ' ').trim(), src = r || b;
    const sh = (b || r).replace(/\s/g, '').match(/^(여|남|전)(일|주|월)(\d+)$/); if (sh && (!r || !b)) return { board: C.boardName(sh[1] + sh[2]), rank: +sh[3] };
    const n = src.match(/([\d,]+)\s*위/) || (r && r.match(/^\D{0,12}?([\d,]+)/)), rank = n ? parseInt(n[1].replace(/,/g, ''), 10) || null : null;
    if (n) { const pre = src.slice(0, n.index).trim(); if (/[일주월]간?$/.test(pre.replace(/\s|랭킹|순위/g, '')) && (!b || !r)) b = pre; else if (!r) b = pre; }
    return { board: C.boardName(b), rank, two: !!rank && !/위/.test(src) && (r.match(/\d[\d,]*/g) || []).length > 1 };
  };

  /* ───────── 붙여넣기 읽기 ───────── */
  const COLS = [
    ['title', /^(제목|작품|작품명|작품제목|작품이름|이름|타이틀|제목\(줄임\))$/], ['intro', /^(한줄소개|한줄|소개|상황|상황·첫장면|한줄요약)$/], ['tags', /^(태그|해시태그)$/],
    ['kind', /^(종류|구분종류|챗종류|작품종류|챗)$/], ['board', /^(랭킹|랭킹명|랭킹이름|랭킹종류|탭|목록)$/], ['rank', /^(현재)?(순위|등수)$/], ['talks', /^(누적|총|전체)?(대화수|대화|채팅수|대화량)$/],
    ['cm', /^(누적|총)?(댓글|댓글수)$/], ['img', /^(그림|그림수|이미지)$/], ['rev', /^(고친횟수|판|수정|수정횟수|버전)$/], ['pub', /^(공개일|출시일|등록일)$/],
    ['seen', /^(본날짜|본날|조사일|날짜|본날짜\(조사일\))$/], ['src', /^(출처)$/], ['note', /^(메모|비고)$/], ['tier', /^(구분|성과구분|성과)$/], ['num', /^(번호|no\.?|#)$/i],
  ];
  C.PASTE_COLS = ['제목', '한줄소개', '태그', '종류', '랭킹', '순위', '대화 수', '댓글 수', '공개일', '본 날짜', '출처'];
  /* 글에서 표 줄만 골라 칸으로 나눔. 설명글, 코드 상자 표시, 구분선은 건너뜀. n.skipped = 건너뛴 줄 수 */
  C.splitTable = function (text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n').filter(l => l.trim() && !/^\s*(```|~~~)/.test(l));
    const cnt = ch => lines.filter(l => l.split(ch).length > 2).length; let rows, skipped = 0;
    const score = cut => Math.max(0, ...lines.slice(0, 200).map(l => { const h = C.mapHeader(cut(l)); return h ? h.filter(Boolean).length : 0; })), sP = score(l => l.replace(/^\s*\||\|\s*$/g, '').split('|').map(c => c.trim())), sT = score(l => l.split('\t').map(c => c.trim())), sC = score(l => csv(l));
    const tabHead = Math.max(sT, sC) > sP && !(sP && lines.some(l => /^\s*\|/.test(l) && C.mapHeader(l.replace(/^\s*\||\|\s*$/g, '').split('|').map(c => c.trim()))));
    const clean = c => c.replace(/\\\|/g, '|').replace(/\\~/g, '~').replace(/\*\*|<br\s*\/?>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!tabHead && cnt('|') || !tabHead && lines.length && lines.every(l => l.includes('|'))) {
      const use = lines.filter(l => l.includes('|')); skipped = lines.length - use.length;
      rows = use.filter(l => !/^[\s|:\-]+$/.test(l)).map(l => { let s = l.trim(); if (s.startsWith('|')) s = s.slice(1); if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1); return s.split(/(?<!\\)\|/).map(clean); });
    } else if (sC <= sT && lines.some(l => l.includes('\t'))) { const use = lines.filter(l => l.includes('\t')); skipped = lines.length - use.length; rows = use.map(l => l.split('\t').map(clean)); }
    else { const h = lines.findIndex(l => C.mapHeader(csv(l))); const n = h >= 0 ? csv(lines[h]).length : 0; if (h > 0) skipped = h;
      rows = (h > 0 ? lines.slice(h) : lines).map(l => { const a = csv(l); if (!n || a.length === n) return a; const b = csv(l.replace(/(?<![\d"])(\d{1,3})((?:,\d{3})+)(?!\d)/g, (m, x, y) => x + y.replace(/,/g, ''))); return b.length === n ? b : a; });
      if (n > 1) { const all = rows.length; rows = rows.filter(r => r.length > 1); skipped += all - rows.length; } }
    rows.skipped = skipped; return rows;
    function csv(l) { const out = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"' && !cur.trim()) q = true; else if (ch === ',') { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; }
  };
  C.mapHeader = function (row) {
    const map = []; let hits = 0;
    row.forEach((cell, i) => {
      const k = String(cell).replace(/\s/g, '');
      const c = COLS.find(x => x[1].test(k));
      if (c) { map[i] = c[0]; hits++; return; }
      const ax = C.axisByName(k);
      if (ax) { map[i] = 'ax:' + ax.id; hits++; }
    });
    return hits >= (row.length > 1 ? 2 : 1) && map.includes('title') ? map : null;
  };
  C.pickOpt = function (ax, v, loose) {
    const n = C.norm(v); if (!n || /^(모름|알수없음|기록없음|미상)$/.test(n)) return null;
    const ex = ax.opts.find(o => C.norm(o) === n); if (ex) return ex;
    if (ax.id === 'cast' || ax.id === 'ending') { const ks = (String(v).match(/\d+/g) || []).map(Number); if (ks.length) { const u = ax.id === 'cast' ? '명' : '개', of = k => k === 0 ? (ax.id === 'cast' ? '없음' : null) : ax.opts.find(o => k === 1 ? o === '1' + u : k <= 3 ? o === '2~3' + u : o === '4' + u + ' 이상') || null, all = [...new Set(ks.map(of))]; return all.length === 1 ? all[0] : /[~∼\-–]/.test(v) ? null : of(ks.reduce((a, b) => a + b, 0)); } }
    return loose && n.length >= 2 ? ax.opts.find(o => C.norm(o).includes(n) || C.norm(o).length >= 2 && n.includes(C.norm(o))) || null : null;
  };
  /* 표 글 → 작품 줄. 반환 {rows:[{…, err}], header:bool} */
  C.parsePaste = function (text, defKind, todayStr, def) {
    def = def || {}; todayStr = todayStr || C.today();
    const tbl = C.splitTable(text); if (!tbl.length) return { rows: [], header: false, skipped: 0 };
    let map = null, width = 0, head = []; const header = tbl.some(r => C.mapHeader(r));
    if (!header) { if (!tbl.every(r => r.length >= 6)) return { rows: [], header: false, skipped: tbl.length }; map = ['title', 'intro', 'tags', 'kind', 'board', 'rank', 'talks', 'pub', 'seen', 'src']; }
    const out = [], unknown = new Set(), missed = String(text || '').split('\n').filter(l => /^[\s\-*#]*못\s*읽/.test(l) && !l.includes('|')).map(l => l.replace(/^[\s\-*]+/, '').trim()).filter(l => !/^규칙/.test(l)); let skipped = tbl.skipped || 0;
    tbl.forEach(cells => {
      const h = C.mapHeader(cells); if (h) { map = h; width = cells.length; cells.forEach((c, i) => { if (!h[i] && c.trim()) unknown.add(c.trim()); }); head = cells; return; } // 표가 여러 개면 머리줄마다 칸을 다시 맞춤
      if (!map) { skipped++; return; }
      const idx = out.length, g = {}, cls = {};
      cells.forEach((c, i) => { const k = map[i]; if (!k || c === '' || c === '-' || c === '—') return; if (k.startsWith('ax:')) cls[k.slice(3)] = c; else g[k] = c; });
      if (!g.kind) { const kc = cells.find(c => /^(캐챗|스챗|캐릭터챗|스토리챗)$/.test(c.replace(/\s/g, ''))); if (kc) g.kind = kc; else { const i = head.findIndex(h => /^(구분|유형|분류)$/.test(h.replace(/\s/g, ''))); if (i >= 0 && /^(스토리|캐릭터)$/.test((cells[i] || '').trim())) g.kind = cells[i].trim(); } }
      const rk = C.rankCell(g.board, g.rank); if (!rk.board && rk.rank != null && def.board) rk.board = C.boardName(def.board);
      const row = {
        n: idx + 1, title: (g.title || '').trim(), intro: g.intro || '', tags: g.tags ? g.tags.split(/[,#·\/\s]+/).map(t => t.trim()).filter(Boolean) : [],
        kind: C.kindOf(g.kind) || defKind, board: rk.board, rank: rk.rank, talks: C.num(g.talks), cm: C.num(g.cm), img: C.num(g.img), rev: C.num(g.rev),
        pub: C.date(g.pub, todayStr), seen: C.date(g.seen, todayStr) || def.seen || todayStr, noDate: !g.seen, src: g.src || def.src || '', note: g.note || '', tier: C.tierOf(g.tier) || def.tier || null, cls: {}, warn: [],
      };
      if (!row.title) row.err = '제목이 비어 있음';
      if (width && cells.length !== width) { row.bad = 1; row.warn.push('칸 수가 머리줄과 다릅니다(' + cells.length + '칸 / ' + width + '칸). 값이 밀렸을 수 있습니다'); }
      if (row.seen > todayStr) { row.warn.push('본 날짜가 앞날이라 오늘로 넣음: ' + row.seen); row.seen = todayStr; }
      if (row.rank != null && row.rank > 1000) { row.warn.push('순위가 너무 큽니다: ' + row.rank); row.bad = 1; }
      if (rk.alt) row.alt = rk.alt; else if (rk.two) { row.warn.push('순위 칸에 숫자가 둘입니다: ' + g.rank); row.bad = 1; }
      if (g.cm && row.cm == null) row.warn.push('댓글 수를 읽지 못함: ' + g.cm);
      if (g.talks && row.talks == null) row.warn.push('대화 수를 읽지 못함: ' + g.talks);
      if (g.rank && row.rank == null) row.warn.push('순위를 읽지 못함: ' + g.rank);
      if (g.pub && !row.pub) row.warn.push('공개일을 읽지 못함: ' + g.pub);
      if (g.seen && !C.date(g.seen, todayStr)) row.warn.push('본 날짜를 읽지 못해 오늘로 넣음');
      if (g.kind && !C.kindOf(g.kind)) row.warn.push('종류를 읽지 못해 지금 고른 종류로 넣음');
      for (const [aid, val] of Object.entries(cls)) {
        const ax = C.axis(aid); if (!ax || !ax.kinds.includes(row.kind)) continue;
        const pick = v => C.pickOpt(ax, v, true);
        if (ax.multi) { const vs = val.split(/[,\/]+/).map(pick).filter(Boolean); if (vs.length) row.cls[aid] = [...new Set(vs)]; }
        else { const v = pick(val); if (v) row.cls[aid] = v; else if (C.norm(val) && !/^(모름|없음|기록없음|알수없음|미상)$/.test(C.norm(val))) row.warn.push(ax.name + ' 값을 못 맞춤: ' + val); }
      }
      out.push(row);
    });
    const two = out.filter(r => r.alt), rises = i => { let up = 0, dn = 0; for (let k = 1; k < out.length; k++) { const a = out[k - 1], b = out[k], x = a.alt ? a.alt[i] : a.rank, y = b.alt ? b.alt[i] : b.rank; if (x != null && y != null) y > x ? up++ : dn++; } return up >= 2 && !dn; };
    if (two.length) { const a = rises(0), b = rises(1), i = a !== b ? a ? 0 : 1 : -1; for (const r of two) { if (i >= 0) r.rank = r.alt[i]; else { r.warn.push('순위 칸에 숫자가 둘입니다: ' + r.alt.join(', ')); r.bad = 1; } delete r.alt; } }
    return { rows: out, header, skipped, unknown: [...unknown].filter(u => !/^(번호|구분|유형|분류)$/.test(u)), missed };
  };

  /* 같은 작품 찾기: {hit: 확실한 한 편, maybe: [물어볼 후보]} */
  C.matchWork = function (row, works) {
    const n = C.tkey(row.title), no = { hit: null, maybe: [], ask: false }; if (!n) return no;
    const same = works.filter(w => w.k === row.kind && !w.ex), exact = same.filter(w => C.tkey(w.t) === n || (w.full && C.tkey(w.full) === n));
    /* 제목이 같아도 소개가 전혀 다르면 다른 작품일 수 있어 묻는다 */
    const like = w => { const ss = [w.s, w.s2].filter(Boolean); const a = C.norm(row.intro); return !a || !ss.length || ss.some(x => { const b = C.norm(x); return a.length < 6 || b.length < 6 || a.includes(b) || b.includes(a) || C.sim(row.intro, x) >= 0.15; }); };
    const good = exact.filter(like), own = good.filter(w => !w.base);
    if (own.length === 1) return { hit: own[0], maybe: exact, ask: false };
    if (good.length === 1) return { hit: good[0], maybe: exact, ask: false };
    const near = same.filter(w => !exact.includes(w) && like(w) && row.intro && (() => { const t = C.norm(w.t); return t.length >= 3 && n.length >= 3 && (n.includes(t) || t.includes(n)) || C.sim(row.title, w.t) >= 0.8; })());
    const maybe = [...exact, ...near].slice(0, 5); return { hit: null, maybe, ask: maybe.length > 0 };
  };
  /* 기록 한 줄 더하기: 같은 날·같은 랭킹이면 새 값으로 바꿈 */
  C.addObs = function (obs, o) {
    const i = obs.findIndex(x => x.d === o.d && (x.b || '') === (o.b || '') && !x.p); const c = {};
    for (const [k, v] of Object.entries(o)) if (v != null && v !== '') c[k] = v;
    const out = obs.slice(); if (i >= 0) out[i] = Object.assign({}, out[i], c); else out.push(c);
    return out;
  };

  /* ───────── 합치기: 두 기기·두 탭에서 따로 고쳐도 칸별로 나중 것을 남김 ─────────
     항목 = {id, u:마지막 시각, f:{칸 이름: 고친 시각}, ox:{지운 기록: 시각}, …}. 기록(obs, log)은 줄마다 시각(u)을 따로 가짐 */
  const NEST = ['cls', 'checks', 'why', 'res', 'pick'], ROWS = { obs: o => o.d + '|' + (o.b || ''), log: o => o.d }, UNION = ['pr_c', 'pr_s', 'ign', 'tg'];
  const J = v => v === undefined ? '' : canon(v), clone = v => v === undefined ? v : JSON.parse(JSON.stringify(v));
  function canon(v) { return v && typeof v === 'object' ? Array.isArray(v) ? '[' + v.map(canon).join() + ']' : '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v) ?? 'null'; }
  C.canon = canon;
  const flat = it => { const o = {}; for (const k in it) { if (['id', 'u', 'f', 'ox', 'obs', 'log'].includes(k) || it[k] === undefined) continue; if (k === 'pr') { for (const p of it.pr || []) o['pr.' + p] = 1; continue; } if (NEST.includes(k) && it[k] && typeof it[k] === 'object' && !Array.isArray(it[k])) for (const s in it[k]) { if (it[k][s] !== undefined) o[k + '.' + s] = it[k][s]; } else o[k] = it[k]; } return o; };
  const unflat = (o, base) => { for (const k of Object.keys(o).sort()) { const i = k.indexOf('.'); if (i === 2 && k.startsWith('pr.')) { (base.pr = base.pr || []).push(k.slice(3)); continue; } if (i > 0 && NEST.includes(k.slice(0, i))) (base[k.slice(0, i)] = base[k.slice(0, i)] || {})[k.slice(i + 1)] = o[k]; else base[k] = o[k]; } return base; };
  const stampOf = (it, k) => { if (!it.f) return it.u || 0; const i = k.indexOf('.'); return Math.max(it.f[k] || 0, i > 0 ? it.f[k.slice(0, i)] || 0 : 0); };
  /* 기록 한 줄: 칸마다 시각을 봄. x.u = 줄 시각, x.f = 줄과 시각이 다른 칸 */
  const RK = x => Object.keys(x).filter(k => k !== 'u' && k !== 'f'), rs = (x, k) => x.f && x.f[k] != null ? x.f[k] : k in x ? x.u || 0 : -1;
  const rowUp = (cur, was, next, now) => { const o = clone(next), f = Object.assign({}, cur && cur.f), u = cur && cur.u || 0; delete o.u; delete o.f; if (!cur) { o.u = now; return o; }
    const out = {}; for (const k of new Set([...RK(cur), ...RK(o)])) { const same = canon((was || {})[k]) === canon(o[k]); const v = same ? cur[k] : o[k]; if (!same) f[k] = now; if (v !== undefined) out[k] = v; } out.u = u; if (Object.keys(f).length) out.f = f; return out; };
  const rowMax = x => Math.max(x.u || 0, ...Object.values(x.f || {}));
  const mergeRow = (x, y) => { const o = {}, f = {}, u = Math.max(x.u || 0, y.u || 0); for (const k of new Set([...RK(x), ...RK(y), ...Object.keys(x.f || {}), ...Object.keys(y.f || {})])) { const a = rs(x, k), b = rs(y, k), v = a > b ? x[k] : b > a ? y[k] : canon(x[k]) >= canon(y[k]) ? x[k] : y[k], s = Math.max(a, b); if (v !== undefined) o[k] = clone(v); if (s !== u || v === undefined) f[k] = s; } o.u = u; if (Object.keys(f).length) o.f = f; return o; };
  /* base 에서 next 로 바뀐 칸에만 시각을 찍어 cur 위에 얹음 */
  C.applyEdit = function (cur, base, next, now) {
    now = Math.max(now, (cur && cur.u || 0) + 1); // 시계가 늦은 기기에서도 나중에 고친 것이 이김
    const a = flat(base || {}), b = flat(next), c = flat(cur || {}), f = Object.assign({}, cur && (cur.f || Object.fromEntries(Object.keys(c).map(k => [k, cur.u || 0])))), out = { id: next.id };
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (J(a[k]) !== J(b[k])) { f[k] = now; if (b[k] === undefined) delete c[k]; else c[k] = clone(b[k]); } else if (c[k] === undefined && !f[k] && b[k] !== undefined) c[k] = clone(b[k]);
    unflat(c, out); const ox = Object.assign({}, cur && cur.ox);
    for (const [r, key] of Object.entries(ROWS)) {
      const m = new Map((cur && cur[r] || []).map(o => [key(o), o])), A = new Map((base && base[r] || []).map(o => [key(o), o])), B = new Map((next[r] || []).map(o => [key(o), o]));
      const bare = o => { if (!o) return ''; const x = Object.assign({}, o); delete x.u; delete x.f; return canon(x); };
      for (const [k, o] of B) if (bare(o) !== bare(A.get(k))) { m.set(k, rowUp(m.get(k), A.get(k), o, now)); } else if (!m.has(k) && !ox[r + '|' + k]) m.set(k, clone(o));
      for (const k of A.keys()) if (!B.has(k)) { m.delete(k); ox[r + '|' + k] = now; }
      if (m.size) out[r] = [...m.values()].sort((x, y) => key(x) < key(y) ? -1 : 1);
    }
    if (Object.keys(ox).length) out.ox = ox; out.f = f; out.u = now; return out;
  };
  C.mergeItem = function (a, b) {
    if (!a) return clone(b); if (!b) return clone(a);
    const A = flat(a), B = flat(b), o = {}, f = {}, out = { id: a.id };
    for (const k of new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(a.f || {}), ...Object.keys(b.f || {})])) {
      const sa = stampOf(a, k), sb = stampOf(b, k); let v;
      if (UNION.includes(k)) v = A[k] || B[k] ? [...new Set([...(A[k] || []), ...(B[k] || [])])].sort() : undefined;
      else v = sa > sb ? A[k] : sb > sa ? B[k] : A[k] === undefined ? B[k] : B[k] === undefined ? A[k] : canon(A[k]) >= canon(B[k]) ? A[k] : B[k];
      const s = Math.max(sa, sb); if (s) f[k] = s; if (v !== undefined) o[k] = clone(v);
    }
    unflat(o, out); const ox = {}; for (const x of [a.ox, b.ox]) for (const k in x || {}) ox[k] = Math.max(ox[k] || 0, x[k]);
    for (const [r, key] of Object.entries(ROWS)) {
      const m = new Map(); for (const it of [a, b]) for (const x of it[r] || []) { const k = key(x), y = m.get(k), u = rowMax(x) || (it.f ? 0 : it.u || 0); const T = ox[r + '|' + k] || 0; if (T > u) continue; const z = clone(x); if (T) for (const c of RK(z)) if (c !== 'd' && c !== 'b' && rs(x, c) >= 0 && (rs(x, c) || u) < T) { delete z[c]; if (z.f) delete z.f[c]; } m.set(k, y ? mergeRow(y, z) : z); }
      if (m.size) out[r] = [...m.values()].sort((x, y) => key(x) < key(y) ? -1 : 1);
    }
    if (Object.keys(ox).length) out.ox = ox; out.f = f; out.u = Math.max(a.u || 0, b.u || 0); return out;
  };
  /* 백업에는 있는데 지금은 다르거나 없는 칸·줄 수 */
  C.lost = function (cur, bk) { const a = flat(cur), b = flat(bk); let n = 0; for (const k in b) if (!/^(del|plan|triedCls)$/.test(k) && J(a[k]) !== J(b[k]) && b[k] !== '' && J(b[k]) !== '[]') n++; for (const [r, key] of Object.entries(ROWS)) { const m = new Map((cur[r] || []).map(o => [key(o), o])); for (const o of bk[r] || []) { const c = m.get(key(o)); if (!c || RK(o).some(k => canon(o[k]) !== canon(c[k]))) n++; } } return n; };
  C.overlay = function (cur, bk) { const o = clone(cur), b = flat(bk); for (const k in b) if (/^(del|plan|triedCls)$/.test(k) || b[k] === '' || J(b[k]) === '[]') delete b[k]; unflat(Object.assign(flat(o), b), (() => { for (const k of [...NEST, 'pr']) delete o[k]; return o; })()); for (const [r, key] of Object.entries(ROWS)) { const m = new Map((o[r] || []).map(x => [key(x), x])); for (const x of bk[r] || []) { const y = clone(x); delete y.u; delete y.f; m.set(key(x), Object.assign({}, m.get(key(x)), y)); } if (m.size) o[r] = [...m.values()]; } return o; };
  /* 모양이 틀린 항목이 화면을 멈추지 않게 거름 */
  C.cleanItem = function (id, it) {
    if (!it || typeof it !== 'object' || Array.isArray(it) || it.id !== id || !/^[wpmis]:./.test(id)) return null;
    const o = clone(it), obj = v => v && typeof v === 'object' && !Array.isArray(v), dt = d => /^\d{4}-\d\d-\d\d$/.test(d);
    if (o.del) return o;
    if ('wmi'.includes(id[0]) && !C.KIND[o.k]) return null;
    if (id[0] === 'i' && o.src != null) o.src = (Array.isArray(o.src) ? o.src : String(o.src).split(',')).filter(a => C.axis(a));
    if (id[0] === 'i' && o.pick != null && !obj(o.pick)) delete o.pick;
    for (const k of ['t', 's', 's2', 'full', 'note', 'ok', 'ng', 'introText', 'sit', ...(id[0] === 'i' ? ['why'] : ['src'])]) if (o[k] != null && typeof o[k] !== 'string') o[k] = String(o[k]);
    if (id[0] === 'w' && !o.t) return null; if (id[0] === 'w' || id[0] === 'm') { o.t = o.t || ''; o.s = o.s || ''; }
    for (const k of ['tg', 'pr', 'ign', 'opts', 'pr_c', 'pr_s']) if (o[k] != null) o[k] = Array.isArray(o[k]) ? o[k].filter(x => typeof x === 'string') : [];
    for (const k of ['cls', 'checks', 'res', 'pick', 'f', 'ox']) if (o[k] != null && !obj(o[k])) delete o[k]; if (id[0] !== 'i' && o.why != null && !obj(o.why)) delete o.why;
    for (const [r] of Object.entries(ROWS)) if (o[r] != null) o[r] = Array.isArray(o[r]) ? o[r].filter(x => obj(x) && dt(x.d)).map(x => { for (const n of ['r', 'talks', 'cm', 'img', 'rev', 'v', 'lk']) if (x[n] != null && typeof x[n] !== 'number') delete x[n]; return x; }) : [];
    if (id[0] === 'w' && !o.obs) o.obs = []; if (o.pub && !dt(o.pub)) delete o.pub; if (o.now && !(obj(o.now) && dt(o.now.d) && typeof o.now.v === 'number')) delete o.now;
    return o;
  };

  /* ───────── 작품 다루기 ───────── */
  C.sortedObs = w => (w.obs || []).slice().sort((a, b) => (a.d || '').localeCompare(b.d || ''));
  C.latest = function (w) {
    const o = C.sortedObs(w); if (!o.length) return null;
    const rk = o.filter(x => x.r != null), rd = rk.length ? rk[rk.length - 1].d : null, same = rk.filter(x => x.d === rd).sort((a, b) => a.r - b.r);
    const pick = f => { for (let i = o.length - 1; i >= 0; i--) if (o[i][f] != null) return o[i][f]; return null; };
    return { d: o[o.length - 1].d, rd, r: same.length ? same[0].r : null, b: same.length ? same[0].b || '' : o[o.length - 1].b || '', boards: same.map(x => x.b).filter(Boolean), talks: pick('talks'), cm: pick('cm'), img: pick('img'), rev: pick('rev') };
  };
  C.tier = function (w, hitRank) {
    const r = (w.obs || []).filter(o => o.r != null).map(o => o.r);
    if (w.tier && !(w.tier === 'out' && r.length)) return w.tier; // 안 뜬 작품이 순위에 오르면 자동 구분으로
    if (!r.length) return 'na';
    const b = Math.min(...r); return b <= (hitRank || 30) ? 'hit' : b <= 70 ? 'mid' : 'low';
  };
  C.TIER = { hit: '상위권', mid: '중간', low: '하위권', out: '안 뜬 작품', na: '순위 모름' };
  /* 순위 변화: 같은 랭킹에서 가장 최근 두 번 */
  C.moves = function (w) {
    const by = {}; for (const o of C.sortedObs(w)) if (o.b && o.r != null) (by[o.b] = by[o.b] || []).push(o);
    const out = [];
    for (const [b, arr] of Object.entries(by)) {
      const ds = [...new Set(arr.map(o => o.d))]; if (ds.length < 2) continue;
      const cur = arr.filter(o => o.d === ds[ds.length - 1])[0], prev = arr.filter(o => o.d === ds[ds.length - 2])[0];
      out.push({ b, from: prev.r, to: cur.r, d0: prev.d, d1: cur.d, delta: prev.r - cur.r });
    }
    return out;
  };
  C.wtext = w => [w.t, w.s, (w.tg || []).join(' '), (w.ty || []).join(' ')].filter(Boolean).join(' ');

  const SUR = '김이박최정강조윤장임한오서신권황안송류유전홍고문양손배백허남심노하곽성차주우구민진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용';
  C.titleForm = function (t) {
    t = String(t || '').trim(); if (!t) return null;
    if (/["'“”‘’「」?!]/.test(t) || /((해|아|어|줘|세|예|래)요|줘|까|냐|[했하있없됐왔갔]니|하자|지 ?마|할래|사랑해|좋아해|싫어해|말아)[.!?~]*$/.test(t) && /\s/.test(t)) return '상대의 대사';
    if (!/\s/.test(t) && /^[가-힣]{2,4}$/.test(t) && SUR.includes(t[0])) return '인물 이름';
    if (/(다|음|함|됨|였다|했다|한다)[.]?$/.test(t) && /\s/.test(t)) return '상황 문장';
    if (t.length >= 12 && /\s/.test(t)) return '상황 문장';
    return '관계·낱말';
  };
  C.lineType = function (s) {
    s = String(s || '');
    const q = s.match(/['‘“"]([^'’”"]+)['’”"]/);
    if (/호감도|수치|게이지|상태창|현황판|-?\d+%/.test(s)) return '수치판';
    if (/선택으로 끝|고르|누가 제일|지나칠까/.test(s)) return '고르라는 말';
    if (/들킴|들켰|알림이 울/.test(s)) return '들킨 순간';
    if (!q) { if (/로 끝남|침묵/.test(s)) return '여운'; return null; }
    const t = q[1];
    if (/달라|있겠|돌려보내지|해줘|해 줘|주세요|있어 ?줘|재워|제발|안 되냐|안 될까/.test(t)) return '부탁';
    if (/\?|누구야|누구세요|있나$|있냐$|뭔가$|건가$|셈이냐|어째야|알아요$|불러요$|볼일|들어보자/.test(t)) return '추궁하는 질문';
    if (/닮았|\.\.\.$/.test(t)) return '여운';
    return '뻔뻔한 통보';
  };

  /* 분류: 직접 고른 값 → 자료에 적힌 값 → 낱말 규칙 */
  C.AUTO = { c: ['type', 'rel', 'event', 'title'], s: ['type', 'genre', 'title'] };
  C.classify = function (w) {
    const out = {}; const text = C.wtext(w);
    for (const ax of C.axesFor(w.k)) {
      const man = w.cls && w.cls[ax.id];
      if (man === '?') continue; // 모름으로 직접 고름
      if (man != null && (!Array.isArray(man) || man.length)) { out[ax.id] = { v: man, src: '직접' }; continue; }
      if (w.base) { // 보고서 작품: 유형은 보고서 묶음, 나머지는 상황 한 줄을 읽고 매긴 값(h). 모르면 비워 둠
        if (ax.id === 'type') {
          const extra = ax.rules.filter(r => ['공포·미스터리', '연예인·방송'].includes(r[0]) && r[1].test(text)).map(r => r[0]);
          const v = [...new Set([...(w.ty || []), ...extra])]; if (v.length) out.type = { v, src: '보고서' };
        } else if (ax.id === 'title') { if (w.tf) out.title = { v: w.tf, src: '낱말 짐작' }; }
        else if (w.h && w.h[ax.id]) out[ax.id] = { v: w.h[ax.id], src: '읽고 분류' };
        continue;
      }
      if (ax.id === 'title') {
        const v = C.titleForm(w.t); if (v) out.title = { v, src: '낱말 짐작' };
        continue;
      }
      if (!ax.rules || !C.AUTO[w.k].includes(ax.id)) continue;
      if (ax.multi) { const vs = ax.rules.filter(r => r[1].test(text)).map(r => r[0]); if (vs.length) out[ax.id] = { v: vs, src: '낱말 짐작' }; }
      else { const r = ax.rules.find(r => r[1].test(text)); if (r) out[ax.id] = { v: r[0], src: '낱말 짐작' }; }
    }
    return out;
  };
  C.valuesOf = function (cl, axId) { const e = cl[axId]; if (!e) return []; return Array.isArray(e.v) ? e.v : [e.v]; };

  /* ───────── 분석 ───────── */
  /* 랭킹을 한 번 넣은 묶음(랭킹 이름 + 본 날짜). 보고서 자료는 겹친 작품을 한 번만 적어 빠진 줄이 있으므로 따로 셈 */
  C.snapshots = function (works) {
    const m = {};
    for (const w of works) for (const o of w.obs || []) if (o.b && o.d && o.r != null && !o.p) { const k = o.b + '|' + o.d; (m[k] = m[k] || { b: o.b, d: o.d, rows: [] }).rows.push({ w, r: o.r }); }
    return Object.values(m).map(s => { s.rows.sort((a, b) => a.r - b.r); s.n = s.rows.length; s.depth = s.rows[s.n - 1].r; const got = new Set(s.rows.map(x => x.r)); s.holes = []; for (let r = 1; r <= s.depth; r++) if (!got.has(r)) { const h = s.holes[s.holes.length - 1]; if (h && h[1] === r - 1) h[1] = r; else s.holes.push([r, r]); } s.ok = 0; for (const x of s.rows) { if (x.r !== s.ok + 1) { if (x.r === s.ok) s.ok--; break; } s.ok = x.r; } if (s.n < 10) s.ok = 0; s.full = s.ok === s.depth; return s; }).sort((a, b) => b.d.localeCompare(a.d) || a.b.localeCompare(b.b));
  };
  /* 이 작품이 랭킹에서 빠진 날: 그 뒤에 넣은 같은 랭킹에 없고, 그 랭킹을 옛 순위보다 깊게 봤을 때만 */
  C.dropped = function (w, snaps) {
    const last = {}; for (const o of w.obs || []) if (o.b && o.r != null && (!last[o.b] || o.d > last[o.b].d)) last[o.b] = o;
    const out = [];
    for (const o of Object.values(last)) { let s = null; for (const x of snaps) if (x.ok >= o.r && x.b === o.b && x.d > o.d && (!s || x.d < s.d)) s = x; if (s) out.push({ b: o.b, r: o.r, last: o.d, d: s.d }); }
    return out;
  };
  /* 지금 순위: 랭킹마다 마지막 기록을 두고, 빠지지 않은 것 가운데 가장 높은 것 */
  C.standing = function (w, snaps) {
    const last = {}; for (const o of w.obs || []) if (o.r != null && (!last[o.b || ''] || o.d > last[o.b || ''].d)) last[o.b || ''] = o;
    const all = Object.values(last); if (!all.length) return { r: null, b: '', d: '', gone: null };
    const dr = C.dropped(w, snaps), live = all.filter(o => !dr.some(x => x.b === o.b)), a = (live.length ? live : all).sort((x, y) => x.r - y.r)[0];
    return { r: a.r, b: a.b || '', d: a.d, gone: live.length ? null : dr.sort((x, y) => y.d.localeCompare(x.d))[0] };
  };
  C.prevSnap = (snaps, s) => { const usual = C.median(snaps.filter(p => p.b === s.b).map(p => p.n)); return snaps.filter(p => p.b === s.b && p.d < s.d && p.n >= Math.max(5, Math.min(s.n, usual) * 0.5)).sort((a, b) => b.d.localeCompare(a.d))[0]; };
  /* 두 묶음 견주기 */
  C.snapDiff = function (cur, prev) {
    const P = new Map(prev.rows.map(x => [x.w.id, x.r])), N = new Map(cur.rows.map(x => [x.w.id, x.r])); const depth = Math.min(cur.depth, prev.depth);
    const mv = cur.rows.filter(x => P.has(x.w.id)).map(x => ({ w: x.w, from: P.get(x.w.id), to: x.r, delta: P.get(x.w.id) - x.r }));
    return { fresh: prev.ok >= depth ? cur.rows.filter(x => !P.has(x.w.id) && x.r <= depth) : null, gone: cur.ok >= depth ? prev.rows.filter(x => !N.has(x.w.id) && x.r <= depth) : null, up: mv.filter(x => x.delta > 0).sort((a, b) => b.delta - a.delta), down: mv.filter(x => x.delta < 0).sort((a, b) => a.delta - b.delta) };
  };
  /* 준비: 분석에 쓸 작품(참고 제외 뺌)에 분류·구분·최근 값을 붙임. 구분은 가장 높았던 순위로 */
  C.prep = function (works, opt) {
    opt = opt || {}; const snaps = C.snapshots(works), D = {}, N = {}; for (const s of snaps) { D[s.b + '|' + s.d] = s.n >= 10 ? s.depth : 100; N[s.b + '|' + s.d] = s.n; }
    const aud = o => !opt.aud || (o.b || '').startsWith(opt.aud);
    return works.filter(w => !w.ex && !w.hide).filter(w => !opt.aud || (w.obs || []).some(aud))
      .map(w => { const v = opt.aud ? Object.assign({}, w, { obs: w.obs.filter(aud) }) : w, rk = (v.obs || []).filter(o => o.r != null);
        const cl = C.classify(v); if (!w.base) for (const a in cl) if (a !== 'title' && cl[a].src === '낱말 짐작') delete cl[a]; // 확인 전 값은 셈에서 뺌
        const tier = C.tier(v, opt.hitRank), K = o => o.b + '|' + o.d, dp = w.base ? [] : rk.filter(o => N[K(o)] >= 10 && D[K(o)] > 70), st = w.base ? 'r' : dp.length ? 'd' : rk.some(o => N[K(o)] >= 10) ? 's' : 't', top = dp.length ? Math.min(...dp.map(o => o.r)) : 0;
        return { w: v, cl, tier, st, ct: st === 'd' && !v.tier ? top <= (opt.hitRank || 30) ? 'hit' : top > 70 ? 'low' : 'mid' : tier, l: C.latest(v) || { boards: [] }, best: rk.length ? Math.min(...rk.map(o => o.r)) : null,
          pos: C.median(rk.map(o => Math.max(0, 1 - (o.r - 1) / (o.p ? 100 : D[o.b + '|' + o.d] || 100)))) }; });
  };
  /* 우연으로도 나올 만한 차이인지: 두 비율(피셔), 두 무리의 위치(순위합). 0.02 아래일 때만 결론으로 말함 */
  const LF = [0]; const lf = n => { for (let i = LF.length; i <= n; i++) LF[i] = LF[i - 1] + Math.log(i); return LF[n]; };
  C.fisher = function (a, n1, b, n2) { const k = a + b, N = n1 + n2, p = x => Math.exp(lf(n1) - lf(x) - lf(n1 - x) + lf(n2) - lf(k - x) - lf(n2 - k + x) - lf(N) + lf(k) + lf(N - k)), p0 = p(a); let s = 0; for (let x = Math.max(0, k - n2); x <= Math.min(k, n1); x++) { const q = p(x); if (q <= p0 * 1.0000001) s += q; } return Math.min(1, s); };
  C.rankSum = function (a, b) { const all = a.map(v => [v, 0]).concat(b.map(v => [v, 1])).sort((x, y) => x[0] - y[0]); let R = 0, i = 0, t = 0; const N = all.length, n = a.length, m = b.length; while (i < N) { let j = i; while (j < N && all[j][0] === all[i][0]) j++; const r = (i + j + 1) / 2, q = j - i; t += q * q * q - q; for (let k = i; k < j; k++) if (!all[k][1]) R += r; i = j; } const U = R - n * (n + 1) / 2, v = n * m / 12 * (N + 1 - t / (N * (N - 1))); if (!(v > 0)) return 1; const z = Math.max(0, Math.abs(U - n * m / 2) - 0.5) / Math.sqrt(v); return Math.min(1, 2 * (1 - cdf(z))); function cdf(z) { const k = 1 / (1 + 0.2316419 * z); return 1 - Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); } };
  C.ALPHA = 0.02; C.ALPHA_F = 0.01;
  /* 무리마다 따로 견준 뒤 합친 차이(멘텔-헨첼). G = [[앞쪽 편수, 앞쪽 모두, 뒤쪽 편수, 뒤쪽 모두]] */
  C.strat = function (G) {
    G = G.filter(g => g[1] && g[3]); if (!G.length) return { p: 1, pa: 0, pb: 0 }; let d = 0, v = 0, W = 0, pa = 0, pb = 0;
    for (const [a, n1, b, n0] of G) { const N = n1 + n0, m = a + b; d += a - n1 * m / N; if (N > 1) v += n1 * n0 * m * (N - m) / (N * N * (N - 1)); W += N; pa += N * a / n1; pb += N * b / n0; }
    const z = v > 0 ? Math.max(0, Math.abs(d) - 0.5) / Math.sqrt(v) : 0; return { p: G.length === 1 ? C.fisher(...G[0]) : Math.min(1, 2 * (1 - C.cdf(z))), pa: pa / W, pb: pb / W };
  };
  C.cdf = z => { const k = 1 / (1 + 0.2316419 * z); return 1 - Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); };
  C.MODE = { out: { a: '상위권', b: '안 뜬 작품', s: '안 뜸' }, low: { a: '상위권', b: '하위권', s: '하위권' }, half: { a: '위쪽 절반', b: '아래쪽 절반', s: '아래쪽' } };
  C.axisTable = function (items, axId, opt) {
    opt = opt || {}; const minN = opt.minN || 10, has = x => C.valuesOf(x.cl, axId).length > 0;
    const classed = items.filter(has), cnt = t => classed.filter(x => x.tier === t).length, SRC = ['r', 'd', 's', 't'];
    const pair = (h, c) => { const ok = SRC.filter(s => classed.filter(x => x.st === s && h(x)).length >= 5 && classed.filter(x => x.st === s && c(x)).length >= 5); return ok; };
    /* 비교 상대는 이 항목을 알 수 있는 작품이 충분할 때만 바꿈 */
    const lows = pair(x => x.ct === 'hit', x => x.ct === 'low'), nLow = classed.filter(x => lows.includes(x.st) && x.ct === 'low').length;
    let mode = cnt('out') >= minN ? 'out' : nLow >= minN ? 'low' : 'half', isHit = x => x.tier === 'hit', isCmp = x => x.tier === 'out', group = () => 'all';
    if (mode === 'low') { isHit = x => lows.includes(x.st) && x.ct === 'hit'; isCmp = x => lows.includes(x.st) && x.ct === 'low'; group = x => x.st; }
    if (mode === 'half') { const mid = {}; for (const s of SRC) mid[s] = C.median(classed.filter(x => x.st === s && x.tier !== 'out' && x.best != null).map(x => x.best)); const S = x => x.tier !== 'out' && x.best != null; isHit = x => S(x) && x.best <= mid[x.st]; isCmp = x => S(x) && x.best > mid[x.st]; const ok = pair(isHit, isCmp); if (ok.length) { const h = isHit, c = isCmp; isHit = x => ok.includes(x.st) && h(x); isCmp = x => ok.includes(x.st) && c(x); } group = x => x.st; }
    const hitsC = classed.filter(isHit), cmpsC = classed.filter(isCmp), hS = new Set(hitsC), cS = new Set(cmpsC), ax = C.axis(axId), vals = new Map(), gs = [...new Set(hitsC.concat(cmpsC).map(group))].map(g => [g, hitsC.filter(x => group(x) === g).length, cmpsC.filter(x => group(x) === g).length]);
    for (const x of classed) for (const v of C.valuesOf(x.cl, axId)) { if (!vals.has(v)) vals.set(v, []); vals.get(v).push(x); }
    const rows = [];
    for (const [v, arr] of vals) {
      const nHit = arr.filter(x => hS.has(x)).length, nCmp = arr.filter(x => cS.has(x)).length, pHit = hitsC.length ? nHit / hitsC.length : 0, pCmp = cmpsC.length ? nCmp / cmpsC.length : 0;
      const q = C.strat(gs.map(([g, a, b]) => [arr.filter(x => hS.has(x) && group(x) === g).length, a, arr.filter(x => cS.has(x) && group(x) === g).length, b])), flip = (q.pa - q.pb) * (pHit - pCmp) < 0;
      const verdict = nHit + nCmp < minN || hitsC.length < minN || cmpsC.length < minN ? 'few' : !flip && Math.abs(q.pa - q.pb) >= 0.05 && Math.max(q.pa, q.pb) >= Math.min(q.pa, q.pb) * 1.5 ? q.p < C.ALPHA_F ? q.pa > q.pb ? 'hit' : 'cmp' : 'weak' : 'both';
      rows.push({ v, n: arr.length, nHit, nCmp, pHit, pCmp, verdict, items: arr });
    }
    rows.sort((a, b) => b.n - a.n || ax.opts.indexOf(a.v) - ax.opts.indexOf(b.v));
    return { rows, mode, name: C.MODE[mode], nHitC: hitsC.length, nCmpC: cmpsC.length, nSkip: mode === 'low' ? classed.filter(x => x.tier === 'hit' && !lows.includes(x.st)).length : 0, nOut: items.filter(x => x.tier === 'out').length, nOutC: cnt('out'), classified: classed.length, total: items.length, multi: !!ax.multi };
  };
  C.VERDICT = (v, mode) => ({ hit: C.MODE[mode].a + '에 더 많음', cmp: C.MODE[mode].b + '에 더 많음', both: C.MODE[mode].b + '에도 흔함', weak: '우연일 수 있는 차이', few: '근거 부족' }[v]);

  /* 뜨는 소재·식는 소재: 같은 랭킹을 여러 날 본 자료(최근 35일의 처음과 지금)가 먼저, 없으면 일간·월간 차이 */
  C.trend = function (items, axId, opt) {
    opt = opt || {}; const minN = opt.minN || 10, by = {}, pairs = [], thin = [];
    for (const x of items) for (const o of x.w.obs || []) if (o.b && o.d && o.r != null && !o.p) { const b = by[o.b] = by[o.b] || {}; (b[o.d] = b[o.d] || new Map()).set(x, o.r); }
    for (const [b, days] of Object.entries(by)) {
      const nc = d => [...days[d].keys()].filter(x => C.valuesOf(x.cl, axId).length).length, all = Object.keys(days).sort(); if (all.length < 2) continue;
      const end = all[all.length - 1], near = all.filter(d => C.dayDiff(d, end) <= 35), dep = d => Math.max(...days[d].values()), md = C.median(near.map(dep));
      const ds = near.filter(d => days[d].size >= 10 && dep(d) >= md / 2 && nc(d) >= minN); near.filter(d => !ds.includes(d)).forEach(d => thin.push({ b, d, n: days[d].size, c: nc(d) }));
      if (ds.length < 2) continue;
      const depth = Math.min(...ds.map(dep)), sets = ds.map(d => [...days[d]].filter(e => e[1] <= depth).map(e => e[0])), k = Math.max(1, Math.floor(ds.length / 3));
      const A = new Set(sets.slice(0, k).flat()), B = new Set(sets.slice(-k).flat()), U = new Set(sets.flat()); pairs.push({ b, A, B, U, d0: ds[0], d1: ds[ds.length - 1], days: ds, sets, depth, k });
    }
    const share = set => { const m = new Map(); let tot = 0; set.forEach(x => { const vs = C.valuesOf(x.cl, axId); if (!vs.length) return; tot++; vs.forEach(v => m.set(v, (m.get(v) || 0) + 1)); }); return { m, tot }; };
    const dirOf = (a, b, pa, pb, series) => series && Math.abs(a - b) < 2 && Math.abs(pb - pa) < 0.05 ? 'flat' : pb - pa >= (series ? 0.05 : 0.03) && pb >= pa * 1.3 ? 'up' : pa - pb >= (series ? 0.05 : 0.03) && pa >= pb * 1.3 ? 'down' : 'flat';
    const order = rows => rows.sort((x, y) => (y.pb - y.pa) - (x.pb - x.pa));
    const make = (sa, sb) => order([...new Set([...sa.m.keys(), ...sb.m.keys()])].map(v => { const a = sa.m.get(v) || 0, b = sb.m.get(v) || 0, pa = a / sa.tot, pb = b / sb.tot, n = a + b; return { v, a, b, pa, pb, dir: dirOf(a, b, pa, pb), n, weak: n < minN, sure: n >= minN && C.fisher(a, sa.tot, b, sb.tot) < C.ALPHA, hist: [] }; }));
    /* 여러 랭킹을 한데 부으면 큰 랭킹이 작은 랭킹의 흐름을 덮으므로 하나씩 보고, 가장 뚜렷한 랭킹을 대표로 둠 */
    const byBoard = ps => { const all = new Map();
      for (const p of ps) { const { sa, sb } = p, su = share(p.U); for (const [v, n] of su.m) { const a = sa.m.get(v) || 0, b = sb.m.get(v) || 0, pa = a / sa.tot, pb = b / sb.tot; if (!all.has(v)) all.set(v, []); all.get(v).push({ v, brd: p.b, a, b, pa, pb, n, dir: dirOf(a, b, pa, pb, true), weak: n < minN, p: C.fisher(a, sa.tot, b, sb.tot), hist: [{ b: p.b, days: p.days, n: p.sets.map(s => s.filter(x => C.valuesOf(x.cl, axId).includes(v)).length) }] }); } }
      return order([...all.values()].map(l => { const ok = l.filter(r => !r.weak), r = (ok.length ? ok : l).sort((x, y) => (x.dir === 'flat') - (y.dir === 'flat') || x.p - y.p || y.n - x.n)[0], hot = ok.filter(x => x.dir !== 'flat' && x.p < C.ALPHA / ps.length); r.sure = hot.length > 0 && hot.every(x => x.dir === r.dir); r.split = hot.some(x => x.dir !== r.dir); r.more = l.filter(x => x !== r && (!x.weak || Math.abs(x.a - x.b) >= 2)); return r; })); };
    for (const p of pairs) { p.sa = share(p.A); p.sb = share(p.B); }
    const good = pairs.filter(p => p.sa.tot >= minN && p.sb.tot >= minN), prog = { need: minN, thin, seen: pairs.length > 0 || thin.length > 1 };
    if (good.length) return { mode: 'series', pairs: good, prog, rows: byBoard(good) };
    const wa = new Set(), wb = new Set();
    for (const x of items) { const bs = (x.w.obs || []).filter(o => o.p).map(o => o.b); if (bs.some(b => b.includes('일간'))) wb.add(x); else if (bs.some(b => b.includes('월간'))) wa.add(x); }
    const sa = share(wa), sb = share(wb);
    if (sa.tot < minN || sb.tot < minN) return { mode: 'none', nA: sa.tot, nB: sb.tot, pairs, prog, rows: [] };
    return { mode: 'window', nA: sa.tot, nB: sb.tot, pairs, prog, rows: make(sa, sb) };
  };

  /* 반응: 같은 랭킹·같은 날 가운데값을 1배로 둔 댓글 수 또는 대화 수(최근에 적힌 쪽) */
  C.reactions = function (items) {
    const G = {}, add = (k, v) => (G[k] = G[k] || []).push(v);
    for (const x of items) for (const o of x.w.obs || []) for (const f of ['cm', 'talks']) if (o[f] != null) { add(f + '|' + o.b + '|' + o.d, o[f]); add(f + '|' + o.b, o[f]); }
    const med = {}; for (const k in G) if (G[k].length >= 5) med[k] = Math.max(1, C.median(G[k]));
    /* 30위까지만 넣은 랭킹은 모두가 상위권이라, 100위까지 있는 자료에서 그 깊이 안 작품의 보통 반응만큼 올려 맞춤 */
    const full = []; for (const x of items) for (const o of x.w.obs || []) if (o.p && o.r != null && o.cm != null && med['cm|' + o.b + '|' + o.d]) full.push([o.r, o.cm / med['cm|' + o.b + '|' + o.d]]);
    const deep = {}; for (const x of items) for (const o of x.w.obs || []) if (!o.p && o.r != null) { const k = o.b + '|' + o.d; deep[k] = Math.max(deep[k] || 0, o.r); }
    const fk = {}, lift = o => { const d = deep[o.b + '|' + o.d]; if (o.p || !d || d >= 90 || full.length < 50) return 1; return fk[d] = fk[d] || Math.max(1, C.median(full.filter(z => z[0] <= Math.max(10, d)).map(z => z[1])) || 1); };
    const out = new Map(); let c = 0, t = 0;
    for (const x of items) { const per = {}; let best = null;
      for (const o of C.sortedObs(x.w)) for (const f of ['talks', 'cm']) if (o[f] != null) { const m = med[f + '|' + o.b + '|' + o.d] || med[f + '|' + o.b]; if (m) per[o.b || ''] = best = { v: o[f] / m * lift(o), f }; }
      if (best) best = { v: C.median(Object.values(per).map(z => z.v)), f: best.f };
      if (best) { out.set(x, best); best.f === 'cm' ? c++ : t++; } }
    return { map: out, cm: c, talks: t };
  };
  C.pctOf = x => x.pos;
  C.gaps = function (items, axId, opt) {
    opt = opt || {}; const minN = opt.minN || 10, skip = new Set(opt.skip || []); items = items.filter(x => x.best != null && x.tier !== 'out');
    const R = C.reactions(items), metric = R.map.size >= items.length * 0.5 ? 'react' : 'pct', val = x => metric === 'pct' ? x.pos : R.map.has(x) ? R.map.get(x).v : null;
    const key = x => { const a = C.valuesOf(x.cl, axId); if (!opt.axis2) return a; const b = C.valuesOf(x.cl, opt.axis2), o = []; a.forEach(p => b.forEach(q => o.push(p + ' × ' + q))); return o; };
    const m = new Map(); let classed = 0; for (const x of items) { const ks = key(x); if (ks.length) classed++; ks.forEach(k => { if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); }
    const overall = C.median(items.map(val)), hitAll = items.filter(x => x.tier === 'hit').length / Math.max(1, items.length), rows = [];
    const rate = {}; for (const s of ['r', 'd', 's', 't']) { const g = items.filter(x => x.st === s); rate[s] = g.length ? g.filter(x => x.tier === 'hit').length / g.length : 0; }
    for (const [v, arr] of m) { if (v.split(' × ').some(p => skip.has(p))) continue; const vals = arr.map(val).filter(z => z != null); rows.push({ v, n: arr.length, nVal: vals.length, nCm: arr.filter(x => R.map.has(x) && R.map.get(x).f === 'cm').length, nTk: arr.filter(x => R.map.has(x) && R.map.get(x).f === 'talks').length, nHit: arr.filter(x => x.tier === 'hit').length, nUp: vals.filter(z => z > overall).length, exp: arr.reduce((s, x) => s + rate[x.st], 0), demand: C.median(vals), items: arr }); }
    const medN = C.median(rows.filter(r => r.nVal >= minN).map(r => r.n));
    const thin = rows.filter(r => r.nVal >= minN).length < 3; // 견줄 자리가 셋이 안 되면 많다 적다를 말하지 않음
    for (const r of rows) {
      if (r.nVal < minN || overall == null) { r.zone = 'few'; continue; }
      const mine = new Set(r.items), rest = items.filter(x => !mine.has(x)).map(val).filter(z => z != null); r.sure = rest.length >= minN && C.rankSum(r.items.map(val).filter(z => z != null), rest) < C.ALPHA;
      const hi = metric === 'pct' ? r.demand >= overall + 0.1 : r.demand >= overall * 1.2, lo = r.demand < overall, scarce = r.n <= medN;
      r.zone = thin ? 'mid' : hi && metric === 'react' && r.nHit / r.n < hitAll * 0.5 ? 'talky' : hi && scarce ? 'gap' : hi ? 'proven' : lo && !scarce ? 'crowded' : lo ? 'quiet' : 'mid';
    }
    rows.sort((a, b) => (b.demand || 0) - (a.demand || 0));
    return { rows, metric, overall, medN, hitAll, thin, cm: R.cm, talks: R.talks, classified: classed, total: items.length };
  };
  C.ZONE = { gap: '빈자리', proven: '검증된 자리', talky: '반응만 높은 자리', crowded: '붐비는 자리', quiet: '조용한 자리', mid: '보통', few: '근거 부족' };

  /* 캐챗·스챗 비교: 각 종류 안에서의 순위로만. 양쪽이 본 깊이가 다르면 얕은 쪽에 맞춤 */
  C.compare = function (itemsC, itemsS, axId, opt) {
    opt = opt || {}; const minN = opt.minN || 10, early = itemsS.length < C.MIN_SCHAT;
    const deep = its => { let d = 0; for (const x of its) for (const o of x.w.obs || []) if (o.r != null) d = Math.max(d, Math.min(100, o.r)); return d; };
    const depth = early ? 100 : Math.max(10, Math.min(deep(itemsC), deep(itemsS)));
    const side = items => { const m = new Map(); let n = 0; for (const x of items) { const p = C.median((x.w.obs || []).filter(o => o.r != null && o.r <= depth).map(o => 1 - (o.r - 1) / depth)); if (p == null) continue; n++; for (const v of C.valuesOf(x.cl, axId)) { if (!m.has(v)) m.set(v, []); m.get(v).push(p); } } return { m, n }; };
    const mc = side(itemsC), ms = side(itemsS), rows = [];
    for (const v of new Set([...mc.m.keys(), ...ms.m.keys()])) {
      const a = mc.m.get(v) || [], b = ms.m.get(v) || [], pc = C.median(a), ps = C.median(b);
      rows.push({ v, nC: a.length, nS: b.length, pc, ps, verdict: early ? 'early' : a.length < minN || b.length < minN ? 'few' : Math.abs(pc - ps) >= 0.1 && C.rankSum(a, b) >= C.ALPHA ? 'weak' : pc - ps >= 0.1 ? 'c' : ps - pc >= 0.1 ? 's' : 'same' });
    }
    rows.sort((x, y) => Math.min(y.nC, y.nS) - Math.min(x.nC, x.nS) || (y.nC + y.nS) - (x.nC + x.nS));
    return { rows, early, depth, nC: mc.n, nS: early ? itemsS.length : ms.n };
  };
  C.topPct = p => p == null ? '—' : '상위 ' + Math.max(1, Math.round((1 - p) * 100)) + '%';
  C.where = p => p == null ? '' : p >= 0.7 ? '높은 편' : p >= 0.55 ? '보통보다 조금 위' : p >= 0.45 ? '보통' : p >= 0.3 ? '보통보다 조금 아래' : '낮은 편';

  /* ───────── 비슷함 경고 ───────── */
  C.grams = function (s) { s = C.norm(s); const g = new Set(); for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g; };
  C.sim = function (a, b) {
    const A = C.grams(a), B = C.grams(b); if (A.size < 4 || B.size < 4) return 0;
    let inter = 0; A.forEach(g => { if (B.has(g)) inter++; });
    return inter < 4 ? 0 : inter / Math.min(A.size, B.size);
  };
  /* text 와 저장된 작품의 제목·한줄소개를 견줌 */
  C.similar = function (text, works, opt) {
    opt = opt || {}; const th = opt.th || 0.5, out = [], nt = C.norm(text); if (nt.length < 2) return out;
    for (const w of works) {
      if (opt.skip && opt.skip.has(w.id)) continue; let best = null;
      for (const [f, v] of [['제목', w.t], ['제목', w.full], ['한 줄 소개', w.s], ['한 줄 소개', w.s2]]) {
        if (!v) continue; const nv = C.norm(v); let sc = nt === nv ? 1 : C.sim(text, v);
        if (f === '제목' && nv.length >= 5 && nt.includes(nv)) sc = Math.max(sc, 0.9);
        if (sc >= th && (!best || sc > best.score)) best = { w, score: sc, field: f, v };
      }
      if (best) out.push(best);
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 3);
  };
  /* 겹친 부분 보여 주기: 두 글에 함께 있는 두 글자 이상 토막 */
  C.overlap = function (a, b) {
    const B = C.norm(b), out = []; for (const w of String(a).split(/[\s,.'"!?·]+/)) { const n = C.norm(w); for (let L = n.length; L >= 2; L--) { const t = n.slice(0, L); if (B.includes(t)) { out.push(t); break; } } } return [...new Set(out)].slice(0, 5);
  };
  C.josa = function (w, a, b) { const c = String(w).replace(/[^가-힣0-9]+$/, '').slice(-1).charCodeAt(0); const f = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : c >= 48 && c <= 57 ? [1, 8, 0, 1, 0, 0, 1, 8, 8, 0][c - 48] : 0; return w + (a === '으로' && f === 8 ? b : f ? a : b); };
  /* 고른 칸 조합이 같은 작품 */
  C.sameCombo = function (pick, items) {
    const keys = Object.keys(pick).filter(k => pick[k]); if (keys.length < 3) return [];
    return items.filter(x => keys.filter(k => C.valuesOf(x.cl, k).includes(pick[k])).length >= 3);
  };

  /* ───────── 내 작품 견주기 ───────── */
  C.introFacts = function (text) {
    const t = String(text || ''); if (!t.trim()) return null;
    const tail = t.slice(-100);
    const formHits = (t.match(/(이름|성별|나이|외모|성격|직업|관계)\s*[:：]/g) || []).length;
    return { len: t.length, tailQ: /[?？]/.test(tail), form: formHits >= 2 || /적어 ?주(세요|십시오)|작성해 ?주/.test(t) };
  };
  /* 보고서에 근거가 있는 점검(캐챗 전용). a = 'y' | 'n' | '' */
  C.CHECKS = [
    { id: 'form', inv: '설정을 적으라는 양식 없이 바로 시작한다', p: '설정을 적으라는 양식이 있습니다', q: '첫 화면이나 상세설명에 설정을 적으라는 양식이 있다', bad: 'y', w: 100, basis: '신작 랭킹 562편 중 양식이 있는 작품은 1편',
      fix: '설정 양식을 빼고, 필요하면 유저 설정은 자유라고 한 줄만 씁니다.' },
    { id: 'fault', p: '상대가 무엇을 했는지 첫 화면에서 안 보입니다', q: '상대가 무엇을 했는지 첫 화면 안에 보인다', bad: 'n', w: 95, basis: '보고서 결론: 첫 화면에서 상대의 잘못이나 사건이 이미 벌어져 있음',
      fix: '상대가 이미 한 일의 증거 하나(문자, 서류, 물건, 목격한 장면)를 첫 화면에 넣습니다. 이유를 유저가 고르게 하지 않습니다.' },
    { id: 'who', p: "한 줄 소개에 '누가 나에게 무엇을 했다'가 없습니다", q: "한 줄 소개에 '누가 나에게 무엇을 했다'가 들어 있다", bad: 'n', w: 90, basis: '누적 상위와 랭킹에서 되풀이된 한 줄의 모양 네 가지',
      fix: '규칙과 세계관을 빼고, 상대가 누구이고 나에게 무엇을 했는지만 씁니다.' },
    { id: 'reply', p: '마지막 대사에 바로 받아칠 말이 안 떠오릅니다', q: '마지막 대사를 읽고 바로 쏘아붙일 말이 떠오른다', bad: 'n', w: 85, basis: '끝내는 방식 일곱 가지. 마지막 100자에 물음표가 있는 작품 42%',
      fix: '마지막 대사를 일곱 방식(통보, 추궁, 고르라는 말, 부탁, 들킨 순간, 수치판, 여운) 중 하나로 끝냅니다.' },
    { id: 'face', p: '표지를 줄이면 얼굴이 안 보입니다', q: '표지를 목록 크기(엄지손톱만 하게)로 줄여도 얼굴이 보인다', bad: 'n', w: 70, basis: '랭킹 표지 60장 중 약 43장이 한 사람만 크게 나온 그림',
      fix: '얼굴에서 가슴까지 한 사람, 단순한 배경으로 다시 잡고, 가로 190픽셀로 줄여 확인합니다.' },
    { id: 'ctext', p: '표지 글자가 한 문장보다 많습니다', q: '표지 글자가 없거나 한 문장이다', bad: 'n', w: 66, basis: '랭킹 표지 60장 중 31장은 글자 없음. 있는 표지는 사건 한 문장',
      fix: '글자를 한 문장으로 줄이거나 뺍니다.' },
    { id: 'cbottom', p: '표지 아래쪽이 순위 숫자와 대화 수에 가려집니다', q: '표지 아래쪽 5분의 1에 글자나 얼굴이 없다', bad: 'n', w: 62, basis: '목록에서 왼쪽 아래 순위 숫자, 오른쪽 아래 대화 수가 겹침',
      fix: '글자를 아래에서 4분의 1보다 위로 올립니다.' },
    { id: 'sub', p: '갈아탈 조연이나 그 사람의 그림이 없습니다', q: '갈아탈 조연이 한 명 있고 그 사람의 그림이 있다', bad: 'n', w: 58, basis: '댓글에 이름이 가장 자주 나오는 조연이 갈아탈 상대',
      fix: '다정하거나 능력 있는 조연을 한 명 넣습니다.' },
    { id: 'again', p: '다시 할 이유가 없습니다', q: '한 번 끝낸 뒤 다시 할 이유가 있다', bad: 'n', w: 54, basis: '댓글에서 본 계속 하는 이유: 다시 하기, 상대가 무너지는 순간',
      fix: '상대가 무너지는 단계를 나누고 결말이 갈리는 지점을 둡니다.' },
    { id: 'card', p: '인물 카드에 한 줄 설명이 없습니다', q: '인물 카드에 한 줄 설명이 있다', bad: 'n', w: 30, basis: '인기작은 인물마다 한 줄 설명이나 대사를 적음', fix: '인물 카드에 한 줄 설명을 넣습니다.' },
    { id: 'pin', p: '고정 댓글에 요약과 노는 법이 없습니다', q: '고정 댓글에 3줄 요약과 노는 법이 있다', bad: 'n', w: 28, basis: '제작자 고정 댓글에서 본 요약, 추천 역할, 주의점', fix: '공개한 날 고정 댓글에 이야기 3줄, 추천 역할 2가지, 노는 법을 답니다.' },
  ];
  C.diagnose = function (my, items, opt) {
    opt = opt || {}; const minN = opt.minN || 10; const out = { diffs: [], unknown: [], notes: [], early: false };
    const ans = my.checks || {};
    if (my.k === 'c') {
      for (const c of C.CHECKS) {
        const a = ans[c.id];
        if (!a) { out.unknown.push(c.q); continue; }
        if (a === c.bad) out.diffs.push({ w: c.w, title: c.p, basis: c.basis, src: '보고서', fix: c.fix });
      }
      const f = C.introFacts(my.introText);
      if (f) {
        if (f.form && ans.form !== 'y' && ans.form !== 'n') out.notes.push('첫 화면 글에 설정 양식처럼 보이는 줄이 있습니다. 위 질문에서 확인해 주세요.');
        if (f.len < 400) out.diffs.push({ w: 36, title: '첫 화면 글이 ' + f.len + '자', basis: '인트로 길이 가운데값: 여성 랭킹 703자, 남성 랭킹 816자. 400자 미만은 562편 중 104편', src: '보고서', fix: '700자 이상으로 잡되, 길이가 원인이라는 뜻은 아닙니다.' });
        if (!f.tailQ) out.notes.push('마지막 100자에 물음표가 없습니다. 보고서에서는 42%가 물음표로 끝났습니다. 통보나 여운으로 끝내도 됩니다.');
      }
    } else if (items.length < C.MIN_SCHAT) out.early = true;
    if (!out.early) {
      const cl = C.classify(Object.assign({ base: false }, my, { t: my.t, s: my.s }));
      for (const ax of C.axesFor(my.k)) {
        const vs = C.valuesOf(cl, ax.id); if (!vs.length) continue;
        const tb = C.axisTable(items, ax.id, { minN }), more = tb.rows.filter(r => r.verdict === 'hit' && !(ax.id === 'type' && r.v === '학교')).sort((a, b) => (b.pHit - b.pCmp) - (a.pHit - a.pCmp)).slice(0, 2);
        for (const v of vs) {
          const r = tb.rows.find(x => x.v === v);
          if (!r) { out.notes.push(ax.name + ' “' + v + '”: 자료에 같은 작품이 없습니다. 근거 부족.'); continue; }
          if (r.verdict === 'cmp' && (my.from || []).includes(ax.id)) out.notes.push(ax.name + ' “' + v + '”만 보면 ' + C.VERDICT('cmp', tb.mode) + '. 빈자리에서 고른 묶음이라 고칠 순서에서는 뺐습니다.');
          else if (r.verdict === 'cmp') out.diffs.push({ w: 20, axis: ax.id, v, title: ax.name + ' “' + v + '”: ' + C.VERDICT('cmp', tb.mode), basis: tb.name.a + ' ' + r.nHit + '편(' + pc(r.pHit) + '), ' + tb.name.b + ' ' + r.nCmp + '편(' + pc(r.pCmp) + ')', src: '앱 자료 ' + (r.nHit + r.nCmp) + '편',
            fix: more.length ? tb.name.a + '에 더 많은 ' + more.map(x => '“' + x.v + '”').join(', ') + ' 쪽을 다음 작품에서 시험해 봅니다.' : '다음 작품에서 다른 값을 시험해 봅니다.' });
          else if (r.verdict === 'hit') out.notes.push(ax.name + ' “' + v + '”: ' + tb.name.a + '에 더 많은 쪽입니다(근거 ' + (r.nHit + r.nCmp) + '편).');
          else if (r.verdict === 'both') out.notes.push(ax.name + ' “' + v + '”: 순위를 가르지 않습니다(근거 ' + (r.nHit + r.nCmp) + '편).');
          else if (r.verdict === 'weak') out.notes.push(ax.name + ' “' + v + '”: ' + (r.pHit > r.pCmp ? tb.name.a : tb.name.b) + '에 많아 보이지만 우연일 수 있습니다(근거 ' + (r.nHit + r.nCmp) + '편).');
          else if (r.verdict === 'few') out.notes.push(ax.name + ' “' + v + '”: 근거 부족(' + r.n + '편).');
        }
      }
    }
    out.diffs.sort((a, b) => b.w - a.w);
    out.top3 = out.diffs.slice(0, 3);
    return out;
    function pc(p) { return Math.round(p * 100) + '%'; }
  };

  /* ───────── 성과 기록 ───────── */
  C.perf = function (m) {
    const r = m.res || {}; const out = {};
    const est = r.est || {}; if (r.d1 && r.d3 != null && !est.d1 && !est.d3) out.x31 = Math.round(r.d3 / r.d1 * 10) / 10;
    if (r.d7 != null) { out.avg7 = Math.round(r.d7 / 7); out.est7 = !!est.d7; }
    if (r.d30 != null) out.avg30 = Math.round(r.d30 / 30);
    return out;
  };
  /* 날마다 적은 기록 → 1·3·7·30일 칸. 직접 적은 칸은 그대로 둠 */
  C.fromLog = function (m) {
    const res = Object.assign({}, m.res), est = {}; if (!m.pub) return Object.defineProperty(res, 'est', { value: est });
    const pts = []; for (const l of m.log || []) { const n = C.dayDiff(m.pub, l.d); if (l.v == null || n < 0) continue; if ([1, 3, 7, 30].includes(n) && res['d' + n] == null) res['d' + n] = l.v; pts.push([n, l.v]); }
    for (const n of [1, 3, 7, 30]) if (m.res && m.res['d' + n] != null) pts.push([n, m.res['d' + n]]); pts.sort((a, b) => a[0] - b[0]);
    for (const n of [1, 3, 7, 30]) if (res['d' + n] == null) { const a = pts.filter(p => p[0] < n).pop(), b = pts.find(p => p[0] > n); if (a && b && b[0] - a[0] <= Math.max(5, n * 0.7)) { res['d' + n] = Math.round(a[1] + (b[1] - a[1]) * (n - a[0]) / (b[0] - a[0])); est['d' + n] = 1; } }
    return Object.defineProperty(res, 'est', { value: est });
  };
  C.due = function (m, todayStr) {
    if (!m.pub) return []; const n = C.dayDiff(m.pub, todayStr || C.today()), r = C.fromLog(m);
    return [[1, 1], [3, 1], [7, 2], [30, 5]].filter(([d, w]) => n >= d && n <= d + w && r['d' + d] == null).map(x => x[0]); // 며칠 지나면 더 묻지 않음
  };
  /* 원리별 성적: 적용한 작품과 안 한 작품의 7일째 하루 평균 */
  C.principleScore = function (mine, principles) {
    const done = mine.filter(m => C.perf(m).avg7 != null && ((m.pr || []).length || m.prDone)), val = m => C.perf(m).avg7;
    return principles.map(p => {
      const on = done.filter(m => (m.pr || []).includes(p.id)), off = done.filter(m => !(m.pr || []).includes(p.id));
      const a = C.median(on.map(val)), b = C.median(off.map(val)); let verdict = 'few';
      if (on.length >= 3 && off.length >= 3) { const over = on.filter(m => val(m) > b).length / on.length, alone = on.filter(m => m.pr.length === 1), solo = alone.length, bare = off.filter(m => !(m.pr || []).length), s = C.median(alone.map(val)), z = C.median(bare.map(val)), sure = solo >= 3 && bare.length >= 3 && C.rankSum(on.map(val), off.map(val)) < 0.05; verdict = a >= b * 1.2 && over >= 2 / 3 ? (sure && s >= z * 1.2 ? 'worked' : 'ahead') : a <= b * 0.8 && over <= 1 / 3 ? (sure && s <= z * 0.8 ? 'not' : 'behind') : 'same'; if (solo && bare.length && (verdict === 'ahead' && s < z || verdict === 'behind' && s > z)) verdict = 'tangled'; if (verdict !== 'same' && !solo) verdict = 'tangled'; }
      return { p, nOn: on.length, nOff: off.length, a, b, a30: C.median(on.map(m => C.perf(m).avg30)), verdict, on, off, mixed: on.filter(m => m.pr.length > 1).length, tried: mine.filter(m => (m.pr || []).includes(p.id)).length };
    });
  };

  /* ───────── 지시문(복사해서 쓰는 방식) ───────── */
  C.prompts = {
    capture(kind, todayStr) {
      const cov = [C.axis('cover'), C.axis('ctext')], cls = (kind === 'c' ? ['type', 'rel', 'event', 'feel'] : ['type', 'genre', 'role', 'event', 'goal']).map(C.axis), cols = [...C.PASTE_COLS, ...cls.map(a => a.name), ...cov.map(a => a.name)];
      return [
        '이 대화에 올린 크랙 ' + C.KIND[kind] + ' 화면 캡처를 읽고, 보이는 작품을 아래 열 순서의 마크다운 표 하나로 바꿔 줘.', '', '| ' + cols.join(' | ') + ' |', '', '규칙',
        '- 제목부터 출처까지는 캡처에 보이는 글자만 옮겨. 안 보이는 칸은 비워 두고, 짐작해서 채우지 마.',
        '- 종류는 ' + C.KIND_SHORT[kind] + '. 랭킹은 화면에 보이는 이름 그대로(예: 여성 일간, 남성 주간, 로맨스 인기 신작).',
        '- 순위는 숫자만(오르내린 표시는 빼). 대화 수는 화면 표기 그대로(예: 13.6K).', '- 본 날짜는 캡처한 날. 모르면 ' + todayStr + '. 출처는 "캡처".',
        '- 아래 칸은 제목과 소개 글을 읽고 목록의 낱말 그대로 골라. 글로 알 수 없으면 비워.', ...[...cls, ...cov].map(a => '  - ' + a.name + (a.multi ? '(여러 개면 쉼표로)' : '') + ': ' + a.opts.join(' / ')),
        '- 글자가 흐려 못 읽은 작품은 표 아래에 "못 읽음: 몇 번째 칸"으로 따로 적어.', '- 표 말고 다른 설명은 쓰지 마. 크랙에 접속하지 말고 캡처만 봐.',
      ].join('\n');
    },
    classify(kind, list) {
      const axes = C.axesFor(kind).filter(a => !['title', 'cover', 'ctext'].includes(a.id));
      return [
        '아래 ' + C.KIND[kind] + ' 작품을 항목별로 분류해서 마크다운 표 하나로 답해 줘.',
        '열: | 번호 | 제목 | ' + axes.map(a => a.name).join(' | ') + ' |',
        '',
        '고를 수 있는 값',
        ...axes.map(a => '- ' + a.name + (a.multi ? '(여러 개면 쉼표로)' : '') + ': ' + a.opts.join(' / ')),
        '',
        '규칙',
        '- 적힌 글만 보고 정해. 글로 알 수 없으면 그 칸은 비워 둬.',
        '- 값은 위 목록의 낱말을 그대로 써.',
        '- 제목은 아래 작품 제목을 그대로 옮겨 적어. 그래야 답을 제자리에 넣을 수 있어.',
        '- 표 말고 다른 설명은 쓰지 마.',
        '',
        '작품',
        ...list.map((w, i) => (i + 1) + '. ' + w.t + (w.s ? ' — ' + w.s : '') + (w.tg && w.tg.length ? ' [' + w.tg.join(', ') + ']' : '')),
      ].join('\n');
    },
    idea(kind, card) {
      const picks = Object.entries(card.pick || {}).filter(e => e[1]).map(([k, v]) => '- ' + C.axis(k).name + ': ' + v);
      return [
        '크랙 ' + C.KIND[kind] + ' 신작의 첫 화면 상황을 새로 3개 지어 줘.',
        '',
        '정해진 칸',
        ...picks,
        card.why ? '- 이 자리를 고른 근거: ' + card.why : '',
        '',
        '규칙',
        '- 한 줄에 하나, "누가 나에게 무엇을 했다"가 보이는 40자 안팎 한 문장.',
        '- 이미 있는 작품의 제목, 문장, 설정 조합을 옮기지 마. 위 칸의 원리만 쓰고 장소, 직업, 사건은 새로 지어.',
        '- 인물은 모두 성인. 학교 배경, 가족 사이 연애, 착취와 조종은 쓰지 마.',
        '- 번호를 붙여 세 줄만 답해. 다른 설명은 쓰지 마.',
      ].filter(x => x !== '').join('\n');
    },
    check(my) {
      return [
        '아래는 내 크랙 캐릭터챗 작품의 한 줄 소개와 첫 화면 글이야. 질문마다 예/아니오/모름으로 답하고 이유를 한 줄로 적어 줘.',
        '답은 마크다운 표 하나로: | 번호 | 답 | 이유 |',
        '',
        ...C.CHECKS.filter(c => ['form', 'fault', 'who', 'reply'].includes(c.id)).map((c, i) => (i + 1) + '. ' + (c.inv || c.q)),
        '',
        '규칙: 글에 적힌 것만 보고 판단해. 글로 알 수 없으면 모름. 칭찬이나 고친 글은 쓰지 마.',
        '',
        '[제목] ' + (my.t || ''),
        '[한 줄 소개] ' + (my.s || ''),
        '[첫 화면 글]',
        my.introText || '(없음)',
      ].join('\n');
    },
  };
  /* 답변 읽기 */
  C.readClassify = function (text, kind, list) {
    const tbl = C.splitTable(text), hi = tbl.findIndex(r => r.some(c => c.replace(/\s/g, '') === '제목') && r.some(c => C.axisByName(c))); if (hi < 0) return [];
    const head = tbl[hi].map(c => c.replace(/\s/g, '')), ti = head.indexOf('제목'), ni = head.findIndex(h => /^(번호|no\.?|#)$/i.test(h)), axes = head.map(h => C.axisByName(h)), out = [], used = new Set();
    for (const row of tbl.slice(hi + 1)) {
      const t = C.tkey(row[ti]), n = ni >= 0 ? parseInt(row[ni], 10) : 0; if (!t) continue;
      const c = list.filter(w => C.tkey(w.t) === t && !used.has(w.id)), w = list[n - 1] && c.includes(list[n - 1]) ? list[n - 1] : c.length === 1 ? c[0] : null; if (!w) continue;
      const cls = {};
      row.forEach((cell, i) => {
        const ax = axes[i]; if (!ax || i === ti || !ax.kinds.includes(kind)) return; if (!cell || /^[-—?]$|^(모름|알 수 없음)$/.test(cell)) { if (row.length === head.length) cls[ax.id] = '?'; return; }
        const pick = v => C.pickOpt(ax, v);
        if (ax.multi) { const vs = cell.split(/[,\/]+/).map(pick).filter(Boolean); if (vs.length) cls[ax.id] = [...new Set(vs)]; } else { const v = pick(cell); if (v) cls[ax.id] = v; }
      });
      used.add(w.id); out.push({ id: w.id, cls });
    }
    return out;
  };
  C.readIdeas = function (text) {
    const ls = String(text || '').split('\n'), num = ls.filter(l => /^\s*\**\d+[.)]/.test(l)), use = num.length ? num : ls;
    return use.map(l => l.replace(/^\s*\**(\d+[.)]|[-*•])\s*/, '').replace(/\*\*/g, '').replace(/^["“]|["”]$/g, '').trim()).filter(l => l.length >= 8 && l.length <= 120 && !(num.length ? /^\||죄송|도와드/ : /^\||[:：]$|죄송|도와드|할 수 없|드리겠|드릴게|입니다[.!]?$/).test(l)).slice(0, 5);
  };
  C.readCheck = function (text) {
    const ids = ['form', 'fault', 'who', 'reply'], out = {}, yn = a => /^(예|네|yes|y\b|o$)/i.test(a) ? 'y' : /^(아니|no|n\b|x$)/i.test(a) ? 'n' : /^(모름|알 ?수|모르|\?)/.test(a) ? '?' : '';
    const put = (n, a, why) => { const id = ids[n - 1], v = yn(String(a || '').replace(/[*"'“”]/g, '').trim()); if (id && v && !out[id]) out[id] = { a: id === 'form' && v !== '?' ? v === 'y' ? 'n' : 'y' : v, why: why || '' }; };
    if (/\|/.test(text)) for (const row of C.splitTable(text)) put(parseInt(row[0], 10), row[1], row[2]);
    if (!Object.keys(out).length) for (const l of String(text || '').split('\n')) { const m = l.match(/^\s*[*#]*\s*(?:질문\s*)?(\d)\s*번?\s*[.):：]?\**\s*[:：\-—]?\s*(.+)$/); if (m) { const p = m[2].replace(/\*/g, '').match(/^(\S+?)[\s,.:：()\-—]+(.*)$/); put(+m[1], p ? p[1] : m[2], p ? p[2].replace(/[)]$/, '') : ''); } }
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = C; else root.Core = C;
})(typeof window !== 'undefined' ? window : globalThis);
