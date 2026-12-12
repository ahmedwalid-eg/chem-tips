/* =========================================================
   لعبة وزن المعادلات — كارت واحد بمرحلتين
   ١) كوّن: يختار جزيئات المتفاعلات فنطلّع النواتج
   ٢) وازن: يغيّر المعاملات فعدد الجزيئات على الناحيتين بيتغيّر
   الجزيئات كلها SVG (كرات + روابط) — مفيش صور خارجية
   ========================================================= */
(function () {
  'use strict';

  var EQUATIONS = [
    { type: 'اتحاد', r: ['H2', 'O2'], p: ['H2O'], pick: ['O2', 'N2', 'H2', 'CO2'] },
    { type: 'اتحاد', r: ['N2', 'H2'], p: ['NH3'], pick: ['H2', 'O2', 'N2', 'H2O'] },
    { type: 'تفكك', r: ['KClO3'], p: ['KCl', 'O2'], pick: ['KClO3', 'NaCl', 'H2O', 'H2'] },
    { type: 'احتراق', r: ['CH4', 'O2'], p: ['CO2', 'H2O'], pick: ['O2', 'CH4', 'H2', 'N2'] },
    { type: 'إحلال بسيط', r: ['Zn', 'HCl'], p: ['ZnCl2', 'H2'], pick: ['Zn', 'HCl', 'Cu', 'NaCl'] },
    { type: 'إحلال مزدوج', r: ['BaCl2', 'Na2SO4'], p: ['BaSO4', 'NaCl'], pick: ['BaCl2', 'Na2SO4', 'KNO3', 'HCl'] },
    { type: 'تعادل', r: ['H2SO4', 'NaOH'], p: ['Na2SO4', 'H2O'], pick: ['H2SO4', 'NaOH', 'HCl', 'KOH'] },
    { type: 'احتراق', r: ['C3H8', 'O2'], p: ['CO2', 'H2O'], pick: ['O2', 'C3H8', 'CO', 'H2'] },
    { type: 'أكسدة واختزال', r: ['Fe2O3', 'CO'], p: ['Fe', 'CO2'], pick: ['Fe2O3', 'CO', 'O2', 'C'] }
  ];

  var COLORS = {
    H: '#E9F0FA', C: '#4E5A6B', N: '#5B8DEF', O: '#E5484D', S: '#FFC06B',
    Cl: '#6FCF97', Na: '#A78BFA', K: '#FF9F6B', Zn: '#9AA7B8', Fe: '#C58B6B',
    Ba: '#7FD1C8', Cu: '#D08A5A', X: '#8DA0BA'
  };

  var NAMES = {
    H2: 'الهيدروجين', O2: 'الأكسجين', N2: 'النيتروجين', C: 'الكربون',
    H2O: 'الماء', NH3: 'الأمونيا', CH4: 'الميثان', CO: 'أول أكسيد الكربون',
    CO2: 'ثانى أكسيد الكربون', C3H8: 'البروبان',
    KClO3: 'كلورات البوتاسيوم', KCl: 'كلوريد البوتاسيوم',
    Zn: 'الزنك', ZnCl2: 'كلوريد الزنك', Cu: 'النحاس', Fe: 'الحديد',
    HCl: 'حمض الهيدروكلوريك', NaCl: 'كلوريد الصوديوم',
    BaCl2: 'كلوريد الباريوم', BaSO4: 'كبريتات الباريوم',
    Na2SO4: 'كبريتات الصوديوم', H2SO4: 'حمض الكبريتيك',
    NaOH: 'هيدروكسيد الصوديوم', KOH: 'هيدروكسيد البوتاسيوم',
    KNO3: 'نترات البوتاسيوم', Fe2O3: 'أكسيد الحديد الثلاثى'
  };
  var ELEM_AR = {
    H: 'الهيدروجين', C: 'الكربون', N: 'النيتروجين', O: 'الأكسجين', S: 'الكبريت',
    Cl: 'الكلور', K: 'البوتاسيوم', Na: 'الصوديوم', Zn: 'الزنك', Fe: 'الحديد',
    Ba: 'الباريوم', Cu: 'النحاس'
  };
  var NONMETAL = { H: 1, C: 1, N: 1, O: 1, S: 1, Cl: 1, P: 1, F: 1, Br: 1, I: 1 };

  /* ---------------- أدوات ---------------- */
  function parse(f) {
    var res = {}, stack = [res], i = 0;
    while (i < f.length) {
      var c = f.charAt(i);
      if (c === '(') { stack.push({}); i++; }
      else if (c === ')') {
        i++;
        var d = '';
        while (i < f.length && /\d/.test(f.charAt(i))) { d += f.charAt(i); i++; }
        var mult = d ? parseInt(d, 10) : 1;
        var top = stack.pop(), par = stack[stack.length - 1];
        for (var k in top) { par[k] = (par[k] || 0) + top[k] * mult; }
      } else if (/[A-Z]/.test(c)) {
        var sym = c; i++;
        if (i < f.length && /[a-z]/.test(f.charAt(i))) { sym += f.charAt(i); i++; }
        var n = '';
        while (i < f.length && /\d/.test(f.charAt(i))) { n += f.charAt(i); i++; }
        var cur = stack[stack.length - 1];
        cur[sym] = (cur[sym] || 0) + (n ? parseInt(n, 10) : 1);
      } else { i++; }
    }
    return stack[0];
  }

  function fmt(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function nm(f) { return NAMES[f] ? '<span class="an" dir="rtl">(' + NAMES[f] + ')</span>' : ''; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function col(sym) { return COLORS[sym] || '#8DA0BA'; }

  /* ---------------- رسم الجزيء ---------------- */
  function atomsOf(f) {
    var d = parse(f), keys = Object.keys(d), hub;
    if (keys.length === 1) hub = keys[0];
    else {
      var singles = keys.filter(function (k) { return d[k] === 1 && k !== 'H'; });
      var cand = singles.filter(function (k) { return NONMETAL[k]; });
      hub = cand.length ? cand[cand.length - 1] : (singles.length ? singles[singles.length - 1] : keys[0]);
    }
    var list = [hub];
    keys.forEach(function (k) {
      var n = d[k] - (k === hub ? 1 : 0);
      for (var i = 0; i < n; i++) list.push(k);
    });
    return list;
  }

  function layout(f) {
    var list = atomsOf(f), n = list.length, pts = [], r;
    if (n === 1) { r = 23; pts = [{ x: 50, y: 50 }]; }
    else if (n === 2) { r = 20; pts = [{ x: 29, y: 50 }, { x: 71, y: 50 }]; }
    else {
      r = n <= 5 ? 15 : (n <= 8 ? 12 : 9.5);
      var R = 50 - r - 3, k = n - 1, bent = (f === 'H2O' || f === 'SO2');
      pts = [{ x: 50, y: 50 }];
      for (var i = 0; i < k; i++) {
        var ang;
        if (k === 2) ang = bent ? [-142, -38][i] : [180, 0][i];
        else if (k === 3) ang = [-90, 30, 150][i];
        else if (k === 4) ang = [-90, 0, 90, 180][i];
        else ang = -90 + 360 * i / k;
        var rad = ang * Math.PI / 180;
        pts.push({ x: 50 + R * Math.cos(rad), y: 50 + R * Math.sin(rad) });
      }
    }
    for (var z = 0; z < pts.length; z++) {
      pts[z].x = 50 + (pts[z].x - 50) * 0.9;
      pts[z].y = 47 + (pts[z].y - 50) * 0.9;
    }
    r = r * 0.9;
    return { list: list, pts: pts, r: r };
  }

  function mix(hex, toWhite, amt) {
    var c = hex.replace('#', '');
    var r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
    var t = toWhite ? 255 : 0;
    function f(v) { return Math.round(v + (t - v) * amt); }
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }

  function molDefs() {
    var out = '<svg id="molDefs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">';
    Object.keys(COLORS).forEach(function (k) {
      var base = COLORS[k];
      out += '<radialGradient id="cg-' + k + '" cx="33%" cy="26%" r="84%">' +
        '<stop offset="0%" stop-color="' + mix(base, true, 0.62) + '"/>' +
        '<stop offset="34%" stop-color="' + mix(base, true, 0.16) + '"/>' +
        '<stop offset="70%" stop-color="' + base + '"/>' +
        '<stop offset="100%" stop-color="' + mix(base, false, 0.52) + '"/>' +
        '</radialGradient>';
    });
    out += '<radialGradient id="molShadow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#000000" stop-opacity=".42"/>' +
      '<stop offset="55%" stop-color="#000000" stop-opacity=".18"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity="0"/>' +
      '</radialGradient>';
    return out + '</svg>';
  }

  function sphere(p, r, sym) {
    var id = COLORS[sym] ? sym : 'X';
    return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="url(#cg-' + id + ')"/>' +
      '<ellipse cx="' + (p.x - r * 0.30).toFixed(1) + '" cy="' + (p.y - r * 0.36).toFixed(1) + '" rx="' + (r * 0.31).toFixed(1) +
      '" ry="' + (r * 0.25).toFixed(1) + '" fill="#FFFFFF" opacity=".42"/>' +
      '<circle cx="' + (p.x - r * 0.36).toFixed(1) + '" cy="' + (p.y - r * 0.42).toFixed(1) + '" r="' + (r * 0.11).toFixed(1) +
      '" fill="#FFFFFF" opacity=".85"/>';
  }

  function stick(a, b, w) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len, py = dx / len;
    if (py > 0) { px = -px; py = -py; }
    var off = w * 0.24;
    return '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) +
      '" stroke="#26303E" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"/>' +
      '<line x1="' + (a.x + px * off).toFixed(1) + '" y1="' + (a.y + py * off).toFixed(1) + '" x2="' + (b.x + px * off).toFixed(1) +
      '" y2="' + (b.y + py * off).toFixed(1) + '" stroke="#8598AE" stroke-width="' + (w * 0.42).toFixed(1) +
      '" stroke-linecap="round" opacity=".8"/>';
  }

  function moleculeSVG(f) {
    var g = layout(f);
    var i, s = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    var maxY = 0, ext = 0;
    for (i = 0; i < g.pts.length; i++) {
      maxY = Math.max(maxY, g.pts[i].y + g.r);
      ext = Math.max(ext, Math.abs(g.pts[i].x - 50) + g.r * 0.8);
    }
    s += '<ellipse cx="50" cy="' + Math.min(97, maxY + g.r * 0.14).toFixed(1) + '" rx="' + ext.toFixed(1) +
      '" ry="' + (g.r * 0.34).toFixed(1) + '" fill="url(#molShadow)"/>';
    if (g.pts.length === 2) s += stick(g.pts[0], g.pts[1], g.r * 0.5);
    else for (i = 1; i < g.pts.length; i++) s += stick(g.pts[0], g.pts[i], g.r * 0.5);
    var order = g.pts.map(function (p, k) { return k; });
    order.sort(function (a, b) {
      var d = g.pts[a].y - g.pts[b].y;
      if (Math.abs(d) > 0.5) return d;
      if (a === 0) return 1;
      if (b === 0) return -1;
      return 0;
    });
    order.forEach(function (k) { s += sphere(g.pts[k], g.r, g.list[k]); });
    return s + '</svg>';
  }

  var SIZES = [54, 40, 33, 29, 25];
  function sizeFor(count) { return SIZES[Math.min(count, 5) - 1] || 22; }

  function copies(f, count, anim) {
    var sz = sizeFor(count), one = '';
    var inner = moleculeSVG(f);
    for (var i = 0; i < count; i++) {
      one += '<span class="mOne" style="width:' + sz + 'px;height:' + sz + 'px">' + inner + '</span>';
    }
    return '<span class="mGrp' + (count > 2 ? '' : ' one') + '">' + one + '</span>';
  }

  var ARROW = '<svg width="15" height="11" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h18"/><path d="M14 2l6 6-6 6"/></svg>';
  var PLUS = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>';

  if (!document.getElementById('molDefs')) {
    document.body.insertAdjacentHTML('beforeend', molDefs());
  }

  var root = document.getElementById('balStage');
  if (!root) return;
  var stepsEl = document.getElementById('balSteps');
  var pagerEl = document.getElementById('balPager');
  var backBtn = document.getElementById('balBack');

  var state = {
    i: 0,
    stage: 1,
    prog: EQUATIONS.map(function () { return { sel: [], revealed: false, anim: false, pending: false, coef: null, solved: false, msg: '', msgKind: '', culprit: -1 }; })
  };

  function eq() { return EQUATIONS[state.i]; }
  function pr() { return state.prog[state.i]; }
  function coefs() {
    var p = pr(), e = eq();
    if (!p.coef) p.coef = e.r.concat(e.p).map(function () { return 1; });
    return p.coef;
  }

  function tally() {
    var e = eq(), c = coefs(), L = {}, R = {}, order = [];
    e.r.forEach(function (f, i) {
      var d = parse(f);
      Object.keys(d).forEach(function (k) {
        if (order.indexOf(k) < 0) order.push(k);
        L[k] = (L[k] || 0) + d[k] * c[i];
      });
    });
    e.p.forEach(function (f, j) {
      var d = parse(f);
      Object.keys(d).forEach(function (k) {
        if (order.indexOf(k) < 0) order.push(k);
        R[k] = (R[k] || 0) + d[k] * c[e.r.length + j];
      });
    });
    var ok = order.every(function (k) { return (L[k] || 0) === (R[k] || 0); });
    return { order: order, L: L, R: R, ok: ok };
  }

  /* ---------------- التقييم والشرح ---------------- */
  function speciesWith(el, side) {
    var e = eq(), out = [];
    var arr = side === 'L' ? e.r : e.p;
    arr.forEach(function (f, j) {
      if (parse(f)[el]) out.push({ f: f, i: (side === 'L' ? 0 : e.r.length) + j, n: parse(f)[el] });
    });
    return out;
  }

  function tallyLine(t) {
    return t.order.map(function (k) {
      return '<span dir="ltr">' + k + ' ' + (t.L[k] || 0) + ' = ' + (t.R[k] || 0) + '</span>';
    }).join(' · ');
  }

  function evaluate() {
    var t = tally(), c = coefs(), e = eq(), p = pr();
    p.culprit = -1;
    if (t.ok) {
      var g = c.reduce(function (a, b) { return gcd(a, b); });
      if (g > 1) {
        p.msgKind = 'bad';
        p.msg = 'الأرقام متساوية بس مش أصغر نسبة — كلها بتتقسم على ' + g + '. صغّرها.';
        return;
      }
      p.msgKind = 'ok';
      p.msg = 'مظبوطة ✓ عدد الذرات متساوي على الناحيتين: ' + tallyLine(t) + '.';
      return;
    }
    var bad = t.order.filter(function (k) { return (t.L[k] || 0) !== (t.R[k] || 0); });
    var k = bad[0], l = t.L[k] || 0, r = t.R[k] || 0;
    var short = l < r ? 'L' : 'R';
    var cands = speciesWith(k, short);
    cands.sort(function (a, b) { return a.n - b.n; });
    var who = cands.length ? cands[0] : null;
    if (who) p.culprit = who.i;
    p.msgKind = 'bad';
    p.msg = 'مش مظبوطة — ' + (ELEM_AR[k] || k) + ': ' + l + ' في الشمال و' + r + ' في اليمين' +
      (who ? ' · راجع معامل ' + fmt(who.f) : '') +
      (bad.length > 1 ? ' · وكمان ' + (ELEM_AR[bad[1]] || bad[1]) + ' مش متساوي' : '') + '.';
  }

  /* ---------------- رسم الشاشة ---------------- */
  function renderSteps() {
    var p = pr();
    Array.prototype.forEach.call(stepsEl.querySelectorAll('.step'), function (b) {
      var s = +b.getAttribute('data-step');
      b.classList.toggle('on', s === state.stage);
      b.classList.toggle('done', s === 1 ? p.revealed || p.solved : p.solved);
      b.classList.toggle('locked', s === 2 && !(p.revealed || p.solved));
    });
  }

  function renderPager() {
    var e = eq();
    pagerEl.innerHTML =
      '<button class="pgBtn" type="button" data-nav="-1" aria-label="المعادلة السابقة"' + (state.i === 0 ? ' disabled' : '') + '>' +
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<span class="pgLbl">' + e.type + ' <span class="cnt">' + (state.i + 1) + ' / ' + EQUATIONS.length + '</span></span>' +
      '<button class="pgBtn" type="button" data-nav="1" aria-label="المعادلة اللي بعدها"' + (state.i === EQUATIONS.length - 1 ? ' disabled' : '') + '>' +
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button>';
  }

  function renderStage1() {
    var e = eq(), p = pr();
    var picks = e.pick.map(function (f) {
      return '<button class="pmol' + (p.sel.indexOf(f) > -1 ? ' on' : '') + '" type="button" data-pick="' + f + '">' +
        '<span class="mOne" style="width:100%;height:auto;aspect-ratio:1">' + moleculeSVG(f) + '</span>' +
        '<span class="fm">' + fmt(f) + '</span>' + nm(f) + '</button>';
    }).join('');

    var left = p.sel.length
      ? p.sel.map(function (f) { return '<span class="mBlock"><span class="mGrp one"><span class="mOne" style="width:' + sizeFor(1) + 'px;height:' + sizeFor(1) + 'px">' + moleculeSVG(f) + '</span></span><span class="mCap"><span class="mCapTop"><span class="fm">' + fmt(f) + '</span></span>' + nm(f) + '</span></span>'; }).join('<span class="mOp">' + PLUS + '</span>')
      : '<span class="qSlot">؟</span>';

    var right = p.revealed
      ? e.p.map(function (f) { return '<span class="mBlock' + (p.anim ? ' in' : '') + '"><span class="mGrp one"><span class="mOne" style="width:' + sizeFor(1) + 'px;height:' + sizeFor(1) + 'px">' + moleculeSVG(f) + '</span></span><span class="mCap"><span class="mCapTop"><span class="fm">' + fmt(f) + '</span></span>' + nm(f) + '</span></span>'; }).join('<span class="mOp">' + PLUS + '</span>')
      : '<span class="qSlot">؟</span>';

    var acts = p.revealed
      ? '<button class="bbtn ghost" type="button" data-act="clear">امسح</button>' +
        '<button class="bbtn primary" type="button" data-act="check1"' + (p.pending ? ' disabled' : '') + '>' + (p.pending ? 'بنجهّز الوزن…' : 'اتأكد') + '</button>'
      : '<button class="bbtn ghost" type="button" data-act="clear">امسح</button>' +
        '<button class="bbtn primary" type="button" data-act="reveal"' + (p.sel.length ? '' : ' disabled') + '>طلّع النواتج</button>';

    var stateHtml = p.msg
      ? '<div class="state ' + p.msgKind + '">' + p.msg + '</div>'
      : '<div class="state idle">دوس على جزيئات المتفاعلات اللي بتدخل التفاعل</div>';

    root.innerHTML =
      '<div class="panel">' +
        '<div class="pHead"><div class="pTitle">كوّن المعادلة</div><div class="pMeta">المرحلة ١</div></div>' +
        '<div class="prompt">اختار جزيئات المتفاعلات، وبعدين دوس «طلّع النواتج» عشان تشوف النواتج.</div>' +
        '<div class="pickMols">' + picks + '</div>' +
        '<div class="eqStage' + (p.sel.length ? '' : ' bare') + '">' + left + '<span class="mOp">' + ARROW + '</span>' + right + '</div>' +
        stateHtml +
        '<div class="acts">' + acts + '</div>' +
      '</div>';
    p.anim = false;
  }

  function renderStage2() {
    var e = eq(), p = pr(), c = coefs(), t = tally();
    var parts = [], idx = 0;
    e.r.forEach(function (f, i) {
      if (i) parts.push('<span class="mOp">' + PLUS + '</span>');
      parts.push(block(idx++, f, c, p.culprit === idx - 1));
    });
    parts.push('<span class="mOp">' + ARROW + '</span>');
    e.p.forEach(function (f, j) {
      if (j) parts.push('<span class="mOp">' + PLUS + '</span>');
      parts.push(block(idx++, f, c, p.culprit === idx - 1));
    });

    var rows = t.order.map(function (k) {
      var a = t.L[k] || 0, b = t.R[k] || 0;
      return '<span class="tRow ' + (a === b ? 'ok' : 'no') + '" dir="ltr"><b>' + k + '</b>' + a + ' : ' + b + '</span>';
    }).join('');

    var stateHtml, acts;
    if (p.msg) {
      stateHtml = '<div class="state ' + p.msgKind + '">' + p.msg + '</div>';
    } else if (t.ok) {
      var g = c.reduce(function (a, b) { return gcd(a, b); });
      stateHtml = '<div class="state ok">' + (g > 1 ? 'متوازنة، بس مش أصغر نسبة' : 'وزن مظبوط ✓ — دوس «اتأكد»') + '</div>';
    } else {
      stateHtml = '<div class="state idle">لسه مش موزونة — شوف العناصر اللي بالأصفر فوق</div>';
    }

    if (p.solved && state.i < EQUATIONS.length - 1) {
      acts = '<button class="bbtn ghost" type="button" data-act="reset">صفّر</button>' +
        '<button class="bbtn primary" type="button" data-act="next">المعادلة اللي بعدها</button>';
    } else if (p.solved) {
      acts = '<button class="bbtn ghost" type="button" data-act="reset">صفّر</button>' +
        '<button class="bbtn primary" type="button" data-act="restart">من الأول</button>';
    } else {
      acts = '<button class="bbtn ghost" type="button" data-act="reset">صفّر</button>' +
        '<button class="bbtn primary" type="button" data-act="check2">اتأكد</button>';
    }

    root.innerHTML =
      '<div class="panel">' +
        '<div class="pHead"><div class="pTitle">وازن المعادلة</div><div class="pMeta">المرحلة ٢</div></div>' +
        '<div class="prompt">غيّر المعامل اللي قبل كل مادة بـ − و + لحد ما عدد ذرات كل عنصر يتساوى على الناحيتين.</div>' +
        '<div class="eqStage">' + parts.join('') + '</div>' +
        '<div class="tally">' + rows + '</div>' +
        stateHtml +
        '<div class="acts">' + acts + '</div>' +
      '</div>';
  }

  function block(i, f, c, culprit) {
    return '<span class="mBlock' + (culprit ? ' culprit' : '') + '">' +
      copies(f, c[i]) +
      '<span class="coef">' +
      '<button class="cb" type="button" data-bump="' + i + '" data-d="-1" aria-label="تقليل">−</button>' +
      '<button class="cb" type="button" data-bump="' + i + '" data-d="1" aria-label="زيادة">+</button>' +
      '</span>' +
      '<span class="mCap"><span class="mCapTop"><span class="cf">' + c[i] + '</span><span class="fm">' + fmt(f) + '</span></span>' + nm(f) + '</span>' +
      '</span>';
  }

  function render() {
    renderSteps();
    renderPager();
    if (state.stage === 1) renderStage1(); else renderStage2();
  }

  /* ---------------- أفعال ---------------- */
  var chainT = null;

  function togglePick(f) {
    var p = pr();
    clearTimeout(chainT);
    p.pending = false;
    var k = p.sel.indexOf(f);
    if (k > -1) p.sel.splice(k, 1); else p.sel.push(f);
    p.revealed = false;
    p.msg = '';
    render();
  }

  function check1() {
    var e = eq(), p = pr();
    clearTimeout(chainT);
    p.pending = false;
    var a = p.sel.slice().sort().join('|');
    var b = e.r.slice().sort().join('|');
    if (a === b) {
      p.msg = 'صح! المتفاعلات مظبوطة — نروح للوزن.';
      p.msgKind = 'ok';
      p.revealed = true;
      p.anim = false;
      render();
      setTimeout(function () {
        if (state.stage !== 1) return;   // لو هو قلب المرحلة بنفسه، مانغيّرهاش عليه
        state.stage = 2;
        p.msg = '';
        render();
      }, 850);
    } else {
      p.msg = 'مش صح — فيه حاجة زيادة أو ناقصة. راجع اختيارك وجرّب تانى.';
      p.msgKind = 'bad';
      render();
    }
  }

  function bump(i, d) {
    var c = coefs(), p = pr();
    c[i] = Math.min(9, Math.max(1, c[i] + d));
    p.solved = false; p.msg = ''; p.culprit = -1;
    render();
  }

  function doAct(act) {
    var p = pr();
    if (act === 'clear') { clearTimeout(chainT); p.sel = []; p.revealed = false; p.pending = false; p.msg = ''; render(); return; }
    if (act === 'reveal') {
      if (!p.sel.length) return;
      p.revealed = true; p.anim = true; p.msg = ''; p.pending = true;
      render();
      clearTimeout(chainT);
      chainT = setTimeout(function () { p.pending = false; check1(); }, 1500);
      return;
    }
    if (act === 'check1') { check1(); return; }
    if (act === 'reset') { p.coef = null; p.solved = false; p.msg = ''; p.culprit = -1; render(); return; }
    if (act === 'check2') {
      evaluate();
      p.solved = tally().ok && p.msgKind === 'ok';
      render();
      return;
    }
    if (act === 'next') { go(1); return; }
    if (act === 'restart') {
      state.i = 0; state.stage = 1;
      state.prog = EQUATIONS.map(function () { return { sel: [], revealed: false, anim: false, pending: false, coef: null, solved: false, msg: '', msgKind: '', culprit: -1 }; });
      render();
      return;
    }
  }

  function go(d) {
    clearTimeout(chainT);
    var n = state.i + d;
    if (n < 0 || n >= EQUATIONS.length) return;
    state.i = n;
    state.stage = state.prog[n].revealed || state.prog[n].solved ? 2 : 1;
    state.prog[n].msg = '';
    render();
  }

  root.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-pick]');
    if (el) { togglePick(el.getAttribute('data-pick')); return; }
    el = ev.target.closest('[data-bump]');
    if (el) { bump(+el.getAttribute('data-bump'), +el.getAttribute('data-d')); return; }
    el = ev.target.closest('[data-act]');
    if (el && !el.hasAttribute('disabled')) { doAct(el.getAttribute('data-act')); return; }
  });

  pagerEl.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-nav]');
    if (el && !el.hasAttribute('disabled')) go(+el.getAttribute('data-nav'));
  });

  stepsEl.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-step]');
    if (!el) return;
    var s = +el.getAttribute('data-step');
    var p = pr();
    if (s === 2 && !(p.revealed || p.solved)) return;
    state.stage = s;
    render();
  });

  if (backBtn) backBtn.addEventListener('click', function () { location.hash = '#/home'; });

  render();
})();
