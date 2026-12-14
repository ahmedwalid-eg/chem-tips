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
    { sym: 'C2', ch: 2, ar: 'كربيد', en: 'carbide' },
    { sym: 'AlO2', ch: 1, ar: 'ألومينات', en: 'aluminate' },
    { sym: 'ZnO2', ch: 2, ar: 'زنكات', en: 'zincate' }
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

  var OXIDE_ACID = { 'CO2': 'H2CO3', 'SO2': 'H2SO3', 'SO3': 'H2SO4', 'N2O5': 'HNO3', 'P4O10': 'H3PO4', 'P2O5': 'H3PO4', 'NO2': 'HNO3',
    'Cl2O7': 'HClO4', 'Cl2O': 'HClO', 'N2O3': 'HNO2' };
  var OXIDE_ANION = { 'CO2': 'CO3', 'SO2': 'SO3', 'SO3': 'SO4', 'N2O5': 'NO3', 'P4O10': 'PO4', 'P2O5': 'PO4', 'NO2': 'NO3',
    'Cl2O7': 'ClO4', 'Cl2O': 'ClO', 'N2O3': 'NO2', 'SiO2': 'SiO3' };
  var BASIC_OXIDE_OK = { Li: 1, Na: 1, K: 1, Ca: 1, Ba: 1, Sr: 1, Mg: 1 };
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
    if (an === 'Cl' || an === 'Br' || an === 'I') return !(cat === 'Ag' || cat === 'Pb' || cat === 'Hg' || (cat === 'Cu' && sp.cat.ch === 1));
    if (an === 'SO4') return !(cat === 'Ba' || cat === 'Pb' || cat === 'Sr' || cat === 'Ag' || cat === 'Ca');
    if (an === 'OH') return /^(Ba|Sr)$/.test(cat);
    if (an === 'O' || an === 'S') return false;
    return false;
  }

  /* كربونات/كبريتيت/بيكربونات الألومنيوم والحديد والفضة والنحاس مش موجودة كأملاح ثابتة فى المحلول */
  var NO_CARB_CAT = { Al: 1, Fe: 1, Cu: 1, Cr: 1 };
  function unstableSalt(f) {
    var sp = ionicSplit(f);
    if (!sp) return false;
    var an = sp.an.sym;
    if (an === 'CO3' || an === 'HCO3' || an === 'SO3') return !!NO_CARB_CAT[sp.cat.sym];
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
  /* شروط اختيارية للتفاعل (مركز/تسخين/بخار) — بتتفعّل من predict(reactants, opts) */
  var PRED_OPTS = {};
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
    /* لو ناتج هو نفسه متفاعل يبقى مفيش تفاعل حقيقى (تكوين ذاتى) */
    if (p.some(function (x) { return r.indexOf(x) >= 0; })) return null;
    /* صيغ مش منطقية: فلز مع نفسه فى الأنيون (ZnZnO2 · CrCr2O7) أو عدد ذرات غريب */
    var bad = p.some(function (f) {
      var sp = ionicSplit(f);
      if (sp && sp.cat.sym === sp.an.sym) return true;
      var d = parseF(f);
      if (f.indexOf('(') < 0 && !d.C) { for (var e in d) { if (d[e] > 20) return true; } }
      return false;
    });
    if (bad) return null;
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
    if (!CAT_BY_SYM[A.f]) return null;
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
    if (!CAT_BY_SYM[A.f]) return null;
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
  var STEAM_OXIDE = { Mg: 'MgO', Al: 'Al2O3', Zn: 'ZnO', Fe: 'Fe3O4' };
  rule('metal', 'water', function (A, B) {
    if (WATER_ACTIVE[A.f]) {
      var cat = catFor(A.f, true) || { sym: A.f, ch: 1, ar: A.f, en: A.f };
      var anOH = ANS.filter(function (q) { return q.sym === 'OH'; })[0];
      return mk([A.f, 'H2O'], [ionicFormula(cat, 1, anOH, cat.ch), 'H2'],
        'إحلال بسيط', 'فلز نشط جدًا + ماء بارد: بيدّى هيدروكسيد الفلز وغاز هيدروجين (↑).', 'ماء بارد');
    }
    if (STEAM_OXIDE[A.f]) {
      /* الفلزات المتوسطة (Mg · Al · Zn · Fe) مابتفاعلش مع الماء البارد — بخار ساخن بس */
      if (!PRED_OPTS.steam) return null;
      return mk([A.f, 'H2O'], [STEAM_OXIDE[A.f], 'H2'],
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
  var ACTIVE_FOR_ANION = { Na: 1, K: 1, Li: 1, NH4: 1, Ca: 1, Ba: 1, Sr: 1, Mg: 1 };
  rule('basicOxide', 'acidicOxide', function (A, B) {
    var cat = A.sp.cat, anSym = OXIDE_ANION[B.f];
    if (!anSym) return null;
    /* كربونات وكبريتيت الألومنيوم والحديد والنحاس مش موجودة فعلاً */
    if ((anSym === 'CO3' || anSym === 'SO3') && !ACTIVE_FOR_ANION[cat.sym]) return null;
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
    if (anB.sym === 'C2' || anB.sym === 'N' || anB.sym === 'P') return null;   /* كربيد/نيتريد/فوسفيد */
    /* لازم يكون للأنيون حمض حقيقى معروف، مش صيغة مخترعة */
    var ACID_FORM = { Cl: 1, Br: 1, I: 1, F: 1, S: 1, NO3: 1, SO4: 1, CO3: 1, HCO3: 1, SO3: 1, HSO4: 1,
      CH3COO: 1, ClO: 1, ClO4: 1, NO2: 1, CN: 1, SiO3: 1 };
    if (!ACID_FORM[anB.sym]) return null;
    var L1 = lcm2(cat.ch, anA.ch);
    var salt1 = ionicFormula(cat, L1 / cat.ch, anA, L1 / anA.ch);
    var H = CATS.filter(function (q) { return q.sym === 'H'; })[0];
    var L2 = lcm2(1, anB.ch);
    var acid2 = ionicFormula(H, L2, anB, L2 / anB.ch);
    if (soluble(salt1) && soluble(acid2)) return null;
    var STRONG = { 'HCl': 1, 'HBr': 1, 'HI': 1, 'HNO3': 1, 'H2SO4': 1, 'HClO4': 1 };
    if (soluble(salt1) && STRONG[acid2]) return null;   /* حمض قوى + ملح ذواب = مفيش تفاعل */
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
    /* القاعدة لازم تكون ذوابة (أو جير مطفى/باريتا): هيدروكسيد غير ذواب مابيعملش إحلال مزدوج */
    var SEMI_BASE = { 'Ca(OH)2': 1, 'Ba(OH)2': 1, 'Sr(OH)2': 1 };
    if (!SEMI_BASE[A.f] && !soluble(A.f)) return null;
    /* الملح المتفاعل لازم يكون ذواب: الإحلال المزدوج بيحصل فى محلول */
    if (!soluble(B.f)) return null;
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
    /* الإحلال المزدوج فى محلول: المتفاعلين لازم يكونوا ذوابين (CaCO3 + CuSO4 مش تفاعل) */
    if (!soluble(A.f) || !soluble(B.f)) return null;
    var L1 = lcm2(c1.ch, a2.ch), L2 = lcm2(c2.ch, a1.ch);
    var s1 = ionicFormula(c1, L1 / c1.ch, a2, L1 / a2.ch);
    var s2 = ionicFormula(c2, L2 / c2.ch, a1, L2 / a1.ch);
    if (s1 === A.f || s2 === B.f || s1 === B.f || s2 === A.f) return null;
    if (unstableSalt(s1) || unstableSalt(s2)) return null;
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
    var map = { 'C+O2': 'CO2', 'O2+S': 'SO2', 'O2+Si': 'SiO2', 'H2+O2': 'H2O', 'O2+P': 'P2O5', 'N2+O2': 'NO' };
    var p = map[pair];
    if (!p) return null;
    return mk([A.f, B.f], [p], 'اتحاد', 'احتراق اللافلز فى الأكسجين بيدّى أكسيد حمضى.');
  });

  /* هيدروجين + لافلز → هيدريد/حمض */
  rule('nonmetal', 'nonmetal', function (A, B) {
    var pair = [A.f, B.f].sort().join('+');
    var map = { 'Cl2+H2': 'HCl', 'Br2+H2': 'HBr', 'H2+I2': 'HI', 'F2+H2': 'HF', 'H2+N2': 'NH3', 'H2+S': 'H2S' };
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

  /* حفازات بتتكتب فوق السهم ومش بتدخل فى المعادلة */
  var CATALYSTS = { 'MnO2': 1, 'Ni': 1, 'Pt': 1, 'V2O5': 1, 'Pd': 1 };

  /* ---------------- اختزال أكسيد الفلز · فلز مذبذب + قلوى · احتراق الفوسفور ---------------- */
  /* مختزلات شائعة: الهيدروجين بيدى ماء، الكربون بيدى أول أكسيد كربون */
  var OXIDE_REDUCERS = { 'H2': 'H2O', 'C': 'CO' };

  /* أكسيد فلز + هيدروجين/كربون → فلز + ماء/CO (اختزال حرارى) */
  rule('basicOxide', 'nonmetal', function (A, B) {
    var ox = OXIDE_REDUCERS[B.f];
    if (!ox) return null;
    var m = A.sp.cat.sym;
    if (!METALS[m] || !S[m] || m === 'Al') return null;
    return mk([A.f, B.f], [m, ox], 'أكسدة واختزال',
      'اختزال أكسيد الفلز بـ' + ar(B.f) + ' بالتسخين بيدى الفلز النقى و' + ar(ox) + '.', 'تسخين');
  });

  /* أكسيد فلز + أول أكسيد الكربون → فلز + ثانى أكسيد الكربون (الفرن العالى) */
  rule('basicOxide', 'acidicOxide', function (A, B) {
    if (B.f !== 'CO') return null;
    var m = A.sp.cat.sym;
    if (!METALS[m] || !S[m] || m === 'Al') return null;
    return mk([A.f, B.f], [m, 'CO2'], 'أكسدة واختزال',
      'اختزال أكسيد الفلز بأول أكسيد الكربون فى الفرن العالى بيدى الفلز وثانى أكسيد الكربون.', 'تسخين');
  });

  /* بناء صيغة ملح من الشحنة: Na + AlO2(1) = NaAlO2 · K + ZnO2(2) = K2ZnO2 · Na + SiO3(2) = Na2SiO3 */
  function gcdn(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function saltFormula(catSym, catCh, anSym, anCh) {
    var g = gcdn(catCh || 1, anCh || 1);
    var nCat = (anCh || 1) / g, nAn = (catCh || 1) / g;
    return (nCat > 1 ? catSym + nCat : catSym) + (nAn > 1 ? anSym + nAn : anSym);
  }
  function anChOf(sym) {
    for (var i = 0; i < ANS.length; i++) if (ANS[i].sym === sym) return ANS[i].ch;
    return 1;
  }

  /* فلز مذبذب (ألومنيوم/زنك) + قلوى قوى → ألومينات/زنكات + هيدروجين */
  var AMPHOTERIC = { 'Al': 'AlO2', 'Zn': 'ZnO2' };
  rule('metal', 'base', function (A, B) {
    var an = AMPHOTERIC[A.f];
    if (!an) return null;
    var cat = B.sp.cat.sym;
    if (cat !== 'Na' && cat !== 'K' && cat !== 'Li') return null;
    var salt = saltFormula(cat, B.sp.cat.ch, an, anChOf(an));
    /* الألومنيوم محتاج ماء فى المتفاعلات عشان يتوازن: 2Al + 2NaOH + 2H2O → 2NaAlO2 + 3H2 */
    var e = mk([A.f, B.f], [salt, 'H2'], 'أكسدة واختزال',
      'فلز مذبذب (أمفوتيرى) + قلوى قوى: بيدى ' + ar(salt) + ' وغاز هيدروجين.', 'محلول مركز');
    if (!e) e = mk([A.f, B.f, 'H2O'], [salt, 'H2'], 'أكسدة واختزال',
      'فلز مذبذب (أمفوتيرى) + قلوى قوى وماء: بيدى ' + ar(salt) + ' وغاز هيدروجين.', 'محلول مركز');
    return e;
  });

  /* السيليكون + قلوى قوى وماء → سيليكات + هيدروجين */
  rule('nonmetal', 'base', function (A, B) {
    if (A.f !== 'Si') return null;
    var cat = B.sp.cat.sym;
    if (cat !== 'Na' && cat !== 'K') return null;
    var salt = saltFormula(cat, B.sp.cat.ch, 'SiO3', 2);
    return mk([A.f, B.f, 'H2O'], [salt, 'H2'], 'أكسدة واختزال',
      'سيليكون + قلوى قوى وماء: بيدى ' + ar(salt) + ' وغاز هيدروجين.', 'محلول قلوى ساخن');
  });

  /* الألومنيوم بيختزل أكسيد فلز (تفاعل ثرمايت) */
  rule('metal', 'basicOxide', function (A, B) {
    if (A.f !== 'Al') return null;
    var m = B.sp.cat.sym;
    if (!METALS[m] || m === 'Al' || !S[m]) return null;
    return mk([A.f, B.f], [m, 'Al2O3'], 'أكسدة واختزال',
      'تفاعل ثرمايت: الألومنيوم النشط بيختزل أكسيد الفلز لفلز حر وأكسيد ألومنيوم.', 'اشتعال');
  });

  /* احتراق الفوسفور: P4 + O2 → P4O10 (بأكسجين زايد) */
  rule('nonmetal', 'nonmetal', function (A, B) {
    var pair = [A.f, B.f].sort().join('+');
    if (pair !== 'O2+P4' && pair !== 'O2+P') return null;
    return mk([A.f, B.f], ['P4O10'], 'اتحاد',
      'احتراق الفوسفور فى أكسجين زايد بيدى خامس أكسيد الفوسفور (أبخرة بيضا).', 'اشتعال');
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
      why: 'ملح ألومنيوم + كربونات: التحلل المائى المتبادل بيدّى هيدروكسيد ألومنيوم راسب وغاز.' },
    { r: ['Zn', 'NaOH', 'H2O'], p: ['Na2Zn(OH)4', 'H2'], type: 'أكسدة واختزال', cond: 'قلوى قوى · تسخين',
      why: 'الزنك أمفوتيرى: بيذوب فى القلوى القوى وينتج زنكات الصوديوم المائية وهيدروجين.' },
    { r: ['Si', 'NaOH', 'H2O'], p: ['Na2SiO3', 'H2'], type: 'أكسدة واختزال', cond: 'قلوى قوى · تسخين',
      why: 'السيليكون بيتفاعل مع القلوى القوى وينتج سيليكات الصوديوم وهيدروجين.' }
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

  /* ================= توسيع nn: أمفوتيرية · حرارية · أكسدة لافلزات · عضوى ================= */

  /* هيدروكسيد أمفوتيرى + قلوى قوى → ألومينات/زنكات + ماء */
  var AMPHOTERIC_OH = { 'Al(OH)3': 'AlO2', 'Zn(OH)2': 'ZnO2' };
  rule('base', 'base', function (A, B) {
    if (!AMPHOTERIC_OH[A.f] && AMPHOTERIC_OH[B.f]) { var t = A; A = B; B = t; }
    var am = AMPHOTERIC_OH[A.f];
    if (!am) return null;
    var cat = B.sp.cat;
    if (['Na', 'K', 'Li'].indexOf(cat.sym) < 0) return null;
    var an = ANS.filter(function (q) { return q.sym === am; })[0];
    if (!an) return null;
    var L = lcm2(cat.ch, an.ch);
    return mk([A.f, B.f], [ionicFormula(cat, L / cat.ch, an, L / an.ch), 'H2O'], 'أخرى',
      'هيدروكسيد أمفوتيرى + قلوى قوى: بيدّى ملح (ألومينات أو زنكات) وماء — دى خاصية الأمفوتيرية.', 'قلوى قوى');
  });

  /* أكسيد أمفوتيرى + قلوى قوى → ملح + ماء */
  var AMPHOTERIC_OX = { 'Al2O3': 'AlO2', 'ZnO': 'ZnO2' };
  rule('basicOxide', 'base', function (A, B) {
    var am = AMPHOTERIC_OX[A.f];
    if (!am) return null;
    var cat = B.sp.cat;
    if (['Na', 'K', 'Li'].indexOf(cat.sym) < 0) return null;
    var an = ANS.filter(function (q) { return q.sym === am; })[0];
    if (!an) return null;
    var L = lcm2(cat.ch, an.ch);
    return mk([A.f, B.f], [ionicFormula(cat, L / cat.ch, an, L / an.ch), 'H2O'], 'أخرى',
      'أكسيد أمفوتيرى + قلوى قوى: بيدّى الملح والماء، لأن الأكسيد ده بيسلك كحمض قدام القلوى.', 'قلوى قوى');
  });

  /* تفاعل حرارى (ثرمايت): فلز نشط + أكسيد فلز أقل نشاطًا → أكسيد الفلز النشط + الفلز */
  var THERMITE_OXIDE_METALS = { Fe: 1, Cu: 1, Pb: 1, Mn: 1, Cr: 1, Ni: 1, Co: 1, Sn: 1, Zn: 1, Ag: 1, Ti: 1, Bi: 1, Cd: 1 };
  var THERMITE_REDUCERS = { Al: 1, Mg: 1, Zn: 1 };
  rule('metal', 'basicOxide', function (A, B) {
    if (!THERMITE_REDUCERS[A.f]) return null;
    var cat = B.sp.cat;
    if (!cat || cat.sym === A.f || !THERMITE_OXIDE_METALS[cat.sym]) return null;
    var mi = ACTIVITY.indexOf(A.f), ci = ACTIVITY.indexOf(cat.sym);
    if (mi < 0 || ci < 0 || mi >= ci) return null;
    var rc = catFor(A.f, false);
    if (!rc) return null;
    return mk([A.f, B.f], [oxideOf(rc), cat.sym], 'أكسدة واختزال',
      'فلز نشط بيختزل أكسيد فلز أقل نشاطًا: بياخد الأكسجين منه ويسيب الفلز حر (تفاعل حرارى).', 'اشتعال · حرارة عالية');
  });

  /* ثرمايت مع MnO2 (بيتصنّف ملح لأن الأنيون O2) */
  rule('metal', 'salt', function (A, B) {
    if (!THERMITE_REDUCERS[A.f] || B.f !== 'MnO2') return null;
    var rc = catFor(A.f, false);
    if (!rc) return null;
    return mk([A.f, 'MnO2'], [oxideOf(rc), 'Mn'], 'أكسدة واختزال',
      'تفاعل حرارى: الفلز النشط بيختزل ثانى أكسيد المنجنيز لفلز منجنيز وأكسيد الفلز النشط.', 'اشتعال · حرارة عالية');
  });

  /* ثانى أكسيد المنجنيز بيعمل كلور مع حمض هيدروكلوريك مركز (تحضير الكلور) */
  rule('salt', 'acid', function (A, B) {
    if (A.f !== 'MnO2') return null;
    if (B.f !== 'HCl') return null;
    return mk(['MnO2', 'HCl'], ['MnCl2', 'Cl2', 'H2O'], 'أكسدة واختزال',
      'ثانى أكسيد المنجنيز مع حمض هيدروكلوريك مركز: كلوريد منجنيز وكلور حر وماء.', 'تسخين');
  });

  /* الألدهيد بيتأكسد بأكسيد الفضة (كاشف تولنز) → حمض + فضة */
  rule('organic', 'basicOxide', function (A, B) {
    if (B.f !== 'Ag2O') return null;
    var map = { 'HCHO': 'HCOOH', 'CH3CHO': 'CH3COOH', 'C2H5CHO': 'C2H5COOH' };
    var acid = map[A.f];
    if (!acid || !S[acid]) return null;
    return mk([A.f, 'Ag2O'], [acid, 'Ag'], 'أكسدة واختزال',
      'الألدهيد بيتأكسد بأكسيد الفضة ويسيب فضة معدنية (كاشف تولنز) — دليل على مجموعة الألدهيد.', 'حمّام مائى دافئ');
  });

  /* تحلل السكروز المائى → جلوكوز + فركتوز (سكر أحادى) */
  rule('organic', 'water', function (A, B) {
    if (A.f !== 'C12H22O11') return null;
    return mk(['C12H22O11', 'H2O'], ['C6H12O6'], 'حلمأة',
      'السكروز بيتحلل مائيًا بوجود حمض لسكرين أحاديين (جلوكوز وفركتوز) — نفس الصيغة الجزيئية.', 'حفاز حمضى · تسخين');
  });

  /* ثرمايت مع أكاسيد مختلطة (Fe3O4 · Pb3O4) */
  rule('metal', 'other', function (A, B) {
    if (!THERMITE_REDUCERS[A.f]) return null;
    var map = { 'Fe3O4': 'Fe', 'Pb3O4': 'Pb' };
    var m = map[B.f];
    if (!m || !S[m]) return null;
    var rc = catFor(A.f, false);
    if (!rc) return null;
    return mk([A.f, B.f], [oxideOf(rc), m], 'أكسدة واختزال',
      'تفاعل حرارى (ثرمايت): الفلز النشط بياخد الأكسجين من أكسيد الفلز الأقل نشاطًا.', 'اشتعال · حرارة عالية');
  });

  /* أكاسيد بتتأكسد بالأكسجين (CO · SO2 · NO) */
  rule('acidicOxide', 'nonmetal', function (A, B) {
    if (B.f !== 'O2') return null;
    var map = { 'CO': ['CO2'], 'SO2': ['SO3'], 'NO': ['NO2'] };
    var p = map[A.f];
    if (!p) return null;
    return mk([A.f, 'O2'], p, 'أكسدة واختزال',
      'أكسيد بيتأكسد بأكسجين إضافى فيرتفع تكافؤ العنصر المركزى.');
  });

  /* كبريتيد الهيدروجين بيحترق لأكسيد كبريتيت وماء */
  rule('acid', 'nonmetal', function (A, B) {
    if (A.f !== 'H2S' || B.f !== 'O2') return null;
    return mk([A.f, 'O2'], ['SO2', 'H2O'], 'احتراق',
      'احتراق كبريتيد الهيدروجين بيدّى ثانى أكسيد الكبريت وماء.');
  });

  /* أكسدة الأمونيا الحفزية → أول أكسيد نيتروجين (أساس حمض النيتريك) */
  rule('other', 'nonmetal', function (A, B) {
    if (A.f !== 'NH3' || B.f !== 'O2') return null;
    return mk([A.f, 'O2'], ['NO', 'H2O'], 'أكسدة واختزال',
      'أكسدة الأمونيا حفزيًا بيدّى أول أكسيد النيتروجين وماء — أول خطوة فى تصنيع حمض النيتريك.', 'حفاز بلاتين · 900°س');
  });

  /* ---------------- كيمياء عضوية: إضافة · استبدال · هدرجة ---------------- */
  var ALKENES = {
    'C2H4': { alkane: 'C2H6', br2: 'C2H4Br2', cl2: 'C2H4Cl2', hcl: 'C2H5Cl', hbr: 'C2H5Br', hi: 'C2H5I', alc: 'C2H5OH' },
    'C3H6': { alkane: 'C3H8', br2: 'C3H6Br2', cl2: 'C3H6Cl2', hcl: 'C3H7Cl', hbr: 'C3H7Br', hi: 'C3H7I', alc: 'C3H7OH' },
    'C4H8': { alkane: 'C4H10', br2: 'C4H8Br2', cl2: 'C4H8Cl2', hcl: 'C4H9Cl', hbr: 'C4H9Br', hi: 'C4H9I', alc: 'C4H9OH' }
  };
  var ALKYNES = {
    'C2H2': { alkane: 'C2H6', br2: 'C2H2Br4', cl2: 'C2H2Cl4', hcl: 'C2H3Cl', hbr: 'C2H3Br' },
    'C3H4': { alkane: 'C3H8', br2: 'C3H4Br4', cl2: 'C3H4Cl4', hcl: 'C3H5Cl', hbr: 'C3H5Br' }
  };
  var ALKANES = {
    'CH4': { cl2: 'CH3Cl', br2: 'CH3Br' },
    'C2H6': { cl2: 'C2H5Cl', br2: 'C2H5Br' },
    'C3H8': { cl2: 'C3H7Cl', br2: 'C3H7Br' }
  };
  /* هدرجة الرابطة المزدوجة/الثلاثية */
  rule('organic', 'nonmetal', function (A, B) {
    if (B.f !== 'H2') return null;
    var a = ALKENES[A.f] || ALKYNES[A.f];
    if (!a) return null;
    return mk([A.f, 'H2'], [a.alkane], 'اتحاد',
      'هدرجة: الهيدروجين بيتضاف على الرابطة غير المشبعة فبيتحول الألكين/الألكاين لألكان.', 'حفاز Ni · تسخين');
  });
  /* إضافة هالوجين على الرابطة المزدوجة/الثلاثية (اختبار عدم التشبع) */
  rule('organic', 'nonmetal', function (A, B) {
    var a = ALKENES[A.f] || ALKYNES[A.f];
    if (!a) return null;
    var p = B.f === 'Br2' ? a.br2 : (B.f === 'Cl2' ? a.cl2 : null);
    if (!p) return null;
    return mk([A.f, B.f], [p], 'اتحاد',
      'إضافة الهالوجين على الرابطة غير المشبعة: لون البروم بيختفى — ده اختبار عدم التشبع.', 'فى الظلام · مذيب خامل');
  });
  /* استبدال فى الألكان (كلورة/برومة بضوء) */
  rule('organic', 'nonmetal', function (A, B) {
    var a = ALKANES[A.f];
    if (!a) return null;
    var p = B.f === 'Cl2' ? a.cl2 : (B.f === 'Br2' ? a.br2 : null);
    if (!p) return null;
    var hx = B.f === 'Cl2' ? 'HCl' : 'HBr';
    return mk([A.f, B.f], [p, hx], 'إحلال بسيط',
      'استبدال فى الألكان: ذرة هيدروجين بتتبدل بذرة هالوجين بوجود ضوء، والهيدروجين بيتحرر كـ ' + hx + '.', 'ضوء فوق بنفسجى');
  });
  /* استبدال فى البنزين */
  rule('organic', 'nonmetal', function (A, B) {
    if (A.f !== 'C6H6') return null;
    if (B.f === 'Br2') return mk([A.f, 'Br2'], ['C6H5Br', 'HBr'], 'إحلال بسيط',
      'استبدال إلكتروفيلى فى البنزين: ذرة هيدروجين بتتبدل ببروم، مش إضافة على الحلقة.', 'حفاز FeBr3');
    if (B.f === 'Cl2') return mk([A.f, 'Cl2'], ['C6H5Cl', 'HCl'], 'إحلال بسيط',
      'كلورة البنزين: استبدال ذرة هيدروجين بذرة كلور.', 'حفاز FeCl3');
    if (B.f === 'H2') return mk([A.f, 'H2'], ['C6H12'], 'اتحاد',
      'هدرجة البنزين بتحول الحلقة لألكان حلقى (سيكلوهكسان) بضغط وحرارة عالية.', 'حفاز Ni · ضغط');
    return null;
  });
  rule('organic', 'acid', function (A, B) {
    if (A.f !== 'C6H6') return null;
    if (B.f === 'HNO3') return mk([A.f, 'HNO3'], ['C6H5NO2', 'H2O'], 'إحلال بسيط',
      'نترة البنزين: مجموعة NO2 بتحل محل هيدروجين بوجود حمض كبريتيك مركز.', 'حمض كبريتيك مركز · 60°س');
    if (B.f === 'H2SO4') return mk([A.f, 'H2SO4'], ['C6H5SO3H', 'H2O'], 'إحلال بسيط',
      'سلفنة البنزين: مجموعة SO3H بتحل محل هيدروجين بوجود حمض كبريتيك مركز ودخان.', 'حمض كبريتيك دخان · تسخين');
    return null;
  });
  /* إضافة هاليد الهيدروجين على الألكين */
  rule('organic', 'acid', function (A, B) {
    var a = ALKENES[A.f] || ALKYNES[A.f];
    if (!a) return null;
    var p = B.f === 'HCl' ? a.hcl : (B.f === 'HBr' ? a.hbr : (B.f === 'HI' ? a.hi : null));
    if (!p) return null;
    return mk([A.f, B.f], [p], 'اتحاد',
      'إضافة هاليد الهيدروجين على الرابطة غير المشبعة بيدّى هاليد ألكيل.');
  });
  /* إماهة الألكين → كحول */
  rule('organic', 'water', function (A, B) {
    var a = ALKENES[A.f];
    if (!a) return null;
    return mk([A.f, 'H2O'], [a.alc], 'اتحاد',
      'إماهة الألكين بوجود حفاز حمضى بتدى كحول.', 'حفاز حمض الفوسفوريك · تسخين');
  });
  /* نزع الماء من الكحول → ألكين */
  var DEHYDRATE = { 'C2H5OH': 'C2H4', 'C3H7OH': 'C3H6', 'C4H9OH': 'C4H8' };
  rule('organic', 'acid', function (A, B) {
    var alk = DEHYDRATE[A.f];
    if (!alk || B.f !== 'H2SO4') return null;
    /* الحمض هنا حفاز مش متفاعل، فالمعادلة الموزونة هى الكحول → ألكين + ماء */
    return mk([A.f], [alk, 'H2O'], 'أخرى',
      'نزع الماء من الكحول بيدّى ألكين وماء. حمض الكبريتيك المركز عامل حفاز وبيتكتب فوق السهم مش فى المعادلة.', 'حمض كبريتيك مركز · 170°س');
  });
  /* زنك + صودا كاوية مصهورة → زنكات + هيدروجين */
  rule('metal', 'base', function (A, B) {
    if (A.f !== 'Zn') return null;
    if (!B.sp || B.sp.an.sym !== 'OH') return null;
    var cat = B.sp.cat;
    if (['Na', 'K'].indexOf(cat.sym) < 0) return null;
    var an = ANS.filter(function (q) { return q.sym === 'ZnO2'; })[0];
    if (!an) return null;
    var L = lcm2(cat.ch, an.ch);
    return mk([A.f, B.f], [ionicFormula(cat, L / cat.ch, an, L / an.ch), 'H2'], 'أكسدة واختزال',
      'الزنك أمفوتيرى: بيذوب فى الصودا الكاوية المصهورة وينتج زنكات الصوديوم وهيدروجين.', 'صودا كاوية مصهورة · تسخين');
  });

  /* كربيد + ماء → ألكاين + هيدروكسيد */
  rule('salt', 'water', function (A, B) {
    if (A.sp.an.sym !== 'C2') return null;
    var cat = A.sp.cat;
    var anOH = ANS.filter(function (q) { return q.sym === 'OH'; })[0];
    return mk([A.f, 'H2O'], ['C2H2', ionicFormula(cat, 1, anOH, cat.ch)], 'أخرى',
      'كربيد الفلز بيتحلل بالماء وينتج الأسيتيلين وهيدروكسيد الفلز.');
  });

  /* دهون وزيوت: تصبن وتحلل مائى */
  var FATS = {
    'C3H5(C17H33COO)3': { acid: 'C17H33COOH', salt: 'C17H33COONa', alc: 'C3H5(OH)3' },
    'C3H5(C17H35COO)3': { acid: 'C17H35COOH', salt: 'C17H35COONa', alc: 'C3H5(OH)3' }
  };
  Object.keys(FATS).forEach(function (k) { ESTERS[k] = FATS[k]; });

  /* ---------------- أكسدة بأحماض مؤكسدة · فوق أكسيدات · كلاسيكيات المنهج ---------------- */
  function isBelowH(sym) {
    if (sym === 'Pt' || sym === 'Au') return false;   /* البلاتين والدهب بيقاوموا الأحماض المؤكسدة */
    var i = ACTIVITY.indexOf(sym), h = ACTIVITY.indexOf('H');
    return i > h && i >= 0;
  }
  function saltOf(cat, anSym) {
    var an = ANS.filter(function (q) { return q.sym === anSym; })[0];
    if (!an) return null;
    var L = lcm2(cat.ch, an.ch);
    return ionicFormula(cat, L / cat.ch, an, L / an.ch);
  }

  /* فلز تحت الهيدروجين + حمض نيتريك مخفف → نترات + NO + ماء (مفيش هيدروجين) */
  rule('metal', 'acid', function (A, B) {
    if (B.f !== 'HNO3') return null;
    if (A.f === 'Pt' || A.f === 'Au') return null;
    var cat = catFor(A.f, true);
    if (!cat) return null;
    var salt = saltOf(cat, 'NO3');
    if (!salt) return null;
    return mk([A.f, 'HNO3'], [salt, 'NO', 'H2O'], 'أكسدة واختزال',
      'حمض النيتريك بيعمل عامل مؤكسد مع الفلزات اللى تحت الهيدروجين: الناتج نترات الفلز وأول أكسيد نيتروجين وماء — ومفيش هيدروجين خالص.', 'حمض مخفف');
  });

  /* فلز تحت الهيدروجين + حمض كبريتيك مركز ساخن → كبريتات + SO2 + ماء */
  rule('metal', 'acid', function (A, B) {
    if (B.f !== 'H2SO4' || !isBelowH(A.f)) return null;
    /* لازم حمض مركز ساخن — الحمض المخفف البارد مابيتفاعلش مع الفلزات اللى تحت الهيدروجين */
    if (!(PRED_OPTS.conc && PRED_OPTS.heat)) return null;
    var cat = catFor(A.f, true);
    if (!cat) return null;
    var salt = saltOf(cat, 'SO4');
    if (!salt) return null;
    return mk([A.f, 'H2SO4'], [salt, 'SO2', 'H2O'], 'أكسدة واختزال',
      'حمض الكبريتيك المركز الساخن بيأكسد الفلزات اللى تحت الهيدروجين: كبريتات الفلز وثانى أكسيد الكبريت وماء.', 'مركز · تسخين');
  });

  /* كربون + حمض كبريتيك مركز → CO2 + SO2 + ماء */
  rule('nonmetal', 'acid', function (A, B) {
    if (A.f !== 'C' || B.f !== 'H2SO4') return null;
    if (!(PRED_OPTS.conc && PRED_OPTS.heat)) return null;
    return mk([A.f, 'H2SO4'], ['CO2', 'SO2', 'H2O'], 'أكسدة واختزال',
      'حمض الكبريتيك المركز الساخن بيأكسد الكربون لثانى أكسيد الكربون، وهو نفسه بيترجع لثانى أكسيد الكبريت.', 'مركز · تسخين');
  });

  /* كلور + ماء → HCl + HClO */
  rule('nonmetal', 'water', function (A, B) {
    if (A.f !== 'Cl2') return null;
    return mk([A.f, 'H2O'], ['HCl', 'HClO'], 'أخرى',
      'الكلور بيذوب فى الماء ويتفاعل معاه: حمض هيدروكلوريك وحمض هيبوكلوروس — وده اللى بيخلى ماء الكلور مبيّض ومطهّر.');
  });

  /* فوق أكسيد + ماء → هيدروكسيد + فوق أكسيد الهيدروجين */
  rule('salt', 'water', function (A, B) {
    if (A.sp.an.sym !== 'O2') return null;
    var cat = A.sp.cat;
    var oh = saltOf(cat, 'OH');
    if (!oh) return null;
    return mk([A.f, 'H2O'], [oh, 'H2O2'], 'أخرى',
      'فوق أكسيد الفلز بيتحلل بالماء وينتج هيدروكسيد الفلز وفوق أكسيد الهيدروجين.');
  });

  /* فوق أكسيد + ثانى أكسيد الكربون → كربونات + أكسجين (تنقية الهواء فى الغواصات) */
  rule('salt', 'acidicOxide', function (A, B) {
    if (A.sp.an.sym !== 'O2' || B.f !== 'CO2') return null;
    var cat = A.sp.cat;
    var carb = saltOf(cat, 'CO3');
    if (!carb) return null;
    return mk([A.f, B.f], [carb, 'O2'], 'أخرى',
      'فوق أكسيد الفلز بيمتص ثانى أكسيد الكربون وبيحرر أكسجين — وده أساس أنظمة تنقية الهواء فى الغواصات.');
  });

  /* كربونات + ثانى أكسيد السيليكون → سيليكات + CO2 (صناعة الزجاج والأسمنت) */
  rule('salt', 'acidicOxide', function (A, B) {
    if (B.f !== 'SiO2' || A.sp.an.sym !== 'CO3') return null;
    var cat = A.sp.cat;
    var sil = saltOf(cat, 'SiO3');
    if (!sil) return null;
    return mk([A.f, B.f], [sil, 'CO2'], 'أخرى',
      'فى حرارة عالية الكربونات بتتفاعل مع الرمل: سيليكات الفلز وثانى أكسيد الكربون — دى أساس صناعة الزجاج.', 'تسخين شديد');
  });

  /* فوق أكسيد الهيدروجين + يوديد → يود + هيدروكسيد (دليل على أكسدة فوق الأكسيد) */
  rule('acid', 'salt', function (A, B) {
    if (A.f !== 'H2O2' || B.sp.an.sym !== 'I') return null;
    var cat = B.sp.cat;
    var oh = saltOf(cat, 'OH');
    if (!oh) return null;
    return mk([A.f, B.f], ['I2', oh], 'أكسدة واختزال',
      'فوق أكسيد الهيدروجين بيأكسد اليوديد ليود حر (لون بنى)، وهو نفسه بيترجع لماء.');
  });

  /* برمنجنات + حمض هيدروكلوريك مركز → كلور (تحضير الكلور فى المعمل) */
  rule('salt', 'acid', function (A, B) {
    if (A.sp.an.sym !== 'MnO4' || B.f !== 'HCl') return null;
    var cat = A.sp.cat;
    var cl = saltOf(cat, 'Cl');
    if (!cl) return null;
    return mk([A.f, B.f], [cl, 'MnCl2', 'Cl2', 'H2O'], 'أكسدة واختزال',
      'البرمنجنات بتأكسد حمض الهيدروكلوريك المركز لكلور، وبتترجع لكلوريد منجنيز ثنائى — دى طريقة تحضير الكلور فى المعمل.', 'حمض مركز · تسخين');
  });

  /* بيكربونات + هيدروكسيد → كربونات + ماء (تيسير الماء العسر) */
  rule('salt', 'base', function (A, B) {
    if (A.sp.an.sym !== 'HCO3') return null;
    if (!B.sp || B.sp.an.sym !== 'OH') return null;
    var cat = A.sp.cat;
    var carb = saltOf(cat, 'CO3');
    if (!carb) return null;
    return mk([A.f, B.f], [carb, 'H2O'], 'أخرى',
      'بيكربونات الفلز مع هيدروكسيده: بيدّوا كربونات وماء — وده اللى بيحصل فى تيسير الماء العسر بالجير.');
  });

  /* ---------------- أكسدة واختزال كلاسيكية + الحفاز كمادة مش داخلة فى المعادلة ---------------- */
  /* كبريتيد الهيدروجين + ثانى أكسيد الكبريت → كبريت وماء */
  rule('acid', 'acidicOxide', function (A, B) {
    if (A.f !== 'H2S' || B.f !== 'SO2') return null;
    return mk([A.f, B.f], ['S', 'H2O'], 'أكسدة واختزال',
      'كبريتيد الهيدروجين بيلتقط الأكسجين من ثانى أكسيد الكبريت: كبريت يترسب وماء — دى طريقة استرجاع الكبريت.');
  });
  /* كلور + كبريتيد هيدروجين → كبريت + HCl */
  rule('nonmetal', 'acid', function (A, B) {
    if (A.f !== 'Cl2' || B.f !== 'H2S') return null;
    return mk([A.f, B.f], ['S', 'HCl'], 'أكسدة واختزال',
      'الكلور بيأكسد الكبريتيد لكبريت حر، وهو نفسه بيتحول لحمض هيدروكلوريك — دليل على أن الكلور عامل مؤكسد أقوى.');
  });
  /* فلز نشط + ثانى أكسيد الكربون → أكسيد الفلز + كربون */
  rule('metal', 'acidicOxide', function (A, B) {
    if (B.f !== 'CO2') return null;
    if (['Mg', 'Al', 'Ca', 'Na'].indexOf(A.f) < 0) return null;
    var rc = catFor(A.f, false);
    if (!rc) return null;
    return mk([A.f, 'CO2'], [oxideOf(rc), 'C'], 'أكسدة واختزال',
      'الفلز النشط بيحرق فى ثانى أكسيد الكربون وبياخد الأكسجين منه: أكسيد الفلز وكربون حر.', 'اشتعال');
  });
  /* ثانى أكسيد النيتروجين + ماء → حمض نيتريك + حمض نيتروز */
  rule('acidicOxide', 'water', function (A, B) {
    if (A.f !== 'NO2') return null;
    return mk([A.f, 'H2O'], ['HNO3', 'HNO2'], 'أكسدة واختزال',
      'ثانى أكسيد النيتروجين بيتفاعل مع الماء ويدى حمض نيتريك وحمض نيتروز — ده جزء من كيمياء المطر الحمضى.');
  });
  /* أسيتيلين + ماء → أسيتالدهيد */
  rule('organic', 'water', function (A, B) {
    if (A.f !== 'C2H2') return null;
    return mk([A.f, 'H2O'], ['CH3CHO'], 'اتحاد',
      'إماهة الأسيتيلين بوجود حفاز زئبقى بتدى أسيتالدهيد — طريقة صناعية قديمة.', 'حفاز · تسخين');
  });
  /* كبريتيد الفلز + أكسجين → أكسيد الفلز + SO2 (التحميص) */
  rule('salt', 'nonmetal', function (A, B) {
    if (B.f !== 'O2' || A.sp.an.sym !== 'S') return null;
    var cat = A.sp.cat;
    if (['Cu', 'Ag', 'Hg', 'Pb'].indexOf(cat.sym) >= 0) return null;
    var ox = oxideOf(cat);
    if (!ox) return null;
    return mk([A.f, 'O2'], [ox, 'SO2'], 'أكسدة واختزال',
      'تحميص كبريتيد الفلز فى الهواء: أكسيد الفلز وثانى أكسيد الكبريت — أول خطوة فى استخلاص الفلزات وفى صناعة حمض الكبريتيك.', 'تسخين فى هواء');
  });
  /* كلوريد الأمونيوم + نتريت الصوديوم → نيتروجين (تحضير النيتروجين فى المعمل) */
  rule('salt', 'salt', function (A, B) {
    var nh4 = null, nit = null;
    if (A.sp.cat.sym === 'NH4' && A.sp.an.sym === 'Cl') nh4 = A;
    if (B.sp.cat.sym === 'NH4' && B.sp.an.sym === 'Cl') nh4 = B;
    if (A.sp.an.sym === 'NO2' && A.sp.cat.sym === 'Na') nit = A;
    if (B.sp.an.sym === 'NO2' && B.sp.cat.sym === 'Na') nit = B;
    if (!nh4 || !nit) return null;
    return mk([nh4.f, nit.f], ['N2', 'NaCl', 'H2O'], 'أكسدة واختزال',
      'تسخين كلوريد الأمونيوم مع نتريت الصوديوم بيدى نيتروجين نقى — دى طريقة تحضير النيتروجين فى المعمل.', 'تسخين');
  });
  /* ثيوكبريتات + يود → ثيوكبريتات رباعية + يوديد (معايرة اليود) */
  rule('salt', 'nonmetal', function (A, B) {
    if (B.f !== 'I2' || A.sp.an.sym !== 'S2O3') return null;
    var cat = A.sp.cat;
    var an4 = { sym: 'S4O6', ch: 2, ar: 'ثيوكبريتات رباعية', en: 'tetrathionate' };
    var L = lcm2(cat.ch, an4.ch);
    var anI = { sym: 'I', ch: 1, ar: 'يوديد', en: 'iodide' };
    var LI = lcm2(cat.ch, 1);
    return mk([A.f, 'I2'], [ionicFormula(cat, L / cat.ch, an4, L / an4.ch), ionicFormula(cat, LI / cat.ch, anI, LI)],
      'أكسدة واختزال',
      'اليود بيتأكسد بثيوكبريتات الصوديوم لثيوكبريتات رباعية، واليود لونه بيختفى — أساس معايرة اليود.');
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
      if (f === 'H2O2') return mk([f], ['H2O', 'O2'], 'تفكك', 'فوق أكسيد الهيدروجين بيتفكك بالماء والأكسجين، والتفكك بيزيد بالضوء وبالمواد المحفزة (المنجنيز).');
      return null;
    }
    if (info.kind === 'organic') {
      if (f === 'C6H12O6') return mk([f], ['C2H5OH', 'CO2'], 'تفكك', 'تخمر الجلوكوز بأنزيمات الخميرة بيدّى إيثانول وثانى أكسيد كربون.');
      return null;
    }
    if (info.kind === 'basicOxide' && sp) {
      var om = { 'Ag2O': 'Ag', 'HgO': 'Hg', 'Au2O3': 'Au' }[f];
      if (!om) return null;
      return mk([f], [om, 'O2'], 'تفكك', 'أكسيد فلز غير نشط بيتفكك بالحرارة لفلزه وأكسجين.');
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
    if (cat.sym === 'NH4' && an.sym === 'NO3') {
      return mk([f], ['N2O', 'H2O'], 'تفكك', 'نترات الأمونيوم بتتفكك بالحرارة لأكسيد النيتروز وماء (بتنفجر لو سخنت بسرعة).');
    }
    if (cat.sym === 'NH4' && an.sym === 'NO2') {
      return mk([f], ['N2', 'H2O'], 'تفكك', 'نتريت الأمونيوم بيتفكك بالحرارة لنيتروجين وماء.');
    }
    if (cat.sym === 'NH4' && ['Cl', 'Br', 'I'].indexOf(an.sym) >= 0) {
      return mk([f], ['NH3', an.sym === 'Cl' ? 'HCl' : (an.sym === 'Br' ? 'HBr' : 'HI')], 'تفكك',
        'ملح الأمونيوم لهاليد هيدروجين بيتفكك بالحرارة لأمونيا وهاليد الهيدروجين.');
    }
    if (an.sym === 'MnO4') {
      return mk([f], ['K2MnO4', 'MnO2', 'O2'], 'تفكك', 'برمنجنات البوتاسيوم بتتفكك بالحرارة لمنجنات وثانى أكسيد منجنيز وأكسجين.');
    }
    if (an.sym === 'SO4' && cat.sym === 'Ca') {
      return mk([f], ['CaO', 'SO3'], 'تفكك', 'كبريتات الكالسيوم بتتفكك فى حرارة عالية جدًا لأكسيد الكالسيوم وثالث أكسيد الكبريت.');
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

  function predict(reactants, opts) {
    PRED_OPTS = opts || {};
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
      /* حفاز فى المتفاعلات: شيله وجرّب الباقى */
      if (!out.length) {
        var kci = -1;
        reactants.forEach(function (x, i) { if (CATALYSTS[x]) kci = i; });
        if (kci >= 0) {
          var kr = reactants.filter(function (x, i) { return i !== kci; });
          if (kr.length >= 2) predict(kr, opts).forEach(function (r0) {
            var rk = mk(r0.r, r0.p, r0.type, r0.why, (r0.cond ? r0.cond + ' · ' : '') + 'حفاز ' + reactants[kci]);
            if (rk) out.push(rk);
          });
        }
      }
      /* الماء هنا وسط مش متفاعل: جرّب المادتين التانيين لوحدهم (تحلل مائى فى محلول) */
      if (!out.length && reactants.indexOf('H2O') >= 0) {
        var rest3 = reactants.filter(function (x) { return x !== 'H2O'; });
        if (rest3.length === 2) {
          predict(rest3, opts).forEach(function (r0) {
            var r1 = mk(r0.r, r0.p, r0.type, r0.why, (r0.cond ? r0.cond + ' · ' : '') + 'فى محلول مائى');
            if (r1) out.push(r1);
          });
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
      /* حفاز مع مادة واحدة: شيل الحفاز وجرّب المادة لوحدها (تفكك محفز) */
      if (!out.length) {
        var kc = -1;
        reactants.forEach(function (x, i) { if (CATALYSTS[x]) kc = i; });
        if (kc >= 0) {
          var kr2 = reactants.filter(function (x, i) { return i !== kc; });
          if (kr2.length) predict(kr2, opts).forEach(function (r0) {
            var rk2 = mk(r0.r, r0.p, r0.type, r0.why, (r0.cond ? r0.cond + ' · ' : '') + 'حفاز ' + reactants[kc]);
            if (rk2) out.push(rk2);
          });
        }
      }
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
    version: 9
  };
})();
