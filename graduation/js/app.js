/* 졸업 서명은 내 원수들 손에 · 앱형 틀 동작
   신청서 한 장이 메인이고, 인물 기록과 인화소가 그 위에 펼쳐진다. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const abs=p=>{try{return new URL(p,document.baseURI).href}catch(_){return p}};
const cssUrl=p=>'url("'+abs(p)+'")';
const root=document.documentElement;
const CONFIG={crackUrl:'https://crack.wrtn.ai/detail/6b2766d263d423e24a0ad6d0'}; /* 크랙 주소가 정해지면 여기에 넣는다. 비어 있으면 버튼을 숨긴다 */

/* ── 네 사람 ── */
const CH=[
 {k:'r',name:'리카르도',en:'RICARDO',role:'황태자 · 학생회장',slot:'학생회',pt:'r05',fx:.57,sm:['r02',.53,.31],
  q:'규정상 신청서는 학기에 한 장뿐입니다, 영애.',
  ask:['규정상 신청서는 학기에 한 장뿐입니다, 영애.','서명이라면 줄이 깁니다. 맨 뒤에 서 주십시오.','웃고 있는 동안은 그만두는 편이 좋습니다.'],
  prof:[['나이','22'],['소속','학생회 · 황태자'],['MBTI','ENFJ'],['외형','금발, 금안'],['복장','흰 예복에 먹색 망토'],['말투','웃으며 선을 긋는 우아한 존댓말'],['서명칸','학생회']],
  bag:[['결재 서류철','학생회실 창가 책상 위에서 가장자리를 맞춰 쌓는다.'],['만년필','결재는 반드시 이 펜으로 한다.'],['찻잔','설탕은 넣지 않는다.'],['황실 문장 브로치','망토 어깨에 단다.'],['일정표','학생회 일정이 분 단위로 적혀 있다.']],
  tmi:['홍차에 설탕을 넣지 않는다.','화를 내는 모습을 본 사람이 없다.','서류 가장자리가 어긋나면 손이 먼저 간다.','노크 소리만으로 누구인지 맞힌다.','체스에서는 먼저 져 주지 않는다.'],
  hisT:'재임 기록',
  his:[['1029년 가을','입학한 해 겨울에 학생회장이 된다. 황태자가 학생회장을 맡는 것은 전통이라 불린다.'],['3년','올라온 서류는 그날 안에 결재한다. 반려할 때도 웃는 얼굴이다.'],['1030년 가을','공작가 영애가 낸 임원 추천서를 반려한다. 추천인과 후보가 같은 사람이었다.'],['1031년 봄','무도회장에서 약혼을 청했다가 거절당한다. 그 자리에서도 언성을 높이지 않았다.'],['1032년 5월','게시판 글을 지워 달라는 영애의 요청을 반려한다.'],['9월 1일','졸업 서명 신청 첫날. 서류를 넘기다 손을 멈춘다. 학생회 칸의 서명은 그의 손에 달려 있다.']],
  box:{tab:'서류철',title:'학생회 결재 서류철',cap:'3년 동안 결재한 서류 가운데 다섯 장. 여백의 글씨는 학생회장이 적었다.',kind:'file',form:'학생회 서식 제3호',sg:'리카르도',
   docs:[
    {no:'1030-117',d:'1030년 10월 6일',sub:'학생회 임원 추천서',by:'공작가 영애 (추천인과 후보가 같음)',res:'no',memo:'추천인과 후보가 같은 분입니다. 추천인을 한 분 더 모셔 오십시오.'},
    {no:'1031-052',d:'1031년 4월 19일',sub:'봄 무도회 결산',by:'학생회 총무',res:'ok',memo:'어젯밤 일은 회의록에 적지 않습니다. 깨진 잔 값은 제 앞으로 달아 주십시오.'},
    {no:'1032-071',d:'1032년 5월 14일',sub:'소문 게시판 글 삭제 요청 (14건)',by:'공작가 영애',res:'no',memo:'사실이 아닌 글만 지웁니다. 열네 건 가운데 지울 글이 없습니다.'},
    {no:'1032-098',d:'1032년 7월 11일',sub:'마탑과 실험실 화재 변상 청구',by:'마탑과 노아',res:'no',memo:'청구액 칸에 노트 한 권이라고만 적혀 있습니다. 금액으로 다시 올려 주십시오.'},
    {no:'1032-121',d:'1032년 9월 1일',sub:'졸업 서명 신청 (학생회 칸)',by:'공작가 영애',res:'',memo:'보류. 올라온 신청서가 반쪽입니다.'}]},
  g:['01','02','03','04','05','06','07','08','09','10']},
 {k:'t',name:'시어도어',en:'THEODORE',role:'기사과 수석',slot:'기사과',pt:'t03',fx:.37,sm:['t03',.37,.31],
  q:'기사과 칸은 비워 둬. 영원히.',
  ask:['기사과 칸은 비워 둬. 영원히.','다른 데 가서 해.','…나가.'],
  prof:[['나이','21'],['소속','기사과 수석'],['MBTI','ISTJ'],['외형','갈색 머리, 녹안'],['복장','남색 제복, 금 견장, 검'],['말투','짧은 반말, 단답'],['서명칸','기사과']],
  bag:[['검','검집에서 손을 떼는 일이 드물다.'],['금 견장','기사과 수석에게만 주어진다.'],['훈련용 수건','훈련이 끝나면 벤치 위에 던져 둔다.'],['물통','은색 금속 통.'],['편지 한 통','여동생에게서 온 것.']],
  tmi:['훈련이 끝나면 물을 한 번에 마신다.','말이 길어질 것 같으면 입을 닫는다.','게시판 앞을 지날 때 걸음이 느려진다.','소매 단추는 하나씩 천천히 잠근다.','편지는 두 번 읽고 접는다.'],
  hisT:'기사과 기록',
  his:[['1029년 가을','기사과에 수석으로 들어온다. 그 뒤로 수석을 내준 적이 없다.'],['1031년 12월','서관 복도에서 여동생이 모욕을 당한다. 한 주 뒤 여동생은 학교를 떠난다.'],['그 뒤','이유를 한 사람에게서 찾는다. 훈련장에 남는 시간이 길어진다.'],['편지','여동생의 편지에 답장을 쓴다. 길게 썼다가 줄을 긋고, 두 줄만 보낸다.'],['9월 1일','학생회실에서 신청서를 찢는다. 반쪽을 바닥에 떨어뜨린다. 기사과 칸의 서명은 그의 손에 달려 있다.']],
  box:{tab:'편지',title:'여동생에게 쓴 답장',cap:'구겨 버린 종이가 세 장, 부친 편지가 두 장이다. 구긴 종이는 누르면 펴진다.',kind:'letter',
   drafts:[
    {d:'1032년 1월 9일',l:[['x','편지 받았다. 두 번 읽었다.'],['x','기숙사 네 방은 다른 학생이 쓴다. 창가 화분은 내가 가져왔다.'],['x','그 영애는 아직 학교에 있다. 아무 일도 없었던 얼굴로 다닌다.'],['k','편지 받았다.'],['k','밥은 챙겨 먹어라.']],},
    {d:'1032년 5월 20일',l:[['x','이번 학기도 수석이다. 네가 말한 대로 검만 봤다.'],['x','돌아오고 싶으면 말해라. 자리는 내가'],['x','그 영애가 사과하면 돌아올 거냐.'],['k','수석이다.'],['k','걱정 마라.']],},
    {d:'1032년 9월 1일 밤',l:[['x','오늘 그 영애가 졸업 서명을 받으러 왔다.'],['x','신청서를 찢었다. 기사과 칸은 내가 쥐고 있다.'],['x','그런데 오늘은 그 영애가']],wait:'부친 편지는 아직 없다.'}]},
  g:['01','02','03','04','05','06','07','08','09','10']},
 {k:'n',name:'노아',en:'NOAH',role:'마탑과 천재',slot:'마탑과',pt:'n04',fx:.62,sm:['n04',.62,.31],
  q:'어라. 찢어도 칸은 멀쩡하네. 마력 종이잖아.',
  ask:['어라. 찢어도 칸은 멀쩡하네. 마력 종이잖아.','서명? 지금은 구경이 더 재밌는데.','조금 더 보고. 아직 안 끝났잖아, 이야기.'],
  prof:[['나이','20'],['소속','마탑과'],['MBTI','ENTP'],['외형','흑발 장발, 자안, 은테 안경'],['복장','와인색 로브'],['말투','늘어지는 말끝'],['서명칸','마탑과']],
  bag:[['연구 노트','새로 쓰는 중이다. 세 권째.'],['마법 구슬','손바닥 위에서 굴리며 생각한다.'],['플라스크','푸른 용액이 든 것. 이름표는 없다.'],['은테 안경','생각이 즐거울 때 올린다.'],['푸른 깃펜','손에서 잘 놓지 않는다.']],
  tmi:['같은 책을 세 번 읽지 않는다.','와인 한 잔을 한 시간에 걸쳐 마신다.','강의실 맨 뒷자리를 좋아한다.','실험 기구에는 이름표 대신 별명을 붙인다.','재미있는 일 앞에서는 말끝이 더 늘어진다.'],
  hisT:'연구 기록',
  his:[['1029년 가을','열일곱에 마탑과에 들어온다. 가장 어린 천재로 불린다.'],['첫 번째 노트','2년 만에 다 채운다. 교수들이 빌려 가서는 돌려주지 않는다.'],['1032년 7월','두 번째 노트가 실험실에서 불탄다. 불 앞에 서 있던 사람은 공작가 영애였다.'],['이틀 뒤','학생회에 변상을 청구한다. 금액 칸에는 노트 한 권이라고 적는다. 그날 세 번째 노트를 편다.'],['8월','영애가 달라졌다는 소문을 직접 보러 간다. 그 뒤로 따라다닌다.'],['9월 1일','찢어진 신청서를 보고 웃는다. 고치는 법은 그만 안다. 마탑과 칸의 서명도 그의 손에 달려 있다.']],
  box:{tab:'노트',title:'그을린 연구 노트',cap:'7월에 탄 두 번째 노트에서 건진 한 장과, 새로 쓰는 세 번째 노트의 첫 장.',kind:'note',
   pages:[
    {burnt:1,lab:'두 번째 노트 · 건진 장',l:[['6월 21일','또 같은 값. 세 번째인데 이러면 우연이 아니잖아.'],['6월 28일','교수님한텐 아직 비밀. 말하면 가져가실 테니까.'],['7월 2일','플라스크 꼬맹이가 오늘은 얌전함. 덕분에 한 번 더 확인.'],['7월 8일','내일 마지막 확인. 이게 맞으면 교과서를 고쳐야 하는데 그러면 교수님이']]},
    {lab:'세 번째 노트 · 첫 장',l:[['7월 11일','두 번째 노트는 재가 됐음. 내용은 머릿속에 있으니까 다시 쓰면 됨. 귀찮을 뿐.'],['같은 날','변상 청구는 반려. 금액으로 적으래. 값을 어떻게 매기라는 거지.'],['8월 17일','영애가 달라졌다는 소문. 보러 갔는데 진짜네. 예상이 하나도 안 맞음. 재밌다.'],['9월 1일','신청서가 찢어졌는데 칸은 멀쩡. 마력 종이니까 당연한데 다들 놀람. 고치는 법은 나만 앎. 물어보러 오려나.']]}]},
  g:['01','02','03','04','05','06','07','08','09b','10','11']},
 {k:'v',name:'이반',en:'IVAN',role:'기사 · 품행 기록관',slot:'품행',pt:'v03',fx:.47,sm:['v03',.5,.35],
  q:'9월 1일 16시 41분. 학생회실 소란. 품행 기록에 올린다.',
  ask:['9월 1일 16시 41분. 서명 요청. 기록한다.','지났다.','들어가라.'],
  prof:[['나이','24'],['소속','기사 · 품행 기록관'],['MBTI','INFJ'],['외형','은발, 흑안, 근육질 체격'],['복장','검은 기사 코트'],['말투','건조한 반말 보고체'],['서명칸','품행']],
  bag:[['수첩','품행 기록을 적는다. 시각은 분 단위까지.'],['흰 장갑','책을 만질 때와 검을 잡을 때 낀다.'],['펜','수첩 옆에 꽂혀 있다.'],['검','어깨에 맨다.'],['서가에서 꺼낸 책','한 권씩 읽는다.']],
  tmi:['시각을 분 단위까지 적는다.','서가에서 책을 꺼낼 때는 장갑을 낀다.','금요일 오후에는 학사처에 먼저 들른다.','차는 식은 뒤에 마신다.','걸음 소리가 거의 나지 않는다.'],
  hisT:'복무 기록',
  his:[['1026년','열여덟에 기사 서임을 받는다. 흰 장갑은 그때부터 낀다.'],
   ['1029년 가을','왕립 아카데미 품행 기록관으로 온다. 맡은 사람은 공작가 영애 하나다. 앞선 기록관 둘은 한 학기를 넘기지 못했다.'],
   ['첫 해','기록을 존댓말로 쓴다. 사유서와 사과문을 대신 쓴 것이 그해에만 스물두 번이다.'],
   ['1030년 봄','기록에서 존댓말이 사라진다. 영애를 너라고 부르기 시작한다.'],
   ['1031년 봄','무도회장에서 수습할 수 없는 일을 처음 본다. 적어만 둔다.'],
   ['매주 금요일','학사처에 기록을 낸다. 3년 동안 한 주도 거르지 않았다.'],
   ['9월 1일','기록을 내러 온 학생회실에서 소란을 적는다. 품행 칸의 서명은 그의 손에 달려 있다.']],
  box:{tab:'수첩',title:'품행 기록부',cap:'금요일마다 학사처에 내는 기록. 3년 치 가운데 여덟 건.',kind:'ledger',
   form:'학사 서식 제12호',mark:'열람용 사본',
   meta:[['대상','공작가 영애'],['기록','이반 · 품행 기록관'],['제출','매주 금요일, 학사처']],
   rows:[
    {y:'제국력 1029년',s:'첫 해'},
    {no:'0001',d:'9월 4일',t:'09:10',x:'영애께서 첫 수업에 이십 분 늦으셨습니다. 사유서는 제가 써서 학사처에 냈습니다.'},
    {no:'0014',d:'11월 12일',t:'14:20',x:'온실 화분 세 개가 깨졌습니다. 영애께서는 손이 미끄러졌다고 하셨습니다. 변상은 제가 처리했습니다.'},
    {y:'제국력 1030년',s:'둘째 해'},
    {no:'0093',d:'5월 3일',t:'08:05',x:'영애가 사감의 경고장을 찢었다. 새 경고장은 내가 받아 왔다. 사과문도 내가 썼다.',m:'경어 누락. 고쳐 내라 했으나 그대로 다시 냄. 학사처'},
    {y:'제국력 1031년',s:'셋째 해'},
    {no:'0188',d:'4월 18일',t:'21:14',x:'봄 무도회장. 황태자 전하의 청혼을 거절했다. 말이 지나쳤다. 수습할 수 없는 건이라 적어만 둔다.'},
    {no:'0241',d:'12월 5일',t:'16:30',x:'서관 복도. 영애가 기사과 수석의 여동생을 세워 두고 말을 했다. 옮겨 적지 않는다. 들은 사람이 여럿이다.',a:'다음 주 금요일, 그 학생의 자퇴 서류가 학사처에 들어왔다.'},
    {y:'제국력 1032년',s:'넷째 해'},
    {no:'0297',d:'7월 9일',t:'19:40',x:'마탑과 실험실에서 연구 노트 한 권이 탔다. 불 앞에 영애가 서 있었다. 웃지 않았다.'},
    {no:'',d:'8월',t:'',x:'한 달 동안 새 번호가 없다. 3년 만에 처음이다. 이유는 적지 못한다.'},
    {no:'0298',d:'9월 1일',t:'16:41',x:'학생회실 소란. 원인, 또 너.'}],
   sign:'품행 칸 서명',blank:'비어 있음',seal:'학사처 접수 도장, 1032년 9월 5일'},
  g:['01','02','03','04','05','06','07','08','09','10']}
];
/* 사람마다 바뀌는 색 · 말투 · 키워드 · 증언 · 그가 보는 사람 */
const EX={
 r:{tone:'#2F2616',tone2:'#221B0F',tl:'#E6D7B4',cc:'#A8843C',kw:['황태자','학생회장','거절당한 청혼','결재 서류'],voice:'웃으며 선을 긋는 존댓말.',
    me:'공개 석상에서 그의 청혼을 거절한 사람.',wit:{by:'v',q:'웃는 얼굴로 서류를 돌려보낸다.'},
    rel:{t:'결재 서류를 가장 늦게 내고, 가장 정확하게 낸다.',n:'학생회 예산 서류에 낙서를 하는 유일한 사람.',v:'금요일마다 품행 기록을 들고 온다. 웃어도 대답하지 않는다.'}},
 t:{tone:'#141D3D',tone2:'#0E1530',tl:'#B9C4E2',cc:'#3D5BA8',kw:['기사과 수석','금 견장','여동생','찢은 신청서'],voice:'짧은 반말. 말이 길어지기 전에 끊는다.',
    me:'여동생이 학교를 떠난 이유라고 믿는 사람.',wit:{by:'r',q:'결재 서류를 가장 늦게 내고, 가장 정확하게 낸다.'},
    rel:{r:'서명을 받으러 갈 일이 없다.',n:'웃고 있을 때가 제일 안 믿긴다.',v:'훈련장에서 같이 서면 늘 비긴다.'}},
 n:{tone:'#2B0F1B',tone2:'#1E0912',tl:'#E5B9C9',cc:'#7E3352',kw:['마탑과','은테 안경','불탄 연구 노트','신청서 고치는 법'],voice:'늘어지는 말끝.',
    me:'연구 노트를 태운 범인으로 지목된 사람. 요즘은 구경거리.',wit:{by:'t',q:'웃고 있을 때가 제일 안 믿긴다.'},
    rel:{r:'예산 서류 여백이 넓길래.',t:'검 쥔 손이 정직해서 재미없어.',v:'저 수첩엔 내 이름도 있을걸.'}},
 v:{tone:'#1C2028',tone2:'#14171D',tl:'#C9D0DA',cc:'#56606E',kw:['품행 기록관','품행 기록','분 단위','흰 장갑'],voice:'건조한 보고체 반말. 시각부터 말한다.',
    me:'3년째 뒷수습해 온 사람. 금요일마다 기록에 이름이 오른다.',wit:{by:'n',q:'저 수첩엔 내 이름도 있을걸.'},
    rel:{r:'학생회실 출입 16시 02분. 특이 사항 없음.',t:'훈련장 사용 기록 매일. 늦게 나간다.',n:'품행 기록 열한 건. 아직 늘어나는 중.'}}
};
CH.forEach(c=>Object.assign(c,EX[c.k]));
const byK=k=>CH.find(c=>c.k===k);
const EN={r:'Ricardo',t:'Theodore',n:'Noah',v:'Ivan'};
const gl=c=>['img/p/'+c.pt+'.webp'].concat(c.g.map(n=>'img/g/'+c.k+n+'.webp'));
/* 얼굴 자리: fx 가로, fy 눈높이(0 위~1 아래). 큰 그림은 pt, 작은 칸은 sm */
const face=c=>'<img class="fc" src="img/p/'+c.pt+'.webp" alt="" draggable="false" style="--fx:'+c.fx+'">';
const faceS=c=>'<img class="fc" src="img/p/'+c.sm[0]+'.webp" alt="" draggable="false" style="--fx:'+c.sm[1]+';--fy:'+c.sm[2]+'">';

/* ── 움직임: 감쇠 스프링을 미리 계산해 한 벌로 쓴다 ── */
const LIN=!!(window.CSS&&CSS.supports&&CSS.supports('transition-timing-function','linear(0,1)'));
function spring(resp,damp,fall){
  const w=2*Math.PI/resp;
  const f=damp<1
    ?t=>{const wd=w*Math.sqrt(1-damp*damp);return 1-Math.exp(-damp*w*t)*(Math.cos(wd*t)+damp*w/wd*Math.sin(wd*t))}
    :t=>1-Math.exp(-w*t)*(1+w*t);
  let dur=resp*4;
  for(let t=resp*4;t>0;t-=1/120){if(Math.abs(1-f(t))>.0015){dur=t+1/60;break}}
  const n=Math.max(14,Math.round(dur*44)),pts=[];
  for(let i=0;i<=n;i++)pts.push(+f(dur*i/n).toFixed(4));
  pts[n]=1;
  return{dur:Math.round(dur*1000),ease:LIN?'linear('+pts.join(',')+')':fall};
}
const M={
  zoom:spring(.62,.9,'cubic-bezier(.22,1,.36,1)'),
  soft:spring(.5,1,'cubic-bezier(.2,.8,.2,1)'),
  sheet:spring(.46,.88,'cubic-bezier(.22,1,.36,1)'),
  pop:spring(.42,.62,'cubic-bezier(.34,1.56,.64,1)')
};
root.style.setProperty('--spring',M.sheet.ease);
root.style.setProperty('--spring-dur',M.sheet.dur+'ms');
function play(el,frames,m,extra){
  if(reduce||!el||!el.animate)return Promise.resolve(null);
  let a;
  try{a=el.animate(frames,Object.assign({duration:m.dur,easing:m.ease,fill:'both'},extra||{}))}catch(_){return Promise.resolve(null)}
  return a.finished.then(()=>a,()=>a);
}
function rise(els,d0,step){
  els.forEach((el,i)=>play(el,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],M.soft,{delay:(d0||0)+i*(step||60),fill:'backwards'}));
}

/* ── 소리 ── */
const playB=$('#play'),musB=$('#mus');
const TRK=[['audio/theme.mp3','촛불 켠 서고의 피아노'],['audio/song.mp3','빈 칸의 서명'],['audio/bright.mp3','햇살 교정 왈츠']];
const aud=new Audio();aud.preload='auto';
let ti=-1,want=false,sound=true,fadeR=0,armed=false;
const SFX={};
['open','stamp','shutter','page'].forEach(n=>{const a=new Audio();a.preload='auto';a.src=abs('audio/'+n+'.mp3');SFX[n]=a});
function sfx(n,v,force){
  if(!force&&!sound)return;
  try{const a=SFX[n].cloneNode();a.volume=v||.8;const p=a.play();p&&p.catch&&p.catch(()=>{})}catch(_){}
}
function setVol(v){try{aud.volume=Math.max(0,Math.min(1,v))}catch(_){}}
function fade(to,ms,then){
  cancelAnimationFrame(fadeR);
  const from=aud.volume,t0=performance.now();
  const step=now=>{const k=Math.min(1,(now-t0)/ms),e=Math.sin(k*Math.PI/2);setVol(from+(to-from)*e*e);if(k<1)fadeR=requestAnimationFrame(step);else if(then)then()};
  fadeR=requestAnimationFrame(step);
}
function mark(){
    $$('#sheet button[data-i]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.i===ti)));
}
function load(i){ti=(i+TRK.length)%TRK.length;aud.src=abs(TRK[ti][0]);mark()}
function setOn(b){$('#shell').classList.toggle('mon',b);playB.textContent=b?'끄기':'켜기'}
function tryPlay(){
  const p=aud.play();
  if(p&&p.then)p.then(()=>fade(1,2600)).catch(arm);else fade(1,2600);
}
function arm(){ /* 브라우저가 막으면 다음 손길에서 다시 튼다 */
  if(armed)return;armed=true;
  const go=()=>{armed=false;removeEventListener('pointerup',go,true);removeEventListener('keydown',go,true);
    if(!want||!aud.paused)return;const p=aud.play();
    if(p&&p.then)p.then(()=>fade(1,2600)).catch(()=>{want=false;setOn(false)})};
  addEventListener('pointerup',go,true);addEventListener('keydown',go,true);
}
function musicOn(){want=true;sound=true;if(ti<0)load(0);setVol(0);setOn(true);tryPlay()}
function musicOff(){want=false;sound=false;setOn(false);fade(0,420,()=>{if(!want)aud.pause()})}
aud.addEventListener('ended',()=>{load(ti+1);if(want){setVol(0);tryPlay()}});
playB.addEventListener('click',()=>{want?musicOff():musicOn()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!aud.paused)aud.pause()}else if(want){const p=aud.play();p&&p.catch&&p.catch(arm)}});

/* ── 알림 한 줄 ── */
const toastEl=$('#toast');let toastT=0;
function toast(t){toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2200)}

/* ── 화면 이동 ── */
const shell=$('#shell'),surface=$('#surface'),mast=$('#mast'),backB=$('#back'),kickEl=$('#kick'),placeEl=$('#place'),hero=$('#hero');
const SCR={home:$('#s-home'),person:$('#s-person'),keep:$('#s-keep')};
Object.keys(SCR).forEach(k=>SCR[k].tabIndex=-1);
const isP=r=>r.slice(0,2)==='p-';
const scrOf=r=>r==='home'?SCR.home:isP(r)?SCR.person:SCR.keep;
const valid=r=>r==='home'||r==='keep'||r==='keep-booth'||(isP(r)&&!!byK(r.slice(2)));
const originOf=r=>$('#s-home [data-go="'+r+'"]');
let route='home',busy=false,pending=null,stack=['home'],depth=0,panel=null,afterNav=null;
const framed=(()=>{try{return window.top!==window.self}catch(_){return true}})();
let useHist=!framed&&!!(window.history&&history.pushState); /* 다른 화면 안에 끼워졌을 때는 방문 기록을 건드리지 않는다 */
function hist(kind,st){
  if(!useHist)return;
  const url=st.p?undefined:(st.r==='home'?location.pathname+location.search:'#'+st.r);
  try{history[kind+'State'](st,'',url)}catch(_){try{history[kind+'State'](st,'')}catch(e){useHist=false}}
}

function setMast(){
  const s=scrOf(route);let kick='',place='',at=6;
  if(route==='home'){kick='No. 1032-0901';at=$('#doc').offsetTop-mast.offsetHeight;if(s.scrollTop>at)place='졸업 서명 신청서'}
  else if(s===SCR.person){kick='0'+(pi+1)+' / 04';place=CH[pi].name;at=$('.hname').offsetTop-mast.offsetHeight-4}
  else{place='인화소'}
  backB.classList.toggle('off',route==='home');
  kickEl.textContent=kick;placeEl.textContent=place;
  const solid=s.scrollTop>at;
  mast.classList.toggle('solid',solid);
  mast.classList.toggle('over',s===SCR.person&&!solid);
}
Object.keys(SCR).forEach(k=>SCR[k].addEventListener('scroll',()=>{if(scrOf(route)===SCR[k])setMast()},{passive:true}));

function apply(r){
  route=r;
  if(isP(r))showPerson(CH.indexOf(byK(r.slice(2))));
  if(r==='keep'||r==='keep-booth')keepTab(r==='keep'?0:1);
  amb(isP(r)?'img/p/'+CH[pi].pt+'.webp':'img/envelope.webp');
  setMast();
}
/* PC 양옆에 번지는 빛: 지금 보고 있는 그림을 흐리게 깐다 */
const ambL=$$('#amb i');let ambK=0,ambS='';
function amb(src){
  if(src===ambS||!ambL.length)return;ambS=src;ambK^=1;
  ambL[ambK].style.backgroundImage=cssUrl(src);ambL[ambK].classList.add('on');ambL[ambK^1].classList.remove('on');
}
function nav(r,from,opt){
  if(!valid(r)||busy||r===route)return;
  opt=opt||{};
  const prev=scrOf(route),next=scrOf(r);
  if(prev===next){apply(r);stack[stack.length-1]=r;hist('replace',{r:r,d:depth});return}
  prev._y=prev.scrollTop;stack.push(r);
  if(opt.replace)hist('replace',{r:r,d:depth});else{depth++;hist('push',{r:r,d:depth})}
  next.hidden=false;next.scrollTop=0;apply(r);sfx('page',.5);
  trans(prev,next,{from:from||null,back:false}).then(()=>{if(opt.then)opt.then()});
}
function goBack(r){
  if(r===route)return;
  if(busy){pending=r;return}
  const was=route,prev=scrOf(route),next=scrOf(r);
  next.hidden=false;if(prev!==next&&next._y!=null)next.scrollTop=next._y;apply(r);
  if(prev!==next){sfx('page',.4);trans(prev,next,{from:next===SCR.home?originOf(was):null,back:true})}
}
function back(){
  if(panel){closePanel();return}
  if(busy||route==='home')return;
  if(useHist&&depth>0){history.back();return}
  stack.pop();goBack(stack[stack.length-1]||'home');
}
addEventListener('popstate',e=>{
  const s=e.state||{r:'home',d:0},d0=depth;depth=s.d||0;
  if(panel)hidePanel();
  if(!valid(s.r)||s.r===route)return;
  const i=stack.lastIndexOf(s.r);
  if(i>=0)stack.length=i+1;else stack.push(s.r);
  if(depth<=d0)goBack(s.r);
  else if(busy)pending=s.r;
  else{const prev=scrOf(route),next=scrOf(s.r);next.hidden=false;if(prev!==next)next.scrollTop=0;apply(s.r);if(prev!==next)trans(prev,next,{back:false})}
});

const FULL='inset(0px 0px 0px 0px round 0px)';
function trans(prev,next,o){
  next.hidden=false;
  if(reduce||!next.animate){prev.hidden=true;return Promise.resolve().then(done)}
  busy=true;
  const sr=surface.getBoundingClientRect();
  let ins=null;
  if(o.from&&o.from.isConnected){
    const b=o.from.getBoundingClientRect();
    if(b.width>4&&b.bottom>sr.top+4&&b.top<sr.bottom-4){
      const rad=parseFloat(getComputedStyle(o.from).borderTopLeftRadius)||0;
      ins='inset('+Math.max(0,b.top-sr.top).toFixed(1)+'px '+Math.max(0,sr.right-b.right).toFixed(1)+'px '+Math.max(0,sr.bottom-b.bottom).toFixed(1)+'px '+Math.max(0,b.left-sr.left).toFixed(1)+'px round '+rad.toFixed(1)+'px)';
    }
  }
  const top=o.back?prev:next,under=o.back?next:prev;
  top.style.zIndex='3';under.style.zIndex='1';
  let A;
  if(!o.back){
    A=ins
      ?[play(next,[{clipPath:ins,opacity:.75},{clipPath:FULL,opacity:1}],M.zoom),
        play(prev,[{transform:'none',opacity:1},{transform:'scale(.93)',opacity:.3}],M.zoom)]
      :[play(next,[{transform:'translateX(22%)',opacity:0},{transform:'none',opacity:1}],M.soft),
        play(prev,[{transform:'none',opacity:1},{transform:'translateX(-9%)',opacity:.25}],M.soft)];
    const kids=next===SCR.person?$$('.hname,.say,.kw,.who,.seg,.pane',next):$$('.ktabs,.kpanel:not([hidden])',next);
    rise(kids,ins?140:90,55);
  }else{
    A=ins
      ?[play(prev,[{clipPath:FULL,opacity:1,offset:0},{opacity:1,offset:.6},{clipPath:ins,opacity:0,offset:1}],M.zoom),
        play(next,[{transform:'scale(.93)',opacity:.3},{transform:'none',opacity:1}],M.zoom)]
      :[play(prev,[{transform:'none',opacity:1},{transform:'translateX(22%)',opacity:0}],M.soft),
        play(next,[{transform:'translateX(-9%)',opacity:.25},{transform:'none',opacity:1}],M.soft)];
  }
  return Promise.all(A).then(as=>{
    prev.hidden=true;as.forEach(a=>a&&a.cancel());
    prev.style.zIndex=next.style.zIndex='';
    busy=false;done();
  });
  function done(){
    try{next.focus({preventScroll:true})}catch(_){}
    if(pending){const p=pending;pending=null;if(p!==route){goBack(p);return}}
    if(afterNav){const f=afterNav;afterNav=null;f()}
  }
}
backB.addEventListener('click',back);
SCR.home.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)nav(b.dataset.go,b)});

/* ── 겹쳐 뜨는 것: 곡 목록 · 거절 통보 · 사진 크게 보기 ── */
const sheet=$('#sheet'),veil=$('#veil'),pop=$('#pop'),viewer=$('#viewer');
const PAN={
  sheet:{show(){sheet.inert=false;sheet.classList.add('open');veil.classList.add('on');musB.setAttribute('aria-expanded','true')},
         hide(){sheet.inert=true;sheet.classList.remove('open');veil.classList.remove('on');musB.setAttribute('aria-expanded','false')}},
  pop:{show(){pop.inert=false;shell.inert=true;pop.classList.add('open')},hide(){pop.inert=true;shell.inert=false;pop.classList.remove('open')}},
  viewer:{show(){viewer.inert=false;shell.inert=true;viewer.classList.add('open')},hide(){viewer.inert=true;shell.inert=false;viewer.classList.remove('open')}}
};
let opener=null;
function openPanel(n){
  if(panel===n)return;
  if(panel)hidePanel();else opener=document.activeElement;
  panel=n;PAN[n].show();
  if(useHist){depth++;hist('push',{r:route,d:depth,p:n})}
}
function hidePanel(){if(!panel)return;PAN[panel].hide();panel=null;if(opener&&opener.isConnected){try{opener.focus({preventScroll:true})}catch(_){}}opener=null}
function closePanel(){if(!panel)return;const h=useHist;hidePanel();if(h)history.back()}
veil.addEventListener('click',closePanel);
musB.addEventListener('click',()=>panel==='sheet'?closePanel():openPanel('sheet'));
sheet.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;load(+b.dataset.i);musicOn();closePanel()});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(panel||route!=='home'){e.preventDefault();back()}return}
  if(panel==='viewer'){if(e.key==='ArrowRight')vStep(1);if(e.key==='ArrowLeft')vStep(-1)}
});

/* ── 메인 ── */
const asks=CH.map(()=>0);let signed=false;
const nameOf=()=>($('#applicant').value||'').trim();
(function(){const a=$('#mk1 i'),b=$$('#mk2 i');
  a.style.backgroundImage=cssUrl('img/g/t05.webp');a.style.backgroundPosition='32% 22%';
  b[0].style.backgroundImage=cssUrl('img/g/n04.webp');b[0].style.backgroundPosition='62% 24%';
  b[1].style.backgroundImage=cssUrl('img/g/r02.webp');b[1].style.backgroundPosition='47% 24%'})();
function updateHome(){}

/* ── 인물 ── */
let pi=0,ptab=0;
hero.insertAdjacentHTML('afterbegin',CH.map(c=>face(c)).join(''));
$('#who').innerHTML=CH.map((c,i)=>'<button type="button" role="tab" data-i="'+i+'" aria-selected="false"><i>'+faceS(c)+'</i>'+c.name+'</button>').join('');
if(CONFIG.crackUrl){const b=$('#crackBtn');b.href=CONFIG.crackUrl;b.hidden=false;b.parentNode.hidden=false}
function tone(c){['tone','tone2','tl','cc'].forEach(k=>root.style.setProperty('--'+k,c[k]))}
function showPerson(i){
  const first=scrOf(route)!==SCR.person||SCR.person.hidden,changed=i!==pi;
  pi=(i+CH.length)%CH.length;const c=CH[pi];tone(c);
  $('#p-ask').textContent=c.slot+' 칸에 서명을 청한다';
  $$('#hero>img').forEach((im,j)=>im.classList.toggle('on',j===pi));
  $('#p-lb').innerHTML='<i>0'+(pi+1)+'</i>'+c.slot+' 칸 · '+c.role;
  $('#p-name').textContent=c.name;$('#p-en').textContent=EN[c.k];
  $('#p-say').innerHTML='“'+esc(c.q)+'”<small>말투 · '+esc(c.voice)+'</small>';
  $('#p-kw').innerHTML=c.kw.map(k=>'<span>'+esc(k)+'</span>').join('');
  $$('#who button').forEach((b,j)=>b.setAttribute('aria-selected',String(j===pi)));
  if(ptab===3&&!c.box)ptab=0;
  $('#ptab').innerHTML=[[0,'기록'],[1,'이야기']].concat(c.box?[[3,c.box.tab]]:[],[[2,'사진']]).map(t=>'<button type="button" role="tab" data-t="'+t[0]+'">'+t[1]+'</button>').join('');
  renderPane(false);
  if(changed&&!first)rise($$('.hname,.say,.kw,.pane',SCR.person),0,45);
}
/* 서랍 속 물건: 사람마다 모양이 다르다 */
function boxHTML(b){
  let h='<h3><b>'+esc(b.title)+'</b></h3><p class="bcap">'+esc(b.cap)+'</p>';
  if(b.kind==='ledger'){
    h+='<article class="ledger"><div class="lhead"><span>'+esc(b.form)+'</span><em>'+esc(b.mark)+'</em></div><h4>'+esc(b.title)+'</h4>'
     +'<table class="dtab"><tbody>'+b.meta.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join('')+'</tbody></table><ol class="lg">'
     +b.rows.map(r=>r.y?'<li class="yr"><b>'+esc(r.y)+'</b><span>'+esc(r.s)+'</span></li>'
       :'<li'+(r.no?'':' class="void"')+'><div class="lt"><i>'+(r.no?'제'+r.no+'호':'번호 없음')+'</i><time>'+esc(r.d)+(r.t?'<b>'+r.t+'</b>':'')+'</time></div><div class="lx"><p>'+esc(r.x)+'</p>'
        +(r.a?'<p class="la">'+esc(r.a)+'</p>':'')+(r.m?'<p class="lm">'+esc(r.m)+'</p>':'')+'</div></li>').join('')
     +'</ol><div class="lsign"><span>'+esc(b.sign)+'</span><i>'+esc(b.blank)+'</i><img class="lseal" src="img/seal-recv.webp" width="440" height="440" alt="'+esc(b.seal)+'" loading="lazy"></div></article>';
  }
  if(b.kind==='file'){
    h+='<div class="file">'+b.docs.map(d=>'<article class="fdoc'+(d.res?'':' hold')+'"><div class="lhead"><span>'+esc(b.form)+'</span><span>제'+d.no+'호</span></div>'
      +'<div class="ftop"><h4>결재 서류</h4><table class="appr"><tbody><tr><th scope="col">담당</th><th scope="col">회장</th></tr><tr><td><i>확인</i></td><td>'+(d.res?'<b>'+esc(b.sg)+'</b>':'')+'</td></tr></tbody></table></div>'
      +'<table class="dtab"><tbody><tr><th scope="row">안건</th><td>'+esc(d.sub)+'</td></tr><tr><th scope="row">올린 이</th><td>'+esc(d.by)+'</td></tr><tr><th scope="row">날짜</th><td>'+esc(d.d)+'</td></tr></tbody></table>'
      +'<div class="fmemo">'+(d.res?'<img class="fst" src="img/stamp-'+d.res+'.webp" width="360" height="200" alt="'+(d.res==='ok'?'승인':'반려')+' 도장" loading="lazy">':'')+'<p>'+esc(d.memo)+'</p></div></article>').join('')+'</div>';
  }
  if(b.kind==='letter'){
    h+='<div class="letters">'+b.drafts.map(d=>{
      const x=d.l.filter(r=>r[0]==='x'),k=d.l.filter(r=>r[0]==='k');
      return '<section class="lset"><p class="llab">쓰다 만 종이</p><div class="lcr">'
        +'<button class="lball" type="button" aria-expanded="false" aria-label="구겨진 종이 펴기"><img src="img/paper-ball.webp" width="496" height="487" alt="" draggable="false"></button>'
        +'<article class="lsheet ldraft" role="button" tabindex="0" aria-label="종이 다시 구기기" hidden><time>'+esc(d.d)+'</time>'
        +x.map(r=>'<p class="x"><span>'+esc(r[1])+'</span></p>').join('')+'</article></div>'
        +(k.length?'<p class="llab sent">부친 편지</p><article class="lsheet lsent"><time>'+esc(d.d)+'</time>'+k.map(r=>'<p>'+esc(r[1])+'</p>').join('')+'</article>'
                  :'<p class="lnote">'+esc(d.wait)+'</p>')+'</section>';
    }).join('')+'</div>';
  }
  if(b.kind==='note'){
    h+='<div class="nb">'+b.pages.map(p=>'<p class="nlab">'+esc(p.lab)+'</p><article class="npage'+(p.burnt?' burnt':'')+'"><ol>'
      +p.l.map(r=>'<li><time>'+esc(r[0])+'</time><p>'+esc(r[1])+'</p></li>').join('')+'</ol>'+(p.burnt?'<i class="scorch" aria-hidden="true"></i>':'')+'</article>').join('')+'</div>';
  }
  return h;
}
function renderPane(anim){
  const c=CH[pi],w=byK(c.wit.by);let h='';
  $$('#ptab button').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.t===ptab)));
  if(ptab===0)h='<h3><b>프로필</b></h3><dl class="facts">'+c.prof.map(r=>'<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>').join('')+'</dl>'
    +'<h3><b>소지품</b></h3><figure class="desk"><img src="img/prop/'+c.k+'.webp" width="1124" height="762" alt="'+c.name+'의 책상 위 소지품" loading="lazy"></figure><ol class="bag">'+c.bag.map((r,j)=>'<li><i>'+(j+1)+'</i><div><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></div></li>').join('')+'</ol>'
    +'<h3><b>TMI</b></h3><ul class="tmi">'+c.tmi.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul>';
  if(ptab===1)h='<h3><b>'+(c.hisT||'지나온 이야기')+'</b></h3><ol class="tl">'+c.his.map(r=>'<li><time>'+esc(r[0])+'</time><span>'+esc(r[1])+'</span></li>').join('')+'</ol>'
    +'<h3><b>증언</b></h3><button type="button" class="wit tap" data-k="'+w.k+'"><q>“'+esc(c.wit.q)+'”</q><span><i>'+faceS(w)+'</i>'+w.name+' · '+w.role+'</span></button>'
    +'<h3><b>그가 보는 사람</b></h3><ul class="rel"><li><i class="me">나</i><div><b>영애</b><span>'+esc(c.me)+'</span></div></li>'
    +Object.keys(c.rel).map(k=>'<li><i>'+faceS(byK(k))+'</i><div><b>'+byK(k).name+'</b><span>'+esc(c.rel[k])+'</span></div></li>').join('')+'</ul>';
  if(ptab===2)h='<div class="gal">'+gl(c).map((s,j)=>'<button type="button" data-g="'+j+'" aria-label="'+c.name+' 사진 '+(j+1)+' 크게 보기"><img src="'+s+'" alt="" loading="lazy"'+(j===0?' style="object-position:'+(c.fx*100)+'% 24%"':'')+'></button>').join('')+'</div>';
  if(ptab===3&&c.box)h=boxHTML(c.box);
  const pane=$('#pane');pane.innerHTML=h;
  if(anim)rise(ptab===2?[pane]:$$('#pane>*'),0,ptab===2?0:40);
}
function switchPerson(i){
  if(busy)return;const k=CH[(i+CH.length)%CH.length].k;
  if(route==='p-'+k)return;nav('p-'+k);
}
$('#who').addEventListener('click',e=>{const b=e.target.closest('button');if(b)switchPerson(+b.dataset.i)});
$('#ptab').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||+b.dataset.t===ptab)return;ptab=+b.dataset.t;renderPane(true)});
$('#pane').addEventListener('click',e=>{
  const w=e.target.closest('.wit');
  if(w){switchPerson(CH.indexOf(byK(w.dataset.k)));SCR.person.scrollTo({top:0,behavior:reduce?'auto':'smooth'});return}
  const g=e.target.closest('[data-g]');if(g)openViewer(+g.dataset.g,g);
  const lb=e.target.closest('.lball');if(lb){crumple(lb.parentNode,true);return}
  const ld=e.target.closest('.ldraft');if(ld)crumple(ld.parentNode,false);
});
$('#pane').addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  const ld=e.target.closest('.ldraft');if(ld){e.preventDefault();crumple(ld.parentNode,false)}
});
/* 구겨진 종이 펴기·다시 구기기: 높이는 뭉치 높이에서 종이 높이로 이어서 바꾼다 */
function crumple(box,open){
  if(box.dataset.busy)return;
  const ball=box.querySelector('.lball'),sh=box.querySelector('.ldraft');
  const done=()=>{box.style.height='';delete box.dataset.busy};
  if(reduce){sh.hidden=!open;ball.hidden=open;box.classList.toggle('open',open);ball.setAttribute('aria-expanded',open);(open?sh:ball).focus({preventScroll:true});return}
  box.dataset.busy='1';
  const h0=box.offsetHeight;box.style.height=h0+'px';
  if(open){
    sh.hidden=false;box.classList.add('open');ball.setAttribute('aria-expanded','true');
    const h1=sh.offsetHeight;box.offsetHeight;box.style.height=h1+'px';
    setTimeout(()=>{done();sh.focus({preventScroll:true})},940);
  }else{
    box.classList.add('closing');
    const h1=ball.offsetHeight;box.style.height=h1+'px';
    setTimeout(()=>{sh.hidden=true;box.classList.remove('open','closing');ball.setAttribute('aria-expanded','false');done();ball.focus({preventScroll:true})},420);
  }
}
let hx=null;
hero.addEventListener('pointerdown',e=>{hx=e.pointerType==='mouse'?null:e.clientX});
hero.addEventListener('pointerup',e=>{if(hx==null)return;const d=e.clientX-hx;hx=null;if(Math.abs(d)>48)switchPerson(pi+(d<0?1:-1))});
hero.addEventListener('pointercancel',()=>{hx=null});
$('#p-ask').addEventListener('click',()=>{
  const i=pi;
  afterNav=()=>{
    const el=signed?$$('#cards .slot')[i]:$('.dsig');
    scrollToEl(SCR.home,el);
    if(signed)play(el,[{boxShadow:'0 0 0 0 rgba(154,30,36,.55)'},{boxShadow:'0 0 0 10px rgba(154,30,36,0)'}],{dur:900,ease:'ease-out'},{iterations:2,fill:'none'});
  };
  back();
});

function scrollToEl(scr,el,pad){
  const y=el.getBoundingClientRect().top-scr.getBoundingClientRect().top+scr.scrollTop-mast.offsetHeight-(pad||14);
  scr.scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'});
}

/* ── 서명 신청서 ── */
const cv=$('#sig'),cx=cv.getContext('2d'),doc=$('#doc');let strokes=[],drawing=null;
function drawSig(){
  const r=cv.getBoundingClientRect();cx.clearRect(0,0,r.width,r.height);
  cx.strokeStyle='#1B2A5A';cx.lineWidth=Math.max(2.2,r.width/120);cx.lineCap=cx.lineJoin='round';
  strokes.forEach(s=>{cx.beginPath();s.forEach((p,i)=>{const x=p[0]*r.width,y=p[1]*r.height;i?cx.lineTo(x,y):cx.moveTo(x,y)});if(s.length===1){cx.lineTo(s[0][0]*r.width+.1,s[0][1]*r.height)}cx.stroke()});
}
function fitSig(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,devicePixelRatio||1);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);cx.setTransform(d,0,0,d,0,0);drawSig()}
const SP=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
cv.addEventListener('pointerdown',e=>{if(signed)return;e.preventDefault();drawing=[SP(e)];strokes.push(drawing);try{cv.setPointerCapture(e.pointerId)}catch(_){}$('#sigph').style.opacity=0;drawSig()});
cv.addEventListener('pointermove',e=>{if(!drawing)return;drawing.push(SP(e));drawSig()});
const endS=()=>{if(!drawing)return;drawing=null;$('#siggo').disabled=strokes.reduce((a,s)=>a+s.length,0)<8};
['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,endS));
if(window.ResizeObserver)new ResizeObserver(fitSig).observe(cv);else addEventListener('resize',fitSig);
const msg=t=>{const e=$('#signed');if(e)e.textContent=t};
$('#sigclr').addEventListener('click',()=>{
  strokes=[];drawSig();signed=false;$('#siggo').disabled=true;$('#siggo').textContent='서명하고 접수한다';$('#sigph').style.opacity=1;
  doc.classList.remove('filed','joined');updateHome();
});
$('#siggo').addEventListener('click',()=>{
  if(signed)return;signed=true;doc.classList.add('filed');$('#siggo').disabled=true;$('#siggo').textContent='접수됨';
  sfx('stamp',.85);
  updateHome();
  setTimeout(()=>scrollToEl(SCR.home,$('.half.bot'),0),reduce?0:700);
});
$('#applicant').addEventListener('input',updateHome);
$('#applicant').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
function slotHTML(c,i){
  const a=asks[i];
  return '<span class="sh"><span>'+c.slot+' 칸</span><i>0'+(i+1)+'</i></span>'
    +'<button type="button" class="face tap" data-go="p-'+c.k+'" aria-label="'+c.name+' 기록 열람">'+faceS(c)+'<em>기록 열람</em></button>'
    +'<b>'+c.name+'</b><small>'+c.role+'</small><span class="rj" aria-hidden="true">거절</span>'
    +'<span class="sy">'+(a?'“'+esc(c.ask[(a-1)%c.ask.length])+'”':'아직 청하지 않았다.')+'</span>'
    +'<button type="button" class="askb" data-i="'+i+'">'+(a?'다시 청한다':'서명을 청한다')+'</button>';
}
$('#cards').innerHTML=CH.map((c,i)=>'<div class="slot" data-i="'+i+'">'+slotHTML(c,i)+'</div>').join('');
$('#cards').addEventListener('click',e=>{
  const q=e.target.closest('.askb');if(!q)return;const i=+q.dataset.i,c=CH[i],b=q.closest('.slot');
  if(!signed){toast('신청인 칸이 비어 있다. 먼저 서명한다.');scrollToEl(SCR.home,$('.dsig'));const d=$('.dsig');d.style.animation='shake .4s';setTimeout(()=>{d.style.animation=''},420);return}
  asks[i]++;const line=c.ask[(asks[i]-1)%c.ask.length];
  b.classList.remove('asked');b.innerHTML=slotHTML(c,i);void b.offsetWidth;b.classList.add('asked');
  if(asks.filter(Boolean).length>=2)doc.classList.add('joined');
  openPop(i,line);
});

/* 거절 통보 */
let popI=0;
function openPop(i,line){
  const c=CH[i];popI=i;
  const ph=$('#pop-ph');ph.innerHTML=face(c);ph.style.setProperty('--tone',c.tone);
  $('#pop-lb').textContent=c.slot+' 칸 · '+c.name;
  $('#pop-t').textContent='“'+line+'”';
  $('#pop-p').textContent='칸은 비어 있다.';
  openPanel('pop');
  setTimeout(()=>sfx('stamp',.85),reduce?0:300);
  try{$('#pop-x').focus({preventScroll:true})}catch(_){}
}
$('#pop-x').addEventListener('click',closePanel);
$('#pop .bd').addEventListener('click',closePanel);
$('#pop-go').addEventListener('click',()=>{const k=CH[popI].k,h=useHist;hidePanel();nav('p-'+k,null,{replace:h})});

/* ── 사진 크게 보기 ── */
let vL=[],vi=0;const vimg=$('#vimg');
function vSet(){vimg.src=abs(vL[vi]);vimg.alt=CH[pi].name+' 사진 '+(vi+1);$('#vt').textContent=CH[pi].name;$('#vn').textContent=(vi+1)+' / '+vL.length;
  [vi+1,vi-1].forEach(j=>{const k=(j+vL.length)%vL.length;const im=new Image();im.src=abs(vL[k])})}
function openViewer(i,from){
  vL=gl(CH[pi]);vi=i;vSet();openPanel('viewer');
  const fr=from&&from.getBoundingClientRect();
  const go=()=>{if(!fr||panel!=='viewer')return;const r=vimg.getBoundingClientRect();if(!r.width)return;
    const s=Math.max(fr.width/r.width,fr.height/r.height);
    play(vimg,[{transform:'translate('+(fr.left+fr.width/2-r.left-r.width/2)+'px,'+(fr.top+fr.height/2-r.top-r.height/2)+'px) scale('+s+')',opacity:.4},{transform:'none',opacity:1}],M.zoom,{fill:'none'})};
  if(vimg.complete&&vimg.naturalWidth)go();else vimg.addEventListener('load',go,{once:true});
}
function vStep(d){
  if(panel!=='viewer')return;vi=(vi+d+vL.length)%vL.length;
  const out=play(vimg,[{transform:'none',opacity:1},{transform:'translateX('+(-d*14)+'%)',opacity:0}],{dur:150,ease:'ease-in'});
  out.then(a=>{vSet();const inn=()=>{a&&a.cancel();play(vimg,[{transform:'translateX('+(d*14)+'%)',opacity:0},{transform:'none',opacity:1}],M.soft,{fill:'none'})};
    if(vimg.complete&&vimg.naturalWidth)inn();else vimg.addEventListener('load',inn,{once:true})});
}
$('#vprev').addEventListener('click',()=>vStep(-1));
$('#vnext').addEventListener('click',()=>vStep(1));
$('#vx').addEventListener('click',closePanel);
$('#viewer .bd').addEventListener('click',closePanel);
let vx0=null;const vst=$('#vstage');
vst.addEventListener('pointerdown',e=>{vx0=e.clientX});
vst.addEventListener('pointerup',e=>{if(vx0==null)return;const d=e.clientX-vx0;vx0=null;if(Math.abs(d)>44)vStep(d<0?1:-1);else if(e.target===vst)closePanel()});
vst.addEventListener('pointercancel',()=>{vx0=null});

/* ── 인화소 탭 ── */
const KT=[[$('#kt-card'),$('#pcard')],[$('#kt-booth'),$('#booth')]];
function keepTab(k){KT.forEach((p,j)=>{p[0].setAttribute('aria-selected',String(j===k));p[1].hidden=j!==k})}
KT.forEach((p,k)=>p[0].addEventListener('click',()=>{if(busy)return;const r=k?'keep-booth':'keep';if(r!==route){nav(r);rise([KT[k][1]],0,0)}}));

/* ── 입장: 봉랍 ── */
const gate=$('#gate'),seal=$('#seal'),ring=$('#sealring');
$('.dust').innerHTML=Array.from({length:18},(_,i)=>'<i style="left:'+((i*53)%100)+'%;top:'+(30+(i*37)%65)+'%;animation-delay:-'+((i*.9)%14)+'s;animation-duration:'+(11+(i%5)*2)+'s"></i>').join('');
let opened=false;
function enter(fast,quiet){
  if(opened)return;opened=true;sound=!quiet;
  const done=()=>{
    gate.classList.add('out');shell.inert=false;
    rise($$('.hello,.lede,.doc,.slips',SCR.home),fast?0:120,80);
    if(!quiet)musicOn();
    setTimeout(()=>{gate.hidden=true},900);
    const h=(location.hash||'').slice(1);if(valid(h)&&h!=='home')setTimeout(()=>nav(h,originOf(h)),reduce?0:700);
  };
  if(fast||reduce){done();return}
  const at=(ms,fn)=>setTimeout(fn,ms);
  sfx('open',.8);
  gate.classList.add('s1');
  at(260,()=>gate.classList.add('s2'));
  at(900,()=>gate.classList.add('s3'));
  at(1750,()=>gate.classList.add('s4'));
  at(2250,done);
}
const HOLD=900;let t0=0,raf=0,hp=0,holding=false;
function setP(v){hp=v;ring.style.strokeDashoffset=(302*(1-v)).toFixed(1)}
function tick(now){if(!holding)return;const v=Math.min(1,(now-t0)/HOLD);setP(v);if(v>=1){holding=false;enter();return}raf=requestAnimationFrame(tick)}
seal.addEventListener('pointerdown',e=>{if(e.button>0||opened)return;e.preventDefault();holding=true;t0=performance.now()-hp*HOLD;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);try{seal.setPointerCapture(e.pointerId)}catch(_){}});
const letGo=()=>{if(!holding)return;holding=false;cancelAnimationFrame(raf);ring.style.transition='stroke-dashoffset .3s';setP(0);setTimeout(()=>{ring.style.transition=''},300)};
['pointerup','pointercancel','pointerleave'].forEach(t=>seal.addEventListener(t,letGo));
seal.addEventListener('contextmenu',e=>e.preventDefault());
seal.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setP(1);enter()}});
$('#skip').addEventListener('click',()=>enter(true,false));
$('#quiet').addEventListener('click',()=>enter(true,true));

/* ── 시작 ── */
if(useHist)hist('replace',{r:'home',d:0});
tone(CH[0]);showPerson(0);keepTab(0);updateHome();setMast();mark();
window.GS={CH:CH,sfx:sfx,toast:toast,abs:abs,cssUrl:cssUrl,nameOf:nameOf};
})();
