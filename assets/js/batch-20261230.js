/* =========================================================
   دفعة 2026-12-30 — 3 معادلة (+0 مادة)
   تركيز: تفاعلات ثلاثية المتفاعلات فى وسط حمضى (برمنجنات وثانى كرومات)
   المصادر: OpenStax Chemistry 2e · Chemistry LibreTexts
   كل معادلة متحققة الوزن آليًا بأقل معاملات صحيحة، ومفيش تكرار مع البنك.
   ========================================================= */
(function () {
  'use strict';
  var S = window.CHEM_SPECIES || (window.CHEM_SPECIES = {});
  var B = window.CHEM_BANK || (window.CHEM_BANK = []);

  var SPECIES = {

  };
  for (var k in SPECIES) { if (!S[k]) S[k] = SPECIES[k]; }

  var EQ = [
    { type: 'أكسدة واختزال', r: ["KMnO4","Na2SO3","H2SO4"], p: ["K2SO4","MnSO4","Na2SO4","H2O"], c: [2,5,3,1,2,5,3], why: 'البرمنجنات فى وسط حمضى بتأكسد الكبريتيت لكبريتات.' },
    { type: 'أكسدة واختزال', r: ["K2Cr2O7","KI","H2SO4"], p: ["K2SO4","Cr2(SO4)3","I2","H2O"], c: [1,6,7,4,1,3,7], why: 'ثانى كرومات بتحرر اليود من اليوديد فى وسط حمضى.' },
    { type: 'أكسدة واختزال', r: ["KMnO4","KNO2","H2SO4"], p: ["K2SO4","MnSO4","KNO3","H2O"], c: [2,5,3,1,2,5,3], why: 'البرمنجنات بتأكسد النيتريت لنترات.' },
  ];

  function kk(e) { return e.r.slice().sort().join('|') + '>' + e.p.slice().sort().join('|'); }
  var have = {};
  for (var i = 0; i < B.length; i++) have[kk(B[i])] = 1;
  for (var j = 0; j < EQ.length; j++) {
    var e = EQ[j], key = kk(e);
    if (have[key]) continue;
    have[key] = 1;
    B.push(e);
  }
})();
