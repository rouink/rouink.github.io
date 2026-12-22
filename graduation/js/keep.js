/* 졸업 서명은 내 원수들 손에 · 인화소(포토카드 · 인생 두컷) */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const GS=window.GS,PEOPLE=GS.CH,sfx=GS.sfx; /* app.js의 네 사람과 소리 */
/* 숫자 = 사진에서 얼굴이 있는 가로 위치(0 왼쪽~1 오른쪽) */
const PH={r:[['r05',.57],['r02',.47]],t:[['t03',.37],['t05',.32]],n:[['n04',.62],['n11',.53]],v:[['v03',.47],['v06',.47]]};
const WHO=[ /* 두컷용 누끼: 사람마다 4컷 */
 {n:'리카르도',c:[['r05',.57],['r02',.47],['r07',.53],['r04',.5]]},
 {n:'시어도어',c:[['t03',.37],['t05',.32],['t10',.42],['t02',.37]]},
 {n:'노아',c:[['n03',.51],['n04',.62],['n08',.63],['n11',.53]]},
 {n:'이반',c:[['v01',.45],['v03',.47],['v04',.42],['v06',.47]]}];
const cache={};const img=src=>cache[src]||(cache[src]=new Promise(r=>{const i=new Image();i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src}));
const photo=k=>img('img/p/'+k+'.webp'),cutout=k=>img('img/cut/'+k+'.webp');
const SER='"Hahmlet","Noto Serif KR",serif',TXT='"Gowun Batang","Noto Serif KR",serif',EN='"Cormorant Garamond",serif';
const fontsReady=document.fonts?Promise.all([document.fonts.load('900 40px "Hahmlet"'),document.fonts.load('700 40px "Hahmlet"'),document.fonts.load('400 20px "Gowun Batang"'),document.fonts.load('700 20px "Gowun Batang"'),document.fonts.load('600 20px "Cormorant Garamond"'),document.fonts.load('italic 600 20px "Cormorant Garamond"')]).catch(()=>{}):Promise.resolve();
function cover(c,im,x,y,w,h,fx=.5,fy=.4,z=1,ox=0,oy=0){if(!im)return;const s=Math.max(w/im.width,h/im.height)*z;const dw=im.width*s,dh=im.height*s;let dx=Math.min(x,Math.max(x+w-dw,x+w/2-fx*dw))+ox,dy=Math.min(y,Math.max(y+h-dh,y+h/2-fy*dh))+oy;c.drawImage(im,dx,dy,dw,dh)}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fin(k,who){if(k==='him')return{bg:who.tone,t:'#F2EADA',s:who.tl,l:'rgba(242,234,218,.32)',dark:1};if(k==='ink')return{bg:'#17161D',t:'#F2EADA',s:'#B8B4BF',l:'rgba(242,234,218,.28)',dark:1};return{bg:'#F2EADA',t:'#1C1B22',s:'#5A5662',l:'rgba(28,27,34,.3)',dark:0}}
function seg(id,init,on){const el=$(id);const set=v=>{el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));on(v)};el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)set(b.dataset.v)});set(init)}
const DL=(window.claude&&window.claude.use)?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
function save(cv,name){sfx('shutter',.8);const go=async b=>{const d=await DL;if(d){try{await d.save({filename:name,data:b})}catch(e){}return}const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(b);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};if(cv.toBlob)cv.toBlob(b=>b&&go(b),'image/png');}
function readFile(f){return new Promise(r=>{const u=URL.createObjectURL(f);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u})}
const applicant=()=>($('#applicant').value||'').trim();
function fitText(c,t,max,size,weight,fam){let s=size;c.font=`${weight} ${s}px ${fam}`;while(c.measureText(t).width>max&&s>14){s-=2;c.font=`${weight} ${s}px ${fam}`}return s}
function whoBtns(el,on){el.innerHTML=PEOPLE.map((c,i)=>`<button type="button" data-v="${i}" aria-pressed="false" aria-label="${c.name}"><img class="fc" src="img/p/${c.sm[0]}.webp" alt="" draggable="false" style="--fx:${c.sm[1]};--fy:${c.sm[2]}"><span>${c.name}</span></button>`).join('');
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)on(+b.dataset.v)})}
const press=(el,i)=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===i));

/* ── 포토카드 ── */
const pc=$('#coin-canvas'),px=pc.getContext('2d');const P={who:0,shape:'card',fin:'paper',photo:'r05',up:null,name:''};
let pcTok=0;async function drawPC(){const tk=++pcTok;await fontsReady;const me=P.photo==='up';const im=me?P.up:await photo(P.photo);if(tk!==pcTok)return;
 const c=PEOPLE[P.who],f=fin(P.fin,c);const fx=me?.5:(PH[c.k].find(h=>h[0]===P.photo)||[0,.5])[1];const to=(P.name.trim()||applicant()||'신청인');
 const big=me?to:c.name,en=me?'Applicant':c.en.charAt(0)+c.en.slice(1).toLowerCase(),tag=me?'신청인':c.slot+' 칸',sub=me?'졸업반 · 서명 네 칸 중 세 칸':'TO. '+to;
 px.clearRect(0,0,900,900);px.save();
 if(P.shape==='card'){const x=214,y=28,w=472,h=844;px.shadowColor='rgba(0,0,0,.4)';px.shadowBlur=34;px.shadowOffsetY=14;rr(px,x,y,w,h,14);px.fillStyle=f.bg;px.fill();px.shadowColor='transparent';
  const ix=x+18,iy=y+18,iw=w-36,ih=h-36-172;
  px.save();rr(px,ix,iy,iw,ih,6);px.clip();cover(px,im,ix,iy,iw,ih,fx,.26);const g=px.createLinearGradient(0,iy,0,iy+120);g.addColorStop(0,'rgba(10,10,16,.45)');g.addColorStop(1,'rgba(10,10,16,0)');px.fillStyle=g;px.fillRect(ix,iy,iw,120);px.restore();
  px.fillStyle=c.cc;px.fillRect(ix,iy+ih+10,iw,4);
  px.font=`600 17px ${EN}`;px.fillStyle='rgba(255,255,255,.92)';px.fillText('ROYAL ACADEMY · NO.1032-0901',ix+18,iy+34);
  px.font=`700 17px ${TXT}`;const tw=px.measureText(tag).width+24;px.fillStyle=c.cc;px.fillRect(ix+iw-tw-14,iy+14,tw,32);px.fillStyle='#fff';px.fillText(tag,ix+iw-tw-2,iy+36);
  const by=iy+ih+14;px.fillStyle=f.t;fitText(px,big,iw-150,54,900,SER);px.fillText(big,ix+4,by+70);
  px.fillStyle=f.s;px.font=`italic 600 26px ${EN}`;px.textAlign='right';px.fillText(en,ix+iw-4,by+68);px.textAlign='left';
  px.strokeStyle=f.l;px.lineWidth=1.5;px.beginPath();px.moveTo(ix+4,by+98);px.lineTo(ix+iw-4,by+98);px.stroke();
  px.fillStyle=f.t;fitText(px,sub,iw-170,22,700,TXT);px.fillText(sub,ix+4,by+136);
  px.fillStyle=f.s;px.font=`600 15px ${EN}`;px.textAlign='right';px.fillText(me?'1032 · 09 · 01':'UNSIGNED',ix+iw-4,by+134);px.textAlign='left'}
 else if(P.shape==='can'){const cx=450,cy=446,R=408;px.shadowColor='rgba(0,0,0,.42)';px.shadowBlur=36;px.shadowOffsetY=14;px.beginPath();px.arc(cx,cy,R,0,7);px.fillStyle=f.bg;px.fill();px.shadowColor='transparent';
  px.save();px.beginPath();px.arc(cx,cy,326,0,7);px.clip();cover(px,im,cx-326,cy-326,652,652,fx,.28);px.restore();
  px.strokeStyle=c.cc;px.lineWidth=6;px.beginPath();px.arc(cx,cy,329,0,7);px.stroke();
  px.strokeStyle=f.l;px.lineWidth=1.5;px.beginPath();px.arc(cx,cy,398,0,7);px.stroke();
  const ring=' ROYAL ACADEMY ✦ GRADUATION SIGNATURE ✦ 1032 ✦ '+(me?'APPLICANT':c.en)+' ✦';px.font=`600 25px ${EN}`;px.fillStyle=f.t;const chars=[...ring+ring.slice(0,0)];let tot=chars.reduce((a,ch)=>a+px.measureText(ch).width,0);const gap=(2*Math.PI*364-tot)/chars.length;let ang=-Math.PI/2-.9;
  chars.forEach(ch=>{const w=px.measureText(ch).width;const a=ang+(w/2)/364;px.save();px.translate(cx+364*Math.cos(a),cy+364*Math.sin(a));px.rotate(a+Math.PI/2);px.textAlign='center';px.fillText(ch,0,8);px.restore();ang+=(w+gap)/364});
  const bw=470,bh=96,bx0=cx-bw/2,by0=cy+196;px.fillStyle=c.cc;px.beginPath();px.moveTo(bx0-30,by0);px.lineTo(bx0+bw+30,by0);px.lineTo(bx0+bw+6,by0+bh/2);px.lineTo(bx0+bw+30,by0+bh);px.lineTo(bx0-30,by0+bh);px.lineTo(bx0-6,by0+bh/2);px.closePath();px.fill();
  px.textAlign='center';px.fillStyle='#fff';fitText(px,big,bw-40,48,900,SER);px.fillText(big,cx,by0+52);px.font=`700 17px ${TXT}`;px.fillStyle='rgba(255,255,255,.86)';px.fillText(me?'졸업반':sub,cx,by0+80);px.textAlign='left'}
 else{const x=60,y=150,w=780,h=600;px.shadowColor='rgba(0,0,0,.35)';px.shadowBlur=30;px.shadowOffsetY=12;px.fillStyle=f.bg;px.fillRect(x,y,w,h);px.shadowColor='transparent';
  const t=f.t,s=f.s,ln=f.l;px.strokeStyle=ln;px.lineWidth=2;px.strokeRect(x+10,y+10,w-20,h-20);px.lineWidth=1;px.strokeRect(x+15,y+15,w-30,h-30);
  px.fillStyle=s;px.font=`600 17px ${EN}`;px.fillText('ROYAL ACADEMY · OFFICE OF RECORDS · NO. 1032-0901',x+48,y+64);px.fillStyle=t;px.font=`900 46px ${SER}`;px.fillText('졸업 서명 신청서',x+48,y+124);
  const bx=x+w-48-230,by=y+48;px.save();px.beginPath();px.rect(bx,by,230,300);px.clip();cover(px,im,bx,by,230,300,fx,.26);px.restore();px.strokeStyle=c.cc;px.lineWidth=4;px.strokeRect(bx,by,230,300);
  const row=(k,v,yy,em)=>{px.strokeStyle=ln;px.lineWidth=1.5;px.beginPath();px.moveTo(x+48,yy+18);px.lineTo(bx-36,yy+18);px.stroke();px.fillStyle=s;px.font=`400 17px ${TXT}`;px.fillText(k,x+48,yy-8);px.fillStyle=t;fitText(px,v,bx-x-210,em?38:26,em?900:400,em?SER:TXT);px.fillText(v,x+160,yy)};
  row('신청인',to,y+226,1);row('학년','졸업반',y+304);row('필요한 서명','네 칸 중 세 칸',y+382);
  const lab=['학생회','기사과','마탑과','품행'];lab.forEach((l,i)=>{const bw=76,gx=x+48+i*(bw+12),gy=y+h-152;const mine=!me&&PEOPLE[i].k===c.k;px.strokeStyle=mine?c.cc:ln;px.lineWidth=mine?4:1.5;px.strokeRect(gx,gy,bw,bw);px.fillStyle=mine?t:s;px.font=`${mine?700:400} 15px ${TXT}`;px.textAlign='center';px.fillText(l,gx+bw/2,gy+bw+24);px.textAlign='left'});
  const sx=x+w-48-150,sy=y+h-96;px.save();px.translate(sx+70,sy);px.rotate(-.16);px.strokeStyle='#9A1E24';px.globalAlpha=.85;px.lineWidth=4;px.strokeRect(-72,-34,144,62);px.fillStyle='#9A1E24';px.textAlign='center';px.font=`900 30px ${SER}`;px.fillText(me?'접수':'미서명',0,10);px.restore()}
 px.restore()}
const whoEl=$('#pc-who'),th=$('#pc-thumbs');
function setWho(i){P.who=i;press(whoEl,i);const c=PEOPLE[i];th.innerHTML=PH[c.k].map((h,j)=>`<button type="button" data-v="${h[0]}" aria-label="${c.name} 사진 ${j+1}"><img class="fc" src="img/p/${h[0]}.webp" alt="" draggable="false" style="--fx:${h[1]}"></button>`).join('')+`<button type="button" class="up" id="pc-up"${P.up?` data-v="up" style="background-image:url(${P.up.src})"`:''}>${P.up?'':'내 사진'}</button>`;setPhoto(PH[c.k][0][0])}
const setPhoto=v=>{P.photo=v;th.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));drawPC()};
whoBtns(whoEl,setWho);
th.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='pc-up'&&!P.up){$('#coin-avatar-upload').click();return}setPhoto(b.dataset.v)});
$('#coin-avatar-upload').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;P.up=await readFile(f);const b=$('#pc-up');b.dataset.v='up';b.style.backgroundImage=`url(${P.up.src})`;b.textContent='';setPhoto('up');e.target.value=''});
seg('#pc-shape','card',v=>{P.shape=v;pc.parentNode.dataset.shape=v;drawPC()});seg('#pc-finish','paper',v=>{P.fin=v;drawPC()});
$('#coin-name-input').addEventListener('input',e=>{P.name=e.target.value;drawPC()});
$('#applicant').addEventListener('input',()=>{drawPC()});
$('#btn-download').addEventListener('click',()=>save(pc,'graduation-photocard.png'));
setWho(0);

/* ── 인생 두컷 ── */
const bc=$('#booth-canvas'),bx=bc.getContext('2d');const CW=1080,CUTH=900,X0=60,Y=[150,1090];
const B={style:'form',frame:'paper',bg:'paper',side:'right',sel:0,cuts:[{w:0,i:0,up:null,z:1,ox:0,oy:0},{w:1,i:0,up:null,z:1,ox:0,oy:0}],move:false};
const BG={paper:['#F7F1E3','#E8DFCB'],sky:['#DCE5F2','#B9C8DE'],night:['#232C4A','#0F1424']};
let bTok=0;async function drawB(){const tk=++bTok;await fontsReady;const HI=await Promise.all(B.cuts.map(c=>cutout(WHO[c.w].c[c.i][0])));const TT=await img('img/title.webp');if(tk!==bTok)return;const fr=fin(B.frame,PEOPLE[B.cuts[0].w]);bx.clearRect(0,0,1200,2312);
 bx.fillStyle=fr.bg;bx.fillRect(0,0,1200,2312);
 bx.fillStyle=fr.s;bx.font=`600 30px ${EN}`;bx.fillText(B.style==='form'?'ROYAL ACADEMY · NO. 1032-0901':'GRADUATION SIGNATURE · 1032',X0,98);bx.textAlign='right';bx.fillText('1032 · 09 · 01',X0+CW,98);bx.textAlign='left';
 for(let i=0;i<2;i++){const c=B.cuts[i],y=Y[i],hw=CW/2;const meL=B.side==='left';const mx=meL?X0:X0+hw,hx=meL?X0+hw:X0;
  bx.save();bx.beginPath();bx.rect(X0,y,CW,CUTH);bx.clip();const g=bx.createLinearGradient(0,y,0,y+CUTH);g.addColorStop(0,BG[B.bg][0]);g.addColorStop(1,BG[B.bg][1]);bx.fillStyle=g;bx.fillRect(X0,y,CW,CUTH);bx.restore();
  bx.save();bx.beginPath();bx.rect(mx,y,hw,CUTH);bx.clip();
  if(c.up)cover(bx,c.up,mx,y,hw,CUTH,.5,.4,c.z,c.ox,c.oy);else{bx.fillStyle=B.bg==='night'?'rgba(220,226,234,.8)':'rgba(28,27,34,.6)';bx.textAlign='center';bx.font=`400 44px ${TXT}`;bx.fillText('여기에 내 사진',mx+hw/2,y+CUTH/2-6);bx.font=`600 30px ${EN}`;bx.fillText(`CUT 0${i+1}`,mx+hw/2,y+CUTH/2+50);bx.textAlign='left'}
  bx.restore();
  const h=WHO[c.w].c[c.i];bx.save();bx.beginPath();bx.rect(hx,y,hw,CUTH);bx.clip();cover(bx,HI[i],hx,y,hw,CUTH,h[1],.3);bx.restore();
  if(B.style==='form'){const lab=(x,t,col)=>{bx.font=`700 30px ${TXT}`;const w=bx.measureText(t).width+36;bx.fillStyle='rgba(251,247,238,.95)';bx.fillRect(x+20,y+CUTH-74,w,52);bx.fillStyle=col;bx.fillRect(x+20,y+CUTH-74,6,52);bx.fillStyle='#1C1B22';bx.fillText(t,x+40,y+CUTH-38)};lab(mx,'신청인 · '+(applicant()||'나'),'#9A1E24');lab(hx,PEOPLE[c.w].slot+' 칸 · '+WHO[c.w].n,PEOPLE[c.w].cc)}
  bx.strokeStyle=fr.l;bx.lineWidth=2;bx.strokeRect(X0,y,CW,CUTH);
  if(i===B.sel&&!bc.dataset.export){bx.strokeStyle=fr.dark?'#F2EADA':'#1C1B22';bx.lineWidth=5;bx.setLineDash([18,12]);bx.strokeRect(mx+4,y+4,hw-8,CUTH-8);bx.setLineDash([])}}
 if(TT){const hh=292,w=hh*TT.width/TT.height;bx.drawImage(TT,X0-10,2312-hh-34,w,hh)}
 bx.fillStyle=fr.s;bx.font=`600 30px ${EN}`;bx.textAlign='right';bx.fillText(B.style==='form'?'0 / 3 SIGNED':'4 · 3',X0+CW,2312-96);bx.textAlign='left'}
const step=$('#booth-step'),upb=$('#booth-upload-btn'),dl=$('#booth-download'),btWho=$('#bt-who');
function ui(){$('#booth-sel').textContent='CUT 0'+(B.sel+1);upb.textContent=`${B.sel+1}번 컷에 내 사진 ${B.cuts[B.sel].up?'바꾸기':'올리기'}`;$('#booth-zoom').value=Math.round(B.cuts[B.sel].z*100);dl.disabled=!B.cuts.some(c=>c.up);
 press(btWho,B.cuts[B.sel].w);
 step.textContent=!B.cuts[0].up&&!B.cuts[1].up?'1번 컷부터 내 사진을 올린다. 컷을 눌러 고를 수도 있다.':!B.cuts[1].up?'2번 컷에도 한 장 올리면 두 컷이 찬다.':'두 컷이 다 찼다. 크기와 자리를 맞추고 저장한다.';drawB()}
whoBtns(btWho,v=>{const c=B.cuts[B.sel];c.w=v;c.i=0;ui()});
seg('#bt-style','form',v=>{B.style=v;drawB()});seg('#bt-frame','paper',v=>{B.frame=v;drawB()});seg('#bt-bg','paper',v=>{B.bg=v;drawB()});seg('#bt-side','right',v=>{B.side=v;drawB()});
$('#bt-him').addEventListener('click',()=>{const c=B.cuts[B.sel];c.i=(c.i+1)%4;drawB()});
upb.addEventListener('click',()=>$('#booth-upload').click());
$('#booth-upload').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;const c=B.cuts[B.sel];c.up=await readFile(f);c.z=1;c.ox=c.oy=0;e.target.value='';if(B.sel===0&&!B.cuts[1].up)B.sel=1;ui()});
$('#booth-zoom').addEventListener('input',e=>{B.cuts[B.sel].z=e.target.value/100;drawB()});
const mv=$('#booth-move');mv.addEventListener('click',()=>{B.move=!B.move;mv.setAttribute('aria-pressed',B.move);mv.textContent='사진 옮기기 · '+(B.move?'켜짐':'꺼짐');bc.classList.toggle('mv',B.move)});
const pt=e=>{const r=bc.getBoundingClientRect();return[(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*2312/r.height]};let drag=null;
bc.addEventListener('pointerdown',e=>{const[x,y]=pt(e);const i=y>=Y[1]?1:y>=Y[0]&&y<Y[0]+CUTH?0:-1;if(i<0)return;if(i!==B.sel){B.sel=i;ui()}if(B.move&&B.cuts[i].up){drag=[x,y,B.cuts[i].ox,B.cuts[i].oy];bc.setPointerCapture(e.pointerId)}});
bc.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=pt(e);const c=B.cuts[B.sel];c.ox=drag[2]+x-drag[0];c.oy=drag[3]+y-drag[1];drawB()});
['pointerup','pointercancel'].forEach(t=>bc.addEventListener(t,()=>drag=null));
$('#booth-reset').addEventListener('click',()=>{B.cuts.forEach(c=>{c.up=null;c.z=1;c.ox=c.oy=0});B.sel=0;ui()});
dl.addEventListener('click',async()=>{bc.dataset.export='1';await drawB();save(bc,'graduation-two-cuts.png');delete bc.dataset.export;drawB()});
$('#applicant').addEventListener('input',()=>drawB());
ui();
})();
