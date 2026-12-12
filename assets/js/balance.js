/* =========================================================
   لعبة وزن المعادلات — كارت واحد بمرحلتين
   ١) كوّن: يختار المتفاعلات فنطلّع النواتج
   ٢) وازن: يظبّط المعاملات لحد ما الذرات تتساوى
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

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  var root = document.getElementById('balStage');
  if (!root) return;
  var stepsEl = document.getElementById('balSteps');
  var pagerEl = document.getElementById('balPager');
  var backBtn = document.getElementById('balBack');

  var state = {
    i: 0,
    stage: 1,
    prog: EQUATIONS.map(function () { return { sel: [], revealed: false, coef: null, solved: false, msg: '', msgKind: '' }; })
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

  /* ---------------- رسم ---------------- */
  function spHtml(i, f, c) {
    return '<span class="sp">' +
      '<span class="coef">' +
      '<button class="cb" type="button" data-bump="' + i + '" data-d="-1" aria-label="تقليل">−</button>' +
      '<span class="cv">' + c[i] + '</span>' +
      '<button class="cb" type="button" data-bump="' + i + '" data-d="1" aria-label="زيادة">+</button>' +
      '</span><span class="fx">' + fmt(f) + '</span></span>';
  }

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
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button>' +
      '<span class="pgLbl">' + e.type + ' · ' + (state.i + 1) + ' / ' + EQUATIONS.length + '</span>' +
      '<button class="pgBtn" type="button" data-nav="1" aria-label="المعادلة اللي بعدها"' + (state.i === EQUATIONS.length - 1 ? ' disabled' : '') + '>' +
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>';
  }

  function renderStage1() {
    var e = eq(), p = pr();
    var picks = e.pick.map(function (f) {
      return '<button class="pc' + (p.sel.indexOf(f) > -1 ? ' on' : '') + '" type="button" data-pick="' + f + '">' + fmt(f) + '</button>';
    }).join('');
    var left = p.sel.length
      ? p.sel.map(function (f) { return '<span class="fx">' + fmt(f) + '</span>'; }).join('<span class="op">+</span>')
      : '<span class="qmark">؟</span>';
    var right = p.revealed
      ? e.p.map(function (f) { return '<span class="fx in">' + fmt(f) + '</span>'; }).join('<span class="op">+</span>')
      : '<span class="qmark">؟</span>';

    var acts = p.revealed
      ? '<button class="bbtn ghost" type="button" data-act="clear">امسح</button>' +
        '<button class="bbtn primary" type="button" data-act="check1">اتأكد</button>'
      : '<button class="bbtn ghost" type="button" data-act="clear">امسح</button>' +
        '<button class="bbtn primary" type="button" data-act="reveal"' + (p.sel.length ? '' : ' disabled') + '>طلّع النواتج</button>';

    var stateHtml = p.msg
      ? '<div class="state ' + p.msgKind + '">' + p.msg + '</div>'
      : '<div class="state idle">اختار المتفاعلات من القايمة فوق</div>';

    root.innerHTML =
      '<div class="panel">' +
        '<div class="pHead"><div class="pTitle">كوّن المعادلة</div><div class="pMeta">المرحلة ١</div></div>' +
        '<div class="prompt">اختار المتفاعلات اللي بتدخل التفاعل، وبعدين دوس «طلّع النواتج» عشان تشوف النواتج.</div>' +
        '<div class="pick">' + picks + '</div>' +
        '<div class="eqBox">' + left + '<span class="op">→</span>' + right + '</div>' +
        stateHtml +
        '<div class="acts">' + acts + '</div>' +
      '</div>';
  }

  function renderStage2() {
    var e = eq(), p = pr(), c = coefs(), t = tally();
    var parts = [], idx = 0;
    e.r.forEach(function (f, i) {
      if (i) parts.push('<span class="op">+</span>');
      parts.push(spHtml(idx++, f, c));
    });
    parts.push('<span class="op">→</span>');
    e.p.forEach(function (f, j) {
      if (j) parts.push('<span class="op">+</span>');
      parts.push(spHtml(idx++, f, c));
    });

    var rows = t.order.map(function (k) {
      var a = t.L[k] || 0, b = t.R[k] || 0;
      return '<span class="tRow ' + (a === b ? 'ok' : 'no') + '" dir="ltr"><b>' + k + '</b>' + a + ' : ' + b + '</span>';
    }).join('');

    var stateHtml, acts;
    if (t.ok) {
      var g = c.reduce(function (a, b) { return gcd(a, b); });
      stateHtml = '<div class="state ok">' + (g > 1
        ? 'متوازنة، بس مش أصغر نسبة — اقسم الأرقام على ' + g
        : (p.solved ? 'تمام! دي معادلة موزونة صح' : 'وزن مظبوط ✓')) + '</div>';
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
        '<div class="prompt">ظبّط الرقم اللي قبل كل مادة بـ + و − لحد ما عدد ذرات كل عنصر يتساوى على الناحيتين.</div>' +
        '<div class="eqEdit">' + parts.join('') + '</div>' +
        '<div class="tally">' + rows + '</div>' +
        stateHtml +
        '<div class="acts">' + acts + '</div>' +
      '</div>';
  }

  function render() {
    renderSteps();
    renderPager();
    if (state.stage === 1) renderStage1(); else renderStage2();
  }

  /* ---------------- أفعال ---------------- */
  function togglePick(f) {
    var p = pr();
    var k = p.sel.indexOf(f);
    if (k > -1) p.sel.splice(k, 1); else p.sel.push(f);
    p.revealed = false;
    p.msg = '';
    render();
  }

  function check1() {
    var e = eq(), p = pr();
    var a = p.sel.slice().sort().join('|');
    var b = e.r.slice().sort().join('|');
    if (a === b) {
      p.msg = 'صح! المتفاعلات مظبوطة — نروح للوزن.';
      p.msgKind = 'ok';
      p.revealed = true;
      render();
      setTimeout(function () {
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
    p.solved = false;
    render();
  }

  function doAct(act) {
    var p = pr();
    if (act === 'clear') { p.sel = []; p.revealed = false; p.msg = ''; render(); return; }
    if (act === 'reveal') { if (!p.sel.length) return; p.revealed = true; p.msg = ''; render(); return; }
    if (act === 'check1') { check1(); return; }
    if (act === 'reset') { p.coef = null; p.solved = false; render(); return; }
    if (act === 'check2') {
      var t = tally();
      if (!t.ok) { p.msg = 'bad'; render(); return; }
      p.solved = true;
      render();
      return;
    }
    if (act === 'next') { go(1); return; }
    if (act === 'restart') { state.i = 0; state.stage = 1; state.prog = EQUATIONS.map(function () { return { sel: [], revealed: false, coef: null, solved: false, msg: '', msgKind: '' }; }); render(); return; }
  }

  function go(d) {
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
