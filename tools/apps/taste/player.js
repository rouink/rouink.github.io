/* 3분 맛보기 재생기
   체험 페이지에서 그대로 쓰이는 코드입니다. AI를 부르지 않고, 넣어 둔 대사와 선택지만으로 움직입니다.
   제작기는 이 함수의 원문을 그대로 꺼내 내보내는 index.html 안에 넣습니다. 그래서 이 함수는
   바깥 변수에 기대지 않고 혼자 돌아가야 합니다. */
function tastePlayerFactory() {
  'use strict';

  var FONT_URL = 'https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Nanum+Pen+Script&family=Noto+Sans+KR:wght@400;500;700&display=swap';
  var CANCEL = { cancel: true };

  var CSS = [
    /* 뼈대와 색 */
    '.tp-root{--tp-bg:#F6F5FA;--tp-bg-rgb:246,245,250;--tp-surface:#FFFFFF;--tp-surface-rgb:255,255,255;--tp-ink:#23222E;--tp-sub:#6F6C82;--tp-line:#E5E2EE;--tp-accent:#E8457C;--tp-on:#FFFFFF;--tp-soft:#FCE9F0;--tp-accent-ink:#C2285C;--tp-paper:#FFFDF6;--tp-paper-ink:#2B2A3A;--tp-rule:rgba(60,50,120,.11);--tp-shadow:0 6px 24px rgba(40,34,70,.12);--tp-safe-b:env(safe-area-inset-bottom,0px);--tp-safe-t:env(safe-area-inset-top,0px);',
    '--tp-sans:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;--tp-serif:"Gowun Batang","Nanum Myeongjo","Noto Serif KR","AppleMyungjo","Batang",serif;--tp-hand:"Nanum Pen Script","Gowun Batang","Nanum Myeongjo",cursive;',
    'position:relative;width:100%;height:100%;overflow:hidden;background:var(--tp-bg);color:var(--tp-ink);font-family:var(--tp-sans);font-size:16px;line-height:1.6;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;word-break:keep-all;overflow-wrap:anywhere;outline:none}',
    '.tp-root.tp-dark{--tp-bg:#16151D;--tp-bg-rgb:22,21,29;--tp-surface:#24232E;--tp-surface-rgb:36,35,46;--tp-ink:#F1EFF7;--tp-sub:#A9A5BB;--tp-line:#383646;--tp-paper:#2B2935;--tp-paper-ink:#EEEAF6;--tp-rule:rgba(255,255,255,.09);--tp-shadow:0 6px 24px rgba(0,0,0,.45)}',
    '.tp-root *,.tp-root *::before,.tp-root *::after{box-sizing:border-box;margin:0}',
    '.tp-root button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}',
    '.tp-root button:focus-visible,.tp-root a:focus-visible,.tp-root input:focus-visible{outline:3px solid var(--tp-accent);outline-offset:2px}',
    '.tp-stage{position:absolute;inset:0;opacity:0;transition:opacity .26s ease,filter .6s ease,transform .6s ease}',
    '.tp-stage.tp-in{opacity:1}',
    '.tp-fade-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 16%;opacity:0;transition:opacity .42s ease;pointer-events:none}',
    '.tp-fade-img.tp-on{opacity:1}',
    '.tp-av{flex:none;width:36px;height:36px;border-radius:50%;overflow:hidden;background:var(--tp-soft);display:grid;place-items:center;font-weight:700;color:var(--tp-accent-ink);font-size:15px}',
    '.tp-av img{width:100%;height:100%;object-fit:cover;object-position:50% 16%;display:block}',
    /* 선택지 */
    '.tp-choices{display:flex;flex-direction:column;gap:8px}',
    '.tp-choices-title{font-size:12.5px;font-weight:700;color:var(--tp-sub);letter-spacing:.02em}',
    '.tp-root .tp-choice{display:block;width:100%;text-align:left;padding:12px 16px;min-height:48px;border-radius:14px;background:var(--tp-surface);border:1.5px solid var(--tp-accent);color:var(--tp-ink);font-weight:500;font-size:15.5px;line-height:1.45;white-space:pre-wrap;animation:tp-rise .32s both;transition:background .15s,transform .1s}',
    '.tp-root .tp-choice:active{background:var(--tp-soft);transform:scale(.985)}',
    '@media(hover:hover){.tp-root .tp-choice:hover{background:var(--tp-soft)}}',
    /* 시작 화면 */
    '.tp-cover{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;background:var(--tp-bg);transition:opacity .35s ease}',
    '.tp-cover.tp-bye{opacity:0;pointer-events:none}',
    '.tp-cover-img{position:relative;flex:1;min-height:0;overflow:hidden;background:linear-gradient(160deg,var(--tp-soft),var(--tp-bg))}',
    '.tp-cover-img::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(to top,rgba(var(--tp-bg-rgb),1) 6%,rgba(var(--tp-bg-rgb),0));pointer-events:none}',
    '.tp-cover-initial{position:absolute;inset:0;display:grid;place-items:center;font-size:120px;font-weight:700;color:var(--tp-accent);opacity:.35}',
    '.tp-cover-body{position:relative;flex:none;display:flex;flex-direction:column;gap:10px;padding:0 22px calc(20px + var(--tp-safe-b));margin-top:-64px}',
    '.tp-badge{align-self:flex-start;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:999px;background:var(--tp-accent);color:var(--tp-on)}',
    '.tp-cover-title{font-size:27px;font-weight:700;line-height:1.28;letter-spacing:-.01em;text-wrap:balance}',
    '.tp-cover-tag{font-size:15px;line-height:1.55;color:var(--tp-sub);white-space:pre-wrap}',
    '.tp-root .tp-name-in{width:100%;height:46px;padding:0 14px;border-radius:12px;border:1.5px solid var(--tp-line);background:var(--tp-surface);color:var(--tp-ink);font:inherit;font-size:16px;-webkit-user-select:text;user-select:text}',
    '.tp-root .tp-start{height:54px;border-radius:16px;background:var(--tp-accent);color:var(--tp-on);font-weight:700;font-size:17px;margin-top:4px;transition:transform .1s}',
    '.tp-root .tp-start:active{transform:scale(.98)}',
    '.tp-cover-note{font-size:12px;color:var(--tp-sub);text-align:center}',
    /* 메신저 */
    '.tp-f-messenger{display:flex;flex-direction:column;background:var(--tp-soft)}',
    '.tp-msg-head{flex:none;display:flex;align-items:center;gap:11px;padding:calc(11px + var(--tp-safe-t)) 16px 11px;background:var(--tp-surface);border-bottom:1px solid var(--tp-line)}',
    '.tp-msg-head .tp-av{width:44px;height:44px;font-size:18px}',
    '.tp-msg-name{font-weight:700;font-size:16px;line-height:1.25}',
    '.tp-msg-stat{font-size:12px;color:var(--tp-sub);display:flex;align-items:center;gap:5px}',
    '.tp-msg-stat::before{content:"";width:7px;height:7px;border-radius:50%;background:#22B573}',
    '.tp-msg-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 10px;display:flex;flex-direction:column;gap:6px}',
    '.tp-row{display:flex;gap:8px;align-items:flex-end}',
    '.tp-row.tp-me{justify-content:flex-end}',
    '.tp-av-gap{flex:none;width:36px}',
    '.tp-bub{max-width:76%;padding:9px 13px;border-radius:18px;background:var(--tp-surface);white-space:pre-wrap;font-size:15.5px;line-height:1.5;box-shadow:0 1px 1px rgba(30,20,60,.05);animation:tp-pop .22s ease-out both}',
    '.tp-row.tp-them .tp-bub{border-bottom-left-radius:6px}',
    '.tp-row.tp-me .tp-bub{background:var(--tp-accent);color:var(--tp-on);border-bottom-right-radius:6px}',
    '.tp-sys{align-self:center;max-width:90%;margin:6px 0;padding:4px 12px;border-radius:999px;background:rgba(var(--tp-surface-rgb),.7);font-size:12.5px;line-height:1.5;color:var(--tp-sub);text-align:center;white-space:pre-wrap;animation:tp-fadein .4s both}',
    '.tp-dots{display:inline-flex;gap:4px;padding:6px 2px}',
    '.tp-dots i{width:6px;height:6px;border-radius:50%;background:var(--tp-sub);animation:tp-dot 1s infinite}',
    '.tp-dots i:nth-child(2){animation-delay:.15s}.tp-dots i:nth-child(3){animation-delay:.3s}',
    '.tp-msg-foot{flex:none;padding:10px 12px calc(10px + var(--tp-safe-b));background:var(--tp-surface);border-top:1px solid var(--tp-line)}',
    '.tp-fakein{display:flex;gap:8px;align-items:center}',
    '.tp-fakein span{flex:1;padding:9px 15px;border-radius:999px;background:var(--tp-bg);color:var(--tp-sub);font-size:14.5px}',
    '.tp-fakein b{flex:none;width:36px;height:36px;border-radius:50%;background:var(--tp-line);display:grid;place-items:center;color:var(--tp-surface);font-size:15px}',
    '.tp-asking .tp-fakein{display:none}',
    /* 잠금화면 알림 */
    '.tp-f-lock{display:flex;flex-direction:column}',
    '.tp-lock-wall{position:absolute;inset:0;overflow:hidden;background:linear-gradient(165deg,var(--tp-soft),var(--tp-bg) 70%)}',
    '.tp-lock-wall .tp-fade-img{filter:blur(18px) saturate(1.15);transform:scale(1.25)}',
    '.tp-lock-wall.tp-sharp .tp-fade-img{filter:none;transform:none;object-position:50% 50%}',
    '.tp-lock-wall::after{content:"";position:absolute;inset:0;background:rgba(var(--tp-bg-rgb),.42)}',
    '.tp-lock-top{position:relative;flex:none;text-align:center;padding:calc(34px + var(--tp-safe-t)) 16px 14px}',
    '.tp-lock-date{font-size:15px;font-weight:500}',
    '.tp-lock-time{font-size:74px;font-weight:700;line-height:1.08;letter-spacing:-.02em;font-variant-numeric:tabular-nums}',
    '.tp-lock-list{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:6px 12px 12px;display:flex;flex-direction:column;gap:8px}',
    '.tp-noti{display:flex;gap:10px;align-items:flex-start;padding:11px 13px;border-radius:18px;background:rgba(var(--tp-surface-rgb),.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 2px 10px rgba(30,20,60,.08);animation:tp-drop .36s cubic-bezier(.2,.9,.3,1.2) both}',
    '.tp-noti-main{flex:1;min-width:0}',
    '.tp-noti-h{display:flex;justify-content:space-between;gap:8px;font-size:13px;line-height:1.4}',
    '.tp-noti-h b{font-weight:700}.tp-noti-h span{color:var(--tp-sub)}',
    '.tp-noti-t{font-size:15px;line-height:1.48;white-space:pre-wrap}',
    '.tp-lock-reply{align-self:flex-end;max-width:80%;padding:8px 14px;border-radius:17px 17px 6px 17px;background:var(--tp-accent);color:var(--tp-on);font-size:14.5px;line-height:1.45;white-space:pre-wrap;animation:tp-pop .22s both}',
    '.tp-lock-n{align-self:center;max-width:90%;padding:3px 12px;border-radius:999px;background:rgba(var(--tp-surface-rgb),.62);font-size:12.5px;color:var(--tp-sub);text-align:center;white-space:pre-wrap;animation:tp-fadein .4s both}',
    '.tp-lock-foot{position:relative;flex:none;padding:6px 12px calc(14px + var(--tp-safe-b))}',
    '.tp-lock-foot .tp-choice{background:rgba(var(--tp-surface-rgb),.94)}',
    /* 전화 */
    '.tp-f-call{background:linear-gradient(170deg,var(--tp-soft),var(--tp-bg))}',
    '.tp-call-bg{position:absolute;inset:0;overflow:hidden}',
    '.tp-call-initial{position:absolute;inset:0;display:grid;place-items:center;font-size:130px;font-weight:700;color:var(--tp-accent);opacity:.3;padding-bottom:30%}',
    '.tp-call-top{position:absolute;top:0;left:0;right:0;padding:calc(20px + var(--tp-safe-t)) 18px 54px;text-align:center;background:linear-gradient(to bottom,rgba(var(--tp-bg-rgb),.92) 30%,rgba(var(--tp-bg-rgb),0))}',
    '.tp-call-name{font-size:22px;font-weight:700;line-height:1.3}',
    '.tp-call-stat{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;color:var(--tp-sub);font-variant-numeric:tabular-nums}',
    '.tp-wave{display:inline-flex;gap:3px;height:14px;align-items:center}',
    '.tp-wave i{width:3px;height:4px;border-radius:2px;background:var(--tp-accent)}',
    '.tp-talk .tp-wave i{animation:tp-wave .7s ease-in-out infinite}',
    '.tp-wave i:nth-child(2){animation-delay:.12s}.tp-wave i:nth-child(3){animation-delay:.24s}.tp-wave i:nth-child(4){animation-delay:.36s}',
    '.tp-call-sheet{position:absolute;left:10px;right:10px;bottom:calc(10px + var(--tp-safe-b));max-height:56%;display:flex;flex-direction:column;gap:10px;padding:14px 16px 16px;border-radius:22px;background:rgba(var(--tp-surface-rgb),.92);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:var(--tp-shadow)}',
    '.tp-call-log{min-height:64px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:9px}',
    '.tp-cap{font-size:16px;line-height:1.5;white-space:pre-wrap;transition:opacity .3s;animation:tp-fadein .3s both}',
    '.tp-cap.tp-old{opacity:.42}',
    '.tp-cap b{display:block;font-size:12px;font-weight:700;color:var(--tp-accent-ink)}',
    '.tp-cap.tp-u b{color:var(--tp-sub)}',
    '.tp-cap.tp-n{font-size:13.5px;color:var(--tp-sub)}',
    '.tp-call-ring{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;background:linear-gradient(170deg,var(--tp-soft),var(--tp-bg));transition:opacity .3s}',
    '.tp-call-ring.tp-bye{opacity:0;pointer-events:none}',
    '.tp-ring-av{width:136px;height:136px;margin-bottom:10px;border-radius:50%;animation:tp-ring 1.6s ease-out infinite}',
    '.tp-ring-av .tp-av{width:100%;height:100%;font-size:54px}',
    '.tp-ring-name{font-size:24px;font-weight:700}',
    '.tp-ring-sub{font-size:14.5px;color:var(--tp-sub);margin-bottom:34px}',
    '.tp-root .tp-ring-btn{width:74px;height:74px;border-radius:50%;background:#1FAE6C;color:#fff;display:grid;place-items:center;box-shadow:0 8px 22px rgba(31,174,108,.4);animation:tp-bob 1.1s ease-in-out infinite}',
    '.tp-ring-btn svg{width:32px;height:32px}',
    '.tp-ring-hint{font-size:13px;color:var(--tp-sub);margin-top:6px}',
    /* 편지 */
    '.tp-let-scroll{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;padding:calc(18px + var(--tp-safe-t)) 16px calc(28px + var(--tp-safe-b));display:flex;flex-direction:column;gap:14px}',
    '.tp-let-from{display:flex;align-items:center;gap:12px}',
    '.tp-stamp{flex:none;width:58px;height:70px;padding:4px;background:var(--tp-surface);border:2px dashed var(--tp-line);border-radius:4px;transform:rotate(-3deg)}',
    '.tp-stamp .tp-av{width:100%;height:100%;border-radius:2px;font-size:22px}',
    '.tp-let-fromtext small{display:block;font-size:12px;color:var(--tp-sub)}',
    '.tp-let-fromtext b{font-size:16px}',
    '.tp-paper{padding:22px 20px 30px;border-radius:6px;background-color:var(--tp-paper);background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 35px,var(--tp-rule) 35px,var(--tp-rule) 36px);background-position:0 21px;color:var(--tp-paper-ink);font-family:var(--tp-hand);font-size:25px;line-height:36px;box-shadow:var(--tp-shadow)}',
    '.tp-paper p{white-space:pre-wrap;animation:tp-ink .8s both}',
    '.tp-let-n{padding:0 12px;font-size:13.5px;line-height:1.6;color:var(--tp-sub);text-align:center;white-space:pre-wrap;animation:tp-fadein .5s both}',
    '.tp-memo{align-self:flex-end;max-width:84%;padding:10px 14px;border-radius:4px 14px 14px 4px;border-left:3px solid var(--tp-accent);background:var(--tp-soft);font-size:15px;line-height:1.5;white-space:pre-wrap;animation:tp-pop .25s both}',
    '.tp-memo small{display:block;font-size:11.5px;color:var(--tp-sub)}',
    /* 소설 */
    '.tp-f-novel{display:flex;flex-direction:column;background:var(--tp-surface)}',
    '.tp-nov-ill{position:relative;flex:none;height:34%;overflow:hidden;background:var(--tp-soft)}',
    '.tp-nov-ill::after{content:"";position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(to top,rgba(var(--tp-surface-rgb),1),rgba(var(--tp-surface-rgb),0))}',
    '.tp-nov-ill.tp-noimg{display:none}',
    '.tp-nov-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 24px calc(40px + var(--tp-safe-b))}',
    '.tp-nov-ill.tp-noimg + .tp-nov-scroll{padding-top:calc(24px + var(--tp-safe-t))}',
    '.tp-nov-title{margin:8px 0 16px;font-family:var(--tp-serif);font-size:12.5px;letter-spacing:.18em;color:var(--tp-sub);text-align:center}',
    '.tp-nov-scroll p{margin-bottom:.6em;font-family:var(--tp-serif);font-size:17px;line-height:1.95;text-indent:1em;white-space:pre-wrap;animation:tp-ink .7s both}',
    '.tp-nov-scroll p.tp-q{text-indent:0}',
    '.tp-nov-scroll p.tp-uq{color:var(--tp-accent-ink)}',
    '.tp-nov-break{margin:14px 0;text-align:center;color:var(--tp-sub);letter-spacing:.7em;font-size:13px}',
    '.tp-nov-ask{margin-top:18px}',
    /* 대화창 */
    '.tp-f-vn{background:linear-gradient(180deg,var(--tp-soft),var(--tp-bg))}',
    '.tp-vn-bg{position:absolute;inset:0;overflow:hidden}',
    '.tp-vn-bg .tp-fade-img{object-position:50% 50%}',
    '.tp-vn-char{position:absolute;inset:0;overflow:hidden}',
    '.tp-vn-char.tp-stand{top:6%;bottom:calc(96px + var(--tp-safe-b))}',
    '.tp-vn-char.tp-stand .tp-fade-img{object-fit:contain;object-position:50% 100%}',
    '.tp-vn-box{position:absolute;left:10px;right:10px;bottom:calc(12px + var(--tp-safe-b));min-height:128px;padding:26px 18px 30px;border-radius:20px;background:rgba(var(--tp-surface-rgb),.93);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:var(--tp-shadow)}',
    '.tp-vn-name{position:absolute;top:-14px;left:16px;padding:3px 14px;border-radius:999px;background:var(--tp-accent);color:var(--tp-on);font-weight:700;font-size:14px;line-height:1.6}',
    '.tp-vn-name.tp-u{background:var(--tp-ink);color:var(--tp-bg)}',
    '.tp-vn-name:empty{display:none}',
    '.tp-vn-text{min-height:3.2em;font-size:16.5px;line-height:1.6;white-space:pre-wrap}',
    '.tp-vn-text.tp-n{color:var(--tp-sub)}',
    '.tp-vn-next{position:absolute;right:16px;bottom:9px;font-size:12px;font-weight:700;color:var(--tp-accent-ink);opacity:0;transition:opacity .2s}',
    '.tp-wait .tp-vn-next{opacity:1;animation:tp-bob 1s ease-in-out infinite}',
    '.tp-vn-ask{position:absolute;left:14px;right:14px;bottom:calc(16px + var(--tp-safe-b))}',
    '.tp-vn-ask .tp-choice{text-align:center;background:rgba(var(--tp-surface-rgb),.95);box-shadow:var(--tp-shadow)}',
    '.tp-vn-ask .tp-choices-title{text-align:center;color:var(--tp-ink);background:rgba(var(--tp-surface-rgb),.8);align-self:center;padding:2px 12px;border-radius:999px}',
    /* 끝: 이어서 하기 */
    '.tp-ended .tp-stage{filter:blur(5px) saturate(.9);transform:scale(1.03);pointer-events:none}',
    '.tp-cta{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(to top,rgba(var(--tp-bg-rgb),.98) 0,rgba(var(--tp-bg-rgb),.94) 34%,rgba(var(--tp-bg-rgb),.35) 72%,rgba(var(--tp-bg-rgb),.1));animation:tp-fadein .7s both}',
    '.tp-cta-in{display:flex;flex-direction:column;gap:12px;padding:20px 20px calc(18px + var(--tp-safe-b));animation:tp-rise .6s .15s both}',
    '.tp-cta-kicker{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;color:var(--tp-sub)}',
    '.tp-cta-kicker .tp-av{width:40px;height:40px}',
    '.tp-cta-hook{font-family:var(--tp-serif);font-size:25px;font-weight:700;line-height:1.42;letter-spacing:-.01em;text-wrap:balance;white-space:pre-wrap}',
    '.tp-root .tp-cta-btn{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:8px;height:58px;margin-top:6px;border-radius:18px;background:var(--tp-accent);color:var(--tp-on);font-weight:700;font-size:18px;text-decoration:none;box-shadow:0 10px 26px rgba(0,0,0,.16)}',
    '.tp-cta-btn::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.42),transparent);animation:tp-shine 2.6s ease-in-out 1s infinite}',
    '.tp-cta-btn.tp-off{background:var(--tp-line);color:var(--tp-sub);box-shadow:none}.tp-cta-btn.tp-off::after{display:none}',
    '.tp-cta-sub{font-size:12.5px;color:var(--tp-sub);text-align:center;white-space:pre-wrap}',
    '.tp-root .tp-cta-again{align-self:center;padding:8px 14px;font-size:13.5px;color:var(--tp-sub);text-decoration:underline;text-underline-offset:3px}',
    '.tp-hint{position:absolute;left:50%;top:calc(14px + var(--tp-safe-t));transform:translateX(-50%);z-index:5;padding:5px 14px;border-radius:999px;background:rgba(var(--tp-surface-rgb),.9);font-size:12.5px;color:var(--tp-sub);white-space:nowrap;pointer-events:none;animation:tp-fadein .5s .6s both}',
    /* 움직임 */
    '@keyframes tp-pop{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes tp-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    '@keyframes tp-drop{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes tp-fadein{from{opacity:0}to{opacity:1}}',
    '@keyframes tp-ink{from{opacity:0;filter:blur(3px)}to{opacity:1;filter:none}}',
    '@keyframes tp-dot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-4px);opacity:1}}',
    '@keyframes tp-wave{0%,100%{height:4px}50%{height:14px}}',
    '@keyframes tp-ring{0%{box-shadow:0 0 0 0 rgba(31,174,108,.45)}100%{box-shadow:0 0 0 30px rgba(31,174,108,0)}}',
    '@keyframes tp-bob{0%,100%{transform:none}50%{transform:translateY(-4px)}}',
    '@keyframes tp-shine{0%{left:-40%}45%,100%{left:120%}}',
    '@media(prefers-reduced-motion:reduce){.tp-root *,.tp-root *::before,.tp-root *::after{animation:none!important;transition:none!important}}'
  ].join('\n');

  /* ---------- 작은 도구 ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function rgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return [232, 69, 124];
    var n = parseInt(m[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(a, b, t) {
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] * (1 - t) + b[i] * t); }).join(',') + ')';
  }
  function lum(c) {
    var v = c.map(function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
  }
  function ensureAssets() {
    if (!document.getElementById('tp-style')) {
      var st = document.createElement('style');
      st.id = 'tp-style';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    if (!document.getElementById('tp-fonts')) {
      var lk = document.createElement('link');
      lk.id = 'tp-fonts';
      lk.rel = 'stylesheet';
      lk.href = FONT_URL;
      document.head.appendChild(lk);
    }
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    return /^https?:\/\/[^\s]+$/i.test(u) ? u : '';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- 붙이기 ---------- */
  function mount(host, data, opts) {
    opts = opts || {};
    data = data || {};
    var speed = opts.speed || window.__TP_SPEED__ || 1;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
    ensureAssets();

    var dark = data.theme && data.theme.tone === 'dark';
    var root = el('div', 'tp-root ' + (dark ? 'tp-dark' : 'tp-light'));
    root.tabIndex = -1;
    (function theme() {
      var a = rgb(data.theme && data.theme.accent);
      var bg = dark ? [22, 21, 29] : [246, 245, 250];
      root.style.setProperty('--tp-accent', 'rgb(' + a.join(',') + ')');
      root.style.setProperty('--tp-on', lum(a) > .55 ? '#23222E' : '#FFFFFF');
      root.style.setProperty('--tp-soft', mix(a, bg, dark ? .78 : .87));
      root.style.setProperty('--tp-accent-ink', dark ? mix(a, [255, 255, 255], .35) : mix(a, [20, 10, 30], lum(a) > .3 ? .42 : .15));
    })();
    host.textContent = '';
    host.appendChild(root);

    var scenes = data.scenes || [];
    var order = scenes.map(function (s) { return s.id; });
    var sceneMap = {}; scenes.forEach(function (s) { sceneMap[s.id] = s; });
    var exprMap = {}; (data.exprs || []).forEach(function (x) { exprMap[x.id] = x; });
    var bgMap = {}; (data.bgs || []).forEach(function (x) { bgMap[x.id] = x; });
    var charName = data.charName || '';
    var userName = data.userName || '당신';
    var curExpr = null;
    var run = null;
    var destroyed = false;

    function fill(t) {
      return String(t == null ? '' : t)
        .replace(/\{\{\s*user\s*\}\}|\{user\}|Ⓤ/gi, userName)
        .replace(/\{\{\s*char\s*\}\}|\{char\}|Ⓒ/gi, charName);
    }
    function exprSrc(id) {
      var x = exprMap[id] || exprMap[curExpr] || (data.exprs || [])[0];
      return x && x.src || '';
    }
    function avatar(id) {
      var a = el('div', 'tp-av');
      var src = exprSrc(id);
      if (src) { var im = new Image(); im.alt = ''; im.draggable = false; im.src = src; a.appendChild(im); }
      else a.textContent = Array.from(charName || '?')[0] || '?';
      return a;
    }
    function setAvatar(a, id) {
      var fresh = avatar(id);
      a.textContent = '';
      while (fresh.firstChild) a.appendChild(fresh.firstChild);
    }
    function fader(box) {
      var cur = null, curSrc = null;
      return {
        set: function (src) {
          src = src || '';
          if (src === curSrc) return;
          curSrc = src;
          var old = cur;
          if (!src) { cur = null; box.classList.add('tp-noimg'); if (old) { old.classList.remove('tp-on'); setTimeout(function () { old.remove(); }, 450); } return; }
          box.classList.remove('tp-noimg');
          var im = new Image();
          im.alt = ''; im.draggable = false; im.className = 'tp-fade-img';
          box.insertBefore(im, box.firstChild ? (old ? old.nextSibling : box.firstChild) : null);
          cur = im;
          var shown = false;
          var show = function () {
            if (shown) return; shown = true;
            requestAnimationFrame(function () { im.classList.add('tp-on'); });
            if (old) { old.classList.remove('tp-on'); setTimeout(function () { old.remove(); }, 460); }
          };
          im.onload = show; im.onerror = show;
          im.src = src;
          if (im.complete) show();
        }
      };
    }
    function toBottom(sc) {
      requestAnimationFrame(function () {
        try { sc.scrollTo({ top: sc.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { sc.scrollTop = sc.scrollHeight; }
      });
    }

    /* ----- 기다리기: 다시 시작하면 걸려 있던 것을 모두 끊는다 ----- */
    function track(r, fn) {
      r.pending.push(fn);
      return function () { var i = r.pending.indexOf(fn); if (i >= 0) r.pending.splice(i, 1); };
    }
    function newRun() {
      if (run) { run.dead = true; run.tap = null; run.pending.slice().forEach(function (f) { try { f(); } catch (e) { } }); }
      run = { dead: false, pending: [], tap: null };
      return run;
    }
    function sleep(r, ms, skippable) {
      return new Promise(function (res, rej) {
        if (r.dead) return rej(CANCEL);
        var done = false;
        var off = track(r, fin);
        var t = setTimeout(fin, Math.max(0, ms * speed));
        function fin() {
          if (done) return; done = true;
          clearTimeout(t); off();
          if (r.tap === fin) r.tap = null;
          r.dead ? rej(CANCEL) : res();
        }
        if (skippable !== false) r.tap = fin;
      });
    }
    function waitTap(r) {
      return new Promise(function (res, rej) {
        if (r.dead) return rej(CANCEL);
        var done = false;
        var off = track(r, fin);
        function fin() {
          if (done) return; done = true;
          off();
          if (r.tap === fin) r.tap = null;
          r.dead ? rej(CANCEL) : res();
        }
        r.tap = fin;
      });
    }
    function typeInto(r, node, text, ms) {
      if (reduce || speed < .2) { node.textContent = text; return r.dead ? Promise.reject(CANCEL) : Promise.resolve(); }
      return new Promise(function (res, rej) {
        if (r.dead) return rej(CANCEL);
        var chars = Array.from(text), i = 0, done = false;
        var off = track(r, fin);
        var timer = setInterval(function () {
          i++;
          node.textContent = chars.slice(0, i).join('');
          if (i >= chars.length) fin();
        }, Math.max(8, ms * speed));
        function fin() {
          if (done) return; done = true;
          clearInterval(timer); off();
          if (r.tap === fin) r.tap = null;
          node.textContent = text;
          r.dead ? rej(CANCEL) : res();
        }
        r.tap = fin;
      });
    }
    function ask(r, box, labels, title) {
      return new Promise(function (res, rej) {
        if (r.dead) return rej(CANCEL);
        var wrap = el('div', 'tp-choices');
        if (title) wrap.appendChild(el('div', 'tp-choices-title', title));
        var done = false;
        var off = track(r, function () { fin(-1); });
        labels.forEach(function (t, i) {
          var b = el('button', 'tp-choice', t);
          b.type = 'button';
          b.style.animationDelay = (i * 70) + 'ms';
          b.addEventListener('click', function () { fin(i); });
          wrap.appendChild(b);
        });
        box.appendChild(wrap);
        box.classList.add('tp-asking');
        function fin(i) {
          if (done) return; done = true;
          off();
          box.classList.remove('tp-asking');
          wrap.remove();
          (r.dead || i < 0) ? rej(CANCEL) : res(i);
        }
      });
    }
    function readTime(text) { return 520 + Math.min(Array.from(text).length, 90) * 52; }

    root.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('button,a,input,.tp-choices')) return;
      if (run && run.tap) run.tap();
    });
    root.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('button,a,input')) return;
      if ((e.key === 'Enter' || e.key === ' ') && run && run.tap) { e.preventDefault(); run.tap(); }
    });

    /* ---------- 연출 6종 ---------- */
    var FORMATS = {};

    FORMATS.messenger = function (stage, r) {
      var head = el('div', 'tp-msg-head');
      var hav = avatar(curExpr);
      var hname = el('div');
      hname.appendChild(el('div', 'tp-msg-name', charName));
      hname.appendChild(el('div', 'tp-msg-stat', '지금 활동 중'));
      head.appendChild(hav); head.appendChild(hname);
      var body = el('div', 'tp-msg-body');
      var foot = el('div', 'tp-msg-foot');
      var fake = el('div', 'tp-fakein');
      fake.appendChild(el('span', null, '메시지 입력'));
      fake.appendChild(el('b', null, '↑'));
      foot.appendChild(fake);
      stage.appendChild(head); stage.appendChild(body); stage.appendChild(foot);
      var lastWho = null, lastExpr = null;

      function themRow() {
        var row = el('div', 'tp-row tp-them');
        if (lastWho !== 'c' || lastExpr !== curExpr) row.appendChild(avatar(curExpr));
        else row.appendChild(el('div', 'tp-av-gap'));
        lastWho = 'c'; lastExpr = curExpr;
        return row;
      }
      function typing() {
        var row = themRow();
        var b = el('div', 'tp-bub');
        var d = el('span', 'tp-dots'); d.appendChild(el('i')); d.appendChild(el('i')); d.appendChild(el('i'));
        b.appendChild(d); row.appendChild(b); body.appendChild(row); toBottom(body);
        return { row: row, bub: b };
      }
      return {
        expr: function () { setAvatar(hav, curExpr); },
        line: async function (who, text) {
          if (who === 'c') {
            var t = typing();
            await sleep(r, 420 + Math.min(Array.from(text).length, 40) * 34);
            t.bub.textContent = text;
            toBottom(body);
            await sleep(r, readTime(text) * .75);
          } else if (who === 'u') {
            var row = el('div', 'tp-row tp-me');
            row.appendChild(el('div', 'tp-bub', text));
            body.appendChild(row); lastWho = 'u'; toBottom(body);
            await sleep(r, 620);
          } else {
            body.appendChild(el('div', 'tp-sys', text)); lastWho = 'n'; toBottom(body);
            await sleep(r, readTime(text) * .8);
          }
        },
        choose: function (labels) { toBottom(body); return ask(r, foot, labels, '답장 고르기'); },
        cliff: async function () { typing(); await sleep(r, 1900, false); }
      };
    };

    FORMATS.lock = function (stage, r) {
      var wall = el('div', 'tp-lock-wall');
      var wf = fader(wall);
      var top = el('div', 'tp-lock-top');
      var dateEl = el('div', 'tp-lock-date');
      var timeEl = el('div', 'tp-lock-time');
      top.appendChild(dateEl); top.appendChild(timeEl);
      var list = el('div', 'tp-lock-list');
      var foot = el('div', 'tp-lock-foot');
      stage.appendChild(wall); stage.appendChild(top); stage.appendChild(list); stage.appendChild(foot);
      var bgSrc = '';
      function paintWall() { wall.classList.toggle('tp-sharp', !!bgSrc); wf.set(bgSrc || exprSrc(curExpr)); }
      return {
        scene: function (sc) {
          var d = new Date();
          var days = ['일', '월', '화', '수', '목', '금', '토'];
          dateEl.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + days[d.getDay()] + '요일';
          timeEl.textContent = (sc.clock && String(sc.clock).trim()) || (d.getHours() + ':' + pad2(d.getMinutes()));
        },
        bg: function (src) { bgSrc = src; paintWall(); },
        expr: function () { if (!bgSrc) paintWall(); },
        line: async function (who, text) {
          if (who === 'c') {
            await sleep(r, 700);
            var n = el('div', 'tp-noti');
            n.appendChild(avatar(curExpr));
            var m = el('div', 'tp-noti-main');
            var h = el('div', 'tp-noti-h'); h.appendChild(el('b', null, charName)); h.appendChild(el('span', null, '지금'));
            m.appendChild(h); m.appendChild(el('div', 'tp-noti-t', text));
            n.appendChild(m); list.appendChild(n); toBottom(list);
            await sleep(r, readTime(text));
          } else if (who === 'u') {
            list.appendChild(el('div', 'tp-lock-reply', text)); toBottom(list);
            await sleep(r, 650);
          } else {
            list.appendChild(el('div', 'tp-lock-n', text)); toBottom(list);
            await sleep(r, readTime(text) * .8);
          }
        },
        choose: function (labels) { toBottom(list); return ask(r, foot, labels, '알림에 답장하기'); },
        cliff: async function () { await sleep(r, 1300, false); }
      };
    };

    FORMATS.call = function (stage, r) {
      var bgBox = el('div', 'tp-call-bg');
      var initial = el('div', 'tp-call-initial', Array.from(charName || '?')[0] || '?');
      bgBox.appendChild(initial);
      var bf = fader(bgBox);
      var top = el('div', 'tp-call-top');
      top.appendChild(el('div', 'tp-call-name', charName));
      var stat = el('div', 'tp-call-stat');
      var statText = el('span', null, '통화 중 00:00');
      var wave = el('span', 'tp-wave'); for (var i = 0; i < 4; i++) wave.appendChild(el('i'));
      stat.appendChild(statText); stat.appendChild(wave); top.appendChild(stat);
      var sheet = el('div', 'tp-call-sheet');
      var log = el('div', 'tp-call-log');
      var askBox = el('div');
      sheet.appendChild(log); sheet.appendChild(askBox);
      stage.appendChild(bgBox); stage.appendChild(top); stage.appendChild(sheet);
      var started = false, t0 = 0, timer = null;
      function paint() { var s = exprSrc(curExpr); initial.style.display = s ? 'none' : ''; bf.set(s); }
      function cap(cls, who, text) {
        Array.prototype.forEach.call(log.children, function (c) { c.classList.add('tp-old'); });
        var c = el('div', 'tp-cap ' + cls);
        if (who) c.appendChild(el('b', null, who));
        var s = el('span', null, text == null ? '' : text);
        c.appendChild(s); log.appendChild(c); toBottom(log);
        return s;
      }
      return {
        enter: async function () {
          paint();
          var ring = el('div', 'tp-call-ring');
          var rav = el('div', 'tp-ring-av'); rav.appendChild(avatar(curExpr));
          ring.appendChild(rav);
          ring.appendChild(el('div', 'tp-ring-name', charName));
          ring.appendChild(el('div', 'tp-ring-sub', '전화가 오고 있어요'));
          var btn = el('button', 'tp-ring-btn'); btn.type = 'button'; btn.setAttribute('aria-label', '전화 받기');
          btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z"/></svg>';
          ring.appendChild(btn);
          ring.appendChild(el('div', 'tp-ring-hint', '눌러서 받기'));
          stage.appendChild(ring);
          await new Promise(function (res, rej) {
            if (r.dead) return rej(CANCEL);
            var off = track(r, function () { rej(CANCEL); });
            btn.addEventListener('click', function () { off(); res(); });
          });
          ring.classList.add('tp-bye');
          setTimeout(function () { ring.remove(); }, 320);
          started = true; t0 = Date.now();
          timer = setInterval(function () {
            if (r.dead || !stage.isConnected) { clearInterval(timer); return; }
            var s = Math.floor((Date.now() - t0) / 1000);
            statText.textContent = '통화 중 ' + pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
          }, 500);
          await sleep(r, 500, false);
        },
        expr: function () { paint(); },
        line: async function (who, text) {
          if (who === 'c') {
            stage.classList.add('tp-talk');
            var s = cap('tp-c', charName, '');
            await typeInto(r, s, text, 42);
            stage.classList.remove('tp-talk');
            toBottom(log);
            await sleep(r, readTime(text) * .7);
          } else if (who === 'u') {
            cap('tp-u', userName, text);
            await sleep(r, 800);
          } else {
            cap('tp-n', '', text);
            await sleep(r, readTime(text) * .8);
          }
        },
        choose: function (labels) { return ask(r, askBox, labels, '뭐라고 말할까요?'); },
        cliff: async function () {
          stage.classList.add('tp-talk');
          cap('tp-c', charName, '…');
          await sleep(r, 1500, false);
          stage.classList.remove('tp-talk');
        }
      };
    };

    FORMATS.letter = function (stage, r) {
      var sc = el('div', 'tp-let-scroll');
      var from = el('div', 'tp-let-from');
      var stamp = el('div', 'tp-stamp'); var sav = avatar(curExpr); stamp.appendChild(sav);
      var ft = el('div', 'tp-let-fromtext'); ft.appendChild(el('small', null, '보낸 사람')); ft.appendChild(el('b', null, charName));
      from.appendChild(stamp); from.appendChild(ft);
      sc.appendChild(from);
      stage.appendChild(sc);
      var paper = null;
      return {
        expr: function () { setAvatar(sav, curExpr); },
        line: async function (who, text) {
          if (who === 'c') {
            if (!paper) { paper = el('div', 'tp-paper'); sc.appendChild(paper); }
            paper.appendChild(el('p', null, text)); toBottom(sc);
            await sleep(r, readTime(text) * 1.1);
          } else if (who === 'u') {
            paper = null;
            var m = el('div', 'tp-memo'); m.appendChild(el('small', null, '내 답장')); m.appendChild(el('span', null, text));
            sc.appendChild(m); toBottom(sc);
            await sleep(r, 800);
          } else {
            paper = null;
            sc.appendChild(el('div', 'tp-let-n', text)); toBottom(sc);
            await sleep(r, readTime(text) * .9);
          }
        },
        choose: function (labels) {
          paper = null;
          var box = el('div'); sc.appendChild(box); toBottom(sc);
          return ask(r, box, labels, '답장 쓰기').then(function (i) { box.remove(); return i; });
        },
        cliff: async function () { await sleep(r, 1200, false); }
      };
    };

    FORMATS.novel = function (stage, r) {
      var ill = el('div', 'tp-nov-ill');
      var f = fader(ill);
      var sc = el('div', 'tp-nov-scroll');
      sc.appendChild(el('div', 'tp-nov-title', data.title || ''));
      stage.appendChild(ill); stage.appendChild(sc);
      var count = 0;
      function quote(t) { return /^["“”'‘「『]/.test(t) ? t : '“' + t + '”'; }
      return {
        scene: function () { if (count) sc.appendChild(el('div', 'tp-nov-break', '···')); },
        expr: function () { f.set(exprSrc(curExpr)); },
        line: async function (who, text) {
          var p = el('p', who === 'n' ? '' : (who === 'u' ? 'tp-q tp-uq' : 'tp-q'), who === 'n' ? text : quote(text));
          sc.appendChild(p); count++; toBottom(sc);
          await sleep(r, readTime(text) * 1.15);
        },
        choose: function (labels) {
          var box = el('div', 'tp-nov-ask'); sc.appendChild(box); toBottom(sc);
          return ask(r, box, labels, '어떻게 할까요?').then(function (i) { box.remove(); return i; });
        },
        cliff: async function () { await sleep(r, 1200, false); }
      };
    };

    FORMATS.vn = function (stage, r) {
      var bgBox = el('div', 'tp-vn-bg'); var bf = fader(bgBox);
      var chBox = el('div', 'tp-vn-char'); var cf = fader(chBox);
      var box = el('div', 'tp-vn-box');
      var name = el('div', 'tp-vn-name');
      var text = el('div', 'tp-vn-text');
      var next = el('div', 'tp-vn-next', '▼ 눌러서 넘기기');
      box.appendChild(name); box.appendChild(text); box.appendChild(next);
      var askBox = el('div', 'tp-vn-ask');
      var vnBg = '';
      stage.appendChild(bgBox); stage.appendChild(chBox); stage.appendChild(box); stage.appendChild(askBox);
      return {
        /* 배경이 있고 캐릭터 그림이 투명 배경이면 배경 위에 세워 놓고, 아니면 그림을 화면 가득 채웁니다 */
        bg: function (src) { vnBg = src; },
        expr: function () {
          var x = exprMap[curExpr] || (data.exprs || [])[0];
          var stand = !!vnBg && !!(x && x.alpha);
          bf.set(stand ? vnBg : (x && x.src ? '' : vnBg));
          chBox.classList.toggle('tp-stand', stand);
          cf.set(exprSrc(curExpr));
        },
        line: async function (who, t) {
          name.className = 'tp-vn-name' + (who === 'u' ? ' tp-u' : '');
          name.textContent = who === 'c' ? charName : who === 'u' ? userName : '';
          text.className = 'tp-vn-text' + (who === 'n' ? ' tp-n' : '');
          text.textContent = '';
          box.classList.remove('tp-wait');
          await typeInto(r, text, t, 26);
          box.classList.add('tp-wait');
          await waitTap(r);
          box.classList.remove('tp-wait');
        },
        choose: function (labels) {
          box.style.visibility = 'hidden';
          return ask(r, askBox, labels, '').then(function (i) { box.style.visibility = ''; return i; });
        },
        cliff: async function () {
          name.className = 'tp-vn-name'; name.textContent = charName;
          text.className = 'tp-vn-text'; text.textContent = '';
          await typeInto(r, text, '…', 320);
          await sleep(r, 700, false);
        }
      };
    };

    /* ---------- 시작 화면 ---------- */
    function cover(r) {
      return new Promise(function (res, rej) {
        if (r.dead) return rej(CANCEL);
        var c = el('div', 'tp-cover');
        var imgBox = el('div', 'tp-cover-img');
        var src = exprSrc(data.cover);
        if (src) fader(imgBox).set(src);
        else imgBox.appendChild(el('div', 'tp-cover-initial', Array.from(charName || data.title || '?')[0] || '?'));
        var body = el('div', 'tp-cover-body');
        body.appendChild(el('div', 'tp-badge', '3분 맛보기'));
        body.appendChild(el('h1', 'tp-cover-title', data.title || '제목 없는 작품'));
        if (data.tagline) body.appendChild(el('div', 'tp-cover-tag', fill(data.tagline)));
        var nameIn = null;
        if (data.askName) {
          nameIn = el('input', 'tp-name-in');
          nameIn.type = 'text'; nameIn.maxLength = 12; nameIn.id = 'tp-name';
          nameIn.placeholder = '불릴 이름 (비워 두면 ' + (data.userName || '당신') + ')';
          nameIn.setAttribute('aria-label', '이야기 속에서 불릴 이름');
          body.appendChild(nameIn);
        }
        var btn = el('button', 'tp-start', data.startLabel || '맛보기 시작');
        btn.type = 'button';
        body.appendChild(btn);
        var min = data.estSec ? Math.max(1, Math.round(data.estSec / 60)) : 0;
        body.appendChild(el('div', 'tp-cover-note', '정해진 이야기로 진행돼요' + (min ? ' · 약 ' + min + '분' : '')));
        c.appendChild(imgBox); c.appendChild(body);
        root.appendChild(c);
        var off = track(r, function () { c.remove(); rej(CANCEL); });
        function go() {
          off();
          if (nameIn && nameIn.value.trim()) userName = nameIn.value.trim();
          c.classList.add('tp-bye');
          setTimeout(function () { c.remove(); }, 380);
          try { root.focus({ preventScroll: true }); } catch (e) { }
          res();
        }
        btn.addEventListener('click', go);
        if (nameIn) nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      });
    }

    /* ---------- 끝 화면 ---------- */
    function ending() {
      var cta = data.cta || {};
      root.classList.add('tp-ended');
      var o = el('div', 'tp-cta');
      var inner = el('div', 'tp-cta-in');
      var k = el('div', 'tp-cta-kicker');
      k.appendChild(avatar(curExpr));
      k.appendChild(el('span', null, '맛보기는 여기까지'));
      inner.appendChild(k);
      inner.appendChild(el('div', 'tp-cta-hook', fill(cta.hook || '이다음 이야기가 궁금하다면')));
      var url = safeUrl(data.crackUrl);
      var a = el('a', 'tp-cta-btn' + (url ? '' : ' tp-off'), url ? (cta.label || '이어서 하기') : '크랙 링크를 넣으면 버튼이 켜져요');
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('span', null, '→')); }
      inner.appendChild(a);
      if (cta.sub) inner.appendChild(el('div', 'tp-cta-sub', fill(cta.sub)));
      var again = el('button', 'tp-cta-again', '처음부터 다시 보기');
      again.type = 'button';
      again.addEventListener('click', function () { play(null, false); });
      inner.appendChild(again);
      o.appendChild(inner);
      root.appendChild(o);
      if (opts.onEnd) try { opts.onEnd(); } catch (e) { }
    }

    /* ---------- 진행 ---------- */
    async function play(startId, skipCover) {
      var r = newRun();
      root.classList.remove('tp-ended');
      Array.prototype.slice.call(root.children).forEach(function (c) { c.remove(); });
      userName = data.userName || '당신';
      curExpr = (data.exprs && data.exprs[0] && data.exprs[0].id) || null;
      try {
        if (!skipCover) await cover(r);
        var sid = startId && sceneMap[startId] ? startId : order[0];
        var fmt = null, curFormat = null, stage = null, guard = 0, hinted = false;

        var showLine = async function (ln) {
          if (ln.expr && exprMap[ln.expr] && ln.expr !== curExpr) { curExpr = ln.expr; if (fmt.expr) fmt.expr(); }
          var t = fill(ln.text).trim();
          if (!t) return;
          await fmt.line(ln.who === 'u' ? 'u' : ln.who === 'n' ? 'n' : 'c', t);
        };

        while (sid && guard++ < 300) {
          var sc = sceneMap[sid];
          if (!sc) break;
          var f = FORMATS[sc.format] ? sc.format : 'messenger';
          if (sc.expr && exprMap[sc.expr]) curExpr = sc.expr;
          var fresh = !fmt || f !== curFormat;
          if (fresh) {
            if (stage) {
              var oldStage = stage;
              oldStage.classList.remove('tp-in');
              await sleep(r, 270, false);
              oldStage.remove();
            }
            stage = el('div', 'tp-stage tp-f-' + f);
            root.appendChild(stage);
            fmt = FORMATS[f](stage, r);
            curFormat = f;
            (function (s) { requestAnimationFrame(function () { s.classList.add('tp-in'); }); })(stage);
          }
          if (fmt.scene) fmt.scene(sc);
          if (fmt.bg) fmt.bg(sc.bg && bgMap[sc.bg] ? bgMap[sc.bg].src : '');
          if (fmt.expr) fmt.expr();
          if (fresh && fmt.enter) await fmt.enter(sc);
          if (f === 'vn' && !hinted) {
            hinted = true;
            var hint = el('div', 'tp-hint', '화면을 누르면 다음으로 넘어가요');
            stage.appendChild(hint);
            setTimeout(function () { hint.remove(); }, 4200);
          }

          var lines = sc.lines || [];
          for (var i = 0; i < lines.length; i++) await showLine(lines[i]);

          var end = sc.end || {};
          var nxt = '';
          var choices = (end.choices || []).filter(function (c) { return c && String(c.text || '').trim(); });
          if (end.type === 'choice' && choices.length) {
            var pick = await fmt.choose(choices.map(function (c) { return fill(c.text); }));
            var ch = choices[pick];
            if (ch.say !== false) await showLine({ who: 'u', text: ch.text });
            var cl = ch.lines || [];
            for (var j = 0; j < cl.length; j++) await showLine(cl[j]);
            nxt = ch.next || '';
          } else if (end.type === 'cta') {
            nxt = '@cta';
          } else {
            nxt = end.next || '';
          }
          if (nxt === '' || (nxt !== '@cta' && !sceneMap[nxt])) {
            var idx = order.indexOf(sid);
            nxt = idx + 1 < order.length ? order[idx + 1] : '@cta';
          }
          if (nxt === '@cta') break;
          sid = nxt;
        }

        if (fmt && (data.cta || {}).cliff !== 'cut' && fmt.cliff) await fmt.cliff();
        else await sleep(r, 800, false);
        ending();
      } catch (e) {
        if (e !== CANCEL) throw e;
      }
    }

    play(opts.startScene || null, !!opts.skipCover);

    return {
      restart: function (sceneId, skipCover) { if (!destroyed) play(sceneId || null, !!skipCover); },
      destroy: function () { destroyed = true; newRun().dead = true; host.textContent = ''; }
    };
  }

  return { mount: mount, version: 1 };
}

window.TastePlayer = tastePlayerFactory();
