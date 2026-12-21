/* ===== لعبة تصنيف المغذيات — صفحة مستقلة، مش بتلمس لعبة المعادلات ===== */
(function () {
  'use strict';

  var CATS = [
    { id: 'mono',  name: 'سكريات أحادية', sub: 'حلقة واحدة',        c1: '#49d3de', c2: '#1b8fa0', ex: 'مثل: الفواكه، العسل' },
    { id: 'di',    name: 'سكريات ثنائية', sub: 'حلقتين متوصلين',   c1: '#ee6298', c2: '#b62c66', ex: 'مثل: سكر القصب، اللبن' },
    { id: 'oligo', name: 'سكريات محدودة', sub: 'سلسلة قصيرة',       c1: '#77c25a', c2: '#3d7f33', ex: 'مثل: البقوليات، الهليون' },
    { id: 'poly',  name: 'سكريات عديدة',  sub: 'سلسلة متشعبة',      c1: '#9a63b5', c2: '#5a2f6e', ex: 'مثل: النشا، الخبز، البطاطس' },
    { id: 'prot',  name: 'بروتينات',      sub: 'سلسلة أحماض أمينية', c1: '#8a79c4', c2: '#4a3a7a', ex: 'مثل: البيض، السمك' },
    { id: 'fat',   name: 'دهون',          sub: 'جلسرول + ذيل دهنى', c1: '#f5c958', c2: '#c98a1e', ex: 'مثل: الزيت، الزبدة' }
  ];


  var CARDS = [
    { n: 'العسل', ic: 'honey',            e: '🍯', c: 'mono',  w: 'العسل جلوكوز + فركتوز، والاتنين سكريات أحادية.' },
    { n: 'العنب', ic: 'grapes',            e: '🍇', c: 'mono',  w: 'العنب غالبه جلوكوز وفركتوز — سكريات أحادية.' },
    { n: 'البطيخ', ic: 'melon',           e: '🍉', c: 'mono',  w: 'البطيخ سكرياته الأساسية فركتوز — سكر أحادى.' },
    { n: 'عصير التفاح', ic: 'juice',      e: '🧃', c: 'mono',  w: 'عصير التفاح فيه فركتوز وجلوكوز حر — سكريات أحادية.' },
    { n: 'اللبن', ic: 'milk',            e: '🥛', c: 'di',    w: 'اللبن فيه لاكتوز = جلوكوز + جالاكتوز، يعنى سكر ثنائى.' },
    { n: 'سكر المائدة', ic: 'sugar',      e: '🍬', c: 'di',    w: 'سكر المائدة سكروز = جلوكوز + فركتوز، يعنى ثنائى.' },
    { n: 'قصب السكر', ic: 'cane',        e: '🎋', c: 'di',    w: 'قصب السكر غالبه سكروز — سكر ثنائى.' },
    { n: 'الشعير (مالتوز)', ic: 'barley',  e: '🌾', c: 'di',    w: 'مالتوز الشعير = جلوكوز + جلوكوز، يعنى سكر ثنائى.' },
    { n: 'البصل', ic: 'onion',            e: '🧅', c: 'oligo', w: 'البصل فيه فركتانات (إينولين) — سلاسل قصيرة من السكريات.' },
    { n: 'الثوم', ic: 'garlic',            e: '🧄', c: 'oligo', w: 'الثوم غنى بالإينولين، وهو سكريات قليلة (محدودة).' },
    { n: 'الهليون', ic: 'asparagus',          e: '🌿', c: 'oligo', w: 'الهليون فيه إينولين — سكريات قليلة مش أحادية.' },
    { n: 'الموز غير الناضج', ic: 'banana', e: '🍌', c: 'oligo', w: 'الموز الأخضر فيه فركتو-أوليجو سكريات، يعنى سكريات محدودة.' },
    { n: 'الأرز', ic: 'rice',            e: '🍚', c: 'poly',  w: 'الأرز نشا، والنشا بوليمر طويل من الجلوكوز — سكريات عديدة.' },
    { n: 'البطاطس', ic: 'potato',          e: '🥔', c: 'poly',  w: 'البطاطس نشا — سلسلة طويلة متشعبة من الجلوكوز.' },
    { n: 'الخبز', ic: 'bread',            e: '🍞', c: 'poly',  w: 'الخبز نشا — سكريات عديدة.' },
    { n: 'المكرونة', ic: 'pasta',         e: '🍝', c: 'poly',  w: 'المكرونة نشا، يعنى سكريات عديدة.' },
    { n: 'البيض', ic: 'egg',            e: '🥚', c: 'prot',  w: 'بياض البيض ألبومين — سلسلة أحماض أمينية مترابطة بببتيدات.' },
    { n: 'اللحم', ic: 'meat',            e: '🥩', c: 'prot',  w: 'اللحم بروتين حيوانى كامل — سلاسل أحماض أمينية.' },
    { n: 'السمك', ic: 'fish',            e: '🐟', c: 'prot',  w: 'السمك بروتين عالى القيمة — أحماض أمينية مترابطة.' },
    { n: 'الجبن', ic: 'cheese',            e: '🧀', c: 'prot',  w: 'الجبن بروتينه الأساسى كازين — سلسلة أحماض أمينية.' },
    { n: 'زيت الزيتون', ic: 'oil',      e: '🫒', c: 'fat',   w: 'زيت الزيتون جلسرول + أحماض دهنية غير مشبعة.' },
    { n: 'الزبدة', ic: 'butter',           e: '🧈', c: 'fat',   w: 'الزبدة دهون حيوانية مشبعة — جلسرول + أحماض دهنية.' },
    { n: 'زيت جوز الهند', ic: 'coconut',    e: '🥥', c: 'fat',   w: 'زيت جوز الهند دهون مشبعة، يعنى جلسرول + سلاسل دهنية.' },
    { n: 'المكسرات', ic: 'nuts',         e: '🥜', c: 'fat',   w: 'المكسرات أغلبها دهون — جلسرول + أحماض دهنية.' }
  ];

  var FOOD = {
    'honey': '<rect x="12" y="15" width="24" height="25" rx="5" fill="#e8a33d"/><rect x="10" y="9" width="28" height="7" rx="3" fill="#c8812a"/><path d="M18 25h12M18 31h12" stroke="#fff6e0" stroke-width="2" stroke-linecap="round" opacity=".75"/>',
    'grapes': '<circle cx="24" cy="20" r="5" fill="#7b3fa0"/><circle cx="17" cy="26" r="5" fill="#8e4cb5"/><circle cx="31" cy="26" r="5" fill="#8e4cb5"/><circle cx="24" cy="31" r="5" fill="#6d3490"/><path d="M24 15c2-5 6-7 9-7" stroke="#3f9d4f" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    'melon': '<path d="M6 34a18 18 0 0 1 36 0z" fill="#e2453f"/><path d="M6 34a18 18 0 0 1 36 0" fill="none" stroke="#2f9e4f" stroke-width="4"/><circle cx="18" cy="30" r="1.6" fill="#2a1a1a"/><circle cx="24" cy="27" r="1.6" fill="#2a1a1a"/><circle cx="30" cy="30" r="1.6" fill="#2a1a1a"/>',
    'juice': '<path d="M15 14h18l-2 24a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3z" fill="#f6c34a"/><path d="M15 14h18" stroke="#e6dcc6" stroke-width="2"/><path d="M27 12l6-6" stroke="#e0568f" stroke-width="2.6" stroke-linecap="round"/>',
    'milk': '<path d="M16 15l8-7 8 7v25a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z" fill="#f7fbff"/><path d="M16 15l8-7 8 7" fill="#8fd3e8"/><path d="M20 25h8M20 30h8" stroke="#9fc7d8" stroke-width="2" stroke-linecap="round"/>',
    'sugar': '<rect x="8" y="26" width="14" height="14" rx="2" fill="#ffffff"/><rect x="24" y="26" width="14" height="14" rx="2" fill="#eef2f6"/><rect x="16" y="12" width="14" height="14" rx="2" fill="#ffffff"/>',
    'cane': '<g><rect x="11" y="12" width="6" height="28" rx="3" fill="#93c455"/><rect x="21" y="8" width="6" height="32" rx="3" fill="#7fb63f"/><rect x="31" y="14" width="6" height="26" rx="3" fill="#93c455"/></g><g stroke="#4d7a26" stroke-width="1.8" stroke-linecap="round"><path d="M11 20h6M11 28h6M21 16h6M21 24h6M21 32h6M31 22h6M31 30h6"/></g><path d="M24 8c3-4 8-4 11-2-3 4-8 5-11 2z" fill="#4d9e2f"/>',
    'barley': '<path d="M24 42V14" stroke="#c9a227" stroke-width="2.6" stroke-linecap="round"/><g fill="#e0b73a"><ellipse cx="24" cy="12" rx="3.4" ry="5"/><ellipse cx="18" cy="18" rx="3.2" ry="4.6" transform="rotate(-25 18 18)"/><ellipse cx="30" cy="18" rx="3.2" ry="4.6" transform="rotate(25 30 18)"/><ellipse cx="18" cy="26" rx="3.2" ry="4.6" transform="rotate(-25 18 26)"/><ellipse cx="30" cy="26" rx="3.2" ry="4.6" transform="rotate(25 30 26)"/></g>',
    'onion': '<path d="M24 40c-8 0-13-6-13-12s6-11 13-11 13 5 13 11-5 12-13 12z" fill="#b57ad6"/><path d="M24 17c0-5-2-8-5-10M24 17c1-5 3-8 6-9" stroke="#5f8a2c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M20 22v14M28 22v14" stroke="#8f4fb5" stroke-width="1.6" opacity=".7"/>',
    'garlic': '<path d="M24 40c-7 0-11-5-11-10 0-4 3-6 3-10 0-2 2-4 4-4h8c2 0 4 2 4 4 0 4 3 6 3 10 0 5-4 10-11 10z" fill="#f4f1e6"/><path d="M24 16v24M19 20c-1 5-3 7-3 11M29 20c1 5 3 7 3 11" stroke="#cfc7b0" stroke-width="1.6" fill="none"/>',
    'asparagus': '<g stroke="#4f9e3f" stroke-width="4" stroke-linecap="round"><path d="M16 42V18"/><path d="M24 42V12"/><path d="M32 42V20"/></g><g fill="#6dbb52"><path d="M14 18l2-6 2 6z"/><path d="M22 12l2-6 2 6z"/><path d="M30 20l2-6 2 6z"/></g>',
    'banana': '<path d="M12 12c2 14 10 24 24 24 4 0 6-2 6-4 0-1-2-1-4-1-10-2-16-9-18-19-1-2-3-2-4-1-1 1-2 1-4 1z" fill="#f2c53d"/><path d="M13 11c3 13 10 21 22 23" stroke="#d9a92a" stroke-width="2" fill="none"/>',
    'rice': '<path d="M8 24h32c0 9-7 16-16 16S8 33 8 24z" fill="#e9eef3"/><path d="M12 24c2-8 6-12 12-12s10 4 12 12z" fill="#ffffff"/><path d="M8 24h32" stroke="#b9c6d2" stroke-width="2"/>',
    'potato': '<ellipse cx="24" cy="26" rx="15" ry="12" fill="#c89a5b" transform="rotate(-12 24 26)"/><g fill="#a97f45"><circle cx="19" cy="22" r="1.7"/><circle cx="28" cy="28" r="1.7"/><circle cx="24" cy="20" r="1.4"/><circle cx="31" cy="23" r="1.4"/></g>',
    'bread': '<path d="M8 30c0-10 7-16 16-16s16 6 16 16v6a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#d8a05a"/><path d="M14 22c3-4 7-5 10-4" stroke="#b9823f" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M8 34h32" stroke="#b9823f" stroke-width="2"/>',
    'pasta': '<path d="M8 24h32c0 9-7 16-16 16S8 33 8 24z" fill="#e9eef3"/><g stroke="#e8c34a" stroke-width="3" fill="none" stroke-linecap="round"><path d="M14 22c3-6 6-6 9-2s6 4 9-2"/><path d="M13 16c3-6 7-6 10-2"/></g>',
    'egg': '<ellipse cx="24" cy="26" rx="14" ry="17" fill="#fffdf5"/><circle cx="24" cy="27" r="6.5" fill="#f2b53d"/>',
    'meat': '<path d="M10 24c0-8 8-13 16-12 10 1 15 7 14 14-1 7-9 11-17 9C14 33 10 30 10 24z" fill="#b93b2c"/><path d="M10 24c0-8 8-13 16-12 10 1 15 7 14 14" fill="none" stroke="#f6e2dc" stroke-width="2.6"/><g stroke="#e5a79c" stroke-width="2" stroke-linecap="round" fill="none"><path d="M19 24c3-3 7-3 10 0"/><path d="M22 29c3-2 6-2 9 0"/></g>',
    'fish': '<path d="M8 24c6-8 14-11 22-8 4 1 7 4 9 8-2 4-5 7-9 8-8 3-16 0-22-8z" fill="#5aa9d6"/><path d="M39 24l6-7v14z" fill="#3f8ab5"/><circle cx="18" cy="22" r="1.8" fill="#123"/>',
    'cheese': '<path d="M8 32l24-14 8 6v8a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#f2c94c"/><g fill="#e0b03a"><circle cx="20" cy="30" r="2.2"/><circle cx="28" cy="27" r="1.8"/><circle cx="33" cy="31" r="1.6"/></g>',
    'oil': '<path d="M21 8h6v6l3 5v21a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V19l3-5z" fill="#8fbf4a"/><path d="M22 8h4" stroke="#5f8a2c" stroke-width="2.4"/><path d="M20 26h8v12h-8z" fill="#d9e86a" opacity=".55"/>',
    'butter': '<path d="M8 30l10-10h22l-10 10z" fill="#f6d96b"/><path d="M8 30h22v10H8z" fill="#e8c34a"/><path d="M30 30l10-10v10l-10 10z" fill="#d9b23a"/>',
    'coconut': '<circle cx="24" cy="26" r="14" fill="#8a5a33"/><circle cx="24" cy="26" r="9" fill="#fdfaf2"/><path d="M24 26c0-3 2-5 4-6" stroke="#d8cfbb" stroke-width="1.8" fill="none"/>',
    'nuts': '<g fill="#b9823f"><ellipse cx="16" cy="30" rx="7" ry="9" transform="rotate(-18 16 30)"/><ellipse cx="30" cy="30" rx="7" ry="9" transform="rotate(16 30 30)"/><ellipse cx="23" cy="18" rx="6" ry="8"/></g>',
  };
  function foodArt(id) { return '<i class="ph ph-' + id + '"></i>'; }

  var PER_LEVEL = 10, TIME_PER_LEVEL = 105;

  var $ = function (id) { return document.getElementById(id); };
  var cardEl = $('card'), artEl = $('cardArt'), nameEl = $('cardName');
  var msgEl = $('msg'), scoreEl = $('score'), levelEl = $('level'), progEl = $('prog'), timeEl = $('time');
  var overlay = $('overlay'), sheet = $('sheet');
  var SLOTS = { mono: $('slotMono'), di: $('slotDi'), oligo: $('slotOligo'), poly: $('slotPoly'), prot: $('slotProt'), fat: $('slotFat') };
  function allBaskets() { return Array.prototype.slice.call(document.querySelectorAll('.basket')); }

  var st = { level: 1, score: 0, done: 0, order: [], i: 0, left: TIME_PER_LEVEL, timer: null, locked: false, sel: null };

  function hexPoints(cx, cy, r) {
    var p = [];
    for (var k = 0; k < 6; k++) {
      var a = Math.PI / 180 * (60 * k - 30);
      p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return p.join(' ');
  }
  function ring(cx, cy, r, col, op) {
    return '<polygon points="' + hexPoints(cx, cy, r) + '" fill="' + col + '" fill-opacity="' + (op || .22) +
      '" stroke="' + col + '" stroke-width="1.4" stroke-linejoin="round"/>';
  }
  function link(x1, y1, x2, y2, col) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col +
      '" stroke-width="1.4" stroke-linecap="round"/>';
  }
  function svgFor(id, col) {
    var s = '<svg viewBox="0 0 52 30" aria-hidden="true">';
    if (id === 'mono') {
      s += ring(26, 15, 9, col) + '<circle cx="26" cy="15" r="2" fill="' + col + '"/>';
    } else if (id === 'di') {
      s += ring(15, 15, 8, col) + ring(37, 15, 8, col) + link(23, 15, 29, 15, col);
    } else if (id === 'oligo') {
      s += ring(10, 16, 6.4, col) + ring(25, 13, 6.4, col) + ring(40, 16, 6.4, col);
      s += link(16, 15, 19, 14, col) + link(31, 14, 34, 15, col);
    } else if (id === 'poly') {
      s += ring(9, 17, 5.6, col) + ring(21, 13, 5.6, col) + ring(33, 17, 5.6, col) + ring(45, 13, 5.6, col);
      s += ring(27, 24, 4.6, col, .34) + link(21, 18, 24, 21, col);
      s += link(14, 16, 16, 15, col) + link(26, 14, 28, 15, col) + link(38, 16, 40, 15, col);
    } else if (id === 'prot') {
      var pts = [[7, 20], [15, 10], [23, 20], [31, 10], [39, 20], [46, 12]];
      s += '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') +
        '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
      pts.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="' + col + '" fill-opacity=".35" stroke="' + col + '" stroke-width="1.1"/>'; });
      s += link(15, 10, 15, 4, col) + link(31, 10, 31, 4, col);
    } else if (id === 'fat') {
      s += '<line x1="10" y1="6" x2="10" y2="24" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round"/>';
      [8, 15, 22].forEach(function (y) {
        s += '<circle cx="10" cy="' + y + '" r="2.3" fill="' + col + '" fill-opacity=".35" stroke="' + col + '" stroke-width="1.1"/>';
        s += '<polyline points="12,' + y + ' 20,' + (y - 3) + ' 28,' + y + ' 36,' + (y - 3) + ' 44,' + y + '" fill="none" stroke="' +
          col + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
      });
    }
    return s + '</svg>';
  }

  CATS.forEach(function (c, idx) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'basket';
    b.style.setProperty('--c1', c.c1);
    b.style.setProperty('--c2', c.c2);
    b.setAttribute('data-cat', c.id);
    b.setAttribute('aria-label', c.name + ' — ' + c.sub);
    b.innerHTML = '<span class="handle h1"></span><span class="handle h2"></span>' +
      '<span class="weave"><span class="plaque">' +
        '<span class="chem">' + svgFor(c.id, c.c2) + '</span>' +
        '<span class="nm">' + c.name + '</span>' +
        '<span class="ex">' + c.ex + '</span>' +
      '</span></span>';
    b.addEventListener('click', function () { answer(c.id); });
    (SLOTS[c.id] || document.body).appendChild(b);
  });

  function basketOf(id) { return document.querySelector('.basket[data-cat="' + id + '"]'); }
  function catById(id) { for (var k = 0; k < CATS.length; k++) if (CATS[k].id === id) return CATS[k]; return null; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function startLevel() {
    var byCat = {};
    CARDS.forEach(function (c) { (byCat[c.c] = byCat[c.c] || []).push(c); });
    var pick = [];
    CATS.forEach(function (c) { pick = pick.concat(shuffle(byCat[c.id]).slice(0, 2)); });
    pick = shuffle(pick).slice(0, PER_LEVEL);
    st.order = pick; st.i = 0; st.done = 0; st.left = TIME_PER_LEVEL; st.locked = false; st.sel = null;
    renderCard(); paint(); tick();
    if (st.timer) clearInterval(st.timer);
    st.timer = setInterval(function () {
      st.left--;
      if (st.left <= 0) { st.left = 0; tick(); clearInterval(st.timer); st.timer = null; timeUp(); return; }
      tick();
    }, 1000);
  }
  function paint() {
    scoreEl.textContent = st.score;
    levelEl.textContent = st.level;
    progEl.textContent = st.done + '/' + PER_LEVEL;
  }
  function tick() {
    var m = Math.floor(st.left / 60), s = st.left % 60;
    timeEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    timeEl.style.color = st.left <= 20 ? '#ff9b9b' : '';
  }
  function renderCard() {
    var c = st.order[st.i];
    if (!c) return;
    artEl.innerHTML = foodArt(c.ic);
    nameEl.textContent = c.n;
    cardEl.classList.remove('sel');
    st.sel = null;
  }
  function say(txt, kind) {
    msgEl.className = 'msg' + (kind ? ' ' + kind : '');
    msgEl.textContent = txt;
  }

  function answer(catId) {
    if (st.locked) return;
    var c = st.order[st.i];
    if (!c) return;
    var b = basketOf(catId), right = (catId === c.c);
    b.classList.remove('ok', 'bad');
    void b.offsetWidth;
    b.classList.add(right ? 'ok' : 'bad');
    setTimeout(function () { b.classList.remove('ok', 'bad'); }, 900);

    if (right) {
      st.locked = true;
      st.score += 12;
      st.done++;
      paint();
      say('صح! ' + c.n + ' ' + catById(c.c).name + ' — ' + c.w, 'ok');
      setTimeout(function () {
        st.locked = false;
        st.i++;
        if (st.done >= PER_LEVEL) { levelDone(); return; }
        renderCard();
        say('اسحب الكارت على السلة الصح.', '');
      }, 950);
    } else {
      st.score = Math.max(0, st.score - 4);
      paint();
      say('غلط — ' + c.n + ' ' + catById(c.c).name + ' مش ' + catById(catId).name + '. ' + c.w, 'bad');
      cardEl.classList.add('sel');
      setTimeout(function () { cardEl.classList.remove('sel'); }, 700);
    }
  }

  var drag = { on: false, x0: 0, y0: 0, ghost: null, moved: false, sc: 0.94, d0: 0 };
  /* الكارت بيصغر تدريجياً كل ما يقرب من السلة، وبيرجع لحجمه لو اتحرر فى مكان غلط */
  var DRAG_MIN = 0.55, DRAG_FAR = 240, DRAG_NEAR = 50, DRAG_BASE = 0.94;
  function basketCenter(b) {
    var r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function nearestBasket(x, y) {
    var best = null, bd = Infinity, bc = null;
    allBaskets().forEach(function (k) {
      var c = basketCenter(k), d = Math.sqrt((c.x - x) * (c.x - x) + (c.y - y) * (c.y - y));
      if (d < bd) { bd = d; best = k; bc = c; }
    });
    return { el: best, d: bd, c: bc };
  }
  function dragScale(d) {
    var far = (drag.d0 && drag.d0 > 80) ? drag.d0 : DRAG_FAR;
    var t = (far - d) / (far - DRAG_NEAR);
    t = t < 0 ? 0 : (t > 1 ? 1 : t);
    t = t * t * (3 - 2 * t);
    return DRAG_BASE + (DRAG_MIN - DRAG_BASE) * t;
  }
  function setGhostTransform(x, y, s) {
    if (!drag.ghost) return;
    drag.sc = s;
    drag.ghost.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(3) + ') rotate(' + (s < 0.86 ? -1.5 : -3) + 'deg)';
  }
  cardEl.addEventListener('pointerdown', function (ev) {
    if (st.locked || !st.order[st.i]) return;
    drag.on = true; drag.moved = false; drag.x0 = ev.clientX; drag.y0 = ev.clientY;
    drag.d0 = nearestBasket(ev.clientX, ev.clientY).d;
    try { cardEl.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  cardEl.addEventListener('pointermove', function (ev) {
    if (!drag.on) return;
    var dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 9) {
      drag.moved = true;
      drag.ghost = cardEl.cloneNode(true);
      drag.ghost.className = 'card dragGhost';
      drag.ghost.style.width = cardEl.offsetWidth + 'px';
      document.body.appendChild(drag.ghost);
      cardEl.style.opacity = '.35';
    }
    if (drag.moved) {
      drag.ghost.style.left = ev.clientX + 'px';
      drag.ghost.style.top = ev.clientY + 'px';
      var nb = nearestBasket(ev.clientX, ev.clientY);
      setGhostTransform(ev.clientX, ev.clientY, dragScale(nb.d));
      hover(ev.clientX, ev.clientY);
    }
  });
  function hover(x, y) {
    var el = document.elementFromPoint(x, y);
    var b = el && el.closest ? el.closest('.basket') : null;
    allBaskets().forEach(function (k) { k.classList.toggle('hot', k === b); });
    return b;
  }
  function endDrag(ev) {
    if (!drag.on) return;
    drag.on = false;
    if (drag.moved) {
      var b = hover(ev.clientX, ev.clientY);
      var g = drag.ghost;
      allBaskets().forEach(function (k) { k.classList.remove('hot'); });
      if (g) {
        g.style.transition = 'transform .28s cubic-bezier(.22,1,.32,1), left .28s cubic-bezier(.22,1,.32,1), top .28s cubic-bezier(.22,1,.32,1), opacity .24s ease';
        if (b) {
          var c = basketCenter(b);
          g.style.left = c.x + 'px';
          g.style.top = c.y + 'px';
          g.style.transform = 'translate(-50%,-50%) scale(' + DRAG_MIN.toFixed(3) + ') rotate(-1.5deg)';
          g.style.opacity = '0';
        } else {
          var r = cardEl.getBoundingClientRect();
          g.style.left = (r.left + r.width / 2) + 'px';
          g.style.top = (r.top + r.height / 2) + 'px';
          g.style.transform = 'translate(-50%,-50%) scale(1) rotate(0deg)';
          g.style.opacity = '0';
        }
        setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 320);
      }
      drag.ghost = null;
      cardEl.style.opacity = '';
      if (b) { answer(b.getAttribute('data-cat')); return; }
      cardEl.classList.add('sel');
      setTimeout(function () { cardEl.classList.remove('sel'); }, 420);
      say('اسحب الكارت على السلة الصح.', '');
      return;
    } else {
      cardEl.classList.toggle('sel');
      st.sel = cardEl.classList.contains('sel') ? st.order[st.i] : null;
      say(st.sel ? 'الكارت متحدد — دوس على السلة اللى تحبها، أو اسحبه عليها.' : 'اسحب الكارت على السلة الصح.', '');
    }
  }
  cardEl.addEventListener('pointerup', endDrag);
  cardEl.addEventListener('pointercancel', function () {
    if (drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
    drag.ghost = null; drag.on = false; cardEl.style.opacity = '';
    allBaskets().forEach(function (k) { k.classList.remove('hot'); });
  });

  document.addEventListener('keydown', function (ev) {
    if (overlay && !overlay.hidden) { if (ev.key === 'Escape') closeSheet(); return; }
    var n = parseInt(ev.key, 10);
    if (n >= 1 && n <= CATS.length) answer(CATS[n - 1].id);
  });

  function openSheet(html) { sheet.innerHTML = html; overlay.hidden = false; }
  function closeSheet() { overlay.hidden = true; }
  overlay.addEventListener('click', function (ev) { if (ev.target === overlay) closeSheet(); });

  function levelDone() {
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    var bonus = st.left * 2;
    st.score += bonus;
    paint();
    openSheet('<h2>خلصت المستوى ' + st.level + ' 🎉</h2>' +
      '<p class="big">' + st.score + ' نقطة</p>' +
      '<p>جاوبت ' + PER_LEVEL + ' كارت صح، وخدت ' + bonus + ' نقطة مكافأة على الوقت الباقى.</p>' +
      '<div class="row"><button class="btn main close" id="nextBtn">المستوى اللى بعده</button></div>');
    var nb = $('nextBtn');
    if (nb) nb.addEventListener('click', function () { st.level++; closeSheet(); paint(); startLevel(); });
  }
  function timeUp() {
    st.locked = true;
    openSheet('<h2>الوقت خلص ⏱</h2>' +
      '<p>وصلت لـ ' + st.done + ' من ' + PER_LEVEL + ' فى المستوى ' + st.level + '، ومجموعك ' + st.score + ' نقطة.</p>' +
      '<div class="row"><button class="btn main close" id="againBtn">جرّب المستوى تانى</button></div>');
    var ab = $('againBtn');
    if (ab) ab.addEventListener('click', function () { closeSheet(); startLevel(); });
  }
  function help() {
    var legend = CATS.map(function (c) { return '<div>' + svgFor(c.id, c.c) + '<span>' + c.name + '</span></div>'; }).join('');
    openSheet('<h2>إزاى تلعب؟</h2>' +
      '<ul><li>فيه كارت بيطلع فى النص فيه صورة أكل واسمه.</li>' +
      '<li>اسحبه بإيدك (أو بالماوس) وارميه على السلة الصح.</li>' +
      '<li>على الموبايل ينفع كمان تضغط الكارت وتضغط السلة.</li>' +
      '<li>صح = السلة تخضر وتاخد ١٢ نقطة، وغلط = تحمر وتخسر ٤ نقطة.</li>' +
      '<li>كل مستوى ١٠ كروت و١:٤٥ دقيقة، والوقت الباقى بيتحول لنقط.</li>' +
      '<li>على الكيبورد: الأرقام ١-٦ تختار السلة.</li></ul>' +
      '<p>الفرق باختصار:</p><div class="legend">' + legend + '</div>' +
      '<div class="row"><button class="btn close" id="closeHelp">تمام</button></div>');
    var cb = $('closeHelp');
    if (cb) cb.addEventListener('click', closeSheet);
  }

  $('helpBtn').addEventListener('click', help);
  $('resetBtn').addEventListener('click', function () { closeSheet(); startLevel(); say('من الأول — نفس المستوى.', ''); });
  $('checkBtn').addEventListener('click', function () {
    if (st.locked) return;
    if (cardEl.classList.contains('sel')) say('الكارت متحدد — دوس على السلة الصح.', '');
    else { cardEl.classList.add('sel'); st.sel = st.order[st.i]; say('الكارت اتحدد، اختار السلة.', ''); }
  });

  startLevel();
  say('اسحب الكارت على السلة الصح.', '');
})();
