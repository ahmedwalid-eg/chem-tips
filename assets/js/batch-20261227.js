/* =========================================================
   تصحيح تصنيف 2026-12-27 — 59 معادلة كانت متصنّفة «أخرى» واتظبط تصنيفها
   تحلل مائى 11 · إحلال بسيط 4 · تعادل 18 · اتحاد 18 · أكسدة واختزال 7 · تفكك 1
   المفتاح: المتفاعلات مرتبة + '>' + النواتج مرتبة. مفيش أى تغيير فى المعادلات نفسها.
   ========================================================= */
(function () {
  'use strict';
  var B = window.CHEM_BANK || [];
  var FIX = {
    'H2O|NaH>H2|NaOH': 'تحلل مائى',
    'CaH2|H2O>Ca(OH)2|H2': 'تحلل مائى',
    'H2O|PCl3>H3PO3|HCl': 'تحلل مائى',
    'H2O|PCl5>H3PO4|HCl': 'تحلل مائى',
    'H2O|SiCl4>HCl|SiO2': 'تحلل مائى',
    'Ca3N2|H2O>Ca(OH)2|NH3': 'تحلل مائى',
    'H2O|POCl3>H3PO4|HCl': 'تحلل مائى',
    'CO(NH2)2|H2O>CO2|NH3': 'تحلل مائى',
    'CH4|Cl2>CH3Cl|HCl': 'إحلال بسيط',
    'CO2|Ca(OH)2>CaCO3|H2O': 'تعادل',
    'CO2|NaOH>H2O|Na2CO3': 'تعادل',
    'NaOH|SO2>H2O|Na2SO3': 'تعادل',
    'CO2|KOH>H2O|K2CO3': 'تعادل',
    'CaO|SiO2>CaSiO3': 'اتحاد',
    'Cl2|H2O>HCl|HClO': 'أكسدة واختزال',
    'CaC2|H2O>C2H2|Ca(OH)2': 'تحلل مائى',
    'FeS|O2>Fe2O3|SO2': 'أكسدة واختزال',
    'O2|ZnS>SO2|ZnO': 'أكسدة واختزال',
    'O2|PbS>PbO|SO2': 'أكسدة واختزال',
    'CuS|O2>CuO|SO2': 'أكسدة واختزال',
    'NO2>N2O4': 'اتحاد',
    'H2|I2>HI': 'اتحاد',
    'HI>H2|I2': 'تفكك',
    'H2|S>H2S': 'اتحاد',
    'C|S>CS2': 'اتحاد',
    'CaO|SO2>CaSO3': 'اتحاد',
    'CO2|Na2O>Na2CO3': 'اتحاد',
    'CO2|K2O>K2CO3': 'اتحاد',
    'Al4C3|H2O>Al(OH)3|CH4': 'تحلل مائى',
    'H2O|Mg3N2>Mg(OH)2|NH3': 'تحلل مائى',
    'C2H4|H2>C2H6': 'اتحاد',
    'C2H2|H2>C2H6': 'اتحاد',
    'C6H6|H2>C6H12': 'اتحاد',
    'C6H6|Cl2>C6H5Cl|HCl': 'إحلال بسيط',
    'C2H6|Cl2>C2H5Cl|HCl': 'إحلال بسيط',
    'H2SO4|NH3>(NH4)2SO4': 'تعادل',
    'HNO3|NH3>NH4NO3': 'تعادل',
    'NaOH|SiO2>H2O|Na2SiO3': 'تعادل',
    'Cl2|H2O|SO2>H2SO4|HCl': 'أكسدة واختزال',
    'Ba(OH)2|CO2>BaCO3|H2O': 'تعادل',
    'Cu2S|O2>Cu|SO2': 'أكسدة واختزال',
    'CHCl3|Cl2>CCl4|HCl': 'إحلال بسيط',
    'C6H5NH2|HCl>C6H5NH3Cl': 'تعادل',
    'KOH|SO2>H2O|K2SO3': 'تعادل',
    'KOH|SO3>H2O|K2SO4': 'تعادل',
    'Ba(OH)2|SO2>BaSO3|H2O': 'تعادل',
    'Ca(OH)2|SO3>CaSO4|H2O': 'تعادل',
    'Cl2|Mn>MnCl2': 'اتحاد',
    'Cl2|Cr>CrCl3': 'اتحاد',
    'Cl2|Ti>TiCl4': 'اتحاد',
    'Cl2|Pb>PbCl2': 'اتحاد',
    'Pb|S>PbS': 'اتحاد',
    'Ag|Cl2>AgCl': 'اتحاد',
    'Ba(OH)2|SO3>BaSO4|H2O': 'تعادل',
    'CO2|LiOH>H2O|Li2CO3': 'تعادل',
    'H2SO4|SO3>H2S2O7': 'اتحاد',
    'N2O5|NaOH>H2O|NaNO3': 'تعادل',
    'CH3COOH|NH3>CH3CONH2|H2O': 'تعادل',
    'C2H5NH2|HCl>C2H5NH3Cl': 'تعادل',
  };
  function kk(e) { return e.r.slice().sort().join('|') + '>' + e.p.slice().sort().join('|'); }
  for (var i = 0; i < B.length; i++) {
    var t = FIX[kk(B[i])];
    if (t) B[i].type = t;
  }
})();
