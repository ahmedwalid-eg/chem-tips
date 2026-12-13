/* =========================================================
   محرك قواعد التفاعل — rules.js
   بيغطى أى تركيب مش بس البنك:
   حمض+قاعدة · حمض+كربونات · حمض+كبريتيت · حمض+كبريتيد · حمض+فلز
   أكسيد+ماء · أكسيد قاعدى+أكسيد حمضى · أكسيد+حمض · قاعدة+أكسيد حمضى
   إحلال مفرد (فلز+ملح · هالوجين+ملح) · إحلال مزدوج (ملح+ملح · قاعدة+ملح · حمض+ملح)
   اتحاد (فلز+لافلز) · احتراق · ملح أمونيوم+قاعدة · فلز+ماء · حمض+أمونيا
   تفكك حرارى لمادة واحدة (كربونات · بيكربونات · هيدروكسيد · كلورات · نترات)
   والوزن بيتحسب آليًا (مصفوفة كسور + أقل معاملات صحيحة).
   ========================================================= */
(function () {
  'use strict';

  var S = window.CHEM_SPECIES || (window.CHEM_SPECIES = {});

  /* ---------------- كسور ---------------- */
  function gcd2(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm2(a, b) { return Math.abs(a * b) / gcd2(a, b); }
  function Fr(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd2(n, d) || 1; return [n / g, d / g]; }
  function fadd(a, b) { return Fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function fsub(a, b) { return Fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function fmul(a, b) { return Fr(a[0] * b[0], a[1] * b[1]); }
  function fdiv(a, b) { return Fr(a[0] * b[1], a[1] * b[0]); }
  function fis0(a) { return a[0] === 0; }

  /* ---------------- قراءة الصيغة ---------------- */
  function parseF(f) {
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
    return stack[0] || {};
  }

  /* ---------------- أيونات ---------------- */
  /* cat: رمز الأيون، ch: الشحنة، ar: الاسم بالعربى (معرّف)، en: الاسم بالإنجليزى */
  var CATS = [
    { sym: 'NH4', ch: 1, ar: 'الأمونيوم', en: 'ammonium' },
    { sym: 'H', ch: 1, ar: 'الهيدروجين', en: 'hydrogen' },
    { sym: 'Li', ch: 1, ar: 'الليثيوم', en: 'lithium' },
    { sym: 'Na', ch: 1, ar: 'الصوديوم', en: 'sodium' },
    { sym: 'K', ch: 1, ar: 'البوتاسيوم', en: 'potassium' },
    { sym: 'Rb', ch: 1, ar: 'الروبيديوم', en: 'rubidium' },
    { sym: 'Cs', ch: 1, ar: 'السيزيوم', en: 'caesium' },
    { sym: 'Ag', ch: 1, ar: 'الفضة', en: 'silver' },
    { sym: 'Cu', ch: 1, ar: 'النحاسوز', en: 'copper(I)' },
    { sym: 'Hg', ch: 1, ar: 'الزئبقوز', en: 'mercury(I)' },
    { sym: 'Mg', ch: 2, ar: 'المغنسيوم', en: 'magnesium' },
    { sym: 'Ca', ch: 2, ar: 'الكالسيوم', en: 'calcium' },
    { sym: 'Sr', ch: 2, ar: 'السترانشيوم', en: 'strontium' },
    { sym: 'Ba', ch: 2, ar: 'الباريوم', en: 'barium' },
    { sym: 'Zn', ch: 2, ar: 'الزنك', en: 'zinc' },
    { sym: 'Cu', ch: 2, ar: 'النحاس', en: 'copper(II)' },
    { sym: 'Fe', ch: 2, ar: 'الحديد الثنائى', en: 'iron(II)' },
    { sym: 'Mn', ch: 2, ar: 'المنجنيز', en: 'manganese(II)' },
    { sym: 'Co', ch: 2, ar: 'الكوبالت', en: 'cobalt(II)' },
    { sym: 'Ni', ch: 2, ar: 'النيكل', en: 'nickel(II)' },
    { sym: 'Sn', ch: 2, ar: 'القصدير الثنائى', en: 'tin(II)' },
    { sym: 'Pb', ch: 2, ar: 'الرصاص', en: 'lead(II)' },
    { sym: 'Hg', ch: 2, ar: 'الزئبق', en: 'mercury(II)' },
    { sym: 'Al', ch: 3, ar: 'الألومنيوم', en: 'aluminium' },
    { sym: 'Cr', ch: 2, ar: 'الكروم الثنائى', en: 'chromium(II)' },
    { sym: 'Cr', ch: 3, ar: 'الكروم الثلاثى', en: 'chromium(III)' },
    { sym: 'Fe', ch: 3, ar: 'الحديد الثلاثى', en: 'iron(III)' },
    { sym: 'Bi', ch: 3, ar: 'البزموت', en: 'bismuth(III)' },
    { sym: 'Sn', ch: 4, ar: 'القصدير الرباعى', en: 'tin(IV)' },
    { sym: 'Ti', ch: 4, ar: 'التيتانيوم', en: 'titanium(IV)' }
  ];

  var ANS = [
    { sym: 'CH3COO', ch: 1, ar: 'أسيتات', en: 'acetate' },
    { sym: 'HCO3', ch: 1, ar: 'بيكربونات', en: 'bicarbonate' },
    { sym: 'HSO4', ch: 1, ar: 'كبريتات هيدروجين', en: 'hydrogen sulfate' },
    { sym: 'HS', ch: 1, ar: 'كبريتيد هيدروجين', en: 'hydrogen sulfide' },
    { sym: 'MnO4', ch: 1, ar: 'برمنجنات', en: 'permanganate' },
    { sym: 'ClO4', ch: 1, ar: 'بيركلورات', en: 'perchlorate' },
    { sym: 'ClO3', ch: 1, ar: 'كلورات', en: 'chlorate' },
    { sym: 'ClO', ch: 1, ar: 'هيبوكلوريت', en: 'hypochlorite' },
    { sym: 'BrO3', ch: 1, ar: 'برومات', en: 'bromate' },
    { sym: 'IO3', ch: 1, ar: 'يودات', en: 'iodate' },
    { sym: 'NO3', ch: 1, ar: 'نترات', en: 'nitrate' },
    { sym: 'NO2', ch: 1, ar: 'نيتريت', en: 'nitrite' },
    { sym: 'SCN', ch: 1, ar: 'ثيوسيانات', en: 'thiocyanate' },
    { sym: 'CN', ch: 1, ar: 'سيانيد', en: 'cyanide' },
    { sym: 'OH', ch: 1, ar: 'هيدروكسيد', en: 'hydroxide' },
    { sym: 'Cl', ch: 1, ar: 'كلوريد', en: 'chloride' },
    { sym: 'Br', ch: 1, ar: 'بروميد', en: 'bromide' },
    { sym: 'I', ch: 1, ar: 'يوديد', en: 'iodide' },
    { sym: 'F', ch: 1, ar: 'فلوريد', en: 'fluoride' },
    { sym: 'Cr2O7', ch: 2, ar: 'ثانى كرومات', en: 'dichromate' },
    { sym: 'CrO4', ch: 2, ar: 'كرومات', en: 'chromate' },
    { sym: 'C2O4', ch: 2, ar: 'أوكسالات', en: 'oxalate' },
    { sym: 'S2O3', ch: 2, ar: 'ثيوكبريتات', en: 'thiosulfate' },
    { sym: 'SiO3', ch: 2, ar: 'سيليكات', en: 'silicate' },
    { sym: 'SO4', ch: 2, ar: 'كبريتات', en: 'sulfate' },
    { sym: 'SO3', ch: 2, ar: 'كبريتيت', en: 'sulfite' },
    { sym: 'CO3', ch: 2, ar: 'كربونات', en: 'carbonate' },
    { sym: 'HPO4', ch: 2, ar: 'فوسفات هيدروجين', en: 'hydrogen phosphate' },
    { sym: 'O2', ch: 2, ar: 'فوق أكسيد', en: 'peroxide' },
    { sym: 'O', ch: 2, ar: 'أكسيد', en: 'oxide' },
    { sym: 'S', ch: 2, ar: 'كبريتيد', en: 'sulfide' },
    { sym: 'PO4', ch: 3, ar: 'فوسفات', en: 'phosphate' },
    { sym: 'PO3', ch: 3, ar: 'فوسفيت', en: 'phosphite' },
    { sym: 'N', ch: 3, ar: 'نيتريد', en: 'nitride' },
    { sym: 'P', ch: 3, ar: 'فوسفيد', en: 'phosphide' },
    { sym: 'As', ch: 3, ar: 'زرنيخيد', en: 'arsenide' },
    { sym: 'C2', ch: 2, ar: 'كربيد', en: 'carbide' }
  ];

  var CAT_BY_SYM = {};
  CATS.forEach(function (c) { (CAT_BY_SYM[c.sym] = CAT_BY_SYM[c.sym] || []).push(c); });

  function sortDesc(list) { return list.slice().sort(function (a, b) { return b.sym.length - a.sym.length; }); }
  var CATS_SORT = sortDesc(CATS), ANS_SORT = sortDesc(ANS);

  /* ---------- تفكيك الصيغة لأيون موجب وسالب (لو هى أيونية) ---------- */
  function sameAtoms(f, catSym, catN, anSym, anN) {
    var want = parseF(f), got = {};
    var a = parseF(catSym), b = parseF(anSym), k;
    for (k in a) got[k] = (got[k] || 0) + a[k] * catN;
    for (k in b) got[k] = (got[k] || 0) + b[k] * anN;
    var keys = Object.keys(want);
    if (keys.length !== Object.keys(got).length) return false;
    for (var i = 0; i < keys.length; i++) if (want[keys[i]] !== got[keys[i]]) return false;
    return true;
  }

  function leadNum(s) {
    var m = /^(\d+)/.exec(s);
    if (!m) return { n: 1, rest: s };
    return { n: parseInt(m[1], 10), rest: s.slice(m[1].length) };
  }

  function matchAnionTail(str) {
    for (var i = 0; i < ANS_SORT.length; i++) {
      var a = ANS_SORT[i], body = str;
      if (str.charAt(0) === '(') {
        if (str.slice(1, 1 + a.sym.length) !== a.sym) continue;
        if (str.charAt(1 + a.sym.length) !== ')') continue;
        body = str.slice(2 + a.sym.length);
        var got = leadNum(body);
        if (got.rest) continue;
        return { an: a, n: got.n };
      }
      if (str.slice(0, a.sym.length) !== a.sym) continue;
      body = str.slice(a.sym.length);
      var g2 = leadNum(body);
      if (g2.rest) continue;
      return { an: a, n: g2.n };
    }
    return null;
  }

  function catHeads(str) {
    var out = [], inner = null, rest = str;
    if (str.charAt(0) === '(') {
      var close = str.indexOf(')');
      if (close < 0) return out;
      inner = str.slice(1, close);
      rest = str.slice(close + 1);
    }
    for (var i = 0; i < CATS_SORT.length; i++) {
      var c = CATS_SORT[i], body;
      if (inner) {
        if (inner !== c.sym) continue;
        body = rest;
      } else {
        if (str.slice(0, c.sym.length) !== c.sym) continue;
        body = str.slice(c.sym.length);
      }
      var got = leadNum(body);
      out.push({ cat: c, n: got.n, rest: got.rest });
    }
    return out;
  }

  function ionicSplit(f) {
    if (!f || typeof f !== 'string') return null;
    var heads = catHeads(f), i;
    for (i = 0; i < heads.length; i++) {
      var h = heads[i], t = matchAnionTail(h.rest);
      if (!t) continue;
      if (h.n * h.cat.ch - t.n * t.an.ch !== 0) continue;
      if (!sameAtoms(f, h.cat.sym, h.n, t.an.sym, t.n)) continue;
      return { cat: h.cat, catN: h.n, an: t.an, anN: t.n };
    }
    return null;
  }

  /* ---------- تسمية مركب أيونى ---------- */
  var ACID_AR = {
    'HCl': 'حمض الهيدروكلوريك', 'HBr': 'حمض الهيدروبروميك', 'HI': 'حمض الهيدرويوديك',
    'HF': 'حمض الهيدروفلوريك', 'H2S': 'حمض الهيدروكبريتيك', 'H2SO4': 'حمض الكبريتيك',
    'H2SO3': 'حمض الكبريتوز', 'HNO3': 'حمض النيتريك', 'HNO2': 'حمض النيتروز',
    'H2CO3': 'حمض الكربونيك', 'H3PO4': 'حمض الفوسفوريك', 'H3PO3': 'حمض الفوسفوروز',
    'HClO4': 'حمض البيركلوريك', 'HClO3': 'حمض الكلوريك', 'HClO': 'حمض الهيبوكلوروز',
    'H2SiO3': 'حمض السيليسيك', 'H3BO3': 'حمض البوريك', 'CH3COOH': 'حمض الأسيتيك',
    'HCOOH': 'حمض الفورميك', 'H2C2O4': 'حمض الأوكساليك', 'H2O2': 'فوق أكسيد الهيدروجين'
  };
  var ACID_EN = {
    'HCl': 'hydrochloric acid', 'HBr': 'hydrobromic acid', 'HI': 'hydroiodic acid',
    'HF': 'hydrofluoric acid', 'H2S': 'hydrosulfuric acid', 'H2SO4': 'sulfuric acid',
    'H2SO3': 'sulfurous acid', 'HNO3': 'nitric acid', 'HNO2': 'nitrous acid',
    'H2CO3': 'carbonic acid', 'H3PO4': 'phosphoric acid', 'H3PO3': 'phosphorous acid',
    'HClO4': 'perchloric acid', 'H2SiO3': 'silicic acid', 'H3BO3': 'boric acid',
    'CH3COOH': 'acetic acid', 'HCOOH': 'formic acid', 'H2C2O4': 'oxalic acid'
  };

  function ionicFormula(cat, catN, an, anN) {
    function wrap(sym, n) {
      var multi = Object.keys(parseF(sym)).length > 1;
      if (n === 1) return sym;
      return (multi ? '(' + sym + ')' : sym) + n;
    }
    /* أملاح الأحماض العضوية بتتكتب أنيون الأول: CH3COONa مش NaCH3COO */
    var ORG_FIRST = { 'CH3COO': 1, 'HCOO': 1, 'C6H5COO': 1, 'C2H5COO': 1 };
    if (ORG_FIRST[an.sym] && anN === 1) return wrap(an.sym, anN) + wrap(cat.sym, catN);
    return wrap(cat.sym, catN) + wrap(an.sym, anN);
  }

  /* اسم عربى/إنجليزى لأى مركب أيونى (حتى لو مش فى المكتبة) */
  function nameIonic(f) {
    var sp = ionicSplit(f);
    if (!sp) return null;
    if (sp.cat.sym === 'H') {
      return { ar: ACID_AR[f] || ('حمض ' + sp.an.ar), en: ACID_EN[f] || (sp.an.en + ' acid') };
    }
    if (sp.an.sym === 'O' && sp.cat.ch <= 2) return { ar: 'أكسيد ' + sp.cat.ar, en: sp.cat.en + ' oxide' };
    if (sp.an.sym === 'OH') return { ar: 'هيدروكسيد ' + sp.cat.ar, en: sp.cat.en + ' hydroxide' };
    return { ar: sp.an.ar + ' ' + sp.cat.ar, en: sp.cat.en + ' ' + sp.an.en };
  }

  /* ملاحظة تركيب أيونى (بدل وصف مخترع) */
  function ionicNote(f) {
    var sp = ionicSplit(f);
    if (!sp) return '';
    function ion(sym, ch, n) {
      var s = sym === 'NH4' ? 'NH<sub>4</sub>' : (/^[A-Z][a-z]?$/.test(sym) ? sym : sym.replace(/(\d+)/g, '<sub>$1</sub>'));
      var sup = ch === 1 ? '+' : (ch === -1 ? '−' : Math.abs(ch) + (ch > 0 ? '+' : '−'));
      return (n > 1 ? n : '') + s + '<sup>' + sup + '</sup>';
    }
    var catCh = sp.cat.ch, anCh = -sp.an.ch;
    var p = [];
    p.push('أيون ' + sp.cat.ar.replace(/^ال/, 'ال') + ' (' + ion(sp.cat.sym, catCh, sp.catN) + ')');
    p.push('أيون ' + sp.an.ar + ' (' + ion(sp.an.sym, anCh, sp.anN) + ')');
    return 'مركّب أيونى: ' + p.join(' و') + '.';
  }

  function ensureSpecies(f) {
    if (!f) return null;
    if (S[f]) return S[f];
    var nm = nameIonic(f);
    if (!nm) return null;
    S[f] = { ar: nm.ar, al: [], en: nm.en };
    return S[f];
  }

  /* ---------------- التصنيف ---------------- */
  var METALS = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Mg: 1, Ca: 1, Sr: 1, Ba: 1, Al: 1, Zn: 1, Fe: 1, Sn: 1, Pb: 1, Cu: 1, Hg: 1, Ag: 1, Au: 1, Pt: 1, Mn: 1, Co: 1, Ni: 1, Cr: 1, Ti: 1, Bi: 1, Cd: 1 };
  var NONMETALS = { H: 1, C: 1, N: 1, O: 1, F: 1, Si: 1, P: 1, S: 1, Cl: 1, Br: 1, I: 1, B: 1 };
  var HALOGENS = { F: 1, Cl: 1, Br: 1, I: 1 };
  var HALIDE_AN = { F: 'F', Cl: 'Cl', Br: 'Br', I: 'I' };
  var ACTIVITY = ['K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'];
  var HALOGEN_ACT = ['F', 'Cl', 'Br', 'I'];
  var COMMON_CHARGE = { Li: 1, Na: 1, K: 1, Ag: 1, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Zn: 2, Cu: 2, Fe: 3, Sn: 2, Pb: 2, Hg: 2, Mn: 2, Co: 2, Ni: 2, Al: 3, Cr: 3, Ti: 4 };
  var NONMETAL_CHARGE = { F: 1, Cl: 1, Br: 1, I: 1, H: 1, O: 2, S: 2, N: 3, P: 3, C: 4, Si: 4, B: 3 };

  var OXIDE_ACID = { 'CO2': 'H2CO3', 'SO2': 'H2SO3', 'SO3': 'H2SO4', 'N2O5': 'HNO3', 'P4O10': 'H3PO4', 'P2O5': 'H3PO4', 'NO2': 'HNO3' };
  var OXIDE_ANION = { 'CO2': 'CO3', 'SO2': 'SO3', 'SO3': 'SO4', 'N2O5': 'NO3', 'P4O10': 'PO4', 'P2O5': 'PO4', 'NO2': 'NO3' };
  var BASIC_OXIDE_OK = { Li: 1, Na: 1, K: 1, Ca: 1, Ba: 1, Sr: 1 };
  var OXIDE_BY_METAL = { Li: 'Li2O', Na: 'Na2O', K: 'K2O', Ca: 'CaO', Ba: 'BaO', Sr: 'SrO' };

  function isElement(f) { return /^[A-Z][a-z]?$/.test(f); }
  function onlyElements(d) { return Object.keys(d); }

  /* نوع المادة: metal · nonmetal · acid · base · basicOxide · acidicOxide · salt · water · oxide · organic */
  /* أحماض عضوية: بتتفكك كحمض رغم إنها تساهمية */
  var ORG_ACIDS = {
    'CH3COOH': { sym: 'CH3COO', ch: 1, ar: 'أسيتات', en: 'acetate' },
    'HCOOH': { sym: 'HCOO', ch: 1, ar: 'فورمات', en: 'formate' },
    'H2C2O4': { sym: 'C2O4', ch: 2, ar: 'أوكسالات', en: 'oxalate' },
    'C6H5COOH': { sym: 'C6H5COO', ch: 1, ar: 'بنزوات', en: 'benzoate' },
    'C2H5COOH': { sym: 'C2H5COO', ch: 1, ar: 'بروبيونات', en: 'propanoate' }
  };

  function classify(f) {
    var d = parseF(f), els = onlyElements(d);
    var sp = ionicSplit(f);
    var out = { f: f, sp: sp, d: d, els: els };
    if (f === 'H2O') { out.kind = 'water'; return out; }
    var one = /^([A-Z][a-z]?)(\d*)$/.exec(f);
    if (one && NONMETALS[one[1]]) {
      if (one[1] === 'H') { out.kind = 'nonmetal'; return out; }
      out.kind = 'nonmetal'; return out;
    }
    if (isElement(f)) {
      if (f === 'H') { out.kind = 'nonmetal'; return out; }
      if (METALS[f]) { out.kind = 'metal'; out.charge = COMMON_CHARGE[f] || 1; return out; }
      if (NONMETALS[f]) { out.kind = 'nonmetal'; return out; }
      out.kind = 'other'; return out;
    }
    if (sp) {
      if (sp.cat.sym === 'H') { out.kind = 'acid'; return out; }
      if (sp.an.sym === 'OH') { out.kind = 'base'; return out; }
      if (sp.an.sym === 'O' && METALS[sp.cat.sym]) { out.kind = 'basicOxide'; return out; }
      if (sp.an.sym === 'O' && sp.cat.sym === 'NH4') { out.kind = 'other'; return out; }
      out.kind = 'salt';
      out.cat = sp.cat; out.an = sp.an;
      return out;
    }
    /* حمض عضوى → يتعامل كحمض */
    if (ORG_ACIDS[f]) {
      var oa = ORG_ACIDS[f];
      out.kind = 'acid';
      out.organic = true;
      out.sp = { cat: { sym: 'H', ch: 1, ar: 'هيدروجين', en: 'hydrogen' }, an: oa };
      return out;
    }
    /* مش أيونى: عضوى · أكسيد لافلز */
    if (d.C && d.H && els.every(function (k) { return k === 'C' || k === 'H' || k === 'O'; })) {
      out.kind = 'organic';
      return out;
    }
    var nonO = els.filter(function (k) { return k !== 'O'; });
    if (d.O && nonO.length && nonO.every(function (k) { return NONMETALS[k]; })) {
      out.kind = 'acidicOxide';
      return out;
    }
    if (d.C && els.every(function (k) { return k === 'C' || k === 'H' || k === 'O'; }) && d.C >= 1) {
      out.kind = 'organic';
      return out;
    }
    out.kind = 'other';
    return out;
  }

  /* ---------------- الذوبان ---------------- */
  function soluble(f) {
    var sp = ionicSplit(f);
    if (!sp) return true;
    var cat = sp.cat.sym, an = sp.an.sym;
    if (/^(Na|K|Li|NH4|Rb|Cs)$/.test(cat)) return true;
    if (an === 'NO3' || an === 'CH3COO' || an === 'ClO3' || an === 'ClO4' || an === 'HCO3' || an === 'HSO4' || an === 'NO2') return true;
    if (an === 'Cl' || an === 'Br' || an === 'I') return !(cat === 'Ag' || cat === 'Pb' || cat === 'Hg' || (an === 'Cl' && cat === 'Cu'));
    if (an === 'SO4') return !(cat === 'Ba' || cat === 'Pb' || cat === 'Sr' || cat === 'Ag');
    if (an === 'OH') return /^(Ba|Sr)$/.test(cat);
    if (an === 'O' || an === 'S') return false;
    return false;
  }

  /* ---------------- الوزن الآلى ---------------- */
  function solve(reactants, products) {
    var all = reactants.concat(products), n = all.length;
    var els = [], seen = {};
    all.forEach(function (f) {
      var d = parseF(f);
      Object.keys(d).forEach(function (k) { if (!seen[k]) { seen[k] = 1; els.push(k); } });
    });
    var rows = els.length;
    if (!rows) return null;
    var M = [], i, j;
    for (i = 0; i < rows; i++) {
      M.push([]);
      for (j = 0; j < n; j++) {
        var cnt = parseF(all[j])[els[i]] || 0;
        M[i].push(Fr(j < reactants.length ? cnt : -cnt, 1));
      }
    }
    /* اختزال جاوس-جوردان */
    var r = 0, piv = [], cols = n;
    for (var c = 0; c < cols && r < rows; c++) {
      var p = -1;
      for (i = r; i < rows; i++) if (!fis0(M[i][c])) { p = i; break; }
      if (p < 0) continue;
      var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
      var pv = M[r][c];
      for (j = 0; j < cols; j++) M[r][j] = fdiv(M[r][j], pv);
      for (i = 0; i < rows; i++) {
        if (i === r || fis0(M[i][c])) continue;
        var fac = M[i][c];
        for (j = 0; j < cols; j++) M[i][j] = fsub(M[i][j], fmul(fac, M[r][j]));
      }
      piv.push(c); r++;
    }
    var isPiv = {};
    piv.forEach(function (k) { isPiv[k] = 1; });
    var free = [];
    for (c = 0; c < cols; c++) if (!isPiv[c]) free.push(c);
    if (!free.length) return null;               /* الحل الوحيد هو الصفر */
    if (free.length > 6) return null;

    function basis(fc) {
      var x = [];
      for (var k = 0; k < cols; k++) x.push(Fr(0, 1));
      x[fc] = Fr(1, 1);
      for (var rr = 0; rr < piv.length; rr++) {
        x[piv[rr]] = Fr(-M[rr][fc][0], M[rr][fc][1]);
      }
      return x;
    }
    var vecs = free.map(basis);

    function toInts(x) {
      var L = 1;
      x.forEach(function (v) { L = lcm2(L, v[1]); });
      var ints = x.map(function (v) { return v[0] * (L / v[1]); });
      var g = 0;
      ints.forEach(function (v) { g = gcd2(g, v); });
      if (g > 1) ints = ints.map(function (v) { return v / g; });
      return ints;
    }
    function allPos(ints) {
      for (var k = 0; k < ints.length; k++) if (!ints[k] || ints[k] <= 0) return false;
      return true;
    }

    /* جرّب كل اتجاه، وبعدين تركيبات صغيرة لو الحل مش وحيد */
    var best = null;
    vecs.forEach(function (v) {
      [1, -1].forEach(function (sgn) {
        var x = v.map(function (q) { return [q[0] * sgn, q[1]]; });
        var ints = toInts(x);
        if (allPos(ints)) {
          var mx = Math.max.apply(null, ints);
          if (!best || mx < best.mx) best = { c: ints, mx: mx };
        }
      });
    });
    if (!best && vecs.length >= 2) {
      var T = 6;
      for (var a = -T; a <= T; a++) {
        for (var b = -T; b <= T; b++) {
          if (!a && !b) continue;
          var x2 = vecs[0].map(function (q, k) {
            return fadd(fmul([a, 1], q), fmul([b, 1], vecs[1][k]));
          });
          var ints2 = toInts(x2);
          if (allPos(ints2)) {
            var mx2 = Math.max.apply(null, ints2);
            if (!best || mx2 < best.mx) best = { c: ints2, mx: mx2 };
          }
        }
      }
    }
    if (!best) return null;
    return best.c;
  }

  /* ---------------- قواعد التفاعل ---------------- */
  var RULES = [];
  /* حالة التأكسد الافتراضية للفلز فى المحلول المائى (حمض مخفف · ملح) */
  var AQUEOUS_STATE = { 'Fe': 2, 'Sn': 2, 'Mn': 2, 'Cr': 2, 'Co': 2, 'Ni': 2, 'Pb': 2, 'Cu': 2, 'Hg': 2, 'Au': 3 };

  function catFor(sym, preferLow) {
    var list = CAT_BY_SYM[sym] || [];
    if (!list.length) return null;
    if (preferLow && AQUEOUS_STATE[sym]) {
      var low = list.filter(function (q) { return q.ch === AQUEOUS_STATE[sym]; })[0];
      if (low) return low;
    }
    return list.filter(function (q) { return q.ch === (COMMON_CHARGE[sym] || 1); })[0] || list[0];
  }

  function rule(a, b, fn) { RULES.push({ a: a, b: b, fn: fn }); }

  function ar(f) { var s = S[f]; return s ? s.ar : f; }

  function mk(r, p, type, why, cond) {
    if (!p || !p.length) return null;
    p = p.filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
    var c = solve(r, p);
    if (!c) return null;
    p.forEach(ensureSpecies);
    return { r: r.slice(), p: p, type: type, why: why, cond: cond || '', c: c, auto: true };
  }

  /* فلز + حمض → ملح + هيدروجين */
  rule('metal', 'acid', function (A, B) {
    var mi = ACTIVITY.indexOf(A.f), hi = ACTIVITY.indexOf('H');
    if (mi < 0 || mi > hi) return null;
    if (B.f === 'HNO3') return null;   /* حمض نيتريك: بيدّى أكاسيد نيتروجين مش هيدروجين */
    var an = B.sp.an;
    var c1 = catFor(A.f, true) || { sym: A.f, ch: A.charge, ar: A.f, en: A.f };
    var n = lcm2(c1.ch, an.ch) / c1.ch, m = lcm2(c1.ch, an.ch) / an.ch;
    var salt = ionicFormula(c1, n, an, m);
    return mk([A.f, B.f], [salt, 'H2'], 'إحلال بسيط',
      'فلز أعلى من الهيدروجين فى السلسلة النشاطية بيحل محل الهيدروجين فى الحمض، وبيطلع غاز هيدروجين (↑).');
  });

  /* فلز + ملح → ملح جديد + فلز مترسّب */
  rule('metal', 'salt', function (A, B) {
    var catSym = B.sp.cat.sym;
    if (!METALS[catSym] || catSym === A.f) return null;
    if (B.sp.an.sym === 'O' || B.sp.an.sym === 'S') return null;   /* أكسيد/كبريتيد مش محلول ملح */
    if (!soluble(B.f)) return null;
    var mi = ACTIVITY.indexOf(A.f), ci = ACTIVITY.indexOf(catSym);
    if (mi < 0 || ci < 0 || mi > ci) return null;
    var an = B.sp.an;
    var mc = catFor(A.f, true);
    if (!mc) return null;
    var L = lcm2(mc.ch, an.ch);
    var salt = ionicFormula(mc, L / mc.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, catSym], 'إحلال بسيط',
      'الفلز الأكثر نشاطًا بيحل محل الفلز الأقل نشاطًا فى محلوله، والفلز الأقل نشاطًا بيترسّب (↓).');
  });

  /* فلز + لافلز → ملح */
  rule('metal', 'nonmetal', function (A, B) {
    var x = Object.keys(B.d)[0];
    if (Object.keys(B.d).length !== 1) return null;
    if (!NONMETAL_CHARGE[x] || x === 'O') return null;
    if (x === 'H') {
      /* الهيدريدات بتتكوّن مع الفلزات النشطة بس (Li · Na · K · Ca · Sr · Ba) */
      if (['Li', 'Na', 'K', 'Ca', 'Sr', 'Ba'].indexOf(A.f) < 0) return null;
      var list0 = CAT_BY_SYM[A.f] || [];
      var mc0 = list0.filter(function (q) { return q.ch === (COMMON_CHARGE[A.f] || 1); })[0];
      if (!mc0) return null;
      var hyd = { sym: 'H', ch: 1, ar: 'هيدريد', en: 'hydride' };
      var Lh = lcm2(mc0.ch, hyd.ch);
      return mk([A.f, 'H2'], [ionicFormula(mc0, Lh / mc0.ch, hyd, Lh / hyd.ch)], 'اتحاد',
        'فلز نشط + هيدروجين بالحرارة: اتحاد مباشر بيدّى هيدريد فلزى.');
    }
    var HIGH = { 'Sn': 4, 'Fe': 3 };
    var prefer = (x === 'S') ? catFor(A.f, true)
      : (HIGH[A.f] ? (CAT_BY_SYM[A.f].filter(function (q) { return q.ch === HIGH[A.f]; })[0] || catFor(A.f, false))
        : CAT_BY_SYM[A.f].filter(function (q) { return q.ch === (COMMON_CHARGE[A.f] || 1); })[0]);
    var mc = prefer;
    if (!mc) return null;
    var an = ANS.filter(function (q) { return q.sym === x; })[0];
    if (!an) return null;
    var L = lcm2(mc.ch, an.ch);
    return mk([A.f, B.f], [ionicFormula(mc, L / mc.ch, an, L / an.ch)], 'اتحاد',
      'فلز + لافلز: اتحاد مباشر بيدّى ملح أيونى.');
  });

  /* فلز + أكسجين → أكسيد قاعدى */
  rule('metal', 'nonmetal', function (A, B) {
    if (B.f !== 'O2') return null;
    var ox = OXIDE_BY_METAL[A.f];
    if (ox) return mk([A.f, 'O2'], [ox], 'اتحاد', 'فلز + أكسجين: احتراق الفلز بيدّى أكسيد قاعدى.');
    var mc = CAT_BY_SYM[A.f].filter(function (q) { return q.ch === (COMMON_CHARGE[A.f] || 1); })[0];
    if (!mc) return null;
    var anO = ANS.filter(function (q) { return q.sym === 'O'; })[0];
    var L = lcm2(mc.ch, 2);
    return mk([A.f, 'O2'], [ionicFormula(mc, L / mc.ch, anO, L / 2)], 'اتحاد',
      'فلز + أكسجين: أكسدة الفلز بيدّى أكسيد قاعدى.');
  });

  /* أكسيد فلز + حمض → ملح + ماء */
  rule('basicOxide', 'acid', function (A, B) {
    var cat = A.sp.cat, an = B.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'H2O'], 'أخرى',
      'أكسيد فلز + حمض: بيدّوا ملح وماء (تفاعل تعادل مع أكسيد قاعدى).');
  });

  /* أكسيد فلز + ماء → هيدروكسيد */
  rule('basicOxide', 'water', function (A, B) {
    var cat = A.sp.cat;
    if (!BASIC_OXIDE_OK[cat.sym]) return null;
    var anOH = ANS.filter(function (q) { return q.sym === 'OH'; })[0];
    return mk([A.f, 'H2O'], [ionicFormula(cat, 1, anOH, cat.ch)], 'اتحاد',
      'أكسيد فلز قاعدى + ماء: بيدّى هيدروكسيد الفلز (قلوى).');
  });

  /* فلز نشط + ماء → هيدروكسيد + هيدروجين (أو أكسيد + هيدروجين مع البخار) */
  var WATER_ACTIVE = { Li: 1, Na: 1, K: 1, Ca: 1, Ba: 1, Sr: 1 };
  var STEAM_METALS = { Mg: 1, Al: 1, Zn: 1, Fe: 1 };
  rule('metal', 'water', function (A, B) {
    if (WATER_ACTIVE[A.f]) {
      var cat = catFor(A.f, true) || { sym: A.f, ch: 1, ar: A.f, en: A.f };
      var anOH = ANS.filter(function (q) { return q.sym === 'OH'; })[0];
      return mk([A.f, 'H2O'], [ionicFormula(cat, 1, anOH, cat.ch), 'H2'],
        'إحلال بسيط', 'فلز نشط جدًا + ماء بارد: بيدّى هيدروكسيد الفلز وغاز هيدروجين (↑).', 'ماء بارد');
    }
    if (STEAM_METALS[A.f]) {
      var c2 = catFor(A.f, true) || { sym: A.f, ch: COMMON_CHARGE[A.f] || 2, ar: A.f, en: A.f };
      var anO = { sym: 'O', ch: 2, ar: 'أكسيد', en: 'oxide' };
      return mk([A.f, 'H2O'], [ionicFormula(c2, 1, anO, c2.ch), 'H2'],
        'إحلال بسيط', 'فلز متوسط النشاط + بخار ماء ساخن: بيدّى أكسيد الفلز وهيدروجين.', 'بخار ماء ساخن');
    }
    return null;
  });

  /* حمض + أمونيا → ملح أمونيوم */
  rule('acid', 'other', function (A, B) {
    if (B.f !== 'NH3') return null;
    var an = A.sp.an;
    var nh4 = { sym: 'NH4', ch: 1, ar: 'أمونيوم', en: 'ammonium' };
    var L = lcm2(1, an.ch);
    return mk([A.f, 'NH3'], [ionicFormula(nh4, L, an, L / an.ch)], 'اتحاد',
      'الأمونيا قاعدة ضعيفة، بتاخد بروتون من الحمض وتكوّن ملح أمونيوم.');
  });

  /* أكسيد لافلز + ماء → حمض */
  rule('acidicOxide', 'water', function (A, B) {
    var acid = OXIDE_ACID[A.f];
    if (!acid) return null;
    return mk([A.f, 'H2O'], [acid], 'اتحاد', 'أكسيد حمضى + ماء: بيدّى الحمض المقابل له.');
  });

  /* أكسيد قاعدى + أكسيد حمضى → ملح */
  rule('basicOxide', 'acidicOxide', function (A, B) {
    var cat = A.sp.cat, anSym = OXIDE_ANION[B.f];
    if (!anSym) return null;
    var an = ANS.filter(function (q) { return q.sym === anSym; })[0];
    if (!an) return null;
    var L = lcm2(cat.ch, an.ch);
    return mk([A.f, B.f], [ionicFormula(cat, L / cat.ch, an, L / an.ch)], 'اتحاد',
      'أكسيد قاعدى + أكسيد حمضى: بيدّوا ملح مباشرة من غير ماء.');
  });

  /* حمض + قاعدة → ملح + ماء */
  rule('acid', 'base', function (A, B) {
    var cat = B.sp.cat, an = A.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'H2O'], 'تعادل',
      'حمض + قاعدة: أيون الهيدروجين وأيون الهيدروكسيد بيدّوا ماء، والملح بيفضل فى المحلول.');
  });

  /* حمض + كربونات → ملح + ماء + ثانى أكسيد الكربون */
  rule('acid', 'salt', function (A, B) {
    if (B.an.sym !== 'CO3' && B.an.sym !== 'HCO3') return null;
    var cat = B.sp.cat, an = A.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'H2O', 'CO2'], 'حمض + كربونات',
      'حمض + كربونات/بيكربونات: بيدّوا ملح وماء وغاز ثانى أكسيد الكربون (↑) — ده اختبار الكربونات.');
  });

  /* حمض + كبريتيت → ملح + ماء + ثانى أكسيد الكبريت */
  rule('acid', 'salt', function (A, B) {
    if (B.an.sym !== 'SO3') return null;
    var cat = B.sp.cat, an = A.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'H2O', 'SO2'], 'أخرى',
      'حمض + كبريتيت: بيدّوا ملح وماء وغاز ثانى أكسيد الكبريت (↑).');
  });

  /* حمض + كبريتيد → ملح + كبريتيد هيدروجين */
  rule('acid', 'salt', function (A, B) {
    if (B.an.sym !== 'S') return null;
    if (A.f === 'H2O2') return null;
    var cat = B.sp.cat, an = A.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'H2S'], 'أخرى',
      'حمض + كبريتيد: بيدّوا ملح وغاز كبريتيد الهيدروجين (↑) بريحته المميزة.');
  });

  /* حمض + ثيوكبريتات → ملح + SO2 + كبريت + ماء */
  rule('acid', 'salt', function (A, B) {
    if (B.an.sym !== 'S2O3') return null;
    var cat = B.sp.cat, an = A.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'SO2', 'S', 'H2O'], 'أخرى',
      'حمض + ثيوكبريتات: حمض الثيوكبريتيك غير ثابت فبيتفكك لثانى أكسيد كبريت وكبريت وماء.');
  });

  /* حمض + ملح → حمض جديد + ملح (لو فيه ترسيب) */
  rule('acid', 'salt', function (A, B) {
    var cat = B.sp.cat, anB = B.sp.an, anA = A.sp.an;
    if (cat.sym === 'H') return null;
    if (anA.sym === 'O2') return null;   /* فوق أكسيد مش بيدخل إحلال مزدوج */
    if (anB.sym === 'CO3' || anB.sym === 'HCO3' || anB.sym === 'SO3' || anB.sym === 'S') return null;
    if (anB.sym === 'HPO4' || anB.sym === 'H2PO4' || anB.sym === 'HSO4' || anB.sym === 'HS') return null;
    var L1 = lcm2(cat.ch, anA.ch);
    var salt1 = ionicFormula(cat, L1 / cat.ch, anA, L1 / anA.ch);
    var H = CATS.filter(function (q) { return q.sym === 'H'; })[0];
    var L2 = lcm2(1, anB.ch);
    var acid2 = ionicFormula(H, L2, anB, L2 / anB.ch);
    if (soluble(salt1) && soluble(acid2)) return null;
    return mk([A.f, B.f], [salt1, acid2], 'إحلال مزدوج',
      'حمض + ملح: الحمض الأقوى بيطرد الأضعف، والناتج اللى مش بيذوب بيترسّب (↓).');
  });

  /* قاعدة + أكسيد حمضى → ملح + ماء */
  rule('base', 'acidicOxide', function (A, B) {
    var cat = A.sp.cat, anSym = OXIDE_ANION[B.f];
    if (!anSym) return null;
    var an = ANS.filter(function (q) { return q.sym === anSym; })[0];
    if (!an) return null;
    var L = lcm2(cat.ch, an.ch);
    return mk([A.f, B.f], [ionicFormula(cat, L / cat.ch, an, L / an.ch), 'H2O'], 'أخرى',
      'قاعدة + أكسيد حمضى: بيدّوا ملح وماء (امتصاص الغاز الحمضى فى القلوى).');
  });

  /* ملح أمونيوم + قاعدة → ملح + أمونيا + ماء */
  rule('base', 'salt', function (A, B) {
    if (B.sp.cat.sym !== 'NH4') return null;
    var cat = A.sp.cat, an = B.sp.an;
    var L = lcm2(cat.ch, an.ch);
    var salt = ionicFormula(cat, L / cat.ch, an, L / an.ch);
    return mk([A.f, B.f], [salt, 'NH3', 'H2O'], 'أخرى',
      'ملح أمونيوم + قاعدة: القلوى بيطرد الأمونيا (غاز نفّاذ ↑) — ده اختبار أملاح الأمونيوم.');
  });

  /* قاعدة قلوية + هالوجين → هيبوكلوريت + هاليد + ماء */
  rule('base', 'nonmetal', function (A, B) {
    var HAL = { 'Cl2': { s: 'Cl', h: 'ClO', har: 'هيبوكلوريت' }, 'Br2': { s: 'Br', h: 'BrO', har: 'هيبوبروميت' }, 'I2': { s: 'I', h: 'IO', har: 'هيبويوديت' } };
    var h = HAL[B.f];
    if (!h) return null;
    if (!A.sp || A.sp.an.sym !== 'OH') return null;
    var cat = A.sp.cat;
    if (['Na', 'K', 'Li', 'Ca', 'Ba'].indexOf(cat.sym) < 0) return null;
    var anH = { sym: h.s, ch: 1, ar: { Cl: 'كلوريد', Br: 'بروميد', I: 'يوديد' }[h.s], en: h.s.toLowerCase() + 'ide' };
    var anO = { sym: h.h, ch: 1, ar: h.har, en: 'hypohalite' };
    var L1 = lcm2(cat.ch, anH.ch), L2 = lcm2(cat.ch, anO.ch);
    var salt1 = ionicFormula(cat, L1 / cat.ch, anH, L1 / anH.ch);
    var salt2 = ionicFormula(cat, L2 / cat.ch, anO, L2 / anO.ch);
    return mk([A.f, B.f], [salt1, salt2, 'H2O'], 'أكسدة واختزال',
      'القلوى البارد المخفف + الهالوجين: بيدّى هاليد وهيبوهاليد (بيّاض) وماء.');
  });

  /* قاعدة + ملح → هيدروكسيد مترسّب + ملح */
  rule('base', 'salt', function (A, B) {
    var catA = A.sp.cat, catB = B.sp.cat, anA = A.sp.an, anB = B.sp.an;
    if (catB.sym === 'NH4') return null;
    var L1 = lcm2(catB.ch, anA.ch);
    var salt1 = ionicFormula(catB, L1 / catB.ch, anA, L1 / anA.ch);
    var L2 = lcm2(catA.ch, anB.ch);
    var salt2 = ionicFormula(catA, L2 / catA.ch, anB, L2 / anB.ch);
    if (soluble(salt1) && soluble(salt2)) return null;
    if (salt1 === A.f || salt2 === B.f || salt1 === B.f || salt2 === A.f) return null;
    return mk([A.f, B.f], [salt1, salt2], 'إحلال مزدوج',
      'قاعدة + ملح: أيونات بتتبادل، وهيدروكسيد الفلز اللى مش بيذوب بيترسّب (↓).');
  });

  /* ملح + ملح → إحلال مزدوج (لو فيه ترسيب) */
  rule('salt', 'salt', function (A, B) {
    var c1 = A.sp.cat, a1 = A.sp.an, c2 = B.sp.cat, a2 = B.sp.an;
    var L1 = lcm2(c1.ch, a2.ch), L2 = lcm2(c2.ch, a1.ch);
    var s1 = ionicFormula(c1, L1 / c1.ch, a2, L1 / a2.ch);
    var s2 = ionicFormula(c2, L2 / c2.ch, a1, L2 / a1.ch);
    if (s1 === A.f || s2 === B.f || s1 === B.f || s2 === A.f) return null;
    var sol1 = soluble(s1), sol2 = soluble(s2);
    if (sol1 && sol2) return null;
    return mk([A.f, B.f], [s1, s2], 'إحلال مزدوج',
      'إحلال مزدوج: الأيونات بتتبادل، والناتج اللى مش بيذوب بيترسّب (↓) فالتفاعل بيكمل.');
  });

  /* هالوجين + ملح هاليد → إحلال */
  rule('nonmetal', 'salt', function (A, B) {
    var halo = Object.keys(A.d)[0];
    if (!HALOGENS[halo] || A.d[halo] !== 2) return null;
    if (Object.keys(A.d).length !== 1) return null;
    var anSym = B.sp.an.sym;
    if (!HALIDE_AN[anSym] || anSym === halo) return null;
    if (HALOGEN_ACT.indexOf(halo) > HALOGEN_ACT.indexOf(anSym)) return null;
    var cat = B.sp.cat;
    if (cat.sym === 'Fe' && cat.ch === 2) {
      var fe3 = CAT_BY_SYM['Fe'].filter(function (q) { return q.ch === 3; })[0];
      if (fe3) cat = fe3;   /* الهالوجين بيأكسد الحديد الثنائى لثلاثى */
    }
    var anNew = ANS.filter(function (q) { return q.sym === halo; })[0];
    var L = lcm2(cat.ch, anNew.ch);
    var salt = ionicFormula(cat, L / cat.ch, anNew, L / anNew.ch);
    return mk([A.f, B.f], [salt, anSym + '2'], 'إحلال بسيط',
      'هالوجين أعلى بيسيب الهالوجين الأقل نشاطًا من ملحه.');
  });

  /* لافلز + أكسجين → أكسيد حمضى (الكربون والكبريت والسيليكون) */
  rule('nonmetal', 'nonmetal', function (A, B) {
    var pair = [A.f, B.f].sort().join('+');
    var map = { 'C+O2': 'CO2', 'O2+S': 'SO2', 'O2+Si': 'SiO2', 'H2+O2': 'H2O' };
    var p = map[pair];
    if (!p) return null;
    return mk([A.f, B.f], [p], 'اتحاد', 'احتراق اللافلز فى الأكسجين بيدّى أكسيد حمضى.');
  });

  /* هيدروجين + لافلز → هيدريد/حمض */
  rule('nonmetal', 'nonmetal', function (A, B) {
    var pair = [A.f, B.f].sort().join('+');
    var map = { 'Cl2+H2': 'HCl', 'Br2+H2': 'HBr', 'H2+I2': 'HI', 'F2+H2': 'HF', 'H2+N2': 'NH3' };
    var p = map[pair];
    if (!p) return null;
    return mk([A.f, B.f], [p], 'اتحاد', 'اتحاد مباشر بين الهيدروجين واللافلز بيدّى مركّب هيدروجينى.');
  });

  /* احتراق المواد العضوية */
  rule('acid', 'nonmetal', function (A, B) {
    if (!A.organic || B.f !== 'O2') return null;
    return mk([A.f, 'O2'], ['CO2', 'H2O'], 'احتراق',
      'احتراق كامل للحمض العضوى: الكربون بيدّى CO2 والهيدروجين بيدّى H2O.');
  });
  rule('organic', 'nonmetal', function (A, B) {
    if (B.f !== 'O2') return null;
    var name = ar(A.f);
    return mk([A.f, 'O2'], ['CO2', 'H2O'], 'احتراق',
      'احتراق كامل للمركب العضوى (' + name + '): الكربون بيدّى CO2 والهيدروجين بيدّى H2O.');
  });

  /* ---------------- تفاعلات ثلاثية (وسط + مؤكسد + مختزل) ---------------- */
  var THREE = [
    { r: ['SO2', 'O2', 'H2O'], p: ['H2SO4'], type: 'أكسدة واختزال', cond: 'هواء رطب',
      why: 'ثانى أكسيد الكبريت بيتأكسد بالأكسجين فى وجود الماء لحمض كبريتيك (المطر الحمضى).' },
    { r: ['KMnO4', 'H2SO4', 'FeSO4'], p: ['MnSO4', 'Fe2(SO4)3', 'K2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط حمضى',
      why: 'البرمنجنات فى وسط حمضى بتأكسد الحديد الثنائى لثلاثى، وهى نفسها بتترجع لأيون منجنيز ثنائى (لون بنفسجى يختفى).' },
    { r: ['KMnO4', 'H2SO4', 'H2C2O4'], p: ['MnSO4', 'CO2', 'K2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط حمضى · تسخين',
      why: 'البرمنجنات بتأكسد حمض الأوكساليك لثانى أكسيد كربون، وبتترجع لمنجنيز ثنائى.' },
    { r: ['K2Cr2O7', 'H2SO4', 'FeSO4'], p: ['Cr2(SO4)3', 'Fe2(SO4)3', 'K2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط حمضى',
      why: 'الثانى كرومات البرتقالية بتأكسد الحديد الثنائى وبتتحول لأيون كروم ثلاثى أخضر.' },
    { r: ['K2Cr2O7', 'H2SO4', 'H2C2O4'], p: ['Cr2(SO4)3', 'CO2', 'K2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط حمضى',
      why: 'الثانى كرومات بتأكسد الأوكساليك لثانى أكسيد كربون وبتترجع لكروم ثلاثى.' },
    { r: ['KMnO4', 'H2SO4', 'H2O2'], p: ['MnSO4', 'O2', 'K2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط حمضى',
      why: 'البرمنجنات بتأكسد فوق أكسيد الهيدروجين لأكسجين، ونفسها بتترجع لمنجنيز ثنائى.' },
    { r: ['K2Cr2O7', 'H2SO4', 'H2O2'], p: ['Cr2(SO4)3', 'O2', 'K2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط حمضى',
      why: 'الثانى كرومات بتأكسد فوق أكسيد الهيدروجين لأكسجين وبتتحول لكروم ثلاثى.' },
    { r: ['KMnO4', 'KOH', 'Na2SO3'], p: ['K2MnO4', 'Na2SO4', 'H2O'], type: 'أكسدة واختزال', cond: 'وسط قلوى',
      why: 'فى الوسط القلوى البرمنجنات بتترجع لمجنغات (أخضر) وبتأكسد الكبريتيت لكبريتات.' },
    { r: ['KMnO4', 'H2O', 'Na2SO3'], p: ['MnO2', 'Na2SO4', 'KOH'], type: 'أكسدة واختزال', cond: 'وسط متعادل',
      why: 'فى الوسط المتعادل البرمنجنات بتترجع لثانى أكسيد المنجنيز (راسب بنى) وبتأكسد الكبريتيت.' },
    { r: ['FeSO4', 'H2SO4', 'HNO3'], p: ['Fe2(SO4)3', 'NO', 'H2O'], type: 'أكسدة واختزال', cond: 'حمض نيتريك مخفف',
      why: 'حمض النيتريك المخفف بيأكسد الحديد الثنائى لثلاثى، وهو نفسه بيتحول لأول أكسيد النيتروجين.' },
    { r: ['NO2', 'H2O', 'O2'], p: ['HNO3'], type: 'أكسدة واختزال', cond: 'هواء',
      why: 'ثانى أكسيد النيتروجين بيتأكسد بالأكسجين فى وجود الماء لحمض نيتريك (مطر حمضى صناعى).' },
    { r: ['Ca(ClO)2', 'CO2', 'H2O'], p: ['CaCO3', 'HClO'], type: 'أخرى', cond: '',
      why: 'ثانى أكسيد الكربون بيطرد حمض الهيبوكلوروس من مبيّض الكلور، وهو اللى بيقتل الميكروبات.' },
    { r: ['AlCl3', 'Na2CO3', 'H2O'], p: ['Al(OH)3', 'CO2', 'NaCl'], type: 'أخرى', cond: '',
      why: 'ملح ألومنيوم + كربونات: التحلل المائى المتبادل بيدّى هيدروكسيد ألومنيوم راسب وغاز.' }
  ];

  /* ---------------- التنبؤ ---------------- */
  /* ---------------- مجموعات عضوية: ألدهيد · كيتون · كحول · أمين · فينول ---------------- */
  var ALDEHYDES = {
    'HCHO': { acid: 'HCOOH', salt: 'HCOONH4', alc: 'CH3OH', cn: 'HOCH2CN' },
    'CH3CHO': { acid: 'CH3COOH', salt: 'CH3COONH4', alc: 'C2H5OH', cn: 'CH3CH(OH)CN' },
    'C2H5CHO': { acid: 'C2H5COOH', salt: 'C2H5COONH4', alc: 'C3H7OH', cn: 'C2H5CH(OH)CN' },
    'C6H5CHO': { acid: 'C6H5COOH', salt: 'C6H5COONH4', alc: 'C6H5CH2OH', cn: 'C6H5CH(OH)CN' }
  };
  var ALCOHOLS_FROM = {
    'CH3OH': { ald: 'HCHO', alk: 'CH3ONa' },
    'C2H5OH': { ald: 'CH3CHO', alk: 'C2H5ONa' },
    'C3H7OH': { ald: 'C2H5CHO', alk: 'C3H7ONa' }
  };
  var AMINES = { 'CH3NH2': 'CH3NH3Cl', 'C2H5NH2': 'C2H5NH3Cl', 'C6H5NH2': 'C6H5NH3Cl' };
  var HALIDES = {
    'CH3Cl': { alc: 'CH3OH', alkene: 'CH2' },
    'C2H5Cl': { alc: 'C2H5OH', alkene: 'C2H4' },
    'C2H5Br': { alc: 'C2H5OH', alkene: 'C2H4' },
    'C3H7Cl': { alc: 'C3H7OH', alkene: 'C3H6' },
    'C3H7Br': { alc: 'C3H7OH', alkene: 'C3H6' },
    'C6H5Br': { alc: 'C6H5OH', alkene: 'C6H4' },
    'C6H5Cl': { alc: 'C6H5OH', alkene: 'C6H4' }
  };
  /* ألدهيد + كاشف تولنز → ملح الأمونيوم + فضة */
  rule('organic', 'other', function (A, B) {
    var a = ALDEHYDES[A.f];
    if (!a || B.f !== 'Ag(NH3)2OH') return null;
    return mk([A.f, B.f], [a.salt, 'Ag', 'NH3', 'H2O'], 'أكسدة واختزال',
      'كاشف تولنز: الألدهيد بيتأكسد لملح الحمض والفضة بتترسب مرآة لامعة.', 'حمّام مائى دافئ');
  });
  /* ألدهيد + هيدروكسيد نحاس ثنائى (كاشف فهلنج) */
  rule('organic', 'base', function (A, B) {
    var a = ALDEHYDES[A.f];
    if (!a || B.f !== 'Cu(OH)2') return null;
    return mk([A.f, B.f], [a.acid, 'Cu2O', 'H2O'], 'أكسدة واختزال',
      'كاشف فهلنج: الألدهيد بيختزل النحاس الثنائى لأكسيد نحاسوز أحمر.', 'تسخين');
  });
  /* ألدهيد/كيتون + هيدروجين → كحول */
  rule('organic', 'nonmetal', function (A, B) {
    if (B.f !== 'H2') return null;
    var a = ALDEHYDES[A.f];
    if (a) return mk([A.f, 'H2'], [a.alc], 'أكسدة واختزال', 'هدرجة الألدهيد بترجّعه لكحول أولى.', 'حفاز Ni');
    if (A.f === 'CH3COCH3') return mk([A.f, 'H2'], ['C3H7OH'], 'أكسدة واختزال', 'هدرجة الكيتون بترجّعه لكحول ثانوى.', 'حفاز Ni');
    return null;
  });
  /* كحول + أكسيد نحاس ساخن → ألدهيد */
  rule('organic', 'basicOxide', function (A, B) {
    var al = ALCOHOLS_FROM[A.f];
    if (!al || B.f !== 'CuO') return null;
    return mk([A.f, B.f], [al.ald, 'Cu', 'H2O'], 'أكسدة واختزال',
      'أكسدة الكحول الأول بيدّى ألدهيد، والنحاس الثنائى بيترجع نحاس أحمر.', 'تسخين');
  });
  /* كحول + صوديوم → ألكوكسيد + هيدروجين */
  rule('organic', 'metal', function (A, B) {
    var al = ALCOHOLS_FROM[A.f];
    if (!al || B.f !== 'Na') return null;
    return mk([A.f, B.f], [al.alk, 'H2'], 'إحلال بسيط',
      'الصوديوم بيحل محل هيدروجين مجموعة الهيدروكسيل وينتج ألكوكسيد وهيدروجين.');
  });
  /* فينول + صوديوم / قلوى */
  rule('organic', 'metal', function (A, B) {
    if (A.f !== 'C6H5OH' || B.f !== 'Na') return null;
    return mk([A.f, B.f], ['C6H5ONa', 'H2'], 'إحلال بسيط',
      'الفينول بيتفاعل مع الصوديوم وينتج فينوكسيد الصوديوم وهيدروجين.');
  });
  rule('organic', 'base', function (A, B) {
    if (A.f !== 'C6H5OH' || !B.sp || B.sp.an.sym !== 'OH') return null;
    return mk([A.f, B.f], ['C6H5ONa', 'H2O'], 'تعادل',
      'الفينول حمض ضعيف، بيذوب فى القلوى ويكوّن فينوكسيد الصوديوم.');
  });
  /* أمين + حمض → ملح أمونيومى */
  rule('other', 'acid', function (A, B) {
    var salt = AMINES[A.f];
    if (!salt || B.f !== 'HCl') return null;
    return mk([A.f, B.f], [salt], 'تعادل',
      'الأمين بياخد بروتون من الحمض ويكوّن ملح أمونيومى ذواب.');
  });
  /* هالوجين عضوى + قلوى مائى → كحول */
  rule('other', 'base', function (A, B) {
    var h = HALIDES[A.f];
    if (!h || !B.sp || B.sp.an.sym !== 'OH') return null;
    var cat = B.sp.cat, hal = A.f.replace(/^.*?([A-Z][a-z]?)$/, '$1');
    var an = { sym: hal, ch: 1, ar: hal === 'Cl' ? 'كلوريد' : 'بروميد', en: hal === 'Cl' ? 'chloride' : 'bromide' };
    var L = lcm2(cat.ch, 1);
    return mk([A.f, B.f], [h.alc, ionicFormula(cat, L / cat.ch, an, L) ], 'إحلال بسيط',
      'الهالوجين العضوى بيتحلل بالقلوى المائى لكحول وهاليد الصوديوم.', 'محلول مائى · تسخين');
  });
  /* كحول + هاليد هيدروجين → هاليد عضوى */
  rule('organic', 'acid', function (A, B) {
    var al = ALCOHOLS_FROM[A.f];
    if (!al || (B.f !== 'HBr' && B.f !== 'HCl' && B.f !== 'HI')) return null;
    var map = { C2H5OH: { HBr: 'C2H5Br', HCl: 'C2H5Cl', HI: 'C2H5I' }, CH3OH: { HBr: 'CH3Br', HCl: 'CH3Cl', HI: 'CH3I' }, C3H7OH: { HBr: 'C3H7Br', HCl: 'C3H7Cl', HI: 'C3H7I' } };
    var prod = map[A.f] && map[A.f][B.f];
    if (!prod) return null;
    return mk([A.f, B.f], [prod, 'H2O'], 'إحلال بسيط',
      'الكحول مع هاليد هيدروجين بيدّى هاليد الألكيل وماء (استبدال مجموعة OH).');
  });
  /* كيتون + HCN → سيانوهيدرين */
  rule('organic', 'acid', function (A, B) {
    if (A.f !== 'CH3COCH3' || B.f !== 'HCN') return null;
    return mk([A.f, B.f], ['(CH3)2C(OH)CN'], 'اتحاد',
      'إضافة HCN على مجموعة الكربونيل فى الكيتون بتدى سيانوهيدرين.');
  });

  /* ---------------- أحماض وكحولات وإسترات ---------------- */
  var ALCOHOLS = { 'CH3OH': 'CH3', 'C2H5OH': 'C2H5', 'C3H7OH': 'C3H7', 'C4H9OH': 'C4H9' };
  var ESTERS = {
    'CH3COOCH3': { acid: 'CH3COOH', salt: 'CH3COONa', alc: 'CH3OH' },
    'CH3COOC2H5': { acid: 'CH3COOH', salt: 'CH3COONa', alc: 'C2H5OH' },
    'HCOOCH3': { acid: 'HCOOH', salt: 'HCOONa', alc: 'CH3OH' },
    'HCOOC2H5': { acid: 'HCOOH', salt: 'HCOONa', alc: 'C2H5OH' },
    'C2H5COOC2H5': { acid: 'C2H5COOH', salt: 'C2H5COONa', alc: 'C2H5OH' },
    'C6H5COOCH3': { acid: 'C6H5COOH', salt: 'C6H5COONa', alc: 'CH3OH' },
    'C6H5COOC2H5': { acid: 'C6H5COOH', salt: 'C6H5COONa', alc: 'C2H5OH' }
  };
  /* حمض عضوى + كحول → إستر + ماء (أسترة) */
  rule('acid', 'organic', function (A, B) {
    if (!A.organic || !ALCOHOLS[B.f]) return null;
    var an = A.sp.an;
    var ester = an.sym + ALCOHOLS[B.f];
    return mk([A.f, B.f], [ester, 'H2O'], 'أخرى',
      'أسترة: الحمض الكربوكسىلى + كحول بيدّوا إستر وماء بوجود حمض كبريتيك مركز.', 'حمض كبريتيك مركز · تسخين');
  });
  /* إستر + قلوى → ملح الصوديوم + كحول (تصبن) */
  rule('organic', 'base', function (A, B) {
    var e = ESTERS[A.f];
    if (!e || !B.sp || B.sp.an.sym !== 'OH') return null;
    return mk([A.f, B.f], [e.salt, e.alc], 'أخرى',
      'تحلل مائى قلوى (تصبن): الإستر + الصودا الكاوية بيدّوا ملح الصوديوم والكحول.', 'تسخين');
  });
  /* إستر + ماء → حمض + كحول */
  rule('organic', 'water', function (A, B) {
    var e = ESTERS[A.f];
    if (!e) return null;
    return mk([A.f, 'H2O'], [e.acid, e.alc], 'أخرى',
      'تحلل مائى حمضى للإستر بيدّى الحمض والكحول.', 'حمض · تسخين');
  });

  /* تفكك حرارى لمادة واحدة */
  function oxideOf(cat) {
    var anO = { sym: 'O', ch: 2, ar: 'أكسيد', en: 'oxide' };
    var L = lcm2(cat.ch, 2);
    return ionicFormula(cat, L / cat.ch, anO, L / 2);
  }
  function decompose(info) {
    if (!info) return null;
    var sp = info.sp, f = info.f;
    if (info.kind === 'acid') {
      if (f === 'H2CO3') return mk([f], ['CO2', 'H2O'], 'تفكك', 'حمض الكربونيك غير ثابت، بيتفكك لثانى أكسيد الكربون وماء.');
      if (f === 'H2SO3') return mk([f], ['SO2', 'H2O'], 'تفكك', 'حمض الكبريتوز غير ثابت، بيتفكك لثانى أكسيد الكبريت وماء.');
      return null;
    }
    if (info.kind === 'base' && sp) {
      var c = sp.cat;
      if (WATER_ACTIVE[c.sym]) return null;   /* هيدروكسيدات الفلزات النشطة ثابتة حراريًا */
      return mk([f], [oxideOf(c), 'H2O'], 'تفكك', 'هيدروكسيد فلز غير نشط بيتفكك بالحرارة لأكسيد الفلز وماء.');
    }
    if (info.kind !== 'salt' || !sp) return null;
    var cat = sp.cat, an = sp.an;
    var CO3 = ANS.filter(function (q) { return q.sym === 'CO3'; })[0];
    var HCO3 = ANS.filter(function (q) { return q.sym === 'HCO3'; })[0];
    var NO2 = { sym: 'NO2', ch: 1, ar: 'نتريت', en: 'nitrite' };
    var CL = { sym: 'Cl', ch: 1, ar: 'كلوريد', en: 'chloride' };
    if (an.sym === 'CO3' && cat.sym === 'NH4') {
      return mk([f], ['NH3', 'CO2', 'H2O'], 'تفكك', 'كربونات الأمونيوم بتتفكك لأمونيا وماء وثانى أكسيد الكربون.');
    }
    if (an.sym === 'HCO3' && cat.sym === 'NH4') {
      return mk([f], ['NH3', 'CO2', 'H2O'], 'تفكك', 'بيكربونات الأمونيوم بتتفكك لأمونيا وماء وثانى أكسيد الكربون.');
    }
    if (an.sym === 'CO3') {
      return mk([f], [oxideOf(cat), 'CO2'], 'تفكك', 'كربونات الفلز بتتفكك بالحرارة لأكسيد الفلز وثانى أكسيد الكربون.');
    }
    if (an.sym === 'HCO3' && HCO3) {
      var L1 = lcm2(cat.ch, CO3.ch);
      return mk([f], [ionicFormula(cat, L1 / cat.ch, CO3, L1 / CO3.ch), 'CO2', 'H2O'], 'تفكك',
        'بيكربونات الفلز بتتفكك لكربونات وماء وثانى أكسيد الكربون.');
    }
    if (an.sym === 'ClO3') {
      var L2 = lcm2(cat.ch, CL.ch);
      return mk([f], [ionicFormula(cat, L2 / cat.ch, CL, L2 / CL.ch), 'O2'], 'تفكك',
        'كلورات الفلز بتتفكك بالحرارة لكلوريد الفلز وأكسجين.');
    }
    if (an.sym === 'NO3' && ['K', 'Na', 'Li'].indexOf(cat.sym) >= 0) {
      var L3 = lcm2(cat.ch, NO2.ch);
      return mk([f], [ionicFormula(cat, L3 / cat.ch, NO2, L3 / NO2.ch), 'O2'], 'تفكك',
        'نترات فلز نشط بتتفكك لنيتريت الفلز وأكسجين.');
    }
    if (an.sym === 'NO3') {
      return mk([f], [oxideOf(cat), 'NO2', 'O2'], 'تفكك',
        'نترات فلز غير نشط بتتفكك لأكسيد الفلز وثانى أكسيد النيتروجين وأكسجين.');
    }
    return null;
  }

  function predict(reactants) {
    var out = [];
    if (!reactants || !reactants.length) return out;
    var infos = reactants.map(classify);
    if (infos.length === 1) {
      var d1 = decompose(infos[0]);
      if (d1) out.push(d1);
      return out;
    }
    if (infos.length === 3) {
      var key3 = reactants.slice().sort().join('|');
      THREE.forEach(function (t) {
        if (t.r.slice().sort().join('|') !== key3) return;
        var res3 = mk(t.r, t.p, t.type, t.why, t.cond);
        if (res3) out.push(res3);
      });
      /* أى تفاعل ثلاثى متسجّل فى البنك بنفس المتفاعلات يبقى متاح برضه */
      if (!out.length) {
        var BANK3 = window.CHEM_BANK || [];
        for (var bi = 0; bi < BANK3.length && out.length < 6; bi++) {
          var be = BANK3[bi];
          if (!be || !be.r || be.r.length !== 3) continue;
          if (be.r.slice().sort().join('|') !== key3) continue;
          var res3b = mk(be.r, be.p, be.type, be.why, be.cond);
          if (res3b) out.push(res3b);
        }
      }
      return out;
    }
    if (infos.length === 2) {
      var A = infos[0], B = infos[1];
      RULES.forEach(function (rl) {
        var tries = [[A, B]];
        if (rl.a !== rl.b) tries.push([B, A]);
        tries.forEach(function (pr) {
          if (pr[0].kind !== rl.a || pr[1].kind !== rl.b) return;
          var res = rl.fn(pr[0], pr[1]);
          if (!res) return;
          var dup = out.some(function (o) { return o.r.slice().sort().join('|') === res.r.slice().sort().join('|') && o.p.join('|') === res.p.join('|'); });
          if (!dup) out.push(res);
        });
      });
      /* لو مفيش قاعدة، جرّب لافلزين اتحاد */
      if (!out.length) {
        var un = [A, B].filter(function (x) { return x.kind === 'nonmetal' || x.kind === 'acidicOxide' || x.kind === 'metal' || x.kind === 'basicOxide'; });
        if (un.length === 2) {
          var e1 = un[0].f, e2 = un[1].f;
          if (isElement(e1) && isElement(e2)) {
            var p = guessBinary(e1, e2);
            if (p) { var r2 = mk([e1, e2], [p], 'اتحاد', 'اتحاد مباشر بين عنصرين بيدّى مركّب ثنائى.'); if (r2) out.push(r2); }
          }
        }
      }
    }
    return out;
  }

  /* مركّب ثنائى متوقع من فلز + لافلز */
  function guessBinary(a, b) {
    var m = METALS[a] ? a : (METALS[b] ? b : null);
    var x = NONMETALS[a] ? a : (NONMETALS[b] ? b : null);
    if (!m || !x || m === x || x === 'O' || x === 'H') return null;
    var mc = CAT_BY_SYM[m] ? CAT_BY_SYM[m].filter(function (q) { return q.ch === (COMMON_CHARGE[m] || 1); })[0] : null;
    var an = ANS.filter(function (q) { return q.sym === x; })[0];
    if (!mc || !an) return null;
    var L = lcm2(mc.ch, an.ch);
    return ionicFormula(mc, L / mc.ch, an, L / an.ch);
  }

  /* ليه مفيش تفاعل — شرح قصير */
  function explain(reactants) {
    if (!reactants || reactants.length < 2) return '';
    var A = classify(reactants[0]), B = classify(reactants[1]);
    function nm(f) { return ar(f) || f; }
    if (A.kind === 'metal' && B.kind === 'acid') {
      return 'الفلز ده تحت الهيدروجين فى السلسلة النشاطية، فمابيحلّش محله ومفيش تفاعل مع الحمض المخفف.';
    }
    if (A.kind === 'metal' && B.kind === 'salt') {
      return 'الفلز ده أقل نشاطًا من الفلز اللى فى الملح، فمابيقدرش يحل محله.';
    }
    if (A.kind === 'salt' && B.kind === 'salt') {
      return 'الاتنين ذايبين، والنواتج المحتملة كلها ذايبين كمان — مفيش ترسيب ولا غاز، فمفيش تفاعل.';
    }
    if (A.kind === 'base' && B.kind === 'base') return 'قاعدة + قاعدة: مفيش تفاعل.';
    if (A.kind === 'acid' && B.kind === 'acid') return 'حمض + حمض: مفيش تفاعل.';
    if (A.kind === 'water' || B.kind === 'water') return 'الماء لوحده مابيتفاعلش مع ' + nm(reactants[0]) + ' و' + nm(reactants[1]) + ' فى الظروف العادية.';
    if (A.kind === 'basicOxide' && B.kind === 'basicOxide') return 'أكسيدين قاعديين: مفيش تفاعل بينهم.';
    return 'مفيش قاعدة تفاعل معروفة بين ' + nm(reactants[0]) + ' و' + nm(reactants[1]) + '.';
  }

  /* وصف قصير للمادة اللى مش فى مكتبة الأوصاف */
  function note(f) {
    var sp = ionicSplit(f);
    if (sp) return ionicNote(f);
    var d = parseF(f), els = Object.keys(d);
    if (els.length === 1) return 'عنصر ' + (S[f] ? S[f].ar : f) + ' — ' + els[0] + ' (عدد ذرات ' + d[els[0]] + ').';
    return '';
  }

  window.CHEM_RULES = {
    parse: parseF,
    ionicSplit: ionicSplit,
    classify: classify,
    soluble: soluble,
    solve: solve,
    predict: predict,
    explain: explain,
    ensureSpecies: ensureSpecies,
    nameIonic: nameIonic,
    note: note,
    version: 6
  };
})();
