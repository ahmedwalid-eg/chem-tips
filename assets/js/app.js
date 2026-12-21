/* =========================================================
   كيمياء — app.js
   welcome  ->  home  ->  الجدول الدورى  ->  كارت العنصر  ->  توزيع الإلكترونات
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ELS = window.ELEMENTS || [];
  var CATS = window.CATS || {};
  var CAT_ORDER = ['alkali', 'alkaline', 'transition', 'lanth', 'actin', 'halogen', 'noble', 'metalloid', 'nonmetal', 'other'];
  var SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
  var byN = {};
  ELS.forEach(function (e) { byN[e.n] = e; });

  /* ---------------- helpers ---------------- */
  function hexRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function rgba(h, a) { var c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function lighten(h, amt) {
    var c = hexRgb(h);
    var f = c.map(function (v) { return Math.round(v + (255 - v) * amt); });
    return 'rgb(' + f.join(',') + ')';
  }
  function catOf(e) { return CATS[e.cat] || { ar: '—', c: '#94A3B8' }; }
  function massTxt(e) {
    if (e.mass == null) return '—';
    var s = (Math.round(e.mass * 1000) / 1000).toFixed(3);
    return s + ' u';
  }
  function econfTxt(e) {
    return (e.econf || '—').replace(/([spdf])(\d+)/g, '$1<sup>$2</sup>');
  }
  function shellsTxt(e) {
    return (e.shells || []).map(function (c, i) { return SHELL_NAMES[i] + ' ' + c; }).join(' · ');
  }
  function densityTxt(e) {
    if (e.density == null) return '—';
    return e.density + ' ' + (e.dunit || '');
  }
  function meltTxt(e) {
    if (e.melt == null) return '—';
    return e.melt + ' °C';
  }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }

  /* ---------------- routing ---------------- */
  var screens = {
    welcome: $('#s-welcome'),
    home: $('#s-home'),
    table: $('#s-table'),
    balance: $('#s-balance'),
    elec: $('#s-elec')
  };
  var currentView = null;

  function showView(name) {
    Object.keys(screens).forEach(function (k) {
      if (k === 'elec') return;
      screens[k].classList.toggle('active', k === name);
    });
    currentView = name;
  }

  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h ? h.split('/') : [];
    return { view: parts[0] || 'welcome', n: parts[1] ? parseInt(parts[1], 10) : null, sub: parts[2] || '' };
  }

  function route() {
    var r = parseHash();
    if (r.view === 'table') {
      showView('table');
      if (r.n && byN[r.n]) {
        openSheet(byN[r.n], pendingCell);
        if (r.sub === 'e') openElectrons(byN[r.n]); else closeElectrons(true);
      } else {
        closeSheet(true);
        closeElectrons(true);
      }
    } else if (r.view === 'balance') {
      showView('balance');
      closeSheet(true);
      closeElectrons(true);
    } else if (r.view === 'home') {
      showView('home');
      closeSheet(true);
      closeElectrons(true);
    } else {
      showView('welcome');
      closeSheet(true);
      closeElectrons(true);
    }
    pendingCell = null;
  }

  /* التنقل: pushState مرة واحدة لكل شاشة، والتغييرات الداخلية replaceState
     عشان زرار الرجوع يرجع خطوة واحدة بس مش خطوة لكل تغيير */
  function navHash(hash, mode) {
    if (!hash || hash === location.hash) { route(); return; }
    try {
      if (mode === 'replace') history.replaceState({ app: 1 }, '', hash);
      else history.pushState({ app: 1 }, '', hash);
    } catch (e) { location.hash = hash; return; }
    route();
  }
  function go(hash) { navHash(hash, 'push'); }
  function goReplace(hash) { navHash(hash, 'replace'); }
  /* رجوع خطوة واحدة بس: لو إحنا جوه الموقع نرجّع للشاشة اللى قبلها */
  function goBack(fallback) {
    if (history.state && history.state.app && history.length > 1) { history.back(); return; }
    go(fallback);
  }

  /* ---------------- build periodic table ---------------- */
  var grid = $('#ptable');
  var gnums = $('#gnums');

  function buildTable() {
    var i;
    for (i = 1; i <= 18; i++) {
      var g = document.createElement('div');
      g.className = 'gn';
      g.textContent = i;
      gnums.appendChild(g);
    }

    function placeholder(x, y, label, key) {
      var d = document.createElement('div');
      d.className = 'el ph';
      d.style.gridColumn = x;
      d.style.gridRow = y;
      d.style.background = rgba(CATS[key].c, 0.10);
      d.style.borderColor = rgba(CATS[key].c, 0.4);
      d.style.color = lighten(CATS[key].c, 0.2);
      d.textContent = label;
      grid.appendChild(d);
    }
    placeholder(3, 6, '57–71', 'lanth');
    placeholder(3, 7, '89–103', 'actin');

    ELS.forEach(function (e) {
      var c = catOf(e);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'el';
      b.dataset.n = e.n;
      b.style.gridColumn = e.x;
      b.style.gridRow = e.y;
      b.style.background = rgba(c.c, 0.21);
      b.style.borderColor = rgba(c.c, 0.5);
      b.setAttribute('aria-label', e.ar + ' — ' + e.en + ' — ' + e.n);
      b.innerHTML = '<span class="sym">' + e.sym + '</span><span class="num">' + e.n + '</span>';
      grid.appendChild(b);
    });

    grid.addEventListener('click', function (ev) {
      var cell = ev.target.closest('.el');
      if (!cell || !cell.dataset.n) return;
      pendingCell = cell;
      goReplace('#/table/' + cell.dataset.n);
    });
  }

  function sizeGrid() {
    var w = grid.parentNode.clientWidth;
    var cs = getComputedStyle(grid);
    var gap = parseFloat(cs.columnGap || cs.gap) || 1;
    var cell = Math.floor(((w - gap * 17) / 18) * 100) / 100;
    grid.style.setProperty('--cell', cell + 'px');
    grid.style.setProperty('--gap', gap + 'px');
    gnums.style.setProperty('--cell', cell + 'px');
    gnums.style.setProperty('--gap', gap + 'px');
  }

  /* ---------------- chips + legend ---------------- */
  var activeCat = null;

  function buildChips() {
    var wrap = $('#chips');
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'chip on';
    all.dataset.cat = '';
    all.textContent = 'الكل';
    wrap.appendChild(all);
    CAT_ORDER.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.cat = k;
      b.textContent = CATS[k].ar;
      wrap.appendChild(b);
    });
    wrap.addEventListener('click', function (ev) {
      var c = ev.target.closest('.chip');
      if (!c) return;
      activeCat = c.dataset.cat || null;
      Array.prototype.forEach.call(wrap.children, function (x) { x.classList.toggle('on', x === c); });
      filterTable();
    });

    var lg = $('#legend');
    CAT_ORDER.forEach(function (k) {
      var d = document.createElement('div');
      d.className = 'lg';
      d.dataset.cat = k;
      d.innerHTML = '<i style="background:' + CATS[k].c + '"></i><span>' + CATS[k].ar + '</span>';
      lg.appendChild(d);
    });
  }

  /* ---------------- search / filter ---------------- */
  var q = $('#q');

  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[\u064B-\u0652\u0640]/g, '').trim();
  }

  function filterTable() {
    var term = norm(q.value);
    $('#q').parentNode.classList.toggle('has', !!q.value);
    var hits = 0;
    Array.prototype.forEach.call(grid.querySelectorAll('.el'), function (cell) {
      if (!cell.dataset.n) return;
      var e = byN[cell.dataset.n];
      var ok = true;
      if (activeCat) ok = e.cat === activeCat;
      if (ok && term) {
        ok = norm(e.ar).indexOf(term) > -1 ||
          norm(e.en).indexOf(term) > -1 ||
          norm(e.sym).indexOf(term) > -1 ||
          String(e.n) === term;
      }
      cell.classList.toggle('dim', !ok);
      if (ok) hits++;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.lg'), function (l) {
      l.classList.toggle('off', !!activeCat && l.dataset.cat !== activeCat);
    });
    $('#tblFoot').textContent = term
      ? (hits ? hits + ' عنصر مطابق' : 'مفيش عنصر بالاسم ده')
      : 'دوس على أى عنصر يفتح الكارت';
  }

  /* ---------------- sheet ---------------- */
  var sheetWrap = $('#sheetWrap');
  var sheet = $('#sheet');
  var sheetInner = $('#sheetInner');
  var scrim = $('#scrim');
  var sheetOpen = false;
  var currentN = null;
  var lastSrc = null;
  var pendingCell = null;

  var ICONS = {
    diamond: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 9-7 9-7-9z"/></svg>',
    spark: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18"/></svg>',
    drop: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>'
  };
  var ICON_KEYS = ['diamond', 'spark', 'drop'];

  function miniOrbit(e) {
    var shells = e.shells || [];
    var col = catOf(e).c;
    var S = 84, c = 42;
    var rMin = 13, rMax = 37;
    var radii = shells.map(function (_, i) {
      return shells.length === 1 ? 24 : rMin + (rMax - rMin) * i / (shells.length - 1);
    });
    var out = '<svg class="mini" width="78" height="78" viewBox="0 0 84 84">';
    radii.forEach(function (r) { out += '<circle cx="42" cy="42" r="' + r.toFixed(1) + '" fill="none" stroke="rgba(255,255,255,.11)" stroke-width="1"/>'; });
    shells.forEach(function (count, i) {
      var r = radii[i];
      for (var j = 0; j < count; j++) {
        var a = (-90 + 360 * j / count) * Math.PI / 180;
        var x = (42 + r * Math.cos(a)).toFixed(1);
        var y = (42 + r * Math.sin(a)).toFixed(1);
        out += '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="' + rgba(col, 0.16) + '"/>';
        out += '<circle cx="' + x + '" cy="' + y + '" r="2.1" fill="' + lighten(col, 0.35) + '"/>';
      }
    });
    out += '<circle cx="42" cy="42" r="4.8" fill="' + rgba(col, 0.16) + '" stroke="' + rgba(col, 0.85) + '" stroke-width="1"/>';
    out += '<text x="42" y="43.9" text-anchor="middle" font-family="Noto Sans" font-size="4.6" font-weight="700" fill="' + lighten(col, 0.5) + '">' + e.n + '</text>';
    out += '</svg>';
    return out;
  }

  function renderSheet(e) {
    var c = catOf(e);
    var col = c.c;
    var light = lighten(col, 0.35);
    var where = (e.where || []).slice(0, 3).map(function (w, i) {
      return '<div class="whereRow"><span class="ic">' + ICONS[ICON_KEYS[i % 3]] + '</span><span class="tx">' + w + '</span></div>';
    }).join('');

    var html = '';
    html += '<div class="chead">';
    html += '<div class="badge" style="background:' + rgba(col, 0.16) + ';border:1px solid ' + rgba(col, 0.55) + ';color:' + light + '">' + e.sym + '</div>';
    html += '<div class="names"><div class="arName">' + e.ar + '</div><div class="enName">' + e.en + '</div></div>';
    html += '<button class="closeBtn" type="button" data-close aria-label="قفل">✕</button>';
    html += '</div>';

    html += '<div class="pills">';
    html += '<div class="pill" style="background:' + rgba(col, 0.13) + ';border:1px solid ' + rgba(col, 0.34) + ';color:' + light + '"><i style="background:' + col + '"></i>' + c.ar + '</div>';
    html += '<div class="pill gh">الدورة ' + (e.period != null ? e.period : '—') + '</div>';
    html += '<div class="pill gh">المجموعة ' + (e.group != null ? e.group : '—') + '</div>';
    html += '</div>';

    html += '<div class="stats">';
    html += '<div class="stat"><span class="k">العدد الذرى</span><span class="v">' + e.n + '</span></div>';
    html += '<div class="stat"><span class="k">الكتلة الذرية</span><span class="v ltr">' + massTxt(e) + '</span></div>';
    html += '<div class="stat"><span class="k">التوزيع الإلكترونى</span><span class="v ltr">' + econfTxt(e) + '</span></div>';
    html += '<div class="stat"><span class="k">الحالة عند 25°م</span><span class="v">' + (e.phase || '—') + '</span></div>';
    html += '<div class="stat"><span class="k">الكثافة</span><span class="v ltr">' + densityTxt(e) + '</span></div>';
    html += '<div class="stat"><span class="k">درجة الانصهار</span><span class="v ltr">' + meltTxt(e) + '</span></div>';
    html += '</div>';

    html += '<button class="orb tapme" type="button" id="orbBtn" aria-label="توزيع الإلكترونات">';
    html += '<div class="orbTxt"><div class="k">توزيع المدارات</div><div class="v">' + shellsTxt(e) + '</div>';
    html += '<div class="s"><b>دوس</b> تشوف الإلكترونات بتتملى واحدة واحدة</div></div>';
    html += '<svg class="cardAtom" id="cardAtom" viewBox="0 0 400 400" aria-hidden="true"></svg>';
    html += '<span class="orbGo"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></span>';
    html += '</button>';

    if (where) {
      html += '<div class="block where"><div class="k"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>فين بنلاقيه في حياتنا</div>' + where + '</div>';
    }
    if (e.fact) {
      html += '<div class="block fact"><div class="k">معلومة غريبة</div><div class="v">' + e.fact + '</div>';
      if (e.factSrc) html += '<div class="src">المصدر: <a href="' + e.factSrc + '" target="_blank" rel="noopener">' + (e.uncertain ? 'معلومات متوقعة، مش مؤكدة' : 'ويكيبيديا') + '</a></div>';
      html += '</div>';
    }
    html += '<div class="hint"><s></s>اسحب من فوق لتحت عشان تقفل الكارت<s></s></div>';

    sheetInner.innerHTML = html;
    sheetInner.scrollTop = 0;
    sheetInner.querySelector('[data-close]').addEventListener('click', function () { closeSheetRoute(); });
    var ca = document.getElementById('cardAtom');
    if (ca) paintAtom(ca, e, { rmin: 92, rmax: 176, flat: 0.34, er: 19, nrMin: 26, nrMax: 40 });
    var orb = $('#orbBtn');
    if (orb) orb.addEventListener('click', function () { go('#/table/' + e.n + '/e'); });
  }

  function openSheet(e, cell) {
    if (sheetOpen && currentN === e.n) return;
    var wasOpen = sheetOpen;
    renderSheet(e);
    currentN = e.n;
    sheetWrap.hidden = false;

    if (!wasOpen) {
      var panel = sheet;
      panel.style.transition = 'none';
      panel.style.transform = 'none';
      panel.style.opacity = '1';
      panel.classList.remove('open');

      var tr = panel.getBoundingClientRect();
      var sr = cell ? cell.getBoundingClientRect() : { left: tr.width / 2, top: tr.height - 40, width: 24, height: 24 };
      lastSrc = sr;
      var sx = Math.max(0.02, sr.width / tr.width);
      var sy = Math.max(0.02, sr.height / tr.height);
      var dx = (sr.left + sr.width / 2) - (tr.left + tr.width / 2);
      var dy = (sr.top + sr.height / 2) - (tr.top + tr.height / 2);
      panel.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
      panel.style.opacity = '0.35';
      panel.style.borderRadius = '10px';

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          panel.style.transition = 'transform .44s cubic-bezier(.22,.85,.2,1), opacity .3s ease, border-radius .44s ease';
          panel.style.transform = 'translate(0,0) scale(1,1)';
          panel.style.opacity = '1';
          panel.style.borderRadius = 'calc(24 * var(--p))';
          panel.classList.add('open');
          scrim.classList.add('on');
        });
      });
    } else {
      panel.classList.add('open');
      scrim.classList.add('on');
      sheet.style.transform = 'none';
      sheet.style.opacity = '1';
    }
    sheetOpen = true;
    if (cell) cell.classList.add('sel');
  }

  function closeSheetRoute() {
    if (parseHash().n) { goReplace('#/table'); } else { closeSheet(false); }
  }

  function closeSheet(immediate) {
    if (!sheetOpen) { sheetWrap.hidden = true; return; }
    sheetOpen = false;
    var cell = currentN ? grid.querySelector('.el[data-n="' + currentN + '"]') : null;
    if (cell) cell.classList.remove('sel');
    scrim.classList.remove('on');
    sheet.classList.remove('open');

    if (immediate) {
      sheetWrap.hidden = true;
      sheet.style.transition = 'none';
      sheet.style.transform = 'none';
      currentN = null;
      return;
    }

    var tr = sheet.getBoundingClientRect();
    var sr = lastSrc || { left: tr.width / 2, top: tr.height, width: 20, height: 20 };
    var sx = Math.max(0.02, sr.width / tr.width);
    var sy = Math.max(0.02, sr.height / tr.height);
    var dx = (sr.left + sr.width / 2) - (tr.left + tr.width / 2);
    var dy = (sr.top + sr.height / 2) - (tr.top + tr.height / 2);
    sheet.style.transition = 'transform .34s cubic-bezier(.4,0,.8,.4), opacity .28s ease, border-radius .34s ease';
    sheet.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
    sheet.style.opacity = '0';
    sheet.style.borderRadius = '10px';
    setTimeout(function () {
      if (sheetOpen) return;
      sheetWrap.hidden = true;
      sheet.style.transition = 'none';
      sheet.style.transform = 'none';
      sheet.style.opacity = '1';
      currentN = null;
    }, 340);
  }

  /* drag the card down to close */
  (function dragToClose() {
    var grab = $('#grab');
    var startY = 0, dy = 0, dragging = false;
    grab.addEventListener('pointerdown', function (ev) {
      dragging = true; startY = ev.clientY; dy = 0;
      sheet.style.transition = 'none';
      grab.setPointerCapture(ev.pointerId);
    });
    grab.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      dy = Math.max(0, ev.clientY - startY);
      sheet.style.transform = 'translateY(' + dy + 'px)';
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      if (dy > 70) { closeSheetRoute(); }
      else {
        sheet.style.transition = 'transform .26s cubic-bezier(.22,.85,.2,1)';
        sheet.style.transform = 'none';
      }
    }
    grab.addEventListener('pointerup', end);
    grab.addEventListener('pointercancel', end);
  })();

  /* ---------------- electron overlay ---------------- */
  var elecTimers = [];
  var elecN = null;

  function clearElecTimers() { elecTimers.forEach(clearTimeout); elecTimers = []; }

  /* بيرسم مجسم الذرة 3D جوه أى SVG — بنستخدمه فى شاشة التوزيع وكارت العنصر */
  function paintAtom(svg, e, opt) {
    opt = opt || {};
    svg.innerHTML = '';
    var shells = e.shells || [];
    var col = catOf(e).c;
    var NS = 'http://www.w3.org/2000/svg';
    var Rmin = opt.rmin || 66, Rmax = opt.rmax || 186, C = 200;
    var TILT = [0, 62, -56, 40, -34, 26, -20, 16];
    var FLAT = opt.flat || 0.38;
    var radii = shells.map(function (_, i) {
      return shells.length === 1 ? 118 : Rmin + (Rmax - Rmin) * i / (shells.length - 1);
    });
    var er = opt.er || (shells.length <= 3 ? 8 : shells.length <= 5 ? 6 : 4.8);

    /* تعريفات التدرجات: كرة إلكترون لامعة + هالة النواة */
    var defs = document.createElementNS(NS, 'defs');
    shells.forEach(function (_, i) {
      var g = document.createElementNS(NS, 'radialGradient');
      g.setAttribute('id', 'eg' + i);
      g.setAttribute('cx', '34%'); g.setAttribute('cy', '30%'); g.setAttribute('r', '75%');
      [['0%', '#FFFFFF', 1], ['38%', lighten(col, 0.45), 1], ['100%', rgba(col, 0.95), 1]].forEach(function (st) {
        var s2 = document.createElementNS(NS, 'stop');
        s2.setAttribute('offset', st[0]); s2.setAttribute('stop-color', st[1]); s2.setAttribute('stop-opacity', st[2]);
        g.appendChild(s2);
      });
      defs.appendChild(g);
    });
    var ng = document.createElementNS(NS, 'radialGradient');
    ng.setAttribute('id', 'nucGrad');
    [['0%', '#FFFFFF', 0.95], ['30%', lighten(col, 0.5), 0.9], ['70%', col, 0.85], ['100%', rgba(col, 0.15), 0.5]].forEach(function (st) {
      var s2 = document.createElementNS(NS, 'stop');
      s2.setAttribute('offset', st[0]); s2.setAttribute('stop-color', st[1]); s2.setAttribute('stop-opacity', st[2]);
      ng.appendChild(s2);
    });
    defs.appendChild(ng);
    var halo = document.createElementNS(NS, 'radialGradient');
    halo.setAttribute('id', 'nucHalo');
    [['0%', rgba(col, 0.55), 0.75], ['60%', rgba(col, 0.22), 0.35], ['100%', rgba(col, 0), 0]].forEach(function (st) {
      var s2 = document.createElementNS(NS, 'stop');
      s2.setAttribute('offset', st[0]); s2.setAttribute('stop-color', st[1]); s2.setAttribute('stop-opacity', st[2]);
      halo.appendChild(s2);
    });
    defs.appendChild(halo);
    svg.appendChild(defs);

    var nr = Math.max(opt.nrMin || 15, Math.min(opt.nrMax || 26, radii[0] * 0.34));
    var glowR = nr * 2.6;
    var backG = document.createElementNS(NS, 'g');
    var frontG = document.createElementNS(NS, 'g');
    svg.appendChild(backG); svg.appendChild(frontG);

    var rings = [], dots = [], groups = [];
    shells.forEach(function (count, i) {
      var r = radii[i], tilt = TILT[i % TILT.length];
      var wrap = document.createElementNS(NS, 'g');
      wrap.setAttribute('transform', 'rotate(' + tilt + ' 200 200)');

      var el = document.createElementNS(NS, 'ellipse');
      el.setAttribute('cx', C); el.setAttribute('cy', C);
      el.setAttribute('rx', r); el.setAttribute('ry', r * FLAT);
      el.setAttribute('class', 'ring3d');
      wrap.appendChild(el);
      rings.push(el);

      /* نص المدار الخلفى والنصف الأمامى: عشان الإلكترونات تعدى ورا النواة */
      var gb = document.createElementNS(NS, 'g');
      var gf = document.createElementNS(NS, 'g');
      var cls = (i % 2 ? 'spin-ccw' : 'spin-cw');
      var dur = (11 + i * 3.2).toFixed(1) + 's';
      [gb, gf].forEach(function (g) {
        g.setAttribute('class', 'orbit ' + cls);
        g.style.setProperty('--d', dur);
        g.setAttribute('data-shell', i);
        wrap.appendChild(g);
        groups.push(g);
      });
      for (var j = 0; j < count; j++) {
        var a = (-90 + 360 * j / count) * Math.PI / 180;
        var d = document.createElementNS(NS, 'circle');
        d.setAttribute('cx', (C + r * Math.cos(a)).toFixed(2));
        d.setAttribute('cy', (C + r * FLAT * Math.sin(a)).toFixed(2));
        var behind = Math.sin(a) < 0;
        d.setAttribute('r', (er * (behind ? 0.82 : 1)).toFixed(2));
        d.setAttribute('fill', 'url(#eg' + i + ')');
        d.setAttribute('class', 'electron' + (behind ? ' back' : ''));
        (behind ? gb : gf).appendChild(d);
        dots.push({ i: i, el: d });
      }
      backG.appendChild(wrap);
    });

    var nuc = document.createElementNS(NS, 'g');
    nuc.setAttribute('class', 'nucleus');
    var gl = document.createElementNS(NS, 'circle');
    gl.setAttribute('cx', C); gl.setAttribute('cy', C); gl.setAttribute('r', glowR);
    gl.setAttribute('fill', 'url(#nucHalo)');
    gl.setAttribute('class', 'nucHalo');
    nuc.appendChild(gl);
    var nc = document.createElementNS(NS, 'circle');
    nc.setAttribute('cx', C); nc.setAttribute('cy', C); nc.setAttribute('r', nr);
    nc.setAttribute('fill', 'url(#nucGrad)');
    nc.setAttribute('class', 'nucBall');
    nuc.appendChild(nc);
    var tx = document.createElementNS(NS, 'text');
    tx.setAttribute('x', C); tx.setAttribute('y', C + nr * 0.34);
    tx.setAttribute('text-anchor', 'middle');
    tx.setAttribute('font-family', 'Noto Sans');
    tx.setAttribute('font-size', Math.round(nr * 0.9));
    tx.setAttribute('font-weight', '700');
    tx.setAttribute('fill', '#FFFFFF');
    tx.setAttribute('class', 'nucSym');
    tx.textContent = e.sym;
    nuc.appendChild(tx);
    frontG.appendChild(nuc);

    return { rings: rings, dots: dots, groups: groups, shells: shells, col: col };
  }

  function buildAtom(e) {
    return paintAtom($('#atomSvg'), e, {});
  }

  function buildShellChips(e) {
    var wrap = $('#shellChips');
    wrap.innerHTML = '';
    (e.shells || []).forEach(function (count, i) {
      var d = document.createElement('div');
      d.className = 'sh';
      d.innerHTML = '<span class="l">' + SHELL_NAMES[i] + '</span><span class="n">' + count + '</span>';
      wrap.appendChild(d);
    });
    return Array.prototype.slice.call(wrap.children);
  }

  function playElectrons(e) {
    clearElecTimers();
    var built = buildAtom(e);
    var chips = buildShellChips(e);
    var total = (e.shells || []).reduce(function (a, b) { return a + b; }, 0);
    var per = Math.max(16, Math.min(105, Math.round(900 / Math.max(1, total))));
    var t = 240;

    built.shells.forEach(function (count, i) {
      (function (i, count) {
        elecTimers.push(setTimeout(function () {
          built.rings[i].classList.add('on');
          chips[i].classList.add('active');
        }, t));
        for (var j = 0; j < count; j++) {
          (function (j) {
            t += per;
            var dot = built.dots.filter(function (d) { return d.i === i; })[j];
            elecTimers.push(setTimeout(function () { dot.el.classList.add('electron'); }, t));
          })(j);
        }
        elecTimers.push(setTimeout(function () {
          chips[i].classList.remove('active');
          chips[i].classList.add('done');
          built.rings[i].classList.remove('on');
          // المدار بيفضل يلف حوالين النواة بعد ما يتملى — كل مدار سرعته واتجاهه
          var g = built.groups[i];
          if (!g) return;
          g.style.setProperty('--d', (8 + i * 3.5).toFixed(1) + 's');
          g.classList.add(i % 2 === 0 ? 'spin-cw' : 'spin-ccw');
        }, t + 170));
        t += 230;
      })(i, count);
    });
  }

  function openElectrons(e) {
    elecN = e.n;
    $('#elecTitle').textContent = 'توزيع إلكترونات ' + e.ar;
    var total = (e.shells || []).reduce(function (a, b) { return a + b; }, 0);
    var levels = (e.shells || []).length;
    $('#elecSub').textContent = total + ' إلكترون في ' + levels + ' مستويات طاقة';
    screens.elec.classList.add('active');
    playElectrons(e);
  }

  function closeElectrons(immediate) {
    screens.elec.classList.remove('active');
    if (immediate) {
      clearElecTimers();
      $('#atomSvg').innerHTML = '';   // بيوقف لفة الإلكترونات لما نسيب الشاشة
      $('#shellChips').innerHTML = '';
    }
    elecN = null;
  }

  $('#elecClose').addEventListener('click', function (ev) {
    ev.stopPropagation();
    var n = parseHash().n;
    goReplace(n ? '#/table/' + n : '#/table');
  });
  screens.elec.addEventListener('click', function (ev) {
    if (ev.target.closest('#elecClose')) return;
    if (elecN && byN[elecN]) playElectrons(byN[elecN]);
  });

  /* ---------------- wiring ---------------- */
  $('#startBtn').addEventListener('click', function () { go('#/home'); });
  $('#backHome').addEventListener('click', function () { goBack('#/home'); });
  $('#cards').addEventListener('click', function (ev) {
    var card = ev.target.closest('.card');
    if (!card) return;
    if (card.dataset.go === 'table') { go('#/table'); return; }
    if (card.dataset.go === 'balance') { go('#/balance'); return; }
    toast('لسه مش جاهز — قريبًا');
  });
  q.addEventListener('input', filterTable);
  $('#clearQ').addEventListener('click', function () { q.value = ''; filterTable(); q.focus(); });
  scrim.addEventListener('click', closeSheetRoute);
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);
  window.addEventListener('resize', sizeGrid);
  window.addEventListener('orientationchange', function () { setTimeout(sizeGrid, 120); });

  /* ---------------- عنصر اليوم ---------------- */
  function renderDaily() {
    var el = $('#dailyCard');
    if (!el || !ELS.length) return;
    var day = Math.floor(Date.now() / 86400000);
    var e = ELS[day % ELS.length];
    var c = catOf(e);
    var use = (e.where && e.where[0]) || e.fact || '';
    el.innerHTML =
      '<span class="dBadge" style="background:' + rgba(c.c, 0.16) + ';border:1px solid ' + rgba(c.c, 0.55) + ';color:' + lighten(c.c, 0.35) + '">' + e.sym + '</span>' +
      '<span class="dTxt"><span class="dK">عنصر اليوم</span>' +
      '<span class="dName">' + e.ar + ' · ' + e.en + '</span>' +
      '<span class="dUse">' + use + '</span></span>' +
      '<span class="cardArrow">‹</span>';
    el.onclick = function () { goReplace('#/table/' + e.n); };
  }

  /* ---------------- init ---------------- */
  buildTable();
  buildChips();
  renderDaily();
  sizeGrid();
  if (!location.hash) history.replaceState({ app: 1 }, '', '#/welcome');
  else if (!history.state) history.replaceState({ app: 1 }, '', location.hash);
  route();
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
})();
