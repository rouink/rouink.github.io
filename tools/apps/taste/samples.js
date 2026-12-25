/* 예시 작품 3개와 예시용 그림.
   그림은 여기서 코드로 그린 임시 그림이고, 이야기와 인물도 제작기 시험용으로 새로 지은 것입니다. */
(function () {
  'use strict';

  function svgUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* 얼굴 표정: base 기본 / smile 웃음 / surprise 놀람 / shy 수줍음 / sad 시무룩 */
  function face(o, ex) {
    var ink = o.ink || '#2A2433', iris = o.eye, s = '';
    var L = 246, R = 354, Y = 402;
    function eye(x, dx) {
      if (ex === 'smile') return '<path d="M' + (x - 20) + ' ' + (Y + 4) + ' Q' + x + ' ' + (Y - 18) + ' ' + (x + 20) + ' ' + (Y + 4) + '" fill="none" stroke="' + ink + '" stroke-width="7" stroke-linecap="round"/>';
      var ry = ex === 'surprise' ? 25 : ex === 'sad' ? 17 : 21;
      var rx = ex === 'surprise' ? 19 : 17;
      var px = x + (dx || 0);
      var e = '<ellipse cx="' + x + '" cy="' + Y + '" rx="' + (rx + 4) + '" ry="' + (ry + 3) + '" fill="#fff"/>' +
        '<ellipse cx="' + px + '" cy="' + (Y + 1) + '" rx="' + (ex === 'surprise' ? 11 : rx - 2) + '" ry="' + (ex === 'surprise' ? 13 : ry - 1) + '" fill="' + iris + '"/>' +
        '<circle cx="' + px + '" cy="' + (Y + 2) + '" r="' + (ex === 'surprise' ? 5 : 8) + '" fill="' + ink + '"/>' +
        '<circle cx="' + (px - 5) + '" cy="' + (Y - 7) + '" r="4.5" fill="#fff"/>' +
        '<path d="M' + (x - rx - 6) + ' ' + (Y - ry + 4) + ' Q' + x + ' ' + (Y - ry - 12) + ' ' + (x + rx + 6) + ' ' + (Y - ry + 4) + '" fill="none" stroke="' + ink + '" stroke-width="6" stroke-linecap="round"/>';
      if (ex === 'sad') e += '<path d="M' + (x - rx - 6) + ' ' + (Y - 14) + ' L' + (x + rx + 6) + ' ' + (Y - 14) + ' L' + (x + rx + 6) + ' ' + (Y - 30) + ' L' + (x - rx - 6) + ' ' + (Y - 30) + 'Z" fill="' + o.skin + '"/><path d="M' + (x - rx - 5) + ' ' + (Y - 13) + ' L' + (x + rx + 5) + ' ' + (Y - 13) + '" stroke="' + ink + '" stroke-width="6" stroke-linecap="round"/>';
      return e;
    }
    var look = ex === 'shy' ? 6 : 0;
    s += eye(L, look) + eye(R, look);
    /* 눈썹 */
    var by = ex === 'surprise' ? 346 : 358;
    if (ex === 'sad' || ex === 'shy') {
      s += '<path d="M' + (L - 24) + ' ' + (by + 8) + ' Q' + L + ' ' + (by - 6) + ' ' + (L + 22) + ' ' + (by - 4) + '" fill="none" stroke="' + o.brow + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M' + (R + 24) + ' ' + (by + 8) + ' Q' + R + ' ' + (by - 6) + ' ' + (R - 22) + ' ' + (by - 4) + '" fill="none" stroke="' + o.brow + '" stroke-width="6" stroke-linecap="round"/>';
    } else {
      s += '<path d="M' + (L - 24) + ' ' + by + ' Q' + L + ' ' + (by - 10) + ' ' + (L + 22) + ' ' + (by + 2) + '" fill="none" stroke="' + o.brow + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M' + (R + 24) + ' ' + by + ' Q' + R + ' ' + (by - 10) + ' ' + (R - 22) + ' ' + (by + 2) + '" fill="none" stroke="' + o.brow + '" stroke-width="6" stroke-linecap="round"/>';
    }
    /* 볼 */
    if (ex === 'shy' || ex === 'smile') {
      var op = ex === 'shy' ? '.62' : '.34';
      s += '<ellipse cx="212" cy="448" rx="27" ry="15" fill="#FF8FA3" opacity="' + op + '"/><ellipse cx="388" cy="448" rx="27" ry="15" fill="#FF8FA3" opacity="' + op + '"/>';
    }
    /* 코 */
    s += '<path d="M300 440 l-5 14 l9 1" fill="none" stroke="' + o.skin2 + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    /* 입 */
    if (ex === 'smile') s += '<path d="M270 484 Q300 518 330 484 Z" fill="#B8475A"/><path d="M270 484 Q300 494 330 484" fill="#fff"/>';
    else if (ex === 'surprise') s += '<ellipse cx="300" cy="494" rx="13" ry="17" fill="#B8475A"/>';
    else if (ex === 'shy') s += '<path d="M280 490 q7 -8 14 0 q7 8 14 0 q6 -6 12 -1" fill="none" stroke="#B8475A" stroke-width="5" stroke-linecap="round"/>';
    else if (ex === 'sad') s += '<path d="M278 496 Q300 480 322 496" fill="none" stroke="#B8475A" stroke-width="5.5" stroke-linecap="round"/>';
    else s += '<path d="M280 488 Q300 500 320 488" fill="none" stroke="#B8475A" stroke-width="5.5" stroke-linecap="round"/>';
    return s;
  }

  function portrait(o, ex) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">';
    if (o.bg) {
      s += '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + o.bg[0] + '"/><stop offset="1" stop-color="' + o.bg[1] + '"/></linearGradient></defs>' +
        '<rect width="600" height="800" fill="url(#g)"/>' + (o.deco || '');
    }
    var H = o.hair, H2 = o.hair2;
    /* 뒷머리 */
    if (o.style === 'long') s += '<path d="M150 400 C132 200 236 150 300 150 C364 150 468 200 450 400 L486 790 L114 790 Z" fill="' + H2 + '"/>';
    else if (o.style === 'bob') s += '<path d="M146 410 C128 205 236 158 300 158 C364 158 472 205 454 410 C460 500 446 548 424 566 L176 566 C154 548 140 500 146 410Z" fill="' + H2 + '"/>';
    else s += '<path d="M160 380 C150 212 240 172 300 172 C360 172 450 212 440 380 L436 430 L164 430Z" fill="' + H2 + '"/>';
    /* 몸 */
    s += '<path d="M72 800 C80 668 196 628 300 628 C404 628 520 668 528 800Z" fill="' + o.outfit + '"/>';
    s += '<path d="M260 520 L260 640 C284 672 316 672 340 640 L340 520Z" fill="' + o.skin2 + '"/>';
    s += o.collar || ('<path d="M258 632 L300 700 L342 632 L372 650 L300 760 L228 650Z" fill="' + o.outfit2 + '"/>');
    /* 얼굴 */
    s += '<ellipse cx="168" cy="412" rx="16" ry="27" fill="' + o.skin + '"/><ellipse cx="432" cy="412" rx="16" ry="27" fill="' + o.skin + '"/>';
    s += '<path d="M168 388 C168 282 226 238 300 238 C374 238 432 282 432 388 C432 478 372 552 300 552 C228 552 168 478 168 388Z" fill="' + o.skin + '"/>';
    s += face(o, ex);
    /* 앞머리 */
    if (o.style === 'long') s += '<path d="M160 404 C142 248 226 190 300 190 C374 190 458 248 440 404 C436 340 410 300 366 292 C356 330 318 352 300 300 C280 344 214 350 196 318 C176 340 166 368 160 404Z" fill="' + H + '"/>';
    else if (o.style === 'bob') s += '<path d="M156 420 C136 250 224 192 300 192 C376 192 464 250 444 420 C440 352 428 322 404 312 C330 344 236 340 196 310 C172 330 162 368 156 420Z" fill="' + H + '"/><rect x="392" y="330" width="46" height="13" rx="6.5" fill="' + (o.pin || '#FFD23F') + '" transform="rotate(18 415 336)"/>';
    else s += '<path d="M164 372 C146 236 232 196 300 196 C368 196 454 236 436 372 C426 322 400 296 372 292 C352 312 330 318 304 302 C292 322 252 330 226 310 C196 318 174 340 164 372Z" fill="' + H + '"/>';
    s += '</svg>';
    return svgUrl(s);
  }

  function rooftop() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD4F6"/><stop offset=".55" stop-color="#F9D8D2"/><stop offset="1" stop-color="#FFE9C9"/></linearGradient></defs>' +
      '<rect width="600" height="900" fill="url(#s)"/>' +
      '<circle cx="470" cy="150" r="44" fill="#FFF6DE" opacity=".9"/>' +
      '<g fill="#C9BEDD" opacity=".75"><rect x="0" y="470" width="70" height="230"/><rect x="60" y="410" width="90" height="290"/><rect x="170" y="500" width="60" height="200"/><rect x="250" y="440" width="110" height="260"/><rect x="380" y="490" width="70" height="210"/><rect x="460" y="420" width="80" height="280"/><rect x="545" y="480" width="55" height="220"/></g>' +
      '<g fill="#FFF3C4" opacity=".8"><rect x="78" y="440" width="12" height="12"/><rect x="110" y="480" width="12" height="12"/><rect x="270" y="470" width="12" height="12"/><rect x="310" y="520" width="12" height="12"/><rect x="480" y="450" width="12" height="12"/><rect x="505" y="510" width="12" height="12"/></g>' +
      '<rect x="0" y="690" width="600" height="210" fill="#E9E2EE"/>' +
      '<rect x="0" y="640" width="600" height="14" fill="#8C84A6"/><g fill="#8C84A6"><rect x="30" y="640" width="8" height="70"/><rect x="150" y="640" width="8" height="70"/><rect x="270" y="640" width="8" height="70"/><rect x="390" y="640" width="8" height="70"/><rect x="510" y="640" width="8" height="70"/></g>' +
      '<g><rect x="24" y="760" width="110" height="70" rx="8" fill="#C97B5A"/><path d="M50 760 C40 700 70 690 78 760Z M80 760 C76 680 112 684 104 760Z" fill="#5FA873"/><circle cx="58" cy="722" r="9" fill="#E5484D"/><circle cx="98" cy="708" r="9" fill="#E5484D"/><circle cx="84" cy="740" r="8" fill="#F08A4B"/></g>' +
      '<g><rect x="468" y="770" width="110" height="64" rx="8" fill="#C97B5A"/><path d="M492 770 C486 712 516 706 520 770Z M526 770 C522 700 556 704 550 770Z" fill="#5FA873"/><circle cx="504" cy="734" r="9" fill="#E5484D"/><circle cx="540" cy="722" r="9" fill="#E5484D"/></g>' +
      '</svg>';
    return svgUrl(s);
  }

  var L = function (who, text, expr) { return { who: who, text: text, expr: expr || '' }; };
  var C = function (text, lines, say, next) { return { text: text, say: say !== false, lines: lines || [], next: next || '' }; };

  /* ---------- 예시 1: 잠금화면 → 메신저 → 전화 ---------- */
  function sampleA() {
    var o = { style: 'short', hair: '#2F3A56', hair2: '#232B42', skin: '#F6D7C3', skin2: '#E3B9A3', eye: '#5B7FB5', brow: '#2F3A56', outfit: '#3E5C76', outfit2: '#F3F5F8', bg: ['#DCE8F7', '#F3EEF9'],
      deco: '<g opacity=".5" fill="#fff"><circle cx="90" cy="120" r="46"/><circle cx="520" cy="250" r="30"/><circle cx="470" cy="90" r="16"/></g>' };
    var ex = [['a1', '기본', 'base'], ['a2', '웃음', 'smile'], ['a3', '놀람', 'surprise'], ['a4', '곤란', 'shy']]
      .map(function (x) { return { id: x[0], name: x[1], data: portrait(o, x[2]) }; });
    return {
      sample: true,
      title: '새벽 두 시, 분실물 보관소', charName: '권이든',
      tagline: '모르는 번호가 내 우산을 보관하고 있다고 한다.\n그런데 그 우산에, 그 사람 이름이 적혀 있다.',
      crackUrl: 'https://crack.wrtn.ai/', startLabel: '', siteUrl: '', folder: '',
      cta: { hook: '이름표 뒷면에 적힌 마지막 한 줄은?', label: '이어서 하기', sub: '크랙에서 이든과 직접 대화할 수 있어요', cliff: 'typing' },
      theme: { tone: 'light', accent: '#3D6FD9' }, askName: false, userName: '',
      exprs: ex, bgs: [], cover: 'a1',
      scenes: [
        { name: '모르는 번호', format: 'lock', expr: 'a1', bg: '', clock: '2:07', lines: [
            L('n', '모르는 번호에서 문자가 왔다.'),
            L('c', '안녕하세요, 2호선 분실물 보관소입니다.'),
            L('c', '오늘 저녁에 우산 두고 내리셨죠. 손잡이에 연락처가 적혀 있어서요.'),
            L('c', '그런데 확인할 게 하나 있습니다.')
          ], end: { type: 'choice', next: '', choices: [
            C('이 시간에요?', [L('c', '야간 근무라서요. 자는 걸 깨웠다면 죄송합니다.', 'a4'), L('c', '그래도 이건 지금 물어야 할 것 같았습니다.', 'a1')]),
            C('네, 제 우산 맞아요', [L('c', '다행이네요. 주인 없는 우산이 제일 쓸쓸하거든요.', 'a2'), L('c', '그런데 하나만 물어볼게요.', 'a1')])
          ] } },
        { name: '이름표', format: 'messenger', expr: 'a1', bg: '', clock: '', lines: [
            L('c', '우산 안쪽에 이름표가 하나 더 있습니다.'),
            L('c', '손님 이름 말고요.'),
            L('u', '다른 이름이요?'),
            L('c', "'권이든'이라고 적혀 있어요.", 'a3'),
            L('c', '제 이름입니다.'),
            L('n', '입력 중 표시가 한참 떴다가 사라졌다.'),
            L('c', '글씨도 제 글씨고요. 저는 이 우산을 오늘 처음 봤는데.', 'a1')
          ], end: { type: 'choice', next: '', choices: [
            C('장난치지 마세요', [L('c', '장난이면 저도 좋겠습니다.', 'a1'), L('c', '사진을 보낼까 했는데, 직접 듣는 게 낫겠네요.')]),
            C('그 우산, 선물 받은 거예요', [L('c', '누구한테요?', 'a3'), L('c', '아니, 대답하지 마세요. 문자로 들을 얘기가 아닌 것 같습니다.', 'a4')]),
            C('지금 가도 돼요?', [L('c', '막차 끊겼습니다. 오지 마세요.', 'a2'), L('c', '대신 제가 전화드려도 될까요.', 'a1')])
          ] } },
        { name: '전화', format: 'call', expr: 'a1', bg: '', clock: '', lines: [
            L('c', '여보세요. 목소리는 처음 듣네요.'),
            L('c', '이상하죠. 처음 듣는 목소리가 왜 익숙한지 모르겠습니다.', 'a4'),
            L('u', '저도요.'),
            L('c', '이름표 뒷면에 날짜가 적혀 있어요.', 'a1'),
            L('c', '내일 날짜입니다.', 'a3'),
            L('c', '그리고 그 밑에 한 줄이 더 있는데, 이건')
          ], end: { type: 'cta', next: '', choices: [] } }
      ]
    };
  }

  /* ---------- 예시 2: 편지 → 소설 ---------- */
  function sampleB() {
    var o = { style: 'long', hair: '#D9D3EA', hair2: '#BDB4D6', skin: '#F8E3D8', skin2: '#E6C4B6', eye: '#8A63C9', brow: '#A79CC4', outfit: '#4B3F72', outfit2: '#E9C46A', bg: ['#EDE6F7', '#FBF3E6'],
      deco: '<g fill="#fff" opacity=".7"><path d="M80 110 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6z"/><path d="M510 200 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z"/><path d="M450 80 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/></g>' };
    var ex = [['b1', '기본', 'base'], ['b2', '웃음', 'smile'], ['b3', '놀람', 'surprise'], ['b4', '수줍음', 'shy']]
      .map(function (x) { return { id: x[0], name: x[1], data: portrait(o, x[2]) }; });
    return {
      sample: true,
      title: '마지막 장은 넘기지 마세요', charName: '레네',
      tagline: '헌책방에서 산 책 사이에 편지가 끼워져 있었다.\n받는 사람은, 이 책을 펼친 나.',
      crackUrl: 'https://crack.wrtn.ai/', startLabel: '책 펼치기', siteUrl: '', folder: '',
      cta: { hook: '종이 세 번 울리기 전에,\n당신의 대답은?', label: '이어서 하기', sub: '크랙에서 레네에게 직접 대답해 보세요', cliff: 'typing' },
      theme: { tone: 'light', accent: '#7A52C7' }, askName: false, userName: '',
      exprs: ex, bgs: [], cover: 'b1',
      scenes: [
        { name: '책 사이의 편지', format: 'letter', expr: 'b1', bg: '', clock: '', lines: [
            L('n', '헌책방에서 산 책 사이에 편지 한 장이 끼워져 있었다.'),
            L('c', '이 책을 펼친 분께.'),
            L('c', '저는 이 도서관의 사서 레네라고 합니다. 당신이 고른 책은 대출 기록이 백 년째 비어 있던 책이에요.'),
            L('c', '그러니 부탁 하나만 드릴게요. 마지막 장은 넘기지 말아 주세요.'),
            L('c', '이유는 묻지 않으셨으면 좋겠지만, 물으실 것 같네요.')
          ], end: { type: 'choice', next: '', choices: [
            C('왜 넘기면 안 되죠?', [L('c', '역시 물으시네요. 답장이 올 줄 알았어요.', 'b2'), L('c', '마지막 장에는 이 책을 읽은 사람의 이름이 적힙니다. 이름이 적힌 사람은 도서관으로 오게 되고요.', 'b1')]),
            C('이미 넘겼는데요', [L('c', '정말요?', 'b3'), L('c', '그럼 편지로는 늦었네요. 고개를 들어 보세요.', 'b1')])
          ] } },
        { name: '서가', format: 'novel', expr: 'b1', bg: '', clock: '', lines: [
            L('n', '편지에서 눈을 떼자 방이 사라져 있었다.'),
            L('n', '천장이 보이지 않는 서가. 사다리 위에 앉은 누군가가 책을 덮으며 이쪽을 내려다본다.'),
            L('c', '생각보다 빨리 오셨네요.'),
            L('n', '편지와 같은 말투였다. 다만 편지보다 조금 떨리고 있었다.'),
            L('u', '여기가 어디예요?'),
            L('c', '반납함이에요. 사람을 반납받는.', 'b2'),
            L('n', '레네는 사다리에서 내려와 내 손에 들린 책을 가리켰다. 마지막 장에 잉크가 번지고 있었다.', 'b1')
          ], end: { type: 'choice', next: '', choices: [
            C('책을 덮는다', [L('n', '책을 덮으려는 순간 레네가 내 손목을 잡았다.'), L('c', '덮으면 당신은 돌아가요. 그리고 저는 또 백 년을 기다려야 하고요.', 'b4')], false),
            C('마지막 장을 읽는다', [L('n', '번진 잉크가 천천히 글자가 되었다. 내 이름이었다. 그 옆에 이름이 하나 더 있었다.'), L('c', '거기까지만 읽어 주세요. 그다음 줄은 제가 쓴 거라서요.', 'b4')], false)
          ] } },
        { name: '폐관 종', format: 'novel', expr: '', bg: '', clock: '', lines: [
            L('n', '서가 어딘가에서 종이 울렸다. 레네의 표정이 굳었다.', 'b3'),
            L('c', '폐관 시간이에요. 종이 세 번 울리기 전에 정해야 합니다.'),
            L('c', '돌아가실 건가요, 아니면', 'b1')
          ], end: { type: 'cta', next: '', choices: [] } }
      ]
    };
  }

  /* ---------- 예시 3: 대화창 → 메신저 → 대화창 ---------- */
  function sampleC() {
    var o = { style: 'bob', hair: '#8A5A44', hair2: '#6E4534', skin: '#FBE0CF', skin2: '#EBC2AC', eye: '#4E8C62', brow: '#6E4534', outfit: '#F4F1EC', outfit2: '#E76F51', pin: '#E76F51', bg: null,
      collar: '<path d="M258 632 L300 690 L342 632 L366 646 L300 730 L234 646Z" fill="#fff"/><path d="M292 690 h16 l8 70 l-16 18 l-16 -18z" fill="#E76F51"/>' };
    var ex = [['c1', '기본', 'base'], ['c2', '웃음', 'smile'], ['c3', '놀람', 'surprise'], ['c4', '수줍음', 'shy'], ['c5', '시무룩', 'sad']]
      .map(function (x) { return { id: x[0], name: x[1], alpha: true, data: portrait(o, x[2]) }; });
    return {
      sample: true,
      title: '옥상 정원 야근 클럽', charName: '채하루',
      tagline: '출입 금지 옥상에서 옆 팀 대리가 방울토마토를 키우고 있다.\n들킨 쪽은 그쪽인데, 왜 내가 가입 권유를 받고 있지?',
      crackUrl: 'https://crack.wrtn.ai/', startLabel: '옥상 문 열기', siteUrl: '', folder: '',
      cta: { hook: '3번 토마토의 이름표에 적힌 이름은?', label: '이어서 하기', sub: '크랙에서 하루와 야근 클럽을 이어 가세요', cliff: 'cut' },
      theme: { tone: 'light', accent: '#E4572E' }, askName: true, userName: '신입 회원',
      exprs: ex, bgs: [{ id: 'cb1', name: '저녁 옥상', data: rooftop() }], cover: 'c2',
      scenes: [
        { name: '들킨 사람', format: 'vn', expr: 'c1', bg: 'cb1', clock: '', lines: [
            L('n', '밤 아홉 시. 바람을 쐬러 올라온 옥상, 출입 금지 팻말 뒤에서 물소리가 난다.'),
            L('c', '어, 들켰다.', 'c3'),
            L('c', '신고하실 거예요? 방울토마토 불법 재배로.', 'c2'),
            L('u', '여기서 뭐 하세요?'),
            L('c', '야근 클럽이요. 회원은 저랑 토마토 여섯 그루.', 'c1'),
            L('c', '방금 일곱 번째 자리가 났는데, 어때요?', 'c2')
          ], end: { type: 'choice', next: '', choices: [
            C('가입할게요', [L('c', '결정이 빠르시네. 마음에 들어요.', 'c2'), L('c', '그럼 {{user}}님은 오늘부터 물뿌리개 담당.', 'c1')]),
            C('토마토는 좀…', [L('c', '토마토한테 사과하세요. 다 듣고 있어요.', 'c5'), L('c', '농담이에요. 대신 물은 주고 가요.', 'c2')]),
            C('회비가 있나요?', [L('c', '있죠. 비밀 유지, 그리고 금요일마다 얼굴 비추기.', 'c1'), L('c', '비싸죠?', 'c2')])
          ] } },
        { name: '금요일 밤', format: 'messenger', expr: 'c1', bg: '', clock: '', lines: [
            L('n', '금요일 밤 8시 52분'),
            L('c', '회원님 오늘 결석이에요?'),
            L('c', '3번 토마토가 기다리는데'),
            L('u', '3번이 왜 저를 기다려요'),
            L('c', '이름을 붙였거든요', 'c4'),
            L('c', '아 이건 말 안 하려고 했는데')
          ], end: { type: 'choice', next: '', choices: [
            C('무슨 이름이요?', [L('c', '올라오면 알려 줄게요', 'c4'), L('c', '이름표 달아 놨어요')]),
            C('지금 올라갈게요', [L('c', '3분 드릴게요', 'c2'), L('c', '늦으면 3번은 딴 사람 줍니다')])
          ] } },
        { name: '이름표', format: 'vn', expr: 'c3', bg: 'cb1', clock: '', lines: [
            L('n', '옥상 문을 열자 하루가 화분 하나를 등 뒤로 감췄다.'),
            L('c', '진짜 3분 만에 왔네.', 'c3'),
            L('u', '이름표 보여 주세요.'),
            L('c', '웃지 마요.', 'c4'),
            L('n', '하루가 천천히 화분을 내밀었다. 이름표에 적힌 건,')
          ], end: { type: 'cta', next: '', choices: [] } }
      ]
    };
  }

  window.TASTE_SAMPLES = [sampleA, sampleB, sampleC];
})();
