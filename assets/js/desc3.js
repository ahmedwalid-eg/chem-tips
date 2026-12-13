/* وصف تلقائى لكل مادة أيونية مش موجودة فى desc.js / desc2.js
   بيبنى الجملة من الأيونات نفسها + قواعد الذوبان المعروفة، مش تخمين. */
(function () {
  'use strict';
  var D = window.CHEM_DESC || (window.CHEM_DESC = {});

  var CATS = [
    ['NH4',1,'الأمونيوم'],['Li',1,'الليثيوم'],['Na',1,'الصوديوم'],['K',1,'البوتاسيوم'],
    ['Rb',1,'الروبيديوم'],['Cs',1,'السيزيوم'],['Ag',1,'الفضة'],['Cu',1,'النحاسوز'],
    ['Hg',1,'الزئبقوز'],['Mg',2,'المغنسيوم'],['Ca',2,'الكالسيوم'],['Sr',2,'السترانشيوم'],
    ['Ba',2,'الباريوم'],['Zn',2,'الزنك'],['Cu',2,'النحاس'],['Fe',2,'الحديد الثنائى'],
    ['Mn',2,'المنجنيز'],['Co',2,'الكوبالت'],['Ni',2,'النيكل'],['Sn',2,'القصدير الثنائى'],
    ['Pb',2,'الرصاص'],['Hg',2,'الزئبق'],['Al',3,'الألومنيوم'],['Cr',2,'الكروم الثنائى'],
    ['Cr',3,'الكروم الثلاثى'],['Fe',3,'الحديد الثلاثى'],['Bi',3,'البزموت'],
    ['Sn',4,'القصدير الرباعى'],['Ti',4,'التيتانيوم']
  ];
  var ANS = [
    ['CH3COO',1,'أسيتات'],['HCO3',1,'بيكربونات'],['HSO4',1,'كبريتات هيدروجين'],['HS',1,'كبريتيد هيدروجين'],
    ['MnO4',1,'برمنجنات'],['ClO4',1,'بيركلورات'],['ClO3',1,'كلورات'],['ClO',1,'هيبوكلوريت'],
    ['BrO3',1,'برومات'],['IO3',1,'يودات'],['NO3',1,'نترات'],['NO2',1,'نيتريت'],['SCN',1,'ثيوسيانات'],
    ['CN',1,'سيانيد'],['OH',1,'هيدروكسيد'],['Cl',1,'كلوريد'],['Br',1,'بروميد'],['I',1,'يوديد'],
    ['F',1,'فلوريد'],['Cr2O7',2,'ثانى كرومات'],['CrO4',2,'كرومات'],['C2O4',2,'أوكسالات'],
    ['S2O3',2,'ثيوكبريتات'],['SiO3',2,'سيليكات'],['SO4',2,'كبريتات'],['SO3',2,'كبريتيت'],
    ['CO3',2,'كربونات'],['HPO4',2,'فوسفات هيدروجين'],['O2',2,'فوق أكسيد'],['O',2,'أكسيد'],
    ['S',2,'كبريتيد'],['PO4',3,'فوسفات'],['PO3',3,'فوسفيت'],['N',3,'نيتريد'],['P',3,'فوسفيد'],
    ['AlO2',1,'ألومينات'],['ZnO2',2,'زنكات']
  ];

  function parseF(f) {
    var out = {}, i = 0, stack = [out];
    while (i < f.length) {
      var c = f.charAt(i);
      if (c === '(') { var nw = {}; stack[stack.length - 1].__c = stack[stack.length - 1].__c || nw; stack.push(nw); i++; }
      else if (c === ')') {
        var grp = stack.pop(); i++;
        var m = '';
        while (i < f.length && /\d/.test(f.charAt(i))) { m += f.charAt(i); i++; }
        var k = m ? parseInt(m, 10) : 1;
        for (var key in grp) if (key !== '__c') stack[stack.length - 1][key] = (stack[stack.length - 1][key] || 0) + grp[key] * k;
      } else if (/[A-Z]/.test(c)) {
        var sym = c; i++;
        if (i < f.length && /[a-z]/.test(f.charAt(i))) { sym += f.charAt(i); i++; }
        var n = '';
        while (i < f.length && /\d/.test(f.charAt(i))) { n += f.charAt(i); i++; }
        var cur = stack[stack.length - 1];
        cur[sym] = (cur[sym] || 0) + (n ? parseInt(n, 10) : 1);
      } else i++;
    }
    return out;
  }
  function atomsEqual(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) if (a[ka[i]] !== b[ka[i]]) return false;
    return true;
  }
  function compose(cat, catN, an, anN) {
    var out = {};
    var a = parseF(cat[0]), b = parseF(an[0]), k;
    for (k in a) out[k] = (out[k] || 0) + a[k] * catN;
    for (k in b) out[k] = (out[k] || 0) + b[k] * anN;
    return out;
  }
  function fml(cat, catN, an, anN) {
    function w(s, n) {
      var multi = Object.keys(parseF(s)).length > 1;
      return (n === 1 ? s : (multi ? '(' + s + ')' : s) + n);
    }
    var ORG = { 'CH3COO': 1, 'HCOO': 1 };
    if (ORG[an[0]] && anN === 1) return w(an[0], anN) + w(cat[0], catN);
    return w(cat[0], catN) + w(an[0], anN);
  }
  function ionTxt(sym, ch, n) {
    var s = /^[A-Z][a-z]?$/.test(sym) ? sym : sym.replace(/(\d+)/g, '<sub>$1</sub>');
    var sup = ch === 1 ? '+' : (ch === -1 ? '−' : Math.abs(ch) + (ch > 0 ? '+' : '−'));
    return (n > 1 ? n : '') + s + '<sup>' + sup + '</sup>';
  }
  var ALK = { 'Li': 1, 'Na': 1, 'K': 1, 'Rb': 1, 'Cs': 1, 'NH4': 1 };

  function solubility(cat, an) {
    var c = cat[0], s = an[0], ch = cat[1];
    var alk = !!ALK[c];
    if (s === 'NO3' || s === 'ClO4' || s === 'ClO3' || s === 'MnO4' || s === 'CH3COO' || s === 'SCN' || s === 'NO2' || s === 'HCO3' || s === 'HSO4' || s === 'HS')
      return 'ذواب فى الماء';
    if (s === 'Cl' || s === 'Br' || s === 'I')
      return (c === 'Ag' || c === 'Pb' || (c === 'Hg' && ch === 1)) ? 'شحيح الذوبان فى الماء (استثناء من قاعدة ذوبان الهاليدات)' : 'ذواب فى الماء';
    if (s === 'F') return (c === 'Ag' || (c === 'Mg') || (c === 'Ca') || (c === 'Ba')) ? 'شحيح الذوبان فى الماء' : 'ذواب نسبيًا فى الماء';
    if (s === 'SO4') return (c === 'Ba' || c === 'Pb' || c === 'Sr' || c === 'Ca' || c === 'Ag') ? 'شحيح الذوبان فى الماء' : 'ذواب فى الماء';
    if (s === 'SO3' || s === 'CO3' || s === 'PO4' || s === 'PO3' || s === 'SiO3' || s === 'C2O4' || s === 'CrO4' || s === 'Cr2O7' || s === 'HPO4' || s === 'S2O3')
      return alk ? 'ذواب فى الماء' : 'شحيح الذوبان فى الماء';
    if (s === 'OH') return alk ? 'قاعدة قوية ذوابة فى الماء' : 'غير ذواب فى الماء (قاعدة ضعيفة)';
    if (s === 'O') return alk ? 'أكسيد قاعدى بيتفاعل مع الماء بيدى هيدروكسيد' : 'أكسيد غير ذواب، وبيتحلل غالبًا بالحرارة';
    if (s === 'O2') return 'فوق أكسيد بيتحلل ببطء وبينتج أكسجين';
    if (s === 'S') return alk ? 'ذواب فى الماء وبيدى محلول قاعدى' : 'غير ذواب فى الماء، وبيتحلل فى الأحماض بيدى كبريتيد هيدروجين';
    if (s === 'N' || s === 'P') return 'بيتحلل بالماء بيدى هيدروكسيد القاعدة وغاز (أمونيا أو فوسفين)';
    if (s === 'CN') return alk ? 'ذواب وشديد السمّية' : 'غير ذواب وشديد السمّية';
    if (s === 'AlO2' || s === 'ZnO2') return 'بيتكوّن فى وسط قاعدى قوى (سلوك أمفوتيرى)';
    if (s === 'IO3' || s === 'BrO3') return 'قليل الذوبان فى الماء، ومؤكسد';
    if (s === 'ClO') return 'قليل الثبات، مؤكسد وقاصر قوى';
    return 'ملح أيونى';
  }
  var NOTE = {
    'C2O4': 'الأوكسالات أيون مختزل، وبيترسّب مع الكالسيوم.',
    'CrO4': 'الكرومات سامة ومؤكسدة، وبتتحول لثانى كرومات فى وسط حمضى.',
    'Cr2O7': 'ثانى الكرومات مؤكسد قوى فى وسط حمضى، وسام.',
    'S2O3': 'الثيوكبريتات عامل مختزل، وبتستخدم فى التصوير وفى معايرة اليود.',
    'SiO3': 'السيليكات أساس صناعة الزجاج والأسمنت.',
    'SCN': 'الثيوسيانات بتدى لون أحمر دموى مع أيون الحديد الثلاثى.',
    'MnO4': 'البرمنجنات مؤكسد قوى بنفسجى اللون.',
    'NO2': 'النيتريت سام، وبيتأكسد لنترات فى الهواء.',
    'PO3': 'الفوسفيت ملح لحمض الفوسفوروز، أقل ثباتًا من الفوسفات.',
    'AlO2': 'الألومينات بتتكوّن لما يذوب هيدروكسيد الألومنيوم فى قلوى زائد.',
    'ZnO2': 'الزنكات بتتكوّن لما يذوب هيدروكسيد الزنك فى قلوى زائد.',
    'O2': 'فوق الأكاسيد بتحرر أكسجين، وبتستخدم فى تنقية المياه ووسائد الأكسجين.',
    'BrO3': 'البرومات مؤكسد قوى، ونواتجها فى الماء ممكن تكون مسرطنة.',
    'IO3': 'اليودات بتستخدم كإضافات ملح الطعام المدعّم باليود.'
  };

  var added = 0;
  for (var i = 0; i < CATS.length; i++) {
    for (var j = 0; j < ANS.length; j++) {
      var cat = CATS[i], an = ANS[j];
      var l = cat[1] * an[1] / (function gcd(a, b) { return b ? gcd(b, a % b) : a; })(cat[1], an[1]);
      var catN = l / cat[1], anN = l / an[1];
      if (catN > 6 || anN > 6) continue;
      var f = fml(cat, catN, an, anN);
      if (D[f]) continue;
      var name;
      if (an[0] === 'O' && cat[1] <= 2) name = 'أكسيد ' + cat[2];
      else if (an[0] === 'OH') name = 'هيدروكسيد ' + cat[2];
      else name = an[2] + ' ' + cat[2];
      var txt = name + ' — ملح أيونى من ' + ionTxt(cat[0], cat[1], catN) + ' وأيون ' + an[2] +
        ' ' + ionTxt(an[0], -an[1], anN) + '؛ ' + solubility(cat, an) + '.';
      if (NOTE[an[0]]) txt += ' ' + NOTE[an[0]];
      D[f] = txt; added++;
    }
  }
  window.CHEM_DESC_GEN_COUNT = added;
})();
