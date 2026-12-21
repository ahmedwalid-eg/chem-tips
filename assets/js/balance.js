/* =========================================================
   لعبة وزن المعادلات — كارت واحد بمرحلتين
   ١) كوّن: الطالب بيكتب المتفاعلات، وإحنا نطابقها مع بنك المعادلات
   ٢) وازن: يغيّر المعاملات لحد ما الذرات تتساوى
   الجزيئات كلها SVG (كرات 3D + روابط) — مفيش صور خارجية
   ========================================================= */
(function () {
  'use strict';

  var BANK = window.CHEM_BANK || [];
  var SPECIES = window.CHEM_SPECIES || {};
  var EXAMPLES = window.CHEM_EXAMPLES || [];
  var RULES = window.CHEM_RULES || null;
  /* كل مادة فى البنك لازم يكون ليها اسم — الأيونية بتتسمى تلقائيًا */
  if (RULES) {
    BANK.forEach(function (e) {
      e.r.concat(e.p).forEach(function (f) { if (!SPECIES[f]) RULES.ensureSpecies(f); });
    });
  }
  var AUTO_EQ = {};   /* معادلات مولّدة بقواعد التفاعل — بنحفظها مرة واحدة فى البنك */
  /* كل معادلة لازم يكون ليها معاملات محفوظة أرقام:
     نصلّح أى معاملات متخزنة كنصوص، ونحسب الناقص بقواعد الوزن الآلى. */
  (function fixCoefs() {
    var fixed = 0, filled = 0;
    BANK.forEach(function (e) {
      var need = e.r.length + e.p.length;
      if (e.c && e.c.length === need) {
        if (e.c.some(function (v) { return typeof v !== 'number'; })) { e.c = e.c.map(Number); fixed++; }
        return;
      }
      if (RULES && RULES.solve) {
        var sol = RULES.solve(e.r, e.p);
        var c = Array.isArray(sol) ? sol : (sol && sol.c);
        if (c && c.length === need && c.every(function (v) { return v > 0; })) { e.c = c.map(Number); filled++; }
      }
    });
    if (window.console && console.info) console.info('[bank] coefs fixed=' + fixed + ' filled=' + filled + ' total=' + BANK.length);
  })();

  /* لون CPK + نصف قطر نسبى (فان دير فالس) لكل عنصر */
  var ELEM = {
    H:  { c: '#F4F8FF', r: 120 }, C:  { c: '#4A505A', r: 170 }, N:  { c: '#3050F8', r: 155 },
    O:  { c: '#FF2D2D', r: 152 }, F:  { c: '#90E050', r: 147 }, S:  { c: '#F5E13C', r: 180 },
    Cl: { c: '#3BE03B', r: 175 }, Br: { c: '#B33A3A', r: 185 }, I:  { c: '#7A1570', r: 198 },
    P:  { c: '#FF8000', r: 180 }, B:  { c: '#FFB5B5', r: 192 }, Si: { c: '#E8C4A0', r: 210 },
    Li: { c: '#CC80FF', r: 182 }, Na: { c: '#AB5CF2', r: 227 }, K:  { c: '#A96BE8', r: 275 },
    Mg: { c: '#8AFF3C', r: 173 }, Ca: { c: '#4FE04F', r: 231 }, Ba: { c: '#1FA85C', r: 268 },
    Al: { c: '#C7B0B0', r: 184 }, Fe: { c: '#E06633', r: 204 }, Cu: { c: '#C88033', r: 140 },
    Zn: { c: '#8E90C8', r: 139 }, Ag: { c: '#CBCFD6', r: 172 }, Pb: { c: '#6C6F78', r: 202 },
    Mn: { c: '#9C7AC7', r: 205 }, X:  { c: '#8DA0BA', r: 170 }
  };
  /* أقصى معامل يقدر الطالب يوصله — عشان المعادلات اللى أقل معاملاتها كبير (البنزين ١٥، الأوكتان ٢٥) */
  var MAXCOEF = 35;   /* أعلى معامل فى البنك 31 (احتراق C10H22) — لازم السقف يعدّيه */
  function elemOf(sym) { return ELEM[sym] || ELEM.X; }
  var RU = 11.8;
  function rrel(sym) {
    var s = elemOf(sym).r / 170;
    return Math.max(0.72, Math.min(1.5, s));
  }
  function rad(sym) { return rrel(sym) * RU; }

  /* شكل الجزيء الحقيقى */
  var SHAPE = {
    H2O: 'bent', H2S: 'bent', SO2: 'bent', O3: 'bent', Cl2O: 'bent', H2Se: 'bent',
    CO2: 'linear', CS2: 'linear', HCN: 'linear', N2O: 'linear', CO: 'diatomic',
    CH4: 'tetra', CCl4: 'tetra', SiH4: 'tetra', CH3Cl: 'tetra', CH2Cl2: 'tetra', CHCl3: 'tetra',
    NH3: 'pyramidal', PCl3: 'pyramidal', H3O: 'pyramidal', PH3: 'pyramidal',
    BF3: 'trigonal', SO3: 'trigonal', HCHO: 'planar',
    C2H4: 'ethene', C2H2: 'ethyne',
    C6H6: 'ring',
    C2H6: 'chain', C2H5OH: 'chain', CH3OH: 'chain', CH3COOH: 'chain', HCOOH: 'chain',
    CH3CHO: 'chain', C2H5CHO: 'chain', CH3COCH3: 'chain', C2H5Cl: 'chain', C3H7OH: 'chain',
    C3H8: 'chain', C2H5COOH: 'chain', CH3OCH3: 'chain', CH3CN: 'chain', C2H5CN: 'chain',
    CH3COOC2H5: 'ester', HCOOC2H5: 'ester', C2H5COOC2H5: 'ester',
    C2H5NH2: 'chain', C6H5OH: 'ring', C6H5NH2: 'ring', C6H5CH3: 'ring', C6H5COOH: 'ring',
    C6H5CHO: 'ring', C6H5NO2: 'ring', C6H5Cl: 'ring', C6H12: 'ring', C6H5ONa: 'ring',
    C6H5NH3Cl: 'ring', C6H5COONa: 'ring', C6H5COOC2H5: 'ring', C6H5CH2Cl: 'ring',
    C6H5CH2OH: 'ring', C6H5SO3H: 'ring', C6H4Cl2: 'ring', C6H2Br3NH2: 'ring',
    C6H5NH3Cl: 'ring'
  };

  var NONMETAL = { H: 1, C: 1, N: 1, O: 1, S: 1, Cl: 1, P: 1, F: 1, Br: 1, I: 1 };
  var ELEM_AR = {
    H: 'الهيدروجين', C: 'الكربون', N: 'النيتروجين', O: 'الأكسجين', S: 'الكبريت',
    Cl: 'الكلور', K: 'البوتاسيوم', Na: 'الصوديوم', Zn: 'الزنك', Fe: 'الحديد',
    Ba: 'الباريوم', Cu: 'النحاس', Mg: 'المغنيسيوم', Al: 'الألومنيوم', Pb: 'الرصاص',
    I: 'اليود', Mn: 'المنجنيز', Ag: 'الفضة'
  };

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
  function arOf(f) { return (SPECIES[f] && SPECIES[f].ar) || ''; }
  function enOf(f) { return (SPECIES[f] && SPECIES[f].en) || ''; }
  function nm(f) {
    var a = arOf(f), e2 = enOf(f), out = '';
    if (a) out += '<span class="an" dir="rtl">(' + a + ')</span>';
    if (e2) out += '<span class="en" dir="ltr">' + e2 + '</span>';
    return out;
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); });
  }

  /* ---------------- فهم أسماء المواد ---------------- */
  function norm(s) {
    var t = (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0640\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      /* أرقام عربية ومرتفعة/منخفضة (H₂O) بتتقرا أرقام عادية */
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[₀-₉]/g, function (d) { return String(d.charCodeAt(0) - 8320); })
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (d) {
        var i = '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d);
        return i < 0 ? d : String(i);
      });
    return t.split(/[\s+,،\/\-]+/).filter(Boolean).map(function (w) {
      return w
        .replace(/^\(?\d+\)?/, '')          /* معامل مكتوب قبل المادة: 2H2 -> H2 */
        .replace(/\((aq|s|l|g)\)$/i, '')      /* BaCl2(aq) -> BaCl2 */
        .replace(/^ال/, '');
    }).filter(Boolean).join('+');
  }
  function keyOf(s) { return norm(s).replace(/\+/g, ''); }

  var PATTERNS = null;
  var EXACT = null; /* صيغ بحروفها الأصلية — عشان CO (أول أكسيد الكربون) ميتلخبطش مع Co (الكوبالت) */
  function buildPatterns() {
    if (PATTERNS) return PATTERNS;
    PATTERNS = {};
    EXACT = {};
    Object.keys(SPECIES).forEach(function (f) { EXACT[f] = f; });
    Object.keys(SPECIES).forEach(function (f) {
      var keys = [keyOf(f)];
      (SPECIES[f].al || []).forEach(function (a) { keys.push(keyOf(a)); });
      if (SPECIES[f].ar) keys.push(keyOf(SPECIES[f].ar));
      keys.forEach(function (k) { if (k && !PATTERNS[k]) PATTERNS[k] = f; });
    });
    return PATTERNS;
  }

  function lev(a, b) {
    var m = a.length, n = b.length, i, j;
    if (!m) return n;
    if (!n) return m;
    var prev = [], cur = [];
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[n];
  }

  /* كلمات الشروط — بتتشال من الكلام قبل ما ندور على المواد، وبتستخدم بعدين لاختيار الحالة */
  var COND_WORDS = {
    'مركز': 1, 'مركزه': 1, 'مخفف': 1, 'مخففه': 1, 'حفاز': 1, 'حراره': 1, 'تسخين': 1,
    'ساخن': 1, 'ساخنه': 1, 'بارد': 1, 'بارده': 1, 'بخار': 1, 'ضوء': 1, 'كهرباء': 1,
    'كهربايى': 1, 'كهرباي': 1, 'محدود': 1, 'زايد': 1, 'زائده': 1, 'بلاتين': 1,
    'عاليه': 1, 'عالى': 1, 'جدا': 1, 'قلوى': 1, 'احتراق': 1, 'ذوبان': 1, 'بطيئه': 1, 'بدون': 1, 'كميه': 1, 'قليله': 1, 'زياده': 1
  };

  /* بيرجّع { formulas: [...], unknown: [...] } */
  function readReactants(text) {
    var P = buildPatterns();
    var onlyReactants = (text || '').split(/->|=>|→|⇌|=|⟶/)[0];
    var rawToks = (onlyReactants || '').split('+').map(function (x) { return x.trim(); });
    var tokens = norm(onlyReactants).split('+').filter(Boolean);
    var formulas = [], unknown = [], i = 0;
    while (i < tokens.length) {
      var hit = null, len, k, cand, tok;
      if (COND_WORDS[tokens[i]]) { i++; continue; }
      /* لو التوكن صيغة لاتينية (C · O2 · CH4) ممنوع نلزقه باللي بعده، وإلا C + O2 تتحوّل CO2 */
      var latin = /^[a-z0-9()]+$/.test(tokens[i]);
      if (latin && EXACT[rawToks[i]]) {
        if (formulas.indexOf(EXACT[rawToks[i]]) < 0) formulas.push(EXACT[rawToks[i]]);
        i++;
        continue;
      }
      for (len = latin ? 1 : Math.min(5, tokens.length - i); len >= 1; len--) {
        cand = tokens.slice(i, i + len).join('');
        if (P[cand]) { hit = P[cand]; break; }
        if (cand.charAt(0) === 'و' && P[cand.slice(1)]) { hit = P[cand.slice(1)]; break; }
        if (cand.charAt(0) === 'و' && P[cand.slice(1).replace(/^ال/, '')]) { hit = P[cand.slice(1).replace(/^ال/, '')]; break; }
      }
      if (hit) {
        if (formulas.indexOf(hit) < 0) formulas.push(hit);
        i += len;
        continue;
      }
      tok = tokens[i];
      if (tok.charAt(0) === 'و' && tok.length > 2) { tokens[i] = tok.slice(1); continue; }
      if (tok.charAt(0) === 'ا' && tok.charAt(1) === 'ل' && tok.length > 3) { tokens[i] = tok.slice(2); continue; }
      var best = null, bestD = 99;
      Object.keys(P).forEach(function (p) {
        var d = lev(tok, p);
        if (d < bestD) { bestD = d; best = p; }
      });
      var tol = tok.length <= 5 ? 1 : (tok.length <= 9 ? 2 : 3);
      if (best && bestD <= tol && tok.length >= 3) {
        if (formulas.indexOf(P[best]) < 0) formulas.push(P[best]);
      } else {
        unknown.push(tok);
      }
      i++;
    }
    /* «حفاز نيكل» شرط مش مادة: لو الكلمة «حفاز» موجودة، النيكل يبقى شرط */
    if (formulas.indexOf('Ni') >= 0 && /حفاز/.test(onlyReactants)) {
      formulas = formulas.filter(function (f) { return f !== 'Ni'; });
    }
    return { formulas: formulas, unknown: unknown };
  }

  /* معادلة من قواعد التفاعل بتتضاف للبنك مرة واحدة وبيرجع رقمها */
  function autoEq(pred) {
    var key = pred.r.slice().sort().join('|') + '>>' + pred.p.slice().sort().join('|');
    if (AUTO_EQ[key] !== undefined) return AUTO_EQ[key];
    BANK.push({
      type: pred.type || 'أخرى',
      r: pred.r.slice(), p: pred.p.slice(),
      c: (pred.c || []).slice(),
      why: pred.why || '', cond: pred.cond || '', auto: true
    });
    AUTO_EQ[key] = BANK.length - 1;
    return AUTO_EQ[key];
  }

  function findEquation(formulas) {
    var key = formulas.slice().sort().join('|');
    for (var i = 0; i < BANK.length; i++) {
      if (BANK[i].r.slice().sort().join('|') === key) return i;
    }
    return -1;
  }

  /* كل المعادلات اللي متفاعلاتها هى اللى كتبها (ممكن يكونوا أكتر من واحدة بشروط مختلفة) */
  function findCandidates(formulas) {
    var key = formulas.slice().sort().join('|'), out = [];
    for (var i = 0; i < BANK.length; i++) {
      if (BANK[i].r.slice().sort().join('|') === key) out.push(i);
    }
    return out;
  }

  /* لو الطالب كتب شرط بنفسه (مركز · مخفف · حفاز · حرارة) نختار صاحبه من غير ما نسأله */
  function pickByCondition(cands, text) {
    var t = norm(text), best = -1, bestN = 0, tie = false;
    cands.forEach(function (idx) {
      var cond = BANK[idx].cond;
      if (!cond) return;
      var words = norm(cond).split('+').filter(function (w) { return w.length > 2; });
      var n = words.filter(function (w) { return t.indexOf(w) >= 0; }).length;
      if (n > bestN) { bestN = n; best = idx; tie = false; }
      else if (n === bestN && n > 0) { tie = true; }
    });
    return (bestN > 0 && !tie) ? best : -1;
  }

  /* ---------------- اقتراحات حيّة وانت بتكتب ---------------- */
  function splitInput(text) {
    var left = (text || '').split(/->|=>|→|⇌|=|⟶/)[0];
    var parts = left.split(/[+،,]|\s+و\s+/);
    var cur = parts.length ? parts[parts.length - 1] : '';
    return { cur: cur.trim(), done: parts.slice(0, -1).join(' + ').trim() };
  }

  /* مواد بتطابق اللي بيكتبه: الاسم العربي أو الصيغة، بالتدريج مع كل حرف */
  function matSuggest(cur, limit) {
    var q = keyOf(cur);
    if (!q) return [];
    var out = [];
    Object.keys(SPECIES).forEach(function (f) {
      var best = 0, names = [SPECIES[f].ar].concat(SPECIES[f].al || []);
      if (keyOf(f).indexOf(q) === 0) best = 88;
      names.forEach(function (n) {
        var k = keyOf(n);
        if (!k) return;
        if (k === q) best = Math.max(best, 130);
        else if (k.indexOf(q) === 0) best = Math.max(best, 100 - Math.min(25, k.length - q.length));
        else if (k.indexOf(q) > 0) best = Math.max(best, 72);
      });
      if (best) out.push({ f: f, s: best });
    });
    out.sort(function (a, b) { return b.s - a.s || a.f.length - b.f.length; });
    return out.slice(0, limit || 5).map(function (o) { return o.f; });
  }

  /* تفاعلات من البنك فيها اللي كتبه — عشان نكمّل باقي المتفاعلات */
  function reactionSugs(f, limit) {
    var out = [], seenSet = {};
    if (!f || !f.length) return [];
    BANK.forEach(function (e, idx) {
      if (e.r.length < f.length) return;
      for (var i = 0; i < f.length; i++) { if (e.r.indexOf(f[i]) < 0) return; }
      var k = e.r.slice().sort().join('|');
      if (seenSet[k] !== undefined) { seenSet[k]++; return; }
      seenSet[k] = 1;
      out.push({ i: idx, extra: e.r.length - f.length });
    });
    out.forEach(function (o) {
      var e = BANK[o.i];
      o.variants = seenSet[e.r.slice().sort().join('|')] || 1;
    });
    out.sort(function (a, b) { return a.extra - b.extra || a.i - b.i; });
    return out.slice(0, limit || 4).map(function (o) { return { i: o.i, typed: f, variants: o.variants || 1 }; });
  }

  function liveHtml() {
    var txt = (state.input || '').trim();
    if (!txt) return '';
    var sp = splitInput(txt);
    var curKey = keyOf(sp.cur);
    var P = buildPatterns();
    var curHit = (curKey && P[curKey]) ? P[curKey] : null;   /* مطابقة مضبوطة بس — مش تخمين */
    var mats = (sp.cur && !curHit ? matSuggest(sp.cur, 8) : []).filter(function (f) {
      if (!curKey) return true;
      if (keyOf(f) === curKey) return false;
      var names = [SPECIES[f].ar].concat(SPECIES[f].al || []);
      return !names.some(function (n) { return keyOf(n) === curKey; });
    }).slice(0, 4);
    /* المواد اللى قبل الكلمة الحالية + الكلمة لو خلصت */
    var doneRd = readReactants(sp.done || '');
    var f = (doneRd.formulas || []).slice();
    if (curHit && f.indexOf(curHit) < 0) f.push(curHit);
    var reacts = reactionSugs(f, 4);
    if (!mats.length && !reacts.length) return '';
    var h = '';
    if (mats.length) {
      h += '<div class="lvGroup"><div class="lvHead">مواد — دوس عليها تكمّل بيها</div>' +
        mats.map(function (f) {
          return '<button class="lvRow" type="button" data-mat="' + f + '">' +
            '<span class="lvN">' + (arOf(f) || f) + '</span>' +
            '<span class="lvF">' + fmt(f) + '</span></button>';
        }).join('') + '</div>';
    }
    if (reacts.length) {
      h += '<div class="lvGroup"><div class="lvHead">تفاعلات فيها اللي كتبته</div>' +
        reacts.map(function (o) {
          var e = BANK[o.i];
          var mine = e.r.filter(function (f) { return o.typed.indexOf(f) >= 0; });
          var rest = e.r.filter(function (f) { return o.typed.indexOf(f) < 0; });
          var sub = o.variants > 1
            ? 'أكتر من ناتج حسب الشرط — دوس تختار'
            : '← ' + namesOf(e.p) + ' · ' + e.type + (e.cond ? ' · ' + e.cond : '');
          return '<button class="pickBtn" type="button" data-pick="' + o.i + '"' + (o.variants > 1 ? ' data-cond="1"' : '') + '>' +
            '<span class="pickEq">' + namesPlus(mine) + (rest.length ? ' + ' + namesPlus(rest) : '') + '</span>' +
            '<span class="pickType">' + sub + '</span>' +
            '</button>';
        }).join('') + '</div>';
    }
    return h;
  }

  function addMaterial(f) {
    var sp = splitInput(state.input || '');
    var name = arOf(f) || f;
    state.input = (sp.done ? sp.done + ' + ' : '') + name + ' + ';
    state.err = '';
    state.picks = [];
    state.sugg = [];
    var el = document.getElementById('askInput');
    if (el) el.value = state.input;
    var box = document.getElementById('liveBox');
    if (box) box.innerHTML = liveHtml();
    if (el) {
      el.focus();
      try { el.setSelectionRange(state.input.length, state.input.length); } catch (e) {}
    }
  }

  /* أقرب معادلات في البنك لما مفيش تطابق: اللى بتشارك أكتر مواد من اللى كتبها */
  function closestPicks(formulas) {
    var want = {}, out = [];
    (formulas || []).forEach(function (f) { want[f] = 1; });
    BANK.forEach(function (e, idx) {
      var shared = e.r.filter(function (f) { return want[f]; }).length;
      if (!shared) return;
      out.push({ i: idx, shared: shared, missing: e.r.length - shared });
    });
    out.sort(function (a, b) {
      return (b.shared - a.shared) || (a.missing - b.missing) || (a.i - b.i);
    });
    return out.slice(0, 3).map(function (o) {
      var e = BANK[o.i];
      return {
        i: o.i,
        title: namesOf(e.r) + ' ← ' + namesOf(e.p),
        sub: e.type + (e.cond ? ' · ' + e.cond : '')
      };
    });
  }

  /* نفس المتفاعلات ونواتج مختلفة: بنعرض الشروط والطالب يختار */
  function condChoices(cands) {
    return cands.map(function (idx) {
      var e = BANK[idx];
      return { i: idx, title: e.cond || e.type, sub: namesOf(e.p) };
    });
  }

  function namesOf(list) {
    return list.map(function (f) { return arOf(f) || f; }).join(' و ');
  }
  function namesPlus(list) {
    return list.map(function (f) { return arOf(f) || f; }).join(' + ');
  }

  /* ---------------- رسم الجزيء ---------------- */
  function hubOf(d) {
    var keys = Object.keys(d), singles, cand;
    if (keys.length === 1) return keys[0];
    singles = keys.filter(function (k) { return d[k] === 1 && k !== 'H'; });
    cand = singles.filter(function (k) { return NONMETAL[k]; });
    if (cand.length) return cand[cand.length - 1];
    if (singles.length) return singles[singles.length - 1];
    return keys[0];
  }

  /* بيرجّع ذرات بإحداثيات حقيقية (نصف القطر والمسافات من نسب العناصر) */
  function buildMol(f) {
    var d = parse(f), keys = Object.keys(d), atoms = [], bonds = [], i, j;
    var total = keys.reduce(function (a, k) { return a + d[k]; }, 0);
    var shape = SHAPE[f] || (total === 1 ? 'single' : (total === 2 ? 'diatomic' : 'cluster'));

    function push(el, x, y, z) { atoms.push({ el: el, x: x, y: y, z: z || 0 }); return atoms.length - 1; }
    function dist(a, b) { return (rrel(a) + rrel(b)) * RU * 1.18; }

    if (shape === 'single') {
      push(keys[0], 0, 0, 0);
    } else if (shape === 'diatomic') {
      var a0 = keys[0], a1 = keys[1] || keys[0], dd = dist(a0, a1);
      var i0 = push(a0, -dd / 2, 0, 0);
      var i1 = push(a1, dd / 2, 0, 0);
      bonds.push([i0, i1]);
    } else if (shape === 'ring') {
      /* حلقة بنزين + مجموعات مستبدلة على كربونات الحلقة */
      var carb = 'C', hyd = 'H';
      var n = 6, R = dist(carb, carb);
      var cs = [];
      for (i = 0; i < n; i++) {
        var ang = -90 + 360 * i / n, rad = ang * Math.PI / 180;
        cs.push(push(carb, R * Math.cos(rad), R * Math.sin(rad), 0));
      }
      for (i = 0; i < n; i++) bonds.push([cs[i], cs[(i + 1) % n]]);
      function outward(ci, el, extra) {
        var aa = (-90 + 360 * ci / n) * Math.PI / 180;
        var dd = R + dist(carb, el) * (extra || 1);
        return { x: dd * Math.cos(aa), y: dd * Math.sin(aa), ang: aa };
      }
      var heavyGroups = [];
      keys.forEach(function (k) {
        if (k === 'H') return;
        var cnt = d[k] - (k === 'C' ? n : 0);
        if (cnt > 0) heavyGroups.push({ el: k, n: cnt });
      });
      var usedCarbons = 0;
      heavyGroups.forEach(function (g) {
        if (usedCarbons >= n) return;
        var ci = usedCarbons++;
        var pos = outward(ci, g.el);
        var first = push(g.el, pos.x, pos.y, 0);
        bonds.push([cs[ci], first]);
        for (var q = 1; q < g.n; q++) {
          var aa = pos.ang + (q % 2 ? 0.7 : -0.7);
          var rr2 = dist(g.el, g.el) * 0.95;
          var idx2 = push(g.el, pos.x + rr2 * Math.cos(aa), pos.y + rr2 * Math.sin(aa), 0.35);
          bonds.push([first, idx2]);
        }
      });
      var hLeftR = d.H || 0;
      for (i = usedCarbons; i < n && hLeftR > 0; i++) {
        var posH = outward(i, hyd);
        bonds.push([cs[i], push(hyd, posH.x, posH.y, 0)]);
        hLeftR--;
      }
      /* الباقى من الهيدروجين على ذرات المجموعات (حسب التكافؤ) */
      function degR(idx) { var c2 = 0; for (var q2 = 0; q2 < bonds.length; q2++) if (bonds[q2][0] === idx || bonds[q2][1] === idx) c2++; return c2; }
      for (var ai = 0; ai < atoms.length && hLeftR > 0; ai++) {
        if (atoms[ai].el === 'C' && cs.indexOf(ai) >= 0) continue;
        var maxD = atoms[ai].el === 'C' ? 4 : (atoms[ai].el === 'O' || atoms[ai].el === 'N' ? 3 : 1);
        while (degR(ai) < maxD && hLeftR > 0) {
          var ar0 = -Math.PI / 2 + (degR(ai) * 0.9);
          var dhR = dist(atoms[ai].el, 'H');
          bonds.push([ai, push('H', atoms[ai].x + dhR * Math.cos(ar0), atoms[ai].y + dhR * Math.sin(ar0), 0.3)]);
          hLeftR--;
        }
      }
    } else if (shape === 'chain') {
      /* سلسلة كربون متعرجة + الهيدروجينات حوالين كل ذرة */
      var nc = d.C || 0, no = d.O || 0, nh = d.H || 0;
      var step = dist('C', 'C'), dh = dist('C', 'H');
      var cIdx = [];
      for (i = 0; i < nc; i++) cIdx.push(push('C', i * step, (i % 2 ? -1 : 1) * step * 0.34, 0));
      for (i = 0; i < nc - 1; i++) bonds.push([cIdx[i], cIdx[i + 1]]);
      var oIdx = [];
      for (i = 0; i < no; i++) {
        var host = (i % 2 === 0) ? nc - 1 : 0;
        var dirO = (i % 2 === 0) ? 1 : -1;
        var ca = atoms[cIdx[host]];
        var idxO = push('O', ca.x + dirO * dh * 0.85, ca.y - dh * 0.7, 0.6);
        bonds.push([cIdx[host], idxO]);
        oIdx.push(idxO);
      }
      function nbAngles(t) {
        var out = [];
        for (var q = 0; q < bonds.length; q++) {
          var other = -1;
          if (bonds[q][0] === t) other = bonds[q][1];
          else if (bonds[q][1] === t) other = bonds[q][0];
          if (other < 0) continue;
          out.push(Math.atan2(atoms[other].y - atoms[t].y, atoms[other].x - atoms[t].x));
        }
        return out;
      }
      function freeAngle(t) {
        var used = nbAngles(t), best = 0, bestGap = -1;
        for (var a = 0; a < 24; a++) {
          var ang = a * Math.PI / 12, gap = 9;
          for (var u = 0; u < used.length; u++) {
            var dd = Math.abs(Math.atan2(Math.sin(ang - used[u]), Math.cos(ang - used[u])));
            if (dd < gap) gap = dd;
          }
          if (gap > bestGap) { bestGap = gap; best = ang; }
        }
        return best;
      }
      var hLeft = nh, guardH = 0;
      while (hLeft > 0 && guardH++ < 200) {
        var placed = false;
        for (var cq = 0; cq < cIdx.length && hLeft > 0; cq++) {
          var t2 = cIdx[cq];
          if (nbAngles(t2).length >= 4) continue;
          var ang2 = freeAngle(t2), base2 = atoms[t2];
          var hi = push('H', base2.x + dh * Math.cos(ang2), base2.y + dh * Math.sin(ang2), 0.25);
          bonds.push([t2, hi]); hLeft--; placed = true;
        }
        if (!placed) break;
      }
      for (var oq = 0; oq < oIdx.length && hLeft > 0; oq++) {
        var to = oIdx[oq];
        if (nbAngles(to).length >= 2) continue;
        var ango = freeAngle(to), baseo = atoms[to];
        var ho = push('H', baseo.x + dh * 0.9 * Math.cos(ango), baseo.y + dh * 0.9 * Math.sin(ango), 0.3);
        bonds.push([to, ho]); hLeft--;
      }
    } else if (shape === 'ester') {
      /* سلسلة + أكسجين كربونيلى وأكسجين جسر (أحماض وإسترات) */
      var ncE = d.C || 0, noE = d.O || 0, nhE = d.H || 0;
      var stepE = dist('C', 'C'), dhE = dist('C', 'H');
      var cE = [];
      for (i = 0; i < ncE; i++) cE.push(push('C', i * stepE, (i % 2 ? -1 : 1) * stepE * 0.34, 0));
      var bridges = [];
      for (i = 0; i < ncE - 1; i++) {
        var isBridge = (noE >= 2 && ncE >= 3 && i === 1);
        if (isBridge) {
          var oa = atoms[cE[i]], ob = atoms[cE[i + 1]];
          var idxB = push('O', (oa.x + ob.x) / 2, (oa.y + ob.y) / 2 - stepE * 0.55, 0.4);
          bonds.push([cE[i], idxB]); bonds.push([idxB, cE[i + 1]]);
          bridges.push(idxB);
        } else {
          bonds.push([cE[i], cE[i + 1]]);
        }
      }
      var oPlaced = bridges.length;
      /* الأكسجين الكربونيلى على الكربون التانى (أو الأول لو مفيش غيره) */
      for (i = oPlaced; i < noE; i++) {
        var hostC = (i - oPlaced === 0 && ncE >= 2) ? cE[1] : cE[0];
        var hc0 = atoms[hostC];
        var idxO2 = push('O', hc0.x, hc0.y - dist('C', 'O') * 0.95, 0.5);
        bonds.push([hostC, idxO2]);
        oPlaced++;
      }
      function degE(t) { var q = 0; for (var z = 0; z < bonds.length; z++) if (bonds[z][0] === t || bonds[z][1] === t) q++; return q; }
      function freeAng(t) {
        var used = [];
        for (var z2 = 0; z2 < bonds.length; z2++) {
          var oth = bonds[z2][0] === t ? bonds[z2][1] : (bonds[z2][1] === t ? bonds[z2][0] : -1);
          if (oth >= 0) used.push(Math.atan2(atoms[oth].y - atoms[t].y, atoms[oth].x - atoms[t].x));
        }
        var bestA = 0, bestG = -1;
        for (var a2 = 0; a2 < 24; a2++) {
          var ang3 = a2 * Math.PI / 12, gap = 9;
          for (var u2 = 0; u2 < used.length; u2++) {
            var dd2 = Math.abs(Math.atan2(Math.sin(ang3 - used[u2]), Math.cos(ang3 - used[u2])));
            if (dd2 < gap) gap = dd2;
          }
          if (gap > bestG) { bestG = gap; bestA = ang3; }
        }
        return bestA;
      }
      var hL = nhE, guardE = 0;
      while (hL > 0 && guardE++ < 200) {
        var did = false;
        for (var ce = 0; ce < cE.length && hL > 0; ce++) {
          var tc = cE[ce];
          if (degE(tc) >= 4) continue;
          var ag = freeAng(tc), bc = atoms[tc];
          bonds.push([tc, push('H', bc.x + dhE * Math.cos(ag), bc.y + dhE * Math.sin(ag), 0.25)]);
          hL--; did = true;
        }
        if (!did) break;
      }
      for (var oi = 0; oi < atoms.length && hL > 0; oi++) {
        if (atoms[oi].el !== 'O') continue;
        while (degE(oi) < 2 && hL > 0) {
          var ago = freeAng(oi), bo = atoms[oi];
          bonds.push([oi, push('H', bo.x + dhE * 0.9 * Math.cos(ago), bo.y + dhE * 0.9 * Math.sin(ago), 0.3)]);
          hL--;
        }
      }
    } else if (shape === 'ethene') {
      /* C=C مستوية */
      var dc = dist('C', 'C'), dhe = dist('C', 'H'), hx = Math.cos(Math.PI / 6), hy = Math.sin(Math.PI / 6);
      var c1 = push('C', -dc / 2, 0, 0), c2 = push('C', dc / 2, 0, 0);
      bonds.push([c1, c2]);
      var hs = [[-dc / 2 - dhe * hx, -dhe * hy], [-dc / 2 - dhe * hx, dhe * hy], [dc / 2 + dhe * hx, -dhe * hy], [dc / 2 + dhe * hx, dhe * hy]];
      hs.forEach(function (pt, qi) {
        var hIdx = push('H', pt[0], pt[1], 0);
        bonds.push([qi < 2 ? c1 : c2, hIdx]);
      });
    } else if (shape === 'ethyne') {
      /* H-C≡C-H خط مستقيم */
      var da = dist('C', 'C'), dha = dist('C', 'H');
      var e1 = push('C', -da / 2, 0, 0), e2 = push('C', da / 2, 0, 0);
      bonds.push([e1, e2]);
      bonds.push([e1, push('H', -da / 2 - dha, 0, 0)]);
      bonds.push([e2, push('H', da / 2 + dha, 0, 0)]);
    } else if (shape === 'planar') {
      /* كربونيل مستوٍ: C مركزى + O مزدوجة + الهيدروجينات */
      var hubP = 'C', dpo = dist('C', 'O'), dph = dist('C', 'H');
      var cp = push('C', 0, 0, 0);
      var op = push('O', 0, -dpo, 0);
      bonds.push([cp, op]);
      var others = [];
      keys.forEach(function (k) { var cnt = d[k] - (k === 'C' ? 1 : 0) - (k === 'O' ? 1 : 0); for (var q = 0; q < cnt; q++) others.push(k); });
      others.forEach(function (k, qi) {
        var angp = Math.PI / 2 + (qi - (others.length - 1) / 2) * (Math.PI * 0.62);
        var dpk = dist('C', k);
        bonds.push([cp, push(k, dpk * Math.cos(angp), dpk * Math.sin(angp), 0)]);
      });
    } else {
      var hub = hubOf(d);
      var hubIdx = push(hub, 0, 0, 0);
      var sats = [];
      keys.forEach(function (k) {
        var cnt = d[k] - (k === hub ? 1 : 0);
        for (var q = 0; q < cnt; q++) sats.push(k);
      });
      var k2 = sats.length, angs = [], extra = null;
      if (shape === 'bent') {
        angs = [-90 - 52, -90 + 52];
      } else if (shape === 'tetra') {
        angs = [-90, 30, 150];
        if (k2 === 4) extra = { el: sats[3], z: 1 };
      } else if (shape === 'pyramidal' || shape === 'trigonal') {
        angs = [-90, 30, 150];
      } else if (k2 === 1) {
        angs = [-90];
      } else if (k2 === 2) {
        angs = [180, 0];
      } else if (k2 === 3) {
        angs = [-90, 30, 150];
      } else if (k2 === 4) {
        angs = [-90, 0, 90, 180];
      } else {
        for (i = 0; i < k2; i++) angs.push(-90 + 360 * i / k2);
      }
      for (i = 0; i < k2; i++) {
        if (extra && i === 3) continue;
        var el = sats[i], dd2 = dist(hub, el);
        var ra = (angs[i] || 0) * Math.PI / 180;
        var idx = push(el, dd2 * Math.cos(ra), dd2 * Math.sin(ra), 0);
        bonds.push([hubIdx, idx]);
      }
      if (extra) {
        var dd3 = dist(hub, extra.el);
        var idx3 = push(extra.el, 0, dd3 * 0.42, 2);
        bonds.push([hubIdx, idx3]);
      }
    }
    return { atoms: atoms, bonds: bonds };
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
    Object.keys(ELEM).forEach(function (k) {
      var base = ELEM[k].c;
      out += '<radialGradient id="cg-' + k + '" cx="31%" cy="24%" r="88%">' +
        '<stop offset="0%" stop-color="' + mix(base, true, 0.86) + '"/>' +
        '<stop offset="18%" stop-color="' + mix(base, true, 0.52) + '"/>' +
        '<stop offset="42%" stop-color="' + mix(base, true, 0.12) + '"/>' +
        '<stop offset="72%" stop-color="' + base + '"/>' +
        '<stop offset="100%" stop-color="' + mix(base, false, 0.62) + '"/>' +
        '</radialGradient>' +
        '<radialGradient id="rim-' + k + '" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="62%" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="86%" stop-color="#000" stop-opacity=".16"/>' +
        '<stop offset="100%" stop-color="#000" stop-opacity=".5"/>' +
        '</radialGradient>' +
        '<radialGradient id="sh-' + k + '" cx="74%" cy="84%" r="76%">' +
        '<stop offset="0%" stop-color="#000" stop-opacity=".30"/>' +
        '<stop offset="45%" stop-color="#000" stop-opacity=".14"/>' +
        '<stop offset="100%" stop-color="#000" stop-opacity="0"/>' +
        '</radialGradient>';
    });
    out += '<radialGradient id="specGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#FFFFFF" stop-opacity=".9"/>' +
      '<stop offset="55%" stop-color="#FFFFFF" stop-opacity=".35"/>' +
      '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '</radialGradient>';
    out += '<radialGradient id="molShadow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#000000" stop-opacity=".42"/>' +
      '<stop offset="55%" stop-color="#000000" stop-opacity=".18"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity="0"/>' +
      '</radialGradient>';
    return out + '</svg>';
  }

  function sphere(p, r, sym) {
    var id = ELEM[sym] ? sym : 'X';
    var X = p.x.toFixed(2), Y = p.y.toFixed(2), R = r.toFixed(2);
    var hx = (p.x - r * 0.30).toFixed(2), hy = (p.y - r * 0.34).toFixed(2);
    var cx2 = (p.x - r * 0.36).toFixed(2), cy2 = (p.y - r * 0.42).toFixed(2);
    var bx = (p.x + r * 0.20).toFixed(2), by = (p.y + r * 0.36).toFixed(2);
    return '<circle cx="' + X + '" cy="' + Y + '" r="' + R + '" fill="url(#cg-' + id + ')"/>' +
      '<circle cx="' + X + '" cy="' + Y + '" r="' + R + '" fill="url(#rim-' + id + ')"/>' +
      '<circle cx="' + X + '" cy="' + Y + '" r="' + R + '" fill="url(#sh-' + id + ')"/>' +
      '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + (r * 0.60).toFixed(2) + '" ry="' + (r * 0.50).toFixed(2) +
        '" fill="url(#specGlow)" opacity=".55"/>' +
      '<ellipse cx="' + cx2 + '" cy="' + cy2 + '" rx="' + (r * 0.21).toFixed(2) + '" ry="' + (r * 0.14).toFixed(2) +
        '" fill="#FFFFFF" opacity=".96" transform="rotate(-26 ' + cx2 + ' ' + cy2 + ')"/>' +
      '<ellipse cx="' + bx + '" cy="' + by + '" rx="' + (r * 0.34).toFixed(2) + '" ry="' + (r * 0.20).toFixed(2) +
        '" fill="#FFFFFF" opacity=".10"/>' +
      '<circle cx="' + X + '" cy="' + Y + '" r="' + (r * 0.985).toFixed(2) +
        '" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="' + (r * 0.055).toFixed(2) + '"/>';
  }

  var STICK_N = 0;
  function stick(a, b, w) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var px = -uy, py = ux;
    if (py > 0) { px = -px; py = -py; }
    var wa = w * 0.62, wb = w;                 /* الرابطة بترقّ عند الطرفين زى الأسطوانة */
    function poly(w1, w2, off, fill, op) {
      var p1 = (a.x + px * (off + w1 / 2)).toFixed(2) + ',' + (a.y + py * (off + w1 / 2)).toFixed(2);
      var p2 = (b.x + px * (off + w2 / 2)).toFixed(2) + ',' + (b.y + py * (off + w2 / 2)).toFixed(2);
      var p3 = (b.x + px * (off - w2 / 2)).toFixed(2) + ',' + (b.y + py * (off - w2 / 2)).toFixed(2);
      var p4 = (a.x + px * (off - w1 / 2)).toFixed(2) + ',' + (a.y + py * (off - w1 / 2)).toFixed(2);
      return '<polygon points="' + p1 + ' ' + p2 + ' ' + p3 + ' ' + p4 + '" fill="' + fill + '"' +
        (op ? ' opacity="' + op + '"' : '') + '/>';
    }
    return poly(wa, wb, 0, '#101720') +
      poly(wa * 0.82, wb * 0.82, 0, '#33404F') +
      poly(wa * 0.46, wb * 0.46, w * 0.13, '#7C8FA6', '.95') +
      poly(wa * 0.18, wb * 0.18, w * 0.22, '#EAF3FF', '.85');
  }

  function moleculeSVG(f) {
    var g = buildMol(f), atoms = g.atoms, i;
    var rr = atoms.map(function (a) { return rad(a.el); });
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (i = 0; i < atoms.length; i++) {
      minX = Math.min(minX, atoms[i].x - rr[i]); maxX = Math.max(maxX, atoms[i].x + rr[i]);
      minY = Math.min(minY, atoms[i].y - rr[i]); maxY = Math.max(maxY, atoms[i].y + rr[i]);
    }
    var w = Math.max(0.001, maxX - minX), h = Math.max(0.001, maxY - minY);
    var boxW = 97, boxH = 88, sc = Math.min(boxW / w, boxH / h);
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    var tx = 50, ty = 45;
    function px(a) { return tx + (a.x - cx) * sc; }
    function py(a) { return ty + (a.y - cy) * sc; }

    var s = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    s += '<ellipse cx="50" cy="' + Math.min(97, ty + (maxY - cy) * sc + 5).toFixed(1) + '" rx="' + Math.min(44, w * sc / 2).toFixed(1) +
      '" ry="' + Math.max(3, Math.min(9, h * sc * 0.09)).toFixed(1) + '" fill="url(#molShadow)"/>';

    g.bonds.forEach(function (b) {
      var a = atoms[b[0]], c = atoms[b[1]];
      var w2 = Math.min(rr[b[0]], rr[b[1]]) * sc * 0.52;
      s += stick({ x: px(a), y: py(a) }, { x: px(c), y: py(c) }, Math.max(1.2, w2));
    });

    var order = atoms.map(function (a, k) { return k; });
    order.sort(function (a, b) {
      var d = atoms[a].z - atoms[b].z;
      if (Math.abs(d) > 0.01) return d;
      return atoms[a].y - atoms[b].y;
    });
    order.forEach(function (k) {
      s += sphere({ x: px(atoms[k]), y: py(atoms[k]) }, Math.max(1.6, rr[k] * sc), atoms[k].el);
    });
    return s + '</svg>';
  }

  var SIZES = [54, 40, 33, 29, 25];
  function sizeFor(count) { return SIZES[Math.min(count, 5) - 1] || 22; }

  function copies(f, count) {
    /* المعاملات الكبيرة (١٥، ٢٥) مش منطقية نرسمها كلها — بنرسم ٢ ونكتب ×العدد */
    var shown = count <= 3 ? count : 2;
    var sz = sizeFor(shown), one = '';
    var inner = moleculeSVG(f);
    for (var i = 0; i < shown; i++) {
      one += '<span class="mOne" data-sz="' + sz + '" style="--sz:' + sz + '">' + inner + '</span>';
    }
    if (count > 3) one += '<span class="mTimes" data-sz="' + sz + '">×' + count + '</span>';
    return '<span class="mGrp' + (shown > 2 ? '' : ' one') + '">' + one + '</span>';
  }

  var ARROW = '<span class="arw9"></span>';
  function arrowOp(cond) {
    return '<span class="mOpCol">' +
      (cond ? '<span class="mCond">' + cond + '</span>' : '') +
      '<span class="mOp">' + ARROW + '</span></span>';
  }
  var PLUS = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>';

  if (!document.getElementById('molDefs')) {
    document.body.insertAdjacentHTML('beforeend', molDefs());
  }

  var root = document.getElementById('balStage');
  if (!root) return;
  var stepsEl = document.getElementById('balSteps');
  var backBtn = document.getElementById('balBack');

  var state = {
    i: -1,
    stage: 1,
    input: '',
    err: '',
    sugg: [],
    picks: [],
    pickLabel: '',
    prog: {},
    hist: null,
    mode: null,
    scaleQ: '',
    m: { counts: {}, picks: [], q: '', msg: '', msgKind: '', eqIdx: -1, stack: [] }
  };

  function eq() { return state.i >= 0 ? BANK[state.i] : null; }
  function pr() {
    if (state.i < 0) return null;
    if (!state.prog[state.i]) state.prog[state.i] = { coef: null, solved: false, msg: '', msgKind: '', culprit: -1 };
    return state.prog[state.i];
  }
  function coefs() {
    var p = pr(), e = eq();
    if (!p) return [];
    if (!p.coef) p.coef = e.r.concat(e.p).map(function () { return 1; });
    return p.coef;
  }

  function tally() {
    var e = eq(), c = coefs(), L = {}, R = {}, order = [];
    if (!e) return { order: [], L: {}, R: {}, ok: false };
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
    var t = tally(), c = coefs(), p = pr();
    if (!p) return;
    p.culprit = -1;
    p.diff = [];
    if (t.ok) {
      var g = c.reduce(function (a, b) { return gcd(a, b); });
      if (g > 1) {
        p.msgKind = 'bad';
        p.msg = 'الأرقام متساوية بس مش أصغر نسبة — كلها بتتقسم على ' + g + '. صغّرها.';
        return;
      }
      p.msgKind = 'ok';
      p.msg = 'مظبوطة ✓ عدد الذرات متساوي على الناحيتين: ' + tallyLine(t) + '.' +
        (p.helped ? ' (اتحلّت بمساعدة الهنت — جرّب الجاية لوحدك)' : '');
      return;
    }
    var bad = t.order.filter(function (k) { return (t.L[k] || 0) !== (t.R[k] || 0); });
    var k = bad[0], l = t.L[k] || 0, r = t.R[k] || 0;
    var shortSide = l < r ? 'L' : 'R';
    var cands = speciesWith(k, shortSide);
    cands.sort(function (a, b) { return a.n - b.n; });
    var who = cands.length ? cands[0] : null;
    if (who) p.culprit = who.i;
    p.diff = bad.map(function (kk) {
      return { el: kk, ar: elemAr(kk), l: t.L[kk] || 0, r: t.R[kk] || 0 };
    });
    p.msgKind = 'bad';
    p.msg = 'مش مظبوطة — لسه ' + toAr(bad.length) + (bad.length === 1 ? ' عنصر ' : ' عناصر ') +
      'مش متساوية. شوف التفصيل تحت' + (who ? ' · أسهل حاجة تبدأ بيها: معامل ' + fmt(who.f) : '') + '.';
  }

  /* ---------------- السجل: تاريخ التعديلات على كل معادلة ---------------- */
  var HKEY = 'chem.hist.v3';
  var HIST = null;
  function histAll() {
    if (HIST) return HIST;
    try { HIST = JSON.parse(localStorage.getItem(HKEY) || '{}'); } catch (e) { HIST = {}; }
    if (!HIST || typeof HIST !== 'object') HIST = {};
    return HIST;
  }
  function histSave() { try { localStorage.setItem(HKEY, JSON.stringify(histAll())); } catch (e) {} }
  function histRec(i) {
    var h = histAll(), k = 'e' + i;
    if (!h[k] || !h[k].log) h[k] = { i: i, t: 0, log: [] };
    return h[k];
  }
  function histPush(i, entry) {
    if (!(i >= 0 && i < BANK.length)) return;
    var h = histAll(), r = histRec(i), last = r.log[r.log.length - 1];
    entry.t = Date.now();
    if (entry.k === 'o' && last && last.k === 'o') { last.t = entry.t; r.t = entry.t; histSave(); return; }
    if (entry.k === 'c' && last && last.k === 'c') {
      if (last.c.join() === entry.c.join()) return;
      if (entry.t - last.t < 1600) { r.log[r.log.length - 1] = entry; r.t = entry.t; histSave(); return; }
    }
    r.log.push(entry);
    r.t = entry.t;
    if (r.log.length > 40) r.log = r.log.slice(-40);
    var keys = Object.keys(h).filter(function (k) { return k.charAt(0) === 'e'; });
    if (keys.length > 30) {
      keys.sort(function (a, b) { return (h[a].t || 0) - (h[b].t || 0); });
      keys.slice(0, keys.length - 30).forEach(function (k) { delete h[k]; });
    }
    histSave();
  }
  function histList() {
    var h = histAll(), out = [];
    Object.keys(h).forEach(function (k) {
      var r = h[k];
      if (r && r.log && r.log.length && r.i >= 0 && r.i < BANK.length) out.push(r);
    });
    out.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    return out;
  }
  function hhmm(ts) {
    var d = new Date(ts), h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  }
  function ago(ts) {
    var s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'دلوقتى';
    var m = Math.floor(s / 60);
    if (m < 60) return 'من ' + toAr(m) + ' دقيقة';
    var hh = Math.floor(m / 60);
    if (hh < 24) return 'من ' + toAr(hh) + ' ساعة';
    return 'من ' + toAr(Math.floor(hh / 24)) + ' يوم';
  }
  function histVerdict(r) {
    var helped = r.log.some(function (l) { return l.k === 'h'; });
    var last = null;
    r.log.forEach(function (l) { if (l.k === 'k') last = l; });
    if (last && last.ok) return { cls: 'ok', txt: helped ? 'اتحلّت بمساعدة' : 'محلولة ✓' };
    if (last) return { cls: 'bad', txt: 'لسه غلط' };
    return { cls: 'idle', txt: 'مفتوحة' };
  }
  function coefLine(e, c) {
    var l = e.r.map(function (f, j) { return c[j] + ' ' + fmt(f); }).join(' + ');
    var r2 = e.p.map(function (f, j) { return c[e.r.length + j] + ' ' + fmt(f); }).join(' + ');
    return '<span class="cfLine" dir="ltr">' + l + ' → ' + r2 + '</span>';
  }
  function badTxt(list) {
    return (list || []).map(function (d) { return d.ar + ' ' + d.l + ' شمال · ' + d.r + ' يمين'; }).join(' / ');
  }
  function logText(e, l) {
    if (l.k === 'o') return 'فتحت المعادلة';
    if (l.k === 'c') return 'المعاملات: ' + coefLine(e, l.c);
    if (l.k === 'h') return 'استخدمت هنت (مستوى ' + toAr(l.lvl) + ' من ٣)';
    if (l.k === 'k') return l.ok ? 'اتأكدت: مظبوطة ✓' : 'اتأكدت: غلط — ' + (badTxt(l.bad) || 'مش متساوية');
    if (l.k === 'i') return l.open ? 'فتحت الأيونية' : 'قفلت الأيونية';
    if (l.k === 'r') return 'صفّرت المعاملات';
    return '';
  }
  function histListHtml() {
    var list = histList();
    if (!list.length) return '<div class="state idle">لسه مفيش حاجة فى السجل — أول ما تشتغل على معادلة هتظهر هنا بتاريخها.</div>';
    return '<div class="prompt">آخر المعادلات اللى اشتغلت عليها. دوس على واحدة تشوف تاريخ تعديلاتها.</div>' +
      '<div class="hList">' + list.map(function (r) {
        var e = BANK[r.i], v = histVerdict(r);
        return '<button class="hRow" type="button" data-hrow="' + r.i + '">' +
          '<span class="hMain">' +
            '<span class="hEq">' + namesPlus(e.r) + ' <span class="wArrow">→</span> ' + namesPlus(e.p) + '</span>' +
            '<span class="hMeta">' + toAr(r.log.length) + ' تعديل · ' + ago(r.t) + '</span>' +
          '</span>' +
          '<span class="hBadge ' + v.cls + '">' + v.txt + '</span>' +
        '</button>';
      }).join('') + '</div>';
  }
  function histDetailHtml(i) {
    var e = BANK[i], r = histRec(i);
    var head = '<div class="hDetail">' +
      '<div class="hEqBig">' + wordEq(e) + '</div>' +
      (e.cond ? '<div class="hCondRow"><span class="mCond">' + e.cond + '</span></div>' : '') +
      whyLine(e, false) + '</div>';
    var rows = r.log.slice().reverse().map(function (l) {
      return '<div class="lgRow"><span class="lgTime">' + hhmm(l.t) + '</span>' +
        '<span class="lgTxt">' + logText(e, l) + '</span></div>';
    }).join('');
    return head + '<div class="lgList">' + rows + '</div>' +
      '<div class="acts">' +
        '<button class="bbtn ghost" type="button" data-act="histClose">رجوع</button>' +
        '<button class="bbtn primary" type="button" data-hopen="' + i + '">افتح المعادلة</button>' +
      '</div>';
  }
  function renderHist() {
    var d = state.hist && state.hist.i >= 0 ? state.hist.i : -1;
    var title = d >= 0 ? 'تاريخ المعادلة' : 'السجل';
    root.innerHTML = '<div class="panel">' +
      '<div class="pHead"><div class="pTitle">' + title + '</div>' +
        '<button class="histBtn" type="button" data-act="histClose">رجوع</button></div>' +
      (d >= 0 ? histDetailHtml(d) : histListHtml()) +
    '</div>';
  }
  function openFromHist(i) {
    if (!(i >= 0 && i < BANK.length)) return;
    startEquation(i);
    clearTimeout(chainT);
    var r = histRec(i), snap = null;
    r.log.forEach(function (l) { if (l.k === 'c') snap = l.c; });
    var p = pr();
    if (p && snap && snap.length === BANK[i].r.length + BANK[i].p.length) p.coef = snap.slice();
    state.hist = null;
    state.stage = 2;
    render();
  }

  /* ---------------- رسم الشاشة ---------------- */
  function renderSteps() {
    var p = pr();
    Array.prototype.forEach.call(stepsEl.querySelectorAll('.step'), function (b) {
      var s = +b.getAttribute('data-step');
      var done1 = !!(p && p.solved);
      b.classList.toggle('on', s === state.stage);
      b.classList.toggle('done', s === 1 ? done1 : !!(p && p.solved));
      b.classList.toggle('locked', s === 2 && !p);
    });
  }

  /* ---------------- الهنت ---------------- */
  var ELEM_AR = null;
  function elemAr(sym) {
    if (!ELEM_AR) {
      ELEM_AR = {};
      (window.ELEMENTS || []).forEach(function (el) { if (el && el.sym) ELEM_AR[el.sym] = el.ar; });
    }
    return ELEM_AR[sym] || sym;
  }

  /* العنصر اللى بيظهر في أقل عدد مواد — بيه نبدأ */
  function pivotElement(e) {
    var all = e.r.concat(e.p), counts = {}, order = [];
    all.forEach(function (f) {
      var d = parse(f);
      Object.keys(d).forEach(function (k) {
        if (order.indexOf(k) < 0) order.push(k);
        counts[k] = (counts[k] || 0) + 1;
      });
    });
    var best = order[0], bestN = counts[order[0]] || 0;
    order.forEach(function (k) { if (counts[k] < bestN) { best = k; bestN = counts[k]; } });
    return { el: best, n: bestN };
  }

  /* ---------------- سطر «حكاية المعادلة» بالعامية ---------------- */
  var STORY = {
    'تعادل': 'الحكاية: {A} حمض قابل {B} قاعدة، فالبروتون اتنقل من الحمض للقاعدة، واتكوّن ماء وملح بس — مفيش غاز ولا راسب.',
    'إحلال بسيط': 'الحكاية: {A} أنشط من العنصر اللى جوه المركب، فحل مكانه وطلّعه حر — عشان كده بنشوف عنصر لوحده وملح جديد.',
    'إحلال مزدوج': 'الحكاية: الاتنين أملاح، فبدّلوا الشركاء بينهم؛ والناتج اللى مش بيذوب هو اللى وقع راسب وخلّى التفاعل يمشى.',
    'حمض + كربونات': 'الحكاية: الحمض دخل على الكربونات فطرد منها غاز CO₂ — وده سبب الفوران اللى بتشوفه فى المعمل.',
    'احتراق': 'الحكاية: المادة بتحترق فى أكسجين، فالكربون بيروح CO₂ والهيدروجين بيروح H₂O — والطاقة بتطلع حرارة وضوء.',
    'اتحاد': 'الحكاية: العنصرين/المركبين دول مابيستغنوش عن بعض، فاتحدوا وبقوا حاجة واحدة.',
    'تفكك': 'الحكاية: مركب واحد اتكسّر بالحرارة لجزئين أو أكتر — عكس الاتحاد بالظبط.',
    'أكسدة واختزال': 'الحكاية: الإلكترونات اتنقلت من مادة لمادة؛ اللى فقد إلكترونات اتأكسد، واللى كسبها اتختزل.',
    'أخرى': 'الحكاية: {A} و{B} بيتفاعلوا مع بعض، والنواتج هى اللى شايفها على يمين السهم.'
  };

  function storyLine(e) {
    if (!e) return '';
    var tpl = STORY[e.type] || STORY['أخرى'];
    var a = arOf(e.r[0]) || e.r[0];
    var b = arOf(e.r[1]) || e.r[1] || '';
    var txt = tpl.replace('{A}', a).replace('{B}', b);
    var pv = pivotElement(e);
    var pvAr = elemAr(pv.el) || pv.el;
    var tip = pv.n <= 1
      ? ' وفى الوزن: {E} موجود فى مادة واحدة على كل ناحية، فابدأ بيه.'
      : ' وفى الوزن: {E} متكرر، فحاول تخلى عدده متساوى على الناحيتين الأول.';
    tip = tip.replace('{E}', pvAr);
    return '<div class="story"><span class="storyTag">حكاية</span><span class="storyTxt">' + txt + tip + '</span></div>';
  }

  function hintCount(p) { return p.hint || 0; }

  function useHint() {
    var e = eq(), p = pr(), c = coefs();
    if (!e || !p) return;
    var all = e.r.concat(e.p), cs = e.c || [], pv = pivotElement(e);
    p.hint = hintCount(p) + 1;
    p.diff = [];
    histPush(state.i, { k: 'h', lvl: p.hint });

    if (p.hint === 1) {
      p.hintMsg = 'ابدأ بعنصر ' + elemAr(pv.el) + ' (' + pv.el + ') — بيظهر في ' + pv.n +
        ' مواد بس. عُدّ ذراته على الناحيتين وعدّل المعاملات لحد ما يتساوى، وبعدها انتقل للعنصر اللى بعده.';
    } else if (p.hint === 2 && cs.length === all.length) {
      var pick = -1, i;
      for (i = 0; i < all.length; i++) { if (parse(all[i])[pv.el] && cs[i] > 1) { pick = i; break; } }
      if (pick < 0) { for (i = 0; i < all.length; i++) { if (cs[i] > 1) { pick = i; break; } } }
      if (pick < 0) pick = 0;
      p.revealed = p.revealed || {};
      p.revealed[pick] = true;
      c[pick] = cs[pick];
      p.hintMsg = 'معامل ' + (arOf(all[pick]) || all[pick]) + ' = ' + cs[pick] +
        ' — حطيته لك. الباقى عليك.';
      p.solved = false; p.msg = ''; p.culprit = -1;
    } else if (cs.length === all.length) {
      var left = cs.slice(0, e.r.length).map(function (n, i2) { return n + ' ' + e.r[i2]; }).join(' + ');
      var right = cs.slice(e.r.length).map(function (n, i3) { return n + ' ' + e.p[i3]; }).join(' + ');
      for (var k = 0; k < cs.length; k++) { c[k] = cs[k]; p.revealed[k] = true; }
      p.helped = true;
      p.hintMsg = 'ده الحل كامل: ' + left + ' → ' + right + '. اعتبرها محلولة بمساعدة — جرّب واحدة تانية لوحدك بعدها.';
      p.solved = false; p.msg = ''; p.culprit = -1;
    } else {
      p.hintMsg = 'مفيش حل محفوظ للمعادلة دي، جرّب تعدّد بنفسك.';
    }
    render();
  }

  function block(i, f, c, culprit, locked) {
    var p0 = pr();
    var rev = !!(p0 && p0.revealed && p0.revealed[i]);
    return '<span class="mBlock' + (culprit ? ' culprit' : '') + (rev ? ' rev' : '') + '">' +
      copies(f, c[i]) +
      '<span class="mCap"><span class="mCapTop"><span class="cf">' + c[i] + '</span><span class="fm">' + fmt(f) + '</span></span>' + nm(f) + '</span>' +
      (locked
        ? '<span class="coef lockTag">ثابت</span>'
        : '<span class="coef">' +
          '<button class="cb" type="button" data-bump="' + i + '" data-d="-1" aria-label="تقليل">−</button>' +
          '<button class="cb" type="button" data-bump="' + i + '" data-d="1" aria-label="زيادة">+</button>' +
          '</span>') +
      '</span>';
  }

  function molBlock(f, cls) {
    var s = sizeFor(1);
    return '<span class="mBlock' + (cls || '') + '"><span class="mGrp one"><span class="mOne" data-sz="' + s + '" style="--sz:' + s + '">' +
      moleculeSVG(f) + '</span></span><span class="mCap"><span class="mCapTop"><span class="fm">' + fmt(f) + '</span></span>' + nm(f) + '</span></span>';
  }

  /* ---------------- المعادلة الكلامية والأيونية ---------------- */
  function wordEq(e) {
    return namesPlus(e.r) + ' <span class="wArrow">→</span> ' + namesPlus(e.p);
  }

  function ionTerm(t) {
    if (t === '->') return '<span class="wArrow">→</span>';
    var m = /^(\d*)([A-Za-z0-9()]+)(\^[\d+\-]+)?(~[sg])?$/.exec(t);
    if (!m) return t;
    var q = m[3] ? m[3].slice(1) : '';
    var mark = m[4] === '~s' ? '↓' : (m[4] === '~g' ? '↑' : '');
    var sup = q ? '<sup>' + q.replace(/-/g, '−') + '</sup>' : '';
    return (m[1] || '') + fmt(m[2]) + sup + mark;
  }

  function ionLine(list) {
    var out = [];
    list.forEach(function (t, i) {
      if (t === '->') { out.push('<span class="wArrow">→</span>'); return; }
      if (i) out.push('<span class="iOp">+</span>');
      out.push('<span class="ion">' + ionTerm(t) + '</span>');
    });
    return out.join(' ');
  }

  function ionPanel(e, p) {
    if (!e.ion) return '';
    var open = !!p.ionOpen;
    var body = open
      ? '<div class="ionBox">' +
          '<div class="ionRow"><span class="ionLbl">الأيونية الكاملة</span><span class="ionEq" dir="ltr">' + ionLine(e.ion.full) + '</span></div>' +
          '<div class="ionRow"><span class="ionLbl">الأيونية المختصرة</span><span class="ionEq" dir="ltr">' + ionLine(e.ion.net) + '</span></div>' +
          '<div class="ionHint">الأيونات اللى مابتتغيرش (المتفرجة) بتتشال في المختصرة.</div>' +
        '</div>'
      : '';
    return '<button class="ionToggle" type="button" data-act="ion">' + (open ? 'اقفل الأيونية' : 'الأيونية') + '</button>' + body;
  }

  function whyLine(e, withTag) {
    if (!e || !e.why) return '';
    return '<div class="whyLine">' +
      (withTag ? '<span class="whyTag">' + e.type + '</span>' : '') +
      '<span class="whyTxt">' + e.why + '</span></div>';
  }

  function headRight(meta) {
    return '<div class="pMetaRow"><span class="pMeta">' + meta + '</span>' +
      '<button class="histBtn" type="button" data-act="hist" aria-label="السجل">السجل</button></div>';
  }

  /* ================= الوضع اليدوى: تركيب المركب من الجدول الدورى ================= */
  var MELS = (window.ELEMENTS || []).filter(function (el) { return el && el.sym; });
  var MMETAL = { alkali: 1, alkaline: 1, transition: 1, other: 1, lanthan: 1, actin: 1 };
  function mEl(sym) { for (var i = 0; i < MELS.length; i++) if (MELS[i].sym === sym) return MELS[i]; return null; }
  function mOrdered() {
    var syms = Object.keys(state.m.counts).filter(function (k) { return state.m.counts[k] > 0; });
    var hasMetal = syms.some(function (k) { var e = mEl(k); return e && MMETAL[e.cat]; });
    syms.sort(function (a, b) {
      if (hasMetal) {
        var ea = mEl(a) || {}, eb = mEl(b) || {};
        var ma = MMETAL[ea.cat] ? 0 : 1, mb = MMETAL[eb.cat] ? 0 : 1;
        if (ma !== mb) return ma - mb;
      }
      var w = { C: 0, H: 1 };
      var wa = w[a] === undefined ? 2 : w[a], wb = w[b] === undefined ? 2 : w[b];
      if (wa !== wb) return wa - wb;
      return a < b ? -1 : (a > b ? 1 : 0);
    });
    return syms;
  }
  /* ترتيب الصيغة الأيونية: الفلز الأول وبعده الأيون السالب فى شكله المعروف (SO4 · NO3 · OH ...) */
  var M_METAL = { Li:1,Na:1,K:1,Rb:1,Cs:1,Ag:1,Mg:1,Ca:1,Sr:1,Ba:1,Zn:1,Cu:1,Fe:1,Mn:1,Co:1,Ni:1,Sn:1,Pb:1,Hg:1,Al:1,Cr:1,Bi:1,Ti:1,Cd:1 };
  var M_ANION = [
    { f: 'CH3COO', d: { C: 2, H: 3, O: 2 } }, { f: 'H2PO4', d: { H: 2, P: 1, O: 4 } },
    { f: 'HSO4', d: { H: 1, S: 1, O: 4 } }, { f: 'HCO3', d: { H: 1, C: 1, O: 3 } },
    { f: 'HPO4', d: { H: 1, P: 1, O: 4 } }, { f: 'Cr2O7', d: { Cr: 2, O: 7 } },
    { f: 'CrO4', d: { Cr: 1, O: 4 } }, { f: 'MnO4', d: { Mn: 1, O: 4 } },
    { f: 'S2O3', d: { S: 2, O: 3 } }, { f: 'C2O4', d: { C: 2, O: 4 } },
    { f: 'SiO3', d: { Si: 1, O: 3 } }, { f: 'ClO4', d: { Cl: 1, O: 4 } },
    { f: 'ClO3', d: { Cl: 1, O: 3 } }, { f: 'PO4', d: { P: 1, O: 4 } },
    { f: 'SO4', d: { S: 1, O: 4 } }, { f: 'SO3', d: { S: 1, O: 3 } },
    { f: 'CO3', d: { C: 1, O: 3 } }, { f: 'NO3', d: { N: 1, O: 3 } },
    { f: 'NO2', d: { N: 1, O: 2 } }, { f: 'SCN', d: { S: 1, C: 1, N: 1 } },
    { f: 'ClO', d: { Cl: 1, O: 1 } }, { f: 'OH', d: { O: 1, H: 1 } },
    { f: 'CN', d: { C: 1, N: 1 } }, { f: 'O2', d: { O: 2 } },
    { f: 'Cl', d: { Cl: 1 } }, { f: 'Br', d: { Br: 1 } }, { f: 'I', d: { I: 1 } },
    { f: 'F', d: { F: 1 } }, { f: 'S', d: { S: 1 } }, { f: 'O', d: { O: 1 } },
    { f: 'N', d: { N: 1 } }, { f: 'P', d: { P: 1 } }, { f: 'C2', d: { C: 2 } }
  ];
  function mIonicFormula() {
    var counts = state.m.counts, syms = Object.keys(counts).filter(function (k) { return counts[k] > 0; });
    if (!syms.length) return null;
    var cat = null, i;
    for (i = 0; i < syms.length; i++) if (M_METAL[syms[i]]) { cat = syms[i]; break; }
    if (!cat && counts.N > 0 && counts.H === counts.N * 4) cat = 'NH4';
    if (!cat && counts.H > 0 && syms.length > 1) cat = 'H';
    if (!cat) return null;
    var rest = {};
    syms.forEach(function (k) { rest[k] = counts[k]; });
    var nCat = 1;
    if (cat === 'NH4') {
      nCat = counts.N;
      delete rest.N; delete rest.H;
    } else if (cat === 'H') { nCat = counts.H; delete rest.H; }
    else { nCat = counts[cat]; delete rest[cat]; }
    var keys = Object.keys(rest).filter(function (k) { return rest[k] > 0; });
    if (!keys.length) return null;
    var total = keys.reduce(function (a, k) { return a + rest[k]; }, 0);
    var an = null;
    for (i = 0; i < M_ANION.length; i++) {
      var a = M_ANION[i], ak = Object.keys(a.d);
      if (ak.length !== keys.length) continue;
      var ok = ak.every(function (k) { return rest[k] && rest[k] % a.d[k] === 0; });
      if (!ok) continue;
      var mult = rest[ak[0]] / a.d[ak[0]];
      if (!(mult >= 1) || ak.some(function (k) { return rest[k] / a.d[k] !== mult; })) continue;
      an = { f: a.f, n: mult, multi: ak.length > 1 };
      break;
    }
    if (!an) return null;
    var catTxt = cat === 'NH4' ? (nCat > 1 ? '(NH4)' + nCat : 'NH4') : cat + (nCat > 1 ? nCat : '');
    var anTxt = (an.multi && an.n > 1 ? '(' + an.f + ')' : an.f) + (an.n > 1 ? an.n : '');
    if (cat === 'H') { catTxt = 'H' + (nCat > 1 ? nCat : ''); anTxt = (an.multi && an.n > 1 ? '(' + an.f + ')' : an.f) + (an.n > 1 ? an.n : ''); }
    return catTxt + anTxt;
  }
  function mFormula() {
    var ionic = mIonicFormula();
    if (ionic) return ionic;
    var syms = mOrdered();
    if (!syms.length) return '';
    return syms.map(function (k) { return k + (state.m.counts[k] > 1 ? state.m.counts[k] : ''); }).join('');
  }
  function manualHtml() {
    var f = mFormula(), nm = f ? SPECIES[f] : null, syms = mOrdered(), q = state.m.q || '';
    var map = {}, cells = '', y, x;
    MELS.forEach(function (el) { if (el.x && el.y && el.y <= 7) map[el.y + '-' + el.x] = el; });
    for (y = 1; y <= 7; y++) {
      for (x = 1; x <= 18; x++) {
        var el2 = map[y + '-' + x];
        if (!el2) { cells += '<div class="ptSpacer"></div>'; continue; }
        var on = state.m.counts[el2.sym] > 0;
        var hit = !q || el2.sym.toLowerCase().indexOf(q.toLowerCase()) === 0 ||
          (el2.ar || '').indexOf(q) >= 0 || (el2.en || '').toLowerCase().indexOf(q.toLowerCase()) === 0;
        cells += '<button type="button" class="ptCell ' + (el2.cat || 'other') + (on ? ' has' : '') +
          '" data-sym="' + el2.sym + '" style="' + (hit ? '' : 'opacity:.25') + '">' + el2.sym +
          (on ? '<span class="cnt">' + state.m.counts[el2.sym] + '</span>' : '') + '</button>';
      }
    }
    var body;
    if (!f) {
      body = '<div class="asmEmpty">اضغط على العناصر اللي فوق عشان تبدأ تركيب الجزيء.<br>كل ضغطة = ذرة، والعدد اللي جنب العنصر هو عدد الذرات.</div>';
    } else {
      var rows = syms.map(function (k) {
        var e2 = mEl(k) || {};
        return '<button type="button" class="atomChip" data-mdec="' + k + '" aria-label="احذف ذرة">' +
          '<i class="atomDot" style="background:' + elemOf(k).c + '"></i>' +
          (e2.ar || k) + ' <b>' + state.m.counts[k] + '</b>' +
          '<span class="chipX" aria-hidden="true">×</span></button>';
      }).join('');
      var desc = (window.CHEM_DESC && window.CHEM_DESC[f]) || syms.map(function (k) { var e3 = mEl(k) || {}; return state.m.counts[k] + ' ' + (e3.ar || k); }).join(' و');
      body = '<div class="asmTop">' +
        '<div class="asmInfo"><div class="asmForm">' + fmt(f) + '</div>' +
          '<div class="asmAr">' + (nm ? nm.ar : 'دا مش مركب سليم') + '</div>' +
          '<div class="asmEn">' + (nm ? nm.en : '—') + '</div>' +
          '<div class="asmDesc">' + desc + '</div></div>' +
        '<div class="asmMol">' + (nm ? '<i class="spk s1"></i><i class="spk s2"></i><i class="spk s3"></i><i class="spk s4"></i><i class="spk s5"></i><i class="spk s6"></i>' : '') + moleculeSVG(f) + '</div>' +
        '</div>' +
        '<div class="atomRows">' + rows + '</div>' +
        (f ? '<div class="okRow">' +
          (nm ? '<div class="okBar"><span class="okIco">✓</span>تم تركيب جزيء ' + nm.ar + ' بنجاح!</div>' : '<span class="okBar okBarEmpty"></span>') +
          '<button type="button" class="undoBtn" data-mact="undo" aria-label="رجوع خطوة">' +
            '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 0 14H7"/></svg>' +
            'رجوع خطوة</button>' +
          '</div>' +
          (nm ? '<div class="prog"><i style="width:' + Math.min(100, 30 + syms.length * 18) + '%"></i></div>' : '') : '');
    }
    var chips = '<div class="reactBar"><div class="rbHead">المتفاعلات</div>' +
      (state.m.picks.length
        ? '<div class="rbRow">' + state.m.picks.map(function (pk, i) {
            var pm = SPECIES[pk] || {};
            return '<div class="rbCard">' +
              '<span class="rbMol">' + moleculeSVG(pk) + '</span>' +
              '<span class="rbTxt"><b dir="ltr">' + fmt(pk) + '</b><i>' + (pm.ar || '') + '</i></span>' +
              '<button class="rbDel" type="button" data-mdel="' + i + '" aria-label="حذف">×</button>' +
              '</div>';
          }).join('') + '</div>'
        : '<div class="rbEmpty">لسه مفيش متفاعلات — ركّب مركب من الجدول تحت.</div>') +
      eqPreviewHtml() + '</div>';
    var msg = state.m.msg ? '<div class="state ' + (state.m.msgKind || 'idle') + '">' + state.m.msg + '</div>' : '';
    var rulePick = '';
    if (state.m.preds && state.m.preds.length) {
      rulePick = '<div class="rulePick"><div class="rpHead">المتفاعلين دول مش فى البنك، بس فى أكتر من تفاعل بقاعدة عامة — اختار:</div>' +
        state.m.preds.map(function (pp, i) {
          return '<button type="button" class="rpBtn" data-mpred="' + i + '">' +
            '<b dir="ltr">' + fmt(pp.r.join(' + ')) + ' &rarr; ' + fmt(pp.p.join(' + ')) + '</b>' +
            '<span>' + pp.type + '</span></button>';
        }).join('') + '</div>';
    }
    return '<div class="mInline">' +
      '<div class="mSearch"><input type="text" id="mQ" dir="auto" placeholder="ابحث عن عنصر… (C / كربون / Carbon)" value="' + (q || '').replace(/"/g, '&quot;') + '"></div>' +
      '<div class="ptWrap"><div class="ptGrid">' + cells + '</div></div>' +
      '<div class="asm">' + body + '</div>' + chips + rulePick + msg +
      '<div class="asmBtns">' +
        '<button type="button" class="btnGhost" data-mact="clear">مسح الكل</button>' +
        (state.m.eqIdx >= 0 ? '' :
          '<button type="button" class="btnMain" data-mact="next" ' + (f && nm ? '' : 'disabled') + '>' +
            (state.m.picks.length ? 'أضف المتفاعل التانى (التالي)' : 'أضف إلى المعادلة (التالي)') + '</button>') +
      '</div></div>';
  }
  function eqPreviewHtml() {
    var picks = state.m.picks;
    if (!picks.length) return '';
    if (picks.length === 1) {
      return '<div class="eqPrev" dir="ltr">' + fmt(picks[0]) + ' + ؟ <span class="eqArr">&rarr;</span> ؟</div>' +
        '<div class="eqPrevNote">ضيف المتفاعل التانى عشان المعادلة تتكوّن.</div>';
    }
    if (state.m.eqIdx < 0) return '';
    var e = BANK[state.m.eqIdx], c = e.c || [];
    var prods = e.p.map(function (f, j) {
      var k = c[e.r.length + j] || 1;
      return (k > 1 ? k : '') + fmt(f);
    }).join(' + ');
    return '<div class="eqPrev" dir="ltr">' + picks.map(function (f) { return fmt(f); }).join(' + ') +
      ' <span class="eqArr">&rarr;</span> ' + prods + '</div>' +
      '<button class="btnMain rbGo" type="button" data-mact="balance">وازن المعادلة (المتفاعلات بس)</button>';
  }
  function mNext() {
    var f = mFormula();
    if (!f) return;
    if (!SPECIES[f] && RULES) RULES.ensureSpecies(f);
    if (!SPECIES[f]) { state.m.msg = 'المركب «' + f + '» دا مش مركب سليم — جرّب تركيب تانى.'; state.m.msgKind = 'bad'; render(); return; }
    state.m.picks.push(f);
    state.m.eqIdx = -1;
    state.m.counts = {}; state.m.q = '';
    if (state.m.picks.length >= 2) {
      var two = state.m.picks.slice(0, 2);
      mSubmit(two);
      return;
    }
    state.m.msg = 'تمام — ركّب المتفاعل التانى.'; state.m.msgKind = 'ok';
    render();
  }
  function mSubmit(two) {
    var cands = findCandidates(two);
    if (!cands.length && RULES) {
      var preds = RULES.predict(two);
      if (preds.length === 1) {
        state.m.counts = {}; state.m.msg = ''; state.m.preds = null;
        state.m.eqIdx = autoEq(preds[0]);
        render(); return;
      }
      if (preds.length > 1) {
        state.m.preds = preds; state.m.counts = {}; state.m.eqIdx = -1;
        state.m.msg = ''; state.m.msgKind = '';
        render(); return;
      }
      state.m.msg = RULES.explain(two); state.m.msgKind = 'bad';
      render(); return;
    }
    if (!cands.length) {
      state.m.msg = 'مفيش تفاعل محفوظ بين ' + namesPlus(two) + '.'; state.m.msgKind = 'bad';
      render(); return;
    }
    var idx = cands.length === 1 ? cands[0] : -1;
    if (idx < 0) { var ex = findEquation(two); idx = ex >= 0 ? ex : cands[0]; }
    state.m.counts = {}; state.m.msg = '';
    state.m.eqIdx = idx;
    render();
  }

  function renderStage1() {
    var e = eq();
    var sugg = state.sugg.length
      ? '<div class="sugg">' + state.sugg.map(function (s) {
        return '<button class="suggBtn" type="button" data-ex="' + s + '">' + s + '</button>';
      }).join('') + '</div>'
      : '';

    var picks = (!e && state.picks.length)
      ? '<div class="pickLabel">' + (state.pickLabel || 'أقرب معادلات موجودة في البنك — دوس على اللي تقصدها:') + '</div>' +
        '<div class="picks">' + state.picks.map(function (pk) {
          var pe = BANK[pk.i];
          if (!pe) return '';
          return '<button class="pickBtn" type="button" data-pick="' + pk.i + '">' +
            '<span class="pickEq">' + pk.title + '</span>' +
            '<span class="pickType">' + pk.sub + '</span>' +
            '</button>';
        }).join('') + '</div>'
      : '';

    var stage;
    if (e) {
      stage = '<div class="eqStage">' +
        e.r.map(function (f) { return molBlock(f); }).join('<span class="mOp">' + PLUS + '</span>') +
        arrowOp(e.cond) +
        e.p.map(function (f) { return molBlock(f, ' in'); }).join('<span class="mOp">' + PLUS + '</span>') +
        '</div>';
    } else {
      stage = '<div class="eqStage bare"><div class="hintBox">اكتب المتفاعلات فوق، وإحنا نطلّعلك النواتج والمعادلة غير موزونة.</div></div>';
    }

    var stateHtml = state.err
      ? '<div class="state bad">' + state.err + '</div>'
      : (e
        ? '<div class="state ok">المعادلة اتكوّنت — يلا نوزنها.</div>'
        : '<div class="state idle">مثال: الميثان + الأكسجين · أو CH4 + O2</div>');

    var tabsHtml = '<div class="mtabs pgTabs">' +
      '<button type="button" class="mtab' + (state.mode === 'manual' ? ' on' : '') + '" data-mtab="manual">يدوى</button>' +
      '<button type="button" class="mtab' + (state.mode === 'auto' ? ' on' : '') + '" data-mtab="auto">أوتوماتيك</button>' +
      '<button type="button" class="mtab' + (state.mode === 'scale' ? ' on' : '') + '" data-mtab="scale">الميزان</button>' +
      '</div>';

    var manualPage =
      '<div class="pgPage" data-page="manual">' +
        '<div class="panel">' +
          '<div class="pHead"><div class="pTitle">كوّن المعادلة — يدوى</div>' + headRight('المرحلة ١') + '</div>' +
          '<div class="prompt">دوس على العناصر من الجدول: كل ضغطة = ذرة. ركّب المتفاعل الأول، وبعدها التانى، وبعدها وازن.</div>' +
          manualHtml() +
        '</div>' +
      '</div>';

    var autoPage =
      '<div class="pgPage" data-page="auto">' +
        '<div class="panel">' +
          '<div class="pHead"><div class="pTitle">كوّن المعادلة — أوتوماتيك</div>' + headRight('المرحلة ١') + '</div>' +
          '<div class="prompt">اكتب المتفاعلات اللي بتدخل التفاعل — بالعربي أو بالصيغة.</div>' +
          '<form class="ask" autocomplete="off" novalidate>' +
            '<input class="askInput" id="askInput" type="text" dir="auto" enterkeyhint="go" ' +
              'placeholder="الميثان + الأكسجين" value="' + (state.input || '').replace(/"/g, '&quot;') + '">' +
            '<button class="askGo" type="submit">كوّن</button>' +
          '</form>' +
          '<div id="liveBox">' + liveHtml() + '</div>' +
          stage +
          (e ? storyLine(e) : '') +
          (e ? '<div class="wordEq">' + wordEq(e) + '</div>' + whyLine(e, true) : '') +
          stateHtml +
          picks +
          sugg +
          '<div class="acts"><button class="bbtn ghost" type="button" data-act="clear">امسح</button></div>' +
        '</div>' +
      '</div>';

    root.innerHTML = tabsHtml +
      (state.mode === 'manual' ? manualPage : autoPage);

    if (state.mode === null) {
      var pn = root.querySelector('.panel');
      if (pn) {
        pn.classList.add('modeDim');
        pn.insertAdjacentHTML('beforeend',
          '<div class="modeOv"><div class="modeCard">' +
            '<div class="modeTitle">اختار طريقة تكوين المعادلة</div>' +
            '<button class="modeBtn" type="button" data-mtab="manual">' +
              '<b>يدوى</b><span>الطالب يكوّن المركب عنصر عنصر من الجدول الدورى</span></button>' +
            '<button class="modeBtn" type="button" data-mtab="auto">' +
              '<b>أوتوماتيك</b><span>يكتب المتفاعلات بالعربي أو بالصيغة وإحنا نطلّع المعادلة</span></button>' +
            '<button class="modeBtn" type="button" data-mtab="scale">' +
              '<b>الميزان</b><span>عدّل المعاملات لحد ما الكفتين يتساووا</span></button>' +
          '</div></div>');
      }
    }
  }


  /* ================= وضع الميزان: كفتين + عدّاد لكل عنصر ================= */
  var SCALE_POOL = null;

  function needsBalancing(e) {
    var L = {}, R = {}, equal = true;
    e.r.forEach(function (f) { var d = parse(f); Object.keys(d).forEach(function (k) { L[k] = (L[k] || 0) + d[k]; }); });
    e.p.forEach(function (f) { var d = parse(f); Object.keys(d).forEach(function (k) { R[k] = (R[k] || 0) + d[k]; }); });
    Object.keys(L).concat(Object.keys(R)).forEach(function (k) { if ((L[k] || 0) !== (R[k] || 0)) equal = false; });
    return !equal;
  }

  function scalePool() {
    if (SCALE_POOL) return SCALE_POOL;
    SCALE_POOL = [];
    for (var i = 0; i < BANK.length; i++) {
      var e = BANK[i];
      if (!e || !e.r || !e.p) continue;
      if (e.r.length + e.p.length > 4) continue;
      if (!needsBalancing(e)) continue;
      SCALE_POOL.push(i);
    }
    return SCALE_POOL;
  }

  function scaleSearch(q) {
    var pool = scalePool(), out = [], qq = (q || '').trim();
    if (!qq) return pool.slice(0, 10);
    var low = qq.toLowerCase();
    for (var i = 0; i < pool.length && out.length < 12; i++) {
      var e = BANK[pool[i]];
      var hay = e.r.concat(e.p).join(' ').toLowerCase() + ' ' + namesPlus(e.r) + ' ' + namesPlus(e.p);
      if (hay.indexOf(low) >= 0) out.push(pool[i]);
    }
    return out;
  }

  function pickRow(i) {
    var e = BANK[i];
    if (!e) return '';
    return '<button class="pickBtn" type="button" data-pick="' + i + '">' +
      '<span class="pickEq">' + namesPlus(e.r) + ' → ' + namesPlus(e.p) + '</span>' +
      '<span class="pickType" dir="ltr">' + e.r.map(function (f) { return fmt(f); }).join(' + ') + ' → ' + e.p.map(function (f) { return fmt(f); }).join(' + ') + '</span>' +
      '</button>';
  }

  function scalePicker() {
    var ids = scaleSearch(state.scaleQ || '');
    return '<div class="pgPage" data-page="scale"><div class="panel">' +
      '<div class="pHead"><div class="pTitle">الميزان — اختار معادلة</div>' + headRight('طريقة الميزان') + '</div>' +
      '<div class="prompt">دوّر على معادلة من بنك اللعبة (بالعربي أو بالصيغة)، أو جرّب واحدة عشوائية.</div>' +
      '<form class="ask" autocomplete="off" novalidate id="scSearchForm">' +
        '<input class="askInput" id="scSearch" type="text" dir="auto" placeholder="مثال: هيدروجين + أكسجين" value="' + (state.scaleQ || '').replace(/"/g, '&quot;') + '">' +
        '<button class="askGo" type="submit">دوّر</button>' +
      '</form>' +
      '<div class="acts" style="justify-content:center"><button class="bbtn ghost" type="button" data-scale-random="1">معادلة عشوائية</button></div>' +
      '<div class="pickLabel">' + (state.scaleQ ? 'نتايج البحث:' : 'معادلات محتاجة وزن (أول ١٠):') + '</div>' +
      '<div class="picks">' + ids.map(pickRow).join('') + '</div>' +
      '</div></div>';
  }

  function scaleTerm(i, f, n) {
    return '<span class="scTerm">' +
      '<span class="scCtl">' +
        '<button class="cb" type="button" data-bump="' + i + '" data-d="-1" aria-label="تقليل">−</button>' +
        '<span class="scCf">' + n + '</span>' +
        '<button class="cb" type="button" data-bump="' + i + '" data-d="1" aria-label="زيادة">+</button>' +
      '</span>' +
      '<span class="scFm">' + fmt(f) + '</span>' +
      '</span>';
  }

  /* حبات الكفة: لحد ٢ حبتين منفصلتين، وبعد كده حبة واحدة بعدّاد ×n عشان ما يطلعش برة الطبق */
  function scTokens(arr, c, base) {
    var out = [];
    arr.forEach(function (f, j) {
      var n = c[base + j] || 0;
      if (!n) return;
      if (n <= 2) { for (var k = 0; k < n; k++) out.push({ f: f, n: 1 }); }
      else out.push({ f: f, n: n });
    });
    return out;
  }
  function scChipInner(tok) {
    return fmt(tok.f) + (tok.n > 1 ? '<span class="scX">×' + scAr(tok.n) + '</span>' : '');
  }
  function scChipKey(tok) { return tok.f + '|' + tok.n; }

  /* كفة معلّقة: بتعرض عدد الجزئيات على حسب المعامل اللى الطالب كتبه */
  function scPan(e, c, side) {
    var arr = side === 'L' ? e.r : e.p, base = side === 'L' ? 0 : e.r.length;
    var chips = '';
    scTokens(arr, c, base).forEach(function (tok) {
      chips += '<span class="scU" data-f="' + tok.f + '" data-n="' + tok.n + '">' + scChipInner(tok) + '</span>';
    });
    var total = 0;
    arr.forEach(function (f, j) { total += (c[base + j] || 0); });
    var dense = total > 4 ? ' dense' : (total > 2 ? ' med' : '');
    return '<span class="scTray' + dense + '" data-tray="' + side + '">' + (chips || '<span class="scEmpty">فاضية</span>') + '</span>' +
      '<span class="scPlate' + (side === 'R' ? ' r' : '') + '">' + (side === 'L' ? 'المتفاعلات' : 'النواتج') + '</span>';
  }

  /* ===== أدوات الميزان المشتركة (بتتستخدم فى البناء وفى التحديث فى المكان) ===== */
  var SCAR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function scAr(n) { return String(n).split('').map(function (d) { return SCAR[+d] || d; }).join(''); }
  function scCntTxt(n) { return n === 1 ? 'ذرة واحدة' : scAr(n) + ' ذرات'; }
  function scTrayList(arr, c, base) {
    var out = [];
    arr.forEach(function (f, j) {
      var n = c[base + j] || 0;
      for (var k = 0; k < n; k++) out.push(f);
    });
    return out;
  }
  function scaleStatusHtml(t, Lt, Rt, diff) {
    if (t.ok) return '<div class="scDone">✓ موزونة! كل عنصر متساوى فى الكفتين</div>';
    if (diff === 0) {
      var pairs = t.order.filter(function (k) { return (t.L[k] || 0) !== (t.R[k] || 0); }).map(function (k) {
        return k + ': متفاعلات ' + scAr(t.L[k] || 0) + ' / نواتج ' + scAr(t.R[k] || 0);
      }).join(' · ');
      return '<div class="scFlat"><b>المجموع متساوى (' + scAr(Lt) + ' = ' + scAr(Rt) + ') بس العناصر نفسها مش متساوية</b>' +
        '<span>الميزان بيقيس عدد الذرات الكلى، فبقى أفقى — لكن المعادلة لسه مش موزونة. الفرق: ' + pairs + '</span></div>';
    }
    return '<div class="scTodo">' + (diff > 0 ? 'النواتج أتقل بـ ' : 'المتفاعلات أتقل بـ ') + scCntTxt(Math.abs(diff)) + '</div>';
  }
  function scTotals(t) {
    var Lt = 0, Rt = 0;
    t.order.forEach(function (k) { Lt += (t.L[k] || 0); Rt += (t.R[k] || 0); });
    return { L: Lt, R: Rt, diff: Rt - Lt };
  }
  function scAngle(diff) { return 13 * Math.tanh(diff / 2.2); }

  function renderScale() {
    if (!root) return;
    var e = eq();
    var tabs = '<div class="mtabs pgTabs">' +
      '<button type="button" class="mtab' + (state.mode === 'manual' ? ' on' : '') + '" data-mtab="manual">يدوى</button>' +
      '<button type="button" class="mtab' + (state.mode === 'auto' ? ' on' : '') + '" data-mtab="auto">أوتوماتيك</button>' +
      '<button type="button" class="mtab on" data-mtab="scale">الميزان</button>' +
      '</div>';
    if (!e) { root.innerHTML = tabs + scalePicker(); return; }

    var c = coefs(), t = tally();
    var TT = scTotals(t), Lt = TT.L, Rt = TT.R, diff = TT.diff;

    var left = [], right = [];
    e.r.forEach(function (f, i) { left.push(scaleTerm(i, f, c[i])); });
    e.p.forEach(function (f, j) { right.push(scaleTerm(e.r.length + j, f, c[e.r.length + j])); });
    var eqLine = left.join('<span class="mOp">+</span>') + '<span class="scArrow">→</span>' + right.join('<span class="mOp">+</span>');

    var flat = (diff === 0 && !t.ok);
    var rows = t.order.map(function (k) {
      var a = t.L[k] || 0, b = t.R[k] || 0, mx = Math.max(a, b, 1), ok = a === b;
      return '<div class="scRow' + (ok ? ' ok' : (flat ? ' bad' : '')) + '" data-row="' + k + '" dir="ltr">' +
        '<span class="scEl">' + k + '</span>' +
        '<span class="scBar"><i style="width:' + (100 * a / mx) + '%"></i></span>' +
        '<span class="scNum">' + a + '</span>' +
        '<span class="scNum">' + b + '</span>' +
        '<span class="scBar r"><i style="width:' + (100 * b / mx) + '%"></i></span>' +
        '</div>';
    }).join('');

    /* الميل بدالة مقعّرة: الفرق الصغير يبان، والكبير ميزيدش عن MAX */
    var ang = scAngle(diff);
    var cnt = scCntTxt, arNum = scAr;
    var status = scaleStatusHtml(t, Lt, Rt, diff);

    root.innerHTML = tabs +
      '<div class="pgPage" data-page="scale"><div class="panel">' +
        '<div class="pHead"><div class="pTitle">الميزان</div>' + headRight(t.ok ? 'موزونة' : (flat ? 'المجموع متساوى' : 'المرحلة ١')) + '</div>' +
        '<div class="prompt">غيّر الأرقام اللى جنب كل مركب (− و +) لحد ما عدد ذرات كل عنصر يتساوى فى الكفتين. الأرقام الصغيرة جوه الصيغة نوع المادة ومينفعش تتغيّر.</div>' +
        '<div class="scEq" dir="ltr">' + eqLine + '</div>' +
        '<div class="scRig">' +
          '<div class="scGauge"><span class="scTick t1"></span><span class="scTick t2"></span><span class="scTick t3"></span>' +
            '<span class="scTick t4"></span><span class="scTick t5"></span></div>' +
          '<div class="scArm" style="transform:rotate(' + ang.toFixed(2) + 'deg)">' +
            '<span class="scBar2"></span>' +
            '<span class="scHang L"><span class="scRing"></span><span class="scRope"></span>' +
              '<span class="scPan" style="transform:rotate(' + (-ang).toFixed(2) + 'deg)">' + scPan(e, c, 'L') + '</span>' +
            '</span>' +
            '<span class="scHang R"><span class="scRing"></span><span class="scRope"></span>' +
              '<span class="scPan" style="transform:rotate(' + (-ang).toFixed(2) + 'deg)">' + scPan(e, c, 'R') + '</span>' +
            '</span>' +
          '</div>' +
          '<span class="scNeedle" style="transform:translateX(-50%) rotate(' + (ang * 1.9).toFixed(2) + 'deg)"></span>' +
          '<span class="scPivot"></span>' +
          '<span class="scColumn"></span>' +
          '<span class="scBase"></span>' +
        '</div>' +
        '<div class="scTotals"><span class="scCnt L">' + cnt(Lt) + '</span><span class="scCntCap">مجموع الذرات</span><span class="scCnt R">' + cnt(Rt) + '</span></div>' +
        '<div class="scStat" data-status="1">' + status + '</div>' +
        '<div class="scHead" dir="ltr"><span class="scEl">العنصر</span><span>متفاعلات</span><span>نواتج</span></div>' +
        '<div class="scRows">' + rows + '</div>' +
        '<div class="acts">' +
          '<button class="bbtn ghost" type="button" data-act="clear">امسح</button>' +
          '<button class="bbtn ghost" type="button" data-scale-other="1">معادلة تانية</button>' +
        '</div>' +
      '</div></div>';
    fitMols();
  }

  /* ---------- تحديث فى المكان: مفيش إعادة بناء للكارت ولا وميض ---------- */
  function removeChip(el) {
    if (!el || !el.parentNode) return;
    el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 180);
  }
  function paintTray(tray, arr, c, base) {
    if (!tray) return;
    var want = scTokens(arr, c, base);
    var have = [].slice.call(tray.querySelectorAll('.scU:not(.out)'));
    var k = 0;
    while (k < have.length && k < want.length && scChipKey(want[k]) === (have[k].getAttribute('data-f') + '|' + have[k].getAttribute('data-n'))) k++;
    while (have.length > k) removeChip(have.pop());
    for (var j = k; j < want.length; j++) {
      var sp = document.createElement('span');
      sp.className = 'scU in';
      sp.setAttribute('data-f', want[j].f);
      sp.setAttribute('data-n', String(want[j].n));
      sp.innerHTML = scChipInner(want[j]);
      var live = [].slice.call(tray.querySelectorAll('.scU:not(.out)'));
      tray.insertBefore(sp, live[j] || null);
    }
    var total = 0;
    arr.forEach(function (f, jj) { total += (c[base + jj] || 0); });
    tray.className = 'scTray' + (total > 4 ? ' dense' : (total > 2 ? ' med' : ''));
    var empty = tray.querySelector('.scEmpty');
    if (total && empty) empty.parentNode.removeChild(empty);
    if (!total && !empty) {
      var em = document.createElement('span');
      em.className = 'scEmpty'; em.textContent = 'فاضية';
      tray.appendChild(em);
    }
  }
  function updateScale() {
    if (!root) return;
    var page = root.querySelector('[data-page="scale"]');
    var e = eq();
    if (!page || !e) { renderScale(); return; }
    var c = coefs(), t = tally(), TT = scTotals(t), ang = scAngle(TT.diff);
    var flat = (TT.diff === 0 && !t.ok);

    var ctl = page.querySelectorAll('.scEq .scTerm .scCtl');
    for (var i = 0; i < ctl.length; i++) {
      var cf = ctl[i].querySelector('.scCf');
      if (cf && cf.textContent !== String(c[i])) cf.textContent = String(c[i]);
    }

    paintTray(page.querySelector('[data-tray="L"]'), e.r, c, 0);
    paintTray(page.querySelector('[data-tray="R"]'), e.p, c, e.r.length);

    var arm = page.querySelector('.scArm');
    if (arm) arm.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
    var pans = page.querySelectorAll('.scPan');
    for (var j = 0; j < pans.length; j++) pans[j].style.transform = 'rotate(' + (-ang).toFixed(2) + 'deg)';
    var nd = page.querySelector('.scNeedle');
    if (nd) nd.style.transform = 'translateX(-50%) rotate(' + (ang * 1.9).toFixed(2) + 'deg)';

    var cl = page.querySelector('.scCnt.L'), cr = page.querySelector('.scCnt.R');
    if (cl) cl.textContent = scCntTxt(TT.L);
    if (cr) cr.textContent = scCntTxt(TT.R);

    var st = page.querySelector('[data-status]');
    var html = scaleStatusHtml(t, TT.L, TT.R, TT.diff);
    if (st && st.innerHTML !== html) st.innerHTML = html;

    t.order.forEach(function (k) {
      var row = page.querySelector('[data-row="' + k + '"]');
      if (!row) return;
      var a = t.L[k] || 0, b = t.R[k] || 0, mx = Math.max(a, b, 1), ok = a === b;
      row.className = 'scRow' + (ok ? ' ok' : (flat ? ' bad' : ''));
      var nums = row.querySelectorAll('.scNum');
      if (nums[0] && nums[0].textContent !== String(a)) nums[0].textContent = String(a);
      if (nums[1] && nums[1].textContent !== String(b)) nums[1].textContent = String(b);
      var bars = row.querySelectorAll('.scBar i');
      if (bars[0]) bars[0].style.width = (100 * a / mx) + '%';
      if (bars[1]) bars[1].style.width = (100 * b / mx) + '%';
    });

    var meta = page.querySelector('.pMeta');
    if (meta) meta.textContent = t.ok ? 'موزونة' : (flat ? 'المجموع متساوى' : 'المرحلة ١');
  }

  function renderStage2() {
    var e = eq();
    if (!e) { state.stage = 1; renderStage1(); return; }
    var p = pr(), c = coefs(), t = tally();
    var parts = [], idx = 0;
    e.r.forEach(function (f, i) {
      if (i) parts.push('<span class="mOp">' + PLUS + '</span>');
      parts.push(block(idx++, f, c, p.culprit === idx - 1));
    });
    parts.push(arrowOp(e.cond));
    e.p.forEach(function (f, j) {
      if (j) parts.push('<span class="mOp">' + PLUS + '</span>');
      parts.push(block(idx++, f, c, p.culprit === idx - 1, p.lock));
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

    var diffHtml = (p.diff && p.diff.length && p.msgKind === 'bad')
      ? '<div class="diffList">' + p.diff.map(function (d) {
        var less = d.l < d.r ? 'l' : (d.r < d.l ? 'r' : '');
        return '<div class="dRow">' +
          '<span class="dEl"><b>' + d.ar + '</b><i dir="ltr">' + d.el + '</i></span>' +
          '<span class="dNum' + (less === 'l' ? ' less' : '') + '">شمال <b>' + d.l + '</b></span>' +
          '<span class="dNum' + (less === 'r' ? ' less' : '') + '">يمين <b>' + d.r + '</b></span>' +
          '</div>';
      }).join('') + '</div>'
      : '';

    var hintHtml = p.hintMsg
      ? '<div class="hintNote">' + p.hintMsg + '</div>'
      : '';
    if (p.solved) {
      acts = '<button class="bbtn ghost glowBtn" type="button" data-act="reset">امسح</button>' +
        '<button class="bbtn primary" type="button" data-act="restart">معادلة تانية</button>';
    } else {
      var hc = hintCount(p);
      acts = '<button class="bbtn ghost glowBtn" type="button" data-act="reset">امسح</button>' +
        '<button class="bbtn ghost hintBtn" type="button" data-act="hint">' +
        (hc ? 'هنت ' + toAr(hc) + '/٣' : 'هنت') + '</button>' +
        '<button class="bbtn primary" type="button" data-act="check2">اتأكد</button>';
    }

    root.innerHTML =
      '<div class="panel">' +
        '<div class="pHead"><div class="pTitle">وازن المعادلة</div>' + headRight(e.type) + '</div>' +
        '<div class="prompt">غيّر المعامل اللي قبل كل مادة بـ − و + لحد ما عدد ذرات كل عنصر يتساوى على الناحيتين. (لو ضغطت مطوّل على + أو − بتزيد بسرعة)</div>' +
        '<div class="eqStage">' + parts.join('') + '</div>' +
        storyLine(e) +
        '<div class="tally">' + rows + '</div>' +
        stateHtml +
        diffHtml +
        '<div class="wordEq">' + wordEq(e) + '</div>' +
        whyLine(e, false) +
        ionPanel(e, p) +
        hintHtml +
        '<div class="acts">' + acts + '</div>' +
      '</div>';
  }

  function fitMols() {
    var stage = root.querySelector('.eqStage');
    if (!stage || stage.classList.contains('bare')) return;
    /* السطر كله على صف واحد: نصغّر كل المقاسات (--p) لحد ما يدخل عرض الشاشة */
    /* المقاس الأساسى من الجذر، مش من السطر نفسه — عشان ميتصغّرش أكتر من اللازم مع كل إعادة ملاءمة */
    var baseP = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--p')) || 1;
    function apply(k) {
      stage.style.setProperty('--p', Math.max(0.35, baseP * k).toFixed(4) + 'px');
      void stage.offsetWidth;
    }
    function fitLoop() {
      var kk = 1, guard = 0;
      while (guard++ < 7) {
        var avail = stage.clientWidth - 2, need = stage.scrollWidth;
        if (need <= avail + 1) break;
        kk = kk * (avail / need) * 0.995;
        apply(kk);
      }
      return kk;
    }
    function search() {
      /* أكبر تصغير بيخلّى السطر يدخل كله فى صف واحد (بحث ثنائى) */
      if (stage.scrollWidth <= stage.clientWidth) return 1;
      var lo = 0.3, hi = 1, it;
      for (it = 0; it < 12; it++) {
        var mid = (lo + hi) / 2;
        apply(mid);
        if (stage.scrollWidth <= stage.clientWidth) lo = mid; else hi = mid;
      }
      apply(lo);
      return lo;
    }
    stage.classList.remove('xs');
    apply(1);
    var k = search();
    /* لو السطر اتزنق: نخفى الاسم اللاتينى ونعيد الملاءمة عشان المقاسات تكبر */
    if (k < 0.62) {
      stage.classList.add('xs');
      apply(1);
      k = search();
    }

  }

  var fitT = null;
  window.addEventListener('resize', function () {
    clearTimeout(fitT);
    fitT = setTimeout(fitMols, 150);
  });

  function render() {
    renderSteps();
    if (state.hist) { renderHist(); return; }
    if (state.mode === 'scale') renderScale();
    else if (state.stage === 1) renderStage1(); else renderStage2();
    fitMols();
    if (window.requestAnimationFrame) requestAnimationFrame(function () { fitMols(); });
  }

  /* ---------------- أفعال ---------------- */
  var chainT = null;

  function suggestions() {
    var out = [], i;
    for (i = 0; i < EXAMPLES.length && out.length < 3; i++) out.push(EXAMPLES[i]);
    return out;
  }

  function openChooser(idx) {
    if (!(idx >= 0 && idx < BANK.length)) return;
    var cands = findCandidates(BANK[idx].r);
    state.i = -1;
    state.err = '';
    state.pickLabel = 'نفس المتفاعلات بتدّي نواتج مختلفة حسب الشرط — اختار الحالة: ';
    state.picks = condChoices(cands);
    render();
  }

  function startEquation(idx, manual) {
    if (!(idx >= 0 && idx < BANK.length)) return;
    clearTimeout(chainT);
    state.i = idx;
    state.err = '';
    state.sugg = [];
    state.picks = [];
    state.input = namesOf(BANK[idx].r);
    state.prog[idx] = { coef: null, solved: false, msg: '', msgKind: '', culprit: -1, diff: [] };
    if (manual) {
      var me = BANK[idx], mc = me.c || [];
      if (mc.length === me.r.length + me.p.length) {
        state.prog[idx].coef = me.r.map(function () { return 1; }).concat(mc.slice(me.r.length));
        state.prog[idx].lock = true;
      }
    }
    histPush(idx, { k: 'o' });
    render();
    chainT = setTimeout(function () {
      if (state.stage !== 1 || state.i !== idx) return;
      state.stage = 2;
      render();
    }, 1600);
  }

  function submit() {
    var txt = (state.input || '').trim();
    if (!txt) return;
    state.err = '';
    state.sugg = [];
    state.picks = [];
    var read = readReactants(txt);
    if (read.unknown.length) {
      state.i = -1;
      state.err = 'مش فاهم «' + read.unknown.join('» و«') + '» — جرّب تكتب الاسم بالعربي أو بالصيغة.';
      state.sugg = suggestions();
      if (read.formulas.length) state.picks = closestPicks(read.formulas);
      render();
      focusInput();
      return;
    }
    if (!read.formulas.length) {
      state.err = 'اكتب اسم مادة واحدة على الأقل.';
      state.sugg = suggestions();
      render();
      focusInput();
      return;
    }
    var idx = findEquation(read.formulas);
    var cands = findCandidates(read.formulas);
    if (!cands.length && RULES && read.formulas.length >= 2) {
      var prd = RULES.predict(read.formulas);
      if (prd.length) {
        var ids = prd.map(autoEq);
        if (ids.length === 1) { startEquation(ids[0]); return; }
        state.i = -1;
        state.err = '';
        state.pickLabel = 'مفيش معادلة محفوظة بالظبط، بس فيه تفاعل بقاعدة عامة — اختار:';
        state.picks = prd.map(function (pp, k) {
          return { i: ids[k], title: namesPlus(pp.r) + ' ← ' + namesOf(pp.p), sub: pp.type + ' · قاعدة عامة' };
        });
        render();
        focusInput();
        return;
      }
    }
    if (!cands.length) {
      state.i = -1;
      state.pickLabel = 'أقرب معادلات موجودة في البنك — دوس على اللي تقصدها:';
      state.err = 'مفيش تفاعل محفوظ بين ' + namesOf(read.formulas) + '.';
      state.picks = closestPicks(read.formulas);
      if (!state.picks.length) state.sugg = suggestions();
      render();
      focusInput();
      return;
    }
    if (cands.length > 1) {
      var picked = pickByCondition(cands, txt);
      if (picked < 0) {
        state.i = -1;
        state.err = '';
        state.pickLabel = 'نفس المتفاعلات بتدّي نواتج مختلفة حسب الشرط — اختار الحالة: ';
        state.picks = condChoices(cands);
        render();
        focusInput();
        return;
      }
      startEquation(picked);
      return;
    }
    startEquation(cands[0]);
  }

  function focusInput() {
    var el = document.getElementById('askInput');
    if (!el) return;
    el.focus();
    try { el.setSelectionRange(el.value.length, el.value.length); } catch (err) {}
  }

  function bump(i, d) {
    var c = coefs(), p = pr();
    if (!p) return;
    if (p.lock && eq() && i >= eq().r.length) return;
    c[i] = Math.min(MAXCOEF, Math.max(1, Number(c[i]) + d));
    p.solved = false; p.msg = ''; p.culprit = -1; p.diff = [];
    histPush(state.i, { k: 'c', c: c.slice() });
    if (state.mode === 'scale' && root.querySelector('[data-page="scale"]')) { updateScale(); return; }
    render();
  }

  /* ضغط مطوّل على + أو − يزوّد بسرعة (المعاملات الكبيرة زى ١٥ و٢٥) */
  var holdT = null, holdI = null, holdUsed = false;
  function stopHold() {
    if (holdT) { clearTimeout(holdT); holdT = null; }
    if (holdI) { clearInterval(holdI); holdI = null; }
  }
  document.addEventListener('pointerup', stopHold);
  document.addEventListener('pointercancel', stopHold);
  document.addEventListener('pointerleave', stopHold);

  function doAct(act) {
    var p = pr();
    if (act === 'clear') {
      clearTimeout(chainT);
      state.i = -1; state.input = ''; state.err = ''; state.sugg = []; state.picks = [];
      render();
      focusInput();
      return;
    }
    if (!p) return;
    if (act === 'reset') {
      p.coef = null; p.solved = false; p.msg = ''; p.culprit = -1; p.revealed = {}; p.diff = [];
      histPush(state.i, { k: 'r' });
      render(); return;
    }
    if (act === 'check2') {
      evaluate();
      p.solved = tally().ok && p.msgKind === 'ok';
      histPush(state.i, { k: 'k', ok: !!p.solved, bad: (p.diff || []).slice(0, 4) });
      render(); return;
    }
    if (act === 'hint') { useHint(); return; }
    if (act === 'ion') { p.ionOpen = !p.ionOpen; histPush(state.i, { k: 'i', open: !!p.ionOpen }); render(); return; }
    if (act === 'hist') { state.hist = 'list'; render(); return; }
    if (act === 'histClose') { state.hist = null; render(); return; }
    if (act === 'restart') {
      clearTimeout(chainT);
      state.i = -1; state.input = ''; state.err = ''; state.sugg = []; state.picks = [];
      state.stage = 1;
      render();
      focusInput();
      return;
    }
  }

  root.addEventListener('pointerdown', function (ev) {
    var el = ev.target.closest('[data-bump]');
    if (!el || ev.button) return;
    var i = +el.getAttribute('data-bump'), d = +el.getAttribute('data-d');
    holdUsed = true;
    stopHold();
    bump(i, d);
    holdT = setTimeout(function () {
      holdI = setInterval(function () {
        var c = coefs();
        if (!c.length || (d > 0 && c[i] >= MAXCOEF) || (d < 0 && c[i] <= 1)) { stopHold(); return; }
        bump(i, d);
      }, 110);
    }, 380);
  });

  root.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-mtab]');
    if (el) { state.mode = el.getAttribute('data-mtab'); state.m.msg = ''; render(); return; }
    el = ev.target.closest('[data-sym]');
    if (el) {
      var sy = el.getAttribute('data-sym');
      state.m.counts[sy] = (state.m.counts[sy] || 0) + 1;
      state.m.stack.push(sy);
      state.m.msg = '';
      render();
      return;
    }
    el = ev.target.closest('[data-mdec]');
    if (el) {
      var dk = el.getAttribute('data-mdec');
      if (state.m.counts[dk] > 0) {
        state.m.counts[dk]--;
        if (!state.m.counts[dk]) delete state.m.counts[dk];
        for (var si = state.m.stack.length - 1; si >= 0; si--) {
          if (state.m.stack[si] === dk) { state.m.stack.splice(si, 1); break; }
        }
      }
      state.m.eqIdx = -1; state.m.msg = '';
      render();
      return;
    }
    el = ev.target.closest('[data-mdel]');
    if (el) {
      state.m.picks.splice(+el.getAttribute('data-mdel'), 1);
      state.m.eqIdx = -1; state.m.msg = '';
      render();
      return;
    }
    el = ev.target.closest('[data-mpred]');
    if (el) {
      var pi = +el.getAttribute('data-mpred');
      var pp = state.m.preds && state.m.preds[pi];
      if (pp) {
        state.m.preds = null;
        state.m.eqIdx = autoEq(pp);
        render();
      }
      return;
    }
    el = ev.target.closest('[data-mact]');
    if (el && !el.hasAttribute('disabled')) {
      var ma = el.getAttribute('data-mact');
      if (ma === 'clear') { state.m.counts = {}; state.m.stack = []; state.m.picks = []; state.m.eqIdx = -1; state.m.msg = ''; render(); }
      else if (ma === 'undo') {
        var last = state.m.stack.pop();
        if (last && state.m.counts[last] > 0) {
          state.m.counts[last]--;
          if (!state.m.counts[last]) delete state.m.counts[last];
        }
        state.m.eqIdx = -1; state.m.msg = '';
        render();
      }
      else if (ma === 'balance') { if (state.m.eqIdx >= 0) startEquation(state.m.eqIdx, true); }
      else mNext();
      return;
    }
    el = ev.target.closest('[data-bump]');
    if (el) {
      if (holdUsed) { holdUsed = false; return; }
      bump(+el.getAttribute('data-bump'), +el.getAttribute('data-d'));
      return;
    }
    el = ev.target.closest('[data-mat]');
    if (el) { addMaterial(el.getAttribute('data-mat')); return; }
    el = ev.target.closest('[data-scale-random]');
    if (el) {
      var pool = scalePool();
      if (pool.length) { state.scaleQ = ''; startEquation(pool[Math.floor(Math.random() * pool.length)]); }
      return;
    }
    el = ev.target.closest('[data-scale-other]');
    if (el) { state.i = -1; state.picks = []; state.sugg = []; render(); return; }
    el = ev.target.closest('[data-pick]');
    if (el) {
      if (el.getAttribute('data-cond')) openChooser(+el.getAttribute('data-pick'));
      else startEquation(+el.getAttribute('data-pick'));
      return;
    }
    el = ev.target.closest('[data-hrow]');
    if (el) { state.hist = { i: +el.getAttribute('data-hrow') }; render(); return; }
    el = ev.target.closest('[data-hopen]');
    if (el) { openFromHist(+el.getAttribute('data-hopen')); return; }
    el = ev.target.closest('[data-ex]');
    if (el) { state.input = el.getAttribute('data-ex'); submit(); return; }
    el = ev.target.closest('[data-act]');
    if (el && !el.hasAttribute('disabled')) { doAct(el.getAttribute('data-act')); return; }
  });

  root.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'mQ') { state.m.q = ev.target.value; render(); var q2 = document.getElementById('mQ'); if (q2) { q2.focus(); try { q2.setSelectionRange(q2.value.length, q2.value.length); } catch (e) {} } return; }
    if (!ev.target || ev.target.id !== 'askInput') return;
    state.input = ev.target.value;
    if (state.i >= 0 || state.err || state.picks.length) {
      state.i = -1; state.err = ''; state.picks = [];
      render();
      var el = document.getElementById('askInput');
      if (el) {
        el.focus();
        try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {}
      }
      return;
    }
    var box = document.getElementById('liveBox');
    if (box) box.innerHTML = liveHtml();
  });

  root.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (ev.target && ev.target.id === 'scSearchForm') {
      var q = document.getElementById('scSearch');
      state.scaleQ = q ? q.value : '';
      render();
      return;
    }
    submit();
  });

  stepsEl.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-step]');
    if (!el) return;
    var s = +el.getAttribute('data-step');
    if (s === 2 && !pr()) return;
    clearTimeout(chainT);
    state.stage = s;
    render();
  });

  if (backBtn) backBtn.addEventListener('click', function () {
    /* رجوع خطوة واحدة بس: لو دخلنا اللعبة من جوه الموقع نرجع لصفحة اللعبة */
    if (window.history && history.state && history.state.app && history.length > 1) history.back();
    else location.hash = '#/home';
  });

  render();
})();
